// The `industry.hospitality` vertical (statenet-library.md, "`industry`"): rooms with their types and housekeeping,
// guest stays and the charges on their folios, restaurant tables and menus, and reservations of rooms and tables.
import { vertical, F, values, b, PARTY, PLACE, rules, ok, grid, section, terms, options, tableScreen, statusFlow,
    transitions, datesOrdered, str, path, money, currency, keep, unique, stampOn, stat, stats, cardGrid,
    coded, codedTerm, board, calendar, timeline, miniTable, sumInto } from './shared.mjs';

const { n, bundle } = vertical('hospitality');
const room = n('room', 'room');
const roomType = n('room', 'room-type');
const stay = n('stay', 'guest-stay');
const folioCharge = n('stay', 'folio-charge');
const diningTable = n('dining', 'restaurant-table');
const menu = n('dining', 'menu');

// ---- room
const HOUSEKEEPING = { clean: 'Clean', dirty: 'Dirty', inspected: 'Inspected', outOfOrder: 'Out of order' };
const OCCUPANCY = { vacant: 'Vacant', occupied: 'Occupied', dueOut: 'Due out' };
const BED = { king: 'King', queen: 'Queen', twin: 'Twin', double: 'Double', sofaBed: 'Sofa bed' };
const room_ = bundle('room', {
    title: 'Rooms',
    sources: ['HTNG and OpenTravel hotel messages (ideas)', 'AHLEI housekeeping room status codes (ideas)'],
    references: [
        { name: n('room', 'housekeeping-status'), summary: 'Whether a room is ready for a guest',
            values: values(HOUSEKEEPING) },
        { name: n('room', 'occupancy'), summary: 'Whether a guest is in a room', values: values(OCCUPANCY) },
        { name: n('room', 'bed-type'), summary: 'Kinds of bed a room has', values: values(BED) }
    ],
    models: [
        { name: roomType, summary: 'A kind of room: its beds, how many guests it sleeps and its rack rate',
            purposes: ['room types', 'rack rates of rooms', 'suites and doubles'],
            fields: { code: F.str('Code', { required: true }), name: F.str('Name', { required: true }),
                bed: F.code(n('room', 'bed-type'), 'Bed', { default: 'queen' }),
                sleeps: F.int('Sleeps', { default: 2, validators: { range: { min: 1 } } }),
                rackRate: money('Rack rate', { default: 0 }), currency: currency(), description: F.str('Description') } },
        { name: room, extends: PLACE, summary: 'A room of a hotel: its number, type, floor and housekeeping status',
            purposes: ['hotel rooms', 'rooms to clean', 'room status board', 'which rooms are free'],
            fields: { number: F.str('Room number', { required: true }), roomType: F.ref(roomType, 'Room type'),
                floor: F.int('Floor'),
                housekeeping: F.code(n('room', 'housekeeping-status'), 'Housekeeping', { default: 'clean' }),
                occupancy: F.code(n('room', 'occupancy'), 'Occupancy', { default: 'vacant' }),
                attendant: F.str('Attendant'), cleanedOn: F.date('Last cleaned') } },
        { name: n('room', 'housekeeping-task'), summary: 'A cleaning or inspection of a room by an attendant',
            purposes: ['housekeeping tasks', 'rooms assigned to an attendant', 'inspections done today'],
            fields: { room: F.ref(room, 'Room', { required: true }), on: F.date('On', { required: true }),
                attendant: F.str('Attendant'), kind: F.str('Task'), done: F.bool('Done', { default: false }),
                minutes: F.int('Minutes') } }
    ],
    data: [
        { binding: 'roomTypes', dataset: n('room', 'sample-room-types'), model: roomType, records: {
            kng: { code: 'KNG', name: 'King room', bed: 'king', sleeps: 2, rackRate: 229, currency: 'usd',
                description: 'A king bed and a desk by the window.' },
            dbl: { code: 'DBL', name: 'Double queen', bed: 'queen', sleeps: 4, rackRate: 259, currency: 'usd' },
            ste: { code: 'STE', name: 'Harbor suite', bed: 'king', sleeps: 3, rackRate: 489, currency: 'usd',
                description: 'A living room and a view of the harbor.' }
        } },
        { binding: 'rooms', dataset: n('room', 'sample-rooms'), model: room, records: {
            r301: { name: 'Room 301', placeType: 'room', number: '301', roomType: 'kng', floor: 3, housekeeping: 'clean',
                occupancy: 'occupied', attendant: 'Rosa' },
            r302: { name: 'Room 302', placeType: 'room', number: '302', roomType: 'dbl', floor: 3, housekeeping: 'dirty',
                occupancy: 'dueOut', attendant: 'Rosa' },
            r303: { name: 'Room 303', placeType: 'room', number: '303', roomType: 'kng', floor: 3,
                housekeeping: 'inspected', occupancy: 'vacant', attendant: 'Rosa', cleanedOn: '2026-12-04' },
            r401: { name: 'Room 401', placeType: 'room', number: '401', roomType: 'ste', floor: 4, housekeeping: 'dirty',
                occupancy: 'vacant', attendant: 'Tomás' },
            r402: { name: 'Room 402', placeType: 'room', number: '402', roomType: 'dbl', floor: 4,
                housekeeping: 'outOfOrder', occupancy: 'vacant', attendant: 'Tomás' }
        } },
        { binding: 'housekeepingTasks', dataset: n('room', 'sample-housekeeping-tasks'), model: n('room', 'housekeeping-task'),
            records: {
            hk1: { room: 'r303', on: '2026-12-04', attendant: 'Rosa', kind: 'Departure clean', done: true, minutes: 35 },
            hk2: { room: 'r302', on: '2026-12-04', attendant: 'Rosa', kind: 'Departure clean' },
            hk3: { room: 'r401', on: '2026-12-04', attendant: 'Tomás', kind: 'Deep clean' },
            hk4: { room: 'r301', on: '2026-12-04', attendant: 'Rosa', kind: 'Stay-over tidy', done: true, minutes: 15 }
        } }
    ],
    logic: [{ name: n('room', 'logic'), needs: { rooms: { model: room } }, units: rules({
        housekeepingFlow: statusFlow('rooms', transitions(['dirty', 'clean', 'inspected', 'dirty'],
            { clean: ['dirty'], dirty: ['outOfOrder'], outOfOrder: ['dirty'] }), 'housekeeping'),
        numberUnique: unique('rooms', 'number', 'rooms: the room number is taken'),
        cleanedOn: { when: { path: '$.data.rooms.{id}.housekeeping', is: 'clean' },
            do: [{ command: 'set', target: '$.data.rooms.{id}.cleanedOn', value: '{{ today() }}' }] },
        notLetOutOfOrder: { when: { path: '$.data.rooms.{id}.occupancy', is: 'occupied',
            if: "$.data.rooms.{id}.housekeeping === 'outOfOrder'" },
            do: [{ command: 'reject', reason: 'rooms: a room out of order cannot be let' }] }
    }) }],
    patterns: [
        { name: n('room', 'room-list'), summary: 'Every room with its type, floor, housekeeping and occupancy',
            purposes: ['list of rooms', 'rooms by floor', 'room status list'],
            ...tableScreen({ phone: 2, id: 'rooms', title: 'Rooms', records: '$.data.rooms', add: 'New room',
                cols: { number: 'Room', housekeeping: coded('Housekeeping', 'housekeeping', HOUSEKEEPING),
                    occupancy: coded('Occupancy', 'occupancy', OCCUPANCY), floor: ['Floor', 'floor', { align: 'end' }],
                    attendant: 'Attendant' } }) },
        { name: n('room', 'housekeeping-board'), summary: 'Rooms in a column per housekeeping status, for attendants',
            purposes: ['housekeeping board', 'rooms to clean today', 'ready rooms'],
            tree: { component: 'panel', _title: 'Housekeeping', children: {
                totals: stats({ dirty: stat('To clean', 2), ready: stat('Ready', 2), ooo: stat('Out of order', 1) }),
                board: board('$.data.rooms', 'housekeeping', HOUSEKEEPING, { '<-_title': '$row.name',
                    '<-_subtitle': '$row.attendant' }, { labelField: 'name' }) } },
            params: { title: str('Housekeeping', ['_title'], 'The heading'),
                rooms: path('$.data.rooms', ['children.board.<-records'], 'The rooms') },
            slots: {} },
        { name: n('room', 'room-detail'), summary: 'One room: its type and status beside its housekeeping tasks',
            purposes: ['room detail', 'history of a room', 'set a room clean'],
            tree: { component: 'panel', '<-_title': '$.data.rooms.r302.name', layout: grid(3), children: {
                about: section('Room', {
                    terms: terms('$.data.rooms.r302', { number: 'Number', floor: 'Floor',
                        housekeeping: codedTerm('Housekeeping', HOUSEKEEPING), occupancy: codedTerm('Occupancy', OCCUPANCY),
                        attendant: 'Attendant' }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        clean: { component: 'button', icon: 'circle-check', _title: 'Mark clean' } } } }),
                tasks: section('Tasks', { table: miniTable('$.data.housekeepingTasks', { kind: 'Task', on: 'On',
                    attendant: ['Attendant', { hideBelow: 'sm' }], done: ['Done', { align: 'end' }] }, { where: { room: 'r302' } }) },
                    { placement: { span: 2 } })
            } },
            params: { room: path('$.data.rooms.r302', ['children.about.children.terms.<-record'], 'The room shown') },
            slots: {} },
        { name: n('room', 'room-types'), summary: 'The room types as cards with beds, sleeps and rack rate',
            purposes: ['room types overview', 'compare rooms', 'rates by room type'],
            tree: { component: 'panel', _title: 'Room types', children: {
                cards: cardGrid('$.data.roomTypes', { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.code',
                    children: { text: { component: 'text', '<-_text': '$row.description', truncate: 2 },
                        terms: terms('$row', { bed: codedTerm('Bed', BED), sleeps: 'Sleeps',
                            rackRate: ['Rack rate', { format: 'currency', currency: 'USD' }] }) } })
            } },
            params: { title: str('Room types', ['_title'], 'The heading'),
                types: path('$.data.roomTypes', ['children.cards.<-records'], 'The room types') },
            slots: {} }
    ]
});

