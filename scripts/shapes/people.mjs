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
            // One outline: a broad palm, four fingers side by side and the thumb out to the left
            outline: path('M -10 31 C -12 26 -14 22 -15 18 C -20 14 -27 8 -30 2 C -32 -2 -27 -7 -22.5 -3.5 C -20 -1.5 -18 1.5 -16 4 L -16 -25 C -16 -31 -7 -31 -7 -25 L -7 -29 C -7 -35 2 -35 2 -29 L 2 -26 C 2 -32 11 -32 11 -26 L 11 -19 C 11 -25 20 -25 20 -19 L 20 8 C 20 16 18 24 14 31 Z', BODY),
            cuff: box(30, 8, BODY, { cx: 2, cy: 34, radius: 2 }),
            creases: path('M -7 -25 L -7 -7 M 2 -26 L 2 -6 M 11 -19 L 11 -5 M -15 18 C -10 14 -6 13 -2 14', ink),
            motion: path('M -33 -26 Q -39 -18 -33 -10 M 27 -30 Q 33 -22 27 -14', ink)
        }, { layers: { cuff: 2, creases: 3, motion: 3 } }),
        symbol('handPoint', 'Pointing hand', 'Draw a hand pointing the way or at a detail', [84, 44], {
            cuff: box(10, 28, BODY, { cx: -37, cy: 3, radius: 2 }),
            // The back of the hand with the index finger out to the right, three fingers curled under it and the thumb's edge
            // across them
            outline: path('M -32 -8 C -26 -13 -18 -14 -10 -13 L 30 -13 C 35 -13 37 -10 37 -7.5 C 37 -5 35 -2 30 -2 L 3 -2 C 9.4 -2 11 0.31000000000000005 11 1.85 C 11 4.16 8.6 5.7 3 5.7 C 9.4 5.7 11 8.01 11 9.55 C 11 11.86 8.6 13.4 3 13.4 C 9.4 13.4 11 15.71 11 17.25 C 11 19.560000000000002 8.6 21.1 1 21.1 C -8 23 -22 22 -32 15 Z', BODY),
            folds: path('M -3 5.7 L 11 5.7 M -3 13.4 L 11 13.4 M -22 -3 C -12 -6 -2 -5 3 -2', ink)
        }, { layers: { cuff: 2, folds: 3 } }),
        symbol('thumbsUp', 'Thumbs up', 'Draw a thumbs up for approval or a good job', [64, 72], {
            cuff: box(10, 34, BODY, { cx: -27, cy: 17, radius: 2 }),
            // The fist with its thumb up: the thumb rises from the top left, the four curled fingers bulge to the right
            outline: path('M -22 34 L -22 2 C -22 -2 -20 -4 -17 -5 L -17 -27 C -17 -34.5 -5 -34.5 -5 -27 L -5 -8 C -5 -5 -3 -3 0 -3 L 10 -3 C 15.2 -3 16.5 -0.2250000000000001 16.5 1.625 C 16.5 4.4 14.55 6.25 10 6.25 C 15.2 6.25 16.5 9.025 16.5 10.875 C 16.5 13.65 14.55 15.5 10 15.5 C 15.2 15.5 16.5 18.275 16.5 20.125 C 16.5 22.9 14.55 24.75 10 24.75 C 15.2 24.75 16.5 27.525 16.5 29.375 C 16.5 32.15 14.55 34 8 34 Z', BODY),
            folds: path('M 0 6.25 L 15 6.25 M 0 15.5 L 15 15.5 M 0 24.75 L 15 24.75 M -17 -5 Q -11 -2 -5 -6', ink)
        }, { layers: { cuff: 2, folds: 3 } }),
        symbol('handshake', 'Handshake', 'Draw a handshake for a deal or a partnership', [84, 40], {
            sleeves: group(0, 0, {
                left: box(10, 24, BODY, { cx: -37, cy: 5.5, radius: 2 }),
                right: box(10, 26, BODY, { cx: 37, cy: 0, radius: 2 })
            }),
            // The right hand reaches in from the right, under; the left hand closes over it, its curled fingers to the right,
            // and the right thumb lies across its back
            under: path('M 32 -13 C 20 -14 6 -13 -4 -10 C -8 -9 -10 -6 -10 -2 L -10 12 L 32 12 Z', BODY),
            outline: path('M -32 -5 C -22 -7 -10 -8 0 -8 L 6 -8 C 10.4 -8 11.5 -6.125 11.5 -4.875 C 11.5 -3 9.85 -1.75 6 -1.75 C 10.4 -1.75 11.5 0.125 11.5 1.375 C 11.5 3.25 9.85 4.5 6 4.5 C 10.4 4.5 11.5 6.375 11.5 7.625 C 11.5 9.5 9.85 10.75 6 10.75 C 10.4 10.75 11.5 12.625 11.5 13.875 C 11.5 15.75 9.85 17 4 17 C -6 19 -20 18 -32 16 Z', BODY),
            grip: path('M 20 -13 C 12 -14 2 -13 -4 -11 C -8 -10 -8 -5 -4 -5 C 4 -6 12 -6.5 20 -6.5 Z', BODY),
            fingers: path('M 0 -1.75 L 11.5 -1.75 M 0 4.5 L 11.5 4.5 M 0 10.75 L 11.5 10.75', ink)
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
