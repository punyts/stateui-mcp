// The `common` scope: subjects most owners use, built on the universal bundle (statenet-library.md).
import { F, values, dated, fitsAll, partName, statusFlow, transitions, datesOrdered, tableScreen, path, str, columns,
    streamField, keyRules } from './lib.mjs';
import { titled } from './kit.mjs';

const S = 'common';
const n = (subject, name) => partName(S, subject, name);
const u = (subject, name) => partName('universal', subject, name);
const party = n('party', 'party');
const place = n('place', 'place');
const account = n('identity', 'account');
const rules = (units) => Object.fromEntries(Object.entries(units).map(([k, v]) => [`rules.${k}`, v]));

function bundle(subject, def) {
    return { scope: S, subject, key: `${S}.${subject}`, fits: fitsAll, preview: n(subject, 'preview'), ...def };
}
const ok = (title) => ({ component: 'toolbar', justify: 'end',
    children: { cancel: { component: 'button', variant: 'ghost', _title: 'Cancel' },
        ok: { component: 'button', _title: title, on: { press: { command: 'submit', target: '$parent' } } } } });
const grid = (cols = 2) => ({ type: 'grid', cols, collapseBelow: cols > 2 ? 'md' : 'sm', gap: cols > 2 ? 'lg' : 'md' });
const section = (title, children, { layout, ...extra } = {}) => ({ component: 'panel', variant: 'outline', ...extra,
    ...titled(title, children, layout) });
const terms = (record,
    items) => ({ component: 'descriptionList', '<-record': record,
        items: Object.fromEntries(Object.entries(items).map(([k, v]) => [k,
            typeof v === 'string' ? { _term: v, field: k } : { _term: v[0], field: k, ...v[1] }])) });
const options = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, { _label: v }]));

// ---- party
const party_ = bundle('party', {
    title: 'Parties',
    sources: ['Silverston (ideas)', 'Hay (ideas)', 'schema.org Person and Organization (ideas)',
        'vCard RFC 6350 (ideas)'],
    references: [
        { name: n('party', 'organization-form'), summary: 'Legal forms of an organization',
            values: values({ soleProprietor: 'Sole proprietor', partnership: 'Partnership', company: 'Company',
                nonProfit: 'Non-profit', publicBody: 'Public body', household: 'Household',
                researchGroup: 'Research group' }) },
        { name: n('party', 'name-type'), summary: 'Kinds of name a party goes by',
            values: values({ legal: 'Legal name', preferred: 'Preferred name', trading: 'Trading name',
                former: 'Former name' }) }
    ],
    models: [
        { name: party,
            summary: 'A person or an organization that takes part in things: the subject of roles, relationships and contact details',
            purposes: ['people and organizations in one directory', 'customers, suppliers and staff',
                'who a record is about', 'contacts of an organization'],
            fields: { displayName: F.str('Name', { description: 'The name shown everywhere, kept by the logic' }),
                parent: F.ref(party, 'Part of'), note: F.str('Note') },
            subtypes: {
                person: { summary: 'A human being',
                    fields: { givenName: F.str('Given name', { required: true }), familyName: F.str('Family name'),
                        jobTitle: F.str('Job title'), birthDate: F.date('Birth date', { sensitive: true }) } },
                organization: { summary: 'A company, body, household or group',
                    fields: { legalName: F.str('Legal name', { required: true }),
                        organizationForm: F.code(n('party', 'organization-form'), 'Legal form') } }
            } },
        { name: n('party', 'party-name'), summary: 'A dated name of a party, of one kind',
            purposes: ['former and trading names', 'name history of a party'],
            fields: { party: F.ref(party, 'Party', { required: true }), name: F.str('Name', { required: true }),
                nameType: F.code(n('party', 'name-type'), 'Kind', { default: 'legal' }), ...dated() } },
        { name: n('party', 'party-role'), summary: 'A role a party takes on for a time: customer, supplier, employee',
            purposes: ['customers and suppliers', 'which parties are employees', 'roles of a party over time'],
            roleOf: party, fields: { roleType: F.code(u('role', 'role-type'), 'Role', { required: true }) } },
        { name: n('party', 'party-relationship'), summary: 'A dated relationship from one party to another',
            purposes: ['who works for whom', 'partners and subsidiaries', 'family and household ties'],
            relates: { from: party, to: party },
            fields: { relationshipType: F.code(u('relationship', 'relationship-type'), 'Relationship',
                { required: true }) } },
        { name: n('party', 'enterprise-party'),
            summary: 'A party of an enterprise: its account manager, credit limit and tax region',
            purposes: ['credit limit of a customer', 'account manager of a client'],
            extends: party, fits: { form: ['enterprise'], field: ['any'], jurisdiction: ['any'] },
            fields: { accountManager: F.str('Account manager'),
                creditLimit: F.num('Credit limit', { validators: { range: { min: 0 } } }),
                currency: F.code(u('quantity', 'currency'), 'Currency'),
                taxRegion: F.code(u('contact-mechanism', 'country'), 'Tax region') } },
        { name: n('party', 'party-with-parent'),
            summary: 'A party joined with the organization it is part of: a person with their organization, a unit with its company',
            purposes: ['people with their organization', 'which company a contact works for', 'units of an organization'],
            composes: { party: { model: party, dataset: n('party', 'sample-parties') },
                organization: { model: party, dataset: n('party', 'sample-parties'), join: 'party.parent' } },
            fields: { name: F.str('Name', { from: 'party.displayName' }),
                kind: F.str('Kind', { expression: "coalesce($.party.subtype, 'party')" }),
                jobTitle: F.str('Job title', { from: 'party.jobTitle' }),
                organization: F.str('Organization', { from: 'organization.displayName' }),
                headline: F.str('Headline', { expression: "$.organization ? coalesce($.party.jobTitle, 'Member') + ', ' "
                    + "+ $.organization.displayName : coalesce($.party.jobTitle, $.party.legalName, $.party.displayName)" }) } }
    ],
    lenses: [{ name: n('party', 'person-to-account'),
        summary: 'A person as an identity account: the display name kept, the rest of the person dropped', from: party,
        to: account,
        operations: { keepName: { op: 'rename', field: 'displayName', to: 'displayName' },
            dropGiven: { op: 'remove', field: 'givenName' }, dropFamily: { op: 'remove', field: 'familyName' },
            dropJob: { op: 'remove', field: 'jobTitle' }, dropBirth: { op: 'remove', field: 'birthDate' },
            dropParent: { op: 'remove', field: 'parent' }, dropNote: { op: 'remove', field: 'note' },
            dropSubtype: { op: 'remove', field: 'subtype' },
            active: { op: 'add', field: 'status', default: 'active' } } }],
    data: [{ binding: 'parties', dataset: n('party', 'sample-parties'), model: party, records: {
        acme: { subtype: 'organization', legalName: 'Acme Corporation', displayName: 'Acme Corporation',
            organizationForm: 'company' },
        sales: { subtype: 'organization', legalName: 'Acme Sales', displayName: 'Acme Sales',
            organizationForm: 'company', parent: 'acme' },
        ops: { subtype: 'organization', legalName: 'Acme Operations', displayName: 'Acme Operations',
            organizationForm: 'company', parent: 'acme' },
        ana: { subtype: 'person', givenName: 'Ana', familyName: 'Ruiz', displayName: 'Ana Ruiz',
            jobTitle: 'Head of sales', parent: 'sales' },
        ben: { subtype: 'person', givenName: 'Ben', familyName: 'Okafor', displayName: 'Ben Okafor',
            jobTitle: 'Account manager', parent: 'sales' },
        chen: { subtype: 'person', givenName: 'Chen', familyName: 'Li', displayName: 'Chen Li', jobTitle: 'Plant lead',
            parent: 'ops' },
        raj: { subtype: 'person', givenName: 'Raj', familyName: 'Patel', displayName: 'Raj Patel' },
        dee: { subtype: 'person', givenName: 'Dee', familyName: 'Walsh', displayName: 'Dee Walsh' }
    } }],
    logic: [{ name: n('party', 'logic'), needs: { parties: { model: party } }, units: rules({
        nameFromGiven: { when: { path: '$.data.parties.{id}.givenName' },
            do: [{ command: 'set', target: '$.data.parties.{id}.displayName',
                value: "{{ trim($trigger + ' ' + coalesce($.data.parties.{id}.familyName, '')) }}" }] },
        nameFromFamily: { when: { path: '$.data.parties.{id}.familyName' },
            do: [{ command: 'set', target: '$.data.parties.{id}.displayName',
                value: "{{ trim(coalesce($.data.parties.{id}.givenName, '') + ' ' + $trigger) }}" }] },
        nameFromLegal: { when: { path: '$.data.parties.{id}.legalName' },
            do: [{ command: 'set', target: '$.data.parties.{id}.displayName', value: '{{ $trigger }}' }] },
        notOwnParent: { when: { path: '$.data.parties.{id}.parent', if: "$trigger === '{id}'" },
            do: [{ command: 'reject', reason: 'parties: a party is not part of itself' }] }
    }) }],
    components: [{ name: n('party', 'person-card'),
        summary: 'A card with a person’s avatar, name, job title and organization', category: 'content',
        purposes: ['show a person on a card', 'profile card of a contact', 'who someone is at a glance'],
        tree: { component: 'card',
            children: { head: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 4, gap: 'md' },
                children: { avatar: { component: 'avatar', _name: 'Ana Ruiz', size: 'lg' },
                    who: { component: 'panel', padding: 'none', placement: { span: 3 },
                        children: { name: { component: 'text', textRole: 'title', _text: 'Ana Ruiz' },
                            job: { component: 'text', muted: true, _text: 'Head of sales, Acme Sales' } } } } } } },
        exposes: [{ path: 'children.head.children.avatar._name',
            description: 'The name the avatar draws initials from' },
            { path: 'children.head.children.who.children.name._text', description: 'The name' },
            { path: 'children.head.children.who.children.job._text',
                description: 'The job title and organization' }] },
    { name: n('party', 'organization-card'),
        summary: 'A card with an organization’s name, legal form and the organization it is part of', category: 'content',
        purposes: ['show an organization on a card', 'company card in a directory', 'which group a unit belongs to'],
        tree: { component: 'card', padding: 'sm', _title: 'Acme Sales', _subtitle: 'Part of Acme Corporation', children: {
            form: { component: 'badge', variant: 'soft', _text: 'Company' } } },
        exposes: [{ path: '_title', description: 'The organization’s name' },
            { path: '_subtitle', description: 'The organization it is part of' },
            { path: 'children.form._text', description: 'Its legal form' }] }],
    patterns: [
        { name: n('party', 'directory'), summary: 'Every person and organization with a search box, grouped by kind',
            purposes: ['directory of people and organizations', 'search contacts', 'list of customers and suppliers'],
            ...tableScreen({ id: 'directory', title: 'Directory', records: '$.data.parties', add: 'Add party',
                cols: { displayName: 'Name', jobTitle: 'Job title', parent: 'Part of' },
                extra: { groupBy: 'subtype' } }) },
        { name: n('party', 'person-profile'), summary: 'A person’s card beside the details of their record',
            purposes: ['profile of a person', 'contact details of someone', 'who a person is and where they work'],
            tree: { component: 'panel', layout: { type: 'column', gap: 'md' }, children: { heading: { component: 'text', textRole: 'heading', _text: 'Person' }, body: { component: 'panel', padding: 'none', layout: grid(3), children: {
                card: { component: n('party', 'person-card'), placement: { span: 1 } },
                details: section('Details',
                    { terms: terms('$.data.parties.ana',
                        { displayName: 'Name', jobTitle: 'Job title', parent: 'Part of', note: 'Note' }) },
                    { placement: { span: 2 } })
            } } } },
            params: { title: str('Person', ['children.heading._text'], 'The heading'),
                person: path('$.data.parties.ana', ['children.body.children.details.children.terms.<-record'],
                    'The person described') },
            slots: { details: { path: 'children.body.children.details.children', description: 'More views of the person' } } },
        { name: n('party', 'org-chart'),
            summary: 'The organizations and people of a party as a chart from the top down',
            purposes: ['organization chart of a company', 'who belongs to which unit', 'structure of an organization'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'Organization' }, chart: { component: 'treeDiagram', _label: 'Organization chart',
                    '<-nodes': '$.data.parties', parentField: 'parent', edgeStyle: 'bus',
                    card: { component: 'card', padding: 'sm', '<-_title': '$row.displayName',
                        '<-_subtitle': '$row.jobTitle' } } } },
            params: { title: str('Organization', ['children.heading._text'], 'The heading'),
                parties: path('$.data.parties', ['children.chart.<-nodes'],
                    'The parties, each naming the one it is part of') },
            slots: {} },
        { name: n('party', 'merge-wizard'),
            summary: 'Merge two records of the same party: pick both, compare them, keep one',
            purposes: ['merge duplicate contacts', 'combine two customer records', 'clean up duplicates'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Merge parties' },
                steps: { component: 'stepper', active: 'compare', completed: ['pick'],
                    steps: { pick: { _label: 'Pick two' }, compare: { _label: 'Compare' },
                        confirm: { _label: 'Keep one' } } },
                compare: { component: 'panel', padding: 'none', layout: grid(2), children: {
                    left: section('Keep',
                        { terms: terms('$.data.parties.ana',
                            { displayName: 'Name', jobTitle: 'Job title', parent: 'Part of' }) }),
                    right: section('Merge into it',
                        { terms: terms('$.data.parties.ben',
                            { displayName: 'Name', jobTitle: 'Job title', parent: 'Part of' }) })
                } },
                actions: { component: 'toolbar', justify: 'end',
                    children: { back: { component: 'button', variant: 'ghost', _title: 'Back' },
                        merge: { component: 'button', tone: 'danger', _title: 'Merge' } } }
            } },
            params: { title: str('Merge parties', ['children.heading._text'], 'The heading'),
                keep: path('$.data.parties.ana', ['children.compare.children.left.children.terms.<-record'],
                    'The record kept'),
                merge: path('$.data.parties.ben', ['children.compare.children.right.children.terms.<-record'],
                    'The record merged into it') },
            slots: {} }
    ]
});

