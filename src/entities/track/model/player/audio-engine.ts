'use client';

import {fetchAudioBlob} from '@/src/shared/lib/audio';

// Single shared <audio> element that drives playback for the whole app.
// Created lazily so it never runs during SSR.
let audio: HTMLAudioElement | null = null;
let currentSrc: string | null = null;
let loadRequest = 0;
let loadController: AbortController | null = null;
let objectUrl: string | null = null;
let objectUrlSrc: string | null = null;
let playRequest = 0;
let pauseRequest = 0;
let targetVolume = 1;
let muted = false;
let context: AudioContext | null = null;
let gain: GainNode | null = null;
let warmup: AudioBufferSourceNode | null = null;
let needsFade = false;
let startFromSilence = false;
let pausing = false;
let unloadFadeArmed = false;
let unloadHandlersReady = false;

// Exponential fades via setTargetAtTime: no step and no slope "corner", which
// is what causes play/pause clicks.
const FADE_IN_TC = 0.03; // ~90 ms to ~95%
const FADE_OUT_TC = 0.025; // seek duck, ~75 ms to ~95%
const PAUSE_TC = 0.003; // ~15 ms to ~99% — instant, yet click-free
const VOLUME_TC = 0.01;
const PREROLL_SECONDS = 0.03; // silence before fade-in hides the pipeline transient
const PAUSE_TIMEOUT_MS = Math.ceil(PAUSE_TC * 5 * 1000) + 5; // faded ~99.3% before pausing
// A reload tears the renderer down a few ms after `beforeunload`, which is not
// enough for the audio thread to render even a short ramp. The unload sequence
// is synchronous, so the only reliable way to buy time is to keep the main
// thread busy: the audio thread lives on its own realtime thread and keeps
// rendering while the page cannot be destroyed.
const UNLOAD_FADE_SECONDS = 0.025;
const UNLOAD_HOLD_MS = 80;
// `beforeunload` can be cancelled, leaving the page alive and silent. Restore
// the volume if the page is still there some time later.
const UNLOAD_RESTORE_DELAY_MS = 250;

const setGain = (value: number, timeConstant = 0) => {
    if (!context || !gain) return;
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    if (timeConstant > 0) gain.gain.setTargetAtTime(value, now, timeConstant);
    else gain.gain.setValueAtTime(value, now);
};

// Freezes the automation at its current value. cancelScheduledValues() alone
// would drop every pending event and make the gain jump to the last value that
// was set explicitly.
const holdGain = (now: number) => {
    if (!gain) return;
    const param = gain.gain;
    if (typeof param.cancelAndHoldAtTime === 'function') {
        param.cancelAndHoldAtTime(now);
        return;
    }
    const value = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(value, now);
};

// Fades the output to exactly zero without touching the element: pausing or
// disconnecting it would cut the source before the ramp is rendered.
const fadeOutForUnload = () => {
    if (unloadFadeArmed) return;
    const el = audio;
    if (!el || !context || !gain || el.paused) return;

    unloadFadeArmed = true;
    const now = context.currentTime;
    holdGain(now);
    gain.gain.linearRampToValueAtTime(0, now + UNLOAD_FADE_SECONDS);

    // Keep the page alive until the ramp is rendered and reaches the output.
    // Without it the renderer is destroyed mid-ramp on roughly half of reloads.
    const until = performance.now() + UNLOAD_HOLD_MS;
    while (performance.now() < until) { /* intentionally blocking */ }

    window.setTimeout(() => {
        if (!unloadFadeArmed) return;
        unloadFadeArmed = false;
        if (context?.state !== 'running' || el.paused || document.visibilityState !== 'visible') return;
        needsFade = true;
        startFromSilence = false;
        startFade(el);
    }, UNLOAD_RESTORE_DELAY_MS);
};

