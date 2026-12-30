import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CreateScreen, createStateUiAdapters, StateUiPatternCatalog } from '@punyts/statenet/stateui';
import type { PartKind, PatternEntry, UiPartBodies } from '@punyts/statenet/stateui';
import { createStatenetParts } from '@punyts/statenet/stateui';
import { call, inMemoryHarness, silentReport, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';
import { loadStateUiLibrary } from '../src/infrastructure/componentLibrary.js';
import { installLibraryScreens, SCREENS } from './libraryScreens.js';

/** A model loose enough for the records every pattern's fixture datasets hold */
const ITEM = { fields: { title: { type: 'string' }, price: { type: 'number' }, description: { type: 'string' }, image: { type: 'string' }, email: { type: 'string' }, dates: { type: 'object' }, guests: { type: 'integer' }, conversation: { type: 'string' }, thread: { type: 'string' }, typing: { type: 'string' } } } as unknown as UiPartBodies['models'];

/** What a field of each type starts as, for a record a pattern's pick path reaches into */
const EMPTY: Readonly<Record<string, unknown>> = { string: '', number: 0, integer: 0, object: {} };

let data: TempData;
let harness: InMemoryHarness;

async function write<K extends PartKind>(kind: K, name: string, body: UiPartBodies[K]): Promise<void> {
    const result = await harness.services.useCases.writePart!.execute({ kind, name, body });
    if (result.kind !== 'written') throw new Error(`${kind} ${name}: ${JSON.stringify(result)}`);
}

/**
 * The `$.data` names the path params of the patterns point at by default, each with the record keys the paths name:
 * `signIn` with `current` for `$.data.signIn.current.email`. `values` replaces the default of the params it names
 */
function dataNames(patterns: readonly PatternEntry[], values: Readonly<Record<string, string>> = {}): Record<string, string[]> {
    const names: Record<string, string[]> = {};
    for (const pattern of patterns) {
        for (const [paramName, param] of Object.entries(pattern.params)) {
            const path = values[paramName] ?? param.default;
            if (param.type !== 'path' || typeof path !== 'string') continue;
            const match = /^\$\.data\.([^.]+)(?:\.([^.]+))?(?:\.([^.]+))?/.exec(path);
            if (match === null) continue;
            const keys = (names[match[1] as string] ??= []);
            // a path into a record's field (where a pick is kept) asks for that record with the field
            const key = match[3] === undefined ? match[2] : `${match[2]}.${match[3]}`;
            if (key !== undefined && !keys.includes(key)) keys.push(key);
        }
    }
    return names;
}

/**
 * Param values for the path params whose default names an array item (`$.data.products.0`): owner datasets key their
 * records by id and refuse integer-like keys, so an agent gives such a pattern the path of a record, here `r1`
 */
function recordPaths(pattern: PatternEntry): Record<string, string> {
    const values: Record<string, string> = {};
    for (const [name, param] of Object.entries(pattern.params)) {
        if (param.type === 'path' && typeof param.default === 'string' && /\.\d+(\.|$)/.test(param.default)) {
            values[name] = param.default.replace(/\.\d+(?=\.|$)/g, '.r1');
        }
    }
    return values;
}

/** An owner dataset for each data name, bound under the same name and holding the records its paths name */
async function bindAll(names: Readonly<Record<string, readonly string[]>>): Promise<Record<string, { dataset: string }>> {
    await write('models', 'item', ITEM);
    const bindings: Record<string, { dataset: string }> = {};
    for (const [name, keys] of Object.entries(names)) {
        const dataset = `${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}-set`;
        const records: Record<string, Record<string, unknown>> = {};
        for (const entry of ['r1', ...keys]) {
            const [key, field] = entry.split('.') as [string, string | undefined];
            records[key] ??= { title: 'One', price: 1, description: 'The first', image: '' };
            if (field !== undefined) records[key][field] = EMPTY[(ITEM as unknown as { fields: Record<string, { type: string }> }).fields[field]?.type ?? 'string'];
        }
        await write('data', dataset, { model: 'item', records } as unknown as UiPartBodies['data']);
        bindings[name] = { dataset };
    }
    return bindings;
}

async function revisionOf(app: string): Promise<number> {
    const read = await call(harness.client, 'ui_get', { kind: 'apps', name: app });
    return read.body['revision'] as number;
}

async function screenRoot(app: string, screen: string): Promise<unknown> {
    const read = await call(harness.client, 'ui_get', { kind: 'apps', name: app });
    return ((read.body['value'] as { screens: Record<string, { root: unknown }> }).screens[screen] as { root: unknown }).root;
}

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
    await installLibraryScreens(harness);
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('creating from every screen pattern of the library', () => {
    it('should have screen patterns to create from', () => {
        // Assert
        expect(SCREENS.length).toBeGreaterThan(0);
    });

    it.each(SCREENS.map((pattern) => [pattern.name]))('should create a screen from %s that validates with no errors', async (name) => {
        // Arrange
        const pattern = SCREENS.find((entry) => entry.name === name) as PatternEntry;
        const values = recordPaths(pattern);
        const created = await call(harness.client, 'ui_app_create', { name: 'shop', data: await bindAll(dataNames([pattern], values)) });
        expect(created.isError, JSON.stringify(created.body)).toBeFalsy();

        // Act
        const screen = await call(harness.client, 'ui_screen_create', {
            app: 'shop',
            name: 'start',
            expectedRevision: 1,
            pattern: name,
            ...(Object.keys(values).length > 0 && { patternParams: values })
        });
        const validated = await call(harness.client, 'ui_validate', { app: 'shop' });

        // Assert
        expect(screen.isError, JSON.stringify(screen.body)).toBeFalsy();
        expect(screen.body['slots']).toEqual(
            Object.entries(pattern.slots).map(([slot, { path, description }]) => ({ name: slot, path: `$.screens.start.${path}`, description }))
        );
        expect(validated.body['errors']).toEqual([]);
    });

    it.each(SCREENS.map((pattern) => [pattern.name]))('should create an app whose home screen is %s that validates with no errors', async (name) => {
        // Arrange
        const pattern = SCREENS.find((entry) => entry.name === name) as PatternEntry;
        const values = recordPaths(pattern);

        // Act
        const created = await call(harness.client, 'ui_app_create', {
            name: 'shop',
            data: await bindAll(dataNames([pattern], values)),
            home: { pattern: name, ...(Object.keys(values).length > 0 && { params: values }) }
        });
        const validated = await call(harness.client, 'ui_validate', { app: 'shop' });

        // Assert
        expect(created.isError, JSON.stringify(created.body)).toBeFalsy();
        expect(created.body['slots']).toEqual(
            Object.entries(pattern.slots).map(([slot, { path, description }]) => ({ name: slot, path: `$.screens.home.${path}`, description }))
        );
        expect(validated.body['errors']).toEqual([]);
    });
});

describe('arrangements and header choices of the library screen patterns', () => {
    /** Each library screen pattern with each of its arrangements, and with each option of each of its choice params */
    const CASES = SCREENS.flatMap((pattern) => [
        ...Object.keys(pattern.arrangements ?? {}).map((arrangement) => [pattern.name, arrangement, {}] as const),
        ...Object.entries(pattern.params).flatMap(([name, param]) => Object.keys(param.options ?? {}).map((option) => [pattern.name, undefined, { [name]: option }] as const))
    ]);

    it('should give the heading-led patterns a header choice and twelve patterns two or more arrangements', () => {
        // Assert
        expect(SCREENS.filter((pattern) => pattern.arrangements !== undefined).length).toBeGreaterThanOrEqual(12);
        expect(SCREENS.filter((pattern) => pattern.params['header']?.type === 'choice').length).toBeGreaterThanOrEqual(14);
    });

    it.each(CASES)('should create %s as %s with %o, keeping the slots it shows, and validate with no errors', async (name, arrangement, choices) => {
        // Arrange
        const pattern = SCREENS.find((entry) => entry.name === name) as PatternEntry;
        const values = { ...recordPaths(pattern), ...choices };
        const leftOut = Object.entries(pattern.arrangements?.[arrangement ?? Object.keys(pattern.arrangements ?? {})[0] ?? '']?.writes ?? {})
            .filter(([, write]) => write === null)
            .map(([path]) => path);
        const shown = Object.entries(pattern.slots).filter(([, slot]) => !leftOut.some((path) => slot.path === path || slot.path.startsWith(`${path}.`)));
        const created = await call(harness.client, 'ui_app_create', { name: 'shop', data: await bindAll(dataNames([pattern], values)) });
        expect(created.isError, JSON.stringify(created.body)).toBeFalsy();

        // Act
        const screen = await call(harness.client, 'ui_screen_create', {
            app: 'shop',
            name: 'start',
            expectedRevision: 1,
            pattern: name,
            patternParams: values,
            ...(arrangement !== undefined && { arrangement })
        });
        const validated = await call(harness.client, 'ui_validate', { app: 'shop' });

        // Assert
        expect(screen.isError, JSON.stringify(screen.body)).toBeFalsy();
        expect((screen.body['slots'] as { name: string }[]).map((slot) => slot.name)).toEqual(shown.map(([slot]) => slot));
        expect(validated.body['errors']).toEqual([]);
    });

    it('should lay out the named arrangement and the header option, and refuse an arrangement the pattern lacks', async () => {
        // Arrange
        const created = await call(harness.client, 'ui_app_create', { name: 'shop', data: await bindAll({ sales: [] }) });
        expect(created.isError).toBeFalsy();

        // Act
        const screen = await call(harness.client, 'ui_screen_create', {
            app: 'shop',
            name: 'start',
            expectedRevision: 1,
            pattern: 'universal.screen.dashboard',
            arrangement: 'figures-beside-chart',
            patternParams: { header: 'display' }
        });
        const wrong = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'other', expectedRevision: 2, pattern: 'universal.screen.dashboard', arrangement: 'sideways' });

        // Assert
        expect(screen.isError, JSON.stringify(screen.body)).toBeFalsy();
        expect(await screenRoot('shop', 'start')).toMatchObject({
            children: {
                header: { children: { heading: { textRole: 'display' } } },
                body: {
                    layout: { type: 'row' },
                    children: { figures: { layout: { type: 'column' }, children: { first: { component: 'card' } } }, trend: { placement: { grow: 1 } } }
                }
            }
        });
        expect(wrong.isError).toBe(true);
        expect(wrong.body['argument']).toBe('arrangement');
        expect(wrong.body['message']).toContain('"cards-over-chart", "hero-figure", "figure-strip", "figures-beside-chart"');
    });

    it('should lay out a pattern without an arrangement as the latest search matched it, and as its first before any search', async () => {
        // Arrange
        const created = await call(harness.client, 'ui_app_create', { name: 'shop', data: await bindAll({ sales: [] }) });
        expect(created.isError).toBeFalsy();
        const first = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'other', expectedRevision: 1, pattern: 'universal.screen.dashboard' });
        await call(harness.client, 'ui_patterns_search', { need: 'dashboard with the chart beside a column of totals' });

        // Act
        const followed = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'start', expectedRevision: 2, pattern: 'universal.screen.dashboard' });

        // Assert
        expect(first.isError, JSON.stringify(first.body)).toBeFalsy();
        expect(first.body['arrangement']).toBeUndefined();
        expect(await screenRoot('shop', 'other')).toMatchObject({ children: { body: { layout: { type: 'column' } } } });
        expect(followed.isError, JSON.stringify(followed.body)).toBeFalsy();
        expect(followed.body['arrangement']).toBe('figures-beside-chart');
        expect(await screenRoot('shop', 'start')).toMatchObject({ children: { body: { layout: { type: 'row' } } } });
    });
});

