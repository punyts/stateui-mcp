// Office shapes: flat clip art of desks, paper, filing and the small things of office work, for slides, intranets and
// how-to pages. Each is a body with its parts (a clipboard's clip, a cabinet's drawers) in the tone layers a duotone or
// tritone theme colours apart.
import { box, dot, group, notation, paint, path, poly, regular, symbol, text } from './kit.mjs';
import { centre } from './trace.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const SOLID = paint.solid();

// The paper clip, thumbtack, postage stamp, wastebasket, desk lamp and ID badge are traced from Pinhead
// (https://github.com/waysidemapping/pinhead), its icons dedicated to the public domain under CC0 1.0
// (https://creativecommons.org/publicdomain/zero/1.0/): paperclip, flat head thumb tack, postage stamp, trash can,
// table lamp and id card. Changed: split into parts drawn in this kit's colours with outlines; the clip's sheet of
// paper, the stamp's picture, the wastebasket's ribs and the lamp's pull cord are added. Each is path data in Pinhead's
// 15 × 15 box, made absolute and split at its moves.
const src = {
    paperclip: {
        outline: 'M 6 0 C 5.42 0 4.89 0.15 4.52 0.52 C 4.15 0.89 4 1.42 4 2 L 4 10.5 C 4 11.63 4.41 12.73 5.12 13.57 C 5.82 14.41 6.84 15 8 15 S 10.18 14.41 10.88 13.57 C 11.58 12.73 12 11.62 12 10.5 L 12 4 L 11 4 L 11 10.5 C 11 11.38 10.66 12.27 10.12 12.93 C 9.57 13.59 8.84 14 8 14 S 6.43 13.59 5.88 12.93 C 5.33 12.27 5 11.38 5 10.5 L 5 2 C 5 1.58 5.1 1.36 5.23 1.23 C 5.36 1.1 5.58 1 6 1 L 8 1 C 8.42 1 8.64 1.1 8.77 1.23 C 8.9 1.36 9 1.58 9 2 L 9 9.5 C 9 9.92 8.89 10.33 8.71 10.6 S 8.33 11 8 11 S 7.47 10.87 7.29 10.6 S 7 9.92 7 9.5 L 7 4 L 6 4 L 6 9.5 C 6 10.08 6.14 10.67 6.46 11.15 S 7.33 12 8 12 S 9.22 11.63 9.54 11.15 S 10 10.08 10 9.5 L 10 2 C 10 1.42 9.85 0.89 9.48 0.52 C 9.11 0.15 8.58 0 8 0 Z'
    },
    thumbTack: {
        needle: 'M 8.5 9.72 L 8.5 13 L 7.5 15 L 6.5 13 L 6.5 9.72 C 6.83 9.74 7.16 9.75 7.5 9.75 C 7.84 9.75 8.17 9.74 8.5 9.72 Z',
        head: 'M 13.61 7.32 L 13.55 7.37 L 13.36 7.5 C 13.3 7.54 13.25 7.57 13.19 7.61 C 13.07 7.68 12.95 7.75 12.83 7.82 L 12.54 7.96 C 12.44 8.01 12.34 8.06 12.23 8.1 C 12.01 8.2 11.78 8.29 11.53 8.37 L 11.2 8.48 L 10.88 8.57 L 10.55 8.66 L 10.27 8.72 L 9.88 8.79 L 9.53 8.85 L 9.22 8.89 L 8.77 8.94 L 8.54 8.96 C 8.2 8.99 7.85 9 7.5 9 C 7.16 9 6.83 8.99 6.5 8.96 L 6.05 8.93 L 5.62 8.87 L 5.21 8.81 L 4.84 8.74 L 4.6 8.69 L 4.39 8.64 L 4.08 8.56 C 3.82 8.49 3.57 8.41 3.33 8.33 L 3.08 8.23 C 2.94 8.18 2.79 8.12 2.66 8.05 C 2.53 8 2.41 7.94 2.29 7.88 L 2.1 7.78 L 1.84 7.62 L 1.55 7.43 L 1.31 7.26 L 1.18 7.15 L 0.98 6.98 L 0.89 6.89 C 0.85 6.85 0.82 6.82 0.78 6.78 C 0.7 6.69 0.63 6.61 0.56 6.52 L 0.46 6.38 L 0.33 6.19 L 0.26 6.04 L 0.19 5.89 L 0.16 5.82 L 0.13 5.75 C 0.1 5.67 0.08 5.59 0.06 5.52 C 0.05 5.46 0.04 5.4 0.03 5.35 L 0.01 5.22 L 0.01 5.15 L 0 5 L 0 4 L 0.01 3.85 C 0.15 1.71 3.45 0 7.5 0 C 11.64 0 15 1.79 15 4 L 15 5 C 15 5.07 15 5.15 14.99 5.22 L 14.97 5.35 C 14.96 5.4 14.95 5.46 14.94 5.52 L 14.89 5.67 L 14.84 5.82 L 14.79 5.95 L 14.72 6.09 L 14.64 6.22 L 14.59 6.31 L 14.5 6.44 C 14.43 6.54 14.36 6.63 14.28 6.72 L 14.11 6.89 C 14.02 6.98 13.93 7.06 13.83 7.15 L 13.61 7.32 Z',
        rim: 'M 13.22 5.99 L 13.16 6 C 11.27 6.67 9.39 7 7.5 7 C 5.61 7 3.73 6.67 1.84 6 C 1.73 5.96 1.6 6.01 1.54 6.12 C 1.47 6.24 1.52 6.39 1.64 6.46 C 3.6 7.49 5.55 8 7.5 8 C 9.45 8 11.4 7.49 13.36 6.46 C 13.47 6.4 13.52 6.27 13.48 6.15 C 13.44 6.05 13.33 5.98 13.22 5.99 L 13.22 5.99 Z'
    },
    wastebasket: {
        can: 'M 12.41 5.58 L 11.07 13.58 C 11.03 13.82 10.82 13.99 10.58 13.99 L 4.42 13.99 C 4.18 13.99 3.97 13.82 3.93 13.58 L 2.59 5.58 C 2.55 5.31 2.73 5.05 3 5.01 C 3.03 5 3.05 5 3.08 5 L 11.91 5 C 12.19 5 12.41 5.22 12.42 5.49 C 12.42 5.52 12.41 5.55 12.41 5.58 Z',
        lid: 'M 13 3.5 C 13 3.78 12.78 4 12.5 4 L 2.5 4 C 2.22 4 2 3.78 2 3.5 S 2.22 3 2.5 3 L 5 3 L 5 1.5 C 5 1.22 5.22 1 5.5 1 L 9.5 1 C 9.78 1 10 1.22 10 1.5 L 10 3 L 12.5 3 C 12.78 3 13 3.22 13 3.5 Z M 9 3 L 9 2 L 6 2 L 6 3 L 9 3 Z'
    },
    deskLamp: {
        outline: 'M 8 8 L 9 12 L 10 12 C 10.55 12 11 12.45 11 13 L 11 14 L 4 14 L 4 13 C 4 12.45 4.45 12 5 12 L 6 12 L 7 8 L 2 8 L 6 1 L 9 1 L 13 8 L 8 8 L 8 8 Z',
        shade: 'M 8.27 2.25 L 6.73 2.25 L 4.15 6.75 L 10.85 6.75 L 8.27 2.25 Z'
    },
    idBadge: {
        card: 'M 13.33 2.5 L 8.5 2.5 L 8.5 4 L 6.5 4 L 6.5 2.5 L 1.67 2.5 C 0.75 2.5 0 3.25 0 4.17 L 0 10.84 C 0 11.75 0.75 12.5 1.66 12.5 L 13.34 12.5 C 14.26 12.5 15 11.75 15 10.84 L 15 4.17 C 15 3.25 14.25 2.5 13.33 2.5 Z',
        photo: 'M 4.51 5 C 5.34 5.01 6 5.68 6 6.51 C 6 6.91 5.84 7.29 5.55 7.57 C 5.27 7.85 4.89 8 4.49 8 C 4.09 8 3.71 7.84 3.43 7.55 C 3.15 7.27 3 6.89 3 6.49 C 3 6.09 3.16 5.71 3.45 5.43 C 3.73 5.15 4.11 5 4.51 5 L 4.51 5 Z M 7.17 11 L 2 11 L 2 10.48 C 2 9.84 2.55 9 3.21 9 L 6 9 C 6.66 9 7.17 9.84 7.17 10.48 L 7.17 11 Z',
        lines: 'M 12.5 6 L 9.5 6 C 9.22 6 9 5.78 9 5.5 C 9 5.22 9.22 5 9.5 5 L 12.5 5 C 12.78 5 13 5.22 13 5.5 C 13 5.78 12.78 6 12.5 6 Z M 12.5 8 L 9.5 8 C 9.22 8 9 7.78 9 7.5 C 9 7.22 9.22 7 9.5 7 L 12.5 7 C 12.78 7 13 7.22 13 7.5 C 13 7.78 12.78 8 12.5 8 Z M 11.5 10 L 9.5 10 C 9.22 10 9 9.78 9 9.5 C 9 9.22 9.22 9 9.5 9 L 11.5 9 C 11.78 9 12 9.22 12 9.5 C 12 9.78 11.78 10 11.5 10 Z'
    },
    postageStamp: {
        edge: 'M 14 1 C 14 1 14 2.5 14 2.5 C 13.25 2.5 13.25 4 14 4 C 14 4 14 5.25 14 5.25 C 13.25 5.25 13.25 6.75 14 6.75 C 14 6.75 14 8.25 14 8.25 C 13.25 8.25 13.25 9.75 14 9.75 C 14 9.75 14 11 14 11 C 13.25 11 13.25 12.5 14 12.5 C 14 12.5 14 14 14 14 C 14 14 12.5 14 12.5 14 C 12.5 13.25 11 13.25 11 14 C 11 14 9.75 14 9.75 14 C 9.75 13.25 8.25 13.25 8.25 14 C 8.25 14 6.75 14 6.75 14 C 6.75 13.25 5.25 13.25 5.25 14 C 5.25 14 4 14 4 14 C 4 13.25 2.5 13.25 2.5 14 C 2.5 14 1 14 1 14 C 1 14 1 12.5 1 12.5 C 1.75 12.5 1.75 11 1 11 C 1 11 1 9.75 1 9.75 C 1.75 9.75 1.75 8.25 1 8.25 C 1 8.25 1 6.75 1 6.75 C 1.75 6.75 1.75 5.25 1 5.25 C 1 5.25 1 4 1 4 C 1.75 4 1.75 2.5 1 2.5 C 1 2.5 1 1 1 1 C 1 1 2.5 1 2.5 1 C 2.5 1.75 4 1.75 4 1 C 4 1 5.25 1 5.25 1 C 5.25 1.75 6.75 1.75 6.75 1 C 6.75 1 8.25 1 8.25 1 C 8.25 1.75 9.75 1.75 9.75 1 C 9.75 1 11 1 11 1 C 11 1.75 12.5 1.75 12.5 1 C 12.5 1 14 1 14 1 Z',
        frame: 'M 12 3 C 12 3 3 3 3 3 L 3 12 L 12 12 C 12 12 12 3 12 3 Z',
        field: 'M 11 4 L 11 11 L 4 11 L 4 4 L 11 4 Z'
    }
};

