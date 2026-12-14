// The library's general screens and composed components (docs/design/packs.md, "What stays in code"): the screen
// patterns and composed components that were the component library's code, now parts of the library owner like any
// other. Each pattern is a `screens/<name>.pattern.json` file (summary, purposes, tree, slots and params, the pattern
// format, checked by ui_pattern_write) and each composed component a `composed/<name>.composed.json` file (its tree
// with summary, category, purposes and exposes beside it, checked by ui_composed_write). They ship as two packs,
// `universal.screen.bundle` and `universal.composed.bundle`. The slide layouts and the deck pattern
// (docs/design/slide-decks.md) sit in `slides/` and ship as `universal.slides.bundle`; the document pages and the report
// and letter patterns (docs/design/documents.md) sit in `docs/` and ship as `universal.docs.bundle`; the spreadsheet
// editor (docs/design/spreadsheets.md) sits in `sheets/`: the composed part `spreadsheet` and the screen `editor`
// that places it, and ships as `universal.sheets.bundle`.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { F, fitsAll, partName } from './lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const S = 'universal';

/** The JSON files of a folder beside this one with a suffix, by the name before it, sorted */
function filesOf(folder, suffix) {
    const dir = join(HERE, folder);
    return readdirSync(dir).filter((file) => file.endsWith(suffix)).sort()
        .map((file) => ({ name: file.slice(0, -suffix.length), json: JSON.parse(readFileSync(join(dir, file), 'utf8')) }));
}

/** The keys of a composed file that are its search fields and exposed paths, not its tree */
const COMPOSED_KEYS = ['summary', 'category', 'purposes', 'exposes', 'package'];

/** 1 when a composed file places another composed part of the library, so it is written after the ones it places */
const placesComposed = ({ json }) => (JSON.stringify(json).includes('"universal.composed.') ? 1 : 0);

const screen = {
    scope: S, subject: 'screen', key: `${S}.screen`, fits: fitsAll, preview: partName(S, 'screen', 'preview'),
    title: 'Screens and shells',
    summary: 'General screens to start an app from: shells with a header and a menu (bottom tabs, side and top '
        + 'navigation, three panes), dashboards, lists with a detail, feeds, settings, sign-in, checkout and booking',
    sources: [],
    terms: { licence: 'free' },
    patterns: filesOf('screens', '.pattern.json').map(({ name, json }) => ({ name: partName(S, 'screen', name), ...json }))
};

const composed = {
    scope: S, subject: 'composed', key: `${S}.composed`, fits: fitsAll, preview: partName(S, 'composed', 'preview'),
    title: 'Composed components',
    summary: 'Ready sections made of components: a record table with its actions, a list beside its detail, a form '
        + 'in a dialog, a confirm dialog, a wizard, a settings panel, a dashboard grid, a chat view, an empty state, and the '
        + 'blocks of business screens: a filter bar, an object header, a KPI tile, an activity timeline, an approval panel, '
        + 'a line-item editor, a POS keypad, a slot picker, a barcode field, a pivot table, a reconciliation matcher, a '
        + 'gantt chart and an import mapper',
    sources: [],
    terms: { licence: 'free' },
    // a component that places another of these is written after it
    components: filesOf('composed', '.composed.json').sort((a, b) => placesComposed(a) - placesComposed(b)).map((file) => composedOf('composed', file))
};

/** A composed file's tree and search fields as ui_composed_write takes them, named in a subject */
function composedOf(subject, { name, json }) {
    const tree = Object.fromEntries(Object.entries(json).filter(([key]) => !COMPOSED_KEYS.includes(key)));
    const { summary, category, purposes, exposes } = json;
    const listed = Object.entries(exposes ?? {}).map(([path, description]) => ({ path, description }));
    return { name: partName(S, subject, name), summary, category, purposes, ...(listed.length > 0 && { exposes: listed }), tree };
}

/** 1 when a slide layout places the library's slide point, so it is written after it */
const placesPoint = ({ json }) => (JSON.stringify(json).includes('"universal.slides.') ? 1 : 0);

