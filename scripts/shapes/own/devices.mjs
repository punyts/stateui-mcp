// The Devices shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    laptop: {
        outline: { fill: '#64748b', stroke: '#334155' },
        screen: { fill: '#1e3a8a', stroke: '#3b82f6' },
        base: { fill: '#94a3b8', stroke: '#475569' }
    },
    phone: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        screen: { fill: '#1e3a8a', stroke: '#3b82f6' },
        details: { stroke: '#94a3b8' }
    },
    tablet: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        screen: { fill: '#1e3a8a', stroke: '#3b82f6' },
        camera: { fill: '#94a3b8' }
    },
    monitor: {
        stand: { fill: '#94a3b8', stroke: '#475569' },
        outline: { fill: '#475569', stroke: '#1e293b' },
        screen: { fill: '#1e3a8a', stroke: '#3b82f6' }
    },
    smartwatch: {
        strap: { fill: '#2563eb', stroke: '#1e40af' },
        crown: { fill: '#94a3b8', stroke: '#475569' },
        outline: { fill: '#475569', stroke: '#1e293b' },
        screen: { fill: '#1e3a8a', stroke: '#3b82f6' }
    },
    gameController: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        dpad: { fill: '#1e293b', stroke: '#0f172a' },
        'buttons.top': { fill: '#facc15', stroke: '#a16207' },
        'buttons.right': { fill: '#ef4444', stroke: '#b91c1c' },
        'buttons.bottom': { fill: '#22c55e', stroke: '#15803d' },
        'buttons.left': { fill: '#3b82f6', stroke: '#1d4ed8' },
        sticks: { stroke: '#94a3b8' }
    },
    desktopPrinter: {
        paper: { fill: '#ffffff', stroke: '#94a3b8' },
        outline: { fill: '#94a3b8', stroke: '#475569' },
        tray: { fill: '#64748b', stroke: '#334155' },
        controls: { stroke: '#2563eb' }
    },
    speaker: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        drivers: { fill: '#1e293b', stroke: '#0f172a' },
        cones: { fill: '#64748b', stroke: '#334155' }
    },
    wifiRouter: {
        antennas: { stroke: '#334155' },
        outline: { fill: '#e2e8f0', stroke: '#64748b' },
        waves: { stroke: '#3b82f6' },
        lights: { fill: '#22c55e' }
    },
    drone: {
        arms: { stroke: '#475569' },
        rotors: { fill: '#e2e8f0', stroke: '#64748b' },
        hubs: { fill: '#334155' },
        outline: { fill: '#f97316', stroke: '#c2410c' },
        lens: { fill: '#1e3a8a', stroke: '#1e293b' }
    },
    desktopTower: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        bays: { fill: '#334155', stroke: '#1e293b' },
        button: { fill: '#3b82f6', stroke: '#1d4ed8' },
        vents: { stroke: '#1e293b' }
    },
    keyboard: {
        outline: { fill: '#94a3b8', stroke: '#475569' },
        keys: { fill: '#f1f5f9', stroke: '#64748b' },
        spacebar: { fill: '#f1f5f9', stroke: '#64748b' }
    },
    computerMouse: {
        cable: { stroke: '#475569' },
        outline: { fill: '#e2e8f0', stroke: '#64748b' },
        buttons: { stroke: '#64748b' },
        wheel: { fill: '#475569', stroke: '#334155' }
    },
    rackServer: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        ears: { fill: '#94a3b8', stroke: '#475569' },
        bays: { fill: '#334155', stroke: '#1e293b' },
        vents: { stroke: '#1e293b' },
        'lights.a': { fill: '#22c55e' },
        'lights.b': { fill: '#3b82f6' },
        'lights.screws': { stroke: '#334155' }
    },
    vrHeadset: {
        strap: { stroke: '#334155' },
        outline: { fill: '#e2e8f0', stroke: '#64748b' },
        visor: { fill: '#1e3a8a', stroke: '#1e293b' },
        sensors: { fill: '#60a5fa' }
    },
    smartSpeaker: {
        outline: { fill: '#475569', stroke: '#1e293b' },
        top: { fill: '#334155', stroke: '#1e293b' },
        ring: { stroke: '#38bdf8' },
        fabric: { fill: '#334155' }
    },
    television: {
        stand: { stroke: '#475569' },
        outline: { fill: '#334155', stroke: '#1e293b' },
        screen: { fill: '#1e3a8a', stroke: '#3b82f6' },
        light: { fill: '#ef4444' }
    },
    floppyDisk: {
        outline: { fill: '#2563eb', stroke: '#1e3a8a' },
        shutter: { fill: '#cbd5e1', stroke: '#475569' },
        label: { fill: '#ffffff', stroke: '#94a3b8' }
    },
    keypadPhone: {
        outline: { fill: '#334155', stroke: '#1e293b' },
        'screen.screen': { fill: '#a3e635', stroke: '#1e293b' },
        'screen.speaker': { fill: '#64748b', stroke: '#1e293b' },
        keys: { fill: '#e2e8f0', stroke: '#64748b' }
    },
    portableRadio: {
        outline: { fill: '#b91c1c', stroke: '#7f1d1d' },
        'dial.tuner': { fill: '#fef3c7', stroke: '#7f1d1d' },
        'dial.needle': { fill: '#1e293b', stroke: '#0f172a' },
        'dial.dial': { fill: '#e2e8f0', stroke: '#475569' },
        grille: { fill: '#1e293b', stroke: '#0f172a' }
    },
    videoCamera: {
        outline: { fill: '#31373d', stroke: '#0f172a' },
        lens: { fill: '#66757f', stroke: '#1e293b' },
        grip: { fill: '#66757f', stroke: '#1e293b' }
    },
    electricPlug: {
        prongs: { fill: '#9aaab4', stroke: '#475569' },
        outline: { fill: '#31373d', stroke: '#0f172a' }
    },
    battery: {
        'outline.base': { fill: '#5c913b', stroke: '#365314' },
        'outline.body': { fill: '#77b255', stroke: '#365314' },
        'cap.top': { fill: '#5c913b', stroke: '#365314' },
        'cap.rim': { fill: '#ccd6dd', stroke: '#64748b' },
        'cap.terminal': { fill: '#99aab5', stroke: '#475569' },
        'cap.cap': { fill: '#ccd6dd', stroke: '#64748b' },
        signs: { fill: '#ffffff', stroke: '#e2e8f0' }
    }
};
