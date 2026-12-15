// BPMN 2.0 shapes: events, activities, gateways, data and the pools and lanes that hold them. Our own drawings of what
// the specification describes.
import { box, diamond, dot, group, lines, notation, paint, path, poly, regular, segment, shape, symbol } from './kit.mjs';

const R = 18;
const TW = 120;
const TH = 72;
const SURFACE = '{color.surface.raised}';

/** An envelope 16 × 11, filled for a throw */
const envelope = (filled) => group(0, 0, {
    sheet: box(16, 11, filled ? paint.solid() : { ...paint.line(1.2), fill: SURFACE }),
    flap: lines([[-8, -5.5], [0, 1], [8, -5.5]], { ...paint.line(1.2), stroke: filled ? SURFACE : '{color.text.base}' })
});
const clock = () => group(0, 0, { face: dot(9, { ...paint.line(1.2), fill: SURFACE }), hands: lines([[0, -6], [0, 0], [4, 3]], paint.line(1.2)) });
const triangle = (filled) => poly([[0, -8], [7.5, 6], [-7.5, 6]], filled ? paint.solid() : paint.line(1.2));
const arrowUp = (filled) => poly([[0, -9], [6, 7], [0, 2], [-6, 7]], filled ? paint.solid() : paint.line(1.2));
const bolt = (filled) => poly([[-8, 8], [-4, -7], [1, 1], [8, -8], [4, 7], [-1, -1]], filled ? paint.solid() : paint.line(1.2));
/** A sheet of lines, the conditional marker */
const condition = () => group(0, 0, { sheet: box(12, 15, { ...paint.line(1.2), fill: SURFACE }), rules: path('M -4 -4 L 4 -4 M -4 -1 L 4 -1 M -4 2 L 4 2 M -4 5 L 4 5', paint.line(1)) });
/** A block arrow, the link marker */
const link = (filled) => poly([[-8, -3], [1, -3], [1, -8], [9, 0], [1, 8], [1, 3], [-8, 3]], filled ? paint.solid() : paint.line(1.2));
/** Two rewind triangles, the compensation marker */
const rewind = (filled) => path('M -1 -6 L -9 0 L -1 6 Z M 8 -6 L 0 0 L 8 6 Z', filled ? paint.solid() : paint.line(1.2));
const MARKERS = { message: envelope, timer: clock, signal: triangle, escalation: arrowUp, error: bolt, conditional: condition, link, compensation: rewind };

/** An event circle: thin for a start, double for an intermediate, thick for an end; an end's marker is filled */
function event(kind, marker) {
    const ring = kind === 'end' ? { ...paint.surface(), strokeWidth: 3.5 } : paint.surface();
    const parts = { outline: dot(R, ring) };
    if (kind === 'intermediate') parts.inner = dot(R - 3.5, { ...paint.surface(), fill: 'transparent' });
    if (marker === 'terminate') parts.marker = dot(10, paint.solid());
    else if (marker !== undefined) parts.marker = MARKERS[marker](kind === 'end');
    return parts;
}

const EVENT_MEANING = {
    none: 'where a process begins, waits or ends',
    message: 'a message arrives or is sent',
    timer: 'a time or a delay is reached',
    signal: 'a broadcast signal is raised or heard',
    escalation: 'a matter goes to a higher level',
    error: 'the process ends in an error',
    terminate: 'everything in the process stops at once',
    conditional: 'a condition becomes true',
    link: 'the flow jumps to a matching link elsewhere on the page',
    compensation: 'completed work is undone'
};
const capital = (word) => word.charAt(0).toUpperCase() + word.slice(1);

function eventShape(kind, marker) {
    const words = `${capital(kind)} ${marker === 'none' ? 'event' : `${marker} event`}`;
    const name = `${kind}${marker === 'none' ? '' : capital(marker)}Event`;
    return symbol(name, words, `Show a BPMN ${words.toLowerCase()}`, [R * 2, R * 2], event(kind, marker === 'none' ? undefined : marker), { summary: EVENT_MEANING[marker], slot: 'event', ...(kind === 'intermediate' && { layers: { inner: 1 } }) });
}