// ---- place
const place_ = bundle('place', {
    title: 'Places',
    sources: ['schema.org Place (ideas)', 'GeoNames feature classes (ideas)'],
    references: [{ name: n('place', 'place-type'), summary: 'Kinds of place, from a country down to a room',
        values: values({ country: 'Country', region: 'Region', city: 'City', site: 'Site', building: 'Building',
            floor: 'Floor', room: 'Room', area: 'Area' }) }],
    models: [{ name: place, summary: 'A place with a name, a kind, a position and the place it is inside',
        purposes: ['sites, buildings and rooms', 'where something is', 'places on a map', 'rooms of a floor'],
        fields: { name: F.str('Name', { required: true }),
            placeType: F.code(n('place', 'place-type'), 'Kind', { required: true }), parent: F.ref(place, 'Inside'),
            lat: F.num('Latitude', { validators: { range: { min: -90, max: 90 } } }),
            lng: F.num('Longitude', { validators: { range: { min: -180, max: 180 } } }),
            capacity: F.int('Capacity', { validators: { range: { min: 0 } } }), address: F.str('Address') } },
        { name: n('place', 'place-with-parent'),
            summary: 'A place joined with the place it is inside: a room with its floor, a building with its site',
            purposes: ['rooms with their floor', 'where a place is inside', 'places by building'],
            composes: { place: { model: place, dataset: n('place', 'sample-places') },
                inside: { model: place, dataset: n('place', 'sample-places'), join: 'place.parent' } },
            fields: { name: F.str('Name', { from: 'place.name' }),
                placeType: F.str('Kind', { from: 'place.placeType' }),
                inside: F.str('Inside', { from: 'inside.name' }), capacity: F.int('Capacity', { from: 'place.capacity' }),
                label: F.str('Label', { expression: "$.inside ? $.place.name + ', ' + $.inside.name : $.place.name" }) } }],
    data: [{ binding: 'places', dataset: n('place', 'sample-places'), model: place, records: {
        hq: { name: 'Head office', placeType: 'site', lat: 40.7484, lng: -73.9857,
            address: '350 Fifth Avenue, New York' },
        berlin: { name: 'Berlin studio', placeType: 'site', lat: 52.5291, lng: 13.4017,
            address: 'Torstraße 12, Berlin' },
        tower: { name: 'Tower', placeType: 'building', parent: 'hq' },
        floor2: { name: 'Second floor', placeType: 'floor', parent: 'tower' },
        roomA: { name: 'Room A', placeType: 'room', parent: 'floor2', capacity: 8 },
        roomB: { name: 'Room B', placeType: 'room', parent: 'floor2', capacity: 4 },
        roomC: { name: 'Room C', placeType: 'room', parent: 'floor2', capacity: 12 },
        roomD: { name: 'Quiet room', placeType: 'room', parent: 'floor2', capacity: 2 }
    } }],
    logic: [{ name: n('place', 'logic'), needs: { places: { model: place } },
        units: rules({ notOwnParent: { when: { path: '$.data.places.{id}.parent', if: "$trigger === '{id}'" },
            do: [{ command: 'reject', reason: 'places: a place is not inside itself' }] } }) }],
    components: [
    { name: n('place', 'place-card'),
        summary: 'A place on a card: its name, the place it is inside, its kind and how many it holds', category: 'content',
        purposes: ['show a room on a card', 'place details at a glance', 'meeting room with capacity'],
        tree: { component: 'card', padding: 'sm', _title: 'Room A', _subtitle: 'Second floor', children: {
            facts: { component: 'toolbar', overflow: 'wrap', children: {
                kind: { component: 'badge', variant: 'soft', _text: 'Room' },
                capacity: { component: 'badge', variant: 'outline', _text: '8 people' } } } } },
        exposes: [{ path: '_title', description: 'The place’s name' },
            { path: '_subtitle', description: 'The place it is inside, or its address' },
            { path: 'children.facts.children.kind._text', description: 'Its kind' },
            { path: 'children.facts.children.capacity._text', description: 'How many people it holds' }] }
    ],
    patterns: [
    ]
});

// ---- event
const eventStatus = transitions(['planned', 'confirmed', 'held'],
    { planned: ['cancelled'], confirmed: ['cancelled', 'postponed'], postponed: ['confirmed', 'cancelled'] });
const event_ = bundle('event', {
    title: 'Events',
    sources: ['iCalendar RFC 5545 (ideas)', 'schema.org Event (ideas)'],
    references: [
        { name: n('event', 'event-status'), summary: 'Where an event is in its life',
            values: values({ planned: 'Planned', confirmed: 'Confirmed', postponed: 'Postponed', cancelled: 'Cancelled',
                held: 'Held' }) },
        { name: n('event', 'rsvp'), summary: 'An answer to an invitation',
            values: values({ invited: 'Invited', going: 'Going', maybe: 'Maybe', declined: 'Declined' }) },
        { name: n('event', 'participation-role'), summary: 'The part someone plays at an event',
            values: values({ organizer: 'Organizer', speaker: 'Speaker', attendee: 'Attendee', optional: 'Optional' }) }
    ],
    models: [
        { name: n('event', 'event'),
            summary: 'Something that happens at a time and a place: a meeting, a class, a launch',
            purposes: ['meetings and appointments', 'events on a calendar', 'classes and sessions', 'plan an event'],
            fields: { title: F.str('Title', { required: true }), start: F.dt('Starts', { required: true }),
                end: F.dt('Ends'), allDay: F.bool('All day', { default: false }), place: F.ref(place, 'Where'),
                status: F.code(n('event', 'event-status'), 'Status', { default: 'planned' }),
                description: F.str('Description'), room: F.str('Room') } },
        { name: n('event', 'participation'), summary: 'A party invited to an event, in a role, and their answer',
            purposes: ['who is invited', 'RSVP to an event', 'attendees and speakers'],
            relates: { from: n('event', 'event'), to: party },
            fields: { role: F.code(n('event', 'participation-role'), 'Role', { default: 'attendee' }),
                rsvp: F.code(n('event', 'rsvp'), 'Answer', { default: 'invited' }), name: F.str('Name') } }
    ],
    data: [
        { binding: 'events', dataset: n('event', 'sample-events'), model: n('event', 'event'), records: {
            e1: { title: 'Team planning', start: '2026-12-01T09:00:00Z', end: '2026-12-01T10:30:00Z',
                status: 'confirmed', room: 'Room A' },
            e2: { title: 'Customer visit', start: '2026-12-03T14:00:00Z', end: '2026-12-03T16:00:00Z',
                status: 'planned', room: 'Room C' },
            e3: { title: 'Launch party', start: '2026-12-10T18:00:00Z', end: '2026-12-10T21:00:00Z',
                status: 'confirmed', room: 'Roof' },
            e4: { title: 'Year review', start: '2026-12-17T13:00:00Z', end: '2026-12-17T15:00:00Z', status: 'planned',
                room: 'Room A' }
        } },
        { binding: 'participations', dataset: n('event', 'sample-participations'), model: n('event', 'participation'),
            records: {
            p1: { from: 'e3', to: 'ana', fromDate: '2026-11-20', role: 'organizer', rsvp: 'going', name: 'Ana Ruiz' },
            p2: { from: 'e3', to: 'ben', fromDate: '2026-11-20', role: 'attendee', rsvp: 'maybe', name: 'Ben Okafor' },
            p3: { from: 'e3', to: 'chen', fromDate: '2026-11-20', role: 'speaker', rsvp: 'invited', name: 'Chen Li' }
        } }
    ],
    logic: [{ name: n('event', 'logic'), needs: { events: { model: n('event', 'event') } },
        units: rules({ eventFlow: statusFlow('events', eventStatus), ...datesOrdered('events', 'start', 'end') }) }],
    components: [
    { name: n('event', 'event-summary-card'),
        summary: 'An event on a card: its title, when and where, its status and how many are going', category: 'content',
        purposes: ['event summary card', 'next event at a glance', 'when and where an event is'],
        tree: { component: 'card', padding: 'sm', _title: 'Launch party', _subtitle: '10 December, 18:00 to 21:00, Roof',
            children: { facts: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'sm' },
                children: { status: { component: 'badge', variant: 'soft', tone: 'success', _text: 'Confirmed' },
                    going: { component: 'stat', size: 'sm', _label: 'Going', value: 1 } } } } },
        exposes: [{ path: '_title', description: 'The event’s title' },
            { path: '_subtitle', description: 'When and where it is' },
            { path: 'children.facts.children.status._text', description: 'Its status' },
            { path: 'children.facts.children.going.value', description: 'How many said they are going' }] }
    ],
    patterns: [
        { name: n('event', 'invite'), summary: 'Invite people to an event: its title, time, place and guests',
            purposes: ['invite people to a meeting', 'plan an event', 'send an invitation'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'Invite' }, form: { component: 'form', layout: grid(2), children: {
                title: { component: 'textField', placement: { span: 2 }, _label: 'Title', required: true,
                    '<-value': '$.data.events.e3.title' },
                start: { component: 'textField', _label: 'Starts', '<-value': '$.data.events.e3.start' },
                end: { component: 'textField', _label: 'Ends', '<-value': '$.data.events.e3.end' },
                room: { component: 'textField', _label: 'Where', '<-value': '$.data.events.e3.room' },
                guests: { component: 'multiSelectField', _label: 'Guests', allowCustom: true,
                    options: options({ ana: 'Ana Ruiz', ben: 'Ben Okafor', chen: 'Chen Li' }) },
                description: { component: 'textareaField', placement: { span: 2 }, _label: 'Description', rows: 3 }
            }, actions: ok('Send invitations') } } },
            params: { title: str('Invite', ['children.heading._text'], 'The heading') }, slots: {} },
        { name: n('event', 'rsvp-card'), summary: 'The invitation a guest answers: the event and going, maybe or no',
            purposes: ['answer an invitation', 'RSVP to an event', 'say whether you will come'],
            tree: { component: 'panel', layout: { type: 'column', gap: 'md' }, children: { heading: { component: 'text', textRole: 'heading', _text: 'Invitation' }, body: { component: 'panel', padding: 'none', layout: grid(3), children: {
                card: { component: 'card', placement: { span: 2 }, '<-_title': '$.data.events.e3.title',
                    _subtitle: 'You are invited', children: {
                    terms: terms('$.data.events.e3', { start: 'Starts', end: 'Ends', room: 'Where' }),
                    answer: { component: 'segmented', _label: 'Your answer', '<-value': '$.data.participations.p2.rsvp',
                        options: options({ going: 'Going', maybe: 'Maybe', declined: 'No' }) }
                } },
                guests: section('Guests',
                    { list: { component: 'table', stackBelow: 'sm', '<-items': '$.data.participations', where: { from: 'e3' },
                        columns: columns({ name: 'Name', rsvp: 'Answer' }) } })
            } } } },
            params: { title: str('Invitation', ['children.heading._text'], 'The heading'),
                guests: path('$.data.participations', ['children.body.children.guests.children.list.<-items'],
                    'The participations of the event') },
            slots: {} }
    ]
});

