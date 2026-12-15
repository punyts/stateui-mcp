// The Medical and health shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    capsule: {
        'outline.left': { fill: '#ef4444', stroke: '#b91c1c' },
        'other.right': { fill: '#ffffff', stroke: '#94a3b8' },
        'shine.stroke': { stroke: '#fecaca' }
    },
    tablet: {
        outline: { fill: '#ffffff', stroke: '#94a3b8' },
        rim: { stroke: '#94a3b8' },
        'caplet.pill': { fill: '#60a5fa', stroke: '#1d4ed8' },
        'caplet.score': { stroke: '#1d4ed8' },
        score: { stroke: '#94a3b8' }
    },
    syringe: {
        plunger: { fill: '#cbd5e1', stroke: '#64748b' },
        outline: { fill: '#f1f5f9', stroke: '#64748b' },
        liquid: { fill: '#38bdf8', stroke: '#0284c7' },
        lines: { stroke: '#64748b' },
        'needle.hub': { fill: '#f97316', stroke: '#c2410c' },
        'needle.point': { stroke: '#64748b' }
    },
    stethoscope: {
        'outline.tubes': { stroke: '#2563eb' },
        'chestPiece.bell': { fill: '#cbd5e1', stroke: '#64748b' },
        'chestPiece.inner': { fill: '#94a3b8', stroke: '#475569' },
        earTips: { fill: '#334155' }
    },
    heartOrgan: {
        'outline.vena': { fill: '#f4abba', stroke: '#be1931' },
        'outline.body': { fill: '#be1931', stroke: '#7f1d1d' },
        'outline.shade': { fill: '#a0041e', stroke: '#7f1d1d' },
        'vessels.aorta': { fill: '#ea596e', stroke: '#9f1239' },
        'vessels.pulmonary': { fill: '#f4abba', stroke: '#be1931' },
        'details.light': { fill: '#f7dae2', stroke: '#e11d48' },
        'details.veins': { fill: '#d84864' },
        'details.branches': { fill: '#d84864' }
    },
    tooth: {
        outline: { fill: '#ffffff', stroke: '#94a3b8' },
        crown: { fill: '#f8fafc', stroke: '#94a3b8' },
        shine: { stroke: '#bae6fd' }
    },
    bandage: {
        'outline.strip': { fill: '#fed7aa', stroke: '#c2410c' },
        'pad.pad': { fill: '#fff7ed', stroke: '#ea580c' },
        holes: { fill: '#fb923c' }
    },
    firstAidKit: {
        handle: { stroke: '#b91c1c' },
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        sign: { fill: '#ffffff', stroke: '#b91c1c' }
    },
    ambulance: {
        outline: { fill: '#ffffff', stroke: '#64748b' },
        stripe: { fill: '#ef4444', stroke: '#b91c1c' },
        window: { fill: '#bae6fd', stroke: '#0369a1' },
        beacon: { fill: '#3b82f6', stroke: '#1d4ed8' },
        wheels: { fill: '#334155', stroke: '#1e293b' },
        'wheels.rearHub': { fill: '#cbd5e1', stroke: '#64748b' },
        'wheels.frontHub': { fill: '#cbd5e1', stroke: '#64748b' }
    },
    medicalThermometer: {
        'outline.glass': { fill: '#f1f5f9', stroke: '#64748b' },
        mercury: { fill: '#ef4444' },
        'ticks.marks': { stroke: '#64748b' }
    },
    ivBag: {
        outline: { fill: '#e0f2fe', stroke: '#0369a1' },
        tab: { stroke: '#0369a1' },
        liquid: { fill: '#7dd3fc', stroke: '#0284c7' },
        'tube.port': { fill: '#94a3b8', stroke: '#475569' },
        'tube.drip': { stroke: '#64748b' },
        marks: { stroke: '#0369a1' }
    },
    wheelchair: {
        outline: { fill: '#cbd5e1', stroke: '#334155' },
        rim: { stroke: '#475569' },
        frame: { stroke: '#2563eb' },
        caster: { fill: '#475569', stroke: '#1e293b' },
        hub: { fill: '#2563eb' }
    },
    pillBottle: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        cap: { fill: '#ffffff', stroke: '#94a3b8' },
        ridges: { stroke: '#94a3b8' },
        label: { fill: '#ffffff', stroke: '#c2410c' }
    },
    xRay: {
        outline: { fill: '#64748b', stroke: '#334155' },
        film: { fill: '#1e293b', stroke: '#0f172a' },
        spine: { stroke: '#e2e8f0' },
        ribs: { stroke: '#cbd5e1' }
    },
    crutches: {
        outline: { stroke: '#94a3b8' },
        pads: { fill: '#475569', stroke: '#1e293b' },
        grips: { fill: '#475569', stroke: '#1e293b' },
        tips: { fill: '#334155', stroke: '#0f172a' }
    },
    hospitalBed: {
        outline: { fill: '#94a3b8', stroke: '#475569' },
        mattress: { fill: '#60a5fa', stroke: '#1d4ed8' },
        pillow: { fill: '#ffffff', stroke: '#94a3b8' },
        wheels: { fill: '#334155', stroke: '#1e293b' }
    },
    bloodDrop: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        level: { fill: '#dc2626', stroke: '#b91c1c' },
        shine: { stroke: '#fecaca' }
    },
    virus: {
        outline: { fill: '#22c55e', stroke: '#15803d' },
        spikes: { stroke: '#15803d' },
        knobs: { fill: '#f97316', stroke: '#c2410c' },
        spots: { fill: '#16a34a', stroke: '#15803d' }
    },
    faceMask: {
        loops: { stroke: '#94a3b8' },
        outline: { fill: '#7dd3fc', stroke: '#0284c7' },
        pleats: { stroke: '#0284c7' },
        wire: { stroke: '#64748b' }
    },
    lungs: {
        outline: { fill: '#f9a8b8', stroke: '#be123c' },
        airways: { stroke: '#be123c' }
    },
    bone: {
        outline: { fill: '#fefce8', stroke: '#a8a29e' },
        shine: { stroke: '#ffffff' }
    },
    toothbrush: {
        outline: { fill: '#38bdf8', stroke: '#0369a1' },
        bristles: { fill: '#ffffff', stroke: '#94a3b8' },
        grip: { stroke: '#0369a1' }
    },
    mortarAndPestle: {
        pestle: { fill: '#d6d3d1', stroke: '#57534e' },
        outline: { fill: '#a8a29e', stroke: '#57534e' },
        cross: { fill: '#16a34a', stroke: '#15803d' }
    },
    brain: {
        stem: { fill: '#ea596e', stroke: '#be123c' },
        outline: { fill: '#f4abba', stroke: '#be123c' },
        'folds.folds': { fill: '#ea596e' },
        'folds.creases': { fill: '#ea596e' }
    }
};
