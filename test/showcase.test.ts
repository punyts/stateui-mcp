import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { report as coreReport } from '@punyts/core';
import { readSeed, SEED_OWNERS, seedDirOf, writeSeed } from '@punyts/statenet';
import type { Seed } from '@punyts/statenet';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildShowcase, BUILT_AT, CATEGORY_ORDER, EXCLUDED, FILES_DIR, landscapePng, SHOWCASE_APP as BUILT_APP, loadCatalog, showcaseInputs, showcaseMedia } from '../scripts/buildShowcase.mjs';
import { isTide, tideSeed } from '../scripts/buildDemoSeed.mjs';
import { DEMO_PROCEDURES, installSeedOwners, installStarters, partsSeed, PAYMENT_PROCEDURE, SHAPE_SHOWCASE_PREFIX, SHAPES_INSTALLED, SHOWCASE_APP, starterId } from '@punyts/statenet/stateui';

const SHAPE_APPS = ['software', 'engineering', 'mechanical', 'places', 'clipart', 'infographics', 'work', 'world'].map((field) => SHAPE_SHOWCASE_PREFIX + field);
import type { UseCaseReport } from '@punyts/statenet/stateui';
import { call, createApp, httpHarness, inMemoryHarness, noBrowser, silentReport, tempData } from './helpers.js';
import type { TempData } from './helpers.js';

/** Installs the starter seeds into the workspace of a data directory, as the server does when it starts */
async function install(dataDir: string, report: UseCaseReport = silentReport): Promise<boolean> {
    const harness = await inMemoryHarness(dataDir);
    try {
        return await installStarters({ parts: harness.services.parts, report });
    } finally {
        await harness.close();
    }
}

/** The names of the parts of a kind the tools list */
async function listedNames(client: Parameters<typeof call>[0], kind: string): Promise<string[]> {
    const listed = await call(client, 'ui_list', { kind });
    return ((listed.body['items'] ?? []) as Array<{ name: string }>).map((part) => part.name);
}

interface Node {
    readonly component?: string;
    readonly [key: string]: unknown;
}

interface ShowcaseApp {
    readonly app: Node;
    readonly screens: Readonly<Record<string, { readonly title: string; readonly root: Node }>>;
}

/** Every file under a folder, by its path with forward slashes */
async function filesUnder(dir: string): Promise<Map<string, Buffer>> {
    const files = new Map<string, Buffer>();
    for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const path = join(entry.parentPath, entry.name);
        files.set(relative(dir, path).split(sep).join('/'), await readFile(path));
    }
    return files;
}


/** The component name of every node in a tree, under any key */
function componentsIn(value: unknown, found: Set<string> = new Set()): Set<string> {
    if (Array.isArray(value)) for (const item of value) componentsIn(item, found);
    else if (typeof value === 'object' && value !== null) {
        const node = value as Node;
        if (typeof node.component === 'string') found.add(node.component);
        for (const item of Object.values(node)) componentsIn(item, found);
    }
    return found;
}

/** The body of the built showcase app */
function builtApp(): ShowcaseApp {
    for (const [path, content] of buildShowcase()) {
        if (!path.startsWith('apps/')) continue;
        const part = JSON.parse(content.toString()) as { name: string; body: ShowcaseApp };
        if (part.name === BUILT_APP) return part.body;
    }
    throw new Error('The showcase has no app');
}

/** The trees of the composed parts the showcase brings, by name */
function builtComposed(): Record<string, Node> {
    const trees: Record<string, Node> = {};
    for (const [path, content] of buildShowcase()) {
        if (!path.startsWith('components/')) continue;
        const part = JSON.parse(content.toString()) as { name: string; body: { tree: Node } };
        trees[part.name] = part.body.tree;
    }
    return trees;
}

