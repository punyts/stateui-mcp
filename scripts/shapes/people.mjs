// People: simple generic figures and hands as flat clip art for slides, posters and infographics. A figure is a round
// head, a rounded body and rounded limbs; no faces. Each shape is two to five parts a duotone or tritone scheme colours
// apart: the figure's body, its head and props, and the small details.
import { ROLE, box, dot, group, lines, notation, paint, path, symbol, text } from './kit.mjs';

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };

/** A limb of length `len` and width `w` hanging from its joint at [x, y], turned by `angle` degrees (positive swings it to the left) */
const limb = (x, y, len, w, angle = 0) => group(x, y, { limb: box(w, len, BODY, { cy: len / 2 - w / 4, radius: w / 2 }) }, angle);

/** A rounded limb along the points, `w` wide: an outlined stroke (a border-coloured line under a surface-coloured one) */
function stroke(points, w = 9) {
    const line = (colour, width) => lines(points, { fill: 'transparent', stroke: colour, strokeWidth: width, cap: 'round', join: 'round' });
    return group(0, 0, { edge: line(ROLE.border, w), core: line(ROLE.surface, w - 3) });
}

/**
 * Flesh drawn as outlined strokes: each piece [d, w] is path data drawn `w` wide with round ends and its closed subpaths
 * filled; every piece's border-coloured pass goes under every piece's surface-coloured one, so the palm and the fingers
 * join into one outline with no seams
 */
function flesh(...pieces) {
    const look = (colour, width) => ({ fill: colour, stroke: colour, strokeWidth: width, cap: 'round', join: 'round' });
    const pass = (colour, less) => group(0, 0, Object.fromEntries(pieces.map(([d, w], index) => [`p${index + 1}`, path(d, look(colour, w - less))])));
    return group(0, 0, { edge: pass(ROLE.border, 0), core: pass(ROLE.surface, 3) });
}

const num = (value) => Math.round(value * 10) / 10;
/** Straight fingers as path data, each [from, to] a centre line */
const bones = (fingers) => fingers.map(([[x1, y1], [x2, y2]]) => `M ${num(x1)} ${num(y1)} L ${num(x2)} ${num(y2)}`).join(' ');
/** A closed outline (a palm) through the points, as path data */
const pad = (points) => `M ${points.map(([x, y]) => `${num(x)} ${num(y)}`).join(' L ')} Z`;
/** A finger from its knuckle at [x, y], `len` long, leaning `angle` degrees clockwise from straight up */
const finger = ([x, y], len, angle) => [[x, y], [x + len * Math.sin((angle * Math.PI) / 180), y - len * Math.cos((angle * Math.PI) / 180)]];

/**
 * The lines between fingers `w` wide where they still touch: along the middle of each neighbouring pair, from near the
 * knuckles to where their outlines part
 */