const ensureUnloadHandlers = () => {
    if (unloadHandlersReady || typeof window === 'undefined') return;
    unloadHandlersReady = true;

    // Reload / tab close / navigation. Not cancellable, so the ramp is never
    // undone by a "stay on page" dialog.
    window.addEventListener('pagehide', (event) => {
        if (event.persisted) return; // bfcache: the page survives, keep playing
        fadeOutForUnload();
    });
    // Fires earlier than pagehide on navigations, which gives the ramp more
    // time; a cancelled dialog is handled by the restore timer above.
    window.addEventListener('beforeunload', fadeOutForUnload);
};

// Mute with a tiny micro-fade so even a non-zero signal stays click-free.
const prepareFade = () => {
    needsFade = true;
    startFromSilence = true;
    setGain(0, 0.003);
};

// Keep the output stream open with silence so the device does not click on
// every play/pause.
const ensureWarmup = () => {
    if (!context || warmup) return;
    const frames = Math.max(1, Math.ceil(context.sampleRate * 0.1));
    const buffer = context.createBuffer(1, frames, context.sampleRate);
    warmup = context.createBufferSource();
    warmup.buffer = buffer;
    warmup.loop = true;
    warmup.connect(context.destination);
    warmup.start();
};

const startFade = (el: HTMLAudioElement) => {
    // Do not ramp up while a fade-out pause is pending.
    if (pausing || el.paused || el.seeking || !needsFade) return;
    needsFade = false;

    const target = muted ? 0 : targetVolume;
    if (!context || !gain) return;

    if (startFromSilence) {
        startFromSilence = false;
        const now = context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(0, now + PREROLL_SECONDS);
        gain.gain.setTargetAtTime(target, now + PREROLL_SECONDS, FADE_IN_TC);
    } else {
        setGain(target, FADE_IN_TC);
    }
};

const ensureOutput = (el: HTMLAudioElement) => {
    if (context || typeof AudioContext === 'undefined') return;
    context = new AudioContext();
    gain = context.createGain();
    gain.gain.value = 0;
    context.createMediaElementSource(el).connect(gain);
    gain.connect(context.destination);
    el.volume = 1;
    ensureWarmup();
};

const ensureAudio = (): HTMLAudioElement => {
    if (!audio) {
        audio = new Audio();
        // Do not enable CORS mode: S3 does not send CORS headers for media
        // range requests, which makes the element reject the source. Tracks are
        // loaded as same-origin Blobs instead, so CORS is never needed.
        audio.preload = 'auto';
        const el = audio;
        el.addEventListener('playing', () => startFade(el));
        el.addEventListener('seeked', () => startFade(el));
        el.addEventListener('pause', () => { if (el.paused) prepareFade(); });
        el.addEventListener('ended', () => { if (el.ended) prepareFade(); });
        el.addEventListener('error', prepareFade);
        ensureUnloadHandlers();
    }
    return audio;
};

// Fade out, pause, then rewind to the click position so neither the sound nor
// the progress bar drifts forward on pause.
const fadeOutAndPause = (): Promise<void> => {
    playRequest += 1;
    const request = ++pauseRequest;
    pausing = true;
    const el = ensureAudio();
    const stopTime = el.currentTime;

    if (el.paused || !context || !gain) {
        pausing = false;
        el.pause();
        prepareFade();
        return Promise.resolve();
    }

    setGain(0, PAUSE_TC);

    return new Promise<void>((resolve) => {
        setTimeout(() => {
            // Superseded by a newer play/pause/load request.
            if (request !== pauseRequest) {
                resolve();
                return;
            }
            pausing = false;
            el.pause();
            if (Number.isFinite(stopTime)) el.currentTime = stopTime;
            prepareFade();
            resolve();
        }, PAUSE_TIMEOUT_MS);
    });
};

const SEEK_END_GUARD_SECONDS = 0.05;

const releaseObjectUrl = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    objectUrlSrc = null;
};

