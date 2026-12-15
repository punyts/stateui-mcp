// Safety and wayfinding shapes: the frames of safety signs (in the spirit of ISO 7010's shapes and colours, with our own
// pictograms) and evacuation plan markers.
import { box, dot, group, mark, notation, paint, path, poly, segment, symbol } from './kit.mjs';
import { fit } from './trace.mjs';

const S = 48;
const WARN = { fill: '{color.warning.base}', stroke: '{color.text.base}', strokeWidth: 2.5, join: 'round' };
const SAFE = { fill: '{color.success.base}', stroke: '{color.success.base}', strokeWidth: 1 };
const FIRE = { fill: '{color.danger.base}', stroke: '{color.danger.base}', strokeWidth: 1 };
const MANDATORY = { fill: '{color.info.base}', stroke: '{color.info.base}', strokeWidth: 1 };
const ON = (tone) => ({ fill: `{color.${tone}.on}`, stroke: 'transparent', strokeWidth: 0 });
const ON_LINE = (tone, width = 3) => ({ fill: 'transparent', stroke: `{color.${tone}.on}`, strokeWidth: width, cap: 'round', join: 'round' });
const warningFrame = () => poly([[0, -23], [26, 21], [-26, 21]], WARN);
const prohibitionFrame = () => ({ outline: dot(22, { fill: '{color.surface.raised}', stroke: '{color.danger.base}', strokeWidth: 5 }), bar: segment([-15, -15], [15, 15], { ...paint.line(5), stroke: '{color.danger.base}', cap: 'butt' }) });

/** A flame, about 28 high centred on its origin */
const FLAME = 'M 0 -14 C 6 -6 10 -2 9 5 C 8 11 4 14 0 14 C -4 14 -8 11 -9 5 C -10 -1 -5 -4 -3 -10 C -2 -5 0 -4 1 -6 C 2 -9 1 -11 0 -14 Z';
/** A raised hand, its fingers and palm, about 30 high */
const FINGERS = 'M -9 0 L -9 -10 A 2 2 0 0 1 -5 -10 L -5 0 M -4.5 0 L -4.5 -13 A 2 2 0 0 1 -0.5 -13 L -0.5 0 M 0 0 L 0 -12 A 2 2 0 0 1 4 -12 L 4 0 M 4.5 0 L 4.5 -9 A 2 2 0 0 1 8.5 -9 L 8.5 0';
const PALM = 'M -9 -2 L 8.5 -2 L 8.5 6 C 8.5 10 6 12 2 12 L -4 12 C -8 12 -9 9 -11 6 L -16 -1 A 2 2 0 0 1 -12.5 -3 L -9 1 Z';

const runner = (tone) => group(-6, 0, {
    head: dot(3, ON(tone), { cx: 2, cy: -11 }),
    body: path('M 1 -6 L -2 3 M -2 3 L -8 11 M -2 3 L 4 6 L 4 12 M 0 -5 L -7 -1 M 0 -5 L 6 -2', ON_LINE(tone, 2.6))
});

