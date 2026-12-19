/**
 * The theme org's hand-made facets (docs/design/theme-facets.md): choices on every axis beyond the facets the themes are
 * split into, so a theme mixed from facets has more than the sources' own. A facet's name is its part name,
 * `universal.<kind>.<name>`. Typography names system font stacks only; no font is shipped.
 */

const step = (px) => `calc(${px}px * {density.factor})`;
const steps = ([sm, md, lg]) => ({ sm: step(sm), md: step(md), lg: step(lg) });

function spacing(summary, factor, inset, gap, stack) {
    return { kind: 'spacing', summary, tokens: { density: { factor }, space: { inset: steps(inset), gap: steps(gap), stack: steps(stack) } } };
}

function shape(summary, radius, extra = {}) {
    return { kind: 'shape', summary, tokens: { radius, ...extra } };
}

/** A type scale: each role's size, weight and leading over the families, as the sources' `type` writes it */
function typography(summary, sans, serif, mono, roles, headings = '{font.family.sans}') {
    const text = {};
    for (const [role, [size, weight, leading]] of Object.entries(roles)) {
        const heading = ['display', 'title', 'heading'].includes(role);
        text[role] = { size, weight, leading, family: heading ? headings : '{font.family.sans}' };
    }
    return { kind: 'typography', summary, tokens: { font: { family: { sans, serif, mono } }, text } };
}

function elevation(summary, shadows) {
    const tokens = { elevation: Object.fromEntries(Object.entries(shadows).map(([level, shadow]) => [level, { shadow }])) };
    return { kind: 'elevation', summary, tokens };
}

function motion(summary, duration, easing) {
    return { kind: 'motion', summary, tokens: { motion: { duration, ...(easing !== undefined && { easing }) } } };
}

const DIAGRAM_SLOTS = ['step', 'decision', 'event', 'data', 'actor', 'system', 'group', 'note', 'fixture', 'line'];

/** A slot's body as the default tree draws it: the raised surface (the sunken one for a group), a strong border and ink */
const plainSlot = (slot) => ({
    fill: slot === 'group' ? '{color.surface.sunken}' : '{color.surface.raised}',
    stroke: slot === 'line' ? '{color.text.base}' : '{color.border.strong}',
    text: '{color.text.base}'
});

/** Ink lines on the page */
const INK = { fill: '{color.surface.base}', stroke: '{color.text.base}', text: '{color.text.base}' };

/** A colour family as a tone: its soft as the fill, its base as the stroke, the theme's ink as the text */
const family = (role) => ({ fill: `{${role}.soft}`, stroke: `{${role}.base}`, text: '{color.text.base}' });

/** A colour family as a solid tone: its base as both the fill and the stroke */
const solid = (role) => ({ fill: `{${role}.base}`, stroke: `{${role}.base}`, text: '{color.text.base}' });

/** The light and shadow the vivid scheme lays over shapes' bodies, and its shadow and glow */
const VIVID_DEPTH = { gloss: 'rgba(255, 255, 255, 0.6)', shade: 'rgba(0, 0, 0, 0.22)', shadow: 'rgba(9, 9, 11, 0.35)', glow: '{color.accent.base}' };

/** A slot's leaves from its three tones: the body, the second (the body when left out) and the third (the second) */
const tones = (body, second = body, third = second) => ({
    fill: body.fill,
    stroke: body.stroke,
    text: body.text,
    fill2: second.fill,
    stroke2: second.stroke,
    fill3: third.fill,
    stroke3: third.stroke
});

/** A diagram scheme: the leaves of every slot, from a function of the slot, and the light and shadow of `depth` when given */
function diagram(summary, slotOf, depth) {
    return { kind: 'diagram', summary, tokens: { diagram: { ...Object.fromEntries(DIAGRAM_SLOTS.map((slot) => [slot, slotOf(slot)])), ...(depth !== undefined && { depth }) } } };
}

