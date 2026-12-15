// Process and instrumentation shapes in the style of ISA 5.1: equipment, valves across a line (ends `w` and `e`), and
// instrument bubbles that name what they measure.
import { box, dot, lines, mark, notation, paint, path, poly, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const bowtie = (look = BODY) => poly([[-14, -9], [14, 9], [14, -9], [-14, 9]], look);
const valveLeads = path('M -24 0 L -14 0 M 14 0 L 24 0', ink);
const ENDS = { w: [-24, 0], e: [24, 0] };

/** A valve across a line, with its own marks */
const valve = (name, words, purpose, marks = {}, look) => symbol(name, words, purpose, [48, 30], { leads: valveLeads, outline: bowtie(look), ...marks }, { anchors: ENDS });

/** An instrument bubble: a field instrument is a plain circle, a panel one has a line across */
function instrument(name, words, purpose, tag, where) {
    const parts = { outline: dot(18, BODY) };
    if (where === 'panel') parts.line = segment([-18, 0], [18, 0], ink);
    if (where === 'hidden') parts.line = segment([-18, 0], [18, 0], { ...ink, dash: [4, 3] });
    if (where === 'computer') parts.frame = box(36, 36, { ...ink, fill: 'transparent' });
    if (where === 'plc' || where === 'function') {
        // A PLC function is a diamond in a square, a computer function a hexagon: no circle
        parts.outline = where === 'plc' ? box(36, 36, BODY) : poly([[-18, 0], [-9, -16], [9, -16], [18, 0], [9, 16], [-9, 16]], BODY);
        if (where === 'plc') parts.diamond = poly([[0, -18], [18, 0], [0, 18], [-18, 0]], { ...ink, fill: 'transparent' });
    }
    parts.tag = mark(tag, 0, where === undefined || where === 'plc' || where === 'function' ? 0 : -7, { size: where === 'plc' ? 8 : 10 });
    return symbol(name, words, purpose, [36, 36], parts, { label: 'none', summary: `${purpose.charAt(0).toLowerCase()}${purpose.slice(1)}; its tag letters are the mark` });
}

export default notation({
    key: 'pid',
    short: 'P&ID',
    title: 'Process and instrumentation',
    industries: ['chemical', 'energy', 'water', 'food'],
    workTypes: ['process engineering'],
    uses: ['draw a piping and instrumentation diagram', 'show the pumps, valves and tanks of a plant'],
    shapes: [
        symbol('pump', 'Pump', 'Show a centrifugal pump in a process line', [44, 44], { outline: dot(20, BODY), outlet: path('M 0 -20 L 22 -20 L 22 -12', ink), base: path('M -14 14 L -20 22 L 20 22 L 14 14', ink) }, { anchors: { w: [-20, 0], n: [0, -20], e: [22, -12] } }),
        symbol('positivePump', 'Positive pump', 'Show a positive displacement pump', [44, 44], { outline: dot(20, BODY), rotor: dot(8, ink) }),
        symbol('compressor', 'Compressor', 'Show a compressor that raises gas pressure', [48, 44], { outline: dot(20, BODY), throat: path('M -10 -17.3 L 18 -8.7 M -10 17.3 L 18 8.7', ink) }),
        symbol('fan', 'Fan', 'Show a fan or blower in a process', [44, 44], { outline: dot(20, BODY), blades: path('M 0 0 L 12 -10 M 0 0 L -12 10 M 0 0 L 10 12 M 0 0 L -10 -12', ink) }),
        valve('gateValve', 'Gate valve', 'Show a gate valve on a pipe'),
        valve('globeValve', 'Globe valve', 'Show a globe valve that throttles flow', { ball: dot(4, paint.solid()) }),
        valve('ballValve', 'Ball valve', 'Show a ball valve that opens a quarter turn', { ball: dot(6, BODY) }),
        valve('butterflyValve', 'Butterfly valve', 'Show a butterfly valve on a pipe', { disc: segment([0, -12], [0, 12], ink) }, { ...BODY, fill: 'transparent' }),
        valve('checkValve', 'Check valve', 'Show a check valve that stops back flow', { flow: poly([[0, 0], [14, -9], [14, 9]], paint.solid()) }),
        valve('controlValve', 'Control valve', 'Show a valve an actuator moves', { stem: segment([0, 0], [0, -20], ink), actuator: path('M -10 -20 A 10 8 0 0 1 10 -20 Z', BODY) }),
        // An angle valve: in from below, out to the side, its spring on top
        symbol('reliefValve', 'Relief valve', 'Show a pressure relief or safety valve', [48, 56], {
            leads: path('M 0 14 L 0 28 M 14 0 L 24 0', ink),
            outline: poly([[0, 0], [-9, 14], [9, 14]], BODY),
            outlet: poly([[0, 0], [14, -9], [14, 9]], BODY),
            spring: path('M 0 0 L 0 -6 L -5 -9 L 5 -13 L -5 -17 L 5 -21 L 0 -24 L 0 -28', paint.line(1))
        }, { anchors: { s: [0, 28], e: [24, 0] }, layers: { outlet: 1 } }),
        valve('plugValve', 'Plug valve', 'Show a plug valve that opens a quarter turn', { plug: box(8, 12, BODY) }),
        valve('needleValve', 'Needle valve', 'Show a needle valve that meters a small flow', { needle: path('M 0 0 L 0 -16 M -6 -16 L 6 -16', ink), tip: poly([[0, 0], [-3, -6], [3, -6]], paint.solid()) }),
        symbol('threeWayValve', 'Three-way valve', 'Show a valve that switches between lines', [48, 50], { leads: valveLeads, outline: bowtie(), third: poly([[0, 0], [-9, 14], [9, 14]], BODY), lead: segment([0, 14], [0, 24], ink) }, { anchors: { ...ENDS, s: [0, 24] } }),
        symbol('tank', 'Tank', 'Show an open storage tank', [70, 90], { outline: path('M -35 -45 L -35 45 L 35 45 L 35 -45', BODY), level: segment([-35, -10], [35, -10], { ...paint.line(1), dash: [5, 3] }) }),
        symbol('closedTank', 'Closed tank', 'Show a closed storage tank with a dome', [70, 100], { outline: path('M -35 -35 A 35 15 0 0 1 35 -35 L 35 50 L -35 50 Z', BODY) }),
        symbol('vessel', 'Vessel', 'Show a pressure vessel or drum', [60, 110], { outline: path('M -30 -35 A 30 20 0 0 1 30 -35 L 30 35 A 30 20 0 0 1 -30 35 Z', BODY) }, { anchors: { n: [0, -55], s: [0, 55], w: [-30, 0], e: [30, 0] } }),
        symbol('horizontalVessel', 'Horizontal drum', 'Show a horizontal vessel or drum', [120, 50], { outline: path('M -40 -25 L 40 -25 A 20 25 0 0 1 40 25 L -40 25 A 20 25 0 0 1 -40 -25 Z', BODY) }, { anchors: { w: [-60, 0], e: [60, 0], n: [0, -25], s: [0, 25] } }),
        symbol('column', 'Column', 'Show a distillation column with trays', [50, 180], {
            outline: path('M -25 -70 A 25 20 0 0 1 25 -70 L 25 70 A 25 20 0 0 1 -25 70 Z', BODY),
            trays: path('M -25 -45 L 15 -45 M -15 -20 L 25 -20 M -25 5 L 15 5 M -15 30 L 25 30 M -25 55 L 15 55', paint.line(1))
        }, { anchors: { n: [0, -90], s: [0, 90], w: [-25, 0], e: [25, 0] } }),
        symbol('heatExchanger', 'Heat exchanger', 'Show a shell and tube heat exchanger', [60, 60], { outline: dot(28, BODY), tube: lines([[-28, -10], [-10, -10], [0, 10], [10, -10], [28, -10]], ink) }),
        symbol('plateExchanger', 'Plate exchanger', 'Show a plate heat exchanger', [40, 70], { outline: box(40, 70, BODY), plates: path('M -14 -35 L -14 35 M -5 -35 L -5 35 M 5 -35 L 5 35 M 14 -35 L 14 35', paint.line(1)) }),
        symbol('cooler', 'Cooler', 'Show an air cooler or fin fan', [80, 40], { outline: box(80, 24, BODY, { cy: 6 }), fan: path('M -20 -6 L -20 -16 M -28 -16 L -12 -16 M 20 -6 L 20 -16 M 12 -16 L 28 -16', ink) }),
        symbol('filter', 'Filter', 'Show a filter or strainer in a line', [40, 60], { outline: path('M -20 -30 L 20 -30 L 20 30 L -20 30 Z', BODY), mesh: segment([-20, 30], [20, -30], { ...paint.line(1), dash: [4, 3] }) }),
        symbol('mixer', 'Mixer', 'Show a vessel with an agitator', [70, 100], { outline: path('M -35 -35 L -35 50 L 35 50 L 35 -35 Z', BODY), shaft: path('M 0 -50 L 0 30 M -16 30 L 16 30', ink), motor: box(18, 12, BODY, { cy: -44 }) }),
        symbol('furnace', 'Furnace', 'Show a fired heater or furnace', [80, 90], { outline: path('M -40 45 L -40 -15 L -15 -45 L 15 -45 L 40 -15 L 40 45 Z', BODY), coil: path('M -25 35 L -25 -5 L -15 -5 L -15 35 L -5 35 L -5 -5 L 5 -5 L 5 35 L 15 35 L 15 -5 L 25 -5 L 25 35', paint.line(1)) }),
        symbol('cyclone', 'Cyclone', 'Show a cyclone that separates solids from a gas', [50, 100], {
            outline: path('M -22 -40 L 22 -40 L 22 -5 L 4 38 L -4 38 L -22 -5 Z', BODY),
            inlet: path('M -22 -32 L -30 -32 M -22 -22 L -30 -22', ink),
            outlet: path('M -6 -40 L -6 -50 M 6 -40 L 6 -50 M -6 -40 L -6 -20 L 6 -20 L 6 -40', paint.line(1)),
            drop: path('M 0 38 L 0 50', ink)
        }, { anchors: { n: [0, -50], s: [0, 50], w: [-30, -27] } }),
        symbol('orificePlate', 'Orifice plate', 'Show an orifice plate that measures flow', [40, 30], {
            leads: path('M -20 0 L -3 0 M 3 0 L 20 0', ink),
            outline: path('M -3 -14 L -3 -4 M 3 -14 L 3 -4 M -3 4 L -3 14 M 3 4 L 3 14', paint.line(2))
        }, { label: 'none', anchors: { w: [-20, 0], e: [20, 0] } }),
        symbol('reducer', 'Reducer', 'Show a pipe reducer between two sizes', [40, 30], { outline: poly([[-20, -14], [20, -7], [20, 7], [-20, 14]], BODY) }, { anchors: { w: [-20, 0], e: [20, 0] } }),
        symbol('flange', 'Flange', 'Show a flanged joint in a pipe', [12, 30], { outline: path('M -4 -14 L -4 14 M 4 -14 L 4 14', paint.line(2)) }, { label: 'none', anchors: { w: [-4, 0], e: [4, 0] } }),
        symbol('pipe', 'Pipe', 'Draw a process line between equipment', [80, 2], { outline: segment([-40, 0], [40, 0], paint.line(2)) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('signalLine', 'Signal line', 'Draw an instrument signal line', [80, 2], { outline: segment([-40, 0], [40, 0], { ...paint.line(1), dash: [6, 4] }) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        instrument('fieldInstrument', 'Field instrument', 'Show an instrument mounted in the field', 'PI'),
        instrument('panelInstrument', 'Panel instrument', 'Show an instrument on the control room panel', 'TIC', 'panel'),
        instrument('hiddenInstrument', 'Behind panel', 'Show an instrument behind the panel', 'FT', 'hidden'),
        instrument('sharedDisplay', 'Shared display', 'Show a function of a control system display', 'LIC', 'computer'),
        instrument('plcFunction', 'PLC function', 'Show a function of a programmable logic controller', 'PLC', 'plc'),
        instrument('computerFunction', 'Computer function', 'Show a function done in a computer', 'FY', 'function'),
        symbol('flowArrow', 'Flow', 'Show which way a process line flows', [20, 16], { outline: poly([[-10, -8], [10, 0], [-10, 8]], paint.solid()) }, { label: 'none', anchors: { w: [-10, 0], e: [10, 0] } }),
        symbol('offPage', 'Off-sheet', 'Continue a process line on another sheet', [70, 26], { outline: poly([[-35, -13], [25, -13], [35, 0], [25, 13], [-35, 13]], BODY) }, { label: 'inside', text: 'TO 102', anchors: { w: [-35, 0], e: [35, 0] } }),
        symbol('steamTrap', 'Steam trap', 'Show a steam trap that drains condensate', [30, 30], { outline: box(26, 26, BODY), letter: mark('T', 0, 1, { size: 12 }) }, { anchors: { w: [-13, 0], e: [13, 0] } })
    ]
});
