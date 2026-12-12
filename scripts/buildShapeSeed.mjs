// Builds the shapes org's seed (docs/design/shapes-org.md, owner 6, @punyts/statenet's seed/6) from scripts/shapes.
// Every shape is written through `ui_composed_write` into an owner that has the committed seed installed: a shape whose
// content changed is written over it and released again (`ui_version` publish picks the patch, minor or major version),
// a new shape gets its first release, and a shape the notations dropped is deleted. Each notation's shapes are then
// drawn on a sheet app that `ui_validate` checks; the sheets are deleted before the owner is exported with `seedOf`, each
// part with its starter id (each notation's pack, a bundle of its shapes, is written and released beside them) and the showcase's fixed time, so the same notations always give the same seed.
// `npm run shapes:build` (after `npm run build`) writes it; `npm run shapes:check` builds it and fails when the committed
// seed differs byte for byte; `--sheets <dir>` also saves a screenshot of each notation's sheet there, for review.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILT_AT } from './buildShowcase.mjs';
import { caller } from './library/author.mjs';
import { NOTATIONS, shapeParts } from './shapes/index.mjs';

/** What a build reports: nothing, since its parts are the seed */
const QUIET = { info: () => undefined, warn: () => undefined, error: () => undefined };

/** A sheet's cell, and how many cells a row holds */
const CELL = { width: 240, height: 200 };
const COLUMNS = 6;

/** The shapes org's seed folder */
async function shapesSeedDir() {
    const { SEED_OWNERS, seedDirOf } = await import('@punyts/statenet');
    return seedDirOf(SEED_OWNERS.shapes);
}

/** The body `ui_composed_write` stores for a shape */
function bodyOf(part) {
    return { tree: part.tree, exposes: part.exposes, summary: part.summary, category: part.category, purposes: part.purposes };
}

/** Whether a part's content is the content its release names */
function releasedAsIs(core, body, released, kind = 'components') {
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
        return { kind: 'bundles', name: `${scope}.bundle`, body: { title: notation.title, summary, sources: [], parts: { components: names }, terms: { licence: 'free' } } };
    });
}

/** The size of a shape's outline, from its anchors (on its body group): the widest pair across and down */
function sizeOf(part) {
    const points = Object.values(part.tree.children.body.anchors);
    const span = (axis) => Math.max(24, 2 * Math.max(...points.map((point) => Math.abs(point[axis]))));
    return [span(0), span(1)];
}

/** A drawing of every shape of a notation, each scaled to fit its cell */
function sheetOf(notation) {
    const rows = Math.ceil(notation.parts.length / COLUMNS);
    const children = {};
    notation.parts.forEach((part, index) => {
        const [w, h] = sizeOf(part);
        const scale = Math.min(1, (CELL.width - 40) / w, (CELL.height - 60) / h);
        const node = { component: part.name, x: (index % COLUMNS) * CELL.width + CELL.width / 2, y: Math.floor(index / COLUMNS) * CELL.height + CELL.height / 2 - 10 };
        if (scale < 1) {
            const factor = Math.round(scale * 100) / 100;
            const label = part.tree.children.label;
            node.children = { body: { scale: factor } };
            if (label.x !== 0 || label.y !== 0) node.children.label = { x: Math.round(label.x * factor), y: Math.round(label.y * factor) };
        }
        children[`shape${String.fromCharCode(97 + Math.floor(index / 26))}${String.fromCharCode(97 + (index % 26))}`] = node;
    });
    const viewBox = { x: 0, y: 0, width: COLUMNS * CELL.width, height: rows * CELL.height };
    return { component: 'panel', children: { sheet: { component: 'drawing', viewBox, theme: { drawing: { height: `${viewBox.height}px` } }, children } } };
}

/** Starts the preview server the sheets' screenshots need, and the services behind it */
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

