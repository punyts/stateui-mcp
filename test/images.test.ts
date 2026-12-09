import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { IMAGES_OWNER_ID, seedReleaseProblem, starterId } from '@punyts/statenet/stateui';
import { decodeImage } from '@punyts/stateui-app/core';
import type { RasterImage } from '@punyts/stateui-app/core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { IMAGE_RECORD, imagePartName, imageSeed, nodeCompressor, readManifest } from '../scripts/buildImageSeed.mjs';
import { GENERATOR_NAMES, generatePixels } from '../scripts/images/generate.mjs';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

/** The image record of a dataset namespace */
function recordOf(state: Record<string, unknown>): Record<string, unknown> {
    return ((state['data'] as { records: Record<string, Record<string, unknown>> }).records)[IMAGE_RECORD]!;
}

describe('the images org seed', () => {
    it('should be the build of the manifest sample images (npm run images:sample after changing them)', async () => {
        // Arrange
        const built = await imageSeed({ sample: true });

        // Act
        const committed = await readSeed(seedDirOf(SEED_OWNERS.images));

        // Assert
        expect(committed.map(({ path }) => path).sort()).toEqual(built.map(({ path }) => path).sort());
        const byPath = new Map(built.map((namespace) => [namespace.path, namespace.state]));
        for (const namespace of committed) expect(namespace.state, namespace.path).toEqual(byPath.get(namespace.path));
    });

    it('should hold the pixels of each sample recipe, and give every part its starter id and a valid release', async () => {
        // Arrange
        const manifest = await readManifest();
        const samples = manifest.images.filter((image) => image.sample === true);

        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.images));

        // Assert
        expect(samples.length).toBeGreaterThan(1);
        for (const namespace of seed) {
            const header = namespace.state['@part'] as { id: string; kind: string };
            expect(header.id, namespace.path).toBe(starterId(`${header.kind}/${namespace.path.split('/')[1]}`));
            expect(seedReleaseProblem(namespace), namespace.path).toBeUndefined();
        }
        for (const image of samples) {
            const namespace = seed.find(({ path }) => path === `data/${imagePartName(image, manifest)}`);
            const record = recordOf(namespace!.state as Record<string, unknown>);
            const pixels = await decodeImage(record as unknown as RasterImage, nodeCompressor());
            expect(Buffer.from(pixels).equals(Buffer.from(generatePixels(image.make, image.width, image.height))), image.name).toBe(true);
            expect(record).toMatchObject({ title: image.title, alt: image.alt, licence: 'CC0-1.0', credit: image.credit, width: image.width, height: image.height });
        }
    });

    it('should give every manifest image a known generator, a pack, a source and the CC0 licence', async () => {
        // Act
        const manifest = await readManifest();

        // Assert
        expect(Object.keys(manifest.packs).sort()).toEqual(['backgrounds', 'patterns', 'textures']);
        for (const image of manifest.images) {
            expect(GENERATOR_NAMES, image.name).toContain(image.make.generator);
            expect(image, image.name).toMatchObject({ licence: 'CC0-1.0', credit: 'Magnetic' });
            expect(image.source, image.name).not.toBe('');
            expect(image.tags.length, image.name).toBeGreaterThan(2);
            expect(image.purposes.length, image.name).toBeGreaterThan(1);
        }
    });
});

describe('the images org in the library', () => {
    let data: TempData;
    let harness: InMemoryHarness;

    beforeEach(async () => {
        data = await tempData();
        harness = await inMemoryHarness(data.dir);
        const install = harness.services.installSeedOwner;
        if (install === undefined) throw new Error('The services install no seed owners');
        await install(IMAGES_OWNER_ID, async () => readSeed(seedDirOf(SEED_OWNERS.images)));
    });

    afterEach(async () => {
        await harness.close();
        await data.cleanup();
    });

    it('should find an image by its alt text and tags in a library search', async () => {
        // Act
        const result = await call(harness.client, 'ui_parts_search', { need: 'black and white checkerboard', library: true });

        // Assert
        expect(result.isError).toBeFalsy();
        const hits = result.body['hits'] as Array<Record<string, unknown>>;
        expect(hits[0]).toMatchObject({ kind: 'data', name: 'universal.pattern.checkerboard', from: 'universal.pattern.checkerboard@1.0.0' });
    });

    it('should take a pack with its model and images', async () => {
        // Act
        const taken = await call(harness.client, 'ui_version', { take: 'copy', from: 'images.bundle.universal.patterns.bundle@^1.0.0' });
        const image = await call(harness.client, 'ui_get', { kind: 'data', name: 'universal.pattern.polkaDots' });

        // Assert
        expect(taken.isError, JSON.stringify(taken.body)).toBeFalsy();
        const names = (taken.body['parts'] as Array<{ kind: string; name: string }>).map((part) => `${part.kind}/${part.name}`);
        expect(names).toEqual(expect.arrayContaining(['bundles/universal.patterns.bundle', 'models/universal.media.image', 'data/universal.pattern.polkaDots']));
        expect(image.isError).toBeFalsy();
        expect(taken.body['credit']).toBe('Magnetic, CC0-1.0');
    });
});
