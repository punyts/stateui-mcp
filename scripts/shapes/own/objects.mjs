// The Objects shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    lightbulb: {
        outline: { fill: '#fde047', stroke: '#ca8a04' },
        base: { fill: '#94a3b8', stroke: '#475569' },
        filament: { stroke: '#ea580c' }
    },
    rocket: {
        flame: { fill: '#f97316', stroke: '#c2410c' },
        fins: { fill: '#dc2626', stroke: '#991b1b' },
        outline: { fill: '#e2e8f0', stroke: '#475569' },
        window: { fill: '#38bdf8', stroke: '#0369a1' }
    },
    trophy: {
        handles: { stroke: '#d97706' },
        outline: { fill: '#fbbf24', stroke: '#b45309' },
        'outline.plinth': { fill: '#92400e', stroke: '#78350f' },
        star: { fill: '#fef3c7', stroke: '#b45309' }
    },
    giftBox: {
        'outline.box': { fill: '#2563eb', stroke: '#1e3a8a', pattern: 'dots', patternColor: '#ffffff' },
        'outline.lid': { fill: '#3b82f6', stroke: '#1e3a8a', pattern: 'dots', patternColor: '#ffffff' },
        ribbon: { fill: '#dc2626', stroke: '#991b1b' },
        bow: { fill: '#ef4444', stroke: '#991b1b' }
    },
    padlock: {
        shackle: { fill: '#94a3b8', stroke: '#475569' },
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        keyhole: { fill: '#78350f' }
    },
    key: {
        blade: { fill: '#fbbf24', stroke: '#b45309' },
        outline: { fill: '#fbbf24', stroke: '#b45309' },
        'outline.hole': { fill: 'transparent', stroke: '#b45309' },
        grip: { stroke: '#b45309' }
    },
    magnifier: {
        handle: { fill: '#92400e', stroke: '#78350f' },
        outline: { fill: '#bae6fd', stroke: '#475569' },
        glare: { stroke: '#ffffff' }
    },
    alarmClock: {
        bells: { fill: '#dc2626', stroke: '#991b1b' },
        outline: { fill: '#f8fafc', stroke: '#b91c1c' },
        'hands.arms': { stroke: '#1e293b' },
        'hands.pin': { fill: '#dc2626' }
    },
    hourglass: {
        glass: { fill: '#e0f2fe', stroke: '#0369a1' },
        sand: { fill: '#fbbf24', stroke: '#d97706' },
        outline: { fill: '#92400e', stroke: '#78350f' }
    },
    briefcase: {
        handle: { fill: '#78350f', stroke: '#451a03' },
        outline: { fill: '#92400e', stroke: '#78350f' },
        'clasp.seam': { stroke: '#78350f' },
        'clasp.lock': { fill: '#fbbf24', stroke: '#b45309' }
    },
    coffeeCup: {
        saucer: { fill: '#f1f5f9', stroke: '#64748b' },
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        steam: { stroke: '#94a3b8' }
    },
    bookStack: {
        'outline.bottom': { fill: '#2563eb', stroke: '#1e40af' },
        'outline.middle': { fill: '#16a34a', stroke: '#166534' },
        'outline.top': { fill: '#dc2626', stroke: '#991b1b' },
        pages: { fill: '#fefce8', stroke: '#a8a29e' },
        bands: { stroke: '#fbbf24' }
    },
    pencil: {
        eraser: { fill: '#f472b6', stroke: '#be185d' },
        'outline.shaft': { fill: '#facc15', stroke: '#a16207' },
        'outline.grain': { stroke: '#ca8a04' },
        tip: { fill: '#fed7aa', stroke: '#c2410c' },
        lead: { fill: '#334155' }
    },
    megaphone: {
        grip: { fill: '#475569', stroke: '#334155' },
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        mouth: { fill: '#fca5a5', stroke: '#b91c1c' },
        sound: { stroke: '#f97316' }
    },
    camera: {
        'outline.bump': { fill: '#64748b', stroke: '#1e293b' },
        'outline.body': { fill: '#475569', stroke: '#1e293b' },
        lens: { fill: '#94a3b8', stroke: '#1e293b' },
        'glass.inner': { fill: '#38bdf8', stroke: '#0369a1' },
        'glass.flash': { fill: '#fef9c3', stroke: '#a16207' }
    },
    headphones: {
        outline: { fill: '#6366f1', stroke: '#3730a3' },
        cushions: { fill: '#a5b4fc', stroke: '#4338ca' },
        cups: { fill: '#4f46e5', stroke: '#312e81' }
    },
    piggyBank: {
        legs: { fill: '#f472b6', stroke: '#be185d' },
        ear: { fill: '#f472b6', stroke: '#be185d' },
        outline: { fill: '#f9a8d4', stroke: '#db2777' },
        snout: { fill: '#f472b6', stroke: '#be185d' },
        details: { fill: '#831843', stroke: '#be185d' }
    },
    shoppingBag: {
        handle: { stroke: '#be185d' },
        outline: { fill: '#ec4899', stroke: '#be185d' },
        band: { fill: '#f9a8d4', stroke: '#be185d' },
        holes: { fill: '#831843' }
    },
    envelope: {
        outline: { fill: '#f8fafc', stroke: '#64748b' },
        fold: { stroke: '#94a3b8' },
        flap: { fill: '#e2e8f0', stroke: '#64748b' },
        seal: { fill: '#dc2626', stroke: '#991b1b' }
    },
    calendarPage: {
        outline: { fill: '#ffffff', stroke: '#64748b' },
        'header.band': { fill: '#ef4444', stroke: '#b91c1c' },
        'header.rings': { stroke: '#475569' },
        days: { fill: '#e2e8f0', stroke: '#94a3b8' },
        'days.dbc': { fill: '#ef4444' }
    },
    targetArrow: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        ring: { fill: '#ffffff', stroke: '#b91c1c' },
        bull: { fill: '#ef4444', stroke: '#b91c1c' },
        'arrow.shaft': { stroke: '#78350f' },
        'arrow.fletch': { fill: '#2563eb', stroke: '#1e40af' }
    },
    handBell: {
        clapper: { fill: '#b45309', stroke: '#78350f' },
        outline: { fill: '#fbbf24', stroke: '#b45309' },
        details: { stroke: '#fef3c7' }
    },
    scissors: {
        outline: { fill: '#94a3b8', stroke: '#475569' },
        grips: { fill: '#ef4444', stroke: '#991b1b' },
        pivot: { fill: '#1e293b' }
    },
    eyeglasses: {
        outline: { fill: '#1e293b', stroke: '#0f172a' },
        lenses: { fill: '#bae6fd', stroke: '#0f172a' },
        glare: { stroke: '#ffffff' }
    },
    balloon: {
        string: { stroke: '#64748b' },
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        shine: { fill: '#fecaca', stroke: '#fecaca' }
    },
    umbrella: {
        handle: { fill: '#64748b', stroke: '#334155' },
        outline: { fill: '#6d28d9', stroke: '#4c1d95' },
        'panels.sides': { fill: '#8b5cf6', stroke: '#4c1d95' },
        'panels.middle': { fill: '#6d28d9', stroke: '#4c1d95' }
    }
};