/** The shapes org as seed namespaces, released against the committed seed, and the shapes it released */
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
                const was = await services.parts.findByName('components', part.name);
                if (was !== undefined && releasedAsIs(core, bodyOf(part), was.body)) continue;
                await call('ui_composed_write', { name: part.name, ...bodyOf(part), ...(was !== undefined && { expectedRevision: was.revision }) });
                changed.push(part);
            }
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
            const kept = new Set([...parts, ...bundles].map((part) => part.name));
            for (const namespace of committed) {
                const [key, name] = namespace.path.split('/');
                if (kept.has(name)) continue;
                const kind = key === 'bundle' ? 'bundles' : 'components';
                const part = await services.parts.findByName(kind, name);
                const outcome = await services.parts.delete(kind, name, part.revision);
                if (outcome.kind !== 'deleted') throw new Error(`${name} not deleted: ${outcome.kind}`);
            }
            if (sheets !== undefined) await mkdir(sheets, { recursive: true });
            for (const notation of NOTATIONS) {
                const app = `sheet-${notation.key}`;
                await call('ui_app_create', { name: app, title: notation.title, home: sheetOf(notation) });
                const validation = await call('ui_validate', { app });
                if (validation.valid !== true) throw new Error(`The ${notation.key} sheet is not valid: ${JSON.stringify(validation.errors ?? validation).slice(0, 2000)}`);
                if (sheets !== undefined) {
                    for (const mode of ['light', 'dark']) {
                        const shot = await screenshot.run({ app, width: COLUMNS * CELL.width, fullPage: true, ...(mode === 'dark' && { mode }) });
                        if (shot.isError || shot.images === undefined) throw new Error(`The ${notation.key} sheet was not captured: ${JSON.stringify(shot.body).slice(0, 400)}`);
                        await writeFile(join(sheets, `${notation.key}-${mode}.png`), Buffer.from(shot.images[0].data, 'base64'));
                    }
                }
                for (const kind of ['apps', 'themes']) {
                    for (const summary of await services.parts.list(kind)) {
                        const part = await services.parts.findByName(kind, summary.name);
                        await services.parts.delete(kind, summary.name, part.revision);
                    }
                }
            }
            for (const part of changed) {
                const release = await call('ui_version', { kind: 'components', name: part.name, publish: true });
                released.push({ name: part.name, version: release.version });
            }
            for (const bundle of changedBundles) {
                const release = await call('ui_version', { kind: 'bundles', name: bundle.name, publish: true });
                released.push({ name: bundle.name, version: release.version });
            }
        } finally {
            await services.browser.close();
            await close();
            await services.authorities.close();
        }
        const exported = await seedOf(fileSeedSource(join(root, 'shapes', 'state')), LOCAL_OWNER_ID);
        const strays = exported.filter(({ path }) => !path.startsWith('component/') && !path.startsWith('bundle/')).map(({ path }) => path);
        if (strays.length > 0) throw new Error(`The shape seed holds more than shapes: ${strays.join(', ')}`);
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
    const unreleased = seed.filter((namespace) => namespace.state['@version'] === undefined).map(({ path }) => path);
    if (unreleased.length > 0) throw new Error(`Shapes left unreleased: ${unreleased.join(', ')}`);
    const texts = new Map(seed.map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    if (!check) {
        await writeSeed(dir, seed);
        console.log(`Wrote the shape seed: ${seed.length} shapes, ${released.length} released${sheets === undefined ? '' : `; sheets in ${sheets}`}`);
        return;
    }
    const differ = [];
    for (const [path, text] of texts) {
        const committed = await readFile(join(dir, `${path}.json`), 'utf8').catch(() => undefined);
        if (committed !== text) differ.push(path);
    }
    const left = (await readSeed(dir)).filter(({ path }) => !texts.has(path)).map(({ path }) => path);
    if (differ.length === 0 && left.length === 0) {
        console.log(`The shape seed is current: ${seed.length} shapes`);
        return;
    }
    console.error(`The shape seed is not current (npm run shapes:build). Differs: ${[...differ, ...left].slice(0, 20).join(', ')}`);
    process.exitCode = 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const at = process.argv.indexOf('--sheets');
    await main(process.argv.includes('--check'), at === -1 ? undefined : resolve(process.argv[at + 1]));
}
