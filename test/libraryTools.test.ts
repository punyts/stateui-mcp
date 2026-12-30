import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

let data: TempData;
let harness: InMemoryHarness;

async function ok(tool: string, args: Record<string, unknown>): Promise<Record<string, unknown>> {
    const result = await call(harness.client, tool, args);
    if (result.isError) throw new Error(`${tool}: ${JSON.stringify(result.body)}`);
    return result.body;
}

async function value(kind: string, name: string): Promise<Record<string, unknown>> {
    return (await ok('ui_get', { kind, name }))['value'] as Record<string, unknown>;
}

const LENGTH = { summary: 'Units of length', dimension: 'length', values: { m: { label: 'metre', factor: 1 }, cm: { label: 'centimetre', factor: 0.01 } } };

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

describe('ui_model_write with the library format', () => {
    it('should write model keys, subtypes, subtype fields and the new field types, keeping the key order', async () => {
        // Arrange
        await ok('ui_reference_write', { name: 'length-units', reference: LENGTH });

        // Act
        await ok('ui_model_write', {
            model: 'party',
            summary: 'A person or an organization',
            purposes: ['keep the people an owner deals with'],
            operations: [
                { op: 'set', field: 'name', type: 'string', required: true, label: 'Name' },
                { op: 'subtype', subtype: 'person', summary: 'One human' },
                { op: 'set', subtype: 'person', field: 'height', type: 'quantity', units: 'length-units' },
                { op: 'set', subtype: 'person', field: 'taxId', type: 'string', sensitive: true }
            ]
        });
        const party = await value('models', 'party');

        // Assert
        expect(Object.keys(party)).toEqual(['summary', 'purposes', 'fields', 'subtypes']);
        expect(party['subtypes']).toEqual({
            person: { summary: 'One human', fields: { height: { type: 'quantity', units: 'length-units' }, taxId: { type: 'string', sensitive: true } } }
        });
    });

    it('should write and keep the fits of a model', async () => {
        // Act
        await ok('ui_model_write', { model: 'cash-entry', fits: { form: ['soleProprietor', 'household'] }, operations: [{ op: 'set', field: 'amount', type: 'number' }] });
        const refused = await call(harness.client, 'ui_model_write', { model: 'other', fits: { region: ['eu'] }, operations: [{ op: 'set', field: 'a', type: 'number' }] });

        // Assert
        expect((await value('models', 'cash-entry'))['fits']).toEqual({ form: ['soleProprietor', 'household'] });
        expect(refused.body['error']).toBe('invalid-model');
    });

    it('should refuse a reference field without its model and a remove with a declaration key', async () => {
        // Act
        const missing = await call(harness.client, 'ui_model_write', { model: 'order', operations: [{ op: 'set', field: 'customer', type: 'reference' }] });
        const misplaced = await call(harness.client, 'ui_model_write', { model: 'order', operations: [{ op: 'remove', field: 'customer', units: 'x' }] });

        // Assert
        expect(missing.body['error']).toBe('invalid-model');
        expect(misplaced.body['message']).toBe('operations[0].units is not allowed for remove');
    });

    it('should warn when an extension overrides its base without a lens, and not once the lens is there', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });

        // Act
        const adds = await ok('ui_model_write', { model: 'customer', extends: 'party', operations: [{ op: 'set', field: 'creditLimit', type: 'number' }] });
        const overrides = await ok('ui_model_write', { model: 'member', extends: 'party', operations: [{ op: 'set', field: 'name', type: 'string', required: true }] });
        await ok('ui_lens_write', { name: 'member-to-party', lens: { from: 'member', to: 'party', operations: { dropNickname: { op: 'remove', field: 'nickname' } } } });
        const revision = (await ok('ui_get', { kind: 'models', name: 'member' }))['revision'];
        const lensed = await ok('ui_model_write', { model: 'member', expectedRevision: revision, summary: 'A member' });

        // Assert
        expect(adds['warnings']).toEqual([]);
        expect(JSON.stringify(overrides)).toContain('SUI-MODEL-SUBSTITUTE');
        expect(JSON.stringify(lensed)).not.toContain('SUI-MODEL-SUBSTITUTE');
    });

    it('should check the records of an extension against the base with its fields', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string', required: true }] });
        await ok('ui_model_write', { model: 'customer', extends: 'party', operations: [{ op: 'set', field: 'creditLimit', type: 'number' }] });

        // Act
        const good = await call(harness.client, 'ui_data_write', { dataset: 'customers', model: 'customer', operations: [{ op: 'set', path: 'c1', value: { name: 'Ana', creditLimit: 10 } }] });
        const bad = await call(harness.client, 'ui_data_write', { dataset: 'customers', operations: [{ op: 'set', path: 'c2', value: { creditLimit: 5 } }] });

        // Assert
        expect(good.isError).toBeFalsy();
        expect(JSON.stringify(bad.body)).toContain('Field \\"name\\" of record \\"c2\\" does not fit its model: is required');
    });
});

