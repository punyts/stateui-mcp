/**
 * The theme org's presentation facets (docs/design/theme-presentation.md): how components are drawn where a node leaves
 * a `themed` property unset. The platform themes name their own (`PLATFORM_PRESENTATIONS`); the hand-made ones give the
 * mix, each described by the kind of app it suits. A facet's name is its part name, `universal.presentation.<name>`.
 * Shared `variant` is never set: it would recolour every button, whose variant says how much its action matters.
 */

/** The fields whose title position a theme may set */
const FIELDS = [
    'colorField', 'comboboxField', 'dateField', 'dateRangeField', 'dateTimeField', 'fileField', 'multiSelectField', 'numberField', 'pinField', 'radioField',
    'rating', 'richTextField', 'selectField', 'sliderField', 'textField', 'textareaField', 'timeField', 'treeSelectField'
];

/** The fields that take no title inside them: they take `top` where the others take `inner` */
const NO_INNER = ['pinField', 'rating', 'richTextField'];

/** The fields drawn as a box, whose `variant` is outline, soft or ghost */
const BOXED = [
    'colorField', 'comboboxField', 'dateField', 'dateRangeField', 'dateTimeField', 'multiSelectField', 'numberField', 'richTextField', 'selectField', 'textField',
    'textareaField', 'timeField', 'treeSelectField'
];

/** Every field and the form with the title at `titlePosition`, and the boxed fields drawn as `variant` when given */
function fields(titlePosition, variant) {
    const components = { form: { titlePosition } };
    for (const name of FIELDS) components[name] = { titlePosition: titlePosition === 'inner' && NO_INNER.includes(name) ? 'top' : titlePosition };
    if (variant !== undefined) for (const name of BOXED) components[name] = { ...components[name], variant };
    return components;
}

/** Components' own settings laid over the fields' */
function merged(...maps) {
    const into = {};
    for (const map of maps) for (const [name, settings] of Object.entries(map)) into[name] = { ...into[name], ...settings };
    return into;
}

/** Titles beside the fields on a wide screen and above them on a phone, where two columns do not fit */
const NARROW_TOP = { components: fields('top') };

function presentation(summary, { shared, components, narrow }) {
    return { kind: 'presentation', summary, tokens: {}, ...(shared !== undefined && { shared }), ...(components !== undefined && { components }), ...(narrow !== undefined && { narrow }) };
}

/** The platform themes' presentations, by the theme's short name */
export const PLATFORM_PRESENTATIONS = {
    material: presentation('Material: filled fields with the title inside, a toast at the bottom centre and undivided lists, as Android draws them', {
        components: merged(fields('inner', 'soft'), { toastRegion: { position: 'bottomCenter' }, list: { divided: false }, tabs: { iconPosition: 'top' } })
    }),
    cupertino: presentation('Cupertino: titles beside bare fields in divided lists, tab icons above their labels and a toast at the top, as iOS draws them', {
        components: merged(fields('left', 'ghost'), { list: { divided: true }, tabs: { iconPosition: 'top' }, toastRegion: { position: 'topCenter' } }),
        narrow: NARROW_TOP
    }),
    fluent: presentation('Fluent: outlined fields with the title above, divided lists and a toast at the bottom end, as Windows draws them', {
        components: merged(fields('top', 'outline'), { list: { divided: true }, toastRegion: { position: 'bottomEnd' } })
    })
};

/** @type {{ name: string, kind: string, summary: string, shared?: object, components?: object, narrow?: object }[]} */
export const HANDMADE_PRESENTATIONS = [
    {
        name: 'universal.presentation.editorial',
        ...presentation('Editorial: open, unboxed fields under their titles, roomy spacing, dashed chips and slow fades, for publishing, blogs and long reading', {
            shared: { density: 'spacious', elevation: 'flat' },
            components: merged(fields('top', 'ghost'), { chip: { edge: 'dashed' }, badge: { edge: 'dashed' }, list: { divided: true }, document: { font: 'heading' }, slideDeck: { transition: 'fade' } })
        })
    },
    {
        name: 'universal.presentation.denseData',
        ...presentation('Dense data: compact rows, striped tables, titles beside small fields and the chart legend at the side, for admin tools, ledgers and dashboards full of numbers', {
            shared: { density: 'compact', size: 'sm' },
            components: merged(fields('left', 'outline'), { table: { striped: true }, list: { divided: true }, chart: { legend: 'end' }, toastRegion: { position: 'bottomEnd' } }),
            narrow: NARROW_TOP
        })
    },
    {
        name: 'universal.presentation.playful',
        ...presentation('Playful: pill corners, soft filled fields, outlined chips, dotted steps and slides that slide in, for games, kids, hobbies and social apps', {
            shared: { corners: 'pill', elevation: 'raised' },
            components: merged(fields('top', 'soft'), { chip: { edge: 'solid' }, badge: { edge: 'solid' }, stepper: { markers: 'dots' }, slideDeck: { transition: 'slide' }, toastRegion: { position: 'topCenter' } })
        })
    },
    {
        name: 'universal.presentation.nativeForm',
        ...presentation('Native form: titles beside bare fields in divided lists, as a phone settings screen draws them, for settings, profiles and long forms', {
            components: merged(fields('left', 'ghost'), { list: { divided: true }, table: { striped: false } }),
            narrow: NARROW_TOP
        })
    },
    {
        name: 'universal.presentation.compactForm',
        ...presentation('Compact form: the title inside each filled field and tight spacing, for checkout, sign-up and quick entry where a form must fit one screen', {
            shared: { density: 'compact' },
            components: merged(fields('inner', 'soft'), { stepper: { markers: 'dots' } })
        })
    },
    {
        name: 'universal.presentation.minimal',
        ...presentation('Minimal: flat surfaces, square corners, outlined fields, plain chips and no slide animation, for portfolios, tools and calm product UIs', {
            shared: { elevation: 'flat', corners: 'square' },
            components: merged(fields('top', 'outline'), { chip: { edge: 'none' }, badge: { edge: 'none' }, stepper: { markers: 'dots' }, slideDeck: { transition: 'none' }, slide: { dim: 'light' } })
        })
    },
    {
        name: 'universal.presentation.classic',
        ...presentation('Classic: outlined fields with titles above, striped and divided tables and lists, solid-edged chips and numbered steps, for business, finance and government apps', {
            shared: { corners: 'rounded', elevation: 'raised' },
            components: merged(fields('top', 'outline'), { table: { striped: true }, list: { divided: true }, chip: { edge: 'solid' }, badge: { edge: 'solid' }, stepper: { markers: 'numbers' } })
        })
    },
    {
        name: 'universal.presentation.roomy',
        ...presentation('Roomy: large controls, spacious layouts and soft filled fields with titles above, for health, education and apps for everyone, on touch screens first', {
            shared: { density: 'spacious', size: 'lg' },
            components: merged(fields('top', 'soft'), { list: { divided: true }, tabs: { iconPosition: 'top' }, toastRegion: { position: 'bottomCenter' } })
        })
    },
    {
        name: 'universal.presentation.stage',
        ...presentation('Stage: slides on a sunken backdrop that slide in, strongly dimmed pictures, the chart legend at the side and ghost fields, for decks, keynotes and showcases', {
            shared: { elevation: 'overlay' },
            components: merged(fields('top', 'ghost'), { slide: { background: 'sunken', dim: 'strong' }, slideDeck: { transition: 'slide' }, chart: { legend: 'end' } })
        })
    }
];
