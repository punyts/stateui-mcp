// Builds the universal org's seed (docs/design/shapes-org.md, owner 6, @punyts/stateui-2d's seed/, docs/design/library-seeds.md)
// from scripts/shapes. Every shape is written as a shape asset (docs/design/assets.md) through `ui_assets_write` into an owner that has the committed seed
// installed: a shape whose content changed is written over it and released again (`ui_version` publish picks the patch,
// minor or major version), a new shape gets its first release, and a shape the notations dropped is deleted. Each
// notation's pack, a bundle of its shapes, is written and released beside them. The shapes showcase board (every shape on one
// pannable drawing, and a screen of the drawing controls, scripts/shapes/showcase.mjs) is then made afresh with `ui_app_create` and
// `ui_screen_create` and checked with `ui_validate`, and the owner is exported with `seedOf`, each part with its starter
// id and the showcase's fixed time, so the same notations always give the same seed.
// `npm run shapes:build` (after `npm run build`) writes it; `npm run shapes:check` builds it and fails when the committed
// seed differs byte for byte; `--sheets <dir>` also saves a screenshot of each of the showcase's screens there, for review.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILT_AT } from './buildShowcase.mjs';
import { caller } from './library/author.mjs';
import { NOTATIONS, shapeParts } from './shapes/index.mjs';
import { SHOT_WIDTH, schemeThemes, shapeShowcase } from './shapes/showcase.mjs';

/** What a build reports: nothing, since its parts are the seed */
const QUIET = { info: () => undefined, warn: () => undefined, error: () => undefined };

/** The universal org's seed folder */
async function shapesSeedDir() {
    const { SEED_OWNERS, seedDirOf } = await import('@punyts/statenet');
    return seedDirOf(SEED_OWNERS.universal);
}

/** The families whose shapes are diagram notations; the rest are illustrations */
const DIAGRAM_FAMILIES = new Set(['bpmn', 'c4', 'dataflow', 'electrical', 'er', 'floorplan', 'flowchart', 'fluidpower', 'genogram', 'lean', 'logic', 'mechanical', 'network', 'org', 'pid', 'safety', 'seating', 'statechart', 'thinking', 'uml', 'infographic', 'layouts']);

/** A shape's taxonomy code: `diagrams.<family>` for a notation, `illustration.<family>` for the rest */
export function shapeTaxonomy(name) {
    const family = name.split('.')[1];
    return `${DIAGRAM_FAMILIES.has(family) ? 'diagrams' : 'illustration'}.${family}`;
}

/** The asset `ui_assets_write` stores for a shape */
export function shapeAsset(part) {
    return { type: 'shape', taxonomy: shapeTaxonomy(part.name), summary: part.summary, purposes: part.purposes, tree: part.tree, exposes: part.exposes };
}

/** Whether a part's content is the content its release names */
function releasedAsIs(core, body, released, kind = 'assets') {
    const stamp = released[core.VERSION_KEY];
    if (typeof stamp !== 'object' || stamp === null) return false;
    const base = typeof stamp.base === 'string' ? stamp.base : undefined;
    return core.partHash(kind, core.partContent(body), base) === stamp.hash;
}

/**
 * The notations' packs (docs/design/packs.md): one free bundle per notation, `universal.<notation>.bundle`, of its
 * shapes. The shapes are drawn here in the style of the standards they follow, so no source asks for a credit
 */
export function shapeBundles() {
    return NOTATIONS.map((notation) => {
        const names = notation.parts.map((part) => part.name);
        const scope = names[0].split('.').slice(0, 2).join('.');
        const summary = `${notation.title} shapes: ${notation.purposes.join(', ')}`;
        return { kind: 'bundles', name: `${scope}.bundle`, body: { title: notation.title, summary, sources: [], parts: { assets: names }, terms: { licence: 'free' } } };
    });
}

/** Starts the preview server the screens' screenshots need, and the services behind it */
async function previewServices(dataDir) {
    const { createServices, loadCatalogFile } = await import('../dist/index.js');
    const { loadHostScript, loadRuntimeBundle, startHttpServer } = await import('@punyts/statenet/stateui');
    let origin = '';
    const services = createServices({ dataDir, report: QUIET, origin: () => origin });
    const http = await startHttpServer({
        host: '127.0.0.1',
        port: 0,
        runtimePort: 0,
        tenant: { useCases: services.useCases, hub: services.hub, liveViews: services.liveViews, instances: services.instanceViews, streams: services.mediaEdge },
        runtime: loadRuntimeBundle(undefined, loadCatalogFile().components.map((component) => component.name)),
        hostScript: loadHostScript(),
        report: QUIET
    });
    origin = http.origin;
    return { services, close: () => http.close() };
}

