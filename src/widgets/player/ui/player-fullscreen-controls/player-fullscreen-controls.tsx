'use client';

import {usePlayerStore} from "@/src/entities/track";
import type {PlayerFullscreenControlsProps} from "./player-fullscreen-controls.props";
import {PauseIcon, PlayIcon, PlaylistIcon, PrevIcon, NextIcon, RepeatIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";
import styles from "./player-fullscreen-controls.module.scss";

export const PlayerFullscreenControls = ({}: PlayerFullscreenControlsProps) => {
    const isPlaying = usePlayerStore((s) => s.isPlaying);
    const isRepeat = usePlayerStore((s) => s.isRepeat);
    const isQueueOpen = usePlayerStore((s) => s.isQueueOpen);
    const togglePlay = usePlayerStore((s) => s.togglePlay);
    const toggleRepeat = usePlayerStore((s) => s.toggleRepeat);
    const toggleQueue = usePlayerStore((s) => s.toggleQueue);
    const next = usePlayerStore((s) => s.next);
    const prev = usePlayerStore((s) => s.prev);

    return (
        <div className={styles.controls}>
            <PlayerIconButton
                label="Repeat"
                onClick={toggleRepeat}
                icon={RepeatIcon}
                iconSize={24}
                ariaPressed={isRepeat}
                style={{ color: isRepeat ? "var(--gray-100)" : "var(--gray-300)" }}
            />

            <PlayerIconButton
                label="Previous track"
                onClick={prev}
                icon={PrevIcon}
                iconSize={24}
                style={{ color: "var(--gray-100)" }}
            />

            <PlayerIconButton
                label={isPlaying ? "Pause" : "Play"}
                onClick={togglePlay}
                icon={isPlaying ? PauseIcon : PlayIcon}
                iconSize={24}
                className={styles.play}
            />

            <PlayerIconButton
                label="Next track"
                onClick={next}
                icon={NextIcon}
                iconSize={24}
                style={{ color: "var(--gray-100)" }}
            />

            <PlayerIconButton
                label="Queue"
                onClick={toggleQueue}
                icon={PlaylistIcon}
                iconSize={24}
                ariaPressed={isQueueOpen}
                style={{ color: isQueueOpen ? "var(--gray-100)" : "var(--gray-200)" }}
            />
        </div>
    );
};
