// The Animals shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    dog: {
        outline: { fill: '#b7793f', stroke: '#7c4a1e' },
        'face.eye': { fill: '#1f2937', stroke: '#111827' }
    },
    cat: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        'face.eye': { fill: '#1f2937', stroke: '#111827' }
    },
    bird: {
        outline: { fill: '#3b82f6', stroke: '#1d4ed8' },
        'beak.eye': { fill: '#ffffff', stroke: '#1d4ed8' }
    },
    fish: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        'details.eye': { fill: '#111827', stroke: '#111827' }
    },
    horse: {
        outline: { fill: '#b45309', stroke: '#78350f' },
        'details.eye': { fill: '#111827', stroke: '#111827' }
    },
    cow: {
        horn: { fill: '#e7e5e4', stroke: '#a8a29e' },
        outline: { fill: '#f9fafb', stroke: '#6b7280' },
        'spots.head': { fill: '#1f2937', stroke: '#111827' },
        'spots.spots': { fill: '#1f2937', stroke: '#111827' },
        'spots.tail': { fill: '#1f2937', stroke: '#111827' },
        'face.eye': { fill: '#f9fafb', stroke: '#f9fafb' }
    },
    bee: {
        wings: { fill: '#e0f2fe', stroke: '#38bdf8' },
        outline: { fill: '#facc15', stroke: '#a16207' },
        stripes: { fill: '#1f2937', stroke: '#111827' }
    },
    butterfly: {
        outline: { fill: '#8b5cf6', stroke: '#5b21b6' },
        spots: { fill: '#fde047', stroke: '#ca8a04' }
    },
    pawPrint: {
        outline: { fill: '#b7793f', stroke: '#7c4a1e' },
        toes: { fill: '#b7793f', stroke: '#7c4a1e' }
    },
    turtle: {
        limbs: { fill: '#84cc16', stroke: '#4d7c0f' },
        outline: { fill: '#15803d', stroke: '#14532d' },
        'pattern.plates': { fill: '#22c55e', stroke: '#14532d' },
        'pattern.eye': { fill: '#111827', stroke: '#111827' }
    }
};
