import type {SearchInputProps} from "./search-input.props";
import {UiInput} from "@/src/shared/ui";
import {useSearch} from "@/src/features/search";
import {MagnifyingGlassIcon} from "@radix-ui/react-icons";
import {useMediaQuery} from "@/src/shared/lib";

export const SearchInput = ({config, delay}: SearchInputProps) => {
    const isMobile = useMediaQuery({maxWidth:991})
    const isTablet = useMediaQuery({maxWidth:1040})
    const {results, query, setQuery, loading} = useSearch(config, delay)

    const icon = <UiInput.Icon style={{color:  'var(--gray-100)', opacity: isMobile ? 1 : 0.6, width: '30px',
        height: '30px',}}>
        <MagnifyingGlassIcon />
    </UiInput.Icon>
    if(isMobile) return <>{icon}</>;

    return (
        <UiInput className={isMobile ? `pe-1` : ``} value={query} onChange={(e)=>setQuery(e.currentTarget.value)} placeholder={`Search For Musics${isTablet ? '' : ', Artists,'} ...`} variant={'search'} iconStart={ icon } />
    );

};