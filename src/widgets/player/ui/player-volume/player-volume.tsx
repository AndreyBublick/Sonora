'use client';

import {useCallback, useEffect, useRef, useState} from "react";
import type {PointerEvent as ReactPointerEvent} from "react";
import {usePlayerStore} from "@/src/entities/track";
import {PlayerVolumeProps} from "./player-volume.props";
import {SpeakerIcon, SpeakerMutedIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";
import styles from "./player-volume.module.scss";

const SIZE = 24

export const PlayerVolume = ({ width = 110 }: PlayerVolumeProps) => {
    const volume = usePlayerStore((s) => s.volume);
    const isMuted = usePlayerStore((s) => s.isMuted);
    const setVolume = usePlayerStore((s) => s.setVolume);
    const toggleMute = usePlayerStore((s) => s.toggleMute);
    const ref = useRef<HTMLDivElement>(null);
    const [dragging, setDragging] = useState(false);

    const effective = isMuted ? 0 : volume;
    const isSilent = effective === 0;

    const setFromEvent = useCallback((clientX: number) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return;
        const next = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        setVolume(next);
    }, [setVolume]);

    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        setDragging(true);
        setFromEvent(e.clientX);
    };

    useEffect(() => {
        if (!dragging) return;
        const onMove = (e: PointerEvent) => setFromEvent(e.clientX);
        const onUp = () => setDragging(false);
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
        };
    }, [dragging, setFromEvent]);

    return (
        <div className="d-flex align-items-center gap-2">
            <PlayerIconButton
                label={isSilent ? "Unmute" : "Mute"}
                onClick={toggleMute}
                icon={isSilent ? SpeakerMutedIcon : SpeakerIcon}
                iconSize={SIZE}
                style={{ color: "var(--gray-200)" }}
            />

            <div
                ref={ref}
                className={styles.slider}
                style={{ width }}
                onPointerDown={onPointerDown}
                role="slider"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(effective * 100)}
                aria-label="Volume"
            >
                <div className={styles.fill} style={{ width: `${effective * 100}%` }} />
                <div className={styles.thumb} style={{ left: `${effective * 100}%` }} />
            </div>
        </div>
    );
};
