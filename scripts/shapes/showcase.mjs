// The shapes showcase (docs/design/library-seeds.md): apps of the shapes org, each with a home screen and a screen per
// notation drawing each of its shapes; the first also has a screen of the drawing's own controls (connectors,
// arrangement, snapping). Every shape an app draws is a composed component the app document holds, and an app document
// holds at most 2000 nodes, more than all the shapes' trees together, so the notations are shared out among three apps
// by field. The apps place no composed part of their own, so the shapes org's components stay shapes: each screen places
// the same menu inline. buildShapeSeed.mjs makes them through the tools after the shapes are released.
import catalog from '@punyts/stateui-components/catalog.json' with { type: 'json' };
import { HANDMADE_FACETS } from '../themes/facets.mjs';

/** The marks a connector's ends can have, but none, from the connector's own vocabulary */
const LINE_ENDS = catalog.components.find((entry) => entry.name === 'connector').shape.properties.end.values.filter((end) => end !== 'none');

/** The showcase apps: each a name, a title, the notations it draws and whether it has the drawing controls */
export const SHOWCASES = [
    { name: 'shape-showcase-software', title: 'Software and process shapes', notations: ['flowchart', 'bpmn', 'uml', 'c4', 'er', 'dataflow', 'statechart'], controls: true },
    { name: 'shape-showcase-engineering', title: 'Engineering shapes', notations: ['network', 'electrical', 'logic', 'pid'], controls: false },
    { name: 'shape-showcase-places', title: 'Places, people and planning shapes', notations: ['floorplan', 'seating', 'org', 'genogram', 'lean', 'thinking', 'safety'], controls: false }
];

/**
 * The themes every showcase app lists (docs/design/shape-colour-slots.md): the default palette with each of the theme
 * org's diagram schemes, mono first, so the picker in each screen's header draws every notation in each scheme
 */
export const SCHEMES = ['mono', 'outline', 'duotone', 'tritone', 'spectrum'];

/** The showcase's themes, each { name, title, diagram }: the diagram tokens of the scheme over the default palette */
export function schemeThemes() {
    return SCHEMES.map((scheme) => {
        const facet = HANDMADE_FACETS.find((candidate) => candidate.name === `universal.diagram.${scheme}`);
        if (facet === undefined) throw new Error(`The theme org has no diagram scheme ${scheme}`);
        return { name: `shape-showcase-${scheme}`, title: facet.summary.split(':')[0], diagram: facet.tokens.diagram };
    });
}

/** A sheet's cell, and how many cells a row holds */
export const CELL = { width: 240, height: 200 };
export const COLUMNS = 6;

/** The text of a drawing's captions */
const CAPTION = { font: '{font.family.sans}', fontSize: 12, fill: '{color.text.muted}', anchor: 'middle', baseline: 'middle' };

/** The size of a shape's outline, from its anchors (on its body group): the widest pair across and down */
export function sizeOf(part) {
    const points = Object.values(part.tree.children.body.anchors);
    const span = (axis) => Math.max(24, 2 * Math.max(...points.map((point) => Math.abs(point[axis]))));
    return [span(0), span(1)];
}

/** A key of a drawing's children that is not integer-like: aa, ab, ... */
const keyAt = (index) => `${String.fromCharCode(97 + Math.floor(index / 26))}${String.fromCharCode(97 + (index % 26))}`;

/** The last segment of a shape's name, as words: `universal.flowchart.manualInput` gives "manual input" */
function wordsOf(name) {
    return name.split('.').pop().replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([a-z])([0-9])/g, '$1 $2').toLowerCase();
}

/** A drawing of every shape of a notation, each scaled to fit its cell and named below it */
export function sheetOf(notation) {
    const rows = Math.ceil(notation.parts.length / COLUMNS);
    const children = {};
    notation.parts.forEach((part, index) => {
        const [w, h] = sizeOf(part);
        const scale = Math.min(1, (CELL.width - 40) / w, (CELL.height - 70) / h);
        const x = (index % COLUMNS) * CELL.width + CELL.width / 2;
        const top = Math.floor(index / COLUMNS) * CELL.height;
        const node = { component: part.name, x, y: top + CELL.height / 2 - 14 };
        if (scale < 1) {
            const factor = Math.round(scale * 100) / 100;
            const label = part.tree.children.label;
            node.children = { body: { scale: factor } };
            if (label.x !== 0 || label.y !== 0) node.children.label = { x: Math.round(label.x * factor), y: Math.round(label.y * factor) };
        }
        children[`s${keyAt(index)}`] = node;
        children[`n${keyAt(index)}`] = { component: 'drawText', _text: wordsOf(part.name), x, y: top + CELL.height - 18, ...CAPTION };
    });
    const viewBox = { x: 0, y: 0, width: COLUMNS * CELL.width, height: rows * CELL.height };
    return { component: 'drawing', _title: `${notation.title} shapes`, viewBox, fit: 'width', children };
}

