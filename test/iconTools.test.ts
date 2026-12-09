import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

const CHAT = 'M4 5h16v11H9l-5 4z';

let data: TempData;
let harness: InMemoryHarness;

async function icons(operations: readonly object[]) {
    return call(harness.client, 'ui_icons_write', { operations });
}

async function iconPart(name: string) {
    return call(harness.client, 'ui_get', { kind: 'icons', name });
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

describe('ui_icons_write', () => {
    it("should write the owner's icon parts and return their names", async () => {
        // Act
        const result = await icons([
            { op: 'set', name: 'chat', outline: [CHAT], category: 'Shop', tags: ['talk'] },
            { op: 'set', name: 'prefs', outline: ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', { d: 'M12 4a8 8 0 0 0 0 16z', fill: true }] }
        ]);
        const chat = await iconPart('chat');
        const prefs = await iconPart('prefs');

        // Assert
        expect(result.body).toEqual({ set: ['chat', 'prefs'], removed: [], warnings: [] });
        expect(chat.body['value']).toEqual({ category: 'Shop', tags: ['talk'], outline: [CHAT] });
        expect(prefs.body['value']).toEqual({ outline: ['M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', { d: 'M12 4a8 8 0 0 0 0 16z', fill: true }] });
    });

    it("should let a node name the owner's icon, which the icons org does not have, and refuse a name found nowhere", async () => {
        // Arrange
        await icons([{ op: 'set', name: 'chat-bubble-own', outline: [CHAT] }]);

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
        await icons([{ op: 'set', name: 'logo-mark', outline: [CHAT] }]);

        // Act
        const written = await call(harness.client, 'ui_composed_write', {
            name: 'brand-header',
            tree: { component: 'panel', children: { mark: { component: 'icon', name: 'logo-mark' } } },
            exposes: []
        });

        // Assert
        expect(written.isError, JSON.stringify(written.body)).toBe(false);
    });

    it('should refuse an icon name that is not lower-case words joined by hyphens', async () => {
        // Act
        const result = await icons([{ op: 'set', name: 'brandLogo', outline: [CHAT] }]);

        // Assert
        expect(result.isError).toBe(true);
        expect(JSON.stringify(result.body)).toContain('lower-case');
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
        const markup = await icons([{ op: 'set', name: 'bad', outline: ['<path d="M0 0"/>'] }]);
        const link = await icons([{ op: 'set', name: 'bad', outline: ['url(#x)'] }]);
        const styled = await icons([{ op: 'set', name: 'bad', outline: [{ d: CHAT, style: 'fill:red' }] }]);
        const read = await iconPart('bad');

        // Assert
        for (const result of [markup, link, styled]) expect(result.isError).toBe(true);
        expect(JSON.stringify(markup.body)).toContain('$.outline');
        expect(read.body).toMatchObject({ error: 'not-found' });
    });

    it('should update an icon in place, remove it, and refuse an unknown one naming the nearest', async () => {
        // Arrange
        await icons([{ op: 'set', name: 'chat', outline: [CHAT] }]);

        // Act
        const updated = await icons([{ op: 'set', name: 'chat', outline: [CHAT], filled: [CHAT] }]);
        const unknown = await icons([{ op: 'remove', name: 'caht' }]);
        const removed = await icons([{ op: 'remove', name: 'chat' }]);
        const read = await iconPart('chat');

        // Assert
        expect(updated.body).toMatchObject({ set: ['chat'] });
        expect(unknown.body).toMatchObject({ error: 'invalid-operation', index: 0 });
        expect(JSON.stringify(unknown.body)).toContain('nearest: chat');
        expect(removed.body).toMatchObject({ set: [], removed: ['chat'] });
        expect(read.body).toMatchObject({ error: 'not-found' });
    });

    it('should refuse a set without outline and a remove with paths', async () => {
        // Act
        const noOutline = await icons([{ op: 'set', name: 'chat' }]);
        const removeWithPaths = await icons([{ op: 'remove', name: 'chat', outline: [CHAT] }]);

        // Assert
        expect(noOutline.body).toMatchObject({ error: 'invalid-argument', argument: 'operations[0].outline' });
        expect(removeWithPaths.body).toMatchObject({ error: 'invalid-argument', argument: 'operations[0].outline' });
    });
});

describe('ui_icons_list', () => {
    it("should list the owner's icons first, with source owner, and leave out an org icon they shadow", async () => {
        // Arrange
        await icons([
            { op: 'set', name: 'send', outline: ['M12 19V5M5 12l7-7 7 7'], category: 'Shop' },
            { op: 'set', name: 'chat', outline: [CHAT], filled: [CHAT], category: 'Shop' }
        ]);

        // Act
        const result = await call(harness.client, 'ui_icons_list', { query: 'send' });
        const own = await call(harness.client, 'ui_icons_list', { category: 'shop' });

        // Assert
        const listed = result.body['icons'] as { name: string; source: string; category: string }[];
        expect(listed[0]).toMatchObject({ name: 'send', source: 'owner', category: 'Shop' });
        expect(listed.filter((icon) => icon.name === 'send')).toHaveLength(1);
        expect(listed.slice(1).every((icon) => icon.source === 'org')).toBe(true);
        expect(own.body).toMatchObject({ total: 2, more: 0 });
        expect(own.body['icons']).toEqual([
            { name: 'chat', category: 'Shop', tags: [], hasFilled: true, source: 'owner' },
            { name: 'send', category: 'Shop', tags: [], hasFilled: false, source: 'owner' }
        ]);
    });

    it("should list the icons org's packs when asked for nothing, and one pack's icons when asked for it", async () => {
        // Act
        const all = await call(harness.client, 'ui_icons_list', {});
        const core = await call(harness.client, 'ui_icons_list', { pack: 'core', limit: 100 });

        // Assert
        const packs = all.body['packs'] as Record<string, number>;
        expect(Object.keys(packs)).toEqual(expect.arrayContaining(['core', 'tabler.system']));
        expect(core.body['total']).toBe(packs['core']);
        expect((core.body['icons'] as { name: string }[]).map((icon) => icon.name)).toEqual(expect.arrayContaining(['close', 'trash', 'x']));
    });
});
