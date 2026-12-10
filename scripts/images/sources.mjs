// The public-domain and CC0 collections the images build takes photos from (docs/design/packs.md, "Images"). A manifest
// image names a source, `{ collection, id }`; the build asks the collection's own open API whether the object is public
// domain or CC0 and refuses it otherwise, takes the record's source, licence and credit from that answer (the manifest's
// own must agree), and downloads the image. Answers and downloads are cached in scripts/images/.cache (git-ignored), so
// a rebuild does not fetch again.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/** Where answers and downloads are kept between builds */
export const CACHE_DIR = join(HERE, '.cache');

/** The collections a manifest image may name */
export const COLLECTIONS = ['met', 'artic', 'nasa'];

/** A generic client name: the build sends nothing about who runs it */
const HEADERS = { 'User-Agent': 'punyts-images-build/1.0', Accept: 'application/json, image/*' };

/** Credits in NASA's metadata that name someone other than NASA, whose work is not a US government work */
const THIRD_PARTY = /caltech|\besa\b|stsci|aura|institute|universit|observator|jaxa|roscosmos|\bcsa\b|sdss|noao|nrao|2mass|getty|reuters|\bap\b|\binc\b|llc|corp|©|copyright|courtesy/i;

/** An error for a source the build refuses */
export class SourceRefused extends Error {}

/** Waits a little, so a collection's rate limit is kept */
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Fetches with retries: a refusal by a rate limit or a firewall, or a server error, is tried again after a pause */
async function fetchWith(fetcher, url, read) {
    let last;
    for (let attempt = 0; attempt < 5; attempt++) {
        if (attempt > 0) await pause(1000 * 2 ** attempt);
        let response;
        try {
            response = await fetcher(url, { headers: HEADERS });
        } catch (error) {
            last = error;
            continue;
        }
        if (response.status === 404) throw new SourceRefused(`${url}: not found`);
        if (!response.ok) {
            last = new Error(`${url}: HTTP ${response.status}`);
            continue;
        }
        try {
            return await read(response);
        } catch (error) {
            last = new Error(`${url}: the answer does not read (${error.message})`);
        }
    }
    throw last;
}

const fetchJson = (fetcher, url) => fetchWith(fetcher, url, (response) => response.json());
const fetchBytes = (fetcher, url) =>
    fetchWith(fetcher, url, async (response) => {
        const type = response.headers.get('content-type') ?? '';
        if (!type.startsWith('image/')) throw new Error(`not an image (${type})`);
        return new Uint8Array(await response.arrayBuffer());
    });

/** The Met: the object must be public domain (`isPublicDomain`), released as CC0 */
async function metSource(id, fetcher) {
    const object = await fetchJson(fetcher, `https://collectionapi.metmuseum.org/public/collection/v1/objects/${encodeURIComponent(id)}`);
    if (object.isPublicDomain !== true) throw new SourceRefused(`met ${id}: the Met does not mark the object public domain`);
    const image = object.primaryImage || object.primaryImageSmall;
    if (typeof image !== 'string' || image === '') throw new SourceRefused(`met ${id}: the object has no image`);
    return {
        image,
        source: typeof object.objectURL === 'string' && object.objectURL !== '' ? object.objectURL : `https://www.metmuseum.org/art/collection/search/${id}`,
        licence: 'CC0-1.0',
        credit: 'The Metropolitan Museum of Art',
        title: String(object.title ?? '')
    };
}

/** The Art Institute of Chicago: the artwork must be public domain (`is_public_domain`), released as CC0 */
async function articSource(id, fetcher) {
    const answer = await fetchJson(fetcher, `https://api.artic.edu/api/v1/artworks/${encodeURIComponent(id)}?fields=id,title,is_public_domain,image_id,artist_display`);
    const artwork = answer.data ?? {};
    if (artwork.is_public_domain !== true) throw new SourceRefused(`artic ${id}: the Art Institute does not mark the artwork public domain`);
    if (typeof artwork.image_id !== 'string' || artwork.image_id === '') throw new SourceRefused(`artic ${id}: the artwork has no image`);
    return {
        image: `https://www.artic.edu/iiif/2/${artwork.image_id}/full/1686,/0/default.jpg`,
        source: `https://www.artic.edu/artworks/${id}`,
        licence: 'CC0-1.0',
        credit: 'Art Institute of Chicago',
        title: String(artwork.title ?? '')
    };
}

