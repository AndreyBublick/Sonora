import {useTracks} from "@/src/entities/track";

// type UseTrendingSongsSectionData = {}

export const useTrendingSongsSection = () => {

    const { data:items=[], isLoading } = useTracks({sortBy:'publishedAt', sortDirection: 'desc', pageSize:7});

    return {items,isLoading}
};