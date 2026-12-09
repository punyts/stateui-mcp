// The quadruped family (docs/design/scene-org.md): a dog, a cat and a horse on one skeleton, standing in the family's
// rest pose (spine along +z, legs straight down, paws on y 0), and the clips every quadruped plays.
import { along, bodyOf, both, cycle, figure, n, posed, scaledBones, skeleton, wave } from './kit.mjs';

/** The joints of a dog 0.6 m at the shoulder: [parent, head, tail]; each L bone gets its R twin */
const DOG = {
    hips: [undefined, [0, 0.55, -0.25], [0, 0.56, -0.1]],
    spine: ['hips', [0, 0.56, -0.1], [0, 0.57, 0.05]],
    chest: ['spine', [0, 0.57, 0.05], [0, 0.58, 0.2]],
    neck: ['chest', [0, 0.6, 0.22], [0, 0.75, 0.35]],
    head: ['neck', [0, 0.75, 0.35], [0, 0.76, 0.5]],
    jaw: ['head', [0, 0.71, 0.4], [0, 0.7, 0.52]],
    earL: ['head', [0.05, 0.8, 0.38], [0.06, 0.9, 0.38]],
    tail1: ['hips', [0, 0.56, -0.25], [0, 0.58, -0.35]],
    tail2: ['tail1', [0, 0.58, -0.35], [0, 0.6, -0.45]],
    tail3: ['tail2', [0, 0.6, -0.45], [0, 0.62, -0.55]],
    frontUpperL: ['chest', [0.1, 0.55, 0.18], [0.1, 0.3, 0.19]],
    frontLowerL: ['frontUpperL', [0.1, 0.3, 0.19], [0.1, 0.05, 0.19]],
    frontPawL: ['frontLowerL', [0.1, 0.05, 0.19], [0.1, 0.03, 0.27]],
    hindThighL: ['hips', [0.1, 0.52, -0.22], [0.1, 0.32, -0.18]],
    hindShinL: ['hindThighL', [0.1, 0.32, -0.18], [0.1, 0.17, -0.22]],
    hindHockL: ['hindShinL', [0.1, 0.17, -0.22], [0.1, 0.05, -0.21]],
    hindPawL: ['hindHockL', [0.1, 0.05, -0.21], [0.1, 0.03, -0.13]]
};

/** A dog's radii along each bone; for a path along z, a pair is [width across, height] */
const DOG_SHAPE = {
    hips: [[0.11, 0.12], [0.12, 0.13]],
    spine: [[0.12, 0.13], [0.13, 0.14]],
    chest: [[0.13, 0.15], [0.12, 0.14]],
    neck: [0.07, 0.06],
    head: [[0.08, 0.08, 0.1], 0, 'ball'],
    jaw: [0.05, 0.03],
    earL: [0.03, 0.01], earR: [0.03, 0.01],
    tail1: [0.035, 0.03], tail2: [0.03, 0.025], tail3: [0.025, 0.01],
    frontUpperL: [0.045, 0.035], frontUpperR: [0.045, 0.035],
    frontLowerL: [0.035, 0.03], frontLowerR: [0.035, 0.03],
    frontPawL: [0.035, 0.025], frontPawR: [0.035, 0.025],
    hindThighL: [0.06, 0.04], hindThighR: [0.06, 0.04],
    hindShinL: [0.04, 0.03], hindShinR: [0.04, 0.03],
    hindHockL: [0.03, 0.03], hindHockR: [0.03, 0.03],
    hindPawL: [0.035, 0.025], hindPawR: [0.035, 0.025]
};

const PURPOSES = ['animate a four-legged animal', 'rigged animal in a 3D scene', 'quadruped that walks and trots'];

const scaleShape = (shape, k, legs = 1) => Object.fromEntries(Object.entries(shape).map(([bone, [r0, r1, extra]]) => {
    const f = /^(front|hind)/.test(bone) ? k * legs : k;
    const s = (r) => (Array.isArray(r) ? r.map((v) => v * f) : r * f);
    return [bone, [s(r0), s(r1), ...(extra !== undefined ? [extra] : [])]];
}));

function quadruped({ name, title, summary, purposes, k, legs = 1, material }) {
    const skin = { bones: skeleton(scaledBones(DOG, k)) };
    const b = skin.bones;
    return figure({
        family: 'quadruped',
        name: n('quadruped', name),
        title,
        summary,
        purposes: [...purposes, ...PURPOSES].slice(0, 8),
        skin,
        geometry: bodyOf(skin, scaleShape(DOG_SHAPE, k, legs), 10),
        material,
        springs: { tail2: { stiffness: 90, damping: 8 }, tail3: { stiffness: 70, damping: 6 }, earL: { stiffness: 120, damping: 10 }, earR: { stiffness: 120, damping: 10 } },
        attach: { head: ['head', along(b.head, 0.5).map((v, i) => (i === 1 ? v + 0.08 * k : v))], back: ['spine', along(b.spine, 0.5).map((v, i) => (i === 1 ? v + 0.13 * k : v))], hips: ['hips', b.hips.head] }
    });
}

