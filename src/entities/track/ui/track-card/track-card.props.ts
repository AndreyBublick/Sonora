import {ReactNode} from "react";

export type TrackCardProps =  {
    cover?: string,
    title?:ReactNode
    meta?:Record<string,unknown>
    type:string
    src:string
    ratio?:string
    onPlay?: (src: string) => void
    liked?: boolean
    likesCount?: number
    duration?: number
}