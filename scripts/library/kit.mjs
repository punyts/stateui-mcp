// Helpers the business, science and personal bundles share (statenet-library.md), over lib.mjs. `scopeKit(scope)`
// gives a scope's part names and bundle constructor; the node builders keep a pattern's whitespace even: every
// section is a bordered panel spaced by its parent's layout gap, and nothing sets its own padding or margin.
import { partName, fitsAll, ALL_FORMS, str } from './lib.mjs';

export { F, values, dated, fitsAll, ALL_FORMS, partName, statusFlow, transitions, datesOrdered, path, str, columns,
    streamField, keyRules, tableScreen } from './lib.mjs';

/** A universal or common part name */
export const u = (subject, name) => partName('universal', subject, name);
export const c = (subject, name) => partName('common', subject, name);
/** The common models most bundles build on */
export const PARTY = c('party', 'party');
export const PLACE = c('place', 'place');
export const CURRENCY = u('quantity', 'currency');

/** `fits` naming some forms (a variant), with any field and jurisdiction unless given */
export const fitsOf = (form, jurisdiction = ['any'], field = ['any']) => ({ form, field, jurisdiction });

/** A scope's part namer and bundle constructor */
export function scopeKit(scope) {
    const n = (subject, name) => partName(scope, subject, name);
    const bundle = (subject, def) => ({ scope, subject, key: `${scope}.${subject}`, fits: fitsAll,
        preview: n(subject, 'preview'), ...def });
    return { n, bundle };
}

/** Logic unit keys under `rules.` */
export const rules = (units) => Object.fromEntries(Object.entries(units).map(([k, v]) => [`rules.${k}`, v]));

/**
 * Rules that keep `parents.<key>.<total>` over the `lines` whose `ref` names that parent and that hold every field of
 * `match` (literal values): the sum of their `amount` field (`sumWhere`), or their count (`countWhere`) without one.
 * Kept when a line's amount, a field of `fields` or its parent changes, and when a line is removed; a line moved to
 * another parent updates both. A parent that does not exist is never written, so no record is made of a total alone
 */
export function rollupInto(parents, total, lines, ref, { amount, match = {}, fields = [] } = {}) {
    const name = `${total}Of${parents[0].toUpperCase()}${parents.slice(1)}`;
    const where = (key) => `{ ${[`${ref}: ${key}`, ...Object.entries(match).map(([f, v]) => `${f}: '${v}'`)].join(', ')} }`;
    const value = (key) => amount === undefined ? `{{ countWhere($.data.${lines}, ${where(key)}) }}`
        : `{{ sumWhere($.data.${lines}, '${amount}', ${where(key)}) }}`;
    const exists = (key) => `!!at($.data.${parents}, ${key})`;
    const set = (key) => [{ command: 'set', target: `$.data.${parents}.{{ ${key} }}.${total}`, value: value(key) }];
    const line = `$.data.${lines}.{id}`;
    const onField = (field) => [`${name}On${field[0].toUpperCase()}${field.slice(1)}`,
        { when: { path: `${line}.${field}`, if: `!!${line}.${ref} && ${exists(`${line}.${ref}`)}` },
            do: set(`${line}.${ref}`) }];
    return {
        ...Object.fromEntries([...(amount === undefined ? [] : [amount]), ...fields].map(onField)),
        [`${name}OnJoin`]: { when: { path: `${line}.${ref}`, if: `!!$trigger && ${exists('$trigger')}` },
            do: set('$trigger') },
        [`${name}OnLeave`]: { when: { path: `${line}.${ref}`,
            if: `!!$previous && $previous !== $trigger && ${exists('$previous')}` }, do: set('$previous') },
        [`${name}OnRemove`]: { when: { path: line,
            if: `!$trigger && !!$previous && !!$previous.${ref} && ${exists(`$previous.${ref}`)}` },
            do: set(`$previous.${ref}`) }
    };
}

/** `rollupInto` as a sum: `parents.<key>.<total>` is the sum of `amount` over the lines whose `ref` is that key */
export const sumInto = (parents, total, lines, amount, ref) => rollupInto(parents, total, lines, ref, { amount });

/** `rollupInto` as a count: `parents.<key>.<count>` is how many lines name that key in `ref` */
export const countInto = (parents, count, lines, ref) => rollupInto(parents, count, lines, ref);

/** A form's action row: a ghost Cancel and a submitting primary button */
export const ok = (title) => ({ component: 'toolbar', justify: 'end',
    children: { cancel: { component: 'button', variant: 'ghost', _title: 'Cancel' },
        ok: { component: 'button', _title: title, on: { press: { command: 'submit', target: '$parent' } } } } });

/** A grid layout that collapses to one column on a phone */
export const grid = (cols = 2) => ({ type: 'grid', cols, collapseBelow: cols > 2 ? 'md' : 'sm', gap: cols > 2 ? 'lg' : 'md' });

/** A panel's heading: a text of the heading role, the first child of a titled panel */
export const heading = (title) => ({ component: 'text', textRole: 'heading', _text: title });

/**
 * A titled panel's layout and children: the heading first, then the children; with a layout other than a column the
 * children sit in a `body` panel under the heading, which keeps that layout
 */
