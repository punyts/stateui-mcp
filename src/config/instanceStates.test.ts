import { AppAuthorities, appNamespace, AuthorityInstanceStates, createStatenetParts, createStateUiAdapters, FileUiInstanceRepository, IndexedUiPartRepository, InstanceNamespaceStorage, KeyedLock, NamespaceUiInstanceRepository, PartFolders, SetPartState, testPersonOf, WritePart } from '@punyts/statenet/stateui';
import type { InstanceStart, JsonObject, StatenetParts, UiPart, UiPartBodies } from '@punyts/statenet/stateui';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { JsonValue as SyncValue } from '@punyts/state-sync';
import { createMemoryEpochStorage, FencedError } from '@punyts/state-sync/authority';
import type { StoredNamespace } from '@punyts/state-sync/authority';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadStateUiLibrary } from '../infrastructure/componentLibrary.js';

function deepFreeze<T>(value: T): T {
    if (typeof value === 'object' && value !== null) {
        for (const child of Object.values(value)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

const OWNER = '00000000-0000-4000-8000-0000000000aa';
/** The owner's test runs, whose instance the tools use */
const TESTER = testPersonOf(OWNER);
const { validator, library } = createStateUiAdapters(loadStateUiLibrary());
const QUIET = Object.freeze({ info: (): void => undefined });

const PARTS = deepFreeze([
    ['models', 'product', { fields: { name: { type: 'string', required: true }, price: { type: 'number', default: 0 } } }],
    ['models', 'bag-line', { fields: { product: { type: 'string', required: true }, qty: { type: 'integer', required: true }, line: { type: 'number' } } }],
    ['models', 'cart-totals', { fields: { net: { type: 'number', default: 0 }, gross: { type: 'number', default: 0 }, currency: { type: 'string', default: 'USD' } } }],
    ['data', 'catalog', { model: 'product', records: { p1: { name: 'Lamp', price: 30 }, p2: { name: 'Chair', price: 90 } } }],
    [
        'logic',
        'cart',
        {
            needs: { bag: { model: 'bag-line' }, totals: { model: 'cart-totals' } },
            params: { taxRate: { type: 'number', default: 0 }, currency: { type: 'string', default: 'USD' } },
            rules: {
                totals: {
                    when: { path: '$.data.bag' },
                    onLoad: true,
                    do: [
                        { command: 'set', target: '$.data.totals.net', value: "{{ sum($.data.bag, 'line') }}" },
                        { command: 'set', target: '$.data.totals.gross', value: "{{ round(sum($.data.bag, 'line') * (1 + $params.taxRate) * 100) / 100 }}" },
                        { command: 'set', target: '$.data.totals.currency', value: '$params.currency' }
                    ]
                }
            }
        }
    ]
] as const);

function store(taxRate: number): UiPartBodies['apps'] {
    return deepFreeze({
        uses: {
            data: { products: { dataset: 'catalog' }, bag: { model: 'bag-line', scope: 'person' }, totals: { model: 'cart-totals', scope: 'person' } },
            logic: { cart: { params: { taxRate, currency: 'EUR' } } }
        },
        start: 'home',
        app: { component: 'app', toasts: { component: 'toastRegion' } },
        screens: {
            home: { root: { component: 'form', children: { name: { component: 'textField', _label: 'Name' } } } },
            product: { params: { id: { type: 'string', required: true } }, root: { component: 'text', _text: 'Product' } }
        }
    }) as unknown as UiPartBodies['apps'];
}

const LINES = deepFreeze({ l1: { product: 'p1', qty: 2, line: 60 }, l2: { product: 'p2', qty: 1, line: 90 } }) as unknown as JsonObject;

let dir: string;
let folders: PartFolders;
let parts: IndexedUiPartRepository;
let instances: FileUiInstanceRepository;
let lock: KeyedLock;
let writePart: WritePart;
let appId: string;

interface Running {
    authorities: AppAuthorities;
    states: AuthorityInstanceStates;
    setState: SetPartState;
    report: ReturnType<typeof vi.fn>;
}

/** A server's instance side over the data folder: a restart is a new one over the same folder */
function server(): Running {
    const report = vi.fn();
    const authorities = new AppAuthorities(() => undefined, undefined, { library, report: QUIET });
    const states = new AuthorityInstanceStates(parts, new FileUiInstanceRepository(folders, lock, OWNER), authorities, OWNER, report, undefined, (person) => new FileUiInstanceRepository(folders, lock, OWNER, person));
    return { authorities, states, setState: new SetPartState(parts, states, validator, QUIET), report };
}

async function app(): Promise<UiPart<'apps'>> {
    const part = await parts.findByName('apps', 'store');
    if (part === undefined) throw new Error('no store');
    return part;
}

let statenetParts: StatenetParts | undefined;

beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'stateui-instance-states-'));
    folders = new PartFolders(dir);
    lock = new KeyedLock();
    statenetParts = createStatenetParts({ ownerId: OWNER });
    parts = new IndexedUiPartRepository(statenetParts.parts);
    instances = new FileUiInstanceRepository(folders, lock, OWNER, TESTER);
    writePart = new WritePart(parts, parts, validator, QUIET);
    for (const [kind, name, body] of [...PARTS, ['apps', 'store', store(0.2)]] as const) {
        const written = await writePart.execute({ kind, name, body } as never);
        if (written.kind !== 'written') throw new Error(`${name}: ${JSON.stringify(written)}`);
    }
    appId = (await app()).id;
});

