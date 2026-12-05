// The `science.physics` vertical (statenet-library.md, "Science verticals"): data-taking runs and run periods, the
// detector with its subsystems and calibration constants, beam conditions and the beam log, and data-quality flags with
// the good-run lists made from them. Builds on the science scope's instruments; a detector reads as an instrument.
import { vertical, s, F, values, rules, grid, section, terms, tableScreen, statusFlow, transitions, datesOrdered, str,
    path, unique, stampOn, notAbove, percent, stat, stats, cardGrid, coded, codedTerm, chart, board, miniTable,
    timeline, sumInto } from './shared.mjs';

const { n, bundle } = vertical('physics');
const run = n('run', 'run');
const runPeriod = n('run', 'run-period');
const detector = n('detector', 'detector');
const goodRunList = n('data-quality', 'good-run-list');

// ---- run
const RUN_STATUS = { configuring: 'Configuring', running: 'Running', ended: 'Ended', aborted: 'Aborted' };
const RUN_TYPE = { physics: 'Physics', cosmics: 'Cosmics', calibration: 'Calibration', test: 'Test' };
const run_ = bundle('run', {
    title: 'Runs',
    sources: ['NeXus (ideas)', 'CERN run registry practice (ideas)'],
    references: [
        { name: n('run', 'run-status'), summary: 'Where a data-taking run is', values: values(RUN_STATUS) },
        { name: n('run', 'run-type'), summary: 'What a run takes data for', values: values(RUN_TYPE) }
    ],
    models: [
        { name: run, summary: 'A data-taking run: its start and end, trigger configuration, events recorded and status',
            purposes: ['run registry', 'data-taking runs of a detector', 'events recorded per run', 'which runs are going'],
            fields: { number: F.str('Run number', { required: true, validators: { pattern: '^[0-9]+$' } }),
                period: F.ref(runPeriod, 'Period'), runType: F.code(n('run', 'run-type'), 'Type', { default: 'physics' }),
                start: F.dt('Start', { required: true }), end: F.dt('End'),
                triggerConfig: F.str('Trigger configuration'), triggerRateHz: F.num('Trigger rate (Hz)'),
                eventsRecorded: F.int('Events recorded', { default: 0, validators: { range: { min: 0 } } }),
                status: F.code(n('run', 'run-status'), 'Status', { default: 'configuring' }),
                shifter: F.str('Shift leader'), investigation: F.ref(s('investigation', 'investigation'), 'Experiment'),
                comment: F.str('Comment') } },
        { name: runPeriod, summary: 'A period of data taking that groups runs under one set of conditions',
            purposes: ['run periods of a year', 'group runs by period', 'data-taking campaigns'],
            fields: { name: F.str('Name', { required: true }), startsOn: F.date('Starts', { required: true }),
                endsOn: F.date('Ends'), conditions: F.str('Conditions'),
                runs: F.int('Runs', { default: 0, validators: { range: { min: 0 } } }),
                eventsRecorded: F.int('Events recorded', { default: 0,
                    description: 'The sum of the events its runs recorded, kept by the logic' }) } }
    ],
    data: [
        { binding: 'runs', dataset: n('run', 'sample-runs'), model: run, records: {
            run412301: { number: '412301', period: 'p26d', runType: 'physics', start: '2026-11-28T06:02:00Z',
                end: '2026-11-28T17:45:00Z', triggerConfig: 'Physics_pp_v14', triggerRateHz: 1020,
                eventsRecorded: 42980000, status: 'ended', shifter: 'Lena Fischer' },
            run412302: { number: '412302', period: 'p26d', runType: 'physics', start: '2026-11-28T18:30:00Z',
                end: '2026-11-28T19:10:00Z', triggerConfig: 'Physics_pp_v14', triggerRateHz: 990,
                eventsRecorded: 2350000, status: 'aborted', shifter: 'Lena Fischer', comment: 'Tracker power trip' },
            run412305: { number: '412305', period: 'p26d', runType: 'physics', start: '2026-11-29T05:15:00Z',
                end: '2026-11-29T21:40:00Z', triggerConfig: 'Physics_pp_v15', triggerRateHz: 1045,
                eventsRecorded: 61200000, status: 'ended', shifter: 'Omar Haddad' },
            run412310: { number: '412310', period: 'p26d', runType: 'cosmics', start: '2026-12-01T09:00:00Z',
                end: '2026-12-01T13:00:00Z', triggerConfig: 'Cosmics_v3', triggerRateHz: 300,
                eventsRecorded: 4300000, status: 'ended', shifter: 'Omar Haddad' },
            run412318: { number: '412318', period: 'p26d', runType: 'physics', start: '2026-12-03T07:20:00Z',
                triggerConfig: 'Physics_pp_v15', triggerRateHz: 1050, eventsRecorded: 18700000, status: 'running',
                shifter: 'Priya Nair' }
        } },
        { binding: 'runPeriods', dataset: n('run', 'sample-run-periods'), model: runPeriod, records: {
            p26c: { name: '2026 C', startsOn: '2026-09-01', endsOn: '2026-10-31', conditions: 'pp at 6.8 TeV', runs: 214 },
            p26d: { name: '2026 D', startsOn: '2026-11-01', conditions: 'pp at 6.8 TeV, new trigger menu', runs: 5,
                eventsRecorded: 129530000 }
        } }
    ],
    logic: [{ name: n('run', 'logic'), needs: { runs: { model: run }, runPeriods: { model: runPeriod } }, units: rules({
        runFlow: statusFlow('runs', transitions(['configuring', 'running', 'ended'],
            { configuring: ['aborted'], running: ['aborted'] })),
        numberUnique: unique('runs', 'number', 'runs: the run number is taken'),
        ...sumInto('runPeriods', 'eventsRecorded', 'runs', 'eventsRecorded', 'period'),
        ...datesOrdered('runs', 'start', 'end'),
        ...datesOrdered('runPeriods', 'startsOn', 'endsOn')
    }) }],
    patterns: [
        { name: n('run', 'run-list'), summary: 'Every run with its type, trigger configuration, events and status',
            purposes: ['run list', 'runs of a period', 'events recorded per run'],
            ...tableScreen({ phone: 2, id: 'runList', title: 'Runs', records: '$.data.runs', add: 'Start run',
                cols: { number: 'Run', status: coded('Status', 'status', RUN_STATUS),
                    runType: coded('Type', 'runType', RUN_TYPE), triggerConfig: 'Trigger',
                    eventsRecorded: ['Events', 'eventsRecorded', { align: 'end', format: 'number' }], start: 'Start' } }) },
        { name: n('run', 'run-board'), summary: 'Runs in a column per status, from configuring to ended',
            purposes: ['run board by status', 'which runs are going now', 'aborted runs'],
            tree: { component: 'panel', _title: 'Run control', children: {
                board: board('$.data.runs', 'status', RUN_STATUS,
                    { '<-_title': '$row.number', '<-_subtitle': '$row.triggerConfig' }, { labelField: 'number' }) } },
            params: { title: str('Run control', ['_title'], 'The heading'),
                runs: path('$.data.runs', ['children.board.<-records'], 'The runs') },
            slots: {} },
        { name: n('run', 'run-detail'), summary: 'A run: its times, trigger and events beside its beam conditions',
            purposes: ['run detail with beam conditions', 'what happened in a run', 'luminosity of a run'],
            tree: { component: 'panel', _title: 'Run 412305', layout: grid(3), children: {
                about: section('Run', { terms: terms('$.data.runs.run412305', { number: 'Run number',
                    status: codedTerm('Status', RUN_STATUS), runType: codedTerm('Type', RUN_TYPE), start: 'Start',
                    end: 'End', triggerConfig: 'Trigger', eventsRecorded: ['Events', { format: 'number' }],
                    shifter: 'Shift leader' }) }),
                beam: section('Beam conditions', {
                    terms: terms('$.data.beamConditions.bc412305', { particle: 'Particle',
                        energyGeV: ['Energy (GeV)', { format: 'number' }], bunches: ['Bunches', { format: 'number' }],
                        peakLuminosity: ['Peak luminosity (10³⁴ cm⁻²s⁻¹)', { format: 'number' }],
                        integratedLuminosity: ['Delivered (pb⁻¹)', { format: 'number' }] }),
                    flags: miniTable('$.data.dqFlags', { subsystemName: 'Subsystem', flag: 'Flag',
                        comment: ['Comment', { hideBelow: 'sm' }] }, { where: { run: 'run412305' } }) },
                { placement: { span: 2 } })
            } },
            params: { title: str('Run 412305', ['_title'], 'The heading'),
                run: path('$.data.runs.run412305', ['children.about.children.terms.<-record'], 'The run shown'),
                beam: path('$.data.beamConditions.bc412305', ['children.beam.children.terms.<-record'],
                    'The beam condition of the run') },
            slots: { beam: { path: 'children.beam.children', description: 'More about the run: the beam log' } } }
    ]
});

