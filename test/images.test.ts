import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { IMAGES_OWNER_ID, seedReleaseProblem, starterId } from '@punyts/statenet/stateui';
import { decodeImage } from '@punyts/stateui-app/core';
import type { RasterImage } from '@punyts/stateui-app/core';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { IMAGE_RECORD, imagePartName, imageSeed, isSourced, nodeCompressor, readManifest } from '../scripts/buildImageSeed.mjs';
import type { ManifestImage } from '../scripts/buildImageSeed.mjs';
import { GENERATOR_NAMES, generatePixels } from '../scripts/images/generate.mjs';
import { fetchSource, lookUpSource, SourceRefused } from '../scripts/images/sources.mjs';
import type { Fetcher } from '../scripts/images/sources.mjs';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

/** The image record of an image asset's namespace */
function recordOf(state: Record<string, unknown>): Record<string, unknown> {
    return (state['records'] as Record<string, Record<string, unknown>>)[IMAGE_RECORD]!;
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
            const namespace = seed.find(({ path }) => path === `asset/${imagePartName(image, manifest)}`);
            const record = recordOf(namespace!.state as Record<string, unknown>);
            const pixels = await decodeImage(record as unknown as RasterImage, nodeCompressor());
            expect(Buffer.from(pixels).equals(Buffer.from(generatePixels(image.make!, image.width!, image.height!))), image.name).toBe(true);
            expect(record).toMatchObject({ title: image.title, alt: image.alt, licence: 'CC0-1.0', credit: image.credit, width: image.width, height: image.height });
        }
    });

    it('should give every generated image a known generator, a pack, a source and the CC0 licence', async () => {
        // Act
        const manifest = await readManifest();

        // Assert
        expect(Object.keys(manifest.packs).sort()).toEqual(['backgrounds', 'patterns', 'photos', 'textures']);
        for (const image of manifest.images.filter((each) => !isSourced(each))) {
            expect(GENERATOR_NAMES, image.name).toContain(image.make!.generator);
            expect(image, image.name).toMatchObject({ licence: 'CC0-1.0', credit: 'Magnetic' });
            expect(image.source, image.name).not.toBe('');
            expect(image.tags.length, image.name).toBeGreaterThan(2);
            expect(image.purposes.length, image.name).toBeGreaterThan(1);
        }
    });
});

