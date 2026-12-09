// The bird family (docs/design/scene-org.md): a small bird and a large one on one skeleton, standing in the family's
// rest pose (body along +z, wings spread along x, legs down, feet on y 0), and the clips every bird plays.
import { along, bodyOf, both, cycle, figure, n, posed, scaledBones, skeleton, wave } from './kit.mjs';

/** The joints of a 0.3 m bird: [parent, head, tail]; each L bone gets its R twin */
const BIRD = {
    hips: [undefined, [0, 0.14, -0.04], [0, 0.15, 0]],
    spine: ['hips', [0, 0.15, 0], [0, 0.16, 0.03]],
    chest: ['spine', [0, 0.16, 0.03], [0, 0.17, 0.06]],
    neck1: ['chest', [0, 0.17, 0.06], [0, 0.21, 0.07]],
    neck2: ['neck1', [0, 0.21, 0.07], [0, 0.25, 0.075]],
    head: ['neck2', [0, 0.25, 0.075], [0, 0.255, 0.11]],
    beak: ['head', [0, 0.25, 0.11], [0, 0.245, 0.15]],
    tail: ['hips', [0, 0.14, -0.04], [0, 0.15, -0.13]],
    wingUpperL: ['chest', [0.03, 0.17, 0.04], [0.08, 0.17, 0.04]],
    wingLowerL: ['wingUpperL', [0.08, 0.17, 0.04], [0.13, 0.17, 0.03]],
    wingTipL: ['wingLowerL', [0.13, 0.17, 0.03], [0.19, 0.17, 0.02]],
    thighL: ['hips', [0.02, 0.13, 0], [0.02, 0.08, 0.005]],
    shinL: ['thighL', [0.02, 0.08, 0.005], [0.02, 0.02, 0]],
    footL: ['shinL', [0.02, 0.02, 0], [0.02, 0.01, 0.04]]
};

/** Radii along each bone; a wing is flat: [width along the body, height] */
const BIRD_SHAPE = {
    hips: [[0.035, 0.03], [0.045, 0.04]],
    spine: [[0.045, 0.04], [0.05, 0.045]],
    chest: [[0.05, 0.045], [0.04, 0.04]],
    neck1: [0.025, 0.02], neck2: [0.02, 0.02],
    head: [0.03, 0, 'ball'],
    beak: [0.01, 0],
    tail: [[0.03, 0.006], [0.045, 0.004]],
    wingUpperL: [[0.035, 0.006], [0.04, 0.005]], wingUpperR: [[0.035, 0.006], [0.04, 0.005]],
    wingLowerL: [[0.04, 0.005], [0.035, 0.004]], wingLowerR: [[0.04, 0.005], [0.035, 0.004]],
    wingTipL: [[0.035, 0.004], [0.005, 0.002]], wingTipR: [[0.035, 0.004], [0.005, 0.002]],
    thighL: [0.012, 0.008], thighR: [0.012, 0.008],
    shinL: [0.006, 0.005], shinR: [0.006, 0.005],
    footL: [0.008, 0.004], footR: [0.008, 0.004]
};

const PURPOSES = ['animate a flying bird', 'rigged bird in a 3D scene', 'bird that flaps, glides and lands'];

const scaleShape = (shape, k) => Object.fromEntries(Object.entries(shape).map(([bone, [r0, r1, extra]]) => {
    const s = (r) => (Array.isArray(r) ? r.map((v) => v * k) : r * k);
    return [bone, [s(r0), s(r1), ...(extra !== undefined ? [extra] : [])]];
}));

function bird({ name, title, summary, purposes, k, material }) {
    const skin = { bones: skeleton(scaledBones(BIRD, k)) };
    const b = skin.bones;
    return figure({
        family: 'bird',
        name: n('bird', name),
        title,
        summary,
        purposes: [...purposes, ...PURPOSES].slice(0, 8),
        skin,
        geometry: bodyOf(skin, scaleShape(BIRD_SHAPE, k), 8),
        material,
        springs: { tail: { stiffness: 140, damping: 12 } },
        attach: { head: ['head', along(b.head, 0.3).map((v, i) => (i === 1 ? v + 0.03 * k : v))], back: ['spine', along(b.spine, 0.5).map((v, i) => (i === 1 ? v + 0.045 * k : v))] }
    });
}

export const figures = [
    bird({ name: 'smallBird', title: 'Small bird', summary: 'a plain songbird, 0.3 m tall, rigged to the bird family', purposes: ['songbird on a branch', 'small bird that hops and pecks'], k: 1, material: 'fabric' }),
    bird({ name: 'largeBird', title: 'Large bird', summary: 'a plain large bird, 0.9 m tall, wide wings on the bird rig', purposes: ['large bird soaring over a scene', 'bird of prey that glides'], k: 3, material: 'leather' })
];

const folded = { ...both('wingUpper', [0, -60, -20]), ...both('wingLower', [0, 150, 0]), ...both('wingTip', [0, -20, 0]) };

export const clips = {
    idle: cycle('bird', { duration: 2000, steps: 6 }, (t) => ({ ...folded, head: [0, 25 * wave(t), 0], tail: [6 * wave(t * 2), 0, 0] })),
    hop: cycle('bird', { duration: 450, steps: 4, events: { 2: 'land' } }, (t) => ({ ...folded, ...both('thigh', [-30 * Math.abs(wave(t / 2)), 0, 0]), ...both('shin', [40 * Math.abs(wave(t / 2)), 0, 0]), tail: [-10 * Math.abs(wave(t / 2)), 0, 0] })),
    peck: cycle('bird', { duration: 700, steps: 4, events: { 2: 'peck' } }, (t) => ({ ...folded, spine: [20 * Math.max(0, wave(t, -0.25)), 0, 0], neck1: [45 * Math.max(0, wave(t, -0.25)), 0, 0], head: [30 * Math.max(0, wave(t, -0.25)), 0, 0], tail: [-15 * Math.max(0, wave(t, -0.25)), 0, 0] })),
    flap: cycle('bird', { duration: 400, steps: 8 }, (t) => ({ ...both('wingUpper', [0, 0, 45 * wave(t)]), ...both('wingLower', [0, 0, 20 * wave(t, -0.1)]), ...both('wingTip', [0, 0, 15 * wave(t, -0.2)]), ...both('thigh', [40, 0, 0]), ...both('shin', [-40, 0, 0]) })),
    glide: cycle('bird', { duration: 2400, steps: 4 }, (t) => ({ ...both('wingUpper', [0, 0, 8 + 3 * wave(t)]), ...both('wingTip', [0, 0, 6]), tail: [0, 0, 5 * wave(t)], ...both('thigh', [40, 0, 0]), ...both('shin', [-40, 0, 0]) })),
    land: posed('bird', { duration: 600 }, [
        [0, { ...both('wingUpper', [0, 0, 30]), ...both('thigh', [-40, 0, 0]) }],
        [0.6, { ...both('wingUpper', [0, 0, 50]), ...both('wingLower', [0, 0, 20]), ...both('thigh', [-20, 0, 0]), ...both('shin', [30, 0, 0]) }, 'land'],
        [1, folded]
    ])
};
