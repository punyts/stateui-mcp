import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';
import { installLibraryScreens } from './libraryScreens.js';

const ROOT = Object.freeze({
    component: 'panel',
    children: Object.freeze({ heading: Object.freeze({ component: 'text', textRole: 'heading', _text: 'Opening hours' }), hours: Object.freeze({ component: 'text', _text: 'Monday to Friday, 9 to 5' }) })
});
const SEARCH = Object.freeze({ summary: 'The opening hours of a shop', purposes: Object.freeze(['show opening hours', 'when the shop is open', 'business hours page']) });

let data: TempData;
let harness: InMemoryHarness;

async function patternNames(): Promise<string[]> {
    const listed = await call(harness.client, 'ui_list', { kind: 'patterns' });
    return (listed.body['items'] as { name: string }[]).map((part) => part.name);
}

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
    await installLibraryScreens(harness);
    const created = await call(harness.client, 'ui_app_create', { name: 'shop' });
    if (created.isError) throw new Error(JSON.stringify(created.body));
    const written = await call(harness.client, 'ui_nodes_write', { app: 'shop', screen: 'home', expectedRevision: 1, operations: [{ op: 'set', path: 'root', value: ROOT }] });
    if (written.isError) throw new Error(JSON.stringify(written.body));
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('ui_pattern_write', () => {
    it('should save a screen of an app as a pattern whose tree equals the screen, listed and read by the generic tools', async () => {
        // Act
        const written = await call(harness.client, 'ui_pattern_write', {
            name: 'opening-hours',
            kind: 'screen',
            ...SEARCH,
            from: { app: 'shop', screen: 'home' },
            slots: { more: { path: 'children', description: 'More about the hours' } },
            params: { title: { type: 'string', default: 'Opening hours', paths: ['children.heading._text'], description: 'The heading' } }
        });
        const read = await call(harness.client, 'ui_get', { kind: 'patterns', name: 'opening-hours' });

        // Assert
        expect(written.isError, JSON.stringify(written.body)).toBeFalsy();
        expect(written.body).toMatchObject({ name: 'opening-hours', revision: 1, created: true });
        expect(await patternNames()).toEqual(['opening-hours']);
        expect((read.body['value'] as { tree: unknown }).tree).toEqual(ROOT);
    });

    it('should refuse a kind other than screen and a copy of the app node, and write nothing', async () => {
        // Act
        const kind = await call(harness.client, 'ui_pattern_write', { name: 'plain-frame', kind: 'shell', ...SEARCH, tree: ROOT });
        const app = await call(harness.client, 'ui_pattern_write', { name: 'plain-frame', kind: 'screen', ...SEARCH, from: { app: 'shop', screen: 'app' } });

        // Assert
        expect(kind.body).toMatchObject({ error: 'invalid-argument', argument: 'kind' });
        expect(app.body).toMatchObject({ error: 'not-found', argument: 'from.screen' });
        expect(await patternNames()).toEqual([]);
    });

    it('should refuse a slot path that is not in the tree, naming the path, and write nothing', async () => {
        // Act
        const written = await call(harness.client, 'ui_pattern_write', {
            name: 'opening-hours',
            kind: 'screen',
            ...SEARCH,
            from: { app: 'shop', screen: 'home' },
            slots: { more: { path: 'children.missing.children', description: 'Nowhere' } }
        });

        // Assert
        expect(written.body['error']).toBe('invalid-pattern');
        expect(JSON.stringify(written.body['errors'])).toContain('$.slots.more.path');
        expect(JSON.stringify(written.body['errors'])).toContain('patterns/opening-hours.pattern.json');
        expect(await patternNames()).toEqual([]);
    });

    it('should refuse a screen pattern rooted at the app node and one that holds an unknown component', async () => {
        // Act
        const app = await call(harness.client, 'ui_pattern_write', { name: 'framed', kind: 'screen', ...SEARCH, tree: { component: 'app' } });
        const unknown = await call(harness.client, 'ui_pattern_write', { name: 'outlined', kind: 'screen', ...SEARCH, tree: { component: 'panel', children: { main: { component: 'outlet' } } } });

        // Assert
        expect(app.body['error']).toBe('invalid-pattern');
        expect(unknown.body['error']).toBe('invalid-pattern');
        expect(await patternNames()).toEqual([]);
    });

    it('should name the nearest screens when from names a screen the app does not have', async () => {
        // Act
        const written = await call(harness.client, 'ui_pattern_write', { name: 'opening-hours', kind: 'screen', ...SEARCH, from: { app: 'shop', screen: 'hom' } });

        // Assert
        expect(written.body).toMatchObject({ error: 'not-found', argument: 'from.screen' });
        expect(written.body['nearest']).toContain('home');
    });

    it('should keep what an update leaves out', async () => {
        // Arrange
        await call(harness.client, 'ui_pattern_write', { name: 'opening-hours', kind: 'screen', ...SEARCH, tree: ROOT });

        // Act
        const updated = await call(harness.client, 'ui_pattern_write', { name: 'opening-hours', expectedRevision: 1, summary: 'When the shop is open' });
        const read = await call(harness.client, 'ui_get', { kind: 'patterns', name: 'opening-hours' });

        // Assert
        expect(updated.body).toMatchObject({ revision: 2, created: false });
        expect(read.body['value']).toMatchObject({ kind: 'screen', summary: 'When the shop is open', tree: ROOT });
    });
});

