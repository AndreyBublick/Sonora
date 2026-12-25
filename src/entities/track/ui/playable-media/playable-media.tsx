'use client';

import {MediaElement} from "@/src/shared/ui/media-element";
import {usePlayableMedia} from "../../model/playable-media";
import {PlayableMediaProps} from "./playable-media.props";

export const PlayableMedia = ({src, cover, size, onPlay, isHovered = false, ...mediaProps}: PlayableMediaProps) => {
    const {playback, isHovered: isMediaHovered} = usePlayableMedia({src, onPlay, isHovered});

    return (
        <MediaElement
            type="audio"
            src={src}
            cover={cover}
            sizePlayElement={size}
            playback={playback}
            isHovered={isMediaHovered}
            {...mediaProps}
        />
    );
};
