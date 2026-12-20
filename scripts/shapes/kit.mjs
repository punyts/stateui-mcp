// The drawing kit of the universal org (docs/design/shapes-org.md): outlines centred on their origin, painted with theme
// roles only, and the builder that turns a notation's shape definitions into composed component parts. Every shape is
// a drawGroup with a `body` group (its outline, the part `children.body.scale` resizes) and a `label` text, which stays
// unscaled. A shape's main element is `outline`: its fill and stroke are exposed.

import { DIAGRAM_SLOTS } from '@punyts/stateui-app/core';
import { SHAPE_LAYERS } from './layers.mjs';
import { MEANING, SHAPE_SLOTS } from './slots.mjs';
import { OWN_COLOURS } from './own/index.mjs';

/** Theme roles a shape paints with: never a literal colour */
export const ROLE = Object.freeze({
    surface: '{color.surface.raised}',
    sunken: '{color.surface.sunken}',
    border: '{color.border.strong}',
    ink: '{color.text.base}',
    muted: '{color.text.muted}',
    inverse: '{color.text.inverse}'
});

/** The tones a notation may mark meaning with */
export const TONES = Object.freeze(['neutral', 'accent', 'secondary', 'tertiary', 'danger', 'warning', 'success', 'info']);

/** The stroke width of an outline, in drawing units */
export const STROKE = 1.5;

/** Paint presets: an outlined surface, an ink line, solid ink, nothing, and a tone's soft fill with its base outline */
export const paint = Object.freeze({
    surface: () => ({ fill: ROLE.surface, stroke: ROLE.border, strokeWidth: STROKE }),
    sunken: () => ({ fill: ROLE.sunken, stroke: ROLE.border, strokeWidth: STROKE }),
    line: (width = STROKE) => ({ fill: 'transparent', stroke: ROLE.ink, strokeWidth: width, cap: 'round', join: 'round' }),
    solid: () => ({ fill: ROLE.ink, stroke: 'transparent', strokeWidth: 0 }),
    none: () => ({ fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
    tone: (tone) => ({ fill: `{color.${tone}.soft}`, stroke: `{color.${tone}.base}`, strokeWidth: STROKE }),
    toneSolid: (tone) => ({ fill: `{color.${tone}.base}`, stroke: `{color.${tone}.base}`, strokeWidth: STROKE }),
    slot: (slot) => ({ fill: `{diagram.${slot}.fill}`, stroke: `{diagram.${slot}.stroke}`, strokeWidth: STROKE })
});

const TONE_LEAF = new RegExp(`^\\{color\\.(${TONES.join('|')})\\.(base|soft|on)\\}$`);

/**
 * A colour of a shape's outline as its slot draws it: a surface fill becomes the slot's fill, ink and border lines and solid
 * ink become its stroke (so secondary marks read as the shape's one colour), text becomes its text. A tone's soft becomes
 * the fill, its base the stroke and its on (text on a solid tone) the text, unless the shape keeps its tones for their
 * meaning
 */
function slotColour(value, leaf, slot, keepTones, isText, layer = 1) {
    if (typeof value !== 'string') return value;
    const to = (part) => `{diagram.${slot}.${part === 'text' || layer === 1 ? part : `${part}${layer}`}}`;
    const tone = TONE_LEAF.exec(value);
    if (tone !== null) {
        if (keepTones) return value;
        if (tone[2] === 'soft') return to('fill');
        if (tone[2] === 'on') return to('text');
        return to('stroke');
    }
    switch (value) {
        case ROLE.surface:
        case ROLE.sunken:
        case ROLE.inverse:
            return to('fill');
        case ROLE.ink:
            return isText ? to('text') : to('stroke');
        case ROLE.border:
        case ROLE.muted:
        case '{color.border.base}':
            return leaf === 'fill' && isText ? to('text') : to('stroke');
        default:
            return value;
    }
}

/**
 * The parts that are the shape's body whatever their key: its connections (leads, pins, ports, lines) and the pieces of
 * its outline (a fold, a back face, a rim), so a duotone scheme colours apart only the parts that are parts
 */
const BODY_PARTS = new Set(['leads', 'lead', 'terminals', 'pins', 'port', 'ports', 'line', 'lines', 'fold', 'back', 'half', 'rim', 'rims', 'wire', 'wires']);

/** The tone layer of a part: its shape's `layers` entry (its own, else `layers.mjs`), else 1 for the outline and the body parts and 2 for the rest */
function layerOf(key, isOutline, layers) {
    const layer = layers?.[key] ?? (isOutline || BODY_PARTS.has(key) ? 1 : 2);
    if (![1, 2, 3].includes(layer)) throw new Error(`The part ${key} has no tone layer 1, 2 or 3 (${String(layer)})`);
    return layer;
}

/** The outline's nodes painted from `slot` in a tone layer: each fill and stroke through `slotColour`, children included */
function onSlot(node, slot, keepTones, layer = 1) {
    if (Array.isArray(node) || typeof node !== 'object' || node === null) return node;
    const isText = node.component === 'drawText';
    const result = {};
    for (const [key, value] of Object.entries(node)) {
        if (key === 'fill' || key === 'stroke') result[key] = slotColour(value, key, slot, keepTones, isText, layer);
        else if (key === 'children') result[key] = Object.fromEntries(Object.entries(value).map(([name, child]) => [name, onSlot(child, slot, keepTones, layer)]));
        else result[key] = value;
    }
    return result;
}

/** True for a fill that paints nothing */
const clear = (fill) => fill === undefined || fill === 'transparent' || fill === 'none';

/** The patterns a fill may carry over it (`pattern`), the closed list of the drawing model */
/** The most exposes a part tool takes */
const MAX_EXPOSES = 100;

const PATTERNS = new Set(['dots', 'stripes', 'checks', 'grid']);

/** A literal colour an own colour may be: hex, rgb() or hsl() */
const LITERAL = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))$/;

