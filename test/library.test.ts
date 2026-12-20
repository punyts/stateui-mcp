import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { report as coreReport } from '@punyts/core';
import { readSeed, SEED_OWNERS, installedSeedDirsOf, seedDirOf, writeSeed } from '@punyts/statenet';
import type { Seed } from '@punyts/statenet';
import { applyLens, checkRecord, partHash, resolveModel } from '@punyts/stateui-app/core';
import type { JsonObject as LibraryJsonObject, LensPart, ModelPart, ReferencePart } from '@punyts/stateui-app/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LIBRARY_SEED_DIR, recordedDigest, seedFolderDigest, sourcesDigest } from '../scripts/library/digest.mjs';
import { createServices } from '../src/config/createServices.js';
import { ICONS_OWNER_ID, installSeedOwners, LIBRARY_OWNER_ID, SEED_OWNER_IDS } from '@punyts/statenet/stateui';
import type { UseCaseReport } from '@punyts/statenet/stateui';
import { seedReleaseProblem, starterId } from '@punyts/statenet/stateui';
import { createAgentTools } from '@punyts/statenet/stateui';
import { inMemoryHarness, silentReport, tempData } from './helpers.js';
import type { TempData } from './helpers.js';

/** The stored state and revision of a namespace in a data directory's file storage */
async function storedNamespace(dataDir: string, address: string): Promise<{ revision: number; state: Record<string, unknown> }> {
    return JSON.parse(await readFile(join(dataDir, 'state', address.split('/').join('.'), 'namespace.json'), 'utf8')) as { revision: number; state: Record<string, unknown> };
}

/**
 * The seed owners the server installs, but the icons org: its 4,800 icons take as long to install as all the others,
 * and `icons.test.ts` and `npm run icons:check` cover its seed
 */
const OWNERS_BUT_ICONS = SEED_OWNER_IDS.filter(([ownerId]) => ownerId !== ICONS_OWNER_ID).map(([ownerId, owner]) => [ownerId, installedSeedDirsOf(owner)] as const);

/** Installs the seed owners into a data directory, as the server does when it starts */
async function installOwners(dataDir: string, report: UseCaseReport = silentReport, owners: ReadonlyArray<readonly [string, readonly string[]]> = OWNERS_BUT_ICONS): Promise<boolean> {
    const services = createServices({ dataDir, report: silentReport, origin: () => 'http://127.0.0.1' });
    try {
        return await installSeedOwners(services, report, owners);
    } finally {
        await services.authorities.close();
    }
}

/**
 * The seed files of the last commit of statenet that has them, by namespace path, read with one `git cat-file`; none
 * when git or the commit is not there (a package installed without its repo)
 */
function committedFiles(dir: string, paths: readonly string[]): Map<string, string> {
    const files = new Map<string, string>();
    let root: string;
    let prefix: string;
    try {
        root = execFileSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
        prefix = execFileSync('git', ['-C', dir, 'rev-parse', '--show-prefix'], { encoding: 'utf8' }).trim();
    } catch {
        return files;
    }
    const input = paths.map((path) => `HEAD:${prefix}${path}.json
`).join('');
    const output = execFileSync('git', ['-C', root, 'cat-file', '--batch'], { input, maxBuffer: 256 * 1024 * 1024 });
    let at = 0;
    for (const path of paths) {
        const lineEnd = output.indexOf(10, at);
        const header = output.subarray(at, lineEnd).toString('utf8');
        at = lineEnd + 1;
        if (header.endsWith(' missing')) continue;
        const size = Number(header.split(' ')[2]);
        files.set(path, output.subarray(at, at + size).toString('utf8'));
        at += size + 1;
    }
    return files;
}

