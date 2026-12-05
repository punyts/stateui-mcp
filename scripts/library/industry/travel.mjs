// The `industry.travel` vertical (statenet-library.md, "`industry`"): carriers and their vehicles or aircraft, routes
// and scheduled departures, fare classes and fares, and bookings with their passengers and segments.
import { vertical, F, values, b, PARTY, PLACE, rules, ok, grid, section, terms, options, tableScreen, statusFlow,
    transitions, str, path, money, currency, keep, unique, stampOn, notAbove, stat, stats, cardGrid, coded,
    codedTerm, chart, board, map, timeline, stepper, miniTable, sumInto } from './shared.mjs';

const { n, bundle } = vertical('travel');
const carrier = n('carrier', 'carrier');
const vehicle = n('carrier', 'vehicle');
const route = n('route', 'route');
const departure = n('route', 'scheduled-departure');
const fareClass = n('fare', 'fare-class');
const booking = n('reservation', 'booking');
const passenger = n('reservation', 'passenger');

// ---- carrier
const MODE = { air: 'Air', rail: 'Rail', coach: 'Coach', ferry: 'Ferry' };
const VEHICLE_STATUS = { inService: 'In service', maintenance: 'In maintenance', stored: 'Stored', retired: 'Retired' };
const carrier_ = bundle('carrier', {
    title: 'Carriers',
    sources: ['IATA airline designators (two-character codes)', 'ICAO aircraft type designators (ideas)',
        'UIC rail company codes (ideas)'],
    references: [
        { name: n('carrier', 'transport-mode'), summary: 'How a carrier moves people', values: values(MODE) },
        { name: n('carrier', 'vehicle-status'), summary: 'Whether a vehicle or aircraft can be scheduled',
            values: values(VEHICLE_STATUS) }
    ],
    models: [
        { name: carrier, summary: 'An airline, rail operator, coach line or ferry company and its designator',
            purposes: ['airlines and operators', 'carrier codes', 'who operates a route'],
            fields: { name: F.str('Name', { required: true }),
                code: F.str('Designator', { required: true, validators: { pattern: '^[A-Z0-9]{2,3}$' } }),
                mode: F.code(n('carrier', 'transport-mode'), 'Mode', { required: true }),
                operator: F.ref(PARTY, 'Company'), country: F.str('Country'), alliance: F.str('Alliance') } },
        { name: vehicle, summary: 'An aircraft, train set, coach or vessel of a carrier: its type, seats and status',
            purposes: ['fleet list', 'aircraft and seats', 'vehicles in maintenance', 'which plane flies a route'],
            fields: { carrier: F.ref(carrier, 'Carrier', { required: true }),
                registration: F.str('Registration', { required: true }), type: F.str('Type'),
                seats: F.int('Seats', { validators: { range: { min: 1 } } }),
                status: F.code(n('carrier', 'vehicle-status'), 'Status', { default: 'inService' }),
                inServiceSince: F.date('In service since') },
            subtypes: {
                aircraft: { summary: 'An airplane', fields: { icaoType: F.str('ICAO type'), rangeKm: F.int('Range (km)') } },
                trainSet: { summary: 'A train of coupled cars', fields: { cars: F.int('Cars') } },
                road: { summary: 'A coach or bus', fields: { accessible: F.bool('Step-free', { default: true }) } }
            } }
    ],
    data: [
        { binding: 'carriers', dataset: n('carrier', 'sample-carriers'), model: carrier, records: {
            northAir: { name: 'Northern Air', code: 'NA', mode: 'air', country: 'Canada', alliance: 'Polar Alliance' },
            coastRail: { name: 'Coast Rail', code: 'CR', mode: 'rail', country: 'United States' },
            bluePeak: { name: 'Blue Peak Coaches', code: 'BPC', mode: 'coach', country: 'United States' }
        } },
        { binding: 'vehicles', dataset: n('carrier', 'sample-vehicles'), model: vehicle, records: {
            cfnab: { subtype: 'aircraft', carrier: 'northAir', registration: 'C-FNAB', type: 'Airbus A220-300',
                icaoType: 'BCS3', seats: 137, rangeKm: 6300, status: 'inService', inServiceSince: '2022-05-10' },
            cfnac: { subtype: 'aircraft', carrier: 'northAir', registration: 'C-FNAC', type: 'Boeing 737-8',
                icaoType: 'B38M', seats: 172, rangeKm: 6500, status: 'maintenance', inServiceSince: '2023-03-02' },
            cr12: { subtype: 'trainSet', carrier: 'coastRail', registration: 'CR-12', type: 'Siemens Venture', cars: 6,
                seats: 320, status: 'inService', inServiceSince: '2024-08-19' },
            bp07: { subtype: 'road', carrier: 'bluePeak', registration: 'BP-07', type: 'MCI J4500', seats: 56,
                accessible: true, status: 'inService', inServiceSince: '2021-06-01' }
        } }
    ],
    logic: [{ name: n('carrier', 'logic'), needs: { carriers: { model: carrier }, vehicles: { model: vehicle } },
        units: rules({
        vehicleFlow: statusFlow('vehicles', transitions(['inService', 'maintenance', 'inService'],
            { inService: ['stored', 'retired'], stored: ['inService', 'retired'], maintenance: ['retired'] })),
        codeUnique: unique('carriers', 'code', 'carriers: the designator is taken'),
        registrationUnique: unique('vehicles', 'registration', 'vehicles: the registration is taken')
    }) }],
    patterns: [
        { name: n('carrier', 'fleet-list'), summary: 'Every vehicle or aircraft with its carrier, type, seats and status',
            purposes: ['fleet list', 'aircraft by status', 'seats per vehicle'],
            ...tableScreen({ phone: 2, id: 'vehicles', title: 'Fleet', records: '$.data.vehicles', add: 'Add vehicle',
                cols: { registration: 'Registration', status: coded('Status', 'status', VEHICLE_STATUS), type: 'Type',
                    seats: ['Seats', 'seats', { align: 'end' }], inServiceSince: 'In service since' } }) },
        { name: n('carrier', 'fleet-board'), summary: 'The fleet in a column per status, from in service to retired',
            purposes: ['fleet status board', 'aircraft in maintenance', 'what can fly today'],
            tree: { component: 'panel', _title: 'Fleet status', children: {
                totals: stats({ inService: stat('In service', 3), maintenance: stat('In maintenance', 1),
                    seats: stat('Seats', 685, { format: 'number' }) }),
                board: board('$.data.vehicles', 'status', VEHICLE_STATUS, { '<-_title': '$row.registration',
                    '<-_subtitle': '$row.type' }, { labelField: 'registration' }) } },
            params: { title: str('Fleet status', ['_title'], 'The heading'),
                vehicles: path('$.data.vehicles', ['children.board.<-records'], 'The vehicles') },
            slots: {} },
        { name: n('carrier', 'carrier-detail'), summary: 'One carrier: its designator and mode beside its fleet',
            purposes: ['carrier detail', 'fleet of an airline', 'operator profile'],
            tree: { component: 'panel', '<-_title': '$.data.carriers.northAir.name', layout: grid(3), children: {
                about: section('Carrier', { terms: terms('$.data.carriers.northAir', { code: 'Designator',
                    mode: codedTerm('Mode', MODE), country: 'Country', alliance: 'Alliance' }) }),
                fleet: section('Fleet', { table: miniTable('$.data.vehicles', { registration: 'Registration',
                    type: 'Type', seats: ['Seats', { align: 'end' }],
                    status: ['Status', { options: options(VEHICLE_STATUS), hideBelow: 'sm' }] }) },
                    { placement: { span: 2 } })
            } },
            params: { carrier: path('$.data.carriers.northAir', ['children.about.children.terms.<-record'],
                'The carrier shown') },
            slots: {} }
    ]
});

