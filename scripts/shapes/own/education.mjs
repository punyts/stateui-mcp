// The Education and school shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    graduationCap: {
        outline: { fill: '#1e3a8a', stroke: '#172554' },
        board: { fill: '#1e40af', stroke: '#172554' },
        'tassel.cord': { stroke: '#f59e0b' },
        'tassel.end': { fill: '#fbbf24', stroke: '#b45309' },
        'tassel.button': { fill: '#f59e0b' }
    },
    diploma: {
        outline: { fill: '#fef3c7', stroke: '#d97706' },
        rolls: { fill: '#fde68a', stroke: '#d97706' },
        lines: { stroke: '#d6b67a' },
        'seal.ribbons': { fill: '#dc2626', stroke: '#991b1b' },
        'seal.disc': { fill: '#f59e0b', stroke: '#b45309' }
    },
    chalkboard: {
        outline: { fill: '#a16207', stroke: '#713f12' },
        board: { fill: '#166534', stroke: '#14532d' },
        tray: { fill: '#854d0e', stroke: '#713f12' },
        'chalk.stick': { fill: '#ffffff' },
        'chalk.eraser': { fill: '#475569', stroke: '#1e293b' }
    },
    openBook: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        leftPage: { fill: '#ffffff', stroke: '#94a3b8' },
        rightPage: { fill: '#f8fafc', stroke: '#94a3b8' },
        spine: { stroke: '#94a3b8' }
    },
    backpack: {
        handle: { stroke: '#991b1b' },
        outline: { fill: '#ef4444', stroke: '#991b1b' },
        flap: { fill: '#dc2626', stroke: '#991b1b' },
        'pocket.pouch': { fill: '#3b82f6', stroke: '#1e40af' },
        'pocket.zip': { stroke: '#1e40af' },
        'pocket.pull': { fill: '#fbbf24' }
    },
    rulerSetSquare: {
        'outline.outer': { fill: '#38bdf8', stroke: '#0369a1' },
        'outline.inner': { fill: '#ffffff', stroke: '#0369a1' },
        ruler: { fill: '#fcd34d', stroke: '#b45309' },
        ticks: { stroke: '#92400e' }
    },
    globeStand: {
        outline: { fill: '#3b82f6', stroke: '#1e40af' },
        grid: { stroke: '#bfdbfe' },
        'mount.arc': { stroke: '#a16207' },
        'mount.stem': { fill: '#a16207', stroke: '#713f12' },
        'mount.base': { fill: '#854d0e', stroke: '#713f12' }
    },
    schoolBus: {
        outline: { fill: '#facc15', stroke: '#a16207' },
        windows: { fill: '#bae6fd', stroke: '#0369a1' },
        stripes: { stroke: '#1e293b' },
        'wheels.rear': { fill: '#334155', stroke: '#0f172a' },
        'wheels.front': { fill: '#334155', stroke: '#0f172a' },
        'wheels.rearHub': { fill: '#cbd5e1' },
        'wheels.frontHub': { fill: '#cbd5e1' }
    },
    appleOnBooks: {
        'outline.bottom': { fill: '#2563eb', stroke: '#1e3a8a' },
        'outline.middle': { fill: '#16a34a', stroke: '#14532d' },
        'outline.top': { fill: '#f59e0b', stroke: '#b45309' },
        pages: { stroke: '#ffffff' },
        apple: { fill: '#dc2626', stroke: '#991b1b' },
        'leaf.stem': { stroke: '#78350f' },
        'leaf.blade': { fill: '#22c55e', stroke: '#15803d' }
    },
    pencilCup: {
        pencils: { fill: '#facc15', stroke: '#a16207' },
        'pencils.left.point': { fill: '#fde6c4', stroke: '#a16207' },
        'pencils.middle.point': { fill: '#fde6c4', stroke: '#a16207' },
        'pencils.right.point': { fill: '#fde6c4', stroke: '#a16207' },
        'pencils.left.lead': { fill: '#334155' },
        'pencils.middle.lead': { fill: '#334155' },
        'pencils.right.lead': { fill: '#334155' },
        'pencils.left.shaft': { fill: '#ef4444', stroke: '#991b1b' },
        'pencils.right.shaft': { fill: '#3b82f6', stroke: '#1e40af' },
        outline: { fill: '#14b8a6', stroke: '#0f766e' },
        rim: { fill: '#2dd4bf', stroke: '#0f766e' }
    }
};
