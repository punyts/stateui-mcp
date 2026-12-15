// Lean and value stream mapping shapes.
import { box, dot, group, lines, mark, notation, paint, path, poly, regular, segment, shape, symbol } from './kit.mjs';

const ink = paint.line(1.5);

export default notation({
    key: 'lean',
    short: 'Lean',
    title: 'Lean and value stream',
    industries: ['manufacturing', 'logistics', 'healthcare'],
    workTypes: ['lean improvement'],
    uses: ['draw a value stream map', 'find waste in a production or service flow'],
    shapes: [
        shape('process', 'Process', 'Show a process step in a value stream map', [120, 70], { outline: box(120, 70), title: segment([-60, -40 + 22], [60, -40 + 22], ink) }, { labelAt: [0, -24] }),
        shape('dataBox', 'Data box', 'Show cycle time, uptime and shifts of a step', [120, 80], {
            outline: box(120, 80),
            rows: path('M -60 -20 L 60 -20 M -60 0 L 60 0 M -60 20 L 60 20', { ...paint.line(0.75), stroke: '{color.border.base}' })
        }, { labelAt: [0, -30], text: 'C/T = 45 s' }),
        shape('supplier', 'Supplier', 'Show a supplier or customer in a value stream', [120, 80], { outline: path('M -60 40 L -60 -10 L -30 -40 L -30 -10 L 0 -40 L 0 -10 L 30 -40 L 30 -10 L 60 -10 L 60 40 Z') }, { labelAt: [0, 16] }),
        symbol('inventory', 'Inventory', 'Show stock waiting between process steps', [44, 40], { outline: poly([[0, -20], [22, 20], [-22, 20]], paint.tone('warning')), letter: mark('I', 0, 6, { size: 14 }) }),
        symbol('supermarket', 'Supermarket', 'Show a store of parts pulled by the next step', [40, 50], { outline: path('M -20 -25 L 20 -25 L 20 25 L -20 25', ink), shelves: path('M -20 -8 L 20 -8 M -20 8 L 20 8', ink) }),
        symbol('fifo', 'FIFO lane', 'Show first-in first-out flow between steps', [80, 24], { outline: path('M -40 -12 L 40 -12 M -40 12 L 40 12', ink) }, { label: 'inside', text: 'FIFO' }),
        symbol('pushArrow', 'Push', 'Show material pushed to the next step', [80, 20], { outline: path('M -40 -5 L 20 -5 L 20 -10 L 40 0 L 20 10 L 20 5 L -40 5 Z', paint.solid()), stripes: path('M -30 -5 L -30 5 M -18 -5 L -18 5 M -6 -5 L -6 5', { ...paint.line(3), stroke: '{color.surface.raised}' }) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('pullArrow', 'Pull', 'Show material pulled by the next step', [50, 40], { outline: path('M 13.4 12.6 A 16 16 0 1 1 15.7 -3.1', paint.line(2.5)), head: poly([[9.5, -5], [21.5, -5], [15.7, 5]], paint.solid()) }, { label: 'none' }),
        symbol('shipment', 'Shipment', 'Show finished goods moving to a customer', [60, 24], { outline: poly([[-30, -6], [12, -6], [12, -12], [30, 0], [12, 12], [12, 6], [-30, 6]], { ...paint.surface(), fill: 'transparent' }) }, { label: 'none', anchors: { w: [-30, 0], e: [30, 0] } }),
        symbol('truck', 'Truck', 'Show a truck shipment and how often it runs', [70, 40], {
            outline: box(44, 26, paint.surface(), { cx: -11, cy: -4 }),
            cab: poly([[11, -9], [26, -9], [35, 1], [35, 9], [11, 9]]),
            wheels: group(0, 13, { a: dot(5, paint.surface(), { cx: -22 }), b: dot(5, paint.surface(), { cx: 22 }) })
        }),
        symbol('operator', 'Operator', 'Show a person working at a process step', [30, 30], { outline: path('M -14 14 A 14 14 0 0 1 14 14 Z'), head: dot(7, paint.surface(), { cy: -4 }) }),
        symbol('kanbanPost', 'Kanban post', 'Show where kanban cards are collected', [30, 50], { outline: path('M -12 -25 L 12 -25 L 12 -5 L -12 -5 Z'), post: path('M 0 -5 L 0 22 M -12 22 L 12 22', ink) }),
        symbol('productionKanban', 'Production kanban', 'Show a card that tells a step to make parts', [44, 30], { outline: path('M -22 -15 L 14 -15 L 22 -7 L 22 15 L -22 15 Z') }),
        symbol('withdrawalKanban', 'Withdrawal kanban', 'Show a card that tells a step to move parts', [44, 30], { outline: path('M -22 -15 L 14 -15 L 22 -7 L 22 15 L -22 15 Z'), mark: path('M -16 9 L -8 -9 L 0 9 L 8 -9 L 16 9', paint.line(1)) }),
        symbol('signalKanban', 'Signal kanban', 'Show a signal to start a batch', [44, 40], { outline: poly([[-22, -20], [22, -20], [0, 20]]) }),
        symbol('kanbanBatch', 'Batch kanban', 'Show kanban cards arriving in a batch', [44, 30], {
            back: group(6, -6, { card: path('M -22 -15 L 14 -15 L 22 -7 L 22 15 L -22 15 Z') }),
            outline: path('M -22 -15 L 14 -15 L 22 -7 L 22 15 L -22 15 Z')
        }),
        symbol('loadLeveling', 'Load leveling', 'Show heijunka, levelling the production mix', [56, 30], { outline: box(56, 30), mark: mark('OXOX', 0, 1, { size: 12 }) }),
        symbol('goSee', 'Go see', 'Show scheduling by going to see the floor', [44, 24], { outline: dot(9, paint.surface(), { cx: -11 }), right: dot(9, paint.surface(), { cx: 11 }), frame: path('M -3 -2 Q 0 -5 3 -2 M -20 -2 L -22 -8 M 20 -2 L 22 -8', ink) }),
        symbol('kaizenBurst', 'Kaizen burst', 'Mark an improvement idea on a value stream', [80, 60], { outline: poly(regular(20, 30).map(([x, y], index) => (index % 2 === 0 ? [x * 1.35, y] : [x * 0.9, y * 0.65])), paint.tone('warning')) }, { label: 'inside', text: 'Kaizen' }),
        shape('sharedProcess', 'Shared process', 'Show a process step several value streams share', [120, 70], {
            outline: box(120, 70),
            title: segment([-60, -40 + 22], [60, -40 + 22], ink),
            hatch: path('M 30 35 L 60 5 M 40 35 L 60 15 M 50 35 L 60 25', paint.line(1))
        }, { labelAt: [0, -24], summary: 'a process box hatched in its corner: other value streams use it too' }),
        symbol('workcell', 'Workcell', 'Show a cell where several steps flow one piece at a time', [50, 44], {
            outline: path('M -22 -20 L -22 20 L 22 20 L 22 -20', paint.line(4)),
            arrow: path('M -10 -16 L -10 8 L 10 8 L 10 -12', paint.line(1.5)),
            head: poly([[10, -18], [5, -10], [15, -10]], paint.solid())
        }, { summary: 'a U-shaped cell with its flow arrow', layers: { head: 2 } }),
        symbol('sequencedPull', 'Sequenced pull', 'Show a pull that makes items in a given order', [36, 36], {
            outline: dot(16, paint.surface()),
            ball: dot(9, paint.solid())
        }, { summary: 'a ball inside a ring: make in this sequence', slot: 'line' }),
        shape('mrpErp', 'MRP/ERP', 'Show the planning system that schedules production', [120, 70], {
            outline: box(120, 70),
            title: segment([-60, -15], [60, -15], ink)
        }, { labelAt: [0, -25], text: 'Production control', summary: 'a production control box that holds the MRP or ERP system', slot: 'actor' }),
        symbol('railShipment', 'Rail shipment', 'Show goods that move by rail', [80, 40], {
            outline: box(70, 22, paint.surface(), { cy: -4 }),
            wheels: group(0, 12, { a: dot(5, paint.surface(), { cx: -22 }), b: dot(5, paint.surface(), { cx: -9 }), c: dot(5, paint.surface(), { cx: 9 }), d: dot(5, paint.surface(), { cx: 22 }) }),
            rail: segment([-40, 18], [40, 18], ink)
        }, { slot: 'fixture', layers: { wheels: 3, rail: 1 } }),
        symbol('timeline', 'Timeline', 'Show lead time and value-added time', [200, 40], { outline: lines([[-100, -12], [-50, -12], [-50, 12], [0, 12], [0, -12], [50, -12], [50, 12], [100, 12]], ink) }, { label: 'below', text: 'Lead time' }),
        symbol('electronicInfo', 'Electronic info', 'Show information sent electronically', [80, 24], { outline: lines([[-40, 0], [-10, 0], [0, -10], [10, 10], [20, 0], [40, 0]], ink), head: poly([[40, 0], [30, -6], [30, 6]], paint.solid()) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('manualInfo', 'Manual info', 'Show information passed by hand', [80, 16], { outline: segment([-40, 0], [30, 0], ink), head: poly([[40, 0], [30, -6], [30, 6]], paint.solid()) }, { label: 'none', anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('buffer', 'Safety stock', 'Show a buffer or safety stock', [30, 44], { outline: box(30, 44), stack: path('M -15 -7 L 15 -7 M -15 7 L 15 7', ink) })
    ]
});
