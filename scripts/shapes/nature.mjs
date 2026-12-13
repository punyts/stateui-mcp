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
        })
    ]
});