// ---- detector
const DETECTOR_KIND = { tracker: 'Tracker', calorimeter: 'Calorimeter', muon: 'Muon system', trigger: 'Trigger',
    timing: 'Timing', luminometer: 'Luminometer' };
const DETECTOR_STATUS = { operational: 'Operational', degraded: 'Degraded', off: 'Off', commissioning: 'Commissioning' };
const detector_ = bundle('detector', {
    title: 'Detectors',
    sources: ['NeXus NXdetector (ideas)', 'Conditions database practice (ideas)'],
    references: [
        { name: n('detector', 'detector-kind'), summary: 'Kinds of detector subsystem', values: values(DETECTOR_KIND) },
        { name: n('detector', 'detector-status'), summary: 'Whether a detector or subsystem takes good data',
            values: values(DETECTOR_STATUS) }
    ],
    models: [
        { name: detector, summary: 'A detector or one of its subsystems: its kind, channels, dead channels and status',
            purposes: ['detector subsystems', 'dead channels of a detector', 'detector status', 'channels per subsystem'],
            fields: { name: F.str('Name', { required: true }), kind: F.code(n('detector', 'detector-kind'), 'Kind'),
                parent: F.ref(detector, 'Part of'), make: F.str('Built by'), serial: F.str('Serial number'),
                location: F.str('Location'), channels: F.int('Channels', { validators: { range: { min: 0 } } }),
                deadChannels: F.int('Dead channels', { default: 0, validators: { range: { min: 0 } } }),
                liveFraction: percent('Live (%)'),
                status: F.code(n('detector', 'detector-status'), 'Status', { default: 'commissioning' }),
                instrument: F.ref(s('instrument', 'instrument'), 'Instrument') } },
        { name: n('detector', 'calibration'), summary: 'A calibration constant of a detector valid for a range of runs',
            purposes: ['calibration constants by run range', 'conditions of a subsystem', 'which calibration applies'],
            fields: { detector: F.ref(detector, 'Detector', { required: true }), constant: F.str('Constant', { required: true }),
                value: F.num('Value', { required: true }), uncertainty: F.num('Uncertainty'), unit: F.str('Unit'),
                firstRun: F.int('First run', { required: true }), lastRun: F.int('Last run'), tag: F.str('Tag'),
                madeOn: F.date('Made on') } }
    ],
    lenses: [{ name: n('detector', 'detector-to-instrument'),
        summary: 'A detector subsystem as an instrument of the registry: its name, serial and place, its status mapped',
        from: detector, to: s('instrument', 'instrument'),
        operations: { asRoom: { op: 'rename', field: 'location', to: 'room' },
            status: { op: 'compute', field: 'status', expression: "$.status === 'operational' ? 'inUse' : "
                + "$.status === 'off' ? 'retired' : $.status === 'degraded' ? 'maintenance' : 'available'" },
            range: { op: 'compute', field: 'range', expression: "$.channels ? $.channels + ' channels' : ''" },
            asSensor: { op: 'add', field: 'subtype', default: 'sensor' },
            dropKind: { op: 'remove', field: 'kind' }, dropParent: { op: 'remove', field: 'parent' },
            dropChannels: { op: 'remove', field: 'channels' }, dropDead: { op: 'remove', field: 'deadChannels' },
            dropLive: { op: 'remove', field: 'liveFraction' }, dropInstrument: { op: 'remove', field: 'instrument' } } }],
    data: [
        { binding: 'detectors', dataset: n('detector', 'sample-detectors'), model: detector, records: {
            pixel: { name: 'Pixel tracker', kind: 'tracker', location: 'Cavern, inner barrel', channels: 92000000,
                deadChannels: 1840000, liveFraction: 98, status: 'operational', serial: 'PIX-3' },
            ecal: { name: 'Electromagnetic calorimeter', kind: 'calorimeter', location: 'Cavern, barrel',
                channels: 75848, deadChannels: 380, liveFraction: 99.5, status: 'operational', serial: 'ECAL-B' },
            hcal: { name: 'Hadron calorimeter', kind: 'calorimeter', location: 'Cavern, barrel', channels: 9072,
                deadChannels: 410, liveFraction: 95.5, status: 'degraded', serial: 'HCAL-B' },
            muon: { name: 'Muon chambers', kind: 'muon', location: 'Cavern, outer return yoke', channels: 172000,
                deadChannels: 1720, liveFraction: 99, status: 'operational' },
            lumi: { name: 'Luminosity telescope', kind: 'luminometer', location: 'Forward region', channels: 48,
                deadChannels: 0, liveFraction: 100, status: 'commissioning' }
        } },
        { binding: 'calibrations', dataset: n('detector', 'sample-calibrations'), model: n('detector', 'calibration'),
            records: {
            cal1: { detector: 'ecal', constant: 'Energy scale', value: 1.0021, uncertainty: 0.0004, firstRun: 411900,
                lastRun: 412304, tag: 'ECAL_2026D_v1', madeOn: '2026-11-20' },
            cal2: { detector: 'ecal', constant: 'Energy scale', value: 1.0018, uncertainty: 0.0003, firstRun: 412305,
                tag: 'ECAL_2026D_v2', madeOn: '2026-11-30' },
            cal3: { detector: 'pixel', constant: 'Lorentz angle', value: 0.104, uncertainty: 0.002, unit: 'rad',
                firstRun: 411900, tag: 'PIX_2026D_v1', madeOn: '2026-11-18' },
            cal4: { detector: 'hcal', constant: 'Gain', value: 0.97, uncertainty: 0.01, firstRun: 412302,
                tag: 'HCAL_2026D_v3', madeOn: '2026-11-29' }
        } }
    ],
    logic: [{ name: n('detector', 'logic'), needs: { detectors: { model: detector },
        calibrations: { model: n('detector', 'calibration') } }, units: rules({
        detectorFlow: statusFlow('detectors', transitions(['commissioning', 'operational', 'degraded', 'operational'],
            { operational: ['off'], degraded: ['off'], off: ['commissioning'] })),
        deadNotAboveChannels: notAbove('detectors', 'deadChannels', 'channels',
            'detectors: more dead channels than there are channels'),
        firstRunNotAboveLast: notAbove('calibrations', 'firstRun', 'lastRun',
            'calibrations: the first run comes after the last run')
    }) }],
    patterns: [
        { name: n('detector', 'detector-status-grid'), summary: 'Every subsystem as a card with its status and live channels',
            purposes: ['detector status grid', 'which subsystems are degraded', 'live channels per subsystem'],
            tree: { component: 'panel', _title: 'Detector status', children: {
                totals: stats({ live: stat('Live channels', 98.4, { format: 'percent' }), subsystems: stat('Subsystems', 5),
                    degraded: stat('Degraded', 1) }),
                cards: cardGrid('$.data.detectors', { component: 'card', '<-_title': '$row.name', children: {
                    terms: terms('$row', { status: codedTerm('Status', DETECTOR_STATUS),
                        kind: codedTerm('Kind', DETECTOR_KIND) }),
                    live: { component: 'meter', _label: 'Live', '<-value': '$row.liveFraction', max: 100,
                        format: 'percent' } } })
            } },
            params: { title: str('Detector status', ['_title'], 'The heading'),
                detectors: path('$.data.detectors', ['children.cards.<-records'], 'The detectors') },
            slots: {} },
        { name: n('detector', 'detector-list'), summary: 'Every subsystem with its kind, channels, dead channels and status',
            purposes: ['detector subsystem list', 'channel counts', 'detector inventory'],
            ...tableScreen({ phone: 2, id: 'detectorList', title: 'Subsystems', records: '$.data.detectors',
                add: 'Add subsystem', cols: { name: 'Subsystem', status: coded('Status', 'status', DETECTOR_STATUS),
                    kind: coded('Kind', 'kind', DETECTOR_KIND), channels: ['Channels', 'channels', { align: 'end' }],
                    deadChannels: ['Dead', 'deadChannels', { align: 'end' }], location: 'Location' } }) },
        { name: n('detector', 'calibration-table'), summary: 'Calibration constants by detector with the runs they cover',
            purposes: ['calibration constants', 'run ranges of a calibration', 'conditions tags'],
            ...tableScreen({ phone: 2, id: 'calibrationTable', title: 'Calibrations', records: '$.data.calibrations',
                add: 'Add constant', cols: { constant: 'Constant', value: ['Value', 'value', { align: 'end' }],
                    firstRun: 'First run', lastRun: 'Last run', tag: 'Tag', madeOn: 'Made on' },
                extra: { groupBy: 'detector' } }) }
    ]
});

