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
    }
};
