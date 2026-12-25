// Writes the library's bundles (docs/design/statenet-library.md) through a server's tools, as an agent would: each
// bundle's themes, reference sets, models, lenses, sample datasets, logic modules, composed components and screen
// patterns, then its preview app and the bundle part that names them all (docs/design/library-bundles.md). Every
// bundle's parts are written before any preview app or bundle part, since an app and a bundle refuse a part that is
// missing, and a release refuses a part whose models, reference sets or datasets are missing. The bundles are defined
// in universal.mjs, common.mjs, business.mjs, science.mjs, personal.mjs, the industry verticals in industry/ and the
// science verticals in science/, the general screens and composed components in screens.mjs (helpers in lib.mjs and kit.mjs); part names are `<scope>.<subject>.<name>`, the
// address `library.<kind>.<scope>.<subject>.<name>` (lib.mjs `addressOf`). buildLibrarySeed.mjs releases them.
import { bundles as universal } from './universal.mjs';
import { bundles as screens } from './screens.mjs';
import { bundles as common } from './common.mjs';
import { bundles as business } from './business.mjs';
import { bundles as science } from './science.mjs';
import { bundles as personal } from './personal.mjs';
import { bundles as industry } from './industry/index.mjs';
import { bundles as scienceVerticals } from './science/index.mjs';
import { labelCodes, scopeKit } from './kit.mjs';
import { partName } from './lib.mjs';

/** The theme every preview app uses: the token defaults with a neutral accent */
export const PREVIEW_THEME = partName('universal', 'preview', 'theme');

/** The bundle that holds the preview theme */
const preview = scopeKit('universal').bundle('preview', {
    title: 'Library previews',
    summary: 'The theme the library’s preview apps use',
    sources: [],
    themes: [{ name: PREVIEW_THEME, tokens: { 'color.accent.base': '#18181b', 'radius.md': '6px' } }]
});

/** Every bundle of the library, in the order they are written */
export const BUNDLES = Object.freeze([preview, ...screens, ...universal, ...common,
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
    for (const { name, tokens } of bundle.themes ?? []) {
        const operations = Object.entries(tokens).map(([path, value]) => ({ op: 'set', path, value }));
        await call('ui_theme_write', { theme: name, operations });
    }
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
        await call('ui_composed_write', { name, ...component, ...fixedOf(component.tree) });
    }
    for (const { name, preview: _preview, ...pattern } of bundle.patterns ?? []) {
        await call('ui_pattern_write', { name, kind: 'screen', ...pattern, ...fixedOf(pattern.tree) });
    }
}

/** The components whose `variant` says how much an action matters (solid for the main one, ghost beside it) */
const EMPHASIS = new Set(['button', 'toggleButton', 'buttonGroup']);

/**
 * The `fixed` of a library part's tree (docs/design/theme-presentation.md): the path of every button's `variant`, so
 * a dialog's main action stays solid and its cancel ghost under any theme. The part's other look values stay
 * suggestions the app's theme overrides. A node of a composed component (a dotted name) is not opened: its keys are
 * overrides of its own tree, which keeps its own `fixed`
 */
function fixedOf(tree) {
    const paths = [];
    const visit = (value, path) => {
        if (typeof value !== 'object' || value === null || Array.isArray(value)) return;
        const node = typeof value.component === 'string';
        if (node && value.component.includes('.')) return;
        for (const [key, child] of Object.entries(value)) {
            const at = path === '' ? key : `${path}.${key}`;
            if (node && key === 'variant' && EMPHASIS.has(value.component)) paths.push(at);
            else visit(child, at);
        }
    };
    visit(tree, '');
    return paths.length > 0 ? { fixed: paths } : {};
}

/** A screen name for a pattern: the last segment of its name in lower case with dashes */
const screenName = (pattern) => pattern.split('.').pop().replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The preview apps written, by name: a bundle whose every screen pattern was refused has none */
const previews = new Set();

/**
 * A bundle's pack terms (docs/design/packs.md, "Packs"): its own, or free with the credit its sources' licences ask for,
 * each source under an attribution licence (CC BY) named with its licence
 */
export function termsOf(bundle) {
    if (bundle.terms !== undefined) return bundle.terms;
    const credited = (bundle.sources ?? []).filter((source) => /\bCC BY\b/.test(source))
        .map((source) => source.replace(/,\s*[^,()]*\)$/, ')'));
    return { licence: 'free', ...(credited.length > 0 && { credit: credited.join('; ') }) };
}

/** The binding names a bundle's patterns read, `$.data.<name>` */
const readBindings = (bundle) => new Set([...JSON.stringify(bundle.patterns ?? [])
    .matchAll(/\$\.data\.([A-Za-z_]\w*)/g)].map((match) => match[1]));

/**
 * The datasets a bundle's preview binds: its own sample datasets and, for a binding its patterns read that it has no
 * dataset for, that binding's dataset in another bundle, one of its own scope first
 */
