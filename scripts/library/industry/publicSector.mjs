// The `industry.publicSector` vertical (statenet-library.md, "`industry`"): permits from application through review
// and fees, business and professional licenses with their renewals, inspections with the violations they find, and
// cases a government works for residents, from a service request to its activities.
import { vertical, b, F, values, PARTY, PLACE, rules, grid, section, terms, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, money, currency, unique, stampOn, stat, stats, coded, codedTerm, chart, board, calendar,
    stepper, map, miniTable, sumInto } from './shared.mjs';

const { n, bundle } = vertical('publicSector');
const application = n('permit', 'permit-application');
const permitFee = n('permit', 'permit-fee');
const license = n('license', 'license');
const renewal = n('license', 'license-renewal');
const inspection = n('inspection', 'inspection');
const violation = n('inspection', 'violation');
const kase = n('case-management', 'case');
const serviceRequest = n('case-management', 'service-request');
const sensitive = (label) => F.str(label, { sensitive: true, description: 'Personal data: kept on the authority' });

// ---- permit
const PERMIT_TYPE = { building: 'Building', electrical: 'Electrical', plumbing: 'Plumbing', demolition: 'Demolition',
    sign: 'Sign', event: 'Special event' };
const PERMIT_STATUS = { submitted: 'Submitted', inReview: 'In review', approved: 'Approved', issued: 'Issued',
    denied: 'Denied', expired: 'Expired', withdrawn: 'Withdrawn' };
