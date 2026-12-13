// Construction and tools: flat clip art of hand tools, power tools, site equipment and building materials for slides,
// trade leaflets and project plans. Each is the tool's body with its other pieces (a handle, a grip) and small details.
import { box, dot, group, notation, paint, path, poly, regular, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const round = (value) => Math.round(value * 10) / 10;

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
        symbol('hammer', 'Hammer', 'Show a hammer for building or fixing things', [72, 80], {
            handle: group(-5, 0, { shaft: box(8, 60, BODY, { cy: 10, radius: 3 }) }, 30),
            outline: group(-5, 0, {
                head: path('M -10 -30 L 16 -30 L 16 -28 L 22 -28 L 22 -18 L 16 -18 L 16 -16 L -10 -16 Z', BODY),
                claw: path('M -10 -29 C -18 -30 -24 -26 -28 -18 C -22 -21 -16 -22 -10 -19 Z', BODY)
            }, 30),
            grip: group(-5, 0, { grip: box(10, 22, BODY, { cy: 28, radius: 3 }) }, 30)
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
        }, { layers: { handle: 2, latches: 3 } })
    ]
});
