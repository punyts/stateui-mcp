// People: generic figures and hands as flat clip art for slides, posters and infographics; no faces. Each shape is two
// to five parts a duotone or tritone scheme colours apart: the figure's body, its head and props, and the small details.
import { box, group, notation, paint, path, symbol, text } from './kit.mjs';
import { fit } from './trace.mjs';

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };

// The figures are traced from Pinhead (https://github.com/waysidemapping/pinhead), its icons dedicated to the public
// domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): person standing, person sitting in seat,
// person walking, person standing holding branches (the person, without the branches), person standing reaching up, the
// family (person standing wearing dress beside child standing beside broadshouldered person standing), person, speech
// bubble, person behind desk (its torso and desk top split along the desk's edge), human head, lightbulb, person in
// wheelchair, person standing holding cane, person carrying shopping bags, person holding open book and baby. Changed:
// split into parts (a head, a body, a prop) drawn in this kit's colours with outlines; the shopping bags, the book's
// spine and the baby's nappy are drawn over them. Each is path data in the icon's 15 × 15 box, made absolute and split
// at its moves.
const pinhead = {
    stand: {
        head: 'M 7.5 0 C 8.47 0 9.25 0.78 9.25 1.75 C 9.25 2.72 8.47 3.5 7.5 3.5 C 6.52 3.5 5.75 2.72 5.75 1.75 C 5.75 0.78 6.52 0 7.5 0 Z',
        body: 'M 5.25 4 L 9.75 4 C 10.05 4 10.33 4.18 10.45 4.48 L 12.2 8.98 C 12.35 9.36 12.16 9.8 11.77 9.95 C 11.39 10.1 10.95 9.91 10.8 9.52 L 9.5 6.18 L 9.5 8.98 L 9.75 14.21 C 9.77 14.63 9.45 14.98 9.04 15 C 8.62 15.02 8.27 14.7 8.25 14.29 L 8.05 10 L 6.95 10 L 6.75 14.29 C 6.73 14.7 6.38 15.02 5.96 15 C 5.55 14.98 5.23 14.63 5.25 14.21 L 5.5 8.98 L 5.5 6.18 L 4.2 9.52 C 4.05 9.91 3.61 10.1 3.23 9.95 C 2.84 9.8 2.65 9.36 2.8 8.98 L 4.55 4.48 C 4.67 4.18 4.95 4 5.25 4 Z'
    },
    sit: {
        head: 'M 4.77 1.66 C 4.72 2.24 5 2.79 5.47 3.09 C 5.95 3.4 6.56 3.4 7.03 3.09 C 7.51 2.79 7.78 2.24 7.74 1.66 C 7.78 1.08 7.51 0.53 7.03 0.23 C 6.56 -0.08 5.95 -0.08 5.47 0.23 C 5 0.53 4.72 1.08 4.77 1.66 L 4.77 1.66 Z',
        body: 'M 5.07 5.26 C 4.8 3.48 7.29 2.95 7.68 4.76 L 8.36 8.23 L 10.88 8.24 C 11.62 8.24 12 8.85 12 9.41 L 12 14.14 C 12 15.29 10.41 15.28 10.41 14.12 C 10.41 13.04 10.41 10.45 10.41 10.45 L 7.19 10.45 C 6.44 10.45 5.97 9.91 5.85 9.3 L 5.07 5.26 Z',
        chair: 'M 3.02 7.12 C 2.84 6.13 4.1 5.9 4.27 6.89 L 4.83 9.98 C 4.95 10.62 5.41 11.18 6.07 11.38 C 6.26 11.45 6.47 11.45 6.67 11.47 L 8.49 11.48 C 9.46 11.47 9.45 12.79 8.48 12.78 L 6.57 12.77 C 6.27 12.77 5.98 12.73 5.68 12.64 C 4.55 12.29 3.76 11.33 3.55 10.21 L 3.02 7.12 Z'
    },
    walk: {
        head: 'M 9.38 1.96 C 9.38 2.76 8.68 3.42 7.81 3.42 C 6.95 3.42 6.25 2.76 6.25 1.96 C 6.25 1.15 6.95 0.5 7.81 0.5 C 8.68 0.5 9.38 1.15 9.38 1.96 Z',
        body: 'M 6.25 4 L 6.88 4 L 7.19 4 L 12.5 7.79 L 12.5 8.67 L 11.88 8.67 L 8.75 6.41 L 8.75 8.67 L 10 11 L 11.25 13.92 L 10.63 14.5 L 10 14.5 L 8.75 11.58 L 6.25 8.08 L 6.25 5.37 L 4.69 6.63 L 3.44 8.67 L 2.5 8.67 L 2.5 8.08 L 3.44 6.33 L 6.25 4 Z',
        leg: 'M 6.78 10.07 L 5.33 14.5 L 4.69 14.5 L 4.06 13.92 L 5.82 8.99 Z'
    },
    present: {
        head: 'M 5.8 2.45 C 5.11 2.45 4.57 1.91 4.57 1.23 C 4.57 0.55 5.11 0 5.8 0 C 6.48 0 7.02 0.55 7.02 1.23 C 7.02 1.91 6.48 2.45 5.8 2.45 Z',
        body: 'M 11.52 4.77 C 11.52 4.77 9.95 4.77 9.61 4.77 C 9.41 4.57 8.18 3.48 7.91 3.14 C 7.91 3.14 7.77 3 7.77 3 C 7.5 2.86 7.16 2.73 6.75 2.73 L 4.23 2.73 C 3.27 2.73 2.45 3.48 2.45 4.3 L 2.45 8.05 C 2.45 8.8 3.41 8.8 3.41 8.05 L 3.41 4.36 L 4.09 4.36 L 4.09 14.32 C 4.09 14.73 4.36 15 4.77 15 C 5.18 15 5.45 14.66 5.45 14.32 L 5.45 8.86 L 6.14 8.86 L 6.14 14.32 C 6.14 14.73 6.48 15 6.82 15 C 7.23 15 7.5 14.66 7.5 14.32 L 7.5 4.09 L 9.07 5.59 C 9.14 5.66 9.27 5.73 9.41 5.73 L 11.52 5.73 C 11.8 5.73 12 5.52 12 5.25 C 12 4.98 11.8 4.77 11.52 4.77 Z'
    },
    cheer: {
        head: 'M 7.5 0 C 8.47 0 9.25 0.78 9.25 1.75 C 9.25 2.72 8.47 3.5 7.5 3.5 C 6.52 3.5 5.75 2.72 5.75 1.75 C 5.75 0.78 6.52 0 7.5 0 Z',
        body: 'M 12.71 0.15 C 13.03 0.41 13.1 0.88 12.85 1.21 L 9.6 5.46 C 9.57 5.49 9.53 5.53 9.5 5.56 L 9.5 8.97 L 10 14.18 C 10.04 14.59 9.73 14.96 9.32 15 C 8.91 15.04 8.54 14.73 8.5 14.32 L 8.09 10 L 6.91 10 L 6.5 14.32 C 6.46 14.73 6.09 15.04 5.68 15 C 5.27 14.96 4.96 14.59 5 14.18 L 5.5 8.96 L 5.5 5.56 C 5.47 5.53 5.43 5.49 5.4 5.46 L 2.15 1.21 C 1.9 0.88 1.97 0.41 2.29 0.15 C 2.62 -0.1 3.09 -0.03 3.35 0.29 L 6.18 4 L 8.82 4 L 11.65 0.29 C 11.91 -0.03 12.38 -0.1 12.71 0.15 Z'
    },
    family: {
        headA: 'M 3 2 C 3.69 2 4.25 2.56 4.25 3.25 C 4.25 3.94 3.69 4.5 3 4.5 C 2.31 4.5 1.75 3.94 1.75 3.25 C 1.75 2.56 2.31 2 3 2 Z',
        bodyA: 'M 4.48 5.67 L 6 10 L 6 10 L 4 10 L 4 13 L 2 13 L 2 10 L 0 10 L 1.52 5.67 C 1.66 5.27 2.03 5 2.46 5 L 3.54 5 C 3.97 5 4.34 5.27 4.48 5.67 Z',
        headC: 'M 7.5 4.5 C 8.19 4.5 8.75 5.06 8.75 5.75 C 8.75 6.44 8.19 7 7.5 7 C 6.8 7 6.25 6.44 6.25 5.75 C 6.25 5.06 6.8 4.5 7.5 4.5 Z',
        bodyC: 'M 8.5 13 L 6.5 13 L 6.5 10.5 L 6.14 9.04 C 6.05 8.69 6.09 8.32 6.25 8 C 6.4 7.69 6.72 7.5 7.06 7.5 L 7.94 7.5 C 8.28 7.5 8.6 7.69 8.75 8 C 8.91 8.32 8.95 8.69 8.86 9.04 L 8.5 10.5 L 8.5 10.5 L 8.5 13 Z',
        headB: 'M 12 2 C 12.69 2 13.25 2.56 13.25 3.25 C 13.25 3.94 12.69 4.5 12 4.5 C 11.31 4.5 10.75 3.94 10.75 3.25 C 10.75 2.56 11.31 2 12 2 Z',
        bodyB: 'M 13.5 13 L 10.5 13 L 10.5 9 L 9.5 9 L 9.5 6.5 C 9.5 5.67 10.17 5 11 5 L 13 5 C 13.83 5 14.5 5.67 14.5 6.5 L 14.5 9 L 14.5 9 L 13.5 9 L 13.5 13 Z'
    },
    bust: {
        head: 'M 11 4.5 C 11 6.43 9.43 8 7.5 8 C 5.57 8 4 6.43 4 4.5 C 4 2.57 5.57 1 7.5 1 C 9.43 1 11 2.57 11 4.5 Z',
        body: 'M 14 14 L 14 15 L 1 15 L 1 14 C 1 11.24 3.24 9 6 9 L 9 9 C 11.76 9 14 11.24 14 14 Z'
    },
    bubble: {
        bubble: 'M 12 0 L 3 0 C 1.34 0 0 1.34 0 3 L 0 8 C 0 9.66 1.34 11 3 11 L 3 11 L 3 11 L 3 15 L 7 11 L 12 11 C 13.66 11 15 9.66 15 8 L 15 3 C 15 1.34 13.66 0 12 0 Z'
    },
    desk: {
        head: 'M 7.5 1.4 C 6.92 1.4 6.45 1.88 6.45 2.46 C 6.45 3.04 6.92 3.51 7.5 3.51 C 8.08 3.51 8.55 3.04 8.55 2.46 C 8.55 1.88 8.08 1.4 7.5 1.4 Z',
        body: 'M 6.19 3.74 C 5.91 3.75 5.68 3.99 5.67 4.28 L 5.12 6.01 L 9.9 6.01 L 9.36 4.28 C 9.35 3.99 9.12 3.75 8.83 3.74 Z M 6.12 5.59 L 6.13 5.59 C 6.17 5.59 6.2 5.61 6.2 5.65 L 6.19 6.01 L 5.96 6.01 L 6.06 5.65 C 6.06 5.62 6.08 5.59 6.12 5.59 Z M 8.88 5.59 L 8.9 5.59 C 8.94 5.59 8.97 5.61 8.97 5.65 L 9.07 6.01 L 8.83 6.01 L 8.83 5.65 C 8.83 5.62 8.85 5.59 8.88 5.59 Z',
        top: 'M 0.42 6.01 L 14.58 6.01 C 14.81 6.01 15 6.27 15 6.5 C 15 6.73 14.81 7 14.58 7 L 0.42 7 C 0.19 7 0 6.73 0 6.5 C 0 6.27 0.19 6.01 0.42 6.01 Z',
        desk: 'M 1.25 8 C 0.9 8 0.62 8.28 0.62 8.63 L 0.62 13.38 C 0.62 13.73 0.9 14 1.25 14 L 13.96 14 C 14.31 14 14.59 13.72 14.59 13.37 L 14.58 8.63 C 14.58 8.28 14.3 8 13.95 8 Z'
    },
    profile: {
        head: 'M 2.65 9.96 L 2.65 15 L 9.63 15 L 9.63 12.65 C 9.54 12.64 9.45 12.63 9.36 12.62 C 8.5 12.55 7.54 12.38 6.8 12.02 C 6.49 11.86 6.37 11.49 6.52 11.18 C 6.68 10.87 7.05 10.74 7.36 10.9 C 7.88 11.16 8.64 11.3 9.48 11.38 C 10.28 11.45 11.07 11.45 11.64 11.45 L 11.68 11.45 L 11.68 11.46 L 12.27 11.46 C 12.74 11.46 13.11 11.09 13.11 10.63 L 13.11 8.64 L 13.66 8.64 C 14.28 8.64 14.68 7.99 14.42 7.44 C 13.79 6.13 12.81 4.04 12.27 2.61 C 12.12 2.22 11.84 1.97 11.48 1.64 C 11.44 1.6 11.4 1.57 11.36 1.53 C 10.37 0.62 9.24 0 6.7 0 C 1.76 0 0.5 3.27 0.5 4.97 C 0.5 7.36 1.93 9.22 2.65 9.96 Z'
    },
    bulb: {
        glass: 'M 7.5 0.5 C 5.5 0.5 3 1.5 3 4 C 3 6 4 7.5 5 8.5 C 6 9.5 6 11.5 6.5 11.5 C 6.5 11.5 8.5 11.5 8.5 11.5 C 9 11.5 9 9.5 10 8.5 C 11 7.5 12 6 12 4 C 12 1.5 9.5 0.5 7.5 0.5 Z',
        filament: 'M 7.5 4 C 8.25 5.25 8.75 5.25 9.75 4.25 C 9.75 4.25 8.75 8.5 8.75 8.5 C 8.75 8.75 8.25 8.75 8.25 8.5 C 8.25 8.5 9 5.25 9 5.25 C 8.5 5.5 8.25 5.5 7.5 4.75 C 6.75 5.5 6.5 5.5 6 5.25 L 6.75 8.5 C 6.75 8.75 6.25 8.75 6.25 8.5 C 6.25 8.5 5.25 4.25 5.25 4.25 C 6.25 5.25 6.75 5.25 7.5 4 Z',
        cap: 'M 8.5 11.75 L 6.5 11.75 C 6.25 11.75 6 12 6 12.25 C 6 12.5 6.25 12.75 6.5 12.75 L 8.5 12.75 C 8.75 12.75 9 12.5 9 12.25 C 9 12 8.75 11.75 8.5 11.75 Z M 8.5 13 C 8.75 13 9 13.25 9 13.5 C 9 13.75 8.75 14 8.5 14 L 8.25 14 C 8.25 14 8 14.5 7.5 14.5 C 7 14.5 6.75 14 6.75 14 L 6.5 14 C 6.25 14 6 13.75 6 13.5 C 6 13.25 6.25 13 6.5 13 L 8.5 13 Z'
    },
    wheelchair: {
        head: 'M 12 1.5 C 12 2.33 11.33 3 10.5 3 S 9 2.33 9 1.5 S 9.67 0 10.5 0 S 12 0.67 12 1.5 Z',
        body: 'M 2.82 4.87 L 4.56 3.16 L 6.41 4.45 L 5.67 5.7 C 6.74 6.03 7.69 6.69 8.38 7.58 L 9.26 6.08 C 9.49 5.66 9.34 5.14 8.92 4.91 C 8.92 4.91 8.92 4.91 8.92 4.91 L 8.3 4.54 L 4.79 2.1 C 4.59 1.96 4.32 1.98 4.15 2.15 L 2.15 4.15 C 1.99 4.37 2.03 4.68 2.25 4.85 C 2.42 4.97 2.65 4.98 2.82 4.87 Z',
        wheel: 'M 8.13 10.94 C 8.12 12.17 7.55 13.33 6.59 14.1 C 5.88 14.68 4.99 15 4.07 15 C 1.83 15 0.01 13.18 0 10.94 C 0 10.02 0.32 9.12 0.91 8.41 C 1.1 8.18 1.31 7.97 1.54 7.78 C 2.25 7.19 3.15 6.87 4.07 6.87 C 6.31 6.88 8.13 8.7 8.13 10.94 Z M 6 12.21 C 6.77 11.21 6.58 9.77 5.57 9 C 4.75 8.37 3.61 8.37 2.79 9 C 2.53 9.15 2.31 9.37 2.16 9.63 C 1.47 10.69 1.76 12.11 2.82 12.8 C 3.58 13.3 4.57 13.3 5.33 12.8 C 5.58 12.64 5.81 12.44 6 12.21 Z',
        frame: 'M 14.2 13.21 L 11.71 8.21 C 11.59 7.93 11.31 7.74 11 7.75 L 8.51 7.75 C 8.84 8.21 9.1 8.71 9.27 9.25 L 10.53 9.25 L 12.82 13.83 C 13.01 14.2 13.46 14.36 13.83 14.17 C 14.2 13.99 14.36 13.53 14.17 13.16 L 14.2 13.21 Z'
    },
    cane: {
        head: 'M 8.25 1.88 C 8.25 2.91 7.41 3.75 6.38 3.75 C 5.34 3.75 4.5 2.91 4.5 1.88 C 4.5 0.84 5.34 0 6.38 0 C 7.41 0 8.25 0.84 8.25 1.88 Z',
        body: 'M 7.5 4.5 C 8.03 4.51 8.71 4.55 9.35 4.78 C 10.21 5.09 10.99 5.74 11.24 6.98 C 11.32 7.38 11.05 7.78 10.65 7.86 C 10.24 7.94 9.85 7.68 9.76 7.27 C 9.64 6.63 9.29 6.35 8.84 6.19 C 8.77 6.17 8.7 6.14 8.63 6.12 L 8.63 14.2 C 8.63 14.64 8.27 15 7.82 15 C 7.42 15 7.08 14.71 7.03 14.31 L 6.48 10.5 L 6.27 10.5 L 5.72 14.31 C 5.67 14.71 5.33 15 4.93 15 C 4.48 15 4.13 14.64 4.13 14.2 L 4.13 9.75 C 2.68 9.75 1.5 8.57 1.5 7.13 C 1.5 5.68 2.68 4.5 4.13 4.5 L 7.5 4.5 Z M 4.13 6 C 3.5 6 3 6.5 3 7.13 C 3 7.75 3.5 8.25 4.13 8.25 L 4.13 6 Z',
        cane: 'M 11.81 7.69 C 12.19 7.69 12.6 7.81 12.92 8.07 C 13.26 8.35 13.5 8.77 13.5 9.3 L 13.5 14.25 C 13.5 14.56 13.25 14.81 12.94 14.81 C 12.63 14.81 12.38 14.56 12.38 14.25 L 12.38 9.3 C 12.38 9.13 12.31 9.03 12.21 8.95 C 12.11 8.86 11.95 8.81 11.81 8.81 C 11.67 8.81 11.52 8.86 11.41 8.95 C 11.33 9.01 11.28 9.09 11.26 9.21 L 11.25 9.3 C 11.25 9.61 11 9.86 10.69 9.86 C 10.38 9.86 10.13 9.61 10.13 9.3 C 10.13 8.77 10.36 8.35 10.7 8.07 C 11.03 7.81 11.44 7.69 11.81 7.69 Z'
    },
    shopping: {
        head: 'M 7.67 2.68 C 8.36 2.73 8.97 2.24 9.02 1.59 C 9.07 0.93 8.56 0.35 7.87 0.3 C 7.18 0.25 6.58 0.74 6.53 1.4 C 6.47 2.06 6.99 2.63 7.67 2.68 L 7.67 2.68 Z',
        body: 'M 12.84 12.3 L 12.42 8.7 L 11.75 8.7 C 11.75 8.4 11.75 8.37 11.73 8.18 C 11.71 8 11.65 7.86 11.56 7.82 C 11.63 7.73 11.69 7.63 11.7 7.51 C 11.71 7.32 11.63 7.14 11.48 7.04 L 9.76 5.9 L 8.49 3.52 C 8.28 3.21 7.93 2.96 7.5 2.92 C 7.17 2.9 6.86 3.01 6.62 3.17 L 4.11 5.11 C 4.03 5.18 3.97 5.27 3.94 5.37 L 3.35 7.73 L 3.31 7.8 L 3.31 7.8 L 3.3 7.8 C 3.2 7.8 3.11 7.89 3.08 8.02 C 3.05 8.14 3.01 8.3 3.01 8.43 L 3.01 8.7 L 2.36 8.7 L 1.94 12.3 L 3.62 12.3 L 2.88 13.48 C 2.84 13.57 2.78 13.7 2.77 13.82 C 2.73 14.27 3.08 14.66 3.55 14.69 C 3.88 14.72 4.17 14.56 4.34 14.3 L 5.59 12.3 L 5.75 12.3 L 5.72 12.08 L 6.07 11.52 C 6.11 11.45 6.23 11.27 6.24 11.18 L 6.66 9.35 L 8.46 11.23 L 9.03 14.06 C 9.12 14.39 9.4 14.67 9.79 14.69 C 10.26 14.73 10.67 14.4 10.7 13.95 L 10.7 13.79 L 10.4 12.3 L 12.84 12.3 L 12.84 12.3 Z M 5.01 8.7 L 4.65 8.7 C 4.66 8.4 4.66 8.37 4.64 8.18 C 4.62 8.03 4.58 7.91 4.51 7.85 L 4.95 5.91 L 5.83 5.24 L 5.01 8.7 Z M 7.77 8.02 L 8.33 5.63 L 8.81 6.53 C 8.85 6.59 8.89 6.64 8.95 6.69 L 10.64 7.8 L 10.39 7.8 C 10.29 7.8 10.25 7.89 10.22 8.02 C 10.19 8.14 10.2 8.3 10.2 8.43 L 10.2 8.7 L 9.44 8.7 L 9.32 9.76 L 7.77 8.01 L 7.77 8.02 Z',
        handles: 'M 3.29 8.4 C 3.31 8.26 3.36 8.18 3.45 8.18 L 3.49 8.18 C 3.59 8.29 3.72 8.37 3.89 8.38 C 4.07 8.4 4.24 8.32 4.35 8.19 C 4.37 8.21 4.39 8.25 4.41 8.29 C 4.43 8.38 4.45 8.48 4.45 8.56 C 4.45 8.61 4.45 8.71 4.44 8.71 L 3.28 8.71 C 3.28 8.71 3.28 8.51 3.29 8.4 L 3.29 8.4 Z M 11.54 8.7 L 10.37 8.7 C 10.37 8.7 10.37 8.51 10.38 8.4 C 10.4 8.26 10.45 8.18 10.55 8.18 C 10.68 8.18 10.8 8.17 10.91 8.17 C 11.02 8.17 11.17 8.16 11.36 8.16 C 11.43 8.16 11.48 8.2 11.5 8.29 C 11.53 8.38 11.54 8.48 11.54 8.56 L 11.54 8.7 L 11.54 8.7 Z'
    },
    reading: {
        head: 'M 7.55 5.21 C 8.73 5.21 9.69 4.24 9.69 3.05 C 9.69 1.86 8.73 0.9 7.55 0.9 C 6.36 0.9 5.4 1.87 5.4 3.05 C 5.4 4.24 6.36 5.21 7.55 5.21 Z',
        body: 'M 9.63 5.7 C 10.61 5.7 11.02 6.54 11.02 6.54 L 14.19 10.9 C 14.32 11.1 14.4 11.33 14.4 11.59 C 14.4 12.27 13.85 12.82 13.17 12.82 C 13.01 12.82 12.86 12.79 12.72 12.74 L 10.8 12.2 L 10.8 14.1 L 4.2 14.1 L 4.2 12.2 L 2.28 12.74 C 2.14 12.79 1.99 12.83 1.82 12.83 C 1.15 12.83 0.6 12.28 0.6 11.6 C 0.6 11.34 0.67 11.11 0.81 10.91 L 3.98 6.54 C 3.98 6.54 4.39 5.71 5.36 5.71 L 9.63 5.71 L 9.63 5.7 Z',
        book: 'M 7.5 12.78 L 9.98 11.96 L 9.92 11.94 C 8.21 11.44 8.87 9.17 10.57 9.68 L 10.8 9.76 L 10.8 7.2 L 7.5 8.29 L 4.2 7.2 L 4.2 9.76 L 4.42 9.68 C 6.13 9.17 6.79 11.44 5.08 11.94 L 5.02 11.96 L 7.5 12.78 Z'
    },
    baby: {
        head: 'M 5.36 2.14 A 2.14 2.14 0 1 0 9.65 2.14 A 2.14 2.14 0 1 0 5.36 2.14 Z',
        body: 'M 5.36 8.57 L 5.36 7.07 L 4.93 7.5 L 4.29 8.04 L 3.54 8.79 C 2.79 9.54 1.71 8.57 2.46 7.82 L 5.36 4.93 C 5.57 4.71 5.89 4.61 6.21 4.61 L 7.5 4.61 L 7.5 4.61 L 8.79 4.61 C 9.21 4.61 9.43 4.71 9.75 4.93 L 12.64 7.82 C 13.39 8.57 12.32 9.54 11.57 8.79 L 10.71 8.04 L 10.18 7.5 L 9.64 6.96 L 9.64 8.57 L 5.36 8.57 Z',
        legs: 'M 9.75 9.54 L 8.04 11.25 L 9.32 12.54 L 8.04 13.82 C 7.29 14.57 8.36 15.64 9.11 14.89 L 11.14 12.86 C 11.57 12.43 11.68 11.57 11.25 11.14 C 11.14 10.93 9.75 9.54 9.75 9.54 Z M 5.25 9.54 L 6.96 11.25 L 5.68 12.54 L 6.96 13.82 C 7.71 14.57 6.64 15.64 5.89 14.89 L 3.86 12.86 C 3.43 12.43 3.32 11.57 3.75 11.14 L 5.25 9.54 Z'
    }
};