// ---- document
const docFlow = transitions(['draft', 'inReview', 'approved', 'published'],
    { inReview: ['draft'], published: ['archived'] });
const document_ = bundle('document', {
    title: 'Documents',
    sources: ['Dublin Core (ideas)', 'schema.org CreativeWork (ideas)'],
    references: [
        { name: n('document', 'document-status'), summary: 'Where a document is in its life',
            values: values({ draft: 'Draft', inReview: 'In review', approved: 'Approved', published: 'Published',
                archived: 'Archived' }) },
        { name: n('document', 'document-type'), summary: 'Kinds of document',
            values: values({ memo: 'Memo', report: 'Report', policy: 'Policy', procedure: 'Procedure', letter: 'Letter',
                article: 'Article' }) }
    ],
    models: [
        { name: n('document', 'document'),
            summary: 'A written document with a title, a body of rich text, a status and a version',
            purposes: ['write and keep documents', 'policies and procedures', 'reports with versions',
                'review and publish a text'],
            fields: { title: F.str('Title', { required: true }),
                documentType: F.code(n('document', 'document-type'), 'Kind', { default: 'memo' }),
                body: F.any('Body', { description: 'A rich-text value' }), summary: F.str('Summary'),
                status: F.code(n('document', 'document-status'), 'Status', { default: 'draft' }),
                version: F.int('Version', { default: 1 }), author: F.ref(party, 'Author'),
                updated: F.date('Updated') } },
        { name: n('document', 'section'), summary: 'A section of a document, inside another section',
            purposes: ['outline of a document', 'chapters and sections'],
            fields: { document: F.ref(n('document', 'document'), 'Document', { required: true }),
                title: F.str('Title', { required: true }), parent: F.ref(n('document', 'section'), 'Inside'),
                text: F.str('Text') } },
        { name: n('document', 'section-with-document'),
            summary: 'A section joined with its document: the document’s title, status and version beside the section',
            purposes: ['sections with their document', 'which document a section is in', 'sections of documents in review'],
            composes: { section: { model: n('document', 'section'), dataset: n('document', 'sample-sections') },
                document: { model: n('document', 'document'), dataset: n('document', 'sample-documents'),
                    join: 'section.document' } },
            fields: { title: F.str('Section', { from: 'section.title' }),
                documentTitle: F.str('Document', { from: 'document.title' }),
                status: F.code(n('document', 'document-status'), 'Status', { from: 'document.status' }),
                version: F.int('Version', { from: 'document.version' }) } }
    ],
    data: [
        { binding: 'documents', dataset: n('document', 'sample-documents'), model: n('document', 'document'), records: {
            d1: { title: 'Travel policy', documentType: 'policy', summary: 'How we book and pay for travel.',
                status: 'published', version: 3, updated: '2026-10-01' },
            d2: { title: 'Travel policy', documentType: 'policy',
                summary: 'How we book, pay for and report travel, with the new limits.', status: 'inReview', version: 4,
                updated: '2026-11-25' },
            d3: { title: 'Quarterly report', documentType: 'report', summary: 'Results for the third quarter.',
                status: 'draft', version: 1, updated: '2026-11-28', body: {} }
        } },
        { binding: 'sections', dataset: n('document', 'sample-sections'), model: n('document', 'section'), records: {
            s1: { document: 'd2', title: 'Purpose' }, s2: { document: 'd2', title: 'Booking' },
            s3: { document: 'd2', title: 'Flights', parent: 's2' },
            s4: { document: 'd2', title: 'Hotels', parent: 's2' }, s5: { document: 'd2', title: 'Expenses' },
            s6: { document: 'd2', title: 'Limits', parent: 's5' }
        } }
    ],
    logic: [{ name: n('document', 'logic'), needs: { documents: { model: n('document', 'document') } },
        units: rules({ documentFlow: statusFlow('documents', docFlow) }) }],
    components: [
    { name: n('document', 'document-card'),
        summary: 'A document on a card: its title, kind, status, version and when it was last changed', category: 'content',
        purposes: ['document card in a library', 'status and version of a document', 'a policy at a glance'],
        tree: { component: 'card', padding: 'sm', _title: 'Travel policy', _subtitle: 'Updated 25 November 2026',
            children: { badges: { component: 'toolbar', overflow: 'wrap', children: {
                kind: { component: 'badge', variant: 'outline', _text: 'Policy' },
                status: { component: 'badge', variant: 'soft', tone: 'warning', _text: 'In review' },
                version: { component: 'badge', variant: 'outline', _text: 'Version 4' } } },
                summary: { component: 'text', muted: true, truncate: 2,
                    _text: 'How we book, pay for and report travel, with the new limits.' } } },
        exposes: [{ path: '_title', description: 'The document’s title' },
            { path: '_subtitle', description: 'When it was last changed' },
            { path: 'children.badges.children.kind._text', description: 'Its kind' },
            { path: 'children.badges.children.status._text', description: 'Its status' },
            { path: 'children.badges.children.version._text', description: 'Its version' },
            { path: 'children.summary._text', description: 'Its summary' }] }
    ],
    patterns: [
        { name: n('document', 'editor'), summary: 'Write a document: its title and its body in a rich-text editor',
            purposes: ['write a document', 'edit a policy', 'rich text editor with a title'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Edit document' }, form: { component: 'form', children: {
                title: { component: 'textField', _label: 'Title', required: true,
                    '<-value': '$.data.documents.d3.title' },
                body: { component: 'richTextField', _label: 'Body', '<-value': '$.data.documents.d3.body' }
            }, actions: ok('Save') } } },
            params: { title: str('Edit document', ['children.heading._text'], 'The heading') }, slots: {} },
        { name: n('document', 'reader'), summary: 'Read a document: its title, status and text in a narrow column',
            purposes: ['read a published document', 'policy reader', 'view a report'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Travel policy' },
                meta: { component: 'toolbar',
                    children: { status: { component: 'badge', variant: 'soft', tone: 'success', _text: 'Published' },
                        version: { component: 'badge', variant: 'outline', _text: 'Version 3' } } },
                text: { component: 'text', '<-_text': '$.data.documents.d1.summary' }
            } },
            params: { title: str('Travel policy', ['children.heading._text'], 'The heading') },
            slots: { body: { path: 'children', description: 'The body of the document' } } }
    ]
});

// ---- media
const media_ = bundle('media', {
    title: 'Media',
    sources: ['schema.org MediaObject (ideas)', 'EXIF (field names as facts)'],
    references: [{ name: n('media', 'media-kind'), summary: 'Kinds of media',
        values: values({ image: 'Image', video: 'Video', audio: 'Audio', document: 'Document' }) }],
    models: [
        { name: n('media', 'album'), summary: 'A named set of media items',
            purposes: ['photo albums', 'group media by event'],
            fields: { name: F.str('Name', { required: true }), cover: F.str('Cover item') } },
        { name: n('media', 'media-item'),
            summary: 'A photo, video or recording: its stream record, title, album and when it was taken',
            purposes: ['photos and videos', 'a gallery of images', 'recordings of a meeting', 'media library'],
            fields: { title: F.str('Title', { required: true }),
                kind: F.code(n('media', 'media-kind'), 'Kind', { default: 'image' }), media: streamField('Media'),
                album: F.ref(n('media', 'album'), 'Album'), takenAt: F.date('Taken'), caption: F.str('Caption'),
                credit: F.str('Credit') } }
    ],
    data: [
        { binding: 'albums', dataset: n('media', 'sample-albums'), model: n('media', 'album'),
            records: { launch: { name: 'Launch' }, office: { name: 'Office' }, team: { name: 'Team day' } } },
        { binding: 'mediaItems', dataset: n('media', 'sample-media-items'), model: n('media', 'media-item'), records: {
            m1: { title: 'Stage', kind: 'image', album: 'launch', takenAt: '2026-10-10',
                caption: 'The stage before doors open',
                media: { type: 'image/jpeg', size: 812000, source: 'sha256:a1' } },
            m2: { title: 'Crowd', kind: 'image', album: 'launch', takenAt: '2026-10-10',
                media: { type: 'image/jpeg', size: 1020000, source: 'sha256:a2' } },
            m3: { title: 'Keynote', kind: 'video', album: 'launch', takenAt: '2026-10-10',
                media: { type: 'video/mp4', size: 48000000, duration: 1260, source: 'sha256:a3' } },
            m4: { title: 'New desks', kind: 'image', album: 'office', takenAt: '2026-09-02',
                media: { type: 'image/jpeg', size: 640000, source: 'sha256:a4' } },
            m5: { title: 'Podcast episode', kind: 'audio', album: 'team', takenAt: '2026-08-15',
                media: { type: 'audio/mpeg', size: 22000000, duration: 1830, source: 'sha256:a5' } }
        } }
    ],
    patterns: [
        { name: n('media', 'player'), summary: 'Play a video or recording, with its details beside it',
            purposes: ['play a video', 'listen to a recording', 'watch a talk'],
            tree: { component: 'panel', layout: { type: 'column', gap: 'md' }, children: { heading: { component: 'text', textRole: 'heading', _text: 'Keynote' }, body: { component: 'panel', padding: 'none', layout: grid(3), children: {
                player: { component: 'mediaPlayer', placement: { span: 2 }, kind: 'video', _label: 'Keynote' },
                details: section('Details',
                    { terms: terms('$.data.mediaItems.m3', { title: 'Title', album: 'Album', takenAt: 'Taken' }) })
            } } } },
            params: { title: str('Keynote', ['children.heading._text'], 'The heading'),
                item: path('$.data.mediaItems.m3', ['children.body.children.details.children.terms.<-record'], 'The item played') },
            slots: {} },
        { name: n('media', 'uploader'), summary: 'Upload photos, video and audio into an album',
            purposes: ['upload photos', 'add media to an album', 'drop files to upload'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Upload' }, form: { component: 'form', children: {
                album: { component: 'selectField', _label: 'Album', value: 'launch',
                    options: options({ launch: 'Launch', office: 'Office', team: 'Team day' }) },
                files: { component: 'fileField', _label: 'Files', accept: ['image/*', 'video/*', 'audio/*'],
                    maxFiles: 50 }
            }, actions: ok('Upload') } } },
            params: { title: str('Upload', ['children.heading._text'], 'The heading') }, slots: {} }
    ]
});

