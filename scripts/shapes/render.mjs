// Renders one notation's shapes to a PNG contact sheet in the tritone colours, to look at while drawing.
// node stateui-mcp/scripts/shapes/render.mjs <notation-file.mjs> <out.png> [mono|own] [names] [scale]
// names (comma-separated) draws only those shapes; scale enlarges each cell, to look at one shape's detail.
// own draws each shape in its own colours (own/<notation>.mjs) with their patterns, as a drawing under colors: own does.
// A text slot shows its box dashed in orange and its key as the text, so its place can be checked.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { patternTile } from '@punyts/stateui-2d/drawing/effects.js';

const [file, out, scheme = 'tritone', names = '', zoom = '1'] = process.argv.slice(2);
const loaded = (await import(pathToFileURL(resolve(file)).href)).default;
const only = names === '' ? undefined : new Set(names.split(','));
const notation = { ...loaded, parts: loaded.parts.filter((part) => only === undefined || only.has(part.name.split('.').pop())) };
const SCALE = Number(zoom);

const TRITONE = { fill: '#dbeafe', stroke: '#2563eb', text: '#111827', fill2: '#ede9fe', stroke2: '#7c3aed', fill3: '#ccfbf1', stroke3: '#0d9488' };
const MONO = { fill: '#ffffff', stroke: '#6b7280', text: '#111827', fill2: '#ffffff', stroke2: '#6b7280', fill3: '#ffffff', stroke3: '#6b7280' };
const ROLES = { 'color.surface.raised': '#ffffff', 'color.surface.sunken': '#f3f4f6', 'color.surface.base': '#ffffff', 'color.border.strong': '#6b7280', 'color.text.base': '#111827', 'color.text.muted': '#6b7280', 'color.text.inverse': '#ffffff' };
const TONE = { neutral: ['#f3f4f6', '#6b7280'], accent: ['#dbeafe', '#2563eb'], secondary: ['#ede9fe', '#7c3aed'], tertiary: ['#ccfbf1', '#0d9488'], danger: ['#fee2e2', '#dc2626'], warning: ['#fef3c7', '#d97706'], success: ['#dcfce7', '#16a34a'], info: ['#e0f2fe', '#0284c7'] };

