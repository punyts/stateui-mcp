import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Seed } from '@punyts/statenet';
import { partHash } from '@punyts/stateui-app/core';
import type { JsonObject } from '@punyts/stateui-app/core';
import { LIBRARY_OWNER_ID, PART_KEYS, partState, starterId } from '@punyts/statenet/stateui';
import type { PatternEntry } from '@punyts/statenet/stateui';
import type { InMemoryHarness } from './helpers.js';

/** The library's screen patterns (scripts/library/screens), by the part names the library owner releases them under */
const SCREENS_DIR = resolve(import.meta.dirname, '..', 'scripts', 'library', 'screens');
export const SCREENS: readonly PatternEntry[] = readdirSync(SCREENS_DIR).filter((file) => file.endsWith('.pattern.json')).sort().map((file) => ({
    ...(JSON.parse(readFileSync(join(SCREENS_DIR, file), 'utf8')) as Omit<PatternEntry, 'name'>),
    kind: 'screen',
    name: `universal.screen.${file.slice(0, -'.pattern.json'.length)}`
}) as PatternEntry);

/** The library seed: every screen pattern released at 1.0.0 */
export function librarySeed(): Seed {
    return SCREENS.map(({ name, ...body }) => {
        const hash = partHash('patterns', body as unknown as JsonObject);
        const state = partState({ id: starterId(`patterns/${name}`), kind: 'patterns', createdAt: '2026-12-01T00:00:00.000Z' }, { ...body, '@version': { version: '1.0.0', hash } } as never);
        return { path: `${PART_KEYS.patterns}/${name}`, state: state as never };
    }).sort((a, b) => (a.path < b.path ? -1 : 1));
}

/** Installs the library's screen patterns at the library owner of a harness */
export async function installLibraryScreens(harness: InMemoryHarness): Promise<void> {
    const install = harness.services.installSeedOwner;
    if (install === undefined) throw new Error('The services install no seed owners');
    await install(LIBRARY_OWNER_ID, async () => librarySeed());
}