export const titled = (title, children, layout) => (layout !== undefined && layout.type !== 'column'
    ? { layout: { type: 'column', gap: 'md' }, children: { heading: heading(title), body: { component: 'panel', padding: 'none', layout, children } } }
    : { ...(layout === undefined ? {} : { layout }), children: { heading: heading(title), ...children } });

/** A bordered, titled section */
export const section = (title, children, { layout, ...extra } = {}) => ({ component: 'panel', variant: 'outline', ...extra,
    ...titled(title, children, layout) });

/** A description list over a record: items `{ field: 'Term' | ['Term', { format, ... }] }` */
export const terms = (record, items) => ({ component: 'descriptionList', '<-record': record,
    items: Object.fromEntries(Object.entries(items).map(([k, v]) => [k,
        typeof v === 'string' ? { _term: v, field: k } : { _term: v[0], field: k, ...v[1] }])) });

/** Select options from `{ code: 'Label' }` */
export const options = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, { _label: v }]));

/** A screen of one root panel with a title param and no slots */
export const screen = (title, children, extra = {}) => ({
    tree: { component: 'panel', ...(({ layout, ...rest }) => ({ ...rest, ...titled(title, children, layout) }))(extra) },
    params: { title: str(title, ['children.heading._text'], 'The heading') },
    slots: {}
});

/** The fields of a model with its subtypes' and those of the models it extends, by name */
function fieldsOf(model, models, seen = new Set()) {
    if (model === undefined || seen.has(model.name)) return {};
    seen.add(model.name);
    const base = model.extends ? fieldsOf(models.get(model.extends), models, seen) : {};
    const sub = Object.values(model.subtypes ?? {}).map((s) => s.fields ?? {});
    return Object.assign({}, base, ...sub, model.fields ?? {});
}

/**
 * Gives every table column and description-list term over a code field of its record's model the labels of the
 * field's reference set as `options`, so a screen shows "In review" instead of `review`; a unit set (a name ending `Unit`) shows its symbols.
 * The model of a table comes from the bundle dataset bound at the path of its `<-items` (`$.data.<binding>`). A column
 * or term that has options already keeps them. `all` holds every bundle, for the models and reference sets
 */
export function labelCodes(bundles, all) {
    const models = new Map(all.flatMap((b) => b.models ?? []).map((m) => [m.name, m]));
    const sets = new Map(all.flatMap((b) => b.references ?? []).map((r) => [r.name, r]));
    const labelsOf = (field) => {
        const set = field?.type === 'code' ? sets.get(field.reference) : undefined;
        if (set === undefined) return undefined;
        return Object.fromEntries(Object.entries(set.values).map(([k, v]) => [k,
            { _label: v.symbol && /Unit$/.test(set.name) ? v.symbol : v.label }]));
    };
    for (const bundle of bundles) {
        const bound = new Map((bundle.data ?? []).map((d) => [d.binding, models.get(d.model)]));
        for (const logic of bundle.logic ?? []) {
            for (const [binding, need] of Object.entries(logic.needs ?? {})) {
                if (!bound.has(binding) && models.has(need.model)) bound.set(binding, models.get(need.model));
            }
        }
        const modelAt = (p) => {
            const m = typeof p === 'string' ? /^\$\.data\.([A-Za-z0-9_]+)/.exec(p) : null;
            return m ? fieldsOf(bound.get(m[1]), models) : undefined;
        };
        const visit = (node) => {
            if (node === null || typeof node !== 'object') return;
            if (Array.isArray(node)) { node.forEach(visit); return; }
            const isTable = node.component === 'table' && node.columns;
            const isTerms = node.component === 'descriptionList' && node.items;
            if (isTable || isTerms) {
                const fields = modelAt(isTable ? node['<-items'] : node['<-record']);
                for (const item of Object.values(isTable ? node.columns : node.items)) {
                    if (fields === undefined || item.options !== undefined) continue;
                    const labels = labelsOf(fields[item.field]);
                    if (labels) item.options = labels;
                }
            }
            for (const value of Object.values(node)) visit(value);
        };
        for (const pattern of bundle.patterns ?? []) visit(pattern.tree);
        for (const component of bundle.components ?? []) visit(component.tree ?? component.root ?? component);
    }
    return bundles;
}

/**
 * A logic expression for the day number of a `YYYY-MM-DD` date (days since 1970-01-01, the civil calendar), so a rule
 * can count days between dates: logic has no date arithmetic. `date` is an expression giving the date text; a
 * dateTime's first ten characters are its date
 */
export function daysOf(date) {
    const Y = `number(slice(${date}, 0, 4))`;
    const M = `number(slice(${date}, 5, 7))`;
    const D = `number(slice(${date}, 8, 10))`;
    const y = `(${Y} - (${M} <= 2 ? 1 : 0))`;
    const era = `floor(${y} / 400)`;
    const yoe = `(${y} - ${era} * 400)`;
    const doy = `(floor((153 * ((${M} + 9) % 12) + 2) / 5) + ${D} - 1)`;
    return `(${era} * 146097 + ${yoe} * 365 + floor(${yoe} / 4) - floor(${yoe} / 100) + ${doy} - 719468)`;
}
