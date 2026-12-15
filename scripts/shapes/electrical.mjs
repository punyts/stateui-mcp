// Electrical schematic shapes in the style of IEC 60617: two-terminal parts lie across, leads to x = ±30, so a wire
// joins at the `w` and `e` anchors.
import { box, dot, mark, notation, paint, path, poly, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const L = 30;
const leads = (inner) => path(`M ${-L} 0 L ${-inner} 0 M ${inner} 0 L ${L} 0`, ink);
const ENDS = { w: [-L, 0], e: [L, 0] };

/** A two-terminal part: its leads and the body between them, the label above */
function part(name, words, purpose, inner, body, more = {}) {
    return symbol(name, words, purpose, [L * 2, 24], { leads: leads(inner), ...body }, { label: 'above', anchors: ENDS, ...more });
}

export default notation({
    key: 'electrical',
    short: 'Electrical',
    title: 'Electrical schematic',
    industries: ['energy', 'manufacturing', 'education'],
    workTypes: ['circuit design', 'single-line diagrams'],
    uses: ['draw an electrical circuit or wiring schematic', 'draw a single-line diagram of a power system'],
    shapes: [
        part('resistor', 'Resistor', 'Show a resistor in a circuit', 14, { outline: box(28, 10, { ...ink, fill: '{color.surface.raised}' }) }),
        part('variableResistor', 'Variable resistor', 'Show a variable resistor or potentiometer', 14, { outline: box(28, 10, { ...ink, fill: '{color.surface.raised}' }), arrow: path('M -14 10 L 14 -10 M 8 -10 L 14 -10 L 13 -4', ink) }),
        part('capacitor', 'Capacitor', 'Show a capacitor in a circuit', 3, { outline: path('M -3 -10 L -3 10 M 3 -10 L 3 10', paint.line(2)) }),
        part('polarCapacitor', 'Polarised capacitor', 'Show an electrolytic capacitor', 3, { outline: path('M -3 -10 L -3 10', paint.line(2)), minus: path('M 5 -10 L 3 -10 L 3 10 L 5 10', paint.line(2)), plus: path('M -10 -9 L -6 -9 M -8 -11 L -8 -7', paint.line(1)) }),
        part('inductor', 'Inductor', 'Show a coil or inductor in a circuit', 16, { outline: path('M -16 0 A 4 4 0 0 1 -8 0 A 4 4 0 0 1 0 0 A 4 4 0 0 1 8 0 A 4 4 0 0 1 16 0', ink) }),
        part('diode', 'Diode', 'Show a diode that passes current one way', 8, { outline: poly([[-8, -8], [8, 0], [-8, 8]], { ...ink, fill: '{color.surface.raised}' }), bar: segment([8, -8], [8, 8], paint.line(2)) }),
        part('zener', 'Zener diode', 'Show a Zener diode that holds a voltage', 8, { outline: poly([[-8, -8], [8, 0], [-8, 8]], { ...ink, fill: '{color.surface.raised}' }), bar: path('M 5 -10 L 8 -8 L 8 8 L 11 10', paint.line(2)) }),
        part('led', 'LED', 'Show a light-emitting diode', 8, {
            outline: poly([[-8, -8], [8, 0], [-8, 8]], { ...ink, fill: '{color.surface.raised}' }),
            bar: segment([8, -8], [8, 8], paint.line(2)),
            rays: path('M 0 -11 L 6 -17 M 3 -17 L 6 -17 L 6 -14 M 5 -8 L 11 -14 M 8 -14 L 11 -14 L 11 -11', paint.line(1))
        }),
        part('fuse', 'Fuse', 'Show a fuse that protects a circuit', 14, { outline: box(28, 10, { ...ink, fill: '{color.surface.raised}' }), wire: segment([-14, 0], [14, 0], paint.line(1)) }),
        part('switch', 'Switch', 'Show a switch that opens or closes a circuit', 12, { outline: path('M -12 0 L 10 -10', ink), contact: dot(2, ink, { cx: 12 }) }),
        part('pushButton', 'Push button', 'Show a push button that closes when pressed', 12, { outline: path('M -14 -5 L 14 -5 M 0 -5 L 0 -16 M -5 -16 L 5 -16', ink), contacts: path('M -12 0 L -12 -2 M 12 0 L 12 -2', ink) }, { layers: { contacts: 1 } }),
        part('breaker', 'Circuit breaker', 'Show a circuit breaker in a power diagram', 12, { outline: path('M -12 0 L 10 -10', ink), cross: path('M 9 -3 L 15 3 M 15 -3 L 9 3', ink) }),
        part('lamp', 'Lamp', 'Show a lamp or light in a circuit', 10, { outline: dot(10, { ...ink, fill: '{color.surface.raised}' }), cross: path('M -7 -7 L 7 7 M 7 -7 L -7 7', ink) }),
        part('motor', 'Motor', 'Show an electric motor in a circuit', 12, { outline: dot(12, { ...ink, fill: '{color.surface.raised}' }), letter: mark('M', 0, 1, { size: 12 }) }),
        part('generator', 'Generator', 'Show a generator in a power diagram', 12, { outline: dot(12, { ...ink, fill: '{color.surface.raised}' }), letter: mark('G', 0, 1, { size: 12 }) }),
        part('ammeter', 'Ammeter', 'Show a meter that measures current', 12, { outline: dot(12, { ...ink, fill: '{color.surface.raised}' }), letter: mark('A', 0, 1, { size: 12 }) }),
        part('voltmeter', 'Voltmeter', 'Show a meter that measures voltage', 12, { outline: dot(12, { ...ink, fill: '{color.surface.raised}' }), letter: mark('V', 0, 1, { size: 12 }) }),
        part('dcSource', 'DC source', 'Show a direct current voltage source', 12, { outline: dot(12, { ...ink, fill: '{color.surface.raised}' }), signs: path('M -7 0 L -3 0 M -5 -2 L -5 2 M 3 0 L 7 0', paint.line(1.2)) }),
        part('currentSource', 'Current source', 'Show an ideal current source', 12, { outline: dot(12, { ...ink, fill: '{color.surface.raised}' }), arrow: path('M -7 0 L 6 0 M 2 -4 L 7 0 L 2 4', paint.line(1.2)) }),
        part('acSource', 'AC source', 'Show an alternating current source', 12, { outline: dot(12, { ...ink, fill: '{color.surface.raised}' }), wave: path('M -7 0 C -5 -7 -2 -7 0 0 C 2 7 5 7 7 0', paint.line(1.2)) }),
        part('battery', 'Battery', 'Show a battery of cells in a circuit', 7, { leads: path(`M ${-L} 0 L -7 0 M 5 0 L ${L} 0`, ink), outline: path('M -7 -10 L -7 10 M 1 -10 L 1 10', paint.line(1.5)), short: path('M -3 -5 L -3 5 M 5 -5 L 5 5', paint.line(3)) }),
        part('cell', 'Cell', 'Show a single cell, its long plate positive', 3, { outline: path('M -3 -10 L -3 10', paint.line(1.5)), short: path('M 3 -5 L 3 5', paint.line(3)), plus: path('M -10 -9 L -6 -9 M -8 -11 L -8 -7', paint.line(1)) }, { layers: { plus: 3 } }),
        part('variableCapacitor', 'Variable capacitor', 'Show a capacitor whose value can be set', 3, { outline: path('M -3 -10 L -3 10 M 3 -10 L 3 10', paint.line(2)), arrow: path('M -12 10 L 12 -10 M 6 -10 L 12 -10 L 11 -4', ink) }),
        symbol('ground', 'Ground', 'Show an earth or ground connection', [24, 30], { outline: path('M 0 -15 L 0 0 M -12 0 L 12 0 M -8 5 L 8 5 M -4 10 L 4 10', ink) }, { label: 'none', anchors: { n: [0, -15] } }),
        symbol('chassis', 'Chassis', 'Show a chassis or frame connection', [24, 24], { outline: path('M 0 -12 L 0 2 M -10 2 L 10 2 M -10 2 L -14 10 M 0 2 L -4 10 M 10 2 L 6 10', ink) }, { label: 'none', anchors: { n: [0, -12] } }),
        symbol('junction', 'Junction', 'Show where wires join', [8, 8], { outline: dot(3, paint.solid()) }, { label: 'none', anchors: { c: [0, 0] } }),
        symbol('terminal', 'Terminal', 'Show a terminal or connection point', [10, 10], { outline: dot(4, { ...ink, fill: '{color.surface.raised}' }) }, { label: 'above', anchors: { c: [0, 0] } }),
        symbol('npn', 'NPN transistor', 'Show an NPN bipolar transistor', [40, 40], {
            outline: dot(16, { ...ink, fill: '{color.surface.raised}' }),
            base: path('M -20 0 L -6 0 M -6 -10 L -6 10', ink),
            legs: path('M -6 -4 L 8 -16 L 8 -20 M -6 4 L 8 16 L 8 20', ink),
            arrow: poly([[8, 16], [1, 15], [4, 10]], paint.solid())
        }, { label: 'none', anchors: { b: [-20, 0], c: [8, -20], e: [8, 20] } }),
        symbol('pnp', 'PNP transistor', 'Show a PNP bipolar transistor', [40, 40], {
            outline: dot(16, { ...ink, fill: '{color.surface.raised}' }),
            base: path('M -20 0 L -6 0 M -6 -10 L -6 10', ink),
            legs: path('M -6 -4 L 8 -16 L 8 -20 M -6 4 L 8 16 L 8 20', ink),
            arrow: poly([[-6, 4], [1, 5], [-2, 10]], paint.solid())
        }, { label: 'none', anchors: { b: [-20, 0], c: [8, -20], e: [8, 20] } }),
        symbol('transformer', 'Transformer', 'Show a transformer in a power diagram', [44, 30], {
            outline: dot(11, { ...ink, fill: 'transparent' }, { cx: -7 }),
            second: dot(11, { ...ink, fill: 'transparent' }, { cx: 7 }),
            leads: path('M -22 0 L -18 0 M 18 0 L 22 0', ink)
        }, { label: 'above', anchors: { w: [-22, 0], e: [22, 0] } }),
        symbol('relayCoil', 'Relay coil', 'Show the coil of a relay or contactor', [60, 24], { leads: leads(10), outline: box(20, 14, { ...ink, fill: '{color.surface.raised}' }) }, { label: 'above', anchors: ENDS }),
        symbol('busbar', 'Busbar', 'Show a busbar in a single-line diagram', [200, 8], { outline: box(200, 6, paint.solid()) }, { label: 'above', anchors: { w: [-100, 0], e: [100, 0], n: [0, -3], s: [0, 3] } }),
        symbol('antenna', 'Antenna', 'Show an antenna in a circuit', [24, 34], { outline: path('M 0 17 L 0 -6 M -10 -17 L 0 -6 L 10 -17 M 0 -6 L 0 -17', ink) }, { label: 'none', anchors: { s: [0, 17] } }),
        symbol('speaker', 'Speaker', 'Show a loudspeaker in a circuit', [30, 30], { outline: box(8, 12, { ...ink, fill: '{color.surface.raised}' }, { cx: -6 }), cone: poly([[-2, -6], [10, -14], [10, 14], [-2, 6]], { ...ink, fill: '{color.surface.raised}' }) }, { label: 'below', anchors: { w: [-10, 0] } }),
        symbol('bell', 'Bell', 'Show an electric bell or sounder', [44, 34], {
            leads: path('M -12 14 L -12 6 M 12 14 L 12 6', ink),
            outline: path('M -14 6 A 14 14 0 0 1 14 6 Z', { ...ink, fill: '{color.surface.raised}' })
        }, { label: 'above', anchors: { a: [-12, 14], b: [12, 14] } }),
        symbol('socketOutlet', 'Socket outlet', 'Show a power socket outlet on an installation plan', [32, 32], {
            outline: path('M -12 8 A 12 12 0 0 1 12 8 M -12 8 L 12 8', ink),
            lead: path('M 0 -4 L 0 -16', ink)
        }, { label: 'below', anchors: { n: [0, -16] }, layers: { lead: 1 } }),
        symbol('wire', 'Wire', 'Draw a straight wire between two parts', [60, 2], { outline: segment([-30, 0], [30, 0], ink) }, { label: 'none', anchors: ENDS }),
        symbol('crossing', 'Crossing', 'Show wires that cross without joining', [30, 30], { outline: path('M -15 0 L -5 0 A 5 5 0 0 1 5 0 L 15 0 M 0 -15 L 0 15', ink) }, { label: 'none', anchors: { w: [-15, 0], e: [15, 0], n: [0, -15], s: [0, 15] } })
    ]
});
