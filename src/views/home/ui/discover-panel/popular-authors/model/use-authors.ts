import {useMemo} from "react";
import {MOCK_AUTHORS} from "./mock-authors";

export const useAuthors = () => {
    const categories = useMemo(() => MOCK_AUTHORS, []);
    return {categories};
};
