// Statechart and Petri net shapes.
import { box, dot, mark, notation, paint, segment, shape, symbol } from './kit.mjs';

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
        symbol('place', 'Place', 'Show a place that holds tokens in a Petri net', [44, 44], { outline: dot(22) }),
        symbol('transition', 'Transition', 'Show a transition that fires in a Petri net', [12, 50], { outline: box(12, 50, paint.solid()) }),
        symbol('token', 'Token', 'Show a token in a Petri net place', [10, 10], { outline: dot(5, paint.solid()) }, { label: 'none' }),
        symbol('tokens', 'Tokens', 'Show a count of tokens in a place', [44, 44], { outline: dot(22), count: mark('3', 0, 0, { size: 14 }) }, { label: 'none' })
    ]
});
