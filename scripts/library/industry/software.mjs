// The `industry.software` vertical (statenet-library.md, "`industry`"): the part catalog, connections to outside
// services, beta programs and the editor's tooling. Built ahead of the other verticals because Magnetic's own pages
// draw on it (owner, 2026-11-29).
import { vertical, F, values, PARTY, rules, ok, grid, section, terms, options, tableScreen, statusFlow, transitions,
    str, path, streamField, unique, stampOn, notAbove, stat, stats, cardGrid, coded, codedTerm, miniTable, timeline,
    board } from './shared.mjs';

const { n, bundle } = vertical('software');
const listing = n('part-catalog', 'listing');
const connection = n('connection', 'connection');
const betaPlace = n('beta-program', 'beta-place');

// ---- partCatalog
const KIND = { app: 'App', theme: 'Theme', model: 'Model', component: 'Component', pattern: 'Pattern', logic: 'Logic',
    dataset: 'Dataset' };
const VISIBILITY = { private: 'Private', org: 'Organization', public: 'Public' };
const LISTING_STATUS = { draft: 'Draft', listed: 'Listed', withdrawn: 'Withdrawn' };
const partCatalog_ = bundle('partCatalog', {
    title: 'Part catalog',
    sources: ['Magnetic Your apps and the library (ideas)', 'SPDX license list (identifiers)'],
    references: [
        { name: n('part-catalog', 'listing-kind'), summary: 'Kinds of part a catalog lists', values: values(KIND) },
        { name: n('part-catalog', 'visibility'), summary: 'Who sees a listing', values: values(VISIBILITY) },
        { name: n('part-catalog', 'installation-mode'), summary: 'How an installed part is held',
            values: values({ link: { label: 'Link', description: 'Follows the newest release in its range' },
                copy: { label: 'Copy', description: 'A copy the installer owns and edits' } }) },
        { name: n('part-catalog', 'listing-status'), summary: 'Where a listing is in its life',
            values: values(LISTING_STATUS) }
    ],
    models: [
        { name: listing, summary: 'A part offered in a catalog: its address, newest version, summary and owner',
            purposes: ['app catalog', 'parts others can install', 'apps as tiles', 'who published a part'],
            fields: { title: F.str('Title', { required: true }), address: F.str('Address', { required: true }),
                kind: F.code(n('part-catalog', 'listing-kind'), 'Kind', { required: true }),
                version: F.str('Version', { validators: { pattern: '^[0-9]+\\.[0-9]+\\.[0-9]+$' } }),
                summary: F.str('Summary'), owner: F.ref(PARTY, 'Owner'), ownerName: F.str('Owner name'),
                visibility: F.code(n('part-catalog', 'visibility'), 'Visibility', { default: 'private' }),
                status: F.code(n('part-catalog', 'listing-status'), 'Status', { default: 'draft' }),
                listedOn: F.date('Listed on'), installs: F.int('Installs', { default: 0 }),
                rating: F.num('Rating', { validators: { range: { min: 0, max: 5 } } }), preview: streamField('Preview') } },
        { name: n('part-catalog', 'listing-version'), summary: 'A released version of a listing with its notes',
            purposes: ['release history of a part', 'what changed in a version', 'versions of an app'],
            fields: { listing: F.ref(listing, 'Listing', { required: true }),
                version: F.str('Version', { required: true, validators: { pattern: '^[0-9]+\\.[0-9]+\\.[0-9]+$' } }),
                releasedOn: F.date('Released', { required: true }), notes: F.str('Notes') } },
        { name: n('part-catalog', 'installation'), summary: 'A party that installed a listing, as a link or a copy',
            purposes: ['who installed a part', 'installed apps of a workspace', 'link or copy of a part'],
            relates: { from: PARTY, to: listing },
            fields: { mode: F.code(n('part-catalog', 'installation-mode'), 'Mode', { default: 'link' }),
                range: F.str('Version range'), partyName: F.str('Installed by'), listingTitle: F.str('Part') } },
        { name: n('part-catalog', 'rating'), summary: 'Stars and a comment a party gave a listing',
            purposes: ['rate an app', 'reviews of a part', 'stars a listing got'],
            fields: { listing: F.ref(listing, 'Listing', { required: true }), by: F.str('By'),
                stars: F.int('Stars', { required: true, validators: { range: { min: 1, max: 5 } } }),
                comment: F.str('Comment'), on: F.date('On') } }
    ],
    data: [
        { binding: 'listings', dataset: n('part-catalog', 'sample-listings'), model: listing, records: {
            tideStore: { title: 'Tide & Timber store', address: 'library.component.business.order.checkoutWizard',
                kind: 'app', version: '1.4.0', summary: 'A furniture shop with a bag and checkout.', ownerName: 'Tide & Timber',
                visibility: 'public', status: 'listed', listedOn: '2026-09-01', installs: 214, rating: 4.6 },
            northwind: { title: 'Northwind Ops', address: 'library.component.business.order.orderBoard', kind: 'app',
                version: '2.1.0', summary: 'Orders, shipments and stock for a wholesaler.', ownerName: 'Northwind',
                visibility: 'org', status: 'listed', listedOn: '2026-07-12', installs: 38, rating: 4.2 },
            moody: { title: 'Moody', address: 'library.theme.common.theme.moody', kind: 'theme', version: '1.0.0',
                summary: 'Dark surfaces and warm accents.', ownerName: 'Magnetic', visibility: 'public', status: 'listed',
                listedOn: '2026-11-30', installs: 960, rating: 4.8 },
            person: { title: 'Person', address: 'library.model.common.party.person', kind: 'model', version: '1.0.0',
                summary: 'A person with names, contacts and roles.', ownerName: 'Magnetic', visibility: 'public',
                status: 'listed', listedOn: '2026-11-30', installs: 1320, rating: 4.7 },
            fieldNotes: { title: 'Field notes', address: 'library.component.science.occurrence.occurrenceMap', kind: 'app',
                version: '0.3.0', summary: 'Record what you see where you see it.', ownerName: 'Ridgeline Lab',
                visibility: 'private', status: 'draft' }
        } },
        { binding: 'listingVersions', dataset: n('part-catalog', 'sample-listing-versions'),
            model: n('part-catalog', 'listing-version'), records: {
            lv1: { listing: 'tideStore', version: '1.4.0', releasedOn: '2026-11-20', notes: 'Gift cards at checkout.' },
            lv2: { listing: 'tideStore', version: '1.3.2', releasedOn: '2026-10-30', notes: 'Fixes the bag total on a phone.' },
            lv3: { listing: 'tideStore', version: '1.3.0', releasedOn: '2026-10-02', notes: 'Rooms as categories.' },
            lv4: { listing: 'tideStore', version: '1.0.0', releasedOn: '2026-09-01', notes: 'First release.' }
        } },
        { binding: 'installations', dataset: n('part-catalog', 'sample-installations'),
            model: n('part-catalog', 'installation'), records: {
            in1: { from: 'acme', to: 'tideStore', fromDate: '2026-09-04', mode: 'link', range: '^1.0.0',
                partyName: 'Acme Corporation', listingTitle: 'Tide & Timber store' },
            in2: { from: 'globex', to: 'moody', fromDate: '2026-12-01', mode: 'copy', partyName: 'Globex',
                listingTitle: 'Moody' },
            in3: { from: 'acme', to: 'person', fromDate: '2026-12-02', mode: 'link', range: '^1.0.0',
                partyName: 'Acme Corporation', listingTitle: 'Person' }
        } },
        { binding: 'ratings', dataset: n('part-catalog', 'sample-ratings'), model: n('part-catalog', 'rating'), records: {
            r1: { listing: 'tideStore', by: 'Dana Park', stars: 5, comment: 'Set up our shop in an afternoon.', on: '2026-10-11' },
            r2: { listing: 'tideStore', by: 'Sam Ortiz', stars: 4, comment: 'Wanted more payment methods.', on: '2026-11-02' },
            r3: { listing: 'moody', by: 'Chen Li', stars: 5, comment: 'Easy on the eyes at night.', on: '2026-12-02' }
        } }
    ],
    logic: [{ name: n('part-catalog', 'logic'), needs: { listings: { model: listing } }, units: rules({
        listingFlow: statusFlow('listings', transitions(['draft', 'listed', 'withdrawn'], { withdrawn: ['listed'] })),
        addressUnique: unique('listings', 'address', 'listings: the address is listed already'),
        listedOn: stampOn('listings', 'listed', 'listedOn'),
        publicOnlyListed: { when: { path: '$.data.listings.{id}.visibility', is: 'public',
            if: "$.data.listings.{id}.status === 'draft'" },
            do: [{ command: 'reject', reason: 'listings: a draft is not public' }] }
    }) }],
    components: [{ name: n('part-catalog', 'listing-card'),
        summary: 'A catalog listing on a card: title, kind and owner, summary, installs and rating', category: 'content',
        purposes: ['listing card', 'part tile in a catalog', 'app with its installs and stars'],
        tree: { component: 'card', _title: 'Tide & Timber store', _subtitle: 'App by Tide & Timber', children: {
            summary: { component: 'text', muted: true, _text: 'A furniture shop with a bag and checkout.' },
            figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'md' }, children: {
                installs: stat('Installs', 214), rating: stat('Rating', 4.6) } } } },
        exposes: [{ path: '_title', description: 'The listing title' }, { path: '_subtitle', description: 'The kind and owner' },
            { path: 'children.summary._text', description: 'The summary' },
            { path: 'children.figures.children.installs.value', description: 'The installs' },
            { path: 'children.figures.children.rating.value', description: 'The rating' }] }],
    patterns: [
        { name: n('part-catalog', 'your-apps'), summary: 'The apps a person has, as tiles with their owner and version',
            purposes: ['your apps tiles', 'apps I can open', 'home of installed apps'],
            tree: { component: 'panel', _title: 'Your apps', children: {
                tools: { component: 'toolbar', align: 'end', overflow: 'wrap', children: {
                    search: { component: 'searchBox', '@id': 'yourAppsSearch', _label: 'Search', _placeholder: 'Search apps' },
                    add: { component: 'button', icon: 'plus', _title: 'New app' } } },
                tiles: cardGrid('$.data.listings', { component: 'card', '<-_title': '$row.title',
                    '<-_subtitle': '$row.ownerName', children: {
                        who: { component: 'toolbar', children: {
                            avatar: { component: 'avatar', '<-_name': '$row.title' },
                            version: { component: 'badge', variant: 'soft', '<-_text': '$row.version' } } },
                        text: { component: 'text', '<-_text': '$row.summary', truncate: 2 } } },
                )
            } },
            params: { title: str('Your apps', ['_title'], 'The heading'),
                listings: path('$.data.listings', ['children.tiles.<-records'], 'The apps') },
            slots: { actions: { path: 'children.tools.children', description: 'More controls beside the search' } } },
        { name: n('part-catalog', 'gallery'), summary: 'Public parts as cards with their kind, installs and rating',
            purposes: ['browse the gallery', 'find a theme or model to install', 'popular parts'],
            tree: { component: 'panel', _title: 'Gallery', children: {
                kinds: { component: 'segmented', _label: 'Kind', value: 'all',
                    options: options({ all: 'All', app: 'Apps', theme: 'Themes', model: 'Models' }) },
                cards: cardGrid('$.data.listings', { component: 'card', '<-_title': '$row.title',
                    '<-_subtitle': '$row.ownerName', children: {
                        text: { component: 'text', '<-_text': '$row.summary', truncate: 2 },
                        rating: { component: 'rating', _label: 'Rating', readonly: true, '<-value': '$row.rating' },
                        terms: terms('$row', { kind: codedTerm('Kind', KIND), installs: ['Installs', { format: 'number' }] }) } })
            } },
            params: { title: str('Gallery', ['_title'], 'The heading'),
                listings: path('$.data.listings', ['children.cards.<-records'], 'The listings') },
            slots: {} },
        { name: n('part-catalog', 'part-detail'), summary: 'One part: its summary and address beside its versions and ratings',
            purposes: ['part detail with versions', 'install a part', 'release notes of an app'],
            tree: { component: 'panel', '<-_title': '$.data.listings.tideStore.title', layout: grid(3), children: {
                about: section('About', {
                    text: { component: 'text', '<-_text': '$.data.listings.tideStore.summary' },
                    terms: terms('$.data.listings.tideStore', { address: 'Address', version: 'Version',
                        ownerName: 'Owner', visibility: codedTerm('Visibility', VISIBILITY),
                        installs: ['Installs', { format: 'number' }] }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        copy: { component: 'button', variant: 'soft', _title: 'Copy' },
                        link: { component: 'button', icon: 'plus', _title: 'Install' } } }
                }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'versions', children: {
                    versions: miniTable('$.data.listingVersions', { version: 'Version', releasedOn: 'Released',
                        notes: ['Notes', { hideBelow: 'sm' }] },
                        { where: { listing: 'tideStore' }, placement: { _tab: 'Versions' } }),
                    ratings: miniTable('$.data.ratings', { by: 'By', stars: ['Stars', { align: 'end' }],
                        comment: ['Comment', { hideBelow: 'sm' }] },
                        { where: { listing: 'tideStore' }, placement: { _tab: 'Ratings' } })
                } }
            } },
            params: { listing: path('$.data.listings.tideStore', ['children.about.children.terms.<-record'],
                'The listing shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: installs, licenses' } } },
        { name: n('part-catalog', 'installations'), summary: 'Who installed which part, as a link or a copy, since when',
            purposes: ['installed parts', 'links and copies of parts', 'installs by party'],
            ...tableScreen({ phone: 2, id: 'installations', title: 'Installations', records: '$.data.installations',
                add: false, cols: { listingTitle: 'Part', partyName: 'Installed by',
                    mode: coded('Mode', 'mode', { link: 'Link', copy: 'Copy' }), range: 'Range', fromDate: 'Since' } }) }
    ]
});

