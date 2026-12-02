'use client';

import {AudioPlayback, MediaElement} from "@/src/shared/ui/media-element";
import {usePlayerStore} from "../../model/player";
import {PlayableMediaProps} from "./playable-media.props";

export const PlayableMedia = ({src, cover, size, ...mediaProps}: PlayableMediaProps) => {
    const isCurrent = usePlayerStore((state) => state.currentTrack?.src === src);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const isLoading = usePlayerStore((state) => state.isLoading);
    const error = usePlayerStore((state) => state.error);
    const currentTime = usePlayerStore((state) => (state.currentTrack?.src === src ? state.currentTime : 0));
    const duration = usePlayerStore((state) => (state.currentTrack?.src === src ? state.duration : 0));
    const playBySrc = usePlayerStore((state) => state.playBySrc);

    const playback: AudioPlayback = {
        isPlaying: isCurrent && isPlaying,
        isLoading: isCurrent && isLoading,
        hasError: isCurrent && error,
        progress: duration > 0 ? currentTime / duration : 0,
        duration,
        onToggle: () => playBySrc(src),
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
