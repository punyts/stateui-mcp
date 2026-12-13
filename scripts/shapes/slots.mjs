// The diagram slot of every shape (docs/design/shape-colour-slots.md), by notation: the slot most of its shapes take,
// and the shapes that take another. `meaning` lists the shapes whose tones carry a meaning their notation's standard
// gives (a safety sign's colour, a taken seat, a SWOT quadrant), which no scheme overrides.

const lines = (names) => Object.fromEntries(names.map((name) => [name, 'line']));
const each = (slot, names) => Object.fromEntries(names.map((name) => [name, slot]));

export const SHAPE_SLOTS = {
    flowchart: {
        default: 'step',
        shapes: {
            decision: 'decision',
            terminator: 'event',
            connector: 'event',
            offPage: 'event',
            predefinedProcess: 'system',
            annotation: 'note',
            ...each('data', ['data', 'document', 'multipleDocuments', 'manualInput', 'display', 'storedData', 'database'])
        }
    },
    bpmn: {
        default: 'step',
        shapes: {
            ...each('event', ['startEvent', 'startMessageEvent', 'startTimerEvent', 'startSignalEvent', 'intermediateEvent', 'intermediateMessageEvent', 'intermediateTimerEvent', 'intermediateSignalEvent', 'intermediateEscalationEvent', 'endEvent', 'endMessageEvent', 'endErrorEvent', 'endSignalEvent', 'endEscalationEvent', 'endTerminateEvent']),
            ...each('decision', ['exclusiveGateway', 'parallelGateway', 'inclusiveGateway', 'eventGateway', 'complexGateway', 'gateway']),
            ...each('data', ['dataObject', 'dataStore']),
            ...each('group', ['pool', 'lane', 'group']),
            annotation: 'note'
        }
    },
    uml: {
        default: 'data',
        shapes: {
            actor: 'actor',
            lifeline: 'actor',
            ...each('step', ['useCase', 'state', 'activity', 'activation']),
            ...each('group', ['systemBoundary', 'package']),
            ...each('system', ['component', 'node', 'artifact']),
            ...each('event', ['initial', 'final', 'flowFinal', 'forkJoin', 'signalSend', 'signalReceive']),
            choice: 'decision',
            note: 'note'
        }
    },
    c4: { default: 'system', shapes: { person: 'actor', externalPerson: 'actor', database: 'data', queue: 'data', boundary: 'group' } },
    er: { default: 'data', shapes: { relationship: 'decision', identifyingRelationship: 'decision', subtype: 'decision', cardinality: 'line' } },
    dataflow: { default: 'step', shapes: { externalEntity: 'actor', externalEntityShadow: 'actor', dataStore: 'data', dataStoreOpen: 'data' } },
    statechart: {
        default: 'step',
        shapes: { ...each('event', ['initial', 'final', 'history', 'deepHistory', 'token', 'tokens']), compositeState: 'group', parallelRegion: 'group', transition: 'line' }
    },
    network: {
        default: 'system',
        shapes: {
            user: 'actor',
            users: 'actor',
            ...each('data', ['storage', 'database', 'queue', 'bucket', 'cache', 'mail']),
            ...each('fixture', ['desktop', 'laptop', 'phone', 'tablet', 'printer', 'monitor', 'iotDevice', 'key', 'lock']),
            zone: 'group',
            link: 'line'
        }
    },
    floorplan: { default: 'fixture', shapes: { ...lines(['wall', 'partition']), room: 'group', northArrow: 'note', scaleBar: 'note' } },
    seating: { default: 'fixture', shapes: { stage: 'group', danceFloor: 'group', aisle: 'line', entrance: 'event', exit: 'event' } },
    electrical: { default: 'fixture', shapes: lines(['wire', 'crossing', 'busbar']) },
    electronics: { default: 'fixture', shapes: { integratedCircuit: 'system', voltageRegulator: 'system', pinHeader: 'data', testPoint: 'event' } },
    mechanical: { default: 'fixture', shapes: { ...each('note', ['weldSymbol', 'surfaceFinish', 'datumFeature', 'centreMark']), fixedSupport: 'group' } },
    fluidpower: { default: 'fixture', shapes: { ...lines(['workingLine', 'pilotLine', 'drainLine', 'lineJunction']), ...each('decision', ['valve22', 'valve32', 'valve42', 'valve43']), reservoir: 'data', accumulator: 'data' } },
    geometry: { default: 'step', shapes: { ...each('note', ['callout', 'roundCallout', 'thoughtBubble']), ...each('event', ['star5', 'star6', 'burst']), banner: 'actor', plaque: 'actor', ...each('decision', ['arrowRight', 'arrowBoth', 'arrowUp', 'chevron']) } },
    logic: { default: 'decision', shapes: { input: 'event', output: 'event', clock: 'event', flipFlop: 'system', wire: 'line' } },
    pid: {
        default: 'fixture',
        shapes: { ...lines(['pipe', 'signalLine', 'flowArrow']), ...each('data', ['fieldInstrument', 'panelInstrument', 'hiddenInstrument', 'sharedDisplay']), offPage: 'event' }
    },
    lean: {
        default: 'step',
        shapes: {
            supplier: 'actor',
            operator: 'actor',
            goSee: 'actor',
            ...each('data', ['dataBox', 'inventory', 'supermarket', 'fifo', 'buffer']),
            ...lines(['pushArrow', 'pullArrow', 'timeline', 'electronicInfo', 'manualInfo']),
            ...each('fixture', ['shipment', 'truck', 'kanbanPost', 'loadLeveling']),
            ...each('note', ['productionKanban', 'withdrawalKanban', 'signalKanban', 'kanbanBatch']),
            kaizenBurst: 'event'
        }
    },
    org: { default: 'actor', shapes: { team: 'group', headcount: 'note' } },
    genogram: {
        default: 'actor',
        shapes: lines(['union', 'separation', 'divorce', 'consanguinity', 'sibship', 'twins', 'identicalTwins', 'adopted', 'noChildren', 'closeRelation', 'conflict'])
    },
    thinking: {
        default: 'note',
        shapes: {
            ...each('step', ['centralTopic', 'topic', 'subtopic', 'causeCategory', 'journeyStage', 'timelineBar']),
            ...each('event', ['fishboneHead', 'emotionGood', 'emotionNeutral', 'emotionBad', 'milestone', 'vote', 'star']),
            fishboneSpine: 'line',
            ...each('group', ['swotStrengths', 'swotWeaknesses', 'swotOpportunities', 'swotThreats', 'swimlane', 'column', 'quadrant', 'frame'])
        }
    },
    safety: { default: 'note', shapes: { youAreHere: 'event', escapeRoute: 'line' } },
    objects: { default: 'system', shapes: {} },
    nature: { default: 'event', shapes: {} },
    transport: { default: 'system', shapes: {} },
    buildings: { default: 'fixture', shapes: {} },
    food: { default: 'fixture', shapes: {} },
    games: { default: 'fixture', shapes: {} },
    infographic: { default: 'step', shapes: {} },
    pictogram: { default: 'data', shapes: {} },
    decorative: { default: 'note', shapes: {} },
    science: { default: 'system', shapes: {} },
    medical: { default: 'system', shapes: {} },
    devices: { default: 'system', shapes: {} },
    energy: { default: 'system', shapes: {} },
    layouts: { default: 'step', shapes: {} },
    people: { default: 'actor', shapes: {} },
    business: { default: 'system', shapes: {} },
    maps: { default: 'event', shapes: {} },
    animals: { default: 'event', shapes: {} },
    education: { default: 'system', shapes: {} },
    construction: { default: 'system', shapes: {} },
    office: { default: 'system', shapes: {} },
    sports: { default: 'fixture', shapes: {} },
    music: { default: 'system', shapes: {} }
};

/** The shapes whose tones keep their meaning, by notation; `*` is every shape of the notation */
export const MEANING = {
    safety: ['*'],
    genogram: ['closeRelation', 'conflict'],
    seating: ['seatTaken', 'seatAccessible', 'exit'],
    network: ['server'],
    thinking: ['stickyNote', 'stickyNoteBlue', 'stickyNoteGreen', 'stickyNotePink', 'swotStrengths', 'swotWeaknesses', 'swotOpportunities', 'swotThreats', 'emotionGood', 'emotionNeutral', 'emotionBad']
};
