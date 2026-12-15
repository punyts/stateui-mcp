// Game shapes: flat clip art of games and sport, dice, cards, generic chess pieces, balls and a winners' podium, each
// drawn as a body with its parts in the tone layers a duotone or tritone theme colours apart.
import { box, dot, group, mark, notation, oval, paint, path, poly, regular, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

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

// The dartboard, billiard ball, kite, joystick and slot machine are traced from Twemoji
// (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and other contributors under CC-BY 4.0
// (https://creativecommons.org/licenses/by/4.0/): direct hit (1f3af), billiards (1f3b1), kite (1fa81), joystick (1f579)
// and slot machine (1f3b0). Changed: split into parts drawn in this kit's colours with outlines; the dart's shadow is
// left out. Each is path data in Twemoji's 36 × 36 box, made absolute and split at its moves.
const src = {
    dartboard: {
        outline: 'M 0 18 A 18 18 0 1 0 36 18 A 18 18 0 1 0 0 18 Z',
        ringA: 'M 4.5 18 A 13.5 13.5 0 1 0 31.5 18 A 13.5 13.5 0 1 0 4.5 18 Z',
        ringB: 'M 8 18 A 10 10 0 1 0 28 18 A 10 10 0 1 0 8 18 Z',
        ringC: 'M 12 18 A 6 6 0 1 0 24 18 A 6 6 0 1 0 12 18 Z',
        bull: 'M 15 18 A 3 3 0 1 0 21 18 A 3 3 0 1 0 15 18 Z',
        shaft: 'M 32.8 4.49 L 21.18 17.59 C 20.81 17.95 19.5 18.47 18.67 17.63 C 17.83 16.8 18.25 15.55 18.61 15.19 L 31.82 3.5 S 32.49 2.87 32.97 3.35 S 32.8 4.48 32.8 4.48 Z',
        tip: 'M 18.29 19 C 18.04 19 17.79 18.9 17.59 18.71 C 17.2 18.32 17.2 17.69 17.59 17.3 L 18.15 16.74 C 18.54 16.35 19.17 16.35 19.56 16.74 C 19.95 17.13 19.95 17.76 19.56 18.15 L 19 18.71 C 18.8 18.9 18.55 19 18.29 19 Z',
        flights: 'M 24.02 6.98 C 23.61 9.06 24.02 11.67 24.02 11.67 L 31.07 4.28 C 31.36 2.83 30.54 0.35 29.35 0.05 C 28.16 -0.26 25.27 0.85 24.02 6.98 Z M 29.02 11.98 C 26.94 12.39 24.33 11.98 24.33 11.98 L 31.72 4.93 C 33.17 4.64 35.65 5.46 35.95 6.65 C 36.26 7.84 35.15 10.73 29.02 11.98 Z'
    },
    billiardBall: {
        outline: 'M 0 18 A 18 18 0 1 0 36 18 A 18 18 0 1 0 0 18 Z',
        spot: 'M 9 18 A 9 9 0 1 0 27 18 A 9 9 0 1 0 9 18 Z',
        number: 'M 13.7 20.2 C 13.7 18.8 14.48 17.76 15.58 17.16 C 14.76 16.56 14.25 15.76 14.25 14.65 C 14.25 12.59 15.95 11.27 18.04 11.27 C 20.08 11.27 21.86 12.57 21.86 14.65 C 21.86 15.63 21.37 16.62 20.51 17.16 C 21.7 17.76 22.39 18.85 22.39 20.2 C 22.39 22.65 20.4 24.21 18.04 24.21 C 15.62 24.21 13.7 22.56 13.7 20.2 Z M 16.45 20.03 C 16.45 20.92 16.97 21.79 18.05 21.79 C 19.05 21.79 19.65 20.92 19.65 20.03 C 19.65 18.92 19.01 18.27 18.05 18.27 C 17.03 18.27 16.45 19.04 16.45 20.03 Z M 16.78 14.93 C 16.78 15.72 17.24 16.27 18.05 16.27 C 18.85 16.27 19.33 15.72 19.33 14.93 C 19.33 14.17 18.87 13.59 18.05 13.59 C 17.22 13.59 16.78 14.17 16.78 14.93 Z'
    },
    kite: {
        outline: 'M 22.45 32.29 L 0.59 18.75 L 6.55 0.71 L 24.59 6.67 Z',
        spars: 'M 20.54 29.5 C 20.18 29.5 19.82 29.3 19.65 28.95 L 6.93 3.69 C 6.68 3.19 6.88 2.59 7.37 2.34 C 7.87 2.09 8.47 2.29 8.72 2.79 L 21.44 28.05 C 21.68 28.54 21.49 29.15 20.99 29.39 C 20.85 29.47 20.69 29.5 20.54 29.5 Z M 3.12 18.48 C 2.75 18.48 2.4 18.28 2.23 17.93 C 1.98 17.44 2.18 16.84 2.67 16.59 L 21.62 7.05 C 22.11 6.8 22.71 7 22.96 7.49 C 23.21 7.98 23.01 8.59 22.52 8.83 L 3.57 18.37 C 3.42 18.45 3.27 18.48 3.12 18.48 Z',
        string: 'M 27.37 35.34 C 24.93 35.34 22.85 34.07 21.17 31.56 C 20.86 31.1 20.99 30.48 21.45 30.17 C 21.9 29.86 22.52 29.99 22.83 30.45 C 24.4 32.79 26.19 33.67 28.48 33.23 C 29.42 33.04 30.27 32.25 30.75 31.09 C 31.45 29.4 31.22 27.43 30.13 25.81 C 28.12 22.84 27.35 19.02 28.06 15.6 C 28.68 12.65 30.3 10.26 32.76 8.7 C 33.23 8.4 33.85 8.54 34.14 9 C 34.44 9.47 34.3 10.09 33.83 10.38 C 31.32 11.98 30.37 14.33 30.02 16.01 C 29.42 18.91 30.08 22.16 31.79 24.69 C 33.25 26.86 33.55 29.54 32.6 31.86 C 31.86 33.63 30.47 34.88 28.86 35.19 C 28.35 35.29 27.85 35.34 27.37 35.34 Z',
        bows: 'M 31.53 30.99 C 30.75 28.51 28.73 26.51 27.38 28.92 C 26.03 31.31 28.42 32.37 31.09 31.66 C 31.87 34.14 33.9 36.14 35.25 33.73 C 36.59 31.34 34.21 30.28 31.53 30.99 Z M 30.11 23.95 C 32.48 25.02 35.32 24.83 34.42 22.22 C 33.52 19.63 31.14 20.71 29.9 23.18 C 27.52 22.12 24.69 22.31 25.59 24.91 C 26.49 27.51 28.87 26.43 30.11 23.95 Z M 28.85 17.36 C 30.2 19.58 32.65 21.03 33.38 18.37 C 34.11 15.73 31.54 15.27 29.11 16.61 C 27.76 14.38 25.31 12.93 24.58 15.59 C 23.85 18.24 26.42 18.7 28.85 17.36 Z M 31.74 10.8 C 31.61 13.4 32.82 15.98 34.92 14.19 C 37.01 12.41 35.15 10.59 32.39 10.33 C 32.52 7.73 31.31 5.15 29.21 6.94 C 27.12 8.72 28.98 10.54 31.74 10.8 Z'
    },
    joystick: {
        shaft: 'M 16 9 L 20 9 L 20 26 L 16 26 Z',
        fire: 'M 10 24.5 C 10 25.33 9.33 26 8.5 26 L 5.5 26 C 4.67 26 4 25.33 4 24.5 S 4.67 23 5.5 23 L 8.5 23 C 9.33 23 10 23.67 10 24.5 Z',
        base: 'M 34 33 C 34 34.1 33.1 35 32 35 L 4 35 C 2.9 35 2 34.1 2 33 L 2 27 C 2 25.9 2.9 25 4 25 L 32 25 C 33.1 25 34 25.9 34 27 L 34 33 Z',
        feet: 'M 10 34.5 C 10 35.33 9.33 36 8.5 36 L 5.5 36 C 4.67 36 4 35.33 4 34.5 S 4.67 33 5.5 33 L 8.5 33 C 9.33 33 10 33.67 10 34.5 Z M 32 34.5 C 32 35.33 31.33 36 30.5 36 L 27.5 36 C 26.67 36 26 35.33 26 34.5 S 26.67 33 27.5 33 L 30.5 33 C 31.33 33 32 33.67 32 34.5 Z',
        ball: 'M 13 7 A 5 5 0 1 0 23 7 A 5 5 0 1 0 13 7 Z',
        boot: 'M 25 26 C 25 27.1 24.1 28 23 28 L 13 28 C 11.9 28 11 27.1 11 26 L 11 25 C 11 23.9 14.9 19 16 19 L 20 19 C 21.1 19 25 23.9 25 25 L 25 26 Z',
        stripe: 'M 33 28 C 33 28.55 32.55 29 32 29 L 4 29 C 3.45 29 3 28.55 3 28 C 3 27.45 3.45 27 4 27 L 32 27 C 32.55 27 33 27.45 33 28 Z'
    },
    slotMachine: {
        outline: 'M 36 27 C 36 29.21 34.21 31 32 31 L 4 31 C 1.79 31 0 29.21 0 27 L 0 9 C 0 6.79 1.79 5 4 5 L 32 5 C 34.21 5 36 6.79 36 9 L 36 27 Z',
        reels: 'M 11 24 C 11 26.21 10.21 27 8 27 L 4 27 C 1.79 27 1 26.21 1 24 L 1 12 C 1 9.79 1.79 9 4 9 L 8 9 C 10.21 9 11 9.79 11 12 L 11 24 Z M 23 24 C 23 26.21 22.21 27 20 27 L 16 27 C 13.79 27 13 26.21 13 24 L 13 12 C 13 9.79 13.79 9 16 9 L 20 9 C 22.21 9 23 9.79 23 12 L 23 24 Z M 35 24 C 35 26.21 34.21 27 32 27 L 28 27 C 25.79 27 25 26.21 25 24 L 25 12 C 25 9.79 25.79 9 28 9 L 32 9 C 34.21 9 35 9.79 35 12 L 35 24 Z',
        band: 'M 1 13 L 11 13 L 11 23 L 1 23 Z M 13 13 L 23 13 L 23 23 L 13 23 Z M 25 13 L 35 13 L 35 23 L 25 23 Z',
        sevens: 'M 30.8 15.69 L 27.98 15.69 C 27.39 15.69 27.17 15.3 27.17 14.93 C 27.17 14.54 27.38 14.17 27.98 14.17 L 31.96 14.17 C 32.52 14.17 32.75 14.67 32.75 14.96 C 32.75 15.18 32.63 15.41 32.5 15.68 L 29.77 21.23 C 29.46 21.84 29.34 22.07 28.85 22.07 C 28.24 22.07 27.94 21.6 27.94 21.28 C 27.94 21.15 27.97 21.05 28.04 20.9 L 30.8 15.68 Z M 18.8 15.69 L 15.98 15.69 C 15.39 15.69 15.17 15.3 15.17 14.93 C 15.17 14.54 15.37 14.17 15.98 14.17 L 19.96 14.17 C 20.52 14.17 20.75 14.67 20.75 14.96 C 20.75 15.18 20.63 15.41 20.5 15.68 L 17.77 21.23 C 17.46 21.84 17.34 22.07 16.85 22.07 C 16.24 22.07 15.94 21.6 15.94 21.28 C 15.94 21.15 15.97 21.05 16.05 20.9 L 18.8 15.68 Z M 6.8 15.69 L 3.98 15.69 C 3.39 15.69 3.17 15.3 3.17 14.93 C 3.17 14.54 3.37 14.17 3.98 14.17 L 7.96 14.17 C 8.52 14.17 8.75 14.67 8.75 14.96 C 8.75 15.18 8.63 15.41 8.5 15.68 L 5.77 21.23 C 5.46 21.85 5.34 22.07 4.85 22.07 C 4.24 22.07 3.93 21.6 3.93 21.29 C 3.93 21.15 3.97 21.05 4.05 20.9 L 6.8 15.68 Z',
        tops: 'M 3.06 9 C 3.02 9.16 3 9.33 3 9.5 C 3 10.88 4.34 12 6 12 S 9 10.88 9 9.5 C 9 9.33 8.98 9.16 8.94 9 L 3.06 9 Z M 15.06 9 C 15.02 9.16 15 9.33 15 9.5 C 15 10.88 16.34 12 18 12 C 19.66 12 21 10.88 21 9.5 C 21 9.33 20.98 9.16 20.94 9 L 15.06 9 Z M 27.06 9 C 27.02 9.16 27 9.33 27 9.5 C 27 10.88 28.34 12 30 12 S 33 10.88 33 9.5 C 33 9.33 32.98 9.16 32.94 9 L 27.06 9 Z',
        bottoms: 'M 8.82 27 C 8.93 26.84 9 26.68 9 26.5 C 9 25.67 7.66 25 6 25 S 3 25.67 3 26.5 C 3 26.68 3.07 26.84 3.18 27 L 8.82 27 Z M 20.82 27 C 20.93 26.84 21 26.68 21 26.5 C 21 25.67 19.66 25 18 25 C 16.34 25 15 25.67 15 26.5 C 15 26.68 15.07 26.84 15.18 27 L 20.82 27 Z M 32.82 27 C 32.93 26.84 33 26.68 33 26.5 C 33 25.67 31.66 25 30 25 S 27 25.67 27 26.5 C 27 26.68 27.07 26.84 27.18 27 L 32.82 27 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);
const dart = art([0, 0, 36, 36], 2);
const billiard = art([0, 0, 36, 36], 1.8);
const kite = art([0.59, 0.71, 37.01, 36.14], 2.4);
const stick = art([2, 2, 34, 36], 2.3);
const slot = art([0, 5, 36, 31], 2.6);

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
        }, { layers: { star: 3 }, texts: { first: text('first place', [[-15, -16], [15, 36]], 'bottom'), second: text('second place', [[-45, 2], [-15, 36]], 'bottom'), third: text('third place', [[15, 12], [45, 36]], 'bottom') } }),
        symbol('dartboard', 'Dartboard', 'Show a dartboard for darts, a target or hitting a goal', [72, 72], {
            outline: dart(src.dartboard.outline),
            rings: group(0, 0, { outer: dart(src.dartboard.ringA), middle: dart(src.dartboard.ringB), inner: dart(src.dartboard.ringC), bull: dart(src.dartboard.bull) }),
            dart: group(0, 0, { shaft: dart(src.dartboard.shaft), tip: dart(src.dartboard.tip), flights: dart(src.dartboard.flights) })
        }, { layers: { rings: 2, dart: 3 } }),
        symbol('billiardBall', 'Billiard ball', 'Show an eight ball for pool, billiards or a bar game', [66, 66], {
            outline: billiard(src.billiardBall.outline),
            spot: billiard(src.billiardBall.spot),
            number: billiard(src.billiardBall.number)
        }, { layers: { spot: 2, number: 3 } }),
        symbol('kite', 'Kite', 'Show a kite for play outdoors, wind or a holiday', [88, 86], {
            outline: kite(src.kite.outline),
            spars: kite(src.kite.spars),
            tail: group(0, 0, { string: kite(src.kite.string), bows: kite(src.kite.bows) })
        }, { layers: { spars: 2, tail: 3 } }),
        symbol('joystick', 'Joystick', 'Show a joystick for video games or an arcade', [74, 78], {
            stick: group(0, 0, { shaft: stick(src.joystick.shaft), fire: stick(src.joystick.fire) }),
            outline: group(0, 0, { base: stick(src.joystick.base), feet: stick(src.joystick.feet), boot: stick(src.joystick.boot) }),
            knob: group(0, 0, { stripe: stick(src.joystick.stripe), ball: stick(src.joystick.ball) })
        }, { layers: { stick: 2, knob: 3 } }),
        symbol('slotMachine', 'Slot machine', 'Show a slot machine for a casino, luck or a jackpot', [94, 68], {
            outline: slot(src.slotMachine.outline),
            reels: group(0, 0, { drums: slot(src.slotMachine.reels), band: slot(src.slotMachine.band) }),
            symbols: group(0, 0, { sevens: slot(src.slotMachine.sevens), tops: slot(src.slotMachine.tops), bottoms: slot(src.slotMachine.bottoms) })
        }, { layers: { reels: 2, symbols: 3 } })
    ]
});
