import type {ComponentType} from "react";
import type {IconProps} from "@/src/widgets/player/ui/player-icons";

export type PlayerControlsProps = {
    size?: number;
};

export type ControlButtonProps = {
    label: string;
    onClick: () => void;
    icon: ComponentType<IconProps>;
    size: number;
    iconSize: number;
};

export type ToggleIconButtonProps = {
    label: string;
    onClick: () => void;
    isActive: boolean;
    icon: ComponentType<IconProps>;
};
