import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

const CHAT = 'M4 5h16v11H9l-5 4z';

let data: TempData;
let harness: InMemoryHarness;

async function assets(operations: readonly object[]) {
    return call(harness.client, 'ui_assets_write', { operations });
}

function icon(name: string, fields: object = {}) {
    return { op: 'set', name, asset: { type: 'icon', taxonomy: 'ui.shop', outline: [CHAT], ...fields } };
}

async function assetPart(name: string) {
    return call(harness.client, 'ui_get', { kind: 'assets', name });
}

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
    const created = await call(harness.client, 'ui_app_create', { name: 'shop', title: 'Shop' });
    if (created.isError) throw new Error(JSON.stringify(created.body));
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('ui_assets_write', () => {
    it("should write the owner's assets of any type and return their names", async () => {
        // Act
        const result = await assets([
            icon('chat', { tags: ['talk'] }),
            {
                op: 'set',
                name: 'shop.badge',
                asset: { type: 'shape', taxonomy: 'illustration.shop', summary: 'A round badge', tree: { component: 'drawGroup', x: 0, y: 0, children: { body: { component: 'rect', x: -10, y: -10, width: 20, height: 20 } } }, exposes: [] }
            }
        ]);
        const chat = await assetPart('chat');

        // Assert
        expect(result.body, JSON.stringify(result.body)).toEqual({ set: ['chat', 'shop.badge'], removed: [], warnings: [] });
        expect(chat.body['value']).toEqual({ type: 'icon', taxonomy: 'ui.shop', outline: [CHAT], tags: ['talk'] });
    });

    it("should let a node name the owner's icon, which the icons org does not have, and refuse a name found nowhere", async () => {
        // Arrange
        await assets([icon('chat-bubble-own')]);

        // Act
        const placed = await call(harness.client, 'ui_nodes_write', {
            app: 'shop',
            screen: 'home',
            expectedRevision: 1,
            operations: [{ op: 'add', path: 'root', key: 'mark', value: { component: 'icon', name: 'chat-bubble-own' } }]
        });
        const unknown = await call(harness.client, 'ui_nodes_write', {
            app: 'shop',
            screen: 'home',
            expectedRevision: 2,
            operations: [{ op: 'add', path: 'root', key: 'other', value: { component: 'icon', name: 'not-an-icon-anywhere' } }]
        });
        const preview = await call(harness.client, 'ui_validate', { app: 'shop' });

        // Assert
        expect(placed.isError, JSON.stringify(placed.body)).toBe(false);
        expect(unknown.body).toMatchObject({ error: 'invalid-app' });
        expect(JSON.stringify(unknown.body)).toContain('not-an-icon-anywhere');
        expect(preview.body).toMatchObject({ valid: true });
    });

    it("should let a composed component name the owner's icon", async () => {
        // Arrange
        await assets([icon('logo-mark')]);

        // Act
        const written = await call(harness.client, 'ui_composed_write', {
            name: 'brand-header',
            tree: { component: 'panel', children: { mark: { component: 'icon', name: 'logo-mark' } } },
            exposes: []
        });

        // Assert
        expect(written.isError, JSON.stringify(written.body)).toBe(false);
    });

    it('should refuse an icon name that is not lower-case words joined by hyphens, and a taxonomy outside the roots', async () => {
        // Act
        const named = await assets([icon('brandLogo')]);
        const rooted = await assets([{ op: 'set', name: 'chat', asset: { type: 'icon', taxonomy: 'misc.shop', outline: [CHAT] } }]);

        // Assert
        expect(named.isError).toBe(true);
        expect(JSON.stringify(named.body)).toContain('lower-case');
        expect(rooted.isError).toBe(true);
        expect(JSON.stringify(rooted.body)).toContain('$.taxonomy');
    });

    it('should let a node name an icon of the icons org and a semantic core name', async () => {
        // Act
        const placed = await call(harness.client, 'ui_nodes_write', {
            app: 'shop',
            screen: 'home',
            expectedRevision: 1,
            operations: [
                { op: 'add', path: 'root', key: 'bong', value: { component: 'icon', name: 'bong' } },
                { op: 'add', path: 'root', key: 'close', value: { component: 'icon', name: 'close' } }
            ]
        });

        // Assert
        expect(placed.isError, JSON.stringify(placed.body)).toBe(false);
    });

    it('should refuse markup, url() and other attributes, and write nothing', async () => {
        // Act
        const markup = await assets([icon('bad', { outline: ['<path d="M0 0"/>'] })]);
        const link = await assets([icon('bad', { outline: ['url(#x)'] })]);
        const styled = await assets([icon('bad', { outline: [{ d: CHAT, style: 'fill:red' }] })]);
        const read = await assetPart('bad');

        // Assert
        for (const result of [markup, link, styled]) expect(result.isError).toBe(true);
        expect(JSON.stringify(markup.body)).toContain('$.outline');
        expect(read.body).toMatchObject({ error: 'not-found' });
    });

    it('should update an asset in place, remove it, and refuse an unknown one naming the nearest', async () => {
        // Arrange
        await assets([icon('chat')]);

        // Act
        const updated = await assets([icon('chat', { filled: [CHAT] })]);
        const unknown = await assets([{ op: 'remove', name: 'caht' }]);
        const removed = await assets([{ op: 'remove', name: 'chat' }]);
        const read = await assetPart('chat');

        // Assert
        expect(updated.body).toMatchObject({ set: ['chat'] });
        expect(unknown.body).toMatchObject({ error: 'invalid-operation', index: 0 });
        expect(JSON.stringify(unknown.body)).toContain('nearest: chat');
        expect(removed.body).toMatchObject({ set: [], removed: ['chat'] });
        expect(read.body).toMatchObject({ error: 'not-found' });
    });

    it('should refuse a set without an asset and a remove with one', async () => {
        // Act
        const noAsset = await assets([{ op: 'set', name: 'chat' }]);
        const removeWithAsset = await assets([{ op: 'remove', name: 'chat', asset: { type: 'icon' } }]);

        // Assert
        expect(noAsset.body).toMatchObject({ error: 'invalid-argument', argument: 'operations[0].asset' });
        expect(removeWithAsset.body).toMatchObject({ error: 'invalid-argument', argument: 'operations[0].asset' });
    });

    it("should refuse a shape named like a library component or one of the owner's components, and a component named like a shape", async () => {
        // Arrange
        const tree = { component: 'drawGroup', children: { box: { component: 'rect', width: 10, height: 10 } } };
        const shape = (name: string) => ({ op: 'set', name, asset: { type: 'shape', taxonomy: 'diagrams.basic', tree, exposes: [] } });
        const made = await call(harness.client, 'ui_composed_write', { name: 'shopCard', tree: { component: 'panel' }, exposes: [] });
        if (made.isError) throw new Error(JSON.stringify(made.body));
        const drawn = await assets([shape('shop.box')]);
        if (drawn.isError) throw new Error(JSON.stringify(drawn.body));

        // Act
        const library = await assets([shape('button')]);
        const owned = await assets([shape('shopCard')]);
        const composed = await call(harness.client, 'ui_composed_write', { name: 'shop.box', tree: { component: 'panel' }, exposes: [] });

        // Assert
        expect(library.body).toMatchObject({ error: 'invalid-operation', index: 0 });
        expect(JSON.stringify(library.body)).toContain('library component');
        expect(JSON.stringify(owned.body)).toContain("owner's components");
        expect(composed.body).toMatchObject({ error: 'invalid-name' });
    });
});

