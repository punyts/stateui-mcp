// The Business and finance shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    moneyBag: {
        outline: { fill: '#22c55e', stroke: '#15803d' },
        neck: { fill: '#16a34a', stroke: '#15803d' },
        tie: { fill: '#f59e0b', stroke: '#b45309' },
        sign: { fill: '#ffffff' }
    },
    safe: {
        outline: { fill: '#64748b', stroke: '#334155' },
        door: { fill: '#94a3b8', stroke: '#334155' },
        'door.handle': { stroke: '#f59e0b' },
        dial: { fill: '#e2e8f0', stroke: '#334155' },
        'dial.hub': { fill: '#334155' },
        'dial.ticks': { stroke: '#475569' },
        feet: { fill: '#334155' }
    },
    receipt: {
        outline: { fill: '#ffffff', stroke: '#94a3b8' },
        items: { stroke: '#94a3b8' },
        rule: { stroke: '#64748b' }
    },
    invoice: {
        outline: { fill: '#ffffff', stroke: '#64748b' },
        fold: { fill: '#e2e8f0', stroke: '#64748b' },
        rows: { stroke: '#cbd5e1' },
        totalBar: { stroke: '#2563eb' }
    },
    paymentCard: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        chip: { fill: '#fbbf24', stroke: '#b45309' },
        number: { fill: '#ffffff' },
        waves: { stroke: '#bfdbfe' }
    },
    wallet: {
        'cards.back': { fill: '#3b82f6', stroke: '#1d4ed8' },
        'cards.front': { fill: '#ef4444', stroke: '#b91c1c' },
        outline: { fill: '#a16207', stroke: '#713f12' },
        flap: { fill: '#854d0e', stroke: '#713f12' },
        'flap.snap': { fill: '#fbbf24' },
        seam: { stroke: '#fde68a' }
    },
    cashRegister: {
        'outline.body': { fill: '#475569', stroke: '#1e293b' },
        'outline.drawer': { fill: '#64748b', stroke: '#1e293b' },
        'display.post': { fill: '#475569', stroke: '#1e293b' },
        'display.screen': { fill: '#4ade80', stroke: '#166534' },
        keys: { fill: '#f1f5f9', stroke: '#94a3b8' },
        handle: { stroke: '#f59e0b' }
    },
    growthArrow: {
        'outline.a': { fill: '#60a5fa', stroke: '#1d4ed8' },
        'outline.b': { fill: '#3b82f6', stroke: '#1d4ed8' },
        'outline.c': { fill: '#2563eb', stroke: '#1e40af' },
        'outline.d': { fill: '#1d4ed8', stroke: '#1e3a8a' },
        baseline: { stroke: '#64748b' },
        'arrow.shaft': { stroke: '#16a34a' },
        'arrow.head': { fill: '#16a34a', stroke: '#15803d' }
    },
    scalesOfJustice: {
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        hangers: { stroke: '#b45309' },
        pans: { fill: '#fbbf24', stroke: '#b45309' },
        pivot: { fill: '#fcd34d', stroke: '#b45309' }
    },
    signedContract: {
        outline: { fill: '#ffffff', stroke: '#64748b' },
        clauses: { stroke: '#cbd5e1' },
        'signature.line': { stroke: '#94a3b8' },
        'signature.scrawl': { stroke: '#1d4ed8' },
        'seal.ribbons': { fill: '#dc2626', stroke: '#991b1b' },
        'seal.rosette': { fill: '#f59e0b', stroke: '#b45309' },
        'seal.core': { fill: '#fbbf24', stroke: '#b45309' }
    },
    coinPile: {
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        'outline.top': { fill: '#fbbf24', stroke: '#b45309' },
        smallStack: { fill: '#f59e0b', stroke: '#b45309' },
        'smallStack.top': { fill: '#fbbf24', stroke: '#b45309' },
        faceCoin: { fill: '#fbbf24', stroke: '#b45309' },
        'faceCoin.inner': { stroke: '#d97706' },
        'faceCoin.sign': { fill: '#b45309' }
    },
    priceTag: {
        outline: { fill: '#fb923c', stroke: '#c2410c' },
        hole: { fill: '#ffffff', stroke: '#c2410c' },
        string: { stroke: '#78716c' }
    },
    shoppingCart: {
        outline: { fill: '#94a3b8', stroke: '#334155' },
        slats: { stroke: '#475569' },
        wheels: { fill: '#334155', stroke: '#1e293b' }
    },
    calculator: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        screen: { fill: '#bbf7d0', stroke: '#166534' },
        keys: { fill: '#f1f5f9', stroke: '#94a3b8' }
    },
    banknoteStack: {
        below: { fill: '#4ade80', stroke: '#15803d' },
        outline: { fill: '#86efac', stroke: '#15803d' },
        panel: { fill: '#bbf7d0', stroke: '#16a34a' },
        seal: { fill: '#22c55e', stroke: '#15803d' }
    },
    currencyExchange: {
        outline: { fill: '#16a34a', stroke: '#14532d' },
        euro: { fill: '#2563eb', stroke: '#1e3a8a' },
        arrows: { fill: '#f59e0b', stroke: '#b45309' }
    },
    moneyWithWings: {
        'outline.back': { fill: '#5c913b', stroke: '#3f6b26' },
        'outline.face': { fill: '#a7d28b', stroke: '#3f6b26' },
        'outline.frame': { fill: '#5c913b', stroke: '#3f6b26' },
        'seal.disc': { fill: '#77b255', stroke: '#3f6b26' },
        'seal.sign': { fill: '#3f6b26', stroke: '#3f6b26' },
        wings: { fill: '#e1e8ed', stroke: '#8899a6' },
        'wings.feathers': { fill: '#ccd6dd', stroke: '#8899a6' }
    }
};
