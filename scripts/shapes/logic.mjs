// Logic gate shapes in the distinctive style of IEEE 91: inputs `a` and `b` on the left, output `y` on the right.
import { dot, mark, notation, paint, path, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const GATE = { ...paint.surface(), strokeWidth: 1.5 };
const AND = 'M -20 -20 L 0 -20 A 20 20 0 0 1 0 20 L -20 20 Z';
const OR = 'M -22 -20 C -10 -20 8 -18 22 0 C 8 18 -10 20 -22 20 C -14 8 -14 -8 -22 -20 Z';
const BUFFER = 'M -18 -18 L 18 0 L -18 18 Z';
const XOR_ARC = 'M -28 -20 C -20 -8 -20 8 -28 20';

/** A pin letter inside a block */
const pin = (text, x, y) => mark(text, x, y, { size: 9, weight: 500 });

/** A Q-bar pin letter: Q with a bar over it */
const qBar = (x, y) => ({ letter: pin('Q', x, y), bar: pin('\u203e', x, y - 2) });

/** A gate: its body, optional inversion bubble and extra arc, leads to the `a`, `b` and `y` anchors */
function gate(name, words, purpose, body, { invert = false, arc = false, inputs = 2, reach = 20 } = {}) {
    const out = invert ? reach + 6 : reach;
    const lead = inputs === 2 ? 'M -36 -10 L -18 -10 M -36 10 L -18 10' : 'M -36 0 L -18 0';
    const parts = { leads: path(`${lead} M ${out} 0 L 36 0`, ink), outline: path(body, GATE) };
    if (invert) parts.bubble = dot(3, GATE, { cx: reach + 3 });
    if (arc) parts.arc = path(XOR_ARC, ink);
    const anchors = inputs === 2 ? { a: [-36, -10], b: [-36, 10], y: [36, 0] } : { a: [-36, 0], y: [36, 0] };
    return symbol(name, words, purpose, [72, 40], parts, { label: 'below', anchors });
}

export default notation({
    key: 'logic',
    short: 'Logic',
    title: 'Logic gates',
    industries: ['electronics', 'education'],
    workTypes: ['digital design'],
    uses: ['draw a digital logic circuit', 'teach boolean logic with gates'],
    shapes: [
        gate('and', 'AND', 'Show an AND gate in a logic circuit', AND),
        gate('or', 'OR', 'Show an OR gate in a logic circuit', OR, { reach: 22 }),
        gate('not', 'NOT', 'Show an inverter in a logic circuit', BUFFER, { invert: true, inputs: 1, reach: 18 }),
        gate('nand', 'NAND', 'Show a NAND gate in a logic circuit', AND, { invert: true }),
        gate('nor', 'NOR', 'Show a NOR gate in a logic circuit', OR, { invert: true, reach: 22 }),
        gate('xor', 'XOR', 'Show an exclusive OR gate in a circuit', OR, { arc: true, reach: 22 }),
        gate('xnor', 'XNOR', 'Show an exclusive NOR gate in a circuit', OR, { arc: true, invert: true, reach: 22 }),
        gate('buffer', 'Buffer', 'Show a buffer that passes its input on', BUFFER, { inputs: 1, reach: 18 }),
        symbol('triStateBuffer', 'Tri-state buffer', 'Show a buffer whose output an enable switches off', [72, 48], {
            leads: path('M -36 0 L -18 0 M 18 0 L 36 0 M 0 -24 L 0 -9', ink),
            outline: path(BUFFER, GATE)
        }, { label: 'below', anchors: { a: [-36, 0], en: [0, -24], y: [36, 0] } }),
        symbol('schmittTrigger', 'Schmitt trigger', 'Show a Schmitt trigger buffer that cleans a noisy input', [72, 40], {
            leads: path('M -36 0 L -18 0 M 18 0 L 36 0', ink),
            outline: path(BUFFER, GATE),
            loop: path('M -12 4 L -4 4 L -4 -4 L 2 -4 M -8 4 L -8 -4 L 2 -4', paint.line(1))
        }, { label: 'below', anchors: { a: [-36, 0], y: [36, 0] }, layers: { loop: 3 } }),
        symbol('input', 'Input', 'Show an input pin of a logic circuit', [40, 20], { outline: path('M -20 -10 L 8 -10 L 20 0 L 8 10 L -20 10 Z', GATE) }, { label: 'inside', text: 'A', anchors: { e: [20, 0] } }),
        symbol('output', 'Output', 'Show an output pin of a logic circuit', [40, 20], { outline: path('M -20 0 L -8 -10 L 20 -10 L 20 10 L -8 10 Z', GATE) }, { label: 'inside', text: 'Y', anchors: { w: [-20, 0] } }),
        symbol('clock', 'Clock', 'Show a clock signal source', [44, 28], { outline: path('M -22 -14 L 22 -14 L 22 14 L -22 14 Z', GATE), wave: path('M -14 6 L -8 6 L -8 -6 L 0 -6 L 0 6 L 8 6 L 8 -6 L 14 -6', paint.line(1.2)) }, { label: 'below', anchors: { e: [22, 0] } }),
        symbol('flipFlop', 'D flip-flop', 'Show a D flip-flop that stores one bit', [70, 90], {
            outline: path('M -35 -45 L 35 -45 L 35 45 L -35 45 Z', GATE),
            clock: path('M -35 14 L -27 20 L -35 26', paint.line(1.2)),
            pins: path('M -45 -25 L -35 -25 M -45 20 L -35 20 M 35 -25 L 45 -25 M 35 25 L 45 25', ink),
            names: { component: 'drawGroup', x: 0, y: 0, children: { d: pin('D', -26, -25), q: pin('Q', 27, -25), ...qBar(27, 25) } }
        }, { label: 'above', anchors: { d: [-45, -25], clk: [-45, 20], q: [45, -25], nq: [45, 25] }, layers: { names: 3 } }),
        symbol('jkFlipFlop', 'JK flip-flop', 'Show a JK flip-flop that sets, resets or toggles', [70, 90], {
            outline: path('M -35 -45 L 35 -45 L 35 45 L -35 45 Z', GATE),
            clock: path('M -35 -6 L -27 0 L -35 6', paint.line(1.2)),
            pins: path('M -45 -25 L -35 -25 M -45 0 L -35 0 M -45 25 L -35 25 M 35 -25 L 45 -25 M 35 25 L 45 25', ink),
            names: { component: 'drawGroup', x: 0, y: 0, children: { j: pin('J', -26, -25), k: pin('K', -26, 25), q: pin('Q', 27, -25), ...qBar(27, 25) } }
        }, { label: 'above', anchors: { j: [-45, -25], clk: [-45, 0], k: [-45, 25], q: [45, -25], nq: [45, 25] }, layers: { names: 3 } }),
        symbol('srLatch', 'SR latch', 'Show an SR latch set and reset by its inputs', [70, 80], {
            outline: path('M -35 -40 L 35 -40 L 35 40 L -35 40 Z', GATE),
            pins: path('M -45 -20 L -35 -20 M -45 20 L -35 20 M 35 -20 L 45 -20 M 35 20 L 45 20', ink),
            names: { component: 'drawGroup', x: 0, y: 0, children: { s: pin('S', -26, -20), r: pin('R', -26, 20), q: pin('Q', 27, -20), ...qBar(27, 20) } }
        }, { label: 'above', anchors: { s: [-45, -20], r: [-45, 20], q: [45, -20], nq: [45, 20] }, layers: { names: 3 } }),
        symbol('multiplexer', 'Multiplexer', 'Show a multiplexer that picks one of its inputs', [60, 90], {
            outline: path('M -20 -40 L 20 -24 L 20 24 L -20 40 Z', GATE),
            pins: path('M -30 -20 L -20 -20 M -30 20 L -20 20 M 20 0 L 30 0 M 0 32 L 0 45', ink),
            names: { component: 'drawGroup', x: 0, y: 0, children: { a: pin('0', -13, -20), b: pin('1', -13, 20) } }
        }, { label: 'above', anchors: { a: [-30, -20], b: [-30, 20], y: [30, 0], sel: [0, 45] }, layers: { names: 3 } }),
        symbol('wire', 'Wire', 'Draw a signal wire between gates', [60, 2], { outline: segment([-30, 0], [30, 0], ink) }, { label: 'none', anchors: { w: [-30, 0], e: [30, 0] } })
    ]
});
