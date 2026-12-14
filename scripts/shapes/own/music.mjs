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
    }
};