function colour(value) {
    if (typeof value !== 'string' || !value.startsWith('{')) return value ?? 'none';
    const ref = value.slice(1, -1);
    const diagram = /^diagram\.[a-z]+\.([a-z0-9]+)$/.exec(ref);
    if (diagram) return (scheme === 'mono' ? MONO : TRITONE)[diagram[1]];
    const tone = /^color\.([a-z]+)\.(soft|base|on)$/.exec(ref);
    if (tone && TONE[tone[1]]) return tone[2] === 'soft' ? TONE[tone[1]][0] : tone[2] === 'base' ? TONE[tone[1]][1] : '#ffffff';
    return ROLES[ref] ?? '#ff00ff';
}
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const OWN = scheme === 'own';
const fillOf = (node) => (OWN && node.ownFill !== undefined ? node.ownFill : node.fill);
const strokeOf = (node) => (OWN && node.ownStroke !== undefined ? node.ownStroke : node.stroke);
const patterns = new Map();
/** The id of the pattern def for a node's pattern, in its own or theme pattern colour */
function patternId(node) {
    const color = colour(OWN && node.ownPatternColor !== undefined ? node.ownPatternColor : node.patternColor ?? node.stroke);
    const key = `${node.pattern}|${color}`;
    if (!patterns.has(key)) patterns.set(key, { id: `p${patterns.size}`, def: (id) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="6" height="6"><path d="${patternTile(node.pattern, 6)}" fill="${color}"/></pattern>` });
    return patterns.get(key).id;
}
const look = (node) => look2({ ...node, fill: fillOf(node), stroke: strokeOf(node) });
const look2 = (node) => `fill="${colour(node.fill) === 'transparent' ? 'none' : colour(node.fill)}" stroke="${colour(node.stroke) === 'transparent' ? 'none' : colour(node.stroke)}" stroke-width="${node.strokeWidth ?? 0}"${node.dash ? ` stroke-dasharray="${node.dash.join(' ')}"` : ''} stroke-linecap="${node.cap ?? 'butt'}" stroke-linejoin="${node.join ?? 'miter'}"`;
const pts = (points) => points.map((p) => p.join(',')).join(' ');

/** Where a text slot's text goes on its box, as the drawing places it (stateui-2d geometry `placeOnBox`) */
function placed(node) {
    const [[x1, y1], [x2, y2]] = node.box;
    const [l, r, t, b] = [Math.min(x1, x2), Math.max(x1, x2), Math.min(y1, y2), Math.max(y1, y2)];
    const gap = (node.fontSize ?? 12) * 0.4;
    const [cx, cy] = [(l + r) / 2, (t + b) / 2];
    return { center: [cx, cy, 'middle', 'middle'], top: [cx, t - gap, 'middle', 'alphabetic'], bottom: [cx, b + gap, 'middle', 'hanging'], left: [l - gap, cy, 'end', 'middle'], right: [r + gap, cy, 'start', 'middle'] }[node.place ?? 'center'];
}

function svgOf(node, key = '') {
    const drawn = svgOf1(node, key);
    if (node.pattern === undefined || node.pattern === 'none' || node.component === 'drawGroup' || node.component === 'drawText') return drawn;
    const over = svgOf1({ ...node, fill: undefined, stroke: undefined, ownFill: undefined, ownStroke: undefined }, key).replace(/fill="[^"]*" stroke="[^"]*"/, `fill="url(#${patternId(node)})" stroke="none"`);
    return drawn + over;
}

function svgOf1(node, key = '') {
    const kids = () => Object.entries(node.children ?? {}).map(([k, c]) => svgOf(c, k)).join('');
    switch (node.component) {
        case 'drawGroup': return `<g transform="translate(${node.x ?? 0} ${node.y ?? 0}) rotate(${node.rotate ?? 0}) scale(${node.scale ?? 1})">${kids()}</g>`;
        case 'rect': return `<rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" rx="${node.radius ?? 0}" ${look(node)}/>`;
        case 'circle': return `<circle cx="${node.cx}" cy="${node.cy}" r="${node.r}" ${look(node)}/>`;
        case 'ellipse': return `<ellipse cx="${node.cx}" cy="${node.cy}" rx="${node.rx}" ry="${node.ry}" ${look(node)}/>`;
        case 'polygon': return `<polygon points="${pts(node.points)}" ${look(node)}/>`;
        case 'polyline': return `<polyline points="${pts(node.points)}" ${look(node)}/>`;
        case 'line': return `<line x1="${node.points[0][0]}" y1="${node.points[0][1]}" x2="${node.points[1][0]}" y2="${node.points[1][1]}" ${look(node)}/>`;
        case 'path': return `<path d="${node.d}" fill-rule="evenodd" ${look(node)}/>`;
        case 'drawText': if (node.box && node.place) { const [x, y, a, bl] = placed(node); const [[x1, y1], [x2, y2]] = node.box; return `<rect x="${Math.min(x1, x2)}" y="${Math.min(y1, y2)}" width="${Math.abs(x2 - x1)}" height="${Math.abs(y2 - y1)}" fill="none" stroke="#f97316" stroke-width="0.5" stroke-dasharray="2 2"/><text x="${x}" y="${y}" text-anchor="${a}" dominant-baseline="${bl}" font-family="sans-serif" font-size="${node.fontSize}" fill="#ea580c">${esc(node._text || key)}</text>`; }
            return `<text x="${node.x}" y="${node.y}" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="${node.fontSize ?? 12}" font-weight="${node.weight ?? 400}" fill="${colour(node.fill)}">${esc(node._text ?? '')}</text>`;
        default: return `<text fill="red">${esc(node.component)}</text>`;
    }
}

const CELL = 200 * SCALE;
const cols = 5;
const cells = notation.parts.map((part, index) => {
    const x = (index % cols) * CELL + CELL / 2;
    const y = Math.floor(index / cols) * CELL + CELL / 2 - 10;
    return `<g transform="translate(${x} ${y}) scale(${SCALE})">${svgOf(part.tree)}</g><text x="${x}" y="${y + CELL / 2 - 4}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#9ca3af">${esc(part.name.split('.').pop())}</text>` +
        `<rect x="${x - CELL / 2}" y="${y - CELL / 2 + 10}" width="${CELL}" height="${CELL}" fill="none" stroke="#e5e7eb"/>`;
});
const height = Math.ceil(notation.parts.length / cols) * CELL;
const defs = [...patterns.values()].map((pattern) => pattern.def(pattern.id)).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * CELL}" height="${height}" viewBox="0 0 ${cols * CELL} ${height}"><defs>${defs}</defs><rect width="100%" height="100%" fill="#fff"/>${cells.join('')}</svg>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: cols * CELL, height } });
await page.setContent(`<body style="margin:0">${svg}</body>`);
writeFileSync(out, await page.screenshot({ fullPage: true }));
await browser.close();
console.log(`${notation.parts.length} shapes -> ${out}`);
