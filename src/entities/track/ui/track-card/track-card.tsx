import type {TrackCardProps} from "./track-card.props";
import {MediaCard} from "@/src/shared/ui/media-card";
import {PlayableMedia} from "../playable-media";
import {formatTime} from "@/src/shared/lib/utils";
import {ReactNode, useMemo} from "react";

const TYPE = 'audio'

export const TrackCard = ({title, cover, meta, type, src, ratio="1.035 / 1", trackId, duration}: TrackCardProps) => {

    const metaAttributes = useMemo(()=>{
        const entries: Record<string, unknown> = { ...(meta ?? {}) };
        if (typeof duration === "number") entries.duration = duration;
        return Object.entries(entries);
    },[meta, duration])

    if(type.includes(TYPE)) {
        return (
            <MediaCard>
                <MediaCard.Body>
                    <PlayableMedia ratio={ratio} cover={cover} src={src} />

                    <MediaCard.Title>{title}</MediaCard.Title>
                    <MediaCard.Meta>
                        {metaAttributes.map(([key, value]) => (
                            <span
                                key={key}
                                className="text-truncate"
                                style={{ minWidth: 0, maxWidth: "68%" }}
                            >
            {key === "duration"
                ? formatTime(typeof value === "number" ? value : null)
                : (value as ReactNode)}
        </span>
                        ))}

                    </MediaCard.Meta>
                </MediaCard.Body>
            </MediaCard>
        );
    }

    return <></>

};
