// The `industry.retail` vertical (statenet-library.md, "`industry`"): storefronts and their hours, shopping carts that
// become orders, the point of sale with its registers and till sessions, and loyalty programs with points and tiers.
import { vertical, F, values, u, b, PARTY, PLACE, rules, ok, grid, section, terms, options, tableScreen, statusFlow,
    transitions, datesOrdered, str, path, money, currency, keep, unique, stampOn, notAbove, stat, stats, cardGrid,
    coded, codedTerm, chart, board, map, miniTable, sumInto } from './shared.mjs';

const { n, bundle } = vertical('retail');
const store = n('storefront', 'store');
const cart = n('cart', 'cart');
const register = n('point-of-sale', 'register');
const tillSession = n('point-of-sale', 'till-session');
const program = n('loyalty', 'program');
const member = n('loyalty', 'member');
const tier = n('loyalty', 'tier');

// ---- storefront
const CHANNEL = { inStore: 'In store', web: 'Web shop', app: 'Mobile app', marketplace: 'Marketplace', phone: 'Phone' };
const STORE_STATUS = { planned: 'Planned', open: 'Open', closedTemporarily: 'Closed for now', closed: 'Closed' };
const FORMAT = { flagship: 'Flagship', standard: 'Standard', outlet: 'Outlet', popUp: 'Pop-up', online: 'Online only' };
const storefront_ = bundle('storefront', {
    title: 'Storefronts',
    sources: ['ARTS Operational Data Model (ideas)', 'schema.org Store and OpeningHoursSpecification (ideas)'],
    references: [
        { name: n('storefront', 'channel'), summary: 'Where customers buy: a store, the web, an app', values: values(CHANNEL) },
        { name: n('storefront', 'store-status'), summary: 'Whether a store trades', values: values(STORE_STATUS) },
        { name: n('storefront', 'store-format'), summary: 'The kind of store', values: values(FORMAT) }
    ],
    models: [
        { name: store, extends: PLACE, summary: 'A shop where a retailer sells: its code, format, manager and status',
            purposes: ['our stores', 'store locations on a map', 'shops by format', 'which stores are open'],
            fields: { code: F.str('Store code', { required: true }),
                format: F.code(n('storefront', 'store-format'), 'Format', { default: 'standard' }),
                status: F.code(n('storefront', 'store-status'), 'Status', { default: 'planned' }),
                manager: F.ref(PARTY, 'Manager'), managerName: F.str('Manager name'),
                phone: F.str('Phone'), openedOn: F.date('Opened on'), floorArea: F.num('Floor area (m²)') } },
        { name: n('storefront', 'opening-hours'), summary: 'When a store opens and closes on a day of the week',
            purposes: ['opening hours', 'when is the shop open', 'store hours by day'],
            fields: { store: F.ref(store, 'Store', { required: true }),
                day: F.code(u('time-period', 'weekday'), 'Day', { required: true }),
                opens: F.str('Opens', { validators: { pattern: '^[0-2][0-9]:[0-5][0-9]$' } }),
                closes: F.str('Closes', { validators: { pattern: '^[0-2][0-9]:[0-5][0-9]$' } }),
                closed: F.bool('Closed all day', { default: false }) } },
        { name: n('storefront', 'store-channel'), summary: 'A sales channel a store serves, with its own address or handle',
            purposes: ['sales channels', 'click and collect stores', 'where we sell online'],
            fields: { store: F.ref(store, 'Store', { required: true }),
                channel: F.code(n('storefront', 'channel'), 'Channel', { required: true }),
                handle: F.str('Address or handle'), pickup: F.bool('Pickup here', { default: false }),
                active: F.bool('Active', { default: true }) } }
    ],
    data: [
        { binding: 'stores', dataset: n('storefront', 'sample-stores'), model: store, records: {
            soho: { name: 'Tide & Timber SoHo', placeType: 'site', code: 'TT-NYC-01', format: 'flagship', status: 'open',
                managerName: 'Dana Park', lat: 40.7233, lng: -74.0030, address: '112 Greene Street, New York',
                openedOn: '2023-04-01', floorArea: 640 },
            brooklyn: { name: 'Tide & Timber Brooklyn', placeType: 'site', code: 'TT-NYC-02', format: 'standard',
                status: 'open', managerName: 'Sam Ortiz', lat: 40.6782, lng: -73.9442, address: '420 Atlantic Avenue',
                openedOn: '2024-09-14', floorArea: 380 },
            outlet: { name: 'Tide & Timber Outlet', placeType: 'site', code: 'TT-NJ-01', format: 'outlet',
                status: 'closedTemporarily', managerName: 'Chen Li', lat: 40.7357, lng: -74.1724,
                address: '9 Market Street, Newark', openedOn: '2025-03-20', floorArea: 900 },
            online: { name: 'Tide & Timber online', placeType: 'site', code: 'TT-WEB', format: 'online', status: 'open',
                managerName: 'Ana Ruiz', openedOn: '2022-11-01' }
        } },
        { binding: 'openingHours', dataset: n('storefront', 'sample-opening-hours'), model: n('storefront', 'opening-hours'),
            records: {
            sohoMon: { store: 'soho', day: 'monday', opens: '10:00', closes: '19:00' },
            sohoSat: { store: 'soho', day: 'saturday', opens: '10:00', closes: '20:00' },
            sohoSun: { store: 'soho', day: 'sunday', opens: '11:00', closes: '18:00' },
            bkMon: { store: 'brooklyn', day: 'monday', closed: true },
            bkSat: { store: 'brooklyn', day: 'saturday', opens: '09:00', closes: '18:00' }
        } },
        { binding: 'storeChannels', dataset: n('storefront', 'sample-store-channels'), model: n('storefront', 'store-channel'),
            records: {
            sohoShop: { store: 'soho', channel: 'inStore', pickup: true, active: true },
            web: { store: 'online', channel: 'web', handle: 'https://tideandtimber.example', active: true },
            app: { store: 'online', channel: 'app', handle: 'Tide & Timber app', active: true },
            market: { store: 'online', channel: 'marketplace', handle: 'tide-timber', active: false }
        } }
    ],
    logic: [{ name: n('storefront', 'logic'), needs: { stores: { model: store },
        openingHours: { model: n('storefront', 'opening-hours') } }, units: rules({
        storeFlow: statusFlow('stores', transitions(['planned', 'open', 'closed'],
            { open: ['closedTemporarily'], closedTemporarily: ['open', 'closed'] })),
        codeUnique: unique('stores', 'code', 'stores: the store code is taken'),
        openedOn: stampOn('stores', 'open', 'openedOn'),
        closesAfterOpens: { when: { path: '$.data.openingHours.{id}.closes',
            if: '$trigger && $.data.openingHours.{id}.opens && $trigger <= $.data.openingHours.{id}.opens' },
            do: [{ command: 'reject', reason: 'openingHours: a store closes after it opens' }] }
    }) }],
    patterns: [
        { name: n('storefront', 'store-list'), summary: 'Every store with its code, format, manager and status',
            purposes: ['list of stores', 'stores by status', 'store managers'],
            ...tableScreen({ phone: 2, id: 'stores', title: 'Stores', records: '$.data.stores', add: 'New store',
                cols: { name: 'Store', status: coded('Status', 'status', STORE_STATUS), code: 'Code',
                    format: coded('Format', 'format', FORMAT), managerName: 'Manager', address: 'Address' } }) },
        { name: n('storefront', 'store-locator'), summary: 'Stores as pins on a map beside a list with their addresses',
            purposes: ['store locator', 'find a shop near me', 'stores on a map'],
            tree: { component: 'panel', _title: 'Find a store', layout: grid(3), children: {
                map: map('$.data.stores', 'Stores', 40.71, -74.0, 10, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.stores',
                    row: { component: 'card', padding: 'sm', '<-_title': '$row.name', '<-_subtitle': '$row.address' } }
            } },
            params: { title: str('Find a store', ['_title'], 'The heading'),
                stores: path('$.data.stores', ['children.map.<-markers', 'children.list.<-items'],
                    'The stores with lat and lng') },
            slots: {} },
        { name: n('storefront', 'store-detail'), summary: 'One store: its address and manager beside its hours and channels',
            purposes: ['store detail', 'opening hours of a store', 'channels a store serves'],
            tree: { component: 'panel', '<-_title': '$.data.stores.soho.name', layout: grid(3), children: {
                about: section('About', {
                    terms: terms('$.data.stores.soho', { code: 'Code', format: codedTerm('Format', FORMAT),
                        status: codedTerm('Status', STORE_STATUS), managerName: 'Manager', address: 'Address',
                        openedOn: ['Opened', { format: 'date' }] }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'hours', children: {
                    hours: miniTable('$.data.openingHours', { day: 'Day', opens: 'Opens', closes: 'Closes' },
                        { where: { store: 'soho' }, placement: { _tab: 'Hours' } }),
                    channels: miniTable('$.data.storeChannels', { channel: ['Channel', { options: options(CHANNEL) }],
                        handle: ['Address', { hideBelow: 'sm' }] }, { where: { store: 'soho' }, placement: { _tab: 'Channels' } })
                } }
            } },
            params: { store: path('$.data.stores.soho', ['children.about.children.terms.<-record'], 'The store shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: staff, stock' } } }
    ]
});

// ---- cart
const CART_STATUS = { open: 'Open', checkedOut: 'Checked out', abandoned: 'Abandoned' };
const cart_ = bundle('cart', {
    title: 'Shopping carts',
    sources: ['ARTS Operational Data Model (ideas)', 'schema.org Order (ideas)'],
    references: [{ name: n('cart', 'cart-status'), summary: 'Where a cart is: still open, checked out or left',
        values: values(CART_STATUS) }],
    models: [
        { name: cart, summary: 'A shopper’s cart: its lines counted and totalled until checkout makes it an order',
            purposes: ['shopping cart', 'abandoned carts', 'bag before checkout', 'carts by channel'],
            fields: { number: F.str('Number', { required: true }), customer: F.ref(b('customer-relationship', 'customer'),
                'Customer'), customerName: F.str('Customer name'), store: F.ref(store, 'Store'),
                channel: F.code(n('storefront', 'channel'), 'Channel', { default: 'web' }),
                status: F.code(n('cart', 'cart-status'), 'Status', { default: 'open' }), openedAt: F.dt('Opened'),
                itemCount: F.int('Items', { default: 0 }), subtotal: money('Subtotal', { default: 0 }), currency: currency(),
                order: F.ref(b('order', 'order'), 'Order', { description: 'The order checkout made' }) } },
        { name: n('cart', 'cart-line'), summary: 'A product in a cart, how many and at what price',
            purposes: ['items in the cart', 'change a quantity in the bag', 'cart line totals'],
            fields: { cart: F.ref(cart, 'Cart', { required: true }), product: F.ref(b('product', 'product'), 'Product'),
                description: F.str('Description', { required: true }),
                quantity: F.int('Quantity', { default: 1, validators: { range: { min: 1 } } }),
                unitPrice: money('Unit price', { default: 0 }), lineTotal: money('Line total', { default: 0 }) } },
        { name: n('cart', 'cart-summary'), summary: 'A cart joined with its store: its number, shopper, item count and subtotal',
            purposes: ['cart summary', 'carts with their store', 'what is in each cart'],
            composes: { cart: { model: cart, dataset: n('cart', 'sample-carts') },
                store: { model: store, dataset: n('storefront', 'sample-stores'), join: 'cart.store' } },
            fields: { number: { ...F.str('Cart'), from: 'cart.number' }, customerName: { ...F.str('Customer'), from: 'cart.customerName' },
                storeName: { ...F.str('Store'), from: 'store.name' }, status: { ...F.str('Status'), from: 'cart.status' },
                itemCount: { ...F.int('Items'), from: 'cart.itemCount' }, subtotal: { ...F.num('Subtotal'), from: 'cart.subtotal' } } }
    ],
    lenses: [{ name: n('cart', 'cart-to-order'),
        summary: 'A checked-out cart as a sales order: its number, customer, items and subtotal', from: cart,
        to: b('order', 'order'),
        operations: { placed: { op: 'rename', field: 'openedAt', to: 'placedAt' },
            party: { op: 'rename', field: 'customerName', to: 'partyName' },
            dropCustomer: { op: 'remove', field: 'customer' }, dropStore: { op: 'remove', field: 'store' },
            dropChannel: { op: 'remove', field: 'channel' }, dropStatus: { op: 'remove', field: 'status' },
            dropOrder: { op: 'remove', field: 'order' },
            total: { op: 'compute', field: 'total', expression: '$.subtotal' },
            status: { op: 'add', field: 'status', default: 'placed' },
            subtype: { op: 'add', field: 'subtype', default: 'salesOrder' } } }],
    data: [
        { binding: 'carts', dataset: n('cart', 'sample-carts'), model: cart, records: {
            c2201: { number: 'C-2201', customerName: 'Ana Ruiz', channel: 'web', status: 'open',
                openedAt: '2026-12-03T19:12:00Z', itemCount: 3, subtotal: 609, currency: 'usd' },
            c2198: { number: 'C-2198', customerName: 'Ben Okafor', channel: 'app', status: 'checkedOut',
                openedAt: '2026-12-02T08:40:00Z', itemCount: 1, subtotal: 380, currency: 'usd' },
            c2190: { number: 'C-2190', customerName: 'Chloé Martin', channel: 'web', status: 'abandoned',
                openedAt: '2026-11-28T21:05:00Z', itemCount: 3, subtotal: 369, currency: 'usd' },
            c2185: { number: 'C-2185', customerName: 'Dev Patel', store: 'soho', channel: 'inStore', status: 'checkedOut',
                openedAt: '2026-11-27T15:30:00Z', itemCount: 4, subtotal: 960, currency: 'usd' }
        } },
        { binding: 'cartLines', dataset: n('cart', 'sample-cart-lines'), model: n('cart', 'cart-line'), records: {
            cl1: { cart: 'c2201', description: 'Oak chair', quantity: 2, unitPrice: 240, lineTotal: 480 },
            cl2: { cart: 'c2201', description: 'Brass lamp', quantity: 1, unitPrice: 129, lineTotal: 129 },
            cl3: { cart: 'c2198', description: 'Wool rug', quantity: 1, unitPrice: 380, lineTotal: 380 },
            cl4: { cart: 'c2190', description: 'Linen cushion', quantity: 2, unitPrice: 120, lineTotal: 240 },
            cl5: { cart: 'c2190', description: 'Brass lamp', quantity: 1, unitPrice: 129, lineTotal: 129 },
            cl6: { cart: 'c2185', description: 'Oak chair', quantity: 4, unitPrice: 240, lineTotal: 960 }
        } }
    ],
    logic: [{ name: n('cart', 'logic'), needs: { carts: { model: cart }, cartLines: { model: n('cart', 'cart-line') } },
        units: rules({
        cartFlow: statusFlow('carts', transitions(['open', 'checkedOut'], { open: ['abandoned'], abandoned: ['open'] })),
        numberUnique: unique('carts', 'number', 'carts: the cart number is taken'),
        ...keep('cartLines', 'lineTotal', 'round(coalesce($.data.cartLines.{id}.quantity, 0) * '
            + 'coalesce($.data.cartLines.{id}.unitPrice, 0), 2)', ['quantity', 'unitPrice']),
        ...sumInto('carts', 'subtotal', 'cartLines', 'lineTotal', 'cart'),
        ...sumInto('carts', 'itemCount', 'cartLines', 'quantity', 'cart'),
        emptyNotCheckedOut: { when: { path: '$.data.carts.{id}.status', is: 'checkedOut',
            if: '!$.data.carts.{id}.itemCount' },
            do: [{ command: 'reject', reason: 'carts: an empty cart cannot be checked out' }] }
    }) }],
    components: [{ name: n('cart', 'cart-summary-card'), summary: 'A cart on a card: its number, shopper, items and subtotal',
        category: 'content', purposes: ['cart summary card', 'mini cart in a header', 'items and subtotal at a glance'],
        tree: { component: 'card', _title: 'C-2201', _subtitle: 'Ana Ruiz', children: {
            items: stat('Items', 3), subtotal: stat('Subtotal', 609, { format: 'currency', currency: 'USD' }) } },
        exposes: [{ path: '_title', description: 'The cart number' }, { path: '_subtitle', description: 'The shopper' },
            { path: 'children.items.value', description: 'How many items' },
            { path: 'children.subtotal.value', description: 'The subtotal' }] }],
    patterns: [
        { name: n('cart', 'cart-list'), summary: 'Every cart with its customer, channel, items and subtotal',
            purposes: ['list of carts', 'abandoned carts to follow up', 'carts by channel'],
            ...tableScreen({ phone: 2, id: 'carts', title: 'Carts', records: '$.data.carts', add: false,
                cols: { number: 'Cart', status: coded('Status', 'status', CART_STATUS), customerName: 'Customer',
                    channel: coded('Channel', 'channel', CHANNEL), itemCount: ['Items', 'itemCount', { align: 'end' }],
                    subtotal: ['Subtotal', 'subtotal', { format: 'currency', currency: 'USD', align: 'end' }] } }) },
        { name: n('cart', 'cart-view'), summary: 'A cart’s lines with quantities beside its subtotal and checkout',
            purposes: ['view the cart', 'edit quantities before checkout', 'go to checkout'],
            tree: { component: 'panel', _title: 'Your cart', layout: grid(3), children: {
                lines: section('Items', { table: miniTable('$.data.cartLines', { description: 'Item',
                    quantity: ['Quantity', { edit: 'number', align: 'end' }],
                    unitPrice: ['Price', { format: 'currency', currency: 'USD', align: 'end', hideBelow: 'sm' }],
                    lineTotal: ['Total', { format: 'currency', currency: 'USD', align: 'end' }] }, { where: { cart: 'c2201' } }) },
                    { placement: { span: 2 } }),
                summary: section('Summary', {
                    terms: terms('$.data.carts.c2201', { itemCount: 'Items',
                        subtotal: ['Subtotal', { format: 'currency', currency: 'USD' }] }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        checkout: { component: 'button', icon: 'check', _title: 'Check out' } } } })
            } },
            params: { title: str('Your cart', ['_title'], 'The heading'),
                cart: path('$.data.carts.c2201', ['children.summary.children.terms.<-record'], 'The cart'),
                lines: path('$.data.cartLines', ['children.lines.children.table.<-items'], 'The cart’s lines') },
            slots: {} },
        { name: n('cart', 'cart-board'), summary: 'Carts in a column per status, from open to checked out or left',
            purposes: ['cart board', 'carts by status', 'recover abandoned carts'],
            tree: { component: 'panel', _title: 'Carts', children: {
                totals: stats({ open: stat('Open', 1), checkedOut: stat('Checked out', 2), lost: stat('Abandoned value', 369,
                    { format: 'currency', currency: 'USD' }) }),
                board: board('$.data.carts', 'status', CART_STATUS, { '<-_title': '$row.number',
                    '<-_subtitle': '$row.customerName' }, { labelField: 'number' }) } },
            params: { title: str('Carts', ['_title'], 'The heading'),
                carts: path('$.data.carts', ['children.board.<-records'], 'The carts') },
            slots: {} }
    ]
});

// ---- pointOfSale
const REGISTER_STATUS = { active: 'Active', offline: 'Offline', retired: 'Retired' };
const SESSION_STATUS = { open: 'Open', closed: 'Closed', reconciled: 'Reconciled' };
const TENDER = { cash: 'Cash', card: 'Card', giftCard: 'Gift card', mobile: 'Mobile wallet', mixed: 'Mixed' };
const pointOfSale_ = bundle('pointOfSale', {
    title: 'Point of sale',
    sources: ['ARTS Operational Data Model and POSLog (ideas)', 'ISO 20022 card payments (tender kinds, ideas)'],
    references: [
        { name: n('point-of-sale', 'register-status'), summary: 'Whether a register takes sales', values: values(REGISTER_STATUS) },
        { name: n('point-of-sale', 'session-status'), summary: 'Where a till session is', values: values(SESSION_STATUS) },
        { name: n('point-of-sale', 'tender-type'), summary: 'How a customer paid', values: values(TENDER) }
    ],
    models: [
        { name: register, summary: 'A till in a store: its number, device and whether it takes sales',
            purposes: ['registers of a store', 'tills and devices', 'which tills are offline'],
            fields: { number: F.str('Register', { required: true }), store: F.ref(store, 'Store', { required: true }),
                device: F.str('Device'), status: F.code(n('point-of-sale', 'register-status'), 'Status', { default: 'active' }) } },
        { name: tillSession, summary: 'A shift on a register: the cash counted in and out and what was taken',
            purposes: ['open the till', 'cash up at the end of a shift', 'over and short of a till'],
            fields: { register: F.ref(register, 'Register', { required: true }), cashier: F.ref(PARTY, 'Cashier'),
                cashierName: F.str('Cashier name'), openedAt: F.dt('Opened', { required: true }), closedAt: F.dt('Closed'),
                status: F.code(n('point-of-sale', 'session-status'), 'Status', { default: 'open' }),
                openingFloat: money('Opening float', { default: 0 }), cashTaken: money('Cash taken', { default: 0 }),
                countedCash: money('Counted cash'),
                difference: F.num('Over or short', { description: 'Counted less float and cash taken, kept by the logic' }) } },
        { name: n('point-of-sale', 'sale-receipt'), summary: 'A sale rung up at a register: its total, tender and cashier',
            purposes: ['sales receipts', 'reprint a receipt', 'sales of the day by tender'],
            fields: { number: F.str('Receipt', { required: true }), session: F.ref(tillSession, 'Till session'),
                at: F.dt('At', { required: true }), items: F.int('Items', { default: 1 }), total: money('Total', { default: 0 }),
                tax: money('Tax', { default: 0 }), currency: currency(),
                tender: F.code(n('point-of-sale', 'tender-type'), 'Tender', { default: 'card' }),
                cardLast4: F.str('Card ending', { sensitive: true, description: 'Card details: kept on the authority' }),
                voided: F.bool('Voided', { default: false }) } }
    ],
    data: [
        { binding: 'registers', dataset: n('point-of-sale', 'sample-registers'), model: register, records: {
            sohoA: { number: 'R1', store: 'soho', device: 'iPad 10', status: 'active' },
            sohoB: { number: 'R2', store: 'soho', device: 'iPad 10', status: 'offline' },
            bkA: { number: 'R1', store: 'brooklyn', device: 'Android terminal', status: 'active' }
        } },
        { binding: 'tillSessions', dataset: n('point-of-sale', 'sample-till-sessions'), model: tillSession, records: {
            s1203am: { register: 'sohoA', cashierName: 'Lena Brooks', openedAt: '2026-12-03T10:00:00Z',
                closedAt: '2026-12-03T15:00:00Z', status: 'reconciled', openingFloat: 200, cashTaken: 412.5,
                countedCash: 610, difference: -2.5 },
            s1203pm: { register: 'sohoA', cashierName: 'Marco Diaz', openedAt: '2026-12-03T15:00:00Z',
                closedAt: '2026-12-03T19:05:00Z', status: 'closed', openingFloat: 200, cashTaken: 288, countedCash: 488,
                difference: 0 },
            bk1204: { register: 'bkA', cashierName: 'Priya Shah', openedAt: '2026-12-04T09:00:00Z', status: 'open',
                openingFloat: 150, cashTaken: 64 }
        } },
        { binding: 'saleReceipts', dataset: n('point-of-sale', 'sample-sale-receipts'), model: n('point-of-sale', 'sale-receipt'),
            records: {
            rc8801: { number: 'SO-8801', session: 's1203am', at: '2026-12-03T10:24:00Z', items: 2, total: 369, tax: 32.75,
                currency: 'usd', tender: 'card' },
            rc8802: { number: 'SO-8802', session: 's1203am', at: '2026-12-03T11:02:00Z', items: 1, total: 129, tax: 11.45,
                currency: 'usd', tender: 'cash' },
            rc8803: { number: 'SO-8803', session: 's1203pm', at: '2026-12-03T16:40:00Z', items: 3, total: 860, tax: 76.33,
                currency: 'usd', tender: 'mixed' },
            rc8804: { number: 'SO-8804', session: 'bk1204', at: '2026-12-04T09:31:00Z', items: 1, total: 64, tax: 5.68,
                currency: 'usd', tender: 'cash', voided: true }
        } }
    ],
    logic: [{ name: n('point-of-sale', 'logic'), needs: { registers: { model: register },
        tillSessions: { model: tillSession }, saleReceipts: { model: n('point-of-sale', 'sale-receipt') } }, units: rules({
        registerFlow: statusFlow('registers', transitions(['active', 'offline', 'active'], { offline: ['retired'],
            active: ['retired'] })),
        sessionFlow: statusFlow('tillSessions', transitions(['open', 'closed', 'reconciled'])),
        receiptUnique: unique('saleReceipts', 'number', 'saleReceipts: the receipt number is taken'),
        ...keep('tillSessions', 'difference', 'round(coalesce($.data.tillSessions.{id}.countedCash, 0) - '
            + 'coalesce($.data.tillSessions.{id}.openingFloat, 0) - coalesce($.data.tillSessions.{id}.cashTaken, 0), 2)',
            ['countedCash', 'openingFloat', 'cashTaken'], '$.data.tillSessions.{id}.countedCash !== undefined'),
        taxWithinTotal: notAbove('saleReceipts', 'tax', 'total', 'saleReceipts: the tax is more than the total')
    }) }],
    patterns: [
        { name: n('point-of-sale', 'receipt-list'), summary: 'Every receipt with its time, items, tender and total',
            purposes: ['list of sales', 'receipts of the day', 'voided sales'],
            ...tableScreen({ phone: 2, id: 'saleReceipts', title: 'Sales', records: '$.data.saleReceipts', add: false,
                cols: { number: 'Receipt', total: ['Total', 'total', { format: 'currency', currency: 'USD', align: 'end' }],
                    at: 'At', items: ['Items', 'items', { align: 'end' }], tender: coded('Tender', 'tender', TENDER) } }) },
        { name: n('point-of-sale', 'till-close'), summary: 'Close a till: count the cash and see the over or short',
            purposes: ['cash up a till', 'end of shift count', 'till over and short'],
            tree: { component: 'panel', _title: 'Close till', layout: grid(3), children: {
                session: section('Session', { terms: terms('$.data.tillSessions.bk1204', { cashierName: 'Cashier',
                    openedAt: ['Opened', { format: 'dateTime' }],
                    openingFloat: ['Float', { format: 'currency', currency: 'USD' }],
                    cashTaken: ['Cash taken', { format: 'currency', currency: 'USD' }] }) }),
                count: section('Count', { form: { component: 'form', children: {
                    counted: { component: 'numberField', _label: 'Counted cash', '<-value':
                        '$.data.tillSessions.bk1204.countedCash' },
                    note: { component: 'textareaField', _label: 'Note', rows: 3 }
                }, actions: ok('Close till') } }, { placement: { span: 2 } })
            } },
            params: { title: str('Close till', ['_title'], 'The heading'),
                session: path('$.data.tillSessions.bk1204', ['children.session.children.terms.<-record'],
                    'The till session closed') },
            slots: {} },
        { name: n('point-of-sale', 'sales-dashboard'), summary: 'Takings of the day as totals and a chart by receipt',
            purposes: ['sales today', 'takings by till', 'average basket'],
            tree: { component: 'panel', _title: 'Today', children: {
                totals: stats({ sales: stat('Sales', 1358, { format: 'currency', currency: 'USD' }),
                    receipts: stat('Receipts', 4), basket: stat('Average basket', 339.5,
                        { format: 'currency', currency: 'USD' }) }),
                chart: chart('bar', '$.data.saleReceipts', 'number', { total: 'Total' },
                    { _title: 'Total by receipt', legend: 'none', format: 'currency', currency: 'USD' })
            } },
            params: { title: str('Today', ['_title'], 'The heading'),
                receipts: path('$.data.saleReceipts', ['children.chart.<-records'], 'The receipts') },
            slots: {} }
    ]
});

// ---- loyalty
const MEMBER_STATUS = { pending: 'Pending', active: 'Active', suspended: 'Suspended', closed: 'Closed' };
const ENTRY_KIND = { earn: 'Earned', redeem: 'Redeemed', adjust: 'Adjusted', expire: 'Expired' };
const loyalty_ = bundle('loyalty', {
    title: 'Loyalty programs',
    sources: ['ARTS Operational Data Model, loyalty (ideas)', 'schema.org ProgramMembership (ideas)'],
    references: [
        { name: n('loyalty', 'member-status'), summary: 'Where a loyalty membership is', values: values(MEMBER_STATUS) },
        { name: n('loyalty', 'ledger-entry-kind'), summary: 'Why points moved', values: values(ENTRY_KIND) }
    ],
    models: [
        { name: program, summary: 'A loyalty program: its name, points per currency unit and when points expire',
            purposes: ['loyalty program', 'points per dollar', 'rewards scheme'],
            fields: { name: F.str('Name', { required: true }),
                pointsPerUnit: F.num('Points per dollar', { default: 1, validators: { range: { min: 0 } } }),
                expiryMonths: F.int('Points expire after (months)'), startsOn: F.date('Starts'), endsOn: F.date('Ends') } },
        { name: tier, summary: 'A level of a program reached at a number of points, with its benefits',
            purposes: ['loyalty tiers', 'gold and silver members', 'tier benefits'],
            fields: { program: F.ref(program, 'Program', { required: true }), name: F.str('Tier', { required: true }),
                minPoints: F.int('From points', { default: 0, validators: { range: { min: 0 } } }),
                benefits: F.str('Benefits') } },
        { name: member, summary: 'A customer in a loyalty program: their card, balance and tier',
            purposes: ['loyalty members', 'points balance of a customer', 'members by tier', 'join the rewards club'],
            fields: { program: F.ref(program, 'Program', { required: true }),
                customer: F.ref(b('customer-relationship', 'customer'), 'Customer'), name: F.str('Name', { required: true }),
                memberNumber: F.str('Member number', { required: true }),
                cardNumber: F.str('Card number', { sensitive: true,
                    description: 'The payment card linked for points: kept on the authority' }),
                email: F.str('Email', { sensitive: true, description: 'Personal data: kept on the authority' }),
                joinedOn: F.date('Joined'), tier: F.ref(tier, 'Tier'), tierName: F.str('Tier name'),
                balance: F.int('Points', { default: 0 }),
                status: F.code(n('loyalty', 'member-status'), 'Status', { default: 'pending' }) } },
        { name: n('loyalty', 'points-entry'), summary: 'A line of a member’s points ledger: points earned, redeemed or expired',
            purposes: ['points history', 'points earned on a purchase', 'redeem points'],
            fields: { member: F.ref(member, 'Member', { required: true }), on: F.date('On', { required: true }),
                kind: F.code(n('loyalty', 'ledger-entry-kind'), 'Kind', { required: true }),
                points: F.int('Points', { required: true, description: 'Negative when points leave' }),
                receipt: F.ref(n('point-of-sale', 'sale-receipt'), 'Receipt'), note: F.str('Note') } },
        { name: n('loyalty', 'member-summary'), summary: 'A member joined with their tier: name, points, tier and its benefits',
            purposes: ['member with tier benefits', 'loyalty member summary', 'what a member gets'],
            composes: { member: { model: member, dataset: n('loyalty', 'sample-members') },
                tier: { model: tier, dataset: n('loyalty', 'sample-tiers'), join: 'member.tier' } },
            fields: { name: { ...F.str('Member'), from: 'member.name' }, balance: { ...F.int('Points'), from: 'member.balance' },
                tierName: { ...F.str('Tier'), from: 'tier.name' }, benefits: { ...F.str('Benefits'), from: 'tier.benefits' },
                status: { ...F.str('Status'), from: 'member.status' } } }
    ],
    data: [
        { binding: 'loyaltyPrograms', dataset: n('loyalty', 'sample-programs'), model: program, records: {
            club: { name: 'Timber Club', pointsPerUnit: 1, expiryMonths: 24, startsOn: '2024-01-01' }
        } },
        { binding: 'loyaltyTiers', dataset: n('loyalty', 'sample-tiers'), model: tier, records: {
            oak: { program: 'club', name: 'Oak', minPoints: 0, benefits: 'Birthday offer' },
            walnut: { program: 'club', name: 'Walnut', minPoints: 1000, benefits: 'Free delivery' },
            ebony: { program: 'club', name: 'Ebony', minPoints: 5000, benefits: 'Free delivery and early sales' }
        } },
        { binding: 'loyaltyMembers', dataset: n('loyalty', 'sample-members'), model: member, records: {
            anaRuiz: { program: 'club', name: 'Ana Ruiz', memberNumber: 'TC-0041-7781', joinedOn: '2024-03-11', tier: 'walnut',
                tierName: 'Walnut', balance: 2140, status: 'active' },
            benOkafor: { program: 'club', name: 'Ben Okafor', memberNumber: 'TC-0098-1204', joinedOn: '2025-06-02',
                tier: 'oak', tierName: 'Oak', balance: 380, status: 'active' },
            devPatel: { program: 'club', name: 'Dev Patel', memberNumber: 'TC-0012-5530', joinedOn: '2024-01-15',
                tier: 'ebony', tierName: 'Ebony', balance: 6120, status: 'active' },
            eva: { program: 'club', name: 'Eva Novak', memberNumber: 'TC-0130-0907', joinedOn: '2026-12-01', status: 'pending' }
        } },
        { binding: 'pointsEntries', dataset: n('loyalty', 'sample-points-entries'), model: n('loyalty', 'points-entry'),
            records: {
            pe0a: { member: 'anaRuiz', on: '2026-11-01', kind: 'adjust', points: 2031, note: 'Balance carried over' },
            pe0d: { member: 'devPatel', on: '2026-11-01', kind: 'adjust', points: 5260, note: 'Balance carried over' },
            pe0b: { member: 'benOkafor', on: '2026-11-01', kind: 'adjust', points: 500, note: 'Balance carried over' },
            pe1: { member: 'anaRuiz', on: '2026-11-14', kind: 'earn', points: 609, note: 'Web order' },
            pe2: { member: 'anaRuiz', on: '2026-11-30', kind: 'redeem', points: -500, note: 'Reward voucher' },
            pe3: { member: 'devPatel', on: '2026-12-03', kind: 'earn', points: 860, receipt: 'rc8803' },
            pe4: { member: 'benOkafor', on: '2026-12-01', kind: 'expire', points: -120, note: 'Points from 2024' }
        } }
    ],
    logic: [{ name: n('loyalty', 'logic'), needs: { loyaltyMembers: { model: member },
        loyaltyPrograms: { model: program }, pointsEntries: { model: n('loyalty', 'points-entry') } }, units: rules({
        memberFlow: statusFlow('loyaltyMembers', transitions(['pending', 'active', 'suspended', 'active'],
            { active: ['closed'], suspended: ['closed'], pending: ['closed'] })),
        memberNumberUnique: unique('loyaltyMembers', 'memberNumber', 'loyaltyMembers: the member number is taken'),
        joinedOn: stampOn('loyaltyMembers', 'active', 'joinedOn'),
        balanceNotNegative: { when: { path: '$.data.loyaltyMembers.{id}.balance', if: '$trigger < 0' },
            do: [{ command: 'reject', reason: 'loyaltyMembers: a points balance cannot go below zero' }] },
        ...datesOrdered('loyaltyPrograms', 'startsOn', 'endsOn'),
        ...sumInto('loyaltyMembers', 'balance', 'pointsEntries', 'points', 'member')
    }) }],
    patterns: [
        { name: n('loyalty', 'member-list'), summary: 'Every member with their tier, points and status',
            purposes: ['list of loyalty members', 'members by tier', 'top points balances'],
            ...tableScreen({ phone: 2, id: 'loyaltyMembers', title: 'Members', records: '$.data.loyaltyMembers',
                add: 'New member', cols: { name: 'Member', balance: ['Points', 'balance', { align: 'end', format: 'number' }],
                    tierName: 'Tier', status: coded('Status', 'status', MEMBER_STATUS), joinedOn: 'Joined' } }) },
        { name: n('loyalty', 'member-card'), summary: 'A member’s balance and tier beside their points history',
            purposes: ['loyalty card', 'my points', 'points history of a member'],
            tree: { component: 'panel', '<-_title': '$.data.loyaltyMembers.anaRuiz.name', layout: grid(3), children: {
                card: section('Card', {
                    points: stat('Points', 2140, { format: 'number' }),
                    terms: terms('$.data.loyaltyMembers.anaRuiz', { tierName: 'Tier',
                        status: codedTerm('Status', MEMBER_STATUS), joinedOn: ['Member since', { format: 'date' }] }),
                    next: { component: 'meter', _label: 'To Ebony', value: 2140, max: 5000, format: 'number' } }),
                history: section('Points', { table: miniTable('$.data.pointsEntries', { on: 'On',
                    kind: ['Kind', { options: options(ENTRY_KIND) }], points: ['Points', { align: 'end' }],
                    note: ['Note', { hideBelow: 'sm' }] }, { where: { member: 'anaRuiz' } }) }, { placement: { span: 2 } })
            } },
            params: { member: path('$.data.loyaltyMembers.anaRuiz', ['children.card.children.terms.<-record'],
                'The member shown') },
            slots: {} },
        { name: n('loyalty', 'tier-overview'), summary: 'The program’s tiers as cards with the points that reach them',
            purposes: ['loyalty tiers overview', 'what each tier gives', 'points needed for a tier'],
            tree: { component: 'panel', _title: 'Tiers', children: {
                totals: stats({ members: stat('Members', 4), active: stat('Active', 3),
                    points: stat('Points held', 8640, { format: 'number' }) }),
                tiers: cardGrid('$.data.loyaltyTiers', { component: 'card', '<-_title': '$row.name', children: {
                    terms: terms('$row', { minPoints: ['From points', { format: 'number' }], benefits: 'Benefits' }) } })
            } },
            params: { title: str('Tiers', ['_title'], 'The heading'),
                tiers: path('$.data.loyaltyTiers', ['children.tiers.<-records'], 'The tiers') },
            slots: {} }
    ]
});

export const bundles = [storefront_, cart_, pointOfSale_, loyalty_];