/** The painted nodes at and under a node: the node itself, or every node inside a group */
const leavesOf = (node) => (node.component === 'drawGroup' ? Object.values(node.children ?? {}).flatMap(leavesOf) : [node]);

/**
 * The node at a part path of the shape's own colours (`base.cap`: the part's key, then its children's keys), the first
 * key the part's as the definition names it, which the kit stores as `outline` when it is the outline
 */
function nodeAt(children, path, outlineKey, id) {
    const [first, ...rest] = path.split('.');
    let node = children[first === outlineKey ? 'outline' : first];
    for (const key of rest) node = node?.component === 'drawGroup' ? node.children?.[key] : undefined;
    if (node === undefined) throw new Error(`${id} gives own colours to ${path}, which is not one of its parts`);
    return node;
}

/**
 * Writes a shape's own colours (`own/<notation>.mjs`) into its nodes: `ownFill`, `ownStroke` and `ownPatternColor`,
 * which a drawing under `colors: own` draws instead of the theme's (a path to a group colours every node in it), and a fill's `pattern` with `patternColor` in the
 * node's theme line colour, so the pattern also shows under the theme
 */
function withOwnColours(children, own, outlineKey, id) {
    // A path to a group colours every node inside it; a later, deeper path overrides it for its own node
    // An own fill or stroke replaces only one the node paints, so a line stays a line; a pattern needs a painted fill
    for (const [path, colours] of Object.entries(own)) for (const node of leavesOf(nodeAt(children, path, outlineKey, id))) {
        const paints = (key) => typeof node[key] === 'string' && !clear(node[key]);
        for (const [key, value] of Object.entries(colours)) {
            if (key === 'fill' || key === 'stroke' || key === 'pattern' || key === 'patternColor') if (!paints(key === 'stroke' ? 'stroke' : 'fill')) continue;
            if (key === 'pattern') {
                if (!PATTERNS.has(value)) throw new Error(`${id} gives ${path} the pattern ${value}, which is not one of ${[...PATTERNS].join(', ')}`);
                node.pattern = value;
                node.patternColor = typeof node.stroke === 'string' && node.stroke.startsWith('{') ? node.stroke : node.fill;
                continue;
            }
            if (!['fill', 'stroke', 'patternColor'].includes(key)) throw new Error(`${id} gives ${path} an own ${key}; only fill, stroke, patternColor and pattern`);
            if (typeof value !== 'string' || !(LITERAL.test(value) || value === 'transparent')) throw new Error(`${id} gives ${path} the own ${key} ${String(value)}, which is not a literal colour`);
            node[`own${key[0].toUpperCase()}${key.slice(1)}`] = value;
        }
        if (node.ownPatternColor !== undefined && node.pattern === undefined) throw new Error(`${id} gives ${path} a pattern colour and no pattern`);
    }
}

