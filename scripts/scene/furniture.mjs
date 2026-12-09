// The furniture kit (docs/design/scene-org.md): seats, tables, a bed, storage, a lamp, a rug and a plant pot, made to
// size in metres, each with its origin on the floor at its centre and its front +z, and sockets where a figure sits or
// a thing stands.
import { revolve } from '@punyts/stateui-app/core';
import { ball, blk, cyl, made, prop, sph } from './kit.mjs';

const kit = 'furniture';
const PURPOSES = ['furnish a room in a 3D scene', 'interior furniture to place'];
const p = (own) => [...own, ...PURPOSES].slice(0, 8);

/** Four legs of size s under a top w × d at height h, inset by i */
const legs = (w, d, h, s, i, material) => Object.fromEntries([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], k) => [`leg${String.fromCharCode(97 + k)}`, blk(s, h, s, material, [x * (w / 2 - i), h / 2, z * (d / 2 - i)])]));

const shelves = (count, w, d, h, material) => Object.fromEntries(Array.from({ length: count }, (_, i) => [`shelf${i + 1}`, blk(w - 0.04, 0.02, d - 0.02, material, [0, 0.1 + (i * (h - 0.2)) / Math.max(1, count - 1), 0])]));

export const props = [
    prop({ kit, name: 'chair', title: 'Chair', summary: 'a wooden chair, seat 0.45 m high, back to -z', purposes: p(['chair a figure sits on', 'dining chair']),
        meshes: { seat: blk(0.44, 0.04, 0.42, 'wood', [0, 0.45, 0]), back: blk(0.44, 0.45, 0.03, 'wood', [0, 0.7, -0.195]), ...legs(0.44, 0.42, 0.43, 0.035, 0.03, 'wood') },
        sockets: { seat: { at: [0, 0.47, 0.02], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'stool', title: 'Stool', summary: 'a round stool 0.6 m high on three legs', purposes: p(['bar stool', 'small round seat']),
        meshes: { seat: cyl(0.17, 0.04, 'wood', [0, 0.6, 0]), ...Object.fromEntries([0, 120, 240].map((a, k) => [`leg${String.fromCharCode(97 + k)}`, cyl(0.018, 0.6, 'wood', [0.12 * Math.sin((a * Math.PI) / 180), 0.3, 0.12 * Math.cos((a * Math.PI) / 180)])])) },
        sockets: { seat: { at: [0, 0.62, 0], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'table', title: 'Table', summary: 'a dining table 1.6 × 0.9 m, top 0.75 m high', purposes: p(['dining table', 'table to set things on']),
        meshes: { top: blk(1.6, 0.04, 0.9, 'wood', [0, 0.73, 0]), ...legs(1.6, 0.9, 0.71, 0.06, 0.08, 'wood') },
        sockets: { top: { at: [0, 0.75, 0], facing: [0, 1, 0] }, seatFront: { at: [0, 0, 0.75], facing: [0, 0, -1] }, seatBack: { at: [0, 0, -0.75], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'desk', title: 'Desk', summary: 'a desk 1.4 × 0.7 m, top 0.74 m high, with a drawer block', purposes: p(['office desk', 'work desk with drawers']),
        meshes: { top: blk(1.4, 0.03, 0.7, 'wood', [0, 0.725, 0]), drawers: blk(0.4, 0.71, 0.66, 'wood', [0.48, 0.355, 0]), legLeft: blk(0.04, 0.71, 0.66, 'wood', [-0.66, 0.355, 0]), handle: blk(0.12, 0.015, 0.02, 'brushedmetal', [0.48, 0.6, 0.34]) },
        sockets: { top: { at: [0, 0.74, 0], facing: [0, 1, 0] }, seat: { at: [-0.2, 0, 0.6], facing: [0, 0, -1] } } }),
    prop({ kit, name: 'sofa', title: 'Sofa', summary: 'a three-seat sofa 2 m wide, seat 0.45 m high', purposes: p(['living room sofa', 'couch a figure sits on']),
        meshes: { base: blk(2, 0.3, 0.9, 'fabric', [0, 0.2, 0]), cushion: blk(1.7, 0.12, 0.7, 'fabric', [0, 0.41, 0.07]), back: blk(2, 0.5, 0.2, 'fabric', [0, 0.6, -0.35]), armLeft: blk(0.15, 0.35, 0.9, 'fabric', [-0.925, 0.52, 0]), armRight: blk(0.15, 0.35, 0.9, 'fabric', [0.925, 0.52, 0]) },
        sockets: { seat1: { at: [-0.55, 0.47, 0.1], facing: [0, 0, 1] }, seat2: { at: [0, 0.47, 0.1], facing: [0, 0, 1] }, seat3: { at: [0.55, 0.47, 0.1], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'bed', title: 'Bed', summary: 'a double bed 1.6 × 2.1 m, mattress top 0.55 m, headboard at -z', purposes: p(['bedroom bed', 'bed a figure lies on']),
        meshes: { frame: blk(1.6, 0.3, 2.1, 'wood', [0, 0.2, 0]), mattress: blk(1.5, 0.2, 2, 'fabric', [0, 0.45, 0.02]), headboard: blk(1.6, 0.9, 0.06, 'wood', [0, 0.65, -1.02]), pillow: blk(1.2, 0.1, 0.35, 'fabric', [0, 0.6, -0.75]) },
        sockets: { lie: { at: [0, 0.55, 0], facing: [0, 1, 0] }, sit: { at: [0, 0.55, 0.85], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'shelf', title: 'Shelf', summary: 'an open shelf 0.8 m wide and 1.8 m high with three shelves', purposes: p(['bookshelf', 'shelves to put things on']),
        meshes: { left: blk(0.02, 1.8, 0.3, 'wood', [-0.39, 0.9, 0]), right: blk(0.02, 1.8, 0.3, 'wood', [0.39, 0.9, 0]), back: blk(0.8, 1.8, 0.01, 'wood', [0, 0.9, -0.145]), top: blk(0.8, 0.02, 0.3, 'wood', [0, 1.79, 0]), ...shelves(3, 0.8, 0.3, 1.6, 'wood') },
        sockets: { shelf1: { at: [0, 0.11, 0], facing: [0, 1, 0] }, shelf2: { at: [0, 0.81, 0], facing: [0, 1, 0] }, shelf3: { at: [0, 1.51, 0], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'cabinet', title: 'Cabinet', summary: 'a closed cabinet 0.9 × 0.45 m and 0.9 m high with two doors', purposes: p(['kitchen cabinet', 'cupboard with doors']),
        meshes: { body: blk(0.9, 0.9, 0.45, 'wood'), seam: blk(0.005, 0.86, 0.005, 'wood', [0, 0.45, 0.226]), knobLeft: sph(0.015, 'brushedmetal', [-0.05, 0.6, 0.235]), knobRight: sph(0.015, 'brushedmetal', [0.05, 0.6, 0.235]) },
        sockets: { top: { at: [0, 0.9, 0], facing: [0, 1, 0] }, front: { at: [0, 0, 0.3], facing: [0, 0, -1] } } }),
    prop({ kit, name: 'lamp', title: 'Lamp', summary: 'a floor lamp 1.6 m high, turned: a foot, a stem and a shade', purposes: p(['floor lamp', 'reading lamp beside a sofa']),
        meshes: { stand: made(revolve({ profile: [[0, 0], [0.16, 0], [0.16, 0.02], [0.02, 0.04], [0.015, 1.4], [0, 1.4]], sides: 16 }), 'brushedmetal'), shade: made(revolve({ profile: [[0.2, 1.3], [0.12, 1.6]], sides: 20 }), 'fabric') },
        sockets: { light: { at: [0, 1.42, 0], facing: [0, -1, 0] } } }),
    prop({ kit, name: 'rug', title: 'Rug', summary: 'a rug 2 × 1.4 m, 1 cm thick', purposes: p(['rug on the floor', 'carpet under a table']),
        meshes: { rug: blk(2, 0.01, 1.4, 'fabric') }, sockets: { centre: { at: [0, 0.01, 0], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'plantPot', title: 'Plant pot', summary: 'a turned pot 0.35 m high with a round leafy plant', purposes: p(['house plant', 'potted plant in a corner']),
        meshes: { pot: made(revolve({ profile: [[0, 0], [0.12, 0], [0.16, 0.35], [0.14, 0.35], [0.11, 0.03], [0, 0.03]], sides: 16 }), 'concrete'), leaves: made(ball([0, 0.6, 0], [0.25, 0.3, 0.25], 12), 'foliage') },
        sockets: { base: { at: [0, 0, 0] } } })
];
