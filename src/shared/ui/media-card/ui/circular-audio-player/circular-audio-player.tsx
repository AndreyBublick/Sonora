import {useEffect, useState} from "react";
import {CircularAudioPlayerProps} from "./circular-audio-player.props";
import Image from "next/image";
import {PauseIcon, PlayIcon} from "@radix-ui/react-icons";
import {getPlaybackProgress} from "@/src/shared/lib/utils";
import styles from "./circular-audio-player.module.scss";

export const CircularAudioPlayer = ({ cover, fallbackCover, onLoadMedia, size = 50, isCircle=true, isHovered=false, playback }: CircularAudioPlayerProps) => {
    const [isOverLocal, setIsOverLocal] = useState(false);
    const [isProgressAnimated, setIsProgressAnimated] = useState(false);

    const isOver = isHovered || isOverLocal;
    const playing = playback?.isPlaying ?? false;
    const hasError = playback?.hasError ?? false;
    const showLoading = (playback?.isLoading ?? false) && !hasError;
    const rawProgress = playback?.progress ?? 0;
    const duration = playback?.duration ?? 0;

    const {hasValidDuration, progress} = getPlaybackProgress(rawProgress, duration);

    const stroke = 4;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const progressOffset = c * (1 - progress);
    const showControls = isOver || playing;

    const toggle = () => playback?.onToggle();

    useEffect(() => {
        if (duration > 0) onLoadMedia?.({ duration });
    }, [duration, onLoadMedia]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => setIsProgressAnimated(hasValidDuration));
        return () => cancelAnimationFrame(frame);
    }, [hasValidDuration]);

    return (
        <div onMouseEnter={()=>{
            setIsOverLocal(true)
        }} onMouseLeave={()=>{
            setIsOverLocal(false)
        }} className="position-relative d-flex justify-content-center align-items-center h-100 w-100">
            {cover ? (
                <Image src={cover}
                    fill
                    alt="audio-cover"
                    style={{ position: "absolute", inset: 0, objectFit: "cover" }}
                />
            ) : (
                <div style={{ position: "absolute", inset: 0 }}>
                    {fallbackCover ?? null}
                </div>
            )}

                <div
                    className="position-relative d-flex justify-content-center align-items-center rounded-circle"
                    style={{
                        width: size,
                        height: size,
                        background: isOver && isCircle ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.0)",
                        zIndex: 1,
                        transform: showControls ? "scale(1)" : "scale(0.85)",
                        transition: "opacity 0.25s ease, transform 0.25s ease",
                        pointerEvents: showControls ? "auto" : "none",
                    }}
                >
                    {isCircle && <svg
                        width={size}
                        height={size}
                        style={{opacity: isOver ? 1 : 0, position: "absolute", inset: 0, transform: "rotate(-90deg)" }}
                    >
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={r}
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth={stroke}
                        />
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={r}
                            fill="none"
                            stroke="white"
                            strokeWidth={stroke}
                            strokeLinecap="round"
                            strokeDasharray={c}
                            strokeDashoffset={progressOffset}
                            style={{ transition: isProgressAnimated ? "stroke-dashoffset 0.15s linear" : "none" }}
                        />
                    </svg>}

                    <button
                        type="button"
                        onClick={toggle}
                        className="btn border-0 d-flex justify-content-center align-items-center cursor-pointer"
                        style={{padding: size * 0.28, opacity: isOver ? 1 : 0, color: "white", background: "transparent", zIndex: 1 }}
                        aria-label={playing ? "Pause" : "Play"}
                    >
                        {hasError && (
                            <span style={{ color: "var(--danger)", fontSize: size * 0.65, fontWeight: 700 }}>!</span>
                        )}
                        {!hasError && (playing
                                ? <PauseIcon className={showLoading ? styles.loading : undefined} width={size * 0.4} height={size * 0.4} />
                                : <PlayIcon className={showLoading ? styles.loading : undefined} width={size * 0.4} height={size * 0.4} />
                        )}
                    </button>
                </div>
            <div className={`w-100 h-100 position-absolute`} style={{ transition:'opacity 0.15s linear', inset:0, background:'black', opacity: isOver ? 0.4 : 0}} />
        </div>
    );
};
