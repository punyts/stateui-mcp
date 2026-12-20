import { join } from 'node:path';
import { readSeed, SEED_DIR, SEED_OWNERS } from '@punyts/statenet';
import { seedReleaseProblem, starterId } from '@punyts/statenet/stateui';
import { isRigFamily, rigClipIssues, rigSkinIssues } from '@punyts/stateui-app/core';
import type { JsonValue } from '@punyts/stateui-app/core';
import { describe, expect, it } from 'vitest';
import { components, FAMILIES, KITS, sceneParts } from '../scripts/scene/index.mjs';

/** The kind of a seed folder */
const KIND_OF: Record<string, string> = { bundle: 'bundles', component: 'components', data: 'data', logic: 'logic', model: 'models' };

describe('the universal org seed', () => {
    it('should hold every part the sources make, with its starter id and a release of its content (npm run scene:build)', async () => {
        // Arrange
        const parts = sceneParts();

        // Act
        const seed = await readSeed(join(SEED_DIR, SEED_OWNERS.universal));

        // Assert
        const stored = seed.map((namespace) => {
            const [folder, name] = namespace.path.split('/');
            return `${KIND_OF[folder ?? ''] ?? folder}/${name}`;
        });
        expect(stored.sort()).toEqual(parts.map((part) => `${part.kind}/${part.name}`).sort());
        for (const namespace of seed) {
            const header = namespace.state['@part'] as { id: string; kind: string };
            expect(header.id, namespace.path).toBe(starterId(`${header.kind}/${namespace.path.split('/')[1]}`));
            expect(seedReleaseProblem(namespace), namespace.path).toBeUndefined();
        }
    });

    it('should give each figure its family\'s bones and each clip only bones of its family', () => {
        // Act
        const families = FAMILIES.map(({ family, module }) => ({ family, module }));

        // Assert
        expect(families.map(({ family }) => family)).toEqual(['biped', 'quadruped', 'bird', 'chain', 'hand', 'arm']);
        for (const { family, module } of families) {
            if (!isRigFamily(family)) throw new Error(`${family} is not a rig family`);
            expect(module.figures.length, family).toBeGreaterThan(0);
            for (const figure of module.figures) {
                const body = (figure.tree['children'] as Record<string, Record<string, JsonValue>>)['body'];
                expect(figure.rig, figure.name).toBe(family);
                expect(rigSkinIssues(family, body?.['skin']), figure.name).toEqual([]);
            }
            for (const [name, clip] of Object.entries(module.clips)) {
                expect(clip.rig, name).toBe(family);
                expect(rigClipIssues(family, clip.keys as JsonValue), `${family} ${name}`).toEqual([]);
            }
        }
    });

    it('should name every part universal.<subject>.<name>, colour it with theme tokens only and give each socket facing a unit direction', () => {
        // Arrange
        const literal = /^(#|rgb|hsl)/;
        const colours = (node: unknown, found: string[] = []): string[] => {
            if (typeof node !== 'object' || node === null) return found;
            for (const [key, value] of Object.entries(node)) {
                if (key === 'color' && typeof value === 'string') found.push(value);
                else colours(value, found);
            }
            return found;
        };

        // Act
        const parts = components();

        // Assert
        expect(KITS.map(({ kit }) => kit)).toEqual(['room', 'furniture', 'outdoor', 'play', 'mechanisms']);
        for (const part of parts) {
            expect(part.name).toMatch(/^universal\.[a-z0-9]+\.[a-zA-Z0-9]+$/);
            expect(part.category, part.name).toBe('graphics');
            expect(colours(part.tree).filter((colour) => literal.test(colour)), part.name).toEqual([]);
        }
        const sockets = KITS.flatMap(({ props }) => props.flatMap((part) => Object.entries(part.sockets ?? {}).map(([name, socket]) => [`${part.name} ${name}`, socket as { facing?: number[] }] as const)));
        expect(sockets.length).toBeGreaterThan(40);
        for (const [name, socket] of sockets) if (socket.facing !== undefined) expect(Math.hypot(...socket.facing), name).toBeCloseTo(1, 6);
    });
});