/** The painted nodes of a shape that have no own colour for a fill or stroke they paint: `<path> fill` */
export function ownGaps(tree) {
    const gaps = [];
    const walk = (node, at) => {
        if (node.component === 'drawGroup') return Object.entries(node.children ?? {}).forEach(([key, child]) => walk(child, at === '' ? key : `${at}.${key}`));
        for (const key of ['fill', 'stroke']) {
            const value = node[key];
            const own = node[`own${key[0].toUpperCase()}${key.slice(1)}`];
            if (typeof value === 'string' && !clear(value) && own === undefined) gaps.push(`${at} ${key}`);
        }
    };
    const body = tree.children.body;
    Object.entries(body.children).filter(([key]) => key !== 'texts').forEach(([key, child]) => walk(child, key));
    return gaps;
}

/** The colour paths a part exposes: every fill and stroke of its nodes that paints something, nested groups included */
function colourPaths(node, at) {
    if (node.component === 'drawGroup') return Object.entries(node.children ?? {}).flatMap(([key, child]) => colourPaths(child, `${at}.children.${key}`));
    return ['fill', 'stroke'].filter((key) => typeof node[key] === 'string' && !clear(node[key])).map((key) => ({ key, path: `${at}.${key}` }));
}

/** The exposed own fills, strokes and pattern colours of a shape's parts: the colours it draws under `colors: own` */
function ownExposes(children) {
    const walk = (node, at) => node.component === 'drawGroup'
        ? Object.entries(node.children ?? {}).flatMap(([key, child]) => walk(child, `${at}.children.${key}`))
        : ['ownFill', 'ownStroke', 'ownPatternColor'].filter((key) => node[key] !== undefined).map((key) => ({ key, path: `${at}.${key}` }));
    const words = { ownFill: 'own fill', ownStroke: 'own line colour', ownPatternColor: 'own pattern colour' };
    return Object.entries(children).filter(([key]) => key !== 'texts').flatMap(([key, node]) =>
        walk(node, `children.body.children.${key}`).map(({ key: leaf, path }) => ({ path, description: `The ${words[leaf]} of ${key === 'outline' ? 'the outline' : `the ${key} part`}, drawn under colors: own: a literal colour` }))
    );
}

/** The exposed fills and strokes of a shape's parts, the outline's own left to its two fixed entries */
function partExposes(children) {
    return Object.entries(children).filter(([key]) => key !== 'texts').flatMap(([key, node]) => {
        const paths = colourPaths(node, `children.body.children.${key}`).filter(({ path }) => !['children.body.children.outline.fill', 'children.body.children.outline.stroke'].includes(path));
        const named = key === 'outline' ? 'the outline' : `the ${key} part`;
        return paths.map(({ key: leaf, path }) => ({
            path,
            description: leaf === 'fill' ? `A fill of ${named}: a theme colour such as {color.accent.soft}, a literal colour or a paint` : `A line colour of ${named}: a theme colour such as {color.accent.base} or a literal colour`
        }));
    });
}

/** The slot of a shape: its own, else its notation's table's, which the build refuses outside the closed list */
function slotOf(notation, name, own) {
    const table = SHAPE_SLOTS[notation.key];
    const slot = own ?? table?.shapes[name] ?? table?.default;
    if (!DIAGRAM_SLOTS.includes(slot)) throw new Error(`universal.${notation.key}.${name} names no diagram slot (${String(slot)})`);
    return slot;
}

const round = (value) => Math.round(value * 100) / 100;
const pt = ([x, y]) => [round(x), round(y)];

/** A w × h rectangle centred on `[cx, cy]`, with rounded corners of `radius` */
export function box(w, h, look = paint.surface(), { radius = 0, cx = 0, cy = 0 } = {}) {
    return { component: 'rect', x: round(cx - w / 2), y: round(cy - h / 2), width: round(w), height: round(h), ...(radius > 0 && { radius }), ...look };
}

/** An ellipse w × h centred on `[cx, cy]` */
export function oval(w, h, look = paint.surface(), { cx = 0, cy = 0 } = {}) {
    return { component: 'ellipse', cx: round(cx), cy: round(cy), rx: round(w / 2), ry: round(h / 2), ...look };
}

