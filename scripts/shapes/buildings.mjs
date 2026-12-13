// Buildings and places: flat clip art seen from the front, each its walls, its roof or trim and its doors and windows, so
// a duotone or tritone theme colours them apart.
import { box, dot, group, mark, notation, paint, path, poly, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };

/** Rectangles w × h at the centres, as one path */
function rects(centres, w, h) {
    return centres.map(([cx, cy]) => `M ${cx - w / 2} ${cy - h / 2} L ${cx + w / 2} ${cy - h / 2} L ${cx + w / 2} ${cy + h / 2} L ${cx - w / 2} ${cy + h / 2} Z`).join(' ');
}

/** A grid of centres: the xs by the ys */
const grid = (xs, ys) => ys.flatMap((y) => xs.map((x) => [x, y]));

/** The points of a crenellated top from x0 to x1 at height top: n merlons with notches `depth` deep between them */
function crenels(x0, x1, top, n, depth) {
    const gap = 2.5;
    const merlon = (x1 - x0 - gap * (n - 1)) / n;
    const points = [];
    for (let index = 0; index < n; index += 1) {
        const left = x0 + index * (merlon + gap);
        points.push([left, top], [left + merlon, top]);
        if (index < n - 1) points.push([left + merlon, top + depth], [left + merlon + gap, top + depth]);
    }
    return points;
}

const castleWall = [
    [-46, 36], ...crenels(-46, -26, -34, 3, 5), [-26, -12], ...crenels(-26, 26, -12, 5, 5), [26, -34], ...crenels(26, 46, -34, 3, 5).slice(1), [46, 36]
];

