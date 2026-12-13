// Maps and geography: flat clip art of globes, maps, routes and markers for slides, travel pages and lessons. The land
// shapes are invented blobs, never a real country. Text slots sit where a person writes a place name.
import { box, dot, group, mark, notation, oval, paint, path, poly, segment, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const OPEN = { ...ink, fill: 'transparent' };
const DASH = { ...paint.line(2), dash: [4, 3] };
const round = (value) => Math.round(value * 10) / 10;

/** A map pin whose tip is at [cx, ty] and whose head has radius r */
function pin(cx, ty, r) {
    const p = (x, y) => `${round(cx + x)} ${round(ty + y)}`;
    return `M ${p(0, 0)} C ${p(-r * 0.5, -r * 0.8)} ${p(-r, -r * 1.3)} ${p(-r, -r * 2)} A ${r} ${r} 0 1 1 ${p(r, -r * 2)} C ${p(r, -r * 1.3)} ${p(r * 0.5, -r * 0.8)} ${p(0, 0)} Z`;
}

/** A closed wavy loop around [cx, cy]: radius r across (times `wide`), wobbling, as polygon points */
function loop(r, cx = 0, cy = 0, wide = 1.3) {
    return Array.from({ length: 48 }, (_, index) => {
        const angle = (index / 48) * Math.PI * 2;
        const radius = r * (1 + 0.14 * Math.sin(3 * angle + 0.6) + 0.07 * Math.cos(2 * angle));
        return [round(cx + radius * Math.cos(angle) * wide), round(cy + radius * Math.sin(angle))];
    });
}

export default notation({
    key: 'maps',
    short: 'Maps',
    title: 'Maps and geography',
    industries: ['travel', 'education', 'logistics'],
    workTypes: ['travel guides', 'geography lessons', 'location slides'],
    uses: ['illustrate a place, a route or a journey', 'draw maps, globes and location markers'],
    shapes: [
        symbol('globe', 'Globe', 'Show the world, travel or a global reach', [76, 88], {
            outline: dot(34, BODY, { cy: -10 }),
            land: group(0, 0, {
                west: path('M -24 -32 C -16 -38 -6 -36 -4 -28 C -2 -22 -10 -20 -12 -14 C -14 -8 -10 -2 -14 2 C -20 2 -22 -8 -26 -12 C -30 -18 -29 -27 -24 -32 Z', BODY),
                east: path('M 6 -16 C 14 -22 26 -16 28 -6 C 30 4 22 8 20 16 C 16 20 10 16 10 8 C 10 2 2 -2 2 -8 C 2 -12 4 -14 6 -16 Z', BODY)
            }),
            grid: group(0, 0, {
                meridian: oval(30, 68, OPEN, { cy: -10 }),
                axis: segment([0, -44], [0, 24], ink),
                parallels: path('M -34 -10 L 34 -10 M -29.4 -27 L 29.4 -27 M -29.4 7 L 29.4 7', ink)
            }),
            stand: group(0, 0, {
                arc: path('M -28.3 18.3 A 40 40 0 0 0 28.3 18.3', paint.line(3)),
                stem: box(6, 8, BODY, { cy: 34 }),
                base: box(36, 6, BODY, { cy: 41, radius: 2 })
            })
        }, { layers: { land: 2, grid: 3, stand: 2 } }),
        symbol('foldedMap', 'Folded map', 'Show a paper map for planning a trip', [92, 70], {
            outline: poly([[-45, -28], [-15, -34], [15, -28], [45, -34], [45, 28], [15, 34], [-15, 28], [-45, 34]], BODY),
            panel: poly([[-15, -34], [15, -28], [15, 34], [-15, 28]], paint.sunken()),
            route: path('M -36 18 C -24 4 -12 16 0 4 C 10 -6 20 2 30 -14', DASH),
            marks: group(0, 0, { start: dot(3.5, paint.solid(), { cx: -36, cy: 18 }), cross: path('M 26 -18 L 34 -10 M 34 -18 L 26 -10', paint.line(2.5)) })
        }, { layers: { panel: 2, route: 3, marks: 3 } }),
        symbol('compassRose', 'Compass rose', 'Show directions or which way north is', [84, 84], {
            outline: dot(28, BODY),
            minor: poly([[0, -15], [3, -3], [15, 0], [3, 3], [0, 15], [-3, 3], [-15, 0], [-3, -3]].map(([x, y]) => [round((x - y) * 0.7071), round((x + y) * 0.7071)]), BODY),
            star: poly([[0, -25], [5, -5], [25, 0], [5, 5], [0, 25], [-5, 5], [-25, 0], [-5, -5]], BODY),
            north: group(0, 0, {
                point: poly([[0, -25], [5, -5], [0, 0], [-5, -5]], paint.solid()),
                letters: group(0, 0, { n: mark('N', 0, -36, { size: 10 }), e: mark('E', 36, 0, { size: 10 }), s: mark('S', 0, 36, { size: 10 }), w: mark('W', -36, 0, { size: 10 }) })
            })
        }, { layers: { minor: 2, star: 2, north: 3 }, labelAt: [0, 52] }),
        symbol('routeStops', 'Route with stops', 'Show a journey with three stops along a route', [88, 40], {
            route: path('M -36 12 C -24 12 -14 -6 0 -6 C 14 -6 24 12 36 12', DASH),
            outline: group(0, 0, { a: dot(6, BODY, { cx: -36, cy: 12 }), b: dot(6, BODY, { cx: 0, cy: -6 }), c: dot(6, BODY, { cx: 36, cy: 12 }) }),
            centres: group(0, 0, { a: dot(2.5, paint.solid(), { cx: -36, cy: 12 }), b: dot(2.5, paint.solid(), { cx: 0, cy: -6 }), c: dot(2.5, paint.solid(), { cx: 36, cy: 12 }) })
        }, {
            layers: { route: 2, centres: 3 }, labelAt: [0, 42],
            texts: {
                stopA: text('the first stop', [[-50, 6], [-22, 18]], 'bottom'),
                stopB: text('the second stop', [[-14, -12], [14, 0]], 'top'),
                stopC: text('the last stop', [[22, 6], [50, 18]], 'bottom')
            }
        }),
        symbol('flagPole', 'Flag', 'Mark a place, a goal or a team with a flag', [64, 96], {
            pole: group(0, 0, { staff: box(4, 92, BODY, { cx: -26, cy: 2 }), base: box(20, 5, BODY, { cx: -26, cy: 46, radius: 1.5 }) }),
            outline: path('M -24 -40 C -8 -46 8 -34 30 -40 L 30 -8 C 8 -2 -8 -14 -24 -8 Z', BODY),
            finial: dot(3.5, BODY, { cx: -26, cy: -46 })
        }, { layers: { pole: 2, finial: 3 }, texts: { flag: text('the flag', [[-20, -34], [26, -14]]) } }),
        symbol('signpost', 'Signpost', 'Point the way to two places', [84, 92], {
            outline: box(6, 88, BODY, { cy: 2 }),
            boards: group(0, 0, {
                right: poly([[-30, -38], [30, -38], [40, -28], [30, -18], [-30, -18]], BODY),
                left: poly([[30, -10], [-30, -10], [-40, 0], [-30, 10], [30, 10]], BODY)
            }),
            ground: path('M -20 46 C -10 40 10 40 20 46 Z', BODY)
        }, {
            layers: { boards: 2, ground: 3 },
            texts: { upper: text('the upper board', [[-28, -36], [32, -20]]), lower: text('the lower board', [[-32, -8], [28, 8]]) }
        }),
        symbol('regionBlob', 'Region', 'Show a region, an island or an area of land', [92, 66], {
            outline: path('M -38 -6 C -40 -22 -24 -32 -8 -28 C 4 -34 22 -34 32 -22 C 44 -12 42 4 34 14 C 26 28 6 30 -8 26 C -22 30 -40 22 -38 8 C -42 4 -41 -2 -38 -6 Z', BODY),
            lake: oval(12, 7, BODY, { cx: 20, cy: -15 }),
            waves: path('M -46 -26 Q -43 -29 -40 -26 Q -37 -23 -34 -26 M 34 28 Q 37 25 40 28 Q 43 31 46 28', ink)
        }, { layers: { lake: 2, waves: 3 }, texts: { name: text('the region', [[-26, -8], [26, 8]]) } }),
        symbol('locationCluster', 'Locations', 'Show several locations, branches or sites', [84, 72], {
            ground: oval(84, 10, paint.sunken(), { cy: 32 }),
            others: group(0, 0, {
                backLeft: path(pin(-18, -4, 8), BODY),
                backRight: path(pin(22, -10, 7), BODY),
                frontLeft: path(pin(-30, 26, 9), BODY),
                frontRight: path(pin(30, 24, 9), BODY)
            }),
            outline: path(pin(0, 33, 12), BODY),
            holes: group(0, 0, {
                a: dot(3, BODY, { cx: -18, cy: -20 }), b: dot(2.5, BODY, { cx: 22, cy: -24 }), c: dot(3.5, BODY, { cx: -30, cy: 8 }),
                d: dot(3.5, BODY, { cx: 30, cy: 6 }), e: dot(4.5, BODY, { cx: 0, cy: 9 })
            })
        }, { layers: { ground: 2, others: 2, holes: 3 } }),
        symbol('contourMap', 'Contour map', 'Show the lie of the land with contour lines', [92, 72], {
            outline: box(88, 68, BODY, { radius: 4 }),
            contours: group(0, 0, { outer: poly(loop(22, 2, 2), OPEN), middle: poly(loop(14, 4, 1), OPEN), inner: poly(loop(6.5, 5, 0), OPEN) }),
            peak: poly([[5, -4], [9, 3], [1, 3]], paint.solid())
        }, { layers: { contours: 2, peak: 3 } }),
        symbol('mapLegend', 'Map legend', 'Explain the marks on a map in a key', [92, 72], {
            outline: box(92, 72, BODY, { radius: 4 }),
            area: box(12, 9, BODY, { cx: -32, cy: -20, radius: 1.5 }),
            marks: group(0, 0, { route: segment([-38, 0], [-26, 0], DASH), place: path(pin(-32, 26, 5), BODY) })
        }, {
            layers: { area: 2, marks: 3 },
            texts: { rowA: text('the first key', [[-20, -27], [42, -13]]), rowB: text('the second key', [[-20, -7], [42, 7]]), rowC: text('the third key', [[-20, 13], [42, 27]]) }
        })
    ]
});