/** The universal org as seed namespaces, released against the committed seed, and the shapes it released */
export async function shapeSeed({ sheets } = {}) {
    const { createAgentTools, LOCAL_OWNER_ID, starterId } = await import('@punyts/statenet/stateui');
    const { fileSeedSource, readSeed, seedOf } = await import('@punyts/statenet');
    const core = await import('@punyts/stateui-app/core');
    const dir = await shapesSeedDir();
    const root = await mkdtemp(join(tmpdir(), 'shape-seed-'));
    const { services, close } = await previewServices(join(root, 'shapes'));
    const released = [];
    try {
        try {
            const committed = await readSeed(dir);
            if (committed.length > 0) {
                const installed = await services.parts.installSeed(async () => committed);
                if (installed.result !== 'installed') throw new Error('The committed shape seed was not installed');
            }
            const tools = createAgentTools(services);
            const call = caller(tools);
            const screenshot = tools.find((tool) => tool.name === 'ui_screenshot');
            const parts = shapeParts();
            const changed = [];
            for (const part of parts) {
                const was = await services.parts.findByName('assets', part.name);
                if (was !== undefined && releasedAsIs(core, shapeAsset(part), was.body)) continue;
                changed.push(part);
            }
            // in order: a shape that draws another is written after it
            for (let at = 0; at < changed.length; at += 50) await call('ui_assets_write', { operations: changed.slice(at, at + 50).map((part) => ({ op: 'set', name: part.name, asset: shapeAsset(part) })) });
            const bundles = shapeBundles();
            const changedBundles = [];
            for (const bundle of bundles) {
                const was = await services.parts.findByName('bundles', bundle.name);
                if (was !== undefined && releasedAsIs(core, bundle.body, was.body, 'bundles')) continue;
                const outcome = was === undefined
                    ? await services.parts.create({ kind: 'bundles', name: bundle.name, body: bundle.body })
                    : await services.parts.write('bundles', bundle.name, { ...bundle.body, [core.VERSION_KEY]: was.body[core.VERSION_KEY] }, was.revision);
                if (outcome.kind !== 'created' && outcome.kind !== 'written') throw new Error(`${bundle.name} not written: ${outcome.kind}`);
                changedBundles.push(bundle);
            }
            // The showcase app and its themes are made afresh below; a shape or bundle the notations dropped is deleted
            const kept = new Set([...parts, ...bundles].map((part) => part.name));
            for (const namespace of committed) {
                const name = namespace.path.split('/')[1];
                const kind = namespace.state['@part'].kind;
                if ((kind === 'assets' || kind === 'bundles') && kept.has(name)) continue;
                const part = await services.parts.findByName(kind, name);
                const outcome = await services.parts.delete(kind, name, part.revision);
                if (outcome.kind !== 'deleted') throw new Error(`${name} not deleted: ${outcome.kind}`);
            }
            for (const part of changed) {
                const release = await call('ui_version', { kind: 'assets', name: part.name, publish: true });
                released.push({ name: part.name, version: release.version });
            }
            for (const bundle of changedBundles) {
                const release = await call('ui_version', { kind: 'bundles', name: bundle.name, publish: true });
                released.push({ name: bundle.name, version: release.version });
            }
            // The showcase's themes: the default palette with each diagram scheme, which every showcase app lists
            const themes = schemeThemes();
            for (const theme of themes) {
                await call('ui_theme_write', { theme: theme.name, operations: Object.entries(theme.diagram).map(([slot, value]) => ({ op: 'set', path: `diagram.${slot}`, value })) });
            }
            for (const showcase of [shapeShowcase(NOTATIONS)]) {
                // Every screen links to the others, so each is made with a placeholder first and its root written after
                const placeholder = (title) => ({ component: 'panel' , children: { heading: { component: 'text', textRole: 'heading', _text: title } } });
                let { revision } = await call('ui_app_create', { name: showcase.name, title: showcase.title, home: placeholder(showcase.title), themes: themes.map((theme) => theme.name) });
                for (const screen of showcase.screens) {
                    ({ revision } = await call('ui_screen_create', { app: showcase.name, name: screen.name, title: screen.title, root: placeholder(screen.title), expectedRevision: revision }));
                }
                for (const screen of [showcase.home, ...showcase.screens]) {
                    ({ revision } = await call('ui_nodes_write', { app: showcase.name, screen: screen.name, expectedRevision: revision, operations: [{ op: 'set', path: 'root', value: screen.root }] }));
                }
                if (Object.keys(showcase.logic).length > 0) ({ revision } = await call('ui_logic_write', { app: showcase.name, expectedRevision: revision, operations: Object.entries(showcase.logic).map(([unit, value]) => ({ op: 'set', unit, value })) }));
                const validation = await call('ui_validate', { app: showcase.name });
                if (validation.valid !== true) throw new Error(`${showcase.name} is not valid: ${JSON.stringify(validation.errors ?? validation).slice(0, 2000)}`);
                if (sheets !== undefined) {
                    await mkdir(sheets, { recursive: true });
                    for (const screen of [showcase.home, ...showcase.screens]) {
                        for (const mode of ['light', 'dark']) {
                            const shot = await screenshot.run({ app: showcase.name, screen: screen.name, width: SHOT_WIDTH, fullPage: true, ...(mode === 'dark' && { mode }) });
                            if (shot.isError || shot.images === undefined) throw new Error(`The ${screen.name} screen was not captured: ${JSON.stringify(shot.body).slice(0, 400)}`);
                            await writeFile(join(sheets, `${showcase.name}-${screen.name}-${mode}.png`), Buffer.from(shot.images[0].data, 'base64'));
                        }
                    }
                }
            }
        } finally {
            await services.browser.close();
            await close();
            await services.authorities.close();
        }
        const exported = await seedOf(fileSeedSource(join(root, 'shapes', 'state')), LOCAL_OWNER_ID);
        const strays = exported.filter(({ path }) => !['asset/', 'component/', 'bundle/', 'theme/'].some((key) => path.startsWith(key))).map(({ path }) => path);
        if (strays.length > 0) throw new Error(`The shape seed holds more than shapes, their bundles and the showcase: ${strays.join(', ')}`);
        const seed = exported.map(({ path, state }) => {
            const part = state['@part'];
            const header = { ...part, id: starterId(`${part.kind}/${path.split('/')[1]}`), createdAt: BUILT_AT };
            return { path, state: { ...state, '@part': header } };
        });
        return { seed, released };
    } finally {
        await rm(root, { recursive: true, force: true });
    }
}

