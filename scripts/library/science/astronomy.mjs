// The `science.astronomy` vertical (statenet-library.md, "Science verticals"): targets with their coordinates and target
// lists, telescopes and the instrument configurations mounted on them, observing nights with their exposures by band,
// and observing proposals with the time allocated each semester. A telescope reads as a science instrument; the terms
// follow IVOA ObsCore and the FITS header keywords.
import { vertical, s, F, values, PARTY, PLACE, rules, grid, section, terms, tableScreen, statusFlow, transitions,
    str, path, unique, stampOn, notAbove, percent, stat, stats, cardGrid, coded, codedTerm, chart, board, calendar,
    map, miniTable, sumInto } from './shared.mjs';

const { n, bundle } = vertical('astronomy');
const target = n('target', 'target');
const targetList = n('target', 'target-list');
const telescope = n('telescope', 'telescope');
const config = n('telescope', 'instrument-config');
const night = n('observation', 'observing-night');
const exposure = n('observation', 'exposure');
const proposal = n('proposal', 'proposal');
const allocation = n('proposal', 'time-allocation');
const filter = n('telescope', 'filter');

// ---- target
const TARGET_TYPE = { star: 'Star', variableStar: 'Variable star', exoplanetHost: 'Exoplanet host', galaxy: 'Galaxy',
    nebula: 'Nebula', cluster: 'Star cluster', quasar: 'Quasar', minorBody: 'Minor body' };
