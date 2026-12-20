// The kit of the universal org (docs/design/scene-org.md): part names, material tokens, geometry helpers over the mesh
// generators, and the builders that turn a family's skeleton into a figure, a pose function into a clip, and a set of
// meshes into a prop. Every mesh is made here from parameters; nothing is traced or copied.
import { combine, customOf, loft, revolve } from '@punyts/stateui-app/core';

/** A part's name, `universal.<subject>.<name>` (its address `scene.<kind>.universal.<subject>.<name>`) */
export const n = (subject, name) => `universal.${subject}.${name}`;

/** The material tokens of a theme's material facet, by material name: never literal values */
export const mat = (name) => ({ color: `{material.${name}.color}`, roughness: `{material.${name}.roughness}`, metalness: `{material.${name}.metalness}` });

/** The clip model and the camera clip model every clip dataset and camera move uses */
export const CLIP_MODEL = n('scene', 'clip');
export const CAMERA_CLIP_MODEL = n('scene', 'cameraClip');

const r4 = (value) => {
    const rounded = Math.round(value * 10_000) / 10_000;
    return Object.is(rounded, -0) ? 0 : rounded;
};
const r2 = (value) => {
    const rounded = Math.round(value * 100) / 100;
    return Object.is(rounded, -0) ? 0 : rounded;
};

/** A geometry moved by `[x, y, z]` and scaled by `k` about the origin first */
export function placed(geometry, [x, y, z], k = 1) {
    return { ...geometry, vertices: geometry.vertices.map(([a, b, c]) => [r4(a * k + x), r4(b * k + y), r4(c * k + z)]) };
}

/** A ball of radius r (or [rx, ry, rz]) at a point, made by revolving a half circle */
export function ball(at, r, sides = 10) {
    const [rx, ry, rz] = Array.isArray(r) ? r : [r, r, r];
    const rings = Math.max(4, Math.round(sides / 2));
    const profile = Array.from({ length: rings + 1 }, (_, i) => {
        const angle = -Math.PI / 2 + (Math.PI * i) / rings;
        return [r4(Math.cos(angle)), r4(Math.sin(angle))];
    });
    const unit = revolve({ profile, sides });
    return { ...unit, vertices: unit.vertices.map(([a, b, c]) => [r4(a * rx + at[0]), r4(b * ry + at[1]), r4(c * rz + at[2])]) };
}

/** A tube between two points, radius r0 at a and r1 at b (each a number or [width, height]) */
export function limb(a, b, r0, r1 = r0, sides = 8, up) {
    return loft({ path: [a, b], radii: [r0, r1], sides, ...(up !== undefined && { up }) });
}

/** Several geometries as one mesh */
export const merge = (...parts) => combine(parts.flat());

/** A primitive mesh geometry as a custom one, moved to a point */
export const prim = (geometry, at = [0, 0, 0]) => placed(customOf(geometry), at);

/** Unit vector */
const unit = ([x, y, z]) => {
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length];
};

/**
 * A skeleton from joints: `bones` maps each bone to `[parent, head, tail]`; `mirror` lists the `L` bones whose `R`
 * twin is the same with x negated. Gives the skin's `{ bones }`
 */
export function skeleton(bones) {
    const out = {};
    for (const [name, [parent, head, tail]] of Object.entries(bones)) {
        out[name] = { ...(parent !== undefined && { parent }), head: head.map(r4), tail: tail.map(r4) };
        if (name.endsWith('L') && !name.startsWith('x')) {
            const twin = `${name.slice(0, -1)}R`;
            if (bones[twin] !== undefined) continue;
            const flip = ([x, y, z]) => [r4(-x), r4(y), r4(z)];
            const parentTwin = parent !== undefined && parent.endsWith('L') ? `${parent.slice(0, -1)}R` : parent;
            out[twin] = { ...(parentTwin !== undefined && { parent: parentTwin }), head: flip(head), tail: flip(tail) };
        }
    }
    return out;
}

/** Every joint scaled by k about the origin */
export function scaledBones(bones, k) {
    return Object.fromEntries(Object.entries(bones).map(([name, [parent, head, tail]]) => [name, [parent, head.map((v) => v * k), tail.map((v) => v * k)]]));
}

/** The body of a skeleton: a tube along each bone with radii, a ball where a bone asks for one */
export function bodyOf(skin, shape, sides = 8) {
    const parts = [];
    for (const [name, [r0, r1, extra]] of Object.entries(shape)) {
        const bone = skin.bones[name];
        if (bone === undefined) throw new Error(`No bone ${name} to shape`);
        if (extra === 'ball') parts.push(ball([(bone.head[0] + bone.tail[0]) / 2, (bone.head[1] + bone.tail[1]) / 2, (bone.head[2] + bone.tail[2]) / 2], r0, sides));
        else parts.push(limb(bone.head, bone.tail, r0, r1, sides));
    }
    return combine(parts);
}

/** The point a share of the way along a bone */
export function along(bone, share) {
    return bone.head.map((value, i) => r4(value + (bone.tail[i] - value) * share));
}

/**
 * A figure: a composed component whose root group3d holds the skinned `body` mesh and, as its siblings, the attach
 * groups that follow a bone (a group3d's `bone` follows a sibling mesh). `attach` maps a group to `[bone, at]`
 */
