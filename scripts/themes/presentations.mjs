/**
 * The theme org's presentation facets (docs/design/theme-presentation.md): how components are drawn where a node leaves
 * a `themed` property unset. The platform themes name their own (`PLATFORM_PRESENTATIONS`); the hand-made ones give the
 * mix, each described by the kind of app it suits. A facet's name is its part name, `universal.presentation.<name>`.
 * Shared `variant` is never set: it would recolour every button, whose variant says how much its action matters. A
 * shared `elevation` is refused (it would lift every layout panel and flatten menus): a card takes it instead.
 */

/** The fields whose title position a theme may set */
const FIELDS = [
    'colorField', 'comboboxField', 'dateField', 'dateRangeField', 'dateTimeField', 'fileField', 'multiSelectField', 'numberField', 'pinField', 'radioField',
    'rating', 'richTextField', 'selectField', 'sliderField', 'textField', 'textareaField', 'timeField', 'treeSelectField'
];

/** The fields that take no title inside them: they take `top` where the others take `inner` */
const NO_INNER = ['pinField', 'rating', 'richTextField'];

/** The fields drawn as a box, whose `variant` is outline, soft, underline or ghost */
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

/**
 * How each presentation draws buttons, cards, stats, alerts, tables, lists, trees, the nav, tabs and modals
 * (docs/design/component-looks.md), laid over its other settings. No two presentations draw these alike:
 * `checkLooksDiffer` refuses a pair that differs in fewer than `MIN_LOOK_DIFFERENCES` of them.
 */
const LOOKS = {
    material: { button: { elevation: 'raised', hover: 'tint' }, card: { hover: 'lift', variant: 'soft', titleStyle: 'title' }, stat: { appearance: 'boxed', deltaStyle: 'badge' }, table: { hover: 'row', selectedStyle: 'soft' }, list: { hover: 'row', selectedStyle: 'soft' }, tree: { hover: 'row', selectedStyle: 'soft' }, nav: { variant: 'soft', indicator: 'pill' }, modal: { closeStyle: 'filled' } },
    cupertino: { card: { variant: 'soft' }, stat: { appearance: 'boxed' }, alert: { titleLayout: 'inline' }, list: { variant: 'soft', dividerInset: 'inset' }, nav: { variant: 'soft', divided: true }, tabs: { indicator: 'soft' }, modal: { headerAlign: 'center', backdrop: 'blur' }, commandPalette: { backdrop: 'blur' } },
    fluent: { button: { hover: 'tint' }, card: { hover: 'outline' }, stat: { appearance: 'boxed' }, alert: { accent: 'start' }, table: { hover: 'row', selectedStyle: 'bar' }, list: { hover: 'row', selectedStyle: 'bar' }, tree: { hover: 'row', selectedStyle: 'bar', guides: 'lines' }, nav: { variant: 'soft', indicator: 'line' }, modal: { footerStyle: 'sunken', variant: 'outline' } },
    editorial: { button: { caps: true }, card: { variant: 'ghost', titleStyle: 'title' }, alert: { accent: 'start' }, table: { headerCase: 'upper' }, list: { dividerInset: 'inset' }, nav: { divided: true, indicator: 'line' }, tabs: { indicator: 'enclosed' }, modal: { headerAlign: 'center' } },
    denseData: { card: { titleStyle: 'label' }, stat: { appearance: 'accentBar', deltaStyle: 'badge' }, alert: { accent: 'start', titleLayout: 'inline' }, table: { rowRules: 'grid', variant: 'outline', headerCase: 'upper', hover: 'row', selectedStyle: 'bar' }, list: { hover: 'row', selectedStyle: 'bar' }, tree: { hover: 'row', selectedStyle: 'bar', guides: 'lines' }, nav: { variant: 'solid', divided: true }, modal: { footerStyle: 'sunken', variant: 'outline' } },
    playful: { button: { elevation: 'raised', hover: 'lift' }, card: { hover: 'lift', accent: 'top', variant: 'soft' }, stat: { appearance: 'boxed', iconPosition: 'chipTop', deltaStyle: 'badge' }, alert: { accent: 'top' }, table: { rowRules: 'none', hover: 'row', selectedStyle: 'soft' }, list: { variant: 'soft', hover: 'row', selectedStyle: 'soft' }, nav: { variant: 'solid', indicator: 'pill' }, tabs: { indicator: 'soft' }, modal: { headerAlign: 'center', closeStyle: 'filled' } },
    nativeForm: { card: { hover: 'outline' }, stat: { appearance: 'accentBar' }, alert: { titleLayout: 'inline' }, table: { hover: 'row', selectedStyle: 'bar' }, list: { variant: 'soft', dividerInset: 'inset' }, nav: { divided: true }, tabs: { indicator: 'pill' }, modal: { footerStyle: 'sunken' } },
    compactForm: { button: { caps: true }, card: { titleStyle: 'label', hover: 'outline' }, stat: { appearance: 'accentBar' }, alert: { accent: 'start', titleLayout: 'inline' }, table: { rowRules: 'grid', variant: 'outline' }, list: { hover: 'row' }, nav: { indicator: 'line' }, tabs: { indicator: 'enclosed' }, modal: { closeStyle: 'outline', footerStyle: 'sunken' } },
    minimal: { button: { hover: 'tint' }, card: { hover: 'outline' }, alert: { accent: 'start' }, table: { rowRules: 'none', hover: 'row' }, list: { hover: 'row', selectedStyle: 'bar' }, tree: { guides: 'lines' }, nav: { divided: true, indicator: 'line' }, modal: { variant: 'outline', closeStyle: 'outline' } },
    classic: { card: { accent: 'start' }, stat: { appearance: 'boxed', deltaStyle: 'badge' }, alert: { accent: 'start' }, table: { rowRules: 'grid', variant: 'outline' }, list: { variant: 'outline' }, nav: { variant: 'solid', elevation: 'raised' }, tabs: { indicator: 'enclosed' }, modal: { footerStyle: 'sunken', variant: 'outline', closeStyle: 'outline' } },
    roomy: { button: { elevation: 'raised', hover: 'lift' }, card: { hover: 'lift', titleStyle: 'title', variant: 'soft' }, stat: { appearance: 'boxed', iconPosition: 'chipTop' }, alert: { accent: 'top' }, list: { variant: 'soft', hover: 'row', selectedStyle: 'soft' }, nav: { variant: 'soft', indicator: 'pill' }, tabs: { indicator: 'soft' }, modal: { headerAlign: 'center', closeStyle: 'filled' } },
    stage: { button: { caps: true, elevation: 'raised' }, card: { hover: 'lift', accent: 'top' }, stat: { appearance: 'accentBar' }, table: { rowRules: 'none' }, nav: { variant: 'solid' }, tabs: { indicator: 'pill' }, modal: { headerAlign: 'center', backdrop: 'blur' }, commandPalette: { backdrop: 'blur' } }
};

