'use client';

import {useEffect, RefObject} from 'react';
import {getPlayerBarHeight, subscribePlayerBarHeight} from '@/src/shared/model';

// Writes the scroll-linked --player-bar-inset CSS variable on <html> so the
// fixed player's horizontal inset tracks the rail.
export const usePlayerBarInset = (railRef: RefObject<HTMLElement | null>) => {
    useEffect(() => {
        const rail = railRef.current;
        if (!rail) return;

        const root = document.documentElement;
        let scheduled = false;
        let scrollRafId = 0;

        const readWidth = () => rail.getBoundingClientRect().width;

        const sync = () => {
            const railWidth = readWidth();
            const barHeight = getPlayerBarHeight();
            const railBottom = rail.getBoundingClientRect().bottom;
            const barTop = window.innerHeight - barHeight;

            // Scroll-linked inset: the player stays narrow until the footer's top
            // edge aligns with the player's top (distance = 0), then expands
            // across the player's own height as the footer keeps scrolling up.
            const distance = railBottom - barTop;
            const progress = barHeight > 0
                ? Math.min(Math.max((distance + barHeight) / barHeight, 0), 1)
                : 0;
            const inset = railWidth * progress;

            root.style.setProperty('--player-bar-inset', `${inset}px`);
        };

        const scheduleSync = () => {
            if (scheduled) return;
            scheduled = true;
            scrollRafId = requestAnimationFrame(() => {
                scheduled = false;
                sync();
            });
        };

        // Re-sync the moment the fixed player appears/disappears so its width is
        // correct before the first paint (no full-width flash when opened).
        const unsubscribe = subscribePlayerBarHeight(sync);

        const observer = new ResizeObserver(() => sync());
        observer.observe(rail);
        window.addEventListener('scroll', scheduleSync, {passive: true});
        window.addEventListener('resize', scheduleSync);
        sync();

        return () => {
            unsubscribe();
            cancelAnimationFrame(scrollRafId);
            observer.disconnect();
            window.removeEventListener('scroll', scheduleSync);
            window.removeEventListener('resize', scheduleSync);
            root.style.removeProperty('--player-bar-inset');
        };
    }, [railRef]);
};