export function figure({ family, name, title, summary, purposes, skin, geometry, material, springs, attach, look = 'head', chain = 2 }) {
    const body = {
        component: 'mesh',
        geometry,
        material: mat(material),
        skin,
        pose: {},
        castShadow: true,
        ...(springs !== undefined && { springs }),
        ...(look !== undefined && { look: { bone: look, most: 60, chain } })
    };
    const children = { body };
    for (const [group, [bone, at]] of Object.entries(attach)) {
        children[group] = { component: 'group3d', bone: { mesh: 'body', name: bone }, position: at.map(r4), children: {} };
    }
    const exposes = [
        { path: 'position', description: 'Where the figure stands, [x, y, z]: its feet on y 0 at the origin' },
        { path: 'rotation', description: 'Its turn in degrees about x, y and z; [0, heading, 0] faces it along the floor' },
        { path: 'scale', description: 'Its size, [1, 1, 1] at the nominal size' },
        { path: 'children.body.material', description: 'Its material: token references of a theme\'s material facet' },
        { path: 'children.body.pose', description: `The turn of its ${family} bones in degrees, [rx, ry, rz] each` },
        { path: 'children.body.animate', description: `A clip of the ${family} clips playing on it, as a keyframes animate` },
        ...Object.entries(attach).map(([group, [bone]]) => ({ path: `children.${group}.children`, description: `What it carries on its ${bone} bone` }))
    ];
    return {
        kind: 'components',
        name,
        tree: { component: 'group3d', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], children },
        exposes,
        summary: `${title}: ${summary}`.slice(0, 120),
        category: 'graphics',
        purposes,
        rig: family
    };
}

/** A clip record: a family's keyframes, `keys` of `{ at, pose, event? }` */
export function clip(family, { duration, loop = true, blend = 200, keys }) {
    return { rig: family, duration, loop, blend, keys: keys.map((key) => ({ at: r4(key.at), pose: roundPose(key.pose), ...(key.event !== undefined && { event: key.event }) })) };
}

const roundPose = (pose) => Object.fromEntries(Object.entries(pose).map(([bone, angles]) => [bone, angles.map(r2)]));

/** Keys sampled from a pose function of the phase 0..1, `steps` apart, the last key the first again for a loop */
export function cycle(family, { duration, steps = 8, loop = true, blend = 200, events = {} }, poseAt) {
    const keys = [];
    for (let i = 0; i <= steps; i += 1) {
        const at = i / steps;
        keys.push({ at, pose: poseAt(at), ...(events[i] !== undefined && { event: events[i] }) });
    }
    return clip(family, { duration, loop, blend, keys });
}

/** Keys from poses at given times: `[[at, pose, event?], ...]` */
export function posed(family, { duration, loop = false, blend = 200 }, frames) {
    return clip(family, { duration, loop, blend, keys: frames.map(([at, pose, event]) => ({ at, pose, ...(event !== undefined && { event }) })) });
}

/** sin of a phase in turns, and its cosine */
export const wave = (t, shift = 0) => Math.sin(2 * Math.PI * (t + shift));

/** A pose with the left bone's angles and the right one's mirrored about the body's middle (ry and rz negated) */
export function both(name, [x, y, z]) {
    return { [`${name}L`]: [x, y, z], [`${name}R`]: [x, -y, -z] };
}

/** Meshes by key as nodes; an entry with `children` is a group3d of its own (a lid, a door leaf), turning about its origin */
function nodesOf(meshes) {
    const children = {};
    for (const [key, { geometry, material, position, rotation, animate, children: inner }] of Object.entries(meshes)) {
        const placement = {
            ...(position !== undefined && { position: position.map(r4) }),
            ...(rotation !== undefined && { rotation: rotation.map(r2) }),
            ...(animate !== undefined && { animate })
        };
        children[key] = inner !== undefined
            ? { component: 'group3d', ...placement, children: nodesOf(inner) }
            : { component: 'mesh', geometry, material: mat(material), castShadow: true, receiveShadow: true, ...placement };
    }
    return children;
}

/**
 * A prop: a composed group3d of meshes, made to size in metres, its origin on the floor at its centre and its front
 * +z, with its sockets. `meshes` maps a key to `{ geometry, material, position?, rotation? }`
 */
export function prop({ kit, name, title, summary, purposes, meshes, sockets = {}, exposes = [] }) {
    const children = nodesOf(meshes);
    return {
        kind: 'components',
        name: n(kit, name),
        tree: { component: 'group3d', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], children },
        exposes: [
            { path: 'position', description: 'Where the prop stands, [x, y, z]: its base centre' },
            { path: 'rotation', description: 'Its turn in degrees about x, y and z' },
            { path: 'scale', description: 'Its size, [1, 1, 1] at its real size in metres' },
            ...exposes
        ],
        summary: `${title}: ${summary}`.slice(0, 120),
        category: 'graphics',
        purposes,
        sockets: Object.fromEntries(Object.entries(sockets).map(([key, socket]) => [key, { at: socket.at.map(r4), ...(socket.facing !== undefined && { facing: unit(socket.facing).map(r4) }) }]))
    };
}

/** A box mesh of w × h × d whose centre is at [x, y, z] (y defaults to resting on the floor) */
export const blk = (w, h, d, material, [x, y, z] = [0, h / 2, 0], rotation) => ({ geometry: { kind: 'box', width: w, height: h, depth: d }, material, position: [x, y, z], ...(rotation !== undefined && { rotation }) });

/** A cylinder mesh of radius r and height h, centred at [x, y, z] */
export const cyl = (r, h, material, [x, y, z] = [0, h / 2, 0], rotation, radiusTop) => ({ geometry: { kind: 'cylinder', radiusTop: radiusTop ?? r, radiusBottom: r, height: h }, material, position: [x, y, z], ...(rotation !== undefined && { rotation }) });

/** A sphere mesh of radius r centred at [x, y, z] */
export const sph = (r, material, at) => ({ geometry: { kind: 'sphere', radius: r }, material, position: at });

/** A mesh of a custom geometry made by a generator */
export const made = (geometry, material, position, rotation) => ({ geometry, material, ...(position !== undefined && { position }), ...(rotation !== undefined && { rotation }) });