/** A circle of radius r centred on `[cx, cy]` */
export function dot(r, look = paint.surface(), { cx = 0, cy = 0 } = {}) {
    return { component: 'circle', cx: round(cx), cy: round(cy), r: round(r), ...look };
}

/** A closed polygon through the points */
export function poly(points, look = paint.surface()) {
    return { component: 'polygon', points: points.map(pt), ...look };
}

/** An open line through the points */
export function lines(points, look = paint.line()) {
    return { component: 'polyline', points: points.map(pt), ...look };
}

/** A straight line from a to b */
export function segment(a, b, look = paint.line()) {
    return { component: 'line', points: [pt(a), pt(b)], ...look };
}

/** Any outline from SVG path data */
export function path(d, look = paint.surface()) {
    return { component: 'path', d, ...look };
}

/** A text inside a shape (a mark such as "+" or "IN"), at `[x, y]`, never the shape's label */
export function mark(text, x = 0, y = 0, { size = 12, weight = 600, look = { fill: ROLE.ink } } = {}) {
    return { component: 'drawText', _text: text, x: round(x), y: round(y), anchor: 'middle', baseline: 'middle', font: '{font.family.sans}', fontSize: size, weight, ...look };
}

/** A regular polygon of n corners on a circle of radius r, the first corner straight up (rotated by `turn` degrees) */
export function regular(n, r, turn = 0) {
    return Array.from({ length: n }, (_, index) => {
        const angle = ((index * 360) / n - 90 + turn) * (Math.PI / 180);
        return [r * Math.cos(angle), r * Math.sin(angle)];
    });
}

/** The diamond w × h */
export const diamond = (w, h) => [[0, -h / 2], [w / 2, 0], [0, h / 2], [-w / 2, 0]];

/** A cylinder w × h standing up (a database), its top ellipse `lip` high */
export function cylinder(w, h, look = paint.surface(), lip = Math.min(16, h / 4)) {
    const x = w / 2;
    const y = h / 2;
    const r = lip / 2;
    const body = path(`M ${-x} ${round(-y + r)} A ${x} ${r} 0 0 1 ${x} ${round(-y + r)} L ${x} ${round(y - r)} A ${x} ${r} 0 0 1 ${-x} ${round(y - r)} Z`, look);
    const rim = path(`M ${-x} ${round(-y + r)} A ${x} ${r} 0 0 0 ${x} ${round(-y + r)}`, { ...look, fill: 'transparent' });
    return { body, rim };
}

/** A page w × h whose bottom edge waves (a document) */
export function documentPath(w, h) {
    const x = w / 2;
    const y = h / 2;
    const wave = h / 8;
    return `M ${-x} ${-y} L ${x} ${-y} L ${x} ${round(y - wave)} C ${round(x / 2)} ${round(y - 3 * wave)} ${round(-x / 2)} ${round(y + wave)} ${-x} ${round(y - wave)} Z`;
}

/** The four sides' midpoints of a w × h box: the anchors most shapes have */
export function sides(w, h) {
    return { n: [0, round(-h / 2)], e: [round(w / 2), 0], s: [0, round(h / 2)], w: [round(-w / 2), 0] };
}

/** Where a shape's label goes: inside, centred (a box), or below the outline (a symbol) */
export const LABEL = Object.freeze({ inside: 'inside', below: 'below', above: 'above', none: 'none' });

/** The words a text slot's `place` takes: where it sits on its box */
export const PLACES = ['center', 'top', 'bottom', 'left', 'right'];

/**
 * A named text slot of a shape: its title (what it names, such as "the top level"), the box it is placed on as two
 * corners in the outline's units, and where it sits on the box by default
 */
export function text(title, box, place = 'center') {
    return { title, box, place };
}

