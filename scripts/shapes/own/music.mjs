// The Music and media shapes' own colours, which they draw in under colors: own (the default for clip art).
// Each shape maps its part paths (a part's key, then its children's: 'outline.box') to literal colours: fill, stroke,
// and a fill's pattern (dots, stripes, checks or grid) with its patternColor.
export default {
    guitar: {
        'neck.neck': { fill: '#92400e', stroke: '#451a03' },
        'neck.head': { fill: '#78350f', stroke: '#451a03' },
        outline: { fill: '#d97706', stroke: '#92400e' },
        'details.hole': { fill: '#3f2a14', stroke: '#78350f' },
        'details.bridge': { fill: '#78350f', stroke: '#451a03' },
        strings: { stroke: '#e5e7eb' }
    },
    pianoKeys: {
        outline: { fill: '#ffffff', stroke: '#374151' },
        white: { stroke: '#6b7280' },
        black: { fill: '#111827', stroke: '#111827' }
    },
    snareDrum: {
        outline: { fill: '#dc2626', stroke: '#991b1b' },
        rim: { stroke: '#991b1b' },
        lacing: { stroke: '#f3f4f6' },
        sticks: { fill: '#d97706', stroke: '#92400e' },
        'sticks.left.tip': { fill: '#fde68a', stroke: '#b45309' },
        'sticks.right.tip': { fill: '#fde68a', stroke: '#b45309' }
    },
    stageMicrophone: {
        'stand.pole': { stroke: '#6b7280' },
        'stand.base': { fill: '#374151', stroke: '#1f2937' },
        'outline.handle': { fill: '#374151', stroke: '#1f2937' },
        'outline.grille': { fill: '#d1d5db', stroke: '#4b5563' },
        mesh: { stroke: '#6b7280' },
        band: { fill: '#9ca3af', stroke: '#4b5563' }
    },
    musicNotes: {
        outline: { fill: '#7c3aed', stroke: '#4c1d95' },
        stems: { stroke: '#6d28d9' },
        beam: { fill: '#7c3aed', stroke: '#4c1d95' }
    },
    filmReel: {
        strip: { fill: '#b45309', stroke: '#78350f' },
        outline: { fill: '#9ca3af', stroke: '#4b5563' },
        holes: { fill: '#374151', stroke: '#4b5563' },
        hub: { fill: '#1f2937', stroke: '#1f2937' }
    },
    clapperboard: {
        outline: { fill: '#1f2937', stroke: '#111827' },
        'bar.strip': { fill: '#f8fafc', stroke: '#1f2937' },
        'bar.stripes': { fill: '#1f2937', stroke: '#1f2937' },
        'clapper.arm': { fill: '#f8fafc', stroke: '#1f2937' },
        'clapper.stripes': { fill: '#1f2937', stroke: '#1f2937' },
        hinge: { fill: '#9ca3af', stroke: '#4b5563' }
    },
    playButton: {
        outline: { fill: '#ef4444', stroke: '#b91c1c' },
        ring: { stroke: '#fca5a5' },
        triangle: { fill: '#ffffff', stroke: '#fee2e2' }
    },
    vinylRecord: {
        outline: { fill: '#1f2937', stroke: '#111827' },
        grooves: { stroke: '#4b5563' },
        label: { fill: '#dc2626', stroke: '#991b1b' },
        hole: { fill: '#111827', stroke: '#111827' }
    },
    ticketStub: {
        outline: { fill: '#f59e0b', stroke: '#b45309' },
        stub: { fill: '#fbbf24', stroke: '#b45309' },
        perforation: { stroke: '#b45309' },
        star: { fill: '#dc2626', stroke: '#991b1b' }
    },
    speakerCabinet: {
        outline: { fill: '#4b5563', stroke: '#1f2937' },
        'woofer.cone': { fill: '#6b7280', stroke: '#1f2937' },
        'woofer.surround': { stroke: '#9ca3af' },
        tweeter: { fill: '#6b7280', stroke: '#1f2937' },
        caps: { fill: '#1f2937', stroke: '#1f2937' }
    },
    trumpet: {
        'outline.bell': { fill: '#fcab40', stroke: '#b45309' },
        'outline.loops': { fill: '#fcab40', stroke: '#b45309' },
        valves: { fill: '#fcab40', stroke: '#b45309' },
        'details.mouthpiece': { fill: '#ccd6dd', stroke: '#64748b' },
        'details.caps': { fill: '#ccd6dd', stroke: '#64748b' }
    },
    saxophone: {
        'outline.body': { fill: '#fcab40', stroke: '#b45309' },
        'outline.guard': { fill: '#fcab40', stroke: '#b45309' },
        'bell.bell': { fill: '#fdcb58', stroke: '#b45309' },
        'bell.neck': { fill: '#9aaab4', stroke: '#475569' },
        keys: { fill: '#ccd6dd', stroke: '#64748b' }
    },
    violin: {
        'outline.body': { fill: '#f18f26', stroke: '#9a3412' },
        'outline.scroll': { fill: '#f18f26', stroke: '#9a3412' },
        'board.board': { fill: '#292f33', stroke: '#0f172a' },
        'board.chin': { fill: '#292f33', stroke: '#0f172a' },
        'board.bridge': { fill: '#642116', stroke: '#3b0d08' },
        'strings.strings': { fill: '#ccd6dd', stroke: '#94a3b8' },
        'strings.pegs': { fill: '#642116', stroke: '#3b0d08' }
    },
    banjo: {
        neck: { fill: '#292f33', stroke: '#0f172a' },
        'outline.hooks': { fill: '#67757f', stroke: '#334155' },
        'outline.rim': { fill: '#f18f26', stroke: '#9a3412' },
        'outline.head': { fill: '#f5f8fa', stroke: '#94a3b8' },
        'strings.strings': { fill: '#ccd6dd', stroke: '#94a3b8' },
        'strings.tail': { fill: '#292f33', stroke: '#0f172a' },
        'strings.bridge': { fill: '#67757f', stroke: '#334155' },
        'strings.peghead': { fill: '#f18f26', stroke: '#9a3412' },
        'strings.pegs': { fill: '#642116', stroke: '#3b0d08' }
    },
    accordion: {
        'bellows.light': { fill: '#ffe8b6', stroke: '#b45309' },
        'bellows.dark': { fill: '#d99e82', stroke: '#92400e' },
        'outline.right': { fill: '#be1931', stroke: '#7f1d1d' },
        'outline.left': { fill: '#be1931', stroke: '#7f1d1d' },
        'keys.buttons': { fill: '#f5f8fa', stroke: '#e2e8f0' },
        'keys.white': { fill: '#f5f8fa', stroke: '#94a3b8' },
        'keys.black': { fill: '#292f33', stroke: '#0f172a' },
        'keys.slats': { fill: '#a0041e', stroke: '#7f1d1d' }
    }
};