/**
 * NASA's Image and Video Library: a US government work is public domain. The item must name a NASA center, and no
 * credit (photographer, secondary creator) or description may name a third party whose work it may be
 */
async function nasaSource(id, fetcher) {
    const answer = await fetchJson(fetcher, `https://images-api.nasa.gov/search?nasa_id=${encodeURIComponent(id)}`);
    const item = (answer.collection?.items ?? []).find((each) => each.data?.[0]?.nasa_id === id);
    const data = item?.data?.[0];
    if (data === undefined) throw new SourceRefused(`nasa ${id}: no such item`);
    if (data.media_type !== 'image') throw new SourceRefused(`nasa ${id}: not an image`);
    if (typeof data.center !== 'string' || data.center.trim() === '') throw new SourceRefused(`nasa ${id}: the item names no NASA center`);
    for (const key of ['photographer', 'secondary_creator']) {
        const credit = data[key];
        if (credit === undefined || credit === null || credit === '' || credit === 'n/a') continue;
        if (!/^NASA\b/.test(String(credit)) || THIRD_PARTY.test(String(credit))) throw new SourceRefused(`nasa ${id}: the ${key} names a third party`);
    }
    if (/©|copyright|courtesy of/i.test(String(data.description ?? ''))) {
        throw new SourceRefused(`nasa ${id}: the description names a copyright or a courtesy credit`);
    }
    const assets = await fetchJson(fetcher, `https://images-api.nasa.gov/asset/${encodeURIComponent(id)}`);
    const hrefs = (assets.collection?.items ?? []).map((each) => String(each.href ?? ''));
    const image = ['~large.jpg', '~medium.jpg', '~orig.jpg'].map((suffix) => hrefs.find((href) => href.endsWith(suffix))).find((href) => href !== undefined);
    if (image === undefined) throw new SourceRefused(`nasa ${id}: no jpg asset`);
    return { image: image.replace(/^http:/, 'https:'), source: `https://images.nasa.gov/details/${encodeURIComponent(id)}`, licence: 'public-domain', credit: 'NASA', title: String(data.title ?? '') };
}

const LOOKUPS = { met: metSource, artic: articSource, nasa: nasaSource };

/** The file name a source is cached under */
const cacheName = (source) => `${source.collection}-${String(source.id).replace(/[^A-Za-z0-9_-]/g, '_')}`;

/**
 * Asks a collection about an object and checks its licence: `{ image, source, licence, credit, title }`, where `image`
 * is the URL of its picture. Throws `SourceRefused` when the object is not public domain or CC0
 */
export async function lookUpSource(source, { fetcher = globalThis.fetch } = {}) {
    const lookUp = LOOKUPS[source?.collection];
    if (lookUp === undefined) throw new SourceRefused(`${source?.collection}: not a known collection (${COLLECTIONS.join(', ')})`);
    if (typeof source.id !== 'string' || source.id === '') throw new SourceRefused(`${source.collection}: the source needs an id`);
    return lookUp(source.id, fetcher);
}

/** Checks that the manifest's licence and credit agree with the collection's answer */
export function checkAgreement(name, image, found) {
    for (const key of ['licence', 'credit']) {
        if (image[key] !== found[key]) throw new SourceRefused(`${name}: the manifest's ${key} "${image[key]}" is not the collection's "${found[key]}"`);
    }
}

/**
 * The checked answer and the downloaded bytes of a manifest image with a source: from the cache when it has them,
 * else from the collection. The answer is checked against the manifest every time
 */
export async function fetchSource(image, { fetcher = globalThis.fetch, cacheDir = CACHE_DIR } = {}) {
    const base = join(cacheDir, cacheName(image.source));
    let found;
    let bytes;
    try {
        found = JSON.parse(await readFile(`${base}.json`, 'utf8'));
        bytes = new Uint8Array(await readFile(`${base}.bin`));
    } catch {
        found = await lookUpSource(image.source, { fetcher });
        checkAgreement(image.name, image, found);
        bytes = await fetchBytes(fetcher, found.image);
        await mkdir(cacheDir, { recursive: true });
        await writeFile(`${base}.bin`, bytes);
        await writeFile(`${base}.json`, `${JSON.stringify(found, null, 4)}\n`);
        if (image.source.collection === 'met') await pause(500);
    }
    checkAgreement(image.name, image, found);
    return { found, bytes };
}