/** The text slots of a definition as drawText nodes in the slot's text colour, sized to their box, and their exposed paths */
function textsOf(notation, definition, slot, keepTones, keys) {
    const entries = Object.entries(definition.texts ?? {});
    if (entries.length === 0) return { node: undefined, exposes: [] };
    const id = `universal.${notation.key}.${definition.name}`;
    if (keys.includes('texts')) throw new Error(`${id} has a part named texts, which its text slots take`);
    const children = {};
    const exposes = [];
    for (const [key, { title, box, place }] of entries) {
        if (!PLACES.includes(place)) throw new Error(`${id} places its text ${key} at ${place}, which is not one of ${PLACES.join(', ')}`);
        const fine = Array.isArray(box) && box.length === 2 && box.every((corner) => Array.isArray(corner) && corner.length === 2 && corner.every(Number.isFinite));
        if (!fine) throw new Error(`${id} gives its text ${key} a box that is not two [x, y] corners`);
        const fontSize = Math.min(11, Math.max(8, Math.round(Math.abs(box[1][1] - box[0][1]) * 0.45)));
        children[key] = { component: 'drawText', _text: '', box, place, font: '{font.family.sans}', fontSize, fill: slotColour(ROLE.ink, 'fill', slot, keepTones, true) };
        const at = `children.body.children.texts.children.${key}`;
        exposes.push(
            { path: `${at}._text`, description: `The text on ${title}; empty shows none` },
            { path: `${at}.place`, description: `Where the text on ${title} sits: center, or just outside its top, bottom, left or right` }
        );
    }
    return { node: { component: 'drawGroup', children }, exposes };
}

/**
 * A shape definition as a composed component part. `parts` is the outline's nodes by key; the first is the outline
 * unless one is named `outline`. `size` is [w, h] of the unscaled outline, which gives the default anchors (the sides'
 * midpoints, the `anchors` of the body group, where connectors attach) and where a label below goes. The outline and the
 * label are painted from the shape's diagram slot (`slots.mjs`), so a theme's `diagram` scheme colours it. Each part is in
 * a tone layer (`layerOf`; `layers` gives a part its own): 1 the body, 2 and 3 the parts a duotone or tritone scheme
 * colours apart. `texts` (from `text`) are named text slots on its parts, placed on a box at its centre or beside an
 * edge; they sit in the body, so they move and scale with it
 */
