// Builds the universal org's seed (docs/design/scene-org.md, owner 6, @punyts/statenet's seed/6 beside stateui-2d's shapes) from scripts/scene. Every
// part is written through the tools, as an agent would, into a fresh owner: the models, the clip datasets and camera
// moves, the controllers, the figures, props and light rigs, and the packs. Each rig family's figures are then shown
// playing each of its clips, and each kit's props stood in a row, on a sheet app that `ui_validate` checks. A second
// owner gets the committed seed installed; each part whose content changed is written over it and released again
// (`ui_version` publish picks the patch, minor or major version), a new part gets its first release, and a part the
// build dropped is deleted. That owner is exported with `seedOf`, each part with its starter id and the showcase's fixed
// time, so the same sources always give the same seed.
// `npm run scene:build` (after `npm run build`) writes it; `npm run scene:check` builds it and fails when the committed
// seed differs byte for byte; `--sheets <dir>` also saves a screenshot of each sheet there, for review.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILT_AT } from './buildShowcase.mjs';
import { caller } from './library/author.mjs';
import { components, controllers, DATASETS, FAMILIES, KITS, models, packs, sceneParts } from './scene/index.mjs';
import { n } from './scene/kit.mjs';

/** What a build reports: nothing, since its parts are the seed */
const QUIET = { info: () => undefined, warn: () => undefined, error: () => undefined };

/** How many operations one write takes at most */
const CHUNK = 50;

/** The universal org's seed folder */
async function sceneSeedDir() {
    const { SEED_DIR, SEED_OWNERS } = await import('@punyts/statenet');
    return join(SEED_DIR, SEED_OWNERS.universal);
}

/** Whether a part's content is the content its release names */
function releasedAsIs(core, kind, body, released) {
    const stamp = released[core.VERSION_KEY];
    if (typeof stamp !== 'object' || stamp === null) return false;
    const base = typeof stamp.base === 'string' ? stamp.base : undefined;
    return core.partHash(kind, core.partContent(body), base) === stamp.hash;
}

/** Writes every part of the org through the tools */
async function writeScene(call) {
    for (const model of models) {
        const operations = Object.entries(model.fields).map(([field, declaration]) => ({ op: 'set', field, ...declaration }));
        await call('ui_model_write', { model: model.name, summary: model.summary, purposes: model.purposes, operations });
    }
    for (const data of DATASETS) {
        const operations = Object.entries(data.records).map(([key, value]) => ({ op: 'set', path: key, value }));
        for (let at = 0; at < operations.length; at += CHUNK) {
            await call('ui_data_write', { dataset: data.dataset, ...(at === 0 && { model: data.model }), operations: operations.slice(at, at + CHUNK) });
        }
    }
    for (const logic of controllers) {
        const operations = Object.entries(logic.units).map(([unit, value]) => ({ op: 'set', unit, value }));
        await call('ui_logic_write', { module: logic.name, needs: logic.needs, params: logic.params, operations });
    }
    for (const { kind: _kind, name, ...component } of components()) await call('ui_composed_write', { name, ...component });
    for (const pack of packs()) await call('ui_bundle_write', pack);
}

/** A node key for the i-th item: aa, ab, ... */
const keyOf = (prefix, index) => `${prefix}${String.fromCharCode(97 + Math.floor(index / 26))}${String.fromCharCode(97 + (index % 26))}`;

/** How many items a sheet row holds */
const ROW = 9;

/** A scene of the nodes laid on a grid of the given spacing, lit by the studio rig, the camera above its front edge */
function sceneOf(nodes, spacing) {
    const count = Object.keys(nodes).length;
    const width = (Math.min(count, ROW) - 1) * spacing[0];
    const depth = (Math.ceil(count / ROW) - 1) * spacing[1];
    const reach = Math.max(width, depth, 4);
    const placed = Object.fromEntries(Object.entries(nodes).map(([key, node], index) => [key, { ...node, position: [(index % ROW) * spacing[0] - width / 2, 0, Math.floor(index / ROW) * spacing[1] - depth / 2] }]));
    return {
        component: 'scene3d',
        environment: 'none',
        controls: 'orbit',
        children: {
            camera: { component: 'camera', position: [0, reach * 0.55, reach * 0.95], target: [0, 0.5, 0], fov: 45, active: true },
            lights: { component: n('staging', 'studio') },
            floor: { component: 'mesh', geometry: { kind: 'plane', width: reach + 8, height: reach + 8 }, rotation: [-90, 0, 0], material: { color: '{color.surface.sunken}' }, receiveShadow: true },
            ...placed
        }
    };
}

