'use client';

import {useCallback, useEffect, useLayoutEffect, useRef, useState} from "react";
import type {KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent} from "react";
import {usePlayerStore} from "@/src/entities/track";
import {formatTime} from "@/src/shared/lib";

const SEEK_STEP_SECONDS = 5;
const SEEK_STEP_RATIO = 0.1;
const END_POINTER_TOLERANCE_PX = 4;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type DragPosition = {time: number; atEnd: boolean};

export const usePlayerProgress = () => {
    const currentTrack = usePlayerStore((s) => s.currentTrack);
    const currentTime = usePlayerStore((s) => s.currentTime);
    const duration = usePlayerStore((s) => s.duration);
    const error = usePlayerStore((s) => s.error);
    const isPlaying = usePlayerStore((s) => s.isPlaying);
    const seek = usePlayerStore((s) => s.seek);
    const getCurrentTime = usePlayerStore((s) => s.getCurrentTime);
    const beginScrub = usePlayerStore((s) => s.beginScrub);
    const endScrub = usePlayerStore((s) => s.endScrub);
    const cancelScrub = usePlayerStore((s) => s.cancelScrub);

    const barRef = useRef<HTMLDivElement>(null);
    const playedRef = useRef<HTMLDivElement>(null);
    const lineRef = useRef<HTMLDivElement>(null);

    const pointerIdRef = useRef<number | null>(null);
    const draggingRef = useRef(false);
    const pendingRef = useRef<DragPosition>({time: 0, atEnd: false});
    const dragTrackKeyRef = useRef<string | null>(null);

    const [dragging, setDragging] = useState(false);
    const [previewTime, setPreviewTime] = useState<number | null>(null);

    const currentTrackKey = currentTrack ? `${currentTrack.id}:${currentTrack.src}` : null;

    const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
    const displayTime = clamp(previewTime ?? currentTime, 0, safeDuration);

    const applyProgress = useCallback((time: number) => {
        const ratio = safeDuration > 0 ? clamp(time / safeDuration, 0, 1) : 0;

        if (playedRef.current) {
            playedRef.current.style.clipPath = `inset(0 ${(1 - ratio) * 100}% 0 0)`;
        }

        if (lineRef.current) {
            lineRef.current.style.width = `${ratio * 100}%`;
        }
    }, [safeDuration]);

    // While paused or dragging, follow the store/preview value directly.
    useIsomorphicLayoutEffect(() => {
        if (isPlaying && !dragging) return;

        applyProgress(displayTime);
    }, [applyProgress, displayTime, dragging, isPlaying]);

    useEffect(() => {
        if (!isPlaying || dragging) return;

        let frame = 0;

        const tick = () => {
            const state = usePlayerStore.getState();
            if (!state.isPlaying) {
                applyProgress(state.currentTime);
                return;
            }

            applyProgress(getCurrentTime());
            frame = requestAnimationFrame(tick);
        };

        tick();

        return () => cancelAnimationFrame(frame);
    }, [applyProgress, dragging, getCurrentTime, isPlaying]);

    const readPosition = (clientX: number): DragPosition => {
        const rect = barRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return {time: 0, atEnd: false};

        const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);

        return {
            time: ratio * safeDuration,
            atEnd: clientX >= rect.right - END_POINTER_TOLERANCE_PX,
        };
    };

    // Releases the pointer and resets drag state. Shared by finish and abort.
    const releaseDrag = useCallback(() => {
        draggingRef.current = false;
        if (pointerIdRef.current !== null) {
            const bar = barRef.current;
            if (bar?.hasPointerCapture(pointerIdRef.current)) {
                bar.releasePointerCapture(pointerIdRef.current);
            }
        }
        pointerIdRef.current = null;

        setDragging(false);
        setPreviewTime(null);
    }, []);

    const finishDrag = useCallback(() => {
        if (!draggingRef.current) return;

        releaseDrag();

        const track = usePlayerStore.getState().currentTrack;
        if (track && dragTrackKeyRef.current === `${track.id}:${track.src}`) {
            const {time, atEnd} = pendingRef.current;
            // Passing the exact duration marks the release as "at the end".
            endScrub(atEnd ? safeDuration : time);
        }
    }, [releaseDrag, endScrub, safeDuration]);

    const abortDrag = useCallback(() => {
        if (!draggingRef.current) return;

        releaseDrag();
        cancelScrub();
    }, [releaseDrag, cancelScrub]);

    useEffect(() => () => {
        if (draggingRef.current) cancelScrub();
    }, [cancelScrub]);

    // Release can happen outside the slider or even outside the window, so the
    // drag is finished from a window-level listener as a fallback.
    useEffect(() => {
        if (!dragging) return;

        const handlePointerUp = (event: PointerEvent) => {
            if (pointerIdRef.current === null || event.pointerId !== pointerIdRef.current) return;

            finishDrag();
        };

        const handlePointerCancel = (event: PointerEvent) => {
            if (pointerIdRef.current === null || event.pointerId !== pointerIdRef.current) return;

            abortDrag();
        };

        const handleWindowBlur = () => abortDrag();

        window.addEventListener("pointerup", handlePointerUp);
        window.addEventListener("pointercancel", handlePointerCancel);
        window.addEventListener("blur", handleWindowBlur);

        return () => {
            window.removeEventListener("pointerup", handlePointerUp);
            window.removeEventListener("pointercancel", handlePointerCancel);
            window.removeEventListener("blur", handleWindowBlur);
        };
    }, [dragging, finishDrag, abortDrag]);

    // A track change must invalidate the active drag and any pending seek.
    // Otherwise the next pointer event could apply the old position to the new track.
    useEffect(() => {
        abortDrag();
    }, [abortDrag, currentTrackKey]);

    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (safeDuration === 0) return;
        if (!event.isPrimary || event.button !== 0) return;
        if (usePlayerStore.getState().isScrubbing && !draggingRef.current) return;
        event.preventDefault();
        event.currentTarget.focus();

        // Recover from a drag whose pointerup was lost.
        if (draggingRef.current) abortDrag();

        event.currentTarget.setPointerCapture(event.pointerId);
        pointerIdRef.current = event.pointerId;
        dragTrackKeyRef.current = currentTrackKey;

        const position = readPosition(event.clientX);
        pendingRef.current = position;

        beginScrub();
        draggingRef.current = true;
        setDragging(true);
        setPreviewTime(position.time);
    };

    const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current) return;
        if (event.pointerId !== pointerIdRef.current) return;

        if (dragTrackKeyRef.current !== currentTrackKey) {
            abortDrag();
            return;
        }

        // Pointerup can be missed; hovering with no pressed button means the
        // drag is already over. Finish at the last position that was dragged.
        if (event.pointerType !== "touch" && event.buttons === 0) {
            finishDrag();
            return;
        }

        const position = readPosition(event.clientX);
        pendingRef.current = position;
        setPreviewTime(position.time);
    };

    const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current) return;
        if (pointerIdRef.current !== null && event.pointerId !== pointerIdRef.current) return;

        finishDrag();
    };

    const onPointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (pointerIdRef.current !== null && event.pointerId !== pointerIdRef.current) return;

        abortDrag();
    };

    const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
        if (safeDuration === 0) return;
        if (event.key === "Escape" && draggingRef.current) {
            event.preventDefault();
            abortDrag();
            return;
        }
        if (usePlayerStore.getState().isScrubbing) return;

        const step = event.shiftKey ? safeDuration * SEEK_STEP_RATIO : SEEK_STEP_SECONDS;
        let next: number;

        switch (event.key) {
            case "ArrowLeft":
                next = currentTime - step;
                break;
            case "ArrowRight":
                next = currentTime + step;
                break;
            case "Home":
                next = 0;
                break;
            case "End":
                next = safeDuration;
                break;
            default:
                return;
        }

        event.preventDefault();
        seek(clamp(next, 0, safeDuration));
    };

    return {
        barRef,
        playedRef,
        lineRef,
        dragging,
        displayTime,
        duration: safeDuration > 0 ? safeDuration : null,
        isDurationLoading: safeDuration <= 0 && !error,
        currentTrackId: currentTrack?.id ?? null,
        sliderProps: {
            role: "slider" as const,
            tabIndex: 0,
            "aria-orientation": "horizontal" as const,
            "aria-label": "Seek",
            "aria-valuemin": 0,
            "aria-valuemax": Math.round(safeDuration),
            "aria-valuenow": Math.round(displayTime),
            "aria-valuetext": `${formatTime(displayTime)} of ${formatTime(safeDuration > 0 ? safeDuration : null)}`,
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel,
            onLostPointerCapture: onPointerCancel,
            onKeyDown,
        },
    };
};
