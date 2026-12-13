// Device shapes: everyday electronics as flat clip art, each seen from the front, its body in the first tone layer, its
// screen or working parts in the second and its small details in the third.
import { box, dot, group, notation, oval, paint, path, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const solid = paint.solid();

export default notation({
    key: 'devices',
    short: 'Device',
    title: 'Devices',
    industries: ['technology', 'retail', 'education', 'all'],
    workTypes: ['product pages', 'IT inventories', 'illustrations'],
    uses: ['draw a computer, phone or gadget', 'illustrate electronic devices and equipment'],
    shapes: [
        symbol('laptop', 'Laptop', 'Show a laptop computer', [100, 66], {
            outline: box(72, 48, BODY, { cy: -9, radius: 3 }),
            screen: box(62, 38, BODY, { cy: -10, radius: 1 }),
            base: path('M -44 15 L 44 15 L 50 25.5 Q 50 27 48.5 27 L -48.5 27 Q -50 27 -50 25.5 Z M -9 15 L -7 18.5 L 7 18.5 L 9 15', BODY)
        }, { layers: { screen: 3, base: 2 }, anchors: { n: [0, -33], e: [50, 21], s: [0, 27], w: [-50, 21] } }),
        symbol('phone', 'Phone', 'Show a mobile phone', [44, 80], {
            outline: box(42, 78, BODY, { radius: 7 }),
            screen: box(34, 60, BODY, { cy: -1, radius: 2 }),
            details: path('M -5 -35 L 5 -35 M -6 34 L 6 34', ink)
        }, { layers: { details: 3 } }),
        symbol('tablet', 'Tablet', 'Show a tablet computer', [96, 70], {
            outline: box(94, 68, BODY, { radius: 6 }),
            screen: box(80, 58, BODY, { cx: 2, radius: 2 }),
            camera: dot(1.8, solid, { cx: -42 })
        }, { layers: { camera: 3 } }),
        symbol('monitor', 'Monitor', 'Show a computer monitor or display', [96, 84], {
            stand: path('M -6 18 L 6 18 L 8 36 L -8 36 Z M -22 36 L 22 36 Q 24 36 24 38 Q 24 40 22 40 L -22 40 Q -24 40 -24 38 Q -24 36 -22 36 Z', BODY),
            outline: box(94, 60, BODY, { cy: -12, radius: 3 }),
            screen: box(86, 50, BODY, { cy: -13, radius: 1 })
        }, { layers: { screen: 3 }, anchors: { n: [0, -42], e: [47, -12], s: [0, 40], w: [-47, -12] } }),
        symbol('smartwatch', 'Smartwatch', 'Show a smartwatch or fitness band', [52, 88], {
            strap: box(26, 86, BODY, { radius: 4 }),
            crown: box(5, 10, BODY, { cx: 22.5, cy: -4, radius: 1.5 }),
            outline: box(42, 50, BODY, { radius: 10 }),
            screen: box(32, 40, BODY, { radius: 6 })
        }, { layers: { crown: 1, screen: 3 } }),
        symbol('gameController', 'Game controller', 'Show a video game controller or gamepad', [100, 60], {
            outline: path('M -28 -24 L 28 -24 C 42 -24 48 -14 49 0 L 50 12 C 51 26 38 31 30 22 L 23 14 L -23 14 L -30 22 C -38 31 -51 26 -50 12 L -49 0 C -48 -14 -42 -24 -28 -24 Z', BODY),
            dpad: path('M -32 -14 L -26 -14 L -26 -8 L -20 -8 L -20 -2 L -26 -2 L -26 4 L -32 4 L -32 -2 L -38 -2 L -38 -8 L -32 -8 Z', BODY),
            buttons: group(29, -5, {
                top: dot(3.5, BODY, { cy: -7 }),
                right: dot(3.5, BODY, { cx: 7 }),
                bottom: dot(3.5, BODY, { cy: 7 }),
                left: dot(3.5, BODY, { cx: -7 })
            }),
            sticks: path('M -6 -12 L -2 -12 M 2 -12 L 6 -12', ink)
        }, { layers: { buttons: 3, sticks: 3 } }),
        symbol('desktopPrinter', 'Printer', 'Show a desktop printer', [92, 80], {
            paper: path('M -24 -16 L -24 -38 L 24 -38 L 24 -16 M -16 -30 L 16 -30 M -16 -24 L 8 -24', { ...BODY }),
            outline: box(90, 38, BODY, { cy: -2, radius: 5 }),
            tray: path('M -30 17 L 30 17 L 36 36 Q 36.5 38 34.5 38 L -34.5 38 Q -36.5 38 -36 36 Z', BODY),
            controls: path('M -34 -8 L -18 -8 M 29 -8 L 31 -8', paint.line(2.5))
        }, { layers: { paper: 3, controls: 3 }, anchors: { n: [0, -38], e: [45, -2], s: [0, 38], w: [-45, -2] } }),
        symbol('speaker', 'Speaker', 'Show a loudspeaker box', [58, 88], {
            outline: box(56, 86, BODY, { radius: 6 }),
            drivers: group(0, 0, { tweeter: dot(8, BODY, { cy: -24 }), woofer: dot(18, BODY, { cy: 14 }) }),
            cones: group(0, 0, { tweeter: dot(3, BODY, { cy: -24 }), woofer: dot(7, BODY, { cy: 14 }) })
        }, { layers: { cones: 3 } }),
        symbol('wifiRouter', 'Wi-Fi router', 'Show a wireless router with antennas', [96, 72], {
            antennas: path('M -32 6 L -38 -34 M 32 6 L 38 -34', paint.line(3)),
            outline: box(88, 26, BODY, { cy: 18, radius: 6 }),
            waves: path('M -7 -14 A 10 10 0 0 1 7 -14 M -14 -21 A 20 20 0 0 1 14 -21 M -21 -28 A 30 30 0 0 1 21 -28', ink),
            lights: group(0, 18, { a: dot(2, solid, { cx: -24 }), b: dot(2, solid, { cx: -16 }), c: dot(2, solid, { cx: -8 }), d: dot(2, solid, { cx: 0 }) })
        }, { layers: { antennas: 2, waves: 2, lights: 3 }, anchors: { n: [0, -34], e: [44, 18], s: [0, 31], w: [-44, 18] } }),
        symbol('drone', 'Drone', 'Show a quadcopter drone seen from above', [104, 66], {
            arms: path('M -36 -20 L 36 20 M 36 -20 L -36 20', paint.line(3.5)),
            rotors: group(0, 0, {
                nw: dot(13, BODY, { cx: -36, cy: -20 }),
                ne: dot(13, BODY, { cx: 36, cy: -20 }),
                sw: dot(13, BODY, { cx: -36, cy: 20 }),
                se: dot(13, BODY, { cx: 36, cy: 20 })
            }),
            hubs: group(0, 0, {
                nw: dot(2.5, solid, { cx: -36, cy: -20 }),
                ne: dot(2.5, solid, { cx: 36, cy: -20 }),
                sw: dot(2.5, solid, { cx: -36, cy: 20 }),
                se: dot(2.5, solid, { cx: 36, cy: 20 })
            }),
            outline: box(26, 22, BODY, { radius: 7 }),
            lens: dot(4, BODY)
        }, { layers: { arms: 1, rotors: 3, hubs: 2, lens: 2 } }),
        symbol('desktopTower', 'Desktop tower', 'Show a desktop computer tower', [56, 92], {
            outline: box(52, 90, BODY, { radius: 4 }),
            bays: path('M -18 -36 L 18 -36 L 18 -28 L -18 -28 Z M -18 -24 L 18 -24 L 18 -16 L -18 -16 Z', BODY),
            button: dot(4.5, BODY, { cy: -2 }),
            vents: path('M -14 18 L 14 18 M -14 24 L 14 24 M -14 30 L 14 30 M -14 36 L 14 36', ink)
        }, { layers: { bays: 2, button: 3, vents: 3 } }),
        symbol('keyboard', 'Keyboard', 'Show a computer keyboard for typing', [104, 44], {
            outline: box(102, 42, BODY, { radius: 4 }),
            keys: group(0, 0, Object.fromEntries([-12, -3, 6].flatMap((y, row) => Array.from({ length: 10 - row }, (_, i) => [`r${row}k${String.fromCharCode(97 + i)}`, box(7, 7, BODY, { cx: -40.5 + row * 4.5 + i * 9, cy: y, radius: 1 })])))),
            spacebar: box(46, 5, BODY, { cy: 14, radius: 1 })
        }, { layers: { keys: 2, spacebar: 3 } }),
        symbol('computerMouse', 'Computer mouse', 'Show a computer mouse for pointing and clicking', [48, 84], {
            cable: path('M 0 -26 C 0 -34 4 -36 8 -38 C 12 -40 12 -42 10 -42', paint.line(2)),
            outline: path('M 0 -26 C 18 -26 22 -10 22 8 C 22 28 14 38 0 38 C -14 38 -22 28 -22 8 C -22 -10 -18 -26 0 -26 Z', BODY),
            buttons: path('M -21.5 -2 C -8 1 8 1 21.5 -2 M 0 -26 L 0 0', ink),
            wheel: box(5, 11, BODY, { cy: -13, radius: 2.5 })
        }, { layers: { cable: 1, buttons: 2, wheel: 3 } }),
        symbol('rackServer', 'Rack server', 'Show a rack-mounted server unit', [104, 48], {
            outline: box(88, 44, BODY, { radius: 3 }),
            ears: path('M -44 -20 L -51 -20 L -51 20 L -44 20 Z M 44 -20 L 51 -20 L 51 20 L 44 20 Z', BODY),
            bays: group(0, 0, Object.fromEntries([[-30, -9], [-10, -9], [-30, 9], [-10, 9]].map(([cx, cy], i) => [`bay${String.fromCharCode(65 + i)}`, box(17, 13, BODY, { cx, cy, radius: 1.5 })]))),
            vents: path('M 6 -12 L 6 12 M 12 -12 L 12 12 M 18 -12 L 18 12 M 24 -12 L 24 12', ink),
            lights: group(0, 0, { a: dot(2, solid, { cx: 35, cy: -10 }), b: dot(2, solid, { cx: 35, cy: -3 }), screws: path('M -47.5 -14 L -47.5 -12 M -47.5 12 L -47.5 14 M 47.5 -14 L 47.5 -12 M 47.5 12 L 47.5 14', paint.line(2.5)) })
        }, { layers: { ears: 1, bays: 2, vents: 3, lights: 3 } }),
        symbol('vrHeadset', 'VR headset', 'Show a virtual reality headset', [100, 52], {
            strap: path('M -40 -2 L -48 -2 L -48 6 L -40 6 M 40 -2 L 48 -2 L 48 6 L 40 6 M -22 -16 Q 0 -30 22 -16', paint.line(3)),
            outline: path('M -36 -16 Q -40 -16 -40 -12 L -40 16 Q -40 22 -34 22 L -13 22 Q -9 22 -7 17 Q 0 8 7 17 Q 9 22 13 22 L 34 22 Q 40 22 40 16 L 40 -12 Q 40 -16 36 -16 Z', BODY),
            visor: path('M -32 -10 L 32 -10 Q 34 -10 34 -8 L 34 10 Q 34 12 32 12 L 12 12 Q 7 4 0 4 Q -7 4 -12 12 L -32 12 Q -34 12 -34 10 L -34 -8 Q -34 -10 -32 -10 Z', BODY),
            sensors: group(0, 0, { left: dot(2.2, solid, { cx: -24, cy: -2 }), right: dot(2.2, solid, { cx: 24, cy: -2 }) })
        }, { layers: { strap: 1, visor: 2, sensors: 3 } }),
        symbol('smartSpeaker', 'Smart speaker', 'Show a voice-controlled smart speaker', [52, 84], {
            outline: path('M -24 -32 A 24 7 0 0 1 24 -32 L 24 34 A 24 7 0 0 1 -24 34 Z', BODY),
            top: oval(48, 14, BODY, { cy: -32 }),
            ring: oval(34, 8, paint.line(2.5), { cy: -32 }),
            fabric: group(0, 0, Object.fromEntries([-16, -8, 0, 8, 16, 24].flatMap((y, row) => [-15, -9, -3, 3, 9, 15].map((x, col) => [`d${String.fromCharCode(97 + row)}${String.fromCharCode(97 + col)}`, dot(1.4, solid, { cx: x + (row % 2) * 3 - 1.5, cy: y })]))))
        }, { layers: { top: 2, ring: 3, fabric: 3 } }),
        symbol('television', 'Television', 'Show a television set or a screen', [104, 80], {
            stand: path('M -30 22 L -38 38 M 30 22 L 38 38', paint.line(3)),
            outline: box(102, 66, BODY, { cy: -6, radius: 3 }),
            screen: box(92, 54, BODY, { cy: -8, radius: 1 }),
            light: dot(1.6, solid, { cx: 44, cy: 23 })
        }, { layers: { stand: 1, screen: 2, light: 3 }, texts: { screen: text('the screen', [[-40, -30], [40, 14]]) } })
    ]
});
