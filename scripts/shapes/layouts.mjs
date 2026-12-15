// Infographic layouts: the slide figures a deck is built on, such as a Venn diagram, a cycle of steps, a hub and spokes, a
// timeline, a 2 × 2 matrix or a roadmap. Every segment has a text slot, so the words sit on the figure. Each is drawn in
// two to five parts so a duotone or tritone theme tells the segments apart.
import { box, dot, group, lines, mark, notation, paint, path, poly, shape, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const LETTERS = 'ABCDEFGHIJKLMNOP';
const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const RAD = Math.PI / 180;
const r2 = (value) => Math.round(value * 100) / 100;

/** A point at `angle` degrees (0 right, 90 up) on a circle of radius r about [cx, cy] */
const at = (cx, cy, r, angle) => [r2(cx + r * Math.cos(angle * RAD)), r2(cy - r * Math.sin(angle * RAD))];

/** A box w × h centred on [x, y], as two corners for a text slot */
const around = ([x, y], w, h) => [[r2(x - w / 2), r2(y - h / 2)], [r2(x + w / 2), r2(y + h / 2)]];

/** The circles' outlines again, on top, so the edges hidden by later fills show */
const rims = (circles) => group(0, 0, Object.fromEntries(circles.map(([cx, cy, r], index) => [`rim${LETTERS[index]}`, dot(r, { ...BODY, fill: 'transparent' }, { cx, cy })])));

/** Where two circles cross: both points */
function crossings([ax, ay, ar], [bx, by, br]) {
    const d = Math.hypot(bx - ax, by - ay);
    const a = (ar * ar - br * br + d * d) / (2 * d);
    const h = Math.sqrt(ar * ar - a * a);
    const [mx, my] = [ax + (a * (bx - ax)) / d, ay + (a * (by - ay)) / d];
    return [[mx + (h * (by - ay)) / d, my - (h * (bx - ax)) / d], [mx - (h * (by - ay)) / d, my + (h * (bx - ax)) / d]];
}

/** The region inside all three circles: three arcs between the crossings that lie inside the third circle */
function tripleOverlap(circles) {
    const inside = ([x, y], [cx, cy, r]) => Math.hypot(x - cx, y - cy) < r - 0.01;
    const vertex = (i, j, k) => crossings(circles[i], circles[j]).find((point) => inside(point, circles[k])).map(r2);
    const ab = vertex(0, 1, 2);
    const bc = vertex(1, 2, 0);
    const ca = vertex(2, 0, 1);
    const [ra, rb, rc] = circles.map(([, , r]) => r);
    return `M ${ab[0]} ${ab[1]} A ${rb} ${rb} 0 0 0 ${bc[0]} ${bc[1]} A ${rc} ${rc} 0 0 0 ${ca[0]} ${ca[1]} A ${ra} ${ra} 0 0 0 ${ab[0]} ${ab[1]} Z`;
}

/**
 * A curved arrow of a ring between radii r0 and r1, from angle s down to e (clockwise): its tail notched at s, and past e
 * a head `flare` wider than the band each side, pointed `tip` degrees on
 */
function ringArrow(r0, r1, s, e, tip, flare = 4) {
    const mid = (r0 + r1) / 2;
    const large = s - e > 180 ? 1 : 0;
    const [o0, o1, i1, i0] = [at(0, 0, r1, s), at(0, 0, r1, e), at(0, 0, r0, e), at(0, 0, r0, s)];
    const [wingOut, wingIn] = [at(0, 0, r1 + flare, e), at(0, 0, r0 - flare, e)];
    const head = at(0, 0, mid, e - tip);
    const notch = at(0, 0, mid, s - tip * 0.45);
    return `M ${o0[0]} ${o0[1]} A ${r1} ${r1} 0 ${large} 1 ${o1[0]} ${o1[1]} L ${wingOut[0]} ${wingOut[1]} L ${head[0]} ${head[1]} L ${wingIn[0]} ${wingIn[1]} L ${i1[0]} ${i1[1]} A ${r0} ${r0} 0 ${large} 0 ${i0[0]} ${i0[1]} L ${notch[0]} ${notch[1]} Z`;
}

/**
 * A cycle of `count` curved arrows round a ring, the first centred at the top, clockwise. Parts: each arrow its own up to
 * four, else the arrows in three groups (A and D, B and E, C and F) so no two neighbours share a tone layer
 */
function cycle(count, r0, r1, w, h) {
    const span = 360 / count;
    const gap = 5;
    const tip = Math.min(22, span / 3.5);
    const arrows = Array.from({ length: count }, (_, index) => {
        const s = 90 + span / 2 - index * span;
        const e = s - span + gap + tip;
        return path(ringArrow(r0, r1, s, e, tip), BODY);
    });
    const centres = Array.from({ length: count }, (_, index) => at(0, 0, (r0 + r1) / 2, 90 - index * span + tip / 2 + gap / 2));
    const texts = Object.fromEntries(centres.map((centre, index) => [`step${LETTERS[index]}`, text(`the ${ORDINAL[index]} step`, around(centre, w, h))]));
    if (count <= 4) {
        const parts = Object.fromEntries(arrows.map((arrow, index) => [`step${LETTERS[index]}`, arrow]));
        const layers = Object.fromEntries(arrows.slice(1).map((_, index) => [`step${LETTERS[index + 1]}`, [2, 3, 2][index]]));
        return { parts, layers, texts };
    }
    const groups = [0, 1, 2].map((start) => Object.fromEntries(arrows.map((arrow, index) => [index, arrow]).filter(([index]) => index % 3 === start).map(([index, arrow]) => [`step${LETTERS[index]}`, arrow])));
    return { parts: { outline: group(0, 0, groups[0]), steps: group(0, 0, groups[1]), more: group(0, 0, groups[2]) }, layers: { more: 3 }, texts };
}

/** A chevron of a row: w long to its point, h tall, pointed d; the first has no notch */
function chevron(x0, w, h, d, first) {
    return poly([[x0, -h / 2], [x0 + w, -h / 2], [x0 + w + d, 0], [x0 + w, h / 2], [x0, h / 2], ...(first ? [] : [[x0 + d, 0]])], BODY);
}

/** Four quadrants of a 2 × 2 grid, each w × h with a gap, by key, top left, top right, bottom left, bottom right */
const QUADRANTS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

// The 2 × 2 matrix
const QW = 48;
const QH = 40;
const QG = 3;
const quadCentre = ([sx, sy]) => [r2(sx * (QW + QG) / 2), r2(sy * (QH + QG) / 2)];

// The SWOT grid
const SW = 50;
const SH = 44;
const swotCentre = ([sx, sy]) => [r2(sx * (SW + QG) / 2), r2(sy * (SH + QG) / 2)];
const SWOT = [['strengths', 'S', 'the strengths'], ['weaknesses', 'W', 'the weaknesses'], ['opportunities', 'O', 'the opportunities'], ['threats', 'T', 'the threats']];
const swotQuad = (index) => {
    const [cx, cy] = swotCentre(QUADRANTS[index]);
    return group(cx, cy, { cell: box(SW, SH, BODY, { radius: 4 }), letter: mark(SWOT[index][1], 0, -9, { size: 16, weight: 700 }) });
};

// The hub and spokes
const HUB = [0, 3.5];
const SPOKE = 38;
const ENDS = [90, 18, -54, -126, 162].map((angle) => at(HUB[0], HUB[1], SPOKE, angle));

// The timeline ribbon
const MILESTONES = [-48, -16, 16, 48];

// The step arrows: four chevrons 28 long to the point, 9 deep, 31 apart
const STEP_X = [-65, -34, -3, 28];

// The roadmap road: three rows joined by turns, and its four stops in the order it is driven
const ROAD = 'M -62 32 L 34 32 A 16 16 0 0 0 34 0 L -34 0 A 16 16 0 0 1 -34 -32 L 62 -32';
const STOPS = [[-40, 32], [20, 0], [-20, 0], [40, -32]];

// The mind map: a centre and four child nodes at the corners
const CHILD = [46, 30];

// The petal diagram: five petals round a core, the first at the top, clockwise
const PETALS = [90, 18, -54, -126, 162];
/** A petal at `angle` degrees round the core, its long axis pointing out */
const petal = (angle) => { const [x, y] = at(0, 0, 25, angle); return group(x, y, { petal: path('M 0 -21 C 16 -21 16 21 0 21 C -16 21 -16 -21 0 -21 Z', BODY) }, 90 - angle); };

// The chain of steps: four rings joined by links
const CHAIN = [-48, -16, 16, 48];

// The hexagon cluster: a centre and six round it, pointy topped, circumradius 17 and 32.4 apart
const HEX_R = 17;
// A point rounded to -0 is stored as 0, so each corner adds 0
const hexagon = ([cx, cy]) => poly(Array.from({ length: 6 }, (_, index) => at(cx, cy, HEX_R, 90 + index * 60).map((value) => value + 0)), BODY);
const HEXES = [[0, 0], ...[60, 0, -60, -120, 180, 120].map((angle) => at(0, 0, 32.4, angle))];

// The breakdown tree: a root, three branches and a leaf under each
const BRANCH_X = [-44, 0, 44];

export default notation({
    key: 'layouts',
    short: 'Layouts',
    title: 'Infographic layouts',
    industries: ['all'],
    workTypes: ['presentations', 'infographics', 'reports'],
    uses: ['lay out a slide as an infographic with words on it', 'show sets, cycles, steps or a plan as a slide figure'],
    shapes: (() => {
        const venn2 = [[-18, 0, 34], [18, 0, 34]];
        const lens = crossings(venn2[0], venn2[1]).map((point) => point.map(r2)).sort((a, b) => a[1] - b[1]);
        const venn3 = [[0, -14, 28], [-16, 13, 28], [16, 13, 28]];
        const cycles = [3, 4, 5, 6].map((count) => {
            const [r0, r1] = count <= 4 ? [22, 41] : [24, 41];
            const [w, h] = { 3: [32, 18], 4: [24, 18], 5: [22, 16], 6: [20, 16] }[count];
            return { count, ...cycle(count, r0, r1, w, h) };
        });
        return [
            symbol('venn2', 'Two-set Venn', 'Show what two groups share as overlapping circles', [104, 68], {
                outline: dot(34, BODY, { cx: -18 }),
                right: dot(34, BODY, { cx: 18 }),
                overlap: path(`M ${lens[0][0]} ${lens[0][1]} A 34 34 0 0 1 ${lens[1][0]} ${lens[1][1]} A 34 34 0 0 1 ${lens[0][0]} ${lens[0][1]} Z`, BODY)
            }, {
                layers: { overlap: 3 },
                texts: { left: text('the left set', [[-48, -9], [-18, 9]]), right: text('the right set', [[18, -9], [48, 9]]), both: text('what both share', [[-12, -9], [12, 9]]) },
                purposes: ['compare two sets with a Venn diagram']
            }),
            symbol('venn3', 'Three-set Venn', 'Show what three groups share as overlapping circles', [88, 83], {
                outline: dot(28, BODY, { cx: 0, cy: -14 }),
                left: dot(28, BODY, { cx: -16, cy: 13 }),
                right: dot(28, BODY, { cx: 16, cy: 13 }),
                rims: rims(venn3),
                centre: path(tripleOverlap(venn3), BODY)
            }, {
                layers: { right: 3, centre: 2 },
                texts: {
                    top: text('the top set', [[-15, -34], [15, -22]]),
                    left: text('the left set', [[-40, 16], [-16, 30]]),
                    right: text('the right set', [[16, 16], [40, 30]]),
                    all: text('what all three share', [[-8, -1], [8, 9]])
                },
                purposes: ['compare three sets with a Venn diagram']
            }),
            ...cycles.map(({ count, parts, layers, texts }) => symbol(`cycle${count}`, `Cycle of ${['', '', '', 'three', 'four', 'five', 'six'][count]}`,
                `Show a repeating process of ${['', '', '', 'three', 'four', 'five', 'six'][count]} steps round a ring`, [92, 92], parts, {
                    layers, texts, ...(count === 3 && { purposes: ['draw a cycle diagram of arrows round a circle'] })
                })),
            symbol('hubSpokes', 'Hub and spokes', 'Show a central idea linked to five around it', [100, 96], {
                spokes: group(0, 0, Object.fromEntries(ENDS.map((end, index) => [`spoke${LETTERS[index]}`, lines([HUB, end], ink)]))),
                outline: dot(17, BODY, { cx: HUB[0], cy: HUB[1] }),
                ends: group(0, 0, Object.fromEntries(ENDS.map(([cx, cy], index) => [`end${LETTERS[index]}`, dot(13, BODY, { cx, cy })])))
            }, {
                layers: { spokes: 1, ends: 2 },
                texts: {
                    hub: text('the hub', around(HUB, 26, 16)),
                    ...Object.fromEntries(ENDS.map((end, index) => [`end${LETTERS[index]}`, text(`the ${ORDINAL[index]} spoke`, around(end, 20, 14))]))
                }
            }),
            symbol('timelineRibbon', 'Timeline ribbon', 'Show four milestones along a timeline', [140, 70], {
                outline: poly([[-70, -6], [60, -6], [60, -11], [70, 0], [60, 11], [60, 6], [-70, 6]], BODY),
                stems: group(0, 0, Object.fromEntries(MILESTONES.map((x, index) => [`stem${LETTERS[index]}`, lines([[x, 0], [x, index % 2 === 0 ? -18 : 18]], ink)]))),
                milestones: group(0, 0, Object.fromEntries(MILESTONES.map((x, index) => [`milestone${LETTERS[index]}`, dot(6, BODY, { cx: x })])))
            }, {
                layers: { stems: 1, milestones: 3 },
                texts: Object.fromEntries(MILESTONES.map((x, index) => [`milestone${LETTERS[index]}`, text(`the ${ORDINAL[index]} milestone`,
                    index % 2 === 0 ? [[x - 15, -34], [x + 15, -20]] : [[x - 15, 20], [x + 15, 34]])])),
                purposes: ['draw a timeline of milestones for a slide']
            }),
            symbol('stepArrows', 'Step arrows', 'Show four steps in order as chevrons in a row', [130, 36],
                Object.fromEntries(STEP_X.map((x0, index) => [`step${LETTERS[index]}`, chevron(x0, 28, 36, 9, index === 0)])), {
                    layers: { stepB: 2, stepC: 3, stepD: 2 },
                    texts: Object.fromEntries(STEP_X.map((x0, index) => [`step${LETTERS[index]}`, text(`the ${ORDINAL[index]} step`, [[x0 + (index === 0 ? 2 : 9), -10], [x0 + 28, 10]])])),
                    purposes: ['draw a process of chevron arrows']
                }),
            symbol('matrix2x2', 'Two by two matrix', 'Sort ideas into four quadrants on two axes', [99, 83],
                Object.fromEntries(QUADRANTS.map((corner, index) => {
                    const [cx, cy] = quadCentre(corner);
                    return [`quad${LETTERS[index]}`, box(QW, QH, BODY, { cx, cy, radius: 4 })];
                })), {
                    layers: { quadB: 2, quadC: 3, quadD: 1 },
                    texts: Object.fromEntries(QUADRANTS.map((corner, index) => [`quad${LETTERS[index]}`, text(`the ${['top left', 'top right', 'bottom left', 'bottom right'][index]} quadrant`, around(quadCentre(corner), 40, 18))])),
                    purposes: ['draw a 2 × 2 matrix of priorities']
                }),
            symbol('swotGrid', 'SWOT grid', 'Weigh strengths, weaknesses, chances and threats', [103, 91],
                Object.fromEntries(SWOT.map(([key], index) => [key, swotQuad(index)])), {
                    layers: { weaknesses: 2, opportunities: 3, threats: 1 },
                    texts: Object.fromEntries(SWOT.map(([key, , title], index) => {
                        const [cx, cy] = swotCentre(QUADRANTS[index]);
                        return [key, text(title, [[cx - 21, cy + 2], [cx + 21, cy + 18]])];
                    })),
                    purposes: ['draw a SWOT analysis']
                }),
            symbol('comparisonScale', 'Comparison scale', 'Weigh two options against each other on a balance', [120, 88], {
                outline: group(0, 0, { post: box(6, 66, BODY, { cy: 4 }), base: poly([[-22, 44], [-14, 36], [14, 36], [22, 44]], BODY) }),
                beam: group(0, 0, { bar: box(104, 5, BODY, { cy: -30, radius: 2.5 }), pivot: dot(5, BODY, { cy: -34 }) }),
                pans: group(0, 0, Object.fromEntries([-1, 1].flatMap((side) => {
                    const x = side * 40;
                    return [
                        [`strings${side < 0 ? 'Left' : 'Right'}`, lines([[x - 20, 6], [x, -28], [x + 20, 6]], paint.line(1))],
                        [`pan${side < 0 ? 'Left' : 'Right'}`, path(`M ${x - 21} 6 L ${x + 21} 6 A 21 10 0 0 1 ${x - 21} 6 Z`, BODY)]
                    ];
                })))
            }, {
                layers: { beam: 3, pans: 2 },
                texts: { left: text('the left pan', [[-54, -8], [-26, 4]]), right: text('the right pan', [[26, -8], [54, 4]]) },
                purposes: ['compare pros and cons on a balance']
            }),
            symbol('roadmapRoad', 'Roadmap road', 'Show a plan as stops along a winding road', [128, 77], {
                outline: path(ROAD, { fill: 'transparent', stroke: '{color.border.strong}', strokeWidth: 13, join: 'round' }),
                centreLine: path(ROAD, { fill: 'transparent', stroke: '{color.surface.raised}', strokeWidth: 1.5, dash: [5, 4] }),
                stops: group(0, 0, Object.fromEntries(STOPS.map(([cx, cy], index) => [`stop${LETTERS[index]}`, dot(5.5, BODY, { cx, cy })])))
            }, {
                layers: { centreLine: 1, stops: 3 },
                texts: {
                    stopA: text('the first stop', [[-60, 10], [-20, 22]]),
                    stopB: text('the second stop', [[0, 10], [40, 22]]),
                    stopC: text('the third stop', [[-40, -22], [0, -10]]),
                    stopD: text('the fourth stop', [[20, -22], [60, -10]])
                },
                purposes: ['draw a product roadmap as a road']
            }),
            symbol('mindMapNode', 'Mind map', 'Show an idea branching into four topics', [128, 78], {
                branches: group(0, 0, Object.fromEntries(QUADRANTS.map(([sx, sy], index) => [`branch${LETTERS[index]}`,
                    path(`M ${sx * 16} 0 C ${sx * 32} 0 ${sx * 26} ${sy * CHILD[1]} ${sx * (CHILD[0] - 18)} ${sy * CHILD[1]}`, ink)]))),
                nodes: group(0, 0, Object.fromEntries(QUADRANTS.map(([sx, sy], index) => [`node${LETTERS[index]}`, box(36, 18, BODY, { cx: sx * CHILD[0], cy: sy * CHILD[1], radius: 9 })]))),
                outline: path('M -22 0 A 22 13 0 1 1 22 0 A 22 13 0 1 1 -22 0 Z', BODY)
            }, {
                layers: { branches: 1, nodes: 2 },
                texts: {
                    centre: text('the central idea', [[-18, -9], [18, 9]]),
                    ...Object.fromEntries(QUADRANTS.map(([sx, sy], index) => [`topic${LETTERS[index]}`, text(`the ${ORDINAL[index]} topic`, around([sx * CHILD[0], sy * CHILD[1]], 30, 16))]))
                },
                purposes: ['draw a mind map of a topic']
            }),
            symbol('petalDiagram', 'Petal diagram', 'Show five areas round a shared core as petals', [96, 96], {
                outline: group(0, 0, { petalA: petal(PETALS[0]), petalD: petal(PETALS[3]) }),
                petals: group(0, 0, { petalB: petal(PETALS[1]), petalE: petal(PETALS[4]) }),
                more: group(0, 0, { petalC: petal(PETALS[2]) }),
                core: dot(15, BODY)
            }, {
                layers: { petals: 2, more: 3, core: 1 },
                texts: {
                    core: text('the core', around([0, 0], 24, 12)),
                    ...Object.fromEntries(PETALS.map((angle, index) => [`petal${LETTERS[index]}`, text(`the ${ORDINAL[index]} petal`, around(at(0, 0, 31, angle), 20, 12))]))
                },
                purposes: ['draw a petal diagram of areas round a core']
            }),
            symbol('versusColumns', 'Versus columns', 'Compare two options side by side in two columns', [112, 86], {
                outline: group(0, 0, { left: box(50, 58, BODY, { cx: -29, cy: 13, radius: 4 }), right: box(50, 58, BODY, { cx: 29, cy: 13, radius: 4 }) }),
                headers: group(0, 0, { left: box(50, 20, BODY, { cx: -29, cy: -31, radius: 4 }), right: box(50, 20, BODY, { cx: 29, cy: -31, radius: 4 }) }),
                badge: group(0, 0, { disc: dot(11, BODY, { cy: 13 }), letters: mark('VS', 0, 13, { size: 9, weight: 700 }) })
            }, {
                layers: { headers: 2, badge: 3 },
                texts: {
                    leftTitle: text('the left option', [[-50, -38], [-8, -24]]),
                    rightTitle: text('the right option', [[8, -38], [50, -24]]),
                    left: text('the left points', [[-50, -12], [-14, 38]]),
                    right: text('the right points', [[14, -12], [50, 38]])
                },
                purposes: ['draw a comparison of two options side by side']
            }),
            symbol('chainSteps', 'Chain of steps', 'Show four linked steps as rings in a chain', [130, 36], {
                links: group(0, 0, Object.fromEntries(CHAIN.slice(1).map((x, index) => [`link${LETTERS[index]}`, box(10, 5, BODY, { cx: x - 16, radius: 2.5 })]))),
                ...Object.fromEntries(CHAIN.map((cx, index) => [`step${LETTERS[index]}`, dot(14, BODY, { cx })]))
            }, {
                layers: { links: 1, stepB: 2, stepC: 3, stepD: 2 },
                texts: Object.fromEntries(CHAIN.map((cx, index) => [`step${LETTERS[index]}`, text(`the ${ORDINAL[index]} step`, around([cx, 0], 22, 14))])),
                purposes: ['draw a chain of linked steps']
            }),
            symbol('hexCluster', 'Hexagon cluster', 'Show a centre and six related ideas as a honeycomb', [96, 92], {
                outline: hexagon(HEXES[0]),
                ring: group(0, 0, Object.fromEntries([1, 3, 5].map((index) => [`hex${LETTERS[index - 1]}`, hexagon(HEXES[index])]))),
                more: group(0, 0, Object.fromEntries([2, 4, 6].map((index) => [`hex${LETTERS[index - 1]}`, hexagon(HEXES[index])])))
            }, {
                layers: { ring: 2, more: 3 },
                texts: {
                    centre: text('the centre', around(HEXES[0], 24, 14)),
                    ...Object.fromEntries(HEXES.slice(1).map((point, index) => [`hex${LETTERS[index]}`, text(`the ${ORDINAL[index]} cell`, around(point, 22, 14))]))
                },
                purposes: ['draw a honeycomb of hexagons']
            }),
            symbol('treeBreakdown', 'Breakdown tree', 'Break one item into three parts and a detail under each', [130, 86], {
                connectors: path(['M 0 -25 L 0 -16', `M ${BRANCH_X[0]} -8 L ${BRANCH_X[0]} -16 L ${BRANCH_X[2]} -16 L ${BRANCH_X[2]} -8 M 0 -16 L 0 -8`, ...BRANCH_X.map((x) => `M ${x} 10 L ${x} 21`)].join(' '), ink),
                outline: box(48, 18, BODY, { cy: -34, radius: 4 }),
                branches: group(0, 0, Object.fromEntries(BRANCH_X.map((x, index) => [`branch${LETTERS[index]}`, box(40, 18, BODY, { cx: x, cy: 1, radius: 4 })]))),
                leaves: group(0, 0, Object.fromEntries(BRANCH_X.map((x, index) => [`leaf${LETTERS[index]}`, box(40, 18, BODY, { cx: x, cy: 30, radius: 9 })])))
            }, {
                layers: { connectors: 1, branches: 2, leaves: 3 },
                texts: {
                    root: text('the whole', around([0, -34], 44, 14)),
                    ...Object.fromEntries(BRANCH_X.map((x, index) => [`branch${LETTERS[index]}`, text(`the ${ORDINAL[index]} part`, around([x, 1], 36, 14))])),
                    ...Object.fromEntries(BRANCH_X.map((x, index) => [`leaf${LETTERS[index]}`, text(`the ${ORDINAL[index]} detail`, around([x, 30], 36, 14))]))
                },
                purposes: ['draw a breakdown tree of parts']
            })
        ];
    })()
});
