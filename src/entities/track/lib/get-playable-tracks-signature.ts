import type {PlayableTrack} from "../model/player";

/**
 * Stable representation of a rendered track list used to decide whether the
 * registry has to be updated.
 */
export const getPlayableTracksSignature = (tracks: PlayableTrack[]) =>
    tracks
        .map((track) =>
            [
                track.src,
                track.id,
                track.title,
                track.artist ?? "",
                track.cover ?? "",
                track.mimeType ?? "",
                track.duration ?? "",
            ].join("|"),
        )
        .join("\n");