// ---- dataset
const dataset_ = bundle('dataset', {
    title: 'Datasets',
    sources: ['W3C DCAT (adapted)', 'Dublin Core (ideas)', 'SPDX license identifiers (values as facts)'],
    references: [
        { name: n('dataset', 'license'),
            summary: 'Licenses a dataset is published under, by their SPDX identifier in camelCase',
            values: values({ ccBy40: { label: 'CC BY 4.0', description: 'CC-BY-4.0' },
                ccBySa40: { label: 'CC BY-SA 4.0', description: 'CC-BY-SA-4.0' },
                cc0: { label: 'CC0 1.0', description: 'CC0-1.0' }, odbl: { label: 'ODbL 1.0', description: 'ODbL-1.0' },
                proprietary: { label: 'All rights reserved', description: 'No open license' } }) },
        { name: n('dataset', 'access-level'), summary: 'Who may get a dataset',
            values: values({ public: 'Public', restricted: 'On request', private: 'Private' }) }
    ],
    models: [{ name: n('dataset', 'dataset'),
        summary: 'A published set of data: its title, publisher, license, access and keywords',
        purposes: ['publish a dataset', 'data catalog', 'license and access of data', 'find datasets by keyword'],
        fields: { title: F.str('Title', { required: true }), description: F.str('Description'),
            publisher: F.str('Publisher'), license: F.code(n('dataset', 'license'), 'License'),
            accessLevel: F.code(n('dataset', 'access-level'), 'Access', { default: 'private' }),
            issued: F.date('Issued'), modified: F.date('Modified'), keywords: F.arr('Keywords'),
            records: F.int('Records'), landingUrl: F.url('Landing page') } }],
    data: [{ binding: 'datasets', dataset: n('dataset', 'sample-datasets'), model: n('dataset', 'dataset'), records: {
        river: { title: 'River temperatures 2020–2026', description: 'Hourly water temperature at twelve stations.',
            publisher: 'Field lab', license: 'ccBy40', accessLevel: 'public', issued: '2026-03-01',
            modified: '2026-11-01', keywords: ['water', 'temperature'], records: 610000 },
        survey: { title: 'Household survey', description: 'Answers of the 2026 household survey, anonymized.',
            publisher: 'Field lab', license: 'proprietary', accessLevel: 'restricted', issued: '2026-07-15',
            keywords: ['survey'], records: 4200 },
        draft: { title: 'Soil samples', description: 'Not yet checked.', publisher: 'Field lab', accessLevel: 'private',
            records: 380 }
    } }],
    logic: [{ name: n('dataset', 'logic'), needs: { datasets: { model: n('dataset', 'dataset') } }, units: rules({
        licenseRequired: { when: { path: '$.data.datasets.{id}.accessLevel', is: 'public',
            if: '!$.data.datasets.{id}.license' },
            do: [{ command: 'reject', reason: 'datasets: a public dataset names its license' }] },
        licenseKept: { when: { path: '$.data.datasets.{id}.license',
            if: "!$trigger && $.data.datasets.{id}.accessLevel === 'public'" },
            do: [{ command: 'reject', reason: 'datasets: a public dataset names its license' }] }
    }) }],
    patterns: [
        { name: n('dataset', 'catalog'), summary: 'Every dataset with its license, access and size',
            purposes: ['browse a data catalog', 'find a dataset', 'datasets of a lab'],
            ...tableScreen({ id: 'datasetCatalog', title: 'Datasets', records: '$.data.datasets', add: 'Add dataset',
                cols: { title: 'Title', license: 'License', accessLevel: 'Access',
                    records: ['Records', 'records', { align: 'end', format: 'number' }], modified: 'Modified' } }) },
        { name: n('dataset', 'landing-page'),
            summary: 'The page of one dataset: what it holds, its license and a download',
            purposes: ['landing page of a dataset', 'cite and download data', 'describe a dataset'],
            tree: { component: 'panel', layout: { type: 'column', gap: 'md' }, children: { heading: { component: 'text', textRole: 'heading', '<-_text': '$.data.datasets.river.title' }, body: { component: 'panel', padding: 'none', layout: grid(3), children: {
                about: section('About',
                    { text: { component: 'text', '<-_text': '$.data.datasets.river.description' },
                        keywords: { component: 'chipList', _label: 'Keywords', removable: false,
                            items: { water: { text: 'water' }, temperature: { text: 'temperature' } } } },
                    { placement: { span: 2 } }),
                facts: section('Facts',
                    { terms: terms('$.data.datasets.river',
                        { publisher: 'Publisher', license: 'License', issued: 'Issued',
                            records: ['Records', { format: 'number' }] }),
                        get: { component: 'toolbar',
                            children: { download: { component: 'button', icon: 'download', _title: 'Download' } } } })
            } } } },
            params: { dataset: path('$.data.datasets.river', ['children.body.children.facts.children.terms.<-record'],
                'The dataset described') },
            slots: {} },
        { name: n('dataset', 'sharing'), summary: 'Who may get a dataset and under which license',
            purposes: ['set the access of a dataset', 'choose a license', 'share data on request'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Sharing' }, form: { component: 'form', children: {
                access: { component: 'segmented', _label: 'Access', '<-value': '$.data.datasets.survey.accessLevel',
                    options: options({ public: 'Public', restricted: 'On request', private: 'Private' }) },
                license: { component: 'selectField', _label: 'License', '<-value': '$.data.datasets.survey.license',
                    options: options({ ccBy40: 'CC BY 4.0', ccBySa40: 'CC BY-SA 4.0', cc0: 'CC0 1.0', odbl: 'ODbL 1.0',
                        proprietary: 'All rights reserved' }) },
                note: { component: 'alert', tone: 'info', _text: 'A public dataset names its license.' }
            }, actions: ok('Save') } } },
            params: { title: str('Sharing', ['children.heading._text'], 'The heading') }, slots: {} }
    ]
});

// ---- citation
const citation_ = bundle('citation', {
    title: 'Citations',
    sources: ['CSL (ideas)', 'BibTeX entry types (ideas)', 'DOI Handbook (pattern as fact)'],
    references: [{ name: n('citation', 'citation-kind'), summary: 'Kinds of cited work',
        values: values({ article: 'Journal article', book: 'Book', chapter: 'Chapter', conference: 'Conference paper',
            dataset: 'Dataset', software: 'Software', report: 'Report', web: 'Web page' }) }],
    models: [{ name: n('citation', 'citation'), summary: 'A work cited: its authors, title, year, venue and DOI',
        purposes: ['keep a bibliography', 'cite a paper', 'references of a report', 'import a work by DOI'],
        fields: { kind: F.code(n('citation', 'citation-kind'), 'Kind', { default: 'article' }),
            authors: F.str('Authors', { required: true }), title: F.str('Title', { required: true }),
            year: F.int('Year', { validators: { range: { min: 1000, max: 2200 } } }),
            venue: F.str('Journal or publisher'), volume: F.str('Volume'), pages: F.str('Pages'),
            doi: F.str('DOI', { validators: { pattern: '^10\\.[0-9]{4,9}/\\S+$' } }), url: F.url('URL'),
            formatted: F.str('Formatted', { description: 'The citation as printed, kept by the logic' }) } }],
    data: [{ binding: 'citations', dataset: n('citation', 'sample-citations'), model: n('citation', 'citation'),
        records: {
        c1: { kind: 'article', authors: 'Ruiz, A.; Li, C.', title: 'Warming rivers and their fish', year: 2025,
            venue: 'Journal of Freshwater Studies', volume: '12', pages: '45–61', doi: '10.5555/fws.2025.045',
            formatted: 'Ruiz, A.; Li, C. (2025). Warming rivers and their fish. Journal of Freshwater Studies.' },
        c2: { kind: 'book', authors: 'Okafor, B.', title: 'Field methods', year: 2022, venue: 'Lab Press',
            formatted: 'Okafor, B. (2022). Field methods. Lab Press.' },
        c3: { kind: 'dataset', authors: 'Field lab', title: 'River temperatures 2020–2026', year: 2026,
            venue: 'Field lab', doi: '10.5555/rt.2026',
            formatted: 'Field lab (2026). River temperatures 2020–2026. Field lab.' }
    } }],
    logic: [{ name: n('citation', 'logic'), needs: { citations: { model: n('citation', 'citation') } }, units: rules({
        formatOnTitle: { when: { path: '$.data.citations.{id}.title' },
            do: [{ command: 'set', target: '$.data.citations.{id}.formatted',
                value: "{{ $.data.citations.{id}.authors + ' (' + $.data.citations.{id}.year + '). ' + $trigger + '. ' + coalesce($.data.citations.{id}.venue, '') + '.' }}" }] }
    }) }],
    patterns: [
        { name: n('citation', 'formatter'), summary: 'A citation’s fields beside it as printed',
            purposes: ['format a citation', 'see a reference as printed', 'copy a citation'],
            tree: { component: 'panel', layout: { type: 'column', gap: 'md' }, children: { heading: { component: 'text', textRole: 'heading', _text: 'Citation' }, body: { component: 'panel', padding: 'none', layout: grid(2), children: {
                fields: section('Fields',
                    { form: { component: 'form',
                        children: { authors: { component: 'textField', _label: 'Authors',
                            '<-value': '$.data.citations.c1.authors' },
                            title: { component: 'textField', _label: 'Title', '<-value': '$.data.citations.c1.title' },
                            year: { component: 'numberField', _label: 'Year', '<-value': '$.data.citations.c1.year' },
                            venue: { component: 'textField', _label: 'Journal or publisher',
                                '<-value': '$.data.citations.c1.venue' } } } }),
                printed: section('As printed',
                    { text: { component: 'text', '<-_text': '$.data.citations.c1.formatted' } })
            } } } },
            params: { title: str('Citation', ['children.heading._text'], 'The heading') }, slots: {} },
        { name: n('citation', 'doi-import'), summary: 'Add a reference by its DOI and check what was found',
            purposes: ['import a paper by DOI', 'look up a reference', 'add a citation quickly'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Add by DOI' },
                form: { component: 'form',
                    children: { doi: { component: 'textField', _label: 'DOI', _placeholder: '10.1000/xyz123',
                        '<-value': '$.data.citations.c3.doi' } },
                    actions: { component: 'toolbar', justify: 'end',
                        children: { find: { component: 'button', icon: 'search', _title: 'Look up' } } } },
                found: section('Found',
                    { terms: terms('$.data.citations.c3',
                        { authors: 'Authors', title: 'Title', year: 'Year', venue: 'Publisher' }) })
            } },
            params: { title: str('Add by DOI', ['children.heading._text'], 'The heading'),
                found: path('$.data.citations.c3', ['children.found.children.terms.<-record'], 'The reference found') },
            slots: {} }
    ]
});

// ---- communication
// The commands that send the message whose key the expression k gives: a text through the text connection, anything
// else as mail through the mail connection, its raw message built by mailBuild
const sendOf = (k) => {
    const m = `at($.data.messages, ${k})`;
    return [{ command: 'merge', target: `$.data.messages.{{ ${k} }}`, value: { state: 'sending' } },
        { command: 'set', target: '$.server.communication.sending', value: `{{ ${k} }}` },
        { command: 'set', target: '$.server.communication.send', value: `{{ ${m}.channel == 'sms' ? { connection: $params.textConnection, endpoint: 'send', params: { account: $params.textAccount, service: $params.textService, to: ${m}.to, body: coalesce(${m}.body, '') } } : { connection: $params.mailConnection, endpoint: 'send', params: { raw: mailBuild({ from: ${m}.from, to: ${m}.to, subject: coalesce(${m}.subject, ''), text: coalesce(${m}.body, '') }).base64url } } }}` }];
};
// The commands that fetch the message of the mailbox change whose key the expression k gives
const fetchOf = (k) => [{ command: 'merge', target: `$.data.mailChanges.{{ ${k} }}`, value: { state: 'fetching' } },
    { command: 'set', target: '$.server.communication.fetching', value: `{{ ${k} }}` },
    { command: 'set', target: '$.server.communication.fetch', value: `{{ { connection: $params.mailConnection, endpoint: 'message', params: { id: at($.data.mailChanges, ${k}).messages[0].message.id } } }}` }];
// The next record of a binding in a state, written where a rule picks it up
const nextOf = (binding, state, into) => ({ command: 'query', from: `$.data.${binding}`, into: `$.server.communication.${into}`,
    filter: `$record.state == '${state}'`, window: { first: 0, count: 1 } });
