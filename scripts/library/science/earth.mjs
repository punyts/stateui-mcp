// The `science.earth` vertical (statenet-library.md, "Science verticals"): monitoring stations and their readings,
// boreholes logged interval by interval, the cores drilled from them cut into stored sections, and the geological units
// those intervals belong to with the contacts between them. Readings become observations; the terms follow GeoSciML and
// the BGS and USGS borehole and core standards as ideas.
import { vertical, s, F, values, PARTY, PLACE, rules, grid, section, terms, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, keep, unique, stampOn, notAbove, percent, stat, stats, cardGrid, coded, codedTerm, chart,
    map, miniTable, options, sumInto } from './shared.mjs';

const { n, bundle } = vertical('earth');
const station = n('station', 'station');
const reading = n('station', 'reading');
const borehole = n('borehole', 'borehole');
const interval = n('borehole', 'log-interval');
const core = n('core', 'core');
const coreSection = n('core', 'core-section');
const unit = n('geological-unit', 'geological-unit');
const contact = n('geological-unit', 'unit-contact');

// ---- station
const STATION_KIND = { weather: 'Weather station', riverGauge: 'River gauge', groundwater: 'Groundwater well',
    waterQuality: 'Water quality sonde', seismic: 'Seismometer' };
const STATION_STATUS = { planned: 'Planned', active: 'Active', suspended: 'Suspended', decommissioned: 'Decommissioned' };
const QUALITY = { unchecked: 'Unchecked', good: 'Good', suspect: 'Suspect', bad: 'Bad' };
const station_ = bundle('station', {
    title: 'Monitoring stations',
    sources: ['OGC SensorThings API Thing and Location (ideas)', 'WMO OSCAR/Surface station metadata (ideas)',
        'W3C SOSA-SSN (ideas)'],
    references: [
        { name: n('station', 'station-kind'), summary: 'Kinds of monitoring station', values: values(STATION_KIND) },
        { name: n('station', 'station-status'), summary: 'Whether a station is reporting',
            values: values(STATION_STATUS) }
    ],
    models: [
        { name: station, extends: PLACE,
            summary: 'A monitoring station: a place with its code, kind, elevation, operator, instrument and status',
            purposes: ['monitoring stations on a map', 'gauging and weather stations', 'which stations are active',
                'station network'],
            fields: { code: F.str('Station code', { required: true }),
                kind: F.code(n('station', 'station-kind'), 'Kind', { required: true }),
                elevation: F.num('Elevation (m)'), operator: F.ref(PARTY, 'Operator'), operatorName: F.str('Operator'),
                instrument: F.ref(s('instrument', 'instrument'), 'Instrument'), installedOn: F.date('Installed'),
                status: F.code(n('station', 'station-status'), 'Status', { default: 'planned' }) } },
        { name: reading, summary: 'A reading of an observable property at a station: the value, its unit and quality',
            purposes: ['station readings over time', 'water level and temperature readings', 'sensor data of a station'],
            fields: { station: F.ref(station, 'Station', { required: true }),
                stationName: F.str('Station', { required: true }),
                property: F.code(s('observation', 'observable-property'), 'Property', { required: true }),
                observedAt: F.dt('Observed at', { required: true }), value: F.num('Value', { required: true }),
                unit: F.code(s('observation', 'measurement-unit'), 'Unit', { required: true }),
                quality: F.code(s('observation', 'result-quality'), 'Quality', { default: 'unchecked' }),
                status: F.code(s('observation', 'observation-status'), 'Status', { default: 'preliminary' }) } }
    ],
    lenses: [{ name: n('station', 'reading-to-observation'),
        summary: 'A station reading as a measurement observation of the station', from: reading,
        to: s('observation', 'observation'),
        operations: { feature: { op: 'rename', field: 'stationName', to: 'featureOfInterest' },
            time: { op: 'rename', field: 'observedAt', to: 'phenomenonTime' },
            asMeasurement: { op: 'add', field: 'subtype', default: 'measurement' },
            dropStation: { op: 'remove', field: 'station' } } }],
    data: [
        { binding: 'stations', dataset: n('station', 'sample-stations'), model: station, records: {
            caton: { name: 'Lune at Caton', placeType: 'site', code: 'LUN-01', kind: 'riverGauge', elevation: 21,
                lat: 54.074, lng: -2.716, operatorName: 'Lune Catchment Trust', installedOn: '2019-05-14',
                status: 'active' },
            hornby: { name: 'Hornby weather', placeType: 'site', code: 'HRN-W1', kind: 'weather', elevation: 64,
                lat: 54.112, lng: -2.637, operatorName: 'Lune Catchment Trust', installedOn: '2021-03-02',
                status: 'active' },
            quernmore: { name: 'Quernmore borehole', placeType: 'site', code: 'QRN-G1', kind: 'groundwater',
                elevation: 118, lat: 54.031, lng: -2.716, operatorName: 'Fell Geoscience', installedOn: '2026-11-20',
                status: 'active' },
            halton: { name: 'Halton sonde', placeType: 'site', code: 'LUN-Q2', kind: 'waterQuality', elevation: 12,
                lat: 54.066, lng: -2.765, operatorName: 'Lune Catchment Trust', status: 'suspended' }
        } },
        { binding: 'stationReadings', dataset: n('station', 'sample-readings'), model: reading, records: {
            r06: { station: 'caton', stationName: 'Lune at Caton', property: 'waterTemperature',
                observedAt: '2026-12-01T06:00:00Z', value: 5.8, unit: 'celsius', quality: 'good', status: 'final' },
            r09: { station: 'caton', stationName: 'Lune at Caton', property: 'waterTemperature',
                observedAt: '2026-12-01T09:00:00Z', value: 6.1, unit: 'celsius', quality: 'good', status: 'final' },
            r12: { station: 'caton', stationName: 'Lune at Caton', property: 'waterTemperature',
                observedAt: '2026-12-01T12:00:00Z', value: 6.9, unit: 'celsius', quality: 'good', status: 'final' },
            r15: { station: 'caton', stationName: 'Lune at Caton', property: 'waterTemperature',
                observedAt: '2026-12-01T15:00:00Z', value: 7.2, unit: 'celsius', quality: 'good', status: 'final' },
            r18: { station: 'caton', stationName: 'Lune at Caton', property: 'waterTemperature',
                observedAt: '2026-12-01T18:00:00Z', value: 6.6, unit: 'celsius', quality: 'suspect',
                status: 'preliminary' },
            g1: { station: 'quernmore', stationName: 'Quernmore borehole', property: 'depth',
                observedAt: '2026-12-01T12:00:00Z', value: 4.37, unit: 'metre', quality: 'unchecked',
                status: 'preliminary' }
        } }
    ],
    logic: [{ name: n('station', 'logic'), needs: { stations: { model: station }, stationReadings: { model: reading } },
        units: rules({
            stationFlow: statusFlow('stations', transitions(['planned', 'active', 'suspended', 'active'],
                { active: ['decommissioned'], suspended: ['decommissioned'] })),
            readingFlow: statusFlow('stationReadings', transitions(['preliminary', 'final', 'amended'],
                { preliminary: ['cancelled'], final: ['cancelled'], amended: ['cancelled'] })),
            codeUnique: unique('stations', 'code', 'stations: a station of that code exists'),
            installedOn: stampOn('stations', 'active', 'installedOn')
        }) }],
    patterns: [
        { name: n('station', 'station-list'), summary: 'Every station with its code, kind, elevation and status',
            purposes: ['list of monitoring stations', 'stations by kind', 'station register'],
            ...tableScreen({ phone: 2, id: 'stations', title: 'Stations', records: '$.data.stations', add: 'New station',
                cols: { name: 'Station', status: coded('Status', 'status', STATION_STATUS), code: 'Code',
                    kind: coded('Kind', 'kind', STATION_KIND), elevation: ['Elevation (m)', 'elevation', { align: 'end' }],
                    operatorName: 'Operator' } }) },
        { name: n('station', 'station-map'), summary: 'Stations as pins on a map beside their codes and kinds',
            purposes: ['map of stations', 'where the gauges are', 'monitoring network on a map'],
            tree: { component: 'panel', _title: 'Station map', layout: grid(3), children: {
                map: map('$.data.stations', 'Stations', 54.07, -2.7, 11, { placement: { span: 2 } }),
                list: miniTable('$.data.stations', { code: 'Code', kind: ['Kind', { options: options(STATION_KIND) }] })
            } },
            params: { title: str('Station map', ['_title'], 'The heading'),
                stations: path('$.data.stations', ['children.map.<-markers', 'children.list.<-items'],
                    'The stations with lat and lng') },
            slots: {} },
        { name: n('station', 'reading-chart'), summary: 'Readings of a station drawn over time, with the range and latest',
            purposes: ['time series of a station', 'plot readings over a day', 'trend at a gauge'],
            tree: { component: 'panel', _title: 'Water temperature, Lune at Caton', children: {
                totals: stats({ latest: stat('Latest (°C)', 6.6), max: stat('Maximum (°C)', 7.2),
                    min: stat('Minimum (°C)', 5.8) }),
                chart: chart('line', '$.data.stationReadings', 'observedAt', { value: 'Value' },
                    { legend: 'none', fractionDigits: 1 }),
                table: miniTable('$.data.stationReadings', { observedAt: 'Observed at',
                    value: ['Value', { align: 'end', format: 'number' }],
                    quality: ['Quality', { options: options(QUALITY) }] },
                    { where: { station: 'caton', property: 'waterTemperature' } })
            } },
            params: { title: str('Water temperature, Lune at Caton', ['_title'], 'The heading'),
                readings: path('$.data.stationReadings', ['children.chart.<-records', 'children.table.<-items'],
                    'The readings of one property at one station') },
            slots: {} },
        { name: n('station', 'station-detail'), summary: 'One station: its place, kind and operator beside its readings',
            purposes: ['station detail', 'readings of a station', 'station metadata'],
            tree: { component: 'panel', '<-_title': '$.data.stations.caton.name', layout: grid(3), children: {
                about: section('Station', { terms: terms('$.data.stations.caton', { code: 'Code',
                    kind: codedTerm('Kind', STATION_KIND), elevation: 'Elevation (m)', lat: 'Latitude',
                    lng: 'Longitude', operatorName: 'Operator', installedOn: 'Installed',
                    status: codedTerm('Status', STATION_STATUS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'readings', children: {
                    readings: miniTable('$.data.stationReadings', { observedAt: 'Observed at', property: 'Property',
                        value: ['Value', { align: 'end' }], unit: 'Unit',
                        quality: ['Quality', { options: options(QUALITY), hideBelow: 'sm' }] },
                    { where: { station: 'caton' }, placement: { _tab: 'Readings' } })
                } }
            } },
            params: { station: path('$.data.stations.caton', ['children.about.children.terms.<-record'],
                'The station shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: instruments, maintenance' } } }
    ]
});

// ---- borehole
const BOREHOLE_STATUS = { planned: 'Planned', drilling: 'Drilling', completed: 'Completed', abandoned: 'Abandoned' };
const DRILLING = { rotary: 'Rotary', cableTool: 'Cable tool', auger: 'Auger', sonic: 'Sonic', diamondCore: 'Diamond core' };
const LITHOLOGY = { topsoil: 'Topsoil', clay: 'Clay', silt: 'Silt', sand: 'Sand', gravel: 'Gravel', till: 'Glacial till',
    mudstone: 'Mudstone', sandstone: 'Sandstone', limestone: 'Limestone', granite: 'Granite' };
const borehole_ = bundle('borehole', {
    title: 'Boreholes',
    sources: ['BGS borehole log and AGS data format (ideas)', 'USGS lithologic log conventions (ideas)',
        'GeoSciML Borehole (ideas)'],
    references: [
        { name: n('borehole', 'borehole-status'), summary: 'Where a borehole is', values: values(BOREHOLE_STATUS) },
        { name: n('borehole', 'drilling-method'), summary: 'How a borehole is drilled', values: values(DRILLING) },
        { name: n('borehole', 'lithology'), summary: 'Rock and soil types a log interval or unit is made of',
            values: values(LITHOLOGY) }
    ],
    models: [
        { name: borehole, summary: 'A borehole: where it is, its ground level, total depth, method and dates',
            purposes: ['boreholes of a site', 'drilling records', 'borehole depth and location', 'boreholes on a map'],
            fields: { name: F.str('Name', { required: true }), site: F.ref(PLACE, 'Site'),
                investigation: F.ref(s('investigation', 'investigation'), 'Investigation'),
                lat: F.num('Latitude', { validators: { range: { min: -90, max: 90 } } }),
                lng: F.num('Longitude', { validators: { range: { min: -180, max: 180 } } }),
                groundLevel: F.num('Ground level (m)'),
                totalDepth: F.num('Total depth (m)', { validators: { range: { min: 0 } } }),
                loggedThickness: F.num('Logged (m)', { default: 0,
                    description: 'The sum of the thickness of its log intervals, kept by the logic' }),
                method: F.code(n('borehole', 'drilling-method'), 'Method'), drilledBy: F.str('Drilled by'),
                startedOn: F.date('Started'), completedOn: F.date('Completed'),
                status: F.code(n('borehole', 'borehole-status'), 'Status', { default: 'planned' }) } },
        { name: interval, summary: 'An interval of a borehole log from one depth to another, with its lithology',
            purposes: ['borehole log', 'lithology by depth', 'strata of a borehole'],
            fields: { borehole: F.ref(borehole, 'Borehole', { required: true }), boreholeName: F.str('Borehole'),
                fromDepth: F.num('From (m)', { required: true, validators: { range: { min: 0 } } }),
                toDepth: F.num('To (m)', { required: true, validators: { range: { min: 0 } } }),
                thickness: F.num('Thickness (m)'), lithology: F.code(n('borehole', 'lithology'), 'Lithology',
                    { required: true }), unitName: F.str('Unit'), description: F.str('Description') } }
    ],
    data: [
        { binding: 'boreholes', dataset: n('borehole', 'sample-boreholes'), model: borehole, records: {
            qrn1: { name: 'QRN-BH1', lat: 54.031, lng: -2.716, groundLevel: 118, totalDepth: 32.5, loggedThickness: 32.5,
                method: 'rotary',
                drilledBy: 'Pennine Drilling', startedOn: '2026-11-09', completedOn: '2026-11-13',
                status: 'completed' },
            qrn2: { name: 'QRN-BH2', lat: 54.034, lng: -2.711, groundLevel: 124, totalDepth: 18, method: 'sonic',
                drilledBy: 'Pennine Drilling', startedOn: '2026-11-30', status: 'drilling' },
            cat1: { name: 'CAT-BH1', lat: 54.077, lng: -2.722, groundLevel: 26, method: 'diamondCore',
                drilledBy: 'Fell Geoscience', status: 'planned' }
        } },
        { binding: 'logIntervals', dataset: n('borehole', 'sample-log-intervals'), model: interval, records: {
            i1: { borehole: 'qrn1', boreholeName: 'QRN-BH1', fromDepth: 0, toDepth: 0.4, thickness: 0.4,
                lithology: 'topsoil', description: 'Dark brown sandy topsoil with roots' },
            i2: { borehole: 'qrn1', boreholeName: 'QRN-BH1', fromDepth: 0.4, toDepth: 6.2, thickness: 5.8,
                lithology: 'till', unitName: 'Devensian till', description: 'Firm brown sandy gravelly clay, cobbles' },
            i3: { borehole: 'qrn1', boreholeName: 'QRN-BH1', fromDepth: 6.2, toDepth: 9.1, thickness: 2.9,
                lithology: 'gravel', unitName: 'Glaciofluvial deposits', description: 'Dense sandy gravel, water strike' },
            i4: { borehole: 'qrn1', boreholeName: 'QRN-BH1', fromDepth: 9.1, toDepth: 21.7, thickness: 12.6,
                lithology: 'mudstone', unitName: 'Bowland Shale', description: 'Grey fissile mudstone, weathered top' },
            i5: { borehole: 'qrn1', boreholeName: 'QRN-BH1', fromDepth: 21.7, toDepth: 32.5, thickness: 10.8,
                lithology: 'sandstone', unitName: 'Pendle Grit', description: 'Coarse feldspathic sandstone' }
        } }
    ],
    logic: [{ name: n('borehole', 'logic'), needs: { boreholes: { model: borehole }, logIntervals: { model: interval } },
        units: rules({
            boreholeFlow: statusFlow('boreholes', transitions(['planned', 'drilling', 'completed'],
                { planned: ['abandoned'], drilling: ['abandoned'] })),
            ...datesOrdered('boreholes', 'startedOn', 'completedOn'),
            ...sumInto('boreholes', 'loggedThickness', 'logIntervals', 'thickness', 'borehole'),
            fromAboveTo: notAbove('logIntervals', 'fromDepth', 'toDepth',
                'logIntervals: an interval starts above its base'),
            ...keep('logIntervals', 'thickness',
                'round($.data.logIntervals.{id}.toDepth - $.data.logIntervals.{id}.fromDepth, 2)',
                ['fromDepth', 'toDepth'])
        }) }],
    patterns: [
        { name: n('borehole', 'borehole-list'), summary: 'Every borehole with its depth, method, dates and status',
            purposes: ['list of boreholes', 'drilling programme', 'boreholes by status'],
            ...tableScreen({ phone: 2, id: 'boreholes', title: 'Boreholes', records: '$.data.boreholes',
                add: 'New borehole', cols: { name: 'Borehole', status: coded('Status', 'status', BOREHOLE_STATUS),
                    totalDepth: ['Depth (m)', 'totalDepth', { align: 'end' }],
                    method: coded('Method', 'method', DRILLING), groundLevel: ['Ground level (m)', 'groundLevel',
                        { align: 'end' }], startedOn: 'Started', completedOn: 'Completed' } }) },
        { name: n('borehole', 'borehole-log'), summary: 'A borehole log: its intervals by depth with their lithology',
            purposes: ['borehole log', 'strata by depth', 'lithology column of a borehole'],
            tree: { component: 'panel', _title: 'QRN-BH1 log', _description: 'Ground level 118 m, rotary', children: {
                totals: stats({ depth: stat('Total depth (m)', 32.5), intervals: stat('Intervals', 5),
                    water: stat('Water strike (m)', 6.2) }),
                chart: chart('bar', '$.data.logIntervals', 'lithology', { thickness: 'Thickness (m)' },
                    { _title: 'Thickness by interval', legend: 'none' }),
                table: miniTable('$.data.logIntervals', { fromDepth: ['From (m)', { align: 'end' }],
                    toDepth: ['To (m)', { align: 'end' }], lithology: ['Lithology', { options: options(LITHOLOGY) }],
                    unitName: ['Unit', { hideBelow: 'sm' }], description: ['Description', { hideBelow: 'sm' }] },
                    { where: { borehole: 'qrn1' } })
            } },
            params: { title: str('QRN-BH1 log', ['_title'], 'The heading'),
                intervals: path('$.data.logIntervals', ['children.chart.<-records', 'children.table.<-items'],
                    'The log intervals of one borehole, top down') },
            slots: {} },
        { name: n('borehole', 'borehole-map'), summary: 'Boreholes as pins on a map beside their depths',
            purposes: ['boreholes on a map', 'where we drilled', 'site investigation layout'],
            tree: { component: 'panel', _title: 'Borehole map', layout: grid(3), children: {
                map: map('$.data.boreholes', 'Boreholes', 54.05, -2.715, 12, { placement: { span: 2 } }),
                list: miniTable('$.data.boreholes', { name: 'Borehole', totalDepth: ['Depth (m)', { align: 'end' }] })
            } },
            params: { title: str('Borehole map', ['_title'], 'The heading'),
                boreholes: path('$.data.boreholes', ['children.map.<-markers', 'children.list.<-items'],
                    'The boreholes with lat and lng') },
            slots: {} },
        { name: n('borehole', 'borehole-detail'), summary: 'One borehole: its location and drilling beside its log',
            purposes: ['borehole detail', 'borehole record', 'drilling details of a borehole'],
            tree: { component: 'panel', '<-_title': '$.data.boreholes.qrn1.name', layout: grid(3), children: {
                about: section('Borehole', { terms: terms('$.data.boreholes.qrn1', { lat: 'Latitude', lng: 'Longitude',
                    groundLevel: 'Ground level (m)', totalDepth: 'Total depth (m)', loggedThickness: 'Logged (m)',
                    method: codedTerm('Method', DRILLING),
                    drilledBy: 'Drilled by', startedOn: 'Started', completedOn: 'Completed',
                    status: codedTerm('Status', BOREHOLE_STATUS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'log', children: {
                    log: miniTable('$.data.logIntervals', { fromDepth: ['From (m)', { align: 'end' }],
                        toDepth: ['To (m)', { align: 'end' }], lithology: ['Lithology', { options: options(LITHOLOGY) }] },
                    { where: { borehole: 'qrn1' }, placement: { _tab: 'Log' } })
                } }
            } },
            params: { borehole: path('$.data.boreholes.qrn1', ['children.about.children.terms.<-record'],
                'The borehole shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: cores, water levels' } } }
    ]
});

// ---- core
const CORE_STATUS = { drilled: 'Drilled', logged: 'Logged', sampled: 'Sampled', archived: 'Archived',
    discarded: 'Discarded' };
const SECTION_STATUS = { whole: 'Whole', split: 'Split', sampled: 'Sampled', consumed: 'Consumed' };
const STORAGE = { roomTemperature: 'Room temperature', fridge: 'Fridge (4 °C)', minus20: 'Freezer (−20 °C)' };
const core_ = bundle('core', {
    title: 'Cores',
    sources: ['IODP core and section conventions (ideas)', 'BGS National Geological Repository (ideas)'],
    references: [
        { name: n('core', 'core-status'), summary: 'Where a core is, from drilled to archived',
            values: values(CORE_STATUS) },
        { name: n('core', 'section-status'), summary: 'What has been done to a core section',
            values: values(SECTION_STATUS) }
    ],
    models: [
        { name: core, summary: 'A core drilled from a borehole: its depth range, diameter, recovery and repository',
            purposes: ['drill cores', 'core recovery', 'cores of a borehole', 'core repository'],
            fields: { name: F.str('Core', { required: true }), borehole: F.ref(borehole, 'Borehole', { required: true }),
                boreholeName: F.str('Borehole'), topDepth: F.num('Top (m)', { required: true }),
                bottomDepth: F.num('Bottom (m)', { required: true }), diameterMm: F.num('Diameter (mm)'),
                recovery: percent('Recovery %'), drilledOn: F.date('Drilled'), repository: F.str('Repository'),
                sectionedM: F.num('Sectioned (m)', { default: 0,
                    description: 'The sum of the lengths of its sections, kept by the logic' }),
                status: F.code(n('core', 'core-status'), 'Status', { default: 'drilled' }) } },
        { name: coreSection, summary: 'A section of a core: its depth range, where it is stored and the sample it became',
            purposes: ['core section register', 'where a core section is stored', 'sections sampled', 'core boxes'],
            fields: { core: F.ref(core, 'Core', { required: true }), coreName: F.str('Core'),
                label: F.str('Label', { required: true }), topDepth: F.num('Top (m)', { required: true }),
                bottomDepth: F.num('Bottom (m)', { required: true }), lengthM: F.num('Length (m)'),
                storage: F.code(s('sample', 'storage-condition'), 'Storage', { default: 'roomTemperature' }),
                box: F.str('Box'), shelf: F.str('Shelf'), sample: F.ref(s('sample', 'sample'), 'Became sample'),
                sampleId: F.str('Sample ID'),
                status: F.code(n('core', 'section-status'), 'Status', { default: 'whole' }) } },
        { name: n('core', 'core-section-summary'),
            summary: 'A core section joined with its core and borehole: depths, box, shelf, recovery and where it was drilled',
            purposes: ['core sections with their borehole', 'which borehole a core box came from', 'core store with depths'],
            composes: { section: { model: coreSection, dataset: n('core', 'sample-core-sections') },
                core: { model: core, dataset: n('core', 'sample-cores'), join: 'section.core' },
                borehole: { model: borehole, dataset: n('borehole', 'sample-boreholes'), join: 'core.borehole' } },
            fields: { label: { ...F.str('Section'), from: 'section.label' }, coreName: { ...F.str('Core'), from: 'core.name' },
                boreholeName: { ...F.str('Borehole'), from: 'borehole.name' },
                topDepth: { ...F.num('Top (m)'), from: 'section.topDepth' },
                bottomDepth: { ...F.num('Bottom (m)'), from: 'section.bottomDepth' },
                groundLevel: { ...F.num('Ground level (m)'), from: 'borehole.groundLevel' },
                recovery: { ...F.num('Core recovery %'), from: 'core.recovery' },
                box: { ...F.str('Box'), from: 'section.box' }, shelf: { ...F.str('Shelf'), from: 'section.shelf' },
                status: { ...F.code(n('core', 'section-status'), 'Status'), from: 'section.status' } } }
    ],
    data: [
        { binding: 'cores', dataset: n('core', 'sample-cores'), model: core, records: {
            qrnC1: { name: 'QRN-BH1-C1', borehole: 'qrn1', boreholeName: 'QRN-BH1', topDepth: 9.1, bottomDepth: 15.1,
                diameterMm: 63, recovery: 94, drilledOn: '2026-11-11', repository: 'Fell Geoscience core store',
                sectionedM: 4.5, status: 'sampled' },
            qrnC2: { name: 'QRN-BH1-C2', borehole: 'qrn1', boreholeName: 'QRN-BH1', topDepth: 15.1, bottomDepth: 21.7,
                diameterMm: 63, recovery: 88, drilledOn: '2026-11-12', repository: 'Fell Geoscience core store',
                sectionedM: 1.5, status: 'logged' },
            qrnC3: { name: 'QRN-BH1-C3', borehole: 'qrn1', boreholeName: 'QRN-BH1', topDepth: 21.7, bottomDepth: 27.7,
                diameterMm: 63, recovery: 97, drilledOn: '2026-11-13', status: 'drilled' }
        } },
        { binding: 'coreSections', dataset: n('core', 'sample-core-sections'), model: coreSection, records: {
            c1s1: { core: 'qrnC1', coreName: 'QRN-BH1-C1', label: 'C1-1', topDepth: 9.1, bottomDepth: 10.6,
                lengthM: 1.5, storage: 'roomTemperature', box: 'B-014', shelf: 'R3-S2', status: 'split' },
            c1s2: { core: 'qrnC1', coreName: 'QRN-BH1-C1', label: 'C1-2', topDepth: 10.6, bottomDepth: 12.1,
                lengthM: 1.5, storage: 'fridge', box: 'B-014', shelf: 'R3-S2', sample: 'rlB1', sampleId: 'QRN-S-007',
                status: 'sampled' },
            c1s3: { core: 'qrnC1', coreName: 'QRN-BH1-C1', label: 'C1-3', topDepth: 12.1, bottomDepth: 13.6,
                lengthM: 1.5, storage: 'roomTemperature', box: 'B-015', shelf: 'R3-S2', status: 'whole' },
            c2s1: { core: 'qrnC2', coreName: 'QRN-BH1-C2', label: 'C2-1', topDepth: 15.1, bottomDepth: 16.6,
                lengthM: 1.5, storage: 'roomTemperature', box: 'B-016', shelf: 'R3-S3', status: 'whole' }
        } }
    ],
    logic: [{ name: n('core', 'logic'), needs: { cores: { model: core }, coreSections: { model: coreSection } },
        units: rules({
            coreFlow: statusFlow('cores', transitions(['drilled', 'logged', 'sampled', 'archived'],
                { drilled: ['discarded'], logged: ['archived', 'discarded'], sampled: ['discarded'] })),
            sectionFlow: statusFlow('coreSections', transitions(['whole', 'split', 'sampled', 'consumed'],
                { whole: ['sampled'] })),
            ...sumInto('cores', 'sectionedM', 'coreSections', 'lengthM', 'core'),
            labelUnique: unique('coreSections', 'label', 'coreSections: a section of that label exists'),
            topAboveBottom: notAbove('coreSections', 'topDepth', 'bottomDepth',
                'coreSections: a section’s top is above its bottom'),
            ...keep('coreSections', 'lengthM',
                'round($.data.coreSections.{id}.bottomDepth - $.data.coreSections.{id}.topDepth, 2)',
                ['topDepth', 'bottomDepth'])
        }) }],
    components: [{ name: n('core', 'core-section-card'),
        summary: 'A core section on a card: its label and core, with box, shelf, storage and status',
        category: 'content', purposes: ['core section card', 'core box label', 'where a core section is stored'],
        tree: { component: 'card', _title: 'C1-2', _subtitle: 'QRN-BH1-C1', children: {
            terms: { component: 'descriptionList', items: { box: { _term: 'Box', field: 'box' },
                shelf: { _term: 'Shelf', field: 'shelf' },
                storage: { _term: 'Storage', field: 'storage', options: options(STORAGE) },
                status: { _term: 'Status', field: 'status', options: options(SECTION_STATUS) } } } } },
        exposes: [{ path: '_title', description: 'The section label' }, { path: '_subtitle', description: 'The core' },
            { path: 'children.terms.record', description: 'The core section the terms read' }] }],
    patterns: [
        { name: n('core', 'core-list'), summary: 'Every core with its borehole, depth range, recovery and status',
            purposes: ['list of cores', 'core recovery by run', 'cores in the repository'],
            ...tableScreen({ phone: 2, id: 'cores', title: 'Cores', records: '$.data.cores', add: 'New core',
                cols: { name: 'Core', status: coded('Status', 'status', CORE_STATUS), boreholeName: 'Borehole',
                    topDepth: ['Top (m)', 'topDepth', { align: 'end' }],
                    bottomDepth: ['Bottom (m)', 'bottomDepth', { align: 'end' }],
                    recovery: ['Recovery %', 'recovery', { align: 'end' }], repository: 'Repository' } }) },
        { name: n('core', 'section-register'), summary: 'Every core section with its depths, box, shelf and sample',
            purposes: ['core section register', 'find a core box', 'sections sampled'],
            ...tableScreen({ phone: 2, id: 'coreSections', title: 'Core sections', records: '$.data.coreSections',
                add: 'Add section', cols: { label: 'Section', status: coded('Status', 'status', SECTION_STATUS),
                    coreName: 'Core', topDepth: ['Top (m)', 'topDepth', { align: 'end' }],
                    bottomDepth: ['Bottom (m)', 'bottomDepth', { align: 'end' }],
                    storage: coded('Storage', 'storage', STORAGE), box: 'Box', shelf: 'Shelf', sampleId: 'Sample' },
                extra: { groupBy: 'coreName' } }) },
        { name: n('core', 'core-detail'), summary: 'One core: its depths and recovery beside its sections',
            purposes: ['core detail', 'sections of a core', 'core record'],
            tree: { component: 'panel', '<-_title': '$.data.cores.qrnC1.name', layout: grid(3), children: {
                about: section('Core', { terms: terms('$.data.cores.qrnC1', { boreholeName: 'Borehole',
                    topDepth: 'Top (m)', bottomDepth: 'Bottom (m)', diameterMm: 'Diameter (mm)',
                    recovery: 'Recovery %', sectionedM: 'Sectioned (m)', drilledOn: 'Drilled', repository: 'Repository',
                    status: codedTerm('Status', CORE_STATUS) }) }),
                sections: section('Sections', { table: miniTable('$.data.coreSections', { label: 'Section',
                    topDepth: ['Top (m)', { align: 'end' }], bottomDepth: ['Bottom (m)', { align: 'end' }],
                    box: ['Box', { hideBelow: 'sm' }], status: ['Status', { options: options(SECTION_STATUS) }] },
                    { where: { core: 'qrnC1' } }) },
                { placement: { span: 2 } })
            } },
            params: { core: path('$.data.cores.qrnC1', ['children.about.children.terms.<-record'], 'The core shown') },
            slots: {} },
        { name: n('core', 'core-boxes'), summary: 'Core sections as cards with their box, shelf, storage and status',
            purposes: ['core store layout', 'which box a section is in', 'core boxes on a shelf'],
            tree: { component: 'panel', _title: 'Core store', children: {
                cards: cardGrid('$.data.coreSections', { component: n('core', 'core-section-card'),
                    '<-_title': '$row.label', '<-_subtitle': '$row.coreName', children: { terms: { '<-record': '$row' } } })
            } },
            params: { title: str('Core store', ['_title'], 'The heading'),
                sections: path('$.data.coreSections', ['children.cards.<-records'], 'The core sections') },
            slots: {} }
    ]
});

// ---- geologicalUnit
const RANK = { supergroup: 'Supergroup', group: 'Group', formation: 'Formation', member: 'Member', bed: 'Bed' };
const AGE = { quaternary: 'Quaternary', neogene: 'Neogene', paleogene: 'Paleogene', cretaceous: 'Cretaceous',
    jurassic: 'Jurassic', triassic: 'Triassic', permian: 'Permian', carboniferous: 'Carboniferous',
    devonian: 'Devonian', silurian: 'Silurian', ordovician: 'Ordovician', cambrian: 'Cambrian',
    precambrian: 'Precambrian' };
const CONTACT = { conformable: 'Conformable', unconformable: 'Unconformity', faulted: 'Faulted', intrusive: 'Intrusive',
    gradational: 'Gradational' };
const geologicalUnit_ = bundle('geologicalUnit', {
    title: 'Geological units',
    sources: ['GeoSciML GeologicUnit and Contact (ideas)', 'ICS International Chronostratigraphic Chart (periods)',
        'BGS Lexicon of Named Rock Units (ideas)'],
    references: [
        { name: n('geological-unit', 'unit-rank'), summary: 'Ranks of a lithostratigraphic unit', values: values(RANK) },
        { name: n('geological-unit', 'geologic-age'), summary: 'Geological periods a unit is dated to',
            values: values(AGE) },
        { name: n('geological-unit', 'contact-kind'), summary: 'Kinds of contact between two units',
            values: values(CONTACT) }
    ],
    models: [
        { name: unit, summary: 'A geological unit: its rank, the unit it belongs to, its age and main lithology',
            purposes: ['stratigraphy of an area', 'geological formations', 'rock units by age',
                'lithostratigraphic lexicon'],
            fields: { name: F.str('Name', { required: true }), rank: F.code(n('geological-unit', 'unit-rank'), 'Rank',
                { required: true }), parent: F.ref(unit, 'Part of'),
                age: F.code(n('geological-unit', 'geologic-age'), 'Age'),
                youngestMa: F.num('Youngest (Ma)', { validators: { range: { min: 0 } } }),
                oldestMa: F.num('Oldest (Ma)', { validators: { range: { min: 0 } } }),
                lithology: F.code(n('borehole', 'lithology'), 'Main lithology'), description: F.str('Description') } },
        { name: contact, summary: 'A contact between two units: which lies above, which below, and its kind',
            purposes: ['contacts between formations', 'unconformities', 'unit boundaries'],
            fields: { upper: F.ref(unit, 'Upper unit', { required: true }), upperName: F.str('Upper unit'),
                lower: F.ref(unit, 'Lower unit', { required: true }), lowerName: F.str('Lower unit'),
                kind: F.code(n('geological-unit', 'contact-kind'), 'Kind', { required: true }),
                seenIn: F.str('Seen in', { description: 'A borehole, outcrop or section where the contact is seen' }),
                note: F.str('Note') } }
    ],
    data: [
        { binding: 'geologicalUnits', dataset: n('geological-unit', 'sample-units'), model: unit, records: {
            millstone: { name: 'Millstone Grit Group', rank: 'group', age: 'carboniferous', youngestMa: 319,
                oldestMa: 326, lithology: 'sandstone', description: 'Coarse sandstones with mudstones' },
            pendleGrit: { name: 'Pendle Grit', rank: 'formation', parent: 'millstone', age: 'carboniferous',
                youngestMa: 324, oldestMa: 326, lithology: 'sandstone', description: 'Feldspathic turbidite sandstone' },
            bowland: { name: 'Bowland Shale', rank: 'formation', age: 'carboniferous', youngestMa: 326, oldestMa: 335,
                lithology: 'mudstone', description: 'Dark grey marine mudstone' },
            glaciofluvial: { name: 'Glaciofluvial deposits', rank: 'formation', age: 'quaternary', youngestMa: 0.01,
                oldestMa: 0.03, lithology: 'gravel', description: 'Outwash sands and gravels' },
            till: { name: 'Devensian till', rank: 'formation', age: 'quaternary', youngestMa: 0.012, oldestMa: 0.03,
                lithology: 'till', description: 'Stiff sandy clay with cobbles' }
        } },
        { binding: 'unitContacts', dataset: n('geological-unit', 'sample-contacts'), model: contact, records: {
            k1: { upper: 'till', upperName: 'Devensian till', lower: 'glaciofluvial', lowerName: 'Glaciofluvial deposits',
                kind: 'gradational', seenIn: 'QRN-BH1, 6.2 m' },
            k2: { upper: 'glaciofluvial', upperName: 'Glaciofluvial deposits', lower: 'bowland',
                lowerName: 'Bowland Shale', kind: 'unconformable', seenIn: 'QRN-BH1, 9.1 m',
                note: 'About 320 million years missing' },
            k3: { upper: 'bowland', upperName: 'Bowland Shale', lower: 'pendleGrit', lowerName: 'Pendle Grit',
                kind: 'conformable', seenIn: 'QRN-BH1, 21.7 m' }
        } }
    ],
    logic: [{ name: n('geological-unit', 'logic'), needs: { geologicalUnits: { model: unit },
        unitContacts: { model: contact } }, units: rules({
        nameUnique: unique('geologicalUnits', 'name', 'geologicalUnits: a unit of that name exists'),
        youngestNotOlder: notAbove('geologicalUnits', 'youngestMa', 'oldestMa',
            'geologicalUnits: the youngest age is not older than the oldest'),
        notOwnParent: { when: { path: '$.data.geologicalUnits.{id}.parent', if: "$trigger === '{id}'" },
            do: [{ command: 'reject', reason: 'geologicalUnits: a unit is not part of itself' }] },
        twoUnits: { when: { path: '$.data.unitContacts.{id}.lower',
            if: '$trigger && $trigger === $.data.unitContacts.{id}.upper' },
            do: [{ command: 'reject', reason: 'unitContacts: a contact is between two units' }] }
    }) }],
    patterns: [
        { name: n('geological-unit', 'unit-list'), summary: 'Every geological unit with its rank, age and lithology',
            purposes: ['list of geological units', 'formations by age', 'stratigraphic lexicon'],
            ...tableScreen({ phone: 2, id: 'geologicalUnits', title: 'Geological units', records: '$.data.geologicalUnits',
                add: 'New unit', cols: { name: 'Unit', age: coded('Age', 'age', AGE), rank: coded('Rank', 'rank', RANK),
                    lithology: coded('Lithology', 'lithology', LITHOLOGY),
                    youngestMa: ['Youngest (Ma)', 'youngestMa', { align: 'end' }],
                    oldestMa: ['Oldest (Ma)', 'oldestMa', { align: 'end' }] } }) },
        { name: n('geological-unit', 'unit-tree'), summary: 'Units inside groups as a tree, beside the unit picked',
            purposes: ['stratigraphic hierarchy', 'formations of a group', 'browse geological units'],
            tree: { component: 'panel', _title: 'Stratigraphy', layout: grid(3), children: {
                tree: { component: 'tree', placement: { span: 1 }, '<-records': '$.data.geologicalUnits',
                    parentField: 'parent', labelField: 'name', selectable: 'single', expanded: ['millstone'],
                    row: { component: 'text', '<-_text': '$row.name' } },
                detail: section('Unit', { terms: terms('$.data.geologicalUnits.pendleGrit', { name: 'Name',
                    rank: codedTerm('Rank', RANK), age: codedTerm('Age', AGE), youngestMa: 'Youngest (Ma)',
                    oldestMa: 'Oldest (Ma)', lithology: codedTerm('Lithology', LITHOLOGY),
                    description: 'Description' }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Stratigraphy', ['_title'], 'The heading'),
                units: path('$.data.geologicalUnits', ['children.tree.<-records'], 'The units, each naming its parent'),
                unit: path('$.data.geologicalUnits.pendleGrit', ['children.detail.children.terms.<-record'],
                    'The unit described') },
            slots: {} },
        { name: n('geological-unit', 'contact-list'), summary: 'Contacts between units with their kind and where seen',
            purposes: ['unit contacts', 'unconformities in a section', 'boundaries between formations'],
            ...tableScreen({ phone: 2, id: 'unitContacts', title: 'Contacts', records: '$.data.unitContacts',
                add: 'Add contact', cols: { upperName: 'Upper unit', lowerName: 'Lower unit',
                    kind: coded('Kind', 'kind', CONTACT), seenIn: 'Seen in', note: 'Note' } }) }
    ]
});

export const bundles = [station_, borehole_, core_, geologicalUnit_];
