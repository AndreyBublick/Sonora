'use client'
import { useEffect, useRef, useState } from "react";
import { getPlaybackProgress } from "@/src/shared/lib/utils";
import { AudioPlayback, OnLoadMedia } from "@/src/shared/ui/media-element";

const clampRatio = (value: number) => Math.min(1, Math.max(0, value));

export type CircularAudioPlayerOptions = {
    playback?: AudioPlayback;
    onLoadMedia?: OnLoadMedia;
    size?: number;
    isCircle?: boolean;
    isHovered?: boolean;
};

export const useCircularAudioPlayer = ({
    playback,
    onLoadMedia,
    size = 50,
    isCircle = true,
    isHovered = false,
}: CircularAudioPlayerOptions) => {
    const [isOverLocal, setIsOverLocal] = useState(false);
    const [isTouch, setIsTouch] = useState(false);
    const circleRef = useRef<SVGCircleElement>(null);

    const isOver = isHovered || isOverLocal;
    const isCurrent = playback?.isCurrent ?? false;
    const playing = playback?.isPlaying ?? false;
    const isActive = isOver || playing || isCurrent;
    const hasError = playback?.hasError ?? false;
    const showLoading = playing && (playback?.isLoading ?? false) && !hasError;
    const rawProgress = playback?.progress ?? 0;
    const duration = playback?.duration ?? 0;

    const { hasValidDuration, progress } = getPlaybackProgress(rawProgress, duration);

    const controlSize = isTouch && isCircle ? Math.min(Math.max(size, 28), 56) : size;
    const isTouchControl = isTouch && isCircle;
    const showCoverDim = isTouch || isActive;
    const stroke = isTouch && controlSize <= 36 ? 3 : 4;
    const r = (controlSize - stroke) / 2;
    const c = 2 * Math.PI * r;
    const progressOffset = c * (1 - progress);
    const showControls = isActive || isTouch;
    const isControlVisible = isTouch ? true : isActive;
    const isProgressVisible = isActive;
    const iconSize = isTouch ? controlSize * 0.44 : size * 0.4;
    const iconPadding = isTouch ? (isTouchControl ? 0 : controlSize * 0.24) : size * 0.28;
    const getCurrentTime = playback?.getCurrentTime;

    const toggle = () => playback?.onToggle();

    const handleMouseEnter = () => {
        if (!isTouch) setIsOverLocal(true);
    };

    const handleMouseLeave = () => {
        setIsOverLocal(false);
    };

    useEffect(() => {
        const query = window.matchMedia("(hover: none), (pointer: coarse)");
        const update = () => setIsTouch(query.matches);

        update();
        query.addEventListener("change", update);

        return () => query.removeEventListener("change", update);
    }, []);

    useEffect(() => {
        if (duration > 0) onLoadMedia?.({ duration });
    }, [duration, onLoadMedia]);

    useEffect(() => {
        const circle = circleRef.current;
        if (!circle) return;

        const paint = (ratio: number) => {
            circle.style.strokeDashoffset = `${c * (1 - clampRatio(ratio))}`;
        };

        if (!playing || !hasValidDuration || !getCurrentTime) {
            paint(progress);
            return;
        }

        let frame = 0;
        const tick = () => {
            const time = getCurrentTime();
            if (Number.isFinite(time)) paint(time / duration);
            frame = requestAnimationFrame(tick);
        };

        tick();

        return () => cancelAnimationFrame(frame);
    }, [c, duration, getCurrentTime, hasValidDuration, playing, progress]);

    return {
        isTouch,
        playing,
        isActive,
        hasError,
        showLoading,
        controlSize,
        isTouchControl,
        showCoverDim,
        stroke,
        r,
        c,
        progress,
        progressOffset,
        showControls,
        isControlVisible,
        isProgressVisible,
        iconSize,
        iconPadding,
        circleRef,
        toggle,
        handleMouseEnter,
        handleMouseLeave,
    };
};
