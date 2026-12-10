const MIN_BAR_HEIGHT = 0.18;
const HEIGHT_RANGE = 1 - MIN_BAR_HEIGHT;

const hashSeed = (seed: string): number => {
    let hash = 2166136261;

    for (let i = 0; i < seed.length; i++) {
        hash = (hash ^ seed.charCodeAt(i)) >>> 0;
        hash = Math.imul(hash, 16777619) >>> 0;
    }

    return hash;
};

export const buildWaveformBars = (seed: string, count: number): number[] => {
    let hash = hashSeed(seed);
    const bars: number[] = [];

    for (let i = 0; i < count; i++) {
        hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;

        const random = (hash % 1000) / 1000;
        const envelope = Math.sin((Math.PI * i) / count);

        bars.push(MIN_BAR_HEIGHT + HEIGHT_RANGE * (0.45 * envelope + 0.55 * random));
    }

    return bars;
};
