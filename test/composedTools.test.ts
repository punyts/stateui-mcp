import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { UiPartBodies } from '@punyts/statenet/stateui';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

function deepFreeze<T>(value: T): T {
    if (typeof value === 'object' && value !== null) {
        for (const child of Object.values(value)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

/** A price field: a text field whose label a user of the component may change */
const PRICE_FIELD = deepFreeze({ component: 'textField', _label: 'Price' });
const EXPOSES = deepFreeze([{ path: '_label', description: 'The label above the price' }]);
const SEARCH = deepFreeze({
    summary: 'A field for a price with its label',
    category: 'forms',
    purposes: ['enter a product price', 'edit the cost of an item', 'type an amount of money']
});

/** A shop whose home screen uses the price field with its own label */
const SHOP = deepFreeze({
    start: 'home',
    app: { component: 'app' },
    screens: { home: { root: { component: 'price-field', _label: 'Unit price' } } }
}) as unknown as UiPartBodies['apps'];

let data: TempData;
let harness: InMemoryHarness;

async function stored(name: string): Promise<Record<string, unknown>> {
    return (await call(harness.client, 'ui_get', { kind: 'components', name })).body;
}

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('ui_composed_write', () => {
    it('should create a searchable component with its search fields stored beside the tree, not in the assembled tree', async () => {
        // Act
        const result = await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD, exposes: EXPOSES, ...SEARCH });
        await harness.services.useCases.writePart!.execute({ kind: 'apps', name: 'shop', body: SHOP });
        const assembled = await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop', resolved: true });

        // Assert
        expect(result.body).toMatchObject({ name: 'price-field', revision: 1, created: true, searchable: true, appWarnings: [] });
        expect((await stored('price-field'))['value']).toEqual({ tree: PRICE_FIELD, exposes: EXPOSES, ...SEARCH });
        const composed = (assembled.body['value'] as { composed: Record<string, Record<string, unknown>> }).composed['price-field'];
        expect(composed?.['component']).toBe('textField');
        expect(composed).not.toHaveProperty('summary');
        expect(composed).not.toHaveProperty('category');
        expect(composed).not.toHaveProperty('purposes');
    });

    it('should accept a component without search fields and say it is found by name only', async () => {
        // Act
        const result = await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD });

        // Assert
        expect(result.isError).toBe(false);
        expect(result.body).toMatchObject({ searchable: false, note: expect.stringContaining('found by name only') });
    });

    it('should keep the search fields an update leaves out, and remove purposes given as []', async () => {
        // Arrange
        await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD, exposes: EXPOSES, ...SEARCH });

        // Act
        const kept = await call(harness.client, 'ui_composed_write', { name: 'price-field', expectedRevision: 1, tree: { ...PRICE_FIELD, _label: 'Cost' } });
        const afterKept = await stored('price-field');
        const removed = await call(harness.client, 'ui_composed_write', { name: 'price-field', expectedRevision: 2, purposes: [] });
        const afterRemoved = await stored('price-field');

        // Assert
        expect(kept.body).toMatchObject({ revision: 2, searchable: true });
        expect(afterKept['value']).toEqual({ tree: { ...PRICE_FIELD, _label: 'Cost' }, exposes: EXPOSES, ...SEARCH });
        expect(removed.body).toMatchObject({ revision: 3, searchable: false });
        expect(afterRemoved['value']).toEqual({ tree: { ...PRICE_FIELD, _label: 'Cost' }, exposes: EXPOSES, summary: SEARCH.summary, category: SEARCH.category });
    });

    it("should keep a shape's anchors in its tree, on a drawGroup, and refuse anchors that are not named points", async () => {
        // Arrange
        const anchors = { n: [0, -30], e: [60, 0], s: [0, 30], w: [-60, 0] };
        const shape = { component: 'drawGroup', anchors, children: { outline: { component: 'rect', x: -60, y: -30, width: 120, height: 60 } } };

        // Act
        const created = await call(harness.client, 'ui_composed_write', { name: 'box', tree: shape });
        const afterCreate = await stored('box');
        const refused = await call(harness.client, 'ui_composed_write', { name: 'crate', tree: { ...shape, anchors: { 'bad name': [0, 0] } } });

        // Assert
        expect(created.isError).toBe(false);
        expect(afterCreate['value']).toEqual({ tree: shape, exposes: [] });
        expect(refused.isError).toBe(true);
        expect((await call(harness.client, 'ui_get', { kind: 'components', name: 'crate' })).isError).toBe(true);
    });

    it("should store a figure's rig and a prop's sockets beside the tree, keep them when left out and remove them given empty", async () => {
        // Arrange
        const prop = { component: 'group3d', children: { seat: { component: 'mesh', geometry: { kind: 'box', width: 0.5, height: 0.45, depth: 0.5 } } } };
        const sockets = { seat: { at: [0, 0.45, 0], facing: [0, 0, 1] }, back: { at: [0, 0.9, -0.2] } };

        // Act
        await call(harness.client, 'ui_composed_write', { name: 'chair', tree: prop, rig: 'biped', sockets });
        const afterCreate = await stored('chair');
        await call(harness.client, 'ui_composed_write', { name: 'chair', expectedRevision: 1, tree: { ...prop, scale: [2, 2, 2] } });
        const afterKept = await stored('chair');
        await call(harness.client, 'ui_composed_write', { name: 'chair', expectedRevision: 2, rig: '', sockets: {} });
        const afterRemoved = await stored('chair');

        // Assert
        expect(afterCreate['value']).toEqual({ tree: prop, exposes: [], rig: 'biped', sockets });
        expect(afterKept['value']).toMatchObject({ rig: 'biped', sockets });
        expect(afterRemoved['value']).not.toHaveProperty('rig');
        expect(afterRemoved['value']).not.toHaveProperty('sockets');
    });

    it('should refuse a rig that is not a family and sockets that are not named points, writing nothing', async () => {
        // Act
        const results = [
            await call(harness.client, 'ui_composed_write', { name: 'chair', tree: PRICE_FIELD, rig: 'octopus' }),
            ...(await Promise.all([{ seat: { at: [0, 1] } }, { '1seat': { at: [0, 0, 0] } }, { seat: { at: [0, 0, 0], facing: [0, 0, 0] } }].map((sockets) => call(harness.client, 'ui_composed_write', { name: 'chair', tree: PRICE_FIELD, sockets }))))
        ];

        // Assert
        expect(results.map((result) => result.body['argument'])).toEqual(['rig', 'sockets', 'sockets', 'sockets']);
        expect((await call(harness.client, 'ui_get', { kind: 'components', name: 'chair' })).isError).toBe(true);
    });

    it('should refuse each search field that breaks its rule, naming the field, and write nothing', async () => {
        // Act
        const cases = [
            { summary: 'Two\nlines' },
            { summary: 'x'.repeat(121) },
            { category: 'widgets' },
            { purposes: ['too few', 'phrases'] },
            { purposes: ['enter a product price', 'y'.repeat(61), 'type an amount of money'] },
            { purposes: ['enter a product price', 'two\nlines', 'type an amount of money'] }
        ];
        const results = [];
        for (const fields of cases) results.push(await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD, ...fields }));

        // Assert
        expect(results.map((result) => result.body['argument'])).toEqual(['summary', 'summary', 'category', 'purposes', 'purposes', 'purposes']);
        expect(results.every((result) => result.body['error'] === 'invalid-argument')).toBe(true);
        expect(results[2]?.body['allowed']).toContain('forms');
        expect((await stored('price-field'))['error']).toBe('not-found');
    });

    it('should accept repeated purpose phrases, which only the library forbids', async () => {
        // Act
        const result = await call(harness.client, 'ui_composed_write', {
            name: 'price-field',
            tree: PRICE_FIELD,
            ...SEARCH,
            purposes: ['enter a price', 'Enter a price', 'type an amount of money']
        });

        // Assert
        expect(result.body).toMatchObject({ searchable: true });
    });

    it('should refuse a component that contains itself', async () => {
        // Act
        const result = await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: { component: 'form', children: { inner: { component: 'price-field' } } } });

        // Assert
        expect(result.body['error']).toBe('invalid-component');
        expect((result.body['errors'] as { code: string }[]).map((error) => error.code)).toContain('SUI-NODE-CYCLE');
    });

    it('should refuse a name the library has, naming it', async () => {
        // Act
        const result = await call(harness.client, 'ui_composed_write', { name: 'button', tree: { component: 'textField', _label: 'Not a button' } });

        // Assert
        expect(result.body).toMatchObject({ error: 'invalid-name', argument: 'name', message: expect.stringContaining('"button" is a library component') });
    });

    it('should warn on an app the write breaks, naming it, and still write', async () => {
        // Arrange
        await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD, exposes: EXPOSES });
        const app = await harness.services.useCases.writePart!.execute({ kind: 'apps', name: 'shop', body: SHOP });
        if (app.kind !== 'written') throw new Error(JSON.stringify(app));

        // Act
        const result = await call(harness.client, 'ui_composed_write', { name: 'price-field', expectedRevision: 1, tree: { component: 'text', _text: 'Price' }, exposes: [] });

        // Assert
        expect(result.isError).toBe(false);
        expect(result.body['revision']).toBe(2);
        expect((result.body['appWarnings'] as { app: string }[]).map((warning) => warning.app)).toEqual(['shop']);
    });

    it('should refuse a create without a tree, a duplicate, a stale revision and a missing component', async () => {
        // Arrange
        await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD });

        // Act
        const noTree = await call(harness.client, 'ui_composed_write', { name: 'tag-field' });
        const duplicate = await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD });
        const stale = await call(harness.client, 'ui_composed_write', { name: 'price-field', expectedRevision: 2, ...SEARCH });
        const missing = await call(harness.client, 'ui_composed_write', { name: 'price-feild', expectedRevision: 1, ...SEARCH });

        // Assert
        expect(noTree.body).toMatchObject({ error: 'invalid-argument', argument: 'tree' });
        expect(duplicate.body['error']).toBe('duplicate-name');
        expect(stale.body).toMatchObject({ error: 'conflict', currentRevision: 1 });
        expect(missing.body).toMatchObject({ error: 'not-found', nearest: ['price-field'] });
    });

    it('should let only its own app use a component scoped to an app, and refuse the scope while another app uses it or the app is missing', async () => {
        // Arrange
        const writeApp = (name: string, body: UiPartBodies['apps']) => harness.services.useCases.writePart!.execute({ kind: 'apps', name, body });
        await call(harness.client, 'ui_composed_write', { name: 'price-field', tree: PRICE_FIELD });
        await writeApp('shop', SHOP);
        await writeApp('till', SHOP);

        // Act
        const used = await call(harness.client, 'ui_composed_write', { name: 'price-field', expectedRevision: 1, app: 'shop' });
        const noApp = await call(harness.client, 'ui_composed_write', { name: 'tag-field', tree: PRICE_FIELD, app: 'kiosk' });
        const scoped = await call(harness.client, 'ui_composed_write', { name: 'tag-field', tree: PRICE_FIELD, app: 'shop' });
        const uses = (component: string) => ({ ...SHOP, screens: { home: { root: { component } } } }) as unknown as UiPartBodies['apps'];
        const own = await harness.services.useCases.writePart!.execute({ kind: 'apps', name: 'shop', body: uses('tag-field'), expectedRevision: 1 });
        const other = await writeApp('kiosk', uses('tag-field'));

        // Assert
        expect(used.body['error']).toBe('invalid-component');
        expect(JSON.stringify(used.body)).toContain('till');
        expect(JSON.stringify(noApp.body)).toContain('no app');
        expect(scoped.isError).toBe(false);
        expect((await stored('tag-field'))['value']).toMatchObject({ app: 'shop' });
        expect(own.kind).toBe('written');
        expect(other.kind).not.toBe('written');
    });
});