export default notation({
    key: 'safety',
    short: 'Safety',
    title: 'Safety and wayfinding',
    industries: ['construction', 'facilities', 'manufacturing'],
    workTypes: ['safety planning', 'evacuation plans'],
    uses: ['draw an evacuation or fire safety plan', 'mark hazards and safety equipment on a plan'],
    shapes: [
        symbol('warning', 'Warning', 'Mark a general hazard on a plan', [S, S], { outline: warningFrame(), mark: mark('!', 0, 6, { size: 20, weight: 700 }) }),
        symbol('electricalHazard', 'Electrical hazard', 'Mark an electrical danger on a plan', [S, S], { outline: warningFrame(), bolt: poly([[2, -9], [-6, 6], [0, 6], [-3, 16], [7, 1], [1, 1]], paint.solid()) }),
        symbol('trippingHazard', 'Trip hazard', 'Mark a floor hazard where people may trip', [S, S], {
            outline: warningFrame(),
            person: group(0, 0, { head: dot(2.6, paint.solid(), { cx: 9, cy: -1 }), body: path('M 6 2 L -2 7 L -8 15 M -2 7 L 1 11 L 0 15.5 M 4 3 L 11 8 M 4 3 L 1 -2', paint.line(2.2)) }),
            obstacle: box(6, 5, paint.solid(), { cx: -4, cy: 13.5 }),
            floor: path('M -14 16.5 L 14 16.5', paint.line(1.6))
        }),
        symbol('prohibition', 'Prohibited', 'Mark something not allowed in an area', [S, S], prohibitionFrame()),
        symbol('noEntry', 'No entry', 'Mark an area people must not enter', [S, S], { outline: dot(22, FIRE), bar: box(28, 7, ON('danger'), { radius: 1 }) }),
        symbol('noSmoking', 'No smoking', 'Mark an area where smoking is not allowed', [S, S], {
            outline: prohibitionFrame().outline,
            cigarette: group(0, 0, { stick: box(20, 5, paint.solid(), { cx: -4, cy: 4 }), tip: box(3, 5, paint.solid(), { cx: 9, cy: 4 }), smoke: path('M 9 -2 C 6 -5 12 -8 9 -12 M 13 -2 C 10 -5 16 -8 13 -12', paint.line(1.4)) }),
            bar: prohibitionFrame().bar
        }),
        symbol('mandatory', 'Mandatory', 'Mark an action people must take here', [S, S], { outline: dot(22, MANDATORY), mark: mark('!', 0, 1, { size: 20, weight: 700, look: ON('info') }) }),
        symbol('wearHelmet', 'Wear head protection', 'Mark an area where helmets are required', [S, S], { outline: dot(22, MANDATORY), helmet: path('M -12 6 C -12 -10 12 -10 12 6 Z M -15 6 L 15 6', { ...ON_LINE('info', 2.5), fill: '{color.info.on}' }) }),
        symbol('safeCondition', 'Safe condition', 'Mark safety equipment or a safe place', [S, S], { outline: box(S, S, SAFE, { radius: 3 }), check: path('M -11 0 L -3 8 L 12 -9', ON_LINE('success', 5)) }),
        symbol('firstAid', 'First aid', 'Mark where the first aid kit is', [S, S], { outline: box(S, S, SAFE, { radius: 3 }), cross: path('M 0 -12 L 0 12 M -12 0 L 12 0', ON_LINE('success', 6)) }),
        symbol('emergencyExit', 'Emergency exit', 'Mark an emergency exit on a plan', [64, S], { outline: box(64, S, SAFE, { radius: 3 }), runner: runner('success'), door: path('M 16 -14 L 26 -14 L 26 14 L 16 14', ON_LINE('success', 2.5)) }),
        symbol('exitArrow', 'Exit route', 'Show the direction of an escape route', [S, S], { outline: box(S, S, SAFE, { radius: 3 }), arrow: path('M -12 0 L 12 0 M 4 -8 L 12 0 L 4 8', ON_LINE('success', 4)) }),
        symbol('assemblyPoint', 'Assembly point', 'Mark where people gather after evacuating', [S, S], {
            // Four arrows from the corners point in at a group of people, as ISO 7010 E007 draws it
            outline: box(S, S, SAFE, { radius: 3 }),
            people: group(0, 0, {
                heads: path('M -5 -4 m -2.2 0 a 2.2 2.2 0 1 0 4.4 0 a 2.2 2.2 0 1 0 -4.4 0 M 5 -4 m -2.2 0 a 2.2 2.2 0 1 0 4.4 0 a 2.2 2.2 0 1 0 -4.4 0 M 0 -6 m -2.4 0 a 2.4 2.4 0 1 0 4.8 0 a 2.4 2.4 0 1 0 -4.8 0', ON('success')),
                bodies: path('M -9 7 C -9 0 -1 0 -1 7 Z M 1 7 C 1 0 9 0 9 7 Z M -4 6 C -4 -3 4 -3 4 6 Z', ON('success'))
            }),
            arrows: path('M -19 -19 L -12 -12 M -12 -16 L -12 -12 L -16 -12 M 19 -19 L 12 -12 M 12 -16 L 12 -12 L 16 -12 M -19 19 L -12 12 M -12 16 L -12 12 L -16 12 M 19 19 L 12 12 M 12 16 L 12 12 L 16 12', ON_LINE('success', 2))
        }),
        symbol('extinguisher', 'Fire extinguisher', 'Mark where a fire extinguisher is', [S, S], { outline: box(S, S, FIRE, { radius: 3 }), body: box(12, 24, ON('danger'), { radius: 4, cy: 5 }), hose: path('M 0 -7 L 0 -12 L 9 -12 L 12 -4', ON_LINE('danger', 2)) }),
        symbol('fireAlarm', 'Fire alarm', 'Mark a fire alarm call point', [S, S], { outline: box(S, S, FIRE, { radius: 3 }), button: dot(8, ON('danger')), ring: dot(13, ON_LINE('danger', 2)) }),
        symbol('fireHose', 'Fire hose', 'Mark a fire hose reel', [S, S], {
            outline: box(S, S, FIRE, { radius: 3 }),
            reel: dot(10, ON_LINE('danger', 3), { cx: -4, cy: -3 }),
            hub: dot(3, ON('danger'), { cx: -4, cy: -3 }),
            hose: path('M 6 -3 C 10 4 4 12 12 14', ON_LINE('danger', 2.5)),
            nozzle: poly([[11, 12], [17, 17], [15, 19], [10, 15]], ON('danger'))
        }),
        symbol('flammableMaterial', 'Flammable material', 'Warn of flammable material that may catch fire', [S, S], {
            outline: warningFrame(),
            flame: path(fit(FLAME, 0.72, 0, 3), paint.solid()),
            base: box(20, 2.5, paint.solid(), { cy: 15, radius: 1 })
        }),
        symbol('laserBeam', 'Laser beam', 'Warn of a laser beam that may harm the eyes', [S, S], {
            outline: warningFrame(),
            burst: path('M -7 2 L -5.5 6 L -1.5 5 L -4 8 L -1 11 L -5 10.5 L -6 14.5 L -8 11 L -12 12.5 L -10 8.5 L -13 6 L -9 5.5 Z', paint.solid()),
            beam: path('M -4 8 L 14 8 M -10 -1 L -8 3 M -15 8 L -18 8', paint.line(2))
        }),
        symbol('wearSafetyFootwear', 'Wear safety footwear', 'Mark an area where safety boots are required', [S, S], {
            outline: dot(22, MANDATORY),
            boot: path('M -8 -14 L 2 -14 L 2 1 L 11 4 C 15 5 15 9 14 11 L -8 11 Z', ON('info')),
            sole: path('M -9 13.5 L 14 13.5', ON_LINE('info', 2.5))
        }),
        symbol('doNotTouch', 'Do not touch', 'Mark something people must not touch', [S, S], {
            outline: prohibitionFrame().outline,
            hand: group(1, 2, { fingers: path(FINGERS, paint.solid()), palm: path(PALM, paint.solid()) }),
            bar: prohibitionFrame().bar
        }),
        symbol('defibrillator', 'Defibrillator', 'Mark where an automated external defibrillator is', [S, S], {
            outline: box(S, S, SAFE, { radius: 3 }),
            heart: path('M -2 16 C -14 8 -18 2 -18 -5 C -18 -11 -13 -14 -9 -14 C -6 -14 -3 -12 -2 -9 C -1 -12 2 -14 5 -14 C 9 -14 14 -11 14 -5 C 14 2 10 8 -2 16 Z', ON('success')),
            bolt: poly([[0, -10], [-7, 1], [-2, 1], [-5, 11], [4, -2], [-1, -2], [2, -10]], SAFE),
            cross: path('M 15 -18 L 15 -10 M 11 -14 L 19 -14', ON_LINE('success', 2.5))
        }),
        symbol('youAreHere', 'You are here', 'Mark where the reader stands on a plan', [30, 40], { outline: path('M 0 20 C -16 0 -15 -20 0 -20 C 15 -20 16 0 0 20 Z', paint.toneSolid('accent')), hole: dot(5, ON('accent'), { cy: -6 }) }, { anchors: { tip: [0, 20] } }),
        symbol('escapeRoute', 'Escape route', 'Draw the escape route on an evacuation plan', [120, 10], { outline: path('M -60 0 L 50 0 M 42 -6 L 52 0 L 42 6', { ...paint.line(3), stroke: '{color.success.base}', dash: [10, 5] }) }, { label: 'none', anchors: { w: [-60, 0], e: [52, 0] } }),
        symbol('wetFloor', 'Wet floor', 'Warn of a wet floor where people may slip', [S, S], {
            outline: warningFrame(),
            person: group(0, 0, { head: dot(2.6, paint.solid(), { cx: 5, cy: -6 }), body: path('M 3 -2 L -3 7 L 5 11 L 10 9 M -3 7 L -9 13 M 1 1 L -7 -1 M 1 1 L 8 4', paint.line(2.2)) }),
            floor: path('M -14 16.5 L 14 16.5 M -12 13 L -10 11 M 12 13 L 13 11', paint.line(1.6))
        }),
        symbol('hotSurface', 'Hot surface', 'Warn of a hot surface that may burn', [S, S], {
            outline: warningFrame(),
            heat: path('M -6 8 C -10 4 -2 0 -6 -6 M 0 8 C -4 4 4 0 0 -6 M 6 8 C 2 4 10 0 6 -6', paint.line(2)),
            plate: box(26, 3.5, paint.solid(), { cy: 13.5, radius: 1 })
        }),
        symbol('magneticField', 'Magnetic field', 'Warn of a strong magnetic field', [S, S], {
            outline: warningFrame(),
            magnet: path('M -6 -4 L -6 5 A 6 6 0 0 0 6 5 L 6 -4', { ...paint.line(4.5), cap: 'butt' }),
            poles: path('M -8.25 -4 L -3.75 -4 L -3.75 -1 L -8.25 -1 Z M 3.75 -4 L 8.25 -4 L 8.25 -1 L 3.75 -1 Z', paint.solid())
        }),
        symbol('wearGloves', 'Wear gloves', 'Mark an area where gloves are required', [S, S], {
            outline: dot(22, MANDATORY),
            glove: group(0, 0, {
                fingers: path('M -9 0 L -9 -10 A 2 2 0 0 1 -5 -10 L -5 0 M -4.5 0 L -4.5 -13 A 2 2 0 0 1 -0.5 -13 L -0.5 0 M 0 0 L 0 -12 A 2 2 0 0 1 4 -12 L 4 0 M 4.5 0 L 4.5 -9 A 2 2 0 0 1 8.5 -9 L 8.5 0', ON('info')),
                palm: path('M -9 -2 L 8.5 -2 L 8.5 6 C 8.5 10 6 12 2 12 L -4 12 C -8 12 -9 9 -11 6 L -16 -1 A 2 2 0 0 1 -12.5 -3 L -9 1 Z', ON('info')),
                cuff: box(14, 4, ON('info'), { cx: -1, cy: 15, radius: 1 })
            })
        }),
        symbol('wearEyeProtection', 'Wear eye protection', 'Mark an area where safety glasses are required', [S, S], {
            outline: dot(22, MANDATORY),
            goggles: group(0, 0, {
                strap: path('M -19 -1 L 19 -1', ON_LINE('info', 2)),
                frame: path('M -16 -6 L 16 -6 Q 18 -6 18 -3 L 18 3 Q 18 7 13 7 L 6 7 Q 3 7 1.5 3 Q 0 1 -1.5 3 Q -3 7 -6 7 L -13 7 Q -18 7 -18 3 L -18 -3 Q -18 -6 -16 -6 Z', ON('info')),
                lenses: path('M -14 -3 L -3 -3 L -3 3 L -14 3 Z M 3 -3 L 14 -3 L 14 3 L 3 3 Z', MANDATORY)
            })
        }),
        symbol('wearHearingProtection', 'Wear ear protection', 'Mark an area where ear defenders are required', [S, S], {
            outline: dot(22, MANDATORY),
            band: path('M -12 2 C -12 -18 12 -18 12 2', ON_LINE('info', 3)),
            cups: group(0, 0, { left: box(8, 14, ON('info'), { cx: -12, cy: 5, radius: 3 }), right: box(8, 14, ON('info'), { cx: 12, cy: 5, radius: 3 }) })
        }),
        symbol('noOpenFlame', 'No open flame', 'Mark an area where open flames are not allowed', [S, S], {
            outline: prohibitionFrame().outline,
            flame: path('M 0 -14 C 6 -6 10 -2 9 5 C 8 11 4 14 0 14 C -4 14 -8 11 -9 5 C -10 -1 -5 -4 -3 -10 C -2 -5 0 -4 1 -6 C 2 -9 1 -11 0 -14 Z', paint.solid()),
            bar: prohibitionFrame().bar
        }),
        symbol('noMobilePhones', 'No mobile phones', 'Mark an area where phones must not be used', [S, S], {
            outline: prohibitionFrame().outline,
            phone: group(0, 0, { body: box(15, 26, paint.solid(), { radius: 3 }), screen: box(11, 17, { fill: '{color.surface.raised}', stroke: 'transparent', strokeWidth: 0 }, { cy: -1, radius: 1 }) }),
            bar: prohibitionFrame().bar
        }),
        symbol('eyeWashStation', 'Eye wash station', 'Mark where an eye wash station is', [S, S], {
            outline: box(S, S, SAFE, { radius: 3 }),
            eye: group(0, 0, { lid: path('M -14 8 Q 0 -4 14 8 Q 0 20 -14 8 Z', ON('success')), pupil: dot(3.5, SAFE, { cy: 8 }) }),
            water: path('M -8 -11 C -5 -7 -5 -4 -8 -4 C -11 -4 -11 -7 -8 -11 Z M 0 -16 C 3 -12 3 -9 0 -9 C -3 -9 -3 -12 0 -16 Z M 8 -11 C 11 -7 11 -4 8 -4 C 5 -4 5 -7 8 -11 Z', ON('success'))
        }),
        symbol('emergencyPhone', 'Emergency phone', 'Mark where an emergency telephone is', [S, S], {
            outline: box(S, S, SAFE, { radius: 3 }),
            handset: path('M -15 -9 C -16 -14 -12 -16 -9 -14 L -6 -8 C -5 -6 -6 -5 -8 -4 C -7 0 -4 5 1 7 C 2 5 3 4 5 5 L 11 8 C 13 11 11 15 6 14 C -4 13 -14 3 -15 -9 Z', ON('success')),
            cross: path('M 9 -14 L 9 -4 M 4 -9 L 14 -9', ON_LINE('success', 3))
        })
    ]
});