describe('owner patterns in search and creation', () => {
    type Hit = { name: string; from?: string; components: string[] };
    async function search(need: string): Promise<Hit[]> {
        const found = await call(harness.client, 'ui_patterns_search', { need });
        if (found.isError) throw new Error(JSON.stringify(found.body));
        return found.body['results'] as Hit[];
    }

    it('should find a screen saved with ui_pattern_write by its purposes and start a new screen from it', async () => {
        // Arrange
        await call(harness.client, 'ui_pattern_write', {
            name: 'opening-hours',
            kind: 'screen',
            ...SEARCH,
            from: { app: 'shop', screen: 'home' },
            params: { title: { type: 'string', default: 'Opening hours', paths: ['children.heading._text'], description: 'The heading' } }
        });

        // Act
        const results = await search('when the shop is open');
        const screen = await call(harness.client, 'ui_screen_create', { app: 'shop', name: 'hours', expectedRevision: 2, pattern: 'opening-hours', patternParams: { title: 'Hours' } });
        const read = await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' });

        // Assert
        expect(results[0]).toMatchObject({ name: 'opening-hours' });
        expect(results[0]!.from).toBeUndefined();
        expect(results[0]!.components).toEqual(['panel', 'text']);
        expect(results.filter((hit) => hit.name !== 'opening-hours').every((hit) => hit.from === `library.component.${hit.name}@1.0.0`)).toBe(true);
        expect(screen.isError, JSON.stringify(screen.body)).toBeFalsy();
        const screens = (read.body['value'] as { screens: Record<string, { root: unknown }> }).screens;
        expect(screens['hours']!.root).toEqual({ ...ROOT, children: { ...ROOT.children, heading: { ...ROOT.children.heading, _text: 'Hours' } } });
    });

    it('should rank an owner pattern with the purposes of a library pattern beside it, the library one with its release', async () => {
        // Arrange
        const purposes = ['show key figures and a chart on one screen', 'overview of income and spending', 'finance dashboard with totals and a trend'];
        await call(harness.client, 'ui_pattern_write', { name: 'my-dashboard', kind: 'screen', summary: 'Our own figures screen', purposes, tree: ROOT });

        // Act
        const results = await search('finance dashboard with totals and a trend');

        // Assert
        const releases = new Map(results.map((hit) => [hit.name, hit.from]));
        expect(releases.get('universal.screen.dashboard')).toBe('library.component.universal.screen.dashboard@1.0.0');
        expect(releases.has('my-dashboard')).toBe(true);
        expect(releases.get('my-dashboard')).toBeUndefined();
        expect(results.slice(0, 2).map((hit) => hit.name).sort()).toEqual(['my-dashboard', 'universal.screen.dashboard']);
    });

    it('should no longer find an owner pattern deleted with ui_delete', async () => {
        // Arrange
        await call(harness.client, 'ui_pattern_write', { name: 'opening-hours', kind: 'screen', ...SEARCH, tree: ROOT });

        // Act
        const deleted = await call(harness.client, 'ui_delete', { kind: 'patterns', name: 'opening-hours', expectedRevision: 1 });
        const results = await search('when the shop is open');

        // Assert
        expect(deleted.isError, JSON.stringify(deleted.body)).toBeFalsy();
        expect(results.map((hit) => hit.name)).not.toContain('opening-hours');
    });

    it('should start an app whose home screen is an owner pattern', async () => {
        // Arrange
        await call(harness.client, 'ui_pattern_write', { name: 'opening-hours', kind: 'screen', ...SEARCH, from: { app: 'shop', screen: 'home' } });

        // Act
        const created = await call(harness.client, 'ui_app_create', { name: 'kiosk', home: { pattern: 'opening-hours' } });
        const read = await call(harness.client, 'ui_get', { kind: 'apps', name: 'kiosk' });

        // Assert
        expect(created.isError, JSON.stringify(created.body)).toBeFalsy();
        expect((read.body['value'] as { screens: Record<string, { root: unknown }> }).screens['home']!.root).toEqual(ROOT);
    });
});

describe('an own pattern of a library name', () => {
    it('should be written and found in place of the library pattern', async () => {
        // Act
        const written = await call(harness.client, 'ui_pattern_write', { name: 'universal.screen.dashboard', kind: 'screen', ...SEARCH, tree: { ...ROOT } });
        const found = await call(harness.client, 'ui_patterns_search', { need: 'when the shop is open' });

        // Assert
        expect(written.isError, JSON.stringify(written.body)).toBeFalsy();
        const hits = (found.body['results'] as { name: string; from?: string }[]).filter((hit) => hit.name === 'universal.screen.dashboard');
        expect(hits).toHaveLength(1);
        expect(hits[0]!.from).toBeUndefined();
    });
});
