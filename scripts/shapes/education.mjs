// Education shapes: flat clip art of school, study and graduation for lessons, course pages and school newsletters. Each
// is a body with its parts (a cap's tassel, a board's chalk) in the tone layers a duotone or tritone theme colours apart.
import { box, dot, group, notation, oval, paint, path, poly, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const SOLID = paint.solid();

/** A pencil standing on its end at the origin, `long` long, its point up */
function pencil(long) {
    return {
        shaft: box(7, long, BODY, { cy: -long / 2 }),
        point: poly([[-3.5, -long], [3.5, -long], [0, -long - 9]], BODY),
        lead: poly([[-1.2, -long - 5.5], [1.2, -long - 5.5], [0, -long - 9]], SOLID)
    };
}

export default notation({
    key: 'education',
    short: 'Education',
    title: 'Education and school',
    industries: ['education', 'training', 'publishing'],
    workTypes: ['lesson materials', 'course pages', 'school newsletters'],
    uses: ['illustrate school, study or learning', 'draw classroom clip art for a lesson or course'],
    shapes: [
        symbol('graduationCap', 'Graduation cap', 'Show a graduation, a degree or a course completed', [92, 56], {
            outline: path('M -24 -4 L -24 14 Q 0 26 24 14 L 24 -4 Z', BODY),
            board: poly([[0, -26], [44, -10], [0, 6], [-44, -10]], BODY),
            tassel: group(0, 0, {
                cord: path('M 0 -10 L 34 -4 L 34 12', paint.line(1.5)),
                end: poly([[31, 10], [37, 10], [39, 20], [29, 20]], BODY),
                button: dot(3, SOLID, { cy: -10 })
            })
        }, { layers: { board: 1, tassel: 3 } }),
        symbol('diploma', 'Diploma', 'Show a diploma, a certificate or an award', [100, 64], {
            outline: box(76, 52, BODY),
            rolls: group(0, 0, { left: box(9, 60, BODY, { cx: -42, radius: 4.5 }), right: box(9, 60, BODY, { cx: 42, radius: 4.5 }) }),
            lines: path('M -26 4 L 26 4 M -18 12 L 18 12', ink),
            seal: group(22, 18, {
                ribbons: path('M -4 2 L -8 14 L -3 11 L 0 15 L 0 4 Z M 4 2 L 8 14 L 3 11 L 0 15 L 0 4 Z', BODY),
                disc: dot(7, BODY)
            })
        }, { layers: { rolls: 1, lines: 2, seal: 3 }, texts: { name: text('the name on the diploma', [[-28, -20], [28, -2]]) } }),
        symbol('chalkboard', 'Chalkboard', 'Show a classroom board, a lesson or a lecture', [96, 72], {
            outline: box(92, 62, BODY, { cy: -4, radius: 3 }),
            board: box(82, 52, paint.sunken(), { cy: -4, radius: 1 }),
            tray: box(64, 5, BODY, { cy: 29.5, radius: 1.5 }),
            chalk: group(0, 0, { stick: box(10, 3, SOLID, { cx: -18, cy: 25.5, radius: 1 }), eraser: box(16, 6, BODY, { cx: 18, cy: 24, radius: 1.5 }) })
        }, { layers: { board: 2, tray: 1, chalk: 3 }, texts: { board: text('the words on the board', [[-36, -26], [36, 18]]) } }),
        symbol('openBook', 'Open book', 'Show reading, a textbook or a story', [100, 60], {
            outline: path('M -48 -18 L -48 26 C -32 21 -14 21 0 29 C 14 21 32 21 48 26 L 48 -18 Z', BODY),
            leftPage: path('M 0 -18 C -14 -27 -30 -27 -44 -22 L -44 21 C -30 16 -14 16 0 24 Z', BODY),
            rightPage: path('M 0 -18 C 14 -27 30 -27 44 -22 L 44 21 C 30 16 14 16 0 24 Z', BODY),
            spine: path('M 0 -18 L 0 24', ink)
        }, { layers: { leftPage: 2, rightPage: 2, spine: 3 }, texts: { leftPage: text('the left page', [[-38, -16], [-6, 12]]), rightPage: text('the right page', [[6, -16], [38, 12]]) } }),
        symbol('backpack', 'Backpack', 'Show a school bag, packing or going to school', [64, 84], {
            handle: path('M -10 -28 L -10 -36 Q -10 -40 -6 -40 L 6 -40 Q 10 -40 10 -36 L 10 -28', paint.line(3)),
            outline: box(52, 68, BODY, { cy: 6, radius: 14 }),
            flap: path('M -26 -8 Q -26 -28 -12 -28 L 12 -28 Q 26 -28 26 -8 Q 0 0 -26 -8 Z', BODY),
            pocket: group(0, 0, { pouch: box(34, 22, BODY, { cy: 24, radius: 6 }), zip: path('M -12 18 L 12 18', paint.line(1.5)), pull: box(4, 6, SOLID, { cx: 12, cy: 21, radius: 1 }) })
        }, { layers: { handle: 1, flap: 2, pocket: 3 } }),
        symbol('rulerSetSquare', 'Ruler and set square', 'Show geometry, measuring or technical drawing', [88, 72], {
            outline: group(0, 0, {
                outer: path('M -36 20 L -36 -34 L 18 20 Z', BODY),
                inner: path('M -28 12 L -28 -14 L -2 12 Z', { ...BODY, fill: '{color.surface.raised}' })
            }),
            ruler: box(84, 14, BODY, { cy: 27, radius: 1.5 }),
            ticks: path(Array.from({ length: 13 }, (_, index) => {
                const x = -36 + index * 6;
                return `M ${x} 20 L ${x} ${index % 2 === 0 ? 27 : 24}`;
            }).join(' '), paint.line(1.2))
        }, { layers: { ruler: 2, ticks: 3 } }),
        symbol('globeStand', 'Globe', 'Show geography, the world or world studies', [68, 88], {
            outline: dot(25, BODY, { cy: -10 }),
            grid: group(0, -10, {
                meridian: oval(20, 50, { ...ink, fill: 'transparent' }),
                axis: path('M 0 -25 L 0 25', ink),
                parallels: path('M -21.5 -12.5 L 21.5 -12.5 M -25 0 L 25 0 M -21.5 12.5 L 21.5 12.5', ink)
            }, 23),
            mount: group(0, 0, {
                arc: path('M 0 -41 A 31 31 0 0 0 0 21', paint.line(3)),
                stem: box(5, 16, BODY, { cy: 28 }),
                base: path('M -20 42 L -14 34 L 14 34 L 20 42 Z', BODY)
            })
        }, { layers: { grid: 3, mount: 2 } }),
        symbol('schoolBus', 'School bus', 'Show a school bus, a school trip or transport', [104, 64], {
            outline: path('M -50 18 L -50 -22 Q -50 -26 -46 -26 L 28 -26 Q 34 -26 34 -20 L 34 -6 L 46 -3 Q 52 -1.5 52 4 L 52 18 Z', BODY),
            windows: group(0, 0, Object.fromEntries([-44, -30, -16, -2].map((x, index) => [`w${String.fromCharCode(97 + index)}`, box(11, 12, BODY, { cx: x + 5.5, cy: -14, radius: 1.5 })]).concat([['door', box(10, 30, BODY, { cx: 21, cy: 2, radius: 1 })]]))),
            stripes: path('M -50 2 L 15 2 M -50 7 L 15 7 M 27 2 L 52 2', ink),
            wheels: group(0, 0, { rear: dot(9, BODY, { cx: -30, cy: 20 }), front: dot(9, BODY, { cx: 38, cy: 20 }), rearHub: dot(3, SOLID, { cx: -30, cy: 20 }), frontHub: dot(3, SOLID, { cx: 38, cy: 20 }) })
        }, { layers: { windows: 2, stripes: 3, wheels: 1 } }),
        symbol('appleOnBooks', 'Apple on books', 'Show a teacher, a class or a school day', [72, 84], {
            outline: group(0, 0, {
                bottom: box(64, 13, BODY, { cy: 34, radius: 2 }),
                middle: box(56, 11, BODY, { cx: 3, cy: 22, radius: 2 }),
                top: box(60, 11, BODY, { cx: -2, cy: 11, radius: 2 })
            }),
            pages: path('M 26 30 L 30 30 M 26 34 L 30 34 M 26 38 L 30 38 M -22 19 L -24 19 M -22 22 L -24 22 M -22 25 L -24 25 M 22 8 L 26 8 M 22 11 L 26 11 M 22 14 L 26 14', ink),
            apple: path('M 0 -26 C -8 -32 -22 -28 -20 -14 C -18 -4 -8 4 0 1 C 8 4 18 -4 20 -14 C 22 -28 8 -32 0 -26 Z', BODY),
            leaf: group(0, 0, { stem: path('M 0 -26 Q 0 -34 4 -38', paint.line(2)), blade: path('M 3 -32 C 6 -42 16 -42 18 -38 C 14 -32 8 -30 3 -32 Z', BODY) })
        }, { layers: { pages: 1, apple: 2, leaf: 3 } }),
        symbol('pencilCup', 'Pencil cup', 'Show stationery, art class or drawing supplies', [60, 92], {
            pencils: group(0, 8, {
                left: group(-10, 0, pencil(40), -16),
                middle: group(0, 0, pencil(46)),
                right: group(10, 0, pencil(36), 18)
            }),
            outline: path('M -22 4 L 22 4 L 18 42 Q 18 44 16 44 L -16 44 Q -18 44 -18 42 Z', BODY),
            rim: path('M -22 4 L 22 4 L 21.5 10 L -21.5 10 Z', BODY)
        }, { layers: { pencils: 2, rim: 3 } })
    ]
});
