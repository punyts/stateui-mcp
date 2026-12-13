// Objects: everyday things as flat clip art for slides, posters and infographics. Each is two to four parts a duotone or
// tritone scheme colours apart: the object's body, its other pieces, and the details (a filament, a flame, steam).
import { box, dot, group, notation, oval, paint, path, poly, segment, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const SOLID = paint.solid();
const round = (value) => Math.round(value * 2) / 2;

/** A five-pointed star of outer radius r and inner radius `inner`, centred on [cx, cy] */
function star(r, inner, cx = 0, cy = 0) {
    return Array.from({ length: 10 }, (_, index) => {
        const angle = (index * 36 - 90) * (Math.PI / 180);
        const radius = index % 2 === 0 ? r : inner;
        return [round(cx + radius * Math.cos(angle)), round(cy + radius * Math.sin(angle))];
    });
}

export default notation({
    key: 'objects',
    short: 'Object',
    title: 'Objects',
    industries: ['all'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['add clip art of an everyday object to a slide', 'illustrate an idea with a simple object picture'],
    shapes: [
        symbol('lightbulb', 'Lightbulb', 'Draw a lightbulb for an idea', [48, 76], {
            outline: path('M -10 16 L -10 10 C -10 4 -22 -2 -22 -14 A 22 22 0 1 1 22 -14 C 22 -2 10 4 10 10 L 10 16 Z', BODY),
            base: group(0, 0, {
                cap: path('M -11 16 L 11 16 L 11 30 Q 11 36 4 37 L -4 37 Q -11 36 -11 30 Z', BODY),
                threads: path('M -11 22 L 11 22 M -11 28 L 11 28', ink)
            }),
            filament: path('M -5 10 L -5 -6 L -2.5 -12 L 0 -6 L 2.5 -12 L 5 -6 L 5 10', ink)
        }, { layers: { filament: 3 } }),
        symbol('rocket', 'Rocket', 'Draw a rocket for a launch or fast growth', [56, 96], {
            flame: path('M -9 24 Q -10 36 0 48 Q 10 36 9 24 Z', BODY),
            fins: path('M -13 0 L -26 16 L -26 30 L -13 22 Z M 13 0 L 26 16 L 26 30 L 13 22 Z', BODY),
            outline: path('M 0 -44 C 12 -32 14 -16 14 0 L 14 24 L -14 24 L -14 0 C -14 -16 -12 -32 0 -44 Z', BODY),
            window: dot(6.5, BODY, { cy: -12 })
        }, { layers: { flame: 3 } }),
        symbol('trophy', 'Trophy', 'Draw a trophy cup for a win or an award', [68, 64], {
            handles: path('M -19 -24 C -32 -24 -32 -6 -12 -4 M 19 -24 C 32 -24 32 -6 12 -4', paint.line(3)),
            outline: group(0, 0, {
                stem: box(8, 12, BODY, { cy: 14 }),
                plinth: box(32, 9, BODY, { cy: 24.5, radius: 2 }),
                cup: path('M -20 -32 L 20 -32 L 20 -16 C 20 0 10 8 0 8 C -10 8 -20 0 -20 -16 Z', BODY)
            }),
            star: poly(star(8, 3.5, 0, -14), BODY)
        }, { layers: { handles: 2, star: 3 } }),
        symbol('giftBox', 'Gift box', 'Draw a wrapped gift box for a present or reward', [64, 64], {
            outline: group(0, 0, {
                box: box(52, 36, BODY, { cy: 14 }),
                lid: box(60, 12, BODY, { cy: -10, radius: 2 })
            }),
            ribbon: box(10, 48, BODY, { cy: 8 }),
            bow: path('M 0 -16 C -6 -30 -22 -32 -18 -21 C -16 -16 -6 -16 0 -16 Z M 0 -16 C 6 -30 22 -32 18 -21 C 16 -16 6 -16 0 -16 Z', BODY)
        }, { layers: { bow: 3 } }),
        symbol('padlock', 'Padlock', 'Draw a padlock for security or privacy', [48, 66], {
            shackle: path('M -16 -2 L -16 -16 A 16 16 0 0 1 16 -16 L 16 -2 L 10 -2 L 10 -16 A 10 10 0 0 0 -10 -16 L -10 -2 Z', BODY),
            outline: box(48, 36, BODY, { cy: 14, radius: 5 }),
            keyhole: group(0, 0, { hole: dot(4, SOLID, { cy: 10 }), slot: box(3.5, 10, SOLID, { cy: 16, radius: 1.5 }) })
        }, { layers: { keyhole: 3 } }),
        symbol('key', 'Key', 'Draw a key for access or a solution', [88, 32], {
            blade: path('M -18 -4 L 44 -4 L 44 10 L 38 10 L 38 4 L 34 4 L 34 12 L 28 12 L 28 4 L -18 4 Z', BODY),
            outline: group(0, 0, { bow: dot(14, BODY, { cx: -30 }), hole: dot(5, BODY, { cx: -34 }) }),
            grip: path('M -24 -8 L -24 8', ink)
        }, { layers: { grip: 3 } }),
        symbol('magnifier', 'Magnifier', 'Draw a magnifying glass for search or review', [64, 64], {
            handle: group(19, 19, { grip: box(26, 9, BODY, { radius: 3 }) }, 45),
            outline: dot(20, BODY, { cx: -8, cy: -8 }),
            glare: path('M -20 -12 A 12 12 0 0 1 -12 -20', ink)
        }, { layers: { glare: 3 } }),
        symbol('alarmClock', 'Alarm clock', 'Draw an alarm clock for time or a deadline', [72, 68], {
            bells: group(0, 0, {
                left: group(-20, -24, { dome: path('M -10 0 A 10 10 0 0 1 10 0 Z', BODY) }, -40),
                right: group(20, -24, { dome: path('M -10 0 A 10 10 0 0 1 10 0 Z', BODY) }, 40),
                legs: path('M -15 20 L -22 32 M 15 20 L 22 32', paint.line(3))
            }),
            outline: dot(26, BODY),
            hands: group(0, 0, { arms: path('M 0 -16 L 0 0 L 11 6', ink), pin: dot(2, SOLID) })
        }, { layers: { hands: 3 } }),
        symbol('hourglass', 'Hourglass', 'Draw an hourglass for time running out', [48, 80], {
            glass: path('M -16 -32 L 16 -32 C 16 -14 4 -6 4 0 C 4 6 16 14 16 32 L -16 32 C -16 14 -4 6 -4 0 C -4 -6 -16 -14 -16 -32 Z', BODY),
            sand: group(0, 0, {
                top: path('M -10 -16 L 10 -16 C 7 -10 2 -6 0 -4 C -2 -6 -7 -10 -10 -16 Z', BODY),
                pile: path('M -14.5 32 C -12 24 -4 20 0 18 C 4 20 12 24 14.5 32 Z', BODY),
                stream: segment([0, -4], [0, 18], paint.line(1))
            }),
            outline: group(0, 0, {
                posts: path('M -20 -32 L -20 32 M 20 -32 L 20 32', paint.line(2.5)),
                top: box(48, 7, BODY, { cy: -35, radius: 2 }),
                bottom: box(48, 7, BODY, { cy: 35, radius: 2 })
            })
        }, { layers: { sand: 3 } }),
        symbol('briefcase', 'Briefcase', 'Draw a briefcase for work or business', [76, 56], {
            handle: path('M -12 -18 L -12 -24 Q -12 -28 -8 -28 L 8 -28 Q 12 -28 12 -24 L 12 -18 L 7 -18 L 7 -23 L -7 -23 L -7 -18 Z', BODY),
            outline: box(76, 44, BODY, { cy: 6, radius: 5 }),
            clasp: group(0, 0, { seam: path('M -38 4 L -8 4 M 8 4 L 38 4', ink), lock: box(14, 10, BODY, { cy: 4, radius: 2 }) })
        }, { layers: { clasp: 3 } }),
        symbol('coffeeCup', 'Coffee cup', 'Draw a cup of coffee for a break', [64, 76], {
            saucer: path('M -32 24 Q -32 31 -20 31 L 20 31 Q 32 31 32 24 Z', BODY),
            outline: group(0, 0, {
                handle: path('M 17 -10 C 32 -10 32 12 15 12 L 15.5 7 C 25 7 25 -5 17.5 -5 Z', BODY),
                cup: path('M -22 -16 L 18 -16 L 15 14 Q 14 24 4 24 L -8 24 Q -18 24 -19 14 Z', BODY)
            }),
            steam: path('M -10 -22 C -14 -28 -6 -32 -10 -38 M 2 -22 C -2 -28 6 -32 2 -38', ink)
        }, { layers: { steam: 3 } }),
        symbol('bookStack', 'Book stack', 'Draw a stack of books for study or learning', [70, 44], {
            outline: group(0, 0, {
                bottom: box(64, 14, BODY, { cy: 14, radius: 2 }),
                middle: box(56, 14, BODY, { cx: 4, cy: 0, radius: 2 }),
                top: box(60, 14, BODY, { cx: -3, cy: -14, radius: 2 })
            }),
            pages: group(0, 0, {
                bottom: box(6, 9, BODY, { cx: 27, cy: 14, radius: 1 }),
                middle: box(6, 9, BODY, { cx: 27, cy: 0, radius: 1 }),
                top: box(6, 9, BODY, { cx: 22, cy: -14, radius: 1 })
            }),
            bands: path('M -22 7 L -22 21 M -16 -7 L -16 7 M -25 -21 L -25 -7', paint.line(3))
        }, { layers: { bands: 3 } }),
        symbol('pencil', 'Pencil', 'Draw a pencil for writing or editing', [64, 64], {
            eraser: group(0, 0, { end: path('M -28 -7 L -36 -7 Q -40 -7 -40 -3 L -40 3 Q -40 7 -36 7 L -28 7 Z', BODY) }, -45),
            outline: group(0, 0, { shaft: box(54, 14, BODY, { cx: -1 }), grain: segment([-28, 0], [26, 0], ink) }, -45),
            tip: group(0, 0, { wood: poly([[26, -7], [42, 0], [26, 7]], BODY) }, -45),
            lead: group(0, 0, { point: poly([[36.5, -2.4], [42, 0], [36.5, 2.4]], SOLID) }, -45)
        }, { layers: { eraser: 3, lead: 3 } }),
        symbol('megaphone', 'Megaphone', 'Draw a megaphone for an announcement', [80, 60], {
            grip: group(0, 0, {
                handle: path('M -14 6 L -10 26 L -3 26 L -5 4 Z', BODY),
                end: box(12, 22, BODY, { cx: -30, radius: 3 })
            }),
            outline: poly([[-26, -10], [18, -28], [18, 28], [-26, 10]], BODY),
            mouth: oval(10, 56, BODY, { cx: 18 }),
            sound: path('M 28 -10 Q 32 0 28 10 M 34 -18 Q 40 0 34 18', ink)
        }, { layers: { sound: 3 } }),
        symbol('camera', 'Camera', 'Draw a camera for photos or a shoot', [76, 56], {
            outline: group(0, 0, {
                bump: path('M -14 -20 L -10 -28 L 10 -28 L 14 -20 Z', BODY),
                body: box(76, 48, BODY, { cy: 4, radius: 6 })
            }),
            lens: dot(16, BODY, { cy: 6 }),
            glass: group(0, 0, { inner: dot(8, BODY, { cy: 6 }), flash: box(10, 6, BODY, { cx: 26, cy: -11, radius: 1.5 }) })
        }, { layers: { glass: 3 } }),
        symbol('headphones', 'Headphones', 'Draw headphones for music or support', [70, 62], {
            outline: path('M -30 10 L -30 -2 A 30 30 0 0 1 30 -2 L 30 10 L 25 10 L 25 -2 A 25 25 0 0 0 -25 -2 L -25 10 Z', BODY),
            cushions: group(0, 0, { left: box(8, 22, BODY, { cx: -19, cy: 16, radius: 3 }), right: box(8, 22, BODY, { cx: 19, cy: 16, radius: 3 }) }),
            cups: group(0, 0, { left: box(14, 28, BODY, { cx: -28, cy: 16, radius: 5 }), right: box(14, 28, BODY, { cx: 28, cy: 16, radius: 5 }) })
        }, { layers: { cushions: 3 } }),
        symbol('piggyBank', 'Piggy bank', 'Draw a piggy bank for savings', [84, 60], {
            legs: group(0, 0, {
                back: box(9, 14, BODY, { cx: -18, cy: 22, radius: 2 }),
                front: box(9, 14, BODY, { cx: 16, cy: 22, radius: 2 })
            }),
            ear: poly([[-12, -18], [-6, -30], [2, -20]], BODY),
            outline: path('M -32 0 C -32 -16 -16 -24 0 -24 C 18 -24 32 -14 32 0 C 32 14 18 24 0 24 C -16 24 -32 16 -32 0 Z', BODY),
            snout: path('M 30 -8 L 38 -8 Q 40 -8 40 -6 L 40 6 Q 40 8 38 8 L 30 8 Z', BODY),
            details: group(0, 0, {
                slot: box(14, 3, SOLID, { cx: 0, cy: -17, radius: 1.5 }),
                eye: dot(2.2, SOLID, { cx: 18, cy: -8 }),
                tail: path('M -32 -2 C -38 -4 -38 -12 -42 -10', ink)
            })
        }, { layers: { details: 3 } }),
        symbol('shoppingBag', 'Shopping bag', 'Draw a shopping bag for a store or a sale', [60, 72], {
            handle: path('M -12 -12 L -12 -22 A 12 12 0 0 1 12 -22 L 12 -12', paint.line(3)),
            outline: poly([[-26, -14], [26, -14], [30, 36], [-30, 36]], BODY),
            band: poly([[-26.4, -14], [26.4, -14], [27.2, -4], [-27.2, -4]], BODY),
            holes: group(0, 0, { left: dot(2.2, SOLID, { cx: -12, cy: -9 }), right: dot(2.2, SOLID, { cx: 12, cy: -9 }) })
        }, { layers: { handle: 2, holes: 3 } }),
        symbol('envelope', 'Envelope', 'Draw an envelope for mail or a message', [76, 52], {
            outline: box(76, 52, BODY, { radius: 3 }),
            fold: path('M -37 25 L -10 2 M 37 25 L 10 2', ink),
            flap: poly([[-36.5, -24.5], [36.5, -24.5], [0, 6]], BODY),
            seal: dot(5, BODY, { cy: 4 })
        }, { layers: { seal: 3 } }),
        symbol('calendarPage', 'Calendar page', 'Draw a calendar page for a date or schedule', [60, 68], {
            outline: box(60, 60, BODY, { cy: 4, radius: 4 }),
            header: group(0, 0, {
                band: path('M -30 -12 L -30 -22 Q -30 -26 -26 -26 L 26 -26 Q 30 -26 30 -22 L 30 -12 Z', BODY),
                rings: path('M -16 -34 L -16 -20 M 16 -34 L 16 -20', paint.line(4))
            }),
            days: group(0, 0, Object.fromEntries([-1, 0, 1].flatMap((row) => [-1.5, -0.5, 0.5, 1.5].map((col) => [
                `d${'abc'[row + 1]}${'abcd'[col + 1.5]}`,
                box(8, 7, row === 0 && col === 0.5 ? SOLID : BODY, { cx: col * 12, cy: 10 + row * 11, radius: 1 })
            ]))))
        }, { layers: { days: 3 } }),
        symbol('targetArrow', 'Target with arrow', 'Draw a target hit by an arrow for a goal', [72, 72], {
            outline: dot(28, BODY, { cx: -6, cy: 6 }),
            ring: dot(18, BODY, { cx: -6, cy: 6 }),
            bull: dot(8, BODY, { cx: -6, cy: 6 }),
            arrow: group(0, 0, {
                shaft: segment([-6, 6], [26, -26], paint.line(2.5)),
                fletch: path('M 18 -18 L 26 -26 L 26 -35 L 18 -27 Z M 18 -18 L 26 -26 L 35 -26 L 27 -18 Z', BODY)
            })
        }, { layers: { bull: 3, arrow: 2 } })
    ]
});
