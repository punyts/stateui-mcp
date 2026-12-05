// The `science.clinical` vertical (statenet-library.md, "Science verticals"): clinical trials with their sites and arms,
// participants enrolled under a pseudonymous study id with their visits, and adverse events with the reports they owe.
// The terms follow CDISC SDTM and CDASH and ICH E2A/E2B (ideas only, no licensed code lists). A participant's identity,
// contact details and health details are sensitive. The vertical records a trial's conduct and gives no medical advice.
import { vertical, s, F, values, c, PARTY, PLACE, rules, grid, section, options, terms, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, keep, unique, stampOn, daysOf, stat, stats, cardGrid, coded, codedTerm, chart, board,
    calendar, map, miniTable, timeline, sumInto, countInto } from './shared.mjs';

const { n, bundle } = vertical('clinical');
const trial = n('trial', 'trial');
const trialSite = n('trial', 'trial-site');
const arm = n('arm', 'arm');
const participant = n('enrolment', 'participant');
const enrolment = n('enrolment', 'enrolment');
const studyVisit = n('enrolment', 'study-visit');
const adverseEvent = n('adverse-event', 'adverse-event');
const eventReport = n('adverse-event', 'event-report');
const sensitive = (description) => ({ sensitive: true, description });
const IDENTITY = 'Identity of a participant: kept on the authority, never in the trial data';
const HEALTH = 'Health detail of a participant: kept on the authority';

// ---- trial
const PHASE = { phase1: 'Phase 1', phase2: 'Phase 2', phase3: 'Phase 3', phase4: 'Phase 4',
    notApplicable: 'Not applicable' };
const TRIAL_STATUS = { planned: 'Planned', recruiting: 'Recruiting', activeNotRecruiting: 'Active, not recruiting',
    completed: 'Completed', suspended: 'Suspended', terminated: 'Terminated', withdrawn: 'Withdrawn' };