/** The fields that draw a box, whose `focusStyle` says how focus shows on it */
const FOCUSED = [
    'colorField', 'comboboxField', 'dateField', 'dateRangeField', 'dateTimeField', 'multiSelectField', 'numberField', 'pinField', 'richTextField', 'selectField',
    'textField', 'textareaField', 'timeField', 'treeSelectField'
];

/** Every boxed field with focus shown as `focusStyle` */
function focus(focusStyle) {
    return Object.fromEntries(FOCUSED.map((name) => [name, { focusStyle }]));
}

/**
 * How each presentation draws controls, overlays, charts and content (component-looks.md, the second and third tiers),
 * laid over its looks above. An unset look is the component's default, today's look.
 */
const MORE_LOOKS = {
    material: merged(focus('underline'), { message: { appearance: 'bubbles' }, switch: { thumbMark: 'check' }, chip: { selectedMark: 'check' }, segmented: { selectedMark: 'fill', variant: 'outline' }, sliderField: { thumbStyle: 'filled' }, progress: { thickness: 'thin' }, chart: { curve: 'smooth', barCorners: 'rounded', grid: 'horizontal' }, sparkline: { curve: 'smooth' }, pagination: { variant: 'ghost', currentStyle: 'soft' }, accordion: { itemStyle: 'separated' }, calendar: { headerStyle: 'plain' } }),
    cupertino: merged(focus('glow'), { message: { appearance: 'bubbles' }, select: { selectedMark: 'check' }, selectField: { selectedMark: 'check' }, tooltip: { appearance: 'surface' }, popover: { arrow: true }, accordion: { itemStyle: 'divided' }, calendar: { gridLines: 'none', headerStyle: 'plain', outsideDays: 'hidden' }, chart: { curve: 'smooth', grid: 'none', barCorners: 'pill' }, sparkline: { curve: 'smooth' }, progress: { thickness: 'thin' }, pagination: { variant: 'ghost', currentStyle: 'soft' } }),
    fluent: merged(focus('underline'), { switch: { track: 'outline' }, segmented: { selectedMark: 'underline', variant: 'ghost' }, progress: { thickness: 'thin' }, pagination: { variant: 'ghost', currentStyle: 'underline' }, select: { selectedMark: 'bar' }, selectField: { selectedMark: 'bar' }, tooltip: { appearance: 'surface' }, menu: { variant: 'outline' }, popover: { variant: 'outline' }, chart: { grid: 'horizontal' }, calendar: { gridLines: 'rows' }, timeline: { markerStyle: 'ring' }, accordion: { itemStyle: 'divided' } }),
    editorial: merged(focus('underline'), { divider: { weight: 'thick' }, markdown: { tableStyle: 'rows' }, badge: { caps: true }, timeline: { line: 'dotted', markerStyle: 'outline', align: 'alternate' }, chart: { grid: 'none', curve: 'smooth' }, calendar: { gridLines: 'rows', headerStyle: 'plain' }, accordion: { itemStyle: 'divided' }, disclosure: { toggleIcon: 'plusMinus' }, carousel: { indicator: 'numbers' }, pagination: { variant: 'ghost', currentStyle: 'underline' }, progress: { thickness: 'thin' }, segmented: { selectedMark: 'underline', variant: 'ghost' } }),
    denseData: { markdown: { tableStyle: 'striped' }, chart: { grid: 'both', points: 'hidden' }, sparkline: { marker: 'last' }, progress: { thickness: 'thin' }, toolbar: { variant: 'outline' }, menu: { variant: 'outline' }, badge: { caps: true }, segmented: { variant: 'outline', selectedMark: 'fill' }, select: { selectedMark: 'check' }, selectField: { selectedMark: 'check' }, accordion: { itemStyle: 'divided' }, timeline: { markerStyle: 'ring' }, sliderField: { track: 'thin' } },
    playful: merged(focus('glow'), { message: { appearance: 'bubbles' }, switch: { thumbMark: 'dot' }, chip: { selectedMark: 'check' }, progress: { thickness: 'thick', striped: true }, sliderField: { thumbStyle: 'filled', track: 'thick' }, radioField: { appearance: 'buttons' }, avatar: { ring: 'tone', variant: 'solid' }, carousel: { indicator: 'bars' }, chart: { barCorners: 'pill', curve: 'smooth' }, sparkline: { curve: 'smooth', marker: 'last' }, timeline: { line: 'dashed' }, stepper: { connector: 'dashed' }, calendar: { headerStyle: 'accent', gridLines: 'none' }, accordion: { itemStyle: 'separated' }, disclosure: { toggleIcon: 'plusMinus' }, tooltip: { arrow: true }, popover: { arrow: true }, pagination: { variant: 'soft' }, segmented: { selectedMark: 'fill' }, spinner: { shape: 'dots' } }),
    nativeForm: merged(focus('underline'), { select: { selectedMark: 'check' }, selectField: { selectedMark: 'check' }, radioField: { labelSide: 'start' }, checkField: { labelSide: 'start' }, accordion: { itemStyle: 'divided' }, tooltip: { appearance: 'surface' }, calendar: { gridLines: 'none', outsideDays: 'hidden' }, pagination: { variant: 'ghost' }, progress: { thickness: 'thin' }, sliderField: { track: 'thin' } }),
    compactForm: merged(focus('glow'), { radioField: { appearance: 'buttons' }, segmented: { variant: 'outline', selectedMark: 'fill' }, select: { selectedMark: 'fill' }, selectField: { selectedMark: 'fill' }, sliderField: { thumbStyle: 'bar', track: 'thin' }, progress: { thickness: 'thin' }, stepper: { markers: 'bars' }, pinField: { variant: 'soft' }, chip: { selectedMark: 'check' }, pagination: { currentStyle: 'outline' }, chart: { grid: 'horizontal' } }),
    minimal: merged(focus('underline'), { switch: { track: 'outline' }, segmented: { variant: 'ghost', selectedMark: 'underline' }, chip: { selectedMark: 'outline' }, progress: { thickness: 'thin' }, chart: { grid: 'none', points: 'hidden' }, calendar: { gridLines: 'none', headerStyle: 'plain', outsideDays: 'hidden' }, timeline: { markerStyle: 'outline', line: 'dotted' }, accordion: { itemStyle: 'divided' }, disclosure: { toggleIcon: 'plusMinus' }, markdown: { tableStyle: 'rows', linkUnderline: 'hover' }, pagination: { variant: 'ghost', currentStyle: 'underline' }, carousel: { indicator: 'bars' }, tooltip: { appearance: 'surface' }, avatar: { variant: 'outline' }, sliderField: { thumbStyle: 'bar', track: 'thin' }, pinField: { variant: 'underline' } }),
    classic: { menu: { variant: 'outline' }, toolbar: { variant: 'outline' }, popover: { variant: 'outline', arrow: true }, tooltip: { arrow: true }, chart: { grid: 'both' }, sparkline: { marker: 'ends' }, timeline: { markerStyle: 'ring' }, accordion: { itemStyle: 'separated' }, select: { selectedMark: 'fill' }, selectField: { selectedMark: 'fill' }, segmented: { variant: 'outline', selectedMark: 'fill' }, progress: { striped: true }, badge: { caps: true }, carousel: { indicator: 'numbers' } },
    roomy: merged(focus('glow'), { message: { appearance: 'bubbles' }, switch: { thumbMark: 'check' }, checkField: { appearance: 'card' }, radioField: { appearance: 'card' }, sliderField: { thumbStyle: 'filled', track: 'thick' }, progress: { thickness: 'thick' }, avatar: { ring: 'surface' }, accordion: { itemStyle: 'separated' }, carousel: { indicator: 'bars' }, calendar: { headerStyle: 'accent', gridLines: 'rows' }, chart: { barCorners: 'rounded', curve: 'smooth', grid: 'horizontal' }, pagination: { variant: 'soft' }, segmented: { selectedMark: 'fill' }, tooltip: { appearance: 'surface', arrow: true }, stepper: { connector: 'thick' } }),
    stage: merged(focus('underline'), { chart: { grid: 'none', barCorners: 'rounded', curve: 'smooth', points: 'hidden' }, sparkline: { type: 'area', curve: 'smooth' }, carousel: { indicator: 'bars' }, progress: { thickness: 'thin' }, divider: { weight: 'thick' }, badge: { caps: true }, timeline: { align: 'alternate', line: 'dashed' }, stepper: { markers: 'bars' }, avatar: { ring: 'surface' }, calendar: { headerStyle: 'accent' }, popover: { appearance: 'inverse' }, markdown: { linkUnderline: 'hover' }, spinner: { shape: 'dots' }, segmented: { variant: 'ghost', selectedMark: 'underline' } })
};

