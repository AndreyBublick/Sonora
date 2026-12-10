import {CSSProperties} from "react";
import {OnLoadMedia} from "@/src/shared/ui/media-element";

export type PlayableMediaProps = {
    src: string;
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
