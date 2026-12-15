// Construction and tools: flat clip art of hand tools, power tools, site equipment and building materials for slides,
// trade leaflets and project plans. Each is the tool's body with its other pieces (a handle, a grip) and small details.
import { box, dot, group, notation, paint, path, poly, regular, symbol } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const round = (value) => Math.round(value * 10) / 10;

// The bulldozer, paint roller, axe and brick trowel are traced from Pinhead (https://github.com/waysidemapping/pinhead),
// its icons dedicated to the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): bulldozer,
// paint roller, axe and brick trowel; and the hammer, shovel and screwdriver from Twemoji
// (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and other contributors under CC-BY 4.0
// (https://creativecommons.org/licenses/by/4.0/): hammer (1f528), shovel (1fa8f) and screwdriver (1fa9b). Changed: split
// into parts drawn in this kit's colours with outlines; the hammer's grip, the roller's cover and grip, the axe's edge and
// the trowel's grip are added, and the screwdriver's shine is left out. Each is path data in the source's box (Pinhead's
// 15 × 15, Twemoji's 36 × 36), made absolute and split at its moves.
const src = {
    hammer: {
        handle: 'M 29.88 33.88 C 31.05 35.05 32.9 35.1 34 34 S 35.05 31.05 33.88 29.88 L 12.12 8.12 C 10.96 6.96 9.1 6.9 8 8 S 6.96 10.96 8.12 12.12 L 29.88 33.88 Z',
        head: 'M 22 3 S 16 0 11 5 L 4 12 S 3 11 2 12 L 1 13 S 0 14 1 15 L 5 19 S 6 20 7 19 L 8 18 S 9 17 8 16 L 7.92 15.92 C 8.69 15.18 9.84 14.42 11 15 L 15 11 S 14 8 16 6 S 19 4 21 4 S 22 3 22 3 Z'
    },
    bulldozer: {
        track: 'M 10.5 9 C 12 9 12.5 10 12.5 11 C 12.5 12 12 13 10.5 13 L 2 13 C 0.5 13 0 12 0 11 C 0 10 0.5 9 2 9 L 10.5 9 Z',
        wheels: 'M 10.75 10 C 10.2 10 9.75 10.45 9.75 11 C 9.75 11.55 10.2 12 10.75 12 C 11.3 12 11.75 11.55 11.75 11 C 11.75 10.45 11.3 10 10.75 10 Z M 1.75 10 C 1.2 10 0.75 10.45 0.75 11 C 0.75 11.55 1.2 12 1.75 12 C 2.3 12 2.75 11.55 2.75 11 C 2.75 10.45 2.3 10 1.75 10 L 1.75 10 Z M 7.75 10 C 7.2 10 6.75 10.45 6.75 11 C 6.75 11.55 7.2 12 7.75 12 C 8.3 12 8.75 11.55 8.75 11 C 8.75 10.45 8.3 10 7.75 10 Z M 4.75 10 C 4.2 10 3.75 10.45 3.75 11 C 3.75 11.55 4.2 12 4.75 12 C 5.3 12 5.75 11.55 5.75 11 C 5.75 10.45 5.3 10 4.75 10 Z',
        blade: 'M 14 9 C 14 5 15.5 5 14.5 5 C 13.5 5 12.5 5.5 12.5 9 C 12.5 12.5 13.5 13 14.5 13 C 15.5 13 14 13 14 9 Z',
        window: 'M 6.4 3 C 6.9 3 7 3.5 7 3.5 C 7 3.5 7.5 6 7.5 6 L 3 6 L 3 3 C 3 3 6.4 3 6.4 3 Z',
        body: 'M 7 2 L 2.5 2 C 2.5 2 2 2 2 2.5 C 2 2.5 2 6 2 6 C 2 6 1.5 6 1.5 6 C 1.5 6 1 6 1 6.45 C 1 6.5 1 8 1 8 C 1 8.5 1.5 8.5 1.5 8.5 C 1.5 8.5 12 8.5 12 8.5 C 12 8.5 12 6 11 6 C 11 6 8.75 6 8.75 6 C 8.75 6 7.85 2.65 7.85 2.65 C 7.85 2.65 7.75 2 7 2 Z'
    },
    paintRoller: {
        outline: 'M 1 0.5 C 0.5 0.5 0 1 0 1.5 L 0 3.5 C 0 4 0.5 4.5 1 4.5 L 12 4.5 C 12.5 4.5 13 4 13 3.5 L 13 3 L 14 3 L 14 6 L 7 6 C 6.5 6 6 6.5 6 7 L 6 8 L 4.5 8 L 4.5 9.5 L 5 9.5 L 5 14.5 C 6 15 7 15 8 14.5 L 8 9.5 L 8.5 9.5 L 8.5 8 L 7 8 L 7 7 L 14 7 C 14.5 7 15 6.5 15 6 L 15 3 C 15 2.5 14.5 2 14 2 L 13 2 L 13 1.5 C 13 1 12.5 0.5 12 0.5 L 1 0.5 Z'
    },
    shovel: {
        shaft: 'M 27.46 12.21 L 12.73 26.94 A 2.76 2.76 0 0 1 8.85 27.06 A 2.76 2.76 0 0 1 9 23.18 L 23.7 8.45',
        grip: 'M 35.25 5.48 L 30.5 0.72 A 2.57 2.57 0 0 0 27 0.72 L 26.47 1.25 A 6.07 6.07 0 0 0 24.85 7.3 L 22.68 9.47 L 26.44 13.23 L 28.57 11.11 A 6.13 6.13 0 0 0 29.87 11.39 A 5.43 5.43 0 0 0 30.44 11.39 A 5.86 5.86 0 0 0 34.59 9.67 L 35.25 9 A 2.5 2.5 0 0 0 36 7.25 A 2.46 2.46 0 0 0 35.25 5.48 M 32.59 7.7 A 3 3 0 0 1 30.14 8.58 A 3.08 3.08 0 0 1 27.87 7.21 A 3.2 3.2 0 0 1 28.41 3.21 L 28.73 2.9 L 33 7.25 Z',
        socket: 'M 13.55 22.45 A 19.84 19.84 0 0 1 11.76 20.4 L 8.62 23.53 A 2.75 2.75 0 0 0 8.51 27.41 A 2.75 2.75 0 0 0 12.38 27.29 L 15.51 24.17 A 20.79 20.79 0 0 1 13.55 22.45 Z',
        blade: 'M 18.51 26.06 A 19 19 0 0 1 13.51 22.45 A 19.14 19.14 0 0 1 9.94 17.5 A 1 1 0 0 0 8.35 17.24 L 3.27 22.32 C -1 26.56 -0.08 31.86 0.55 34.07 A 2 2 0 0 0 1.93 35.45 C 4.14 36.08 9.44 36.97 13.68 32.73 L 18.76 27.65 A 1 1 0 0 0 18.51 26.06 Z',
        collar: 'M 17.39 22.28 L 13.63 18.52 L 9 23.18 A 2.76 2.76 0 0 0 8.88 27.06 A 2.76 2.76 0 0 0 12.76 26.94 Z'
    },
    axe: {
        handle: 'M 7.82 3.39 L 8.31 3.71 L 9.45 4.86 C 9.45 4.86 4.88 9.92 3.57 11.39 C 3.25 11.71 2.92 12.04 2.76 12.37 C 2.66 12.46 2.57 12.78 2.47 13.12 L 2.39 13.42 C 2.35 13.57 2.31 13.71 2.27 13.84 C 2.1 14.49 1.78 14.65 1.45 14.49 C 1.12 14.49 0.15 14 0.15 14 C 0.15 14 -0.18 13.84 0.15 13.35 C 0.31 12.86 1.45 11.06 2.27 10.24 C 3.08 9.43 4.55 7.8 6.19 6.16 C 6.35 5.67 6.51 5.18 6.51 4.86 C 6.51 4.53 6.84 4.37 7 4.2 C 7.33 4.04 7.82 3.39 7.82 3.39 Z',
        head: 'M 9.45 0.45 L 15 5.51 C 15 5.51 13.2 7.8 10.92 7.96 L 10.59 5.18 C 10.59 5.18 10.59 4.86 10.1 4.37 C 9.9 4.17 9.61 3.89 9.31 3.61 L 9.04 3.36 C 8.42 2.79 7.82 2.25 7.82 2.25 L 9.45 0.45 Z'
    },
    brickTrowel: {
        outline: 'M 4.95 9.82 L 5.59 9.06 L 6.74 10.02 C 6.96 10.2 7.27 10.17 7.45 9.96 L 7.95 9.36 L 11.35 9.97 L 14.85 1.62 C 14.94 1.42 14.88 1.18 14.71 1.04 L 14.2 0.62 C 14.04 0.48 13.8 0.46 13.61 0.58 L 5.99 5.47 L 7.19 8.72 L 7 8.94 L 5.85 7.97 C 5.64 7.79 5.33 7.82 5.15 8.03 L 4.19 9.18 C 3.97 9 3.66 9.03 3.48 9.24 L 0.27 13.07 C 0.09 13.29 0.12 13.6 0.33 13.78 L 1.1 14.42 C 1.31 14.6 1.62 14.57 1.8 14.36 L 5.01 10.53 C 5.17 10.34 5.16 10.07 5.01 9.88 L 4.95 9.82 Z',
        blade: 'M 9.82 8.68 L 9.96 6.19 L 7.53 6.76 L 7.21 5.88 L 13.74 1.69 L 10.74 8.85 L 9.82 8.68 Z'
    },
    screwdriver: {
        shaft: 'M 5.6 7.81 L 17.24 19.45 L 19.45 17.24 L 7.81 5.6 L 7 3 L 3 1 L 1 3 L 3 7 Z',
        tip: 'M 3.16 1.08 L 2.92 1.08 L 1.05 2.95 L 1.06 3.11 L 1.38 3.76 L 3.76 1.38 L 3.16 1.08 Z',
        handle: 'M 16.33 20.74 L 20.74 16.33 C 21.46 15.62 22.62 15.62 23.33 16.33 L 34.29 27.29 C 35 28 35 29.17 34.29 29.88 L 29.88 34.29 C 29.17 35 28 35 27.29 34.29 L 16.33 23.33 C 15.62 22.62 15.62 21.46 16.33 20.74 Z M 14.07 19.13 L 19.13 14.07 C 19.66 13.53 20.53 13.53 21.07 14.07 C 21.6 14.6 21.6 15.47 21.07 16.01 L 16.01 21.07 C 15.47 21.6 14.6 21.6 14.07 21.07 C 13.53 20.53 13.53 19.66 14.07 19.13 Z',
        grooves: 'M 22.04 17.62 C 22.39 17.27 22.97 17.27 23.33 17.62 L 33 27.3 C 33.36 27.65 33.36 28.23 33 28.59 C 32.65 28.94 32.07 28.94 31.71 28.59 L 22.04 18.92 C 21.68 18.56 21.68 17.98 22.04 17.62 Z M 17.62 22.04 C 17.98 21.68 18.56 21.68 18.92 22.04 L 28.59 31.71 C 28.94 32.07 28.94 32.65 28.59 33 C 28.23 33.36 27.65 33.36 27.3 33 L 17.62 23.33 C 17.27 22.97 17.27 22.39 17.62 22.04 Z M 19.26 19.11 C 19.62 18.75 20.23 18.78 20.63 19.18 L 31.26 29.81 C 31.65 30.2 31.68 30.82 31.33 31.17 C 30.97 31.53 30.36 31.5 29.97 31.1 L 19.33 20.47 C 18.94 20.07 18.91 19.46 19.26 19.11 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const hammer = art([0, 0, 35.05, 35.1], 2.2);
const dozer = art([0, 2, 15.5, 13], 6);
const roller = art([0, 0.5, 15, 15], 5);
const shovel = art([-1, 0.72, 36, 36.97], 2.3);
const axe = art([-0.18, 0.45, 15, 14.65], 5.2);
const trowel = art([0.09, 0.46, 14.94, 14.6], 5.2);
const screwdriver = art([1, 1, 35, 35], 2.4);

/** A zigzag between x1 and x2 (a lattice's diagonals) down from y1 to y2 in steps of `step` */
function zigzagDown(x1, x2, y1, y2, step) {
    const points = [];
    for (let y = y1, index = 0; y <= y2 + 0.01; y += step, index += 1) points.push(`${index === 0 ? 'M' : 'L'} ${index % 2 === 0 ? x1 : x2} ${round(y)}`);
    return points.join(' ');
}

/** A zigzag between y1 and y2 across from x1 to x2 in steps of `step` */
function zigzagAcross(y1, y2, x1, x2, step) {
    const points = [];
    for (let x = x1, index = 0; x <= x2 + 0.01; x += step, index += 1) points.push(`${index === 0 ? 'M' : 'L'} ${round(x)} ${index % 2 === 0 ? y1 : y2}`);
    return points.join(' ');
}

/** The x of a cone's side at y: the half width grows from `top` at y1 to `bottom` at y2 */
function coneX(y, y1, y2, top, bottom) {
    return round(top + ((y - y1) / (y2 - y1)) * (bottom - top));
}

/** The mortar of a brick wall w × h in `rows` rows of bricks `brick` wide, every other row offset by half a brick */
function mortar(w, h, rows, brick) {
    const rowH = h / rows;
    const parts = [];
    for (let row = 1; row < rows; row += 1) parts.push(`M ${-w / 2} ${round(-h / 2 + row * rowH)} L ${w / 2} ${round(-h / 2 + row * rowH)}`);
    for (let row = 0; row < rows; row += 1) {
        const top = round(-h / 2 + row * rowH);
        for (let x = -w / 2 + (row % 2 === 0 ? brick : brick / 2); x < w / 2 - 0.01; x += brick) parts.push(`M ${round(x)} ${top} L ${round(x)} ${round(top + rowH)}`);
    }
    return parts.join(' ');
}

const coneTop = (y) => coneX(y, -36, 30, 6, 22);

export default notation({
    key: 'construction',
    short: 'Construction',
    title: 'Construction and tools',
    industries: ['construction', 'manufacturing', 'home improvement'],
    workTypes: ['project plans', 'trade leaflets', 'site safety slides'],
    uses: ['illustrate building work, a site or a repair', 'draw hand tools, power tools and site equipment'],
    shapes: [
        symbol('hammer', 'Hammer', 'Show a hammer for building or fixing things', [77, 77], {
            handle: hammer(src.hammer.handle),
            grip: hammer('M 23.5 27.5 L 29.88 33.88 C 31.05 35.05 32.9 35.1 34 34 S 35.05 31.05 33.88 29.88 L 27.5 23.5 Z'),
            outline: hammer(src.hammer.head)
        }, { layers: { handle: 2, grip: 3 } }),
        symbol('wrench', 'Wrench', 'Show a wrench for repairs or maintenance', [88, 60], {
            outline: group(0, 0, {
                handle: box(54, 10, BODY, { cx: 0, radius: 2 }),
                ring: dot(11, BODY, { cx: -34 }),
                jaw: path('M 48 -5 L 38 -5 L 38 5 L 48 5 A 13 13 0 1 1 48 -5 Z', BODY)
            }, -25),
            hole: group(0, 0, { hex: poly(regular(6, 5.5, 30).map(([x, y]) => [x - 34, y]), paint.sunken()) }, -25),
            groove: group(0, 0, { line: path('M -18 0 L 20 0', ink) }, -25)
        }, { layers: { hole: 2, groove: 3 } }),
        symbol('handSaw', 'Hand saw', 'Show a hand saw for cutting wood', [100, 44], {
            outline: path(`M -20 -16 L 46 -4 L 46 6 ${Array.from({ length: 11 }, (_, index) => { const x = 46 - (index + 1) * 6; return `L ${x + 3} ${round(10 + (46 - x) * 0.06)} L ${x} ${round(6 + (46 - x) * 0.12)}`; }).join(' ')} L -20 14 Z`, BODY),
            handle: path('M -18 -20 L -42 -20 C -50 -20 -51 -14 -49 -8 L -43 16 C -41 21 -37 21 -32 21 L -18 21 Z', BODY),
            details: group(0, 0, { hole: path('M -38 -10 L -28 -10 C -25 -10 -24 -8 -24 -5 L -24 7 C -24 10 -26 12 -29 12 L -33 12 C -36 12 -37 10 -38 7 Z', paint.sunken()), rivets: path('M -20 -9 L -20 -9 M -20 8 L -20 8', paint.line(4)) })
        }, { layers: { handle: 2, details: 3 } }),
        symbol('powerDrill', 'Power drill', 'Show a power drill for building or fitting', [80, 60], {
            outline: group(-8, -4, {
                handle: path('M -18 -4 L -4 -4 L 0 24 L -16 24 Z', BODY),
                body: box(54, 22, BODY, { cx: -4, cy: -14, radius: 8 })
            }),
            chuck: group(-8, -4, { chuck: poly([[23, -21], [34, -18], [34, -10], [23, -7]], BODY), bit: path('M 34 -14 L 48 -14', paint.line(3)) }),
            battery: group(-8, -4, { pack: box(30, 10, BODY, { cx: -8, cy: 29, radius: 2 }) }),
            details: group(-8, -4, { trigger: box(4, 8, BODY, { cx: 2, cy: 2, radius: 1.5 }), vents: path('M -24 -19 L -24 -9 M -19 -19 L -19 -9', ink) })
        }, { layers: { chuck: 2, battery: 2, details: 3 } }),
        symbol('hardHat', 'Hard hat', 'Show a hard hat for site safety or a builder', [88, 50], {
            outline: path('M -32 15 C -32 -13 -16 -23 0 -23 C 16 -23 32 -13 32 15 Z', BODY),
            ridge: path('M -6 -22 C -8 -13 -8 3 -7 15 L 7 15 C 8 3 8 -13 6 -22 Z', BODY),
            brim: path('M -40 15 L 40 15 C 45 15 45 23 40 23 L -40 23 C -45 23 -45 15 -40 15 Z', BODY)
        }, { layers: { ridge: 3, brim: 2 } }),
        symbol('trafficCone', 'Traffic cone', 'Show a traffic cone for roadworks or caution', [64, 80], {
            outline: path('M -6 -36 Q 0 -40 6 -36 L 22 30 L -22 30 Z', BODY),
            stripes: group(0, 0, {
                upper: poly([[-coneTop(-18), -18], [coneTop(-18), -18], [coneTop(-8), -8], [-coneTop(-8), -8]], BODY),
                lower: poly([[-coneTop(6), 6], [coneTop(6), 6], [coneTop(16), 16], [-coneTop(16), 16]], BODY)
            }),
            base: box(60, 8, BODY, { cy: 34, radius: 2 })
        }, { layers: { stripes: 3, base: 2 } }),
        symbol('ladder', 'Ladder', 'Show a ladder for reaching up or climbing', [48, 96], {
            outline: group(0, 0, { left: box(5, 92, BODY, { cx: -16, radius: 2 }), right: box(5, 92, BODY, { cx: 16, radius: 2 }) }),
            rungs: group(0, 0, Object.fromEntries([-33, -15, 3, 21].map((y, index) => [`r${String.fromCharCode(97 + index)}`, box(27, 5, BODY, { cy: y, radius: 1 })]))),
            feet: group(0, 0, { left: box(9, 4, BODY, { cx: -16, cy: 46, radius: 1 }), right: box(9, 4, BODY, { cx: 16, cy: 46, radius: 1 }) })
        }, { layers: { rungs: 2, feet: 3 } }),
        symbol('towerCrane', 'Tower crane', 'Show a tower crane for a building site', [92, 100], {
            outline: group(-3, 0, {
                mast: box(10, 76, BODY, { cx: -16, cy: 6 }),
                jib: box(90, 6, BODY, { cx: 3, cy: -35 }),
                apex: poly([[-21, -38], [-11, -38], [-16, -50]], BODY),
                base: box(30, 6, BODY, { cx: -16, cy: 47, radius: 1.5 })
            }),
            truss: group(-3, 0, { lattice: path(`${zigzagDown(-21, -11, -32, 44, 8)} ${zigzagAcross(-38, -32, -42, 48, 6)}`, ink), ties: path('M -16 -50 L 46 -38 M -16 -50 L -40 -38', ink) }),
            cab: group(-3, 0, { counterweight: box(12, 10, BODY, { cx: -34, cy: -27 }), cab: box(12, 10, BODY, { cx: -5, cy: -27, radius: 1.5 }) }),
            hook: group(-3, 0, {
                cable: path('M 32 -32 L 32 10 M 32 10 L 24 16 M 32 10 L 40 16', ink),
                trolley: box(8, 4, BODY, { cx: 32, cy: -30 }),
                load: box(22, 12, BODY, { cx: 32, cy: 22, radius: 1 })
            })
        }, { layers: { truss: 1, cab: 2, hook: 3 } }),
        symbol('brickWall', 'Brick wall', 'Show a brick wall for building or a barrier', [92, 60], {
            outline: box(92, 60, BODY),
            accents: group(0, 0, { a: box(23, 12, BODY, { cx: -34.5, cy: -24 }), b: box(23, 12, BODY, { cx: 23, cy: -12 }), c: box(23, 12, BODY, { cx: -23, cy: 12 }), d: box(23, 12, BODY, { cx: 34.5, cy: 24 }) }),
            mortar: path(mortar(92, 60, 5, 23), ink)
        }, { layers: { accents: 3, mortar: 2 } }),
        symbol('toolbox', 'Toolbox', 'Show a toolbox for trades, repairs or a kit', [88, 64], {
            handle: path('M -16 -20 L -16 -28 Q -16 -31 -13 -31 L 13 -31 Q 16 -31 16 -28 L 16 -20', paint.line(4)),
            outline: group(0, 0, { box: box(84, 40, BODY, { cy: 12, radius: 3 }), lid: box(84, 14, BODY, { cy: -13, radius: 3 }) }),
            latches: group(0, 0, { left: box(8, 10, BODY, { cx: -24, cy: -6, radius: 1.5 }), right: box(8, 10, BODY, { cx: 24, cy: -6, radius: 1.5 }) })
        }, { layers: { handle: 2, latches: 3 } }),
        symbol('bulldozer', 'Bulldozer', 'Show a bulldozer for earthworks, clearing or a site', [93, 66], {
            track: dozer(src.bulldozer.track),
            outline: group(0, 0, { body: dozer(src.bulldozer.body), blade: dozer(src.bulldozer.blade) }),
            window: dozer(src.bulldozer.window),
            wheels: dozer(src.bulldozer.wheels)
        }, { layers: { track: 2, window: 2, wheels: 3 } }),
        symbol('paintRoller', 'Paint roller', 'Show a paint roller for decorating or a fresh coat', [75, 73], {
            outline: roller(src.paintRoller.outline),
            cover: roller('M 1 0.5 L 12 0.5 C 12.5 0.5 13 1 13 1.5 L 13 3.5 C 13 4 12.5 4.5 12 4.5 L 1 4.5 C 0.5 4.5 0 4 0 3.5 L 0 1.5 C 0 1 0.5 0.5 1 0.5 Z'),
            grip: roller('M 5 9.5 L 8 9.5 L 8 14.5 C 7 15 6 15 5 14.5 Z')
        }, { layers: { cover: 2, grip: 3 } }),
        symbol('shovel', 'Shovel', 'Show a shovel for digging, groundwork or gardening', [85, 83], {
            shaft: shovel(src.shovel.shaft),
            outline: group(0, 0, { blade: shovel(src.shovel.blade), socket: shovel(src.shovel.socket), collar: shovel(src.shovel.collar) }),
            grip: shovel(src.shovel.grip)
        }, { layers: { shaft: 2, grip: 3 } }),
        symbol('axe', 'Axe', 'Show an axe for chopping wood, felling or cutting back', [80, 74], {
            handle: axe(src.axe.handle),
            outline: axe(src.axe.head),
            edge: axe('M 9.45 0.45 L 15 5.51 L 14.25 6.45 L 8.75 1.25 Z')
        }, { layers: { handle: 2, edge: 3 } }),
        symbol('brickTrowel', 'Brick trowel', 'Show a trowel for bricklaying, plastering or masonry', [77, 74], {
            outline: trowel(src.brickTrowel.outline),
            blade: trowel(src.brickTrowel.blade),
            grip: trowel('M 4.95 9.82 L 5.01 9.88 C 5.16 10.07 5.17 10.34 5.01 10.53 L 1.8 14.36 C 1.62 14.57 1.31 14.6 1.1 14.42 L 0.33 13.78 C 0.12 13.6 0.09 13.29 0.27 13.07 L 3.48 9.24 C 3.66 9.03 3.97 9 4.19 9.18 Z')
        }, { layers: { blade: 2, grip: 3 } }),
        symbol('screwdriver', 'Screwdriver', 'Show a screwdriver for fitting, assembly or a repair', [82, 82], {
            shaft: group(0, 0, { rod: screwdriver(src.screwdriver.shaft), tip: screwdriver(src.screwdriver.tip) }),
            outline: screwdriver(src.screwdriver.handle),
            grooves: screwdriver(src.screwdriver.grooves)
        }, { layers: { shaft: 2, grooves: 3 } })
    ]
});