describe('pattern params and errors', () => {
    beforeEach(async () => {
        const created = await call(harness.client, 'ui_app_create', { name: 'shop', data: await bindAll({ products: [] }) });
        if (created.isError) throw new Error(JSON.stringify(created.body));
    });

    it('should write a given param value into the copied screen', async () => {
        // Act
        const screen = await call(harness.client, 'ui_screen_create', {
            app: 'shop',
            name: 'plants',
            expectedRevision: 1,
            pattern: 'universal.screen.productGrid',
            patternParams: { title: 'Our plants' }
        });

        // Assert
        expect(screen.isError).toBeFalsy();
        expect(await screenRoot('shop', 'plants')).toMatchObject({ children: { header: { children: { heading: { _text: 'Our plants' } } } } });
    });

    it('should refuse an unknown param and a value of the wrong type, naming each param, and create nothing', async () => {
        // Act
        const result = await call(harness.client, 'ui_screen_create', {
            app: 'shop',
            name: 'plants',
            expectedRevision: 1,
            pattern: 'universal.screen.productGrid',
            patternParams: { title: 7, colour: 'green' }
        });

        // Assert
        expect(result.body).toMatchObject({ error: 'invalid-argument', argument: 'patternParams' });
        expect([...(result.body['params'] as string[])].sort()).toEqual(['colour', 'title']);
        expect(result.body['message']).toContain('"colour"');
        expect(await revisionOf('shop')).toBe(1);
    });

    it('should refuse a misspelt pattern with the nearest names', async () => {
        // Act
        const result = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'plants', expectedRevision: 1, pattern: 'universal.screen.productGird' });

        // Assert
        expect(result.body).toMatchObject({ error: 'invalid-argument', argument: 'pattern' });
        expect(result.body['nearest']).toContain('universal.screen.productGrid');
    });

    it('should refuse a misspelt home pattern with the nearest names and create nothing', async () => {
        // Act
        const result = await call(harness.client, 'ui_app_create', { name: 'store', home: { pattern: 'universal.screen.productGird' } });
        const listed = await call(harness.client, 'ui_list', { kind: 'apps' });

        // Assert
        expect(result.body).toMatchObject({ error: 'invalid-argument', argument: 'home' });
        expect(result.body['nearest']).toContain('universal.screen.productGrid');
        expect(JSON.stringify(listed.body)).not.toContain('"store"');
    });

    it('should refuse a screen whose path param names a dataset the app does not bind, naming the path and what to bind', async () => {
        // Act
        const screen = await call(harness.client, 'ui_screen_create', {
            app: 'shop',
            name: 'plants',
            expectedRevision: 1,
            pattern: 'universal.screen.productGrid',
            patternParams: { products: '$.data.plants' }
        });

        // Assert
        expect(screen.body['error']).toBe('invalid-app');
        expect(screen.body['errors']).toEqual([expect.objectContaining({ code: 'SUI-LINK-MISSING', statePath: '$.screens.plants.children.grid' })]);
        expect(JSON.stringify(screen.body['errors'])).toContain('$.data.plants');
        expect(screen.body['message']).toContain('bound in uses.data');
        expect(await revisionOf('shop')).toBe(1);
    });
});