describe('ui_assets_search', () => {
    it("should find the owner's assets first and leave out an org icon of the same name", async () => {
        // Arrange
        await assets([icon('send', { outline: ['M12 19V5M5 12l7-7 7 7'] }), icon('chat', { filled: [CHAT] })]);

        // Act
        const result = await call(harness.client, 'ui_assets_search', { query: 'send', type: 'icon' });
        const own = await call(harness.client, 'ui_assets_search', { taxonomy: 'ui.shop' });

        // Assert
        const hits = result.body['hits'] as { name: string; source: string }[];
        expect(hits[0]).toMatchObject({ name: 'send', source: 'own', taxonomy: 'ui.shop' });
        expect(hits.filter((hit) => hit.name === 'send')).toHaveLength(1);
        expect(hits.slice(1).every((hit) => hit.source === 'library')).toBe(true);
        expect(own.body).toMatchObject({ total: 2, more: 0, taxonomy: { 'ui.shop': 2 } });
        expect((own.body['hits'] as { name: string }[]).map((hit) => hit.name)).toEqual(['chat', 'send']);
    });

    it("should narrow to one of the icons org's packs and to a taxonomy code, and refuse a code outside the roots", async () => {
        // Act
        const core = await call(harness.client, 'ui_assets_search', { set: 'core', limit: 100 });
        const arrows = await call(harness.client, 'ui_assets_search', { type: 'icon', taxonomy: 'ui.arrows', limit: 5 });
        const wrong = await call(harness.client, 'ui_assets_search', { taxonomy: 'Diagrams' });

        // Assert
        expect((core.body['hits'] as { name: string }[]).map((hit) => hit.name)).toEqual(expect.arrayContaining(['close', 'trash', 'x']));
        const icons = arrows.body['hits'] as { type: string; taxonomy: string; source: string }[];
        expect(icons.length).toBeGreaterThan(0);
        expect(icons.every((hit) => hit.type === 'icon' && hit.taxonomy === 'ui.arrows' && hit.source === 'library')).toBe(true);
        expect(wrong.body).toMatchObject({ error: 'invalid-argument' });
    });
});