afterEach(async () => {
    await statenetParts?.close();
    await rm(dir, { recursive: true, force: true });
});

describe('running instances of owner apps', () => {
    it('should assemble an app once while neither it nor a part changes, and again after a part changes', async () => {
        // Arrange: the parts are watched, as the workspace's services watch them
        const { states, authorities } = server();
        states.watchParts((listener) => parts.onChange(listener));
        const store = await app();
        await states.shape(store);
        const productRevision = (await parts.findByName('models', 'product'))?.revision;
        const reads = vi.spyOn(parts, 'findByName');

        // Act
        await states.shape(store);
        const unchanged = reads.mock.calls.length;
        const written = await writePart.execute({ kind: 'models', name: 'product', body: { fields: { name: { type: 'string', required: true }, price: { type: 'number', default: 1 } } }, expectedRevision: productRevision } as never);
        reads.mockClear();
        await states.shape(store);
        const changed = reads.mock.calls.length;
        await authorities.close();

        // Assert
        expect(written.kind).toBe('written');
        expect(unchanged).toBe(0);
        expect(changed).toBeGreaterThan(0);
    });

    it('should start from the assembled view: sparse nodes, the start route, the shared copy and the person defaults', async () => {
        // Arrange
        const { states, authorities } = server();

        // Act
        const state = await states.state(await app());
        await authorities.close();

        // Assert: the cart module's rule derived the totals at start, so the currency is the app's EUR, not the default
        expect(state).toEqual({
            app: {},
            screens: {},
            route: { screen: 'home', params: {} },
            data: { products: { p1: { name: 'Lamp', price: 30 }, p2: { name: 'Chair', price: 90 } }, bag: {}, totals: { net: 0, gross: 0, currency: 'EUR' } }
        });
    });

    it('should run the cart module over the person bag and keep the derived totals with the person', async () => {
        // Arrange
        const { states, setState, authorities } = server();

        // Act
        const result = await setState.execute('store', { path: '$.data.bag', value: LINES });
        const state = await states.state(await app());
        await authorities.close();

        // Assert
        expect(result).toEqual({ kind: 'written', app: 'store', revision: 1, path: '$.data.bag', statePath: '$.data.bag' });
        expect(state['data']).toMatchObject({ totals: { net: 150, gross: 180, currency: 'EUR' } });
        expect((await instances.getData(appId, 'bag')).value).toEqual({ model: 'bag-line', records: LINES });
        expect((await instances.getData(appId, 'totals')).value).toEqual({ model: 'cart-totals', records: { net: 150, gross: 180, currency: 'EUR' } });
        expect(await instances.get(appId)).toEqual({ value: {} });
    });

    it('should keep the articulation of the app node and of a screen as the instance, and load it after a restart', async () => {
        // Arrange
        const first = server();

        // Act
        const toasts = await first.setState.execute('store', { path: '$.app.toasts.position', value: 'topEnd' });
        const name = await first.setState.execute('store', { path: '$.screens.home.children.name.value', value: 'Ann' });
        await first.authorities.close();
        const second = server();
        const state = await second.states.state(await app());
        await second.authorities.close();

        // Assert
        expect([toasts.kind, name.kind]).toEqual(['written', 'written']);
        const stored = { app: { toasts: { position: 'topEnd' } }, screens: { home: { children: { name: { value: 'Ann' } } } } };
        expect((await instances.get(appId)).value).toEqual(stored);
        expect(state).toMatchObject(stored);
    });

    it('should refuse paths of the definition, and write a shared dataset to the copy of the test run, not the dataset', async () => {
        // Arrange
        const { setState, authorities } = server();

        // Act
        const results = [
            await setState.execute('store', { path: '$.theme.tokens.color.brand', value: '#000000' }),
            await setState.execute('store', { path: '$.data.products.p1.price', value: 1 }),
            await setState.execute('store', { path: '$.screens.home.children.name._label', value: 'Your name' }),
            await setState.execute('store', { path: '$.logic', value: {} }),
            await setState.execute('store', { path: '$.data.nothing', value: 1 }),
            await setState.execute('store', { path: '$.route', value: { screen: 'product' } }),
            await setState.execute('store', { path: '$.screens.nowhere.title', value: 'x' })
        ];
        await authorities.close();

        // Assert
        expect(results.map((result) => (result.kind === 'refused' ? result.reason : result.kind))).toEqual([
            'definition-path',
            'written',
            'definition-path',
            'definition-path',
            'unknown-path',
            'unknown-path',
            'unknown-path'
        ]);
        const unknown = results[4];
        expect(unknown?.kind === 'refused' && unknown.message).toBe('The app binds no data named "nothing"; it binds: products, bag, totals');
        expect((await instances.getData(appId, 'products')).value).toMatchObject({ records: { p1: { name: 'Lamp', price: 1 } } });
        expect((await parts.findByName('data', 'catalog'))?.body).toMatchObject({ records: { p1: { name: 'Lamp', price: 30 } } });
    });

    it('should return a conflict for a stale revision and not-found for an app the owner does not have', async () => {
        // Arrange
        const { setState, authorities } = server();

        // Act
        const stale = await setState.execute('store', { path: '$.app.children.menu.open', value: true, expectedRevision: 7 });
        const missing = await setState.execute('nothing', { path: '$.app.children.menu.open', value: true });
        await authorities.close();

        // Assert
        expect(stale).toEqual({ kind: 'conflict', app: 'store', currentRevision: 1 });
        expect(missing).toEqual({ kind: 'not-found', app: 'nothing' });
    });

    it('should run the edited definition after an app write and keep what the person did', async () => {
        // Arrange
        const { states, setState, authorities } = server();
        await setState.execute('store', { path: '$.app.toasts.position', value: 'topEnd' });

        // Act
        await writePart.execute({ kind: 'apps', name: 'store', body: store(0.05), expectedRevision: 1 });
        await setState.execute('store', { path: '$.data.bag', value: LINES });
        const state = await states.state(await app());
        await authorities.close();

        // Assert
        expect(state['data']).toMatchObject({ totals: { net: 150, gross: 157.5 } });
        expect(state['app']).toEqual({ toasts: { position: 'topEnd' } });
    });

    it('should start from the definition when the instance file is corrupt, and report it', async () => {
        // Arrange
        const path = folders.instanceFile(OWNER, appId, TESTER);
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, '{"app": ');
        const { states, authorities, report } = server();

        // Act
        const state = await states.state(await app());
        await authorities.close();

        // Assert
        expect(state['app']).toEqual({});
        expect(report).toHaveBeenCalledWith('Instance ignored', { app: appId, reason: `The instance of the app ${appId} was ignored: the file is not valid JSON` });
    });
});

