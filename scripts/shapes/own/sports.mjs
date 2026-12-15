// The Sports and fitness shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    runner: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        head: { fill: '#fdba74', stroke: '#c2410c' }
    },
    dumbbell: {
        handle: { fill: '#9ca3af', stroke: '#4b5563' },
        outline: { fill: '#dc2626', stroke: '#7f1d1d' }
    },
    racingBike: {
        outline: { fill: '#dc2626', stroke: '#7f1d1d' },
        hubs: { fill: '#374151', stroke: '#1f2937' }
    },
    swimmer: {
        water: { fill: '#38bdf8', stroke: '#0369a1' },
        outline: { fill: '#fdba74', stroke: '#c2410c' },
        head: { fill: '#ef4444', stroke: '#991b1b' }
    },
    stopwatch: {
        'buttons.knob': { fill: '#374151', stroke: '#1f2937' },
        'buttons.buttons': { fill: '#9ca3af', stroke: '#4b5563' },
        face: { fill: '#f8fafc', stroke: '#94a3b8' },
        outline: { fill: '#64748b', stroke: '#334155' },
        'hands.ticks': { fill: '#1f2937', stroke: '#1f2937' },
        'hands.hand': { fill: '#dc2626', stroke: '#991b1b' }
    },
    whistle: {
        outline: { fill: '#9ca3af', stroke: '#4b5563' },
        ball: { fill: '#ef4444', stroke: '#991b1b' }
    },
    sportsGoal: {
        net: { fill: '#e2e8f0', stroke: '#94a3b8' },
        'posts.base': { fill: '#64748b', stroke: '#334155' },
        'posts.posts': { fill: '#64748b', stroke: '#334155' },
        outline: { fill: '#dc2626', stroke: '#7f1d1d' }
    },
    tennisRacket: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        ball: { fill: '#bef264', stroke: '#65a30d' }
    },
    kettlebell: {
        handle: { fill: '#6b7280', stroke: '#374151' },
        outline: { fill: '#f97316', stroke: '#c2410c' },
        shine: { stroke: '#fed7aa' }
    },
    yogaPose: {
        mat: { fill: '#a855f7', stroke: '#7e22ce' },
        outline: { fill: '#fdba74', stroke: '#c2410c' },
        shorts: { fill: '#2563eb', stroke: '#1e3a8a' },
        shirt: { fill: '#14b8a6', stroke: '#0f766e' },
        hair: { fill: '#f59e0b', stroke: '#b45309' },
        head: { fill: '#fdba74', stroke: '#c2410c' }
    },
    soccerBall: {
        outline: { fill: '#1f2937', stroke: '#111827' },
        panels: { fill: '#f9fafb', stroke: '#111827' }
    },
    skier: {
        snow: { stroke: '#7dd3fc' },
        outline: { fill: '#0ea5e9', stroke: '#0c4a6e' },
        head: { fill: '#fdba74', stroke: '#c2410c' }
    },
    golfer: {
        outline: { fill: '#16a34a', stroke: '#14532d' },
        head: { fill: '#fdba74', stroke: '#c2410c' },
        ball: { fill: '#f9fafb', stroke: '#6b7280' }
    },
    boxingGlove: {
        outline: { fill: '#dc2626', stroke: '#7f1d1d' },
        cuff: { fill: '#f9fafb', stroke: '#6b7280' },
        band: { fill: '#dc2626', stroke: '#7f1d1d' }
    },
    baseballBat: {
        outline: { fill: '#d97706', stroke: '#78350f' },
        ball: { fill: '#f9fafb', stroke: '#6b7280' },
        seams: { stroke: '#dc2626' }
    }
};
