// Statechart and Petri net shapes.
import { box, diamond, group, dot, mark, notation, paint, path, poly, segment, shape, symbol } from './kit.mjs';

export default notation({
    key: 'statechart',
    short: 'Statechart',
    title: 'Statechart and Petri net',
    industries: ['software', 'manufacturing', 'research'],
    workTypes: ['behaviour modelling'],
    uses: ['draw a state machine or statechart', 'model concurrent behaviour with a Petri net'],
    shapes: [
        shape('state', 'State', 'Show a state a system can be in', [120, 56], { outline: box(120, 56, paint.surface(), { radius: 14 }) }),
        shape('compositeState', 'Composite state', 'Show a state that holds its own states', [260, 180], {
            outline: box(260, 180, paint.surface(), { radius: 16 }),
            divider: segment([-130, -62], [130, -62], paint.line())
        }, { labelAt: [0, -76] }),
        shape('parallelRegion', 'Region', 'Split a state into regions that run together', [260, 4], { outline: segment([-130, 0], [130, 0], { ...paint.line(), dash: [7, 5] }) }, { label: 'none' }),
        symbol('initial', 'Initial', 'Mark the first state of a state machine', [18, 18], { outline: dot(9, paint.solid()) }, { label: 'none' }),
        symbol('final', 'Final', 'Mark where a state machine finishes', [26, 26], { outline: dot(13, { ...paint.surface(), fill: 'transparent' }), centre: dot(8, paint.solid()) }, { label: 'none' }),
        symbol('history', 'History', 'Return to the last active sub-state', [30, 30], { outline: dot(15) }, { label: 'inside', text: 'H' }),
        symbol('deepHistory', 'Deep history', 'Return to the last active nested state', [30, 30], { outline: dot(15) }, { label: 'inside', text: 'H*' }),
        symbol('junctionPoint', 'Junction', 'Join or split transitions on static guards', [16, 16], { outline: dot(8, paint.solid()) }, { label: 'none', slot: 'event' }),
        symbol('choicePoint', 'Choice', 'Branch a transition on guards checked when it fires', [36, 36], { outline: poly(diamond(36, 36)) }, { label: 'none', slot: 'decision' }),
        symbol('forkBar', 'Fork / join', 'Split into or join parallel regions of a state', [80, 8], { outline: box(80, 8, paint.solid()) }, { label: 'none', slot: 'event' }),
        symbol('entryPoint', 'Entry point', 'Enter a composite state at a named point', [20, 20], { outline: dot(10) }, { slot: 'event', summary: 'a small circle on a state\'s edge' }),
        symbol('exitPoint', 'Exit point', 'Leave a composite state at a named point', [20, 20], { outline: dot(10), cross: path('M -7 -7 L 7 7 M 7 -7 L -7 7', paint.line()) }, { slot: 'event', summary: 'a crossed circle on a state\'s edge', layers: { cross: 1 } }),
        symbol('terminatePoint', 'Terminate', 'Stop a state machine at once', [24, 24], { outline: path('M -12 -12 L 12 12 M 12 -12 L -12 12', paint.line(2.5)) }, { label: 'none', slot: 'event' }),
        shape('submachineState', 'Submachine state', 'Show a state that runs another state machine', [140, 60], {
            outline: box(140, 60, paint.surface(), { radius: 14 }),
            icon: group(44, 15, { a: box(8, 6, paint.line(1)), b: box(8, 6, paint.line(1), { cx: 12 }), link: segment([4, 0], [8, 0], paint.line(1)) })
        }, { summary: 'a state with a small two-state mark in its corner' }),
        symbol('place', 'Place', 'Show a place that holds tokens in a Petri net', [44, 44], { outline: dot(22) }),
        symbol('transition', 'Transition', 'Show a transition that fires in a Petri net', [12, 50], { outline: box(12, 50, paint.solid()) }),
        symbol('token', 'Token', 'Show a token in a Petri net place', [10, 10], { outline: dot(5, paint.solid()) }, { label: 'none' }),
        symbol('inhibitorArc', 'Inhibitor arc', 'Stop a Petri net transition while a place holds tokens', [80, 14], {
            outline: segment([-40, 0], [32, 0], paint.line()),
            end: dot(6, paint.surface(), { cx: 34 })
        }, { label: 'none', slot: 'line', layers: { end: 1 }, anchors: { w: [-40, 0], e: [40, 0] }, summary: 'an arc that ends in a small circle' }),
        symbol('tokens', 'Tokens', 'Show a count of tokens in a place', [44, 44], { outline: dot(22), count: mark('3', 0, 0, { size: 14 }) }, { label: 'none' })
    ]
});
