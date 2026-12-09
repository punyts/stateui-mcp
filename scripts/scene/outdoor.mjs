// The outdoor kit (docs/design/scene-org.md): trees, a bush, a rock, a grass patch, a fence, a bench, a path tile and a
// lamp post, made to size in metres, each with its origin on the ground at its centre and its front +z.
import { customOf, loft, revolve, scatter } from '@punyts/stateui-app/core';
import { ball, blk, cyl, made, mat, merge, prop } from './kit.mjs';

const kit = 'outdoor';
const PURPOSES = ['landscape an outdoor 3D scene', 'garden or park scenery'];
const p = (own) => [...own, ...PURPOSES].slice(0, 8);

/** A trunk lofted up a gently bent path, thinning to the top */
const trunk = (height, r, lean = 0) => loft({ path: [[0, 0, 0], [lean * 0.3, height * 0.5, 0], [lean, height, 0]], radii: [r * 1.3, r, r * 0.7], sides: 10 });

/** Pine tiers: cones stacked up the trunk, each smaller */
const tiers = (count, base, height, radius) => merge(Array.from({ length: count }, (_, i) => {
    const k = 1 - i / (count + 1);
    const y = base + (i * height) / (count + 1);
    return revolve({ profile: [[0, y], [radius * k, y], [0, y + (height / count) * 1.6]], sides: 12 });
}));

/** Palm fronds: flat lofts leaning out and down from the crown */
const fronds = (height, length, count) => merge(Array.from({ length: count }, (_, i) => {
    const a = (2 * Math.PI * i) / count;
    const [x, z] = [Math.cos(a), Math.sin(a)];
    return loft({ path: [[0, height, 0], [x * length * 0.5, height + 0.25, z * length * 0.5], [x * length, height - 0.35, z * length]], radii: [[0.02, 0.005], [0.18, 0.01], [0.01, 0.003]], up: [0, 1, 0], sides: 6 });
}));

/** A rock: a ball pushed in and out by a fixed pattern, so every build gives the same rock */
function rock() {
    const shape = ball([0, 0.25, 0], [0.45, 0.3, 0.38], 10);
    return { ...shape, vertices: shape.vertices.map(([x, y, z], i) => {
        const k = 1 + 0.12 * Math.sin(i * 2.1) * Math.cos(i * 1.3);
        return [Math.round(x * k * 10_000) / 10_000, Math.max(0, Math.round(y * k * 10_000) / 10_000), Math.round(z * k * 10_000) / 10_000];
    }) };
}

/** The grass patch: blades scattered over the top of a 1 m square by `scatter`, drawn by a repeat3d */
function grass() {
    const ground = customOf({ kind: 'box', width: 1, height: 0.02, depth: 1 });
    const points = scatter(ground, 96, 7).filter(({ at }) => at[1] > 0.009);
    const records = Object.fromEntries(points.map(({ at, rotation }, i) => [`b${i + 1}`, { at: [at[0], 0.01, at[2]], rotation }]));
    return {
        ground: { component: 'mesh', geometry: { kind: 'box', width: 1, height: 0.02, depth: 1 }, material: mat('ground'), receiveShadow: true, position: [0, 0.01, 0] },
        blades: { component: 'repeat3d', records, row: { component: 'mesh', geometry: { kind: 'cone', radius: 0.012, height: 0.16 }, material: mat('foliage'), '<-position': '$row.at', '<-rotation': '$row.rotation' } }
    };
}

const fence = () => ({
    railTop: blk(2, 0.08, 0.03, 'wood', [0, 0.8, 0]), railLow: blk(2, 0.08, 0.03, 'wood', [0, 0.35, 0]),
    ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`picket${String.fromCharCode(97 + i)}`, blk(0.08, 1, 0.02, 'wood', [-0.96 + i * 0.24, 0.5, 0.025])]))
});

const grassPatch = prop({ kit, name: 'grassPatch', title: 'Grass patch', summary: 'a 1 m square of ground with grass blades scattered over it by scatter into a repeat3d', purposes: p(['patch of grass', 'tile a lawn']), meshes: {}, sockets: { centre: { at: [0, 0.02, 0], facing: [0, 1, 0] } } });
grassPatch.tree.children = grass();