// ---- connection
const AUTH = { none: 'None', apiKey: 'API key', bearer: 'Bearer token', basic: 'Basic', oauth2: 'OAuth 2.0' };
const METHOD = { get: 'GET', post: 'POST', put: 'PUT', patch: 'PATCH', delete: 'DELETE' };
const CONNECTION_STATUS = { draft: 'Draft', active: 'Active', failing: 'Failing', disabled: 'Disabled' };
const connection_ = bundle('connection', {
    title: 'Connections',
    sources: ['OpenAPI 3.1 (ideas)', 'RFC 9110 HTTP semantics (methods)'],
    references: [
        { name: n('connection', 'connection-auth'), summary: 'How a connection signs its calls', values: values(AUTH) },
        { name: n('connection', 'http-method'), summary: 'HTTP methods an endpoint uses', values: values(METHOD) },
        { name: n('connection', 'connection-status'), summary: 'Whether a connection is in use and working',
            values: values(CONNECTION_STATUS) }
    ],
    models: [
        { name: connection, summary: 'A connection to an outside service: its base URL, how it signs and its endpoints',
            purposes: ['connect to an outside service', 'API connections', 'endpoints of a service', 'call a REST API'],
            fields: { name: F.str('Name', { required: true }), service: F.str('Service'),
                baseUrl: F.url('Base URL', { required: true }),
                auth: F.code(n('connection', 'connection-auth'), 'Auth', { default: 'none' }),
                secret: F.str('Secret', { sensitive: true, description: 'Kept on the authority only, never sent to a browser' }),
                endpoints: F.obj('Endpoints', { description: 'An ordered map of { method, path } by endpoint name' }),
                status: F.code(n('connection', 'connection-status'), 'Status', { default: 'draft' }),
                lastCalledAt: F.dt('Last called') } },
        { name: n('connection', 'test-call'), summary: 'A test call of an endpoint and what came back',
            purposes: ['test an endpoint', 'did the call work', 'response time of a service'],
            fields: { connection: F.ref(connection, 'Connection', { required: true }),
                endpoint: F.str('Endpoint', { required: true }), at: F.dt('At'), statusCode: F.int('Status code'),
                ms: F.int('Time (ms)'), ok: F.bool('Worked', { default: false }) } }
    ],
    data: [
        { binding: 'connections', dataset: n('connection', 'sample-connections'), model: connection, records: {
            weather: { name: 'Weather', service: 'Open weather data', baseUrl: 'https://api.weather.example',
                auth: 'apiKey', status: 'active', lastCalledAt: '2026-12-03T08:10:00Z', endpoints: {
                    forecast: { method: 'get', path: '/v1/forecast' }, current: { method: 'get', path: '/v1/current' } } },
            crm: { name: 'CRM', service: 'Customer records', baseUrl: 'https://crm.example.com/api', auth: 'oauth2',
                status: 'failing', lastCalledAt: '2026-12-02T16:40:00Z', endpoints: {
                    contacts: { method: 'get', path: '/contacts' }, addContact: { method: 'post', path: '/contacts' },
                    updateContact: { method: 'patch', path: '/contacts/{id}' } } },
            shipping: { name: 'Shipping rates', service: 'Carrier rates', baseUrl: 'https://rates.example.net',
                auth: 'bearer', status: 'draft', endpoints: { quote: { method: 'post', path: '/quote' } } }
        } },
        { binding: 'testCalls', dataset: n('connection', 'sample-test-calls'), model: n('connection', 'test-call'), records: {
            t1: { connection: 'weather', endpoint: 'forecast', at: '2026-12-03T08:10:00Z', statusCode: 200, ms: 182, ok: true },
            t2: { connection: 'crm', endpoint: 'contacts', at: '2026-12-02T16:40:00Z', statusCode: 401, ms: 95, ok: false },
            t3: { connection: 'crm', endpoint: 'contacts', at: '2026-12-02T16:20:00Z', statusCode: 200, ms: 240, ok: true }
        } }
    ],
    logic: [{ name: n('connection', 'logic'), needs: { connections: { model: connection },
        testCalls: { model: n('connection', 'test-call') } }, units: rules({
        connectionFlow: statusFlow('connections', transitions(['draft', 'active', 'failing', 'active'],
            { active: ['disabled'], failing: ['disabled'], disabled: ['active'] })),
        endpointAllowed: { when: { path: '$.data.connections.{id}.baseUrl',
            if: "$trigger && slice($trigger, 0, 8) !== 'https://'" },
            do: [{ command: 'reject', reason: 'connections.baseUrl: only https addresses are allowed' }] },
        okFromStatus: { when: { path: '$.data.testCalls.{id}.statusCode' },
            do: [{ command: 'set', target: '$.data.testCalls.{id}.ok', value: '{{ $trigger >= 200 && $trigger < 300 }}' }] }
    }) }],
    patterns: [
        { name: n('connection', 'connection-list'), summary: 'Every connection with its service, auth and status',
            purposes: ['list of connections', 'which services we call', 'failing connections'],
            ...tableScreen({ phone: 2, id: 'connections', title: 'Connections', records: '$.data.connections',
                add: 'New connection', cols: { name: 'Connection', status: coded('Status', 'status', CONNECTION_STATUS),
                    service: 'Service', auth: coded('Auth', 'auth', AUTH), lastCalledAt: 'Last called' } }) },
        { name: n('connection', 'endpoint-editor'), summary: 'A connection’s settings beside its endpoints, edited in place',
            purposes: ['edit endpoints', 'set the base URL of a service', 'add an endpoint'],
            tree: { component: 'panel', '<-_title': '$.data.connections.crm.name', layout: grid(3), children: {
                settings: section('Settings', { form: { component: 'form', children: {
                    baseUrl: { component: 'textField', _label: 'Base URL', '<-value': '$.data.connections.crm.baseUrl' },
                    auth: { component: 'selectField', _label: 'Auth', options: options(AUTH),
                        '<-value': '$.data.connections.crm.auth' },
                    secret: { component: 'textField', _label: 'Secret', inputType: 'password', _placeholder: 'Kept on the server' }
                }, actions: ok('Save') } }),
                endpoints: section('Endpoints', {
                    table: miniTable('$.data.connections.crm.endpoints', {
                        method: ['Method', { edit: 'select', options: options(METHOD), width: '110px' }],
                        path: ['Path', { edit: 'text' }] }),
                    actions: { component: 'toolbar', align: 'end', children: {
                        add: { component: 'button', variant: 'soft', icon: 'plus', _title: 'Add endpoint' } } }
                }, { placement: { span: 2 } })
            } },
            params: { connection: path('$.data.connections.crm', ['children.settings.children.form.children.baseUrl.<-value'],
                'The connection edited') },
            slots: {} },
        { name: n('connection', 'test-call-screen'), summary: 'Call an endpoint and see the status and time it answered in',
            purposes: ['try an endpoint', 'test call of a connection', 'last calls and their status'],
            tree: { component: 'panel', _title: 'Test call', layout: grid(2), children: {
                call: section('Call', { form: { component: 'form', children: {
                    endpoint: { component: 'selectField', _label: 'Endpoint', value: 'contacts',
                        options: options({ contacts: 'GET /contacts', addContact: 'POST /contacts' }) },
                    body: { component: 'textareaField', _label: 'Body', rows: 4, _placeholder: '{ }' }
                }, actions: { component: 'toolbar', align: 'end', children: {
                    send: { component: 'button', icon: 'player-play', _title: 'Send' } } } } }),
                calls: section('Last calls', { table: miniTable('$.data.testCalls', { endpoint: 'Endpoint',
                    statusCode: ['Status', { align: 'end' }], ms: ['Time (ms)', { align: 'end' }], at: ['At', { hideBelow: 'sm' }] },
                    { where: { connection: 'crm' } }) })
            } },
            params: { title: str('Test call', ['_title'], 'The heading'),
                calls: path('$.data.testCalls', ['children.calls.children.table.<-items'], 'The test calls') },
            slots: {} }
    ]
});