/** About how far a family's largest figure reaches, in metres */
const SPAN = { biped: 1.8, quadruped: 3, bird: 1.2, chain: 2, hand: 0.4, arm: 1.5 };

/** A family's sheet: each figure playing each of its clips */
function familySheet({ family, module }) {
    const nodes = {};
    let index = 0;
    for (const figure of module.figures) {
        for (const clip of Object.values(module.clips)) {
            const { rig: _rig, ...animate } = clip;
            nodes[keyOf('f', index)] = { component: figure.name, children: { body: { animate: { name: 'keyframes', ...animate } } } };
            index += 1;
        }
    }
    const reach = SPAN[family];
    return sceneOf(nodes, [reach * 1.4, reach * 1.6]);
}

/** A kit's sheet: its props, 3 m apart */
function kitSheet({ props }) {
    return sceneOf(Object.fromEntries(props.map((part, index) => [keyOf('p', index), { component: part.name }])), [3, 3]);
}

/** The services of an owner; with `preview`, behind a preview server so sheets can be captured */
async function servicesOf(dataDir, preview) {
    const { createServices, loadCatalogFile } = await import('../dist/index.js');
    if (!preview) {
        const services = createServices({ dataDir, report: QUIET, origin: () => 'http://127.0.0.1' });
        return { services, close: async () => undefined };
    }
    const { loadChunk3d, loadHostScript, loadRuntimeBundle, startHttpServer } = await import('@punyts/statenet/stateui');
    const chunk3d = loadChunk3d(undefined);
    if (chunk3d === undefined) throw new Error('The sheets need the runtime chunk of stateui-3d: npm run build -w @punyts/stateui-3d');
    let origin = '';
    const services = createServices({ dataDir, report: QUIET, origin: () => origin });
    const http = await startHttpServer({
        host: '127.0.0.1',
        port: 0,
        runtimePort: 0,
        tenant: { useCases: services.useCases, hub: services.hub, liveViews: services.liveViews, instances: services.instanceViews, streams: services.streamEdge },
        runtime: loadRuntimeBundle(undefined, loadCatalogFile().components.map((component) => component.name)),
        chunk3d,
        hostScript: loadHostScript(),
        report: QUIET
    });
    origin = http.origin;
    return { services, close: () => http.close() };
}

/** Writes, validates and (with a folder) captures each sheet, then deletes the sheet apps and any theme they made */
async function checkSheets(services, tools, sheets) {
    const call = caller(tools);
    const screenshot = tools.find((tool) => tool.name === 'ui_screenshot');
    if (sheets !== undefined) await mkdir(sheets, { recursive: true });
    const all = [...FAMILIES.map((family) => [family.family, family.title, familySheet(family)]), ...KITS.map((kit) => [kit.kit, kit.title, kitSheet(kit)])];
    for (const [key, title, home] of all) {
        const app = `sheet-${key}`;
        await call('ui_app_create', { name: app, title, home });
        const validation = await call('ui_validate', { app });
        if (validation.valid !== true) throw new Error(`The ${key} sheet is not valid: ${JSON.stringify(validation.errors ?? validation).slice(0, 3000)}`);
        if (sheets !== undefined) {
            const shot = await screenshot.run({ app, width: 1280, height: 800 });
            if (shot.isError || shot.images === undefined) throw new Error(`The ${key} sheet was not captured: ${JSON.stringify(shot.body).slice(0, 400)}`);
            await writeFile(join(sheets, `${key}.png`), Buffer.from(shot.images[0].data, 'base64'));
        }
    }
    for (const kind of ['apps', 'themes']) {
        for (const summary of await services.parts.list(kind)) {
            const part = await services.parts.findByName(kind, summary.name);
            await services.parts.delete(kind, summary.name, part.revision);
        }
    }
}