export const props = [
    prop({ kit, name: 'treeRound', title: 'Round tree', summary: 'a broadleaf tree 4 m tall with a round crown', purposes: p(['shade tree in a park', 'round leafy tree']),
        meshes: { trunk: made(trunk(2.2, 0.15, 0.1), 'wood'), crown: made(merge(ball([0.1, 2.9, 0], [1.3, 1.1, 1.3], 14), ball([0.6, 2.5, 0.3], 0.7, 10), ball([-0.5, 2.6, -0.2], 0.75, 10)), 'foliage') },
        sockets: { trunk: { at: [0, 0, 0.25], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'treePine', title: 'Pine tree', summary: 'a conifer 5 m tall: tiers of cones up a straight trunk', purposes: p(['pine forest', 'conifer tree']),
        meshes: { trunk: made(trunk(1.4, 0.13), 'wood'), tiers: made(tiers(4, 1, 3.6, 1.4), 'foliage') },
        sockets: { trunk: { at: [0, 0, 0.2], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'treePalm', title: 'Palm tree', summary: 'a palm 5 m tall: a leaning trunk and drooping fronds', purposes: p(['palm tree on a beach', 'tropical tree']),
        meshes: { trunk: made(trunk(4.8, 0.13, 0.6), 'wood'), fronds: made(fronds(4.8, 2, 8), 'foliage', [0.6, 0, 0]) },
        sockets: { trunk: { at: [0, 0, 0.2], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'bush', title: 'Bush', summary: 'a low round bush 1.2 m across', purposes: p(['hedge or shrub', 'bush in a garden bed']),
        meshes: { leaves: made(merge(ball([0, 0.4, 0], [0.6, 0.45, 0.55], 12), ball([0.35, 0.35, 0.2], 0.35, 10), ball([-0.3, 0.3, -0.15], 0.38, 10)), 'foliage') } }),
    prop({ kit, name: 'rock', title: 'Rock', summary: 'a boulder about 0.9 m across, lumpy and flat underneath', purposes: p(['boulder in a landscape', 'rock to sit on']),
        meshes: { rock: made(rock(), 'stone') }, sockets: { top: { at: [0, 0.55, 0], facing: [0, 1, 0] } } }),
    grassPatch,
    prop({ kit, name: 'fence', title: 'Fence', summary: 'a 2 m picket fence 1 m high', purposes: p(['garden fence', 'picket fence round a yard']),
        meshes: fence(), sockets: { left: { at: [-1, 0, 0], facing: [-1, 0, 0] }, right: { at: [1, 0, 0], facing: [1, 0, 0] } } }),
    prop({ kit, name: 'bench', title: 'Bench', summary: 'a park bench 1.6 m long, seat 0.45 m high, back to -z', purposes: p(['park bench', 'bench a figure sits on']),
        meshes: { seat: blk(1.6, 0.05, 0.45, 'wood', [0, 0.45, 0]), back: blk(1.6, 0.35, 0.04, 'wood', [0, 0.72, -0.22], [-10, 0, 0]), legLeft: blk(0.06, 0.43, 0.45, 'metal', [-0.7, 0.215, 0]), legRight: blk(0.06, 0.43, 0.45, 'metal', [0.7, 0.215, 0]) },
        sockets: { seat1: { at: [-0.4, 0.475, 0.03], facing: [0, 0, 1] }, seat2: { at: [0.4, 0.475, 0.03], facing: [0, 0, 1] } } }),
    prop({ kit, name: 'pathTile', title: 'Path tile', summary: 'a 1 m stone path tile, its top at ground level', purposes: p(['garden path', 'paving stone']),
        meshes: { tile: blk(1, 0.04, 1, 'stone', [0, -0.02, 0]) }, sockets: { top: { at: [0, 0, 0], facing: [0, 1, 0] } } }),
    prop({ kit, name: 'lampPost', title: 'Lamp post', summary: 'a street lamp 3.5 m high with a lantern', purposes: p(['street light', 'lamp post along a path']),
        meshes: { post: made(revolve({ profile: [[0, 0], [0.12, 0], [0.1, 0.2], [0.05, 0.3], [0.045, 3.2], [0, 3.2]], sides: 12 }), 'metal'), lantern: cyl(0.14, 0.3, 'glass', [0, 3.35, 0], undefined, 0.1), cap: made(revolve({ profile: [[0.18, 3.5], [0, 3.62]], sides: 12 }), 'metal') },
        sockets: { light: { at: [0, 3.35, 0], facing: [0, -1, 0] } } })
];
