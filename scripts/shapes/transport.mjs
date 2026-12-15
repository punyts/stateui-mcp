// Transport shapes: vehicles as flat clip art seen from the side, each a body, its windows and its wheels, so a duotone
// or tritone theme colours them apart.
import { box, dot, group, notation, paint, path, poly, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };

/** Wheels at the points, each a tyre of radius r with a hub */
function wheels(points, r) {
    const names = ['a', 'b', 'c', 'd'];
    return group(0, 0, Object.fromEntries(points.flatMap(([cx, cy, own = r], index) => [
        [`tyre${names[index].toUpperCase()}`, dot(own, BODY, { cx, cy })],
        [`hub${names[index].toUpperCase()}`, dot(Math.round(own * 0.8) / 2, BODY, { cx, cy })]
    ])));
}

// The motorbike, helicopter, tram, kick scooter, canoe, pickup truck and tow truck are traced from Pinhead
// (https://github.com/waysidemapping/pinhead), its icons dedicated to the public domain under CC0 1.0
// (https://creativecommons.org/publicdomain/zero/1.0/): motorcycle, helicopter, tram profile, kick scooter, canoe, pickup
// truck and tow truck. Changed: split into parts drawn in this kit's colours with outlines; the tyres and hubs, the
// rotor, the deck, the canoe's band and paddle are added. Each is path data in Pinhead's 15 × 15 box, made absolute and
// split at its moves.
const src = {
    motorbike: {
        outline: 'M 9.16 5 L 7.5 5 C 7.22 5 7 4.78 7 4.5 C 7 4.22 7.22 4 7.5 4 L 9.49 4 C 9.52 4 9.55 4 9.58 4.01 C 9.66 4.02 9.74 4.05 9.8 4.1 C 9.85 4.14 9.89 4.18 9.93 4.24 C 9.94 4.27 9.96 4.3 9.97 4.33 L 11.04 7 L 11.5 7 C 12.88 7 14 8.12 14 9.5 C 14 10.88 12.88 12 11.5 12 C 10.12 12 9 10.88 9 9.5 C 9 9.33 9.02 9.16 9.05 9 L 8 9 C 8 9.55 7.55 10 7 10 L 5.95 10 C 5.72 11.14 4.71 12 3.5 12 C 2.12 12 1 10.88 1 9.5 C 1 8.29 1.86 7.28 3 7.05 L 3 7 L 6 7 L 9.6 6.1 L 9.16 5 Z M 4.91 10 L 4 10 C 3.45 10 3 9.55 3 9 L 3 8.09 C 2.42 8.29 2 8.85 2 9.5 C 2 10.33 2.67 11 3.5 11 C 4.15 11 4.71 10.58 4.91 10 L 4.91 10 Z M 10.51 8.37 C 10.2 8.65 10 9.05 10 9.5 C 10 10.33 10.67 11 11.5 11 C 12.33 11 13 10.33 13 9.5 C 13 8.67 12.33 8 11.5 8 C 11.48 8 11.46 8 11.44 8 L 11.96 9.31 C 12.07 9.57 11.94 9.86 11.69 9.96 C 11.43 10.07 11.14 9.94 11.04 9.69 L 10.51 8.37 L 10.51 8.37 Z',
        seat: 'M 5 6.5 L 2 6.5 L 2 5 L 4 5 C 4.55 5 5 5.45 5 6 L 5 6.5 Z'
    },
    helicopter: {
        outline: 'M 4 2 C 3 2 3 3 4 3 L 8 3 L 8 4 C 7.72 4 7.5 4.22 7.5 4.5 L 7.5 5 L 5 5 L 3.97 5 L 3.93 5 C 3.7 4.12 2.91 3.5 2 3.5 C 0.9 3.5 0 4.4 0 5.5 S 0.9 7.5 2 7.5 C 2.37 7.5 2.74 7.39 3.05 7.2 L 5.5 10.5 C 6.51 11.95 8.32 12 9 12 L 14 12 C 14 12 15 12 15 11 L 15 10.01 C 15 9.27 14.87 8.87 14.5 8.5 L 11.5 5.5 C 11.5 5.5 10.91 5 10.23 5 L 9.5 5 L 9.5 4.5 C 9.5 4.22 9.28 4 9 4 L 9 3 L 13 3 C 14 3 14 2 13 2 C 13 2 4 2 4 2 Z M 2 4.5 C 2.55 4.5 3 4.95 3 5.5 S 2.55 6.5 2 6.5 S 1 6.05 1 5.5 C 1 4.95 1.45 4.5 2 4.5 Z M 10 6 C 10.5 6 10.79 6.32 11 6.5 L 13.5 9 L 10 9 C 10 9 9 9 9 8 L 9 7 C 9 7 9 6 10 6 Z',
        window: 'M 10 6 C 10.5 6 10.79 6.32 11 6.5 L 13.5 9 L 10 9 C 10 9 9 9 9 8 L 9 7 C 9 7 9 6 10 6 Z'
    },
    tram: {
        windows: 'M 14 8 L 14 7.24 L 13.38 6 L 1.62 6 L 1 7.24 L 1 8 L 2.5 8 L 2.5 6 L 3.5 6 L 3.5 8 L 5 8 L 5 6 L 6 6 L 6 10 L 9 10 L 9 6 L 10 6 L 10 8 L 11.5 8 L 11.5 6 L 12.5 6 L 12.5 8 L 14 8 L 14 8 Z',
        outline: 'M 14 11 L 13.5 11 C 13.5 11.55 13.05 12 12.5 12 C 11.95 12 11.5 11.55 11.5 11 L 11 11 C 11 11.55 10.55 12 10 12 C 9.45 12 9 11.55 9 11 L 6 11 C 6 11.55 5.55 12 5 12 C 4.45 12 4 11.55 4 11 L 3.5 11 C 3.5 11.55 3.05 12 2.5 12 C 1.95 12 1.5 11.55 1.5 11 L 1 11 C 0.45 11 0 10.55 0 10 L 0 7.24 C 0 7.08 0.04 6.93 0.11 6.79 L 0.72 5.55 C 0.89 5.21 1.24 5 1.62 5 L 7.22 5 L 5.53 3.08 C 5.3 2.83 5.33 2.43 5.59 2.2 C 5.6 2.19 5.61 2.18 5.62 2.17 C 5.71 2.07 5.85 2 6 2 L 9 2 C 9.28 2 9.5 2.22 9.5 2.5 C 9.5 2.78 9.28 3 9 3 L 7.13 3 L 8.89 5 L 13.38 5 C 13.76 5 14.11 5.21 14.28 5.55 L 14.89 6.79 C 14.96 6.93 15 7.08 15 7.24 L 15 10 C 15 10.55 14.55 11 14 11 L 14 11 Z M 14 8 L 14 7.24 L 13.38 6 L 1.62 6 L 1 7.24 L 1 8 L 2.5 8 L 2.5 6 L 3.5 6 L 3.5 8 L 5 8 L 5 6 L 6 6 L 6 10 L 9 10 L 9 6 L 10 6 L 10 8 L 11.5 8 L 11.5 6 L 12.5 6 L 12.5 8 L 14 8 L 14 8 Z M 7 6 L 8 6 L 8 10 L 7 10 L 7 6 Z'
    },
    kickScooter: {
        outline: 'M 13.69 1.42 L 10.08 1.42 L 10.05 1.42 L 10 1.43 L 9.95 1.46 L 9.9 1.49 L 9.86 1.52 L 9.83 1.56 L 9.8 1.63 L 9.78 1.69 L 9.78 1.74 L 9.78 1.78 L 9.8 1.84 L 9.82 1.89 L 9.84 1.92 L 9.88 1.97 L 9.92 2 L 9.95 2.01 L 10 2.04 L 10.06 2.05 L 10.1 2.05 L 11.67 2.05 L 12.5 7.9 L 10.29 10.73 L 4.11 10.73 L 4.28 10.97 L 3.39 10.97 L 3.36 10.86 L 3.34 10.77 L 3.31 10.69 L 3.28 10.62 L 3.21 10.47 L 3.12 10.33 L 3.08 10.26 L 2.97 10.13 L 2.92 10.07 L 2.86 10.02 L 2.79 9.96 L 2.66 9.87 L 2.59 9.82 L 2.52 9.78 L 2.45 9.74 L 2.3 9.68 L 2.22 9.65 L 2.14 9.63 L 2.05 9.61 L 1.97 9.59 L 1.88 9.58 L 1.8 9.58 L 1.71 9.57 L 1.62 9.58 L 1.53 9.58 L 1.45 9.59 L 1.36 9.61 L 1.28 9.63 L 1.2 9.65 L 1.12 9.68 L 0.97 9.74 L 0.89 9.78 L 0.82 9.82 L 0.75 9.87 L 0.69 9.91 L 0.62 9.96 L 0.5 10.07 L 0.39 10.2 L 0.34 10.26 L 0.29 10.33 L 0.25 10.4 L 0.21 10.47 L 0.17 10.54 L 0.1 10.69 L 0.08 10.77 L 0.05 10.86 L 0.03 10.94 L 0.02 11.02 L 0.01 11.11 L 0 11.19 L 0 11.28 L 0 11.37 L 0.01 11.46 L 0.02 11.54 L 0.03 11.62 L 0.05 11.71 L 0.08 11.79 L 0.1 11.87 L 0.17 12.02 L 0.21 12.1 L 0.25 12.17 L 0.34 12.3 L 0.39 12.37 L 0.44 12.43 L 0.5 12.49 L 0.62 12.6 L 0.69 12.65 L 0.75 12.7 L 0.89 12.78 L 0.97 12.82 L 1.04 12.85 L 1.12 12.89 L 1.2 12.91 L 1.28 12.93 L 1.36 12.95 L 1.53 12.98 L 1.62 12.99 L 1.8 12.99 L 1.88 12.98 L 1.97 12.97 L 2.05 12.95 L 2.14 12.93 L 2.22 12.91 L 2.3 12.89 L 2.37 12.85 L 2.45 12.82 L 2.52 12.78 L 2.66 12.7 L 2.73 12.65 L 2.79 12.6 L 2.86 12.54 L 2.92 12.49 L 2.97 12.43 L 3.08 12.3 L 3.12 12.24 L 3.21 12.1 L 3.28 11.95 L 3.31 11.87 L 3.36 11.71 L 3.39 11.6 L 4.72 11.6 L 4.94 11.91 L 10.34 11.91 L 10.84 11.4 L 10.84 11.04 L 12.62 8.77 L 12.75 9.66 L 12.7 9.68 L 12.55 9.74 L 12.48 9.78 L 12.41 9.82 L 12.34 9.87 L 12.21 9.96 L 12.14 10.02 L 12.08 10.07 L 11.97 10.2 L 11.92 10.26 L 11.88 10.33 L 11.79 10.47 L 11.72 10.62 L 11.69 10.69 L 11.66 10.77 L 11.64 10.86 L 11.62 10.94 L 11.6 11.02 L 11.59 11.11 L 11.59 11.19 L 11.59 11.37 L 11.59 11.46 L 11.6 11.54 L 11.64 11.71 L 11.66 11.79 L 11.69 11.87 L 11.72 11.95 L 11.79 12.1 L 11.88 12.24 L 11.92 12.3 L 12.03 12.43 L 12.08 12.49 L 12.14 12.54 L 12.21 12.6 L 12.27 12.65 L 12.34 12.7 L 12.48 12.78 L 12.55 12.82 L 12.63 12.85 L 12.7 12.89 L 12.78 12.91 L 12.86 12.93 L 12.95 12.95 L 13.03 12.97 L 13.12 12.98 L 13.2 12.99 L 13.38 12.99 L 13.47 12.98 L 13.64 12.95 L 13.72 12.93 L 13.8 12.91 L 13.88 12.89 L 13.96 12.85 L 14.03 12.82 L 14.11 12.78 L 14.25 12.7 L 14.31 12.65 L 14.38 12.6 L 14.5 12.49 L 14.56 12.43 L 14.61 12.37 L 14.66 12.3 L 14.75 12.17 L 14.79 12.1 L 14.83 12.02 L 14.9 11.87 L 14.92 11.79 L 14.95 11.71 L 14.97 11.62 L 14.98 11.54 L 14.99 11.46 L 15 11.37 L 15 11.28 L 15 11.19 L 14.99 11.11 L 14.98 11.02 L 14.97 10.94 L 14.95 10.86 L 14.92 10.77 L 14.9 10.69 L 14.83 10.54 L 14.79 10.47 L 14.75 10.4 L 14.71 10.33 L 14.66 10.26 L 14.61 10.2 L 14.5 10.07 L 14.38 9.96 L 14.31 9.91 L 14.25 9.87 L 14.18 9.82 L 14.11 9.78 L 14.03 9.74 L 13.88 9.68 L 13.8 9.65 L 13.72 9.63 L 13.64 9.61 L 13.55 9.59 L 13.47 9.58 L 13.37 9.58 L 12.31 2.05 L 13.7 2.05 L 13.76 2.04 L 13.82 2.01 L 13.86 1.99 L 13.88 1.97 L 13.91 1.94 L 13.94 1.9 L 13.96 1.86 L 13.98 1.81 L 13.99 1.75 L 13.99 1.72 L 13.98 1.69 L 13.98 1.66 L 13.95 1.6 L 13.93 1.56 L 13.9 1.52 L 13.87 1.49 L 13.83 1.46 L 13.75 1.43 L 13.72 1.42 L 13.69 1.42 Z'
    },
    canoe: {
        outline: 'M 4 10 C 1.5 10 0 8.75 0 6.5 C 0 5 1.32 4.02 2 4 C 1.5 5.5 2.91 6.5 5 6.5 L 10 6.5 C 12.09 6.5 13.5 5.5 13 4 C 13.68 4.02 15 5 15 6.5 C 15 8.75 13.5 10 11 10 L 4 10 Z'
    },
    pickupTruck: {
        tyreA: 'M 3.5 9.1 C 4.27 9.1 4.9 9.73 4.9 10.5 C 4.9 11.27 4.27 11.9 3.5 11.9 C 2.73 11.9 2.1 11.27 2.1 10.5 C 2.1 9.73 2.73 9.1 3.5 9.1 Z',
        tyreB: 'M 11.5 9.1 C 12.27 9.1 12.9 9.73 12.9 10.5 C 12.9 11.27 12.27 11.9 11.5 11.9 C 10.73 11.9 10.1 11.27 10.1 10.5 C 10.1 9.73 10.73 9.1 11.5 9.1 Z',
        outline: 'M 9.73 3 C 9.9 3 10.06 3.08 10.15 3.22 L 12 6 L 13.33 6.22 C 14.29 6.38 15 7.22 15 8.19 L 15 10 C 15 10.28 14.78 10.5 14.5 10.5 L 13.7 10.5 C 13.7 9.28 12.72 8.3 11.5 8.3 C 10.28 8.3 9.3 9.28 9.3 10.5 L 5.7 10.5 C 5.7 9.28 4.72 8.3 3.5 8.3 C 2.28 8.3 1.3 9.28 1.3 10.5 L 0 10.5 L 0 7.5 C 0 7.22 0.22 7 0.5 7 L 6 7 L 6 4 C 6 3.45 6.45 3 7 3 L 9.73 3 Z M 9.5 4 L 7 4 L 7 6 L 10.75 6 L 9.5 4 Z',
        window: 'M 9.5 4 L 7 4 L 7 6 L 10.75 6 L 9.5 4 Z'
    },
    towTruck: {
        outline: 'M 13.93 7.5 L 13.93 4.29 L 8.57 4.29 L 8.57 7.5 L 7.5 7.5 L 3.21 2.14 L 2.14 2.14 L 1.07 2.14 L 1.07 5.36 L 0 5.36 L 0 6.43 L 1.07 6.43 L 2.14 6.43 L 2.14 3.43 L 5.36 7.5 L 0 7.5 L 0 10.71 L 2.14 10.71 C 2.14 9.54 3.11 8.57 4.29 8.57 C 5.46 8.57 6.43 9.54 6.43 10.71 L 9.64 10.71 C 9.64 9.54 10.61 8.57 11.79 8.57 C 12.96 8.57 13.93 9.54 13.93 10.71 L 15 10.71 L 15 8.57 L 13.93 7.5 Z M 12.86 7.5 L 9.64 7.5 L 9.64 5.36 L 10.71 5.36 L 12.86 5.36 L 12.86 7.5 Z',
        window: 'M 12.86 7.5 L 9.64 7.5 L 9.64 5.36 L 10.71 5.36 L 12.86 5.36 L 12.86 7.5 Z'
    }
};

