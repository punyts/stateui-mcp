import { createMemoryEpochStorage } from '@punyts/state-sync/authority';
import type { EpochStorage } from '@punyts/state-sync/authority';
import { afterEach, describe, expect, it } from 'vitest';
import { PartsUnavailableError } from '../../application/ports/UiPartRepository.js';
import type { UiPartBodies } from '../../domain/UiPart.js';
import { createStatenetParts } from '../../config/statenetParts.js';
import { INDEX_DERIVED, PART_HEADER_FIXED } from './PartNamespaces.js';

const MODEL: UiPartBodies['models'] = { fields: { title: { type: 'string' } } } as UiPartBodies['models'];

const closers: Array<() => Promise<void>> = [];

afterEach(async () => {
    await Promise.all(closers.splice(0).map((close) => close()));
});

function parts(storage?: EpochStorage): ReturnType<typeof createStatenetParts> {
    const made = createStatenetParts(storage === undefined ? {} : { storage });
    closers.push(() => made.close());
    return made;
}

describe('StatenetPartRepository', () => {
    it('should throw PartsUnavailableError when a write did not reach storage, rather than report it written', async () => {
        // Arrange
        const memory = createMemoryEpochStorage();
        let failing = false;
        const storage: EpochStorage = {
            load: (address) => memory.load(address),
            save: (address, stored, epoch) => (failing && address.includes('/model/') ? Promise.reject(new Error('disk full')) : memory.save(address, stored, epoch))
        };
        const made = parts(storage);
        await made.parts.create({ kind: 'models', name: 'product', body: MODEL });
        failing = true;

        // Act
        const written = made.parts.write('models', 'product', { fields: { name: { type: 'string' } } } as UiPartBodies['models'], 1);

        // Assert
        await expect(written).rejects.toBeInstanceOf(PartsUnavailableError);
    });

    it("should refuse a write to the part index and to a part's @part header", async () => {
        // Arrange
        const made = parts();
        await made.parts.create({ kind: 'models', name: 'product', body: MODEL });

        // Act
        const index = await made.node.write(made.namespaces.indexAddress(), { id: 'forged-index', base: 0, path: '$.forged', op: 'set', value: true });
        const header = await made.node.write('owner/model/product', { id: 'forged-header', base: 1, path: '$.@part.kind', op: 'set', value: 'data' });

        // Assert
        expect(index).toMatchObject({ result: 'rejected', reason: INDEX_DERIVED });
        expect(header).toMatchObject({ result: 'rejected', reason: PART_HEADER_FIXED });
        expect((await made.parts.list('models')).map((part) => part.name)).toEqual(['product']);
    });

    it('should rebuild the part index from the stored parts when a node starts without it', async () => {
        // Arrange
        const storage = createMemoryEpochStorage();
        const first = parts(storage);
        await first.parts.create({ kind: 'models', name: 'product', body: MODEL });
        await first.parts.create({ kind: 'themes', name: 'night', body: { tokens: {} } as never });
        await first.close();
        await storage.save('owner/system/parts', { state: {}, revision: 99, log: [], applied: [], serial: 99 } as never, 1);

        // Act
        const second = parts(storage);
        const models = await second.parts.list('models');
        const themes = await second.parts.list('themes');

        // Assert
        expect(models.map((part) => part.name)).toEqual(['product']);
        expect(themes.map((part) => part.name)).toEqual(['night']);
    });

    it('should create every part of a batch or none, and keep the stored @version without its revision on a rename', async () => {
        // Arrange
        const made = parts();
        await made.parts.create({ kind: 'models', name: 'order', body: MODEL });
        await made.parts.create({ kind: 'themes', name: 'day', body: { tokens: {}, '@version': { version: '1.0.0', revision: 3 } } as never });

        // Act
        const refused = await made.parts.createAll([
            { kind: 'models', name: 'product', body: MODEL },
            { kind: 'models', name: 'order', body: MODEL }
        ]);
        const created = await made.parts.createAll([
            { kind: 'models', name: 'product', body: MODEL },
            { kind: 'models', name: 'price', body: MODEL }
        ]);
        await made.parts.rename('themes', 'day', 'morning');

        // Assert
        expect(refused).toEqual({ kind: 'duplicate-name', part: { kind: 'models', name: 'order' } });
        expect(created.kind).toBe('created');
        expect((await made.parts.list('models')).map((part) => part.name)).toEqual(['order', 'price', 'product']);
        expect(((await made.parts.findByName('themes', 'morning'))?.body as unknown as Record<string, unknown>)['@version']).toEqual({ version: '1.0.0' });
    });
});