const REVIEW = { pending: 'Pending', approved: 'Approved', changesRequested: 'Changes requested', rejected: 'Rejected' };
const FEE_STATUS = { due: 'Due', paid: 'Paid', waived: 'Waived', refunded: 'Refunded' };
const permit_ = bundle('permit', {
    title: 'Permits',
    sources: ['BLDS Building and Land Development Specification (ideas)', 'International Building Code (permit types)'],
    references: [
        { name: n('permit', 'permit-type'), summary: 'Kinds of permit a jurisdiction issues', values: values(PERMIT_TYPE) },
        { name: n('permit', 'permit-status'), summary: 'Where a permit application is', values: values(PERMIT_STATUS) },
        { name: n('permit', 'review-outcome'), summary: 'What a plan reviewer decided', values: values(REVIEW) },
        { name: n('permit', 'fee-status'), summary: 'Whether a permit fee is paid', values: values(FEE_STATUS) }
    ],
    models: [
        { name: application, summary: 'An application for a permit: the work, the site, the applicant and the decision',
            purposes: ['apply for a building permit', 'permit applications in review', 'permits issued this month',
                'permit for a site'],
            fields: { number: F.str('Number', { required: true }), type: F.code(n('permit', 'permit-type'), 'Type',
                { required: true }), applicant: F.ref(PARTY, 'Applicant'), applicantName: F.str('Applicant name'),
                place: F.ref(PLACE, 'Site'), siteAddress: F.str('Site address', { required: true }),
                description: F.str('Work described'), valuation: money('Valuation'), currency: currency(),
                submittedOn: F.date('Submitted', { required: true }), issuedOn: F.date('Issued'),
                expiresOn: F.date('Expires'), status: F.code(n('permit', 'permit-status'), 'Status',
                    { default: 'submitted' }),
                fees: money('Fees', { default: 0, description: 'The sum of the application’s fees, kept by the logic' }) } },
        { name: n('permit', 'review-step'), summary: 'A step of a permit’s plan review: the discipline, reviewer and outcome',
            purposes: ['plan review steps', 'who reviews a permit', 'changes requested by a reviewer'],
            fields: { application: F.ref(application, 'Application', { required: true }),
                discipline: F.str('Discipline', { required: true }), reviewer: F.str('Reviewer'),
                dueOn: F.date('Due'), completedOn: F.date('Completed'), comments: F.str('Comments'),
                outcome: F.code(n('permit', 'review-outcome'), 'Outcome', { default: 'pending' }) } },
        { name: permitFee, summary: 'A fee charged on a permit application and whether it is paid',
            purposes: ['permit fees', 'fees due on a permit', 'pay a permit fee'],
            fields: { application: F.ref(application, 'Application', { required: true }),
                description: F.str('Description', { required: true }), amount: money('Amount', { required: true }),
                status: F.code(n('permit', 'fee-status'), 'Status', { default: 'due' }), paidOn: F.date('Paid on') } }
    ],
    lenses: [{ name: n('permit', 'permit-fee-to-invoice-item'),
        summary: 'A permit fee as an invoice line: its description and amount billed once',
        from: permitFee, to: b('invoice', 'invoice-item'),
        operations: { unitPrice: { op: 'compute', field: 'unitPrice', expression: '$.amount' },
            source: { op: 'add', field: 'source', default: 'permitFee' },
            quantity: { op: 'add', field: 'quantity', default: 1 },
            dropApplication: { op: 'remove', field: 'application' }, dropStatus: { op: 'remove', field: 'status' },
            dropPaid: { op: 'remove', field: 'paidOn' } } }],
    data: [
        { binding: 'permitApplications', dataset: n('permit', 'sample-applications'), model: application, records: {
            bp2611: { number: 'BP-2026-0611', type: 'building', applicantName: 'Alder Homes', siteAddress: '18 Birch Ln',
                description: 'Two-storey addition at the rear.', valuation: 185000, currency: 'usd',
                submittedOn: '2026-11-03', status: 'inReview', fees: 3550 },
            ep2640: { number: 'EP-2026-0640', type: 'electrical', applicantName: 'Spark Electric', siteAddress: '7 Mill Rd',
                description: 'Service upgrade to 200 A.', valuation: 6400, currency: 'usd', submittedOn: '2026-11-18',
                issuedOn: '2026-11-25', expiresOn: '2027-05-25', status: 'issued', fees: 180 },
            sp2655: { number: 'SP-2026-0655', type: 'sign', applicantName: 'Corner Bakery', siteAddress: '2 Main St',
                description: 'Lit wall sign over the door.', valuation: 3200, currency: 'usd', submittedOn: '2026-11-27',
                status: 'submitted' },
            ev2602: { number: 'EV-2026-0602', type: 'event', applicantName: 'Riverside Lights Committee',
                siteAddress: 'Riverside Park', description: 'Winter lantern walk.', submittedOn: '2026-10-20',
                status: 'denied', fees: 75 }
        } },
        { binding: 'reviewSteps', dataset: n('permit', 'sample-review-steps'), model: n('permit', 'review-step'), records: {
            zoning: { application: 'bp2611', discipline: 'Zoning', reviewer: 'K. Osei', dueOn: '2026-11-10',
                completedOn: '2026-11-09', outcome: 'approved' },
            structural: { application: 'bp2611', discipline: 'Structural', reviewer: 'M. Duarte', dueOn: '2026-11-24',
                completedOn: '2026-11-21', outcome: 'changesRequested', comments: 'Beam sizes at the opening.' },
            fire: { application: 'bp2611', discipline: 'Fire', reviewer: 'L. Kim', dueOn: '2026-12-08', outcome: 'pending' }
        } },
        { binding: 'permitFees', dataset: n('permit', 'sample-permit-fees'), model: permitFee, records: {
            f1: { application: 'bp2611', description: 'Plan review fee', amount: 1240, status: 'paid', paidOn: '2026-11-03' },
            f2: { application: 'bp2611', description: 'Building permit fee', amount: 2310, status: 'due' },
            f3: { application: 'ep2640', description: 'Electrical permit fee', amount: 180, status: 'paid',
                paidOn: '2026-11-25' },
            f4: { application: 'ev2602', description: 'Event application fee', amount: 75, status: 'refunded',
                paidOn: '2026-10-20' }
        } }
    ],
    logic: [{ name: n('permit', 'logic'), needs: { permitApplications: { model: application },
        permitFees: { model: permitFee } }, units: rules({
        permitFlow: statusFlow('permitApplications', transitions(['submitted', 'inReview', 'approved', 'issued', 'expired'],
            { submitted: ['withdrawn'], inReview: ['denied', 'withdrawn', 'submitted'] })),
        numberUnique: unique('permitApplications', 'number', 'permitApplications: the number is taken'),
        issuedOn: stampOn('permitApplications', 'issued', 'issuedOn'),
        ...datesOrdered('permitApplications', 'issuedOn', 'expiresOn'),
        feeFlow: statusFlow('permitFees', transitions(['due', 'paid', 'refunded'], { due: ['waived'] })),
        feePaidOn: stampOn('permitFees', 'paid', 'paidOn'),
        ...sumInto('permitApplications', 'fees', 'permitFees', 'amount', 'application')
    }) }],
    patterns: [
        { name: n('permit', 'application-list'), summary: 'Every permit application with its type, site and status',
            purposes: ['list of permit applications', 'permits by status', 'permit register'],
            ...tableScreen({ phone: 2, id: 'permitApplications', title: 'Permit applications',
                records: '$.data.permitApplications', add: 'New application', cols: { number: 'Number',
                    status: coded('Status', 'status', PERMIT_STATUS), type: coded('Type', 'type', PERMIT_TYPE),
                    siteAddress: 'Site', applicantName: 'Applicant', submittedOn: 'Submitted' } }) },
        { name: n('permit', 'application-detail'), summary: 'One application: its work and site beside its review and fees',
            purposes: ['permit application detail', 'review progress of a permit', 'fees of a permit'],
            tree: { component: 'panel', '<-_title': '$.data.permitApplications.bp2611.number', layout: grid(3), children: {
                about: section('Application', { terms: terms('$.data.permitApplications.bp2611', {
                    type: codedTerm('Type', PERMIT_TYPE), status: codedTerm('Status', PERMIT_STATUS),
                    applicantName: 'Applicant', siteAddress: 'Site', description: 'Work',
                    valuation: ['Valuation', { format: 'currency' }], fees: ['Fees', { format: 'currency' }],
                    submittedOn: 'Submitted' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'review', children: {
                    review: miniTable('$.data.reviewSteps', { discipline: 'Discipline', reviewer: 'Reviewer',
                        outcome: 'Outcome', dueOn: ['Due', { hideBelow: 'sm' }] },
                        { where: { application: 'bp2611' }, placement: { _tab: 'Review' } }),
                    fees: miniTable('$.data.permitFees', { description: 'Fee', amount: ['Amount',
                        { align: 'end', format: 'currency', total: 'sum' }], status: 'Status' },
                        { where: { application: 'bp2611' }, placement: { _tab: 'Fees' } })
                } }
            } },
            params: { application: path('$.data.permitApplications.bp2611', ['children.about.children.terms.<-record'],
                'The application shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: inspections, documents' } } },
        { name: n('permit', 'review-progress'), summary: 'A permit’s plan review as steps beside the reviewers’ comments',
            purposes: ['plan review progress', 'where my permit is', 'permit approval steps'],
            tree: { component: 'panel', _title: 'Plan review', layout: grid(3), children: {
                steps: section('Steps', { steps: stepper({ intake: 'Intake', zoning: 'Zoning', structural: 'Structural',
                    fire: 'Fire', issue: 'Issue' }, 'structural', ['intake', 'zoning']) }),
                comments: section('Reviews', { table: miniTable('$.data.reviewSteps', { discipline: 'Discipline',
                    outcome: 'Outcome', comments: ['Comments', { hideBelow: 'sm' }] },
                    { where: { application: 'bp2611' } }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Plan review', ['_title'], 'The heading'),
                steps: path('$.data.reviewSteps', ['children.comments.children.table.<-items'], 'The review steps') },
            slots: {} },
        { name: n('permit', 'permit-board'), summary: 'Permit applications in a column per status',
            purposes: ['permit board', 'applications waiting for review', 'permit pipeline'],
            tree: { component: 'panel', _title: 'Permits', children: {
                board: board('$.data.permitApplications', 'status', { submitted: 'Submitted', inReview: 'In review',
                    approved: 'Approved', issued: 'Issued' }, { '<-_title': '$row.number', '<-_subtitle': '$row.siteAddress' },
                { labelField: 'number' }) } },
            params: { title: str('Permits', ['_title'], 'The heading'),
                applications: path('$.data.permitApplications', ['children.board.<-records'], 'The applications') },
            slots: {} }
    ]
});

// ---- license
const CATEGORY = { business: 'General business', food: 'Food service', liquor: 'Liquor', contractor: 'Contractor',
    professional: 'Professional' };
const LICENSE_STATUS = { applied: 'Applied', active: 'Active', suspended: 'Suspended', expired: 'Expired',
    revoked: 'Revoked' };
const RENEWAL_STATUS = { due: 'Due', submitted: 'Submitted', approved: 'Approved', lapsed: 'Lapsed' };
const license_ = bundle('license', {
    title: 'Licenses',
    sources: ['NAICS (business categories, ideas)', 'State professional licensing boards (ideas)'],
    references: [
        { name: n('license', 'license-category'), summary: 'Kinds of business or professional license',
            values: values(CATEGORY) },
        { name: n('license', 'license-status'), summary: 'Whether a license is in force', values: values(LICENSE_STATUS) },
        { name: n('license', 'renewal-status'), summary: 'Where a renewal is', values: values(RENEWAL_STATUS) }
    ],
    models: [
        { name: license, summary: 'A business or professional license: its holder, category, term and status',
            purposes: ['business licenses', 'professional license lookup', 'licenses expiring soon',
                'is this contractor licensed'],
            fields: { number: F.str('Number', { required: true }), category: F.code(n('license', 'license-category'),
                'Category', { required: true }), holder: F.ref(PARTY, 'Holder'), holderName: F.str('Holder', { required: true }),
                tradeName: F.str('Trade name'), address: F.str('Business address'), holderEmail: sensitive('Holder email'),
                issuedOn: F.date('Issued'), expiresOn: F.date('Expires'), conditions: F.str('Conditions'),
                status: F.code(n('license', 'license-status'), 'Status', { default: 'applied' }) } },
        { name: renewal, summary: 'A renewal of a license for a new term, with its fee and status',
            purposes: ['renew a license', 'renewals due', 'license renewal fee'],
            fields: { license: F.ref(license, 'License', { required: true }), holderName: F.str('Holder'),
                dueOn: F.date('Due', { required: true }), submittedOn: F.date('Submitted'),
                newExpiresOn: F.date('New expiry'), fee: money('Fee'), currency: currency(),
                status: F.code(n('license', 'renewal-status'), 'Status', { default: 'due' }) } }
    ],
    data: [
        { binding: 'licenses', dataset: n('license', 'sample-licenses'), model: license, records: {
            bakery: { number: 'BL-10422', category: 'food', holderName: 'Corner Bakery LLC', tradeName: 'Corner Bakery',
                address: '2 Main St', issuedOn: '2025-12-15', expiresOn: '2026-12-14', status: 'active' },
            spark: { number: 'EC-3381', category: 'contractor', holderName: 'Spark Electric Inc', address: '40 Depot Rd',
                issuedOn: '2025-01-01', expiresOn: '2026-12-31', status: 'active', conditions: 'Residential work only.' },
            tavern: { number: 'LQ-0907', category: 'liquor', holderName: 'Old Mill Tavern', address: '7 Mill Rd',
                issuedOn: '2025-07-01', expiresOn: '2026-06-30', status: 'expired' },
            nurse: { number: 'RN-552019', category: 'professional', holderName: 'Amara Diallo',
                issuedOn: '2024-03-01', expiresOn: '2028-02-29', status: 'active' }
        } },
        { binding: 'licenseRenewals', dataset: n('license', 'sample-renewals'), model: renewal, records: {
            rBakery: { license: 'bakery', holderName: 'Corner Bakery LLC', dueOn: '2026-12-14', submittedOn: '2026-11-30',
                newExpiresOn: '2027-12-14', fee: 220, currency: 'usd', status: 'submitted' },
            rSpark: { license: 'spark', holderName: 'Spark Electric Inc', dueOn: '2026-12-31', fee: 350, currency: 'usd',
                status: 'due' },
            rTavern: { license: 'tavern', holderName: 'Old Mill Tavern', dueOn: '2026-06-30', fee: 900, currency: 'usd',
                status: 'lapsed' }
        } }
    ],
    logic: [{ name: n('license', 'logic'), needs: { licenses: { model: license }, licenseRenewals: { model: renewal } },
        units: rules({
            licenseFlow: statusFlow('licenses', transitions(['applied', 'active', 'expired', 'active'],
                { active: ['suspended', 'revoked'], suspended: ['active', 'revoked'] })),
            renewalFlow: statusFlow('licenseRenewals', transitions(['due', 'submitted', 'approved'],
                { due: ['lapsed'], submitted: ['due'] })),
            numberUnique: unique('licenses', 'number', 'licenses: the number is taken'),
            ...datesOrdered('licenses', 'issuedOn', 'expiresOn'),
            submittedOn: stampOn('licenseRenewals', 'submitted', 'submittedOn')
        }) }],
    components: [{ name: n('license', 'license-card'),
        summary: 'A license on a card: holder, number, category and when it expires', category: 'content',
        purposes: ['license card', 'business license at a glance', 'license certificate summary'],
        tree: { component: 'card', _title: 'Corner Bakery LLC', _subtitle: 'BL-10422, food service', children: {
            address: { component: 'text', muted: true, _text: '2 Main St' },
            expires: { component: 'text', _text: 'Expires 14 December 2026' } } },
        exposes: [{ path: '_title', description: 'The holder' }, { path: '_subtitle', description: 'The number and category' },
            { path: 'children.address._text', description: 'The address' },
            { path: 'children.expires._text', description: 'When it expires' }] }],
    patterns: [
        { name: n('license', 'license-list'), summary: 'Every license with its holder, category, expiry and status',
            purposes: ['license register', 'license lookup', 'licenses by category'],
            ...tableScreen({ phone: 2, id: 'licenses', title: 'Licenses', records: '$.data.licenses', add: 'New license',
                cols: { holderName: 'Holder', status: coded('Status', 'status', LICENSE_STATUS), number: 'Number',
                    category: coded('Category', 'category', CATEGORY), expiresOn: 'Expires' } }) },
        { name: n('license', 'license-detail'), summary: 'One license: its holder and term beside its renewals',
            purposes: ['license detail', 'renewal history of a license', 'license certificate'],
            tree: { component: 'panel', '<-_title': '$.data.licenses.bakery.holderName', layout: grid(3), children: {
                about: section('License', { terms: terms('$.data.licenses.bakery', { number: 'Number',
                    category: codedTerm('Category', CATEGORY), status: codedTerm('Status', LICENSE_STATUS),
                    tradeName: 'Trade name', address: 'Address', issuedOn: 'Issued', expiresOn: 'Expires',
                    conditions: 'Conditions' }) }),
                renewals: section('Renewals', { table: miniTable('$.data.licenseRenewals', { dueOn: 'Due',
                    submittedOn: ['Submitted', { hideBelow: 'sm' }], fee: ['Fee', { align: 'end', format: 'currency' }],
                    status: 'Status' }, { where: { license: 'bakery' } }) }, { placement: { span: 2 } })
            } },
            params: { license: path('$.data.licenses.bakery', ['children.about.children.terms.<-record'],
                'The license shown') },
            slots: {} },
        { name: n('license', 'renewal-calendar'), summary: 'License renewals on a month calendar by the day they are due',
            purposes: ['renewals due this month', 'renewal calendar', 'licenses about to expire'],
            tree: { component: 'panel', _title: 'Renewals', children: {
                totals: stats({ due: stat('Due', 1), submitted: stat('Submitted', 1), lapsed: stat('Lapsed', 1) }),
                calendar: calendar('$.data.licenseRenewals', 'dueOn', 'holderName', '2026-12-01') } },
            params: { title: str('Renewals', ['_title'], 'The heading'),
                renewals: path('$.data.licenseRenewals', ['children.calendar.<-records'], 'The renewals') },
            slots: {} }
    ]
});

// ---- inspection
const INSPECTION_TYPE = { building: 'Building', fire: 'Fire safety', health: 'Food and health', electrical: 'Electrical',
    housing: 'Housing' };
const INSPECTION_STATUS = { scheduled: 'Scheduled', inProgress: 'In progress', passed: 'Passed', partial: 'Partial pass',
    failed: 'Failed', cancelled: 'Cancelled' };
const SEVERITY = { minor: 'Minor', major: 'Major', critical: 'Critical' };
const VIOLATION_STATUS = { open: 'Open', corrected: 'Corrected', cited: 'Cited', closed: 'Closed' };
const inspection_ = bundle('inspection', {
    title: 'Inspections',
    sources: ['BLDS inspections (ideas)', 'FDA Food Code (violation severity, ideas)'],
    references: [
        { name: n('inspection', 'inspection-type'), summary: 'What an inspection checks', values: values(INSPECTION_TYPE) },
        { name: n('inspection', 'inspection-status'), summary: 'Where an inspection is and what it found',
            values: values(INSPECTION_STATUS) },
        { name: n('inspection', 'violation-severity'), summary: 'How serious a violation is', values: values(SEVERITY) },
        { name: n('inspection', 'violation-status'), summary: 'Whether a violation is corrected',
            values: values(VIOLATION_STATUS) }
    ],
    models: [
        { name: inspection, summary: 'An inspection of a site for a permit or license: when, by whom and the result',
            purposes: ['schedule an inspection', 'inspections today', 'failed inspections', 'inspector route'],
            fields: { type: F.code(n('inspection', 'inspection-type'), 'Type', { required: true }),
                permit: F.ref(application, 'Permit'), license: F.ref(license, 'License'),
                siteAddress: F.str('Site', { required: true }), lat: F.num('Latitude'), lng: F.num('Longitude'),
                inspector: F.str('Inspector'), scheduledAt: F.dt('Scheduled', { required: true }),
                completedAt: F.dt('Completed'), notes: F.str('Notes'),
                status: F.code(n('inspection', 'inspection-status'), 'Status', { default: 'scheduled' }),
                fines: money('Fines', { default: 0, description: 'The sum of the violations’ fines, kept by the logic' }) } },
        { name: violation, summary: 'A code violation found at an inspection, by when to correct it and any fine',
            purposes: ['code violations', 'violations to correct', 'fines for violations'],
            fields: { inspection: F.ref(inspection, 'Inspection', { required: true }), siteAddress: F.str('Site'),
                code: F.str('Code section', { required: true }), description: F.str('Description', { required: true }),
                severity: F.code(n('inspection', 'violation-severity'), 'Severity', { default: 'minor' }),
                correctBy: F.date('Correct by'), correctedOn: F.date('Corrected on'), fine: money('Fine', { default: 0 }),
                status: F.code(n('inspection', 'violation-status'), 'Status', { default: 'open' }) } }
    ],
    data: [
        { binding: 'inspections', dataset: n('inspection', 'sample-inspections'), model: inspection, records: {
            footing: { type: 'building', permit: 'bp2611', siteAddress: '18 Birch Ln', lat: 44.4772, lng: -73.2121,
                inspector: 'R. Alvarez', scheduledAt: '2026-12-07T09:00:00Z', status: 'scheduled' },
            service: { type: 'electrical', permit: 'ep2640', siteAddress: '7 Mill Rd', lat: 44.4801, lng: -73.2190,
                inspector: 'T. Nguyen', scheduledAt: '2026-12-01T13:00:00Z', status: 'passed' },
            bakery: { type: 'health', license: 'bakery', siteAddress: '2 Main St', lat: 44.4759, lng: -73.2131,
                inspector: 'S. Patel', scheduledAt: '2026-11-24T10:30:00Z', status: 'partial',
                notes: 'Walk-in cooler above 41 F.' },
            tavern: { type: 'fire', license: 'tavern', siteAddress: '7 Mill Rd', lat: 44.4801, lng: -73.2190,
                inspector: 'D. Romero', scheduledAt: '2026-11-18T15:00:00Z', status: 'failed', fines: 500 }
        } },
        { binding: 'violations', dataset: n('inspection', 'sample-violations'), model: violation, records: {
            cooler: { inspection: 'bakery', siteAddress: '2 Main St', code: 'FC 3-501.16', description: 'Cold holding above 41 F',
                severity: 'major', correctBy: '2026-11-27', correctedOn: '2026-11-26', status: 'corrected' },
            exit: { inspection: 'tavern', siteAddress: '7 Mill Rd', code: 'IFC 1031.2', description: 'Rear exit blocked',
                severity: 'critical', correctBy: '2026-11-19', fine: 500, status: 'cited' },
            extinguisher: { inspection: 'tavern', siteAddress: '7 Mill Rd', code: 'IFC 906.2',
                description: 'Extinguisher tag out of date', severity: 'minor', correctBy: '2026-12-18', status: 'open' }
        } }
    ],
    logic: [{ name: n('inspection', 'logic'), needs: { inspections: { model: inspection }, violations: { model: violation } },
        units: rules({
            inspectionFlow: statusFlow('inspections', transitions(['scheduled', 'inProgress', 'passed'],
                { scheduled: ['cancelled'], inProgress: ['scheduled', 'partial', 'failed'] })),
            violationFlow: statusFlow('violations', transitions(['open', 'corrected', 'closed'],
                { open: ['cited'], cited: ['corrected', 'closed'] })),
            correctedOn: stampOn('violations', 'corrected', 'correctedOn'),
            ...datesOrdered('inspections', 'scheduledAt', 'completedAt'),
            ...sumInto('inspections', 'fines', 'violations', 'fine', 'inspection')
        }) }],
    patterns: [
        { name: n('inspection', 'inspection-calendar'), summary: 'Inspections on a month calendar by their scheduled time',
            purposes: ['inspection calendar', 'book an inspection', 'inspections this week'],
            tree: { component: 'panel', _title: 'Inspections', children: {
                calendar: calendar('$.data.inspections', 'scheduledAt', 'siteAddress', '2026-12-01') } },
            params: { title: str('Inspections', ['_title'], 'The heading'),
                inspections: path('$.data.inspections', ['children.calendar.<-records'], 'The inspections') },
            slots: {} },
        { name: n('inspection', 'inspection-map'), summary: 'Inspections as pins on a map beside the day’s list',
            purposes: ['inspector route map', 'inspections on a map', 'sites to visit'],
            tree: { component: 'panel', _title: 'Route', layout: grid(3), children: {
                map: map('$.data.inspections', 'Inspections', 44.478, -73.215, 14, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.inspections',
                    row: { component: 'text', '<-_text': '$row.siteAddress', truncate: 1 } }
            } },
            params: { title: str('Route', ['_title'], 'The heading'),
                inspections: path('$.data.inspections', ['children.map.<-markers', 'children.list.<-items'],
                    'The inspections with lat and lng') },
            slots: {} },
        { name: n('inspection', 'inspection-detail'), summary: 'One inspection: its site and result beside its violations',
            purposes: ['inspection report', 'violations found at a site', 'inspection result'],
            tree: { component: 'panel', '<-_title': '$.data.inspections.tavern.siteAddress', layout: grid(3), children: {
                about: section('Inspection', { terms: terms('$.data.inspections.tavern', {
                    type: codedTerm('Type', INSPECTION_TYPE), inspector: 'Inspector', scheduledAt: 'Scheduled',
                    status: codedTerm('Status', INSPECTION_STATUS), fines: ['Fines', { format: 'currency' }],
                    notes: 'Notes' }) }),
                violations: section('Violations', { table: miniTable('$.data.violations', { code: 'Code',
                    description: 'Violation', severity: 'Severity', correctBy: ['Correct by', { hideBelow: 'sm' }],
                    fine: ['Fine', { align: 'end', format: 'currency', hideBelow: 'sm' }] },
                    { where: { inspection: 'tavern' } }) }, { placement: { span: 2 } })
            } },
            params: { inspection: path('$.data.inspections.tavern', ['children.about.children.terms.<-record'],
                'The inspection shown') },
            slots: {} },
        { name: n('inspection', 'violation-list'), summary: 'Every violation with its site, severity and correction date',
            purposes: ['open violations', 'violations by severity', 'code enforcement list'],
            ...tableScreen({ phone: 2, id: 'violations', title: 'Violations', records: '$.data.violations', add: false,
                cols: { description: 'Violation', severity: coded('Severity', 'severity', SEVERITY),
                    siteAddress: 'Site', code: 'Code', correctBy: 'Correct by',
                    status: coded('Status', 'status', VIOLATION_STATUS) } }) }
    ]
});

// ---- caseManagement
const CASE_STATUS = { open: 'Open', inProgress: 'In progress', waiting: 'Waiting on resident', resolved: 'Resolved',
    closed: 'Closed' };
const CASE_PRIORITY = { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' };
const CHANNEL = { phone: 'Phone', web: 'Web', app: 'Mobile app', walkIn: 'Walk-in', email: 'Email' };
const REQUEST_STATUS = { submitted: 'Submitted', accepted: 'Accepted', inProgress: 'In progress', done: 'Done',
    declined: 'Declined' };
const caseManagement_ = bundle('caseManagement', {
    title: 'Case management',
    sources: ['Open311 GeoReport v2 (service requests)', 'NIEM human services (ideas)'],
    references: [
        { name: n('case-management', 'case-status'), summary: 'Where a case is', values: values(CASE_STATUS) },
        { name: n('case-management', 'case-priority'), summary: 'How urgent a case is', values: values(CASE_PRIORITY) },
        { name: n('case-management', 'request-channel'), summary: 'How a resident reached the government',
            values: values(CHANNEL) },
        { name: n('case-management', 'request-status'), summary: 'Where a service request is', values: values(REQUEST_STATUS) }
    ],
    models: [
        { name: serviceRequest, summary: 'A request from a resident: what, where, how they reached us and its status',
            purposes: ['report a pothole', '311 service requests', 'requests from residents', 'requests on a map'],
            fields: { category: F.str('Category', { required: true }), description: F.str('Description'),
                address: F.str('Address'), lat: F.num('Latitude'), lng: F.num('Longitude'),
                channel: F.code(n('case-management', 'request-channel'), 'Channel', { default: 'web' }),
                resident: F.ref(PARTY, 'Resident'), residentName: F.str('Resident name'),
                residentPhone: sensitive('Resident phone'), residentEmail: sensitive('Resident email'),
                reportedAt: F.dt('Reported', { required: true }), case: F.ref(kase, 'Case'),
                status: F.code(n('case-management', 'request-status'), 'Status', { default: 'submitted' }) } },
        { name: kase, summary: 'A case a caseworker handles for a resident, from opening to closing',
            purposes: ['caseworker cases', 'open cases by priority', 'resident case file'],
            fields: { number: F.str('Number', { required: true }), title: F.str('Title', { required: true }),
                resident: F.ref(PARTY, 'Resident'), residentName: F.str('Resident name'),
                residentPhone: sensitive('Resident phone'), assignee: F.ref(b('human-resources', 'employee'), 'Assignee'),
                assigneeName: F.str('Assigned to'),
                priority: F.code(n('case-management', 'case-priority'), 'Priority', { default: 'normal' }),
                openedOn: F.date('Opened', { required: true }), closedOn: F.date('Closed'),
                status: F.code(n('case-management', 'case-status'), 'Status', { default: 'open' }) } },
        { name: n('case-management', 'case-activity'), summary: 'Something done on a case: a call, visit, letter or note',
            purposes: ['case notes', 'history of a case', 'log a call with a resident'],
            fields: { case: F.ref(kase, 'Case', { required: true }), kind: F.str('Kind', { required: true }),
                at: F.dt('At', { required: true }), by: F.str('By'), note: F.str('Note') } },
        { name: n('case-management', 'channel-total'), summary: 'How many requests came in by one channel, for the chart',
            purposes: ['requests by channel', 'how residents reach us', 'channel counts'],
            fields: { channel: F.code(n('case-management', 'request-channel'), 'Channel', { required: true }),
                count: F.int('Requests', { default: 0 }) } },
        { name: n('case-management', 'request-case'),
            summary: 'A service request joined with the case it opened, without the resident’s contact details',
            purposes: ['service requests with their case', 'which case handles a request', 'request and case status'],
            composes: { request: { model: serviceRequest, dataset: n('case-management', 'sample-service-requests') },
                case: { model: kase, dataset: n('case-management', 'sample-cases'), join: 'request.case' } },
            fields: { category: { ...F.str('Category'), from: 'request.category' },
                address: { ...F.str('Address'), from: 'request.address' },
                channel: { ...F.str('Channel'), from: 'request.channel' },
                reportedAt: { ...F.dt('Reported'), from: 'request.reportedAt' },
                requestStatus: { ...F.str('Request status'), from: 'request.status' },
                caseNumber: { ...F.str('Case'), from: 'case.number' },
                assigneeName: { ...F.str('Assigned to'), from: 'case.assigneeName' },
                priority: { ...F.str('Priority'), from: 'case.priority' },
                caseStatus: { ...F.str('Case status'), from: 'case.status' } } }
    ],
    data: [
        { binding: 'serviceRequests', dataset: n('case-management', 'sample-service-requests'), model: serviceRequest,
            records: {
            pothole: { category: 'Pothole', description: 'Deep hole in the bike lane.', address: 'Pine St and 3rd Ave',
                lat: 44.4781, lng: -73.2105, channel: 'app', residentName: 'Jo Bauer', reportedAt: '2026-12-02T07:40:00Z',
                status: 'accepted' },
            streetlight: { category: 'Streetlight out', address: '55 Oak St', lat: 44.4810, lng: -73.2152, channel: 'web',
                residentName: 'Pat Moreau', reportedAt: '2026-12-01T21:15:00Z', status: 'inProgress' },
            heatComplaint: { category: 'No heat in rental', description: 'Landlord has not fixed the boiler.',
                address: '12 Elm St', lat: 44.4744, lng: -73.2168, channel: 'phone', residentName: 'Rosa Lima',
                reportedAt: '2026-11-28T16:05:00Z', case: 'c118', status: 'inProgress' },
            graffiti: { category: 'Graffiti', address: 'Library rear wall', lat: 44.4766, lng: -73.2119, channel: 'walkIn',
                reportedAt: '2026-11-20T11:00:00Z', status: 'done' }
        } },
        { binding: 'cases', dataset: n('case-management', 'sample-cases'), model: kase, records: {
            c118: { number: 'C-2026-118', title: 'Rental without heat', residentName: 'Rosa Lima',
                assigneeName: 'Hugo Brandt', priority: 'urgent', openedOn: '2026-11-28', status: 'inProgress' },
            c104: { number: 'C-2026-104', title: 'Senior meal delivery', residentName: 'Walter Price',
                assigneeName: 'Ines Park', priority: 'normal', openedOn: '2026-11-09', status: 'waiting' },
            c097: { number: 'C-2026-097', title: 'Utility bill assistance', residentName: 'Dana Kerr',
                assigneeName: 'Hugo Brandt', priority: 'high', openedOn: '2026-11-02', closedOn: '2026-11-25',
                status: 'closed' }
        } },
        { binding: 'requestChannels', dataset: n('case-management', 'sample-channel-totals'),
            model: n('case-management', 'channel-total'), records: {
            phone: { channel: 'phone', count: 412 }, web: { channel: 'web', count: 655 }, app: { channel: 'app', count: 380 },
            walkIn: { channel: 'walkIn', count: 96 }, email: { channel: 'email', count: 141 }
        } },
        { binding: 'caseActivities', dataset: n('case-management', 'sample-case-activities'),
            model: n('case-management', 'case-activity'), records: {
            a1: { case: 'c118', kind: 'Call', at: '2026-11-28T16:20:00Z', by: 'Hugo Brandt',
                note: 'Took details; boiler off 3 days.' },
            a2: { case: 'c118', kind: 'Letter', at: '2026-11-29T10:00:00Z', by: 'Hugo Brandt',
                note: 'Notice sent to the landlord.' },
            a3: { case: 'c118', kind: 'Referral', at: '2026-11-30T09:30:00Z', by: 'Hugo Brandt',
                note: 'Housing inspection requested.' },
            a4: { case: 'c104', kind: 'Visit', at: '2026-11-12T14:00:00Z', by: 'Ines Park', note: 'Home assessment done.' }
        } }
    ],
    logic: [{ name: n('case-management', 'logic'), needs: { cases: { model: kase },
        serviceRequests: { model: serviceRequest } }, units: rules({
        caseFlow: statusFlow('cases', transitions(['open', 'inProgress', 'resolved', 'closed'],
            { inProgress: ['waiting'], waiting: ['inProgress', 'resolved'], resolved: ['inProgress'] })),
        requestFlow: statusFlow('serviceRequests', transitions(['submitted', 'accepted', 'inProgress', 'done'],
            { submitted: ['declined'], accepted: ['declined'] })),
        numberUnique: unique('cases', 'number', 'cases: the number is taken'),
        closedOn: stampOn('cases', 'closed', 'closedOn')
    }) }],
    patterns: [
        { name: n('case-management', 'case-board'), summary: 'Cases in a column per status with their priority',
            purposes: ['caseload board', 'cases by status', 'what my team is working on'],
            tree: { component: 'panel', _title: 'Cases', children: {
                totals: stats({ open: stat('Open cases', 2), urgent: stat('Urgent', 1), closed: stat('Closed this month', 1) }),
                board: board('$.data.cases', 'status', CASE_STATUS, { '<-_title': '$row.title',
                    '<-_subtitle': '$row.assigneeName' }, { labelField: 'title' }) } },
            params: { title: str('Cases', ['_title'], 'The heading'),
                cases: path('$.data.cases', ['children.board.<-records'], 'The cases') },
            slots: {} },
        { name: n('case-management', 'case-list'), summary: 'Every case with its number, priority, assignee and status',
            purposes: ['list of cases', 'cases assigned to me', 'urgent cases'],
            ...tableScreen({ phone: 2, id: 'cases', title: 'Cases', records: '$.data.cases', add: 'Open a case',
                cols: { title: 'Case', status: coded('Status', 'status', CASE_STATUS), number: 'Number',
                    priority: coded('Priority', 'priority', CASE_PRIORITY), assigneeName: 'Assigned to',
                    openedOn: 'Opened' } }) },
        { name: n('case-management', 'case-detail'), summary: 'One case: its resident and status beside its activities',
            purposes: ['case file', 'activities of a case', 'case history'],
            tree: { component: 'panel', '<-_title': '$.data.cases.c118.title', layout: grid(3), children: {
                about: section('Case', { terms: terms('$.data.cases.c118', { number: 'Number',
                    status: codedTerm('Status', CASE_STATUS), priority: codedTerm('Priority', CASE_PRIORITY),
                    residentName: 'Resident', assigneeName: 'Assigned to', openedOn: 'Opened' }) }),
                activities: section('Activities', { table: miniTable('$.data.caseActivities', { kind: 'Kind', at: 'At',
                    by: ['By', { hideBelow: 'sm' }], note: 'Note' }, { where: { case: 'c118' } }) },
                { placement: { span: 2 } })
            } },
            params: { case: path('$.data.cases.c118', ['children.about.children.terms.<-record'], 'The case shown') },
            slots: {} },
        { name: n('case-management', 'request-map'), summary: 'Service requests as pins on a map beside a list of them',
            purposes: ['311 map', 'service requests on a map', 'where residents reported problems'],
            tree: { component: 'panel', _title: 'Service requests', layout: grid(3), children: {
                map: map('$.data.serviceRequests', 'Requests', 44.478, -73.214, 14, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.serviceRequests',
                    row: { component: 'text', '<-_text': '$row.category', truncate: 1 } }
            } },
            params: { title: str('Service requests', ['_title'], 'The heading'),
                requests: path('$.data.serviceRequests', ['children.map.<-markers', 'children.list.<-items'],
                    'The requests with lat and lng') },
            slots: {} },
        { name: n('case-management', 'request-trend'), summary: 'Service requests by channel as bars beside a table',
            purposes: ['requests by channel', 'how residents reach us', 'service request statistics'],
            tree: { component: 'panel', _title: 'Requests by channel', layout: grid(2), children: {
                chart: section('By channel', { chart: chart('bar', '$.data.requestChannels', 'channel',
                    { count: 'Requests' }, { legend: 'none' }) }),
                table: section('Channels', { table: miniTable('$.data.requestChannels', { channel: 'Channel',
                    count: ['Requests', { align: 'end' }] }) })
            } },
            params: { title: str('Requests by channel', ['_title'], 'The heading'),
                totals: path('$.data.requestChannels', ['children.chart.children.chart.<-records',
                    'children.table.children.table.<-items'], 'The counts by channel') },
            slots: {} }
    ]
});

export const bundles = [permit_, license_, inspection_, caseManagement_];
