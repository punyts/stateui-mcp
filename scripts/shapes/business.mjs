// Business shapes: flat clip art of money, payments, contracts and growth for slides, reports and finance pages. Each is
// a body with its parts (a safe's door and dial, a tag's string) in the tone layers a duotone or tritone theme colours apart.
import { box, dot, group, mark, notation, oval, paint, path, poly, regular, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const SOLID = paint.solid();

// The shopping cart, calculator, banknote stack and currency exchange are traced from Pinhead
// (https://github.com/waysidemapping/pinhead), its icons dedicated to the public domain under CC0 1.0
// (https://creativecommons.org/publicdomain/zero/1.0/): shopping cart, calculator, three stacked banknotes and dollar swap
// to euro; and the money with wings from Twemoji (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and
// other contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): money with wings (1f4b8).
// Changed: split into parts drawn in this kit's colours with outlines; the cart's slats and the notes under the stack are
// added, and the money's inner shading is left out. Each is path data in the source's box (Pinhead's 15 × 15, Twemoji's
// 36 × 36), made absolute and split at its moves.
const src = {
    shoppingCart: {
        outline: 'M 1.75 1.5 L 1.98 1.5 C 2.38 1.51 3.31 1.58 3.75 2 C 4.28 2.52 4.5 2.92 4.5 4 L 13.8 4 L 12.41 8.81 L 12.39 8.84 C 12.16 9.49 11.55 9.97 10.81 9.99 C 10.81 10 10.8 10 10.8 10 L 4.3 10 L 4.3 10.23 C 4.31 10.31 4.33 10.52 4.45 10.78 L 4.5 10.9 C 4.7 11.3 4.8 11.5 5.6 11.5 L 12.1 11.5 C 13.1 11.5 13.1 13 12.1 13 L 5.7 13 C 4.5 13 3.6 12.3 3.3 11.6 C 3 10.9 3 10.3 3 10.3 L 3 4 C 3 3.48 2.77 3 2.3 3 L 1.75 3 C 1.34 3 1 2.66 1 2.25 C 1 1.84 1.34 1.5 1.75 1.5 Z',
        wheels: 'M 5.8 13 C 6.4 13 6.8 13.4 6.8 14 C 6.8 14.6 6.4 15 5.8 15 C 5.2 15 4.8 14.6 4.8 14 C 4.8 13.4 5.2 13 5.8 13 Z M 10.8 13 C 11.4 13 11.8 13.4 11.8 14 C 11.8 14.6 11.4 15 10.8 15 C 10.2 15 9.8 14.6 9.8 14 C 9.8 13.4 10.2 13 10.8 13 Z'
    },
    calculator: {
        outline: 'M 3 0 C 2.25 0 1.5 0.75 1.5 1.5 L 1.5 13.5 C 1.5 14.25 2.25 15 3 15 L 12 15 C 12.75 15 13.5 14.25 13.5 13.5 L 13.5 1.5 C 13.5 0.75 12.75 0 12 0 Z',
        screen: 'M 3.5 1.5 L 11.5 1.5 C 11.75 1.5 12 1.75 12 2 L 12 4 C 12 4.25 11.75 4.5 11.5 4.5 L 3.5 4.5 C 3.17 4.5 3 4.25 3 4 L 3 2 C 3 1.75 3.25 1.5 3.5 1.5 Z',
        keys: 'M 5.25 6.5 L 5.25 7.25 C 5.25 8 3 8 3 7.25 L 3 6.5 C 3 5.75 5.25 5.75 5.25 6.5 Z M 8.63 6.5 L 8.63 7.25 C 8.63 8 6.38 8 6.38 7.25 L 6.38 6.5 C 6.38 5.75 8.63 5.75 8.63 6.5 Z M 12.01 6.5 L 12.01 7.25 C 12.01 8 9.76 8 9.76 7.25 L 9.76 6.5 C 9.76 5.75 12.01 5.75 12.01 6.5 Z M 5.26 9.5 L 5.26 10.25 C 5.26 11 3.01 11 3.01 10.25 L 3.01 9.5 C 3.01 8.75 5.26 8.75 5.26 9.5 Z M 8.64 9.5 L 8.64 10.25 C 8.64 11 6.39 11 6.39 10.25 L 6.39 9.5 C 6.39 8.75 8.64 8.75 8.64 9.5 Z M 12.02 9.5 L 12.02 13.25 C 12.02 14 9.77 14 9.77 13.25 L 9.77 9.5 C 9.77 8.75 12.02 8.75 12.02 9.5 Z M 5.27 12.5 L 5.27 13.25 C 5.27 14 3.02 14 3.02 13.25 L 3.02 12.5 C 3.02 11.75 5.27 11.75 5.27 12.5 Z M 8.65 12.5 L 8.65 13.25 C 8.65 14 6.4 14 6.4 13.25 L 6.4 12.5 C 6.4 11.75 8.65 11.75 8.65 12.5 Z'
    },
    banknoteStack: {
        note: 'M 15 2 L 15 11 L 0 11 L 0 2 L 15 2 Z',
        panel: 'M 12 3.5 L 12 4 C 12 4.55 12.45 5 13 5 L 13.5 5 L 13.5 8 L 13 8 C 12.49 8 12.06 8.39 12.01 8.88 L 12 9 L 12 9.5 L 3 9.5 L 3 9 C 3 8.49 2.61 8.06 2.12 8.01 L 2 8 L 1.5 8 L 1.5 5 L 2 5 C 2.51 5 2.94 4.61 2.99 4.12 L 3 4 L 3 3.5 L 12 3.5 Z',
        seal: 'M 7.5 4.5 C 6.4 4.5 5.5 5.4 5.5 6.5 C 5.5 7.6 6.4 8.5 7.5 8.5 C 8.6 8.5 9.5 7.6 9.5 6.5 C 9.5 5.4 8.6 4.5 7.5 4.5 Z'
    },
    currencyExchange: {
        dollar: 'M 3 0 L 3 1 L 2 1 C 1 1 0 2 0 3 S 1 5 2 5 L 3 5 L 3 7 L 2 7 C 1 7 1 6 1 6 L 0 6 C 0 7 1 8 2 8 L 3 8 L 3 9 L 4 9 L 4 8 L 5 8 C 6 8 7 7 7 6 S 6 4 5 4 L 4 4 L 4 2 L 5 2 C 6 2 6 3 6 3 L 7 3 C 7 2 6 1 5 1 L 4 1 L 4 0 Z M 2 2 L 3 2 L 3 4 L 2 4 C 1.5 4 1 3.5 1 3 S 1.5 2 2 2 Z M 4 5 L 5 5 C 5.5 5 6 5.5 6 6 S 5.5 7 5 7 L 4 7 Z',
        euro: 'M 9.2 8.99 L 8.25 8.99 L 7.75 9.99 L 9.02 9.99 C 8.99 10.34 8.99 10.66 9.02 10.99 L 8.25 10.99 L 7.75 11.99 L 9.2 11.99 C 10.03 15.08 13.09 15.95 14.92 13.75 L 14.38 12.79 C 13.15 14.78 11.01 14.18 10.25 11.99 L 13 11.99 L 13.5 10.99 L 10.03 10.99 C 9.99 10.64 10 10.32 10.03 9.99 L 13.75 9.99 L 14.25 8.99 L 10.25 8.99 C 11.01 6.8 13.17 6.2 14.4 8.22 L 14.91 7.22 C 13.09 5.04 10.03 5.9 9.2 8.99 Z',
        arrows: 'M 11 1 L 8 2.5 L 11 4 L 11 3 C 12.04 3.07 12.32 4.15 12 5 L 13 5 C 13.3 3.8 12.78 2.07 11 2 Z M 2.01 10 C 1.71 11.2 2.23 12.93 4.01 13 L 4.01 14 L 7.01 12.5 L 4.01 11 L 4.01 12 C 2.97 11.93 2.69 10.85 3.01 10 Z'
    },
    moneyWithWings: {
        back: 'M 35.6 16.28 C 33.02 12.52 27.68 18.05 17.94 19.18 C 14.33 19.6 11.08 22.61 6.89 22.32 C 5.17 22.2 2.78 17.26 0.98 18.05 C 0.06 18.45 -0.37 19.81 0.58 20.83 L 11.13 33.41 S 11.67 34.03 13.47 33.6 C 13.92 33.73 20.61 31.05 24.48 25.68 C 25.4 24.4 26.51 23.33 27.65 22.44 C 31.36 19.69 35.39 18.74 35.39 18.74 C 35.91 18.31 36.03 17.86 36 17.46 C 36.04 16.81 35.6 16.28 35.6 16.28 Z',
        face: 'M 11.48 10.27 C 7.69 15.52 1.07 18.01 1.07 18.01 C -0.17 19.06 0.88 20.29 0.88 20.29 L 11.31 32.65 S 11.84 33.27 13.59 32.84 C 13.59 32.84 20.22 30.36 24 25.11 C 27.9 19.7 34.93 17.99 34.93 17.99 C 36.17 16.94 35.12 15.71 35.12 15.71 L 24.69 3.35 S 24.16 2.73 22.4 3.16 C 22.4 3.16 15.37 4.86 11.48 10.27 Z',
        disc: 'M 16.5 14 A 5.5 5.5 0 1 0 27.5 14 A 5.5 5.5 0 1 0 16.5 14 Z',
        sign: 'M 14.48 22.56 C 12.92 20.71 9.63 23.7 8.69 22.59 C 8.23 22.05 8.52 21.35 9.12 20.85 C 10.13 20 10.85 20.49 11.31 20.11 C 11.63 19.84 11.61 19.5 11.42 19.27 C 10.98 18.75 9.84 19.02 8.95 19.53 L 8.52 19.02 C 8.25 18.71 7.77 18.67 7.46 18.93 C 7.14 19.2 7.1 19.68 7.37 20 L 7.81 20.53 C 7.14 21.42 6.91 22.62 7.71 23.56 C 9.2 25.33 12.54 22.39 13.59 23.63 C 13.95 24.07 13.85 24.89 13.09 25.54 C 11.94 26.51 10.9 26.05 10.43 26.45 C 10.2 26.64 10.16 27 10.4 27.29 C 10.79 27.75 12.02 27.65 13.21 26.91 C 13.21 26.91 13.21 26.92 13.21 26.92 L 13.7 27.49 C 13.97 27.81 14.44 27.85 14.76 27.58 C 15.08 27.31 15.12 26.84 14.85 26.52 L 14.36 25.94 C 14.36 25.94 14.35 25.93 14.35 25.93 C 15.14 24.95 15.41 23.66 14.48 22.56 Z',
        wingR: 'M 32.46 32.59 C 32.47 32.58 32.48 32.57 32.48 32.57 C 32.55 32.5 32.61 32.42 32.67 32.35 C 32.71 32.29 32.75 32.24 32.79 32.19 C 32.83 32.14 32.86 32.09 32.89 32.04 C 34.31 29.85 33.38 26.14 30.57 23.33 C 27.76 20.52 24.05 19.59 21.86 21.01 C 21.81 21.04 21.76 21.07 21.71 21.11 C 21.65 21.15 21.6 21.19 21.55 21.23 C 21.48 21.3 21.4 21.35 21.33 21.42 C 21.32 21.42 21.32 21.43 21.31 21.44 C 21.3 21.45 21.29 21.46 21.27 21.47 L 21.28 21.48 C 20.28 22.54 20.27 24.18 21.27 25.19 C 22.28 26.2 23.92 26.18 24.99 25.18 L 25 25.2 C 24.98 25.22 24.95 25.23 24.93 25.25 C 23.88 26.31 23.85 28 24.88 29.02 C 25.9 30.05 27.59 30.02 28.65 28.97 C 28.67 28.95 28.68 28.92 28.7 28.9 L 28.71 28.91 C 27.71 29.98 27.7 31.62 28.71 32.63 C 29.72 33.63 31.36 33.62 32.42 32.62 L 32.43 32.63 C 32.44 32.61 32.44 32.6 32.46 32.59 Z',
        feathersR: 'M 21.28 25.23 C 22.18 26.14 23.6 26.21 24.65 25.49 C 25.09 24.74 25.21 24.03 25.21 23.81 C 23.01 25.45 21.04 23.82 20.59 22.84 C 20.41 23.68 20.63 24.59 21.28 25.23 Z M 28.58 29.07 C 28.87 28.65 29.11 28.25 29.21 27.97 C 27.81 29.26 25.12 28.32 24.31 26.28 C 23.95 27.23 24.13 28.32 24.88 29.07 C 25.88 30.07 27.51 30.06 28.58 29.07 Z M 32.43 32.67 L 32.46 32.63 C 32.47 32.62 32.48 32.62 32.49 32.61 C 32.56 32.54 32.61 32.46 32.67 32.39 C 32.71 32.34 32.76 32.29 32.8 32.23 C 32.83 32.18 32.86 32.13 32.89 32.08 C 32.96 31.98 32.99 31.86 33.05 31.76 C 30.52 32.89 28.63 30.97 28.1 30.01 C 27.81 30.93 28 31.96 28.71 32.67 C 29.72 33.68 31.36 33.66 32.42 32.66 L 32.43 32.67 Z',
        wingL: 'M 13.96 12.5 L 13.98 12.48 C 14.05 12.41 14.11 12.33 14.17 12.26 C 14.21 12.2 14.25 12.15 14.29 12.1 C 14.33 12.05 14.36 12 14.39 11.95 C 15.81 9.76 14.88 6.05 12.07 3.24 C 9.26 0.43 5.55 -0.5 3.36 0.92 C 3.31 0.95 3.26 0.98 3.21 1.02 C 3.15 1.06 3.1 1.1 3.05 1.14 C 2.98 1.2 2.9 1.26 2.83 1.32 C 2.82 1.33 2.82 1.34 2.81 1.35 C 2.8 1.36 2.79 1.37 2.77 1.38 L 2.78 1.39 C 1.78 2.45 1.77 4.09 2.77 5.1 C 3.78 6.11 5.42 6.09 6.49 5.09 L 6.5 5.11 C 6.48 5.12 6.45 5.14 6.43 5.16 C 5.37 6.22 5.35 7.91 6.38 8.93 C 7.4 9.96 9.09 9.93 10.15 8.88 C 10.17 8.86 10.18 8.83 10.2 8.81 L 10.21 8.82 C 9.21 9.88 9.2 11.53 10.21 12.53 C 11.22 13.54 12.86 13.53 13.92 12.53 L 13.93 12.53 C 13.94 12.52 13.95 12.51 13.96 12.5 Z',
        feathersL: 'M 2.77 5.1 C 3.68 6.01 5.09 6.08 6.14 5.36 C 6.58 4.61 6.71 3.9 6.71 3.67 C 4.5 5.32 2.53 3.68 2.09 2.7 C 1.91 3.55 2.13 4.45 2.77 5.1 Z M 10.07 8.94 C 10.37 8.52 10.6 8.12 10.71 7.84 C 9.3 9.13 6.62 8.19 5.8 6.14 C 5.45 7.09 5.63 8.19 6.37 8.93 C 7.38 9.94 9.01 9.93 10.07 8.94 Z M 13.93 12.53 C 13.94 12.52 13.95 12.51 13.96 12.5 L 13.98 12.48 C 14.05 12.41 14.11 12.33 14.16 12.26 C 14.21 12.2 14.25 12.16 14.29 12.1 C 14.33 12.05 14.36 12 14.39 11.95 C 14.45 11.85 14.49 11.73 14.54 11.63 C 12.01 12.76 10.13 10.84 9.6 9.88 C 9.3 10.8 9.5 11.83 10.21 12.54 C 11.22 13.54 12.86 13.53 13.92 12.53 L 13.93 12.54 Z',
        frame: 'M 12.87 31.93 C 11.99 31.93 11.67 31.6 11.63 31.55 L 2.22 20.57 C 2.2 20.55 1.72 20 1.78 19.31 C 1.81 18.89 2.03 18.51 2.43 18.19 L 2.49 18.15 C 2.55 18.13 8.65 15.62 12.07 11.09 L 12.27 11.24 L 12.07 11.09 C 15.69 6.29 21.93 4.24 21.99 4.22 C 23.74 3.81 24.31 4.39 24.37 4.46 L 33.66 15.5 C 33.67 15.52 34.15 16.07 34.09 16.76 C 34.06 17.18 33.84 17.56 33.44 17.88 L 33.34 17.93 C 33.28 17.94 27.22 19.45 23.7 24.11 C 20.2 28.75 14.09 31.75 14.03 31.78 C 13.57 31.89 13.19 31.93 12.87 31.93 Z M 12 31.22 C 12 31.22 12.45 31.64 13.87 31.31 C 13.87 31.3 19.88 28.35 23.3 23.81 C 26.74 19.25 32.53 17.62 33.17 17.45 C 33.43 17.23 33.57 16.99 33.59 16.73 C 33.63 16.25 33.28 15.83 33.28 15.83 L 23.99 4.78 C 23.99 4.78 23.54 4.37 22.13 4.7 C 22.09 4.71 15.99 6.72 12.47 11.39 C 9.11 15.85 3.23 18.39 2.71 18.6 C 2.45 18.83 2.3 19.08 2.28 19.35 C 2.24 19.82 2.59 20.24 2.59 20.24 L 12 31.22 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const cart = art([1, 1.5, 13.8, 15], 5);
const calculator = art([1.5, 0, 13.5, 15], 4.8);
const notes = art([0, 2, 15, 13.6], 6);
const exchange = art([0, 0, 14.92, 15.95], 4.8);
const flying = art([-0.37, -0.5, 36.17, 34.03], 2.5);

/** One coin of a side-on stack, its top face at `y`, `thick` deep, centred across on `cx` */
function coin(cx, y, rx = 16, ry = 5, thick = 6) {
    const l = cx - rx;
    const r = cx + rx;
    return path(`M ${l} ${y} L ${l} ${y + thick} A ${rx} ${ry} 0 0 0 ${r} ${y + thick} L ${r} ${y} A ${rx} ${ry} 0 0 0 ${l} ${y} Z`, BODY);
}

/** A side-on stack of `count` coins standing on `base`, centred across on `cx`, and its top face */
function coinStackAt(cx, base, count, thick = 6) {
    const children = Object.fromEntries(Array.from({ length: count }, (_, index) => [`c${String.fromCharCode(97 + index)}`, coin(cx, base - thick * (index + 1), 16, 5, thick)]));
    children.top = oval(32, 10, BODY, { cx, cy: base - thick * count });
    return group(0, 0, children);
}

/** A rosette seal of radius r with ten points, centred on [cx, cy] */
function rosette(r, cx, cy) {
    return Array.from({ length: 20 }, (_, index) => {
        const angle = (index * 18 - 90) * (Math.PI / 180);
        const radius = index % 2 === 0 ? r : r * 0.8;
        return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    });
}

export default notation({
    key: 'business',
    short: 'Business',
    title: 'Business and finance',
    industries: ['finance', 'retail', 'professional services'],
    workTypes: ['reports', 'pitch decks', 'invoicing'],
    uses: ['illustrate money, payments or a business deal', 'draw finance clip art for a slide or report'],
    shapes: [
        symbol('moneyBag', 'Money bag', 'Show savings, a fund or a budget', [64, 68], {
            outline: path('M -8 -22 C -30 -8 -32 12 -28 24 C -24 34 24 34 28 24 C 32 12 30 -8 8 -22 Z', BODY),
            neck: path('M -8 -22 L -16 -32 Q -8 -28 0 -33 Q 8 -28 16 -32 L 8 -22 Z', BODY),
            tie: box(22, 5, BODY, { cy: -22, radius: 2 }),
            sign: mark('$', 0, 8, { size: 22, weight: 700 })
        }, { layers: { neck: 1, tie: 2, sign: 3 } }),
        symbol('safe', 'Safe', 'Show a safe for secure savings or assets', [72, 72], {
            outline: box(68, 62, BODY, { cy: -3, radius: 4 }),
            door: group(0, 0, {
                panel: box(54, 48, BODY, { cy: -3, radius: 2 }),
                hinges: path('M -27 -18 L -31 -18 M -27 12 L -31 12', paint.line(3)),
                handle: path('M 16 -11 L 16 5', paint.line(3))
            }),
            dial: group(-4, -3, {
                wheel: dot(11, BODY),
                hub: dot(3, SOLID),
                ticks: path(regular(8, 11).map(([x, y]) => `M ${(x * 0.7).toFixed(2)} ${(y * 0.7).toFixed(2)} L ${x.toFixed(2)} ${y.toFixed(2)}`).join(' '), ink)
            }),
            feet: group(0, 0, { left: box(10, 6, SOLID, { cx: -24, cy: 31 }), right: box(10, 6, SOLID, { cx: 24, cy: 31 }) })
        }, { layers: { dial: 3, feet: 1 } }),
        symbol('receipt', 'Receipt', 'Show a receipt for a sale or an expense', [56, 84], {
            outline: path('M -26 -40 L 26 -40 L 26 40 L 21.67 35 L 17.33 40 L 13 35 L 8.67 40 L 4.33 35 L 0 40 L -4.33 35 L -8.67 40 L -13 35 L -17.33 40 L -21.67 35 L -26 40 Z', BODY),
            items: path('M -18 -30 L 6 -30 M 12 -30 L 18 -30 M -18 -22 L 2 -22 M 12 -22 L 18 -22 M -18 -14 L 8 -14 M 12 -14 L 18 -14 M -18 -6 L 0 -6 M 12 -6 L 18 -6', ink),
            rule: path('M -18 4 L 18 4', { ...paint.line(1.5), dash: [3, 2] })
        }, { layers: { rule: 3 }, texts: { total: text('the total', [[-18, 8], [18, 24]]) } }),
        symbol('invoice', 'Invoice', 'Show an invoice or a bill to pay', [68, 88], {
            outline: path('M -32 -42 L 20 -42 L 32 -30 L 32 42 L -32 42 Z', BODY),
            fold: path('M 20 -42 L 20 -30 L 32 -30 Z', BODY),
            rows: path('M -24 -12 L 24 -12 M -24 -4 L 24 -4 M -24 4 L 24 4 M -24 12 L 24 12 M 8 -12 L 8 12', ink),
            totalBar: path('M 0 20 L 26 20', paint.line(2.5))
        }, { layers: { fold: 1, totalBar: 3 }, texts: { title: text('the invoice title', [[-26, -36], [14, -22]]), total: text('the total', [[0, 23], [26, 36]]) } }),
        symbol('paymentCard', 'Payment card', 'Show a payment card for paying by card', [96, 60], {
            outline: box(92, 58, BODY, { radius: 6 }),
            chip: group(-28, -8, { pad: box(16, 12, BODY, { radius: 2 }), contacts: path('M -8 0 L 8 0 M -2 -6 L -2 6 M 2 -6 L 2 6', ink) }),
            number: group(0, 0, Object.fromEntries(Array.from({ length: 16 }, (_, index) => [`d${String.fromCharCode(97 + index)}`, dot(1.6, SOLID, { cx: -38 + index * 4.5 + Math.floor(index / 4) * 5, cy: 6 })]))),
            waves: path('M 30 -18 A 6 6 0 0 1 30 -8 M 34 -21 A 10 10 0 0 1 34 -5 M 38 -24 A 14 14 0 0 1 38 -2', ink)
        }, { layers: { chip: 3, number: 2, waves: 3 }, texts: { name: text('the cardholder name', [[-38, 12], [18, 24]]) } }),
        symbol('wallet', 'Wallet', 'Show a wallet for personal money or spending', [84, 64], {
            cards: group(0, 0, { back: box(46, 20, BODY, { cx: -8, cy: -20, radius: 3 }), front: box(46, 20, BODY, { cx: 2, cy: -16, radius: 3 }) }),
            outline: box(80, 50, BODY, { cy: 6, radius: 6 }),
            flap: group(0, 0, { tab: path('M 40 -6 L 20 -6 Q 14 -6 14 0 L 14 12 Q 14 18 20 18 L 40 18', BODY), snap: dot(3, SOLID, { cx: 23, cy: 6 }) }),
            seam: path('M -34 -13 L 10 -13', { ...paint.line(1), dash: [2, 2] })
        }, { layers: { cards: 2, flap: 2, seam: 3 } }),
        symbol('cashRegister', 'Cash register', 'Show a cash register at a till or checkout', [92, 76], {
            outline: group(0, 0, {
                body: poly([[-40, 22], [40, 22], [34, -14], [-34, -14]], BODY),
                drawer: box(88, 14, BODY, { cy: 30, radius: 2 })
            }),
            display: group(0, 0, { post: box(8, 8, BODY, { cx: 20, cy: -18 }), screen: box(36, 16, BODY, { cx: 20, cy: -30, radius: 2 }) }),
            keys: group(0, 0, Object.fromEntries([-6, 2, 10].flatMap((y, row) => [-26, -17, -8, 1, 10].map((x, col) => [`k${row}${String.fromCharCode(97 + col)}`, box(6, 5, BODY, { cx: x - row * 1.2, cy: y, radius: 1 })])))),
            handle: path('M -10 30 L 10 30', paint.line(3))
        }, { layers: { display: 2, keys: 3, handle: 1 }, texts: { amount: text('the amount', [[4, -36], [36, -24]]) } }),
        symbol('growthArrow', 'Growth arrow', 'Show growth, profit or a rising trend', [88, 72], {
            outline: group(0, 0, {
                a: box(12, 14, BODY, { cx: -28, cy: 23 }),
                b: box(12, 24, BODY, { cx: -10, cy: 18 }),
                c: box(12, 34, BODY, { cx: 8, cy: 13 }),
                d: box(12, 46, BODY, { cx: 26, cy: 7 })
            }),
            baseline: path('M -42 30 L 42 30', paint.line(2)),
            arrow: group(0, 0, {
                shaft: path('M -40 6 L -18 -8 L -4 -2 L 26 -26', paint.line(3.5)),
                head: poly([[38, -35], [21, -32], [31, -21]], { ...BODY, fill: '{color.text.base}' })
            })
        }, { layers: { baseline: 1, arrow: 3 } }),
        symbol('scalesOfJustice', 'Scales of justice', 'Show law, fairness or a balanced decision', [100, 68], {
            outline: group(0, 0, {
                post: box(5, 54, BODY, { cy: 1 }),
                base: poly([[-18, 34], [18, 34], [12, 27], [-12, 27]], BODY),
                beam: box(76, 4, BODY, { cy: -24, radius: 2 })
            }),
            hangers: path('M -34 -24 L -48 6 M -34 -24 L -20 6 M 34 -24 L 20 6 M 34 -24 L 48 6', ink),
            pans: path('M -48 6 L -20 6 A 14 7 0 0 1 -48 6 Z M 20 6 L 48 6 A 14 7 0 0 1 20 6 Z', BODY),
            pivot: dot(4, BODY, { cy: -30 })
        }, { layers: { pans: 2, pivot: 3 } }),
        symbol('signedContract', 'Signed contract', 'Show a signed contract or agreement', [64, 88], {
            outline: box(60, 84, BODY, { radius: 2 }),
            clauses: path('M -22 -24 L 22 -24 M -22 -16 L 22 -16 M -22 -8 L 22 -8 M -22 0 L 10 0', ink),
            signature: group(0, 0, {
                line: path('M -24 26 L 4 26', ink),
                scrawl: path('M -22 22 C -18 10 -14 26 -10 16 C -8 10 -6 24 -2 18 C 0 15 2 20 4 18', paint.line(1.5))
            }),
            seal: group(0, 0, {
                ribbons: path('M 14 24 L 10 38 L 16 34 L 19 40 L 20 25 Z M 24 25 L 25 40 L 28 34 L 34 38 L 30 24 Z', BODY),
                rosette: poly(rosette(11, 22, 18), BODY),
                core: dot(5, BODY, { cx: 22, cy: 18 })
            })
        }, { layers: { signature: 2, seal: 3 }, texts: { title: text('the contract title', [[-22, -38], [22, -29]]) } }),
        symbol('coinPile', 'Coin stacks', 'Show cash savings, earnings or a payout', [84, 60], {
            outline: coinStackAt(-20, 24, 7),
            smallStack: coinStackAt(8, 24, 4),
            faceCoin: group(26, 10, { rim: dot(15, BODY), inner: dot(11.5, { ...ink, fill: 'transparent' }), sign: mark('$', 0, 0.5, { size: 14, weight: 700 }) })
        }, { layers: { smallStack: 1, faceCoin: 2 } }),
        symbol('priceTag', 'Price tag', 'Show a price, a discount or a sale item', [88, 64], {
            outline: path('M -42 4 L -24 -16 L 38 -16 Q 42 -16 42 -12 L 42 20 Q 42 24 38 24 L -24 24 L -42 4 Z', BODY),
            hole: dot(3.5, BODY, { cx: -26, cy: 4 }),
            string: path('M -26 4 C -36 -2 -44 -14 -36 -28', paint.line(1.5))
        }, { layers: { string: 2, hole: 3 }, texts: { price: text('the price', [[-14, -8], [36, 16]]) } }),
        symbol('shoppingCart', 'Shopping cart', 'Show a shopping cart for buying, a basket or checkout', [64, 68], {
            outline: cart(src.shoppingCart.outline),
            slats: cart('M 6 4.8 L 6 9.2 M 8.5 4.8 L 8.5 9.2 M 11 4.8 L 11 9.2 M 3.8 6.8 L 12.8 6.8', ink),
            wheels: cart(src.shoppingCart.wheels)
        }, { layers: { slats: 3, wheels: 2 } }),
        symbol('calculator', 'Calculator', 'Show a calculator for sums, costs or accounting', [58, 72], {
            outline: calculator(src.calculator.outline),
            screen: calculator(src.calculator.screen),
            keys: calculator(src.calculator.keys)
        }, { layers: { screen: 2, keys: 3 } }),
        symbol('banknoteStack', 'Banknote stack', 'Show a stack of banknotes for cash, pay or a budget', [90, 70], {
            below: notes('M 0.4 11 L 14.6 11 L 14.6 12.3 L 0.4 12.3 Z M 0.8 12.3 L 14.2 12.3 L 14.2 13.6 L 0.8 13.6 Z'),
            outline: notes(src.banknoteStack.note),
            panel: notes(src.banknoteStack.panel),
            seal: notes(src.banknoteStack.seal)
        }, { layers: { below: 2, panel: 2, seal: 3 } }),
        symbol('currencyExchange', 'Currency exchange', 'Show changing one currency into another', [72, 77], {
            outline: exchange(src.currencyExchange.dollar),
            euro: exchange(src.currencyExchange.euro),
            arrows: exchange(src.currencyExchange.arrows)
        }, { layers: { euro: 2, arrows: 3 } }),
        symbol('moneyWithWings', 'Money with wings', 'Show spending, money going out or a cost', [91, 86], {
            outline: group(0, 0, { back: flying(src.moneyWithWings.back), face: flying(src.moneyWithWings.face), frame: flying(src.moneyWithWings.frame) }),
            seal: group(0, 0, { disc: flying(src.moneyWithWings.disc), sign: flying(src.moneyWithWings.sign) }),
            wings: group(0, 0, {
                left: flying(src.moneyWithWings.wingL),
                right: flying(src.moneyWithWings.wingR),
                feathers: flying(src.moneyWithWings.feathersL + ' ' + src.moneyWithWings.feathersR)
            })
        }, { layers: { seal: 2, wings: 3 } })
    ]
});
