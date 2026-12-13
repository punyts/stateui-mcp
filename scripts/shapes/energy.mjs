// Energy and environment shapes: power generation, storage, the grid and green marks as flat clip art, each with its
// body in the first tone layer, its working parts in the second and its details (cells, blades, marks) in the third.
import { box, dot, group, notation, paint, path, poly, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const thin = paint.line(1);
const solid = paint.solid();
const half = (value) => Math.round(value * 2) / 2;

/** The cell grid of a panel in perspective: its top edge ±top wide at y0, its bottom ±bottom at y1, cut into cols × rows */
function cellGrid(top, bottom, y0, y1, cols, rows) {
    let d = '';
    for (let c = 1; c < cols; c += 1) {
        const s = (c / cols) * 2 - 1;
        d += `M ${half(s * top)} ${y0} L ${half(s * bottom)} ${y1} `;
    }
    for (let r = 1; r < rows; r += 1) {
        const t = r / rows;
        const w = top + (bottom - top) * t;
        const y = half(y0 + (y1 - y0) * t);
        d += `M ${half(-w)} ${y} L ${half(w)} ${y} `;
    }
    return d.trim();
}

/** One blade of a turbine, from its hub straight up */
const blade = () => path('M 0 0 C -5 -10 -5.5 -25 -1.2 -33 Q 0 -34.5 1.2 -33 C 4 -25 3.5 -10 0 0 Z', BODY);

export default notation({
    key: 'energy',
    short: 'Energy',
    title: 'Energy and environment',
    industries: ['energy', 'utilities', 'sustainability'],
    workTypes: ['energy dashboards', 'sustainability reports', 'grid diagrams'],
    uses: ['draw power generation, storage and the grid', 'illustrate renewable energy and recycling'],
    shapes: [
        symbol('solarPanel', 'Solar panel', 'Show a solar panel that makes electricity', [100, 76], {
            stand: path('M -4 16 L -8 34 M 4 16 L 8 34 M -18 36 L 18 36', paint.line(2.5)),
            outline: poly([[-40, -36], [40, -36], [48, 18], [-48, 18]], BODY),
            cells: path(cellGrid(40, 48, -36, 18, 4, 3), thin)
        }, { layers: { stand: 2, cells: 3 } }),
        symbol('windTurbine', 'Wind turbine', 'Show a wind turbine that makes electricity', [64, 100], {
            outline: poly([[-2, -15], [2, -15], [5, 50], [-5, 50]], BODY),
            nacelle: box(16, 8, BODY, { cx: 4, cy: -16, radius: 3 }),
            blades: group(0, -16, { up: blade(), right: group(0, 0, { blade: blade() }, 120), left: group(0, 0, { blade: blade() }, 240) }),
            hub: dot(3.5, BODY, { cy: -16 })
        }, { layers: { blades: 3 }, anchors: { n: [0, -50], e: [29, 0], s: [0, 50], w: [-29, 0] } }),
        symbol('carBattery', 'Battery', 'Show a car or storage battery', [92, 70], {
            terminals: path('M -32 -26 L -32 -32 L -20 -32 L -20 -26 M 20 -26 L 20 -32 L 32 -32 L 32 -26', BODY),
            outline: box(90, 58, BODY, { cy: 6, radius: 4 }),
            signs: path('M -30 -14 L -22 -14 M -26 -18 L -26 -10 M 22 -14 L 30 -14', paint.line(2)),
            charge: poly([[3, -6], [-9, 11], [-1, 11], [-4, 25], [9, 7], [1, 7]], BODY)
        }, { layers: { terminals: 2, signs: 2, charge: 3 }, anchors: { n: [0, -32], e: [45, 6], s: [0, 35], w: [-45, 6] } }),
        symbol('plugSocket', 'Power socket', 'Show a wall power socket or outlet', [80, 80], {
            outline: box(78, 78, BODY, { radius: 12 }),
            face: dot(27, BODY),
            holes: group(0, 0, {
                left: box(4, 12, solid, { cx: -9, cy: -6, radius: 2 }),
                right: box(4, 12, solid, { cx: 9, cy: -6, radius: 2 }),
                ground: path('M -4 16 L -4 12 A 4 4 0 0 1 4 12 L 4 16 Z', solid)
            })
        }, { layers: { holes: 3 } }),
        symbol('evCharger', 'EV charger', 'Show an electric vehicle charging station', [76, 96], {
            outline: box(44, 92, BODY, { cx: -14, radius: 6 }),
            screen: box(30, 20, BODY, { cx: -14, cy: -26, radius: 2 }),
            bolt: poly([[-12, -4], [-21, 9], [-15, 9], [-17, 20], [-8, 6], [-14, 6]], solid),
            cable: path('M 8 32 C 26 36 34 24 32 4', paint.line(2.5)),
            plug: path('M 26 4 L 38 4 L 38 -8 Q 38 -14 32 -14 Q 26 -14 26 -8 Z M 30 -14 L 30 -19 M 34 -14 L 34 -19', BODY)
        }, { layers: { screen: 3, bolt: 3, cable: 2, plug: 2 }, anchors: { n: [-14, -46], e: [38, -4], s: [-14, 46], w: [-36, 0] } }),
        symbol('pylon', 'Power pylon', 'Show a transmission tower carrying power lines', [76, 96], {
            outline: path('M -22 48 L -6 -30 L 0 -46 L 6 -30 L 22 48', paint.line(2)),
            arms: path('M -36 -22 L 36 -22 M -30 -2 L 30 -2 M -34 -22 L -34 -15 M 34 -22 L 34 -15 M -28 -2 L -28 5 M 28 -2 L 28 5 M -36 -22 L -7.5 -30 M 36 -22 L 7.5 -30 M -30 -2 L -11.5 -12 M 30 -2 L 11.5 -12', paint.line(2)),
            bracing: path('M -7.5 -22 L 11.5 -2 M 7.5 -22 L -11.5 -2 M -11.5 -2 L 16 20 M 11.5 -2 L -16 20 M -16 20 L 22 48 M 16 20 L -22 48 M -16 20 L 16 20', thin)
        }, { layers: { arms: 2, bracing: 3 } }),
        symbol('dam', 'Dam', 'Show a hydroelectric dam holding back water', [100, 64], {
            water: path('M -50 -14 Q -45 -17.5 -40 -14 Q -35 -10.5 -30 -14 Q -25 -17.5 -20 -14 L -15 -14 L -18 32 L -50 32 Z', BODY),
            outline: poly([[-14, -30], [-2, -30], [30, 32], [-18, 32]], BODY),
            gate: box(8, 8, BODY, { cx: 2, cy: 22, radius: 1 }),
            river: path('M 30 32 L 32 25 Q 41 21.5 50 25 L 50 32 Z', BODY)
        }, { layers: { water: 3, gate: 2, river: 3 } }),
        symbol('recyclingBins', 'Recycling bins', 'Show bins for sorting recycling', [100, 72], {
            outline: path('M -45 -18 L -19 -18 L -21 34 L -43 34 Z M -13 -18 L 13 -18 L 11 34 L -11 34 Z M 19 -18 L 45 -18 L 43 34 L 21 34 Z', BODY),
            lids: path('M -47 -24 L -17 -24 L -17 -18 L -47 -18 Z M -15 -24 L 15 -24 L 15 -18 L -15 -18 Z M 17 -24 L 47 -24 L 47 -18 L 17 -18 Z M -36 -24 L -36 -28 L -28 -28 L -28 -24 M -4 -24 L -4 -28 L 4 -28 L 4 -24 M 28 -24 L 28 -28 L 36 -28 L 36 -24', BODY),
            marks: path('M -32 1 m -6 0 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0 M 0 -5 L 6 6 L -6 6 Z M -2 -1 L 2 -1 M 26 -4 L 38 -4 M 26 1 L 38 1 M 26 6 L 34 6', ink)
        }, { layers: { lids: 2, marks: 3 }, anchors: { n: [0, -28], e: [47, 6], s: [0, 34], w: [-47, 6] } }),
        symbol('waterDrop', 'Water drop', 'Show a drop of water or water use', [56, 84], {
            outline: path('M 0 -42 C 9 -27 27 -8 27 14 A 27 27 0 0 1 -27 14 C -27 -8 -9 -27 0 -42 Z', BODY),
            wave: path('M -26.5 19 Q -13 11 0 19 Q 13 27 26.5 19 A 27 27 0 0 1 -26.5 19 Z', BODY),
            shine: path('M -16 6 C -16 -2 -12 -9 -7 -16', paint.line(2.5))
        }, { layers: { shine: 3 } }),
        symbol('ecoLeaf', 'Eco leaf', 'Show green technology or sustainable energy', [80, 84], {
            stem: path('M -26 28 L -36 42', paint.line(2.5)),
            outline: path('M -26 28 C -36 -10 -2 -40 36 -40 C 38 -2 12 34 -26 28 Z', BODY),
            circuit: path('M -26 28 L 24 -26 M -12 13 L 6 13 L 12 7 M -2 2 L -2 -16 L 4 -22 M 8 -9 L 20 -9', ink),
            nodes: group(0, 0, { a: dot(2.5, BODY, { cx: 12, cy: 7 }), b: dot(2.5, BODY, { cx: 4, cy: -22 }), c: dot(2.5, BODY, { cx: 20, cy: -9 }) })
        }, { layers: { stem: 2, circuit: 3, nodes: 3 } })
    ]
});