// ---- stay
const STAY_STATUS = { expected: 'Expected', inHouse: 'In house', checkedOut: 'Checked out', noShow: 'No show',
    cancelled: 'Cancelled' };
const CHARGE_KIND = { room: 'Room', food: 'Food and drink', minibar: 'Minibar', spa: 'Spa', parking: 'Parking',
    tax: 'Tax', other: 'Other' };
const stay_ = bundle('stay', {
    title: 'Guest stays',
    sources: ['OpenTravel hotel stay and folio messages (ideas)', 'USALI departmental revenue (charge kinds, ideas)'],
    references: [
        { name: n('stay', 'stay-status'), summary: 'Where a guest’s stay is', values: values(STAY_STATUS) },
        { name: n('stay', 'charge-kind'), summary: 'What a folio charge is for', values: values(CHARGE_KIND) }
    ],
    models: [
        { name: stay, summary: 'A guest’s stay in a room: arrival, departure, guests and the folio balance',
            purposes: ['guests in house', 'arrivals and departures', 'check in a guest', 'folio balance'],
            fields: { confirmation: F.str('Confirmation', { required: true }), guest: F.ref(PARTY, 'Guest'),
                guestName: F.str('Guest name', { required: true }),
                email: F.str('Email', { sensitive: true, description: 'Personal data: kept on the authority' }),
                room: F.ref(room, 'Room'), roomNumber: F.str('Room number'),
                arrival: F.date('Arrival', { required: true }), departure: F.date('Departure', { required: true }),
                guests: F.int('Guests', { default: 1, validators: { range: { min: 1 } } }),
                status: F.code(n('stay', 'stay-status'), 'Status', { default: 'expected' }),
                checkedInAt: F.dt('Checked in'), balance: money('Folio balance', { default: 0 }), currency: currency(),
                invoice: F.ref(b('invoice', 'invoice'), 'Invoice', { description: 'The invoice the folio was settled on' }) } },
        { name: folioCharge, summary: 'A charge posted to a stay’s folio: room night, meal, minibar or tax',
            purposes: ['folio charges', 'post a charge to a room', 'what a guest spent'],
            fields: { stay: F.ref(stay, 'Stay', { required: true }), postedOn: F.date('Posted', { required: true }),
                kind: F.code(n('stay', 'charge-kind'), 'Kind', { required: true }),
                description: F.str('Description', { required: true }),
                quantity: F.num('Quantity', { default: 1 }), unitPrice: F.num('Unit price', { default: 0 }),
                amount: F.num('Amount', { default: 0 }), tax: F.num('Tax', { default: 0 }),
                total: F.num('Total', { default: 0, description: 'Amount and tax, kept by the logic' }) } },
        { name: n('stay', 'folio-summary'), summary: 'A stay joined with its room: guest, room, type, dates and folio balance',
            purposes: ['guest folio summary', 'stays with their room type', 'balance of a guest in house'],
            composes: { stay: { model: stay, dataset: n('stay', 'sample-stays') },
                room: { model: room, dataset: n('room', 'sample-rooms'), join: 'stay.room' },
                roomType: { model: roomType, dataset: n('room', 'sample-room-types'), join: 'room.roomType' } },
            fields: { confirmation: { ...F.str('Confirmation'), from: 'stay.confirmation' },
                guestName: { ...F.str('Guest'), from: 'stay.guestName' }, roomNumber: { ...F.str('Room'), from: 'room.number' },
                roomType: { ...F.str('Room type'), from: 'roomType.name' }, arrival: { ...F.date('Arrival'), from: 'stay.arrival' },
                departure: { ...F.date('Departure'), from: 'stay.departure' }, status: { ...F.str('Status'), from: 'stay.status' },
                balance: { ...F.num('Balance'), from: 'stay.balance' } } }
    ],
    lenses: [{ name: n('stay', 'charge-to-invoice-item'),
        summary: 'A folio charge as an invoice line: what was charged, how many and for how much', from: folioCharge,
        to: b('invoice', 'invoice-item'),
        operations: { source: { op: 'add', field: 'source', default: 'folioCharge' },
            dropStay: { op: 'remove', field: 'stay' }, dropPosted: { op: 'remove', field: 'postedOn' },
            dropKind: { op: 'remove', field: 'kind' }, dropTotal: { op: 'remove', field: 'total' } } }],
    data: [
        { binding: 'stays', dataset: n('stay', 'sample-stays'), model: stay, records: {
            hx4410: { confirmation: 'HX-4410', guestName: 'Maya Lindqvist', room: 'r301', roomNumber: '301',
                arrival: '2026-12-02', departure: '2026-12-06', guests: 2, status: 'inHouse',
                checkedInAt: '2026-12-02T15:20:00Z', balance: 722.6, currency: 'usd' },
            hx4402: { confirmation: 'HX-4402', guestName: 'Omar Haddad', room: 'r302', roomNumber: '302',
                arrival: '2026-12-01', departure: '2026-12-04', guests: 3, status: 'inHouse',
                checkedInAt: '2026-12-01T17:05:00Z', balance: 98, currency: 'usd' },
            hx4421: { confirmation: 'HX-4421', guestName: 'Grace Kim', room: 'r401', roomNumber: '401',
                arrival: '2026-12-04', departure: '2026-12-07', guests: 2, status: 'expected', currency: 'usd' },
            hx4388: { confirmation: 'HX-4388', guestName: 'Lukas Weber', room: 'r303', roomNumber: '303',
                arrival: '2026-11-29', departure: '2026-12-03', guests: 1, status: 'checkedOut',
                checkedInAt: '2026-11-29T14:00:00Z', balance: 0, currency: 'usd' }
        } },
        { binding: 'folioCharges', dataset: n('stay', 'sample-folio-charges'), model: folioCharge, records: {
            fc1: { stay: 'hx4410', postedOn: '2026-12-02', kind: 'room', description: 'Room night, King room', quantity: 1,
                unitPrice: 229, amount: 229, tax: 33.2, total: 262.2 },
            fc2: { stay: 'hx4410', postedOn: '2026-12-03', kind: 'room', description: 'Room night, King room', quantity: 1,
                unitPrice: 229, amount: 229, tax: 33.2, total: 262.2 },
            fc3: { stay: 'hx4410', postedOn: '2026-12-03', kind: 'food', description: 'Dinner, Harbor Grill', quantity: 1,
                unitPrice: 164, amount: 164, tax: 14.6, total: 178.6 },
            fc4: { stay: 'hx4410', postedOn: '2026-12-03', kind: 'minibar', description: 'Sparkling water', quantity: 3,
                unitPrice: 6, amount: 18, tax: 1.6, total: 19.6 },
            fc5: { stay: 'hx4402', postedOn: '2026-12-02', kind: 'parking', description: 'Valet parking', quantity: 2,
                unitPrice: 45, amount: 90, tax: 8, total: 98 }
        } }
    ],
    logic: [{ name: n('stay', 'logic'), needs: { stays: { model: stay }, folioCharges: { model: folioCharge } },
        units: rules({
        stayFlow: statusFlow('stays', transitions(['expected', 'inHouse', 'checkedOut'],
            { expected: ['noShow', 'cancelled'] })),
        confirmationUnique: unique('stays', 'confirmation', 'stays: the confirmation number is taken'),
        ...datesOrdered('stays', 'arrival', 'departure'),
        ...keep('folioCharges', 'amount', 'round(coalesce($.data.folioCharges.{id}.quantity, 0) * '
            + 'coalesce($.data.folioCharges.{id}.unitPrice, 0), 2)', ['quantity', 'unitPrice']),
        ...keep('folioCharges', 'total', 'round(coalesce($.data.folioCharges.{id}.amount, 0) + '
            + 'coalesce($.data.folioCharges.{id}.tax, 0), 2)', ['amount', 'tax']),
        ...sumInto('stays', 'balance', 'folioCharges', 'total', 'stay'),
        settledBeforeCheckout: { when: { path: '$.data.stays.{id}.status', is: 'checkedOut',
            if: '$.data.stays.{id}.balance > 0' },
            do: [{ command: 'reject', reason: 'stays: settle the folio before check-out' }] }
    }) }],
    components: [{ name: n('stay', 'guest-folio-card'), summary: 'A guest in house on a card: room, dates and folio balance',
        category: 'content', purposes: ['guest folio card', 'guest at the front desk', 'room and balance of a guest'],
        tree: { component: 'card', _title: 'Maya Lindqvist', _subtitle: 'Room 301, King room', children: {
            dates: { component: 'text', muted: true, _text: '2 to 6 December 2026, 2 guests' },
            balance: stat('Folio balance', 722.6, { format: 'currency', currency: 'USD' }) } },
        exposes: [{ path: '_title', description: 'The guest' }, { path: '_subtitle', description: 'The room and its type' },
            { path: 'children.dates._text', description: 'The dates and guests of the stay' },
            { path: 'children.balance.value', description: 'The folio balance' }] }],
    patterns: [
        { name: n('stay', 'stay-list'), summary: 'Every stay with its guest, room, dates and status',
            purposes: ['list of stays', 'arrivals today', 'guests in house'],
            ...tableScreen({ phone: 2, id: 'stays', title: 'Stays', records: '$.data.stays', add: 'New stay',
                cols: { guestName: 'Guest', status: coded('Status', 'status', STAY_STATUS), roomNumber: 'Room',
                    arrival: 'Arrival', departure: 'Departure', guests: ['Guests', 'guests', { align: 'end' }] } }) },
        { name: n('stay', 'folio'), summary: 'A stay’s guest and dates beside the charges on its folio',
            purposes: ['guest folio', 'charges of a stay', 'settle the bill at check-out'],
            tree: { component: 'panel', '<-_title': '$.data.stays.hx4410.guestName', layout: grid(3), children: {
                stay: section('Stay', {
                    terms: terms('$.data.stays.hx4410', { confirmation: 'Confirmation', roomNumber: 'Room',
                        arrival: ['Arrival', { format: 'date' }], departure: ['Departure', { format: 'date' }],
                        status: codedTerm('Status', STAY_STATUS),
                        balance: ['Balance', { format: 'currency', currency: 'USD' }] }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        post: { component: 'button', variant: 'soft', icon: 'plus', _title: 'Post charge' },
                        settle: { component: 'button', icon: 'check', _title: 'Settle' } } } }),
                charges: section('Folio', { table: miniTable('$.data.folioCharges', { description: 'Charge',
                    postedOn: ['Posted', { hideBelow: 'sm' }], kind: ['Kind', { options: options(CHARGE_KIND),
                        hideBelow: 'sm' }],
                    total: ['Total', { format: 'currency', currency: 'USD', align: 'end' }] }, { where: { stay: 'hx4410' } }) },
                    { placement: { span: 2 } })
            } },
            params: { stay: path('$.data.stays.hx4410', ['children.stay.children.terms.<-record'], 'The stay shown'),
                charges: path('$.data.folioCharges', ['children.charges.children.table.<-items'], 'The folio’s charges') },
            slots: {} },
        { name: n('stay', 'check-in'), summary: 'Check a guest in: confirm details, assign a room, take a card',
            purposes: ['check in a guest', 'front desk arrival', 'assign a room'],
            tree: { component: 'panel', _title: 'Check in', layout: grid(3), children: {
                steps: { component: 'stepper', orientation: 'vertical', active: 'room', completed: ['guest'],
                    steps: { guest: { _label: 'Guest' }, room: { _label: 'Room' }, payment: { _label: 'Payment' },
                        keys: { _label: 'Keys' } } },
                form: { component: 'form', placement: { span: 2 }, layout: grid(2), children: {
                    guest: { component: 'textField', placement: { span: 2 }, _label: 'Guest',
                        '<-value': '$.data.stays.hx4421.guestName' },
                    room: { component: 'selectField', _label: 'Room', value: 'r401',
                        options: options({ r401: '401, Harbor suite', r303: '303, King room' }) },
                    guests: { component: 'numberField', _label: 'Guests', '<-value': '$.data.stays.hx4421.guests' }
                }, actions: ok('Continue') }
            } },
            params: { title: str('Check in', ['_title'], 'The heading'),
                stay: path('$.data.stays.hx4421', ['children.form.children.guest.<-value'], 'The arriving stay') },
            slots: { fields: { path: 'children.form.children', description: 'The fields of the current step' } } }
    ]
});

