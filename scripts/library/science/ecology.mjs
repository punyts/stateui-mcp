// The `science.ecology` vertical (statenet-library.md, "Science verticals"): survey campaigns and their dated visits,
// transects and plots laid out at a site, and the species counted on each visit with an abundance index per species and
// season. Counts become Darwin Core occurrences; the terms follow Darwin Core's Event and the Ecological Metadata
// Language's sampling ideas.
import { vertical, s, F, values, PLACE, rules, grid, section, terms, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, keep, unique, notAbove, percent, stat, stats, cardGrid, coded, codedTerm, chart, board,
    calendar, map, miniTable, options, sumInto } from './shared.mjs';

const { n, bundle } = vertical('ecology');
const campaign = n('survey', 'campaign');
const visit = n('survey', 'visit');
const transect = n('transect', 'transect');
const segment = n('transect', 'segment');
const plot = n('plot', 'plot');
const plotVisit = n('plot', 'plot-visit');
const speciesCount = n('abundance', 'species-count');
const abundanceIndex = n('abundance', 'abundance-index');
const taxon = s('taxon', 'taxon');

// ---- survey
const METHOD = { pointCount: 'Point count', transectWalk: 'Transect walk', quadrat: 'Quadrat', electrofishing:
    'Electrofishing', cameraTrap: 'Camera trap' };
const CAMPAIGN_STATUS = { planned: 'Planned', active: 'Active', completed: 'Completed', cancelled: 'Cancelled' };
const VISIT_STATUS = { planned: 'Planned', inField: 'In the field', recorded: 'Recorded', verified: 'Verified',
    cancelled: 'Cancelled' };
