// The hand family (docs/design/scene-org.md): a wrist and five fingers of three bones, the fingers up (+y) and the
// palm to the front (+z) at rest, the thumb out to +x, and the gestures every hand plays.
import { along, bodyOf, cycle, figure, n, posed, skeleton, wave } from './kit.mjs';

const FINGERS = { index: [0.03, 0.045], middle: [0.01, 0.05], ring: [-0.01, 0.046], little: [-0.03, 0.038] };

/** A hand 0.2 m tall: the wrist from the origin up, four fingers up from its tail, the thumb up and out */
function handBones() {
    const bones = { wrist: [undefined, [0, 0, 0], [0, 0.09, 0]] };
    for (const [finger, [x, length]] of Object.entries(FINGERS)) {
        let y = 0.09;
        for (let i = 1; i <= 3; i += 1) {
            const part = length * [0.42, 0.33, 0.25][i - 1];
            bones[`${finger}${i}`] = [i === 1 ? 'wrist' : `${finger}${i - 1}`, [x, y, 0], [x, y + part, 0]];
            y += part;
        }
    }
    let at = [0.035, 0.025, 0.01];
    for (let i = 1; i <= 3; i += 1) {
        const part = [0.03, 0.022, 0.018][i - 1] / Math.SQRT2;
        const next = [at[0] + part, at[1] + part, at[2]];
        bones[`thumb${i}`] = [i === 1 ? 'wrist' : `thumb${i - 1}`, at, next];
        at = next;
    }
    return bones;
}

const shape = () => {
    const out = { wrist: [[0.016, 0.045], [0.018, 0.05]] };
    for (const finger of Object.keys(FINGERS)) for (let i = 1; i <= 3; i += 1) out[`${finger}${i}`] = [0.009 - i * 0.0006, 0.008 - i * 0.0008];
    for (let i = 1; i <= 3; i += 1) out[`thumb${i}`] = [0.011 - i * 0.0008, 0.01 - i * 0.001];
    return out;
};

const skin = { bones: skeleton(handBones()) };

export const figures = [figure({
    family: 'hand',
    name: n('hand', 'hand'),
    title: 'Hand',
    summary: 'a plain hand, 0.2 m, rigged to the hand family: gestures, grips and pointing',
    purposes: ['animate a hand gesture', 'close-up of a hand gripping', 'hand that points or waves', 'rigged hand in a 3D scene'],
    skin,
    geometry: bodyOf(skin, shape(), 8),
    material: 'skin',
    look: undefined,
    attach: { palm: ['wrist', [0, 0.06, 0.03]], fingertip: ['index3', skin.bones.index3.tail] }
})];

/** Every finger's three bones curled by the angles, the thumb by its own */
const curl = (angles, thumb = [0, 0, 0], skip = []) => {
    const pose = {};
    for (const finger of Object.keys(FINGERS)) if (!skip.includes(finger)) angles.forEach((a, i) => { pose[`${finger}${i + 1}`] = [a, 0, 0]; });
    thumb.forEach((a, i) => { pose[`thumb${i + 1}`] = [a, 0, -a / 2]; });
    return pose;
};
const open = curl([0, 0, 0]);

export const clips = {
    open: posed('hand', { duration: 400 }, [[0, curl([60, 70, 50], [30, 30, 20])], [1, open]]),
    fist: posed('hand', { duration: 400 }, [[0, open], [1, curl([85, 95, 70], [40, 50, 30])]]),
    point: posed('hand', { duration: 400 }, [[0, open], [1, { ...curl([85, 95, 70], [40, 40, 20], ['index']), index1: [0, 0, 0], index2: [0, 0, 0], index3: [0, 0, 0] }]]),
    grip: posed('hand', { duration: 400 }, [[0, open], [1, curl([45, 50, 35], [25, 30, 20])]]),
    pinch: posed('hand', { duration: 400 }, [[0, open], [1, { ...curl([20, 20, 10], [35, 30, 20]), index1: [45, 0, 0], index2: [45, 0, 0], index3: [30, 0, 0] }]]),
    thumbsUp: posed('hand', { duration: 500 }, [[0, open], [1, { ...curl([85, 95, 70]), wrist: [0, 0, 90], thumb1: [0, 0, 20], thumb2: [0, 0, 0], thumb3: [0, 0, 0] }]]),
    wave: cycle('hand', { duration: 900, steps: 6 }, (t) => ({ wrist: [0, 0, 20 * wave(t)], ...curl([5 + 5 * wave(t, 0.2), 5, 0]) }))
};

