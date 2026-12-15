// Electronic component shapes in the style of IEC 60617, the parts the electrical notation does not have: field-effect
// transistors, amplifiers, sensors, crystals, contacts, packages and connectors. Two-terminal parts lie across with
// leads to x = ±30, like electrical's, so the two notations wire together.
import { box, dot, mark, notation, paint, path, poly, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const thin = paint.line(1);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const L = 30;
const leads = (inner) => path(`M ${-L} 0 L ${-inner} 0 M ${inner} 0 L ${L} 0`, ink);
const ENDS = { w: [-L, 0], e: [L, 0] };
const DIODE = [[-8, -8], [8, 0], [-8, 8]];

/** A two-terminal part: its leads and the body between them, the label above */
function part(name, words, purpose, inner, body, more = {}) {
    return symbol(name, words, purpose, [L * 2, 28], { leads: leads(inner), ...body }, { label: 'above', anchors: ENDS, ...more });
}

/** A field-effect transistor: gate on the left, drain up, source down; `arrowIn` for an N channel */
function fet(name, words, purpose, { arrowIn, junction = false }) {
    const channel = junction ? path('M 0 -14 L 0 14', paint.line(2)) : path('M 4 -14 L 4 -6 M 4 -4 L 4 4 M 4 6 L 4 14', paint.line(2));
    const x = junction ? 0 : 4;
    // A JFET's arrow is on its gate lead, pointing in for an N channel; a MOSFET's on its body connection
    const arrow = junction ? [[-1, 0], [-9, -4], [-9, 4]] : arrowIn ? [[x + 1, 0], [x + 8, -4], [x + 8, 4]] : [[x + 13, 0], [x + 6, -4], [x + 6, 4]];
    return symbol(name, words, purpose, [44, 56], {
        outline: dot(20, { ...BODY, fill: 'transparent' }, { cx: 2 }),
        gate: path(junction ? 'M -22 0 L 0 0' : 'M -22 8 L -2 8 L -2 -10', ink),
        channel,
        terminals: path(`M ${x} -10 L 14 -10 L 14 -28 M ${x} 10 L 14 10 L 14 28 ${junction ? '' : `M ${x} 0 L 14 0 L 14 10`}`, ink),
        arrow: poly(arrow, paint.solid())
    }, { label: 'none', anchors: { g: [-22, junction ? 0 : 8], d: [14, -28], s: [14, 28] } });
}

/** An amplifier triangle with inverting and non-inverting inputs */
function amplifier(name, words, purpose, extra = {}) {
    return symbol(name, words, purpose, [72, 56], {
        outline: poly([[-24, -26], [26, 0], [-24, 26]], BODY),
        pins: path('M -36 -12 L -24 -12 M -36 12 L -24 12 M 26 0 L 36 0', ink),
        minus: path('M -20 -12 L -14 -12', thin),
        plus: path('M -20 12 L -14 12 M -17 9 L -17 15', thin),
        ...extra
    }, { label: 'none', anchors: { inm: [-36, -12], inp: [-36, 12], out: [36, 0] } });
}

/** Two arrows pointing at a part (light falling on it) or away from it (light it gives) */
const rays = (x, y) => path(`M ${x} ${y} L ${x + 6} ${y + 6} M ${x + 6} ${y + 2} L ${x + 6} ${y + 6} L ${x + 2} ${y + 6} M ${x + 6} ${y - 4} L ${x + 12} ${y + 2} M ${x + 12} ${y - 2} L ${x + 12} ${y + 2} L ${x + 8} ${y + 2}`, thin);

export default notation({
    key: 'electronics',
    short: 'Electronics',
    title: 'Electronic components',
    industries: ['electronics', 'telecom', 'automotive', 'education'],
    workTypes: ['circuit design', 'PCB design'],
    uses: ['draw an electronic circuit schematic', 'show transistors, amplifiers and chips in a circuit'],
    shapes: [
        fet('nmos', 'N-channel MOSFET', 'Show an N-channel MOSFET switch or amplifier', { arrowIn: true }),
        fet('pmos', 'P-channel MOSFET', 'Show a P-channel MOSFET switch or amplifier', { arrowIn: false }),
        fet('jfet', 'N-channel JFET', 'Show a junction field-effect transistor', { arrowIn: true, junction: true }),
        amplifier('opAmp', 'Operational amplifier', 'Show an op-amp that amplifies a difference'),
        amplifier('comparator', 'Comparator', 'Show a comparator that switches at a threshold', { step: path('M -10 4 L -4 4 L -4 -4 L 2 -4', thin) }),
        part('schottky', 'Schottky diode', 'Show a fast Schottky diode', 8, { outline: poly(DIODE, BODY), bar: path('M 4 -10 L 4 -8 L 8 -8 L 8 8 L 12 8 L 12 6', paint.line(2)) }),
        part('photodiode', 'Photodiode', 'Show a photodiode that senses light', 8, { outline: poly(DIODE, BODY), bar: segment([8, -8], [8, 8], paint.line(2)), light: rays(-14, -18) }, { labelAt: [0, -30] }),
        symbol('phototransistor', 'Phototransistor', 'Show a phototransistor switched by light', [44, 56], {
            outline: dot(18, { ...BODY, fill: 'transparent' }),
            base: path('M -6 -10 L -6 10', paint.line(2)),
            legs: path('M -6 -4 L 8 -14 L 8 -28 M -6 4 L 8 14 L 8 28', ink),
            arrow: poly([[8, 14], [1, 13], [5, 8]], paint.solid()),
            light: rays(-26, -22)
        }, { label: 'none', anchors: { c: [8, -28], e: [8, 28] } }),
        part('thyristor', 'Thyristor', 'Show a thyristor (SCR) switched on at its gate', 8, { outline: poly(DIODE, BODY), bar: segment([8, -8], [8, 8], paint.line(2)), gate: path('M 8 6 L 16 14 L 16 20', ink) }, { anchors: { ...ENDS, g: [16, 20] } }),
        part('triac', 'Triac', 'Show a triac that switches AC both ways', 8, {
            outline: poly([[-8, -10], [8, -2], [-8, 6]], BODY),
            back: poly([[8, -6], [-8, 2], [8, 10]], BODY),
            plates: path('M -8 -12 L -8 12 M 8 -12 L 8 12', paint.line(2)),
            gate: path('M 8 8 L 16 16 L 16 22', ink)
        }, { anchors: { ...ENDS, g: [16, 22] }, layers: { back: 1, plates: 1 } }),
        symbol('igbt', 'IGBT', 'Show an insulated-gate bipolar transistor', [44, 56], {
            outline: dot(20, { ...BODY, fill: 'transparent' }, { cx: 2 }),
            gate: path('M -22 6 L -10 6 L -10 -10', ink),
            channel: segment([-4, -12], [-4, 12], paint.line(2)),
            legs: path('M -4 -5 L 12 -16 L 12 -28 M -4 5 L 12 16 L 12 28', ink),
            arrow: poly([[12, 16], [4, 15], [8, 9]], paint.solid())
        }, { label: 'none', anchors: { g: [-22, 6], c: [12, -28], e: [12, 28] }, layers: { arrow: 3 } }),
        part('photoresistor', 'Photoresistor', 'Show a light-dependent resistor', 14, { outline: box(28, 10, BODY), light: rays(-16, -18) }, { labelAt: [0, -30], layers: { light: 3 } }),
        part('thermistor', 'Thermistor', 'Show a thermistor that changes with temperature', 14, { outline: box(28, 10, BODY), slope: path('M -16 10 L -10 10 L 12 -10', thin), letter: mark('t°', 14, 12, { size: 8, weight: 500 }) }),
        part('varistor', 'Varistor', 'Show a varistor that clamps a voltage surge', 14, { outline: box(28, 10, BODY), slope: path('M -16 10 L -10 10 L 12 -10', thin), letter: mark('U', 14, 12, { size: 8, weight: 500 }) }),
        part('potentiometer', 'Potentiometer', 'Show a potentiometer with a wiper', 14, { outline: box(28, 10, BODY), wiper: path('M 0 -18 L 0 -6 M -3 -10 L 0 -6 L 3 -10', ink) }, { anchors: { ...ENDS, wiper: [0, -18] } }),
        part('crystal', 'Crystal', 'Show a quartz crystal that sets a frequency', 9, { outline: box(8, 18, BODY), plates: path('M -9 -11 L -9 11 M 9 -11 L 9 11', paint.line(2)) }),
        part('contactNO', 'Normally open contact', 'Show a relay contact that closes when energised', 12, { outline: path('M -12 0 L 10 -8', ink), stop: segment([12, -6], [12, 2], thin) }),
        part('contactNC', 'Normally closed contact', 'Show a relay contact that opens when energised', 12, { outline: path('M -12 0 L 14 4', ink), stop: segment([12, -8], [12, 4], thin) }),
        symbol('ironTransformer', 'Iron-core transformer', 'Show a transformer with an iron core', [60, 60], {
            outline: path('M -14 -24 A 5 5 0 0 1 -14 -12 A 5 5 0 0 1 -14 0 A 5 5 0 0 1 -14 12 A 5 5 0 0 1 -14 24 M 14 -24 A 5 5 0 0 0 14 -12 A 5 5 0 0 0 14 0 A 5 5 0 0 0 14 12 A 5 5 0 0 0 14 24', ink),
            core: path('M -3 -26 L -3 26 M 3 -26 L 3 26', paint.line(2)),
            leads: path('M -30 -24 L -14 -24 M -30 24 L -14 24 M 14 -24 L 30 -24 M 14 24 L 30 24', ink)
        }, { label: 'below', anchors: { a: [-30, -24], b: [-30, 24], c: [30, -24], d: [30, 24] } }),
        symbol('optocoupler', 'Optocoupler', 'Show an optocoupler that links two circuits by light', [72, 56], {
            outline: box(64, 48, { ...BODY, dash: [4, 3] }, { radius: 3 }),
            led: poly([[-24, -8], [-8, -8], [-16, 6]], BODY),
            ledBar: segment([-24, 6], [-8, 6], paint.line(2)),
            leads: path('M -36 -18 L -16 -18 L -16 -8 M -36 18 L -16 18 L -16 6 M 16 -10 L 16 10 M 16 -4 L 28 -14 L 28 -18 L 36 -18 M 16 4 L 28 14 L 28 18 L 36 18', ink),
            light: path('M -4 -4 L 6 -4 M 3 -7 L 6 -4 L 3 -1 M -4 4 L 6 4 M 3 1 L 6 4 L 3 7', thin),
            arrowHead: poly([[28, 14], [21, 13], [24, 8]], paint.solid())
        }, { label: 'below', anchors: { a: [-36, -18], k: [-36, 18], c: [36, -18], e: [36, 18] }, layers: { light: 3, arrowHead: 3, ledBar: 2 } }),
        symbol('integratedCircuit', 'Integrated circuit', 'Show a chip with its pins', [64, 84], {
            outline: box(40, 72, BODY, { radius: 2 }),
            notch: path('M -6 -36 A 6 6 0 0 0 6 -36', thin),
            pins: path('M -32 -27 L -20 -27 M -32 -9 L -20 -9 M -32 9 L -20 9 M -32 27 L -20 27 M 20 -27 L 32 -27 M 20 -9 L 32 -9 M 20 9 L 32 9 M 20 27 L 32 27', ink),
            first: dot(2, paint.solid(), { cx: -13, cy: -28 })
        }, { label: 'inside', text: 'IC', anchors: { p1: [-32, -27], p2: [-32, -9], p3: [-32, 9], p4: [-32, 27], p5: [32, 27], p6: [32, 9], p7: [32, -9], p8: [32, -27] } }),
        symbol('voltageRegulator', 'Voltage regulator', 'Show a regulator that holds a steady voltage', [72, 52], {
            outline: box(48, 32, BODY, { cy: -4 }),
            pins: path('M -36 -4 L -24 -4 M 24 -4 L 36 -4 M 0 12 L 0 24', ink),
            inText: mark('IN', -14, -4, { size: 8, weight: 500 }),
            outText: mark('OUT', 12, -4, { size: 8, weight: 500 }),
            gndText: mark('GND', 0, 7, { size: 7, weight: 500 })
        }, { label: 'none', anchors: { in: [-36, -4], out: [36, -4], gnd: [0, 24] } }),
        symbol('pinHeader', 'Pin header', 'Show a connector with a row of pins', [28, 84], {
            outline: box(18, 76, BODY),
            pins: { component: 'drawGroup', x: 0, y: 0, children: Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((key, i) => [key, dot(3, paint.solid(), { cy: -28 + i * 14 })])) },
            leads: path('M 9 -28 L 14 -28 M 9 -14 L 14 -14 M 9 0 L 14 0 M 9 14 L 14 14 M 9 28 L 14 28', ink)
        }, { label: 'below', anchors: { p1: [14, -28], p2: [14, -14], p3: [14, 0], p4: [14, 14], p5: [14, 28] } }),
        symbol('testPoint', 'Test point', 'Mark a point to probe a signal', [24, 36], { outline: dot(6, { ...ink, fill: 'transparent' }, { cy: -8 }), lead: path('M 0 -2 L 0 16', ink) }, { label: 'above', anchors: { s: [0, 16] } })
    ]
});
