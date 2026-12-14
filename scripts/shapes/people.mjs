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
            // One outline: the palm, four splayed fingers and the thumb out to the left
            outline: path('M -9 31 C -11 26 -12 22 -14 18 C -18 13 -23 7 -26 1 A 4.5 4.5 0 0 1 -18.6 -4.2 C -16.4 -1.5 -14.8 0.5 -13.5 1.5 L -14.5 -24 A 4.3 4.3 0 0 1 -5.9 -24.4 L -5 -9 L -4.3 -9 L -4.3 -30 A 4.3 4.3 0 0 1 4.3 -30 L 4.3 -9 L 5 -9 L 6 -26.4 A 4.3 4.3 0 0 1 14.6 -26 L 13.6 -7 L 14.4 -6.5 L 16.6 -18.6 A 3.8 3.8 0 0 1 24 -17.2 L 21.5 2 C 20.5 12 19 20 17 31 Z', BODY),
            cuff: box(28, 8, BODY, { cx: 4, cy: 34, radius: 2 }),
            creases: path('M -12 12 Q -6 16 0 14 M 2 4 Q 9 6 14 3', { ...ink, strokeWidth: 1.2 }),
            motion: path('M -31 -26 Q -37 -18 -31 -10 M 31 -32 Q 37 -24 31 -16', ink)
        }, { layers: { cuff: 2, creases: 3, motion: 3 } }),
        symbol('handPoint', 'Pointing hand', 'Draw a hand pointing the way or at a detail', [84, 44], {
            cuff: box(10, 30, BODY, { cx: -36, cy: 3, radius: 2 }),
            // The back of the hand with the index finger out to the right and three fingers curled under it
            outline: group(0, 0, {
                hand: path('M -31 -9 C -25 -13 -17 -13 -9 -11.5 L 35 -11.5 A 4.5 4.5 0 0 1 35 -2.5 L 3 -2.5 A 3.6 3.6 0 0 1 3 4.7 A 3.6 3.6 0 0 1 3 11.9 A 3.6 3.6 0 0 1 1 19 C -9 21 -21 21 -31 16 Z', BODY),
                thumb: path('M -22 -6 C -15 -9 -7 -8 -1 -5.5 A 3 3 0 0 1 -2 0.5 C -9 0.5 -16 0 -22 -1 Z', BODY)
            }),
            folds: path('M -6 4.7 L 3 4.7 M -6 11.9 L 3 11.9', ink)
        }, { layers: { cuff: 2, folds: 3 } }),
        symbol('thumbsUp', 'Thumbs up', 'Draw a thumbs up for approval or a good job', [64, 72], {
            cuff: box(10, 34, BODY, { cx: -27, cy: 17, radius: 2 }),
            // The fist with its thumb up: the thumb rises from the top left, the four curled fingers bulge to the right
            outline: path('M -22 35 L -22 -2 L -19 -4 L -19 -29 A 5.5 5.5 0 0 1 -8 -29 L -8 -6 C -8 -4 -6 -3 -4 -3 L 11 -3 A 4.5 4.5 0 0 1 11 6 A 4.5 4.5 0 0 1 11 15 A 4.5 4.5 0 0 1 11 24 A 4.5 4.5 0 0 1 9 33 C 9 34 8 35 6 35 Z', BODY),
            folds: path('M -2 6 L 11 6 M -2 15 L 11 15 M -2 24 L 11 24 M -19 -4 Q -13 -1 -8 -4', ink)
        }, { layers: { cuff: 2, folds: 3 } }),
        symbol('handshake', 'Handshake', 'Draw a handshake for a deal or a partnership', [84, 40], {
            sleeves: group(0, 0, {
                left: box(10, 24, BODY, { cx: -37, cy: 5.5, radius: 2 }),
                right: box(10, 26, BODY, { cx: 37, cy: 1, radius: 2 })
            }),
            // The right hand reaches in from the right, under; the left hand closes over it, its curled fingers to the right,
            // and the right thumb lies across its back
            under: box(41, 24, BODY, { cx: 12.5, cy: 0, radius: 7 }),
            outline: path('M -32 -5 C -20 -7 -8 -8 2 -8 L 10 -8 A 3.125 3.125 0 0 1 10 -1.75 A 3.125 3.125 0 0 1 10 4.5 A 3.125 3.125 0 0 1 10 10.75 A 3.125 3.125 0 0 1 8.5 17 C -6 18 -20 18 -32 16 Z', BODY),
            grip: path('M 15 -12 C 8 -13 0 -12.5 -6 -10.5 A 2.6 2.6 0 0 0 -5 -5.3 C 1 -6 8 -6.2 15 -6.2 Z', BODY),
            fingers: path('M 2 -1.75 L 10 -1.75 M 2 4.5 L 10 4.5 M 2 10.75 L 10 10.75', ink)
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
