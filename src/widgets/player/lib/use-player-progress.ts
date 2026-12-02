'use client';

import {useCallback, useEffect, useLayoutEffect, useRef, useState} from "react";
import type {KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent} from "react";
import {usePlayerStore} from "@/src/entities/track";
import {formatTime} from "@/src/shared/lib";

const SEEK_STEP_SECONDS = 5;
const SEEK_STEP_RATIO = 0.1;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export const usePlayerProgress = () => {
    const currentTrack = usePlayerStore((s) => s.currentTrack);
    const currentTime = usePlayerStore((s) => s.currentTime);
    const duration = usePlayerStore((s) => s.duration);
    const isPlaying = usePlayerStore((s) => s.isPlaying);
    const seek = usePlayerStore((s) => s.seek);
    const getCurrentTime = usePlayerStore((s) => s.getCurrentTime);

    const barRef = useRef<HTMLDivElement>(null);
    const playedRef = useRef<HTMLDivElement>(null);
    const lineRef = useRef<HTMLDivElement>(null);
    const rafRef = useRef<number | null>(null);
    const pendingSeekRef = useRef(0);

    const [dragging, setDragging] = useState(false);
    const [previewTime, setPreviewTime] = useState<number | null>(null);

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
            applyProgress(getCurrentTime());
            frame = requestAnimationFrame(tick);
        };

        tick();

        return () => cancelAnimationFrame(frame);
    }, [applyProgress, dragging, getCurrentTime, isPlaying]);

    const timeFromClientX = (clientX: number) => {
        const rect = barRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return 0;

        return clamp((clientX - rect.left) / rect.width, 0, 1) * safeDuration;
    };

    // Seeking on every pointermove makes the audio stutter, so seeks are throttled to one per frame.
    const scheduleSeek = (time: number) => {
        pendingSeekRef.current = time;

        if (rafRef.current !== null) return;

        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            seek(pendingSeekRef.current);
        });
    };

    useEffect(() => () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    }, []);

    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (safeDuration === 0) return;

        event.currentTarget.setPointerCapture(event.pointerId);

        const time = timeFromClientX(event.clientX);
        setDragging(true);
        setPreviewTime(time);
        seek(time);
    };

    const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!dragging) return;

        const time = timeFromClientX(event.clientX);
        setPreviewTime(time);
        scheduleSeek(time);
    };

    const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!dragging) return;

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        setDragging(false);
        setPreviewTime(null);
    };

    const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
        if (safeDuration === 0) return;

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
            onPointerUp: endDrag,
            onPointerCancel: endDrag,
            onKeyDown,
        },
    };
};
