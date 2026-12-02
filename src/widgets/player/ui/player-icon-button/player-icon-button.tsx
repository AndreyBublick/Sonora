'use client';

import {forwardRef} from "react";
import {clsx} from "clsx";
import type {PlayerIconButtonProps} from "./player-icon-button.props";

export const PlayerIconButton = forwardRef<HTMLButtonElement, PlayerIconButtonProps>(
    ({label, icon: Icon, onClick, iconSize = 24, ariaPressed, className, style}, ref) => (
        <button
            ref={ref}
            type="button"
            onClick={onClick}
            className={clsx("border-0 p-0 d-flex align-items-center justify-content-center", className)}
            style={style}
            aria-label={label}
            aria-pressed={ariaPressed}
        >
            <Icon width={iconSize} height={iconSize} />
        </button>
    ),
);

PlayerIconButton.displayName = "PlayerIconButton";
