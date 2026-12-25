'use client';

import {useEffect, useRef} from "react";
import {usePlayerStore} from "../model/player";
import type {PlayableTrack} from "../model/player";
import {getPlayableTracksSignature} from "./get-playable-tracks-signature";

/**
 * Publishes a rendered track list as a playback context.
 *
 * A context is the ordered list the user clicked in. The player keeps its own
 * snapshot of those tracks when playback starts, so unmounting the list never
 * affects the active queue.
 */
export const useRegisterPlaybackContext = (contextId: string, tracks: PlayableTrack[]) => {
    const registerContext = usePlayerStore((state) => state.registerContext);
    const unregisterContext = usePlayerStore((state) => state.unregisterContext);

    const tracksRef = useRef(tracks);
    const signature = getPlayableTracksSignature(tracks);

    useEffect(() => {
        tracksRef.current = tracks;
    }, [tracks]);

    useEffect(() => {
        registerContext(contextId, tracksRef.current);

        return () => unregisterContext(contextId);
    }, [contextId, registerContext, unregisterContext, signature]);
};
