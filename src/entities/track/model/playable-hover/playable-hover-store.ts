'use client';

export type PlayableHoverStore = {
    getSnapshot: () => string | null;
    subscribe: (listener: () => void) => () => void;
    enter: (src: string) => void;
    leave: (src?: string) => void;
};

const HOVER_CLEAR_DELAY = 200;

const isTouchDevice = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: none), (pointer: coarse)").matches;

export const createPlayableHoverStore = (): PlayableHoverStore => {
    let hoveredSrc: string | null = null;
    let clearTimer: number | null = null;
    const listeners = new Set<() => void>();

    const emit = () => {
        listeners.forEach((listener) => listener());
    };

    const cancelScheduledClear = () => {
        if (clearTimer === null) return;
        window.clearTimeout(clearTimer);
        clearTimer = null;
    };

    const setHoveredSrc = (nextSrc: string | null) => {
        if (hoveredSrc === nextSrc) return;
        hoveredSrc = nextSrc;
        emit();
    };

    const enter = (src: string) => {
        if (isTouchDevice()) return;
        cancelScheduledClear();
        setHoveredSrc(src);
    };

    const leave = (src?: string) => {
        if (isTouchDevice()) return;
        cancelScheduledClear();
        clearTimer = window.setTimeout(() => {
            clearTimer = null;
            if (src && hoveredSrc !== src) return;
            setHoveredSrc(null);
        }, HOVER_CLEAR_DELAY);
    };

    return {
        getSnapshot: () => hoveredSrc,
        subscribe: (listener) => {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        enter,
        leave,
    };
};

type PlayCallback = (src: string) => void;

const storesByPlay = new WeakMap<PlayCallback, PlayableHoverStore>();

export const registerPlayableHoverStore = (
    play: PlayCallback,
    store: PlayableHoverStore,
) => {
    storesByPlay.set(play, store);
};

export const getPlayableHoverStore = (play?: PlayCallback) =>
    play ? storesByPlay.get(play) : undefined;
