// The play kit (docs/design/scene-org.md): things a game scene collects, pushes, opens and stands on, made to size in
// metres, each with its origin on the floor at its centre and its front +z.
import { loft, revolve } from '@punyts/stateui-app/core';
import { blk, cyl, made, merge, prop, sph } from './kit.mjs';

const kit = 'play';
const PURPOSES = ['game object in a 3D scene', 'pick-up or obstacle for a game'];
const p = (own) => [...own, ...PURPOSES].slice(0, 8);

/** A wedge w wide, rising from 0 at +z to h at -z over d: a loft of a triangle along x */
const wedge = (w, h, d) => ({
    kind: 'custom',
    vertices: [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-w / 2, h, -d / 2], [w / 2, h, -d / 2]],
    faces: [[0, 3, 2, 1], [0, 1, 5, 4], [2, 3, 4, 5], [0, 4, 3], [1, 2, 5]],
    shading: 'flat'
});

const spin = { name: 'spin', duration: 2000, loop: true };

export const props = [
    prop({ kit, name: 'crate', title: 'Crate', summary: 'a wooden crate 0.6 m on a side, banded', purposes: p(['crate to push or stack', 'wooden box']),
        meshes: { box: blk(0.6, 0.6, 0.6, 'wood'), bandTop: blk(0.62, 0.05, 0.62, 'metal', [0, 0.52, 0]), bandLow: blk(0.62, 0.05, 0.62, 'metal', [0, 0.08, 0]) },
        sockets: { top: { at: [0, 0.6, 0], facing: [0, 1, 0] }, push: { at: [0, 0.3, 0.3], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'barrel', title: 'Barrel', summary: 'a turned barrel 0.9 m high, bulging at the middle', purposes: p(['barrel to roll or stack', 'wooden cask']),
        meshes: { barrel: made(revolve({ profile: [[0, 0], [0.26, 0], [0.31, 0.25], [0.33, 0.45], [0.31, 0.65], [0.26, 0.9], [0, 0.9]], sides: 16 }), 'wood'), hoopTop: cyl(0.3, 0.04, 'metal', [0, 0.75, 0]), hoopLow: cyl(0.3, 0.04, 'metal', [0, 0.15, 0]) },
        sockets: { top: { at: [0, 0.9, 0], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'coin', title: 'Coin', summary: 'a spinning coin 0.3 m across, floating 0.5 m up, to collect', purposes: p(['coin to collect', 'spinning pick-up']),
        meshes: { coin: { children: { disc: cyl(0.15, 0.03, 'metal', [0, 0, 0], [90, 0, 0]) }, position: [0, 0.5, 0], animate: spin } },
        sockets: { centre: { at: [0, 0.5, 0] } } }),
    prop({ kit, name: 'key', title: 'Key', summary: 'a large key 0.3 m long lying on its side, to pick up', purposes: p(['key to unlock a chest', 'collectable key']),
        meshes: { bow: { geometry: { kind: 'torus', radius: 0.05, tube: 0.012 }, material: 'metal', position: [-0.1, 0.02, 0], rotation: [90, 0, 0] }, shaft: cyl(0.01, 0.2, 'metal', [0.05, 0.02, 0], [0, 0, 90]), bit: blk(0.03, 0.01, 0.05, 'metal', [0.13, 0.02, 0.03]) },
        sockets: { grip: { at: [-0.1, 0.02, 0] } } }),
    prop({ kit, name: 'chest', title: 'Chest', summary: 'a treasure chest 0.8 m wide whose lid turns open on children.lid.rotation', purposes: p(['treasure chest that opens', 'chest to hide a prize in']),
        meshes: { box: blk(0.8, 0.4, 0.5, 'wood'), lid: { position: [0, 0.4, -0.25], children: { top: made(loft({ path: [[-0.4, 0, 0.25], [0.4, 0, 0.25]], radii: [[0.25, 0.12], [0.25, 0.12]], sides: 12 }), 'wood') } }, lock: blk(0.08, 0.1, 0.03, 'metal', [0, 0.38, 0.26]) },
        sockets: { lock: { at: [0, 0.38, 0.28], facing: [0, 0, 1] }, inside: { at: [0, 0.1, 0], facing: [0, 1, 0] } },
        exposes: [{ path: 'children.lid.rotation', description: 'The lid\'s swing: [-100, 0, 0] opens it' }, { path: 'children.lid.animate', description: 'A keyframes clip of its rotation, such as the mechanisms\' hingeOpen' }] }),
    prop({ kit, name: 'ball', title: 'Ball', summary: 'a ball 0.22 m across resting on the floor', purposes: p(['ball to kick', 'bouncing ball']),
        meshes: { ball: sph(0.11, 'rubber', [0, 0.11, 0]) }, sockets: { top: { at: [0, 0.22, 0] } } }),
    prop({ kit, name: 'cone', title: 'Cone', summary: 'a traffic cone 0.5 m high on a square foot', purposes: p(['traffic cone', 'marker for a course']),
        meshes: { cone: made(merge(revolve({ profile: [[0, 0.03], [0.13, 0.03], [0.02, 0.5], [0, 0.5]], sides: 16 })), 'plastic'), foot: blk(0.32, 0.03, 0.32, 'rubber') } }),
    prop({ kit, name: 'ramp', title: 'Ramp', summary: 'a ramp 1 m wide rising 0.5 m over 1.5 m towards -z', purposes: p(['ramp to jump from', 'slope up to a platform']),
        meshes: { ramp: made(wedge(1, 0.5, 1.5), 'wood') },
        sockets: { bottom: { at: [0, 0, 0.75], facing: [0, 0, 1] }, top: { at: [0, 0.5, -0.75], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'platform', title: 'Platform', summary: 'a platform 2 × 2 m, its top 0.5 m up, to jump onto', purposes: p(['platform to stand on', 'level for a platform game']),
        meshes: { top: blk(2, 0.5, 2, 'concrete') }, sockets: { top: { at: [0, 0.5, 0], facing: [0, 1, 0] } } })
];
