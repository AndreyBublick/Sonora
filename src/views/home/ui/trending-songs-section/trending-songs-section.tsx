'use client';

import type {TrendingSongsSectionProps} from "./trending-songs-section.props";
import {DataTable} from "@/src/shared/ui/data-table";
import styles from "./trending-songs-section.module.scss";
import {SectionTitle, UiButton} from "@/src/shared/ui";
import {PlusIcon} from "@radix-ui/react-icons";
import {formatTime, useMediaQuery} from "@/src/shared/lib";
import {PlayableMedia, usePlayableQueue} from "@/src/entities/track";
import type {FlatTrack} from "@/src/entities/track";
import {LikeButton} from "@/src/features/like";
import {useTrendingSongsSection} from "./lib/use-trending-songs-section";

export const TrendingSongsSection = ({}: TrendingSongsSectionProps) => {

    const isSmallMobile = useMediaQuery({maxWidth:429});
    const isMobile = useMediaQuery({maxWidth:991});
    const isTablet = useMediaQuery({maxWidth:1150});
    const isAlbumHidden = useMediaQuery({maxWidth:700});
    const {isLoading, items} = useTrendingSongsSection()

    const {play, hover} = usePlayableQueue(items);

    const title = <SectionTitle style={{/*...(isTablet ? {paddingTop:0, paddingBottom:0, lineHeight:0,} : {}),  marginLeft: isMobile ? '-45px' : isTablet ? '-50px' : 0*/}}>
        Trending
        <SectionTitle.Label>
            Songs
        </SectionTitle.Label>
    </SectionTitle>

    return (
        <section className={`px-0`} style={{marginBottom:64}}>

            {/* Header */}
            { title}

            {/* Table */}
            <div style={{overflowY: "clip", marginBottom:10, marginTop: isMobile ? '-20px' : '-30px'}} className={`w-100 overflow-x-auto custom-scroll-x`}>

            <DataTable
                className={styles["trending-songs-table"]}
                onRowLeave={(track) => hover.leave(track.url)}
                onRowEnter={(track) => hover.enter(track.url)}
                items={items}
                style={{
                    // minWidth: "860px",
                    borderCollapse: 'separate',
                    borderSpacing: '0 16px',
                    marginBottom: -10,
                }}
                thStyles={{ whiteSpace: "nowrap", ...(isMobile ? {transform: "translateY(10px)"} : {}) }}
                keyExtractor={track => track.id}
                columns={[
                    {
                       header: "",
                       style:{
                           width: isSmallMobile ? 28 : 38,
                           paddingRight: isTablet ? 10 : 20},
                        render: (_, index?: number) => {
                            return <span className={`${isSmallMobile ? 'fs-6' : 'fs-4'}  fw-semibold`}>{`#${index}`}</span>
                        }
                    },
                    {
                        header: /*isMobile ? title : */"",
                        style: {
                            minWidth: 0,
                            overflow: 'hidden',
                        },
                        render: (track) => {
                            const cover = track.image?.url
                            const src = track.url

                            return <div className={`d-flex gap-3 align-items-center`}>
                                <div style={{ flexShrink: 0, width: isSmallMobile ? 45 : 58, height: isSmallMobile ? 45 : 58, borderRadius:5, transform: "scale(1.035)",}}
                                     className={`overflow-hidden position-relative`}>

                                  <PlayableMedia
                                      size={35}
                                      cover={cover}
                                      src={src}
                                      onPlay={play}
                                      backgroundColor={'var(--gray-500)'}
                                      className={''}
                                      style={{
                                          borderRadius: 5,
                                      }}
                                  />
                                </div>

                                <div
                                    className="d-flex flex-column gap-1"
                                    style={{
                                        flex: '1 1 0%',
                                        minWidth: 0,
                                    }}
                                >
                                    <h3
                                        title={track.title}
                                        className="text-truncate fw-semibold mb-0"
                                        style={{ minWidth: 0, fontSize: isSmallMobile ? 16 : 20, }}
                                    >
                                        {track.title}
                                    </h3>

                                    {track.creator?.name && (
                                        <div
                                            title={track.creator.name}
                                            className="text-truncate fw-light"
                                            style={{
                                                fontSize: 12,
                                                opacity: 0.85,
                                                minWidth: 0,
                                            }}
                                        >
                                            {track.creator.name}
                                        </div>
                                    )}
                                </div>

                            </div>

                        }

                    },
                    ...(isTablet ? [] : [
                        {
                            header: "Release Date",
                            className: "text-center",
                            style:{padding:'0 68px', whiteSpace: "nowrap",},
                            render: (track: FlatTrack) =>
                                track.publishedAt
                                    ? new Date(track.publishedAt).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })
                                    : "--"
                        },
                    ]),
                    ...(isAlbumHidden ? [] : [
                        {
                            header: "Album",
                            className: "text-center",
                            style:{paddingRight:44, width: '40%'},
                            render: (track: FlatTrack) => (<div  style={{margin:'0 auto', overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth:'500px'}}>
                                {track.originalName}
                            </div>),
                        },
                    ]),


                    {
                        header: "Time",
                        style:{
                            width: isMobile ? 95 : 120,
                            whiteSpace: 'nowrap',
                        },
// classNameTh:'d-flex justify-content-center align-items-end',
                        render: (track) => {
                            return <div className={`d-flex align-items-center justify-content-end ${isSmallMobile ? 'gap-2' : 'gap-3'} `} style={{
                                paddingLeft:isMobile ? 10 : 0,
                                paddingRight:isMobile? 10 : isTablet ? 20 : 32}} >
                                    <LikeButton
                                        trackId={track.id}
                                        liked={!!track.currentUserReaction}
                                        likesCount={track.likesCount}
                                        size={isSmallMobile ? 'sm' : "md"}
                                    />
                            <span className={`d-inline-flex`} style={{
                                fontSize: isSmallMobile ? 12 : '',
                            }}>
                               {formatTime(track.duration)}
                            </span>
                            </div>
                        },
                    },
                ]}
                isLoading={isLoading}
                emptyText="Нет треков"
            />
            </div>

            {/* View All */}
            <div className="d-flex justify-content-center align-items-center">
                <UiButton
                    className={`py-2 fw-medium d-flex gap-1`}
                    style={{
                        backgroundColor:'var(--gray-800)',
                        paddingLeft:'17.68px',
                        paddingRight:'17.68px',
                    }}
                >
                    <span className="d-flex align-items-center position-relative" ><PlusIcon width={18} height={18} /></span>View All
                </UiButton>
            </div>
        </section>
    );
};
