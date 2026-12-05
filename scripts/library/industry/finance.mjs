// The `industry.finance` vertical (statenet-library.md, "`industry`"): accounts and their holders, positions in
// instruments with their valuations, and transactions with statements. Shaped after the ideas of ISO 20022's account
// and cash management messages; the code sets are our own. These are records only: no advice, no recommendations and
// no trading screens. Account numbers are sensitive.
import { vertical, F, values, PARTY, b, rules, grid, section, terms, options, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, money, currency, keep, unique, stampOn, stat, stats, coded, codedTerm, chart,
    cardGrid, miniTable, sumInto, rollupInto } from './shared.mjs';

const { n, bundle } = vertical('finance');
const account = n('account', 'account');
const instrument = n('position', 'instrument');
const position = n('position', 'position');
const transaction = n('transaction', 'transaction');
const usd = (title, field) => [title, field, { align: 'end', format: 'currency', currency: 'USD' }];
const cash = (title) => [title, { format: 'currency', currency: 'USD' }];

/** Rules that keep a statement's credits (or debits) as the sum of its transactions' amounts on that side */
const sideInto = (total, side) => rollupInto('statements', total, 'transactions', 'statement',
    { amount: 'amount', match: { creditDebit: side }, fields: ['creditDebit'] });

// ---- account
const ACCOUNT_KIND = { checking: 'Checking', savings: 'Savings', brokerage: 'Brokerage', retirement: 'Retirement',
    loan: 'Loan', creditCard: 'Credit card' };
const ACCOUNT_STATUS = { pending: 'Pending', open: 'Open', frozen: 'Frozen', closed: 'Closed' };
const HOLDER_ROLE = { primary: 'Primary holder', joint: 'Joint holder', authorizedUser: 'Authorized user',
    beneficiary: 'Beneficiary' };
