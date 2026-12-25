'use client';

import {
    type PointerEvent as ReactPointerEvent,
    useCallback,
    useSyncExternalStore,
} from "react";
import {getPlayableHoverStore} from "./playable-hover-store";

const getServerSnapshot = () => null;
const noopUnsubscribe = () => {};

export const usePlayableHoveredSrc = (onPlay?: (src: string) => void) => {
    const store = getPlayableHoverStore(onPlay);

    const subscribe = useCallback(
        (listener: () => void) =>
            store ? store.subscribe(listener) : noopUnsubscribe,
        [store],
    );
    const getSnapshot = useCallback(
        () => store?.getSnapshot() ?? null,
        [store],
    );

    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};

export const usePlayableHoverHandlers = (
    onPlay: ((src: string) => void) | undefined,
    src: string,
) => {
    const store = getPlayableHoverStore(onPlay);

    const onPointerEnter = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            if (event.pointerType === "touch") return;
            store?.enter(src);
        },
        [store, src],
    );

    const onPointerLeave = useCallback(
        (event: ReactPointerEvent<HTMLDivElement>) => {
            if (event.pointerType === "touch") return;
            store?.leave(src);
        },
        [store, src],
    );

    return {onPointerEnter, onPointerLeave};
};
