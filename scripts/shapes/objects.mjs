// Objects: everyday things as flat clip art for slides, posters and infographics. Each is two to four parts a duotone or
// tritone scheme colours apart: the object's body, its other pieces, and the details (a filament, a flame, steam).
import { box, dot, group, notation, oval, paint, path, poly, segment, symbol } from './kit.mjs';
import { centre } from './trace.mjs';

// The bell, scissors, eyeglasses and balloon are traced from Pinhead (https://github.com/waysidemapping/pinhead), its
// icons dedicated to the public domain under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/): bell, open
// scissors, eyeglasses and balloon; and the umbrella from Twemoji (https://github.com/jdecked/twemoji), its graphics
// © Twitter, Inc and other contributors under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/): umbrella (2602).
// Changed: split into parts drawn in this kit's colours with outlines; the bell's band and shine, the glasses' glare and
// the balloon's string are added. Each is path data in the source's box (Pinhead's 15 × 15, Twemoji's 36 × 36), made
// absolute and split at its moves.
const src = {
    bell: {
        outline: 'M 7.5 0 C 8.33 0 9 0.67 9 1.5 L 9 2.03 C 10.97 2.28 12.5 3.96 12.5 6 L 12.5 9 L 14 10 L 14 12 L 1 12 L 1 10 L 2.5 9 L 2.5 6 C 2.5 3.96 4.03 2.28 6 2.03 L 6 1.5 C 6 0.67 6.67 0 7.5 0 Z',
        clapper: 'M 7.5 15 C 8.83 15 9.91 13.97 9.99 12.66 L 10 12.5 L 5 12.5 C 5 13.88 6.12 15 7.5 15 Z'
    },
    scissors: {
        outline: 'M 15 3 C 15 3 13 2.4 11.5 3.5 L 7.2 6.5 C 6.4 5.9 5.2 5.2 4 4.8 L 4 4 C 4 2.9 3.1 2 2 2 C 0.9 2 0 2.9 0 4 L 0 5.5 C 0 6 0.5 6 0.5 6 L 2 6 L 2.5 6 C 4.5 6 6 7.5 6 7.5 S 4.5 9 2.5 9 L 2 9 L 0.5 9 C 0.5 9 0 9 0 9.5 L 0 11 C 0 12.1 0.9 13 2 13 C 3.1 13 4 12.1 4 11 L 4 10.2 C 5.2 9.8 6.4 9.1 7.2 8.5 L 11.5 11.5 C 13 12.6 15 12 15 12 L 8.5 7.5 L 15 3 Z',
        holes: 'M 3 5 L 2 5 L 1 5 L 1 4 C 1 3.4 1.4 3 2 3 C 2.6 3 3 3.4 3 4 L 3 5 Z M 3 11 C 3 11.6 2.6 12 2 12 C 1.4 12 1 11.6 1 11 L 1 10 L 2 10 L 3 10 L 3 11 Z',
        pivot: 'M 7.25 8 C 6.97 8 6.75 7.78 6.75 7.5 S 6.97 7 7.25 7 S 7.75 7.22 7.75 7.5 S 7.53 8 7.25 8 Z'
    },
    eyeglasses: {
        outline: 'M 1.78 3.81 C 2.03 3.31 2.54 3 3.1 3 C 3.49 3 3.86 3.15 4.14 3.43 L 4.85 4.15 C 5.05 4.34 5.05 4.66 4.85 4.85 C 4.66 5.05 4.34 5.05 4.15 4.85 L 3.43 4.14 C 3.34 4.05 3.22 4 3.1 4 C 2.92 4 2.76 4.1 2.68 4.26 L 1.31 7 L 5.25 7 C 6.07 7 6.75 7.57 6.94 8.32 C 7.11 8.28 7.3 8.25 7.5 8.25 C 7.7 8.25 7.89 8.28 8.06 8.32 C 8.25 7.57 8.93 7 9.75 7 L 13.69 7 L 12.32 4.26 C 12.24 4.1 12.08 4 11.9 4 C 11.78 4 11.66 4.05 11.57 4.14 L 10.85 4.85 C 10.66 5.05 10.34 5.05 10.15 4.85 C 9.95 4.66 9.95 4.34 10.15 4.15 L 10.86 3.43 C 11.14 3.15 11.51 3 11.9 3 C 12.46 3 12.97 3.31 13.22 3.81 L 14.94 7.26 L 14.94 7.26 C 14.98 7.33 15 7.41 15 7.5 L 15 8.5 C 15 8.78 14.78 9 14.5 9 L 14 9 L 14 9.5 C 14 11.09 13 12 11.25 12 L 10.75 12 C 9 12 8 11.09 8 9.5 L 8 9.34 C 7.85 9.29 7.67 9.25 7.5 9.25 C 7.33 9.25 7.15 9.29 7 9.34 L 7 9.5 C 7 11.09 6 12 4.25 12 L 3.75 12 C 2 12 1 11.09 1 9.5 L 1 9 L 0.5 9 C 0.22 9 0 8.78 0 8.5 L 0 7.5 C 0 7.41 0.02 7.33 0.06 7.26 L 0.06 7.26 L 1.78 3.81 Z',
        right: 'M 9.75 8 C 9.34 8 9 8.34 9 8.75 L 9 9.5 C 9 10.2 9.2 11 10.75 11 L 11.25 11 C 12.8 11 13 10.2 13 9.5 L 13 8.75 C 13 8.34 12.66 8 12.25 8 L 9.75 8 Z',
        left: 'M 2.75 8 C 2.34 8 2 8.34 2 8.75 L 2 9.5 C 2 10.2 2.2 11 3.75 11 L 4.25 11 C 5.8 11 6 10.2 6 9.5 L 6 8.75 C 6 8.34 5.66 8 5.25 8 L 2.75 8 Z'
    },
    balloon: {
        outline: 'M 7.5 0 C 10.5 0 12.5 2.5 12.5 6 C 12.5 10 8 13 8 13 C 8 13 8.5 14 8.5 14.5 C 8.5 15 6.5 15 6.5 14.5 C 6.5 14 7 13 7 13 C 7 13 2.5 10 2.5 6 C 2.5 2.5 4.5 0 7.5 0 Z',
        shine: 'M 7.5 1 C 4.5 1 3 4.5 3.5 6.5 C 4 4.5 5.5 2 7.5 1 Z'
    },
    umbrella: {
        handle: 'M 9 28.5 C 9 27.67 9.67 27 10.5 27 S 12 27.67 12 28.5 L 12 29 S 12 32 15 32 S 18 29 18 29 L 18 3.5 C 18 2.67 18.67 2 19.5 2 S 21 2.67 21 3.5 L 21 29 S 21 35 15 35 S 9 29 9 29 L 9 28.5 Z',
        canopy: 'M 19.5 4 C 28.61 4 36 9.82 36 17 C 36 17 36 19 35 19 S 32 17 32 17 L 7 17 S 5 19 4 19 S 3 17 3 17 C 3 9.82 10.39 4 19.5 4 Z',
        panels: 'M 19.5 4 C 26.4 4 32 9.82 32 17 C 32 17 32 19 30 19 S 25 17 25 17 L 14 17 S 11 19 9 19 S 7 17 7 17 C 7 9.82 12.6 4 19.5 4 Z',
        middle: 'M 19.5 4 C 23.09 4 25 9.82 25 17 C 25 17 22 19 20 19 L 19 19 C 17 19 14 17 14 17 C 14 9.82 15.91 4 19.5 4 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const SOLID = paint.solid();
const round = (value) => Math.round(value * 2) / 2;

const bell = art([1, 0, 14, 15], 4.4);
const scissors = art([0, 2, 15, 13], 5.6);
const glasses = art([0, 3, 15, 12], 6);
const balloon = art([2.5, 0, 12.5, 19.8], 4.2);
const umbrella = art([3, 2, 36, 35], 2.4);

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
        }, { layers: { bull: 3, arrow: 2 } }),
        symbol('handBell', 'Bell', 'Draw a bell for a notice, a reminder or a school', [60, 68], {
            clapper: bell(src.bell.clapper),
            outline: bell(src.bell.outline),
            details: group(0, 0, { band: bell('M 2.5 9 L 12.5 9', ink), shine: bell('M 4.2 7.6 L 4.2 6 C 4.2 5 4.7 4.2 5.4 3.8', ink) })
        }, { layers: { clapper: 2, details: 3 } }),
        symbol('scissors', 'Scissors', 'Draw scissors for cutting, crafts or a haircut', [84, 62], {
            outline: scissors(src.scissors.outline),
            grips: scissors(src.scissors.holes),
            pivot: scissors(src.scissors.pivot, SOLID)
        }, { layers: { grips: 2, pivot: 3 } }),
        symbol('eyeglasses', 'Eyeglasses', 'Draw a pair of glasses for reading, sight or an optician', [90, 54], {
            outline: glasses(src.eyeglasses.outline),
            lenses: group(0, 0, { left: glasses(src.eyeglasses.left), right: glasses(src.eyeglasses.right) }),
            glare: glasses('M 2.9 10.2 L 4.3 8.8 M 9.9 10.2 L 11.3 8.8', ink)
        }, { layers: { lenses: 2, glare: 3 } }),
        symbol('balloon', 'Balloon', 'Draw a balloon for a party, a birthday or fun', [48, 84], {
            string: balloon('M 7.5 15 C 6.4 16 8.6 17.2 7.5 18.2 C 6.8 18.8 7.3 19.4 7.6 19.8', ink),
            outline: balloon(src.balloon.outline),
            shine: balloon(src.balloon.shine)
        }, { layers: { string: 2, shine: 3 } }),
        symbol('umbrella', 'Umbrella', 'Draw an umbrella for rain, cover or insurance', [80, 80], {
            handle: umbrella(src.umbrella.handle),
            outline: umbrella(src.umbrella.canopy),
            panels: group(0, 0, { sides: umbrella(src.umbrella.panels), middle: umbrella(src.umbrella.middle) })
        }, { layers: { handle: 3, panels: 2 } })
    ]
});
