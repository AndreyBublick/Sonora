import {type RefObject, useEffect} from "react";

// The header is sticky, so it counts as "scrolled" once it sticks to the viewport top.
// The gap between enter/leave thresholds adds hysteresis against scroll jitter.
const SCROLL_ENTER = 5;
const SCROLL_LEAVE = 10;

// Scroll state is written straight to the DOM (data-scrolled) instead of React state:
// the flag only drives CSS, so re-rendering the header subtree on every toggle is wasted work.
export const useHeader = (headerRef: RefObject<HTMLElement | null>) => {
    useEffect(() => {
        const header = headerRef.current;
        if (!header) return;

        let frame = 0;

        const update = () => {
            frame = 0;

            // Single layout read per frame, DOM write only when the state actually flips.
            const top = header.getBoundingClientRect().top;
            const isScrolled = header.dataset.scrolled === "true";

            if (!isScrolled && top <= SCROLL_ENTER) {
                header.dataset.scrolled = "true";
            } else if (isScrolled && top > SCROLL_LEAVE) {
                header.dataset.scrolled = "false";
            }
        };

        const scheduleUpdate = () => {
            if (frame !== 0) return;
            frame = requestAnimationFrame(update);
        };

        window.addEventListener("scroll", scheduleUpdate, { passive: true });

        // Restore the state on reload in the middle of the page and on bfcache restores.
        update();

        return () => {
            window.removeEventListener("scroll", scheduleUpdate);

            if (frame !== 0) {
                cancelAnimationFrame(frame);
            }
        };
    }, [headerRef]);
};