describe('the library seed', () => {
    it('should be the build of the library sources as they are (npm run library:build after changing them)', async () => {
        // Act
        const recorded = await recordedDigest();
        const sources = await sourcesDigest();
        const files = await seedFolderDigest();

        // Assert
        expect(recorded, 'the digest beside the seed').toBeDefined();
        expect(sources, 'scripts/library changed since the seed was built').toBe(recorded?.sources);
        expect(files, 'the seed changed since it was built').toBe(recorded?.seed);
    });

    it('should give every part its starter id and a release whose hash is that of its content', async () => {
        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.library));

        // Assert
        expect(seed.length).toBeGreaterThan(300);
        for (const namespace of seed) {
            const header = namespace.state['@part'] as { id: string; kind: string };
            expect(header.id, namespace.path).toBe(starterId(`${header.kind}/${namespace.path.split('/')[1]}`));
            expect(namespace.state['@version'], namespace.path).toEqual({ version: expect.any(String), hash: expect.any(String) });
            expect(seedReleaseProblem(namespace), namespace.path).toBeUndefined();
        }
    });

    it('should change no committed hash without a new version', async () => {
        // Arrange
        const seed = await readSeed(LIBRARY_SEED_DIR);

        // Act
        const committed = committedFiles(LIBRARY_SEED_DIR, seed.map((namespace) => namespace.path));

        // Assert
        for (const namespace of seed) {
            const text = committed.get(namespace.path);
            if (text === undefined) continue;
            const was = (JSON.parse(text) as { '@version'?: { version: string; hash: string } })['@version'];
            const now = namespace.state['@version'] as { version: string; hash: string };
            if (was !== undefined && was.hash !== now.hash) expect(now.version, namespace.path).not.toBe(was.version);
        }
    });
});

/** A bundle of the library, as scripts/library/author.mjs defines it: the parts the lens check reads */
interface LibraryBundle {
    scope: string;
    models?: Array<ModelPart & { name: string }>;
    references?: Array<ReferencePart & { name: string }>;
    lenses?: Array<LensPart & { name: string }>;
    data?: Array<{ dataset: string; model: string; records: Record<string, LibraryJsonObject> }>;
}

describe('the library lenses', () => {
    it("should turn every sample record of a business, science, personal, industry or science vertical lens's source into a valid record of its target", async () => {
        // Arrange
        const author = '../scripts/library/author.mjs';
        const { BUNDLES } = (await import(author)) as { BUNDLES: readonly LibraryBundle[] };
        const models = new Map(BUNDLES.flatMap((bundle) => bundle.models ?? []).map((model) => [model.name, model]));
        const references = Object.fromEntries(BUNDLES.flatMap((bundle) => bundle.references ?? [])
            .map((reference) => [reference.name, reference]));
        const datasets = BUNDLES.flatMap((bundle) => bundle.data ?? []);
        const resolved = (name: string): ModelPart | undefined => {
            const model = models.get(name);
            return model && resolveModel(model, (target) => models.get(target.split('@')[0] ?? '')).model;
        };

        // Act
        const problems: string[] = [];
        let checked = 0;
        for (const bundle of BUNDLES.filter((each) => ['business', 'science', 'personal'].includes(each.scope) || /^(industry|science)./.test(each.scope))) {
            for (const lens of bundle.lenses ?? []) {
                const target = resolved(lens.to);
                if (target === undefined) {
                    problems.push(`${lens.name}: no model ${lens.to}`);
                    continue;
                }
                for (const dataset of datasets.filter((each) => each.model === lens.from)) {
                    for (const [key, record] of Object.entries(dataset.records)) {
                        checked += 1;
                        const out = applyLens(lens, record, key, { references });
                        const errors = out.record ? checkRecord(target, out.record, key, { references }) : out.errors;
                        for (const error of errors) problems.push(`${lens.name} ${dataset.dataset}/${key}: ${error.message}`);
                    }
                }
            }
        }

        // Assert
        expect(checked).toBeGreaterThan(50);
        expect(problems).toEqual([]);
    });
});

/** An install writes the whole library: about 40 s for two alone, and far longer while the whole suite runs */
const INSTALL_TIMEOUT = 180_000;