/** Builds the seed and writes it; with `--check`, compares it with the committed one instead */
async function main(check, sheets) {
    const { readSeed, seedFileText, writeSeed } = await import('@punyts/statenet');
    const dir = await shapesSeedDir();
    const { seed, released } = await shapeSeed({ sheets });
    const releasable = new Set(['assets', 'bundles']);
    const unreleased = seed.filter((namespace) => releasable.has(namespace.state['@part'].kind) && namespace.state['@version'] === undefined).map(({ path }) => path);
    if (unreleased.length > 0) throw new Error(`Shapes left unreleased: ${unreleased.join(', ')}`);
    const texts = new Map(seed.map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    if (!check) {
        await writeSeed(dir, seed);
        console.log(`Wrote the shape seed: ${seed.length} parts, ${released.length} released${sheets === undefined ? '' : `; sheets in ${sheets}`}`);
        return;
    }
    const differ = [];
    for (const [path, text] of texts) {
        const committed = await readFile(join(dir, `${path}.json`), 'utf8').catch(() => undefined);
        if (committed !== text) differ.push(path);
    }
    const left = (await readSeed(dir)).filter(({ path }) => !texts.has(path)).map(({ path }) => path);
    if (differ.length === 0 && left.length === 0) {
        console.log(`The shape seed is current: ${seed.length} parts`);
        return;
    }
    console.error(`The shape seed is not current (npm run shapes:build). Differs: ${[...differ, ...left].slice(0, 20).join(', ')}`);
    process.exitCode = 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const at = process.argv.indexOf('--sheets');
    await main(process.argv.includes('--check'), at === -1 ? undefined : resolve(process.argv[at + 1]));
}
