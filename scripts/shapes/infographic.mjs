// Infographic figures: the stock pictures of a slide or a report that hold a few words each, such as a pyramid of levels,
// a funnel of stages, a gauge or a medal. Each is drawn in two to four parts (levels, rings, a dial and its needle) so a
// duotone or tritone theme tells the parts apart.
import { box, dot, group, lines, notation, oval, paint, path, poly, segment, shape, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const thin = paint.line(1);
const half = (value) => Math.round(value * 2) / 2;
const LETTERS = 'ABCDEFGHIJKLMNOP';
const RAD = Math.PI / 180;

/** A point at `angle` degrees (0 right, 90 up) on a circle of radius r about [cx, cy] */
const at = (cx, cy, r, angle) => [half(cx + r * Math.cos(angle * RAD)), half(cy - r * Math.sin(angle * RAD))];

/** An annular sector between radii r0 and r1 from angle a0 to a1 (degrees, a0 > a1, drawn clockwise) */
function sector(cx, cy, r0, r1, a0, a1) {
    const large = a0 - a1 > 180 ? 1 : 0;
    const [ox0, oy0] = at(cx, cy, r1, a0);
    const [ox1, oy1] = at(cx, cy, r1, a1);
    const [ix1, iy1] = at(cx, cy, r0, a1);
    const [ix0, iy0] = at(cx, cy, r0, a0);
    return `M ${ox0} ${oy0} A ${r1} ${r1} 0 ${large} 1 ${ox1} ${oy1} L ${ix1} ${iy1} A ${r0} ${r0} 0 ${large} 0 ${ix0} ${iy0} Z`;
}

/** A scalloped circle: `bumps` arcs bulging out from radius r */
function scallop(bumps, r, bulge) {
    const points = Array.from({ length: bumps }, (_, index) => at(0, 0, r, 90 - (index * 360) / bumps));
    const chord = 2 * r * Math.sin(Math.PI / bumps);
    const radius = half(chord / 2 + bulge);
    return `M ${points[0][0]} ${points[0][1]} ${points.map((_, index) => {
        const [x, y] = points[(index + 1) % bumps];
        return `A ${radius} ${radius} 0 0 1 ${x} ${y}`;
    }).join(' ')} Z`;
}

/** A star of `count` points between radii `outer` and `inner` about [cx, cy] */
function star(count, outer, inner, cx = 0, cy = 0) {
    return Array.from({ length: count * 2 }, (_, index) => at(cx, cy, index % 2 === 0 ? outer : inner, 90 - (index * 180) / count));
}

/** A pyramid w × h cut into `count` levels with a gap between them, top level first, by key levelA, levelB… */
function pyramid(count, w, h, gap) {
    const top = -h / 2;
    const width = (y) => (w / 2) * ((y - top) / h);
    const step = (h - gap * (count - 1)) / count;
    return Object.fromEntries(Array.from({ length: count }, (_, index) => {
        const y0 = half(top + index * (step + gap));
        const y1 = half(y0 + step);
        const points = index === 0
            ? [[0, y0], [half(width(y1)), y1], [-half(width(y1)), y1]]
            : [[-half(width(y0)), y0], [half(width(y0)), y0], [half(width(y1)), y1], [-half(width(y1)), y1]];
        return [`level${LETTERS[index]}`, poly(points, BODY)];
    }));
}

const ORDINAL = ['top', 'second', 'third', 'fourth', 'fifth'];

/** The text slots of a pyramid's levels: each on a band the pyramid's width across its level's rows, so side texts line up */
function levelTexts(count, w, h, gap) {
    const top = -h / 2;
    const step = (h - gap * (count - 1)) / count;
    return Object.fromEntries(Array.from({ length: count }, (_, index) => {
        const y0 = half(top + index * (step + gap));
        const name = index === count - 1 ? 'the bottom level' : `the ${ORDINAL[index]} level`;
        return [`level${LETTERS[index]}`, text(name, [[-w / 2, y0], [w / 2, half(y0 + step)]])];
    }));
}

/** Text slots on bands the shape's width w across the rows given, keyed and titled in order */
const bandTexts = (w, rows, place = 'center') => Object.fromEntries(rows.map(([key, title, y0, y1]) => [key, text(title, [[-w / 2, y0], [w / 2, y1]], place)]));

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
    return Object.fromEntries([...pairs, ['tip', leaf(angles[angles.length - 1] + 16, 0, 0)]]);
}