describe('a copied pattern is ordinary nodes', () => {
    it('should leave the stored screen unchanged when the pattern changes after the write', async () => {
        // Arrange
        const made = createStatenetParts();
        const parts = made.parts;
        const { validator } = createStateUiAdapters(loadStateUiLibrary());
        let tree: object = { component: 'panel', padding: 'sm' };
        const patterns = { catalog: async () => new StateUiPatternCatalog([{ name: 'note', kind: 'screen', summary: 'A note', purposes: ['note'], tree, slots: {}, params: {} } as unknown as PatternEntry]) };
        await parts.create({ kind: 'apps', name: 'notes', body: { start: 'home', app: { component: 'app' }, screens: { home: { root: { component: 'panel' } } } } as unknown as UiPartBodies['apps'] });
        const createScreen = new CreateScreen(parts, validator, patterns, silentReport);

        // Act
        const created = await createScreen.execute({ app: 'notes', name: 'note', expectedRevision: 1, root: { pattern: 'note' } });
        tree = { component: 'panel', padding: 'lg' };
        const stored = await parts.findByName('apps', 'notes');
        await made.close();

        // Assert
        expect(created.kind).toBe('created');
        expect((stored?.body as unknown as { screens: Record<string, { root: unknown }> }).screens['note']?.root).toEqual({ component: 'panel', padding: 'sm' });
    });
});

