import type {PlaylistCardProps} from "./playlist-card.props";
import {MediaCard} from "@/src/shared/ui/media-card";
import {getMediaType} from "@/src/shared/lib/utils";
import {PlaceholderIcons} from "@/src/shared/ui/media-element";

const TYPE = 'image'

export const PlaylistCard = ({title, type, src, ratio="1.095 / 1"}: PlaylistCardProps) => {

    const placeholder = <PlaceholderIcons type={'image'} />


    if (getMediaType(src) === TYPE || type.includes(TYPE)) {
        return (
            <MediaCard>
                <MediaCard.Body>
                    <MediaCard.MediaElement ratio={ratio} alt={'playlist-cover'} mediaPlaceholder={placeholder} src={src}
                                            type={TYPE}/>
                    <MediaCard.Title>{title}</MediaCard.Title>
                </MediaCard.Body>
            </MediaCard>
        );
    }

    return <></>

};