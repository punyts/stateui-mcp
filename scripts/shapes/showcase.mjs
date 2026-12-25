// The shapes showcase (docs/design/library-seeds.md, docs/design/shape-showcase-board.md): one app of the universal org whose
// home screen is a board, a viewport that pans and zooms over one drawing of every shape, a frame per notation grouped in
// columns by field; a press on a shape says what it is in the details card. A second screen shows the drawing's own
// controls (connectors, arrangement, snapping). Every shape the app draws is a composed component the app document
// holds, so the board needs the document's node limit (10000). buildShapeSeed.mjs makes it through the tools after the
// shapes are released.
import catalog from '@punyts/stateui-components/catalog.json' with { type: 'json' };
import { HANDMADE_FACETS } from '../themes/facets.mjs';

/** The marks a connector's ends can have, but none, from the connector's own vocabulary */
const LINE_ENDS = catalog.components.find((entry) => entry.name === 'connector').shape.properties.end.values.filter((end) => end !== 'none');

/** The name of the showcase app; statenet's shape starters take apps whose names start with `shape-showcase-` */
export const SHOWCASE_APP = 'shape-showcase-board';

/** The board's columns: each a field's title and the notations stacked under it, in order */
export const FIELDS = [
    { title: 'Software and process', notations: ['flowchart', 'bpmn', 'uml', 'c4', 'er', 'dataflow', 'statechart'] },
    { title: 'Electrical and electronic', notations: ['electrical', 'electronics', 'logic', 'network'] },
    { title: 'Mechanical, plant and geometry', notations: ['mechanical', 'fluidpower', 'pid', 'geometry'] },
    { title: 'Places, people and planning', notations: ['floorplan', 'seating', 'org', 'genogram', 'lean', 'thinking', 'safety'] },
    { title: 'Clip art', notations: ['objects', 'nature', 'transport', 'buildings', 'food', 'games'] },
    { title: 'Infographics and subjects', notations: ['infographic', 'pictogram', 'decorative', 'science', 'medical', 'devices', 'energy'] },
    { title: 'Layouts, people and work', notations: ['layouts', 'people', 'business', 'office', 'education'] },
    { title: 'Maps, animals, tools and pastimes', notations: ['maps', 'animals', 'construction', 'sports', 'music'] }
];

/**
 * The themes every showcase app lists (docs/design/shape-colour-slots.md): the default palette with each of the theme
 * org's diagram schemes, mono first, so the picker in each screen's header draws every notation in each scheme
 */
export const SCHEMES = ['mono', 'outline', 'duotone', 'tritone', 'spectrum', 'vivid'];

/** The header's effect picker, whose value every shape on the board links as its effect */
const EFFECT_PICKER = 'effects';

/** The header's colours picker: own colours or the theme's, which every clip art shape on the board links */
const COLOURS_PICKER = 'colours';

/** True for a shape with colours of its own (clip art), which takes `colors` */
const hasOwn = (part) => part.exposes.some((entry) => entry.path === 'colors');

/** The showcase's themes, each { name, title, diagram }: the diagram tokens of the scheme over the default palette */
export function schemeThemes() {
    return SCHEMES.map((scheme) => {
        const facet = HANDMADE_FACETS.find((candidate) => candidate.name === `universal.diagram.${scheme}`);
        if (facet === undefined) throw new Error(`The theme org has no diagram scheme ${scheme}`);
        return { name: `shape-showcase-${scheme}`, title: facet.summary.split(':')[0], diagram: facet.tokens.diagram };
    });
}

/** The text of a drawing's captions */
const CAPTION = { font: '{font.family.sans}', fontSize: 12, fill: '{color.text.muted}', anchor: 'middle', baseline: 'middle' };

/** A key of a drawing's children that is not integer-like: aa, ab, ... */
const keyAt = (index) => `${String.fromCharCode(97 + Math.floor(index / 26))}${String.fromCharCode(97 + (index % 26))}`;

/** The width the build's screenshots of a showcase screen are taken at */
export const SHOT_WIDTH = 1280;

/** The size of a shape's outline: the size it was drawn at (its scale's description) and its anchors, whichever reach further */
export function sizeOf(part) {
    const drawn = /([0-9.]+) × ([0-9.]+)/.exec(part.exposes.find((entry) => entry.path === 'children.body.scale').description);
    const points = Object.values(part.tree.children.body.anchors);
    const span = (axis, own) => Math.max(own, 2 * Math.max(...points.map((point) => Math.abs(point[axis]))));
    return [span(0, Number(drawn[1])), span(1, Number(drawn[2]))];
}