/** The subpaths `d` of a Pinhead icon at `s` times its size, the centre of its box [x0, y0, x1, y1] on [cx, cy] */
const pin = (d, s, [x0, y0, x1, y1], cx, cy, look = BODY) => path(fit(d, s, cx - ((x0 + x1) / 2) * s, cy - ((y0 + y1) / 2) * s), look);

// The boxes of the traced figures in their icons' units
const STAND = [2.65, 0, 12.35, 15.02];
const SIT = [2.84, -0.08, 12, 15.29];
const WALK = [2.5, 0.5, 12.5, 14.5];
const PRESENT = [2.45, 0, 12, 15];
const CHEER = [1.9, -0.1, 13.1, 15.04];
const FAMILY = [0, 2, 14.5, 13];
const BUST = [1, 1, 14, 15];
const BUBBLE = [0, 0, 15, 15];
const DESK = [0, 1.4, 15, 14];
const PROFILE = [0.5, 0, 14.68, 15];
const BULB = [3, 0.5, 12, 14.5];
const CHAIR = [0, 0, 14.36, 15];
const CANE = [1.5, 0, 13.5, 15];
const SHOP = [1.94, 0.25, 12.84, 14.73];
const READ = [0.6, 0.9, 14.4, 14.1];
const BABY = [1.71, 0, 13.39, 15.64];

