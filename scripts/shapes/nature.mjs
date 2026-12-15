// Weather and nature: the sky, plants and landscape as flat clip art for slides, posters and infographics. Each is two to
// four parts a duotone or tritone scheme colours apart: a cloud and its rain, a crown and its trunk and fruit.
import { box, dot, group, notation, paint, path, poly, regular, symbol } from './kit.mjs';
import { centre } from './trace.mjs';

// The maple leaf and tulip are traced from Pinhead (https://github.com/waysidemapping/pinhead), its icons dedicated to
// the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): maple leaf and tulip; and the
// tornado, seedling and four-leaf clover from Twemoji (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc
// and other contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): tornado (1f32a), seedling
// (1f331) and four leaf clover (1f340). Changed: split into parts drawn in this kit's colours with outlines; the tulip
// is cut into its bloom and its stem and leaves; the leaves' veins, the tulip's petal lines and the seedling's soil are
// added. Each is path data in the source's box (Pinhead's 15 × 15, Twemoji's 36 × 36), made absolute and split at its
// moves.
const src = {
    mapleLeaf: 'M 1.45 15 L 4.55 10.98 L 6.91 14.94 L 8 13 L 12.65 14 L 12.27 12.94 C 12.21 12.79 12.28 12.63 12.42 12.56 L 15 11.25 L 12.76 9.8 C 12.64 9.72 12.59 9.56 12.64 9.42 L 13.13 8.23 L 10.5 8 L 15 4.82 L 12.86 4.29 L 14.46 0.54 L 10.71 2.14 L 10.18 0 L 7 4.5 L 6.78 1.87 L 5.58 2.35 C 5.44 2.4 5.29 2.35 5.2 2.23 L 3.75 0 L 2.44 2.57 C 2.36 2.71 2.2 2.78 2.05 2.72 L 0.99 2.34 L 2 7 L 0 8.05 L 4.02 10.45 L 0.08 13.63 C 0.12 13.97 0.26 14.26 0.5 14.5 C 0.74 14.74 1.06 14.91 1.45 15 Z',
    tulip: {
        bloom: 'M 4.5 7 C 3.67 7 3 6.33 3 5.5 L 3 2.5 C 3 2.22 3.22 2 3.5 2 C 3.66 2 3.81 2.07 3.9 2.2 L 5.43 4.2 L 7.08 1.2 C 7.23 0.97 7.54 0.9 7.77 1.05 C 7.83 1.09 7.88 1.14 7.92 1.2 L 9.57 4.2 L 11.1 2.2 C 11.27 1.98 11.58 1.93 11.8 2.1 C 11.93 2.19 12 2.34 12 2.5 L 12 5.5 C 12 6.33 11.33 7 10.5 7 Z',
        leaves: 'M 13 8 C 13 11.31 10.81 14 7.5 14 S 2 11.31 2 8 C 4.26 8.02 6.27 9.47 7 11.61 L 7 7 L 8 7 L 8 11.61 C 8.73 9.47 10.74 8.02 13 8 Z'
    },
    tornado: {
        funnel: 'M 12.13 32.67 S 15.71 26.88 14.79 21.58 C 14.08 17.48 11.41 16.65 8.75 13 C 5.63 8.71 5.31 5.54 6.25 4 C 7.38 2.17 11.58 0 21 0 C 27.04 0 29.79 1.62 30.71 3.42 C 31.83 5.63 31.17 13 28.5 18.08 C 24.11 26.45 19.25 32.04 14.75 34 C 11.2 35.55 12.13 32.67 12.13 32.67 Z',
        swirls: 'M 17.14 8 C 22.02 7.74 25.87 6.42 26.71 4.73 C 27 4.15 26.96 3.52 26.61 3 C 25.67 1.61 22.38 1.31 16.83 1.94 C 15.15 2.13 12.98 2.45 13.04 3 C 13.1 3.55 15.46 3.31 17.02 3.2 C 17.71 3.15 18.35 3.12 18.96 3.1 C 22.74 2.96 24.73 3.35 24.79 4 C 24.86 4.72 21.6 5.76 17.03 6 C 8.07 6.49 6.43 4.99 6.15 4.52 C 6.11 4.46 6.09 4.4 6.08 4.34 C 5.8 4.97 5.71 5.79 5.85 6.8 C 7.43 7.66 10.04 8.1 13.78 8.1 C 14.82 8.1 15.93 8.06 17.14 8 Z M 22.13 14.69 C 22.66 14.54 24.54 13.79 24.42 13.25 C 24.28 12.58 21.76 13.29 21.22 13.39 C 12.41 15.09 8.92 12.71 7.85 11.67 C 8.12 12.1 8.42 12.54 8.75 13 C 9.41 13.91 10.08 14.64 10.71 15.3 C 11.94 15.62 13.44 15.83 15.28 15.83 C 17.21 15.83 19.25 15.5 22.13 14.69 Z M 30.38 5.23 C 29.42 6.73 26.88 9.17 16.08 10.2 C 15.47 10.26 13.34 10.36 13.39 10.97 C 13.46 11.91 16.17 11.64 16.19 11.64 C 23.94 11.18 28.78 9.9 31.21 7.37 C 31.26 5.91 31.15 4.66 30.88 3.84 C 30.83 4.24 30.7 4.72 30.37 5.23 Z M 14.79 21.58 C 14.84 21.85 14.87 22.13 14.89 22.4 C 15.86 22.74 17.13 22.97 18.83 22.97 C 19.63 22.97 20.52 22.92 21.52 22.81 C 22.33 22.72 23.53 22.25 23.47 21.7 C 23.41 21.15 21.87 21.35 21.31 21.36 C 16.61 21.43 14.89 20.41 14.27 19.76 C 14.49 20.29 14.67 20.89 14.79 21.58 Z M 20.64 17.08 C 20.09 17.13 18.47 17.22 18.42 17.81 C 18.35 18.7 20.67 18.59 20.69 18.59 C 24.75 18.43 27.54 17.3 29.4 16.11 C 29.84 14.98 30.2 13.79 30.48 12.6 C 29.65 13.77 27.07 16.51 20.64 17.08 Z M 18.88 29.16 C 18.84 28.77 18.38 28.7 17.17 28.61 C 15.97 28.51 15.46 28 15.02 27.53 C 14.76 27.26 14.63 26.92 14.55 26.62 C 14.35 27.48 14.1 28.3 13.83 29.04 C 14.62 29.71 15.66 30.03 17.06 30.09 C 17.59 30.12 18.94 29.97 18.88 29.16 Z M 25.93 22.58 C 24.95 23.49 22.88 24.78 18.89 25.06 C 18.35 25.1 17.06 25.15 17.03 25.7 C 17 26.26 18.21 26.6 18.76 26.62 C 19.1 26.64 19.42 26.65 19.74 26.65 C 21.22 26.65 22.46 26.45 23.51 26.15 C 24.32 25.05 25.13 23.86 25.93 22.58 Z',
        dust: 'M 28.64 36 C 28.65 35.92 28.67 35.84 28.67 35.75 C 28.67 34.77 28.01 33.96 27.12 33.69 C 26.91 31.73 25.28 30.21 23.27 30.21 C 21.87 30.21 20.64 30.96 19.96 32.07 C 19.51 31.79 18.98 31.62 18.42 31.62 C 17.31 31.62 16.36 32.24 15.87 33.15 C 15.35 32.6 14.61 32.25 13.79 32.25 C 13.5 32.25 13.23 32.3 12.97 32.38 C 12.63 32.13 12.23 31.95 11.8 31.88 C 11.21 30.34 9.72 29.25 7.98 29.25 C 5.99 29.25 4.34 30.66 3.96 32.53 C 3.85 32.52 3.75 32.5 3.65 32.5 C 2.28 32.5 1.17 33.61 1.17 34.98 C 1.17 35.34 1.25 35.69 1.39 36 L 28.64 36 Z'
    },
    seedling: 'M 22.91 14.4 C 21.83 15.12 20.86 15.96 20.03 16.82 C 19.9 12.58 18.88 7.09 13.26 4.4 C 12.15 -1.66 -0.83 1.42 0.33 2.01 C 2.64 3.18 3.87 6.15 5.36 7.72 C 8.02 10.51 10.97 10.69 12.43 8.5 C 15.9 10.75 16.13 15.03 16.02 19.6 C 16.01 20.1 16 20.57 16 21 L 16 35 C 16 36.1 20 36.1 20 35 L 20 23.51 C 20.54 22.56 22.12 20.01 24.43 18.22 C 26.02 19.61 28.57 19.16 30.89 16.72 C 32.38 15.15 33.19 12.18 35.5 11.01 C 36.72 10.39 22.7 7.01 22.91 14.4 Z',
    fourLeafClover: 'M 32.55 18.85 C 30.46 17 25.87 15.59 22.37 15.01 C 25.87 14.44 30.46 13.02 32.55 11.17 C 34.57 9.4 35.51 8.23 34.69 6.45 C 34.13 5.23 31.84 5.12 30.53 3.96 C 29.21 2.8 29.08 0.78 27.7 0.28 C 25.69 -0.44 24.36 0.4 22.35 2.17 C 20.26 4.02 18.65 8.07 18 11.15 C 17.35 8.07 15.74 4.02 13.65 2.17 C 11.63 0.4 10.31 -0.44 8.3 0.28 C 6.91 0.78 6.79 2.8 5.47 3.96 S 1.87 5.23 1.31 6.45 C 0.49 8.23 1.44 9.4 3.45 11.17 C 5.54 13.02 10.14 14.44 13.63 15.01 C 10.14 15.59 5.54 17.01 3.45 18.85 C 1.44 20.63 0.49 21.8 1.31 23.57 C 1.87 24.79 4.16 24.91 5.48 26.06 C 6.79 27.22 6.92 29.24 8.3 29.74 C 10.31 30.47 11.64 29.62 13.65 27.85 C 15.3 26.39 16.65 23.56 17.46 20.92 C 17.2 25.45 17.99 31.51 21.32 35.18 C 22.66 36.66 23.72 35.73 24.14 35.37 C 24.55 35 25.74 33.95 24.32 32.54 C 20.41 28.66 19.06 24.63 18.7 21.4 C 19.52 23.9 20.8 26.48 22.35 27.85 C 24.37 29.62 25.69 30.46 27.7 29.74 C 29.09 29.24 29.22 27.22 30.53 26.06 C 31.84 24.9 34.13 24.79 34.69 23.57 C 35.51 21.79 34.56 20.62 32.55 18.85 Z'
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = { ...paint.surface(), strokeWidth: 1.5 }) => path(centre(d, scale, box), look);

