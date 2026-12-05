/**
 * The sources of the theme org's themes (owner 5, docs/design/shared-themes.md). `themeParts.mjs` turns each into a
 * theme part: it derives what a source leaves out (the soft tones, the text on each tone, the sequential and diverging
 * chart ramps) and moves any colour that misses its contrast minimum toward black or white until it passes. A theme's
 * name is its part name, `universal.<platform|shadcn|editor>.<name>`.
 *
 * Colours come from each project's published palette:
 * - platform.material: Material Design 3 baseline scheme (material-color-utilities, Apache-2.0)
 * - platform.fluent: Windows 11 / WinUI 3 and Fluent 2 tokens (@fluentui/tokens, MIT)
 * - platform.cupertino: Apple's published iOS system colours and type sizes (values only; no font or asset is shipped)
 * - shadcn.*: shadcn/ui's themes over Tailwind CSS's palettes (both MIT)
 * - editor.catppuccin: Latte and Mocha (MIT)
 * - editor.nord: Polar Night, Snow Storm, Frost and Aurora (MIT)
 * - editor.rosePine: Dawn and Main (MIT)
 * - editor.gruvbox: light and dark, medium contrast (MIT)
 * - editor.solarized: light and dark (MIT)
 * - editor.tokyoNight: Day and Night (MIT)
 * - editor.dracula: Dracula and Alucard (MIT)
 * - editor.everforest: light and dark, medium (MIT)
 * - editor.kanagawa: Wave and Lotus (MIT)
 * - editor.ayu: Light and Dark (MIT)
 * - editor.one: Atom's One Light and One Dark (MIT)
 * - editor.nightOwl: Night Owl and Light Owl (MIT)
 */

/** A tone: its base colour, and optionally the text on it and its soft fill */
/** shadcn/ui's type, radius and motion, which all its themes share */
const SHADCN_TOKENS = {
    ...type("'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", "'Geist Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace", {
        display: ['2.25rem', '800', '1.1'],
        title: ['1.5rem', '600', '1.25'],
        heading: ['1.125rem', '600', '1.35'],
        body: ['0.875rem', '400', '1.5'],
        label: ['0.875rem', '500', '1.4'],
        caption: ['0.75rem', '400', '1.4']
    }),
    ...spacing([8, 16, 24], [8, 12, 16], [16, 24, 32]),
    radius: { sm: '4px', md: '6px', lg: '8px' },
    motion: { duration: { fast: '100ms', base: '150ms', slow: '300ms' } }
};

const SHADCN_SHADOW = { raised: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', overlay: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)', modal: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)' };

/** Tailwind CSS's neutral ramps (MIT), the greys shadcn/ui's themes are built on */
const GREYS = {
    slate: { 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 400: '#94a3b8', 500: '#64748b', 600: '#475569', 800: '#1e293b', 900: '#0f172a', 950: '#020617' },
    stone: { 50: '#fafaf9', 100: '#f5f5f4', 200: '#e7e5e4', 400: '#a8a29e', 500: '#78716c', 600: '#57534e', 800: '#292524', 900: '#1c1917', 950: '#0c0a09' },
    gray: { 50: '#f9fafb', 100: '#f3f4f6', 200: '#e5e7eb', 400: '#9ca3af', 500: '#6b7280', 600: '#4b5563', 800: '#1f2937', 900: '#111827', 950: '#030712' },
    zinc: { 50: '#fafafa', 100: '#f4f4f5', 200: '#e4e4e7', 400: '#a1a1aa', 500: '#71717a', 600: '#52525b', 800: '#27272a', 900: '#18181b', 950: '#09090b' }
};

/**
 * shadcn/ui's other themes (MIT): a grey ramp and, for the coloured ones, a primary per mode. Without a primary the
 * accent is the ramp's near-black, as in zinc
 */
const SHADCN = [
    { name: 'slate', title: 'Slate', grey: 'slate', summary: 'cool blue-grey neutrals, near-black accent' },
    { name: 'stone', title: 'Stone', grey: 'stone', summary: 'warm grey neutrals, near-black accent' },
    { name: 'rose', title: 'Rose', grey: 'zinc', summary: 'zinc neutrals with a rose accent', primary: { light: '#e11d48', dark: '#e11d48' } },
    { name: 'blue', title: 'Blue', grey: 'slate', summary: 'slate neutrals with a blue accent', primary: { light: '#2563eb', dark: '#3b82f6' } },
    { name: 'green', title: 'Green', grey: 'zinc', summary: 'zinc neutrals with a green accent', primary: { light: '#16a34a', dark: '#22c55e' } },
    { name: 'orange', title: 'Orange', grey: 'stone', summary: 'stone neutrals with an orange accent', primary: { light: '#ea580c', dark: '#f97316' } },
    { name: 'violet', title: 'Violet', grey: 'gray', summary: 'grey neutrals with a violet accent', primary: { light: '#7c3aed', dark: '#8b5cf6' } }
];

