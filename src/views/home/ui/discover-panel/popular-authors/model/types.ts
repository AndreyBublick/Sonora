export type Author = {
    id: string;
    name: string;
    years: string;
};

export type AuthorCategory = {
    title: string;
    authors: Author[];
};
