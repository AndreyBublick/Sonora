'use client';

import {clsx} from "clsx";
import {PlayerExtra} from "../player-extra";
import {PlayerVolume} from "../player-volume";
import {FullscreenIcon} from "../player-icons";
import {PlayerIconButton} from "../player-icon-button";
import type {PlayerUtilitiesProps} from "./player-utilities.props";

export const PlayerUtilities = ({
                                    onExpand,
                                    justify = "end",
                                    className,
                                    style,
                                }: PlayerUtilitiesProps) => (
    <div
        className={clsx(
            "d-flex align-items-center gap-3",
            justify === "between" ? "justify-content-between" : "justify-content-end",
            className,
        )}
        style={{ flex: "1 1 28%", minWidth: 0, ...style }}
    >
        <PlayerExtra />
        <PlayerVolume />
        {onExpand && (
            <PlayerIconButton
                label="Fullscreen"
                onClick={onExpand}
                icon={FullscreenIcon}
                iconSize={24}
                style={{ color: "var(--gray-200)" }}
            />
        )}
    </div>
);
