// Mechanical shapes: machine elements as engineering drawings and ISO 3952 kinematic diagrams draw them, centred on their
// axis. Rotating parts are seen end on, fasteners from the side; marks such as the weld and surface-finish symbols sit
// on a drawing beside a part.
import { box, dot, lines, mark, notation, paint, path, poly, regular, segment, symbol } from './kit.mjs';
import { fit } from './trace.mjs';

const ink = paint.line(1.5);
const thin = paint.line(1);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
/** A centre cross of half-length r, in a chain line */
const centre = (r) => path(`M ${-r} 0 L ${r} 0 M 0 ${-r} L 0 ${r}`, { ...thin, dash: [6, 2, 1, 2] });
const round = (value) => Math.round(value * 100) / 100;

/** A gear's outline: `teeth` teeth between radii `root` and `tip`, each tooth a trapezoid */
function gearPath(teeth, root, tip) {
    const step = (Math.PI * 2) / teeth;
    const at = (r, angle) => `${round(r * Math.cos(angle))} ${round(r * Math.sin(angle))}`;
    let d = '';
    for (let index = 0; index < teeth; index += 1) {
        const a = index * step - Math.PI / 2;
        d += `${index === 0 ? 'M' : 'L'} ${at(root, a - step * 0.3)} L ${at(tip, a - step * 0.15)} L ${at(tip, a + step * 0.15)} L ${at(root, a + step * 0.3)} `;
    }
    return `${d}Z`;
}

/** A zigzag between x = ±half, `turns` peaks of height `rise` */
function zigzag(half, turns, rise) {
    const step = (half * 2) / (turns * 2);
    const points = [[-half - 8, 0], [-half, 0]];
    for (let index = 0; index < turns * 2; index += 1) points.push([-half + step * (index + 0.5), index % 2 === 0 ? -rise : rise]);
    points.push([half, 0], [half + 8, 0]);
    return points;
}

/** A thread seen from the side: short slanted strokes along a shank from x0 to x1, h high */
function thread(x0, x1, h) {
    let d = '';
    for (let x = x0; x <= x1 - 3; x += 4) d += `M ${x} ${-h / 2} L ${x + 3} ${h / 2} `;
    return d.trim();
}

