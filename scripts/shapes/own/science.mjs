// The Science and lab shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    beaker: {
        outline: { fill: '#e0f2fe', stroke: '#0369a1' },
        liquid: { fill: '#22c55e', stroke: '#15803d' },
        marks: { stroke: '#0369a1' }
    },
    flask: {
        outline: { fill: '#e0f2fe', stroke: '#0369a1' },
        liquid: { fill: '#a855f7', stroke: '#7e22ce' },
        bubbles: { fill: '#f3e8ff', stroke: '#9333ea' },
        rim: { fill: '#bae6fd', stroke: '#0369a1' }
    },
    testTubes: {
        tubes: { fill: '#e0f2fe', stroke: '#0369a1' },
        liquid: { fill: '#f43f5e', stroke: '#be123c' },
        outline: { fill: '#d97706', stroke: '#92400e' }
    },
    microscope: {
        outline: { fill: '#64748b', stroke: '#334155' },
        stage: { fill: '#94a3b8', stroke: '#475569' },
        'tube.barrel': { fill: '#e2e8f0', stroke: '#475569' },
        'tube.eyepiece': { fill: '#475569', stroke: '#1e293b' },
        'tube.lens': { fill: '#38bdf8', stroke: '#0369a1' },
        knob: { fill: '#94a3b8', stroke: '#475569' }
    },
    atom: {
        orbits: { stroke: '#3b82f6' },
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        electrons: { fill: '#2563eb' }
    },
    dnaHelix: {
        rungs: { stroke: '#94a3b8' },
        outline: { stroke: '#3b82f6' },
        other: { stroke: '#ef4444' }
    },
    molecule: {
        bonds: { stroke: '#64748b' },
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        atoms: { fill: '#3b82f6', stroke: '#1d4ed8' },
        small: { fill: '#f1f5f9', stroke: '#64748b' }
    },
    magnet: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        poles: { fill: '#e2e8f0', stroke: '#64748b' },
        field: { stroke: '#f59e0b' }
    },
    telescope: {
        tripod: { stroke: '#475569' },
        'outline.tube': { fill: '#2563eb', stroke: '#1e40af' },
        'outline.eyepiece': { fill: '#475569', stroke: '#1e293b' },
        'lens.ring': { fill: '#94a3b8', stroke: '#475569' },
        mount: { fill: '#475569', stroke: '#1e293b' }
    },
    petriDish: {
        outline: { fill: '#e0f2fe', stroke: '#0369a1' },
        rim: { stroke: '#0369a1' },
        agar: { fill: '#fde68a', stroke: '#d97706' },
        'colonies.one': { fill: '#ec4899', stroke: '#be185d' },
        'colonies.two': { fill: '#8b5cf6', stroke: '#6d28d9' },
        'colonies.three': { fill: '#22c55e', stroke: '#15803d' },
        'colonies.four': { fill: '#ec4899', stroke: '#be185d' }
    },
    burner: {
        outline: { fill: '#94a3b8', stroke: '#475569' },
        base: { fill: '#64748b', stroke: '#334155' },
        flame: { fill: '#3b82f6', stroke: '#1d4ed8' },
        core: { fill: '#93c5fd', stroke: '#2563eb' }
    },
    pipette: {
        outline: { fill: '#e0f2fe', stroke: '#0369a1' },
        'bulb.top': { fill: '#ef4444', stroke: '#b91c1c' },
        'bulb.collar': { fill: '#dc2626', stroke: '#991b1b' },
        liquid: { fill: '#3b82f6', stroke: '#1d4ed8' }
    },
    roundFlask: {
        outline: { fill: '#e0f2fe', stroke: '#0369a1' },
        liquid: { fill: '#f97316', stroke: '#c2410c' },
        bubbles: { fill: '#ffedd5', stroke: '#ea580c' }
    },
    ringedPlanet: {
        outline: { fill: '#ffcc4d', stroke: '#d97706' },
        bands: { fill: '#f4900c', stroke: '#c2410c' },
        'ring.outer': { fill: '#e85e00', stroke: '#9a3412' },
        'ring.inner': { fill: '#f4900c', stroke: '#c2410c' }
    },
    satellite: {
        'panels.arm': { fill: '#99aab5', stroke: '#475569' },
        'panels.panels': { fill: '#55acee', stroke: '#1d4ed8' },
        'panels.cells': { fill: '#88c9f9', stroke: '#2563eb' },
        'outline.mount': { fill: '#99aab5', stroke: '#475569' },
        'outline.body': { fill: '#ccd6dd', stroke: '#64748b' },
        'outline.face': { fill: '#e2e8f0', stroke: '#64748b' },
        'signal.dish': { fill: '#99aab5', stroke: '#475569' },
        'signal.waves': { fill: '#ffac33', stroke: '#d97706' }
    },
    alembic: {
        'outline.rod': { fill: '#67757f', stroke: '#334155' },
        'outline.bulb': { fill: '#e1e8ed', stroke: '#64748b' },
        'outline.neck': { fill: '#e1e8ed', stroke: '#64748b' },
        'outline.tip': { fill: '#aab8c2', stroke: '#64748b' },
        'liquid.liquid': { fill: '#50a5e6', stroke: '#1d4ed8' },
        'liquid.surface': { fill: '#3b94d9', stroke: '#1d4ed8' },
        'stand.ring': { fill: '#67757f', stroke: '#334155' },
        'stand.legs': { fill: '#67757f', stroke: '#334155' },
        'stand.rim': { fill: '#9aaab4', stroke: '#334155' }
    },
    microbe: {
        hairs: { fill: '#5c913b', stroke: '#3e721d' },
        'outline.rim': { fill: '#3e721d', stroke: '#365314' },
        'outline.cell': { fill: '#77b255', stroke: '#3e721d' },
        'details.nucleus': { fill: '#3e721d', stroke: '#365314' },
        'details.spots': { fill: '#c6e5b3', stroke: '#5c913b' }
    }
};
