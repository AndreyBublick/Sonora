"use client";

import clsx from "clsx";
import type { NewsCardProps } from "./news-card.props";
import {MediaElement} from "@/src/shared/ui/media-element";
import {UiButton} from "@/src/shared/ui";
import {useLikeTrack} from "@/src/features/like";
import {useMediaQuery} from "@/src/shared/lib";

export const NewsCard = ({
    title,
    subTitle,
    textBody,
    image,
    className,
}: NewsCardProps & { className?: string }) => {

    const isSmallMobile = useMediaQuery({maxWidth:429})

    return (
        <div
            style={{
                padding: isSmallMobile ? "6px" : "10px 12px",
                background: 'var(--gray-700)',
            }}
            className={clsx(
                `d-flex ${isSmallMobile ? "gap-3" : "gap-2"}  rounded-1`,
                isSmallMobile && "flex-column",
                className
            )}
        >
            <div
                style={isSmallMobile ? { width: "100%" } : { width: 148, flexShrink: 0 }}
                className={'position-relative'}
            >

                <MediaElement
                    type="image"
                    src={image.url}
                    alt={title}
                    className="rounded-1"
                    ratio={isSmallMobile ? "16/9" : "1/1"}
                />
                <div className={'position-absolute top-0 left-0 w-100 h-100'} style={{opacity:.15, backgroundColor:'black', zIndex:'2'}} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
                <div className={`fw-medium mb-1`} style={{
                    color: "var(--gray-100)",
                    WebkitTextStroke: "1px rgba(0, 0, 0, 0.2)",
                }}>

                <h3 className="mb-2 fs-6 overflow-hidden" style={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                }}>
                    {title}
                </h3>
                <p className="overflow-hidden" style={{ fontSize: "14px",
                    display: "-webkit-box",
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: "vertical",
                }}>
                    {subTitle}
                </p>

                </div>
                <p
                    className="fw-light overflow-hidden"
                    style={{
                        fontSize: "12px",
                        color: "var(--gray-300)",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                    }}
                >
                    {textBody}
                </p>
                <div className="d-flex justify-content-end">

                <UiButton as={'link'} variant={'text'}
                    href={`/news/${image.url.split("/").pop()}`}
                    className="px-3 fw-light pb-2"
                    style={{marginLeft:'auto' , color: "var(--accent-400)", textAlign: "end" , fontSize: "14px" , paddingTop:12, }}
                >
                    Show more
                </UiButton>
                </div>
            </div>
        </div>
    );
};
