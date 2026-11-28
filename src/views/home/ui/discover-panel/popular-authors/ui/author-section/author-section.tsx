import type {AuthorSectionProps} from "./author-section.props";
import {AuthorCard} from "@/src/entities/author";
import {UiButton, SectionTitle} from "@/src/shared/ui";
import {useMediaQuery} from "@/src/shared/lib";

export const AuthorSection = ({title, authors}: AuthorSectionProps) => {

    const isSmallMobile = useMediaQuery({maxWidth:429})

    const emptyVertical = isSmallMobile ? 15 : 20

    return (
        <div className="rounded-3 px-3" style={{
            paddingTop: emptyVertical,
            paddingBottom: emptyVertical,
            backgroundColor:'var(--gray-700)',
        }}>
            <div className="d-flex align-items-center justify-content-between" style={{
                marginBottom:emptyVertical,
            }}>
                <SectionTitle className={'fw-semibold fs-5'} as={'h3'} style={{padding: 0, margin: 0}}>
                    {title}
                </SectionTitle>
                <UiButton as="link" href="#" variant="outline-primary" className="d-flex align-items-center justify-content-center fw-light px-3 py-2" style={{
                    maxHeight:36,
                    fontSize: 14,
                }}>
                    View all
                </UiButton>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: isSmallMobile ? 12 :  24, rowGap: emptyVertical }}>
                {authors.map((author) => (
                    <div
                        key={author.id}
                        style={{ flex: `0 0 calc(50% - ${isSmallMobile ? 6 : 12}px)`, minWidth: 0 }}
                    >
                        <AuthorCard {...author} />
                    </div>
                ))}
            </div>
        </div>
    );
};
