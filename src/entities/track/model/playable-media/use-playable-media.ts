'use client';

import type {AudioPlayback} from "@/src/shared/ui/media-element";
import {getPlaybackProgress} from "@/src/shared/lib/utils";
import {getIsSameTrack, usePlayerStore} from "../player";
import {usePlayableHoveredSrc} from "../playable-hover";

export type UsePlayableMediaParams = {
    src: string;
    onPlay?: (src: string) => void;
    isHovered?: boolean;
};

export type UsePlayableMediaResult = {
    playback: AudioPlayback;
    isHovered: boolean;
};

export const usePlayableMedia = ({
    src,
    onPlay,
    isHovered = false,
}: UsePlayableMediaParams): UsePlayableMediaResult => {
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
    const hoveredSrc = usePlayableHoveredSrc(onPlay);
    const isGroupHovered = hoveredSrc === src;
    const hasOtherHovered = hoveredSrc !== null && !isGroupHovered;
    const showActiveState = isCurrent && !hasOtherHovered;

    const {progress} = getPlaybackProgress(currentTime / duration, duration);

    const playback: AudioPlayback = {
        isCurrent: showActiveState,
        isPlaying: showActiveState && isPlaying,
        isLoading: showActiveState && isLoading,
        hasError: showActiveState && error,
        progress: showActiveState ? progress : 0,
        duration: showActiveState ? duration : 0,
        getCurrentTime: showActiveState ? getCurrentTime : undefined,
        onToggle: () => (onPlay ? onPlay(src) : playBySrc(src)),
    };

    return {
        playback,
        isHovered: isHovered || isGroupHovered,
    };
};
