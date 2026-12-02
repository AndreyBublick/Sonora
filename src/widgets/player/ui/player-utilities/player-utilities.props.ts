import type {CSSProperties} from "react";

export type PlayerUtilitiesProps = {
    onExpand?: () => void;
    justify?: "end" | "between";
    className?: string;
    style?: CSSProperties;
};
