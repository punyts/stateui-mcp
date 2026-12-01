import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import type { Seed } from '@punyts/statenet';
import { describe, expect, it } from 'vitest';
import { localeOperations, SYSTEM_PAGES, systemSeed } from '../scripts/buildSystemSeed.mjs';
import { starterId } from '../src/domain/starterId.js';

describe('the system seed', () => {
    it('should match the pages the system sources build (run npm run system:build after changing them)', async () => {
        // Arrange
        const built = (await systemSeed()) as Seed;

        // Act
        const committed = await readSeed(seedDirOf(SEED_OWNERS.system));

        // Assert
        expect(committed.map((namespace) => namespace.path)).toEqual(built.map((namespace) => namespace.path).sort());
        for (const namespace of built) expect(committed.find((candidate) => candidate.path === namespace.path)?.state, namespace.path).toEqual(namespace.state);
    }, 60_000);

    it('should give every part of the system seed the starter id of its kind and name', async () => {
        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.system));

        // Assert
        expect(seed.length).toBeGreaterThan(0);
        for (const namespace of seed) {
            const header = namespace.state['@part'] as { id: string; kind: string };
            expect(header.id, namespace.path).toBe(starterId(`${header.kind}/${namespace.path.split('/')[1]}`));
        }
    });

    it('should translate every content text of each page into German, French and Spanish', () => {
        // Arrange
        const texts = (tree: unknown, path = 'root'): string[] => {
            if (typeof tree !== 'object' || tree === null) return [];
            return Object.entries(tree).flatMap(([key, value]) =>
                key.startsWith('_') && typeof value === 'string' ? [`${path}.${key}`] : key.startsWith('<-') || key === 'on' ? [] : texts(value, `${path}.${key}`)
            );
        };

        // Act
        const pages = SYSTEM_PAGES().map((page) => ({ name: page.name, all: texts(page.create['home']), languages: ['de', 'fr', 'es'].map((language) => localeOperations(page.create['home'], language).map((operation) => operation.path)) }));

        // Assert
        for (const page of pages) for (const translated of page.languages) expect(translated, page.name).toEqual(page.all);
    });
});
