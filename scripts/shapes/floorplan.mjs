// Floor plan shapes, drawn from above at a nominal 1 unit = 1 cm: walls, openings, fixtures and furniture.
import { box, dot, group, lines, notation, oval, paint, path, segment, shape, symbol } from './kit.mjs';

const thin = paint.line(1);
const FIXTURE = { ...paint.surface(), strokeWidth: 1.2 };

/** A plan shape: its label below unless it names a room */
const item = (name, words, purpose, size, parts, more) => symbol(name, words, purpose, size, parts, { label: 'none', ...more });

export default notation({
    key: 'floorplan',
    short: 'Floor plan',
    title: 'Floor plan',
    industries: ['construction', 'real estate', 'hospitality', 'facilities'],
    workTypes: ['space planning', 'moves'],
    uses: ['draw a floor plan of a home or office', 'plan furniture and rooms from above'],
    shapes: [
        item('wall', 'Wall', 'Show a wall of a room from above', [200, 12], { outline: box(200, 12, paint.solid()) }, { anchors: { w: [-100, 0], e: [100, 0] } }),
        item('partition', 'Partition', 'Show a thin interior wall or partition', [200, 6], { outline: box(200, 6, paint.sunken()) }, { anchors: { w: [-100, 0], e: [100, 0] } }),
        item('door', 'Door', 'Show a door and its swing on a floor plan', [90, 90], {
            outline: path('M -45 45 L -45 -45 A 90 90 0 0 1 45 45', { ...thin, dash: [4, 3] }),
            leaf: segment([-45, 45], [-45, -45], paint.line(2.5))
        }, { anchors: { w: [-45, 45], e: [45, 45] } }),
        item('doubleDoor', 'Double door', 'Show a double door on a floor plan', [160, 80], {
            outline: path('M -80 40 L -80 -40 A 80 80 0 0 1 0 40 M 80 40 L 80 -40 A 80 80 0 0 0 0 40', { ...thin, dash: [4, 3] }),
            leaves: path('M -80 40 L -80 -40 M 80 40 L 80 -40', paint.line(2.5))
        }, { anchors: { w: [-80, 40], e: [80, 40] } }),
        item('slidingDoor', 'Sliding door', 'Show a sliding door on a floor plan', [120, 12], {
            outline: box(64, 4, FIXTURE, { cx: -28, cy: -3 }),
            second: box(64, 4, FIXTURE, { cx: 28, cy: 3 })
        }, { anchors: { w: [-60, 0], e: [60, 0] } }),
        item('window', 'Window', 'Show a window in a wall on a floor plan', [120, 12], {
            outline: box(120, 12, FIXTURE),
            glass: segment([-60, 0], [60, 0], thin)
        }, { anchors: { w: [-60, 0], e: [60, 0] } }),
        item('bifoldDoor', 'Bifold door', 'Show a folding door on a floor plan', [90, 30], {
            outline: path('M -45 0 L -34 -22 L -23 0 M 45 0 L 34 -22 L 23 0', paint.line(2.5)),
            jambs: path('M -45 -6 L -45 6 M 45 -6 L 45 6', paint.line(2))
        }, { anchors: { w: [-45, 0], e: [45, 0] } }),
        item('opening', 'Opening', 'Show a doorway with no door', [90, 12], { outline: path('M -45 -6 L -45 6 M 45 -6 L 45 6', paint.line(2)) }, { anchors: { w: [-45, 0], e: [45, 0] } }),
        item('stairs', 'Stairs', 'Show a flight of stairs on a floor plan', [100, 240], {
            outline: box(100, 240, FIXTURE),
            treads: path(Array.from({ length: 11 }, (_, step) => `M -50 ${-120 + (step + 1) * 20} L 50 ${-120 + (step + 1) * 20}`).join(' '), thin),
            arrow: path('M 0 100 L 0 -100 M -8 -88 L 0 -100 L 8 -88', thin)
        }),
        item('liftShaft', 'Lift', 'Show a lift shaft on a floor plan', [160, 160], {
            outline: box(160, 160, FIXTURE),
            cross: path('M -80 -80 L 80 80 M 80 -80 L -80 80', thin),
            doors: segment([-40, 80], [40, 80], paint.line(4))
        }, { layers: { doors: 3 } }),
        item('column', 'Column', 'Show a structural column on a floor plan', [30, 30], { outline: box(30, 30, paint.solid()) }),
        item('desk', 'Desk', 'Show a desk on a floor plan', [140, 70], { outline: box(140, 70, FIXTURE, { radius: 2 }) }),
        item('chair', 'Chair', 'Show a chair on a floor plan', [46, 46], { outline: box(42, 36, FIXTURE, { radius: 6, cy: 3 }), back: box(46, 8, FIXTURE, { radius: 3, cy: -19 }) }),
        item('officeChair', 'Office chair', 'Show a swivel chair on a floor plan', [50, 50], { outline: dot(21, FIXTURE), back: path('M -18 -14 A 23 23 0 0 1 18 -14', paint.line(4)) }),
        item('table', 'Table', 'Show a rectangular table on a floor plan', [160, 90], { outline: box(160, 90, FIXTURE, { radius: 3 }) }),
        item('roundTable', 'Round table', 'Show a round table on a floor plan', [100, 100], { outline: dot(50, FIXTURE) }),
        item('sofa', 'Sofa', 'Show a sofa on a floor plan', [200, 90], {
            outline: box(200, 90, FIXTURE, { radius: 10 }),
            back: path('M -100 -28 L -100 -45 L 100 -45 L 100 -28 Z M -100 -28 L -100 45 L -82 45 L -82 -28 M 100 -28 L 100 45 L 82 45 L 82 -28', FIXTURE),
            seats: path('M -27 -28 L -27 45 M 27 -28 L 27 45', thin)
        }),
        item('armchair', 'Armchair', 'Show an armchair on a floor plan', [90, 90], { outline: box(90, 90, FIXTURE, { radius: 12 }), seat: box(60, 60, FIXTURE, { radius: 6, cy: 8 }) }),
        item('bed', 'Bed', 'Show a double bed on a floor plan', [160, 200], {
            outline: box(160, 200, FIXTURE, { radius: 4 }),
            pillows: group(0, -78, { left: box(64, 28, FIXTURE, { radius: 8, cx: -38 }), right: box(64, 28, FIXTURE, { radius: 8, cx: 38 }) }),
            sheet: segment([-80, -50], [80, -50], thin)
        }),
        item('singleBed', 'Single bed', 'Show a single bed on a floor plan', [90, 200], {
            outline: box(90, 200, FIXTURE, { radius: 4 }),
            pillow: box(64, 28, FIXTURE, { radius: 8, cy: -78 }),
            sheet: segment([-45, -50], [45, -50], thin)
        }),
        item('sink', 'Sink', 'Show a sink or basin on a floor plan', [60, 46], { outline: box(60, 46, FIXTURE, { radius: 4 }), basin: oval(42, 30, FIXTURE, { cy: 3 }), tap: dot(2.5, paint.solid(), { cy: -16 }) }),
        item('toilet', 'Toilet', 'Show a toilet on a floor plan', [44, 70], { outline: box(44, 18, FIXTURE, { radius: 3, cy: -26 }), bowl: oval(38, 50, FIXTURE, { cy: 10 }) }),
        item('bath', 'Bath', 'Show a bathtub on a floor plan', [170, 75], { outline: box(170, 75, FIXTURE, { radius: 6 }), tub: box(150, 55, FIXTURE, { radius: 26 }), drain: dot(3, thin, { cx: 60 }) }),
        item('shower', 'Shower', 'Show a shower tray on a floor plan', [90, 90], { outline: box(90, 90, FIXTURE), cross: path('M -45 -45 L 45 45 M 45 -45 L -45 45', thin), drain: dot(4, FIXTURE) }),
        item('counter', 'Counter', 'Show a kitchen counter on a floor plan', [240, 60], { outline: box(240, 60, FIXTURE), edge: segment([-120, 22], [120, 22], thin) }),
        item('kitchenSink', 'Kitchen sink', 'Show a double-bowl kitchen sink on a floor plan', [100, 56], {
            outline: box(100, 56, FIXTURE, { radius: 3 }),
            bowls: path('M -44 -16 L -4 -16 L -4 24 L -44 24 Z M 4 -16 L 44 -16 L 44 24 L 4 24 Z', FIXTURE),
            tap: dot(3, paint.solid(), { cy: -22 })
        }, { layers: { tap: 3 } }),
        item('washingMachine', 'Washing machine', 'Show a washing machine on a floor plan', [60, 60], {
            outline: box(60, 60, FIXTURE),
            drum: dot(20, FIXTURE, { cy: 4 }),
            panel: segment([-30, -20], [30, -20], thin)
        }, { layers: { panel: 3 } }),
        item('dishwasher', 'Dishwasher', 'Show a dishwasher under a counter on a floor plan', [60, 60], {
            outline: box(60, 60, FIXTURE),
            door: segment([-30, 24], [30, 24], thin)
        }, { label: 'inside', text: 'DW', layers: { door: 1 } }),
        item('stove', 'Hob', 'Show a cooking hob on a floor plan', [60, 60], {
            outline: box(60, 60, FIXTURE),
            rings: group(0, 0, { a: dot(9, thin, { cx: -14, cy: -14 }), b: dot(9, thin, { cx: 14, cy: -14 }), c: dot(9, thin, { cx: -14, cy: 14 }), d: dot(9, thin, { cx: 14, cy: 14 }) })
        }),
        item('fridge', 'Fridge', 'Show a refrigerator on a floor plan', [70, 70], { outline: box(70, 70, FIXTURE), door: segment([-35, 28], [35, 28], thin) }, { label: 'inside', text: 'REF' }),
        item('plant', 'Plant', 'Show a potted plant on a floor plan', [44, 44], {
            outline: dot(22, paint.tone('success')),
            leaves: path('M 0 -18 L 0 18 M -18 0 L 18 0 M -12 -12 L 12 12 M 12 -12 L -12 12', { ...thin, stroke: '{color.success.base}' })
        }),
        shape('room', 'Room', 'Name a room and its area on a floor plan', [300, 220], { outline: box(300, 220, { ...paint.line(0.75), stroke: '{color.border.base}', fill: 'transparent', dash: [2, 4] }) }, { summary: 'a room\'s outline with its name in the middle' }),
        item('northArrow', 'North', 'Show which way is north on a plan', [40, 52], { outline: dot(18, thin, { cy: 6 }), arrow: path('M 0 -24 L 8 10 L 0 4 L -8 10 Z', paint.solid()) }, { label: 'above', text: 'N' }),
        item('scaleBar', 'Scale', 'Show the scale of a floor plan', [200, 14], {
            outline: box(200, 8, FIXTURE),
            fills: path('M -100 -4 L -50 -4 L -50 4 L -100 4 Z M 0 -4 L 50 -4 L 50 4 L 0 4 Z', paint.solid())
        }, { label: 'below', text: '0     1     2 m' })
    ]
});
