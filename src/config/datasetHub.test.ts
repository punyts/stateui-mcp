import { wiredSession } from '@punyts/statenet/stateui/testing';
import { AppAuthorities, AuthorityInstanceStates, createStatenetParts, createStateUiAdapters, DatasetHub, DatasetNamespaces, DatasetSession, DECIDE_EMIT, FileUiInstanceRepository, IndexedUiPartRepository, KeyedLock, PartFolders, REQUESTS_EMIT, WriteData, WritePart } from '@punyts/statenet/stateui';
import type { JsonValue, StatenetParts, UiPart, UiPartBodies } from '@punyts/statenet/stateui';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createMemoryEpochStorage, generateGrantKey, RevocationList, signGrant } from '@punyts/state-sync/authority';
import type { Access, Authority, GrantKey, GrantRight, StoredNamespace } from '@punyts/state-sync/authority';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadStateUiLibrary } from '../infrastructure/componentLibrary.js';

function deepFreeze<T>(value: T): T {
    if (typeof value === 'object' && value !== null) {
        for (const child of Object.values(value)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

const OWNER = '00000000-0000-4000-8000-0000000000bb';
const { validator, library } = createStateUiAdapters(loadStateUiLibrary());
const QUIET = Object.freeze({ info: (): void => undefined });

const PARTS = deepFreeze([
    ['models', 'product', { fields: { name: { type: 'string', required: true }, price: { type: 'number' }, gross: { type: 'number' } } }],
    ['models', 'line', { fields: { qty: { type: 'integer', required: true } } }],
    ['data', 'catalog', { model: 'product', records: { p1: { name: 'Lamp', price: 30 }, p2: { name: 'Chair', price: 90 } } }],
    [
        'logic',
        'pricing',
        {
            needs: { products: { model: 'product' } },
            params: {},
            rules: { gross: { when: { path: '$.data.products.{id}.price' }, onLoad: true, do: [{ command: 'set', target: '$.data.products.{id}.gross', value: '{{ $trigger * 2 }}' }] } }
        }
    ]
] as const);

/** A shop app: the shared catalog as `products`, a person cart and the pricing module; `logic` is the app's own */
function shop(logic?: object): UiPartBodies['apps'] {
    return deepFreeze({
        uses: { data: { products: { dataset: 'catalog' }, cart: { model: 'line', scope: 'person' } }, logic: { pricing: {} } },
        start: 'home',
        app: { component: 'app' },
        screens: { home: { root: { component: 'text', _text: 'Shop' } } },
        ...(logic !== undefined && { logic })
    }) as unknown as UiPartBodies['apps'];
}

/** Shop A saves a record with a bad field when `$.data.request` is set, and keeps the reason in `$.data.error` */
const SAVE_BAD = deepFreeze({
    rules: {
        add: { when: { path: '$.data.request', is: true }, do: [{ command: 'save-data', into: '$.data.products', key: 'p9', value: { name: 7 }, as: 'saved' }] },
        sorry: { when: { result: 'saved', is: 'rejected' }, do: [{ command: 'set', target: '$.data.error', value: '$result.reason' }] }
    }
});

/** Shop A saves a record when `$.data.request` is set, and says Saved, or why not, in `$.data.status` */
const SAVE_FORM = deepFreeze({
    rules: {
        add: { when: { path: '$.data.request', is: true }, do: [{ command: 'save-data', into: '$.data.products', key: 'p9', value: { name: 'Desk', price: 5 }, as: 'saved' }] },
        done: { when: { result: 'saved', is: 'accepted' }, do: [{ command: 'set', target: '$.data.status', value: 'Saved' }] },
        sorry: { when: { result: 'saved', is: 'rejected' }, do: [{ command: 'set', target: '$.data.status', value: '$result.reason' }] }
    }
});

interface Message {
    type: string;
    result?: string;
    reason?: string;
    name?: string;
    value?: unknown;
}

/** The owner's grant key, and the clock grants are checked at */
const NOW = 1_800_000_000_000;
const KEY = generateGrantKey();
const KEYS = new Map<string, GrantKey>([['owner-1', { ownerId: OWNER, publicKey: KEY.publicKey }]]);

/** A grant from the owner to a person on the catalog dataset */
function grantOf(subject: string, rights: GrantRight[]): string {
    return signGrant({ kid: 'owner-1', issuer: OWNER, subject, owner: OWNER, pattern: '$.data.catalog', rights, issued: NOW, expires: NOW + 86_400_000 }, KEY.privateKey);
}

let dir: string;
let namespaces: DatasetNamespaces;
let parts: IndexedUiPartRepository;
let writeData: WriteData;
/** While set, saves of the datasets' namespaces wait for it */
let hold: Promise<void> | undefined;
/** The grants of people other than the owner, by person */
let grants: Map<string, string>;
let report: ReturnType<typeof vi.fn<(message: string, details?: unknown) => void>>;
let hub: DatasetHub;
let authorities: AppAuthorities;
let made: StatenetParts;
let states: AuthorityInstanceStates;
let shopA: UiPart<'apps'>;
let shopB: UiPart<'apps'>;
let shopC: UiPart<'apps'>;

async function part(name: string): Promise<UiPart<'apps'>> {
    const found = await parts.findByName('apps', name);
    if (found === undefined) throw new Error(`no ${name}`);
    return found;
}

/** The catalog as its namespace stored it on disk, read by a store of its own */
async function stored(): Promise<{ revision: number; records: JsonValue }> {
    const found = await made.storage.load(namespaces.address('catalog'));
    if (found === undefined) throw new Error('no catalog');
    return { revision: found.revision, records: (found.state as { data: { records: JsonValue } }).data.records };
}

let counter = 0;

/** A view of an instance: sends client changes and keeps the messages it gets */
function view(authority: Authority): { change(path: string, value: unknown): void; emit(name: string, value?: unknown): void; received: Message[] } {
    const received: Message[] = [];
    const { send } = wiredSession((push) => authority.connect({ send: push, close: () => undefined }), received);
    send({ type: 'hello', namespace: authority.namespace, revision: authority.revision(), clientId: `view-${++counter}`, protocol: 4 });
    received.length = 0;
    return {
        change: (path, value) => send({ type: 'change', change: { id: `c-${++counter}`, path, op: 'set', value, base: authority.revision() } }),
        emit: (name, value) => send(value === undefined ? { type: 'emit', name } : { type: 'emit', name, value }),
        received
    };
}

/** The last list of the bindings' requests a view was sent */
function requestsOf(received: readonly Message[]): Array<{ id: string; path: string; status: string; mine: boolean }> {
    const sent = received.filter((message) => message.type === 'emit' && message.name === REQUESTS_EMIT);
    return (sent.at(-1)?.value ?? []) as Array<{ id: string; path: string; status: string; mine: boolean }>;
}

beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'stateui-dataset-hub-'));
    const folders = new PartFolders(dir);
    const lock = new KeyedLock();
    const store = createMemoryEpochStorage();
    const held = {
        load: (address: string) => store.load(address),
        save: async (address: string, namespace: StoredNamespace, epoch: number) => {
            await hold;
            await store.save(address, namespace, epoch);
        }
    };
    const revocations = new RevocationList();
    made = createStatenetParts({ ownerId: OWNER, storage: held, context: () => ({ keyOf: (kid) => KEYS.get(kid), now: NOW, revoked: (entry) => revocations.has(entry) }) });
    namespaces = made.datasets;
    const models = made.models;
    const files = made.parts;
    parts = new IndexedUiPartRepository(made.parts, made.parts);
    models.watch((listener) => parts.onChange(listener));
    grants = new Map();
    const writePart = new WritePart(parts, parts, validator, QUIET);
    for (const [kind, name, body] of [...PARTS, ['apps', 'shop-a', shop(SAVE_BAD)], ['apps', 'shop-b', shop()], ['apps', 'shop-c', shop()]] as const) {
        const written = await writePart.execute({ kind, name, body } as never);
        if (written.kind !== 'written') throw new Error(`${name}: ${JSON.stringify(written)}`);
    }
    let next = 0;
    writeData = new WriteData(parts, validator, () => `id${++next}`, QUIET);
    hold = undefined;
    report = vi.fn<(message: string, details?: unknown) => void>();
    const accessOf = (person: string): Access => {
        const grant = grants.get(person);
        return person === OWNER ? { subject: OWNER } : grant === undefined ? { subject: person } : { subject: person, grants: [grant] };
    };
    hub = new DatasetHub(
        models,
        async (name) => (await files.findByName('data', name)) !== undefined,
        async (person, name, handlers) =>
            new DatasetSession({
                address: namespaces.address(name),
                access: async () => accessOf(person),
                connect: async (address, connection, access) => {
                    const authority = await made.node.authority(address);
                    return authority.connect(connection, access);
                },
                ...handlers
            }),
        { info: report },
        {
            // a person reads a member when the readers field of its record lists them
            admits: async (person, readers) => {
                const listed = (await files.findByName('data', readers.dataset))?.body.records[readers.key]?.[readers.field];
                return Array.isArray(listed) && listed.includes(person);
            },
            ensure: async (member, family) => {
                if ((await parts.findByName('data', member)) !== undefined) return true;
                const model = (await parts.findByName('data', family))?.body.model;
                if (typeof model !== 'string') return false;
                return (await parts.create({ kind: 'data', name: member, body: { model, records: {} } })).kind === 'created';
            }
        }
    );
    authorities = new AppAuthorities(() => undefined, undefined, { library, report: QUIET }, hub);
    states = new AuthorityInstanceStates(parts, new FileUiInstanceRepository(folders, lock, OWNER), authorities, OWNER, QUIET.info, hub, (person) => new FileUiInstanceRepository(folders, lock, OWNER, person));
    [shopA, shopB, shopC] = [await part('shop-a'), await part('shop-b'), await part('shop-c')];
});

