'use client';

import {useCallback, useId, useMemo} from "react";
import type {FlatTrack} from "../model/types";
import {usePlayerStore} from "../model/player";
import {toPlayableTracks} from "./to-playable-track";
import {useRegisterPlayableTracks} from "./use-register-playable-tracks";
import {useRegisterPlaybackContext} from "./use-register-playback-context";
import {
    createPlayableHoverStore,
    registerPlayableHoverStore,
} from "../model/playable-hover";

export const usePlayableQueue = (items: FlatTrack[], contextId?: string) => {
    const generatedContextId = useId();
    const resolvedContextId = contextId ?? generatedContextId;
    const playableTracks = useMemo(() => toPlayableTracks(items), [items]);
    const playFromContext = usePlayerStore((state) => state.playFromContext);
    const play = useCallback(
        (src: string) => playFromContext(resolvedContextId, src),
        [playFromContext, resolvedContextId],
    );
    const hoverStore = useMemo(() => createPlayableHoverStore(), []);
    useMemo(() => registerPlayableHoverStore(play, hoverStore), [play, hoverStore]);
    const hover = useMemo(
        () => ({
            enter: hoverStore.enter,
            leave: hoverStore.leave,
        }),
        [hoverStore],
    );

    useRegisterPlayableTracks(playableTracks);
    useRegisterPlaybackContext(resolvedContextId, playableTracks);

    return {play, tracks: playableTracks, hover};
};
