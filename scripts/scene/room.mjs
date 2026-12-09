// The room kit (docs/design/scene-org.md): floors, walls, a door, a window, stairs, a column and a railing, made to
// size in metres, each with its origin on the floor at its centre and its front +z.
import { revolve } from '@punyts/stateui-app/core';
import { blk, cyl, made, prop } from './kit.mjs';

const kit = 'room';
const WALL = { width: 2, height: 2.5, thick: 0.15 };
const PURPOSES = ['build a room in a 3D scene', 'walls and floors for an interior'];
const p = (own) => [...own, ...PURPOSES].slice(0, 8);

/** A wall with a hole w × h whose bottom is at sill, as three or four boxes */
function holed(w, h, sill) {
    const side = (WALL.width - w) / 2;
    const top = WALL.height - sill - h;
    return {
        left: blk(side, WALL.height, WALL.thick, 'concrete', [-(w + side) / 2, WALL.height / 2, 0]),
        right: blk(side, WALL.height, WALL.thick, 'concrete', [(w + side) / 2, WALL.height / 2, 0]),
        top: blk(w, top, WALL.thick, 'concrete', [0, WALL.height - top / 2, 0]),
        ...(sill > 0 && { bottom: blk(w, sill, WALL.thick, 'concrete', [0, sill / 2, 0]) })
    };
}

/** A door leaf on a hinge group at its left edge, so turning the group's y opens it */
const leaf = (x) => ({ position: [x, 0, 0], children: { panel: blk(0.88, 2.03, 0.04, 'wood', [0.44, 1.015, 0]), knob: cyl(0.025, 0.06, 'brushedmetal', [0.8, 1.0, 0.04], [90, 0, 0]) } });

const steps = (count, rise, run, width) => Object.fromEntries(Array.from({ length: count }, (_, i) => [`step${String.fromCharCode(97 + i)}`, blk(width, rise * (i + 1), run, 'concrete', [0, (rise * (i + 1)) / 2, (count / 2 - i - 0.5) * run])]));

export const props = [
    prop({ kit, name: 'floorTile', title: 'Floor tile', summary: 'a 1 m square floor tile, 5 cm thick, its top at y 0', purposes: p(['tile a floor', 'square floor piece']),
        meshes: { tile: blk(1, 0.05, 1, 'stone', [0, -0.025, 0]) }, sockets: { top: { at: [0, 0, 0], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'wall', title: 'Wall', summary: 'a plain wall 2 m wide and 2.5 m high, 15 cm thick', purposes: p(['straight wall section', 'enclose a room']),
        meshes: { wall: blk(WALL.width, WALL.height, WALL.thick, 'concrete') }, sockets: { left: { at: [-1, 0, 0], facing: [-1, 0, 0] }, right: { at: [1, 0, 0], facing: [1, 0, 0] }, front: { at: [0, 1.2, 0.075], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'wallDoor', title: 'Wall with door', summary: 'a 2 m wall with a 0.9 × 2.05 m doorway for the door prop', purposes: p(['wall with a doorway', 'entrance in a wall']),
        meshes: holed(0.9, 2.05, 0), sockets: { left: { at: [-1, 0, 0], facing: [-1, 0, 0] }, right: { at: [1, 0, 0], facing: [1, 0, 0] }, door: { at: [-0.45, 0, 0], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'wallWindow', title: 'Wall with window', summary: 'a 2 m wall with a 1 × 1.1 m opening from 0.9 m up, for the window prop', purposes: p(['wall with a window opening', 'let light into a room']),
        meshes: holed(1, 1.1, 0.9), sockets: { left: { at: [-1, 0, 0], facing: [-1, 0, 0] }, right: { at: [1, 0, 0], facing: [1, 0, 0] }, window: { at: [0, 0.9, 0], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'door', title: 'Door', summary: 'a wooden door leaf on a hinge at its left edge; turn children.hinge.rotation to open it', purposes: p(['door that opens', 'hinged door for a doorway']),
        meshes: { hinge: leaf(-0.44) }, sockets: { handle: { at: [0.36, 1, 0.06], facing: [0, 0, 1] }, hinge: { at: [-0.44, 0, 0] } },
        exposes: [{ path: 'children.hinge.rotation', description: 'The door\'s swing: [0, 90, 0] opens it inwards' }, { path: 'children.hinge.animate', description: 'A keyframes clip of its rotation, such as the mechanisms\' hingeOpen' }] }),
    prop({ kit, name: 'window', title: 'Window', summary: 'a 1 × 1.1 m window: a frame, a glass pane and a sill', purposes: p(['glazed window', 'window pane in a frame']),
        meshes: { frameTop: blk(1, 0.06, 0.1, 'wood', [0, 1.07, 0]), frameBottom: blk(1, 0.06, 0.1, 'wood', [0, 0.03, 0]), frameLeft: blk(0.06, 1.1, 0.1, 'wood', [-0.47, 0.55, 0]), frameRight: blk(0.06, 1.1, 0.1, 'wood', [0.47, 0.55, 0]), pane: blk(0.88, 0.98, 0.01, 'glass', [0, 0.55, 0]), sill: blk(1.1, 0.04, 0.22, 'stone', [0, -0.02, 0.06]) },
        sockets: { sill: { at: [0, 0, 0.12], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'stairs', title: 'Stairs', summary: 'a flight of 6 steps, each 0.18 m high and 0.28 m deep, 1 m wide, climbing to -z', purposes: p(['stairs between floors', 'steps up to a platform']),
        meshes: steps(6, 0.18, 0.28, 1), sockets: { bottom: { at: [0, 0, 0.84], facing: [0, 0, 1] }, top: { at: [0, 1.08, -0.84], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'column', title: 'Column', summary: 'a round column 2.5 m high with a base and a capital, turned', purposes: p(['round pillar', 'support column in a hall']),
        meshes: { shaft: made(revolve({ profile: [[0, 0], [0.22, 0], [0.22, 0.12], [0.16, 0.18], [0.15, 2.3], [0.2, 2.38], [0.22, 2.5], [0, 2.5]], sides: 20 }), 'stone') },
        sockets: { top: { at: [0, 2.5, 0], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'railing', title: 'Railing', summary: 'a 2 m railing 1 m high: posts and a rail', purposes: p(['railing along stairs', 'balcony rail']),
        meshes: { rail: cyl(0.025, 2, 'brushedmetal', [0, 1, 0], [0, 0, 90]), ...Object.fromEntries([-1, -0.5, 0, 0.5, 1].map((x, i) => [`post${String.fromCharCode(97 + i)}`, cyl(0.02, 1, 'brushedmetal', [x * 0.98, 0.5, 0])])) },
        sockets: { left: { at: [-1, 0, 0], facing: [-1, 0, 0] }, right: { at: [1, 0, 0], facing: [1, 0, 0] }, lean: { at: [0, 1, 0.05], facing: [0, 0, 1] } } })
];
