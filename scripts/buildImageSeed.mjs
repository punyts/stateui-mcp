// Builds the images org's seed (docs/design/packs.md, "Images", owner 8, @punyts/statenet's seed/8) from
// scripts/images/manifest.json. Each image is generated from its recipe (scripts/images/generate.mjs) or taken from a
// public-domain or CC0 collection whose open API confirms its licence (scripts/images/sources.mjs), encoded as a
// raster image in state (`encodeImage`: lossless blocks through node's zlib, lossy `webp:` blocks through a headless
// Chromium canvas) and written as one image asset (docs/design/assets.md) whose one record of the `image` model is keyed
// `image`; each pack is a bundle of the model and its images. Every part has its starter id, the showcase's fixed time and release 1.0.0.
// `npm run images:build` writes the full seed to statenet's seed/built/8 (git-ignored, installed in place of the sample);
// `--sample` writes the manifest's sample images to seed/8 (committed, lossless, for the seed test); `--check` builds the
// sample and fails when the committed one differs. The sample holds generated images only, so it needs no network.
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';
import { BUILT_AT } from './buildShowcase.mjs';
import { dominantColors, generatePixels } from './images/generate.mjs';
import { COLLECTIONS, fetchSource } from './images/sources.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

/** The manifest's file */
export const MANIFEST_FILE = join(HERE, 'images', 'manifest.json');

/** The model every image follows, and the record key of an image in its dataset */
export const IMAGE_MODEL_NAME = 'universal.media.image';
export const IMAGE_RECORD = 'image';

/** The first release of every part */
const FIRST_VERSION = '1.0.0';

/** The `image` model: what an image is about (searchable), where it is from, and its raster state */
export const IMAGE_MODEL = {
    summary: 'A picture in state: its title, alt text, tags and purposes, its source and licence, and its raster blocks',
    purposes: ['picture', 'texture', 'background', 'pattern', 'photo'],
    fields: {
        title: { type: 'string', required: true, embed: true },
        alt: { type: 'string', default: '', embed: true },
        tags: { type: 'array', default: [] },
        purposes: { type: 'array', default: [] },
        focal: { type: 'object', default: { x: 0.5, y: 0.5 }, description: 'The point to keep in view when the picture is cropped, in 0..1 of its width and height' },
        colors: { type: 'array', default: [], description: 'The most common colours, #rrggbb, most common first' },
        source: { type: 'string', default: '' },
        licence: { type: 'string', default: '' },
        credit: { type: 'string', default: '' },
        width: { type: 'integer', required: true },
        height: { type: 'integer', required: true },
        block: { type: 'integer', required: true },
        pixel: { type: 'string', required: true },
        pixels: { type: 'object', required: true, description: 'The blocks, r<row>.c<col>: #rrggbbaa, deflate: or webp: and base64url' }
    }
};

/** Reads the manifest and checks what the build relies on */
export async function readManifest(file = MANIFEST_FILE) {
    const manifest = JSON.parse(await readFile(file, 'utf8'));
    const names = new Set();
    for (const image of manifest.images) {
        if (names.has(image.name)) throw new Error(`${image.name}: the name is used twice`);
        names.add(image.name);
        if (typeof manifest.packs[image.pack]?.subject !== 'string') throw new Error(`${image.name}: no pack "${image.pack}"`);
        for (const key of ['title', 'alt', 'licence', 'credit']) if (typeof image[key] !== 'string' || image[key] === '') throw new Error(`${image.name}: needs ${key}`);
        if (isSourced(image)) {
            if (!COLLECTIONS.includes(image.source.collection) || typeof image.source.id !== 'string' || image.source.id === '') throw new Error(`${image.name}: the source needs a collection (${COLLECTIONS.join(', ')}) and an id`);
            if (!Number.isInteger(image.size) || image.size < 1) throw new Error(`${image.name}: a photo needs size, its longest side in pixels`);
            if (image.sample === true) throw new Error(`${image.name}: a photo cannot be a sample (the sample builds without network)`);
        } else if (typeof image.source !== 'string' || image.source === '') throw new Error(`${image.name}: needs source`);
    }
    return manifest;
}

/** Whether a manifest image is taken from a collection (`source: { collection, id }`) rather than generated */
export const isSourced = (image) => typeof image.source === 'object' && image.source !== null;

/** The dataset name of an image, `universal.<subject>.<name>` (`universal.texture.oakWood`), a dotted address's scope, subject and name */
export const imagePartName = (image, manifest) => `universal.${manifest.packs[image.pack].subject}.${image.name}`;

/** The bundle name of a pack, `universal.<pack>.bundle` (`universal.textures.bundle`) */
export const packPartName = (pack) => `universal.${pack}.bundle`;

/** Node's block compressor: zlib deflate, as `CompressionStream('deflate')` writes it, and a lossy codec when given */
export function nodeCompressor(lossy) {
    return {
        deflate: async (bytes) => new Uint8Array(deflateSync(bytes, { level: 9 })),
        inflate: async (bytes, maxBytes) => new Uint8Array(inflateSync(bytes, { maxOutputLength: Math.max(1, maxBytes) })),
        ...(lossy !== undefined && { lossy })
    };
}

