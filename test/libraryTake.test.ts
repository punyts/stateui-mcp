import type { Seed } from '@punyts/statenet';
import { partHash } from '@punyts/stateui-app/core';
import type { JsonObject as LibraryJsonObject } from '@punyts/stateui-app/core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LOCAL_OWNER_ID } from '@punyts/statenet/stateui';
import { LIBRARY_OWNER_ID, UNIVERSAL_OWNER_ID, THEMES_OWNER_ID } from '@punyts/statenet/stateui';
import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { PART_KEYS, partState, starterId } from '@punyts/statenet/stateui';
import type { PartKind } from '@punyts/statenet/stateui';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

let data: TempData;
let harness: InMemoryHarness;

async function ok(tool: string, args: Record<string, unknown>): Promise<Record<string, unknown>> {
    const result = await call(harness.client, tool, args);
    if (result.isError) throw new Error(`${tool}: ${JSON.stringify(result.body)}`);
    return result.body;
}

async function get(kind: string, name: string): Promise<Record<string, unknown>> {
    return ok('ui_get', { kind, name });
}

/** A released library part as its seed holds it (a dataset's records under `data`): `@version` without the revision the install stamps */
function released(kind: PartKind, name: string, body: Record<string, unknown>, version: string): Seed[number] {
    const hash = partHash(kind, body as LibraryJsonObject);
    return { path: `${PART_KEYS[kind]}/${name}`, state: partState({ id: starterId(`${kind}/${name}`), kind, createdAt: '2026-12-01T00:00:00.000Z' }, { ...body, '@version': { version, hash } }) as never };
}

const STATES = { summary: 'Party states', values: { active: { label: 'Active' }, closed: { label: 'Closed' } } };
const PERSON = { summary: 'A person', purposes: ['keep the people an owner deals with'], fields: { name: { type: 'string' }, state: { type: 'code', reference: 'common.party.state' } } };
const PERSON_2 = { ...PERSON, fields: { ...PERSON.fields, email: { type: 'string' } } };

/** The library seed: the person model and the reference set it names, at 1.0.0, or the model at 1.1.0 too */
function librarySeed(second = false): Seed {
    return [released('references', 'common.party.state', STATES, '1.0.0'), released('models', 'common.party.person', second ? PERSON_2 : PERSON, second ? '1.1.0' : '1.0.0')].sort((a, b) => (a.path < b.path ? -1 : 1));
}

async function installLibrary(second = false): Promise<void> {
    const install = harness.services.installSeedOwner;
    if (install === undefined) throw new Error('The services install no seed owners');
    await install(LIBRARY_OWNER_ID, async () => librarySeed(second));
}

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('released bodies', () => {
    it('should diff a release against the body kept at the last one, after a rename and more edits than the log keeps', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });
        const first = await ok('ui_version', { kind: 'models', name: 'party', publish: true });
        await ok('ui_rename', { kind: 'models', name: 'party', to: 'person', expectedRevision: first['revision'] });
        let revision = (await get('models', 'person'))['revision'] as number;
        for (let edit = 0; edit < 55; edit++) {
            revision = (await ok('ui_model_write', { model: 'person', expectedRevision: revision, operations: [{ op: 'set', field: 'note', type: 'string', default: `n${edit}` }] }))['revision'] as number;
        }

        // Act
        const plan = await ok('ui_version', { kind: 'models', name: 'person' });

        // Assert
        expect([first['version'], plan['version'], plan['bump']]).toEqual(['1.0.0', '1.1.0', 'minor']);
    });
});