const LIST_STATUS = { draft: 'Draft', active: 'Active', closed: 'Closed' };
const target_ = bundle('target', {
    title: 'Targets',
    sources: ['IVOA ObsCore (ideas: s_ra, s_dec, target_name)', 'SIMBAD object types (ideas)', 'FITS RA, DEC, EQUINOX keywords'],
    references: [
        { name: n('target', 'target-type'), summary: 'Kinds of astronomical object a target is', values: values(TARGET_TYPE) },
        { name: n('target', 'list-status'), summary: 'Whether a target list is in use', values: values(LIST_STATUS) }
    ],
    models: [
        { name: targetList, summary: 'A list of targets for a program, with its owner and status',
            purposes: ['target lists of a program', 'what we observe this semester', 'targets grouped for a run'],
            fields: { name: F.str('Name', { required: true }), proposal: F.ref(proposal, 'Proposal'),
                owner: F.str('Owner'), purpose: F.str('Purpose'),
                status: F.code(n('target', 'list-status'), 'Status', { default: 'draft' }) } },
        { name: target, summary: 'An object to observe: its coordinates, magnitude, type and list',
            purposes: ['targets to observe', 'right ascension and declination', 'bright targets by magnitude',
                'sky positions of a target list'],
            fields: { name: F.str('Name', { required: true }), catalogId: F.str('Catalog ID'),
                type: F.code(n('target', 'target-type'), 'Type'),
                ra: F.num('RA (deg)', { required: true, validators: { range: { min: 0, max: 360 } } }),
                dec: F.num('Dec (deg)', { required: true, validators: { range: { min: -90, max: 90 } } }),
                raText: F.str('RA (h:m:s)'), decText: F.str('Dec (d:m:s)'), equinox: F.str('Equinox', { default: 'J2000' }),
                magnitude: F.num('Magnitude'), band: F.code(filter, 'Magnitude band'), list: F.ref(targetList, 'List'),
                priority: F.int('Priority', { validators: { range: { min: 1, max: 5 } } }), note: F.str('Note') } }
    ],
    data: [
        { binding: 'targetLists', dataset: n('target', 'sample-target-lists'), model: targetList, records: {
            hostsB: { name: 'Transit hosts 2026B', proposal: 'p26b014', owner: 'Maya Chen', purpose: 'Transit timing',
                status: 'active' },
            galaxies: { name: 'Nearby galaxies', proposal: 'p26b021', owner: 'Ravi Iyer', purpose: 'Halpha imaging',
                status: 'active' }
        } },
        { binding: 'targets', dataset: n('target', 'sample-targets'), model: target, records: {
            hd209458: { name: 'HD 209458', catalogId: 'HIP 108859', type: 'exoplanetHost', ra: 330.795, dec: 18.884,
                raText: '22:03:10.8', decText: '+18:53:04', magnitude: 7.65, band: 'johnsonV', list: 'hostsB', priority: 1 },
            wasp12: { name: 'WASP-12', catalogId: 'GSC 01891-00888', type: 'exoplanetHost', ra: 97.637, dec: 29.672,
                raText: '06:30:32.8', decText: '+29:40:20', magnitude: 11.6, band: 'johnsonV', list: 'hostsB', priority: 2 },
            m31: { name: 'M31', catalogId: 'NGC 224', type: 'galaxy', ra: 10.685, dec: 41.269, raText: '00:42:44.3',
                decText: '+41:16:09', magnitude: 3.4, band: 'johnsonV', list: 'galaxies', priority: 1 },
            m33: { name: 'M33', catalogId: 'NGC 598', type: 'galaxy', ra: 23.462, dec: 30.66, raText: '00:53:50.9',
                decText: '+30:39:36', magnitude: 5.7, band: 'johnsonV', list: 'galaxies', priority: 2 },
            m42: { name: 'M42', catalogId: 'NGC 1976', type: 'nebula', ra: 83.822, dec: -5.391, raText: '05:35:17.3',
                decText: '-05:23:28', magnitude: 4, band: 'johnsonV', list: 'galaxies', priority: 3,
                note: 'Calibration field for Halpha' },
            algol: { name: 'Algol', catalogId: 'HD 19356', type: 'variableStar', ra: 47.042, dec: 40.956,
                raText: '03:08:10.1', decText: '+40:57:20', magnitude: 2.1, band: 'johnsonV', priority: 4 }
        } }
    ],
    logic: [{ name: n('target', 'logic'), needs: { targetLists: { model: targetList }, targets: { model: target } },
        units: rules({
            listFlow: statusFlow('targetLists', transitions(['draft', 'active', 'closed'], { closed: ['active'] })),
            nameUnique: unique('targets', 'name', 'targets: a target of that name exists'),
            closedListTakesNoTargets: { when: { path: '$.data.targets.{id}.list',
                if: "$trigger && at(at($.data.targetLists, $trigger), 'status') === 'closed'" },
                do: [{ command: 'reject', reason: 'targets: the list is closed' }] }
        }) }],
    patterns: [
        { name: n('target', 'target-list'), summary: 'Every target with its coordinates, magnitude, type and priority',
            purposes: ['target list', 'targets by magnitude', 'coordinates of our targets'],
            ...tableScreen({ phone: 2, id: 'targets', title: 'Targets', records: '$.data.targets', add: 'Add target',
                cols: { name: 'Target', type: coded('Type', 'type', TARGET_TYPE), raText: 'RA', decText: 'Dec',
                    magnitude: ['Mag', 'magnitude', { align: 'end' }], priority: ['Priority', 'priority', { align: 'end' }] },
                extra: { groupBy: 'list' } }) },
        { name: n('target', 'sky-chart'), summary: 'Targets placed by right ascension and declination, with the counts',
            purposes: ['sky chart of targets', 'where targets are on the sky', 'spread of a target list'],
            tree: { component: 'panel', _title: 'Sky', children: {
                totals: stats({ targets: stat('Targets', 6), lists: stat('Lists', 2), bright: stat('Brighter than mag 6', 4) }),
                chart: chart('scatter', '$.data.targets', 'ra', { dec: 'Dec (deg)' },
                    { _title: 'Declination against right ascension (deg)', legend: 'none' })
            } },
            params: { title: str('Sky', ['_title'], 'The heading'),
                targets: path('$.data.targets', ['children.chart.<-records'], 'The targets with ra and dec') },
            slots: {} },
        { name: n('target', 'target-detail'), summary: 'One target: its coordinates and type beside its list',
            purposes: ['target page', 'coordinates of an object', 'finder facts for a target'],
            tree: { component: 'panel', '<-_title': '$.data.targets.hd209458.name', layout: grid(3), children: {
                about: section('Target', { terms: terms('$.data.targets.hd209458', { catalogId: 'Catalog ID',
                    type: codedTerm('Type', TARGET_TYPE), raText: 'RA', decText: 'Dec', equinox: 'Equinox',
                    magnitude: 'Magnitude', priority: 'Priority' }) }),
                list: section('Transit hosts 2026B', { table: miniTable('$.data.targets', { name: 'Target',
                    raText: 'RA', decText: 'Dec', magnitude: ['Mag', { align: 'end' }] }, { where: { list: 'hostsB' } }) },
                { placement: { span: 2 } })
            } },
            params: { target: path('$.data.targets.hd209458', ['children.about.children.terms.<-record'],
                'The target shown') },
            slots: {} }
    ]
});

// ---- telescope
const TELESCOPE_STATUS = { operational: 'Operational', engineering: 'Engineering', shutdown: 'Shut down',
    decommissioned: 'Decommissioned' };
const FILTER = { sdssU: 'SDSS u', sdssG: 'SDSS g', sdssR: 'SDSS r', sdssI: 'SDSS i', sdssZ: 'SDSS z',
    johnsonB: 'Johnson B', johnsonV: 'Johnson V', halpha: 'H-alpha', clear: 'Clear' };
