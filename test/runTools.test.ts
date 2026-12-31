import { Readable } from 'node:stream';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PartKind, PreviewBrowser, UiPartBodies } from '@punyts/statenet/stateui';
import { call, inMemoryHarness, noClient, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

function deepFreeze<T>(value: T): T {
    if (typeof value === 'object' && value !== null) {
        for (const child of Object.values(value)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

const RUN_TIME_TOOLS = Object.freeze([
    'ui_state_get',
    'ui_state_set',
    'ui_state_reset',
    'ui_preview',
    'ui_screenshot',
    'ui_interact',
    'ui_command',
    'ui_events_read',
    'ui_call_answer',
    'ui_effect_answer',
    'ui_logic_trace'
]);

const PRODUCT = deepFreeze({ fields: { name: { type: 'string', required: true } } }) as unknown as UiPartBodies['models'];
const CATALOG = deepFreeze({ model: 'product', records: { p1: { name: 'Lamp' } } }) as unknown as UiPartBodies['data'];

/** A shop with a search field on its home screen, a shared catalog and two screens */
const SHOP = deepFreeze({
    uses: { data: { products: { dataset: 'catalog' } } },
    start: 'home',
    app: { component: 'app' },
    screens: {
        home: { root: { component: 'panel', children: { search: { component: 'textField', _label: 'Search' }, welcome: { component: 'text', _text: 'Welcome home' } } } },
        about: { root: { component: 'text', _text: 'About the shop' } }
    }
}) as unknown as UiPartBodies['apps'];

const SEARCH = '$.screens.home.children.search.value';

let data: TempData;
let harness: InMemoryHarness;
let open: ReturnType<typeof vi.fn<PreviewBrowser['open']>>;

async function write<K extends PartKind>(kind: K, name: string, body: UiPartBodies[K]): Promise<void> {
    const result = await harness.services.useCases.writePart!.execute({ kind, name, body });
    if (result.kind !== 'written') throw new Error(`${kind} ${name}: ${JSON.stringify(result)}`);
}

async function partRevision(): Promise<unknown> {
    return (await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' })).body['revision'];
}

beforeEach(async () => {
    data = await tempData();
    open = vi.fn<PreviewBrowser['open']>(async () => ({ rendered: true }));
    const browser: PreviewBrowser = { ...noClient, open };
    harness = await inMemoryHarness(data.dir, browser);
    await write('models', 'product', PRODUCT);
    await write('data', 'catalog', CATALOG);
    await write('apps', 'shop', SHOP);
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('the run-time tools', () => {
    it('should start every description with "Run time:"', async () => {
        // Act
        const { tools } = await harness.client.listTools();
        const described = new Map(tools.map((tool) => [tool.name, tool.description ?? '']));

        // Assert
        for (const name of RUN_TIME_TOOLS) expect(described.get(name), name).toMatch(/^Run time: /);
    });

    it('should need an app, take no persona and name the nearest apps', async () => {
        // Act
        const neither = await call(harness.client, 'ui_state_get', {});
        const byId = await call(harness.client, 'ui_state_get', { appId: '00000000-0000-4000-8000-0000000000aa' });
        const persona = await call(harness.client, 'ui_events_read', { app: 'shop', persona: 'default' });
        const missing = await call(harness.client, 'ui_events_read', { app: 'shp' });
        const events = await call(harness.client, 'ui_events_read', { app: 'shop' });

        // Assert
        expect(neither.body).toMatchObject({ error: 'invalid-argument' });
        expect(byId.body).toMatchObject({ error: 'invalid-argument' });
        expect(persona.body).toMatchObject({ error: 'invalid-argument' });
        expect(missing.body).toMatchObject({ error: 'not-found', nearest: ['shop'] });
        expect(events.body).toEqual({ app: 'shop', events: [], cursor: 0 });
    });
});

describe('ui_state_set, ui_state_get and ui_state_reset on an instance', () => {
    it('should set a value in the instance and leave the part revision as it is', async () => {
        // Act
        const set = await call(harness.client, 'ui_state_set', { app: 'shop', path: SEARCH, value: 'lamp' });
        const read = await call(harness.client, 'ui_state_get', { app: 'shop', path: SEARCH });

        // Assert
        expect(set.body).toEqual({ app: 'shop', revision: 1, path: SEARCH });
        expect(read.body).toMatchObject({ app: 'shop', revision: 1, source: 'instance', path: SEARCH, value: 'lamp' });
        expect(await partRevision()).toBe(1);
    });

    it('should wait for a value to change, or to equal the value asked for, and say when the time ran out', async () => {
        // Arrange
        await call(harness.client, 'ui_state_set', { app: 'shop', path: SEARCH, value: 'la' });
        const changing = call(harness.client, 'ui_state_get', { app: 'shop', path: SEARCH, waitMs: 5000 });
        const reaching = call(harness.client, 'ui_state_get', { app: 'shop', path: SEARCH, waitMs: 5000, is: 'lamp' });
        await new Promise((resolve) => setTimeout(resolve, 50));

        // Act
        await call(harness.client, 'ui_state_set', { app: 'shop', path: SEARCH, value: 'lam' });
        const changed = await changing;
        await call(harness.client, 'ui_state_set', { app: 'shop', path: SEARCH, value: 'lamp' });
        const reached = await reaching;
        const timedOut = await call(harness.client, 'ui_state_get', { app: 'shop', path: SEARCH, waitMs: 30, is: 'desk' });
        const noPath = await call(harness.client, 'ui_state_get', { app: 'shop', waitMs: 30 });

        // Assert
        expect(changed.body).toMatchObject({ value: 'lam', waited: true });
        expect(reached.body).toMatchObject({ value: 'lamp', waited: true });
        expect(timedOut.body).toMatchObject({ value: 'lamp', waited: false });
        expect(noPath.isError).toBe(true);
    });

    it('should read a node property the instance has not changed from the definition, and name the closest node and what it holds for one that is nowhere', async () => {
        // Arrange
        const welcome = '$.screens.home.children.welcome';
        await call(harness.client, 'ui_state_set', { app: 'shop', path: SEARCH, value: 'lamp' });

        // Act
        const defined = await call(harness.client, 'ui_state_get', { app: 'shop', path: `${welcome}._text` });
        const node = await call(harness.client, 'ui_state_get', { app: 'shop', path: 'screens.about' });
        const changed = await call(harness.client, 'ui_state_get', { app: 'shop', path: SEARCH });
        const missing = await call(harness.client, 'ui_state_get', { app: 'shop', path: `${welcome}.tone` });
        const noScreen = await call(harness.client, 'ui_state_get', { app: 'shop', path: '$.screens.nowhere.children' });
        const whole = await call(harness.client, 'ui_state_get', { app: 'shop' });

        // Assert
        expect(defined.body).toMatchObject({ app: 'shop', source: 'definition', path: `${welcome}._text`, value: 'Welcome home' });
        expect(node.body).toMatchObject({ source: 'definition', value: { component: 'text', _text: 'About the shop' } });
        expect(changed.body).toMatchObject({ source: 'instance', value: 'lamp' });
        expect(missing.body).toMatchObject({ error: 'unknown-path', path: `${welcome}.tone`, closest: welcome });
        expect(noScreen.body).toMatchObject({ error: 'unknown-path', closest: '$.screens' });
        expect(noScreen.body['holds']).toEqual(expect.arrayContaining(['home']));
        expect(noScreen.body['message']).toContain('which holds ');
        expect(whole.body['source']).toBe('instance');
        expect(JSON.stringify(whole.body['state'])).not.toContain('Welcome home');
    });

    it('should refuse a definition path, and write a shared dataset to the copy of the test run until a reset', async () => {
        // Act
        const theme = await call(harness.client, 'ui_state_set', { app: 'shop', path: '$.theme', value: {} });
        const shared = await call(harness.client, 'ui_state_set', { app: 'shop', path: '$.data.products.p1.name', value: 'Desk' });
        const copy = await call(harness.client, 'ui_state_get', { app: 'shop', path: '$.data.products.p1.name' });
        const dataset = await call(harness.client, 'ui_data_query', { dataset: 'catalog' });
        await call(harness.client, 'ui_state_reset', { app: 'shop' });
        const reset = await call(harness.client, 'ui_state_get', { app: 'shop', path: '$.data.products.p1.name' });

        // Assert
        expect(theme.body).toMatchObject({ error: 'definition-path', app: 'shop' });
        expect(shared.body).toEqual({ app: 'shop', revision: 1, path: '$.data.products.p1.name' });
        expect(copy.body['value']).toBe('Desk');
        expect(dataset.body['records']).toEqual([{ key: 'p1', record: { name: 'Lamp' } }]);
        expect(reset.body['value']).toBe('Lamp');
    });

    it("should drop a rule's write to a content property at a removal, so the definition shows, and refuse setting content", async () => {
        // Arrange: a rule writes the welcome text when the search changes
        const welcome = '$.screens.home.children.welcome._text';
        const logic = await call(harness.client, 'ui_logic_write', {
            app: 'shop',
            expectedRevision: 1,
            operations: [{ op: 'set', unit: 'rules.echo', value: { when: { path: SEARCH }, do: [{ command: 'set', target: welcome, value: 'Searched' }] } }]
        });
        await call(harness.client, 'ui_state_set', { app: 'shop', path: SEARCH, value: 'lamp' });
        const written = await call(harness.client, 'ui_state_get', { app: 'shop', path: welcome });

        // Act
        const set = await call(harness.client, 'ui_state_set', { app: 'shop', path: welcome, value: 'Hello' });
        const removed = await call(harness.client, 'ui_state_set', { app: 'shop', path: welcome, remove: true });
        const read = await call(harness.client, 'ui_state_get', { app: 'shop', path: welcome });
        const again = await call(harness.client, 'ui_state_set', { app: 'shop', path: welcome, remove: true });

        // Assert
        expect(logic.isError).toBeFalsy();
        expect(written.body).toMatchObject({ source: 'instance', value: 'Searched' });
        expect(set.body).toMatchObject({ error: 'definition-path' });
        expect(removed.body).toEqual({ app: 'shop', revision: 2, path: welcome });
        expect(read.body).toMatchObject({ source: 'definition', value: 'Welcome home' });
        expect(again.body).toEqual({ app: 'shop', revision: 2, path: welcome });
    });

    it('should reset the instance to the definition', async () => {
        // Arrange
        await call(harness.client, 'ui_state_set', { app: 'shop', path: SEARCH, value: 'lamp' });

        // Act
        const stale = await call(harness.client, 'ui_state_reset', { app: 'shop', expectedRevision: 2 });
        const reset = await call(harness.client, 'ui_state_reset', { app: 'shop', expectedRevision: 1 });
        const read = await call(harness.client, 'ui_state_get', { app: 'shop' });

        // Assert
        expect(stale.body).toMatchObject({ error: 'conflict', currentRevision: 1 });
        expect(reset.body).toEqual({ app: 'shop', revision: 1 });
        expect(JSON.stringify(read.body['state'])).not.toContain('lamp');
        expect(await partRevision()).toBe(1);
    });
});

describe('a text upload on an instance', () => {
    it('should import an uploaded CSV as state that ui_state_get reads', async () => {
        // Arrange
        const appId = (await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' })).body['id'] as string;
        const edge = harness.services.mediaEdge;
        const place = await edge.place([...edge.addressOf(appId).split('/'), 'data', 'prices']);
        if (place === undefined) throw new Error('no place');

        // Act
        const uploaded = await edge.upload(place, 'prices.csv', Readable.from([Buffer.from('item,price\nlamp,30\n')]));
        const read = await call(harness.client, 'ui_state_get', { app: 'shop', path: '$.data.prices' });

        // Assert
        expect(uploaded).toMatchObject({ kind: 'uploaded', path: '$.data.prices' });
        expect(JSON.stringify(read.body)).toContain('"records":{"r1":{"item":"lamp","price":"30"}}');
    });
});

describe('ui_preview and ui_command on an instance', () => {
    it('should open the part id at a screen, and refuse an unknown screen with the screen names', async () => {
        // Arrange
        const appId = (await call(harness.client, 'ui_get', { kind: 'apps', name: 'shop' })).body['id'];

        // Act
        const shown = await call(harness.client, 'ui_preview', { app: 'shop', screen: 'about', params: { from: 'test' } });
        const unknown = await call(harness.client, 'ui_preview', { app: 'shop', screen: 'abuot' });
        const loose = await call(harness.client, 'ui_preview', { app: 'shop', params: {} });

        // Assert
        expect(shown.body).toMatchObject({ app: 'shop', revision: 1, rendered: true, url: `http://127.0.0.1:4100/apps/${appId}` });
        expect(open).toHaveBeenCalledWith(appId, expect.any(Number), { screen: 'about', params: { from: 'test' } });
        expect(unknown.body).toMatchObject({ error: 'invalid-argument', argument: 'screen', screens: ['home', 'about'] });
        expect(loose.body).toMatchObject({ error: 'invalid-argument', argument: 'params' });
    });

    it('should check a navigate against the screens the instance runs', async () => {
        // Act
        const navigate = await call(harness.client, 'ui_command', { app: 'shop', target: 'about', command: 'navigate' });
        const unknown = await call(harness.client, 'ui_command', { app: 'shop', target: 'contact', command: 'navigate' });

        // Assert
        expect(navigate.body).toMatchObject({ app: 'shop', revision: 1, previewAttached: false, command: { command: 'navigate', target: 'about' } });
        expect(unknown.body).toMatchObject({ error: 'unknown-screen', app: 'shop', screens: ['home', 'about'] });
    });

    it('should answer that no logic runs for an instance without logic', async () => {
        // Act
        const trace = await call(harness.client, 'ui_logic_trace', { app: 'shop' });

        // Assert
        expect(trace.body).toMatchObject({ error: 'no-logic', app: 'shop' });
    });
});
