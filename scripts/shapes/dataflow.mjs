// Data flow diagram shapes in the Gane–Sarson and Yourdon–DeMarco styles.
import { box, dot, lines, notation, paint, poly, segment, shape, symbol } from './kit.mjs';

/** An arrow head at [x, 0] pointing right */
const head = (x) => poly([[x, 0], [x - 10, -5], [x - 10, 5]], paint.solid());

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
        }, { anchors: { n: [0, -20], s: [0, 20], w: [-70, 0], e: [70, 0] } }),
        symbol('dataFlow', 'Data flow', 'Show data moving between processes, stores and entities', [100, 16], {
            outline: segment([-50, 0], [40, 0], paint.line()),
            head: head(50)
        }, { label: 'above', slot: 'line', layers: { head: 1 }, anchors: { w: [-50, 0], e: [50, 0] } }),
        symbol('controlFlow', 'Control flow', 'Show a signal that starts or stops a process (Ward–Mellor)', [100, 16], {
            outline: segment([-50, 0], [40, 0], { ...paint.line(), dash: [6, 4] }),
            head: head(50)
        }, { label: 'above', slot: 'line', layers: { head: 1 }, anchors: { w: [-50, 0], e: [50, 0] } }),
        symbol('continuousFlow', 'Continuous flow', 'Show data that flows all the time (Ward–Mellor)', [100, 16], {
            outline: segment([-50, 0], [40, 0], paint.line()),
            head: head(50),
            second: poly([[42, 0], [32, -5], [32, 5]], paint.solid())
        }, { label: 'above', slot: 'line', layers: { head: 1, second: 1 }, anchors: { w: [-50, 0], e: [50, 0] }, summary: 'a flow with a double arrow head' }),
        shape('controlProcess', 'Control process', 'Show a process that controls others (Ward–Mellor)', [90, 90], { outline: dot(45, { ...paint.surface(), dash: [6, 4] }) }, { text: 'Control', summary: 'a dashed process bubble' }),
        shape('duplicateEntity', 'External entity', 'Show an outside source drawn more than once (SSADM)', [120, 60], {
            outline: box(120, 60),
            mark: segment([-60, -16], [-44, -30], paint.line())
        }, { slot: 'actor', summary: 'an external entity with a corner stroke: it appears again elsewhere' }),
        shape('duplicateDataStore', 'Data store', 'Show a data store drawn more than once (SSADM)', [140, 40], {
            outline: lines([[70, -20], [-70, -20], [-70, 20], [70, 20]], paint.line()),
            id: segment([-48, -20], [-48, 20], paint.line()),
            again: segment([-62, -20], [-62, 20], paint.line())
        }, { labelAt: [10, 0], slot: 'data', anchors: { n: [0, -20], s: [0, 20], w: [-70, 0], e: [70, 0] }, summary: 'a Gane–Sarson store with a second bar: it appears again elsewhere' })
    ]
});
