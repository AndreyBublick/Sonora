import type {PlayerStore} from "./player-store";

export const getIsSameTrack = (state: PlayerStore, src: string) =>
    state.currentTrack?.src === src;
