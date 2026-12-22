// The universal org's models and controllers (docs/design/scene-org.md): the clip and camera clip models, the mover model
// a controller keeps a figure's motion in, and the walker, pacer, flyer and swimmer logic modules. A controller is a lookup
// table per figure record (a machine's state path names one value, so a table gives each record its own mode) and a
// rule per mode that sets the record's animate from the bound clips, with the clip's blend.
import { RIG_FAMILY_NAMES } from '@punyts/stateui-app/core';
import { CAMERA_CLIP_MODEL, CLIP_MODEL, n } from './kit.mjs';

export const MOVER_MODEL = n('motion', 'mover');

export const models = [
    {
        name: CLIP_MODEL,
        summary: 'A clip: keyframes of a rig family\'s bone turns, or of a moving part\'s rotation or position',
        purposes: ['animation clip for a rigged figure', 'walk cycle as data', 'keyframes a rule plays on a mesh'],
        fields: {
            rig: { type: 'string', label: 'Rig family', description: `The rig family whose bones the keys turn (${RIG_FAMILY_NAMES.join(', ')}); none for a clip of a part\'s rotation or position` },
            duration: { type: 'number', label: 'Duration', required: true, description: 'Milliseconds from the first key to the last' },
            loop: { type: 'boolean', label: 'Loop', default: false },
            blend: { type: 'number', label: 'Blend', default: 200, description: 'Milliseconds to ease from the clip it replaces' },
            keys: { type: 'array', label: 'Keys', required: true, description: 'Keyframes { at: 0 to 1, pose?, rotation?, position?, event? }, at most 256' }
        }
    },
    {
        name: CAMERA_CLIP_MODEL,
        summary: 'A camera move: keyframes of the camera\'s position and target',
        purposes: ['camera move for a scene', 'orbit or dolly the camera', 'fly-through of a 3D scene'],
        fields: {
            duration: { type: 'number', label: 'Duration', required: true, description: 'Milliseconds from the first key to the last' },
            loop: { type: 'boolean', label: 'Loop', default: false },
            keys: { type: 'array', label: 'Keys', required: true, description: 'Keyframes { at: 0 to 1, position, target }' }
        }
    },
    {
        name: MOVER_MODEL,
        summary: 'How a figure is moving: its speed and rise, the mode a controller gives it, and the clip it plays',
        purposes: ['state of a walking figure', 'character controller record', 'where a figure is heading'],
        fields: {
            speed: { type: 'number', label: 'Speed', default: 0, description: 'Metres a second along the floor, from the game loop\'s velocity' },
            vy: { type: 'number', label: 'Rise', default: 0, description: 'Metres a second up; below 0 it is falling' },
            airborne: { type: 'boolean', label: 'Airborne', default: false },
            grounded: { type: 'boolean', label: 'On the ground', default: true, description: 'For a swimmer: on land, where it slithers' },
            mode: { type: 'string', label: 'Mode', description: 'The controller\'s mode, the name of the clip it plays' },
            at: { type: 'array', label: 'At', description: 'Where the figure stands, [x, y, z]' },
            target: { type: 'array', label: 'Target', description: 'A floor point it heads for, [x, y, z]' },
            heading: { type: 'number', label: 'Heading', default: 0, description: 'Its turn about y in degrees, facing the target' },
            animate: { type: 'object', label: 'Animate', description: 'The keyframes animate the figure\'s body links to' }
        }
    }
];

/** The animate of a clip, read from the family's clip set where the runtime holds it (`$.runtime.assets`, docs/design/assets.md) */
const play = (clipSet, clipName) => {
    const clip = `$.runtime.assets.${clipSet}.records.${clipName}`;
    return { name: 'keyframes', duration: `{{ ${clip}.duration }}`, loop: `{{ ${clip}.loop }}`, blend: `{{ ${clip}.blend }}`, keys: `{{ ${clip}.keys }}` };
};

/**
 * A controller: the mode table, a rule per mode that plays its clip from its family's clip set, and the heading toward a
 * target. It moves a figure on screen only, so it runs in the browser, where the clip set is
 */