/** The cards of a category screen: the children of its content panel */
function cardsOf(app: ShowcaseApp, category: string): Record<string, Node> | undefined {
    const content = (app.screens[category]?.root['children'] as Record<string, Node> | undefined)?.['content'];
    return content?.['children'] as Record<string, Node> | undefined;
}

/** The demo apps of the demo seed (owner 2) */
const DEMO_APPS: readonly string[] = ['lumen-desktop', 'northwind-ops', 'tide-admin', 'tide-store'];

describe('the showcase build', () => {
    it('should match the committed showcase seed (run npm run showcase:build after changing the catalog or an example)', async () => {
        // Arrange
        const built = await partsSeed(showcaseInputs(), BUILT_AT);

        // Act
        const committed = await readSeed(seedDirOf(SEED_OWNERS.showcase));

        // Assert
        expect(committed.map((namespace) => namespace.path)).toEqual(built.map((namespace) => namespace.path));
        for (const [index, namespace] of built.entries()) expect(committed[index]?.state, namespace.path).toEqual(namespace.state);
        expect(await readdir(seedDirOf(SEED_OWNERS.showcase))).not.toContain('streams');
    });

    it('should make the shipped files media records whose bytes the seed carries inline', async () => {
        // Arrange
        const records = showcaseMedia();

        // Act
        const text = JSON.stringify(await readSeed(seedDirOf(SEED_OWNERS.showcase)));

        // Assert
        expect([...records.keys()]).toEqual(['box.glb', 'landscape.png']);
        for (const [name, record] of records) expect(text, name).toContain(JSON.stringify(record));
        expect(text).not.toContain('"@bytes"');
        expect(text).not.toContain('"source":"sha256:');
    });

    it('should hold the landscape picture the build draws (run npm run showcase:build after changing it)', async () => {
        // Act
        const committed = await readFile(join(FILES_DIR, 'landscape.png'));

        // Assert
        expect(committed.equals(landscapePng())).toBe(true);
    });

    it('should give every catalog component a card on the screen of its category, apart from the exclusions', () => {
        // Arrange
        const catalog = loadCatalog() as { components: { name: string; category: string; summary: string }[] };
        const app = builtApp();

        // Act
        const missing = catalog.components.filter((component) => !Object.hasOwn(EXCLUDED, component.name) && cardsOf(app, component.category) === undefined);
        const cards = catalog.components
            .filter((component) => !Object.hasOwn(EXCLUDED, component.name))
            .map((component) => [component, cardsOf(app, component.category)?.[component.name]] as const);

        // Assert
        expect(missing).toEqual([]);
        for (const [component, card] of cards) {
            expect(card, component.name).toMatchObject({ component: 'card', _title: component.name, _subtitle: component.summary });
        }
        for (const [name, reason] of Object.entries(EXCLUDED as Record<string, string>)) {
            expect(catalog.components.map((component) => component.name)).toContain(name);
            expect(reason.trim()).not.toBe('');
        }
    });

    it('should use every catalog component in the app, the exclusions aside', () => {
        // Arrange
        const catalog = loadCatalog() as { components: { name: string }[] };
        const app = builtApp();

        // Act
        const used = componentsIn([app.app, app.screens, builtComposed()]);

        // Assert
        expect(catalog.components.map((component) => component.name).filter((name) => !used.has(name) && !Object.hasOwn(EXCLUDED, name))).toEqual([]);
    });

    it('should have a home screen and a screen per category, each with a menu item', () => {
        // Act
        const app = builtApp();
        const menu = builtComposed()['showcase-menu'] as { children: object } & Node;

        // Assert
        expect(Object.keys(app.screens)).toEqual(['home', ...CATEGORY_ORDER]);
        expect(Object.keys(menu.children)).toEqual(['home', ...CATEGORY_ORDER]);
        expect(BUILT_APP).toBe(SHOWCASE_APP);
    });

    it('should place the shared header and menu in every screen, and keep the toasts on the app node', () => {
        // Act
        const app = builtApp();

        // Assert
        expect(app.app).toMatchObject({ component: 'app', _title: 'Component showcase', toasts: { component: 'toastRegion' } });
        for (const [name, screen] of Object.entries(app.screens)) {
            expect(screen.root['children'], name).toMatchObject({
                header: { component: 'showcase-header', placement: { region: 'n' } },
                menu: { component: 'showcase-menu', placement: { region: 'w' } },
                content: { component: 'panel', placement: { region: 'center' } }
            });
        }
    });
});
describe('installing the starter seeds', () => {
    let data: TempData;

    beforeEach(async () => {
        data = await tempData();
    });

    afterEach(async () => {
        await data.cleanup();
    });

    it('should install the showcase, the demo and the shapes showcase apps in an empty workspace, the showcases valid with no errors or warnings', async () => {
        // Act
        const installed = await install(data.dir);
        const harness = await inMemoryHarness(data.dir);
        try {
            const apps = await listedNames(harness.client, 'apps');
            const themes = await listedNames(harness.client, 'themes');
            const validated = await call(harness.client, 'ui_validate', { app: SHOWCASE_APP });
            await installSeedOwners(harness.services, silentReport);
            const shapes = await Promise.all(SHAPE_APPS.map((app) => call(harness.client, 'ui_validate', { app })));

            // Assert
            expect(installed).toBe(true);
            expect(apps.sort()).toEqual([SHOWCASE_APP, ...DEMO_APPS, ...SHAPE_APPS].sort());
            expect(themes.filter((name) => name.startsWith('showcase-'))).toHaveLength(8);
            expect(validated.isError, JSON.stringify(validated.body)).toBe(false);
            expect(validated.body['errors']).toEqual([]);
            expect(validated.body['warnings']).toEqual([]);
            expect(validated.body['valid']).toBe(true);
            for (const shape of shapes) expect([shape.isError, shape.body['errors'], shape.body['warnings']], JSON.stringify(shape.body)).toEqual([false, [], []]);
        } finally {
            await harness.close();
        }
    }, 120_000);

    it('should install every demo app valid, with no errors', async () => {
        // Arrange
        await install(data.dir);
        const harness = await inMemoryHarness(data.dir);
        try {
            for (const app of DEMO_APPS) {
                // Act
                const validated = await call(harness.client, 'ui_validate', { app });

                // Assert
                expect(validated.isError, JSON.stringify(validated.body)).toBe(false);
                expect(validated.body['errors'], app).toEqual([]);
                expect(validated.body['valid'], app).toBe(true);
            }
        } finally {
            await harness.close();
        }
    });

    it('should install on a data directory that does not exist yet', async () => {
        // Act
        const installed = await install(join(data.dir, 'new'));
        const harness = await inMemoryHarness(join(data.dir, 'new'));
        const apps = await listedNames(harness.client, 'apps');
        await harness.close();

        // Assert
        expect(installed).toBe(true);
        expect(apps).toContain(SHOWCASE_APP);
    });

    it('should log one line when it installs', async () => {
        // Arrange
        const lines: string[] = [];

        // Act
        await install(data.dir, { info: (message: string) => lines.push(message) });

        // Assert
        expect(lines).toEqual(['Installed seeds in the new workspace', SHAPES_INSTALLED]);
    });

    it('should add only the shapes showcase to a data directory that holds a part, and never install twice', async () => {
        // Arrange
        const harness = await inMemoryHarness(data.dir);
        await createApp(harness.client, 'mine');
        await harness.close();

        // Act
        const installed = await install(data.dir);
        const again = await inMemoryHarness(data.dir);
        const listed = await call(again.client, 'ui_list', { kind: 'apps' });
        await again.close();

        // Assert
        expect(installed).toBe(true);
        expect(JSON.stringify(listed.body)).toContain('"mine"');
        expect(JSON.stringify(listed.body)).not.toContain(SHOWCASE_APP);
        for (const app of SHAPE_APPS) expect(JSON.stringify(listed.body)).toContain(app);
    });

    it('should not install again once the starters are there', async () => {
        // Arrange
        await install(data.dir);
        const before = await filesUnder(data.dir);

        // Act
        const second = await install(data.dir);

        // Assert
        expect(second).toBe(false);
        expect([...(await filesUnder(data.dir)).keys()].sort()).toEqual([...before.keys()].sort());
    });

    it('should install when the server starts on an empty data directory with showcase on, and not with it off', async () => {
        // Arrange
        const other = await tempData();

        // Act
        const on = await httpHarness(data.dir, noBrowser, { showcase: true });
        const off = await httpHarness(other.dir, noBrowser, { showcase: false });
        const listedOn = await call(on.client, 'ui_list', { kind: 'apps' });
        const listedOff = await call(off.client, 'ui_list', { kind: 'apps' });
        await on.close();
        await off.close();
        await other.cleanup();

        // Assert
        expect(JSON.stringify(listedOn.body)).toContain(SHOWCASE_APP);
        expect(JSON.stringify(listedOn.body)).toContain('tide-store');
        expect(JSON.stringify(listedOff.body)).not.toContain(SHOWCASE_APP);
    });
});

