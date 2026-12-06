'use client';

// A single shared <audio> element that drives playback for the whole app.
// It is created lazily on first use so it never runs during SSR.
let audio: HTMLAudioElement | null = null;
let currentSrc: string | null = null;

const ensureAudio = (): HTMLAudioElement => {
    if (!audio) {
        audio = new Audio();
        audio.preload = 'auto';
    }
    return audio;
};

const SEEK_END_GUARD_SECONDS = 0.05;

export const audioEngine = {
    getAudio: ensureAudio,

    load(src: string) {
        const el = ensureAudio();
        if (currentSrc !== src) {
            el.src = src;
            currentSrc = src;
            el.load();
        }
    },

    play() {
        ensureAudio().play().catch((err) => {
            // AbortError happens when a new track interrupts an old one — safe to ignore.
            if (err?.name === 'AbortError') return;
            console.error('Audio play() failed:', err);
        });
    },

    pause() {
        ensureAudio().pause();
    },

    seek(time: number) {
        const el = ensureAudio();
        if (!Number.isFinite(time)) return el.currentTime;

        const duration = el.duration;
        const maxTime = Number.isFinite(duration) && duration > 0
            ? Math.max(0, duration - SEEK_END_GUARD_SECONDS)
            : Math.max(0, time);
        const nextTime = Math.min(Math.max(0, time), maxTime);

        el.currentTime = nextTime;
        return nextTime;
    },

    seekToEnd() {
        const el = ensureAudio();
        const duration = el.duration;

        if (!Number.isFinite(duration) || duration <= 0) return el.currentTime;

        el.currentTime = duration;
        return duration;
    },

    getCurrentTime() {
        return ensureAudio().currentTime;
    },

    setVolume(volume: number) {
        ensureAudio().volume = Math.min(1, Math.max(0, volume));
    },

    setMuted(muted: boolean) {
        ensureAudio().muted = muted;
    },
};
