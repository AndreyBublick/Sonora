'use client';

import {usePlayerStore} from "@/src/entities/track";
import {PlayerCover} from "../player-cover";
import {PlayerTrackInfoProps} from "./player-track-info.props";
import {MinusCircleIcon, PlusCircleIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";

export const PlayerTrackInfo = ({ compact = false }: PlayerTrackInfoProps) => {
    const currentTrack = usePlayerStore((s) => s.currentTrack);
    const addToQueue = usePlayerStore((s) => s.addToQueue);
    const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);
    const isShowAdders = !compact
    if (!currentTrack) return null;


    return (
        <div className="d-flex align-items-center" style={{gap: compact ? 8 : 12 ,minWidth: 0, flex: 1 }}>
            <PlayerCover
                src={currentTrack.cover}
                alt={currentTrack.title}
                size={compact ? 40 : 98}
                className="rounded-2"
            />

            <div className="d-flex flex-column" style={{ minWidth: 0, gap:4 }}>
                <span
                    className="text-truncate fw-semibold"
                    style={{ color: "var(--gray-100)", fontSize: compact ? 13 : 16 }}
                >
                    {currentTrack.title}
                </span>
                {currentTrack.artist && (
                    <span
                        className="text-truncate fw-light"
                        style={{ fontSize: 12, color: "var(--gray-200)" }}
                    >
                        {currentTrack.artist}
                    </span>
                )}
            </div>

            {isShowAdders && (
                <div className="d-flex align-items-center flex-shrink-0 ms-1" style={{ gap: 12 }}>
                    <PlayerIconButton
                        label="Remove from queue"
                        onClick={() => removeFromQueue(currentTrack.id)}
                        icon={MinusCircleIcon}
                        iconSize={24}
                        style={{ color: "var(--gray-200)" }}
                    />

                    <PlayerIconButton
                        label="Add to queue"
                        onClick={() => addToQueue(currentTrack)}
                        icon={PlusCircleIcon}
                        iconSize={24}
                        style={{ color: "var(--gray-200)" }}
                    />
                </div>
            )}
        </div>
    );
};