/** A shadcn/ui theme from its grey ramp and primary, over zinc's type, radius and motion */
function shadcn({ name, title, grey, summary, primary }) {
    const g = GREYS[grey];
    return {
        name: `universal.shadcn.${name}`,
        summary: `${title}: ${summary}, crisp borders and small radius (shadcn/ui)`,
        tokens: SHADCN_TOKENS,
        modes: {
            light: {
                surface: { base: '#ffffff', raised: '#ffffff', sunken: g[100], overlay: '#ffffff' },
                text: { base: g[950], muted: g[500], disabled: g[400] },
                border: { base: g[200], strong: g[400] },
                neutral: { base: g[100], on: g[900], soft: g[100] },
                accent: primary === undefined ? { base: g[900], on: g[50], soft: g[100] } : { base: primary.light, on: '#ffffff' },
                danger: '#dc2626',
                warning: { base: '#f59e0b', on: g[950] },
                success: '#16a34a',
                info: '#0284c7',
                data: ['#e76e50', '#2a9d90', '#274754', '#e8c468', '#f4a462', '#6366f1', '#db2777', g[500]],
                elevation: SHADCN_SHADOW
            },
            dark: {
                surface: { base: g[950], raised: g[900], sunken: '#000000', overlay: g[900] },
                text: { base: g[50], muted: g[400], disabled: g[600] },
                border: { base: g[800], strong: g[600] },
                neutral: { base: g[800], on: g[50], soft: g[800] },
                accent: primary === undefined ? { base: g[50], on: g[900], soft: g[800] } : { base: primary.dark },
                danger: { base: '#ef4444', on: g[950] },
                warning: { base: '#fbbf24', on: g[950] },
                success: { base: '#22c55e', on: g[950] },
                info: { base: '#38bdf8', on: g[950] },
                data: ['#2662d9', '#2eb88a', '#e88c30', '#af57db', '#e23670', '#38bdf8', '#facc15', g[400]],
                elevation: DARK_SHADOW
            }
        }
    };
}

/** @typedef {string | { base: string, on?: string, soft?: string }} Tone */

const MATERIAL_SHADOW = {
    raised: '0 1px 2px 0 rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15)',
    overlay: '0 2px 6px 2px rgba(0, 0, 0, 0.15), 0 1px 2px 0 rgba(0, 0, 0, 0.3)',
    modal: '0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px 0 rgba(0, 0, 0, 0.3)'
};

const FLUENT_SHADOW = {
    light: {
        raised: '0 0 2px rgba(0, 0, 0, 0.12), 0 2px 4px rgba(0, 0, 0, 0.14)',
        overlay: '0 0 2px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.14)',
        modal: '0 0 8px rgba(0, 0, 0, 0.12), 0 32px 64px rgba(0, 0, 0, 0.14)'
    },
    dark: {
        raised: '0 0 2px rgba(0, 0, 0, 0.24), 0 2px 4px rgba(0, 0, 0, 0.28)',
        overlay: '0 0 2px rgba(0, 0, 0, 0.24), 0 8px 16px rgba(0, 0, 0, 0.28)',
        modal: '0 0 8px rgba(0, 0, 0, 0.24), 0 32px 64px rgba(0, 0, 0, 0.28)'
    }
};

const SOFT_SHADOW = {
    raised: '0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    overlay: '0 10px 30px 0 rgba(0, 0, 0, 0.12)',
    modal: '0 20px 60px 0 rgba(0, 0, 0, 0.2)'
};

const DARK_SHADOW = {
    raised: '0 1px 3px 0 rgba(0, 0, 0, 0.4)',
    overlay: '0 8px 24px 0 rgba(0, 0, 0, 0.5)',
    modal: '0 16px 48px 0 rgba(0, 0, 0, 0.6)'
};

/** The type tokens of a theme: its sans and mono families, and per role size, weight and leading */
function type(family, mono, roles) {
    const text = {};
    for (const [role, [size, weight, leading]] of Object.entries(roles)) {
        text[role] = { size, weight, leading, ...(role === 'code' ? {} : { family: '{font.family.sans}' }) };
    }
    return { font: { family: { sans: family, mono } }, text };
}

/** A theme's font families only, its type scale left at the default */
function fonts(sans, mono) {
    return { font: { family: { sans, mono } } };
}

/**
 * A platform's spacing in px for `space.inset` (padding inside a control or card), `space.gap` (between items in a
 * row) and `space.stack` (between sections), each sm, md and lg; every value stays scaled by `density.factor`
 */
function spacing(inset, gap, stack) {
    const step = (px) => `calc(${px}px * {density.factor})`;
    const steps = ([sm, md, lg]) => ({ sm: step(sm), md: step(md), lg: step(lg) });
    return { space: { inset: steps(inset), gap: steps(gap), stack: steps(stack) } };
}

