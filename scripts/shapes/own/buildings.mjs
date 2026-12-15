// The Buildings and places shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.

const GLASS = { fill: '#bae6fd', stroke: '#0369a1' };
const WOOD_DOOR = { fill: '#92400e', stroke: '#78350f' };

export default {
    house: {
        chimney: { fill: '#b91c1c', stroke: '#7f1d1d' },
        outline: { fill: '#fde68a', stroke: '#b45309' },
        roof: { fill: '#dc2626', stroke: '#991b1b' },
        windows: GLASS,
        door: WOOD_DOOR
    },
    apartmentBlock: {
        outline: { fill: '#fb923c', stroke: '#c2410c' },
        roof: { fill: '#9a3412', stroke: '#7c2d12' },
        windows: GLASS,
        door: { fill: '#78350f', stroke: '#451a03' }
    },
    officeTower: {
        antenna: { stroke: '#475569' },
        outline: { fill: '#3b82f6', stroke: '#1e40af' },
        windows: { fill: '#bae6fd', stroke: '#1e40af' },
        door: { fill: '#1e3a8a', stroke: '#172554' }
    },
    factory: {
        chimneys: { fill: '#b91c1c', stroke: '#7f1d1d' },
        outline: { fill: '#94a3b8', stroke: '#475569' },
        windows: GLASS,
        smoke: { stroke: '#94a3b8' }
    },
    warehouse: {
        outline: { fill: '#a8a29e', stroke: '#57534e' },
        doors: { fill: '#475569', stroke: '#334155' },
        slats: { stroke: '#cbd5e1' }
    },
    shop: {
        sign: { fill: '#fef3c7', stroke: '#b45309' },
        outline: { fill: '#fde68a', stroke: '#b45309' },
        awning: { fill: '#ef4444', stroke: '#b91c1c' },
        stripes: { stroke: '#ffffff' },
        windows: GLASS
    },
    hospital: {
        wings: { fill: '#e2e8f0', stroke: '#64748b' },
        outline: { fill: '#f8fafc', stroke: '#64748b' },
        windows: GLASS,
        cross: { fill: '#ef4444', stroke: '#b91c1c' }
    },
    school: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        windows: GLASS,
        bell: { fill: '#facc15', stroke: '#a16207' },
        'flag.pole': { stroke: '#475569' },
        'flag.pennant': { fill: '#2563eb', stroke: '#1e40af' }
    },
    bank: {
        outline: { fill: '#e7e5e4', stroke: '#78716c' },
        columns: { fill: '#f5f5f4', stroke: '#78716c' },
        emblem: { fill: '#fbbf24', stroke: '#b45309' }
    },
    church: {
        outline: { fill: '#e7e5e4', stroke: '#57534e' },
        windows: { fill: '#a78bfa', stroke: '#6d28d9' },
        rose: { fill: '#f472b6', stroke: '#be185d' },
        cross: { stroke: '#ca8a04' }
    },
    castle: {
        outline: { fill: '#a8a29e', stroke: '#57534e' },
        'gate.arch': { fill: '#78350f', stroke: '#451a03' },
        'gate.slits': { fill: '#334155', stroke: '#1e293b' },
        'flag.pole': { stroke: '#57534e' },
        'flag.pennant': { fill: '#dc2626', stroke: '#991b1b' }
    },
    lighthouse: {
        outline: { fill: '#f8fafc', stroke: '#b91c1c' },
        stripes: { fill: '#dc2626', stroke: '#991b1b' },
        lantern: { fill: '#fde047', stroke: '#ca8a04' },
        roof: { fill: '#b91c1c', stroke: '#7f1d1d' },
        gallery: { fill: '#334155', stroke: '#1e293b' },
        beams: { stroke: '#f59e0b' },
        base: { fill: '#78716c', stroke: '#44403c' }
    },
    bridge: {
        cables: { stroke: '#b91c1c' },
        towers: { fill: '#dc2626', stroke: '#991b1b' },
        outline: { fill: '#475569', stroke: '#334155' },
        water: { stroke: '#0ea5e9' }
    },
    tent: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        door: { fill: '#9a3412', stroke: '#7c2d12' },
        flap: { fill: '#fb923c', stroke: '#c2410c' },
        pole: { stroke: '#78350f' }
    },
    barn: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        roof: { fill: '#57534e', stroke: '#292524' },
        'door.frame': { fill: '#b91c1c', stroke: '#7f1d1d' },
        'door.braces': { stroke: '#f8fafc' },
        loft: { fill: '#fef3c7', stroke: '#7f1d1d' }
    },
    skylineRow: {
        back: { fill: '#94a3b8', stroke: '#475569' },
        outline: { fill: '#64748b', stroke: '#334155' },
        windows: { fill: '#fde68a', stroke: '#ca8a04' },
        antenna: { stroke: '#475569' }
    },
    stadium: {
        outline: { fill: '#94a3b8', stroke: '#475569' },
        tiers: { stroke: '#cbd5e1' },
        field: { fill: '#22c55e', stroke: '#15803d' },
        markings: { stroke: '#ffffff' }
    },
    museum: {
        dome: { fill: '#d6d3d1', stroke: '#57534e' },
        outline: { fill: '#e7e5e4', stroke: '#78716c' },
        columns: { fill: '#f5f5f4', stroke: '#78716c' },
        door: { fill: '#78350f', stroke: '#451a03' }
    },
    hotel: {
        outline: { fill: '#14b8a6', stroke: '#0f766e' },
        windows: { fill: '#e0f2fe', stroke: '#0f766e' },
        canopy: { fill: '#b91c1c', stroke: '#7f1d1d' },
        'sign.board': { fill: '#fbbf24', stroke: '#b45309' },
        'sign.letter': { fill: '#78350f' }
    },
    fuelStation: {
        canopy: { fill: '#dc2626', stroke: '#991b1b' },
        pillars: { fill: '#e2e8f0', stroke: '#64748b' },
        outline: { fill: '#22c55e', stroke: '#15803d' },
        display: { fill: '#ecfccb', stroke: '#15803d' },
        hose: { stroke: '#1e293b' }
    },
    windmill: {
        outline: { fill: '#d6d3d1', stroke: '#57534e' },
        sails: { fill: '#f8fafc', stroke: '#78350f' },
        hub: { fill: '#78350f', stroke: '#451a03' },
        door: WOOD_DOOR
    },
    mosque: {
        dome: { fill: '#f59e0b', stroke: '#b45309' },
        outline: { fill: '#fde68a', stroke: '#b45309' },
        'trim.cap': { fill: '#f59e0b', stroke: '#b45309' },
        'trim.bands': { fill: '#fbbf24', stroke: '#b45309' },
        doors: WOOD_DOOR
    },
    ferrisWheel: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        cabins: { fill: '#f43f5e', stroke: '#9f1239' },
        hub: { fill: '#facc15', stroke: '#a16207' }
    },
    waterTower: {
        roof: { fill: '#991b1b', stroke: '#7f1d1d' },
        outline: { fill: '#94a3b8', stroke: '#475569' },
        band: { fill: '#e2e8f0', stroke: '#475569' }
    },
    greenhouse: {
        outline: { fill: '#f8fafc', stroke: '#64748b' },
        glass: { fill: '#bbf7d0', stroke: '#15803d' },
        plants: { fill: '#16a34a', stroke: '#14532d' }
    },
    circusTent: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        'panels.stripes': { fill: '#f43f5e', stroke: '#be123c' },
        'panels.door': { fill: '#1f2937', stroke: '#111827' },
        'flag.pole': { fill: '#1f2937', stroke: '#111827' },
        'flag.pennant': { fill: '#38bdf8', stroke: '#0369a1' },
        'roof.scallops': { fill: '#b91c1c', stroke: '#7f1d1d' },
        'roof.canvas': { fill: '#e2e8f0', stroke: '#64748b' },
        'roof.stripes': { fill: '#ffffff', stroke: '#94a3b8' },
        'roof.centre': { fill: '#e2e8f0', stroke: '#64748b' }
    }
};
