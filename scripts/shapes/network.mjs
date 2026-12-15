// IT and network shapes: generic devices and cloud building blocks, drawn plainly. No vendor's icons.
import { box, dot, group, lines, mark, notation, oval, paint, path, poly, regular, segment, symbol } from './kit.mjs';

const S = 48;
const thin = paint.line(1.5);
const LIGHT = { ...paint.line(1.2), stroke: '{color.text.muted}' };

export default notation({
    key: 'network',
    short: 'Network',
    title: 'IT and network',
    industries: ['IT', 'telecom'],
    workTypes: ['infrastructure planning', 'security review'],
    uses: ['draw a network or IT infrastructure diagram', 'map servers, cloud services and devices'],
    shapes: [
        symbol('server', 'Server', 'Show a server in a network diagram', [36, S], {
            outline: box(36, S, paint.surface(), { radius: 3 }),
            bays: path('M -12 -12 L 12 -12 M -12 0 L 12 0 M -12 12 L 12 12', LIGHT),
            led: dot(2, paint.toneSolid('success'), { cx: 10, cy: -18 })
        }),
        symbol('rack', 'Rack', 'Show a rack of servers in a data centre', [40, 64], {
            outline: box(40, 64, paint.surface(), { radius: 2 }),
            units: path('M -16 -22 L 16 -22 M -16 -12 L 16 -12 M -16 -2 L 16 -2 M -16 8 L 16 8 M -16 18 L 16 18', LIGHT)
        }),
        symbol('desktop', 'Desktop', 'Show a desktop computer in a network', [S, 44], {
            outline: box(S, 32, paint.surface(), { radius: 3, cy: -6 }),
            stand: path('M -6 10 L -9 21 L 9 21 L 6 10', thin)
        }),
        symbol('laptop', 'Laptop', 'Show a laptop in a network diagram', [52, 34], {
            outline: box(38, 26, paint.surface(), { radius: 2, cy: -4 }),
            base: poly([[-26, 11], [26, 11], [22, 17], [-22, 17]])
        }),
        symbol('phone', 'Phone', 'Show a mobile phone in a network diagram', [26, 46], { outline: box(26, 46, paint.surface(), { radius: 5 }), button: dot(2.5, thin, { cy: 17 }) }),
        symbol('tablet', 'Tablet', 'Show a tablet in a network diagram', [40, 52], { outline: box(40, 52, paint.surface(), { radius: 5 }), button: dot(2.5, thin, { cy: 21 }) }),
        symbol('router', 'Router', 'Show a router between networks', [S, 30], {
            outline: oval(S, 30),
            arrows: path('M -14 -4 L -4 -4 M -8 -8 L -4 -4 L -8 0 M 14 4 L 4 4 M 8 0 L 4 4 L 8 8', thin)
        }),
        symbol('switch', 'Switch', 'Show a network switch', [56, 28], {
            outline: box(56, 28, paint.surface(), { radius: 3 }),
            arrows: path('M -18 -5 L 18 -5 M 13 -9 L 18 -5 L 13 -1 M 18 5 L -18 5 M -13 1 L -18 5 L -13 9', thin)
        }),
        symbol('hub', 'Hub', 'Show a network hub that repeats to every port', [56, 28], {
            outline: box(56, 28, paint.surface(), { radius: 3 }),
            ports: path('M -18 4 L -18 -6 M -6 4 L -6 -6 M 6 4 L 6 -6 M 18 4 L 18 -6 M -18 4 L 18 4', thin)
        }),
        symbol('modem', 'Modem', 'Show a modem that links a site to its provider', [52, 36], {
            outline: box(52, 22, paint.surface(), { radius: 4, cy: 6 }),
            antenna: path('M 16 -5 L 20 -18', thin),
            lights: path('M -16 6 L -14 6 M -8 6 L -6 6 M 0 6 L 2 6', paint.line(3))
        }, { layers: { lights: 3 }, slot: 'fixture' }),
        symbol('vpnGateway', 'VPN gateway', 'Show a VPN gateway that tunnels between networks', [52, 40], {
            outline: box(52, 40, paint.surface(), { radius: 6 }),
            tunnel: path('M -20 -6 L 20 -6 M -20 6 L 20 6', thin),
            shackle: path('M -5 -1 L -5 -10 A 5 5 0 0 1 5 -10 L 5 -1', thin),
            body: box(14, 10, paint.surface(), { cy: 3, radius: 1 })
        }, { layers: { body: 3, shackle: 3 } }),
        symbol('firewall', 'Firewall', 'Show a firewall that guards a network', [S, 40], {
            outline: box(S, 40, paint.tone('danger'), { radius: 2 }),
            bricks: path('M -24 -7 L 24 -7 M -24 6 L 24 6 M -8 -20 L -8 -7 M 10 -7 L 10 6 M -8 6 L -8 20', { ...paint.line(1.2), stroke: '{color.danger.base}' })
        }),
        symbol('loadBalancer', 'Load balancer', 'Show a load balancer spreading traffic', [S, 36], {
            outline: box(S, 36, paint.surface(), { radius: 18 }),
            fan: path('M -14 0 L -2 0 M -2 0 L 12 -9 M -2 0 L 12 0 M -2 0 L 12 9', thin)
        }),
        symbol('accessPoint', 'Access point', 'Show a wireless access point', [40, 40], {
            outline: dot(7, paint.surface(), { cy: 10 }),
            waves: path('M -10 -2 A 14 14 0 0 1 10 -2 M -17 -9 A 24 24 0 0 1 17 -9', thin)
        }, { anchors: { n: [0, -15], e: [7, 10], s: [0, 17], w: [-7, 10] } }),
        symbol('printer', 'Printer', 'Show a printer on a network', [S, 40], {
            outline: box(S, 22, paint.surface(), { radius: 3, cy: 2 }),
            paper: box(28, 10, paint.surface(), { cy: -14 }),
            tray: box(28, 9, paint.surface(), { cy: 16 })
        }),
        symbol('storage', 'Storage', 'Show a storage array or NAS', [S, 40], {
            outline: box(S, 40, paint.surface(), { radius: 3 }),
            disks: path('M -18 -7 L 18 -7 M -18 6 L 18 6', LIGHT)
        }),
        symbol('database', 'Database', 'Show a database server', [40, S], {
            outline: path('M -20 -18 A 20 6 0 0 1 20 -18 L 20 18 A 20 6 0 0 1 -20 18 Z'),
            rims: path('M -20 -18 A 20 6 0 0 0 20 -18 M -20 -6 A 20 6 0 0 0 20 -6 M -20 6 A 20 6 0 0 0 20 6', { ...paint.surface(), fill: 'transparent' })
        }),
        symbol('cloud', 'Cloud', 'Show a cloud or the internet', [72, 46], {
            outline: path('M -22 20 C -38 20 -38 0 -24 -2 C -26 -18 -6 -24 2 -12 C 8 -24 30 -20 26 -4 C 40 -2 38 20 22 20 Z')
        }, { label: 'inside' }),
        symbol('container', 'Container', 'Show a software container', [44, 40], {
            outline: box(44, 32, paint.surface(), { radius: 2 }),
            ribs: path('M -14 -12 L -14 12 M -5 -12 L -5 12 M 4 -12 L 4 12 M 13 -12 L 13 12', LIGHT)
        }),
        symbol('virtualMachine', 'Virtual machine', 'Show a virtual machine on a host', [44, 40], {
            outline: box(44, 40, { ...paint.surface(), dash: [5, 3] }, { radius: 3 }),
            screen: box(26, 16, thin, { radius: 2, cy: -3 }),
            mark: mark('VM', 0, 13, { size: 8 })
        }),
        symbol('function', 'Function', 'Show a serverless function', [44, 44], {
            outline: poly(regular(6, 22, 30)),
            sign: mark('ƒ', 0, 1, { size: 18, weight: 400 })
        }),
        symbol('queue', 'Queue', 'Show a message queue between services', [56, 30], {
            outline: box(56, 30, paint.surface(), { radius: 3 }),
            slots: path('M -14 -15 L -14 15 M 0 -15 L 0 15 M 14 -15 L 14 15', LIGHT)
        }),
        symbol('bucket', 'Bucket', 'Show object storage for files', [40, 44], { outline: poly([[-20, -18], [20, -18], [15, 22], [-15, 22]]), rim: oval(40, 10, paint.surface(), { cy: -18 }) }),
        symbol('cache', 'Cache', 'Show a fast in-memory cache', [44, 44], { outline: box(44, 44, paint.surface(), { radius: 6 }), bolt: poly([[3, -15], [-9, 3], [-1, 3], [-4, 15], [9, -3], [1, -3]], paint.toneSolid('warning')) }),
        symbol('cdn', 'CDN', 'Show a content delivery network', [46, 46], {
            outline: dot(23),
            globe: path('M -23 0 L 23 0 M 0 -23 C -12 -10 -12 10 0 23 M 0 -23 C 12 -10 12 10 0 23', LIGHT)
        }),
        symbol('apiGateway', 'API gateway', 'Show the gateway in front of an API', [52, 40], {
            outline: box(52, 40, paint.surface(), { radius: 6 }),
            braces: mark('{ }', 0, 1, { size: 16 })
        }),
        symbol('user', 'User', 'Show a person using a system', [36, 40], {
            outline: path('M -18 20 C -18 4 18 4 18 20 Z'),
            head: dot(9, paint.surface(), { cy: -9 })
        }),
        symbol('users', 'Users', 'Show a group of people using a system', [52, 40], {
            back: group(10, -4, { head: dot(8, paint.surface(), { cy: -9 }), body: path('M -16 18 C -16 4 16 4 16 18 Z') }),
            outline: path('M -24 20 C -24 6 8 6 8 20 Z'),
            head: dot(8, paint.surface(), { cx: -8, cy: -6 })
        }),
        symbol('ipCamera', 'IP camera', 'Show a network security camera', [52, 36], {
            outline: path('M -22 -16 L 14 -16 L 18 -2 L -18 -2 Z'),
            lens: dot(3, thin, { cx: 12, cy: -9 }),
            mount: path('M -4 -2 L -4 10 L -22 10 M -22 4 L -22 16', thin)
        }, { layers: { lens: 3 }, slot: 'fixture' }),
        symbol('ipPhone', 'IP phone', 'Show a desk phone on the network', [52, 40], {
            outline: path('M -24 18 L -20 -6 L 20 -6 L 24 18 Z'),
            handset: path('M -24 -12 C -24 -20 24 -20 24 -12 L 16 -10 L 12 -14 C 6 -16 -6 -16 -12 -14 L -16 -10 Z'),
            keys: path('M -8 2 L -4 2 M 2 2 L 6 2 M -10 9 L -6 9 M 0 9 L 4 9 M 10 9 L 14 9', paint.line(2))
        }, { layers: { keys: 3 }, slot: 'fixture' }),
        symbol('iotDevice', 'Device', 'Show a sensor or connected device', [36, 36], {
            outline: box(28, 28, paint.surface(), { radius: 4 }),
            pins: path('M -8 -14 L -8 -18 M 0 -14 L 0 -18 M 8 -14 L 8 -18 M -8 14 L -8 18 M 0 14 L 0 18 M 8 14 L 8 18', thin)
        }),
        symbol('key', 'Secret', 'Show a key or secret store', [44, 24], { outline: dot(9, paint.surface(), { cx: -12 }), shaft: lines([[-3, 0], [20, 0], [20, 7], [14, 7], [14, 0]], thin) }),
        symbol('lock', 'Lock', 'Show encryption or a secured link', [30, 36], { outline: box(30, 22, paint.surface(), { radius: 3, cy: 7 }), shackle: path('M -9 -4 L -9 -10 A 9 9 0 0 1 9 -10 L 9 -4', thin) }),
        symbol('monitor', 'Monitoring', 'Show logging or monitoring of a system', [S, 36], {
            outline: box(S, 36, paint.surface(), { radius: 3 }),
            pulse: lines([[-18, 2], [-8, 2], [-4, -9], [2, 11], [6, 2], [18, 2]], { ...paint.line(1.5), stroke: '{color.accent.base}' })
        }),
        symbol('mail', 'Mail', 'Show an email service or message', [44, 30], { outline: box(44, 30, paint.surface(), { radius: 2 }), flap: lines([[-22, -15], [0, 3], [22, -15]], thin) }),
        symbol('zone', 'Network zone', 'Show a subnet, VPC or trust zone', [300, 200], { outline: box(300, 200, { ...paint.line(), dash: [8, 5] }, { radius: 10 }) }, { labelAt: [0, -86] }),
        symbol('link', 'Link', 'Show a network link between devices', [80, 4], { outline: segment([-40, 0], [40, 0], paint.line(2)) }, { label: 'above', anchors: { w: [-40, 0], e: [40, 0] } })
    ]
});
