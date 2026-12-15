// The Food and drink shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    apple: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        leaf: { fill: '#22c55e', stroke: '#15803d' },
        stem: { stroke: '#78350f' }
    },
    pizzaSlice: {
        outline: { fill: '#fcd34d', stroke: '#d97706' },
        crust: { fill: '#d97706', stroke: '#92400e' },
        toppings: { fill: '#dc2626', stroke: '#991b1b' }
    },
    burger: {
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        patty: { fill: '#78350f', stroke: '#451a03' },
        greens: { fill: '#22c55e', stroke: '#15803d' },
        seeds: { stroke: '#fef3c7' }
    },
    cupcake: {
        outline: { fill: '#38bdf8', stroke: '#0369a1' },
        lines: { stroke: '#0369a1' },
        frosting: { fill: '#f9a8d4', stroke: '#db2777' },
        cherry: { fill: '#dc2626', stroke: '#991b1b' }
    },
    iceCream: {
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        waffle: { stroke: '#b45309' },
        scoop: { fill: '#f9a8d4', stroke: '#db2777' },
        sprinkles: { stroke: '#7c3aed' }
    },
    carrot: {
        greens: { fill: '#22c55e', stroke: '#15803d' },
        outline: { fill: '#f97316', stroke: '#c2410c' },
        lines: { stroke: '#c2410c' }
    },
    bread: {
        outline: { fill: '#d97706', stroke: '#92400e' },
        base: { fill: '#b45309', stroke: '#92400e' },
        scores: { fill: '#fde68a', stroke: '#92400e' }
    },
    cheese: {
        outline: { fill: '#facc15', stroke: '#ca8a04' },
        top: { fill: '#fde047', stroke: '#ca8a04' },
        holes: { fill: '#eab308', stroke: '#a16207' }
    },
    bottle: {
        outline: { fill: '#22c55e', stroke: '#15803d' },
        wrapper: { fill: '#fef3c7', stroke: '#b45309' },
        cap: { fill: '#dc2626', stroke: '#991b1b' }
    },
    wineGlass: {
        stem: { fill: '#e0f2fe', stroke: '#64748b' },
        outline: { fill: '#e0f2fe', stroke: '#64748b' },
        wine: { fill: '#be123c', stroke: '#881337' },
        shine: { stroke: '#ffffff' }
    },
    friedEgg: {
        outline: { fill: '#f8fafc', stroke: '#94a3b8' },
        yolk: { fill: '#facc15', stroke: '#d97706' },
        shine: { stroke: '#fef9c3' }
    },
    soupBowl: {
        base: { fill: '#2563eb', stroke: '#1e40af' },
        outline: { fill: '#3b82f6', stroke: '#1d4ed8' },
        soup: { fill: '#f97316', stroke: '#c2410c' },
        steam: { stroke: '#94a3b8' }
    },
    coffeeBeans: {
        outline: { fill: '#92400e', stroke: '#78350f' },
        beans: { fill: '#92400e', stroke: '#78350f' },
        creases: { stroke: '#f59e0b' }
    },
    saladBowl: {
        greens: { fill: '#22c55e', stroke: '#15803d' },
        tomatoes: { fill: '#ef4444', stroke: '#b91c1c' },
        'tomatoes.leaf': { stroke: '#15803d' },
        outline: { fill: '#d97706', stroke: '#92400e' },
        base: { fill: '#b45309', stroke: '#78350f' }
    },
    taco: {
        lettuce: { fill: '#84cc16', stroke: '#4d7c0f' },
        fillings: { fill: '#dc2626', stroke: '#991b1b' },
        outline: { fill: '#fbbf24', stroke: '#b45309' },
        fold: { stroke: '#d97706' },
        spots: { stroke: '#b45309' }
    },
    sushi: {
        outline: { fill: '#f8fafc', stroke: '#94a3b8' },
        fish: { fill: '#fb923c', stroke: '#c2410c' },
        'roll.nori': { fill: '#334155', stroke: '#0f172a' },
        'roll.rice': { fill: '#f8fafc', stroke: '#94a3b8' },
        'details.stripes': { stroke: '#fff7ed' },
        'details.filling': { fill: '#fb923c', stroke: '#c2410c' }
    },
    cakeSlice: {
        outline: { fill: '#fde68a', stroke: '#b45309' },
        top: { fill: '#f9a8d4', stroke: '#db2777' },
        frosting: { fill: '#f472b6', stroke: '#be185d' },
        filling: { fill: '#dc2626', stroke: '#991b1b' },
        'cherry.fruit': { fill: '#dc2626', stroke: '#991b1b' },
        'cherry.stem': { stroke: '#15803d' }
    },
    teapot: {
        spout: { fill: '#14b8a6', stroke: '#0f766e' },
        handle: { stroke: '#0f766e' },
        outline: { fill: '#14b8a6', stroke: '#0f766e' },
        'lid.cap': { fill: '#0d9488', stroke: '#0f766e' },
        'lid.knob': { fill: '#fbbf24', stroke: '#b45309' },
        band: { stroke: '#ccfbf1' }
    },
    chefHat: {
        outline: { fill: '#f8fafc', stroke: '#94a3b8' },
        pleats: { stroke: '#cbd5e1' },
        band: { fill: '#e2e8f0', stroke: '#94a3b8' }
    },
    banana: {
        tip: { fill: '#65a30d', stroke: '#3f6212' },
        outline: { fill: '#facc15', stroke: '#a16207' },
        ridge: { stroke: '#ca8a04' }
    },
    grapes: {
        'stem.leaf': { fill: '#22c55e', stroke: '#15803d' },
        'stem.stalk': { fill: '#78350f', stroke: '#451a03' },
        outline: { fill: '#7c3aed', stroke: '#4c1d95' },
        shine: { fill: '#ddd6fe' }
    },
    donut: {
        outline: { fill: '#d97706', stroke: '#92400e' },
        icing: { fill: '#f472b6', stroke: '#be185d' },
        sprinkles: { fill: '#ffffff' }
    },
    croissant: {
        tips: { fill: '#d97706', stroke: '#92400e' },
        sides: { fill: '#f59e0b', stroke: '#92400e' },
        outline: { fill: '#fbbf24', stroke: '#92400e' }
    },
    strawberry: {
        outline: { fill: '#e11d48', stroke: '#9f1239' },
        leaves: { fill: '#22c55e', stroke: '#15803d' },
        seeds: { fill: '#fde68a' }
    }
};
