'use client'
import type {HeroSectionProps} from "./hero-section.props";
import Hero from '@assets/images/hero.avif';
import {UiButton} from "@/src/shared/ui";
import {useMediaQuery} from "@/src/shared/lib";
import {useSidebarState} from "@/src/shared/model";


export const HeroSection = ({}: HeroSectionProps) => {

    const isMobile = useMediaQuery({maxWidth:991})
    const isSmallMobile = useMediaQuery({maxWidth:429})
    const isFullWidth = useMediaQuery({maxWidth:600})
    const isTablet = useMediaQuery({maxWidth:1550})
    const isLongerTextWrapper = useMediaQuery({maxWidth:1800})
    const {isOpen} = useSidebarState()

    const commonButtonStyles = {
        maxWidth: isFullWidth ? '100%' : '25dvw',
    }

    const commonButtonClassNames = 'w-100 py-2 px-3 flex-1 text-truncate'

    return (
        <section className={`${isMobile ? 'rounded-3' : 'rounded-4'} position-relative`} style={{
            marginTop: isMobile ? '16px' : '-66px',
            minHeight:'31.00vw',
            overflow:'hidden',
            marginBottom: isSmallMobile ? 16 : isMobile ? 48 : 64,
        }}>
            <div className={'position-absolute top-0 start-0 w-100 h-100 '} style={{
            transform: isFullWidth ? 'scale(1)' : 'scaleX(-1)',
                // transformOrigin: '0% 50%',
            background: `
      linear-gradient(to left, rgba(0,0,0, ${isFullWidth ? 0.75 : 1 }) 0%, rgba(0,0,0,0) 100%),
      linear-gradient(to bottom, rgba(0,0,0, ${isFullWidth ? 0.75 : 0.4 }) 0%, rgba(0,0,0, ${isFullWidth ? 0.75 : 0.4 }) 100%),
      url(${Hero.src}) ${isFullWidth ? '23% 50%' : 'center'} / cover no-repeat
    `,
        }} />

        <div className={`position-relative d-flex`} style={{
            height:'100%',
            padding:isMobile ? `${isSmallMobile ? 'clamp(20px, 7.14vw, 40px)' : '80px'}  0px` : '100px 0px 40px',
        }}>
            <div className={`p-4`} style={{
                transition:'max-width 0.25s ease-out',
                maxWidth: isFullWidth ? '100%' : isTablet ? 'min(80%, calc(1400px - 55vw))' : isOpen ? isLongerTextWrapper ? '27dvw' : '21dvw' : '35dvw',
            }}>
                <h1 className={''} style={{
                    lineHeight:1.75,
                    fontWeight:'800',
                    fontSize: 'clamp(25px,9.35dvw,40px)',
                    marginBottom:12,
                    textWrap:'nowrap',
                }}>
                    All the <span style={{color:'var(--accent-400)'}}>{'Best Songs'} <br />  </span>
                    in One Place</h1>


                <p className={`fs-6`} style={{
                    marginBottom:24,
                    textAlign: 'justify',
                }}>On our website, you can access an amazing collection of popular and new songs. Stream your favorite tracks in high quality and enjoy without interruptions. Whatever your taste in music, we have it all for you!</p>
                <div className={`d-flex ${isFullWidth ? '' : 'gap-4 px-2'}  ${isFullWidth ? 'flex-column' : ''}`} style={{
                    gap: isFullWidth ? 12 : '',
                }}>
                    <UiButton className={commonButtonClassNames} style={commonButtonStyles}>Discover Now</UiButton>
                    <UiButton variant={'outline-secondary'} className={commonButtonClassNames} style={commonButtonStyles}>Create Playlist</UiButton>
                </div>
            </div>
        </div>
        </section>
    );
};