/** Berries on the inside of a wreath of radius r at the angles, both sides */
function berries(r, angles) {
    return Object.fromEntries(angles.flatMap((theta, index) => [-1, 1].map((flip) => [
        `${flip < 0 ? 'left' : 'right'}${LETTERS[index]}`,
        dot(2.5, paint.solid(), { cx: half(-r * Math.sin(theta * RAD) * flip), cy: half(r * Math.cos(theta * RAD)) })
    ])));
}

/** A wreath of two branches of radius r, its stems and leaves */
function wreath(r, angles) {
    const stem = (mirror) => {
        const [x0, y0] = [0, r];
        const end = angles[angles.length - 1] + 12;
        const [x1, y1] = [half(-r * Math.sin(end * RAD) * (mirror ? -1 : 1)), half(r * Math.cos(end * RAD))];
        return path(`M ${x0 + (mirror ? 3 : -3)} ${y0} A ${r} ${r} 0 0 ${mirror ? 0 : 1} ${x1} ${y1}`, ink);
    };
    return {
        stems: group(0, 0, { left: stem(false), right: stem(true) }),
        left: group(0, 0, branch(r, angles, false)),
        right: group(0, 0, branch(r, angles, true))
    };
}

const pyramidLayers = (count) => Object.fromEntries(Array.from({ length: count - 1 }, (_, index) => [`level${LETTERS[index + 1]}`, [2, 3, 1, 2][index]]));

/** The funnel's half width at y: 50 at the top narrowing to 14 */
const funnelWidth = (y) => half(50 - ((y + 45) * 36) / 72);
const stage = (y0, y1) => poly([[-funnelWidth(y0), y0], [funnelWidth(y0), y0], [funnelWidth(y1), y1], [-funnelWidth(y1), y1]], BODY);

/** An isometric slab whose top face is centred at cy */
function slab(cy) {
    return group(0, 0, {
        face: poly([[-45, cy], [0, cy - 18], [45, cy], [45, cy + 7], [0, cy + 25], [-45, cy + 7]], BODY),
        edge: lines([[-45, cy], [0, cy + 18], [45, cy]], thin)
    });
}

/** The donut's four segments as degrees of its ring, clockwise from the top, and their parts and side text slots */
const DONUT = [144, 90, 72, 54];
const DONUT_STARTS = DONUT.map((_, index) => 135 - DONUT.slice(0, index).reduce((sum, value) => sum + value, 0));
const DONUT_PARTS = Object.fromEntries(DONUT.map((span, index) => [`segment${LETTERS[index]}`, path(sector(0, 0, 20, 38, DONUT_STARTS[index] - 1, DONUT_STARTS[index] - span + 1), BODY)]));
const DONUT_TEXTS = Object.fromEntries(DONUT.map((span, index) => {
    const mid = DONUT_STARTS[index] - span / 2;
    const [x, y] = at(0, 0, 40, mid);
    return [`segment${LETTERS[index]}`, text(`the ${['first', 'second', 'third', 'fourth'][index]} share`, [[x - 3, y - 6], [x + 3, y + 6]], Math.cos(mid * RAD) >= 0 ? 'right' : 'left')];
}));

/** The radial bars: each arc's middle radius and its sweep in degrees, outer first, on tracks of three quarters */
const RADIAL = [[38, 245], [27, 175], [16, 110]];

/** The step progress bar's five dots, across */
const STEPS = [-52, -26, 0, 26, 52];

