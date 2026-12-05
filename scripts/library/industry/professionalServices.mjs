// The `industry.professionalServices` vertical (statenet-library.md, "`industry`"): client engagements with their
// statements of work and deliverables, rate cards with a rate and cost per role, and staffing with utilization by
// person and period. An engagement is a common agreement; it moves to a business project when the work starts.
import { vertical, F, values, b, c, PARTY, rules, ok, grid, section, terms, options, tableScreen, statusFlow,
    transitions, datesOrdered, str, path, unique, stampOn, notAbove, keep, money, currency, percent, stat, stats,
    cardGrid, coded, codedTerm, chart, calendar, miniTable, board, sumInto } from './shared.mjs';

const { n, bundle } = vertical('professionalServices');
const engagement = n('engagement', 'engagement');
const sow = n('engagement', 'statement-of-work');
const rateCard = n('rate-card', 'rate-card');
const staffing = n('utilization', 'staffing-assignment');

// ---- engagement
const AGREEMENT_STATUS = { draft: 'Draft', negotiation: 'In negotiation', signed: 'Signed', active: 'Active',
    expired: 'Expired', terminated: 'Terminated' };
const BILLING = { timeAndMaterials: 'Time and materials', fixedFee: 'Fixed fee', retainer: 'Retainer',
    milestone: 'Milestones' };
const SOW_STATUS = { draft: 'Draft', inReview: 'In review', signed: 'Signed', closed: 'Closed' };
const DELIVERABLE_STATUS = { planned: 'Planned', inProgress: 'In progress', inReview: 'Client review',
    accepted: 'Accepted', rejected: 'Rejected' };