// ---- betaProgram
const WAIT = { waiting: 'Waiting', invited: 'Invited', joined: 'Joined', declined: 'Declined' };
const betaProgram_ = bundle('betaProgram', {
    title: 'Beta programs',
    sources: ['Magnetic beta gate (ideas)'],
    references: [{ name: n('beta-program', 'waitlist-status'), summary: 'Where a person is on a waitlist',
        values: values(WAIT) }],
    models: [
        { name: betaPlace, summary: 'A beta with a number of places and how many are taken',
            purposes: ['beta places', 'how many beta seats are left', 'open a beta'],
            fields: { name: F.str('Name', { required: true }), capacity: F.int('Places', { required: true,
                validators: { range: { min: 0 } } }), taken: F.int('Taken', { default: 0, validators: { range: { min: 0 } } }),
            opensOn: F.date('Opens'), closesOn: F.date('Closes'), open: F.bool('Open', { default: true }) } },
        { name: n('beta-program', 'waitlist-entry'), summary: 'A person waiting for a beta place, invited or joined',
            purposes: ['beta waitlist', 'invite people to the beta', 'who joined the beta'],
            fields: { place: F.ref(betaPlace, 'Beta', { required: true }), party: F.ref(PARTY, 'Person'),
                name: F.str('Name', { required: true }),
                email: F.str('Email', { sensitive: true, description: 'Personal data: kept on the authority' }),
                joinedAt: F.dt('Joined the list'), invitedOn: F.date('Invited'),
                status: F.code(n('beta-program', 'waitlist-status'), 'Status', { default: 'waiting' }),
                note: F.str('Why they want in') } }
    ],
    data: [
        { binding: 'betaPlaces', dataset: n('beta-program', 'sample-places'), model: betaPlace, records: {
            builder: { name: 'App builder beta', capacity: 200, taken: 164, opensOn: '2026-10-01', open: true },
            code: { name: 'Code mode', capacity: 50, taken: 50, opensOn: '2026-11-20', open: false }
        } },
        { binding: 'waitlist', dataset: n('beta-program', 'sample-waitlist'), model: n('beta-program', 'waitlist-entry'),
            records: {
            w1: { place: 'builder', name: 'Ana Ruiz', joinedAt: '2026-11-02T09:00:00Z', status: 'joined', invitedOn: '2026-11-05',
                note: 'Runs a bakery and wants an order app.' },
            w2: { place: 'builder', name: 'Ben Okafor', joinedAt: '2026-11-18T14:30:00Z', status: 'invited', invitedOn: '2026-12-01',
                note: 'Field surveys for a land trust.' },
            w3: { place: 'builder', name: 'Chloé Martin', joinedAt: '2026-11-29T11:12:00Z', status: 'waiting',
                note: 'Class rosters for a school.' },
            w4: { place: 'code', name: 'Dev Patel', joinedAt: '2026-11-21T08:45:00Z', status: 'waiting',
                note: 'Wants to edit the JSON by hand.' },
            w5: { place: 'builder', name: 'Eva Novak', joinedAt: '2026-10-30T17:05:00Z', status: 'declined', invitedOn: '2026-11-04' }
        } }
    ],
    logic: [{ name: n('beta-program', 'logic'), needs: { betaPlaces: { model: betaPlace },
        waitlist: { model: n('beta-program', 'waitlist-entry') } }, units: rules({
        waitFlow: statusFlow('waitlist', transitions(['waiting', 'invited', 'joined'],
            { waiting: ['declined'], invited: ['declined'] })),
        invitedOn: stampOn('waitlist', 'invited', 'invitedOn'),
        takenWithinCapacity: notAbove('betaPlaces', 'taken', 'capacity', 'betaPlaces: more places taken than there are'),
        closeWhenFull: { when: { path: '$.data.betaPlaces.{id}.taken',
            if: '$trigger >= $.data.betaPlaces.{id}.capacity' },
            do: [{ command: 'set', target: '$.data.betaPlaces.{id}.open', value: false }] }
    }) }],
    patterns: [
        { name: n('beta-program', 'waitlist'), summary: 'People waiting for the beta, in a column per status',
            purposes: ['waitlist board', 'invite from the waitlist', 'beta applicants'],
            tree: { component: 'panel', _title: 'Waitlist', children: {
                board: board('$.data.waitlist', 'status', WAIT, { '<-_title': '$row.name', '<-_subtitle': '$row.note' },
                    { labelField: 'name' }) } },
            params: { title: str('Waitlist', ['_title'], 'The heading'),
                entries: path('$.data.waitlist', ['children.board.<-records'], 'The waitlist entries') },
            slots: {} },
        { name: n('beta-program', 'places-admin'), summary: 'Each beta with its places taken against its capacity',
            purposes: ['beta places admin', 'seats left in a beta', 'close a full beta'],
            tree: { component: 'panel', _title: 'Beta places', children: {
                totals: stats({ waiting: stat('Waiting', 2), invited: stat('Invited', 1), joined: stat('Joined', 214) }),
                places: cardGrid('$.data.betaPlaces', { component: 'card', '<-_title': '$row.name', children: {
                    taken: { component: 'meter', _label: 'Taken', '<-value': '$row.taken', '<-max': '$row.capacity',
                        format: 'number' },
                    open: { component: 'switchField', _label: 'Open', '<-checked': '$row.open' } } })
            } },
            params: { title: str('Beta places', ['_title'], 'The heading'),
                places: path('$.data.betaPlaces', ['children.places.<-records'], 'The betas') },
            slots: {} },
        { name: n('beta-program', 'waitlist-list'), summary: 'Every waitlist entry with when they joined and their status',
            purposes: ['list of beta applicants', 'when people joined the waitlist', 'waitlist by status'],
            ...tableScreen({ phone: 2, id: 'waitlistList', title: 'Waitlist', records: '$.data.waitlist', add: false,
                cols: { name: 'Name', status: coded('Status', 'status', WAIT), joinedAt: 'Joined', invitedOn: 'Invited',
                    note: 'Why' } }) }
    ]
});

