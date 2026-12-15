// Thinking and planning shapes: notes, mind maps, cause and effect, SWOT, journeys and timelines.
import { box, dot, group, mark, notation, oval, paint, path, poly, segment, shape, symbol } from './kit.mjs';

const note = (tone) => ({ outline: poly([[-80, -80], [80, -80], [80, 64], [64, 80], [-80, 80]], { fill: `{color.${tone}.soft}`, stroke: `{color.${tone}.base}`, strokeWidth: 1 }), fold: poly([[80, 64], [64, 64], [64, 80]], { fill: `{color.${tone}.base}`, stroke: `{color.${tone}.base}`, strokeWidth: 1 }) });

export default notation({
    key: 'thinking',
    short: 'Planning',
    title: 'Thinking and planning',
    industries: ['all'],
    workTypes: ['brainstorming', 'strategy', 'customer research'],
    uses: ['run a brainstorm or workshop on a whiteboard', 'plan a strategy, journey or roadmap'],
    shapes: [
        shape('stickyNote', 'Idea', 'Put an idea on a sticky note', [160, 160], note('warning')),
        shape('stickyNoteBlue', 'Idea', 'Put a question on a blue sticky note', [160, 160], note('info'), { summary: 'a blue sticky note' }),
        shape('stickyNoteGreen', 'Idea', 'Put a positive point on a green sticky note', [160, 160], note('success'), { summary: 'a green sticky note' }),
        shape('stickyNotePink', 'Idea', 'Put a problem on a pink sticky note', [160, 160], note('danger'), { summary: 'a pink sticky note' }),
        shape('card', 'Card', 'Show a card on a board or wall', [200, 110], { outline: box(200, 110, paint.surface(), { radius: 8 }), accent: box(200, 6, paint.toneSolid('accent'), { cy: -52 }) }),
        shape('centralTopic', 'Central topic', 'Put the main idea at the centre of a mind map', [200, 90], { outline: oval(200, 90, paint.toneSolid('accent')) }, { summary: 'the root of a mind map', labelFill: '{color.accent.on}' }),
        shape('topic', 'Topic', 'Add a branch topic to a mind map', [150, 50], { outline: box(150, 50, paint.tone('accent'), { radius: 25 }) }),
        shape('subtopic', 'Subtopic', 'Add a detail under a mind map topic', [120, 30], { outline: segment([-60, 15], [60, 15], { ...paint.line(2), stroke: '{color.accent.base}' }) }, { labelAt: [0, 2], anchors: { w: [-60, 15], e: [60, 15] } }),
        shape('fishboneHead', 'Effect', 'Name the problem at the head of a fishbone', [160, 80], { outline: path('M -80 -40 L 50 -40 L 80 0 L 50 40 L -80 40 Z', paint.tone('danger')) }, { anchors: { w: [-80, 0] } }),
        shape('fishboneSpine', 'Spine', 'Draw the spine of a cause and effect diagram', [600, 260], {
            outline: path('M -300 0 L 300 0', paint.line(3)),
            bones: path('M -200 -120 L -120 0 M -40 -120 L 40 0 M 120 -120 L 200 0 M -200 120 L -120 0 M -40 120 L 40 0 M 120 120 L 200 0', paint.line(1.5))
        }, { label: 'none', anchors: { e: [300, 0], a: [-200, -120], b: [-40, -120], c: [120, -120], d: [-200, 120], f: [-40, 120], g: [120, 120] } }),
        shape('causeCategory', 'Category', 'Name a group of causes on a fishbone', [130, 36], { outline: box(130, 36, paint.surface(), { radius: 4 }) }),
        shape('swotStrengths', 'Strengths', 'Fill in strengths in a SWOT analysis', [260, 200], { outline: box(260, 200, paint.tone('success'), { radius: 6 }) }, { labelAt: [0, -82] }),
        shape('swotWeaknesses', 'Weaknesses', 'Fill in weaknesses in a SWOT analysis', [260, 200], { outline: box(260, 200, paint.tone('warning'), { radius: 6 }) }, { labelAt: [0, -82] }),
        shape('swotOpportunities', 'Opportunities', 'Fill in opportunities in a SWOT analysis', [260, 200], { outline: box(260, 200, paint.tone('info'), { radius: 6 }) }, { labelAt: [0, -82] }),
        shape('swotThreats', 'Threats', 'Fill in threats in a SWOT analysis', [260, 200], { outline: box(260, 200, paint.tone('danger'), { radius: 6 }) }, { labelAt: [0, -82] }),
        shape('journeyStage', 'Stage', 'Show a stage of a customer journey', [180, 50], { outline: poly([[-90, -25], [75, -25], [90, 0], [75, 25], [-90, 25], [-75, 0]], paint.tone('accent')) }),
        symbol('emotionGood', 'Happy', 'Mark a good moment in a customer journey', [36, 36], { outline: dot(18, paint.tone('success')), face: path('M -9 3 C -5 11 5 11 9 3 M -6 -5 L -6 -4 M 6 -5 L 6 -4', { ...paint.line(2), stroke: '{color.success.base}' }) }),
        symbol('emotionNeutral', 'Neutral', 'Mark a neutral moment in a customer journey', [36, 36], { outline: dot(18, paint.tone('neutral')), face: path('M -8 6 L 8 6 M -6 -5 L -6 -4 M 6 -5 L 6 -4', { ...paint.line(2), stroke: '{color.neutral.base}' }) }),
        symbol('emotionBad', 'Unhappy', 'Mark a pain point in a customer journey', [36, 36], { outline: dot(18, paint.tone('danger')), face: path('M -9 9 C -5 1 5 1 9 9 M -6 -5 L -6 -4 M 6 -5 L 6 -4', { ...paint.line(2), stroke: '{color.danger.base}' }) }),
        symbol('milestone', 'Milestone', 'Mark a milestone on a timeline or roadmap', [28, 28], { outline: poly([[0, -14], [14, 0], [0, 14], [-14, 0]], paint.toneSolid('accent')) }),
        shape('timelineBar', 'Phase', 'Show a phase or task bar on a roadmap', [240, 30], { outline: box(240, 30, paint.tone('accent'), { radius: 15 }) }),
        shape('swimlane', 'Lane', 'Show a lane of a board, roadmap or process', [800, 120], { outline: box(800, 120, paint.sunken()), head: box(120, 120, paint.surface(), { cx: -340 }) }, { labelAt: [-340, 0] }),
        shape('column', 'Column', 'Show a column of a kanban or retro board', [240, 500], { outline: box(240, 500, paint.sunken(), { radius: 8 }) }, { labelAt: [0, -230] }),
        shape('callout', 'Note', 'Point a comment at something on a board', [180, 90], { outline: path('M -90 -45 L 90 -45 L 90 25 L -10 25 L -40 50 L -35 25 L -90 25 Z', paint.surface()) }, { labelAt: [0, -10], anchors: { tip: [-40, 50] } }),
        shape('quadrant', 'Quadrant', 'Draw a two-by-two matrix for priorities', [400, 400], {
            outline: box(400, 400, paint.surface()),
            axes: path('M 0 -200 L 0 200 M -200 0 L 200 0', paint.line(1))
        }, { label: 'none' }),
        symbol('vote', 'Vote', 'Show a vote dot on an idea', [16, 16], { outline: dot(8, paint.toneSolid('accent')) }, { label: 'none' }),
        symbol('star', 'Star', 'Mark a favourite idea on a board', [32, 32], { outline: poly([[0, -16], [4.7, -5.6], [15.2, -4.9], [7.2, 2.4], [9.4, 12.9], [0, 7.2], [-9.4, 12.9], [-7.2, 2.4], [-15.2, -4.9], [-4.7, -5.6]], paint.toneSolid('warning')) }, { label: 'none' }),
        symbol('ideaBulb', 'Idea', 'Mark a bright idea on a board', [30, 40], {
            outline: path('M -7 8 C -7 2 -14 -1 -14 -8 A 14 14 0 0 1 14 -8 C 14 -1 7 2 7 8 Z', paint.tone('warning')),
            base: path('M -6 11 L 6 11 M -5 15 L 5 15 M -3 19 L 3 19', paint.line(2))
        }, { label: 'none', slot: 'event', summary: 'a light bulb' }),
        symbol('questionMarker', 'Question', 'Mark an open question on a board', [32, 32], { outline: dot(16, paint.tone('info')), sign: mark('?', 0, 1, { size: 20, weight: 700 }) }, { label: 'none', slot: 'event' }),
        shape('todoItem', 'To do', 'Show a task with a tick box on a board', [200, 36], {
            outline: box(200, 36, paint.surface(), { radius: 6 }),
            tick: box(16, 16, paint.surface(), { cx: -84, radius: 3 })
        }, { labelAt: [10, 0], summary: 'a task line with a tick box' }),
        shape('personaCard', 'Persona', 'Describe a user persona for research or design', [200, 240], {
            outline: box(200, 240, paint.surface(), { radius: 8 }),
            avatar: group(0, -72, { ring: dot(32, paint.tone('accent')), head: dot(11, paint.toneSolid('accent'), { cy: -7 }), shoulders: path('M -20 24 C -20 6 20 6 20 24', { ...paint.line(2), stroke: '{color.accent.base}' }) }),
            rules: path('M -80 10 L 80 10 M -80 40 L 80 40 M -80 70 L 80 70 M -80 100 L 80 100', { ...paint.line(0.75), stroke: '{color.border.base}' })
        }, { labelAt: [0, -22], summary: 'a card with a portrait, a name and lines for goals and needs', layers: { rules: 1 } }),
        shape('empathyMap', 'Empathy map', 'Map what a user says, thinks, does and feels', [400, 400], {
            outline: box(400, 400, paint.surface()),
            axes: path('M 0 -200 L 0 200 M -200 0 L 200 0', paint.line(1)),
            centre: dot(44, paint.tone('accent')),
            says: mark('Says', -140, -170, { size: 12 }),
            thinks: mark('Thinks', 140, -170, { size: 12 }),
            does: mark('Does', -140, 175, { size: 12 }),
            feels: mark('Feels', 140, 175, { size: 12 })
        }, { slot: 'group', summary: 'a square in four quarters round a user in the middle', labelAt: [0, 0], text: 'User' }),
        shape('frame', 'Frame', 'Group ideas inside a titled frame', [500, 340], { outline: box(500, 340, { ...paint.line(1.5), stroke: '{color.border.strong}' }, { radius: 4 }) }, { labelAt: [-200, -184] })
    ]
});