export default notation({
    key: 'mechanical',
    short: 'Mechanical',
    title: 'Mechanical parts',
    industries: ['manufacturing', 'automotive', 'robotics', 'education'],
    workTypes: ['machine design', 'kinematic diagrams', 'assembly drawings'],
    uses: ['draw a mechanism or machine assembly', 'sketch gears, springs, bearings and fasteners'],
    shapes: [
        symbol('spurGear', 'Spur gear', 'Show a spur gear seen end on', [64, 64], { outline: path(gearPath(16, 26, 32), BODY), hub: dot(8, BODY), axis: centre(12) }),
        symbol('gearPair', 'Gear pair', 'Show two gears meshing in a gear train', [96, 56], {
            outline: dot(26, BODY, { cx: -20 }),
            small: dot(16, BODY, { cx: 26 }),
            pitch: path('M -20 -2 L -20 2 M -22 0 L -18 0 M 26 -2 L 26 2 M 24 0 L 28 0', ink)
        }, { anchors: { w: [-46, 0], e: [42, 0], n: [-20, -26], s: [-20, 26] } }),
        symbol('rack', 'Rack', 'Show a rack that turns rotation into a line', [96, 28], {
            outline: path('M -48 14 L -48 0 ' + Array.from({ length: 8 }, (_, i) => `L ${-46 + i * 12} 0 L ${-43 + i * 12} -12 L ${-37 + i * 12} -12 L ${-34 + i * 12} 0`).join(' ') + ' L 48 0 L 48 14 Z', BODY)
        }),
        symbol('bevelGear', 'Bevel gear', 'Show a bevel gear that turns the drive a right angle', [80, 68], {
            // Two mitre cones on shafts at a right angle whose pitch cones share one apex; they mesh along their shared slant
            outline: poly([[-10, -12], [-22, -24], [-22, 32], [-10, 20]], BODY),
            other: poly([[-10, -12], [22, -12], [34, -24], [-22, -24]], BODY),
            shafts: path('M -22 4 L -38 4 M 6 -24 L 6 -34', ink),
            axes: path('M -38 4 L 6 4 L 6 -34', { ...thin, dash: [6, 2, 1, 2] })
        }, { anchors: { w: [-38, 4], n: [6, -34] }, layers: { axes: 3 } }),
        symbol('wormGear', 'Worm gear', 'Show a worm driving a gear at a right angle', [80, 64], {
            outline: dot(20, BODY, { cy: -10 }),
            worm: box(64, 14, BODY, { cy: 18, radius: 3 }),
            helix: path('M -24 11 L -18 25 M -14 11 L -8 25 M -4 11 L 2 25 M 6 11 L 12 25 M 16 11 L 22 25', thin)
        }),
        symbol('compressionSpring', 'Compression spring', 'Show a spring that pushes back when squeezed', [88, 28], { outline: lines(zigzag(36, 6, 12), ink) }, { anchors: { w: [-44, 0], e: [44, 0] } }),
        symbol('tensionSpring', 'Tension spring', 'Show a spring that pulls back when stretched', [96, 28], {
            outline: path('M -34 0 ' + Array.from({ length: 7 }, (_, i) => `A 5 10 0 1 1 ${-34 + (i + 1) * 9.7} 0`).join(' '), ink),
            hooks: path('M -34 0 A 6 6 0 1 0 -46 0 M 34 0 A 6 6 0 1 1 46 0', ink)
        }, { anchors: { w: [-46, 0], e: [46, 0] } }),
        symbol('torsionSpring', 'Torsion spring', 'Show a spring that resists a twist', [56, 56], {
            outline: path('M 0 0 m -18 0 a 18 18 0 1 1 36 0 a 14 14 0 1 1 -28 0 a 10 10 0 1 1 20 0', ink),
            legs: path('M -18 0 L -28 -20 M 18 0 L 28 -20', ink)
        }),
        symbol('ballBearing', 'Ball bearing', 'Show a ball bearing around a shaft', [64, 64], {
            outline: dot(30, BODY),
            inner: dot(14, BODY),
            balls: { component: 'drawGroup', x: 0, y: 0, children: Object.fromEntries(regular(8, 22).map(([x, y], i) => [`b${String.fromCharCode(97 + i)}`, dot(5, paint.sunken(), { cx: x, cy: y })])) },
            axis: centre(8)
        }),
        symbol('rollerBearing', 'Roller bearing', 'Show a roller bearing on a shaft', [64, 48], {
            outline: box(64, 48, { ...ink, fill: 'transparent' }),
            rollers: path('M -24 -16 L -12 -16 L -12 -4 L -24 -4 Z M 12 -16 L 24 -16 L 24 -4 L 12 -4 Z M -24 4 L -12 4 L -12 16 L -24 16 Z M 12 4 L 24 4 L 24 16 L 12 16 Z', BODY),
            shaft: path('M -32 0 L 32 0', { ...thin, dash: [6, 2, 1, 2] })
        }),
        symbol('shaft', 'Shaft', 'Show a shaft that carries rotation', [96, 16], { outline: box(88, 14, BODY, { radius: 2 }), axis: path('M -48 0 L 48 0', { ...thin, dash: [6, 2, 1, 2] }) }, { anchors: { w: [-44, 0], e: [44, 0] } }),
        symbol('pulley', 'Pulley', 'Show a pulley or sheave seen end on', [56, 56], { outline: dot(26, BODY), groove: dot(20, { ...thin, fill: 'transparent' }), hub: dot(6, BODY), axis: centre(10) }),
        symbol('beltDrive', 'Belt drive', 'Show two pulleys joined by a belt', [110, 56], {
            belt: path('M -32 -26 L 38 -15 M -32 26 L 38 15', ink),
            outline: dot(26, BODY, { cx: -32 }),
            driven: dot(15, BODY, { cx: 38 }),
            hubs: path('M -34 0 L -30 0 M -32 -2 L -32 2 M 36 0 L 40 0 M 38 -2 L 38 2', ink)
        }, { anchors: { w: [-58, 0], e: [53, 0], n: [-32, -26], s: [-32, 26] } }),
        symbol('sprocket', 'Chain sprocket', 'Show a chain sprocket seen end on', [60, 60], { outline: path(gearPath(12, 24, 29), BODY), chain: dot(26, { ...thin, fill: 'transparent', dash: [3, 3] }), hub: dot(7, BODY) }),
        symbol('chainDrive', 'Chain drive', 'Show two sprockets joined by a chain', [110, 56], {
            chain: path('M -32 -26 L 38 -16 M -32 26 L 38 16', { ...ink, dash: [4, 2] }),
            outline: path(fit(gearPath(14, 22, 26), 1, -32, 0), BODY),
            driven: path(fit(gearPath(9, 13, 16), 1, 38, 0), BODY),
            hubs: path('M -34 0 L -30 0 M -32 -2 L -32 2 M 36 0 L 40 0 M 38 -2 L 38 2', ink)
        }, { anchors: { w: [-58, 0], e: [54, 0], n: [-32, -26], s: [-32, 26] } }),
        symbol('flywheel', 'Flywheel', 'Show a flywheel that stores rotating energy', [64, 64], {
            outline: dot(30, BODY),
            rim: dot(23, { ...thin, fill: 'transparent' }),
            spokes: path('M 0 -23 L 0 23 M -23 0 L 23 0 M -16.3 -16.3 L 16.3 16.3 M 16.3 -16.3 L -16.3 16.3', thin),
            hub: dot(6, BODY)
        }),
        symbol('ratchet', 'Ratchet and pawl', 'Show a ratchet wheel held by a pawl so it turns one way', [72, 64], {
            outline: path(`${Array.from({ length: 12 }, (_, i) => {
                const a0 = (i * 30 - 90) * Math.PI / 180;
                const a1 = ((i + 1) * 30 - 90) * Math.PI / 180;
                return `${i === 0 ? 'M' : 'L'} ${round(18 * Math.cos(a0))} ${round(18 * Math.sin(a0))} L ${round(26 * Math.cos(a1))} ${round(26 * Math.sin(a1))}`;
            }).join(' ')} Z`, BODY),
            pawl: path('M 34 -30 L 13 -22 L 10 -19 L 15 -19 L 34 -26 Z', BODY),
            pivot: dot(2.5, paint.solid(), { cx: 32, cy: -28 }),
            hub: dot(5, BODY)
        }, { layers: { pivot: 3 } }),
        symbol('cam', 'Cam and follower', 'Show a cam that drives a follower up and down', [56, 84], {
            outline: path('M 0 -10 C 18 -10 22 14 10 26 C 2 34 -14 32 -20 22 C -26 10 -18 -10 0 -10 Z', BODY),
            follower: path('M 0 -10 L 0 -40 M -6 -40 L 6 -40', ink),
            guide: path('M -8 -30 L -8 -22 M 8 -30 L 8 -22', thin),
            hub: dot(3, paint.solid(), { cy: 12 })
        }, { anchors: { n: [0, -40], s: [0, 32] } }),
        symbol('pistonCrank', 'Piston and crank', 'Show a piston driven by a crank and rod', [60, 100], {
            cylinder: path('M -18 -50 L -18 -10 M 18 -50 L 18 -10 M -18 -50 L 18 -50', ink),
            outline: box(32, 18, BODY, { cy: -30 }),
            rod: path('M 0 -22 L 12 26', ink),
            crank: dot(16, { ...thin, fill: 'transparent' }, { cy: 34 }),
            pins: path('M 0 34 L 12 26', ink)
        }, { anchors: { n: [0, -50], s: [0, 50] } }),
        symbol('coupling', 'Shaft coupling', 'Show a coupling that joins two shafts', [96, 40], {
            shafts: path('M -48 0 L -12 0 M 12 0 L 48 0', paint.line(4)),
            outline: box(10, 36, BODY, { cx: -7 }),
            other: box(10, 36, BODY, { cx: 7 }),
            bolts: path('M -12 -12 L 12 -12 M -12 12 L 12 12', thin)
        }, { anchors: { w: [-48, 0], e: [48, 0] } }),
        symbol('clutch', 'Clutch', 'Show a clutch that connects and disconnects a drive', [80, 44], {
            shafts: path('M -40 0 L -10 0 M 10 0 L 40 0', paint.line(3)),
            outline: path('M -10 -20 L -10 20', paint.line(3)),
            plate: path('M 10 -20 L 10 20', paint.line(3)),
            gap: path('M -4 -6 L 4 0 L -4 6', thin)
        }, { anchors: { w: [-40, 0], e: [40, 0] } }),
        symbol('brake', 'Brake', 'Show a drum brake with its shoes', [64, 64], {
            outline: dot(22, BODY),
            shoes: path('M -28 -16 A 32 32 0 0 0 -28 16 M 28 -16 A 32 32 0 0 1 28 16', paint.line(4)),
            hub: dot(5, BODY)
        }),
        symbol('hexBolt', 'Hex bolt', 'Show a hex bolt seen from the side', [96, 28], {
            outline: path('M -48 -14 L -32 -14 L -32 14 L -48 14 Z M -48 -5 L -32 -5 M -48 5 L -32 5', BODY),
            shank: box(76, 12, BODY, { cx: 6 }),
            thread: path(thread(8, 44, 12), thin)
        }, { anchors: { w: [-48, 0], e: [44, 0] } }),
        symbol('hexNut', 'Hex nut', 'Show a hex nut seen end on', [40, 40], { outline: poly(regular(6, 20, 30), BODY), bore: dot(9, BODY), thread: dot(11, { ...thin, fill: 'transparent', dash: [12, 4] }) }),
        symbol('washer', 'Washer', 'Show a flat washer seen end on', [36, 36], { outline: dot(17, BODY), bore: dot(8, paint.sunken()) }),
        symbol('screw', 'Countersunk screw', 'Show a countersunk screw seen from the side', [92, 24], {
            outline: poly([[-46, -12], [-36, -5], [-36, 5], [-46, 12]], BODY),
            shank: path('M -36 -5 L 38 -5 L 46 0 L 38 5 L -36 5', BODY),
            thread: path(thread(-10, 36, 10), thin),
            slot: segment([-44, 0], [-40, 0], paint.line(2))
        }, { anchors: { w: [-46, 0], e: [46, 0] } }),
        symbol('rivet', 'Rivet', 'Show a rivet that joins two plates', [64, 28], {
            outline: path('M -24 -12 A 10 12 0 0 0 -24 12 Z', BODY),
            shank: box(48, 10, BODY, { cx: 0 }),
            plates: path('M -10 -14 L -10 14 M 10 -14 L 10 14', thin)
        }, { anchors: { w: [-34, 0], e: [24, 0] } }),
        symbol('lever', 'Lever', 'Show a lever on a fulcrum', [96, 44], {
            outline: box(92, 6, BODY, { cy: -6, radius: 2 }),
            fulcrum: poly([[-20, -2], [-8, 20], [-32, 20]], BODY),
            ground: path('M -40 22 L 0 22', ink)
        }, { anchors: { w: [-46, -6], e: [46, -6], s: [-20, 22] } }),
        symbol('fixedSupport', 'Fixed support', 'Show a fixed frame or ground of a mechanism', [64, 24], {
            outline: path('M -30 -8 L 30 -8', paint.line(2)),
            hatch: path('M -26 -8 L -32 4 M -14 -8 L -20 4 M -2 -8 L -8 4 M 10 -8 L 4 4 M 22 -8 L 16 4', thin)
        }, { anchors: { n: [0, -8] } }),
        symbol('pinJoint', 'Pin joint', 'Show a pin joint that lets two links turn', [56, 40], {
            links: path('M -26 10 L 0 0 L 26 10', paint.line(3)),
            outline: dot(6, BODY)
        }, { anchors: { w: [-26, 10], e: [26, 10], n: [0, -6] } }),
        symbol('sliderJoint', 'Slider', 'Show a sliding (prismatic) pair on a guide', [80, 36], {
            guide: path('M -40 10 L 40 10', paint.line(2)),
            hatch: path('M -34 10 L -40 18 M -20 10 L -26 18 M -6 10 L -12 18 M 8 10 L 2 18 M 22 10 L 16 18 M 36 10 L 30 18', thin),
            outline: box(28, 16, BODY, { cy: 0 }),
            link: path('M 0 -8 L 0 -18', ink)
        }, { anchors: { w: [-40, 10], e: [40, 10], n: [0, -18] }, layers: { hatch: 3 } }),
        symbol('universalJoint', 'Universal joint', 'Show a universal joint between shafts at an angle', [96, 44], {
            shafts: path('M -48 0 L -14 0 M 14 0 L 44 -14', paint.line(3)),
            outline: path('M -14 -12 L -6 -12 A 8 12 0 0 1 -6 12 L -14 12', ink),
            other: path('M 14 -12 L 6 -12 A 8 12 0 0 0 6 12 L 14 12', ink),
            cross: dot(3, paint.solid())
        }, { anchors: { w: [-48, 0], e: [44, -14] }, layers: { cross: 3, other: 1 } }),
        symbol('weldSymbol', 'Weld symbol', 'Mark a fillet weld on a drawing', [88, 48], {
            outline: path('M -40 16 L -20 -12 L 40 -12', ink),
            head: poly([[-40, 16], [-33, 4], [-29, 9]], paint.solid()),
            fillet: poly([[0, -12], [0, -26], [14, -12]], { ...ink, fill: 'transparent' })
        }, { anchors: { w: [-40, 16], e: [40, -12] } }),
        symbol('surfaceFinish', 'Surface finish', 'Mark the surface finish a face needs', [44, 36], {
            outline: lines([[-16, 0], [-8, 14], [8, -16], [22, -16]], ink),
            value: mark('Ra', 10, -8, { size: 9, weight: 500 })
        }, { label: 'none' }),
        symbol('datumFeature', 'Datum feature', 'Mark a datum feature of a part', [32, 52], {
            outline: box(24, 20, BODY, { cy: -14 }),
            stem: segment([0, -4], [0, 14], ink),
            foot: poly([[-8, 24], [8, 24], [0, 14]], paint.solid()),
            letter: mark('A', 0, -14, { size: 12 })
        }, { label: 'none', anchors: { s: [0, 24] } }),
        symbol('centreMark', 'Centre mark', 'Mark the centre of a hole or circle', [48, 48], { outline: dot(14, { ...ink, fill: 'transparent' }), lines: path('M -24 0 L -4 0 M 4 0 L 24 0 M 0 -24 L 0 -4 M 0 4 L 0 24 M -2 0 L 2 0', { ...thin, dash: [8, 2, 2, 2] }) }, { label: 'none' })
    ]
});
