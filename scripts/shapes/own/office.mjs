// The Office and communication shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    clipboard: {
        outline: { fill: '#b45309', stroke: '#78350f' },
        paper: { fill: '#ffffff', stroke: '#cbd5e1' },
        clip: { fill: '#94a3b8', stroke: '#475569' },
        'checks.boxes': { stroke: '#64748b' },
        'checks.ticks': { stroke: '#16a34a' },
        'checks.rows': { stroke: '#cbd5e1' }
    },
    folder: {
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        sheet: { fill: '#ffffff', stroke: '#cbd5e1' },
        front: { fill: '#fbbf24', stroke: '#b45309' }
    },
    filingCabinet: {
        outline: { fill: '#64748b', stroke: '#334155' },
        drawers: { fill: '#94a3b8', stroke: '#334155' },
        holders: { fill: '#ffffff', stroke: '#475569' },
        handles: { stroke: '#334155' }
    },
    paperStack: {
        outline: { fill: '#f1f5f9', stroke: '#94a3b8' },
        edges: { stroke: '#cbd5e1' },
        'sheet.page': { fill: '#ffffff', stroke: '#94a3b8' },
        'sheet.text': { stroke: '#cbd5e1' }
    },
    stapler: {
        base: { fill: '#475569', stroke: '#1e293b' },
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        hinge: { fill: '#94a3b8', stroke: '#334155' },
        'details.anvil': { fill: '#cbd5e1' },
        'details.grip': { stroke: '#991b1b' }
    },
    officeDesk: {
        outline: { fill: '#b45309', stroke: '#78350f' },
        'drawers.lines': { stroke: '#78350f' },
        'drawers.pulls': { stroke: '#fcd34d' },
        'monitor.screen': { fill: '#3b82f6', stroke: '#1e293b' },
        'monitor.stand': { stroke: '#334155' }
    },
    deskChair: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        arms: { stroke: '#334155' },
        base: { stroke: '#334155' },
        casters: { fill: '#475569', stroke: '#1e293b' }
    },
    inboxTray: {
        papers: { fill: '#ffffff', stroke: '#94a3b8' },
        posts: { stroke: '#475569' },
        outline: { fill: '#3b82f6', stroke: '#1d4ed8' }
    },
    deskBell: {
        outline: { fill: '#fbbf24', stroke: '#b45309' },
        base: { fill: '#475569', stroke: '#1e293b' },
        plunger: { fill: '#f59e0b', stroke: '#b45309' },
        shine: { stroke: '#fef3c7' }
    },
    wallClock: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        face: { fill: '#ffffff', stroke: '#991b1b' },
        ticks: { stroke: '#334155' },
        'hands.hour': { stroke: '#1e293b' },
        'hands.minute': { stroke: '#1e293b' },
        'hands.hub': { fill: '#dc2626' }
    },
    paperClip: {
        paper: { fill: '#ffffff', stroke: '#94a3b8' },
        lines: { stroke: '#cbd5e1' },
        outline: { fill: '#94a3b8', stroke: '#475569' }
    },
    thumbtack: {
        needle: { fill: '#cbd5e1', stroke: '#64748b' },
        outline: { fill: '#ef4444', stroke: '#991b1b' },
        rim: { fill: '#b91c1c', stroke: '#991b1b' }
    },
    postageStamp: {
        outline: { fill: '#ffffff', stroke: '#94a3b8' },
        frame: { fill: '#fecaca', stroke: '#dc2626' },
        'picture.field': { fill: '#bae6fd', stroke: '#0369a1' },
        'picture.hills': { fill: '#22c55e', stroke: '#15803d' },
        'picture.sun': { fill: '#fbbf24', stroke: '#d97706' }
    },
    wastebasket: {
        outline: { fill: '#64748b', stroke: '#334155' },
        ribs: { stroke: '#94a3b8' },
        lid: { fill: '#475569', stroke: '#1e293b' }
    },
    deskLamp: {
        outline: { fill: '#334155', stroke: '#0f172a' },
        shade: { fill: '#fde68a', stroke: '#b45309' },
        'cord.string': { stroke: '#64748b' },
        'cord.pull': { fill: '#f59e0b' }
    },
    idBadge: {
        outline: { fill: '#e0f2fe', stroke: '#0369a1' },
        photo: { fill: '#0ea5e9', stroke: '#0369a1' },
        lines: { fill: '#7dd3fc', stroke: '#0369a1' }
    }
};