// ---- route
const DEPARTURE_STATUS = { scheduled: 'Scheduled', boarding: 'Boarding', departed: 'Departed', arrived: 'Arrived',
    delayed: 'Delayed', cancelled: 'Cancelled' };
const route_ = bundle('route', {
    title: 'Routes and schedules',
    sources: ['IATA SSIM schedules (ideas)', 'GTFS routes, trips and stop times (ideas)', 'IATA location codes'],
    references: [{ name: n('route', 'departure-status'), summary: 'Where a scheduled departure is on the day',
        values: values(DEPARTURE_STATUS) }],
    models: [
        { name: route, summary: 'A route a carrier runs between two places, its distance and usual duration',
            purposes: ['routes we fly', 'city pairs', 'routes on a map', 'distance of a route'],
            fields: { carrier: F.ref(carrier, 'Carrier', { required: true }), code: F.str('Route', { required: true }),
                origin: F.ref(PLACE, 'From'), originCode: F.str('From code', { required: true }),
                destination: F.ref(PLACE, 'To'), destinationCode: F.str('To code', { required: true }),
                distanceKm: F.int('Distance (km)'), minutes: F.int('Duration (min)'),
                lat: F.num('Latitude', { description: 'Where the route’s pin goes: its origin' }),
                lng: F.num('Longitude'), active: F.bool('Active', { default: true }) } },
        { name: departure, summary: 'A departure of a route on a day: its number, times, vehicle and status',
            purposes: ['departures board', 'flight schedule', 'delayed departures', 'which vehicle runs a trip'],
            fields: { route: F.ref(route, 'Route', { required: true }), number: F.str('Number', { required: true }),
                departsAt: F.dt('Departs', { required: true }), arrivesAt: F.dt('Arrives', { required: true }),
                vehicle: F.ref(vehicle, 'Vehicle'), gate: F.str('Gate or platform'),
                status: F.code(n('route', 'departure-status'), 'Status', { default: 'scheduled' }),
                delayMinutes: F.int('Delay (min)', { default: 0 }), seatsSold: F.int('Seats sold', { default: 0 }),
                seats: F.int('Seats') } }
    ],
    data: [
        { binding: 'routes', dataset: n('route', 'sample-routes'), model: route, records: {
            yulYyz: { carrier: 'northAir', code: 'YUL-YYZ', originCode: 'YUL', destinationCode: 'YYZ', distanceKm: 508,
                minutes: 85, lat: 45.4706, lng: -73.7408 },
            yyzYvr: { carrier: 'northAir', code: 'YYZ-YVR', originCode: 'YYZ', destinationCode: 'YVR', distanceKm: 3350,
                minutes: 290, lat: 43.6777, lng: -79.6248 },
            bosNyp: { carrier: 'coastRail', code: 'BOS-NYP', originCode: 'BOS', destinationCode: 'NYP', distanceKm: 368,
                minutes: 215, lat: 42.3523, lng: -71.0552 },
            denAsp: { carrier: 'bluePeak', code: 'DEN-ASE', originCode: 'DEN', destinationCode: 'ASE', distanceKm: 257,
                minutes: 240, lat: 39.7392, lng: -104.9903, active: false }
        } },
        { binding: 'departures', dataset: n('route', 'sample-departures'), model: departure, records: {
            na402: { route: 'yulYyz', number: 'NA 402', departsAt: '2026-12-04T07:00:00Z', arrivesAt: '2026-12-04T08:25:00Z',
                vehicle: 'cfnab', gate: 'A12', status: 'arrived', seatsSold: 131, seats: 137 },
            na408: { route: 'yulYyz', number: 'NA 408', departsAt: '2026-12-04T13:00:00Z', arrivesAt: '2026-12-04T14:25:00Z',
                vehicle: 'cfnab', gate: 'A10', status: 'delayed', delayMinutes: 35, seatsSold: 118, seats: 137 },
            na611: { route: 'yyzYvr', number: 'NA 611', departsAt: '2026-12-04T16:30:00Z', arrivesAt: '2026-12-04T21:20:00Z',
                gate: 'D31', status: 'scheduled', seatsSold: 150, seats: 172 },
            cr2150: { route: 'bosNyp', number: 'CR 2150', departsAt: '2026-12-04T15:05:00Z',
                arrivesAt: '2026-12-04T18:40:00Z', vehicle: 'cr12', gate: 'Track 4', status: 'boarding', seatsSold: 244,
                seats: 320 }
        } }
    ],
    logic: [{ name: n('route', 'logic'), needs: { routes: { model: route }, departures: { model: departure } },
        units: rules({
        departureFlow: statusFlow('departures', transitions(['scheduled', 'boarding', 'departed', 'arrived'],
            { scheduled: ['delayed', 'cancelled'], delayed: ['boarding', 'cancelled'] })),
        routeUnique: unique('routes', 'code', 'routes: the route is defined already'),
        arrivesAfterDeparts: { when: { path: '$.data.departures.{id}.arrivesAt',
            if: '$trigger && $.data.departures.{id}.departsAt && $trigger <= $.data.departures.{id}.departsAt' },
            do: [{ command: 'reject', reason: 'departures: a departure arrives after it departs' }] },
        soldWithinSeats: notAbove('departures', 'seatsSold', 'seats', 'departures: more seats sold than there are')
    }) }],
    patterns: [
        { name: n('route', 'departures-board'), summary: 'Today’s departures with their times, gate and status',
            purposes: ['departures board', 'flights today', 'delays and gates'],
            ...tableScreen({ phone: 2, id: 'departures', title: 'Departures', records: '$.data.departures', add: false,
                cols: { number: 'Number', status: coded('Status', 'status', DEPARTURE_STATUS), departsAt: 'Departs',
                    gate: 'Gate', arrivesAt: 'Arrives', delayMinutes: ['Delay (min)', 'delayMinutes', { align: 'end' }] } }) },
        { name: n('route', 'route-map'), summary: 'Routes as pins on a map beside a list of their city pairs',
            purposes: ['route map', 'where we fly', 'network of routes'],
            tree: { component: 'panel', _title: 'Network', layout: grid(3), children: {
                map: map('$.data.routes', 'Routes', 43, -88, 3, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.routes',
                    row: { component: 'card', padding: 'sm', '<-_title': '$row.code', '<-_subtitle': '$row.distanceKm' } }
            } },
            params: { title: str('Network', ['_title'], 'The heading'),
                routes: path('$.data.routes', ['children.map.<-markers', 'children.list.<-items'],
                    'The routes with lat and lng') },
            slots: {} },
        { name: n('route', 'load-factor'), summary: 'Seats sold against seats per departure, as totals and a chart',
            purposes: ['load factor', 'how full are the flights', 'seats sold by departure'],
            tree: { component: 'panel', _title: 'Load factor', children: {
                totals: stats({ sold: stat('Seats sold', 643, { format: 'number' }), offered: stat('Seats offered', 766,
                    { format: 'number' }), load: stat('Load factor', 84, { format: 'percent' }) }),
                chart: chart('bar', '$.data.departures', 'number', { seatsSold: 'Sold', seats: 'Seats' },
                    { _title: 'Seats by departure' })
            } },
            params: { title: str('Load factor', ['_title'], 'The heading'),
                departures: path('$.data.departures', ['children.chart.<-records'], 'The departures') },
            slots: {} }
    ]
});