describe('ui_version take', () => {
    it('should find a library part by search and link it with what it needs, read-only (SUI-VERSION-LINKED), following its range', async () => {
        // Arrange
        await installLibrary();
        const hits = (await ok('ui_parts_search', { need: 'people an owner deals with', library: true }))['hits'] as Array<Record<string, unknown>>;

        // Act
        const taken = await ok('ui_version', { take: 'link', from: String(hits[0]?.['from']).replace('@', '@^') });
        const linked = await get('models', 'common.party.person');
        const refused = await call(harness.client, 'ui_model_write', { model: 'common.party.person', expectedRevision: linked['revision'], operations: [{ op: 'set', field: 'age', type: 'number' }] });
        await installLibrary(true);
        const followed = await get('models', 'common.party.person');

        // Assert
        expect(hits[0]).toMatchObject({ kind: 'models', name: 'common.party.person', from: 'library.model.common.party.person@1.0.0', version: '1.0.0' });
        expect((taken['parts'] as Array<Record<string, unknown>>).map((part) => `${part['kind']}/${part['name']}:${part['take']}`)).toEqual(['models/common.party.person:link', 'references/common.party.state:link']);
        expect(linked['link']).toEqual({ name: 'common.party.person', range: '^1.0.0', version: '1.0.0' });
        expect(Object.keys((linked['value'] as Record<string, Record<string, unknown>>)['fields'] ?? {})).toEqual(['name', 'state']);
        expect(JSON.stringify(refused.body)).toContain('SUI-VERSION-LINKED');
        expect(JSON.stringify(refused.body)).toContain('read-only');
        expect([(followed['link'] as Record<string, unknown>)['version'], Object.keys((followed['value'] as Record<string, Record<string, unknown>>)['fields'] ?? {})]).toEqual(['1.1.0', ['name', 'state', 'email']]);
    });

    it('should copy a library part as a derived release, and merge a newer release into its edits when taken again', async () => {
        // Arrange
        await installLibrary();
        const copied = await ok('ui_version', { take: 'copy', from: 'library.model.common.party.person@^1.0.0', name: 'person' });
        const copy = await get('models', 'person');
        await ok('ui_model_write', { model: 'person', expectedRevision: copy['revision'], operations: [{ op: 'set', field: 'nickname', type: 'string' }] });
        await installLibrary(true);

        // Act
        const merged = await ok('ui_version', { take: 'copy', from: 'library.model.common.party.person@^1.0.0', name: 'person' });
        const after = (await get('models', 'person'))['value'] as Record<string, unknown>;

        // Assert
        expect(copied['version']).toBe(`1.0.0+${LOCAL_OWNER_ID}.1`);
        expect((copy['value'] as Record<string, Record<string, unknown>>)['@version']?.['base']).toBe('library.model.common.party.person@1.0.0');
        expect([merged['version'], merged['conflicts']]).toEqual([`1.1.0+${LOCAL_OWNER_ID}.1`, []]);
        expect(Object.keys(after['fields'] as Record<string, unknown>)).toEqual(['name', 'state', 'email', 'nickname']);
        expect((after['@version'] as Record<string, unknown>)['base']).toBe('library.model.common.party.person@1.1.0');
    });

    it('should refuse the whole take when a name it needs is used by another part, writing nothing', async () => {
        // Arrange
        await installLibrary();
        await ok('ui_model_write', { model: 'common.party.person', operations: [{ op: 'set', field: 'title', type: 'string' }] });

        // Act
        const refused = await call(harness.client, 'ui_version', { take: 'link', from: '4/model/common.party.person' });
        const reference = await call(harness.client, 'ui_get', { kind: 'references', name: 'common.party.state' });

        // Assert
        expect([refused.body['error'], (refused.body['part'] as Record<string, unknown>)['name']]).toEqual(['duplicate-name', 'common.party.person']);
        expect(reference.body['error']).toBe('not-found');
    });

    it("should refuse a library part of an owner that is not the library's and a range nothing is released in", async () => {
        // Arrange
        await installLibrary();

        // Act
        const otherOwner = await call(harness.client, 'ui_version', { take: 'link', from: 'acme.model.common.party.person' });
        const noRelease = await call(harness.client, 'ui_version', { take: 'link', from: 'library.model.common.party.person@^2.0.0' });

        // Assert
        expect([otherOwner.body['error'], otherOwner.body['argument']]).toEqual(['invalid-argument', 'from']);
        expect(noRelease.body['error']).toBe('not-found');
    });
});

