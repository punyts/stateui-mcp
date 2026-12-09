// Safety and wayfinding shapes: the frames of safety signs (in the spirit of ISO 7010's shapes and colours, with our own
// pictograms) and evacuation plan markers.
import { box, dot, group, mark, notation, paint, path, poly, segment, symbol } from './kit.mjs';

const S = 48;
const WARN = { fill: '{color.warning.base}', stroke: '{color.text.base}', strokeWidth: 2.5, join: 'round' };
const SAFE = { fill: '{color.success.base}', stroke: '{color.success.base}', strokeWidth: 1 };
const FIRE = { fill: '{color.danger.base}', stroke: '{color.danger.base}', strokeWidth: 1 };
const MANDATORY = { fill: '{color.info.base}', stroke: '{color.info.base}', strokeWidth: 1 };
const ON = (tone) => ({ fill: `{color.${tone}.on}`, stroke: 'transparent', strokeWidth: 0 });
const ON_LINE = (tone, width = 3) => ({ fill: 'transparent', stroke: `{color.${tone}.on}`, strokeWidth: width, cap: 'round', join: 'round' });
const warningFrame = () => poly([[0, -23], [26, 21], [-26, 21]], WARN);
const prohibitionFrame = () => ({ outline: dot(22, { fill: '{color.surface.raised}', stroke: '{color.danger.base}', strokeWidth: 5 }), bar: segment([-15, -15], [15, 15], { ...paint.line(5), stroke: '{color.danger.base}', cap: 'butt' }) });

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
        symbol('trippingHazard', 'Trip hazard', 'Mark a floor hazard where people may trip', [S, S], { outline: warningFrame(), step: path('M -12 14 L -2 14 L -2 6 L 12 6', paint.line(2.5)) }),
        symbol('prohibition', 'Prohibited', 'Mark something not allowed in an area', [S, S], prohibitionFrame()),
        symbol('noEntry', 'No entry', 'Mark an area people must not enter', [S, S], { outline: dot(22, FIRE), bar: box(28, 7, ON('danger'), { radius: 1 }) }),
        symbol('noSmoking', 'No smoking', 'Mark an area where smoking is not allowed', [S, S], { outline: prohibitionFrame().outline, cigarette: box(22, 5, paint.solid(), { cx: -2 }), bar: prohibitionFrame().bar }),
        symbol('mandatory', 'Mandatory', 'Mark an action people must take here', [S, S], { outline: dot(22, MANDATORY), mark: mark('!', 0, 1, { size: 20, weight: 700, look: ON('info') }) }),
        symbol('wearHelmet', 'Wear head protection', 'Mark an area where helmets are required', [S, S], { outline: dot(22, MANDATORY), helmet: path('M -12 6 C -12 -10 12 -10 12 6 Z M -15 6 L 15 6', { ...ON_LINE('info', 2.5), fill: '{color.info.on}' }) }),
        symbol('safeCondition', 'Safe condition', 'Mark safety equipment or a safe place', [S, S], { outline: box(S, S, SAFE, { radius: 3 }), check: path('M -11 0 L -3 8 L 12 -9', ON_LINE('success', 5)) }),
        symbol('firstAid', 'First aid', 'Mark where the first aid kit is', [S, S], { outline: box(S, S, SAFE, { radius: 3 }), cross: path('M 0 -12 L 0 12 M -12 0 L 12 0', ON_LINE('success', 6)) }),
        symbol('emergencyExit', 'Emergency exit', 'Mark an emergency exit on a plan', [64, S], { outline: box(64, S, SAFE, { radius: 3 }), runner: runner('success'), door: path('M 16 -14 L 26 -14 L 26 14 L 16 14', ON_LINE('success', 2.5)) }),
        symbol('exitArrow', 'Exit route', 'Show the direction of an escape route', [S, S], { outline: box(S, S, SAFE, { radius: 3 }), arrow: path('M -12 0 L 12 0 M 4 -8 L 12 0 L 4 8', ON_LINE('success', 4)) }),
        symbol('assemblyPoint', 'Assembly point', 'Mark where people gather after evacuating', [S, S], {
            outline: box(S, S, SAFE, { radius: 3 }),
            people: group(0, 0, { a: dot(3.5, ON('success'), { cx: -9, cy: -9 }), b: dot(3.5, ON('success'), { cx: 9, cy: -9 }), c: dot(3.5, ON('success'), { cx: -9, cy: 9 }), d: dot(3.5, ON('success'), { cx: 9, cy: 9 }) }),
            arrows: path('M -3 -3 L 3 3 M 3 -3 L -3 3', ON_LINE('success', 2))
        }),
        symbol('extinguisher', 'Fire extinguisher', 'Mark where a fire extinguisher is', [S, S], { outline: box(S, S, FIRE, { radius: 3 }), body: box(12, 24, ON('danger'), { radius: 4, cy: 5 }), hose: path('M 0 -7 L 0 -12 L 9 -12 L 12 -4', ON_LINE('danger', 2)) }),
        symbol('fireAlarm', 'Fire alarm', 'Mark a fire alarm call point', [S, S], { outline: box(S, S, FIRE, { radius: 3 }), button: dot(8, ON('danger')), ring: dot(13, ON_LINE('danger', 2)) }),
        symbol('fireHose', 'Fire hose', 'Mark a fire hose reel', [S, S], { outline: box(S, S, FIRE, { radius: 3 }), reel: dot(11, ON_LINE('danger', 3)), hub: dot(3, ON('danger')) }),
        symbol('youAreHere', 'You are here', 'Mark where the reader stands on a plan', [30, 40], { outline: path('M 0 20 C -16 0 -15 -20 0 -20 C 15 -20 16 0 0 20 Z', paint.toneSolid('accent')), hole: dot(5, ON('accent'), { cy: -6 }) }, { anchors: { tip: [0, 20] } }),
        symbol('escapeRoute', 'Escape route', 'Draw the escape route on an evacuation plan', [120, 10], { outline: path('M -60 0 L 50 0 M 42 -6 L 52 0 L 42 6', { ...paint.line(3), stroke: '{color.success.base}', dash: [10, 5] }) }, { label: 'none', anchors: { w: [-60, 0], e: [52, 0] } })
    ]
});
