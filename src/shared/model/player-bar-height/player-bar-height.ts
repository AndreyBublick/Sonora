'use client';

// Player bar height (px), shared between the player widget and the right rail.
// The rail subscribes to it so it can set the player's horizontal inset the
// moment the fixed player appears or disappears — before the first paint —
// instead of waiting for a scroll/resize event (which never fires on open).
const listeners = new Set<() => void>();

let height = 0;

export const subscribePlayerBarHeight = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

export const getPlayerBarHeight = () => height;

export const setPlayerBarHeight = (next: number) => {
    if (height === next) return;
    height = next;
    listeners.forEach((listener) => listener());
};
