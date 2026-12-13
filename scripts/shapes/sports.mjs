// Sports: sport and fitness things as flat clip art for slides, posters and infographics. Each is two to five parts a
// duotone or tritone scheme colours apart: the thing's body, its other pieces, and the small details. Figures are generic:
// a round head and rounded limbs, no faces.
import { ROLE, box, dot, group, lines, notation, oval, paint, path, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const SOLID = paint.solid();

/** A rounded limb along the points, `w` wide: an outlined stroke (a border-coloured line under a surface-coloured one) */
function limb(points, w = 9) {
    const line = (stroke, width) => lines(points, { fill: 'transparent', stroke, strokeWidth: width, cap: 'round', join: 'round' });
    return group(0, 0, { edge: line(ROLE.border, w), core: line(ROLE.surface, w - 3) });
}

export default notation({
    key: 'sports',
    short: 'Sports',
    title: 'Sports and fitness',
    industries: ['sports', 'health', 'education'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['add clip art of a sport or workout to a slide', 'illustrate fitness, training or a game'],
    shapes: [
        symbol('runner', 'Runner', 'Draw a running person for speed or a race', [88, 80], {
            back: group(0, 0, {
                leg: limb([[2, 8], [-10, 22], [-27, 15]]),
                arm: limb([[9, -14], [-3, -5], [-11, -15]], 7.5)
            }),
            outline: limb([[2, 6], [9, -13]], 16),
            front: group(0, 0, {
                leg: limb([[2, 8], [21, 14], [13, 34]]),
                arm: limb([[9, -14], [20, -5], [28, -17]], 7.5)
            }),
            head: dot(9, BODY, { cx: 15, cy: -29 }),
            speed: path('M -40 -10 L -28 -10 M -44 0 L -26 0 M -40 10 L -30 10', ink)
        }, { layers: { back: 1, front: 1, head: 2, speed: 3 } }),
        symbol('dumbbell', 'Dumbbell', 'Draw a dumbbell for strength training', [88, 40], {
            bar: box(76, 6, BODY, { radius: 3 }),
            outline: group(0, 0, {
                innerL: box(10, 40, BODY, { cx: -22, radius: 3 }),
                outerL: box(8, 28, BODY, { cx: -31, radius: 3 }),
                innerR: box(10, 40, BODY, { cx: 22, radius: 3 }),
                outerR: box(8, 28, BODY, { cx: 31, radius: 3 })
            }),
            grip: path('M -10 -3 L -10 3 M -5 -3 L -5 3 M 0 -3 L 0 3 M 5 -3 L 5 3 M 10 -3 L 10 3', paint.line(1))
        }, { layers: { bar: 2, grip: 3 } }),
        symbol('racingBike', 'Racing bike', 'Draw a bike for cycling or a ride', [92, 56], {
            outline: group(0, 0, { back: dot(17, BODY, { cx: -28, cy: 10 }), front: dot(17, BODY, { cx: 28, cy: 10 }) }),
            frame: path('M -28 10 L -8 10 L 18 -12 L -14 -12 Z M -8 10 L -16 -20 M 28 10 L 16 -22 L 22 -24', paint.line(2.5)),
            parts: group(0, 0, {
                seat: box(14, 4, BODY, { cx: -16, cy: -22, radius: 2 }),
                hubs: path('M -28 10 L -28 10.1 M 28 10 L 28 10.1', paint.line(5)),
                crank: dot(4, BODY, { cx: -8, cy: 10 })
            })
        }, { layers: { frame: 2, parts: 3 } }),
        symbol('swimmer', 'Swimmer', 'Draw a swimmer for swimming or a pool', [88, 48], {
            outline: group(0, 0, {
                leg: box(26, 8, BODY, { cx: -26, cy: 2, radius: 4 }),
                torso: box(30, 12, BODY, { cx: -2, cy: 0, radius: 6 })
            }),
            arm: limb([[2, -3], [10, -20], [26, -16]], 7.5),
            head: dot(8, BODY, { cx: 21, cy: -1 }),
            water: path('M -44 6 Q -38 0 -32 6 Q -26 12 -20 6 Q -14 0 -8 6 Q -2 12 4 6 Q 10 0 16 6 Q 22 12 28 6 Q 34 0 40 6 Q 42 8 44 8 L 44 24 L -44 24 Z', BODY)
        }, { layers: { arm: 1, head: 2, water: 3 } }),
        symbol('stopwatch', 'Stopwatch', 'Draw a stopwatch for timing or a sprint', [60, 72], {
            crown: group(0, 0, {
                stem: box(8, 8, BODY, { cy: -30, radius: 1 }),
                button: box(18, 6, BODY, { cy: -35, radius: 3 }),
                side: group(0, 6, { lever: box(6, 8, BODY, { cy: -32, radius: 1.5 }) }, 45)
            }),
            outline: dot(28, BODY, { cy: 6 }),
            ticks: path('M 0 -16 L 0 -12 M 22 6 L 18 6 M 0 28 L 0 24 M -22 6 L -18 6', ink),
            hand: group(0, 0, { arm: segment([0, 6], [10, -6], paint.line(2)), pin: dot(2.5, SOLID, { cy: 6 }) })
        }, { layers: { crown: 2, ticks: 3, hand: 3 } }),
        symbol('whistle', 'Whistle', 'Draw a whistle for a coach, a referee or a start', [72, 44], {
            ring: dot(5, BODY, { cx: -21, cy: -13 }),
            outline: path('M 32 -14 L -6 -14 A 16 16 0 1 0 8.83 -4 L 32 -4 Z', BODY),
            details: group(0, 0, { slot: box(7, 4, BODY, { cx: 18, cy: -14, radius: 1 }), pea: dot(4.5, BODY, { cx: -6, cy: 3 }) }),
            sound: path('M 36 -20 L 42 -24 M 37 -9 L 44 -9', ink)
        }, { layers: { ring: 2, details: 3, sound: 3 } }),
        symbol('sportsGoal', 'Goal', 'Draw a goal with a net for scoring', [92, 60], {
            net: path('M -40 -26 L -32 -18 L 32 -18 L 40 -26 L 40 28 L -40 28 Z', { ...paint.sunken(), strokeWidth: 1 }),
            mesh: path('M -24 -18 L -24 28 M -12 -18 L -12 28 M 0 -18 L 0 28 M 12 -18 L 12 28 M 24 -18 L 24 28 M -36 -6 L 36 -6 M -38 6 L 38 6 M -40 18 L 40 18', paint.line(0.75)),
            outline: path('M -44 30 L -44 -30 L 44 -30 L 44 30 L 38 30 L 38 -24 L -38 -24 L -38 30 Z', BODY),
            ground: segment([-48, 30], [48, 30], ink)
        }, { layers: { net: 2, mesh: 3, ground: 3 } }),
        symbol('tennisRacket', 'Racket and ball', 'Draw a racket and ball for tennis or a match', [76, 80], {
            handle: group(0, 0, {
                throat: path('M -6 4 L 0 16 L 6 4', paint.line(3)),
                grip: box(9, 26, BODY, { cy: 28, radius: 3 })
            }, 30),
            outline: group(0, 0, { head: oval(34, 44, BODY, { cy: -18 }) }, 30),
            strings: group(0, 0, {
                across: path('M -14 -30 L 14 -30 M -16.5 -22 L 16.5 -22 M -16.5 -14 L 16.5 -14 M -15 -6 L 15 -6', paint.line(0.75)),
                down: path('M -8 -38 L -8 1 M 0 -40 L 0 4 M 8 -38 L 8 1', paint.line(0.75))
            }, 30),
            ball: group(24, 24, { body: dot(8, BODY), seam: path('M -6 -5 Q 0 0 -6 5 M 6 -5 Q 0 0 6 5', paint.line(1)) })
        }, { layers: { handle: 2, strings: 3, ball: 3 } }),
        symbol('kettlebell', 'Kettlebell', 'Draw a kettlebell for a workout', [56, 64], {
            handle: path('M -18 -8 L -18 -18 Q -18 -32 0 -32 Q 18 -32 18 -18 L 18 -8 L 11 -8 L 11 -17 Q 11 -25 0 -25 Q -11 -25 -11 -17 L -11 -8 Z', BODY),
            outline: path('M -16 30 C -34 18 -30 -12 0 -12 C 30 -12 34 18 16 30 Z', BODY),
            shine: path('M -16 4 Q -14 -4 -6 -6', ink)
        }, { layers: { handle: 2, shine: 3 } }),
        symbol('yogaPose', 'Yoga pose', 'Draw a person in a yoga pose on a mat', [80, 76], {
            mat: box(80, 6, BODY, { cy: 35, radius: 3 }),
            legs: path('M -30 32 Q -30 20 -16 18 L 16 18 Q 30 20 30 32 Z', BODY),
            outline: box(22, 30, BODY, { cy: 4, radius: 8 }),
            arms: group(0, 0, {
                left: limb([[-9, -7], [-20, 6], [-24, 17]], 7.5),
                right: limb([[9, -7], [20, 6], [24, 17]], 7.5)
            }),
            head: dot(9, BODY, { cy: -21 })
        }, { layers: { mat: 3, legs: 1, arms: 1, head: 2 } })
    ]
});
