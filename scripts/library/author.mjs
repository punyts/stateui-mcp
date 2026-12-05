// Writes the library's bundles (docs/design/statenet-library.md) through a server's tools, as an agent would: each
// bundle's reference sets, models, lenses, sample datasets, logic modules, composed components and screen patterns.
// Every bundle's parts are written before any is released, since a release refuses a part whose models, reference
// sets or datasets are missing, and a universal bundle names common models. The bundles are defined in universal.mjs,
// common.mjs, business.mjs, science.mjs, personal.mjs, the industry verticals in industry/ and the science verticals
// in science/ (helpers in lib.mjs and kit.mjs); part names are `<scope>.<subject>.<name>`, the address `library.<kind>.<scope>.<subject>.<name>` (lib.mjs `addressOf`).
// buildLibrarySeed.mjs releases them.
import { bundles as universal } from './universal.mjs';
import { bundles as common } from './common.mjs';
import { bundles as business } from './business.mjs';
import { bundles as science } from './science.mjs';
import { bundles as personal } from './personal.mjs';
import { bundles as industry } from './industry/index.mjs';
import { bundles as scienceVerticals } from './science/index.mjs';
import { labelCodes } from './kit.mjs';

/** Every bundle of the library, in the order they are written */
export const BUNDLES = Object.freeze([...universal, ...common,
    ...labelCodes([...business, ...science, ...personal, ...industry, ...scienceVerticals],
        [...universal, ...common, ...business, ...science, ...personal, ...industry, ...scienceVerticals])]);

/** How many operations one write takes at most */
const CHUNK = 50;

/** The tools by name, each call throwing with the tool's answer when it is refused */
export function caller(tools) {
    const byName = new Map(tools.map((tool) => [tool.name, tool]));
    return async (name, args) => {
        const tool = byName.get(name);
        if (tool === undefined) throw new Error(`No tool ${name}`);
        const outcome = await tool.run(args);
        if (outcome.isError) {
            const asked = JSON.stringify(args).slice(0, 200);
            throw new Error(`${name} ${asked} failed: ${JSON.stringify(outcome.body).slice(0, 4000)}`);
        }
        return outcome.body;
    };
}

function modelOperations(model) {
    const operations = [];
    for (const [field, declaration] of Object.entries(model.fields ?? {})) {
        operations.push({ op: 'set', field, ...declaration });
    }
    for (const [subtype, definition] of Object.entries(model.subtypes ?? {})) {
        operations.push({ op: 'subtype', subtype, summary: definition.summary });
        for (const [field, declaration] of Object.entries(definition.fields ?? {})) {
            operations.push({ op: 'set', subtype, field, ...declaration });
        }
    }
    return operations;
}

const HEADER_KEYS = ['summary', 'purposes', 'fits', 'roleOf', 'relates', 'classifies', 'extends', 'composes'];

async function writeModel(call, model) {
    const keys = HEADER_KEYS.filter((key) => model[key] !== undefined);
    const header = Object.fromEntries(keys.map((key) => [key, model[key]]));
    const operations = modelOperations(model);
    let revision;
    for (let at = 0; at < Math.max(operations.length, 1); at += CHUNK) {
        const chunk = operations.slice(at, at + CHUNK);
        const written = await call('ui_model_write', {
            model: model.name,
            ...(at === 0 ? header : {}),
            ...(revision !== undefined ? { expectedRevision: revision } : {}),
            ...(chunk.length > 0 ? { operations: chunk } : {})
        });
        revision = written.revision;
    }
}

async function writeData(call, data) {
    const operations = Object.entries(data.records).map(([key, value]) => ({ op: 'set', path: key, value }));
    for (let at = 0; at < operations.length; at += CHUNK) {
        const chunk = operations.slice(at, at + CHUNK);
        const first = at === 0 ? { model: data.model } : {};
        await call('ui_data_write', { dataset: data.dataset, ...first, operations: chunk });
    }
}

/** Writes the parts of one bundle */
async function writeBundle(call, bundle) {
    for (const { name, ...reference } of bundle.references ?? []) await call('ui_reference_write', { name, reference });
    for (const model of bundle.models ?? []) await writeModel(call, model);
    for (const { name, ...lens } of bundle.lenses ?? []) await call('ui_lens_write', { name, lens });
    for (const data of bundle.data ?? []) await writeData(call, data);
    for (const logic of bundle.logic ?? []) {
        const operations = Object.entries(logic.units).map(([unit, value]) => ({ op: 'set', unit, value }));
        const params = logic.params ?? {};
        await call('ui_logic_write', { module: logic.name, needs: logic.needs, params, operations });
    }
    for (const { name, ...component } of bundle.components ?? []) {
        await call('ui_composed_write', { name, ...component });
    }
    for (const { name, preview: _preview, ...pattern } of bundle.patterns ?? []) {
        await call('ui_pattern_write', { name, kind: 'screen', ...pattern });
    }
}

/** The part kind of each group of a bundle, in release order */
const RELEASE_GROUPS = ['references', 'models', 'lenses', 'data', 'logic', 'components', 'patterns'];

/** The parts of a bundle, by kind and name, in release order */
export function bundleParts(bundle) {
    const partsOf = (kind) => (bundle[kind] ?? []).map((part) => ({ kind, name: part.name ?? part.dataset }));
    return RELEASE_GROUPS.flatMap(partsOf);
}

/** Writes every bundle through the tools (`createAgentTools`), unreleased. A refused call throws */
export async function writeLibrary(tools, bundles = BUNDLES) {
    const call = caller(tools);
    for (const bundle of bundles) await writeBundle(call, bundle);
}
