'use client'
import { createContext, useContext, useId, type ReactNode } from "react";

// Identifies a container (carousel, table, ...) that owns playback controls.
// Cards in the same container share the id, so a newly started track is
// highlighted only inside the container where playback was initiated.
const PlaybackScopeContext = createContext<string | null>(null);

export const PlaybackScope = ({ children }: { children: ReactNode }) => {
    const id = useId();
    return (
        <PlaybackScopeContext.Provider value={id}>
            {children}
        </PlaybackScopeContext.Provider>
    );
};

export const usePlaybackScope = () => useContext(PlaybackScopeContext);