/** The universal org as seed namespaces, released against the committed seed, and the parts it released */
export async function sceneSeed({ sheets } = {}) {
    const { createAgentTools, LOCAL_OWNER_ID, starterId } = await import('@punyts/statenet/stateui');
    const { fileSeedSource, readSeed, seedOf } = await import('@punyts/statenet');
    const core = await import('@punyts/stateui-app/core');
    const dir = await sceneSeedDir();
    const root = await mkdtemp(join(tmpdir(), 'scene-seed-'));
    const released = [];
    try {
        const written = await servicesOf(join(root, 'written'), sheets !== undefined);
        const scene = await servicesOf(join(root, 'scene'), false);
        try {
            const tools = createAgentTools(written.services);
            await writeScene(caller(tools));
            await checkSheets(written.services, tools, sheets);
            const committed = await readSeed(dir).catch(() => []);
            if (committed.length > 0) {
                const installed = await scene.services.parts.installSeed(async () => committed);
                if (installed.result !== 'installed') throw new Error('The committed scene seed was not installed');
            }
            const parts = sceneParts();
            const changed = [];
            for (const part of parts) {
                const now = await written.services.parts.findByName(part.kind, part.name);
                if (now === undefined) throw new Error(`The build wrote no ${part.kind} ${part.name}`);
                const was = await scene.services.parts.findByName(part.kind, part.name);
                if (was === undefined) {
                    const created = await scene.services.parts.create({ kind: part.kind, name: part.name, body: now.body });
                    if (created.kind !== 'created') throw new Error(`${part.kind} ${part.name} not created: ${created.kind}`);
                } else if (releasedAsIs(core, part.kind, now.body, was.body)) {
                    continue;
                } else {
                    const body = { ...core.partContent(now.body), [core.VERSION_KEY]: was.body[core.VERSION_KEY] };
                    const outcome = await scene.services.parts.write(part.kind, part.name, body, was.revision);
                    if (outcome.kind !== 'written') throw new Error(`${part.kind} ${part.name} not written: ${outcome.kind}`);
                }
                changed.push(part);
            }
            const kept = new Set(parts.map((part) => `${part.kind}/${part.name}`));
            for (const namespace of committed) {
                const kind = namespace.state['@part'].kind;
                const name = namespace.path.split('/')[1];
                if (kept.has(`${kind}/${name}`)) continue;
                const part = await scene.services.parts.findByName(kind, name);
                const outcome = await scene.services.parts.delete(kind, name, part.revision);
                if (outcome.kind !== 'deleted') throw new Error(`${kind} ${name} not deleted: ${outcome.kind}`);
            }
            const call = caller(createAgentTools(scene.services));
            for (const part of changed) {
                const release = await call('ui_version', { kind: part.kind, name: part.name, publish: true });
                released.push({ ...part, version: release.version });
            }
        } finally {
            for (const { services, close } of [written, scene]) {
                await services.browser.close();
                await close();
                await services.authorities.close();
            }
        }
        const exported = await seedOf(fileSeedSource(join(root, 'scene', 'state')), LOCAL_OWNER_ID);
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
    const dir = await sceneSeedDir();
    const { seed, released } = await sceneSeed({ sheets });
    const unreleased = seed.filter((namespace) => namespace.state['@version'] === undefined).map(({ path }) => path);
    if (unreleased.length > 0) throw new Error(`Scene parts left unreleased: ${unreleased.join(', ')}`);
    const texts = new Map(seed.map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    if (!check) {
        await writeSeed(dir, seed);
        console.log(`Wrote the scene seed: ${seed.length} parts, ${released.length} released${sheets === undefined ? '' : `; sheets in ${sheets}`}`);
        return;
    }
    const differ = [];
    for (const [path, text] of texts) {
        const committed = await readFile(join(dir, `${path}.json`), 'utf8').catch(() => undefined);
        if (committed !== text) differ.push(path);
    }
    const left = (await readSeed(dir).catch(() => [])).filter(({ path }) => !texts.has(path)).map(({ path }) => path);
    if (differ.length === 0 && left.length === 0) {
        console.log(`The scene seed is current: ${seed.length} parts`);
        return;
    }
    console.error(`The scene seed is not current (npm run scene:build). Differs: ${[...differ, ...left].slice(0, 20).join(', ')}`);
    process.exitCode = 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const at = process.argv.indexOf('--sheets');
    await main(process.argv.includes('--check'), at === -1 ? undefined : resolve(process.argv[at + 1]));
}