describe('ui_version take of a bundle', () => {
    const PEOPLE = { model: 'common.party.person', records: { p1: { name: 'Ann', state: 'active' } } };
    const BUNDLE = {
        title: 'Parties',
        summary: 'The people an owner deals with',
        sources: ['A data model resource book'],
        parts: { models: ['common.party.person'], references: ['common.party.state'], data: ['common.party.people'] }
    };

    async function installBundle(terms?: Record<string, unknown>, data = true): Promise<void> {
        const install = harness.services.installSeedOwner;
        if (install === undefined) throw new Error('The services install no seed owners');
        const body = data ? BUNDLE : { ...BUNDLE, parts: { models: BUNDLE.parts.models, references: BUNDLE.parts.references } };
        const seed = [...librarySeed(), released('data', 'common.party.people', PEOPLE, '1.0.0'), released('bundles', 'common.party.bundle', terms === undefined ? body : { ...body, terms }, '1.0.0')];
        await install(LIBRARY_OWNER_ID, async () => seed.sort((a, b) => (a.path < b.path ? -1 : 1)));
    }

    it('should find a bundle by its title in the library and take every part it names, linked, its dataset copied', async () => {
        // Arrange
        await installBundle();
        const hits = (await ok('ui_parts_search', { need: 'parties', library: true, kinds: ['bundles'] }))['hits'] as Array<Record<string, unknown>>;

        // Act
        const taken = await ok('ui_version', { take: 'link', from: 'library.bundle.common.party.bundle@^1.0.0' });
        const people = await get('data', 'common.party.people');
        const person = await get('models', 'common.party.person');

        // Assert
        expect(hits[0]).toMatchObject({ kind: 'bundles', name: 'common.party.bundle', from: 'library.bundle.common.party.bundle@1.0.0' });
        expect((taken['parts'] as Array<Record<string, unknown>>).map((part) => `${part['kind']}/${part['name']}:${part['take']}`)).toEqual([
            'bundles/common.party.bundle:link',
            'models/common.party.person:link',
            'references/common.party.state:link',
            'data/common.party.people:copy'
        ]);
        expect(person['link']).toEqual({ name: 'common.party.person', range: '^1.0.0', version: '1.0.0' });
        expect([people['link'], (people['value'] as Record<string, unknown>)['records']]).toEqual([undefined, PEOPLE.records]);
    });

    it("should show a free pack's terms in search and its credit on the take", async () => {
        // Arrange
        await installBundle({ licence: 'free', credit: 'Parties, CC0' });

        // Act
        const hits = (await ok('ui_parts_search', { need: 'parties', library: true, kinds: ['bundles'] }))['hits'] as Array<Record<string, unknown>>;
        const taken = await ok('ui_version', { take: 'copy', from: 'library.bundle.common.party.bundle' });

        // Assert
        expect(hits[0]?.['terms']).toEqual({ licence: 'free', credit: 'Parties, CC0' });
        expect(taken['credit']).toBe('Parties, CC0');
    });

    it('should refuse to take a pack for sale or lease the owner does not hold (SUI-BUNDLE-TERMS), writing nothing', async () => {
        // Arrange
        await installBundle({ licence: 'lease', credit: 'Ours', price: { amount: 500, currency: 'USD', period: 'month' } }, false);

        // Act
        const result = await call(harness.client, 'ui_version', { take: 'link', from: 'library.bundle.common.party.bundle' });
        const listed = await ok('ui_list', { kind: 'models' });

        // Assert
        expect(result.isError).toBe(true);
        expect(result.body).toMatchObject({ error: 'pack-terms' });
        expect(((result.body['errors'] as Array<Record<string, unknown>>)[0] as Record<string, unknown>)['code']).toBe('SUI-BUNDLE-TERMS');
        expect(JSON.stringify(listed)).not.toContain('common.party.person');
    });
});