/** A shape's text slots: each one's key, what it names and where it sits by default */
function textSlotsOf(part) {
    const texts = part.tree.children.body.children.texts?.children ?? {};
    return Object.entries(texts).map(([key, node]) => {
        const about = part.exposes.find((entry) => entry.path === `children.body.children.texts.children.${key}._text`).description;
        return { key, title: /^The text on (.+); empty/.exec(about)[1], place: node.place };
    });
}

/** The details card's lines on a shape's text slots; none when it has none */
function textLinesOf(part) {
    const slots = textSlotsOf(part);
    if (slots.length === 0) return [];
    const named = slots.map((slot) => `\`${slot.key}\` on ${slot.title}`).join(', ');
    return ['', `Text slots: ${named}. \`children.body.children.texts.children.<key>._text\` sets one's text and \`place\` where it sits: \`center\`, or beside its part at \`top\`, \`bottom\`, \`left\` or \`right\`.`];
}

/** What the details card says of a shape: its summary, colour slot, size and anchors, and its text slots */
function aboutOf(part) {
    const [w, h] = sizeOf(part);
    const slot = /^\{diagram\.([a-z]+)\.text\}$/.exec(part.tree.children.label.fill)?.[1] ?? 'none';
    const anchors = Object.keys(part.tree.children.body.anchors);
    return [
        `${part.summary.charAt(part.summary.indexOf(':') + 2).toUpperCase()}${part.summary.slice(part.summary.indexOf(':') + 3)}.`,
        '',
        `Colour slot **${slot}**, drawn ${w} × ${h} units, anchors ${anchors.map((anchor) => `\`${anchor}\``).join(', ')}. A drawing places it by its name at an \`x\` and \`y\`; \`children.body.scale\` resizes it and \`children.label._text\` sets its text.`,
        ...textLinesOf(part)
    ].join('\n');
}

/** A cell of a notation's frame, in drawing units: the shape's room and its name under it */
const CELL = { width: 150, height: 132, shape: 92 };

/** The cells across a notation's frame */
const COLUMNS = 6;

/** A frame's padding and the height of its heading, and the gaps between frames and between the board's columns */
const FRAME_PAD = 24;
const FRAME_HEAD = 72;
const FRAME_GAP = 40;
const FIELD_GAP = 120;
const FIELD_HEAD = 96;
const MARGIN = 80;
const FRAME_WIDTH = 2 * FRAME_PAD + COLUMNS * CELL.width;

/** The node words a key on the board must not be, since a node's own keys share its children's object */
const NODE_WORDS = new Set(['component', 'children', 'layout', 'placement', 'theme', 'on']);

/** A shape's key in its frame: its last name, with `Shape` after a node word */
const shapeKey = (part) => {
    const key = part.name.split('.').pop();
    return NODE_WORDS.has(key) ? `${key}Shape` : key;
};

/** The path of the board screen's details card */
const DETAILS = '$.screens.home.children.details';

/**
 * A shape in its cell: placed by name at the cell's centre, scaled down to fit it, with no label (its name is under it)
 * and its text slots numbered in order; a press writes what it is into the details card
 */
function boardShape(part, x, y) {
    const [w, h] = sizeOf(part);
    const scale = Math.min(1, (CELL.width - 24) / w, (CELL.shape - 8) / h);
    const slots = textSlotsOf(part);
    const node = {
        component: part.name,
        x,
        y,
        interactive: true,
        _label: part.title,
        '<-effect': `#${EFFECT_PICKER}.value`,
        ...(hasOwn(part) && { '<-colors': `#${COLOURS_PICKER}.value` }),
        on: {
            press: [
                { command: 'set', target: `${DETAILS}._title`, value: part.title },
                { command: 'set', target: `${DETAILS}._subtitle`, value: part.name },
                { command: 'set', target: `${DETAILS}.children.about._text`, value: aboutOf(part) }
            ]
        },
        children: { label: { _text: '' } }
    };
    const body = {};
    if (scale < 1) body.scale = Math.round(scale * 1000) / 1000;
    if (slots.length > 0) body.children = { texts: { children: Object.fromEntries(slots.map((slot, index) => [slot.key, { _text: String(index + 1) }])) } };
    if (Object.keys(body).length > 0) node.children.body = body;
    return node;
}

/** The height of a notation's frame */
const frameHeight = (notation) => FRAME_HEAD + Math.ceil(notation.parts.length / COLUMNS) * CELL.height + FRAME_PAD;

