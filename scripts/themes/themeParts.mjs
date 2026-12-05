import { THEMES } from './sources.mjs';

/** Text needs 4.5:1, chart colours 3:1; each target carries a small margin so rounding never drops a pair below */
const TEXT = 4.6;
const DATA = 3.1;

const TONES = ['neutral', 'accent', 'danger', 'warning', 'success', 'info'];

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

/** A tone's base, on and soft colours: the text on it is the given one, else the best of the theme's own */
function tone(spec, surface, text, isDark) {
    const given = typeof spec === 'string' ? { base: spec } : spec;
    const candidates = isDark ? [surface.base, '#000000', text.base, '#ffffff'] : ['#ffffff', surface.base, text.base, '#000000'];
    const on = given.on ?? candidates.find((candidate) => contrast(given.base, candidate) >= TEXT) ?? candidates.reduce((best, candidate) => (contrast(given.base, candidate) > contrast(given.base, best) ? candidate : best));
    const base = ensure(given.base, on, TEXT);
    const soft = given.soft ?? mix(surface.base, base, isDark ? 0.24 : 0.14);
    return { base, soft, on };
}

/** The `color` tree and the elevation of one mode of a theme source */
function mode(source, isDark) {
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
    const categorical = Object.fromEntries(source.data.map((color, index) => [String(index + 1), data(color)]));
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
        backdrop: source.backdrop ?? (isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(9, 9, 11, 0.5)'),
        data: { categorical, sequential, diverging }
    };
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
            light: { kind: 'mode', tokens: mode(theme.modes.light, false) },
            dark: { kind: 'mode', tokens: mode(theme.modes.dark, true) }
        }
    };
}

/** Every theme of the theme org as a part, by part name, in source order */
export function themeParts() {
    return THEMES.map((theme) => ({ kind: 'themes', name: theme.name, body: themePartOf(theme) }));
}
