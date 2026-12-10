import type {ComponentType, CSSProperties} from "react";
import type {IconProps} from "../player-icons";

export type PlayerIconButtonProps = {
    label: string;
    icon: ComponentType<IconProps>;
    onClick?: () => void;
    iconSize?: number;
    ariaPressed?: boolean;
    className?: string;
    style?: CSSProperties;
};