describe('InstanceNamespaceStorage', () => {
    async function start(): Promise<InstanceStart> {
        const { states, authorities } = server();
        const shape = await states.shape(await app());
        await authorities.close();
        return {
            key: { person: OWNER, ownerId: OWNER, appId },
            document: shape.document,
            bindings: { products: { scope: 'shared' }, bag: { scope: 'person', model: 'bag-line' }, totals: { scope: 'person', model: 'cart-totals' } }
        };
    }

    it('should save the route whole, unbound data and person records, and nothing of a shared dataset or $.server', async () => {
        // Arrange
        const begun = await start();
        const storage = new InstanceNamespaceStorage(begun, instances, () => undefined, () => 5000);
        const state = {
            app: {},
            screens: {},
            route: { screen: 'product', params: { id: 'p1' } },
            data: { products: { p1: { name: 'Changed' } }, bag: LINES, totals: { net: 0, gross: 0, currency: 'USD' }, note: 'mine' },
            server: { token: 'secret' }
        } as unknown as StoredNamespace['state'];

        await storage.load(appNamespace(begun.key));

        // Act
        await storage.save(appNamespace(begun.key), { state, revision: 9, log: [], applied: [] });
        const loaded = await new InstanceNamespaceStorage(begun, instances, () => undefined, () => 6000).load(appNamespace(begun.key));

        // Assert
        expect((await instances.get(appId)).value).toEqual({ route: { screen: 'product', params: { id: 'p1' } }, data: { note: 'mine' } });
        expect((await instances.getData(appId, 'bag')).value?.records).toEqual(LINES);
        expect((await instances.getData(appId, 'totals')).value).toBeUndefined();
        expect(loaded.revision).toBe(6000);
        expect(loaded.state['route']).toEqual({ screen: 'product', params: { id: 'p1' } });
        expect(loaded.state['data']).toMatchObject({ products: { p1: { name: 'Lamp', price: 30 } }, bag: LINES, note: 'mine' });
        expect(JSON.stringify(await readFile(folders.instanceFile(OWNER, appId, TESTER), 'utf8'))).not.toContain('secret');
    });

    describe('kept as one stored namespace', () => {
        const ADDRESS = (id: string): string => `${OWNER}/apps/${id}`;
        function namespaces(clock = { now: 5000 }) {
            const memory = createMemoryEpochStorage();
            const saves: number[] = [];
            const removed: string[] = [];
            const store = {
                load: (address: string) => memory.load(address),
                save: async (address: string, stored: StoredNamespace, epoch: number) => {
                    await memory.save(address, stored, epoch);
                    saves.push(stored.revision);
                },
                remove: async (address: string) => {
                    removed.push(address);
                }
            };
            return { memory, saves, removed, clock, repository: new NamespaceUiInstanceRepository(store, ADDRESS, () => 3, () => clock.now) };
        }

        it('should save an instance in one write: its diff, its unbound data as localData, its changed person records with their models, and the applied ids', async () => {
            // Arrange
            const begun = await start();
            const { memory, saves, repository } = namespaces();
            const storage = new InstanceNamespaceStorage(begun, repository, () => undefined, () => 5000, 3);
            const state = {
                app: {},
                screens: {},
                route: { screen: 'product', params: { id: 'p1' } },
                data: { products: { p1: { name: 'Changed' } }, bag: LINES, totals: { net: 0, gross: 0, currency: 'USD' }, note: 'mine' },
                server: { token: 'secret' }
            } as unknown as StoredNamespace['state'];
            const first = await storage.load(appNamespace(begun.key));

            // Act
            await storage.save(appNamespace(begun.key), { state, revision: first.revision + 4, log: [], applied: [{ id: 'c1', revision: first.revision + 4 }] });
            const loaded = await new InstanceNamespaceStorage(begun, repository, () => undefined, () => 100, 3).load(appNamespace(begun.key));

            // Assert
            const stored = await memory.load(ADDRESS(appId));
            expect(saves).toEqual([5004]);
            expect(stored?.state).toEqual({ route: { screen: 'product', params: { id: 'p1' } }, localData: { note: 'mine' }, data: { bag: LINES }, models: { bag: 'bag-line' } });
            expect(stored?.applied).toEqual([{ id: 'c1', revision: 5004 }]);
            expect(memory.epochOf(ADDRESS(appId))).toBe(3);
            expect(JSON.stringify(stored)).not.toContain('secret');
            // the revision never goes back, though the clock here is behind: an aggregate tells a save sent again by it
            expect(loaded.revision).toBe(5005);
            expect(loaded.applied).toEqual([{ id: 'c1', revision: 5004 }]);
            expect(loaded.log).toEqual([]);
            expect(loaded.state['route']).toEqual({ screen: 'product', params: { id: 'p1' } });
            expect(loaded.state['data']).toMatchObject({ products: { p1: { name: 'Lamp', price: 30 } }, bag: LINES, note: 'mine' });
        });

        it('should read and change the parts of a stopped instance one at a time, keeping the rest, and remove it on a reset', async () => {
            // Arrange
            const { memory, removed, clock, repository } = namespaces();
            await repository.saveWhole(appId, { app: {}, screens: {}, data: {} }, { app: {}, screens: {}, theme: { active: { mode: 'dark' } }, data: { note: 'mine' } }, { bag: { model: 'bag-line', records: LINES } }, { applied: [{ id: 'c1', revision: 7 }], revision: 7 });

            // Act
            clock.now = 2;
            await repository.writeData(appId, 'totals', { model: 'cart-totals', records: { t: { net: 1, gross: 1, currency: 'EUR' } } as unknown as JsonObject });
            await repository.write(appId, { app: {}, screens: {}, data: {} }, { app: {}, screens: {}, data: {}, route: { screen: 'product', params: { id: 'p2' } } });
            const diff = (await repository.get(appId)).value;
            const bag = (await repository.getData(appId, 'bag')).value;
            const stored = await memory.load(ADDRESS(appId));
            await repository.reset(appId);

            // Assert
            expect(diff).toEqual({ route: { screen: 'product', params: { id: 'p2' } } });
            expect(bag).toEqual({ model: 'bag-line', records: LINES });
            expect(stored?.state['models']).toEqual({ bag: 'bag-line', totals: 'cart-totals' });
            expect(stored?.revision).toBe(9);
            expect(stored?.applied).toEqual([{ id: 'c1', revision: 7 }]);
            expect(removed).toEqual([ADDRESS(appId)]);
        });

        it('should refuse a save under an epoch older than the one the namespace was saved under', async () => {
            // Arrange
            const { repository } = namespaces();
            await repository.saveWhole(appId, {}, { app: {} }, {}, { applied: [], revision: 1 }, { epoch: 5 });

            // Act
            const refused = await repository.saveWhole(appId, {}, { app: {} }, {}, { applied: [], revision: 2 }, { epoch: 4 }).catch((error: unknown) => error);

            // Assert
            expect(refused).toBeInstanceOf(FencedError);
        });
    });

    it('should drop a stored route to a screen the app no longer has and report it', async () => {
        // Arrange
        const begun = await start();
        await instances.write(appId, {}, { route: { screen: 'gone', params: {} } });
        const report = vi.fn();

        // Act
        const loaded = await new InstanceNamespaceStorage(begun, instances, report).load(appNamespace(begun.key));

        // Assert
        expect(loaded.state['route']).toEqual({ screen: 'home', params: {} });
        expect(report).toHaveBeenCalledWith('Instance value dropped', { app: appId, path: '$.route', code: 'SUI-INSTANCE-STALE' });
    });

    describe('with a theme switch control', () => {
        const SWITCHED = deepFreeze({
            key: { person: OWNER, ownerId: OWNER, appId: '' },
            document: {
                appThemes: { calm: { tokens: {} }, bold: { tokens: {} } },
                app: {
                    component: 'stack',
                    children: {
                        pick: { component: 'segmented', value: 'calm', on: { change: { command: 'set', target: '$.theme.active.theme', from: '.value' } } }
                    }
                }
            },
            bindings: {}
        });

        async function loadWith(stored: JsonObject): Promise<StoredNamespace['state']> {
            const begun = { ...SWITCHED, key: { ...SWITCHED.key, appId } } as unknown as InstanceStart;
            await instances.write(appId, {}, stored);
            return (await new InstanceNamespaceStorage(begun, instances, () => undefined).load(appNamespace(begun.key))).state;
        }

        it('should take the theme from the switch control of an instance saved before the theme choice was kept', async () => {
            // Act
            const state = await loadWith({ app: { children: { pick: { value: 'bold' } } } });

            // Assert
            expect(state['theme']).toEqual({ active: { theme: 'bold' } });
            expect(state['app']).toEqual({ children: { pick: { value: 'bold' } } });
        });

        it('should set the switch control to the kept theme when they disagree', async () => {
            // Act
            const state = await loadWith({ app: { children: { pick: { value: 'calm' } } }, theme: { active: { theme: 'bold' } } });

            // Assert
            expect(state['theme']).toEqual({ active: { theme: 'bold' } });
            expect(state['app']).toEqual({ children: { pick: { value: 'bold' } } });
        });

        it('should give the switch control back its starting value when the kept theme is the starting one', async () => {
            // Act
            const state = await loadWith({ app: { children: { pick: { value: 'bold', open: true } } }, theme: { active: { theme: 'calm' } } });

            // Assert
            expect(state['theme']).toEqual({ active: { theme: 'calm' } });
            expect(state['app']).toEqual({ children: { pick: { open: true } } });
        });

        it('should drop a stale theme in the switch control and show the starting one', async () => {
            // Act
            const state = await loadWith({ app: { children: { pick: { value: 'gone' } } } });

            // Assert
            expect(state['theme']).toBeUndefined();
            expect(state['app']).toEqual({ children: { pick: {} } });
        });

        it('should store nothing for a switch control nobody touched', async () => {
            // Act
            const state = await loadWith({});

            // Assert
            expect(state['theme']).toBeUndefined();
            expect(state['app']).toEqual({});
        });
    });

    it('should refuse a namespace that is not its own', async () => {
        // Arrange
        const storage = new InstanceNamespaceStorage(await start(), instances, () => undefined);

        // Act / Assert
        await expect(storage.load('apps.00000000-0000-4000-8000-000000000001')).rejects.toThrow('is not the namespace of this instance');
    });
});

