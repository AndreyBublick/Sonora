'use client';

import {useEffect, useRef, useState} from "react";
import {useMediaQuery} from "@/src/shared/lib";
import {usePlayerStore} from "@/src/entities/track";
import {PlayerProps} from "./player.props";
import styles from "./player.module.scss";
import {PlayerTrackInfo} from "./ui/player-track-info";
import {PlayerControls} from "./ui/player-controls";
import {PlayerProgress} from "./ui/player-progress";
import {PlayerUtilities} from "./ui/player-utilities";
import {PlayerFullscreen} from "./ui/player-fullscreen";
import {PlayerQueue} from "./ui/player-queue";
import {PlayerIconButton} from "./ui/player-icon-button";
import {PlayIcon, PauseIcon, PrevIcon, NextIcon} from "./ui/player-icons";

export const Player = ({}: PlayerProps) => {
    const isOpen = usePlayerStore((s) => s.isOpen);
    const currentTrack = usePlayerStore((s) => s.currentTrack);
    const isPlaying = usePlayerStore((s) => s.isPlaying);
    const togglePlay = usePlayerStore((s) => s.togglePlay);
    const prev = usePlayerStore((s) => s.prev);
    const next = usePlayerStore((s) => s.next);
    const isMobile = useMediaQuery({ maxWidth: 991 });
    const isTablet = useMediaQuery({ maxWidth: 1200 });
    const [expanded, setExpanded] = useState(false);
    const barRef = useRef<HTMLDivElement>(null);
    const isVisible = isOpen && Boolean(currentTrack);

    useEffect(() => {
        if (!isVisible || !barRef.current) return;
        const previousPadding = document.body.style.paddingBottom;
        const basePadding = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
        const bar = barRef.current;
        const updatePadding = () => {
            document.body.style.paddingBottom = `${basePadding + bar.getBoundingClientRect().height}px`;
        };
        const observer = new ResizeObserver(updatePadding);
        observer.observe(bar);
        updatePadding();
        return () => {
            observer.disconnect();
            document.body.style.paddingBottom = previousPadding;
        };
    }, [isVisible, isMobile]);

    useEffect(() => usePlayerStore.subscribe((state) => {
        if (!state.isOpen || !state.currentTrack) setExpanded(false);
    }), []);

    if (!isOpen || !currentTrack) return null;

    return (
        <>
            {isMobile ? (
                <div ref={barRef} className={`${styles.bar} ${styles.mobileBar}`}>
                    <div className={styles.mobileRow}>
                        <div
                            className={styles.mobileTrack}
                            onClick={() => setExpanded(true)}
                            role="button"
                            tabIndex={0}
                            aria-label="Expand player"
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    setExpanded(true);
                                }
                            }}
                        >
                            <PlayerTrackInfo compact />
                        </div>

                        <div className={styles.mobileControls}>
                            <PlayerIconButton
                                label="Previous track"
                                onClick={prev}
                                icon={PrevIcon}
                                iconSize={16}
                                className={styles.mobileControl}
                            />
                            <PlayerIconButton
                                label={isPlaying ? "Pause" : "Play"}
                                onClick={togglePlay}
                                icon={isPlaying ? PauseIcon : PlayIcon}
                                iconSize={16}
                                className={styles.mobileControl}
                            />
                            <PlayerIconButton
                                label="Next track"
                                onClick={next}
                                icon={NextIcon}
                                iconSize={16}
                                className={styles.mobileControl}
                            />
                        </div>
                    </div>
                    <div className={styles.mobileProgress}>
                        <PlayerProgress mobile />
                    </div>
                </div>
            ) : (
                <div ref={barRef} className={styles.bar}>
                    <div className={`d-flex align-items-center gap-4`} style={{
                        padding: "10px 24px",
                        minHeight: isTablet ? 72 : 118,
                    }}>
                        <div className="d-flex align-items-center" style={{ flex: "1 1 30%", minWidth: 0 }}>
                            <PlayerTrackInfo />
                        </div>

                        <div
                            className="d-flex flex-column align-items-center"
                            style={{ flex: "1 1 40%", minWidth: 0, gap: 18, padding: '2px 0' }}
                        >
                            <PlayerControls />
                            <PlayerProgress />
                        </div>

                        <PlayerUtilities onExpand={() => setExpanded(true)} />
                    </div>
                </div>
            )}

            <PlayerFullscreen open={expanded} onClose={() => setExpanded(false)} />
            <PlayerQueue />
        </>
    );
};
