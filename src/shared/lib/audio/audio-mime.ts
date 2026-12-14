const AUDIO_MIME_BY_EXTENSION: Record<string, string> = {
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    mp4: "audio/mp4",
    aac: "audio/aac",
    wav: "audio/wav",
    ogg: "audio/ogg",
    oga: "audio/ogg",
    opus: "audio/ogg",
    flac: "audio/flac",
    webm: "audio/webm",
};

const getAudioMimeTypeByExtension = (src: string): string | undefined => {
    try {
        const {pathname} = new URL(src, "http://localhost");
        const extension = pathname.slice(pathname.lastIndexOf(".") + 1).toLowerCase();

        return AUDIO_MIME_BY_EXTENSION[extension];
    } catch {
        return undefined;
    }
};

/**
 * S3 keeps uploaded tracks with a generic `application/video` Content-Type, so
 * the real audio type has to be taken from the API or guessed from the URL.
 */
export const resolveAudioMimeType = (src: string, mimeType?: string): string | undefined =>
    mimeType?.startsWith("audio/") ? mimeType : getAudioMimeTypeByExtension(src) ?? mimeType;
