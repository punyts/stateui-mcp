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
        }, { layers: { reply: 2, dots: 3 } }),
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
        }, { layers: { cardC: 3 } }),
        symbol('puzzlePieces', 'Puzzle pieces', 'Show parts that fit together or a solution', [100, 76], {
            outline: path('M -46 -22 L -2 -22 L -2 -8 A 9 9 0 1 1 -2 8 L -2 26 L -16 26 A 8 8 0 1 0 -32 26 L -46 26 Z', BODY),
            fit: path('M 2 -22 L 16 -22 A 8 8 0 1 1 32 -22 L 46 -22 L 46 26 L 2 26 L 2 8 A 9 9 0 1 0 2 -8 Z', BODY)
        }, { anchors: { n: [24, -35], s: [-24, 26], w: [-46, 2], e: [46, 2] }, texts: { pieceA: text('the left piece', [[-46, -22], [-2, 26]]), pieceB: text('the right piece', [[2, -22], [46, 26]]) } })
    ]
});