export const audioEngine = {
    getAudio: ensureAudio,

    async load(src: string, mimeType?: string, reload = false): Promise<boolean> {
        const el = ensureAudio();
        const request = ++loadRequest;
        playRequest += 1;
        pauseRequest += 1; // cancel a pending fade-out pause
        pausing = false;
        // Attach the Web Audio graph before assigning the source; otherwise the
        // first play clicks when the pipeline switches to Web Audio.
        ensureOutput(el);
        prepareFade();

        if (!reload && !el.error && currentSrc === src && objectUrlSrc === src && objectUrl) {
            el.currentTime = 0;
            return true;
        }

        loadController?.abort();
        const controller = new AbortController();
        loadController = controller;

        try {
            const blob = await fetchAudioBlob(src, mimeType, controller.signal);
            if (request !== loadRequest || controller.signal.aborted) return false;

            releaseObjectUrl();
            objectUrl = URL.createObjectURL(blob);
            objectUrlSrc = src;
            currentSrc = src;
            el.src = objectUrl;
            el.load();
            return true;
        } catch {
            // A newer load superseded this one, or the download was cancelled.
            if (request !== loadRequest || controller.signal.aborted) return false;

            // Do not fall back to the remote URL: S3 serves no CORS headers for
            // media requests, so assigning it would end in a NotSupportedError.
            releaseObjectUrl();
            return false;
        }
    },

    play(onError?: () => void) {
        const request = ++playRequest;
        pauseRequest += 1; // cancel a pending fade-out pause
        pausing = false;
        const el = ensureAudio();
        ensureOutput(el);
        // A play request can arrive while a track is still being downloaded.
        // Playing an element without a source rejects with NotSupportedError.
        if (!el.src) return Promise.resolve();
        if (el.paused || el.ended) {
            prepareFade(); // silent start, ramp up once actually playing
        } else {
            needsFade = true; // resumed from a fade-out
            startFromSilence = false;
        }
        const resume = context?.state === 'suspended' ? context.resume() : Promise.resolve();
        return Promise.all([resume, el.play()]).then(() => {
            if (request === playRequest) startFade(el);
        }).catch((err) => {
            if (request !== playRequest) return;
            el.pause();
            prepareFade();
            if (err?.name === 'AbortError') return; // new track interrupted the old one
            onError?.();
            console.error('Audio play() failed:', err);
        });
    },

    pause() {
        void fadeOutAndPause();
    },

    pauseAndWait() {
        return fadeOutAndPause();
    },

    seek(time: number) {
        const el = ensureAudio();
        if (!Number.isFinite(time)) return el.currentTime;

        const duration = el.duration;
        const maxTime = Number.isFinite(duration) && duration > 0
            ? Math.max(0, duration - SEEK_END_GUARD_SECONDS)
            : Math.max(0, time);
        const nextTime = Math.min(Math.max(0, time), maxTime);

        if (nextTime !== el.currentTime) {
            // Duck before the jump; `seeked` ramps back up unless paused.
            needsFade = !el.paused && !pausing;
            startFromSilence = false;
            setGain(0, el.paused ? 0 : FADE_OUT_TC);
        }
        el.currentTime = nextTime;
        return nextTime;
    },

    seekToEnd() {
        const el = ensureAudio();
        const duration = el.duration;

        if (!Number.isFinite(duration) || duration <= 0) return el.currentTime;

        needsFade = !el.paused && !pausing;
        startFromSilence = false;
        setGain(0, el.paused ? 0 : FADE_OUT_TC);
        el.currentTime = duration;
        return duration;
    },

    // Remote src of the source that is actually attached to the element. While
    // a new track is being downloaded it still reports the previous track, so
    // the store can ignore events coming from the outgoing media.
    getLoadedSrc() {
        return currentSrc;
    },

    getCurrentTime() {
        return ensureAudio().currentTime;
    },

    setVolume(volume: number) {
        if (!Number.isFinite(volume)) return;
        targetVolume = Math.min(1, Math.max(0, volume));
        if (gain) {
            if (!needsFade) setGain(muted ? 0 : targetVolume, VOLUME_TC);
        } else ensureAudio().volume = targetVolume;
    },

    setMuted(nextMuted: boolean) {
        muted = nextMuted;
        ensureAudio().muted = muted;
        if (!needsFade) setGain(muted ? 0 : targetVolume, VOLUME_TC);
    },
};