/** The fewest of the looks above in which two presentations must differ */
const MIN_LOOK_DIFFERENCES = 6;

/** Refuses two presentations that draw the looks above too much alike; an unset look counts as the component default */
export function checkLooksDiffer() {
    const keys = [...new Set(Object.values(LOOKS).flatMap((looks) => Object.entries(looks).flatMap(([component, settings]) => Object.keys(settings).map((name) => `${component}.${name}`))))];
    const value = (looks, key) => { const [component, name] = key.split('.'); return looks[component]?.[name]; };
    const names = Object.keys(LOOKS);
    for (const [i, a] of names.entries()) {
        for (const b of names.slice(i + 1)) {
            const differences = keys.filter((key) => value(LOOKS[a], key) !== value(LOOKS[b], key)).length;
            if (differences < MIN_LOOK_DIFFERENCES) throw new Error(`The presentations ${a} and ${b} differ in ${differences} looks, fewer than ${MIN_LOOK_DIFFERENCES}`);
        }
    }
}

/** Titles beside the fields on a wide screen and above them on a phone, where two columns do not fit */
const NARROW_TOP = { components: fields('top') };

function presentation(summary, { shared, components, narrow }) {
    return { kind: 'presentation', summary, tokens: {}, ...(shared !== undefined && { shared }), ...(components !== undefined && { components }), ...(narrow !== undefined && { narrow }) };
}

