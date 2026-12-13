// Business shapes: flat clip art of money, payments, contracts and growth for slides, reports and finance pages. Each is
// a body with its parts (a safe's door and dial, a tag's string) in the tone layers a duotone or tritone theme colours apart.
import { box, dot, group, mark, notation, oval, paint, path, poly, regular, symbol, text } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const ink = paint.line(1.5);
const SOLID = paint.solid();

/** One coin of a side-on stack, its top face at `y`, `thick` deep, centred across on `cx` */
function coin(cx, y, rx = 16, ry = 5, thick = 6) {
    const l = cx - rx;
    const r = cx + rx;
    return path(`M ${l} ${y} L ${l} ${y + thick} A ${rx} ${ry} 0 0 0 ${r} ${y + thick} L ${r} ${y} A ${rx} ${ry} 0 0 0 ${l} ${y} Z`, BODY);
}

/** A side-on stack of `count` coins standing on `base`, centred across on `cx`, and its top face */
function coinStackAt(cx, base, count, thick = 6) {
    const children = Object.fromEntries(Array.from({ length: count }, (_, index) => [`c${String.fromCharCode(97 + index)}`, coin(cx, base - thick * (index + 1), 16, 5, thick)]));
    children.top = oval(32, 10, BODY, { cx, cy: base - thick * count });
    return group(0, 0, children);
}

/** A rosette seal of radius r with ten points, centred on [cx, cy] */
function rosette(r, cx, cy) {
    return Array.from({ length: 20 }, (_, index) => {
        const angle = (index * 18 - 90) * (Math.PI / 180);
        const radius = index % 2 === 0 ? r : r * 0.8;
        return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    });
}

