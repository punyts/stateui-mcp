// Logic gate shapes in the distinctive style of IEEE 91: inputs `a` and `b` on the left, output `y` on the right.
import { dot, notation, paint, path, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const GATE = { ...paint.surface(), strokeWidth: 1.5 };
const AND = 'M -20 -20 L 0 -20 A 20 20 0 0 1 0 20 L -20 20 Z';
const OR = 'M -22 -20 C -10 -20 8 -18 22 0 C 8 18 -10 20 -22 20 C -14 8 -14 -8 -22 -20 Z';
const BUFFER = 'M -18 -18 L 18 0 L -18 18 Z';
const XOR_ARC = 'M -28 -20 C -20 -8 -20 8 -28 20';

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
        symbol('input', 'Input', 'Show an input pin of a logic circuit', [40, 20], { outline: path('M -20 -10 L 8 -10 L 20 0 L 8 10 L -20 10 Z', GATE) }, { label: 'inside', text: 'A', anchors: { e: [20, 0] } }),
        symbol('output', 'Output', 'Show an output pin of a logic circuit', [40, 20], { outline: path('M -20 0 L -8 -10 L 20 -10 L 20 10 L -8 10 Z', GATE) }, { label: 'inside', text: 'Y', anchors: { w: [-20, 0] } }),
        symbol('clock', 'Clock', 'Show a clock signal source', [44, 28], { outline: path('M -22 -14 L 22 -14 L 22 14 L -22 14 Z', GATE), wave: path('M -14 6 L -8 6 L -8 -6 L 0 -6 L 0 6 L 8 6 L 8 -6 L 14 -6', paint.line(1.2)) }, { label: 'below', anchors: { e: [22, 0] } }),
        symbol('flipFlop', 'D flip-flop', 'Show a D flip-flop that stores one bit', [70, 90], {
            outline: path('M -35 -45 L 35 -45 L 35 45 L -35 45 Z', GATE),
            clock: path('M -35 14 L -27 20 L -35 26', paint.line(1.2)),
            pins: path('M -45 -25 L -35 -25 M -45 20 L -35 20 M 35 -25 L 45 -25 M 35 25 L 45 25', ink)
        }, { label: 'above', anchors: { d: [-45, -25], clk: [-45, 20], q: [45, -25], nq: [45, 25] } }),
        symbol('wire', 'Wire', 'Draw a signal wire between gates', [60, 2], { outline: segment([-30, 0], [30, 0], ink) }, { label: 'none', anchors: { w: [-30, 0], e: [30, 0] } })
    ]
});
