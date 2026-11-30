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

/** A form's action row: a ghost Cancel and a submitting primary button */
export const ok = (title) => ({ component: 'toolbar', align: 'end',
    children: { cancel: { component: 'button', variant: 'ghost', _title: 'Cancel' },
        ok: { component: 'button', _title: title, on: { press: { command: 'submit', target: '$parent' } } } } });

/** A grid layout that collapses to one column on a phone */
export const grid = (cols = 2) => ({ type: 'grid', cols, collapseBelow: cols > 2 ? 'md' : 'sm', gap: cols > 2 ? 'lg' : 'md' });

/** A bordered, titled section */
export const section = (title, children, extra = {}) => ({ component: 'panel', bordered: true, _title: title,
    children, ...extra });

/** A description list over a record: items `{ field: 'Term' | ['Term', { format, ... }] }` */
export const terms = (record, items) => ({ component: 'descriptionList', '<-record': record,
    items: Object.fromEntries(Object.entries(items).map(([k, v]) => [k,
        typeof v === 'string' ? { _term: v, field: k } : { _term: v[0], field: k, ...v[1] }])) });

/** Select options from `{ code: 'Label' }` */
export const options = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, { _label: v }]));

/** A screen of one root panel with a title param and no slots */
export const screen = (title, children, extra = {}) => ({
    tree: { component: 'panel', _title: title, children, ...extra },
    params: { title: str(title, ['_title'], 'The heading') },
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
 * field's reference set as `options`, so a screen shows "In review" instead of `review`; a unit set (a name ending `-unit`) shows its symbols.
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
            { _label: v.symbol && /-unit$/.test(set.name) ? v.symbol : v.label }]));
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
