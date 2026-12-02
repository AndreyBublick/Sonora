'use client';

import {clsx} from "clsx";
import type {PlayerIconButtonProps} from "./player-icon-button.props";

export const PlayerIconButton = ({
                                     label,
                                     icon: Icon,
                                     onClick,
                                     iconSize = 24,
                                     ariaPressed,
                                     className,
                                     style,
                                 }: PlayerIconButtonProps) => (
    <button
        type="button"
        onClick={onClick}
        className={clsx("border-0 p-0 d-flex align-items-center justify-content-center", className)}
        style={style}
        aria-label={label}
        aria-pressed={ariaPressed}
    >
        <Icon width={iconSize} height={iconSize} />
    </button>
);
