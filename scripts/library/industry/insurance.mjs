// The `industry.insurance` vertical (statenet-library.md, "`industry`"): policies with their coverages and premium
// schedules, claims with adjusters, reserves and payments, and underwriting from submission to decision. Shaped after
// the ideas of the ACORD data model; the code sets are our own. A policy is an agreement and extends the common one.
import { vertical, F, values, PARTY, c, b, rules, grid, section, terms, options, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, money, currency, unique, stampOn, stat, stats, coded, codedTerm, chart, board,
    timeline, miniTable, sumInto, rollupInto } from './shared.mjs';

const { n, bundle } = vertical('insurance');
const policy = n('policy', 'policy');
const claim = n('claim', 'claim');
const submission = n('underwriting', 'submission');
const usd = (title, field) => [title, field, { align: 'end', format: 'currency', currency: 'USD' }];
const cash = (title) => [title, { format: 'currency', currency: 'USD' }];

/** Rules that keep a claim's reserved (or paid) total as the sum of its transactions of one subtype */
const claimSum = (total, subtype) => rollupInto('insuranceClaims', total, 'claimTransactions', 'claim',
    { amount: 'amount', match: { subtype }, fields: ['subtype'] });

// ---- policy
const LINE = { personalAuto: 'Personal auto', homeowners: 'Homeowners', commercialProperty: 'Commercial property',
    generalLiability: 'General liability', workersComp: 'Workers’ compensation', termLife: 'Term life' };
const POLICY_STATUS = { draft: 'Quote', signed: 'Bound', active: 'In force', expired: 'Expired', terminated: 'Cancelled' };
const COVERAGE = { liability: 'Liability', collision: 'Collision', comprehensive: 'Comprehensive', dwelling: 'Dwelling',
    personalProperty: 'Personal property', medical: 'Medical payments', deathBenefit: 'Death benefit' };
