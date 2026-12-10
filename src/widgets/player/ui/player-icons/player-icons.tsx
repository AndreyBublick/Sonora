import type {IconProps} from "@radix-ui/react-icons/dist/types";

export type {IconProps};

export {
    ShuffleIcon,
    TrackPreviousIcon as PrevIcon,
    TrackNextIcon as NextIcon,
    PlayIcon,
    PauseIcon,
    LoopIcon as RepeatIcon,
    HamburgerMenuIcon as QueueIcon,
    HamburgerMenuIcon as MenuIcon,
    SpeakerLoudIcon as SpeakerIcon,
    SpeakerOffIcon as SpeakerMutedIcon,
    EnterFullScreenIcon as FullscreenIcon,
    ArrowLeftIcon as BackIcon,
    DotsVerticalIcon as MoreIcon,
    CheckIcon,
    MinusCircledIcon as MinusCircleIcon,
    PlusCircledIcon as PlusCircleIcon,
    Cross2Icon as CloseIcon,
} from "@radix-ui/react-icons";

export const MicIcon = ({ width = 20, height = 20, className }: IconProps) => (
    <svg
        width={width}
        height={height}
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z" />
        <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
        <line x1="12" x2="12" y1="18" y2="22" />
        <line x1="8" x2="16" y1="22" y2="22" />
    </svg>
);

export const PlaylistIcon = ({ width = 20, height = 20, className }: IconProps) => (
    <svg
        width={width}
        height={height}
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <line x1="3" y1="6" x2="15" y2="6" />
        <line x1="3" y1="11" x2="15" y2="11" />
        <line x1="3" y1="16" x2="9" y2="16" />
        <path d="M18 9.5 23 14l-5 4.5V9.5Z" />
    </svg>
);