// ---- dining
const TABLE_STATUS = { free: 'Free', seated: 'Seated', reserved: 'Reserved', cleaning: 'Being cleared' };
const COURSE = { starter: 'Starter', main: 'Main', dessert: 'Dessert', drink: 'Drink', side: 'Side' };
const dining_ = bundle('dining', {
    title: 'Dining',
    sources: ['schema.org Menu, MenuSection and MenuItem (ideas)', 'EU Regulation 1169/2011 allergens (ideas)'],
    references: [
        { name: n('dining', 'table-status'), summary: 'Whether a table is free, taken or held', values: values(TABLE_STATUS) },
        { name: n('dining', 'course'), summary: 'Where a dish comes in a meal', values: values(COURSE) }
    ],
    models: [
        { name: diningTable, summary: 'A table of a restaurant: its number, seats, area and status',
            purposes: ['restaurant tables', 'floor plan of tables', 'free tables now'],
            fields: { number: F.str('Table', { required: true }), seats: F.int('Seats', { default: 2,
                validators: { range: { min: 1 } } }), area: F.str('Area'),
                status: F.code(n('dining', 'table-status'), 'Status', { default: 'free' }),
                server: F.str('Server') } },
        { name: menu, summary: 'A menu of a restaurant and when it is served',
            purposes: ['menus', 'lunch and dinner menus', 'when a menu is served'],
            fields: { name: F.str('Name', { required: true }), servedFrom: F.str('Served from'),
                servedUntil: F.str('Served until'), active: F.bool('Active', { default: true }) } },
        { name: n('dining', 'menu-item'), summary: 'A dish or drink on a menu: its course, price and allergens',
            purposes: ['menu items', 'dishes and prices', 'allergens of a dish', 'sold out dishes'],
            fields: { menu: F.ref(menu, 'Menu', { required: true }), name: F.str('Name', { required: true }),
                course: F.code(n('dining', 'course'), 'Course', { required: true }), description: F.str('Description'),
                price: money('Price', { default: 0 }), currency: currency(), allergens: F.arr('Allergens'),
                vegetarian: F.bool('Vegetarian', { default: false }), available: F.bool('Available', { default: true }),
                product: F.ref(b('product', 'product'), 'Product') } }
    ],
    data: [
        { binding: 'diningTables', dataset: n('dining', 'sample-tables'), model: diningTable, records: {
            t1: { number: 'T1', seats: 2, area: 'Window', status: 'seated', server: 'Ines' },
            t2: { number: 'T2', seats: 2, area: 'Window', status: 'free' },
            t3: { number: 'T3', seats: 4, area: 'Main room', status: 'reserved', server: 'Ines' },
            t4: { number: 'T4', seats: 6, area: 'Main room', status: 'cleaning' },
            terrace: { number: 'P1', seats: 8, area: 'Private room', status: 'reserved', server: 'Jon' }
        } },
        { binding: 'menus', dataset: n('dining', 'sample-menus'), model: menu, records: {
            lunch: { name: 'Lunch', servedFrom: '12:00', servedUntil: '15:00', active: true },
            dinner: { name: 'Dinner', servedFrom: '18:00', servedUntil: '22:30', active: true }
        } },
        { binding: 'menuItems', dataset: n('dining', 'sample-menu-items'), model: n('dining', 'menu-item'), records: {
            chowder: { menu: 'dinner', name: 'Clam chowder', course: 'starter', price: 14, currency: 'usd',
                allergens: ['molluscs', 'milk'], description: 'Littlenecks, potato and smoked bacon.' },
            beetSalad: { menu: 'lunch', name: 'Roast beet salad', course: 'starter', price: 12, currency: 'usd',
                allergens: ['nuts'], vegetarian: true },
            halibut: { menu: 'dinner', name: 'Seared halibut', course: 'main', price: 38, currency: 'usd',
                allergens: ['fish'], description: 'Brown butter, capers and greens.' },
            risotto: { menu: 'dinner', name: 'Mushroom risotto', course: 'main', price: 27, currency: 'usd',
                allergens: ['milk'], vegetarian: true, available: false },
            tart: { menu: 'dinner', name: 'Apple tart', course: 'dessert', price: 11, currency: 'usd',
                allergens: ['gluten', 'eggs', 'milk'], vegetarian: true }
        } }
    ],
    logic: [{ name: n('dining', 'logic'), needs: { diningTables: { model: diningTable },
        menuItems: { model: n('dining', 'menu-item') } }, units: rules({
        tableFlow: statusFlow('diningTables', transitions(['free', 'seated', 'cleaning', 'free'],
            { free: ['reserved'], reserved: ['seated', 'free'] })),
        tableUnique: unique('diningTables', 'number', 'diningTables: the table number is taken'),
        priceNotNegative: { when: { path: '$.data.menuItems.{id}.price', if: '$trigger < 0' },
            do: [{ command: 'reject', reason: 'menuItems: a price cannot be below zero' }] }
    }) }],
    patterns: [
        { name: n('dining', 'menu-list'), summary: 'Every dish with its course, price and whether it is available',
            purposes: ['list of dishes', 'edit menu prices', 'sold out dishes'],
            ...tableScreen({ phone: 2, id: 'menuItems', title: 'Menu items', records: '$.data.menuItems', add: 'New dish',
                cols: { name: 'Dish', price: ['Price', 'price', { format: 'currency', currency: 'USD', align: 'end' }],
                    course: coded('Course', 'course', COURSE), available: 'Available', vegetarian: 'Vegetarian' } }) },
        { name: n('dining', 'menu-card'), summary: 'A menu as cards of dishes with description, price and allergens',
            purposes: ['restaurant menu', 'what is on the menu tonight', 'menu for guests'],
            tree: { component: 'panel', _title: 'Dinner', children: {
                courses: { component: 'segmented', _label: 'Course', value: 'all',
                    options: options({ all: 'All', starter: 'Starters', main: 'Mains', dessert: 'Desserts' }) },
                dishes: cardGrid('$.data.menuItems', { component: 'card', '<-_title': '$row.name', children: {
                    text: { component: 'text', '<-_text': '$row.description', truncate: 2 },
                    terms: terms('$row', { course: codedTerm('Course', COURSE),
                        price: ['Price', { format: 'currency', currency: 'USD' }] }) } })
            } },
            params: { title: str('Dinner', ['_title'], 'The heading'),
                items: path('$.data.menuItems', ['children.dishes.<-records'], 'The dishes') },
            slots: {} },
        { name: n('dining', 'floor-board'), summary: 'Tables in a column per status, for the host stand',
            purposes: ['host stand', 'table status board', 'seat a party'],
            tree: { component: 'panel', _title: 'Floor', children: {
                totals: stats({ free: stat('Free', 1), seated: stat('Seated', 1), covers: stat('Seats in use', 2) }),
                board: board('$.data.diningTables', 'status', TABLE_STATUS, { '<-_title': '$row.number',
                    '<-_subtitle': '$row.area' }, { labelField: 'number' }) } },
            params: { title: str('Floor', ['_title'], 'The heading'),
                tables: path('$.data.diningTables', ['children.board.<-records'], 'The tables') },
            slots: {} }
    ]
});