/** The platform themes' presentations, by the theme's short name */
export const PLATFORM_PRESENTATIONS = {
    material: presentation('Material: filled fields with the title inside, starred required fields, filled icons, a toast at the bottom centre and undivided lists, as Android draws them', {
        shared: { requiredMark: 'asterisk', iconStyle: 'filled' },
        components: merged(fields('inner', 'soft'), { toastRegion: { position: 'bottomCenter' }, list: { divided: false }, tabs: { iconPosition: 'top' } }, { disclosure: { iconPosition: 'end' }, table: { headerStyle: 'plain' }, skeleton: { animation: 'pulse' } }, LOOKS.material, MORE_LOOKS.material)
    }),
    cupertino: presentation('Cupertino: titles beside bare fields in divided lists, tab icons above their labels, buttons that share their row and a toast at the top, as iOS draws them', {
        components: merged(fields('left', 'underline'), { actionConfirm: { actionAlign: 'stretch' }, list: { divided: true }, tabs: { iconPosition: 'top' }, toastRegion: { position: 'topCenter' } }, { switch: { thumb: 'flush' }, window: { controlsSide: 'start', titlebar: 'plain' }, disclosure: { iconPosition: 'end' }, skeleton: { animation: 'pulse' } }, LOOKS.cupertino, MORE_LOOKS.cupertino),
        narrow: { components: merged(fields('top'), { modal: { side: 'bottom' } }) }
    }),
    fluent: presentation('Fluent: outlined fields with the title above, starred required fields, actions at the end, divided lists and a toast at the bottom end, as Windows draws them', {
        shared: { requiredMark: 'asterisk', actionAlign: 'end' },
        components: merged(fields('top', 'outline'), { list: { divided: true }, toastRegion: { position: 'bottomEnd' } }, { window: { titlebar: 'plain' }, table: { headerStyle: 'plain' }, modal: { divided: true } }, LOOKS.fluent, MORE_LOOKS.fluent)
    })
};

