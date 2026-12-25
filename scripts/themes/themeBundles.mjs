/**
 * The theme org's packs (docs/design/packs.md): one bundle per facet kind (every palette, every type scale, and so on)
 * and one per group of whole themes (platform, shadcn, editor), each `universal.<kind or group>.bundle`. Every pack is
 * free; its credit names the sources of its parts whose licences ask for attribution (MIT and Apache-2.0 keep their
 * notice). Apple's published values and the hand-made facets ask for none.
 */

/** The attribution each source asks for, by the short name its parts carry (`universal.<kind>.<short>`) */
const SHADCN_CREDIT = 'shadcn/ui and Tailwind CSS (MIT)';
const CREDITS = {
    material: 'Material Design 3, material-color-utilities (Apache-2.0)',
    fluent: 'Fluent 2, @fluentui/tokens (MIT)',
    shadcn: SHADCN_CREDIT,
    zinc: SHADCN_CREDIT,
    slate: SHADCN_CREDIT,
    stone: SHADCN_CREDIT,
    rose: SHADCN_CREDIT,
    blue: SHADCN_CREDIT,
    green: SHADCN_CREDIT,
    orange: SHADCN_CREDIT,
    violet: SHADCN_CREDIT,
    catppuccin: 'Catppuccin (MIT)',
    nord: 'Nord (MIT)',
    rosePine: 'Rosé Pine (MIT)',
    gruvbox: 'Gruvbox (MIT)',
    solarized: 'Solarized (MIT)',
    tokyoNight: 'Tokyo Night (MIT)',
    dracula: 'Dracula (MIT)',
    everforest: 'Everforest (MIT)',
    kanagawa: 'Kanagawa (MIT)',
    ayu: 'Ayu (MIT)',
    one: 'Atom One (MIT)',
    nightOwl: 'Night Owl (MIT)'
};

/** Each pack's title and summary, by the kind or group its parts' names carry */
const PACKS = {
    palette: ['Palettes', 'Colour palettes in light and dark: the platforms, shadcn/ui and the editor themes'],
    typography: ['Type scales', 'Type scales over system font stacks: the platforms, the editor themes and hand-made scales'],
    shape: ['Shapes', 'Corner radii and borders, from sharp to pill'],
    spacing: ['Spacing', 'Densities and the space between and around things, from compact to spacious'],
    elevation: ['Elevation', 'Shadows for raised, overlay and modal surfaces, from flat to deep'],
    motion: ['Motion', 'Durations and easing, from still to snappy'],
    presentation: ['Presentations', 'How components are drawn where an app leaves it to the theme: field titles, field boxes, dividers, stripes and more, from the platforms and hand-made for kinds of app'],
    material: ['Materials', 'Material sets for 3D scenes: the colour, roughness and metalness of each material, from toy to industrial'],
    platform: ['Platform themes', 'Whole themes that follow Material Design 3, Fluent 2 and Apple’s iOS'],
    shadcn: ['shadcn/ui themes', 'Whole themes after shadcn/ui: neutral greys with a coloured or near-black accent'],
    editor: ['Editor themes', 'Whole themes after popular code editor colour schemes, each in light and dark']
};

/** The credit of a set of part names: each source's attribution once, in the order first met; undefined when none asks */
function creditOf(names) {
    const credits = [...new Set(names.map((name) => CREDITS[name.split('.').at(-1)]).filter((credit) => credit !== undefined))];
    return credits.length === 0 ? undefined : credits.join('; ');
}

/** The packs of the theme org's theme parts, as parts of kind `bundles` */
export function themeBundles(parts) {
    const groups = new Map();
    for (const part of parts) {
        const group = part.name.split('.')[1];
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push(part.name);
    }
    return Object.entries(PACKS).filter(([group]) => groups.has(group)).map(([group, [title, summary]]) => {
        const names = groups.get(group);
        const credit = creditOf(names);
        return {
            kind: 'bundles',
            name: `universal.${group}.bundle`,
            body: { title, summary, sources: [], parts: { themes: names }, terms: { licence: 'free', ...(credit !== undefined && { credit }) } }
        };
    });
}
