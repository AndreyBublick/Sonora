import type {NewsProps} from "./news.props";
import {NewsCard, useNews} from "@/src/entities/news";
import {useMediaQuery} from "@/src/shared/lib";

export const News = ({}: NewsProps) => {

    const {data:items=[]} = useNews();
    const isSmallMobile = useMediaQuery({maxWidth:429})

    return (
        <div className={`d-flex flex-column ${isSmallMobile ? 'gap-2' : 'gap-3'}`}>
            {items.map((item) => (
                <NewsCard
                    key={item.id}
                    id={item.id}
                    title={item.title}
                    subTitle={item.subTitle}
                    textBody={item.textBody}
                    image={item.image}
                />
            ))}
        </div>
    );

};