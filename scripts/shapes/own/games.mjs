// The Games and sport shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    dice: {
        outline: { fill: '#e2e8f0', stroke: '#475569' },
        top: { fill: '#ffffff', stroke: '#475569' },
        lines: { stroke: '#475569' },
        pips: { fill: '#1e293b' }
    },
    playingCard: {
        'behind.card': { fill: '#f1f5f9', stroke: '#64748b' },
        'outline.card': { fill: '#ffffff', stroke: '#64748b' },
        pips: { fill: '#dc2626' }
    },
    pawn: {
        outline: { fill: '#fde68a', stroke: '#b45309' },
        head: { fill: '#fde68a', stroke: '#b45309' },
        collar: { fill: '#f59e0b', stroke: '#b45309' },
        base: { fill: '#f59e0b', stroke: '#b45309' }
    },
    rook: {
        outline: { fill: '#fde68a', stroke: '#b45309' },
        top: { fill: '#fde68a', stroke: '#b45309' },
        band: { fill: '#f59e0b', stroke: '#b45309' },
        base: { fill: '#f59e0b', stroke: '#b45309' }
    },
    knight: {
        outline: { fill: '#fde68a', stroke: '#b45309' },
        base: { fill: '#f59e0b', stroke: '#b45309' },
        'details.mane': { stroke: '#b45309' },
        'details.eye': { fill: '#78350f' }
    },
    king: {
        outline: { fill: '#fde68a', stroke: '#b45309' },
        crown: { fill: '#f59e0b', stroke: '#b45309' },
        cross: { fill: '#facc15', stroke: '#a16207' },
        base: { fill: '#f59e0b', stroke: '#b45309' }
    },
    football: {
        outline: { fill: '#ffffff', stroke: '#334155' },
        lines: { stroke: '#334155' },
        patches: { fill: '#1e293b' }
    },
    basketball: {
        outline: { fill: '#f97316', stroke: '#9a3412' },
        seams: { stroke: '#7c2d12' }
    },
    tennisBall: {
        outline: { fill: '#bef264', stroke: '#65a30d' },
        seam: { stroke: '#ffffff' },
        shine: { stroke: '#ecfccb' }
    },
    podium: {
        'sides.second': { fill: '#cbd5e1', stroke: '#64748b' },
        'sides.third': { fill: '#f59e0b', stroke: '#b45309' },
        outline: { fill: '#facc15', stroke: '#a16207' },
        'numbers.first': { fill: '#713f12' },
        'numbers.second': { fill: '#334155' },
        'numbers.third': { fill: '#78350f' },
        star: { fill: '#facc15', stroke: '#a16207' }
    },
    dartboard: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        'rings.outer': { fill: '#ffffff', stroke: '#991b1b' },
        'rings.middle': { fill: '#dc2626', stroke: '#991b1b' },
        'rings.inner': { fill: '#ffffff', stroke: '#991b1b' },
        'rings.bull': { fill: '#dc2626', stroke: '#991b1b' },
        'dart.shaft': { fill: '#1d4ed8', stroke: '#1e3a8a' },
        'dart.tip': { fill: '#f59e0b', stroke: '#b45309' },
        'dart.flights': { fill: '#38bdf8', stroke: '#0369a1' }
    },
    billiardBall: {
        outline: { fill: '#1f2937', stroke: '#111827' },
        spot: { fill: '#f8fafc', stroke: '#cbd5e1' },
        number: { fill: '#1f2937', stroke: '#111827' }
    },
    kite: {
        outline: { fill: '#38bdf8', stroke: '#0369a1' },
        spars: { fill: '#1e40af', stroke: '#1e3a8a' },
        'tail.string': { fill: '#2563eb', stroke: '#1e40af' },
        'tail.bows': { fill: '#a855f7', stroke: '#7e22ce' }
    },
    joystick: {
        'stick.shaft': { fill: '#94a3b8', stroke: '#475569' },
        'stick.fire': { fill: '#dc2626', stroke: '#991b1b' },
        outline: { fill: '#334155', stroke: '#1e293b' },
        'knob.stripe': { fill: '#64748b', stroke: '#475569' },
        'knob.ball': { fill: '#dc2626', stroke: '#991b1b' }
    },
    slotMachine: {
        outline: { fill: '#334155', stroke: '#1e293b' },
        'reels.drums': { fill: '#cbd5e1', stroke: '#64748b' },
        'reels.band': { fill: '#f1f5f9', stroke: '#94a3b8' },
        'symbols.sevens': { fill: '#be123c', stroke: '#9f1239' },
        'symbols.tops': { fill: '#a855f7', stroke: '#7e22ce' },
        'symbols.bottoms': { fill: '#f59e0b', stroke: '#b45309' }
    }
};
