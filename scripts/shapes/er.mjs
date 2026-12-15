// Entity relationship shapes: Chen's entities, attributes and relationships, and crow's-foot tables.
import { box, diamond, dot, notation, oval, paint, path, poly, segment, shape, symbol } from './kit.mjs';

/** A table with a header and `rows` field lines */
function table(name, words, purpose, look, rows = 4) {
    const h = 28 + rows * 22;
    const parts = { outline: box(180, h, look, { radius: 4 }), header: segment([-90, -h / 2 + 28], [90, -h / 2 + 28], paint.line()) };
    for (let row = 1; row < rows; row += 1) parts[`row${String.fromCharCode(96 + row)}`] = segment([-90, -h / 2 + 28 + row * 22], [90, -h / 2 + 28 + row * 22], { ...paint.line(0.75), stroke: '{color.border.base}' });
    return shape(name, words, purpose, [180, h], parts, { labelAt: [0, -h / 2 + 14] });
}

/** A crow's-foot line end, the entity at its right: `near` is the mark at the entity (one bar or a foot), `far` the one before it (a bar or a ring) */
function crowEnd(name, words, purpose, near, far) {
    const parts = { outline: segment([-30, 0], [30, 0], paint.line()) };
    parts.near = near === 'one' ? segment([20, -9], [20, 9], paint.line()) : path('M 30 -10 L 16 0 L 30 10', paint.line());
    parts.far = far === 'one' ? segment([8, -9], [8, 9], paint.line()) : dot(5, paint.surface(), { cx: 5 });
    return symbol(name, words, purpose, [60, 20], parts, { label: 'none', slot: 'line', layers: { near: 1, far: 1 }, anchors: { w: [-30, 0], e: [30, 0] } });
}

export default notation({
    key: 'er',
    short: 'ER',
    title: 'Entity relationship',
    industries: ['software', 'research'],
    workTypes: ['data modelling'],
    uses: ['draw an entity relationship diagram', 'model the tables and keys of a database'],
    shapes: [
        shape('entity', 'Entity', 'Show a thing a database keeps records of', [120, 56], { outline: box(120, 56) }),
        shape('weakEntity', 'Weak entity', 'Show an entity that depends on another', [120, 56], { outline: box(120, 56), inner: box(110, 46, { ...paint.surface(), fill: 'transparent' }) }),
        shape('associativeEntity', 'Associative entity', 'Show an entity that links two others', [130, 64], { outline: box(130, 64), inner: poly(diamond(120, 56), { ...paint.surface(), fill: 'transparent' }) }),
        shape('attribute', 'Attribute', 'Show a property of an entity in Chen notation', [110, 46], { outline: oval(110, 46) }),
        shape('keyAttribute', 'Key', 'Show the attribute that identifies an entity', [110, 46], { outline: oval(110, 46), underline: segment([-24, 10], [24, 10], paint.line(1.2)) }),
        shape('multivaluedAttribute', 'Multivalued', 'Show an attribute that holds several values', [110, 46], { outline: oval(110, 46), inner: oval(100, 36, { ...paint.surface(), fill: 'transparent' }) }),
        shape('derivedAttribute', 'Derived', 'Show an attribute computed from others', [110, 46], { outline: oval(110, 46, { ...paint.surface(), dash: [5, 4] }) }),
        shape('relationship', 'Relationship', 'Show how two entities relate in Chen notation', [130, 70], { outline: poly(diamond(130, 70)) }),
        shape('identifyingRelationship', 'Identifying', 'Show the relationship that names a weak entity', [130, 70], { outline: poly(diamond(130, 70)), inner: poly(diamond(112, 58), { ...paint.surface(), fill: 'transparent' }) }),
        table('table', 'Table', 'Show a table with its columns in crow\'s foot', paint.surface()),
        table('view', 'View', 'Show a database view over other tables', { ...paint.surface(), dash: [6, 4] }),
        shape('primaryKey', 'PK', 'Mark a primary key column in a table', [28, 18], { outline: box(28, 18, paint.tone('warning'), { radius: 4 }) }, { summary: 'a small tag for a primary key column' }),
        shape('foreignKey', 'FK', 'Mark a foreign key column in a table', [28, 18], { outline: box(28, 18, paint.tone('info'), { radius: 4 }) }, { summary: 'a small tag for a foreign key column' }),
        shape('cardinality', '1..*', 'Label how many records take part in a relation', [40, 20], { outline: box(40, 20, { ...paint.surface(), stroke: 'transparent' }) }, { summary: 'a cardinality label beside a relationship line' }),
        shape('partialKey', 'Partial key', 'Show the attribute that names a weak entity within its owner', [110, 46], { outline: oval(110, 46), underline: segment([-24, 10], [24, 10], { ...paint.line(1.2), dash: [4, 3] }) }, { summary: 'an attribute underlined with dashes' }),
        shape('compositeAttribute', 'Composite', 'Show an attribute made of smaller attributes', [110, 46], {
            outline: oval(110, 46),
            parts: path('M -30 23 L -44 40 M 30 23 L 44 40', paint.line())
        }, { summary: 'an attribute with lines to the attributes it is made of', anchors: { n: [0, -23], sw: [-44, 40], se: [44, 40] } }),
        crowEnd('exactlyOne', 'One and only one', 'End a relationship line at exactly one record', 'one', 'one'),
        crowEnd('zeroOrOne', 'Zero or one', 'End a relationship line at no record or one', 'one', 'zero'),
        crowEnd('oneOrMany', 'One or many', 'End a relationship line at one or more records', 'many', 'one'),
        crowEnd('zeroOrMany', 'Zero or many', 'End a relationship line at any number of records', 'many', 'zero'),
        shape('specialization', 'Is a', 'Show that entities are kinds of a more general one', [60, 46], { outline: poly([[0, -23], [30, 23], [-30, 23]]) }, { labelAt: [0, 8], text: 'ISA', slot: 'decision', summary: 'an ISA triangle under a supertype' }),
        shape('subtype', 'd', 'Show a subtype split of an entity', [30, 30], { outline: poly([[0, -15], [15, 0], [0, 15], [-15, 0]]) }, { summary: 'a disjoint or overlapping subtype marker' })
    ]
});