describe('ui_reference_write, ui_lens_write and ui_lens_apply', () => {
    it('should write a reference set and a lens, and map a dataset through the lens without writing', async () => {
        // Arrange
        await ok('ui_reference_write', { name: 'length-units', reference: LENGTH });
        await ok('ui_model_write', { model: 'board', operations: [{ op: 'set', field: 'length', type: 'quantity', units: 'length-units' }] });
        await ok('ui_data_write', { dataset: 'boards', model: 'board', operations: [{ op: 'set', path: 'b1', value: { length: { value: 2, unit: 'm' } } }] });
        await ok('ui_lens_write', {
            name: 'board-in-cm',
            lens: { from: 'board', to: 'board', operations: { toCentimetres: { op: 'convert', field: 'length', units: 'length-units', to: 'cm' }, renameLength: { op: 'rename', field: 'length', to: 'size' } } }
        });

        // Act
        const applied = await ok('ui_lens_apply', { lens: 'board-in-cm', dataset: 'boards' });

        // Assert
        expect(applied).toEqual({ records: { b1: { size: { value: 200, unit: 'cm' } } }, errors: [] });
        expect(await value('data', 'boards')).toEqual({ model: 'board', records: { b1: { length: { value: 2, unit: 'm' } } } });
    });

    it('should warn when written of a sample record of the source that the lens turns into one its target refuses', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'person', operations: [{ op: 'set', field: 'name', type: 'string' }, { op: 'set', field: 'email', type: 'string' }] });
        await ok('ui_model_write', { model: 'account', operations: [{ op: 'set', field: 'login', type: 'string', required: true }] });
        await ok('ui_data_write', {
            dataset: 'people',
            model: 'person',
            operations: [{ op: 'set', path: 'p1', value: { name: 'Ana', email: 'ana@example.test' } }, { op: 'set', path: 'p2', value: { name: 'Bo' } }]
        });

        // Act
        const written = await ok('ui_lens_write', {
            name: 'person-to-account',
            lens: { from: 'person', to: 'account', operations: { login: { op: 'rename', field: 'email', to: 'login' }, dropName: { op: 'remove', field: 'name' } } }
        });

        // Assert
        const warnings = written['partWarnings'] as Array<{ code: string; message: string }>;
        expect(warnings.map((warning) => warning.code)).toEqual(['SUI-LENS-SAMPLE']);
        expect(warnings[0]?.message).toContain('record "p2" of the dataset people');
    });

    it('should refuse a reference set with an integer-like code and a lens with an unknown step', async () => {
        // Act
        const set = await call(harness.client, 'ui_reference_write', { name: 'bad', reference: { values: { '1': { label: 'One' } } } });
        const lens = await call(harness.client, 'ui_lens_write', { name: 'bad', lens: { from: 'a', to: 'b', operations: { explode: { op: 'explode', field: 'x' } } } });

        // Assert
        expect(set.body['error']).toBe('invalid-reference');
        expect(lens.body['error']).toBe('invalid-lens');
    });
});

