// The biped family (docs/design/scene-org.md): a person, a child and a robot on one skeleton, standing in the family's
// rest pose (y up, front +z, feet on y 0, arms hanging down), and the clips every biped plays.
import { along, bodyOf, both, cycle, figure, n, posed, scaledBones, skeleton, wave } from './kit.mjs';

/** The joints of a 1.8 m person: [parent, head, tail]; each L bone gets its R twin */
const PERSON = {
    hips: [undefined, [0, 0.93, 0], [0, 1.05, 0]],
    spine: ['hips', [0, 1.05, 0], [0, 1.2, 0]],
    chest: ['spine', [0, 1.2, 0], [0, 1.44, 0]],
    neck: ['chest', [0, 1.44, 0], [0, 1.54, 0]],
    head: ['neck', [0, 1.54, 0], [0, 1.8, 0]],
    shoulderL: ['chest', [0.03, 1.41, 0], [0.18, 1.41, 0]],
    upperArmL: ['shoulderL', [0.18, 1.41, 0], [0.2, 1.12, 0]],
    forearmL: ['upperArmL', [0.2, 1.12, 0], [0.21, 0.86, 0]],
    handL: ['forearmL', [0.21, 0.86, 0], [0.21, 0.7, 0]],
    thighL: ['hips', [0.1, 0.93, 0], [0.1, 0.5, 0]],
    shinL: ['thighL', [0.1, 0.5, 0], [0.1, 0.09, 0]],
    footL: ['shinL', [0.1, 0.09, 0], [0.1, 0.05, 0.14]],
    toeL: ['footL', [0.1, 0.05, 0.14], [0.1, 0.04, 0.21]]
};

/** Radii along each bone: [at its head, at its tail], or [r, r, 'ball'] for a ball round its middle */
const PERSON_SHAPE = {
    hips: [[0.1, 0.15], [0.1, 0.15]],
    spine: [[0.1, 0.14], [0.11, 0.15]],
    chest: [[0.11, 0.16], [0.09, 0.15]],
    neck: [0.05, 0.05],
    head: [[0.1, 0.12, 0.11], 0, 'ball'],
    shoulderL: [0.05, 0.05], shoulderR: [0.05, 0.05],
    upperArmL: [0.05, 0.045], upperArmR: [0.05, 0.045],
    forearmL: [0.045, 0.035], forearmR: [0.045, 0.035],
    handL: [0.04, 0.03], handR: [0.04, 0.03],
    thighL: [0.075, 0.06], thighR: [0.075, 0.06],
    shinL: [0.06, 0.045], shinR: [0.06, 0.045],
    footL: [0.045, 0.04], footR: [0.045, 0.04],
    toeL: [0.04, 0.02], toeR: [0.04, 0.02]
};

/** The attach groups of a biped: [bone, where on it at rest] */
function attachOf(skin) {
    const b = skin.bones;
    const chest = along(b.chest, 0.5);
    return {
        head: ['head', b.head.tail],
        handL: ['handL', along(b.handL, 0.6)],
        handR: ['handR', along(b.handR, 0.6)],
        back: ['chest', [chest[0], chest[1], chest[2] - 0.12 * (b.head.tail[1] / 1.8)]],
        hips: ['hips', b.hips.head]
    };
}

const PURPOSES = ['animate a walking character', 'rigged person in a 3D scene', 'biped that plays walk and run clips'];

function biped({ name, title, summary, purposes, joints, shape, material, sides }) {
    const skin = { bones: skeleton(joints) };
    return figure({
        family: 'biped',
        name: n('biped', name),
        title,
        summary,
        purposes: [...purposes, ...PURPOSES].slice(0, 8),
        skin,
        geometry: bodyOf(skin, shape, sides),
        material,
        attach: attachOf(skin)
    });
}

const scaleShape = (shape, k, head = 1) => Object.fromEntries(Object.entries(shape).map(([bone, [r0, r1, extra]]) => {
    const s = (r) => (Array.isArray(r) ? r.map((v) => v * k * (bone === 'head' ? head : 1)) : r * k * (bone === 'head' ? head : 1));
    return [bone, [s(r0), s(r1), ...(extra !== undefined ? [extra] : [])]];
}));

export const figures = [
    biped({ name: 'person', title: 'Person', summary: 'a plain adult biped, 1.8 m, rigged to the biped family', purposes: ['adult figure for a scene', 'stand-in person for a room'], joints: PERSON, shape: PERSON_SHAPE, material: 'skin', sides: 10 }),
    biped({ name: 'child', title: 'Child', summary: 'a plain child biped, 1.1 m, with a larger head', purposes: ['child figure for a scene', 'small person in a playground'], joints: scaledBones(PERSON, 0.62), shape: scaleShape(PERSON_SHAPE, 0.62, 1.35), material: 'skin', sides: 10 }),
    biped({ name: 'robot', title: 'Robot', summary: 'a boxy robot biped, 1.8 m, square limbs on the biped rig', purposes: ['robot character for a game', 'machine figure that walks'], joints: PERSON, shape: scaleShape(PERSON_SHAPE, 1.15), material: 'brushedmetal', sides: 4 })
];

/** A still pose held as a looping clip of two keys */
const hold = (duration, pose) => posed('biped', { duration, loop: true }, [[0, pose], [1, pose]]);

