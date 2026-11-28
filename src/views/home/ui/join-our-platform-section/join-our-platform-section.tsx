"use client";

import React from "react";
import type {JoinOurPlatformSectionProps} from "./join-our-platform-section.props";
import {JoinForm} from "./join-form";
import {useAuth} from "@/src/entities/session";
import {SectionTitle} from "@/src/shared/ui";
import Back from "@assets/images/footer/placeholder-back.png";
import Front from "@assets/images/footer/placeholder-front.png";
import Image from "next/image";
import {useMediaQuery} from "@/src/shared/lib";
import {useSidebarState} from "@/src/shared/model";



export const JoinOurPlatformSection = ({}: JoinOurPlatformSectionProps) => {

    const {isAuth} = useAuth()
    const isMobile = useMediaQuery({maxWidth:991})
    const isSmallMobile = useMediaQuery({maxWidth:429})
    const isTablet = useMediaQuery({maxWidth:1550})

    const { isOpen } = useSidebarState();


    if(isAuth){
        return <></>
    }

    return (
        <section className="position-relative" style={{paddingTop:isMobile ? 20 : 0, paddingLeft: isMobile ? 0 : 14, paddingBottom: 'clamp(90px,15.5vw,180px)' , minHeight: isTablet ? 580 : 620 }}>
            <div className="px-0">
                <div className={`align-items-center justify-content-between d-flex ${isMobile ? 'gap-4' : 'gap-5' }  flex-column flex-lg-row`}>

                    <div className="mt-0 pe-0" style={{maxWidth: isMobile ? '95%' : isOpen ? '40%' : 'clamp(45%, 5vw, 50%)', }}>
                        <SectionTitle  className="mb-3 p-0 fs-1">
                            Join Our Platform
                        </SectionTitle>
                        <p className={`${isSmallMobile ? 'fs-6' : 'fs-5'}`} style={{
                            textAlign:'justify'
                        }}>
                            You can become one of the <span style={{ color: "var(--accent-400)" }}>members</span> of our platform by just providing some necessary information. If you already have an account, you can simply log in used the <span style={{ color: "var(--accent-second-400)"}}>form on the right</span>.
                        </p>
                    </div>

                    <div className={`mt-0 flex-grow-1 w-100 ${isMobile ? 'px-1' : '' }`} style={{maxWidth:476}}>
                        <div
                            className="py-3 px-4 rounded-3"
                            style={{ backgroundColor: "var(--gray-700)" }}
                        >
                                <h3
                                    className="fw-bold fs-4 text-center"
                                    style={{
                                        marginBottom:20,
                                        color:"var(--accent-400)"
                                    }}
                                >
                                    Sign Up & Login
                                </h3>

                                <JoinForm  />
                        </div>
                    </div>
                </div>
            <Image src={Back} className={'position-absolute'} style={{top:'calc(100% - 140px)', right:'-64px'}} alt="placeholder-back" />
            <Image src={Front} className={'position-absolute'} style={{top:'calc(100% - 92px)', right:'-64px'}} alt="placeholder-front" />
            </div>
        </section>
    );
};