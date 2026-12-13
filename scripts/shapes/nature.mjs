// Weather and nature: the sky, plants and landscape as flat clip art for slides, posters and infographics. Each is two to
// four parts a duotone or tritone scheme colours apart: a cloud and its rain, a crown and its trunk and fruit.
import { box, dot, group, notation, paint, path, poly, regular, symbol } from './kit.mjs';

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
        }, { layers: { twinkles: 3 } })
    ]
});
