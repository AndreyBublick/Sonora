import {PlayableTrack} from "../model/player";
import {FlatTrack} from "../model/types";

export const toPlayableTrack = (track: FlatTrack): PlayableTrack => ({
    id: track.id,
    title: track.title,
    artist: track.creator?.name,
    cover: track.image?.url,
    src: track.url,
    mimeType: track.contentType,
    duration: track.duration,
    liked: !!track.currentUserReaction,
    likesCount: track.likesCount,
});

export const toPlayableTracks = (tracks: FlatTrack[]): PlayableTrack[] =>
    tracks.map(toPlayableTrack);