// ---- reservation
const RES_STATUS = { requested: 'Requested', confirmed: 'Confirmed', seated: 'Arrived', completed: 'Completed',
    cancelled: 'Cancelled', noShow: 'No show' };
const RES_KIND = { room: 'Room', table: 'Table' };
const SOURCE = { direct: 'Direct', phone: 'Phone', web: 'Website', agency: 'Travel agency', walkIn: 'Walk-in' };
const reservation_ = bundle('reservation', {
    title: 'Reservations',
    sources: ['OpenTravel HotelRes messages (ideas)', 'schema.org LodgingReservation and FoodEstablishmentReservation (ideas)'],
    references: [
        { name: n('reservation', 'reservation-status'), summary: 'Where a reservation is', values: values(RES_STATUS) },
        { name: n('reservation', 'reservation-kind'), summary: 'What is reserved', values: values(RES_KIND) },
        { name: n('reservation', 'booking-source'), summary: 'How a reservation came in', values: values(SOURCE) }
    ],
    models: [
        { name: n('reservation', 'reservation'), summary: 'A held room or table: who, when, for how many and from where',
            purposes: ['reservations', 'book a room or a table', 'bookings by date', 'no shows'],
            fields: { number: F.str('Number', { required: true }),
                kind: F.code(n('reservation', 'reservation-kind'), 'Kind', { required: true }),
                guest: F.ref(PARTY, 'Guest'), guestName: F.str('Guest name', { required: true }),
                phone: F.str('Phone', { sensitive: true, description: 'Personal data: kept on the authority' }),
                fromDate: F.date('From', { required: true }), thruDate: F.date('Until'), time: F.str('Time'),
                party: F.int('Party size', { default: 2, validators: { range: { min: 1 } } }),
                status: F.code(n('reservation', 'reservation-status'), 'Status', { default: 'requested' }),
                source: F.code(n('reservation', 'booking-source'), 'Source', { default: 'direct' }),
                deposit: money('Deposit', { default: 0 }), note: F.str('Note'), confirmedOn: F.date('Confirmed on') },
            subtypes: {
                roomReservation: { summary: 'A room held for nights', fields: { roomType: F.ref(roomType, 'Room type'),
                    rooms: F.int('Rooms', { default: 1 }), rate: money('Nightly rate') } },
                tableReservation: { summary: 'A table held for a meal', fields: {
                    table: F.ref(diningTable, 'Table'), occasion: F.str('Occasion') } }
            } }
    ],
    data: [
        { binding: 'reservations', dataset: n('reservation', 'sample-reservations'), model: n('reservation', 'reservation'),
            records: {
            rv501: { subtype: 'roomReservation', number: 'RV-501', kind: 'room', guestName: 'Grace Kim',
                fromDate: '2026-12-04', thruDate: '2026-12-07', party: 2, status: 'confirmed', source: 'web',
                deposit: 150, roomType: 'ste', rooms: 1, rate: 469, confirmedOn: '2026-11-20' },
            rv502: { subtype: 'roomReservation', number: 'RV-502', kind: 'room', guestName: 'Henrik Olsen',
                fromDate: '2026-12-18', thruDate: '2026-12-22', party: 4, status: 'requested', source: 'agency',
                roomType: 'dbl', rooms: 1, rate: 249 },
            tb310: { subtype: 'tableReservation', number: 'TB-310', kind: 'table', guestName: 'Maya Lindqvist',
                fromDate: '2026-12-04', time: '19:30', party: 2, status: 'confirmed', source: 'phone', table: 't3',
                occasion: 'Anniversary', confirmedOn: '2026-12-02' },
            tb311: { subtype: 'tableReservation', number: 'TB-311', kind: 'table', guestName: 'Northwind team',
                fromDate: '2026-12-11', time: '20:00', party: 8, status: 'confirmed', source: 'direct', table: 'terrace',
                deposit: 200, confirmedOn: '2026-12-01' },
            tb298: { subtype: 'tableReservation', number: 'TB-298', kind: 'table', guestName: 'Sam Ortiz',
                fromDate: '2026-12-01', time: '18:30', party: 3, status: 'noShow', source: 'web' }
        } }
    ],
    logic: [{ name: n('reservation', 'logic'), needs: { reservations: { model: n('reservation', 'reservation') } },
        units: rules({
        reservationFlow: statusFlow('reservations', transitions(['requested', 'confirmed', 'seated', 'completed'],
            { requested: ['cancelled'], confirmed: ['cancelled', 'noShow'] })),
        numberUnique: unique('reservations', 'number', 'reservations: the number is taken'),
        confirmedOn: stampOn('reservations', 'confirmed', 'confirmedOn'),
        ...datesOrdered('reservations')
    }) }],
    patterns: [
        { name: n('reservation', 'reservation-list'), summary: 'Every reservation with its guest, kind, date and status',
            purposes: ['list of reservations', 'bookings to confirm', 'reservations by source'],
            ...tableScreen({ phone: 2, id: 'reservations', title: 'Reservations', records: '$.data.reservations',
                add: 'New reservation', cols: { guestName: 'Guest', status: coded('Status', 'status', RES_STATUS),
                    kind: coded('Kind', 'kind', RES_KIND), fromDate: 'Date', party: ['Party', 'party', { align: 'end' }],
                    source: coded('Source', 'source', SOURCE) } }) },
        { name: n('reservation', 'reservation-calendar'), summary: 'Reservations on a month calendar by their date',
            purposes: ['reservation calendar', 'bookings this month', 'busy nights'],
            tree: { component: 'panel', _title: 'Bookings', children: {
                calendar: calendar('$.data.reservations', 'fromDate', 'guestName', '2026-12-01', { endField: 'thruDate' })
            } },
            params: { title: str('Bookings', ['_title'], 'The heading'),
                reservations: path('$.data.reservations', ['children.calendar.<-records'], 'The reservations') },
            slots: {} },
        { name: n('reservation', 'reservation-detail'), summary: 'One reservation: its guest and dates beside its history',
            purposes: ['reservation detail', 'confirm a booking', 'what happened to a booking'],
            tree: { component: 'panel', '<-_title': '$.data.reservations.rv501.guestName', layout: grid(3), children: {
                about: section('Reservation', {
                    terms: terms('$.data.reservations.rv501', { number: 'Number', kind: codedTerm('Kind', RES_KIND),
                        fromDate: ['From', { format: 'date' }], thruDate: ['Until', { format: 'date' }], party: 'Party',
                        status: codedTerm('Status', RES_STATUS), deposit: ['Deposit', { format: 'currency', currency: 'USD' }] }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        cancel: { component: 'button', variant: 'ghost', icon: 'x', _title: 'Cancel' },
                        confirm: { component: 'button', icon: 'check', _title: 'Confirm' } } } }),
                history: section('History', { timeline: timeline('History', {
                    h1: { title: 'Booked on the website', time: 'Nov 18, 21:04', text: 'Harbor suite, 3 nights.' },
                    h2: { title: 'Deposit taken', time: 'Nov 20, 09:12', text: 'A deposit of $150.' },
                    h3: { title: 'Confirmed', time: 'Nov 20, 09:13', tone: 'success', text: 'Confirmation sent.' } }) },
                    { placement: { span: 2 } })
            } },
            params: { reservation: path('$.data.reservations.rv501', ['children.about.children.terms.<-record'],
                'The reservation shown') },
            slots: {} }
    ]
});

export const bundles = [room_, stay_, dining_, reservation_];
