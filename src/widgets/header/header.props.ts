import {CSSProperties, ReactNode} from "react";

export type HeaderProps = {
    variant?:'default' | 'minimal'
    leftSlot?:ReactNode
    rightSlot?:ReactNode
    className?:string
    style?:CSSProperties
}