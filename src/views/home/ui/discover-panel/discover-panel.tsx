import type {DiscoverPanelProps} from "./discover-panel.props";
import {SectionTitle} from "@/src/shared/ui";
import {CSSProperties, ReactNode} from "react";
import {News} from "./news";
import {PopularAuthors} from "./popular-authors";
import {useMediaQuery} from "@/src/shared/lib";


export const DiscoverPanel = ({}: DiscoverPanelProps) => {
   const isSmallMobile = useMediaQuery({maxWidth: 429})
    return (
        <>
            <Title>
                News
            </Title>
            <News />
            <Title style={{marginTop:isSmallMobile ? 12 :  32, padding:0}}>
                Popular authors
            </Title>
            <PopularAuthors />
        </>
    );
};

const Title = ({children, style={}}:{children:ReactNode, style?:CSSProperties})=>{
    const isSmallMobile = useMediaQuery({maxWidth:429})

    return  <SectionTitle className={`fw-semibold ${isSmallMobile ? 'mb-2' : 'mb-4'} fs-4`} as={'h2'} style={{
    padding: isSmallMobile ? '0 8px' : '0 12px',
    ...style,
}}>{children}</SectionTitle>
}