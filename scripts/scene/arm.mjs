// The arm family (docs/design/scene-org.md): a robot or crane arm of seven bones standing straight up at rest, and
// the clips every arm plays.
import { revolve } from '@punyts/stateui-app/core';
import { bodyOf, cycle, figure, merge, n, posed, skeleton, wave } from './kit.mjs';

/** An industrial arm 1.4 m tall at rest: a base on the floor, a turret, two links, a wrist and two grip fingers */
const ARM = {
    base: [undefined, [0, 0, 0], [0, 0.1, 0]],
    turret: ['base', [0, 0.1, 0], [0, 0.25, 0]],
    upperArm: ['turret', [0, 0.25, 0], [0, 0.75, 0]],
    forearm: ['upperArm', [0, 0.75, 0], [0, 1.15, 0]],
    wrist: ['forearm', [0, 1.15, 0], [0, 1.27, 0]],
    gripL: ['wrist', [0.035, 1.27, 0], [0.035, 1.39, 0]]
};

const SHAPE = {
    turret: [[0.12, 0.12], [0.1, 0.1]],
    upperArm: [[0.07, 0.06], [0.06, 0.05]],
    forearm: [[0.055, 0.05], [0.045, 0.04]],
    wrist: [0.045, 0.04],
    gripL: [[0.012, 0.025], [0.008, 0.02]], gripR: [[0.012, 0.025], [0.008, 0.02]]
};

const skin = { bones: skeleton(ARM) };
/** The base, turned: a wide foot under the turret */
const base = revolve({ profile: [[0, 0], [0.2, 0], [0.2, 0.04], [0.14, 0.07], [0.12, 0.1], [0, 0.1]], sides: 16, shading: 'flat' });

export const figures = [figure({
    family: 'arm',
    name: n('arm', 'industrialArm'),
    title: 'Industrial arm',
    summary: 'a plain robot arm, 1.4 m, a turret, two links and a two-finger grip on the arm rig',
    purposes: ['robot arm on a production line', 'crane arm that picks and places', 'animate a machine arm', 'rigged robot arm in a 3D scene'],
    skin,
    geometry: merge(base, bodyOf(skin, SHAPE, 8)),
    material: 'metal',
    look: undefined,
    attach: { tool: ['wrist', skin.bones.wrist.tail] }
})];

const rest = { turret: [0, 0, 0], upperArm: [35, 0, 0], forearm: [70, 0, 0], wrist: [40, 0, 0], gripL: [0, 0, -10], gripR: [0, 0, 10] };
const reach = (turn, down) => ({ turret: [0, turn, 0], upperArm: [50 + down, 0, 0], forearm: [60 + down / 2, 0, 0], wrist: [60, 0, 0] });
const grip = (closed) => ({ gripL: [0, 0, closed ? 8 : -12], gripR: [0, 0, closed ? -8 : 12] });

export const clips = {
    rest: posed('arm', { duration: 1200 }, [[0, { ...rest, upperArm: [0, 0, 0], forearm: [0, 0, 0], wrist: [0, 0, 0] }], [1, rest]]),
    pick: posed('arm', { duration: 2000 }, [[0, { ...rest }], [0.4, { ...reach(0, 20), ...grip(false) }], [0.6, { ...reach(0, 20), ...grip(true) }, 'grab'], [1, { ...rest, ...grip(true) }]]),
    place: posed('arm', { duration: 2400 }, [[0, { ...rest, ...grip(true) }], [0.4, { ...reach(90, 0), ...grip(true) }], [0.6, { ...reach(90, 20), ...grip(true) }], [0.75, { ...reach(90, 20), ...grip(false) }, 'release'], [1, { ...rest, turret: [0, 90, 0], ...grip(false) }]]),
    sweep: cycle('arm', { duration: 4000, steps: 8 }, (t) => ({ ...rest, turret: [0, 90 * wave(t), 0], upperArm: [45, 0, 0], forearm: [50, 0, 0] }))
};
