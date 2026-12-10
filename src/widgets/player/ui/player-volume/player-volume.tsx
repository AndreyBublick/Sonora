'use client';

import {useCallback, useEffect, useRef, useState} from "react";
import type {PointerEvent as ReactPointerEvent} from "react";
import {clsx} from "clsx";
import {usePlayerStore} from "@/src/entities/track";
import {PlayerVolumeProps} from "./player-volume.props";
import {SpeakerIcon, SpeakerMutedIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";
import styles from "./player-volume.module.scss";

const SIZE = 24

export const PlayerVolume = ({
                                 width = 110,
                                 fluid = false,
                                 stacked = false,
                                 showValue = false,
                                 className,
                             }: PlayerVolumeProps) => {
    const volume = usePlayerStore((s) => s.volume);
    const isMuted = usePlayerStore((s) => s.isMuted);
    const setVolume = usePlayerStore((s) => s.setVolume);
    const toggleMute = usePlayerStore((s) => s.toggleMute);
    const ref = useRef<HTMLDivElement>(null);
    const pointerIdRef = useRef<number | null>(null);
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
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pointerIdRef.current = e.pointerId;
        setDragging(true);
        setFromEvent(e.clientX);
    };

    useEffect(() => {
        if (!dragging) return;
        const onUp = () => {
            pointerIdRef.current = null;
            setDragging(false);
        };
        const onMove = (e: PointerEvent) => {
            if (e.pointerId !== pointerIdRef.current) return;
            if (e.pointerType !== "touch" && e.buttons === 0) {
                onUp();
                return;
            }
            setFromEvent(e.clientX);
        };
        const onPointerEnd = (event: PointerEvent) => {
            if (event.pointerId === pointerIdRef.current) onUp();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onPointerEnd);
        window.addEventListener("pointercancel", onPointerEnd);
        window.addEventListener("blur", onUp);
        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onPointerEnd);
            window.removeEventListener("pointercancel", onPointerEnd);
            window.removeEventListener("blur", onUp);
        };
    }, [dragging, setFromEvent]);

    const muteButton = (
        <PlayerIconButton
            label={isSilent ? "Unmute" : "Mute"}
            onClick={toggleMute}
            icon={isSilent ? SpeakerMutedIcon : SpeakerIcon}
            iconSize={stacked ? 18 : SIZE}
            style={{ color: "var(--gray-200)" }}
        />
    );

    const slider = (
        <div
            ref={ref}
            className={styles.slider}
            style={
                stacked
                    ? { width: "100%" }
                    : fluid
                        ? { flex: "1 1 auto", minWidth: 0 }
                        : { width }
            }
            onPointerDown={onPointerDown}
            onLostPointerCapture={() => {
                pointerIdRef.current = null;
                setDragging(false);
            }}
            tabIndex={0}
            onKeyDown={(event) => {
                const step = event.shiftKey ? 0.1 : 0.05;
                const values: Record<string, number> = {
                    ArrowLeft: effective - step,
                    ArrowDown: effective - step,
                    ArrowRight: effective + step,
                    ArrowUp: effective + step,
                    Home: 0,
                    End: 1,
                };
                if (!(event.key in values)) return;
                event.preventDefault();
                setVolume(values[event.key]);
            }}
            role="slider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(effective * 100)}
            aria-label="Volume"
        >
            <div className={styles.fill} style={{ width: `${effective * 100}%` }} />
            <div className={styles.thumb} style={{ left: `${effective * 100}%` }} />
        </div>
    );

    return (
        <div
            className={clsx(
                styles.root,
                stacked && styles.stacked,
                !stacked && fluid && "w-100",
                className,
            )}
        >
            {stacked && (
                <div className={styles.head}>
                    {muteButton}
                    <span className={styles.label}>Volume</span>
                    {showValue && (
                        <span className={styles.value}>{Math.round(effective * 100)}%</span>
                    )}
                </div>
            )}

            {!stacked && muteButton}

            {slider}
        </div>
    );
};