const DETECTOR = { ccd: 'CCD', cmos: 'CMOS', infrared: 'Infrared array', spectrograph: 'Spectrograph' };
const telescope_ = bundle('telescope', {
    title: 'Telescopes',
    sources: ['IVOA ObsCore (ideas: facility_name, instrument_name)', 'FITS TELESCOP, INSTRUME, FILTER keywords',
        'SVO filter profile service (filter names)'],
    references: [
        { name: n('telescope', 'telescope-status'), summary: 'Whether a telescope is observing',
            values: values(TELESCOPE_STATUS) },
        { name: filter, summary: 'Photometric filters and bands', values: values(FILTER) },
        { name: n('telescope', 'detector-kind'), summary: 'Kinds of detector an instrument uses', values: values(DETECTOR) }
    ],
    models: [
        { name: telescope, summary: 'A telescope: its aperture, focal ratio, mount and the site it stands at',
            purposes: ['telescopes of an observatory', 'aperture and site of a telescope', 'which telescopes are open',
                'observatory sites on a map'],
            fields: { name: F.str('Name', { required: true }), maker: F.str('Maker'),
                aperture: F.num('Aperture (m)', { required: true, validators: { range: { min: 0 } } }),
                focalRatio: F.num('Focal ratio'), mount: F.str('Mount'), site: F.ref(PLACE, 'Site'),
                siteName: F.str('Site'), elevation: F.num('Elevation (m)'), lat: F.num('Latitude'), lng: F.num('Longitude'),
                status: F.code(n('telescope', 'telescope-status'), 'Status', { default: 'operational' }) } },
        { name: config, summary: 'An instrument configuration on a telescope: its detector, pixel scale and filters',
            purposes: ['instruments on a telescope', 'filters available', 'pixel scale and field of view'],
            fields: { telescope: F.ref(telescope, 'Telescope', { required: true }), telescopeName: F.str('Telescope'),
                name: F.str('Name', { required: true }), instrument: F.ref(s('instrument', 'instrument'), 'Instrument'),
                detector: F.str('Detector'), detectorKind: F.code(n('telescope', 'detector-kind'), 'Detector kind'),
                pixelScale: F.num('Pixel scale (arcsec/px)'), fieldOfView: F.str('Field of view'),
                filters: F.arr('Filters', { description: 'Filter codes of the filter wheel' }),
                active: F.bool('Mounted', { default: true }) } }
    ],
    lenses: [{ name: n('telescope', 'telescope-to-instrument'),
        summary: 'A telescope as a platform in the instrument registry: its name, maker, aperture and site kept',
        from: telescope, to: s('instrument', 'instrument'),
        operations: { make: { op: 'rename', field: 'maker', to: 'make' },
            place: { op: 'rename', field: 'site', to: 'place' }, room: { op: 'rename', field: 'siteName', to: 'room' },
            range: { op: 'compute', field: 'range', expression: "'Aperture ' + $.aperture + ' m'" },
            status: { op: 'compute', field: 'status', expression: "$.status === 'operational' ? 'available' : "
                + "$.status === 'decommissioned' ? 'retired' : 'maintenance'" },
            dropAperture: { op: 'remove', field: 'aperture' }, dropFocalRatio: { op: 'remove', field: 'focalRatio' },
            dropMount: { op: 'remove', field: 'mount' }, dropElevation: { op: 'remove', field: 'elevation' },
            dropLat: { op: 'remove', field: 'lat' }, dropLng: { op: 'remove', field: 'lng' },
            asPlatform: { op: 'add', field: 'subtype', default: 'platform' } } }],
    data: [
        { binding: 'telescopes', dataset: n('telescope', 'sample-telescopes'), model: telescope, records: {
            ridge2m: { name: 'Ridge 2.0 m', maker: 'Halden Optics', aperture: 2, focalRatio: 8, mount: 'Alt-azimuth',
                siteName: 'Cerro Alto', elevation: 2400, lat: -30.17, lng: -70.8, status: 'operational' },
            ridge1m: { name: 'Ridge 1.0 m', maker: 'Halden Optics', aperture: 1, focalRatio: 8, mount: 'Equatorial',
                siteName: 'Cerro Alto', elevation: 2400, lat: -30.168, lng: -70.805, status: 'engineering' },
            mesa60: { name: 'Mesa 0.6 m', maker: 'Sky Instruments', aperture: 0.6, focalRatio: 6.5, mount: 'Fork',
                siteName: 'Mesa Peak', elevation: 2200, lat: 32.44, lng: -110.79, status: 'operational' },
            old40: { name: 'Campus 0.4 m', maker: 'Sky Instruments', aperture: 0.4, focalRatio: 10, mount: 'German equatorial',
                siteName: 'University campus', elevation: 210, lat: 54.01, lng: -2.79, status: 'decommissioned' }
        } },
        { binding: 'instrumentConfigs', dataset: n('telescope', 'sample-instrument-configs'), model: config, records: {
            imager2m: { telescope: 'ridge2m', telescopeName: 'Ridge 2.0 m', name: 'Wide imager', detector: 'e2v 4k CCD',
                detectorKind: 'ccd', pixelScale: 0.3, fieldOfView: '20 x 20 arcmin',
                filters: ['sdssG', 'sdssR', 'sdssI', 'sdssZ', 'halpha'], active: true },
            spec2m: { telescope: 'ridge2m', telescopeName: 'Ridge 2.0 m', name: 'Echelle spectrograph',
                detector: '2k CCD', detectorKind: 'spectrograph', pixelScale: 0.25, fieldOfView: '1.5 arcsec slit',
                filters: ['clear'], active: false },
            cam60: { telescope: 'mesa60', telescopeName: 'Mesa 0.6 m', name: 'CMOS camera', detector: 'IMX455 CMOS',
                detectorKind: 'cmos', pixelScale: 0.62, fieldOfView: '40 x 27 arcmin',
                filters: ['johnsonB', 'johnsonV', 'sdssR', 'clear'], active: true }
        } }
    ],
    logic: [{ name: n('telescope', 'logic'), needs: { telescopes: { model: telescope },
        instrumentConfigs: { model: config } }, units: rules({
        telescopeFlow: statusFlow('telescopes', transitions(['operational', 'engineering', 'operational'],
            { operational: ['shutdown'], shutdown: ['operational', 'decommissioned'], engineering: ['decommissioned'] })),
        nameUnique: unique('telescopes', 'name', 'telescopes: a telescope of that name exists'),
        decommissionedMountsNothing: { when: { path: '$.data.instrumentConfigs.{id}.active',
            if: "$trigger === true && at(at($.data.telescopes, $.data.instrumentConfigs.{id}.telescope), 'status') === 'decommissioned'" },
            do: [{ command: 'reject', reason: 'instrumentConfigs: a decommissioned telescope mounts nothing' }] }
    }) }],
    patterns: [
        { name: n('telescope', 'telescope-list'), summary: 'Every telescope with its aperture, site, mount and status',
            purposes: ['telescope list', 'telescopes by aperture', 'which telescopes are operational'],
            ...tableScreen({ phone: 2, id: 'telescopes', title: 'Telescopes', records: '$.data.telescopes',
                add: 'Add telescope', cols: { name: 'Telescope', status: coded('Status', 'status', TELESCOPE_STATUS),
                    aperture: ['Aperture (m)', 'aperture', { align: 'end' }], siteName: 'Site', mount: 'Mount',
                    focalRatio: ['f/', 'focalRatio', { align: 'end' }] } }) },
        { name: n('telescope', 'site-map'), summary: 'Telescopes as pins on a map at their sites, beside the list',
            purposes: ['observatory map', 'where our telescopes are', 'sites of the network'],
            tree: { component: 'panel', _title: 'Sites', layout: grid(3), children: {
                map: map('$.data.telescopes', 'Telescopes', 0, -60, 2, { placement: { span: 2 } }),
                list: section('Telescopes', { table: miniTable('$.data.telescopes', { name: 'Telescope',
                    siteName: 'Site', aperture: ['Aperture (m)', { align: 'end' }] }) })
            } },
            params: { title: str('Sites', ['_title'], 'The heading'),
                telescopes: path('$.data.telescopes', ['children.map.<-markers', 'children.list.children.table.<-items'],
                    'The telescopes with lat and lng') },
            slots: {} },
        { name: n('telescope', 'instrument-cards'), summary: 'The instrument configurations as cards with detector and scale',
            purposes: ['instruments of the observatory', 'which camera is mounted', 'detectors and pixel scales'],
            tree: { component: 'panel', _title: 'Instruments', children: {
                cards: cardGrid('$.data.instrumentConfigs', { component: 'card', '<-_title': '$row.name',
                    '<-_subtitle': '$row.telescopeName', children: { terms: terms('$row', { detector: 'Detector',
                        detectorKind: codedTerm('Kind', DETECTOR), pixelScale: 'Pixel scale', fieldOfView: 'Field',
                        active: 'Mounted' }) } })
            } },
            params: { title: str('Instruments', ['_title'], 'The heading'),
                configs: path('$.data.instrumentConfigs', ['children.cards.<-records'], 'The instrument configurations') },
            slots: {} }
    ]
});