/** A round dot of radius r at [x, y] in the source's units, as path data */
const spot = (x, y, r) => `M ${x - r} ${y} A ${r} ${r} 0 1 0 ${x + r} ${y} A ${r} ${r} 0 1 0 ${x - r} ${y} Z`;
/** Draws traced path data of the source box `box` at `scale`, centred on the shape's origin; with its wheels */
function art(box, scale) {
    const draw = (d, look = BODY) => path(centre(d, scale, box), look);
    /** Tyres of radius r with hubs of radius h at the points, in the source's units */
    draw.wheels = (points, r, h) => group(0, 0, Object.fromEntries(points.flatMap(([x, y], index) => [
        [`tyre${'ABCD'[index]}`, draw(spot(x, y, r))],
        [`hub${'ABCD'[index]}`, draw(spot(x, y, h))]
    ])));
    return draw;
}
const motorbike = art([1, 4, 14, 12], 7.4);
const helicopter = art([0, 2, 15, 12], 7);
const tram = art([0, 2, 15, 12], 7);
const kick = art([0, 1.42, 15, 12.99], 6.6);
const canoe = art([0, 0.8, 15, 10], 6.6);
const pickup = art([0, 3, 15, 11.9], 6.6);
const tow = art([0, 2.14, 15, 12.31], 6.6);