/** The families of a shape's tones in a duotone or tritone scheme; a group's frame keeps the plain body */
function toned(families) {
    const [body, second, third] = families.map((role) => family(`color.${role}`));
    return (slot) => (slot === 'group' ? tones(plainSlot(slot), body, second) : tones(body, second, third));
}

/** A material facet: the material tokens it changes, each [colour, roughness, metalness]; a material left out keeps the default */
function material(summary, sets) {
    const tokens = { material: Object.fromEntries(Object.entries(sets).map(([name, [color, roughness, metalness]]) => [name, { color, roughness, metalness }])) };
    return { kind: 'material', summary, tokens };
}

const SYSTEM_SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const SYSTEM_SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, Georgia, serif";
const SYSTEM_MONO = "ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace";
const ROLES = {
    display: ['2.25rem', '700', '1.15'],
    title: ['1.5rem', '600', '1.25'],
    heading: ['1.125rem', '600', '1.35'],
    body: ['0.9375rem', '400', '1.55'],
    label: ['0.875rem', '500', '1.4'],
    caption: ['0.75rem', '400', '1.4']
};

/** @type {{ name: string, kind: string, summary: string, tokens: object }[]} */
export const HANDMADE_FACETS = [
    { name: 'universal.spacing.compact', ...spacing('Compact: tight padding and gaps for dense tools and tables', '0.85', [6, 10, 14], [4, 6, 10], [12, 16, 24]) },
    { name: 'universal.spacing.comfortable', ...spacing('Comfortable: balanced padding and gaps for most apps', '1', [8, 12, 16], [4, 8, 12], [16, 24, 32]) },
    { name: 'universal.spacing.spacious', ...spacing('Spacious: generous padding and wide sections for reading and marketing pages', '1.15', [12, 20, 28], [8, 12, 20], [24, 40, 56]) },

    { name: 'universal.shape.sharp', ...shape('Sharp: square corners and thin borders, technical and precise', { none: '0', sm: '0', md: '2px', lg: '4px' }, { button: { radius: '2px' } }) },
    { name: 'universal.shape.soft', ...shape('Soft: gently rounded corners, friendly but tidy', { none: '0', sm: '6px', md: '10px', lg: '16px' }) },
    { name: 'universal.shape.round', ...shape('Round: large corners on cards and dialogs, playful', { none: '0', sm: '10px', md: '16px', lg: '24px' }, { modal: { radius: '28px' } }) },
    {
        name: 'universal.shape.pill',
        ...shape('Pill: fully rounded buttons and fields over rounded cards', { none: '0', sm: '8px', md: '14px', lg: '20px' }, { button: { radius: '{radius.full}' }, control: { radius: '{radius.full}' }, segmented: { radius: '{radius.full}' } })
    },

    { name: 'universal.typography.geometric', ...typography('Geometric sans: clean, even letterforms for product UIs', "'Avenir Next', Avenir, Montserrat, Futura, " + SYSTEM_SANS, SYSTEM_SERIF, SYSTEM_MONO, ROLES) },
    { name: 'universal.typography.humanist', ...typography('Humanist sans: warm, readable letterforms for content-heavy apps', "'Segoe UI Variable', 'Segoe UI', Frutiger, 'Gill Sans', Seravek, Ubuntu, Calibri, sans-serif", SYSTEM_SERIF, SYSTEM_MONO, ROLES) },
    {
        name: 'universal.typography.editorial',
        ...typography('Editorial: serif headings over a sans body, for publishing and long reading', SYSTEM_SANS, SYSTEM_SERIF, SYSTEM_MONO, { ...ROLES, display: ['2.5rem', '600', '1.1'], title: ['1.75rem', '600', '1.2'] }, '{font.family.serif}')
    },
    {
        name: 'universal.typography.technical',
        ...typography('Technical: monospace headings and labels over a system sans body, for developer tools', SYSTEM_SANS, SYSTEM_SERIF, SYSTEM_MONO, { ...ROLES, display: ['2rem', '600', '1.15'], title: ['1.375rem', '600', '1.25'] }, '{font.family.mono}')
    },

    { name: 'universal.elevation.flat', ...elevation('Flat: no shadows; layers show by border and surface colour', { raised: 'none', overlay: '0 0 0 1px rgba(0, 0, 0, 0.12)', modal: '0 0 0 1px rgba(0, 0, 0, 0.16)' }) },
    { name: 'universal.elevation.soft', ...elevation('Soft: faint, wide shadows', { raised: '0 1px 2px 0 rgba(0, 0, 0, 0.06)', overlay: '0 6px 20px -4px rgba(0, 0, 0, 0.12)', modal: '0 16px 40px -8px rgba(0, 0, 0, 0.18)' }) },
    { name: 'universal.elevation.deep', ...elevation('Deep: strong, close shadows that lift cards off the page', { raised: '0 2px 6px 0 rgba(0, 0, 0, 0.2)', overlay: '0 10px 28px 0 rgba(0, 0, 0, 0.28)', modal: '0 24px 56px 0 rgba(0, 0, 0, 0.36)' }) },

    { name: 'universal.motion.snappy', ...motion('Snappy: short, quick transitions', { fast: '80ms', base: '140ms', slow: '240ms' }, { standard: 'cubic-bezier(0.2, 0, 0, 1)', enter: 'cubic-bezier(0, 0, 0.2, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)' }) },
    { name: 'universal.motion.calm', ...motion('Calm: slow, eased transitions', { fast: '160ms', base: '280ms', slow: '480ms' }, { standard: 'cubic-bezier(0.45, 0, 0.25, 1)', enter: 'cubic-bezier(0.16, 1, 0.3, 1)', exit: 'cubic-bezier(0.7, 0, 0.84, 0)' }) },
    { name: 'universal.motion.still', ...motion('Still: no animation; every change is immediate', { fast: '0ms', base: '0ms', slow: '0ms' }) },

    {
        name: 'universal.material.natural',
        ...material('Natural: warm wood, matt stone, soft fabric and green foliage, for parks, homes and nature scenes', {
            wood: ['{palette.amber.700}', '0.85', '0'], stone: ['{palette.neutral.500}', '0.95', '0'], fabric: ['{palette.green.200}', '1', '0'],
            leather: ['{palette.amber.800}', '0.7', '0'], foliage: ['{palette.green.600}', '0.85', '0'], ground: ['{palette.green.800}', '1', '0'], water: ['{palette.teal.600}', '0.15', '0']
        })
    },
    {
        name: 'universal.material.toy',
        ...material('Toy: bright glossy plastic and rubber in the accent colours, for games and play scenes', {
            wood: ['{palette.amber.400}', '0.5', '0'], metal: ['{palette.neutral.300}', '0.25', '0.6'], plastic: ['{color.accent.base}', '0.25', '0'],
            rubber: ['{palette.red.500}', '0.6', '0'], fabric: ['{palette.violet.400}', '0.8', '0'], fur: ['{palette.amber.500}', '0.9', '0'],
            foliage: ['{palette.green.400}', '0.5', '0'], ground: ['{palette.green.500}', '0.8', '0'], stone: ['{palette.neutral.300}', '0.6', '0']
        })
    },
    {
        name: 'universal.material.industrial',
        ...material('Industrial: brushed steel, dark rubber and raw concrete, for factories, machines and robots', {
            metal: ['{palette.neutral.400}', '0.35', '1'], brushedmetal: ['{palette.neutral.300}', '0.6', '1'], plastic: ['{palette.amber.400}', '0.45', '0'],
            rubber: ['{palette.neutral.900}', '0.9', '0'], concrete: ['{palette.neutral.400}', '1', '0'], stone: ['{palette.neutral.600}', '0.95', '0'], wood: ['{palette.amber.900}', '0.9', '0']
        })
    },
    {
        name: 'universal.material.night',
        ...material('Night: dark, low-saturation surfaces with a sheen on metal and water, for evening and night scenes', {
            wood: ['{palette.amber.900}', '0.85', '0'], metal: ['{palette.neutral.500}', '0.25', '1'], stone: ['{palette.neutral.700}', '0.9', '0'],
            concrete: ['{palette.neutral.600}', '0.95', '0'], foliage: ['{palette.green.900}', '0.85', '0'], ground: ['{palette.neutral.800}', '1', '0'],
            water: ['{palette.blue.800}', '0.05', '0'], glass: ['{palette.blue.200}', '0.02', '0']
        })
    },
    { name: 'universal.diagram.mono', ...diagram('Mono: every shape on the raised surface with a strong border, in one tone; the default look', (slot) => tones(plainSlot(slot))) },
    { name: 'universal.diagram.outline', ...diagram('Outline: shapes drawn as ink lines on the page, in one tone, for print and sketches', () => tones(INK)) },
    {
        name: 'universal.diagram.duotone',
        ...diagram('Duotone: each shape in two tones, its body in the accent and its other parts in the secondary colour', toned(['accent', 'secondary', 'secondary']))
    },
    {
        name: 'universal.diagram.tritone',
        ...diagram('Tritone: each shape in three tones, its body in the accent, its parts in the secondary and its details in the tertiary colour', toned(['accent', 'secondary', 'tertiary']))
    },
    {
        name: 'universal.diagram.vivid',
        ...diagram('Vivid: shapes lit from above with a shadow at the bottom, the body in the accent and its parts in solid secondary and tertiary colours, for showy clip art', (slot) =>
            slot === 'group' ? tones(plainSlot(slot)) : tones(family('color.accent'), solid('color.secondary'), solid('color.tertiary')), VIVID_DEPTH)
    },
    {
        name: 'universal.diagram.spectrum',
        ...diagram('Spectrum: each kind of shape in its own category colour, in one tone, for busy diagrams with many kinds', (slot) => {
            const index = ['step', 'decision', 'event', 'data', 'actor', 'system', 'note', 'fixture'].indexOf(slot);
            return tones(index < 0 ? plainSlot(slot) : family(`color.data.categorical.${index + 1}`));
        })
    }
];

