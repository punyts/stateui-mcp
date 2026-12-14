// The Sports and fitness shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    runner: {
        back: { stroke: '#1e40af' },
        'back.leg.core': { stroke: '#93c5fd' },
        'back.arm.core': { stroke: '#93c5fd' },
        'outline.edge': { stroke: '#991b1b' },
        'outline.core': { stroke: '#ef4444' },
        front: { stroke: '#1e40af' },
        'front.leg.core': { stroke: '#3b82f6' },
        'front.arm.core': { stroke: '#3b82f6' },
        head: { fill: '#fdba74', stroke: '#c2410c' },
        speed: { stroke: '#9ca3af' }
    },
    dumbbell: {
        bar: { fill: '#9ca3af', stroke: '#4b5563' },
        outline: { fill: '#ef4444', stroke: '#991b1b' },
        'outline.outerL': { fill: '#dc2626', stroke: '#991b1b' },
        'outline.outerR': { fill: '#dc2626', stroke: '#991b1b' },
        grip: { stroke: '#6b7280' }
    },
    racingBike: {
        outline: { fill: '#f3f4f6', stroke: '#1f2937' },
        frame: { stroke: '#dc2626' },
        'parts.seat': { fill: '#1f2937', stroke: '#111827' },
        'parts.hubs': { stroke: '#6b7280' },
        'parts.crank': { fill: '#9ca3af', stroke: '#4b5563' }
    },
    swimmer: {
        outline: { fill: '#fdba74', stroke: '#c2410c' },
        'arm.edge': { stroke: '#c2410c' },
        'arm.core': { stroke: '#fdba74' },
        head: { fill: '#ef4444', stroke: '#991b1b' },
        water: { fill: '#38bdf8', stroke: '#0369a1' }
    },
    stopwatch: {
        crown: { fill: '#9ca3af', stroke: '#4b5563' },
        'crown.button': { fill: '#ef4444', stroke: '#991b1b' },
        outline: { fill: '#f1f5f9', stroke: '#475569' },
        ticks: { stroke: '#334155' },
        'hand.arm': { stroke: '#dc2626' },
        'hand.pin': { fill: '#1f2937', stroke: '#1f2937' }
    },
    whistle: {
        ring: { fill: '#ef4444', stroke: '#991b1b' },
        outline: { fill: '#cbd5e1', stroke: '#475569' },
        'details.slot': { fill: '#334155', stroke: '#1e293b' },
        'details.pea': { fill: '#f8fafc', stroke: '#475569' },
        sound: { stroke: '#f59e0b' }
    },
    sportsGoal: {
        net: { fill: '#e2e8f0', stroke: '#94a3b8' },
        mesh: { stroke: '#94a3b8' },
        outline: { fill: '#f8fafc', stroke: '#64748b' },
        ground: { stroke: '#16a34a' }
    },
    tennisRacket: {
        'handle.throat': { stroke: '#1d4ed8' },
        'handle.grip': { fill: '#374151', stroke: '#111827' },
        outline: { fill: '#dbeafe', stroke: '#1d4ed8' },
        strings: { stroke: '#60a5fa' },
        'ball.body': { fill: '#bef264', stroke: '#65a30d' },
        'ball.seam': { stroke: '#ffffff' }
    },
    kettlebell: {
        handle: { fill: '#6b7280', stroke: '#374151' },
        outline: { fill: '#f97316', stroke: '#c2410c' },
        shine: { stroke: '#fed7aa' }
    },
    yogaPose: {
        mat: { fill: '#a855f7', stroke: '#7e22ce' },
        legs: { fill: '#2563eb', stroke: '#1e3a8a' },
        outline: { fill: '#14b8a6', stroke: '#0f766e' },
        arms: { stroke: '#c2410c' },
        'arms.left.core': { stroke: '#fdba74' },
        'arms.right.core': { stroke: '#fdba74' },
        head: { fill: '#fdba74', stroke: '#c2410c' }
    }
};