/** A seed of the showcase's first theme alone, changed by `change`, written to a folder of its own */
async function oneThemeSeed(dir: string, change: (namespace: Seed[number]) => Seed[number] = (namespace) => namespace): Promise<string> {
    const theme = (await readSeed(seedDirOf(SEED_OWNERS.showcase))).find((namespace) => namespace.path.startsWith('theme/'));
    if (theme === undefined) throw new Error('The showcase seed has no theme');
    const seedDir = join(dir, 'seed');
    await writeSeed(seedDir, [change(theme)]);
    return seedDir;
}

describe('checking a seed before it is installed', () => {
    let data: TempData;

    beforeEach(async () => {
        data = await tempData();
    });

    afterEach(async () => {
        vi.restoreAllMocks();
        await data.cleanup();
    });

    it('should report a part without the starter id of its kind and name as an error, install nothing, and let the owner open', async () => {
        // Arrange
        const seedDir = await oneThemeSeed(data.dir, (namespace) => ({ path: namespace.path, state: { ...namespace.state, '@part': { ...(namespace.state['@part'] as object), id: '0b1c3a5e-8f2d-4c1b-9a7e-2d4f6b8c0e1a' } } }));
        const errors = vi.spyOn(coreReport, 'error').mockImplementation(() => undefined);
        const harness = await inMemoryHarness(data.dir);
        try {
            // Act
            const installed = await installStarters({ parts: harness.services.parts, report: silentReport, seedDirs: [seedDir] });
            const themes = await listedNames(harness.client, 'themes');

            // Assert
            expect(installed).toBe(false);
            expect(themes).toEqual([]);
            expect(errors).toHaveBeenCalledTimes(1);
            expect(String(errors.mock.calls[0]?.[1])).toContain('starter id');
        } finally {
            await harness.close();
        }
    });

    it('should report a part the part rules refuse (a name that is not a slug), and install nothing', async () => {
        // Arrange
        const seedDir = await oneThemeSeed(data.dir, (namespace) => ({ path: 'theme/Not_A_Slug', state: { ...namespace.state, '@part': { ...(namespace.state['@part'] as object), id: starterId('themes/Not_A_Slug') } } }));
        const errors = vi.spyOn(coreReport, 'error').mockImplementation(() => undefined);
        const harness = await inMemoryHarness(data.dir);
        try {
            // Act
            const installed = await installStarters({ parts: harness.services.parts, report: silentReport, seedDirs: [seedDir] });

            // Assert
            expect(installed).toBe(false);
            expect(await listedNames(harness.client, 'themes')).toEqual([]);
            expect(errors).toHaveBeenCalledTimes(1);
        } finally {
            await harness.close();
        }
    });

    it('should install a seed whose parts have their starter ids', async () => {
        // Arrange
        const seedDir = await oneThemeSeed(data.dir);
        const harness = await inMemoryHarness(data.dir);
        try {
            // Act
            const installed = await installStarters({ parts: harness.services.parts, report: silentReport, seedDirs: [seedDir] });

            // Assert
            expect(installed).toBe(true);
            expect(await listedNames(harness.client, 'themes')).toHaveLength(1);
        } finally {
            await harness.close();
        }
    });

    it('should not read the seed of an owner that holds a part', async () => {
        // Arrange
        const harness = await inMemoryHarness(data.dir);
        try {
            await createApp(harness.client, 'mine');
            const load = vi.fn(async (): Promise<Seed> => []);

            // Act
            const installed = await harness.services.parts.installSeed(load);

            // Assert
            expect(installed.result).toBe('present');
            expect(load).not.toHaveBeenCalled();
        } finally {
            await harness.close();
        }
    });

    it("should hold the seed's byte values once installed, so its media records join to the shipped files", async () => {
        // Arrange
        await install(data.dir);
        const harness = await inMemoryHarness(data.dir);
        /** The first value in a part body that is a record of a type */
        const recordOf = (value: unknown, type: string): unknown => {
            if (typeof value !== 'object' || value === null) return undefined;
            if ((value as Record<string, unknown>)['type'] === type && 'segments' in value) return value;
            for (const item of Object.values(value)) {
                const found = recordOf(item, type);
                if (found !== undefined) return found;
            }
            return undefined;
        };
        try {
            const app = await harness.services.instanceViews.find(starterId(`apps/${SHOWCASE_APP}`));
            if (app === undefined) throw new Error('the showcase is installed');
            const glb = recordOf(app.body, 'model/gltf-binary');

            // Act
            const joined = await harness.services.mediaEdge.joined(glb);

            // Assert
            expect(JSON.stringify(glb)).toContain('"@bytes"');
            expect(Buffer.from(joined ?? new Uint8Array()).equals(await readFile(join(FILES_DIR, 'box.glb')))).toBe(true);
        } finally {
            await harness.close();
        }
    });
});

