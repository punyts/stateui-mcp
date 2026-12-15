// The Transport shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.

const GLASS = { fill: '#bae6fd', stroke: '#0369a1' };
const TYRE = { fill: '#334155', stroke: '#1e293b' };
const HUB = { fill: '#cbd5e1', stroke: '#64748b' };

/** Dark tyres with light hubs for the wheels group at `at` with `n` wheels */
const wheels = (at, n, hub = HUB) => ({
    [at]: TYRE,
    ...Object.fromEntries(['A', 'B', 'C', 'D'].slice(0, n).map((letter) => [`${at}.hub${letter}`, hub]))
});

export default {
    car: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        windows: GLASS,
        ...wheels('wheels', 2)
    },
    bus: {
        outline: { fill: '#facc15', stroke: '#a16207' },
        windows: GLASS,
        ...wheels('wheels', 2)
    },
    truck: {
        outline: { fill: '#f97316', stroke: '#c2410c' },
        cab: { fill: '#2563eb', stroke: '#1e40af' },
        window: GLASS,
        ...wheels('wheels', 3)
    },
    bicycle: {
        'wheels.rear': { stroke: '#334155' },
        'wheels.front': { stroke: '#334155' },
        'wheels.hubs': { fill: '#64748b' },
        outline: { stroke: '#16a34a' },
        seat: { stroke: '#1e293b' }
    },
    scooter: {
        outline: { fill: '#14b8a6', stroke: '#0f766e' },
        seat: { fill: '#334155', stroke: '#1e293b' },
        handlebar: { stroke: '#334155' },
        ...wheels('wheels', 2)
    },
    train: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        chimney: { fill: '#334155', stroke: '#1e293b' },
        window: GLASS,
        ...wheels('wheels', 3)
    },
    plane: {
        tail: { fill: '#2563eb', stroke: '#1e40af' },
        outline: { fill: '#f8fafc', stroke: '#64748b' },
        windows: { fill: '#38bdf8', stroke: '#0369a1' },
        wing: { fill: '#3b82f6', stroke: '#1e40af' }
    },
    helicopter: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        window: GLASS,
        rotor: { fill: '#334155', stroke: '#1e293b' }
    },
    ship: {
        funnel: { fill: '#ef4444', stroke: '#b91c1c' },
        cabins: { fill: '#f8fafc', stroke: '#64748b' },
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        windows: GLASS,
        waves: { stroke: '#0ea5e9' }
    },
    sailboat: {
        outline: { fill: '#b45309', stroke: '#78350f' },
        mast: { stroke: '#78350f' },
        sails: { fill: '#f8fafc', stroke: '#64748b' },
        waves: { stroke: '#0ea5e9' }
    },
    hotAirBalloon: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        gores: { stroke: '#facc15' },
        ropes: { stroke: '#78350f' },
        basket: { fill: '#b45309', stroke: '#78350f' }
    },
    spaceRocket: {
        fins: { fill: '#dc2626', stroke: '#991b1b' },
        flame: { fill: '#f97316', stroke: '#c2410c' },
        outline: { fill: '#e2e8f0', stroke: '#475569' },
        window: { fill: '#38bdf8', stroke: '#0369a1' }
    },
    deliveryVan: {
        outline: { fill: '#f8fafc', stroke: '#64748b' },
        windows: GLASS,
        parcel: { fill: '#d97706', stroke: '#92400e' },
        ...wheels('wheels', 2)
    },
    tractor: {
        exhaust: { stroke: '#334155' },
        outline: { fill: '#16a34a', stroke: '#166534' },
        window: GLASS,
        ...wheels('wheels', 2, { fill: '#facc15', stroke: '#a16207' })
    },
    motorbike: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        seat: { fill: '#334155', stroke: '#1e293b' },
        ...wheels('wheels', 2)
    },
    taxi: {
        outline: { fill: '#facc15', stroke: '#a16207' },
        windows: GLASS,
        sign: { fill: '#fef9c3', stroke: '#a16207' },
        checks: { fill: '#1e293b' },
        ...wheels('wheels.set', 2)
    },
    fireEngine: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        ladder: { stroke: '#94a3b8' },
        window: GLASS,
        doors: { fill: '#f87171', stroke: '#991b1b' },
        ...wheels('wheels', 3)
    },
    patrolCar: {
        outline: { fill: '#f8fafc', stroke: '#475569' },
        windows: { fill: '#7dd3fc', stroke: '#0369a1' },
        'lights.left': { fill: '#ef4444', stroke: '#b91c1c' },
        'lights.right': { fill: '#3b82f6', stroke: '#1d4ed8' },
        stripe: { fill: '#2563eb', stroke: '#1e40af' },
        ...wheels('wheels.set', 2)
    },
    forklift: {
        guard: { stroke: '#334155' },
        outline: { fill: '#facc15', stroke: '#a16207' },
        mast: { fill: '#475569', stroke: '#1e293b' },
        forks: { fill: '#64748b', stroke: '#334155' },
        ...wheels('wheels', 2)
    },
    cargoContainer: {
        outline: { fill: '#ea580c', stroke: '#9a3412' },
        ribs: { stroke: '#c2410c' },
        rods: { stroke: '#9a3412' },
        plate: { fill: '#fed7aa', stroke: '#9a3412' },
        corners: { fill: '#7c2d12' }
    },
    subwayCar: {
        outline: { fill: '#e2e8f0', stroke: '#475569' },
        windows: GLASS,
        doors: { fill: '#3b82f6', stroke: '#1d4ed8' },
        ...wheels('wheels', 4),
        rail: { stroke: '#64748b' }
    },
    tram: {
        windows: GLASS,
        outline: { fill: '#16a34a', stroke: '#14532d' },
        ...wheels('wheels', 4)
    },
    kickScooter: {
        outline: { fill: '#64748b', stroke: '#334155' },
        deck: { fill: '#f97316', stroke: '#c2410c' },
        ...wheels('wheels', 2)
    },
    canoe: {
        paddle: { fill: '#b45309', stroke: '#78350f' },
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        band: { fill: '#fde68a', stroke: '#b45309' }
    },
    pickupTruck: {
        outline: { fill: '#2563eb', stroke: '#1e40af' },
        window: GLASS,
        ...wheels('wheels', 2)
    },
    towTruck: {
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        window: GLASS,
        ...wheels('wheels', 2)
    }
};
