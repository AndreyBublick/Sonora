'use client'
import { useEffect, useState } from "react";
import {isValidDuration} from "@/src/shared/lib/utils";
import {fetchAudioBlob} from "@/src/shared/lib/audio";

const CACHE = new Map<string, number | null>();
const PENDING_REQUESTS = new Map<string, Promise<number | null>>();
const PROBE_TIMEOUT_MS = 10_000;

const probeAudioDuration = (src: string): Promise<number | null> => {
    if (CACHE.has(src)) return Promise.resolve(CACHE.get(src) ?? null);

    const pendingRequest = PENDING_REQUESTS.get(src);
    if (pendingRequest) return pendingRequest;

    const request = new Promise<number | null>((resolve) => {
        const audio = new Audio();
        const controller = new AbortController();
        let objectUrl: string | null = null;
        let settled = false;

        const finish = (duration: number | null) => {
            if (settled) return;
            settled = true;

            window.clearTimeout(timeoutId);
            controller.abort();

            audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
            audio.removeEventListener("error", handleError);
            audio.removeAttribute("src");
            audio.load();

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
                objectUrl = null;
            }

            CACHE.set(src, duration);
            PENDING_REQUESTS.delete(src);
            resolve(duration);
        };

        const handleLoadedMetadata = () => {
            finish(isValidDuration(audio.duration) ? audio.duration : null);
        };

        const handleError = () => finish(null);

        const timeoutId = window.setTimeout(() => finish(null), PROBE_TIMEOUT_MS);

        audio.preload = "metadata";
        audio.addEventListener("loadedmetadata", handleLoadedMetadata);
        audio.addEventListener("error", handleError);

        // Load through the same Blob path as the player: assigning the remote
        // URL directly caches an S3 response without CORS headers, which later
        // breaks the player's fetch with a missing Access-Control-Allow-Origin.
        fetchAudioBlob(src, undefined, controller.signal)
            .then((blob) => {
                if (settled) return;
                objectUrl = URL.createObjectURL(blob);
                audio.src = objectUrl;
            })
            .catch(() => finish(null));
    });

    PENDING_REQUESTS.set(src, request);
    return request;
};

export type AudioDurationState = {
    duration: number | null;
    isLoading: boolean;
};

export const useAudioDuration = (src?: string | null, enabled = true): AudioDurationState => {
    const [resolved, setResolved] = useState<{ src: string; duration: number | null } | null>(null);

    useEffect(() => {
        if (!enabled || !src) return;

        let cancelled = false;

        probeAudioDuration(src).then(
            (duration) => {
                if (!cancelled) setResolved({ src, duration });
            },
            () => {
                if (!cancelled) setResolved({ src, duration: null });
            }
        );

        return () => {
            cancelled = true;
        };
    }, [src, enabled]);

    if (!enabled || !src) return { duration: null, isLoading: false };

    if (resolved?.src === src) return { duration: resolved.duration, isLoading: false };

    return { duration: null, isLoading: true };
};
