// The `industry.construction` vertical (statenet-library.md, "`industry`"): job sites and their daily logs, bid packages
// priced by CSI MasterFormat division, change orders with their cost and schedule impact and the approvals they pass,
// and site inspections with the punch list they leave.
import { vertical, F, values, b, u, PLACE, rules, grid, section, terms, options, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, keep, unique, stampOn, money, currency, stat, stats, cardGrid, coded, codedTerm, chart,
    board, calendar, stepper, map, miniTable, streamField, sumInto } from './shared.mjs';

const { n, bundle } = vertical('construction');
const site = n('site', 'job-site');
const bidPackage = n('bid', 'bid-package');
const changeOrder = n('change-order', 'change-order');
const inspection = n('inspection', 'site-inspection');
const DIVISION_SET = n('bid', 'csi-division');

// ---- site
const SITE_STATUS = { planned: 'Planned', active: 'Active', onHold: 'On hold', closed: 'Closed' };
const WEATHER = { clear: 'Clear', cloudy: 'Cloudy', rain: 'Rain', snow: 'Snow', wind: 'High wind' };
const site_ = bundle('site', {
    title: 'Job sites',
    sources: ['AIA G702/G703 project records (ideas)', 'OSHA daily log practice (ideas)'],
    references: [
        { name: n('site', 'site-status'), summary: 'Where a job site is in its life', values: values(SITE_STATUS) },
        { name: n('site', 'weather'), summary: 'Weather on a site for a day', values: values(WEATHER) }
    ],
    models: [
        { name: site, summary: 'A construction job site: its project, address, superintendent, dates and contract value',
            purposes: ['job sites', 'construction projects on a map', 'active sites', 'contract value of a job'],
            fields: { name: F.str('Name', { required: true }), number: F.str('Job number'),
                project: F.ref(b('project', 'project'), 'Project'), place: F.ref(PLACE, 'Place'),
                address: F.str('Address'), lat: F.num('Latitude'), lng: F.num('Longitude'),
                superintendent: F.str('Superintendent'), ownerName: F.str('Owner'),
                status: F.code(n('site', 'site-status'), 'Status', { default: 'planned' }),
                startDate: F.date('Starts'), endDate: F.date('Ends'), contractValue: money('Contract value'),
                currency: currency() } },
        { name: n('site', 'daily-log'), summary: 'A day on a site: weather, crew, hours, work done and delays',
            purposes: ['daily log', 'site diary', 'crew on site today', 'delays and weather'],
            fields: { site: F.ref(site, 'Site', { required: true }), siteName: F.str('Site'),
                date: F.date('Date', { required: true }), weather: F.code(n('site', 'weather'), 'Weather'),
                temperature: F.qty(u('quantity', 'temperature-unit'), 'Temperature'),
                crewCount: F.int('Crew', { default: 0 }), hoursWorked: F.num('Hours worked', { default: 0 }),
                workDone: F.str('Work done'), delays: F.str('Delays'), incidents: F.int('Safety incidents', { default: 0 }),
                author: F.str('Written by') } }
    ],
    data: [
        { binding: 'jobSites', dataset: n('site', 'sample-sites'), model: site, records: {
            harbor: { name: 'Harbor Lofts', number: 'J-2614', address: '41 Wharf Street, Portland, ME', lat: 43.656,
                lng: -70.251, superintendent: 'Rosa Diaz', ownerName: 'Harbor Lofts LLC', status: 'active',
                startDate: '2026-04-06', endDate: '2027-05-28', contractValue: 8400000, currency: 'usd' },
            maple: { name: 'Maple Street School', number: 'J-2609', address: '12 Maple Street, Burlington, VT',
                lat: 44.476, lng: -73.212, superintendent: 'Tom Berger', ownerName: 'Burlington School District',
                status: 'active', startDate: '2026-06-01', endDate: '2027-08-15', contractValue: 12600000,
                currency: 'usd' },
            ridge: { name: 'Ridge Clinic', number: 'J-2701', address: '300 Ridge Road, Concord, NH', lat: 43.208,
                lng: -71.538, superintendent: 'Ana Ruiz', ownerName: 'Ridge Health', status: 'planned',
                startDate: '2027-02-01', contractValue: 3900000, currency: 'usd' },
            depot: { name: 'Depot Warehouse', number: 'J-2507', address: '8 Rail Yard Way, Nashua, NH', lat: 42.765,
                lng: -71.468, superintendent: 'Rosa Diaz', ownerName: 'Northwind', status: 'closed',
                startDate: '2025-08-04', endDate: '2026-10-30', contractValue: 2750000, currency: 'usd' }
        } },
        { binding: 'dailyLogs', dataset: n('site', 'sample-daily-logs'), model: n('site', 'daily-log'), records: {
            dl1: { site: 'harbor', siteName: 'Harbor Lofts', date: '2026-12-01', weather: 'cloudy',
                temperature: { value: 3, unit: 'celsius' }, crewCount: 24, hoursWorked: 192,
                workDone: 'Framing level 4; MEP rough-in level 2.', author: 'Rosa Diaz' },
            dl2: { site: 'harbor', siteName: 'Harbor Lofts', date: '2026-12-02', weather: 'rain',
                temperature: { value: 5, unit: 'celsius' }, crewCount: 18, hoursWorked: 120,
                workDone: 'Interior drywall level 1.', delays: 'Crane down for wind and rain after 11:00.',
                author: 'Rosa Diaz' },
            dl3: { site: 'harbor', siteName: 'Harbor Lofts', date: '2026-12-03', weather: 'clear',
                temperature: { value: -2, unit: 'celsius' }, crewCount: 26, hoursWorked: 208,
                workDone: 'Framing level 4 complete; roof trusses delivered.', incidents: 1, author: 'Rosa Diaz' },
            dl4: { site: 'maple', siteName: 'Maple Street School', date: '2026-12-02', weather: 'snow',
                temperature: { value: -6, unit: 'celsius' }, crewCount: 12, hoursWorked: 72,
                workDone: 'Heated enclosure for slab pour.', delays: 'Pour moved to Dec 4.', author: 'Tom Berger' }
        } }
    ],
    logic: [{ name: n('site', 'logic'), needs: { jobSites: { model: site } }, units: rules({
        siteFlow: statusFlow('jobSites', transitions(['planned', 'active', 'closed'],
            { active: ['onHold'], onHold: ['active', 'closed'] })),
        numberUnique: unique('jobSites', 'number', 'jobSites: the job number is taken'),
        endOnClose: stampOn('jobSites', 'closed', 'endDate'),
        ...datesOrdered('jobSites', 'startDate', 'endDate')
    }) }],
    patterns: [
        { name: n('site', 'site-list'), summary: 'Every job site with its superintendent, status and contract value',
            purposes: ['list of job sites', 'active construction jobs', 'sites by superintendent'],
            ...tableScreen({ phone: 2, id: 'jobSites', title: 'Job sites', records: '$.data.jobSites', add: 'New site',
                cols: { name: 'Site', status: coded('Status', 'status', SITE_STATUS), number: 'Job', superintendent:
                    'Superintendent', contractValue: ['Contract', 'contractValue', { format: 'currency', align: 'end' }],
                    endDate: 'Ends' } }) },
        { name: n('site', 'site-map'), summary: 'Job sites as pins on a map beside a list of them',
            purposes: ['job sites on a map', 'where our crews are', 'sites near me'],
            tree: { component: 'panel', _title: 'Sites', layout: grid(3), children: {
                map: map('$.data.jobSites', 'Job sites', 43.6, -71.8, 7, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.jobSites',
                    row: { component: 'text', '<-_text': '$row.name', truncate: 1 } }
            } },
            params: { title: str('Sites', ['_title'], 'The heading'),
                sites: path('$.data.jobSites', ['children.map.<-markers', 'children.list.<-items'],
                    'The sites with lat and lng') },
            slots: {} },
        { name: n('site', 'site-detail'), summary: 'One job site: its details beside its daily logs',
            purposes: ['job site detail', 'daily logs of a site', 'site superintendent and dates'],
            tree: { component: 'panel', '<-_title': '$.data.jobSites.harbor.name', layout: grid(3), children: {
                about: section('Site', { terms: terms('$.data.jobSites.harbor', { number: 'Job', address: 'Address',
                    ownerName: 'Owner', superintendent: 'Superintendent', status: codedTerm('Status', SITE_STATUS),
                    startDate: 'Starts', endDate: 'Ends', contractValue: ['Contract', { format: 'currency' }] }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'logs', children: {
                    logs: miniTable('$.data.dailyLogs', { date: 'Date', weather: 'Weather',
                        crewCount: ['Crew', { align: 'end' }], workDone: ['Work done', { hideBelow: 'sm' }] },
                    { where: { site: 'harbor' }, placement: { _tab: 'Daily logs' } })
                } }
            } },
            params: { site: path('$.data.jobSites.harbor', ['children.about.children.terms.<-record'], 'The site shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: change orders, inspections' } } },
        { name: n('site', 'daily-log-form'), summary: 'Write the day’s log: weather, crew, hours, work done and delays',
            purposes: ['write a daily log', 'site diary entry', 'record delays today'],
            tree: { component: 'panel', _title: 'Daily log', layout: grid(3), children: {
                form: section('Today', { form: { component: 'form', layout: grid(2), children: {
                    date: { component: 'dateField', _label: 'Date', '<-value': '$.data.dailyLogs.dl3.date' },
                    weather: { component: 'selectField', _label: 'Weather', options: options(WEATHER),
                        '<-value': '$.data.dailyLogs.dl3.weather' },
                    crew: { component: 'numberField', _label: 'Crew', '<-value': '$.data.dailyLogs.dl3.crewCount' },
                    hours: { component: 'numberField', _label: 'Hours worked', '<-value': '$.data.dailyLogs.dl3.hoursWorked' },
                    work: { component: 'textareaField', placement: { span: 2 }, _label: 'Work done', rows: 3,
                        '<-value': '$.data.dailyLogs.dl3.workDone' },
                    delays: { component: 'textareaField', placement: { span: 2 }, _label: 'Delays', rows: 2,
                        '<-value': '$.data.dailyLogs.dl3.delays' }
                } } }, { placement: { span: 2 } }),
                recent: section('Recent days', { list: { component: 'list', divided: true, '<-items': '$.data.dailyLogs',
                    row: { component: 'text', '<-_text': '$row.date', truncate: 1 } } })
            } },
            params: { title: str('Daily log', ['_title'], 'The heading'),
                log: path('$.data.dailyLogs.dl3', ['children.form.children.form.children.date.<-value'], 'The log edited') },
            slots: {} }
    ]
});

// ---- bid
const DIVISION = { generalRequirements: '01 General requirements', concrete: '03 Concrete', masonry: '04 Masonry',
    metals: '05 Metals', wood: '06 Wood, plastics and composites', thermalMoisture: '07 Thermal and moisture protection',
    openings: '08 Openings', finishes: '09 Finishes', plumbing: '22 Plumbing', hvac: '23 HVAC', electrical: '26 Electrical',
    earthwork: '31 Earthwork' };
const BID_STATUS = { draft: 'Draft', invited: 'Invited', submitted: 'Submitted', awarded: 'Awarded', declined: 'Declined' };
const bid_ = bundle('bid', {
    title: 'Bids',
    sources: ['CSI MasterFormat 2020 divisions', 'AIA A701 instructions to bidders (ideas)'],
    references: [
        { name: DIVISION_SET, summary: 'CSI MasterFormat divisions work is priced and let by', values: values(DIVISION) },
        { name: n('bid', 'bid-status'), summary: 'Where a bid package is in bidding', values: values(BID_STATUS) }
    ],
    models: [
        { name: bidPackage, summary: 'A scope of work put out to bid: its site, bidder, due date and total',
            purposes: ['bid packages', 'subcontractor bids', 'bid due dates', 'award a trade package'],
            fields: { number: F.str('Number', { required: true }), name: F.str('Name', { required: true }),
                site: F.ref(site, 'Site'), siteName: F.str('Site'), bidder: F.str('Bidder'),
                division: F.code(DIVISION_SET, 'Division'), dueOn: F.date('Due'),
                status: F.code(n('bid', 'bid-status'), 'Status', { default: 'draft' }), total: money('Total', { default: 0 }),
                currency: currency(), awardedOn: F.date('Awarded') } },
        { name: n('bid', 'bid-line'), summary: 'A priced line of a bid: its division, quantity, unit and unit price',
            purposes: ['bid line items', 'cost by CSI division', 'unit prices of a bid'],
            fields: { package: F.ref(bidPackage, 'Bid package', { required: true }),
                division: F.code(DIVISION_SET, 'Division', { required: true }),
                description: F.str('Description', { required: true }), quantity: F.num('Quantity', { default: 1 }),
                unit: F.str('Unit'), unitPrice: money('Unit price', { default: 0 }), lineTotal: money('Total', { default: 0 }) } },
        { name: n('bid', 'bid-summary'), summary: 'A bid package joined with its site: the package, bidder, site, superintendent and total',
            purposes: ['bid packages with their site', 'bids by job and superintendent', 'bid summary'],
            composes: { package: { model: bidPackage, dataset: n('bid', 'sample-bid-packages') },
                site: { model: site, dataset: n('site', 'sample-sites'), join: 'package.site' } },
            fields: { number: { ...F.str('Number'), from: 'package.number' }, name: { ...F.str('Package'), from: 'package.name' },
                bidder: { ...F.str('Bidder'), from: 'package.bidder' }, siteName: { ...F.str('Site'), from: 'site.name' },
                superintendent: { ...F.str('Superintendent'), from: 'site.superintendent' },
                dueOn: { ...F.date('Due'), from: 'package.dueOn' }, status: { ...F.str('Status'), from: 'package.status' },
                total: { ...F.num('Total'), from: 'package.total' } } }
    ],
    data: [
        { binding: 'bidPackages', dataset: n('bid', 'sample-bid-packages'), model: bidPackage, records: {
            bp03: { number: 'BP-03', name: 'Concrete and foundations', site: 'maple', siteName: 'Maple Street School',
                bidder: 'Granite State Concrete', division: 'concrete', dueOn: '2026-11-14', status: 'awarded',
                total: 1184500, currency: 'usd', awardedOn: '2026-11-21' },
            bp09: { number: 'BP-09', name: 'Drywall and finishes', site: 'harbor', siteName: 'Harbor Lofts',
                bidder: 'Coastal Interiors', division: 'finishes', dueOn: '2026-12-12', status: 'submitted',
                total: 612000, currency: 'usd' },
            bp26: { number: 'BP-26', name: 'Electrical', site: 'harbor', siteName: 'Harbor Lofts', bidder: 'Bright Line Electric',
                division: 'electrical', dueOn: '2026-12-19', status: 'invited', total: 0, currency: 'usd' },
            bp23: { number: 'BP-23', name: 'HVAC', site: 'ridge', siteName: 'Ridge Clinic', division: 'hvac',
                dueOn: '2027-01-15', status: 'draft', total: 0, currency: 'usd' }
        } },
        { binding: 'bidLines', dataset: n('bid', 'sample-bid-lines'), model: n('bid', 'bid-line'), records: {
            bl1: { package: 'bp09', division: 'finishes', description: 'Gypsum board, 5/8 in, walls', quantity: 38000,
                unit: 'sq ft', unitPrice: 9.5, lineTotal: 361000 },
            bl2: { package: 'bp09', division: 'finishes', description: 'Acoustic ceiling tile', quantity: 12000,
                unit: 'sq ft', unitPrice: 7.25, lineTotal: 87000 },
            bl3: { package: 'bp09', division: 'finishes', description: 'Paint, two coats', quantity: 52000, unit: 'sq ft',
                unitPrice: 2.5, lineTotal: 130000 },
            bl4: { package: 'bp09', division: 'openings', description: 'Hollow metal door frames', quantity: 68,
                unit: 'each', unitPrice: 500, lineTotal: 34000 },
            bl5: { package: 'bp03', division: 'concrete', description: 'Cast-in-place foundations', quantity: 2150,
                unit: 'cu yd', unitPrice: 410, lineTotal: 881500 },
            bl6: { package: 'bp03', division: 'concrete', description: 'Slab on grade, 6 in', quantity: 101000,
                unit: 'sq ft', unitPrice: 3, lineTotal: 303000 }
        } }
    ],
    logic: [{ name: n('bid', 'logic'), needs: { bidPackages: { model: bidPackage }, bidLines: { model: n('bid', 'bid-line') } },
        units: rules({
            bidFlow: statusFlow('bidPackages', transitions(['draft', 'invited', 'submitted', 'awarded'],
                { invited: ['declined'], submitted: ['declined'] })),
            numberUnique: unique('bidPackages', 'number', 'bidPackages: the number is taken'),
            awardedOn: stampOn('bidPackages', 'awarded', 'awardedOn'),
            ...keep('bidLines', 'lineTotal', 'round($.data.bidLines.{id}.quantity * $.data.bidLines.{id}.unitPrice, 2)',
                ['quantity', 'unitPrice']),
            ...sumInto('bidPackages', 'total', 'bidLines', 'lineTotal', 'package')
        }) }],
    patterns: [
        { name: n('bid', 'bid-package-list'), summary: 'Every bid package with its bidder, due date, status and total',
            purposes: ['list of bid packages', 'bids due this month', 'awarded trade packages'],
            ...tableScreen({ phone: 2, id: 'bidPackages', title: 'Bid packages', records: '$.data.bidPackages',
                add: 'New package', cols: { name: 'Package', status: coded('Status', 'status', BID_STATUS), number: 'Number',
                    bidder: 'Bidder', dueOn: 'Due', total: ['Total', 'total', { format: 'currency', align: 'end' }] } }) },
        { name: n('bid', 'bid-sheet'), summary: 'One bid package: its terms beside its lines by division, priced in place',
            purposes: ['bid sheet', 'price a bid by division', 'bid leveling'],
            tree: { component: 'panel', '<-_title': '$.data.bidPackages.bp09.name', layout: grid(3), children: {
                about: section('Package', { terms: terms('$.data.bidPackages.bp09', { number: 'Number', siteName: 'Site',
                    bidder: 'Bidder', dueOn: 'Due', status: codedTerm('Status', BID_STATUS),
                    total: ['Total', { format: 'currency' }] }) }),
                lines: section('Lines', { table: miniTable('$.data.bidLines', { description: 'Description',
                    quantity: ['Qty', { align: 'end', edit: 'number' }], unit: ['Unit', { hideBelow: 'sm' }],
                    unitPrice: ['Unit price', { align: 'end', edit: 'number', format: 'currency' }],
                    lineTotal: ['Total', { align: 'end', format: 'currency', total: 'sum' }] },
                    { groupBy: 'division', where: { package: 'bp09' } }) },
                { placement: { span: 2 } })
            } },
            params: { package: path('$.data.bidPackages.bp09', ['children.about.children.terms.<-record'],
                'The bid package shown') },
            slots: {} },
        { name: n('bid', 'bid-board'), summary: 'Bid packages in a column per status, from draft to awarded',
            purposes: ['bid board', 'bids by status', 'what is out to bid'],
            tree: { component: 'panel', _title: 'Bidding', children: {
                board: board('$.data.bidPackages', 'status', { draft: 'Draft', invited: 'Invited', submitted: 'Submitted',
                    awarded: 'Awarded' }, { '<-_title': '$row.name', '<-_subtitle': '$row.bidder' }, { labelField: 'name' }) } },
            params: { title: str('Bidding', ['_title'], 'The heading'),
                packages: path('$.data.bidPackages', ['children.board.<-records'], 'The bid packages') },
            slots: {} },
        { name: n('bid', 'bid-breakdown'), summary: 'A bid’s lines as bars by amount, with the package totals',
            purposes: ['bid cost breakdown', 'biggest lines of a bid', 'cost by division chart'],
            tree: { component: 'panel', _title: 'Bid breakdown', children: {
                totals: stats({ total: stat('Bid total', 612000, { format: 'currency', currency: 'USD' }),
                    lines: stat('Lines', 4), packages: stat('Packages out', 2) }),
                chart: chart('bar', '$.data.bidLines', 'description', { lineTotal: 'Total' },
                    { _title: 'Amount by line', legend: 'none', format: 'currency', currency: 'USD' })
            } },
            params: { title: str('Bid breakdown', ['_title'], 'The heading'),
                lines: path('$.data.bidLines', ['children.chart.<-records'], 'The bid lines') },
            slots: {} }
    ]
});

// ---- changeOrder
const CO_STATUS = { draft: 'Draft', submitted: 'Submitted', review: 'In review', approved: 'Approved',
    rejected: 'Rejected', executed: 'Executed' };
const CO_REASON = { ownerRequest: 'Owner request', designError: 'Design error or omission',
    unforeseen: 'Unforeseen condition', codeChange: 'Code change', valueEngineering: 'Value engineering' };
const DECISION = { pending: 'Pending', approve: 'Approve', reject: 'Reject' };
const changeOrder_ = bundle('changeOrder', {
    title: 'Change orders',
    sources: ['AIA G701 change order (ideas)', 'ConsensusDocs 202 (ideas)'],
    references: [
        { name: n('change-order', 'change-order-status'), summary: 'Where a change order is in its approval',
            values: values(CO_STATUS) },
        { name: n('change-order', 'change-reason'), summary: 'Why the work changed', values: values(CO_REASON) },
        { name: n('change-order', 'approval-decision'), summary: 'What an approver decided', values: values(DECISION) }
    ],
    models: [
        { name: changeOrder, summary: 'A change to the contract: why, what it costs and how many days it adds',
            purposes: ['change orders', 'cost and schedule impact', 'approve a change order', 'contract changes'],
            fields: { number: F.str('Number', { required: true }), site: F.ref(site, 'Site'), siteName: F.str('Site'),
                title: F.str('Title', { required: true }), reason: F.code(n('change-order', 'change-reason'), 'Reason'),
                description: F.str('Description'), costImpact: F.num('Cost impact', { default: 0 }), currency: currency(),
                scheduleDays: F.int('Schedule impact (days)', { default: 0 }), requestedBy: F.str('Requested by'),
                status: F.code(n('change-order', 'change-order-status'), 'Status', { default: 'draft' }),
                submittedOn: F.date('Submitted'), approvedOn: F.date('Approved') } },
        { name: n('change-order', 'approval'), summary: 'One approver’s decision on a change order, in turn',
            purposes: ['change order approvals', 'who has to sign a change', 'approval flow'],
            fields: { changeOrder: F.ref(changeOrder, 'Change order', { required: true }), step: F.int('Step', { default: 1 }),
                approver: F.str('Approver', { required: true }), role: F.str('Role'),
                decision: F.code(n('change-order', 'approval-decision'), 'Decision', { default: 'pending' }),
                decidedOn: F.date('Decided'), comment: F.str('Comment') } }
    ],
    data: [
        { binding: 'changeOrders', dataset: n('change-order', 'sample-change-orders'), model: changeOrder, records: {
            co14: { number: 'CO-014', site: 'harbor', siteName: 'Harbor Lofts', title: 'Add balcony drains',
                reason: 'designError', costImpact: 18400, currency: 'usd', scheduleDays: 3, requestedBy: 'Architect',
                status: 'approved', submittedOn: '2026-11-10', approvedOn: '2026-11-19' },
            co15: { number: 'CO-015', site: 'harbor', siteName: 'Harbor Lofts', title: 'Ledge at elevator pit',
                reason: 'unforeseen', description: 'Rock found 2 ft above the boring logs; blasting needed.',
                costImpact: 46200, currency: 'usd', scheduleDays: 8, requestedBy: 'Rosa Diaz', status: 'review',
                submittedOn: '2026-11-28' },
            co16: { number: 'CO-016', site: 'harbor', siteName: 'Harbor Lofts', title: 'Swap to LED fixtures',
                reason: 'valueEngineering', costImpact: -12800, currency: 'usd', scheduleDays: 0, requestedBy: 'Owner',
                status: 'submitted', submittedOn: '2026-12-02' },
            co07: { number: 'CO-007', site: 'maple', siteName: 'Maple Street School', title: 'Extra classroom outlets',
                reason: 'ownerRequest', costImpact: 9600, currency: 'usd', scheduleDays: 1, requestedBy: 'School district',
                status: 'draft' }
        } },
        { binding: 'changeApprovals', dataset: n('change-order', 'sample-approvals'), model: n('change-order', 'approval'),
            records: {
            ap1: { changeOrder: 'co15', step: 1, approver: 'Rosa Diaz', role: 'Superintendent', decision: 'approve',
                decidedOn: '2026-11-28' },
            ap2: { changeOrder: 'co15', step: 2, approver: 'Mia Larsen', role: 'Architect', decision: 'approve',
                decidedOn: '2026-12-01', comment: 'Matches the geotechnical report.' },
            ap3: { changeOrder: 'co15', step: 3, approver: 'Harbor Lofts LLC', role: 'Owner', decision: 'pending' }
        } }
    ],
    logic: [{ name: n('change-order', 'logic'), needs: { changeOrders: { model: changeOrder } }, units: rules({
        changeFlow: statusFlow('changeOrders', transitions(['draft', 'submitted', 'review', 'approved', 'executed'],
            { review: ['rejected'], rejected: ['draft'] })),
        numberUnique: unique('changeOrders', 'number', 'changeOrders: the number is taken'),
        submittedOn: stampOn('changeOrders', 'submitted', 'submittedOn'),
        approvedOn: stampOn('changeOrders', 'approved', 'approvedOn'),
        ...datesOrdered('changeOrders', 'submittedOn', 'approvedOn')
    }) }],
    components: [{ name: n('change-order', 'change-order-card'),
        summary: 'A change order on a card: number, title, cost and days it adds', category: 'content',
        purposes: ['change order card', 'cost and schedule impact at a glance', 'change order summary'],
        tree: { component: 'card', _title: 'CO-015', _subtitle: 'Ledge at elevator pit', children: {
            impact: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'md' }, children: {
                cost: stat('Cost impact', 46200, { format: 'currency', currency: 'USD' }),
                days: stat('Days added', 8) } } } },
        exposes: [{ path: '_title', description: 'The change order number' }, { path: '_subtitle', description: 'The title' },
            { path: 'children.impact.children.cost.value', description: 'The cost impact' },
            { path: 'children.impact.children.days.value', description: 'The days added' }] }],
    patterns: [
        { name: n('change-order', 'change-order-list'), summary: 'Every change order with its cost, days and status',
            purposes: ['change order log', 'pending change orders', 'cost of changes on a job'],
            ...tableScreen({ phone: 2, id: 'changeOrders', title: 'Change orders', records: '$.data.changeOrders',
                add: 'New change order', cols: { number: 'Number', status: coded('Status', 'status', CO_STATUS),
                    title: 'Title', costImpact: ['Cost', 'costImpact', { format: 'currency', align: 'end', total: 'sum' }],
                    scheduleDays: ['Days', 'scheduleDays', { align: 'end' }], siteName: 'Site' } }) },
        { name: n('change-order', 'change-order-approval'), summary: 'One change order: its impact beside its approval steps',
            purposes: ['approve a change order', 'change order approval flow', 'who still has to sign'],
            tree: { component: 'panel', '<-_title': '$.data.changeOrders.co15.title', layout: grid(3), children: {
                flow: section('Approval', {
                    steps: stepper({ superintendent: 'Superintendent', architect: 'Architect', owner: 'Owner',
                        executed: 'Executed' }, 'owner', ['superintendent', 'architect']),
                    actions: { component: 'toolbar', align: 'end', children: {
                        reject: { component: 'button', variant: 'ghost', icon: 'x', _title: 'Reject' },
                        approve: { component: 'button', icon: 'check', _title: 'Approve' } } } }),
                impact: section('Impact', {
                    terms: terms('$.data.changeOrders.co15', { number: 'Number', reason: codedTerm('Reason', CO_REASON),
                        costImpact: ['Cost impact', { format: 'currency' }], scheduleDays: 'Days added',
                        status: codedTerm('Status', CO_STATUS), submittedOn: 'Submitted', description: 'Description' }),
                    approvals: miniTable('$.data.changeApprovals', { approver: 'Approver', role: ['Role', { hideBelow: 'sm' }],
                        decision: 'Decision', decidedOn: 'Decided' }, { where: { changeOrder: 'co15' } }) },
                { placement: { span: 2 } })
            } },
            params: { changeOrder: path('$.data.changeOrders.co15', ['children.impact.children.terms.<-record'],
                'The change order shown') },
            slots: {} },
        { name: n('change-order', 'change-order-board'), summary: 'Change orders in a column per status',
            purposes: ['change order board', 'changes waiting for approval', 'change orders by status'],
            tree: { component: 'panel', _title: 'Changes', children: {
                board: board('$.data.changeOrders', 'status', { draft: 'Draft', submitted: 'Submitted', review: 'In review',
                    approved: 'Approved' }, { '<-_title': '$row.number', '<-_subtitle': '$row.title' }, { labelField: 'number' }) } },
            params: { title: str('Changes', ['_title'], 'The heading'),
                changeOrders: path('$.data.changeOrders', ['children.board.<-records'], 'The change orders') },
            slots: {} },
        { name: n('change-order', 'change-impact'), summary: 'The cost of each change order as bars, with the totals',
            purposes: ['change order cost chart', 'contract growth from changes', 'days added by changes'],
            tree: { component: 'panel', _title: 'Change impact', children: {
                totals: stats({ cost: stat('Net cost', 61400, { format: 'currency', currency: 'USD' }),
                    days: stat('Days added', 12), open: stat('Awaiting approval', 2) }),
                chart: chart('bar', '$.data.changeOrders', 'number', { costImpact: 'Cost impact' },
                    { _title: 'Cost by change order', legend: 'none', format: 'currency', currency: 'USD' })
            } },
            params: { title: str('Change impact', ['_title'], 'The heading'),
                changeOrders: path('$.data.changeOrders', ['children.chart.<-records'], 'The change orders') },
            slots: {} }
    ]
});

