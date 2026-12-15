// Maps and geography: flat clip art of globes, maps, routes and markers for slides, travel pages and lessons. The land
// shapes are invented blobs, never a real country. Text slots sit where a person writes a place name.
import { box, dot, group, mark, notation, oval, paint, path, poly, segment, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const OPEN = { ...ink, fill: 'transparent' };
const DASH = { ...paint.line(2), dash: [4, 3] };
const round = (value) => Math.round(value * 10) / 10;

// The treasure map, binoculars, compass and anchor are traced from Pinhead (https://github.com/waysidemapping/pinhead),
// its icons dedicated to the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): treasure
// map, binoculars, compass and anchor; and the footprints from Twemoji (https://github.com/jdecked/twemoji), its graphics
// © Twitter, Inc and other contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): footprints
// (1f463). Changed: split into parts drawn in this kit's colours with outlines; the compass's face and the anchor's stock
// are added. Each is path data in the source's box (Pinhead's 15 × 15, Twemoji's 36 × 36), made absolute and split
// at its moves.
const src = {
    treasureMap: {
        scroll: 'M 4.78 0.04 C 2.7 0.87 1.46 3.37 2.34 6.93 C 2.42 7.26 2.99 7.7 3.02 8 C 3.05 8.3 2.55 8.45 2.54 8.72 C 2.53 9.26 2.45 9.75 2.33 10.18 L 1.27 9.93 C 0.9 10.36 0.56 10.77 0.38 11.2 C 0.25 11.52 0.18 11.9 0.35 12.26 C 3.24 14.08 8.15 14.97 11.05 15 C 11.49 15.01 11.64 14.93 11.78 14.61 C 11.84 14.5 11.89 14.36 11.96 14.18 C 12.08 13.81 12.23 13.31 12.34 12.7 C 12.45 12.09 12.52 11.38 12.5 10.62 C 12.49 10.24 11.53 9.94 11.55 9.53 C 11.57 9.24 12.36 8.82 12.07 8.23 C 11.4 6.85 11.6 5.79 11.99 4.94 C 12.39 4.09 13.19 3.35 14.37 2.55 C 14.72 2.32 14.61 1.78 14.19 1.7 L 5.04 0.01 C 4.95 -0.02 4.86 0.01 4.78 0.04 Z',
        sheet: 'M 5.04 0.97 L 13.01 2.44 C 12.21 3.07 11.52 3.73 11.14 4.54 C 10.64 5.64 10.64 6.76 11.19 8.36 C 11.31 8.71 10.32 9.29 10.38 9.65 C 10.44 10 11.51 10.49 11.52 10.83 C 11.54 11.51 11.52 11.98 11.42 12.53 C 11.32 13.09 11.22 13.56 11.07 13.86 C 10.93 14.09 10.56 13.9 10.43 13.43 C 10.28 12.83 10.35 12.51 10.67 12.07 C 8.2 11.86 5.73 11.35 3.26 10.4 C 3.39 9.94 3.48 9.68 3.49 9.06 C 3.5 8.75 4 8.72 3.97 8.37 C 3.93 8.02 3.35 7.09 3.25 6.71 C 2.46 3.5 3.49 1.64 5.04 0.97 Z',
        star: 'M 6 1.29 L 5.28 1.9 C 4.99 1.9 4.7 2.04 4.5 2.27 L 3.85 2.41 L 4.25 2.85 C 4.21 3.17 4.33 3.52 4.57 3.74 L 4.49 4.65 L 5.14 3.99 C 5.47 4.02 5.8 3.87 6.01 3.62 L 6.58 3.54 L 6.26 3.05 C 6.31 2.72 6.19 2.37 5.95 2.15 L 6 1.29 Z M 5.33 2.52 C 5.36 2.52 5.4 2.53 5.43 2.55 C 5.66 2.64 5.71 2.95 5.59 3.14 C 5.49 3.35 5.21 3.45 5.02 3.31 C 4.8 3.15 4.83 2.8 5.02 2.63 C 5.1 2.55 5.21 2.51 5.33 2.52 Z',
        cross: 'M 8.19 3.83 L 7.66 4.16 L 8.11 4.91 L 7.44 5.25 L 7.72 5.81 L 8.44 5.44 L 8.99 6.36 L 9.53 6.04 L 9 5.16 L 9.85 4.72 L 9.57 4.17 L 8.67 4.62 L 8.19 3.83 Z',
        route: 'M 6.75 5.09 L 6.46 5.16 C 6.1 5.27 5.76 5.44 5.49 5.7 L 5.92 6.16 C 6.18 5.91 6.53 5.77 6.88 5.71 L 6.75 5.09 Z M 5.05 6.27 L 4.92 6.51 C 4.84 6.71 4.77 6.93 4.72 7.14 L 4.67 7.58 L 5.29 7.65 C 5.31 7.41 5.33 7.16 5.43 6.94 C 5.46 6.81 5.53 6.7 5.59 6.58 L 5.05 6.27 Z M 5.33 8.15 L 4.73 8.33 C 4.81 8.58 4.87 8.84 5.01 9.07 C 5.08 9.25 5.19 9.4 5.3 9.55 L 5.81 9.18 C 5.65 8.97 5.52 8.73 5.43 8.48 L 5.33 8.15 Z M 6.18 9.56 L 5.8 10.06 C 6.15 10.34 6.56 10.52 6.97 10.69 L 7.21 10.11 C 6.85 9.96 6.48 9.81 6.18 9.56 Z M 7.8 10.35 L 7.54 10.92 C 7.86 11.07 8.17 11.27 8.37 11.58 L 8.89 11.24 C 8.78 11.05 8.62 10.89 8.45 10.75 C 8.25 10.59 8.03 10.46 7.8 10.35 Z'
    },
    binoculars: {
        body: 'M 11 2.5 C 12 4 12 4 12.5 5.34 C 13 6.5 13 10.5 13 10.5 C 13 11 9 11 9 10.5 C 9 9.5 9 9.5 9 9.5 C 9 9 8.5 8.5 8.5 8 L 8.5 7.5 L 6.5 7.5 L 6.5 8 C 6.5 8.5 6 9 6 9.5 L 6 10.5 C 6 11 2 11 2 10.5 C 2 10.5 2 6.5 2.5 5.34 C 3 4 3 4 4 2.5 C 4 2 6 2 6 2.5 L 6 3.5 L 9 3.5 C 9 3.5 9 3 9 2.5 C 9 2 11 2 11 2.5 Z',
        lenses: 'M 2.5 11.5 C 1 11.5 1 14 2.5 14 C 2.5 14 5.5 14 5.5 14 C 7 14 7 11.5 5.5 11.5 C 5.5 11.5 2.5 11.5 2.5 11.5 Z M 9.5 11.5 C 8 11.5 8 14 9.5 14 C 9.5 14 12.5 14 12.5 14 C 14 14 14 11.5 12.5 11.5 C 12.5 11.5 9.5 11.5 9.5 11.5 Z',
        eyepieces: 'M 4.5 1 C 3.75 1 3.75 2 4.5 2 L 5.5 2 C 6.25 2 6.25 1 5.5 1 C 5.5 1 4.5 1 4.5 1 Z M 9.5 1 C 8.75 1 8.75 2 9.5 2 C 9.5 2 10.5 2 10.5 2 C 11.25 2 11.25 1 10.5 1 C 10.5 1 9.5 1 9.5 1 Z'
    },
    magneticCompass: {
        disc: 'M 7.5 0 C 11.64 0 15 3.36 15 7.5 C 15 11.64 11.64 15 7.5 15 C 3.36 15 0 11.64 0 7.5 C 0 3.36 3.36 0 7.5 0 Z',
        needle: 'M 10.76 1.88 L 5.35 6.22 L 4.26 13.14 L 9.68 8.72 L 10.76 1.88 Z',
        north: 'M 9.37 4.28 L 8.76 8.18 L 6.28 6.75 L 9.37 4.28 Z',
        ticks: 'M 7.5 11.31 C 7.27 11.31 7.08 11.5 7.08 11.73 L 7.08 12.58 C 7.08 12.81 7.27 13 7.5 13 C 7.73 13 7.92 12.81 7.92 12.58 L 7.92 11.73 C 7.92 11.5 7.73 11.31 7.5 11.31 Z M 9.98 10.95 C 9.86 10.75 9.61 10.68 9.4 10.8 C 9.2 10.91 9.13 11.17 9.25 11.38 L 9.67 12.11 C 9.79 12.31 10.05 12.38 10.25 12.26 C 10.45 12.15 10.52 11.89 10.4 11.69 L 9.98 10.95 Z M 11.38 9.25 C 11.17 9.13 10.91 9.2 10.8 9.4 C 10.68 9.61 10.75 9.86 10.95 9.98 L 11.69 10.4 C 11.89 10.52 12.15 10.45 12.26 10.25 C 12.38 10.05 12.31 9.79 12.11 9.67 L 11.38 9.25 Z M 4.2 9.4 C 4.09 9.2 3.83 9.13 3.62 9.25 L 2.89 9.67 C 2.69 9.79 2.62 10.05 2.74 10.25 C 2.85 10.45 3.11 10.52 3.31 10.4 L 4.05 9.98 C 4.25 9.86 4.32 9.61 4.2 9.4 Z M 3.27 7.08 L 2.42 7.08 C 2.19 7.08 2 7.27 2 7.5 C 2 7.73 2.19 7.92 2.42 7.92 L 3.27 7.92 C 3.5 7.92 3.69 7.73 3.69 7.5 C 3.69 7.27 3.5 7.08 3.27 7.08 Z M 12.58 7.08 L 11.73 7.08 C 11.5 7.08 11.31 7.27 11.31 7.5 C 11.31 7.73 11.5 7.92 11.73 7.92 L 12.58 7.92 C 12.81 7.92 13 7.73 13 7.5 C 13 7.27 12.81 7.08 12.58 7.08 Z M 3.31 4.6 C 3.11 4.48 2.85 4.55 2.74 4.75 C 2.62 4.95 2.69 5.21 2.89 5.33 L 3.62 5.75 C 3.83 5.87 4.09 5.8 4.2 5.6 C 4.32 5.39 4.25 5.14 4.05 5.02 L 3.31 4.6 Z M 12.26 4.75 C 12.15 4.55 11.89 4.48 11.69 4.6 L 10.95 5.02 C 10.75 5.14 10.68 5.39 10.8 5.6 C 10.91 5.8 11.17 5.87 11.38 5.75 L 12.11 5.33 C 12.31 5.21 12.38 4.95 12.26 4.75 Z M 5.33 2.89 C 5.21 2.69 4.95 2.62 4.75 2.74 C 4.55 2.85 4.48 3.11 4.6 3.31 L 5.02 4.05 C 5.14 4.25 5.39 4.32 5.6 4.2 C 5.8 4.09 5.87 3.83 5.75 3.62 L 5.33 2.89 Z M 7.5 2 C 7.27 2 7.08 2.19 7.08 2.42 L 7.08 3.27 C 7.08 3.5 7.27 3.69 7.5 3.69 C 7.73 3.69 7.92 3.5 7.92 3.27 L 7.92 2.42 C 7.92 2.19 7.73 2 7.5 2 Z'
    },
    anchor: {
        outline: 'M 7.5 0 C 5.5 0 4 1.57 4 3.5 C 4 5.06 5.04 6.4 6.5 6.84 L 6.5 12.88 C 5.57 12.72 4.62 12.33 3.85 11.61 C 2.8 10.63 2 9.07 2 6.5 C 2.01 5.94 1.55 5.48 0.98 5.49 C 0.43 5.49 -0.01 5.95 0 6.5 C 0 9.5 1.01 11.7 2.49 13.07 C 3.97 14.45 5.84 15 7.5 15 C 9.17 15 11.04 14.44 12.51 13.06 S 15 9.49 15 6.5 C 15.06 5.1 12.94 5.1 13 6.5 C 13 9.05 12.2 10.61 11.15 11.6 C 10.37 12.32 9.43 12.71 8.5 12.88 L 8.5 6.84 C 9.96 6.41 11 5.06 11 3.5 C 11 1.57 9.5 0 7.5 0 Z M 7.5 2 C 8.33 2 9 2.67 9 3.5 S 8.33 5 7.5 5 S 6 4.33 6 3.5 S 6.67 2 7.5 2 Z'
    },
    footprints: {
        soles: 'M 25.78 4.71 C 27.11 4.71 32.61 6.04 32.61 12.46 S 26.35 28.19 23.98 28.42 C 21.4 28.67 19.78 27.04 19.78 24.42 S 23.86 20.08 21.98 16.13 S 19.65 4.71 25.78 4.71 Z M 9.92 11.71 C 8.58 11.71 3.08 13.04 3.08 19.46 S 9.34 35.19 11.71 35.42 C 14.29 35.67 15.92 34.04 15.92 31.42 S 11.83 27.08 13.71 23.13 S 16.04 11.71 9.92 11.71 Z',
        toes: 'M 32.86 6.94 C 32.42 7.67 32.53 8.54 33.1 8.87 C 33.66 9.2 34.47 8.88 34.9 8.14 C 35.34 7.41 35.23 6.54 34.66 6.21 C 34.1 5.88 33.29 6.21 32.86 6.94 Z M 29.96 4.08 C 29.84 4.92 30.3 5.68 30.98 5.78 C 31.66 5.87 32.31 5.27 32.43 4.42 C 32.55 3.58 32.09 2.82 31.41 2.72 C 30.72 2.63 30.07 3.23 29.96 4.08 Z M 26.73 2.71 C 26.73 3.63 27.33 4.38 28.07 4.38 C 28.8 4.38 29.4 3.63 29.4 2.71 C 29.4 1.79 28.8 1.04 28.07 1.04 S 26.73 1.79 26.73 2.71 Z M 22.94 2.02 C 22.94 3.05 23.58 3.88 24.36 3.88 C 25.14 3.88 25.78 3.05 25.78 2.02 S 25.14 0.17 24.36 0.17 C 23.58 0.17 22.94 1 22.94 2.02 Z M 17.64 4.18 C 18.01 5.64 19.24 6.58 20.38 6.29 C 21.51 5.99 22.13 4.57 21.75 3.11 C 21.37 1.66 20.15 0.71 19.01 1 C 17.87 1.3 17.26 2.72 17.64 4.18 Z M 2.84 13.94 C 3.27 14.67 3.16 15.54 2.59 15.87 C 2.03 16.2 1.22 15.88 0.79 15.14 C 0.36 14.41 0.47 13.54 1.03 13.21 C 1.6 12.88 2.41 13.21 2.84 13.94 Z M 5.74 11.08 C 5.86 11.92 5.4 12.68 4.71 12.78 C 4.03 12.87 3.38 12.27 3.26 11.42 C 3.14 10.58 3.6 9.82 4.29 9.72 C 4.97 9.63 5.62 10.23 5.74 11.08 Z M 8.96 9.71 C 8.96 10.63 8.36 11.37 7.63 11.37 S 6.29 10.63 6.29 9.71 C 6.29 8.79 6.89 8.04 7.63 8.04 C 8.36 8.04 8.96 8.79 8.96 9.71 Z M 12.75 9.02 C 12.75 10.04 12.12 10.88 11.33 10.88 S 9.92 10.05 9.92 9.02 S 10.55 7.17 11.33 7.17 S 12.75 8 12.75 9.02 Z M 18.06 11.18 C 17.68 12.64 16.45 13.58 15.32 13.29 C 14.18 12.99 13.57 11.57 13.94 10.11 C 14.32 8.66 15.55 7.71 16.68 8 C 17.82 8.3 18.43 9.72 18.06 11.18 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const treasure = art([0.18, -0.02, 14.72, 15.01], 5.4);
const binoculars = art([1, 1, 14, 14], 5.4);
const compass = art([0, 0, 15, 15], 5);
const anchor = art([-0.01, 0, 15.06, 15], 5);
const steps = art([0.36, 0.17, 35.34, 35.67], 2.3);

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
        }),
        symbol('treasureMap', 'Treasure map', 'Show a treasure hunt, a quest or a hidden goal', [78, 80], {
            outline: treasure(src.treasureMap.scroll),
            sheet: treasure(src.treasureMap.sheet),
            marks: group(0, 0, { star: treasure(src.treasureMap.star), route: treasure(src.treasureMap.route), cross: treasure(src.treasureMap.cross) })
        }, { layers: { sheet: 2, marks: 3 } }),
        symbol('binoculars', 'Binoculars', 'Show looking ahead, sightseeing or bird watching', [70, 70], {
            outline: binoculars(src.binoculars.body),
            lenses: binoculars(src.binoculars.lenses),
            eyepieces: binoculars(src.binoculars.eyepieces)
        }, { layers: { lenses: 2, eyepieces: 3 } }),
        symbol('magneticCompass', 'Compass', 'Show finding the way, a bearing or a direction to take', [75, 75], {
            outline: compass(src.magneticCompass.disc),
            face: group(0, 0, { disc: compass('M 1.2 7.5 A 6.3 6.3 0 1 0 13.8 7.5 A 6.3 6.3 0 1 0 1.2 7.5 Z'), ticks: compass(src.magneticCompass.ticks) }),
            needle: group(0, 0, { needle: compass(src.magneticCompass.needle), north: compass(src.magneticCompass.north, paint.solid()) })
        }, { layers: { face: 2, needle: 3 } }),
        symbol('anchor', 'Anchor', 'Show a harbour, a port or holding steady', [75, 75], {
            outline: anchor(src.anchor.outline),
            stock: anchor('M 4.6 7.2 L 10.4 7.2 C 10.8 7.2 11 7.4 11 7.8 C 11 8.2 10.8 8.4 10.4 8.4 L 4.6 8.4 C 4.2 8.4 4 8.2 4 7.8 C 4 7.4 4.2 7.2 4.6 7.2 Z')
        }, { layers: { stock: 2 } }),
        symbol('footprints', 'Footprints', 'Show a walking trail, steps taken or a journey on foot', [80, 82], {
            outline: steps(src.footprints.soles),
            toes: steps(src.footprints.toes)
        }, { layers: { toes: 2 } })
    ]
});