describe('ui_bundle_write', () => {
    it('should write a bundle naming parts the owner has, find it by its title, and list its parts as users', async () => {
        // Arrange
        await ok('ui_reference_write', { name: 'length-units', reference: LENGTH });
        await ok('ui_model_write', { model: 'board', operations: [{ op: 'set', field: 'length', type: 'quantity', units: 'length-units' }] });
        const bundle = { title: 'Surfboard workshop', summary: 'Boards and their lengths', sources: ['A shaping handbook'], fits: { form: ['enterprise'] }, parts: { models: ['board'], references: ['length-units'] } };

        // Act
        const written = await ok('ui_bundle_write', { name: 'surf.board.bundle', bundle });
        const hits = (await ok('ui_parts_search', { need: 'surfboard workshop' }))['hits'] as Array<Record<string, unknown>>;
        const deleted = await call(harness.client, 'ui_delete', { kind: 'models', name: 'board', expectedRevision: 1 });

        // Assert
        expect([written['created'], written['revision']]).toEqual([true, 1]);
        expect(await value('bundles', 'surf.board.bundle')).toEqual(bundle);
        expect(hits[0]).toMatchObject({ kind: 'bundles', name: 'surf.board.bundle' });
        expect(deleted.body).toMatchObject({ error: 'in-use', users: [{ kind: 'bundles', name: 'surf.board.bundle' }] });
    });

    it('should refuse a bundle naming a part the owner lacks, a nested bundle and an unknown kind', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'board', operations: [{ op: 'set', field: 'name', type: 'string' }] });

        // Act
        const missing = await call(harness.client, 'ui_bundle_write', { name: 'surf.board.bundle', bundle: { title: 'Boards', summary: 'Boards', sources: [], parts: { models: ['board', 'fin'] } } });
        const shape = await call(harness.client, 'ui_bundle_write', { name: 'surf.board.bundle', bundle: { title: 'Boards', summary: 'Boards', sources: [], parts: { bundles: ['surf.fin.bundle'], widgets: ['x'] } } });

        // Assert
        expect(missing.body['error']).toBe('invalid-bundle');
        expect((missing.body['errors'] as Array<{ code: string; message: string }>).map((error) => [error.code, error.message])).toEqual([
            ['SUI-BUNDLE-PART', 'Bundle at $.parts.models names "fin", which the owner has no part of in models']
        ]);
        expect((shape.body['errors'] as Array<{ code: string }>).map((error) => error.code)).toEqual(['SUI-BUNDLE-SHAPE', 'SUI-BUNDLE-SHAPE']);
    });
});

describe('ui_prompt_write', () => {
    it('should write a prompt naming its answer model, keep it whole, and make the model in use by it', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'parcel', operations: [{ op: 'set', field: 'title', type: 'string', required: true }] });
        const prompt = { summary: 'Titles a parcel', instructions: 'Give the parcel a short title.', answer: 'parcel', model: 'fast' };

        // Act
        const written = await ok('ui_prompt_write', { name: 'title-parcel', prompt });
        const deleted = await call(harness.client, 'ui_delete', { kind: 'models', name: 'parcel', expectedRevision: 1 });

        // Assert
        expect([written['created'], written['revision']]).toEqual([true, 1]);
        expect(await value('prompts', 'title-parcel')).toEqual(prompt);
        expect(deleted.body).toMatchObject({ error: 'in-use', users: [{ kind: 'prompts', name: 'title-parcel' }] });
    });

    it('should refuse a prompt without instructions and one whose answer model has a field a model cannot answer, and warn of an unknown model', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'place', operations: [{ op: 'set', field: 'where', type: 'object' }] });

        // Act
        const empty = await call(harness.client, 'ui_prompt_write', { name: 'empty', prompt: { instructions: '' } });
        const nested = await call(harness.client, 'ui_prompt_write', { name: 'nested', prompt: { instructions: 'Where is it?', answer: 'place' } });
        const unknown = await ok('ui_prompt_write', { name: 'unknown', prompt: { instructions: 'What is it?', answer: 'thing' } });

        // Assert
        expect([empty.body['error'], nested.body['error']]).toEqual(['invalid-prompt', 'invalid-prompt']);
        expect((nested.body['errors'] as Array<{ code: string; message: string }>).map((error) => error.code)).toEqual(['SUI-PROMPT-SHAPE']);
        expect(JSON.stringify(unknown)).toContain('SUI-PROMPT-REFERENCE');
    });
});