describe('the photos taken from collections', () => {
    let cacheDir: string;

    beforeEach(async () => {
        cacheDir = await mkdtemp(join(tmpdir(), 'punyts-images-'));
    });

    afterEach(async () => {
        await rm(cacheDir, { recursive: true, force: true });
    });

    /** A fetch that answers each URL from a table, JSON or image bytes, and records what was asked */
    function fakeFetch(answers: Record<string, unknown>): { fetcher: Fetcher; asked: string[] } {
        const asked: string[] = [];
        const fetcher: Fetcher = async (url) => {
            asked.push(url);
            const answer = Object.entries(answers).find(([prefix]) => url === prefix)?.[1];
            if (answer === undefined) return new Response('not found', { status: 404 });
            if (answer instanceof Uint8Array) return new Response(Buffer.from(answer), { headers: { 'content-type': 'image/jpeg' } });
            return Response.json(answer);
        };
        return { fetcher, asked };
    }

    const MET_OBJECT = 'https://collectionapi.metmuseum.org/public/collection/v1/objects/1';
    const MET_IMAGE = 'https://images.metmuseum.org/1.jpg';
    const metImage = (licence: string): ManifestImage => ({
        name: 'vase',
        pack: 'photos',
        title: 'Vase',
        alt: 'A vase',
        tags: [],
        purposes: [],
        size: 64,
        lossy: true,
        source: { collection: 'met', id: '1' },
        licence,
        credit: 'The Metropolitan Museum of Art'
    });

    it('should give every photo a collection source, a size and the licence of its collection', async () => {
        // Act
        const manifest = await readManifest();

        // Assert
        const photos = manifest.images.filter((image) => isSourced(image));
        expect(photos.length).toBeGreaterThanOrEqual(12);
        for (const image of photos) {
            const collection = typeof image.source === 'object' ? image.source.collection : undefined;
            expect(image.pack, image.name).toBe('photos');
            expect(image.sample, image.name).toBeUndefined();
            expect(image.size, image.name).toBeGreaterThan(0);
            expect(image.licence, image.name).toBe(collection === 'nasa' ? 'public-domain' : 'CC0-1.0');
            expect(image.tags.length, image.name).toBeGreaterThan(2);
            expect(image.purposes.length, image.name).toBeGreaterThan(1);
        }
    });

    it('should refuse an object the Met does not mark public domain', async () => {
        // Arrange
        const { fetcher, asked } = fakeFetch({ [MET_OBJECT]: { objectID: 1, isPublicDomain: false, primaryImage: MET_IMAGE } });

        // Act
        const fetched = fetchSource(metImage('CC0-1.0'), { fetcher, cacheDir });

        // Assert
        await expect(fetched).rejects.toThrow(SourceRefused);
        await expect(fetched).rejects.toThrow(/does not mark the object public domain/);
        expect(asked).toEqual([MET_OBJECT]);
    });

    it('should refuse a manifest whose licence disagrees with the collection', async () => {
        // Arrange
        const { fetcher, asked } = fakeFetch({ [MET_OBJECT]: { objectID: 1, isPublicDomain: true, primaryImage: MET_IMAGE } });

        // Act
        const fetched = fetchSource(metImage('CC-BY-4.0'), { fetcher, cacheDir });

        // Assert
        await expect(fetched).rejects.toThrow(/licence "CC-BY-4.0" is not the collection's "CC0-1.0"/);
        expect(asked).toEqual([MET_OBJECT]);
    });

    it('should take a public-domain object with the source, licence and credit of the answer, and keep it in the cache', async () => {
        // Arrange
        const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
        const { fetcher, asked } = fakeFetch({
            [MET_OBJECT]: { objectID: 1, isPublicDomain: true, primaryImage: MET_IMAGE, objectURL: 'https://www.metmuseum.org/art/collection/search/1', title: 'Vase' },
            [MET_IMAGE]: bytes
        });

        // Act
        const first = await fetchSource(metImage('CC0-1.0'), { fetcher, cacheDir });
        const again = await fetchSource(metImage('CC0-1.0'), { fetcher, cacheDir });

        // Assert
        expect(first.found).toMatchObject({ source: 'https://www.metmuseum.org/art/collection/search/1', licence: 'CC0-1.0', credit: 'The Metropolitan Museum of Art' });
        expect(Buffer.from(first.bytes).equals(Buffer.from(bytes))).toBe(true);
        expect(again).toEqual(first);
        expect(asked).toEqual([MET_OBJECT, MET_IMAGE]);
    });

    it('should refuse an artwork the Art Institute does not mark public domain', async () => {
        // Arrange
        const { fetcher } = fakeFetch({
            'https://api.artic.edu/api/v1/artworks/2?fields=id,title,is_public_domain,image_id,artist_display': { data: { id: 2, is_public_domain: false, image_id: 'abc' } }
        });

        // Act
        const found = lookUpSource({ collection: 'artic', id: '2' }, { fetcher });

        // Assert
        await expect(found).rejects.toThrow(/does not mark the artwork public domain/);
    });

    it('should refuse a NASA item credited to a third party, and take one credited to NASA as public domain', async () => {
        // Arrange
        const item = (id: string, credit: string) => ({ collection: { items: [{ data: [{ nasa_id: id, media_type: 'image', center: 'JPL', secondary_creator: credit, title: id }] }] } });
        const { fetcher } = fakeFetch({
            'https://images-api.nasa.gov/search?nasa_id=a': item('a', 'NASA/JPL-Caltech'),
            'https://images-api.nasa.gov/search?nasa_id=b': item('b', 'NASA'),
            'https://images-api.nasa.gov/asset/b': { collection: { items: [{ href: 'http://images-assets.nasa.gov/image/b/b~orig.jpg' }, { href: 'http://images-assets.nasa.gov/image/b/b~large.jpg' }] } }
        });

        // Act
        const refused = lookUpSource({ collection: 'nasa', id: 'a' }, { fetcher });
        const taken = await lookUpSource({ collection: 'nasa', id: 'b' }, { fetcher });

        // Assert
        await expect(refused).rejects.toThrow(/third party/);
        expect(taken).toMatchObject({ image: 'https://images-assets.nasa.gov/image/b/b~large.jpg', source: 'https://images.nasa.gov/details/b', licence: 'public-domain', credit: 'NASA' });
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

    it('should find an image by its alt text and tags in an asset search', async () => {
        // Act
        const result = await call(harness.client, 'ui_assets_search', { query: 'black and white checkerboard', type: 'image' });

        // Assert
        expect(result.isError, JSON.stringify(result.body)).toBeFalsy();
        const hits = result.body['hits'] as Array<Record<string, unknown>>;
        expect(hits[0]).toMatchObject({ type: 'image', taxonomy: 'textures.patterns', name: 'universal.pattern.checkerboard', source: 'library', from: 'images.asset.universal.pattern.checkerboard@1.0.0' });
    });

    it('should fill the places words leave with the images closest in meaning, ranked by their alt text', async () => {
        // Arrange: a meaning that ranks the image whose text speaks of dots first, as an embedder would for "spots"
        const asked: { kind: string; need: string; texts: string[] }[] = [];
        await harness.close();
        harness = await inMemoryHarness(data.dir, undefined, undefined, {
            catalogMeanings: {
                rank: async (kind, need, entries) => {
                    asked.push({ kind, need, texts: entries.map((entry) => entry.text) });
                    const dots = entries.filter((entry) => /dot/i.test(entry.text)).map((entry) => entry.name);
                    return { ranked: [...dots, ...entries.map((entry) => entry.name).filter((name) => !dots.includes(name))], close: true };
                }
            }
        });
        await (harness.services.installSeedOwner as NonNullable<typeof harness.services.installSeedOwner>)(IMAGES_OWNER_ID, async () => readSeed(seedDirOf(SEED_OWNERS.images)));

        // Act
        const result = await call(harness.client, 'ui_assets_search', { query: 'spots', type: 'image', limit: 2 });

        // Assert
        const hits = result.body['hits'] as Array<Record<string, unknown>>;
        expect(asked[0]?.kind).toBe('image');
        expect(asked[0]?.texts.some((text) => text.includes('\n'))).toBe(true);
        expect(hits[0]).toMatchObject({ type: 'image', name: 'universal.pattern.polkaDots', byMeaning: true });
        expect(hits).toHaveLength(2);
    });

    it('should take a pack with its model and images', async () => {
        // Act
        const taken = await call(harness.client, 'ui_version', { take: 'copy', from: 'images.bundle.universal.patterns.bundle@^1.0.0' });
        const image = await call(harness.client, 'ui_get', { kind: 'assets', name: 'universal.pattern.polkaDots' });

        // Assert
        expect(taken.isError, JSON.stringify(taken.body)).toBeFalsy();
        const names = (taken.body['parts'] as Array<{ kind: string; name: string }>).map((part) => `${part.kind}/${part.name}`);
        expect(names).toEqual(expect.arrayContaining(['bundles/universal.patterns.bundle', 'models/universal.media.image', 'assets/universal.pattern.polkaDots']));
        expect(image.isError).toBeFalsy();
        expect(taken.body['credit']).toBe('Magnetic, CC0-1.0');
    });
});