describe('owner components in ui_components_search', () => {
    type Hit = { name: string; source: string; tier: string; matched: string[] };
    async function search(args: Record<string, unknown>): Promise<Hit[]> {
        const found = await call(harness.client, 'ui_components_search', args);
        if (found.isError) throw new Error(JSON.stringify(found.body));
        return found.body['results'] as Hit[];
    }
    const LOYALTY = deepFreeze({
        summary: 'A loyalty card with the points a customer holds',
        category: 'content',
        purposes: ['show a loyalty card', 'points a customer has collected', 'membership card of a shop']
    });

    it('should find an owner component by a need its purposes meet, with source owner, and mark library hits library', async () => {
        // Arrange
        const written = await call(harness.client, 'ui_composed_write', { name: 'loyalty-card', tree: { component: 'card', _title: 'Points' }, ...LOYALTY });

        // Act
        const results = await search({ need: 'loyalty card' });

        // Assert
        expect(written.body['searchable']).toBe(true);
        expect(results[0]).toMatchObject({ name: 'loyalty-card', source: 'owner', tier: 'composed' });
        expect(results.slice(1).every((hit) => hit.source === 'library')).toBe(true);
    });

    it('should find an owner component without search fields by its name only, not by a need', async () => {
        // Arrange
        const written = await call(harness.client, 'ui_composed_write', { name: 'loyalty-card', tree: { component: 'card', _title: 'Points' } });

        // Act
        const byNeed = await search({ need: 'show the points a customer has collected' });
        const byName = await search({ need: 'loyalty card' });

        // Assert
        expect(written.body['searchable']).toBe(false);
        expect(byNeed.map((hit) => hit.name)).not.toContain('loyalty-card');
        expect(byName.find((hit) => hit.name === 'loyalty-card')).toMatchObject({ source: 'owner' });
    });

    it('should rank both when an owner component repeats a purpose phrase of a library component', async () => {
        // Arrange
        const [library] = await search({ need: 'pick a date range', limit: 1 });
        const phrase = library!.matched[0]!;
        await call(harness.client, 'ui_composed_write', {
            name: 'stay-dates',
            tree: { component: 'dateRangeField', _label: 'Stay' },
            summary: 'The dates of a stay',
            category: 'forms',
            purposes: [phrase, 'dates of a hotel stay', 'check-in and check-out dates']
        });

        // Act
        const results = await search({ need: phrase });

        // Assert
        const sources = new Map(results.map((hit) => [hit.name, hit.source]));
        expect(sources.get(library!.name)).toBe('library');
        expect(sources.get('stay-dates')).toBe('owner');
    });

    it('should keep an owner component with no category out of a category search', async () => {
        // Arrange
        await call(harness.client, 'ui_composed_write', { name: 'loyalty-card', tree: { component: 'card', _title: 'Points' } });

        // Act
        const results = await search({ need: 'loyalty card', category: 'content' });

        // Assert
        expect(results.map((hit) => hit.name)).not.toContain('loyalty-card');
    });
});