/** The menu every screen of a showcase places: home, the drawing controls when it has them and a screen per notation */
function menuOf(showcase, notations) {
    const children = { home: { component: 'menuItem', icon: 'home', _label: 'Home', screen: 'home' } };
    if (showcase.controls) children.controls = { component: 'menuItem', icon: 'squares', _label: 'Drawing controls', screen: 'controls' };
    for (const notation of notations) children[notation.key] = { component: 'menuItem', _label: notation.title, screen: notation.key };
    const count = notations.reduce((sum, notation) => sum + notation.parts.length, 0);
    return {
        component: 'nav',
        collapseBelow: 'md',
        _label: `${showcase.title} sections`,
        children,
        footer: { component: 'text', textRole: 'caption', _text: `${count} shapes in ${notations.length} notations of @punyts/stateui-2d` }
    };
}

/** A screen root: the title bar on top with the scheme picker, the menu down the side (a menu button on a phone) and the content in the middle */
function framed(title, menu, content) {
    return {
        component: 'panel',
        padding: 'none',
        layout: { type: 'region', collapseBelow: 'md' },
        children: {
            header: {
                component: 'toolbar',
                align: 'between',
                placement: { region: 'n' },
                children: {
                    title: { component: 'text', textRole: 'title', _text: title },
                    scheme: {
                        component: 'segmented',
                        size: 'sm',
                        _label: 'Shape colours',
                        options: Object.fromEntries(schemeThemes().map((theme) => [theme.name, { _label: theme.title }])),
                        value: '{{ $.theme.active.theme }}',
                        on: { change: [{ command: 'set', target: '$.theme.active.theme', from: '.value' }] }
                    }
                }
            },
            menu: { ...menu, placement: { region: 'w' } },
            content: { ...content, placement: { region: 'center' } }
        }
    };
}

/** The home screen: what the showcase is, the controls' card when it has them and a card per notation */
function homeScreen(showcase, notations, total) {
    const cards = {};
    if (showcase.controls) {
        cards.controls = {
            component: 'card',
            _title: 'Drawing controls',
            _subtitle: 'Connectors and their routes and line ends, arrangement, snapping and connecting by drag',
            children: { open: { component: 'link', _text: 'Open the drawing controls', screen: 'controls' } }
        };
    }
    for (const notation of notations) {
        cards[notation.key] = {
            component: 'card',
            _title: notation.title,
            _subtitle: notation.purposes.join(', '),
            children: {
                count: { component: 'stat', _label: 'Shapes', value: notation.parts.length },
                open: { component: 'link', _text: `Open ${notation.title}`, screen: notation.key }
            }
        };
    }
    const others = SHOWCASES.filter((other) => other.name !== showcase.name).map((other) => `*${other.title}* (\`${other.name}\`)`);
    const count = notations.reduce((sum, notation) => sum + notation.parts.length, 0);
    return {
        component: 'panel',
        _title: 'Notations',
        children: {
            intro: {
                component: 'markdown',
                _text: [
                    `${count} of the shapes org's ${total} shapes, in ${notations.length} notations, drawn in a \`drawing\`${showcase.controls ? ", and the drawing's own controls" : ''}. Pick a notation in the menu or below. The other notations are in ${others.join(' and ')}.`,
                    '',
                    'Each shape is a composed component a drawing places by name (`universal.flowchart.process`) at an `x` and `y`, with its text in `children.label._text`. Connectors join shapes by their anchors. This showcase is an ordinary app: open it with `ui_get` to see how each screen is built.'
                ].join('\n')
            },
            notations: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 3, collapseBelow: 'md' }, children: cards }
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
        _title: 'Drawing controls',
        _description: 'What a drawing does with the shapes it holds: connectors that follow them, arrangement and snapping.',
        children: {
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

/**
 * The showcase apps, each { name, title, home, screens } with every screen { name, title, root }; every notation is in
 * exactly one of them
 */
export function shapeShowcases(notations) {
    const placed = SHOWCASES.flatMap((showcase) => showcase.notations);
    const missing = notations.filter((notation) => !placed.includes(notation.key)).map((notation) => notation.key);
    const unknown = placed.filter((key) => !notations.some((notation) => notation.key === key));
    if (missing.length > 0 || unknown.length > 0 || new Set(placed).size !== placed.length) {
        throw new Error(`Every notation must be in one showcase: missing ${missing.join(', ') || 'none'}, unknown ${unknown.join(', ') || 'none'}`);
    }
    const total = notations.reduce((sum, notation) => sum + notation.parts.length, 0);
    return SHOWCASES.map((showcase) => showcaseApp(showcase, showcase.notations.map((key) => notations.find((notation) => notation.key === key)), total));
}

/** One showcase app */
function showcaseApp(showcase, notations, total) {
    const menu = menuOf(showcase, notations);
    const screen = (name, title, content) => ({ name, title, root: framed(showcase.title, menu, content) });
    const notationScreens = notations.map((notation) =>
        screen(notation.key, notation.title, {
            component: 'panel',
            _title: notation.title,
            _description: `${notation.parts.length} shapes: ${notation.purposes.join(', ')}.`,
            children: { sheet: sheetOf(notation) }
        })
    );
    return {
        name: showcase.name,
        title: showcase.title,
        home: screen('home', 'Home', homeScreen(showcase, notations, total)),
        screens: [...(showcase.controls ? [screen('controls', 'Drawing controls', controlsScreen())] : []), ...notationScreens]
    };
}