const communication_ = bundle('communication', {
    title: 'Communication',
    sources: ['Silverston communication event (ideas)', 'RFC 5322 header names (facts)'],
    references: [
        { name: n('communication', 'channel'), summary: 'How a message travels',
            values: values({ email: 'Email', phone: 'Phone', chat: 'Chat', letter: 'Letter', meeting: 'Meeting',
                sms: 'Text message' }) },
        { name: n('communication', 'direction'), summary: 'Whether a message came in or went out',
            values: values({ inbound: 'Received', outbound: 'Sent' }) },
        { name: n('communication', 'message-state'), summary: 'Where a message is on its way out, or that it came in',
            values: values({ draft: 'Draft', outbox: 'To send', sending: 'Sending', sent: 'Sent', failed: 'Not sent',
                received: 'Received' }) },
        { name: n('communication', 'conversation-kind'), summary: 'Whether a conversation is between two people, a group or a named room',
            values: values({ direct: 'Direct', group: 'Group', room: 'Room' }) },
        { name: n('communication', 'member-role'), summary: 'The part a member has in a conversation',
            values: values({ owner: 'Owner', member: 'Member' }) },
        { name: n('communication', 'thread-kind'), summary: 'What a thread of a conversation holds',
            values: values({ main: 'Main', topic: 'Topic', email: 'Email subject', call: 'Call' }) },
        { name: n('communication', 'content-kind'), summary: 'What a message holds',
            values: values({ text: 'Text', file: 'File', image: 'Image', voicemail: 'Voicemail', transcript: 'Transcript line' }) },
        { name: n('communication', 'delivery-state'), summary: 'Where one send of a message to one address is',
            values: values({ queued: 'Queued', sent: 'Sent', delivered: 'Delivered', read: 'Read', failed: 'Failed' }) }
    ],
    models: [
        { name: n('communication', 'conversation'), summary: 'A direct conversation between two people, a group or a named room',
            purposes: ['chat rooms of a team', 'direct messages between two people', 'group chat', 'conversations with a customer'],
            fields: { kind: F.code(n('communication', 'conversation-kind'), 'Kind', { default: 'room' }),
                name: F.str('Name'), topic: F.str('Topic'), lastAt: F.dt('Last message') } },
        { name: n('communication', 'member'), summary: 'A party in a conversation, in a role',
            purposes: ['who is in a chat room', 'members of a group chat'],
            fields: { conversation: F.ref(n('communication', 'conversation'), 'Conversation', { required: true }),
                party: F.ref(party, 'Party', { required: true }), name: F.str('Name'),
                role: F.code(n('communication', 'member-role'), 'Role', { default: 'member' }),
                joinedAt: F.dt('Joined', { stamp: 'now' }) } },
        { name: n('communication', 'thread'), summary: 'A thread of a conversation: its main thread, a topic, an email subject or a call',
            purposes: ['group messages by subject', 'threads of a chat room', 'calls and email subjects in a conversation'],
            fields: { conversation: F.ref(n('communication', 'conversation'), 'Conversation'),
                kind: F.code(n('communication', 'thread-kind'), 'Kind', { default: 'topic' }),
                subject: F.str('Subject'), startedAt: F.dt('Started'), endedAt: F.dt('Ended'),
                lastAt: F.dt('Last message'), lastText: F.str('Last message text'),
                count: F.int('Messages', { default: 0 }) } },
        { name: n('communication', 'message'), summary: 'A message sent or received on a channel, in a thread',
            purposes: ['emails and calls with a customer', 'inbox of messages', 'log of communication',
                'write a message'],
            fields: { conversation: F.ref(n('communication', 'conversation'), 'Conversation'),
                thread: F.ref(n('communication', 'thread'), 'Thread'),
                sender: F.ref(party, 'Sender', { stamp: 'actor' }),
                contentKind: F.code(n('communication', 'content-kind'), 'Content', { default: 'text' }),
                channel: F.code(n('communication', 'channel'), 'Channel', { default: 'email' }),
                direction: F.code(n('communication', 'direction'), 'Direction', { default: 'inbound' }),
                from: F.str('From address'), to: F.str('To address'), subject: F.str('Subject'),
                body: F.str('Body'), sentAt: F.dt('Sent'), editedAt: F.dt('Edited'),
                deleted: F.bool('Deleted', { default: false }),
                state: F.code(n('communication', 'message-state'), 'State'),
                providerId: F.str('Provider id') } },
        { name: n('communication', 'delivery'), summary: 'One send of a message to one address, and where it is',
            purposes: ['delivery reports of messages', 'was the message delivered'],
            fields: { message: F.ref(n('communication', 'message'), 'Message', { required: true }),
                address: F.str('Address'),
                state: F.code(n('communication', 'delivery-state'), 'State', { default: 'queued' }),
                providerId: F.str('Provider id') } },
        { name: n('communication', 'read-position'), summary: 'How far a person has read a thread, kept in their own scope',
            purposes: ['unread messages of a person', 'read up to here'],
            fields: { conversation: F.ref(n('communication', 'conversation'), 'Conversation'),
                thread: F.ref(n('communication', 'thread'), 'Thread', { required: true }),
                seen: F.int('Messages seen', { default: 0 }), lastRead: F.dt('Last read') } },
        { name: n('communication', 'mail-change'),
            summary: 'A change a mailbox feed read: the messages added to the Inbox, fetched one at a time',
            purposes: ['new mail in a mailbox', 'mailbox history feed'],
            fields: { messages: F.arr('Messages added'), state: F.str('State') } },
        { name: n('communication', 'text-in'), summary: 'A text message a phone number received, as its hook stored it',
            purposes: ['text messages received', 'inbound sms'],
            fields: { from: F.str('From'), to: F.str('To'), body: F.str('Body') } }
    ],
    data: [
        { binding: 'conversations', dataset: n('communication', 'sample-conversations'), model: n('communication', 'conversation'),
            records: { general: { kind: 'room', name: 'general', topic: 'Anything for everyone', lastAt: '2026-11-24T09:30:00Z' },
                globex: { kind: 'direct', name: 'Dana (Globex)', lastAt: '2026-11-24T09:30:00Z' },
                initech: { kind: 'direct', name: 'Raj (Initech)', lastAt: '2026-11-21T16:45:00Z' } } },
        { binding: 'threads', dataset: n('communication', 'sample-threads'), model: n('communication', 'thread'),
            records: { t1: { conversation: 'globex', kind: 'email', subject: 'Renewal terms', startedAt: '2026-11-20T10:15:00Z',
                lastAt: '2026-11-24T09:30:00Z', lastText: 'The draft is attached.', count: 3 },
                t2: { conversation: 'initech', kind: 'email', subject: 'Site visit', startedAt: '2026-11-21T16:45:00Z',
                    lastAt: '2026-11-21T16:45:00Z', lastText: 'Does Thursday work?', count: 1 },
                'general-main': { conversation: 'general', kind: 'main', subject: 'general', startedAt: '2026-11-24T09:00:00Z',
                    lastAt: '2026-11-24T09:05:00Z', lastText: 'Morning all', count: 1 } } },
        { binding: 'messages', dataset: n('communication', 'sample-messages'), model: n('communication', 'message'),
            records: {
            m1: { conversation: 'globex', thread: 't1', channel: 'email', direction: 'inbound', from: 'Dana (Globex)', to: 'Ana Ruiz',
                subject: 'Renewal terms', body: 'Can we talk about a two-year term?', sentAt: '2026-11-20T10:15:00Z' },
            m2: { conversation: 'globex', thread: 't1', channel: 'phone', direction: 'outbound', from: 'Ana Ruiz', to: 'Dana (Globex)',
                subject: 'Call about the renewal', body: 'Agreed to send a draft.', sentAt: '2026-11-22T14:00:00Z' },
            m3: { conversation: 'globex', thread: 't1', channel: 'email', direction: 'outbound', from: 'Ana Ruiz', to: 'Dana (Globex)',
                subject: 'Draft terms', body: 'The draft is attached.', sentAt: '2026-11-24T09:30:00Z' },
            m4: { conversation: 'initech', thread: 't2', channel: 'email', direction: 'inbound', from: 'Raj (Initech)', to: 'Ben Okafor',
                subject: 'Site visit', body: 'Does Thursday work?', sentAt: '2026-11-21T16:45:00Z' },
            m5: { conversation: 'general', thread: 'general-main', channel: 'chat', direction: 'outbound', sender: 'ana',
                body: 'Morning all', sentAt: '2026-11-24T09:05:00Z' }
        } }
    ],
    // Messages through the connection templates (docs/design/stateui-hard-ip-gaps.md, "Providers are templates"): a
    // message set to outbox is sent through the mail connection (Gmail's send, the raw message from mailBuild) or the
    // text connection (Twilio's Messages), one at a time through the http effect; the mailbox feed's changes are
    // fetched one at a time (Gmail's message, format raw) and read with mailRead into inbound messages keyed by the
    // provider's id, so reading a change again writes the same message; a text the inbound hook stored becomes a message
    logic: [{ name: n('communication', 'logic'),
        needs: { messages: { model: n('communication', 'message') }, mailChanges: { model: n('communication', 'mail-change') },
            textsIn: { model: n('communication', 'text-in') } },
        params: { mailConnection: { type: 'string', default: 'gmail' }, textConnection: { type: 'string', default: 'twilio-sms' },
            textAccount: { type: 'string', default: '' }, textService: { type: 'string', default: '' } },
        units: {
            'effects.send': { request: '$.server.communication.send', run: '$.functions.host.http',
                status: '$.server.communication.sendStatus', error: '$.server.communication.sendError',
                value: '$.server.communication.sent' },
            'effects.fetch': { request: '$.server.communication.fetch', run: '$.functions.host.http',
                status: '$.server.communication.fetchStatus', error: '$.server.communication.fetchError',
                value: '$.server.communication.fetched' },
            ...rules({
                sendQueued: { when: { path: '$.data.messages.{id}.state', is: 'outbox',
                    if: "coalesce($.server.communication.sendStatus.state, 'idle') != 'loading'" }, do: sendOf('id') },
                sendNext: { when: { path: '$.server.communication.nextSend.records.0.id', if: '$trigger != null' },
                    do: sendOf('$trigger') },
                sendDone: { when: { path: '$.server.communication.sendStatus.state', is: 'ready' },
                    do: [{ command: 'merge', target: '$.data.messages.{{ $.server.communication.sending }}',
                        value: { state: 'sent', sentAt: '{{ now() }}',
                            providerId: "{{ string(coalesce($.server.communication.sent.id, $.server.communication.sent.sid, $.server.communication.sent.submitted, '')) }}" } },
                    nextOf('messages', 'outbox', 'nextSend')] },
                sendFailed: { when: { path: '$.server.communication.sendStatus.state', is: 'error' },
                    do: [{ command: 'merge', target: '$.data.messages.{{ $.server.communication.sending }}', value: { state: 'failed' } },
                        nextOf('messages', 'outbox', 'nextSend')] },
                fetchQueued: { when: { path: '$.data.mailChanges.{id}.state', is: 'new',
                    if: "coalesce($.server.communication.fetchStatus.state, 'idle') != 'loading'" }, do: fetchOf('id') },
                fetchNext: { when: { path: '$.server.communication.nextFetch.records.0.id', if: '$trigger != null' },
                    do: fetchOf('$trigger') },
                fetchDone: { when: { path: '$.server.communication.fetchStatus.state', is: 'ready' },
                    do: [{ command: 'set', target: '$.server.communication.read', value: '{{ mailRead($.server.communication.fetched.raw) }}' },
                        { command: 'merge', target: '$.data.mailChanges.{{ $.server.communication.fetching }}', value: { state: 'read' } },
                        nextOf('mailChanges', 'new', 'nextFetch')] },
                fetchFailed: { when: { path: '$.server.communication.fetchStatus.state', is: 'error' },
                    do: [{ command: 'merge', target: '$.data.mailChanges.{{ $.server.communication.fetching }}', value: { state: 'failed' } },
                        nextOf('mailChanges', 'new', 'nextFetch')] },
                mailIn: { when: { path: '$.server.communication.read', if: '$trigger != null && $trigger.code == null' },
                    do: [{ command: 'merge', target: '$.data.messages.g{{ $.server.communication.fetched.id }}',
                        value: '{{ { channel: \'email\', direction: \'inbound\', state: \'received\', providerId: $.server.communication.fetched.id, from: coalesce($trigger.from.address, \'\'), to: coalesce($trigger.to[0].address, \'\'), subject: coalesce($trigger.subject, \'\'), body: coalesce($trigger.text, \'\'), sentAt: coalesce($trigger.date, now()) } }}' }] },
                textIn: { when: { path: '$.data.textsIn.{id}.from' },
                    do: [{ command: 'merge', target: '$.data.messages.{id}',
                        value: '{{ { channel: \'sms\', direction: \'inbound\', state: \'received\', providerId: id, from: $.data.textsIn.{id}.from, to: coalesce($.data.textsIn.{id}.to, \'\'), body: coalesce($.data.textsIn.{id}.body, \'\'), sentAt: now() } }}' }] }
            })
        } },
    // The stream (docs/design/communication.md): the authority keeps each conversation's main thread and each thread's
    // last message and count; each person's views of the open conversation and thread, their read positions (seen
    // counts, in their own scope) and their unread counts run on their own device under $.work.inbox, never synced; opening
    // a conversation makes the person a member with the name their account shows (`<conversation>-<party>`)
    { name: n('communication', 'stream'),
        needs: { conversations: { model: n('communication', 'conversation') }, threads: { model: n('communication', 'thread') },
            messages: { model: n('communication', 'message') }, reads: { model: n('communication', 'read-position') },
            members: { model: n('communication', 'member') } },
        units: { ...rules({
            mainThread: { when: { path: '$.data.conversations.{id}.kind', if: '$previous == null' },
                do: [{ command: 'merge', target: "$.data.threads.{{ id + '-main' }}",
                    value: "{{ { conversation: id, kind: 'main', subject: coalesce($.data.conversations.{id}.name, ''), startedAt: now(), count: 0 } }}" }] },
            messageAdded: { when: { path: '$.data.messages.{id}.thread', if: '$previous == null && $trigger != null' },
                do: [{ command: 'merge', target: '$.data.messages.{id}',
                    value: "{{ { sentAt: coalesce($.data.messages.{id}.sentAt, now()), conversation: coalesce($.data.messages.{id}.conversation, at($.data.threads, $trigger).conversation) } }}" },
                    { command: 'merge', target: '$.data.threads.{{ $trigger }}',
                        value: "{{ { lastAt: coalesce($.data.messages.{id}.sentAt, now()), lastText: slice(coalesce($.data.messages.{id}.body, ''), 0, 140), count: coalesce(at($.data.threads, $trigger).count, 0) + 1 } }}" },
                    { command: 'merge', target: '$.data.conversations.{{ at($.data.threads, $trigger).conversation }}',
                        value: "{{ { lastAt: coalesce($.data.messages.{id}.sentAt, now()) } }}" }] },
            edited: { when: { path: '$.data.messages.{id}.body',
                if: '$previous != null && $previous != $trigger && !coalesce($.data.messages.{id}.deleted, false)' },
                do: [{ command: 'merge', target: '$.data.messages.{id}', value: { editedAt: '{{ now() }}' } }] },
            deleted: { when: { path: '$.data.messages.{id}.deleted', is: true },
                do: [{ command: 'merge', target: '$.data.messages.{id}', value: { body: '' } }] },
            join: { runs: 'client', when: { path: '$.work.inbox.conversation',
                if: "$trigger != null && $.runtime.me.party != null && at($.data.members, $trigger + '-' + $.runtime.me.party) == null" },
                do: [{ command: 'merge', target: "$.data.members.{{ $trigger + '-' + $.runtime.me.party }}",
                    value: "{{ { conversation: $trigger, party: $.runtime.me.party, name: coalesce($.runtime.me.name, ''), role: 'member' } }}" }] },
            openConversation: { runs: 'client', when: { path: '$.work.inbox.conversation', if: '$trigger != null' },
                do: [{ command: 'set', target: '$.work.inbox.thread', value: "{{ $trigger + '-main' }}" },
                    { command: 'query', from: '$.data.threads', into: '$.work.inbox.threads',
                        filter: "$record.conversation == $.work.inbox.conversation && $record.kind != 'main'", sort: '-lastAt' }] },
            threadsChanged: { runs: 'client', when: { path: '$.data.threads.{id}.lastAt', if: 'at($.data.threads, id).conversation == $.work.inbox.conversation' },
                do: [{ command: 'query', from: '$.data.threads', into: '$.work.inbox.threads',
                    filter: "$record.conversation == $.work.inbox.conversation && $record.kind != 'main'", sort: '-lastAt' }] },
            openThread: { runs: 'client', when: { path: '$.work.inbox.thread', if: '$trigger != null' },
                do: [{ command: 'query', from: '$.data.messages', into: '$.work.inbox.messages',
                    filter: '$record.thread == $.work.inbox.thread', sort: 'sentAt' },
                    { command: 'merge', target: '$.data.reads.{{ $trigger }}',
                        value: '{{ { thread: $trigger, conversation: at($.data.threads, $trigger).conversation, seen: coalesce(at($.data.threads, $trigger).count, 0), lastRead: now() } }}' }] },
            messagesChanged: { runs: 'client', when: { path: '$.data.messages.{id}.body', if: 'at($.data.messages, id).thread == $.work.inbox.thread' },
                do: [{ command: 'query', from: '$.data.messages', into: '$.work.inbox.messages',
                    filter: '$record.thread == $.work.inbox.thread', sort: 'sentAt' }] },
            readOpen: { runs: 'client', when: { path: '$.data.threads.{id}.count', if: 'id == $.work.inbox.thread' },
                do: [{ command: 'merge', target: '$.data.reads.{id}',
                    value: '{{ { thread: id, conversation: at($.data.threads, id).conversation, seen: $trigger, lastRead: now() } }}' }] },
            unreadByThread: { runs: 'client', onLoad: true, when: { path: '$.data.threads.{id}.count' },
                do: [{ command: 'set', target: '$.work.inbox.unread.{{ at($.data.threads, id).conversation }}',
                    value: "{{ max([0, sumWhere($.data.threads, 'count', { conversation: at($.data.threads, id).conversation }) - sumWhere($.data.reads, 'seen', { conversation: at($.data.threads, id).conversation })]) }}" },
                    { command: 'set', target: '$.work.inbox.unreadAll',
                        value: "{{ max([0, sum(values($.data.threads), 'count') - sum(values($.data.reads), 'seen')]) }}" }] },
            unreadByRead: { runs: 'client', onLoad: true, when: { path: '$.data.reads.{id}.seen' },
                do: [{ command: 'set', target: '$.work.inbox.unread.{{ at($.data.reads, id).conversation }}',
                    value: "{{ max([0, sumWhere($.data.threads, 'count', { conversation: at($.data.reads, id).conversation }) - sumWhere($.data.reads, 'seen', { conversation: at($.data.reads, id).conversation })]) }}" },
                    { command: 'set', target: '$.work.inbox.unreadAll',
                        value: "{{ max([0, sum(values($.data.threads), 'count') - sum(values($.data.reads), 'seen')]) }}" }] }
        }) } }],
    patterns: [
        { name: n('communication', 'thread-view'), summary: 'The messages of one conversation as cards, oldest first',
            purposes: ['read a conversation', 'email thread', 'history with a customer'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'Renewal terms' }, messages: { component: 'recordGrid', '<-records': '$.data.messages', where: { thread: 't1' },
                    row: { component: 'card', '<-_title': '$row.from', '<-_subtitle': '$row.channel',
                        children: { body: { component: 'text', '<-_text': '$row.body' } } } } } },
            params: { title: str('Renewal terms', ['children.heading._text'], 'The subject'),
                messages: path('$.data.messages', ['children.messages.<-records'], 'The messages of the thread') },
            slots: {} },
        { name: n('communication', 'composer'),
            summary: 'Write a message: to whom, the channel, the subject and the text',
            purposes: ['write an email', 'compose a message', 'reply to a customer'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'New message' }, form: { component: 'form', layout: grid(2), children: {
                to: { component: 'textField', _label: 'To', required: true },
                channel: { component: 'selectField', _label: 'Channel', value: 'email',
                    options: options({ email: 'Email', sms: 'Text message', letter: 'Letter' }) },
                subject: { component: 'textField', placement: { span: 2 }, _label: 'Subject' },
                body: { component: 'textareaField', placement: { span: 2 }, _label: 'Message', rows: 6 }
            }, actions: ok('Send') } } },
            params: { title: str('New message', ['children.heading._text'], 'The heading') }, slots: {} }
    ]
});

