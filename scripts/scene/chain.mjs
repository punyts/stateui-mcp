// The chain family (docs/design/scene-org.md): twelve segments, each the parent of the next, pointing back (-z) at
// rest: a snake and a fish, and the clips every chain plays.
import { along, bodyOf, cycle, figure, n, posed, skeleton, wave } from './kit.mjs';

/** Twelve segments from the front at z0 back by `step`, at height y */
function segments(z0, step, y) {
    const bones = {};
    for (let i = 1; i <= 12; i += 1) {
        bones[`seg${i}`] = [i === 1 ? undefined : `seg${i - 1}`, [0, y, z0 - (i - 1) * step], [0, y, z0 - i * step]];
    }
    return bones;
}

const PURPOSES = ['animate a snake, fish or tentacle', 'rigged chain of segments in a scene', 'creature that slithers or swims'];

function chainFigure({ name, title, summary, purposes, bones, radii, material, extra = [] }) {
    const skin = { bones: skeleton(bones) };
    const shape = Object.fromEntries(radii.map((r, i) => [`seg${i + 1}`, r]));
    const b = skin.bones;
    return figure({
        family: 'chain',
        name: n('chain', name),
        title,
        summary,
        purposes: [...purposes, ...PURPOSES].slice(0, 8),
        skin,
        geometry: bodyOf(skin, shape, 10),
        material,
        springs: { seg11: { stiffness: 100, damping: 10 }, seg12: { stiffness: 80, damping: 8 } },
        look: 'seg1',
        chain: 1,
        attach: { head: ['seg1', b.seg1.head], back: ['seg6', along(b.seg6, 0.5)] },
        ...extra
    });
}

/** A snake 1.2 m long, lying on y 0: round, tapering to the tail */
const snakeRadii = Array.from({ length: 12 }, (_, i) => {
    const r = (k) => 0.03 * (k < 1 ? 0.8 + 0.2 * k : Math.max(0.15, 1 - (k - 1) / 11));
    return [[r(i), r(i) * 0.8], [r(i + 1), r(i + 1) * 0.8]];
});

/** A fish 0.4 m long: tall and narrow, its tail flat */
const fishRadii = Array.from({ length: 12 }, (_, i) => {
    const height = (k) => 0.07 * Math.sin(Math.PI * Math.min(1, (k + 0.6) / 10.5)) + (k >= 10.5 ? 0.06 * (k - 10.5) : 0);
    const width = (k) => Math.max(0.004, 0.03 * Math.sin(Math.PI * Math.min(1, (k + 0.6) / 10.5)));
    return [[width(i), height(i)], [width(i + 1), height(i + 1)]];
});

export const figures = [
    chainFigure({ name: 'snake', title: 'Snake', summary: 'a plain snake, 1.2 m long, rigged to the chain family', purposes: ['snake in the grass', 'serpent that slithers and coils'], bones: segments(0.6, 0.1, 0.03), radii: snakeRadii, material: 'leather' }),
    chainFigure({ name: 'fish', title: 'Fish', summary: 'a plain fish, 0.4 m long, on the chain rig, its middle at the origin', purposes: ['fish in an aquarium', 'fish that swims in a pond'], bones: segments(0.2, 0.034, 0), radii: fishRadii, material: 'water' })
];

const each = (fn) => Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`seg${i + 1}`, fn(i)]));

export const clips = {
    slither: cycle('chain', { duration: 1400, steps: 8 }, (t) => each((i) => [0, (i === 0 ? 10 : 22) * wave(t, i / 12), 0])),
    swim: cycle('chain', { duration: 900, steps: 8 }, (t) => each((i) => [0, (4 + i * 1.6) * wave(t, i / 16), 0])),
    coil: posed('chain', { duration: 1500 }, [[0, each(() => [0, 0, 0])], [1, each((i) => [i === 0 ? -20 : 0, i === 0 ? 0 : 32, 0])]]),
    sway: cycle('chain', { duration: 2400, steps: 6 }, (t) => each((i) => [3 * wave(t, i / 24), 4 * wave(t, i / 12), 0]))
};
