// The shapes showcase (docs/design/library-seeds.md, docs/design/shape-showcase-tiles.md): apps of the shapes org, each
// with a home screen and a screen per notation that shows each of its shapes as a tile, a card holding a drawing of the
// one shape, which a press selects; the first also has a screen of the drawing's own controls (connectors, arrangement,
// snapping). Every shape an app draws is a composed component the app document holds, and an app document holds at most
// 2000 nodes, composed trees included, so the notations are shared out among six apps by field. The apps place no
// composed part of their own, so the shapes org's components stay shapes: each screen places the same menu inline.
// buildShapeSeed.mjs makes them through the tools after the shapes are released.
import catalog from '@punyts/stateui-components/catalog.json' with { type: 'json' };
import { HANDMADE_FACETS } from '../themes/facets.mjs';

/** The marks a connector's ends can have, but none, from the connector's own vocabulary */
const LINE_ENDS = catalog.components.find((entry) => entry.name === 'connector').shape.properties.end.values.filter((end) => end !== 'none');

/** The showcase apps: each a name, a title, the notations it draws and whether it has the drawing controls */
export const SHOWCASES = [
    { name: 'shape-showcase-software', title: 'Software and process shapes', notations: ['flowchart', 'bpmn', 'uml', 'c4', 'er', 'dataflow', 'statechart'], controls: true },
    { name: 'shape-showcase-engineering', title: 'Electrical and electronic shapes', notations: ['electrical', 'electronics', 'logic', 'network'], controls: false },
    { name: 'shape-showcase-mechanical', title: 'Mechanical, plant and complex shapes', notations: ['mechanical', 'fluidpower', 'pid', 'geometry'], controls: false },
    { name: 'shape-showcase-places', title: 'Places, people and planning shapes', notations: ['floorplan', 'seating', 'org', 'genogram', 'lean', 'thinking', 'safety'], controls: false },
    { name: 'shape-showcase-clipart', title: 'Clip art', notations: ['objects', 'nature', 'transport', 'buildings', 'food', 'games'], controls: false },
    { name: 'shape-showcase-infographics', title: 'Infographics and subjects', notations: ['infographic', 'pictogram', 'decorative', 'science', 'medical', 'devices', 'energy'], controls: false },
    { name: 'shape-showcase-work', title: 'Layouts, people and work', notations: ['layouts', 'people', 'business', 'office', 'education'], controls: false },
    { name: 'shape-showcase-world', title: 'Maps, animals, tools and pastimes', notations: ['maps', 'animals', 'construction', 'sports', 'music'], controls: false }
];

/**
 * The themes every showcase app lists (docs/design/shape-colour-slots.md): the default palette with each of the theme
 * org's diagram schemes, mono first, so the picker in each screen's header draws every notation in each scheme
 */
export const SCHEMES = ['mono', 'outline', 'duotone', 'tritone', 'spectrum', 'vivid'];

/** The header's effect picker, whose value every tile's shape of the screen links as its effect; a pick sets it on every screen */
const EFFECT_PICKER = 'effects';

/** The header's colours picker in a showcase with clip art: own colours or the theme's, which every clip art tile's shape links; a pick sets it on every screen */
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

/** The smallest a tile's drawing frames, in drawing units, so a small shape is not blown up */
const FRAME = { width: 120, height: 80 };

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

/**
 * A shape as it sits in its tile: at the centre of the tile's drawing, with no label, since the tile's title names it,
 * and its text slots numbered in order, so the tile shows where they sit
 */
function tileShape(part) {
    const slots = textSlotsOf(part);
    // The effect the header's picker chose (`EFFECT_PICKER`), on every tile's shape
    const node = { component: part.name, x: 0, y: 0, '<-effect': `#${EFFECT_PICKER}.value`, ...(hasOwn(part) && { '<-colors': `#${COLOURS_PICKER}.value` }), children: { label: { _text: '' } } };
    if (slots.length > 0) node.children.body = { children: { texts: { children: Object.fromEntries(slots.map((slot, index) => [slot.key, { _text: String(index + 1) }])) } } };
    return node;
}

/** The drawing of a tile: the one shape, framed to its own size (with room for texts beside it) and at least the smallest frame */
function tileDrawing(part) {
    const [w, h] = sizeOf(part);
    const margin = textSlotsOf(part).some((slot) => slot.place !== 'center') ? 36 : 16;
    const width = Math.max(FRAME.width, w + margin);
    const height = Math.max(FRAME.height, h + margin);
    return {
        component: 'drawing',
        _title: part.title,
        viewBox: { x: -width / 2, y: -height / 2, width, height },
        theme: { drawing: { height: '6rem', background: 'transparent' } },
        children: { shape: tileShape(part) }
    };
}

/** The node words a tile's key must not be, since a node's own keys share its children's object */
const NODE_WORDS = new Set(['component', 'children', 'layout', 'placement', 'theme', 'on']);