/** @type {{ name: string, kind: string, summary: string, shared?: object, components?: object, narrow?: object }[]} */
export const HANDMADE_PRESENTATIONS = [
    {
        name: 'universal.presentation.editorial',
        ...presentation('Editorial: open, unboxed fields under their titles with optional ones named, roomy spacing, dashed chips and slow fades, for publishing, blogs and long reading', {
            shared: { density: 'spacious', requiredMark: 'optionalText' },
            components: merged(fields('top', 'underline'), { card: { elevation: 'flat' }, chip: { edge: 'dashed' }, badge: { edge: 'dashed' }, list: { divided: true }, document: { font: 'heading' }, slideDeck: { transition: 'fade' } }, { heading: { decoration: 'rule', numberStyle: 'accent' }, markdown: { quoteStyle: 'indent' }, richText: { quoteStyle: 'indent' }, divider: { labelAlign: 'start' }, breadcrumb: { separator: 'slash' }, card: { mediaInset: 'bleed' }, panel: { sections: 'divided' } }, LOOKS.editorial, MORE_LOOKS.editorial)
        })
    },
    {
        name: 'universal.presentation.denseData',
        ...presentation('Dense data: compact rows, striped tables, titles beside small fields with help in tips, the chart legend at the side, for admin tools, ledgers and dashboards full of numbers', {
            shared: { density: 'compact', size: 'sm', helpPosition: 'tip', requiredMark: 'asterisk' },
            components: merged(fields('left', 'outline'), { table: { striped: true }, list: { divided: true }, chart: { legend: 'end' }, toastRegion: { position: 'bottomEnd' } }, { table: { headerStyle: 'sunken' }, descriptionList: { divided: true, termAlign: 'end' }, meter: { valuePosition: 'end' }, progress: { valuePosition: 'end' }, numberField: { stepperLayout: 'end' }, calendar: { eventStyle: 'bar' }, pagination: { stepLabels: 'icon' }, card: { headerActions: 'inline' } }, LOOKS.denseData, MORE_LOOKS.denseData),
            narrow: NARROW_TOP
        })
    },
    {
        name: 'universal.presentation.playful',
        ...presentation('Playful: pill corners, soft filled fields, filled icons, outlined chips, dotted steps and slides that slide in, for games, kids, hobbies and social apps', {
            shared: { corners: 'pill', iconStyle: 'filled', actionAlign: 'stretch' },
            components: merged(fields('top', 'soft'), { carousel: { controls: 'overlay' }, chip: { edge: 'solid' }, badge: { edge: 'solid' }, stepper: { markers: 'dots' }, slideDeck: { transition: 'slide' }, toastRegion: { position: 'topCenter' } }, { heading: { decoration: 'bar' }, calendar: { eventStyle: 'solid' }, stat: { align: 'center' }, skeleton: { animation: 'pulse' }, avatarGroup: { overlap: 'md' } }, LOOKS.playful, MORE_LOOKS.playful)
        })
    },
    {
        name: 'universal.presentation.nativeForm',
        ...presentation('Native form: titles beside bare fields in divided lists, as a phone settings screen draws them, for settings, profiles and long forms', {
            components: merged(fields('left', 'underline'), { list: { divided: true }, table: { striped: false }, actionConfirm: { actionAlign: 'stretch' } }, { switch: { thumb: 'flush' }, descriptionList: { divided: true, termAlign: 'end' }, disclosure: { iconPosition: 'end' } }, LOOKS.nativeForm, MORE_LOOKS.nativeForm),
            narrow: NARROW_TOP
        })
    },
    {
        name: 'universal.presentation.compactForm',
        ...presentation('Compact form: the title inside each filled field, help in tips, starred required fields and tight spacing, for checkout, sign-up and quick entry where a form must fit one screen', {
            shared: { density: 'compact', helpPosition: 'tip', requiredMark: 'asterisk' },
            components: merged(fields('inner', 'soft'), { stepper: { markers: 'dots' } }, { numberField: { stepperLayout: 'end' }, fileField: { appearance: 'button' }, sliderField: { valuePosition: 'top' }, stepper: { labelPlacement: 'beside' } }, LOOKS.compactForm, MORE_LOOKS.compactForm)
        })
    },
    {
        name: 'universal.presentation.minimal',
        ...presentation('Minimal: flat surfaces, square corners, outlined fields that name the optional ones and show errors as text, plain chips and no slide animation, for portfolios, tools and calm product UIs', {
            shared: { corners: 'square', requiredMark: 'optionalText', errorStyle: 'text', markers: 'dots' },
            components: merged(fields('top', 'outline'), { card: { elevation: 'flat' }, chip: { edge: 'none' }, badge: { edge: 'none' }, stepper: { markers: 'dots' }, slideDeck: { transition: 'none' }, slide: { dim: 'light' } }, { table: { headerStyle: 'plain' }, skeleton: { animation: 'none' }, breadcrumb: { separator: 'slash' }, markdown: { quoteStyle: 'plain' }, richText: { quoteStyle: 'plain' }, calendar: { todayMarker: 'underline', eventStyle: 'outline' }, board: { columnStyle: 'plain' }, avatarGroup: { overlap: 'none' }, panel: { sections: 'plain' } }, LOOKS.minimal, MORE_LOOKS.minimal)
        })
    },
    {
        name: 'universal.presentation.classic',
        ...presentation('Classic: outlined fields with titles above and starred required ones, actions at the end, striped and divided tables and lists, solid-edged chips and numbered steps and events, for business, finance and government apps', {
            shared: { corners: 'rounded', requiredMark: 'asterisk', actionAlign: 'end' },
            components: merged(fields('top', 'outline'), { table: { striped: true }, list: { divided: true }, chip: { edge: 'solid' }, badge: { edge: 'solid' }, stepper: { markers: 'numbers' }, timeline: { markers: 'numbers' } }, { table: { headerStyle: 'sunken' }, card: { dividers: true }, modal: { divided: true }, heading: { numberStyle: 'muted' }, descriptionList: { divided: true }, board: { columnStyle: 'outline' }, stepper: { labelPlacement: 'below' } }, LOOKS.classic, MORE_LOOKS.classic)
        })
    },
    {
        name: 'universal.presentation.roomy',
        ...presentation('Roomy: large controls, spacious layouts, soft filled fields with titles above and buttons that share their row, for health, education and apps for everyone, on touch screens first', {
            shared: { density: 'spacious', size: 'lg', actionAlign: 'stretch' },
            components: merged(fields('top', 'soft'), { list: { divided: true }, tabs: { iconPosition: 'top' }, toastRegion: { position: 'bottomCenter' } }, { stepper: { labelPlacement: 'below' }, stat: { align: 'center' }, avatarGroup: { overlap: 'none' }, alert: { actionPosition: 'below' }, panel: { sections: 'plain' } }, LOOKS.roomy, MORE_LOOKS.roomy)
        })
    },
    {
        name: 'universal.presentation.stage',
        ...presentation('Stage: slides on a sunken backdrop that slide in, strongly dimmed pictures, controls over the media, filled icons, the chart legend at the side and underlined fields, for decks, keynotes and showcases', {
            shared: { controls: 'overlay', iconStyle: 'filled' },
            components: merged(fields('top', 'underline'), { slide: { background: 'sunken', dim: 'strong' }, slideDeck: { transition: 'slide' }, chart: { legend: 'end' } }, { heading: { decoration: 'eyebrow' }, card: { mediaInset: 'bleed' }, slideDeck: { progress: 'line' }, stat: { labelPosition: 'bottom', align: 'center' } }, LOOKS.stage, MORE_LOOKS.stage)
        })
    }
];

