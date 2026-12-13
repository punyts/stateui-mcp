// Science shapes: flat clip art of the lab and the science classroom, glassware, instruments and models, each drawn
// as a body with its parts (the liquid in a glass, the flame of a burner) in the tone layers a duotone or tritone theme
// colours apart.
import { box, dot, group, notation, oval, paint, path, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const round = (value) => Math.round(value * 2) / 2;

/** A test tube's outline at x, from `top` down to a round bottom at 24 */
const tube = (x) => `M ${x - 6} -36 L ${x - 6} 22 A 6 6 0 0 0 ${x + 6} 22 L ${x + 6} -36 Z`;
/** The liquid in a test tube at x, from `level` down */
const fill = (x, level) => `M ${x - 6} ${level} L ${x + 6} ${level} L ${x + 6} 22 A 6 6 0 0 1 ${x - 6} 22 Z`;

/** A strand of the double helix: x = side · 16 · cos over y from -44 to 44, as a polyline path */
function strand(side) {
    let d = '';
    for (let y = -44; y <= 44; y += 2) d += `${y === -44 ? 'M' : 'L'} ${round(side * 16 * Math.cos((Math.PI * (y + 44)) / 22))} ${y} `;
    return d.trim();
}

/** The rungs between the strands, where they are far apart */
function rungs() {
    let d = '';
    for (const y of [-38, -28, -16, -6, 6, 16, 28, 38]) {
        const x = round(Math.abs(16 * Math.cos((Math.PI * (y + 44)) / 22)) - 1.5);
        d += `M ${-x} ${y} L ${x} ${y} `;
    }
    return d.trim();
}

export default notation({
    key: 'science',
    short: 'Science',
    title: 'Science and lab',
    industries: ['education', 'research', 'pharma'],
    workTypes: ['lessons and worksheets', 'lab procedures', 'research posters'],
    uses: ['illustrate a science lesson or lab procedure', 'draw lab glassware, instruments and models'],
    shapes: [
        symbol('beaker', 'Beaker', 'Show a beaker of liquid in the lab', [60, 80], {
            glass: path('M -27 -38 L -22 -33 L -22 34 Q -22 38 -18 38 L 18 38 Q 22 38 22 34 L 22 -38 Z', BODY),
            liquid: path('M -22 2 L 22 2 L 22 34 Q 22 38 18 38 L -18 38 Q -22 38 -22 34 Z', BODY),
            marks: path('M 10 -24 L 22 -24 M 14 -14 L 22 -14 M 10 -4 L 22 -4 M 14 12 L 22 12 M 10 22 L 22 22', ink)
        }, { layers: { marks: 3 } }),
        symbol('flask', 'Conical flask', 'Show a conical flask bubbling in the lab', [64, 88], {
            glass: path('M -8 -40 L 8 -40 L 8 -14 L 28 30 Q 31 40 22 40 L -22 40 Q -31 40 -28 30 L -8 -14 Z', BODY),
            liquid: path('M -19 10 L 19 10 L 28 30 Q 31 40 22 40 L -22 40 Q -31 40 -28 30 Z', BODY),
            bubbles: group(0, 0, { big: dot(4, BODY, { cx: -7, cy: 26 }), mid: dot(3, BODY, { cx: 7, cy: 20 }), small: dot(2.5, BODY, { cx: 1, cy: -2 }), tiny: dot(2, BODY, { cx: -2, cy: -16 }) }),
            rim: box(22, 5, BODY, { cy: -41, radius: 2 })
        }, { layers: { bubbles: 3 } }),
        symbol('testTubes', 'Test tubes', 'Show test tubes standing in a rack', [92, 80], {
            tubes: path(`${tube(-24)} ${tube(0)} ${tube(24)}`, BODY),
            liquid: path(`${fill(-24, 0)} ${fill(0, 10)} ${fill(24, -8)}`, BODY),
            outline: path('M -42 -16 L 42 -16 Q 44 -16 44 -14 L 44 -8 Q 44 -6 42 -6 L -42 -6 Q -44 -6 -44 -8 L -44 -14 Q -44 -16 -42 -16 Z M -40 -6 L -34 -6 L -34 32 L -40 32 Z M 34 -6 L 40 -6 L 40 32 L 34 32 Z M -44 32 L 44 32 Q 46 32 46 34 L 46 38 Q 46 40 44 40 L -44 40 Q -46 40 -46 38 L -46 34 Q -46 32 -44 32 Z', BODY)
        }, { layers: { liquid: 3 } }),
        symbol('microscope', 'Microscope', 'Show a microscope for looking at samples', [72, 92], {
            outline: path('M -26 36 L 26 36 Q 30 36 30 40 L 30 44 L -30 44 L -30 40 Q -30 36 -26 36 Z M 6 36 C 24 22 26 -6 14 -20 L 20 -26 C 36 -8 34 22 18 36 Z', BODY),
            stage: box(40, 6, BODY, { cx: -6, cy: 12, radius: 2 }),
            tube: group(-4, -16, { barrel: box(13, 36, BODY, { radius: 2 }), eyepiece: box(17, 8, BODY, { cy: -22, radius: 2 }), lens: box(9, 8, BODY, { cy: 22, radius: 1.5 }) }, 28),
            knob: dot(5, BODY, { cx: 22, cy: 6 })
        }, { layers: { knob: 3 } }),
        symbol('atom', 'Atom', 'Show an atom with electrons orbiting its nucleus', [88, 88], {
            orbits: group(0, 0, { flat: oval(84, 30, ink), up: group(0, 0, { o: oval(84, 30, ink) }, 60), down: group(0, 0, { o: oval(84, 30, ink) }, 120) }),
            outline: dot(8, BODY),
            electrons: group(0, 0, { one: dot(4.5, paint.solid(), { cx: 42 }), two: dot(4.5, paint.solid(), { cx: -21, cy: -36.5 }), three: dot(4.5, paint.solid(), { cx: -21, cy: 36.5 }) })
        }, { layers: { electrons: 3 } }),
        symbol('dnaHelix', 'DNA double helix', 'Show the DNA double helix of genetics', [44, 92], {
            rungs: path(rungs(), ink),
            outline: path(strand(1), paint.line(3.5)),
            other: path(strand(-1), paint.line(3.5))
        }, { layers: { rungs: 3 } }),
        symbol('molecule', 'Molecule', 'Show a molecule of atoms joined by bonds', [88, 72], {
            bonds: path('M 0 4 L -30 -20 M 0 4 L 32 -16 M 0 4 L -26 24 M 0 4 L 28 24 M -4 2 L -32 -18', paint.line(3)),
            outline: dot(14, BODY, { cy: 4 }),
            atoms: group(0, 0, { left: dot(10, BODY, { cx: -30, cy: -22 }), right: dot(9, BODY, { cx: 32, cy: -18 }) }),
            small: group(0, 0, { left: dot(7, BODY, { cx: -27, cy: 27 }), right: dot(7, BODY, { cx: 29, cy: 27 }) })
        }, { layers: { small: 3 } }),
        symbol('magnet', 'Horseshoe magnet', 'Show a horseshoe magnet attracting', [72, 80], {
            outline: path('M -30 -24 L -30 6 A 30 30 0 0 0 30 6 L 30 -24 L 14 -24 L 14 6 A 14 14 0 0 1 -14 6 L -14 -24 Z', BODY),
            poles: group(0, 0, { north: box(16, 12, BODY, { cx: -22, cy: -30 }), south: box(16, 12, BODY, { cx: 22, cy: -30 }) }),
            field: path('M -30 -40 L -33 -44 M -22 -40 L -22 -45 M -14 -40 L -11 -44 M 14 -40 L 11 -44 M 22 -40 L 22 -45 M 30 -40 L 33 -44', paint.line(2))
        }, { layers: { field: 3 } }),
        symbol('telescope', 'Telescope', 'Show a telescope on a tripod for stargazing', [92, 84], {
            tripod: path('M 0 -6 L -26 40 M 0 -6 L 0 40 M 0 -6 L 26 40', paint.line(2.5)),
            outline: group(0, -12, { tube: path('M -34 -5 L 28 -10 L 28 10 L -34 5 Z', BODY), eyepiece: box(8, 7, BODY, { cx: -38 }) }, -28),
            lens: group(0, -12, { ring: box(7, 26, BODY, { cx: 31, radius: 2 }) }, -28),
            mount: dot(4, BODY, { cy: -6 })
        }, { layers: { lens: 3, mount: 3 } }),
        symbol('petriDish', 'Petri dish', 'Show a petri dish growing cultures', [84, 44], {
            dish: path('M -40 -4 A 40 15 0 0 1 40 -4 L 40 4 A 40 15 0 0 1 -40 4 Z', BODY),
            rim: path('M -40 -4 A 40 15 0 0 0 40 -4', { ...ink, fill: 'transparent' }),
            agar: oval(70, 22, BODY, { cy: -4 }),
            colonies: group(0, 0, { one: dot(4, BODY, { cx: -16, cy: -6 }), two: dot(3, BODY, { cx: 4, cy: -10 }), three: dot(5, BODY, { cx: 16, cy: -1 }), four: dot(2.5, BODY, { cx: -2, cy: 2 }) })
        }, { layers: { colonies: 3 } }),
        symbol('burner', 'Bunsen burner', 'Show a Bunsen burner with its flame', [56, 92], {
            outline: box(12, 52, BODY, { cy: 9, radius: 1.5 }),
            base: path('M -20 35 L 20 35 L 24 44 L -24 44 Z M 6 24 L 18 24 L 18 30 L 6 30 Z', BODY),
            flame: path('M 0 -46 C 6 -38 15 -31 11 -22 C 9 -18 5 -17 0 -17 C -5 -17 -9 -18 -11 -22 C -15 -31 -6 -38 0 -46 Z', BODY),
            core: path('M 0 -34 C 4 -29 7 -25 5 -21 C 4 -19 2 -19 0 -19 C -2 -19 -4 -19 -5 -21 C -7 -25 -4 -29 0 -34 Z', BODY)
        }, { layers: { base: 1, core: 3 } }),
        symbol('pipette', 'Pipette', 'Show a dropper pipette releasing a drop', [40, 96], {
            outline: path('M -5 -24 L 5 -24 L 5 20 L 1.5 32 L -1.5 32 L -5 20 Z', BODY),
            bulb: group(0, 0, { top: path('M -8 -24 L -8 -38 A 8 8 0 0 1 8 -38 L 8 -24 Z', BODY), collar: box(18, 5, BODY, { cy: -24, radius: 1.5 }) }),
            liquid: path('M -5 4 L 5 4 L 5 20 L 1.5 32 L -1.5 32 L -5 20 Z M 0 36 C 3 40 4.5 42 4.5 43.5 A 4.5 4.5 0 0 1 -4.5 43.5 C -4.5 42 -3 40 0 36 Z', BODY)
        }, { layers: { liquid: 3 } })
    ]
});
