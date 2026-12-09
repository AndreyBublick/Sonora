export type PlayerProgressProps =
    | { compact: true; mobile?: never }
    | { compact?: false; mobile?: boolean };