/** A lossy codec over a headless Chromium page: each block is encoded with the canvas's `convertToBlob('image/webp')` */
export async function chromiumCodec() {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const codec = {
        async encode(pixels, width, height, quality) {
            const encoded = await page.evaluate(
                async ({ data, width, height, quality }) => {
                    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
                    const canvas = new OffscreenCanvas(width, height);
                    canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer), width, height), 0, 0);
                    const blob = await canvas.convertToBlob({ type: 'image/webp', quality });
                    if (blob.type !== 'image/webp') return undefined;
                    const out = new Uint8Array(await blob.arrayBuffer());
                    let text = '';
                    for (let at = 0; at < out.length; at += 0x8000) text += String.fromCharCode(...out.subarray(at, at + 0x8000));
                    return btoa(text);
                },
                { data: Buffer.from(pixels.buffer, pixels.byteOffset, pixels.byteLength).toString('base64'), width, height, quality }
            );
            return encoded === undefined ? undefined : new Uint8Array(Buffer.from(encoded, 'base64'));
        },
        async decode() {
            throw new Error('The build only encodes');
        }
    };
    /** Decodes a downloaded JPEG or PNG and scales it so its longest side is at most `size` (never up) */
    async function photo(bytes, size) {
        const decoded = await page.evaluate(
            async ({ data, size }) => {
                const raw = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
                const source = await createImageBitmap(new Blob([raw]));
                const scale = Math.min(1, size / Math.max(source.width, source.height));
                const width = Math.max(1, Math.round(source.width * scale));
                const height = Math.max(1, Math.round(source.height * scale));
                const bitmap = await createImageBitmap(source, { resizeWidth: width, resizeHeight: height, resizeQuality: 'high' });
                const canvas = new OffscreenCanvas(width, height);
                const context = canvas.getContext('2d');
                context.drawImage(bitmap, 0, 0);
                const out = new Uint8Array(context.getImageData(0, 0, width, height).data.buffer);
                let text = '';
                for (let at = 0; at < out.length; at += 0x8000) text += String.fromCharCode(...out.subarray(at, at + 0x8000));
                return { width, height, pixels: btoa(text) };
            },
            { data: Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64'), size }
        );
        return { width: decoded.width, height: decoded.height, pixels: new Uint8ClampedArray(Buffer.from(decoded.pixels, 'base64')) };
    }
    return { codec, photo, close: () => browser.close() };
}

/** Photos that show a place or a thing rather than nature */
const PHOTO_ROOTS = { cathedralNave: 'places', cathedralRock: 'places', applesAndGrapes: 'objects', birdTextile: 'objects', celadonVase: 'objects', flowersAndFruit: 'objects', pearlFlowerPlaque: 'objects', silkDamaskPanel: 'objects' };

/** The material a texture shows, by the last word of its name */
const MATERIALS = { Foliage: 'foliage', Metal: 'metal', Steel: 'metal', Concrete: 'concrete', Fabric: 'fabric', Stone: 'stone', sandstone: 'stone', Ground: 'ground', Wood: 'wood', Water: 'water', Tiles: 'tiles' };

/** An image's taxonomy code: patterns and backgrounds, a texture by its material, a photo by what it shows */
export function imageTaxonomy(name) {
    const [, family, last] = name.split('.');
    if (family === 'pattern') return 'textures.patterns';
    if (family === 'background') return 'textures.backgrounds';
    if (family === 'photo') return `${PHOTO_ROOTS[last] ?? 'nature'}.photos`;
    const material = family === 'texture' ? MATERIALS[last === 'sandstone' ? last : (last.match(/[A-Z][a-z]+$/)?.[0] ?? '')] : undefined;
    if (material === undefined) throw new Error(`No taxonomy for the image ${name}`);
    return `textures.${material}`;
}

/** The asset an image is: its words from its record, and the record */
function imageAsset(name, record) {
    return {
        type: 'image',
        taxonomy: imageTaxonomy(name),
        ...(typeof record.title === 'string' && { title: record.title }),
        ...(typeof record.alt === 'string' && record.alt !== '' && { summary: record.alt }),
        model: IMAGE_MODEL_NAME,
        records: { [IMAGE_RECORD]: record }
    };
}

/** The namespace of a released part */
function released(stateui, core, kind, name, body) {
    const hash = core.partHash(kind, core.partContent(body));
    const header = { id: stateui.starterId(`${kind}/${name}`), kind, createdAt: BUILT_AT };
    return { path: `${stateui.PART_KEYS[kind]}/${name}`, state: stateui.partState(header, { ...body, [core.VERSION_KEY]: { version: FIRST_VERSION, hash } }) };
}

/**
 * The record of an image: what it is about and where it is from, then its raster state. A generated image is made from
 * its recipe; a photo is downloaded from its collection after its licence is checked, and its source, licence and
 * credit are the collection's answer. `photo` decodes and scales a download (`chromiumCodec`)
 */