describe('instances of other people', () => {
    const PERSON = '00000000-0000-4000-8000-0000000000b1';

    /** A server whose apps other people use, each with instances of their own */
    function sharing(): Running {
        const report = vi.fn();
        const authorities = new AppAuthorities(() => undefined, undefined, { library, report: QUIET });
        const lock = new KeyedLock();
        const states = new AuthorityInstanceStates(parts, instances, authorities, OWNER, report, undefined, (person) => new FileUiInstanceRepository(folders, lock, OWNER, person));
        return { authorities, states, setState: new SetPartState(parts, states, validator, QUIET), report };
    }

    it("should keep a person's state in its own files and namespace, apart from the owner's", async () => {
        // Arrange
        const { states, authorities } = sharing();

        // Act
        const theirs = await states.authority(await app(), PERSON);
        theirs.write({ path: '$.data.bag', op: 'set', value: LINES as unknown as SyncValue });
        const owners = await states.state(await app());
        await authorities.close();

        // Assert
        expect(theirs.namespace).toBe(appNamespace({ person: PERSON, ownerId: OWNER, appId }));
        expect(owners['data']).toMatchObject({ bag: {} });
        expect((await new FileUiInstanceRepository(folders, new KeyedLock(), OWNER, PERSON).getData(appId, 'bag')).value).toEqual({ model: 'bag-line', records: LINES });
        expect((await instances.getData(appId, 'bag')).value).toBeUndefined();
        expect(folders.personDataFile(appId, 'bag', PERSON)).toContain(join('people', PERSON, 'data'));
    });

    it("should restart a person's instance when the owner's definition changes, and stop it with the app", async () => {
        // Arrange
        const { states, authorities } = sharing();
        const first = await states.authority(await app(), PERSON);
        const closed = vi.fn();
        first.connect({ send: () => undefined, close: closed });

        // Act
        await writePart.execute({ kind: 'apps', name: 'store', body: store(0.05), expectedRevision: 1 });
        await states.shape(await app());
        const second = await states.authority(await app(), PERSON);
        const again = vi.fn();
        second.connect({ send: () => undefined, close: again });
        await states.stop(await app(), async () => undefined);
        await authorities.close();

        // Assert
        expect(closed).toHaveBeenCalled();
        expect(second).not.toBe(first);
        expect(again).toHaveBeenCalled();
    });

    it("should refuse another person when only the owner's own instances exist, or an id that is not a person id", async () => {
        // Arrange
        const plain = { authorities: new AppAuthorities(() => undefined, undefined, { library, report: QUIET }) };
        const plainStates = new AuthorityInstanceStates(parts, instances, plain.authorities, OWNER, vi.fn());
        const { states, authorities } = sharing();

        // Act / Assert
        await expect(plainStates.authority(await app(), PERSON)).rejects.toThrow('No person');
        await expect(states.authority(await app(), '../x')).rejects.toThrow('No person');
        await plain.authorities.close();
        await authorities.close();
    });
});