/** A bust (head and shoulders) at `s` times its size centred on [cx, cy] */
const bust = (cx, cy, s) => ({ body: pin(pinhead.bust.body, s, BUST, cx, cy), head: pin(pinhead.bust.head, s, BUST, cx, cy) });

/** Short rays around [cx, cy] from radius r1 to r2, at the angles in degrees (0 is right, -90 up) */
const rays = (cx, cy, r1, r2, angles) => angles.map((angle) => {
    const [x, y] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
    const r = (value) => Math.round(value * 10) / 10;
    return `M ${r(cx + x * r1)} ${r(cy + y * r1)} L ${r(cx + x * r2)} ${r(cy + y * r2)}`;
}).join(' ');

// The hands are traced from Twemoji (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and other
// contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): the waving hand (1f44b), backhand index
// pointing right (1f449), thumbs up (1f44d) and handshake (1f91d). Changed: drawn in this kit's colours with outlines.
// Each is path data in the emoji's 36 × 36 box, fitted to the shape's units.
const twemoji = {
    wave: {
        back: 'M4.861 9.147c.94-.657 2.357-.531 3.201.166l-.968-1.407c-.779-1.111-.5-2.313.612-3.093 1.112-.777 4.263 1.312 4.263 1.312-.786-1.122-.639-2.544.483-3.331 1.122-.784 2.67-.513 3.456.611l10.42 14.72L25 31l-11.083-4.042L4.25 12.625c-.793-1.129-.519-2.686.611-3.478z',
        hand: 'M2.695 17.336s-1.132-1.65.519-2.781c1.649-1.131 2.78.518 2.78.518l5.251 7.658c.181-.302.379-.6.6-.894L4.557 11.21s-1.131-1.649.519-2.78c1.649-1.131 2.78.518 2.78.518l6.855 9.997c.255-.208.516-.417.785-.622L7.549 6.732s-1.131-1.649.519-2.78c1.649-1.131 2.78.518 2.78.518l7.947 11.589c.292-.179.581-.334.871-.498L12.238 4.729s-1.131-1.649.518-2.78c1.649-1.131 2.78.518 2.78.518l7.854 11.454 1.194 1.742c-4.948 3.394-5.419 9.779-2.592 13.902.565.825 1.39.26 1.39.26-3.393-4.949-2.357-10.51 2.592-13.903L24.515 8.62s-.545-1.924 1.378-2.47c1.924-.545 2.47 1.379 2.47 1.379l1.685 5.004c.668 1.984 1.379 3.961 2.32 5.831 2.657 5.28 1.07 11.842-3.94 15.279-5.465 3.747-12.936 2.354-16.684-3.11L2.695 17.336z',
        motion: 'M12 32.042C8 32.042 3.958 28 3.958 24c0-.553-.405-1-.958-1s-1.042.447-1.042 1C1.958 30 6 34.042 12 34.042c.553 0 1-.489 1-1.042s-.447-.958-1-.958zM7 34c-3 0-5-2-5-5 0-.553-.447-1-1-1s-1 .447-1 1c0 4 3 7 7 7 .553 0 1-.447 1-1s-.447-1-1-1zM24 2c-.552 0-1 .448-1 1s.448 1 1 1c4 0 8 3.589 8 8 0 .552.448 1 1 1s1-.448 1-1c0-5.514-4-10-10-10zM29 .042c-.552 0-1 .406-1 .958s.448 1.042 1 1.042c3 0 4.958 2.225 4.958 4.958 0 .552.489 1 1.042 1s.958-.448.958-1C35.958 3.163 33 .042 29 .042z'
    },
    point: {
        hand: 'M15.856 31s2.394-.208 3.068-1.792c.697-1.639-.622-2.309-.622-2.309s1.914.059 2.622-1.941c.668-1.885-.958-2.75-.958-2.75s1.871-.307 2.417-2.292C22.842 18.245 21.216 17 21.216 17h12.208c.959 0 2.575-.542 2.576-2.543.002-2-1.659-2.457-2.576-2.457h-20.5c-1 0-1-1 0-1h2.666c3.792 0 6.143-2.038 6.792-2.751.65-.713.979-1.667.734-2.82-.415-1.956-1.92-1.529-3.197-.975-3.078 1.337-7.464 2.254-9.538 2.533C4.523 7.778.006 12.796 0 18.871-.004 25.497 5.298 30.995 11.924 31h3.932z'
    },
    thumb: {
        hand: 'M34.956 17.916c0-.503-.12-.975-.321-1.404-1.341-4.326-7.619-4.01-16.549-4.221-1.493-.035-.639-1.798-.115-5.668.341-2.517-1.282-6.382-4.01-6.382-4.498 0-.171 3.548-4.148 12.322-2.125 4.688-6.875 2.062-6.875 6.771v10.719c0 1.833.18 3.595 2.758 3.885C8.195 34.219 7.633 36 11.238 36h18.044c1.838 0 3.333-1.496 3.333-3.334 0-.762-.267-1.456-.698-2.018 1.02-.571 1.72-1.649 1.72-2.899 0-.76-.266-1.454-.696-2.015 1.023-.57 1.725-1.649 1.725-2.901 0-.909-.368-1.733-.961-2.336.757-.611 1.251-1.535 1.251-2.581z',
        folds: 'M23.02 21.249h8.604c1.17 0 2.268-.626 2.866-1.633.246-.415.109-.952-.307-1.199-.415-.247-.952-.108-1.199.307-.283.479-.806.775-1.361.775h-8.81c-.873 0-1.583-.71-1.583-1.583s.71-1.583 1.583-1.583H28.7c.483 0 .875-.392.875-.875s-.392-.875-.875-.875h-5.888c-1.838 0-3.333 1.495-3.333 3.333 0 1.025.475 1.932 1.205 2.544-.615.605-.998 1.445-.998 2.373 0 1.028.478 1.938 1.212 2.549-.611.604-.99 1.441-.99 2.367 0 1.12.559 2.108 1.409 2.713-.524.589-.852 1.356-.852 2.204 0 1.838 1.495 3.333 3.333 3.333h5.484c1.17 0 2.269-.625 2.867-1.632.247-.415.11-.952-.305-1.199-.416-.245-.953-.11-1.199.305-.285.479-.808.776-1.363.776h-5.484c-.873 0-1.583-.71-1.583-1.583s.71-1.583 1.583-1.583h6.506c1.17 0 2.27-.626 2.867-1.633.247-.416.11-.953-.305-1.199-.419-.251-.954-.11-1.199.305-.289.487-.799.777-1.363.777h-7.063c-.873 0-1.583-.711-1.583-1.584s.71-1.583 1.583-1.583h8.091c1.17 0 2.269-.625 2.867-1.632.247-.415.11-.952-.305-1.199-.417-.246-.953-.11-1.199.305-.289.486-.799.776-1.363.776H23.02c-.873 0-1.583-.71-1.583-1.583s.709-1.584 1.583-1.584z'
    },
    shake: {
        under: 'M16.428 30.331a2.31 2.31 0 0 0 3.217-.568.798.798 0 0 0-.197-1.114l-1.85-1.949 4.222 2.955a1.497 1.497 0 0 0 2.089-.369 1.5 1.5 0 0 0-.369-2.089l-3.596-3.305 5.375 3.763a1.497 1.497 0 0 0 2.089-.369 1.5 1.5 0 0 0-.369-2.089l-4.766-4.073 5.864 4.105a1.497 1.497 0 0 0 2.089-.369 1.5 1.5 0 0 0-.369-2.089L4.733 11.194l-3.467 5.521c-.389.6-.283 1.413.276 1.891l7.786 6.671c.355.304.724.591 1.107.859l5.993 4.195z',
        hand: 'M29.802 21.752 18.5 13.601l-.059-.08.053-.08.053-.053.854.469c.958.62 3.147 1.536 4.806 1.536 1.135 0 1.815-.425 2.018-1.257a1.409 1.409 0 0 0-1.152-1.622 6.788 6.788 0 0 1-2.801-1.091l-.555-.373c-.624-.421-1.331-.898-1.853-1.206-.65-.394-1.357-.585-2.163-.585-1.196 0-2.411.422-3.585.83l-1.266.436a5.18 5.18 0 0 1-1.696.271c-1.544 0-3.055-.586-4.516-1.152l-.147-.058a1.389 1.389 0 0 0-1.674.56L1.35 15.669a1.357 1.357 0 0 0 .257 1.761l7.785 6.672c.352.301.722.588 1.1.852l6.165 4.316a2 2 0 0 0 2.786-.491.803.803 0 0 0-.196-1.115l-1.833-1.283a.424.424 0 0 1-.082-.618.422.422 0 0 1 .567-.075l3.979 2.785a1.4 1.4 0 0 0 1.606-2.294l-3.724-2.606a.424.424 0 0 1-.082-.618.423.423 0 0 1 .567-.075l5.132 3.593a1.4 1.4 0 0 0 1.606-2.294l-4.868-3.407a.42.42 0 0 1-.081-.618.377.377 0 0 1 .506-.066l5.656 3.959a1.4 1.4 0 0 0 1.606-2.295z',
        knuckles: 'M16.536 27.929c-.07.267-.207.498-.389.681l-1.004.996a1.494 1.494 0 0 1-1.437.396 1.5 1.5 0 0 1-.683-2.512l1.004-.996a1.494 1.494 0 0 1 1.437-.396 1.502 1.502 0 0 1 1.072 1.831zM5.992 23.008l1.503-1.497a1.5 1.5 0 0 0-.444-2.429 1.495 1.495 0 0 0-1.674.31l-1.503 1.497a1.5 1.5 0 0 0 .445 2.429 1.496 1.496 0 0 0 1.673-.31zm5.204.052a1.5 1.5 0 1 0-2.122-2.118L6.072 23.94a1.5 1.5 0 1 0 2.122 2.118l3.002-2.998zm2.25 3a1.5 1.5 0 0 0-.945-2.555 1.489 1.489 0 0 0-1.173.44L9.323 25.94a1.5 1.5 0 0 0 .945 2.556c.455.036.874-.141 1.173-.44l2.005-1.996zm16.555-4.137.627-.542-6.913-10.85-12.27 1.985a1.507 1.507 0 0 0-1.235 1.737c.658 2.695 6.003.693 8.355-.601l11.436 8.271z',
        grip: 'M16.536 26.929c-.07.267-.207.498-.389.681l-1.004.996a1.494 1.494 0 0 1-1.437.396 1.5 1.5 0 0 1-.683-2.512l1.004-.996a1.494 1.494 0 0 1 1.437-.396 1.502 1.502 0 0 1 1.072 1.831zM5.992 22.008l1.503-1.497a1.5 1.5 0 0 0-.444-2.429 1.497 1.497 0 0 0-1.674.31l-1.503 1.497a1.5 1.5 0 0 0 .445 2.429 1.496 1.496 0 0 0 1.673-.31zm5.204.052a1.5 1.5 0 1 0-2.122-2.118L6.072 22.94a1.5 1.5 0 1 0 2.122 2.118l3.002-2.998zm2.25 3a1.5 1.5 0 0 0-.945-2.555 1.489 1.489 0 0 0-1.173.44L9.323 24.94a1.5 1.5 0 0 0 .945 2.556c.455.036.874-.141 1.173-.44l2.005-1.996zm21.557-7.456a1.45 1.45 0 0 0 .269-1.885l-.003-.005-3.467-6.521a1.488 1.488 0 0 0-1.794-.6c-1.992.771-4.174 1.657-6.292.937l-1.098-.377c-1.948-.675-4.066-1.466-6-.294-.695.409-1.738 1.133-2.411 1.58a6.873 6.873 0 0 1-2.762 1.076 1.502 1.502 0 0 0-1.235 1.737c.613 2.512 5.3.908 7.838-.369a.968.968 0 0 1 1.002.081l11.584 8.416 4.369-3.776z'
    }
};
/** A traced part: its emoji path data at twice the size, shifted by [dx, dy] */
const traced = (d, dx, dy, look = BODY) => path(fit(d, 2, dx, dy), look);
const detail = { ...paint.solid() };