describe('ui_version', () => {
    it('should plan and publish 1.0.0, then a minor release for an optional field and a major one for a removed field', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });

        // Act
        const plan = await ok('ui_version', { kind: 'models', name: 'party' });
        const first = await ok('ui_version', { kind: 'models', name: 'party', publish: true });
        await ok('ui_model_write', { model: 'party', expectedRevision: first['revision'], operations: [{ op: 'set', field: 'email', type: 'string' }] });
        const minor = await ok('ui_version', { kind: 'models', name: 'party', publish: true });
        await ok('ui_model_write', { model: 'party', expectedRevision: minor['revision'], operations: [{ op: 'remove', field: 'name' }] });
        const major = await ok('ui_version', { kind: 'models', name: 'party' });

        // Assert
        expect([plan['version'], plan['released'], plan['first'], plan['bump'], first['version'], first['released']]).toEqual(['1.0.0', false, true, undefined, '1.0.0', true]);
        expect([minor['version'], minor['bump']]).toEqual(['1.1.0', 'minor']);
        expect([major['version'], major['bump']]).toEqual(['2.0.0', 'major']);
        expect(String(first['hash'])).toMatch(/^sha256:[0-9a-f]{64}$/);
    });

    it('should give a derived part <base>+<owner>.1 and refuse a base without an exact version', async () => {
        // Arrange
        await ok('ui_reference_write', { name: 'status', reference: { values: { active: { label: 'Active' } } } });

        // Act
        const derived = await ok('ui_version', { kind: 'references', name: 'status', base: 'library.reference.universal.status.status@1.2.0', owner: 'acme' });
        const refused = await call(harness.client, 'ui_version', { kind: 'references', name: 'status', base: 'library.reference.universal.status.status@^1.0.0', owner: 'acme' });

        // Assert
        expect(derived['version']).toBe('1.2.0+acme.1');
        expect([refused.body['error'], refused.body['argument']]).toEqual(['invalid-argument', 'base']);
    });

    it('should name owner as the argument when a derived release has none', async () => {
        // Arrange
        await ok('ui_reference_write', { name: 'status', reference: { values: { active: { label: 'Active' } } } });

        // Act
        const refused = await call(harness.client, 'ui_version', { kind: 'references', name: 'status', base: 'library.reference.universal.status.status@1.2.0' });

        // Assert
        expect([refused.body['error'], refused.body['argument']]).toEqual(['invalid-argument', 'owner']);
    });

    it('should release a part of any kind, and refuse to publish one that names a model the owner lacks', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });
        await ok('ui_data_write', { dataset: 'parties', model: 'party', operations: [{ op: 'set', path: 'c1', value: { name: 'Ana' } }] });
        await ok('ui_model_write', { model: 'order', operations: [{ op: 'set', field: 'customer', type: 'reference', model: 'client' }] });

        // Act
        const dataset = await ok('ui_version', { kind: 'data', name: 'parties', publish: true });
        const planned = await ok('ui_version', { kind: 'models', name: 'order' });
        const refused = await call(harness.client, 'ui_version', { kind: 'models', name: 'order', publish: true });

        // Assert
        expect([dataset['version'], dataset['released'], (await value('data', 'parties'))['@version'] !== undefined]).toEqual(['1.0.0', true, true]);
        expect(planned['version']).toBe('1.0.0');
        expect([refused.body['error'], refused.body['missing']]).toEqual(['missing-parts', [{ kind: 'models', name: 'client' }]]);
    });

    it("should refuse an extension whose range the base's release is not in, and a @version that is not one", async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });
        await ok('ui_version', { kind: 'models', name: 'party', publish: true });
        const party = await value('models', 'party');
        const version = party['@version'] as Record<string, unknown>;

        // Act
        const outOfRange = await call(harness.client, 'ui_model_write', { model: 'customer', extends: 'party@^2.0.0', operations: [{ op: 'set', field: 'tier', type: 'string' }] });
        const inRange = await call(harness.client, 'ui_model_write', { model: 'member', extends: 'party@^1.0.0', operations: [{ op: 'set', field: 'tier', type: 'string' }] });
        const tampered = await call(harness.client, 'ui_reference_write', {
            name: 'status',
            reference: { values: { active: { label: 'Active' } }, '@version': { ...version, released: { values: { active: { label: 'Active' } } } } }
        });

        // Assert
        expect(JSON.stringify(outOfRange.body)).toContain("the base's released version is not in the range");
        expect(inRange.isError).toBeFalsy();
        expect(JSON.stringify(tampered.body)).toContain('SUI-VERSION-SHAPE');
    });
});

describe('sensitive fields and composed sources', () => {
    it("should refuse a sensitive field's value in a dataset's records", async () => {
        // Arrange
        await ok('ui_model_write', { model: 'person', operations: [{ op: 'set', field: 'name', type: 'string' }, { op: 'set', field: 'taxId', type: 'string', sensitive: true }] });

        // Act
        const refused = await call(harness.client, 'ui_data_write', { dataset: 'people', model: 'person', operations: [{ op: 'set', path: 'p1', value: { name: 'Ana', taxId: 'X-1' } }] });
        const kept = await call(harness.client, 'ui_data_write', { dataset: 'people', model: 'person', operations: [{ op: 'set', path: 'p1', value: { name: 'Ana' } }] });

        // Assert
        expect(JSON.stringify(refused.body)).toContain('SUI-MODEL-SENSITIVE');
        expect(kept.isError).toBeFalsy();
    });

    it('should refuse a composed model whose join is not a reference to the joined model, or whose from names no field', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });
        await ok('ui_model_write', { model: 'order', operations: [{ op: 'set', field: 'customer', type: 'string' }, { op: 'set', field: 'total', type: 'number' }] });
        await ok('ui_data_write', { dataset: 'parties', model: 'party', operations: [{ op: 'set', path: 'c1', value: { name: 'Ana' } }] });
        await ok('ui_data_write', { dataset: 'orders', model: 'order', operations: [{ op: 'set', path: 'o1', value: { customer: 'c1', total: 12 } }] });

        // Act
        const refused = await call(harness.client, 'ui_model_write', {
            model: 'order-view',
            composes: { order: { model: 'order', dataset: 'orders' }, customer: { model: 'party', dataset: 'parties', join: 'order.customer' } },
            operations: [{ op: 'set', field: 'customerName', type: 'string', from: 'customer.fullName' }]
        });

        // Assert
        const text = JSON.stringify(refused.body);
        expect(text).toContain('is not a reference field to party');
        expect(text).toContain('customer has no field fullName');
    });
});

