// The `industry.legal` vertical (statenet-library.md, "`industry`"): matters and the parties to them, court filings
// and deadlines, time and billing coded the LEDES/UTBMS way, and conflict checks before a matter is opened. Client
// identities, narratives and matter facts are privileged: the narratives and facts are marked sensitive.
import { vertical, F, values, b, PARTY, rules, ok, grid, section, terms, options, tableScreen, statusFlow,
    transitions, datesOrdered, str, path, unique, stampOn, keep, money, currency, percent, stat, stats, coded,
    codedTerm, chart, calendar, timeline, stepper, miniTable, board, sumInto } from './shared.mjs';

const { n, bundle } = vertical('legal');
const matter = n('matter', 'matter');
const filing = n('filing', 'filing');
const timeEntry = n('time-billing', 'legal-time-entry');
const legalInvoice = n('time-billing', 'legal-invoice');
const conflictSearch = n('conflict-check', 'conflict-search');

// ---- matter
const MATTER_STATUS = { intake: 'Intake', open: 'Open', onHold: 'On hold', closed: 'Closed' };
const PRACTICE = { litigation: 'Litigation', corporate: 'Corporate', employment: 'Employment',
    realEstate: 'Real estate', intellectualProperty: 'Intellectual property', family: 'Family' };
const PARTY_ROLE = { client: 'Client', opposingParty: 'Opposing party', opposingCounsel: 'Opposing counsel',
    witness: 'Witness', expert: 'Expert', court: 'Court' };
