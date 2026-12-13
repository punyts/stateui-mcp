// Transport shapes: vehicles as flat clip art seen from the side, each a body, its windows and its wheels, so a duotone
// or tritone theme colours them apart.
import { box, dot, group, notation, paint, path, poly, symbol } from './kit.mjs';

const BODY = { ...paint.surface(), strokeWidth: 1.5 };

/** Wheels at the points, each a tyre of radius r with a hub */
function wheels(points, r) {
    const names = ['a', 'b', 'c', 'd'];
    return group(0, 0, Object.fromEntries(points.flatMap(([cx, cy, own = r], index) => [
        [`tyre${names[index].toUpperCase()}`, dot(own, BODY, { cx, cy })],
        [`hub${names[index].toUpperCase()}`, dot(Math.round(own * 0.8) / 2, BODY, { cx, cy })]
    ])));
}

export default notation({
    key: 'transport',
    short: 'Transport',
    title: 'Transport',
    industries: ['logistics', 'travel', 'education', 'all'],
    workTypes: ['illustrations', 'infographics', 'travel plans', 'delivery tracking'],
    uses: ['illustrate travel, delivery or a commute', 'draw cars, trucks, trains, planes and boats'],
    shapes: [
        symbol('car', 'Car', 'Draw a car for driving or a trip by road', [100, 52], {
            outline: path('M -46 14 L -46 0 Q -46 -7 -39 -8 L -26 -10 L -15 -23 Q -12 -26 -7 -26 L 15 -26 Q 20 -26 23 -22 L 33 -10 L 41 -8 Q 47 -7 47 0 L 47 14 Z', BODY),
            windows: path('M -21 -10 L -12 -21 L -2 -21 L -2 -10 Z M 3 -10 L 3 -21 L 15 -21 L 24 -10 Z', BODY),
            wheels: wheels([[-26, 14], [27, 14]], 10)
        }, { layers: { wheels: 3 } }),
        symbol('bus', 'Bus', 'Draw a bus for public transport or a school run', [104, 58], {
            outline: box(100, 44, BODY, { cy: -4, radius: 6 }),
            windows: path('M -42 -20 L -26 -20 L -26 -6 L -42 -6 Z M -20 -20 L -4 -20 L -4 -6 L -20 -6 Z M 2 -20 L 18 -20 L 18 -6 L 2 -6 Z M 26 -20 L 44 -20 L 44 -2 L 26 -2 Z', BODY),
            wheels: wheels([[-30, 18], [30, 18]], 9)
        }, { layers: { wheels: 3 } }),
        symbol('truck', 'Truck', 'Draw a truck for freight or a haulage route', [108, 54], {
            outline: box(66, 40, BODY, { cx: -19, cy: -5, radius: 2 }),
            cab: path('M 16 15 L 16 -16 L 34 -16 Q 37 -16 39 -13 L 51 2 L 51 15 Z', BODY),
            window: path('M 22 -11 L 33 -11 L 43 1 L 22 1 Z', BODY),
            wheels: wheels([[-38, 17], [-18, 17], [36, 17]], 9)
        }, { layers: { window: 1, wheels: 3 } }),
        symbol('bicycle', 'Bicycle', 'Draw a bicycle for cycling or a green commute', [104, 64], {
            wheels: group(0, 0, { rear: dot(18, paint.line(3), { cx: -30, cy: 8 }), front: dot(18, paint.line(3), { cx: 30, cy: 8 }), hubs: path('M -32 8 A 2 2 0 1 1 -28 8 A 2 2 0 1 1 -32 8 Z M 28 8 A 2 2 0 1 1 32 8 A 2 2 0 1 1 28 8 Z', paint.solid()) }),
            outline: path('M -30 8 L 0 8 L -8 -16 Z M -8 -16 L 21 -16 L 0 8 M 21 -16 L 30 8 M 21 -16 L 19 -24', { ...paint.line(2.5), fill: 'transparent' }),
            seat: path('M -15 -19 L -2 -19 M 13 -25 L 26 -25', paint.line(3.5))
        }, { layers: { wheels: 3 } }),
        symbol('scooter', 'Scooter', 'Draw a motor scooter for city travel', [100, 60], {
            outline: path('M -42 12 C -44 -2 -34 -8 -22 -8 L -8 -8 C -4 -8 -2 -4 -2 2 L -2 6 L 14 6 L 21 -20 L 27 -20 L 26 6 C 26 10 24 14 20 14 L -40 14 Z', BODY),
            seat: box(28, 7, BODY, { cx: -22, cy: -11, radius: 3.5 }),
            handlebar: path('M 17 -24 L 32 -24 M 24 -24 L 24 -20', paint.line(3)),
            wheels: wheels([[-30, 17], [26, 17]], 9)
        }, { layers: { handlebar: 1, wheels: 3 } }),
        symbol('train', 'Train', 'Draw a train for rail travel or a railway', [100, 62], {
            outline: path('M -44 13 L -44 -9 Q -44 -13 -40 -13 L 10 -13 L 10 -27 L 6 -27 L 6 -31 L 46 -31 L 46 -27 L 42 -27 L 42 13 Z', BODY),
            chimney: path('M -35 -13 L -37 -27 L -23 -27 L -25 -13 Z M -10 -13 A 6 6 0 0 1 2 -13 Z', BODY),
            window: box(18, 12, BODY, { cx: 26, cy: -18, radius: 2 }),
            wheels: wheels([[-30, 18, 8], [-10, 18, 8], [26, 18, 11]], 8)
        }, { layers: { wheels: 3 } }),
        symbol('plane', 'Plane', 'Draw a plane for a flight or air travel', [110, 56], {
            tail: poly([[-44, -6], [-51, -26], [-41, -26], [-28, -8]], BODY),
            outline: path('M -50 2 C -50 -6 -42 -8 -32 -8 L 34 -8 C 46 -8 54 -2 54 2 C 54 6 48 8 40 8 L -40 8 C -46 8 -50 6 -50 2 Z', BODY),
            windows: path('M 38 -5 L 46 -5 L 50 -1 L 38 -1 Z M -24 -4 L -20 -4 L -20 0 L -24 0 Z M -14 -4 L -10 -4 L -10 0 L -14 0 Z M -4 -4 L 0 -4 L 0 0 L -4 0 Z M 6 -4 L 10 -4 L 10 0 L 6 0 Z M 16 -4 L 20 -4 L 20 0 L 16 0 Z M 26 -4 L 30 -4 L 30 0 L 26 0 Z', BODY),
            wing: poly([[-8, 3], [12, 3], [-10, 26], [-20, 26]], BODY)
        }, { layers: { windows: 3 } }),
        symbol('helicopter', 'Helicopter', 'Draw a helicopter for air rescue or a flight', [104, 56], {
            tail: path('M -18 -6 L -48 -10 L -48 -2 L -18 4 Z', BODY),
            outline: path('M -16 -14 L 10 -14 C 26 -14 32 0 30 8 C 29 12 26 14 20 14 L -14 14 C -20 14 -22 8 -22 0 C -22 -8 -20 -14 -16 -14 Z', BODY),
            window: path('M 8 -10 C 19 -10 25 -3 26 4 L 8 4 Z', BODY),
            rotor: path('M -40 -24 L 40 -24 M 0 -24 L 0 -14 M -51 -16 L -45 4', paint.line(2.5)),
            skids: path('M -18 24 L 28 24 M -10 14 L -12 24 M 16 14 L 18 24', paint.line(2.5))
        }, { layers: { tail: 1, rotor: 3, skids: 3 } }),
        symbol('ship', 'Ship', 'Draw a ship for sea freight or a cruise', [108, 64], {
            funnel: poly([[-6, -18], [-8, -30], [6, -30], [4, -18]], BODY),
            cabins: path('M -32 6 L -32 -8 L 22 -8 L 22 6 Z M -22 -8 L -22 -19 L 12 -19 L 12 -8 Z', BODY),
            outline: path('M -52 6 L 52 6 L 42 24 L -44 24 Z', BODY),
            windows: path('M -26 -4 L -20 -4 L -20 1 L -26 1 Z M -14 -4 L -8 -4 L -8 1 L -14 1 Z M -2 -4 L 4 -4 L 4 1 L -2 1 Z M 10 -4 L 16 -4 L 16 1 L 10 1 Z M -36 13 A 2.5 2.5 0 1 1 -31 13 A 2.5 2.5 0 1 1 -36 13 Z M -16 13 A 2.5 2.5 0 1 1 -11 13 A 2.5 2.5 0 1 1 -16 13 Z M 4 13 A 2.5 2.5 0 1 1 9 13 A 2.5 2.5 0 1 1 4 13 Z M 24 13 A 2.5 2.5 0 1 1 29 13 A 2.5 2.5 0 1 1 24 13 Z', BODY),
            waves: path('M -50 30 Q -44 26 -38 30 T -26 30 T -14 30 T -2 30 T 10 30 T 22 30 T 34 30 T 46 30', paint.line(1.5))
        }, { layers: { funnel: 3, windows: 1, waves: 3 } }),
        symbol('sailboat', 'Sailboat', 'Draw a sailboat for sailing or a holiday', [84, 80], {
            outline: path('M -36 18 L 36 18 L 26 30 L -28 30 Z', BODY),
            mast: path('M 2 -36 L 2 18', paint.line(2)),
            sails: path('M 6 -34 L 6 14 L 34 14 Z M -2 -30 L -2 14 L -28 14 Z', BODY),
            waves: path('M -40 36 Q -34 32 -28 36 T -16 36 T -4 36 T 8 36 T 20 36 T 32 36 T 40 35', paint.line(1.5))
        }, { layers: { mast: 1, waves: 3 } }),
        symbol('hotAirBalloon', 'Hot air balloon', 'Draw a hot air balloon for a scenic flight', [72, 96], {
            outline: path('M 0 -46 C 26 -46 34 -27 34 -16 C 34 2 14 13 10 22 L -10 22 C -14 13 -34 2 -34 -16 C -34 -27 -26 -46 0 -46 Z', BODY),
            gores: path('M 0 -46 C -17 -32 -15 4 -5 22 M 0 -46 C 17 -32 15 4 5 22', paint.line(1.5)),
            ropes: path('M -10 22 L -8 34 M 10 22 L 8 34', paint.line(1.5)),
            basket: box(18, 12, BODY, { cy: 40, radius: 2 })
        }, { layers: { gores: 1, ropes: 3 } }),
        symbol('spaceRocket', 'Space rocket', 'Draw a rocket for a launch or a space mission', [64, 100], {
            fins: path('M -16 4 L -28 22 L -28 34 L -16 26 Z M 16 4 L 28 22 L 28 34 L 16 26 Z', BODY),
            flame: path('M -9 26 L 9 26 L 6 36 L 0 49 L -6 36 Z', BODY),
            outline: path('M 0 -47 C 14 -35 16 -15 16 3 L 16 27 L -16 27 L -16 3 C -16 -15 -14 -35 0 -47 Z', BODY),
            window: dot(7, BODY, { cy: -10 })
        }, { layers: { flame: 3 } }),
        symbol('deliveryVan', 'Delivery van', 'Draw a delivery van for parcels and couriers', [104, 56], {
            outline: path('M -48 16 L -48 -21 Q -48 -25 -44 -25 L 22 -25 Q 27 -25 30 -21 L 43 -4 Q 48 -2 48 4 L 48 16 Z', BODY),
            windows: path('M 24 -20 Q 26 -20 28 -18 L 39 -4 L 24 -4 Z M 18 -20 L 18 14', BODY),
            parcel: path('M -32 -16 L -6 -16 L -6 4 L -32 4 Z M -19 -16 L -19 4', BODY),
            wheels: wheels([[-28, 17], [30, 17]], 9)
        }, { layers: { wheels: 3 } }),
        symbol('tractor', 'Tractor', 'Draw a tractor for farming or field work', [100, 72], {
            exhaust: path('M 22 -6 L 22 -24', paint.line(3.5)),
            outline: path('M -40 12 L -40 -6 L -37 -34 L -6 -34 L -2 -6 L 36 -6 Q 40 -6 40 -2 L 40 12 Z', BODY),
            window: path('M -32 -29 L -11 -29 L -8 -10 L -34 -10 Z', BODY),
            wheels: wheels([[-22, 14, 20], [28, 24, 11]], 11)
        }, { layers: { exhaust: 1, wheels: 3 } })
    ]
});
