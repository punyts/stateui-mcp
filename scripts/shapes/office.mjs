// Office shapes: flat clip art of desks, paper, filing and the small things of office work, for slides, intranets and
// how-to pages. Each is a body with its parts (a clipboard's clip, a cabinet's drawers) in the tone layers a duotone or
// tritone theme colours apart.
import { box, dot, group, notation, paint, path, poly, regular, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const SOLID = paint.solid();

/** The centres of the drawers of a filing cabinet, down the front */
const DRAWERS = [-28, 0, 28];

export default notation({
    key: 'office',
    short: 'Office',
    title: 'Office and communication',
    industries: ['professional services', 'administration', 'all'],
    workTypes: ['intranet pages', 'onboarding guides', 'presentations'],
    uses: ['illustrate office work, paperwork or a workplace', 'draw office clip art for a guide or slide'],
    shapes: [
        symbol('clipboard', 'Clipboard', 'Show a checklist, a form or notes to fill in', [64, 88], {
            outline: box(60, 82, BODY, { cy: 3, radius: 4 }),
            paper: box(48, 66, BODY, { cy: 7, radius: 1 }),
            clip: path('M -14 -32 L -14 -36 Q -14 -38 -12 -38 L -6 -38 A 6 6 0 0 1 6 -38 L 12 -38 Q 14 -38 14 -36 L 14 -30 Q 14 -28 12 -28 L -12 -28 Q -14 -28 -14 -30 Z', BODY),
            checks: group(0, 0, {
                boxes: path('M -18 -6 L -12 -6 L -12 0 L -18 0 Z M -18 8 L -12 8 L -12 14 L -18 14 Z M -18 22 L -12 22 L -12 28 L -18 28 Z', ink),
                ticks: path('M -17 -3 L -15 -1 L -11 -7 M -17 11 L -15 13 L -11 7', paint.line(1.5)),
                rows: path('M -6 -3 L 18 -3 M -6 11 L 18 11 M -6 25 L 14 25', ink)
            })
        }, { layers: { paper: 2, clip: 3, checks: 2 }, texts: { title: text('the clipboard heading', [[-20, -24], [20, -12]]) } }),
        symbol('folder', 'Folder', 'Show a folder of files or a project', [88, 68], {
            outline: path('M -42 30 L -42 -32 Q -42 -36 -38 -36 L -12 -36 Q -9 -36 -7 -33 L -3 -26 L 38 -26 Q 42 -26 42 -22 L 42 30 Z', BODY),
            sheet: box(56, 14, BODY, { cx: 8, cy: -17, radius: 1 }),
            front: path('M -42 30 L -38 -10 Q -37.5 -14 -34 -14 L 42 -14 Q 46 -14 45.5 -10 L 42 30 Z', BODY)
        }, { layers: { sheet: 3, front: 2 }, texts: { tab: text('the tab label', [[-40, -36], [-8, -26]]), label: text('the folder label', [[-22, 0], [26, 18]]) } }),
        symbol('filingCabinet', 'Filing cabinet', 'Show stored records or an archive of files', [60, 92], {
            outline: box(56, 88, BODY, { radius: 3 }),
            drawers: group(0, 0, Object.fromEntries(DRAWERS.map((top, index) => [`d${String.fromCharCode(97 + index)}`, box(48, 24, BODY, { cy: top, radius: 2 })]))),
            holders: group(0, 0, Object.fromEntries(DRAWERS.map((top, index) => [`h${String.fromCharCode(97 + index)}`, box(32, 9, BODY, { cy: top - 5.5, radius: 1 })]))),
            handles: group(0, 0, Object.fromEntries(DRAWERS.map((top, index) => [`p${String.fromCharCode(97 + index)}`, path(`M -8 ${top + 5} L 8 ${top + 5}`, paint.line(3))])))
        }, {
            layers: { drawers: 2, holders: 3, handles: 3 },
            texts: Object.fromEntries(DRAWERS.map((top, index) => [['topDrawer', 'middleDrawer', 'bottomDrawer'][index], text(`the ${['top', 'middle', 'bottom'][index]} drawer label`, [[-15, top - 10], [15, top - 1]])]))
        }),
        symbol('paperStack', 'Paper stack', 'Show a pile of paperwork or a backlog', [80, 64], {
            outline: group(0, 0, {
                front: box(66, 22, BODY, { cy: 18 }),
                top: poly([[-33, 7], [33, 7], [27, -7], [-27, -7]], BODY)
            }),
            edges: path('M -33 12.5 L 33 12.5 M -33 18 L 33 18 M -33 23.5 L 33 23.5', ink),
            sheet: group(4, -14, {
                page: poly([[-26, 2], [22, -8], [28, 6], [-20, 16]], BODY),
                text: path('M -16 4 L 14 -2 M -14 9 L 16 3', ink)
            })
        }, { layers: { edges: 1, sheet: 2 } }),
        symbol('stapler', 'Stapler', 'Show stapling, binding or office supplies', [92, 48], {
            base: path('M -44 14 L 40 14 Q 46 14 46 19 Q 46 24 40 24 L -40 24 Q -44 24 -44 20 Z', BODY),
            outline: path('M 44 8 L 44 -8 Q 44 -16 36 -16 L -34 -14 Q -44 -13.5 -44 -6 L -44 2 Q -44 6 -40 6 L 34 8 Z', BODY),
            hinge: dot(4.5, BODY, { cx: 36, cy: 10 }),
            details: group(0, 0, { anvil: box(10, 3, SOLID, { cx: -36, cy: 12.5 }), grip: path('M -24 -10 L 22 -12', paint.line(2)) })
        }, { layers: { base: 1, hinge: 2, details: 3 } }),
        symbol('officeDesk', 'Office desk', 'Show a desk, a workstation or a workplace', [96, 68], {
            outline: group(0, 0, {
                top: box(92, 6, BODY, { cy: -6, radius: 1 }),
                pedestal: box(30, 37, BODY, { cx: -28, cy: 15.5 }),
                leg: box(5, 37, BODY, { cx: 40, cy: 15.5 })
            }),
            drawers: group(0, 0, { lines: path('M -43 3 L -13 3 M -43 15 L -13 15', ink), pulls: path('M -32 -3 L -24 -3 M -32 9 L -24 9 M -32 23 L -24 23', paint.line(2.5)) }),
            monitor: group(12, 0, { screen: box(34, 22, BODY, { cy: -24, radius: 2 }), stand: path('M 0 -13 L 0 -9 M -7 -9 L 7 -9', paint.line(2.5)) })
        }, { layers: { drawers: 3, monitor: 2 } }),
        symbol('deskChair', 'Desk chair', 'Show a swivel chair for a desk or a seat', [64, 92], {
            outline: group(0, 0, {
                back: box(40, 38, BODY, { cy: -24, radius: 10 }),
                seat: box(50, 10, BODY, { cy: 4, radius: 5 })
            }),
            arms: path('M -26 -8 L -26 2 M -31 -8 L -21 -8 M 26 -8 L 26 2 M 31 -8 L 21 -8', paint.line(3)),
            base: path('M 0 9 L 0 28 M -24 34 L 0 28 L 24 34 M 0 28 L 0 34', paint.line(3.5)),
            casters: group(0, 0, { left: dot(4, BODY, { cx: -24, cy: 38 }), middle: dot(4, BODY, { cy: 38 }), right: dot(4, BODY, { cx: 24, cy: 38 }) })
        }, { layers: { arms: 2, base: 1, casters: 3 } }),
        symbol('inboxTray', 'Inbox tray', 'Show incoming and outgoing mail or tasks', [88, 64], {
            papers: group(0, 0, { upper: box(56, 14, BODY, { cx: -2, cy: -25, radius: 1 }), lower: box(56, 12, BODY, { cx: 4, cy: 5, radius: 1 }) }),
            posts: path('M -36 -14 L -36 18 M 36 -14 L 36 18', paint.line(3)),
            outline: group(0, 0, {
                upper: poly([[-42, -20], [42, -20], [38, -8], [-38, -8]], BODY),
                lower: poly([[-42, 10], [42, 10], [38, 22], [-38, 22]], BODY)
            })
        }, { layers: { papers: 3, posts: 1 }, texts: { upperLabel: text('the upper tray label', [[-22, -19], [22, -9]]), lowerLabel: text('the lower tray label', [[-22, 11], [22, 21]]) } }),
        symbol('deskBell', 'Desk bell', 'Show a service bell at a front desk or counter', [68, 48], {
            outline: path('M -26 12 A 26 24 0 0 1 26 12 Z', BODY),
            base: box(64, 8, BODY, { cy: 16, radius: 2 }),
            plunger: group(0, 0, { stem: box(4, 6, BODY, { cy: -14 }), knob: box(16, 5, BODY, { cy: -19, radius: 2.5 }) }),
            shine: path('M -18 4 A 18 16 0 0 1 -8 -8', paint.line(2.5))
        }, { layers: { base: 1, plunger: 2, shine: 3 } }),
        symbol('wallClock', 'Wall clock', 'Show the time of day, hours or a deadline', [72, 72], {
            outline: dot(34, BODY),
            face: dot(28, BODY),
            ticks: path(regular(12, 28).map(([x, y], index) => {
                const inner = index % 3 === 0 ? 0.75 : 0.85;
                return `M ${(x * inner).toFixed(2)} ${(y * inner).toFixed(2)} L ${(x * 0.95).toFixed(2)} ${(y * 0.95).toFixed(2)}`;
            }).join(' '), paint.line(2)),
            hands: group(0, 0, { hour: path('M 0 0 L -10 -10', paint.line(3.5)), minute: path('M 0 0 L 0 -21', paint.line(2.5)), hub: dot(3, SOLID) })
        }, { layers: { face: 2, ticks: 3, hands: 3 } })
    ]
});
