'use client'
import type {HeaderProps} from "./header.props";
import {clsx} from "clsx";
import {UiButton} from "@/src/shared/ui";
import Link from "next/link";
import {AvatarChip} from "./avatar-chip";
import {useAuth} from "@/src/entities/session";
import styles from "./header.module.scss";
import {useHeader} from "../header/lib";
import {useMediaQuery} from "@/src/shared/lib";
import {useRef} from "react";

const links = [
    { title: "About Us", href: "/about_us" },
    { title: "Upload", href: "/upload" },
    { title: "Premium", href: "/premium" },
];

export const Header = ({ className = "", variant = "default", leftSlot, style={}, rightSlot }: HeaderProps) => {
    const { isAuth } = useAuth();
    const headerRef = useRef<HTMLElement>(null);
    const {isScrolled} = useHeader(headerRef)
    const isMobile = useMediaQuery({maxWidth:991});
    const isSmallMobile = useMediaQuery({maxWidth:429})


    const contentHeader =
        variant === "default" ? (
            <>
                <div style={{ flex: 1, ...(isMobile ? {} : {minWidth: 0}) }}>
                    {leftSlot}
                </div>

                <div
                    className={`d-flex align-items-center justify-content-between gap-3 ${styles['nav-wrapper']}`}
                >
                    <ul
                        className="d-none d-lg-flex align-items-center justify-content-around flex-grow-1 gap-3 mb-0"
                        style={{ listStyle: "none", minWidth: 0 }}
                    >
                        {links.map(({ title, href }) => (
                            <li key={href} className="flex-shrink-0">
                                <UiButton asChild variant="text" className="px-1 text-nowrap">
                                    <Link href={href}>{title}</Link>
                                </UiButton>
                            </li>
                        ))}
                    </ul>
                    {rightSlot && <div className={`flex-shrink-0`}>
                        {rightSlot}
                    </div>}
                    {isAuth ? (
                        <AvatarChip />
                    ) : (
                        <UiButton href="/authorization" as="link" className={`py-2 ${isMobile ? `${isSmallMobile ? 'px-2' : 'px-3'}  text-truncate` : 'px-4 text-nowrap'} `}>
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
            style={{...style}}
            className={clsx(
                styles.header,
                isScrolled && styles.scrolled,
                isScrolled && `py-2`,
                "d-flex align-items-center justify-content-between gap-3",
                className,
            )}
        >
            {contentHeader}
        </header>
    );
};