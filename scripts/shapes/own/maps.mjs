// The Maps and geography shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    globe: {
        outline: { fill: '#3b82f6', stroke: '#1e40af' },
        land: { fill: '#22c55e', stroke: '#15803d' },
        grid: { stroke: '#bfdbfe' },
        'stand.arc': { stroke: '#d97706' },
        'stand.stem': { fill: '#f59e0b', stroke: '#b45309' },
        'stand.base': { fill: '#d97706', stroke: '#92400e' }
    },
    foldedMap: {
        outline: { fill: '#bbf7d0', stroke: '#15803d' },
        panel: { fill: '#86efac', stroke: '#15803d' },
        route: { stroke: '#2563eb' },
        'marks.start': { fill: '#2563eb' },
        'marks.cross': { stroke: '#dc2626' }
    },
    compassRose: {
        outline: { fill: '#fef3c7', stroke: '#b45309' },
        minor: { fill: '#fbbf24', stroke: '#b45309' },
        star: { fill: '#f59e0b', stroke: '#92400e' },
        'north.point': { fill: '#dc2626' },
        'north.letters': { fill: '#92400e' }
    },
    routeStops: {
        route: { stroke: '#2563eb' },
        outline: { fill: '#ffffff', stroke: '#dc2626' },
        centres: { fill: '#dc2626' }
    },
    flagPole: {
        'pole.staff': { fill: '#94a3b8', stroke: '#475569' },
        'pole.base': { fill: '#64748b', stroke: '#334155' },
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        finial: { fill: '#fbbf24', stroke: '#b45309' }
    },
    signpost: {
        outline: { fill: '#a16207', stroke: '#713f12' },
        boards: { fill: '#f59e0b', stroke: '#b45309' },
        'boards.left': { fill: '#fbbf24', stroke: '#b45309' },
        ground: { fill: '#22c55e', stroke: '#15803d' }
    },
    regionBlob: {
        outline: { fill: '#4ade80', stroke: '#15803d' },
        lake: { fill: '#60a5fa', stroke: '#1d4ed8' },
        waves: { stroke: '#3b82f6' }
    },
    locationCluster: {
        ground: { fill: '#bbf7d0', stroke: '#16a34a' },
        others: { fill: '#3b82f6', stroke: '#1e40af' },
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        holes: { fill: '#ffffff', stroke: '#1e40af' },
        'holes.e': { fill: '#ffffff', stroke: '#991b1b' }
    },
    contourMap: {
        outline: { fill: '#dcfce7', stroke: '#15803d', pattern: 'grid', patternColor: '#bbf7d0' },
        contours: { stroke: '#a16207' },
        peak: { fill: '#92400e' }
    },
    mapLegend: {
        outline: { fill: '#ffffff', stroke: '#64748b' },
        area: { fill: '#4ade80', stroke: '#15803d' },
        'marks.route': { stroke: '#2563eb' },
        'marks.place': { fill: '#dc2626', stroke: '#991b1b' }
    },
    treasureMap: {
        outline: { fill: '#d6a35c', stroke: '#7c4a1e' },
        sheet: { fill: '#fdf0d0', stroke: '#a16207' },
        'marks.star': { fill: '#78350f', stroke: '#78350f' },
        'marks.route': { fill: '#78350f', stroke: '#78350f' },
        'marks.cross': { fill: '#dc2626', stroke: '#991b1b' }
    },
    binoculars: {
        outline: { fill: '#334155', stroke: '#0f172a' },
        lenses: { fill: '#38bdf8', stroke: '#0369a1' },
        eyepieces: { fill: '#64748b', stroke: '#1e293b' }
    },
    magneticCompass: {
        outline: { fill: '#f4900c', stroke: '#b45309' },
        'face.disc': { fill: '#f5f8fa', stroke: '#b45309' },
        'face.ticks': { fill: '#64748b', stroke: '#475569' },
        'needle.needle': { fill: '#e2e8f0', stroke: '#334155' },
        'needle.north': { fill: '#dc2626' }
    },
    anchor: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        stock: { fill: '#64748b', stroke: '#1e293b' }
    },
    footprints: {
        outline: { fill: '#7c4a1e', stroke: '#4a2a10' },
        toes: { fill: '#9a5b2a', stroke: '#4a2a10' }
    }
};
