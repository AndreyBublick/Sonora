export type PlayerProgressProps =
    | { compact: true; mobile?: never; fullscreen?: never }
    | { compact?: false; mobile?: boolean; fullscreen?: boolean };
