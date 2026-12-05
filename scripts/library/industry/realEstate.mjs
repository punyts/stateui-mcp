// The `industry.realEstate` vertical (statenet-library.md, "`industry`"): properties with their buildings and units,
// leases with their tenants and rent schedules, maintenance from a tenant's request to a vendor's visit, and units
// listed for rent or sale with their showings. Names follow OSCRE's ideas of property, space and lease.
import { vertical, b, F, values, PARTY, PLACE, rules, grid, section, terms, options, tableScreen, statusFlow,
    transitions, datesOrdered, str, path, money, currency, keep, stampOn, notAbove, stat, stats, cardGrid, coded,
    codedTerm, board, calendar, map, miniTable } from './shared.mjs';

const { n, bundle } = vertical('realEstate');
const property = n('property', 'property');
const building = n('property', 'building');
const unit = n('property', 'unit');
const lease = n('lease', 'lease');
const tenant = n('lease', 'tenant');
const rentCharge = n('lease', 'rent-charge');
const request = n('maintenance', 'maintenance-request');
const workOrder = n('maintenance', 'work-order');
const unitListing = n('listing', 'unit-listing');

// ---- property
const PROPERTY_TYPE = { residential: 'Residential', commercial: 'Commercial', industrial: 'Industrial',
    mixedUse: 'Mixed use', land: 'Land' };
