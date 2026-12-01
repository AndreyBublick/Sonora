import type {ReactNode} from "react";

export type ClientOnlyBoundaryProps = {
    children: ReactNode;
    fallback?: ReactNode;
}