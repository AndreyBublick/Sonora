'use client'
import type {CSSProperties} from "react";
import type {HeaderProps} from "./header.props";
import {clsx} from "clsx";
import {UiButton} from "@/src/shared/ui";
import Link from "next/link";
import {AvatarChip} from "./avatar-chip";
import {useAuth} from "@/src/entities/session";
import styles from "./header.module.scss";
import {useHeader} from "./lib/use-header";
import {useRef} from "react";

const links = [
    { title: "About Us", href: "/about_us" },
    { title: "Upload", href: "/upload" },
    { title: "Premium", href: "/premium" },
];

// Static navigation JSX: hoisted out of the component so the same elements are reused on every render.
const navItems = links.map(({ title, href }) => (
    <li key={href} className="flex-shrink-0">
        <UiButton asChild variant="text" className="px-1 text-nowrap">
            <Link href={href}>{title}</Link>
        </UiButton>
    </li>
));

// Stable default prop value: a fresh object would defeat prop comparisons downstream.
const emptyStyle: CSSProperties = {};

export const Header = ({ className = "", variant = "default", leftSlot, style = emptyStyle, rightSlot }: HeaderProps) => {
    const { isAuth } = useAuth();
    const headerRef = useRef<HTMLElement>(null);
    useHeader(headerRef);

    const contentHeader =
        variant === "default" ? (
            <>
                <div className={styles['left-slot']}>
                    {leftSlot}
                </div>

                <div
                    className={`d-flex align-items-center justify-content-between gap-3 ${styles['nav-wrapper']}`}
                >
                    <ul
                        className={`d-none d-lg-flex align-items-center justify-content-around flex-grow-1 gap-3 mb-0 ${styles['nav-list']}`}
                    >
                        {navItems}
                    </ul>
                    {rightSlot ? (
                        <div className="flex-shrink-0">
                            {rightSlot}
                        </div>
                    ) : null}
                    {isAuth ? (
                        <AvatarChip />
                    ) : (
                        <UiButton href="/authorization" as="link" className={styles['auth-button']}>
                            Sign Up & Login
                        </UiButton>
                    )}
                </div>
            </>
        ) : (
            <></>
        );

    return (
        <header
            ref={headerRef}
            style={style}
            className={clsx(
                styles.header,
                "d-flex align-items-center justify-content-between gap-3",
                className,
            )}
        >
            {contentHeader}
        </header>
    );
};