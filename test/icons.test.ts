import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { seedReleaseProblem, starterId } from '@punyts/statenet/stateui';
import { CORE_ICON_NAMES } from '@punyts/stateui-components';
import { partContent } from '@punyts/stateui-app/core';
import type { JsonObject } from '@punyts/stateui-app/core';
import { beforeAll, describe, expect, it } from 'vitest';
import { ICON_ALIASES, readTabler, TABLER_CREDIT } from '../scripts/icons/tabler.mjs';
import type { TablerIcon, TablerPack } from '../scripts/icons/tabler.mjs';

/** A seed namespace's part body, without its header */
function bodyOf(state: JsonObject): JsonObject {
    const body: JsonObject = {};
    for (const [key, value] of Object.entries(state)) if (key !== '@part') body[key] = value;
    return partContent(body);
}

/** The icon asset a Tabler icon is: its category under `ui` as its taxonomy */
function assetOf({ category, tags, outline, filled }: Omit<TablerIcon, 'name'>): JsonObject {
    const taxonomy = `ui.${category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'system'}`;
    return { type: 'icon', taxonomy, tags, outline, ...(filled !== undefined && { filled }) } as unknown as JsonObject;
}

let seed: Awaited<ReturnType<typeof readSeed>>;
let tabler: { version: string; icons: TablerIcon[]; packs: TablerPack[] };

beforeAll(async () => {
    seed = await readSeed(seedDirOf(SEED_OWNERS.icons));
    tabler = await readTabler(CORE_ICON_NAMES);
}, 120_000);

const ofKind = (kind: string) => seed.filter((namespace) => namespace.path.split('/')[0] === kind);

describe('the icons org seed', () => {
    it('should hold every Tabler icon as it converts now, brand icons left out (npm run icons:build after a Tabler bump)', () => {
        // Act
        const stored = new Map(ofKind('asset').map((namespace) => [namespace.path.split('/')[1], bodyOf(namespace.state)]));

        // Assert
        expect(stored.size).toBe(tabler.icons.length);
        expect([...stored.keys()].filter((name) => name?.startsWith('brand-'))).toEqual([]);
        for (const { name, ...icon } of tabler.icons) expect(stored.get(name), name).toEqual(assetOf(icon));
    });

    it('should pack the icons by Tabler category plus a core pack of the icons the components draw, each free with Tabler credited', () => {
        // Act
        const stored = new Map(ofKind('bundle').map((namespace) => [namespace.path.split('/')[1], bodyOf(namespace.state)]));

        // Assert
        expect([...stored.keys()].sort()).toEqual(tabler.packs.map((pack) => pack.name).sort());
        for (const pack of tabler.packs) {
            expect(stored.get(pack.name), pack.name).toMatchObject({ title: pack.title, parts: { assets: pack.icons }, terms: { licence: 'free', credit: TABLER_CREDIT } });
        }
        const core = stored.get('core') as { parts: { assets: string[] } };
        expect(core.parts.assets).toEqual(expect.arrayContaining([...CORE_ICON_NAMES, ...Object.keys(ICON_ALIASES)]));
    });

    it('should give every part its starter id and a release whose hash is that of its content', () => {
        // Assert
        expect(seed.length).toBeGreaterThan(4000);
        for (const namespace of seed) {
            const [key, name] = namespace.path.split('/');
            const kind = key === 'asset' ? 'assets' : 'bundles';
            expect(namespace.state['@part'], namespace.path).toMatchObject({ kind, id: starterId(`${kind}/${name}`) });
            expect(seedReleaseProblem(namespace), namespace.path).toBeUndefined();
        }
    });

    it('should draw each semantic name like the Tabler icon it stands for', () => {
        // Act
        const stored = new Map(ofKind('asset').map((namespace) => [namespace.path.split('/')[1], bodyOf(namespace.state)]));

        // Assert
        for (const [alias, target] of Object.entries(ICON_ALIASES)) {
            expect(stored.get(alias)?.['outline'], alias).toEqual(stored.get(target)?.['outline']);
            expect(stored.get(alias)?.['tags'], alias).toEqual(expect.arrayContaining([target]));
        }
    });
});
