import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { seedReleaseProblem, starterId } from '@punyts/statenet/stateui';
import { partContent } from '@punyts/stateui-app/core';
import type { JsonObject } from '@punyts/stateui-app/core';
import { describe, expect, it } from 'vitest';
import { shapeBundles } from '../scripts/buildShapeSeed.mjs';
import { NOTATIONS, shapeParts } from '../scripts/shapes/index.mjs';

/** A seed namespace's part body, without its header */
function bodyOf(state: JsonObject): JsonObject {
    const body: JsonObject = {};
    for (const [key, value] of Object.entries(state)) if (key !== '@part') body[key] = value;
    return partContent(body);
}

describe('the shapes org seed', () => {
    it('should be the build of the notations as they are (npm run shapes:build after changing them)', async () => {
        // Arrange
        const parts = shapeParts();
        const bundles = shapeBundles();

        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.shapes));
        const stored = new Map(seed.map((namespace) => [namespace.path.split('/')[1], bodyOf(namespace.state)]));

        // Assert
        expect([...stored.keys()].sort()).toEqual([...parts, ...bundles].map((part) => part.name).sort());
        for (const part of parts) {
            const { name, ...body } = part;
            expect(stored.get(name), name).toEqual(body);
        }
        for (const bundle of bundles) expect(stored.get(bundle.name), bundle.name).toEqual(bundle.body);
    });

    it('should give every shape and pack its starter id and a release whose hash is that of its content', async () => {
        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.shapes));

        // Assert
        expect(seed.length).toBeGreaterThan(300);
        for (const namespace of seed) {
            const header = namespace.state['@part'] as { id: string; kind: string };
            const kind = namespace.path.startsWith('bundle/') ? 'bundles' : 'components';
            expect(header, namespace.path).toMatchObject({ kind, id: starterId(`${kind}/${namespace.path.split('/')[1]}`) });
            expect(seedReleaseProblem(namespace), namespace.path).toBeUndefined();
        }
    });

    it('should draw every shape round its origin from a body group and a label, in theme colours only', () => {
        // Arrange
        const literal = /^(#|rgb|hsl)/;
        const colours = (node: unknown, found: string[] = []): string[] => {
            if (typeof node !== 'object' || node === null) return found;
            for (const [key, value] of Object.entries(node)) {
                if ((key === 'fill' || key === 'stroke') && typeof value === 'string') found.push(value);
                else colours(value, found);
            }
            return found;
        };

        // Act
        const parts = shapeParts();

        // Assert
        expect(NOTATIONS).toHaveLength(18);
        for (const part of parts) {
            const children = part.tree['children'] as Record<string, { component: string; anchors?: Record<string, unknown> }>;
            expect([part.tree['component'], children['body']?.component, children['label']?.component], part.name).toEqual(['drawGroup', 'drawGroup', 'drawText']);
            expect(part.name, part.name).toMatch(/^universal\.[a-z0-9]+\.[a-zA-Z0-9]+$/);
            expect(colours(part.tree).filter((colour) => literal.test(colour)), part.name).toEqual([]);
            expect(part.category).toBe('graphics');
            expect(Object.keys(children['body']?.anchors ?? {}).length, part.name).toBeGreaterThan(0);
        }
    });
});
