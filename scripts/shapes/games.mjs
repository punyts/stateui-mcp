// Game shapes: flat clip art of games and sport, dice, cards, generic chess pieces, balls and a winners' podium, each
// drawn as a body with its parts in the tone layers a duotone or tritone theme colours apart.
import { box, dot, group, mark, notation, oval, paint, path, poly, regular, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const round = (value) => Math.round(value * 2) / 2;

/** A point at radius r and angle a degrees, 0 straight up, clockwise */
const at = (r, a) => [round(r * Math.sin((a * Math.PI) / 180)), round(-r * Math.cos((a * Math.PI) / 180))];

/** A chess piece's base: a plinth `w` wide from y `top` down to `bottom` */
const plinth = (w, top, bottom) => path(`M ${-w / 2 + 4} ${top} L ${w / 2 - 4} ${top} Q ${w / 2} ${top} ${w / 2} ${top + 4} L ${w / 2} ${bottom} L ${-w / 2} ${bottom} L ${-w / 2} ${top + 4} Q ${-w / 2} ${top} ${-w / 2 + 4} ${top} Z`, BODY);

/** A point on a face of the cube: its origin o, edges u and v, at fractions a and b */
const onFace = (o, u, v, a, b) => [round(o[0] + a * u[0] + b * v[0]), round(o[1] + a * u[1] + b * v[1])];

/** A five-pointed star of radius r centred on `[cx, cy]` */
function star(r, cx, cy) {
    const outer = regular(5, r);
    const inner = regular(5, r * 0.42, 36);
    return outer.flatMap((point, index) => [point, inner[index]]).map(([x, y]) => [x + cx, y + cy]);
}

/** The ball's patches: one at each corner of the centre pentagon, cut by the ball's edge */
function patches(r) {
    let d = '';
    for (let index = 0; index < 5; index += 1) {
        const a = index * 72;
        const [jx, jy] = at(r * 0.62, a);
        const [ax, ay] = at(r * 0.8, a - 16);
        const [bx, by] = at(r * 0.8, a + 16);
        const [ex, ey] = at(r, a - 24);
        const [fx, fy] = at(r, a + 24);
        d += `M ${jx} ${jy} L ${ax} ${ay} L ${ex} ${ey} A ${r} ${r} 0 0 1 ${fx} ${fy} L ${bx} ${by} Z `;
    }
    return d.trim();
}

/** The seams from the centre pentagon's corners to the patches */
function seams(r) {
    let d = '';
    for (let index = 0; index < 5; index += 1) {
        const [x0, y0] = at(r * 0.33, index * 72);
        const [x1, y1] = at(r * 0.62, index * 72);
        d += `M ${x0} ${y0} L ${x1} ${y1} `;
    }
    return d.trim();
}

const TOP = [[-31, -18], [31, -18]];
const left = { o: [-31, -18], u: [31, 18], v: [0, 36] };
const right = { o: [0, 0], u: [31, -18], v: [0, 36] };
const pip = (face, a, b, key) => [key, dot(3.5, paint.solid(), { cx: onFace(face.o, face.u, face.v, a, b)[0], cy: onFace(face.o, face.u, face.v, a, b)[1] })];

export default notation({
    key: 'games',
    short: 'Game',
    title: 'Games and sport',
    industries: ['entertainment', 'education', 'sport'],
    workTypes: ['game boards and rules', 'sports posters', 'club newsletters'],
    uses: ['illustrate a game, tournament or sports event', 'draw dice, cards, chess pieces and balls'],
    shapes: [
        symbol('dice', 'Dice', 'Show a die for a game of chance', [68, 76], {
            outline: poly([[0, -36], [31, -18], [31, 18], [0, 36], [-31, 18], [-31, -18]], BODY),
            top: poly([[0, -36], TOP[1], [0, 0], TOP[0]], BODY),
            lines: path('M 0 0 L 0 36', ink),
            pips: group(0, 0, Object.fromEntries([
                ['up', oval(11, 6, paint.solid(), { cy: -18 })],
                pip(left, 0.28, 0.28, 'leftA'), pip(left, 0.72, 0.72, 'leftB'),
                pip(right, 0.25, 0.25, 'rightA'), pip(right, 0.5, 0.5, 'rightB'), pip(right, 0.75, 0.75, 'rightC')
            ]))
        }, { layers: { pips: 3 } }),
        symbol('playingCard', 'Playing cards', 'Show playing cards for a card game', [76, 84], {
            behind: group(-10, -2, { card: box(44, 62, BODY, { radius: 5 }) }, -14),
            outline: group(8, 2, { card: box(44, 62, BODY, { radius: 5 }) }, 8),
            pips: group(8, 2, {
                centre: poly([[0, -12], [9, 0], [0, 12], [-9, 0]], paint.solid()),
                corner: poly([[-15, -27], [-11.5, -22], [-15, -17], [-18.5, -22]], paint.solid()),
                other: poly([[15, 17], [18.5, 22], [15, 27], [11.5, 22]], paint.solid())
            }, 8)
        }, { layers: { pips: 3 } }),
        symbol('pawn', 'Pawn', 'Show a chess pawn for strategy', [48, 76], {
            outline: path('M -8 -14 C -8 -2 -15 12 -17 26 L 17 26 C 15 12 8 -2 8 -14 Z', BODY),
            head: dot(10, BODY, { cy: -25 }),
            collar: box(26, 5, BODY, { cy: -14, radius: 2.5 }),
            base: plinth(42, 26, 36)
        }, { layers: { head: 1, collar: 3 } }),
        symbol('rook', 'Rook', 'Show a chess rook or castle', [52, 84], {
            outline: path('M -13 -24 L 13 -24 L 16 26 L -16 26 Z', BODY),
            top: path('M -18 -40 L -10 -40 L -10 -34 L -4 -34 L -4 -40 L 4 -40 L 4 -34 L 10 -34 L 10 -40 L 18 -40 L 18 -27 Q 18 -24 15 -24 L -15 -24 Q -18 -24 -18 -27 Z', BODY),
            band: box(30, 5, BODY, { cy: 16, radius: 2 }),
            base: plinth(46, 26, 40)
        }, { layers: { band: 3 } }),
        symbol('knight', 'Knight', 'Show a chess knight for a bold move', [56, 88], {
            outline: path('M -16 26 C -14 12 -6 4 -2 -2 C -8 -2 -15 -2 -20 -5 C -26 -8 -26 -15 -22 -19 L -5 -34 L 0 -42 L 6 -34 C 18 -30 22 -10 18 6 C 16 14 16 20 16 26 Z', BODY),
            base: plinth(44, 26, 40),
            details: group(0, 0, { mane: path('M 7 -29 C 15 -24 17 -10 14 4', paint.line(2)), eye: dot(2.5, paint.solid(), { cx: -7, cy: -22 }) })
        }, { layers: { details: 3 } }),
        symbol('king', 'King', 'Show a chess king for the winning piece', [52, 92], {
            outline: path('M -10 -18 C -10 -4 -16 12 -18 26 L 18 26 C 16 12 10 -4 10 -18 Z', BODY),
            crown: path('M -15 -30 L 15 -30 L 11 -18 L -11 -18 Z', BODY),
            cross: poly([[-2.5, -46], [2.5, -46], [2.5, -41.5], [7, -41.5], [7, -36.5], [2.5, -36.5], [2.5, -30], [-2.5, -30], [-2.5, -36.5], [-7, -36.5], [-7, -41.5], [-2.5, -41.5]], BODY),
            base: plinth(46, 26, 40)
        }, { layers: { cross: 3 } }),
        symbol('football', 'Football', 'Show a football for soccer', [68, 68], {
            outline: dot(32, BODY),
            lines: path(seams(32), ink),
            patches: group(0, 0, { centre: poly(regular(5, 11), paint.solid()), edge: path(patches(32), paint.solid()) })
        }),
        symbol('basketball', 'Basketball', 'Show a basketball for a game on court', [68, 68], {
            outline: dot(32, BODY),
            seams: path('M 0 -32 L 0 32 M -32 0 L 32 0 M -21 -24 C -8 -12 -8 12 -21 24 M 21 -24 C 8 -12 8 12 21 24', paint.line(2))
        }),
        symbol('tennisBall', 'Tennis ball', 'Show a tennis ball for a match', [60, 60], {
            outline: dot(28, BODY),
            seam: path('M -14 -24 C -2 -10 -2 10 -14 24 M 14 -24 C 2 -10 2 10 14 24', paint.line(2.5)),
            shine: path('M -20 -6 C -21 -12 -19 -16 -15 -19', paint.line(2.5))
        }, { layers: { shine: 3 } }),
        symbol('podium', 'Podium', 'Show a winners\' podium for first, second and third', [94, 76], {
            sides: group(0, 0, { second: box(30, 34, BODY, { cx: -30, cy: 19 }), third: box(30, 24, BODY, { cx: 30, cy: 24 }) }),
            outline: box(30, 52, BODY, { cy: 10 }),
            numbers: group(0, 0, { first: mark('1', 0, 0, { size: 16 }), second: mark('2', -30, 11, { size: 14 }), third: mark('3', 30, 21, { size: 14 }) }),
            star: poly(star(10, 0, -28), BODY)
        }, { layers: { star: 3 }, texts: { first: text('first place', [[-15, -16], [15, 36]], 'bottom'), second: text('second place', [[-45, 2], [-15, 36]], 'bottom'), third: text('third place', [[15, 12], [45, 36]], 'bottom') } })
    ]
});