describe('framed screens', () => {
    it('should copy a shell once into the app frame, list the plan in its menu and place home and the placeholders in it', async () => {
        // Act
        const created = await call(harness.client, 'ui_app_create', {
            name: 'shop',
            data: await bindAll({ sales: [] }),
            frame: { pattern: 'universal.screen.topNavigation', params: { title: 'Shop' } },
            home: { pattern: 'universal.screen.dashboard' },
            screens: [{ name: 'orders', title: 'Orders' }, { name: 'checkout', title: 'Checkout', menu: false }]
        });

        // Assert
        expect(created.isError, JSON.stringify(created.body)).toBeFalsy();
        expect(created.body['frame']).toMatchObject({ name: 'shop-frame', slots: expect.arrayContaining([{ name: 'headerActions', path: 'children.header.children.actions.children', description: expect.any(String) }]) });
        const frame = await call(harness.client, 'ui_get', { kind: 'components', name: 'shop-frame' });
        const body = frame.body['value'] as { frame: unknown; tree: { children: { header: { children: { menu: { children: Record<string, unknown> } } } } } };
        expect(body.frame).toEqual({ content: 'children.content.children', menu: 'children.header.children.menu.children' });
        expect(body.tree.children.header.children.menu.children).toEqual({
            home: { component: 'menuItem', _label: 'Home', screen: 'home' },
            orders: { component: 'menuItem', _label: 'Orders', screen: 'orders' }
        });
        expect(await screenRoot('shop', 'home')).toMatchObject({ component: 'shop-frame', children: { content: { children: { main: { component: 'panel' } } } } });
        expect(await screenRoot('shop', 'orders')).toEqual({ component: 'shop-frame' });
        expect((created.body['slots'] as { path: string }[])[0]?.path).toMatch(/^\$\.screens\.home\.children\.content\.children\.main/);
        const validated = await call(harness.client, 'ui_validate', { app: 'shop' });
        expect(validated.body['errors']).toEqual([]);
    });

    it('should put a new screen in the start screen\'s frame, and leave one out with frame false', async () => {
        // Arrange
        await call(harness.client, 'ui_app_create', {
            name: 'shop',
            data: await bindAll({ sales: [] }),
            frame: { pattern: 'universal.screen.topNavigation' },
            screens: [{ name: 'orders', title: 'Orders' }]
        });

        // Act
        const filled = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'orders', expectedRevision: 1, pattern: 'universal.screen.dashboard' });
        const added = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'report', expectedRevision: 2, root: { component: 'panel', children: { note: { component: 'text', _text: 'Report' } } } });
        const bare = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'sign-in', expectedRevision: 3, frame: false, root: { component: 'panel' } });

        // Assert
        expect(filled.isError, JSON.stringify(filled.body)).toBeFalsy();
        expect(filled.body).toMatchObject({ frame: 'shop-frame', menu: { listed: true } });
        expect((filled.body['slots'] as { path: string }[])[0]?.path).toMatch(/^\$\.screens\.orders\.children\.content\.children\.main/);
        expect(await screenRoot('shop', 'orders')).toMatchObject({ component: 'shop-frame', children: { content: { children: { main: { component: 'panel' } } } } });
        expect(added.body).toMatchObject({ frame: 'shop-frame', menu: { listed: false, component: 'shop-frame', path: 'children.header.children.menu.children' } });
        expect(await screenRoot('shop', 'report')).toMatchObject({ component: 'shop-frame', children: { content: { children: { main: { children: { note: { _text: 'Report' } } } } } } });
        expect(bare.body['frame']).toBeUndefined();
        expect(await screenRoot('shop', 'sign-in')).toEqual({ component: 'panel' });
        const validated = await call(harness.client, 'ui_validate', { app: 'shop' });
        expect(validated.body['errors']).toEqual([]);
    });

    it('should let the frame link the data of its app, which a component of no app cannot', async () => {
        // Arrange
        await call(harness.client, 'ui_app_create', {
            name: 'shop',
            data: { ...(await bindAll({ sales: [] })), me: { model: 'item', scope: 'person' } },
            frame: { pattern: 'universal.screen.topNavigation' }
        });
        const frame = await call(harness.client, 'ui_get', { kind: 'components', name: 'shop-frame' });
        const tree = structuredClone((frame.body['value'] as { tree: { children: { header: { children: Record<string, unknown> } } } }).tree);
        tree.children.header.children['greeting'] = { component: 'text', '<-_text': '$.data.me.title' };

        // Act
        const written = await call(harness.client, 'ui_composed_write', { name: 'shop-frame', expectedRevision: frame.body['revision'], tree });
        const loose = await call(harness.client, 'ui_composed_write', { name: 'loose-header', tree: { component: 'text', '<-_text': '$.data.me.title' } });

        // Assert
        expect(written.isError, JSON.stringify(written.body)).toBeFalsy();
        expect(JSON.stringify(loose.body)).toContain('SUI-LINK-MISSING');
        const validated = await call(harness.client, 'ui_validate', { app: 'shop' });
        expect(validated.body['errors']).toEqual([]);
    });

    it('should give an owner component by its name or a dotted name ending in it, with the app it belongs to', async () => {
        // Arrange
        await call(harness.client, 'ui_app_create', { name: 'shop', data: await bindAll({ sales: [] }), frame: { pattern: 'universal.screen.topNavigation' } });

        // Act
        const own = await call(harness.client, 'ui_component_get', { name: 'shop-frame' });
        const dotted = await call(harness.client, 'ui_component_get', { name: 'universal.composed.shop-frame' });

        // Assert
        expect(own.isError, JSON.stringify(own.body)).toBeFalsy();
        expect(own.body).toMatchObject({ name: 'shop-frame', tier: 'composed', source: 'owner', app: 'shop', tree: { component: expect.any(String) } });
        expect(dotted.body).toMatchObject({ name: 'shop-frame' });
    });

    it('should delete the frame with its app, so an app of that name can be framed again', async () => {
        // Arrange
        const data = await bindAll({ sales: [] });
        await call(harness.client, 'ui_app_create', { name: 'shop', data, frame: { pattern: 'universal.screen.topNavigation' } });
        const app = await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' });

        // Act
        const deleted = await call(harness.client, 'ui_delete', { kind: 'apps', name: 'shop', expectedRevision: app.body['revision'] });
        const frame = await call(harness.client, 'ui_get', { kind: 'components', name: 'shop-frame' });
        const again = await call(harness.client, 'ui_app_create', { name: 'shop', data, frame: { pattern: 'universal.screen.topNavigation' } });

        // Assert
        expect(deleted.isError, JSON.stringify(deleted.body)).toBeFalsy();
        expect(frame.isError).toBe(true);
        expect(again.isError, JSON.stringify(again.body)).toBeFalsy();
    });

    it('should refuse a frame write that drops its content path, and keep a whole component screen from being made again', async () => {
        // Arrange
        await call(harness.client, 'ui_composed_write', { name: 'order-board', tree: { component: 'panel', children: { note: { component: 'text', _text: 'Orders' } } } });
        await call(harness.client, 'ui_app_create', { name: 'shop', data: await bindAll({ sales: [] }), frame: { pattern: 'universal.screen.topNavigation' } });
        const frame = await call(harness.client, 'ui_get', { kind: 'components', name: 'shop-frame' });
        const tree = structuredClone((frame.body['value'] as { tree: { children: Record<string, unknown> } }).tree);
        tree.children['main'] = tree.children['content'];
        delete tree.children['content'];
        const board = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'board', root: { component: 'order-board' }, frame: false, expectedRevision: (await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' })).body['revision'] });

        // Act
        const written = await call(harness.client, 'ui_composed_write', { name: 'shop-frame', expectedRevision: frame.body['revision'], tree });
        const twice = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'board', root: { component: 'panel' }, expectedRevision: (await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' })).body['revision'] });

        // Assert
        expect(JSON.stringify(written.body)).toContain('the frame\'s content');
        expect(board.isError, JSON.stringify(board.body)).toBeFalsy();
        expect(twice.body).toMatchObject({ error: 'duplicate-name' });
    });

    it('should refuse a frame pattern that is not a shell, naming those that are, and create nothing', async () => {
        // Act
        const result = await call(harness.client, 'ui_app_create', { name: 'shop', frame: { pattern: 'universal.screen.dashboard' } });

        // Assert
        expect(result.body).toMatchObject({ error: 'invalid-argument', argument: 'frame' });
        expect(result.body['frames']).toEqual(expect.arrayContaining(['universal.screen.topNavigation', 'universal.screen.bottomTabs']));
        const listed = await call(harness.client, 'ui_list', { kind: 'apps' });
        expect(JSON.stringify(listed.body)).not.toContain('"shop"');
    });
});
