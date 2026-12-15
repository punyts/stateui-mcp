// Buildings and places: flat clip art seen from the front, each its walls, its roof or trim and its doors and windows, so
// a duotone or tritone theme colours them apart.
import { box, dot, group, mark, notation, paint, path, poly, symbol } from './kit.mjs';
import { centre } from './trace.mjs';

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

// The Ferris wheel, water tower and greenhouse are traced from Pinhead (https://github.com/waysidemapping/pinhead),
// its icons dedicated to the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); the mosque
// and circus tent from Twemoji (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and other contributors
// under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): mosque (1f54c) and circus tent (1f3aa). Changed: split
// into parts drawn in this kit's colours with outlines; the wheel's cabins and hub, the tower's band, the greenhouse's
// frame and plants are added. Each is path data in the source's box (Pinhead's 15 × 15, Twemoji's 36 × 36), made
// absolute and split at its moves.
const src = {
    mosque: {
        dome: 'M 23 4.33 C 23 8.69 13.16 10.98 13.16 17.53 C 13.16 19.72 14.25 22 15.34 22 L 30.63 22 C 31.72 22 32.82 19.72 32.82 17.53 C 32.82 10.98 23 8.69 23 4.33 Z',
        hall: 'M 35 33.82 C 35 35.02 34.71 36 32.82 36 L 13.15 36 C 11.26 36 11 35.02 11 33.82 L 11 22.89 C 11 21.69 11.26 21 13.16 21 L 32.82 21 C 34.71 21 35 21.69 35 22.89 L 35 33.82 Z',
        base: 'M 23 34 C 23 35.1 22.1 36 21 36 L 3 36 C 1.9 36 1 35.1 1 34 L 1 33 C 1 31.9 1.9 31 3 31 L 21 31 C 22.1 31 23 31.9 23 33 L 23 34 Z',
        minaret: 'M 9 34 C 9 35.1 8.1 36 7 36 L 5 36 C 3.9 36 3 35.1 3 34 L 3 8 C 3 6.9 3.9 6 5 6 L 7 6 C 8.1 6 9 6.9 9 8 L 9 34 Z',
        cap: 'M 6 0.33 C 6 2.16 3.16 3.24 3.16 6 C 3.16 6.92 3.48 8 3.79 8 L 8.19 8 C 8.51 8 8.82 6.92 8.82 6 C 8.82 3.24 6 2.16 6 0.33 Z',
        bands: 'M 10 12 C 10 12.55 9.55 13 9 13 L 3 13 C 2.45 13 2 12.55 2 12 S 2.45 11 3 11 L 9 11 C 9.55 11 10 11.45 10 12 Z M 10 8 C 10 8.55 9.55 9 9 9 L 3 9 C 2.45 9 2 8.55 2 8 S 2.45 7 3 7 L 9 7 C 9.55 7 10 7.45 10 8 Z',
        doors: 'M 26 29 C 26 26 24.1 24 23 24 S 20 26 20 29 L 20 36 L 26 36 L 26 29 Z M 18 31.33 C 18 29.33 16.74 28 16 28 S 14 29.33 14 31.33 L 14 36 L 18 36 L 18 31.33 Z M 32 31.33 C 32 29.33 30.74 28 30 28 S 28 29.33 28 31.33 L 28 36 L 32 36 L 32 31.33 Z'
    },
    ferrisWheel: {
        outline: 'M 13.5 7 C 13.5 9.03 12.49 10.82 10.95 11.91 L 12 14 L 3 14 L 4.05 11.91 C 2.51 10.82 1.5 9.03 1.5 7 C 1.5 3.69 4.19 1 7.5 1 C 10.81 1 13.5 3.69 13.5 7 Z M 12.3 7.13 L 8.99 7.13 C 8.97 7.45 8.84 7.74 8.65 7.97 L 10.98 10.3 C 11.77 9.47 12.27 8.36 12.3 7.13 Z M 10.8 10.48 L 8.47 8.15 C 8.33 8.26 8.17 8.35 8 8.41 L 8 11.77 C 9.08 11.66 10.06 11.19 10.8 10.48 Z M 6.01 7.13 L 2.7 7.13 C 2.73 8.36 3.23 9.47 4.02 10.3 L 6.35 7.97 C 6.16 7.74 6.03 7.45 6.01 7.13 Z M 4.2 10.48 C 4.94 11.19 5.92 11.66 7 11.77 L 7 8.41 C 6.83 8.35 6.67 8.26 6.53 8.15 L 4.2 10.48 Z M 12.3 6.88 C 12.27 5.64 11.77 4.53 10.98 3.7 L 8.65 6.03 C 8.84 6.26 8.97 6.55 8.99 6.88 L 12.3 6.88 Z M 10.8 3.52 C 9.97 2.73 8.86 2.23 7.63 2.2 L 7.63 5.51 C 7.95 5.53 8.24 5.66 8.47 5.85 L 10.8 3.52 Z M 7.38 5.51 L 7.38 2.2 C 6.14 2.23 5.03 2.73 4.2 3.52 L 6.53 5.85 C 6.76 5.66 7.05 5.53 7.38 5.51 Z M 6.35 6.03 L 4.02 3.7 C 3.23 4.53 2.73 5.64 2.7 6.88 L 6.01 6.88 C 6.03 6.55 6.16 6.26 6.35 6.03 Z'
    },
    waterTower: {
        outline: 'M 11 8.92 L 12.11 13.35 C 12.19 13.68 11.99 14.02 11.65 14.11 C 11.32 14.19 10.98 13.99 10.89 13.65 L 9.9 9.66 C 9.41 9.84 8.82 9.94 8.12 9.98 C 8.12 9.99 8.13 9.99 8.13 10 L 8.13 13.5 C 8.13 13.85 7.85 14.13 7.5 14.13 C 7.15 14.13 6.88 13.85 6.88 13.5 L 6.88 10 C 6.88 9.99 6.88 9.99 6.88 9.98 C 6.18 9.94 5.59 9.84 5.1 9.66 L 4.11 13.65 C 4.02 13.99 3.68 14.19 3.35 14.11 C 3.01 14.02 2.81 13.68 2.89 13.35 L 4 8.92 L 4 4.5 L 11 4.5 L 11 8.92 Z',
        roof: 'M 7.5 1 L 12 3 L 12 4 L 3 4 L 3 3 L 7.5 1 Z'
    },
    greenhouse: {
        glass: 'M 11.03 4.9 L 8.19 4.9 L 8.19 1.05 L 11.03 2.73 L 11.03 4.9 Z M 12.34 3.55 L 14.57 4.9 L 12.35 4.9 L 12.34 3.55 Z M 6.86 4.9 L 3.97 4.9 L 3.97 2.72 L 6.86 1 L 6.86 4.9 Z M 2.65 4.9 L 0.45 4.9 L 2.65 3.65 L 2.65 4.9 L 2.65 4.9 Z M 0 6.2 L 2.65 6.2 L 2.65 11.43 L 0 6.22 L 0 6.2 Z M 3.97 6.2 L 6.86 6.2 L 6.86 14 L 3.97 14 L 3.97 6.2 L 3.97 6.2 Z M 8.19 6.2 L 11.03 6.2 L 11.03 14 L 8.19 14 L 8.19 6.2 Z M 12.35 6.2 L 15 6.2 L 15 6.22 L 12.35 11.42 L 12.35 6.2 Z M 0 8.74 L 2.65 13.94 L 2.65 14 L 0 14 L 0 8.74 Z M 12.35 14 L 12.35 13.94 L 15 8.74 L 15 14 L 12.35 14 Z'
    },
    circusTent: {
        base: 'M 33 33 C 33 34.1 32.1 35 31 35 L 5 35 C 3.9 35 3 34.1 3 33 L 4 21 L 32 21 L 33 33 Z',
        stripes: 'M 13 35 C 12.21 33.13 11.25 31.71 9.58 30.33 C 11.33 28.88 14.13 24.83 14.83 22.04 S 17.58 30.17 16.88 32.67 S 13 35 13 35 Z M 23.3 35 C 24.09 33.13 25.05 31.71 26.72 30.33 C 24.97 28.88 22.18 24.83 21.47 22.04 C 20.76 19.25 18.72 30.17 19.43 32.67 C 20.14 35.17 23.3 35 23.3 35 Z',
        door: 'M 23 35 L 13 35 S 15 29 15 22 L 21 22 C 21 29 23 35 23 35 Z',
        pole: 'M 17 2 L 19 2 L 19 9 L 17 9 Z',
        pennant: 'M 18.84 0.21 C 17.67 0.04 17 0.32 17 1.42 L 17 2.42 C 17 3.52 17.86 4.17 18.92 3.87 L 24.08 2.97 C 25.79 2.63 25.63 1.38 24.16 1.08 L 18.84 0.21 Z',
        scallops: 'M 3.73 24.26 C 4.18 24.72 4.81 25 5.5 25 C 6.88 25 8 23.88 8 22.5 C 8 21.94 7.81 21.42 7.49 21 L 4 21 L 3.73 24.26 Z M 32.27 24.26 L 32 21 L 28.51 21 C 28.2 21.42 28 21.94 28 22.5 C 28 23.88 29.12 25 30.5 25 C 31.19 25 31.82 24.72 32.27 24.26 Z M 12 23 A 2 2 0 1 0 16 23 A 2 2 0 1 0 12 23 Z M 20 23 A 2 2 0 1 0 24 23 A 2 2 0 1 0 20 23 Z M 8 23 A 2 2 0 1 0 12 23 A 2 2 0 1 0 8 23 Z M 24 23 A 2 2 0 1 0 28 23 A 2 2 0 1 0 24 23 Z',
        canvas: 'M 18 6 L 17.92 6.12 C 10.94 16.98 3 15.02 3 19 L 3 21.5 C 3 22.88 4.12 24 5.5 24 C 6.71 24 7.72 23.14 7.95 22 L 12 22 C 12 23.1 12.9 24 14 24 S 16 23.1 16 22 L 20 22 C 20 23.1 20.9 24 22 24 S 24 23.1 24 22 L 28.05 22 C 28.28 23.14 29.29 24 30.5 24 C 31.88 24 33 22.88 33 21.5 L 33 19 C 33 15 25 17 18 6 Z',
        bands: 'M 17.95 6.08 L 17.92 6.12 C 17.13 11.62 10.81 16.13 8 18 L 8 22 C 8 23.1 8.9 24 10 24 S 12 23.1 12 22 L 12 18 C 12.98 17.02 17.81 11.21 17.98 6.27 C 17.97 6.2 17.96 6.14 17.95 6.08 Z M 18.03 6.48 C 18.32 11.37 23.03 17.03 24 18 L 24 22 C 24 23.1 24.9 24 26 24 S 28 23.1 28 22 L 28 18 C 25.25 16.17 19.05 11.81 18.03 6.48 Z',
        centre: 'M 17.98 6.27 C 17.92 8.35 17.61 16.39 16 18 L 16 22 C 16 23.1 16.9 24 18 24 S 20 23.1 20 22 L 20 18 C 18.44 16.44 18.1 8.76 18.02 6.44 C 18.01 6.38 17.99 6.33 17.98 6.27 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);
/** A round dot of radius r at [x, y] in the source's units, as path data */
const spot = (x, y, r) => `M ${x - r} ${y} A ${r} ${r} 0 1 0 ${x + r} ${y} A ${r} ${r} 0 1 0 ${x - r} ${y} Z`;
/** The Ferris wheel's cabins: a rounded square on the rim between each pair of spokes */
const cabins = Array.from({ length: 8 }, (_, index) => {
    const a = ((22.5 + index * 45) * Math.PI) / 180;
    const x = Math.round((7.5 + 6 * Math.sin(a)) * 100) / 100;
    const y = Math.round((7 - 6 * Math.cos(a)) * 100) / 100;
    return `M ${x - 0.5} ${y - 0.8} L ${x + 0.5} ${y - 0.8} A 0.3 0.3 0 0 1 ${x + 0.8} ${y - 0.5} L ${x + 0.8} ${y + 0.5} A 0.3 0.3 0 0 1 ${x + 0.5} ${y + 0.8} L ${x - 0.5} ${y + 0.8} A 0.3 0.3 0 0 1 ${x - 0.8} ${y + 0.5} L ${x - 0.8} ${y - 0.5} A 0.3 0.3 0 0 1 ${x - 0.5} ${y - 0.8} Z`;
}).join(' ');
const mosque = art([1, 0.33, 35, 36], 2.6);
const wheel = art([0.6, 0.1, 14.4, 14], 6.4);
const waterTower = art([2.81, 1, 12.19, 14.19], 6.6);
const greenhouse = art([-0.5, 0, 15.5, 14.5], 6);
const circus = art([3, 0.04, 33, 35.17], 2.6);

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
        }, { layers: { sails: 2, hub: 3, door: 3 } }),
        symbol('mosque', 'Mosque', 'Draw a mosque for worship or a city landmark', [88, 94], {
            dome: mosque(src.mosque.dome),
            outline: group(0, 0, { hall: mosque(src.mosque.hall), base: mosque(src.mosque.base), minaret: mosque(src.mosque.minaret) }),
            trim: group(0, 0, { cap: mosque(src.mosque.cap), bands: mosque(src.mosque.bands) }),
            doors: mosque(src.mosque.doors)
        }, { layers: { dome: 2, trim: 2, doors: 3 } }),
        symbol('ferrisWheel', 'Ferris wheel', 'Draw a Ferris wheel for a fair, a park or fun', [90, 90], {
            outline: wheel(src.ferrisWheel.outline),
            cabins: wheel(cabins),
            hub: wheel(spot(7.5, 7, 1.1))
        }, { layers: { cabins: 2, hub: 3 } }),
        symbol('waterTower', 'Water tower', 'Draw a water tower for a water supply or a town', [62, 88], {
            roof: waterTower(src.waterTower.roof),
            outline: waterTower(src.waterTower.outline),
            band: waterTower('M 4 6 L 11 6 L 11 7 L 4 7 Z')
        }, { layers: { roof: 2, band: 3 } }),
        symbol('greenhouse', 'Greenhouse', 'Draw a greenhouse for growing plants or a garden centre', [96, 88], {
            outline: greenhouse('M -0.5 14.5 L -0.5 5 L 7.5 0 L 15.5 5 L 15.5 14.5 Z'),
            glass: greenhouse(src.greenhouse.glass),
            plants: greenhouse('M 5.25 14 L 5.25 12.2 C 4.2 12.3 3.9 11.2 4.1 10.5 C 4.9 10.5 5.4 11.2 5.4 12 C 5.5 11 6 10.3 6.7 10.3 C 6.9 11.2 6.6 12.3 5.55 12.2 L 5.55 14 Z M 9.45 14 L 9.45 12.2 C 8.4 12.3 8.1 11.2 8.3 10.5 C 9.100000000000001 10.5 9.600000000000001 11.2 9.600000000000001 12 C 9.7 11 10.2 10.3 10.9 10.3 C 11.100000000000001 11.2 10.8 12.3 9.75 12.2 L 9.75 14 Z')
        }, { layers: { glass: 2, plants: 3 } }),
        symbol('circusTent', 'Circus tent', 'Draw a circus tent for a show, a fair or a festival', [78, 92], {
            outline: circus(src.circusTent.base),
            panels: group(0, 0, { stripes: circus(src.circusTent.stripes), door: circus(src.circusTent.door) }),
            flag: group(0, 0, { pole: circus(src.circusTent.pole), pennant: circus(src.circusTent.pennant) }),
            roof: group(0, 0, { scallops: circus(src.circusTent.scallops), canvas: circus(src.circusTent.canvas), stripes: circus(src.circusTent.bands), centre: circus(src.circusTent.centre) })
        }, { layers: { panels: 2, flag: 3, roof: 3 } })
    ]
});