const maple = art([0, 0, 15, 15], 4.6);
const tulip = art([2, 0.9, 13, 14], 5.6);
const tornado = art([1.17, 0, 31.83, 36], 2.4);
const seedling = art([0, 0, 36, 36], 2.2);
const clover = art([0.5, 0, 35.5, 36], 2.1);

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const round = (value) => Math.round(value * 2) / 2;

/** A cloud about 76 wide whose flat bottom is at y = 12, moved by [dx, dy] */
const cloud = (dx = 0, dy = 0) => {
    const p = (x, y) => `${round(x + dx)} ${round(y + dy)}`;
    return `M ${p(-24, 12)} C ${p(-40, 12)} ${p(-40, -8)} ${p(-24, -6)} C ${p(-22, -22)} ${p(-2, -26)} ${p(4, -14)} C ${p(10, -24)} ${p(30, -20)} ${p(27, -4)} C ${p(40, -4)} ${p(40, 12)} ${p(26, 12)} Z`;
};

/** A raindrop pointing up whose round bottom is centred on [x, y] */
const drop = (x, y) => `M ${x} ${y - 9} C ${x + 5} ${y - 3} ${x + 5} ${y + 4} ${x} ${y + 4} C ${x - 5} ${y + 4} ${x - 5} ${y - 3} ${x} ${y - 9} Z`;

