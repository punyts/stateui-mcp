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
        shape('headcount', '12', 'Show how many people a unit has', [36, 36], { outline: dot(18, paint.toneSolid('accent')) }, { summary: 'a round badge with a headcount', label: 'inside', labelFill: '{color.accent.on}' })
    ]
});