// ---- observation
const NIGHT_STATUS = { scheduled: 'Scheduled', observing: 'Observing', completed: 'Completed', weatheredOut: 'Weathered out' };
const QUALITY = { unchecked: 'Unchecked', good: 'Good', fair: 'Fair', poor: 'Poor', rejected: 'Rejected' };
const observation_ = bundle('observation', {
    title: 'Observing nights',
    sources: ['IVOA ObsCore (ideas: t_exptime, em_band, o_ucd)', 'FITS EXPTIME, AIRMASS, DATE-OBS keywords',
        'ESO night log (ideas)'],
    references: [
        { name: n('observation', 'night-status'), summary: 'Where an observing night is', values: values(NIGHT_STATUS) },
        { name: n('observation', 'exposure-quality'), summary: 'How usable an exposure is', values: values(QUALITY) }
    ],
    models: [
        { name: night, summary: 'An observing night on a telescope: the observer, conditions, hours open and status',
            purposes: ['observing calendar', 'night log', 'nights lost to weather', 'who observes when'],
            fields: { date: F.date('Night of', { required: true }), telescope: F.ref(telescope, 'Telescope', { required: true }),
                telescopeName: F.str('Telescope'), observer: F.str('Observer'), proposal: F.ref(proposal, 'Proposal'),
                title: F.str('Title'), moonIllumination: percent('Moon %'), weather: F.str('Weather'),
                hoursOpen: F.num('Hours open', { validators: { range: { min: 0, max: 14 } } }),
                exposureTime: F.num('Exposure time (s)', { default: 0,
                    description: 'The sum of the night’s exposure times, kept by the logic' }),
                status: F.code(n('observation', 'night-status'), 'Status', { default: 'scheduled' }) } },
        { name: exposure, summary: 'An exposure of a target in a band: its time, airmass, seeing and quality',
            purposes: ['exposures by band', 'seeing of each exposure', 'frames taken of a target', 'exposure log'],
            fields: { night: F.ref(night, 'Night', { required: true }), target: F.ref(target, 'Target', { required: true }),
                targetName: F.str('Target'), band: F.code(filter, 'Band', { required: true }),
                startAt: F.dt('Start', { required: true }),
                exposureTime: F.num('Exposure (s)', { required: true, validators: { range: { min: 0 } } }),
                airmass: F.num('Airmass', { validators: { range: { min: 1, max: 5 } } }),
                seeing: F.num('Seeing (arcsec)', { validators: { range: { min: 0 } } }),
                quality: F.code(n('observation', 'exposure-quality'), 'Quality', { default: 'unchecked' }),
                observation: F.ref(s('observation', 'observation'), 'Observation'), fileName: F.str('FITS file') } },
        { name: n('observation', 'exposure-summary'),
            summary: 'An exposure joined with its target, night and telescope: what, where, when and how good',
            purposes: ['exposures with their target and telescope', 'exposure log across telescopes',
                'frames of a target by night'],
            composes: { exposure: { model: exposure, dataset: n('observation', 'sample-exposures') },
                target: { model: target, dataset: n('target', 'sample-targets'), join: 'exposure.target' },
                night: { model: night, dataset: n('observation', 'sample-nights'), join: 'exposure.night' },
                telescope: { model: telescope, dataset: n('telescope', 'sample-telescopes'), join: 'night.telescope' } },
            fields: { targetName: { ...F.str('Target'), from: 'target.name' },
                targetType: { ...F.code(n('target', 'target-type'), 'Type'), from: 'target.type' },
                telescopeName: { ...F.str('Telescope'), from: 'telescope.name' },
                nightOf: { ...F.date('Night of'), from: 'night.date' }, observer: { ...F.str('Observer'), from: 'night.observer' },
                band: { ...F.code(filter, 'Band'), from: 'exposure.band' },
                exposureTime: { ...F.num('Exposure (s)'), from: 'exposure.exposureTime' },
                seeing: { ...F.num('Seeing (arcsec)'), from: 'exposure.seeing' },
                quality: { ...F.code(n('observation', 'exposure-quality'), 'Quality'), from: 'exposure.quality' } } }
    ],
    data: [
        { binding: 'nights', dataset: n('observation', 'sample-nights'), model: night, records: {
            n1201: { date: '2026-12-01', telescope: 'ridge2m', telescopeName: 'Ridge 2.0 m', observer: 'Maya Chen',
                proposal: 'p26b014', title: 'Transit of HD 209458 b', moonIllumination: 86, weather: 'Clear',
                hoursOpen: 7.5, exposureTime: 105, status: 'completed' },
            n1202: { date: '2026-12-02', telescope: 'ridge2m', telescopeName: 'Ridge 2.0 m', observer: 'Ravi Iyer',
                proposal: 'p26b021', title: 'Halpha of M33', moonIllumination: 78, weather: 'Thin cirrus',
                hoursOpen: 5, exposureTime: 1320, status: 'completed' },
            n1203: { date: '2026-12-03', telescope: 'ridge2m', telescopeName: 'Ridge 2.0 m', observer: 'Ravi Iyer',
                proposal: 'p26b021', title: 'Halpha of M31', moonIllumination: 68, weather: 'Overcast', hoursOpen: 0,
                status: 'weatheredOut' },
            n1205: { date: '2026-12-05', telescope: 'mesa60', telescopeName: 'Mesa 0.6 m', observer: 'Maya Chen',
                proposal: 'p26b014', title: 'WASP-12 b transit', moonIllumination: 47, status: 'scheduled' },
            n1209: { date: '2026-12-09', telescope: 'ridge2m', telescopeName: 'Ridge 2.0 m', observer: 'Lena Fox',
                title: 'Engineering: focus run', moonIllumination: 12, status: 'scheduled' }
        } },
        { binding: 'exposures', dataset: n('observation', 'sample-exposures'), model: exposure, records: {
            e1: { night: 'n1201', target: 'hd209458', targetName: 'HD 209458', band: 'sdssR',
                startAt: '2026-12-02T00:40:00Z', exposureTime: 30, airmass: 1.42, seeing: 0.9, quality: 'good',
                fileName: 'r2m.20261202.0041.fits' },
            e2: { night: 'n1201', target: 'hd209458', targetName: 'HD 209458', band: 'sdssR',
                startAt: '2026-12-02T01:40:00Z', exposureTime: 30, airmass: 1.58, seeing: 1.1, quality: 'good',
                fileName: 'r2m.20261202.0162.fits' },
            e3: { night: 'n1201', target: 'hd209458', targetName: 'HD 209458', band: 'sdssI',
                startAt: '2026-12-02T02:30:00Z', exposureTime: 45, airmass: 1.81, seeing: 1.3, quality: 'fair',
                fileName: 'r2m.20261202.0240.fits' },
            e4: { night: 'n1202', target: 'm33', targetName: 'M33', band: 'halpha', startAt: '2026-12-03T01:10:00Z',
                exposureTime: 600, airmass: 1.95, seeing: 1.8, quality: 'fair', fileName: 'r2m.20261203.0012.fits' },
            e5: { night: 'n1202', target: 'm33', targetName: 'M33', band: 'halpha', startAt: '2026-12-03T01:22:00Z',
                exposureTime: 600, airmass: 2.04, seeing: 2.6, quality: 'poor', fileName: 'r2m.20261203.0013.fits' },
            e6: { night: 'n1202', target: 'm33', targetName: 'M33', band: 'sdssR', startAt: '2026-12-03T01:35:00Z',
                exposureTime: 120, airmass: 2.12, seeing: 2.2, quality: 'fair', fileName: 'r2m.20261203.0014.fits' }
        } }
    ],
    logic: [{ name: n('observation', 'logic'), needs: { nights: { model: night }, exposures: { model: exposure } },
        units: rules({
            nightFlow: statusFlow('nights', transitions(['scheduled', 'observing', 'completed'],
                { scheduled: ['weatheredOut'], observing: ['weatheredOut'] })),
            poorSeeing: { when: { path: '$.data.exposures.{id}.seeing',
                if: "$trigger > 2.5 && $.data.exposures.{id}.quality === 'unchecked'" },
                do: [{ command: 'set', target: '$.data.exposures.{id}.quality', value: 'poor' }] },
            ...sumInto('nights', 'exposureTime', 'exposures', 'exposureTime', 'night'),
            weatheredHasNoHours: { when: { path: '$.data.nights.{id}.status', is: 'weatheredOut' },
                do: [{ command: 'set', target: '$.data.nights.{id}.hoursOpen', value: 0 }] }
        }) }],
    patterns: [
        { name: n('observation', 'night-calendar'), summary: 'Observing nights on a month calendar by telescope',
            purposes: ['observing calendar', 'who observes which night', 'scheduled nights this month'],
            tree: { component: 'panel', _title: 'Nights', children: {
                calendar: calendar('$.data.nights', 'date', 'title', '2026-12-01') } },
            params: { title: str('Nights', ['_title'], 'The heading'),
                nights: path('$.data.nights', ['children.calendar.<-records'], 'The observing nights') },
            slots: {} },
        { name: n('observation', 'exposure-log'), summary: 'Every exposure grouped by band with time, airmass and seeing',
            purposes: ['exposures by band', 'exposure log of a night', 'frames with poor seeing'],
            ...tableScreen({ phone: 2, id: 'exposures', title: 'Exposures', records: '$.data.exposures', add: false,
                cols: { targetName: 'Target', quality: coded('Quality', 'quality', QUALITY), startAt: 'Start',
                    exposureTime: ['Exposure (s)', 'exposureTime', { align: 'end', total: 'sum' }],
                    airmass: ['Airmass', 'airmass', { align: 'end' }], seeing: ['Seeing (")', 'seeing', { align: 'end' }],
                    fileName: 'File' }, extra: { groupBy: 'band' } }) },
        { name: n('observation', 'seeing-chart'), summary: 'Seeing and airmass of each exposure through the night, with totals',
            purposes: ['seeing through the night', 'conditions chart', 'exposure time by band'],
            tree: { component: 'panel', _title: 'Conditions', children: {
                totals: stats({ open: stat('Hours open', 12.5), exposures: stat('Exposures', 6),
                    seeing: stat('Median seeing (")', 1.55) }),
                chart: chart('line', '$.data.exposures', 'startAt', { seeing: 'Seeing (arcsec)', airmass: 'Airmass' },
                    { _title: 'Seeing and airmass' }),
                time: chart('bar', '$.data.exposures', 'band', { exposureTime: 'Exposure (s)' },
                    { _title: 'Exposure time by band', legend: 'none' })
            } },
            params: { title: str('Conditions', ['_title'], 'The heading'),
                exposures: path('$.data.exposures', ['children.chart.<-records', 'children.time.<-records'],
                    'The exposures') },
            slots: {} },
        { name: n('observation', 'night-log'), summary: 'One night: its conditions beside the exposures taken',
            purposes: ['night log', 'what was observed on a night', 'conditions of a night'],
            tree: { component: 'panel', '<-_title': '$.data.nights.n1201.title', layout: grid(3), children: {
                about: section('Night', { terms: terms('$.data.nights.n1201', { date: 'Night of',
                    telescopeName: 'Telescope', observer: 'Observer', weather: 'Weather', moonIllumination: 'Moon %',
                    hoursOpen: 'Hours open', exposureTime: ['Exposure time (s)', { format: 'number' }],
                    status: codedTerm('Status', NIGHT_STATUS) }) }),
                frames: section('Exposures', { table: miniTable('$.data.exposures', { targetName: 'Target',
                    band: ['Band', { options: { sdssR: { _label: 'r' }, sdssI: { _label: 'i' }, halpha: { _label: 'H-alpha' } } }],
                    exposureTime: ['Exp (s)', { align: 'end' }], seeing: ['Seeing', { align: 'end' }],
                    quality: ['Quality', { hideBelow: 'sm' }] }, { where: { night: 'n1201' } }) }, { placement: { span: 2 } })
            } },
            params: { night: path('$.data.nights.n1201', ['children.about.children.terms.<-record'], 'The night shown') },
            slots: {} }
    ]
});

