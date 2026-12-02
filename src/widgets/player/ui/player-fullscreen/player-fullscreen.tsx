'use client';

import * as Dialog from "@radix-ui/react-dialog";
import {usePlayerStore} from "@/src/entities/track";
import {PlayerCover} from "../player-cover";
import {PlayerFullscreenProps} from "./player-fullscreen.props";
import {PlayerControls} from "../player-controls";
import {PlayerProgress} from "../player-progress";
import {PlayerUtilities} from "../player-utilities";
import {CloseIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";
import styles from "./player-fullscreen.module.scss";

export const PlayerFullscreen = ({ open, onClose }: PlayerFullscreenProps) => {
    const currentTrack = usePlayerStore((s) => s.currentTrack);

    if (!currentTrack) return null;

    return (
        <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className={styles.backdrop} />
                <Dialog.Content className={styles.overlay} aria-describedby={undefined}>
                    <div className={styles.header}>
                        <Dialog.Close asChild>
                            <PlayerIconButton
                                label="Close"
                                icon={CloseIcon}
                                iconSize={24}
                                style={{ color: "var(--gray-100)" }}
                            />
                        </Dialog.Close>
                    </div>

                    <div className={styles.content}>
                        <Dialog.Title asChild>

                            <span className={`fw-semibold`} style={{ fontSize:18}}>Now Playing</span>
                        </Dialog.Title>

                        <div className={styles.cover}>
                            <PlayerCover src={currentTrack.cover} alt={currentTrack.title} className="rounded-3" />
                        </div>

                        <div className="text-center d-flex flex-column gap-2" style={{ maxWidth: 420, minWidth: 0 }}>
                            <div className="text-truncate fw-bold" style={{ fontSize: 20, color: "var(--gray-100)" }}>
                                {currentTrack.title}
                            </div>
                            {currentTrack.artist && (
                                <div className="text-truncate fs-6" style={{ color: "var(--gray-200)" }}>
                                    {currentTrack.artist}
                                </div>
                            )}
                        </div>

                        <div className="w-100" style={{ maxWidth: 420 }}>
                            <PlayerProgress />
                        </div>

                        <PlayerControls size={56} />

                        <PlayerUtilities
                            justify="between"
                            className="w-100 justify-content-between"
                            style={{ maxWidth: 420, flex: "none" }}
                        />
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