/**
 * Card looks a presentation offers beside its own (docs/design/component-looks.md, "Card looks"): each sets the four
 * settings that make a card's frame, so a look draws the same over any presentation. The card's title, hover and media
 * stay the presentation's.
 */
export const CARD_LOOKS = {
    outlined: { words: 'a thin border and no shadow', card: { variant: 'outline', elevation: 'flat', accent: 'none', dividers: false } },
    raised: { words: 'a border and a shadow', card: { variant: 'outline', elevation: 'raised', accent: 'none', dividers: false } },
    soft: { words: 'a tinted fill with no border', card: { variant: 'soft', elevation: 'flat', accent: 'none', dividers: false } },
    ruled: { words: 'a thick rule down the start edge', card: { variant: 'outline', elevation: 'flat', accent: 'start', dividers: false } },
    capped: { words: 'a thick bar along the top', card: { variant: 'outline', elevation: 'raised', accent: 'top', dividers: false } },
    sectioned: { words: 'lines under the title and above the actions', card: { variant: 'outline', elevation: 'flat', accent: 'none', dividers: true } },
    bare: { words: 'no box, the content set on the page', card: { variant: 'ghost', elevation: 'flat', accent: 'none', dividers: false } }
};

/** The two card looks each presentation offers beside its own, by its short name; none is the presentation's own */
export const CARD_CHOICES = {
    material: ['outlined', 'capped'],
    cupertino: ['outlined', 'sectioned'],
    fluent: ['soft', 'ruled'],
    editorial: ['sectioned', 'ruled'],
    denseData: ['outlined', 'sectioned'],
    playful: ['soft', 'capped'],
    nativeForm: ['soft', 'outlined'],
    compactForm: ['outlined', 'ruled'],
    minimal: ['bare', 'soft'],
    classic: ['sectioned', 'capped'],
    roomy: ['raised', 'capped'],
    stage: ['soft', 'bare']
};

