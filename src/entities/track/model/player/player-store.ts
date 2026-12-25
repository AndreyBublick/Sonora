'use client';

import {create} from "zustand";
import {audioEngine} from "./audio-engine";
import type {PlayerState, PlayableTrack} from "./types";

const initialState: PlayerState = {
    currentTrack: null,
    queue: [],
    userQueue: [],
    activeContextId: null,
    isPlaying: false,
    isOpen: false,
    isLoading: false,
    error: false,
    currentTime: 0,
    duration: 0,
    isScrubbing: false,
    volume: 1,
    isMuted: false,
    isShuffle: false,
    isRepeat: false,
    isQueueOpen: false,
};

const DEFAULT_VOLUME = 0.5;

const uniqueTracks = (tracks: PlayableTrack[]) =>
    tracks.filter((track, index) => tracks.findIndex((item) => item.id === track.id) === index);

const isSameTrack = (a: PlayableTrack, b: PlayableTrack) =>
    a.src === b.src &&
    a.id === b.id &&
    a.title === b.title &&
    a.artist === b.artist &&
    a.cover === b.cover &&
    a.mimeType === b.mimeType &&
    a.duration === b.duration;

const buildQueue = (track: PlayableTrack, queue?: PlayableTrack[]) => {
    const nextQueue = uniqueTracks(queue && queue.length > 0 ? queue : [track]);
    if (!nextQueue.some((item) => item.id === track.id)) nextQueue.push(track);
    return nextQueue;
};

// Context tracks are played first, then the user's explicitly queued tracks.
const getQueueOrder = (state: Pick<PlayerStore, "queue" | "userQueue">) => [...state.queue, ...state.userQueue];

const getMediaDuration = (audio: HTMLAudioElement) => {
    const value = audio.duration;
    return Number.isFinite(value) && value > 0 ? value : 0;
};

const isMediaEnded = (audio: HTMLAudioElement) => {
    const duration = getMediaDuration(audio);

    return audio.ended || (duration > 0 && audio.currentTime >= duration);
};

export type PlayerStore = PlayerState & {
    registry: PlayableTrack[];
    contexts: Record<string, PlayableTrack[]>;
    registerTracks: (tracks: PlayableTrack[]) => void;
    unregisterTracks: (srcs: string[]) => void;
    registerContext: (contextId: string, tracks: PlayableTrack[]) => void;
    unregisterContext: (contextId: string) => void;
    playFromContext: (contextId: string, src: string) => void;
    playBySrc: (src: string, queue?: PlayableTrack[]) => void;
    play: (track: PlayableTrack, queue?: PlayableTrack[]) => void;
    toggle: (track: PlayableTrack, queue?: PlayableTrack[]) => void;
    togglePlay: () => void;
    seek: (time: number) => void;
    beginScrub: () => void;
    endScrub: (time?: number) => void;
    cancelScrub: () => void;
    setVolume: (volume: number) => void;
    toggleMute: () => void;
    toggleShuffle: () => void;
    toggleRepeat: () => void;
    toggleQueue: () => void;
    next: () => void;
    prev: () => void;
    close: () => void;
    open: () => void;
    addToQueue: (track: PlayableTrack) => void;
    removeFromQueue: (id: string) => void;
    getCurrentTime: () => number;
};