export function shapePart(notation, definition) {
    const { name, title, summary, purpose, size, parts, anchors, label = LABEL.inside, text, purposes = [], labelAt, labelRotate = 0, labelFill = ROLE.ink } = definition;
    const layers = definition.layers ?? SHAPE_LAYERS[notation.key]?.[name];
    const [w, h] = size;
    const slot = slotOf(notation, name, definition.slot);
    const meaning = MEANING[notation.key] ?? [];
    const keepTones = meaning.includes('*') || meaning.includes(name);
    const keys = Object.keys(parts);
    const outlineKey = keys.includes('outline') ? 'outline' : keys[0];
    for (const key of Object.keys(layers ?? {})) if (!keys.includes(key)) throw new Error(`universal.${notation.key}.${name} gives a tone layer to ${key}, which is not one of its parts`);
    const children = Object.fromEntries(keys.map((key) => [key === outlineKey ? 'outline' : key, onSlot(parts[key], slot, keepTones, layerOf(key, key === outlineKey, layers))]));
    // A solid outline with its label inside takes the slot's fill, so the label in the slot's text stays readable
    if (label === LABEL.inside && children.outline.fill === `{diagram.${slot}.stroke}`) children.outline = { ...children.outline, fill: `{diagram.${slot}.fill}` };
    const own = OWN_COLOURS[notation.key];
    if (own !== undefined) {
        if (own[name] !== undefined) withOwnColours(children, own[name], outlineKey, `universal.${notation.key}.${name}`);
    }
    const colours = partExposes(children);
    const texts = textsOf(notation, definition, slot, keepTones, keys);
    if (texts.node !== undefined) children.texts = texts.node;
    const labelText = text ?? (label === LABEL.none ? '' : title);
    const [labelX, labelY] = labelAt ?? [0, label === LABEL.below ? round(h / 2 + 12) : label === LABEL.above ? round(-h / 2 - 12) : 0];
    const fontSize = label === LABEL.inside ? Math.min(13, Math.max(9, Math.round(h / 5))) : 11;
    const tree = {
        component: 'drawGroup',
        x: 0,
        y: 0,
        children: {
            // The renderer lays the theme's depth over every filled area; its default gloss and shade draw the shape flat
            // Clip art's own colours draw unless the drawing, or the shape's `colors`, says theme
            body: { component: 'drawGroup', scale: 1, shading: 'depth', anchors: anchors ?? sides(w, h), children },
            label: { component: 'drawText', _text: labelText, x: labelX, y: labelY, ...(labelRotate !== 0 && { rotate: labelRotate }), anchor: 'middle', baseline: 'middle', font: '{font.family.sans}', fontSize, fill: slotColour(labelFill, 'fill', slot, keepTones, true) }
        }
    };
    const exposes = [
        { path: 'x', description: 'Where the shape\'s centre is across, in the drawing\'s units' },
        { path: 'y', description: 'Where the shape\'s centre is down, in the drawing\'s units' },
        { path: 'rotate', description: 'The turn in degrees, clockwise, about the centre' },
        { path: 'children.body.scale', description: `The outline's size, 1 for ${w} × ${h}; [sx, sy] stretches it, the label stays as it is` },
        { path: 'children.label._text', description: 'The text the shape shows; empty shows none' },
        { path: 'children.label.x', description: 'Where the label sits across from the centre; times sx when the outline is stretched' },
        { path: 'children.label.y', description: 'Where the label sits down from the centre; times sy when the outline is stretched' },
        { path: 'children.body.children.outline.fill', description: 'The outline\'s fill: a theme colour such as {color.accent.soft}' },
        { path: 'children.body.children.outline.stroke', description: 'The outline\'s line colour: a theme colour such as {color.accent.base}' },
        ...colours,
        ...(own === undefined ? [] : [
            { path: 'colors', description: 'theme draws the picture in the theme\'s diagram colours; own in its own colours; unset follows the drawing, whose default is own' },
            ...ownExposes(children)
        ]),
        { path: 'children.body.shading', description: 'depth (the default) lays the theme\'s diagram depth light and shadow over the shape; none draws it flat whatever the theme' },
        { path: 'children.body.effect', description: 'An effect round the whole shape: none, shadow, lift or glow' },
        { path: 'children.body.effectColor', description: 'The colour of the effect; unset takes the theme\'s diagram.depth.shadow or diagram.depth.glow' },
        ...texts.exposes
    ];
    // A part tool takes at most 100 exposes: past that, a group's own colours are exposed only for its direct parts
    if (exposes.length > MAX_EXPOSES) {
        const nested = (entry) => /\.children\.[^.]+\.children\./.test(entry.path) && /\.own[A-Z]\w*$/.test(entry.path);
        exposes.splice(0, exposes.length, ...exposes.filter((entry) => !nested(entry)));
        if (exposes.length > MAX_EXPOSES) throw new Error(`universal.${notation.key}.${name} exposes ${exposes.length} paths, more than ${MAX_EXPOSES}`);
    }
    const phrases = [purpose, ...purposes, ...notation.purposes].slice(0, 8);
    return {
        name: `universal.${notation.key}.${name}`,
        title,
        tree,
        exposes,
        summary: `${notation.short} ${title.toLowerCase()}: ${summary}`.slice(0, 120),
        category: 'graphics',
        purposes: phrases
    };
}

/**
 * A notation: its key (the name's middle), the words a summary starts with, its title, the industries and work types it
 * serves (the design's catalog), two search phrases every shape of it carries, and its shapes
 */
export function notation({ key, short, title, industries, workTypes, uses, shapes }) {
    const self = { key, short, title, industries, workTypes, purposes: uses };
    return { ...self, parts: shapes.map((definition) => shapePart(self, definition)) };
}

/** One shape: its name, title, search purpose, unscaled size and outline nodes; `more` holds label, text, anchors, summary */
export function shape(name, title, purpose, size, parts, more = {}) {
    return { name, title, purpose, summary: more.summary ?? purpose.charAt(0).toLowerCase() + purpose.slice(1), size, parts, ...more };
}

/** A symbol: a small outline with its label below */
export function symbol(name, title, purpose, size, parts, more = {}) {
    return shape(name, title, purpose, size, parts, { label: LABEL.below, ...more });
}

/** A group of nodes moved by `[x, y]` and turned by `rotate` degrees */
export function group(x, y, children, rotate = 0) {
    // A drawing turns a group about the centre of its own bounds unless it names an origin; a shape's groups turn about
    // their own point, as they are drawn
    return { component: 'drawGroup', x: round(x), y: round(y), ...(rotate !== 0 && { rotate, origin: [0, 0] }), children };
}
