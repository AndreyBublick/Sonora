import {useAuthors} from "@/src/entities/author";
import {AuthorSection} from "./ui/author-section";
import {PopularAuthorsProps} from "./popular-authors.props";
import {useMediaQuery} from "@/src/shared/lib";

export const PopularAuthors = ({}:PopularAuthorsProps) => {
    const {data: items = []} = useAuthors();
    const isSmallMobile = useMediaQuery({maxWidth:429})

    return (
        <div className={`d-flex flex-column ${isSmallMobile ? 'gap-2' : 'gap-4'}`}>
            {items.map((category) => (
                <AuthorSection
                    key={category.title}
                    title={category.title}
                    authors={category.authors}
                />
            ))}
        </div>
    );
};
