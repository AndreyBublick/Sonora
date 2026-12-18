'use client';

import {useEffect, useMemo, useState} from "react";
import {formatTime, useMediaQuery} from "@/src/shared/lib";
import {Skeleton} from "@/src/shared/ui/skeleton";
import {buildWaveformBars, usePlayerProgress} from "../../lib";
import {PlayerProgressProps} from "./player-progress.props";
import styles from "./player-progress.module.scss";

const BAR_COUNT = 72;
const MIN_BAR_WIDTH = 4;
const BAR_GAP = 2;

export const PlayerProgress = ({ compact = false, mobile = false, fullscreen = false }: PlayerProgressProps) => {
    const isTablet = useMediaQuery({maxWidth:1200})

    const { barRef, playedRef, lineRef, dragging, displayTime, duration, isDurationLoading, currentTrackId, sliderProps } =
        usePlayerProgress();
    const [barCount, setBarCount] = useState(BAR_COUNT);

    const bars = useMemo(
        () => buildWaveformBars(currentTrackId ?? "default", barCount),
        [currentTrackId, barCount],
    );

    const renderBars = (className: string) =>
        bars.map((height, index) => (
            <span
                key={index}
                className={className}
                style={{ height: `${Math.round(height * 100)}%` }}
            />
        ));

    useEffect(() => {
        if (compact || !barRef.current) return;

        const observer = new ResizeObserver(([entry]) => {
            setBarCount(Math.max(1, Math.floor((entry.contentRect.width + BAR_GAP) / (MIN_BAR_WIDTH + BAR_GAP))));
        });
        observer.observe(barRef.current);
        return () => observer.disconnect();
    }, [mobile, compact, barRef]);


    if (compact) {
        return (
            <div
                ref={barRef}
                className={styles.line}
                data-dragging={dragging}
                {...sliderProps}
            >
                <div ref={lineRef} className={styles.lineFill} />
            </div>
        );
    }

    return (
        <div className={`d-flex align-items-center ${isTablet ? 'gap-3' :"gap-4"} w-100`} style={{ }}>
            {!mobile && !fullscreen && <span className={styles.time}>{formatTime(displayTime)}</span>}

            <div
                ref={barRef}
                className={`${styles.wave} ${mobile ? styles.mobileWave : ""} ${fullscreen ? styles.fullscreenWave : ""}`}
                data-dragging={dragging}
                {...sliderProps}
            >
                <div className={styles.bars} aria-hidden="true">
                    {renderBars(styles.bar)}
                </div>

                <div ref={playedRef} className={styles.barsPlayed} aria-hidden="true">
                    {renderBars(styles.barPlayed)}
                </div>
            </div>

            {!mobile && !fullscreen && (
                isDurationLoading ? (
                    <span className={`${styles.time} ${styles.timeEnd}`} aria-hidden="true">
                        <Skeleton className={styles.timeSkeleton} />
                    </span>
                ) : (
                    <span className={`${styles.time} ${styles.timeEnd}`}>{formatTime(duration)}</span>
                )
            )}
        </div>
    );
};
