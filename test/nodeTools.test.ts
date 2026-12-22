import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

function deepFreeze<T>(value: T): T {
    if (typeof value === 'object' && value !== null) {
        for (const child of Object.values(value)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

const TOASTS = deepFreeze({ component: 'toastRegion', messages: { saved: { tone: 'success', _title: 'Saved' } } });
const HOME = deepFreeze({
    component: 'panel',
    children: { title: { component: 'text', _text: 'Welcome' }, intro: { component: 'text', _text: 'Lamps and more' }, box: { component: 'panel' } }
});

let data: TempData;
let harness: InMemoryHarness;

async function appBody(): Promise<Record<string, unknown>> {
    const read = await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' });
    return read.body['value'] as Record<string, unknown>;
}

async function homeRoot(): Promise<Record<string, unknown>> {
    return ((await appBody())['screens'] as Record<string, { root: Record<string, unknown> }>)['home']!.root;
}

function childKeys(node: Record<string, unknown>): string[] {
    return Object.keys(node['children'] as object);
}

async function nodes(operations: readonly object[], screen = 'home', expectedRevision = 2) {
    return call(harness.client, 'ui_nodes_write', { app: 'shop', screen, expectedRevision, operations });
}

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
    const created = await call(harness.client, 'ui_app_create', { name: 'shop', title: 'Shop' });
    if (created.isError) throw new Error(JSON.stringify(created.body));
    const home = await call(harness.client, 'ui_nodes_write', { app: 'shop', screen: 'home', expectedRevision: 1, operations: [{ op: 'set', path: 'root', value: HOME }] });
    if (home.isError) throw new Error(JSON.stringify(home.body));
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('ui_nodes_write', () => {
    it('should take children as a list in its order, keyed by key or component, and report the order written', async () => {
        // Act
        const result = await nodes([
            {
                op: 'add',
                path: 'root',
                key: 'hero',
                value: { component: 'panel', children: [{ '@key': 'zeta', component: 'text', _text: 'First' }, { component: 'text', _text: 'Second' }, { '@key': 'alpha', component: 'button', _title: 'Third' }] }
            },
            { op: 'set', path: 'root.children.box.children', value: [{ component: 'text', _text: 'B' }, { component: 'text', _text: 'A' }] }
        ]);
        const root = await homeRoot();
        const hero = (root['children'] as Record<string, Record<string, unknown>>)['hero']!;

        // Assert
        expect(result.isError).toBe(false);
        expect(childKeys(hero)).toEqual(['zeta', 'text', 'alpha']);
        expect(hero['children']).toMatchObject({ zeta: { component: 'text', _text: 'First' }, alpha: { component: 'button' } });
        expect((hero['children'] as Record<string, object>)['zeta']).not.toHaveProperty('@key');
        expect(result.body['order']).toEqual([
            { path: 'root.children', keys: ['title', 'intro', 'box', 'hero'] },
            { path: 'root.children.box.children', keys: ['text', 'text2'] }
        ]);
    });

    it('should refuse a children list with a key used twice or an integer-like key, writing nothing', async () => {
        // Act
        const twice = await nodes([{ op: 'add', path: 'root', value: { component: 'panel', children: [{ '@key': 'a', component: 'text' }, { '@key': 'a', component: 'text' }] } }]);
        const integer = await nodes([{ op: 'add', path: 'root', value: { component: 'panel', children: [{ '@key': '42', component: 'text' }] } }]);

        // Assert
        expect(twice.body).toMatchObject({ error: 'invalid-argument' });
        expect(twice.body['message']).toMatch(/used twice/);
        expect(integer.body).toMatchObject({ error: 'invalid-argument' });
        expect(childKeys(await homeRoot())).toEqual(['title', 'intro', 'box']);
    });

    it('should keep a key property of a child and take a children list merged into a node', async () => {
        // Act
        const result = await nodes([
            { op: 'merge', path: 'root.children.box', value: { children: [{ '@key': 'rows', component: 'list', key: 'sku' }, { component: 'text', _text: 'After' }] } }
        ]);
        const box = ((await homeRoot())['children'] as Record<string, Record<string, unknown>>)['box']!;

        // Assert
        expect(result.isError, JSON.stringify(result.body)).toBe(false);
        expect(childKeys(box)).toEqual(['rows', 'text']);
        expect((box['children'] as Record<string, object>)['rows']).toMatchObject({ component: 'list', key: 'sku' });
    });

    it('should take a path in the stored form a part read shows', async () => {
        // Act
        const result = await nodes([{ op: 'set', path: 'screens.home.root.children.title._text', value: 'Hello' }]);
        const read = await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop', path: '$.screens.home.children.title' });

        // Assert
        expect(result.isError).toBe(false);
        expect(read.body).toMatchObject({ path: 'screens.home.root.children.title', value: { component: 'text', _text: 'Hello' } });
    });

    it('should add nodes under generated and given keys and return their paths', async () => {
        // Act
        const result = await nodes([
            { op: 'add', path: 'root', value: { component: 'button', _title: 'Buy' } },
            { op: 'add', path: 'root', value: { component: 'button', _title: 'Back' } },
            { op: 'add', path: '$.screens.home', key: 'lead', before: 'title', value: { component: 'text', _text: 'New' } }
        ]);
        const root = await homeRoot();

        // Assert
        expect(result.body).toEqual({
            app: 'shop',
            screen: 'home',
            revision: 3,
            warnings: [],
            added: [
                { index: 0, path: 'root.children.button' },
                { index: 1, path: 'root.children.button2' },
                { index: 2, path: 'root.children.lead' }
            ],
            order: [{ path: 'root.children', keys: ['lead', 'title', 'intro', 'box', 'button', 'button2'] }]
        });
        expect(childKeys(root)).toEqual(['lead', 'title', 'intro', 'box', 'button', 'button2']);
    });

    it('should set, merge, remove and move in order as one write', async () => {
        // Act
        const result = await nodes([
            { op: 'set', path: 'root.children.title._text', value: 'Hello' },
            { op: 'merge', path: 'root.children.box', value: { children: { note: { component: 'text', _text: 'Note' } } } },
            { op: 'remove', path: 'root.children.intro' },
            { op: 'move', path: '$.screens.home.children.title', to: 'root.children.box.children', before: 'note' }
        ]);
        const root = await homeRoot();

        // Assert
        expect(result.body).toMatchObject({ revision: 3, added: [] });
        expect(childKeys(root)).toEqual(['box']);
        expect((root['children'] as Record<string, Record<string, unknown>>)['box']).toEqual({
            component: 'panel',
            children: { title: { component: 'text', _text: 'Hello' }, note: { component: 'text', _text: 'Note' } }
        });
    });

    it('should refuse a stale revision, a missing parent and an integer-like key and write nothing', async () => {
        // Act
        const stale = await nodes([{ op: 'remove', path: 'root.children.intro' }], 'home', 1);
        const parent = await nodes([{ op: 'set', path: 'root.children.missing._text', value: 'x' }]);
        const integer = await nodes([{ op: 'add', path: 'root', key: '42', value: { component: 'text' } }]);
        const integerMerge = await nodes([{ op: 'merge', path: 'root.children', value: { 7: { component: 'text' } } }]);

        // Assert
        expect(stale.body).toMatchObject({ error: 'conflict', currentRevision: 2 });
        expect(parent.body).toMatchObject({ error: 'invalid-operation', index: 0 });
        expect(integer.isError).toBe(true);
        expect(integerMerge.isError).toBe(true);
        expect(await homeRoot()).toEqual(HOME);
    });

    it('should refuse a path of another tree, a missing screen and a missing app', async () => {
        // Act
        const other = await nodes([{ op: 'remove', path: '$.app._title' }]);
        const screen = await nodes([{ op: 'remove', path: 'root.children.intro' }], 'hom');
        const app = await call(harness.client, 'ui_nodes_write', { app: 'shpo', screen: 'home', expectedRevision: 2, operations: [{ op: 'remove', path: 'root' }] });
        const key = await nodes([{ op: 'set', path: 'root.children.title._text', key: 'x', value: 'y' }]);

        // Assert
        expect(other.body).toMatchObject({ error: 'invalid-argument', argument: 'operations[0].path' });
        expect(screen.body).toMatchObject({ error: 'not-found', argument: 'screen', nearest: ['home'] });
        expect(app.body).toMatchObject({ error: 'not-found', argument: 'app', nearest: ['shop'] });
        expect(key.body).toMatchObject({ error: 'invalid-argument', argument: 'operations[0].key' });
    });

    it('should write the app node with screen "app" and refuse an app node of another component', async () => {
        // Act
        const toasts = await nodes([{ op: 'set', path: '$.app.toasts', value: TOASTS }], 'app');
        const other = await nodes([{ op: 'set', path: 'root.component', value: 'panel' }], 'app', 3);
        const body = await appBody();

        // Assert
        expect(toasts.body).toMatchObject({ screen: 'app', revision: 3 });
        expect(other.body['error']).toBe('invalid-app');
        expect(body['app']).toEqual({ _title: 'Shop', component: 'app', toasts: TOASTS });
    });
});

describe('ui_locale_write', () => {
    async function locale(operations: readonly object[], expectedRevision = 2, screen = 'home', language = 'de') {
        return call(harness.client, 'ui_locale_write', { app: 'shop', screen, language, expectedRevision, operations });
    }

    it('should write a screen overlay and warn about each untranslated path', async () => {
        // Act
        const result = await locale([{ op: 'set', path: 'root.children.title._text', value: 'Willkommen' }]);
        const body = await appBody();

        // Assert
        expect(result.body).toMatchObject({ app: 'shop', screen: 'home', language: 'de', revision: 3 });
        const warnings = result.body['warnings'] as { code: string; statePath?: string }[];
        expect(warnings.map((warning) => warning.code)).toContain('SUI-LOCALE-MISSING');
        expect(JSON.stringify(warnings)).toContain('intro');
        expect(JSON.stringify(warnings)).not.toContain('title');
        expect((body['screens'] as Record<string, Record<string, unknown>>)['home']!['locales']).toEqual({ de: { children: { title: { _text: 'Willkommen' } } } });
    });

    it('should leave no warning once every path is translated, and prune a removed overlay', async () => {
        // Act
        const full = await locale([
            { op: 'set', path: 'root.children.title._text', value: 'Willkommen' },
            { op: 'set', path: '$.screens.home.children.intro._text', value: 'Lampen und mehr' }
        ]);
        const removed = await locale(
            [
                { op: 'remove', path: 'root.children.title._text' },
                { op: 'remove', path: 'root.children.intro._text' }
            ],
            3
        );
        const body = await appBody();

        // Assert
        expect(full.body).toMatchObject({ revision: 3, warnings: [] });
        expect(removed.body).toMatchObject({ revision: 4 });
        expect((body['screens'] as Record<string, Record<string, unknown>>)['home']).not.toHaveProperty('locales');
    });

    it("should move a node's translations with it and drop those of a removed node", async () => {
        // Arrange
        await locale([
            { op: 'set', path: 'root.children.title._text', value: 'Willkommen' },
            { op: 'set', path: 'root.children.intro._text', value: 'Lampen und mehr' }
        ]);
        await nodes([{ op: 'add', path: 'root.children.box', key: 'note', value: { component: 'text', _text: 'Note' } }], 'home', 3);

        // Act
        const moved = await nodes([{ op: 'move', path: 'root.children.intro', to: 'root.children.box.children' }], 'home', 4);
        const removed = await nodes([{ op: 'remove', path: 'root.children.title' }], 'home', 5);
        const body = await appBody();
        const gone = await nodes([{ op: 'remove', path: 'root.children.box' }], 'home', 6);
        const after = await appBody();

        // Assert
        expect(moved.isError).toBe(false);
        expect(removed.isError).toBe(false);
        expect((body['screens'] as Record<string, Record<string, unknown>>)['home']!['locales']).toEqual({ de: { children: { box: { children: { intro: { _text: 'Lampen und mehr' } } } } } });
        expect(gone.isError).toBe(false);
        expect((after['screens'] as Record<string, Record<string, unknown>>)['home']).not.toHaveProperty('locales');
    });

    it('should drop the translations of a property a write links, on a screen and on the app node', async () => {
        // Arrange
        await locale([
            { op: 'set', path: 'root.children.title._text', value: 'Willkommen' },
            { op: 'set', path: 'root.children.intro._text', value: 'Lampen und mehr' }
        ]);
        await locale([{ op: 'set', path: '$.app._title', value: 'Laden' }], 3, 'app');

        // Act
        const screen = await nodes(
            [
                { op: 'remove', path: 'root.children.title._text' },
                { op: 'set', path: 'root.children.title.<-_text', value: '$.runtime.sync.status' }
            ],
            'home',
            4
        );
        const app = await nodes(
            [
                { op: 'remove', path: '$.app._title' },
                { op: 'set', path: '$.app.<-_title', value: '$.runtime.sync.status' }
            ],
            'app',
            5
        );
        const body = await appBody();

        // Assert
        expect(screen.isError).toBe(false);
        expect(app.isError).toBe(false);
        expect((body['screens'] as Record<string, Record<string, unknown>>)['home']!['locales']).toEqual({ de: { children: { intro: { _text: 'Lampen und mehr' } } } });
        expect(body).not.toHaveProperty('locales');
    });

    it("should move an app node part's translations with it and drop those of a removed part", async () => {
        // Arrange
        const toasts = {
            component: 'toastRegion',
            messages: { saved: { tone: 'success', _title: 'Saved', action: { component: 'button', _title: 'Undo' } }, failed: { tone: 'danger', _title: 'Failed' } }
        };
        await nodes([{ op: 'set', path: '$.app.toasts', value: toasts }], 'app');
        await locale(
            [
                { op: 'set', path: '$.app.toasts.messages.saved._title', value: 'Gespeichert' },
                { op: 'set', path: '$.app.toasts.messages.saved.action._title', value: 'Rückgängig' },
                { op: 'set', path: '$.app.toasts.messages.failed._title', value: 'Fehlgeschlagen' }
            ],
            3,
            'app'
        );

        // Act
        const moved = await nodes([{ op: 'move', path: '$.app.toasts.messages.saved.action', to: '$.app.toasts.messages.failed' }], 'app', 4);
        const afterMove = await appBody();
        const removed = await nodes([{ op: 'remove', path: '$.app.toasts.messages.failed' }], 'app', 5);
        const afterRemove = await appBody();

        // Assert
        expect(moved.isError).toBe(false);
        expect(afterMove['locales']).toEqual({
            de: { toasts: { messages: { saved: { _title: 'Gespeichert' }, failed: { _title: 'Fehlgeschlagen', action: { _title: 'Rückgängig' } } } } }
        });
        expect(removed.body).toMatchObject({ screen: 'app', revision: 6 });
        expect(afterRemove['locales']).toEqual({ de: { toasts: { messages: { saved: { _title: 'Gespeichert' } } } } });
    });

    it('should drop the translations of a part a write removes or replaces, even when its key comes back', async () => {
        // Arrange
        const toasts = { component: 'toastRegion', messages: { saved: { tone: 'success', _title: 'Saved' }, failed: { tone: 'danger', _title: 'Failed' } } };
        await nodes([{ op: 'set', path: '$.app.toasts', value: toasts }], 'app');
        await locale(
            [
                { op: 'set', path: '$.app.toasts.messages.saved._title', value: 'Gespeichert' },
                { op: 'set', path: '$.app.toasts.messages.failed._title', value: 'Fehlgeschlagen' }
            ],
            3,
            'app'
        );
        await locale([{ op: 'set', path: 'root.children.title._text', value: 'Willkommen' }], 4);

        // Act
        const readded = await nodes(
            [
                { op: 'remove', path: '$.app.toasts.messages.saved' },
                { op: 'set', path: '$.app.toasts.messages.saved', value: { tone: 'danger', _title: 'Payment declined' } }
            ],
            'app',
            5
        );
        const afterReadd = await appBody();
        const replaced = await nodes([{ op: 'set', path: '$.app.toasts.messages', value: { failed: { tone: 'danger', _title: 'Card expired' } } }], 'app', 6);
        const afterReplace = await appBody();
        const screen = await nodes([{ op: 'set', path: 'root.children.title', value: { component: 'text', _text: 'Sale' } }], 'home', 7);
        const afterScreen = await appBody();

        // Assert
        expect(readded.isError).toBe(false);
        expect(afterReadd['locales']).toEqual({ de: { toasts: { messages: { failed: { _title: 'Fehlgeschlagen' } } } } });
        expect(replaced.isError).toBe(false);
        expect(afterReplace).not.toHaveProperty('locales');
        expect(screen.isError).toBe(false);
        expect((afterScreen['screens'] as Record<string, Record<string, unknown>>)['home']).not.toHaveProperty('locales');
    });

    it('should save past stale paths it does not add, remove them per tree and language, and refuse a write that adds one', async () => {
        // Arrange
        const priceLabel = 'root.children.price._label';
        await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: { component: 'textField', _label: 'Price' }, exposes: [{ path: '_label', description: 'The label' }] });
        await nodes([{ op: 'add', path: 'root', key: 'price', value: { component: 'price-field' } }], 'home', 2);
        await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'cart', expectedRevision: 3, title: 'Cart', root: { component: 'panel', children: { price: { component: 'price-field' } } } });
        let revision = 4;
        for (const screen of ['home', 'cart']) {
            for (const language of ['de', 'fr']) {
                const written = await locale([{ op: 'set', path: priceLabel, value: `${language} label` }], revision, screen, language);
                if (written.isError) throw new Error(JSON.stringify(written.body));
                revision += 1;
            }
        }
        // The composed component changes under the stored app: its instances lose `_label`, so four overlay paths go stale
        const changed = await call(harness.client, 'ui_composed_write', { name: 'price-field', expectedRevision: 1, tree: { component: 'text', _text: 'Price' }, exposes: [] });
        const blocked = await nodes([{ op: 'set', path: 'root.children.title._text', value: 'Hello' }], 'home', revision);

        // Act
        const third = await locale([{ op: 'set', path: '$.app._title', value: 'Laden' }], revision, 'app');
        const translated = await locale([{ op: 'set', path: 'root.children.title._text', value: 'Bienvenue' }], revision + 1, 'home', 'fr');
        const cleared = await locale([{ op: 'remove', path: priceLabel }], revision + 2, 'home', 'de');
        const adding = await locale([{ op: 'set', path: 'root.children.price._hint', value: 'Hinweis' }], revision + 3, 'cart', 'de');
        const body = await appBody();

        // Assert
        const staleOf = (result: { body: Record<string, unknown> }, key: string): string[] =>
            (result.body[key] as { code: string; statePath?: string; severity?: string }[]).filter((error) => error.code === 'SUI-LOCALE-PATH').map((error) => `${error.severity ?? 'error'} ${error.statePath ?? ''}`);
        expect(changed.isError).toBe(false);
        expect(blocked.body).toMatchObject({ error: 'invalid-app' });
        expect(staleOf(blocked, 'errors').length).toBeGreaterThan(0);
        expect(third.body).toMatchObject({ screen: 'app', revision: revision + 1 });
        expect(new Set(staleOf(third, 'warnings'))).toEqual(new Set(['$.screens.home.children.price._label', '$.screens.cart.children.price._label'].map((path) => `warning ${path}`)));
        expect((third.body['warnings'] as { code: string; message: string }[]).filter((error) => error.code === 'SUI-LOCALE-PATH').map((error) => error.message.slice(0, 13))).toEqual(
            expect.arrayContaining(['Overlay "de" ', 'Overlay "fr" '])
        );
        expect(translated.body).toMatchObject({ screen: 'home', revision: revision + 2 });
        expect(staleOf(translated, 'warnings')).toContain('warning $.screens.home.children.price._label');
        expect(cleared.body).toMatchObject({ screen: 'home', revision: revision + 3 });
        expect(staleOf(cleared, 'warnings').length).toBeGreaterThan(0);
        expect(adding.body).toMatchObject({ error: 'invalid-app' });
        expect(staleOf(adding, 'errors')).toContain('error $.screens.cart.children.price._hint');
        expect(body['locales']).toEqual({ de: { _title: 'Laden' } });
        const screens = body['screens'] as Record<string, Record<string, unknown>>;
        expect(screens['home']!['locales']).toEqual({ fr: { children: { price: { _label: 'fr label' }, title: { _text: 'Bienvenue' } } } });
        expect(screens['cart']!['locales']).toEqual({ de: { children: { price: { _label: 'de label' } } }, fr: { children: { price: { _label: 'fr label' } } } });
    });

    it('should refuse a write that adds a text under a stale path whose missing part is a node, and save one that changes a stale text', async () => {
        // Arrange
        await call(harness.client, 'ui_composed_write', { name: 'box-field', tree: { component: 'panel', children: { a: { component: 'text', _text: 'A' } } }, exposes: [] });
        await nodes([{ op: 'add', path: 'root', key: 'boxed', value: { component: 'box-field' } }], 'home', 2);
        await locale([{ op: 'set', path: 'root.children.boxed.children.a._text', value: 'A de' }], 3);
        // The composed component becomes a text: its instance has no children, so the overlay's `children.boxed.children` goes stale
        const changed = await call(harness.client, 'ui_composed_write', { name: 'box-field', expectedRevision: 1, tree: { component: 'text', _text: 'Box' }, exposes: [] });

        // Act
        const adding = await locale([{ op: 'set', path: 'root.children.boxed.children.zzz._text', value: 'Neu' }], 4);
        const changing = await locale([{ op: 'set', path: 'root.children.boxed.children.a._text', value: 'A neu' }], 4);
        const body = await appBody();

        // Assert
        const codes = (result: { body: Record<string, unknown> }, key: string): string[] =>
            (result.body[key] as { code: string; statePath?: string; severity?: string }[]).map((error) => `${error.code} ${error.severity ?? 'error'} ${error.statePath ?? ''}`);
        expect(changed.isError).toBe(false);
        expect(adding.body).toMatchObject({ error: 'invalid-app' });
        expect(codes(adding, 'errors')).toEqual(['SUI-LOCALE-PATH error $.screens.home.children.boxed.children']);
        expect(changing.body).toMatchObject({ screen: 'home', revision: 5 });
        expect(codes(changing, 'warnings')).toContain('SUI-LOCALE-PATH warning $.screens.home.children.boxed.children');
        expect((body['screens'] as Record<string, Record<string, unknown>>)['home']!['locales']).toEqual({ de: { children: { boxed: { children: { a: { _text: 'A neu' } } } } } });
    });

    it('should write the app node overlay into the app locales', async () => {
        // Act
        const result = await locale([{ op: 'set', path: '$.app._title', value: 'Laden' }], 2, 'app');
        const body = await appBody();

        // Assert
        expect(result.body).toMatchObject({ screen: 'app', revision: 3 });
        expect(body['locales']).toEqual({ de: { _title: 'Laden' } });
    });

    it('should refuse a bad language, a path off the tree, a non-content path and a stale revision', async () => {
        // Act
        const language = await locale([{ op: 'set', path: 'root.children.title._text', value: 'x' }], 2, 'home', 'German');
        const offTree = await locale([{ op: 'set', path: '$.app._title', value: 'x' }]);
        const rootOnly = await locale([{ op: 'set', path: 'root', value: {} }]);
        const notContent = await locale([{ op: 'set', path: 'root.children.nope._text', value: 'x' }]);
        const stale = await locale([{ op: 'set', path: 'root.children.title._text', value: 'x' }], 1);

        // Assert
        expect(language.body).toMatchObject({ error: 'invalid-argument', argument: 'language' });
        expect(offTree.body).toMatchObject({ error: 'invalid-argument', argument: 'operations[0].path' });
        expect(rootOnly.body).toMatchObject({ error: 'invalid-operation', index: 0 });
        expect(notContent.isError).toBe(true);
        expect(stale.body).toMatchObject({ error: 'conflict' });
        expect(await appBody()).not.toHaveProperty('screens.home.locales');
    });

    it('should refuse an overlay in en in an app that names no default language', async () => {
        // Act
        const english = await locale([{ op: 'set', path: 'root.children.title._text', value: 'Welcome' }], 2, 'home', 'en');

        // Assert
        expect(english.body).toMatchObject({ error: 'invalid-app', errors: [{ code: 'SUI-LOCALE-BASE', statePath: '$.screens.home.locales.en' }] });
        expect(await appBody()).not.toHaveProperty('screens.home.locales');
    });

    it("should refuse an overlay in the app's default language and a code that is not a language code", async () => {
        // Arrange
        const configured = await call(harness.client, 'ui_app_configure', { name: 'shop', expectedRevision: 2, locale: 'de' });

        // Act
        const base = await locale([{ op: 'set', path: 'root.children.title._text', value: 'Willkommen' }], 3);
        const baseApp = await locale([{ op: 'set', path: '$.app._title', value: 'Laden' }], 3, 'app');
        const shouting = await locale([{ op: 'set', path: 'root.children.title._text', value: 'Welcome' }], 3, 'home', 'EN');
        const brazilian = await locale([{ op: 'set', path: 'root.children.title._text', value: 'Bem-vindo' }], 3, 'home', 'pt-BR');

        // Assert
        expect(configured.body).toMatchObject({ revision: 3 });
        expect(base.body).toMatchObject({ error: 'invalid-app', errors: [{ code: 'SUI-LOCALE-BASE', statePath: '$.screens.home.locales.de' }] });
        expect(baseApp.body).toMatchObject({ error: 'invalid-app', errors: [{ code: 'SUI-LOCALE-BASE', statePath: '$.locales.de' }] });
        expect(shouting.body).toMatchObject({ error: 'invalid-argument', argument: 'language' });
        expect(brazilian.body).toMatchObject({ revision: 4 });
        expect((await appBody())['screens']).toMatchObject({ home: { locales: { 'pt-BR': { children: { title: { _text: 'Bem-vindo' } } } } } });
    });
});
