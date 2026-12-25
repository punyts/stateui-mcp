// Helpers for the library's bundle definitions. A part's name is its address without `library.<kind>.`:
// `<scope>.<subject>.<name>`, camelCase segments (statenet-library.md, "Part names").

/** camelCase for a segment written with dashes (`time-zone` is `timeZone`) */
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
/** A library part's name, `<scope>.<subject>.<name>`, its segments camelCase */
export const partName = (scope, subject, name) => `${scope}.${camel(subject)}.${camel(name)}`;
/** library.<kind>.<scope>.<subject>.<name> for a library part name */
export const addressOf = (kind, name) => `library.${kind}.${name}`;

export const ALL_FORMS = ['soleProprietor', 'smallBusiness', 'enterprise', 'nonProfit', 'household', 'government',
    'researchGroup'];
export const fitsAll = { form: ALL_FORMS, field: ['any'], jurisdiction: ['any'] };

/** Field declarations */
export const F = {
    str: (label, o = {}) => ({ type: 'string', label, ...o }),
    int: (label, o = {}) => ({ type: 'integer', label, ...o }),
    num: (label, o = {}) => ({ type: 'number', label, ...o }),
    bool: (label, o = {}) => ({ type: 'boolean', label, ...o }),
    date: (label, o = {}) => ({ type: 'date', label, ...o }),
    dt: (label, o = {}) => ({ type: 'dateTime', label, ...o }),
    url: (label, o = {}) => ({ type: 'url', label, ...o }),
    obj: (label, o = {}) => ({ type: 'object', label, ...o }),
    arr: (label, o = {}) => ({ type: 'array', label, ...o }),
    any: (label, o = {}) => ({ type: 'any', label, ...o }),
    ref: (model, label, o = {}) => ({ type: 'reference', model, label, ...o }),
    code: (reference, label, o = {}) => ({ type: 'code', reference, label, ...o }),
    qty: (units, label, o = {}) => ({ type: 'quantity', units, label, ...o })
};

/** The stream record of media: what describes the stream, never its bytes */
export const streamField = (label = 'Stream') => F.obj(label, {
    description: 'The stream record { type, size, duration, source }: source is a content hash or a live stream, never the bytes',
    validators: { fields: { type: { type: 'string' }, size: { type: 'number' }, duration: { type: 'number' },
        source: { type: 'string' } } }
});

/** Dated range fields many models share */
export const dated = () => ({ fromDate: F.date('From', { required: true }), thruDate: F.date('Thru') });

/** values({ code: 'Label' | { label, ... } }) */
export const values = (obj) =>
    Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? { label: v } : v]));

/** A guard that refuses a status change not in the allowed `from>to` pairs: the status machine of a record */
export function statusFlow(binding, pairs, field = 'status') {
    return {
        when: { path: `$.data.${binding}.{id}.${field}`,
            if: `$previous !== undefined && ($previous + '>' + $trigger) !isin [${pairs.map((p) => `'${p}'`).join(', ')}]` },
        do: [{ command: 'reject', reason: `${binding}.${field}: not a transition of its machine` }]
    };
}
/** Pairs from a chain a>b>c plus ends: chain(['a','b','c'], { b: ['x'] }) */
export function transitions(chain, extra = {}) {
    const pairs = [];
    for (let i = 0; i + 1 < chain.length; i++) pairs.push(`${chain[i]}>${chain[i + 1]}`);
    for (const [from, tos] of Object.entries(extra)) for (const to of tos) pairs.push(`${from}>${to}`);
    return pairs;
}
/** Two guards that keep thruDate on or after fromDate */
export function datesOrdered(binding, from = 'fromDate', thru = 'thruDate') {
    return {
        [`${binding}ThruAfterFrom`]: { when: { path: `$.data.${binding}.{id}.${thru}`,
            if: `$trigger && $.data.${binding}.{id}.${from} && $trigger < $.data.${binding}.{id}.${from}` },
            do: [{ command: 'reject', reason: `${binding}: ${thru} before ${from}` }] },
        [`${binding}FromBeforeThru`]: { when: { path: `$.data.${binding}.{id}.${from}`,
            if: `$trigger && $.data.${binding}.{id}.${thru} && $trigger > $.data.${binding}.{id}.${thru}` },
            do: [{ command: 'reject', reason: `${binding}: ${from} after ${thru}` }] }
    };
}