// ---- agreement
const agreementFlow = transitions(['draft', 'negotiation', 'signed', 'active', 'expired'],
    { negotiation: ['draft'], active: ['terminated'], signed: ['terminated'] });
const agreement_ = bundle('agreement', {
    title: 'Agreements',
    sources: ['Silverston agreement (ideas)', 'Hay (ideas)'],
    references: [
        { name: n('agreement', 'agreement-type'), summary: 'Kinds of agreement',
            values: values({ sales: 'Sales', purchase: 'Purchase', service: 'Service', employment: 'Employment',
                lease: 'Lease', license: 'License', membership: 'Membership', grant: 'Grant' }) },
        { name: n('agreement', 'agreement-status'), summary: 'Where an agreement is in its life',
            values: values({ draft: 'Draft', negotiation: 'In negotiation', signed: 'Signed', active: 'Active',
                expired: 'Expired', terminated: 'Terminated' }) },
        { name: n('agreement', 'term-type'), summary: 'Kinds of term',
            values: values({ price: 'Price', paymentDays: 'Payment days', noticeDays: 'Notice days',
                serviceLevel: 'Service level', liabilityCap: 'Liability cap', renewal: 'Renewal' }) },
        { name: n('agreement', 'signatory-role'), summary: 'The part a party has in an agreement',
            values: values({ party: 'Party', signatory: 'Signatory', witness: 'Witness' }) }
    ],
    models: [
        { name: n('agreement', 'agreement'),
            summary: 'An agreement between parties for a time, with its value and when it renews',
            purposes: ['contracts with customers and suppliers', 'leases and licenses', 'when contracts renew',
                'value of agreements'],
            fields: { title: F.str('Title', { required: true }),
                agreementType: F.code(n('agreement', 'agreement-type'), 'Kind', { required: true }),
                status: F.code(n('agreement', 'agreement-status'), 'Status', { default: 'draft' }), ...dated(),
                renewsOn: F.date('Renews on'), noticeBy: F.date('Notice by'), amount: F.num('Value'),
                currency: F.code(u('quantity', 'currency'), 'Currency', { default: 'usd' }),
                counterparty: F.str('With') } },
        { name: n('agreement', 'agreement-term'), summary: 'One term of an agreement: its kind and value',
            purposes: ['terms of a contract', 'price and payment terms'],
            fields: { agreement: F.ref(n('agreement', 'agreement'), 'Agreement', { required: true }),
                termType: F.code(n('agreement', 'term-type'), 'Term', { required: true }),
                value: F.str('Value', { required: true }), note: F.str('Note') } },
        { name: n('agreement', 'agreement-party'), summary: 'A party to an agreement, in a role, and when they signed',
            purposes: ['who signed a contract', 'signatures still missing'],
            relates: { from: n('agreement', 'agreement'), to: party },
            fields: { role: F.code(n('agreement', 'signatory-role'), 'Role', { default: 'signatory' }),
                name: F.str('Name'), signedOn: F.date('Signed on') } }
    ],
    data: [
        { binding: 'agreements', dataset: n('agreement', 'sample-agreements'), model: n('agreement', 'agreement'),
            records: {
            a1: { title: 'Globex supply', agreementType: 'purchase', status: 'active', fromDate: '2025-01-01',
                thruDate: '2026-12-31', renewsOn: '2027-01-01', noticeBy: '2026-12-01', amount: 120000, currency: 'usd',
                counterparty: 'Globex' },
            a2: { title: 'Office lease', agreementType: 'lease', status: 'active', fromDate: '2024-06-01',
                thruDate: '2029-05-31', renewsOn: '2026-12-15', amount: 96000, currency: 'usd',
                counterparty: 'Tower Estates' },
            a3: { title: 'Initech services', agreementType: 'service', status: 'negotiation', fromDate: '2027-01-01',
                renewsOn: '2026-12-22', amount: 45000, currency: 'eur', counterparty: 'Initech' }
        } },
        { binding: 'terms', dataset: n('agreement', 'sample-terms'), model: n('agreement', 'agreement-term'),
            records: { k1: { agreement: 'a1', termType: 'price', value: '10,000 USD a month' },
                k2: { agreement: 'a1', termType: 'paymentDays', value: '30' },
                k3: { agreement: 'a1', termType: 'noticeDays', value: '30' },
                k4: { agreement: 'a1', termType: 'renewal', value: 'One year, automatic' } } },
        { binding: 'signatories', dataset: n('agreement', 'sample-signatories'),
            model: n('agreement', 'agreement-party'),
            records: { g1: { from: 'a1', to: 'ana', fromDate: '2024-12-10', role: 'signatory', name: 'Ana Ruiz',
                signedOn: '2024-12-10' },
                g2: { from: 'a1', to: 'globex', fromDate: '2024-12-10', role: 'signatory', name: 'Dana Park (Globex)',
                    signedOn: '2024-12-12' },
                g3: { from: 'a1', to: 'ben', fromDate: '2024-12-10', role: 'witness', name: 'Ben Okafor',
                    signedOn: '2024-12-10' } } }
    ],
    logic: [{ name: n('agreement', 'logic'), needs: { agreements: { model: n('agreement', 'agreement') } },
        units: rules({ agreementFlow: statusFlow('agreements', agreementFlow), ...datesOrdered('agreements') }) }],
    patterns: [
        { name: n('agreement', 'term-table'), summary: 'The terms of an agreement, edited in place',
            purposes: ['terms of a contract', 'edit price and notice terms', 'contract clauses as a table'],
            ...tableScreen({ id: 'termTable', title: 'Terms', records: '$.data.terms', add: 'Add term', filter: false,
                extra: { where: { agreement: 'a1' } },
                cols: { termType: 'Term', value: ['Value', 'value', { edit: 'text' }],
                    note: ['Note', 'note', { edit: 'text' }] } }) },
        { name: n('agreement', 'signature-panel'), summary: 'Who signs an agreement, in which role, and who has signed',
            purposes: ['collect signatures', 'who still has to sign', 'signatories of a contract'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'Signatures' }, cards: { component: 'recordGrid', '<-records': '$.data.signatories', where: { from: 'a1' },
                    theme: { recordgrid: { itemmin: 'calc({size.control.md} * 9)' } },
                    row: { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.role',
                        children: { terms: terms('$row', { signedOn: 'Signed on' }) } } } } },
            params: { title: str('Signatures', ['children.heading._text'], 'The heading'),
                signatories: path('$.data.signatories', ['children.cards.<-records'], 'The parties to the agreement') },
            slots: {} }
    ]
});

