import {AuthorCategory} from "./types";

export const MOCK_AUTHORS: AuthorCategory[] = [
    {
        title: "Poets",
        authors: [
            {id: "poet-1", name: "Alexander Pushkin", years: "1799 – 1837"},
            {id: "poet-2", name: "Anna Akhmatova", years: "1889 – 1966"},
            {id: "poet-3", name: "Mikhail Lermontov", years: "1814 – 1841"},
            {id: "poet-4", name: "Sergei Yesenin", years: "1895 – 1925"},
            {id: "poet-5", name: "Marina Tsvetaeva", years: "1892 – 1941"},
            {id: "poet-6", name: "Osip Mandelstam", years: "1891 – 1938"},
        ],
    },
    {
        title: "Composers",
        authors: [
            {id: "comp-1", name: "Pyotr Tchaikovsky", years: "1840 – 1893"},
            {id: "comp-2", name: "Sergei Rachmaninoff", years: "1873 – 1943"},
            {id: "comp-3", name: "Igor Stravinsky", years: "1882 – 1971"},
            {id: "comp-4", name: "Dmitri Shostakovich", years: "1906 – 1975"},
            {id: "comp-5", name: "Sergei Prokofiev", years: "1891 – 1953"},
            {id: "comp-6", name: "Nikolai Rimsky-Korsakov", years: "1844 – 1908"},
        ],
    },
    {
        title: "Singers",
        authors: [
            {id: "sing-1", name: "Fyodor Chaliapin", years: "1873 – 1938"},
            {id: "sing-2", name: "Galina Vishnevskaya", years: "1934 – 2012"},
            {id: "sing-3", name: "Leonid Kharitonov", years: "1925 – 2016"},
            {id: "sing-4", name: "Anna Netrebko", years: "1971 – "},
            {id: "sing-5", name: "Dmitri Hvorostovsky", years: "1962 – 2017"},
            {id: "sing-6", name: "Boris Shavro", years: "1930 – 2014"},
        ],
    },
];