const engagement_ = bundle('engagement', {
    title: 'Engagements',
    sources: ['Silverston agreement and work effort (ideas)', 'PMI PMBOK statement of work (ideas)'],
    references: [
        { name: n('engagement', 'billing-model'), summary: 'How an engagement is billed', values: values(BILLING) },
        { name: n('engagement', 'sow-status'), summary: 'Where a statement of work is in its life',
            values: values(SOW_STATUS) },
        { name: n('engagement', 'deliverable-status'), summary: 'Where a deliverable is on its way to acceptance',
            values: values(DELIVERABLE_STATUS) }
    ],
    models: [
        { name: engagement, extends: c('agreement', 'agreement'),
            summary: 'A service agreement with a client: its billing model, partner, practice and value',
            purposes: ['client engagements', 'consulting contracts', 'engagements by partner', 'value of engagements'],
            fields: { client: F.ref(PARTY, 'Client'), partnerName: F.str('Partner'), managerName: F.str('Manager'),
                practice: F.str('Practice'),
                billingModel: F.code(n('engagement', 'billing-model'), 'Billing', { default: 'timeAndMaterials' }) } },
        { name: sow, summary: 'A statement of work under an engagement: its scope, dates and value',
            purposes: ['statements of work', 'scope of a project', 'signed SOWs', 'work orders of a client'],
            fields: { engagement: F.ref(engagement, 'Engagement', { required: true }),
                number: F.str('Number', { required: true }), title: F.str('Title', { required: true }),
                scope: F.str('Scope'), fromDate: F.date('Starts', { required: true }), thruDate: F.date('Ends'),
                value: money('Value', { default: 0 }), currency: currency(),
                status: F.code(n('engagement', 'sow-status'), 'Status', { default: 'draft' }),
                signedOn: F.date('Signed on') } },
        { name: n('engagement', 'deliverable'),
            summary: 'Something a statement of work promises, when, and whether accepted',
            purposes: ['deliverables of a project', 'what is due to the client', 'client acceptance'],
            fields: { sow: F.ref(sow, 'Statement of work', { required: true }),
                title: F.str('Deliverable', { required: true }),
                dueOn: F.date('Due', { required: true }), ownerName: F.str('Owner'),
                status: F.code(n('engagement', 'deliverable-status'), 'Status', { default: 'planned' }),
                acceptedOn: F.date('Accepted on'), acceptedBy: F.str('Accepted by'),
                document: F.ref(c('document', 'document'), 'Document') } },
        { name: n('engagement', 'sow-summary'),
            summary: 'A statement of work joined with its engagement: the client, partner, scope dates and value',
            purposes: ['statements of work with their client', 'SOWs by partner', 'statement of work summary'],
            composes: { sow: { model: sow, dataset: n('engagement', 'sample-statements-of-work') },
                engagement: { model: engagement, dataset: n('engagement', 'sample-engagements'), join: 'sow.engagement' } },
            fields: { number: { ...F.str('Number'), from: 'sow.number' }, title: { ...F.str('Title'), from: 'sow.title' },
                engagementTitle: { ...F.str('Engagement'), from: 'engagement.title' },
                client: { ...F.str('Client'), from: 'engagement.counterparty' },
                partnerName: { ...F.str('Partner'), from: 'engagement.partnerName' },
                fromDate: { ...F.date('Starts'), from: 'sow.fromDate' }, thruDate: { ...F.date('Ends'), from: 'sow.thruDate' },
                status: { ...F.str('Status'), from: 'sow.status' }, value: { ...F.num('Value'), from: 'sow.value' },
                currency: { ...F.str('Currency'), from: 'sow.currency' } } }
    ],
    lenses: [{ name: n('engagement', 'engagement-to-project'),
        summary: 'A signed engagement as an approved project: its value as the budget, the client as sponsor',
        from: engagement, to: b('project', 'project'),
        operations: { name: { op: 'rename', field: 'title', to: 'name' },
            budget: { op: 'rename', field: 'amount', to: 'budgetAmount' },
            sponsor: { op: 'rename', field: 'client', to: 'sponsor' },
            sponsorName: { op: 'rename', field: 'counterparty', to: 'sponsorName' },
            approved: { op: 'compute', field: 'status', expression: "'approved'" },
            dropType: { op: 'remove', field: 'agreementType' }, dropRenews: { op: 'remove', field: 'renewsOn' },
            dropNotice: { op: 'remove', field: 'noticeBy' }, dropPartner: { op: 'remove', field: 'partnerName' },
            dropManager: { op: 'remove', field: 'managerName' }, dropPractice: { op: 'remove', field: 'practice' },
            dropBilling: { op: 'remove', field: 'billingModel' } } }],
    data: [
        { binding: 'engagements', dataset: n('engagement', 'sample-engagements'), model: engagement, records: {
            globexPortal: { title: 'Globex customer portal', agreementType: 'service', status: 'active',
                fromDate: '2026-09-01', thruDate: '2027-02-28', amount: 480000, currency: 'usd', counterparty: 'Globex',
                partnerName: 'Helen Ward', managerName: 'Ana Ruiz', practice: 'Digital', billingModel: 'timeAndMaterials' },
            initechAudit: { title: 'Initech data audit', agreementType: 'service', status: 'signed',
                fromDate: '2026-12-07', thruDate: '2027-01-29', amount: 96000, currency: 'usd', counterparty: 'Initech',
                partnerName: 'Omar Haddad', managerName: 'Chen Li', practice: 'Data', billingModel: 'fixedFee' },
            acmeAdvisory: { title: 'Acme operations advisory', agreementType: 'service', status: 'active',
                fromDate: '2026-01-01', thruDate: '2026-12-31', renewsOn: '2027-01-01', noticeBy: '2026-12-01',
                amount: 240000, currency: 'usd', counterparty: 'Acme Corporation', partnerName: 'Helen Ward',
                practice: 'Strategy', billingModel: 'retainer' },
            umbrellaCloud: { title: 'Umbrella cloud migration', agreementType: 'service', status: 'negotiation',
                fromDate: '2027-01-15', amount: 310000, currency: 'eur', counterparty: 'Umbrella',
                partnerName: 'Omar Haddad',
                practice: 'Cloud', billingModel: 'milestone' }
        } },
        { binding: 'statementsOfWork', dataset: n('engagement', 'sample-statements-of-work'), model: sow, records: {
            portalDiscovery: { engagement: 'globexPortal', number: 'SOW-1', title: 'Discovery and design',
                scope: 'Interviews, journeys and a clickable prototype.', fromDate: '2026-09-01',
                thruDate: '2026-10-31', value: 120000, currency: 'usd', status: 'closed', signedOn: '2026-08-25' },
            portalBuild: { engagement: 'globexPortal', number: 'SOW-2', title: 'Build and launch',
                scope: 'Build the portal and run the launch.', fromDate: '2026-11-02', thruDate: '2027-02-28',
                value: 360000, currency: 'usd', status: 'signed', signedOn: '2026-10-28' },
            auditFieldwork: { engagement: 'initechAudit', number: 'SOW-1', title: 'Audit fieldwork and report',
                fromDate: '2026-12-07', thruDate: '2027-01-29', value: 96000, currency: 'usd', status: 'inReview' },
            acmeRetainer: { engagement: 'acmeAdvisory', number: 'SOW-1', title: 'Operations advisory retainer',
                scope: 'Monthly advisory days and a quarterly review.', fromDate: '2026-01-01', thruDate: '2026-12-31',
                value: 240000, currency: 'usd', status: 'signed', signedOn: '2025-12-15' },
            cloudMigration: { engagement: 'umbrellaCloud', number: 'SOW-1', title: 'Migration in three waves',
                fromDate: '2027-01-15', value: 310000, currency: 'eur', status: 'draft' }
        } },
        { binding: 'deliverables', dataset: n('engagement', 'sample-deliverables'), model: n('engagement', 'deliverable'),
            records: {
            prototype: { sow: 'portalDiscovery', title: 'Clickable prototype', dueOn: '2026-10-23', ownerName: 'Chen Li',
                status: 'accepted', acceptedOn: '2026-10-29', acceptedBy: 'Maya Chen' },
            accountPages: { sow: 'portalBuild', title: 'Account pages release', dueOn: '2026-12-11',
                ownerName: 'Dana Park', status: 'inProgress' },
            billingPages: { sow: 'portalBuild', title: 'Billing pages release', dueOn: '2027-01-22',
                ownerName: 'Dana Park', status: 'planned' },
            launchPlan: { sow: 'portalBuild', title: 'Launch plan', dueOn: '2026-12-04', ownerName: 'Ana Ruiz',
                status: 'inReview' },
            auditReport: { sow: 'auditFieldwork', title: 'Audit report', dueOn: '2027-01-29', ownerName: 'Chen Li',
                status: 'planned' }
        } }
    ],
    logic: [{ name: n('engagement', 'logic'), needs: { engagements: { model: engagement },
        statementsOfWork: { model: sow }, deliverables: { model: n('engagement', 'deliverable') } }, units: rules({
        engagementFlow: statusFlow('engagements', transitions(['draft', 'negotiation', 'signed', 'active', 'expired'],
            { negotiation: ['draft'], active: ['terminated'], signed: ['terminated'] })),
        sowFlow: statusFlow('statementsOfWork', transitions(['draft', 'inReview', 'signed', 'closed'],
            { inReview: ['draft'] })),
        deliverableFlow: statusFlow('deliverables', transitions(['planned', 'inProgress', 'inReview', 'accepted'],
            { inReview: ['rejected'], rejected: ['inProgress'] })),
        signedOn: stampOn('statementsOfWork', 'signed', 'signedOn'),
        acceptedOn: stampOn('deliverables', 'accepted', 'acceptedOn'),
        ...sumInto('engagements', 'amount', 'statementsOfWork', 'value', 'engagement'),
        ...datesOrdered('statementsOfWork')
    }) }],
    components: [{ name: n('engagement', 'engagement-card'),
        summary: 'An engagement on a card: title, client, partner and value', category: 'content',
        purposes: ['engagement card', 'client engagement at a glance', 'engagement summary'],
        tree: { component: 'card', _title: 'Globex customer portal', _subtitle: 'Globex, partner Helen Ward', children: {
            dates: { component: 'text', muted: true, _text: '1 September 2026 to 28 February 2027' },
            value: stat('Value', 480000, { format: 'currency', currency: 'USD' }) } },
        exposes: [{ path: '_title', description: 'The engagement title' },
            { path: '_subtitle', description: 'The client and partner' },
            { path: 'children.dates._text', description: 'The dates' },
            { path: 'children.value.value', description: 'The value' }] }],
    patterns: [
        { name: n('engagement', 'engagement-list'), summary: 'Every engagement with client, partner, billing and value',
            purposes: ['list of engagements', 'engagements by partner', 'active client work'],
            ...tableScreen({ phone: 2, id: 'engagements', title: 'Engagements', records: '$.data.engagements',
                add: 'New engagement', cols: { title: 'Engagement', status: coded('Status', 'status', AGREEMENT_STATUS),
                    counterparty: 'Client', partnerName: 'Partner',
                    billingModel: coded('Billing', 'billingModel', BILLING),
                    amount: ['Value', 'amount', { format: 'currency', align: 'end' }], thruDate: 'Ends' } }) },
        { name: n('engagement', 'engagement-detail'), summary: 'One engagement: its terms beside its SOWs and deliverables',
            purposes: ['engagement page', 'statements of work of a client', 'deliverables of an engagement'],
            tree: { component: 'panel', '<-_title': '$.data.engagements.globexPortal.title', layout: grid(3), children: {
                about: section('Engagement', {
                    terms: terms('$.data.engagements.globexPortal', { counterparty: 'Client', partnerName: 'Partner',
                        managerName: 'Manager', billingModel: codedTerm('Billing', BILLING),
                        status: codedTerm('Status', AGREEMENT_STATUS), fromDate: 'Starts', thruDate: 'Ends',
                        amount: ['Value', { format: 'currency' }] }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'sows', children: {
                    sows: miniTable('$.data.statementsOfWork', { title: 'Statement of work', number: 'Number',
                        status: ['Status', { options: options(SOW_STATUS) }],
                        value: ['Value', { format: 'currency', align: 'end', hideBelow: 'sm' }] },
                    { where: { engagement: 'globexPortal' }, placement: { _tab: 'Statements of work' } }),
                    deliverables: miniTable('$.data.deliverables', { title: 'Deliverable', dueOn: 'Due',
                        status: ['Status', { options: options(DELIVERABLE_STATUS) }],
                        ownerName: ['Owner', { hideBelow: 'sm' }] },
                    { where: { sow: 'portalBuild' }, placement: { _tab: 'Deliverables' } })
                } }
            } },
            params: { engagement: path('$.data.engagements.globexPortal', ['children.about.children.terms.<-record'],
                'The engagement shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: staffing, invoices, risks' } } },
        { name: n('engagement', 'deliverable-board'), summary: 'Deliverables in a column per status up to acceptance',
            purposes: ['deliverables board', 'what waits for client review', 'accepted deliverables'],
            tree: { component: 'panel', _title: 'Deliverables', children: {
                board: board('$.data.deliverables', 'status', DELIVERABLE_STATUS,
                    { '<-_title': '$row.title', '<-_subtitle': '$row.dueOn' }, { labelField: 'title' }) } },
            params: { title: str('Deliverables', ['_title'], 'The heading'),
                deliverables: path('$.data.deliverables', ['children.board.<-records'], 'The deliverables') },
            slots: {} },
        { name: n('engagement', 'deliverable-calendar'), summary: 'Deliverables on a month calendar by due date',
            purposes: ['deliverable due dates', 'client delivery calendar', 'what is due this month'],
            tree: { component: 'panel', _title: 'Due dates', children: {
                calendar: calendar('$.data.deliverables', 'dueOn', 'title', '2026-12-01') } },
            params: { title: str('Due dates', ['_title'], 'The heading'),
                deliverables: path('$.data.deliverables', ['children.calendar.<-records'], 'The deliverables shown') },
            slots: {} }
    ]
});

// ---- rateCard
const CARD_STATUS = { draft: 'Draft', active: 'Active', retired: 'Retired' };
const SENIORITY = { analyst: 'Analyst', consultant: 'Consultant', senior: 'Senior consultant', manager: 'Manager',
    director: 'Director', partner: 'Partner' };
const RATE_UNIT = { hour: 'Per hour', day: 'Per day' };
const rateCard_ = bundle('rateCard', {
    title: 'Rate cards',
    sources: ['Professional services automation rate cards (ideas)'],
    references: [
        { name: n('rate-card', 'rate-card-status'), summary: 'Whether a rate card is in use', values: values(CARD_STATUS) },
        { name: n('rate-card', 'seniority'), summary: 'Levels of staff a rate card prices', values: values(SENIORITY) },
        { name: n('rate-card', 'rate-unit'), summary: 'What a rate is charged per', values: values(RATE_UNIT) }
    ],
    models: [
        { name: rateCard, summary: 'The rates a firm charges, standard or for one client, for a time and currency',
            purposes: ['rate cards', 'client specific rates', 'standard billing rates'],
            fields: { name: F.str('Name', { required: true }), client: F.ref(PARTY, 'Client'), clientName: F.str('Client'),
                currency: currency(), fromDate: F.date('From', { required: true }), thruDate: F.date('Thru'),
                discount: percent('Discount (%)', { default: 0 }),
                status: F.code(n('rate-card', 'rate-card-status'), 'Status', { default: 'draft' }) } },
        { name: n('rate-card', 'role-rate'), summary: 'The rate and cost of a role on a rate card, and its margin',
            purposes: ['rate per role', 'margin by role', 'cost and bill rates', 'what a consultant costs'],
            fields: { rateCard: F.ref(rateCard, 'Rate card', { required: true }), role: F.str('Role', { required: true }),
                seniority: F.code(n('rate-card', 'seniority'), 'Seniority', { required: true }),
                unit: F.code(n('rate-card', 'rate-unit'), 'Unit', { default: 'hour' }),
                rate: money('Rate', { required: true }), cost: money('Cost'),
                margin: F.num('Margin (%)', { description: 'Rate less cost over rate, kept by the logic' }) } }
    ],
    data: [
        { binding: 'rateCards', dataset: n('rate-card', 'sample-rate-cards'), model: rateCard, records: {
            standard2026: { name: 'Standard 2026', currency: 'usd', fromDate: '2026-01-01', thruDate: '2026-12-31',
                status: 'active' },
            standard2027: { name: 'Standard 2027', currency: 'usd', fromDate: '2027-01-01', status: 'draft' },
            globex: { name: 'Globex framework', clientName: 'Globex', currency: 'usd', fromDate: '2026-09-01',
                discount: 8, status: 'active' },
            standard2025: { name: 'Standard 2025', currency: 'usd', fromDate: '2025-01-01', thruDate: '2025-12-31',
                status: 'retired' }
        } },
        { binding: 'roleRates', dataset: n('rate-card', 'sample-role-rates'), model: n('rate-card', 'role-rate'), records: {
            analyst: { rateCard: 'standard2026', role: 'Business analyst', seniority: 'analyst', unit: 'hour', rate: 140,
                cost: 62, margin: 55.7 },
            consultant: { rateCard: 'standard2026', role: 'Consultant', seniority: 'consultant', unit: 'hour', rate: 190,
                cost: 85, margin: 55.3 },
            senior: { rateCard: 'standard2026', role: 'Senior engineer', seniority: 'senior', unit: 'hour', rate: 240,
                cost: 110, margin: 54.2 },
            manager: { rateCard: 'standard2026', role: 'Engagement manager', seniority: 'manager', unit: 'hour',
                rate: 290, cost: 140, margin: 51.7 },
            partner: { rateCard: 'standard2026', role: 'Partner', seniority: 'partner', unit: 'day', rate: 4200,
                cost: 2100, margin: 50 }
        } }
    ],
    logic: [{ name: n('rate-card', 'logic'), needs: { rateCards: { model: rateCard },
        roleRates: { model: n('rate-card', 'role-rate') } }, units: rules({
        cardFlow: statusFlow('rateCards', transitions(['draft', 'active', 'retired'])),
        nameUnique: unique('rateCards', 'name', 'rateCards: a rate card of that name exists'),
        costNotAboveRate: notAbove('roleRates', 'cost', 'rate', 'roleRates: the cost is above the rate'),
        ...keep('roleRates', 'margin',
            'round(($.data.roleRates.{id}.rate - $.data.roleRates.{id}.cost) / $.data.roleRates.{id}.rate * 100, 1)',
            ['rate', 'cost'], '$.data.roleRates.{id}.rate > 0 && $.data.roleRates.{id}.cost !== undefined'),
        ...datesOrdered('rateCards')
    }) }],
    patterns: [
        { name: n('rate-card', 'rate-card-list'), summary: 'Rate cards with their client, dates, discount and status',
            purposes: ['list of rate cards', 'client rate agreements', 'which rates are active'],
            ...tableScreen({ phone: 2, id: 'rateCards', title: 'Rate cards', records: '$.data.rateCards',
                add: 'New rate card', cols: { name: 'Rate card', status: coded('Status', 'status', CARD_STATUS),
                    clientName: 'Client', fromDate: 'From', thruDate: 'Thru',
                    discount: ['Discount', 'discount', { align: 'end' }] } }) },
        { name: n('rate-card', 'rate-card-editor'), summary: 'A rate card’s terms beside its role rates, edited in place',
            purposes: ['edit rates', 'set the rate of a role', 'rates and margins of a card'],
            tree: { component: 'panel', '<-_title': '$.data.rateCards.standard2026.name', layout: grid(3), children: {
                card: section('Rate card', { form: { component: 'form', children: {
                    name: { component: 'textField', _label: 'Name', '<-value': '$.data.rateCards.standard2026.name' },
                    status: { component: 'selectField', _label: 'Status', options: options(CARD_STATUS),
                        '<-value': '$.data.rateCards.standard2026.status' },
                    discount: { component: 'numberField', _label: 'Discount (%)',
                        '<-value': '$.data.rateCards.standard2026.discount' }
                }, actions: ok('Save') } }),
                rates: section('Role rates', {
                    table: miniTable('$.data.roleRates', { role: 'Role',
                        rate: ['Rate', { edit: 'number', format: 'currency', align: 'end' }],
                        cost: ['Cost', { edit: 'number', format: 'currency', align: 'end', hideBelow: 'sm' }],
                        margin: ['Margin (%)', { align: 'end' }],
                        unit: ['Unit', { options: options(RATE_UNIT), hideBelow: 'sm' }] },
                    { where: { rateCard: 'standard2026' } }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        add: { component: 'button', variant: 'soft', icon: 'plus', _title: 'Add role' } } }
                }, { placement: { span: 2 } })
            } },
            params: { card: path('$.data.rateCards.standard2026', ['children.card.children.form.children.name.<-value'],
                'The rate card edited') },
            slots: {} },
        { name: n('rate-card', 'role-rate-cards'), summary: 'Role rates as cards with rate, cost and margin',
            purposes: ['rates at a glance', 'price list of roles', 'margin per role'],
            tree: { component: 'panel', _title: 'Rates', children: {
                cards: cardGrid('$.data.roleRates', { component: 'card', '<-_title': '$row.role', children: {
                    terms: terms('$row', { seniority: codedTerm('Seniority', SENIORITY),
                        rate: ['Rate', { format: 'currency' }], cost: ['Cost', { format: 'currency' }],
                        unit: codedTerm('Unit', RATE_UNIT) }),
                    margin: { component: 'meter', _label: 'Margin', '<-value': '$row.margin', max: 100,
                        format: 'percent' } } })
            } },
            params: { title: str('Rates', ['_title'], 'The heading'),
                rates: path('$.data.roleRates', ['children.cards.<-records'], 'The role rates') },
            slots: {} }
    ]
});

// ---- utilization
const STAFFING_STATUS = { proposed: 'Proposed', softBooked: 'Soft booked', confirmed: 'Confirmed',
    released: 'Released' };
const utilization_ = bundle('utilization', {
    title: 'Staffing and utilization',
    sources: ['SPI Research PS Maturity benchmark (utilization, ideas)', 'Silverston work effort assignment (ideas)'],
    references: [{ name: n('utilization', 'staffing-status'), summary: 'How firm a staffing assignment is',
        values: values(STAFFING_STATUS) }],
    models: [
        { name: staffing, summary: 'A person staffed on an engagement in a role for a time, at a share of their week',
            purposes: ['staffing plan', 'who is on which engagement', 'book consultants', 'bench and availability'],
            fields: { engagement: F.ref(engagement, 'Engagement', { required: true }),
                engagementTitle: F.str('Engagement name'),
                person: F.ref(PARTY, 'Person'), personName: F.str('Person name', { required: true }),
                employee: F.ref(b('human-resources', 'employee'), 'Employee'), role: F.str('Role'),
                fromDate: F.date('From', { required: true }), thruDate: F.date('Thru'),
                allocation: percent('Allocation (%)', { default: 100 }),
                hoursPerWeek: F.num('Hours a week', { description: 'Forty times the allocation, kept by the logic' }),
                billable: F.bool('Billable', { default: true }),
                status: F.code(n('utilization', 'staffing-status'), 'Status', { default: 'proposed' }) } },
        { name: n('utilization', 'utilization'), summary: 'A person’s available, billable and other hours in a period',
            purposes: ['utilization by person', 'billable utilization this month', 'who is under target'],
            fields: { person: F.ref(PARTY, 'Person'), personName: F.str('Person name', { required: true }),
                period: F.str('Period', { required: true, validators: { pattern: '^[0-9]{4}-[0-9]{2}$' } }),
                availableHours: F.num('Available', { required: true, validators: { range: { min: 0 } } }),
                billableHours: F.num('Billable', { default: 0, validators: { range: { min: 0 } } }),
                otherHours: F.num('Other', { default: 0, validators: { range: { min: 0 } } }),
                utilization: F.num('Utilization (%)', { description: 'Billable over available, kept by the logic' }),
                target: percent('Target (%)', { default: 75 }) } }
    ],
    data: [
        { binding: 'staffing', dataset: n('utilization', 'sample-staffing'), model: staffing, records: {
            anaPortal: { engagement: 'globexPortal', engagementTitle: 'Globex customer portal', personName: 'Ana Ruiz',
                role: 'Engagement manager', fromDate: '2026-09-01', thruDate: '2027-02-28', allocation: 80,
                hoursPerWeek: 32, billable: true, status: 'confirmed' },
            danaPortal: { engagement: 'globexPortal', engagementTitle: 'Globex customer portal', personName: 'Dana Park',
                role: 'Senior engineer', fromDate: '2026-11-02', thruDate: '2027-02-28', allocation: 100,
                hoursPerWeek: 40, billable: true, status: 'confirmed' },
            chenAudit: { engagement: 'initechAudit', engagementTitle: 'Initech data audit', personName: 'Chen Li',
                role: 'Consultant', fromDate: '2026-12-07', thruDate: '2027-01-29', allocation: 60, hoursPerWeek: 24,
                billable: true, status: 'softBooked' },
            benAdvisory: { engagement: 'acmeAdvisory', engagementTitle: 'Acme operations advisory',
                personName: 'Ben Okafor', role: 'Business analyst', fromDate: '2026-06-01', thruDate: '2026-11-27',
                allocation: 50, hoursPerWeek: 20, billable: true, status: 'released' },
            benCloud: { engagement: 'umbrellaCloud', engagementTitle: 'Umbrella cloud migration', personName: 'Ben Okafor',
                role: 'Business analyst', fromDate: '2027-01-15', allocation: 100, hoursPerWeek: 40, billable: true,
                status: 'proposed' }
        } },
        { binding: 'utilization', dataset: n('utilization', 'sample-utilization'), model: n('utilization', 'utilization'),
            records: {
            anaNov: { personName: 'Ana Ruiz', period: '2026-11', availableHours: 152, billableHours: 124,
                otherHours: 22, utilization: 81.6, target: 75 },
            danaNov: { personName: 'Dana Park', period: '2026-11', availableHours: 160, billableHours: 148,
                otherHours: 8, utilization: 92.5, target: 80 },
            chenNov: { personName: 'Chen Li', period: '2026-11', availableHours: 144, billableHours: 86,
                otherHours: 40, utilization: 59.7, target: 75 },
            benNov: { personName: 'Ben Okafor', period: '2026-11', availableHours: 160, billableHours: 72,
                otherHours: 64, utilization: 45, target: 75 },
            helenNov: { personName: 'Helen Ward', period: '2026-11', availableHours: 120, billableHours: 54,
                otherHours: 60, utilization: 45, target: 50 }
        } }
    ],
    logic: [{ name: n('utilization', 'logic'), needs: { staffing: { model: staffing },
        utilization: { model: n('utilization', 'utilization') } }, units: rules({
        staffingFlow: statusFlow('staffing', transitions(['proposed', 'softBooked', 'confirmed', 'released'],
            { proposed: ['confirmed', 'released'], softBooked: ['released'] })),
        ...keep('staffing', 'hoursPerWeek', 'round($.data.staffing.{id}.allocation * 40 / 100, 1)', ['allocation']),
        ...keep('utilization', 'utilization',
            'round($.data.utilization.{id}.billableHours / $.data.utilization.{id}.availableHours * 100, 1)',
            ['billableHours', 'availableHours'], '$.data.utilization.{id}.availableHours > 0'),
        ...datesOrdered('staffing')
    }) }],
    patterns: [
        { name: n('utilization', 'staffing-list'), summary: 'Staffing assignments with person, engagement, share and status',
            purposes: ['staffing list', 'who is booked where', 'soft bookings to confirm'],
            ...tableScreen({ phone: 2, id: 'staffing', title: 'Staffing', records: '$.data.staffing', add: 'Staff someone',
                cols: { personName: 'Person', status: coded('Status', 'status', STAFFING_STATUS),
                    engagementTitle: 'Engagement', role: 'Role',
                    allocation: ['Allocation', 'allocation', { align: 'end' }], fromDate: 'From', thruDate: 'Thru' },
                extra: { groupBy: 'personName' } }) },
        { name: n('utilization', 'staffing-timeline'), summary: 'Each person’s assignments on a timeline by engagement',
            purposes: ['resource plan', 'staffing timeline', 'who is free next month'],
            tree: { component: 'panel', _title: 'Resource plan', children: {
                timeline: calendar('$.data.staffing', 'fromDate', 'engagementTitle', '2026-11-01', { view: 'timeline',
                    scale: 'month', endField: 'thruDate', resourceField: 'personName', _resource: 'Person' }) } },
            params: { title: str('Resource plan', ['_title'], 'The heading'),
                staffing: path('$.data.staffing', ['children.timeline.<-records'], 'The assignments shown') },
            slots: {} },
        { name: n('utilization', 'utilization-chart'),
            summary: 'Billable and other hours per person this period, with stats',
            purposes: ['utilization chart', 'billable hours by person', 'team utilization against target'],
            tree: { component: 'panel', _title: 'Utilization', children: {
                totals: stats({ team: stat('Team utilization', 65.8, { format: 'percent' }),
                    billable: stat('Billable hours', 484), under: stat('Under target', 3) }),
                chart: chart('bar', '$.data.utilization', 'personName',
                    { billableHours: 'Billable', otherHours: 'Other' }, { _title: 'Hours in November', stacked: true })
            } },
            params: { title: str('Utilization', ['_title'], 'The heading'),
                utilization: path('$.data.utilization', ['children.chart.<-records'], 'Hours per person') },
            slots: {} },
        { name: n('utilization', 'utilization-table'), summary: 'Utilization by person and period against target',
            purposes: ['utilization report', 'utilization by period', 'people under target'],
            ...tableScreen({ phone: 2, id: 'utilization', title: 'Utilization', records: '$.data.utilization', add: false,
                cols: { personName: 'Person', utilization: ['Utilization (%)', 'utilization', { align: 'end' }],
                    period: 'Period', billableHours: ['Billable', 'billableHours', { align: 'end', total: 'sum' }],
                    availableHours: ['Available', 'availableHours', { align: 'end', total: 'sum' }],
                    target: ['Target (%)', 'target', { align: 'end' }] },
                extra: { groupBy: 'period' } }) }
    ]
});

export const bundles = [engagement_, rateCard_, utilization_];
