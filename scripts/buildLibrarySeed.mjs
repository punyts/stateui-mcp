// Builds the pattern library's seed (docs/design/statenet-library.md, owner 4, @punyts/statenet's seed/4) and the
// digest beside it (library/digest.mjs). The bundles of scripts/library are written through the tools, as an agent
// would, into a fresh owner. A second owner gets the committed seed installed; each part whose content the bundles
// changed is written over it and released again (`ui_version` publish, so `planRelease` picks the patch, minor or
// major version), a new part gets its first release (1.0.0), and a part the bundles dropped is deleted. That owner is
// exported with `seedOf`, each part with its starter id (`starterId("<kind>/<name>")`) and the showcase's fixed time,
// so the same sources always give the same seed. Its `@version` keeps the version and hash without the revision, which
// the install stamps (docs/design/statenet-seed.md).
// `npm run library:build` (after `npm run build`) writes it when a bundle changes; `npm run library:check` builds it
// and fails when the committed seed or digest differs byte for byte.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILT_AT } from './buildShowcase.mjs';
import { BUNDLES, bundleParts, caller, writeLibrary } from './library/author.mjs';
import {
    digestFileText,
    LIBRARY_DIGEST_FILE,
    LIBRARY_SEED_DIR,
    recordedDigest,
    seedTextsDigest,
    sourcesDigest
} from './library/digest.mjs';

/** What a build reports: nothing, since its parts are the seed */
const QUIET = { info: () => undefined };

/** Whether a part's content is the content its release names */
function releasedAsIs(core, kind, body, released) {
    const stamp = released[core.VERSION_KEY];
    if (typeof stamp !== 'object' || stamp === null) return false;
    const base = typeof stamp.base === 'string' ? stamp.base : undefined;
    return core.partHash(kind, core.partContent(body), base) === stamp.hash;
}

/**
 * The library as seed namespaces, each part with its starter id and `BUILT_AT`, released against the committed seed,
 * the parts it released, by kind and name with their new version, and the preview screens left out
 */
export async function librarySeed() {
    const { createServices } = await import('../dist/index.js');
    const { createAgentTools } = await import('@punyts/statenet/stateui');
    const { LOCAL_OWNER_ID, starterId } = await import('@punyts/statenet/stateui');
    const { fileSeedSource, readSeed, seedOf } = await import('@punyts/statenet');
    const core = await import('@punyts/stateui-app/core');
    const root = await mkdtemp(join(tmpdir(), 'library-seed-'));
    const open = (name) =>
        createServices({ dataDir: join(root, name), report: QUIET, origin: () => 'http://127.0.0.1' });
    const close = async (services) => {
        await services.browser.close();
        await services.authorities.close();
    };
    try {
        const released = [];
        let skipped = [];
        const written = open('written');
        const library = open('library');
        try {
            skipped = await writeLibrary(createAgentTools(written));
            const committed = await readSeed(LIBRARY_SEED_DIR);
            if (committed.length > 0) {
                const installed = await library.parts.installSeed(async () => committed);
                if (installed.result !== 'installed') throw new Error('The committed library seed was not installed');
            }
            const parts = BUNDLES.flatMap(bundleParts);
            const changed = [];
            for (const part of parts) {
                const now = await written.parts.findByName(part.kind, part.name);
                if (now === undefined) throw new Error(`The bundles wrote no ${part.kind} ${part.name}`);
                const was = await library.parts.findByName(part.kind, part.name);
                if (was === undefined) {
                    const created = await library.parts.create({ kind: part.kind, name: part.name, body: now.body });
                    if (created.kind !== 'created') {
                        throw new Error(`${part.kind} ${part.name} not created: ${created.kind}`);
                    }
                } else if (releasedAsIs(core, part.kind, now.body, was.body)) {
                    continue;
                } else {
                    const body = { ...core.partContent(now.body), [core.VERSION_KEY]: was.body[core.VERSION_KEY] };
                    const outcome = await library.parts.write(part.kind, part.name, body, was.revision);
                    if (outcome.kind !== 'written') {
                        throw new Error(`${part.kind} ${part.name} not written: ${outcome.kind}`);
                    }
                }
                changed.push(part);
            }
            const kept = new Set(parts.map((part) => `${part.kind}/${part.name}`));
            for (const namespace of committed) {
                const kind = namespace.state['@part'].kind;
                const name = namespace.path.split('/')[1];
                if (kept.has(`${kind}/${name}`)) continue;
                const part = await library.parts.findByName(kind, name);
                const outcome = await library.parts.delete(kind, name, part.revision);
                if (outcome.kind !== 'deleted') throw new Error(`${kind} ${name} not deleted: ${outcome.kind}`);
            }
            const call = caller(createAgentTools(library));
            for (const part of changed) {
                const release = await call('ui_version', { kind: part.kind, name: part.name, publish: true });
                released.push({ ...part, version: release.version });
            }
        } finally {
            await close(written);
            await close(library);
        }
        const exported = await seedOf(fileSeedSource(join(root, 'library', 'state')), LOCAL_OWNER_ID);
        const seed = exported.map(({ path, state }) => {
            const part = state['@part'];
            const header = { ...part, id: starterId(`${part.kind}/${path.split('/')[1]}`), createdAt: BUILT_AT };
            return { path, state: { ...state, '@part': header } };
        });
        return { seed, released, skipped };
    } finally {
        await rm(root, { recursive: true, force: true });
    }
}

/** Builds the seed and writes it and its digest; with `--check`, compares them with the committed ones instead */
async function main(check) {
    const { readSeed, seedFileText, writeSeed } = await import('@punyts/statenet');
    const started = Date.now();
    const { seed, released, skipped } = await librarySeed();
    for (const line of skipped) console.error(`Preview screen left out: ${line}`);
    const unreleased = seed.filter((namespace) => namespace.state['@version'] === undefined).map(({ path }) => path);
    if (unreleased.length > 0) throw new Error(`Parts left unreleased: ${unreleased.join(', ')}`);
    const texts = new Map(seed.map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    const digest = digestFileText(await sourcesDigest(), seedTextsDigest(texts));
    const seconds = Math.round((Date.now() - started) / 1000);
    if (!check) {
        await writeSeed(LIBRARY_SEED_DIR, seed);
        await writeFile(LIBRARY_DIGEST_FILE, digest, 'utf8');
        const versions = released.map((part) => `${part.kind}/${part.name}@${part.version}`).join(', ');
        const summary = `${seed.length} namespaces, ${released.length} released (${seconds} s)`;
        console.log(`Wrote the library seed: ${summary}${versions === '' ? '' : `: ${versions}`}`);
        return;
    }
    const differ = [];
    for (const [path, text] of texts) {
        const committed = await readFile(join(LIBRARY_SEED_DIR, `${path}.json`), 'utf8').catch(() => undefined);
        if (committed !== text) differ.push(path);
    }
    const recorded = await recordedDigest();
    const sameDigest = recorded !== undefined && digestFileText(recorded.sources, recorded.seed) === digest;
    const left = (await readSeed(LIBRARY_SEED_DIR)).filter(({ path }) => !texts.has(path)).map(({ path }) => path);
    if (differ.length === 0 && left.length === 0 && sameDigest) {
        console.log(`The library seed is current: ${seed.length} namespaces (${seconds} s)`);
        return;
    }
    const paths = [...differ, ...left].join(', ') || 'none';
    const digestState = sameDigest ? 'current' : 'differs';
    console.error(`The library seed is not current (npm run library:build). Differs: ${paths}; digest ${digestState}`);
    process.exitCode = 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    await main(process.argv.includes('--check'));
}