export async function imageRecord(image, compressor, core, { photo, fetchPhoto = fetchSource } = {}) {
    if (isSourced(image)) {
        if (photo === undefined) throw new Error(`${image.name}: a photo needs a decoder`);
        const { found, bytes } = await fetchPhoto(image);
        const { pixels, width, height } = await photo(bytes, image.size);
        const raster = await core.encodeImage(pixels, width, height, compressor, { lossy: true });
        return {
            title: image.title,
            alt: image.alt,
            tags: image.tags,
            purposes: image.purposes,
            focal: image.focal ?? { x: 0.5, y: 0.5 },
            colors: dominantColors(pixels),
            source: found.source,
            licence: found.licence,
            credit: found.credit,
            ...raster
        };
    }
    const pixels = generatePixels(image.make, image.width, image.height);
    const raster = await core.encodeImage(pixels, image.width, image.height, compressor, { lossy: image.lossy === true });
    return {
        title: image.title,
        alt: image.alt,
        tags: image.tags,
        purposes: image.purposes,
        focal: image.focal ?? { x: 0.5, y: 0.5 },
        colors: dominantColors(pixels),
        source: image.source,
        licence: image.licence,
        credit: image.credit,
        ...raster
    };
}

/** The images org as seed namespaces: the model, one asset per image and one bundle per pack that has images */
export async function imageSeed({ sample = false, manifest } = {}) {
    const core = await import('@punyts/stateui-app/core');
    const stateui = await import('@punyts/statenet/stateui');
    const read = manifest ?? (await readManifest());
    const images = read.images.filter((image) => !sample || image.sample === true);
    const needsChromium = images.some((image) => image.lossy === true || isSourced(image));
    const chromium = needsChromium ? await chromiumCodec() : undefined;
    try {
        const compressor = nodeCompressor(chromium?.codec);
        const seed = [released(stateui, core, 'models', IMAGE_MODEL_NAME, IMAGE_MODEL)];
        const records = new Map();
        for (const image of images) {
            const record = await imageRecord(image, compressor, core, { photo: chromium?.photo });
            records.set(image.name, record);
            const name = imagePartName(image, read);
            seed.push(released(stateui, core, 'assets', name, imageAsset(name, record)));
        }
        for (const [pack, about] of Object.entries(read.packs)) {
            const members = images.filter((image) => image.pack === pack).map((image) => imagePartName(image, read));
            if (members.length === 0) continue;
            const own = images.filter((image) => image.pack === pack).map((image) => records.get(image.name));
            const sources = [...new Set(own.map((record) => `${record.credit} (${record.licence})`))];
            // Images we make carry our credit; CC0 and public-domain works from a collection ask for none
            const credits = [...new Set(images.filter((image) => image.pack === pack && !isSourced(image)).map((image) => image.credit))];
            const terms = { licence: 'free', ...(credits.length > 0 && { credit: `${credits.join(', ')}, CC0-1.0` }) };
            const body = { title: about.title, summary: about.summary, sources, parts: { models: [IMAGE_MODEL_NAME], assets: members }, terms };
            seed.push(released(stateui, core, 'bundles', packPartName(pack), body));
        }
        return seed;
    } finally {
        await chromium?.close();
    }
}

/** The largest namespace's size in bytes, which must stay under a part's limit */
function largest(seed, seedFileText) {
    return seed.reduce((most, namespace) => Math.max(most, Buffer.byteLength(seedFileText(namespace.state))), 0);
}

/** Builds the seed and writes it; with `--check`, compares the sample with the committed one instead */
async function main(args) {
    const { SEED_OWNERS, builtSeedDirOf, readSeed, seedDirOf, seedFileText, writeSeed } = await import('@punyts/statenet');
    const check = args.includes('--check');
    const sample = check || args.includes('--sample');
    const dir = sample ? seedDirOf(SEED_OWNERS.images) : builtSeedDirOf(SEED_OWNERS.images);
    const started = Date.now();
    const seed = await imageSeed({ sample });
    const size = largest(seed, seedFileText);
    for (const namespace of seed.filter(({ path }) => path.startsWith('asset/universal.photo.'))) {
        console.log(`${namespace.path}: ${Math.round(Buffer.byteLength(seedFileText(namespace.state)) / 1024)} KiB`);
    }
    if (size > 1024 * 1024) throw new Error(`A part of the image seed is ${size} bytes, over a part's 1 MiB`);
    if (!check) {
        await writeSeed(dir, seed);
        console.log(`Wrote the image seed to ${dir}: ${seed.length} parts, the largest ${Math.round(size / 1024)} KiB, in ${Math.round((Date.now() - started) / 1000)} s`);
        return;
    }
    const committed = new Map((await readSeed(dir)).map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    const built = new Map(seed.map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    const differ = [...new Set([...committed.keys(), ...built.keys()])].filter((path) => committed.get(path) !== built.get(path));
    if (differ.length === 0) {
        console.log(`The image seed sample is current: ${seed.length} parts`);
        return;
    }
    console.error(`The image seed sample is not current (npm run images:sample). Differs: ${differ.slice(0, 20).join(', ')}`);
    process.exitCode = 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    await main(process.argv.slice(2));
}