const slides = {
    scope: S, subject: 'slides', key: `${S}.slides`, fits: fitsAll, preview: partName(S, 'slides', 'preview'),
    title: 'Slide decks',
    summary: 'A slide deck to present from, with builds, an overview and a presenter view, slide layouts (title, '
        + 'section, points, two columns, comparison, pictures, a big number, a quote, code, agenda and closing) and a '
        + 'narration model for recorded clips',
    sources: [],
    terms: { licence: 'free' },
    // a slide's narration node links its file to a record's clip: the presenter view uploads through that link
    models: [{ name: partName(S, 'slides', 'narration'),
        summary: 'The narration of one slide: its recorded clip and the words spoken in it',
        purposes: ['keep the recorded clip of each slide of a deck', 'narrate a presentation slide by slide',
            'upload a voice-over for a slide'],
        fields: { slide: F.str('Slide', { required: true, description: 'The name of the slide it narrates' }),
            clip: F.obj('Clip', { default: {},
                description: 'The media record of an mp3, m4a or webm; empty until one is uploaded. Link the slide narration file here' }),
            script: F.str('Script', { description: 'The words spoken in the clip' }) } }],
    components: filesOf('slides', '.composed.json').sort((a, b) => placesPoint(a) - placesPoint(b)).map((file) => composedOf('slides', file)),
    patterns: filesOf('slides', '.pattern.json').map(({ name, json }) => ({ name: partName(S, 'slides', name), ...json }))
};

const docs = {
    scope: S, subject: 'docs', key: `${S}.docs`, fits: fitsAll, preview: partName(S, 'docs', 'preview'),
    title: 'Documents',
    summary: 'Documents as pages of paper to print or export to Word: a report and a letter, and pages to build '
        + 'others from (a cover, contents, chapters with wrapped figures, two columns, references and a letter)',
    sources: [],
    terms: { licence: 'free' },
    components: filesOf('docs', '.composed.json').map((file) => composedOf('docs', file)),
    patterns: filesOf('docs', '.pattern.json').map(({ name, json }) => ({ name: partName(S, 'docs', name), ...json }))
};

const sheets = {
    scope: S, subject: 'sheets', key: `${S}.sheets`, fits: fitsAll, preview: partName(S, 'sheets', 'preview'),
    title: 'Spreadsheets',
    summary: 'A spreadsheet to view and edit: a workbook of sheets in tabs, cells with formulas in the expression language '
        + 'that read across sheets, a formula bar and a toolbar that styles cells, rows and columns, as a composed editor '
        + 'to place anywhere with conditional formats, a screen that fills with it, a read-only viewer and a chart of a range '
        + 'for screens, documents and slides, and a workbook model whose records they all link to',
    sources: [],
    terms: { licence: 'free' },
    models: [{ name: partName(S, 'sheets', 'workbook'),
        summary: 'A workbook: its name and its sheets, the record a spreadsheet editor and its viewers link to',
        purposes: ['keep a spreadsheet workbook as a record', 'share one workbook between an editor and its viewers',
            'store the sheets of a budget or ledger'],
        fields: { name: F.str('Name', { required: true }),
            sheets: F.obj('Sheets', { default: { s1: { name: 'Sheet1' } },
                description: 'The sheets by key (s1, s2) in tab order, each { name, cells, columns, rows, columnCount, rowCount, frozenRows, frozenColumns, filter }. Link a sheet\'s sheets here (<-sheets)' }) } }],
    data: [{ binding: 'workbooks', dataset: partName(S, 'sheets', 'sample-workbooks'), model: partName(S, 'sheets', 'workbook'),
        records: { budget: { name: 'Household budget', sheets: {
            s1: { name: 'Costs', columnCount: 4, rowCount: 12, columns: { A: { width: 160 } }, cells: {
                A1: { input: 'Item', style: { bold: true } }, B1: { input: 'Monthly', style: { bold: true, align: 'end' } },
                A2: { input: 'Rent' }, B2: { input: '1200', style: { format: 'currency' } },
                A3: { input: 'Food' }, B3: { input: '450', style: { format: 'currency' } },
                A4: { input: 'Transport' }, B4: { input: '180', style: { format: 'currency' } },
                A5: { input: 'Total', style: { bold: true } }, B5: { input: '=SUM(B2:B4)', style: { format: 'currency', bold: true } } } },
            s2: { name: 'Summary', columnCount: 3, rowCount: 8, columns: { A: { width: 160 } }, cells: {
                A1: { input: 'Monthly costs' }, B1: { input: '=Costs!B5', style: { format: 'currency' } },
                A2: { input: 'Yearly costs' }, B2: { input: '=Costs!B5 * 12', style: { format: 'currency' } },
                A3: { input: 'Largest cost' }, B3: { input: '=MAX(Costs!B2:B4)', style: { format: 'currency' } } } } } } } }],
    components: filesOf('sheets', '.composed.json').map((file) => composedOf('sheets', file)),
    patterns: filesOf('sheets', '.pattern.json').map(({ name, json }) => ({ name: partName(S, 'sheets', name), ...json }))
};

/** The general screens, composed components, slide decks, documents and spreadsheets, as five bundles */
export const bundles = [screen, composed, slides, docs, sheets];
