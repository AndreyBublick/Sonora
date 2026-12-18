import {CircularAudioPlayerProps} from "./circular-audio-player.props";
import Image from "next/image";
import {PauseIcon, PlayIcon} from "@radix-ui/react-icons";
import {useCircularAudioPlayer} from "@/src/shared/lib/hooks";
import clsx from "clsx";
import styles from "./circular-audio-player.module.scss";

export const CircularAudioPlayer = ({ cover, fallbackCover, onLoadMedia, size = 50, isCircle=true, isHovered=false, playback }: CircularAudioPlayerProps) => {
    const {
        isTouch,
        playing,
        isActive,
        hasError,
        showLoading,
        controlSize,
        isTouchControl,
        showCoverDim,
        stroke,
        r,
        c,
        progressOffset,
        showControls,
        isControlVisible,
        isProgressVisible,
        iconSize,
        iconPadding,
        circleRef,
        toggle,
        handleMouseEnter,
        handleMouseLeave,
    } = useCircularAudioPlayer({ playback, onLoadMedia, size, isCircle, isHovered });

    return (
        <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} className="position-relative d-flex justify-content-center align-items-center h-100 w-100">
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
                    className={clsx(
                        "position-relative d-flex justify-content-center align-items-center rounded-circle",
                        isTouchControl && styles["touch-control"],
                    )}
                    style={{
                        width: controlSize,
                        height: controlSize,
                        background: isTouchControl
                            ? undefined
                            : isActive && isCircle
                                ? "rgba(0,0,0,0.45)"
                                : "rgba(0,0,0,0.0)",
                        zIndex: 1,
                        transform: showControls ? "scale(1)" : "scale(0.85)",
                        transition: "opacity 0.25s ease, transform 0.25s ease",
                        pointerEvents: showControls ? "auto" : "none",
                    }}
                >
                    {isCircle && <svg
                        width={controlSize}
                        height={controlSize}
                        style={{
                            opacity: isProgressVisible ? 1 : 0,
                            transition: isTouch ? "opacity 0.3s ease" : undefined,
                            position: "absolute",
                            inset: 0,
                            transform: "rotate(-90deg)",
                            pointerEvents: "none",
                        }}
                    >
                        <circle
                            cx={controlSize / 2}
                            cy={controlSize / 2}
                            r={r}
                            fill="none"
                            stroke="rgba(255,255,255,0.25)"
                            strokeWidth={stroke}
                        />
                        <circle
                            cx={controlSize / 2}
                            cy={controlSize / 2}
                            r={r}
                            fill="none"
                            stroke="white"
                            strokeWidth={stroke}
                            strokeLinecap="round"
                            strokeDasharray={c}
                            strokeDashoffset={progressOffset}
                            ref={circleRef}
                        />
                    </svg>}

                    <button
                        type="button"
                        onClick={toggle}
                        className={clsx(
                            "btn border-0 d-flex justify-content-center align-items-center cursor-pointer",
                            isTouch && styles["touch-button"],
                        )}
                        style={{
                            width: isTouchControl ? controlSize : undefined,
                            height: isTouchControl ? controlSize : undefined,
                            padding: iconPadding,
                            opacity: isControlVisible ? 1 : 0,
                            transition: isTouch ? "opacity 0.2s ease, transform 0.2s ease" : undefined,
                            color: "white",
                            background: "transparent",
                            zIndex: 1,
                        }}
                        aria-label={playing ? "Pause" : "Play"}
                    >
                        {hasError ? (
                            <span style={{ color: "var(--danger)", fontSize: controlSize * 0.65, fontWeight: 700 }}>!</span>
                        ) : isTouch ? (
                            <span
                                className={styles["icon-swap"]}
                                style={{ width: iconSize, height: iconSize }}
                            >
                                <PlayIcon
                                    className={clsx(styles.icon, !playing && styles["icon-active"])}
                                    width={iconSize}
                                    height={iconSize}
                                />
                                <PauseIcon
                                    className={clsx(
                                        styles.icon,
                                        playing && styles["icon-active"],
                                        showLoading && styles.loading,
                                    )}
                                    width={iconSize}
                                    height={iconSize}
                                />
                            </span>
                        ) : (
                            playing
                                ? <PauseIcon className={showLoading ? styles.loading : undefined} width={iconSize} height={iconSize} />
                                : <PlayIcon width={iconSize} height={iconSize} />
                        )}
                    </button>

                </div>
            <div className={`w-100 h-100 position-absolute`} style={{ transition:'opacity 0.15s linear', inset:0, background: isTouch ? 'var(--gray-900)' : 'black', opacity: showCoverDim ? (isTouch ? 0.2 : 0.4) : 0}} />
        </div>
    );
};