afterEach(async () => {
    await authorities?.close();
    await made?.close();
    await rm(dir, { recursive: true, force: true });
});

describe('DatasetHub', () => {
    it('should open the member of a dataset family the app points at, made the first time, and none whose readers leave the person out', async () => {
        // Arrange
        const writePart = new WritePart(parts, parts, validator, QUIET);
        const chatParts = [
            ['models', 'message', { fields: { text: { type: 'string', required: true } } }],
            ['models', 'room', { fields: { name: { type: 'string', required: true }, members: { type: 'array' } } }],
            ['data', 'rooms', { model: 'room', records: { ra: { name: 'Ours', members: [OWNER] }, rb: { name: 'Theirs', members: ['someone'] } } }],
            ['data', 'chat', { model: 'message', records: {} }],
            [
                'apps',
                'chat-app',
                {
                    uses: { data: { rooms: { dataset: 'rooms' }, messages: { dataset: 'chat', each: '$.app.room', readers: 'rooms.members' } } },
                    start: 'home',
                    app: { component: 'app' },
                    screens: { home: { root: { component: 'text', _text: 'Chat' } } }
                }
            ]
        ] as const;
        for (const [kind, name, body] of chatParts) {
            const written = await writePart.execute({ kind, name, body } as never);
            if (written.kind !== 'written') throw new Error(`${name}: ${JSON.stringify(written)}`);
        }
        const chat = await states.authority(await part('chat-app'), OWNER);
        const screen = view(chat);

        // Act
        screen.change('$.app.room', 'ra');
        await hub.settled();
        await new Promise((resolve) => setTimeout(resolve, 50));
        screen.change('$.data.messages.m1', { text: 'Hello' });
        await hub.settled();
        const ours = chat.get('$.data.messages');
        screen.change('$.app.room', 'rb');
        await new Promise((resolve) => setTimeout(resolve, 50));
        await hub.settled();
        const theirs = chat.get('$.data.messages');
        screen.change('$.data.messages.m2', { text: 'Let me in' });
        await hub.settled();
        screen.change('$.app.room', 'ra');
        await new Promise((resolve) => setTimeout(resolve, 50));
        await hub.settled();

        // Assert
        expect(ours).toEqual({ m1: { text: 'Hello' } });
        expect(theirs).toEqual({});
        expect(chat.get('$.data.messages')).toEqual({ m1: { text: 'Hello' } });
        expect((await parts.findByName('data', 'chat--ra'))?.body.records).toEqual({ m1: { text: 'Hello' } });
        expect(await parts.findByName('data', 'chat--rb')).toBeUndefined();
        expect((await parts.findByName('data', 'chat'))?.body.records).toEqual({});
    });

    it('should open only a member that exists for a family without readers, and make none', async () => {
        // Arrange
        const writePart = new WritePart(parts, parts, validator, QUIET);
        const chatParts = [
            ['models', 'message', { fields: { text: { type: 'string', required: true } } }],
            ['data', 'chat', { model: 'message', records: {} }],
            [
                'apps',
                'open-chat',
                {
                    uses: { data: { messages: { dataset: 'chat', each: '$.app.room' } } },
                    start: 'home',
                    app: { component: 'app' },
                    screens: { home: { root: { component: 'text', _text: 'Chat' } } }
                }
            ]
        ] as const;
        for (const [kind, name, body] of chatParts) {
            const written = await writePart.execute({ kind, name, body } as never);
            if (written.kind !== 'written') throw new Error(`${name}: ${JSON.stringify(written)}`);
        }
        await parts.create({ kind: 'data', name: 'chat--ra', body: { model: 'message', records: { m1: { text: 'Hello' } } } });
        const chat = await states.authority(await part('open-chat'), OWNER);
        const screen = view(chat);

        // Act
        screen.change('$.app.room', 'rb');
        await new Promise((resolve) => setTimeout(resolve, 50));
        await hub.settled();
        const missing = chat.get('$.data.messages');
        screen.change('$.app.room', 'ra');
        await new Promise((resolve) => setTimeout(resolve, 50));
        await hub.settled();

        // Assert
        expect(missing).toEqual({});
        expect(await parts.findByName('data', 'chat--rb')).toBeUndefined();
        expect(chat.get('$.data.messages')).toEqual({ m1: { text: 'Hello' } });
    });

    it('should write a client change through to the dataset and apply it to the other instance', async () => {
        // Arrange
        const a = await states.authority(shopA, OWNER);
        const b = await states.authority(shopB, OWNER);
        const viewA = view(a);
        const viewB = view(b);

        // Act
        viewA.change('$.data.products.p2.name', 'Armchair');
        await hub.settled();
        viewB.change('$.data.products.p3', { name: 'Desk', price: 100 });
        await hub.settled();

        // Assert
        const expected = { p1: { name: 'Lamp', price: 30, gross: 60 }, p2: { name: 'Armchair', price: 90, gross: 180 }, p3: { name: 'Desk', price: 100, gross: 200 } };
        expect((await stored()).records).toEqual(expected);
        expect(a.get('$.data.products')).toEqual(expected);
        expect(b.get('$.data.products')).toEqual(expected);
        // the gross rule derived p1's and p2's gross when shop A started (a write each), then one write per change: shop
        // B's rule wrote p3's gross before the hub wrote p3 through, so the record went whole
        expect((await stored()).revision).toBe(5);
    });

    it('should write the values a rule derives at start through to the dataset, and give them to the next instance', async () => {
        // Act
        const a = await states.authority(shopA, OWNER);
        await hub.settled();
        const b = await states.authority(shopB, OWNER);
        await hub.settled();

        // Assert
        const expected = { p1: { name: 'Lamp', price: 30, gross: 60 }, p2: { name: 'Chair', price: 90, gross: 180 } };
        expect((await stored()).records).toEqual(expected);
        expect(a.get('$.data.products')).toEqual(expected);
        expect(b.get('$.data.products')).toEqual(expected);
        // shop B derived the same values, so it wrote nothing more
        expect((await stored()).revision).toBe(3);
    });

    it('should settle when a module rule on both instances writes the same derived value, with one delivery per change per other instance', async () => {
        // Arrange
        const a = await states.authority(shopA, OWNER);
        const b = await states.authority(shopB, OWNER);
        const c = await states.authority(shopC, OWNER);
        await hub.settled();
        const receive = vi.spyOn(authorities, 'receiveInstance');
        const viewA = view(a);

        // Act
        viewA.change('$.data.products.p1.price', 40);
        await hub.settled();

        // Assert
        const lamp = { name: 'Lamp', price: 40, gross: 80 };
        for (const authority of [a, b, c]) expect(authority.get('$.data.products.p1')).toEqual(lamp);
        expect((await stored()).records).toMatchObject({ p1: lamp });
        const delivered = receive.mock.calls.map(([key]) => key.appId);
        expect(delivered.filter((appId) => appId === shopB.id)).toHaveLength(1);
        expect(delivered.filter((appId) => appId === shopC.id)).toHaveLength(1);
        expect(delivered.filter((appId) => appId === shopA.id)).toHaveLength(0);
    });

    it('should reject a client change that leaves a record invalid, naming the record and the field', async () => {
        // Arrange
        const a = await states.authority(shopA, OWNER);
        const viewA = view(a);

        // Act
        viewA.change('$.data.products.p1.price', 'cheap');
        await hub.settled();

        // Assert
        const ack = viewA.received.find((message) => message.type === 'ack');
        expect(ack?.result).toBe('rejected');
        expect(ack?.reason).toContain('"price"');
        expect(ack?.reason).toContain('"p1"');
        expect(a.get('$.data.products.p1.price')).toBe(30);
        // the two writes are the grosses the pricing rule derived at start
        expect(await stored()).toEqual({ revision: 3, records: { p1: { name: 'Lamp', price: 30, gross: 60 }, p2: { name: 'Chair', price: 90, gross: 180 } } });
    });

    it('should give a save-data with a bad field in the copy of a test run the rejected result and leave the dataset file unchanged', async () => {
        // Arrange
        await states.authority(shopA);
        await hub.settled();
        const before = await stored();

        // Act
        const refused = await states.write(shopA, '$.data.request', true);
        await hub.settled();

        // Assert
        expect(refused).toBeUndefined();
        const error = String((await states.authority(shopA)).get('$.data.error'));
        expect(error).toContain('"p9"');
        expect(error).toContain('"name"');
        expect((await states.authority(shopA)).get('$.data.products.p9')).toBeUndefined();
        expect(await stored()).toEqual(before);
    });

    it('should refuse a tool write that leaves a record invalid', async () => {
        // Act
        const refused = await states.write(shopB, '$.data.products.p2', { price: 5 });

        // Assert
        expect(refused).toContain('"name"');
        expect((await states.authority(shopB, OWNER)).get('$.data.products.p2')).toEqual({ name: 'Chair', price: 90, gross: 180 });
    });

    it('should take a change of someone without access out of their instance and report the refusal', async () => {
        // Arrange
        const b = await states.authority(shopB, OWNER);
        await hub.settled();
        const guest = await states.authority(shopC, 'guest');
        await hub.settled();
        const before = await stored();

        // Act
        view(guest).change('$.data.products.p2.name', 'Sofa');
        await hub.settled();

        // Assert
        expect(guest.get('$.data.products.p2.name')).toBe('Chair');
        expect(b.get('$.data.products.p2.name')).toBe('Chair');
        expect(await stored()).toEqual(before);
        expect(report).toHaveBeenCalledWith('Shared data refused', expect.objectContaining({ dataset: 'catalog', reason: expect.stringContaining('needs a grant') }));
    });

    it('should write a change of someone with a write grant through to the dataset', async () => {
        // Arrange
        grants.set('guest', grantOf('guest', ['read', 'write']));
        const b = await states.authority(shopB, OWNER);
        const guest = await states.authority(shopC, 'guest');
        await hub.settled();

        // Act
        view(guest).change('$.data.products.p2.name', 'Sofa');
        await hub.settled();

        // Assert
        expect(b.get('$.data.products.p2.name')).toBe('Sofa');
        expect(((await stored()).records as Record<string, { name: string }>)['p2']?.name).toBe('Sofa');
    });

    it('should keep a change of someone who may request as a request, listed to both instances, and apply it once the owner approves', async () => {
        // Arrange
        grants.set('guest', grantOf('guest', ['read', 'request']));
        const owner = await states.authority(shopB, OWNER);
        const guest = await states.authority(shopC, 'guest');
        await hub.settled();
        const ownerView = view(owner);
        const guestView = view(guest);

        // Act
        guestView.change('$.data.products.p2.name', 'Sofa');
        await hub.settled();
        const asked = { guest: requestsOf(guestView.received), owner: requestsOf(ownerView.received), name: guest.get('$.data.products.p2.name') };
        ownerView.emit(DECIDE_EMIT, { action: 'approve', id: asked.owner[0]?.id });
        await hub.settled();

        // Assert
        expect(asked.name).toBe('Chair');
        expect(asked.guest).toEqual([expect.objectContaining({ path: '$.data.products.p2', status: 'pending', mine: true })]);
        expect(asked.owner).toEqual([expect.objectContaining({ path: '$.data.products.p2', status: 'pending', mine: false })]);
        expect(owner.get('$.data.products.p2.name')).toBe('Sofa');
        expect(guest.get('$.data.products.p2.name')).toBe('Sofa');
        expect(requestsOf(guestView.received)).toEqual([expect.objectContaining({ status: 'approved' })]);
    });

    it('should send the requests again when a client asks for them', async () => {
        // Arrange
        grants.set('guest', grantOf('guest', ['read', 'request']));
        await states.authority(shopB, OWNER);
        await hub.settled();
        const guest = await states.authority(shopC, 'guest');
        await hub.settled();
        view(guest).change('$.data.products.p2.name', 'Sofa');
        await hub.settled();
        const late = view(guest);

        // Act
        late.emit(REQUESTS_EMIT);

        // Assert
        expect(requestsOf(late.received)).toEqual([expect.objectContaining({ path: '$.data.products.p2', status: 'pending' })]);
    });

    it('should apply a write of the dataset from elsewhere to every instance, whose rules derive and write back, without restarting them', async () => {
        // Arrange
        const a = await states.authority(shopA, OWNER);
        const b = await states.authority(shopB, OWNER);
        await hub.settled();

        // Act
        await writeData.execute({ name: 'catalog', operations: [{ op: 'remove', path: 'p1' }, { op: 'set', path: 'p2.price', value: 95 }] });
        await hub.settled();

        // Assert
        const expected = { p2: { name: 'Chair', price: 95, gross: 190 } };
        expect(a.get('$.data.products')).toEqual(expected);
        expect(b.get('$.data.products')).toEqual(expected);
        expect((await stored()).records).toEqual(expected);
        expect(await states.authority(shopA, OWNER)).toBe(a);
        expect((await states.shape(shopA)).document['data']).toMatchObject({ products: expected });
    });

    it("should take a change of the dataset into a test run's copy, keep the copy's own writes, and send none of them to the dataset", async () => {
        // Arrange
        const test = await states.authority(shopB);
        await hub.settled();
        const before = await stored();
        view(test).change('$.data.products.p1.name', 'Desk lamp');
        await hub.settled();

        // Act
        await writeData.execute({ name: 'catalog', operations: [{ op: 'set', path: 'p2.price', value: 95 }] });
        await hub.settled();

        // Assert
        expect(test.get('$.data.products')).toEqual({ p1: { name: 'Desk lamp', price: 30, gross: 60 }, p2: { name: 'Chair', price: 95, gross: 190 } });
        expect((await stored()).records).toEqual({ p1: { name: 'Lamp', price: 30 }, p2: { name: 'Chair', price: 95 } });
        expect(before.records).toEqual({ p1: { name: 'Lamp', price: 30 }, p2: { name: 'Chair', price: 90 } });
        expect(await states.authority(shopB)).toBe(test);
    });

    it('should not share a person binding', async () => {
        // Arrange
        const a = await states.authority(shopA, OWNER);
        const b = await states.authority(shopB, OWNER);
        const viewA = view(a);

        // Act
        viewA.change('$.data.cart.l1', { qty: 2 });
        await hub.settled();

        // Assert
        expect(a.get('$.data.cart.l1')).toEqual({ qty: 2 });
        expect(b.get('$.data.cart.l1')).toBeUndefined();
        // the two writes are the grosses the pricing rule derived at start, not the cart
        expect((await stored()).revision).toBe(3);
    });

    describe('a save that waits until it is durable', () => {
        it('should say Saved only once the shared record is stored', async () => {
            // Arrange
            await parts.write('apps', 'shop-a', shop(SAVE_FORM), shopA.revision);
            const a = await states.authority(await part('shop-a'), OWNER);
            await hub.settled();
            let release!: () => void;
            hold = new Promise<void>((resolve) => (release = resolve));

            // Act
            view(a).change('$.data.request', true);
            // waits for the state each step checks, not a fixed time: a full test run is slow
            await vi.waitFor(() => expect(a.get('$.data.products.p9')).toBeDefined());
            const before = { record: a.get('$.data.products.p9'), status: a.get('$.data.status'), stored: ((await stored()).records as Record<string, unknown>)['p9'] };
            release();
            await hub.settled();
            await vi.waitFor(() => expect(a.get('$.data.status')).toBe('Saved'));

            // Assert
            expect(before).toEqual({ record: { name: 'Desk', price: 5, gross: 10 }, status: undefined, stored: undefined });
            expect(((await stored()).records as Record<string, unknown>)['p9']).toMatchObject({ name: 'Desk' });
            expect(a.get('$.data.status')).toBe('Saved');
        });

        it('should say Saved when the test run reads the app while the save waits, without restarting the instance', async () => {
            // Arrange: the owner's own instance saves; a view of the app's test run asks for its document meanwhile, as
            // the editor's views do when the dataset the save wrote changes
            await parts.write('apps', 'shop-a', shop(SAVE_FORM), shopA.revision);
            const a = await states.authority(await part('shop-a'), OWNER);
            await hub.settled();
            let release!: () => void;
            hold = new Promise<void>((resolve) => (release = resolve));

            // Act
            view(a).change('$.data.request', true);
            await new Promise((resolve) => setTimeout(resolve, 10));
            await states.shape(await part('shop-a'));
            release();
            await hub.settled();
            await vi.waitFor(() => expect(a.get('$.data.status')).toBe('Saved'));
            const again = await states.authority(await part('shop-a'), OWNER);

            // Assert
            expect(again).toBe(a);
            expect(a.get('$.data.status')).toBe('Saved');
        });

        it('should give the reason instead of Saved when the dataset refused the shared record', async () => {
            // Arrange
            await parts.write('apps', 'shop-a', shop(SAVE_FORM), shopA.revision);
            const a = await states.authority(await part('shop-a'), 'guest');
            await hub.settled();

            // Act
            view(a).change('$.data.request', true);
            await hub.settled();
            await new Promise((resolve) => setTimeout(resolve, 0));

            // Assert
            expect(a.get('$.data.status')).toContain('The shared data was not stored: a write of');
            expect(a.get('$.data.products.p9')).toBeUndefined();
        });
    });
});
