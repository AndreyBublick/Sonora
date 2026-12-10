'use client';

import {clsx} from "clsx";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {usePlayerStore} from "@/src/entities/track";
import type {PlayerActionsMenuProps} from "./player-actions-menu.props";
import {PlayerVolume} from "../player-volume";
import {
    CheckIcon,
    FullscreenIcon,
    MicIcon,
    MinusCircleIcon,
    MoreIcon,
    PlusCircleIcon,
    QueueIcon,
    RepeatIcon,
    ShuffleIcon,
} from "../player-icons";
import styles from "./player-actions-menu.module.scss";

export const PlayerActionsMenu = ({ onExpand, className }: PlayerActionsMenuProps) => {
    const currentTrack = usePlayerStore((s) => s.currentTrack);
    const isShuffle = usePlayerStore((s) => s.isShuffle);
    const isRepeat = usePlayerStore((s) => s.isRepeat);
    const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
    const toggleRepeat = usePlayerStore((s) => s.toggleRepeat);
    const toggleQueue = usePlayerStore((s) => s.toggleQueue);
    const addToQueue = usePlayerStore((s) => s.addToQueue);
    const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);

    if (!currentTrack) return null;

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                <button
                    type="button"
                    className={clsx(styles.trigger, className)}
                    aria-label="More actions"
                >
                    <MoreIcon width={24} height={24} />
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    side="top"
                    align="end"
                    sideOffset={8}
                    collisionPadding={12}
                    data-bs-theme="dark"
                    className={styles.content}
                >
                    <DropdownMenu.CheckboxItem
                        className={styles.item}
                        checked={isShuffle}
                        onCheckedChange={toggleShuffle}
                    >
                        <ShuffleIcon width={18} height={18} />
                        <span className={styles.label}>Shuffle</span>
                        <DropdownMenu.ItemIndicator className={styles.check}>
                            <CheckIcon width={16} height={16} />
                        </DropdownMenu.ItemIndicator>
                    </DropdownMenu.CheckboxItem>

                    <DropdownMenu.CheckboxItem
                        className={styles.item}
                        checked={isRepeat}
                        onCheckedChange={toggleRepeat}
                    >
                        <RepeatIcon width={18} height={18} />
                        <span className={styles.label}>Repeat</span>
                        <DropdownMenu.ItemIndicator className={styles.check}>
                            <CheckIcon width={16} height={16} />
                        </DropdownMenu.ItemIndicator>
                    </DropdownMenu.CheckboxItem>

                    <DropdownMenu.Separator className={styles.separator} />

                    <DropdownMenu.Item className={styles.item} disabled>
                        <MicIcon width={18} height={18} />
                        <span className={styles.label}>Lyrics</span>
                        <span className={styles.hint}>Soon</span>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item className={styles.item} onSelect={toggleQueue}>
                        <QueueIcon width={18} height={18} />
                        <span className={styles.label}>Queue</span>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item className={styles.item} onSelect={() => addToQueue(currentTrack)}>
                        <PlusCircleIcon width={18} height={18} />
                        <span className={styles.label}>Add to queue</span>
                    </DropdownMenu.Item>

                    <DropdownMenu.Item className={styles.item} onSelect={() => removeFromQueue(currentTrack.id)}>
                        <MinusCircleIcon width={18} height={18} />
                        <span className={styles.label}>Remove from queue</span>
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className={styles.separator} />

                    <DropdownMenu.Item
                        className={clsx(styles.item, styles.volume)}
                        onSelect={(event) => event.preventDefault()}
                    >
                        <PlayerVolume stacked showValue />
                    </DropdownMenu.Item>

                    {onExpand && (
                        <DropdownMenu.Item className={styles.item} onSelect={onExpand}>
                            <FullscreenIcon width={18} height={18} />
                            <span className={styles.label}>Fullscreen</span>
                        </DropdownMenu.Item>
                    )}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
};
