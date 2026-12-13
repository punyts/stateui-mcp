// Animals: friendly flat clip art of pets, farm animals and small creatures, drawn from the side, for slides, lessons
// and children's pages. Each is a body with its other parts (an ear, a wing, spots) and small details (eyes, a nose).
import { box, dot, group, notation, oval, paint, path, poly, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const SOLID = paint.solid();

/** Four legs as rounded posts of width w from y `top` to `bottom`, at the x positions given */
function legs(xs, top, bottom, w = 7) {
    return Object.fromEntries(xs.map((x, index) => [`leg${String.fromCharCode(97 + index)}`, box(w, bottom - top, BODY, { cx: x, cy: (top + bottom) / 2, radius: w / 2 - 0.5 })]));
}

/** A band of the ellipse rx × ry centred on the origin, between x1 and x2 */
function band(rx, ry, x1, x2) {
    const y = (x) => Math.round(ry * Math.sqrt(1 - (x / rx) ** 2) * 10) / 10;
    return `M ${x1} ${-y(x1)} A ${rx} ${ry} 0 0 1 ${x2} ${-y(x2)} L ${x2} ${y(x2)} A ${rx} ${ry} 0 0 1 ${x1} ${y(x1)} Z`;
}

export default notation({
    key: 'animals',
    short: 'Animals',
    title: 'Animals',
    industries: ['education', 'pets', 'agriculture'],
    workTypes: ['children\'s pages', 'nature lessons', 'pet care leaflets'],
    uses: ['illustrate a pet, a farm animal or wildlife', 'add a friendly animal picture to a page'],
    shapes: [
        symbol('dog', 'Dog', 'Show a dog for pets, walks or a vet', [92, 64], {
            outline: group(-2, 2, {
                tail: path('M -30 -4 C -38 -8 -40 -18 -36 -24', paint.line(4)),
                ...legs([-24, -14, 6, 16], 6, 28),
                body: box(52, 24, BODY, { cx: -4, cy: 0, radius: 12 }),
                head: dot(13, BODY, { cx: 26, cy: -14 }),
                snout: box(16, 12, BODY, { cx: 38, cy: -9, radius: 6 })
            }),
            ear: group(-2, 2, { flap: path('M 18 -26 C 10 -24 8 -12 12 -4 C 16 -2 22 -10 23 -18 Z', BODY) }),
            face: group(-2, 2, { eye: dot(2, SOLID, { cx: 29, cy: -18 }), nose: dot(3, SOLID, { cx: 45, cy: -11 }) })
        }, { layers: { ear: 2, face: 3 } }),
        symbol('cat', 'Cat', 'Show a cat for pets or a home', [88, 70], {
            outline: group(-2, 4, {
                tail: path('M -28 -2 C -42 -6 -44 -26 -34 -32', paint.line(4)),
                ...legs([-22, -13, 6, 15], 6, 26, 6),
                body: box(50, 22, BODY, { cx: -4, cy: 0, radius: 11 }),
                head: dot(12, BODY, { cx: 26, cy: -14 })
            }),
            ears: group(-2, 4, { back: poly([[16, -21], [17, -35], [26, -25]], BODY), front: poly([[27, -26], [35, -34], [37, -19]], BODY) }),
            face: group(-2, 4, {
                eye: oval(3, 5, SOLID, { cx: 30, cy: -16 }),
                nose: dot(1.8, SOLID, { cx: 37.5, cy: -11 }),
                whiskers: path('M 34 -9 L 44 -11 M 34 -7 L 44 -5', ink)
            })
        }, { layers: { ears: 2, face: 3 } }),
        symbol('bird', 'Bird', 'Show a bird for nature, song or freedom', [80, 64], {
            outline: group(0, -2, {
                tail: poly([[-20, 0], [-38, -10], [-36, 4], [-20, 8]], BODY),
                body: oval(46, 34, BODY, { cx: -2, cy: 4 }),
                head: dot(13, BODY, { cx: 16, cy: -12 })
            }),
            wing: group(0, -2, { wing: path('M -16 0 C -6 -8 10 -4 10 6 C 2 14 -12 12 -16 0 Z', BODY) }),
            beak: group(0, -2, { beak: poly([[27, -15], [38, -11], [27, -7]], BODY), eye: dot(2, SOLID, { cx: 19, cy: -15 }) }),
            legs: group(0, -2, { legs: path('M -6 20 L -8 32 M -12 32 L -3 32 M 4 20 L 4 32 M 0 32 L 9 32', paint.line(2)) })
        }, { layers: { wing: 2, beak: 3, legs: 3 } }),
        symbol('fish', 'Fish', 'Show a fish for the sea, fishing or a pet', [88, 52], {
            outline: group(2, 0, {
                tail: poly([[-24, 0], [-44, -16], [-38, 0], [-44, 16]], BODY),
                body: path('M -28 0 C -16 -22 18 -24 32 0 C 18 24 -16 22 -28 0 Z', BODY)
            }),
            fins: group(2, 0, {
                top: path('M -8 -16 C -2 -26 10 -26 14 -17 Z', BODY),
                bottom: path('M -8 15 C -4 23 4 24 8 16 Z', BODY)
            }),
            details: group(2, 0, {
                gill: path('M 12 -10 C 16 -4 16 4 12 10', ink),
                eye: dot(4, BODY, { cx: 22, cy: -4 }),
                pupil: dot(2, SOLID, { cx: 23, cy: -4 })
            })
        }, { layers: { fins: 2, details: 3 } }),
        symbol('horse', 'Horse', 'Show a horse for riding, a farm or strength', [96, 88], {
            tail: group(-2, 4, { tail: path('M -32 -8 C -42 -6 -46 10 -42 24 C -38 16 -36 6 -30 0 Z', BODY) }),
            outline: group(-2, 4, {
                ...legs([-26, -17, 6, 15], 6, 38, 6),
                body: box(52, 24, BODY, { cx: -6, cy: 0, radius: 12 }),
                ear: poly([[27, -38], [29, -48], [33, -39]], BODY),
                head: path('M 8 -10 L 21 -34 C 24 -41 32 -43 37 -38 L 49 -22 C 52 -17 47 -12 42 -14 L 32 -21 L 22 -2 Z', BODY)
            }),
            mane: group(-2, 4, { mane: path('M 22 -38 C 14 -30 10 -20 6 -8 L 12 -8 C 15 -18 19 -27 25 -34 Z', BODY) }),
            details: group(-2, 4, {
                eye: dot(2, SOLID, { cx: 33, cy: -32 }),
                hooves: path('M -29 38 L -23 38 M -20 38 L -14 38 M 3 38 L 9 38 M 12 38 L 18 38', paint.line(3))
            })
        }, { layers: { tail: 2, mane: 2, details: 3 } }),
        symbol('cow', 'Cow', 'Show a cow for a farm, dairy or the countryside', [100, 72], {
            outline: group(-2, 4, {
                tail: path('M -36 -10 C -42 -4 -42 6 -40 14', ink),
                tuft: dot(3, BODY, { cx: -40, cy: 16 }),
                ...legs([-29, -19, 8, 17], 8, 30),
                body: box(60, 30, BODY, { cx: -6, cy: 0, radius: 9 }),
                ear: oval(12, 6, BODY, { cx: 22, cy: -22 }),
                head: box(22, 26, BODY, { cx: 34, cy: -14, radius: 9 })
            }),
            spots: group(-2, 4, {
                back: path('M -26 -15 C -28 -6 -18 -2 -12 -8 C -8 -12 -9 -15 -11 -15 Z', BODY),
                side: path('M 0 -4 C 6 -10 16 -6 14 2 C 12 10 2 10 0 4 Z', BODY)
            }),
            face: group(-2, 4, {
                horns: path('M 28 -27 C 26 -32 27 -35 30 -36 M 40 -27 C 42 -32 41 -35 38 -36', paint.line(2.5)),
                muzzle: box(22, 11, BODY, { cx: 36, cy: -4, radius: 5 }),
                eye: dot(2, SOLID, { cx: 37, cy: -18 }),
                nostril: dot(1.5, SOLID, { cx: 41, cy: -4 })
            })
        }, { layers: { spots: 2, face: 3 } }),
        symbol('bee', 'Bee', 'Show a bee for work, gardens or honey', [84, 64], {
            wings: group(-2, 2, {
                back: group(-6, -16, { wing: oval(16, 26, BODY) }, -25),
                front: group(6, -16, { wing: oval(16, 26, BODY) }, 25)
            }),
            outline: group(-2, 2, {
                sting: poly([[-21, -3], [-30, 0], [-21, 3]], BODY),
                body: oval(44, 30, BODY),
                head: dot(10, BODY, { cx: 26, cy: 0 })
            }),
            stripes: group(-2, 2, { a: path(band(22, 15, -12, -5), SOLID), b: path(band(22, 15, 3, 10), SOLID) }),
            face: group(-2, 2, {
                eye: dot(2, SOLID, { cx: 30, cy: -2 }),
                antennae: path('M 26 -10 C 26 -18 30 -22 34 -22 M 30 -9 C 32 -15 37 -17 40 -16', ink)
            })
        }, { layers: { wings: 2, stripes: 3, face: 3 } }),
        symbol('butterfly', 'Butterfly', 'Show a butterfly for change, spring or growth', [84, 68], {
            outline: group(0, 2, {
                upperRight: path('M 2 -4 C 10 -30 40 -36 38 -14 C 36 -2 18 2 2 0 Z', BODY),
                upperLeft: path('M -2 -4 C -10 -30 -40 -36 -38 -14 C -36 -2 -18 2 -2 0 Z', BODY),
                lowerRight: path('M 2 2 C 18 4 32 12 26 24 C 20 32 6 26 2 6 Z', BODY),
                lowerLeft: path('M -2 2 C -18 4 -32 12 -26 24 C -20 32 -6 26 -2 6 Z', BODY)
            }),
            body: group(0, 2, {
                body: box(6, 36, BODY, { cy: 2, radius: 3 }),
                head: dot(4, BODY, { cy: -19 }),
                antennae: path('M -1 -22 C -4 -28 -8 -31 -12 -31 M 1 -22 C 4 -28 8 -31 12 -31', ink)
            }),
            spots: group(0, 2, { a: dot(4, BODY, { cx: 24, cy: -16 }), b: dot(4, BODY, { cx: -24, cy: -16 }), c: dot(2.5, BODY, { cx: 18, cy: 16 }), d: dot(2.5, BODY, { cx: -18, cy: 16 }) })
        }, { layers: { body: 2, spots: 3 } }),
        symbol('pawPrint', 'Paw print', 'Show a paw print for pets or a trail', [64, 64], {
            outline: path('M 0 6 C 12 6 22 18 20 24 C 18 31 8 30 0 28 C -8 30 -18 31 -20 24 C -22 18 -12 6 0 6 Z', BODY),
            toes: group(0, 0, {
                a: group(-21, -2, { toe: oval(11, 15, BODY) }, -25),
                b: group(-8, -18, { toe: oval(12, 16, BODY) }, -8),
                c: group(8, -18, { toe: oval(12, 16, BODY) }, 8),
                d: group(21, -2, { toe: oval(11, 15, BODY) }, 25)
            })
        }),
        symbol('turtle', 'Turtle', 'Show a turtle for patience or a slow pace', [96, 56], {
            limbs: group(0, 0, {
                back: oval(12, 16, BODY, { cx: -20, cy: 14 }),
                front: oval(12, 16, BODY, { cx: 18, cy: 14 }),
                tail: poly([[-30, 6], [-40, 10], [-30, 10]], BODY),
                head: path('M 26 4 L 30 -6 C 34 -14 48 -12 48 -2 C 48 6 40 8 34 6 Z', BODY)
            }),
            outline: path('M -34 6 C -32 -26 28 -26 30 6 Z', BODY),
            rim: box(68, 6, BODY, { cx: -3, cy: 8, radius: 3 }),
            pattern: group(0, 0, { plates: path('M -18 5 L -14 -8 L 6 -8 L 10 5 M -14 -8 L -8 -17 M 6 -8 L 0 -17 M -27 -4 L -14 -8 M 6 -8 L 22 -4', ink), eye: dot(2, SOLID, { cx: 41, cy: -4 }) })
        }, { layers: { limbs: 2, rim: 2, pattern: 3 } })
    ]
});
