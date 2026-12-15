// The Weather and nature shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    sun: {
        rays: { stroke: '#f59e0b' },
        outline: { fill: '#facc15', stroke: '#d97706' }
    },
    partlyCloudy: {
        rays: { stroke: '#f59e0b' },
        sun: { fill: '#facc15', stroke: '#d97706' },
        outline: { fill: '#f1f5f9', stroke: '#64748b' }
    },
    rainCloud: {
        outline: { fill: '#cbd5e1', stroke: '#475569' },
        drops: { fill: '#38bdf8', stroke: '#0369a1' }
    },
    snowCloud: {
        outline: { fill: '#e2e8f0', stroke: '#64748b' },
        flakes: { stroke: '#0ea5e9' }
    },
    stormCloud: {
        drops: { fill: '#38bdf8', stroke: '#0369a1' },
        outline: { fill: '#64748b', stroke: '#334155' },
        bolt: { fill: '#facc15', stroke: '#ca8a04' }
    },
    rainbow: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        middle: { fill: '#facc15', stroke: '#ca8a04' },
        inner: { fill: '#38bdf8', stroke: '#0369a1' },
        clouds: { fill: '#f8fafc', stroke: '#64748b' }
    },
    snowflake: {
        outline: { stroke: '#0ea5e9' },
        branches: { stroke: '#38bdf8' },
        centre: { fill: '#bae6fd', stroke: '#0284c7' }
    },
    tree: {
        trunk: { fill: '#92400e', stroke: '#78350f' },
        outline: { fill: '#22c55e', stroke: '#15803d' },
        fruit: { fill: '#ef4444', stroke: '#b91c1c' }
    },
    pineTree: {
        trunk: { fill: '#92400e', stroke: '#78350f' },
        'outline.low': { fill: '#15803d', stroke: '#14532d' },
        'outline.mid': { fill: '#16a34a', stroke: '#14532d' },
        'outline.top': { fill: '#22c55e', stroke: '#14532d' }
    },
    palmTree: {
        'trunk.stem': { fill: '#b45309', stroke: '#78350f' },
        'trunk.rings': { stroke: '#78350f' },
        outline: { fill: '#22c55e', stroke: '#15803d' },
        coconuts: { fill: '#78350f', stroke: '#451a03' }
    },
    flower: {
        'stem.stalk': { stroke: '#16a34a' },
        'stem.leaf': { fill: '#22c55e', stroke: '#15803d' },
        outline: { fill: '#f472b6', stroke: '#be185d' },
        centre: { fill: '#facc15', stroke: '#ca8a04' }
    },
    leaf: {
        outline: { fill: '#22c55e', stroke: '#15803d' },
        veins: { stroke: '#15803d' }
    },
    mountains: {
        back: { fill: '#94a3b8', stroke: '#475569' },
        front: { fill: '#64748b', stroke: '#334155' },
        snowcaps: { fill: '#ffffff', stroke: '#94a3b8' }
    },
    waves: {
        outline: { fill: '#38bdf8', stroke: '#0369a1' },
        middle: { fill: '#0ea5e9', stroke: '#0369a1' },
        low: { fill: '#0284c7', stroke: '#075985' }
    },
    island: {
        outline: { fill: '#38bdf8', stroke: '#0369a1' },
        sand: { fill: '#fcd34d', stroke: '#d97706' },
        'palm.stem': { fill: '#b45309', stroke: '#78350f' },
        'palm.fronds': { fill: '#22c55e', stroke: '#15803d' }
    },
    moonStars: {
        outline: { fill: '#fde047', stroke: '#ca8a04' },
        stars: { fill: '#facc15', stroke: '#ca8a04' },
        twinkles: { fill: '#f59e0b' }
    },
    cactus: {
        arms: { fill: '#16a34a', stroke: '#15803d' },
        outline: { fill: '#22c55e', stroke: '#15803d' },
        spines: { stroke: '#fef9c3' },
        'pot.rim': { fill: '#c2410c', stroke: '#7c2d12' },
        'pot.base': { fill: '#ea580c', stroke: '#9a3412' }
    },
    mushroom: {
        stem: { fill: '#fef3c7', stroke: '#b45309' },
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        spots: { fill: '#ffffff', stroke: '#fecaca' }
    },
    sunflower: {
        'stem.stalk': { stroke: '#16a34a' },
        'stem.leaves': { fill: '#22c55e', stroke: '#15803d' },
        outline: { fill: '#facc15', stroke: '#ca8a04' },
        centre: { fill: '#92400e', stroke: '#78350f' },
        seeds: { stroke: '#451a03' }
    },
    volcano: {
        smoke: { fill: '#94a3b8', stroke: '#475569' },
        outline: { fill: '#78716c', stroke: '#44403c' },
        lava: { fill: '#f97316', stroke: '#c2410c' }
    },
    desertDunes: {
        sun: { fill: '#facc15', stroke: '#d97706' },
        outline: { fill: '#fbbf24', stroke: '#b45309' },
        front: { fill: '#f59e0b', stroke: '#b45309' },
        ripples: { stroke: '#b45309' }
    },
    campfire: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        core: { fill: '#facc15', stroke: '#ea580c' },
        logs: { fill: '#92400e', stroke: '#78350f' }
    },
    lightningBolt: {
        outline: { fill: '#facc15', stroke: '#ca8a04' },
        flash: { stroke: '#f59e0b' },
        ground: { stroke: '#78716c' }
    },
    fogBank: {
        outline: { fill: '#e2e8f0', stroke: '#64748b' },
        fog: { stroke: '#94a3b8' }
    },
    mapleLeaf: {
        outline: { fill: '#ea580c', stroke: '#9a3412' },
        veins: { stroke: '#fdba74' }
    },
    tulip: {
        leaves: { fill: '#22c55e', stroke: '#15803d' },
        outline: { fill: '#e11d48', stroke: '#9f1239' },
        petals: { stroke: '#9f1239' }
    },
    tornado: {
        dust: { fill: '#d6d3d1', stroke: '#78716c' },
        outline: { fill: '#94a3b8', stroke: '#475569' },
        swirls: { fill: '#64748b', stroke: '#475569' }
    },
    seedling: {
        soil: { fill: '#92400e', stroke: '#78350f' },
        outline: { fill: '#4ade80', stroke: '#15803d' },
        veins: { stroke: '#15803d' }
    },
    fourLeafClover: {
        outline: { fill: '#22c55e', stroke: '#15803d' },
        veins: { stroke: '#bbf7d0' },
        centre: { fill: '#15803d', stroke: '#14532d' }
    }
};