// ---- proposal
const PROPOSAL_STATUS = { draft: 'Draft', submitted: 'Submitted', underReview: 'Under review', accepted: 'Accepted',
    rejected: 'Rejected', completed: 'Completed' };
const SEMESTER = { s2026a: '2026A', s2026b: '2026B', s2027a: '2027A' };
const GRADE = { gradeA: 'A', gradeB: 'B', gradeC: 'C' };
const proposal_ = bundle('proposal', {
    title: 'Observing proposals',
    sources: ['NOIRLab and ESO proposal and time allocation process (ideas)', 'IVOA ObsCore proposal_id (ideas)'],
    references: [
        { name: n('proposal', 'proposal-status'), summary: 'Where a proposal is in review', values: values(PROPOSAL_STATUS) },
        { name: n('proposal', 'semester'), summary: 'Observing semesters time is allocated in', values: values(SEMESTER) },
        { name: n('proposal', 'grade'), summary: 'The grade a time allocation committee gave', values: values(GRADE) }
    ],
    models: [
        { name: proposal, summary: 'An observing proposal: its PI, science case, requested hours and semester',
            purposes: ['observing proposals', 'proposals under review', 'hours requested by semester',
                'who is the PI of a program'],
            fields: { code: F.str('Code', { required: true }), title: F.str('Title', { required: true }),
                pi: F.ref(PARTY, 'PI'), piName: F.str('PI'),
                piEmail: F.str('PI email', { sensitive: true, description: 'Personal contact: kept on the authority' }),
                coInvestigators: F.str('Co-investigators'), abstract: F.str('Abstract'),
                semester: F.code(n('proposal', 'semester'), 'Semester', { required: true }),
                telescope: F.ref(telescope, 'Telescope'),
                requestedHours: F.num('Requested hours', { required: true, validators: { range: { min: 0 } } }),
                allocatedHours: F.num('Allocated hours', { default: 0,
                    description: 'The sum of the proposal’s time allocations, kept by the logic' }),
                investigation: F.ref(s('investigation', 'investigation'), 'Investigation'),
                submittedOn: F.date('Submitted on'),
                status: F.code(n('proposal', 'proposal-status'), 'Status', { default: 'draft' }) } },
        { name: allocation, summary: 'Hours a proposal was allocated on a telescope in a semester, and how many are used',
            purposes: ['time allocation per semester', 'hours used of an allocation', 'allocated against used time'],
            fields: { proposal: F.ref(proposal, 'Proposal', { required: true }), proposalCode: F.str('Proposal'),
                semester: F.code(n('proposal', 'semester'), 'Semester', { required: true }),
                telescope: F.ref(telescope, 'Telescope'), telescopeName: F.str('Telescope'),
                grade: F.code(n('proposal', 'grade'), 'Grade'),
                allocatedHours: F.num('Allocated hours', { required: true, validators: { range: { min: 0 } } }),
                usedHours: F.num('Used hours', { default: 0, validators: { range: { min: 0 } } }) } }
    ],
    data: [
        { binding: 'proposals', dataset: n('proposal', 'sample-proposals'), model: proposal, records: {
            p26b014: { code: '2026B-014', title: 'Transit timing of hot Jupiters', piName: 'Maya Chen',
                coInvestigators: 'Lena Fox, Sam Ortiz', semester: 's2026b', telescope: 'ridge2m', requestedHours: 24,
                allocatedHours: 28, submittedOn: '2026-04-01', status: 'accepted' },
            p26b021: { code: '2026B-021', title: 'Star formation in Local Group spirals', piName: 'Ravi Iyer',
                semester: 's2026b', telescope: 'ridge2m', requestedHours: 40, allocatedHours: 28,
                submittedOn: '2026-04-01', status: 'accepted' },
            p27a003: { code: '2027A-003', title: 'Eclipse timing of Algol-type binaries', piName: 'Sam Ortiz',
                semester: 's2027a', telescope: 'mesa60', requestedHours: 18, submittedOn: '2026-10-01',
                status: 'underReview' },
            p27a009: { code: '2027A-009', title: 'Near-Earth asteroid light curves', piName: 'Chloé Martin',
                semester: 's2027a', telescope: 'mesa60', requestedHours: 30, submittedOn: '2026-10-01',
                status: 'submitted' },
            p27a012: { code: '2027A-012', title: 'Halpha survey of nearby dwarfs', piName: 'Ravi Iyer',
                semester: 's2027a', telescope: 'ridge2m', requestedHours: 36, status: 'draft' }
        } },
        { binding: 'allocations', dataset: n('proposal', 'sample-allocations'), model: allocation, records: {
            al1: { proposal: 'p26b014', proposalCode: '2026B-014', semester: 's2026b', telescope: 'ridge2m',
                telescopeName: 'Ridge 2.0 m', grade: 'gradeA', allocatedHours: 20, usedHours: 14.5 },
            al2: { proposal: 'p26b021', proposalCode: '2026B-021', semester: 's2026b', telescope: 'ridge2m',
                telescopeName: 'Ridge 2.0 m', grade: 'gradeB', allocatedHours: 28, usedHours: 9 },
            al3: { proposal: 'p26b014', proposalCode: '2026B-014', semester: 's2026b', telescope: 'mesa60',
                telescopeName: 'Mesa 0.6 m', grade: 'gradeA', allocatedHours: 8, usedHours: 0 }
        } }
    ],
    logic: [{ name: n('proposal', 'logic'), needs: { proposals: { model: proposal }, allocations: { model: allocation } },
        units: rules({
            proposalFlow: statusFlow('proposals', transitions(['draft', 'submitted', 'underReview', 'accepted', 'completed'],
                { underReview: ['rejected'], submitted: ['draft'] })),
            codeUnique: unique('proposals', 'code', 'proposals: the code is taken'),
            submittedOn: stampOn('proposals', 'submitted', 'submittedOn'),
            ...sumInto('proposals', 'allocatedHours', 'allocations', 'allocatedHours', 'proposal'),
            usedWithinAllocation: notAbove('allocations', 'usedHours', 'allocatedHours',
                'allocations: more hours used than allocated')
        }) }],
    patterns: [
        { name: n('proposal', 'proposal-board'), summary: 'Proposals in a column per status from draft to accepted',
            purposes: ['proposal review board', 'proposals by status', 'time allocation committee'],
            tree: { component: 'panel', _title: 'Proposals', children: {
                board: board('$.data.proposals', 'status', { draft: 'Draft', submitted: 'Submitted',
                    underReview: 'Under review', accepted: 'Accepted', rejected: 'Rejected' },
                { '<-_title': '$row.code', '<-_subtitle': '$row.title' }, { labelField: 'code' }) } },
            params: { title: str('Proposals', ['_title'], 'The heading'),
                proposals: path('$.data.proposals', ['children.board.<-records'], 'The proposals') },
            slots: {} },
        { name: n('proposal', 'proposal-list'), summary: 'Every proposal with its PI, semester, hours and status',
            purposes: ['list of proposals', 'hours requested per proposal', 'proposals of a semester'],
            ...tableScreen({ phone: 2, id: 'proposals', title: 'Proposals', records: '$.data.proposals',
                add: 'New proposal', cols: { code: 'Code', status: coded('Status', 'status', PROPOSAL_STATUS),
                    title: 'Title', piName: 'PI', semester: coded('Semester', 'semester', SEMESTER),
                    requestedHours: ['Hours', 'requestedHours', { align: 'end', total: 'sum' }] },
                extra: { groupBy: 'semester' } }) },
        { name: n('proposal', 'allocation-chart'), summary: 'Hours allocated against hours used per allocation, with totals',
            purposes: ['allocated and used time', 'time allocation by semester', 'programs behind on their hours'],
            tree: { component: 'panel', _title: 'Time allocation 2026B', children: {
                totals: stats({ allocated: stat('Allocated hours', 56), used: stat('Used hours', 23.5),
                    programs: stat('Programs', 2) }),
                chart: chart('bar', '$.data.allocations', 'proposalCode', { allocatedHours: 'Allocated',
                    usedHours: 'Used' }, { _title: 'Hours by allocation' }),
                table: miniTable('$.data.allocations', { proposalCode: 'Proposal', telescopeName: 'Telescope',
                    grade: ['Grade', { options: { gradeA: { _label: 'A' }, gradeB: { _label: 'B' },
                        gradeC: { _label: 'C' } } }],
                    allocatedHours: ['Allocated', { align: 'end' }], usedHours: ['Used', { align: 'end' }] })
            } },
            params: { title: str('Time allocation 2026B', ['_title'], 'The heading'),
                allocations: path('$.data.allocations', ['children.chart.<-records', 'children.table.<-items'],
                    'The time allocations') },
            slots: {} },
        { name: n('proposal', 'proposal-detail'), summary: 'One proposal: its PI and hours beside its abstract and allocations',
            purposes: ['proposal page', 'science case of a proposal', 'allocations of a program'],
            tree: { component: 'panel', '<-_title': '$.data.proposals.p26b014.title', layout: grid(3), children: {
                about: section('Proposal', { terms: terms('$.data.proposals.p26b014', { code: 'Code', piName: 'PI',
                    coInvestigators: 'Co-investigators', semester: codedTerm('Semester', SEMESTER),
                    requestedHours: 'Requested hours', allocatedHours: 'Allocated hours', submittedOn: 'Submitted',
                    status: codedTerm('Status', PROPOSAL_STATUS) }) }),
                time: section('Allocations', { table: miniTable('$.data.allocations', { telescopeName: 'Telescope',
                    allocatedHours: ['Allocated', { align: 'end' }], usedHours: ['Used', { align: 'end' }] },
                    { where: { proposal: 'p26b014' } }) }, { placement: { span: 2 } })
            } },
            params: { proposal: path('$.data.proposals.p26b014', ['children.about.children.terms.<-record'],
                'The proposal shown') },
            slots: {} }
    ]
});

export const bundles = [target_, telescope_, observation_, proposal_];
