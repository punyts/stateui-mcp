// Decorative shapes: the ornaments of an invitation, a certificate or a title slide, such as a frame, a ribbon, a crown or
// a wreath. Each is drawn in two to four parts (a frame and its corners, a shield and its band) so a duotone or tritone
// theme tells the parts apart.
import { box, dot, group, notation, oval, paint, path, poly, shape, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const thin = paint.line(1);
const half = (value) => Math.round(value * 2) / 2;
const LETTERS = 'ABCDEFGHIJKLMNOP';
const RAD = Math.PI / 180;

/** A point at `angle` degrees (0 right, 90 up) on a circle of radius r about [cx, cy] */
const at = (cx, cy, r, angle) => [half(cx + r * Math.cos(angle * RAD)), half(cy - r * Math.sin(angle * RAD))];

/** A star of `count` points between radii `outer` and `inner` about [cx, cy] */
function star(count, outer, inner, cx = 0, cy = 0) {
    return Array.from({ length: count * 2 }, (_, index) => at(cx, cy, index % 2 === 0 ? outer : inner, 90 - (index * 180) / count));
}

/** A four-pointed sparkle of radius r about [cx, cy], its sides curving in */
function sparkle(cx, cy, r) {
    const k = half(r * 0.16);
    return `M ${cx} ${cy - r} Q ${cx + k} ${cy - k} ${cx + r} ${cy} Q ${cx + k} ${cy + k} ${cx} ${cy + r} Q ${cx - k} ${cy + k} ${cx - r} ${cy} Q ${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

/** A heart about [cx, cy], 80 × 72 at scale 1 */
function heart(cx, cy, s) {
    const p = (x, y) => `${half(cx + x * s)} ${half(cy + y * s)}`;
    return `M ${p(0, 34)} C ${p(-26, 16)} ${p(-40, 2)} ${p(-40, -14)} C ${p(-40, -28)} ${p(-28, -38)} ${p(-17, -38)} C ${p(-8, -38)} ${p(-2, -32)} ${p(0, -26)} `
        + `C ${p(2, -32)} ${p(8, -38)} ${p(17, -38)} C ${p(28, -38)} ${p(40, -28)} ${p(40, -14)} C ${p(40, 2)} ${p(26, 16)} ${p(0, 34)} Z`;
}

/** Leaves in pairs along an arc of radius r about the origin, from the bottom up the left side (mirror flips it right), and a tip leaf */
function branch(r, angles, mirror) {
    const flip = mirror ? -1 : 1;
    const leaf = (theta, side, lean) => {
        const sin = Math.sin(theta * RAD);
        const cos = Math.cos(theta * RAD);
        const [tx, ty] = [-cos * flip, -sin];
        const [nx, ny] = [-sin * flip, cos];
        const x = -r * sin * flip + nx * 4.5 * side + tx * 3;
        const y = r * cos + ny * 4.5 * side + ty * 3;
        return group(half(x), half(y), { leaf: oval(14, 6, BODY) }, Math.round(Math.atan2(ty, tx) / RAD - lean * side * flip));
    };
    const pairs = angles.flatMap((theta, index) => [[`outer${LETTERS[index]}`, leaf(theta, 1, 32)], [`inner${LETTERS[index]}`, leaf(theta, -1, 32)]]);
    const end = angles[angles.length - 1] + 12;
    const stem = path(`M ${mirror ? 3 : -3} ${r} A ${r} ${r} 0 0 ${mirror ? 0 : 1} ${half(-r * Math.sin(end * RAD) * flip)} ${half(r * Math.cos(end * RAD))}`, ink);
    return group(0, 0, Object.fromEntries([['stem', stem], ...pairs, ['tip', leaf(angles[angles.length - 1] + 16, 0, 0)]]));
}

/** A pennant of bunting hung at x from the string's curve, from [-62, -18] bowing down to [62, -18] */
function pennant(x) {
    const y = (px) => -18 + 48 * ((px + 62) / 124) * (1 - (px + 62) / 124);
    return poly([[x - 9, half(y(x - 9))], [x + 9, half(y(x + 9))], [x, half(y(x) + 24)]], BODY);
}

/** A ray of a sunburst: a thin wedge from radius r0 to r1 at `angle` degrees, `spread` degrees wide at its base */
const ray = (angle, r0, r1, spread) => poly([at(0, 0, r0, angle - spread), at(0, 0, r1, angle), at(0, 0, r0, angle + spread)], BODY);

/** A strip of confetti w × h at [x, y] turned by `rotate` */
const piece = (x, y, rotate, w = 9, h = 4) => group(x, y, { bit: box(w, h, BODY, { radius: 1 }) }, rotate);

export default notation({
    key: 'decorative',
    short: 'Decorative',
    title: 'Decorative shapes',
    industries: ['all'],
    workTypes: ['invitations', 'certificates', 'presentations'],
    uses: ['decorate a title, a certificate or an invitation', 'add frames, ribbons, crowns and ornaments'],
    shapes: [
        shape('ornateFrame', 'Ornate frame', 'Frame a title or a quote with cut corners', [120, 84], {
            outline: path('M -50 -42 L 50 -42 A 10 10 0 0 0 60 -32 L 60 32 A 10 10 0 0 0 50 42 L -50 42 A 10 10 0 0 0 -60 32 L -60 -32 A 10 10 0 0 0 -50 -42 Z', BODY),
            inner: box(90, 54, thin, { radius: 3 }),
            corners: path('M 46 -42 A 14 14 0 0 0 60 -28 M 60 28 A 14 14 0 0 0 46 42 M -46 42 A 14 14 0 0 0 -60 28 M -60 -28 A 14 14 0 0 0 -46 -42', ink)
        }, { layers: { corners: 3 } }),
        symbol('cornerFlourish', 'Corner flourish', 'Decorate the corner of a page or a card', [80, 80], {
            line: path('M -36 28 L -36 -22 Q -36 -36 -22 -36 L 28 -36 A 6 6 0 1 1 28 -24 A 3 3 0 1 1 28 -30 M -36 28 A 6 6 0 1 0 -24 28 A 3 3 0 1 0 -30 28', ink),
            swirl: group(0, 0, {
                curve: path('M -27 18 C -27 -6 -6 -27 18 -27', ink),
                leafA: group(-5, -13, { leaf: oval(14, 6, BODY) }, 25),
                leafB: group(-13, -5, { leaf: oval(14, 6, BODY) }, 65)
            }),
            dots: group(0, 0, {
                corner: dot(3, paint.solid(), { cx: -27, cy: -27 }),
                top: dot(2, paint.solid(), { cx: 18, cy: -27 }),
                side: dot(2, paint.solid(), { cx: -27, cy: 18 })
            })
        }, { layers: { swirl: 2, dots: 3 }, anchors: { n: [0, -36], w: [-36, 0] } }),
        symbol('divider', 'Divider', 'Separate two sections with an ornament', [130, 24], {
            line: path('M -54 0 L -18 0 M 18 0 L 54 0', ink),
            diamond: group(0, 0, { outer: poly([[0, -10], [12, 0], [0, 10], [-12, 0]], BODY), inner: poly([[0, -4.5], [5.5, 0], [0, 4.5], [-5.5, 0]], paint.solid()) }),
            dots: path('M -60 0 m -2.5 0 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0 M 60 0 m -2.5 0 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0 M -15 0 m -1.5 0 a 1.5 1.5 0 1 0 3 0 a 1.5 1.5 0 1 0 -3 0 M 15 0 m -1.5 0 a 1.5 1.5 0 1 0 3 0 a 1.5 1.5 0 1 0 -3 0', paint.solid())
        }, { label: 'none', layers: { dots: 3 }, anchors: { w: [-62, 0], e: [62, 0] } }),
        shape('foldedRibbon', 'Folded ribbon', 'Draw a curved ribbon with folded ends for a title', [130, 48], {
            ends: group(0, 0, {
                left: poly([[-40, -1], [-64, -1], [-56, 10], [-64, 21], [-40, 21]], BODY),
                right: poly([[40, -1], [64, -1], [56, 10], [64, 21], [40, 21]], BODY)
            }),
            folds: group(0, 0, { left: poly([[-46, 11], [-40, 11], [-40, 21]], BODY), right: poly([[46, 11], [40, 11], [40, 21]], BODY) }),
            outline: path('M -46 -15 Q 0 -27 46 -15 L 46 11 Q 0 -1 -46 11 Z', BODY)
        }, { labelAt: [0, -4], layers: { ends: 2, folds: 3 } }),
        shape('scroll', 'Scroll', 'Draw a scroll for a proclamation or a quote', [120, 72], {
            outline: box(92, 56, BODY),
            rolls: group(0, 0, { left: box(12, 64, BODY, { cx: -50, radius: 6 }), right: box(12, 64, BODY, { cx: 50, radius: 6 }) }),
            ends: group(0, 0, {
                leftTop: oval(12, 5, BODY, { cx: -50, cy: -31 }),
                leftBottom: oval(12, 5, BODY, { cx: -50, cy: 31 }),
                rightTop: oval(12, 5, BODY, { cx: 50, cy: -31 }),
                rightBottom: oval(12, 5, BODY, { cx: 50, cy: 31 })
            })
        }, { layers: { rolls: 2, ends: 3 } }),
        symbol('sparkles', 'Sparkles', 'Mark something new, special or magic', [80, 76], {
            outline: path(sparkle(-8, 6, 30), BODY),
            small: path(sparkle(22, -22, 13), BODY),
            tiny: path(sparkle(25, 24, 8), BODY)
        }, { layers: { tiny: 3 } }),
        symbol('confetti', 'Confetti', 'Celebrate a launch, a win or a birthday', [90, 76], {
            pieces: group(0, 0, {
                pieceA: piece(-30, -26, -30),
                pieceB: piece(12, -30, 20),
                pieceC: piece(34, 4, -50),
                pieceD: piece(-8, 8, 40),
                pieceE: piece(-34, 22, 15),
                pieceF: piece(16, 30, -15)
            }),
            dots: group(0, 0, {
                dotA: dot(3, BODY, { cx: -10, cy: -18 }),
                dotB: dot(3, BODY, { cx: 30, cy: -14 }),
                dotC: dot(3, BODY, { cx: -36, cy: -2 }),
                dotD: dot(3, BODY, { cx: 2, cy: 32 }),
                dotE: dot(3, BODY, { cx: 36, cy: 30 })
            }),
            streamers: path('M -24 -8 q 4 -6 8 0 q 4 6 8 0 M 4 -12 q 5 -2 6 -8 q 1 -6 6 -8 M 14 14 q 6 0 6 6 q 0 6 6 6 M -26 34 q 2 -6 8 -6 q 6 0 8 -6', ink)
        }, { layers: { dots: 2, streamers: 3 } }),
        symbol('heartPair', 'Two hearts', 'Show love, a wedding or a friendship', [100, 76], {
            back: path(heart(22, -10, 0.62), BODY),
            outline: path(heart(-12, 6, 0.8), BODY),
            shine: path('M -36 -10 C -36 -18 -32 -22 -26 -22', ink)
        }, { layers: { back: 2, shine: 3 } }),
        symbol('crown', 'Crown', 'Show the top rank, a leader or a premium plan', [100, 72], {
            outline: poly([[-38, 24], [-44, -20], [-22, 0], [0, -28], [22, 0], [44, -20], [38, 24]], BODY),
            band: box(78, 12, BODY, { cy: 20, radius: 2 }),
            jewels: group(0, 0, {
                left: dot(4, BODY, { cx: -44, cy: -24 }),
                top: dot(4, BODY, { cx: 0, cy: -32 }),
                right: dot(4, BODY, { cx: 44, cy: -24 }),
                bandLeft: dot(2.5, BODY, { cx: -20, cy: 20 }),
                bandMid: dot(3, BODY, { cx: 0, cy: 20 }),
                bandRight: dot(2.5, BODY, { cx: 20, cy: 20 })
            })
        }, { layers: { band: 3, jewels: 2 }, anchors: { n: [0, -36], s: [0, 26], w: [-44, 0], e: [44, 0] } }),
        symbol('shield', 'Shield', 'Show protection, security or a crest', [80, 96], {
            outline: path('M -36 -42 L 36 -42 L 36 -2 C 36 22 18 36 0 46 C -18 36 -36 22 -36 -2 Z', BODY),
            band: box(72, 14, BODY, { cy: -12 }),
            star: poly(star(5, 10, 4.2, 0, 17), BODY)
        }, { layers: { star: 3 } }),
        shape('badgeStar', 'Star badge', 'Show a badge, a deal or a seal of quality', [100, 100], {
            outline: poly(star(18, 50, 43), BODY),
            ring: dot(38, BODY),
            inner: dot(35, { ...thin, dash: [3, 2] })
        }, { layers: { inner: 3 } }),
        shape('wreathFrame', 'Wreath', 'Frame a name or an award in a wreath', [104, 100], {
            left: branch(40, [24, 50, 76, 102, 128], false),
            right: branch(40, [24, 50, 76, 102, 128], true),
            outline: dot(29, BODY),
            bow: group(0, 41, {
                loops: path('M 0 0 C -6 -8 -14 -6 -12 0 C -14 6 -6 8 0 0 C 6 -8 14 -6 12 0 C 14 6 6 8 0 0 Z', BODY),
                tails: path('M -2 2 L -7 10 M 2 2 L 7 10', ink),
                knot: dot(2.5, BODY)
            })
        }, { layers: { left: 2, right: 2, bow: 3 }, labelAt: [0, -2], anchors: { n: [0, -40], s: [0, 51], w: [-50, 0], e: [50, 0] } }),
        symbol('bunting', 'Bunting', 'Hang a string of flags over a party, a fair or an opening', [130, 44], {
            string: path('M -62 -18 Q 0 6 62 -18', ink),
            outline: group(0, 0, { flagA: pennant(-48), flagD: pennant(24) }),
            flags: group(0, 0, { flagB: pennant(-24), flagE: pennant(48) }),
            more: group(0, 0, { flagC: pennant(0) })
        }, { layers: { string: 1, flags: 2, more: 3 }, anchors: { w: [-62, -18], e: [62, -18] } }),
        symbol('giftBow', 'Gift bow', 'Decorate a gift, a present or a reward with a bow', [88, 72], {
            tails: group(0, 0, {
                left: poly([[-2, 0], [-22, 30], [-14, 28], [-10, 36], [6, 2]], BODY),
                right: poly([[2, 0], [22, 30], [14, 28], [10, 36], [-6, 2]], BODY)
            }),
            outline: group(0, 0, {
                left: path('M 0 -6 C -12 -32 -44 -32 -42 -12 C -40 4 -14 2 0 -6 Z', BODY),
                right: path('M 0 -6 C 12 -32 44 -32 42 -12 C 40 4 14 2 0 -6 Z', BODY)
            }),
            folds: path('M -8 -9 C -18 -16 -28 -18 -34 -14 M 8 -9 C 18 -16 28 -18 34 -14', paint.line(1)),
            knot: box(14, 14, BODY, { cy: -5, radius: 4 })
        }, { layers: { tails: 2, folds: 1, knot: 3 } }),
        shape('starburst', 'Starburst', 'Shout an offer, a launch or news from a burst', [100, 100], {
            outline: poly(star(12, 50, 37), BODY),
            core: dot(31, BODY),
            ring: dot(27, { ...thin, dash: [3, 2] })
        }, { layers: { core: 2, ring: 3 } }),
        shape('cartouche', 'Cartouche', 'Frame a name or a title in an oval with scrolled ends', [124, 66], {
            ends: group(0, 0, {
                left: path('M -50 -12 C -64 -14 -64 4 -56 4 C -50 4 -51 -4 -55 -4 M -50 12 C -64 14 -64 -4 -56 -4', ink),
                right: path('M 50 -12 C 64 -14 64 4 56 4 C 50 4 51 -4 55 -4 M 50 12 C 64 14 64 -4 56 -4', ink)
            }),
            outline: oval(104, 62, BODY),
            inner: oval(92, 50, { ...thin, dash: [3, 2] })
        }, { layers: { ends: 2, inner: 3 } }),
        symbol('sunburst', 'Sunburst', 'Draw rays round a centre for a highlight or a new idea', [100, 100], {
            long: group(0, 0, Object.fromEntries(Array.from({ length: 8 }, (_, index) => [`ray${LETTERS[index]}`, ray(90 - index * 45, 27, 49, 7)]))),
            short: group(0, 0, Object.fromEntries(Array.from({ length: 8 }, (_, index) => [`ray${LETTERS[index]}`, ray(67.5 - index * 45, 27, 41, 6)]))),
            outline: dot(23, BODY)
        }, { layers: { long: 2, short: 3 } })
    ]
});