const UNIT_STATUS = { notReady: 'Not ready', vacant: 'Vacant', occupied: 'Occupied', offMarket: 'Off market' };
const property_ = bundle('property', {
    title: 'Properties',
    sources: ['OSCRE Industry Data Model (ideas)', 'BOMA floor measurement standards (ideas)'],
    references: [
        { name: n('property', 'property-type'), summary: 'What a property is used for', values: values(PROPERTY_TYPE) },
        { name: n('property', 'unit-status'), summary: 'Whether a unit can be let, is let or is held back',
            values: values(UNIT_STATUS) }
    ],
    models: [
        { name: property, summary: 'A property an owner holds: its address, type, buildings and where it is',
            purposes: ['property portfolio', 'properties we own or manage', 'property addresses on a map',
                'real estate holdings'],
            fields: { name: F.str('Name', { required: true }), type: F.code(n('property', 'property-type'), 'Type',
                { required: true }), owner: F.ref(PARTY, 'Owner'), ownerName: F.str('Owner name'),
                place: F.ref(PLACE, 'Place'), address: F.str('Address'), city: F.str('City'),
                lat: F.num('Latitude'), lng: F.num('Longitude'), acquiredOn: F.date('Acquired'),
                value: money('Value'), currency: currency() } },
        { name: building, summary: 'A building of a property with its floors, year built and number of units',
            purposes: ['buildings of a property', 'how many units a building has', 'year a building was built'],
            fields: { property: F.ref(property, 'Property', { required: true }), name: F.str('Name', { required: true }),
                floors: F.int('Floors', { validators: { range: { min: 1 } } }), yearBuilt: F.int('Year built'),
                unitCount: F.int('Units', { default: 0 }), occupied: F.int('Occupied', { default: 0 }),
                vacant: F.int('Vacant', { default: 0, description: 'Units less occupied, kept by the logic' }) } },
        { name: unit, summary: 'A unit of a building that can be let or sold: its size, rooms, rent and status',
            purposes: ['apartments and suites', 'vacant units', 'unit size and rent', 'rentable space'],
            fields: { building: F.ref(building, 'Building', { required: true }), number: F.str('Unit', { required: true }),
                floor: F.int('Floor'), area: F.num('Area (sq ft)', { validators: { range: { min: 0 } } }),
                bedrooms: F.int('Bedrooms', { default: 0 }), bathrooms: F.num('Bathrooms', { default: 1 }),
                marketRent: money('Market rent'), status: F.code(n('property', 'unit-status'), 'Status',
                    { default: 'notReady' }) } }
    ],
    data: [
        { binding: 'properties', dataset: n('property', 'sample-properties'), model: property, records: {
            harbor: { name: 'Harbor View', type: 'residential', ownerName: 'Lakeside Holdings', address: '120 Pier St',
                city: 'Portland', lat: 45.5231, lng: -122.6765, acquiredOn: '2019-04-12', value: 18400000, currency: 'usd' },
            elmCourt: { name: 'Elm Court', type: 'residential', ownerName: 'Lakeside Holdings', address: '44 Elm Ave',
                city: 'Portland', lat: 45.5122, lng: -122.6587, acquiredOn: '2021-08-30', value: 6200000, currency: 'usd' },
            marketHall: { name: 'Market Hall', type: 'mixedUse', ownerName: 'Lakeside Holdings', address: '9 Market Sq',
                city: 'Seattle', lat: 47.6097, lng: -122.3422, acquiredOn: '2023-02-01', value: 27500000, currency: 'usd' }
        } },
        { binding: 'buildings', dataset: n('property', 'sample-buildings'), model: building, records: {
            harborA: { property: 'harbor', name: 'Tower A', floors: 12, yearBuilt: 2008,
                unitCount: 96, occupied: 91, vacant: 5 },
            harborB: { property: 'harbor', name: 'Tower B', floors: 8, yearBuilt: 2012,
                unitCount: 64, occupied: 58, vacant: 6 },
            elmMain: { property: 'elmCourt', name: 'Main building', floors: 4, yearBuilt: 1962,
                unitCount: 24, occupied: 22, vacant: 2 },
            hall: { property: 'marketHall', name: 'The Hall', floors: 5, yearBuilt: 1924,
                unitCount: 18, occupied: 15, vacant: 3 }
        } },
        { binding: 'units', dataset: n('property', 'sample-units'), model: unit, records: {
            a1204: { building: 'harborA', number: '1204', floor: 12, area: 980, bedrooms: 2, bathrooms: 2,
                marketRent: 2650, status: 'occupied' },
            a0310: { building: 'harborA', number: '310', floor: 3, area: 640, bedrooms: 1, bathrooms: 1,
                marketRent: 1780, status: 'vacant' },
            b0502: { building: 'harborB', number: '502', floor: 5, area: 1150, bedrooms: 3, bathrooms: 2,
                marketRent: 3100, status: 'occupied' },
            elm2b: { building: 'elmMain', number: '2B', floor: 2, area: 720, bedrooms: 2, bathrooms: 1,
                marketRent: 1650, status: 'notReady' },
            hall101: { building: 'hall', number: '101', floor: 1, area: 2400, bedrooms: 0, bathrooms: 1,
                marketRent: 7200, status: 'vacant' }
        } }
    ],
    logic: [{ name: n('property', 'logic'), needs: { units: { model: unit }, buildings: { model: building } },
        units: rules({
            unitFlow: statusFlow('units', transitions(['notReady', 'vacant', 'occupied', 'vacant'],
                { vacant: ['offMarket', 'notReady'], occupied: ['notReady'], offMarket: ['vacant', 'notReady'] })),
            occupiedWithinUnits: notAbove('buildings', 'occupied', 'unitCount',
                'buildings: more units occupied than the building has'),
            ...keep('buildings', 'vacant',
                'coalesce($.data.buildings.{id}.unitCount, 0) - coalesce($.data.buildings.{id}.occupied, 0)',
                ['unitCount', 'occupied'])
        }) }],
    patterns: [
        { name: n('property', 'property-list'), summary: 'Every property with its type, city, owner and value',
            purposes: ['list of properties', 'portfolio table', 'properties by city'],
            ...tableScreen({ phone: 2, id: 'properties', title: 'Properties', records: '$.data.properties',
                add: 'New property', cols: { name: 'Property', type: coded('Type', 'type', PROPERTY_TYPE), city: 'City',
                    ownerName: 'Owner', value: ['Value', 'value', { format: 'currency', align: 'end' }] } }) },
        { name: n('property', 'property-detail'), summary: 'One property: its address and value beside its buildings and units',
            purposes: ['property detail', 'buildings and units of a property', 'property fact sheet'],
            tree: { component: 'panel', '<-_title': '$.data.properties.harbor.name', layout: grid(3), children: {
                about: section('About', { terms: terms('$.data.properties.harbor', { type: codedTerm('Type', PROPERTY_TYPE),
                    address: 'Address', city: 'City', ownerName: 'Owner', acquiredOn: 'Acquired',
                    value: ['Value', { format: 'currency' }] }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'buildings', children: {
                    buildings: miniTable('$.data.buildings', { name: 'Building', floors: ['Floors', { align: 'end' }],
                        unitCount: ['Units', { align: 'end' }], occupied: ['Occupied', { align: 'end' }] },
                    { where: { property: 'harbor' }, placement: { _tab: 'Buildings' } }),
                    units: miniTable('$.data.units', { number: 'Unit', bedrooms: ['Beds', { align: 'end' }],
                        area: ['Sq ft', { align: 'end', hideBelow: 'sm' }], status: 'Status' },
                    { where: { building: 'harborA' }, placement: { _tab: 'Units' } })
                } }
            } },
            params: { property: path('$.data.properties.harbor', ['children.about.children.terms.<-record'],
                'The property shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: leases, documents' } } },
        { name: n('property', 'unit-board'), summary: 'Units in a column per status, from not ready to occupied',
            purposes: ['units by status', 'vacancy board', 'which units are ready to let'],
            tree: { component: 'panel', _title: 'Units', children: {
                totals: stats({ vacant: stat('Vacant', 2), occupied: stat('Occupied', 2), notReady: stat('Not ready', 1) }),
                board: board('$.data.units', 'status', UNIT_STATUS, { '<-_title': '$row.number',
                    '<-_subtitle': '$row.building' }, { labelField: 'number' }) } },
            params: { title: str('Units', ['_title'], 'The heading'),
                units: path('$.data.units', ['children.board.<-records'], 'The units') },
            slots: {} },
        { name: n('property', 'property-map'), summary: 'Properties as pins on a map beside a list of them',
            purposes: ['properties on a map', 'where our buildings are', 'portfolio map'],
            tree: { component: 'panel', _title: 'Portfolio', layout: grid(3), children: {
                map: map('$.data.properties', 'Properties', 46.5, -122.5, 6, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.properties',
                    row: { component: 'text', '<-_text': '$row.name', truncate: 1 } }
            } },
            params: { title: str('Portfolio', ['_title'], 'The heading'),
                properties: path('$.data.properties', ['children.map.<-markers', 'children.list.<-items'],
                    'The properties with lat and lng') },
            slots: {} }
    ]
});

// ---- lease
const LEASE_STATUS = { draft: 'Draft', active: 'Active', expiring: 'Expiring', ended: 'Ended', terminated: 'Terminated' };
const CHARGE_KIND = { rent: 'Rent', parking: 'Parking', storage: 'Storage', utilities: 'Utilities', lateFee: 'Late fee' };
const CHARGE_STATUS = { scheduled: 'Scheduled', due: 'Due', paid: 'Paid', late: 'Late', waived: 'Waived' };
const lease_ = bundle('lease', {
    title: 'Leases',
    sources: ['OSCRE lease abstract (ideas)', 'IFRS 16 leases (ideas)'],
    references: [
        { name: n('lease', 'lease-status'), summary: 'Where a lease is in its life', values: values(LEASE_STATUS) },
        { name: n('lease', 'charge-kind'), summary: 'What a scheduled charge of a lease is for', values: values(CHARGE_KIND) },
        { name: n('lease', 'charge-status'), summary: 'Whether a scheduled charge is due, paid or late',
            values: values(CHARGE_STATUS) }
    ],
    models: [
        { name: tenant, summary: 'A person or business that rents a unit, with contact details',
            purposes: ['tenants of a building', 'tenant contact details', 'who rents a unit'],
            fields: { party: F.ref(PARTY, 'Party'), name: F.str('Name', { required: true }),
                email: F.str('Email', { sensitive: true, description: 'Personal data: kept on the authority' }),
                phone: F.str('Phone', { sensitive: true, description: 'Personal data: kept on the authority' }),
                since: F.date('Tenant since') } },
        { name: lease, summary: 'A lease of a unit to a tenant: its term, rent, deposit and status',
            purposes: ['leases of a property', 'when a lease ends', 'rent and deposit of a tenant', 'lease renewals'],
            fields: { unit: F.ref(unit, 'Unit', { required: true }), tenant: F.ref(tenant, 'Tenant', { required: true }),
                tenantName: F.str('Tenant name'), unitName: F.str('Unit name'),
                fromDate: F.date('Starts', { required: true }), thruDate: F.date('Ends'),
                rent: money('Monthly rent', { required: true }), deposit: money('Deposit', { default: 0 }),
                currency: currency(), status: F.code(n('lease', 'lease-status'), 'Status', { default: 'draft' }) } },
        { name: rentCharge, summary: 'A line of a lease’s rent schedule: what is charged, for which period, when due',
            purposes: ['rent schedule', 'rent due this month', 'late rent', 'charges of a lease'],
            fields: { lease: F.ref(lease, 'Lease', { required: true }), period: F.str('Period', { required: true }),
                kind: F.code(n('lease', 'charge-kind'), 'Kind', { default: 'rent' }), dueOn: F.date('Due', { required: true }),
                amount: money('Amount', { required: true }),
                status: F.code(n('lease', 'charge-status'), 'Status', { default: 'scheduled' }), paidOn: F.date('Paid on') } },
        { name: n('lease', 'lease-summary'), summary: 'A lease joined with its tenant, unit and building: who rents what, until when, for how much',
            purposes: ['rent roll with tenants and units', 'lease with tenant and unit', 'who rents which unit'],
            composes: { lease: { model: lease, dataset: n('lease', 'sample-leases') },
                tenant: { model: tenant, dataset: n('lease', 'sample-tenants'), join: 'lease.tenant' },
                unit: { model: unit, dataset: n('property', 'sample-units'), join: 'lease.unit' },
                building: { model: building, dataset: n('property', 'sample-buildings'), join: 'unit.building' } },
            fields: { tenantName: { ...F.str('Tenant'), from: 'tenant.name' }, buildingName: { ...F.str('Building'), from: 'building.name' },
                unitNumber: { ...F.str('Unit'), from: 'unit.number' }, bedrooms: { ...F.int('Bedrooms'), from: 'unit.bedrooms' },
                fromDate: { ...F.date('Starts'), from: 'lease.fromDate' }, thruDate: { ...F.date('Ends'), from: 'lease.thruDate' },
                rent: { ...F.num('Monthly rent'), from: 'lease.rent' }, status: { ...F.str('Status'), from: 'lease.status' } } }
    ],
    lenses: [{ name: n('lease', 'rent-charge-to-invoice-item'),
        summary: 'A scheduled rent charge as an invoice line: its period described, its amount billed once',
        from: rentCharge, to: b('invoice', 'invoice-item'),
        operations: { describe: { op: 'compute', field: 'description', expression: "$.kind + ' for ' + $.period" },
            unitPrice: { op: 'compute', field: 'unitPrice', expression: '$.amount' },
            source: { op: 'add', field: 'source', default: 'rentCharge' },
            quantity: { op: 'add', field: 'quantity', default: 1 },
            dropLease: { op: 'remove', field: 'lease' }, dropPeriod: { op: 'remove', field: 'period' },
            dropKind: { op: 'remove', field: 'kind' }, dropDue: { op: 'remove', field: 'dueOn' },
            dropStatus: { op: 'remove', field: 'status' }, dropPaid: { op: 'remove', field: 'paidOn' } } }],
    data: [
        { binding: 'tenants', dataset: n('lease', 'sample-tenants'), model: tenant, records: {
            mara: { name: 'Mara Lindqvist', since: '2024-06-01' },
            okafor: { name: 'James Okafor', since: '2025-12-01' },
            ferments: { name: 'Northside Ferments LLC', since: '2026-12-01' }
        } },
        { binding: 'leases', dataset: n('lease', 'sample-leases'), model: lease, records: {
            l1204: { unit: 'a1204', tenant: 'mara', tenantName: 'Mara Lindqvist', unitName: 'Tower A 1204',
                fromDate: '2025-06-01', thruDate: '2026-12-31', rent: 2600, deposit: 2600, currency: 'usd', status: 'expiring' },
            l0502: { unit: 'b0502', tenant: 'okafor', tenantName: 'James Okafor', unitName: 'Tower B 502',
                fromDate: '2025-12-01', thruDate: '2026-11-30', rent: 3050, deposit: 3050, currency: 'usd', status: 'active' },
            lHall: { unit: 'hall101', tenant: 'ferments', tenantName: 'Northside Ferments LLC', unitName: 'The Hall 101',
                fromDate: '2027-01-01', thruDate: '2031-12-31', rent: 7000, deposit: 21000, currency: 'usd', status: 'draft' }
        } },
        { binding: 'rentCharges', dataset: n('lease', 'sample-rent-charges'), model: rentCharge, records: {
            rc1: { lease: 'l1204', period: 'November 2026', kind: 'rent', dueOn: '2026-11-01', amount: 2600,
                status: 'paid', paidOn: '2026-10-30' },
            rc2: { lease: 'l1204', period: 'December 2026', kind: 'rent', dueOn: '2026-12-01', amount: 2600, status: 'due' },
            rc3: { lease: 'l1204', period: 'December 2026', kind: 'parking', dueOn: '2026-12-01', amount: 150, status: 'due' },
            rc4: { lease: 'l0502', period: 'November 2026', kind: 'rent', dueOn: '2026-11-01', amount: 3050, status: 'late' },
            rc5: { lease: 'l0502', period: 'November 2026', kind: 'lateFee', dueOn: '2026-11-06', amount: 75,
                status: 'scheduled' }
        } }
    ],
    logic: [{ name: n('lease', 'logic'), needs: { leases: { model: lease }, rentCharges: { model: rentCharge } },
        units: rules({
            leaseFlow: statusFlow('leases', transitions(['draft', 'active', 'expiring', 'ended'],
                { active: ['terminated', 'ended'], expiring: ['active', 'terminated'] })),
            chargeFlow: statusFlow('rentCharges', transitions(['scheduled', 'due', 'paid'],
                { due: ['late', 'waived'], late: ['paid', 'waived'], scheduled: ['waived'] })),
            ...datesOrdered('leases'),
            paidOn: stampOn('rentCharges', 'paid', 'paidOn')
        }) }],
    components: [{ name: n('lease', 'lease-card'), summary: 'A lease on a card: tenant, unit, term and monthly rent',
        category: 'content', purposes: ['lease card', 'tenant and unit at a glance', 'lease abstract card'],
        tree: { component: 'card', _title: 'Mara Lindqvist', _subtitle: 'Tower A, unit 1204', children: {
            term: { component: 'text', muted: true, _text: '1 June 2025 to 31 December 2026' },
            rent: stat('Monthly rent', 2600, { format: 'currency', currency: 'USD' }) } },
        exposes: [{ path: '_title', description: 'The tenant' }, { path: '_subtitle', description: 'The building and unit' },
            { path: 'children.term._text', description: 'The term of the lease' },
            { path: 'children.rent.value', description: 'The monthly rent' }] }],
    patterns: [
        { name: n('lease', 'lease-list'), summary: 'Every lease with its tenant, unit, end date, rent and status',
            purposes: ['list of leases', 'rent roll', 'leases ending soon'],
            ...tableScreen({ phone: 2, id: 'leases', title: 'Leases', records: '$.data.leases', add: 'New lease',
                cols: { tenantName: 'Tenant', status: coded('Status', 'status', LEASE_STATUS), unitName: 'Unit',
                    thruDate: 'Ends', rent: ['Rent', 'rent', { format: 'currency', align: 'end' }] } }) },
        { name: n('lease', 'lease-detail'), summary: 'One lease: its term and rent beside its rent schedule',
            purposes: ['lease detail', 'rent schedule of a lease', 'lease abstract'],
            tree: { component: 'panel', '<-_title': '$.data.leases.l1204.unitName', layout: grid(3), children: {
                terms: section('Terms', { terms: terms('$.data.leases.l1204', { tenantName: 'Tenant',
                    status: codedTerm('Status', LEASE_STATUS), fromDate: 'Starts', thruDate: 'Ends',
                    rent: ['Monthly rent', { format: 'currency' }], deposit: ['Deposit', { format: 'currency' }] }) }),
                schedule: section('Rent schedule', { table: miniTable('$.data.rentCharges', { period: 'Period',
                    kind: 'Kind', dueOn: ['Due', { hideBelow: 'sm' }], amount: ['Amount', { align: 'end', format: 'currency' }],
                    status: 'Status' }, { where: { lease: 'l1204' } }) }, { placement: { span: 2 } })
            } },
            params: { lease: path('$.data.leases.l1204', ['children.terms.children.terms.<-record'], 'The lease shown') },
            slots: {} },
        { name: n('lease', 'rent-calendar'), summary: 'Rent charges on a month calendar by the day they are due',
            purposes: ['rent due dates', 'calendar of charges', 'what is due this month'],
            tree: { component: 'panel', _title: 'Rent due', children: {
                calendar: calendar('$.data.rentCharges', 'dueOn', 'period', '2026-12-01') } },
            params: { title: str('Rent due', ['_title'], 'The heading'),
                charges: path('$.data.rentCharges', ['children.calendar.<-records'], 'The rent charges') },
            slots: {} },
        { name: n('lease', 'tenant-list'), summary: 'Every tenant with how long they have rented',
            purposes: ['tenant directory', 'list of tenants', 'tenants since'],
            ...tableScreen({ phone: 2, id: 'tenants', title: 'Tenants', records: '$.data.tenants', add: 'New tenant',
                cols: { name: 'Tenant', since: 'Since' } }) }
    ]
});

// ---- maintenance
const PRIORITY = { low: 'Low', normal: 'Normal', high: 'High', emergency: 'Emergency' };
const TRADE = { plumbing: 'Plumbing', electrical: 'Electrical', hvac: 'Heating and cooling', appliance: 'Appliance',
    general: 'General' };
const REQUEST_STATUS = { submitted: 'Submitted', triaged: 'Triaged', scheduled: 'Scheduled', done: 'Done',
    cancelled: 'Cancelled' };
const ORDER_STATUS = { open: 'Open', assigned: 'Assigned', inProgress: 'In progress', completed: 'Completed',
    cancelled: 'Cancelled' };
const maintenance_ = bundle('maintenance', {
    title: 'Maintenance',
    sources: ['OSCRE facilities work order (ideas)', 'CSI UniFormat (trades, ideas)'],
    references: [
        { name: n('maintenance', 'priority'), summary: 'How soon a request needs attention', values: values(PRIORITY) },
        { name: n('maintenance', 'trade'), summary: 'The trade a repair needs', values: values(TRADE) },
        { name: n('maintenance', 'request-status'), summary: 'Where a maintenance request is', values: values(REQUEST_STATUS) },
        { name: n('maintenance', 'work-order-status'), summary: 'Where a work order is', values: values(ORDER_STATUS) }
    ],
    models: [
        { name: request, summary: 'A repair a tenant or staff reported in a unit: what, how urgent, which trade',
            purposes: ['report a repair', 'maintenance requests from tenants', 'open repairs', 'something is broken'],
            fields: { unit: F.ref(unit, 'Unit', { required: true }), unitName: F.str('Unit name'),
                reportedBy: F.ref(tenant, 'Reported by'), title: F.str('Title', { required: true }),
                description: F.str('Description'), trade: F.code(n('maintenance', 'trade'), 'Trade', { default: 'general' }),
                priority: F.code(n('maintenance', 'priority'), 'Priority', { default: 'normal' }),
                reportedOn: F.date('Reported', { required: true }), closedOn: F.date('Closed'),
                entryAllowed: F.bool('May enter when away', { default: false }),
                status: F.code(n('maintenance', 'request-status'), 'Status', { default: 'submitted' }) } },
        { name: workOrder, summary: 'Work a vendor is sent to do for a request, with its estimate and cost',
            purposes: ['work orders for vendors', 'repair cost and estimate', 'send a plumber'],
            fields: { request: F.ref(request, 'Request', { required: true }), vendor: F.ref(b('procurement', 'supplier'),
                'Vendor'), vendorName: F.str('Vendor name'), scheduledOn: F.date('Scheduled'),
                estimate: money('Estimate'), cost: money('Cost'),
                status: F.code(n('maintenance', 'work-order-status'), 'Status', { default: 'open' }) } },
        { name: n('maintenance', 'vendor-visit'), summary: 'A vendor’s visit for a work order: when they came and left',
            purposes: ['vendor visits', 'when the technician came', 'time on site'],
            fields: { workOrder: F.ref(workOrder, 'Work order', { required: true }), arrivedAt: F.dt('Arrived'),
                leftAt: F.dt('Left'), technician: F.str('Technician'), note: F.str('Note'),
                fixed: F.bool('Fixed', { default: false }) } }
    ],
    data: [
        { binding: 'maintenanceRequests', dataset: n('maintenance', 'sample-requests'), model: request, records: {
            leak: { unit: 'a1204', unitName: 'Tower A 1204', reportedBy: 'mara', title: 'Kitchen sink leaks',
                trade: 'plumbing', priority: 'high', reportedOn: '2026-11-28', entryAllowed: true, status: 'scheduled' },
            heat: { unit: 'b0502', unitName: 'Tower B 502', reportedBy: 'okafor', title: 'No heat in bedroom',
                trade: 'hvac', priority: 'emergency', reportedOn: '2026-12-02', status: 'triaged' },
            light: { unit: 'a0310', unitName: 'Tower A 310', title: 'Hall light flickers', trade: 'electrical',
                priority: 'low', reportedOn: '2026-12-03', status: 'submitted' },
            paint: { unit: 'elm2b', unitName: 'Elm Court 2B', title: 'Repaint before letting', trade: 'general',
                priority: 'normal', reportedOn: '2026-11-15', closedOn: '2026-11-26', status: 'done' }
        } },
        { binding: 'workOrders', dataset: n('maintenance', 'sample-work-orders'), model: workOrder, records: {
            wo1: { request: 'leak', vendorName: 'Rose City Plumbing', scheduledOn: '2026-12-04', estimate: 280,
                status: 'assigned' },
            wo2: { request: 'heat', vendorName: 'Cascade HVAC', scheduledOn: '2026-12-03', estimate: 450, status: 'inProgress' },
            wo3: { request: 'paint', vendorName: 'Fresh Coat Painters', scheduledOn: '2026-11-20', estimate: 1800,
                cost: 1720, status: 'completed' }
        } },
        { binding: 'vendorVisits', dataset: n('maintenance', 'sample-vendor-visits'), model: n('maintenance', 'vendor-visit'),
            records: {
            v1: { workOrder: 'wo3', arrivedAt: '2026-11-20T08:00:00Z', leftAt: '2026-11-20T16:30:00Z',
                technician: 'Luis Ortega', note: 'Two coats in every room.', fixed: false },
            v2: { workOrder: 'wo3', arrivedAt: '2026-11-21T08:00:00Z', leftAt: '2026-11-21T12:00:00Z',
                technician: 'Luis Ortega', note: 'Trim and doors finished.', fixed: true },
            v3: { workOrder: 'wo2', arrivedAt: '2026-12-03T14:10:00Z', technician: 'Priya Shah',
                note: 'Blower motor failed; part ordered.' }
        } }
    ],
    logic: [{ name: n('maintenance', 'logic'), needs: { maintenanceRequests: { model: request },
        workOrders: { model: workOrder }, vendorVisits: { model: n('maintenance', 'vendor-visit') } }, units: rules({
        requestFlow: statusFlow('maintenanceRequests', transitions(['submitted', 'triaged', 'scheduled', 'done'],
            { submitted: ['cancelled'], triaged: ['cancelled'], scheduled: ['triaged', 'cancelled'] })),
        orderFlow: statusFlow('workOrders', transitions(['open', 'assigned', 'inProgress', 'completed'],
            { open: ['cancelled'], assigned: ['cancelled', 'open'] })),
        closedOn: stampOn('maintenanceRequests', 'done', 'closedOn'),
        ...datesOrdered('vendorVisits', 'arrivedAt', 'leftAt')
    }) }],
    patterns: [
        { name: n('maintenance', 'request-board'), summary: 'Maintenance requests in a column per status',
            purposes: ['maintenance board', 'repairs by status', 'triage tenant requests'],
            tree: { component: 'panel', _title: 'Maintenance', children: {
                board: board('$.data.maintenanceRequests', 'status', REQUEST_STATUS, { '<-_title': '$row.title',
                    '<-_subtitle': '$row.unitName' }, { labelField: 'title' }) } },
            params: { title: str('Maintenance', ['_title'], 'The heading'),
                requests: path('$.data.maintenanceRequests', ['children.board.<-records'], 'The requests') },
            slots: {} },
        { name: n('maintenance', 'request-list'), summary: 'Every request with its unit, trade, priority and status',
            purposes: ['list of maintenance requests', 'urgent repairs', 'requests by trade'],
            ...tableScreen({ phone: 2, id: 'maintenanceRequests', title: 'Requests', records: '$.data.maintenanceRequests',
                add: 'Report a repair', cols: { title: 'Request', priority: coded('Priority', 'priority', PRIORITY),
                    unitName: 'Unit', trade: coded('Trade', 'trade', TRADE), status: coded('Status', 'status', REQUEST_STATUS),
                    reportedOn: 'Reported' } }) },
        { name: n('maintenance', 'work-order-detail'), summary: 'One work order: vendor and cost beside its visits',
            purposes: ['work order detail', 'visits of a vendor', 'cost of a repair'],
            tree: { component: 'panel', '<-_title': '$.data.workOrders.wo3.vendorName', layout: grid(3), children: {
                order: section('Work order', { terms: terms('$.data.workOrders.wo3', { vendorName: 'Vendor',
                    status: codedTerm('Status', ORDER_STATUS), scheduledOn: 'Scheduled',
                    estimate: ['Estimate', { format: 'currency' }], cost: ['Cost', { format: 'currency' }] }) }),
                visits: section('Visits', { table: miniTable('$.data.vendorVisits', { technician: 'Technician',
                    arrivedAt: 'Arrived', leftAt: ['Left', { hideBelow: 'sm' }], note: ['Note', { hideBelow: 'sm' }] },
                    { where: { workOrder: 'wo3' } }) },
                { placement: { span: 2 } })
            } },
            params: { workOrder: path('$.data.workOrders.wo3', ['children.order.children.terms.<-record'],
                'The work order shown') },
            slots: {} },
        { name: n('maintenance', 'vendor-schedule'), summary: 'Work orders on a month calendar by their scheduled day',
            purposes: ['vendor schedule', 'repairs this week', 'calendar of work orders'],
            tree: { component: 'panel', _title: 'Vendor schedule', children: {
                calendar: calendar('$.data.workOrders', 'scheduledOn', 'vendorName', '2026-12-01') } },
            params: { title: str('Vendor schedule', ['_title'], 'The heading'),
                orders: path('$.data.workOrders', ['children.calendar.<-records'], 'The work orders') },
            slots: {} }
    ]
});

// ---- listing
const OFFER = { rent: 'For rent', sale: 'For sale' };
const LISTING_STATUS = { draft: 'Draft', active: 'Active', pending: 'Pending', closed: 'Let or sold', withdrawn: 'Withdrawn' };
const SHOWING_STATUS = { requested: 'Requested', confirmed: 'Confirmed', done: 'Done', noShow: 'No show',
    cancelled: 'Cancelled' };
const listing_ = bundle('listing', {
    title: 'Listings and showings',
    sources: ['RESO Data Dictionary (ideas)', 'OSCRE space availability (ideas)'],
    references: [
        { name: n('listing', 'offer-type'), summary: 'Whether a unit is offered for rent or for sale', values: values(OFFER) },
        { name: n('listing', 'listing-status'), summary: 'Where a listing is in its life', values: values(LISTING_STATUS) },
        { name: n('listing', 'showing-status'), summary: 'Where a showing is', values: values(SHOWING_STATUS) }
    ],
    models: [
        { name: unitListing, summary: 'A unit offered for rent or sale: its headline, price, date available and status',
            purposes: ['units for rent', 'homes for sale', 'list a vacant unit', 'available apartments'],
            fields: { unit: F.ref(unit, 'Unit', { required: true }), headline: F.str('Headline', { required: true }),
                offer: F.code(n('listing', 'offer-type'), 'Offer', { default: 'rent' }),
                price: money('Price', { required: true }),
                currency: currency(), availableOn: F.date('Available'), bedrooms: F.int('Bedrooms'), area: F.num('Area (sq ft)'),
                lat: F.num('Latitude'), lng: F.num('Longitude'), agent: F.str('Agent'), listedOn: F.date('Listed on'),
                status: F.code(n('listing', 'listing-status'), 'Status', { default: 'draft' }) } },
        { name: n('listing', 'showing'), summary: 'A visit of a prospect to a listed unit with the agent and the outcome',
            purposes: ['book a viewing', 'showings this week', 'prospects who viewed a unit'],
            fields: { listing: F.ref(unitListing, 'Listing', { required: true }), listingTitle: F.str('Listing name'),
                prospectName: F.str('Prospect', { required: true }),
                prospectEmail: F.str('Prospect email', { sensitive: true, description: 'Personal data: kept on the authority' }),
                prospectPhone: F.str('Prospect phone', { sensitive: true, description: 'Personal data: kept on the authority' }),
                at: F.dt('At', { required: true }), agent: F.str('Agent'), feedback: F.str('Feedback'),
                status: F.code(n('listing', 'showing-status'), 'Status', { default: 'requested' }) } }
    ],
    data: [
        { binding: 'unitListings', dataset: n('listing', 'sample-unit-listings'), model: unitListing, records: {
            harbor310: { unit: 'a0310', headline: 'Bright one-bedroom with river view', offer: 'rent', price: 1780,
                currency: 'usd', availableOn: '2026-12-15', bedrooms: 1, area: 640, lat: 45.5231, lng: -122.6765,
                agent: 'Nina Brooks', listedOn: '2026-11-25', status: 'active' },
            hallShop: { unit: 'hall101', headline: 'Corner shop on Market Square', offer: 'rent', price: 7200,
                currency: 'usd', availableOn: '2027-01-01', area: 2400, lat: 47.6097, lng: -122.3422,
                agent: 'Omar Haddad', listedOn: '2026-10-10', status: 'pending' },
            elm2b: { unit: 'elm2b', headline: 'Two-bedroom condo near the park', offer: 'sale', price: 415000,
                currency: 'usd', availableOn: '2027-01-15', bedrooms: 2, area: 720, lat: 45.5122, lng: -122.6587,
                agent: 'Nina Brooks', status: 'draft' }
        } },
        { binding: 'showings', dataset: n('listing', 'sample-showings'), model: n('listing', 'showing'), records: {
            s1: { listing: 'harbor310', listingTitle: 'Tower A 310', prospectName: 'Hana Sato',
                at: '2026-12-05T17:30:00Z', agent: 'Nina Brooks', status: 'confirmed' },
            s2: { listing: 'harbor310', listingTitle: 'Tower A 310', prospectName: 'Tom Becker',
                at: '2026-12-02T18:00:00Z', agent: 'Nina Brooks', status: 'done',
                feedback: 'Liked the view, wants parking.' },
            s3: { listing: 'hallShop', listingTitle: 'The Hall 101', prospectName: 'Grace Wu', at: '2026-11-20T15:00:00Z',
                agent: 'Omar Haddad', status: 'done', feedback: 'Signed a letter of intent.' },
            s4: { listing: 'harbor310', listingTitle: 'Tower A 310', prospectName: 'Leo Martins',
                at: '2026-11-29T16:00:00Z', agent: 'Nina Brooks', status: 'noShow' }
        } }
    ],
    logic: [{ name: n('listing', 'logic'), needs: { unitListings: { model: unitListing },
        showings: { model: n('listing', 'showing') } }, units: rules({
        listingFlow: statusFlow('unitListings', transitions(['draft', 'active', 'pending', 'closed'],
            { active: ['withdrawn'], pending: ['active', 'withdrawn'], withdrawn: ['active'] })),
        showingFlow: statusFlow('showings', transitions(['requested', 'confirmed', 'done'],
            { requested: ['cancelled'], confirmed: ['noShow', 'cancelled'] })),
        listedOn: stampOn('unitListings', 'active', 'listedOn')
    }) }],
    patterns: [
        { name: n('listing', 'listing-cards'), summary: 'Listed units as cards with their price, rooms and date available',
            purposes: ['browse listings', 'units for rent as cards', 'homes for sale gallery'],
            tree: { component: 'panel', _title: 'Listings', children: {
                offer: { component: 'segmented', _label: 'Offer', value: 'all',
                    options: options({ all: 'All', rent: 'For rent', sale: 'For sale' }) },
                cards: cardGrid('$.data.unitListings', { component: 'card', '<-_title': '$row.headline',
                    '<-_subtitle': '$row.agent', children: {
                        terms: terms('$row', { offer: codedTerm('Offer', OFFER), price: ['Price', { format: 'currency' }],
                            bedrooms: 'Bedrooms', availableOn: 'Available' }) } })
            } },
            params: { title: str('Listings', ['_title'], 'The heading'),
                listings: path('$.data.unitListings', ['children.cards.<-records'], 'The listings') },
            slots: {} },
        { name: n('listing', 'listing-map'), summary: 'Listed units as pins on a map beside a list of them',
            purposes: ['listings on a map', 'units for rent near me', 'where the listings are'],
            tree: { component: 'panel', _title: 'Listings map', layout: grid(3), children: {
                map: map('$.data.unitListings', 'Listings', 46.5, -122.5, 6, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.unitListings',
                    row: { component: 'text', '<-_text': '$row.headline', truncate: 1 } }
            } },
            params: { title: str('Listings map', ['_title'], 'The heading'),
                listings: path('$.data.unitListings', ['children.map.<-markers', 'children.list.<-items'],
                    'The listings with lat and lng') },
            slots: {} },
        { name: n('listing', 'showing-calendar'), summary: 'Showings on a month calendar with their prospect',
            purposes: ['showing calendar', 'viewings this week', 'book a showing'],
            tree: { component: 'panel', _title: 'Showings', children: {
                calendar: calendar('$.data.showings', 'at', 'prospectName', '2026-12-01') } },
            params: { title: str('Showings', ['_title'], 'The heading'),
                showings: path('$.data.showings', ['children.calendar.<-records'], 'The showings') },
            slots: {} },
        { name: n('listing', 'showing-list'), summary: 'Every showing with its listing, prospect, time and outcome',
            purposes: ['list of showings', 'showing feedback', 'no-shows'],
            ...tableScreen({ phone: 2, id: 'showings', title: 'Showings', records: '$.data.showings',
                add: 'Book a showing', cols: { prospectName: 'Prospect', status: coded('Status', 'status', SHOWING_STATUS),
                    listingTitle: 'Listing', at: 'At', agent: 'Agent', feedback: 'Feedback' } }) }
    ]
});

export const bundles = [property_, lease_, maintenance_, listing_];
