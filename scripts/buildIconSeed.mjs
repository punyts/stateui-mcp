// Builds the icons org's seed (docs/design/packs.md, owner 7, @punyts/statenet's seed/7) from the Tabler set
// (scripts/icons/tabler.mjs, MIT; its licence is scripts/icons/LICENSE-tabler-icons and every pack credits it). Every icon
// is written as an icon asset (docs/design/assets.md) through `ui_assets_write` into an owner that has the committed seed installed: an icon whose content changed
// is written over it and released again (`ui_version` publish picks the version), a new icon gets its first release, and
// an icon the set dropped is deleted. The packs follow as bundles with free terms (`ui_bundle_write`): `core`, the icons
// the components draw, which stateui-components' build embeds in the runtime, and one pack per Tabler category. The
// owner is then exported with `seedOf`, each part with its starter id and the showcase's fixed time, so the same set
// always gives the same seed. `npm run icons:build` (after `npm run build`) writes it; `npm run icons:check` builds it and
// fails when the committed seed differs byte for byte.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILT_AT } from './buildShowcase.mjs';
import { caller } from './library/author.mjs';
import { TABLER_CREDIT, readTabler } from './icons/tabler.mjs';

/** What a build reports: nothing, since its parts are the seed */
const QUIET = { info: () => undefined, warn: () => undefined, error: () => undefined };

/** How many operations one `ui_assets_write` takes at most */
const CHUNK = 50;

/** The icons org's seed folder */
export async function iconsSeedDir() {
    const { SEED_OWNERS, seedDirOf } = await import('@punyts/statenet');
    return seedDirOf(SEED_OWNERS.icons);
}

/** An icon's taxonomy code: its Tabler category under `ui` (`E-commerce` is `ui.e-commerce`) */
function taxonomyOf(category) {
    return `ui.${category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'system'}`;
}

/** The asset `ui_assets_write` stores for an icon */
function bodyOf(icon) {
    return { type: 'icon', taxonomy: taxonomyOf(icon.category), tags: icon.tags, outline: icon.outline, ...(icon.filled !== undefined && { filled: icon.filled }) };
}

/** The body `ui_bundle_write` stores for a pack */
function packOf(pack, version) {
    return {
        title: pack.title,
        summary: pack.summary,
        sources: [`Tabler Icons ${version} (https://github.com/tabler/tabler-icons), MIT licence`],
        parts: { assets: pack.icons },
        terms: { licence: 'free', credit: TABLER_CREDIT }
    };
}

/** Whether a part's content is the content its release names */
function releasedAsIs(core, kind, body, released) {
    const stamp = released[core.VERSION_KEY];
    if (typeof stamp !== 'object' || stamp === null) return false;
    const base = typeof stamp.base === 'string' ? stamp.base : undefined;
    return core.partHash(kind, core.partContent(body), base) === stamp.hash;
}

