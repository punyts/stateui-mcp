// UML shapes: classifiers, use cases, deployment, state machines, activities and sequences.
import { box, diamond, dot, group, lines, mark, notation, oval, paint, path, poly, segment, shape, symbol } from './kit.mjs';

/** A classifier box with a name compartment, and attribute and operation compartments below */
function classifier(name, words, purpose, stereotype) {
    const parts = {
        outline: box(160, 110),
        attributes: segment([-80, -20], [80, -20], paint.line()),
        operations: segment([-80, 20], [80, 20], paint.line())
    };
    if (stereotype !== undefined) parts.stereotype = mark(`«${stereotype}»`, 0, -46, { size: 9, weight: 400 });
    return shape(name, words, purpose, [160, 110], parts, { labelAt: [0, stereotype === undefined ? -37 : -31] });
}

const stickFigure = () => ({
    outline: dot(6, paint.line(), { cy: -16 }),
    figure: path('M 0 -10 L 0 7 M -12 -4 L 12 -4 M 0 7 L -10 22 M 0 7 L 10 22', paint.line())
});

export default notation({
    key: 'uml',
    short: 'UML',
    title: 'UML',
    industries: ['software'],
    workTypes: ['software design', 'requirements'],
    uses: ['draw a UML diagram of a software design', 'model classes, states or use cases in UML'],
    shapes: [
        classifier('class', 'Class', 'Show a class with attributes and operations'),
        classifier('interface', 'Interface', 'Show an interface a class implements', 'interface'),
        classifier('enumeration', 'Enumeration', 'Show a set of named values in UML', 'enumeration'),
        classifier('abstractClass', 'Abstract class', 'Show a class that cannot be made on its own', 'abstract'),
        symbol('actor', 'Actor', 'Show a person or system that uses the system', [24, 44], stickFigure(), { anchors: { n: [0, -22], e: [12, 0], s: [0, 22], w: [-12, 0] } }),
        shape('useCase', 'Use case', 'Show something a user wants the system to do', [140, 60], { outline: oval(140, 60) }),
        shape('systemBoundary', 'System', 'Show the edge of the system in a use case diagram', [300, 220], { outline: box(300, 220, { ...paint.surface(), fill: 'transparent' }) }, { labelAt: [0, -98] }),
        shape('package', 'Package', 'Group model elements into a UML package', [140, 90], {
            outline: path('M -70 -32 L 70 -32 L 70 45 L -70 45 Z'),
            tab: box(50, 13, paint.surface(), { cx: -45, cy: -38.5 })
        }),
        shape('component', 'Component', 'Show a replaceable part of a software system', [140, 70], {
            outline: box(140, 70),
            icon: group(52, -22, { body: box(14, 16, paint.line(1.2)), top: box(8, 4, paint.surface(), { cx: -7, cy: -3 }), bottom: box(8, 4, paint.surface(), { cx: -7, cy: 3 }) })
        }),
        shape('node', 'Node', 'Show a device or runtime a system is deployed on', [140, 80], {
            outline: box(130, 70, paint.surface(), { cx: -5, cy: 5 }),
            top: poly([[-70, -30], [-60, -40], [70, -40], [60, -30]]),
            side: poly([[60, -30], [70, -40], [70, 30], [60, 40]])
        }),
        shape('artifact', 'Artifact', 'Show a file or build output that is deployed', [120, 60], {
            outline: box(120, 60),
            icon: group(46, -18, { page: poly([[-6, -8], [3, -8], [6, -5], [6, 8], [-6, 8]], paint.line(1.2)) })
        }),
        shape('note', 'Note', 'Add a comment to a UML diagram', [120, 60], {
            outline: poly([[-60, -30], [48, -30], [60, -18], [60, 30], [-60, 30]]),
            fold: lines([[48, -30], [48, -18], [60, -18]], paint.line(1.2))
        }),
        shape('state', 'State', 'Show a state an object is in', [120, 60], { outline: box(120, 60, paint.surface(), { radius: 14 }) }),
        symbol('initial', 'Initial', 'Mark where a state machine or activity starts', [20, 20], { outline: dot(10, paint.solid()) }, { label: 'none' }),
        symbol('final', 'Final', 'Mark where a state machine or activity ends', [26, 26], { outline: dot(13, { ...paint.surface(), fill: 'transparent' }), centre: dot(8, paint.solid()) }, { label: 'none' }),
        symbol('flowFinal', 'Flow final', 'Mark where one flow of an activity ends', [26, 26], { outline: dot(13), cross: path('M -9 -9 L 9 9 M 9 -9 L -9 9', paint.line()) }, { label: 'none' }),
        symbol('choice', 'Choice', 'Show a branch on a guard in UML', [40, 40], { outline: poly(diamond(40, 40)) }, { label: 'none' }),
        symbol('forkJoin', 'Fork / join', 'Split or join flows that run at the same time', [100, 8], { outline: box(100, 8, paint.solid()) }, { label: 'none' }),
        shape('activity', 'Action', 'Show an action in a UML activity diagram', [120, 50], { outline: box(120, 50, paint.surface(), { radius: 18 }) }),
        shape('lifeline', 'Lifeline', 'Show a participant in a sequence diagram', [120, 300], {
            outline: box(120, 40, paint.surface(), { cy: -130 }),
            line: segment([0, -110], [0, 150], { ...paint.line(), dash: [6, 4] })
        }, { labelAt: [0, -130], anchors: { n: [0, -150], s: [0, 150] } }),
        symbol('activation', 'Activation', 'Show when a participant is active in a sequence', [12, 80], { outline: box(12, 80) }, { label: 'none' }),
        shape('objectInstance', 'Object', 'Show one instance of a class in an object diagram', [160, 70], {
            outline: box(160, 70),
            slots: segment([-80, -12], [80, -12], paint.line()),
            underline: segment([-40, -16], [40, -16], paint.line(1))
        }, { labelAt: [0, -24], text: 'name : Class', summary: 'a box whose underlined name is the instance and its class', layers: { slots: 1 } }),
        symbol('providedInterface', 'Provided interface', 'Show an interface a component offers', [50, 24], {
            outline: dot(10, paint.surface(), { cx: 13 }),
            stem: segment([-25, 0], [3, 0], paint.line())
        }, { slot: 'system', summary: 'a lollipop: a ball on a stem', anchors: { w: [-25, 0], e: [23, 0] }, layers: { stem: 1 } }),
        symbol('requiredInterface', 'Required interface', 'Show an interface a component needs', [50, 28], {
            outline: path('M 22 -12 A 12 12 0 0 0 22 12', paint.line()),
            stem: segment([-25, 0], [10, 0], paint.line())
        }, { slot: 'system', summary: 'a socket: a half circle on a stem', anchors: { w: [-25, 0], e: [10, 0] }, layers: { stem: 1 } }),
        symbol('umlPort', 'Port', 'Show where a component meets its surroundings', [14, 14], { outline: box(14, 14) }, { slot: 'system', summary: 'a small square on a component\'s edge' }),
        shape('combinedFragment', 'Fragment', 'Frame an alternative or loop in a sequence diagram', [300, 180], {
            outline: box(300, 180, { ...paint.surface(), fill: 'transparent' }),
            tag: path('M -150 -90 L -100 -90 L -100 -76 L -108 -68 L -150 -68 Z', paint.surface()),
            guard: segment([-150, 0], [150, 0], { ...paint.line(), dash: [6, 4] })
        }, { labelAt: [-125, -79], text: 'alt', slot: 'group', summary: 'a frame with an operator tag such as alt, opt or loop, its operands split by a dashed line' }),
        symbol('destruction', 'Destruction', 'Show where a lifeline ends in a sequence diagram', [24, 24], { outline: path('M -12 -12 L 12 12 M 12 -12 L -12 12', paint.line(2.5)) }, { label: 'none', slot: 'event' }),
        symbol('timeEvent', 'Time event', 'Show an activity waiting for a time', [28, 36], { outline: poly([[-14, -18], [14, -18], [-14, 18], [14, 18]]) }, { slot: 'event', summary: 'an hourglass that accepts a time event' }),
        symbol('objectNode', 'Object node', 'Show an object passed along an activity', [100, 44], { outline: box(100, 44) }, { label: 'inside', slot: 'data' }),
        shape('signalSend', 'Send signal', 'Show an activity sending a signal', [120, 50], { outline: poly([[-60, -25], [42, -25], [60, 0], [42, 25], [-60, 25]]) }),
        shape('signalReceive', 'Accept event', 'Show an activity waiting for an event', [120, 50], { outline: poly([[-60, -25], [60, -25], [60, 25], [-60, 25], [-42, 0]]) })
    ]
});
