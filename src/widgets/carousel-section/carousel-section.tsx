"use client";
import type {CarouselSectionProps} from "./carousel-section.props";
import {MediaCarousel, SectionTitle} from "@/src/shared/ui";
import {PlaybackScope} from "@/src/entities/track";
import {MediaCardSkeleton} from "@/src/shared/ui/media-card";
import {useMemo} from "react";
import {useMediaQuery} from "@/src/shared/lib";

export const CarouselSection = <T,>({
                                        title,
                                        type,
                                        items,
                                        renderItem,
                                        isLoading,
                                        ratio='1/1',
    mb=52,
    schema={media:true,title:true, meta:2}
                                    }: CarouselSectionProps<T>) => {
    const isMobile = useMediaQuery({maxWidth:715})
    const isTablet = useMediaQuery({maxWidth:1550})

    const skeletonItems = useMemo(
        () => Array.from({ length: 9 }, () => ({})) as T[],
        [],
    );

    if (!isLoading && items.length === 0) {
        return null;
    }

    return (
        <section
            style={{
                paddingLeft:isTablet ? 0 : 20,
                marginBottom: `clamp(8px, 3.8vw, ${mb}px)`,
            }}
        >
            <SectionTitle className={`mb-3 p-0 ${isMobile ? '' : 'ps-2'}`} style={{lineHeight:1.375}}>
                {title}
                {type && (<SectionTitle.Label>{type}</SectionTitle.Label>)}
            </SectionTitle>


                <PlaybackScope>
                    <MediaCarousel
                        widthItem={'clamp(130px, 22vw, 180px)'}
                        isShowArrow={!isMobile}
                        items={isLoading ? skeletonItems : items} renderItem={isLoading ? ()=>{
                        return <MediaCardSkeleton ratio={ratio} schema={schema} />
                    }  : renderItem} />
                </PlaybackScope>

        </section>
    );
};