// ---- inspection
const INSPECTION_KIND = { footing: 'Footing', framing: 'Framing', electrical: 'Electrical rough-in',
    plumbing: 'Plumbing rough-in', insulation: 'Insulation', fireStopping: 'Fire stopping', final: 'Final', safety: 'Safety' };
const INSPECTION_STATUS = { scheduled: 'Scheduled', passed: 'Passed', partial: 'Passed with items', failed: 'Failed' };
const PUNCH_STATUS = { open: 'Open', ready: 'Ready for review', verified: 'Verified' };
const inspection_ = bundle('inspection', {
    title: 'Inspections and punch lists',
    sources: ['International Building Code inspections (ideas)', 'AIA G704 substantial completion (ideas)'],
    references: [
        { name: n('inspection', 'inspection-kind'), summary: 'Kinds of site inspection', values: values(INSPECTION_KIND) },
        { name: n('inspection', 'inspection-status'), summary: 'Whether an inspection is due or how it went',
            values: values(INSPECTION_STATUS) },
        { name: n('inspection', 'punch-status'), summary: 'Where a punch list item is', values: values(PUNCH_STATUS) }
    ],
    models: [
        { name: inspection, summary: 'An inspection of a site by an inspector: its kind, date and outcome',
            purposes: ['site inspections', 'schedule an inspection', 'failed inspections', 'building inspector visits'],
            fields: { site: F.ref(site, 'Site', { required: true }), siteName: F.str('Site'),
                kind: F.code(n('inspection', 'inspection-kind'), 'Kind', { required: true }), area: F.str('Area'),
                scheduledOn: F.date('Scheduled', { required: true }), inspector: F.str('Inspector'),
                authority: F.str('Authority'),
                status: F.code(n('inspection', 'inspection-status'), 'Status', { default: 'scheduled' }),
                notes: F.str('Notes'), reinspectOn: F.date('Reinspect on') } },
        { name: n('inspection', 'punch-item'), summary: 'Work left to finish or fix, where, by which trade and by when',
            purposes: ['punch list', 'items to fix before handover', 'open punch items by trade'],
            fields: { site: F.ref(site, 'Site', { required: true }), inspection: F.ref(inspection, 'Inspection'),
                number: F.str('Number', { required: true }), description: F.str('Description', { required: true }),
                location: F.str('Location'), trade: F.code(DIVISION_SET, 'Trade'), assignee: F.str('Assignee'),
                dueOn: F.date('Due'), status: F.code(n('inspection', 'punch-status'), 'Status', { default: 'open' }),
                closedOn: F.date('Closed'), photo: streamField('Photo') } }
    ],
    lenses: [{ name: n('inspection', 'punch-item-to-task'),
        summary: 'A punch list item as a task: its number and description as the name, due as the planned end',
        from: n('inspection', 'punch-item'), to: b('work-effort', 'work-effort'),
        operations: { name: { op: 'compute', field: 'name', expression: "$.number + ' ' + $.description" },
            end: { op: 'rename', field: 'dueOn', to: 'plannedEnd' },
            assignee: { op: 'rename', field: 'assignee', to: 'assigneeName' },
            status: { op: 'compute', field: 'status',
                expression: "$.status === 'verified' ? 'done' : ($.status === 'ready' ? 'inProgress' : 'notStarted')" },
            dropSite: { op: 'remove', field: 'site' }, dropInspection: { op: 'remove', field: 'inspection' },
            dropNumber: { op: 'remove', field: 'number' }, dropDescription: { op: 'remove', field: 'description' },
            dropLocation: { op: 'remove', field: 'location' }, dropTrade: { op: 'remove', field: 'trade' },
            dropClosed: { op: 'remove', field: 'closedOn' }, dropPhoto: { op: 'remove', field: 'photo' },
            task: { op: 'add', field: 'subtype', default: 'task' } } }],
    data: [
        { binding: 'siteInspections', dataset: n('inspection', 'sample-inspections'), model: inspection, records: {
            si1: { site: 'harbor', siteName: 'Harbor Lofts', kind: 'framing', area: 'Level 3', scheduledOn: '2026-11-18',
                inspector: 'J. Moreau', authority: 'City of Portland', status: 'partial',
                notes: 'Two missing hold-downs at grid C.' },
            si2: { site: 'harbor', siteName: 'Harbor Lofts', kind: 'electrical', area: 'Level 2', scheduledOn: '2026-12-08',
                inspector: 'J. Moreau', authority: 'City of Portland', status: 'scheduled' },
            si3: { site: 'maple', siteName: 'Maple Street School', kind: 'footing', area: 'Gym', scheduledOn: '2026-11-24',
                inspector: 'P. Shah', authority: 'City of Burlington', status: 'failed',
                notes: 'Rebar cover short on the east wall.', reinspectOn: '2026-12-04' },
            si4: { site: 'harbor', siteName: 'Harbor Lofts', kind: 'safety', scheduledOn: '2026-12-01',
                inspector: 'Ana Ruiz', status: 'passed' },
            si5: { site: 'maple', siteName: 'Maple Street School', kind: 'footing', area: 'Gym', scheduledOn: '2026-12-04',
                inspector: 'P. Shah', authority: 'City of Burlington', status: 'scheduled' }
        } },
        { binding: 'punchItems', dataset: n('inspection', 'sample-punch-items'), model: n('inspection', 'punch-item'),
            records: {
            pi1: { site: 'harbor', inspection: 'si1', number: 'P-101', description: 'Install hold-down at C-4',
                location: 'Level 3, grid C-4', trade: 'wood', assignee: 'Coastal Framing', dueOn: '2026-12-05',
                status: 'ready' },
            pi2: { site: 'harbor', inspection: 'si1', number: 'P-102', description: 'Install hold-down at C-7',
                location: 'Level 3, grid C-7', trade: 'wood', assignee: 'Coastal Framing', dueOn: '2026-12-05',
                status: 'open' },
            pi3: { site: 'depot', number: 'P-088', description: 'Touch up paint at dock door 3', location: 'Dock',
                trade: 'finishes', assignee: 'Coastal Interiors', dueOn: '2026-10-28', status: 'verified',
                closedOn: '2026-10-29' },
            pi4: { site: 'depot', number: 'P-089', description: 'Replace cracked outlet cover', location: 'Office 2',
                trade: 'electrical', assignee: 'Bright Line Electric', dueOn: '2026-10-28', status: 'verified',
                closedOn: '2026-10-27' }
        } }
    ],
    logic: [{ name: n('inspection', 'logic'), needs: { siteInspections: { model: inspection },
        punchItems: { model: n('inspection', 'punch-item') } }, units: rules({
        inspectionFlow: statusFlow('siteInspections', transitions(['scheduled', 'passed'],
            { scheduled: ['partial', 'failed'], failed: ['scheduled'] })),
        punchFlow: statusFlow('punchItems', transitions(['open', 'ready', 'verified'], { ready: ['open'] })),
        closedOn: stampOn('punchItems', 'verified', 'closedOn'),
        reinspectAfter: { when: { path: '$.data.siteInspections.{id}.reinspectOn',
            if: '$trigger && $trigger < $.data.siteInspections.{id}.scheduledOn' },
            do: [{ command: 'reject', reason: 'siteInspections: a reinspection comes after the inspection' }] }
    }) }],
    patterns: [
        { name: n('inspection', 'inspection-calendar'), summary: 'Site inspections on a month calendar',
            purposes: ['inspection calendar', 'inspections this month', 'when the inspector comes'],
            tree: { component: 'panel', _title: 'Inspections', children: {
                calendar: calendar('$.data.siteInspections', 'scheduledOn', 'siteName', '2026-12-01') } },
            params: { title: str('Inspections', ['_title'], 'The heading'),
                inspections: path('$.data.siteInspections', ['children.calendar.<-records'], 'The inspections') },
            slots: {} },
        { name: n('inspection', 'inspection-list'), summary: 'Every inspection with its site, kind, date and outcome',
            purposes: ['list of inspections', 'failed inspections to redo', 'inspections by site'],
            ...tableScreen({ phone: 2, id: 'siteInspections', title: 'Inspections', records: '$.data.siteInspections',
                add: 'Schedule inspection', cols: { siteName: 'Site', status: coded('Status', 'status', INSPECTION_STATUS),
                    kind: coded('Kind', 'kind', INSPECTION_KIND), scheduledOn: 'Date', inspector: 'Inspector',
                    area: 'Area' } }) },
        { name: n('inspection', 'punch-list'), summary: 'Punch list items with their location, trade and due date, checked off in place',
            purposes: ['punch list', 'close out items', 'what is left before handover'],
            ...tableScreen({ phone: 2, id: 'punchItems', title: 'Punch list', records: '$.data.punchItems',
                add: 'Add item', cols: { description: 'Item', status: coded('Status', 'status', PUNCH_STATUS),
                    number: 'Number', location: 'Location', trade: coded('Trade', 'trade', DIVISION),
                    assignee: 'Assignee', dueOn: 'Due' }, extra: { groupBy: 'status' } }) },
        { name: n('inspection', 'inspection-detail'), summary: 'One inspection: its outcome beside the punch items it raised',
            purposes: ['inspection report', 'items from an inspection', 'reinspection date'],
            tree: { component: 'panel', '<-_title': '$.data.siteInspections.si1.siteName', layout: grid(3), children: {
                about: section('Inspection', { terms: terms('$.data.siteInspections.si1', {
                    kind: codedTerm('Kind', INSPECTION_KIND), area: 'Area', scheduledOn: 'Date', inspector: 'Inspector',
                    authority: 'Authority', status: codedTerm('Status', INSPECTION_STATUS), notes: 'Notes' }) }),
                items: section('Punch items', { cards: cardGrid('$.data.punchItems', { component: 'card',
                    '<-_title': '$row.number', '<-_subtitle': '$row.location', children: {
                        text: { component: 'text', '<-_text': '$row.description', truncate: 2 },
                        terms: terms('$row', { status: codedTerm('Status', PUNCH_STATUS), dueOn: 'Due' }) } },
                    { where: { inspection: 'si1' } }) },
                { placement: { span: 2 } })
            } },
            params: { inspection: path('$.data.siteInspections.si1', ['children.about.children.terms.<-record'],
                'The inspection shown') },
            slots: {} }
    ]
});

export const bundles = [site_, bid_, changeOrder_, inspection_];