export default notation({
    key: 'business',
    short: 'Business',
    title: 'Business and finance',
    industries: ['finance', 'retail', 'professional services'],
    workTypes: ['reports', 'pitch decks', 'invoicing'],
    uses: ['illustrate money, payments or a business deal', 'draw finance clip art for a slide or report'],
    shapes: [
        symbol('moneyBag', 'Money bag', 'Show savings, a fund or a budget', [64, 68], {
            outline: path('M -8 -22 C -30 -8 -32 12 -28 24 C -24 34 24 34 28 24 C 32 12 30 -8 8 -22 Z', BODY),
            neck: path('M -8 -22 L -16 -32 Q -8 -28 0 -33 Q 8 -28 16 -32 L 8 -22 Z', BODY),
            tie: box(22, 5, BODY, { cy: -22, radius: 2 }),
            sign: mark('$', 0, 8, { size: 22, weight: 700 })
        }, { layers: { neck: 1, tie: 2, sign: 3 } }),
        symbol('safe', 'Safe', 'Show a safe for secure savings or assets', [72, 72], {
            outline: box(68, 62, BODY, { cy: -3, radius: 4 }),
            door: group(0, 0, {
                panel: box(54, 48, BODY, { cy: -3, radius: 2 }),
                hinges: path('M -27 -18 L -31 -18 M -27 12 L -31 12', paint.line(3)),
                handle: path('M 16 -11 L 16 5', paint.line(3))
            }),
            dial: group(-4, -3, {
                wheel: dot(11, BODY),
                hub: dot(3, SOLID),
                ticks: path(regular(8, 11).map(([x, y]) => `M ${(x * 0.7).toFixed(2)} ${(y * 0.7).toFixed(2)} L ${x.toFixed(2)} ${y.toFixed(2)}`).join(' '), ink)
            }),
            feet: group(0, 0, { left: box(10, 6, SOLID, { cx: -24, cy: 31 }), right: box(10, 6, SOLID, { cx: 24, cy: 31 }) })
        }, { layers: { dial: 3, feet: 1 } }),
        symbol('receipt', 'Receipt', 'Show a receipt for a sale or an expense', [56, 84], {
            outline: path('M -26 -40 L 26 -40 L 26 40 L 21.67 35 L 17.33 40 L 13 35 L 8.67 40 L 4.33 35 L 0 40 L -4.33 35 L -8.67 40 L -13 35 L -17.33 40 L -21.67 35 L -26 40 Z', BODY),
            items: path('M -18 -30 L 6 -30 M 12 -30 L 18 -30 M -18 -22 L 2 -22 M 12 -22 L 18 -22 M -18 -14 L 8 -14 M 12 -14 L 18 -14 M -18 -6 L 0 -6 M 12 -6 L 18 -6', ink),
            rule: path('M -18 4 L 18 4', { ...paint.line(1.5), dash: [3, 2] })
        }, { layers: { rule: 3 }, texts: { total: text('the total', [[-18, 8], [18, 24]]) } }),
        symbol('invoice', 'Invoice', 'Show an invoice or a bill to pay', [68, 88], {
            outline: path('M -32 -42 L 20 -42 L 32 -30 L 32 42 L -32 42 Z', BODY),
            fold: path('M 20 -42 L 20 -30 L 32 -30 Z', BODY),
            rows: path('M -24 -12 L 24 -12 M -24 -4 L 24 -4 M -24 4 L 24 4 M -24 12 L 24 12 M 8 -12 L 8 12', ink),
            totalBar: path('M 0 20 L 26 20', paint.line(2.5))
        }, { layers: { fold: 1, totalBar: 3 }, texts: { title: text('the invoice title', [[-26, -36], [14, -22]]), total: text('the total', [[0, 23], [26, 36]]) } }),
        symbol('paymentCard', 'Payment card', 'Show a payment card for paying by card', [96, 60], {
            outline: box(92, 58, BODY, { radius: 6 }),
            chip: group(-28, -8, { pad: box(16, 12, BODY, { radius: 2 }), contacts: path('M -8 0 L 8 0 M -2 -6 L -2 6 M 2 -6 L 2 6', ink) }),
            number: group(0, 0, Object.fromEntries(Array.from({ length: 16 }, (_, index) => [`d${String.fromCharCode(97 + index)}`, dot(1.6, SOLID, { cx: -38 + index * 4.5 + Math.floor(index / 4) * 5, cy: 6 })]))),
            waves: path('M 30 -18 A 6 6 0 0 1 30 -8 M 34 -21 A 10 10 0 0 1 34 -5 M 38 -24 A 14 14 0 0 1 38 -2', ink)
        }, { layers: { chip: 3, number: 2, waves: 3 }, texts: { name: text('the cardholder name', [[-38, 12], [18, 24]]) } }),
        symbol('wallet', 'Wallet', 'Show a wallet for personal money or spending', [84, 64], {
            cards: group(0, 0, { back: box(46, 20, BODY, { cx: -8, cy: -20, radius: 3 }), front: box(46, 20, BODY, { cx: 2, cy: -16, radius: 3 }) }),
            outline: box(80, 50, BODY, { cy: 6, radius: 6 }),
            flap: group(0, 0, { tab: path('M 40 -6 L 20 -6 Q 14 -6 14 0 L 14 12 Q 14 18 20 18 L 40 18', BODY), snap: dot(3, SOLID, { cx: 23, cy: 6 }) }),
            seam: path('M -34 -13 L 10 -13', { ...paint.line(1), dash: [2, 2] })
        }, { layers: { cards: 2, flap: 2, seam: 3 } }),
        symbol('cashRegister', 'Cash register', 'Show a cash register at a till or checkout', [92, 76], {
            outline: group(0, 0, {
                body: poly([[-40, 22], [40, 22], [34, -14], [-34, -14]], BODY),
                drawer: box(88, 14, BODY, { cy: 30, radius: 2 })
            }),
            display: group(0, 0, { post: box(8, 8, BODY, { cx: 20, cy: -18 }), screen: box(36, 16, BODY, { cx: 20, cy: -30, radius: 2 }) }),
            keys: group(0, 0, Object.fromEntries([-6, 2, 10].flatMap((y, row) => [-26, -17, -8, 1, 10].map((x, col) => [`k${row}${String.fromCharCode(97 + col)}`, box(6, 5, BODY, { cx: x - row * 1.2, cy: y, radius: 1 })])))),
            handle: path('M -10 30 L 10 30', paint.line(3))
        }, { layers: { display: 2, keys: 3, handle: 1 }, texts: { amount: text('the amount', [[4, -36], [36, -24]]) } }),
        symbol('growthArrow', 'Growth arrow', 'Show growth, profit or a rising trend', [88, 72], {
            outline: group(0, 0, {
                a: box(12, 14, BODY, { cx: -28, cy: 23 }),
                b: box(12, 24, BODY, { cx: -10, cy: 18 }),
                c: box(12, 34, BODY, { cx: 8, cy: 13 }),
                d: box(12, 46, BODY, { cx: 26, cy: 7 })
            }),
            baseline: path('M -42 30 L 42 30', paint.line(2)),
            arrow: group(0, 0, {
                shaft: path('M -40 6 L -18 -8 L -4 -2 L 26 -26', paint.line(3.5)),
                head: poly([[38, -35], [21, -32], [31, -21]], { ...BODY, fill: '{color.text.base}' })
            })
        }, { layers: { baseline: 1, arrow: 3 } }),
        symbol('scalesOfJustice', 'Scales of justice', 'Show law, fairness or a balanced decision', [100, 68], {
            outline: group(0, 0, {
                post: box(5, 54, BODY, { cy: 1 }),
                base: poly([[-18, 34], [18, 34], [12, 27], [-12, 27]], BODY),
                beam: box(76, 4, BODY, { cy: -24, radius: 2 })
            }),
            hangers: path('M -34 -24 L -48 6 M -34 -24 L -20 6 M 34 -24 L 20 6 M 34 -24 L 48 6', ink),
            pans: path('M -48 6 L -20 6 A 14 7 0 0 1 -48 6 Z M 20 6 L 48 6 A 14 7 0 0 1 20 6 Z', BODY),
            pivot: dot(4, BODY, { cy: -30 })
        }, { layers: { pans: 2, pivot: 3 } }),
        symbol('signedContract', 'Signed contract', 'Show a signed contract or agreement', [64, 88], {
            outline: box(60, 84, BODY, { radius: 2 }),
            clauses: path('M -22 -24 L 22 -24 M -22 -16 L 22 -16 M -22 -8 L 22 -8 M -22 0 L 10 0', ink),
            signature: group(0, 0, {
                line: path('M -24 26 L 4 26', ink),
                scrawl: path('M -22 22 C -18 10 -14 26 -10 16 C -8 10 -6 24 -2 18 C 0 15 2 20 4 18', paint.line(1.5))
            }),
            seal: group(0, 0, {
                ribbons: path('M 14 24 L 10 38 L 16 34 L 19 40 L 20 25 Z M 24 25 L 25 40 L 28 34 L 34 38 L 30 24 Z', BODY),
                rosette: poly(rosette(11, 22, 18), BODY),
                core: dot(5, BODY, { cx: 22, cy: 18 })
            })
        }, { layers: { signature: 2, seal: 3 }, texts: { title: text('the contract title', [[-22, -38], [22, -29]]) } }),
        symbol('coinPile', 'Coin stacks', 'Show cash savings, earnings or a payout', [84, 60], {
            outline: coinStackAt(-20, 24, 7),
            smallStack: coinStackAt(8, 24, 4),
            faceCoin: group(26, 10, { rim: dot(15, BODY), inner: dot(11.5, { ...ink, fill: 'transparent' }), sign: mark('$', 0, 0.5, { size: 14, weight: 700 }) })
        }, { layers: { smallStack: 1, faceCoin: 2 } }),
        symbol('priceTag', 'Price tag', 'Show a price, a discount or a sale item', [88, 64], {
            outline: path('M -42 4 L -24 -16 L 38 -16 Q 42 -16 42 -12 L 42 20 Q 42 24 38 24 L -24 24 L -42 4 Z', BODY),
            hole: dot(3.5, BODY, { cx: -26, cy: 4 }),
            string: path('M -26 4 C -36 -2 -44 -14 -36 -28', paint.line(1.5))
        }, { layers: { string: 2, hole: 3 }, texts: { price: text('the price', [[-14, -8], [36, 16]]) } })
    ]
});
