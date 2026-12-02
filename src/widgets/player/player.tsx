'use client';

import {useEffect, useState} from "react";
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
import {PlayIcon, PauseIcon} from "./ui/player-icons";

export const Player = ({}: PlayerProps) => {
    const isOpen = usePlayerStore((s) => s.isOpen);
    const currentTrack = usePlayerStore((s) => s.currentTrack);
    const isPlaying = usePlayerStore((s) => s.isPlaying);
    const isQueueOpen = usePlayerStore((s) => s.isQueueOpen);
    const togglePlay = usePlayerStore((s) => s.togglePlay);
    const isMobile = useMediaQuery({ maxWidth: 991 });
    const isTablet = useMediaQuery({ maxWidth: 1200 });
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            document.body.style.paddingBottom = "";
            return;
        }
        document.body.style.paddingBottom = isMobile ? "64px" : "80px";
        return () => {
            document.body.style.paddingBottom = "";
        };
    }, [isOpen, isMobile]);

    if (!isOpen || !currentTrack) return null;

    return (
        <>
            {isMobile ? (
                <div className={styles.bar} style={{ paddingTop: 8 }}>
                    <div className="position-absolute" style={{ top: 0, left: 0, right: 0 }}>
                        <PlayerProgress compact />
                    </div>

                    <div className="d-flex align-items-center gap-3" style={{ minWidth: 0, padding: "4px 24px" }}>
                        <div
                            className="d-flex align-items-center gap-2 flex-grow-1"
                            style={{ minWidth: 0, cursor: "pointer" }}
                            onClick={() => setExpanded(true)}
                        >
                            <PlayerTrackInfo compact />
                        </div>

                        <PlayerIconButton
                            label={isPlaying ? "Pause" : "Play"}
                            onClick={togglePlay}
                            icon={isPlaying ? PauseIcon : PlayIcon}
                            iconSize={20}
                            className="btn rounded-circle flex-shrink-0"
                            style={{
                                width: isMobile ? 40 : 44,
                                height: isMobile ? 40 : 44,
                                background: "var(--gray-600)",
                                color: "var(--gray-100)",
                            }}
                        />
                    </div>
                </div>
            ) : (
                <div className={styles.bar}>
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

            {expanded && <PlayerFullscreen onClose={() => setExpanded(false)} />}
            {isQueueOpen && <PlayerQueue />}
        </>
    );
};