/**
 * The facets several theme sources give the same values: each is one facet under a name of its own, and the themes in
 * `from` (by their short name) name it instead of a copy of their own. themeParts fails when two facets of a kind hold
 * the same values, so a source that repeats another's facet is listed here
 */
export const SHARED_FACETS = [
    { kind: 'spacing', name: 'relaxed', summary: 'Relaxed: a tenth more room than comfortable', from: ['catppuccin', 'rosePine', 'everforest'] },
    { kind: 'shape', name: 'subtle', summary: 'Subtle: small corners, 3, 5 and 8 pixels', from: ['nord', 'solarized', 'one'] },
    { kind: 'shape', name: 'crisp', summary: 'Crisp: tight corners, 4, 6 and 8 pixels', from: ['shadcn', 'ayu'] },
    { kind: 'shape', name: 'gentle', summary: 'Gentle: tight small corners over rounder cards, 4, 6 and 10 pixels', from: ['dracula', 'nightOwl'] },
    { kind: 'shape', name: 'rounded', summary: 'Rounded: medium corners, 6, 10 and 14 pixels', from: ['catppuccin', 'everforest'] },
    { kind: 'elevation', name: 'airy', summary: 'Airy: faint, wide shadows in light mode and firm ones in dark mode', from: ['cupertino', 'everforest', 'ayu', 'one'] },
    {
        kind: 'elevation',
        name: 'dusk',
        summary: 'Dusk: the default shadows in light mode and firm, dark ones in dark mode',
        from: ['catppuccin', 'nord', 'rosePine', 'gruvbox', 'solarized', 'tokyoNight', 'dracula', 'kanagawa', 'nightOwl']
    }
];
