import { FACET_KINDS, facetOfPath } from '@punyts/stateui-app/core';
import { HANDMADE_FACETS, SHARED_FACETS } from './facets.mjs';
import { cardLookPresentations, checkLooksDiffer, HANDMADE_PRESENTATIONS, PLATFORM_PRESENTATIONS } from './presentations.mjs';
import { THEMES } from './sources.mjs';

/** Text needs 4.5:1, chart colours 3:1; each target carries a small margin so rounding never drops a pair below */
const TEXT = 4.6;
const DATA = 3.1;

const TONES = ['neutral', 'accent', 'danger', 'warning', 'success', 'info'];

/** The ranked colours after the accent; a source that does not give one takes it from its data colours */
const RANKED = ['secondary', 'tertiary'];

function rgb(hex) {
    const value = hex.replace('#', '');
    return [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16));
}

function hex(channels) {
    return `#${channels.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;
}

/** `a` moved toward `b` by `t` (0 to 1), in sRGB */
export function mix(a, b, t) {
    const x = rgb(a);
    const y = rgb(b);
    return hex(x.map((c, i) => c + ((y[i] ?? 0) - c) * t));
}

function luminance(color) {
    const linear = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    const [r, g, b] = rgb(color).map(linear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio of two opaque colours */
export function contrast(a, b) {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
}

/** The hue of an opaque colour, in degrees */
function hue(color) {
    const [r, g, b] = rgb(color).map((c) => c / 255);
    const max = Math.max(r, g, b);
    const delta = max - Math.min(r, g, b);
    if (delta === 0) return 0;
    const sector = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    return (sector * 60 + 360) % 360;
}

/** How coloured a colour is, 0 for a grey to 1: the spread of its channels */
const chroma = (color) => {
    const channels = rgb(color);
    return (Math.max(...channels) - Math.min(...channels)) / 255;
};

const hueGap = (a, b) => {
    const gap = Math.abs(hue(a) - hue(b));
    return Math.min(gap, 360 - gap);
};

/**
 * The ranked colours of a mode: each one the source names, else the data colour farthest in hue from the accent and the
 * ranked colours before it, among the data colours that are not near grey (all of them when every one is)
 */
function rankedOf(source) {
    const taken = [typeof source.accent === 'string' ? source.accent : source.accent.base];
    const ranked = {};
    for (const name of RANKED) {
        const given = source[name];
        const chosen =
            given ??
            (source.data.some((color) => chroma(color) >= 0.15) ? source.data.filter((color) => chroma(color) >= 0.15) : source.data)
                .filter((color) => !taken.includes(color))
                .reduce((best, color) => (Math.min(...taken.map((t) => hueGap(color, t))) > Math.min(...taken.map((t) => hueGap(best, t))) ? color : best));
        ranked[name] = chosen;
        taken.push(typeof chosen === 'string' ? chosen : chosen.base);
    }
    return ranked;
}

/** Throws when a colour's text falls below 4.5:1 on it, the theme's text below 4.5:1 on its fill, or its own text on its fill or the page */
function checkPairs(name, color) {
    const families = [...TONES, ...RANKED].map((tone) => [tone, color[tone]]);
    for (const [n, family] of Object.entries(color.data.categorical)) families.push([`data.categorical.${n}`, family]);
    for (const [path, family] of families) {
        if (contrast(family.base, family.on) < 4.5) throw new Error(`${name}: color.${path}.on is below 4.5:1 on its base`);
        if (contrast(color.text.base, family.soft) < 4.5) throw new Error(`${name}: color.text.base is below 4.5:1 on color.${path}.soft`);
        for (const background of [family.soft, color.surface.base]) {
            if (contrast(family.text, background) < 4.5) throw new Error(`${name}: color.${path}.text is below 4.5:1 on its soft fill or the page`);
        }
    }
}

/** `color` moved away from `against` (toward black or white) in small steps until the pair reaches `ratio` */
function ensure(color, against, ratio) {
    if (contrast(color, against) >= ratio) return color;
    const target = luminance(against) > 0.18 ? '#000000' : '#ffffff';
    for (let step = 1; step <= 50; step += 1) {
        const moved = mix(color, target, step / 50);
        if (contrast(moved, against) >= ratio) return moved;
    }
    return target;
}

/** `color` made to reach `ratio` against every one of `backgrounds` */
function ensureAll(color, backgrounds, ratio) {
    let result = color;
    for (let round = 0; round < 4; round += 1) for (const background of backgrounds) result = ensure(result, background, ratio);
    return result;
}

/**
 * A tone's base, on, soft and text colours: the text on it is the given one, else the best of the theme's own; its own
 * text (a soft chip's, a link's) is its base moved toward the page's text until it reads on its soft fill and the page
 */
function tone(spec, surface, text, isDark, preferWhite = true) {
    const given = typeof spec === 'string' ? { base: spec } : spec;
    const candidates = isDark ? [surface.base, '#000000', text.base, '#ffffff'] : ['#ffffff', surface.base, text.base, '#000000'];
    // A mid tone that white nearly reads on (3:1) is darkened until it does: dark text on a mid blue or red passes the
    // ratio but reads weakly, and light themes put white on their buttons; chart colours (preferWhite false) keep theirs
    const whiteNear = preferWhite && !isDark && contrast(given.base, '#ffffff') >= 3;
    const on = given.on ?? (whiteNear ? '#ffffff' : undefined) ?? candidates.find((candidate) => contrast(given.base, candidate) >= TEXT) ?? candidates.reduce((best, candidate) => (contrast(given.base, candidate) > contrast(given.base, best) ? candidate : best));
    const base = ensure(given.base, on, TEXT);
    // The fill moves toward the page until the theme's text reads on it
    let soft = given.soft ?? mix(surface.base, base, isDark ? 0.24 : 0.14);
    for (let step = 1; step <= 20 && contrast(text.base, soft) < TEXT; step += 1) soft = mix(given.soft ?? soft, surface.base, step / 20);
    const own = given.text ?? ensureAll(base, [soft, surface.base, surface.raised], TEXT);
    return { base, soft, on, text: own };
}

/** The `color` tree and the elevation of one mode of a theme source */
function mode(source, isDark, name) {
    const { surface, border } = source;
    const backgrounds = [surface.base, surface.raised, surface.sunken, surface.overlay];
    const textBase = ensureAll(source.text.base, backgrounds, TEXT);
    const text = {
        base: textBase,
        muted: ensureAll(source.text.muted, backgrounds, TEXT),
        inverse: surface.base,
        disabled: source.text.disabled ?? mix(textBase, surface.base, 0.6)
    };
    const tones = Object.fromEntries(TONES.map((name) => [name, tone(source[name], surface, text, isDark)]));
    const data = (color) => ensure(color, surface.base, DATA);
    const ranked = Object.fromEntries(Object.entries(rankedOf(source)).map(([name, spec]) => [name, tone(spec, surface, text, isDark)]));
    const categorical = Object.fromEntries(source.data.map((color, index) => [String(index + 1), tone(data(color), surface, text, isDark, false)]));
    const accent = data(tones.accent.base === text.base ? tones.info.base : tones.accent.base);
    const sequential = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((step) => [String(step + 1), data(mix(accent, text.base, step * 0.14))]));
    const negative = data(tones.danger.base);
    const positive = data(tones.info.base);
    const diverging = {
        neg3: data(mix(negative, text.base, 0.4)),
        neg2: data(mix(negative, text.base, 0.2)),
        neg1: negative,
        zero: data(text.muted),
        pos1: positive,
        pos2: data(mix(positive, text.base, 0.2)),
        pos3: data(mix(positive, text.base, 0.4))
    };
    const color = {
        surface: { ...surface },
        text,
        border: { ...border },
        focus: '{color.accent.base}',
        ...tones,
        ...ranked,
        backdrop: source.backdrop ?? (isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(9, 9, 11, 0.5)'),
        data: { categorical, sequential, diverging }
    };
    checkPairs(name, color);
    const tokens = { color };
    if (source.elevation !== undefined) {
        tokens.elevation = Object.fromEntries(Object.entries(source.elevation).map(([level, shadow]) => [level, { shadow }]));
    }
    return tokens;
}

/** The theme part body of one theme source: its summary, base tokens, and a light and a dark mode overlay */
export function themePartOf(theme) {
    return {
        summary: theme.summary,
        tokens: theme.tokens,
        overlays: {
            light: { kind: 'mode', tokens: mode(theme.modes.light, false, `${theme.name ?? theme.summary} light`) },
            dark: { kind: 'mode', tokens: mode(theme.modes.dark, true, `${theme.name ?? theme.summary} dark`) }
        }
    };
}

const KIND_WORDS = { palette: 'colours, light and dark', typography: 'type', spacing: 'spacing', shape: 'corners, borders and focus ring', elevation: 'shadows', motion: 'motion' };

/** A token tree split by the kind of facet each leaf belongs to; leaves no facet holds go under `theme` */
function splitTree(tree, prefix = [], into = {}) {
    for (const [key, value] of Object.entries(tree)) {
        const path = [...prefix, key];
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            splitTree(value, path, into);
            continue;
        }
        const kind = facetOfPath(path) ?? 'theme';
        let node = (into[kind] ??= {});
        for (const segment of path.slice(0, -1)) node = node[segment] ??= {};
        node[path.at(-1)] = value;
    }
    return into;
}

/**
 * A theme source as facets and a theme that names them (docs/design/theme-facets.md): each kind of facet takes its
 * groups from the base tokens and the mode overlays, and the theme keeps only what no facet holds. A facet is named
 * after its theme (`universal.palette.nord`); shadcn/ui's themes share every facet but their palette, and a facet several
 * sources give the same values is the shared one SHARED_FACETS names
 */
function splitTheme(theme) {
    const flat = themePartOf(theme);
    const [, subject, short] = theme.name.split('.');
    const title = subject === 'shadcn' ? 'shadcn/ui' : theme.summary.split(':')[0];
    const base = splitTree(flat.tokens);
    const overlays = Object.fromEntries(Object.entries(flat.overlays).map(([name, overlay]) => [name, splitTree(overlay.tokens)]));
    const facets = [];
    const named = {};
    for (const kind of FACET_KINDS) {
        const facetOverlays = Object.fromEntries(
            Object.entries(overlays).filter(([, split]) => split[kind] !== undefined).map(([name, split]) => [name, { kind: flat.overlays[name].kind, tokens: split[kind] }])
        );
        if (base[kind] === undefined && Object.keys(facetOverlays).length === 0) continue;
        const own = subject === 'shadcn' && kind !== 'palette' ? 'shadcn' : short;
        const owner = subject === 'shadcn' && kind === 'palette' ? `${theme.summary.split(':')[0]} (shadcn/ui)` : title;
        const shared = SHARED_FACETS.find((candidate) => candidate.kind === kind && candidate.from.includes(own));
        const name = `universal.${kind}.${shared?.name ?? own}`;
        const body = {
            summary: shared?.summary ?? `${owner} ${KIND_WORDS[kind]}`,
            facet: kind,
            tokens: base[kind] ?? {},
            ...(Object.keys(facetOverlays).length > 0 && { overlays: facetOverlays })
        };
        facets.push({ kind: 'themes', name, body });
        named[kind] = name;
    }
    const platform = PLATFORM_PRESENTATIONS[short];
    if (subject === 'platform' && platform !== undefined) {
        const { kind, ...body } = platform;
        const name = `universal.${kind}.${short}`;
        facets.push({ kind: 'themes', name, body: { ...body, facet: kind } });
        named[kind] = name;
    }
    const leftover = Object.fromEntries(Object.entries(overlays).filter(([, split]) => split.theme !== undefined).map(([name, split]) => [name, { kind: flat.overlays[name].kind, tokens: split.theme }]));
    const body = { summary: flat.summary, facets: named, tokens: base.theme ?? {}, ...(Object.keys(leftover).length > 0 && { overlays: leftover }) };
    return { facets, theme: { kind: 'themes', name: theme.name, body } };
}

/**
 * Every part of the theme org: the facets first (hand-made, then each theme's, once each), then the themes, each
 * naming its facets. Two themes that give a facet the same name must give it the same body, and no two facets of a kind
 * hold the same values
 */
export function themeParts() {
    checkLooksDiffer();
    const facets = new Map(HANDMADE_FACETS.map(({ name, kind, summary, tokens }) => [name, { kind: 'themes', name, body: { summary, facet: kind, tokens } }]));
    for (const { name, kind, ...body } of HANDMADE_PRESENTATIONS) facets.set(name, { kind: 'themes', name, body: { ...body, facet: kind } });
    const platform = Object.entries(PLATFORM_PRESENTATIONS).map(([short, body]) => ({ ...body, name: `universal.presentation.${short}` }));
    for (const { name, kind, ...body } of cardLookPresentations([...platform, ...HANDMADE_PRESENTATIONS])) facets.set(name, { kind: 'themes', name, body: { ...body, facet: kind } });
    const themes = [];
    for (const source of THEMES) {
        const split = splitTheme(source);
        for (const facet of split.facets) {
            const existing = facets.get(facet.name);
            if (existing === undefined) facets.set(facet.name, facet);
            else if (JSON.stringify({ ...existing.body, summary: '' }) !== JSON.stringify({ ...facet.body, summary: '' })) throw new Error(`The facet ${facet.name} differs between themes`);
        }
        themes.push(split.theme);
    }
    const seen = new Map();
    for (const facet of facets.values()) {
        const { summary: _summary, ...values_ } = facet.body;
        const values = JSON.stringify(values_);
        const same = seen.get(values);
        if (same !== undefined) throw new Error(`The facets ${same} and ${facet.name} hold the same values: share them in SHARED_FACETS`);
        seen.set(values, facet.name);
    }
    return [...facets.values(), ...themes];
}

/** A theme org theme by its short name with every token in place, as a preset gives it; undefined when there is none */
export function flatTheme(short) {
    const theme = THEMES.find((candidate) => candidate.name.split('.').at(-1) === short);
    return theme === undefined ? undefined : themePartOf(theme);
}
