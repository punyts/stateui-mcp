// C4 model shapes: people, systems, containers and components, and the boundaries that hold them.
import { box, dot, group, mark, notation, paint, path, shape } from './kit.mjs';

const W = 160;
const H = 100;

export default notation({
    key: 'c4',
    short: 'C4',
    title: 'C4 model',
    industries: ['software'],
    workTypes: ['architecture'],
    uses: ['draw a C4 software architecture diagram', 'show systems, containers and their users'],
    shapes: [
        shape('person', 'Person', 'Show a user of a software system', [W, 130], {
            outline: path('M -80 0 C -80 -20 -60 -25 -40 -25 L 40 -25 C 60 -25 80 -20 80 0 L 80 50 C 80 60 74 65 64 65 L -64 65 C -74 65 -80 60 -80 50 Z', paint.tone('accent')),
            head: dot(26, paint.tone('accent'), { cy: -38 })
        }, { labelAt: [0, 20], anchors: { n: [0, -64], e: [80, 20], s: [0, 65], w: [-80, 20] } }),
        shape('externalPerson', 'External person', 'Show a person outside the organisation', [W, 130], {
            outline: path('M -80 0 C -80 -20 -60 -25 -40 -25 L 40 -25 C 60 -25 80 -20 80 0 L 80 50 C 80 60 74 65 64 65 L -64 65 C -74 65 -80 60 -80 50 Z', paint.tone('neutral')),
            head: dot(26, paint.tone('neutral'), { cy: -38 })
        }, { labelAt: [0, 20], anchors: { n: [0, -64], e: [80, 20], s: [0, 65], w: [-80, 20] } }),
        shape('softwareSystem', 'Software system', 'Show a software system in its context', [W, H], { outline: box(W, H, paint.tone('accent'), { radius: 8 }) }),
        shape('externalSystem', 'External system', 'Show a system the team does not own', [W, H], { outline: box(W, H, paint.tone('neutral'), { radius: 8 }) }),
        shape('container', 'Container', 'Show an app or data store inside a system', [W, H], { outline: box(W, H, paint.tone('info'), { radius: 8 }) }),
        shape('component', 'Component', 'Show a component inside a container', [W, H], { outline: box(W, H, paint.surface(), { radius: 8 }) }),
        shape('database', 'Database', 'Show a database container in a C4 diagram', [W, H], {
            outline: path('M -80 -38 A 80 12 0 0 1 80 -38 L 80 38 A 80 12 0 0 1 -80 38 Z', paint.tone('info')),
            rim: path('M -80 -38 A 80 12 0 0 0 80 -38', { ...paint.tone('info'), fill: 'transparent' })
        }),
        shape('queue', 'Queue', 'Show a message queue container in C4', [W, 70], {
            outline: path('M -68 -35 L 68 -35 A 12 35 0 0 1 68 35 L -68 35 A 12 35 0 0 1 -68 -35 Z', paint.tone('info')),
            end: path('M 68 -35 A 12 35 0 0 0 68 35', { ...paint.tone('info'), fill: 'transparent' })
        }),
        shape('webApp', 'Web app', 'Show a browser app container in C4', [W, H], {
            outline: box(W, H, paint.tone('info'), { radius: 8 }),
            bar: path('M -80 -30 L 80 -30', { ...paint.tone('info'), fill: 'transparent' }),
            dots: group(-66, -40, { a: dot(2.5, paint.toneSolid('info')), b: dot(2.5, paint.toneSolid('info'), { cx: 8 }), c: dot(2.5, paint.toneSolid('info'), { cx: 16 }) })
        }, { labelAt: [0, 10] }),
        shape('mobileApp', 'Mobile app', 'Show a phone app container in C4', [90, 140], {
            outline: box(90, 140, paint.tone('info'), { radius: 14 }),
            speaker: path('M -10 -60 L 10 -60', { ...paint.tone('info'), strokeWidth: 3, cap: 'round' })
        }),
        shape('externalContainer', 'External container', 'Show a container of a system the team does not own', [W, H], { outline: box(W, H, paint.tone('neutral'), { radius: 8 }), tag: mark('«external»', 0, -36, { size: 9, weight: 400 }) }, { slot: 'system' }),
        shape('externalComponent', 'External component', 'Show a component the team does not own', [W, H], { outline: box(W, H, { ...paint.tone('neutral'), dash: [6, 4] }, { radius: 8 }) }, { summary: 'a grey component drawn dashed' }),
        shape('externalDatabase', 'External database', 'Show a database the team does not own', [W, H], {
            outline: path('M -80 -38 A 80 12 0 0 1 80 -38 L 80 38 A 80 12 0 0 1 -80 38 Z', paint.tone('neutral')),
            rim: path('M -80 -38 A 80 12 0 0 0 80 -38', { ...paint.tone('neutral'), fill: 'transparent' })
        }, { slot: 'data' }),
        shape('externalQueue', 'External queue', 'Show a message queue the team does not own', [W, 70], {
            outline: path('M -68 -35 L 68 -35 A 12 35 0 0 1 68 35 L -68 35 A 12 35 0 0 1 -68 -35 Z', paint.tone('neutral')),
            end: path('M 68 -35 A 12 35 0 0 0 68 35', { ...paint.tone('neutral'), fill: 'transparent' })
        }, { slot: 'data' }),
        shape('deploymentNode', 'Deployment node', 'Show a server, cluster or runtime that hosts containers', [300, 200], {
            outline: box(300, 200, { ...paint.surface(), fill: 'transparent' }, { radius: 6 }),
            tag: mark('«node»', -120, -86, { size: 9, weight: 400 })
        }, { labelAt: [-80, -70], slot: 'group', summary: 'a plain box with a node tag that holds containers' }),
        shape('infrastructureNode', 'Infrastructure node', 'Show a load balancer, firewall or DNS in a deployment', [W, 80], {
            outline: box(W, 80, paint.surface(), { radius: 4 }),
            tag: mark('«infrastructure»', 0, -26, { size: 9, weight: 400 })
        }, { labelAt: [0, 6] }),
        shape('boundary', 'Boundary', 'Show the edge of a system or enterprise in C4', [400, 260], {
            outline: box(400, 260, { ...paint.line(), dash: [8, 5] }, { radius: 6 })
        }, { labelAt: [-150, 115] })
    ]
});