/** A notation's frame at x, y: a card-like back, its title and count, then its shapes in rows with their names under them */
function frameOf(notation, x, y) {
    const shapes = {};
    const names = {};
    notation.parts.forEach((part, index) => {
        const cx = FRAME_PAD + (index % COLUMNS) * CELL.width + CELL.width / 2;
        const top = FRAME_HEAD + Math.floor(index / COLUMNS) * CELL.height;
        shapes[shapeKey(part)] = boardShape(part, cx, top + CELL.shape / 2);
        names[shapeKey(part)] = { component: 'drawText', _text: part.title, x: cx, y: top + CELL.shape + 18, ...CAPTION };
    });
    return {
        component: 'drawGroup',
        x,
        y,
        _label: notation.title,
        children: {
            back: { component: 'rect', width: FRAME_WIDTH, height: frameHeight(notation), radius: 16, fill: '{color.surface.raised}', stroke: '{color.border.base}' },
            title: { component: 'drawText', _text: notation.title, x: FRAME_PAD, y: 36, font: '{font.family.sans}', fontSize: 24, weight: 600, fill: '{color.text.base}', baseline: 'middle' },
            count: { component: 'drawText', _text: `${notation.parts.length} shapes: ${notation.purposes.join(', ')}`, x: FRAME_PAD, y: 58, ...CAPTION, anchor: 'start' },
            shapes: { component: 'drawGroup', children: shapes },
            names: { component: 'drawGroup', children: names }
        }
    };
}

/** The board: every field a column with its title, its notations' frames stacked under it; its size in drawing units */
export function boardDrawing(notations) {
    const children = {};
    let height = 0;
    FIELDS.forEach((field, column) => {
        const x = MARGIN + column * (FRAME_WIDTH + FIELD_GAP);
        const key = `field${keyAt(column)}`;
        children[`${key}Title`] = { component: 'drawText', _text: field.title, x, y: MARGIN + 40, font: '{font.family.sans}', fontSize: 40, weight: 700, fill: '{color.text.base}', baseline: 'middle' };
        let y = MARGIN + FIELD_HEAD;
        const frames = {};
        for (const notation of field.notations.map((name) => notations.find((candidate) => candidate.key === name))) {
            frames[notation.key] = frameOf(notation, x, y);
            y += frameHeight(notation) + FRAME_GAP;
        }
        children[key] = { component: 'drawGroup', _label: field.title, children: frames };
        height = Math.max(height, y - FRAME_GAP + MARGIN);
    });
    const width = 2 * MARGIN + FIELDS.length * FRAME_WIDTH + (FIELDS.length - 1) * FIELD_GAP;
    return {
        width,
        height,
        node: {
            component: 'drawing',
            _title: 'Every shape',
            viewBox: { x: 0, y: 0, width, height },
            placement: { basis: `${width}px`, minWidth: `${width}px` },
            theme: { drawing: { height: `${height}px`, background: 'transparent' } },
            children
        }
    };
}

/** The pickers every screen's header holds: the theme's diagram scheme, and on the board the effect and clip art colours */
function pickers(board) {
    const scheme = {
        component: 'select',
        _label: 'Shape colours',
        options: Object.fromEntries(schemeThemes().map((theme) => [theme.name, { _label: theme.title }])),
        // Linked to the active theme, which the runtime fills at mount: it shows the theme, and a pick switches it
        '<-value': '$.theme.active.theme'
    };
    if (!board) return { scheme };
    return {
        scheme,
        effect: { component: 'segmented', '@id': EFFECT_PICKER, size: 'sm', _label: 'Shape effect', options: { none: { _label: 'Flat' }, shadow: { _label: 'Shadow' }, lift: { _label: 'Lift' }, glow: { _label: 'Glow' } }, value: 'none' },
        colours: { component: 'segmented', '@id': COLOURS_PICKER, size: 'sm', _label: 'Clip art colours', options: { own: { _label: 'Own colours' }, theme: { _label: 'Theme' } }, value: 'own' }
    };
}

/** A header button that runs a command of the board's viewport */
const viewButton = (icon, label, command) => ({ component: 'button', icon, iconPosition: 'only', size: 'sm', variant: 'ghost', _title: label, on: { press: { command, target: '#shapeBoard' } } });

