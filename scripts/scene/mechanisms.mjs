// The mechanisms kit (docs/design/scene-org.md): a hinge, a slider, a wheel set, a turntable and a lever, each a
// group3d whose moving part is a group3d of its own, with clips of that group's rotation or position, never of bones.
import { revolve } from '@punyts/stateui-app/core';
import { blk, cyl, made, prop, sph } from './kit.mjs';

const kit = 'mechanisms';
const PURPOSES = ['moving part in a 3D scene', 'mechanism that opens, slides or turns'];
const p = (own) => [...own, ...PURPOSES].slice(0, 8);

/** The moving part's exposes: its turn or place, and the clip that plays on it */
const moving = (part, what) => [
    { path: `children.${part}.${what}`, description: `The ${part}'s ${what}, the value a clip moves` },
    { path: `children.${part}.animate`, description: `A keyframes clip of the ${part}'s ${what}, from the mechanisms clips` }
];

export const props = [
    prop({ kit, name: 'hinge', title: 'Hinge', summary: 'a box 0.6 m wide with a lid on a hinge at its back; play hingeOpen on children.lid', purposes: p(['lid that opens on a hinge', 'hinged box or hatch']),
        meshes: { box: blk(0.6, 0.3, 0.4, 'wood'), lid: { position: [0, 0.3, -0.2], children: { top: blk(0.6, 0.03, 0.4, 'wood', [0, 0.015, 0.2]) } }, pin: cyl(0.015, 0.6, 'metal', [0, 0.3, -0.2], [0, 0, 90]) },
        sockets: { inside: { at: [0, 0.05, 0], facing: [0, 1, 0] }, lift: { at: [0, 0.33, 0.2], facing: [0, 0, 1] } }, exposes: moving('lid', 'rotation') }),
    prop({ kit, name: 'slider', title: 'Slider', summary: 'a drawer unit 0.5 m wide whose drawer slides out along +z; play slideOpen on children.drawer', purposes: p(['drawer that slides out', 'sliding part on rails']),
        meshes: { case: blk(0.5, 0.25, 0.45, 'wood', [0, 0.125, -0.02]), drawer: { position: [0, 0.03, 0], children: { front: blk(0.48, 0.2, 0.02, 'wood', [0, 0.1, 0.22]), knob: sph(0.015, 'brushedmetal', [0, 0.11, 0.24]) } } },
        sockets: { pull: { at: [0, 0.14, 0.26], facing: [0, 0, 1] } }, exposes: moving('drawer', 'position') }),
    prop({ kit, name: 'wheelSet', title: 'Wheel set', summary: 'an axle with two wheels 0.5 m apart, turning about x; play wheelSpin on children.wheels', purposes: p(['wheels of a cart', 'turning axle and wheels']),
        meshes: { wheels: { position: [0, 0.15, 0], children: { axle: cyl(0.015, 0.56, 'metal', [0, 0, 0], [0, 0, 90]), left: cyl(0.15, 0.05, 'rubber', [-0.25, 0, 0], [0, 0, 90]), right: cyl(0.15, 0.05, 'rubber', [0.25, 0, 0], [0, 0, 90]), hubLeft: cyl(0.05, 0.06, 'metal', [-0.25, 0, 0], [0, 0, 90]), hubRight: cyl(0.05, 0.06, 'metal', [0.25, 0, 0], [0, 0, 90]) } } },
        sockets: { mount: { at: [0, 0.3, 0], facing: [0, 1, 0] } }, exposes: moving('wheels', 'rotation') }),
    prop({ kit, name: 'turntable', title: 'Turntable', summary: 'a round platform 1 m across that turns about y; play turntableSpin on children.top', purposes: p(['turntable to show a model', 'rotating display stand']),
        meshes: { base: made(revolve({ profile: [[0, 0], [0.5, 0], [0.5, 0.05], [0, 0.05]], sides: 24 }), 'metal'), top: { position: [0, 0.05, 0], children: { disc: cyl(0.48, 0.04, 'plastic', [0, 0.02, 0]) } } },
        sockets: { top: { at: [0, 0.09, 0], facing: [0, 1, 0] } }, exposes: moving('top', 'rotation') }),
    prop({ kit, name: 'lever', title: 'Lever', summary: 'a floor lever 0.8 m long on a pivot; play leverPull on children.arm', purposes: p(['lever to pull', 'switch that opens a gate']),
        meshes: { base: blk(0.3, 0.1, 0.2, 'metal'), arm: { position: [0, 0.1, 0], rotation: [-30, 0, 0], children: { rod: cyl(0.02, 0.7, 'metal', [0, 0.35, 0]), grip: sph(0.05, 'rubber', [0, 0.72, 0]) } } },
        sockets: { grip: { at: [0, 0.72, -0.36], facing: [0, 0, 1] } }, exposes: moving('arm', 'rotation') })
];

/** Keyframes of a moving part's rotation or position: `[[at, value], ...]` */
const keyed = (field, duration, frames, loop = false) => ({ duration, loop, blend: 0, keys: frames.map(([at, value]) => ({ at, [field]: value })) });

/** The mechanisms' clips, records of the clip model with no rig: keys of rotation or position */
export const clips = {
    hingeOpen: keyed('rotation', 800, [[0, [0, 0, 0]], [1, [-100, 0, 0]]]),
    hingeClose: keyed('rotation', 800, [[0, [-100, 0, 0]], [1, [0, 0, 0]]]),
    slideOpen: keyed('position', 600, [[0, [0, 0.03, 0]], [1, [0, 0.03, 0.35]]]),
    slideClose: keyed('position', 600, [[0, [0, 0.03, 0.35]], [1, [0, 0.03, 0]]]),
    wheelSpin: keyed('rotation', 1000, [[0, [0, 0, 0]], [0.5, [180, 0, 0]], [1, [360, 0, 0]]], true),
    turntableSpin: keyed('rotation', 8000, [[0, [0, 0, 0]], [0.5, [0, 180, 0]], [1, [0, 360, 0]]], true),
    leverPull: keyed('rotation', 500, [[0, [-30, 0, 0]], [1, [30, 0, 0]]])
};
