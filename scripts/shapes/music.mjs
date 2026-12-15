// Music: instruments and media as flat clip art for slides, posters and infographics. Each is two to five parts a duotone
// or tritone scheme colours apart: the thing's body, its other pieces, and the small details (strings, grooves, stripes).
import { box, cylinder, dot, group, notation, oval, paint, path, poly, segment, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const SOLID = paint.solid();
const drum = cylinder(68, 40, BODY, 14);

// The trumpet, saxophone, violin, banjo and accordion are traced from Twemoji (https://github.com/jdecked/twemoji), its
// graphics © Twitter, Inc and other contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): trumpet
// (1f3ba), saxophone (1f3b7), violin (1f3bb), banjo (1fa95) and accordion (1fa97). Changed: split into parts drawn in
// this kit's colours with outlines. Each is path data in the source's 36 × 36 box, made absolute and split at its moves.
const src = {
    trumpet: {
        bell: 'M 5.62 33.05 L 2.95 30.38 L 23.34 9.99 C 26.68 6.64 24.67 1.97 25.34 1.3 C 26.01 0.63 26.68 1.3 26.68 1.3 L 34.7 9.32 C 35.37 9.99 34.7 10.66 34.7 10.66 C 34.03 11.33 28.92 9.75 26.01 12.66 L 5.62 33.05 Z',
        mouthpiece: 'M 5.46 33.89 C 6.38 32.97 6.38 31.47 5.46 30.54 C 4.53 29.62 3.03 29.62 2.11 30.54 L 2.19 30.63 C 1.82 30.29 1.26 30.3 0.9 30.65 C 0.53 31.02 0.53 31.62 0.9 31.99 L 4.01 35.1 C 4.38 35.47 4.98 35.47 5.35 35.1 C 5.7 34.74 5.71 34.18 5.38 33.81 L 5.46 33.89 Z',
        loops: 'M 13.31 33.71 C 11.79 33.71 10.37 33.12 9.3 32.05 C 8.23 30.98 7.64 29.55 7.64 28.04 C 7.64 26.52 8.23 25.1 9.3 24.03 L 20 13.33 C 21.07 12.26 22.49 11.67 24.01 11.67 C 25.52 11.67 26.95 12.26 28.02 13.33 C 30.23 15.54 30.23 19.14 28.02 21.35 L 17.32 32.05 C 16.25 33.12 14.83 33.71 13.31 33.71 Z M 24.01 15.45 C 23.5 15.45 23.03 15.65 22.67 16 L 11.97 26.7 C 11.62 27.06 11.42 27.53 11.42 28.04 C 11.42 28.54 11.62 29.02 11.97 29.37 C 12.33 29.73 12.81 29.93 13.31 29.93 S 14.29 29.73 14.65 29.37 L 25.34 18.68 C 26.08 17.94 26.08 16.74 25.34 16 C 24.99 15.65 24.51 15.45 24.01 15.45 Z',
        valves: 'M 25.34 24.03 C 26.08 24.76 27.28 24.76 28.02 24.03 C 28.76 23.29 28.76 22.09 28.02 21.35 L 20 13.33 C 19.26 12.59 18.06 12.59 17.32 13.33 C 16.58 14.07 16.58 15.27 17.32 16 L 25.34 24.03 Z M 21.33 28.04 C 22.07 28.78 23.27 28.78 24.01 28.04 C 24.74 27.3 24.74 26.1 24.01 25.36 L 15.99 17.34 C 15.25 16.6 14.05 16.6 13.31 17.34 C 12.57 18.08 12.57 19.28 13.31 20.02 L 21.33 28.04 Z M 17.32 32.05 C 18.06 32.79 19.26 32.79 20 32.05 C 20.73 31.31 20.73 30.11 20 29.37 L 11.97 21.35 C 11.24 20.61 10.04 20.61 9.3 21.35 C 8.56 22.09 8.56 23.29 9.3 24.03 L 17.32 32.05 Z',
        caps: 'M 14.65 13.33 C 15.02 13.7 15.62 13.7 15.99 13.33 L 17.32 11.99 C 17.69 11.62 17.69 11.03 17.32 10.66 C 16.95 10.29 16.35 10.29 15.99 10.66 L 14.65 11.99 C 14.28 12.36 14.28 12.96 14.65 13.33 Z M 10.64 17.34 C 11.01 17.71 11.6 17.71 11.97 17.34 L 13.31 16 C 13.68 15.63 13.68 15.04 13.31 14.67 C 12.94 14.3 12.34 14.3 11.97 14.67 L 10.64 16 C 10.27 16.37 10.27 16.97 10.64 17.34 Z M 6.63 21.35 C 7 21.72 7.59 21.72 7.96 21.35 L 9.3 20.02 C 9.67 19.65 9.67 19.05 9.3 18.68 C 8.93 18.31 8.33 18.31 7.96 18.68 L 6.63 20.02 C 6.26 20.39 6.26 20.98 6.63 21.35 Z'
    },
    saxophone: {
        body: 'M 14 16 L 9 26 S 8 28 10 28 C 11 28 12 26 12 26 L 26 7 S 28 3 34 6 L 34 8 C 31 7 30 9 30 9 L 15 33 S 13 36 8 36 C 2 36 1 31 1 28 C 1 26 2 24 3 22 S 1 16 1 16 L 14 16 Z',
        bell: 'M 7.5 20 C 4.04 20 0 18.95 0 16 C 0 13.05 4.04 12 7.5 12 S 15 13.05 15 16 C 15 18.95 10.96 20 7.5 20 Z',
        keys: 'M 17 17 A 2 2 0 1 0 21 17 A 2 2 0 1 0 17 17 Z M 20 13 A 2 2 0 1 0 24 13 A 2 2 0 1 0 20 13 Z M 23 9 A 2 2 0 1 0 27 9 A 2 2 0 1 0 23 9 Z',
        neck: 'M 34 10 C 33.7 10 33.39 9.93 33.1 9.79 L 31.1 8.79 C 30.12 8.3 29.72 7.09 30.21 6.11 C 30.7 5.12 31.9 4.72 32.89 5.21 L 34.89 6.21 C 35.88 6.7 36.28 7.9 35.79 8.89 C 35.44 9.59 34.73 10 34 10 Z',
        guard: 'M 8.81 21.7 L 10.07 20.16 L 16.26 25.23 L 15 26.77 Z'
    },
    violin: {
        body: 'M 23.91 12.09 C 22.22 10.39 20.32 9.5 18.42 9.5 C 16.79 9.5 15.23 10.17 14.01 11.38 C 12.49 12.9 12.29 13.77 12.15 14.35 C 12.08 14.64 12.04 14.77 11.89 14.92 C 11.79 15.02 11.74 15.17 11.75 15.32 C 11.77 15.47 11.85 15.61 11.98 15.69 C 11.99 15.7 12.3 15.91 12.35 16.34 C 12.38 16.74 12.22 17.42 11.19 18.45 C 10.56 19.08 9.93 19.4 9.34 19.4 C 8.35 19.4 7.69 18.53 7.68 18.52 C 7.57 18.37 7.39 18.3 7.2 18.33 C 7.02 18.36 6.86 18.49 6.81 18.66 C 6.58 19.32 6.55 19.33 6.27 19.37 C 5.68 19.46 4.69 19.6 2.65 21.65 C 0.97 23.32 0.38 25.41 0.94 27.69 C 1.33 29.31 2.35 31.05 3.65 32.35 C 5.06 33.76 7.45 35.26 9.95 35.26 C 11.6 35.26 13.09 34.62 14.35 33.35 C 16.4 31.31 16.54 30.32 16.63 29.73 C 16.67 29.44 16.67 29.42 17.34 29.19 C 17.52 29.13 17.65 28.98 17.67 28.8 C 17.7 28.61 17.63 28.43 17.48 28.32 C 17.47 28.31 16.67 27.7 16.6 26.79 C 16.56 26.15 16.87 25.49 17.55 24.82 C 18.51 23.85 19.17 23.65 19.55 23.65 C 20.06 23.65 20.3 24.01 20.31 24.02 C 20.39 24.15 20.52 24.23 20.67 24.25 C 20.82 24.27 20.98 24.22 21.08 24.11 C 21.23 23.96 21.36 23.92 21.65 23.85 C 22.23 23.71 23.1 23.5 24.62 21.99 C 26.91 19.7 27.57 15.75 23.91 12.09 Z',
        board: 'M 34 3 L 19 20 L 16 17 L 33 2 Z',
        bridge: 'M 13 27 C 12.74 27 12.49 26.9 12.29 26.71 L 9.29 23.71 C 8.9 23.32 8.9 22.68 9.29 22.29 S 10.32 21.9 10.71 22.29 L 13.71 25.29 C 14.1 25.68 14.1 26.32 13.71 26.71 C 13.51 26.9 13.26 27 13 27 Z',
        strings: 'M 4.63 29.94 L 28.8 5.81 L 29.33 6.34 L 5.16 30.47 Z M 5.5 30.8 L 29.67 6.68 L 30.2 7.21 L 6.03 31.34 Z',
        scroll: 'M 34.7 2.69 C 35.14 3.12 35.14 3.84 34.7 4.28 L 31.52 7.46 C 31.08 7.9 30.36 7.9 29.92 7.46 L 28.53 6.07 C 28.1 5.64 28.1 4.92 28.54 4.48 L 31.72 1.3 C 32.16 0.86 32.88 0.86 33.32 1.3 L 34.7 2.68 Z',
        chin: 'M 2 32 L 6 27 S 7 27 8 28 S 9 30 9 30 L 4 34 L 2 32 Z',
        pegs: 'M 32 8 A 1 1 0 1 0 34 8 A 1 1 0 1 0 32 8 Z M 34 6 A 1 1 0 1 0 36 6 A 1 1 0 1 0 34 6 Z M 27 3 A 1 1 0 1 0 29 3 A 1 1 0 1 0 27 3 Z M 29 1 A 1 1 0 1 0 31 1 A 1 1 0 1 0 29 1 Z'
    },
    banjo: {
        hooks: 'M 9.05 16.95 A 1 1 0 1 0 11.05 16.95 A 1 1 0 1 0 9.05 16.95 Z M 0.05 25.95 A 1 1 0 1 0 2.05 25.95 A 1 1 0 1 0 0.05 25.95 Z M 18.05 25.95 A 1 1 0 1 0 20.05 25.95 A 1 1 0 1 0 18.05 25.95 Z M 9.05 34.95 A 1 1 0 1 0 11.05 34.95 A 1 1 0 1 0 9.05 34.95 Z M 2.55 19.83 A 1 1 0 1 0 4.55 19.83 A 1 1 0 1 0 2.55 19.83 Z M 15.21 32.49 A 1 1 0 1 0 17.21 32.49 A 1 1 0 1 0 15.21 32.49 Z',
        neck: 'M 32.34 5.34 L 16.89 22.67 L 13.33 19.11 L 30.66 3.66 Z',
        rim: 'M 1.05 25.95 A 9 9 0 1 0 19.05 25.95 A 9 9 0 1 0 1.05 25.95 Z',
        head: 'M 3.05 25.95 A 7 7 0 1 0 17.05 25.95 A 7 7 0 1 0 3.05 25.95 Z',
        strings: 'M 4.63 29.93 L 28.8 5.81 L 29.33 6.34 L 5.16 30.47 Z M 5.5 30.8 L 29.67 6.68 L 30.2 7.21 L 6.03 31.34 Z',
        tail: 'M 2.05 31.95 L 4.05 28.95 S 5.05 28.95 6.05 29.95 S 7.05 31.95 7.05 31.95 L 4.05 33.95 L 2.05 31.95 Z',
        bridge: 'M 9.1 30.9 C 8.84 30.9 8.58 30.81 8.39 30.61 L 5.39 27.61 C 5 27.22 5 26.59 5.39 26.2 S 6.41 25.81 6.8 26.2 L 9.8 29.2 C 10.19 29.59 10.19 30.22 9.8 30.61 C 9.61 30.81 9.35 30.9 9.1 30.9 Z',
        peghead: 'M 34.7 2.69 C 35.14 3.12 35.14 3.84 34.7 4.28 L 31.52 7.46 C 31.08 7.9 30.36 7.9 29.92 7.46 L 28.53 6.07 C 28.1 5.64 28.1 4.92 28.54 4.48 L 31.72 1.3 C 32.16 0.86 32.88 0.86 33.32 1.3 L 34.7 2.68 Z',
        pegs: 'M 32 8 A 1 1 0 1 0 34 8 A 1 1 0 1 0 32 8 Z M 34 6 A 1 1 0 1 0 36 6 A 1 1 0 1 0 34 6 Z M 27 3 A 1 1 0 1 0 29 3 A 1 1 0 1 0 27 3 Z M 29 1 A 1 1 0 1 0 31 1 A 1 1 0 1 0 29 1 Z'
    },
    accordion: {
        light: 'M 17.48 30.97 C 16.91 31.02 16.38 30.61 16.32 30.04 L 13.43 5.14 C 13.36 4.57 14.1 4 15.08 3.92 C 16.07 3.83 16.9 4.25 16.93 4.83 L 18.47 29.85 C 18.5 30.42 18.06 30.92 17.48 30.97 Z M 21.68 30.83 C 21.11 30.81 20.63 30.35 20.62 29.77 L 20.43 4.7 C 20.43 4.13 21.22 3.65 22.21 3.67 C 23.19 3.69 23.97 4.2 23.94 4.77 L 22.78 29.82 C 22.75 30.39 22.26 30.84 21.68 30.83 Z M 25.87 31.13 C 25.3 31.06 24.87 30.55 24.93 29.97 L 27.43 5.03 C 27.48 4.45 28.33 4.06 29.3 4.19 C 30.28 4.31 31 4.9 30.91 5.47 L 27.07 30.24 C 26.98 30.81 26.44 31.2 25.87 31.13 Z',
        dark: 'M 19.58 30.84 C 19.01 30.86 18.51 30.42 18.47 29.85 L 16.93 4.83 C 16.89 4.25 17.66 3.73 18.64 3.7 C 19.63 3.66 20.43 4.13 20.43 4.7 L 20.63 29.78 C 20.63 30.35 20.16 30.82 19.58 30.84 Z M 23.78 30.92 C 23.21 30.88 22.76 30.39 22.78 29.82 L 23.94 4.77 C 23.96 4.2 24.78 3.76 25.76 3.83 C 26.74 3.9 27.49 4.45 27.43 5.03 L 24.93 29.97 C 24.87 30.55 24.35 30.96 23.78 30.92 Z',
        right: 'M 29.78 31.8 L 28.75 31.64 C 27.61 31.47 26.83 30.4 27 29.26 L 30.5 6.55 C 30.67 5.41 31.74 4.62 32.88 4.8 L 33.91 4.96 C 35.05 5.13 35.83 6.21 35.66 7.34 L 32.16 30.06 C 31.99 31.19 30.92 31.98 29.78 31.8 Z',
        buttons: 'M 32.23 9.09 A 1.05 1.05 0 1 0 34.32 9.09 A 1.05 1.05 0 1 0 32.23 9.09 Z M 31.75 12.19 A 1.05 1.05 0 1 0 33.84 12.19 A 1.05 1.05 0 1 0 31.75 12.19 Z M 31.28 15.28 A 1.05 1.05 0 1 0 33.37 15.28 A 1.05 1.05 0 1 0 31.28 15.28 Z M 30.8 18.38 A 1.05 1.05 0 1 0 32.89 18.38 A 1.05 1.05 0 1 0 30.8 18.38 Z M 30.32 21.48 A 1.05 1.05 0 1 0 32.41 21.48 A 1.05 1.05 0 1 0 30.32 21.48 Z M 29.85 24.58 A 1.05 1.05 0 1 0 31.94 24.58 A 1.05 1.05 0 1 0 29.85 24.58 Z M 29.37 27.67 A 1.05 1.05 0 1 0 31.46 27.67 A 1.05 1.05 0 1 0 29.37 27.67 Z',
        left: 'M 14.59 31.25 L 5.25 32.32 C 4.11 32.45 3.07 31.62 2.94 30.48 L 0.33 7.65 C 0.2 6.5 1.03 5.46 2.17 5.33 L 11.51 4.27 C 12.65 4.14 13.69 4.96 13.82 6.1 L 16.43 28.94 C 16.56 30.08 15.73 31.12 14.59 31.25 Z',
        white: 'M 7.89 7.83 L 2.35 8.47 C 1.88 8.52 1.44 8.18 1.39 7.7 L 1.35 7.35 C 1.3 6.88 1.64 6.44 2.11 6.39 L 7.65 5.76 C 8.13 5.7 8.56 6.05 8.61 6.52 L 8.65 6.87 C 8.71 7.35 8.37 7.78 7.89 7.83 Z M 8.25 10.95 L 2.71 11.58 C 2.23 11.63 1.8 11.29 1.75 10.82 L 1.71 10.46 C 1.65 9.99 1.99 9.56 2.47 9.5 L 8.01 8.87 C 8.48 8.82 8.92 9.16 8.97 9.64 L 9.01 9.99 C 9.06 10.46 8.72 10.89 8.25 10.95 Z M 8.6 14.06 L 3.06 14.69 C 2.59 14.75 2.15 14.4 2.1 13.93 L 2.06 13.58 C 2.01 13.1 2.35 12.67 2.82 12.62 L 8.37 11.99 C 8.84 11.93 9.27 12.28 9.33 12.75 L 9.37 13.1 C 9.42 13.58 9.08 14.01 8.6 14.06 Z M 8.96 17.18 L 3.42 17.81 C 2.94 17.86 2.51 17.52 2.46 17.04 L 2.42 16.69 C 2.36 16.22 2.71 15.79 3.18 15.73 L 8.72 15.1 C 9.2 15.05 9.63 15.39 9.68 15.86 L 9.72 16.22 C 9.78 16.69 9.43 17.12 8.96 17.18 Z M 9.31 20.29 L 3.77 20.92 C 3.3 20.97 2.87 20.63 2.81 20.16 L 2.77 19.8 C 2.72 19.33 3.06 18.9 3.54 18.84 L 9.08 18.21 C 9.55 18.16 9.98 18.5 10.04 18.98 L 10.08 19.33 C 10.13 19.8 9.79 20.23 9.31 20.29 Z M 9.67 23.4 L 4.13 24.03 C 3.65 24.09 3.22 23.74 3.17 23.27 L 3.13 22.92 C 3.07 22.44 3.42 22.01 3.89 21.96 L 9.43 21.33 C 9.91 21.27 10.34 21.62 10.39 22.09 L 10.43 22.44 C 10.49 22.92 10.14 23.35 9.67 23.4 Z M 10.02 26.52 L 4.48 27.15 C 4.01 27.2 3.58 26.86 3.52 26.38 L 3.48 26.03 C 3.43 25.56 3.77 25.13 4.25 25.07 L 9.79 24.44 C 10.26 24.39 10.69 24.73 10.75 25.2 L 10.79 25.56 C 10.84 26.03 10.5 26.46 10.02 26.52 Z M 10.38 29.63 L 4.84 30.26 C 4.36 30.32 3.93 29.97 3.88 29.5 L 3.84 29.15 C 3.78 28.67 4.13 28.24 4.6 28.19 L 10.14 27.55 C 10.62 27.5 11.05 27.84 11.1 28.32 L 11.14 28.67 C 11.2 29.14 10.85 29.58 10.38 29.63 Z',
        black: 'M 5.58 9.15 L 8.01 8.87 C 8.48 8.82 8.83 8.39 8.77 7.91 L 8.73 7.56 C 8.68 7.09 8.25 6.74 7.77 6.8 L 5.35 7.07 C 4.87 7.13 4.53 7.56 4.58 8.03 L 4.62 8.38 C 4.68 8.86 5.11 9.2 5.58 9.15 Z M 5.94 12.26 L 8.36 11.99 C 8.84 11.93 9.18 11.5 9.13 11.03 L 9.09 10.67 C 9.03 10.2 8.6 9.86 8.13 9.91 L 5.7 10.19 C 5.23 10.24 4.88 10.67 4.94 11.15 L 4.98 11.5 C 5.03 11.97 5.46 12.32 5.94 12.26 Z M 6.65 18.49 L 9.07 18.21 C 9.55 18.16 9.89 17.73 9.84 17.25 L 9.8 16.9 C 9.74 16.43 9.31 16.08 8.84 16.14 L 6.41 16.41 C 5.94 16.47 5.59 16.9 5.65 17.37 L 5.69 17.73 C 5.74 18.2 6.17 18.54 6.65 18.49 Z M 7 21.6 L 9.43 21.33 C 9.9 21.27 10.25 20.84 10.19 20.37 L 10.15 20.01 C 10.1 19.54 9.67 19.2 9.19 19.25 L 6.77 19.53 C 6.29 19.58 5.95 20.01 6 20.49 L 6.04 20.84 C 6.1 21.31 6.53 21.66 7 21.6 Z M 7.36 24.72 L 9.79 24.44 C 10.26 24.39 10.6 23.95 10.55 23.48 L 10.51 23.13 C 10.46 22.65 10.02 22.31 9.55 22.36 L 7.12 22.64 C 6.65 22.7 6.3 23.13 6.36 23.6 L 6.4 23.95 C 6.45 24.43 6.88 24.77 7.36 24.72 Z M 8.07 30.95 L 10.5 30.67 C 10.97 30.61 11.31 30.18 11.26 29.71 L 11.22 29.36 C 11.17 28.88 10.73 28.54 10.26 28.59 L 7.83 28.87 C 7.36 28.92 7.02 29.36 7.07 29.83 L 7.11 30.18 C 7.16 30.66 7.6 31 8.07 30.95 Z',
        slats: 'M 10.1 6.53 L 12.36 6.27 C 12.59 6.25 12.76 6.03 12.74 5.79 L 12.72 5.62 C 12.69 5.38 12.47 5.21 12.24 5.23 L 9.99 5.49 C 9.75 5.52 9.58 5.74 9.6 5.97 L 9.62 6.15 C 9.65 6.39 9.87 6.56 10.1 6.53 Z M 10.34 8.61 L 12.59 8.35 C 12.83 8.32 13 8.11 12.97 7.87 L 12.95 7.69 C 12.93 7.46 12.71 7.28 12.47 7.31 L 10.22 7.57 C 9.98 7.59 9.81 7.81 9.84 8.05 L 9.86 8.22 C 9.89 8.46 10.1 8.63 10.34 8.61 Z M 10.58 10.68 L 12.83 10.42 C 13.07 10.4 13.24 10.18 13.21 9.94 L 13.19 9.77 C 13.16 9.53 12.95 9.36 12.71 9.39 L 10.46 9.64 C 10.22 9.67 10.05 9.89 10.08 10.12 L 10.1 10.3 C 10.12 10.54 10.34 10.71 10.58 10.68 Z M 10.81 12.76 L 13.07 12.5 C 13.3 12.47 13.48 12.26 13.45 12.02 L 13.43 11.84 C 13.4 11.61 13.18 11.44 12.95 11.46 L 10.7 11.72 C 10.46 11.75 10.29 11.96 10.31 12.2 L 10.33 12.38 C 10.36 12.61 10.58 12.78 10.81 12.76 Z M 11.05 14.83 L 13.3 14.58 C 13.54 14.55 13.71 14.33 13.69 14.1 L 13.67 13.92 C 13.64 13.68 13.42 13.51 13.19 13.54 L 10.93 13.8 C 10.7 13.82 10.52 14.04 10.55 14.28 L 10.57 14.45 C 10.6 14.69 10.81 14.86 11.05 14.83 Z M 11.29 16.91 L 13.54 16.65 C 13.78 16.63 13.95 16.41 13.92 16.17 L 13.9 16 C 13.88 15.76 13.66 15.59 13.42 15.61 L 11.17 15.87 C 10.93 15.9 10.76 16.11 10.79 16.35 L 10.81 16.53 C 10.83 16.76 11.05 16.94 11.29 16.91 Z M 11.53 18.98 L 13.78 18.73 C 14.01 18.7 14.19 18.48 14.16 18.25 L 14.14 18.07 C 14.11 17.83 13.9 17.66 13.66 17.69 L 11.41 17.95 C 11.17 17.97 11 18.19 11.03 18.43 L 11.05 18.6 C 11.07 18.84 11.29 19.01 11.53 18.98 Z M 11.76 21.06 L 14.01 20.8 C 14.25 20.78 14.42 20.56 14.4 20.32 L 14.38 20.15 C 14.35 19.91 14.13 19.74 13.9 19.77 L 11.64 20.02 C 11.41 20.05 11.23 20.27 11.26 20.5 L 11.28 20.68 C 11.31 20.92 11.52 21.09 11.76 21.06 Z M 12 23.14 L 14.25 22.88 C 14.49 22.85 14.66 22.64 14.63 22.4 L 14.61 22.22 C 14.59 21.99 14.37 21.81 14.13 21.84 L 11.88 22.1 C 11.64 22.13 11.47 22.34 11.5 22.58 L 11.52 22.75 C 11.54 22.99 11.76 23.16 12 23.14 Z M 12.24 25.21 L 14.49 24.96 C 14.72 24.93 14.9 24.71 14.87 24.48 L 14.85 24.3 C 14.82 24.06 14.61 23.89 14.37 23.92 L 12.12 24.17 C 11.88 24.2 11.71 24.42 11.74 24.65 L 11.76 24.83 C 11.78 25.07 12 25.24 12.24 25.21 Z M 12.47 27.29 L 14.72 27.03 C 14.96 27 15.13 26.79 15.11 26.55 L 15.09 26.38 C 15.06 26.14 14.84 25.97 14.61 25.99 L 12.35 26.25 C 12.12 26.28 11.94 26.49 11.97 26.73 L 11.99 26.91 C 12.02 27.14 12.24 27.32 12.47 27.29 Z M 12.71 29.36 L 14.96 29.11 C 15.2 29.08 15.37 28.86 15.34 28.63 L 15.32 28.45 C 15.3 28.21 15.08 28.04 14.84 28.07 L 12.59 28.33 C 12.35 28.35 12.18 28.57 12.21 28.81 L 12.23 28.98 C 12.26 29.22 12.47 29.39 12.71 29.36 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const trumpet = art([0.53, 0.63, 35.37, 35.47], 2.4);
const sax = art([0, 3, 36.28, 36], 2.4);
const violin = art([0.38, 0, 36, 35.26], 2.4);
const banjo = art([0.05, 0, 36, 35.95], 2.4);
const accordion = art([0.2, 3.65, 35.83, 32.45], 2.5);

export default notation({
    key: 'music',
    short: 'Music',
    title: 'Music and media',
    industries: ['media', 'entertainment', 'education'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['add clip art of music, film or a show to a slide', 'illustrate a concert, a playlist or a film night'],
    shapes: [
        symbol('guitar', 'Guitar', 'Draw an acoustic guitar for music or a band', [64, 92], {
            neck: group(-6, 9, {
                neck: box(7, 40, BODY, { cy: -30, radius: 1 }),
                head: box(12, 14, BODY, { cy: -55, radius: 3 })
            }, 30),
            outline: group(-6, 9, {
                body: path('M 0 -16 C 11 -16 15 -9 13 -1 C 12 4 19 6 19 18 C 19 29 10 36 0 36 C -10 36 -19 29 -19 18 C -19 6 -12 4 -13 -1 C -15 -9 -11 -16 0 -16 Z', BODY)
            }, 30),
            details: group(-6, 9, {
                hole: dot(5.5, BODY, { cy: 6 }),
                bridge: box(14, 3.5, BODY, { cy: 24, radius: 1 })
            }, 30),
            strings: group(-6, 9, { strings: path('M -1.5 -50 L -1.5 24 M 1.5 -50 L 1.5 24', paint.line(0.6)) }, 30)
        }, { layers: { neck: 2, details: 3, strings: 3 } }),
        symbol('pianoKeys', 'Piano keys', 'Draw piano keys for music or a lesson', [92, 52], {
            outline: box(92, 52, BODY, { radius: 3 }),
            white: path('M -33 -22 L -33 26 M -20 -22 L -20 26 M -7 -22 L -7 26 M 6 -22 L 6 26 M 19 -22 L 19 26 M 32 -22 L 32 26 M -46 -22 L 46 -22', ink),
            black: group(0, 0, {
                a: box(7, 28, SOLID, { cx: -33, cy: -8, radius: 1 }),
                b: box(7, 28, SOLID, { cx: -20, cy: -8, radius: 1 }),
                c: box(7, 28, SOLID, { cx: 6, cy: -8, radius: 1 }),
                d: box(7, 28, SOLID, { cx: 19, cy: -8, radius: 1 }),
                e: box(7, 28, SOLID, { cx: 32, cy: -8, radius: 1 })
            })
        }, { layers: { white: 1, black: 2 } }),
        symbol('snareDrum', 'Drum', 'Draw a drum and sticks for rhythm or a beat', [76, 72], {
            outline: group(0, 10, { shell: drum.body }),
            rim: group(0, 10, { top: drum.rim }),
            lacing: path('M -34 6 L -24 25 L -12 4 L 0 28 L 12 4 L 24 25 L 34 6', paint.line(1)),
            sticks: group(0, -20, {
                left: group(0, 0, { stick: box(4, 46, BODY, { radius: 2 }), tip: dot(3, BODY, { cy: -23 }) }, 58),
                right: group(0, 0, { stick: box(4, 46, BODY, { radius: 2 }), tip: dot(3, BODY, { cy: -23 }) }, -58)
            })
        }, { layers: { sticks: 3, rim: 2, lacing: 3 } }),
        symbol('stageMicrophone', 'Microphone', 'Draw a microphone for a talk, a song or a podcast', [52, 84], {
            stand: group(0, 0, {
                pole: segment([0, 8], [0, 36], paint.line(3)),
                base: oval(38, 8, BODY, { cy: 38 })
            }),
            outline: group(0, 0, {
                handle: path('M -7 -10 L 7 -10 L 4 10 L -4 10 Z', BODY),
                grille: path('M -12 -24 A 12 13 0 0 1 12 -24 L 12 -14 Q 12 -9 7 -9 L -7 -9 Q -12 -9 -12 -14 Z', BODY)
            }),
            mesh: path('M -11 -24 L 11 -24 M -10 -30 L 10 -30 M -6 -35 L 6 -35 M -4 -36 L -4 -10 M 4 -36 L 4 -10', paint.line(0.75)),
            band: box(26, 4, BODY, { cy: -10, radius: 2 })
        }, { layers: { stand: 2, mesh: 3, band: 2 } }),
        symbol('musicNotes', 'Music notes', 'Draw music notes for a song or sound', [64, 64], {
            outline: group(0, 0, {
                left: group(-17, 22, { head: oval(15, 11, BODY) }, -20),
                right: group(19, 16, { head: oval(15, 11, BODY) }, -20)
            }),
            stems: path('M -10.5 20 L -10.5 -22 M 25.5 14 L 25.5 -28', paint.line(2.5)),
            beam: poly([[-11.75, -22], [26.75, -28], [26.75, -20], [-11.75, -14]], BODY)
        }, { layers: { stems: 1, beam: 2 } }),
        symbol('filmReel', 'Film reel', 'Draw a film reel for a movie or video', [84, 72], {
            strip: group(0, 0, {
                film: path('M 8 26 Q 24 36 42 30 L 44 36 Q 22 44 4 32 Z', BODY)
            }),
            outline: dot(32, BODY, { cx: -8, cy: -2 }),
            holes: group(-8, -2, {
                a: dot(7, BODY, { cy: -17 }),
                b: dot(7, BODY, { cx: 16.2, cy: -5.3 }),
                c: dot(7, BODY, { cx: 10, cy: 13.8 }),
                d: dot(7, BODY, { cx: -10, cy: 13.8 }),
                e: dot(7, BODY, { cx: -16.2, cy: -5.3 })
            }),
            hub: dot(3.5, SOLID, { cx: -8, cy: -2 })
        }, { layers: { strip: 2, holes: 2, hub: 3 } }),
        symbol('clapperboard', 'Clapperboard', 'Draw a clapperboard for filming or a take', [72, 68], {
            outline: box(68, 44, BODY, { cy: 12, radius: 2 }),
            bar: group(0, 0, {
                strip: box(68, 10, BODY, { cy: -15 }),
                stripes: path('M -26 -20 L -20 -10 L -12 -10 L -18 -20 Z M -6 -20 L 0 -10 L 8 -10 L 2 -20 Z M 14 -20 L 20 -10 L 28 -10 L 22 -20 Z', SOLID)
            }),
            clapper: group(-34, -20, {
                arm: box(68, 10, BODY, { cx: 34, cy: -5 }),
                stripes: path('M 8 -10 L 14 0 L 22 0 L 16 -10 Z M 28 -10 L 34 0 L 42 0 L 36 -10 Z M 48 -10 L 54 0 L 62 0 L 56 -10 Z', SOLID)
            }, -14),
            hinge: dot(2.5, BODY, { cx: -31, cy: -20 })
        }, { layers: { bar: 2, clapper: 2, hinge: 3 }, texts: { scene: text('the board', [[-30, -6], [30, 30]]) } }),
        symbol('playButton', 'Play button', 'Draw a play button for a video or start', [64, 64], {
            outline: dot(30, BODY),
            ring: dot(24, ink),
            triangle: path('M -7 -14 L 15 0 L -7 14 Z', { ...BODY, join: 'round' })
        }, { layers: { ring: 3, triangle: 2 } }),
        symbol('vinylRecord', 'Vinyl record', 'Draw a vinyl record for music or an album', [72, 72], {
            outline: dot(35, BODY),
            grooves: path('M 0 -29 A 29 29 0 0 1 29 0 M 0 29 A 29 29 0 0 1 -29 0 M 0 -23 A 23 23 0 0 1 23 0 M 0 23 A 23 23 0 0 1 -23 0', paint.line(0.75)),
            label: dot(15, BODY),
            hole: dot(1.8, SOLID)
        }, { layers: { grooves: 3, label: 2, hole: 3 }, texts: { label: text('the label', [[-11, -11], [11, -2]]) } }),
        symbol('ticketStub', 'Ticket', 'Draw a ticket for an event, a show or entry', [96, 52], {
            outline: path('M -48 -26 L 48 -26 L 48 -8 A 8 8 0 0 0 48 8 L 48 26 L -48 26 L -48 8 A 8 8 0 0 0 -48 -8 Z', BODY),
            stub: box(20, 40, paint.sunken(), { cx: 30, radius: 2 }),
            perforation: path('M 18 -24 L 18 -20 M 18 -14 L 18 -10 M 18 -4 L 18 0 M 18 6 L 18 10 M 18 16 L 18 20', ink),
            star: poly([[30, -8], [32.4, -2.4], [38, -2], [33.6, 1.6], [35, 7], [30, 4], [25, 7], [26.4, 1.6], [22, -2], [27.6, -2.4]], BODY)
        }, { layers: { stub: 2, perforation: 3, star: 3 }, texts: { title: text('the ticket', [[-36, -14], [12, 14]]) } }),
        symbol('speakerCabinet', 'Speaker cabinet', 'Draw a loudspeaker box for sound or a party', [52, 80], {
            outline: box(52, 80, BODY, { radius: 4 }),
            woofer: group(0, 0, { cone: dot(17, BODY, { cy: 14 }), surround: dot(12, ink, { cy: 14 }) }),
            tweeter: dot(8, BODY, { cy: -22 }),
            caps: group(0, 0, { woofer: dot(5, SOLID, { cy: 14 }), tweeter: dot(3, SOLID, { cy: -22 }) })
        }, { layers: { woofer: 2, tweeter: 2, caps: 3 } }),
        symbol('trumpet', 'Trumpet', 'Show a trumpet for brass music or a fanfare', [84, 84], {
            outline: group(0, 0, { bell: trumpet(src.trumpet.bell), loops: trumpet(src.trumpet.loops) }),
            valves: trumpet(src.trumpet.valves),
            details: group(0, 0, { mouthpiece: trumpet(src.trumpet.mouthpiece), caps: trumpet(src.trumpet.caps) })
        }, { layers: { valves: 2, details: 3 } }),
        symbol('saxophone', 'Saxophone', 'Show a saxophone for jazz or a band', [88, 80], {
            outline: group(0, 0, { body: sax(src.saxophone.body), guard: sax(src.saxophone.guard) }),
            bell: group(0, 0, { bell: sax(src.saxophone.bell), neck: sax(src.saxophone.neck) }),
            keys: sax(src.saxophone.keys)
        }, { layers: { bell: 2, keys: 3 } }),
        symbol('violin', 'Violin', 'Show a violin for classical music or strings', [86, 86], {
            outline: group(0, 0, { body: violin(src.violin.body), scroll: violin(src.violin.scroll) }),
            board: group(0, 0, { board: violin(src.violin.board), chin: violin(src.violin.chin), bridge: violin(src.violin.bridge) }),
            strings: group(0, 0, { strings: violin(src.violin.strings), pegs: violin(src.violin.pegs) })
        }, { layers: { board: 2, strings: 3 } }),
        symbol('banjo', 'Banjo', 'Show a banjo for folk or country music', [86, 86], {
            neck: banjo(src.banjo.neck),
            outline: group(0, 0, { hooks: banjo(src.banjo.hooks), rim: banjo(src.banjo.rim), head: banjo(src.banjo.head) }),
            strings: group(0, 0, { strings: banjo(src.banjo.strings), tail: banjo(src.banjo.tail), bridge: banjo(src.banjo.bridge), peghead: banjo(src.banjo.peghead), pegs: banjo(src.banjo.pegs) })
        }, { layers: { neck: 2, strings: 3 } }),
        symbol('accordion', 'Accordion', 'Show an accordion for folk music or a dance', [90, 72], {
            bellows: group(0, 0, { light: accordion(src.accordion.light), dark: accordion(src.accordion.dark) }),
            outline: group(0, 0, { right: accordion(src.accordion.right), left: accordion(src.accordion.left) }),
            keys: group(0, 0, { buttons: accordion(src.accordion.buttons), white: accordion(src.accordion.white), black: accordion(src.accordion.black), slats: accordion(src.accordion.slats) })
        }, { layers: { bellows: 2, keys: 3 } })
    ]
});
