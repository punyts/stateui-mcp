// Fluid power shapes in the style of ISO 1219: hydraulic energy is a solid triangle, pneumatic a hollow one, pointing
// out of a pump and into a motor; a valve is a row of squares, one per position, with the flow paths drawn in each.
// Ports are at the `n` and `s` anchors of pumps and motors and along the bottom of valves.
import { box, dot, notation, paint, path, poly, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const thin = paint.line(1);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const SOLID = paint.solid();
const HOLLOW = { ...ink, fill: 'transparent' };
/** A diagonal arrow through a symbol: the variable one */
const variable = (r) => path(`M ${-r} ${r} L ${r} ${-r} M ${r - 7} ${-r} L ${r} ${-r} L ${r} ${-r + 7}`, ink);
const PORTS = { n: [0, -24], s: [0, 24] };

/** A rotary machine: a circle, its energy triangle in or out at the top, ports above and below */
function machine(name, words, purpose, { out, solid, vary = false, drive = false }) {
    const parts = { outline: dot(18, BODY), ports: path('M 0 -24 L 0 -18 M 0 18 L 0 24', ink) };
    parts.triangle = poly(out ? [[0, -18], [-6, -8], [6, -8]] : [[0, -6], [-6, -16], [6, -16]], solid ? SOLID : HOLLOW);
    if (vary) parts.arrow = variable(16);
    if (drive) parts.shaft = path('M 18 0 L 30 0 M 26 -3 L 26 3', ink);
    return symbol(name, words, purpose, [48, 48], parts, { anchors: drive ? { ...PORTS, e: [30, 0] } : PORTS, label: 'below' });
}

/** A directional valve: `cells` squares of 20 in a row, each with its flow marks, ports below the active (last) cell */
function valve(name, words, purpose, cells) {
    const width = cells.length * 20;
    const left = -width / 2;
    const parts = { outline: box(width, 20, BODY) };
    cells.forEach((marks, index) => {
        if (index > 0) parts[`div${String.fromCharCode(97 + index)}`] = segment([left + index * 20, -10], [left + index * 20, 10], ink);
        parts[`cell${String.fromCharCode(97 + index)}`] = path(marks.replace(/X(-?\d+)/g, (_, dx) => String(left + index * 20 + Number(dx))), thin);
    });
    const last = left + (cells.length - 1) * 20;
    parts.ports = path(`M ${last + 5} 10 L ${last + 5} 18 M ${last + 15} 10 L ${last + 15} 18`, ink);
    return symbol(name, words, purpose, [width, 36], parts, { anchors: { p: [last + 5, 18], a: [last + 15, 18], w: [left, 0], e: [-left, 0] } });
}

/** The marks of a cell, x relative to its left edge as `X<dx>`: a straight pass, a crossing, a closed port, a spring */
const PASS = 'M X5 8 L X5 -8 M X3 -4 L X5 -8 L X7 -4 M X15 -8 L X15 8 M X13 4 L X15 8 L X17 4';
const CROSS = 'M X5 8 L X15 -8 M X12 -6 L X15 -8 L X15 -4 M X15 8 L X5 -8 M X5 -4 L X5 -8 L X8 -6';
const CLOSED = 'M X5 8 L X5 2 M X2 2 L X8 2 M X15 8 L X15 2 M X12 2 L X18 2';
const STRAIGHT = 'M X5 8 L X5 -8 M X3 -4 L X5 -8 L X7 -4 M X15 8 L X15 2 M X12 2 L X18 2';

export default notation({
    key: 'fluidpower',
    short: 'Fluid power',
    title: 'Hydraulics and pneumatics',
    industries: ['manufacturing', 'construction', 'agriculture', 'automotive'],
    workTypes: ['hydraulic circuits', 'pneumatic circuits', 'machine design'],
    uses: ['draw a hydraulic or pneumatic circuit', 'show the pumps, cylinders and valves of a machine'],
    shapes: [
        machine('hydraulicPump', 'Hydraulic pump', 'Show a fixed displacement hydraulic pump', { out: true, solid: true, drive: true }),
        machine('variablePump', 'Variable pump', 'Show a variable displacement hydraulic pump', { out: true, solid: true, vary: true, drive: true }),
        machine('hydraulicMotor', 'Hydraulic motor', 'Show a hydraulic motor that turns flow into rotation', { out: false, solid: true, drive: true }),
        machine('variableMotor', 'Variable motor', 'Show a variable displacement hydraulic motor', { out: false, solid: true, vary: true, drive: true }),
        machine('compressor', 'Compressor', 'Show an air compressor in a pneumatic circuit', { out: true, solid: false, drive: true }),
        machine('airMotor', 'Air motor', 'Show a pneumatic motor driven by air', { out: false, solid: false, drive: true }),
        symbol('singleCylinder', 'Single-acting cylinder', 'Show a cylinder pushed one way, returned by a spring', [96, 28], {
            outline: box(64, 24, BODY, { cx: -12 }),
            piston: segment([-30, -12], [-30, 12], paint.line(3)),
            rod: path('M -30 0 L 44 0', paint.line(3)),
            spring: path('M -26 0 L -22 -8 L -16 8 L -10 -8 L -4 8 L 2 -8 L 8 8 L 14 -8 L 18 0', thin),
            port: path('M -40 12 L -40 20', ink)
        }, { anchors: { p: [-40, 20], e: [44, 0] } }),
        symbol('doubleCylinder', 'Double-acting cylinder', 'Show a cylinder pushed both ways by fluid', [96, 28], {
            outline: box(64, 24, BODY, { cx: -12 }),
            piston: segment([-20, -12], [-20, 12], paint.line(3)),
            rod: path('M -20 0 L 44 0', paint.line(3)),
            ports: path('M -38 12 L -38 20 M 14 12 L 14 20', ink)
        }, { anchors: { a: [-38, 20], b: [14, 20], e: [44, 0] } }),
        valve('valve22', '2/2 valve', 'Show a two-port two-position directional valve', [STRAIGHT, CLOSED]),
        valve('valve32', '3/2 valve', 'Show a three-port two-position directional valve', [CROSS, STRAIGHT]),
        valve('valve42', '4/2 valve', 'Show a four-port two-position directional valve', [CROSS, PASS]),
        valve('valve43', '4/3 valve', 'Show a four-port three-position valve, centre closed', [CROSS, CLOSED, PASS]),
        symbol('checkValve', 'Check valve', 'Show a check valve that lets flow pass one way', [32, 48], {
            lines: path('M 0 -24 L 0 -8 M 0 6 L 0 24', ink),
            outline: dot(6, BODY, { cy: -2 }),
            seat: path('M -10 -10 L 0 6 L 10 -10', ink)
        }, { anchors: PORTS }),
        symbol('reliefValve', 'Relief valve', 'Show a pressure relief valve', [48, 48], {
            outline: box(28, 28, BODY),
            arrow: path('M -4 10 L -4 -10 M -7 -5 L -4 -10 L -1 -5', thin),
            spring: path('M 14 0 L 18 -6 L 22 6 L 26 -6 L 30 0', thin),
            ports: path('M -4 14 L -4 22 M -4 -14 L -4 -22', ink),
            pilot: path('M -14 8 L -24 8 L -24 -8 L -14 -8', { ...thin, dash: [3, 2] })
        }, { anchors: { n: [-4, -22], s: [-4, 22] } }),
        symbol('flowControl', 'Flow control valve', 'Show a throttle that limits flow', [32, 56], {
            lines: path('M 0 -28 L 0 28', ink),
            outline: path('M -8 -14 C -2 -6 -2 6 -8 14 M 8 -14 C 2 -6 2 6 8 14', ink),
            arrow: path('M -14 14 L 14 -14 M 7 -14 L 14 -14 L 14 -7', thin)
        }, { anchors: { n: [0, -28], s: [0, 28] } }),
        symbol('filter', 'Filter', 'Show a filter that cleans the fluid', [40, 48], {
            lines: path('M 0 -24 L 0 -16 M 0 16 L 0 24', ink),
            outline: poly([[0, -16], [16, 0], [0, 16], [-16, 0]], BODY),
            screen: segment([-16, 0], [16, 0], { ...thin, dash: [3, 2] })
        }, { anchors: PORTS }),
        symbol('accumulator', 'Accumulator', 'Show an accumulator that stores fluid under pressure', [32, 52], {
            outline: box(24, 40, BODY, { radius: 12, cy: -4 }),
            bladder: segment([-12, -4], [12, -4], thin),
            port: path('M 0 16 L 0 26', ink)
        }, { anchors: { s: [0, 26] } }),
        symbol('reservoir', 'Reservoir', 'Show a tank open to the air', [48, 32], {
            outline: path('M -20 -12 L -20 12 L 20 12 L 20 -12', BODY),
            line: path('M 0 -16 L 0 8', ink)
        }, { anchors: { n: [0, -16] } }),
        symbol('pressureGauge', 'Pressure gauge', 'Show a gauge that reads the pressure', [40, 48], {
            outline: dot(14, BODY, { cy: -6 }),
            needle: path('M -8 2 L 8 -14 M 2 -14 L 8 -14 L 8 -8', thin),
            port: path('M 0 8 L 0 22', ink)
        }, { anchors: { s: [0, 22] } }),
        symbol('cooler', 'Cooler', 'Show a cooler that takes heat from the fluid', [56, 40], {
            outline: poly([[0, -18], [18, 0], [0, 18], [-18, 0]], BODY),
            line: segment([-28, 0], [28, 0], ink),
            arrows: path('M -4 -8 L 0 -14 L 4 -8 M -4 8 L 0 14 L 4 8', thin)
        }, { anchors: { w: [-28, 0], e: [28, 0] } }),
        symbol('heater', 'Heater', 'Show a heater that warms the fluid', [56, 40], {
            outline: poly([[0, -18], [18, 0], [0, 18], [-18, 0]], BODY),
            line: segment([-28, 0], [28, 0], ink),
            arrows: path('M -4 -14 L 0 -8 L 4 -14 M -4 14 L 0 8 L 4 14', thin)
        }, { anchors: { w: [-28, 0], e: [28, 0] } }),
        symbol('quickCoupling', 'Quick coupling', 'Show a quick coupling with check valves', [64, 28], {
            lines: path('M -32 0 L -14 0 M 14 0 L 32 0', ink),
            outline: path('M -14 -10 L -2 0 L -14 10 M 14 -10 L 2 0 L 14 10', ink),
            balls: path('M -8 0 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0 M 8 0 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0', BODY)
        }, { anchors: { w: [-32, 0], e: [32, 0] } }),
        symbol('workingLine', 'Working line', 'Draw a pressure or return line', [80, 4], { outline: segment([-40, 0], [40, 0], ink) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('pilotLine', 'Pilot line', 'Draw a pilot line that signals a valve', [80, 4], { outline: segment([-40, 0], [40, 0], { ...thin, dash: [8, 4] }) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('drainLine', 'Drain line', 'Draw a drain or leakage line', [80, 4], { outline: segment([-40, 0], [40, 0], { ...thin, dash: [3, 3] }) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('lineJunction', 'Line junction', 'Join two fluid lines', [12, 12], { outline: dot(3.5, SOLID) }, { label: 'none', anchors: { c: [0, 0] } })
    ]
});