/** A task's marker at its top left corner */
const corner = (node) => group(-TW / 2 + 14, -TH / 2 + 14, { marker: node });
const TASK_MARKERS = {
    user: () => group(0, 0, { head: dot(3.5, paint.line(1.2)), body: path('M -6 8 C -6 2 6 2 6 8 Z', paint.line(1.2)) }),
    service: () => group(0, 0, { cog: poly(regular(16, 7).map((point, index) => (index % 2 === 0 ? point : [point[0] * 0.72, point[1] * 0.72])), paint.line(1.2)), hub: dot(2.5, paint.line(1.2)) }),
    script: () => group(0, 0, { page: path('M -5 -7 L 6 -7 C 3 -4 3 4 6 7 L -5 7 C -2 4 -2 -4 -5 -7 Z', paint.line(1.2)), text: lines([[-2, -3], [3, -3]], paint.line(1)) }),
    manual: () => group(0, 0, { hand: path('M -7 6 L -7 -1 L -4 -4 L 7 -4 M -4 0 L 6 0 M -4 3 L 5 3 M -7 6 L 4 6', paint.line(1.2)) }),
    send: () => envelope(true),
    receive: () => envelope(false),
    businessRule: () => group(0, 0, { sheet: box(16, 12, paint.line(1.2)), head: box(16, 3.5, paint.solid(), { cy: -4.25 }), rule: segment([-3, -2.5], [-3, 6], paint.line(1)) })
};

function task(name, words, purpose, marker) {
    const parts = { outline: box(TW, TH, paint.surface(), { radius: 10 }) };
    if (marker !== undefined) parts.marker = corner(TASK_MARKERS[marker]());
    return shape(name, words, purpose, [TW, TH], parts);
}

const G = 50;
function gateway(name, words, purpose, inner) {
    return symbol(name, words, purpose, [G, G], { outline: poly(diamond(G, G)), ...(inner !== undefined && { marker: inner }) });
}