const SITE_STATUS = { pending: 'Pending activation', open: 'Open', onHold: 'On hold', closed: 'Closed' };
const trial_ = bundle('trial', {
    title: 'Clinical trials',
    sources: ['CDISC SDTM trial design domains TA, TE, TS (ideas)', 'WHO ICTRP trial registration data set (ideas)',
        'ClinicalTrials.gov overall status values (ideas)'],
    references: [
        { name: n('trial', 'phase'), summary: 'Phases of a clinical trial', values: values(PHASE) },
        { name: n('trial', 'trial-status'), summary: 'Where a trial is in its life', values: values(TRIAL_STATUS) },
        { name: n('trial', 'site-status'), summary: 'Whether a site may enrol participants', values: values(SITE_STATUS) }
    ],
    models: [
        { name: trial, summary: 'A clinical trial: its registry id, phase, sponsor, status and target enrolment',
            purposes: ['clinical trials we run', 'trial registry ids', 'trials by phase and status', 'trial sponsor'],
            fields: { registryId: F.str('Registry id', { required: true }), title: F.str('Title', { required: true }),
                shortTitle: F.str('Short title'), phase: F.code(n('trial', 'phase'), 'Phase', { required: true }),
                sponsor: F.ref(PARTY, 'Sponsor'), sponsorName: F.str('Sponsor'),
                investigation: F.ref(s('investigation', 'investigation'), 'Investigation'),
                protocol: F.ref(s('protocol', 'protocol'), 'Protocol'), condition: F.str('Condition studied'),
                status: F.code(n('trial', 'trial-status'), 'Status', { default: 'planned' }),
                targetEnrolment: F.int('Target enrolment', { validators: { range: { min: 0 } },
                    description: 'The sum of its sites’ targets, kept by the logic once it has sites' }),
                enrolled: F.int('Enrolled', { default: 0,
                    description: 'The sum of its sites’ enrolment, kept by the logic once it has sites' }), startDate: F.date('Start'), endDate: F.date('End') } },
        { name: trialSite, summary: 'A site that runs a trial: its institution, investigator, status and enrolment',
            purposes: ['trial sites', 'sites open for enrolment', 'enrolment by site', 'principal investigator of a site'],
            fields: { trial: F.ref(trial, 'Trial', { required: true }), name: F.str('Site', { required: true }),
                institution: F.str('Institution'), principalInvestigator: F.str('Principal investigator'),
                place: F.ref(PLACE, 'Place'), address: F.str('Address'),
                status: F.code(n('trial', 'site-status'), 'Status', { default: 'pending' }),
                activatedOn: F.date('Activated'), targetEnrolment: F.int('Target enrolment', { default: 0 }),
                enrolled: F.int('Enrolled', { default: 0 }), lat: F.num('Latitude'), lng: F.num('Longitude') } }
    ],
    lenses: [{ name: n('trial', 'site-to-place'), summary: 'A trial site as a place on the map, holding its target as capacity',
        from: trialSite, to: PLACE,
        operations: { kind: { op: 'add', field: 'placeType', default: 'site' },
            capacity: { op: 'rename', field: 'targetEnrolment', to: 'capacity' },
            dropTrial: { op: 'remove', field: 'trial' }, dropInstitution: { op: 'remove', field: 'institution' },
            dropInvestigator: { op: 'remove', field: 'principalInvestigator' }, dropPlace: { op: 'remove', field: 'place' },
            dropStatus: { op: 'remove', field: 'status' }, dropActivated: { op: 'remove', field: 'activatedOn' },
            dropEnrolled: { op: 'remove', field: 'enrolled' } } }],
    data: [
        { binding: 'clinicalTrials', dataset: n('trial', 'sample-trials'), model: trial, records: {
            heartwise: { registryId: 'NCT07012345', title: 'Low-dose colchicine after myocardial infarction',
                shortTitle: 'HEARTWISE', phase: 'phase3', sponsorName: 'Northbridge University Hospitals',
                condition: 'Myocardial infarction', status: 'recruiting', targetEnrolment: 240, enrolled: 157,
                startDate: '2026-03-02', endDate: '2028-06-30' },
            breathe: { registryId: 'ISRCTN48211907', title: 'Inhaled budesonide for persistent post-viral cough',
                shortTitle: 'BREATHE', phase: 'phase2', sponsorName: 'Calder Respiratory Trust', condition: 'Chronic cough',
                status: 'activeNotRecruiting', targetEnrolment: 90, enrolled: 90, startDate: '2025-09-15',
                endDate: '2027-01-31' },
            stride: { registryId: 'NCT07155002', title: 'Supervised walking programme for intermittent claudication',
                shortTitle: 'STRIDE', phase: 'notApplicable', sponsorName: 'Northbridge University Hospitals',
                condition: 'Peripheral arterial disease', status: 'planned', targetEnrolment: 120, enrolled: 0,
                startDate: '2027-02-01', endDate: '2028-12-31' }
        } },
        { binding: 'trialSites', dataset: n('trial', 'sample-trial-sites'), model: trialSite, records: {
            northbridge: { trial: 'heartwise', name: 'Northbridge General', institution: 'Northbridge University Hospitals',
                principalInvestigator: 'Dr. Amara Osei', address: '1 Infirmary Road, Leeds', status: 'open',
                activatedOn: '2026-03-02', targetEnrolment: 100, enrolled: 71, lat: 53.8027, lng: -1.5521 },
            harbourside: { trial: 'heartwise', name: 'Harbourside Cardiac Centre', institution: 'Harbourside Health',
                principalInvestigator: 'Dr. Tomás Reyes', address: '40 Quay Street, Bristol', status: 'open',
                activatedOn: '2026-04-20', targetEnrolment: 80, enrolled: 54, lat: 51.4545, lng: -2.5966 },
            moorland: { trial: 'heartwise', name: 'Moorland Clinical Research', institution: 'Moorland CRU',
                principalInvestigator: 'Dr. Helen Park', address: '7 Moor Lane, Sheffield', status: 'open',
                activatedOn: '2026-06-08', targetEnrolment: 60, enrolled: 32, lat: 53.3811, lng: -1.4701 },
            riverside: { trial: 'heartwise', name: 'Riverside Infirmary', institution: 'Riverside Health Board',
                principalInvestigator: 'Dr. Ian Kerr', address: '12 Clyde Walk, Glasgow', status: 'pending',
                targetEnrolment: 0, enrolled: 0, lat: 55.8642, lng: -4.2518 }
        } }
    ],
    logic: [{ name: n('trial', 'logic'), needs: { clinicalTrials: { model: trial }, trialSites: { model: trialSite } },
        units: rules({
            trialFlow: statusFlow('clinicalTrials', transitions(['planned', 'recruiting', 'activeNotRecruiting', 'completed'],
                { planned: ['withdrawn'], recruiting: ['suspended', 'terminated'], suspended: ['recruiting', 'terminated'],
                    activeNotRecruiting: ['terminated'] })),
            siteFlow: statusFlow('trialSites', transitions(['pending', 'open', 'closed'], { open: ['onHold'],
                onHold: ['open', 'closed'] })),
            registryUnique: unique('clinicalTrials', 'registryId', 'clinicalTrials: a trial with that registry id exists'),
            activatedOn: stampOn('trialSites', 'open', 'activatedOn'),
            ...sumInto('clinicalTrials', 'enrolled', 'trialSites', 'enrolled', 'trial'),
            ...sumInto('clinicalTrials', 'targetEnrolment', 'trialSites', 'targetEnrolment', 'trial'),
            ...datesOrdered('clinicalTrials', 'startDate', 'endDate')
        }) }],
    patterns: [
        { name: n('trial', 'trial-list'), summary: 'Every trial with its registry id, phase, status and enrolment',
            purposes: ['list of clinical trials', 'trials by phase', 'trials recruiting now'],
            ...tableScreen({ phone: 2, id: 'clinicalTrials', title: 'Trials', records: '$.data.clinicalTrials',
                add: 'New trial', cols: { shortTitle: 'Trial', status: coded('Status', 'status', TRIAL_STATUS),
                    registryId: 'Registry id', phase: coded('Phase', 'phase', PHASE), sponsorName: 'Sponsor',
                    enrolled: ['Enrolled', 'enrolled', { align: 'end' }],
                    targetEnrolment: ['Target', 'targetEnrolment', { align: 'end' }] } }) },
        { name: n('trial', 'trial-detail'), summary: 'One trial: its registration beside tabs of its arms and sites',
            purposes: ['trial detail', 'arms of a trial', 'trial record with sites'],
            tree: { component: 'panel', '<-_title': '$.data.clinicalTrials.heartwise.title', layout: grid(3), children: {
                about: section('Trial', { terms: terms('$.data.clinicalTrials.heartwise', { registryId: 'Registry id',
                    shortTitle: 'Short title', phase: codedTerm('Phase', PHASE), sponsorName: 'Sponsor',
                    condition: 'Condition', status: codedTerm('Status', TRIAL_STATUS), startDate: 'Start', endDate: 'End',
                    targetEnrolment: 'Target enrolment' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'arms', children: {
                    arms: miniTable('$.data.trialArms', { label: 'Arm', type: 'Type', plannedSize: ['Planned', { align: 'end' }],
                        description: ['Description', { hideBelow: 'sm' }] },
                        { where: { trial: 'heartwise' }, placement: { _tab: 'Arms' } }),
                    sites: miniTable('$.data.trialSites', { name: 'Site', principalInvestigator: 'Investigator',
                        enrolled: ['Enrolled', { align: 'end' }] }, { where: { trial: 'heartwise' }, placement: { _tab: 'Sites' } })
                } }
            } },
            params: { trial: path('$.data.clinicalTrials.heartwise', ['children.about.children.terms.<-record'],
                'The trial shown'),
                arms: path('$.data.trialArms', ['children.tabs.children.arms.<-items'], 'The arms of the trial') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: participants, adverse events' } } },
        { name: n('trial', 'enrolment-chart'), summary: 'Enrolment of each site against its target as bars, with the totals',
            purposes: ['enrolment against target', 'recruitment progress by site', 'how many participants enrolled'],
            tree: { component: 'panel', _title: 'Enrolment', children: {
                totals: stats({ enrolled: stat('Enrolled', 157), target: stat('Target', 240),
                    progress: stat('Of target', 65, { format: 'percent' }), sites: stat('Sites open', 3) }),
                chart: chart('bar', '$.data.trialSites', 'name', { enrolled: 'Enrolled', targetEnrolment: 'Target' },
                    { _title: 'Participants by site' })
            } },
            params: { title: str('Enrolment', ['_title'], 'The heading'),
                sites: path('$.data.trialSites', ['children.chart.<-records'], 'The sites with enrolled and target') },
            slots: {} },
        { name: n('trial', 'site-map'), summary: 'Trial sites as pins on a map beside their status and enrolment',
            purposes: ['map of trial sites', 'where a trial runs', 'sites near a participant'],
            tree: { component: 'panel', _title: 'Sites', layout: grid(3), children: {
                map: map('$.data.trialSites', 'Sites', 53.4, -2.4, 6, { placement: { span: 2 } }),
                table: miniTable('$.data.trialSites', { name: 'Site', status: ['Status', { options: options(SITE_STATUS) }],
                    enrolled: ['Enrolled', { align: 'end' }] })
            } },
            params: { title: str('Sites', ['_title'], 'The heading'),
                sites: path('$.data.trialSites', ['children.map.<-markers', 'children.table.<-items'],
                    'The sites with lat and lng') },
            slots: {} }
    ]
});

// ---- arm
const ARM_TYPE = { experimental: 'Experimental', activeComparator: 'Active comparator',
    placeboComparator: 'Placebo comparator', shamComparator: 'Sham comparator', noIntervention: 'No intervention' };
const INTERVENTION_TYPE = { drug: 'Drug', biological: 'Biological', device: 'Device', procedure: 'Procedure',
    behavioural: 'Behavioural' };
const DOSE_UNIT = { milligram: { label: 'Milligram', symbol: 'mg' }, microgram: { label: 'Microgram', symbol: 'µg' },
    millilitre: { label: 'Millilitre', symbol: 'mL' }, milligramPerKilogram: { label: 'Milligram per kilogram',
        symbol: 'mg/kg' }, session: { label: 'Session', symbol: 'session' } };
const arm_ = bundle('arm', {
    title: 'Trial arms',
    sources: ['CDISC SDTM trial arms (TA) and exposure (EX) domains (ideas)', 'ClinicalTrials.gov arm types (ideas)'],
    references: [
        { name: n('arm', 'arm-type'), summary: 'Kinds of trial arm', values: values(ARM_TYPE) },
        { name: n('arm', 'intervention-type'), summary: 'Kinds of intervention a trial gives', values: values(INTERVENTION_TYPE) },
        { name: n('arm', 'dose-unit'), summary: 'Units a dose is given in', values: values(DOSE_UNIT) }
    ],
    models: [
        { name: arm, summary: 'An arm of a trial: its label, type, planned size and allocation ratio',
            purposes: ['arms of a trial', 'placebo and experimental groups', 'randomisation ratio', 'planned arm size'],
            fields: { trial: F.ref(trial, 'Trial', { required: true }), label: F.str('Label', { required: true }),
                type: F.code(n('arm', 'arm-type'), 'Type', { required: true }), description: F.str('Description'),
                plannedSize: F.int('Planned size', { validators: { range: { min: 0 } } }),
                allocationRatio: F.num('Allocation ratio', { default: 1, validators: { range: { min: 0 } } }) } },
        { name: n('arm', 'intervention'), summary: 'What an arm receives: the intervention, its dose and its schedule',
            purposes: ['interventions of a trial', 'dose and schedule by arm', 'study drug regimen'],
            fields: { arm: F.ref(arm, 'Arm', { required: true }), armLabel: F.str('Arm'),
                name: F.str('Intervention', { required: true }),
                type: F.code(n('arm', 'intervention-type'), 'Type', { required: true }),
                dose: F.num('Dose', { validators: { range: { min: 0 } } }), doseUnit: F.code(n('arm', 'dose-unit'), 'Unit'),
                doseLabel: F.str('Dose', { description: 'The dose and its unit, kept by the logic' }),
                route: F.str('Route'), schedule: F.str('Schedule'), durationWeeks: F.int('Weeks') } }
    ],
    data: [
        { binding: 'trialArms', dataset: n('arm', 'sample-arms'), model: arm, records: {
            colchicine: { trial: 'heartwise', label: 'Colchicine', type: 'experimental',
                description: 'Colchicine once daily with usual care', plannedSize: 120, allocationRatio: 1 },
            placebo: { trial: 'heartwise', label: 'Placebo', type: 'placeboComparator',
                description: 'Matching placebo once daily with usual care', plannedSize: 120, allocationRatio: 1 },
            budesonide: { trial: 'breathe', label: 'Budesonide', type: 'experimental',
                description: 'Inhaled budesonide twice daily', plannedSize: 45, allocationRatio: 1 },
            usualCare: { trial: 'breathe', label: 'Usual care', type: 'noIntervention',
                description: 'Usual care without inhaler', plannedSize: 45, allocationRatio: 1 }
        } },
        { binding: 'interventions', dataset: n('arm', 'sample-interventions'), model: n('arm', 'intervention'), records: {
            colchicineDose: { arm: 'colchicine', armLabel: 'Colchicine', name: 'Colchicine', type: 'drug', dose: 0.5,
                doseUnit: 'milligram', doseLabel: '0.5 milligram', route: 'Oral', schedule: 'Once daily', durationWeeks: 52 },
            placeboDose: { arm: 'placebo', armLabel: 'Placebo', name: 'Placebo tablet', type: 'drug', dose: 0,
                doseUnit: 'milligram', doseLabel: '0 milligram', route: 'Oral', schedule: 'Once daily', durationWeeks: 52 },
            budesonideDose: { arm: 'budesonide', armLabel: 'Budesonide', name: 'Budesonide inhaler', type: 'drug',
                dose: 200, doseUnit: 'microgram', doseLabel: '200 microgram', route: 'Inhaled', schedule: 'Twice daily',
                durationWeeks: 12 }
        } }
    ],
    logic: [{ name: n('arm', 'logic'), needs: { trialArms: { model: arm }, interventions: { model: n('arm', 'intervention') } },
        units: rules({
            labelUnique: unique('trialArms', 'label', 'trialArms: an arm with that label exists'),
            ...keep('interventions', 'doseLabel', "$.data.interventions.{id}.dose + ' ' + $.data.interventions.{id}.doseUnit",
                ['dose', 'doseUnit'], '$.data.interventions.{id}.dose !== undefined')
        }) }],
    patterns: [
        { name: n('arm', 'arm-list'), summary: 'Every arm with its trial, type, planned size and ratio',
            purposes: ['list of trial arms', 'arms by type', 'planned size per arm'],
            ...tableScreen({ phone: 2, id: 'trialArms', title: 'Arms', records: '$.data.trialArms', add: 'New arm',
                cols: { label: 'Arm', type: coded('Type', 'type', ARM_TYPE),
                    plannedSize: ['Planned', 'plannedSize', { align: 'end', total: 'sum' }],
                    allocationRatio: ['Ratio', 'allocationRatio', { align: 'end' }], description: 'Description' } }) },
        { name: n('arm', 'arm-cards'), summary: 'A trial’s arms as cards with their type, size and description',
            purposes: ['arms overview', 'compare arms of a trial', 'treatment groups'],
            tree: { component: 'panel', _title: 'Arms', children: {
                cards: cardGrid('$.data.trialArms', { component: 'card', '<-_title': '$row.label',
                    '<-_subtitle': '$row.description', children: { terms: terms('$row', { type: codedTerm('Type', ARM_TYPE),
                        plannedSize: 'Planned size', allocationRatio: 'Allocation ratio' }) } })
            } },
            params: { title: str('Arms', ['_title'], 'The heading'),
                arms: path('$.data.trialArms', ['children.cards.<-records'], 'The arms') },
            slots: {} },
        { name: n('arm', 'dosing-schedule'), summary: 'The interventions of each arm with dose, route and schedule',
            purposes: ['dosing schedule', 'what each arm receives', 'study drug regimen table'],
            tree: { component: 'panel', _title: 'Dosing', layout: grid(3), children: {
                about: section('Arm', { terms: terms('$.data.trialArms.colchicine', { label: 'Label',
                    type: codedTerm('Type', ARM_TYPE), plannedSize: 'Planned size', description: 'Description' }) }),
                schedule: section('Interventions', { table: miniTable('$.data.interventions', { armLabel: 'Arm',
                    name: 'Intervention', type: ['Type', { options: options(INTERVENTION_TYPE) }],
                    doseLabel: 'Dose', route: ['Route', { hideBelow: 'sm' }],
                    schedule: 'Schedule', durationWeeks: ['Weeks', { align: 'end', hideBelow: 'sm' }] },
                    { where: { arm: 'colchicine' } }) },
                { placement: { span: 2 } })
            } },
            params: { title: str('Dosing', ['_title'], 'The heading'),
                arm: path('$.data.trialArms.colchicine', ['children.about.children.terms.<-record'], 'The arm shown'),
                interventions: path('$.data.interventions', ['children.schedule.children.table.<-items'],
                    'The interventions') },
            slots: {} }
    ]
});

// ---- enrolment
const SEX = { female: 'Female', male: 'Male', intersex: 'Intersex', notReported: 'Not reported' };
const ENROLMENT_STATUS = { screening: 'Screening', screenFailed: 'Screen failed', enrolled: 'Enrolled',
    onTreatment: 'On treatment', followUp: 'Follow-up', completed: 'Completed', withdrawn: 'Withdrawn' };
const VISIT_STATUS = { scheduled: 'Scheduled', completed: 'Completed', outOfWindow: 'Out of window', missed: 'Missed' };
const enrolment_ = bundle('enrolment', {
    title: 'Enrolment and visits',
    sources: ['CDISC SDTM demographics (DM), disposition (DS) and subject visits (SV) domains (ideas)',
        'CDISC CDASH (ideas)', 'ICH E6 good clinical practice (ideas)'],
    references: [
        { name: n('enrolment', 'sex'), summary: 'Sex of a participant as collected', values: values(SEX) },
        { name: n('enrolment', 'enrolment-status'), summary: 'Where a participant is in a trial',
            values: values(ENROLMENT_STATUS) },
        { name: n('enrolment', 'visit-status'), summary: 'Whether a study visit took place in its window',
            values: values(VISIT_STATUS) }
    ],
    models: [
        { name: participant, summary: 'A participant by pseudonymous study id: site and demographics, identity kept apart',
            purposes: ['trial participants', 'study ids by site', 'participant demographics', 'subject list'],
            fields: { studyId: F.str('Study id', { required: true }), trial: F.ref(trial, 'Trial', { required: true }),
                site: F.ref(trialSite, 'Site'), siteName: F.str('Site'), sex: F.code(n('enrolment', 'sex'), 'Sex'),
                ageAtConsent: F.int('Age at consent', { validators: { range: { min: 0, max: 120 } } }),
                visitCount: F.int('Visits', { default: 0, description: 'How many study visits the participant has, kept by the logic' }),
                fullName: F.str('Full name', sensitive(IDENTITY)), birthDate: F.date('Birth date', sensitive(IDENTITY)),
                phone: F.str('Phone', sensitive(IDENTITY)), medicalHistory: F.str('Medical history', sensitive(HEALTH)) } },
        { name: enrolment, summary: 'A participant’s enrolment in a trial: consent, arm and status',
            purposes: ['enrolment log', 'consent dates', 'randomised to which arm', 'withdrawals from a trial'],
            fields: { participant: F.ref(participant, 'Participant', { required: true }), studyId: F.str('Study id'),
                trial: F.ref(trial, 'Trial'), site: F.ref(trialSite, 'Site'), siteName: F.str('Site'),
                arm: F.ref(arm, 'Arm'), armLabel: F.str('Arm'), consentDate: F.date('Consented', { required: true }),
                consentVersion: F.str('Consent form version'), enrolledOn: F.date('Enrolled'),
                status: F.code(n('enrolment', 'enrolment-status'), 'Status', { default: 'screening' }),
                withdrawnOn: F.date('Withdrawn'), withdrawalReason: F.str('Withdrawal reason', sensitive(HEALTH)) } },
        { name: studyVisit, summary: 'A visit of a participant’s schedule: its window, the day it happened and status',
            purposes: ['visit schedule', 'visits due this week', 'missed and late visits', 'visit window'],
            fields: { participant: F.ref(participant, 'Participant', { required: true }), studyId: F.str('Study id'),
                visit: F.str('Visit', { required: true }), plannedOn: F.date('Planned', { required: true }),
                windowStart: F.date('Window opens'), windowEnd: F.date('Window closes'), actualOn: F.date('Took place'),
                status: F.code(n('enrolment', 'visit-status'), 'Status', { default: 'scheduled' }) } },
        { name: n('enrolment', 'enrolment-summary'),
            summary: 'An enrolment joined with its participant, trial, site and arm: study id, arm, status and visit count',
            purposes: ['enrolments with arm and site', 'participants by arm', 'visits per participant'],
            composes: { enrolment: { model: enrolment, dataset: n('enrolment', 'sample-enrolments') },
                participant: { model: participant, dataset: n('enrolment', 'sample-participants'), join: 'enrolment.participant' },
                trial: { model: trial, dataset: n('trial', 'sample-trials'), join: 'enrolment.trial' },
                site: { model: trialSite, dataset: n('trial', 'sample-trial-sites'), join: 'enrolment.site' },
                arm: { model: arm, dataset: n('arm', 'sample-arms'), join: 'enrolment.arm' } },
            fields: { studyId: { ...F.str('Study id'), from: 'participant.studyId' },
                trialName: { ...F.str('Trial'), from: 'trial.shortTitle' }, siteName: { ...F.str('Site'), from: 'site.name' },
                armLabel: { ...F.str('Arm'), from: 'arm.label' },
                armType: { ...F.code(n('arm', 'arm-type'), 'Arm type'), from: 'arm.type' },
                consentDate: { ...F.date('Consented'), from: 'enrolment.consentDate' },
                status: { ...F.code(n('enrolment', 'enrolment-status'), 'Status'), from: 'enrolment.status' },
                visitCount: { ...F.int('Visits'), from: 'participant.visitCount' } } }
    ],
    lenses: [{ name: n('enrolment', 'visit-to-event'), summary: 'A study visit as an all-day event on a calendar',
        from: studyVisit, to: c('event', 'event'),
        operations: { title: { op: 'compute', field: 'title', expression: "$.studyId + ' ' + $.visit" },
            start: { op: 'compute', field: 'start', expression: "$.plannedOn + 'T09:00:00Z'" },
            allDay: { op: 'add', field: 'allDay', default: true },
            dropParticipant: { op: 'remove', field: 'participant' }, dropStudyId: { op: 'remove', field: 'studyId' },
            dropVisit: { op: 'remove', field: 'visit' }, dropPlanned: { op: 'remove', field: 'plannedOn' },
            dropWindowStart: { op: 'remove', field: 'windowStart' }, dropWindowEnd: { op: 'remove', field: 'windowEnd' },
            dropActual: { op: 'remove', field: 'actualOn' }, dropStatus: { op: 'remove', field: 'status' } } }],
    data: [
        { binding: 'participants', dataset: n('enrolment', 'sample-participants'), model: participant, records: {
            hw0101: { studyId: 'HW-01-001', trial: 'heartwise', site: 'northbridge', siteName: 'Northbridge General',
                sex: 'male', ageAtConsent: 61, visitCount: 2 },
            hw0102: { studyId: 'HW-01-002', trial: 'heartwise', site: 'northbridge', siteName: 'Northbridge General',
                sex: 'female', ageAtConsent: 57, visitCount: 2 },
            hw0201: { studyId: 'HW-02-001', trial: 'heartwise', site: 'harbourside', siteName: 'Harbourside Cardiac Centre',
                sex: 'male', ageAtConsent: 68, visitCount: 1 },
            hw0301: { studyId: 'HW-03-001', trial: 'heartwise', site: 'moorland', siteName: 'Moorland Clinical Research',
                sex: 'female', ageAtConsent: 49, visitCount: 0 }
        } },
        { binding: 'enrolments', dataset: n('enrolment', 'sample-enrolments'), model: enrolment, records: {
            e0101: { participant: 'hw0101', studyId: 'HW-01-001', trial: 'heartwise', site: 'northbridge',
                siteName: 'Northbridge General', arm: 'colchicine', armLabel: 'Colchicine', consentDate: '2026-09-08',
                consentVersion: 'v3.1', enrolledOn: '2026-09-10', status: 'onTreatment' },
            e0102: { participant: 'hw0102', studyId: 'HW-01-002', trial: 'heartwise', site: 'northbridge',
                siteName: 'Northbridge General', arm: 'placebo', armLabel: 'Placebo', consentDate: '2026-10-14',
                consentVersion: 'v3.1', enrolledOn: '2026-10-16', status: 'onTreatment' },
            e0201: { participant: 'hw0201', studyId: 'HW-02-001', trial: 'heartwise', site: 'harbourside',
                siteName: 'Harbourside Cardiac Centre', arm: 'colchicine', armLabel: 'Colchicine',
                consentDate: '2026-11-03', consentVersion: 'v3.1', enrolledOn: '2026-11-05', status: 'enrolled' },
            e0301: { participant: 'hw0301', studyId: 'HW-03-001', trial: 'heartwise', site: 'moorland',
                siteName: 'Moorland Clinical Research', consentDate: '2026-11-27', consentVersion: 'v3.1',
                status: 'screening' }
        } },
        { binding: 'studyVisits', dataset: n('enrolment', 'sample-visits'), model: studyVisit, records: {
            v0101w12: { participant: 'hw0101', studyId: 'HW-01-001', visit: 'Week 12', plannedOn: '2026-12-03',
                windowStart: '2026-11-26', windowEnd: '2026-12-10', actualOn: '2026-12-02', status: 'completed' },
            v0102w4: { participant: 'hw0102', studyId: 'HW-01-002', visit: 'Week 4', plannedOn: '2026-11-13',
                windowStart: '2026-11-10', windowEnd: '2026-11-16', actualOn: '2026-11-19', status: 'outOfWindow' },
            v0102w8: { participant: 'hw0102', studyId: 'HW-01-002', visit: 'Week 8', plannedOn: '2026-12-11',
                windowStart: '2026-12-08', windowEnd: '2026-12-14', status: 'scheduled' },
            v0201w4: { participant: 'hw0201', studyId: 'HW-02-001', visit: 'Week 4', plannedOn: '2026-12-03',
                windowStart: '2026-11-30', windowEnd: '2026-12-06', status: 'scheduled' },
            v0101w8: { participant: 'hw0101', studyId: 'HW-01-001', visit: 'Week 8', plannedOn: '2026-11-05',
                windowStart: '2026-11-02', windowEnd: '2026-11-08', status: 'missed' }
        } }
    ],
    logic: [{ name: n('enrolment', 'logic'), needs: { participants: { model: participant },
        enrolments: { model: enrolment }, studyVisits: { model: studyVisit } }, units: rules({
        enrolmentFlow: statusFlow('enrolments', transitions(['screening', 'enrolled', 'onTreatment', 'followUp', 'completed'],
            { screening: ['screenFailed'], enrolled: ['withdrawn'], onTreatment: ['withdrawn'], followUp: ['withdrawn'] })),
        visitFlow: statusFlow('studyVisits', transitions(['scheduled', 'completed'], { scheduled: ['outOfWindow', 'missed'] })),
        studyIdUnique: unique('participants', 'studyId', 'participants: the study id is taken'),
        ...countInto('participants', 'visitCount', 'studyVisits', 'participant'),
        enrolledOn: stampOn('enrolments', 'enrolled', 'enrolledOn'),
        withdrawnOn: stampOn('enrolments', 'withdrawn', 'withdrawnOn'),
        ...datesOrdered('enrolments', 'consentDate', 'enrolledOn'),
        ...datesOrdered('studyVisits', 'windowStart', 'windowEnd')
    }) }],
    components: [{ name: n('enrolment', 'participant-banner'),
        summary: 'A participant’s banner: study id and site, with arm, status, consent date and visits; no identity',
        category: 'content', purposes: ['participant banner', 'who a study record is about', 'arm and status of a participant'],
        tree: { component: 'card', _title: 'HW-01-002', _subtitle: 'Northbridge General', children: {
            terms: { component: 'descriptionList', columns: 2, items: { armLabel: { _term: 'Arm', field: 'armLabel' },
                status: { _term: 'Status', field: 'status', options: options(ENROLMENT_STATUS) },
                consentDate: { _term: 'Consented', field: 'consentDate', format: 'date' },
                visitCount: { _term: 'Visits', field: 'visitCount', format: 'number' } } } } },
        exposes: [{ path: '_title', description: 'The study id' }, { path: '_subtitle', description: 'The site' },
            { path: 'children.terms.record', description: 'The enrolment the terms read' }] }],
    patterns: [
        { name: n('enrolment', 'enrolment-list'), summary: 'Every enrolment with study id, site, arm, consent and status',
            purposes: ['enrolment log', 'participants by site', 'who is on treatment'],
            ...tableScreen({ phone: 2, id: 'enrolments', title: 'Enrolment', records: '$.data.enrolments',
                add: 'Enrol participant', cols: { studyId: 'Study id', status: coded('Status', 'status', ENROLMENT_STATUS),
                    siteName: 'Site', armLabel: 'Arm', consentDate: 'Consented', enrolledOn: 'Enrolled' },
                extra: { groupBy: 'siteName' } }) },
        { name: n('enrolment', 'participant-detail'), summary: 'One participant by study id: demographics beside visits',
            purposes: ['participant record', 'visits of a participant', 'subject profile'],
            tree: { component: 'panel', '<-_title': '$.data.participants.hw0102.studyId', layout: grid(3), children: {
                banner: { component: n('enrolment', 'participant-banner'), placement: { span: 3 },
                    '<-_title': '$.data.participants.hw0102.studyId', '<-_subtitle': '$.data.participants.hw0102.siteName',
                    children: { terms: { '<-record': '$.data.enrolments.e0102' } } },
                about: section('Participant', { terms: terms('$.data.participants.hw0102', { siteName: 'Site',
                    sex: codedTerm('Sex', SEX), ageAtConsent: 'Age at consent' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'visits', children: {
                    visits: miniTable('$.data.studyVisits', { visit: 'Visit', plannedOn: 'Planned', actualOn: 'Took place',
                        status: ['Status', { options: options(VISIT_STATUS) }] },
                        { where: { participant: 'hw0102' }, placement: { _tab: 'Visits' } }),
                    history: timeline('Enrolment', {
                        consent: { title: 'Consented', time: 'Oct 14', text: 'Consent form v3.1.' },
                        enrolled: { title: 'Randomised', time: 'Oct 16', text: 'Allocated to an arm.' },
                        late: { title: 'Week 4 out of window', time: 'Nov 19', text: 'Three days after the window closed.',
                            tone: 'warning' } })
                } }
            } },
            params: { participant: path('$.data.participants.hw0102', ['children.about.children.terms.<-record'],
                'The participant shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: adverse events, samples' } } },
        { name: n('enrolment', 'visit-calendar'), summary: 'Study visits on a month calendar by planned day',
            purposes: ['visit calendar', 'visits due this month', 'clinic schedule of a trial'],
            tree: { component: 'panel', _title: 'Visits', children: {
                totals: stats({ due: stat('Due this month', 2), late: stat('Out of window', 1), missed: stat('Missed', 1) }),
                calendar: calendar('$.data.studyVisits', 'plannedOn', 'studyId', '2026-12-01') } },
            params: { title: str('Visits', ['_title'], 'The heading'),
                visits: path('$.data.studyVisits', ['children.calendar.<-records'], 'The study visits') },
            slots: {} },
        { name: n('enrolment', 'visit-board'), summary: 'Study visits in a column per status',
            purposes: ['visit tracker', 'visits to chase', 'completed and missed visits'],
            tree: { component: 'panel', _title: 'Visit tracker', children: {
                board: board('$.data.studyVisits', 'status', VISIT_STATUS, { '<-_title': '$row.studyId',
                    '<-_subtitle': '$row.visit' }, { labelField: 'studyId' }) } },
            params: { title: str('Visit tracker', ['_title'], 'The heading'),
                visits: path('$.data.studyVisits', ['children.board.<-records'], 'The study visits') },
            slots: {} }
    ]
});

// ---- adverseEvent
const SEVERITY = { mild: 'Mild', moderate: 'Moderate', severe: 'Severe' };
const SERIOUSNESS = { nonSerious: 'Not serious', serious: 'Serious', lifeThreatening: 'Fatal or life-threatening' };
const RELATEDNESS = { notRelated: 'Not related', unlikely: 'Unlikely', possible: 'Possible', probable: 'Probable',
    related: 'Related' };
const AE_STATUS = { reported: 'Reported', underReview: 'Under review', followUp: 'Follow-up', resolved: 'Resolved',
    closed: 'Closed' };
const aeReports = 'aeReports';
const adverseEvent_ = bundle('adverseEvent', {
    title: 'Adverse events',
    sources: ['ICH E2A expedited reporting timelines (ideas)', 'ICH E2B(R3) individual case safety report (ideas)',
        'CDISC SDTM adverse events (AE) domain (ideas)', 'MedDRA terms (ideas only, no codes)'],
    references: [
        { name: n('adverse-event', 'severity'), summary: 'How intense an adverse event is', values: values(SEVERITY) },
        { name: n('adverse-event', 'seriousness'), summary: 'Whether an adverse event is serious, for reporting',
            values: values(SERIOUSNESS) },
        { name: n('adverse-event', 'relatedness'), summary: 'How likely the intervention caused the event',
            values: values(RELATEDNESS) },
        { name: n('adverse-event', 'event-status'), summary: 'Where an adverse event is in its review',
            values: values(AE_STATUS) }
    ],
    models: [
        { name: adverseEvent, summary: 'An adverse event of a participant: term, severity, seriousness and dates',
            purposes: ['adverse events of a trial', 'serious adverse events', 'safety events by severity',
                'events related to the study drug'],
            fields: { participant: F.ref(participant, 'Participant', { required: true }), studyId: F.str('Study id'),
                trial: F.ref(trial, 'Trial'), term: F.str('Term', { required: true }),
                description: F.str('Description', sensitive(HEALTH)),
                severity: F.code(n('adverse-event', 'severity'), 'Severity', { required: true }),
                seriousness: F.code(n('adverse-event', 'seriousness'), 'Seriousness', { default: 'nonSerious' }),
                relatedness: F.code(n('adverse-event', 'relatedness'), 'Relatedness'),
                onsetOn: F.date('Onset', { required: true }), resolvedOn: F.date('Resolved'),
                action: F.str('Action taken'),
                status: F.code(n('adverse-event', 'event-status'), 'Status', { default: 'reported' }) } },
        { name: eventReport, summary: 'A report an adverse event owes: to whom, due by its seriousness, and when sent',
            purposes: ['safety reports due', 'expedited reporting deadlines', 'late safety reports'],
            fields: { event: F.ref(adverseEvent, 'Adverse event', { required: true }), term: F.str('Term'),
                recipient: F.str('Sent to', { required: true }),
                seriousness: F.code(n('adverse-event', 'seriousness'), 'Seriousness', { required: true }),
                awareOn: F.date('Sponsor aware', { required: true }),
                daysAllowed: F.int('Days allowed', { description: 'Kept by the logic from the seriousness' }),
                dueOn: F.date('Due'), submittedOn: F.date('Submitted'),
                daysLate: F.int('Days late', { description: 'Kept by the logic once submitted' }),
                acknowledged: F.bool('Acknowledged', { default: false }) } }
    ],
    data: [
        { binding: 'adverseEvents', dataset: n('adverse-event', 'sample-adverse-events'), model: adverseEvent, records: {
            ae1: { participant: 'hw0101', studyId: 'HW-01-001', trial: 'heartwise', term: 'Diarrhoea', severity: 'mild',
                seriousness: 'nonSerious', relatedness: 'probable', onsetOn: '2026-09-21', resolvedOn: '2026-09-25',
                action: 'None', status: 'closed' },
            ae2: { participant: 'hw0102', studyId: 'HW-01-002', trial: 'heartwise', term: 'Chest pain', severity: 'severe',
                seriousness: 'serious', relatedness: 'unlikely', onsetOn: '2026-11-24', action: 'Hospitalised',
                status: 'underReview' },
            ae3: { participant: 'hw0201', studyId: 'HW-02-001', trial: 'heartwise', term: 'Nausea', severity: 'moderate',
                seriousness: 'nonSerious', relatedness: 'possible', onsetOn: '2026-11-18', action: 'Dose interrupted',
                status: 'followUp' },
            ae4: { participant: 'hw0101', studyId: 'HW-01-001', trial: 'heartwise', term: 'Headache', severity: 'mild',
                seriousness: 'nonSerious', relatedness: 'notRelated', onsetOn: '2026-12-01', status: 'reported' },
            ae5: { participant: 'hw0102', studyId: 'HW-01-002', trial: 'heartwise', term: 'Muscle pain', severity: 'mild',
                seriousness: 'nonSerious', relatedness: 'possible', onsetOn: '2026-11-02', resolvedOn: '2026-11-12',
                status: 'resolved' }
        } },
        { binding: aeReports, dataset: n('adverse-event', 'sample-event-reports'), model: eventReport, records: {
            ae2Sponsor: { event: 'ae2', term: 'Chest pain', recipient: 'Sponsor safety desk', seriousness: 'serious',
                awareOn: '2026-11-25', daysAllowed: 15, dueOn: '2026-12-10', submittedOn: '2026-11-26', daysLate: -14,
                acknowledged: true },
            ae2Regulator: { event: 'ae2', term: 'Chest pain', recipient: 'Medicines regulator', seriousness: 'serious',
                awareOn: '2026-11-25', daysAllowed: 15, dueOn: '2026-12-10' },
            ae2Ethics: { event: 'ae2', term: 'Chest pain', recipient: 'Research ethics committee', seriousness: 'serious',
                awareOn: '2026-11-25', daysAllowed: 15, dueOn: '2026-12-10' }
        } }
    ],
    logic: [{ name: n('adverse-event', 'logic'), needs: { adverseEvents: { model: adverseEvent },
        [aeReports]: { model: eventReport } }, units: rules({
        eventFlow: statusFlow('adverseEvents', transitions(['reported', 'underReview', 'followUp', 'resolved', 'closed'],
            { underReview: ['resolved'], followUp: ['underReview'] })),
        resolvedOn: stampOn('adverseEvents', 'resolved', 'resolvedOn'),
        ...datesOrdered('adverseEvents', 'onsetOn', 'resolvedOn'),
        ...keep(aeReports, 'daysAllowed', `$.data.${aeReports}.{id}.seriousness === 'lifeThreatening' ? 7 : `
            + `($.data.${aeReports}.{id}.seriousness === 'serious' ? 15 : 90)`, ['seriousness']),
        ...keep(aeReports, 'daysLate', `${daysOf(`$.data.${aeReports}.{id}.submittedOn`)} - `
            + `${daysOf(`$.data.${aeReports}.{id}.dueOn`)}`, ['submittedOn', 'dueOn'],
            `$.data.${aeReports}.{id}.submittedOn && $.data.${aeReports}.{id}.dueOn`)
    }) }],
    patterns: [
        { name: n('adverse-event', 'event-list'), summary: 'Every adverse event with study id, term, severity and status',
            purposes: ['adverse event log', 'serious adverse events', 'events by participant'],
            ...tableScreen({ phone: 2, id: 'adverseEvents', title: 'Adverse events', records: '$.data.adverseEvents',
                add: 'Report event', cols: { term: 'Term', status: coded('Status', 'status', AE_STATUS),
                    studyId: 'Study id', severity: coded('Severity', 'severity', SEVERITY),
                    seriousness: coded('Seriousness', 'seriousness', SERIOUSNESS),
                    relatedness: coded('Relatedness', 'relatedness', RELATEDNESS), onsetOn: 'Onset' } }) },
        { name: n('adverse-event', 'event-board'), summary: 'Adverse events in a column per review status',
            purposes: ['safety review board', 'events awaiting review', 'adverse events by status'],
            tree: { component: 'panel', _title: 'Safety review', children: {
                totals: stats({ open: stat('Open', 3), serious: stat('Serious', 1), related: stat('Possibly related', 3) }),
                board: board('$.data.adverseEvents', 'status', AE_STATUS, { '<-_title': '$row.term',
                    '<-_subtitle': '$row.studyId' }, { labelField: 'term' }) } },
            params: { title: str('Safety review', ['_title'], 'The heading'),
                events: path('$.data.adverseEvents', ['children.board.<-records'], 'The adverse events') },
            slots: {} },
        { name: n('adverse-event', 'event-detail'), summary: 'One adverse event: its assessment beside the reports it owes',
            purposes: ['adverse event detail', 'reports of a serious event', 'safety case'],
            tree: { component: 'panel', '<-_title': '$.data.adverseEvents.ae2.term', layout: grid(3), children: {
                about: section('Event', { terms: terms('$.data.adverseEvents.ae2', { studyId: 'Study id',
                    severity: codedTerm('Severity', SEVERITY), seriousness: codedTerm('Seriousness', SERIOUSNESS),
                    relatedness: codedTerm('Relatedness', RELATEDNESS), onsetOn: 'Onset', resolvedOn: 'Resolved',
                    action: 'Action taken', status: codedTerm('Status', AE_STATUS) }) }),
                reports: section('Reports', { table: miniTable(`$.data.${aeReports}`, { recipient: 'Sent to', dueOn: 'Due',
                    submittedOn: 'Submitted', acknowledged: ['Acknowledged', { hideBelow: 'sm' }] }, { where: { event: 'ae2' } }) },
                { placement: { span: 2 } })
            } },
            params: { event: path('$.data.adverseEvents.ae2', ['children.about.children.terms.<-record'], 'The event shown'),
                reports: path(`$.data.${aeReports}`, ['children.reports.children.table.<-items'], 'Its reports') },
            slots: {} },
        { name: n('adverse-event', 'report-deadlines'), summary: 'Safety reports by due date with the ones still to send',
            purposes: ['reporting deadlines', 'safety reports due this week', 'overdue expedited reports'],
            tree: { component: 'panel', _title: 'Reports due', children: {
                totals: stats({ due: stat('To send', 2), sent: stat('Sent', 1), late: stat('Late', 0) }),
                calendar: calendar(`$.data.${aeReports}`, 'dueOn', 'recipient', '2026-12-01') } },
            params: { title: str('Reports due', ['_title'], 'The heading'),
                reports: path(`$.data.${aeReports}`, ['children.calendar.<-records'], 'The event reports') },
            slots: {} }
    ]
});

export const bundles = [trial_, arm_, enrolment_, adverseEvent_];
