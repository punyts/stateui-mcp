// Seating and event layout shapes: seats, tables with their chairs, stages and booths.
import { box, dot, group, mark, notation, paint, path, regular, segment, shape, symbol } from './kit.mjs';

const SEAT = { ...paint.surface(), strokeWidth: 1.2 };
const seat = (x, y, turn = 0) => group(x, y, { chair: box(16, 14, SEAT, { radius: 4 }) }, turn);

/** A round table of diameter d with n chairs round it */
function roundTable(name, words, purpose, d, n) {
    const chairs = Object.fromEntries(regular(n, d / 2 + 14).map(([x, y], index) => [`seat${String.fromCharCode(97 + index)}`, seat(x, y, (index * 360) / n)]));
    return shape(name, words, purpose, [d + 44, d + 44], { ...chairs, outline: dot(d / 2) }, { text: String(n) });
}

/** A banquet table w long with n chairs a side */
function banquet(name, words, purpose, w, n) {
    const chairs = {};
    for (let index = 0; index < n; index += 1) {
        const x = -w / 2 + (w / n) * (index + 0.5);
        chairs[`top${String.fromCharCode(97 + index)}`] = seat(x, -32);
        chairs[`bottom${String.fromCharCode(97 + index)}`] = seat(x, 32, 180);
    }
    return shape(name, words, purpose, [w, 80], { ...chairs, outline: box(w, 40, paint.surface(), { radius: 3 }) });
}

