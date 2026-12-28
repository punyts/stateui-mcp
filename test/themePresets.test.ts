import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { THEMES_OWNER_ID } from '@punyts/statenet/stateui';
import { call, inMemoryHarness, tempData } from './helpers.js';
import type { InMemoryHarness, TempData } from './helpers.js';

/** The theme org's themes by preset name, in the order ui_theme_create lists them: zinc first, then by subject and name */
const PRESETS = [
    'zinc', 'cupertino', 'fluent', 'material',
    'blue', 'green', 'orange', 'rose', 'slate', 'stone', 'violet',
    'ayu', 'catppuccin', 'dracula', 'everforest', 'gruvbox', 'kanagawa', 'nightOwl', 'nord', 'one', 'rosePine', 'solarized', 'tokyoNight'
] as const;

/** The pairs the 4.5 rule is for: body text on the surface and each tone's `on` on its `base` (inverse and disabled text are not body text) */
const BODY_PAIRS = /^color\.(text\.(base|muted)|(neutral|accent|danger|warning|success|info)\.on)$/;

interface Pair {
    mode: string;
    text: string;
    surface: string;
    ratio: number | 'unresolved';
    passesAA?: boolean;
}

interface ThemeValue {
    tokens: Record<string, unknown>;
    overlays: Record<string, { kind: string; tokens: Record<string, unknown> }>;
}

let data: TempData;
let harness: InMemoryHarness;

beforeEach(async () => {
    data = await tempData();
    harness = await inMemoryHarness(data.dir);
    // A preset that names a presentation links it from the theme org, as the server that installs the seed owners does
    await harness.services.installSeedOwner?.(THEMES_OWNER_ID, async () => readSeed(seedDirOf(SEED_OWNERS.themes)));
});

afterEach(async () => {
    await harness.close();
    await data.cleanup();
});

/** Creates a theme from the preset and reads it back */
async function fromPreset(preset: string): Promise<{ created: Record<string, unknown>; value: ThemeValue }> {
    const created = await call(harness.client, 'ui_theme_create', { name: `my-${preset.toLowerCase()}`, preset });
    const read = await call(harness.client, 'ui_get', { kind: 'themes', name: `my-${preset.toLowerCase()}` });
    return { created: created.body, value: read.body['value'] as ThemeValue };
}

function at(tree: unknown, path: string): unknown {
    return path.split('.').reduce<unknown>((node, key) => (typeof node === 'object' && node !== null ? (node as Record<string, unknown>)[key] : undefined), tree);
}

describe("the theme org's themes as presets", () => {
    it('should offer every theme org theme in ui_theme_create, each described once, with the shared phrase of a family said once and the address to link it by', async () => {
        // Act
        const { tools } = await harness.client.listTools();
        const create = tools.find((tool) => tool.name === 'ui_theme_create');
        const preset = (create?.inputSchema.properties as Record<string, { enum?: string[]; description: string }>)['preset']!;

        // Assert
        expect(preset.enum).toEqual([...PRESETS]);
        expect(preset.description).toContain('material (Android Material Design 3');
        expect(preset.description).toContain('zinc, blue, green, orange, rose, slate, stone, violet: crisp borders and small radius (shadcn/ui)');
        expect(preset.description).toContain('themes.theme.universal.<subject>.<name>');
    });

    it.each(PRESETS)('should create a valid theme from %s with its own light and dark modes, body text passing 4.5 in every mode', async (preset) => {
        // Act
        const { created, value } = await fromPreset(preset);
        const contrast = created['contrast'] as { modes: string[]; failing: Pair[] };

        // Assert
        expect(created).toMatchObject({ theme: `my-${preset.toLowerCase()}`, revision: 1, warnings: [] });
        expect(value.overlays['light']).toMatchObject({ kind: 'mode' });
        expect(value.overlays['dark']).toMatchObject({ kind: 'mode' });
        expect(at(value.tokens, 'color')).toBeUndefined();
        expect(contrast.modes).toEqual(['light', 'dark', 'contrast']);
        expect(contrast.failing.filter((pair) => BODY_PAIRS.test(pair.text))).toEqual([]);
    });

    it.each(PRESETS)('should give %s its own sans and mono fonts', async (preset) => {
        // Act
        const { value } = await fromPreset(preset);

        // Assert
        expect(at(value.tokens, 'font.family.sans')).toEqual(expect.any(String));
        expect(at(value.tokens, 'font.family.mono')).toEqual(expect.any(String));
    });

    it('should give each platform theme its own spacing, scaled by density', async () => {
        // Act
        const spaces = await Promise.all(['material', 'fluent', 'cupertino'].map(async (preset) => at((await fromPreset(preset)).value.tokens, 'space')));

        // Assert
        expect(spaces.map((space) => at(space, 'inset.md'))).toEqual(['calc(16px * {density.factor})', 'calc(12px * {density.factor})', 'calc(16px * {density.factor})']);
        expect(new Set(spaces.map((space) => JSON.stringify(space))).size).toBe(3);
    });

    it('should name the overlays a theme made from a preset already has, with their kind', async () => {
        // Act
        const { created, value } = await fromPreset('zinc');

        // Assert
        expect(Object.keys(created['overlays'] as object)).toEqual(Object.keys((value as unknown as { overlays?: object }).overlays ?? {}));
        expect((created['overlays'] as Record<string, string>)['dark']).toBe('mode');
    });

    it('should make any two presets differ in the accent or a surface', async () => {
        // Arrange
        const values = await Promise.all(PRESETS.map(async (preset) => (await fromPreset(preset)).value));
        const light = (value: ThemeValue, path: string): unknown => at(value.overlays['light']?.tokens, path);
        const SURFACES = ['color.surface.base', 'color.surface.raised', 'color.surface.sunken'];

        // Act / Assert
        for (const [i, a] of values.entries()) {
            for (const b of values.slice(i + 1)) {
                const differs = light(a, 'color.accent.base') !== light(b, 'color.accent.base') || SURFACES.some((path) => light(a, path) !== light(b, path));
                expect(differs).toBe(true);
            }
        }
    });
});