export default notation({
    key: 'buildings',
    short: 'Building',
    title: 'Buildings and places',
    industries: ['real estate', 'construction', 'travel', 'education', 'all'],
    workTypes: ['illustrations', 'maps', 'infographics', 'site plans'],
    uses: ['mark a place, venue or site on a map or plan', 'draw houses, offices, shops, schools and landmarks'],
    shapes: [
        symbol('house', 'House', 'Draw a house for a home or a residence', [80, 72], {
            chimney: box(8, 16, BODY, { cx: 18, cy: -22 }),
            outline: box(56, 40, BODY, { cy: 15 }),
            roof: poly([[-36, -3], [0, -35], [36, -3]], BODY),
            windows: path(rects([[-14, 10]], 12, 12) + ' M -14 4 L -14 16 M -20 10 L -8 10', BODY),
            door: box(12, 20, BODY, { cx: 12, cy: 25 })
        }, { layers: { chimney: 2, door: 3 } }),
        symbol('apartmentBlock', 'Apartment block', 'Draw an apartment block for flats or housing', [64, 96], {
            outline: box(52, 88, BODY, { cy: 3 }),
            roof: box(58, 6, BODY, { cy: -44 }),
            windows: path(rects(grid([-14, 0, 14], [-30, -16, -2, 12, 26]), 8, 8), BODY),
            door: box(12, 12, BODY, { cy: 41 })
        }, { layers: { door: 3 } }),
        symbol('officeTower', 'Office tower', 'Draw an office tower for a company or city', [60, 104], {
            antenna: path('M 0 -40 L 0 -52', paint.line(2)),
            outline: path('M -22 50 L -22 -30 L -14 -30 L -14 -40 L 14 -40 L 14 -30 L 22 -30 L 22 50 Z', BODY),
            windows: path(rects([[-14.5, 6], [-5, 6], [5, 6], [14.5, 6]], 4, 52) + ' ' + rects([[-5, -30], [5, -30]], 4, 10), BODY),
            door: box(14, 10, BODY, { cy: 45 })
        }, { layers: { antenna: 1, door: 3 } }),
        symbol('factory', 'Factory', 'Draw a factory for manufacturing or industry', [104, 80], {
            chimneys: path(rects([[25, -10]], 10, 28) + ' ' + rects([[40, -7]], 9, 22), BODY),
            outline: path('M -50 38 L -50 4 L -30 -8 L -30 4 L -10 -8 L -10 4 L 10 -8 L 10 4 L 50 4 L 50 38 Z', BODY),
            windows: path(rects([[-38, 16], [-22, 16], [-6, 16], [10, 16]], 10, 8) + ' ' + rects([[34, 27]], 14, 22), BODY),
            smoke: path('M 25 -28 C 20 -31 30 -35 25 -40 M 40 -22 C 35 -25 45 -29 40 -34', paint.line(1.5))
        }, { layers: { smoke: 3 } }),
        symbol('warehouse', 'Warehouse', 'Draw a warehouse for storage or stock', [104, 62], {
            outline: path('M -50 30 L -50 -6 L 0 -28 L 50 -6 L 50 30 Z', BODY),
            doors: path(rects([[-20, 16], [20, 16]], 26, 28), BODY),
            slats: path('M -33 8 L -7 8 M -33 15 L -7 15 M -33 22 L -7 22 M 7 8 L 33 8 M 7 15 L 33 15 M 7 22 L 33 22', paint.line(1.5))
        }, { layers: { slats: 3 } }),
        symbol('shop', 'Shop', 'Draw a shop for retail or a store front', [100, 76], {
            sign: box(44, 10, BODY, { cy: -32, radius: 2 }),
            outline: box(80, 46, BODY, { cy: 13 }),
            awning: path('M -44 -27 L 44 -27 L 48 -10 A 8 6 0 0 1 32 -10 A 8 6 0 0 1 16 -10 A 8 6 0 0 1 0 -10 A 8 6 0 0 1 -16 -10 A 8 6 0 0 1 -32 -10 A 8 6 0 0 1 -48 -10 Z', BODY),
            stripes: path('M -29 -27 L -32 -10 M -15 -27 L -16 -10 M 0 -27 L 0 -10 M 15 -27 L 16 -10 M 29 -27 L 32 -10', paint.line(1.5)),
            windows: path(rects([[-14, 14]], 36, 20) + ' ' + rects([[23, 21]], 16, 26), BODY)
        }, { layers: { sign: 1, stripes: 3 } }),
        symbol('hospital', 'Hospital', 'Draw a hospital for health care or a clinic', [100, 64], {
            wings: path(rects([[-38, 12], [38, 12]], 20, 36), BODY),
            outline: box(56, 60, BODY, { cy: 0 }),
            windows: path(rects([[-38, 6], [38, 6]], 10, 8) + ' ' + rects([[0, 22]], 14, 16), BODY),
            cross: path('M -3.5 -24 L 3.5 -24 L 3.5 -17.5 L 10 -17.5 L 10 -10.5 L 3.5 -10.5 L 3.5 -4 L -3.5 -4 L -3.5 -10.5 L -10 -10.5 L -10 -17.5 L -3.5 -17.5 Z', BODY)
        }, { layers: { wings: 1, cross: 3 } }),
        symbol('school', 'School', 'Draw a school for education or a campus', [100, 80], {
            outline: path('M -46 36 L -46 5 L -18 5 L -18 -10 L 0 -24 L 18 -10 L 18 5 L 46 5 L 46 36 Z', BODY),
            windows: path(rects([[-36, 18], [-26, 18], [26, 18], [36, 18]], 7, 10) + ' ' + rects([[0, 25]], 16, 22) + ' M 0 14 L 0 36', BODY),
            bell: dot(5, BODY, { cy: -9 }),
            flag: group(0, 0, { pole: path('M 0 -24 L 0 -40', paint.line(1.5)), pennant: poly([[0, -40], [14, -36], [0, -32]], BODY) })
        }, { layers: { bell: 3, flag: 3 } }),
        symbol('bank', 'Bank', 'Draw a bank for finance or a public institution', [96, 76], {
            outline: path('M -44 -14 L 0 -36 L 44 -14 Z M -42 -14 L 42 -14 L 42 -8 L -42 -8 Z M -42 25 L 42 25 L 42 31 L -42 31 Z M -46 31 L 46 31 L 46 37 L -46 37 Z', BODY),
            columns: path(rects([[-32, 8.5], [-16, 8.5], [0, 8.5], [16, 8.5], [32, 8.5]], 8, 33), BODY),
            emblem: dot(4.5, BODY, { cy: -21 })
        }, { layers: { emblem: 3 } }),
        symbol('church', 'Church', 'Draw a church for worship or a chapel', [72, 100], {
            outline: path('M -30 48 L -30 8 L -12 -4 L -12 -20 L 0 -36 L 12 -20 L 12 -4 L 30 8 L 30 48 Z', BODY),
            windows: path('M -20 36 L -20 24 A 3 3 0 0 1 -14 24 L -14 36 Z M 14 36 L 14 24 A 3 3 0 0 1 20 24 L 20 36 Z M -7 48 L -7 36 A 7 7 0 0 1 7 36 L 7 48 Z', BODY),
            rose: dot(5, BODY, { cy: -9 }),
            cross: path('M 0 -36 L 0 -50 M -5 -45 L 5 -45', paint.line(2))
        }, { layers: { rose: 3, cross: 3 } }),
        symbol('castle', 'Castle', 'Draw a castle for history, a fort or a fairy tale', [96, 88], {
            outline: group(0, 5, { walls: poly(castleWall, BODY) }),
            gate: group(0, 5, { arch: path('M -10 36 L -10 20 A 10 10 0 0 1 10 20 L 10 36 Z', BODY), slits: path(rects([[-36, -12], [36, -12]], 4, 10), BODY) }),
            flag: group(0, 5, { pole: path('M -36 -34 L -36 -46', paint.line(1.5)), pennant: poly([[-36, -46], [-24, -42.5], [-36, -39]], BODY) })
        }, { layers: { flag: 3 } }),
        symbol('lighthouse', 'Lighthouse', 'Draw a lighthouse for a coast or guidance', [72, 96], {
            outline: poly([[-12, -17], [12, -17], [18, 41], [-18, 41]], BODY),
            stripes: path('M -14 1 L 14 1 L 15 11 L -15 11 Z M -16 23 L 16 23 L 17 33 L -17 33 Z', BODY),
            lantern: box(20, 14, BODY, { cy: -25 }),
            roof: poly([[-14, -32], [0, -43], [14, -32]], BODY),
            gallery: box(30, 4, BODY, { cy: -17 }),
            beams: path('M -14 -27 L -32 -32 M -14 -23 L -32 -18 M 14 -27 L 32 -32 M 14 -23 L 32 -18', paint.line(1.5)),
            base: box(44, 6, BODY, { cy: 44, radius: 3 })
        }, { layers: { lantern: 3, roof: 1, gallery: 1, beams: 3, base: 1 } }),
        symbol('bridge', 'Bridge', 'Draw a bridge for a crossing or a connection', [110, 60], {
            cables: path('M -54 6 Q -40 -10 -28 -28 Q 0 14 28 -28 Q 40 -10 54 6 M -14 -12 L -14 7 M 0 -7 L 0 7 M 14 -12 L 14 7', paint.line(1.5)),
            towers: path(rects([[-28, -4], [28, -4]], 6, 52), BODY),
            outline: box(108, 6, BODY, { cy: 10 }),
            water: path('M -50 27 Q -44 23 -38 27 T -26 27 T -14 27 T -2 27 T 10 27 T 22 27 T 34 27 T 46 27', paint.line(1.5))
        }, { layers: { cables: 3, water: 3 } }),
        symbol('tent', 'Tent', 'Draw a tent for camping or an outdoor event', [96, 70], {
            outline: poly([[-44, 33], [0, -27], [44, 33]], BODY),
            door: poly([[0, -15], [-13, 33], [13, 33]], BODY),
            flap: poly([[0, -15], [13, 33], [24, 33]], BODY),
            pole: path('M 0 -27 L 0 -34 M -48 33 L 48 33', paint.line(1.5))
        }, { layers: { flap: 3, pole: 1 } }),
        symbol('barn', 'Barn', 'Draw a barn for a farm or the countryside', [88, 88], {
            outline: path('M -36 42 L -36 -4 L -25 -25 L 0 -37 L 25 -25 L 36 -4 L 36 42 Z', BODY),
            roof: path('M -42 -2 L -28 -29 L 0 -43 L 28 -29 L 42 -2 L 36 -2 L 24 -24 L 0 -36 L -24 -24 L -36 -2 Z', BODY),
            door: group(0, 0, { frame: box(30, 34, BODY, { cy: 25 }), braces: path('M -15 8 L 15 42 M 15 8 L -15 42', paint.line(1.5)) }),
            loft: path(rects([[0, -16]], 14, 12) + ' M 0 -22 L 0 -10', BODY)
        }, { layers: { roof: 2, door: 2, loft: 3 } }),
        symbol('skylineRow', 'Skyline', 'Draw a city skyline for urban life', [110, 88], {
            back: path(rects([[-32, 6]], 14, 68) + ' ' + rects([[14, 2]], 14, 80) + ' ' + rects([[44, 12]], 12, 60), BODY),
            outline: poly([[-54, 42], [-54, 8], [-42, 8], [-42, -8], [-24, -8], [-24, 16], [-10, 16], [-10, -22], [6, -22], [6, 4], [22, 4], [22, -10], [36, -10], [36, 14], [54, 14], [54, 42]], BODY),
            windows: path(rects(grid([-37, -29], [0, 10, 20, 30]), 4, 5) + ' ' + rects(grid([-5, 1], [-14, -4, 6, 16, 26]), 4, 5) + ' ' + rects(grid([25, 33], [-2, 8, 18, 28]), 4, 5), BODY),
            antenna: path('M 14 -38 L 14 -46', paint.line(2))
        }, { layers: { back: 2, windows: 3, antenna: 2 } }),
        symbol('stadium', 'Stadium', 'Draw a stadium for sport or a big event', [104, 64], {
            outline: { component: 'ellipse', cx: 0, cy: 0, rx: 50, ry: 30, ...BODY },
            tiers: { component: 'ellipse', cx: 0, cy: 0, rx: 41, ry: 23, ...paint.line(1) },
            field: box(58, 28, BODY, { radius: 12 }),
            markings: path('M 0 -14 L 0 14 M 6 0 A 6 6 0 1 0 -6 0 A 6 6 0 1 0 6 0', paint.line(1.2))
        }, { layers: { tiers: 1, field: 2, markings: 3 } }),
        symbol('museum', 'Museum', 'Draw a museum for culture, art or history', [96, 88], {
            dome: path('M -18 -24 A 18 18 0 0 1 18 -24 Z M 0 -42 L 0 -48', BODY),
            outline: path('M -40 -24 L 40 -24 L 40 -16 L -40 -16 Z M -38 24 L 38 24 L 38 30 L -38 30 Z M -44 30 L 44 30 L 44 36 L -44 36 Z M -48 36 L 48 36 L 48 42 L -48 42 Z', BODY),
            columns: path(rects([[-31, 4], [-17, 4], [17, 4], [31, 4]], 7, 40), BODY),
            door: path('M -8 24 L -8 -2 A 8 8 0 0 1 8 -2 L 8 24 Z', BODY)
        }, { layers: { dome: 2, door: 3 } }),
        symbol('hotel', 'Hotel', 'Draw a hotel for travel or a stay', [72, 100], {
            outline: box(52, 80, BODY, { cy: 8 }),
            windows: path(rects(grid([-14, 0, 14], [-22, -8, 6, 20]), 8, 8), BODY),
            canopy: path('M -18 34 L 18 34 L 22 40 L -22 40 Z M -8 40 L -8 48 L 8 48 L 8 40', BODY),
            sign: group(0, -40, { board: box(24, 16, BODY, { radius: 3 }), letter: mark('H', 0, 0.5, { size: 12, weight: 700 }) })
        }, { layers: { canopy: 2, sign: 3 } }),
        symbol('fuelStation', 'Fuel station', 'Draw a fuel station for driving or a stop', [100, 80], {
            canopy: box(96, 10, BODY, { cy: -33, radius: 2 }),
            pillars: path(rects([[-40, 3], [40, 3]], 6, 62), BODY),
            outline: path('M -14 34 L -14 -14 Q -14 -18 -10 -18 L 10 -18 Q 14 -18 14 -14 L 14 34 Z M -18 34 L 18 34 L 18 38 L -18 38 Z', BODY),
            display: box(18, 10, BODY, { cy: -8, radius: 1.5 }),
            hose: path('M 14 4 L 20 4 Q 24 4 24 8 L 24 24 Q 24 28 28 28 L 28 18 L 32 14', paint.line(2))
        }, { layers: { canopy: 2, pillars: 2, display: 3, hose: 3 } }),
        symbol('windmill', 'Windmill', 'Draw an old windmill with sails for the country', [80, 96], {
            outline: path('M -10 -16 L 10 -16 L 18 46 L -18 46 Z M -12 -16 L 0 -28 L 12 -16 Z', BODY),
            sails: group(0, -20, Object.fromEntries([45, 135, 225, 315].map((turn, index) => [`s${'abcd'[index]}`, group(0, 0, {
                sail: box(10, 30, BODY, { cx: 3, cy: -22 }),
                arm: path('M 0 -4 L 0 -38 M -2 -14 L 8 -14 M -2 -22 L 8 -22 M -2 -30 L 8 -30', paint.line(1.2))
            }, turn)]))),
            hub: dot(3.5, BODY, { cy: -20 }),
            door: path('M -6 46 L -6 36 A 6 6 0 0 1 6 36 L 6 46 Z', BODY)
        }, { layers: { sails: 2, hub: 3, door: 3 } })
    ]
});
