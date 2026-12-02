import {ReactNode} from "react";
import {AudioPlayback, OnLoadMedia} from "@/src/shared/ui/media-element";

export type CircularAudioPlayerProps = {
    onLoadMedia?:OnLoadMedia
    playback?: AudioPlayback;
    cover?: string;
    fallbackCover?: ReactNode;
    size?: number;
    isCircle?:boolean;
    isHovered?:boolean;
}