describe('ui_parts_search and ui_model_records', () => {
    it('should find models, reference sets and lenses by need', async () => {
        // Arrange
        await ok('ui_reference_write', { name: 'length-units', reference: LENGTH });
        await ok('ui_model_write', { model: 'party', summary: 'A person or an organization', purposes: ['keep the people and companies an owner deals with'], operations: [{ op: 'set', field: 'name', type: 'string' }] });

        // Act
        const people = await ok('ui_parts_search', { need: 'the people a company deals with' });
        const units = await ok('ui_parts_search', { need: 'units of length', kinds: ['references'] });

        // Assert
        expect((people['hits'] as { name: string }[])[0]?.name).toBe('party');
        expect((units['hits'] as { kind: string; name: string }[]).map((hit) => `${hit.kind}/${hit.name}`)).toEqual(['references/length-units']);
    });

    it('should compute the records of a composed model from its sources and refuse a dataset of it', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });
        await ok('ui_model_write', { model: 'order', operations: [{ op: 'set', field: 'customer', type: 'reference', model: 'party' }, { op: 'set', field: 'total', type: 'number' }] });
        await ok('ui_data_write', { dataset: 'parties', model: 'party', operations: [{ op: 'set', path: 'c1', value: { name: 'Ana' } }] });
        await ok('ui_data_write', { dataset: 'orders', model: 'order', operations: [{ op: 'set', path: 'o1', value: { customer: 'c1', total: 12 } }] });
        await ok('ui_model_write', {
            model: 'order-view',
            composes: { order: { model: 'order', dataset: 'orders' }, customer: { model: 'party', dataset: 'parties', join: 'order.customer' } },
            operations: [
                { op: 'set', field: 'customerName', type: 'string', from: 'customer.name' },
                { op: 'set', field: 'withTax', type: 'number', expression: '$.order.total * 1.5' }
            ]
        });

        // Act
        const read = await ok('ui_model_records', { model: 'order-view' });
        const stored = await call(harness.client, 'ui_data_write', { dataset: 'views', model: 'order-view', operations: [{ op: 'set', path: 'v1', value: {} }] });

        // Assert
        expect(read['records']).toEqual({ o1: { customerName: 'Ana', withTax: 18 } });
        expect(JSON.stringify(stored.body)).toContain('is a composed model');
    });
});

describe('ui_rename over the library parts', () => {
    it('should retarget an extension base, a composed source and its dataset', async () => {
        // Arrange
        await ok('ui_model_write', { model: 'party', operations: [{ op: 'set', field: 'name', type: 'string' }] });
        await ok('ui_data_write', { dataset: 'parties', model: 'party', operations: [{ op: 'set', path: 'c1', value: { name: 'Ana' } }] });
        await ok('ui_model_write', { model: 'customer', extends: 'party', operations: [{ op: 'set', field: 'creditLimit', type: 'number' }] });
        await ok('ui_model_write', { model: 'party-view', composes: { party: { model: 'party', dataset: 'parties' } }, operations: [{ op: 'set', field: 'title', type: 'string', from: 'party.name' }] });

        // Act
        await ok('ui_rename', { kind: 'models', name: 'party', to: 'person', expectedRevision: 1 });
        await ok('ui_rename', { kind: 'data', name: 'parties', to: 'people', expectedRevision: 2 });

        // Assert
        expect((await value('models', 'customer'))['extends']).toBe('person');
        expect((await value('models', 'party-view'))['composes']).toEqual({ party: { model: 'person', dataset: 'people' } });
        expect((await ok('ui_model_records', { model: 'party-view' }))['records']).toEqual({ c1: { title: 'Ana' } });
    });
});
