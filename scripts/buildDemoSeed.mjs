// Builds Tide & Timber into the demo seed (docs/design/statenet-seed.md, owner 2, @punyts/statenet's seed/2): the
// store's theme, models, datasets, shared header and footer, the storefront and the back office, made through the
// tools as an agent would (scripts/demo/tide), in a statenet of files of a fresh temporary owner, then exported from it.
// Each Tide part gets its starter id (`starterId("<kind>/<name>")`) and the fixed time the showcase uses, so the same
// sources always give the same seed. The other namespaces of seed 2 (Northwind Ops and the Lumen desktop) are kept as
// they are. Run it with `npm run demo:build` (after `npm run build`) when the store's sources change.
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND, categoryRecords, PRODUCTS, SEED_ORDERS } from './demo/tide/catalog.mjs';
import { adminApp } from './demo/tide/admin.mjs';
import { MODELS } from './demo/tide/models.mjs';
import { storeApp } from './demo/tide/store.mjs';

/** The time every Tide part was made: the showcase's (`BUILT_AT` of buildShowcase.mjs) */
export const BUILT_AT = '2026-11-06T00:00:00.000Z';

/** Whether a namespace of seed 2 is Tide & Timber's, which this script makes: the theme `tide` and every `tide-` part */
export const isTide = (path) => /^[a-z]+\/tide(-|$)/.test(path);

const records = (map) => Object.entries(map).map(([key, value]) => ({ op: 'set', path: key, value }));

/** Makes Tide & Timber with a server's tools (`createAgentTools`); a refused call or an app that is not valid throws */
export async function buildTide(tools) {
    const byName = new Map(tools.map((tool) => [tool.name, tool]));
    const step = async (name, args) => {
        const outcome = await byName.get(name).run(args);
        if (outcome.isError) throw new Error(`${name} failed: ${JSON.stringify(outcome.body).slice(0, 4000)}`);
        return outcome.body;
    };

    // The theme: the theme org's slate (shadcn/ui), with the brand's deep teal and warm paper
    await step('ui_theme_create', { name: 'tide', preset: 'slate' });
    await step('ui_theme_write', {
        theme: 'tide',
        expectedRevision: 1,
        operations: [
            { op: 'set', path: 'color.accent.base', value: '#1f5d5b' },
            { op: 'set', path: 'color.accent.soft', value: '#dcebe8' },
            { op: 'set', path: 'color.accent.on', value: '#ffffff' },
            { op: 'set', path: 'color.surface.base', value: '#faf7f2' },
            { op: 'set', path: 'color.surface.sunken', value: '#f1ece3' },
            { op: 'set', path: 'radius.md', value: '10px' },
            { op: 'set', path: 'radius.lg', value: '16px' }
        ]
    });

    // The data: the models, then the shared datasets with their records
    for (const [model, fields] of Object.entries(MODELS)) {
        await step('ui_model_write', { model, operations: Object.entries(fields).map(([field, declaration]) => ({ op: 'set', field, ...declaration })) });
    }
    await step('ui_data_write', { dataset: 'tide-products', model: 'tide-product', operations: records(PRODUCTS) });
    await step('ui_data_write', { dataset: 'tide-categories', model: 'tide-category', operations: records(categoryRecords()) });
    await step('ui_data_write', { dataset: 'tide-orders', model: 'tide-order', operations: records(SEED_ORDERS) });

    // The apps. Screens name each other (a menu, a navigate), so every screen is made empty first and filled once all exist
    for (const app of [storeApp(BRAND), adminApp(BRAND)]) {
        for (const composed of app.composed ?? []) await step('ui_composed_write', composed);
        let revision = (await step('ui_app_create', app.create)).revision;
        for (const screen of app.screens) {
            if (screen.name === 'home') continue;
            const { root: _root, ...declared } = screen;
            revision = (await step('ui_screen_create', { app: app.name, expectedRevision: revision, ...declared, root: { component: 'panel' } })).revision;
        }
        for (const screen of app.screens) {
            revision = (await step('ui_nodes_write', { app: app.name, screen: screen.name, expectedRevision: revision, operations: [{ op: 'set', path: 'root', value: screen.root }] })).revision;
        }
        if (app.logic !== undefined) {
            await step('ui_logic_write', { app: app.name, expectedRevision: revision, operations: Object.entries(app.logic).map(([unit, value]) => ({ op: 'set', unit, value })) });
        }
        const checked = await step('ui_validate', { app: app.name });
        if (!checked.valid) throw new Error(`${app.name} is not valid: ${JSON.stringify(checked.errors).slice(0, 4000)}`);
    }
}

/** Tide & Timber as seed namespaces: built in a temporary owner, exported, each part with its starter id and `BUILT_AT` */
export async function tideSeed() {
    const { createServices } = await import('../dist/index.js');
    const { createAgentTools } = await import('@punyts/statenet/stateui');
    const { LOCAL_OWNER_ID, starterId } = await import('@punyts/statenet/stateui');
    const { fileSeedSource, seedOf } = await import('@punyts/statenet');
    const dataDir = await mkdtemp(join(tmpdir(), 'demo-seed-'));
    try {
        const services = createServices({ dataDir, report: { info: () => undefined }, origin: () => 'http://127.0.0.1' });
        try {
            await buildTide(createAgentTools(services));
        } finally {
            await services.browser.close();
            await services.authorities.close();
        }
        const seed = await seedOf(fileSeedSource(join(dataDir, 'state')), LOCAL_OWNER_ID);
        return seed.map(({ path, state }) => {
            const part = state['@part'];
            return { path, state: { ...state, '@part': { ...part, id: starterId(`${part.kind}/${path.split('/')[1]}`), createdAt: BUILT_AT } } };
        });
    } finally {
        await rm(dataDir, { recursive: true, force: true });
    }
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { readSeed, SEED_OWNERS, seedDirOf, writeSeed } = await import('@punyts/statenet');
    const dir = seedDirOf(SEED_OWNERS.demo);
    const kept = (await readSeed(dir)).filter((namespace) => !isTide(namespace.path));
    const tide = await tideSeed();
    const stray = tide.find((namespace) => !isTide(namespace.path));
    if (stray !== undefined) throw new Error(`The store made ${stray.path}, which is not named as Tide & Timber's`);
    const seed = [...kept, ...tide].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    await writeSeed(dir, seed);
    console.log(`Wrote the demo seed: ${seed.length} namespaces (${tide.length} Tide & Timber, ${kept.length} kept)`);
}