/** A tile's key: its shape's last name, with `Shape` after a node word */
const tileKey = (part) => {
    const key = part.name.split('.').pop();
    return NODE_WORDS.has(key) ? `${key}Shape` : key;
};

/**
 * The rule that selects the tile of the shape a notation screen's details card names (its subtitle, the component name,
 * since two shapes may share a title), and no other; it runs in the browser, where the press writes the screen
 */
export function selectionOf(notation) {
    const content = `$.screens.${notation.key}.children.content.children`;
    return {
        runs: 'browser',
        when: { path: `${content}.details._subtitle` },
        do: notation.parts.map((part) => ({
            command: 'set',
            target: `${content}.tiles.children.${tileKey(part)}.selected`,
            value: `{{ ${content}.details._subtitle == '${part.name}' }}`
        }))
    };
}

/**
 * A notation screen's content: the details card, which says what the picked shape is, then a tile per shape that wrap
 * to the width. A press on a tile sets the details card's title, subtitle and text, and the screen's rule (`selectionOf`)
 * selects the tile whose shape it names
 */
export function tilesOf(notation) {
    const details = `$.screens.${notation.key}.children.content.children.details`;
    const tiles = {};
    notation.parts.forEach((part) => {
        const title = part.title;
        tiles[tileKey(part)] = {
            component: 'card',
            interactive: true,
            padding: 'sm',
            _title: title,
            selected: false,
            placement: { basis: '9rem', grow: 1, maxWidth: '14rem' },
            on: {
                press: [
                    { command: 'set', target: `${details}._title`, value: title },
                    { command: 'set', target: `${details}._subtitle`, value: part.name },
                    { command: 'set', target: `${details}.children.about._text`, value: aboutOf(part) }
                ]
            },
            children: { picture: tileDrawing(part) }
        };
    });
    return {
        component: 'panel',
        _title: notation.title,
        _description: `${notation.parts.length} shapes: ${notation.purposes.join(', ')}. Press a shape to see what it is.`,
        layout: { type: 'column', gap: 'md' },
        children: {
            details: {
                component: 'card',
                _title: 'Pick a shape',
                children: { about: { component: 'markdown', _text: 'Press a shape below to see its component name, colour slot, size and anchors.' } }
            },
            tiles: { component: 'panel', padding: 'none', layout: { type: 'row', gap: 'sm', wrap: true }, children: tiles }
        }
    };
}

/** The menu every screen of a showcase places: home, the drawing controls when it has them and a screen per notation */
function menuOf(showcase, notations) {
    const children = { home: { component: 'menuItem', icon: 'home', _label: 'Home', screen: 'home' } };
    if (showcase.controls) children.controls = { component: 'menuItem', icon: 'squares', _label: 'Drawing controls', screen: 'controls' };
    for (const notation of notations) children[notation.key] = { component: 'menuItem', _label: notation.title, screen: notation.key };
    // The home screen says how many shapes there are; the menu carries no footer, as each screen repeats it inline
    return { component: 'nav', collapseBelow: 'md', _label: `${showcase.title} sections`, children };
}

/** A screen root: the title bar on top with the scheme picker, the menu down the side (a menu button on a phone) and the content in the middle */
function framed(title, menu, content, screens, own) {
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
                    },
                    effect: {
                        component: 'segmented',
                        '@id': EFFECT_PICKER,
                        size: 'sm',
                        _label: 'Shape effect',
                        options: { none: { _label: 'Flat' }, shadow: { _label: 'Shadow' }, lift: { _label: 'Lift' }, glow: { _label: 'Glow' } },
                        value: 'none',
                        // A pick sets the picker of every screen, so the effect stays as the menu moves between them
                        on: { change: screens.map((name) => ({ command: 'set', target: `$.screens.${name}.children.header.children.effect.value`, from: '.value' })) }
                    },
                    ...(own && {
                        colours: {
                            component: 'segmented',
                            '@id': COLOURS_PICKER,
                            size: 'sm',
                            _label: 'Clip art colours',
                            options: { own: { _label: 'Own colours' }, theme: { _label: 'Theme' } },
                            value: 'own',
                            on: { change: screens.map((name) => ({ command: 'set', target: `$.screens.${name}.children.header.children.colours.value`, from: '.value' })) }
                        }
                    })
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
    const names = ['home', ...(showcase.controls ? ['controls'] : []), ...notations.map((notation) => notation.key)];
    const own = notations.some((notation) => notation.parts.some(hasOwn));
    const screen = (name, title, content) => ({ name, title, root: framed(showcase.title, menu, content, names, own) });
    const notationScreens = notations.map((notation) =>
        screen(notation.key, notation.title, tilesOf(notation))
    );
    return {
        name: showcase.name,
        title: showcase.title,
        home: screen('home', 'Home', homeScreen(showcase, notations, total)),
        screens: [...(showcase.controls ? [screen('controls', 'Drawing controls', controlsScreen())] : []), ...notationScreens],
        logic: Object.fromEntries(notations.map((notation) => [`rules.select-${notation.key}`, selectionOf(notation)]))
    };
}