const crouch = { spine: [15, 0, 0], ...both('thigh', [-50, 0, 0]), ...both('shin', [80, 0, 0]), ...both('foot', [-30, 0, 0]), ...both('upperArm', [20, 0, 10]) };
const standing = { spine: [0, 0, 0], ...both('thigh', [0, 0, 0]), ...both('shin', [0, 0, 0]), ...both('foot', [0, 0, 0]), ...both('upperArm', [0, 0, 0]) };
const seated = { ...both('thigh', [-90, 0, 0]), ...both('shin', [90, 0, 0]), ...both('upperArm', [-15, 0, 5]), ...both('forearm', [-40, 0, 0]) };

export const clips = {
    idle: cycle('biped', { duration: 3000, steps: 4 }, (t) => ({ chest: [2 * wave(t), 0, 0], head: [0, 4 * wave(t, 0.25), 0], ...both('upperArm', [0, 0, 3 + wave(t)]) })),
    walk: cycle('biped', { duration: 1000, events: { 0: 'stepL', 4: 'stepR' } }, (t) => ({
        hips: [0, 6 * wave(t), 0],
        thighL: [-25 * wave(t, 0.25), 0, 0], thighR: [25 * wave(t, 0.25), 0, 0],
        shinL: [Math.max(0, 40 * wave(t)), 0, 0], shinR: [Math.max(0, -40 * wave(t)), 0, 0],
        upperArmL: [20 * wave(t, 0.25), 0, 4], upperArmR: [-20 * wave(t, 0.25), 0, -4],
        ...both('forearm', [-15, 0, 0])
    })),
    run: cycle('biped', { duration: 650, events: { 0: 'stepL', 4: 'stepR' } }, (t) => ({
        spine: [12, 0, 0],
        thighL: [-45 * wave(t, 0.25), 0, 0], thighR: [45 * wave(t, 0.25), 0, 0],
        shinL: [Math.max(10, 80 * wave(t)), 0, 0], shinR: [Math.max(10, -80 * wave(t)), 0, 0],
        upperArmL: [40 * wave(t, 0.25), 0, 8], upperArmR: [-40 * wave(t, 0.25), 0, -8],
        ...both('forearm', [-75, 0, 0])
    })),
    jumpRise: posed('biped', { duration: 350 }, [[0, standing], [0.6, crouch], [1, { ...standing, ...both('upperArm', [-40, 0, 20]) }, 'takeoff']]),
    jumpAir: hold(600, { ...both('thigh', [-40, 0, 0]), ...both('shin', [60, 0, 0]), ...both('upperArm', [-30, 0, 40]) }),
    jumpLand: posed('biped', { duration: 400 }, [[0, crouch, 'land'], [1, standing]]),
    fall: cycle('biped', { duration: 600, steps: 4 }, (t) => ({ ...both('upperArm', [0, 0, 120 + 20 * wave(t)]), ...both('thigh', [-20 * wave(t), 0, 0]), ...both('shin', [30, 0, 0]) })),
    sit: posed('biped', { duration: 700 }, [[0, standing], [0.5, crouch], [1, seated]]),
    sitIdle: cycle('biped', { duration: 3000, steps: 4 }, (t) => ({ ...seated, chest: [2 * wave(t), 0, 0], head: [0, 5 * wave(t, 0.25), 0] })),
    stand: posed('biped', { duration: 700 }, [[0, seated], [0.5, crouch], [1, standing]]),
    wave: cycle('biped', { duration: 1200, steps: 6 }, (t) => ({ upperArmR: [0, 0, -150], forearmR: [0, 0, -20 * wave(t)], handR: [0, 0, -10 * wave(t)], head: [0, -8, 0] })),
    point: posed('biped', { duration: 500 }, [[0, standing], [1, { upperArmR: [-85, 0, 0], forearmR: [-5, 0, 0], head: [0, -10, 0] }]]),
    pickUp: posed('biped', { duration: 1200 }, [[0, standing], [0.5, { ...crouch, spine: [35, 0, 0], chest: [15, 0, 0], ...both('upperArm', [-50, 0, 0]) }, 'grab'], [1, standing]]),
    push: cycle('biped', { duration: 1400, events: { 0: 'stepL', 4: 'stepR' } }, (t) => ({
        spine: [20, 0, 0], ...both('upperArm', [-80, 0, 0]), ...both('forearm', [-10, 0, 0]),
        thighL: [-20 * wave(t, 0.25) - 15, 0, 0], thighR: [20 * wave(t, 0.25) - 15, 0, 0],
        shinL: [20 + Math.max(0, 30 * wave(t)), 0, 0], shinR: [20 + Math.max(0, -30 * wave(t)), 0, 0]
    })),
    turnLeft: posed('biped', { duration: 600 }, [[0, standing], [0.5, { hips: [0, 25, 0], thighL: [-20, 0, 0], shinL: [30, 0, 0] }], [1, { hips: [0, 45, 0] }]]),
    turnRight: posed('biped', { duration: 600 }, [[0, standing], [0.5, { hips: [0, -25, 0], thighR: [-20, 0, 0], shinR: [30, 0, 0] }], [1, { hips: [0, -45, 0] }]]),
    talk: cycle('biped', { duration: 1600, steps: 8 }, (t) => ({ head: [4 * wave(t * 2), 6 * wave(t), 0], upperArmR: [-20 - 10 * wave(t), 0, -10], forearmR: [-60 + 20 * wave(t, 0.3), 0, 0], upperArmL: [-10, 0, 6] })),
    cheer: cycle('biped', { duration: 800, steps: 4 }, (t) => ({ ...both('upperArm', [0, 0, 160 + 10 * wave(t)]), ...both('forearm', [0, 0, 10]), chest: [-5 * Math.abs(wave(t)), 0, 0], ...both('thigh', [-10 * Math.abs(wave(t)), 0, 0]), ...both('shin', [20 * Math.abs(wave(t)), 0, 0]) }))
};
