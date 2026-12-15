// Device shapes: everyday electronics as flat clip art, each seen from the front, its body in the first tone layer, its
// screen or working parts in the second and its small details in the third.
import { box, dot, group, notation, oval, paint, path, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const solid = paint.solid();

// The floppy disk, keypad phone and portable radio are traced from Pinhead (https://github.com/waysidemapping/pinhead),
// its icons dedicated to the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): three
// point five inch floppy disk, mobile phone with keypad and antenna, and portable radio; the video camera, electric plug
// and battery from Twemoji (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and other contributors under
// CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): video camera (1f4f9), electric plug (1f50c) and battery (1f50b).
// Changed: split into parts drawn in this kit's colours with outlines. Each is path data in the source's box (Pinhead's
// 15 × 15, Twemoji's 36 × 36), made absolute and split at its moves.
const src = {
    floppy: {
        outline: 'M 11.29 1 C 11.43 1 11.55 1.05 11.65 1.15 L 13.85 3.35 C 13.95 3.45 14 3.57 14 3.71 L 14 13 C 14 13.55 13.55 14 13 14 L 2 14 C 1.45 14 1 13.55 1 13 L 1 2 C 1 1.45 1.45 1 2 1 L 11.29 1 Z M 4 1.25 L 4 4.5 C 4 4.78 4.22 5 4.5 5 L 10.5 5 C 10.78 5 11 4.78 11 4.5 L 11 1.25 L 4 1.25 Z M 11.75 8 L 3.25 8 C 3.11 8 3 8.11 3 8.25 L 3 11.75 C 3 11.89 3.11 12 3.25 12 L 11.75 12 C 11.89 12 12 11.89 12 11.75 L 12 8.25 C 12 8.11 11.89 8 11.75 8 Z',
        shutter: 'M 4 1.25 L 4 4.5 C 4 4.78 4.22 5 4.5 5 L 10.5 5 C 10.78 5 11 4.78 11 4.5 L 11 1.25 L 4 1.25 Z M 10 2 L 10 4.5 L 8.5 4.5 L 8.5 2 L 10 2 Z',
        label: 'M 11.75 8 L 3.25 8 C 3.11 8 3 8.11 3 8.25 L 3 11.75 C 3 11.89 3.11 12 3.25 12 L 11.75 12 C 11.89 12 12 11.89 12 11.75 L 12 8.25 C 12 8.11 11.89 8 11.75 8 Z'
    },
    featurePhone: {
        outline: 'M 10.5 0 C 10.78 0 11 0.22 11 0.5 L 11 13.18 C 11 13.82 10.6 14.4 10 14.63 C 9.34 14.87 8.64 15 7.93 15 L 7.07 15 C 6.36 15 5.66 14.87 5 14.63 C 4.4 14.4 4 13.82 4 13.18 L 4 3.82 C 4 3.18 4.4 2.6 5 2.38 C 5.66 2.13 6.36 2 7.07 2 L 7.93 2 C 8.64 2 9.34 2.13 10 2.38 L 10 0.5 C 10 0.22 10.22 0 10.5 0 Z M 5.75 12 L 5.25 12 C 5.11 12 5 12.11 5 12.25 L 5 12.75 C 5 12.89 5.11 13 5.25 13 L 5.75 13 C 5.89 13 6 12.89 6 12.75 L 6 12.25 C 6 12.11 5.89 12 5.75 12 Z M 7.75 12 L 7.25 12 C 7.11 12 7 12.11 7 12.25 L 7 12.75 C 7 12.89 7.11 13 7.25 13 L 7.75 13 C 7.89 13 8 12.89 8 12.75 L 8 12.25 C 8 12.11 7.89 12 7.75 12 Z M 9.75 12 L 9.25 12 C 9.11 12 9 12.11 9 12.25 L 9 12.75 C 9 12.89 9.11 13 9.25 13 L 9.75 13 C 9.89 13 10 12.89 10 12.75 L 10 12.25 C 10 12.11 9.89 12 9.75 12 Z M 5.75 10 L 5.25 10 C 5.11 10 5 10.11 5 10.25 L 5 10.75 C 5 10.89 5.11 11 5.25 11 L 5.75 11 C 5.89 11 6 10.89 6 10.75 L 6 10.25 C 6 10.11 5.89 10 5.75 10 Z M 7.75 10 L 7.25 10 C 7.11 10 7 10.11 7 10.25 L 7 10.75 C 7 10.89 7.11 11 7.25 11 L 7.75 11 C 7.89 11 8 10.89 8 10.75 L 8 10.25 C 8 10.11 7.89 10 7.75 10 Z M 9.75 10 L 9.25 10 C 9.11 10 9 10.11 9 10.25 L 9 10.75 C 9 10.89 9.11 11 9.25 11 L 9.75 11 C 9.89 11 10 10.89 10 10.75 L 10 10.25 C 10 10.11 9.89 10 9.75 10 Z M 5.75 8 L 5.25 8 C 5.11 8 5 8.11 5 8.25 L 5 8.75 C 5 8.89 5.11 9 5.25 9 L 5.75 9 C 5.89 9 6 8.89 6 8.75 L 6 8.25 C 6 8.11 5.89 8 5.75 8 Z M 7.75 8 L 7.25 8 C 7.11 8 7 8.11 7 8.25 L 7 8.75 C 7 8.89 7.11 9 7.25 9 L 7.75 9 C 7.89 9 8 8.89 8 8.75 L 8 8.25 C 8 8.11 7.89 8 7.75 8 Z M 9.75 8 L 9.25 8 C 9.11 8 9 8.11 9 8.25 L 9 8.75 C 9 8.89 9.11 9 9.25 9 L 9.75 9 C 9.89 9 10 8.89 10 8.75 L 10 8.25 C 10 8.11 9.89 8 9.75 8 Z M 9.5 5 L 5.5 5 C 5.22 5 5 5.22 5 5.5 L 5 6.5 C 5 6.78 5.22 7 5.5 7 L 9.5 7 C 9.78 7 10 6.78 10 6.5 L 10 5.5 C 10 5.22 9.78 5 9.5 5 Z M 8.5 3 L 6.5 3 C 6.22 3 6 3.22 6 3.5 C 6 3.78 6.22 4 6.5 4 L 8.5 4 C 8.78 4 9 3.78 9 3.5 C 9 3.22 8.78 3 8.5 3 Z',
        keys: 'M 5.75 12 L 5.25 12 C 5.11 12 5 12.11 5 12.25 L 5 12.75 C 5 12.89 5.11 13 5.25 13 L 5.75 13 C 5.89 13 6 12.89 6 12.75 L 6 12.25 C 6 12.11 5.89 12 5.75 12 Z M 7.75 12 L 7.25 12 C 7.11 12 7 12.11 7 12.25 L 7 12.75 C 7 12.89 7.11 13 7.25 13 L 7.75 13 C 7.89 13 8 12.89 8 12.75 L 8 12.25 C 8 12.11 7.89 12 7.75 12 Z M 9.75 12 L 9.25 12 C 9.11 12 9 12.11 9 12.25 L 9 12.75 C 9 12.89 9.11 13 9.25 13 L 9.75 13 C 9.89 13 10 12.89 10 12.75 L 10 12.25 C 10 12.11 9.89 12 9.75 12 Z M 5.75 10 L 5.25 10 C 5.11 10 5 10.11 5 10.25 L 5 10.75 C 5 10.89 5.11 11 5.25 11 L 5.75 11 C 5.89 11 6 10.89 6 10.75 L 6 10.25 C 6 10.11 5.89 10 5.75 10 Z M 7.75 10 L 7.25 10 C 7.11 10 7 10.11 7 10.25 L 7 10.75 C 7 10.89 7.11 11 7.25 11 L 7.75 11 C 7.89 11 8 10.89 8 10.75 L 8 10.25 C 8 10.11 7.89 10 7.75 10 Z M 9.75 10 L 9.25 10 C 9.11 10 9 10.11 9 10.25 L 9 10.75 C 9 10.89 9.11 11 9.25 11 L 9.75 11 C 9.89 11 10 10.89 10 10.75 L 10 10.25 C 10 10.11 9.89 10 9.75 10 Z M 5.75 8 L 5.25 8 C 5.11 8 5 8.11 5 8.25 L 5 8.75 C 5 8.89 5.11 9 5.25 9 L 5.75 9 C 5.89 9 6 8.89 6 8.75 L 6 8.25 C 6 8.11 5.89 8 5.75 8 Z M 7.75 8 L 7.25 8 C 7.11 8 7 8.11 7 8.25 L 7 8.75 C 7 8.89 7.11 9 7.25 9 L 7.75 9 C 7.89 9 8 8.89 8 8.75 L 8 8.25 C 8 8.11 7.89 8 7.75 8 Z M 9.75 8 L 9.25 8 C 9.11 8 9 8.11 9 8.25 L 9 8.75 C 9 8.89 9.11 9 9.25 9 L 9.75 9 C 9.89 9 10 8.89 10 8.75 L 10 8.25 C 10 8.11 9.89 8 9.75 8 Z',
        screen: 'M 9.5 5 L 5.5 5 C 5.22 5 5 5.22 5 5.5 L 5 6.5 C 5 6.78 5.22 7 5.5 7 L 9.5 7 C 9.78 7 10 6.78 10 6.5 L 10 5.5 C 10 5.22 9.78 5 9.5 5 Z',
        speaker: 'M 8.5 3 L 6.5 3 C 6.22 3 6 3.22 6 3.5 C 6 3.78 6.22 4 6.5 4 L 8.5 4 C 8.78 4 9 3.78 9 3.5 C 9 3.22 8.78 3 8.5 3 Z'
    },
    radio: {
        outline: 'M 7 12 L 7 13 L 8 13 L 8 12 L 7 12 Z M 9.41 5 L 1 1.94 L 1.34 1 L 12.33 5 L 13 5 C 13.55 5 14 5.45 14 6 L 14 13 C 14 13.55 13.55 14 13 14 L 2 14 C 1.45 14 1 13.55 1 13 L 1 6 C 1 5.45 1.45 5 2 5 L 9.41 5 Z M 2 6 L 2 8 L 8 8 L 8 6 L 2 6 Z M 3 7 L 4 7 L 4 8 L 3 8 L 3 7 Z M 2 9 L 2 10 L 3 10 L 3 9 L 2 9 Z M 3 10 L 3 11 L 4 11 L 4 10 L 3 10 Z M 4 9 L 4 10 L 5 10 L 5 9 L 4 9 Z M 5 10 L 5 11 L 6 11 L 6 10 L 5 10 Z M 6 9 L 6 10 L 7 10 L 7 9 L 6 9 Z M 7 10 L 7 11 L 8 11 L 8 10 L 7 10 Z M 6 11 L 6 12 L 7 12 L 7 11 L 6 11 Z M 4 11 L 4 12 L 5 12 L 5 11 L 4 11 Z M 2 11 L 2 12 L 3 12 L 3 11 L 2 11 Z M 3 12 L 3 13 L 4 13 L 4 12 L 3 12 Z M 5 12 L 5 13 L 6 13 L 6 12 L 5 12 Z M 11 6 C 9.9 6 9 6.9 9 8 C 9 9.1 9.9 10 11 10 C 12.1 10 13 9.1 13 8 C 13 6.9 12.1 6 11 6 Z M 11 7 C 11.55 7 12 7.45 12 8 C 12 8.55 11.55 9 11 9 C 10.45 9 10 8.55 10 8 C 10 7.45 10.45 7 11 7 Z',
        tuner: 'M 2 6 L 2 8 L 8 8 L 8 6 L 2 6 Z',
        needle: 'M 3 7 L 4 7 L 4 8 L 3 8 L 3 7 Z',
        dial: 'M 11 6 C 9.9 6 9 6.9 9 8 C 9 9.1 9.9 10 11 10 C 12.1 10 13 9.1 13 8 C 13 6.9 12.1 6 11 6 Z M 11 7 C 11.55 7 12 7.45 12 8 C 12 8.55 11.55 9 11 9 C 10.45 9 10 8.55 10 8 C 10 7.45 10.45 7 11 7 Z',
        grille: 'M 7 12 L 7 13 L 8 13 L 8 12 L 7 12 Z M 2 9 L 2 10 L 3 10 L 3 9 L 2 9 Z M 3 10 L 3 11 L 4 11 L 4 10 L 3 10 Z M 4 9 L 4 10 L 5 10 L 5 9 L 4 9 Z M 5 10 L 5 11 L 6 11 L 6 10 L 5 10 Z M 6 9 L 6 10 L 7 10 L 7 9 L 6 9 Z M 7 10 L 7 11 L 8 11 L 8 10 L 7 10 Z M 6 11 L 6 12 L 7 12 L 7 11 L 6 11 Z M 4 11 L 4 12 L 5 12 L 5 11 L 4 11 Z M 2 11 L 2 12 L 3 12 L 3 11 L 2 11 Z M 3 12 L 3 13 L 4 13 L 4 12 L 3 12 Z M 5 12 L 5 13 L 6 13 L 6 12 L 5 12 Z'
    },
    videoCamera: {
        outline: 'M 29 18 L 16 18 C 12.33 18 11 15.01 11 13 L 11 11 L 7 11 C 4 11 4 14 4 14 S 2 13 1 13 S 0 14 0 14 L 0 24 S 0 25 1 25 S 4 24 4 24 L 4 31 C 4 35 8 35 8 35 L 26 35 C 30 35 30 31 30 31 L 30 17.89 C 29.65 17.96 29.32 18 29 18 Z',
        lens: 'M 35 6 C 34.44 6 32.95 6.93 31.74 7.76 C 31.41 6.93 30.67 6 29 6 L 18 6 S 13 6 13 11 L 13 13 S 13 16 16 16 L 29 16 S 31.08 15.99 31.77 14.26 C 32.98 15.08 34.45 16 35 16 C 36 16 36 15 36 15 L 36 7 S 36 6 35 6 Z',
        grip: 'M 9 35 L 9 26 S 9 23 11.75 23 L 22 23 S 25 23 25 26 L 25 35 L 23 35 L 23 26 S 23 25 22 25 L 12 25 S 11 25 11 26 L 11 35 L 9 35 Z'
    },
    plug: {
        prongs: 'M 11.86 16.26 C 12.25 16.65 12.25 17.29 11.86 17.68 S 10.83 18.07 10.44 17.68 L 1.96 9.19 C 1.57 8.8 1.57 8.17 1.96 7.78 S 2.98 7.39 3.37 7.78 L 11.86 16.26 Z M 18.93 9.19 C 19.32 9.58 19.32 10.22 18.93 10.61 S 17.91 11 17.52 10.61 L 9.03 2.12 C 8.64 1.73 8.64 1.1 9.03 0.71 S 10.05 0.32 10.44 0.71 L 18.93 9.19 Z',
        body: 'M 34 36 C 34 31.03 31.44 27.42 29.44 25.35 C 30.34 23.82 30.14 21.82 28.83 20.51 L 27.73 19.41 C 28.08 18.08 27.75 16.6 26.71 15.56 L 21.76 10.61 C 22.54 9.83 22.54 8.56 21.76 7.78 C 20.98 7 19.71 7 18.93 7.78 L 16.1 10.6 L 16.1 10.61 L 11.86 14.85 L 9.03 17.68 C 8.25 18.46 8.25 19.72 9.03 20.5 C 9.81 21.29 11.08 21.29 11.86 20.5 L 16.81 25.45 C 17.85 26.5 19.33 26.83 20.66 26.48 L 21.76 27.58 C 23.08 28.89 25.08 29.09 26.62 28.18 C 28.1 29.73 30 32.4 30 36 L 34 36 Z'
    },
    battery: {
        base: 'M 30 32.7 C 30 34.36 24.63 36 18 36 S 6 34.36 6 32.7 C 6 31.04 11.37 30 18 30 S 30 31.04 30 32.7 Z',
        body: 'M 6 3 L 30 3 L 30 32.7 L 6 32.7 Z',
        top: 'M 6 3 A 12 3 0 1 0 30 3 A 12 3 0 1 0 6 3 Z',
        signs: 'M 21.96 12.79 C 22.05 13.33 21.64 13.85 21.03 13.92 C 20.36 14 19.68 14.05 19 14.07 L 19 16 A 1 1 0 0 1 17 16 L 17 14.07 A 26.19 26.19 0 0 1 14.96 13.92 C 14.36 13.85 13.95 13.33 14.04 12.79 A 1.04 1.04 0 0 1 15.19 11.94 C 15.79 12.01 16.4 12.05 17 12.07 L 17 10 A 1 1 0 0 1 19 10 L 19 12.07 A 24.78 24.78 0 0 0 20.8 11.94 A 1.04 1.04 0 0 1 21.96 12.79 Z M 20.3 30.53 A 21.12 21.12 0 0 1 15.7 30.53 A 1.05 1.05 0 0 0 14.54 31.39 C 14.45 31.93 14.87 32.46 15.48 32.52 C 17.15 32.71 18.85 32.71 20.52 32.52 C 21.13 32.46 21.55 31.93 21.46 31.39 A 1.05 1.05 0 0 0 20.3 30.53 Z',
        rim: 'M 8 3 A 10 2 0 1 0 28 3 A 10 2 0 1 0 8 3 Z',
        terminal: 'M 14 1 L 14 2.5 C 14 3.05 15.79 3.5 18 3.5 S 22 3.05 22 2.5 L 22 1 L 14 1 Z',
        cap: 'M 14 1 A 4 1 0 1 0 22 1 A 4 1 0 1 0 14 1 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const floppy = art([1, 1, 14, 14], 5.4);
const keypad = art([4, 0, 11, 15], 5.6);
const radio = art([1, 1, 14, 14], 5.6);
const camera = art([0, 6, 36, 35], 2.5);
const plug = art([1.57, 0.32, 34, 36], 2.3);
const battery = art([6, 0, 30, 36], 2.3);

export default notation({
    key: 'devices',
    short: 'Device',
    title: 'Devices',
    industries: ['technology', 'retail', 'education', 'all'],
    workTypes: ['product pages', 'IT inventories', 'illustrations'],
    uses: ['draw a computer, phone or gadget', 'illustrate electronic devices and equipment'],
    shapes: [
        symbol('laptop', 'Laptop', 'Show a laptop computer', [100, 66], {
            outline: box(72, 48, BODY, { cy: -9, radius: 3 }),
            screen: box(62, 38, BODY, { cy: -10, radius: 1 }),
            base: path('M -44 15 L 44 15 L 50 25.5 Q 50 27 48.5 27 L -48.5 27 Q -50 27 -50 25.5 Z M -9 15 L -7 18.5 L 7 18.5 L 9 15', BODY)
        }, { layers: { screen: 3, base: 2 }, anchors: { n: [0, -33], e: [50, 21], s: [0, 27], w: [-50, 21] } }),
        symbol('phone', 'Phone', 'Show a mobile phone', [44, 80], {
            outline: box(42, 78, BODY, { radius: 7 }),
            screen: box(34, 60, BODY, { cy: -1, radius: 2 }),
            details: path('M -5 -35 L 5 -35 M -6 34 L 6 34', ink)
        }, { layers: { details: 3 } }),
        symbol('tablet', 'Tablet', 'Show a tablet computer', [96, 70], {
            outline: box(94, 68, BODY, { radius: 6 }),
            screen: box(80, 58, BODY, { cx: 2, radius: 2 }),
            camera: dot(1.8, solid, { cx: -42 })
        }, { layers: { camera: 3 } }),
        symbol('monitor', 'Monitor', 'Show a computer monitor or display', [96, 84], {
            stand: path('M -6 18 L 6 18 L 8 36 L -8 36 Z M -22 36 L 22 36 Q 24 36 24 38 Q 24 40 22 40 L -22 40 Q -24 40 -24 38 Q -24 36 -22 36 Z', BODY),
            outline: box(94, 60, BODY, { cy: -12, radius: 3 }),
            screen: box(86, 50, BODY, { cy: -13, radius: 1 })
        }, { layers: { screen: 3 }, anchors: { n: [0, -42], e: [47, -12], s: [0, 40], w: [-47, -12] } }),
        symbol('smartwatch', 'Smartwatch', 'Show a smartwatch or fitness band', [52, 88], {
            strap: box(26, 86, BODY, { radius: 4 }),
            crown: box(5, 10, BODY, { cx: 22.5, cy: -4, radius: 1.5 }),
            outline: box(42, 50, BODY, { radius: 10 }),
            screen: box(32, 40, BODY, { radius: 6 })
        }, { layers: { crown: 1, screen: 3 } }),
        symbol('gameController', 'Game controller', 'Show a video game controller or gamepad', [100, 60], {
            outline: path('M -28 -24 L 28 -24 C 42 -24 48 -14 49 0 L 50 12 C 51 26 38 31 30 22 L 23 14 L -23 14 L -30 22 C -38 31 -51 26 -50 12 L -49 0 C -48 -14 -42 -24 -28 -24 Z', BODY),
            dpad: path('M -32 -14 L -26 -14 L -26 -8 L -20 -8 L -20 -2 L -26 -2 L -26 4 L -32 4 L -32 -2 L -38 -2 L -38 -8 L -32 -8 Z', BODY),
            buttons: group(29, -5, {
                top: dot(3.5, BODY, { cy: -7 }),
                right: dot(3.5, BODY, { cx: 7 }),
                bottom: dot(3.5, BODY, { cy: 7 }),
                left: dot(3.5, BODY, { cx: -7 })
            }),
            sticks: path('M -6 -12 L -2 -12 M 2 -12 L 6 -12', ink)
        }, { layers: { buttons: 3, sticks: 3 } }),
        symbol('desktopPrinter', 'Printer', 'Show a desktop printer', [92, 80], {
            paper: path('M -24 -16 L -24 -38 L 24 -38 L 24 -16 M -16 -30 L 16 -30 M -16 -24 L 8 -24', { ...BODY }),
            outline: box(90, 38, BODY, { cy: -2, radius: 5 }),
            tray: path('M -30 17 L 30 17 L 36 36 Q 36.5 38 34.5 38 L -34.5 38 Q -36.5 38 -36 36 Z', BODY),
            controls: path('M -34 -8 L -18 -8 M 29 -8 L 31 -8', paint.line(2.5))
        }, { layers: { paper: 3, controls: 3 }, anchors: { n: [0, -38], e: [45, -2], s: [0, 38], w: [-45, -2] } }),
        symbol('speaker', 'Speaker', 'Show a loudspeaker box', [58, 88], {
            outline: box(56, 86, BODY, { radius: 6 }),
            drivers: group(0, 0, { tweeter: dot(8, BODY, { cy: -24 }), woofer: dot(18, BODY, { cy: 14 }) }),
            cones: group(0, 0, { tweeter: dot(3, BODY, { cy: -24 }), woofer: dot(7, BODY, { cy: 14 }) })
        }, { layers: { cones: 3 } }),
        symbol('wifiRouter', 'Wi-Fi router', 'Show a wireless router with antennas', [96, 72], {
            antennas: path('M -32 6 L -38 -34 M 32 6 L 38 -34', paint.line(3)),
            outline: box(88, 26, BODY, { cy: 18, radius: 6 }),
            waves: path('M -7 -14 A 10 10 0 0 1 7 -14 M -14 -21 A 20 20 0 0 1 14 -21 M -21 -28 A 30 30 0 0 1 21 -28', ink),
            lights: group(0, 18, { a: dot(2, solid, { cx: -24 }), b: dot(2, solid, { cx: -16 }), c: dot(2, solid, { cx: -8 }), d: dot(2, solid, { cx: 0 }) })
        }, { layers: { antennas: 2, waves: 2, lights: 3 }, anchors: { n: [0, -34], e: [44, 18], s: [0, 31], w: [-44, 18] } }),
        symbol('drone', 'Drone', 'Show a quadcopter drone seen from above', [104, 66], {
            arms: path('M -36 -20 L 36 20 M 36 -20 L -36 20', paint.line(3.5)),
            rotors: group(0, 0, {
                nw: dot(13, BODY, { cx: -36, cy: -20 }),
                ne: dot(13, BODY, { cx: 36, cy: -20 }),
                sw: dot(13, BODY, { cx: -36, cy: 20 }),
                se: dot(13, BODY, { cx: 36, cy: 20 })
            }),
            hubs: group(0, 0, {
                nw: dot(2.5, solid, { cx: -36, cy: -20 }),
                ne: dot(2.5, solid, { cx: 36, cy: -20 }),
                sw: dot(2.5, solid, { cx: -36, cy: 20 }),
                se: dot(2.5, solid, { cx: 36, cy: 20 })
            }),
            outline: box(26, 22, BODY, { radius: 7 }),
            lens: dot(4, BODY)
        }, { layers: { arms: 1, rotors: 3, hubs: 2, lens: 2 } }),
        symbol('desktopTower', 'Desktop tower', 'Show a desktop computer tower', [56, 92], {
            outline: box(52, 90, BODY, { radius: 4 }),
            bays: path('M -18 -36 L 18 -36 L 18 -28 L -18 -28 Z M -18 -24 L 18 -24 L 18 -16 L -18 -16 Z', BODY),
            button: dot(4.5, BODY, { cy: -2 }),
            vents: path('M -14 18 L 14 18 M -14 24 L 14 24 M -14 30 L 14 30 M -14 36 L 14 36', ink)
        }, { layers: { bays: 2, button: 3, vents: 3 } }),
        symbol('keyboard', 'Keyboard', 'Show a computer keyboard for typing', [104, 44], {
            outline: box(102, 42, BODY, { radius: 4 }),
            keys: group(0, 0, Object.fromEntries([-12, -3, 6].flatMap((y, row) => Array.from({ length: 10 - row }, (_, i) => [`r${row}k${String.fromCharCode(97 + i)}`, box(7, 7, BODY, { cx: -40.5 + row * 4.5 + i * 9, cy: y, radius: 1 })])))),
            spacebar: box(46, 5, BODY, { cy: 14, radius: 1 })
        }, { layers: { keys: 2, spacebar: 3 } }),
        symbol('computerMouse', 'Computer mouse', 'Show a computer mouse for pointing and clicking', [48, 84], {
            cable: path('M 0 -26 C 0 -34 4 -36 8 -38 C 12 -40 12 -42 10 -42', paint.line(2)),
            outline: path('M 0 -26 C 18 -26 22 -10 22 8 C 22 28 14 38 0 38 C -14 38 -22 28 -22 8 C -22 -10 -18 -26 0 -26 Z', BODY),
            buttons: path('M -21.5 -2 C -8 1 8 1 21.5 -2 M 0 -26 L 0 0', ink),
            wheel: box(5, 11, BODY, { cy: -13, radius: 2.5 })
        }, { layers: { cable: 1, buttons: 2, wheel: 3 } }),
        symbol('rackServer', 'Rack server', 'Show a rack-mounted server unit', [104, 48], {
            outline: box(88, 44, BODY, { radius: 3 }),
            ears: path('M -44 -20 L -51 -20 L -51 20 L -44 20 Z M 44 -20 L 51 -20 L 51 20 L 44 20 Z', BODY),
            bays: group(0, 0, Object.fromEntries([[-30, -9], [-10, -9], [-30, 9], [-10, 9]].map(([cx, cy], i) => [`bay${String.fromCharCode(65 + i)}`, box(17, 13, BODY, { cx, cy, radius: 1.5 })]))),
            vents: path('M 6 -12 L 6 12 M 12 -12 L 12 12 M 18 -12 L 18 12 M 24 -12 L 24 12', ink),
            lights: group(0, 0, { a: dot(2, solid, { cx: 35, cy: -10 }), b: dot(2, solid, { cx: 35, cy: -3 }), screws: path('M -47.5 -14 L -47.5 -12 M -47.5 12 L -47.5 14 M 47.5 -14 L 47.5 -12 M 47.5 12 L 47.5 14', paint.line(2.5)) })
        }, { layers: { ears: 1, bays: 2, vents: 3, lights: 3 } }),
        symbol('vrHeadset', 'VR headset', 'Show a virtual reality headset', [100, 52], {
            strap: path('M -40 -2 L -48 -2 L -48 6 L -40 6 M 40 -2 L 48 -2 L 48 6 L 40 6 M -22 -16 Q 0 -30 22 -16', paint.line(3)),
            outline: path('M -36 -16 Q -40 -16 -40 -12 L -40 16 Q -40 22 -34 22 L -13 22 Q -9 22 -7 17 Q 0 8 7 17 Q 9 22 13 22 L 34 22 Q 40 22 40 16 L 40 -12 Q 40 -16 36 -16 Z', BODY),
            visor: path('M -32 -10 L 32 -10 Q 34 -10 34 -8 L 34 10 Q 34 12 32 12 L 12 12 Q 7 4 0 4 Q -7 4 -12 12 L -32 12 Q -34 12 -34 10 L -34 -8 Q -34 -10 -32 -10 Z', BODY),
            sensors: group(0, 0, { left: dot(2.2, solid, { cx: -24, cy: -2 }), right: dot(2.2, solid, { cx: 24, cy: -2 }) })
        }, { layers: { strap: 1, visor: 2, sensors: 3 } }),
        symbol('smartSpeaker', 'Smart speaker', 'Show a voice-controlled smart speaker', [52, 84], {
            outline: path('M -24 -32 A 24 7 0 0 1 24 -32 L 24 34 A 24 7 0 0 1 -24 34 Z', BODY),
            top: oval(48, 14, BODY, { cy: -32 }),
            ring: oval(34, 8, paint.line(2.5), { cy: -32 }),
            fabric: group(0, 0, Object.fromEntries([-16, -8, 0, 8, 16, 24].flatMap((y, row) => [-15, -9, -3, 3, 9, 15].map((x, col) => [`d${String.fromCharCode(97 + row)}${String.fromCharCode(97 + col)}`, dot(1.4, solid, { cx: x + (row % 2) * 3 - 1.5, cy: y })]))))
        }, { layers: { top: 2, ring: 3, fabric: 3 } }),
        symbol('television', 'Television', 'Show a television set or a screen', [104, 80], {
            stand: path('M -30 22 L -38 38 M 30 22 L 38 38', paint.line(3)),
            outline: box(102, 66, BODY, { cy: -6, radius: 3 }),
            screen: box(92, 54, BODY, { cy: -8, radius: 1 }),
            light: dot(1.6, solid, { cx: 44, cy: 23 })
        }, { layers: { stand: 1, screen: 2, light: 3 }, texts: { screen: text('the screen', [[-40, -30], [40, 14]]) } }),
        symbol('floppyDisk', 'Floppy disk', 'Show a floppy disk for saving a file', [70, 70], {
            outline: floppy(src.floppy.outline),
            shutter: floppy(src.floppy.shutter),
            label: floppy(src.floppy.label)
        }, { layers: { shutter: 2, label: 3 } }),
        symbol('keypadPhone', 'Keypad phone', 'Show a mobile phone with a keypad and antenna', [40, 84], {
            outline: keypad(src.featurePhone.outline),
            screen: group(0, 0, { screen: keypad(src.featurePhone.screen), speaker: keypad(src.featurePhone.speaker) }),
            keys: keypad(src.featurePhone.keys)
        }, { layers: { screen: 2, keys: 3 } }),
        symbol('portableRadio', 'Portable radio', 'Show a portable radio with its antenna', [74, 74], {
            outline: radio(src.radio.outline),
            dial: group(0, 0, { tuner: radio(src.radio.tuner), needle: radio(src.radio.needle), dial: radio(src.radio.dial) }),
            grille: radio(src.radio.grille)
        }, { layers: { dial: 2, grille: 3 } }),
        symbol('videoCamera', 'Video camera', 'Show a video camera for filming', [90, 72], {
            outline: camera(src.videoCamera.outline),
            lens: camera(src.videoCamera.lens),
            grip: camera(src.videoCamera.grip)
        }, { layers: { lens: 2, grip: 3 } }),
        symbol('electricPlug', 'Electric plug', 'Show an electric plug on its cord for power', [76, 82], {
            prongs: plug(src.plug.prongs),
            outline: plug(src.plug.body)
        }, { layers: { prongs: 2 } }),
        symbol('battery', 'Battery', 'Show a battery for power or charge', [56, 84], {
            outline: group(0, 0, { base: battery(src.battery.base), body: battery(src.battery.body) }),
            cap: group(0, 0, { top: battery(src.battery.top), rim: battery(src.battery.rim), terminal: battery(src.battery.terminal), cap: battery(src.battery.cap) }),
            signs: battery(src.battery.signs)
        }, { layers: { cap: 2, signs: 3 } })
    ]
});
