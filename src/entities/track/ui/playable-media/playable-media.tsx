'use client';

import {AudioPlayback, MediaElement} from "@/src/shared/ui/media-element";
import {getPlaybackProgress} from "@/src/shared/lib/utils";
import {getIsSameTrack, usePlayerStore} from "../../model/player";
import {PlayableMediaProps} from "./playable-media.props";

export const PlayableMedia = ({src, cover, size, onPlay, ...mediaProps}: PlayableMediaProps) => {
    const isCurrent = usePlayerStore(
        (state) => getIsSameTrack(state, src),
    );
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const isLoading = usePlayerStore((state) => state.isLoading);
    const error = usePlayerStore((state) => state.error);
    const currentTime = usePlayerStore((state) =>
        getIsSameTrack(state, src) ? state.currentTime : 0,
    );
    const duration = usePlayerStore((state) =>
        getIsSameTrack(state, src) ? state.duration : 0,
    );
    const playBySrc = usePlayerStore((state) => state.playBySrc);
    const getCurrentTime = usePlayerStore((state) => state.getCurrentTime);

    const {progress} = getPlaybackProgress(currentTime / duration, duration);

    const playback: AudioPlayback = {
        isCurrent,
        isPlaying: isCurrent && isPlaying,
        isLoading: isCurrent && isLoading,
        hasError: isCurrent && error,
        progress,
        duration,
        getCurrentTime: isCurrent ? getCurrentTime : undefined,
        onToggle: () => (onPlay ? onPlay(src) : playBySrc(src)),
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
