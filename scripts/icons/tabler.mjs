// Reads the Tabler icon set (MIT, https://tabler.io/icons) from the pinned `@tabler/icons` package into the icons org's
// icon parts and packs (docs/design/packs.md): every icon but the brand icons, each with its category and tags, its
// outline paths and its filled paths where Tabler ships them; one pack per Tabler category, and the `core` pack of the
// icons the components draw (`CORE_ICON_NAMES`) plus the semantic aliases (`close` draws `x`), each an icon of its own.
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgToPaths } from './convert.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const BRAND_PREFIX = 'brand-';

/** The credit Tabler's licence asks for, carried by every pack's terms */
export const TABLER_CREDIT = 'Tabler Icons by Paweł Kuna, MIT licence (https://tabler.io/icons)';

/** Semantic icon names and the Tabler icon each one draws: icons of their own in the core pack, with their target's paths */
export const ICON_ALIASES = Object.freeze({
    close: 'x',
    delete: 'trash',
    warning: 'alert-triangle',
    error: 'alert-circle',
    success: 'circle-check',
    info: 'info-circle'
});

/** Finds the installed `@tabler/icons` folder by walking up from this folder (its `exports` map hides `package.json`) */
export function findTablerRoot(from = HERE) {
    let folder = resolve(from);
    for (;;) {
        const candidate = join(folder, 'node_modules', '@tabler', 'icons');
        if (existsSync(join(candidate, 'icons.json'))) return candidate;
        const parent = dirname(folder);
        if (parent === folder) throw new Error(`@tabler/icons is not installed above ${from}`);
        folder = parent;
    }
}

/** A Tabler category as a pack name's last segment: `E-commerce` is `e-commerce`, `Version control` `version-control` */
export function categorySlug(category) {
    return category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * The Tabler set as icon parts and packs: `{ version, icons: [{ name, category, tags, outline, filled? }], packs:
 * [{ name, title, summary, icons }] }`, icons and packs in name order. Fails when an icon has no outline, when a core
 * name is neither a Tabler icon nor a semantic name, or when an alias is also a Tabler name
 */
export async function readTabler(coreNames, tablerRoot = findTablerRoot()) {
    const manifest = JSON.parse(await readFile(join(tablerRoot, 'package.json'), 'utf8'));
    const metadata = JSON.parse(await readFile(join(tablerRoot, 'icons.json'), 'utf8'));
    const filledNames = new Set((await readdir(join(tablerRoot, 'icons', 'filled'))).filter((file) => file.endsWith('.svg')).map((file) => file.slice(0, -4)));
    const byName = new Map();
    for (const name of Object.keys(metadata).sort()) {
        if (name.startsWith(BRAND_PREFIX)) continue;
        const entry = metadata[name];
        if (typeof entry.category !== 'string' || entry.category === '' || !Array.isArray(entry.tags)) throw new Error(`@tabler/icons@${manifest.version}: "${name}" has no category or tags`);
        const outline = svgToPaths(await readFile(join(tablerRoot, 'icons', 'outline', `${name}.svg`), 'utf8'), 'outline');
        if (outline.length === 0) throw new Error(`The outline icon "${name}" has no paths`);
        const filled = filledNames.has(name) ? svgToPaths(await readFile(join(tablerRoot, 'icons', 'filled', `${name}.svg`), 'utf8'), 'filled') : undefined;
        const tags = [...new Set(entry.tags.map(String).filter((tag) => tag.trim() !== ''))];
        byName.set(name, { name, category: entry.category, tags, outline, ...(filled !== undefined && filled.length > 0 && { filled }) });
    }
    for (const [alias, target] of Object.entries(ICON_ALIASES)) {
        if (byName.has(alias)) throw new Error(`The icon alias "${alias}" is also a Tabler icon`);
        const icon = byName.get(target);
        if (icon === undefined) throw new Error(`The icon alias "${alias}" draws "${target}", which is not a Tabler icon`);
        byName.set(alias, { ...icon, name: alias, tags: [target, ...icon.tags] });
    }
    const missing = coreNames.filter((name) => !byName.has(name));
    if (missing.length > 0) throw new Error(`Core icons that are neither Tabler icons nor semantic names: ${missing.join(', ')}`);
    const icons = [...byName.values()].sort((a, b) => (a.name < b.name ? -1 : 1));
    const categories = new Map();
    for (const icon of icons) {
        if (Object.hasOwn(ICON_ALIASES, icon.name)) continue;
        categories.set(icon.category, [...(categories.get(icon.category) ?? []), icon.name]);
    }
    const core = [...new Set([...coreNames, ...Object.keys(ICON_ALIASES)])].sort();
    const packs = [
        { name: 'core', title: 'Core icons', summary: `The ${core.length} icons the components draw, and the semantic names (close, delete, warning, error, success, info); the runtime carries them`, icons: core },
        ...[...categories.entries()]
            .map(([category, names]) => ({ name: `tabler.${categorySlug(category)}`, title: `${category} icons`, summary: `Tabler's ${category.toLowerCase()} icons (${names.length})`, icons: names }))
            .sort((a, b) => (a.name < b.name ? -1 : 1))
    ];
    return { version: manifest.version, icons, packs };
}
