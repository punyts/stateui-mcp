// The library seed's digest (docs/design/statenet-seed.md, "The library seed"): a hash of the sources the seed is
// built from and a hash of the seed's files, kept beside the seed in @punyts/statenet's `seed/4.digest.json`. The build
// writes it with the seed; the unit test compares it with the sources and the committed files without building, and
// `npm run library:check` builds the seed again and compares it byte for byte.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_OWNERS, seedDirOf } from '@punyts/statenet';

const SCRIPTS = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The library seed's folder in @punyts/statenet */
export const LIBRARY_SEED_DIR = seedDirOf(SEED_OWNERS.library);

/** The digest file beside the seed */
export const LIBRARY_DIGEST_FILE = `${LIBRARY_SEED_DIR}.digest.json`;

/** Every file under a folder, by its path with forward slashes, in path order */
async function filesUnder(dir) {
    const entries = await readdir(dir, { recursive: true, withFileTypes: true });
    return entries
        .filter((entry) => entry.isFile())
        .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
        .sort();
}

/** `sha256:<hex>` of named texts, each as its name, a newline and the text */
function digestOf(named) {
    const hash = createHash('sha256');
    for (const [name, text] of named) hash.update(`${name}\n${text}\n`);
    return `sha256:${hash.digest('hex')}`;
}

/**
 * The digest of the sources the seed is built from: buildLibrarySeed.mjs and every file of scripts/library but this
 * digest's own, with line ends as LF so a checkout's line ends do not count
 */
export async function sourcesDigest() {
    const library = (await filesUnder(join(SCRIPTS, 'library'))).filter((name) => !name.startsWith('digest.'));
    const names = ['buildLibrarySeed.mjs', ...library.map((name) => `library/${name}`)];
    const named = [];
    for (const name of names) named.push([name, (await readFile(join(SCRIPTS, name), 'utf8')).replace(/\r\n/g, '\n')]);
    return digestOf(named);
}

/** The digest of a seed folder's files, byte for byte, by path */
export async function seedFolderDigest(dir = LIBRARY_SEED_DIR) {
    const named = [];
    for (const name of await filesUnder(dir)) named.push([name, await readFile(join(dir, name), 'utf8')]);
    return digestOf(named);
}

/** The digest of seed files as `writeSeed` writes them: each namespace's `<path>.json` and its file text */
export function seedTextsDigest(texts) {
    const named = [...texts].map(([path, text]) => [`${path}.json`, text]);
    return digestOf(named.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

/** The digest kept beside the seed, or undefined when there is none */
export async function recordedDigest() {
    try {
        return JSON.parse(await readFile(LIBRARY_DIGEST_FILE, 'utf8'));
    } catch (error) {
        if (error.code === 'ENOENT') return undefined;
        throw error;
    }
}

/** The text of the digest file for a sources digest and a seed digest */
export function digestFileText(sources, seed) {
    return `${JSON.stringify({ sources, seed }, null, 2)}\n`;
}
