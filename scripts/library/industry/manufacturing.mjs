// The `industry.manufacturing` vertical (statenet-library.md, "`industry`"): work centers and their capacity, routings
// of operation steps, production runs with the material they consume and the output they book into stock, and quality
// inspections with their nonconformances. The terms follow ISA-95's production operations model.
import { vertical, F, values, b, PLACE, rules, grid, section, terms, options, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, keep, unique, stampOn, notAbove, stat, stats, cardGrid, coded, codedTerm, chart, board,
    miniTable, percent, sumInto } from './shared.mjs';

const { n, bundle } = vertical('manufacturing');
const workCenter = n('work-center', 'work-center');
const routing = n('routing', 'routing');
const run = n('production-run', 'production-run');
const plan = n('quality-inspection', 'inspection-plan');
const result = n('quality-inspection', 'inspection-result');
const product = b('product', 'product');
const inventoryItem = b('inventory', 'inventory-item');

// ---- workCenter
const WC_KIND = { machine: 'Machine', line: 'Line', cell: 'Cell', manual: 'Manual station' };
const WC_STATUS = { idle: 'Idle', running: 'Running', down: 'Down' };
const DOWNTIME = { breakdown: 'Breakdown', changeover: 'Changeover', maintenance: 'Planned maintenance',
    noMaterial: 'No material', noOperator: 'No operator' };