/** A small six-armed snow star of radius r at [x, y] */
const flake = (x, y, r) => regular(3, r, 0).map(([dx, dy]) => `M ${round(x - dx)} ${round(y - dy)} L ${round(x + dx)} ${round(y + dy)}`).join(' ');

/** A four-pointed sparkle of radius r at [x, y] */
const sparkle = (x, y, r) => `M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`;

/** A rainbow band between radii r and R about [0, cy] */
const band = (R, r, cy) => `M ${-R} ${cy} A ${R} ${R} 0 0 1 ${R} ${cy} L ${r} ${cy} A ${r} ${r} 0 0 0 ${-r} ${cy} Z`;

/** A wavy band 96 wide and 10 thick, four crests along its top at y */
function wave(y) {
    const top = [-48, -24, 0, 24].map((x) => `C ${x + 6} ${y - 8} ${x + 18} ${y - 8} ${x + 24} ${y}`).join(' ');
    const bottom = [48, 24, 0, -24].map((x) => `C ${x - 6} ${y + 2} ${x - 18} ${y + 2} ${x - 24} ${y + 10}`).join(' ');
    return `M -48 ${y} ${top} L 48 ${y + 10} ${bottom} Z`;
}

/** A scalloped round outline: n bumps on a circle of radius r about [cx, cy] */
function scallop(n, r, cx = 0, cy = 0) {
    const points = regular(n, r, 180 / n).map(([x, y]) => [round(cx + x), round(cy + y)]);
    const bump = round(Math.PI * r / n * 0.62);
    return `M ${points[0].join(' ')} ${points.map((_, index) => `A ${bump} ${bump} 0 0 1 ${points[(index + 1) % n].join(' ')}`).join(' ')} Z`;
}

