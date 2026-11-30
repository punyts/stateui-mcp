import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { UseCaseReport } from '../application/ports/UseCaseReport.js';
import type { UiFileRepository } from '../application/ports/UiFileRepository.js';
import type { UiFileStore } from '../application/ports/UiFileStore.js';
import type { CreateUiPartInput, UiPartRepository } from '../application/ports/UiPartRepository.js';
import { MAX_FILE_BYTES } from '../domain/UiFile.js';
import { PART_KINDS } from '../domain/partName.js';
import type { PartKind } from '../domain/partName.js';
import { packageRoot } from '../infrastructure/http/packageRoot.js';
import { isAppId, PartFolders } from '../infrastructure/storage/PartFolders.js';

/** The name of the app the showcase installs */
export const SHOWCASE_APP = 'component-showcase';

/** The built showcase parts this package ships, in the layout of a data directory (`npm run showcase:build` writes them) */
export function showcasePartsDir(): string {
    return join(packageRoot(), 'showcase', 'parts');
}

function isMissing(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && (error.code === 'ENOENT' || error.code === 'ENOTDIR');
}

async function entries(dir: string): Promise<string[]> {
    try {
        return await readdir(dir);
    } catch (error) {
        if (isMissing(error)) return [];
        throw error;
    }
}

async function exists(path: string): Promise<boolean> {
    try {
        await stat(path);
        return true;
    } catch (error) {
        if (isMissing(error)) return false;
        throw error;
    }
}

export interface InstallShowcaseOptions {
    /** The empty workspace's storage: the showcase goes in only when it holds no part */
    readonly parts: UiPartRepository;
    readonly files: UiFileRepository;
    readonly fileStore: UiFileStore;
    readonly report: UseCaseReport;
    /** The built parts to install; default the package's showcase */
    readonly sourceDir?: string;
}

/**
 * Installs the component showcase into an owner's parts: every part with its id, and the uploaded files of its apps with
 * their bytes. Only an owner with no part at all gets it, so deleting the showcase keeps it deleted while anything else
 * is there. True when it installed
 */
export async function installShowcase(options: InstallShowcaseOptions): Promise<boolean> {
    const source = options.sourceDir ?? showcasePartsDir();
    let empty = true;
    for (const kind of PART_KINDS) if ((await options.parts.list(kind)).length > 0) empty = false;
    if (!(await exists(source))) {
        if (empty) options.report.info('Component showcase not installed: its parts are missing from the package', { source });
        return false;
    }
    const folders = new PartFolders(source);
    if (empty) {
        // every part in one batch: all of them land or none, so a start cut short never leaves half a showcase
        const inputs: CreateUiPartInput<PartKind>[] = [];
        for (const kind of PART_KINDS) {
            for (const entry of (await entries(folders.kindDir(kind))).sort()) {
                if (!entry.endsWith('.json')) continue;
                const part = JSON.parse(await readFile(join(folders.kindDir(kind), entry), 'utf8')) as { id: string; name: string; body: object };
                inputs.push({ kind, name: part.name, body: part.body as never, id: part.id });
            }
        }
        const created = await options.parts.createAll(inputs);
        if (created.kind !== 'created') throw new Error(`The showcase could not be installed: ${created.kind === 'invalid' ? created.reason : `${created.kind} ${created.part.kind}/${created.part.name}`}`);
    }
    // the files of a showcase app that is there, each once: a start cut short after the parts lands the rest here
    for (const appId of (await entries(folders.root)).filter(isAppId)) {
        if ((await options.parts.findById('apps', appId)) === undefined) continue;
        const index = JSON.parse(await readFile(join(folders.dir(appId), 'files.json'), 'utf8').catch(() => '[]')) as Array<{ id: string; name: string; type: string }>;
        for (const file of index) {
            if ((await options.files.findById(appId, file.id)) !== undefined) continue;
            const bytes = await readFile(folders.fileBytes(appId, file.id));
            const saved = await options.fileStore.save(appId, file.id, (async function* () {
                yield new Uint8Array(bytes);
            })(), MAX_FILE_BYTES);
            if (saved.kind !== 'saved') throw new Error(`The showcase file ${file.name} is too large`);
            await options.files.add({ id: file.id, appId, name: file.name, size: saved.size, type: file.type, sha256: saved.sha256 });
        }
    }
    if (!empty) return false;
    options.report.info('Installed the component showcase in the new workspace', { app: SHOWCASE_APP });
    return true;
}
