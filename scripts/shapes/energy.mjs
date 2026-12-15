// Energy and environment shapes: power generation, storage, the grid and green marks as flat clip art, each with its
// body in the first tone layer, its working parts in the second and its details (cells, blades, marks) in the third.
import { box, dot, group, notation, paint, path, poly, symbol } from './kit.mjs';
import { centre } from './trace.mjs';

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

// The cooling tower, pumpjack, utility meter, radiation symbol and recycling symbol are traced from Pinhead
// (https://github.com/waysidemapping/pinhead), its icons dedicated to the public domain under CC0 1.0
// (https://creativecommons.org/publicdomain/zero/1.0/). Changed: split into parts drawn in this kit's colours with
// outlines; the tower's band and steam, the meter's dial face and the radiation symbol's disc are added. Each is path
// data in Pinhead's 15 × 15 box, made absolute and split at its moves.
const src = {
    coolingTower: {
        outline: 'M 3 1 C 3 0 12 0 12 1 C 10 6 14 12 14 14 C 13 15 2 15 1 14 C 1 12 5 6 3 1 Z'
    },
    pumpjack: {
        outline: 'M 9 8.2 C 9 8.2 10 14 10 14 C 10 14 11.5 14 11.5 14 C 12 14 12 15 11.5 15 C 11.5 15 3.5 15 3.5 15 C 3 15 3 14 3.5 14 C 3.5 14 5 14 5 14 C 5 14 6 8.2 6 8.2 C 7 8.88 8 8.88 9 8.2 Z M 8.4 12 L 6.6 12 L 6.3 14 L 8.7 14 L 8.4 12 Z M 8 9.25 C 8 9.25 7 9.25 7 9.25 L 6.75 11 L 8.25 11 C 8.25 11 8 9.25 8 9.25 Z',
        head: 'M 3.5 1 C 0 1 -1 9.5 1.25 9.5 C 2 9.5 3.24 5.6 3.24 5.6 C 3.24 5.6 5.25 6.35 5.25 6.35 C 5.25 5.94 5.5 5.38 5.77 5.09 C 5.77 5.09 3.71 4.31 3.71 4.31 C 3.71 4.31 4.5 1.85 4.5 1.5 C 4.5 1.25 4 1 3.5 1 Z',
        arm: 'M 9.75 6.63 C 9.73 7 9.56 7.59 9.25 7.9 C 9.25 7.9 13 9.38 13 9.38 L 13 14.63 C 13 15.13 14 15.13 14 14.63 L 14 9.75 C 14.75 10 15.25 8.7 14.5 8.45 C 14.5 8.45 9.75 6.63 9.75 6.63 Z',
        pivot: 'M 7.5 8 C 8.38 8 9 7.38 9 6.5 C 9 5.63 8.38 5 7.5 5 C 6.63 5 6 5.64 6 6.52 C 6 7.39 6.63 8 7.5 8 Z'
    },
    utilityMeter: {
        outline: 'M 9 0.5 L 9 2 L 11.5 2 C 12 2 12 2.5 12 2.5 L 12 12.5 C 12 12.5 12 13 11.5 13 L 9 13 L 9 14.5 C 9 15 6 15 6 14.5 L 6 13 L 3.5 13 C 3.04 13 3 12.58 3 12.51 L 3 2.5 C 3 2.5 3 2 3.5 2 L 6 2 L 6 0.5 C 6 0 9 0 9 0.5 Z M 7.5 4 C 5.5 4 4 5.5 4 7.5 C 4 9.5 5.5 11 7.5 11 C 9.5 11 11 9.5 11 7.5 C 11 5.5 9.5 4 7.5 4 Z',
        dial: 'M 7.5 4 C 5.5 4 4 5.5 4 7.5 C 4 9.5 5.5 11 7.5 11 C 9.5 11 11 9.5 11 7.5 C 11 5.5 9.5 4 7.5 4 Z',
        marks: 'M 9 9.13 C 9.5 9.13 9.5 10.13 9 10.13 L 6 10.13 C 5.5 10.13 5.5 9.13 6 9.13 L 9 9.13 Z M 5.5 5.63 C 5.75 5.38 7.1 6.73 7.1 6.73 C 7.1 6.73 7.2 6.63 7.5 6.63 C 8.13 6.63 8.5 7.13 8.5 7.63 C 8.5 8.13 8.13 8.63 7.5 8.63 C 6.88 8.63 6.5 8.13 6.5 7.63 C 6.5 7.43 6.6 7.23 6.6 7.23 C 6.6 7.23 5.25 5.88 5.5 5.63 Z'
    },
    radiationSymbol: {
        blades: 'M 9 9 L 12 14 C 9 15 6 15 3 14 L 6 9 C 7 9.75 8 9.75 9 9 Z M 11 0.5 L 8.5 4.75 C 9.5 5.25 10 6.25 10 7 L 15 7 C 15 4 14 2 11 0.5 Z M 4 0.5 C 1 2 0 4 0 7 L 5 7 C 5 6.25 5.5 5.25 6.5 4.75 L 4 0.5 Z',
        centre: 'M 9 7 C 9 6.25 8.25 5.5 7.5 5.5 C 6.75 5.5 6 6.25 6 7 C 6 7.75 6.75 8.5 7.5 8.5 C 8.25 8.5 9 7.75 9 7 Z'
    },
    recyclingSymbol: {
        top: 'M 7.5 2.55 C 7.35 2.3 6.5 1.1 6.5 1.1 C 6.4 0.95 6.5 0.6 6.5 0.6 C 6.5 0.6 5.85 0.6 5.8 0.6 C 5.4 0.6 5.05 0.8 4.85 1.1 C 4.85 1.1 3.3 3.7 3 4.2 C 3.45 4.45 5.1 5.3 5.55 5.55 C 5.8 5.05 7.35 2.8 7.5 2.55 Z M 13 1.55 L 11.8 2.2 L 11.5 2.35 L 10.6 0.8 C 10.5 0.65 10.4 0.6 10.25 0.55 C 10.1 0.45 9.95 0.55 9.8 0.55 C 9.8 0.55 8.3 0.55 7 0.55 C 7.1 0.65 7.4 0.9 7.5 1.05 L 9 3.8 L 8.7 4 L 7.55 4.5 L 11.15 4.5 L 13 1.55 L 13 1.55 Z',
        right: 'M 12.45 10 C 12.75 10 13.9 10 13.9 10 C 14.1 10 14.3 9.8 14.45 9.7 C 14.6 9.6 14.75 9.5 14.85 9.3 C 15.05 8.95 15.05 8.55 14.85 8.25 C 14.85 8.25 13.3 5.5 13 5.05 C 12.55 5.3 10.95 6.35 10.5 6.6 C 10.75 7.05 12.3 9.7 12.45 10 Z M 10.5 15 L 10.5 13.65 L 10.4 13.5 L 12.2 13.5 C 12.35 13.5 12.5 13.25 12.65 13.2 C 12.8 13.1 12.9 13 13 12.9 C 13 12.9 13.8 11.65 14.45 10.55 C 14.3 10.6 14.15 10.55 13.95 10.55 L 10.4 10.55 L 10.5 10.15 L 10.5 8.5 L 8.5 12 L 10.5 15 Z',
        left: 'M 3.45 11 C 3.3 11.25 2.55 12.1 2.55 12.3 C 2.55 12.5 2.6 12.65 2.7 12.85 C 2.9 13.15 3.25 13.5 3.65 13.5 C 3.65 13.5 6.95 13.5 7.5 13.5 C 7.5 13 7.5 11.05 7.5 10.5 C 6.95 10.5 3.8 10.5 3.45 10.5 C 3.45 10.5 3.45 11 3.45 11 Z M 0 6 L 1.15 6.8 L 1.45 7 L 0.55 8.55 C 0.5 8.65 0.5 8.85 0.5 9 C 0.5 9.15 0.5 9.3 0.55 9.45 C 0.55 9.45 1.35 10.9 2 12.05 C 2.05 11.9 1.9 11.65 2 11.5 L 3.95 8.45 L 4.25 8.65 L 5.4 9.3 L 3.6 6 L 0 6 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);
/** A round dot of radius r at [x, y] in the source's units, as path data */
const spot = (x, y, r) => `M ${x - r} ${y} A ${r} ${r} 0 1 0 ${x + r} ${y} A ${r} ${r} 0 1 0 ${x - r} ${y} Z`;
const tower = art([1, -3.6, 14, 15], 4.8);
const jack = art([-1, 1, 15.25, 15.13], 6);
const meter = art([3, 0, 12, 15], 5.6);
const trefoil = art([-1.1, -1.6, 16.1, 15.6], 4.6);
const recycle = art([0, 0.45, 15.05, 15], 5.4);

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
        }, { layers: { stem: 2, circuit: 3, nodes: 3 } }),
        symbol('coolingTower', 'Cooling tower', 'Show a power station cooling tower with its steam', [64, 90], {
            outline: tower(src.coolingTower.outline),
            band: tower('M 3.5 3 L 11.5 3 L 11.45 4.5 L 3.55 4.5 Z'),
            steam: tower('M 3.4 0.2 A 1.9 1.9 0 0 1 5.5 -2 A 2.3 2.3 0 0 1 9.7 -2.2 A 1.9 1.9 0 0 1 11.6 0.2 Z')
        }, { layers: { band: 2, steam: 3 } }),
        symbol('pumpjack', 'Pumpjack', 'Show an oil well pumpjack for oil and gas', [98, 86], {
            outline: jack(src.pumpjack.outline),
            beam: group(0, 0, { head: jack(src.pumpjack.head), arm: jack(src.pumpjack.arm) }),
            pivot: jack(src.pumpjack.pivot)
        }, { layers: { beam: 2, pivot: 3 } }),
        symbol('utilityMeter', 'Utility meter', 'Show an electricity or gas meter for usage readings', [52, 84], {
            outline: meter(src.utilityMeter.outline),
            dial: meter(src.utilityMeter.dial),
            marks: meter(src.utilityMeter.marks)
        }, { layers: { dial: 2, marks: 3 } }),
        symbol('radiationSymbol', 'Radiation symbol', 'Show the radiation trefoil for nuclear power or a hazard', [80, 80], {
            outline: trefoil(spot(7.5, 7, 8.6)),
            blades: trefoil(src.radiationSymbol.blades),
            centre: trefoil(src.radiationSymbol.centre)
        }, { layers: { blades: 2, centre: 3 } }),
        symbol('recyclingSymbol', 'Recycling symbol', 'Show the three chasing arrows for recycling', [82, 80], {
            outline: recycle(src.recyclingSymbol.top),
            right: recycle(src.recyclingSymbol.right),
            left: recycle(src.recyclingSymbol.left)
        }, { layers: { right: 2, left: 3 } })
    ]
});