/** Draws path data of the source box `box` at `scale`, centred on the shape's origin */
const art = (box, scale) => (d, look = BODY) => path(centre(d, scale, box), look);

const clip = art([4, 0, 17, 17], 4);
const tack = art([0, 0, 15, 15], 4.4);
const stamp = art([1, 1, 14, 14], 5);
const basket = art([2, 1, 13, 13.99], 5.4);
const lamp = art([2, 1, 13, 14], 5.4);
const badge = art([0, 2.5, 15, 12.5], 6);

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
        }, { layers: { face: 2, ticks: 3, hands: 3 } }),
        symbol('paperClip', 'Paper clip', 'Show a paper clip for an attachment or papers kept together', [52, 68], {
            paper: clip('M 7 2.5 L 17 2.5 L 17 17 L 7 17 Z'),
            lines: clip('M 13 6 L 15.5 6 M 13 8.5 L 15.5 8.5 M 8.5 11 L 15.5 11 M 8.5 13.5 L 15.5 13.5', ink),
            outline: clip(src.paperclip.outline)
        }, { layers: { paper: 2, lines: 3 } }),
        symbol('thumbtack', 'Thumbtack', 'Show a pinned note, a pin on a board or something fixed', [66, 66], {
            needle: tack(src.thumbTack.needle),
            outline: tack(src.thumbTack.head),
            rim: tack(src.thumbTack.rim)
        }, { layers: { needle: 2, rim: 3 } }),
        symbol('postageStamp', 'Postage stamp', 'Show a stamp for post, mail or sending a letter', [65, 65], {
            outline: stamp(src.postageStamp.edge),
            frame: stamp(src.postageStamp.frame),
            picture: group(0, 0, {
                field: stamp(src.postageStamp.field),
                hills: stamp('M 4 11 L 4 9.2 L 6.2 7 L 8 8.8 L 9.2 7.8 L 11 9.4 L 11 11 Z'),
                sun: stamp('M 8.6 5.6 A 0.9 0.9 0 1 0 10.4 5.6 A 0.9 0.9 0 1 0 8.6 5.6 Z')
            })
        }, { layers: { frame: 2, picture: 3 } }),
        symbol('wastebasket', 'Wastebasket', 'Show a bin for rubbish, deleting or clearing out', [60, 70], {
            outline: basket(src.wastebasket.can),
            ribs: basket('M 5.4 6.5 L 5.8 12.5 M 7.5 6.5 L 7.5 12.5 M 9.6 6.5 L 9.2 12.5', ink),
            lid: basket(src.wastebasket.lid)
        }, { layers: { ribs: 3, lid: 2 } }),
        symbol('deskLamp', 'Desk lamp', 'Show a desk lamp for reading, study or an idea', [60, 70], {
            outline: lamp(src.deskLamp.outline),
            shade: lamp(src.deskLamp.shade),
            cord: group(0, 0, { string: lamp('M 11 8 L 11 10.2', ink), pull: lamp('M 10.5 10.6 A 0.5 0.5 0 1 0 11.5 10.6 A 0.5 0.5 0 1 0 10.5 10.6 Z', SOLID) })
        }, { layers: { shade: 2, cord: 3 } }),
        symbol('idBadge', 'ID badge', 'Show an ID badge for staff, a visitor or a sign-in', [90, 60], {
            outline: badge(src.idBadge.card),
            photo: badge(src.idBadge.photo),
            lines: badge(src.idBadge.lines)
        }, { layers: { photo: 2, lines: 3 } })
    ]
});
