// Food and drink: flat clip art, each its main body, its second part (a filling, a leaf, a drink) and its details
// (toppings, steam, a shine), so a duotone or tritone theme colours them apart.
import { box, dot, group, notation, oval, paint, path, poly, symbol } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const SOLID = paint.solid();
const ink = paint.line(1.2);

// The bread, banana, grapes, donut and croissant are traced from Pinhead (https://github.com/waysidemapping/pinhead), its
// icons dedicated to the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): loaf of
// bread, banana, grapes, donut and croissant; and the strawberry from Twemoji (https://github.com/jdecked/twemoji), its
// graphics © Twitter, Inc and other contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/):
// strawberry (1f353). Changed: split into parts drawn in this kit's colours with outlines; the loaf's scores are filled
// and its base added, the donut's dough is cut through and its icing added, and the banana's ridge, the grapes' leaf and
// shine are added. Each is path data in the source's box (Pinhead's 15 × 15, Twemoji's 36 × 36), made absolute and split
// at its moves.
const src = {
    bread: {
        outline: 'M 7.64 3.5 L 7.5 3.5 C 7.84 3.5 8.19 3.51 8.53 3.54 C 9.4 4.44 9.96 5.18 10.21 5.77 C 10.4 6.2 10.59 6.78 10.81 7.52 C 10.83 7.61 10.91 7.68 11 7.69 C 11.14 7.72 11.27 7.63 11.29 7.49 C 11.43 6.77 11.5 6.2 11.5 5.77 C 11.5 5.25 11.29 4.62 10.87 3.88 C 11.26 3.96 11.64 4.06 12.03 4.18 L 12.53 4.34 C 12.83 4.43 13.1 4.6 13.31 4.82 L 14.12 5.62 C 14.68 6.18 15 6.95 15 7.74 L 15 10.13 C 15 10.63 14.62 11.06 14.12 11.12 C 12.04 11.37 9.83 11.5 7.5 11.5 C 5.46 11.5 3.51 11.4 1.67 11.21 L 0.88 11.12 C 0.38 11.06 0 10.63 0 10.13 L 0 7.74 C 0 7.01 0.27 6.31 0.74 5.77 L 0.88 5.62 L 1.69 4.82 C 1.9 4.6 2.17 4.43 2.47 4.34 C 2.68 4.27 2.88 4.2 3.09 4.14 C 3.65 4.78 4.02 5.32 4.21 5.77 C 4.4 6.2 4.59 6.78 4.81 7.52 C 4.83 7.61 4.91 7.68 5 7.69 C 5.14 7.72 5.27 7.63 5.29 7.49 C 5.43 6.77 5.5 6.2 5.5 5.77 C 5.5 5.17 5.21 4.41 4.64 3.5 L 4.98 3.71 C 5.19 3.67 5.4 3.64 5.61 3.62 C 6.44 4.48 6.97 5.2 7.21 5.77 C 7.4 6.2 7.59 6.78 7.81 7.52 C 7.83 7.61 7.91 7.68 8 7.69 C 8.14 7.72 8.27 7.63 8.29 7.49 C 8.43 6.77 8.5 6.2 8.5 5.77 C 8.5 5.17 8.21 4.41 7.64 3.5 L 7.64 3.5 Z',
        scores: 'M 3.09 4.14 C 3.65 4.78 4.02 5.32 4.21 5.77 C 4.4 6.2 4.59 6.78 4.81 7.52 C 4.83 7.61 4.91 7.68 5 7.69 C 5.14 7.72 5.27 7.63 5.29 7.49 C 5.43 6.77 5.5 6.2 5.5 5.77 C 5.5 5.17 5.21 4.41 4.64 3.5 L 4.98 3.71 Z M 5.61 3.62 C 6.44 4.48 6.97 5.2 7.21 5.77 C 7.4 6.2 7.59 6.78 7.81 7.52 C 7.83 7.61 7.91 7.68 8 7.69 C 8.14 7.72 8.27 7.63 8.29 7.49 C 8.43 6.77 8.5 6.2 8.5 5.77 C 8.5 5.17 8.21 4.41 7.64 3.5 Z M 8.53 3.54 C 9.4 4.44 9.96 5.18 10.21 5.77 C 10.4 6.2 10.59 6.78 10.81 7.52 C 10.83 7.61 10.91 7.68 11 7.69 C 11.14 7.72 11.27 7.63 11.29 7.49 C 11.43 6.77 11.5 6.2 11.5 5.77 C 11.5 5.25 11.29 4.62 10.87 3.88 Z',
        base: 'M 0 9.6 L 15 9.6 L 15 10.13 C 15 10.63 14.62 11.06 14.12 11.12 C 12.04 11.37 9.83 11.5 7.5 11.5 C 5.46 11.5 3.51 11.4 1.67 11.21 L 0.88 11.12 C 0.38 11.06 0 10.63 0 10.13 Z'
    },
    banana: {
        tip: 'M 3.15 0.02 C 3.36 0.01 3.67 0.03 3.93 0.06 C 4.21 0.08 4.42 0.34 4.4 0.62 L 4.26 2.64 C 4.06 2.62 3.6 2.6 3.35 2.62 C 3.07 2.64 2.59 2.74 2.41 2.78 L 2 0.77 C 1.95 0.5 2.12 0.22 2.4 0.16 C 2.65 0.1 2.95 0.04 3.15 0.02 Z',
        outline: 'M 3.39 3.22 C 3.64 3.2 4.08 3.23 4.29 3.24 C 4.29 3.25 4.3 3.26 4.31 3.26 C 5.36 4.19 5.98 6.84 7.18 8.45 C 8.81 10.66 13.54 12.1 12.95 14.31 C 12.43 16.26 6.31 13.56 4.26 11.27 C 2.46 9.26 1.44 5.04 2.46 3.47 C 2.47 3.45 2.49 3.41 2.49 3.38 C 2.7 3.33 3.13 3.24 3.39 3.22 Z'
    },
    grapes: {
        outline: 'M 3 12.75 C 3 13.25 3 13.75 3.5 14.25 C 3.5 14.75 3 15 2.25 15 C 1.5 15 1 14.5 1 13.75 C 1 13 1.5 12.5 2.25 12.5 C 2.75 12.5 3 12.75 3 12.75 Z M 4.5 6.25 C 4.75 5.75 5 5.5 5.5 5.25 C 5.5 4.25 5 3.75 4.25 3.75 C 3.5 3.75 3 4.25 3 5 C 3 5.25 3 5.75 3.5 6 C 4 6 4.25 6 4.5 6.25 Z M 4.5 11.75 C 4 11.75 3.5 12.25 3.5 13 C 3.5 13.75 4 14.25 4.75 14.25 C 5.5 14.25 6 13.75 6 13.5 C 5.5 13 5.5 12.5 5.5 12 C 5 12 4.75 12 4.5 11.75 Z M 3.5 10 C 3.5 10 3.25 9.5 2.75 9.5 C 2 9.5 1.5 10 1.5 10.75 C 1.5 11.5 2 12 2.75 12 C 3.5 12 3.75 11.5 3.75 11.25 C 3.5 11 3.25 10.75 3.5 10 Z M 5.25 11.5 C 5.75 11.5 5.75 11 6.25 10.75 C 6.25 10.75 5.75 10.25 6 9.5 C 6 9.5 6 9 5.25 9 C 4.5 9 4 9.5 4 10.25 C 4 11 4.5 11.5 5.25 11.5 Z M 7.25 5.5 C 8 5.5 8.5 5 8.5 4.25 C 8.5 3.5 8 3 7.25 3 C 6.5 3 6 3.5 6 4.25 C 6 4.75 6.25 5 6.5 5.25 C 6.75 5.25 7.25 5.5 7.25 5.5 Z M 10.25 11.5 C 11 11.5 11.5 11 11.5 10.25 C 11.5 10 11.5 9.75 11.25 9.5 C 10.75 9.5 10.5 9.25 10.25 9 C 9.75 9 9.5 9.25 9.5 9.25 C 9.75 9.75 9.5 10.25 9.25 10.75 C 9.25 11 9.5 11.5 10.25 11.5 Z M 10.75 6 C 11.44 6 12 5.5 12 4.75 C 12 4 11.5 3.5 10.75 3.5 C 10 3.5 9.5 4 9.5 4.75 C 9.5 5.25 9.75 5.5 9.75 5.5 C 10 5.6 10.25 5.75 10.44 5.96 C 10.5 6 10.65 6 10.75 6 Z M 11.75 9 C 12.5 9 13 8.5 13 7.75 C 13 7 12.5 6.5 11.75 6.5 C 11.25 6.5 11 6.75 11 6.75 C 11 6.75 11.25 7.75 10.75 8.25 C 10.75 8.75 11.25 9 11.75 9 Z M 7.25 13.5 C 8 13.5 8.5 13 8.5 12.25 C 8.5 12 8.5 11.75 8.25 11.5 C 7.5 11.75 7.25 11.5 6.75 11.25 C 6.5 11.25 6 11.5 6 12.25 C 6 13 6.5 13.5 7.25 13.5 Z M 9.25 8.5 C 10 8.5 10.5 8 10.5 7.25 C 10.5 6.5 10 6 9.25 6 C 8.5 6 8 6.5 8 7.25 C 8 7.75 8.25 8 8.25 8 C 8.75 8 9 8.25 9.25 8.5 Z M 3.25 9 C 4 9 4.5 8.5 4.5 7.75 C 4.5 7 4 6.5 3.25 6.5 C 2.5 6.5 2 7 2 7.75 C 2 8.5 2.5 9 3.25 9 Z M 6.25 8.25 C 7 8.25 7.5 7.75 7.5 7 C 7.5 6.25 7 5.75 6.25 5.75 C 5.5 5.75 5 6.25 5 7 C 5 7.75 5.5 8.25 6.25 8.25 Z M 7.75 11 C 8.5 11 9 10.5 9 9.75 C 9 9 8.5 8.5 7.75 8.5 C 7 8.5 6.5 9 6.5 9.75 C 6.5 10.5 7 11 7.75 11 Z',
        stem: 'M 13.25 0.25 C 12.25 0.25 10.5 1.5 9.25 2.75 C 8.75 3.25 9.25 3.75 9.75 3.25 C 11.25 1.75 12 1.25 13.5 0.75 C 14 0.5 14 0.25 13.25 0.25 Z'
    },
    donut: {
        dough: 'M 7.5 0 C 11.64 0 15 3.36 15 7.5 C 15 11.64 11.64 15 7.5 15 C 3.36 15 0 11.64 0 7.5 C 0 3.36 3.36 0 7.5 0 Z M 7.5 5.19 C 6.23 5.19 5.19 6.23 5.19 7.5 C 5.19 8.78 6.23 9.81 7.5 9.81 C 8.78 9.81 9.81 8.78 9.81 7.5 C 9.81 6.23 8.78 5.19 7.5 5.19 Z',
        sprinkles: 'M 7.21 11.12 C 7.12 10.88 6.35 11.16 6.42 11.38 C 6.48 11.61 6.83 12.78 6.93 13.04 C 7.02 13.3 7.83 13.04 7.75 12.78 C 7.67 12.53 7.3 11.35 7.21 11.12 Z M 3.51 11.31 C 3.24 11.22 3 12.06 3.23 12.16 C 3.47 12.27 4.67 12.65 4.88 12.7 C 5.09 12.75 5.39 11.98 5.15 11.88 C 4.99 11.8 3.77 11.4 3.51 11.31 Z M 9.7 10.98 C 9.47 10.89 9.12 11.66 9.39 11.79 C 9.69 11.92 10.75 12.33 11 12.41 C 11.25 12.48 11.61 11.73 11.31 11.6 C 11.02 11.47 9.93 11.07 9.7 10.98 Z M 11.32 9.23 C 11.05 9.19 10.91 10.04 11.2 10.09 C 11.48 10.14 12.67 10.32 12.91 10.33 C 13.16 10.34 13.29 9.51 13.03 9.47 C 12.78 9.44 11.59 9.28 11.32 9.23 Z M 2.64 8.65 C 2.42 8.64 2.31 9.49 2.55 9.52 C 2.8 9.55 3.99 9.68 4.27 9.7 C 4.56 9.72 4.59 8.86 4.37 8.84 C 4.14 8.81 2.86 8.67 2.64 8.65 Z M 12.74 6.37 C 12.65 6.64 12.2 7.86 12.12 8.07 C 12.05 8.28 12.86 8.54 12.95 8.31 C 13.05 8.08 13.42 6.94 13.5 6.67 C 13.58 6.41 12.83 6.11 12.74 6.37 Z M 2.74 5.57 C 2.54 5.73 1.6 6.61 1.42 6.77 C 1.25 6.93 1.8 7.58 1.97 7.44 C 2.14 7.3 3.03 6.46 3.24 6.26 C 3.44 6.06 2.93 5.41 2.74 5.57 Z M 11.71 3.53 C 11.59 3.35 10.86 3.69 10.99 3.94 C 11.13 4.19 11.71 5.25 11.83 5.45 C 11.95 5.66 12.71 5.24 12.59 5.03 C 12.47 4.83 11.84 3.72 11.71 3.53 Z M 7.96 3.47 C 7.77 3.41 7.46 4.2 7.69 4.29 C 7.92 4.39 9.08 4.75 9.34 4.83 C 9.59 4.91 9.84 4.09 9.61 4.01 C 9.38 3.92 8.15 3.54 7.96 3.47 Z M 2.66 3.53 C 2.28 3.52 2.31 4.39 2.57 4.41 C 2.83 4.42 4.07 4.52 4.3 4.53 C 4.56 4.53 4.69 3.64 4.41 3.63 C 4.21 3.61 3.03 3.55 2.66 3.53 Z M 5.09 1.48 C 4.94 1.38 4.34 1.99 4.55 2.16 C 4.77 2.33 5.71 3.09 5.92 3.22 C 6.13 3.36 6.65 2.72 6.45 2.54 C 6.25 2.36 5.25 1.59 5.09 1.48 Z M 9.44 1.16 C 9.19 1.19 7.97 1.39 7.73 1.43 C 7.48 1.47 7.61 2.31 7.86 2.28 C 8.11 2.25 9.34 2.07 9.57 2.01 C 9.8 1.95 9.68 1.13 9.44 1.16 Z'
    },
    croissant: {
        middle: 'M 5.29 4.38 L 6 9.5 A 0.98 0.98 0 0 0 7 10.5 L 8 10.5 A 0.98 0.98 0 0 0 9 9.5 L 9.71 4.38 C 9.71 3 7.5 3 7.5 3 S 5.29 3 5.29 4.38 Z',
        sides: 'M 3.5 5 C 2 5 2 6 2 6 L 3 10 L 4.5 10 A 0.79 0.79 0 0 0 5.29 9.24 L 4.5 5 Z M 11.5 5 C 13 5 13 6 13 6 L 12 10 L 10.5 10 A 0.79 0.79 0 0 1 9.71 9.24 L 10.5 5 Z',
        tips: 'M 1.5 7.5 A 1.53 1.53 0 0 0 0.44 7.91 A 1.37 1.37 0 0 0 0 8.79 L 0 11 L 0.88 11 A 1.02 1.02 0 0 0 2 10 Z M 13.5 7.5 A 1.53 1.53 0 0 1 14.56 7.91 A 1.37 1.37 0 0 1 15 8.79 L 15 11 L 14.12 11 A 1.02 1.02 0 0 1 13 10 Z'
    },
    strawberry: {
        outline: 'M 22.61 34.85 C 26.08 33.69 28.73 31.81 28.73 25.47 C 28.74 21.46 33 17 33 12.92 C 33 9 28.38 2.54 17.9 3.64 C 7.12 4.76 3 8 3 15.07 C 3 20 8.3 23.45 11.13 28.59 C 13 32 18.55 38.19 22.61 34.85 Z',
        leaves: 'M 26.25 3.57 C 24.97 2.53 22.97 2.02 20.9 1.9 C 21.18 1.86 21.44 1.82 21.72 1.8 C 22.7 1.74 25.34 0.57 23.12 0.71 C 22.15 0.78 21.22 0.97 20.29 1.14 C 20.52 0.98 20.76 0.83 21.03 0.7 C 21 0 17 0 14.98 1.69 C 14.47 1.58 14 1 11 1 C 9 1 6.32 1.93 8 2 C 8.92 2.04 10 2 9.86 2.37 C 9.2 2.42 6 3 6 4 C 6 4.35 8.76 3.83 9 4 C 7.28 4.64 6 6 6 7 C 6 7.42 8.21 6.18 9 6 C 8 7 7.6 7.7 7.66 8.43 C 7.7 8.9 10.05 8.34 10.29 8.26 C 11.11 7.99 14 7 14.89 5.53 C 15.01 5.82 17.85 6.87 19 7 C 19.53 7.06 21.62 7.27 21.14 6.29 C 21 6 20 5 19.7 4.03 C 20.14 4.01 28 5 26.25 3.57 Z',
        seeds: 'M 9.34 17.31 C 9.2 15.85 6.8 14.05 7.01 16.31 C 7.14 17.77 9.55 19.56 9.34 17.31 Z M 16.8 17.86 C 16.73 17.24 16.52 16.67 16.11 16.19 C 15.64 15.64 15.04 15.83 14.88 16.5 C 14.69 17.3 14.96 18.26 15.48 18.88 L 15.52 18.92 C 15.31 18.4 15.1 17.87 14.88 17.35 L 14.89 17.4 C 14.96 18.04 15.28 19.13 16.02 19.3 C 16.78 19.48 16.85 18.31 16.8 17.86 Z M 22.55 13.02 C 23.03 12.06 22.72 9.06 21.72 11.06 C 21.24 12.02 21.55 15.03 22.55 13.02 Z M 29.76 11.56 C 29.73 11.2 29.69 10.78 29.37 10.55 C 28.18 9.69 26.99 12.91 27.98 13.63 C 28 13.64 28.02 13.66 28.04 13.67 L 27.71 12.75 C 27.71 12.77 27.71 12.79 27.71 12.8 C 27.76 13.37 28.09 14.18 28.8 13.75 C 29.46 13.35 29.82 12.31 29.76 11.56 Z M 28.42 20.13 C 29.43 18.56 27.87 16.68 26.64 18.59 C 25.62 20.15 27.18 22.04 28.42 20.13 Z M 22.67 23.02 C 22.84 21.08 20.36 20.27 20.16 22.53 C 19.98 24.46 22.47 25.28 22.67 23.02 Z M 12.77 21.81 L 12.72 21.81 L 14.08 22.53 C 14.08 22.53 14.07 22.52 14.07 22.51 C 13.76 22.23 12.71 21.43 12.28 21.92 C 11.84 22.42 12.78 23.34 13.08 23.62 C 13.42 23.94 14.01 24.39 14.51 24.35 C 15.95 24.26 13.73 21.75 12.77 21.81 Z M 26 27.72 C 26.97 26.65 26.72 23.67 25.2 25.34 C 24.23 26.41 24.48 29.39 26 27.72 Z M 12.6 13.75 C 12.69 13.75 12.79 13.74 12.88 13.73 C 13.58 13.69 13.88 12.28 13.92 11.78 C 13.97 11.21 13.88 10.33 13.14 10.38 L 12.85 10.39 C 12.15 10.44 11.85 11.85 11.81 12.35 C 11.77 12.92 11.86 13.8 12.6 13.75 Z M 20.45 29.01 C 20.84 29.77 20.7 30.63 20.13 30.93 S 18.77 30.85 18.37 30.08 C 17.98 29.32 18.12 28.46 18.69 28.17 C 19.27 27.87 20.05 28.25 20.45 29.01 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);
/** A round dot of radius r at [x, y] in the source's units, as path data */
const spot = (x, y, r) => `M ${x - r} ${y} A ${r} ${r} 0 1 0 ${x + r} ${y} A ${r} ${r} 0 1 0 ${x - r} ${y} Z`;

/** A donut's icing about [7.5, 7.5]: a scalloped edge of `n` drips around radius r, its hole cut through */
function icing(n, r, hole) {
    const at = (angle, radius) => [7.5 + radius * Math.cos(angle), 7.5 + radius * Math.sin(angle)].map((v) => Math.round(v * 100) / 100).join(' ');
    const step = (2 * Math.PI) / n;
    const edge = Array.from({ length: n }, (_, index) => `Q ${at((index + 0.5) * step, r + 1.1)} ${at((index + 1) * step, r)}`).join(' ');
    return `M ${at(0, r)} ${edge} Z M 7.5 ${7.5 - hole} A ${hole} ${hole} 0 0 0 7.5 ${7.5 + hole} A ${hole} ${hole} 0 0 0 7.5 ${7.5 - hole} Z`;
}

const bread = art([0, 3.5, 15, 11.5], 6.2);
const banana = art([1.44, 0, 13.54, 15.2], 5);
const grapes = art([1, 0.25, 14, 15], 5);
const donut = art([0, 0, 15, 15], 4.8);
const croissant = art([0, 3, 15, 11], 6);
const strawberry = art([3, 0, 33, 36], 2.2);

/** A leaf of a carrot's greens, turned by `rotate` degrees about its foot */
const leaf = (rotate, length) => group(0, 0, { blade: oval(11, length, BODY, { cy: -length / 2 }) }, rotate);

export default notation({
    key: 'food',
    short: 'Food',
    title: 'Food and drink',
    industries: ['hospitality', 'retail', 'health', 'education', 'all'],
    workTypes: ['menus', 'illustrations', 'recipes', 'nutrition charts'],
    uses: ['illustrate a menu, recipe or meal plan', 'draw fruit, vegetables, snacks and drinks'],
    shapes: [
        symbol('apple', 'Apple', 'Draw an apple for fruit or healthy eating', [64, 72], {
            outline: path('M 0 -12 C 8 -20 30 -20 30 3 C 30 23 16 35 8 33 C 4 32 -4 32 -8 33 C -16 35 -30 23 -30 3 C -30 -20 -8 -20 0 -12 Z', BODY),
            leaf: path('M 2 -22 C 8 -33 20 -34 23 -30 C 17 -21 8 -20 2 -22 Z', BODY),
            stem: path('M 0 -12 C 0 -20 1 -27 4 -33', paint.line(2.5))
        }, { layers: { stem: 3 } }),
        symbol('pizzaSlice', 'Pizza slice', 'Draw a pizza slice for fast food or a party', [80, 76], {
            outline: poly([[-32, -26], [32, -26], [0, 38]], BODY),
            crust: box(76, 12, BODY, { cy: -31, radius: 6 }),
            toppings: group(0, 0, { first: dot(6, BODY, { cx: -12, cy: -12 }), second: dot(5, BODY, { cx: 11, cy: -8 }), third: dot(4.5, BODY, { cx: -1, cy: 9 }), fourth: dot(2.5, BODY, { cx: 1, cy: 24 }) })
        }, { layers: { toppings: 3 } }),
        symbol('burger', 'Burger', 'Draw a burger for fast food or a takeaway', [88, 56], {
            outline: path('M -38 -8 C -38 -32 38 -32 38 -8 Z M -38 12 L 38 12 L 38 18 C 38 24 34 26 30 26 L -30 26 C -34 26 -38 24 -38 18 Z', BODY),
            patty: box(82, 11, BODY, { cy: 4, radius: 5.5 }),
            greens: path('M -42 -9 L 42 -9 L 42 -3 Q 35 2 28 -3 Q 21 2 14 -3 Q 7 2 0 -3 Q -7 2 -14 -3 Q -21 2 -28 -3 Q -35 2 -42 -3 Z', BODY),
            seeds: path('M -16 -20 L -12 -21 M 2 -24 L 6 -24 M 16 -19 L 20 -18 M -4 -15 L 0 -15', paint.line(2))
        }, { layers: { greens: 3, seeds: 1 } }),
        symbol('cupcake', 'Cupcake', 'Draw a cupcake for baking or a celebration', [64, 76], {
            outline: poly([[-22, 4], [22, 4], [16, 36], [-16, 36]], BODY),
            lines: path('M -11 4 L -8 36 M 0 4 L 0 36 M 11 4 L 8 36', paint.line(1.5)),
            frosting: path('M -25 6 C -33 6 -32 -8 -24 -8 C -26 -20 -10 -22 -8 -16 C -6 -28 10 -28 10 -18 C 16 -22 28 -16 24 -8 C 32 -8 33 6 25 6 Z', BODY),
            cherry: dot(5.5, BODY, { cx: 1, cy: -29 })
        }, { layers: { cherry: 3 } }),
        symbol('iceCream', 'Ice cream', 'Draw an ice cream cone for a sweet treat', [56, 84], {
            outline: poly([[-18, -4], [18, -4], [0, 40]], BODY),
            waffle: path('M -6 -4 L 6 25.5 M 6 -4 L 12 10.5 M 6 -4 L -6 25.5 M -6 -4 L -12 10.5', paint.line(1.5)),
            scoop: path('M -20 -4 C -27 -4 -27 -15 -20 -17 C -21 -38 21 -38 20 -17 C 27 -15 27 -4 20 -4 Z', BODY),
            sprinkles: path('M -10 -24 L -7 -21 M 2 -30 L 6 -30 M 10 -20 L 12 -24 M -2 -14 L 1 -17', paint.line(2))
        }, { layers: { waffle: 1, sprinkles: 3 } }),
        symbol('carrot', 'Carrot', 'Draw a carrot for vegetables or a harvest', [56, 92], {
            greens: group(0, -14, { left: leaf(-32, 26), middle: leaf(0, 30), right: leaf(32, 26) }),
            outline: path('M -12 -11 C -12 -18 12 -18 12 -11 C 12 6 5 32 0 44 C -5 32 -12 6 -12 -11 Z', BODY),
            lines: path('M -11 -2 L -4 -2 M 4 9 L 9 9 M -8 20 L -3 20', paint.line(1.5))
        }),
        symbol('bread', 'Bread', 'Draw a loaf of bread for a bakery', [96, 52], {
            outline: bread(src.bread.outline),
            base: bread(src.bread.base),
            scores: bread(src.bread.scores)
        }, { layers: { base: 2, scores: 3 } }),
        symbol('cheese', 'Cheese', 'Draw a wedge of cheese for a deli or dairy', [84, 56], {
            outline: box(76, 30, BODY, { cy: 11 }),
            top: poly([[-38, -4], [22, -26], [38, -4]], BODY),
            holes: group(0, 0, { first: dot(5, BODY, { cx: -22, cy: 11 }), second: dot(4, BODY, { cx: 4, cy: 17 }), third: dot(3, BODY, { cx: 24, cy: 6 }), fourth: oval(10, 4, BODY, { cx: 12, cy: -12 }) })
        }, { layers: { holes: 3 } }),
        symbol('bottle', 'Bottle', 'Draw a bottle for a drink or a beverage', [40, 96], {
            outline: path('M -6 -41 L 6 -41 L 6 -28 C 6 -20 16 -16 16 -4 L 16 41 C 16 45 14 47 10 47 L -10 47 C -14 47 -16 45 -16 41 L -16 -4 C -16 -16 -6 -20 -6 -28 Z', BODY),
            wrapper: box(32, 24, BODY, { cy: 16 }),
            cap: box(15, 8, BODY, { cy: -45, radius: 1.5 })
        }, { layers: { cap: 3 } }),
        symbol('wineGlass', 'Wine glass', 'Draw a wine glass for drinks or a toast', [56, 84], {
            stem: path('M -2 -2 L 2 -2 L 2 34 C 8 34 16 35 16 38 C 16 41 -16 41 -16 38 C -16 35 -8 34 -2 34 Z', BODY),
            outline: path('M -20 -40 L 20 -40 C 22 -20 16 -4 0 -2 C -16 -4 -22 -20 -20 -40 Z', BODY),
            wine: path('M -19.5 -24 L 19.5 -24 C 18.5 -12 13 -3.5 0 -2.5 C -13 -3.5 -18.5 -12 -19.5 -24 Z', BODY),
            shine: path('M -13 -35 C -14 -29 -13 -24 -11 -20', paint.line(2))
        }, { layers: { stem: 1, shine: 3 } }),
        symbol('friedEgg', 'Fried egg', 'Draw a fried egg for breakfast or a brunch', [84, 64], {
            outline: path('M -6 -28 C 12 -34 30 -24 32 -8 C 40 4 30 26 10 26 C -2 32 -24 30 -32 16 C -42 2 -30 -22 -6 -28 Z', BODY),
            yolk: dot(12, BODY, { cx: -2, cy: -1 }),
            shine: path('M -9 -5 A 7 7 0 0 1 -3 -8', paint.line(2))
        }, { layers: { shine: 3 } }),
        symbol('soupBowl', 'Soup bowl', 'Draw a bowl of hot soup for a meal', [88, 68], {
            base: box(28, 6, BODY, { cy: 30, radius: 1.5 }),
            outline: path('M -40 -4 L 40 -4 C 40 18 22 28 0 28 C -22 28 -40 18 -40 -4 Z', BODY),
            soup: oval(80, 10, BODY, { cy: -4 }),
            steam: path('M -14 -12 C -20 -18 -8 -24 -14 -32 M 0 -12 C -6 -18 6 -24 0 -32 M 14 -12 C 8 -18 20 -24 14 -32', paint.line(1.5))
        }, { layers: { base: 1, steam: 3 } }),
        symbol('coffeeBeans', 'Coffee beans', 'Draw coffee beans for a cafe or a roastery', [84, 72], {
            outline: group(-16, 6, { bean: oval(26, 36, BODY) }, -30),
            beans: group(0, 0, { second: group(16, -12, { bean: oval(24, 32, BODY) }, 30), third: group(20, 18, { bean: oval(22, 30, BODY) }, 75) }),
            creases: group(0, 0, {
                first: group(-16, 6, { crease: path('M 0 -15 C -7 -6 7 6 0 15', paint.line(2)) }, -30),
                second: group(16, -12, { crease: path('M 0 -13 C -6 -5 6 5 0 13', paint.line(2)) }, 30),
                third: group(20, 18, { crease: path('M 0 -12 C -6 -4 6 4 0 12', paint.line(2)) }, 75)
            })
        }, { layers: { beans: 1, creases: 3 } }),
        symbol('saladBowl', 'Salad bowl', 'Draw a bowl of salad for a healthy meal', [88, 66], {
            greens: path('M -36 0 C -42 -12 -32 -20 -24 -14 C -24 -28 -8 -30 -4 -20 C 0 -32 20 -30 18 -16 C 28 -22 40 -14 36 0 Z', BODY),
            tomatoes: group(0, 0, { left: dot(5.5, BODY, { cx: -14, cy: -10 }), right: dot(5, BODY, { cx: 11, cy: -12 }), leaf: path('M -2 -4 C 2 -14 10 -18 18 -18', paint.line(2)) }),
            outline: path('M -42 -3 L 42 -3 C 42 17 24 27 0 27 C -24 27 -42 17 -42 -3 Z', BODY),
            base: box(28, 6, BODY, { cy: 30, radius: 1.5 })
        }, { layers: { greens: 2, tomatoes: 3, base: 1 } }),
        symbol('taco', 'Taco', 'Draw a taco for street food or a fiesta', [96, 76], {
            lettuce: group(0, 2, { leaves: path('M -38 -12 Q -36 -24 -28 -19 Q -24 -31 -15 -23 Q -9 -35 -1 -25 Q 5 -37 13 -25 Q 19 -35 25 -23 Q 33 -31 35 -19 Q 41 -24 40 -12 Z', BODY) }, -15),
            fillings: group(0, 2, { first: dot(5, BODY, { cx: -18, cy: -19 }), second: dot(5, BODY, { cx: 4, cy: -22 }), third: dot(4.5, BODY, { cx: 24, cy: -18 }) }, -15),
            outline: group(0, 2, { shell: path('M -40 -14 L 40 -14 A 40 40 0 0 1 -40 -14 Z', BODY) }, -15),
            fold: group(0, 2, { edge: path('M -31 -14 A 31 31 0 0 0 31 -14', { ...paint.line(1.5), fill: 'transparent' }) }, -15),
            spots: group(0, 2, { dots: path('M -26 4 L -24 4 M -12 14 L -10 14 M 6 16 L 8 16 M 20 8 L 22 8 M -4 4 L -2 4 M 12 -2 L 14 -2', paint.line(2.5)) }, -15)
        }, { layers: { lettuce: 2, fillings: 3, fold: 1, spots: 3 } }),
        symbol('sushi', 'Sushi', 'Draw sushi for a Japanese meal', [96, 48], {
            outline: box(42, 18, BODY, { cx: -23, cy: 8, radius: 9 }),
            fish: path('M -46 2 C -46 -10 -34 -14 -22 -14 C -6 -14 2 -10 2 0 C -10 -4 -36 -4 -46 2 Z', BODY),
            roll: group(26, 0, { nori: dot(22, BODY), rice: dot(16, BODY) }),
            details: group(0, 0, { stripes: path('M -34 -9 L -30 -3 M -24 -11 L -20 -4 M -14 -11 L -10 -4', paint.line(1.5)), filling: dot(6, BODY, { cx: 26 }) })
        }, { layers: { fish: 2, roll: 2, details: 3 } }),
        symbol('cakeSlice', 'Cake slice', 'Draw a slice of cake for a birthday or dessert', [84, 72], {
            outline: box(72, 34, BODY, { cy: 14 }),
            top: poly([[-36, -3], [20, -24], [36, -3]], BODY),
            frosting: path('M -36 -3 L 36 -3 L 36 4 Q 32 9 28 4 Q 23 11 18 4 Q 12 9 6 4 Q 0 11 -6 4 Q -12 9 -18 4 Q -24 11 -30 4 Q -33 8 -36 4 Z', BODY),
            filling: box(72, 6, BODY, { cy: 18 }),
            cherry: group(0, 0, { fruit: dot(6, BODY, { cx: 18, cy: -28 }), stem: path('M 18 -34 C 18 -38 20 -40 24 -40', paint.line(2)) })
        }, { layers: { frosting: 2, filling: 3, cherry: 3 } }),
        symbol('teapot', 'Teapot', 'Draw a teapot for tea time or a cafe', [100, 64], {
            spout: path('M -26 6 C -36 4 -40 -8 -46 -16 L -41 -19 C -36 -10 -32 -6 -24 -6 Z', BODY),
            handle: path('M 26 -8 C 46 -12 46 18 24 16', paint.line(4)),
            outline: path('M -30 6 C -30 -14 -16 -18 0 -18 C 16 -18 30 -14 30 6 C 30 22 18 28 0 28 C -18 28 -30 22 -30 6 Z', BODY),
            lid: group(0, 0, { cap: path('M -16 -17 C -16 -25 16 -25 16 -17 Z', BODY), knob: dot(4, BODY, { cy: -27 }) }),
            band: path('M -29 8 C -10 13 10 13 29 8', paint.line(2.5))
        }, { layers: { spout: 1, handle: 1, lid: 2, band: 3 } }),
        symbol('chefHat', 'Chef hat', 'Draw a chef hat for cooking or a kitchen', [76, 72], {
            outline: group(0, 6, { puff: path('M -20 8 C -36 6 -40 -16 -26 -22 C -26 -40 -6 -42 0 -32 C 6 -42 26 -40 26 -22 C 40 -16 36 6 20 8 Z', BODY) }),
            pleats: group(0, 6, { lines: path('M -11 -12 L -9 8 M 0 -18 L 0 8 M 11 -12 L 9 8', paint.line(1.5)) }),
            band: group(0, 6, { band: box(42, 22, BODY, { cy: 19, radius: 2 }) })
        }, { layers: { pleats: 3, band: 2 } }),
        symbol('banana', 'Banana', 'Draw a banana for fruit, a snack or energy', [60, 76], {
            tip: banana(src.banana.tip),
            outline: banana(src.banana.outline),
            ridge: banana('M 3.4 3.7 C 3.2 6.6 4.6 9.6 7.4 11.6 C 8.8 12.6 10.6 13.4 12.2 13.8', ink)
        }, { layers: { tip: 2, ridge: 3 } }),
        symbol('grapes', 'Grapes', 'Draw a bunch of grapes for fruit or a vineyard', [66, 76], {
            stem: group(0, 0, {
                leaf: grapes('M 9.4 2.6 C 8.2 0.4 5.2 0.2 3.8 1.4 C 5 3.2 7.6 3.8 9.4 2.6 Z'),
                stalk: grapes(src.grapes.stem)
            }),
            outline: grapes(src.grapes.outline),
            shine: grapes(spot(3.9, 4.6, 0.35) + ' ' + spot(6.9, 3.9, 0.35) + ' ' + spot(5.9, 6.6, 0.35) + ' ' + spot(8.9, 6.9, 0.35) + ' ' + spot(4.9, 9.9, 0.35) + ' ' + spot(7.4, 9.4, 0.35), SOLID)
        }, { layers: { stem: 2, shine: 3 } }),
        symbol('donut', 'Donut', 'Draw a donut with icing for a treat or a bakery', [72, 72], {
            outline: donut(src.donut.dough),
            icing: donut(icing(12, 5.9, 2.75)),
            sprinkles: donut(src.donut.sprinkles, SOLID)
        }, { layers: { icing: 2, sprinkles: 3 } }),
        symbol('croissant', 'Croissant', 'Draw a croissant for breakfast, a cafe or a bakery', [90, 50], {
            tips: croissant(src.croissant.tips),
            sides: croissant(src.croissant.sides),
            outline: croissant(src.croissant.middle)
        }, { layers: { tips: 3, sides: 2 } }),
        symbol('strawberry', 'Strawberry', 'Draw a strawberry for fruit, summer or a dessert', [66, 80], {
            outline: strawberry(src.strawberry.outline),
            leaves: strawberry(src.strawberry.leaves),
            seeds: strawberry(src.strawberry.seeds, SOLID)
        }, { layers: { leaves: 2, seeds: 3 } })
    ]
});
