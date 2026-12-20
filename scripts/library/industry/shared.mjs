// Helpers the industry verticals share (statenet-library.md, "`industry`"), over kit.mjs. A vertical is the scope
// `industry.<name>`; its part names are `industry.<name>.<subject>.<name>` and its addresses
// `library.<kind>.industry.<name>.<subject>.<name>`. A vertical adds models and screens over the universal, common and
// business scopes and never redefines one of their models.
import { scopeKit, F, options, str } from '../kit.mjs';

export { F, values, dated, fitsOf, ALL_FORMS, u, c, PARTY, PLACE, CURRENCY, rules, ok, grid, section, terms, options,
    tableScreen, screen, statusFlow, transitions, datesOrdered, path, str, streamField, keyRules, daysOf, sumInto, countInto, rollupInto } from '../kit.mjs';

/** A business part name, for the models a vertical builds on */
export { partName } from '../lib.mjs';
import { partName } from '../lib.mjs';
export const b = (subject, name) => partName('business', subject, name);

/** A vertical's part namer and bundle constructor: `vertical('retail')` names `industry.retail.<subject>.<name>` */
export const vertical = (name) => scopeKit(`industry.${name}`);

/** A non-negative amount of money */
export const money = (label, o = {}) => F.num(label, { validators: { range: { min: 0 } }, ...o });
/** A currency code field, US dollars unless given */
export const currency = (o = {}) => F.code(partName('universal', 'quantity', 'currency'), 'Currency', { default: 'usd', ...o });
/** A percent from 0 to 100 */
export const percent = (label, o = {}) => F.num(label, { validators: { range: { min: 0, max: 100 } }, ...o });

/** A rule set that keeps `target` as an expression of the record whenever one of `fields` changes */
export function keep(binding, target, expr, fields, guard) {
    return Object.fromEntries(fields.map((f) => [`${target}On${f[0].toUpperCase()}${f.slice(1)}`, {
        when: { path: `$.data.${binding}.{id}.${f}`, ...(guard ? { if: guard } : {}) },
        do: [{ command: 'set', target: `$.data.${binding}.{id}.${target}`, value: `{{ ${expr} }}` }]
    }]));
}
/** A rule that refuses a second record with the same non-empty `field` */
export const unique = (binding, field, reason) => ({ when: { path: `$.data.${binding}.{id}.${field}`,
    if: `$trigger && count($.data.${binding}, '${field}', $trigger) > 1` },
    do: [{ command: 'reject', reason: reason ?? `${binding}: the ${field} is taken` }] });
/** A rule that stamps `field` with today when `status` becomes `value` and the field is empty */
export const stampOn = (binding, value, field, status = 'status') => ({
    when: { path: `$.data.${binding}.{id}.${status}`, is: value, if: `!$.data.${binding}.{id}.${field}` },
    do: [{ command: 'set', target: `$.data.${binding}.{id}.${field}`, value: '{{ today() }}' }] });
/** A rule that refuses a number field below zero or above another field of the record */
export const notAbove = (binding, field, max, reason) => ({ when: { path: `$.data.${binding}.{id}.${field}`,
    if: `$trigger !== undefined && $.data.${binding}.{id}.${max} !== undefined && $trigger > $.data.${binding}.{id}.${max}` },
    do: [{ command: 'reject', reason }] });

/** A headline stat */
export const stat = (label, value, extra = {}) => ({ component: 'stat', _label: label, value, ...extra });
/** A row of stat cards that wraps to two columns on a phone */
export const stats = (items) => ({ component: 'panel', padding: 'none',
    layout: { type: 'grid', cols: Object.keys(items).length, collapseBelow: 'md', gap: 'md' },
    children: Object.fromEntries(Object.entries(items).map(([k, v]) => [k,
        { component: 'card', children: { stat: v } }])) });
/** Cards in a record grid wide enough for a description list */
export const cardGrid = (records, row, extra = {}) => ({ component: 'recordGrid', '<-records': records,
    theme: { recordgrid: { itemmin: 'calc({size.control.md} * 9)' } }, row, ...extra });
/** A code column or term shown by its label: `[title, field, { options }]` */
export const coded = (title, field, labels, extra = {}) => [title, field, { options: options(labels), ...extra }];
/** A code term of a description list shown by its label */
export const codedTerm = (title, labels) => [title, { options: options(labels) }];
/** A chart over records: `series` is `{ field: 'Label' }` */
export const chart = (type, records, x, series, extra = {}) => ({ component: 'chart', type, '<-records': records, x,
    series: Object.fromEntries(Object.entries(series).map(([field, label]) => [field, { field, _label: label }])),
    ...extra });
/** A board of records in a column per code of `columnField`: `columns` is `{ code: 'Title' }` */
export const board = (records, columnField, columns, card, extra = {}) => ({ component: 'board', '<-records': records,
    columnField, columns: Object.fromEntries(Object.entries(columns).map(([k, v]) => [k, { _title: v }])),
    card: { component: 'card', padding: 'sm', ...card }, ...extra });
/** A month calendar over records */
export const calendar = (records, startField, titleField, date, extra = {}) => ({ component: 'calendar', view: 'month',
    date, startField, titleField, '<-records': records, ...extra });
/** A timeline of fixed entries: `{ key: { title, time, text, tone? } }` */
export const timeline = (label, entries) => ({ component: 'timeline', _label: label, entries });
/** A vertical stepper: `steps` is `{ key: 'Label' }` */
export const stepper = (steps, active, completed = [], extra = {}) => ({ component: 'stepper', orientation: 'vertical',
    active, completed, steps: Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, { _label: v }])), ...extra });
/** A map of records with lat and lng */
export const map = (records, label, lat, lng, zoom, extra = {}) => ({ component: 'map', _label: label, lat, lng, zoom,
    '<-markers': records, ...extra });
/** A small table of a few columns: `cols` is `{ field: 'Title' | [title, { more }] }` */
export const miniTable = (records, cols, extra = {}) => ({ component: 'table', stackBelow: 'sm', '<-items': records,
    columns: Object.fromEntries(Object.entries(cols).map(([field, v], i) => {
        const [title, more] = Array.isArray(v) ? v : [v, {}];
        return [field, { _title: title, field, ...(i === 0 ? { minWidth: '7.5rem' } : {}), ...more }];
    })), ...extra });
/** A screen pattern's params for a title and one record path */
export const titled = (title, records, paths, description) => ({ title: str(title, ['children.heading._text'], 'The heading'),
    records: { type: 'path', default: records, paths, description } });