const [teamL, teamR, teamM] = [bust(-25, -2.3, 2.9), bust(25, -2.3, 2.9), bust(0, 0.2, 3.4)];
const speaker = bust(-25, 12.2, 3.4);
const BULB_AT = [21, -18];
const fam = (d) => pin(d, 6, FAMILY, 0, 0);

export default notation({
    key: 'people',
    short: 'People',
    title: 'People and gestures',
    industries: ['all'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['add a simple figure of a person to a slide', 'illustrate a team, a role or a gesture'],
    shapes: [
        symbol('personStanding', 'Person standing', 'Draw a standing person for a role or a user', [52, 80], {
            outline: pin(pinhead.stand.body, 5.2, STAND, 0, 0),
            head: pin(pinhead.stand.head, 5.2, STAND, 0, 0)
        }, { layers: { head: 2 } }),
        symbol('personSitting', 'Person sitting', 'Draw a person sitting on a chair', [50, 80], {
            chair: pin(pinhead.sit.chair, 5.2, SIT, 0, 0),
            outline: pin(pinhead.sit.body, 5.2, SIT, 0, 0),
            head: pin(pinhead.sit.head, 5.2, SIT, 0, 0)
        }, { layers: { chair: 3, head: 2 } }),
        symbol('personWalking', 'Person walking', 'Draw a walking person for a journey or progress', [58, 80], {
            back: pin(pinhead.walk.leg, 5.6, WALK, 0, 0),
            outline: pin(pinhead.walk.body, 5.6, WALK, 0, 0),
            head: pin(pinhead.walk.head, 5.6, WALK, 0, 0)
        }, { layers: { back: 1, head: 2 } }),
        symbol('personPresenting', 'Person presenting', 'Draw a person presenting at a board', [104, 80], {
            board: group(0, 0, {
                legs: path('M 28 5 L 16 40 M 28 5 L 40 40', paint.line(2.5)),
                panel: box(48, 38, BODY, { cx: 28, cy: -14, radius: 2 })
            }),
            outline: pin(pinhead.present.body, 5.2, PRESENT, -26, 0),
            head: pin(pinhead.present.head, 5.2, PRESENT, -26, 0)
        }, { layers: { board: 3, head: 2 }, texts: { board: text('the board', [[6, -31], [50, 3]]) } }),
        symbol('personWaving', 'Person waving', 'Draw a person waving hello or goodbye', [74, 86], {
            outline: pin(pinhead.cheer.body, 5.2, CHEER, -6, 3),
            head: pin(pinhead.cheer.head, 5.2, CHEER, -6, 3),
            wave: path('M 27 -37 Q 31 -32 31 -26 M 31 -41 Q 37 -34 36 -24', ink)
        }, { layers: { head: 2, wave: 3 } }),
        symbol('teamOfThree', 'Team of three', 'Draw a small team of three people', [90, 50], {
            back: group(0, 0, { left: teamL.body, right: teamR.body, headL: teamL.head, headR: teamR.head }),
            outline: teamM.body,
            head: teamM.head
        }, { layers: { back: 3, head: 2 } }),
        symbol('familyGroup', 'Family', 'Draw a family of two adults and a child', [88, 68], {
            outline: group(0, 0, { torsoA: fam(pinhead.family.bodyA), torsoB: fam(pinhead.family.bodyB) }),
            heads: group(0, 0, { a: fam(pinhead.family.headA), b: fam(pinhead.family.headB) }),
            child: group(0, 0, { torso: fam(pinhead.family.bodyC), head: fam(pinhead.family.headC) })
        }, { layers: { heads: 2, child: 3 } }),
        symbol('handWave', 'Waving hand', 'Draw an open waving hand for a greeting', [72, 72], {
            // The fingers' backs behind, the open hand, and the motion marks
            back: traced(twemoji.wave.back, -36, -36),
            outline: traced(twemoji.wave.hand, -36, -36),
            motion: traced(twemoji.wave.motion, -36, -36, detail)
        }, { layers: { back: 2, motion: 3 } }),
        symbol('handPoint', 'Pointing hand', 'Draw a hand pointing the way or at a detail', [72, 56], {
            // The back of the hand with the index finger out to the right
            outline: traced(twemoji.point.hand, -36, -36)
        }),
        symbol('thumbsUp', 'Thumbs up', 'Draw a thumbs up for approval or a good job', [72, 72], {
            // The fist with its thumb up, and the curled fingers' edges
            outline: traced(twemoji.thumb.hand, -36, -36),
            folds: traced(twemoji.thumb.folds, -36, -36, detail)
        }, { layers: { folds: 3 } }),
        symbol('handshake', 'Handshake', 'Draw a handshake for a deal or a partnership', [72, 50], {
            // The far hand, the near hand, the far hand's knuckles and wrist, and the hand clasping over them
            under: traced(twemoji.shake.under, -36, -38),
            outline: traced(twemoji.shake.hand, -36, -38),
            knuckles: traced(twemoji.shake.knuckles, -36, -38, detail),
            grip: traced(twemoji.shake.grip, -36, -38)
        }, { layers: { under: 2, knuckles: 3, grip: 2 } }),
        symbol('personSpeaking', 'Person speaking', 'Draw a person speaking with a speech bubble', [96, 72], {
            outline: speaker.body,
            head: speaker.head,
            bubble: pin(pinhead.bubble.bubble, 3.2, BUBBLE, 23, -12)
        }, { layers: { head: 2, bubble: 3 }, texts: { speech: text('the speech bubble', [[3, -33], [45, -5]]) } }),
        symbol('personAtDesk', 'Person at a desk', 'Draw a person working behind a desk', [92, 78], {
            desk: group(0, 0, { top: pin(pinhead.desk.top, 6, DESK, 0, 0), front: pin(pinhead.desk.desk, 6, DESK, 0, 0) }),
            outline: pin(pinhead.desk.body, 6, DESK, 0, 0),
            head: pin(pinhead.desk.head, 6, DESK, 0, 0)
        }, { layers: { desk: 3, head: 2 } }),
        symbol('personWithIdea', 'Person with an idea', 'Draw a person with a lightbulb idea', [88, 90], {
            outline: pin(pinhead.profile.head, 3.6, PROFILE, -17, 17),
            bulb: group(0, 0, {
                glass: pin(pinhead.bulb.glass, 2.6, BULB, ...BULB_AT),
                filament: pin(pinhead.bulb.filament, 2.6, BULB, ...BULB_AT),
                cap: pin(pinhead.bulb.cap, 2.6, BULB, ...BULB_AT)
            }),
            rays: path(rays(BULB_AT[0], BULB_AT[1] - 3.9, 16, 22, [-90, -135, -45, 180, 0]), ink)
        }, { layers: { bulb: 2, rays: 3 } }),
        symbol('personInWheelchair', 'Person in a wheelchair', 'Draw a person in a wheelchair for access or care', [78, 81], {
            chair: group(0, 0, { wheel: pin(pinhead.wheelchair.wheel, 5.4, CHAIR, 0, 0), frame: pin(pinhead.wheelchair.frame, 5.4, CHAIR, 0, 0) }),
            outline: pin(pinhead.wheelchair.body, 5.4, CHAIR, 0, 0),
            head: pin(pinhead.wheelchair.head, 5.4, CHAIR, 0, 0)
        }, { layers: { chair: 3, head: 2 } }),
        symbol('personWithCane', 'Person with a cane', 'Draw an older person walking with a cane', [64, 80], {
            outline: pin(pinhead.cane.body, 5.3, CANE, 0, 0),
            head: pin(pinhead.cane.head, 5.3, CANE, 0, 0),
            cane: pin(pinhead.cane.cane, 5.3, CANE, 0, 0)
        }, { layers: { head: 2, cane: 3 } }),
        symbol('personShopping', 'Person shopping', 'Draw a person carrying shopping bags for a sale or a store', [60, 78], {
            outline: pin(pinhead.shopping.body, 5.4, SHOP, 0, 0),
            head: pin(pinhead.shopping.head, 5.4, SHOP, 0, 0),
            bags: group(0, 0, {
                left: pin('M 2.36 8.7 L 5.01 8.7 L 5.75 12.3 L 1.94 12.3 Z', 5.4, SHOP, 0, 0),
                right: pin('M 9.44 8.7 L 12.42 8.7 L 12.84 12.3 L 9.1 12.3 Z', 5.4, SHOP, 0, 0),
                handles: pin(pinhead.shopping.handles, 5.4, SHOP, 0, 0)
            })
        }, { layers: { head: 2, bags: 3 } }),
        symbol('personReading', 'Person reading', 'Draw a person reading a book for study or a library', [80, 77], {
            outline: pin(pinhead.reading.body, 5.8, READ, 0, 0),
            head: pin(pinhead.reading.head, 5.8, READ, 0, 0),
            book: group(0, 0, {
                pages: pin(pinhead.reading.book, 5.8, READ, 0, 0),
                spine: pin('M 7.5 8.29 L 7.5 12.78', 5.8, READ, 0, 0, ink)
            })
        }, { layers: { head: 2, book: 3 } }),
        symbol('baby', 'Baby', 'Draw a baby for a birth, a nursery or childcare', [60, 80], {
            outline: group(0, 0, { body: pin(pinhead.baby.body, 5.1, BABY, 0, 0), legs: pin(pinhead.baby.legs, 5.1, BABY, 0, 0) }),
            head: pin(pinhead.baby.head, 5.1, BABY, 0, 0),
            nappy: pin('M 5.36 7.55 L 9.64 7.55 L 9.64 8.57 L 5.36 8.57 Z', 5.1, BABY, 0, 0)
        }, { layers: { head: 2, nappy: 3 } })
    ]
});
