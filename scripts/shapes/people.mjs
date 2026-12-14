// People: simple generic figures and hands as flat clip art for slides, posters and infographics. A figure is a round
// head, a rounded body and rounded limbs; no faces. Each shape is two to five parts a duotone or tritone scheme colours
// apart: the figure's body, its head and props, and the small details.
import { ROLE, box, dot, group, lines, notation, paint, path, symbol, text } from './kit.mjs';
import { fit } from './trace.mjs';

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

// The hands are traced from Twemoji (https://github.com/jdecked/twemoji), its graphics © Twitter, Inc and other
// contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): the waving hand (1f44b), backhand index
// pointing right (1f449), thumbs up (1f44d) and handshake (1f91d). Changed: drawn in this kit's colours with outlines.
// Each is path data in the emoji's 36 × 36 box, fitted to the shape's units.
const twemoji = {
    wave: {
        back: 'M4.861 9.147c.94-.657 2.357-.531 3.201.166l-.968-1.407c-.779-1.111-.5-2.313.612-3.093 1.112-.777 4.263 1.312 4.263 1.312-.786-1.122-.639-2.544.483-3.331 1.122-.784 2.67-.513 3.456.611l10.42 14.72L25 31l-11.083-4.042L4.25 12.625c-.793-1.129-.519-2.686.611-3.478z',
        hand: 'M2.695 17.336s-1.132-1.65.519-2.781c1.649-1.131 2.78.518 2.78.518l5.251 7.658c.181-.302.379-.6.6-.894L4.557 11.21s-1.131-1.649.519-2.78c1.649-1.131 2.78.518 2.78.518l6.855 9.997c.255-.208.516-.417.785-.622L7.549 6.732s-1.131-1.649.519-2.78c1.649-1.131 2.78.518 2.78.518l7.947 11.589c.292-.179.581-.334.871-.498L12.238 4.729s-1.131-1.649.518-2.78c1.649-1.131 2.78.518 2.78.518l7.854 11.454 1.194 1.742c-4.948 3.394-5.419 9.779-2.592 13.902.565.825 1.39.26 1.39.26-3.393-4.949-2.357-10.51 2.592-13.903L24.515 8.62s-.545-1.924 1.378-2.47c1.924-.545 2.47 1.379 2.47 1.379l1.685 5.004c.668 1.984 1.379 3.961 2.32 5.831 2.657 5.28 1.07 11.842-3.94 15.279-5.465 3.747-12.936 2.354-16.684-3.11L2.695 17.336z',
        motion: 'M12 32.042C8 32.042 3.958 28 3.958 24c0-.553-.405-1-.958-1s-1.042.447-1.042 1C1.958 30 6 34.042 12 34.042c.553 0 1-.489 1-1.042s-.447-.958-1-.958zM7 34c-3 0-5-2-5-5 0-.553-.447-1-1-1s-1 .447-1 1c0 4 3 7 7 7 .553 0 1-.447 1-1s-.447-1-1-1zM24 2c-.552 0-1 .448-1 1s.448 1 1 1c4 0 8 3.589 8 8 0 .552.448 1 1 1s1-.448 1-1c0-5.514-4-10-10-10zM29 .042c-.552 0-1 .406-1 .958s.448 1.042 1 1.042c3 0 4.958 2.225 4.958 4.958 0 .552.489 1 1.042 1s.958-.448.958-1C35.958 3.163 33 .042 29 .042z'
    },
    point: {
        hand: 'M15.856 31s2.394-.208 3.068-1.792c.697-1.639-.622-2.309-.622-2.309s1.914.059 2.622-1.941c.668-1.885-.958-2.75-.958-2.75s1.871-.307 2.417-2.292C22.842 18.245 21.216 17 21.216 17h12.208c.959 0 2.575-.542 2.576-2.543.002-2-1.659-2.457-2.576-2.457h-20.5c-1 0-1-1 0-1h2.666c3.792 0 6.143-2.038 6.792-2.751.65-.713.979-1.667.734-2.82-.415-1.956-1.92-1.529-3.197-.975-3.078 1.337-7.464 2.254-9.538 2.533C4.523 7.778.006 12.796 0 18.871-.004 25.497 5.298 30.995 11.924 31h3.932z'
    },
    thumb: {
        hand: 'M34.956 17.916c0-.503-.12-.975-.321-1.404-1.341-4.326-7.619-4.01-16.549-4.221-1.493-.035-.639-1.798-.115-5.668.341-2.517-1.282-6.382-4.01-6.382-4.498 0-.171 3.548-4.148 12.322-2.125 4.688-6.875 2.062-6.875 6.771v10.719c0 1.833.18 3.595 2.758 3.885C8.195 34.219 7.633 36 11.238 36h18.044c1.838 0 3.333-1.496 3.333-3.334 0-.762-.267-1.456-.698-2.018 1.02-.571 1.72-1.649 1.72-2.899 0-.76-.266-1.454-.696-2.015 1.023-.57 1.725-1.649 1.725-2.901 0-.909-.368-1.733-.961-2.336.757-.611 1.251-1.535 1.251-2.581z',
        folds: 'M23.02 21.249h8.604c1.17 0 2.268-.626 2.866-1.633.246-.415.109-.952-.307-1.199-.415-.247-.952-.108-1.199.307-.283.479-.806.775-1.361.775h-8.81c-.873 0-1.583-.71-1.583-1.583s.71-1.583 1.583-1.583H28.7c.483 0 .875-.392.875-.875s-.392-.875-.875-.875h-5.888c-1.838 0-3.333 1.495-3.333 3.333 0 1.025.475 1.932 1.205 2.544-.615.605-.998 1.445-.998 2.373 0 1.028.478 1.938 1.212 2.549-.611.604-.99 1.441-.99 2.367 0 1.12.559 2.108 1.409 2.713-.524.589-.852 1.356-.852 2.204 0 1.838 1.495 3.333 3.333 3.333h5.484c1.17 0 2.269-.625 2.867-1.632.247-.415.11-.952-.305-1.199-.416-.245-.953-.11-1.199.305-.285.479-.808.776-1.363.776h-5.484c-.873 0-1.583-.71-1.583-1.583s.71-1.583 1.583-1.583h6.506c1.17 0 2.27-.626 2.867-1.633.247-.416.11-.953-.305-1.199-.419-.251-.954-.11-1.199.305-.289.487-.799.777-1.363.777h-7.063c-.873 0-1.583-.711-1.583-1.584s.71-1.583 1.583-1.583h8.091c1.17 0 2.269-.625 2.867-1.632.247-.415.11-.952-.305-1.199-.417-.246-.953-.11-1.199.305-.289.486-.799.776-1.363.776H23.02c-.873 0-1.583-.71-1.583-1.583s.709-1.584 1.583-1.584z'
    },
    shake: {
        under: 'M16.428 30.331a2.31 2.31 0 0 0 3.217-.568.798.798 0 0 0-.197-1.114l-1.85-1.949 4.222 2.955a1.497 1.497 0 0 0 2.089-.369 1.5 1.5 0 0 0-.369-2.089l-3.596-3.305 5.375 3.763a1.497 1.497 0 0 0 2.089-.369 1.5 1.5 0 0 0-.369-2.089l-4.766-4.073 5.864 4.105a1.497 1.497 0 0 0 2.089-.369 1.5 1.5 0 0 0-.369-2.089L4.733 11.194l-3.467 5.521c-.389.6-.283 1.413.276 1.891l7.786 6.671c.355.304.724.591 1.107.859l5.993 4.195z',
        hand: 'M29.802 21.752 18.5 13.601l-.059-.08.053-.08.053-.053.854.469c.958.62 3.147 1.536 4.806 1.536 1.135 0 1.815-.425 2.018-1.257a1.409 1.409 0 0 0-1.152-1.622 6.788 6.788 0 0 1-2.801-1.091l-.555-.373c-.624-.421-1.331-.898-1.853-1.206-.65-.394-1.357-.585-2.163-.585-1.196 0-2.411.422-3.585.83l-1.266.436a5.18 5.18 0 0 1-1.696.271c-1.544 0-3.055-.586-4.516-1.152l-.147-.058a1.389 1.389 0 0 0-1.674.56L1.35 15.669a1.357 1.357 0 0 0 .257 1.761l7.785 6.672c.352.301.722.588 1.1.852l6.165 4.316a2 2 0 0 0 2.786-.491.803.803 0 0 0-.196-1.115l-1.833-1.283a.424.424 0 0 1-.082-.618.422.422 0 0 1 .567-.075l3.979 2.785a1.4 1.4 0 0 0 1.606-2.294l-3.724-2.606a.424.424 0 0 1-.082-.618.423.423 0 0 1 .567-.075l5.132 3.593a1.4 1.4 0 0 0 1.606-2.294l-4.868-3.407a.42.42 0 0 1-.081-.618.377.377 0 0 1 .506-.066l5.656 3.959a1.4 1.4 0 0 0 1.606-2.295z',
        knuckles: 'M16.536 27.929c-.07.267-.207.498-.389.681l-1.004.996a1.494 1.494 0 0 1-1.437.396 1.5 1.5 0 0 1-.683-2.512l1.004-.996a1.494 1.494 0 0 1 1.437-.396 1.502 1.502 0 0 1 1.072 1.831zM5.992 23.008l1.503-1.497a1.5 1.5 0 0 0-.444-2.429 1.495 1.495 0 0 0-1.674.31l-1.503 1.497a1.5 1.5 0 0 0 .445 2.429 1.496 1.496 0 0 0 1.673-.31zm5.204.052a1.5 1.5 0 1 0-2.122-2.118L6.072 23.94a1.5 1.5 0 1 0 2.122 2.118l3.002-2.998zm2.25 3a1.5 1.5 0 0 0-.945-2.555 1.489 1.489 0 0 0-1.173.44L9.323 25.94a1.5 1.5 0 0 0 .945 2.556c.455.036.874-.141 1.173-.44l2.005-1.996zm16.555-4.137.627-.542-6.913-10.85-12.27 1.985a1.507 1.507 0 0 0-1.235 1.737c.658 2.695 6.003.693 8.355-.601l11.436 8.271z',
        grip: 'M16.536 26.929c-.07.267-.207.498-.389.681l-1.004.996a1.494 1.494 0 0 1-1.437.396 1.5 1.5 0 0 1-.683-2.512l1.004-.996a1.494 1.494 0 0 1 1.437-.396 1.502 1.502 0 0 1 1.072 1.831zM5.992 22.008l1.503-1.497a1.5 1.5 0 0 0-.444-2.429 1.497 1.497 0 0 0-1.674.31l-1.503 1.497a1.5 1.5 0 0 0 .445 2.429 1.496 1.496 0 0 0 1.673-.31zm5.204.052a1.5 1.5 0 1 0-2.122-2.118L6.072 22.94a1.5 1.5 0 1 0 2.122 2.118l3.002-2.998zm2.25 3a1.5 1.5 0 0 0-.945-2.555 1.489 1.489 0 0 0-1.173.44L9.323 24.94a1.5 1.5 0 0 0 .945 2.556c.455.036.874-.141 1.173-.44l2.005-1.996zm21.557-7.456a1.45 1.45 0 0 0 .269-1.885l-.003-.005-3.467-6.521a1.488 1.488 0 0 0-1.794-.6c-1.992.771-4.174 1.657-6.292.937l-1.098-.377c-1.948-.675-4.066-1.466-6-.294-.695.409-1.738 1.133-2.411 1.58a6.873 6.873 0 0 1-2.762 1.076 1.502 1.502 0 0 0-1.235 1.737c.613 2.512 5.3.908 7.838-.369a.968.968 0 0 1 1.002.081l11.584 8.416 4.369-3.776z'
    }
};
/** A traced part: its emoji path data at twice the size, shifted by [dx, dy] */
const traced = (d, dx, dy, look = BODY) => path(fit(d, 2, dx, dy), look);
const detail = { ...paint.solid() };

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
        symbol('handWave', 'Waving hand', 'Draw an open waving hand for a greeting', [72, 72], {
            // The fingers' backs behind, the open hand, and the motion marks
            back: traced(twemoji.wave.back, -36, -36),
            outline: traced(twemoji.wave.hand, -36, -36),
            motion: traced(twemoji.wave.motion, -36, -36, detail)
        }, { layers: { back: 2, motion: 3 } }),
        symbol('handPoint', 'Pointing hand', 'Draw a hand pointing the way or at a detail', [72, 56], {
            // The back of the hand with the index finger out to the right
            outline: traced(twemoji.point.hand, -36, -36)
        }),
        symbol('thumbsUp', 'Thumbs up', 'Draw a thumbs up for approval or a good job', [72, 72], {
            // The fist with its thumb up, and the curled fingers' edges
            outline: traced(twemoji.thumb.hand, -36, -36),
            folds: traced(twemoji.thumb.folds, -36, -36, detail)
        }, { layers: { folds: 3 } }),
        symbol('handshake', 'Handshake', 'Draw a handshake for a deal or a partnership', [72, 50], {
            // The far hand, the near hand, the far hand's knuckles and wrist, and the hand clasping over them
            under: traced(twemoji.shake.under, -36, -38),
            outline: traced(twemoji.shake.hand, -36, -38),
            knuckles: traced(twemoji.shake.knuckles, -36, -38, detail),
            grip: traced(twemoji.shake.grip, -36, -38)
        }, { layers: { under: 2, knuckles: 3, grip: 2 } }),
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
