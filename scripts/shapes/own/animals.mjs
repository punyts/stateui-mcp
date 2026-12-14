// The Animals shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    dog: {
        outline: { fill: '#b7793f', stroke: '#7c4a1e' },
        ear: { fill: '#7c4a1e', stroke: '#5a3413' },
        face: { fill: '#1f2937', stroke: '#111827' }
    },
    cat: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        ears: { fill: '#ea580c', stroke: '#9a3412' },
        'face.eye': { fill: '#1f2937', stroke: '#111827' },
        'face.nose': { fill: '#ec4899', stroke: '#be185d' },
        'face.whiskers': { stroke: '#9a3412' }
    },
    bird: {
        outline: { fill: '#3b82f6', stroke: '#1d4ed8' },
        wing: { fill: '#2563eb', stroke: '#1e40af' },
        'beak.beak': { fill: '#f59e0b', stroke: '#b45309' },
        'beak.eye': { fill: '#111827', stroke: '#111827' },
        legs: { stroke: '#d97706' }
    },
    fish: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        fins: { fill: '#fb923c', stroke: '#c2410c' },
        'details.gill': { stroke: '#c2410c' },
        'details.eye': { fill: '#ffffff', stroke: '#c2410c' },
        'details.pupil': { fill: '#111827', stroke: '#111827' }
    },
    horse: {
        tail: { fill: '#57290c', stroke: '#3b1a06' },
        outline: { fill: '#b45309', stroke: '#78350f' },
        mane: { fill: '#57290c', stroke: '#3b1a06' },
        'details.eye': { fill: '#111827', stroke: '#111827' },
        'details.hooves': { stroke: '#374151' }
    },
    cow: {
        outline: { fill: '#f9fafb', stroke: '#6b7280' },
        'outline.tuft': { fill: '#1f2937', stroke: '#111827' },
        spots: { fill: '#1f2937', stroke: '#111827' },
        'face.horns': { stroke: '#a8a29e' },
        'face.muzzle': { fill: '#fbcfe8', stroke: '#db2777' },
        'face.eye': { fill: '#111827', stroke: '#111827' },
        'face.nostril': { fill: '#9d174d', stroke: '#9d174d' }
    },
    bee: {
        wings: { fill: '#e0f2fe', stroke: '#38bdf8' },
        outline: { fill: '#facc15', stroke: '#a16207' },
        'outline.sting': { fill: '#1f2937', stroke: '#111827' },
        'outline.head': { fill: '#1f2937', stroke: '#111827' },
        stripes: { fill: '#1f2937', stroke: '#1f2937' },
        'face.eye': { fill: '#ffffff', stroke: '#ffffff' },
        'face.antennae': { stroke: '#1f2937' }
    },
    butterfly: {
        outline: { fill: '#8b5cf6', stroke: '#5b21b6' },
        'outline.lowerRight': { fill: '#a78bfa', stroke: '#5b21b6' },
        'outline.lowerLeft': { fill: '#a78bfa', stroke: '#5b21b6' },
        body: { fill: '#374151', stroke: '#1f2937' },
        spots: { fill: '#fde047', stroke: '#ca8a04' }
    },
    pawPrint: {
        outline: { fill: '#b7793f', stroke: '#7c4a1e' },
        toes: { fill: '#b7793f', stroke: '#7c4a1e' }
    },
    turtle: {
        limbs: { fill: '#84cc16', stroke: '#4d7c0f' },
        outline: { fill: '#16a34a', stroke: '#14532d' },
        rim: { fill: '#a16207', stroke: '#713f12' },
        'pattern.plates': { stroke: '#14532d' },
        'pattern.eye': { fill: '#111827', stroke: '#111827' }
    }
};
