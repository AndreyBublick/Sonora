import {isValidDuration} from "./is-valid-duration";

export type PlaybackProgress = {
    hasValidDuration: boolean;
    progress: number;
};

/**
 * Normalizes raw playback progress into the [0, 1] range.
 * Progress is zero while the media duration is unknown.
 */
export const getPlaybackProgress = (rawProgress: number, duration: number): PlaybackProgress => {
    const hasValidDuration = isValidDuration(duration);

    if (!hasValidDuration || !Number.isFinite(rawProgress)) {
        return {hasValidDuration, progress: 0};
    }

    return {
        hasValidDuration,
        progress: Math.min(1, Math.max(0, rawProgress)),
    };
};
