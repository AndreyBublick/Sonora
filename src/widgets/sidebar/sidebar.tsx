"use client";

import {SidebarContent} from "./sidebar-content";
import type {SidebarProps} from "./sidebar.props";
import {useMediaQuery} from "@/src/shared/lib";

export const Sidebar = ({logo, navigationItems}: SidebarProps) => {

    const isTablet = useMediaQuery({maxWidth:1600})

    return (
            <aside
                className={`d-none d-lg-block pe-3 pt-5 pb-3`}
                style={{
                    minWidth: isTablet ? 210 : 270,
                    paddingLeft: isTablet ? 24 : 64,
                    borderRight: "2px solid var(--gray-600)",
                    minHeight: "100%",
                }}
            >
                <SidebarContent wrapperClassName={'pt-4'} logo={logo} navigationItems={navigationItems}/>
            </aside>
    );
};