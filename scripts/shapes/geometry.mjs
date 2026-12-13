// Complex shapes: the general geometry a drawing tool offers beside its boxes: stars, regular polygons, block arrows,
// callouts, banners and picture shapes such as a cloud, a heart or a gear. Each is one outline that holds its text.
import { notation, paint, path, poly, regular, shape } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const round = (value) => Math.round(value * 100) / 100;

/** A star of `points` points between radii `outer` and `inner`, the first point straight up */
function star(points, outer, inner) {
    return Array.from({ length: points * 2 }, (_, index) => {
        const r = index % 2 === 0 ? outer : inner;
        const angle = ((index * 180) / points - 90) * (Math.PI / 180);
        return [r * Math.cos(angle), r * Math.sin(angle)];
    });
}

/** A gear outline of `teeth` square teeth between radii `root` and `tip` */
function gear(teeth, root, tip) {
    const step = (Math.PI * 2) / teeth;
    const at = (r, angle) => `${round(r * Math.cos(angle))} ${round(r * Math.sin(angle))}`;
    let d = '';
    for (let index = 0; index < teeth; index += 1) {
        const a = index * step - Math.PI / 2;
        d += `${index === 0 ? 'M' : 'L'} ${at(root, a - step / 2)} L ${at(root, a - step / 4)} L ${at(tip, a - step / 5)} L ${at(tip, a + step / 5)} L ${at(root, a + step / 4)} `;
    }
    return `${d}Z`;
}

/** A shape whose one outline holds its text */
const filled = (name, words, purpose, size, outline, more = {}) => shape(name, words, purpose, size, { outline: { ...outline, ...BODY } }, more);
const polygon = (name, words, purpose, size, points, more) => filled(name, words, purpose, size, poly(points), more);
const outlined = (name, words, purpose, size, d, more) => filled(name, words, purpose, size, path(d), more);

