// The tone layers of shapes' parts (docs/design/shape-colour-slots.md), by notation and shape, where a part's default
// (kit.mjs `layerOf`: 1 for the outline and the body parts, 2 for the rest) is not what the shape is made of. Layer 1 is
// the body, 2 its other parts and 3 its details, which a tritone scheme gives a third colour.

export const SHAPE_LAYERS = {
    flowchart: { predefinedProcess: { left: 1, right: 1 } },
    bpmn: Object.fromEntries(['intermediateMessageEvent', 'intermediateTimerEvent', 'intermediateSignalEvent', 'intermediateEscalationEvent'].map((name) => [name, { inner: 1 }])),
    uml: {
        class: { attributes: 1, operations: 1 },
        interface: { attributes: 1, operations: 1 },
        enumeration: { attributes: 1, operations: 1 },
        abstractClass: { attributes: 1, operations: 1 },
        node: { top: 2, side: 3 }
    },
    c4: { webApp: { dots: 3 } },
    er: { table: { rowa: 1, rowb: 1, rowc: 1 }, view: { rowa: 1, rowb: 1, rowc: 1 } },
    network: { server: { led: 3 }, printer: { tray: 3 }, virtualMachine: { mark: 3 }, users: { back: 2, head: 1 } },
    floorplan: {
        stairs: { arrow: 3 },
        sofa: { back: 2, seats: 3 },
        bed: { sheet: 3 },
        singleBed: { sheet: 3 },
        sink: { tap: 3 },
        bath: { drain: 3 },
        shower: { drain: 3 }
    },
    electrical: {
        polarCapacitor: { minus: 3, plus: 3 },
        led: { rays: 3 },
        npn: { arrow: 3 },
        pnp: { arrow: 3 }
    },
    electronics: {
        nmos: { arrow: 3 },
        pmos: { arrow: 3 },
        jfet: { arrow: 3 },
        opAmp: { minus: 3, plus: 3 },
        comparator: { minus: 3, plus: 3 },
        photodiode: { light: 3 },
        phototransistor: { arrow: 3, light: 3 },
        thermistor: { letter: 3 },
        varistor: { letter: 3 },
        integratedCircuit: { notch: 1, first: 3 }
    },
    logic: { flipFlop: { clock: 3 } },
    pid: { controlValve: { actuator: 3 }, mixer: { motor: 3 } },
    mechanical: {
        spurGear: { axis: 3 },
        gearPair: { pitch: 3 },
        bevelGear: { shafts: 3 },
        wormGear: { helix: 3 },
        ballBearing: { inner: 1, axis: 3 },
        rollerBearing: { shaft: 3 },
        pulley: { groove: 1, axis: 3 },
        beltDrive: { driven: 1, belt: 3 },
        sprocket: { chain: 3 },
        cam: { guide: 3, hub: 3 },
        pistonCrank: { cylinder: 1, pins: 3 },
        coupling: { shafts: 3, other: 1 },
        clutch: { shafts: 3 },
        brake: { hub: 3 },
        hexBolt: { shank: 1 },
        hexNut: { thread: 3 },
        screw: { shank: 1, slot: 3 },
        rivet: { shank: 1 },
        lever: { ground: 3 },
        weldSymbol: { fillet: 3 },
        datumFeature: { stem: 1 }
    },
    fluidpower: {
        ...Object.fromEntries(['hydraulicPump', 'hydraulicMotor', 'compressor', 'airMotor'].map((name) => [name, { shaft: 3 }])),
        variablePump: { arrow: 3, shaft: 3 },
        variableMotor: { arrow: 3, shaft: 3 },
        singleCylinder: { spring: 3 },
        ...Object.fromEntries(['valve22', 'valve32', 'valve42'].map((name) => [name, { divb: 1 }])),
        valve43: { divb: 1, divc: 1, cellb: 3 },
        reliefValve: { spring: 3, pilot: 3 },
        flowControl: { arrow: 3 }
    },
    lean: { truck: { wheels: 3 } }
};
