'use client';

import {PlayerExtraProps} from "./player-extra.props";
import {usePlayerStore} from "@/src/entities/track";
import {MicIcon, QueueIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";

const SIZE = 24

export const PlayerExtra = ({}: PlayerExtraProps) => {
    const isQueueOpen = usePlayerStore((state) => state.isQueueOpen);
    const toggleQueue = usePlayerStore((state) => state.toggleQueue);

    return (
        <div className="d-flex align-items-center gap-2">
            <PlayerIconButton
                label="Lyrics"
                icon={MicIcon}
                iconSize={SIZE}
                style={{ color: "var(--gray-200)" }}
            />

            <PlayerIconButton
                label="Queue"
                icon={QueueIcon}
                iconSize={SIZE}
                ariaPressed={isQueueOpen}
                onClick={toggleQueue}
                style={{ color: isQueueOpen ? "var(--gray-100)" : "var(--gray-200)" }}
            />
        </div>
    );
};