export default notation({
    key: 'infographic',
    short: 'Infographic',
    title: 'Infographic figures',
    industries: ['all'],
    workTypes: ['infographics', 'presentations', 'reports'],
    uses: ['draw an infographic figure for a slide or report', 'show levels, stages, scores or awards as a picture'],
    shapes: [
        shape('pyramid3', 'Pyramid', 'Show three levels of a hierarchy as a pyramid', [100, 90], pyramid(3, 100, 90, 3), {
            labelAt: [0, 32], layers: pyramidLayers(3), texts: levelTexts(3, 100, 90, 3), purposes: ['draw a three level pyramid']
        }),
        shape('pyramid4', 'Four levels', 'Show four levels of a hierarchy as a pyramid', [104, 96], pyramid(4, 104, 96, 3), {
            labelAt: [0, 38], layers: pyramidLayers(4), texts: levelTexts(4, 104, 96, 3)
        }),
        shape('pyramid5', 'Five levels', 'Show five levels of a hierarchy as a pyramid', [110, 100], pyramid(5, 110, 100, 2.5), {
            labelAt: [0, 41.5], layers: pyramidLayers(5), texts: levelTexts(5, 110, 100, 2.5)
        }),
        shape('funnel', 'Funnel', 'Show stages that narrow, such as a sales funnel', [100, 90], {
            stageA: stage(-45, -21),
            stageB: stage(-18, 6),
            stageC: path(`M ${-funnelWidth(9)} 9 L ${funnelWidth(9)} 9 L 14 27 L 9 30 L 9 45 L -9 45 L -9 30 L -14 27 Z`, BODY)
        }, { labelAt: [0, -33], layers: { stageB: 2, stageC: 3 }, texts: bandTexts(100, [['stageA', 'the first stage', -45, -21], ['stageB', 'the second stage', -18, 6], ['stageC', 'the last stage', 9, 30]]), purposes: ['draw a conversion funnel'] }),
        symbol('bullseye', 'Bullseye', 'Show a target or goal as rings', [88, 88], {
            outline: dot(44, BODY),
            ringB: dot(31, BODY),
            ringC: dot(18, BODY),
            centre: dot(6, BODY)
        }, { layers: { ringC: 3, centre: 1 }, texts: bandTexts(88, [['ringA', 'the outer ring', -44, -31], ['ringB', 'the second ring', -31, -18], ['ringC', 'the inner ring', -18, -6], ['centre', 'the centre', -6, 6]]) }),
        symbol('layerStack', 'Layer stack', 'Show stacked layers of a system or a model', [92, 92], {
            slabC: slab(20),
            slabB: slab(-2),
            outline: slab(-24)
        }, { layers: { slabC: 3 }, texts: bandTexts(90, [['top', 'the top layer', -42, 1], ['middle', 'the middle layer', 1, 23], ['bottom', 'the bottom layer', 23, 45]]), anchors: { n: [0, -42], s: [0, 45], w: [-45, -2], e: [45, -2] } }),
        shape('onion', 'Onion', 'Show layers nested inside each other', [92, 92], {
            outline: dot(45, BODY),
            ringB: dot(32, BODY, { cy: 13 }),
            core: dot(18, BODY, { cy: 27 })
        }, { labelAt: [0, -29], layers: { core: 3 }, texts: bandTexts(90, [['outer', 'the outer layer', -45, -19], ['middle', 'the middle layer', -19, 9], ['core', 'the core', 9, 45]]) }),
        symbol('staircase', 'Staircase', 'Show steps rising toward a goal', [100, 80], {
            stepA: box(32, 26, BODY, { cx: -33, cy: 27 }),
            stepB: box(32, 52, BODY, { cx: 0, cy: 14 }),
            stepC: box(32, 78, BODY, { cx: 33, cy: 1 })
        }, { layers: { stepC: 3 }, texts: { stepA: text('the first step', [[-49, 14], [-17, 40]], 'top'), stepB: text('the second step', [[-16, -12], [16, 40]], 'top'), stepC: text('the top step', [[17, -38], [49, 40]], 'top') } }),
        symbol('gauge', 'Gauge', 'Show a score or level on a dial', [100, 56], {
            outline: path('M -48 22 A 48 48 0 0 1 48 22 Z', BODY),
            band: path([sector(0, 22, 30, 40, 178, 122), sector(0, 22, 30, 40, 118, 62), sector(0, 22, 30, 40, 58, 2)].join(' '), BODY),
            needle: group(0, 22, { hand: poly([[-3.5, 0], [0, -36], [3.5, 0]], paint.solid()), hub: dot(5, BODY) }, 40)
        }, {
            layers: { needle: 3 },
            labelAt: [0, 48],
            texts: { min: text('the lowest value', [[-48, 25], [-22, 35]]), value: text('the value', [[-16, 28], [16, 40]]), max: text('the highest value', [[22, 25], [48, 35]]) }
        }),
        symbol('batteryLevel', 'Battery level', 'Show how full something is as a battery', [100, 52], {
            outline: box(88, 48, BODY, { cx: -5, radius: 6 }),
            terminals: box(8, 18, BODY, { cx: 43, radius: 2 }),
            level: group(0, 0, {
                cellA: box(22, 34, BODY, { cx: -34, radius: 2 }),
                cellB: box(22, 34, BODY, { cx: -9, radius: 2 }),
                cellC: box(22, 34, BODY, { cx: 16, radius: 2 })
            })
        }, { texts: { level: text('the level', [[-40, -10], [30, 10]]) } }),
        symbol('thermometer', 'Thermometer', 'Show a temperature or a rising level', [44, 98], {
            outline: path('M -8 22.5 L -8 -41 A 8 8 0 0 1 8 -41 L 8 22.5 A 14 14 0 1 1 -8 22.5 Z', BODY),
            mercury: path('M -3 -22 L 3 -22 L 3 25.5 A 9 9 0 1 1 -3 25.5 Z', BODY),
            ticks: path('M 12 -36 L 18 -36 M 12 -26 L 16 -26 M 12 -16 L 18 -16 M 12 -6 L 16 -6 M 12 4 L 18 4', thin)
        }, { layers: { ticks: 3 }, labelAt: [0, 61] }),
        symbol('progressRing', 'Progress ring', 'Show how far along a task is as a ring', [80, 80], {
            outline: path('M 0 -38 A 38 38 0 1 1 0 38 A 38 38 0 1 1 0 -38 Z M 0 -27 A 27 27 0 1 0 0 27 A 27 27 0 1 0 0 -27 Z', BODY),
            progress: path(sector(0, 0, 27, 38, 90, -180), BODY),
            knob: dot(7.5, BODY, { cx: -32.5 })
        }, { layers: { knob: 3 }, texts: { value: text('the value', [[-20, -11], [20, 11]]) } }),
        symbol('donutSegments', 'Donut chart', 'Show four shares of a whole as a donut', [76, 76], DONUT_PARTS, {
            layers: { segmentB: 2, segmentC: 3, segmentD: 2 }, texts: DONUT_TEXTS, purposes: ['draw a donut chart of four parts']
        }),
        symbol('radialBars', 'Radial bars', 'Compare three values as arcs round a centre', [84, 84], {
            outline: path(RADIAL.map(([r]) => sector(0, 0, r - 1.5, r + 1.5, 90, -180)).join(' '), BODY),
            ...Object.fromEntries(RADIAL.map(([r, sweep], index) => [`bar${LETTERS[index]}`, path(sector(0, 0, r - 4, r + 4, 90, 90 - sweep), BODY)]))
        }, {
            layers: { barB: 3, barC: 2 },
            texts: Object.fromEntries(RADIAL.map(([r], index) => [`bar${LETTERS[index]}`, text(`the ${['outer', 'middle', 'inner'][index]} bar`, [[-3, -r - 4], [-1, -r + 4]], 'left')]))
        }),
        symbol('stepProgress', 'Step progress', 'Show which of five steps a process has reached', [124, 14], {
            outline: box(116, 6, BODY, { radius: 3 }),
            progress: box(58, 6, BODY, { cx: -29, radius: 3 }),
            dots: group(0, 0, Object.fromEntries(STEPS.map((x, index) => [`dot${LETTERS[index]}`, dot(x <= 0 ? 7 : 5, BODY, { cx: x })])))
        }, {
            labelAt: [0, -20],
            layers: { progress: 2, dots: 3 },
            texts: Object.fromEntries(STEPS.map((x, index) => [`step${LETTERS[index]}`, text(`the ${['first', 'second', 'third', 'fourth', 'fifth'][index]} step`, [[x - 11, 10], [x + 11, 22]])]))
        }),
        symbol('numberedPin', 'Numbered pin', 'Mark a numbered place on a map with a pin', [46, 78], {
            shadow: oval(26, 7, BODY, { cy: 35 }),
            outline: path('M 0 35 L -19.94 -7.7 A 22 22 0 1 1 19.94 -7.7 Z', BODY),
            disc: dot(14, BODY, { cy: -17 })
        }, { layers: { shadow: 3, disc: 2 }, texts: { number: text('the number', [[-12, -29], [12, -5]]) } }),
        symbol('medal', 'Medal', 'Show an award or a first place', [64, 96], {
            ribbon: group(0, 0, {
                right: poly([[10, -48], [24, -48], [8, -6], [-6, -6]], BODY),
                left: poly([[-24, -48], [-10, -48], [6, -6], [-8, -6]], BODY)
            }),
            medal: group(0, 0, { disc: dot(25, BODY, { cy: 19 }), inner: dot(19, thin, { cy: 19 }) }),
            star: poly(star(5, 12, 5, 0, 20), BODY)
        }, { layers: { star: 3 } }),
        symbol('rosette', 'Rosette', 'Show a prize rosette or a winner', [80, 96], {
            tails: group(0, 0, {
                left: poly([[-16, -2], [-2, 4], [-10, 48], [-17, 40], [-25, 45]], BODY),
                right: poly([[16, -2], [2, 4], [10, 48], [17, 40], [25, 45]], BODY)
            }),
            outline: group(0, -16, { petals: path(scallop(14, 30, 2), BODY) }),
            centre: group(0, -16, { disc: dot(19, BODY), inner: dot(14, thin) })
        }, { layers: { centre: 3 } }),
        shape('seal', 'Seal', 'Show an official seal or a guarantee', [96, 96], {
            outline: path(scallop(20, 43, 1.5), BODY),
            ring: dot(35, BODY),
            inner: dot(30, { ...thin, dash: [3, 2] })
        }, { layers: { ring: 2, inner: 3 } }),
        shape('laurel', 'Laurel', 'Show an honour or an achievement in a laurel', [100, 96], {
            ...wreath(38, [24, 50, 76, 102, 128]),
            berries: group(0, 0, berries(29, [42, 94])),
            tie: group(0, 0, { tails: path('M -2 38 L -8 47 M 2 38 L 8 47', ink), knot: dot(3, BODY, { cy: 37 }) })
        }, { layers: { stems: 1, left: 1, right: 1, berries: 2, tie: 3 } }),
        symbol('iceberg', 'Iceberg', 'Show what is seen and the larger part hidden below', [100, 96], {
            outline: poly([[-18, -7], [-6, -40], [2, -30], [10, -38], [24, -7]], BODY),
            below: poly([[-26, -7], [32, -7], [44, 10], [36, 30], [12, 46], [-16, 42], [-38, 24], [-46, 6]], BODY),
            water: path('M -50 -7 q 6.25 -4 12.5 0 t 12.5 0 t 12.5 0 t 12.5 0 t 12.5 0 t 12.5 0 t 12.5 0 t 12.5 0', ink)
        }, {
            layers: { below: 2, water: 3 },
            texts: { above: text('what shows', [[-14, -26], [20, -12]]), below: text('what lies beneath', [[-34, 6], [34, 32]]) },
            purposes: ['draw an iceberg of visible and hidden causes']
        }),
        symbol('mountainGoal', 'Mountain goal', 'Show a goal at the top of a climb as a peak with a flag', [104, 88], {
            back: poly([[-52, 40], [-22, -4], [8, 40]], BODY),
            outline: poly([[-30, 40], [14, -26], [52, 40]], BODY),
            snow: poly([[14, -26], [3, -9.5], [8, -13], [13, -8], [18, -13], [25, -9.5]], BODY),
            flag: group(0, 0, { pole: segment([14, -26], [14, -44], ink), pennant: poly([[14, -44], [27, -39.5], [14, -35]], BODY) })
        }, {
            layers: { back: 2, snow: 3, flag: 3 },
            texts: { goal: text('the goal', [[29, -46], [52, -34]]), base: text('the start', [[-30, 26], [30, 38]]) },
            anchors: { n: [14, -44], s: [0, 40], w: [-52, 40], e: [52, 40] }
        }),
        symbol('trafficLight', 'Traffic light', 'Show a status of stop, wait or go as a traffic light', [48, 100], {
            outline: box(36, 90, BODY, { radius: 8 }),
            lights: group(0, 0, { top: dot(10.5, BODY, { cy: -28 }), middle: dot(10.5, BODY, { cy: 0 }) }),
            go: dot(10.5, BODY, { cy: 28 })
        }, {
            layers: { lights: 2, go: 3 },
            texts: Object.fromEntries([['top', 'the top light', -28], ['middle', 'the middle light', 0], ['bottom', 'the bottom light', 28]].map(([key, title, y]) => [key, text(title, [[20, y - 6], [24, y + 6]], 'right')]))
        }),
        symbol('strategyHouse', 'Strategy house', 'Show a vision held up by three pillars on a foundation', [104, 96], {
            roof: poly([[-50, -22], [0, -47], [50, -22]], BODY),
            outline: group(0, 0, { pillarA: box(20, 46, BODY, { cx: -31, cy: 4 }), pillarB: box(20, 46, BODY, { cx: 0, cy: 4 }), pillarC: box(20, 46, BODY, { cx: 31, cy: 4 }) }),
            base: group(0, 0, { floor: box(100, 9, BODY, { cy: 32 }), step: box(104, 9, BODY, { cy: 41 }) })
        }, {
            layers: { roof: 2, base: 3 },
            texts: {
                vision: text('the vision', [[-24, -36], [24, -24]]),
                pillarA: text('the first pillar', [[-40, -14], [-22, 22]]),
                pillarB: text('the second pillar', [[-9, -14], [9, 22]]),
                pillarC: text('the third pillar', [[22, -14], [40, 22]]),
                foundation: text('the foundation', [[-46, 28], [46, 36]])
            },
            purposes: ['draw a strategy house of vision, pillars and foundation']
        }),
        symbol('targetHit', 'Target hit', 'Show a goal reached as an arrow in a target', [92, 92], {
            outline: dot(38, BODY, { cx: -6, cy: 6 }),
            ringB: dot(25, BODY, { cx: -6, cy: 6 }),
            centre: dot(12, BODY, { cx: -6, cy: 6 }),
            arrow: group(-6, 6, {
                shaft: segment([0, 0], [40, -40], { ...ink, strokeWidth: 2.5 }),
                fletching: poly([[34, -34], [36, -46], [42, -40], [52, -42], [46, -36], [40, -34]], BODY)
            })
        }, { layers: { ringB: 2, centre: 3, arrow: 3 }, texts: { target: text('the target', [[-16, 0], [4, 12]]) } })
    ]
});
