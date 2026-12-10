'use client';

import {usePlayerStore} from "@/src/entities/track";
import type {ControlButtonProps, PlayerControlsProps, ToggleIconButtonProps} from "./player-controls.props";
import {ShuffleIcon, PrevIcon, NextIcon, PlayIcon, PauseIcon, RepeatIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";

const ControlButton = ({ label, onClick, icon, size, iconSize }: ControlButtonProps) => (
    <PlayerIconButton
        label={label}
        onClick={onClick}
        icon={icon}
        iconSize={iconSize}
        className="btn rounded-circle"
        style={{
            width: size,
            height: size,
            background: "var(--gray-600)",
            color: "var(--gray-100)",
        }}
    />
);

const ToggleIconButton = ({ label, onClick, isActive, icon }: ToggleIconButtonProps) => (
    <PlayerIconButton
        label={label}
        onClick={onClick}
        icon={icon}
        iconSize={24}
        ariaPressed={isActive}
        style={{ color: isActive ? "var(--gray-100)" : "var(--gray-300)" }}
    />
);

export const PlayerControls = ({ size = 44 }: PlayerControlsProps) => {
    const isPlaying = usePlayerStore((s) => s.isPlaying);
    const isShuffle = usePlayerStore((s) => s.isShuffle);
    const isRepeat = usePlayerStore((s) => s.isRepeat);
    const togglePlay = usePlayerStore((s) => s.togglePlay);
    const next = usePlayerStore((s) => s.next);
    const prev = usePlayerStore((s) => s.prev);
    const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
    const toggleRepeat = usePlayerStore((s) => s.toggleRepeat);

    return (
        <div className="d-flex align-items-center" style={{ gap:'clamp(20px, 3vw, 52px)' }}>
            <ToggleIconButton
                label="Shuffle"
                onClick={toggleShuffle}
                isActive={isShuffle}
                icon={ShuffleIcon}
            />

            <ControlButton
                label="Previous track"
                onClick={prev}
                icon={PrevIcon}
                size={size}
                iconSize={20}
            />

            <ControlButton
                label={isPlaying ? "Pause" : "Play"}
                onClick={togglePlay}
                icon={isPlaying ? PauseIcon : PlayIcon}
                size={size}
                iconSize={20}
            />

            <ControlButton
                label="Next track"
                onClick={next}
                icon={NextIcon}
                size={size}
                iconSize={20}
            />

            <ToggleIconButton
                label="Repeat"
                onClick={toggleRepeat}
                isActive={isRepeat}
                icon={RepeatIcon}
            />
        </div>
    );
};