// ---- fare
const CABIN = { economy: 'Economy', premiumEconomy: 'Premium economy', business: 'Business', first: 'First' };
const fare_ = bundle('fare', {
    title: 'Fares',
    sources: ['IATA fare basis and booking class codes (ideas)', 'ATPCO fare rules (ideas)'],
    references: [{ name: n('fare', 'cabin'), summary: 'The cabin or class of travel', values: values(CABIN) }],
    models: [
        { name: fareClass, summary: 'A booking class of a cabin: its letter, what it allows and whether it refunds',
            purposes: ['fare classes', 'booking class letters', 'refundable fares', 'baggage allowance'],
            fields: { code: F.str('Class', { required: true, validators: { pattern: '^[A-Z]$' } }),
                name: F.str('Name', { required: true }), cabin: F.code(n('fare', 'cabin'), 'Cabin', { required: true }),
                refundable: F.bool('Refundable', { default: false }), changeFee: money('Change fee', { default: 0 }),
                bags: F.int('Checked bags', { default: 0 }), earnsPercent: F.int('Miles earned (%)') } },
        { name: n('fare', 'fare'), summary: 'The price of a class on a route for a period, before and after taxes',
            purposes: ['fares of a route', 'ticket prices', 'cheapest fare', 'fare table'],
            fields: { route: F.ref(route, 'Route', { required: true }), fareClass: F.ref(fareClass, 'Class', { required: true }),
                basis: F.str('Fare basis'), base: money('Base fare', { required: true }), taxes: money('Taxes', { default: 0 }),
                total: money('Total', { default: 0 }), currency: currency({ default: 'cad' }),
                validFrom: F.date('Valid from'), validThru: F.date('Valid until'), seatsLeft: F.int('Seats left') } }
    ],
    data: [
        { binding: 'fareClasses', dataset: n('fare', 'sample-fare-classes'), model: fareClass, records: {
            basic: { code: 'G', name: 'Basic', cabin: 'economy', refundable: false, changeFee: 0, bags: 0, earnsPercent: 25 },
            standard: { code: 'M', name: 'Standard', cabin: 'economy', refundable: false, changeFee: 75, bags: 1,
                earnsPercent: 100 },
            flex: { code: 'Y', name: 'Flex', cabin: 'economy', refundable: true, changeFee: 0, bags: 1, earnsPercent: 125 },
            business: { code: 'J', name: 'Business', cabin: 'business', refundable: true, changeFee: 0, bags: 2,
                earnsPercent: 150 }
        } },
        { binding: 'fares', dataset: n('fare', 'sample-fares'), model: n('fare', 'fare'), records: {
            yulYyzG: { route: 'yulYyz', fareClass: 'basic', basis: 'GNA7BS', base: 89, taxes: 41.2, total: 130.2,
                currency: 'cad', validFrom: '2026-11-01', validThru: '2027-03-31', seatsLeft: 9 },
            yulYyzM: { route: 'yulYyz', fareClass: 'standard', basis: 'MNA3ST', base: 159, taxes: 48.6, total: 207.6,
                currency: 'cad', validFrom: '2026-11-01', validThru: '2027-03-31', seatsLeft: 14 },
            yulYyzY: { route: 'yulYyz', fareClass: 'flex', basis: 'YNA', base: 349, taxes: 66.1, total: 415.1,
                currency: 'cad', validFrom: '2026-11-01', validThru: '2027-03-31' },
            yyzYvrJ: { route: 'yyzYvr', fareClass: 'business', basis: 'JNA', base: 1290, taxes: 182.4, total: 1472.4,
                currency: 'cad', validFrom: '2026-12-01', validThru: '2027-02-28', seatsLeft: 4 }
        } }
    ],
    logic: [{ name: n('fare', 'logic'), needs: { fareClasses: { model: fareClass }, fares: { model: n('fare', 'fare') } },
        units: rules({
        classUnique: unique('fareClasses', 'code', 'fareClasses: the class letter is taken'),
        ...keep('fares', 'total', 'round(coalesce($.data.fares.{id}.base, 0) + coalesce($.data.fares.{id}.taxes, 0), 2)',
            ['base', 'taxes']),
        fareThruAfterFrom: { when: { path: '$.data.fares.{id}.validThru',
            if: '$trigger && $.data.fares.{id}.validFrom && $trigger < $.data.fares.{id}.validFrom' },
            do: [{ command: 'reject', reason: 'fares: validThru before validFrom' }] }
    }) }],
    patterns: [
        { name: n('fare', 'fare-list'), summary: 'Every fare with its route, class, base, taxes and total',
            purposes: ['fare table', 'fares by route', 'edit ticket prices'],
            ...tableScreen({ phone: 2, id: 'fares', title: 'Fares', records: '$.data.fares', add: 'New fare',
                cols: { basis: 'Fare basis', total: ['Total', 'total', { format: 'currency', currency: 'CAD', align: 'end' }],
                    base: ['Base', 'base', { edit: 'number', format: 'currency', currency: 'CAD', align: 'end' }],
                    taxes: ['Taxes', 'taxes', { format: 'currency', currency: 'CAD', align: 'end' }],
                    validThru: 'Valid until', seatsLeft: ['Seats left', 'seatsLeft', { align: 'end' }] } }) },
        { name: n('fare', 'fare-compare'), summary: 'Fare classes side by side as cards: bags, refunds, change fee',
            purposes: ['compare fares', 'choose a fare', 'what each fare includes'],
            tree: { component: 'panel', _title: 'Choose a fare', children: {
                cabins: { component: 'segmented', _label: 'Cabin', value: 'economy', options: options(CABIN) },
                cards: cardGrid('$.data.fareClasses', { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.code',
                    children: { terms: terms('$row', { cabin: codedTerm('Cabin', CABIN), bags: 'Checked bags',
                        refundable: 'Refundable', changeFee: ['Change fee', { format: 'currency', currency: 'CAD' }],
                        earnsPercent: 'Miles earned (%)' }),
                    pick: { component: 'button', variant: 'soft', _title: 'Select' } } })
            } },
            params: { title: str('Choose a fare', ['_title'], 'The heading'),
                classes: path('$.data.fareClasses', ['children.cards.<-records'], 'The fare classes') },
            slots: {} },
        { name: n('fare', 'fare-detail'), summary: 'One fare: its price and validity beside the rules of its class',
            purposes: ['fare detail', 'fare rules', 'price breakdown of a ticket'],
            tree: { component: 'panel', '<-_title': '$.data.fares.yulYyzM.basis', layout: grid(2), children: {
                price: section('Price', { terms: terms('$.data.fares.yulYyzM', {
                    base: ['Base fare', { format: 'currency', currency: 'CAD' }],
                    taxes: ['Taxes', { format: 'currency', currency: 'CAD' }],
                    total: ['Total', { format: 'currency', currency: 'CAD' }],
                    validFrom: ['Valid from', { format: 'date' }], validThru: ['Valid until', { format: 'date' }] }) }),
                rules: section('Rules', { terms: terms('$.data.fareClasses.standard', { name: 'Class',
                    cabin: codedTerm('Cabin', CABIN), refundable: 'Refundable',
                    changeFee: ['Change fee', { format: 'currency', currency: 'CAD' }], bags: 'Checked bags' }) })
            } },
            params: { fare: path('$.data.fares.yulYyzM', ['children.price.children.terms.<-record'], 'The fare shown') },
            slots: {} }
    ]
});