const matter_ = bundle('matter', {
    title: 'Matters',
    sources: ['LEDES 1998B and XML 2.x (matter identifiers)', 'SALI Legal Matter Specification Standard (ideas)'],
    references: [
        { name: n('matter', 'matter-status'), summary: 'Where a matter is in its life', values: values(MATTER_STATUS) },
        { name: n('matter', 'practice-area'), summary: 'The area of law a matter belongs to', values: values(PRACTICE) },
        { name: n('matter', 'party-role'), summary: 'The part someone plays in a matter', values: values(PARTY_ROLE) }
    ],
    models: [
        { name: matter, summary: 'A legal matter for a client: its number, practice area, lead lawyer, budget and status',
            purposes: ['open matters', 'cases of a client', 'matters by practice area', 'matter budget'],
            fields: { number: F.str('Matter number', { required: true }), title: F.str('Title', { required: true }),
                client: F.ref(PARTY, 'Client'), clientName: F.str('Client name'),
                practiceArea: F.code(n('matter', 'practice-area'), 'Practice area', { required: true }),
                responsible: F.str('Responsible lawyer'), openedOn: F.date('Opened'), closedOn: F.date('Closed'),
                budget: money('Budget'), currency: currency(),
                status: F.code(n('matter', 'matter-status'), 'Status', { default: 'intake' }),
                description: F.str('Description', { sensitive: true, description: 'Privileged facts of the matter' }) } },
        { name: n('matter', 'matter-party'), summary: 'A party to a matter in a role, and who represents them',
            purposes: ['parties to a case', 'opposing counsel', 'witnesses and experts of a matter'],
            relates: { from: matter, to: PARTY },
            fields: { role: F.code(n('matter', 'party-role'), 'Role', { required: true }), name: F.str('Name'),
                representedBy: F.str('Represented by'), note: F.str('Note') } }
    ],
    data: [
        { binding: 'matters', dataset: n('matter', 'sample-matters'), model: matter, records: {
            harborLease: { number: 'M-2026-0412', title: 'Harbor Foods lease renewal', clientName: 'Harbor Foods',
                practiceArea: 'realEstate', responsible: 'Ines Duarte', openedOn: '2026-09-15', budget: 18000,
                currency: 'usd', status: 'open' },
            okaforDismissal: { number: 'M-2026-0455', title: 'Okafor v. Lindell Logistics', clientName: 'Ben Okafor',
                practiceArea: 'employment', responsible: 'Marcus Webb', openedOn: '2026-10-02', budget: 45000,
                currency: 'usd', status: 'open' },
            vexaPatent: { number: 'M-2026-0478', title: 'Vexa sensor patent dispute', clientName: 'Vexa Labs',
                practiceArea: 'intellectualProperty', responsible: 'Ines Duarte', openedOn: '2026-10-21',
                budget: 120000, currency: 'usd', status: 'onHold' },
            northwindMerger: { number: 'M-2026-0501', title: 'Northwind acquisition of Tidal', clientName: 'Northwind',
                practiceArea: 'corporate', responsible: 'Sofia Brandt', status: 'intake', currency: 'usd' },
            parkEstate: { number: 'M-2025-0890', title: 'Park family trust', clientName: 'Dana Park',
                practiceArea: 'family', responsible: 'Marcus Webb', openedOn: '2025-11-03', closedOn: '2026-11-28',
                budget: 8000, currency: 'usd', status: 'closed' }
        } },
        { binding: 'matterParties', dataset: n('matter', 'sample-matter-parties'), model: n('matter', 'matter-party'),
            records: {
            mp1: { from: 'okaforDismissal', to: 'benOkafor', fromDate: '2026-10-02', role: 'client', name: 'Ben Okafor' },
            mp2: { from: 'okaforDismissal', to: 'lindell', fromDate: '2026-10-02', role: 'opposingParty',
                name: 'Lindell Logistics', representedBy: 'Crane & Holt LLP' },
            mp3: { from: 'okaforDismissal', to: 'mayaChen', fromDate: '2026-10-20', role: 'witness', name: 'Maya Chen' },
            mp4: { from: 'okaforDismissal', to: 'countyCourt', fromDate: '2026-10-09', role: 'court',
                name: 'Superior Court of Harbor County' }
        } }
    ],
    logic: [{ name: n('matter', 'logic'), needs: { matters: { model: matter } }, units: rules({
        matterFlow: statusFlow('matters', transitions(['intake', 'open', 'closed'],
            { open: ['onHold'], onHold: ['open', 'closed'], intake: ['closed'] })),
        numberUnique: unique('matters', 'number', 'matters: the matter number is taken'),
        openedOn: stampOn('matters', 'open', 'openedOn'),
        closedOn: stampOn('matters', 'closed', 'closedOn'),
        ...datesOrdered('matters', 'openedOn', 'closedOn')
    }) }],
    components: [{ name: n('matter', 'matter-summary-card'), summary: 'A matter on a card: number, title, client, lawyer and budget',
        category: 'content', purposes: ['matter summary card', 'case at a glance', 'matter header'],
        tree: { component: 'card', _title: 'Okafor v. Lindell Logistics', _subtitle: 'M-2026-0455, Employment', children: {
            terms: { component: 'descriptionList', record: { clientName: 'Ben Okafor', responsible: 'Marcus Webb', budget: 45000 },
                items: { clientName: { _term: 'Client', field: 'clientName' },
                    responsible: { _term: 'Responsible', field: 'responsible' },
                    budget: { _term: 'Budget', field: 'budget', format: 'currency', currency: 'USD' } } } } },
        exposes: [{ path: '_title', description: 'The matter title' },
            { path: '_subtitle', description: 'The matter number and practice area' },
            { path: 'children.terms.record', description: 'The matter: clientName, responsible and budget' }] }],
    patterns: [
        { name: n('matter', 'matter-list'), summary: 'Every matter with its number, client, practice area and status',
            purposes: ['list of matters', 'find a case', 'matters of a lawyer'],
            ...tableScreen({ phone: 2, id: 'matters', title: 'Matters', records: '$.data.matters', add: 'Open matter',
                cols: { title: 'Matter', status: coded('Status', 'status', MATTER_STATUS), number: 'Number',
                    clientName: 'Client', practiceArea: coded('Practice', 'practiceArea', PRACTICE),
                    responsible: 'Responsible', openedOn: 'Opened' } }) },
        { name: n('matter', 'matter-detail'), summary: 'One matter: its facts beside its parties and its deadlines',
            purposes: ['matter page', 'parties and deadlines of a case', 'matter summary'],
            tree: { component: 'panel', '<-_title': '$.data.matters.okaforDismissal.title', layout: grid(3), children: {
                about: section('Matter', {
                    terms: terms('$.data.matters.okaforDismissal', { number: 'Number', clientName: 'Client',
                        practiceArea: codedTerm('Practice area', PRACTICE), responsible: 'Responsible',
                        status: codedTerm('Status', MATTER_STATUS), openedOn: 'Opened',
                        budget: ['Budget', { format: 'currency' }] }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'parties', children: {
                    parties: miniTable('$.data.matterParties', { name: 'Name',
                        role: ['Role', { options: options(PARTY_ROLE) }],
                        representedBy: ['Represented by', { hideBelow: 'sm' }] },
                    { where: { from: 'okaforDismissal' }, placement: { _tab: 'Parties' } }),
                    deadlines: miniTable('$.data.courtDeadlines', { title: 'Deadline', dueOn: 'Due',
                        responsible: ['Responsible', { hideBelow: 'sm' }] },
                        { where: { matter: 'okaforDismissal' }, placement: { _tab: 'Deadlines' } })
                } }
            } },
            params: { matter: path('$.data.matters.okaforDismissal', ['children.about.children.terms.<-record'],
                'The matter shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: filings, time, documents' } } },
        { name: n('matter', 'matter-board'), summary: 'Matters in a column per status, from intake to closed',
            purposes: ['matter pipeline', 'new matters in intake', 'matters on hold'],
            tree: { component: 'panel', _title: 'Matters', children: {
                board: board('$.data.matters', 'status', MATTER_STATUS,
                    { '<-_title': '$row.title', '<-_subtitle': '$row.responsible' }, { labelField: 'title' }) } },
            params: { title: str('Matters', ['_title'], 'The heading'),
                matters: path('$.data.matters', ['children.board.<-records'], 'The matters') },
            slots: {} }
    ]
});

// ---- filing
const FILING_KIND = { complaint: 'Complaint', answer: 'Answer', motion: 'Motion', brief: 'Brief',
    discovery: 'Discovery', notice: 'Notice' };
const FILING_STATUS = { draft: 'Draft', filed: 'Filed', accepted: 'Accepted', rejected: 'Rejected' };
const DEADLINE_STATUS = { upcoming: 'Upcoming', met: 'Met', extended: 'Extended', missed: 'Missed' };
const filing_ = bundle('filing', {
    title: 'Filings and deadlines',
    sources: ['Federal Rules of Civil Procedure (deadline rules, ideas)', 'OASIS LegalXML ECF 5 (ideas)'],
    references: [
        { name: n('filing', 'filing-kind'), summary: 'Kinds of court filing', values: values(FILING_KIND) },
        { name: n('filing', 'filing-status'), summary: 'Where a filing is with the court', values: values(FILING_STATUS) },
        { name: n('filing', 'deadline-status'), summary: 'Whether a court deadline was met',
            values: values(DEADLINE_STATUS) }
    ],
    models: [
        { name: filing, summary: 'A document filed with a court in a matter: its kind, docket and when it was filed',
            purposes: ['court filings of a case', 'docket of a matter', 'motions filed', 'e-filing status'],
            fields: { matter: F.ref(matter, 'Matter', { required: true }), title: F.str('Title', { required: true }),
                kind: F.code(n('filing', 'filing-kind'), 'Kind', { required: true }), court: F.str('Court'),
                docketNumber: F.str('Docket number'), filedBy: F.str('Filed by'), filedOn: F.date('Filed on'),
                status: F.code(n('filing', 'filing-status'), 'Status', { default: 'draft' }) } },
        { name: n('filing', 'court-deadline'), summary: 'A date a matter must meet, the rule behind it and who owns it',
            purposes: ['court deadlines', 'docket calendar', 'what is due in court this week', 'missed deadlines'],
            fields: { matter: F.ref(matter, 'Matter', { required: true }), title: F.str('Deadline', { required: true }),
                rule: F.str('Rule'), triggeredOn: F.date('Triggered by'), dueOn: F.date('Due', { required: true }),
                responsible: F.str('Responsible'), filing: F.ref(filing, 'Filing'),
                status: F.code(n('filing', 'deadline-status'), 'Status', { default: 'upcoming' }) } },
        { name: n('filing', 'deadline-summary'), summary: 'A court deadline joined with its matter and the filing that meets it',
            purposes: ['deadlines with their matter', 'what is due in which case', 'deadline and filing at a glance'],
            composes: { deadline: { model: n('filing', 'court-deadline'), dataset: n('filing', 'sample-court-deadlines') },
                matter: { model: matter, dataset: n('matter', 'sample-matters'), join: 'deadline.matter' },
                filing: { model: filing, dataset: n('filing', 'sample-filings'), join: 'deadline.filing' } },
            fields: { title: { ...F.str('Deadline'), from: 'deadline.title' }, dueOn: { ...F.date('Due'), from: 'deadline.dueOn' },
                matterTitle: { ...F.str('Matter'), from: 'matter.title' }, responsible: { ...F.str('Responsible'), from: 'deadline.responsible' },
                filingTitle: { ...F.str('Filing'), from: 'filing.title' }, filingStatus: { ...F.str('Filing status'), from: 'filing.status' },
                status: { ...F.str('Status'), from: 'deadline.status' } } }
    ],
    data: [
        { binding: 'filings', dataset: n('filing', 'sample-filings'), model: filing, records: {
            complaint: { matter: 'okaforDismissal', title: 'Complaint for wrongful dismissal', kind: 'complaint',
                court: 'Superior Court of Harbor County', docketNumber: 'HC-26-CV-3318', filedBy: 'Marcus Webb',
                filedOn: '2026-10-09', status: 'accepted' },
            discoveryRequests: { matter: 'okaforDismissal', title: 'First requests for production', kind: 'discovery',
                court: 'Superior Court of Harbor County', docketNumber: 'HC-26-CV-3318', filedBy: 'Marcus Webb',
                filedOn: '2026-11-18', status: 'filed' },
            injunction: { matter: 'vexaPatent', title: 'Motion for preliminary injunction', kind: 'motion',
                court: 'US District Court, District of Harbor', filedBy: 'Ines Duarte', status: 'draft' },
            oppositionBrief: { matter: 'okaforDismissal', title: 'Opposition to motion to dismiss', kind: 'brief',
                court: 'Superior Court of Harbor County', docketNumber: 'HC-26-CV-3318', status: 'draft' }
        } },
        { binding: 'courtDeadlines', dataset: n('filing', 'sample-court-deadlines'), model: n('filing', 'court-deadline'),
            records: {
            answerDue: { matter: 'okaforDismissal', title: 'Defendant’s answer due', rule: 'Service plus 30 days',
                triggeredOn: '2026-10-12', dueOn: '2026-11-11', responsible: 'Marcus Webb', status: 'met' },
            oppositionDue: { matter: 'okaforDismissal', title: 'Opposition to motion to dismiss',
                rule: 'Local rule 7-3: 14 days', triggeredOn: '2026-11-30', dueOn: '2026-12-14',
                responsible: 'Marcus Webb', filing: 'oppositionBrief', status: 'upcoming' },
            discoveryResponses: { matter: 'okaforDismissal', title: 'Responses to requests for production',
                rule: 'Service plus 30 days', triggeredOn: '2026-11-18', dueOn: '2026-12-18', responsible: 'Marcus Webb',
                status: 'upcoming' },
            injunctionHearing: { matter: 'vexaPatent', title: 'Injunction hearing', triggeredOn: '2026-11-25',
                dueOn: '2026-12-09', responsible: 'Ines Duarte', filing: 'injunction', status: 'extended' }
        } }
    ],
    logic: [{ name: n('filing', 'logic'), needs: { filings: { model: filing },
        courtDeadlines: { model: n('filing', 'court-deadline') } }, units: rules({
        filingFlow: statusFlow('filings', transitions(['draft', 'filed', 'accepted'],
            { filed: ['rejected'], rejected: ['draft'] })),
        deadlineFlow: statusFlow('courtDeadlines', transitions(['upcoming', 'met'],
            { upcoming: ['extended', 'missed'], extended: ['met', 'missed'] })),
        filedOn: stampOn('filings', 'filed', 'filedOn'),
        ...datesOrdered('courtDeadlines', 'triggeredOn', 'dueOn')
    }) }],
    patterns: [
        { name: n('filing', 'filing-list'), summary: 'Filings of the firm with matter docket, court and status',
            purposes: ['list of filings', 'filings waiting to be filed', 'docket entries'],
            ...tableScreen({ phone: 2, id: 'filings', title: 'Filings', records: '$.data.filings', add: 'New filing',
                cols: { title: 'Filing', status: coded('Status', 'status', FILING_STATUS),
                    kind: coded('Kind', 'kind', FILING_KIND), court: 'Court', docketNumber: 'Docket',
                    filedOn: 'Filed' } }) },
        { name: n('filing', 'deadline-calendar'), summary: 'Court deadlines on a month calendar by due date',
            purposes: ['docket calendar', 'deadlines this month', 'court dates'],
            tree: { component: 'panel', _title: 'Deadlines', children: {
                calendar: calendar('$.data.courtDeadlines', 'dueOn', 'title', '2026-12-01') } },
            params: { title: str('Deadlines', ['_title'], 'The heading'),
                deadlines: path('$.data.courtDeadlines', ['children.calendar.<-records'], 'The deadlines shown') },
            slots: {} },
        { name: n('filing', 'docket'), summary: 'A matter’s docket as a timeline beside its upcoming deadlines',
            purposes: ['docket of a case', 'history of a matter in court', 'next court deadlines'],
            tree: { component: 'panel', _title: 'Docket', layout: grid(3), children: {
                history: section('History', { timeline: timeline('Docket', {
                    complaint: { title: 'Complaint filed', time: 'Oct 9', text: 'Accepted as HC-26-CV-3318.' },
                    answer: { title: 'Answer received', time: 'Nov 10', text: 'Lindell Logistics answered in time.' },
                    discovery: { title: 'Requests for production served', time: 'Nov 18' },
                    motion: { title: 'Motion to dismiss served', time: 'Nov 30', tone: 'warning',
                        text: 'Opposition due in 14 days.' } }) }),
                upcoming: section('Upcoming', { table: miniTable('$.data.courtDeadlines', { title: 'Deadline',
                    dueOn: 'Due', status: ['Status', { options: options(DEADLINE_STATUS) }],
                    rule: ['Rule', { hideBelow: 'sm' }] }, { where: { matter: 'okaforDismissal' } }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Docket', ['_title'], 'The heading'),
                deadlines: path('$.data.courtDeadlines', ['children.upcoming.children.table.<-items'], 'The deadlines') },
            slots: {} }
    ]
});

// ---- timeBilling
const TASK = { l110: 'L110 Fact investigation', l120: 'L120 Analysis and strategy', l210: 'L210 Pleadings',
    l250: 'L250 Other written motions', l310: 'L310 Written discovery', l430: 'L430 Written motions and submissions',
    b110: 'B110 Case administration' };
const ACTIVITY = { a101: 'A101 Plan and prepare', a102: 'A102 Research', a103: 'A103 Draft or revise',
    a104: 'A104 Review or analyze', a105: 'A105 Communicate within the firm', a106: 'A106 Communicate with client',
    a109: 'A109 Appear for or attend' };
const TIME_STATUS = { draft: 'Draft', submitted: 'Submitted', approved: 'Approved', billed: 'Billed',
    writtenOff: 'Written off' };
const INVOICE_STATUS = { draft: 'Draft', submitted: 'Submitted', approved: 'Approved', appealed: 'Appealed',
    paid: 'Paid' };
const timeBilling_ = bundle('timeBilling', {
    title: 'Time and billing',
    sources: ['LEDES 1998B invoice format', 'ABA Uniform Task-Based Management System (UTBMS) litigation codes'],
    references: [
        { name: n('time-billing', 'utbms-task'), summary: 'UTBMS task codes: the phase and task of legal work',
            values: values(TASK) },
        { name: n('time-billing', 'utbms-activity'), summary: 'UTBMS activity codes: what the timekeeper did',
            values: values(ACTIVITY) },
        { name: n('time-billing', 'time-status'), summary: 'Where a time entry is on its way to an invoice',
            values: values(TIME_STATUS) },
        { name: n('time-billing', 'invoice-status'), summary: 'Where a legal invoice is with the client',
            values: values(INVOICE_STATUS) }
    ],
    models: [
        { name: timeEntry, summary: 'Time a timekeeper spent on a matter, coded by UTBMS task and activity, at a rate',
            purposes: ['legal timesheet', 'billable hours on a matter', 'UTBMS coded time', 'time to bill'],
            fields: { matter: F.ref(matter, 'Matter', { required: true }), matterTitle: F.str('Matter name'),
                timekeeper: F.ref(PARTY, 'Timekeeper'), timekeeperName: F.str('Timekeeper name'),
                date: F.date('Date', { required: true }),
                hours: F.num('Hours', { required: true, validators: { range: { min: 0, max: 24 } } }),
                rate: money('Rate'), amount: money('Amount', { description: 'Hours times rate, kept by the logic' }),
                taskCode: F.code(n('time-billing', 'utbms-task'), 'Task', { required: true }),
                activityCode: F.code(n('time-billing', 'utbms-activity'), 'Activity', { required: true }),
                narrative: F.str('Narrative', { sensitive: true, description: 'Privileged description of the work' }),
                billable: F.bool('Billable', { default: true }), invoice: F.ref(legalInvoice, 'Invoice'),
                status: F.code(n('time-billing', 'time-status'), 'Status', { default: 'draft' }) } },
        { name: legalInvoice, summary: 'An invoice to a client for a matter and period, in LEDES form',
            purposes: ['legal invoices', 'LEDES bill of a matter', 'fees and expenses billed', 'invoices appealed'],
            fields: { number: F.str('Invoice number', { required: true }),
                matter: F.ref(matter, 'Matter', { required: true }),
                clientName: F.str('Client'), invoice: F.ref(b('invoice', 'invoice'), 'Ledger invoice'),
                periodFrom: F.date('Period from', { required: true }), periodThru: F.date('Period thru'),
                fees: money('Fees', { default: 0 }), expenses: money('Expenses', { default: 0 }),
                total: money('Total', { default: 0 }), currency: currency(),
                format: F.str('Format', { default: 'LEDES 1998B' }),
                status: F.code(n('time-billing', 'invoice-status'), 'Status', { default: 'draft' }),
                submittedOn: F.date('Submitted on') } },
        { name: n('time-billing', 'invoice-summary'), summary: 'A legal invoice joined with its matter: number, matter, lawyer and amounts',
            purposes: ['invoices with their matter', 'billing summary by matter', 'what each matter billed'],
            composes: { invoice: { model: legalInvoice, dataset: n('time-billing', 'sample-legal-invoices') },
                matter: { model: matter, dataset: n('matter', 'sample-matters'), join: 'invoice.matter' } },
            fields: { number: { ...F.str('Invoice'), from: 'invoice.number' }, matterNumber: { ...F.str('Matter'), from: 'matter.number' },
                matterTitle: { ...F.str('Matter name'), from: 'matter.title' }, clientName: { ...F.str('Client'), from: 'matter.clientName' },
                responsible: { ...F.str('Responsible'), from: 'matter.responsible' }, fees: { ...F.num('Fees'), from: 'invoice.fees' },
                total: { ...F.num('Total'), from: 'invoice.total' }, status: { ...F.str('Status'), from: 'invoice.status' } } }
    ],
    lenses: [{ name: n('time-billing', 'legal-time-to-time-entry'),
        summary: 'Legal time as a business time entry: the matter as the work, the narrative as the note',
        from: timeEntry, to: b('work-effort', 'time-entry'),
        operations: { work: { op: 'rename', field: 'matter', to: 'workEffort' },
            workName: { op: 'rename', field: 'matterTitle', to: 'workName' },
            party: { op: 'rename', field: 'timekeeper', to: 'party' },
            partyName: { op: 'rename', field: 'timekeeperName', to: 'partyName' },
            note: { op: 'rename', field: 'narrative', to: 'note' },
            dropRate: { op: 'remove', field: 'rate' }, dropAmount: { op: 'remove', field: 'amount' },
            dropTask: { op: 'remove', field: 'taskCode' }, dropActivity: { op: 'remove', field: 'activityCode' },
            dropInvoice: { op: 'remove', field: 'invoice' }, dropStatus: { op: 'remove', field: 'status' } } }],
    data: [
        { binding: 'legalTime', dataset: n('time-billing', 'sample-legal-time'), model: timeEntry, records: {
            webbNov18: { matter: 'okaforDismissal', matterTitle: 'Okafor v. Lindell Logistics',
                timekeeperName: 'Marcus Webb', date: '2026-11-18', hours: 2.5, rate: 420, amount: 1050,
                taskCode: 'l310', activityCode: 'a103', billable: true, invoice: 'okaforNov', status: 'approved' },
            webbNov24: { matter: 'okaforDismissal', matterTitle: 'Okafor v. Lindell Logistics',
                timekeeperName: 'Marcus Webb', date: '2026-11-24', hours: 1.2, rate: 420, amount: 504,
                taskCode: 'l120', activityCode: 'a106', billable: true, invoice: 'okaforNov', status: 'submitted' },
            webbOct: { matter: 'okaforDismissal', matterTitle: 'Okafor v. Lindell Logistics',
                timekeeperName: 'Marcus Webb', date: '2026-10-20', hours: 22, rate: 420, amount: 9240,
                taskCode: 'l120', activityCode: 'a103', billable: true, invoice: 'okaforOct', status: 'billed' },
            duarteOct: { matter: 'harborLease', matterTitle: 'Harbor Foods lease renewal', timekeeperName: 'Ines Duarte',
                date: '2026-10-14', hours: 8, rate: 510, amount: 4080, taskCode: 'b110', activityCode: 'a103',
                billable: true, invoice: 'harborOct', status: 'billed' },
            leeDec1: { matter: 'okaforDismissal', matterTitle: 'Okafor v. Lindell Logistics', timekeeperName: 'Jae Lee',
                date: '2026-12-01', hours: 4, rate: 260, amount: 1040, taskCode: 'l430', activityCode: 'a102',
                billable: true, status: 'draft' },
            duarteDec2: { matter: 'vexaPatent', matterTitle: 'Vexa sensor patent dispute', timekeeperName: 'Ines Duarte',
                date: '2026-12-02', hours: 3.5, rate: 510, amount: 1785, taskCode: 'l250', activityCode: 'a103',
                billable: true, status: 'draft' },
            duarteAdmin: { matter: 'harborLease', matterTitle: 'Harbor Foods lease renewal', timekeeperName: 'Ines Duarte',
                date: '2026-11-27', hours: 0.4, rate: 510, amount: 204, taskCode: 'b110', activityCode: 'a105',
                billable: false, status: 'writtenOff' }
        } },
        { binding: 'legalInvoices', dataset: n('time-billing', 'sample-legal-invoices'), model: legalInvoice, records: {
            okaforOct: { number: 'LI-2026-1180', matter: 'okaforDismissal', clientName: 'Ben Okafor',
                periodFrom: '2026-10-01', periodThru: '2026-10-31', fees: 9240, expenses: 435, total: 9675,
                currency: 'usd', status: 'paid', submittedOn: '2026-11-05' },
            harborOct: { number: 'LI-2026-1181', matter: 'harborLease', clientName: 'Harbor Foods',
                periodFrom: '2026-10-01', periodThru: '2026-10-31', fees: 4080, expenses: 0, total: 4080,
                currency: 'usd', status: 'appealed', submittedOn: '2026-11-05' },
            okaforNov: { number: 'LI-2026-1242', matter: 'okaforDismissal', clientName: 'Ben Okafor',
                periodFrom: '2026-11-01', periodThru: '2026-11-30', fees: 1554, expenses: 120, total: 1674,
                currency: 'usd', status: 'draft' }
        } }
    ],
    logic: [{ name: n('time-billing', 'logic'), needs: { legalTime: { model: timeEntry },
        legalInvoices: { model: legalInvoice } }, units: rules({
        timeFlow: statusFlow('legalTime', transitions(['draft', 'submitted', 'approved', 'billed'],
            { submitted: ['draft', 'writtenOff'], approved: ['writtenOff'] })),
        invoiceFlow: statusFlow('legalInvoices', transitions(['draft', 'submitted', 'approved', 'paid'],
            { submitted: ['appealed'], appealed: ['submitted', 'approved'] })),
        ...keep('legalTime', 'amount', 'round($.data.legalTime.{id}.hours * $.data.legalTime.{id}.rate, 2)',
            ['hours', 'rate'], '$.data.legalTime.{id}.rate !== undefined'),
        ...keep('legalInvoices', 'total', 'round($.data.legalInvoices.{id}.fees + $.data.legalInvoices.{id}.expenses, 2)',
            ['fees', 'expenses']),
        ...sumInto('legalInvoices', 'fees', 'legalTime', 'amount', 'invoice'),
        numberUnique: unique('legalInvoices', 'number', 'legalInvoices: the invoice number is taken'),
        submittedOn: stampOn('legalInvoices', 'submitted', 'submittedOn')
    }) }],
    patterns: [
        { name: n('time-billing', 'legal-timesheet'), summary: 'Time entries with UTBMS codes and hours edited in place',
            purposes: ['legal timesheet', 'enter billable time', 'UTBMS task and activity codes'],
            ...tableScreen({ phone: 2, id: 'legalTime', title: 'Time', records: '$.data.legalTime', add: 'Log time',
                cols: { timekeeperName: 'Timekeeper', hours: ['Hours', 'hours', { edit: 'number', align: 'end',
                    total: 'sum' }], date: 'Date', matterTitle: 'Matter',
                    taskCode: coded('Task', 'taskCode', TASK, { edit: 'select' }),
                    activityCode: coded('Activity', 'activityCode', ACTIVITY, { edit: 'select' }),
                    amount: ['Amount', 'amount', { format: 'currency', align: 'end', total: 'sum' }],
                    status: coded('Status', 'status', TIME_STATUS) } }) },
        { name: n('time-billing', 'invoice-list'), summary: 'Legal invoices with client, period, total and status',
            purposes: ['legal invoices', 'invoices appealed by a client', 'billing by matter'],
            ...tableScreen({ phone: 2, id: 'legalInvoices', title: 'Invoices', records: '$.data.legalInvoices',
                add: 'New invoice', cols: { number: 'Invoice', status: coded('Status', 'status', INVOICE_STATUS),
                    clientName: 'Client', periodFrom: 'From', periodThru: 'Thru',
                    total: ['Total', 'total', { format: 'currency', align: 'end' }] } }) },
        { name: n('time-billing', 'invoice-detail'), summary: 'One legal invoice: its totals beside the time it bills',
            purposes: ['legal invoice detail', 'pre-bill review', 'time billed on an invoice'],
            tree: { component: 'panel', '<-_title': '$.data.legalInvoices.okaforNov.number', layout: grid(3), children: {
                totals: section('Invoice', {
                    terms: terms('$.data.legalInvoices.okaforNov', { clientName: 'Client', periodFrom: 'From',
                        periodThru: 'Thru', fees: ['Fees', { format: 'currency' }],
                        expenses: ['Expenses', { format: 'currency' }], total: ['Total', { format: 'currency' }],
                        status: codedTerm('Status', INVOICE_STATUS), format: 'Format' }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        submit: { component: 'button', icon: 'upload', _title: 'Submit LEDES file' } } } }),
                time: section('Time', { table: miniTable('$.data.legalTime', { timekeeperName: 'Timekeeper',
                    date: 'Date', taskCode: ['Task', { options: options(TASK), hideBelow: 'sm' }],
                    hours: ['Hours', { align: 'end' }], amount: ['Amount', { format: 'currency', align: 'end' }] },
                    { where: { invoice: 'okaforNov' } }) },
                { placement: { span: 2 } })
            } },
            params: { invoice: path('$.data.legalInvoices.okaforNov', ['children.totals.children.terms.<-record'],
                'The invoice shown') },
            slots: {} },
        { name: n('time-billing', 'hours-chart'), summary: 'Hours and amount by timekeeper with headline billing stats',
            purposes: ['hours by timekeeper', 'billing this month', 'realization of time'],
            tree: { component: 'panel', _title: 'Billing', children: {
                totals: stats({ hours: stat('Hours', 11.6),
                    billable: stat('Billable', 4379, { format: 'currency', currency: 'USD' }),
                    writtenOff: stat('Written off', 204, { format: 'currency', currency: 'USD' }) }),
                chart: chart('bar', '$.data.legalTime', 'timekeeperName', { hours: 'Hours' },
                    { _title: 'Hours by timekeeper', legend: 'none' })
            } },
            params: { title: str('Billing', ['_title'], 'The heading'),
                time: path('$.data.legalTime', ['children.chart.<-records'], 'The time charted') },
            slots: {} }
    ]
});

// ---- conflictCheck
const SEARCH_STATUS = { requested: 'Requested', inReview: 'In review', cleared: 'Cleared', conflict: 'Conflict',
    waived: 'Waived' };
const HIT = { unreviewed: 'Unreviewed', noConflict: 'No conflict', conflict: 'Conflict', waiver: 'Needs a waiver' };
const MATCH = { exact: 'Exact', similar: 'Similar name', related: 'Related party' };
const conflictCheck_ = bundle('conflictCheck', {
    title: 'Conflict checks',
    sources: ['ABA Model Rules of Professional Conduct 1.7 to 1.10 (ideas)'],
    references: [
        { name: n('conflict-check', 'search-status'), summary: 'Where a conflict search stands',
            values: values(SEARCH_STATUS) },
        { name: n('conflict-check', 'hit-disposition'), summary: 'What a reviewer decided about a hit',
            values: values(HIT) },
        { name: n('conflict-check', 'match-kind'), summary: 'How a hit matched a searched name', values: values(MATCH) }
    ],
    models: [
        { name: conflictSearch, summary: 'A search of the firm’s records for the parties of a new matter, and its outcome',
            purposes: ['conflict check before intake', 'clear a new matter', 'conflicts of interest', 'waivers'],
            fields: { matter: F.ref(matter, 'Matter'), matterTitle: F.str('Matter', { required: true }),
                searchedNames: F.str('Names searched', { required: true,
                    description: 'The prospective client and adverse parties, separated by semicolons' }),
                requestedBy: F.str('Requested by'), requestedOn: F.date('Requested on'),
                hitCount: F.int('Hits', { default: 0, validators: { range: { min: 0 } } }),
                status: F.code(n('conflict-check', 'search-status'), 'Status', { default: 'requested' }),
                decidedBy: F.str('Decided by'), decidedOn: F.date('Decided on'), note: F.str('Note') } },
        { name: n('conflict-check', 'conflict-hit'), summary: 'A record a conflict search found and how it was judged',
            purposes: ['conflict hits', 'review conflict matches', 'former clients that match'],
            fields: { search: F.ref(conflictSearch, 'Search', { required: true }),
                matchedName: F.str('Matched name', { required: true }),
                matchKind: F.code(n('conflict-check', 'match-kind'), 'Match', { default: 'exact' }),
                matchedMatter: F.str('Matter it is on'), matchedRole: F.code(n('matter', 'party-role'), 'Role there'),
                score: percent('Score'),
                disposition: F.code(n('conflict-check', 'hit-disposition'), 'Disposition', { default: 'unreviewed' }),
                reviewer: F.str('Reviewer') } }
    ],
    data: [
        { binding: 'conflictSearches', dataset: n('conflict-check', 'sample-conflict-searches'), model: conflictSearch,
            records: {
            northwind: { matter: 'northwindMerger', matterTitle: 'Northwind acquisition of Tidal',
                searchedNames: 'Northwind; Tidal Systems; Hana Ito', requestedBy: 'Sofia Brandt',
                requestedOn: '2026-12-01', hitCount: 2, status: 'inReview' },
            okafor: { matter: 'okaforDismissal', matterTitle: 'Okafor v. Lindell Logistics',
                searchedNames: 'Ben Okafor; Lindell Logistics', requestedBy: 'Marcus Webb', requestedOn: '2026-09-29',
                hitCount: 0, status: 'cleared', decidedBy: 'Marcus Webb', decidedOn: '2026-09-30' },
            vexa: { matter: 'vexaPatent', matterTitle: 'Vexa sensor patent dispute', searchedNames: 'Vexa Labs; Orbis',
                requestedBy: 'Ines Duarte', requestedOn: '2026-10-15', hitCount: 1, status: 'waived',
                decidedBy: 'Sofia Brandt', decidedOn: '2026-10-19', note: 'Former client waiver signed.' },
            greenleaf: { matterTitle: 'Greenleaf v. Harbor Foods', searchedNames: 'Greenleaf Farms; Harbor Foods',
                requestedBy: 'Jae Lee', requestedOn: '2026-12-03', hitCount: 1, status: 'conflict',
                decidedBy: 'Sofia Brandt', decidedOn: '2026-12-03', note: 'Harbor Foods is a current client.' }
        } },
        { binding: 'conflictHits', dataset: n('conflict-check', 'sample-conflict-hits'),
            model: n('conflict-check', 'conflict-hit'), records: {
            tidalVendor: { search: 'northwind', matchedName: 'Tidal Systems Inc.', matchKind: 'similar',
                matchedMatter: 'M-2024-0218', matchedRole: 'opposingParty', score: 82, disposition: 'unreviewed' },
            hanaIto: { search: 'northwind', matchedName: 'Hana Ito', matchKind: 'exact', matchedMatter: 'M-2025-0602',
                matchedRole: 'witness', score: 100, disposition: 'noConflict', reviewer: 'Sofia Brandt' },
            orbis: { search: 'vexa', matchedName: 'Orbis Sensors', matchKind: 'related', matchedMatter: 'M-2023-0144',
                matchedRole: 'client', score: 64, disposition: 'waiver', reviewer: 'Sofia Brandt' },
            harborClient: { search: 'greenleaf', matchedName: 'Harbor Foods', matchKind: 'exact',
                matchedMatter: 'M-2026-0412', matchedRole: 'client', score: 100, disposition: 'conflict',
                reviewer: 'Sofia Brandt' }
        } }
    ],
    logic: [{ name: n('conflict-check', 'logic'), needs: { conflictSearches: { model: conflictSearch },
        conflictHits: { model: n('conflict-check', 'conflict-hit') } }, units: rules({
        searchFlow: statusFlow('conflictSearches', transitions(['requested', 'inReview', 'cleared'],
            { inReview: ['conflict', 'waived'], conflict: ['waived'] })),
        hitFlow: statusFlow('conflictHits', transitions(['unreviewed', 'noConflict'],
            { unreviewed: ['conflict', 'waiver'], waiver: ['noConflict', 'conflict'] }), 'disposition'),
        clearedOn: stampOn('conflictSearches', 'cleared', 'decidedOn'),
        conflictOn: stampOn('conflictSearches', 'conflict', 'decidedOn'),
        clearOnlyWithoutConflict: { when: { path: '$.data.conflictSearches.{id}.status', is: 'cleared',
            if: "count($.data.conflictHits, 'disposition', 'conflict') > 0 && $.data.conflictSearches.{id}.hitCount > 0" },
            do: [{ command: 'reject', reason: 'conflictSearches: a search with a conflict hit is not cleared' }] }
    }) }],
    patterns: [
        { name: n('conflict-check', 'search-list'), summary: 'Conflict searches with the matter, hits and outcome',
            purposes: ['conflict searches', 'checks waiting for review', 'cleared matters'],
            ...tableScreen({ phone: 2, id: 'conflictSearches', title: 'Conflict checks', records: '$.data.conflictSearches',
                add: 'New check', cols: { matterTitle: 'Matter', status: coded('Status', 'status', SEARCH_STATUS),
                    hitCount: ['Hits', 'hitCount', { align: 'end' }], requestedBy: 'Requested by',
                    requestedOn: 'Requested', decidedOn: 'Decided' } }) },
        { name: n('conflict-check', 'hit-review'), summary: 'A search’s summary beside its hits, each judged in place',
            purposes: ['review conflict hits', 'decide a conflict', 'clear or refuse a matter'],
            tree: { component: 'panel', '<-_title': '$.data.conflictSearches.northwind.matterTitle', layout: grid(3),
                children: {
                    search: section('Search', {
                        terms: terms('$.data.conflictSearches.northwind', { requestedBy: 'Requested by',
                            requestedOn: 'Requested', hitCount: 'Hits', status: codedTerm('Status', SEARCH_STATUS) }),
                        actions: { component: 'toolbar', align: 'end', children: {
                            refuse: { component: 'button', variant: 'ghost', icon: 'x', _title: 'Conflict' },
                            clear: { component: 'button', icon: 'check', _title: 'Clear' } } } }),
                    hits: section('Hits', { table: miniTable('$.data.conflictHits', { matchedName: 'Name',
                        matchKind: ['Match', { options: options(MATCH), hideBelow: 'sm' }],
                        score: ['Score', { align: 'end' }],
                        disposition: ['Disposition', { edit: 'select', options: options(HIT), width: '160px' }] },
                        { where: { search: 'northwind' } }) },
                    { placement: { span: 2 } })
                } },
            params: { search: path('$.data.conflictSearches.northwind', ['children.search.children.terms.<-record'],
                'The search reviewed') },
            slots: {} },
        { name: n('conflict-check', 'new-check'), summary: 'A new conflict check in steps: matter, parties, search, decide',
            purposes: ['run a conflict check', 'new matter intake wizard', 'search parties for conflicts'],
            tree: { component: 'panel', _title: 'New conflict check', layout: grid(3), children: {
                steps: stepper({ matter: 'Matter', parties: 'Parties', search: 'Search', decide: 'Decide' }, 'parties',
                    ['matter']),
                form: { component: 'form', placement: { span: 2 }, layout: grid(2), children: {
                    client: { component: 'textField', _label: 'Prospective client', required: true },
                    adverse: { component: 'textField', _label: 'Adverse parties' },
                    related: { component: 'textareaField', placement: { span: 2 }, _label: 'Related people and companies',
                        rows: 3, _placeholder: 'One name per line' },
                    practice: { component: 'selectField', _label: 'Practice area', options: options(PRACTICE) }
                }, actions: ok('Run search') }
            } },
            params: { title: str('New conflict check', ['_title'], 'The heading') },
            slots: {} }
    ]
});

export const bundles = [matter_, filing_, timeBilling_, conflictCheck_];