// ---- beam
const PARTICLE = { proton: 'Proton', electron: 'Electron', positron: 'Positron', lead: 'Lead ion', muon: 'Muon' };
const LOG_KIND = { injection: 'Injection', stableBeams: 'Stable beams', dump: 'Beam dump', fault: 'Fault', note: 'Note' };
const beam_ = bundle('beam', {
    title: 'Beam',
    sources: ['Accelerator logbook practice (ideas)', 'Particle Data Group naming (ideas)'],
    references: [
        { name: n('beam', 'particle'), summary: 'Particles a beam carries', values: values(PARTICLE) },
        { name: n('beam', 'log-kind'), summary: 'Kinds of beam log entry', values: values(LOG_KIND) }
    ],
    models: [
        { name: n('beam', 'beam-condition'), summary: 'The beam during a run: particle, energy, intensity and luminosity',
            purposes: ['beam conditions per run', 'luminosity delivered', 'beam energy and intensity'],
            fields: { run: F.ref(run, 'Run', { required: true }), runNumber: F.str('Run number'),
                particle: F.code(n('beam', 'particle'), 'Particle', { default: 'proton' }),
                energyGeV: F.num('Energy per beam (GeV)', { validators: { range: { min: 0 } } }),
                intensity: F.num('Intensity (10¹¹ per bunch)', { validators: { range: { min: 0 } } }),
                bunches: F.int('Bunches', { validators: { range: { min: 0 } } }),
                peakLuminosity: F.num('Peak luminosity (10³⁴ cm⁻²s⁻¹)', { validators: { range: { min: 0 } } }),
                integratedLuminosity: F.num('Delivered (pb⁻¹)', { validators: { range: { min: 0 } } }),
                recordedLuminosity: F.num('Recorded (pb⁻¹)', { validators: { range: { min: 0 } } }) } },
        { name: n('beam', 'log-entry'), summary: 'An entry of the beam log: injection, stable beams, a dump or a note',
            purposes: ['beam log', 'when were stable beams declared', 'beam dumps and faults'],
            fields: { at: F.dt('At', { required: true }), kind: F.code(n('beam', 'log-kind'), 'Kind', { default: 'note' }),
                text: F.str('Entry', { required: true }), run: F.ref(run, 'Run'), by: F.str('By') } },
        { name: n('beam', 'run-conditions'),
            summary: 'A run joined with its beam condition and period: times, events, energy and luminosity of the run',
            purposes: ['runs with their beam conditions', 'luminosity and events per run', 'run summary for analysis'],
            composes: { beam: { model: n('beam', 'beam-condition'), dataset: n('beam', 'sample-beam-conditions') },
                run: { model: run, dataset: n('run', 'sample-runs'), join: 'beam.run' },
                period: { model: runPeriod, dataset: n('run', 'sample-run-periods'), join: 'run.period' } },
            fields: { runNumber: { ...F.str('Run'), from: 'run.number' }, periodName: { ...F.str('Period'), from: 'period.name' },
                runType: { ...F.code(n('run', 'run-type'), 'Type'), from: 'run.runType' },
                status: { ...F.code(n('run', 'run-status'), 'Status'), from: 'run.status' },
                start: { ...F.dt('Start'), from: 'run.start' }, end: { ...F.dt('End'), from: 'run.end' },
                eventsRecorded: { ...F.int('Events'), from: 'run.eventsRecorded' },
                particle: { ...F.code(n('beam', 'particle'), 'Particle'), from: 'beam.particle' },
                energyGeV: { ...F.num('Energy per beam (GeV)'), from: 'beam.energyGeV' },
                peakLuminosity: { ...F.num('Peak luminosity (10³⁴ cm⁻²s⁻¹)'), from: 'beam.peakLuminosity' },
                integratedLuminosity: { ...F.num('Delivered (pb⁻¹)'), from: 'beam.integratedLuminosity' },
                recordedLuminosity: { ...F.num('Recorded (pb⁻¹)'), from: 'beam.recordedLuminosity' } } }
    ],
    data: [
        { binding: 'beamConditions', dataset: n('beam', 'sample-beam-conditions'), model: n('beam', 'beam-condition'),
            records: {
            bc412301: { run: 'run412301', runNumber: '412301', particle: 'proton', energyGeV: 6800, intensity: 1.6,
                bunches: 2448, peakLuminosity: 2.1, integratedLuminosity: 610, recordedLuminosity: 572 },
            bc412302: { run: 'run412302', runNumber: '412302', particle: 'proton', energyGeV: 6800, intensity: 1.6,
                bunches: 2448, peakLuminosity: 1.4, integratedLuminosity: 18, recordedLuminosity: 11 },
            bc412305: { run: 'run412305', runNumber: '412305', particle: 'proton', energyGeV: 6800, intensity: 1.7,
                bunches: 2460, peakLuminosity: 2.2, integratedLuminosity: 880, recordedLuminosity: 845 },
            bc412318: { run: 'run412318', runNumber: '412318', particle: 'proton', energyGeV: 6800, intensity: 1.7,
                bunches: 2460, peakLuminosity: 2.3, integratedLuminosity: 410, recordedLuminosity: 396 }
        } },
        { binding: 'beamLog', dataset: n('beam', 'sample-beam-log'), model: n('beam', 'log-entry'), records: {
            bl1: { at: '2026-11-29T04:40:00Z', kind: 'injection', text: 'Fill 10342 injected, 2460 bunches', by: 'Operator' },
            bl2: { at: '2026-11-29T05:10:00Z', kind: 'stableBeams', text: 'Stable beams declared', run: 'run412305',
                by: 'Operator' },
            bl3: { at: '2026-11-29T21:35:00Z', kind: 'dump', text: 'Programmed dump at end of fill', run: 'run412305',
                by: 'Operator' },
            bl4: { at: '2026-11-28T19:08:00Z', kind: 'fault', text: 'Tracker power supply trip, run stopped',
                run: 'run412302', by: 'Lena Fischer' }
        } }
    ],
    logic: [{ name: n('beam', 'logic'), needs: { beamConditions: { model: n('beam', 'beam-condition') } }, units: rules({
        oneConditionPerRun: unique('beamConditions', 'run', 'beamConditions: the run has a beam condition already'),
        recordedNotAboveDelivered: notAbove('beamConditions', 'recordedLuminosity', 'integratedLuminosity',
            'beamConditions: more luminosity recorded than delivered')
    }) }],
    patterns: [
        { name: n('beam', 'luminosity-chart'), summary: 'Luminosity delivered and recorded per run as a chart, with totals',
            purposes: ['luminosity chart', 'delivered and recorded luminosity', 'data-taking efficiency'],
            tree: { component: 'panel', _title: 'Luminosity', children: {
                totals: stats({ delivered: stat('Delivered (pb⁻¹)', 1918, { format: 'number' }),
                    recorded: stat('Recorded (pb⁻¹)', 1824, { format: 'number' }),
                    efficiency: stat('Efficiency', 95.1, { format: 'percent' }) }),
                chart: chart('bar', '$.data.beamConditions', 'runNumber', { integratedLuminosity: 'Delivered',
                    recordedLuminosity: 'Recorded' }, { _title: 'Luminosity per run (pb⁻¹)' }),
                table: miniTable('$.data.beamConditions', { runNumber: 'Run',
                    peakLuminosity: ['Peak', { align: 'end' }], integratedLuminosity: ['Delivered', { align: 'end' }],
                    recordedLuminosity: ['Recorded', { align: 'end', hideBelow: 'sm' }] })
            } },
            params: { title: str('Luminosity', ['_title'], 'The heading'),
                conditions: path('$.data.beamConditions', ['children.chart.<-records', 'children.table.<-items'],
                    'The beam conditions') },
            slots: {} },
        { name: n('beam', 'beam-log'), summary: 'The beam log as a timeline of a fill beside the list of entries',
            purposes: ['beam log', 'what happened in a fill', 'beam dumps and faults'],
            tree: { component: 'panel', _title: 'Beam log', layout: grid(3), children: {
                fill: timeline('Fill 10342', {
                    inject: { title: 'Injection', time: '2026-11-29T04:40:00Z', text: '2460 bunches' },
                    stable: { title: 'Stable beams', time: '2026-11-29T05:10:00Z', text: 'Run 412305 starts',
                        tone: 'success' },
                    dump: { title: 'Beam dump', time: '2026-11-29T21:35:00Z', text: 'Programmed dump' } }),
                entries: section('Entries', { table: miniTable('$.data.beamLog', { at: 'At',
                    kind: 'Kind', text: ['Entry', { hideBelow: 'sm' }] }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Beam log', ['_title'], 'The heading'),
                entries: path('$.data.beamLog', ['children.entries.children.table.<-items'], 'The log entries') },
            slots: {} },
        { name: n('beam', 'beam-condition-list'), summary: 'The beam conditions of every run: particle, energy, bunches',
            purposes: ['beam conditions table', 'beam energy per run', 'bunches and intensity'],
            ...tableScreen({ phone: 2, id: 'beamConditionList', title: 'Beam conditions', records: '$.data.beamConditions',
                add: false, cols: { runNumber: 'Run', energyGeV: ['Energy (GeV)', 'energyGeV', { align: 'end' }],
                    particle: coded('Particle', 'particle', PARTICLE), bunches: ['Bunches', 'bunches', { align: 'end' }],
                    intensity: ['Intensity', 'intensity', { align: 'end' }] } }) }
    ]
});

// ---- dataQuality
const DQ_FLAG = { good: 'Good', questionable: 'Questionable', bad: 'Bad', notChecked: 'Not checked' };
const GRL_STATUS = { draft: 'Draft', released: 'Released', superseded: 'Superseded' };
const dataQuality_ = bundle('dataQuality', {
    title: 'Data quality',
    sources: ['Good-run-list practice of collider experiments (ideas)'],
    references: [
        { name: n('data-quality', 'flag'), summary: 'Data-quality flags', values: values(DQ_FLAG) },
        { name: n('data-quality', 'list-status'), summary: 'Where a good-run list is', values: values(GRL_STATUS) }
    ],
    models: [
        { name: n('data-quality', 'flag-entry'), summary: 'A data-quality flag of one subsystem in one run, with who set it',
            purposes: ['data-quality flags per run', 'bad runs of a subsystem', 'data certification'],
            fields: { run: F.ref(run, 'Run', { required: true }), runNumber: F.str('Run number'),
                subsystem: F.ref(detector, 'Subsystem', { required: true }), subsystemName: F.str('Subsystem name'),
                flag: F.code(n('data-quality', 'flag'), 'Flag', { default: 'notChecked' }),
                comment: F.str('Comment'), checkedBy: F.str('Checked by'), checkedOn: F.date('Checked on') } },
        { name: goodRunList, summary: 'A good-run list: the runs of a period fit for analysis, released as a version',
            purposes: ['good-run list', 'runs fit for physics analysis', 'release a run list'],
            fields: { name: F.str('Name', { required: true }), version: F.str('Version'), period: F.ref(runPeriod, 'Period'),
                runs: F.arr('Runs', { description: 'Run keys in the list' }),
                luminosity: F.num('Luminosity (pb⁻¹)', { validators: { range: { min: 0 } } }),
                status: F.code(n('data-quality', 'list-status'), 'Status', { default: 'draft' }),
                releasedOn: F.date('Released') } }
    ],
    data: [
        { binding: 'dqFlags', dataset: n('data-quality', 'sample-flags'), model: n('data-quality', 'flag-entry'), records: {
            dq1: { run: 'run412305', runNumber: '412305', subsystem: 'pixel', subsystemName: 'Pixel tracker', flag: 'good',
                checkedBy: 'Omar Haddad', checkedOn: '2026-11-30' },
            dq2: { run: 'run412305', runNumber: '412305', subsystem: 'ecal', subsystemName: 'Electromagnetic calorimeter',
                flag: 'good', checkedBy: 'Omar Haddad', checkedOn: '2026-11-30' },
            dq3: { run: 'run412305', runNumber: '412305', subsystem: 'hcal', subsystemName: 'Hadron calorimeter',
                flag: 'questionable', comment: 'Noisy sector 14 for the first hour', checkedBy: 'Priya Nair',
                checkedOn: '2026-12-01' },
            dq4: { run: 'run412302', runNumber: '412302', subsystem: 'pixel', subsystemName: 'Pixel tracker', flag: 'bad',
                comment: 'Power trip', checkedBy: 'Lena Fischer', checkedOn: '2026-11-29' },
            dq5: { run: 'run412318', runNumber: '412318', subsystem: 'ecal', subsystemName: 'Electromagnetic calorimeter',
                flag: 'notChecked' }
        } },
        { binding: 'goodRunLists', dataset: n('data-quality', 'sample-good-run-lists'), model: goodRunList, records: {
            grl26c: { name: 'GRL 2026 C', version: '3', period: 'p26c', runs: [], luminosity: 41200, status: 'released',
                releasedOn: '2026-11-12' },
            grl26d: { name: 'GRL 2026 D', version: '1', period: 'p26d', runs: ['run412301', 'run412305'],
                luminosity: 1417, status: 'draft' }
        } }
    ],
    logic: [{ name: n('data-quality', 'logic'), needs: { dqFlags: { model: n('data-quality', 'flag-entry') },
        goodRunLists: { model: goodRunList } }, units: rules({
        listFlow: statusFlow('goodRunLists', transitions(['draft', 'released', 'superseded'])),
        releasedOn: stampOn('goodRunLists', 'released', 'releasedOn'),
        checkedOn: { when: { path: '$.data.dqFlags.{id}.flag', if: "$trigger !== 'notChecked'" },
            do: [{ command: 'set', target: '$.data.dqFlags.{id}.checkedOn', value: '{{ today() }}' }] }
    }) }],
    patterns: [
        { name: n('data-quality', 'flag-table'), summary: 'Data-quality flags grouped by run, one row per subsystem',
            purposes: ['data-quality flags by run', 'bad subsystems', 'runs waiting for a check'],
            ...tableScreen({ phone: 2, id: 'dqFlagTable', title: 'Data quality', records: '$.data.dqFlags', add: false,
                cols: { subsystemName: 'Subsystem', flag: coded('Flag', 'flag', DQ_FLAG), runNumber: 'Run',
                    checkedBy: 'Checked by', comment: 'Comment' }, extra: { groupBy: 'runNumber' } }) },
        { name: n('data-quality', 'good-run-list'), summary: 'A good-run list: its period and luminosity beside the flags',
            purposes: ['good-run list detail', 'release a good-run list', 'runs in the list'],
            tree: { component: 'panel', '<-_title': '$.data.goodRunLists.grl26d.name', layout: grid(3), children: {
                about: section('List', {
                    terms: terms('$.data.goodRunLists.grl26d', { version: 'Version',
                        status: codedTerm('Status', GRL_STATUS), luminosity: ['Luminosity (pb⁻¹)', { format: 'number' }],
                        releasedOn: 'Released' }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        release: { component: 'button', icon: 'check', _title: 'Release' } } } }),
                flags: section('Flags', { table: miniTable('$.data.dqFlags', { runNumber: 'Run',
                    subsystemName: 'Subsystem', flag: 'Flag' }) }, { placement: { span: 2 } })
            } },
            params: { list: path('$.data.goodRunLists.grl26d', ['children.about.children.terms.<-record'],
                'The good-run list') },
            slots: {} },
        { name: n('data-quality', 'good-run-lists'), summary: 'Every good-run list with its version, status and luminosity',
            purposes: ['good-run lists', 'released run lists', 'luminosity per run list'],
            ...tableScreen({ phone: 2, id: 'goodRunListTable', title: 'Good-run lists', records: '$.data.goodRunLists',
                add: 'New list', cols: { name: 'List', status: coded('Status', 'status', GRL_STATUS), version: 'Version',
                    luminosity: ['Luminosity', 'luminosity', { align: 'end' }], releasedOn: 'Released' } }) }
    ]
});

export const bundles = [run_, detector_, beam_, dataQuality_];