describe('ui_version take of a pack sold or leased', () => {
    const BUNDLE = { title: 'Parties', summary: 'The people an owner deals with', sources: ['A data model resource book'], parts: { models: ['common.party.person'], references: ['common.party.state'] } };
    /** The licences the owner holds, by pack key; a test changes it to end a lease */
    const holds = new Map<string, 'sale' | 'lease'>();

    beforeEach(async () => {
        await harness.close();
        holds.clear();
        harness = await inMemoryHarness(data.dir, undefined, undefined, { packLicences: { held: async (pack) => holds.get(pack) } });
    });

    async function installPack(terms: Record<string, unknown>): Promise<string> {
        const install = harness.services.installSeedOwner;
        if (install === undefined) throw new Error('The services install no seed owners');
        const pack = released('bundles', 'common.party.bundle', { ...BUNDLE, terms }, '1.0.0');
        await install(LIBRARY_OWNER_ID, async () => [...librarySeed(), pack].sort((a, b) => (a.path < b.path ? -1 : 1)));
        return `${LIBRARY_OWNER_ID}/${starterId('bundles/common.party.bundle')}`;
    }

    it('should let an owner that bought a pack copy it, and refuse it before', async () => {
        // Arrange
        const key = await installPack({ licence: 'sale', price: { amount: 900, currency: 'USD' } });
        const before = await call(harness.client, 'ui_version', { take: 'copy', from: 'library.bundle.common.party.bundle' });
        holds.set(key, 'sale');

        // Act
        const taken = await ok('ui_version', { take: 'copy', from: 'library.bundle.common.party.bundle' });

        // Assert
        expect(before.body).toMatchObject({ error: 'pack-terms' });
        expect((taken['parts'] as Array<Record<string, unknown>>).map((part) => `${part['kind']}/${part['name']}:${part['take']}`)).toEqual(['bundles/common.party.bundle:copy', 'models/common.party.person:link', 'references/common.party.state:link']);
    });

    it('should link a leased pack but never copy it, and stop resolving its links when the lease ends', async () => {
        // Arrange
        const key = await installPack({ licence: 'lease', price: { amount: 300, currency: 'USD', period: 'month' } });
        holds.set(key, 'lease');
        const copy = await call(harness.client, 'ui_version', { take: 'copy', from: 'library.bundle.common.party.bundle' });
        const alone = await call(harness.client, 'ui_version', { take: 'copy', from: 'library.model.common.party.person' });
        await ok('ui_version', { take: 'link', from: 'library.bundle.common.party.bundle' });
        const during = await get('models', 'common.party.person');

        // Act
        holds.delete(key);
        const after = await get('models', 'common.party.person');

        // Assert
        expect(copy.body).toMatchObject({ error: 'pack-terms' });
        expect(alone.body).toMatchObject({ error: 'pack-terms' });
        expect(during['link']).toEqual({ name: 'common.party.person', range: '^1.0.0', version: '1.0.0' });
        expect(after['link']).toEqual({ name: 'common.party.person', range: '^1.0.0' });
    });
});