function previewData(bundle, bundles) {
    const data = Object.fromEntries((bundle.data ?? []).map((d) => [d.binding, { dataset: d.dataset }]));
    const own = bundles.filter((b) => b.scope === bundle.scope);
    const others = [...own, ...bundles.filter((b) => b.scope !== bundle.scope)].flatMap((b) => b.data ?? []);
    for (const binding of readBindings(bundle)) {
        const found = binding in data ? undefined : others.find((d) => d.binding === binding);
        if (found !== undefined) data[binding] = { dataset: found.dataset };
    }
    return data;
}

/**
 * Writes a bundle's preview app: one screen per screen pattern, made with its default params, over the bundle's sample
 * datasets (and the other bundles' datasets its patterns read) and the logic modules they satisfy, in the preview
 * theme. A pattern the app refuses is left out and named in `skipped`
 */
async function writePreview(call, bundle, bundles, skipped) {
    const data = previewData(bundle, bundles);
    const logic = Object.fromEntries((bundle.logic ?? [])
        .filter((module) => Object.keys(module.needs ?? {}).every((binding) => binding in data))
        .map((module) => [module.name, { params: {} }]));
    let revision;
    const names = ['home'];
    for (const pattern of bundle.patterns ?? []) {
        try {
            if (revision === undefined) {
                const created = await call('ui_app_create', { name: bundle.preview, title: bundle.title,
                    themes: [PREVIEW_THEME], data, logic, home: { pattern: pattern.name } });
                revision = created.revision;
                continue;
            }
            const base = screenName(pattern.name);
            const name = names.includes(base) ? `${base}-${names.length}` : base;
            const screen = await call('ui_screen_create', { app: bundle.preview, name,
                expectedRevision: revision, title: pattern.summary.slice(0, 80), pattern: pattern.name });
            revision = screen.revision;
            names.push(name);
        } catch (error) {
            const reason = String(error.message ?? error).replace(/^.*? failed: /, '').slice(0, 1500);
            skipped.push(`${pattern.name}: ${reason}`);
        }
    }
    if (revision === undefined) return;
    previews.add(bundle.preview);
    const { credit } = termsOf(bundle);
    if (credit === undefined) return;
    try {
        await call('ui_nodes_write', { app: bundle.preview, screen: 'home', expectedRevision: revision, operations: [
            { op: 'set', path: 'root.children.packCredit', value: { component: 'text', textRole: 'caption', _text: `Credit: ${credit}` } }] });
    } catch (error) {
        skipped.push(`${bundle.preview} credit: ${String(error.message ?? error).replace(/^.*? failed: /, '').slice(0, 500)}`);
    }
}

/** The part kind of each group of a bundle, in release order; the bundle part, which names them, comes last */
const RELEASE_GROUPS = ['themes', 'references', 'models', 'lenses', 'data', 'logic', 'components', 'patterns', 'apps'];

/** The name of a bundle's bundle part, `<scope>.<subject>.bundle` */
export const bundleName = (bundle) => partName(bundle.scope, bundle.subject, 'bundle');

/** The parts of a bundle, by kind and name, in release order, its bundle part last */
export function bundleParts(bundle) {
    const partsOf = (kind) => kind === 'apps'
        ? (previews.has(bundle.preview) ? [{ kind, name: bundle.preview }] : [])
        : (bundle[kind] ?? []).map((part) => ({ kind, name: part.name ?? part.dataset }));
    return [...RELEASE_GROUPS.flatMap(partsOf), { kind: 'bundles', name: bundleName(bundle) }];
}

/** Writes a bundle's bundle part: its title, summary, sources, fits, the name of every part it ships and its pack terms */
async function writeBundlePart(call, bundle) {
    const parts = {};
    for (const { kind, name } of bundleParts(bundle)) if (kind !== 'bundles') (parts[kind] ??= []).push(name);
    const models = (bundle.models ?? []).map((model) => model.name.split('.').pop());
    const summary = bundle.summary ?? (models.length > 0 ? `${bundle.title}: ${models.join(', ')}` : bundle.title);
    await call('ui_bundle_write', { name: bundleName(bundle), bundle: { title: bundle.title, summary,
        sources: bundle.sources ?? [], ...(bundle.fits !== undefined ? { fits: bundle.fits } : {}), parts, terms: termsOf(bundle) } });
}

/**
 * Writes every bundle through the tools (`createAgentTools`), unreleased: every bundle's parts, then each bundle's
 * preview app and bundle part (`previews: false` leaves both out). A refused call throws, except a preview screen,
 * which is left out. Answers the preview screens left out, each with the reason
 */
export async function writeLibrary(tools, bundles = BUNDLES, { previews: withPreviews = true } = {}) {
    const call = caller(tools);
    for (const bundle of bundles) await writeBundle(call, bundle);
    const skipped = [];
    if (!withPreviews) return skipped;
    for (const bundle of bundles) {
        await writePreview(call, bundle, bundles, skipped);
        await writeBundlePart(call, bundle);
    }
    return skipped;
}
