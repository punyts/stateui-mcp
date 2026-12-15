// Data pictograms: small flat pictures that stand for a figure on a dashboard, a slide or a report, such as rising bars,
// a stack of coins, a map pin or a numbered step. Each is drawn in two or three parts so a duotone or tritone theme tells
// them apart.
import { box, dot, group, lines, notation, oval, paint, path, poly, segment, shape, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const thin = paint.line(1);

/** A stack of `count` coins at cx whose bottom edge is at `bottom`: the edge band, the lines between coins and the top face */
function coins(cx, count, bottom, rx = 16, ry = 5, thick = 7) {
    const top = bottom - count * thick;
    const l = cx - rx;
    const r = cx + rx;
    const seams = Array.from({ length: count - 1 }, (_, index) => `M ${l} ${top + (index + 1) * thick} A ${rx} ${ry} 0 0 0 ${r} ${top + (index + 1) * thick}`).join(' ');
    return group(0, 0, {
        edge: path(`M ${l} ${top} L ${l} ${bottom} A ${rx} ${ry} 0 0 0 ${r} ${bottom} L ${r} ${top} Z`, BODY),
        seams: path(seams, thin),
        face: oval(rx * 2, ry * 2, BODY, { cx, cy: top }),
        rim: oval(rx * 2 - 8, ry * 2 - 3, thin, { cx, cy: top })
    });
}

const r2 = (value) => Math.round(value * 100) / 100;
const at = (r, a, dx = 0, dy = 0) => `${r2(dx + r * Math.cos(a * Math.PI / 180))} ${r2(dy + r * Math.sin(a * Math.PI / 180))}`;

/** A pie slice of radius r from angle a0 clockwise to a1 (degrees from the right), pushed `out` along its middle */
function slice(r, a0, a1, out = 0) {
    const m = ((a0 + a1) / 2) * Math.PI / 180;
    const [dx, dy] = [out * Math.cos(m), out * Math.sin(m)];
    return `M ${r2(dx)} ${r2(dy)} L ${at(r, a0, dx, dy)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${at(r, a1, dx, dy)} Z`;
}

/** A ring band between radii r and R from angle a0 clockwise to a1 */
function band(R, r, a0, a1) {
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${at(R, a0)} A ${R} ${R} 0 ${large} 1 ${at(R, a1)} L ${at(r, a1)} A ${r} ${r} 0 ${large} 0 ${at(r, a0)} Z`;
}

/** The box of a text slot w × h around the point at radius r and angle a */
function boxAt(r, a, w, h) {
    const [x, y] = at(r, a).split(' ').map(Number);
    return [[r2(x - w / 2), r2(y - h / 2)], [r2(x + w / 2), r2(y + h / 2)]];
}

/** A little standing person at x: a head and rounded shoulders, its feet at y = 14 */
const person = (x) => `M ${x + 3} -10 A 3 3 0 1 0 ${x - 3} -10 A 3 3 0 1 0 ${x + 3} -10 Z M ${x - 3.5} 14 L ${x - 3.5} -1.5 Q ${x - 3.5} -4.5 ${x - 0.5} -4.5 L ${x + 0.5} -4.5 Q ${x + 3.5} -4.5 ${x + 3.5} -1.5 L ${x + 3.5} 14 Z`;
const people = (from, to) => Array.from({ length: to - from }, (_, index) => person(r2(-47.7 + (from + index) * 10.6))).join(' ');

/** A band of width w along the points, as a polygon (mitred corners), and the direction of its last leg */
function band2(points, w) {
    const h = w / 2;
    const normal = (a, b) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
    const side = (sign) => points.map((point, index) => {
        const n0 = normal(points[Math.max(0, index - 1)], points[Math.max(1, index)]);
        const n1 = normal(points[Math.min(index, points.length - 2)], points[Math.min(index + 1, points.length - 1)]);
        const [mx, my] = [n0[0] + n1[0], n0[1] + n1[1]];
        const k = h / ((mx * n1[0] + my * n1[1]) || 1);
        return [r2(point[0] + sign * mx * k), r2(point[1] + sign * my * k)];
    });
    return [...side(1), ...side(-1).reverse()];
}

/** A small map pin with its point at [x, y], r its head's radius */
const pinAt = (x, y, r) => `M ${x} ${y} L ${r2(x - r * 0.87)} ${r2(y - r * 1.5)} A ${r} ${r} 0 1 1 ${r2(x + r * 0.87)} ${r2(y - r * 1.5)} Z`;

/** A playing card 38 × 54 standing on [0, 28], turned by `rotate` about that point */
const card = (rotate, children = {}) => group(0, 28, { face: box(38, 54, BODY, { cy: -30, radius: 4 }), ...children }, rotate);

export default notation({
    key: 'pictogram',
    short: 'Pictogram',
    title: 'Data pictograms',
    industries: ['all'],
    workTypes: ['infographics', 'dashboards', 'reports'],
    uses: ['add a pictogram beside a figure or a heading', 'illustrate data, money, places or steps'],
    shapes: [
        symbol('barTrio', 'Bar chart', 'Show growth as three rising bars', [88, 76], {
            barA: box(18, 30, BODY, { cx: -24, cy: 20, radius: 2 }),
            barB: box(18, 48, BODY, { cx: 0, cy: 11, radius: 2 }),
            barC: box(18, 66, BODY, { cx: 24, cy: 2, radius: 2 }),
            axis: segment([-42, 36], [42, 36], ink)
        }, { layers: { barC: 3, axis: 1 }, texts: { barA: text('the first bar', [[-33, 5], [-15, 35]], 'top'), barB: text('the second bar', [[-9, -13], [9, 35]], 'top'), barC: text('the third bar', [[15, -31], [33, 35]], 'top') } }),
        symbol('coinStack', 'Coin stack', 'Show money, savings or a cost as coins', [80, 76], {
            outline: coins(-18, 7, 30, 20, 6, 8),
            stackB: coins(20, 4, 32, 20, 6, 8)
        }, { anchors: { n: [-18, -32], s: [0, 38], w: [-38, 0], e: [40, 10] } }),
        symbol('banknote', 'Banknote', 'Show cash, a payment or a price as a banknote', [100, 60], {
            back: box(86, 46, BODY, { cx: 6, cy: -6, radius: 3 }),
            outline: box(86, 46, BODY, { cx: -6, cy: 6, radius: 3 }),
            border: box(74, 34, { ...thin, dash: [3, 2] }, { cx: -6, cy: 6, radius: 2 }),
            emblem: oval(24, 24, BODY, { cx: -6, cy: 6 }),
            corners: group(0, 0, { left: dot(3.5, paint.solid(), { cx: -36, cy: 6 }), right: dot(3.5, paint.solid(), { cx: 24, cy: 6 }) })
        }, { layers: { border: 1, emblem: 2, corners: 3 } }),
        symbol('chartBoard', 'Chart board', 'Show a presentation or a report on an easel', [88, 100], {
            easel: path('M -18 16 L -30 50 M 18 16 L 30 50 M 0 16 L 0 46 M 0 -50 L 0 -44', ink),
            board: box(84, 60, BODY, { cy: -14, radius: 3 }),
            chart: group(0, 0, {
                trend: lines([[-30, 4], [-14, -10], [2, -2], [28, -30]], { ...ink, strokeWidth: 2 }),
                points: path('M -30 4 m -2.5 0 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0 M -14 -10 m -2.5 0 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0 M 2 -2 m -2.5 0 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0 M 28 -30 m -2.5 0 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0', paint.solid())
            })
        }, { layers: { easel: 1, board: 2, chart: 3 } }),
        symbol('mapPin', 'Map pin', 'Mark a place or a location on a map', [64, 96], {
            shadow: oval(32, 9, BODY, { cy: 43 }),
            outline: path('M 0 42 C -10 26 -28 8 -28 -16 C -28 -32 -16 -44 0 -44 C 16 -44 28 -32 28 -16 C 28 8 10 26 0 42 Z', BODY),
            dot: dot(11, BODY, { cy: -16 })
        }, { layers: { shadow: 3, dot: 2 }, anchors: { n: [0, -44], s: [0, 42], w: [-28, -16], e: [28, -16] } }),
        symbol('speechPair', 'Conversation', 'Show a conversation, feedback or a chat', [100, 80], {
            reply: path('M 2 -38 L 46 -38 Q 50 -38 50 -34 L 50 -6 Q 50 -2 46 -2 L 42 -2 L 44 10 L 30 -2 L 2 -2 Q -2 -2 -2 -6 L -2 -34 Q -2 -38 2 -38 Z', BODY),
            outline: path('M -46 -16 L 14 -16 Q 18 -16 18 -12 L 18 20 Q 18 24 14 24 L -24 24 L -38 38 L -36 24 L -46 24 Q -50 24 -50 20 L -50 -12 Q -50 -16 -46 -16 Z', BODY),
            dots: path('M -26 4 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0 M -16 4 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0 M -6 4 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0', paint.solid())
        }, { layers: { reply: 2, dots: 3 }, texts: { reply: text('the reply', [[4, -34], [46, -21]]), message: text('the message', [[-46, -13], [14, -3]]) } }),
        shape('stepMarker', 'Step marker', 'Number a step of a process or a list', [64, 88], {
            outline: path('M -11 13.5 A 28 28 0 1 1 11 13.5 L 0 42 Z', BODY),
            ring: dot(21, BODY, { cy: -12 })
        }, { text: 'Step', labelAt: [0, -12], anchors: { n: [0, -40], s: [0, 42], w: [-28, -12], e: [28, -12] } }),
        symbol('milestoneFlag', 'Milestone', 'Mark a milestone or a goal reached', [72, 96], {
            pole: box(4, 86, BODY, { cx: -22, cy: -3, radius: 2 }),
            outline: path('M -20 -42 C -4 -48 8 -36 24 -42 L 34 -42 L 34 -10 L 24 -10 C 8 -4 -4 -16 -20 -10 Z', BODY),
            base: path('M -36 46 Q -22 32 -8 46 Z', BODY)
        }, { layers: { pole: 2, base: 3 }, anchors: { n: [-22, -46], s: [-22, 46], w: [-36, 46], e: [34, -26] } }),
        symbol('cardFan', 'Card fan', 'Show choices, options or a hand of cards', [96, 84], {
            cardC: card(-22),
            cardB: card(0),
            outline: card(22, { pip: poly([[0, -40], [7, -30], [0, -20], [-7, -30]], paint.solid()) })
        }, { layers: { cardC: 3 }, texts: { cardC: text('the back card', [[-32, -6], [-22, 4]]), cardB: text('the middle card', [[-16, -26], [-2, -18]]), cardA: text('the front card', [[9, -22], [27, -12]]) } }),
        symbol('puzzlePieces', 'Puzzle pieces', 'Show parts that fit together or a solution', [100, 76], {
            outline: path('M -46 -22 L -2 -22 L -2 -8 A 9 9 0 1 1 -2 8 L -2 26 L -16 26 A 8 8 0 1 0 -32 26 L -46 26 Z', BODY),
            fit: path('M 2 -22 L 16 -22 A 8 8 0 1 1 32 -22 L 46 -22 L 46 26 L 2 26 L 2 8 A 9 9 0 1 0 2 -8 Z', BODY)
        }, { anchors: { n: [24, -35], s: [-24, 26], w: [-46, 2], e: [46, 2] }, texts: { pieceA: text('the left piece', [[-46, -22], [-2, 26]]), pieceB: text('the right piece', [[2, -22], [46, 26]]) } }),
        symbol('pieSlices', 'Pie chart', 'Show the shares of a whole as a pie in three', [84, 84], {
            outline: path(slice(36, -90, 60), BODY),
            sliceB: path(slice(36, 60, 190, 3), BODY),
            sliceC: path(slice(36, 190, 270, 5), BODY)
        }, { layers: { sliceC: 3 }, texts: { sliceA: text('the largest share', boxAt(19, -15, 24, 12)), sliceB: text('the second share', boxAt(21, 125, 24, 12)), sliceC: text('the smallest share', boxAt(24, 230, 18, 10)) } }),
        symbol('lineChartBadge', 'Line chart badge', 'Show a trend or a metric as a line chart badge', [80, 72], {
            outline: box(76, 68, BODY, { radius: 8 }),
            axis: path('M -28 -10 L -28 26 L 30 26', ink),
            trend: lines([[-22, 18], [-10, 6], [2, 12], [14, -2], [26, -8]], { ...ink, strokeWidth: 2.5 }),
            points: path([[-22, 18], [-10, 6], [2, 12], [14, -2], [26, -8]].map(([x, y]) => `M ${x - 2.5} ${y} a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0`).join(' '), paint.solid())
        }, { layers: { axis: 1, trend: 2, points: 3 }, texts: { title: text('the metric', [[-32, -30], [32, -16]]) } }),
        symbol('personRow', 'People count', 'Count people as a row of ten figures', [104, 32], {
            outline: path(people(0, 7), BODY),
            rest: path(people(7, 10), BODY)
        }, { layers: { rest: 3 }, texts: { count: text('the count', [[-52, -16], [52, 14]], 'top') }, labelAt: [0, 28] }),
        symbol('percentageRing', 'Percentage ring', 'Show a percentage as a ring filled part way', [84, 84], {
            outline: path(`${band(38, 29, -90, 90)} ${band(38, 29, 90, 270)}`, BODY),
            progress: path(band(41, 26, -90, 144), BODY)
        }, { texts: { percent: text('the percentage', [[-20, -9], [20, 9]]) } }),
        symbol('calendarDay', 'Calendar day', 'Show a date, a deadline or an event as a calendar page', [80, 84], {
            outline: box(72, 72, BODY, { cy: 6, radius: 6 }),
            header: path('M -36 -14 L -36 -24 Q -36 -30 -30 -30 L 30 -30 Q 36 -30 36 -24 L 36 -14 Z', BODY),
            rings: group(0, 0, { left: box(6, 14, BODY, { cx: -18, cy: -32, radius: 3 }), right: box(6, 14, BODY, { cx: 18, cy: -32, radius: 3 }) })
        }, { layers: { header: 2, rings: 3 }, texts: { month: text('the month', [[-30, -24], [30, -15]]), day: text('the day', [[-28, -10], [28, 38]]) } }),
        symbol('upTrendArrow', 'Rising arrow', 'Show growth or an upward trend as an arrow over bars', [96, 80], (() => {
            const legs = [[-44, 6], [-20, -16], [-2, -4], [26, -28]];
            const [a, b] = [legs[2], legs[3]];
            const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
            const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
            const tip = [r2(b[0] + ux * 16), r2(b[1] + uy * 16)];
            const wing = (sign) => [r2(b[0] - sign * uy * 11), r2(b[1] + sign * ux * 11)];
            return {
                bars: group(0, 0, { barA: box(14, 16, BODY, { cx: -30, cy: 32, radius: 2 }), barB: box(14, 26, BODY, { cx: -8, cy: 27, radius: 2 }), barC: box(14, 36, BODY, { cx: 14, cy: 22, radius: 2 }) }),
                axis: segment([-46, 40], [46, 40], ink),
                outline: poly((() => { const ring = band2(legs, 9); const n = legs.length; return [...ring.slice(0, n), wing(1), tip, wing(-1), ...ring.slice(n)]; })(), BODY)
            };
        })(), { layers: { bars: 3, axis: 1 }, anchors: { n: [38, -40], s: [0, 40], w: [-46, 6], e: [46, -36] } }),
        symbol('discountTag', 'Price tag', 'Show a price, a discount or a sale as a tag', [100, 64], {
            string: path('M -27 -3 C -34 -18 -42 -24 -50 -26', ink),
            outline: path('M -46 0 L -26 -26 L 42 -26 Q 46 -26 46 -22 L 46 22 Q 46 26 42 26 L -26 26 Z', BODY),
            hole: dot(5, BODY, { cx: -26 })
        }, { layers: { string: 1, hole: 3 }, texts: { price: text('the price', [[-14, -14], [40, 14]]) } }),
        symbol('timerDial', 'Timer', 'Show time passing, a duration or a deadline on a timer', [72, 84], {
            button: group(0, 0, { stem: box(6, 8, BODY, { cy: -29 }), cap: box(16, 6, BODY, { cy: -35, radius: 2 }) }),
            outline: dot(32, BODY, { cy: 6 }),
            elapsed: group(0, 6, { wedge: path(slice(26, -90, 30), BODY) }),
            hand: group(0, 6, { line: segment([0, 0], at(24, 30).split(' ').map(Number), { ...ink, strokeWidth: 2 }), hub: dot(3, paint.solid()) })
        }, { layers: { button: 3, elapsed: 2, hand: 3 }, anchors: { n: [0, -38], s: [0, 38], w: [-32, 6], e: [32, 6] } }),
        symbol('worldGlobe', 'World', 'Show the world, a global reach or travel as a globe', [84, 84], {
            outline: dot(38, BODY, { cy: 2 }),
            grid: group(0, 2, { lines: path('M 0 -38 A 16 38 0 0 0 0 38 A 16 38 0 0 0 0 -38 M -38 0 L 38 0 M -32.9 -19 L 32.9 -19 M -32.9 19 L 32.9 19', thin) }),
            pin: path(pinAt(18, -12, 9), BODY)
        }, { layers: { grid: 2, pin: 3 } })
    ]
});