// ---- reservation
const BOOKING_STATUS = { held: 'Held', ticketed: 'Ticketed', checkedIn: 'Checked in', flown: 'Travelled',
    cancelled: 'Cancelled' };
const PAX_TYPE = { adult: 'Adult', child: 'Child', infant: 'Infant' };
const reservation_ = bundle('reservation', {
    title: 'Travel reservations',
    sources: ['IATA PNR and NDC Order (ideas)', 'IATA passenger type codes (ADT, CHD, INF)',
        'ICAO Doc 9303 travel documents (ideas)'],
    references: [
        { name: n('reservation', 'booking-status'), summary: 'Where a booking is, from held to travelled',
            values: values(BOOKING_STATUS) },
        { name: n('reservation', 'passenger-type'), summary: 'The age band a passenger travels in', values: values(PAX_TYPE) }
    ],
    models: [
        { name: booking, summary: 'A booking under one record locator: its contact, status and total paid',
            purposes: ['bookings', 'find a booking by locator', 'ticketed and held bookings', 'manage my trip'],
            fields: { locator: F.str('Record locator', { required: true, validators: { pattern: '^[A-Z0-9]{6}$' } }),
                contactName: F.str('Contact', { required: true }),
                contactEmail: F.str('Contact email', { sensitive: true, description: 'Personal data: kept on the authority' }),
                bookedOn: F.date('Booked on'), ticketedOn: F.date('Ticketed on'),
                status: F.code(n('reservation', 'booking-status'), 'Status', { default: 'held' }),
                passengers: F.int('Passengers', { default: 1 }), total: money('Total', { default: 0 }),
                currency: currency({ default: 'cad' }), order: F.ref(b('order', 'order'), 'Order') } },
        { name: passenger, summary: 'A traveller on a booking: name, type and travel document',
            purposes: ['passengers of a booking', 'passenger names', 'travel documents to check'],
            fields: { booking: F.ref(booking, 'Booking', { required: true }), party: F.ref(PARTY, 'Person'),
                givenName: F.str('Given name', { required: true }), familyName: F.str('Family name', { required: true }),
                type: F.code(n('reservation', 'passenger-type'), 'Type', { default: 'adult' }),
                birthDate: F.date('Birth date', { sensitive: true, description: 'Personal data: kept on the authority' }),
                documentNumber: F.str('Passport or ID number', { sensitive: true,
                    description: 'A travel document number: kept on the authority, never shown in full' }),
                documentExpires: F.date('Document expires', { sensitive: true, description: 'Part of the travel document' }),
                loyaltyNumber: F.str('Frequent flyer number', { sensitive: true,
                    description: 'Identifies the traveller: kept on the authority' }),
                seat: F.str('Seat') } },
        { name: n('reservation', 'segment'), summary: 'A leg of a booking: the departure, fare class and seat held',
            purposes: ['segments of a trip', 'itinerary', 'connections of a booking'],
            fields: { booking: F.ref(booking, 'Booking', { required: true }), departure: F.ref(departure, 'Departure',
                { required: true }), number: F.str('Flight or train'), fromCode: F.str('From'), toCode: F.str('To'),
                departsAt: F.dt('Departs'), fareClass: F.ref(fareClass, 'Class'), sequence: F.int('Leg', { default: 1 }),
                amount: money('Amount', { default: 0, description: 'The price of the leg for every passenger, taxes included' }) } },
        { name: n('reservation', 'itinerary-leg'),
            summary: 'A segment joined with its booking, departure and class: the leg of a trip as the traveller sees it',
            purposes: ['itinerary with departures', 'legs of a booking with times and gates', 'trip summary'],
            composes: { segment: { model: n('reservation', 'segment'), dataset: n('reservation', 'sample-segments') },
                booking: { model: booking, dataset: n('reservation', 'sample-bookings'), join: 'segment.booking' },
                departure: { model: departure, dataset: n('route', 'sample-departures'), join: 'segment.departure' },
                fareClass: { model: fareClass, dataset: n('fare', 'sample-fare-classes'), join: 'segment.fareClass' } },
            fields: { locator: { ...F.str('Locator'), from: 'booking.locator' }, contactName: { ...F.str('Contact'), from: 'booking.contactName' },
                sequence: { ...F.int('Leg'), from: 'segment.sequence' }, number: { ...F.str('Flight or train'), from: 'departure.number' },
                route: { ...F.str('Route'), expression: "$.segment.fromCode + ' to ' + $.segment.toCode" },
                departsAt: { ...F.dt('Departs'), from: 'departure.departsAt' }, arrivesAt: { ...F.dt('Arrives'), from: 'departure.arrivesAt' },
                gate: { ...F.str('Gate'), from: 'departure.gate' }, departureStatus: { ...F.str('Departure status'), from: 'departure.status' },
                className: { ...F.str('Class'), from: 'fareClass.name' }, amount: { ...F.num('Amount'), from: 'segment.amount' } } }
    ],
    lenses: [{ name: n('reservation', 'booking-to-order'),
        summary: 'A ticketed booking as a sales order: its locator as the number, passengers as items, its total',
        from: booking, to: b('order', 'order'),
        operations: { number: { op: 'rename', field: 'locator', to: 'number' },
            party: { op: 'rename', field: 'contactName', to: 'partyName' },
            items: { op: 'rename', field: 'passengers', to: 'itemCount' },
            dropEmail: { op: 'remove', field: 'contactEmail' }, dropBooked: { op: 'remove', field: 'bookedOn' },
            dropTicketed: { op: 'remove', field: 'ticketedOn' }, dropStatus: { op: 'remove', field: 'status' },
            dropOrder: { op: 'remove', field: 'order' },
            subtotal: { op: 'compute', field: 'subtotal', expression: '$.total' },
            status: { op: 'add', field: 'status', default: 'paid' },
            subtype: { op: 'add', field: 'subtype', default: 'salesOrder' } } }],
    data: [
        { binding: 'bookings', dataset: n('reservation', 'sample-bookings'), model: booking, records: {
            qx7k2m: { locator: 'QX7K2M', contactName: 'Maya Lindqvist', bookedOn: '2026-11-21', ticketedOn: '2026-11-21',
                status: 'ticketed', passengers: 2, total: 1095.6, currency: 'cad' },
            lp4n8r: { locator: 'LP4N8R', contactName: 'Omar Haddad', bookedOn: '2026-12-02', status: 'held', passengers: 1,
                total: 207.6, currency: 'cad' },
            tz9w3a: { locator: 'TZ9W3A', contactName: 'Grace Kim', bookedOn: '2026-11-10', ticketedOn: '2026-11-11',
                status: 'flown', passengers: 1, total: 130.2, currency: 'cad' },
            hb2c6d: { locator: 'HB2C6D', contactName: 'Lukas Weber', bookedOn: '2026-11-28', ticketedOn: '2026-11-28',
                status: 'checkedIn', passengers: 3, total: 1240, currency: 'cad' }
        } },
        { binding: 'passengers', dataset: n('reservation', 'sample-passengers'), model: passenger, records: {
            maya: { booking: 'qx7k2m', givenName: 'Maya', familyName: 'Lindqvist', type: 'adult', seat: '12A' },
            erik: { booking: 'qx7k2m', givenName: 'Erik', familyName: 'Lindqvist', type: 'adult', seat: '12B' },
            omar: { booking: 'lp4n8r', givenName: 'Omar', familyName: 'Haddad', type: 'adult' },
            lukas: { booking: 'hb2c6d', givenName: 'Lukas', familyName: 'Weber', type: 'adult', seat: '3C' },
            mia: { booking: 'hb2c6d', givenName: 'Mia', familyName: 'Weber', type: 'child', seat: '3D' }
        } },
        { binding: 'segments', dataset: n('reservation', 'sample-segments'), model: n('reservation', 'segment'), records: {
            sg1: { booking: 'qx7k2m', departure: 'na402', number: 'NA 402', fromCode: 'YUL', toCode: 'YYZ',
                departsAt: '2026-12-04T07:00:00Z', fareClass: 'standard', sequence: 1, amount: 415.2 },
            sg2: { booking: 'qx7k2m', departure: 'na611', number: 'NA 611', fromCode: 'YYZ', toCode: 'YVR',
                departsAt: '2026-12-04T16:30:00Z', fareClass: 'standard', sequence: 2, amount: 680.4 },
            sg3: { booking: 'lp4n8r', departure: 'na408', number: 'NA 408', fromCode: 'YUL', toCode: 'YYZ',
                departsAt: '2026-12-04T13:00:00Z', fareClass: 'standard', sequence: 1, amount: 207.6 },
            sg4: { booking: 'hb2c6d', departure: 'cr2150', number: 'CR 2150', fromCode: 'BOS', toCode: 'NYP',
                departsAt: '2026-12-04T15:05:00Z', sequence: 1, amount: 1240 },
            sg5: { booking: 'tz9w3a', departure: 'na402', number: 'NA 402', fromCode: 'YUL', toCode: 'YYZ',
                departsAt: '2026-12-04T07:00:00Z', fareClass: 'basic', sequence: 1, amount: 130.2 }
        } }
    ],
    logic: [{ name: n('reservation', 'logic'), needs: { bookings: { model: booking },
        segments: { model: n('reservation', 'segment') } }, units: rules({
        bookingFlow: statusFlow('bookings', transitions(['held', 'ticketed', 'checkedIn', 'flown'],
            { held: ['cancelled'], ticketed: ['cancelled'] })),
        locatorUnique: unique('bookings', 'locator', 'bookings: the record locator is taken'),
        ticketedOn: stampOn('bookings', 'ticketed', 'ticketedOn'),
        ...sumInto('bookings', 'total', 'segments', 'amount', 'booking')
    }) }],
    components: [{ name: n('reservation', 'booking-card'), summary: 'A booking on a card: locator, contact, legs and total',
        category: 'content', purposes: ['booking card', 'my trip at a glance', 'booking confirmation summary'],
        tree: { component: 'card', _title: 'QX7K2M', _subtitle: 'Maya Lindqvist, 2 passengers', children: {
            route: { component: 'text', _text: 'Montréal to Toronto to Vancouver, 4 December' },
            total: stat('Total', 1095.6, { format: 'currency', currency: 'CAD' }) } },
        exposes: [{ path: '_title', description: 'The record locator' },
            { path: '_subtitle', description: 'The contact and passengers' },
            { path: 'children.route._text', description: 'The legs of the trip' },
            { path: 'children.total.value', description: 'The total' }] }],
    patterns: [
        { name: n('reservation', 'booking-list'), summary: 'Every booking with its locator, contact, status and total',
            purposes: ['list of bookings', 'held bookings to ticket', 'bookings by status'],
            ...tableScreen({ phone: 2, id: 'bookings', title: 'Bookings', records: '$.data.bookings', add: 'New booking',
                cols: { locator: 'Locator', status: coded('Status', 'status', BOOKING_STATUS), contactName: 'Contact',
                    passengers: ['Passengers', 'passengers', { align: 'end' }],
                    total: ['Total', 'total', { format: 'currency', currency: 'CAD', align: 'end' }], bookedOn: 'Booked' } }) },
        { name: n('reservation', 'trip'), summary: 'A booking’s itinerary as a timeline beside its passengers',
            purposes: ['my trip', 'itinerary of a booking', 'passengers and seats'],
            tree: { component: 'panel', '<-_title': '$.data.bookings.qx7k2m.locator', layout: grid(3), children: {
                about: section('Booking', {
                    terms: terms('$.data.bookings.qx7k2m', { contactName: 'Contact',
                        status: codedTerm('Status', BOOKING_STATUS), bookedOn: ['Booked', { format: 'date' }],
                        total: ['Total', { format: 'currency', currency: 'CAD' }] }),
                    itinerary: timeline('Itinerary', {
                        sg1: { title: 'NA 402, Montréal to Toronto', time: 'Dec 4, 07:00', text: 'Standard, seats 12A and 12B.' },
                        sg2: { title: 'NA 611, Toronto to Vancouver', time: 'Dec 4, 16:30', text: 'Standard, gate D31.' } }) }),
                people: section('Passengers', { table: miniTable('$.data.passengers', { givenName: 'Given name',
                    familyName: 'Family name', type: ['Type', { options: options(PAX_TYPE) }], seat: ['Seat', { align: 'end' }] },
                    { where: { booking: 'qx7k2m' } }) },
                    { placement: { span: 2 } })
            } },
            params: { booking: path('$.data.bookings.qx7k2m', ['children.about.children.terms.<-record'], 'The booking'),
                passengers: path('$.data.passengers', ['children.people.children.table.<-items'], 'The passengers') },
            slots: {} },
        { name: n('reservation', 'book-trip'), summary: 'Book a trip in steps: search, fare, passengers and payment',
            purposes: ['book a flight', 'enter passenger details', 'booking wizard'],
            tree: { component: 'panel', _title: 'Book a trip', layout: grid(3), children: {
                steps: stepper({ search: 'Search', fare: 'Fare', passengers: 'Passengers', pay: 'Payment' }, 'passengers',
                    ['search', 'fare']),
                form: { component: 'form', placement: { span: 2 }, layout: grid(2), children: {
                    givenName: { component: 'textField', _label: 'Given name', required: true },
                    familyName: { component: 'textField', _label: 'Family name', required: true },
                    birthDate: { component: 'dateField', _label: 'Birth date' },
                    type: { component: 'selectField', _label: 'Type', value: 'adult', options: options(PAX_TYPE) },
                    document: { component: 'textField', placement: { span: 2 }, _label: 'Passport or ID number' }
                }, actions: ok('Continue') }
            } },
            params: { title: str('Book a trip', ['_title'], 'The heading') },
            slots: { fields: { path: 'children.form.children', description: 'The fields of the current step' } } },
        { name: n('reservation', 'booking-board'), summary: 'Bookings in a column per status, from held to travelled',
            purposes: ['booking board', 'bookings to ticket', 'check-in status of bookings'],
            tree: { component: 'panel', _title: 'Bookings', children: {
                board: board('$.data.bookings', 'status', BOOKING_STATUS, { '<-_title': '$row.locator',
                    '<-_subtitle': '$row.contactName' }, { labelField: 'locator' }) } },
            params: { title: str('Bookings', ['_title'], 'The heading'),
                bookings: path('$.data.bookings', ['children.board.<-records'], 'The bookings') },
            slots: {} }
    ]
});

export const bundles = [carrier_, route_, fare_, reservation_];
