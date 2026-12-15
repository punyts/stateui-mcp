// Organization chart shapes: people, positions, teams and partners.
import { box, dot, group, mark, notation, paint, path, segment, shape } from './kit.mjs';

const W = 180;
const H = 70;
const avatar = (tone) => group(-W / 2 + 32, 0, { face: dot(20, paint.tone(tone)), head: dot(7, paint.toneSolid(tone), { cy: -4 }), shoulders: path('M -12 14 C -12 4 12 4 12 14', { ...paint.line(1.5), stroke: `{color.${tone}.base}` }) });

export default notation({
    key: 'org',
    short: 'Organization',
    title: 'Organization',
    industries: ['all'],
    workTypes: ['organization design', 'staffing'],
    uses: ['draw an organization chart', 'show who reports to whom in a team'],
    shapes: [
        shape('personCard', 'Person', 'Show a person with their role in an org chart', [W, H], { outline: box(W, H, paint.surface(), { radius: 8 }), avatar: avatar('accent') }, { labelAt: [20, -10], summary: 'a card with an avatar, a name and room for a role' }),
        shape('position', 'Position', 'Show a position in an organization', [W, 56], { outline: box(W, 56, paint.surface(), { radius: 6 }) }),
        shape('vacancy', 'Vacancy', 'Show an open position to be hired for', [W, 56], { outline: box(W, 56, { ...paint.tone('warning'), dash: [6, 4] }, { radius: 6 }) }, { text: 'Open position' }),
        shape('executive', 'Executive', 'Show a head of an organization', [W, H], { outline: box(W, H, paint.tone('accent'), { radius: 8 }), avatar: avatar('accent') }, { labelAt: [20, 0] }),
        shape('assistant', 'Assistant', 'Show a staff or assistant role beside a manager', [150, 46], { outline: box(150, 46, paint.surface(), { radius: 23 }) }),
        shape('team', 'Team', 'Show a team or department as a group', [320, 200], { outline: box(320, 200, { ...paint.tone('neutral'), fill: 'transparent', dash: [8, 5] }, { radius: 12 }), band: segment([-160, -70], [160, -70], { ...paint.line(1), stroke: '{color.neutral.base}' }) }, { labelAt: [0, -84] }),
        shape('externalPartner', 'Partner', 'Show an external partner or contractor', [W, 56], { outline: box(W, 56, paint.tone('info'), { radius: 6 }), tag: mark('EXT', W / 2 - 18, -18, { size: 9 }) }),
        shape('advisor', 'Advisor', 'Show an advisor or board member', [W, 56], { outline: box(W, 56, { ...paint.surface(), dash: [2, 3] }, { radius: 6 }) }),
        shape('department', 'Department', 'Show a department or unit as one box', [W, H], {
            outline: box(W, H, paint.surface(), { radius: 6 }),
            band: box(W, 14, paint.toneSolid('accent'), { cy: -H / 2 + 7, radius: 6 })
        }, { labelAt: [0, 6], summary: 'a box with a coloured band across its top' }),
        shape('committee', 'Committee', 'Show a board or committee of several people', [W, H], {
            outline: box(W, H, paint.surface(), { radius: 8 }),
            people: group(0, -14, {
                a: group(-22, 0, { head: dot(5, paint.toneSolid('accent'), { cy: -4 }), shoulders: path('M -8 9 C -8 2 8 2 8 9', { ...paint.line(1.5), stroke: '{color.accent.base}' }) }),
                b: group(0, -2, { head: dot(5, paint.toneSolid('accent'), { cy: -4 }), shoulders: path('M -8 9 C -8 2 8 2 8 9', { ...paint.line(1.5), stroke: '{color.accent.base}' }) }),
                c: group(22, 0, { head: dot(5, paint.toneSolid('accent'), { cy: -4 }), shoulders: path('M -8 9 C -8 2 8 2 8 9', { ...paint.line(1.5), stroke: '{color.accent.base}' }) })
            })
        }, { labelAt: [0, 18], summary: 'a card with three people in a row' }),
        shape('interimRole', 'Interim', 'Show a role filled for now by an acting person', [W, H], {
            outline: box(W, H, paint.surface(), { radius: 8 }),
            avatar: group(-W / 2 + 32, 0, { face: dot(20, { ...paint.tone('accent'), dash: [4, 3] }), head: dot(7, paint.toneSolid('accent'), { cy: -4 }), shoulders: path('M -12 14 C -12 4 12 4 12 14', { ...paint.line(1.5), stroke: '{color.accent.base}' }) })
        }, { labelAt: [20, -10], summary: 'a person card with a dashed portrait: acting in the role' }),
        shape('profileCard', 'Profile', 'Show a person with a large portrait in an org chart', [120, 150], {
            outline: box(120, 150, paint.surface(), { radius: 8 }),
            avatar: group(0, -28, { face: dot(30, paint.tone('accent')), head: dot(11, paint.toneSolid('accent'), { cy: -6 }), shoulders: path('M -18 21 C -18 6 18 6 18 21', { ...paint.line(2), stroke: '{color.accent.base}' }) })
        }, { labelAt: [0, 30], summary: 'an upright card: a portrait above a name and role' }),
        shape('headcount', '12', 'Show how many people a unit has', [36, 36], { outline: dot(18, paint.toneSolid('accent')) }, { summary: 'a round badge with a headcount', label: 'inside', labelFill: '{color.accent.on}' })
    ]
});