const workCenter_ = bundle('workCenter', {
    title: 'Work centers',
    sources: ['ISA-95 equipment hierarchy (ideas)', 'ISO 22400 manufacturing KPIs (ideas)'],
    references: [
        { name: n('work-center', 'work-center-kind'), summary: 'Kinds of work center', values: values(WC_KIND) },
        { name: n('work-center', 'work-center-status'), summary: 'Whether a work center is working now',
            values: values(WC_STATUS) },
        { name: n('work-center', 'downtime-reason'), summary: 'Why a work center stopped', values: values(DOWNTIME) }
    ],
    models: [
        { name: workCenter, summary: 'A machine, line or cell where operations run, with its hours and rate',
            purposes: ['machines on the shop floor', 'work centers and lines', 'which machine is down', 'plant equipment'],
            fields: { code: F.str('Code', { required: true }), name: F.str('Name', { required: true }),
                kind: F.code(n('work-center', 'work-center-kind'), 'Kind', { default: 'machine' }),
                place: F.ref(PLACE, 'Plant'), area: F.str('Area'),
                status: F.code(n('work-center', 'work-center-status'), 'Status', { default: 'idle' }),
                hoursPerDay: F.num('Hours per day', { default: 8, validators: { range: { min: 0, max: 24 } } }),
                unitsPerHour: F.num('Units per hour', { default: 0 }), efficiency: percent('Efficiency %') } },
        { name: n('work-center', 'capacity'), summary: 'Hours a work center has on a day against the hours planned on it',
            purposes: ['capacity of a machine', 'load per work center', 'overloaded lines', 'capacity planning'],
            fields: { workCenter: F.ref(workCenter, 'Work center', { required: true }), workCenterName: F.str('Work center'),
                date: F.date('Date', { required: true }), availableHours: F.num('Available hours', { default: 0 }),
                plannedHours: F.num('Planned hours', { default: 0 }), load: F.num('Load %', { default: 0 }) } },
        { name: n('work-center', 'downtime-event'), summary: 'A stop of a work center: why, from when to when',
            purposes: ['machine downtime', 'log a breakdown', 'why the line stopped', 'downtime minutes'],
            fields: { workCenter: F.ref(workCenter, 'Work center', { required: true }), workCenterName: F.str('Work center'),
                reason: F.code(n('work-center', 'downtime-reason'), 'Reason', { required: true }),
                startedAt: F.dt('Started', { required: true }), endedAt: F.dt('Ended'), minutes: F.int('Minutes'),
                planned: F.bool('Planned', { default: false }), note: F.str('Note') } }
    ],
    data: [
        { binding: 'workCenters', dataset: n('work-center', 'sample-work-centers'), model: workCenter, records: {
            cnc1: { code: 'CNC-01', name: 'CNC router 1', kind: 'machine', area: 'Machining', status: 'running',
                hoursPerDay: 16, unitsPerHour: 12, efficiency: 86 },
            cnc2: { code: 'CNC-02', name: 'CNC router 2', kind: 'machine', area: 'Machining', status: 'down',
                hoursPerDay: 16, unitsPerHour: 12, efficiency: 71 },
            assembly: { code: 'ASM-A', name: 'Assembly line A', kind: 'line', area: 'Assembly', status: 'running',
                hoursPerDay: 8, unitsPerHour: 20, efficiency: 92 },
            finish: { code: 'FIN-01', name: 'Finishing booth', kind: 'cell', area: 'Finishing', status: 'idle',
                hoursPerDay: 8, unitsPerHour: 15, efficiency: 88 },
            pack: { code: 'PK-01', name: 'Packing station', kind: 'manual', area: 'Shipping', status: 'running',
                hoursPerDay: 8, unitsPerHour: 30, efficiency: 95 }
        } },
        { binding: 'workCenterCapacity', dataset: n('work-center', 'sample-capacity'), model: n('work-center', 'capacity'),
            records: {
            cap1: { workCenter: 'cnc1', workCenterName: 'CNC router 1', date: '2026-12-07', availableHours: 16,
                plannedHours: 14.5, load: 90.6 },
            cap2: { workCenter: 'cnc2', workCenterName: 'CNC router 2', date: '2026-12-07', availableHours: 8,
                plannedHours: 10, load: 125 },
            cap3: { workCenter: 'assembly', workCenterName: 'Assembly line A', date: '2026-12-07', availableHours: 8,
                plannedHours: 6, load: 75 },
            cap4: { workCenter: 'finish', workCenterName: 'Finishing booth', date: '2026-12-07', availableHours: 8,
                plannedHours: 4, load: 50 },
            cap5: { workCenter: 'pack', workCenterName: 'Packing station', date: '2026-12-07', availableHours: 8,
                plannedHours: 7, load: 87.5 }
        } },
        { binding: 'downtimeEvents', dataset: n('work-center', 'sample-downtime'), model: n('work-center', 'downtime-event'),
            records: {
            d1: { workCenter: 'cnc2', workCenterName: 'CNC router 2', reason: 'breakdown', startedAt: '2026-12-03T09:20:00Z',
                minutes: 0, note: 'Spindle bearing noise; waiting for the part.' },
            d2: { workCenter: 'cnc1', workCenterName: 'CNC router 1', reason: 'changeover', startedAt: '2026-12-02T13:00:00Z',
                endedAt: '2026-12-02T13:45:00Z', minutes: 45, planned: true },
            d3: { workCenter: 'assembly', workCenterName: 'Assembly line A', reason: 'noMaterial',
                startedAt: '2026-12-01T10:10:00Z', endedAt: '2026-12-01T11:30:00Z', minutes: 80, note: 'Hinges late.' },
            d4: { workCenter: 'finish', workCenterName: 'Finishing booth', reason: 'maintenance',
                startedAt: '2026-11-28T06:00:00Z', endedAt: '2026-11-28T10:00:00Z', minutes: 240, planned: true }
        } }
    ],
    logic: [{ name: n('work-center', 'logic'), needs: { workCenters: { model: workCenter },
        workCenterCapacity: { model: n('work-center', 'capacity') },
        downtimeEvents: { model: n('work-center', 'downtime-event') } }, units: rules({
        workCenterFlow: statusFlow('workCenters', transitions(['idle', 'running', 'down', 'idle'],
            { running: ['idle'], down: ['running'] })),
        codeUnique: unique('workCenters', 'code', 'workCenters: the code is taken'),
        ...keep('workCenterCapacity', 'load',
            'round($.data.workCenterCapacity.{id}.plannedHours / $.data.workCenterCapacity.{id}.availableHours * 100, 1)',
            ['plannedHours', 'availableHours'], '$.data.workCenterCapacity.{id}.availableHours > 0'),
        ...datesOrdered('downtimeEvents', 'startedAt', 'endedAt')
    }) }],
    components: [{ name: n('work-center', 'work-center-card'),
        summary: 'A work center on a card: name, area, rate and efficiency', category: 'content',
        purposes: ['work center card', 'machine status at a glance', 'line efficiency tile'],
        tree: { component: 'card', _title: 'CNC router 2', _subtitle: 'Machining', children: {
            figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'md' }, children: {
                rate: stat('Units per hour', 12),
                efficiency: stat('Efficiency', 71, { format: 'percent' }) } } } },
        exposes: [{ path: '_title', description: 'The work center name' }, { path: '_subtitle', description: 'The area' },
            { path: 'children.figures.children.rate.value', description: 'The units per hour' },
            { path: 'children.figures.children.efficiency.value', description: 'The efficiency' }] }],
    patterns: [
        { name: n('work-center', 'work-center-list'), summary: 'Every work center with its area, status and efficiency',
            purposes: ['list of machines', 'work centers by area', 'which lines are running'],
            ...tableScreen({ phone: 2, id: 'workCenters', title: 'Work centers', records: '$.data.workCenters',
                add: 'New work center', cols: { name: 'Work center', status: coded('Status', 'status', WC_STATUS),
                    code: 'Code', kind: coded('Kind', 'kind', WC_KIND), area: 'Area',
                    efficiency: ['Efficiency %', 'efficiency', { align: 'end' }] } }) },
        { name: n('work-center', 'work-center-detail'), summary: 'One work center: its rate and hours beside its capacity and stops',
            purposes: ['work center detail', 'downtime of a machine', 'capacity of a line'],
            tree: { component: 'panel', '<-_title': '$.data.workCenters.cnc2.name', layout: grid(3), children: {
                about: section('Work center', { terms: terms('$.data.workCenters.cnc2', { code: 'Code',
                    kind: codedTerm('Kind', WC_KIND), status: codedTerm('Status', WC_STATUS), area: 'Area',
                    hoursPerDay: 'Hours per day', unitsPerHour: 'Units per hour', efficiency: 'Efficiency %' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'downtime', children: {
                    downtime: miniTable('$.data.downtimeEvents', { reason: 'Reason',
                        startedAt: 'Started', minutes: ['Minutes', { align: 'end' }], note: ['Note', { hideBelow: 'sm' }] },
                    { where: { workCenter: 'cnc2' }, placement: { _tab: 'Downtime' } }),
                    capacity: miniTable('$.data.workCenterCapacity', { date: 'Date',
                        availableHours: ['Available', { align: 'end' }], plannedHours: ['Planned', { align: 'end' }],
                        load: ['Load %', { align: 'end' }] },
                        { where: { workCenter: 'cnc2' }, placement: { _tab: 'Capacity' } })
                } }
            } },
            params: { workCenter: path('$.data.workCenters.cnc2', ['children.about.children.terms.<-record'],
                'The work center shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: operations, maintenance' } } },
        { name: n('work-center', 'capacity-load'), summary: 'Planned against available hours per work center, with the load',
            purposes: ['capacity load chart', 'which machine is overloaded', 'hours planned per line'],
            tree: { component: 'panel', _title: 'Capacity', children: {
                totals: stats({ available: stat('Available hours', 48), planned: stat('Planned hours', 41.5),
                    down: stat('Down now', 1) }),
                chart: chart('bar', '$.data.workCenterCapacity', 'workCenterName',
                    { availableHours: 'Available', plannedHours: 'Planned' }, { _title: 'Hours on Dec 7' })
            } },
            params: { title: str('Capacity', ['_title'], 'The heading'),
                capacity: path('$.data.workCenterCapacity', ['children.chart.<-records'], 'The capacity per work center') },
            slots: {} },
        { name: n('work-center', 'floor-status'), summary: 'Work centers in a column per status: idle, running, down',
            purposes: ['shop floor status board', 'machines running now', 'andon board'],
            tree: { component: 'panel', _title: 'Shop floor', children: {
                board: board('$.data.workCenters', 'status', WC_STATUS, { '<-_title': '$row.name', '<-_subtitle': '$row.area' },
                    { labelField: 'name' }) } },
            params: { title: str('Shop floor', ['_title'], 'The heading'),
                workCenters: path('$.data.workCenters', ['children.board.<-records'], 'The work centers') },
            slots: {} }
    ]
});

// ---- routing
const OP_KIND = { setup: 'Setup', machining: 'Machining', assembly: 'Assembly', finishing: 'Finishing',
    inspection: 'Inspection', packaging: 'Packaging' };
const ROUTING_STATUS = { draft: 'Draft', released: 'Released', obsolete: 'Obsolete' };
const routing_ = bundle('routing', {
    title: 'Routings',
    sources: ['ISA-95 product definition and segments (ideas)'],
    references: [
        { name: n('routing', 'operation-kind'), summary: 'Kinds of operation step', values: values(OP_KIND) },
        { name: n('routing', 'routing-status'), summary: 'Whether a routing may be used', values: values(ROUTING_STATUS) }
    ],
    models: [
        { name: routing, summary: 'How a product is made: its revision and the ordered operation steps',
            purposes: ['routing of a product', 'how a part is made', 'bill of operations', 'released routings'],
            fields: { code: F.str('Code', { required: true }), name: F.str('Name', { required: true }),
                product: F.ref(product, 'Product'), productName: F.str('Product name'), revision: F.str('Revision'),
                status: F.code(n('routing', 'routing-status'), 'Status', { default: 'draft' }),
                effectiveFrom: F.date('Effective from'), totalMinutes: F.num('Minutes per unit', { default: 0 }) } },
        { name: n('routing', 'operation-step'), summary: 'A step of a routing: at which work center, how long to set up and run',
            purposes: ['operation steps', 'setup and run times', 'sequence of operations'],
            fields: { routing: F.ref(routing, 'Routing', { required: true }), sequence: F.int('Sequence', { required: true }),
                name: F.str('Operation', { required: true }), kind: F.code(n('routing', 'operation-kind'), 'Kind'),
                workCenter: F.ref(workCenter, 'Work center'), workCenterName: F.str('Work center'),
                setupMinutes: F.num('Setup minutes', { default: 0 }), runMinutes: F.num('Run minutes per unit', { default: 0 }),
                instructions: F.str('Instructions') } }
    ],
    data: [
        { binding: 'routings', dataset: n('routing', 'sample-routings'), model: routing, records: {
            oakChairR: { code: 'RT-CH-01', name: 'Oak chair', product: 'oakChair', productName: 'Oak chair',
                revision: 'C', status: 'released', effectiveFrom: '2026-09-01', totalMinutes: 34 },
            diningTableR: { code: 'RT-TB-02', name: 'Dining table', productName: 'Dining table', revision: 'A',
                status: 'released', effectiveFrom: '2026-10-15', totalMinutes: 95 },
            stoolR: { code: 'RT-ST-01', name: 'Bar stool', productName: 'Bar stool', revision: 'B', status: 'draft',
                totalMinutes: 22 }
        } },
        { binding: 'operationSteps', dataset: n('routing', 'sample-operation-steps'), model: n('routing', 'operation-step'),
            records: {
            op10: { routing: 'oakChairR', sequence: 10, name: 'Cut legs and rails', kind: 'machining', workCenter: 'cnc1',
                workCenterName: 'CNC router 1', setupMinutes: 20, runMinutes: 8 },
            op20: { routing: 'oakChairR', sequence: 20, name: 'Assemble frame', kind: 'assembly', workCenter: 'assembly',
                workCenterName: 'Assembly line A', setupMinutes: 5, runMinutes: 12 },
            op30: { routing: 'oakChairR', sequence: 30, name: 'Oil finish', kind: 'finishing', workCenter: 'finish',
                workCenterName: 'Finishing booth', setupMinutes: 10, runMinutes: 9, instructions: 'Two coats, 4 h apart.' },
            op40: { routing: 'oakChairR', sequence: 40, name: 'Check and pack', kind: 'packaging', workCenter: 'pack',
                workCenterName: 'Packing station', runMinutes: 5 },
            tb10: { routing: 'diningTableR', sequence: 10, name: 'Cut top and legs', kind: 'machining', workCenter: 'cnc2',
                workCenterName: 'CNC router 2', setupMinutes: 30, runMinutes: 40 },
            tb20: { routing: 'diningTableR', sequence: 20, name: 'Assemble table', kind: 'assembly', workCenter: 'assembly',
                workCenterName: 'Assembly line A', setupMinutes: 10, runMinutes: 30 },
            tb30: { routing: 'diningTableR', sequence: 30, name: 'Oil finish', kind: 'finishing', workCenter: 'finish',
                workCenterName: 'Finishing booth', setupMinutes: 10, runMinutes: 25 },
            st10: { routing: 'stoolR', sequence: 10, name: 'Cut seat and legs', kind: 'machining', workCenter: 'cnc1',
                workCenterName: 'CNC router 1', setupMinutes: 15, runMinutes: 10 },
            st20: { routing: 'stoolR', sequence: 20, name: 'Assemble stool', kind: 'assembly', workCenter: 'assembly',
                workCenterName: 'Assembly line A', setupMinutes: 5, runMinutes: 12 }
        } }
    ],
    logic: [{ name: n('routing', 'logic'), needs: { routings: { model: routing },
        operationSteps: { model: n('routing', 'operation-step') } }, units: rules({
        routingFlow: statusFlow('routings', transitions(['draft', 'released', 'obsolete'])),
        codeUnique: unique('routings', 'code', 'routings: the code is taken'),
        effectiveOnRelease: stampOn('routings', 'released', 'effectiveFrom'),
        ...sumInto('routings', 'totalMinutes', 'operationSteps', 'runMinutes', 'routing')
    }) }],
    patterns: [
        { name: n('routing', 'routing-list'), summary: 'Every routing with its product, revision and status',
            purposes: ['list of routings', 'routings by product', 'released and draft routings'],
            ...tableScreen({ phone: 2, id: 'routings', title: 'Routings', records: '$.data.routings', add: 'New routing',
                cols: { name: 'Routing', status: coded('Status', 'status', ROUTING_STATUS), code: 'Code',
                    revision: 'Revision', effectiveFrom: 'Effective', totalMinutes: ['Min per unit', 'totalMinutes',
                        { align: 'end' }] } }) },
        { name: n('routing', 'routing-detail'), summary: 'One routing: its revision beside its steps in order',
            purposes: ['routing detail', 'steps of a routing', 'edit operation times'],
            tree: { component: 'panel', '<-_title': '$.data.routings.oakChairR.name', layout: grid(3), children: {
                about: section('Routing', { terms: terms('$.data.routings.oakChairR', { code: 'Code',
                    productName: 'Product', revision: 'Revision', status: codedTerm('Status', ROUTING_STATUS),
                    effectiveFrom: 'Effective from', totalMinutes: 'Minutes per unit' }) }),
                steps: section('Steps', { table: miniTable('$.data.operationSteps', { name: 'Operation',
                    sequence: ['Seq', { align: 'end', width: '70px' }], workCenterName: ['Work center', { hideBelow: 'sm' }],
                    setupMinutes: ['Setup', { align: 'end', edit: 'number' }],
                    runMinutes: ['Run', { align: 'end', edit: 'number' }] }, { where: { routing: 'oakChairR' } }) },
                { placement: { span: 2 } })
            } },
            params: { routing: path('$.data.routings.oakChairR', ['children.about.children.terms.<-record'],
                'The routing shown') },
            slots: {} },
        { name: n('routing', 'operation-sequence'), summary: 'A routing’s operations as a vertical stepper, with the current one',
            purposes: ['operation sequence', 'where a part is in its routing', 'traveler of a part'],
            tree: { component: 'panel', _title: 'Oak chair routing', layout: grid(3), children: {
                steps: section('Operations', { steps: { component: 'stepper', orientation: 'vertical', active: 'op30',
                    completed: ['op10', 'op20'], steps: { op10: { _label: '10 Cut legs and rails' },
                        op20: { _label: '20 Assemble frame' }, op30: { _label: '30 Oil finish' },
                        op40: { _label: '40 Check and pack' } } } }),
                current: section('Current step', { terms: terms('$.data.operationSteps.op30', { name: 'Operation',
                    workCenterName: 'Work center', setupMinutes: 'Setup minutes', runMinutes: 'Run minutes',
                    instructions: 'Instructions' }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Oak chair routing', ['_title'], 'The heading'),
                step: path('$.data.operationSteps.op30', ['children.current.children.terms.<-record'], 'The current step') },
            slots: {} }
    ]
});

// ---- productionRun
const RUN_STATUS = { planned: 'Planned', released: 'Released', running: 'Running', completed: 'Completed',
    closed: 'Closed', cancelled: 'Cancelled' };
const productionRun_ = bundle('productionRun', {
    title: 'Production runs',
    sources: ['ISA-95 work order and material consumption (ideas)', 'B2MML production performance (ideas)'],
    references: [{ name: n('production-run', 'run-status'), summary: 'Where a production run is', values: values(RUN_STATUS) }],
    models: [
        { name: run, summary: 'A production order: what to make, how many, where and when, and how many came out',
            purposes: ['production orders', 'what the plant makes this week', 'work orders on the floor',
                'planned and produced quantities'],
            fields: { number: F.str('Number', { required: true }), product: F.ref(product, 'Product'),
                productName: F.str('Product', { required: true }), routing: F.ref(routing, 'Routing'),
                workCenter: F.ref(workCenter, 'Work center'), workCenterName: F.str('Work center'),
                plannedQuantity: F.int('Planned', { required: true, validators: { range: { min: 1 } } }),
                producedQuantity: F.int('Produced', { default: 0 }), scrapQuantity: F.int('Scrap', { default: 0 }),
                plannedStart: F.date('Starts'), plannedEnd: F.date('Ends'),
                status: F.code(n('production-run', 'run-status'), 'Status', { default: 'planned' }),
                completedOn: F.date('Completed') } },
        { name: n('production-run', 'material-consumption'), summary: 'Material a run used up, from which lot',
            purposes: ['material used by a run', 'backflush components', 'lot traceability'],
            fields: { run: F.ref(run, 'Run', { required: true }), item: F.ref(inventoryItem, 'Item', { required: true }),
                itemName: F.str('Item'), quantity: F.int('Quantity', { required: true }), lot: F.str('Lot'),
                at: F.dt('At', { required: true }) } },
        { name: n('production-run', 'production-output'), summary: 'Finished units a run booked into stock, by lot',
            purposes: ['output of a run', 'finished goods booked', 'units made per lot'],
            fields: { run: F.ref(run, 'Run', { required: true }), item: F.ref(inventoryItem, 'Item', { required: true }),
                itemName: F.str('Item'), quantity: F.int('Quantity', { required: true }), lot: F.str('Lot'),
                at: F.dt('At', { required: true }) } },
        { name: n('production-run', 'run-summary'),
            summary: 'A production run joined with its work center and routing: what, where, how and how far along',
            purposes: ['production runs with their work center', 'run progress against plan', 'run summary'],
            composes: { run: { model: run, dataset: n('production-run', 'sample-runs') },
                workCenter: { model: workCenter, dataset: n('work-center', 'sample-work-centers'), join: 'run.workCenter' },
                routing: { model: routing, dataset: n('routing', 'sample-routings'), join: 'run.routing' } },
            fields: { number: { ...F.str('Run'), from: 'run.number' }, productName: { ...F.str('Product'), from: 'run.productName' },
                workCenterName: { ...F.str('Work center'), from: 'workCenter.name' }, area: { ...F.str('Area'), from: 'workCenter.area' },
                routingCode: { ...F.str('Routing'), from: 'routing.code' }, revision: { ...F.str('Revision'), from: 'routing.revision' },
                status: { ...F.str('Status'), from: 'run.status' },
                plannedQuantity: { ...F.int('Planned'), from: 'run.plannedQuantity' },
                producedQuantity: { ...F.int('Produced'), from: 'run.producedQuantity' },
                progress: { ...F.num('Progress %'),
                    expression: 'round($.run.producedQuantity / $.run.plannedQuantity * 100, 1)' } } }
    ],
    lenses: [
        { name: n('production-run', 'output-to-movement'),
            summary: 'A run’s output as a stock receipt of the finished item', from: n('production-run', 'production-output'),
            to: b('inventory', 'movement'),
            operations: { receipt: { op: 'add', field: 'reason', default: 'receipt' },
                note: { op: 'compute', field: 'note', expression: "'Output of run ' + $.run + ', lot ' + $.lot" },
                dropRun: { op: 'remove', field: 'run' }, dropLot: { op: 'remove', field: 'lot' } } },
        { name: n('production-run', 'consumption-to-movement'),
            summary: 'Material a run used as stock going out of the component item',
            from: n('production-run', 'material-consumption'), to: b('inventory', 'movement'),
            operations: { out: { op: 'compute', field: 'quantity', expression: '0 - $.quantity' },
                adjustment: { op: 'add', field: 'reason', default: 'adjustment' },
                note: { op: 'compute', field: 'note', expression: "'Used by run ' + $.run" },
                dropRun: { op: 'remove', field: 'run' }, dropLot: { op: 'remove', field: 'lot' } } }
    ],
    data: [
        { binding: 'productionRuns', dataset: n('production-run', 'sample-runs'), model: run, records: {
            mo3101: { number: 'MO-3101', product: 'oakChair', productName: 'Oak chair', routing: 'oakChairR',
                workCenter: 'assembly', workCenterName: 'Assembly line A', plannedQuantity: 48, producedQuantity: 46,
                scrapQuantity: 2, plannedStart: '2026-11-23', plannedEnd: '2026-11-27', status: 'closed',
                completedOn: '2026-11-27' },
            mo3102: { number: 'MO-3102', product: 'oakChair', productName: 'Oak chair', routing: 'oakChairR',
                workCenter: 'cnc1', workCenterName: 'CNC router 1', plannedQuantity: 60, producedQuantity: 22,
                scrapQuantity: 1, plannedStart: '2026-12-01', plannedEnd: '2026-12-05', status: 'running' },
            mo3103: { number: 'MO-3103', productName: 'Dining table', routing: 'diningTableR', workCenter: 'cnc2',
                workCenterName: 'CNC router 2', plannedQuantity: 12, plannedStart: '2026-12-07', plannedEnd: '2026-12-10',
                status: 'released' },
            mo3104: { number: 'MO-3104', productName: 'Bar stool', routing: 'stoolR', workCenterName: 'Assembly line A',
                plannedQuantity: 30, plannedStart: '2026-12-14', plannedEnd: '2026-12-16', status: 'planned' },
            mo3099: { number: 'MO-3099', productName: 'Dining table', workCenterName: 'CNC router 2', plannedQuantity: 8,
                producedQuantity: 8, plannedStart: '2026-11-16', plannedEnd: '2026-11-20', status: 'completed',
                completedOn: '2026-11-20' }
        } },
        { binding: 'materialConsumption', dataset: n('production-run', 'sample-consumption'),
            model: n('production-run', 'material-consumption'), records: {
            mc1: { run: 'mo3102', item: 'oakBoards', itemName: 'Oak board 30 mm', quantity: 44, lot: 'OK-2611',
                at: '2026-12-02T10:00:00Z' },
            mc2: { run: 'mo3102', item: 'seatCord', itemName: 'Woven seat cord', quantity: 22, lot: 'SC-0904',
                at: '2026-12-03T14:00:00Z' },
            mc3: { run: 'mo3101', item: 'oakBoards', itemName: 'Oak board 30 mm', quantity: 100, lot: 'OK-2608',
                at: '2026-11-24T08:30:00Z' }
        } },
        { binding: 'productionOutput', dataset: n('production-run', 'sample-output'),
            model: n('production-run', 'production-output'), records: {
            po1: { run: 'mo3101', item: 'chairs', itemName: 'Oak chair', quantity: 46, lot: 'CH-2647',
                at: '2026-11-27T16:00:00Z' },
            po2: { run: 'mo3102', item: 'chairs', itemName: 'Oak chair', quantity: 22, lot: 'CH-2649',
                at: '2026-12-03T16:00:00Z' },
            po3: { run: 'mo3099', item: 'tables', itemName: 'Dining table', quantity: 8, lot: 'TB-2646',
                at: '2026-11-20T15:30:00Z' }
        } }
    ],
    logic: [{ name: n('production-run', 'logic'), needs: { productionRuns: { model: run },
        productionOutput: { model: n('production-run', 'production-output') } }, units: rules({
        runFlow: statusFlow('productionRuns', transitions(['planned', 'released', 'running', 'completed', 'closed'],
            { planned: ['cancelled'], released: ['cancelled', 'planned'] })),
        numberUnique: unique('productionRuns', 'number', 'productionRuns: the number is taken'),
        completedOn: stampOn('productionRuns', 'completed', 'completedOn'),
        scrapWithinProduced: notAbove('productionRuns', 'scrapQuantity', 'producedQuantity',
            'productionRuns: more scrap than units produced'),
        ...sumInto('productionRuns', 'producedQuantity', 'productionOutput', 'quantity', 'run'),
        ...datesOrdered('productionRuns', 'plannedStart', 'plannedEnd')
    }) }],
    patterns: [
        { name: n('production-run', 'run-list'), summary: 'Every production run with its product, quantities and status',
            purposes: ['list of production orders', 'runs this week', 'planned against produced'],
            ...tableScreen({ phone: 2, id: 'productionRuns', title: 'Production runs', records: '$.data.productionRuns',
                add: 'New run', cols: { number: 'Run', status: coded('Status', 'status', RUN_STATUS), productName: 'Product',
                    plannedQuantity: ['Planned', 'plannedQuantity', { align: 'end' }],
                    producedQuantity: ['Produced', 'producedQuantity', { align: 'end' }], plannedEnd: 'Due' } }) },
        { name: n('production-run', 'run-detail'), summary: 'One run: its progress and details beside material used and output',
            purposes: ['production order detail', 'material used by a run', 'output booked by a run'],
            tree: { component: 'panel', '<-_title': '$.data.productionRuns.mo3102.number', layout: grid(3), children: {
                about: section('Run', {
                    progress: { component: 'meter', _label: 'Produced', '<-value': '$.data.productionRuns.mo3102.producedQuantity',
                        '<-max': '$.data.productionRuns.mo3102.plannedQuantity', format: 'number' },
                    terms: terms('$.data.productionRuns.mo3102', { productName: 'Product', workCenterName: 'Work center',
                        status: codedTerm('Status', RUN_STATUS), plannedStart: 'Starts', plannedEnd: 'Ends',
                        scrapQuantity: 'Scrap' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'material', children: {
                    material: miniTable('$.data.materialConsumption', { itemName: 'Item', lot: 'Lot',
                        quantity: ['Qty', { align: 'end' }], at: ['At', { hideBelow: 'sm' }] },
                        { where: { run: 'mo3102' }, placement: { _tab: 'Material' } }),
                    output: miniTable('$.data.productionOutput', { itemName: 'Item', lot: 'Lot',
                        quantity: ['Qty', { align: 'end' }], at: ['At', { hideBelow: 'sm' }] },
                        { where: { run: 'mo3102' }, placement: { _tab: 'Output' } })
                } }
            } },
            params: { run: path('$.data.productionRuns.mo3102', ['children.about.children.terms.<-record'], 'The run shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: inspections, labor' } } },
        { name: n('production-run', 'run-board'), summary: 'Production runs in a column per status, from planned to completed',
            purposes: ['production board', 'runs by status', 'release runs to the floor'],
            tree: { component: 'panel', _title: 'Production', children: {
                board: board('$.data.productionRuns', 'status', { planned: 'Planned', released: 'Released',
                    running: 'Running', completed: 'Completed' }, { '<-_title': '$row.number', '<-_subtitle': '$row.productName' },
                { labelField: 'number' }) } },
            params: { title: str('Production', ['_title'], 'The heading'),
                runs: path('$.data.productionRuns', ['children.board.<-records'], 'The runs') },
            slots: {} },
        { name: n('production-run', 'run-schedule'), summary: 'Production runs on a timeline by work center',
            purposes: ['production schedule', 'runs on a Gantt chart', 'which line makes what when'],
            tree: { component: 'panel', _title: 'Schedule', children: {
                timeline: { component: 'calendar', view: 'timeline', scale: 'day', date: '2026-11-23',
                    startField: 'plannedStart', endField: 'plannedEnd', titleField: 'number', resourceField: 'workCenterName',
                    _resource: 'Work center', '<-records': '$.data.productionRuns' } } },
            params: { title: str('Schedule', ['_title'], 'The heading'),
                runs: path('$.data.productionRuns', ['children.timeline.<-records'], 'The runs on the timeline') },
            slots: {} }
    ]
});

// ---- qualityInspection
const RESULT = { pass: 'Pass', fail: 'Fail', conditional: 'Conditional' };
const SEVERITY = { minor: 'Minor', major: 'Major', critical: 'Critical' };
const NCR_STATUS = { open: 'Open', contained: 'Contained', corrective: 'Corrective action', closed: 'Closed' };
const qualityInspection_ = bundle('qualityInspection', {
    title: 'Quality inspections',
    sources: ['ISA-95 quality operations (ideas)', 'ISO 9001 nonconformity and corrective action (ideas)'],
    references: [
        { name: n('quality-inspection', 'inspection-outcome'), summary: 'What an inspection found', values: values(RESULT) },
        { name: n('quality-inspection', 'nonconformance-severity'), summary: 'How bad a nonconformance is',
            values: values(SEVERITY) },
        { name: n('quality-inspection', 'nonconformance-status'), summary: 'Where a nonconformance is in its handling',
            values: values(NCR_STATUS) }
    ],
    models: [
        { name: plan, summary: 'What to measure on a product, how, and the limits it must stay within',
            purposes: ['inspection plan', 'tolerances of a part', 'what to check on a product'],
            fields: { name: F.str('Name', { required: true }), product: F.ref(product, 'Product'),
                characteristic: F.str('Characteristic', { required: true }), method: F.str('Method'),
                nominal: F.num('Nominal'), lowerLimit: F.num('Lower limit'), upperLimit: F.num('Upper limit'),
                unit: F.str('Unit'), sampleSize: F.int('Sample size', { default: 1 }) } },
        { name: result, summary: 'A measurement taken under an inspection plan and whether it passed',
            purposes: ['inspection results', 'measurements of a run', 'parts out of tolerance', 'control chart'],
            fields: { plan: F.ref(plan, 'Plan', { required: true }), run: F.ref(run, 'Run'), runNumber: F.str('Run'),
                inspectedAt: F.dt('Inspected', { required: true }), measured: F.num('Measured', { required: true }),
                lowerLimit: F.num('Lower limit'), upperLimit: F.num('Upper limit'),
                outcome: F.code(n('quality-inspection', 'inspection-outcome'), 'Outcome'), inspector: F.str('Inspector'),
                note: F.str('Note') } },
        { name: n('quality-inspection', 'nonconformance'), summary: 'A defect found: how bad, what was done and when it closed',
            purposes: ['nonconformance reports', 'defects and corrective actions', 'open quality issues', 'NCR'],
            fields: { number: F.str('Number', { required: true }), result: F.ref(result, 'Result'), run: F.ref(run, 'Run'),
                title: F.str('Title', { required: true }),
                severity: F.code(n('quality-inspection', 'nonconformance-severity'), 'Severity', { default: 'minor' }),
                status: F.code(n('quality-inspection', 'nonconformance-status'), 'Status', { default: 'open' }),
                quantity: F.int('Units affected', { default: 0 }), disposition: F.str('Disposition'),
                raisedOn: F.date('Raised', { required: true }), closedOn: F.date('Closed'), owner: F.str('Owner') } }
    ],
    data: [
        { binding: 'inspectionPlans', dataset: n('quality-inspection', 'sample-plans'), model: plan, records: {
            legLength: { name: 'Chair leg length', product: 'oakChair', characteristic: 'Leg length', method: 'Caliper',
                nominal: 450, lowerLimit: 449, upperLimit: 451, unit: 'mm', sampleSize: 5 },
            seatMoisture: { name: 'Board moisture', characteristic: 'Moisture content', method: 'Pin meter',
                nominal: 8, lowerLimit: 6, upperLimit: 10, unit: '%', sampleSize: 3 }
        } },
        { binding: 'inspectionResults', dataset: n('quality-inspection', 'sample-results'), model: result, records: {
            ir1: { plan: 'legLength', run: 'mo3102', runNumber: 'MO-3102', inspectedAt: '2026-12-02T09:00:00Z',
                measured: 450.2, lowerLimit: 449, upperLimit: 451, outcome: 'pass', inspector: 'Ana Ruiz' },
            ir2: { plan: 'legLength', run: 'mo3102', runNumber: 'MO-3102', inspectedAt: '2026-12-02T13:00:00Z',
                measured: 450.6, lowerLimit: 449, upperLimit: 451, outcome: 'pass', inspector: 'Ana Ruiz' },
            ir3: { plan: 'legLength', run: 'mo3102', runNumber: 'MO-3102', inspectedAt: '2026-12-03T09:00:00Z',
                measured: 451.4, lowerLimit: 449, upperLimit: 451, outcome: 'fail', inspector: 'Ben Okafor',
                note: 'Router bit worn.' },
            ir4: { plan: 'legLength', run: 'mo3102', runNumber: 'MO-3102', inspectedAt: '2026-12-03T13:00:00Z',
                measured: 449.9, lowerLimit: 449, upperLimit: 451, outcome: 'pass', inspector: 'Ben Okafor' },
            ir5: { plan: 'seatMoisture', run: 'mo3102', runNumber: 'MO-3102', inspectedAt: '2026-12-01T08:00:00Z',
                measured: 8.4, lowerLimit: 6, upperLimit: 10, outcome: 'pass', inspector: 'Ana Ruiz' }
        } },
        { binding: 'nonconformances', dataset: n('quality-inspection', 'sample-nonconformances'),
            model: n('quality-inspection', 'nonconformance'), records: {
            ncr88: { number: 'NCR-088', result: 'ir3', run: 'mo3102', title: 'Legs 0.4 mm over length', severity: 'major',
                status: 'corrective', quantity: 6, disposition: 'Rework: sand to length', raisedOn: '2026-12-03',
                owner: 'Ben Okafor' },
            ncr87: { number: 'NCR-087', run: 'mo3101', title: 'Finish runs on two seats', severity: 'minor',
                status: 'closed', quantity: 2, disposition: 'Scrap', raisedOn: '2026-11-26', closedOn: '2026-11-28',
                owner: 'Ana Ruiz' },
            ncr89: { number: 'NCR-089', title: 'Hinge supplier lot cracked', severity: 'critical', status: 'open',
                quantity: 40, raisedOn: '2026-12-04', owner: 'Chen Li' }
        } }
    ],
    logic: [{ name: n('quality-inspection', 'logic'), needs: { inspectionResults: { model: result },
        nonconformances: { model: n('quality-inspection', 'nonconformance') } }, units: rules({
        ncrFlow: statusFlow('nonconformances', transitions(['open', 'contained', 'corrective', 'closed'],
            { open: ['closed'], contained: ['closed'] })),
        numberUnique: unique('nonconformances', 'number', 'nonconformances: the number is taken'),
        closedOn: stampOn('nonconformances', 'closed', 'closedOn'),
        outcomeFromMeasure: { when: { path: '$.data.inspectionResults.{id}.measured',
            if: '$.data.inspectionResults.{id}.lowerLimit !== undefined && $.data.inspectionResults.{id}.upperLimit !== undefined' },
            do: [{ command: 'set', target: '$.data.inspectionResults.{id}.outcome', value:
                "{{ $trigger >= $.data.inspectionResults.{id}.lowerLimit && $trigger <= $.data.inspectionResults.{id}.upperLimit ? 'pass' : 'fail' }}" }] },
        ...datesOrdered('nonconformances', 'raisedOn', 'closedOn')
    }) }],
    patterns: [
        { name: n('quality-inspection', 'result-list'), summary: 'Every inspection result with its run, measure and outcome',
            purposes: ['list of inspection results', 'failed inspections', 'measurements by run'],
            ...tableScreen({ phone: 2, id: 'inspectionResults', title: 'Inspection results',
                records: '$.data.inspectionResults', add: 'Record result', cols: { runNumber: 'Run',
                    outcome: coded('Outcome', 'outcome', RESULT), measured: ['Measured', 'measured', { align: 'end' }],
                    inspectedAt: 'Inspected', inspector: 'Inspector', note: 'Note' } }) },
        { name: n('quality-inspection', 'control-chart'), summary: 'Measurements over time against their limits, with the pass rate',
            purposes: ['control chart', 'measurements against tolerance', 'process drift'],
            tree: { component: 'panel', _title: 'Leg length', children: {
                totals: stats({ samples: stat('Samples', 4), passRate: stat('Pass rate', 75, { format: 'percent' }),
                    open: stat('Open NCRs', 2) }),
                chart: chart('line', '$.data.inspectionResults', 'inspectedAt', { measured: 'Measured',
                    lowerLimit: 'Lower limit', upperLimit: 'Upper limit' }, { _title: 'Leg length (mm)' })
            } },
            params: { title: str('Leg length', ['_title'], 'The heading'),
                results: path('$.data.inspectionResults', ['children.chart.<-records'], 'The results charted') },
            slots: {} },
        { name: n('quality-inspection', 'nonconformance-board'), summary: 'Nonconformances in a column per status',
            purposes: ['NCR board', 'open defects by status', 'corrective actions in progress'],
            tree: { component: 'panel', _title: 'Nonconformances', children: {
                board: board('$.data.nonconformances', 'status', NCR_STATUS, { '<-_title': '$row.number',
                    '<-_subtitle': '$row.title' }, { labelField: 'number' }) } },
            params: { title: str('Nonconformances', ['_title'], 'The heading'),
                nonconformances: path('$.data.nonconformances', ['children.board.<-records'], 'The nonconformances') },
            slots: {} },
        { name: n('quality-inspection', 'nonconformance-detail'), summary: 'One nonconformance: what, how bad and what was done',
            purposes: ['nonconformance report', 'disposition of a defect', 'close an NCR'],
            tree: { component: 'panel', '<-_title': '$.data.nonconformances.ncr88.number', layout: grid(3), children: {
                about: section('Report', { terms: terms('$.data.nonconformances.ncr88', { title: 'Title',
                    severity: codedTerm('Severity', SEVERITY), status: codedTerm('Status', NCR_STATUS),
                    quantity: 'Units affected', raisedOn: 'Raised', owner: 'Owner' }) }),
                action: section('Disposition', { form: { component: 'form', children: {
                    disposition: { component: 'textareaField', _label: 'Disposition', rows: 3,
                        '<-value': '$.data.nonconformances.ncr88.disposition' },
                    status: { component: 'selectField', _label: 'Status', options: options(NCR_STATUS),
                        '<-value': '$.data.nonconformances.ncr88.status' }
                } } }, { placement: { span: 2 } })
            } },
            params: { nonconformance: path('$.data.nonconformances.ncr88', ['children.about.children.terms.<-record'],
                'The nonconformance shown') },
            slots: {} },
        { name: n('quality-inspection', 'plan-cards'), summary: 'Inspection plans as cards with their limits and method',
            purposes: ['inspection plans', 'tolerances to check', 'sampling per characteristic'],
            tree: { component: 'panel', _title: 'Inspection plans', children: {
                cards: cardGrid('$.data.inspectionPlans', { component: 'card', '<-_title': '$row.name',
                    '<-_subtitle': '$row.method', children: { terms: terms('$row', { nominal: 'Nominal',
                        lowerLimit: 'Lower', upperLimit: 'Upper', unit: 'Unit', sampleSize: 'Sample size' }) } })
            } },
            params: { title: str('Inspection plans', ['_title'], 'The heading'),
                plans: path('$.data.inspectionPlans', ['children.cards.<-records'], 'The plans') },
            slots: {} }
    ]
});

export const bundles = [workCenter_, routing_, productionRun_, qualityInspection_];
