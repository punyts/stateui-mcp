// Line ends: arrowheads and the marks of ER, UML and other notations. Each points right, its tip at 0, 0 (the `tip`
// anchor), and reaches back to the left; rotate it to the line's direction and place it at the line's end.
import { dot, notation, paint, path, poly, symbol } from './kit.mjs';

const ink = paint.line(1.5);
const HOLLOW = { ...paint.surface(), strokeWidth: 1.5 };
const end = (name, words, purpose, parts, back = 12) => symbol(name, words, purpose, [back * 2, 16], parts, { label: 'none', anchors: { tip: [0, 0], tail: [-back, 0] } });

export default notation({
    key: 'lines',
    short: 'Line end',
    title: 'Lines',
    industries: ['all'],
    workTypes: ['every notation\'s connectors'],
    uses: ['put an arrowhead on the end of a line', 'mark a connector end in a diagram'],
    shapes: [
        end('arrowOpen', 'Open arrow', 'Show an open arrowhead on a line', { outline: path('M -12 -6 L 0 0 L -12 6', ink) }),
        end('arrowFilled', 'Filled arrow', 'Show a filled arrowhead on a line', { outline: poly([[0, 0], [-12, -6], [-12, 6]], { ...paint.solid(), stroke: '{color.text.base}', strokeWidth: 1 }) }),
        end('arrowHollow', 'Hollow arrow', 'Show a hollow triangle, UML generalisation', { outline: poly([[0, 0], [-14, -8], [-14, 8]], HOLLOW) }, 14),
        end('arrowStealth', 'Sharp arrow', 'Show a sharp arrowhead with a notch', { outline: poly([[0, 0], [-14, -7], [-10, 0], [-14, 7]], paint.solid()) }, 14),
        end('diamondFilled', 'Filled diamond', 'Show a filled diamond, UML composition', { outline: poly([[0, 0], [-9, -6], [-18, 0], [-9, 6]], { ...paint.solid(), stroke: '{color.text.base}', strokeWidth: 1 }) }, 18),
        end('diamondHollow', 'Hollow diamond', 'Show a hollow diamond, UML aggregation', { outline: poly([[0, 0], [-9, -6], [-18, 0], [-9, 6]], HOLLOW) }, 18),
        end('circleEnd', 'Circle', 'Show a circle at the end of a line', { outline: dot(5, HOLLOW, { cx: -5 }) }, 10),
        end('dotEnd', 'Dot', 'Show a filled dot at the end of a line', { outline: dot(4, paint.solid(), { cx: -4 }) }, 8),
        end('bar', 'Bar', 'Show a bar across the end of a line', { outline: path('M -4 -8 L -4 8', ink) }, 6),
        end('one', 'One', 'Show crow\'s foot exactly one', { outline: path('M -8 -8 L -8 8 M -14 -8 L -14 8', ink) }, 16),
        end('many', 'Many', 'Show crow\'s foot many', { outline: path('M -14 0 L 0 -8 M -14 0 L 0 0 M -14 0 L 0 8', ink) }, 16),
        end('oneOrMany', 'One or many', 'Show crow\'s foot one or many', { outline: path('M -14 0 L 0 -8 M -14 0 L 0 8 M -18 -8 L -18 8', ink) }, 20),
        end('zeroOrOne', 'Zero or one', 'Show crow\'s foot zero or one', { outline: path('M -8 -8 L -8 8', ink), circle: dot(5, HOLLOW, { cx: -19 }) }, 24),
        end('zeroOrMany', 'Zero or many', 'Show crow\'s foot zero or many', { outline: path('M -14 0 L 0 -8 M -14 0 L 0 8', ink), circle: dot(5, HOLLOW, { cx: -20 }) }, 26),
        end('cross', 'Cross', 'Show a cross at the end of a line', { outline: path('M -10 -6 L -2 6 M -2 -6 L -10 6', ink) }, 10),
        end('halfArrow', 'Half arrow', 'Show a half arrowhead, an asynchronous message', { outline: path('M -12 -6 L 0 0', ink) }),
        end('socket', 'Socket', 'Show a required interface socket in UML', { outline: path('M 0 -8 A 8 8 0 0 0 0 8', ink) }, 8),
        end('lollipop', 'Ball', 'Show a provided interface ball in UML', { outline: dot(6, HOLLOW, { cx: -6 }) }, 12)
    ]
});