// ---- asset
const asset_ = bundle('asset', {
    title: 'Assets',
    sources: ['ISO 55000 vocabulary (ideas)', 'Silverston fixed asset (ideas)'],
    references: [
        { name: n('asset', 'asset-kind'), summary: 'Kinds of asset',
            values: values({ equipment: 'Equipment', vehicle: 'Vehicle', computer: 'Computer', furniture: 'Furniture',
                instrument: 'Instrument', building: 'Building' }) },
        { name: n('asset', 'asset-status'), summary: 'Where an asset is in its life',
            values: values({ ordered: 'Ordered', inService: 'In service', inRepair: 'In repair', retired: 'Retired',
                lost: 'Lost' }) },
        { name: n('asset', 'asset-event-kind'), summary: 'Things that happen to an asset',
            values: values({ acquired: 'Acquired', assigned: 'Assigned', moved: 'Moved', serviced: 'Serviced',
                repaired: 'Repaired', retired: 'Retired' }) }
    ],
    models: [
        { name: n('asset', 'asset'),
            summary: 'A thing an owner keeps track of: its tag, kind, status, place and who looks after it',
            purposes: ['register of equipment', 'where our laptops are', 'who has which asset', 'assets on a map'],
            fields: { name: F.str('Name', { required: true }), tag: F.str('Asset tag', { required: true }),
                kind: F.code(n('asset', 'asset-kind'), 'Kind'),
                status: F.code(n('asset', 'asset-status'), 'Status', { default: 'inService' }),
                place: F.ref(place, 'Where'), custodian: F.str('Looked after by'), acquiredOn: F.date('Acquired'),
                amount: F.num('Value'), currency: F.code(u('quantity', 'currency'), 'Currency', { default: 'usd' }),
                lat: F.num('Latitude'), lng: F.num('Longitude'), serial: F.str('Serial number') } },
        { name: n('asset', 'asset-event'), summary: 'Something that happened to an asset, when, and a note',
            purposes: ['history of an asset', 'service log', 'who moved an asset'],
            fields: { asset: F.ref(n('asset', 'asset'), 'Asset', { required: true }),
                at: F.date('On', { required: true }),
                kind: F.code(n('asset', 'asset-event-kind'), 'What', { required: true }), note: F.str('Note'),
                by: F.str('By') } }
    ],
    data: [
        { binding: 'assets', dataset: n('asset', 'sample-assets'), model: n('asset', 'asset'), records: {
            x1: { name: 'Laptop 14"', tag: 'AC-00142', kind: 'computer', status: 'inService', custodian: 'Ana Ruiz',
                acquiredOn: '2025-02-10', amount: 1800, currency: 'usd', lat: 40.7484, lng: -73.9857 },
            x2: { name: 'Van', tag: 'AC-00031', kind: 'vehicle', status: 'inRepair', custodian: 'Chen Li',
                acquiredOn: '2022-05-01', amount: 38000, currency: 'usd', lat: 40.71, lng: -74.0 },
            x3: { name: 'Spectrometer', tag: 'AC-00377', kind: 'instrument', status: 'inService',
                custodian: 'Field lab', acquiredOn: '2024-09-12', amount: 52000, currency: 'eur', lat: 52.5291,
                lng: 13.4017 },
            x4: { name: 'Standing desk', tag: 'AC-00415', kind: 'furniture', status: 'retired',
                acquiredOn: '2019-01-15', amount: 600, currency: 'usd', lat: 40.7484, lng: -73.9857 }
        } },
        { binding: 'assetEvents', dataset: n('asset', 'sample-asset-events'), model: n('asset', 'asset-event'),
            records: { v1: { asset: 'x2', at: '2022-05-01', kind: 'acquired', by: 'Purchasing' },
                v2: { asset: 'x2', at: '2024-03-12', kind: 'serviced', note: 'Annual service', by: 'Garage' },
                v3: { asset: 'x2', at: '2026-11-18', kind: 'repaired', note: 'Brakes', by: 'Garage' } } }
    ],
    logic: [{ name: n('asset', 'logic'), needs: { assets: { model: n('asset', 'asset') } }, units: {
        ...keyRules('assets', 'tagKey', '$.data.assets.{id}.tag', ['tag'], 'assets: an asset tag is unique'),
        ...rules({ assetFlow: statusFlow('assets',
            transitions(['ordered', 'inService', 'retired'],
                { inService: ['inRepair', 'lost'], inRepair: ['inService', 'retired'], lost: ['inService'] })) })
    } }],
    patterns: [
        { name: n('asset', 'label-print'), summary: 'Asset labels with a QR code of the tag, ready to print',
            purposes: ['print asset labels', 'QR codes for equipment', 'tag new assets'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'Labels' }, labels: { component: 'recordGrid', '<-records': '$.data.assets',
                    row: { component: 'card', '<-_title': '$row.tag', '<-_subtitle': '$row.name',
                        children: { code: { component: 'qrCode', '<-value': '$row.tag' } } } } } },
            params: { title: str('Labels', ['children.heading._text'], 'The heading'),
                assets: path('$.data.assets', ['children.labels.<-records'], 'The assets to label') },
            slots: {} }
    ]
});

// ---- identity
const identity_ = bundle('identity', {
    title: 'Identity',
    sources: ['OpenID Connect standard claims (ideas)', 'WebAuthn (ideas)'],
    references: [
        { name: n('identity', 'account-status'), summary: 'Whether an account may sign in',
            values: values({ invited: 'Invited', active: 'Active', locked: 'Locked', closed: 'Closed' }) },
        { name: n('identity', 'sign-in-kind'), summary: 'Ways to sign in',
            values: values({ password: 'Password', passkey: 'Passkey', emailLink: 'Email link',
                oauth: 'Another provider' }) },
        { name: n('identity', 'provider'), summary: 'Sign-in providers',
            values: values({ google: 'Google', microsoft: 'Microsoft', apple: 'Apple', github: 'GitHub',
                linkedIn: 'LinkedIn' }) },
        { name: n('identity', 'color-scheme'), summary: 'Light or dark',
            values: values({ system: 'Like the system', light: 'Light', dark: 'Dark' }) }
    ],
    models: [
        { name: account, summary: 'Someone who signs in: their name, email, status, language and time zone',
            purposes: ['user accounts', 'sign in and sign up', 'profile of a user', 'who can use an app'],
            fields: { displayName: F.str('Name', { required: true }),
                email: F.str('Email', { required: true, validators: { pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$' } }),
                status: F.code(n('identity', 'account-status'), 'Status', { default: 'invited' }),
                locale: F.str('Language', { default: 'en' }),
                timeZone: F.code(u('time-period', 'time-zone'), 'Time zone', { default: 'utc' }),
                party: F.ref(party, 'Party') } },
        { name: n('identity', 'sign-in-method'),
            summary: 'A way an account signs in; its secret stays on the authority',
            purposes: ['passwords and passkeys of an account', 'sign in with another provider'],
            fields: { account: F.ref(account, 'Account', { required: true }),
                kind: F.code(n('identity', 'sign-in-kind'), 'Kind', { required: true }),
                provider: F.code(n('identity', 'provider'), 'Provider'), label: F.str('Label'),
                secret: F.str('Secret',
                    { sensitive: true,
                        description: 'A password hash or credential: kept on the authority, never synced' }),
                addedOn: F.date('Added'), lastUsed: F.date('Last used') } },
        { name: n('identity', 'session'), summary: 'A device signed in to an account, and when it was last seen',
            purposes: ['devices signed in', 'sign out of other devices'],
            fields: { account: F.ref(account, 'Account', { required: true }),
                device: F.str('Device', { required: true }), startedAt: F.date('Signed in'),
                lastSeen: F.date('Last seen'), current: F.bool('This device', { default: false }) } },
        { name: n('identity', 'preferences'), summary: 'What an account prefers: color scheme, language and notices',
            purposes: ['user preferences', 'dark mode setting', 'notification settings'],
            fields: { account: F.ref(account, 'Account', { required: true }),
                colorScheme: F.code(n('identity', 'color-scheme'), 'Appearance', { default: 'system' }),
                locale: F.str('Language', { default: 'en' }),
                emailNotices: F.bool('Email me updates', { default: true }),
                weeklySummary: F.bool('Weekly summary', { default: false }) } }
    ],
    data: [
        { binding: 'accounts', dataset: n('identity', 'sample-accounts'), model: account,
            records: { me: { displayName: 'Ana Ruiz', email: 'ana@example.com', status: 'active', locale: 'en',
                timeZone: 'americaNewYork', party: 'ana' } } },
        { binding: 'signInMethods', dataset: n('identity', 'sample-sign-in-methods'),
            model: n('identity', 'sign-in-method'),
            records: { s1: { account: 'me', kind: 'passkey', label: 'Laptop passkey', addedOn: '2026-02-01',
                lastUsed: '2026-11-28' },
                s2: { account: 'me', kind: 'oauth', provider: 'google', label: 'Google', addedOn: '2025-11-03',
                    lastUsed: '2026-10-12' } } },
        { binding: 'sessions', dataset: n('identity', 'sample-sessions'), model: n('identity', 'session'),
            records: { z1: { account: 'me', device: 'Chrome on Windows', startedAt: '2026-11-20',
                lastSeen: '2026-11-29', current: true },
                z2: { account: 'me', device: 'Safari on iPhone', startedAt: '2026-11-02', lastSeen: '2026-11-27' } } },
        { binding: 'preferences', dataset: n('identity', 'sample-preferences'), model: n('identity', 'preferences'),
            records: { me: { account: 'me', colorScheme: 'system', locale: 'en', emailNotices: true,
                weeklySummary: false } } }
    ],
    patterns: [
        { name: n('identity', 'sign-in'), summary: 'Sign in with a passkey, an email link or another provider',
            purposes: ['sign in screen', 'log in with a passkey', 'sign in with Google'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Sign in' }, form: { component: 'form', children: {
                email: { component: 'textField', _label: 'Email', inputType: 'email', required: true },
                passkey: { component: 'button', icon: 'key', _title: 'Sign in with a passkey' },
                link: { component: 'button', variant: 'outline', icon: 'mail', _title: 'Email me a link' },
                google: { component: 'button', variant: 'outline', icon: 'world', _title: 'Continue with Google' }
            } } } },
            params: { title: str('Sign in', ['children.heading._text'], 'The heading') }, slots: {} },
        { name: n('identity', 'sign-up'), summary: 'Create an account: name, email and agreement to the terms',
            purposes: ['sign up screen', 'create an account', 'register a new user'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Create an account' }, form: { component: 'form', children: {
                name: { component: 'textField', _label: 'Name', required: true },
                email: { component: 'textField', _label: 'Email', inputType: 'email', required: true },
                terms: { component: 'checkField', _label: 'I agree to the terms' }
            },
            actions: { component: 'toolbar', justify: 'end',
                children: { create: { component: 'button', _title: 'Create account',
                    on: { press: { command: 'submit', target: '$parent' } } } } } } } },
            params: { title: str('Create an account', ['children.heading._text'], 'The heading') }, slots: {} },
        { name: n('identity', 'profile'), summary: 'An account’s name, email, language and time zone',
            purposes: ['edit my profile', 'change my name or email', 'account details'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'Profile' }, form: { component: 'form', layout: grid(2), children: {
                name: { component: 'textField', _label: 'Name', '<-value': '$.data.accounts.me.displayName' },
                email: { component: 'textField', _label: 'Email', '<-value': '$.data.accounts.me.email' },
                locale: { component: 'selectField', _label: 'Language', '<-value': '$.data.accounts.me.locale',
                    options: options({ en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español' }) },
                timeZone: { component: 'selectField', _label: 'Time zone', '<-value': '$.data.accounts.me.timeZone',
                    options: options({ utc: 'UTC', americaNewYork: 'New York', europeBerlin: 'Berlin',
                        asiaTokyo: 'Tokyo' }) }
            }, actions: ok('Save') } } },
            params: { title: str('Profile', ['children.heading._text'], 'The heading') }, slots: {} },
        { name: n('identity', 'preferences-screen'), summary: 'Appearance, language and notices an account prefers',
            purposes: ['user preferences', 'turn on dark mode', 'notification settings'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Preferences' }, form: { component: 'form', children: {
                scheme: { component: 'segmented', _label: 'Appearance', '<-value': '$.data.preferences.me.colorScheme',
                    options: options({ system: 'System', light: 'Light', dark: 'Dark' }) },
                notices: { component: 'switchField', _label: 'Email me updates',
                    '<-checked': '$.data.preferences.me.emailNotices' },
                summary: { component: 'switchField', _label: 'Weekly summary',
                    '<-checked': '$.data.preferences.me.weeklySummary' }
            } } } },
            params: { title: str('Preferences', ['children.heading._text'], 'The heading') }, slots: {} }
    ]
});

