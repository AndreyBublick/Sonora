'use client';

import {useEffect, useRef} from "react";
import {usePlayerStore} from "../model/player";
import type {PlayableTrack} from "../model/player";

const buildSignature = (tracks: PlayableTrack[]) =>
    tracks
        .map((track) =>
            [
                track.src,
                track.id,
                track.title,
                track.artist ?? "",
                track.cover ?? "",
                track.mimeType ?? "",
                track.duration ?? "",
            ].join("|"),
        )
        .join("\n");

/**
 * Publishes metadata of a rendered track list to the player registry.
 *
 * The shared audio engine only knows a track `src`, so it needs this mapping to
 * resolve the track for the global player and to build a queue from the list
 * the user clicked in.
 */
export const useRegisterPlayableTracks = (tracks: PlayableTrack[]) => {
    const registerTracks = usePlayerStore((state) => state.registerTracks);
    const unregisterTracks = usePlayerStore((state) => state.unregisterTracks);

    const tracksRef = useRef(tracks);
    const signature = buildSignature(tracks);

    useEffect(() => {
        tracksRef.current = tracks;
    }, [tracks]);

    useEffect(() => {
        const current = tracksRef.current;
        registerTracks(current);

        const registered = current.map((track) => track.src);

        return () => unregisterTracks(registered);
    }, [registerTracks, unregisterTracks, signature]);
};