const survey_ = bundle('survey', {
    title: 'Surveys',
    sources: ['Darwin Core Event terms (CC BY 4.0, terms)', 'Ecological Metadata Language sampling (ideas)'],
    references: [
        { name: n('survey', 'survey-method'), summary: 'How a survey counts what it finds', values: values(METHOD) },
        { name: n('survey', 'campaign-status'), summary: 'Where a survey campaign is', values: values(CAMPAIGN_STATUS) },
        { name: n('survey', 'visit-status'), summary: 'Where a survey visit is, from planned to verified',
            values: values(VISIT_STATUS) }
    ],
    models: [
        { name: campaign, summary: 'A survey campaign: its site, method, season, lead and the investigation it serves',
            purposes: ['survey campaigns of a site', 'monitoring programme', 'field season plan', 'surveys by method'],
            fields: { name: F.str('Name', { required: true }), investigation: F.ref(s('investigation', 'investigation'),
                'Investigation'), site: F.ref(PLACE, 'Site'), siteName: F.str('Site'),
                method: F.code(n('survey', 'survey-method'), 'Method', { required: true }),
                protocol: F.ref(s('protocol', 'protocol'), 'Protocol'), lead: F.str('Lead'),
                startOn: F.date('Starts'), endOn: F.date('Ends'), plannedVisits: F.int('Planned visits', { default: 0 }),
                status: F.code(n('survey', 'campaign-status'), 'Status', { default: 'planned' }) } },
        { name: visit, summary: 'A visit of a campaign to its site on a date: who went, the weather and what was done',
            purposes: ['survey visits by date', 'who surveyed when', 'field visit log', 'visits still to verify'],
            fields: { campaign: F.ref(campaign, 'Campaign', { required: true }), campaignName: F.str('Campaign'),
                date: F.date('Date', { required: true }), startTime: F.str('Start', { validators: { pattern:
                    '^[0-2][0-9]:[0-5][0-9]$' } }), observers: F.str('Observers'),
                observerCount: F.int('Observers', { default: 1, validators: { range: { min: 0 } } }),
                weather: F.str('Weather'), siteName: F.str('Site'), note: F.str('Note'),
                status: F.code(n('survey', 'visit-status'), 'Status', { default: 'planned' }) } }
    ],
    data: [
        { binding: 'surveyCampaigns', dataset: n('survey', 'sample-campaigns'), model: campaign, records: {
            luneFish: { name: 'Lune juvenile salmonids 2026', siteName: 'River Lune', method: 'electrofishing',
                lead: 'Ana Ruiz', startOn: '2026-09-01', endOn: '2026-12-15', plannedVisits: 6, status: 'active' },
            bankOaks: { name: 'Bank woodland regeneration', siteName: 'Bank woodland', method: 'quadrat',
                lead: 'Chen Li', startOn: '2026-10-01', endOn: '2026-12-20', plannedVisits: 4, status: 'active' },
            upperValley: { name: 'Upper valley baseline', siteName: 'Upper valley', method: 'transectWalk',
                lead: 'Ben Okafor', startOn: '2027-03-01', endOn: '2027-06-30', plannedVisits: 8, status: 'planned' }
        } },
        { binding: 'surveyVisits', dataset: n('survey', 'sample-visits'), model: visit, records: {
            v1: { campaign: 'luneFish', campaignName: 'Lune juvenile salmonids 2026', date: '2026-11-12',
                startTime: '09:00', observers: 'Ana Ruiz, Chen Li', observerCount: 2, weather: 'Overcast, 8 °C',
                siteName: 'River Lune', status: 'verified' },
            v2: { campaign: 'bankOaks', campaignName: 'Bank woodland regeneration', date: '2026-11-18',
                startTime: '10:30', observers: 'Chen Li', observerCount: 1, weather: 'Dry, light wind',
                siteName: 'Bank woodland', status: 'recorded' },
            v3: { campaign: 'luneFish', campaignName: 'Lune juvenile salmonids 2026', date: '2026-11-26',
                startTime: '09:15', observers: 'Ana Ruiz, Ben Okafor', observerCount: 2, weather: 'Rain, high flow',
                siteName: 'River Lune', status: 'recorded', note: 'Lower reach only; the weir pool was too deep' },
            v4: { campaign: 'bankOaks', campaignName: 'Bank woodland regeneration', date: '2026-12-03',
                startTime: '10:00', observers: 'Chen Li, Ben Okafor', observerCount: 2, siteName: 'Bank woodland',
                status: 'inField' },
            v5: { campaign: 'luneFish', campaignName: 'Lune juvenile salmonids 2026', date: '2026-12-10',
                startTime: '09:00', observers: 'Ana Ruiz', observerCount: 1, siteName: 'River Lune', status: 'planned' }
        } }
    ],
    logic: [{ name: n('survey', 'logic'), needs: { surveyCampaigns: { model: campaign }, surveyVisits: { model: visit } },
        units: rules({
            campaignFlow: statusFlow('surveyCampaigns', transitions(['planned', 'active', 'completed'],
                { planned: ['cancelled'], active: ['cancelled'] })),
            visitFlow: statusFlow('surveyVisits', transitions(['planned', 'inField', 'recorded', 'verified'],
                { planned: ['cancelled'], recorded: ['inField'] })),
            ...datesOrdered('surveyCampaigns', 'startOn', 'endOn'),
            nameUnique: unique('surveyCampaigns', 'name', 'surveyCampaigns: a campaign of that name exists')
        }) }],
    patterns: [
        { name: n('survey', 'campaign-list'), summary: 'Every survey campaign with its site, method, dates and status',
            purposes: ['list of survey campaigns', 'monitoring programmes by site', 'campaigns this season'],
            ...tableScreen({ phone: 2, id: 'surveyCampaigns', title: 'Campaigns', records: '$.data.surveyCampaigns',
                add: 'New campaign', cols: { name: 'Campaign', status: coded('Status', 'status', CAMPAIGN_STATUS),
                    siteName: 'Site', method: coded('Method', 'method', METHOD), lead: 'Lead', startOn: 'Starts',
                    endOn: 'Ends' } }) },
        { name: n('survey', 'visit-board'), summary: 'Survey visits in a column per status, from planned to verified',
            purposes: ['visits to verify', 'survey visit board', 'field work by status'],
            tree: { component: 'panel', _title: 'Visits', children: {
                board: board('$.data.surveyVisits', 'status', { planned: 'Planned', inField: 'In the field',
                    recorded: 'Recorded', verified: 'Verified' }, { '<-_title': '$row.date',
                    '<-_subtitle': '$row.campaignName' }, { labelField: 'campaignName' }) } },
            params: { title: str('Visits', ['_title'], 'The heading'),
                visits: path('$.data.surveyVisits', ['children.board.<-records'], 'The survey visits') },
            slots: {} },
        { name: n('survey', 'survey-calendar'), summary: 'Survey visits on a month calendar by campaign',
            purposes: ['survey calendar', 'when the next visit is', 'field days this month'],
            tree: { component: 'panel', _title: 'Survey calendar', children: {
                calendar: calendar('$.data.surveyVisits', 'date', 'campaignName', '2026-11-01') } },
            params: { title: str('Survey calendar', ['_title'], 'The heading'),
                visits: path('$.data.surveyVisits', ['children.calendar.<-records'], 'The survey visits') },
            slots: {} },
        { name: n('survey', 'campaign-detail'), summary: 'One campaign: its method and dates beside its visits',
            purposes: ['campaign detail', 'visits of a campaign', 'survey campaign record'],
            tree: { component: 'panel', '<-_title': '$.data.surveyCampaigns.luneFish.name', layout: grid(3), children: {
                about: section('Campaign', { terms: terms('$.data.surveyCampaigns.luneFish', { siteName: 'Site',
                    method: codedTerm('Method', METHOD), lead: 'Lead', startOn: 'Starts', endOn: 'Ends',
                    plannedVisits: 'Planned visits', status: codedTerm('Status', CAMPAIGN_STATUS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'visits', children: {
                    visits: miniTable('$.data.surveyVisits', { date: 'Date', observers: 'Observers',
                        weather: ['Weather', { hideBelow: 'sm' }], status: ['Status', { options: options(VISIT_STATUS) }] },
                    { where: { campaign: 'luneFish' }, placement: { _tab: 'Visits' } })
                } }
            } },
            params: { campaign: path('$.data.surveyCampaigns.luneFish', ['children.about.children.terms.<-record'],
                'The campaign shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: counts, plots, transects' } } }
    ]
});

// ---- transect
const HABITAT = { river: 'River channel', riparian: 'Riparian strip', woodland: 'Broadleaf woodland',
    grassland: 'Grassland', heath: 'Heath', wetland: 'Wetland' };
const TRANSECT_STATUS = { active: 'Active', suspended: 'Suspended', retired: 'Retired' };
const transect_ = bundle('transect', {
    title: 'Transects',
    sources: ['UK Butterfly Monitoring Scheme transect method (ideas)', 'Darwin Core samplingProtocol (CC BY 4.0, terms)'],
    references: [
        { name: n('transect', 'habitat'), summary: 'Broad habitats a transect or plot crosses', values: values(HABITAT) },
        { name: n('transect', 'transect-status'), summary: 'Whether a transect is still walked',
            values: values(TRANSECT_STATUS) }
    ],
    models: [
        { name: transect, summary: 'A fixed line walked on every visit: its start and end coordinates and length',
            purposes: ['survey transects of a site', 'transect start and end points', 'transects on a map',
                'length of each transect'],
            fields: { code: F.str('Code', { required: true }), name: F.str('Name'), campaign: F.ref(campaign, 'Campaign'),
                startLat: F.num('Start latitude', { validators: { range: { min: -90, max: 90 } } }),
                startLng: F.num('Start longitude', { validators: { range: { min: -180, max: 180 } } }),
                endLat: F.num('End latitude', { validators: { range: { min: -90, max: 90 } } }),
                endLng: F.num('End longitude', { validators: { range: { min: -180, max: 180 } } }),
                lat: F.num('Latitude', { description: 'Where the transect is pinned on a map: its start' }),
                lng: F.num('Longitude', { description: 'Where the transect is pinned on a map: its start' }),
                lengthM: F.num('Length (m)', { required: true, validators: { range: { min: 0 } } }),
                habitat: F.code(n('transect', 'habitat'), 'Habitat'),
                status: F.code(n('transect', 'transect-status'), 'Status', { default: 'active' }) } },
        { name: segment, summary: 'A stretch of a transect from one distance to another, with its habitat',
            purposes: ['transect sections', 'habitat along a transect', 'segments by distance'],
            fields: { transect: F.ref(transect, 'Transect', { required: true }), transectCode: F.str('Transect'),
                label: F.str('Label', { required: true }), fromM: F.num('From (m)', { required: true }),
                toM: F.num('To (m)', { required: true }), lengthM: F.num('Length (m)'),
                habitat: F.code(n('transect', 'habitat'), 'Habitat'), note: F.str('Note') } }
    ],
    data: [
        { binding: 'transects', dataset: n('transect', 'sample-transects'), model: transect, records: {
            lowerReach: { code: 'LUN-T1', name: 'Lower reach', campaign: 'luneFish', startLat: 54.048, startLng: -2.806,
                endLat: 54.051, endLng: -2.799, lat: 54.048, lng: -2.806, lengthM: 540, habitat: 'river',
                status: 'active' },
            weirReach: { code: 'LUN-T2', name: 'Weir reach', campaign: 'luneFish', startLat: 54.068, startLng: -2.756,
                endLat: 54.071, endLng: -2.748, lat: 54.068, lng: -2.756, lengthM: 610, habitat: 'river',
                status: 'active' },
            bankEdge: { code: 'BNK-T1', name: 'Woodland edge', campaign: 'bankOaks', startLat: 54.099,
                startLng: -2.704, endLat: 54.102, endLng: -2.699, lat: 54.099, lng: -2.704, lengthM: 420,
                habitat: 'woodland', status: 'active' },
            upperRidge: { code: 'UPV-T1', name: 'Upper ridge', startLat: 54.198, startLng: -2.604, endLat: 54.203,
                endLng: -2.596, lat: 54.198, lng: -2.604, lengthM: 760, habitat: 'heath', status: 'suspended' }
        } },
        { binding: 'transectSegments', dataset: n('transect', 'sample-segments'), model: segment, records: {
            t1s1: { transect: 'lowerReach', transectCode: 'LUN-T1', label: 'Riffle', fromM: 0, toM: 180, lengthM: 180,
                habitat: 'river' },
            t1s2: { transect: 'lowerReach', transectCode: 'LUN-T1', label: 'Glide', fromM: 180, toM: 390,
                lengthM: 210, habitat: 'river' },
            t1s3: { transect: 'lowerReach', transectCode: 'LUN-T1', label: 'Alder bank', fromM: 390, toM: 540,
                lengthM: 150, habitat: 'riparian', note: 'Undercut bank, roots in the water' },
            b1s1: { transect: 'bankEdge', transectCode: 'BNK-T1', label: 'Oak edge', fromM: 0, toM: 260, lengthM: 260,
                habitat: 'woodland' }
        } }
    ],
    logic: [{ name: n('transect', 'logic'), needs: { transects: { model: transect },
        transectSegments: { model: segment } }, units: rules({
        transectFlow: statusFlow('transects', transitions(['active', 'suspended', 'active'],
            { active: ['retired'], suspended: ['retired'] })),
        codeUnique: unique('transects', 'code', 'transects: a transect of that code exists'),
        fromNotPastTo: notAbove('transectSegments', 'fromM', 'toM', 'transectSegments: a segment starts before it ends'),
        ...keep('transectSegments', 'lengthM',
            'round($.data.transectSegments.{id}.toM - $.data.transectSegments.{id}.fromM, 1)',
            ['fromM', 'toM'])
    }) }],
    patterns: [
        { name: n('transect', 'transect-list'), summary: 'Every transect with its code, habitat, length and status',
            purposes: ['list of transects', 'transects by habitat', 'total length walked'],
            ...tableScreen({ phone: 2, id: 'transects', title: 'Transects', records: '$.data.transects',
                add: 'New transect', cols: { code: 'Code', status: coded('Status', 'status', TRANSECT_STATUS),
                    name: 'Name', habitat: coded('Habitat', 'habitat', HABITAT),
                    lengthM: ['Length (m)', 'lengthM', { align: 'end', total: 'sum' }] } }) },
        { name: n('transect', 'transect-map'), summary: 'Transects pinned at their start on a map beside their lengths',
            purposes: ['transects on a map', 'where each transect starts', 'survey layout of a site'],
            tree: { component: 'panel', _title: 'Transect map', layout: grid(3), children: {
                map: map('$.data.transects', 'Transects', 54.1, -2.72, 10, { placement: { span: 2 } }),
                list: miniTable('$.data.transects', { code: 'Code', lengthM: ['Length (m)', { align: 'end' }] })
            } },
            params: { title: str('Transect map', ['_title'], 'The heading'),
                transects: path('$.data.transects', ['children.map.<-markers', 'children.list.<-items'],
                    'The transects with lat and lng') },
            slots: {} },
        { name: n('transect', 'transect-detail'), summary: 'One transect: its ends and length beside its segments',
            purposes: ['transect detail', 'segments of a transect', 'start and end of a transect'],
            tree: { component: 'panel', '<-_title': '$.data.transects.lowerReach.name', layout: grid(3), children: {
                about: section('Transect', { terms: terms('$.data.transects.lowerReach', { code: 'Code',
                    startLat: 'Start latitude', startLng: 'Start longitude', endLat: 'End latitude',
                    endLng: 'End longitude', lengthM: 'Length (m)', habitat: codedTerm('Habitat', HABITAT),
                    status: codedTerm('Status', TRANSECT_STATUS) }) }),
                segments: section('Segments', { table: miniTable('$.data.transectSegments', { label: 'Segment',
                    fromM: ['From (m)', { align: 'end' }], toM: ['To (m)', { align: 'end' }],
                    habitat: ['Habitat', { options: options(HABITAT), hideBelow: 'sm' }] }, { where: { transect: 'lowerReach' } }) },
                { placement: { span: 2 } })
            } },
            params: { transect: path('$.data.transects.lowerReach', ['children.about.children.terms.<-record'],
                'The transect shown') },
            slots: {} }
    ]
});

// ---- plot
const SHAPE = { square: 'Square', rectangle: 'Rectangle', circle: 'Circle' };
const COVER = { trace: 'Under 1%', sparse: '1 to 5%', low: '5 to 25%', medium: '25 to 50%', high: '50 to 75%',
    dense: '75 to 100%' };
const PLOT_STATUS = { active: 'Active', resting: 'Resting', lost: 'Lost' };
const plot_ = bundle('plot', {
    title: 'Plots',
    sources: ['National Vegetation Classification quadrat method (ideas)', 'Braun-Blanquet cover classes (ideas)'],
    references: [
        { name: n('plot', 'plot-shape'), summary: 'Shapes of a plot or quadrat', values: values(SHAPE) },
        { name: n('plot', 'cover-class'), summary: 'Classes of ground cover, by share of the plot', values: values(COVER) },
        { name: n('plot', 'plot-status'), summary: 'Whether a plot is still recorded', values: values(PLOT_STATUS) }
    ],
    models: [
        { name: plot, summary: 'A permanent plot or quadrat: its area, shape, habitat and where it lies',
            purposes: ['vegetation plots', 'quadrats of a survey', 'plots on a map', 'plot area and habitat'],
            fields: { code: F.str('Code', { required: true }), campaign: F.ref(campaign, 'Campaign'),
                transect: F.ref(transect, 'On transect'), areaM2: F.num('Area (m²)', { required: true,
                    validators: { range: { min: 0 } } }), shape: F.code(n('plot', 'plot-shape'), 'Shape',
                    { default: 'square' }), habitat: F.code(n('transect', 'habitat'), 'Habitat'),
                lat: F.num('Latitude', { validators: { range: { min: -90, max: 90 } } }),
                lng: F.num('Longitude', { validators: { range: { min: -180, max: 180 } } }),
                markedBy: F.str('Marked by', { description: 'The corner post or tag that finds the plot again' }),
                status: F.code(n('plot', 'plot-status'), 'Status', { default: 'active' }) } },
        { name: plotVisit, summary: 'A plot recorded on a survey visit: cover of vegetation, bare ground and litter',
            purposes: ['cover estimates per plot', 'plot recording sheet', 'vegetation cover over time'],
            fields: { plot: F.ref(plot, 'Plot', { required: true }), plotCode: F.str('Plot'),
                visit: F.ref(visit, 'Visit'), date: F.date('Date', { required: true }), recorder: F.str('Recorder'),
                vegetationCover: percent('Vegetation %'), bareGround: percent('Bare ground %'),
                litter: percent('Litter %'), canopyCover: percent('Canopy %'),
                coverClass: F.code(n('plot', 'cover-class'), 'Cover class'),
                heightCm: F.num('Sward height (cm)', { validators: { range: { min: 0 } } }),
                taxa: F.int('Taxa recorded', { validators: { range: { min: 0 } } }), note: F.str('Note') } },
        { name: n('plot', 'plot-visit-summary'),
            summary: 'A plot visit joined with its plot and campaign: plot code, habitat, date, cover and taxa recorded',
            purposes: ['plot visits with their plot', 'cover and taxa per plot visit', 'plot recording summary'],
            composes: { plotVisit: { model: plotVisit, dataset: n('plot', 'sample-plot-visits') },
                plot: { model: plot, dataset: n('plot', 'sample-plots'), join: 'plotVisit.plot' },
                visit: { model: visit, dataset: n('survey', 'sample-visits'), join: 'plotVisit.visit' },
                campaign: { model: campaign, dataset: n('survey', 'sample-campaigns'), join: 'visit.campaign' } },
            fields: { plotCode: { ...F.str('Plot'), from: 'plot.code' },
                habitat: { ...F.code(n('transect', 'habitat'), 'Habitat'), from: 'plot.habitat' },
                areaM2: { ...F.num('Area (m²)'), from: 'plot.areaM2' }, date: { ...F.date('Date'), from: 'plotVisit.date' },
                campaignName: { ...F.str('Campaign'), from: 'campaign.name' },
                recorder: { ...F.str('Recorder'), from: 'plotVisit.recorder' },
                vegetationCover: { ...F.num('Vegetation %'), from: 'plotVisit.vegetationCover' },
                taxa: { ...F.int('Taxa recorded'), from: 'plotVisit.taxa' } } }
    ],
    data: [
        { binding: 'plots', dataset: n('plot', 'sample-plots'), model: plot, records: {
            bankQ1: { code: 'BNK-Q1', campaign: 'bankOaks', transect: 'bankEdge', areaM2: 100, shape: 'square',
                habitat: 'woodland', lat: 54.1, lng: -2.703, markedBy: 'Steel post, tag 41', status: 'active' },
            bankQ2: { code: 'BNK-Q2', campaign: 'bankOaks', transect: 'bankEdge', areaM2: 100, shape: 'square',
                habitat: 'woodland', lat: 54.101, lng: -2.701, markedBy: 'Steel post, tag 42', status: 'active' },
            bankQ3: { code: 'BNK-Q3', campaign: 'bankOaks', areaM2: 25, shape: 'square', habitat: 'grassland',
                lat: 54.103, lng: -2.698, status: 'active' },
            riverR1: { code: 'LUN-R1', campaign: 'luneFish', transect: 'lowerReach', areaM2: 50, shape: 'rectangle',
                habitat: 'riparian', lat: 54.05, lng: -2.801, status: 'resting' }
        } },
        { binding: 'plotVisits', dataset: n('plot', 'sample-plot-visits'), model: plotVisit, records: {
            pv1: { plot: 'bankQ1', plotCode: 'BNK-Q1', visit: 'v2', date: '2026-11-18', recorder: 'Chen Li',
                vegetationCover: 62, bareGround: 8, litter: 30, canopyCover: 70, coverClass: 'high', heightCm: 18, taxa: 9 },
            pv2: { plot: 'bankQ2', plotCode: 'BNK-Q2', visit: 'v2', date: '2026-11-18', recorder: 'Chen Li',
                vegetationCover: 41, bareGround: 15, litter: 44, canopyCover: 85, coverClass: 'medium', heightCm: 12, taxa: 6 },
            pv3: { plot: 'bankQ3', plotCode: 'BNK-Q3', visit: 'v2', date: '2026-11-18', recorder: 'Chen Li',
                vegetationCover: 88, bareGround: 4, litter: 8, canopyCover: 5, coverClass: 'dense', heightCm: 24, taxa: 14,
                note: 'Two oak seedlings in the north-east corner' },
            pv4: { plot: 'riverR1', plotCode: 'LUN-R1', visit: 'v1', date: '2026-11-12', recorder: 'Ana Ruiz',
                vegetationCover: 35, bareGround: 40, litter: 25, canopyCover: 55, coverClass: 'medium', heightCm: 30, taxa: 7 }
        } }
    ],
    logic: [{ name: n('plot', 'logic'), needs: { plots: { model: plot }, plotVisits: { model: plotVisit } },
        units: rules({
            plotFlow: statusFlow('plots', transitions(['active', 'resting', 'active'], { active: ['lost'],
                resting: ['lost'] })),
            codeUnique: unique('plots', 'code', 'plots: a plot of that code exists'),
            coverWithinPlot: { when: { path: '$.data.plotVisits.{id}.bareGround',
                if: '$trigger !== undefined && $.data.plotVisits.{id}.vegetationCover !== undefined'
                    + ' && $trigger + $.data.plotVisits.{id}.vegetationCover > 100' },
                do: [{ command: 'reject',
                    reason: 'plotVisits: vegetation and bare ground cover no more than the plot' }] }
        }) }],
    patterns: [
        { name: n('plot', 'plot-list'), summary: 'Every plot with its code, area, shape, habitat and status',
            purposes: ['list of plots', 'quadrats by habitat', 'plot register'],
            ...tableScreen({ phone: 2, id: 'plots', title: 'Plots', records: '$.data.plots', add: 'New plot',
                cols: { code: 'Code', status: coded('Status', 'status', PLOT_STATUS),
                    areaM2: ['Area (m²)', 'areaM2', { align: 'end' }], shape: coded('Shape', 'shape', SHAPE),
                    habitat: coded('Habitat', 'habitat', HABITAT), markedBy: 'Marked by' } }) },
        { name: n('plot', 'plot-map'), summary: 'Plots as pins on a map beside their codes and areas',
            purposes: ['map of plots', 'find a quadrat in the field', 'where the plots lie'],
            tree: { component: 'panel', _title: 'Plot map', layout: grid(3), children: {
                map: map('$.data.plots', 'Plots', 54.09, -2.73, 11, { placement: { span: 2 } }),
                list: miniTable('$.data.plots', { code: 'Plot', areaM2: ['Area (m²)', { align: 'end' }] })
            } },
            params: { title: str('Plot map', ['_title'], 'The heading'),
                plots: path('$.data.plots', ['children.map.<-markers', 'children.list.<-items'],
                    'The plots with lat and lng') },
            slots: {} },
        { name: n('plot', 'plot-detail'), summary: 'One plot: its area and habitat beside its recorded visits',
            purposes: ['plot detail', 'cover history of a plot', 'plot record card'],
            tree: { component: 'panel', '<-_title': '$.data.plots.bankQ1.code', layout: grid(3), children: {
                about: section('Plot', { terms: terms('$.data.plots.bankQ1', { areaM2: 'Area (m²)',
                    shape: codedTerm('Shape', SHAPE), habitat: codedTerm('Habitat', HABITAT), markedBy: 'Marked by',
                    lat: 'Latitude', lng: 'Longitude', status: codedTerm('Status', PLOT_STATUS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'visits', children: {
                    visits: miniTable('$.data.plotVisits', { date: 'Date',
                        vegetationCover: ['Vegetation %', { align: 'end' }], bareGround: ['Bare %', { align: 'end' }],
                        canopyCover: ['Canopy %', { align: 'end', hideBelow: 'sm' }],
                        recorder: ['Recorder', { hideBelow: 'sm' }] }, { where: { plot: 'bankQ1' }, placement: { _tab: 'Visits' } })
                } }
            } },
            params: { plot: path('$.data.plots.bankQ1', ['children.about.children.terms.<-record'], 'The plot shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: species counts, photos' } } },
        { name: n('plot', 'cover-chart'), summary: 'Cover of each plot visit as bars, with the average cover',
            purposes: ['vegetation cover chart', 'compare plots by cover', 'bare ground by plot'],
            tree: { component: 'panel', _title: 'Ground cover', children: {
                totals: stats({ vegetation: stat('Average vegetation', 56.5, { format: 'percent' }),
                    bare: stat('Average bare ground', 16.8, { format: 'percent' }), plots: stat('Plots recorded', 4) }),
                chart: chart('bar', '$.data.plotVisits', 'plotCode', { vegetationCover: 'Vegetation',
                    bareGround: 'Bare ground', litter: 'Litter' }, { _title: 'Cover (%)' })
            } },
            params: { title: str('Ground cover', ['_title'], 'The heading'),
                visits: path('$.data.plotVisits', ['children.chart.<-records'], 'The plot visits') },
            slots: {} }
    ]
});

// ---- abundance
const COUNT_METHOD = { direct: 'Direct count', estimate: 'Estimate', removal: 'Removal pass', index: 'Index count' };
const SEASON = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };
const COUNT_STATUS = { provisional: 'Provisional', verified: 'Verified', rejected: 'Rejected' };
const abundance_ = bundle('abundance', {
    title: 'Species abundance',
    sources: ['Darwin Core organismQuantity terms (CC BY 4.0, terms)', 'Zippin removal method (ideas)',
        'GBIF sampling-event data (ideas)'],
    references: [
        { name: n('abundance', 'count-method'), summary: 'How a count was made', values: values(COUNT_METHOD) },
        { name: n('abundance', 'season'), summary: 'Seasons an index is reported for', values: values(SEASON) },
        { name: n('abundance', 'count-status'), summary: 'Whether a count has been checked', values: values(COUNT_STATUS) }
    ],
    models: [
        { name: speciesCount, summary: 'How many of a taxon were counted on a visit, on a plot or transect',
            purposes: ['species counts per visit', 'how many were seen', 'counts by taxon', 'survey tallies'],
            fields: { visit: F.ref(visit, 'Visit', { required: true }), plot: F.ref(plot, 'Plot'),
                abundanceIndex: F.ref(abundanceIndex, 'Abundance index'),
                transect: F.ref(transect, 'Transect'), taxon: F.code(taxon, 'Taxon', { required: true }),
                scientificName: F.str('Scientific name', { required: true }), date: F.date('Date', { required: true }),
                locality: F.str('Locality'), lat: F.num('Latitude'), lng: F.num('Longitude'),
                count: F.int('Count', { required: true, validators: { range: { min: 0 } } }),
                lifeStage: F.code(s('occurrence', 'life-stage'), 'Life stage'),
                method: F.code(n('abundance', 'count-method'), 'Method', { default: 'direct' }),
                recorder: F.str('Recorder'),
                status: F.code(n('abundance', 'count-status'), 'Status', { default: 'provisional' }) } },
        { name: abundanceIndex, summary: 'An abundance index of a taxon for a season: counts per visit across a campaign',
            purposes: ['abundance index by species', 'seasonal abundance', 'population trend', 'mean count per visit'],
            fields: { taxon: F.code(taxon, 'Taxon', { required: true }), scientificName: F.str('Scientific name'),
                campaign: F.ref(campaign, 'Campaign'), season: F.code(n('abundance', 'season'), 'Season',
                    { required: true }), year: F.str('Year', { validators: { pattern: '^[0-9]{4}$' } }),
                visits: F.int('Visits', { default: 0 }), totalCount: F.int('Total count', { default: 0,
                    description: 'The sum of the counts that name this index, kept by the logic' }),
                index: F.num('Index', { description: 'The mean count per visit, kept by the logic' }),
                change: F.num('Change on last year %') } }
    ],
    lenses: [{ name: n('abundance', 'species-count-to-occurrence'),
        summary: 'A species count as a Darwin Core occurrence seen by a person on the visit date', from: speciesCount,
        to: s('occurrence', 'occurrence'),
        operations: { eventDate: { op: 'rename', field: 'date', to: 'eventDate' },
            recordedBy: { op: 'rename', field: 'recorder', to: 'recordedBy' },
            basis: { op: 'add', field: 'basisOfRecord', default: 'humanObservation' },
            dropVisit: { op: 'remove', field: 'visit' }, dropPlot: { op: 'remove', field: 'plot' },
            dropTransect: { op: 'remove', field: 'transect' },
            dropIndex: { op: 'remove', field: 'abundanceIndex' }, dropMethod: { op: 'remove', field: 'method' },
            dropStatus: { op: 'remove', field: 'status' } } }],
    data: [
        { binding: 'speciesCounts', dataset: n('abundance', 'sample-species-counts'), model: speciesCount, records: {
            sc1: { abundanceIndex: 'troutAutumn', visit: 'v1', transect: 'lowerReach', taxon: 'salmoTrutta', scientificName: 'Salmo trutta',
                date: '2026-11-12', locality: 'River Lune, lower reach', lat: 54.048, lng: -2.806, count: 14,
                lifeStage: 'juvenile', method: 'removal', recorder: 'Ana Ruiz', status: 'verified' },
            sc2: { abundanceIndex: 'salmonAutumn', visit: 'v1', transect: 'lowerReach', taxon: 'salmoSalar', scientificName: 'Salmo salar',
                date: '2026-11-12', locality: 'River Lune, lower reach', lat: 54.048, lng: -2.806, count: 9,
                lifeStage: 'juvenile', method: 'removal', recorder: 'Ana Ruiz', status: 'verified' },
            sc3: { abundanceIndex: 'troutAutumn', visit: 'v3', transect: 'lowerReach', taxon: 'salmoTrutta', scientificName: 'Salmo trutta',
                date: '2026-11-26', locality: 'River Lune, lower reach', lat: 54.049, lng: -2.804, count: 11,
                lifeStage: 'juvenile', method: 'removal', recorder: 'Ben Okafor', status: 'provisional' },
            sc4: { abundanceIndex: 'oakAutumn', visit: 'v2', plot: 'bankQ3', taxon: 'quercusRobur', scientificName: 'Quercus robur',
                date: '2026-11-18', locality: 'Bank woodland, BNK-Q3', lat: 54.103, lng: -2.698, count: 2,
                lifeStage: 'juvenile', method: 'direct', recorder: 'Chen Li', status: 'verified' },
            sc5: { abundanceIndex: 'sessileAutumn', visit: 'v2', plot: 'bankQ1', taxon: 'quercusPetraea', scientificName: 'Quercus petraea',
                date: '2026-11-18', locality: 'Bank woodland, BNK-Q1', lat: 54.1, lng: -2.703, count: 5,
                lifeStage: 'adult', method: 'direct', recorder: 'Chen Li', status: 'provisional' }
        } },
        { binding: 'abundanceIndices', dataset: n('abundance', 'sample-abundance-indices'), model: abundanceIndex,
            records: {
                troutAutumn: { taxon: 'salmoTrutta', scientificName: 'Salmo trutta', campaign: 'luneFish',
                    season: 'autumn', year: '2026', visits: 2, totalCount: 25, index: 12.5, change: -8 },
                salmonAutumn: { taxon: 'salmoSalar', scientificName: 'Salmo salar', campaign: 'luneFish',
                    season: 'autumn', year: '2026', visits: 2, totalCount: 9, index: 4.5, change: 12 },
                oakAutumn: { taxon: 'quercusRobur', scientificName: 'Quercus robur', campaign: 'bankOaks',
                    season: 'autumn', year: '2026', visits: 1, totalCount: 2, index: 2, change: 0 },
                sessileAutumn: { taxon: 'quercusPetraea', scientificName: 'Quercus petraea', campaign: 'bankOaks',
                    season: 'autumn', year: '2026', visits: 1, totalCount: 5, index: 5, change: 25 }
            } }
    ],
    logic: [{ name: n('abundance', 'logic'), needs: { speciesCounts: { model: speciesCount },
        abundanceIndices: { model: abundanceIndex } }, units: rules({
        ...sumInto('abundanceIndices', 'totalCount', 'speciesCounts', 'count', 'abundanceIndex'),
        countFlow: statusFlow('speciesCounts', transitions(['provisional', 'verified'],
            { provisional: ['rejected'], rejected: ['provisional'] })),
        countNotAhead: { when: { path: '$.data.speciesCounts.{id}.date', if: '$trigger && $trigger > today()' },
            do: [{ command: 'reject', reason: 'speciesCounts: a count is not made in the future' }] },
        ...keep('abundanceIndices', 'index',
            'round($.data.abundanceIndices.{id}.totalCount / $.data.abundanceIndices.{id}.visits, 2)',
            ['totalCount', 'visits'], '$.data.abundanceIndices.{id}.visits > 0')
    }) }],
    components: [{ name: n('abundance', 'species-card'),
        summary: 'A species on a card: its name, year, and the season, index, total and change of its abundance',
        category: 'content', purposes: ['species abundance card', 'one species at a glance', 'is a species declining'],
        tree: { component: 'card', _title: 'Salmo trutta', _subtitle: '2026', children: {
            terms: { component: 'descriptionList', items: { season: { _term: 'Season', field: 'season',
                options: options(SEASON) }, index: { _term: 'Index', field: 'index', format: 'number' },
                totalCount: { _term: 'Total count', field: 'totalCount', format: 'number' },
                change: { _term: 'Change %', field: 'change', format: 'number' } } } } },
        exposes: [{ path: '_title', description: 'The scientific name' }, { path: '_subtitle', description: 'The year' },
            { path: 'children.terms.record', description: 'The abundance index the terms read' }] }],
    patterns: [
        { name: n('abundance', 'count-list'), summary: 'Every species count with its taxon, visit date, count and status',
            purposes: ['species counts', 'tally of a survey', 'counts to verify'],
            ...tableScreen({ phone: 2, id: 'speciesCounts', title: 'Species counts', records: '$.data.speciesCounts',
                add: 'Add count', cols: { scientificName: 'Species', count: ['Count', 'count', { align: 'end' }],
                    date: 'Date', status: coded('Status', 'status', COUNT_STATUS), locality: 'Locality',
                    method: coded('Method', 'method', COUNT_METHOD), recorder: 'Recorder' } }) },
        { name: n('abundance', 'abundance-chart'), summary: 'The abundance index of each species as bars, with the totals',
            purposes: ['abundance chart', 'compare species by abundance', 'seasonal index by species'],
            tree: { component: 'panel', _title: 'Abundance', children: {
                totals: stats({ species: stat('Species', 4), counted: stat('Individuals counted', 41,
                    { format: 'number' }), visits: stat('Visits', 3) }),
                chart: chart('bar', '$.data.abundanceIndices', 'scientificName', { index: 'Mean per visit' },
                    { _title: 'Abundance index, autumn 2026', legend: 'none' }),
                table: miniTable('$.data.abundanceIndices', { scientificName: 'Species',
                    season: ['Season', { options: options(SEASON) }], totalCount: ['Total', { align: 'end' }],
                    change: ['Change %', { align: 'end', hideBelow: 'sm' }] })
            } },
            params: { title: str('Abundance', ['_title'], 'The heading'),
                indices: path('$.data.abundanceIndices', ['children.chart.<-records', 'children.table.<-items'],
                    'The abundance indices') },
            slots: {} },
        { name: n('abundance', 'species-cards'), summary: 'Each species as a card with its season, index and change',
            purposes: ['species overview', 'which species are declining', 'abundance by species'],
            tree: { component: 'panel', _title: 'Species', children: {
                cards: cardGrid('$.data.abundanceIndices', { component: n('abundance', 'species-card'),
                    '<-_title': '$row.scientificName', '<-_subtitle': '$row.year',
                    children: { terms: { '<-record': '$row' } } })
            } },
            params: { title: str('Species', ['_title'], 'The heading'),
                indices: path('$.data.abundanceIndices', ['children.cards.<-records'], 'The abundance indices') },
            slots: {} },
        { name: n('abundance', 'count-detail'), summary: 'One species count: what, where and how it was counted',
            purposes: ['species count detail', 'check a count', 'count record'],
            tree: { component: 'panel', '<-_title': '$.data.speciesCounts.sc1.scientificName', layout: grid(2),
                children: {
                    what: section('Count', { terms: terms('$.data.speciesCounts.sc1', { count: 'Count',
                        lifeStage: 'Life stage', method: codedTerm('Method', COUNT_METHOD),
                        status: codedTerm('Status', COUNT_STATUS) }) }),
                    where: section('Where and when', { terms: terms('$.data.speciesCounts.sc1', { date: 'Date',
                        locality: 'Locality', lat: 'Latitude', lng: 'Longitude', recorder: 'Recorder' }) })
                } },
            params: { count: path('$.data.speciesCounts.sc1', ['children.what.children.terms.<-record',
                'children.where.children.terms.<-record'], 'The count shown') },
            slots: {} }
    ]
});

export const bundles = [survey_, transect_, plot_, abundance_];