export const figures = [
    quadruped({ name: 'dog', title: 'Dog', summary: 'a plain dog, 0.6 m at the shoulder, rigged to the quadruped family', purposes: ['dog that follows a person', 'pet in a garden scene'], k: 1, material: 'fur' }),
    quadruped({ name: 'cat', title: 'Cat', summary: 'a plain cat, 0.27 m at the shoulder, on the quadruped rig', purposes: ['cat on a sofa', 'small pet that sits and sniffs'], k: 0.45, legs: 0.85, material: 'fur' }),
    quadruped({ name: 'horse', title: 'Horse', summary: 'a plain horse, 1.6 m at the shoulder, on the quadruped rig', purposes: ['horse in a field', 'large animal that gallops'], k: 2.7, legs: 0.8, material: 'leather' })
];

const standing = { ...both('frontUpper', [0, 0, 0]), ...both('frontLower', [0, 0, 0]), ...both('hindThigh', [0, 0, 0]), ...both('hindShin', [0, 0, 0]), hips: [0, 0, 0], neck: [0, 0, 0] };
const sitting = { hips: [-35, 0, 0], ...both('hindThigh', [-60, 0, 0]), ...both('hindShin', [90, 0, 0]), ...both('hindHock', [-30, 0, 0]), neck: [-10, 0, 0], tail1: [20, 0, 0] };
const lying = { ...both('frontUpper', [-80, 0, 0]), ...both('frontLower', [-10, 0, 0]), ...both('hindThigh', [-80, 0, 0]), ...both('hindShin', [100, 0, 0]), neck: [10, 0, 0] };

/** A gait: each leg's swing as a sine of the phase, legs shifted by their share of the cycle */
const gait = (duration, swing, shifts, extra = () => ({}), events) => cycle('quadruped', { duration, events }, (t) => ({
    frontUpperL: [swing * wave(t, shifts.fl), 0, 0], frontUpperR: [swing * wave(t, shifts.fr), 0, 0],
    frontLowerL: [Math.max(0, -swing * wave(t, shifts.fl + 0.25)), 0, 0], frontLowerR: [Math.max(0, -swing * wave(t, shifts.fr + 0.25)), 0, 0],
    hindThighL: [swing * wave(t, shifts.hl), 0, 0], hindThighR: [swing * wave(t, shifts.hr), 0, 0],
    hindShinL: [Math.max(0, swing * wave(t, shifts.hl + 0.25)), 0, 0], hindShinR: [Math.max(0, swing * wave(t, shifts.hr + 0.25)), 0, 0],
    tail1: [0, 10 * wave(t), 0],
    ...extra(t)
}));

export const clips = {
    idle: cycle('quadruped', { duration: 2400, steps: 6 }, (t) => ({ chest: [1.5 * wave(t), 0, 0], tail1: [0, 20 * wave(t * 2), 0], tail2: [0, 15 * wave(t * 2, 0.1), 0], head: [0, 6 * wave(t, 0.3), 0] })),
    walk: gait(1100, 20, { fl: 0, hr: 0.25, fr: 0.5, hl: 0.75 }, (t) => ({ neck: [3 * wave(t * 2), 0, 0] }), { 0: 'stepFront', 4: 'stepHind' }),
    trot: gait(600, 28, { fl: 0, hr: 0, fr: 0.5, hl: 0.5 }, (t) => ({ neck: [4 * wave(t * 2), 0, 0] }), { 0: 'stepFront', 4: 'stepHind' }),
    gallop: gait(450, 40, { fl: 0, fr: 0.1, hl: 0.5, hr: 0.6 }, (t) => ({ spine: [8 * wave(t), 0, 0], neck: [8 * wave(t, 0.5), 0, 0] }), { 0: 'stepFront', 4: 'stepHind' }),
    sit: posed('quadruped', { duration: 800 }, [[0, standing], [1, sitting]]),
    lie: posed('quadruped', { duration: 1000 }, [[0, standing], [0.5, sitting], [1, lying]]),
    jump: posed('quadruped', { duration: 700 }, [
        [0, standing],
        [0.25, { ...both('hindThigh', [-30, 0, 0]), ...both('hindShin', [50, 0, 0]), ...both('frontUpper', [10, 0, 0]) }, 'takeoff'],
        [0.6, { ...both('frontUpper', [-50, 0, 0]), ...both('frontLower', [60, 0, 0]), ...both('hindThigh', [40, 0, 0]), ...both('hindShin', [0, 0, 0]) }],
        [1, standing, 'land']
    ]),
    sniff: cycle('quadruped', { duration: 1600, steps: 8 }, (t) => ({ neck: [45, 10 * wave(t), 0], head: [15 + 5 * wave(t * 4), 0, 0], tail1: [0, 15 * wave(t * 2), 0] })),
    shake: cycle('quadruped', { duration: 500, steps: 8, loop: false }, (t) => ({ spine: [0, 0, 18 * wave(t * 3)], chest: [0, 0, -18 * wave(t * 3)], neck: [0, 0, 12 * wave(t * 3, 0.1)], earL: [0, 0, 30 * wave(t * 3)], earR: [0, 0, 30 * wave(t * 3)] }))
};
