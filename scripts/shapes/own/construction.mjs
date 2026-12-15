// The Construction and tools shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    hammer: {
        handle: { fill: '#b45309', stroke: '#78350f' },
        outline: { fill: '#9ca3af', stroke: '#4b5563' },
        grip: { fill: '#f97316', stroke: '#c2410c' }
    },
    wrench: {
        outline: { fill: '#9ca3af', stroke: '#4b5563' },
        hole: { fill: '#4b5563', stroke: '#374151' },
        groove: { stroke: '#6b7280' }
    },
    handSaw: {
        outline: { fill: '#d1d5db', stroke: '#6b7280' },
        handle: { fill: '#b45309', stroke: '#78350f' },
        'details.hole': { fill: '#78350f', stroke: '#451a03' },
        'details.rivets': { stroke: '#9ca3af' }
    },
    powerDrill: {
        outline: { fill: '#facc15', stroke: '#a16207' },
        'outline.handle': { fill: '#374151', stroke: '#1f2937' },
        'chuck.chuck': { fill: '#6b7280', stroke: '#374151' },
        'chuck.bit': { stroke: '#9ca3af' },
        battery: { fill: '#374151', stroke: '#1f2937' },
        'details.trigger': { fill: '#ef4444', stroke: '#991b1b' },
        'details.vents': { stroke: '#a16207' }
    },
    hardHat: {
        outline: { fill: '#facc15', stroke: '#a16207' },
        ridge: { fill: '#eab308', stroke: '#a16207' },
        brim: { fill: '#eab308', stroke: '#a16207' }
    },
    trafficCone: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        stripes: { fill: '#ffffff', stroke: '#c2410c' },
        base: { fill: '#374151', stroke: '#1f2937' }
    },
    ladder: {
        outline: { fill: '#b45309', stroke: '#78350f' },
        rungs: { fill: '#d97706', stroke: '#92400e' },
        feet: { fill: '#374151', stroke: '#1f2937' }
    },
    towerCrane: {
        outline: { fill: '#facc15', stroke: '#a16207' },
        'outline.base': { fill: '#6b7280', stroke: '#374151' },
        truss: { stroke: '#a16207' },
        'cab.counterweight': { fill: '#6b7280', stroke: '#374151' },
        'cab.cab': { fill: '#f97316', stroke: '#c2410c' },
        'hook.cable': { stroke: '#6b7280' },
        'hook.trolley': { fill: '#6b7280', stroke: '#374151' },
        'hook.load': { fill: '#b45309', stroke: '#78350f' }
    },
    brickWall: {
        outline: { fill: '#c2410c', stroke: '#7c2d12' },
        accents: { fill: '#9a3412', stroke: '#7c2d12' },
        mortar: { stroke: '#e7e5e4' }
    },
    toolbox: {
        handle: { stroke: '#4b5563' },
        'outline.box': { fill: '#dc2626', stroke: '#991b1b' },
        'outline.lid': { fill: '#ef4444', stroke: '#991b1b' },
        latches: { fill: '#9ca3af', stroke: '#4b5563' }
    },
    bulldozer: {
        track: { fill: '#334155', stroke: '#0f172a' },
        'outline.body': { fill: '#facc15', stroke: '#a16207' },
        'outline.blade': { fill: '#94a3b8', stroke: '#334155' },
        window: { fill: '#bae6fd', stroke: '#0369a1' },
        wheels: { fill: '#64748b', stroke: '#0f172a' }
    },
    paintRoller: {
        outline: { fill: '#64748b', stroke: '#334155' },
        cover: { fill: '#3b82f6', stroke: '#1e40af' },
        grip: { fill: '#ef4444', stroke: '#991b1b' }
    },
    shovel: {
        shaft: { fill: '#e59438', stroke: '#9a5b1c' },
        'outline.blade': { fill: '#8a97a4', stroke: '#475569' },
        'outline.socket': { fill: '#69757e', stroke: '#334155' },
        'outline.collar': { fill: '#69757e', stroke: '#334155' },
        grip: { fill: '#69757e', stroke: '#334155' }
    },
    axe: {
        handle: { fill: '#b45309', stroke: '#78350f' },
        outline: { fill: '#94a3b8', stroke: '#334155' },
        edge: { fill: '#e2e8f0', stroke: '#334155' }
    },
    brickTrowel: {
        outline: { fill: '#64748b', stroke: '#334155' },
        blade: { fill: '#cbd5e1', stroke: '#475569' },
        grip: { fill: '#b45309', stroke: '#78350f' }
    },
    screwdriver: {
        'shaft.rod': { fill: '#99aab5', stroke: '#475569' },
        'shaft.tip': { fill: '#66757f', stroke: '#334155' },
        outline: { fill: '#dd2e44', stroke: '#a0041e' },
        grooves: { fill: '#a0041e', stroke: '#7f1020' }
    }
};