/** The card frame a presentation draws, with the component's defaults where it leaves one unset */
function cardFrame(components) {
    const card = components?.card ?? {};
    return { variant: card.variant ?? 'outline', elevation: card.elevation ?? 'raised', accent: card.accent ?? 'none', dividers: card.dividers ?? false };
}

/**
 * The presentation `<name><Look>` (classicCapped) for each card look a presentation offers: the presentation with that look's card
 * frame, and panels that keep the cards in them boxed (or unboxed, for bare). Refuses a look that draws the card as the
 * presentation already does.
 * @param {{ name: string, kind: string, summary: string, components?: object }[]} bases the presentations, by part name
 */
export function cardLookPresentations(bases) {
    const parts = [];
    for (const base of bases) {
        const short = base.name.slice('universal.presentation.'.length);
        const choices = CARD_CHOICES[short];
        if (choices === undefined) throw new Error(`The presentation ${short} offers no card looks`);
        for (const look of choices) {
            const { words, card } = CARD_LOOKS[look];
            if (JSON.stringify(cardFrame(base.components)) === JSON.stringify(card)) throw new Error(`The card look ${look} draws ${short}'s cards as ${short} does`);
            const title = base.summary.split(':')[0];
            parts.push({
                ...base,
                name: `${base.name}${look[0].toUpperCase()}${look.slice(1)}`,
                summary: `${title} with ${look} cards (${words}): ${base.summary.slice(title.length + 1).trim()}`,
                // A panel that unboxes the cards in it (sections plain or divided) would hide the look: the cards stay boxed
                components: { ...base.components, card: { ...base.components?.card, ...card }, panel: { ...base.components?.panel, sections: look === 'bare' ? 'plain' : 'card' } }
            });
        }
    }
    return parts;
}