/** The board screen: the viewport over the board drawing filling the screen, the header floating over its top and the details card at its right */
function boardScreen(notations, total) {
    const board = boardDrawing(notations);
    return {
        component: 'panel',
        padding: 'none',
        layout: { type: 'adhoc' },
        children: {
            board: {
                component: 'viewport',
                '@id': 'shapeBoard',
                _label: 'Every shape',
                grid: true,
                minZoom: 0.05,
                maxZoom: 4,
                zoom: 0.12,
                x: 24,
                y: 96,
                inset: { top: 88 },
                placement: { x: '0px', y: '0px', width: '100%', height: 'calc(100vh - 7px)' },
                content: { component: 'panel', padding: 'none', layout: { type: 'row' }, children: { drawing: board.node } }
            },
            header: {
                component: 'card',
                padding: 'sm',
                placement: { x: '16px', y: '16px', right: '16px', z: 1 },
                children: {
                    bar: {
                        component: 'toolbar',
                        justify: 'between',
                        children: {
                            title: { component: 'text', textRole: 'title', _text: 'Shapes' },
                            ...pickers(true),
                            zoomOut: viewButton('zoom-out', 'Zoom out', 'zoomOut'),
                            zoomIn: viewButton('zoom-in', 'Zoom in', 'zoomIn'),
                            fit: viewButton('maximize', 'Fit the board', 'fit'),
                            controls: { component: 'link', _text: 'Drawing controls', screen: 'controls' }
                        }
                    }
                }
            },
            details: {
                component: 'card',
                _title: 'Pick a shape',
                placement: { right: '16px', bottom: '16px', width: '22rem', maxWidth: 'calc(100% - 32px)', z: 1 },
                children: { about: { component: 'markdown', _text: `All ${total} shapes. Drag to pan, scroll or pinch to zoom, and press a shape to see its component name, colour slot, size and anchors.` } }
            }
        }
    };
}

/** A flowchart step placed by name, scaled, with its text */
const step = (text, at = {}) => ({ component: 'universal.flowchart.process', ...at, children: { body: { scale: 0.6 }, label: { _text: text } } });

/** The routes: the same two steps joined straight, orthogonally and curved, one row each */
function routesDrawing() {
    const children = {};
    ['straight', 'orthogonal', 'curved'].forEach((route, index) => {
        const y = 50 + index * 100;
        children[`from${route}`] = step('From', { x: 80, y });
        children[`to${route}`] = step('To', { x: 400, y: y + (route === 'straight' ? 0 : 40) });
        children[`link${route}`] = { component: 'connector', from: `from${route}`, to: `to${route}`, route, fromAnchor: 'e', toAnchor: route === 'orthogonal' ? 'n' : 'w', _label: route };
    });
    children.block = { component: 'rect', x: 210, y: 140, width: 60, height: 60, radius: 4, fill: '{color.surface.sunken}', stroke: '{color.border.base}' };
    children.note = { component: 'drawText', _text: 'The orthogonal route goes round the grey block', x: 240, y: 340, ...CAPTION };
    return { component: 'drawing', _title: 'Straight, orthogonal and curved routes', viewBox: { x: 0, y: 0, width: 480, height: 360 }, fit: 'width', children };
}

/** The line ends: one connector per end, four to a row, named beside it */
function endsDrawing() {
    const children = {};
    const columns = 4;
    LINE_ENDS.forEach((end, index) => {
        const x = 20 + (index % columns) * 200;
        const y = 30 + Math.floor(index / columns) * 50;
        children[`e${keyAt(index)}`] = { component: 'connector', from: [x, y], to: [x + 70, y], start: 'none', end };
        children[`t${keyAt(index)}`] = { component: 'drawText', _text: end, x: x + 80, y, ...CAPTION, anchor: 'start' };
    });
    const height = 30 + Math.ceil(LINE_ENDS.length / columns) * 50;
    return { component: 'drawing', _title: 'Line ends', viewBox: { x: 0, y: 0, width: 800, height }, fit: 'width', children };
}

/** One small flow arranged by its connectors: start, two branches and their ends */
function arrangedDrawing(kind) {
    const flow = {
        component: 'drawGroup',
        arrange: kind === 'grid' ? { kind, columns: 3, gap: 30 } : { kind, gap: 30, layerGap: 50 },
        children: {
            start: step('Start'),
            check: step('Check'),
            fix: step('Fix'),
            ship: step('Ship'),
            log: step('Log'),
            a: { component: 'connector', from: 'flow.start', to: 'flow.check', route: 'orthogonal' },
            b: { component: 'connector', from: 'flow.start', to: 'flow.fix', route: 'orthogonal' },
            c: { component: 'connector', from: 'flow.check', to: 'flow.ship', route: 'orthogonal' },
            d: { component: 'connector', from: 'flow.fix', to: 'flow.log', route: 'orthogonal' }
        }
    };
    return { component: 'drawing', _title: `A flow arranged ${kind}`, viewBox: { x: -20, y: -20, width: 380, height: 280 }, fit: 'width', children: { flow } };
}

