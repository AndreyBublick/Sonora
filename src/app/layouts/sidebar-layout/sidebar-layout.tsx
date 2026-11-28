import type {SidebarLayoutProps} from "./sidebar-layout.props";
import {Header, MobileSidebar, RightRail} from "@/src/widgets";
import {useMediaQuery} from "@/src/shared/lib";
import {SearchInput, SearchScopeConfig} from "@/src/features/search";
import {SidebarProvider} from "@/src/app/providers";
import {PageWrapper, UiButton} from "@/src/shared/ui";
import {ReaderIcon} from "@radix-ui/react-icons";
import {useSidebarState} from "@/src/shared/model";


export const SidebarLayout = ({children}: SidebarLayoutProps) => {
    const isTablet = useMediaQuery({maxWidth:1550})
    const isMobile = useMediaQuery({maxWidth:991})
    const isSmallMobile = useMediaQuery({maxWidth:429})
    const { toggle } = useSidebarState();

    const paddingTop = isMobile ? 16 : 64;
    const paddingLeft = isSmallMobile ? 8 : isMobile ? 24 : isTablet ? 20 : 26;
    const paddingRight = isSmallMobile ? 8 : isMobile ? 24 : isTablet ? 20 : 64;

    const paddingCalculated = isMobile ? 0 : 25

    const config: SearchScopeConfig = {
        scope: "songs",
        label: "Всё",
        placeholder: "Search...",
        fetch: (q, s) => Promise.resolve([]) /*getSearchArtists(q, s)*/,
    };

    const leftSlot = <div style={{ maxWidth: 430, width: '100%', minWidth: 0 }} className="d-flex align-items-center">
        <MobileSidebar />
        <SearchInput config={config} />
    </div>

    const rightSlot = isTablet ?  <UiButton onClick={toggle} variant={'text'}>
        <ReaderIcon width={30} height={30} />
    </UiButton> : null

    return (
            <div className={'d-flex overflow-hidden'} style={{
                minHeight:'inherit'
            }}>
                <SidebarProvider />
                <div className={`flex-grow-1`} style={{paddingTop, minWidth: 0}}>

                    <Header style={{paddingLeft:paddingLeft+paddingCalculated, paddingRight:paddingRight+paddingCalculated}} leftSlot={leftSlot} rightSlot={rightSlot} />
                    <PageWrapper className="" style={{paddingLeft, paddingRight}}>
                        {children}
                    </PageWrapper>
                </div>
                <RightRail />
            </div>
    );

};