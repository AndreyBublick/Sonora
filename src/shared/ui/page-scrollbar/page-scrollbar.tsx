"use client";

import {useEffect, useRef} from "react";
import styles from "./page-scrollbar.module.scss";

export const PageScrollbar = () => {
    const scrollbarRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const scrollbar = scrollbarRef.current;
        const content = contentRef.current;
        if (!scrollbar || !content) return;

        const root = document.documentElement;
        root.classList.add("overlay-page-scrollbar");
        let syncedScrollTop = scrollbar.scrollTop;

        const syncFromPage = () => {
            if (Math.abs(scrollbar.scrollTop - window.scrollY) > 1) {
                scrollbar.scrollTop = window.scrollY;
                syncedScrollTop = scrollbar.scrollTop;
            }
        };

        const updateSize = () => {
            const scrollHeight = root.scrollHeight;
            content.style.height = `${scrollHeight}px`;
            scrollbar.hidden = scrollHeight <= root.clientHeight;
            syncFromPage();
        };

        const syncToPage = () => {
            if (document.body.hasAttribute("data-scroll-locked")) return;
            if (Math.abs(scrollbar.scrollTop - syncedScrollTop) <= 1) return;
            syncedScrollTop = scrollbar.scrollTop;
            if (Math.abs(window.scrollY - scrollbar.scrollTop) > 1) {
                window.scrollTo({top: scrollbar.scrollTop, behavior: "instant"});
            }
        };

        const touchQuery = window.matchMedia("(any-pointer: coarse), (pointer: coarse), (hover: none)");
        const hasTouch = touchQuery.matches || navigator.maxTouchPoints > 0;
        let hideTimer: number | undefined;

        const revealOnScroll = () => {
            if (!hasTouch) return;
            scrollbar.classList.add(styles.isScrolling);
            window.clearTimeout(hideTimer);
            hideTimer = window.setTimeout(() => {
                scrollbar.classList.remove(styles.isScrolling);
            }, 700);
        };

        const resizeObserver = new ResizeObserver(updateSize);
        resizeObserver.observe(document.body);
        resizeObserver.observe(root);
        window.addEventListener("scroll", syncFromPage, {passive: true});
        window.addEventListener("scroll", revealOnScroll, {passive: true});
        window.addEventListener("resize", updateSize);
        scrollbar.addEventListener("scroll", syncToPage, {passive: true});
        updateSize();

        return () => {
            root.classList.remove("overlay-page-scrollbar");
            resizeObserver.disconnect();
            window.removeEventListener("scroll", syncFromPage);
            window.removeEventListener("scroll", revealOnScroll);
            window.clearTimeout(hideTimer);
            window.removeEventListener("resize", updateSize);
            scrollbar.removeEventListener("scroll", syncToPage);
        };
    }, []);

    return (
        <div ref={scrollbarRef} className={styles.scrollbar} aria-hidden="true" tabIndex={-1}>
            <div ref={contentRef} className={styles.content} />
        </div>
    );
};