/** Boxes that drag on a grid and line up with each other, joined by connectors whose ends drag to another box */
function snapDrawing() {
    const box = (x, y, label) => ({
        component: 'drawGroup',
        x,
        y,
        interactive: true,
        draggable: 'both',
        _label: label,
        children: {
            back: { component: 'rect', width: 100, height: 50, radius: 6, fill: '{color.surface.raised}', stroke: '{color.border.strong}' },
            text: { component: 'drawText', _text: label, x: 50, y: 25, ...CAPTION, fill: '{color.text.base}' }
        }
    });
    return {
        component: 'drawing',
        _title: 'Snapping and connecting',
        viewBox: { x: 0, y: 0, width: 720, height: 300 },
        fit: 'width',
        snap: { grid: 10, shapes: true },
        children: {
            a: box(40, 40, 'Box A'),
            b: box(320, 120, 'Box B'),
            c: box(560, 220, 'Box C'),
            ab: { component: 'connector', from: 'a', to: 'b', route: 'orthogonal', interactive: true, draggable: 'both', _label: 'A to B' },
            bc: { component: 'connector', from: 'b', to: 'c', route: 'curved', interactive: true, draggable: 'both', _label: 'B to C' }
        }
    };
}

/** The drawing controls' screen: routes, line ends, arrangement, snapping and connecting */
function controlsScreen() {
    const card = (title, subtitle, children) => ({ component: 'card', _title: title, _subtitle: subtitle, children });
    return {
        component: 'panel',
        children: { heading: { component: 'text', textRole: 'heading', _text: 'Drawing controls' }, description: { component: 'text', textRole: 'caption', muted: true, _text: 'What a drawing does with the shapes it holds: connectors that follow them, arrangement and snapping.' },
            routes: card('Routes', 'A connector names the shapes it joins; its route is straight, orthogonal (round other shapes) or curved', { drawing: routesDrawing() }),
            ends: card('Line ends', `${LINE_ENDS.length} marks for a connector's start and end`, { drawing: endsDrawing() }),
            arranged: {
                component: 'panel',
                padding: 'none',
                layout: { type: 'grid', cols: 2, collapseBelow: 'md' },
                children: Object.fromEntries(['layered', 'tree', 'grid', 'circle'].map((kind) => [kind, card(`Arranged: ${kind}`, 'A group places its shapes from the connectors among them', { drawing: arrangedDrawing(kind) })]))
            },
            snapping: card('Snapping and connecting', 'Drag a box: it lands on a 10-unit grid or lines up with another box. Drag an end of a connector onto another box to connect it.', { drawing: snapDrawing() })
        }
    };
}

/** The showcase app, { name, title, home, screens, logic }: the board and the drawing controls; every notation must be on the board */
export function shapeShowcase(notations) {
    const placed = FIELDS.flatMap((field) => field.notations);
    const missing = notations.filter((notation) => !placed.includes(notation.key)).map((notation) => notation.key);
    const unknown = placed.filter((key) => !notations.some((notation) => notation.key === key));
    if (missing.length > 0 || unknown.length > 0 || new Set(placed).size !== placed.length) {
        throw new Error(`Every notation must be on the board once: missing ${missing.join(', ') || 'none'}, unknown ${unknown.join(', ') || 'none'}`);
    }
    const total = notations.reduce((sum, notation) => sum + notation.parts.length, 0);
    const controls = {
        component: 'panel',
        padding: 'none',
        layout: { type: 'column', gap: 'none' },
        children: {
            header: {
                component: 'toolbar',
                justify: 'between',
                children: {
                    title: { component: 'text', textRole: 'title', _text: 'Drawing controls' },
                    ...pickers(false),
                    back: { component: 'link', _text: 'Back to the board', screen: 'home' }
                }
            },
            content: controlsScreen()
        }
    };
    return {
        name: SHOWCASE_APP,
        title: 'Shapes',
        home: { name: 'home', title: 'Board', root: boardScreen(notations, total) },
        screens: [{ name: 'controls', title: 'Drawing controls', root: controls }],
        logic: {}
    };
}
