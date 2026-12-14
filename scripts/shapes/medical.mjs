// Medical shapes: flat clip art of health care, medicines, instruments and care equipment, each drawn as a body with
// its parts (a capsule's two halves, a syringe's plunger) in the tone layers a duotone or tritone theme colours apart.
import { box, dot, group, notation, paint, path, poly, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);

/** A plus of arm length `size` and bar width `bar`, centred on `[cx, cy]` */
function plus(size, bar, cx = 0, cy = 0) {
    const a = size / 2;
    const b = bar / 2;
    return [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]].map(([x, y]) => [x + cx, y + cy]);
}

export default notation({
    key: 'medical',
    short: 'Medical',
    title: 'Medical and health',
    industries: ['healthcare', 'pharma', 'education'],
    workTypes: ['patient leaflets', 'clinic signage', 'health lessons'],
    uses: ['illustrate health care, medicine or a clinic', 'draw medicines, instruments and care equipment'],
    shapes: [
        symbol('capsule', 'Capsule', 'Show a medicine capsule or pill', [84, 64], {
            outline: group(0, 0, { left: path('M 0 -14 L -26 -14 A 14 14 0 0 0 -26 14 L 0 14 Z', BODY) }, -30),
            other: group(0, 0, { right: path('M 0 -14 L 26 -14 A 14 14 0 0 1 26 14 L 0 14 Z', BODY) }, -30),
            shine: group(0, 0, { stroke: path('M -30 -6 L -14 -6', paint.line(2.5)) }, -30)
        }, { layers: { shine: 3 } }),
        symbol('tablet', 'Tablets', 'Show tablets of a medicine dose', [84, 64], {
            outline: path('M -36 -10 A 26 13 0 0 1 16 -10 L 16 -3 A 26 13 0 0 1 -36 -3 Z', BODY),
            rim: path('M -36 -10 A 26 13 0 0 0 16 -10', { ...ink, fill: 'transparent' }),
            caplet: group(16, 16, { pill: box(46, 20, BODY, { radius: 10 }), score: path('M 0 -6 L 0 6', ink) }, -20),
            score: path('M -26 -16 L 6 -4', paint.line(2))
        }, { layers: { score: 3 } }),
        symbol('syringe', 'Syringe', 'Show a syringe for an injection or vaccine', [100, 28], {
            plunger: path('M -48 -11 L -44 -11 L -44 -2 L -16 -2 L -16 -7 L -12 -7 L -12 7 L -16 7 L -16 2 L -44 2 L -44 11 L -48 11 Z', BODY),
            outline: path('M -24 -13 L -20 -13 L -20 -8 L 26 -8 L 26 8 L -20 8 L -20 13 L -24 13 Z', BODY),
            liquid: box(37, 13, BODY, { cx: 7.5 }),
            lines: path('M 0 -8 L 0 -3 M 8 -8 L 8 -3 M 16 -8 L 16 -3', ink),
            needle: group(0, 0, { hub: poly([[26, -5], [33, -3], [33, 3], [26, 5]], BODY), point: path('M 33 0 L 50 0', ink) })
        }, { layers: { liquid: 3 } }),
        symbol('stethoscope', 'Stethoscope', 'Show a stethoscope for a check-up', [76, 88], {
            outline: group(-8, 0, { tubes: path('M -14 -38 C -18 -20 -8 -8 0 -4 M 14 -38 C 18 -20 8 -8 0 -4 M 0 -4 L 0 20 C 0 40 26 40 26 20 L 26 13', paint.line(3)) }),
            chestPiece: group(-8, 0, { bell: dot(10, BODY, { cx: 26, cy: 4 }), inner: dot(5, BODY, { cx: 26, cy: 4 }) }),
            earTips: group(-8, 0, { left: dot(4, paint.solid(), { cx: -14, cy: -40 }), right: dot(4, paint.solid(), { cx: 14, cy: -40 }) })
        }, { layers: { earTips: 3 } }),
        symbol('heartOrgan', 'Heart', 'Show the human heart for cardiology', [72, 88], {
            outline: path('M 2 -16 C -14 -24 -32 -12 -30 6 C -28 24 -14 36 -4 42 C 12 34 30 20 30 2 C 30 -16 16 -22 2 -16 Z', BODY),
            // The aortic arch with its three branches, curving over to the right and down behind the heart
            aorta: group(0, 0, {
                branches: path('M 0 -36 L 0 -44 A 2.2 2.2 0 0 1 4.4 -44 L 4.4 -37 Z M 8 -38 L 8 -47 A 2.2 2.2 0 0 1 12.4 -47 L 12.4 -38 Z M 16 -37 L 16 -44 A 2.2 2.2 0 0 1 20.4 -44 L 20.4 -35 Z', BODY),
                arch: path('M -8 -14 L -8 -28 C -8 -44 26 -44 26 -28 L 26 -20 L 17 -20 L 17 -28 C 17 -35 1 -35 1 -28 L 1 -14 Z', BODY)
            }),
            vessels: group(0, 0, {
                pulmonary: path('M -14 -17 L -24 -30 L -17 -35 L -8 -20 Z', BODY),
                coronary: path('M -6 -10 C 0 4 -10 20 -4 34 M -4 10 C 6 12 14 8 20 14', ink)
            })
        }, { layers: { vessels: 3 } }),
        symbol('tooth', 'Tooth', 'Show a tooth for dental care', [64, 80], {
            outline: path('M -24 -30 C -30 -20 -28 -4 -22 6 C -20 20 -20 34 -14 38 C -8 40 -6 26 -4 16 C -2 10 2 10 4 16 C 6 26 8 40 14 38 C 20 34 20 20 22 6 C 28 -4 30 -20 24 -30 C 18 -38 8 -36 0 -32 C -8 -36 -18 -38 -24 -30 Z', BODY),
            crown: path('M -22 6 C -28 -4 -30 -20 -24 -30 C -18 -38 -8 -36 0 -32 C 8 -36 18 -38 24 -30 C 30 -20 28 -4 22 6 C 8 12 -8 12 -22 6 Z', BODY),
            shine: path('M -16 -24 C -19 -18 -19 -10 -16 -4', paint.line(3))
        }, { layers: { shine: 3 } }),
        symbol('bandage', 'Bandage', 'Show an adhesive bandage for a small wound', [88, 52], {
            outline: group(0, 0, { strip: box(84, 24, BODY, { radius: 12 }) }, -20),
            pad: group(0, 0, { pad: box(28, 20, BODY, { radius: 3 }) }, -20),
            holes: group(0, 0, Object.fromEntries([[-7, -4], [0, -4], [7, -4], [-7, 4], [0, 4], [7, 4]].map(([x, y], index) => [`h${String.fromCharCode(97 + index)}`, dot(1.5, paint.solid(), { cx: x, cy: y })])), -20)
        }, { layers: { holes: 3 } }),
        symbol('firstAidKit', 'First aid kit', 'Show a first aid kit for emergencies', [84, 72], {
            handle: path('M -14 -22 L -14 -30 Q -14 -34 -10 -34 L 10 -34 Q 14 -34 14 -30 L 14 -22', paint.line(4)),
            outline: box(80, 56, BODY, { cy: 6, radius: 6 }),
            sign: poly(plus(26, 9, 0, 6), BODY)
        }, { layers: { sign: 3 } }),
        symbol('ambulance', 'Ambulance', 'Show an ambulance for emergency transport', [100, 64], {
            outline: path('M -46 17 L -46 -21 Q -46 -25 -42 -25 L 10 -25 Q 14 -25 14 -21 L 14 -9 L 30 -9 L 46 7 L 46 17 Q 46 21 42 21 L -42 21 Q -46 21 -46 17 Z', BODY),
            stripe: box(60, 6, BODY, { cx: -16, cy: 4 }),
            window: poly([[18, -5], [29, -5], [40, 6], [18, 6]], BODY),
            beacon: box(12, 5, BODY, { cx: -16, cy: -27.5, radius: 1.5 }),
            wheels: group(0, 0, { rear: dot(9, BODY, { cx: -26, cy: 21 }), front: dot(9, BODY, { cx: 28, cy: 21 }), rearHub: dot(3, BODY, { cx: -26, cy: 21 }), frontHub: dot(3, BODY, { cx: 28, cy: 21 }) })
        }, { layers: { stripe: 3, window: 3, beacon: 3 } }),
        symbol('medicalThermometer', 'Thermometer', 'Show a thermometer taking a temperature', [88, 68], {
            outline: group(0, 0, { glass: path('M -30 -5 L 38 -5 A 5 5 0 0 1 38 5 L -30 5 A 9 9 0 1 1 -30 -5 Z', BODY) }, -35),
            mercury: group(0, 0, { column: path('M -32 -2 L 12 -2 L 12 2 L -32 2 Z', paint.solid()), bulb: dot(5.5, paint.solid(), { cx: -37.5 }) }, -35),
            ticks: group(0, 0, { marks: path('M 16 -5 L 16 -1 M 22 -5 L 22 -1 M 28 -5 L 28 -1 M 34 -5 L 34 -1', ink) }, -35)
        }, { layers: { ticks: 3 } }),
        symbol('ivBag', 'IV bag', 'Show an IV drip bag of fluid', [60, 92], {
            outline: path('M -22 -34 L 22 -34 Q 26 -34 26 -30 L 26 18 Q 26 26 18 30 L 6 34 L -6 34 L -18 30 Q -26 26 -26 18 L -26 -30 Q -26 -34 -22 -34 Z', BODY),
            tab: path('M -8 -34 L -8 -40 Q -8 -44 -4 -44 L 4 -44 Q 8 -44 8 -40 L 8 -34 M -2 -39 L 2 -39', ink),
            liquid: path('M -26 -6 L 26 -6 L 26 18 Q 26 26 18 30 L 6 34 L -6 34 L -18 30 Q -26 26 -26 18 Z', BODY),
            tube: group(0, 0, { port: box(8, 7, BODY, { cy: 37.5, radius: 1 }), drip: path('M 0 41 L 0 47', paint.line(2.5)) }),
            marks: path('M -14 -24 L 14 -24 M -14 -16 L 6 -16', ink)
        }, { layers: { tab: 1, tube: 3, marks: 3 } }),
        symbol('wheelchair', 'Wheelchair', 'Show a wheelchair for access and mobility', [84, 84], {
            outline: dot(26, BODY, { cx: 8, cy: 14 }),
            rim: dot(20, { ...ink, fill: 'transparent' }, { cx: 8, cy: 14 }),
            frame: path('M 24 -38 L 14 -38 L 14 2 L -20 2 L -26 24 L -36 24 M 14 -12 L -12 -12 M -24 16 L -28 30', paint.line(3.5)),
            caster: dot(6, BODY, { cx: -28, cy: 35 }),
            hub: dot(4, paint.solid(), { cx: 8, cy: 14 })
        }, { layers: { caster: 2, hub: 3 } }),
        symbol('pillBottle', 'Pill bottle', 'Show a bottle of prescribed pills', [60, 84], {
            outline: box(50, 62, BODY, { cy: 11, radius: 6 }),
            cap: box(58, 18, BODY, { cy: -31, radius: 3 }),
            ridges: path('M -20 -36 L -20 -26 M -12 -36 L -12 -26 M -4 -36 L -4 -26 M 4 -36 L 4 -26 M 12 -36 L 12 -26 M 20 -36 L 20 -26', ink),
            label: box(50, 30, BODY, { cy: 12 })
        }, { layers: { ridges: 3, label: 2 }, texts: { label: text('the label', [[-22, 0], [22, 24]]) } }),
        symbol('xRay', 'X-ray', 'Show an X-ray film of the chest', [80, 92], {
            outline: box(78, 90, BODY, { radius: 4 }),
            film: box(66, 78, paint.sunken(), { radius: 2 }),
            spine: path('M 0 -34 L 0 34', paint.line(3)),
            ribs: path([-22, -12, -2, 8].map((y) => `M -3 ${y} C -12 ${y - 6} -24 ${y - 2} -25 ${y + 10} M 3 ${y} C 12 ${y - 6} 24 ${y - 2} 25 ${y + 10}`).join(' ') + ' M -3 -30 L -22 -27 M 3 -30 L 22 -27', paint.line(2))
        }, { layers: { film: 2, spine: 3, ribs: 3 } }),
        symbol('crutches', 'Crutches', 'Show a pair of crutches for an injury', [68, 96], {
            outline: group(0, 0, {
                left: group(-14, 0, { frame: path('M -8 -38 L -3 12 L 3 12 L 8 -38 M 0 12 L 0 40', paint.line(3)) }, -8),
                right: group(14, 0, { frame: path('M -8 -38 L -3 12 L 3 12 L 8 -38 M 0 12 L 0 40', paint.line(3)) }, 8)
            }),
            pads: group(0, 0, { left: group(-14, 0, { pad: box(22, 7, BODY, { cy: -41, radius: 3.5 }) }, -8), right: group(14, 0, { pad: box(22, 7, BODY, { cy: -41, radius: 3.5 }) }, 8) }),
            grips: group(0, 0, { left: group(-14, 0, { grip: box(18, 5, BODY, { cy: -12, radius: 2.5 }) }, -8), right: group(14, 0, { grip: box(18, 5, BODY, { cy: -12, radius: 2.5 }) }, 8) }),
            tips: group(0, 0, { left: group(-14, 0, { tip: box(8, 7, BODY, { cy: 43, radius: 2 }) }, -8), right: group(14, 0, { tip: box(8, 7, BODY, { cy: 43, radius: 2 }) }, 8) })
        }, { layers: { pads: 2, grips: 3, tips: 3 } }),
        symbol('hospitalBed', 'Hospital bed', 'Show a hospital bed for a ward or a stay', [104, 60], {
            outline: path('M -50 22 L -50 -26 Q -50 -29 -47 -29 L -43 -29 Q -40 -29 -40 -26 L -40 6 L 40 6 L 40 -10 Q 40 -13 43 -13 L 47 -13 Q 50 -13 50 -10 L 50 22 L 46 22 L 46 14 L -46 14 L -46 22 Z', BODY),
            mattress: box(80, 10, BODY, { cy: 1, radius: 2 }),
            pillow: box(22, 9, BODY, { cx: -27, cy: -8.5, radius: 4.5 }),
            wheels: group(0, 0, { head: dot(4, BODY, { cx: -48, cy: 25 }), foot: dot(4, BODY, { cx: 48, cy: 25 }) })
        }, { layers: { mattress: 2, pillow: 3, wheels: 3 } }),
        symbol('bloodDrop', 'Blood drop', 'Show a drop of blood for a donation or test', [56, 80], {
            outline: path('M 0 -38 C 6 -26 26 -6 26 12 C 26 28 14 38 0 38 C -14 38 -26 28 -26 12 C -26 -6 -6 -26 0 -38 Z', BODY),
            level: path('M -25.5 6 C -14 2 -6 10 0 6 C 6 2 14 10 25.5 6 C 26 8 26 10 26 12 C 26 28 14 38 0 38 C -14 38 -26 28 -26 12 C -26 10 -26 8 -25.5 6 Z', BODY),
            shine: path('M -15 0 C -17 -6 -13 -14 -8 -20', paint.line(3))
        }, { layers: { level: 2, shine: 3 } }),
        symbol('virus', 'Virus', 'Show a virus or an infection spreading', [80, 80], {
            outline: dot(22, BODY),
            spikes: path(Array.from({ length: 8 }, (_, i) => { const a = (i * 45 + 22.5) * Math.PI / 180; return `M ${(22 * Math.cos(a)).toFixed(2)} ${(22 * Math.sin(a)).toFixed(2)} L ${(31 * Math.cos(a)).toFixed(2)} ${(31 * Math.sin(a)).toFixed(2)}`; }).join(' '), paint.line(2.5)),
            knobs: group(0, 0, Object.fromEntries(Array.from({ length: 8 }, (_, i) => { const a = (i * 45 + 22.5) * Math.PI / 180; return [`k${String.fromCharCode(97 + i)}`, dot(4.5, BODY, { cx: 34 * Math.cos(a), cy: 34 * Math.sin(a) })]; }))),
            spots: group(0, 0, { a: dot(5, BODY, { cx: -7, cy: -6 }), b: dot(3.5, BODY, { cx: 9, cy: -2 }), c: dot(4, BODY, { cx: -1, cy: 10 }) })
        }, { layers: { spikes: 1, knobs: 2, spots: 3 } }),
        symbol('faceMask', 'Face mask', 'Show a face mask that guards against germs', [100, 56], {
            loops: path('M -32 -14 C -52 -16 -52 12 -32 10 M 32 -14 C 52 -16 52 12 32 10', paint.line(2.5)),
            outline: path('M -32 -16 Q 0 -26 32 -16 L 33 12 Q 0 28 -33 12 Z', BODY),
            pleats: path('M -30 -6 Q 0 -14 30 -6 M -31 3 Q 0 -4 31 3 M -31 11 Q 0 6 31 11', ink),
            wire: path('M -10 -19 Q 0 -21.5 10 -19', paint.line(3))
        }, { layers: { loops: 1, pleats: 2, wire: 3 } })
    ]
});
