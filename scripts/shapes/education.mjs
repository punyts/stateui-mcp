// Education shapes: flat clip art of school, study and graduation for lessons, course pages and school newsletters. Each
// is a body with its parts (a cap's tassel, a board's chalk) in the tone layers a duotone or tritone theme colours apart.
import { box, dot, group, notation, oval, paint, path, poly, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const SOLID = paint.solid();

// The school bell is traced from Pinhead (https://github.com/waysidemapping/pinhead), its icons dedicated to the public
// domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): bell; and the abacus, crayon, notebook and
// paint palette from Twemoji (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and other contributors
// under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): abacus (1f9ee), crayon (1f58d), ledger (1f4d2) and
// artist palette (1f3a8). Changed: split into parts drawn in this kit's colours with outlines; the bell's band is added
// and the crayon's shine is left out. Each is path data in the source's box (Pinhead's 15 × 15, Twemoji's 36 × 36), made
// absolute and split at its moves.
const src = {
    abacus: {
        frame: 'M 35 33 L 35 1 C 35 0.45 34.55 0 34 0 L 33 0 C 32.45 0 32 0.45 32 1 L 4 1 C 4 0.45 3.55 0 3 0 L 2 0 C 1.45 0 1 0.45 1 1 L 1 33 L 35 33 Z M 4 4 L 32 4 L 32 33 L 4 33 L 4 4 Z',
        base: 'M 35 33 L 1 33 C 0.45 33 0 33.45 0 34 L 0 35 C 0 35.55 0.45 36 1 36 L 35 36 C 35.55 36 36 35.55 36 35 L 36 34 C 36 33.45 35.55 33 35 33 Z',
        rods: 'M 3 16 L 3 14 L 33 14 L 33 16 Z M 3 23 L 3 21 L 33 21 L 33 23 Z M 3 30 L 3 28 L 33 28 L 33 30 Z M 3 9 L 3 7 L 33 7 L 33 9 Z',
        rowA: 'M 19 5.5 C 18.17 5.5 17.5 6.17 17.5 7 C 17.5 6.17 16.83 5.5 16 5.5 S 14.5 6.17 14.5 7 C 14.5 6.17 13.83 5.5 13 5.5 S 11.5 6.17 11.5 7 C 11.5 6.17 10.83 5.5 10 5.5 S 8.5 6.17 8.5 7 C 8.5 6.17 7.83 5.5 7 5.5 S 5.5 6.17 5.5 7 L 5.5 9 C 5.5 9.83 6.17 10.5 7 10.5 S 8.5 9.83 8.5 9 C 8.5 9.83 9.17 10.5 10 10.5 S 11.5 9.83 11.5 9 C 11.5 9.83 12.17 10.5 13 10.5 S 14.5 9.83 14.5 9 C 14.5 9.83 15.17 10.5 16 10.5 S 17.5 9.83 17.5 9 C 17.5 9.83 18.17 10.5 19 10.5 C 19.83 10.5 20.5 9.83 20.5 9 L 20.5 7 C 20.5 6.17 19.83 5.5 19 5.5 Z M 29 10.5 C 28.17 10.5 27.5 9.83 27.5 9 L 27.5 7 C 27.5 6.17 28.17 5.5 29 5.5 S 30.5 6.17 30.5 7 L 30.5 9 C 30.5 9.83 29.83 10.5 29 10.5 Z',
        rowB: 'M 19 12.5 C 18.17 12.5 17.5 13.17 17.5 14 C 17.5 13.17 16.83 12.5 16 12.5 S 14.5 13.17 14.5 14 C 14.5 13.17 13.83 12.5 13 12.5 S 11.5 13.17 11.5 14 C 11.5 13.17 10.83 12.5 10 12.5 S 8.5 13.17 8.5 14 C 8.5 13.17 7.83 12.5 7 12.5 S 5.5 13.17 5.5 14 L 5.5 16 C 5.5 16.83 6.17 17.5 7 17.5 S 8.5 16.83 8.5 16 C 8.5 16.83 9.17 17.5 10 17.5 S 11.5 16.83 11.5 16 C 11.5 16.83 12.17 17.5 13 17.5 S 14.5 16.83 14.5 16 C 14.5 16.83 15.17 17.5 16 17.5 S 17.5 16.83 17.5 16 C 17.5 16.83 18.17 17.5 19 17.5 C 19.83 17.5 20.5 16.83 20.5 16 L 20.5 14 C 20.5 13.17 19.83 12.5 19 12.5 Z M 29 17.5 C 28.17 17.5 27.5 16.83 27.5 16 L 27.5 14 C 27.5 13.17 28.17 12.5 29 12.5 S 30.5 13.17 30.5 14 L 30.5 16 C 30.5 16.83 29.83 17.5 29 17.5 Z',
        rowC: 'M 19 19.5 C 18.17 19.5 17.5 20.17 17.5 21 C 17.5 20.17 16.83 19.5 16 19.5 S 14.5 20.17 14.5 21 C 14.5 20.17 13.83 19.5 13 19.5 S 11.5 20.17 11.5 21 C 11.5 20.17 10.83 19.5 10 19.5 S 8.5 20.17 8.5 21 C 8.5 20.17 7.83 19.5 7 19.5 S 5.5 20.17 5.5 21 L 5.5 23 C 5.5 23.83 6.17 24.5 7 24.5 S 8.5 23.83 8.5 23 C 8.5 23.83 9.17 24.5 10 24.5 S 11.5 23.83 11.5 23 C 11.5 23.83 12.17 24.5 13 24.5 S 14.5 23.83 14.5 23 C 14.5 23.83 15.17 24.5 16 24.5 S 17.5 23.83 17.5 23 C 17.5 23.83 18.17 24.5 19 24.5 C 19.83 24.5 20.5 23.83 20.5 23 L 20.5 21 C 20.5 20.17 19.83 19.5 19 19.5 Z M 29 24.5 C 28.17 24.5 27.5 23.83 27.5 23 L 27.5 21 C 27.5 20.17 28.17 19.5 29 19.5 S 30.5 20.17 30.5 21 L 30.5 23 C 30.5 23.83 29.83 24.5 29 24.5 Z',
        rowD: 'M 19 26.5 C 18.17 26.5 17.5 27.17 17.5 28 C 17.5 27.17 16.83 26.5 16 26.5 S 14.5 27.17 14.5 28 C 14.5 27.17 13.83 26.5 13 26.5 S 11.5 27.17 11.5 28 C 11.5 27.17 10.83 26.5 10 26.5 S 8.5 27.17 8.5 28 C 8.5 27.17 7.83 26.5 7 26.5 S 5.5 27.17 5.5 28 L 5.5 30 C 5.5 30.83 6.17 31.5 7 31.5 S 8.5 30.83 8.5 30 C 8.5 30.83 9.17 31.5 10 31.5 S 11.5 30.83 11.5 30 C 11.5 30.83 12.17 31.5 13 31.5 S 14.5 30.83 14.5 30 C 14.5 30.83 15.17 31.5 16 31.5 S 17.5 30.83 17.5 30 C 17.5 30.83 18.17 31.5 19 31.5 C 19.83 31.5 20.5 30.83 20.5 30 L 20.5 28 C 20.5 27.17 19.83 26.5 19 26.5 Z M 29 31.5 C 28.17 31.5 27.5 30.83 27.5 30 L 27.5 28 C 27.5 27.17 28.17 26.5 29 26.5 S 30.5 27.17 30.5 28 L 30.5 30 C 30.5 30.83 29.83 31.5 29 31.5 Z'
    },
    crayon: {
        body: 'M 35.7 7.48 L 28.52 0.3 C 28.13 -0.1 27.48 -0.1 27.09 0.3 L 3.4 23.99 C 3 24.39 3 25.03 3.4 25.43 C 4.12 26.15 0.25 33.39 0 33.92 L 2.07 36 C 2.6 35.74 9.85 31.89 10.57 32.6 C 10.97 33 11.61 33 12.01 32.6 L 35.7 8.91 C 36.1 8.52 36.1 7.87 35.7 7.48 Z',
        wrapper: 'M 26.89 9.35 C 25.37 7.83 20.9 9.83 16.92 13.81 C 12.94 17.8 10.94 22.26 12.46 23.78 C 13.98 25.3 18.44 23.3 22.43 19.32 C 26.41 15.34 28.41 10.87 26.89 9.35 Z',
        bands: 'M 23.53 3.85 L 24.97 2.41 L 33.59 11.03 L 32.15 12.47 Z M 5.58 21.8 L 7.01 20.37 L 15.63 28.99 L 14.19 30.42 Z'
    },
    notebook: {
        back: 'M 36 26 C 36 28.21 34.21 30 32 30 L 8 30 C 5.79 30 4 28.21 4 26 L 4 6.31 C 4 4.1 9.79 0 12 0 L 30.63 0 C 33.72 0 36 2.31 36 5.38 L 36 26 Z',
        sheets: 'M 34 30 C 34 32.21 32.21 34 30 34 L 10 34 C 7.79 34 6 32.21 6 30 L 6 6 C 6 1.88 5.98 2 11 2 L 30 2 C 32.21 2 34 3.79 34 6 L 34 30 Z M 32 31 C 32 32.66 30.66 34 29 34 L 7 34 C 5.34 34 4 32.66 4 31 L 4 7 C 4 5.34 5.34 4 7 4 L 29 4 C 30.66 4 32 5.34 32 7 L 32 31 Z',
        front: 'M 32 32 C 32 34.21 30.21 36 28 36 L 9 36 C 6.79 36 5 34.21 5 32 L 5 10 C 5 7.79 6.79 6 9 6 L 28 6 C 30.21 6 32 7.79 32 10 L 32 32 Z',
        face: 'M 30 32 C 30 34.21 28.21 36 26 36 L 9 36 C 6.79 36 5 34.21 5 32 L 5 12 C 5 9.79 6.79 8 9 8 L 26.34 8 C 28.54 8 30 9.46 30 11.67 L 30 32 Z',
        spine: 'M 9 6 C 7.31 6 7.27 4.08 8 3.25 C 8.83 2.31 10.13 2 12.44 2 L 14 2 L 14 0 L 11.28 0 C 7.31 0 4 2.5 4 5.38 L 4 32 C 4 34.21 5.79 36 8 36 L 10 36 L 10 6 L 9 6 Z',
        holes: 'M 8.54 32.98 C 8.54 33.68 7.88 34.25 7.05 34.25 C 6.23 34.25 5.56 33.68 5.56 32.98 C 5.56 32.28 6.23 31.71 7.05 31.71 C 7.88 31.71 8.54 32.28 8.54 32.98 Z M 8.54 24.98 C 8.54 25.68 7.88 26.25 7.05 26.25 C 6.23 26.25 5.56 25.68 5.56 24.98 C 5.56 24.28 6.23 23.71 7.05 23.71 C 7.88 23.71 8.54 24.28 8.54 24.98 Z M 8.54 16.98 C 8.54 17.68 7.88 18.25 7.05 18.25 C 6.23 18.25 5.56 17.68 5.56 16.98 C 5.56 16.28 6.23 15.71 7.05 15.71 C 7.88 15.71 8.54 16.28 8.54 16.98 Z M 8.54 8.98 C 8.54 9.68 7.88 10.25 7.05 10.25 C 6.23 10.25 5.56 9.68 5.56 8.98 C 5.56 8.28 6.23 7.71 7.05 7.71 C 7.88 7.71 8.54 8.28 8.54 8.98 Z',
        loops: 'M 6.89 32.27 C 6.41 32.33 6.1 32.65 5.88 33 C 5.57 33.49 4.87 34 4 34 C 2.9 34 2 33.33 2 32.5 S 2.9 31 4 31 L 4 29 C 1.83 29.03 0.08 30.58 0.08 32.5 C 0.08 34.43 1.86 36 4.04 36 C 5.9 36 7.39 34.96 7.94 33.43 C 8.22 32.67 7.47 32.21 6.89 32.27 Z M 6.89 24.27 C 6.41 24.33 6.1 24.65 5.88 25 C 5.57 25.49 4.87 26 4 26 C 2.9 26 2 25.33 2 24.5 S 2.9 23 4 23 L 4 21 C 1.83 21.03 0.08 22.58 0.08 24.5 C 0.08 26.43 1.86 28 4.04 28 C 5.9 28 7.39 26.96 7.94 25.43 C 8.22 24.67 7.47 24.21 6.89 24.27 Z M 6.89 16.27 C 6.41 16.33 6.1 16.65 5.88 17 C 5.57 17.49 4.87 18 4 18 C 2.9 18 2 17.33 2 16.5 S 2.9 15 4 15 L 4 13 C 1.83 13.03 0.08 14.58 0.08 16.5 C 0.08 18.43 1.86 20 4.04 20 C 5.9 20 7.39 18.95 7.94 17.43 C 8.22 16.67 7.47 16.21 6.89 16.27 Z M 6.89 8.27 C 6.41 8.33 6.1 8.65 5.88 9 C 5.57 9.49 4.87 10 4 10 C 2.9 10 2 9.33 2 8.5 S 2.9 7 4 7 L 4 5 C 1.83 5.02 0.08 6.58 0.08 8.5 C 0.08 10.43 1.86 12 4.04 12 C 5.9 12 7.39 10.96 7.94 9.43 C 8.22 8.67 7.47 8.21 6.89 8.27 Z'
    },
    schoolBell: {
        outline: 'M 7.5 0 C 8.33 0 9 0.67 9 1.5 L 9 2.03 C 10.97 2.28 12.5 3.96 12.5 6 L 12.5 9 L 14 10 L 14 12 L 1 12 L 1 10 L 2.5 9 L 2.5 6 C 2.5 3.96 4.03 2.28 6 2.03 L 6 1.5 C 6 0.67 6.67 0 7.5 0 Z',
        clapper: 'M 7.5 15 C 8.83 15 9.91 13.97 9.99 12.66 L 10 12.5 L 5 12.5 C 5 13.88 6.12 15 7.5 15 Z'
    },
    paintPalette: {
        board: 'M 18 3.14 C 8.06 3.14 0 10.05 0 18.57 C 0 19.64 0.13 20.68 0.37 21.68 C 2.15 24.74 3.38 22.81 9 20 C 14.73 17.14 9 24 7 28 C 6.39 29.23 6.72 30.27 7.56 31.12 C 10.51 32.93 14.1 34 18 34 C 27.94 34 36 27.09 36 18.57 C 36 10.05 27.94 3.14 18 3.14 Z M 20.85 27.59 C 20.45 28.94 18.39 29.51 16.24 28.88 C 14.08 28.25 12.66 26.65 13.05 25.3 C 13.45 23.95 15.51 23.38 17.67 24.01 C 19.82 24.64 21.24 26.24 20.85 27.59 Z',
        green: 'M 7 11 A 3 3 0 1 0 13 11 A 3 3 0 1 0 7 11 Z',
        blue: 'M 17 9 A 3 3 0 1 0 23 9 A 3 3 0 1 0 17 9 Z',
        red: 'M 26 15 A 3 3 0 1 0 32 15 A 3 3 0 1 0 26 15 Z',
        yellow: 'M 25 24 A 3 3 0 1 0 31 24 A 3 3 0 1 0 25 24 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const abacus = art([0, 0, 36, 36], 2.3);
const crayon = art([0, -0.1, 36.1, 36], 2.2);
const notebook = art([0.08, 0, 36, 36], 2.3);
const bell = art([1, 0, 14, 15], 4.6);
const palette = art([0, 3.14, 36, 34], 2.6);

/** A pencil standing on its end at the origin, `long` long, its point up */
function pencil(long) {
    return {
        shaft: box(7, long, BODY, { cy: -long / 2 }),
        point: poly([[-3.5, -long], [3.5, -long], [0, -long - 9]], BODY),
        lead: poly([[-1.2, -long - 5.5], [1.2, -long - 5.5], [0, -long - 9]], SOLID)
    };
}

export default notation({
    key: 'education',
    short: 'Education',
    title: 'Education and school',
    industries: ['education', 'training', 'publishing'],
    workTypes: ['lesson materials', 'course pages', 'school newsletters'],
    uses: ['illustrate school, study or learning', 'draw classroom clip art for a lesson or course'],
    shapes: [
        symbol('graduationCap', 'Graduation cap', 'Show a graduation, a degree or a course completed', [92, 56], {
            outline: path('M -24 -4 L -24 14 Q 0 26 24 14 L 24 -4 Z', BODY),
            board: poly([[0, -26], [44, -10], [0, 6], [-44, -10]], BODY),
            tassel: group(0, 0, {
                cord: path('M 0 -10 L 34 -4 L 34 12', paint.line(1.5)),
                end: poly([[31, 10], [37, 10], [39, 20], [29, 20]], BODY),
                button: dot(3, SOLID, { cy: -10 })
            })
        }, { layers: { board: 1, tassel: 3 } }),
        symbol('diploma', 'Diploma', 'Show a diploma, a certificate or an award', [100, 64], {
            outline: box(76, 52, BODY),
            rolls: group(0, 0, { left: box(9, 60, BODY, { cx: -42, radius: 4.5 }), right: box(9, 60, BODY, { cx: 42, radius: 4.5 }) }),
            lines: path('M -26 4 L 26 4 M -18 12 L 18 12', ink),
            seal: group(22, 18, {
                ribbons: path('M -4 2 L -8 14 L -3 11 L 0 15 L 0 4 Z M 4 2 L 8 14 L 3 11 L 0 15 L 0 4 Z', BODY),
                disc: dot(7, BODY)
            })
        }, { layers: { rolls: 1, lines: 2, seal: 3 }, texts: { name: text('the name on the diploma', [[-28, -20], [28, -2]]) } }),
        symbol('chalkboard', 'Chalkboard', 'Show a classroom board, a lesson or a lecture', [96, 72], {
            outline: box(92, 62, BODY, { cy: -4, radius: 3 }),
            board: box(82, 52, paint.sunken(), { cy: -4, radius: 1 }),
            tray: box(64, 5, BODY, { cy: 29.5, radius: 1.5 }),
            chalk: group(0, 0, { stick: box(10, 3, SOLID, { cx: -18, cy: 25.5, radius: 1 }), eraser: box(16, 6, BODY, { cx: 18, cy: 24, radius: 1.5 }) })
        }, { layers: { board: 2, tray: 1, chalk: 3 }, texts: { board: text('the words on the board', [[-36, -26], [36, 18]]) } }),
        symbol('openBook', 'Open book', 'Show reading, a textbook or a story', [100, 60], {
            outline: path('M -48 -18 L -48 26 C -32 21 -14 21 0 29 C 14 21 32 21 48 26 L 48 -18 Z', BODY),
            leftPage: path('M 0 -18 C -14 -27 -30 -27 -44 -22 L -44 21 C -30 16 -14 16 0 24 Z', BODY),
            rightPage: path('M 0 -18 C 14 -27 30 -27 44 -22 L 44 21 C 30 16 14 16 0 24 Z', BODY),
            spine: path('M 0 -18 L 0 24', ink)
        }, { layers: { leftPage: 2, rightPage: 2, spine: 3 }, texts: { leftPage: text('the left page', [[-38, -16], [-6, 12]]), rightPage: text('the right page', [[6, -16], [38, 12]]) } }),
        symbol('backpack', 'Backpack', 'Show a school bag, packing or going to school', [64, 84], {
            handle: path('M -10 -28 L -10 -36 Q -10 -40 -6 -40 L 6 -40 Q 10 -40 10 -36 L 10 -28', paint.line(3)),
            outline: box(52, 68, BODY, { cy: 6, radius: 14 }),
            flap: path('M -26 -8 Q -26 -28 -12 -28 L 12 -28 Q 26 -28 26 -8 Q 0 0 -26 -8 Z', BODY),
            pocket: group(0, 0, { pouch: box(34, 22, BODY, { cy: 24, radius: 6 }), zip: path('M -12 18 L 12 18', paint.line(1.5)), pull: box(4, 6, SOLID, { cx: 12, cy: 21, radius: 1 }) })
        }, { layers: { handle: 1, flap: 2, pocket: 3 } }),
        symbol('rulerSetSquare', 'Ruler and set square', 'Show geometry, measuring or technical drawing', [88, 72], {
            outline: group(0, 0, {
                outer: path('M -36 20 L -36 -34 L 18 20 Z', BODY),
                inner: path('M -28 12 L -28 -14 L -2 12 Z', { ...BODY, fill: '{color.surface.raised}' })
            }),
            ruler: box(84, 14, BODY, { cy: 27, radius: 1.5 }),
            ticks: path(Array.from({ length: 13 }, (_, index) => {
                const x = -36 + index * 6;
                return `M ${x} 20 L ${x} ${index % 2 === 0 ? 27 : 24}`;
            }).join(' '), paint.line(1.2))
        }, { layers: { ruler: 2, ticks: 3 } }),
        symbol('globeStand', 'Globe', 'Show geography, the world or world studies', [68, 88], {
            outline: dot(25, BODY, { cy: -10 }),
            grid: group(0, -10, {
                meridian: oval(20, 50, { ...ink, fill: 'transparent' }),
                axis: path('M 0 -25 L 0 25', ink),
                parallels: path('M -21.5 -12.5 L 21.5 -12.5 M -25 0 L 25 0 M -21.5 12.5 L 21.5 12.5', ink)
            }, 23),
            mount: group(0, 0, {
                arc: path('M 0 -41 A 31 31 0 0 0 0 21', paint.line(3)),
                stem: box(5, 16, BODY, { cy: 28 }),
                base: path('M -20 42 L -14 34 L 14 34 L 20 42 Z', BODY)
            })
        }, { layers: { grid: 3, mount: 2 } }),
        symbol('schoolBus', 'School bus', 'Show a school bus, a school trip or transport', [104, 64], {
            outline: path('M -50 18 L -50 -22 Q -50 -26 -46 -26 L 28 -26 Q 34 -26 34 -20 L 34 -6 L 46 -3 Q 52 -1.5 52 4 L 52 18 Z', BODY),
            windows: group(0, 0, Object.fromEntries([-44, -30, -16, -2].map((x, index) => [`w${String.fromCharCode(97 + index)}`, box(11, 12, BODY, { cx: x + 5.5, cy: -14, radius: 1.5 })]).concat([['door', box(10, 30, BODY, { cx: 21, cy: 2, radius: 1 })]]))),
            stripes: path('M -50 2 L 15 2 M -50 7 L 15 7 M 27 2 L 52 2', ink),
            wheels: group(0, 0, { rear: dot(9, BODY, { cx: -30, cy: 20 }), front: dot(9, BODY, { cx: 38, cy: 20 }), rearHub: dot(3, SOLID, { cx: -30, cy: 20 }), frontHub: dot(3, SOLID, { cx: 38, cy: 20 }) })
        }, { layers: { windows: 2, stripes: 3, wheels: 1 } }),
        symbol('appleOnBooks', 'Apple on books', 'Show a teacher, a class or a school day', [72, 84], {
            outline: group(0, 0, {
                bottom: box(64, 13, BODY, { cy: 34, radius: 2 }),
                middle: box(56, 11, BODY, { cx: 3, cy: 22, radius: 2 }),
                top: box(60, 11, BODY, { cx: -2, cy: 11, radius: 2 })
            }),
            pages: path('M 26 30 L 30 30 M 26 34 L 30 34 M 26 38 L 30 38 M -22 19 L -24 19 M -22 22 L -24 22 M -22 25 L -24 25 M 22 8 L 26 8 M 22 11 L 26 11 M 22 14 L 26 14', ink),
            apple: path('M 0 -26 C -8 -32 -22 -28 -20 -14 C -18 -4 -8 4 0 1 C 8 4 18 -4 20 -14 C 22 -28 8 -32 0 -26 Z', BODY),
            leaf: group(0, 0, { stem: path('M 0 -26 Q 0 -34 4 -38', paint.line(2)), blade: path('M 3 -32 C 6 -42 16 -42 18 -38 C 14 -32 8 -30 3 -32 Z', BODY) })
        }, { layers: { pages: 1, apple: 2, leaf: 3 } }),
        symbol('pencilCup', 'Pencil cup', 'Show stationery, art class or drawing supplies', [60, 92], {
            pencils: group(0, 8, {
                left: group(-10, 0, pencil(40), -16),
                middle: group(0, 0, pencil(46)),
                right: group(10, 0, pencil(36), 18)
            }),
            outline: path('M -22 4 L 22 4 L 18 42 Q 18 44 16 44 L -16 44 Q -18 44 -18 42 Z', BODY),
            rim: path('M -22 4 L 22 4 L 21.5 10 L -21.5 10 Z', BODY)
        }, { layers: { pencils: 2, rim: 3 } }),
        symbol('abacus', 'Abacus', 'Show counting, early maths or arithmetic', [83, 83], {
            outline: group(0, 0, { frame: abacus(src.abacus.frame), base: abacus(src.abacus.base) }),
            rods: abacus(src.abacus.rods),
            beads: group(0, 0, { a: abacus(src.abacus.rowA), b: abacus(src.abacus.rowB), c: abacus(src.abacus.rowC), d: abacus(src.abacus.rowD) })
        }, { layers: { rods: 2, beads: 3 } }),
        symbol('crayon', 'Crayon', 'Show colouring, drawing or a children\'s art class', [80, 80], {
            outline: crayon(src.crayon.body),
            wrapper: crayon(src.crayon.wrapper),
            bands: crayon(src.crayon.bands)
        }, { layers: { wrapper: 2, bands: 3 } }),
        symbol('spiralNotebook', 'Spiral notebook', 'Show notes, homework or a study log', [82, 83], {
            pages: group(0, 0, { back: notebook(src.notebook.back), sheets: notebook(src.notebook.sheets) }),
            outline: group(0, 0, { front: notebook(src.notebook.front), face: notebook(src.notebook.face), spine: notebook(src.notebook.spine) }),
            rings: group(0, 0, { holes: notebook(src.notebook.holes, SOLID), loops: notebook(src.notebook.loops) })
        }, { layers: { pages: 2, rings: 3 } }),
        symbol('schoolBell', 'School bell', 'Show the school bell, a break or the start of a lesson', [60, 69], {
            clapper: bell(src.schoolBell.clapper),
            outline: bell(src.schoolBell.outline),
            band: bell('M 2.5 7.4 L 12.5 7.4 L 12.5 8.6 L 2.5 8.6 Z')
        }, { layers: { clapper: 2, band: 3 } }),
        symbol('paintPalette', 'Paint palette', 'Show painting, art class or choosing colours', [94, 80], {
            outline: palette(src.paintPalette.board),
            paints: group(0, 0, { green: palette(src.paintPalette.green), blue: palette(src.paintPalette.blue), red: palette(src.paintPalette.red), yellow: palette(src.paintPalette.yellow) })
        }, { layers: { paints: 3 } })
    ]
});
