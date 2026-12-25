'use client';

import * as Dialog from "@radix-ui/react-dialog";
import {usePlayerStore} from "@/src/entities/track";
import {PlayerQueueProps} from "./player-queue.props";
import {PlayerCover} from "../player-cover";
import {CloseIcon, PauseIcon, PlayIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";
import styles from "./player-queue.module.scss";

export const PlayerQueue = ({}: PlayerQueueProps) => {
    const queue = usePlayerStore((state) => state.queue);
    const userQueue = usePlayerStore((state) => state.userQueue);
    const currentTrack = usePlayerStore((state) => state.currentTrack);
    const isPlaying = usePlayerStore((state) => state.isPlaying);
    const isQueueOpen = usePlayerStore((state) => state.isQueueOpen);
    const toggle = usePlayerStore((state) => state.toggle);
    const removeFromQueue = usePlayerStore((state) => state.removeFromQueue);
    const toggleQueue = usePlayerStore((state) => state.toggleQueue);
    const orderedQueue = [...queue, ...userQueue];

    return (
        <Dialog.Root open={isQueueOpen} onOpenChange={(next) => !next && toggleQueue()}>
            <Dialog.Portal>
                <Dialog.Overlay className={styles.overlay} />

                <Dialog.Content className={styles.panel} aria-describedby={undefined}>
                    <header className={styles.header}>
                        <Dialog.Title asChild>
                            <span className="fw-semibold" style={{fontSize: 14, color: "var(--gray-100)"}}>
                                Queue
                            </span>
                        </Dialog.Title>

                        <Dialog.Close asChild>
                            <PlayerIconButton
                                label="Close queue"
                                icon={CloseIcon}
                                iconSize={18}
                                style={{ color: "var(--gray-200)" }}
                            />
                        </Dialog.Close>
                    </header>

                    {orderedQueue.length === 0 ? (
                        <p className={styles.empty}>Queue is empty</p>
                    ) : (
                        <ul className={styles.list}>
                            {orderedQueue.map((track, index) => {
                                const isCurrent = currentTrack?.id === track.id;

                                return (
                                    <li key={`${track.id}-${index}`} className={styles.item} data-current={isCurrent}>
                                        <button
                                            type="button"
                                            className={styles.track}
                                            onClick={() => toggle(track, orderedQueue)}
                                        >
                                            <PlayerCover
                                                src={track.cover}
                                                alt={track.title}
                                                size={40}
                                                className="rounded-2"
                                            />

                                            <span className={styles.meta}>
                                                <span className={styles.title}>{track.title}</span>
                                                {track.artist && (
                                                    <span className={styles.artist}>{track.artist}</span>
                                                )}
                                            </span>

                                            {isCurrent && (
                                                <span className={styles.state}>
                                                    {isPlaying
                                                        ? <PauseIcon width={16} height={16}/>
                                                        : <PlayIcon width={16} height={16}/>}
                                                </span>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            className={styles.remove}
                                            onClick={() => removeFromQueue(track.id)}
                                            aria-label={`Remove ${track.title} from queue`}
                                        >
                                            <CloseIcon width={14} height={14}/>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
