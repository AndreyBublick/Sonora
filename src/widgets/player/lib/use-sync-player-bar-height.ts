'use client';

import {useEffect, useLayoutEffect, RefObject} from 'react';
import {setPlayerBarHeight} from '@/src/shared/model';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Keeps the body padding and the --player-bar-height CSS variable in sync with
// the fixed player bar's measured height, and publishes it to shared/model so
// other widgets (e.g. the right rail) can react to it.
export const useSyncPlayerBarHeight = (
    barRef: RefObject<HTMLElement | null>,
    isVisible: boolean,
    isMobile: boolean,
) => {
    useIsomorphicLayoutEffect(() => {
        if (!isVisible || !barRef.current) return;

        const previousPadding = document.body.style.paddingBottom;
        const basePadding = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
        const bar = barRef.current;

        const updatePadding = () => {
            const height = bar.getBoundingClientRect().height;
            document.body.style.paddingBottom = `${basePadding + height}px`;
            document.documentElement.style.setProperty('--player-bar-height', `${height}px`);
            setPlayerBarHeight(height);
        };

        updatePadding();
        const observer = new ResizeObserver(updatePadding);
        observer.observe(bar);

        return () => {
            observer.disconnect();
            document.body.style.paddingBottom = previousPadding;
            document.documentElement.style.removeProperty('--player-bar-height');
            setPlayerBarHeight(0);
        };
    }, [barRef, isVisible, isMobile]);
};
