'use client';

import {useId} from "react";
import {AudioPlayback, MediaElement} from "@/src/shared/ui/media-element";
import {getPlaybackProgress} from "@/src/shared/lib/utils";
import {usePlaybackScope} from "../../model/contexts/playback-scope";
import {PlayerStore, usePlayerStore} from "../../model/player";
import {PlayableMediaProps} from "./playable-media.props";

const getIsSameTrack = (state:PlayerStore, src: string)=> state.currentTrack?.src === src

export const PlayableMedia = ({src, cover, size, ...mediaProps}: PlayableMediaProps) => {

    const scopeId = usePlaybackScope();
    const fallbackId = useId();
    const ownerId = scopeId ?? fallbackId;
    const isCurrent = usePlayerStore(
        (state) => state.playbackOwnerId === ownerId && getIsSameTrack(state, src),
    );
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const isLoading = usePlayerStore((state) => state.isLoading);
    const error = usePlayerStore((state) => state.error);
    const currentTime = usePlayerStore((state) =>
        state.playbackOwnerId === ownerId && getIsSameTrack(state, src) ? state.currentTime : 0,
    );
    const duration = usePlayerStore((state) =>
        state.playbackOwnerId === ownerId && getIsSameTrack(state, src) ? state.duration : 0,
    );
    const playBySrc = usePlayerStore((state) => state.playBySrc);
    const getCurrentTime = usePlayerStore((state) => state.getCurrentTime);

    const {progress} = getPlaybackProgress(currentTime / duration, duration);

    const playback: AudioPlayback = {
        isPlaying: isCurrent && isPlaying,
        isLoading: isCurrent && isLoading,
        hasError: isCurrent && error,
        progress,
        duration,
        getCurrentTime: isCurrent ? getCurrentTime : undefined,
        onToggle: () => playBySrc(src, ownerId),
    };

    return (
        <MediaElement
            type="audio"
            src={src}
            cover={cover}
            sizePlayElement={size}
            playback={playback}
            {...mediaProps}
        />
    );
};