export default notation({
    key: 'seating',
    short: 'Seating',
    title: 'Seating and events',
    industries: ['events', 'hospitality', 'education'],
    workTypes: ['seating plans', 'venue layout'],
    uses: ['draw a seating plan for an event or wedding', 'lay out a venue, hall or exhibition'],
    shapes: [
        symbol('seat', 'Seat', 'Show one seat in a seating plan', [22, 22], { outline: box(22, 20, SEAT, { radius: 5 }) }, { label: 'inside', text: '' }),
        symbol('seatTaken', 'Taken seat', 'Show a seat that is booked or taken', [22, 22], { outline: box(22, 20, paint.toneSolid('accent'), { radius: 5 }) }, { label: 'none' }),
        symbol('seatAccessible', 'Accessible seat', 'Show a wheelchair space in a seating plan', [22, 22], { outline: box(22, 20, paint.tone('info'), { radius: 5 }), mark: group(0, 0, { head: dot(1.6, { fill: '{color.info.base}', stroke: 'transparent', strokeWidth: 0 }, { cx: -1, cy: -7 }), body: path('M -1 -4 L -1 2 L 4 2 L 6 7 M -1 -1 L 3 -1 M -4 -1 A 5 5 0 1 0 3 6', { ...paint.line(1.3), stroke: '{color.info.base}' }) }) }, { label: 'none', summary: 'a wheelchair space marked with the access symbol' }),
        shape('row', 'Row', 'Show a row of ten seats in a hall', [260, 24], Object.fromEntries(Array.from({ length: 10 }, (_, index) => [index === 0 ? 'outline' : `seat${String.fromCharCode(97 + index)}`, box(22, 20, SEAT, { radius: 5, cx: -117 + index * 26 })])), { labelAt: [-145, 0], text: 'A', anchors: { w: [-130, 0], e: [130, 0] } }),
        roundTable('roundTable8', 'Round table for 8', 'Show a round table of eight guests', 100, 8),
        roundTable('roundTable10', 'Round table for 10', 'Show a round table of ten guests', 120, 10),
        roundTable('cocktailTable', 'Cocktail table', 'Show a small standing or cocktail table', 50, 4),
        shape('squareTable', 'Square table', 'Show a square table of four guests', [100, 100], {
            seata: seat(0, -38), seatb: seat(38, 0, 90), seatc: seat(0, 38, 180), seatd: seat(-38, 0, 270),
            outline: box(56, 56, paint.surface(), { radius: 3 })
        }, { text: '4' }),
        shape('sweetheartTable', 'Sweetheart table', 'Show a table for a couple facing the room', [100, 60], {
            seata: seat(-14, -20), seatb: seat(14, -20),
            outline: path('M -40 -8 L 40 -8 L 40 4 A 40 22 0 0 1 -40 4 Z', paint.surface())
        }, { labelAt: [0, 40] }),
        shape('cabaretTable', 'Cabaret table', 'Show a round table with seats on one side facing a stage', [100, 100], {
            ...Object.fromEntries([150, 120, 90, 60, 30].map((a, i) => [`seat${String.fromCharCode(97 + i)}`, seat(Math.round(Math.cos(a * Math.PI / 180) * 38), Math.round(Math.sin(a * Math.PI / 180) * 38), a - 90)])),
            outline: dot(25)
        }, { text: '5', anchors: { n: [0, -25], s: [0, 52], w: [-25, 0], e: [25, 0] } }),
        banquet('banquetTable', 'Banquet table', 'Show a long banquet table with chairs', 240, 6),
        shape('headTable', 'Head table', 'Show a top table facing the room', [300, 60], {
            ...Object.fromEntries(Array.from({ length: 7 }, (_, index) => [`seat${String.fromCharCode(97 + index)}`, seat(-126 + index * 42, -24)])),
            outline: box(300, 36, paint.surface(), { radius: 3, cy: 8 })
        }, { labelAt: [0, 8] }),
        shape('curvedRow', 'Curved row', 'Show a curved row of seats facing a stage', [220, 50], Object.fromEntries(Array.from({ length: 9 }, (_, i) => {
            const a = 120 - i * 7.5;
            const r = 200;
            return [i === 0 ? 'outline' : `seat${String.fromCharCode(97 + i)}`, group(Math.round(Math.cos(a * Math.PI / 180) * r * 100) / 100, Math.round((Math.sin(a * Math.PI / 180) * r - 186.5) * 100) / 100, { chair: box(20, 18, SEAT, { radius: 5 }) }, a - 90)];
        })), { label: 'below', anchors: { w: [-100, 0], e: [100, 0] } }),
        shape('buffetTable', 'Buffet table', 'Show a buffet or serving table with its dishes', [200, 60], {
            outline: box(200, 50, paint.surface(), { radius: 3 }),
            dishes: group(0, 0, Object.fromEntries([-70, -35, 0, 35, 70].map((x, i) => [`dish${String.fromCharCode(97 + i)}`, { component: 'ellipse', cx: x, cy: -6, rx: 13, ry: 9, ...SEAT }])))
        }, { labelAt: [0, 14], layers: { dishes: 2 } }),
        shape('stage', 'Stage', 'Show a stage or platform at a venue', [400, 140], { outline: box(400, 140, paint.tone('accent'), { radius: 4 }), edge: segment([-200, 58], [200, 58], { ...paint.line(), stroke: '{color.accent.base}' }) }),
        shape('podium', 'Podium', 'Show a lectern or speaker\'s podium', [50, 40], { outline: path('M -25 -20 L 25 -20 L 20 20 L -20 20 Z') }, { label: 'below' }),
        shape('screen', 'Screen', 'Show a projection screen at a venue', [200, 16], { outline: box(200, 8, paint.sunken()), legs: path('M -90 4 L -90 8 M 90 4 L 90 8', paint.line()) }, { label: 'above' }),
        shape('booth', 'Booth', 'Show an exhibition booth or stand', [120, 120], { outline: box(120, 120), back: segment([-60, -54], [60, -54], paint.line(4)) }, { text: '101' }),
        shape('danceFloor', 'Dance floor', 'Show a dance floor at an event', [240, 240], {
            outline: box(240, 240, paint.surface()),
            tiles: path('M -80 -120 L -80 120 M 0 -120 L 0 120 M 80 -120 L 80 120 M -120 -80 L 120 -80 M -120 0 L 120 0 M -120 80 L 120 80', { ...paint.line(0.75), stroke: '{color.border.base}' })
        }),
        shape('bar', 'Bar', 'Show a bar or catering counter', [200, 60], { outline: path('M -100 -30 L 100 -30 L 100 30 L 70 30 L 70 0 L -70 0 L -70 30 L -100 30 Z') }, { labelAt: [0, -15] }),
        symbol('entrance', 'Entrance', 'Mark the entrance of a venue', [60, 40], { outline: path('M -30 20 L -30 -20 L 30 -20 L 30 20'), arrow: path('M 0 16 L 0 -8 M -7 -1 L 0 -8 L 7 -1', paint.line(2)) }),
        symbol('exit', 'Exit', 'Mark an exit of a venue', [60, 40], { outline: box(60, 26, paint.toneSolid('success'), { radius: 3 }), word: mark('EXIT', 0, 1, { size: 11, weight: 700, look: { fill: '{color.success.on}' } }) }, { label: 'none', summary: 'a green exit marker' }),
        shape('aisle', 'Aisle', 'Show an aisle between seating blocks', [40, 300], { outline: box(40, 300, { ...paint.line(0.75), fill: 'transparent', dash: [4, 4] }) }, { labelRotate: -90 })
    ]
});