// Screen pattern builders. Every pattern's root is a padded panel with a title; its sections are spaced by the
// panel's layout gap, and nothing sets its own padding (the spacing guide).
export const path = (def, paths, description) => ({ type: 'path', default: def, paths, description });
export const str = (def, paths, description) => ({ type: 'string', default: def, paths, description });

export function columns(spec) {
    return Object.fromEntries(Object.entries(spec).map(([key, v]) => {
        const [title, field, extra] = Array.isArray(v) ? v : [v, key];
        return [key, { _title: title, field: field ?? key, sortable: true, ...(extra ?? {}) }];
    }));
}

/**
 * A titled list screen: a search box and an add button over a table. The controls sit in a wrapping toolbar above the
 * table, not in the panel's header actions, which overlap the title at phone width. With `phone`, columns from that
 * index on are hidden below `sm` and the first gets a minimum width, so a phone shows the first columns whole instead
 * of every column cut to two letters
 */
export function tableScreen({ id, title, records, cols, add = 'Add', description, filter = true, phone, extra = {} }) {
    const spec = phone === undefined ? cols : Object.fromEntries(Object.entries(cols).map(([key, v], i) => {
        const [colTitle, field, more] = Array.isArray(v) ? v : [v, key];
        const fit = i === 0 ? { minWidth: '8.75rem' } : i >= phone ? { hideBelow: 'sm' } : {};
        return [key, [colTitle, field ?? key, { ...fit, ...(more ?? {}) }]];
    }));
    const tools = {
        ...(filter ? { search: { component: 'searchBox', '@id': `${id}Search`, _label: 'Search',
            _placeholder: 'Search' } } : {}),
        ...(add ? { add: { component: 'button', icon: 'plus', _title: add } } : {})
    };
    return {
        tree: {
            component: 'panel', 
            children: { heading: { component: 'text', textRole: 'heading', _text: title }, ...(description ? { description: { component: 'text', textRole: 'caption', muted: true, _text: description } } : {}),
                ...(Object.keys(tools).length ? { tools: { component: 'toolbar', justify: 'end', overflow: 'wrap',
                    children: tools } } : {}),
                table: { component: 'table', stackBelow: 'sm', '<-items': records, columns: columns(spec),
                    ...(filter ? { '<-filter': `#${id}Search.value` } : {}), _empty: 'Nothing here yet', ...extra }
            }
        },
        params: {
            title: str(title, ['children.heading._text'], 'The heading of the screen'),
            records: path(records, ['children.table.<-items'], 'The records the table lists')
        },
        slots: Object.keys(tools).length ? { actions: { path: 'children.tools.children',
            description: 'Controls above the table, such as filters or more buttons' } } : {}
    };
}
/**
 * A key the logic keeps on each record so a guard can count it: expressions have no filtered count over several fields,
 * only count(map, field, value). `keyRules('roles', 'openSlot', expr, ['player', 'roleType', 'thruDate'])` sets the key
 * whenever one of the fields changes, and the guard refuses a second record with the same non-empty key
 */
export function keyRules(binding, field, expr, paths, reason, extraIf = '') {
    const units = {};
    for (const p of paths) {
        units[`rules.${field}On${p[0].toUpperCase()}${p.slice(1)}`] = {
            when: { path: `$.data.${binding}.{id}.${p}` },
            do: [{ command: 'set', target: `$.data.${binding}.{id}.${field}`, value: `{{ ${expr} }}` }]
        };
    }
    units[`rules.${field}Unique`] = { when: { path: `$.data.${binding}.{id}.${field}`,
        if: `${extraIf}$trigger && count($.data.${binding}, '${field}', $trigger) > 1` },
        do: [{ command: 'reject', reason }] };
    return units;
}