describe('installSeedOwners', () => {
    let data: TempData;

    beforeEach(async () => {
        data = await tempData();
    });

    afterEach(async () => {
        await data.cleanup();
    });

    it("should install the library at its seed owner's addresses, not in the server's owner, each release at the revision it landed at", async () => {
        // Act
        const installed = await installOwners(data.dir);
        const stored = await storedNamespace(data.dir, `${LIBRARY_OWNER_ID}/model/universal.role.role`);
        const harness = await inMemoryHarness(data.dir);
        const own = await harness.services.parts.list('models');
        await harness.close();

        // Assert
        expect(installed).toBe(true);
        expect(stored.revision).toBe(1);
        expect(stored.state['@version']).toEqual({ version: '1.0.0', hash: expect.any(String), revision: 1 });
        expect(own).toEqual([]);
    }, INSTALL_TIMEOUT);

    it('should plan an installed part as unchanged at 1.0.0, so the release names the installed body', async () => {
        // Arrange
        await installOwners(data.dir);
        const services = createServices({ dataDir: data.dir, report: silentReport, origin: () => 'http://127.0.0.1', ownerId: LIBRARY_OWNER_ID });
        const version = createAgentTools(services).find((tool) => tool.name === 'ui_version');
        if (version === undefined) throw new Error('No ui_version');

        // Act
        const plan = await version.run({ kind: 'models', name: 'universal.role.role' });
        await services.authorities.close();

        // Assert
        expect(plan.isError).toBeFalsy();
        expect(plan.body).toMatchObject({ version: '1.0.0', unchanged: true, revision: 1 });
    }, INSTALL_TIMEOUT);

    it('should leave a seed owner that holds its seed as it is', async () => {
        // Arrange
        await installOwners(data.dir);

        // Act
        const again = await installOwners(data.dir);

        // Assert
        expect(again).toBe(false);
        expect((await storedNamespace(data.dir, `${LIBRARY_OWNER_ID}/model/universal.role.role`)).revision).toBe(1);
    }, INSTALL_TIMEOUT);

    it('should replace the parts of a seed owner whose seed changed, each release at the revision it lands at', async () => {
        // Arrange
        const seed = await readSeed(seedDirOf(SEED_OWNERS.library));
        const part = seed.find((namespace) => namespace.path === 'reference/universal.collection.sortDirection');
        const other = seed.find((namespace) => namespace.path === 'model/universal.role.role');
        if (part === undefined || other === undefined) throw new Error('No sort direction set or role');
        const dir = join(data.dir, 'seed');
        await writeSeed(dir, [part, other]);
        await installOwners(join(data.dir, 'data'), silentReport, [[LIBRARY_OWNER_ID, [dir]]]);
        const state: Record<string, unknown> = { ...part.state, summary: 'The direction a collection is sorted in, up or down' };
        const { '@version': _stamp, ...content } = state;
        const { '@part': _header, ...body } = content;
        const hash = partHash('references', body as LibraryJsonObject);
        await writeSeed(dir, [{ path: part.path, state: { ...content, '@version': { version: '1.0.1', hash } } as Seed[number]['state'] }, other]);

        // Act
        const updated = await installOwners(join(data.dir, 'data'), silentReport, [[LIBRARY_OWNER_ID, [dir]]]);
        const changed = await storedNamespace(join(data.dir, 'data'), `${LIBRARY_OWNER_ID}/${part.path}`);
        const kept = await storedNamespace(join(data.dir, 'data'), `${LIBRARY_OWNER_ID}/${other.path}`);

        // Assert
        expect(updated).toBe(true);
        expect(changed.revision).toBe(2);
        expect(changed.state['summary']).toBe('The direction a collection is sorted in, up or down');
        expect(changed.state['@version']).toEqual({ version: '1.0.1', hash, revision: 2 });
        expect(kept.revision).toBe(1);
    }, INSTALL_TIMEOUT);

    it("should refuse a seeded release whose hash is not its content's, report it and install nothing", async () => {
        // Arrange
        const part = (await readSeed(seedDirOf(SEED_OWNERS.library))).find((namespace) => namespace.path === 'reference/universal.collection.sortDirection');
        if (part === undefined) throw new Error('No sort direction set');
        const dir = join(data.dir, 'seed');
        await writeSeed(dir, [{ path: part.path, state: { ...part.state, summary: 'Changed after its release' } }]);
        const errors = vi.spyOn(coreReport, 'error').mockImplementation(() => undefined);

        // Act
        const installed = await installOwners(join(data.dir, 'data'), silentReport, [[LIBRARY_OWNER_ID, [dir]]]);

        // Assert
        expect(installed).toBe(false);
        expect(errors.mock.calls.map((args) => String(args[1]))).toEqual([expect.stringContaining('has a release whose hash is not that of its content')]);
        errors.mockRestore();
    });
});
