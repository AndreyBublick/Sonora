import type { Metadata } from "next";
import "./bootstrap-utils.scss";
import "./globals.scss";
import {ReactNode} from "react";
import {QueryProvider, RouterProvider} from "@/src/app/providers";
import {Toaster} from "sonner";
import {Footer, Player, RightRailProvider} from "@/src/widgets";
import {ClientOnlyBoundary} from "@/src/shared/ui";
import {PageScrollbar} from "@/src/shared/ui/page-scrollbar";

export const metadata: Metadata = {
    title: "Sonora",
    description: "Sonora Player",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" data-bs-theme="dark" className="custom-scroll">
        <body style={{ minHeight: "100dvh" }}>
        <ClientOnlyBoundary>
        <PageScrollbar />

        <QueryProvider>
            <RouterProvider>
                <RightRailProvider>
        {children}
                </RightRailProvider>
                <Footer />
                <Player />
            </RouterProvider>
        </QueryProvider>
        <Toaster
            richColors
            position="top-right"
            theme="dark"
            style={{}}
            offset={{ top: '100px', right: '16px' }}
        />
        </ClientOnlyBoundary>
        </body>
        </html>
    );
}