export default notation({
    key: 'geometry',
    short: 'Complex shape',
    title: 'Complex shapes',
    industries: ['all'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['draw an infographic or illustration', 'add stars, arrows, callouts and banners to a picture'],
    shapes: [
        polygon('star5', 'Star', 'Draw a five-pointed star', [80, 76], star(5, 40, 17), { labelAt: [0, 4] }),
        polygon('star6', 'Six-pointed star', 'Draw a six-pointed star', [80, 80], star(6, 40, 23)),
        polygon('burst', 'Burst', 'Draw a burst that calls out a new thing', [96, 96], star(12, 48, 36)),
        polygon('triangle', 'Triangle', 'Draw an equilateral triangle', [80, 70], [[0, -35], [40, 35], [-40, 35]], { labelAt: [0, 12] }),
        polygon('pentagon', 'Pentagon', 'Draw a regular pentagon', [80, 76], regular(5, 40), { labelAt: [0, 4] }),
        polygon('hexagon', 'Hexagon', 'Draw a regular hexagon', [92, 80], regular(6, 46, 30)),
        polygon('octagon', 'Octagon', 'Draw a regular octagon', [84, 84], regular(8, 44, 22.5)),
        polygon('trapezoid', 'Trapezoid', 'Draw a trapezoid', [96, 56], [[-30, -28], [30, -28], [48, 28], [-48, 28]]),
        polygon('arrowRight', 'Block arrow', 'Draw a block arrow pointing the way', [104, 56], [[-52, -14], [16, -14], [16, -28], [52, 0], [16, 28], [16, 14], [-52, 14]], { labelAt: [-8, 0] }),
        polygon('arrowBoth', 'Double arrow', 'Draw a block arrow pointing both ways', [120, 56], [[-60, 0], [-30, -28], [-30, -14], [30, -14], [30, -28], [60, 0], [30, 28], [30, 14], [-30, 14], [-30, 28]]),
        polygon('arrowUp', 'Up arrow', 'Draw a block arrow pointing up', [56, 96], [[0, -48], [28, -12], [14, -12], [14, 48], [-14, 48], [-14, -12], [-28, -12]], { labelAt: [0, 16], labelRotate: -90 }),
        polygon('chevron', 'Chevron', 'Draw a chevron for a step in a sequence', [104, 52], [[-52, -26], [32, -26], [52, 0], [32, 26], [-52, 26], [-32, 0]]),
        outlined('callout', 'Callout', 'Draw a speech callout pointing at something', [104, 72], 'M -52 -36 L 52 -36 L 52 16 L -8 16 L -28 36 L -24 16 L -52 16 Z', { labelAt: [0, -10] }),
        outlined('roundCallout', 'Round callout', 'Draw a rounded speech bubble', [104, 76], 'M -10 24 C -44 24 -52 8 -52 -6 C -52 -24 -30 -38 0 -38 C 30 -38 52 -24 52 -6 C 52 12 30 24 4 24 L -22 38 Z', { labelAt: [0, -7] }),
        shape('thoughtBubble', 'Thought bubble', 'Draw a thought bubble', [104, 84], {
            outline: { ...path('M -34 10 C -54 10 -54 -16 -36 -18 C -36 -38 -8 -42 2 -28 C 14 -42 42 -36 40 -18 C 56 -14 52 12 34 12 C 28 24 -2 26 -10 14 C -18 22 -34 20 -34 10 Z'), ...BODY },
            dots: { ...path('M -36 26 A 5 5 0 1 0 -26 26 A 5 5 0 1 0 -36 26 Z M -46 38 A 3 3 0 1 0 -40 38 A 3 3 0 1 0 -46 38 Z'), ...BODY }
        }, { labelAt: [0, -6] }),
        shape('banner', 'Banner', 'Draw a ribbon banner for a title', [128, 52], {
            ends: { ...path('M -44 -6 L -64 -6 L -54 8 L -64 22 L -36 22 L -36 16 L -44 16 Z M 44 -6 L 64 -6 L 54 8 L 64 22 L 36 22 L 36 16 L 44 16 Z'), ...BODY },
            outline: { ...path('M -44 -16 L 44 -16 L 44 16 L -44 16 Z'), ...BODY }
        }, { labelAt: [0, 0] }),
        outlined('gear', 'Gear', 'Draw a gear for settings or machinery', [88, 88], `${gear(10, 34, 44)} M 0 -14 A 14 14 0 1 0 0 14 A 14 14 0 1 0 0 -14 Z`, { label: 'below', labelAt: [0, 56] }),
        outlined('cloud', 'Cloud', 'Draw a cloud', [112, 72], 'M -32 30 C -54 30 -58 4 -40 -2 C -44 -24 -16 -34 -4 -18 C 4 -38 40 -36 40 -10 C 58 -10 60 30 36 30 Z'),
        outlined('heart', 'Heart', 'Draw a heart', [88, 80], 'M 0 36 C -30 14 -44 2 -44 -16 C -44 -32 -30 -40 -18 -40 C -8 -40 -2 -34 0 -28 C 2 -34 8 -40 18 -40 C 30 -40 44 -32 44 -16 C 44 2 30 14 0 36 Z', { labelAt: [0, -8] }),
        polygon('cross', 'Cross', 'Draw a plus-shaped cross', [80, 80], [[-14, -40], [14, -40], [14, -14], [40, -14], [40, 14], [14, 14], [14, 40], [-14, 40], [-14, 14], [-40, 14], [-40, -14], [-14, -14]]),
        outlined('crescent', 'Crescent', 'Draw a crescent moon', [72, 80], 'M 10 -40 A 40 40 0 1 0 10 40 A 48 48 0 0 1 10 -40 Z', { labelAt: [-14, 0] }),
        polygon('lightning', 'Lightning bolt', 'Draw a lightning bolt for power or speed', [64, 96], [[8, -48], [-26, 6], [-2, 6], [-10, 48], [26, -10], [2, -10], [14, -48]], { label: 'below', labelAt: [0, 60] }),
        outlined('ring', 'Ring', 'Draw a ring with a hole', [84, 84], 'M 0 -42 A 42 42 0 1 1 0 42 A 42 42 0 1 1 0 -42 Z M 0 -24 A 24 24 0 1 0 0 24 A 24 24 0 1 0 0 -24 Z', { label: 'below', labelAt: [0, 54] }),
        outlined('plaque', 'Plaque', 'Draw a plaque with cut corners for a title', [112, 56], 'M -44 -28 L 44 -28 A 12 12 0 0 0 56 -16 L 56 16 A 12 12 0 0 0 44 28 L -44 28 A 12 12 0 0 0 -56 16 L -56 -16 A 12 12 0 0 0 -44 -28 Z'),
        shape('cube', 'Cube', 'Draw a cube in three quarter view', [84, 88], {
            outline: { ...path('M -30 -26 L 6 -26 L 6 34 L -30 34 Z'), ...BODY },
            top: { ...path('M -30 -26 L 6 -26 L 34 -42 L -2 -42 Z'), ...BODY },
            side: { ...path('M 6 -26 L 34 -42 L 34 18 L 6 34 Z'), ...BODY }
        }, { labelAt: [-12, 4], layers: { side: 3 } }),
        outlined('teardrop', 'Teardrop', 'Draw a teardrop or map pin', [64, 92], 'M 0 46 C -12 26 -32 6 -32 -14 C -32 -32 -18 -46 0 -46 C 18 -46 32 -32 32 -14 C 32 6 12 26 0 46 Z', { labelAt: [0, -12] })
    ]
});