function controller({ name, binding, family, summary, inputs, rows, modes }) {
    const clipSet = n(family, 'clips');
    const record = `$.data.${binding}.{id}`;
    const units = {
        'tables.mode': { inputs: Object.fromEntries(Object.entries(inputs).map(([key, input]) => [key, { path: `${record}.${input.field}`, ...input.split }])), outputs: { mode: `${record}.mode` }, rows, runs: 'browser' }
    };
    for (const [mode, clipName] of Object.entries(modes)) {
        units[`rules.play${mode[0].toUpperCase()}${mode.slice(1)}`] = { when: { path: `${record}.mode`, is: mode }, do: [{ command: 'set', target: `${record}.animate`, value: play(clipSet, clipName) }], runs: 'browser' };
    }
    units['rules.face'] = { when: { path: `${record}.target`, if: `!!${record}.at` }, do: [{ command: 'set', target: `${record}.heading`, value: `{{ heading(${record}.at, $trigger) }}` }], runs: 'browser' };
    return { name: n('motion', name), summary, needs: { [binding]: { model: MOVER_MODEL } }, params: {}, units };
}

export const controllers = [
    controller({
        name: 'walker',
        binding: 'walker',
        family: 'biped',
        summary: 'Walks a biped: idle, walk, run, jump and fall by its speed and rise, each playing its clip',
        inputs: { airborne: { field: 'airborne', split: { values: [true, '*'] } }, rise: { field: 'vy', split: { breaks: [0] } }, speed: { field: 'speed', split: { breaks: [0.2, 3] } } },
        rows: [{ airborne: true, rise: '>=0', mode: 'jump' }, { airborne: true, rise: '<0', mode: 'fall' }, { speed: '>=3', mode: 'run' }, { speed: '>=0.2', mode: 'walk' }, { mode: 'idle' }],
        modes: { idle: 'idle', walk: 'walk', run: 'run', jump: 'jumpAir', fall: 'fall' }
    }),
    controller({
        name: 'pacer',
        binding: 'pacer',
        family: 'quadruped',
        summary: 'Paces a quadruped: idle, walk, trot, gallop and jump by its speed, each playing its clip',
        inputs: { airborne: { field: 'airborne', split: { values: [true, '*'] } }, speed: { field: 'speed', split: { breaks: [0.2, 1.5, 4] } } },
        rows: [{ airborne: true, mode: 'jump' }, { speed: '>=4', mode: 'gallop' }, { speed: '>=1.5', mode: 'trot' }, { speed: '>=0.2', mode: 'walk' }, { mode: 'idle' }],
        modes: { idle: 'idle', walk: 'walk', trot: 'trot', gallop: 'gallop', jump: 'jump' }
    }),
    controller({
        name: 'flyer',
        binding: 'flyer',
        family: 'bird',
        summary: 'Flies a bird: idle and hop on the ground, flap rising and glide sinking, each playing its clip',
        inputs: { airborne: { field: 'airborne', split: { values: [true, '*'] } }, rise: { field: 'vy', split: { breaks: [0] } }, speed: { field: 'speed', split: { breaks: [0.1] } } },
        rows: [{ airborne: true, rise: '>=0', mode: 'flap' }, { airborne: true, rise: '<0', mode: 'glide' }, { speed: '>=0.1', mode: 'hop' }, { mode: 'idle' }],
        modes: { idle: 'idle', hop: 'hop', flap: 'flap', glide: 'glide' }
    }),
    controller({
        name: 'swimmer',
        binding: 'swimmer',
        family: 'chain',
        summary: 'Moves a chain: swim and sway in water, slither and coil on the ground, each playing its clip',
        inputs: { grounded: { field: 'grounded', split: { values: [true, '*'] } }, speed: { field: 'speed', split: { breaks: [0.1] } } },
        rows: [{ grounded: true, speed: '>=0.1', mode: 'slither' }, { grounded: true, mode: 'coil' }, { speed: '>=0.1', mode: 'swim' }, { mode: 'sway' }],
        modes: { slither: 'slither', coil: 'coil', swim: 'swim', sway: 'sway' }
    })
];
