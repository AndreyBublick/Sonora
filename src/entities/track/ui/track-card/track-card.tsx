'use client'
import type {TrackCardProps} from "./track-card.props";
import {MediaCard} from "@/src/shared/ui/media-card";
import {PlayableMedia} from "../playable-media";
import {formatTime, isValidDuration} from "@/src/shared/lib/utils";
import {useAudioDuration} from "@/src/shared/lib/hooks";
import {Skeleton} from "@/src/shared/ui";
import {ReactNode, useMemo} from "react";

const TYPE = 'audio'

export const TrackCard = ({title, cover, meta, type, src, onPlay, ratio="1.035 / 1", duration}: TrackCardProps) => {
    const isAudio = type.includes(TYPE);

    const providedDuration = [duration, meta?.["duration"]].find(isValidDuration) ?? null;
    const {duration: audioDuration, isLoading: isAudioDurationLoading} =
        useAudioDuration(src, isAudio && providedDuration === null);
    const resolvedDuration = providedDuration ?? audioDuration;

    const metaAttributes = useMemo(()=>{
        const entries: Record<string, unknown> = { ...(meta ?? {}) };
        delete entries.duration;
        entries.duration = resolvedDuration;
        return Object.entries(entries);
    },[meta, resolvedDuration])

    if(isAudio) {
        return (
            <MediaCard>
                <MediaCard.Body>
                    <PlayableMedia ratio={ratio} cover={cover} src={src} onPlay={onPlay} />

                    <MediaCard.Title>{title}</MediaCard.Title>
                    <MediaCard.Meta>
                        {metaAttributes.map(([key, value]) =>
                            key === "duration" && isAudioDurationLoading ? (
                                <Skeleton
                                    key={key}
                                    className="rounded-1"
                                    style={{ width: 40, height: 12, alignSelf: "center" }}
                                />
                            ) : (
                                <span
                                    key={key}
                                    className="text-truncate"
                                    style={{ minWidth: 0, maxWidth: "68%" }}
                                >
            {key === "duration"
                ? formatTime(resolvedDuration)
                : (value as ReactNode)}
        </span>
                            )
                        )}

                    </MediaCard.Meta>
                </MediaCard.Body>
            </MediaCard>
        );
    }

    return <></>

};