// ---- editor
const PART_KIND = { component: 'Component', model: 'Model', logic: 'Logic', reference: 'Reference', lens: 'Lens',
    theme: 'Theme', locale: 'Locale', icon: 'Icon' };
const editor_ = bundle('editor', {
    title: 'Editor tooling',
    sources: ['Magnetic editor and Statenet view (ideas)'],
    references: [{ name: n('editor', 'part-kind'), summary: 'The first-layer kinds of an owner’s tree',
        values: values(PART_KIND) }],
    models: [
        { name: n('editor', 'board-screen'), summary: 'A screen of an app placed on the screens board',
            purposes: ['screens board', 'arrange the screens of an app', 'map of an app’s screens'],
            fields: { name: F.str('Screen', { required: true, validators: { pattern: '^[a-z][a-z0-9-]*$' } }),
                title: F.str('Title'), x: F.num('X', { default: 0 }), y: F.num('Y', { default: 0 }),
                goesTo: F.str('Goes to'), home: F.bool('Home', { default: false }) } },
        { name: n('editor', 'tree-node'), summary: 'A node of an owner’s tree: an owner, a kind or a part',
            purposes: ['owner tree', 'parts of an owner by kind', 'radial tree of a workspace'],
            fields: { label: F.str('Label', { required: true }), kind: F.code(n('editor', 'part-kind'), 'Kind'),
                parent: F.ref(n('editor', 'tree-node'), 'Inside'), owner: F.str('Owner'), version: F.str('Version') } },
        { name: n('editor', 'state-entry'), summary: 'A path of an app’s state, its type and value as text',
            purposes: ['state inspector', 'what is in the state', 'record forms of the state'],
            fields: { path: F.str('Path', { required: true }), type: F.str('Type'), value: F.str('Value'),
                parent: F.ref(n('editor', 'state-entry'), 'Inside') } },
        { name: n('editor', 'locale-text'), summary: 'A text of an app in English and its translations',
            purposes: ['translate an app', 'texts by language', 'missing translations'],
            fields: { key: F.str('Key', { required: true }), en: F.str('English', { required: true }), de: F.str('German'),
                es: F.str('Spanish'), fr: F.str('French') } }
    ],
    data: [
        { binding: 'boardScreens', dataset: n('editor', 'sample-board-screens'), model: n('editor', 'board-screen'), records: {
            home: { name: 'home', title: 'Home', x: 0, y: 0, goesTo: 'products', home: true },
            products: { name: 'products', title: 'Products', x: 320, y: 0, goesTo: 'product' },
            product: { name: 'product', title: 'Product', x: 640, y: 0, goesTo: 'bag' },
            bag: { name: 'bag', title: 'Bag', x: 640, y: 240, goesTo: 'checkout' },
            checkout: { name: 'checkout', title: 'Checkout', x: 320, y: 240 }
        } },
        { binding: 'treeNodes', dataset: n('editor', 'sample-tree-nodes'), model: n('editor', 'tree-node'), records: {
            owner: { label: 'Acme Corporation', owner: 'acme' },
            models: { label: 'Models', kind: 'model', parent: 'owner' },
            components: { label: 'Components', kind: 'component', parent: 'owner' },
            themes: { label: 'Themes', kind: 'theme', parent: 'owner' },
            order: { label: 'order', kind: 'model', parent: 'models', version: '1.2.0' },
            customer: { label: 'customer', kind: 'model', parent: 'models', version: '1.0.0' },
            store: { label: 'store', kind: 'component', parent: 'components' },
            brand: { label: 'brand', kind: 'theme', parent: 'themes', version: '2.0.1' }
        } },
        { binding: 'stateEntries', dataset: n('editor', 'sample-state-entries'), model: n('editor', 'state-entry'), records: {
            data: { path: '$.data', type: 'object' },
            orders: { path: '$.data.orders', type: 'object', parent: 'data' },
            o1: { path: '$.data.orders.o1', type: 'object', parent: 'orders' },
            o1status: { path: '$.data.orders.o1.status', type: 'string', value: 'paid', parent: 'o1' },
            o1total: { path: '$.data.orders.o1.total', type: 'number', value: '1290', parent: 'o1' },
            runtime: { path: '$.runtime', type: 'object' }
        } },
        { binding: 'localeTexts', dataset: n('editor', 'sample-locale-texts'), model: n('editor', 'locale-text'), records: {
            addToBag: { key: 'addToBag', en: 'Add to bag', de: 'In den Warenkorb', es: 'Añadir a la bolsa', fr: 'Ajouter au panier' },
            checkout: { key: 'checkout', en: 'Checkout', de: 'Zur Kasse', es: 'Pagar', fr: 'Paiement' },
            yourOrders: { key: 'yourOrders', en: 'Your orders', de: 'Ihre Bestellungen' }
        } }
    ],
    logic: [{ name: n('editor', 'logic'), needs: { boardScreens: { model: n('editor', 'board-screen') } }, units: rules({
        screenUnique: unique('boardScreens', 'name', 'boardScreens: a screen of that name is on the board'),
        oneHome: { when: { path: '$.data.boardScreens.{id}.home',
            if: "$trigger === true && count($.data.boardScreens, 'home', true) > 1" },
            do: [{ command: 'reject', reason: 'boardScreens: an app has one home screen' }] }
    }) }],
    patterns: [
        { name: n('editor', 'screens-board'), summary: 'An app’s screens as cards on a pannable, zoomable board',
            purposes: ['screens board of an app', 'pan and zoom the screens', 'see how screens connect'],
            tree: { component: 'panel', _title: 'Screens', children: {
                tools: { component: 'toolbar', align: 'end', children: {
                    zoomOut: { component: 'button', variant: 'ghost', icon: 'zoom-out', _title: 'Zoom out',
                        on: { press: { command: 'zoomOut', target: '#screensBoard' } } },
                    zoomIn: { component: 'button', variant: 'ghost', icon: 'zoom-in', _title: 'Zoom in',
                        on: { press: { command: 'zoomIn', target: '#screensBoard' } } },
                    fit: { component: 'button', variant: 'soft', _title: 'Fit',
                        on: { press: { command: 'fit', target: '#screensBoard' } } } } },
                board: { component: 'viewport', '@id': 'screensBoard', _label: 'Screens board', grid: true,
                    content: cardGrid('$.data.boardScreens', { component: 'card', padding: 'sm', '<-_title': '$row.title',
                        '<-_subtitle': '$row.goesTo' }) }
            } },
            params: { title: str('Screens', ['_title'], 'The heading'),
                screens: path('$.data.boardScreens', ['children.board.content.<-records'], 'The screens on the board') },
            slots: {} },
        { name: n('editor', 'owner-tree'), summary: 'An owner’s parts as a tree diagram: the owner, its kinds, their parts',
            purposes: ['owner tree diagram', 'statenet view of a workspace', 'what an owner holds'],
            tree: { component: 'panel', _title: 'Statenet', children: {
                chart: { component: 'treeDiagram', _label: 'Owner tree', '<-nodes': '$.data.treeNodes', parentField: 'parent',
                    edgeStyle: 'bus', card: { component: 'card', padding: 'sm', '<-_title': '$row.label',
                        '<-_subtitle': '$row.version' } } } },
            params: { title: str('Statenet', ['_title'], 'The heading'),
                nodes: path('$.data.treeNodes', ['children.chart.<-nodes'], 'The nodes, each naming the one it is inside') },
            slots: {} },
        { name: n('editor', 'state-inspector'), summary: 'An app’s state as a tree beside the selected entry’s form',
            purposes: ['inspect the state', 'edit a value of the state', 'state tree and record form'],
            tree: { component: 'panel', _title: 'Inspector', layout: grid(3), children: {
                tree: section('State', { tree: { component: 'tree', '<-records': '$.data.stateEntries', parentField: 'parent',
                    labelField: 'path', selectable: 'single', expanded: ['data', 'orders', 'o1'] } }),
                entry: section('Entry', { form: { component: 'form', children: {
                    path: { component: 'textField', _label: 'Path', readonly: true, '<-value': '$.data.stateEntries.o1status.path' },
                    value: { component: 'textField', _label: 'Value', '<-value': '$.data.stateEntries.o1status.value' }
                }, actions: ok('Set') } }, { placement: { span: 2 } })
            } },
            params: { title: str('Inspector', ['_title'], 'The heading'),
                entries: path('$.data.stateEntries', ['children.tree.children.tree.<-records'], 'The state entries') },
            slots: {} },
        { name: n('editor', 'logic-form'), summary: 'A rule as a form: the path it watches, its condition and its commands',
            purposes: ['edit a rule', 'logic form', 'when this changes do that'],
            tree: { component: 'panel', _title: 'Rule', layout: grid(3), children: {
                form: section('When', { form: { component: 'form', layout: grid(2), children: {
                    path: { component: 'textField', placement: { span: 2 }, _label: 'Watch path', value: '$.data.orders.{id}.status' },
                    is: { component: 'textField', _label: 'Is', value: 'paid' },
                    if: { component: 'textField', _label: 'And if', value: '!$.data.orders.{id}.paidOn' },
                    command: { component: 'selectField', _label: 'Then', value: 'set',
                        options: options({ set: 'Set a value', reject: 'Refuse the change', navigate: 'Go to a screen' }) },
                    target: { component: 'textField', _label: 'Target', value: '$.data.orders.{id}.paidOn' }
                }, actions: ok('Save rule') } }, { placement: { span: 2 } }),
                trace: section('Last runs', { timeline: timeline('Runs', {
                    r1: { title: 'orders.o1.status → paid', time: 'Dec 3, 10:02', text: 'Set paidOn to 2026-12-03.' },
                    r2: { title: 'orders.o2.status → paid', time: 'Dec 3, 10:40', tone: 'warning', text: 'Skipped: paidOn was set.' } }) })
            } },
            params: { title: str('Rule', ['_title'], 'The heading') },
            slots: {} },
        { name: n('editor', 'locale-view'), summary: 'An app’s texts in English beside each language, edited in place',
            purposes: ['translation table', 'edit texts in German, Spanish and French', 'texts with no translation'],
            ...tableScreen({ phone: 2, id: 'localeTexts', title: 'Texts', records: '$.data.localeTexts', add: false,
                cols: { en: 'English', de: ['German', 'de', { edit: 'text' }], es: ['Spanish', 'es', { edit: 'text' }],
                    fr: ['French', 'fr', { edit: 'text' }], key: 'Key' } }) },
        { name: n('editor', 'part-kinds'), summary: 'An owner’s parts grouped by kind with their versions',
            purposes: ['parts by kind', 'versions of my parts', 'list an owner’s tree'],
            ...tableScreen({ phone: 2, id: 'partKinds', title: 'Parts', records: '$.data.treeNodes', add: false,
                cols: { label: 'Part', kind: coded('Kind', 'kind', PART_KIND), version: 'Version', owner: 'Owner' },
                extra: { groupBy: 'kind' } }) }
    ]
});

export const bundles = [partCatalog_, connection_, betaProgram_, editor_];