export default notation({
    key: 'transport',
    short: 'Transport',
    title: 'Transport',
    industries: ['logistics', 'travel', 'education', 'all'],
    workTypes: ['illustrations', 'infographics', 'travel plans', 'delivery tracking'],
    uses: ['illustrate travel, delivery or a commute', 'draw cars, trucks, trains, planes and boats'],
    shapes: [
        symbol('car', 'Car', 'Draw a car for driving or a trip by road', [100, 52], {
            outline: path('M -46 14 L -46 0 Q -46 -7 -39 -8 L -26 -10 L -15 -23 Q -12 -26 -7 -26 L 15 -26 Q 20 -26 23 -22 L 33 -10 L 41 -8 Q 47 -7 47 0 L 47 14 Z', BODY),
            windows: path('M -21 -10 L -12 -21 L -2 -21 L -2 -10 Z M 3 -10 L 3 -21 L 15 -21 L 24 -10 Z', BODY),
            wheels: wheels([[-26, 14], [27, 14]], 10)
        }, { layers: { wheels: 3 } }),
        symbol('bus', 'Bus', 'Draw a bus for public transport or a school run', [104, 58], {
            outline: box(100, 44, BODY, { cy: -4, radius: 6 }),
            windows: path('M -42 -20 L -26 -20 L -26 -6 L -42 -6 Z M -20 -20 L -4 -20 L -4 -6 L -20 -6 Z M 2 -20 L 18 -20 L 18 -6 L 2 -6 Z M 26 -20 L 44 -20 L 44 -2 L 26 -2 Z', BODY),
            wheels: wheels([[-30, 18], [30, 18]], 9)
        }, { layers: { wheels: 3 } }),
        symbol('truck', 'Truck', 'Draw a truck for freight or a haulage route', [108, 54], {
            outline: box(66, 40, BODY, { cx: -19, cy: -5, radius: 2 }),
            cab: path('M 16 15 L 16 -16 L 34 -16 Q 37 -16 39 -13 L 51 2 L 51 15 Z', BODY),
            window: path('M 22 -11 L 33 -11 L 43 1 L 22 1 Z', BODY),
            wheels: wheels([[-38, 17], [-18, 17], [36, 17]], 9)
        }, { layers: { window: 1, wheels: 3 } }),
        symbol('bicycle', 'Bicycle', 'Draw a bicycle for cycling or a green commute', [104, 64], {
            wheels: group(0, 0, { rear: dot(18, paint.line(3), { cx: -30, cy: 8 }), front: dot(18, paint.line(3), { cx: 30, cy: 8 }), hubs: path('M -32 8 A 2 2 0 1 1 -28 8 A 2 2 0 1 1 -32 8 Z M 28 8 A 2 2 0 1 1 32 8 A 2 2 0 1 1 28 8 Z', paint.solid()) }),
            outline: path('M -30 8 L 0 8 L -8 -16 Z M -8 -16 L 21 -16 L 0 8 M 21 -16 L 30 8 M 21 -16 L 19 -24', { ...paint.line(2.5), fill: 'transparent' }),
            seat: path('M -15 -19 L -2 -19 M 13 -25 L 26 -25', paint.line(3.5))
        }, { layers: { wheels: 3 } }),
        symbol('scooter', 'Scooter', 'Draw a motor scooter for city travel', [100, 60], {
            outline: path('M -42 12 C -44 -2 -34 -8 -22 -8 L -8 -8 C -4 -8 -2 -4 -2 2 L -2 6 L 14 6 L 21 -20 L 27 -20 L 26 6 C 26 10 24 14 20 14 L -40 14 Z', BODY),
            seat: box(28, 7, BODY, { cx: -22, cy: -11, radius: 3.5 }),
            handlebar: path('M 17 -24 L 32 -24 M 24 -24 L 24 -20', paint.line(3)),
            wheels: wheels([[-30, 17], [26, 17]], 9)
        }, { layers: { handlebar: 1, wheels: 3 } }),
        symbol('train', 'Train', 'Draw a train for rail travel or a railway', [100, 62], {
            outline: path('M -44 13 L -44 -9 Q -44 -13 -40 -13 L 10 -13 L 10 -27 L 6 -27 L 6 -31 L 46 -31 L 46 -27 L 42 -27 L 42 13 Z', BODY),
            chimney: path('M -35 -13 L -37 -27 L -23 -27 L -25 -13 Z M -10 -13 A 6 6 0 0 1 2 -13 Z', BODY),
            window: box(18, 12, BODY, { cx: 26, cy: -18, radius: 2 }),
            wheels: wheels([[-30, 18, 8], [-10, 18, 8], [26, 18, 11]], 8)
        }, { layers: { wheels: 3 } }),
        symbol('plane', 'Plane', 'Draw a plane for a flight or air travel', [110, 56], {
            tail: poly([[-44, -6], [-51, -26], [-41, -26], [-28, -8]], BODY),
            outline: path('M -50 2 C -50 -6 -42 -8 -32 -8 L 34 -8 C 46 -8 54 -2 54 2 C 54 6 48 8 40 8 L -40 8 C -46 8 -50 6 -50 2 Z', BODY),
            windows: path('M 38 -5 L 46 -5 L 50 -1 L 38 -1 Z M -24 -4 L -20 -4 L -20 0 L -24 0 Z M -14 -4 L -10 -4 L -10 0 L -14 0 Z M -4 -4 L 0 -4 L 0 0 L -4 0 Z M 6 -4 L 10 -4 L 10 0 L 6 0 Z M 16 -4 L 20 -4 L 20 0 L 16 0 Z M 26 -4 L 30 -4 L 30 0 L 26 0 Z', BODY),
            wing: poly([[-8, 3], [12, 3], [-10, 26], [-20, 26]], BODY)
        }, { layers: { windows: 3 } }),
        symbol('helicopter', 'Helicopter', 'Draw a helicopter for air rescue or a flight', [106, 72], {
            outline: helicopter(src.helicopter.outline),
            window: helicopter(src.helicopter.window),
            rotor: group(0, 0, { blades: helicopter('M 4 2 L 13 2 A 0.5 0.5 0 0 1 13 3 L 4 3 A 0.5 0.5 0 0 1 4 2 Z'), tail: helicopter(spot(2, 5.5, 1)) })
        }, { layers: { rotor: 3 } }),
        symbol('ship', 'Ship', 'Draw a ship for sea freight or a cruise', [108, 64], {
            funnel: poly([[-6, -18], [-8, -30], [6, -30], [4, -18]], BODY),
            cabins: path('M -32 6 L -32 -8 L 22 -8 L 22 6 Z M -22 -8 L -22 -19 L 12 -19 L 12 -8 Z', BODY),
            outline: path('M -52 6 L 52 6 L 42 24 L -44 24 Z', BODY),
            windows: path('M -26 -4 L -20 -4 L -20 1 L -26 1 Z M -14 -4 L -8 -4 L -8 1 L -14 1 Z M -2 -4 L 4 -4 L 4 1 L -2 1 Z M 10 -4 L 16 -4 L 16 1 L 10 1 Z M -36 13 A 2.5 2.5 0 1 1 -31 13 A 2.5 2.5 0 1 1 -36 13 Z M -16 13 A 2.5 2.5 0 1 1 -11 13 A 2.5 2.5 0 1 1 -16 13 Z M 4 13 A 2.5 2.5 0 1 1 9 13 A 2.5 2.5 0 1 1 4 13 Z M 24 13 A 2.5 2.5 0 1 1 29 13 A 2.5 2.5 0 1 1 24 13 Z', BODY),
            waves: path('M -50 30 Q -44 26 -38 30 T -26 30 T -14 30 T -2 30 T 10 30 T 22 30 T 34 30 T 46 30', paint.line(1.5))
        }, { layers: { funnel: 3, windows: 1, waves: 3 } }),
        symbol('sailboat', 'Sailboat', 'Draw a sailboat for sailing or a holiday', [84, 80], {
            outline: path('M -36 18 L 36 18 L 26 30 L -28 30 Z', BODY),
            mast: path('M 2 -36 L 2 18', paint.line(2)),
            sails: path('M 6 -34 L 6 14 L 34 14 Z M -2 -30 L -2 14 L -28 14 Z', BODY),
            waves: path('M -40 36 Q -34 32 -28 36 T -16 36 T -4 36 T 8 36 T 20 36 T 32 36 T 40 35', paint.line(1.5))
        }, { layers: { mast: 1, waves: 3 } }),
        symbol('hotAirBalloon', 'Hot air balloon', 'Draw a hot air balloon for a scenic flight', [72, 96], {
            outline: path('M 0 -46 C 26 -46 34 -27 34 -16 C 34 2 14 13 10 22 L -10 22 C -14 13 -34 2 -34 -16 C -34 -27 -26 -46 0 -46 Z', BODY),
            gores: path('M 0 -46 C -17 -32 -15 4 -5 22 M 0 -46 C 17 -32 15 4 5 22', paint.line(1.5)),
            ropes: path('M -10 22 L -8 34 M 10 22 L 8 34', paint.line(1.5)),
            basket: box(18, 12, BODY, { cy: 40, radius: 2 })
        }, { layers: { gores: 1, ropes: 3 } }),
        symbol('spaceRocket', 'Space rocket', 'Draw a rocket for a launch or a space mission', [64, 100], {
            fins: path('M -16 4 L -28 22 L -28 34 L -16 26 Z M 16 4 L 28 22 L 28 34 L 16 26 Z', BODY),
            flame: path('M -9 26 L 9 26 L 6 36 L 0 49 L -6 36 Z', BODY),
            outline: path('M 0 -47 C 14 -35 16 -15 16 3 L 16 27 L -16 27 L -16 3 C -16 -15 -14 -35 0 -47 Z', BODY),
            window: dot(7, BODY, { cy: -10 })
        }, { layers: { flame: 3 } }),
        symbol('deliveryVan', 'Delivery van', 'Draw a delivery van for parcels and couriers', [104, 56], {
            outline: path('M -48 16 L -48 -21 Q -48 -25 -44 -25 L 22 -25 Q 27 -25 30 -21 L 43 -4 Q 48 -2 48 4 L 48 16 Z', BODY),
            windows: path('M 24 -20 Q 26 -20 28 -18 L 39 -4 L 24 -4 Z M 18 -20 L 18 14', BODY),
            parcel: path('M -32 -16 L -6 -16 L -6 4 L -32 4 Z M -19 -16 L -19 4', BODY),
            wheels: wheels([[-28, 17], [30, 17]], 9)
        }, { layers: { wheels: 3 } }),
        symbol('tractor', 'Tractor', 'Draw a tractor for farming or field work', [100, 72], {
            exhaust: path('M 22 -6 L 22 -24', paint.line(3.5)),
            outline: path('M -40 12 L -40 -6 L -37 -34 L -6 -34 L -2 -6 L 36 -6 Q 40 -6 40 -2 L 40 12 Z', BODY),
            window: path('M -32 -29 L -11 -29 L -8 -10 L -34 -10 Z', BODY),
            wheels: wheels([[-22, 14, 20], [28, 24, 11]], 11)
        }, { layers: { exhaust: 1, wheels: 3 } }),
        symbol('motorbike', 'Motorbike', 'Draw a motorbike for riding or a road trip', [98, 62], {
            outline: motorbike(src.motorbike.outline),
            seat: motorbike(src.motorbike.seat),
            wheels: motorbike.wheels([[3.5, 9.5], [11.5, 9.5]], 2.5, 1.1)
        }, { layers: { seat: 2, wheels: 3 } }),
        symbol('taxi', 'Taxi', 'Draw a taxi for a cab ride or a pickup', [100, 66], {
            outline: group(0, 6, { body: path('M -46 14 L -46 0 Q -46 -7 -39 -8 L -26 -10 L -15 -23 Q -12 -26 -7 -26 L 15 -26 Q 20 -26 23 -22 L 33 -10 L 41 -8 Q 47 -7 47 0 L 47 14 Z', BODY) }),
            windows: group(0, 6, { glass: path('M -21 -10 L -12 -21 L -2 -21 L -2 -10 Z M 3 -10 L 3 -21 L 15 -21 L 24 -10 Z', BODY) }),
            sign: group(0, 6, { sign: box(38, 14, BODY, { cx: 1, cy: -33, radius: 2 }) }),
            checks: group(0, 6, Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`c${String.fromCharCode(97 + i)}`, box(4, 4, paint.solid(), { cx: -36 + i * 8, cy: -2 })]))),
            wheels: group(0, 6, { set: wheels([[-26, 14], [27, 14]], 10) })
        }, { layers: { sign: 2, checks: 3, wheels: 3 }, texts: { sign: text('the roof sign', [[-16, -33], [18, -21]]) } }),
        symbol('fireEngine', 'Fire engine', 'Draw a fire engine for firefighting', [110, 60], {
            outline: path('M -52 14 L -52 -14 L 22 -14 L 22 -22 L 40 -22 Q 44 -22 46 -18 L 54 -4 L 54 14 Z', BODY),
            ladder: path('M -48 -22 L 16 -22 M -48 -17 L 16 -17 M -44 -22 L -44 -17 M -36 -22 L -36 -17 M -28 -22 L -28 -17 M -20 -22 L -20 -17 M -12 -22 L -12 -17 M -4 -22 L -4 -17 M 4 -22 L 4 -17 M 12 -22 L 12 -17 M -40 -17 L -40 -14 M 8 -17 L 8 -14', paint.line(1.5)),
            window: path('M 28 -18 L 39 -18 Q 41 -18 42 -16 L 48 -5 L 28 -5 Z', BODY),
            doors: path('M -46 -8 L -30 -8 L -30 6 L -46 6 Z M -24 -8 L -8 -8 L -8 6 L -24 6 Z M -2 -8 L 14 -8 L 14 6 L -2 6 Z M 31 -26 L 37 -26 L 37 -22 L 31 -22 Z', BODY),
            wheels: wheels([[-36, 16], [-14, 16], [36, 16]], 9)
        }, { layers: { ladder: 1, window: 2, doors: 3, wheels: 3 } }),
        symbol('patrolCar', 'Patrol car', 'Draw a patrol car for police or security', [100, 62], {
            outline: group(0, 4, { body: path('M -46 14 L -46 0 Q -46 -7 -39 -8 L -26 -10 L -15 -23 Q -12 -26 -7 -26 L 15 -26 Q 20 -26 23 -22 L 33 -10 L 41 -8 Q 47 -7 47 0 L 47 14 Z', BODY) }),
            windows: group(0, 4, { glass: path('M -21 -10 L -12 -21 L -2 -21 L -2 -10 Z M 3 -10 L 3 -21 L 15 -21 L 24 -10 Z', BODY) }),
            lights: group(0, 4, { left: box(10, 6, BODY, { cx: -4, cy: -29, radius: 2 }), right: box(10, 6, BODY, { cx: 6, cy: -29, radius: 2 }) }),
            stripe: group(0, 4, { band: box(93, 6, BODY, { cx: 0.5, cy: 0 }) }),
            wheels: group(0, 4, { set: wheels([[-26, 14], [27, 14]], 10) })
        }, { layers: { lights: 3, stripe: 2, wheels: 3 } }),
        symbol('forklift', 'Forklift', 'Draw a forklift for a warehouse or a loading dock', [100, 78], {
            guard: path('M -30 -8 L -26 -36 L 0 -36 L 4 -8', paint.line(3)),
            outline: path('M -46 18 L -46 -2 Q -46 -8 -40 -8 L 10 -8 L 10 18 Z', BODY),
            mast: path('M 14 -38 L 20 -38 L 20 20 L 14 20 Z', BODY),
            forks: path('M 20 -6 L 25 -6 L 25 16 L 48 16 L 48 20 L 20 20 Z', BODY),
            wheels: wheels([[-32, 22, 9], [0, 22, 10]], 10)
        }, { layers: { guard: 1, mast: 2, forks: 3, wheels: 3 }, anchors: { n: [-1, -38], e: [48, 18], s: [-1, 32], w: [-46, 5] } }),
        symbol('cargoContainer', 'Cargo container', 'Draw a shipping container for freight', [104, 56], {
            outline: box(102, 54, BODY, { radius: 1.5 }),
            ribs: path(Array.from({ length: 11 }, (_, i) => `M ${-44 + i * 6} -23 L ${-44 + i * 6} 23`).join(' ') + ' M 26 -23 L 26 23 M 38 -23 L 38 23', paint.line(1)),
            rods: path('M 30 -20 L 30 20 M 34 -20 L 34 20 M 42 -20 L 42 20 M 46 -20 L 46 20 M 28 2 L 32 2 M 40 2 L 44 2', paint.line(2)),
            plate: box(58, 28, BODY, { cx: -14, radius: 1 }),
            corners: group(0, 0, { a: box(6, 5, paint.solid(), { cx: -47, cy: -22.5 }), b: box(6, 5, paint.solid(), { cx: 47, cy: -22.5 }), c: box(6, 5, paint.solid(), { cx: -47, cy: 22.5 }), d: box(6, 5, paint.solid(), { cx: 47, cy: 22.5 }) })
        }, { layers: { ribs: 2, rods: 2, plate: 2, corners: 3 }, texts: { side: text('the container side', [[-40, -12], [12, 12]]) } }),
        symbol('subwayCar', 'Subway car', 'Draw a subway car for a metro or city rail', [110, 56], {
            outline: path('M -48 16 L -48 -18 Q -48 -24 -42 -24 L 42 -24 Q 50 -24 52 -16 L 54 4 L 54 16 Z', BODY),
            windows: path('M -42 -18 L -30 -18 L -30 -6 L -42 -6 Z M -14 -18 L -2 -18 L -2 -6 L -14 -6 Z M 14 -18 L 26 -18 L 26 -6 L 14 -6 Z M 42 -18 L 49 -18 L 51 -4 L 42 -4 Z', BODY),
            doors: path('M -28 -20 L -16 -20 L -16 14 L -28 14 Z M -22 -20 L -22 14 M 0 -20 L 12 -20 L 12 14 L 0 14 Z M 6 -20 L 6 14 M 28 -20 L 40 -20 L 40 14 L 28 14 Z M 34 -20 L 34 14', BODY),
            wheels: wheels([[-40, 19, 5], [-28, 19, 5], [30, 19, 5], [42, 19, 5]], 5),
            rail: path('M -54 25 L 56 25', paint.line(2))
        }, { layers: { doors: 2, wheels: 3, rail: 3 } }),
        symbol('tram', 'Tram', 'Draw a tram for city rail or a streetcar line', [106, 72], {
            windows: tram(src.tram.windows),
            outline: tram(src.tram.outline),
            wheels: tram.wheels([[2.5, 11], [5, 11], [10, 11], [12.5, 11]], 0.55, 0.25)
        }, { layers: { windows: 2, wheels: 3 } }),
        symbol('kickScooter', 'Kick scooter', 'Draw a kick scooter for a short city trip', [100, 78], {
            outline: kick(src.kickScooter.outline),
            deck: kick('M 4.6 10.95 L 10.2 10.95 L 10.2 11.65 L 4.9 11.65 Z'),
            wheels: kick.wheels([[1.7, 11.28], [13.3, 11.28]], 1.7, 0.7)
        }, { layers: { deck: 2, wheels: 3 } }),
        symbol('canoe', 'Canoe', 'Draw a canoe for paddling, a river or a lake trip', [100, 62], {
            paddle: canoe('M 2.6 1.4 L 3.2 1.4 L 3.2 1.9 L 10 1.9 L 10 2.5 L 3.2 2.5 L 3.2 3 L 2.6 3 Z ' + 'M 9.9 2.2 A 1.7 0.85 0 1 0 13.3 2.2 A 1.7 0.85 0 1 0 9.9 2.2 Z'),
            outline: canoe(src.canoe.outline),
            band: canoe('M 0.6 7.6 L 14.4 7.6 L 14.1 8.4 L 0.9 8.4 Z')
        }, { layers: { paddle: 3, band: 2 } }),
        symbol('pickupTruck', 'Pickup truck', 'Draw a pickup truck for work, a farm or hauling', [100, 60], {
            outline: pickup(src.pickupTruck.outline),
            window: pickup(src.pickupTruck.window),
            wheels: pickup.wheels([[3.5, 10.5], [11.5, 10.5]], 1.4, 0.55)
        }, { layers: { wheels: 3 } }),
        symbol('towTruck', 'Tow truck', 'Draw a tow truck for a breakdown or roadside help', [100, 68], {
            outline: tow(src.towTruck.outline),
            window: tow(src.towTruck.window),
            wheels: tow.wheels([[4.29, 10.71], [11.79, 10.71]], 1.6, 0.6)
        }, { layers: { wheels: 3 } })
    ]
});
