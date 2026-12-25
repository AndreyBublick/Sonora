/**
 * Checks whether a value is a positive finite duration in seconds.
 */
export const isValidDuration = (value: unknown): value is number =>
    typeof value === "number" && Number.isFinite(value) && value > 0;