/** A frond from [x, y] out to [x + dx, y + dy], arching `lift` above the line */
function frond(x, y, dx, dy, lift) {
    const mx = x + dx / 2;
    const my = y + dy / 2 - lift;
    return `M ${x} ${y} Q ${round(mx)} ${round(my - 5)} ${x + dx} ${y + dy} Q ${round(mx)} ${round(my + 4)} ${x} ${y} Z`;
}

export default notation({
    key: 'nature',
    short: 'Nature',
    title: 'Weather and nature',
    industries: ['all'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['add weather or nature clip art to a slide', 'illustrate the sky, plants or landscape simply'],
    shapes: [
        symbol('sun', 'Sun', 'Draw a shining sun for good weather', [72, 72], {
            rays: path(regular(8, 1).map(([x, y]) => `M ${round(x * 25)} ${round(y * 25)} L ${round(x * 35)} ${round(y * 35)}`).join(' '), paint.line(3)),
            outline: dot(18, BODY)
        }),
        symbol('partlyCloudy', 'Sun and cloud', 'Draw a sun behind a cloud for mixed weather', [84, 72], {
            rays: path(regular(8, 1).map(([x, y]) => `M ${round(12 + x * 21)} ${round(-6 + y * 21)} L ${round(12 + x * 29)} ${round(-6 + y * 29)}`).join(' '), paint.line(2.5)),
            sun: dot(16, BODY, { cx: 12, cy: -6 }),
            outline: path(cloud(-6, 18), BODY)
        }, { layers: { rays: 3 } }),
        symbol('rainCloud', 'Rain cloud', 'Draw a cloud with rain', [80, 68], {
            outline: path(cloud(0, -14), BODY),
            drops: path(`${drop(-16, 24)} ${drop(0, 30)} ${drop(16, 24)}`, BODY)
        }),
        symbol('snowCloud', 'Snow cloud', 'Draw a cloud with falling snow', [80, 64], {
            outline: path(cloud(0, -14), BODY),
            flakes: path(`${flake(-16, 18, 6)} ${flake(0, 26, 6)} ${flake(16, 18, 6)}`, ink)
        }),
        symbol('stormCloud', 'Storm cloud', 'Draw a storm cloud with lightning', [80, 72], {
            drops: path(`${drop(-20, 22)} ${drop(20, 22)}`, BODY),
            outline: path(cloud(0, -18), BODY),
            bolt: poly([[4, -8], [-8, 14], [0, 14], [-4, 34], [10, 8], [2, 8], [8, -8]], BODY)
        }, { layers: { bolt: 3 } }),
        symbol('rainbow', 'Rainbow', 'Draw a rainbow for hope or variety', [96, 56], {
            outline: path(band(44, 35, 20), BODY),
            middle: path(band(35, 26, 20), BODY),
            inner: path(band(26, 17, 20), BODY),
            clouds: group(0, 0, {
                left: path('M -46 28 C -54 28 -54 18 -46 18 C -44 12 -34 12 -32 18 C -26 18 -26 28 -32 28 Z', BODY),
                right: path('M 32 28 C 26 28 26 18 32 18 C 34 12 44 12 46 18 C 54 18 54 28 46 28 Z', BODY)
            })
        }, { layers: { inner: 3, clouds: 1 } }),
        symbol('snowflake', 'Snowflake', 'Draw a snowflake for winter or cold', [72, 72], {
            outline: path(regular(6, 34).map(([x, y]) => `M 0 0 L ${round(x)} ${round(y)}`).join(' '), paint.line(2.5)),
            branches: path(regular(6, 1).map(([x, y]) => {
                const side = (turn) => {
                    const angle = Math.atan2(y, x) + turn;
                    return `${round(x * 15 + Math.cos(angle) * 10)} ${round(y * 15 + Math.sin(angle) * 10)}`;
                };
                return `M ${side(0.8)} L ${round(x * 15)} ${round(y * 15)} L ${side(-0.8)}`;
            }).join(' '), paint.line(2)),
            centre: poly(regular(6, 6), BODY)
        }, { layers: { centre: 3 } }),
        symbol('tree', 'Tree', 'Draw a leafy tree for growth or nature', [68, 84], {
            trunk: path('M -6 42 L -5 12 L -14 2 L -10 0 L -3 7 L -3 -6 L 3 -6 L 3 4 L 10 -4 L 13 -1 L 5 10 L 6 42 Z', BODY),
            outline: path(scallop(9, 26, 0, -14), BODY),
            fruit: group(0, 0, {
                fa: dot(3.5, BODY, { cx: -12, cy: -20 }),
                fb: dot(3.5, BODY, { cx: 10, cy: -26 }),
                fc: dot(3.5, BODY, { cx: 12, cy: -6 }),
                fd: dot(3.5, BODY, { cx: -6, cy: -2 })
            })
        }, { layers: { fruit: 3 } }),
        symbol('pineTree', 'Pine tree', 'Draw a pine tree for a forest or winter', [60, 88], {
            trunk: box(10, 14, BODY, { cy: 37 }),
            outline: group(0, 0, {
                low: poly([[0, -6], [28, 30], [-28, 30]], BODY),
                mid: poly([[0, -24], [22, 8], [-22, 8]], BODY),
                top: poly([[0, -44], [16, -14], [-16, -14]], BODY)
            })
        }),
        symbol('palmTree', 'Palm tree', 'Draw a palm tree for a beach or holiday', [80, 84], {
            trunk: group(0, 0, {
                stem: path('M -2 -24 C 4 -4 6 18 2 42 L 12 42 C 16 18 12 -6 4 -24 Z', BODY),
                rings: path('M 0 -12 L 8 -14 M 3 2 L 11 0 M 4 16 L 13 15 M 4 30 L 13 30', ink)
            }),
            outline: path([
                frond(1, -26, -38, 8, 14),
                frond(1, -26, -30, 22, 2),
                frond(1, -26, 38, 8, 14),
                frond(1, -26, 30, 22, 2),
                frond(1, -26, -6, -16, 2),
                frond(1, -26, 12, -14, 2)
            ].join(' '), BODY),
            coconuts: group(0, 0, { ca: dot(4, BODY, { cx: -3, cy: -21 }), cb: dot(4, BODY, { cx: 5, cy: -20 }) })
        }, { layers: { coconuts: 3 } }),
        symbol('flower', 'Flower', 'Draw a flower for spring or care', [60, 88], {
            stem: group(0, 0, {
                stalk: path('M 0 -10 C 0 10 -2 26 0 44', paint.line(2.5)),
                leaf: path('M 0 30 C 4 18 16 14 22 16 C 18 26 8 30 0 30 Z', BODY)
            }),
            outline: group(0, -18, Object.fromEntries(regular(6, 1).map(([x, y], index) => [
                `p${'abcdef'[index]}`,
                group(round(x * 14), round(y * 14), { petal: { component: 'ellipse', cx: 0, cy: 0, rx: 8, ry: 12, ...BODY } }, index * 60)
            ]))),
            centre: dot(8, BODY, { cy: -18 })
        }, { layers: { centre: 3 } }),
        symbol('leaf', 'Leaf', 'Draw a leaf for ecology or freshness', [68, 72], {
            outline: path('M -24 30 C -34 0 -18 -30 30 -34 C 32 10 6 34 -24 30 Z', BODY),
            veins: path('M -32 38 L -24 30 L 22 -24 M -10 13 L -12 -2 M -10 13 L 6 14 M 4 -3 L 2 -16 M 4 -3 L 18 -2', ink)
        }),
        symbol('mountains', 'Mountains', 'Draw mountains for a journey or a goal', [96, 64], {
            back: poly([[-10, 32], [18, -30], [48, 32]], BODY),
            front: poly([[-48, 32], [-14, -18], [20, 32]], BODY),
            snowcaps: group(0, 0, {
                back: path('M 18 -30 L 27.5 -9 L 22 -13 L 17 -8 L 12 -14 L 8.5 -9 Z', BODY),
                front: path('M -14 -18 L -5 -5 L -9 -8 L -14 -3 L -19 -8 L -23 -5 Z', BODY)
            })
        }, { layers: { back: 1, front: 2, snowcaps: 3 } }),
        symbol('waves', 'Waves', 'Draw sea waves for water or the ocean', [96, 56], {
            outline: path(wave(-16), BODY),
            middle: path(wave(0), BODY),
            low: path(wave(16), BODY)
        }, { layers: { middle: 2, low: 3 } }),
        symbol('island', 'Island', 'Draw a desert island for a holiday or escape', [96, 72], {
            outline: path('M -48 22 C -40 16 -32 16 -24 22 C -16 16 -8 16 0 22 C 8 16 16 16 24 22 C 32 16 40 16 48 22 L 48 34 Q 48 36 46 36 L -46 36 Q -48 36 -48 34 Z', BODY),
            sand: path('M -34 24 C -26 8 26 8 34 24 Z', BODY),
            palm: group(0, 0, {
                stem: path('M 0 14 C 2 0 2 -12 -2 -22 L 2 -22 C 6 -12 6 0 4 14 Z', BODY),
                fronds: path([frond(0, -22, -26, 8, 10), frond(0, -22, 26, 8, 10), frond(0, -22, -18, 18, 0), frond(0, -22, 18, 18, 0), frond(0, -22, 2, -14, 0)].join(' '), BODY)
            })
        }, { layers: { palm: 3 } }),
        symbol('moonStars', 'Moon and stars', 'Draw a crescent moon and stars for night', [76, 68], {
            outline: group(-10, 2, { crescent: path('M 10 -26.2 A 28 28 0 1 0 10 26.2 A 30 30 0 0 1 10 -26.2 Z', BODY) }),
            stars: path(`${sparkle(22, -18, 10)} ${sparkle(28, 14, 7)}`, BODY),
            twinkles: group(0, 0, { ta: dot(2, paint.solid(), { cx: 8, cy: -28 }), tb: dot(2, paint.solid(), { cx: 34, cy: -2 }), tc: dot(2, paint.solid(), { cx: 10, cy: 26 }) })
        }, { layers: { twinkles: 3 } }),
        symbol('cactus', 'Cactus', 'Draw a cactus for a desert or dry land', [64, 88], {
            arms: path('M -8 6 L -18 6 A 6 6 0 0 1 -24 0 L -24 -16 A 5 5 0 0 1 -14 -16 L -14 -4 L -8 -4 Z M 8 -2 L 18 -2 A 6 6 0 0 0 24 -8 L 24 -22 A 5 5 0 0 0 14 -22 L 14 -12 L 8 -12 Z', BODY),
            outline: path('M -9 26 L -9 -32 A 9 9 0 0 1 9 -32 L 9 26 Z', BODY),
            spines: path('M -3 -30 L -3 -26 M 3 -20 L 3 -16 M -3 -8 L -3 -4 M 3 4 L 3 8 M -3 14 L -3 18 M -19 -12 L -19 -8 M 19 -18 L 19 -14', ink),
            pot: group(0, 0, { rim: box(36, 6, BODY, { cy: 27, radius: 1 }), base: poly([[-15, 30], [15, 30], [11, 44], [-11, 44]], BODY) })
        }, { layers: { arms: 1, spines: 3 } }),
        symbol('mushroom', 'Mushroom', 'Draw a mushroom for a forest or autumn', [76, 72], {
            stem: path('M -10 2 C -12 16 -14 28 -12 34 L 12 34 C 14 28 12 16 10 2 Z', BODY),
            outline: path('M -35 2 C -37 -22 -18 -34 0 -34 C 18 -34 37 -22 35 2 C 20 7 -20 7 -35 2 Z', BODY),
            spots: group(0, 0, {
                sa: dot(5, BODY, { cx: -17, cy: -14 }),
                sb: dot(4, BODY, { cx: 6, cy: -25 }),
                sc: dot(4.5, BODY, { cx: 19, cy: -9 }),
                sd: dot(3, BODY, { cx: -2, cy: -10 })
            })
        }, { layers: { spots: 3 } }),
        symbol('sunflower', 'Sunflower', 'Draw a sunflower for summer or a farm', [64, 96], {
            stem: group(0, 0, {
                stalk: path('M 0 0 C 0 16 -2 30 0 48', paint.line(3)),
                leaves: path('M 0 30 C 4 18 18 14 24 16 C 20 26 10 30 0 30 Z M 0 22 C -4 12 -18 8 -24 10 C -20 20 -10 24 0 22 Z', BODY)
            }),
            outline: group(0, -20, Object.fromEntries(regular(12, 1).map(([x, y], index) => [
                `p${'abcdefghijkl'[index]}`,
                group(round(x * 18), round(y * 18), { petal: { component: 'ellipse', cx: 0, cy: 0, rx: 4.5, ry: 9, ...BODY } }, index * 30)
            ]))),
            centre: dot(12, BODY, { cy: -20 }),
            seeds: path('M -6 -26 L 6 -14 M -6 -14 L 6 -26 M 0 -28 L 0 -12 M -8 -20 L 8 -20', paint.line(1))
        }, { layers: { centre: 3, seeds: 2 } }),
        symbol('volcano', 'Volcano', 'Draw a volcano for an eruption or a hazard', [100, 84], {
            smoke: path('M -6 -22 C -18 -22 -20 -34 -10 -36 C -10 -46 6 -48 8 -38 C 18 -42 26 -32 18 -26 C 16 -20 4 -20 -6 -22 Z', BODY),
            outline: poly([[-48, 40], [-12, -14], [12, -14], [48, 40]], BODY),
            lava: path('M -12 -14 L 12 -14 L 14 -11 C 14 -4 18 2 16 8 C 14 12 10 10 10 4 C 10 0 7 -4 4 -4 C 2 4 2 10 0 14 C -2 18 -6 16 -5 10 C -4 4 -5 -2 -8 -4 C -10 2 -14 4 -16 0 C -17 -4 -14 -8 -12 -14 Z', BODY)
        }, { layers: { smoke: 2, lava: 3 } }),
        symbol('desertDunes', 'Desert dunes', 'Draw sand dunes for a desert or heat', [100, 64], {
            sun: dot(9, BODY, { cx: 26, cy: -20 }),
            outline: path('M -50 30 C -34 -10 -12 -14 8 2 C 22 -8 38 -6 50 4 L 50 30 Z', BODY),
            front: path('M -50 30 C -40 10 -20 6 0 18 C 18 8 36 12 50 22 L 50 30 Z', BODY),
            ripples: path('M -34 2 C -28 -4 -20 -6 -14 -4 M 22 4 C 28 0 34 0 40 4', ink)
        }, { layers: { sun: 3, front: 2, ripples: 3 } }),
        symbol('campfire', 'Campfire', 'Draw a campfire for camping or warmth', [80, 84], {
            outline: path('M 0 -40 C 8 -28 24 -20 22 -2 C 22 12 12 20 0 20 C -12 20 -22 12 -22 -2 C -22 -12 -14 -18 -10 -26 C -8 -18 -4 -14 0 -12 C 2 -22 -2 -32 0 -40 Z', BODY),
            core: path('M 0 -8 C 6 -2 12 2 10 10 C 9 16 4 20 0 20 C -4 20 -9 16 -10 10 C -10 4 -6 2 -4 -4 C -2 0 0 0 0 -8 Z', BODY),
            logs: group(0, 28, { a: group(0, 0, { log: box(68, 10, BODY, { radius: 5 }) }, 14), b: group(0, 0, { log: box(68, 10, BODY, { radius: 5 }) }, -14) })
        }, { layers: { core: 3, logs: 2 } }),
        symbol('lightningBolt', 'Lightning', 'Draw lightning striking the ground', [72, 100], {
            outline: poly([[6, -46], [-14, -6], [-2, -6], [-12, 34], [16, -14], [3, -14], [16, -46]], BODY),
            flash: path('M -24 30 L -18 34 M -22 42 L -16 40 M -2 30 L -6 34 M 0 42 L -6 40', paint.line(2)),
            ground: path('M -34 46 L 26 46', paint.line(2.5))
        }, { layers: { flash: 3, ground: 2 } }),
        symbol('fogBank', 'Fog', 'Draw fog or mist for poor visibility', [96, 80], {
            outline: path(cloud(0, -12), BODY),
            fog: path('M -40 12 L 30 12 M -30 24 L 42 24 M -38 36 L 22 36', paint.line(4))
        }),
        symbol('mapleLeaf', 'Maple leaf', 'Draw a maple leaf for autumn or Canada', [70, 70], {
            outline: maple(src.mapleLeaf),
            veins: maple('M 2.6 13.6 L 7.4 8.4 L 13.2 1.8 M 7.4 8.4 L 13.4 10.8 M 7.4 8.4 L 2.2 2.4 M 7.4 8.4 L 10.4 1.6 M 7.4 8.4 L 1.4 7.8', paint.line(1.2))
        }, { layers: { veins: 3 } }),
        symbol('tulip', 'Tulip', 'Draw a tulip for spring, a garden or a gift', [62, 74], {
            leaves: tulip(src.tulip.leaves),
            outline: tulip(src.tulip.bloom),
            petals: tulip('M 5.43 4.2 L 6.2 6.9 M 9.57 4.2 L 8.8 6.9', ink)
        }, { layers: { leaves: 2, petals: 3 } }),
        symbol('tornado', 'Tornado', 'Draw a tornado for a storm, chaos or disruption', [74, 86], {
            dust: tornado(src.tornado.dust),
            outline: tornado(src.tornado.funnel),
            swirls: tornado(src.tornado.swirls)
        }, { layers: { dust: 2, swirls: 3 } }),
        symbol('seedling', 'Seedling', 'Draw a young sprout for growth or a new start', [80, 80], {
            soil: seedling('M 5 36 C 7 30.5 29 30.5 31 36 Z'),
            outline: seedling(src.seedling),
            veins: seedling('M 2.2 2.4 Q 8 4 12.4 6.6 M 33.8 11.4 Q 28 13 23.8 16.4', ink)
        }, { layers: { soil: 2, veins: 3 } }),
        symbol('fourLeafClover', 'Four-leaf clover', 'Draw a four-leaf clover for luck or Saint Patrick\'s Day', [74, 76], {
            outline: clover(src.fourLeafClover),
            veins: clover('M 18 15 L 9.5 5.5 M 18 15 L 26.5 5.5 M 18 15 L 9.5 24.5 M 18 15 L 26.5 24.5', ink),
            centre: clover('M 16.6 15 A 1.4 1.4 0 1 0 19.4 15 A 1.4 1.4 0 1 0 16.6 15 Z')
        }, { layers: { veins: 3, centre: 2 } })
    ]
});