const INSTALLMENT = { scheduled: 'Scheduled', billed: 'Billed', paid: 'Paid', overdue: 'Overdue', waived: 'Waived' };
const policy_ = bundle('policy', {
    title: 'Policies',
    sources: ['ACORD Reference Architecture, policy and coverage (ideas)'],
    references: [
        { name: n('policy', 'line-of-business'), summary: 'The lines of insurance a policy is written in', values: values(LINE) },
        { name: n('policy', 'coverage-kind'), summary: 'Kinds of coverage a policy carries', values: values(COVERAGE) },
        { name: n('policy', 'installment-status'), summary: 'Where an installment of a premium is', values: values(INSTALLMENT) }
    ],
    models: [
        { name: policy, extends: c('agreement', 'agreement'),
            summary: 'An insurance policy: the agreement with its number, line, insured and yearly premium',
            purposes: ['insurance policies', 'policies in force', 'renewals coming up', 'policy of a customer'],
            fields: { policyNumber: F.str('Policy number', { required: true }),
                line: F.code(n('policy', 'line-of-business'), 'Line', { required: true }),
                insured: F.ref(PARTY, 'Insured'), insuredName: F.str('Insured name'), producer: F.str('Agent or broker'),
                premium: money('Yearly premium'), submission: F.ref(submission, 'From submission') } },
        { name: n('policy', 'coverage'), summary: 'A coverage of a policy: its limit, deductible and share of the premium',
            purposes: ['coverages of a policy', 'limits and deductibles', 'what a policy covers'],
            fields: { policy: F.ref(policy, 'Policy', { required: true }),
                kind: F.code(n('policy', 'coverage-kind'), 'Coverage', { required: true }),
                limit: money('Limit'), deductible: money('Deductible', { default: 0 }), premium: money('Premium'),
                currency: currency() } },
        { name: n('policy', 'premium-installment'), summary: 'An installment of a policy’s premium: due date, amount, status',
            purposes: ['premium schedule', 'installments due', 'overdue premiums', 'bill a premium'],
            fields: { policy: F.ref(policy, 'Policy', { required: true }), policyNumber: F.str('Policy number'),
                insured: F.ref(PARTY, 'Insured'), insuredName: F.str('Insured name'),
                billedOn: F.date('Billed on'), dueOn: F.date('Due on', { required: true }),
                amount: money('Amount', { required: true }), currency: currency(),
                status: F.code(n('policy', 'installment-status'), 'Status', { default: 'scheduled' }), paidOn: F.date('Paid on') } }
    ],
    lenses: [{ name: n('policy', 'installment-to-invoice'),
        summary: 'A premium installment as a sales invoice to the insured, numbered by policy and due date',
        from: n('policy', 'premium-installment'), to: b('invoice', 'invoice'),
        operations: {
            number: { op: 'compute', field: 'number', expression: "$.policyNumber + '-' + $.dueOn" },
            status: { op: 'compute', field: 'status', expression: "$.status === 'scheduled' ? 'draft' : ($.status === 'billed' ? 'issued' : ($.status === 'waived' ? 'void' : $.status))" },
            total: { op: 'rename', field: 'amount', to: 'total' },
            paid: { op: 'compute', field: 'paid', expression: "$.status === 'paid' ? $.total : 0" },
            balance: { op: 'compute', field: 'balance', expression: '$.total - $.paid' },
            issuedOn: { op: 'rename', field: 'billedOn', to: 'issuedOn' },
            billTo: { op: 'rename', field: 'insured', to: 'billTo' },
            billToName: { op: 'rename', field: 'insuredName', to: 'billToName' },
            dropPolicy: { op: 'remove', field: 'policy' }, dropPolicyNumber: { op: 'remove', field: 'policyNumber' },
            dropPaidOn: { op: 'remove', field: 'paidOn' },
            sales: { op: 'compute', field: 'subtype', expression: "'salesInvoice'" } } }],
    data: [
        { binding: 'policies', dataset: n('policy', 'sample-policies'), model: policy, records: {
            auto1182: { title: 'Auto policy, Dana Park', agreementType: 'service', status: 'active', fromDate: '2026-06-01',
                thruDate: '2027-05-31', renewsOn: '2027-06-01', amount: 1380, currency: 'usd', counterparty: 'Dana Park',
                policyNumber: 'PA-1182', line: 'personalAuto', insuredName: 'Dana Park', producer: 'Harbor Agency',
                premium: 1380 },
            home2290: { title: 'Home policy, Sam Ortiz', agreementType: 'service', status: 'active', fromDate: '2026-01-15',
                thruDate: '2027-01-14', renewsOn: '2027-01-15', noticeBy: '2026-12-15', amount: 2160, currency: 'usd',
                counterparty: 'Sam Ortiz', policyNumber: 'HO-2290', line: 'homeowners', insuredName: 'Sam Ortiz',
                premium: 2160 },
            gl0412: { title: 'General liability, Tide & Timber', agreementType: 'service', status: 'signed',
                fromDate: '2026-12-15', thruDate: '2027-12-14', amount: 4800, currency: 'usd', counterparty: 'Tide & Timber',
                policyNumber: 'GL-0412', line: 'generalLiability', insuredName: 'Tide & Timber', producer: 'Harbor Agency',
                premium: 4800, submission: 'sub77' },
            auto0950: { title: 'Auto policy, Chen Li', agreementType: 'service', status: 'expired', fromDate: '2025-11-01',
                thruDate: '2026-10-31', amount: 1120, currency: 'usd', counterparty: 'Chen Li', policyNumber: 'PA-0950',
                line: 'personalAuto', insuredName: 'Chen Li', premium: 1120 }
        } },
        { binding: 'coverages', dataset: n('policy', 'sample-coverages'), model: n('policy', 'coverage'), records: {
            autoLiab: { policy: 'auto1182', kind: 'liability', limit: 300000, deductible: 0, premium: 620, currency: 'usd' },
            autoColl: { policy: 'auto1182', kind: 'collision', limit: 40000, deductible: 500, premium: 510, currency: 'usd' },
            autoComp: { policy: 'auto1182', kind: 'comprehensive', limit: 40000, deductible: 250, premium: 250,
                currency: 'usd' },
            homeDwelling: { policy: 'home2290', kind: 'dwelling', limit: 450000, deductible: 1000, premium: 1680,
                currency: 'usd' },
            homeContents: { policy: 'home2290', kind: 'personalProperty', limit: 120000, deductible: 1000, premium: 480,
                currency: 'usd' },
            glLiab: { policy: 'gl0412', kind: 'liability', limit: 2000000, deductible: 2500, premium: 4300, currency: 'usd' },
            glMedical: { policy: 'gl0412', kind: 'medical', limit: 10000, deductible: 0, premium: 500, currency: 'usd' },
            oldAutoLiab: { policy: 'auto0950', kind: 'liability', limit: 100000, deductible: 0, premium: 1120,
                currency: 'usd' }
        } },
        { binding: 'premiumInstallments', dataset: n('policy', 'sample-premium-installments'),
            model: n('policy', 'premium-installment'), records: {
            pa1182q3: { policy: 'auto1182', policyNumber: 'PA-1182', insuredName: 'Dana Park', billedOn: '2026-08-15',
                dueOn: '2026-09-01', amount: 345, currency: 'usd', status: 'paid', paidOn: '2026-08-28' },
            pa1182q4: { policy: 'auto1182', policyNumber: 'PA-1182', insuredName: 'Dana Park', billedOn: '2026-11-15',
                dueOn: '2026-12-01', amount: 345, currency: 'usd', status: 'overdue' },
            pa1182q1: { policy: 'auto1182', policyNumber: 'PA-1182', insuredName: 'Dana Park', dueOn: '2027-03-01',
                amount: 345, currency: 'usd', status: 'scheduled' },
            ho2290dec: { policy: 'home2290', policyNumber: 'HO-2290', insuredName: 'Sam Ortiz', billedOn: '2026-11-20',
                dueOn: '2026-12-15', amount: 180, currency: 'usd', status: 'billed' },
            ho2290nov: { policy: 'home2290', policyNumber: 'HO-2290', insuredName: 'Sam Ortiz', billedOn: '2026-10-20',
                dueOn: '2026-11-15', amount: 180, currency: 'usd', status: 'waived' }
        } }
    ],
    logic: [{ name: n('policy', 'logic'), needs: { policies: { model: policy },
        premiumInstallments: { model: n('policy', 'premium-installment') }, coverages: { model: n('policy', 'coverage') } },
        units: rules({
        policyFlow: statusFlow('policies', transitions(['draft', 'signed', 'active', 'expired'],
            { draft: ['terminated'], signed: ['terminated'], active: ['terminated'] })),
        installmentFlow: statusFlow('premiumInstallments', transitions(['scheduled', 'billed', 'paid'],
            { billed: ['overdue', 'waived'], overdue: ['paid', 'waived'], scheduled: ['waived'] })),
        numberUnique: unique('policies', 'policyNumber', 'policies: that policy number is taken'),
        ...datesOrdered('policies'),
        paidOn: stampOn('premiumInstallments', 'paid', 'paidOn'),
        ...sumInto('policies', 'premium', 'coverages', 'premium', 'policy')
    }) }],
    components: [{ name: n('policy', 'policy-card'), summary: 'A policy on a card: number, line, insured, term and premium',
        category: 'content', purposes: ['policy card', 'insurance policy at a glance', 'policy summary in a portal'],
        tree: { component: 'card', _title: 'PA-1182', _subtitle: 'Personal auto, Dana Park', children: {
            term: { component: 'text', muted: true, _text: '1 June 2026 to 31 May 2027' },
            premium: stat('Yearly premium', 1380, { format: 'currency', currency: 'USD' }) } },
        exposes: [{ path: '_title', description: 'The policy number' }, { path: '_subtitle', description: 'The line and insured' },
            { path: 'children.term._text', description: 'The term' },
            { path: 'children.premium.value', description: 'The yearly premium' }] }],
    patterns: [
        { name: n('policy', 'policy-list'), summary: 'Every policy with its number, line, insured, term and status',
            purposes: ['list of policies', 'policies by line', 'policies in force'],
            ...tableScreen({ phone: 2, id: 'policies', title: 'Policies', records: '$.data.policies', add: 'New quote',
                cols: { policyNumber: 'Policy', status: coded('Status', 'status', POLICY_STATUS), insuredName: 'Insured',
                    line: coded('Line', 'line', LINE), fromDate: 'From', thruDate: 'To', premium: usd('Premium', 'premium') } }) },
        { name: n('policy', 'policy-detail'), summary: 'One policy: its term and insured beside its coverages and installments',
            purposes: ['policy detail', 'coverages and limits of a policy', 'premium installments of a policy'],
            tree: { component: 'panel', '<-_title': '$.data.policies.auto1182.policyNumber', layout: grid(3), children: {
                about: section('Policy', { terms: terms('$.data.policies.auto1182', { insuredName: 'Insured',
                    line: codedTerm('Line', LINE), status: codedTerm('Status', POLICY_STATUS), fromDate: 'From',
                    thruDate: 'To', premium: cash('Yearly premium'), producer: 'Agent' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'coverages', children: {
                    coverages: miniTable('$.data.coverages', { kind: ['Coverage', { options: options(COVERAGE) }],
                        limit: ['Limit', { align: 'end', format: 'currency', currency: 'USD' }],
                        deductible: ['Deductible', { align: 'end', format: 'currency', currency: 'USD', hideBelow: 'sm' }] },
                    { where: { policy: 'auto1182' }, placement: { _tab: 'Coverages' } }),
                    installments: miniTable('$.data.premiumInstallments', { dueOn: 'Due',
                        amount: ['Amount', { align: 'end', format: 'currency', currency: 'USD' }],
                        status: ['Status', { options: options(INSTALLMENT) }] },
                        { where: { policy: 'auto1182' }, placement: { _tab: 'Installments' } })
                } }
            } },
            params: { policy: path('$.data.policies.auto1182', ['children.about.children.terms.<-record'], 'The policy shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: claims, documents' } } },
        { name: n('policy', 'premium-schedule'), summary: 'Premium installments by due date as bars, with what is overdue',
            purposes: ['premium schedule chart', 'premiums due this quarter', 'overdue installments'],
            tree: { component: 'panel', _title: 'Premium schedule', children: {
                totals: stats({ billed: stat('Billed', 525, { format: 'currency', currency: 'USD' }),
                    overdue: stat('Overdue', 345, { format: 'currency', currency: 'USD' }),
                    paid: stat('Paid', 345, { format: 'currency', currency: 'USD' }) }),
                chart: section('By due date', { chart: chart('bar', '$.data.premiumInstallments', 'dueOn',
                    { amount: 'Amount' }, { legend: 'none', format: 'currency', currency: 'USD' }) })
            } },
            params: { title: str('Premium schedule', ['_title'], 'The heading'),
                installments: path('$.data.premiumInstallments', ['children.chart.children.chart.<-records'],
                    'The installments') },
            slots: {} }
    ]
});

// ---- claim
const CLAIM_STATUS = { reported: 'Reported', open: 'Open', settled: 'Settled', closed: 'Closed', denied: 'Denied' };
const CAUSE = { collision: 'Collision', theft: 'Theft', fire: 'Fire', water: 'Water damage', storm: 'Storm',
    injury: 'Bodily injury', liability: 'Liability to others' };
const COST = { indemnity: 'Indemnity', expense: 'Adjusting expense' };
const claim_ = bundle('claim', {
    title: 'Claims',
    sources: ['ACORD Reference Architecture, claim and loss (ideas)'],
    references: [
        { name: n('claim', 'claim-status'), summary: 'Where a claim is in its life', values: values(CLAIM_STATUS) },
        { name: n('claim', 'cause-of-loss'), summary: 'What caused a loss', values: values(CAUSE) },
        { name: n('claim', 'cost-category'), summary: 'Whether money goes to the loss or to handling it', values: values(COST) }
    ],
    models: [
        { name: claim, summary: 'A loss reported under a policy: when and how it happened, its status and what it cost',
            purposes: ['report a claim', 'first notice of loss', 'open claims', 'claim costs'],
            fields: { claimNumber: F.str('Claim number', { required: true }),
                policy: F.ref(policy, 'Policy', { required: true }), policyNumber: F.str('Policy number'),
                claimant: F.ref(PARTY, 'Claimant'), claimantName: F.str('Claimant name'),
                claimantPhone: F.str('Claimant phone', { sensitive: true, description: 'Contact detail: personal data' }),
                lossDate: F.date('Loss date', { required: true }), reportedOn: F.date('Reported on'),
                cause: F.code(n('claim', 'cause-of-loss'), 'Cause', { required: true }), description: F.str('What happened'),
                status: F.code(n('claim', 'claim-status'), 'Status', { default: 'reported' }), closedOn: F.date('Closed on'),
                reserved: money('Reserved', { default: 0 }), paid: money('Paid', { default: 0 }) } },
        { name: n('claim', 'adjuster-assignment'), summary: 'An adjuster assigned to a claim, from a date',
            purposes: ['assign an adjuster', 'claims of an adjuster', 'adjuster workload'],
            relates: { from: PARTY, to: claim },
            fields: { adjusterName: F.str('Adjuster'), claimNumber: F.str('Claim'), lead: F.bool('Lead', { default: true }) } },
        { name: n('claim', 'claim-transaction'), summary: 'Money set aside for a claim or paid on it',
            purposes: ['claim reserves', 'claim payments', 'reserve changes', 'pay a claimant'],
            fields: { claim: F.ref(claim, 'Claim', { required: true }), date: F.date('Date', { required: true }),
                category: F.code(n('claim', 'cost-category'), 'Category', { default: 'indemnity' }),
                amount: F.num('Amount', { required: true }), currency: currency(), note: F.str('Note') },
            subtypes: {
                reserve: { summary: 'A change to what is set aside for the claim', fields: {} },
                payment: { summary: 'Money paid out on the claim',
                    fields: { payee: F.str('Payee'), payment: F.ref(b('payment', 'payment'), 'Payment') } }
            } },
        { name: n('claim', 'claim-summary'),
            summary: 'A claim joined with its policy: the loss, the line and insured, and what is still to pay',
            purposes: ['claims with their policy', 'outstanding reserve of a claim', 'claim summary'],
            composes: { claim: { model: claim, dataset: n('claim', 'sample-claims') },
                policy: { model: policy, dataset: n('policy', 'sample-policies'), join: 'claim.policy' } },
            fields: { claimNumber: { ...F.str('Claim'), from: 'claim.claimNumber' },
                policyNumber: { ...F.str('Policy'), from: 'policy.policyNumber' }, line: { ...F.str('Line'), from: 'policy.line' },
                insuredName: { ...F.str('Insured'), from: 'policy.insuredName' },
                lossDate: { ...F.date('Loss date'), from: 'claim.lossDate' }, cause: { ...F.str('Cause'), from: 'claim.cause' },
                status: { ...F.str('Status'), from: 'claim.status' }, reserved: { ...F.num('Reserved'), from: 'claim.reserved' },
                paid: { ...F.num('Paid'), from: 'claim.paid' },
                outstanding: { ...F.num('Outstanding'), expression: 'round($.claim.reserved - $.claim.paid, 2)' } } }
    ],
    data: [
        { binding: 'insuranceClaims', dataset: n('claim', 'sample-claims'), model: claim, records: {
            c501: { claimNumber: 'CL-501', policy: 'auto1182', policyNumber: 'PA-1182', claimantName: 'Dana Park',
                lossDate: '2026-11-08', reportedOn: '2026-11-09', cause: 'collision', status: 'open',
                description: 'Rear-ended at a junction; bumper and tail lights damaged.', reserved: 3600, paid: 400 },
            c502: { claimNumber: 'CL-502', policy: 'home2290', policyNumber: 'HO-2290', claimantName: 'Sam Ortiz',
                lossDate: '2026-11-22', reportedOn: '2026-11-23', cause: 'water', status: 'reported',
                description: 'Burst pipe under the kitchen sink.', reserved: 0, paid: 0 },
            c503: { claimNumber: 'CL-503', policy: 'auto1182', policyNumber: 'PA-1182', claimantName: 'Dana Park',
                lossDate: '2026-09-14', reportedOn: '2026-09-15', cause: 'theft', status: 'closed', closedOn: '2026-10-30',
                description: 'Phone and bag taken from the car.', reserved: 0, paid: 650 },
            c504: { claimNumber: 'CL-504', policy: 'auto0950', policyNumber: 'PA-0950', claimantName: 'Chen Li',
                lossDate: '2026-11-05', reportedOn: '2026-11-06', cause: 'storm', status: 'denied', closedOn: '2026-11-20',
                description: 'Hail damage after the policy expired.', reserved: 0, paid: 0 }
        } },
        { binding: 'adjusterAssignments', dataset: n('claim', 'sample-adjuster-assignments'),
            model: n('claim', 'adjuster-assignment'), records: {
            as1: { from: 'rivera', to: 'c501', fromDate: '2026-11-09', adjusterName: 'Lena Rivera', claimNumber: 'CL-501' },
            as2: { from: 'grant', to: 'c502', fromDate: '2026-11-24', adjusterName: 'Omar Grant', claimNumber: 'CL-502' },
            as3: { from: 'rivera', to: 'c503', fromDate: '2026-09-15', thruDate: '2026-10-30', adjusterName: 'Lena Rivera',
                claimNumber: 'CL-503' }
        } },
        { binding: 'claimTransactions', dataset: n('claim', 'sample-claim-transactions'),
            model: n('claim', 'claim-transaction'), records: {
            t1: { subtype: 'reserve', claim: 'c501', date: '2026-11-10', category: 'indemnity', amount: 3000,
                currency: 'usd', note: 'Initial estimate from photos' },
            t2: { subtype: 'reserve', claim: 'c501', date: '2026-11-10', category: 'expense', amount: 600, currency: 'usd' },
            t3: { subtype: 'payment', claim: 'c501', date: '2026-11-18', category: 'expense', amount: 400, currency: 'usd',
                payee: 'Coastline Appraisals', note: 'Appraisal fee' },
            t4: { subtype: 'payment', claim: 'c503', date: '2026-10-28', category: 'indemnity', amount: 650, currency: 'usd',
                payee: 'Dana Park' }
        } }
    ],
    logic: [{ name: n('claim', 'logic'), needs: { insuranceClaims: { model: claim },
        claimTransactions: { model: n('claim', 'claim-transaction') } }, units: rules({
        claimFlow: statusFlow('insuranceClaims', transitions(['reported', 'open', 'settled', 'closed'],
            { reported: ['denied'], open: ['denied', 'closed'], closed: ['open'] })),
        numberUnique: unique('insuranceClaims', 'claimNumber', 'insuranceClaims: the claim number is taken'),
        ...datesOrdered('insuranceClaims', 'lossDate', 'reportedOn'),
        closedOn: stampOn('insuranceClaims', 'closed', 'closedOn'),
        ...claimSum('reserved', 'reserve'),
        ...claimSum('paid', 'payment')
    }) }],
    patterns: [
        { name: n('claim', 'claim-board'), summary: 'Claims in a column per status, with the claimant and cause',
            purposes: ['claims board', 'claims pipeline by status', 'work the open claims'],
            tree: { component: 'panel', _title: 'Claims', children: {
                board: board('$.data.insuranceClaims', 'status', CLAIM_STATUS,
                    { '<-_title': '$row.claimNumber', '<-_subtitle': '$row.claimantName' }, { labelField: 'claimNumber' }) } },
            params: { title: str('Claims', ['_title'], 'The heading'),
                claims: path('$.data.insuranceClaims', ['children.board.<-records'], 'The claims') },
            slots: {} },
        { name: n('claim', 'claim-file'), summary: 'One claim: the loss and its history beside reserves and payments',
            purposes: ['claim file', 'reserves and payments of a claim', 'history of a claim'],
            tree: { component: 'panel', '<-_title': '$.data.insuranceClaims.c501.claimNumber', layout: grid(3), children: {
                loss: section('Loss', {
                    text: { component: 'text', '<-_text': '$.data.insuranceClaims.c501.description' },
                    terms: terms('$.data.insuranceClaims.c501', { claimantName: 'Claimant', policyNumber: 'Policy',
                        lossDate: 'Loss date', cause: codedTerm('Cause', CAUSE), status: codedTerm('Status', CLAIM_STATUS),
                        reserved: cash('Reserved'), paid: cash('Paid') }) }),
                money: section('Reserves and payments', {
                    table: miniTable('$.data.claimTransactions', { date: 'Date',
                        subtype: ['Kind', { options: options({ reserve: 'Reserve', payment: 'Payment' }) }],
                        category: ['Category', { options: options(COST), hideBelow: 'sm' }],
                        amount: ['Amount', { align: 'end', format: 'currency', currency: 'USD' }] }, { where: { claim: 'c501' } }),
                    history: timeline('History', {
                        h1: { title: 'Reported', time: 'Nov 9, 2026', text: 'First notice of loss by phone.' },
                        h2: { title: 'Adjuster assigned', time: 'Nov 9, 2026', text: 'Lena Rivera leads the claim.' },
                        h3: { title: 'Appraisal paid', time: 'Nov 18, 2026', tone: 'warning', text: 'Repair estimate above the first reserve.' } })
                }, { placement: { span: 2 } })
            } },
            params: { claim: path('$.data.insuranceClaims.c501', ['children.loss.children.terms.<-record'], 'The claim shown'),
                transactions: path('$.data.claimTransactions', ['children.money.children.table.<-items'],
                    'Its reserves and payments') },
            slots: {} },
        { name: n('claim', 'claim-list'), summary: 'Every claim with its policy, claimant, loss date and costs',
            purposes: ['list of claims', 'claims by cause', 'paid and reserved per claim'],
            ...tableScreen({ phone: 2, id: 'insuranceClaims', title: 'Claims', records: '$.data.insuranceClaims',
                add: 'Report a claim', cols: { claimNumber: 'Claim', status: coded('Status', 'status', CLAIM_STATUS),
                    claimantName: 'Claimant', policyNumber: 'Policy', lossDate: 'Loss date',
                    cause: coded('Cause', 'cause', CAUSE), reserved: usd('Reserved', 'reserved'), paid: usd('Paid', 'paid') } }) }
    ]
});

// ---- underwriting
const SUBMISSION_STATUS = { received: 'Received', inReview: 'In review', quoted: 'Quoted', bound: 'Bound',
    declined: 'Declined', withdrawn: 'Withdrawn' };
const DECISION = { accept: 'Accept', acceptWithConditions: 'Accept with conditions', refer: 'Refer', decline: 'Decline' };
const underwriting_ = bundle('underwriting', {
    title: 'Underwriting',
    sources: ['ACORD Reference Architecture, submission and underwriting (ideas)'],
    references: [
        { name: n('underwriting', 'submission-status'), summary: 'Where a submission for cover is',
            values: values(SUBMISSION_STATUS) },
        { name: n('underwriting', 'decision'), summary: 'What an underwriter decided on a risk', values: values(DECISION) }
    ],
    models: [
        { name: submission, summary: 'A request for cover from an applicant or broker: the line, limit asked and status',
            purposes: ['new business submissions', 'quote requests from brokers', 'underwriting queue'],
            fields: { reference: F.str('Reference', { required: true }), applicant: F.ref(PARTY, 'Applicant'),
                applicantName: F.str('Applicant', { required: true }), broker: F.str('Broker'),
                line: F.code(n('policy', 'line-of-business'), 'Line', { required: true }),
                requestedLimit: money('Limit asked'), receivedOn: F.date('Received', { required: true }),
                wantedFrom: F.date('Cover from'), quotedPremium: money('Quoted premium'),
                status: F.code(n('underwriting', 'submission-status'), 'Status', { default: 'received' }) } },
        { name: n('underwriting', 'risk-assessment'), summary: 'An underwriter’s score of a submission’s risk and their decision',
            purposes: ['risk score of an applicant', 'underwriting decision', 'refer a risk', 'why a risk was declined'],
            fields: { submission: F.ref(submission, 'Submission', { required: true }), underwriter: F.str('Underwriter'),
                score: F.int('Risk score', { validators: { range: { min: 0, max: 100 } } }),
                threshold: F.int('Refer above', { default: 70, validators: { range: { min: 0, max: 100 } } }),
                factors: F.str('Factors'), decision: F.code(n('underwriting', 'decision'), 'Decision'),
                conditions: F.str('Conditions'), premium: money('Premium'), decidedOn: F.date('Decided on') } }
    ],
    data: [
        { binding: 'submissions', dataset: n('underwriting', 'sample-submissions'), model: submission, records: {
            sub77: { reference: 'SUB-0077', applicantName: 'Tide & Timber', broker: 'Harbor Agency', line: 'generalLiability',
                requestedLimit: 2000000, receivedOn: '2026-11-03', wantedFrom: '2026-12-15', quotedPremium: 4800,
                status: 'bound' },
            sub81: { reference: 'SUB-0081', applicantName: 'Northwind Foods', broker: 'Keel Brokers',
                line: 'commercialProperty', requestedLimit: 5000000, receivedOn: '2026-11-19', wantedFrom: '2027-01-01',
                status: 'inReview' },
            sub84: { reference: 'SUB-0084', applicantName: 'Ridgeline Lab', line: 'workersComp', requestedLimit: 1000000,
                receivedOn: '2026-11-27', status: 'received' },
            sub85: { reference: 'SUB-0085', applicantName: 'Ava Moreau', line: 'termLife', requestedLimit: 500000,
                receivedOn: '2026-11-28', quotedPremium: 640, status: 'quoted' },
            sub79: { reference: 'SUB-0079', applicantName: 'Blaze Fireworks', broker: 'Keel Brokers',
                line: 'commercialProperty', requestedLimit: 3000000, receivedOn: '2026-11-10', status: 'declined' }
        } },
        { binding: 'riskAssessments', dataset: n('underwriting', 'sample-risk-assessments'),
            model: n('underwriting', 'risk-assessment'), records: {
            ra77: { submission: 'sub77', underwriter: 'Priya Shah', score: 32, threshold: 70,
                factors: 'Retail showroom, no claims in five years.', decision: 'accept', premium: 4800, decidedOn: '2026-11-12' },
            ra81: { submission: 'sub81', underwriter: 'Priya Shah', score: 64, threshold: 70,
                factors: 'Cold storage; sprinklers in two of three halls.', decision: 'acceptWithConditions',
                conditions: 'Sprinklers in the third hall by March.' },
            ra79: { submission: 'sub79', underwriter: 'Marc Dubois', score: 91, threshold: 70,
                factors: 'Stores explosives on site.', decision: 'decline', decidedOn: '2026-11-14' }
        } }
    ],
    logic: [{ name: n('underwriting', 'logic'), needs: { submissions: { model: submission },
        riskAssessments: { model: n('underwriting', 'risk-assessment') } }, units: rules({
        submissionFlow: statusFlow('submissions', transitions(['received', 'inReview', 'quoted', 'bound'],
            { received: ['declined', 'withdrawn'], inReview: ['declined', 'withdrawn'], quoted: ['withdrawn'] })),
        referenceUnique: unique('submissions', 'reference', 'submissions: the reference is taken'),
        decidedOn: { when: { path: '$.data.riskAssessments.{id}.decision',
            if: "$trigger && $trigger !== 'refer' && !$.data.riskAssessments.{id}.decidedOn" },
            do: [{ command: 'set', target: '$.data.riskAssessments.{id}.decidedOn', value: '{{ today() }}' }] },
        referAboveThreshold: { when: { path: '$.data.riskAssessments.{id}.decision', is: 'accept',
            if: '$.data.riskAssessments.{id}.score > $.data.riskAssessments.{id}.threshold' },
            do: [{ command: 'reject', reason: 'riskAssessments.decision: a score above the threshold is referred, not accepted' }] }
    }) }],
    patterns: [
        { name: n('underwriting', 'submission-pipeline'), summary: 'Submissions in a column per status, with the applicant and line',
            purposes: ['underwriting pipeline', 'submissions board', 'quotes waiting on brokers'],
            tree: { component: 'panel', _title: 'Submissions', children: {
                board: board('$.data.submissions', 'status', SUBMISSION_STATUS,
                    { '<-_title': '$row.applicantName', '<-_subtitle': '$row.reference' }, { labelField: 'applicantName' }) } },
            params: { title: str('Submissions', ['_title'], 'The heading'),
                submissions: path('$.data.submissions', ['children.board.<-records'], 'The submissions') },
            slots: {} },
        { name: n('underwriting', 'risk-decision'), summary: 'A submission’s risk score on a meter beside the decision form',
            purposes: ['decide on a risk', 'risk score meter', 'underwriter workbench'],
            tree: { component: 'panel', '<-_title': '$.data.submissions.sub81.applicantName', layout: grid(3), children: {
                risk: section('Risk', {
                    score: { component: 'meter', _label: 'Risk score', '<-value': '$.data.riskAssessments.ra81.score',
                        max: 100, high: 70, format: 'number' },
                    terms: terms('$.data.submissions.sub81', { reference: 'Reference', line: codedTerm('Line', LINE),
                        requestedLimit: cash('Limit asked'), broker: 'Broker' }),
                    factors: { component: 'text', '<-_text': '$.data.riskAssessments.ra81.factors' } }),
                decide: section('Decision', { form: { component: 'form', layout: grid(2), children: {
                    decision: { component: 'selectField', _label: 'Decision', options: options(DECISION),
                        '<-value': '$.data.riskAssessments.ra81.decision' },
                    premium: { component: 'numberField', _label: 'Premium', '<-value': '$.data.riskAssessments.ra81.premium' },
                    conditions: { component: 'textareaField', placement: { span: 2 }, _label: 'Conditions', rows: 3,
                        '<-value': '$.data.riskAssessments.ra81.conditions' }
                }, actions: { component: 'toolbar', align: 'end', children: {
                    refer: { component: 'button', variant: 'soft', _title: 'Refer' },
                    save: { component: 'button', icon: 'check', _title: 'Decide',
                        on: { press: { command: 'submit', target: '$parent' } } } } } } }, { placement: { span: 2 } })
            } },
            params: { submission: path('$.data.submissions.sub81', ['children.risk.children.terms.<-record'],
                'The submission decided') },
            slots: {} },
        { name: n('underwriting', 'submission-list'), summary: 'Every submission with its applicant, line, limit and status',
            purposes: ['list of submissions', 'submissions by broker', 'declined submissions'],
            ...tableScreen({ phone: 2, id: 'submissions', title: 'Submissions', records: '$.data.submissions',
                add: 'New submission', cols: { applicantName: 'Applicant', status: coded('Status', 'status', SUBMISSION_STATUS),
                    line: coded('Line', 'line', LINE), broker: 'Broker', requestedLimit: usd('Limit', 'requestedLimit'),
                    receivedOn: 'Received' } }) }
    ]
});

export const bundles = [policy_, claim_, underwriting_];
