// Food and drink: flat clip art, each its main body, its second part (a filling, a leaf, a drink) and its details
// (toppings, steam, a shine), so a duotone or tritone theme colours them apart.
import { box, dot, group, notation, oval, paint, path, poly, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };

/** A leaf of a carrot's greens, turned by `rotate` degrees about its foot */
const leaf = (rotate, length) => group(0, 0, { blade: oval(11, length, BODY, { cy: -length / 2 }) }, rotate);

export default notation({
    key: 'food',
    short: 'Food',
    title: 'Food and drink',
    industries: ['hospitality', 'retail', 'health', 'education', 'all'],
    workTypes: ['menus', 'illustrations', 'recipes', 'nutrition charts'],
    uses: ['illustrate a menu, recipe or meal plan', 'draw fruit, vegetables, snacks and drinks'],
    shapes: [
        symbol('apple', 'Apple', 'Draw an apple for fruit or healthy eating', [64, 72], {
            outline: path('M 0 -12 C 8 -20 30 -20 30 3 C 30 23 16 35 8 33 C 4 32 -4 32 -8 33 C -16 35 -30 23 -30 3 C -30 -20 -8 -20 0 -12 Z', BODY),
            leaf: path('M 2 -22 C 8 -33 20 -34 23 -30 C 17 -21 8 -20 2 -22 Z', BODY),
            stem: path('M 0 -12 C 0 -20 1 -27 4 -33', paint.line(2.5))
        }, { layers: { stem: 3 } }),
        symbol('pizzaSlice', 'Pizza slice', 'Draw a pizza slice for fast food or a party', [80, 76], {
            outline: poly([[-32, -26], [32, -26], [0, 38]], BODY),
            crust: box(76, 12, BODY, { cy: -31, radius: 6 }),
            toppings: group(0, 0, { first: dot(6, BODY, { cx: -12, cy: -12 }), second: dot(5, BODY, { cx: 11, cy: -8 }), third: dot(4.5, BODY, { cx: -1, cy: 9 }), fourth: dot(2.5, BODY, { cx: 1, cy: 24 }) })
        }, { layers: { toppings: 3 } }),
        symbol('burger', 'Burger', 'Draw a burger for fast food or a takeaway', [88, 56], {
            outline: path('M -38 -8 C -38 -32 38 -32 38 -8 Z M -38 12 L 38 12 L 38 18 C 38 24 34 26 30 26 L -30 26 C -34 26 -38 24 -38 18 Z', BODY),
            patty: box(82, 11, BODY, { cy: 4, radius: 5.5 }),
            greens: path('M -42 -9 L 42 -9 L 42 -3 Q 35 2 28 -3 Q 21 2 14 -3 Q 7 2 0 -3 Q -7 2 -14 -3 Q -21 2 -28 -3 Q -35 2 -42 -3 Z', BODY),
            seeds: path('M -16 -20 L -12 -21 M 2 -24 L 6 -24 M 16 -19 L 20 -18 M -4 -15 L 0 -15', paint.line(2))
        }, { layers: { greens: 3, seeds: 1 } }),
        symbol('cupcake', 'Cupcake', 'Draw a cupcake for baking or a celebration', [64, 76], {
            outline: poly([[-22, 4], [22, 4], [16, 36], [-16, 36]], BODY),
            lines: path('M -11 4 L -8 36 M 0 4 L 0 36 M 11 4 L 8 36', paint.line(1.5)),
            frosting: path('M -25 6 C -33 6 -32 -8 -24 -8 C -26 -20 -10 -22 -8 -16 C -6 -28 10 -28 10 -18 C 16 -22 28 -16 24 -8 C 32 -8 33 6 25 6 Z', BODY),
            cherry: dot(5.5, BODY, { cx: 1, cy: -29 })
        }, { layers: { cherry: 3 } }),
        symbol('iceCream', 'Ice cream', 'Draw an ice cream cone for a sweet treat', [56, 84], {
            outline: poly([[-18, -4], [18, -4], [0, 40]], BODY),
            waffle: path('M -6 -4 L 6 25.5 M 6 -4 L 12 10.5 M 6 -4 L -6 25.5 M -6 -4 L -12 10.5', paint.line(1.5)),
            scoop: path('M -20 -4 C -27 -4 -27 -15 -20 -17 C -21 -38 21 -38 20 -17 C 27 -15 27 -4 20 -4 Z', BODY),
            sprinkles: path('M -10 -24 L -7 -21 M 2 -30 L 6 -30 M 10 -20 L 12 -24 M -2 -14 L 1 -17', paint.line(2))
        }, { layers: { waffle: 1, sprinkles: 3 } }),
        symbol('carrot', 'Carrot', 'Draw a carrot for vegetables or a harvest', [56, 92], {
            greens: group(0, -14, { left: leaf(-32, 26), middle: leaf(0, 30), right: leaf(32, 26) }),
            outline: path('M -12 -11 C -12 -18 12 -18 12 -11 C 12 6 5 32 0 44 C -5 32 -12 6 -12 -11 Z', BODY),
            lines: path('M -11 -2 L -4 -2 M 4 9 L 9 9 M -8 20 L -3 20', paint.line(1.5))
        }),
        symbol('bread', 'Bread', 'Draw a loaf of bread for a bakery', [96, 52], {
            outline: path('M -40 24 L -40 -2 C -48 -6 -46 -24 -30 -24 L 30 -24 C 46 -24 48 -6 40 -2 L 40 24 Z', BODY),
            crust: path('M -40 -2 C -48 -6 -46 -24 -30 -24 L 30 -24 C 46 -24 48 -6 40 -2 Z', BODY),
            cuts: path('M -24 -19 L -16 -8 M -4 -19 L 4 -8 M 16 -19 L 24 -8', paint.line(2))
        }, { layers: { cuts: 3 } }),
        symbol('cheese', 'Cheese', 'Draw a wedge of cheese for a deli or dairy', [84, 56], {
            outline: box(76, 30, BODY, { cy: 11 }),
            top: poly([[-38, -4], [22, -26], [38, -4]], BODY),
            holes: group(0, 0, { first: dot(5, BODY, { cx: -22, cy: 11 }), second: dot(4, BODY, { cx: 4, cy: 17 }), third: dot(3, BODY, { cx: 24, cy: 6 }), fourth: oval(10, 4, BODY, { cx: 12, cy: -12 }) })
        }, { layers: { holes: 3 } }),
        symbol('bottle', 'Bottle', 'Draw a bottle for a drink or a beverage', [40, 96], {
            outline: path('M -6 -41 L 6 -41 L 6 -28 C 6 -20 16 -16 16 -4 L 16 41 C 16 45 14 47 10 47 L -10 47 C -14 47 -16 45 -16 41 L -16 -4 C -16 -16 -6 -20 -6 -28 Z', BODY),
            wrapper: box(32, 24, BODY, { cy: 16 }),
            cap: box(15, 8, BODY, { cy: -45, radius: 1.5 })
        }, { layers: { cap: 3 } }),
        symbol('wineGlass', 'Wine glass', 'Draw a wine glass for drinks or a toast', [56, 84], {
            stem: path('M -2 -2 L 2 -2 L 2 34 C 8 34 16 35 16 38 C 16 41 -16 41 -16 38 C -16 35 -8 34 -2 34 Z', BODY),
            outline: path('M -20 -40 L 20 -40 C 22 -20 16 -4 0 -2 C -16 -4 -22 -20 -20 -40 Z', BODY),
            wine: path('M -19.5 -24 L 19.5 -24 C 18.5 -12 13 -3.5 0 -2.5 C -13 -3.5 -18.5 -12 -19.5 -24 Z', BODY),
            shine: path('M -13 -35 C -14 -29 -13 -24 -11 -20', paint.line(2))
        }, { layers: { stem: 1, shine: 3 } }),
        symbol('friedEgg', 'Fried egg', 'Draw a fried egg for breakfast or a brunch', [84, 64], {
            outline: path('M -6 -28 C 12 -34 30 -24 32 -8 C 40 4 30 26 10 26 C -2 32 -24 30 -32 16 C -42 2 -30 -22 -6 -28 Z', BODY),
            yolk: dot(12, BODY, { cx: -2, cy: -1 }),
            shine: path('M -9 -5 A 7 7 0 0 1 -3 -8', paint.line(2))
        }, { layers: { shine: 3 } }),
        symbol('soupBowl', 'Soup bowl', 'Draw a bowl of hot soup for a meal', [88, 68], {
            base: box(28, 6, BODY, { cy: 30, radius: 1.5 }),
            outline: path('M -40 -4 L 40 -4 C 40 18 22 28 0 28 C -22 28 -40 18 -40 -4 Z', BODY),
            soup: oval(80, 10, BODY, { cy: -4 }),
            steam: path('M -14 -12 C -20 -18 -8 -24 -14 -32 M 0 -12 C -6 -18 6 -24 0 -32 M 14 -12 C 8 -18 20 -24 14 -32', paint.line(1.5))
        }, { layers: { base: 1, steam: 3 } }),
        symbol('coffeeBeans', 'Coffee beans', 'Draw coffee beans for a cafe or a roastery', [84, 72], {
            outline: group(-16, 6, { bean: oval(26, 36, BODY) }, -30),
            beans: group(0, 0, { second: group(16, -12, { bean: oval(24, 32, BODY) }, 30), third: group(20, 18, { bean: oval(22, 30, BODY) }, 75) }),
            creases: group(0, 0, {
                first: group(-16, 6, { crease: path('M 0 -15 C -7 -6 7 6 0 15', paint.line(2)) }, -30),
                second: group(16, -12, { crease: path('M 0 -13 C -6 -5 6 5 0 13', paint.line(2)) }, 30),
                third: group(20, 18, { crease: path('M 0 -12 C -6 -4 6 4 0 12', paint.line(2)) }, 75)
            })
        }, { layers: { beans: 1, creases: 3 } }),
        symbol('saladBowl', 'Salad bowl', 'Draw a bowl of salad for a healthy meal', [88, 66], {
            greens: path('M -36 0 C -42 -12 -32 -20 -24 -14 C -24 -28 -8 -30 -4 -20 C 0 -32 20 -30 18 -16 C 28 -22 40 -14 36 0 Z', BODY),
            tomatoes: group(0, 0, { left: dot(5.5, BODY, { cx: -14, cy: -10 }), right: dot(5, BODY, { cx: 11, cy: -12 }), leaf: path('M -2 -4 C 2 -14 10 -18 18 -18', paint.line(2)) }),
            outline: path('M -42 -3 L 42 -3 C 42 17 24 27 0 27 C -24 27 -42 17 -42 -3 Z', BODY),
            base: box(28, 6, BODY, { cy: 30, radius: 1.5 })
        }, { layers: { greens: 2, tomatoes: 3, base: 1 } }),
        symbol('taco', 'Taco', 'Draw a taco for street food or a fiesta', [96, 76], {
            lettuce: group(0, 2, { leaves: path('M -38 -12 Q -36 -24 -28 -19 Q -24 -31 -15 -23 Q -9 -35 -1 -25 Q 5 -37 13 -25 Q 19 -35 25 -23 Q 33 -31 35 -19 Q 41 -24 40 -12 Z', BODY) }, -15),
            fillings: group(0, 2, { first: dot(5, BODY, { cx: -18, cy: -19 }), second: dot(5, BODY, { cx: 4, cy: -22 }), third: dot(4.5, BODY, { cx: 24, cy: -18 }) }, -15),
            outline: group(0, 2, { shell: path('M -40 -14 L 40 -14 A 40 40 0 0 1 -40 -14 Z', BODY) }, -15),
            fold: group(0, 2, { edge: path('M -31 -14 A 31 31 0 0 0 31 -14', { ...paint.line(1.5), fill: 'transparent' }) }, -15),
            spots: group(0, 2, { dots: path('M -26 4 L -24 4 M -12 14 L -10 14 M 6 16 L 8 16 M 20 8 L 22 8 M -4 4 L -2 4 M 12 -2 L 14 -2', paint.line(2.5)) }, -15)
        }, { layers: { lettuce: 2, fillings: 3, fold: 1, spots: 3 } }),
        symbol('sushi', 'Sushi', 'Draw sushi for a Japanese meal', [96, 48], {
            outline: box(42, 18, BODY, { cx: -23, cy: 8, radius: 9 }),
            fish: path('M -46 2 C -46 -10 -34 -14 -22 -14 C -6 -14 2 -10 2 0 C -10 -4 -36 -4 -46 2 Z', BODY),
            roll: group(26, 0, { nori: dot(22, BODY), rice: dot(16, BODY) }),
            details: group(0, 0, { stripes: path('M -34 -9 L -30 -3 M -24 -11 L -20 -4 M -14 -11 L -10 -4', paint.line(1.5)), filling: dot(6, BODY, { cx: 26 }) })
        }, { layers: { fish: 2, roll: 2, details: 3 } }),
        symbol('cakeSlice', 'Cake slice', 'Draw a slice of cake for a birthday or dessert', [84, 72], {
            outline: box(72, 34, BODY, { cy: 14 }),
            top: poly([[-36, -3], [20, -24], [36, -3]], BODY),
            frosting: path('M -36 -3 L 36 -3 L 36 4 Q 32 9 28 4 Q 23 11 18 4 Q 12 9 6 4 Q 0 11 -6 4 Q -12 9 -18 4 Q -24 11 -30 4 Q -33 8 -36 4 Z', BODY),
            filling: box(72, 6, BODY, { cy: 18 }),
            cherry: group(0, 0, { fruit: dot(6, BODY, { cx: 18, cy: -28 }), stem: path('M 18 -34 C 18 -38 20 -40 24 -40', paint.line(2)) })
        }, { layers: { frosting: 2, filling: 3, cherry: 3 } }),
        symbol('teapot', 'Teapot', 'Draw a teapot for tea time or a cafe', [100, 64], {
            spout: path('M -26 6 C -36 4 -40 -8 -46 -16 L -41 -19 C -36 -10 -32 -6 -24 -6 Z', BODY),
            handle: path('M 26 -8 C 46 -12 46 18 24 16', paint.line(4)),
            outline: path('M -30 6 C -30 -14 -16 -18 0 -18 C 16 -18 30 -14 30 6 C 30 22 18 28 0 28 C -18 28 -30 22 -30 6 Z', BODY),
            lid: group(0, 0, { cap: path('M -16 -17 C -16 -25 16 -25 16 -17 Z', BODY), knob: dot(4, BODY, { cy: -27 }) }),
            band: path('M -29 8 C -10 13 10 13 29 8', paint.line(2.5))
        }, { layers: { spout: 1, handle: 1, lid: 2, band: 3 } }),
        symbol('chefHat', 'Chef hat', 'Draw a chef hat for cooking or a kitchen', [76, 72], {
            outline: group(0, 6, { puff: path('M -20 8 C -36 6 -40 -16 -26 -22 C -26 -40 -6 -42 0 -32 C 6 -42 26 -40 26 -22 C 40 -16 36 6 20 8 Z', BODY) }),
            pleats: group(0, 6, { lines: path('M -11 -12 L -9 8 M 0 -18 L 0 8 M 11 -12 L 9 8', paint.line(1.5)) }),
            band: group(0, 6, { band: box(42, 22, BODY, { cy: 19, radius: 2 }) })
        }, { layers: { pleats: 3, band: 2 } })
    ]
});
