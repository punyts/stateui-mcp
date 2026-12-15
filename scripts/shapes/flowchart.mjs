// Flowchart shapes, in the style of ISO 5807: the boxes of a process map.
import { box, diamond, documentPath, dot, group, lines, notation, paint, path, poly, segment, shape } from './kit.mjs';

const W = 120;
const H = 60;
const slant = 16;

export default notation({
    key: 'flowchart',
    short: 'Flowchart',
    title: 'Flowchart',
    industries: ['all'],
    workTypes: ['process mapping', 'procedures', 'training'],
    uses: ['draw a flowchart of a process or procedure', 'map the steps and decisions of a workflow'],
    shapes: [
        shape('process', 'Process', 'Show a step that does work in a flowchart', [W, H], { outline: box(W, H) }),
        shape('decision', 'Decision', 'Show a yes or no branch in a flowchart', [W, 80], { outline: poly(diamond(W, 80)) }),
        shape('terminator', 'Start / end', 'Mark where a flowchart starts or ends', [W, 50], { outline: box(W, 50, paint.surface(), { radius: 25 }) }),
        shape('data', 'Data', 'Show input or output data in a flowchart', [W, H], { outline: poly([[-W / 2 + slant, -H / 2], [W / 2, -H / 2], [W / 2 - slant, H / 2], [-W / 2, H / 2]]) }),
        shape('document', 'Document', 'Show a printed or written document in a flow', [W, H], { outline: path(documentPath(W, H)) }),
        shape('multipleDocuments', 'Documents', 'Show several documents in a flowchart', [W, H], {
            back: group(6, -6, { page: path(documentPath(W - 12, H - 12)) }),
            outline: path(documentPath(W - 12, H - 12))
        }, { summary: 'several documents, drawn as a stack' }),
        shape('predefinedProcess', 'Subroutine', 'Show a step defined in another flowchart', [W, H], {
            outline: box(W, H),
            left: segment([-W / 2 + 10, -H / 2], [-W / 2 + 10, H / 2]),
            right: segment([W / 2 - 10, -H / 2], [W / 2 - 10, H / 2])
        }),
        shape('manualInput', 'Manual input', 'Show data a person types in during a process', [W, H], { outline: poly([[-W / 2, -H / 2 + 14], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]) }),
        shape('manualOperation', 'Manual operation', 'Show a step a person does by hand', [W, H], { outline: poly([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2 - slant, H / 2], [-W / 2 + slant, H / 2]]) }),
        shape('preparation', 'Preparation', 'Show a setup step before a flowchart loop', [W, H], { outline: poly([[-W / 2 + 18, -H / 2], [W / 2 - 18, -H / 2], [W / 2, 0], [W / 2 - 18, H / 2], [-W / 2 + 18, H / 2], [-W / 2, 0]]) }),
        shape('delay', 'Delay', 'Show a wait in a process flowchart', [W, H], { outline: path(`M -60 -30 L 30 -30 A 30 30 0 0 1 30 30 L -60 30 Z`) }),
        shape('display', 'Display', 'Show information shown on a screen in a flow', [W, H], { outline: path(`M -60 0 L -40 -30 L 35 -30 A 25 30 0 0 1 35 30 L -40 30 Z`) }),
        shape('storedData', 'Stored data', 'Show data kept in storage in a flowchart', [W, H], { outline: path(`M -45 -30 L 60 -30 A 15 30 0 0 0 60 30 L -45 30 A 15 30 0 0 1 -45 -30 Z`) }),
        shape('database', 'Database', 'Show a database a flowchart step reads or writes', [80, H], {
            outline: path(`M -40 -22 A 40 8 0 0 1 40 -22 L 40 22 A 40 8 0 0 1 -40 22 Z`),
            rim: path(`M -40 -22 A 40 8 0 0 0 40 -22`, { ...paint.surface(), fill: 'transparent' })
        }),
        shape('merge', 'Merge', 'Show where flowchart branches come together', [60, 50], { outline: poly([[-30, -25], [30, -25], [0, 25]]) }, { label: 'below' }),
        shape('extract', 'Extract', 'Show a split of one flow into several', [60, 50], { outline: poly([[0, -25], [30, 25], [-30, 25]]) }, { label: 'below' }),
        shape('connector', 'Connector', 'Join flowchart lines that would cross', [30, 30], { outline: dot(15) }, { text: 'A', summary: 'an on-page connector a letter names' }),
        shape('offPage', 'Off-page', 'Continue a flowchart on another page', [40, 40], { outline: poly([[-20, -20], [20, -20], [20, 8], [0, 20], [-20, 8]]) }, { text: '1' }),
        shape('loopLimit', 'Loop limit', 'Mark where a loop starts or ends in a flowchart', [W, H], { outline: poly([[-W / 2 + 14, -H / 2], [W / 2 - 14, -H / 2], [W / 2, -H / 2 + 14], [W / 2, H / 2], [-W / 2, H / 2], [-W / 2, -H / 2 + 14]]) }, { summary: 'the start of a loop; turned over, its end', slot: 'event' }),
        shape('internalStorage', 'Internal storage', 'Show data held in memory during a flow', [W, H], {
            outline: box(W, H),
            lines: path(`M ${-W / 2 + 12} ${-H / 2} L ${-W / 2 + 12} ${H / 2} M ${-W / 2} ${-H / 2 + 12} L ${W / 2} ${-H / 2 + 12}`, paint.line())
        }, { labelAt: [6, 6], slot: 'data' }),
        shape('punchedCard', 'Card', 'Show data on a card in a flowchart', [W, H], { outline: poly([[-W / 2 + 16, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2], [-W / 2, -H / 2 + 16]]) }, { summary: 'a card with its top left corner cut', slot: 'data' }),
        shape('punchedTape', 'Paper tape', 'Show data on a paper tape in a flowchart', [W, H], {
            outline: path(`M -60 -22 C -30 -38 -30 -6 0 -22 C 30 -38 30 -6 60 -22 L 60 22 C 30 6 30 38 0 22 C -30 6 -30 38 -60 22 Z`)
        }, { summary: 'a tape whose top and bottom edges wave', slot: 'data' }),
        shape('sort', 'Sort', 'Show a step that puts records in order', [80, 80], { outline: poly(diamond(80, 80)), across: segment([-40, 0], [40, 0], paint.line()) }, { label: 'below' }),
        shape('collate', 'Collate', 'Show a step that merges and orders data sets', [60, 70], { outline: poly([[-30, -35], [30, -35], [-30, 35], [30, 35]]) }, { label: 'below' }),
        shape('summingJunction', 'Summing junction', 'Join flowchart paths that all must arrive', [40, 40], { outline: dot(20), cross: path('M -14 -14 L 14 14 M 14 -14 L -14 14', paint.line()) }, { label: 'below', summary: 'an and junction: every path must arrive', slot: 'event' }),
        shape('orJunction', 'Or', 'Join flowchart paths where any one may arrive', [40, 40], { outline: dot(20), cross: path('M 0 -20 L 0 20 M -20 0 L 20 0', paint.line()) }, { label: 'below', summary: 'an or junction: any one path may arrive', slot: 'event' }),
        shape('annotation', 'Comment', 'Add a note beside a flowchart step', [W, H], { outline: lines([[-W / 2 + 12, -H / 2], [-W / 2, -H / 2], [-W / 2, H / 2], [-W / 2 + 12, H / 2]]) }, { anchors: { w: [-W / 2, 0] } })
    ]
});