describe('the theme org', () => {
    it('should link a theme org theme by its address and copy another, an app using either', async () => {
        // Arrange
        const install = harness.services.installSeedOwner;
        if (install === undefined) throw new Error('The services install no seed owners');
        await install(THEMES_OWNER_ID, async () => readSeed(seedDirOf(SEED_OWNERS.themes)));

        // Act
        const linked = await ok('ui_version', { take: 'link', from: 'themes.theme.universal.editor.nord@^2.0.0' });
        const copied = await ok('ui_version', { take: 'copy', from: 'themes.theme.universal.platform.material' });
        const hits = (await ok('ui_parts_search', { need: 'Windows 11 Fluent theme', library: true }))['hits'] as Array<Record<string, unknown>>;
        const nord = await get('themes', 'universal.editor.nord');
        const app = await call(harness.client, 'ui_app_create', { name: 'notes', themes: ['universal.editor.nord', 'universal.platform.material'], home: { component: 'text', _text: 'Notes' } });

        // Assert
        expect((linked['parts'] as Array<Record<string, unknown>>).map((part) => [part['kind'], part['name'], part['take']])).toEqual([
            ['themes', 'universal.editor.nord', 'link'],
            ['themes', 'universal.palette.nord', 'link'],
            ['themes', 'universal.typography.nord', 'link'],
            ['themes', 'universal.shape.subtle', 'link'],
            ['themes', 'universal.elevation.dusk', 'link']
        ]);
        expect((copied['parts'] as Array<Record<string, unknown>>).map((part) => part['take'])).toEqual(['copy', 'link', 'link', 'link', 'link', 'link', 'link']);
        expect(hits.map((hit) => hit['from'])).toContain('themes.theme.universal.platform.fluent@2.0.0');
        expect((nord['value'] as { facets: Record<string, unknown> }).facets).toMatchObject({ palette: 'universal.palette.nord', shape: 'universal.shape.subtle' });
        expect(app.isError, JSON.stringify(app.body)).toBe(false);
    });

    it('should mix a theme from theme org facets by address, linking each', async () => {
        // Arrange
        const install = harness.services.installSeedOwner;
        if (install === undefined) throw new Error('The services install no seed owners');
        await install(THEMES_OWNER_ID, async () => readSeed(seedDirOf(SEED_OWNERS.themes)));

        // Act
        const created = await ok('ui_theme_create', { name: 'mixed', facets: { palette: 'themes.theme.universal.palette.nord@^1.0.0', shape: 'themes.theme.universal.shape.pill', spacing: 'themes.theme.universal.spacing.compact' } });
        const mixed = await get('themes', 'mixed');
        const palette = await get('themes', 'universal.palette.nord');

        // Assert
        expect(created).toMatchObject({ theme: 'mixed', revision: 1 });
        expect((mixed['value'] as { facets: Record<string, unknown> }).facets).toEqual({ palette: 'universal.palette.nord', shape: 'universal.shape.pill', spacing: 'universal.spacing.compact' });
        expect(palette['link']).toBeDefined();
    });
});

describe('the universal org', () => {
    it('should link a shape by its address and draw it twice in an app, stretched and relabelled', async () => {
        // Arrange
        const install = harness.services.installSeedOwner;
        if (install === undefined) throw new Error('The services install no seed owners');
        await install(UNIVERSAL_OWNER_ID, async () => readSeed(seedDirOf(SEED_OWNERS.universal)));

        // Act
        const linked = await ok('ui_version', { take: 'link', from: 'universal.component.universal.flowchart.decision@^1.0.0' });
        const shape = await get('components', 'universal.flowchart.decision');
        await ok('ui_app_create', {
            name: 'flow',
            home: {
                component: 'drawing',
                viewBox: { x: -200, y: -100, width: 400, height: 200 },
                children: {
                    paid: { component: 'universal.flowchart.decision', x: -100, children: { label: { _text: 'Paid?' } } },
                    wide: { component: 'universal.flowchart.decision', x: 100, children: { body: { scale: [1.4, 1] } } }
                }
            }
        });
        const validation = await ok('ui_validate', { app: 'flow' });

        // Assert
        expect(linked['parts']).toEqual([expect.objectContaining({ kind: 'components', name: 'universal.flowchart.decision', take: 'link', version: '1.2.0' })]);
        expect(shape['link']).toEqual({ name: 'universal.flowchart.decision', range: '^1.0.0', version: '1.2.0' });
        expect((shape['value'] as { tree: { children: { body: { anchors: Record<string, unknown> } } } }).tree.children.body.anchors).toEqual({ n: [0, -40], e: [60, 0], s: [0, 40], w: [-60, 0] });
        expect(validation['valid']).toBe(true);
    });
});
