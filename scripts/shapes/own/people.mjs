// The People and gestures shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.

// Skin tones, warm mid tones from light to deep, each with a darker outline of its hue.
const skinA = { fill: '#f5c9a0', stroke: '#b9805a' };
const skinB = { fill: '#e0a774', stroke: '#9c6338' };
const skinC = { fill: '#c68642', stroke: '#87562a' };
const skinD = { fill: '#a0663a', stroke: '#6b4024' };
const skinE = { fill: '#7a4a2a', stroke: '#4a2b17' };
/** A skin tone for flesh drawn as outlined strokes: its outline pass, then its fill pass */
const skinEdge = (skin) => ({ fill: skin.stroke, stroke: skin.stroke });
const skinCore = (skin) => ({ fill: skin.fill, stroke: skin.fill });

export default {
    personStanding: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        'limbs.armL': { fill: '#2563eb', stroke: '#1e3a8a' },
        'limbs.armR': { fill: '#2563eb', stroke: '#1e3a8a' },
        'limbs.legL': { fill: '#334155', stroke: '#1e293b' },
        'limbs.legR': { fill: '#334155', stroke: '#1e293b' },
        head: skinC
    },
    personSitting: {
        chair: { fill: '#a16207', stroke: '#713f12' },
        'chair.legs': { stroke: '#713f12' },
        outline: { fill: '#475569', stroke: '#1e293b' },
        'outline.foot': { fill: '#1e293b', stroke: '#0f172a' },
        'outline.torso': { fill: '#16a34a', stroke: '#14532d' },
        'outline.arm.edge': { stroke: '#14532d' },
        'outline.arm.core': { stroke: '#16a34a' },
        seat: { fill: '#a16207', stroke: '#713f12' },
        head: skinA
    },
    personWalking: {
        'back.leg.edge': { stroke: '#1e293b' },
        'back.leg.core': { stroke: '#334155' },
        'back.arm.edge': { stroke: '#9a3412' },
        'back.arm.core': { stroke: '#c2410c' },
        'outline.edge': { stroke: '#9a3412' },
        'outline.core': { stroke: '#f97316' },
        'front.leg.edge': { stroke: '#1e293b' },
        'front.leg.core': { stroke: '#475569' },
        'front.arm.edge': { stroke: '#9a3412' },
        'front.arm.core': { stroke: '#f97316' },
        head: skinD,
        ground: { stroke: '#94a3b8' }
    },
    personPresenting: {
        'board.legs': { stroke: '#713f12' },
        'board.panel': { fill: '#ffffff', stroke: '#64748b' },
        outline: { fill: '#7c3aed', stroke: '#4c1d95' },
        'limbs.armL': { fill: '#7c3aed', stroke: '#4c1d95' },
        'limbs.armR': { fill: '#7c3aed', stroke: '#4c1d95' },
        'limbs.legL': { fill: '#1e293b', stroke: '#0f172a' },
        'limbs.legR': { fill: '#1e293b', stroke: '#0f172a' },
        head: skinB
    },
    personWaving: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        'limbs.armL': { fill: '#dc2626', stroke: '#991b1b' },
        'limbs.armR': { fill: '#dc2626', stroke: '#991b1b' },
        'limbs.legL': { fill: '#1d4ed8', stroke: '#1e3a8a' },
        'limbs.legR': { fill: '#1d4ed8', stroke: '#1e3a8a' },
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
        'outline.limbsA': { fill: '#0d9488', stroke: '#115e59' },
        'outline.limbsA.legL': { fill: '#334155', stroke: '#1e293b' },
        'outline.limbsA.legR': { fill: '#334155', stroke: '#1e293b' },
        'outline.torsoA': { fill: '#0d9488', stroke: '#115e59' },
        'outline.limbsB': { fill: '#db2777', stroke: '#9d174d' },
        'outline.limbsB.legL': { fill: '#1d4ed8', stroke: '#1e3a8a' },
        'outline.limbsB.legR': { fill: '#1d4ed8', stroke: '#1e3a8a' },
        'outline.torsoB': { fill: '#db2777', stroke: '#9d174d' },
        'heads.a': skinC,
        'heads.b': skinB,
        child: { fill: '#f59e0b', stroke: '#b45309' },
        'child.limbs.legL': { fill: '#16a34a', stroke: '#14532d' },
        'child.limbs.legR': { fill: '#16a34a', stroke: '#14532d' },
        'child.head': skinB
    },
    handWave: {
        'outline.edge': skinEdge(skinB),
        'outline.core': skinCore(skinB),
        creases: { stroke: skinB.stroke },
        cuff: { fill: '#2563eb', stroke: '#1e3a8a' },
        motion: { stroke: '#64748b' }
    },
    handPoint: {
        'outline.hand.edge': skinEdge(skinC),
        'outline.hand.core': skinCore(skinC),
        'outline.thumb.edge': skinEdge(skinC),
        'outline.thumb.core': skinCore(skinC),
        folds: { stroke: skinC.stroke },
        cuff: { fill: '#dc2626', stroke: '#991b1b' }
    },
    thumbsUp: {
        'outline.edge': skinEdge(skinA),
        'outline.core': skinCore(skinA),
        folds: { stroke: skinA.stroke },
        cuff: { fill: '#16a34a', stroke: '#14532d' }
    },
    handshake: {
        'under.edge': skinEdge(skinD),
        'under.core': skinCore(skinD),
        'outline.edge': skinEdge(skinB),
        'outline.core': skinCore(skinB),
        fingers: { stroke: skinB.stroke },
        'grip.edge': skinEdge(skinD),
        'grip.core': skinCore(skinD),
        'sleeves.left': { fill: '#2563eb', stroke: '#1e3a8a' },
        'sleeves.right': { fill: '#475569', stroke: '#1e293b' }
    },
    personSpeaking: {
        outline: { fill: '#0d9488', stroke: '#115e59' },
        head: skinC,
        bubble: { fill: '#ffffff', stroke: '#64748b' }
    },
    personAtDesk: {
        chair: { fill: '#475569', stroke: '#1e293b' },
        'chair.legs': { stroke: '#1e293b' },
        outline: { fill: '#334155', stroke: '#1e293b' },
        'outline.torso': { fill: '#ea580c', stroke: '#9a3412' },
        'outline.arm.edge': { stroke: '#9a3412' },
        'outline.arm.core': { stroke: '#ea580c' },
        'desk.top': { fill: '#b45309', stroke: '#78350f' },
        'desk.legs': { stroke: '#78350f' },
        laptop: { fill: '#94a3b8', stroke: '#475569' },
        head: skinE
    },
    personWithIdea: {
        outline: { fill: '#7c3aed', stroke: '#4c1d95' },
        head: skinA,
        'bulb.glass': { fill: '#fde047', stroke: '#a16207' },
        'bulb.cap': { fill: '#94a3b8', stroke: '#475569' },
        rays: { stroke: '#f59e0b' }
    }
};
