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

/** A picture for the sample products: a framed shape as an SVG data URL, so the preview needs no network */
const picture = (fill) => `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1ede6"/><rect x="120" y="70" width="160" height="160" rx="24" fill="${fill}"/></svg>`)}`;

const m = (name) => partName(S, 'screen', name);

/** The models of the screens' sample records: what the patterns' default paths read */
const screenModels = [
    { name: m('product'), summary: 'A product as a shop screen shows it: its name, price, description and picture',
        purposes: ['show a product on a detail screen', 'list products beside a bag', 'sample products for a shop screen'],
        fields: { title: F.str('Name', { required: true }), price: F.num('Price'), description: F.str('Description'),
            image: F.url('Picture', { description: 'An https: or data: picture URL' }) } },
    { name: m('bag-line'), summary: 'A line of a shopping bag: what is in it and how many',
        purposes: ['list what is in a shopping bag', 'the lines of a cart before checkout'],
        fields: { title: F.str('Item', { required: true }), quantity: F.int('Quantity', { default: 1 }), price: F.num('Price') } },
    { name: m('booking'), summary: 'A booking being made: the dates of the stay and the number of guests',
        purposes: ['hold the dates and guests of a booking form', 'the stay a booking screen is making'],
        fields: { dates: F.obj('Dates', { description: 'The stay { start, end }, as a date range field writes it' }),
            guests: F.int('Guests', { default: 1 }) } },
    { name: m('sign-in'), summary: 'What a sign-in form holds: the email address typed',
        purposes: ['hold the email address of a sign-in form'],
        fields: { email: F.str('Email address') } },
    { name: m('sale'), summary: 'The sales of one month, as a dashboard chart draws them',
        purposes: ['chart sales by month on a dashboard', 'sample figures over time'],
        fields: { month: F.str('Month', { required: true }), amount: F.num('Amount') } },
    { name: m('conversation'), summary: 'A conversation as a chat rail lists it: a room, group or direct with its unread and mention counts',
        purposes: ['list the conversations of a chat inbox', 'sample rooms and directs for a chat screen'],
        fields: { kind: F.str('Kind', { required: true, description: 'room, group or direct' }), name: F.str('Name', { required: true }),
            unread: F.int('Unread', { default: 0 }), mentions: F.int('Mentions', { default: 0 }),
            presence: F.str('Presence', { description: 'online, away or offline, for a direct' }),
            picture: F.url('Picture', { description: 'An https: or data: picture URL of the other person of a direct' }) } },
    { name: m('chat-thread'), summary: 'A thread as a chat inbox lists it: its subject, last message, replies and unread count',
        purposes: ['hold the threads a chat inbox lists', 'sample threads for a chat screen'],
        fields: { conversation: F.str('Conversation'), subject: F.str('Subject', { required: true }), preview: F.str('Last message'),
            replies: F.int('Replies', { default: 0 }), lastActivity: F.str('Last activity'), unread: F.int('Unread', { default: 0 }) } },
    { name: m('chat-message'), summary: 'A message as a chat stream shows it: who wrote it, the text, the time and whether it is the reader\'s own',
        purposes: ['show the messages of a chat thread', 'sample messages for a chat screen'],
        fields: { author: F.str('Author', { required: true }), text: F.str('Text'), time: F.str('Time'), own: F.bool('Own', { default: false }) } },
    { name: m('inbox'), summary: 'What a chat inbox has open: the conversation, the thread and who is typing in it',
        purposes: ['hold the open conversation and thread of a chat inbox'],
        fields: { conversation: F.str('Conversation'), thread: F.str('Thread'), typing: F.arr('Typing', { description: 'The names of the people typing in the open thread' }) } }
];

/** The sample datasets, under the bindings the patterns' default paths name */
const screenData = [
    { binding: 'products', dataset: m('sample-products'), model: m('product'), records: {
        p1: { title: 'Walnut desk', price: 640, description: 'A writing desk in oiled walnut with one drawer.', image: picture('#8a5a3b') },
        p2: { title: 'Brass lamp', price: 129, description: 'A table lamp in brushed brass with a linen shade.', image: picture('#c9a227') },
        p3: { title: 'Wool rug', price: 380, description: 'A flat-woven rug in undyed wool.', image: picture('#b8b0a2') } } },
    { binding: 'bag', dataset: m('sample-bag'), model: m('bag-line'), records: {
        l1: { title: 'Oak chair', quantity: 2, price: 240 }, l2: { title: 'Linen cushion', quantity: 1, price: 60 } } },
    { binding: 'booking', dataset: m('sample-booking'), model: m('booking'), records: {
        current: { dates: { start: '2026-12-18', end: '2026-12-21' }, guests: 2 } } },
    { binding: 'signIn', dataset: m('sample-sign-in'), model: m('sign-in'), records: { current: { email: '' } } },
    { binding: 'sales', dataset: m('sample-sales'), model: m('sale'), records: {
        jul: { month: 'Jul', amount: 18200 }, aug: { month: 'Aug', amount: 19650 }, sep: { month: 'Sep', amount: 17900 },
        oct: { month: 'Oct', amount: 21400 }, nov: { month: 'Nov', amount: 23800 }, dec: { month: 'Dec', amount: 26100 } } },
    { binding: 'conversations', dataset: m('sample-conversations'), model: m('conversation'), records: {
        general: { kind: 'room', name: 'general', unread: 3, mentions: 1 }, design: { kind: 'room', name: 'design', unread: 0, mentions: 0 },
        launch: { kind: 'group', name: 'Launch crew', unread: 2, mentions: 0 },
        dana: { kind: 'direct', name: 'Dana Reyes', presence: 'online', unread: 1, mentions: 0 },
        lee: { kind: 'direct', name: 'Lee Okafor', presence: 'away', unread: 0, mentions: 0 },
        sam: { kind: 'direct', name: 'Sam Ito', presence: 'offline', unread: 0, mentions: 0 } } },
    { binding: 'threads', dataset: m('sample-threads'), model: m('chat-thread'), records: {
        release: { conversation: 'general', subject: 'Release on Friday', preview: 'Dana: the build is green', replies: 12, lastActivity: '10:42', unread: 2 },
        hiring: { conversation: 'general', subject: 'Hiring a designer', preview: 'Lee: two portfolios to look at', replies: 4, lastActivity: '09:15', unread: 0 },
        offsite: { conversation: 'general', subject: 'Offsite in March', preview: 'Sam: the venue holds 30', replies: 0, lastActivity: 'Mon', unread: 1 } } },
    { binding: 'messages', dataset: m('sample-messages'), model: m('chat-message'), records: {
        m1: { author: 'Lee Okafor', text: 'Is the release still on for Friday?', time: '10:30', own: false },
        m2: { author: 'Dana Reyes', text: 'Yes. The build is green and the notes are drafted.', time: '10:38', own: false },
        m3: { author: 'You', text: 'Great, I will tell support.', time: '10:42', own: true } } },
    { binding: 'inbox', dataset: m('sample-inbox'), model: m('inbox'), records: {
        current: { conversation: 'general', thread: 'release', typing: ['Dana Reyes'] } } }
];

const screen = {
    scope: S, subject: 'screen', key: `${S}.screen`, fits: fitsAll, preview: partName(S, 'screen', 'preview'),
    title: 'Screens and shells',
    summary: 'General screens to start an app from: shells with a header and a menu (bottom tabs, side and top '
        + 'navigation, three panes), dashboards, lists with a detail, feeds, settings, sign-in, checkout and booking',
    sources: [],
    terms: { licence: 'free' },
    // the records the patterns' default paths read, so each pattern's preview screen shows something
    models: screenModels,
    data: screenData,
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