function splits(fingers, w = 10, from = 0.15) {
    const at = ([[x1, y1], [x2, y2]], t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    return fingers.slice(1).map((next, index) => {
        const last = fingers[index];
        const gap = (t) => Math.hypot(at(last, t)[0] - at(next, t)[0], at(last, t)[1] - at(next, t)[1]);
        let t = 1;
        for (let step = 0; step <= 100; step += 1) if (gap(step / 100) >= w) { t = step / 100; break; }
        const mid = (u) => [(at(last, u)[0] + at(next, u)[0]) / 2, (at(last, u)[1] + at(next, u)[1]) / 2];
        const [a, b] = [mid(from), mid(t)];
        return `M ${num(a[0])} ${num(a[1])} L ${num(b[0])} ${num(b[1])}`;
    }).join(' ');
}

/**
 * A standing figure centred on [x, y] at `s` times 36 × 80: its limbs (arms and legs, turned by `arms` and `legs`), its
 * torso and its head
 */
function figure(x, y, s = 1, { arms = [10, -10], legs = [3, -3] } = {}) {
    const k = (value) => value * s;
    return {
        limbs: group(x, y, {
            legL: limb(k(-5.5), k(4), k(36), k(8.5), legs[0]),
            legR: limb(k(5.5), k(4), k(36), k(8.5), legs[1]),
            armL: limb(k(-12), k(-16), k(25), k(6.5), arms[0]),
            armR: limb(k(12), k(-16), k(25), k(6.5), arms[1])
        }),
        torso: box(k(24), k(30), BODY, { cx: x, cy: y + k(-6), radius: k(8) }),
        head: dot(k(9), BODY, { cx: x, cy: y + k(-31) })
    };
}

/** A head and shoulders (a bust) whose shoulders' bottom is at y + 16 and head is r × s, centred across on x */
function bust(x, y, s = 1) {
    const k = (value) => Math.round(value * s * 10) / 10;
    return {
        shoulders: path(`M ${x - k(18)} ${y + k(16)} L ${x - k(18)} ${y + k(4)} Q ${x - k(18)} ${y - k(6)} ${x - k(8)} ${y - k(6)} L ${x + k(8)} ${y - k(6)} Q ${x + k(18)} ${y - k(6)} ${x + k(18)} ${y + k(4)} L ${x + k(18)} ${y + k(16)} Z`, BODY),
        head: dot(k(10), BODY, { cx: x, cy: y - k(19) })
    };
}

// The hands: palm and fingers in one outline (flesh), the parts in front of it (a thumb, the other hand) each their own
const wave = {
    fingers: [finger([-11, -4], 20, -14), finger([-3, -6], 24, -5), finger([5, -6], 23, 4), finger([12.5, -3], 18, 14)],
    thumb: [[-9, 9], [-23, -5]]
};
const thumbUp = {
    curled: [[[-4, 1], [16, 1]], [[-4, 10.5], [15, 10.5]], [[-4, 20], [13.5, 20]], [[-4, 29.5], [11.5, 29.5]]],
    thumb: [[-9, -2], [-12, -22]]
};
const point = {
    index: [[-6, -10], [28, -10]],
    curled: [[[-6, -1], [6, -1]], [[-6, 8], [5, 8]], [[-6, 17], [3, 17]]],
    thumb: [[-19, -14], [-3, -15]]
};
const shake = {
    front: [[[-8, -8], [-8, 12]], [[0, -8], [0, 14]], [[8, -8], [8, 13]], [[15.5, -7], [15.5, 9]]],
    grip: [[26, -8], [12, -12]]
};

const standing = figure(0, 0);
const waving = figure(0, 0, 1, { arms: [10, -150], legs: [3, -3] });
const walking = {
    back: group(0, 0, { leg: stroke([[0, 4], [-6, 21], [-15, 36]]), arm: stroke([[0, -14], [-7, -2], [-11, 9]], 7.5) }),
    front: group(0, 0, { leg: stroke([[0, 4], [8, 20], [10, 37]]), arm: stroke([[0, -14], [8, -3], [15, 4]], 7.5) }),
    torso: stroke([[0, 4], [0, -14]], 16),
    head: dot(9, BODY, { cx: 1, cy: -29 })
};
const presenter = figure(-30, 0, 1, { arms: [8, -128], legs: [3, -3] });
const [adultA, adultB, child] = [figure(-24, 0, 1, { arms: [8, -18] }), figure(24, 0, 1, { arms: [18, -8] }), figure(0, 12, 0.7, { arms: [36, -36] })];
const [teamL, teamR, teamM] = [bust(-22, 6, 0.85), bust(22, 6, 0.85), bust(0, 12, 1)];
const speaker = bust(-22, 18, 1);
const thinker = bust(-10, 20, 1.05);

export default notation({
    key: 'people',
    short: 'People',
    title: 'People and gestures',
    industries: ['all'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['add a simple figure of a person to a slide', 'illustrate a team, a role or a gesture'],
    shapes: [
        symbol('personStanding', 'Person standing', 'Draw a standing person for a role or a user', [36, 80], {
            outline: standing.torso,
            limbs: standing.limbs,
            head: standing.head
        }, { layers: { limbs: 1, head: 2 } }),
        symbol('personSitting', 'Person sitting', 'Draw a person sitting on a chair', [56, 80], {
            chair: group(0, 0, {
                back: box(5, 38, BODY, { cx: -21, cy: -8, radius: 2 }),
                legs: path('M -18 14 L -18 40 M 8 14 L 8 40', paint.line(3))
            }),
            outline: group(0, 0, {
                shin: limb(20, 4, 34, 8.5, 0),
                foot: box(12, 6, BODY, { cx: 24, cy: 37, radius: 3 }),
                thigh: limb(-8, 4, 30, 9.5, -90),
                torso: box(16, 30, BODY, { cx: -9, cy: -10, radius: 7 }),
                arm: stroke([[-8, -17], [-6, -3], [8, -1]], 7.5)
            }),
            seat: box(34, 6, BODY, { cx: -5, cy: 12, radius: 2 }),
            head: dot(9, BODY, { cx: -7, cy: -33 })
        }, { layers: { chair: 3, seat: 3, head: 2 } }),
        symbol('personWalking', 'Person walking', 'Draw a walking person for a journey or progress', [48, 80], {
            back: walking.back,
            outline: walking.torso,
            front: walking.front,
            head: walking.head,
            ground: path('M -22 41 L -12 41 M -5 41 L 5 41 M 12 41 L 22 41', ink)
        }, { layers: { back: 1, front: 1, head: 2, ground: 3 } }),
        symbol('personPresenting', 'Person presenting', 'Draw a person presenting at a board', [100, 80], {
            board: group(0, 0, {
                legs: path('M 26 5 L 14 40 M 26 5 L 38 40', paint.line(2.5)),
                panel: box(54, 38, BODY, { cx: 26, cy: -14, radius: 2 })
            }),
            outline: presenter.torso,
            limbs: presenter.limbs,
            head: presenter.head
        }, { layers: { board: 3, limbs: 1, head: 2 }, texts: { board: text('the board', [[1, -31], [51, 3]]) } }),
        symbol('personWaving', 'Person waving', 'Draw a person waving hello or goodbye', [56, 80], {
            outline: waving.torso,
            limbs: waving.limbs,
            head: waving.head,
            wave: path('M 22 -50 Q 28 -44 28 -36 M 27 -55 Q 35 -46 34 -34', ink)
        }, { layers: { limbs: 1, head: 2, wave: 3 } }),
        symbol('teamOfThree', 'Team of three', 'Draw a small team of three people', [84, 56], {
            back: group(0, 0, { left: teamL.shoulders, right: teamR.shoulders, headL: teamL.head, headR: teamR.head }),
            outline: teamM.shoulders,
            head: teamM.head
        }, { layers: { back: 3, head: 2 } }),
        symbol('familyGroup', 'Family', 'Draw a family of two adults and a child', [84, 80], {
            outline: group(0, 0, { limbsA: adultA.limbs, torsoA: adultA.torso, limbsB: adultB.limbs, torsoB: adultB.torso }),
            heads: group(0, 0, { a: adultA.head, b: adultB.head }),
            child: group(0, 0, { limbs: child.limbs, torso: child.torso, head: child.head })
        }, { layers: { heads: 2, child: 3 } }),
        symbol('handWave', 'Waving hand', 'Draw an open waving hand for a greeting', [72, 76], {
            // The palm and wrist, four fingers fanned open and the thumb out to the left, in one outline
            outline: flesh([pad([[-12, -6], [13, -6], [12, 10], [7, 24], [-4, 24], [-10, 12]]), 12], [bones(wave.fingers), 11], [bones([wave.thumb]), 13]),
            creases: path(`${splits(wave.fingers, 11)} M -11 8 Q -6 13 -5 19`, ink),
            cuff: box(26, 8, BODY, { cx: 2, cy: 32, radius: 2 }),
            motion: path('M -30 -28 Q -36 -20 -30 -12 M 30 -30 Q 36 -22 30 -14', ink)
        }, { layers: { cuff: 2, creases: 3, motion: 3 } }),
        symbol('handPoint', 'Pointing hand', 'Draw a hand pointing the way or at a detail', [84, 44], {
            // The back of the hand, the index finger out to the right and three fingers curled under it, in one outline, and
            // the thumb along its top
            outline: group(0, 0, {
                hand: flesh([pad([[-30, -10], [-6, -11], [-6, 15], [-30, 15]]), 12], [bones([point.index, ...point.curled]), 11]),
                thumb: flesh([bones([point.thumb]), 11])
            }),
            folds: path(splits([point.index, ...point.curled].map(([from, to]) => [from, [Math.min(to[0], 8), to[1]]]), 11, 0.3), ink),
            cuff: box(10, 30, BODY, { cx: -36, cy: 2, radius: 2 })
        }, { layers: { cuff: 2, folds: 3 } }),
        symbol('thumbsUp', 'Thumbs up', 'Draw a thumbs up for approval or a good job', [64, 72], {
            // The fist, its four curled fingers stacked to the right and the thumb up, in one outline
            outline: flesh([pad([[-15, 0], [-4, 0], [-4, 29], [-15, 29]]), 12], [bones(thumbUp.curled), 11], [bones([thumbUp.thumb]), 14]),
            folds: path(splits(thumbUp.curled.map(([from, to]) => [from, [Math.min(to[0], 18), to[1]]]), 11, 0.3), ink),
            cuff: box(10, 36, BODY, { cx: -25, cy: 15, radius: 2 })
        }, { layers: { cuff: 2, folds: 3 } }),
        symbol('handshake', 'Handshake', 'Draw a handshake for a deal or a partnership', [84, 48], {
            // The right hand reaching in from the right
            under: flesh([pad([[-2, -7], [32, -8], [32, 8], [-2, 9]]), 12]),
            // The left hand from the left, its four fingers wrapped down over the back of the right hand
            outline: flesh([pad([[-32, -6], [-16, -10], [15, -10], [15, -6], [-12, 6], [-32, 10]]), 12], [bones(shake.front), 9.5]),
            fingers: path(splits(shake.front, 9.5, 0.15), ink),
            // The right hand's thumb across the top of the left hand
            grip: flesh([bones([shake.grip]), 11]),
            sleeves: group(0, 0, {
                left: box(10, 26, BODY, { cx: -37, cy: 2, radius: 2 }),
                right: box(10, 28, BODY, { cx: 37, cy: -0.5, radius: 2 })
            })
        }, { layers: { sleeves: 2, under: 2, grip: 2, fingers: 3 } }),
        symbol('personSpeaking', 'Person speaking', 'Draw a person speaking with a speech bubble', [96, 72], {
            outline: speaker.shoulders,
            head: speaker.head,
            bubble: path('M 0 -36 L 44 -36 Q 48 -36 48 -32 L 48 -8 Q 48 -4 44 -4 L 12 -4 L 0 6 L 4 -4 L 0 -4 Q -4 -4 -4 -8 L -4 -32 Q -4 -36 0 -36 Z', BODY)
        }, { layers: { head: 2, bubble: 3 }, texts: { speech: text('the speech bubble', [[-2, -34], [46, -6]]) } }),
        symbol('personAtDesk', 'Person at a desk', 'Draw a person working at a desk with a laptop', [100, 76], {
            chair: group(0, 0, {
                back: box(5, 34, BODY, { cx: -44, cy: -6, radius: 2 }),
                seat: box(30, 5, BODY, { cx: -30, cy: 12, radius: 2 }),
                legs: path('M -40 14 L -40 38 M -20 14 L -20 38', paint.line(3))
            }),
            outline: group(0, 0, {
                shin: limb(-8, 6, 30, 8.5, 0),
                thigh: limb(-30, 6, 24, 9, -90),
                torso: box(16, 30, BODY, { cx: -31, cy: -8, radius: 7 }),
                arm: stroke([[-30, -15], [-20, -4], [2, -4]], 7.5)
            }),
            desk: group(0, 0, {
                top: box(50, 6, BODY, { cx: 25, cy: 7, radius: 1.5 }),
                legs: path('M 4 10 L 4 38 M 46 10 L 46 38', paint.line(3))
            }),
            laptop: group(0, 0, {
                base: box(24, 4, BODY, { cx: 16, cy: 2, radius: 1 }),
                screen: group(28, 2, { panel: box(4, 26, BODY, { cy: -13, radius: 1.5 }) }, 18)
            }),
            head: dot(9, BODY, { cx: -29, cy: -30 })
        }, { layers: { chair: 3, desk: 2, laptop: 3, head: 2 } }),
        symbol('personWithIdea', 'Person with an idea', 'Draw a person with a lightbulb idea', [76, 80], {
            outline: thinker.shoulders,
            head: thinker.head,
            bulb: group(22, -22, {
                glass: path('M -5 8 L -5 5 C -5 2 -11 -1 -11 -7 A 11 11 0 1 1 11 -7 C 11 -1 5 2 5 5 L 5 8 Z', BODY),
                cap: box(11, 8, BODY, { cy: 11, radius: 2 })
            }),
            rays: path('M 22 -46 L 22 -52 M 6 -38 L 1 -42 M 38 -38 L 43 -42 M 4 -24 L -2 -24 M 40 -24 L 46 -24', ink)
        }, { layers: { head: 2, bulb: 2, rays: 3 } })
    ]
});
