'use client';

import {useState} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {usePlayerStore} from "@/src/entities/track";
import {useMobileNavState} from "@/src/shared/model";
import {LikeButton} from "@/src/features/like";
import {PlayerCover} from "../player-cover";
import {PlayerFullscreenProps} from "./player-fullscreen.props";
import {PlayerFullscreenControls} from "../player-fullscreen-controls";
import {PlayerProgress} from "../player-progress";
import {BackIcon, MenuIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";
import styles from "./player-fullscreen.module.scss";

export const PlayerFullscreen = ({ open, onClose }: PlayerFullscreenProps) => {
    const currentTrack = usePlayerStore((s) => s.currentTrack);
    const { open: openNavigation } = useMobileNavState();

    // Local like overrides keep the icon optimistic; keyed by track id so the
    // state resets naturally when another track starts playing.
    const [likedOverrides, setLikedOverrides] = useState<Record<string, boolean>>({});

    if (!currentTrack) return null;

    const liked = likedOverrides[currentTrack.id] ?? Boolean(currentTrack.liked);

    return (
        <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className={styles.backdrop}>
                    {currentTrack.cover && (
                        <div
                            className={styles.backdropImage}
                            style={{ backgroundImage: `url("${currentTrack.cover}")` }}
                        />
                    )}
                    <div className={styles.backdropScrim} />
                </Dialog.Overlay>

                <Dialog.Content className={styles.panel} aria-describedby={undefined}>
                    <header className={styles.header}>
                        <Dialog.Close asChild>
                            <PlayerIconButton
                                label="Close"
                                icon={BackIcon}
                                iconSize={24}
                                style={{ color: "var(--gray-100)" }}
                            />
                        </Dialog.Close>

                        <Dialog.Title asChild>
                            <span className={styles.title}>Music</span>
                        </Dialog.Title>

                        <PlayerIconButton
                            label="Menu"
                            icon={MenuIcon}
                            iconSize={24}
                            onClick={openNavigation}
                            style={{ color: "var(--gray-100)" }}
                        />
                    </header>

                    <div className={styles.content}>
                        <div className={styles.cover}>
                            <PlayerCover src={currentTrack.cover} alt={currentTrack.title} className="rounded-4" />
                        </div>

                        <div className={styles.meta}>
                            <div className={styles.metaText}>
                                <div className={styles.trackTitle}>{currentTrack.title}</div>
                                {currentTrack.artist && (
                                    <div className={styles.trackArtist}>{currentTrack.artist}</div>
                                )}
                            </div>

                            <LikeButton
                                trackId={currentTrack.id}
                                liked={liked}
                                onToggle={(next) =>
                                    setLikedOverrides((prev) => ({...prev, [currentTrack.id]: next}))
                                }
                            />
                        </div>

                        <div className={styles.wave}>
                            <PlayerProgress fullscreen />
                        </div>

                        <PlayerFullscreenControls />
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
