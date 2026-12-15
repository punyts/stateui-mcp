// The Energy and environment shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    solarPanel: {
        stand: { stroke: '#64748b' },
        outline: { fill: '#1e40af', stroke: '#1e3a8a' },
        cells: { stroke: '#93c5fd' }
    },
    windTurbine: {
        outline: { fill: '#f1f5f9', stroke: '#64748b' },
        nacelle: { fill: '#e2e8f0', stroke: '#64748b' },
        blades: { fill: '#ffffff', stroke: '#64748b' },
        hub: { fill: '#cbd5e1', stroke: '#475569' }
    },
    carBattery: {
        terminals: { fill: '#94a3b8', stroke: '#475569' },
        outline: { fill: '#475569', stroke: '#1e293b' },
        signs: { stroke: '#f8fafc' },
        charge: { fill: '#facc15', stroke: '#a16207' }
    },
    plugSocket: {
        outline: { fill: '#f8fafc', stroke: '#94a3b8' },
        face: { fill: '#e2e8f0', stroke: '#94a3b8' },
        holes: { fill: '#334155' }
    },
    evCharger: {
        outline: { fill: '#22c55e', stroke: '#15803d' },
        screen: { fill: '#1e3a8a', stroke: '#14532d' },
        bolt: { fill: '#facc15' },
        cable: { stroke: '#334155' },
        plug: { fill: '#475569', stroke: '#1e293b' }
    },
    pylon: {
        outline: { stroke: '#64748b' },
        arms: { stroke: '#64748b' },
        bracing: { stroke: '#94a3b8' }
    },
    dam: {
        water: { fill: '#3b82f6', stroke: '#1d4ed8' },
        outline: { fill: '#a8a29e', stroke: '#57534e' },
        gate: { fill: '#57534e', stroke: '#44403c' },
        river: { fill: '#60a5fa', stroke: '#1d4ed8' }
    },
    recyclingBins: {
        outline: { fill: '#22c55e', stroke: '#15803d' },
        lids: { fill: '#15803d', stroke: '#166534' },
        marks: { stroke: '#ffffff' }
    },
    waterDrop: {
        outline: { fill: '#3b82f6', stroke: '#1d4ed8' },
        wave: { fill: '#2563eb', stroke: '#1d4ed8' },
        shine: { stroke: '#dbeafe' }
    },
    ecoLeaf: {
        stem: { stroke: '#15803d' },
        outline: { fill: '#22c55e', stroke: '#15803d' },
        circuit: { stroke: '#dcfce7' },
        nodes: { fill: '#ffffff', stroke: '#15803d' }
    },
    coolingTower: {
        outline: { fill: '#e2e8f0', stroke: '#64748b' },
        band: { fill: '#ef4444', stroke: '#b91c1c' },
        steam: { fill: '#ffffff', stroke: '#94a3b8' }
    },
    pumpjack: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        'beam.head': { fill: '#f59e0b', stroke: '#b45309' },
        'beam.arm': { fill: '#334155', stroke: '#1e293b' },
        pivot: { fill: '#facc15', stroke: '#a16207' }
    },
    utilityMeter: {
        outline: { fill: '#94a3b8', stroke: '#475569' },
        dial: { fill: '#f8fafc', stroke: '#475569' },
        marks: { fill: '#1e293b', stroke: '#0f172a' }
    },
    radiationSymbol: {
        outline: { fill: '#facc15', stroke: '#a16207' },
        blades: { fill: '#1f2937', stroke: '#111827' },
        centre: { fill: '#1f2937', stroke: '#111827' }
    },
    recyclingSymbol: {
        outline: { fill: '#16a34a', stroke: '#14532d' },
        right: { fill: '#16a34a', stroke: '#14532d' },
        left: { fill: '#16a34a', stroke: '#14532d' }
    }
};