export default notation({
    key: 'bpmn',
    short: 'BPMN',
    title: 'BPMN 2.0',
    industries: ['finance', 'insurance', 'government', 'healthcare'],
    workTypes: ['process modelling', 'automation', 'compliance'],
    uses: ['model a business process in BPMN', 'document an approval or claims process'],
    shapes: [
        ...['none', 'message', 'timer', 'signal', 'conditional'].map((marker) => eventShape('start', marker)),
        ...['none', 'message', 'timer', 'signal', 'escalation', 'conditional', 'link', 'compensation'].map((marker) => eventShape('intermediate', marker)),
        ...['none', 'message', 'error', 'signal', 'escalation', 'compensation', 'terminate'].map((marker) => eventShape('end', marker)),
        task('task', 'Task', 'Show a unit of work in a BPMN process'),
        task('userTask', 'User task', 'Show work a person does with a system', 'user'),
        task('serviceTask', 'Service task', 'Show work a system or service does', 'service'),
        task('scriptTask', 'Script task', 'Show a step a process engine runs as a script', 'script'),
        task('manualTask', 'Manual task', 'Show work done by hand outside any system', 'manual'),
        task('sendTask', 'Send task', 'Show a task that sends a message', 'send'),
        task('receiveTask', 'Receive task', 'Show a task that waits for a message', 'receive'),
        task('businessRuleTask', 'Business rule task', 'Show a decision made by business rules', 'businessRule'),
        shape('subProcess', 'Sub-process', 'Show a collapsed sub-process in BPMN', [TW, TH], {
            outline: box(TW, TH, paint.surface(), { radius: 10 }),
            plus: group(0, TH / 2 - 9, { frame: box(12, 12, paint.line(1.2)), cross: path('M -4 0 L 4 0 M 0 -4 L 0 4', paint.line(1.2)) })
        }, { labelAt: [0, -6] }),
        shape('eventSubProcess', 'Event sub-process', 'Show a sub-process an event starts inside another', [TW, TH], {
            outline: box(TW, TH, { ...paint.surface(), dash: [3, 3] }, { radius: 10 }),
            plus: group(0, TH / 2 - 9, { frame: box(12, 12, paint.line(1.2)), cross: path('M -4 0 L 4 0 M 0 -4 L 0 4', paint.line(1.2)) })
        }, { labelAt: [0, -6], summary: 'a dotted sub-process that runs when its start event fires' }),
        shape('transaction', 'Transaction', 'Show a sub-process that completes or is undone as one', [TW, TH], {
            outline: box(TW, TH, paint.surface(), { radius: 10 }),
            inner: box(TW - 8, TH - 8, { ...paint.surface(), fill: 'transparent' }, { radius: 7 }),
            plus: group(0, TH / 2 - 11, { frame: box(12, 12, paint.line(1.2)), cross: path('M -4 0 L 4 0 M 0 -4 L 0 4', paint.line(1.2)) })
        }, { labelAt: [0, -6], layers: { inner: 1 } }),
        shape('loopTask', 'Loop task', 'Show a task that repeats while a condition holds', [TW, TH], {
            outline: box(TW, TH, paint.surface(), { radius: 10 }),
            marker: group(0, TH / 2 - 10, { arc: path('M -3 5 A 6 6 0 1 1 3 5', paint.line(1.2)), head: poly([[-3, 5], [-7, 2], [-6, 7]], paint.solid()) })
        }, { labelAt: [0, -6] }),
        shape('multiInstanceTask', 'Multi-instance task', 'Show a task run once for each item of a list', [TW, TH], {
            outline: box(TW, TH, paint.surface(), { radius: 10 }),
            marker: group(0, TH / 2 - 10, { bars: path('M -5 -6 L -5 6 M 0 -6 L 0 6 M 5 -6 L 5 6', paint.line(1.5)) })
        }, { labelAt: [0, -6], summary: 'a task with three upright bars: its instances run in parallel' }),
        shape('callActivity', 'Call activity', 'Show a call to a reusable process', [TW, TH], { outline: box(TW, TH, { ...paint.surface(), strokeWidth: 3.5 }, { radius: 10 }) }),
        gateway('exclusiveGateway', 'Exclusive gateway', 'Show an either-or branch in a BPMN process', path('M -8 -8 L 8 8 M 8 -8 L -8 8', paint.line(3))),
        gateway('parallelGateway', 'Parallel gateway', 'Show paths that run at the same time', path('M 0 -11 L 0 11 M -11 0 L 11 0', paint.line(3))),
        gateway('inclusiveGateway', 'Inclusive gateway', 'Show a branch where one or more paths run', dot(10, { ...paint.line(2.5), fill: 'transparent' })),
        gateway('eventGateway', 'Event-based gateway', 'Show a branch decided by the first event', group(0, 0, { outer: dot(12, paint.line(1.2)), inner: dot(9.5, paint.line(1.2)), pentagon: poly(regular(5, 6), paint.line(1.2)) })),
        gateway('complexGateway', 'Complex gateway', 'Show a branch with its own merging rule', path('M 0 -11 L 0 11 M -11 0 L 11 0 M -8 -8 L 8 8 M 8 -8 L -8 8', paint.line(3))),
        gateway('gateway', 'Gateway', 'Show a gateway whose kind is not yet chosen'),
        symbol('dataObject', 'Data object', 'Show a document or data a process uses', [36, 46], { outline: poly([[-18, -23], [8, -23], [18, -13], [18, 23], [-18, 23]]), fold: lines([[8, -23], [8, -13], [18, -13]], paint.line(1.2)) }),
        symbol('dataInput', 'Data input', 'Show data a process takes in', [36, 46], {
            outline: poly([[-18, -23], [8, -23], [18, -13], [18, 23], [-18, 23]]),
            fold: lines([[8, -23], [8, -13], [18, -13]], paint.line(1.2)),
            arrow: group(-10, -15, { arrow: poly([[-4, -2], [0, -2], [0, -5], [5, 0], [0, 5], [0, 2], [-4, 2]], paint.line(1)) })
        }, { slot: 'data' }),
        symbol('dataOutput', 'Data output', 'Show data a process gives out', [36, 46], {
            outline: poly([[-18, -23], [8, -23], [18, -13], [18, 23], [-18, 23]]),
            fold: lines([[8, -23], [8, -13], [18, -13]], paint.line(1.2)),
            arrow: group(-10, -15, { arrow: poly([[-4, -2], [0, -2], [0, -5], [5, 0], [0, 5], [0, 2], [-4, 2]], paint.solid()) })
        }, { slot: 'data' }),
        symbol('dataStore', 'Data store', 'Show a database a process reads or updates', [50, 44], {
            outline: path('M -25 -16 A 25 6 0 0 1 25 -16 L 25 16 A 25 6 0 0 1 -25 16 Z'),
            rims: path('M -25 -16 A 25 6 0 0 0 25 -16 M -25 -11 A 25 6 0 0 0 25 -11 M -25 -6 A 25 6 0 0 0 25 -6', { ...paint.surface(), fill: 'transparent' })
        }),
        shape('pool', 'Pool', 'Show a participant in a BPMN collaboration', [600, 180], {
            outline: box(600, 180),
            band: segment([-270, -90], [-270, 90], paint.line())
        }, { labelAt: [-285, 0], labelRotate: -90 }),
        shape('lane', 'Lane', 'Show a role or department inside a pool', [570, 90], {
            outline: box(570, 90, { ...paint.surface(), fill: 'transparent' }),
            band: segment([-255, -45], [-255, 45], paint.line())
        }, { labelAt: [-270, 0], labelRotate: -90 }),
        shape('group', 'Group', 'Group BPMN elements into one category', [240, 140], { outline: box(240, 140, { ...paint.surface(), fill: 'transparent', dash: [8, 4, 2, 4] }, { radius: 10 }) }, { labelAt: [0, -58] }),
        shape('annotation', 'Annotation', 'Add a text note to a BPMN diagram', [120, 50], { outline: lines([[-48, -25], [-60, -25], [-60, 25], [-48, 25]]) }, { anchors: { w: [-60, 0] } })
    ]
});
