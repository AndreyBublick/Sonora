'use client';

import {create} from "zustand";
import {audioEngine} from "./audio-engine";
import type {PlayerState, PlayableTrack} from "./types";

const initialState: PlayerState = {
    currentTrack: null,
    queue: [],
    isPlaying: false,
    isOpen: false,
    isLoading: false,
    error: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    isShuffle: false,
    isRepeat: false,
    isQueueOpen: false,
};

const DEFAULT_VOLUME = 0.5;

const isSameTrack = (a: PlayableTrack, b: PlayableTrack) =>
    a.src === b.src &&
    a.id === b.id &&
    a.title === b.title &&
    a.artist === b.artist &&
    a.cover === b.cover &&
    a.duration === b.duration;

export type PlayerStore = PlayerState & {
    registry: PlayableTrack[];
    registerTracks: (tracks: PlayableTrack[]) => void;
    unregisterTracks: (srcs: string[]) => void;
    playBySrc: (src: string) => void;
    play: (track: PlayableTrack, queue?: PlayableTrack[]) => void;
    toggle: (track: PlayableTrack, queue?: PlayableTrack[]) => void;
    togglePlay: () => void;
    seek: (time: number) => void;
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

    const loadAndPlay = (track: PlayableTrack) => {
        set({
            currentTrack: track,
            isPlaying: true,
            isOpen: true,
            isLoading: true,
            error: false,
            currentTime: 0,
            duration: track.duration ?? 0,
        });

        audioEngine.load(track.src);
        audioEngine.play();
    };

    const restart = () => {
        audioEngine.seek(0);
        audioEngine.play();
        set({currentTime: 0, isPlaying: true});
    };

    const next = () => {
        const {queue, currentTrack, isShuffle} = get();
        if (!currentTrack || queue.length === 0) return;
        if (queue.length === 1) {
            restart();
            return;
        }

        const found = queue.findIndex((track) => track.id === currentTrack.id);
        const currentIdx = found === -1 ? 0 : found;

        let nextIdx: number;
        if (isShuffle) {
            do {
                nextIdx = Math.floor(Math.random() * queue.length);
            } while (nextIdx === currentIdx);
        } else {
            nextIdx = (currentIdx + 1) % queue.length;
        }

        loadAndPlay(queue[nextIdx]);
    };

    const prev = () => {
        const {queue, currentTrack, isShuffle} = get();
        if (!currentTrack || queue.length === 0) return;
        if (queue.length === 1) {
            restart();
            return;
        }

        const found = queue.findIndex((track) => track.id === currentTrack.id);
        const currentIdx = found === -1 ? 0 : found;

        const prevIdx = isShuffle
            ? Math.floor(Math.random() * queue.length)
            : (currentIdx - 1 + queue.length) % queue.length;

        loadAndPlay(queue[prevIdx]);
    };

    const onEnded = () => {
        const {queue, isShuffle, isRepeat} = get();

        if (isRepeat) {
            restart();
        } else if (queue.length > 1 || isShuffle) {
            next();
        } else {
            set({isPlaying: false, currentTime: 0});
        }
    };

    const ensureInitialized = () => {
        if (initialized || typeof window === "undefined") return;
        initialized = true;

        const audio = audioEngine.getAudio();

        audio.addEventListener("timeupdate", () => {
            set({currentTime: audio.currentTime, duration: audio.duration || get().duration});
        });
        audio.addEventListener("durationchange", () => {
            set({duration: audio.duration || get().duration});
        });
        audio.addEventListener("canplay", () => set({isLoading: false}));
        audio.addEventListener("play", () => set({isPlaying: true}));
        audio.addEventListener("pause", () => set({isPlaying: false, currentTime: audio.currentTime}));
        audio.addEventListener("error", () => set({isLoading: false, error: true, isPlaying: false}));
        audio.addEventListener("ended", onEnded);
    };

    const play = (track: PlayableTrack, queue?: PlayableTrack[]) => {
        ensureInitialized();

        const nextQueue = queue && queue.length > 0 ? queue : [track];
        set({queue: nextQueue});
        loadAndPlay(track);
    };

    const toggle = (track: PlayableTrack, queue?: PlayableTrack[]) => {
        ensureInitialized();

        if (get().currentTrack?.id === track.id) {
            if (get().isPlaying) {
                audioEngine.pause();
            } else {
                audioEngine.play();
                set({isOpen: true});
            }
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

    const playBySrc = (src: string) => {
        const {registry, currentTrack} = get();

        if (currentTrack?.src === src) {
            toggle(currentTrack);
            return;
        }

        const track = registry.find((item) => item.src === src);
        if (!track) return;

        toggle(track, registry.slice());
    };

    const togglePlay = () => {
        const {currentTrack, isPlaying} = get();
        if (!currentTrack) return;

        if (isPlaying) audioEngine.pause();
        else audioEngine.play();
    };

    const seek = (time: number) => {
        audioEngine.seek(time);
        set({currentTime: time});
    };

    const setVolume = (volume: number) => {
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
        set({queue: [...get().queue, track]});
    };

    const removeFromQueue = (id: string) => {
        const {queue, currentTrack} = get();
        const index = queue.findIndex((track) => track.id === id);
        if (index === -1) return;

        const nextQueue = queue.filter((_, i) => i !== index);

        if (nextQueue.length === 0) {
            audioEngine.pause();
            set({
                queue: [],
                currentTrack: null,
                isPlaying: false,
                isOpen: false,
                currentTime: 0,
                duration: 0,
            });
            return;
        }

        if (currentTrack?.id === id) {
            const nextTrack = nextQueue[Math.min(index, nextQueue.length - 1)];
            set({queue: nextQueue});
            loadAndPlay(nextTrack);
        } else {
            set({queue: nextQueue});
        }
    };

    const close = () => {
        audioEngine.pause();
        set({isPlaying: false, isOpen: false});
    };

    const open = () => set({isOpen: true});

    const getCurrentTime = () => audioEngine.getCurrentTime();

    return {
        ...initialState,
        registry: [],
        registerTracks,
        unregisterTracks,
        playBySrc,
        play,
        toggle,
        togglePlay,
        seek,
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
