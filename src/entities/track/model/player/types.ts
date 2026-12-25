export type PlayableTrack = {
    id: string;
    title: string;
    artist?: string;
    cover?: string;
    src: string;
    mimeType?: string;
    duration?: number;
    liked?: boolean;
    likesCount?: number;
};

export type PlayerState = {
    currentTrack: PlayableTrack | null;
    queue: PlayableTrack[];
    userQueue: PlayableTrack[];
    activeContextId: string | null;
    isPlaying: boolean;
    isOpen: boolean;
    isLoading: boolean;
    error: boolean;
    currentTime: number;
    duration: number;
    isScrubbing: boolean;
    volume: number;
    isMuted: boolean;
    isShuffle: boolean;
    isRepeat: boolean;
    isQueueOpen: boolean;
};
