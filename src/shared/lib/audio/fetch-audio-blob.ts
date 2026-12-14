import {resolveAudioMimeType} from "./audio-mime";

/**
 * Downloads a track and re-wraps it in a Blob with the real audio MIME type.
 *
 * S3 does not send CORS headers for media (`Range`) requests and caches the
 * response, which makes later CORS fetches fail with a missing
 * `Access-Control-Allow-Origin`. `cache: "no-store"` keeps the download out of
 * that poisoned cache, and the Blob replaces any wrong Content-Type.
 */
export const fetchAudioBlob = async (
    src: string,
    mimeType?: string,
    signal?: AbortSignal,
): Promise<Blob> => {
    const response = await fetch(src, {signal, cache: "no-store"});

    if (!response.ok) throw new Error(`Audio request failed with ${response.status}`);

    const stored = await response.blob();
    const type = resolveAudioMimeType(src, mimeType);

    if (!type) return stored;

    return new Blob([stored], {type});
};
