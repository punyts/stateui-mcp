// Data flow diagram shapes in the Gane–Sarson and Yourdon–DeMarco styles.
import { box, dot, lines, notation, paint, segment, shape } from './kit.mjs';

export default notation({
    key: 'dataflow',
    short: 'Data flow',
    title: 'Data flow diagram',
    industries: ['software', 'government'],
    workTypes: ['systems analysis'],
    uses: ['draw a data flow diagram of a system', 'show where data comes from and where it goes'],
    shapes: [
        shape('process', 'Process', 'Show a process that changes data (Gane–Sarson)', [120, 80], {
            outline: box(120, 80, paint.surface(), { radius: 12 }),
            band: segment([-60, -20], [60, -20], paint.line())
        }, { labelAt: [0, 10] }),
        shape('processCircle', 'Process', 'Show a process bubble (Yourdon)', [90, 90], { outline: dot(45) }),
        shape('externalEntity', 'External entity', 'Show a source or sink of data outside the system', [120, 60], { outline: box(120, 60) }),
        shape('externalEntityShadow', 'External entity', 'Show an outside source with a shadowed edge', [120, 60], {
            shadow: box(120, 60, paint.solid(), { cx: 5, cy: 5 }),
            outline: box(120, 60)
        }),
        shape('dataStore', 'Data store', 'Show a store of data at rest (Gane–Sarson)', [140, 40], {
            outline: lines([[70, -20], [-70, -20], [-70, 20], [70, 20]], paint.line()),
            id: segment([-48, -20], [-48, 20], paint.line())
        }, { labelAt: [10, 0], anchors: { n: [0, -20], s: [0, 20], w: [-70, 0], e: [70, 0] } }),
        shape('dataStoreOpen', 'Data store', 'Show a data store between two lines (Yourdon)', [140, 40], {
            outline: segment([-70, -20], [70, -20], paint.line()),
            bottom: segment([-70, 20], [70, 20], paint.line())
        }, { anchors: { n: [0, -20], s: [0, 20], w: [-70, 0], e: [70, 0] } })
    ]
});
