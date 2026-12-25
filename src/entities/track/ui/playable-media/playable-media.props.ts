import {CSSProperties} from "react";
import {OnLoadMedia} from "@/src/shared/ui/media-element";

export type PlayableMediaProps = {
    src: string;
    /** Called with the clicked src to start playback; falls back to playing the track alone. */
    onPlay?: (src: string) => void;
    cover?: string;
    /** Size of the play button and the progress ring in pixels. */
    size?: number;
    ratio?: string;
    className?: string;
    style?: CSSProperties;
    backgroundColor?: string;
    isHovered?: boolean;
    onLoadMedia?: OnLoadMedia;
};