/** @type {{ name: string, summary: string, tokens: object, modes: Record<'light' | 'dark', object> }[]} */
export const THEMES = [
    {
        name: 'universal.shadcn.zinc',
        summary: 'Zinc: neutral greys, near-black accent, crisp borders and small radius (shadcn/ui)',
        tokens: SHADCN_TOKENS,
        modes: {
            light: {
                surface: { base: '#ffffff', raised: '#ffffff', sunken: '#f4f4f5', overlay: '#ffffff' },
                text: { base: '#09090b', muted: '#71717a', disabled: '#a1a1aa' },
                border: { base: '#e4e4e7', strong: '#a1a1aa' },
                neutral: { base: '#f4f4f5', on: '#18181b', soft: '#f4f4f5' },
                accent: { base: '#18181b', on: '#fafafa', soft: '#f4f4f5' },
                danger: '#dc2626',
                warning: { base: '#f59e0b', on: '#09090b' },
                success: '#16a34a',
                info: '#0284c7',
                data: ['#e76e50', '#2a9d90', '#274754', '#e8c468', '#f4a462', '#6366f1', '#db2777', '#71717a'],
                elevation: SHADCN_SHADOW
            },
            dark: {
                surface: { base: '#09090b', raised: '#18181b', sunken: '#000000', overlay: '#18181b' },
                text: { base: '#fafafa', muted: '#a1a1aa', disabled: '#52525b' },
                border: { base: '#27272a', strong: '#52525b' },
                neutral: { base: '#27272a', on: '#fafafa', soft: '#27272a' },
                accent: { base: '#fafafa', on: '#18181b', soft: '#27272a' },
                danger: { base: '#ef4444', on: '#09090b' },
                warning: { base: '#fbbf24', on: '#09090b' },
                success: { base: '#22c55e', on: '#09090b' },
                info: { base: '#38bdf8', on: '#09090b' },
                data: ['#2662d9', '#2eb88a', '#e88c30', '#af57db', '#e23670', '#38bdf8', '#facc15', '#a1a1aa'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.platform.material',
        summary: 'Material: Android Material Design 3, purple baseline, tonal surfaces, pill buttons, Roboto',
        tokens: {
            ...type("Roboto, 'Google Sans', system-ui, sans-serif", "'Roboto Mono', ui-monospace, Menlo, Consolas, monospace", {
                display: ['2.25rem', '400', '1.22'],
                title: ['1.5rem', '400', '1.33'],
                heading: ['1.375rem', '400', '1.27'],
                body: ['1rem', '400', '1.5'],
                label: ['0.875rem', '500', '1.43'],
                caption: ['0.75rem', '400', '1.33']
            }),
            ...spacing([8, 16, 24], [4, 8, 16], [16, 24, 32]),
            radius: { sm: '8px', md: '12px', lg: '16px' },
            size: { control: { sm: '32px', md: '40px', lg: '56px' } },
            focus: { width: '3px', offset: '2px' },
            motion: {
                duration: { fast: '100ms', base: '250ms', slow: '400ms' },
                easing: { standard: 'cubic-bezier(0.2, 0, 0, 1)', enter: 'cubic-bezier(0.05, 0.7, 0.1, 1)', exit: 'cubic-bezier(0.3, 0, 0.8, 0.15)' }
            },
            button: { radius: '{radius.full}' },
            segmented: { radius: '{radius.full}' },
            control: { radius: '4px' },
            menu: { radius: '4px' },
            modal: { radius: '28px' },
            drawer: { radius: '16px' }
        },
        modes: {
            light: {
                surface: { base: '#fef7ff', raised: '#f7f2fa', sunken: '#ece6f0', overlay: '#f3edf7' },
                text: { base: '#1d1b20', muted: '#49454f', disabled: '#9e9aa3' },
                border: { base: '#cac4d0', strong: '#79747e' },
                neutral: { base: '#625b71', on: '#ffffff', soft: '#e8def8' },
                accent: { base: '#6750a4', on: '#ffffff', soft: '#eaddff' },
                danger: { base: '#b3261e', on: '#ffffff', soft: '#f9dedc' },
                warning: { base: '#7c5800', on: '#ffffff', soft: '#ffdea6' },
                success: { base: '#386a20', on: '#ffffff', soft: '#b8f397' },
                info: { base: '#006874', on: '#ffffff', soft: '#97f0ff' },
                data: ['#6750a4', '#7d5260', '#006874', '#386a20', '#7c5800', '#b3261e', '#625b71', '#0061a4'],
                elevation: MATERIAL_SHADOW
            },
            dark: {
                surface: { base: '#141218', raised: '#1d1b20', sunken: '#0f0d13', overlay: '#2b2930' },
                text: { base: '#e6e0e9', muted: '#cac4d0', disabled: '#625f66' },
                border: { base: '#49454f', strong: '#938f99' },
                neutral: { base: '#ccc2dc', on: '#332d41', soft: '#4a4458' },
                accent: { base: '#d0bcff', on: '#381e72', soft: '#4f378b' },
                danger: { base: '#f2b8b5', on: '#601410', soft: '#8c1d18' },
                warning: { base: '#f7bd48', on: '#412d00', soft: '#5e4200' },
                success: { base: '#9dd67d', on: '#0c3900', soft: '#20510a' },
                info: { base: '#4fd8eb', on: '#00363d', soft: '#004f58' },
                data: ['#d0bcff', '#efb8c8', '#4fd8eb', '#9dd67d', '#f7bd48', '#f2b8b5', '#ccc2dc', '#9ecaff'],
                elevation: MATERIAL_SHADOW
            }
        }
    },
    {
        name: 'universal.platform.fluent',
        summary: 'Fluent: Windows 11 Fluent 2, blue accent, layered greys, 4px corners, Segoe UI',
        tokens: {
            ...type("'Segoe UI Variable Text', 'Segoe UI', system-ui, -apple-system, sans-serif", "'Cascadia Code', 'Cascadia Mono', Consolas, ui-monospace, monospace", {
                display: ['2.5rem', '600', '1.3'],
                title: ['1.75rem', '600', '1.29'],
                heading: ['1.25rem', '600', '1.4'],
                body: ['0.875rem', '400', '1.43'],
                label: ['0.875rem', '400', '1.43'],
                caption: ['0.75rem', '400', '1.33']
            }),
            ...spacing([8, 12, 16], [4, 8, 12], [12, 16, 24]),
            radius: { sm: '2px', md: '4px', lg: '8px' },
            size: { control: { sm: '24px', md: '32px', lg: '40px' } },
            border: { width: { thin: '1px', thick: '2px' } },
            focus: { width: '2px', offset: '1px' },
            motion: {
                duration: { fast: '83ms', base: '167ms', slow: '333ms' },
                easing: { standard: 'cubic-bezier(0.33, 0, 0.67, 1)', enter: 'cubic-bezier(0, 0, 0, 1)', exit: 'cubic-bezier(1, 0, 1, 1)' }
            },
            modal: { radius: '{radius.lg}' },
            menu: { radius: '{radius.lg}' },
            card: { radius: '{radius.lg}' }
        },
        modes: {
            light: {
                surface: { base: '#f3f3f3', raised: '#fbfbfb', sunken: '#eaeaea', overlay: '#f9f9f9' },
                text: { base: '#1b1b1b', muted: '#5d5d5d', disabled: '#a0a0a0' },
                border: { base: '#e5e5e5', strong: '#8a8a8a' },
                neutral: { base: '#fbfbfb', on: '#1b1b1b', soft: '#f0f0f0' },
                accent: { base: '#005fb8', on: '#ffffff', soft: '#ebf3fc' },
                danger: { base: '#c42b1c', on: '#ffffff', soft: '#fde7e9' },
                warning: { base: '#9d5d00', on: '#ffffff', soft: '#fff4ce' },
                success: { base: '#0f7b0f', on: '#ffffff', soft: '#dff6dd' },
                info: { base: '#005fb8', on: '#ffffff', soft: '#f0f6fc' },
                data: ['#0f6cbd', '#c239b3', '#0f7b0f', '#ca5010', '#4f6bed', '#038387', '#8764b8', '#c42b1c'],
                elevation: FLUENT_SHADOW.light
            },
            dark: {
                surface: { base: '#202020', raised: '#2b2b2b', sunken: '#1c1c1c', overlay: '#2c2c2c' },
                text: { base: '#ffffff', muted: '#c5c5c5', disabled: '#787878' },
                border: { base: '#3a3a3a', strong: '#9a9a9a' },
                neutral: { base: '#373737', on: '#ffffff', soft: '#323232' },
                accent: { base: '#60cdff', on: '#000000', soft: '#0f3a5a' },
                danger: { base: '#ff99a4', on: '#000000', soft: '#442726' },
                warning: { base: '#fce100', on: '#000000', soft: '#433519' },
                success: { base: '#6ccb5f', on: '#000000', soft: '#393d1b' },
                info: { base: '#60cdff', on: '#000000', soft: '#1f3349' },
                data: ['#479ef5', '#ee5fb7', '#54b054', '#ff8c47', '#7f93f8', '#33bfc4', '#b696e5', '#ff99a4'],
                elevation: FLUENT_SHADOW.dark
            }
        }
    },
    {
        name: 'universal.platform.cupertino',
        summary: 'Cupertino: iOS-style grouped surfaces, system blue, large type, rounded controls',
        tokens: {
            ...type("-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', system-ui, sans-serif", "'SF Mono', ui-monospace, Menlo, monospace", {
                display: ['2.125rem', '700', '1.21'],
                title: ['1.75rem', '700', '1.21'],
                heading: ['1.25rem', '600', '1.25'],
                body: ['1.0625rem', '400', '1.29'],
                label: ['0.9375rem', '500', '1.33'],
                caption: ['0.75rem', '400', '1.33']
            }),
            ...spacing([8, 16, 20], [6, 8, 12], [16, 24, 36]),
            radius: { sm: '8px', md: '12px', lg: '16px' },
            size: { control: { sm: '28px', md: '34px', lg: '50px' } },
            motion: {
                duration: { fast: '150ms', base: '250ms', slow: '350ms' },
                easing: { standard: 'cubic-bezier(0.25, 0.1, 0.25, 1)', enter: 'cubic-bezier(0.2, 0.9, 0.3, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)' }
            },
            control: { radius: '10px' },
            segmented: { radius: '9px' },
            modal: { radius: '14px' },
            drawer: { radius: '12px' }
        },
        modes: {
            light: {
                surface: { base: '#f2f2f7', raised: '#ffffff', sunken: '#e5e5ea', overlay: '#ffffff' },
                text: { base: '#000000', muted: '#6c6c70', disabled: '#c7c7cc' },
                border: { base: '#c6c6c8', strong: '#8e8e93' },
                neutral: { base: '#e5e5ea', on: '#000000', soft: '#e5e5ea' },
                accent: { base: '#007aff', on: '#ffffff' },
                danger: { base: '#ff3b30', on: '#ffffff' },
                warning: { base: '#ff9500', on: '#000000' },
                success: { base: '#34c759', on: '#000000' },
                info: { base: '#5ac8fa', on: '#000000' },
                data: ['#007aff', '#ff9500', '#34c759', '#af52de', '#ff2d55', '#5ac8fa', '#ffcc00', '#8e8e93'],
                elevation: SOFT_SHADOW
            },
            dark: {
                surface: { base: '#000000', raised: '#1c1c1e', sunken: '#1c1c1e', overlay: '#2c2c2e' },
                text: { base: '#ffffff', muted: '#98989f', disabled: '#48484a' },
                border: { base: '#38383a', strong: '#636366' },
                neutral: { base: '#3a3a3c', on: '#ffffff', soft: '#2c2c2e' },
                accent: { base: '#0a84ff', on: '#ffffff' },
                danger: { base: '#ff453a', on: '#000000' },
                warning: { base: '#ff9f0a', on: '#000000' },
                success: { base: '#30d158', on: '#000000' },
                info: { base: '#64d2ff', on: '#000000' },
                data: ['#0a84ff', '#ff9f0a', '#30d158', '#bf5af2', '#ff375f', '#64d2ff', '#ffd60a', '#98989d'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.catppuccin',
        summary: 'Catppuccin: soothing pastels, mauve accent; Latte in light mode, Mocha in dark',
        tokens: {
            ...fonts("'Nunito', 'Segoe UI', system-ui, sans-serif", "'JetBrains Mono', ui-monospace, Consolas, monospace"),
            radius: { sm: '6px', md: '10px', lg: '14px' },
            density: { factor: '1.1' }
        },
        modes: {
            light: {
                surface: { base: '#eff1f5', raised: '#e6e9ef', sunken: '#dce0e8', overlay: '#eff1f5' },
                text: { base: '#4c4f69', muted: '#6c6f85', disabled: '#9ca0b0' },
                border: { base: '#ccd0da', strong: '#9ca0b0' },
                neutral: '#5c5f77',
                accent: '#8839ef',
                danger: '#d20f39',
                warning: '#df8e1d',
                success: '#40a02b',
                info: '#1e66f5',
                data: ['#1e66f5', '#fe640b', '#40a02b', '#8839ef', '#d20f39', '#179299', '#df8e1d', '#ea76cb']
            },
            dark: {
                surface: { base: '#1e1e2e', raised: '#181825', sunken: '#11111b', overlay: '#313244' },
                text: { base: '#cdd6f4', muted: '#a6adc8', disabled: '#6c7086' },
                border: { base: '#313244', strong: '#585b70' },
                neutral: '#bac2de',
                accent: '#cba6f7',
                danger: '#f38ba8',
                warning: '#f9e2af',
                success: '#a6e3a1',
                info: '#89b4fa',
                data: ['#89b4fa', '#fab387', '#a6e3a1', '#cba6f7', '#f38ba8', '#94e2d5', '#f9e2af', '#f5c2e7'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.nord',
        summary: 'Nord: arctic blue-greys, frost accents, calm and low-glare',
        tokens: {
            ...fonts("'Rubik', 'Segoe UI', system-ui, sans-serif", "'Source Code Pro', ui-monospace, Consolas, monospace"),
            radius: { sm: '3px', md: '5px', lg: '8px' }
        },
        modes: {
            light: {
                surface: { base: '#eceff4', raised: '#f8f9fb', sunken: '#e5e9f0', overlay: '#ffffff' },
                text: { base: '#2e3440', muted: '#4c566a', disabled: '#a3abb9' },
                border: { base: '#d8dee9', strong: '#a3abb9' },
                neutral: '#4c566a',
                accent: '#5e81ac',
                danger: '#bf616a',
                warning: { base: '#ebcb8b', on: '#2e3440' },
                success: '#a3be8c',
                info: '#81a1c1',
                data: ['#5e81ac', '#d08770', '#a3be8c', '#b48ead', '#bf616a', '#88c0d0', '#ebcb8b', '#4c566a']
            },
            dark: {
                surface: { base: '#2e3440', raised: '#3b4252', sunken: '#242933', overlay: '#434c5e' },
                text: { base: '#eceff4', muted: '#d8dee9', disabled: '#616e88' },
                border: { base: '#434c5e', strong: '#616e88' },
                neutral: '#d8dee9',
                accent: '#88c0d0',
                danger: '#bf616a',
                warning: '#ebcb8b',
                success: '#a3be8c',
                info: '#81a1c1',
                data: ['#88c0d0', '#d08770', '#a3be8c', '#b48ead', '#bf616a', '#8fbcbb', '#ebcb8b', '#81a1c1'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.rosePine',
        summary: 'Rosé Pine: muted rose, pine and iris on warm paper by day and deep violet by night',
        tokens: {
            ...fonts("'Nunito Sans', 'Segoe UI', system-ui, sans-serif", "'Victor Mono', ui-monospace, Consolas, monospace"),
            radius: { sm: '6px', md: '10px', lg: '16px' },
            density: { factor: '1.1' }
        },
        modes: {
            light: {
                surface: { base: '#faf4ed', raised: '#fffaf3', sunken: '#f2e9e1', overlay: '#fffaf3' },
                text: { base: '#575279', muted: '#797593', disabled: '#9893a5' },
                border: { base: '#dfdad9', strong: '#9893a5' },
                neutral: '#797593',
                accent: '#907aa9',
                danger: '#b4637a',
                warning: '#ea9d34',
                success: '#286983',
                info: '#56949f',
                data: ['#907aa9', '#d7827e', '#286983', '#ea9d34', '#b4637a', '#56949f', '#797593', '#575279']
            },
            dark: {
                surface: { base: '#191724', raised: '#1f1d2e', sunken: '#16141f', overlay: '#26233a' },
                text: { base: '#e0def4', muted: '#908caa', disabled: '#6e6a86' },
                border: { base: '#403d52', strong: '#6e6a86' },
                neutral: '#908caa',
                accent: '#c4a7e7',
                danger: '#eb6f92',
                warning: '#f6c177',
                success: '#9ccfd8',
                info: '#31748f',
                data: ['#c4a7e7', '#ebbcba', '#9ccfd8', '#f6c177', '#eb6f92', '#31748f', '#908caa', '#e0def4'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.gruvbox',
        summary: 'Gruvbox: retro warm earth tones, orange accent, cream paper and dark roast',
        tokens: {
            ...type("'Fira Sans', 'Segoe UI', system-ui, sans-serif", "'Fira Code', ui-monospace, Consolas, monospace", {
                display: ['2.25rem', '700', '1.2'],
                title: ['1.5rem', '700', '1.25'],
                heading: ['1.25rem', '600', '1.3'],
                body: ['1rem', '400', '1.5'],
                label: ['0.875rem', '500', '1.5'],
                caption: ['0.75rem', '400', '1.5']
            }),
            radius: { sm: '2px', md: '4px', lg: '6px' }
        },
        modes: {
            light: {
                surface: { base: '#fbf1c7', raised: '#f9f5d7', sunken: '#ebdbb2', overlay: '#f9f5d7' },
                text: { base: '#3c3836', muted: '#665c54', disabled: '#a89984' },
                border: { base: '#d5c4a1', strong: '#a89984' },
                neutral: '#665c54',
                accent: '#af3a03',
                danger: '#9d0006',
                warning: '#b57614',
                success: '#79740e',
                info: '#076678',
                data: ['#076678', '#af3a03', '#79740e', '#8f3f71', '#9d0006', '#427b58', '#b57614', '#7c6f64']
            },
            dark: {
                surface: { base: '#282828', raised: '#3c3836', sunken: '#1d2021', overlay: '#3c3836' },
                text: { base: '#ebdbb2', muted: '#a89984', disabled: '#665c54' },
                border: { base: '#504945', strong: '#7c6f64' },
                neutral: '#a89984',
                accent: '#fe8019',
                danger: '#fb4934',
                warning: '#fabd2f',
                success: '#b8bb26',
                info: '#83a598',
                data: ['#83a598', '#fe8019', '#b8bb26', '#d3869b', '#fb4934', '#8ec07c', '#fabd2f', '#a89984'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.solarized',
        summary: 'Solarized: precise low-contrast cream and teal-black with blue, cyan and yellow accents',
        tokens: {
            ...fonts("'Source Sans 3', 'Source Sans Pro', 'Segoe UI', system-ui, sans-serif", "'Source Code Pro', ui-monospace, Consolas, monospace"),
            radius: { sm: '3px', md: '5px', lg: '8px' }
        },
        modes: {
            light: {
                surface: { base: '#fdf6e3', raised: '#fffbf0', sunken: '#eee8d5', overlay: '#fffbf0' },
                text: { base: '#073642', muted: '#586e75', disabled: '#93a1a1' },
                border: { base: '#e4ddc8', strong: '#93a1a1' },
                neutral: '#586e75',
                accent: '#268bd2',
                danger: '#dc322f',
                warning: '#b58900',
                success: '#859900',
                info: '#2aa198',
                data: ['#268bd2', '#cb4b16', '#859900', '#6c71c4', '#dc322f', '#2aa198', '#b58900', '#d33682']
            },
            dark: {
                surface: { base: '#002b36', raised: '#073642', sunken: '#00212b', overlay: '#073642' },
                text: { base: '#eee8d5', muted: '#93a1a1', disabled: '#586e75' },
                border: { base: '#0b4553', strong: '#586e75' },
                neutral: '#93a1a1',
                accent: '#268bd2',
                danger: '#dc322f',
                warning: '#b58900',
                success: '#859900',
                info: '#2aa198',
                data: ['#268bd2', '#cb4b16', '#859900', '#6c71c4', '#dc322f', '#2aa198', '#b58900', '#d33682'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.tokyoNight',
        summary: 'Tokyo Night: neon blues and purples on deep navy by night, cool lavender-grey by day',
        tokens: {
            ...fonts("'Noto Sans', 'Segoe UI', system-ui, sans-serif", "'JetBrains Mono', ui-monospace, Consolas, monospace"),
            radius: { sm: '4px', md: '8px', lg: '12px' }
        },
        modes: {
            light: {
                surface: { base: '#e1e2e7', raised: '#eceef3', sunken: '#d0d5e3', overlay: '#eceef3' },
                text: { base: '#3760bf', muted: '#6172b0', disabled: '#a8aecb' },
                border: { base: '#c4c8da', strong: '#a8aecb' },
                neutral: '#6172b0',
                accent: '#2e7de9',
                danger: '#f52a65',
                warning: '#8c6c3e',
                success: '#587539',
                info: '#007197',
                data: ['#2e7de9', '#b15c00', '#587539', '#9854f1', '#f52a65', '#118c74', '#8c6c3e', '#7847bd']
            },
            dark: {
                surface: { base: '#1a1b26', raised: '#24283b', sunken: '#16161e', overlay: '#292e42' },
                text: { base: '#c0caf5', muted: '#9aa5ce', disabled: '#565f89' },
                border: { base: '#292e42', strong: '#414868' },
                neutral: '#a9b1d6',
                accent: '#7aa2f7',
                danger: '#f7768e',
                warning: '#e0af68',
                success: '#9ece6a',
                info: '#7dcfff',
                data: ['#7aa2f7', '#ff9e64', '#9ece6a', '#bb9af7', '#f7768e', '#7dcfff', '#e0af68', '#1abc9c'],
                elevation: DARK_SHADOW
            }
        }
    },
    ...SHADCN.map(shadcn),
    {
        name: 'universal.editor.dracula',
        summary: "Dracula: purple, pink and cyan on charcoal by night, Alucard's warm cream by day",
        tokens: {
            ...fonts("'Inter', 'Segoe UI', system-ui, sans-serif", "'Fira Code', ui-monospace, Consolas, monospace"),
            radius: { sm: '4px', md: '6px', lg: '10px' }
        },
        modes: {
            light: {
                surface: { base: '#fffbeb', raised: '#ffffff', sunken: '#f5efd5', overlay: '#ffffff' },
                text: { base: '#1f1f1f', muted: '#635d97', disabled: '#a8a49a' },
                border: { base: '#cfcfde', strong: '#8c88a8' },
                neutral: '#635d97',
                accent: '#644ac9',
                danger: '#cb3a2a',
                warning: '#846e15',
                success: '#14710a',
                info: '#036a96',
                data: ['#644ac9', '#a34d14', '#14710a', '#a3144d', '#cb3a2a', '#036a96', '#846e15', '#635d97']
            },
            dark: {
                surface: { base: '#282a36', raised: '#343746', sunken: '#21222c', overlay: '#3a3c4e' },
                text: { base: '#f8f8f2', muted: '#bfc2d6', disabled: '#6272a4' },
                border: { base: '#44475a', strong: '#6272a4' },
                neutral: '#6272a4',
                accent: '#bd93f9',
                danger: '#ff5555',
                warning: '#f1fa8c',
                success: '#50fa7b',
                info: '#8be9fd',
                data: ['#bd93f9', '#ffb86c', '#50fa7b', '#ff79c6', '#ff5555', '#8be9fd', '#f1fa8c', '#6272a4'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.everforest',
        summary: 'Everforest: soft green and sand, a forest palette that is easy on the eyes, rounded and roomy',
        tokens: {
            ...fonts("'Lato', 'Segoe UI', system-ui, sans-serif", "'Iosevka', ui-monospace, Consolas, monospace"),
            radius: { sm: '6px', md: '10px', lg: '14px' },
            density: { factor: '1.1' }
        },
        modes: {
            light: {
                surface: { base: '#fdf6e3', raised: '#fffbef', sunken: '#efebd4', overlay: '#fffbef' },
                text: { base: '#5c6a72', muted: '#829181', disabled: '#a6b0a0' },
                border: { base: '#e6e2cc', strong: '#a6b0a0' },
                neutral: '#829181',
                accent: '#8da101',
                danger: '#f85552',
                warning: '#dfa000',
                success: '#35a77c',
                info: '#3a94c5',
                data: ['#8da101', '#f57d26', '#3a94c5', '#df69ba', '#f85552', '#35a77c', '#dfa000', '#829181'],
                elevation: SOFT_SHADOW
            },
            dark: {
                surface: { base: '#2d353b', raised: '#343f44', sunken: '#232a2e', overlay: '#3d484d' },
                text: { base: '#d3c6aa', muted: '#9da9a0', disabled: '#7a8478' },
                border: { base: '#475258', strong: '#7a8478' },
                neutral: '#859289',
                accent: '#a7c080',
                danger: '#e67e80',
                warning: '#dbbc7f',
                success: '#83c092',
                info: '#7fbbb3',
                data: ['#a7c080', '#e69875', '#7fbbb3', '#d699b6', '#e67e80', '#83c092', '#dbbc7f', '#9da9a0'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.kanagawa',
        summary: "Kanagawa: ink blues, old white and autumn red after Hokusai's wave, with Lotus's parchment by day",
        tokens: {
            ...fonts("'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif", "'IBM Plex Mono', ui-monospace, Consolas, monospace"),
            radius: { sm: '3px', md: '6px', lg: '10px' }
        },
        modes: {
            light: {
                surface: { base: '#f2ecbc', raised: '#f6f1cc', sunken: '#e5ddb0', overlay: '#f6f1cc' },
                text: { base: '#545464', muted: '#716e61', disabled: '#a09f95' },
                border: { base: '#e4d794', strong: '#8a8980' },
                neutral: '#716e61',
                accent: '#4d699b',
                danger: '#c84053',
                warning: '#77713f',
                success: '#6f894e',
                info: '#4e8ca2',
                data: ['#4d699b', '#cc6d00', '#6f894e', '#624c83', '#c84053', '#597b75', '#77713f', '#b35b79']
            },
            dark: {
                surface: { base: '#1f1f28', raised: '#2a2a37', sunken: '#16161d', overlay: '#363646' },
                text: { base: '#dcd7ba', muted: '#c8c093', disabled: '#727169' },
                border: { base: '#363646', strong: '#54546d' },
                neutral: '#727169',
                accent: '#7e9cd8',
                danger: '#e46876',
                warning: '#e6c384',
                success: '#98bb6c',
                info: '#7fb4ca',
                data: ['#7e9cd8', '#ffa066', '#98bb6c', '#957fb8', '#e46876', '#7aa89f', '#e6c384', '#d27e99'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.ayu',
        summary: 'Ayu: bright and simple, a warm orange accent on near-white by day and near-black by night',
        tokens: {
            ...fonts("'Open Sans', 'Segoe UI', system-ui, sans-serif", "'Roboto Mono', ui-monospace, Consolas, monospace"),
            radius: { sm: '4px', md: '6px', lg: '8px' }
        },
        modes: {
            light: {
                surface: { base: '#fcfcfc', raised: '#ffffff', sunken: '#f3f4f5', overlay: '#ffffff' },
                text: { base: '#5c6166', muted: '#787b80', disabled: '#adaeb1' },
                border: { base: '#e7e8e9', strong: '#adaeb1' },
                neutral: '#787b80',
                accent: { base: '#ffaa33', on: '#1f2328' },
                danger: '#e65050',
                warning: '#f2ae49',
                success: '#86b300',
                info: '#399ee6',
                data: ['#399ee6', '#fa8d3e', '#86b300', '#a37acc', '#f07171', '#4cbf99', '#f2ae49', '#787b80'],
                elevation: SOFT_SHADOW
            },
            dark: {
                surface: { base: '#0b0e14', raised: '#11151c', sunken: '#07090d', overlay: '#141821' },
                text: { base: '#bfbdb6', muted: '#8a8f98', disabled: '#565b66' },
                border: { base: '#1e232b', strong: '#565b66' },
                neutral: '#565b66',
                accent: '#e6b450',
                danger: '#d95757',
                warning: '#ffb454',
                success: '#aad94c',
                info: '#59c2ff',
                data: ['#59c2ff', '#ff8f40', '#aad94c', '#d2a6ff', '#f07178', '#95e6cb', '#e6b450', '#8a8f98'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.one',
        summary: "One: Atom's One Light and One Dark, a balanced blue accent with clear syntax colours",
        tokens: {
            ...fonts("system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", "Menlo, Consolas, 'DejaVu Sans Mono', ui-monospace, monospace"),
            radius: { sm: '3px', md: '5px', lg: '8px' }
        },
        modes: {
            light: {
                surface: { base: '#fafafa', raised: '#ffffff', sunken: '#f0f0f1', overlay: '#ffffff' },
                text: { base: '#383a42', muted: '#696c77', disabled: '#a0a1a7' },
                border: { base: '#e5e5e6', strong: '#a0a1a7' },
                neutral: '#696c77',
                accent: '#4078f2',
                danger: '#e45649',
                warning: '#c18401',
                success: '#50a14f',
                info: '#0184bc',
                data: ['#4078f2', '#986801', '#50a14f', '#a626a4', '#e45649', '#0184bc', '#c18401', '#696c77'],
                elevation: SOFT_SHADOW
            },
            dark: {
                surface: { base: '#282c34', raised: '#2c313a', sunken: '#21252b', overlay: '#333842' },
                text: { base: '#abb2bf', muted: '#9097a3', disabled: '#5c6370' },
                border: { base: '#3e4451', strong: '#5c6370' },
                neutral: '#5c6370',
                accent: '#61afef',
                danger: '#e06c75',
                warning: '#e5c07b',
                success: '#98c379',
                info: '#56b6c2',
                data: ['#61afef', '#d19a66', '#98c379', '#c678dd', '#e06c75', '#56b6c2', '#e5c07b', '#abb2bf'],
                elevation: DARK_SHADOW
            }
        }
    },
    {
        name: 'universal.editor.nightOwl',
        summary: "Night Owl: soft blues and violets on deep ocean navy by night, Light Owl's clean white by day",
        tokens: {
            ...fonts("'Lato', 'Segoe UI', system-ui, sans-serif", "'Operator Mono', 'Cascadia Code', ui-monospace, Consolas, monospace"),
            radius: { sm: '4px', md: '6px', lg: '10px' }
        },
        modes: {
            light: {
                surface: { base: '#fbfbfb', raised: '#ffffff', sunken: '#f0f0f0', overlay: '#ffffff' },
                text: { base: '#403f53', muted: '#5f6270', disabled: '#989fb1' },
                border: { base: '#d9d9d9', strong: '#989fb1' },
                neutral: '#5f6270',
                accent: '#4876d6',
                danger: '#de3d3b',
                warning: '#e0af02',
                success: '#08916a',
                info: '#0c969b',
                data: ['#4876d6', '#c96765', '#08916a', '#994cc3', '#de3d3b', '#0c969b', '#e0af02', '#5f6270']
            },
            dark: {
                surface: { base: '#011627', raised: '#0b253a', sunken: '#010e1a', overlay: '#0e293f' },
                text: { base: '#d6deeb', muted: '#a1aab8', disabled: '#637777' },
                border: { base: '#122d42', strong: '#5f7e97' },
                neutral: '#5f7e97',
                accent: '#82aaff',
                danger: '#ef5350',
                warning: '#ecc48d',
                success: '#addb67',
                info: '#7fdbca',
                data: ['#82aaff', '#f78c6c', '#addb67', '#c792ea', '#ef5350', '#7fdbca', '#ecc48d', '#d6deeb'],
                elevation: DARK_SHADOW
            }
        }
    }
];