export const usePlayerStore = create<PlayerStore>()((set, get) => {
    let initialized = false;
    let wasPlayingBeforeScrub = false;
    let loadRequest = 0;

    // True when the element already holds the source of the selected track.
    // While a new track is downloading the element still has the previous
    // source, and its events must not leak into the new track's state.
    const isActiveSource = () => {
        const track = get().currentTrack;
        return Boolean(track) && audioEngine.getLoadedSrc() === track?.src;
    };

    const startPlayback = () => {
        set({isPlaying: true, error: false});
        void audioEngine.play(() => set({isPlaying: false, isLoading: false, error: true}));
    };

    const loadAndPlay = async (track: PlayableTrack, shouldPlay = true) => {
        const request = ++loadRequest;
        wasPlayingBeforeScrub = false;

        // Apply the new track before the fade-out: the outgoing element keeps
        // emitting events for a few milliseconds, and its position must never
        // be shown on the freshly selected track.
        set({
            currentTrack: track,
            isPlaying: shouldPlay,
            isOpen: true,
            isLoading: true,
            error: false,
            currentTime: 0,
            duration: 0,
            isScrubbing: false,
        });

        // Let the previous track fade out before swapping the source, otherwise
        // the cut happens at full volume and produces a click.
        await audioEngine.pauseAndWait();

        if (request !== loadRequest) return;

        const loaded = await audioEngine.load(track.src, track.mimeType);

        if (request !== loadRequest) return;

        if (!loaded) {
            set({isPlaying: false, isLoading: false, error: true});
            return;
        }

        const audio = audioEngine.getAudio();
        set({duration: getMediaDuration(audio), isLoading: audio.readyState < 3});

        // The user may have paused the track while it was downloading.
        if (shouldPlay && get().isPlaying) startPlayback();
        else set({isPlaying: false, isLoading: false});
    };

    const restart = (shouldPlay = true) => {
        wasPlayingBeforeScrub = false;
        set({isScrubbing: false});
        audioEngine.seek(0);
        // A track change may still be downloading, so starting now would play
        // the previous track. The pending load starts playback when it is done.
        if (shouldPlay && isActiveSource()) startPlayback();
        set({currentTime: 0});
    };

    const next = () => {
        const {currentTrack, isShuffle, isPlaying} = get();
        const queue = getQueueOrder(get());
        if (!currentTrack || queue.length === 0) return;
        if (queue.length === 1) {
            restart(isPlaying);
            return;
        }

        const found = queue.findIndex((track) => track.id === currentTrack.id);
        const currentIdx = found === -1 ? 0 : found;

        let nextIdx: number;
        if (isShuffle) {
            nextIdx = (currentIdx + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length;
        } else {
            nextIdx = (currentIdx + 1) % queue.length;
        }

        loadAndPlay(queue[nextIdx], isPlaying);
    };

    const prev = () => {
        const {currentTrack, isShuffle, isPlaying} = get();
        const queue = getQueueOrder(get());
        if (!currentTrack || queue.length === 0) return;
        if (audioEngine.getCurrentTime() > 3 || queue.length === 1) {
            restart(isPlaying);
            return;
        }

        const found = queue.findIndex((track) => track.id === currentTrack.id);
        const currentIdx = found === -1 ? 0 : found;

        const prevIdx = isShuffle
            ? (currentIdx + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length
            : (currentIdx - 1 + queue.length) % queue.length;

        loadAndPlay(queue[prevIdx], isPlaying);
    };

    const advanceFromEnd = (keepPlaying: boolean) => {
        const {currentTrack, isRepeat, isShuffle} = get();
        const queue = getQueueOrder(get());

        if (isRepeat) {
            restart();
            return;
        }

        const currentIndex = queue.findIndex((track) => track.id === currentTrack?.id);
        if (queue.length > 1 && (isShuffle || currentIndex < queue.length - 1)) {
            set({isPlaying: true});
            next();
            return;
        }

        // Nothing left to advance to: the user still expects playback to start.
        if (keepPlaying) {
            restart();
            return;
        }

        set({isPlaying: false, isLoading: false, currentTime: 0, duration: 0});
    };

    const onEnded = () => {
        // Seeking during a drag can land on the media end and fire `ended`.
        // Advancing here would make the drag skip through the whole queue.
        if (get().isScrubbing || !get().isOpen || !get().isPlaying || !isMediaEnded(audioEngine.getAudio())) return;

        advanceFromEnd(false);
    };

    const ensureInitialized = () => {
        if (initialized || typeof window === "undefined") return;
        initialized = true;

        const audio = audioEngine.getAudio();

        audio.addEventListener("timeupdate", () => {
            if (!isActiveSource()) return;
            set({currentTime: audio.currentTime, duration: getMediaDuration(audio)});
        });
        audio.addEventListener("loadedmetadata", () => {
            set({duration: getMediaDuration(audio)});
        });
        audio.addEventListener("durationchange", () => {
            set({duration: getMediaDuration(audio)});
        });
        audio.addEventListener("canplay", () => set({isLoading: false}));
        audio.addEventListener("waiting", () => set({isLoading: !audio.paused}));
        audio.addEventListener("playing", () => set({isLoading: false, error: false}));
        audio.addEventListener("play", () => {
            if (!audio.paused) set({isPlaying: true, currentTime: audio.currentTime});
        });
        audio.addEventListener("pause", () => {
            if (audio.paused && !audio.ended && !get().isScrubbing && isActiveSource()) {
                set({isPlaying: false, isLoading: false, currentTime: audio.currentTime});
            }
        });
        audio.addEventListener("error", () => set({isLoading: false, error: true, isPlaying: false}));
        audio.addEventListener("ended", onEnded);
    };

    const play = (track: PlayableTrack, queue?: PlayableTrack[]) => {
        ensureInitialized();

        set({queue: buildQueue(track, queue), userQueue: [], activeContextId: null});
        loadAndPlay(track);
    };

    const toggle = (track: PlayableTrack, queue?: PlayableTrack[]) => {
        ensureInitialized();

        if (get().currentTrack?.id === track.id && get().currentTrack?.src === track.src) {
            togglePlay();
            return;
        }

        play(track, queue);
    };

    const registerTracks = (tracks: PlayableTrack[]) => {
        if (tracks.length === 0) return;

        const registry = [...get().registry];
        let changed = false;

        tracks.forEach((track) => {
            const index = registry.findIndex((item) => item.src === track.src);

            if (index === -1) {
                registry.push(track);
                changed = true;
                return;
            }

            if (!isSameTrack(registry[index], track)) {
                registry[index] = track;
                changed = true;
            }
        });

        if (changed) set({registry});
    };

    const unregisterTracks = (srcs: string[]) => {
        if (srcs.length === 0) return;

        const current = get().registry;
        const registry = current.filter((track) => !srcs.includes(track.src));

        if (registry.length !== current.length) set({registry});
    };

    const registerContext = (contextId: string, tracks: PlayableTrack[]) => {
        if (!contextId) return;
        set({contexts: {...get().contexts, [contextId]: tracks}});
    };

    const unregisterContext = (contextId: string) => {
        const {contexts} = get();
        if (!(contextId in contexts)) return;

        const nextContexts = {...contexts};
        delete nextContexts[contextId];
        set({contexts: nextContexts});
    };

    const playFromContext = (contextId: string, src: string) => {
        const contextTracks = get().contexts[contextId];

        if (!contextTracks || contextTracks.length === 0) {
            playBySrc(src);
            return;
        }

        const track = contextTracks.find((item) => item.src === src)
            ?? get().registry.find((item) => item.src === src);
        if (!track) return;

        ensureInitialized();

        if (get().currentTrack?.src === src) {
            set({queue: buildQueue(track, contextTracks), userQueue: [], activeContextId: contextId});
            togglePlay();
            return;
        }

        set({queue: buildQueue(track, contextTracks), userQueue: [], activeContextId: contextId});
        loadAndPlay(track);
    };

    const playBySrc = (src: string, queue?: PlayableTrack[]) => {
        const {registry, currentTrack} = get();

        if (currentTrack?.src === src) {
            if (queue && queue.length > 0) {
                set({queue: buildQueue(currentTrack, queue), userQueue: [], activeContextId: null});
            }
            togglePlay();
            return;
        }

        const track = registry.find((item) => item.src === src)
            ?? queue?.find((item) => item.src === src);
        if (!track) return;

        toggle(track, queue);
    };

    const togglePlay = () => {
        const {currentTrack, isPlaying} = get();
        if (!currentTrack) return;

        if (get().isScrubbing) {
            wasPlayingBeforeScrub = !wasPlayingBeforeScrub;
            set({isPlaying: wasPlayingBeforeScrub});
            return;
        }

        if (isPlaying) {
            // While another track is still downloading the element holds the
            // previous source, so its position must not be captured here. Keep
            // `isLoading` set so a play click resumes the pending download.
            const pausedAt = get().isLoading ? get().currentTime : audioEngine.getCurrentTime();
            audioEngine.pause();
            wasPlayingBeforeScrub = false;
            set({isPlaying: false, currentTime: pausedAt});
            return;
        }

        set({isOpen: true});
        if (get().error) {
            set({currentTime: 0, duration: 0, isLoading: true, isPlaying: true});
            void audioEngine.load(currentTrack.src, currentTrack.mimeType, true).then((loaded) => {
                if (!loaded) {
                    set({isPlaying: false, isLoading: false, error: true});
                    return;
                }
                if (get().isPlaying) startPlayback();
                else set({isLoading: false});
            });
            return;
        }

        // The track is still downloading: only remember the play intent, the
        // pending load starts playback as soon as the source is ready.
        if (get().isLoading) {
            set({isPlaying: true});
            return;
        }

        // A paused track can already be at its end (for example after a seek).
        // Play then continues the queue instead of restarting the same track.
        if (isMediaEnded(audioEngine.getAudio())) {
            advanceFromEnd(true);
            return;
        }

        startPlayback();
    };

    const seek = (time: number) => {
        const appliedTime = audioEngine.seek(time);
        set({currentTime: appliedTime});
    };

    const beginScrub = () => {
        if (get().isScrubbing || !get().currentTrack) return;
        wasPlayingBeforeScrub = get().isPlaying;
        set({isScrubbing: true, isLoading: false});
        audioEngine.pause();
    };

    const endScrub = (time?: number) => {
        if (!get().isScrubbing) return;

        const audio = audioEngine.getAudio();
        const duration = getMediaDuration(audio);
        const wasPlaying = wasPlayingBeforeScrub;
        wasPlayingBeforeScrub = false;

        const atEnd =
            typeof time === "number" &&
            Number.isFinite(time) &&
            duration > 0 &&
            time >= duration;

        set({isScrubbing: false});

        if (atEnd) {
            const appliedTime = audioEngine.seekToEnd();
            set({currentTime: appliedTime});

            if (wasPlaying) advanceFromEnd(false);
            else set({isPlaying: false});
            return;
        }

        if (typeof time === "number" && Number.isFinite(time)) {
            seek(time);
        }

        // `pause()` fades out before actually pausing, so the element may still
        // be playing here. Calling play() both resumes a paused element and
        // cancels a pending fade-out pause.
        if (wasPlaying && !audio.ended) {
            startPlayback();
        }
    };

    const cancelScrub = () => {
        if (!get().isScrubbing) return;
        endScrub(audioEngine.getCurrentTime());
    };

    const setVolume = (volume: number) => {
        if (!Number.isFinite(volume)) return;
        const next = Math.min(1, Math.max(0, volume));
        const muted = next === 0;

        audioEngine.setVolume(next);
        // Moving the slider must also lift the native mute flag, otherwise the
        // <audio> element stays silent while the store already reports a volume.
        audioEngine.setMuted(muted);
        set({volume: next, isMuted: muted});
    };

    const toggleMute = () => {
        const {isMuted, volume} = get();
        const nextMuted = !isMuted;

        if (!nextMuted && volume === 0) {
            // Unmuting at zero volume would stay silent, so restore a sane level.
            audioEngine.setVolume(DEFAULT_VOLUME);
            audioEngine.setMuted(false);
            set({volume: DEFAULT_VOLUME, isMuted: false});
            return;
        }

        audioEngine.setMuted(nextMuted);
        set({isMuted: nextMuted});
    };

    const toggleShuffle = () => set({isShuffle: !get().isShuffle});

    const toggleRepeat = () => set({isRepeat: !get().isRepeat});

    const toggleQueue = () => set({isQueueOpen: !get().isQueueOpen});

    const addToQueue = (track: PlayableTrack) => {
        if (getQueueOrder(get()).some((item) => item.id === track.id)) return;
        set({userQueue: [...get().userQueue, track]});
    };

    const removeFromQueue = (id: string) => {
        const {queue, userQueue, currentTrack, isPlaying} = get();
        const queueIndex = queue.findIndex((track) => track.id === id);
        const userQueueIndex = userQueue.findIndex((track) => track.id === id);
        if (queueIndex === -1 && userQueueIndex === -1) return;

        const nextQueue = queueIndex === -1 ? queue : queue.filter((_, i) => i !== queueIndex);
        const nextUserQueue = userQueueIndex === -1 ? userQueue : userQueue.filter((_, i) => i !== userQueueIndex);
        const orderedQueue = [...nextQueue, ...nextUserQueue];

        if (orderedQueue.length === 0) {
            audioEngine.pause();
            set({
                queue: [],
                userQueue: [],
                activeContextId: null,
                currentTrack: null,
                isPlaying: false,
                isOpen: false,
                currentTime: 0,
                duration: 0,
                isLoading: false,
                error: false,
                isScrubbing: false,
                isQueueOpen: false,
            });
            return;
        }

        if (currentTrack?.id === id) {
            const currentOrder = getQueueOrder(get());
            const index = currentOrder.findIndex((track) => track.id === id);
            const nextTrack = orderedQueue[Math.min(index, orderedQueue.length - 1)];
            set({queue: nextQueue, userQueue: nextUserQueue});
            loadAndPlay(nextTrack, isPlaying);
        } else {
            set({queue: nextQueue, userQueue: nextUserQueue});
        }
    };

    const close = () => {
        const pausedAt = audioEngine.getCurrentTime();
        audioEngine.pause();
        wasPlayingBeforeScrub = false;
        set({isPlaying: false, isOpen: false, isLoading: false, isScrubbing: false, isQueueOpen: false, currentTime: pausedAt});
    };

    const open = () => set({isOpen: true});

    const getCurrentTime = () => audioEngine.getCurrentTime();

    return {
        ...initialState,
        registry: [],
        contexts: {},
        registerTracks,
        unregisterTracks,
        registerContext,
        unregisterContext,
        playFromContext,
        playBySrc,
        play,
        toggle,
        togglePlay,
        seek,
        beginScrub,
        endScrub,
        cancelScrub,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        toggleQueue,
        next,
        prev,
        close,
        open,
        addToQueue,
        removeFromQueue,
        getCurrentTime,
    };
});
