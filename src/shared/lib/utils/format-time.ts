const SECONDS_IN_MINUTE = 60;
const UNKNOWN_TIME = "--:--";

/**
 * Formats a number of seconds as "m:ss".
 * Returns "--:--" when the value cannot be computed.
 */
export const formatTime = (seconds?: number | null): string => {
    if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return UNKNOWN_TIME;

    const minutes = Math.floor(seconds / SECONDS_IN_MINUTE);
    const rest = Math.floor(seconds % SECONDS_IN_MINUTE);

    return `${minutes}:${rest.toString().padStart(2, "0")}`;
};