describe('the demo seed', () => {
    it('should match the Tide & Timber the store sources build (run npm run demo:build after changing them)', async () => {
        // Arrange
        const built = (await tideSeed()) as Seed;

        // Act
        const committed = (await readSeed(seedDirOf(SEED_OWNERS.demo))).filter((namespace) => isTide(namespace.path));

        // Assert
        expect(committed.map((namespace) => namespace.path)).toEqual(built.map((namespace) => namespace.path).sort());
        for (const namespace of built) expect(committed.find((candidate) => candidate.path === namespace.path)?.state, namespace.path).toEqual(namespace.state);
    }, 60_000);

    it('should give every part of the demo seed the starter id of its kind and name', async () => {
        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.demo));

        // Assert
        for (const namespace of seed) {
            const header = namespace.state['@part'] as { id: string; kind: string };
            expect(header.id, namespace.path).toBe(starterId(`${header.kind}/${namespace.path.split('/')[1]}`));
        }
    });

    it('should answer the payment the store calls with a mock that keeps nothing of the person, and refuse nothing to pay', async () => {
        // Arrange
        const charge = DEMO_PROCEDURES[PAYMENT_PROCEDURE];
        if (charge === undefined) throw new Error('No payment procedure');

        // Act
        const paid = await charge({ amount: 42.5, currency: 'USD', orderNumber: 'T-1001' }, { appId: starterId('apps/tide-store') });
        const nothing = await charge({ amount: 0 }, { appId: starterId('apps/tide-store') });

        // Assert
        expect(paid).toMatchObject({ status: 'accepted', value: { mode: 'mock', ref: expect.stringMatching(/^demo-/) } });
        expect(nothing.status).toBe('rejected');
    });
});
