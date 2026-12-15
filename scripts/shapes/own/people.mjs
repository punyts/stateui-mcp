// The People and gestures shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.

// Skin tones, warm mid tones from light to deep, each with a darker outline of its hue.
const skinA = { fill: '#f5c9a0', stroke: '#b9805a' };
const skinB = { fill: '#e0a774', stroke: '#9c6338' };
const skinC = { fill: '#c68642', stroke: '#87562a' };
const skinD = { fill: '#a0663a', stroke: '#6b4024' };
const skinE = { fill: '#7a4a2a', stroke: '#4a2b17' };

export default {
    personStanding: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        head: skinC
    },
    personSitting: {
        chair: { fill: '#a16207', stroke: '#713f12' },
        outline: { fill: '#16a34a', stroke: '#14532d' },
        head: skinA
    },
    personWalking: {
        back: { fill: '#c2410c', stroke: '#9a3412' },
        outline: { fill: '#f97316', stroke: '#9a3412' },
        head: skinD
    },
    personPresenting: {
        'board.legs': { stroke: '#713f12' },
        'board.panel': { fill: '#ffffff', stroke: '#64748b' },
        outline: { fill: '#7c3aed', stroke: '#4c1d95' },
        head: skinB
    },
    personWaving: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        head: skinE,
        wave: { stroke: '#64748b' }
    },
    teamOfThree: {
        'back.left': { fill: '#0d9488', stroke: '#115e59' },
        'back.right': { fill: '#7c3aed', stroke: '#4c1d95' },
        'back.headL': skinA,
        'back.headR': skinD,
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        head: skinB
    },
    familyGroup: {
        'outline.torsoA': { fill: '#db2777', stroke: '#9d174d' },
        'outline.torsoB': { fill: '#0d9488', stroke: '#115e59' },
        'heads.a': skinB,
        'heads.b': skinC,
        'child.torso': { fill: '#f59e0b', stroke: '#b45309' },
        'child.head': skinB
    },
    handWave: {
        back: skinC,
        outline: skinB,
        motion: { fill: '#3b82f6', stroke: '#3b82f6' }
    },
    handPoint: {
        outline: skinC
    },
    thumbsUp: {
        outline: skinA,
        folds: { fill: '#d99a6c', stroke: '#d99a6c' }
    },
    handshake: {
        under: skinD,
        outline: skinB,
        knuckles: { fill: skinD.stroke, stroke: skinD.stroke },
        grip: skinD
    },
    personSpeaking: {
        outline: { fill: '#0d9488', stroke: '#115e59' },
        head: skinC,
        bubble: { fill: '#ffffff', stroke: '#64748b' }
    },
    personAtDesk: {
        desk: { fill: '#b45309', stroke: '#78350f' },
        outline: { fill: '#ea580c', stroke: '#9a3412' },
        head: skinE
    },
    personWithIdea: {
        outline: skinA,
        'bulb.glass': { fill: '#fde047', stroke: '#a16207' },
        'bulb.filament': { fill: '#a16207', stroke: '#a16207' },
        'bulb.cap': { fill: '#94a3b8', stroke: '#475569' },
        rays: { stroke: '#f59e0b' }
    },
    personInWheelchair: {
        'chair.wheel': { fill: '#374151', stroke: '#111827' },
        'chair.frame': { fill: '#6b7280', stroke: '#374151' },
        outline: { fill: '#0d9488', stroke: '#134e4a' },
        head: skinB
    },
    personWithCane: {
        outline: { fill: '#64748b', stroke: '#334155' },
        head: skinA,
        cane: { fill: '#92400e', stroke: '#78350f' }
    },
    personShopping: {
        outline: { fill: '#db2777', stroke: '#831843' },
        head: skinD,
        'bags.left': { fill: '#facc15', stroke: '#a16207' },
        'bags.right': { fill: '#38bdf8', stroke: '#0369a1' },
        'bags.handles': { fill: '#78716c', stroke: '#44403c' }
    },
    personReading: {
        outline: { fill: '#7c3aed', stroke: '#4c1d95' },
        head: skinC,
        'book.pages': { fill: '#f9fafb', stroke: '#6b7280' },
        'book.spine': { stroke: '#6b7280' }
    },
    baby: {
        outline: { fill: '#fda4af', stroke: '#be123c' },
        head: skinA,
        nappy: { fill: '#f9fafb', stroke: '#9ca3af' }
    }
};