/** The icons org as seed namespaces, released against the committed seed, and the parts it released */
export async function iconSeed() {
    const { createServices } = await import('../dist/index.js');
    const { createAgentTools, LOCAL_OWNER_ID, starterId } = await import('@punyts/statenet/stateui');
    const { fileSeedSource, readSeed, seedOf } = await import('@punyts/statenet');
    const { CORE_ICON_NAMES } = await import('@punyts/stateui-components');
    const core = await import('@punyts/stateui-app/core');
    const dir = await iconsSeedDir();
    const root = await mkdtemp(join(tmpdir(), 'icon-seed-'));
    const services = createServices({ dataDir: join(root, 'icons'), report: QUIET, origin: () => '' });
    const released = [];
    try {
        try {
            const committed = await readSeed(dir);
            if (committed.length > 0) {
                const installed = await services.parts.installSeed(async () => committed);
                if (installed.result !== 'installed') throw new Error('The committed icon seed was not installed');
            }
            const call = caller(createAgentTools(services));
            const { version, icons, packs } = await readTabler([...CORE_ICON_NAMES]);
            const changed = [];
            const operations = [];
            for (const icon of icons) {
                const was = await services.parts.findByName('assets', icon.name);
                if (was !== undefined && releasedAsIs(core, 'assets', bodyOf(icon), was.body)) continue;
                operations.push({ op: 'set', name: icon.name, asset: bodyOf(icon) });
                changed.push({ kind: 'assets', name: icon.name });
            }
            for (let at = 0; at < operations.length; at += CHUNK) await call('ui_assets_write', { operations: operations.slice(at, at + CHUNK) });
            const changedPacks = [];
            for (const pack of packs) {
                const body = packOf(pack, version);
                const was = await services.parts.findByName('bundles', pack.name);
                if (was !== undefined && releasedAsIs(core, 'bundles', body, was.body)) continue;
                changedPacks.push({ kind: 'bundles', name: pack.name, body, ...(was !== undefined && { expectedRevision: was.revision }) });
            }
            // A pack names its icons, so a dropped icon goes after the packs that named it are rewritten
            for (const pack of changedPacks) {
                await call('ui_bundle_write', { name: pack.name, bundle: pack.body, ...(pack.expectedRevision !== undefined && { expectedRevision: pack.expectedRevision }) });
            }
            const keptPacks = new Set(packs.map((pack) => pack.name));
            const kept = new Set(icons.map((icon) => icon.name));
            for (const namespace of committed) {
                const [key, name] = namespace.path.split('/');
                const kind = key === 'bundle' ? 'bundles' : 'assets';
                if ((kind === 'bundles' ? keptPacks : kept).has(name)) continue;
                const part = await services.parts.findByName(kind, name);
                const outcome = await services.parts.delete(kind, name, part.revision);
                if (outcome.kind !== 'deleted') throw new Error(`${name} not deleted: ${outcome.kind}`);
            }
            for (const part of [...changed, ...changedPacks]) {
                const release = await call('ui_version', { kind: part.kind, name: part.name, publish: true });
                released.push({ kind: part.kind, name: part.name, version: release.version });
            }
        } finally {
            await services.browser.close();
            await services.authorities.close();
        }
        const exported = await seedOf(fileSeedSource(join(root, 'icons', 'state')), LOCAL_OWNER_ID);
        const strays = exported.filter(({ path }) => !path.startsWith('asset/') && !path.startsWith('bundle/')).map(({ path }) => path);
        if (strays.length > 0) throw new Error(`The icon seed holds more than icons and packs: ${strays.join(', ')}`);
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
    const dir = await iconsSeedDir();
    const { seed, released } = await iconSeed();
    const unreleased = seed.filter((namespace) => namespace.state['@version'] === undefined).map(({ path }) => path);
    if (unreleased.length > 0) throw new Error(`Icons left unreleased: ${unreleased.slice(0, 20).join(', ')}`);
    const texts = new Map(seed.map((namespace) => [namespace.path, seedFileText(namespace.state)]));
    const icons = seed.filter(({ path }) => path.startsWith('asset/')).length;
    if (!check) {
        await writeSeed(dir, seed);
        console.log(`Wrote the icon seed: ${icons} icons, ${seed.length - icons} packs, ${released.length} released`);
        return;
    }
    const differ = [];
    for (const [path, text] of texts) {
        const committed = await readFile(join(dir, `${path}.json`), 'utf8').catch(() => undefined);
        if (committed !== text) differ.push(path);
    }
    const left = (await readSeed(dir)).filter(({ path }) => !texts.has(path)).map(({ path }) => path);
    if (differ.length === 0 && left.length === 0) {
        console.log(`The icon seed is current: ${icons} icons, ${seed.length - icons} packs`);
        return;
    }
    console.error(`The icon seed is not current (npm run icons:build). Differs: ${[...differ, ...left].slice(0, 20).join(', ')}`);
    process.exitCode = 1;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    await main(process.argv.includes('--check'));
}
