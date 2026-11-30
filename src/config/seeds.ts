import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { report } from '@punyts/core';
import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import type { Seed, SeedInstall } from '@punyts/statenet';
import type { UseCaseReport } from '../application/ports/UseCaseReport.js';
import type { UiFileRepository } from '../application/ports/UiFileRepository.js';
import type { UiFileStore } from '../application/ports/UiFileStore.js';
import type { UiPartRepository } from '../application/ports/UiPartRepository.js';
import { SeedPartError, starterId } from '../domain/starterId.js';
import type { SeedInstallOptions } from '../domain/starterId.js';
import { MAX_FILE_BYTES } from '../domain/UiFile.js';
import { packageRoot } from '../infrastructure/http/packageRoot.js';

/** The name of the component showcase's app */
export const SHOWCASE_APP = 'component-showcase';

/**
 * The seeds every new owner of a stateui-mcp or a Magnetic person's own space starts with, as copies in its own tree:
 * the component showcase (owner 3) and the demo apps (owner 2)
 */
export const STARTER_SEEDS: readonly string[] = Object.freeze([SEED_OWNERS.showcase, SEED_OWNERS.demo]);

/**
 * The id of the library's seed owner (statenet's `SEED_OWNERS.library`, 4) in a stateui-mcp data folder, beside the
 * server's own owner: the pattern library (docs/design/statenet-library.md) is installed there, never copied into an
 * owner, since owners read the library rather than keep it
 */
export const LIBRARY_OWNER_ID = '00000000-0000-4000-8000-000000000004';

/** The seed owners a stateui-mcp server installs beside its own owner: the owner's id and the seed it holds */
export const SEED_OWNER_IDS: ReadonlyArray<readonly [string, string]> = Object.freeze([[LIBRARY_OWNER_ID, SEED_OWNERS.library] as const]);

/** The files the showcase's app uses (a 3D model, the picture drawImage draws), which stay in the edge's file store until media are state */
export function showcaseFilesDir(): string {
    return join(packageRoot(), 'showcase', 'files');
}

/** The file types of the showcase's files, by extension */
const FILE_TYPES: Readonly<Record<string, string>> = { '.glb': 'model/gltf-binary', '.png': 'image/png' };

/** The id of a showcase file: the starter id its examples name it by (`file/<name>`) */
export function showcaseFileId(name: string): string {
    return starterId(`file/${name}`);
}

/**
 * A part storage that installs seeds through the owner's node, reading the seed only for an owner with no part, or on
 * every call for a seed's own owner (`update`)
 */
export interface SeedParts extends Pick<UiPartRepository, 'findByName'> {
    installSeed(load: () => Promise<Seed>, options?: SeedInstallOptions): Promise<SeedInstall>;
}

export interface InstallStartersOptions {
    readonly parts: SeedParts;
    readonly files: UiFileRepository;
    readonly fileStore: UiFileStore;
    readonly report: UseCaseReport;
    /** The seed folders to install, in order; the package's `STARTER_SEEDS` by default */
    readonly seedDirs?: readonly string[];
    /** The showcase's files; the package's by default */
    readonly filesDir?: string;
    /**
     * The owner is the seeds' own (a seed owner: 2, 3 or 4, never a person's or an org's): a seed that changed since it
     * was installed replaces the namespaces that differ, as one batch
     */
    readonly seedOwner?: boolean;
}

/** The seeds of several folders as one, refusing two that hold the same namespace */
export async function seedsOf(dirs: readonly string[]): Promise<Seed> {
    const merged = new Map<string, Seed[number]>();
    for (const dir of dirs) {
        for (const namespace of await readSeed(dir)) {
            if (merged.has(namespace.path)) throw new Error(`Two seeds hold ${namespace.path}`);
            merged.set(namespace.path, namespace);
        }
    }
    return [...merged.values()].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/**
 * Installs seeds (docs/design/statenet-seed.md, "Seeds"), the starter seeds by default, in an owner with no part at
 * all: the folders read as one seed only then, and installed through the owner's node as one batch, so a start cut
 * short never leaves half of them. Deleting a starter keeps it deleted while anything else is there. When the seed
 * just landed and holds the showcase's app, its files are added. A seed owner (`seedOwner`) is brought up to its seed
 * instead: what differs is replaced. A seed that is not valid is reported as an error and installs nothing, and the
 * owner opens without it. True when it installed or updated
 */
export async function installStarters(options: InstallStartersOptions): Promise<boolean> {
    const dirs = options.seedDirs ?? STARTER_SEEDS.map(seedDirOf);
    let installed: SeedInstall;
    try {
        installed = await options.parts.installSeed(async () => {
            try {
                return await seedsOf(dirs);
            } catch (error) {
                throw new SeedPartError(error instanceof Error ? error.message : String(error));
            }
        }, options.seedOwner === true ? { update: true } : {});
    } catch (error) {
        if (!(error instanceof SeedPartError)) throw error;
        report.error('A seed was not installed, and the owner opens without it: %s', [error.message]);
        return false;
    }
    if (installed.result === 'present') return false;
    const app = await options.parts.findByName('apps', SHOWCASE_APP);
    if (app !== undefined) {
        const dir = options.filesDir ?? showcaseFilesDir();
        const names = await readdir(dir).catch(() => [] as string[]);
        for (const name of names.sort()) {
            const type = FILE_TYPES[name.slice(name.lastIndexOf('.'))];
            if (type === undefined) continue;
            const id = showcaseFileId(name);
            if ((await options.files.findById(app.id, id)) !== undefined) continue;
            const bytes = await readFile(join(dir, name));
            const saved = await options.fileStore.save(app.id, id, (async function* () {
                yield new Uint8Array(bytes);
            })(), MAX_FILE_BYTES);
            if (saved.kind !== 'saved') throw new Error(`The showcase file ${name} is too large`);
            await options.files.add({ id, appId: app.id, name, size: saved.size, type, sha256: saved.sha256 });
        }
    }
    if (installed.result === 'updated') options.report.info('Updated a seed owner to its seed', { namespaces: String(installed.namespaces) });
    else options.report.info('Installed seeds in the new workspace', { namespaces: String(installed.namespaces) });
    return true;
}

/** What `installSeedOwners` installs through: a server's services that order their own namespaces */
export interface SeedOwnerServices {
    readonly installSeedOwner?: (ownerId: string, load: () => Promise<Seed>) => Promise<SeedInstall>;
    readonly files: UiFileRepository;
    readonly fileStore: UiFileStore;
}

/**
 * Installs the seed owners of `SEED_OWNER_IDS` (the library) into a server's storage, as Magnetic installs its seed
 * owners: the seed's namespaces at the seed owner's own addresses, not copies in the server's owner; an owner installed
 * before gets what changed in its seed replaced. Services without `installSeedOwner` (a server on a statenet) install none. `owners` pairs each owner's
 * id with its seed folder. True when any installed
 */
export async function installSeedOwners(
    services: SeedOwnerServices,
    report: UseCaseReport,
    owners: ReadonlyArray<readonly [string, string]> = SEED_OWNER_IDS.map(([ownerId, owner]) => [ownerId, seedDirOf(owner)] as const)
): Promise<boolean> {
    const install = services.installSeedOwner;
    if (install === undefined) return false;
    let any = false;
    for (const [ownerId, dir] of owners) {
        // installSeedOwner installs as the seed's own owner (update)
        const parts: SeedParts = { installSeed: (load) => install(ownerId, load), findByName: async () => undefined };
        if (await installStarters({ parts, files: services.files, fileStore: services.fileStore, report, seedDirs: [dir], seedOwner: true })) any = true;
    }
    return any;
}