// ---- access
const access_ = bundle('access', {
    title: 'Access',
    sources: ['Zanzibar relation tuples (ideas)', 'XACML (ideas)'],
    references: [
        { name: n('access', 'permission'), summary: 'What a grant allows, each including the ones before it',
            values: values({ view: 'Can view', comment: 'Can comment', edit: 'Can edit', own: 'Owner' }) },
        { name: n('access', 'request-status'), summary: 'Where a request for access is',
            values: values({ pending: 'Pending', approved: 'Approved', denied: 'Denied', withdrawn: 'Withdrawn' }) }
    ],
    models: [
        { name: n('access', 'grant'),
            summary: 'Access to a {subject} record given to a party, with what it allows and for how long',
            purposes: ['share a record with someone', 'who has access to what', 'access that expires'],
            fields: { subject: F.ref('{subject}', 'To', { required: true }), subjectName: F.str('What'),
                grantee: F.ref(party, 'Who', { required: true }), granteeName: F.str('Who (name)'),
                permission: F.code(n('access', 'permission'), 'Allows', { default: 'view' }),
                grantedBy: F.str('Given by'), ...dated() } },
        { name: n('access', 'access-request'), summary: 'A party asking for access to a {subject} record',
            purposes: ['request access', 'queue of access requests', 'approve who may see a record'],
            fields: { subject: F.ref('{subject}', 'To', { required: true }), subjectName: F.str('What'),
                requester: F.ref(party, 'Who', { required: true }), requesterName: F.str('Who (name)'),
                permission: F.code(n('access', 'permission'), 'Asks for', { default: 'view' }), reason: F.str('Why'),
                status: F.code(n('access', 'request-status'), 'Status', { default: 'pending' }),
                at: F.date('Asked on') } }
    ],
    data: [
        { binding: 'grants', dataset: n('access', 'sample-grants'), model: n('access', 'grant'), records: {
            g1: { subject: 'river', subjectName: 'River temperatures', grantee: 'ben', granteeName: 'Ben Okafor',
                permission: 'edit', grantedBy: 'Ana Ruiz', fromDate: '2026-03-01' },
            g2: { subject: 'river', subjectName: 'River temperatures', grantee: 'chen', granteeName: 'Chen Li',
                permission: 'view', grantedBy: 'Ana Ruiz', fromDate: '2026-04-10' },
            g3: { subject: 'survey', subjectName: 'Household survey', grantee: 'ana', granteeName: 'Ana Ruiz',
                permission: 'own', grantedBy: 'Field lab', fromDate: '2026-01-01' },
            g4: { subject: 'survey', subjectName: 'Household survey', grantee: 'dee', granteeName: 'Dee Walsh',
                permission: 'view', grantedBy: 'Ana Ruiz', fromDate: '2025-05-01', thruDate: '2025-12-31' }
        } },
        { binding: 'accessRequests', dataset: n('access', 'sample-access-requests'),
            model: n('access', 'access-request'), records: {
            q1: { subject: 'survey', subjectName: 'Household survey', requester: 'ben', requesterName: 'Ben Okafor',
                permission: 'view', reason: 'For the regional report', status: 'pending', at: '2026-11-26' },
            q2: { subject: 'river', subjectName: 'River temperatures', requester: 'raj', requesterName: 'Raj Patel',
                permission: 'comment', reason: 'Checking station 7', status: 'pending', at: '2026-11-27' }
        } }
    ],
    logic: [{ name: n('access', 'logic'),
        needs: { grants: { model: n('access', 'grant') }, accessRequests: { model: n('access', 'access-request') } },
        units: rules({
        requestFlow: statusFlow('accessRequests', ['pending>approved', 'pending>denied', 'pending>withdrawn']),
        ...datesOrdered('grants')
    }) }],
    patterns: [
        { name: n('access', 'share-dialog'),
            summary: 'Share a record: add people with what they may do, and see who already has access',
            purposes: ['share a record with someone', 'invite a collaborator', 'give edit access'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Share' },
                add: { component: 'form', layout: grid(3), children: {
                    who: { component: 'comboboxField', placement: { span: 2 }, _label: 'Add people',
                        _placeholder: 'Name or email',
                        options: options({ ana: 'Ana Ruiz', ben: 'Ben Okafor', chen: 'Chen Li' }) },
                    permission: { component: 'selectField', _label: 'They can', value: 'view',
                        options: options({ view: 'View', comment: 'Comment', edit: 'Edit' }) }
                }, actions: ok('Share') },
                who: { component: 'table', stackBelow: 'sm', '<-items': '$.data.grants',
                    columns: columns({ granteeName: 'Who', permission: 'Allows', thruDate: 'Until' }) }
            } },
            params: { title: str('Share', ['children.heading._text'], 'The heading'),
                grants: path('$.data.grants', ['children.who.<-items'], 'The grants on the record') },
            slots: {} },
        { name: n('access', 'who-has-access'), summary: 'Every grant on an owner’s records, grouped by record',
            purposes: ['who has access to what', 'audit access', 'review permissions'],
            ...tableScreen({ id: 'whoHasAccess', title: 'Who has access', records: '$.data.grants', add: false,
                cols: { granteeName: 'Who', permission: 'Allows', fromDate: 'From', thruDate: 'Until' },
                extra: { groupBy: 'subjectName' } }) }
    ]
});

// ---- membership
const membershipModel = n('membership', 'membership');
const membership_ = bundle('membership', {
    title: 'Membership',
    sources: ['Silverston party relationship (ideas)', 'W3C ORG ontology (ideas)'],
    references: [
        { name: n('membership', 'membership-type'), summary: 'What a member may do in an organization',
            values: values({ guest: 'Guest', member: 'Member', admin: 'Admin', owner: 'Owner' }) },
        { name: n('membership', 'membership-status'), summary: 'Where a membership is',
            values: values({ invited: 'Invited', active: 'Active', suspended: 'Suspended', left: 'Left' }) },
        { name: n('membership', 'household-role'), summary: 'The part someone has in a household',
            values: values({ head: 'Head', partner: 'Partner', child: 'Child', relative: 'Relative',
                lodger: 'Lodger' }) }
    ],
    models: [
        { name: membershipModel, summary: 'A party’s membership of an organization: its type, status and dates',
            purposes: ['members of an organization', 'invite someone to a team', 'admins and owners',
                'who belongs to which group'],
            fields: { member: F.ref(party, 'Member', { required: true }), memberName: F.str('Name'),
                organization: F.ref(party, 'Organization', { required: true }),
                membershipType: F.code(n('membership', 'membership-type'), 'Type', { default: 'member' }),
                status: F.code(n('membership', 'membership-status'), 'Status', { default: 'invited' }),
                invitedBy: F.str('Invited by'), email: F.str('Email'), ...dated() } },
        { name: n('membership', 'household-membership'),
            summary: 'Membership of a household: the member’s part in it takes the place of the membership type',
            purposes: ['members of a household', 'family members'],
            extends: membershipModel, fits: { form: ['household'], field: ['any'], jurisdiction: ['any'] },
            fields: { membershipType: F.code(n('membership', 'household-role'), 'Part in the household',
                { default: 'relative' }),
                dependant: F.bool('Dependant', { default: false }) } },
        { name: n('membership', 'organization-settings'), summary: 'The settings of an organization members share',
            purposes: ['organization settings', 'team name and defaults'],
            fields: { name: F.str('Name', { required: true }),
                defaultType: F.code(n('membership', 'membership-type'), 'New members join as', { default: 'member' }),
                allowInvites: F.bool('Members may invite', { default: false }), domain: F.str('Email domain') } }
    ],
    lenses: [{ name: n('membership', 'household-to-membership'),
        summary: 'A household membership read as a plain membership: every member a member',
        from: n('membership', 'household-membership'), to: membershipModel,
        operations: { asMember: { op: 'compute', field: 'membershipType', expression: "'member'" },
            dropDependant: { op: 'remove', field: 'dependant' } } }],
    data: [
        { binding: 'memberships', dataset: n('membership', 'sample-memberships'), model: membershipModel, records: {
            b1: { member: 'ana', memberName: 'Ana Ruiz', organization: 'acme', membershipType: 'owner',
                status: 'active', email: 'ana@example.com', fromDate: '2023-01-09' },
            b2: { member: 'ben', memberName: 'Ben Okafor', organization: 'acme', membershipType: 'admin',
                status: 'active', email: 'ben@example.com', fromDate: '2024-04-01', invitedBy: 'Ana Ruiz' },
            b3: { member: 'chen', memberName: 'Chen Li', organization: 'acme', membershipType: 'member',
                status: 'active', email: 'chen@example.com', fromDate: '2025-05-01', invitedBy: 'Ben Okafor' },
            b4: { member: 'raj', memberName: 'Raj Patel', organization: 'acme', membershipType: 'guest',
                status: 'invited', email: 'raj@example.org', fromDate: '2026-11-25', invitedBy: 'Ana Ruiz' }
        } },
        { binding: 'organizations', dataset: n('membership', 'sample-organizations'),
            model: n('membership', 'organization-settings'),
            records: { acme: { name: 'Acme Corporation', defaultType: 'member', allowInvites: false,
                domain: 'example.com' },
                lab: { name: 'Field lab', defaultType: 'guest', allowInvites: true } } }
    ],
    logic: [{ name: n('membership', 'logic'), needs: { memberships: { model: membershipModel } }, units: {
        ...rules({ membershipFlow: statusFlow('memberships',
            ['invited>active', 'invited>left', 'active>suspended', 'suspended>active', 'active>left',
                'suspended>left']),
            ...datesOrdered('memberships') }),
        ...keyRules('memberships', 'openMember',
            "$.data.memberships.{id}.status === 'left' ? '' : $.data.memberships.{id}.organization + '>' + $.data.memberships.{id}.member",
            ['organization', 'member', 'status'], 'memberships: one open membership per member and organization')
    } }],
    patterns: [
        { name: n('membership', 'invite-form'),
            summary: 'Invite someone to an organization by email, as a type of member',
            purposes: ['invite a member', 'add someone to a team', 'send an invitation to join'],
            tree: { component: 'panel', 
                children: { heading: { component: 'text', textRole: 'heading', _text: 'Invite a member' }, form: { component: 'form', layout: grid(2), children: {
                email: { component: 'textField', _label: 'Email', inputType: 'email', required: true },
                type: { component: 'selectField', _label: 'Joins as', value: 'member',
                    options: options({ guest: 'Guest', member: 'Member', admin: 'Admin' }) },
                note: { component: 'textareaField', placement: { span: 2 }, _label: 'Message', rows: 3 }
            }, actions: ok('Send invitation') } } },
            params: { title: str('Invite a member', ['children.heading._text'], 'The heading') }, slots: {} },
        { name: n('membership', 'organization-settings-screen'),
            summary: 'An organization’s name, how new members join and who may invite',
            purposes: ['organization settings', 'team settings', 'who may invite members'],
            tree: { component: 'panel', children: { heading: { component: 'text', textRole: 'heading', _text: 'Organization' }, form: { component: 'form', children: {
                name: { component: 'textField', _label: 'Name', '<-value': '$.data.organizations.acme.name' },
                defaultType: { component: 'selectField', _label: 'New members join as',
                    '<-value': '$.data.organizations.acme.defaultType',
                    options: options({ guest: 'Guest', member: 'Member', admin: 'Admin' }) },
                domain: { component: 'textField', _label: 'Email domain',
                    '<-value': '$.data.organizations.acme.domain' },
                invites: { component: 'switchField', _label: 'Members may invite',
                    '<-checked': '$.data.organizations.acme.allowInvites' }
            }, actions: ok('Save') } } },
            params: { title: str('Organization', ['children.heading._text'], 'The heading') }, slots: {} }
    ]
});

// Order: identity before party (its lens targets the account), place before event and asset
export const bundles = [identity_, place_, party_, event_, document_, media_, dataset_, citation_, communication_,
    agreement_, asset_, access_, membership_];