const account_ = bundle('account', {
    title: 'Accounts',
    sources: ['ISO 20022 account management and CashAccount (ideas)'],
    references: [
        { name: n('account', 'account-kind'), summary: 'Kinds of financial account', values: values(ACCOUNT_KIND) },
        { name: n('account', 'account-status'), summary: 'Where an account is in its life', values: values(ACCOUNT_STATUS) },
        { name: n('account', 'holder-role'), summary: 'How a party holds an account', values: values(HOLDER_ROLE) }
    ],
    models: [
        { name: account, summary: 'A financial account at an institution: its kind, holder, currency and balance',
            purposes: ['bank accounts', 'accounts of a customer', 'account balances', 'open or close an account'],
            fields: { name: F.str('Name', { required: true }),
                kind: F.code(n('account', 'account-kind'), 'Kind', { required: true }),
                accountNumber: F.str('Account number', { sensitive: true,
                    description: 'Kept on the authority only, never sent to a browser' }),
                iban: F.str('IBAN', { sensitive: true, description: 'Kept on the authority only, never sent to a browser' }),
                maskedNumber: F.str('Number', { description: 'The last four digits for display, such as •••• 4821' }),
                holder: F.ref(PARTY, 'Holder'), holderName: F.str('Holder name'), institution: F.str('Institution'),
                currency: currency(), balance: F.num('Balance', { default: 0 }),
                status: F.code(n('account', 'account-status'), 'Status', { default: 'pending' }),
                openedOn: F.date('Opened on'), closedOn: F.date('Closed on') } },
        { name: n('account', 'account-holder'), summary: 'A party holding an account in a role: joint holders, beneficiaries',
            purposes: ['joint account holders', 'who can use an account', 'beneficiaries of an account'],
            relates: { from: PARTY, to: account },
            fields: { role: F.code(n('account', 'holder-role'), 'Role', { default: 'primary' }), name: F.str('Name'),
                accountName: F.str('Account') } }
    ],
    data: [
        { binding: 'financialAccounts', dataset: n('account', 'sample-accounts'), model: account, records: {
            everyday: { name: 'Everyday checking', kind: 'checking', maskedNumber: '•••• 4821', holderName: 'Dana Park',
                institution: 'Harbor Savings Bank', currency: 'usd', balance: 3942.17, status: 'open',
                openedOn: '2019-04-02' },
            rainyDay: { name: 'Rainy day savings', kind: 'savings', maskedNumber: '•••• 7730', holderName: 'Dana Park',
                institution: 'Harbor Savings Bank', currency: 'usd', balance: 12500, status: 'open', openedOn: '2020-01-15' },
            investing: { name: 'Investment account', kind: 'brokerage', maskedNumber: '•••• 0192', holderName: 'Dana Park',
                institution: 'Northgate Securities', currency: 'usd', balance: 48210.5, status: 'open',
                openedOn: '2022-08-30' },
            card: { name: 'Travel card', kind: 'creditCard', maskedNumber: '•••• 5566', holderName: 'Dana Park',
                institution: 'Harbor Savings Bank', currency: 'usd', balance: -612.4, status: 'frozen',
                openedOn: '2023-05-11' },
            oldSavings: { name: 'Old savings', kind: 'savings', maskedNumber: '•••• 1104', holderName: 'Dana Park',
                institution: 'Lakeside Credit Union', currency: 'usd', balance: 0, status: 'closed', openedOn: '2012-09-01',
                closedOn: '2026-11-14' }
        } },
        { binding: 'accountHolders', dataset: n('account', 'sample-account-holders'), model: n('account', 'account-holder'),
            records: {
            h1: { from: 'dana', to: 'everyday', fromDate: '2019-04-02', role: 'primary', name: 'Dana Park',
                accountName: 'Everyday checking' },
            h2: { from: 'sam', to: 'everyday', fromDate: '2024-06-20', role: 'joint', name: 'Sam Ortiz',
                accountName: 'Everyday checking' },
            h3: { from: 'mia', to: 'rainyDay', fromDate: '2020-01-15', role: 'beneficiary', name: 'Mia Park',
                accountName: 'Rainy day savings' }
        } }
    ],
    logic: [{ name: n('account', 'logic'), needs: { financialAccounts: { model: account },
        accountHolders: { model: n('account', 'account-holder') } }, units: rules({
        accountFlow: statusFlow('financialAccounts', transitions(['pending', 'open', 'closed'],
            { open: ['frozen'], frozen: ['open', 'closed'], pending: ['closed'] })),
        closedOn: stampOn('financialAccounts', 'closed', 'closedOn'),
        ...datesOrdered('financialAccounts', 'openedOn', 'closedOn'),
        closeAtZero: { when: { path: '$.data.financialAccounts.{id}.status', is: 'closed',
            if: '$.data.financialAccounts.{id}.balance !== 0' },
            do: [{ command: 'reject', reason: 'financialAccounts: an account closes with a zero balance' }] }
    }) }],
    components: [{ name: n('account', 'account-card'), summary: 'An account on a card: name, institution, masked number and balance',
        category: 'content', purposes: ['account card', 'balance of an account at a glance', 'bank account tile'],
        tree: { component: 'card', _title: 'Everyday checking', _subtitle: 'Harbor Savings Bank, •••• 4821', children: {
            balance: stat('Balance', 3942.17, { format: 'currency', currency: 'USD' }) } },
        exposes: [{ path: '_title', description: 'The account name' },
            { path: '_subtitle', description: 'The institution and the masked number, never the full number' },
            { path: 'children.balance.value', description: 'The balance' }] }],
    patterns: [
        { name: n('account', 'account-list'), summary: 'Every account with its kind, institution, balance and status',
            purposes: ['list of accounts', 'accounts by institution', 'closed accounts'],
            ...tableScreen({ phone: 2, id: 'financialAccounts', title: 'Accounts', records: '$.data.financialAccounts',
                add: 'New account', cols: { name: 'Account', balance: usd('Balance', 'balance'),
                    kind: coded('Kind', 'kind', ACCOUNT_KIND), maskedNumber: 'Number', institution: 'Institution',
                    status: coded('Status', 'status', ACCOUNT_STATUS) } }) },
        { name: n('account', 'account-overview'), summary: 'Accounts as cards with their balance, and headline totals',
            purposes: ['accounts at a glance', 'total balance across accounts', 'account cards'],
            tree: { component: 'panel', _title: 'Accounts', children: {
                totals: stats({ cash: stat('Cash and savings', 16442.17, { format: 'currency', currency: 'USD' }),
                    invested: stat('Investments', 48210.5, { format: 'currency', currency: 'USD' }),
                    owed: stat('Owed on cards', 612.4, { format: 'currency', currency: 'USD' }) }),
                cards: cardGrid('$.data.financialAccounts', { component: 'card', '<-_title': '$row.name',
                    '<-_subtitle': '$row.institution', children: {
                        terms: terms('$row', { balance: cash('Balance'), maskedNumber: 'Number',
                            status: codedTerm('Status', ACCOUNT_STATUS) }) } })
            } },
            params: { title: str('Accounts', ['_title'], 'The heading'),
                accounts: path('$.data.financialAccounts', ['children.cards.<-records'], 'The accounts') },
            slots: {} },
        { name: n('account', 'account-detail'), summary: 'One account: its details beside its holders and transactions',
            purposes: ['account detail', 'holders of an account', 'recent transactions of an account'],
            tree: { component: 'panel', '<-_title': '$.data.financialAccounts.everyday.name', layout: grid(3), children: {
                about: section('Account', { terms: terms('$.data.financialAccounts.everyday', {
                    kind: codedTerm('Kind', ACCOUNT_KIND), maskedNumber: 'Number', institution: 'Institution',
                    balance: cash('Balance'), status: codedTerm('Status', ACCOUNT_STATUS), openedOn: 'Opened' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'transactions', children: {
                    transactions: miniTable('$.data.transactions', { bookedOn: 'Booked', description: 'Description',
                        amount: ['Amount', { align: 'end', format: 'currency', currency: 'USD' }] },
                    { where: { account: 'everyday' }, placement: { _tab: 'Transactions' } }),
                    holders: miniTable('$.data.accountHolders', { name: 'Name',
                        role: ['Role', { options: options(HOLDER_ROLE) }], fromDate: ['Since', { hideBelow: 'sm' }] },
                    { where: { to: 'everyday' }, placement: { _tab: 'Holders' } })
                } }
            } },
            params: { account: path('$.data.financialAccounts.everyday', ['children.about.children.terms.<-record'],
                'The account shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: statements, documents' } } }
    ]
});

// ---- position
const INSTRUMENT_KIND = { equity: 'Equity', bond: 'Bond', fund: 'Fund', deposit: 'Term deposit', cash: 'Cash' };
const position_ = bundle('position', {
    title: 'Positions',
    sources: ['ISO 20022 securities statements, holdings and valuation (ideas)', 'ISO 6166 ISIN as an identifier scheme'],
    references: [
        { name: n('position', 'instrument-kind'), summary: 'Kinds of financial instrument held', values: values(INSTRUMENT_KIND) }
    ],
    models: [
        { name: instrument, summary: 'A financial instrument that can be held: its name, kind, identifier and currency',
            purposes: ['instruments held', 'securities master', 'bond and fund details'],
            fields: { name: F.str('Name', { required: true }),
                kind: F.code(n('position', 'instrument-kind'), 'Kind', { required: true }),
                isin: F.str('ISIN', { validators: { pattern: '^[A-Z]{2}[A-Z0-9]{9}[0-9]$' } }), issuer: F.str('Issuer'),
                currency: currency(), maturesOn: F.date('Matures on') } },
        { name: position, summary: 'A holding of an instrument in an account on a date: quantity, cost and value',
            purposes: ['holdings of an account', 'portfolio record', 'cost basis of a holding', 'what we own'],
            fields: { account: F.ref(account, 'Account', { required: true }),
                instrument: F.ref(instrument, 'Instrument', { required: true }), instrumentName: F.str('Instrument name'),
                kind: F.code(n('position', 'instrument-kind'), 'Kind'), quantity: F.num('Quantity', { required: true }),
                costBasis: money('Cost basis'), price: money('Price'), marketValue: F.num('Market value', { default: 0 }),
                asOf: F.date('As of', { required: true }) } },
        { name: n('position', 'valuation'), summary: 'The value of a position on a date at a recorded price',
            purposes: ['valuation history', 'value of a holding over time', 'month-end valuations'],
            fields: { position: F.ref(position, 'Position', { required: true }), date: F.date('Date', { required: true }),
                quantity: F.num('Quantity', { required: true }), price: money('Price', { required: true }),
                value: F.num('Value', { default: 0 }), source: F.str('Price source') } },
        { name: n('position', 'holding-summary'),
            summary: 'A position joined with its instrument and account: what is held, where, how many and its value',
            purposes: ['holdings with instrument details', 'what each account holds', 'holding summary'],
            composes: { position: { model: position, dataset: n('position', 'sample-positions') },
                instrument: { model: instrument, dataset: n('position', 'sample-instruments'), join: 'position.instrument' },
                account: { model: account, dataset: n('account', 'sample-accounts'), join: 'position.account' } },
            fields: { instrumentName: { ...F.str('Instrument'), from: 'instrument.name' },
                kind: { ...F.str('Kind'), from: 'instrument.kind' }, isin: { ...F.str('ISIN'), from: 'instrument.isin' },
                accountName: { ...F.str('Account'), from: 'account.name' }, quantity: { ...F.num('Quantity'), from: 'position.quantity' },
                costBasis: { ...F.num('Cost basis'), from: 'position.costBasis' },
                marketValue: { ...F.num('Market value'), from: 'position.marketValue' },
                gain: { ...F.num('Gain'), expression: 'round($.position.marketValue - $.position.costBasis, 2)' } } }
    ],
    data: [
        { binding: 'instruments', dataset: n('position', 'sample-instruments'), model: instrument, records: {
            worldFund: { name: 'Global Index Fund', kind: 'fund', isin: 'US0000000AA1', issuer: 'Northgate Funds',
                currency: 'usd' },
            treasury: { name: 'Treasury note 2029', kind: 'bond', isin: 'US0000000BB2', issuer: 'US Treasury',
                currency: 'usd', maturesOn: '2029-11-15' },
            acmeShares: { name: 'Acme Corporation shares', kind: 'equity', isin: 'US0000000CC3', issuer: 'Acme Corporation',
                currency: 'usd' },
            cashSweep: { name: 'Cash sweep', kind: 'cash', currency: 'usd' }
        } },
        { binding: 'positions', dataset: n('position', 'sample-positions'), model: position, records: {
            pWorld: { account: 'investing', instrument: 'worldFund', instrumentName: 'Global Index Fund', kind: 'fund',
                quantity: 240, costBasis: 21600, price: 112.4, marketValue: 26976, asOf: '2026-11-30' },
            pTreasury: { account: 'investing', instrument: 'treasury', instrumentName: 'Treasury note 2029', kind: 'bond',
                quantity: 150, costBasis: 14700, price: 98.75, marketValue: 14812.5, asOf: '2026-11-30' },
            pAcme: { account: 'investing', instrument: 'acmeShares', instrumentName: 'Acme Corporation shares',
                kind: 'equity', quantity: 40, costBasis: 5200, price: 142.3, marketValue: 5692, asOf: '2026-11-30' },
            pCash: { account: 'investing', instrument: 'cashSweep', instrumentName: 'Cash sweep', kind: 'cash',
                quantity: 730, costBasis: 730, price: 1, marketValue: 730, asOf: '2026-11-30' }
        } },
        { binding: 'valuations', dataset: n('position', 'sample-valuations'), model: n('position', 'valuation'), records: {
            wAug: { position: 'pWorld', date: '2026-08-31', quantity: 220, price: 104.1, value: 22902, source: 'Month-end close' },
            wSep: { position: 'pWorld', date: '2026-09-30', quantity: 230, price: 106.8, value: 24564, source: 'Month-end close' },
            wOct: { position: 'pWorld', date: '2026-10-31', quantity: 240, price: 109.95, value: 26388,
                source: 'Month-end close' },
            wNov: { position: 'pWorld', date: '2026-11-30', quantity: 240, price: 112.4, value: 26976, source: 'Month-end close' }
        } }
    ],
    logic: [{ name: n('position', 'logic'), needs: { positions: { model: position },
        valuations: { model: n('position', 'valuation') }, financialAccounts: { model: account } }, units: rules({
        ...keep('positions', 'marketValue',
            'round(coalesce($.data.positions.{id}.quantity, 0) * coalesce($.data.positions.{id}.price, 0), 2)',
            ['quantity', 'price']),
        ...keep('valuations', 'value',
            'round(coalesce($.data.valuations.{id}.quantity, 0) * coalesce($.data.valuations.{id}.price, 0), 2)',
            ['quantity', 'price']),
        ...sumInto('financialAccounts', 'balance', 'positions', 'marketValue', 'account'),
        asOfNotAhead: { when: { path: '$.data.positions.{id}.asOf', if: '$trigger && $trigger > today()' },
            do: [{ command: 'reject', reason: 'positions.asOf: a position is recorded as of today or earlier' }] }
    }) }],
    patterns: [
        { name: n('position', 'holdings'), summary: 'The positions of an account with quantity, cost basis and value',
            purposes: ['holdings list', 'positions of an account', 'cost and value of holdings'],
            ...tableScreen({ phone: 2, id: 'positions', title: 'Holdings', records: '$.data.positions', add: false,
                cols: { instrumentName: 'Instrument', marketValue: usd('Value', 'marketValue'),
                    kind: coded('Kind', 'kind', INSTRUMENT_KIND), quantity: ['Quantity', 'quantity', { align: 'end' }],
                    costBasis: usd('Cost basis', 'costBasis'), asOf: 'As of' } }) },
        { name: n('position', 'allocation'), summary: 'What an account holds by instrument, as bars, with headline totals',
            purposes: ['portfolio allocation record', 'value by holding', 'cost against value'],
            tree: { component: 'panel', _title: 'Allocation', children: {
                totals: stats({ value: stat('Market value', 48210.5, { format: 'currency', currency: 'USD' }),
                    cost: stat('Cost basis', 42230, { format: 'currency', currency: 'USD' }),
                    count: stat('Holdings', 4) }),
                chart: section('By holding', { chart: chart('bar', '$.data.positions', 'instrumentName',
                    { costBasis: 'Cost basis', marketValue: 'Market value' }, { format: 'currency', currency: 'USD' }) })
            } },
            params: { title: str('Allocation', ['_title'], 'The heading'),
                positions: path('$.data.positions', ['children.chart.children.chart.<-records'], 'The positions') },
            slots: {} },
        { name: n('position', 'valuation-history'), summary: 'One position’s value at each valuation date, as a line and a table',
            purposes: ['valuation history chart', 'month-end values of a holding', 'price over time'],
            tree: { component: 'panel', '<-_title': '$.data.positions.pWorld.instrumentName', layout: grid(3), children: {
                about: section('Position', { terms: terms('$.data.positions.pWorld', {
                    quantity: ['Quantity', { format: 'number' }], costBasis: cash('Cost basis'),
                    marketValue: cash('Market value'), asOf: 'As of' }) }),
                history: section('Valuations', {
                    chart: chart('line', '$.data.valuations', 'date', { value: 'Value' },
                        { legend: 'none', format: 'currency', currency: 'USD' }),
                    table: miniTable('$.data.valuations', { date: 'Date',
                        price: ['Price', { align: 'end', format: 'currency', currency: 'USD' }],
                        value: ['Value', { align: 'end', format: 'currency', currency: 'USD' }],
                        source: ['Source', { hideBelow: 'sm' }] }, { where: { position: 'pWorld' } })
                }, { placement: { span: 2 } })
            } },
            params: { position: path('$.data.positions.pWorld', ['children.about.children.terms.<-record'], 'The position'),
                valuations: path('$.data.valuations', ['children.history.children.chart.<-records'], 'Its valuations') },
            slots: {} }
    ]
});

// ---- transaction
const CREDIT_DEBIT = { credit: 'Credit', debit: 'Debit' };
const TRANSACTION_KIND = { deposit: 'Deposit', withdrawal: 'Withdrawal', transfer: 'Transfer', cardPayment: 'Card payment',
    fee: 'Fee', interest: 'Interest', dividend: 'Dividend' };
const ENTRY_STATUS = { pending: 'Pending', booked: 'Booked', reversed: 'Reversed' };
const transaction_ = bundle('transaction', {
    title: 'Transactions',
    sources: ['ISO 20022 bank-to-customer statements, entries and transactions (ideas)'],
    references: [
        { name: n('transaction', 'credit-debit'), summary: 'Whether an entry adds to or takes from an account',
            values: values(CREDIT_DEBIT) },
        { name: n('transaction', 'transaction-kind'), summary: 'Kinds of transaction on an account',
            values: values(TRANSACTION_KIND) },
        { name: n('transaction', 'entry-status'), summary: 'Whether an entry is booked yet', values: values(ENTRY_STATUS) }
    ],
    models: [
        { name: transaction, summary: 'An entry on an account: booked and value dates, amount, credit or debit, counterparty',
            purposes: ['account transactions', 'money in and out of an account', 'bank entries', 'fees charged'],
            fields: { account: F.ref(account, 'Account', { required: true }), accountName: F.str('Account name'),
                reference: F.str('Reference', { required: true }), bookedOn: F.date('Booked on', { required: true }),
                valueDate: F.date('Value date'), amount: money('Amount', { required: true }), currency: currency(),
                creditDebit: F.code(n('transaction', 'credit-debit'), 'Credit or debit', { required: true }),
                kind: F.code(n('transaction', 'transaction-kind'), 'Kind', { required: true }),
                counterpartyName: F.str('Counterparty'), description: F.str('Description'),
                statement: F.ref(n('transaction', 'statement'), 'Statement'),
                status: F.code(n('transaction', 'entry-status'), 'Status', { default: 'pending' }) } },
        { name: n('transaction', 'statement'), summary: 'A statement of an account for a period: opening and closing balances',
            purposes: ['account statements', 'monthly statement', 'opening and closing balance'],
            fields: { account: F.ref(account, 'Account', { required: true }), accountName: F.str('Account name'),
                periodStart: F.date('From', { required: true }), periodEnd: F.date('To', { required: true }),
                openingBalance: F.num('Opening balance', { default: 0 }), credits: money('Credits', { default: 0 }),
                debits: money('Debits', { default: 0 }), closingBalance: F.num('Closing balance', { default: 0 }),
                issuedOn: F.date('Issued on') } }
    ],
    lenses: [{ name: n('transaction', 'transaction-to-cash-entry'),
        summary: 'A transaction as a cash book entry: in for a credit, out for a debit, fees as fees',
        from: transaction, to: b('accounting', 'cash-entry'),
        operations: {
            date: { op: 'rename', field: 'bookedOn', to: 'date' },
            direction: { op: 'compute', field: 'direction', expression: "$.creditDebit === 'credit' ? 'in' : 'out'" },
            category: { op: 'compute', field: 'category', expression: "$.kind === 'fee' ? 'fees' : 'other'" },
            account: { op: 'compute', field: 'account', expression: "$.kind === 'cardPayment' ? 'card' : 'bank'" },
            memo: { op: 'compute', field: 'memo', expression: '$.description ? $.description : $.reference' },
            dropAccountName: { op: 'remove', field: 'accountName' }, dropReference: { op: 'remove', field: 'reference' },
            dropValueDate: { op: 'remove', field: 'valueDate' }, dropCreditDebit: { op: 'remove', field: 'creditDebit' },
            dropKind: { op: 'remove', field: 'kind' }, dropCounterparty: { op: 'remove', field: 'counterpartyName' },
            dropDescription: { op: 'remove', field: 'description' }, dropStatus: { op: 'remove', field: 'status' },
            dropStatement: { op: 'remove', field: 'statement' } } }],
    data: [
        { binding: 'transactions', dataset: n('transaction', 'sample-transactions'), model: transaction, records: {
            o1: { account: 'everyday', accountName: 'Everyday checking', statement: 'evOct', reference: 'TX-87410',
                bookedOn: '2026-10-01', amount: 4200, currency: 'usd', creditDebit: 'credit', kind: 'deposit',
                counterpartyName: 'Acme Corporation', description: 'Salary, October', status: 'booked' },
            o2: { account: 'everyday', accountName: 'Everyday checking', statement: 'evOct', reference: 'TX-87422',
                bookedOn: '2026-10-03', amount: 1650, currency: 'usd', creditDebit: 'debit', kind: 'transfer',
                counterpartyName: 'Tower Estates', description: 'Rent', status: 'booked' },
            o3: { account: 'everyday', accountName: 'Everyday checking', statement: 'evOct', reference: 'TX-87560',
                bookedOn: '2026-10-25', amount: 2275.76, currency: 'usd', creditDebit: 'debit', kind: 'transfer',
                description: 'Travel card payment', status: 'booked' },
            t1: { account: 'everyday', accountName: 'Everyday checking', statement: 'evNov',
                reference: 'TX-88120', bookedOn: '2026-11-01',
                valueDate: '2026-11-01', amount: 4200, currency: 'usd', creditDebit: 'credit', kind: 'deposit',
                counterpartyName: 'Acme Corporation', description: 'Salary, November', status: 'booked' },
            t2: { account: 'everyday', accountName: 'Everyday checking', statement: 'evNov',
                reference: 'TX-88131', bookedOn: '2026-11-03',
                valueDate: '2026-11-03', amount: 1650, currency: 'usd', creditDebit: 'debit', kind: 'transfer',
                counterpartyName: 'Tower Estates', description: 'Rent', status: 'booked' },
            t3: { account: 'everyday', accountName: 'Everyday checking', statement: 'evNov',
                reference: 'TX-88177', bookedOn: '2026-11-12',
                amount: 86.4, currency: 'usd', creditDebit: 'debit', kind: 'cardPayment', counterpartyName: 'Green Grocer',
                description: 'Groceries', status: 'booked' },
            t4: { account: 'everyday', accountName: 'Everyday checking', statement: 'evNov',
                reference: 'TX-88190', bookedOn: '2026-11-30',
                amount: 6, currency: 'usd', creditDebit: 'debit', kind: 'fee', description: 'Monthly account fee',
                status: 'booked' },
            t5: { account: 'rainyDay', accountName: 'Rainy day savings', statement: 'rdNov',
                reference: 'TX-88191', bookedOn: '2026-11-30',
                amount: 31.25, currency: 'usd', creditDebit: 'credit', kind: 'interest', status: 'booked' },
            t6: { account: 'everyday', accountName: 'Everyday checking', reference: 'TX-88204', bookedOn: '2026-12-03',
                amount: 120, currency: 'usd', creditDebit: 'debit', kind: 'cardPayment', counterpartyName: 'City Power',
                description: 'Electricity', status: 'pending' }
        } },
        { binding: 'statements', dataset: n('transaction', 'sample-statements'), model: n('transaction', 'statement'),
            records: {
            evOct: { account: 'everyday', accountName: 'Everyday checking', periodStart: '2026-10-01', periodEnd: '2026-10-31',
                openingBalance: 1210.33, credits: 4200, debits: 3925.76, closingBalance: 1484.57, issuedOn: '2026-11-02' },
            evNov: { account: 'everyday', accountName: 'Everyday checking', periodStart: '2026-11-01', periodEnd: '2026-11-30',
                openingBalance: 1484.57, credits: 4200, debits: 1742.4, closingBalance: 3942.17, issuedOn: '2026-12-02' },
            rdNov: { account: 'rainyDay', accountName: 'Rainy day savings', periodStart: '2026-11-01', periodEnd: '2026-11-30',
                openingBalance: 12468.75, credits: 31.25, debits: 0, closingBalance: 12500, issuedOn: '2026-12-02' }
        } }
    ],
    logic: [{ name: n('transaction', 'logic'), needs: { transactions: { model: transaction },
        statements: { model: n('transaction', 'statement') } }, units: rules({
        entryFlow: statusFlow('transactions', transitions(['pending', 'booked', 'reversed'], { pending: ['reversed'] })),
        referenceUnique: unique('transactions', 'reference', 'transactions: the reference is recorded already'),
        ...datesOrdered('statements', 'periodStart', 'periodEnd'),
        ...keep('statements', 'closingBalance',
            'round(coalesce($.data.statements.{id}.openingBalance, 0) + coalesce($.data.statements.{id}.credits, 0) - coalesce($.data.statements.{id}.debits, 0), 2)',
            ['openingBalance', 'credits', 'debits']),
        ...sideInto('credits', 'credit'),
        ...sideInto('debits', 'debit')
    }) }],
    patterns: [
        { name: n('transaction', 'transaction-list'), summary: 'Every transaction with its date, counterparty, amount and status',
            purposes: ['list of transactions', 'search transactions', 'pending entries'],
            ...tableScreen({ phone: 2, id: 'transactions', title: 'Transactions', records: '$.data.transactions',
                add: false, cols: { description: 'Description', amount: usd('Amount', 'amount'), bookedOn: 'Booked',
                    creditDebit: coded('Credit or debit', 'creditDebit', CREDIT_DEBIT),
                    kind: coded('Kind', 'kind', TRANSACTION_KIND), counterpartyName: 'Counterparty',
                    status: coded('Status', 'status', ENTRY_STATUS) } }) },
        { name: n('transaction', 'statement-view'), summary: 'A statement: its period and balances beside the entries in it',
            purposes: ['account statement page', 'opening and closing balances', 'entries of a month'],
            tree: { component: 'panel', '<-_title': '$.data.statements.evNov.accountName', layout: grid(3), children: {
                balances: section('Statement', { terms: terms('$.data.statements.evNov', { periodStart: 'From',
                    periodEnd: 'To', openingBalance: cash('Opening balance'), credits: cash('Credits'),
                    debits: cash('Debits'), closingBalance: cash('Closing balance') }) }),
                entries: section('Entries', { table: miniTable('$.data.transactions', { bookedOn: 'Booked',
                    description: 'Description', creditDebit: ['Type', { options: options(CREDIT_DEBIT), hideBelow: 'sm' }],
                    amount: ['Amount', { align: 'end', format: 'currency', currency: 'USD' }] }, { where: { statement: 'evNov' } }) },
                { placement: { span: 2 } })
            } },
            params: { statement: path('$.data.statements.evNov', ['children.balances.children.terms.<-record'],
                'The statement shown'),
                entries: path('$.data.transactions', ['children.entries.children.table.<-items'], 'Its entries') },
            slots: {} },
        { name: n('transaction', 'statement-trend'), summary: 'Credits and debits per statement as bars, with the closing balances',
            purposes: ['money in and out per month', 'statement history chart', 'closing balance trend'],
            tree: { component: 'panel', _title: 'Statements', children: {
                chart: section('In and out', { chart: chart('bar', '$.data.statements', 'periodEnd',
                    { credits: 'Credits', debits: 'Debits' }, { format: 'currency', currency: 'USD' }) }),
                table: section('Statements', { table: miniTable('$.data.statements', { accountName: 'Account',
                    periodEnd: 'Period end', closingBalance: ['Closing', { align: 'end', format: 'currency', currency: 'USD' }] }) })
            } },
            params: { title: str('Statements', ['_title'], 'The heading'),
                statements: path('$.data.statements', ['children.chart.children.chart.<-records'], 'The statements') },
            slots: {} }
    ]
});

export const bundles = [account_, position_, transaction_];
