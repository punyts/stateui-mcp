// The universal org's parts (docs/design/scene-org.md), in the order the build writes them: the models, the controllers,
// the clip sets and camera moves, the figures, props and light rigs (assets, docs/design/assets.md), then a pack (a bundle part) per rig family,
// per prop kit and for staging.
import * as arm from './arm.mjs';
import * as biped from './biped.mjs';
import * as bird from './bird.mjs';
import * as chain from './chain.mjs';
import * as hand from './hand.mjs';
import * as quadruped from './quadruped.mjs';
import { props as furniture } from './furniture.mjs';
import { clips as mechanismClips, props as mechanisms } from './mechanisms.mjs';
import { props as outdoor } from './outdoor.mjs';
import { props as play } from './play.mjs';
import { props as room } from './room.mjs';
import { cameraMoves, lightRigs } from './staging.mjs';
import { controllers, models, MOVER_MODEL } from './logic.mjs';
import { CAMERA_CLIP_MODEL, CLIP_MODEL, n } from './kit.mjs';

/** The rig families: their figures, clips and controller */
export const FAMILIES = [
    { family: 'biped', title: 'Bipeds', module: biped, controller: 'walker' },
    { family: 'quadruped', title: 'Quadrupeds', module: quadruped, controller: 'pacer' },
    { family: 'bird', title: 'Birds', module: bird, controller: 'flyer' },
    { family: 'chain', title: 'Chains', module: chain, controller: 'swimmer' },
    { family: 'hand', title: 'Hands', module: hand },
    { family: 'arm', title: 'Arms', module: arm }
];

/** The prop kits */
export const KITS = [
    { kit: 'room', title: 'Room kit', props: room },
    { kit: 'furniture', title: 'Furniture kit', props: furniture },
    { kit: 'outdoor', title: 'Outdoor kit', props: outdoor },
    { kit: 'play', title: 'Play kit', props: play },
    { kit: 'mechanisms', title: 'Mechanisms kit', props: mechanisms }
];

/** A prop's taxonomy code (docs/design/assets.md) by its family or kit */
const PROP_TAXONOMY = {
    biped: 'people.figures', hand: 'people.hands',
    bird: 'nature.animals', chain: 'nature.animals', quadruped: 'nature.animals',
    arm: 'objects.mechanisms', mechanisms: 'objects.mechanisms',
    furniture: 'objects.furniture', play: 'objects.play',
    outdoor: 'places.outdoor', room: 'places.rooms',
    staging: 'scenes.staging'
};

/** The asset a figure, prop or light rig is: a prop under its family's taxonomy */
export function propAsset(part) {
    const taxonomy = PROP_TAXONOMY[part.name.split('.')[1]];
    if (taxonomy === undefined) throw new Error(`No taxonomy for ${part.name}`);
    return {
        type: 'prop', taxonomy, summary: part.summary, purposes: part.purposes, tree: part.tree, exposes: part.exposes,
        ...(part.rig !== undefined && { rig: part.rig }), ...(part.sockets !== undefined && Object.keys(part.sockets).length > 0 && { sockets: part.sockets })
    };
}

/** The asset a clip set is: its records under the clip model, camera moves under scenes.camera */
export function clipAsset(data) {
    return { type: 'clip', taxonomy: data.model === CAMERA_CLIP_MODEL ? 'scenes.camera' : 'scenes.motion', model: data.model, records: data.records };
}

/** The clip sets: a family's clips, the mechanisms' clips and the camera moves, each `{ dataset, model, records }` */
export const DATASETS = [
    ...FAMILIES.map(({ family, module }) => ({ dataset: n(family, 'clips'), model: CLIP_MODEL, records: module.clips })),
    { dataset: n('mechanisms', 'clips'), model: CLIP_MODEL, records: mechanismClips },
    { dataset: n('staging', 'cameraMoves'), model: CAMERA_CLIP_MODEL, records: cameraMoves }
];

/** Every composed part: the figures, the props and the light rigs */
export function components() {
    return [...FAMILIES.flatMap(({ module }) => module.figures), ...KITS.flatMap(({ props }) => props), ...lightRigs];
}

const SOURCES = ['Made by the build from parameters (scripts/scene)'];

/** Every pack of the org is free (docs/design/packs.md) */
const TERMS = { licence: 'free' };

/** The packs: one per rig family, one per kit and one for staging, as bundle parts naming what they ship */
export function packs() {
    const family = FAMILIES.map(({ family, title, module, controller }) => ({
        name: n(family, 'bundle'),
        bundle: {
            title: `${title} pack`,
            summary: `The ${family} figures, their clips${controller === undefined ? '' : ` and the ${controller} controller`}`,
            sources: SOURCES,
            terms: TERMS,
            parts: {
                models: controller === undefined ? [CLIP_MODEL] : [CLIP_MODEL, MOVER_MODEL],
                assets: [n(family, 'clips'), ...module.figures.map((figure) => figure.name)],
                ...(controller !== undefined && { logic: [n('motion', controller)] })
            }
        }
    }));
    const kits = KITS.map(({ kit, title, props }) => ({
        name: n(kit, 'bundle'),
        bundle: {
            title: `${title} pack`,
            summary: `The ${kit} props, made to size with their sockets${kit === 'mechanisms' ? ', and the clips that move them' : ''}`,
            sources: SOURCES,
            terms: TERMS,
            parts: { ...(kit === 'mechanisms' && { models: [CLIP_MODEL] }), assets: [...(kit === 'mechanisms' ? [n(kit, 'clips')] : []), ...props.map((part) => part.name)] }
        }
    }));
    const staging = {
        name: n('staging', 'bundle'),
        bundle: {
            title: 'Staging pack',
            summary: 'Light rigs for a scene and camera moves to play on its camera',
            sources: SOURCES,
            terms: TERMS,
            parts: { models: [CAMERA_CLIP_MODEL], assets: [n('staging', 'cameraMoves'), ...lightRigs.map((part) => part.name)] }
        }
    };
    return [...family, ...kits, staging];
}

/** The most a search phrase may hold, as the composed write checks */
const MAX_PURPOSE = 60;

/** Every part of the org by kind and name, checked: names unique, three to eight purposes of at most 60 characters */
export function sceneParts() {
    const parts = [
        ...models.map((model) => ({ kind: 'models', name: model.name })),
        ...DATASETS.map((data) => ({ kind: 'assets', name: data.dataset })),
        ...controllers.map((logic) => ({ kind: 'logic', name: logic.name })),
        ...components().map((part) => ({ kind: 'assets', name: part.name })),
        ...packs().map((pack) => ({ kind: 'bundles', name: pack.name }))
    ];
    const seen = new Set();
    for (const part of parts) {
        const key = `${part.kind}/${part.name}`;
        if (seen.has(key)) throw new Error(`Two parts are ${key}`);
        seen.add(key);
    }
    for (const part of components()) {
        if (part.purposes.length < 3 || part.purposes.length > 8) throw new Error(`${part.name} has ${part.purposes.length} purposes`);
        const long = part.purposes.find((purpose) => purpose.length > MAX_PURPOSE);
        if (long !== undefined) throw new Error(`${part.name}: "${long}" is longer than ${MAX_PURPOSE} characters`);
    }
    return parts;
}

export { controllers, models };
