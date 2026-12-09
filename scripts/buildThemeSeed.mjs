// Builds the theme org's seed (docs/design/shared-themes.md, owner 5, @punyts/statenet's seed/5) from
// scripts/themes/sources.mjs. The themes are written into an owner that has the committed seed installed: a theme
// whose content changed is written over it and released again (`ui_version` publish, so `planRelease` picks the patch,
// minor or major version), a new theme gets its first release (1.0.0), and a theme the sources dropped is deleted. The
// themes are followed by their packs (scripts/themes/themeBundles.mjs), one per facet kind and per group of whole themes.
// The owner is exported with `seedOf`, each part with its starter id and the showcase's fixed time, so the same sources
// always give the same seed.
// `npm run themes:build` (after `npm run build`) writes it when a source changes; `npm run themes:check` builds it and
// fails when the committed seed differs byte for byte.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILT_AT } from './buildShowcase.mjs';
import { caller } from './library/author.mjs';
import { themeBundles } from './themes/themeBundles.mjs';
import { themeParts } from './themes/themeParts.mjs';

/** What a build reports: nothing, since its parts are the seed */
const QUIET = { info: () => undefined };

/** The theme org's seed folder */
async function themesSeedDir() {
    const { SEED_OWNERS, seedDirOf } = await import('@punyts/statenet');
    return seedDirOf(SEED_OWNERS.themes);
}

/** Whether a part's content is the content its release names */
function releasedAsIs(core, kind, body, released) {
    const stamp = released[core.VERSION_KEY];
    if (typeof stamp !== 'object' || stamp === null) return false;
    const base = typeof stamp.base === 'string' ? stamp.base : undefined;
    return core.partHash(kind, core.partContent(body), base) === stamp.hash;
}

/** The theme org as seed namespaces, released against the committed seed, and the themes it released */
export async function themeSeed() {
    const { createServices } = await import('../dist/index.js');
    const { createAgentTools, LOCAL_OWNER_ID, starterId } = await import('@punyts/statenet/stateui');
    const { fileSeedSource, readSeed, seedOf } = await import('@punyts/statenet');
    const core = await import('@punyts/stateui-app/core');
    const dir = await themesSeedDir();
    const root = await mkdtemp(join(tmpdir(), 'theme-seed-'));
    const services = createServices({ dataDir: join(root, 'themes'), report: QUIET, origin: () => 'http://127.0.0.1' });
    const released = [];
    try {
        try {
            const committed = await readSeed(dir);
            if (committed.length > 0) {
                const installed = await services.parts.installSeed(async () => committed);
                if (installed.result !== 'installed') throw new Error('The committed theme seed was not installed');
            }
            const themes = themeParts();
            const parts = [...themes, ...themeBundles(themes)];
            const changed = [];
            for (const part of parts) {
                const was = await services.parts.findByName(part.kind, part.name);
                if (was === undefined) {
                    const created = await services.parts.create({ kind: part.kind, name: part.name, body: part.body });
                    if (created.kind !== 'created') throw new Error(`${part.name} not created: ${created.kind}`);
                } else if (releasedAsIs(core, part.kind, part.body, was.body)) {
                    continue;
                } else {
                    const body = { ...part.body, [core.VERSION_KEY]: was.body[core.VERSION_KEY] };
                    const outcome = await services.parts.write(part.kind, part.name, body, was.revision);
                    if (outcome.kind !== 'written') throw new Error(`${part.name} not written: ${outcome.kind}`);
                }
                changed.push(part);
            }
            const kept = new Set(parts.map((part) => part.name));
            for (const namespace of committed) {
                const [key, name] = namespace.path.split('/');
                if (kept.has(name)) continue;
                const kind = key === 'bundle' ? 'bundles' : 'themes';
                const part = await services.parts.findByName(kind, name);
                const outcome = await services.parts.delete(kind, name, part.revision);
                if (outcome.kind !== 'deleted') throw new Error(`${name} not deleted: ${outcome.kind}`);
            }
            const call = caller(createAgentTools(services));
            for (const part of changed) {
                const release = await call('ui_version', { kind: part.kind, name: part.name, publish: true });
                released.push({ name: part.name, version: release.version });
            }
        } finally {
            await services.browser.close();
            await services.authorities.close();
        }
        const exported = await seedOf(fileSeedSource(join(root, 'themes', 'state')), LOCAL_OWNER_ID);
        const seed = exported.map(({ path, state }) => {
            const part = state['@part'];
            const header = { ...part, id: starterId(`${part.kind}/${path.split('/')[1]}`), createdAt: BUILT_AT };
            return { path, state: { ...state, '@part': header } };
        });
        return { seed, released };
    } finally {
        await rm(root, { recursive: true, force: true });
    }
}

/** Builds the seed and writes it; with `--check`, compares it with the committed one instead */
async function main(check) {
    const { readSeed, seedFileText, writeSeed } = await import('@punyts/statenet');
    const dir = await themesSeedDir();
    const { seed, released } = await themeSeed();
    const unreleased = seed.filter((namespace) => namespace.state['@version'] === undefined).map(({ path }) => path);
    if (unreleased.length > 0) throw new Error(`Themes left unreleased: ${unreleased.join(', ')}`);
    const texts = new Map(seed.map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    if (!check) {
        await writeSeed(dir, seed);
        const versions = released.map((part) => `${part.name}@${part.version}`).join(', ');
        console.log(`Wrote the theme seed: ${seed.length} themes, ${released.length} released${versions === '' ? '' : `: ${versions}`}`);
        return;
    }
    const differ = [];
    for (const [path, text] of texts) {
        const committed = await readFile(join(dir, `${path}.json`), 'utf8').catch(() => undefined);
        if (committed !== text) differ.push(path);
    }
    const left = (await readSeed(dir)).filter(({ path }) => !texts.has(path)).map(({ path }) => path);
    if (differ.length === 0 && left.length === 0) {
        console.log(`The theme seed is current: ${seed.length} themes`);
        return;
    }
    console.error(`The theme seed is not current (npm run themes:build). Differs: ${[...differ, ...left].join(', ')}`);
    process.exitCode = 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    await main(process.argv.includes('--check'));
}
