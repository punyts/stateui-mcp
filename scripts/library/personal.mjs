// The `personal` scope (statenet-library.md): a person's own life, built on the universal and common bundles. Most
// subjects fit a household and an individual alike, so each declares every form.
import { scopeKit, F, values, dated, u, c, PARTY, PLACE, CURRENCY, rules, ok, grid, section, terms, options, tableScreen,
    statusFlow, transitions, datesOrdered, path, str, streamField, daysOf, sumInto } from './kit.mjs';

const { n, bundle } = scopeKit('personal');

/** Cards in a record grid wide enough for a description list */
const cardGrid = (records, row, extra = {}) => ({ component: 'recordGrid', '<-records': records,
    theme: { recordgrid: { itemmin: 'calc({size.control.md} * 9)' } }, row, ...extra });
/** Labels of the universal frequency codes, for table columns and description lists */
const FREQ = options({ daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' });
/** A code column or term shown by its label: `[title, field, { options }]` */
const coded = (title, field, labels) => [title, field, { options: options(labels) }];
/** A code term shown by its label */
const codedTerm = (title, labels) => [title, { options: options(labels) }];

/** A chart over records: `series` is `{ field: 'Label' }` */
const chart = (type, records, x, series, extra = {}) => ({ component: 'chart', type, '<-records': records, x,
    series: Object.fromEntries(Object.entries(series).map(([field, label]) => [field, { field, _label: label }])),
    ...extra });
/** A checklist: a table whose first column ticks each record's `checked` */
const checklist = (records, labelField, labelTitle = 'Item', checkField = 'checked') => ({ component: 'table', stackBelow: 'sm',
    '<-items': records, columns: { [checkField]: { _title: 'Done', field: checkField, edit: 'check', width: '64px' },
        [labelField]: { _title: labelTitle, field: labelField, minWidth: '8.75rem' } } });
/** An expression of the days from today to the date `date` (an expression); negative once it has passed */
const daysUntil = (date) => `(${daysOf(date)} - ${daysOf('today()')})`;
/** A bordered section holding one chart, titled by the chart itself */
const chartSection = (title, node, extra = {}) => ({ component: 'panel', bordered: true,
    children: { chart: { ...node, _title: title } }, ...extra });

// ---- contacts
const contacts_ = bundle('contacts', {
    title: 'Contacts',
    sources: ['vCard RFC 6350 (ideas)', 'schema.org Person (ideas)'],
    references: [{ name: n('contacts', 'connection-kind'), summary: 'How two people know each other',
        values: values({ family: 'Family', friend: 'Friend', colleague: 'Colleague', neighbour: 'Neighbour',
            acquaintance: 'Acquaintance' }) }],
    models: [
        { name: n('contacts', 'contact'),
            summary: 'A person seen from the owner: name, how we met, birthday, phone, email and the groups they are in',
            purposes: ['my address book', 'birthdays of friends and family', 'how I know someone',
                'phone numbers and emails of people'],
            fields: { name: F.str('Name', { required: true }), givenName: F.str('Given name'),
                familyName: F.str('Family name'), howWeMet: F.str('How we met'),
                birthday: F.date('Birthday'), phone: F.str('Phone'), email: F.str('Email'),
                groups: F.arr('Groups', { description: 'Tag codes the contact is in' }),
                party: F.ref(PARTY, 'Party', { description: 'The shared party record, when there is one' }),
                nextBirthday: F.date('Next birthday', { description: 'The next birthday from today, kept by the logic' }),
                note: F.str('Note') } },
        { name: n('contacts', 'connection'), summary: 'How two contacts are connected: family, friend, colleague',
            purposes: ['family tree of contacts', 'who knows whom', 'friends of a friend'],
            relates: { from: n('contacts', 'contact'), to: n('contacts', 'contact') },
            fields: { kind: F.code(n('contacts', 'connection-kind'), 'Kind', { required: true }),
                toName: F.str('Connected to') } }
    ],
    lenses: [
        { name: n('contacts', 'contact-to-party'), summary: 'A contact as a common party: a person with a display name, given and family name',
            from: n('contacts', 'contact'), to: PARTY,
            operations: { displayName: { op: 'rename', field: 'name', to: 'displayName' },
                person: { op: 'add', field: 'subtype', default: 'person' },
                given: { op: 'compute', field: 'givenName', expression: "$.givenName ? $.givenName : $.displayName" },
                dropHow: { op: 'remove', field: 'howWeMet' }, dropBirthday: { op: 'remove', field: 'birthday' },
                dropPhone: { op: 'remove', field: 'phone' }, dropEmail: { op: 'remove', field: 'email' },
                dropGroups: { op: 'remove', field: 'groups' }, dropParty: { op: 'remove', field: 'party' },
                dropNext: { op: 'remove', field: 'nextBirthday' } } },
        { name: n('contacts', 'party-to-contact'), summary: 'A common party as a contact in the owner’s address book',
            from: PARTY, to: n('contacts', 'contact'),
            operations: { name: { op: 'rename', field: 'displayName', to: 'name' },
                dropJob: { op: 'remove', field: 'jobTitle' }, dropBirth: { op: 'remove', field: 'birthDate' },
                dropParent: { op: 'remove', field: 'parent' }, dropLegal: { op: 'remove', field: 'legalName' },
                dropForm: { op: 'remove', field: 'organizationForm' }, dropSubtype: { op: 'remove', field: 'subtype' } } }
    ],
    data: [
        { binding: 'contacts', dataset: n('contacts', 'sample-contacts'), model: n('contacts', 'contact'), records: {
            maya: { name: 'Maya Chen', givenName: 'Maya', familyName: 'Chen', howWeMet: 'University', birthday: '1990-03-14', nextBirthday: '2027-03-14', phone: '+1 555 0142',
                email: 'maya@example.com', groups: ['friends'] },
            tom: { name: 'Tom Berger', givenName: 'Tom', familyName: 'Berger', howWeMet: 'Brother', birthday: '1987-12-09', nextBirthday: '2026-12-09', phone: '+1 555 0177',
                groups: ['family'] },
            ines: { name: 'Inés Duarte', givenName: 'Inés', familyName: 'Duarte', howWeMet: 'Old job', birthday: '1985-07-22', nextBirthday: '2027-07-22', email: 'ines@example.com',
                groups: ['work'] },
            sam: { name: 'Sam Okoro', givenName: 'Sam', familyName: 'Okoro', howWeMet: 'Next door', birthday: '1979-12-21', nextBirthday: '2026-12-21', phone: '+1 555 0109',
                groups: ['neighbours'] }
        } },
        { binding: 'connections', dataset: n('contacts', 'sample-connections'), model: n('contacts', 'connection'),
            records: { k1: { from: 'maya', to: 'ines', toName: 'Inés Duarte', fromDate: '2015-09-01', kind: 'friend' },
                k2: { from: 'maya', to: 'tom', toName: 'Tom Berger', fromDate: '2016-02-01', kind: 'friend' },
                k3: { from: 'maya', to: 'sam', toName: 'Sam Okoro', fromDate: '2021-03-01', kind: 'neighbour' } } }
    ],
    logic: [{ name: n('contacts', 'logic'), needs: { connections: { model: n('contacts', 'connection') },
        contacts: { model: n('contacts', 'contact') } },
        units: rules({ nextBirthday: { when: { path: '$.data.contacts.{id}.birthday' },
            do: [{ command: 'set', target: '$.data.contacts.{id}.nextBirthday',
                value: '{{ slice(today(), 0, 4) + slice($trigger, 4) >= today() ? slice(today(), 0, 4) + slice($trigger, 4) '
                    + ': string(number(slice(today(), 0, 4)) + 1) + slice($trigger, 4) }}' }] }, notSelf: { when: { path: '$.data.connections.{id}.to',
            if: '$trigger === $.data.connections.{id}.from' },
        do: [{ command: 'reject', reason: 'connections: a contact is not connected to themselves' }] },
        ...datesOrdered('connections') }) }],
    patterns: [
        { name: n('contacts', 'contact-list'), summary: 'Contacts as cards with their avatar, phone and email',
            purposes: ['my contacts with avatars', 'address book', 'find a friend’s number'],
            tree: { component: 'panel', _title: 'Contacts', children: {
                tools: { component: 'toolbar', align: 'end', overflow: 'wrap', children: {
                    add: { component: 'button', icon: 'plus', _title: 'Add contact' } } },
                cards: cardGrid('$.data.contacts', { component: 'card', children: {
                    who: { component: 'toolbar', children: {
                        avatar: { component: 'avatar', '<-_name': '$row.name' },
                        name: { component: 'text', textRole: 'title', '<-_text': '$row.name' } } },
                    terms: terms('$row', { phone: 'Phone', email: 'Email' }) } })
            } },
            params: { title: str('Contacts', ['_title'], 'The heading'),
                contacts: path('$.data.contacts', ['children.cards.<-records'], 'The contacts') },
            slots: { actions: { path: 'children.tools.children', description: 'Controls above the cards' } } },
        { name: n('contacts', 'contact-card'), summary: 'One contact’s details and the people they are connected to',
            purposes: ['details of a contact', 'how I know someone', 'a friend’s birthday and number'],
            tree: { component: 'panel', '<-_title': '$.data.contacts.maya.name', layout: grid(2), children: {
                details: section('Details', { terms: terms('$.data.contacts.maya',
                    { phone: 'Phone', email: 'Email', birthday: 'Birthday', howWeMet: 'How we met' }) }),
                connections: section('Connections', { list: { component: 'table', stackBelow: 'sm', '<-items': '$.data.connections', where: { from: 'maya' },
                    columns: { toName: { _title: 'Contact', field: 'toName', minWidth: '8.75rem' },
                        kind: { _title: 'Kind', field: 'kind', options: options({ family: 'Family', friend: 'Friend',
                            colleague: 'Colleague', neighbour: 'Neighbour', acquaintance: 'Acquaintance' }) } } } })
            } },
            params: { contact: path('$.data.contacts.maya', ['children.details.children.terms.<-record'],
                'The contact described') },
            slots: {} },
        { name: n('contacts', 'birthday-calendar'), summary: 'Contacts’ birthdays on a month calendar',
            purposes: ['birthdays this month', 'never forget a birthday', 'calendar of birthdays'],
            tree: { component: 'panel', _title: 'Birthdays', children: { calendar: { component: 'calendar',
                view: 'month', date: '2026-12-01', startField: 'nextBirthday', titleField: 'name',
                '<-records': '$.data.contacts' } } },
            params: { title: str('Birthdays', ['_title'], 'The heading'),
                contacts: path('$.data.contacts', ['children.calendar.<-records'], 'The contacts') },
            slots: {} }
    ]
});

// ---- calendar
const calendar_ = bundle('calendar', {
    title: 'Personal calendar',
    sources: ['iCalendar RFC 5545 (ideas)', 'schema.org Event (ideas)'],
    references: [{ name: n('calendar', 'appointment-kind'), summary: 'Kinds of personal appointment',
        values: values({ doctor: 'Doctor', social: 'Social', work: 'Work', errand: 'Errand', family: 'Family' }) }],
    models: [
        { name: n('calendar', 'appointment'), summary: 'A personal appointment: a common event with a kind and a contact',
            purposes: ['my appointments', 'doctor visits and dinners', 'when I meet someone'],
            extends: c('event', 'event'),
            fields: { kind: F.code(n('calendar', 'appointment-kind'), 'Kind'),
                with: F.ref(n('contacts', 'contact'), 'With'), remindMinutes: F.int('Remind minutes before',
                    { default: 30, validators: { range: { min: 0 } } }) } },
        { name: n('calendar', 'reminder'), summary: 'A reminder at a time about something, perhaps repeating',
            purposes: ['remind me to do something', 'repeating reminders', 'what to remember today'],
            fields: { about: F.str('About', { required: true }), date: F.date('Day', { required: true }),
                time: F.str('Time', { validators: { pattern: '^[0-2][0-9]:[0-5][0-9]$' } }),
                repeat: F.code(u('time-period', 'frequency'), 'Repeats'), done: F.bool('Done', { default: false }) } },
        { name: n('calendar', 'availability'), summary: 'Weekly hours a person is free on one weekday',
            purposes: ['when I am free', 'weekly availability', 'free slots for a meeting'],
            fields: { weekday: F.code(u('time-period', 'weekday'), 'Day', { required: true }),
                from: F.str('From', { required: true, validators: { pattern: '^[0-2][0-9]:[0-5][0-9]$' } }),
                to: F.str('To', { required: true, validators: { pattern: '^[0-2][0-9]:[0-5][0-9]$' } }) } }
    ],
    data: [
        { binding: 'appointments', dataset: n('calendar', 'sample-appointments'), model: n('calendar', 'appointment'),
            records: {
            ap1: { title: 'Dentist', start: '2026-12-02T08:30:00-07:00', end: '2026-12-02T09:15:00-07:00', kind: 'doctor',
                status: 'confirmed', room: 'Smile Clinic' },
            ap2: { title: 'Dinner with Maya', start: '2026-12-05T19:00:00-07:00', end: '2026-12-05T21:30:00-07:00',
                kind: 'social', with: 'maya', status: 'confirmed', room: 'Luigi’s' },
            ap3: { title: 'Car service', start: '2026-12-09T07:45:00-07:00', end: '2026-12-09T08:30:00-07:00', kind: 'errand',
                status: 'planned', room: 'Garage' },
            ap4: { title: 'School concert', start: '2026-12-16T17:00:00-07:00', end: '2026-12-16T18:30:00-07:00',
                kind: 'family', status: 'planned', room: 'Town hall' }
        } },
        { binding: 'reminders', dataset: n('calendar', 'sample-reminders'), model: n('calendar', 'reminder'), records: {
            r1: { about: 'Pay rent', date: '2026-12-01', time: '08:00', repeat: 'monthly', done: false },
            r2: { about: 'Water the plants', date: '2026-12-03', time: '18:00', repeat: 'weekly', done: false },
            r3: { about: 'Call grandma', date: '2026-12-06', time: '10:00', done: false },
            r4: { about: 'Renew library card', date: '2026-11-28', time: '09:00', done: true }
        } },
        { binding: 'availability', dataset: n('calendar', 'sample-availability'), model: n('calendar', 'availability'),
            records: { mon: { weekday: 'monday', from: '18:00', to: '21:00' },
                wed: { weekday: 'wednesday', from: '18:00', to: '21:00' },
                sat: { weekday: 'saturday', from: '09:00', to: '17:00' } } }
    ],
    logic: [{ name: n('calendar', 'logic'), needs: { appointments: { model: n('calendar', 'appointment') },
        availability: { model: n('calendar', 'availability') } },
    units: rules({ ...datesOrdered('appointments', 'start', 'end'),
        hoursOrdered: { when: { path: '$.data.availability.{id}.to', if: '$trigger <= $.data.availability.{id}.from' },
            do: [{ command: 'reject', reason: 'availability: the hours end after they start' }] } }) }],
    patterns: [
        { name: n('calendar', 'week-view'), summary: 'Appointments on a week calendar, hour by hour',
            purposes: ['my week at a glance', 'appointments this week', 'week view of a calendar'],
            tree: { component: 'panel', _title: 'This week', children: { calendar: { component: 'calendar',
                view: 'week', date: '2026-12-02', startField: 'start', endField: 'end', titleField: 'title',
                '<-records': '$.data.appointments' } } },
            params: { title: str('This week', ['_title'], 'The heading'),
                appointments: path('$.data.appointments', ['children.calendar.<-records'], 'The appointments') },
            slots: {} },
        { name: n('calendar', 'month-view'), summary: 'Appointments on a month calendar',
            purposes: ['my month', 'appointments by month', 'plan the month'],
            tree: { component: 'panel', _title: 'December', children: { calendar: { component: 'calendar',
                view: 'month', date: '2026-12-01', startField: 'start', endField: 'end', titleField: 'title',
                '<-records': '$.data.appointments' } } },
            params: { title: str('December', ['_title'], 'The heading'),
                appointments: path('$.data.appointments', ['children.calendar.<-records'], 'The appointments') },
            slots: {} },
        { name: n('calendar', 'agenda'), summary: 'The coming appointments, day by day, beside the open reminders',
            purposes: ['what is next', 'agenda and reminders', 'my day ahead'],
            tree: { component: 'panel', _title: 'Agenda', layout: grid(3), children: {
                agenda: { component: 'calendar', placement: { span: 2 }, view: 'agenda', date: '2026-12-01',
                    startField: 'start', endField: 'end', titleField: 'title', '<-records': '$.data.appointments' },
                reminders: section('Reminders', { list: checklist('$.data.reminders', 'about', 'Reminder', 'done') })
            } },
            params: { title: str('Agenda', ['_title'], 'The heading'),
                appointments: path('$.data.appointments', ['children.agenda.<-records'], 'The appointments') },
            slots: {} },
        { name: n('calendar', 'reminders'), summary: 'Every reminder with when it is due and whether it repeats',
            purposes: ['list of reminders', 'repeating reminders', 'what I must not forget'],
            ...tableScreen({ phone: 2, id: 'reminders', title: 'Reminders', records: '$.data.reminders', add: 'Add reminder',
                cols: { about: 'About', date: 'Day', time: 'Time', repeat: ['Repeats', 'repeat', { options: FREQ }],
                    done: ['Done', 'done', { edit: 'check' }] } }) }
    ]
});

// ---- tasks
const taskFlow = transitions(['open', 'done'], { done: ['open'] });
const tasks_ = bundle('tasks', {
    title: 'Tasks',
    sources: ['schema.org Action (ideas)'],
    references: [
        { name: n('tasks', 'task-status'), summary: 'Whether a task is open or done',
            values: values({ open: 'Open', done: 'Done' }) },
        { name: n('tasks', 'priority'), summary: 'How urgent a task is',
            values: values({ low: 'Low', normal: 'Normal', high: 'High' }) }
    ],
    models: [
        { name: n('tasks', 'task-list'), summary: 'A named list of tasks: groceries, home, work',
            purposes: ['my to-do lists', 'separate lists for home and work'],
            fields: { name: F.str('Name', { required: true }), color: F.str('Color') } },
        { name: n('tasks', 'task'), summary: 'Something to do: a title, a due date, a priority and a list',
            purposes: ['my to-do list', 'what to do today', 'tasks by priority', 'repeating chores'],
            fields: { title: F.str('Title', { required: true }), due: F.date('Due'),
                priority: F.code(n('tasks', 'priority'), 'Priority', { default: 'normal' }),
                list: F.ref(n('tasks', 'task-list'), 'List'), listName: F.str('List name'),
                recurrence: F.code(u('time-period', 'frequency'), 'Repeats'),
                status: F.code(n('tasks', 'task-status'), 'Status', { default: 'open' }),
                done: F.bool('Done', { default: false }), doneOn: F.date('Done on') } },
        { name: n('tasks', 'task-with-list'),
            summary: 'A task joined with its list: the list’s name and color beside the task',
            purposes: ['tasks with their list', 'open tasks across lists', 'color tasks by list'],
            composes: { task: { model: n('tasks', 'task'), dataset: n('tasks', 'sample-tasks') },
                list: { model: n('tasks', 'task-list'), dataset: n('tasks', 'sample-task-lists'), join: 'task.list' } },
            fields: { title: F.str('Task', { from: 'task.title' }), due: F.date('Due', { from: 'task.due' }),
                status: F.str('Status', { from: 'task.status' }), listName: F.str('List', { from: 'list.name' }),
                color: F.str('Color', { from: 'list.color' }) } }
    ],
    data: [
        { binding: 'taskLists', dataset: n('tasks', 'sample-task-lists'), model: n('tasks', 'task-list'),
            records: { home: { name: 'Home' }, errands: { name: 'Errands' }, work: { name: 'Work' } } },
        { binding: 'tasks', dataset: n('tasks', 'sample-tasks'), model: n('tasks', 'task'), records: {
            t1: { title: 'Take out recycling', due: '2026-12-01', list: 'home', listName: 'Home', recurrence: 'weekly', priority: 'normal',
                status: 'open', done: false },
            t2: { title: 'Buy a birthday gift for Tom', due: '2026-12-05', list: 'errands', listName: 'Errands', priority: 'high',
                status: 'open', done: false },
            t3: { title: 'Book flights', due: '2026-12-03', list: 'errands', listName: 'Errands', priority: 'high', status: 'open',
                done: false },
            t4: { title: 'Send the slides', due: '2026-11-30', list: 'work', listName: 'Work', priority: 'normal', status: 'done',
                done: true, doneOn: '2026-11-29' },
            t5: { title: 'Fix the bike light', list: 'home', listName: 'Home', priority: 'low', status: 'open', done: false }
        } }
    ],
    logic: [{ name: n('tasks', 'logic'), needs: { tasks: { model: n('tasks', 'task') } }, units: rules({
        taskFlow: statusFlow('tasks', taskFlow),
        doneSetsStatus: { when: { path: '$.data.tasks.{id}.done' },
            do: [{ command: 'set', target: '$.data.tasks.{id}.status', value: "{{ $trigger ? 'done' : 'open' }}" }] },
        doneDate: { when: { path: '$.data.tasks.{id}.status', is: 'done' },
            do: [{ command: 'set', target: '$.data.tasks.{id}.doneOn', value: '{{ today() }}' }] },
        recurringNext: { when: { path: '$.data.tasks.{id}.status', is: 'done',
            if: '!empty($.data.tasks.{id}.recurrence)' },
        do: [{ command: 'set', target: '$.data.tasks.{id}Next', value: {
            title: '{{ $.data.tasks.{id}.title }}', list: '{{ $.data.tasks.{id}.list }}',
            recurrence: '{{ $.data.tasks.{id}.recurrence }}', priority: '{{ $.data.tasks.{id}.priority }}',
            status: 'open', done: false } }] }
    }) }],
    patterns: [
        { name: n('tasks', 'today'), summary: 'Today’s open tasks as a checklist, with how many are left',
            purposes: ['what to do today', 'today view of tasks', 'tick off tasks'],
            tree: { component: 'panel', _title: 'Today', layout: grid(3), children: {
                list: section('To do', { list: checklist('$.data.tasks', 'title', 'Task', 'done') }, { placement: { span: 2 } }),
                stats: section('Progress', {
                    left: { component: 'stat', _label: 'Open', value: 4 },
                    done: { component: 'stat', _label: 'Done this week', value: 1 } })
            } },
            params: { title: str('Today', ['_title'], 'The heading'),
                tasks: path('$.data.tasks', ['children.list.children.list.<-items'], 'The tasks') },
            slots: {} },
        { name: n('tasks', 'task-list'), summary: 'Every task with its list, due date and priority',
            purposes: ['all my tasks', 'tasks by due date', 'find a task'],
            ...tableScreen({ phone: 2, id: 'tasks', title: 'Tasks', records: '$.data.tasks', add: 'Add task',
                cols: { title: 'Task', due: 'Due', listName: 'List',
                    priority: coded('Priority', 'priority', { low: 'Low', normal: 'Normal', high: 'High' }),
                    status: coded('Status', 'status', { open: 'Open', done: 'Done' }) } }) },
        { name: n('tasks', 'task-board'), summary: 'Tasks in a column per list, moved between lists by drag',
            purposes: ['board of tasks', 'move tasks between lists', 'kanban of chores'],
            tree: { component: 'panel', _title: 'Board', children: { board: { component: 'board',
                '<-records': '$.data.tasks', columnField: 'list', labelField: 'title', movable: true,
                columns: { home: { _title: 'Home' }, errands: { _title: 'Errands' }, work: { _title: 'Work' } },
                card: { component: 'card', padding: 'sm', '<-_title': '$row.title', '<-_subtitle': '$row.due' } } } },
            params: { title: str('Board', ['_title'], 'The heading'),
                tasks: path('$.data.tasks', ['children.board.<-records'], 'The tasks') },
            slots: {} }
    ]
});

// ---- journal
const journal_ = bundle('journal', {
    title: 'Journal',
    sources: ['schema.org BlogPosting (ideas)'],
    references: [{ name: n('journal', 'mood'), summary: 'How a day felt',
        values: values({ great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', bad: 'Bad' }) }],
    models: [{ name: n('journal', 'entry'),
        summary: 'A journal entry: its date, title, sections of text, mood, place, media and tags',
        purposes: ['keep a diary', 'write about my day', 'track my mood', 'what happened on this day'],
        fields: { date: F.date('Date', { required: true }), title: F.str('Title', { required: true }),
            sections: F.obj('Sections', { description: 'An ordered map of { heading, body }, keyed by name' }),
            text: F.str('Text'), mood: F.code(n('journal', 'mood'), 'Mood'), place: F.ref(PLACE, 'Where'),
            media: streamField('Photo'), tags: F.arr('Tags'),
            moodScore: F.int('Mood score', { description: 'Kept by the logic: 5 for great down to 1 for bad' }) } }],
    data: [{ binding: 'journalEntries', dataset: n('journal', 'sample-entries'), model: n('journal', 'entry'),
        records: {
        j0: { date: '2025-11-29', title: 'Moving day', mood: 'okay', moodScore: 3,
            text: 'Carried the last boxes up. Pizza on the floor of the new flat.', tags: ['home'] },
        j1: { date: '2026-11-24', title: 'First snow', mood: 'great', moodScore: 5,
            text: 'Walked to the lake before work. Everything was quiet.', tags: ['outside'],
            sections: { morning: { heading: 'Morning', body: 'Snow on the roofs.' },
                evening: { heading: 'Evening', body: 'Soup and a film.' } } },
        j2: { date: '2026-11-26', title: 'Long day', mood: 'low', moodScore: 2,
            text: 'Too many meetings. Went to bed early.', tags: ['work'] },
        j3: { date: '2026-11-28', title: 'Market', mood: 'good', moodScore: 4,
            text: 'Bought apples and a new mug at the market.', tags: ['weekend'] },
        j4: { date: '2026-11-29', title: 'Visit from Tom', mood: 'good', moodScore: 4,
            text: 'Tom came by with the kids. Board games all afternoon.', tags: ['family'] }
    } }],
    logic: [{ name: n('journal', 'logic'), needs: { journalEntries: { model: n('journal', 'entry') } }, units: {
        'tables.moodScore': { inputs: { mood: { path: '$.data.journalEntries.{id}.mood', values: ['great', 'good', 'okay', 'low', 'bad'] } },
            outputs: { score: '$.data.journalEntries.{id}.moodScore' },
            rows: [{ mood: 'great', score: 5 }, { mood: 'good', score: 4 }, { mood: 'okay', score: 3 },
                { mood: 'low', score: 2 }, { mood: 'bad', score: 1 }] } } }],
    patterns: [
        { name: n('journal', 'timeline'), summary: 'Journal entries newest first, each with its date and mood',
            purposes: ['read my journal', 'diary timeline', 'entries by date'],
            tree: { component: 'panel', _title: 'Journal', children: { cards: cardGrid('$.data.journalEntries',
                { component: 'card', '<-_title': '$row.title', '<-_subtitle': '$row.date', children: {
                    text: { component: 'text', '<-_text': '$row.text' },
                    mood: terms('$row', { mood: codedTerm('Mood', { great: 'Great', good: 'Good', okay: 'Okay',
                        low: 'Low', bad: 'Bad' }) }) } }) } },
            params: { title: str('Journal', ['_title'], 'The heading'),
                entries: path('$.data.journalEntries', ['children.cards.<-records'], 'The entries') },
            slots: {} },
        { name: n('journal', 'mood-calendar'), summary: 'Entries on a month calendar with a chart of mood over the days',
            purposes: ['mood over the month', 'calendar of journal entries', 'how my days felt'],
            tree: { component: 'panel', _title: 'Mood', layout: grid(2), children: {
                calendar: { component: 'calendar', view: 'month', date: '2026-11-01', startField: 'date',
                    titleField: 'title', '<-records': '$.data.journalEntries' },
                chart: chartSection('Mood score', chart('line', '$.data.journalEntries', 'date',
                    { moodScore: 'Mood' }))
            } },
            params: { title: str('Mood', ['_title'], 'The heading'),
                entries: path('$.data.journalEntries', ['children.calendar.<-records'], 'The entries') },
            slots: {} },
        { name: n('journal', 'editor'), summary: 'Write a journal entry: title, date, mood and the text',
            purposes: ['write a diary entry', 'new journal entry', 'record my mood'],
            tree: { component: 'panel', _title: 'New entry', children: { form: { component: 'form', layout: grid(2),
                children: {
                title: { component: 'textField', placement: { span: 2 }, _label: 'Title', required: true,
                    '<-value': '$.data.journalEntries.j3.title' },
                date: { component: 'dateField', _label: 'Date', '<-value': '$.data.journalEntries.j3.date' },
                mood: { component: 'selectField', _label: 'Mood', '<-value': '$.data.journalEntries.j3.mood',
                    options: options({ great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', bad: 'Bad' }) },
                text: { component: 'textareaField', placement: { span: 2 }, _label: 'Text', rows: 6,
                    '<-value': '$.data.journalEntries.j3.text' }
            }, actions: ok('Save entry') } } },
            params: { title: str('New entry', ['_title'], 'The heading') }, slots: {} },
        { name: n('journal', 'on-this-day'), summary: 'What was written on this day in earlier years',
            purposes: ['on this day', 'memories from past years', 'look back at old entries'],
            tree: { component: 'panel', _title: 'On this day', children: {
                note: { component: 'text', muted: true, _text: '29 November in earlier years' },
                entry: { component: 'card', '<-_title': '$.data.journalEntries.j0.title',
                    '<-_subtitle': '$.data.journalEntries.j0.date',
                    children: { text: { component: 'text', '<-_text': '$.data.journalEntries.j0.text' } } } } },
            params: { title: str('On this day', ['_title'], 'The heading') }, slots: {} }
    ]
});

// ---- budget
const budget_ = bundle('budget', {
    title: 'Household budget',
    sources: ['Envelope budgeting (method, ideas)'],
    references: [
        { name: n('budget', 'budget-category'), summary: 'What money is spent on, in two levels',
            values: values({ housing: 'Housing', rent: { label: 'Rent', parent: 'housing' },
                utilities: { label: 'Utilities', parent: 'housing' }, food: 'Food',
                groceries: { label: 'Groceries', parent: 'food' }, eatingOut: { label: 'Eating out', parent: 'food' },
                transport: 'Transport', health: 'Health', leisure: 'Leisure', income: 'Income' }) },
        { name: n('budget', 'account-kind'), summary: 'Kinds of money account',
            values: values({ checking: 'Checking', savings: 'Savings', card: 'Credit card', loan: 'Loan',
                investment: 'Investment', cash: 'Cash' }) }
    ],
    models: [
        { name: n('budget', 'account'),
            summary: 'A money account a person keeps: its kind, institution and balance (never its number)',
            purposes: ['my bank accounts', 'balances of my accounts', 'net worth across accounts'],
            fields: { name: F.str('Name', { required: true }),
                kind: F.code(n('budget', 'account-kind'), 'Kind', { required: true }), institution: F.str('Bank'),
                balance: F.num('Balance', { default: 0 }), currency: F.code(CURRENCY, 'Currency', { default: 'usd' }) } },
        { name: n('budget', 'transaction'), summary: 'Money in or out of an account: date, payee, amount and category',
            purposes: ['track spending', 'transactions of an account', 'what I spent on food',
                'categorize bank transactions'],
            fields: { account: F.ref(n('budget', 'account'), 'Account', { required: true }),
                date: F.date('Date', { required: true }), payee: F.str('Payee', { required: true }),
                amount: F.num('Amount', { required: true, description: 'Negative for money out' }),
                currency: F.code(CURRENCY, 'Currency', { default: 'usd' }),
                category: F.code(n('budget', 'budget-category'), 'Category'), memo: F.str('Memo') } },
        { name: n('budget', 'envelope'), summary: 'The amount set aside for a category in a month, and how much is spent',
            purposes: ['monthly budget by category', 'how much is left for groceries', 'envelope budgeting'],
            fields: { category: F.code(n('budget', 'budget-category'), 'Category', { required: true }),
                name: F.str('Name'), month: F.str('Month', { required: true, validators: { pattern: '^[0-9]{4}-[0-9]{2}$' } }),
                amount: F.num('Budgeted', { required: true, validators: { range: { min: 0 } } }),
                spent: F.num('Spent', { default: 0 }), left: F.num('Left', { description: 'Kept by the logic' }),
                overspent: F.bool('Overspent', { default: false }) } },
        { name: n('budget', 'bill'), summary: 'A bill that comes back: payee, amount, how often and when it is due',
            purposes: ['bills to pay', 'when the rent is due', 'repeating bills'],
            fields: { payee: F.str('Payee', { required: true }), amount: F.num('Amount', { required: true }),
                currency: F.code(CURRENCY, 'Currency', { default: 'usd' }),
                recurrence: F.code(u('time-period', 'frequency'), 'Repeats'), due: F.date('Due', { required: true }),
                paid: F.bool('Paid', { default: false }), dueSoon: F.bool('Due soon', { default: false }) } },
        { name: n('budget', 'savings-goal'), summary: 'Money to save by a date, and how much is saved so far',
            purposes: ['save for a holiday', 'savings goals', 'progress toward a target'],
            fields: { name: F.str('Name', { required: true }),
                target: F.num('Target', { required: true, validators: { range: { min: 0 } } }),
                saved: F.num('Saved', { default: 0 }), currency: F.code(CURRENCY, 'Currency', { default: 'usd' }),
                by: F.date('By'), progress: F.num('Progress', { description: 'Saved as a share of the target, kept by the logic' }) } },
        { name: n('budget', 'transaction-with-account'),
            summary: 'A transaction joined with its account: the account’s name, kind and institution beside the payee and amount',
            purposes: ['transactions with their account', 'spending by account', 'card and bank transactions together'],
            composes: { transaction: { model: n('budget', 'transaction'), dataset: n('budget', 'sample-transactions') },
                account: { model: n('budget', 'account'), dataset: n('budget', 'sample-accounts'),
                    join: 'transaction.account' } },
            fields: { date: F.date('Date', { from: 'transaction.date' }), payee: F.str('Payee', { from: 'transaction.payee' }),
                amount: F.num('Amount', { from: 'transaction.amount' }),
                category: F.str('Category', { from: 'transaction.category' }),
                accountName: F.str('Account', { from: 'account.name' }), institution: F.str('Institution', { from: 'account.institution' }),
                outgoing: F.bool('Outgoing', { expression: '$.transaction.amount < 0' }) } }
    ],
    lenses: [{ name: n('budget', 'transaction-to-cash-entry'),
        summary: 'A transaction as a business cash book entry, for a sole proprietor separating business spending',
        from: n('budget', 'transaction'), to: 'business.accounting.cashEntry',
        operations: { direction: { op: 'compute', field: 'direction', expression: "$.amount < 0 ? 'out' : 'in'" },
            amount: { op: 'compute', field: 'amount', expression: '$.amount < 0 ? 0 - $.amount : $.amount' },
            memo: { op: 'compute', field: 'memo', expression: "$.memo ? $.payee + ' ' + $.memo : $.payee" },
            dropPayee: { op: 'remove', field: 'payee' }, dropCategory: { op: 'remove', field: 'category' },
            dropAccount: { op: 'remove', field: 'account' },
            category: { op: 'add', field: 'category', default: 'other' } } }],
    data: [
        { binding: 'budgetAccounts', dataset: n('budget', 'sample-accounts'), model: n('budget', 'account'), records: {
            everyday: { name: 'Everyday', kind: 'checking', institution: 'City Bank', balance: 2140.5, currency: 'usd' },
            rainy: { name: 'Rainy day', kind: 'savings', institution: 'City Bank', balance: 8200, currency: 'usd' },
            visa: { name: 'Visa', kind: 'card', institution: 'Card Co', balance: -412.3, currency: 'usd' }
        } },
        { binding: 'transactions', dataset: n('budget', 'sample-transactions'), model: n('budget', 'transaction'),
            records: {
            tx1: { account: 'everyday', date: '2026-11-01', payee: 'Landlord', amount: -1450, category: 'rent' },
            tx2: { account: 'everyday', date: '2026-11-03', payee: 'Fresh Market', amount: -86.4, category: 'groceries' },
            tx3: { account: 'visa', date: '2026-11-08', payee: 'Luigi’s', amount: -62, category: 'eatingOut' },
            tx4: { account: 'everyday', date: '2026-11-15', payee: 'Employer', amount: 3800, category: 'income' },
            tx5: { account: 'visa', date: '2026-11-18', payee: 'City Power', amount: -94.2, category: 'utilities' },
            tx6: { account: 'everyday', date: '2026-11-22', payee: 'Fresh Market', amount: -121.75,
                category: 'groceries' }
        } },
        { binding: 'envelopes', dataset: n('budget', 'sample-envelopes'), model: n('budget', 'envelope'), records: {
            rent: { category: 'rent', name: 'Rent', month: '2026-11', amount: 1450, spent: 1450, left: 0 },
            groceries: { category: 'groceries', name: 'Groceries', month: '2026-11', amount: 450, spent: 208, left: 242 },
            eatingOut: { category: 'eatingOut', name: 'Eating out', month: '2026-11', amount: 120, spent: 162, left: -42,
                overspent: true },
            utilities: { category: 'utilities', name: 'Utilities', month: '2026-11', amount: 150, spent: 94, left: 56 },
            leisure: { category: 'leisure', name: 'Leisure', month: '2026-11', amount: 200, spent: 75, left: 125 }
        } },
        { binding: 'bills', dataset: n('budget', 'sample-bills'), model: n('budget', 'bill'), records: {
            b1: { payee: 'Landlord', amount: 1450, recurrence: 'monthly', due: '2026-12-01', paid: false, dueSoon: true },
            b2: { payee: 'City Power', amount: 95, recurrence: 'monthly', due: '2026-12-18', paid: false },
            b3: { payee: 'Phone', amount: 35, recurrence: 'monthly', due: '2026-12-07', paid: false, dueSoon: true },
            b4: { payee: 'Car insurance', amount: 610, recurrence: 'yearly', due: '2027-02-01', paid: false }
        } },
        { binding: 'savingsGoals', dataset: n('budget', 'sample-savings-goals'), model: n('budget', 'savings-goal'),
            records: { trip: { name: 'Summer trip', target: 3000, saved: 1850, by: '2027-06-01', progress: 62 },
                bike: { name: 'New bike', target: 900, saved: 300, by: '2027-03-01', progress: 33 },
                buffer: { name: 'Three months buffer', target: 12000, saved: 8200, by: '2027-12-31', progress: 68 } } }
    ],
    logic: [{ name: n('budget', 'logic'), needs: { envelopes: { model: n('budget', 'envelope') },
        bills: { model: n('budget', 'bill') }, savingsGoals: { model: n('budget', 'savings-goal') } },
    params: { billNoticeDays: { type: 'number', default: 7 } },
    units: rules({
        leftOnSpent: { when: { path: '$.data.envelopes.{id}.spent' },
            do: [{ command: 'set', target: '$.data.envelopes.{id}.left',
                value: '{{ round($.data.envelopes.{id}.amount - $trigger, 2) }}' }] },
        overspent: { when: { path: '$.data.envelopes.{id}.spent' },
            do: [{ command: 'set', target: '$.data.envelopes.{id}.overspent',
                value: '{{ $trigger > $.data.envelopes.{id}.amount }}' }] },
        billDue: { when: { path: '$.data.bills.{id}.due' },
            do: [{ command: 'set', target: '$.data.bills.{id}.dueSoon',
                value: `{{ !$.data.bills.{id}.paid && ${daysUntil('$trigger')} <= $params.billNoticeDays }}` }] },
        goalProgress: { when: { path: '$.data.savingsGoals.{id}.saved' },
            do: [{ command: 'set', target: '$.data.savingsGoals.{id}.progress',
                value: '{{ round($trigger / $.data.savingsGoals.{id}.target * 100) }}' }] }
    }) }],
    components: [
    { name: n('budget', 'budget-summary-card'),
        summary: 'A month’s budget on a card: budgeted, spent and left, with a meter of what is spent', category: 'content',
        purposes: ['budget summary card', 'how much is left this month', 'spent against budgeted at a glance'],
        tree: { component: 'card', padding: 'sm', _title: 'November', children: {
            meter: { component: 'meter', _label: 'Spent', value: 1989, max: 2370, format: 'currency', currency: 'USD',
                showValue: true },
            figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'sm' }, children: {
                budgeted: { component: 'stat', size: 'sm', _label: 'Budgeted', format: 'currency', currency: 'USD', value: 2370 },
                left: { component: 'stat', size: 'sm', _label: 'Left', format: 'currency', currency: 'USD', value: 381 } } } } },
        exposes: [{ path: '_title', description: 'The month' },
            { path: 'children.meter.value', description: 'What is spent' },
            { path: 'children.meter.max', description: 'What is budgeted, the meter’s end' },
            { path: 'children.figures.children.budgeted.value', description: 'What is budgeted' },
            { path: 'children.figures.children.left.value', description: 'What is left' }] }
    ],
    patterns: [
        { name: n('budget', 'envelope-board'), summary: 'Each category’s envelope for the month: budgeted, spent and left',
            purposes: ['monthly budget envelopes', 'how much is left per category', 'overspent categories'],
            tree: { component: 'panel', _title: 'November budget', children: {
                cards: cardGrid('$.data.envelopes', { component: 'card', '<-_title': '$row.name', children: {
                    meter: { component: 'meter', _label: 'Spent', '<-value': '$row.spent', '<-max': '$row.amount',
                        format: 'currency', currency: 'USD', showValue: true },
                    terms: terms('$row', { amount: ['Budgeted', { format: 'number' }],
                        left: ['Left', { format: 'number' }] }) } }) } },
            params: { title: str('November budget', ['_title'], 'The heading'),
                envelopes: path('$.data.envelopes', ['children.cards.<-records'], 'The envelopes of the month') },
            slots: {} },
        { name: n('budget', 'register'), summary: 'The transactions of every account: date, payee, category and amount',
            purposes: ['transaction register', 'search my spending', 'categorize transactions'],
            ...tableScreen({ id: 'register', title: 'Transactions', records: '$.data.transactions',
                add: 'Add transaction', phone: 2,
                cols: { payee: 'Payee', amount: ['Amount', 'amount', { align: 'end', format: 'number' }],
                    date: 'Date', category: coded('Category', 'category', { rent: 'Rent', utilities: 'Utilities',
                        groceries: 'Groceries', eatingOut: 'Eating out', transport: 'Transport', health: 'Health',
                        leisure: 'Leisure', income: 'Income' }),
                    account: coded('Account', 'account', { everyday: 'Everyday', rainy: 'Rainy day', visa: 'Visa' }) } }) },
        { name: n('budget', 'monthly-chart'), summary: 'Budgeted against spent per category for the month, as bars',
            purposes: ['where my money went', 'spending by category chart', 'budget against actual'],
            tree: { component: 'panel', _title: 'Spending', layout: grid(3), children: {
                chart: chartSection('By category', chart('bar', '$.data.envelopes', 'name',
                    { amount: 'Budgeted', spent: 'Spent' }, { format: 'currency', currency: 'USD' }), { placement: { span: 2 } }),
                totals: section('November', {
                    income: { component: 'stat', _label: 'Income', value: 3800, format: 'currency', currency: 'USD' },
                    spent: { component: 'stat', _label: 'Spent', value: 1989, format: 'currency', currency: 'USD' } })
            } },
            params: { title: str('Spending', ['_title'], 'The heading'),
                envelopes: path('$.data.envelopes', ['children.chart.children.chart.<-records'], 'The envelopes') },
            slots: {} },
        { name: n('budget', 'goals'), summary: 'Savings goals with how far each has come',
            purposes: ['savings goals progress', 'how close am I to my target', 'saving for something'],
            tree: { component: 'panel', _title: 'Goals', children: { cards: cardGrid('$.data.savingsGoals',
                { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.by', children: {
                    progress: { component: 'progress', _label: 'Saved', '<-value': '$row.progress', max: 100,
                        showValue: true },
                    terms: terms('$row', { saved: ['Saved', { format: 'number' }],
                        target: ['Target', { format: 'number' }] }) } }) } },
            params: { title: str('Goals', ['_title'], 'The heading'),
                goals: path('$.data.savingsGoals', ['children.cards.<-records'], 'The goals') },
            slots: {} },
        { name: n('budget', 'bills'), summary: 'Bills with their amount, how often they come and when they are due',
            purposes: ['upcoming bills', 'what is due this month', 'repeating payments'],
            ...tableScreen({ phone: 2, id: 'bills', title: 'Bills', records: '$.data.bills', add: 'Add bill',
                cols: { payee: 'Payee', due: 'Due', amount: ['Amount', 'amount', { align: 'end', format: 'number' }],
                    recurrence: ['Repeats', 'recurrence', { options: FREQ }], paid: ['Paid', 'paid', { edit: 'check' }] } }) }
    ]
});

// ---- health
const vitalUnit = n('health', 'vital-unit');
/** Units of vitals: label and symbol, the codes those of science.observation.measurementUnit */
const VITAL_UNITS = { kilogram: ['kilogram', 'kg'], pound: ['pound', 'lb'],
    millimetreOfMercury: ['millimetre of mercury', 'mmHg'], beatsPerMinute: ['beats per minute', 'bpm'],
    celsius: ['degree Celsius', '°C'], fahrenheit: ['degree Fahrenheit', '°F'],
    millimolePerLitre: ['millimole per litre', 'mmol/L'], milligramPerDecilitre: ['milligram per decilitre', 'mg/dL'] };
/** The units each vital type takes */
const VITAL_TYPE_UNITS = { weight: ['kilogram', 'pound'], bloodPressure: ['millimetreOfMercury'],
    heartRate: ['beatsPerMinute'], temperature: ['celsius', 'fahrenheit'],
    bloodGlucose: ['millimolePerLitre', 'milligramPerDecilitre'] };
const vitalUnitWrong = Object.entries(VITAL_TYPE_UNITS).map(([type, units]) =>
    `($.data.vitals.{id}.vitalType === '${type}' && $.data.vitals.{id}.unit !isin [${units.map((x) => `'${x}'`).join(', ')}])`)
    .join(' || ');
const conditionFlow = transitions(['active', 'remission', 'resolved'], { remission: ['active'], active: ['resolved'] });
const health_ = bundle('health', {
    title: 'Health records',
    sources: ['HL7 FHIR (CC0, adapted: statuses and resource shapes)'],
    references: [
        { name: n('health', 'condition-code'), summary: 'Common conditions, labelled in plain words',
            values: values({ asthma: 'Asthma', hypertension: 'High blood pressure', diabetesType2: 'Type 2 diabetes',
                migraine: 'Migraine', hayFever: 'Hay fever', eczema: 'Eczema' }) },
        { name: n('health', 'condition-status'), summary: 'Where a condition is',
            values: values({ active: 'Active', remission: 'In remission', resolved: 'Resolved' }) },
        { name: n('health', 'vital-type'), summary: 'Kinds of vital sign; the logic holds the units each takes',
            values: values({ weight: 'Weight', bloodPressure: 'Blood pressure', heartRate: 'Heart rate',
                temperature: 'Temperature', bloodGlucose: 'Blood glucose',
                other: { label: 'Other measurement', description: 'A measurement of another property, as an observation brings it' } }) },
        { name: vitalUnit, summary: 'Units vitals are given in, by the codes of the science measurement units',
            values: Object.fromEntries(Object.entries(VITAL_UNITS).map(([k, [label, symbol]]) => [k, { label, symbol }])) },
        { name: n('health', 'medication-route'), summary: 'How a medication is taken',
            values: values({ oral: 'By mouth', inhaled: 'Inhaled', topical: 'On the skin', injection: 'Injection',
                drops: 'Drops' }) }
    ],
    models: [
        { name: n('health', 'condition'), summary: 'A health condition: what it is, since when and where it stands',
            purposes: ['my conditions', 'medical history', 'chronic conditions'],
            fields: { code: F.code(n('health', 'condition-code'), 'Condition', { required: true }),
                onset: F.date('Since'), abatement: F.date('Until'),
                status: F.code(n('health', 'condition-status'), 'Status', { default: 'active' }), note: F.str('Note'),
                member: F.str('Household member'), name: F.str('Name') } },
        { name: n('health', 'allergy'), summary: 'Something a person reacts to, and how badly',
            purposes: ['my allergies', 'what I must not eat or take'],
            fields: { substance: F.str('Substance', { required: true }), reaction: F.str('Reaction'),
                severity: F.str('Severity', { validators: { oneOf: ['mild', 'moderate', 'severe'] } }) } },
        { name: n('health', 'medication'), summary: 'A medication taken: its dose, route and schedule',
            purposes: ['my medications', 'when to take my pills', 'dose and schedule'],
            fields: { name: F.str('Name', { required: true }), dose: F.qty(u('quantity', 'mass-unit'), 'Dose'),
                route: F.code(n('health', 'medication-route'), 'Route', { default: 'oral' }),
                schedule: F.str('Schedule', { description: 'Times of day, such as 08:00 and 20:00' }),
                nextDose: F.dt('Next dose', { description: 'In UTC (ending Z), as the logic compares it with now()' }), dueNow: F.bool('Due now', { default: false }),
                active: F.bool('Taking it', { default: true }) } },
        { name: n('health', 'dose-taken'), summary: 'A dose of a medication taken at a time',
            purposes: ['did I take my pill', 'medication log'],
            fields: { medication: F.ref(n('health', 'medication'), 'Medication', { required: true }),
                at: F.dt('At', { required: true }) } },
        { name: n('health', 'immunization'), summary: 'A vaccine given on a date', purposes: ['my vaccinations',
            'when is the next booster'],
        fields: { vaccine: F.str('Vaccine', { required: true }), date: F.date('Given on', { required: true }),
            nextDue: F.date('Next due') } },
        { name: n('health', 'vital'), summary: 'A vital sign measured at a time: weight, blood pressure, heart rate',
            purposes: ['track my weight', 'blood pressure log', 'vitals over time'],
            fields: { vitalType: F.code(n('health', 'vital-type'), 'Vital', { required: true }),
                at: F.date('On', { required: true }), value: F.num('Value', { required: true }),
                secondValue: F.num('Second value', { description: 'The diastolic of a blood pressure' }),
                unit: F.code(vitalUnit, 'Unit'), heightM: F.num('Height (m)', { description: 'With a weight, to compute the BMI' }),
                bmi: F.num('BMI', { description: 'Kept by the logic from a weight and a height' }) } },
        { name: n('health', 'care-provider'), summary: 'A party in the role of a person’s doctor, dentist or therapist',
            purposes: ['my doctors', 'who treats me', 'care team'],
            roleOf: PARTY, fields: { specialty: F.str('Specialty'), phone: F.str('Phone') } },
        { name: n('health', 'lab-result'), summary: 'A lab test’s result with its reference range',
            purposes: ['blood test results', 'is this result in range'],
            fields: { test: F.str('Test', { required: true }), date: F.date('On', { required: true }),
                value: F.num('Value'), unit: F.str('Unit'), low: F.num('Range low'), high: F.num('Range high') } }
    ],
    lenses: [{ name: n('health', 'vital-to-observation'),
        summary: 'A vital as a measurement observation of the person: its type as the observed property, the day at midnight UTC',
        from: n('health', 'vital'), to: 'science.observation.observation',
        operations: { asMeasurement: { op: 'add', field: 'subtype', default: 'measurement' },
            feature: { op: 'add', field: 'featureOfInterest', default: 'The person' },
            property: { op: 'compute', field: 'property', expression: "$.vitalType === 'weight' ? 'bodyMass' "
                + ": $.vitalType === 'temperature' ? 'bodyTemperature' : $.vitalType" },
            dropType: { op: 'remove', field: 'vitalType' },
            time: { op: 'compute', field: 'phenomenonTime', expression: "$.at + 'T00:00:00Z'" },
            dropAt: { op: 'remove', field: 'at' },
            status: { op: 'add', field: 'status', default: 'final' },
            dropHeight: { op: 'remove', field: 'heightM' }, dropBmi: { op: 'remove', field: 'bmi' } } },
    { name: n('health', 'observation-to-vital'),
        summary: 'A measurement observation as a vital: its property as the vital type (other when it is not a vital), its day as the date',
        from: 'science.observation.observation', to: n('health', 'vital'),
        operations: {
            vitalType: { op: 'compute', field: 'vitalType', expression: "$.property === 'bodyMass' ? 'weight' "
                + ": $.property === 'bodyTemperature' ? 'temperature' "
                + ": $.property isin ['bloodPressure', 'heartRate', 'bloodGlucose'] ? $.property : 'other'" },
            at: { op: 'compute', field: 'at', expression: 'dateOf($.phenomenonTime)' },
            value: { op: 'compute', field: 'value', expression: 'coalesce($.value, $.resultCount, 0)' },
            unit: { op: 'compute', field: 'unit', expression: `$.unit isin [${Object.keys(VITAL_UNITS).map((x) => `'${x}'`).join(', ')}] ? $.unit : null` },
            ...Object.fromEntries(['subtype', 'featureOfInterest', 'property', 'phenomenonTime', 'resultTime', 'procedure',
                'observer', 'quality', 'status', 'collection', 'uncertainty', 'resultCode', 'resultCount', 'resultText']
                .map((field) => [`drop${field[0].toUpperCase()}${field.slice(1)}`, { op: 'remove', field }])) } }],
    data: [
        { binding: 'conditions', dataset: n('health', 'sample-conditions'), model: n('health', 'condition'), records: {
            h1: { code: 'asthma', name: 'Asthma', onset: '2004-05-01', status: 'active', member: 'Me' },
            h2: { code: 'hayFever', name: 'Hay fever', onset: '2010-04-01', status: 'active', member: 'Me' },
            h3: { code: 'migraine', name: 'Migraine', onset: '2018-02-01', abatement: '2022-01-01', status: 'resolved', member: 'Me' }
        } },
        { binding: 'medications', dataset: n('health', 'sample-medications'), model: n('health', 'medication'),
            records: {
            m1: { name: 'Inhaler', route: 'inhaled', schedule: '08:00, 20:00', nextDose: '2026-12-02T03:00:00Z',
                active: true },
            m2: { name: 'Antihistamine', dose: { value: 10, unit: 'milligram' }, route: 'oral', schedule: '08:00',
                nextDose: '2026-12-02T15:00:00Z', active: true },
            m3: { name: 'Vitamin D', dose: { value: 0.025, unit: 'milligram' }, route: 'oral', schedule: '08:00',
                nextDose: '2026-12-02T15:00:00Z', active: true }
        } },
        { binding: 'vitals', dataset: n('health', 'sample-vitals'), model: n('health', 'vital'), records: {
            v1: { vitalType: 'weight', at: '2026-09-01', value: 78.4, unit: 'kilogram', heightM: 1.78, bmi: 24.7 },
            v2: { vitalType: 'weight', at: '2026-10-01', value: 77.6, unit: 'kilogram', heightM: 1.78, bmi: 24.5 },
            v3: { vitalType: 'weight', at: '2026-11-01', value: 76.9, unit: 'kilogram', heightM: 1.78, bmi: 24.3 },
            v4: { vitalType: 'weight', at: '2026-11-29', value: 76.2, unit: 'kilogram', heightM: 1.78, bmi: 24.1 },
            v5: { vitalType: 'bloodPressure', at: '2026-11-29', value: 122, secondValue: 79, unit: 'millimetreOfMercury' },
            v6: { vitalType: 'heartRate', at: '2026-11-29', value: 62, unit: 'beatsPerMinute' }
        } },
        { binding: 'weightTrend', dataset: n('health', 'sample-weight-trend'), model: n('health', 'vital'), records: {
            w1: { vitalType: 'weight', at: '2026-09-01', value: 78.4, unit: 'kilogram', heightM: 1.78, bmi: 24.7 },
            w2: { vitalType: 'weight', at: '2026-10-01', value: 77.6, unit: 'kilogram', heightM: 1.78, bmi: 24.5 },
            w3: { vitalType: 'weight', at: '2026-11-01', value: 76.9, unit: 'kilogram', heightM: 1.78, bmi: 24.3 },
            w4: { vitalType: 'weight', at: '2026-11-29', value: 76.2, unit: 'kilogram', heightM: 1.78, bmi: 24.1 }
        } },
        { binding: 'careProviders', dataset: n('health', 'sample-care-providers'), model: n('health', 'care-provider'),
            records: { dr1: { player: 'ana', fromDate: '2019-01-01', specialty: 'Family doctor', phone: '+1 555 0100' },
                dr2: { player: 'chen', fromDate: '2021-06-01', specialty: 'Dentist', phone: '+1 555 0123' } } },
        { binding: 'labResults', dataset: n('health', 'sample-lab-results'), model: n('health', 'lab-result'),
            records: { l1: { test: 'Cholesterol', date: '2026-10-12', value: 4.6, unit: 'mmol/L', low: 0, high: 5 },
                l2: { test: 'Vitamin D', date: '2026-10-12', value: 48, unit: 'nmol/L', low: 50, high: 125 },
                l3: { test: 'Haemoglobin', date: '2026-10-12', value: 14.1, unit: 'g/dL', low: 13.5, high: 17.5 } } }
    ],
    logic: [{ name: n('health', 'logic'), needs: { conditions: { model: n('health', 'condition') },
        medications: { model: n('health', 'medication') }, vitals: { model: n('health', 'vital') } },
    units: rules({
        conditionFlow: statusFlow('conditions', conditionFlow),
        doseDue: { when: { path: '$.data.medications.{id}.nextDose' },
            do: [{ command: 'set', target: '$.data.medications.{id}.dueNow',
                value: '{{ $.data.medications.{id}.active && $trigger <= now() }}' }] },
        vitalUnitMatchesType: { when: { path: '$.data.vitals.{id}.unit',
            if: `$trigger && (${vitalUnitWrong})` },
            do: [{ command: 'reject', reason: 'vitals: the unit is not one the vital type takes' }] },
        vitalTypeMatchesUnit: { when: { path: '$.data.vitals.{id}.vitalType',
            if: `$trigger && $.data.vitals.{id}.unit && (${vitalUnitWrong})` },
            do: [{ command: 'reject', reason: 'vitals: the unit is not one the vital type takes' }] },
        bmi: { when: { path: '$.data.vitals.{id}.value', if: "$.data.vitals.{id}.vitalType === 'weight' && $.data.vitals.{id}.heightM > 0" },
            do: [{ command: 'set', target: '$.data.vitals.{id}.bmi',
                value: '{{ round($trigger / ($.data.vitals.{id}.heightM * $.data.vitals.{id}.heightM), 1) }}' }] }
    }) }],
    components: [
    { name: n('health', 'vitals-summary-card'),
        summary: 'The latest vitals on a card: weight with its BMI, blood pressure and heart rate', category: 'content',
        purposes: ['latest vitals card', 'my weight and blood pressure now', 'health numbers at a glance'],
        tree: { component: 'card', padding: 'sm', _title: 'Vitals', _subtitle: '29 November 2026', children: {
            figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 3, collapseBelow: 'sm', gap: 'sm' },
                children: {
                    weight: { component: 'stat', size: 'sm', _label: 'Weight', value: 76.2, _unit: 'kg', fractionDigits: 1 },
                    pressure: { component: 'stat', size: 'sm', _label: 'Blood pressure', value: '122/79', _unit: 'mmHg' },
                    heart: { component: 'stat', size: 'sm', _label: 'Heart rate', value: 62, _unit: 'bpm' } } } } },
        exposes: [{ path: '_subtitle', description: 'When they were measured' },
            { path: 'children.figures.children.weight.value', description: 'The weight' },
            { path: 'children.figures.children.pressure.value', description: 'The blood pressure, systolic over diastolic' },
            { path: 'children.figures.children.heart.value', description: 'The heart rate' }] }
    ],
    patterns: [
        { name: n('health', 'dashboard'), summary: 'Latest vitals, medications due and active conditions on one page',
            purposes: ['my health at a glance', 'health dashboard', 'latest weight and blood pressure'],
            tree: { component: 'panel', _title: 'Health', children: {
                stats: { component: 'panel', padding: 'none', layout: grid(3), children: {
                    weight: { component: 'stat', _label: 'Weight', '<-value': '$.data.vitals.v4.value', _unit: 'kg' },
                    pressure: { component: 'stat', _label: 'Blood pressure', '<-value': '$.data.vitals.v5.value', _unit: '/ 79 mmHg' },
                    pulse: { component: 'stat', _label: 'Resting heart rate', '<-value': '$.data.vitals.v6.value',
                        _unit: 'bpm' } } },
                lists: { component: 'panel', padding: 'none', layout: grid(2), children: {
                    meds: section('Medications', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.medications',
                        columns: { name: { _title: 'Medication', field: 'name', minWidth: '8.75rem' },
                            schedule: { _title: 'When', field: 'schedule' } } } }),
                    conditions: section('Conditions', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.conditions',
                        columns: { name: { _title: 'Condition', field: 'name', minWidth: '8.75rem' },
                            status: { _title: 'Status', field: 'status', options: options({ active: 'Active',
                                remission: 'In remission', resolved: 'Resolved' }) } } } }) } }
            } },
            params: { title: str('Health', ['_title'], 'The heading') }, slots: {} },
        { name: n('health', 'vitals-chart'), summary: 'Weight over time as a line, with the readings in a table',
            purposes: ['weight trend', 'chart of my vitals', 'is my weight going down'],
            tree: { component: 'panel', _title: 'Weight', layout: grid(3), children: {
                chart: chartSection('Trend', chart('line', '$.data.weightTrend', 'at', { value: 'kg' }), { placement: { span: 2 } }),
                readings: section('Readings', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.weightTrend',
                    columns: { at: { _title: 'On', field: 'at', minWidth: '6.5rem' },
                        value: { _title: 'kg', field: 'value', align: 'end' },
                        bmi: { _title: 'BMI', field: 'bmi', align: 'end' } } } })
            } },
            params: { title: str('Weight', ['_title'], 'The heading'),
                vitals: path('$.data.weightTrend', ['children.chart.children.chart.<-records',
                    'children.readings.children.table.<-items'], 'The weight readings charted') },
            slots: {} },
        { name: n('health', 'medication-schedule'), summary: 'Medications with their dose, route and next dose',
            purposes: ['when to take my medication', 'medication schedule', 'pills for today'],
            ...tableScreen({ phone: 2, id: 'medications', title: 'Medications', records: '$.data.medications',
                add: 'Add medication',
                cols: { name: 'Medication', schedule: 'When', route: coded('Route', 'route', { oral: 'By mouth',
                    inhaled: 'Inhaled', topical: 'On the skin', injection: 'Injection', drops: 'Drops' }) } }) },
        { name: n('health', 'lab-results'), summary: 'Lab results with their reference range',
            purposes: ['blood test results', 'lab history', 'results out of range'],
            ...tableScreen({ phone: 2, id: 'labs', title: 'Lab results', records: '$.data.labResults', add: 'Add result',
                cols: { test: 'Test', value: ['Value', 'value', { align: 'end' }], unit: 'Unit', date: 'On',
                    low: ['Low', 'low', { align: 'end' }], high: ['High', 'high', { align: 'end' }] } }) }
    ]
});

// ---- fitness
const fitness_ = bundle('fitness', {
    title: 'Fitness',
    sources: ['schema.org ExercisePlan (ideas)'],
    references: [{ name: n('fitness', 'workout-type'), summary: 'Kinds of workout',
        values: values({ run: 'Run', ride: 'Ride', swim: 'Swim', walk: 'Walk', strength: 'Strength', yoga: 'Yoga' }) }],
    models: [
        { name: n('fitness', 'workout'), summary: 'A workout: its kind, start, duration, distance and energy',
            purposes: ['log my runs', 'workouts this month', 'distance and time of training'],
            fields: { kind: F.code(n('fitness', 'workout-type'), 'Kind', { required: true }),
                start: F.date('Date', { required: true }), minutes: F.num('Minutes', { validators: { range: { min: 0 } } }),
                distance: F.qty(u('quantity', 'length-unit'), 'Distance'),
                distanceKm: F.num('Distance (km)'), energy: F.qty(u('quantity', 'energy-unit'), 'Energy'),
                avgHeartRate: F.int('Average heart rate'), note: F.str('Note') } },
        { name: n('fitness', 'exercise-set'), summary: 'One set of an exercise: reps and load',
            purposes: ['strength training log', 'sets and reps'],
            fields: { workout: F.ref(n('fitness', 'workout'), 'Workout', { required: true }),
                exercise: F.str('Exercise', { required: true }), reps: F.int('Reps'),
                load: F.qty(u('quantity', 'mass-unit'), 'Load') } },
        { name: n('fitness', 'training-plan'), summary: 'A planned session of a training plan on a date',
            purposes: ['training plan', 'plan for a race', 'sessions this week'],
            fields: { plan: F.str('Plan', { required: true }), date: F.date('Date', { required: true }),
                session: F.str('Session', { required: true }), done: F.bool('Done', { default: false }) } },
        { name: n('fitness', 'fitness-goal'), summary: 'A fitness target by a date: distance, weight or a time',
            purposes: ['run a 10k', 'fitness goals', 'progress toward a target'],
            fields: { name: F.str('Goal', { required: true }), target: F.num('Target'), current: F.num('Now'),
                by: F.date('By'), progress: F.num('Progress') } }
    ],
    lenses: [{ name: n('fitness', 'workout-to-vital'), summary: 'A workout’s average heart rate as a heart rate vital',
        from: n('fitness', 'workout'), to: n('health', 'vital'),
        operations: { type: { op: 'add', field: 'vitalType', default: 'heartRate' },
            at: { op: 'rename', field: 'start', to: 'at' }, value: { op: 'rename', field: 'avgHeartRate', to: 'value' },
            unit: { op: 'add', field: 'unit', default: 'beatsPerMinute' }, dropKind: { op: 'remove', field: 'kind' },
            dropMinutes: { op: 'remove', field: 'minutes' }, dropDistance: { op: 'remove', field: 'distance' },
            dropKm: { op: 'remove', field: 'distanceKm' }, dropEnergy: { op: 'remove', field: 'energy' },
            dropNote: { op: 'remove', field: 'note' } } }],
    data: [
        { binding: 'workouts', dataset: n('fitness', 'sample-workouts'), model: n('fitness', 'workout'), records: {
            w1: { kind: 'run', start: '2026-11-03', minutes: 32, distance: { value: 5.2, unit: 'kilometre' },
                distanceKm: 5.2, avgHeartRate: 152 },
            w2: { kind: 'strength', start: '2026-11-05', minutes: 45, avgHeartRate: 118 },
            w3: { kind: 'run', start: '2026-11-10', minutes: 41, distance: { value: 6.8, unit: 'kilometre' },
                distanceKm: 6.8, avgHeartRate: 149 },
            w4: { kind: 'ride', start: '2026-11-16', minutes: 95, distance: { value: 31, unit: 'kilometre' },
                distanceKm: 31, avgHeartRate: 136 },
            w5: { kind: 'run', start: '2026-11-24', minutes: 52, distance: { value: 8.5, unit: 'kilometre' },
                distanceKm: 8.5, avgHeartRate: 150 }
        } },
        { binding: 'exerciseSets', dataset: n('fitness', 'sample-exercise-sets'), model: n('fitness', 'exercise-set'),
            records: { s1: { workout: 'w2', exercise: 'Squat', reps: 8, load: { value: 60, unit: 'kilogram' } },
                s2: { workout: 'w2', exercise: 'Bench press', reps: 8, load: { value: 45, unit: 'kilogram' } },
                s3: { workout: 'w2', exercise: 'Row', reps: 10, load: { value: 40, unit: 'kilogram' } } } },
        { binding: 'trainingPlan', dataset: n('fitness', 'sample-training-plan'), model: n('fitness', 'training-plan'),
            records: { p1: { plan: '10k', date: '2026-12-01', session: 'Easy 5 km' },
                p2: { plan: '10k', date: '2026-12-03', session: 'Intervals 6 × 400 m' },
                p3: { plan: '10k', date: '2026-12-06', session: 'Long run 9 km' },
                p4: { plan: '10k', date: '2026-12-08', session: 'Easy 5 km' } } },
        { binding: 'fitnessGoals', dataset: n('fitness', 'sample-goals'), model: n('fitness', 'fitness-goal'),
            records: { g1: { name: 'Run 10 km', target: 10, current: 8.5, by: '2027-01-15', progress: 85 },
                g2: { name: '100 km in December', target: 100, current: 0, by: '2026-12-31', progress: 0 } } }
    ],
    logic: [{ name: n('fitness', 'logic'), needs: { fitnessGoals: { model: n('fitness', 'fitness-goal') } },
        units: rules({ goalProgress: { when: { path: '$.data.fitnessGoals.{id}.current' },
            do: [{ command: 'set', target: '$.data.fitnessGoals.{id}.progress',
                value: '{{ round($trigger / $.data.fitnessGoals.{id}.target * 100) }}' }] } }) }],
    patterns: [
        { name: n('fitness', 'workout-log'), summary: 'Workouts with their kind, date, time and distance',
            purposes: ['workout log', 'my runs and rides', 'training history'],
            ...tableScreen({ phone: 2, id: 'workouts', title: 'Workouts', records: '$.data.workouts', add: 'Log workout',
                cols: { start: 'Date', kind: coded('Kind', 'kind', { run: 'Run', ride: 'Ride', swim: 'Swim', walk: 'Walk',
                    strength: 'Strength', yoga: 'Yoga' }), minutes: ['Minutes', 'minutes', { align: 'end' }],
                    distanceKm: ['km', 'distanceKm', { align: 'end' }],
                    avgHeartRate: ['Heart rate', 'avgHeartRate', { align: 'end' }] } }) },
        { name: n('fitness', 'progress'), summary: 'Distance and minutes per workout as a chart, beside the goals',
            purposes: ['training progress chart', 'am I getting fitter', 'progress toward my goals'],
            tree: { component: 'panel', _title: 'Progress', layout: grid(3), children: {
                chart: chartSection('Workouts', chart('bar', '$.data.workouts', 'start',
                    { distanceKm: 'km', minutes: 'Minutes' }), { placement: { span: 2 } }),
                goals: section('Goals', { cards: cardGrid('$.data.fitnessGoals', { component: 'card', '<-_title': '$row.name',
                    '<-_subtitle': '$row.by', children: {
                        progress: { component: 'progress', _label: 'Progress', '<-value': '$row.progress', max: 100 },
                        terms: terms('$row', { current: 'Now', target: 'Target' }) } }) })
            } },
            params: { title: str('Progress', ['_title'], 'The heading'),
                workouts: path('$.data.workouts', ['children.chart.children.chart.<-records'], 'The workouts') },
            slots: {} },
        { name: n('fitness', 'plan-calendar'), summary: 'A training plan’s sessions on a month calendar',
            purposes: ['training plan calendar', 'sessions this month', 'when is my long run'],
            tree: { component: 'panel', _title: 'Training plan', children: { calendar: { component: 'calendar',
                view: 'month', date: '2026-12-01', startField: 'date', titleField: 'session',
                '<-records': '$.data.trainingPlan' } } },
            params: { title: str('Training plan', ['_title'], 'The heading'),
                sessions: path('$.data.trainingPlan', ['children.calendar.<-records'], 'The planned sessions') },
            slots: {} }
    ]
});

// ---- recipes
const recipes_ = bundle('recipes', {
    title: 'Recipes and meals',
    sources: ['schema.org Recipe (ideas)'],
    references: [{ name: n('recipes', 'meal'), summary: 'The meals of a day',
        values: values({ breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' }) }],
    models: [
        { name: n('recipes', 'recipe'),
            summary: 'A recipe: servings, ingredients with amounts, steps in order, time and tags',
            purposes: ['my recipes', 'what to cook tonight', 'scale a recipe', 'cook step by step'],
            fields: { title: F.str('Title', { required: true }),
                servings: F.int('Servings', { default: 2, validators: { range: { min: 1 } } }),
                ingredients: F.obj('Ingredients', { description: 'An ordered map of { food, amount, unit }, keyed by name' }),
                steps: F.obj('Steps', { description: 'An ordered map of { text, minutes }, keyed by name' }),
                minutes: F.int('Minutes'), tags: F.arr('Tags'), photo: streamField('Photo'),
                kcalPerServing: F.num('kcal a serving') } },
        { name: n('recipes', 'food'), summary: 'A food with its nutrients per 100 g',
            purposes: ['nutrition of a food', 'calories per 100 g'],
            fields: { name: F.str('Name', { required: true }), kcal: F.num('kcal per 100 g'),
                protein: F.num('Protein g'), carbs: F.num('Carbs g'), fat: F.num('Fat g') } },
        { name: n('recipes', 'meal-plan'), summary: 'A recipe planned for a meal on a day',
            purposes: ['meal plan for the week', 'what we eat on Tuesday'],
            fields: { date: F.date('Date', { required: true }),
                slot: F.code(n('recipes', 'meal'), 'Meal', { required: true }),
                recipe: F.ref(n('recipes', 'recipe'), 'Recipe', { required: true }), title: F.str('Title') } },
        { name: n('recipes', 'shopping-item'), summary: 'An item on a shopping list, ticked when bought',
            purposes: ['shopping list', 'groceries to buy'],
            fields: { name: F.str('Item', { required: true }), amount: F.str('Amount'),
                checked: F.bool('Bought', { default: false }), boughtOn: F.date('Bought on') } }
    ],
    data: [
        { binding: 'recipes', dataset: n('recipes', 'sample-recipes'), model: n('recipes', 'recipe'), records: {
            soup: { title: 'Tomato soup', servings: 4, minutes: 35, tags: ['vegetarian'], kcalPerServing: 180,
                ingredients: { tomatoes: { food: 'Tomatoes', amount: 800, unit: 'g' },
                    onion: { food: 'Onion', amount: 1, unit: 'piece' }, stock: { food: 'Vegetable stock', amount: 500,
                        unit: 'ml' }, oil: { food: 'Olive oil', amount: 2, unit: 'tbsp' } },
                steps: { soften: { title: 'Soften', text: 'Soften the onion in the oil.', minutes: 8 },
                    simmer: { title: 'Simmer', text: 'Add the tomatoes and stock and simmer.', minutes: 20 },
                    blend: { title: 'Blend', text: 'Blend until smooth and season.', minutes: 5 } } },
            pancakes: { title: 'Pancakes', servings: 2, minutes: 20, tags: ['breakfast'], kcalPerServing: 340,
                ingredients: { flour: { food: 'Flour', amount: 125, unit: 'g' }, egg: { food: 'Egg', amount: 1,
                    unit: 'piece' }, milk: { food: 'Milk', amount: 250, unit: 'ml' } },
                steps: { whisk: { title: 'Whisk', text: 'Whisk everything to a smooth batter.', minutes: 5 },
                    fry: { title: 'Fry', text: 'Fry thin pancakes in a hot pan.', minutes: 15 } } },
            curry: { title: 'Chickpea curry', servings: 4, minutes: 40, tags: ['vegan'], kcalPerServing: 410,
                ingredients: { chickpeas: { food: 'Chickpeas', amount: 480, unit: 'g' },
                    coconut: { food: 'Coconut milk', amount: 400, unit: 'ml' },
                    spinach: { food: 'Spinach', amount: 100, unit: 'g' } },
                steps: { fry: { title: 'Fry', text: 'Fry the spices.', minutes: 5 }, simmer: { title: 'Simmer', text: 'Simmer with the chickpeas and coconut milk.', minutes: 25 },
                    wilt: { title: 'Wilt', text: 'Stir in the spinach.', minutes: 3 } } }
        } },
        { binding: 'foods', dataset: n('recipes', 'sample-foods'), model: n('recipes', 'food'), records: {
            tomato: { name: 'Tomato', kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
            chickpea: { name: 'Chickpeas, cooked', kcal: 164, protein: 8.9, carbs: 27.4, fat: 2.6 },
            milk: { name: 'Milk', kcal: 64, protein: 3.4, carbs: 4.8, fat: 3.6 } } },
        { binding: 'mealPlan', dataset: n('recipes', 'sample-meal-plan'), model: n('recipes', 'meal-plan'), records: {
            mp1: { date: '2026-12-04', slot: 'dinner', recipe: 'soup', title: 'Tomato soup' },
            mp2: { date: '2026-12-01', slot: 'dinner', recipe: 'curry', title: 'Chickpea curry' },
            mp3: { date: '2026-12-02', slot: 'breakfast', recipe: 'pancakes', title: 'Pancakes' },
            mp4: { date: '2026-12-03', slot: 'dinner', recipe: 'soup', title: 'Tomato soup' } } },
        { binding: 'shoppingItems', dataset: n('recipes', 'sample-shopping-list'), model: n('recipes', 'shopping-item'),
            records: { tomatoes: { name: 'Tomatoes', amount: '1.6 kg', checked: true },
                chickpeas: { name: 'Chickpeas', amount: '2 cans' }, coconut: { name: 'Coconut milk', amount: '1 can' },
                spinach: { name: 'Spinach', amount: '100 g' }, milk: { name: 'Milk', amount: '1 l', checked: true } } }
    ],
    logic: [{ name: n('recipes', 'logic'), needs: { shoppingItems: { model: n('recipes', 'shopping-item') } },
        units: rules({ boughtOn: { when: { path: '$.data.shoppingItems.{id}.checked', is: true },
            do: [{ command: 'set', target: '$.data.shoppingItems.{id}.boughtOn', value: '{{ today() }}' }] } }) }],
    patterns: [
        { name: n('recipes', 'recipe-card'), summary: 'A recipe: its ingredients beside its steps',
            purposes: ['read a recipe', 'ingredients and method', 'recipe page'],
            tree: { component: 'panel', '<-_title': '$.data.recipes.soup.title', children: {
                meta: { component: 'toolbar', overflow: 'wrap', children: {
                    time: { component: 'badge', variant: 'soft', _text: '35 minutes' },
                    serves: { component: 'badge', variant: 'outline', _text: 'Serves 4' } } },
                body: { component: 'panel', padding: 'none', layout: grid(2), children: {
                    ingredients: section('Ingredients', { table: { component: 'table', stackBelow: 'sm',
                        '<-items': '$.data.recipes.soup.ingredients',
                        columns: { food: { _title: 'Food', field: 'food', minWidth: '7.5rem' },
                            amount: { _title: 'Amount', field: 'amount', align: 'end' },
                            unit: { _title: 'Unit', field: 'unit' } } } }),
                    steps: section('Method', { steps: { component: 'timeline', density: 'compact',
                        '<-entries': '$.data.recipes.soup.steps' } }) } }
            } },
            params: { recipe: path('$.data.recipes.soup.ingredients',
                ['children.body.children.ingredients.children.table.<-items'], 'The ingredients of the recipe') },
            slots: {} },
        { name: n('recipes', 'cook-mode'), summary: 'Cook one step at a time, large and clear',
            purposes: ['cook mode', 'step by step cooking', 'follow a recipe in the kitchen'],
            tree: { component: 'panel', _title: 'Tomato soup', children: {
                steps: { component: 'stepper', active: 'simmer', completed: ['soften'],
                    steps: { soften: { _label: 'Soften' }, simmer: { _label: 'Simmer' }, blend: { _label: 'Blend' } } },
                step: { component: 'card', _title: 'Step 2 of 3', _subtitle: '20 minutes', children: {
                    text: { component: 'text', textRole: 'title', '<-_text': '$.data.recipes.soup.steps.simmer.text' } } },
                nav: { component: 'toolbar', align: 'end', children: {
                    back: { component: 'button', variant: 'ghost', _title: 'Back' },
                    next: { component: 'button', _title: 'Next step' } } }
            } },
            params: { title: str('Tomato soup', ['_title'], 'The heading') }, slots: {} },
        { name: n('recipes', 'meal-plan-week'), summary: 'The week’s meals on a calendar',
            purposes: ['meal plan for the week', 'what we eat this week', 'plan dinners'],
            tree: { component: 'panel', _title: 'Meal plan', children: { calendar: { component: 'calendar',
                view: 'agenda', date: '2026-12-01', startField: 'date', titleField: 'title',
                '<-records': '$.data.mealPlan' } } },
            params: { title: str('Meal plan', ['_title'], 'The heading'),
                plan: path('$.data.mealPlan', ['children.calendar.<-records'], 'The planned meals') },
            slots: {} },
        { name: n('recipes', 'shopping-list'), summary: 'A shopping list to tick off in the shop',
            purposes: ['shopping list', 'groceries to buy', 'tick off items'],
            tree: { component: 'panel', _title: 'Shopping list', children: {
                tools: { component: 'toolbar', align: 'end', children: {
                    add: { component: 'button', icon: 'plus', _title: 'Add item' } } },
                list: checklist('$.data.shoppingItems', 'name', 'Item') } },
            params: { title: str('Shopping list', ['_title'], 'The heading'),
                items: path('$.data.shoppingItems', ['children.list.<-items'], 'The items') },
            slots: {} }
    ]
});

// ---- home
const home_ = bundle('home', {
    title: 'Home',
    sources: ['schema.org Accommodation (ideas)'],
    references: [{ name: n('home', 'meter-kind'), summary: 'Utility meters of a home',
        values: values({ electricity: 'Electricity', gas: 'Gas', water: 'Water' }) }],
    models: [
        { name: n('home', 'room'), summary: 'A room of a home: a common place with its floor area',
            purposes: ['rooms of my home', 'what is in each room'], extends: PLACE,
            fields: { area: F.num('Floor area (m²)') } },
        { name: n('home', 'home-asset'),
            summary: 'A thing in a home: an appliance, vehicle or furniture with its warranty, manual and photo',
            purposes: ['home inventory for insurance', 'warranty of my fridge', 'what I own in each room'],
            extends: c('asset', 'asset'),
            fields: { room: F.ref(n('home', 'room'), 'Room'), warranty: F.ref(c('agreement', 'agreement'), 'Warranty'),
                warrantyUntil: F.date('Warranty until'), manual: F.ref(c('document', 'document'), 'Manual'),
                photo: streamField('Photo'), warrantyExpiring: F.bool('Warranty ending soon', { default: false }) },
            subtypes: { appliance: { summary: 'A machine in the home' }, vehicle: { summary: 'A car, bike or boat' },
                furniture: { summary: 'Furniture' }, electronics: { summary: 'A phone, laptop or television' } } },
        { name: n('home', 'maintenance-task'), summary: 'A repeating job on the home or a thing in it',
            purposes: ['home maintenance schedule', 'when to service the boiler', 'chores that come back'],
            fields: { title: F.str('Job', { required: true }), asset: F.ref(n('home', 'home-asset'), 'Thing'),
                recurrence: F.code(u('time-period', 'frequency'), 'Repeats'), lastDone: F.date('Last done'),
                nextDue: F.date('Next due'), due: F.bool('Due', { default: false }) } },
        { name: n('home', 'meter-reading'), summary: 'A utility meter reading on a date',
            purposes: ['electricity use per month', 'meter readings', 'gas and water use'],
            fields: { meter: F.code(n('home', 'meter-kind'), 'Meter', { required: true }),
                date: F.date('On', { required: true }), reading: F.num('Reading', { required: true }),
                usage: F.num('Use since the last reading') } },
        { name: n('home', 'insurance-policy'), summary: 'A home or contents insurance policy: a common agreement',
            purposes: ['home insurance', 'what my contents policy covers'], extends: c('agreement', 'agreement'),
            fields: { insurer: F.str('Insurer'), cover: F.num('Cover') } }
    ],
    data: [
        { binding: 'rooms', dataset: n('home', 'sample-rooms'), model: n('home', 'room'), records: {
            home: { name: 'Our flat', placeType: 'building' },
            kitchen: { name: 'Kitchen', placeType: 'room', parent: 'home', area: 12 },
            living: { name: 'Living room', placeType: 'room', parent: 'home', area: 24 },
            bedroom: { name: 'Bedroom', placeType: 'room', parent: 'home', area: 15 },
            hall: { name: 'Hall', placeType: 'room', parent: 'home', area: 6 } } },
        { binding: 'homeAssets', dataset: n('home', 'sample-home-assets'), model: n('home', 'home-asset'), records: {
            fridge: { subtype: 'appliance', name: 'Fridge', tag: 'H-001', room: 'kitchen', acquiredOn: '2023-04-02',
                amount: 899, currency: 'usd', warrantyUntil: '2027-04-02' },
            washer: { subtype: 'appliance', name: 'Washing machine', tag: 'H-002', room: 'hall', acquiredOn: '2021-08-15',
                amount: 649, currency: 'usd', warrantyUntil: '2026-12-15', warrantyExpiring: true },
            sofa: { subtype: 'furniture', name: 'Sofa', tag: 'H-003', room: 'living', acquiredOn: '2020-02-10',
                amount: 1200, currency: 'usd' },
            tv: { subtype: 'electronics', name: 'Television', tag: 'H-004', room: 'living', acquiredOn: '2024-11-29',
                amount: 750, currency: 'usd', warrantyUntil: '2026-11-29' },
            bike: { subtype: 'vehicle', name: 'City bike', tag: 'H-005', room: 'hall', acquiredOn: '2022-05-01',
                amount: 540, currency: 'usd' } } },
        { binding: 'maintenanceTasks', dataset: n('home', 'sample-maintenance'), model: n('home', 'maintenance-task'),
            records: { mt1: { title: 'Descale the kettle', recurrence: 'monthly', lastDone: '2026-11-02',
                nextDue: '2026-12-02' },
            mt2: { title: 'Clean the washer filter', asset: 'washer', recurrence: 'monthly', lastDone: '2026-10-20',
                nextDue: '2026-11-20', due: true },
            mt3: { title: 'Boiler service', recurrence: 'yearly', lastDone: '2026-01-15', nextDue: '2027-01-15' },
            mt4: { title: 'Check smoke alarms', recurrence: 'monthly', lastDone: '2026-11-05', nextDue: '2026-12-05' } } },
        { binding: 'meterReadings', dataset: n('home', 'sample-meter-readings'), model: n('home', 'meter-reading'),
            records: { e07: { meter: 'electricity', date: '2026-07-01', reading: 10230, usage: 210 },
                e08: { meter: 'electricity', date: '2026-08-01', reading: 10455, usage: 225 },
                e09: { meter: 'electricity', date: '2026-09-01', reading: 10651, usage: 196 },
                e10: { meter: 'electricity', date: '2026-10-01', reading: 10879, usage: 228 },
                e11: { meter: 'electricity', date: '2026-11-01', reading: 11150, usage: 271 } } }
    ],
    logic: [{ name: n('home', 'logic'), needs: { homeAssets: { model: n('home', 'home-asset') },
        maintenanceTasks: { model: n('home', 'maintenance-task') } },
    params: { warrantyNoticeDays: { type: 'number', default: 31 } },
    units: rules({
        maintenanceDue: { when: { path: '$.data.maintenanceTasks.{id}.nextDue' },
            do: [{ command: 'set', target: '$.data.maintenanceTasks.{id}.due', value: '{{ $trigger <= today() }}' }] },
        warrantyExpiring: { when: { path: '$.data.homeAssets.{id}.warrantyUntil' },
            do: [{ command: 'set', target: '$.data.homeAssets.{id}.warrantyExpiring',
                value: `{{ $trigger >= today() && ${daysUntil('$trigger')} <= $params.warrantyNoticeDays }}` }] }
    }) }],
    patterns: [
        { name: n('home', 'room-tree'), summary: 'The rooms of a home as a tree beside what is in the room picked',
            purposes: ['rooms of my home', 'what is in the kitchen', 'browse the home by room'],
            tree: { component: 'panel', _title: 'Rooms', layout: grid(3), children: {
                tree: section('Home', { tree: { component: 'tree', '<-records': '$.data.rooms', parentField: 'parent',
                    labelField: 'name', selectable: 'single', expanded: ['home'],
                    row: { component: 'text', truncate: 1, '<-_text': '$row.name' } } }),
                things: section('Living room', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.homeAssets',
                    where: { room: 'living' },
                    columns: { name: { _title: 'Thing', field: 'name', minWidth: '8.75rem' },
                        tag: { _title: 'Tag', field: 'tag' } } } }, { placement: { span: 2 } })
            } },
            params: { title: str('Rooms', ['_title'], 'The heading'),
                rooms: path('$.data.rooms', ['children.tree.children.tree.<-records'], 'The rooms') },
            slots: {} },
        { name: n('home', 'inventory'), summary: 'Everything in a home as cards with value and warranty, for insurance',
            purposes: ['home inventory with photos', 'list of valuables for insurance', 'warranties of my things'],
            tree: { component: 'panel', _title: 'Inventory', children: { cards: cardGrid('$.data.homeAssets',
                { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.tag', children: {
                    terms: terms('$row', { subtype: codedTerm('Kind', { appliance: 'Appliance', vehicle: 'Vehicle',
                        furniture: 'Furniture', electronics: 'Electronics' }),
                    room: codedTerm('Room', { kitchen: 'Kitchen', living: 'Living room', bedroom: 'Bedroom', hall: 'Hall' }),
                    amount: ['Value', { format: 'number' }],
                        warrantyUntil: 'Warranty until' }) } }) } },
            params: { title: str('Inventory', ['_title'], 'The heading'),
                things: path('$.data.homeAssets', ['children.cards.<-records'], 'The things') },
            slots: {} },
        { name: n('home', 'maintenance-calendar'), summary: 'Home maintenance jobs on a month calendar by due date',
            purposes: ['home maintenance calendar', 'chores due this month', 'when to service things'],
            tree: { component: 'panel', _title: 'Maintenance', children: { calendar: { component: 'calendar',
                view: 'month', date: '2026-12-01', startField: 'nextDue', titleField: 'title',
                '<-records': '$.data.maintenanceTasks' } } },
            params: { title: str('Maintenance', ['_title'], 'The heading'),
                jobs: path('$.data.maintenanceTasks', ['children.calendar.<-records'], 'The jobs') },
            slots: {} },
        { name: n('home', 'meter-chart'), summary: 'Electricity used per month as bars, with the readings',
            purposes: ['energy use per month', 'meter readings chart', 'is our power use going up'],
            tree: { component: 'panel', _title: 'Electricity', layout: grid(3), children: {
                chart: chartSection('kWh a month', chart('bar', '$.data.meterReadings', 'date', { usage: 'kWh' }), { placement: { span: 2 } }),
                readings: section('Readings', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.meterReadings',
                    columns: { date: { _title: 'On', field: 'date', minWidth: '6.5rem' },
                        reading: { _title: 'Reading', field: 'reading', align: 'end' } } } })
            } },
            params: { title: str('Electricity', ['_title'], 'The heading'),
                readings: path('$.data.meterReadings', ['children.chart.children.chart.<-records'], 'The readings') },
            slots: {} }
    ]
});

// ---- learning
const courseFlow = transitions(['enrolled', 'inProgress', 'completed'], { enrolled: ['dropped'], inProgress: ['dropped'] });
const learning_ = bundle('learning', {
    title: 'Learning',
    sources: ['schema.org Course (ideas)', 'Spaced repetition (method, ideas)'],
    references: [{ name: n('learning', 'course-status'), summary: 'Where a course is',
        values: values({ enrolled: 'Enrolled', inProgress: 'In progress', completed: 'Completed', dropped: 'Dropped' }) }],
    models: [
        { name: n('learning', 'course'), summary: 'A course a person takes: provider, link, status and progress',
            purposes: ['my courses', 'online classes I am taking', 'course progress'],
            fields: { title: F.str('Title', { required: true }), provider: F.str('Provider'), url: F.url('Link'),
                status: F.code(n('learning', 'course-status'), 'Status', { default: 'enrolled' }),
                lessonsDone: F.int('Lessons done', { default: 0 }), lessons: F.int('Lessons'),
                progress: F.num('Progress') } },
        { name: n('learning', 'lesson'), summary: 'A lesson of a course, in order',
            purposes: ['lessons of a course', 'what to study next'],
            fields: { course: F.ref(n('learning', 'course'), 'Course', { required: true }),
                title: F.str('Title', { required: true }), done: F.bool('Done', { default: false }) } },
        { name: n('learning', 'study-session'), summary: 'Time spent studying a course on a day',
            purposes: ['study time per week', 'log study sessions'],
            fields: { course: F.ref(n('learning', 'course'), 'Course'), date: F.date('Date', { required: true }),
                minutes: F.int('Minutes', { required: true }) } },
        { name: n('learning', 'deck'), summary: 'A deck of flash cards', purposes: ['flash card decks'],
            fields: { name: F.str('Name', { required: true }) } },
        { name: n('learning', 'card'), summary: 'A flash card with its front, back and the next review date',
            purposes: ['flash cards to review', 'spaced repetition', 'learn vocabulary'],
            fields: { deck: F.ref(n('learning', 'deck'), 'Deck', { required: true }),
                front: F.str('Front', { required: true }), back: F.str('Back', { required: true }),
                interval: F.int('Interval in days', { default: 1 }), ease: F.num('Ease', { default: 2.5 }),
                due: F.date('Due'), grade: F.int('Last grade', { validators: { range: { min: 0, max: 5 } } }) } },
        { name: n('learning', 'certificate'), summary: 'A certificate earned for a course, with its document',
            purposes: ['my certificates', 'proof of a course'],
            fields: { course: F.ref(n('learning', 'course'), 'Course'), title: F.str('Title', { required: true }),
                issuedOn: F.date('Issued on'), document: F.ref(c('document', 'document'), 'Document') } }
    ],
    data: [
        { binding: 'courses', dataset: n('learning', 'sample-courses'), model: n('learning', 'course'), records: {
            spanish: { title: 'Spanish A2', provider: 'City college', status: 'inProgress', lessonsDone: 9, lessons: 20,
                progress: 45 },
            stats: { title: 'Statistics basics', provider: 'Open course', url: 'https://example.com/stats',
                status: 'inProgress', lessonsDone: 3, lessons: 12, progress: 25 },
            guitar: { title: 'Guitar for beginners', provider: 'Video series', status: 'completed', lessonsDone: 15,
                lessons: 15, progress: 100 } } },
        { binding: 'studySessions', dataset: n('learning', 'sample-study-sessions'), model: n('learning', 'study-session'),
            records: { ss1: { course: 'spanish', date: '2026-11-23', minutes: 30 },
                ss2: { course: 'stats', date: '2026-11-24', minutes: 45 },
                ss3: { course: 'spanish', date: '2026-11-26', minutes: 25 },
                ss4: { course: 'spanish', date: '2026-11-28', minutes: 40 },
                ss5: { course: 'stats', date: '2026-11-29', minutes: 50 } } },
        { binding: 'decks', dataset: n('learning', 'sample-decks'), model: n('learning', 'deck'), records: {
            spanish: { name: 'Spanish words' } } },
        { binding: 'flashCards', dataset: n('learning', 'sample-cards'), model: n('learning', 'card'), records: {
            fc1: { deck: 'spanish', front: 'la ventana', back: 'the window', interval: 3, due: '2026-12-01' },
            fc2: { deck: 'spanish', front: 'el puente', back: 'the bridge', interval: 1, due: '2026-12-01' },
            fc3: { deck: 'spanish', front: 'despacio', back: 'slowly', interval: 7, due: '2026-12-05' },
            fc4: { deck: 'spanish', front: 'la llave', back: 'the key', interval: 2, due: '2026-12-02' } } }
    ],
    logic: [{ name: n('learning', 'logic'), needs: { courses: { model: n('learning', 'course') },
        flashCards: { model: n('learning', 'card') } }, units: rules({
        courseFlow: statusFlow('courses', courseFlow),
        progress: { when: { path: '$.data.courses.{id}.lessonsDone' },
            do: [{ command: 'set', target: '$.data.courses.{id}.progress',
                value: '{{ round($trigger / $.data.courses.{id}.lessons * 100) }}' }] },
        nextReview: { when: { path: '$.data.flashCards.{id}.grade' },
            do: [{ command: 'set', target: '$.data.flashCards.{id}.interval',
                value: '{{ $trigger < 3 ? 1 : round($.data.flashCards.{id}.interval * $.data.flashCards.{id}.ease) }}' }] }
    }) }],
    patterns: [
        { name: n('learning', 'courses'), summary: 'Courses as cards with their provider and progress',
            purposes: ['my courses', 'course progress', 'what I am learning'],
            tree: { component: 'panel', _title: 'Courses', children: { cards: cardGrid('$.data.courses',
                { component: 'card', '<-_title': '$row.title', '<-_subtitle': '$row.provider', children: {
                    progress: { component: 'progress', _label: 'Progress', '<-value': '$row.progress', max: 100,
                        showValue: true },
                    terms: terms('$row', { lessonsDone: 'Lessons done', lessons: 'Lessons' }) } }) } },
            params: { title: str('Courses', ['_title'], 'The heading'),
                courses: path('$.data.courses', ['children.cards.<-records'], 'The courses') },
            slots: {} },
        { name: n('learning', 'review-queue'), summary: 'Review a flash card: its front, the answer and a grade',
            purposes: ['review flash cards', 'spaced repetition queue', 'practise vocabulary'],
            tree: { component: 'panel', _title: 'Review', layout: grid(3), children: {
                card: { component: 'card', placement: { span: 2 }, '<-_title': '$.data.flashCards.fc1.front',
                    _subtitle: 'Spanish · 4 due today', children: {
                        answer: { component: 'text', muted: true, '<-_text': '$.data.flashCards.fc1.back' },
                        grade: { component: 'toolbar', align: 'end', overflow: 'wrap', children: {
                            again: { component: 'button', variant: 'soft', tone: 'danger', _title: 'Again' },
                            hard: { component: 'button', variant: 'soft', _title: 'Hard' },
                            good: { component: 'button', variant: 'soft', tone: 'success', _title: 'Good' } } } } },
                due: section('Due', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.flashCards',
                    columns: { front: { _title: 'Card', field: 'front', minWidth: '7.5rem' },
                        due: { _title: 'Due', field: 'due' } } } })
            } },
            params: { title: str('Review', ['_title'], 'The heading') }, slots: {} },
        { name: n('learning', 'progress-chart'), summary: 'Minutes studied per session as a chart',
            purposes: ['study time chart', 'how much I studied this week', 'learning progress'],
            tree: { component: 'panel', _title: 'Study time', layout: grid(3), children: {
                chart: chartSection('Minutes', chart('bar', '$.data.studySessions', 'date', { minutes: 'Minutes' }), { placement: { span: 2 } }),
                total: section('This week', {
                    minutes: { component: 'stat', _label: 'Minutes', value: 190 },
                    sessions: { component: 'stat', _label: 'Sessions', value: 5 } })
            } },
            params: { title: str('Study time', ['_title'], 'The heading'),
                sessions: path('$.data.studySessions', ['children.chart.children.chart.<-records'], 'The sessions') },
            slots: {} }
    ]
});

// ---- collections
const collections_ = bundle('collections', {
    title: 'Collections',
    sources: ['schema.org Book, MusicRecording and VisualArtwork (ideas)', 'Dublin Core (ideas)'],
    references: [
        { name: n('collections', 'collection-kind'), summary: 'Kinds of collection',
            values: values({ books: 'Books', records: 'Records', art: 'Art', wine: 'Wine', games: 'Games',
                coins: 'Coins' }) },
        { name: n('collections', 'condition'), summary: 'The condition of a collected item',
            values: values({ mint: 'Mint', fine: 'Fine', good: 'Good', fair: 'Fair', poor: 'Poor' }) }
    ],
    models: [
        { name: n('collections', 'collection'), summary: 'A named collection of one kind', purposes: ['my collections'],
            fields: { name: F.str('Name', { required: true }),
                kind: F.code(n('collections', 'collection-kind'), 'Kind', { required: true }),
                value: F.num('Estimated value') } },
        { name: n('collections', 'item'),
            summary: 'An item in a collection: when it was got, what it cost, its condition, place and estimate',
            purposes: ['catalog my books and records', 'value of my collection', 'where an item is kept'],
            fields: { collection: F.ref(n('collections', 'collection'), 'Collection', { required: true }),
                title: F.str('Title', { required: true }), creator: F.str('By'), acquiredOn: F.date('Got on'),
                cost: F.num('Cost'), estimate: F.num('Estimate'), currency: F.code(CURRENCY, 'Currency', { default: 'usd' }),
                condition: F.code(n('collections', 'condition'), 'Condition'), place: F.ref(PLACE, 'Kept at'),
                photo: streamField('Photo'), onLoan: F.bool('On loan', { default: false }) },
            subtypes: { book: { summary: 'A book', fields: { isbn: F.str('ISBN') } },
                recording: { summary: 'A record or CD', fields: { format: F.str('Format') } },
                artwork: { summary: 'A work of art', fields: { medium: F.str('Medium') } },
                bottle: { summary: 'A bottle of wine or spirits', fields: { vintage: F.int('Vintage') } },
                game: { summary: 'A board or video game' }, coin: { summary: 'A coin or note' } } },
        { name: n('collections', 'loan'), summary: 'An item lent to a contact until a date',
            purposes: ['who borrowed my book', 'loans overdue'], relates: { from: n('collections', 'item'),
                to: n('contacts', 'contact') },
            fields: { due: F.date('Due back'), returned: F.bool('Returned', { default: false }),
                title: F.str('Item'), borrower: F.str('Borrower'), overdue: F.bool('Overdue', { default: false }) } },
        { name: n('collections', 'wish'), summary: 'An item wanted but not yet owned',
            purposes: ['wishlist', 'gift ideas for me'],
            fields: { title: F.str('Title', { required: true }), creator: F.str('By'), price: F.num('Price'),
                priority: F.int('Priority', { validators: { range: { min: 1, max: 5 } } }) } }
    ],
    data: [
        { binding: 'collections', dataset: n('collections', 'sample-collections'), model: n('collections', 'collection'),
            records: { shelf: { name: 'Bookshelf', kind: 'books' }, vinyl: { name: 'Vinyl', kind: 'records' } } },
        { binding: 'collectionItems', dataset: n('collections', 'sample-items'), model: n('collections', 'item'),
            records: {
            i1: { subtype: 'book', collection: 'shelf', title: 'The Left Hand of Darkness', creator: 'Ursula K. Le Guin',
                acquiredOn: '2019-03-02', cost: 12, estimate: 15, condition: 'good' },
            i2: { subtype: 'book', collection: 'shelf', title: 'Middlemarch', creator: 'George Eliot',
                acquiredOn: '2021-07-11', cost: 9, estimate: 9, condition: 'fair', onLoan: true },
            i3: { subtype: 'recording', collection: 'vinyl', title: 'Kind of Blue', creator: 'Miles Davis',
                format: 'LP', acquiredOn: '2018-12-24', cost: 30, estimate: 45, condition: 'fine' },
            i4: { subtype: 'recording', collection: 'vinyl', title: 'Blue', creator: 'Joni Mitchell', format: 'LP',
                acquiredOn: '2020-05-30', cost: 25, estimate: 40, condition: 'good' } } },
        { binding: 'loans', dataset: n('collections', 'sample-loans'), model: n('collections', 'loan'),
            records: { ln1: { from: 'i2', to: 'maya', fromDate: '2026-10-01', due: '2026-11-15', title: 'Middlemarch',
                borrower: 'Maya Chen', overdue: true } } },
        { binding: 'wishes', dataset: n('collections', 'sample-wishes'), model: n('collections', 'wish'), records: {
            ws1: { title: 'A Wizard of Earthsea', creator: 'Ursula K. Le Guin', price: 14, priority: 2 },
            ws2: { title: 'Abbey Road', creator: 'The Beatles', price: 32, priority: 1 } } }
    ],
    logic: [{ name: n('collections', 'logic'), needs: { loans: { model: n('collections', 'loan') } },
        units: rules({ loanOverdue: { when: { path: '$.data.loans.{id}.due' },
            do: [{ command: 'set', target: '$.data.loans.{id}.overdue',
                value: '{{ !$.data.loans.{id}.returned && $trigger < today() }}' }] } }) }],
    patterns: [
        { name: n('collections', 'gallery'), summary: 'A collection’s items as a grid of cards with their condition',
            purposes: ['browse my collection', 'gallery of records', 'books on my shelf'],
            tree: { component: 'panel', _title: 'Collection', children: { cards: cardGrid('$.data.collectionItems',
                { component: 'card', '<-_title': '$row.title', '<-_subtitle': '$row.creator', children: {
                    terms: terms('$row', { condition: codedTerm('Condition', { mint: 'Mint', fine: 'Fine', good: 'Good', fair: 'Fair', poor: 'Poor' }), acquiredOn: 'Got on' }) } }) } },
            params: { title: str('Collection', ['_title'], 'The heading'),
                items: path('$.data.collectionItems', ['children.cards.<-records'], 'The items') },
            slots: {} },
        { name: n('collections', 'item-detail'), summary: 'One item’s details and its value',
            purposes: ['details of an item', 'what an item is worth', 'item record'],
            tree: { component: 'panel', '<-_title': '$.data.collectionItems.i3.title', layout: grid(2), children: {
                details: section('Details', { terms: terms('$.data.collectionItems.i3',
                    { creator: 'By', format: 'Format', condition: codedTerm('Condition', { mint: 'Mint', fine: 'Fine', good: 'Good', fair: 'Fair', poor: 'Poor' }), acquiredOn: 'Got on' }) }),
                value: section('Value', {
                    estimate: { component: 'stat', _label: 'Estimate', '<-value': '$.data.collectionItems.i3.estimate',
                        format: 'currency', currency: 'USD' },
                    cost: { component: 'stat', _label: 'Paid', '<-value': '$.data.collectionItems.i3.cost',
                        format: 'currency', currency: 'USD' } })
            } },
            params: { item: path('$.data.collectionItems.i3', ['children.details.children.terms.<-record'],
                'The item described') },
            slots: {} },
        { name: n('collections', 'wishlist'), summary: 'Items wanted, by priority, with their price',
            purposes: ['wishlist', 'gift ideas', 'what to buy next'],
            ...tableScreen({ phone: 2, id: 'wishes', title: 'Wishlist', records: '$.data.wishes', add: 'Add wish',
                cols: { title: 'Title', price: ['Price', 'price', { align: 'end', format: 'number' }], creator: 'By',
                    priority: ['Priority', 'priority', { align: 'end' }] } }) },
        { name: n('collections', 'loans'), summary: 'Items lent out, to whom and when they are due back',
            purposes: ['who borrowed my things', 'overdue loans', 'lent items'],
            ...tableScreen({ phone: 2, id: 'loans', title: 'Loans', records: '$.data.loans', add: 'Lend an item',
                cols: { title: 'Item', due: 'Due back', borrower: 'Borrower', fromDate: 'Lent on' } }) }
    ]
});

// ---- travel
const travel_ = bundle('travel', {
    title: 'Travel',
    sources: ['schema.org Trip and Reservation (ideas)'],
    references: [{ name: n('travel', 'travel-document-kind'), summary: 'Documents a trip may need',
        values: values({ passport: 'Passport', idCard: 'Identity card', visa: 'Visa', drivingLicence: 'Driving licence',
            insurance: 'Travel insurance' }) }],
    models: [
        { name: n('travel', 'trip'), summary: 'A trip: its name, dates, destinations and cost',
            purposes: ['plan a holiday', 'my trips', 'trip budget'],
            fields: { name: F.str('Name', { required: true }), ...dated(), destinations: F.arr('Destinations'),
                cost: F.num('Cost', { description: 'Kept by the logic from the bookings' }),
                currency: F.code(CURRENCY, 'Currency', { default: 'eur' }) } },
        { name: n('travel', 'itinerary-item'), summary: 'A flight, stay, transfer or activity of a trip',
            purposes: ['trip itinerary', 'flights and hotels of a trip', 'what we do each day'],
            fields: { trip: F.ref(n('travel', 'trip'), 'Trip', { required: true }),
                title: F.str('Title', { required: true }), start: F.dt('Starts', { required: true }), end: F.dt('Ends'),
                place: F.ref(PLACE, 'Where'), where: F.str('Where'), booking: F.ref(n('travel', 'booking'), 'Booking'),
                lat: F.num('Latitude'), lng: F.num('Longitude') },
            subtypes: { flight: { summary: 'A flight', fields: { flightNumber: F.str('Flight') } },
                lodging: { summary: 'A hotel or flat' }, transfer: { summary: 'A train, bus or car' },
                activity: { summary: 'Something to do' } } },
        { name: n('travel', 'booking'), summary: 'A booking with a provider: confirmation code and cost',
            purposes: ['booking confirmations', 'what the trip costs'],
            fields: { trip: F.ref(n('travel', 'trip'), 'Trip'), provider: F.str('Provider', { required: true }),
                confirmation: F.str('Confirmation'), cost: F.num('Cost'),
                currency: F.code(CURRENCY, 'Currency', { default: 'eur' }) } },
        { name: n('travel', 'packing-item'), summary: 'A thing to pack, ticked when packed',
            purposes: ['packing list', 'what to bring'],
            fields: { trip: F.ref(n('travel', 'trip'), 'Trip'), name: F.str('Item', { required: true }),
                checked: F.bool('Packed', { default: false }) } },
        { name: n('travel', 'travel-document'), summary: 'A travel document and when it expires; its number stays on the authority',
            purposes: ['passport expiry', 'documents for a trip', 'does my visa cover the trip'],
            fields: { kind: F.code(n('travel', 'travel-document-kind'), 'Kind', { required: true }),
                trip: F.ref(n('travel', 'trip'), 'For the trip'), holder: F.str('Holder'), expires: F.date('Expires'),
                number: F.str('Number', { sensitive: true, description: 'Kept on the authority in $.server' }),
                expiresBeforeTrip: F.bool('Expires before the trip ends', { default: false }) } },
        { name: n('travel', 'booking-with-trip'),
            summary: 'A booking joined with its trip: the trip’s name and dates beside the provider and cost',
            purposes: ['bookings with their trip', 'what each trip has booked', 'booking costs by trip'],
            composes: { booking: { model: n('travel', 'booking'), dataset: n('travel', 'sample-bookings') },
                trip: { model: n('travel', 'trip'), dataset: n('travel', 'sample-trips'), join: 'booking.trip' } },
            fields: { provider: F.str('Provider', { from: 'booking.provider' }),
                confirmation: F.str('Confirmation', { from: 'booking.confirmation' }),
                cost: F.num('Cost', { from: 'booking.cost' }), tripName: F.str('Trip', { from: 'trip.name' }),
                fromDate: F.date('From', { from: 'trip.fromDate' }), thruDate: F.date('Thru', { from: 'trip.thruDate' }),
                share: F.num('Share of the trip (%)',
                    { expression: '$.trip && $.trip.cost > 0 ? round($.booking.cost / $.trip.cost * 100, 1) : 0' }) } }
    ],
    data: [
        { binding: 'trips', dataset: n('travel', 'sample-trips'), model: n('travel', 'trip'), records: {
            lisbon: { name: 'Lisbon in spring', fromDate: '2027-04-10', thruDate: '2027-04-17',
                destinations: ['Lisbon', 'Sintra'], cost: 1440, currency: 'eur' } } },
        { binding: 'itinerary', dataset: n('travel', 'sample-itinerary'), model: n('travel', 'itinerary-item'),
            records: {
            it1: { subtype: 'flight', trip: 'lisbon', title: 'Flight to Lisbon', flightNumber: 'TP 559',
                start: '2027-04-10T08:15:00+01:00', end: '2027-04-10T11:05:00+01:00', where: 'Airport', lat: 38.7742, lng: -9.1342 },
            it2: { subtype: 'lodging', trip: 'lisbon', title: 'Flat in Alfama', start: '2027-04-10T15:00:00+01:00',
                end: '2027-04-17T10:00:00+01:00', where: 'Alfama', lat: 38.7118, lng: -9.1300 },
            it3: { subtype: 'activity', trip: 'lisbon', title: 'Tram 28 and the castle', start: '2027-04-11T10:00:00+01:00',
                end: '2027-04-11T14:00:00+01:00', where: 'Castelo', lat: 38.7139, lng: -9.1335 },
            it4: { subtype: 'transfer', trip: 'lisbon', title: 'Train to Sintra', start: '2027-04-13T09:00:00+01:00',
                end: '2027-04-13T09:40:00+01:00', where: 'Sintra', lat: 38.8029, lng: -9.3817 },
            it5: { subtype: 'flight', trip: 'lisbon', title: 'Flight home', flightNumber: 'TP 560',
                start: '2027-04-17T13:20:00+01:00', end: '2027-04-17T16:10:00+01:00', where: 'Airport', lat: 38.7742, lng: -9.1342 }
        } },
        { binding: 'bookings', dataset: n('travel', 'sample-bookings'), model: n('travel', 'booking'), records: {
            bk1: { trip: 'lisbon', provider: 'Air Portugal', confirmation: 'K7Q2ZP', cost: 420 },
            bk2: { trip: 'lisbon', provider: 'Alfama Flats', confirmation: 'AF-20931', cost: 980 },
            bk3: { trip: 'lisbon', provider: 'Castle tickets', confirmation: 'CT-8812', cost: 40 } } },
        { binding: 'packingItems', dataset: n('travel', 'sample-packing'), model: n('travel', 'packing-item'), records: {
            passport: { trip: 'lisbon', name: 'Passports', checked: true },
            charger: { trip: 'lisbon', name: 'Phone chargers' }, shoes: { trip: 'lisbon', name: 'Walking shoes' },
            sunscreen: { trip: 'lisbon', name: 'Sunscreen' }, adapter: { trip: 'lisbon', name: 'Plug adapter',
                checked: true } } },
        { binding: 'travelDocuments', dataset: n('travel', 'sample-documents'), model: n('travel', 'travel-document'),
            records: { pp1: { kind: 'passport', trip: 'lisbon', holder: 'Me', expires: '2031-06-30' },
                pp2: { kind: 'passport', trip: 'lisbon', holder: 'Partner', expires: '2027-04-12', expiresBeforeTrip: true },
                ins: { kind: 'insurance', trip: 'lisbon', holder: 'Household', expires: '2027-12-31' } } }
    ],
    logic: [{ name: n('travel', 'logic'), needs: { trips: { model: n('travel', 'trip') },
        travelDocuments: { model: n('travel', 'travel-document') }, bookings: { model: n('travel', 'booking') } },
    // A trip's cost is the sum of its bookings' costs (sumWhere); a booking moved to another trip moves its cost
    units: rules({ ...datesOrdered('trips'),
        documentExpiresBeforeTrip: { when: { path: '$.data.travelDocuments.{id}.expires',
            if: '!!$.data.travelDocuments.{id}.trip' },
            do: [{ command: 'set', target: '$.data.travelDocuments.{id}.expiresBeforeTrip',
                value: "{{ !!$trigger && $trigger < coalesce(at(at($.data.trips, $.data.travelDocuments.{id}.trip), 'thruDate'), '') }}" }] },
        ...sumInto('trips', 'cost', 'bookings', 'cost', 'trip')
    }) }],
    components: [
    { name: n('travel', 'trip-summary-card'),
        summary: 'A trip on a card: its name, dates and destinations, what it costs and how many days are left', category: 'content',
        purposes: ['trip summary card', 'next trip at a glance', 'cost and dates of a trip'],
        tree: { component: 'card', padding: 'sm', _title: 'Lisbon in spring', _subtitle: '10 to 17 April 2027, Lisbon and Sintra',
            children: { figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'sm' },
                children: { cost: { component: 'stat', size: 'sm', _label: 'Cost', format: 'currency', currency: 'EUR', value: 1440 },
                    nights: { component: 'stat', size: 'sm', _label: 'Nights', value: 7 } } } } },
        exposes: [{ path: '_title', description: 'The trip’s name' },
            { path: '_subtitle', description: 'Its dates and destinations' },
            { path: 'children.figures.children.cost.value', description: 'What it costs, the sum of its bookings' },
            { path: 'children.figures.children.cost.currency', description: 'The currency of the cost' },
            { path: 'children.figures.children.nights.value', description: 'How many nights it lasts' }] }
    ],
    patterns: [
        { name: n('travel', 'trip-timeline'), summary: 'A trip’s flights, stays and activities day by day',
            purposes: ['trip itinerary', 'travel plan day by day', 'when is my flight'],
            tree: { component: 'panel', '<-_title': '$.data.trips.lisbon.name', layout: grid(3), children: {
                agenda: { component: 'calendar', placement: { span: 2 }, view: 'agenda', date: '2027-04-10',
                    startField: 'start', endField: 'end', titleField: 'title', '<-records': '$.data.itinerary' },
                summary: section('Trip', { terms: terms('$.data.trips.lisbon',
                    { fromDate: 'From', thruDate: 'Until', cost: ['Cost', { format: 'number' }] }) })
            } },
            params: { items: path('$.data.itinerary', ['children.agenda.<-records'], 'The itinerary items') },
            slots: {} },
        { name: n('travel', 'trip-map'), summary: 'The places of a trip as pins on a map, with the list beside it',
            purposes: ['map of a trip', 'where we stay and go', 'travel map'],
            tree: { component: 'panel', _title: 'Map', layout: grid(3), children: {
                map: { component: 'map', placement: { span: 2 }, _label: 'Trip', lat: 38.75, lng: -9.2, zoom: 10,
                    '<-markers': '$.data.itinerary' },
                list: section('Places', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.itinerary', where: { trip: 'lisbon' },
                    columns: { title: { _title: 'Place', field: 'title', minWidth: '8.75rem' },
                        where: { _title: 'Where', field: 'where' } } } })
            } },
            params: { title: str('Map', ['_title'], 'The heading'),
                items: path('$.data.itinerary', ['children.map.<-markers', 'children.list.children.table.<-items'], 'The places') },
            slots: {} },
        { name: n('travel', 'packing-checklist'), summary: 'What to pack for a trip, ticked off as it goes in',
            purposes: ['packing list', 'what to bring on holiday', 'tick off packing'],
            tree: { component: 'panel', _title: 'Packing', layout: grid(3), children: {
                list: section('Pack', { list: { ...checklist('$.data.packingItems', 'name', 'Item'), where: { trip: 'lisbon' } } },
                    { placement: { span: 2 } }),
                docs: section('Documents', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.travelDocuments', where: { trip: 'lisbon' },
                    columns: { holder: { _title: 'Holder', field: 'holder' }, expires: { _title: 'Expires', field: 'expires' } } } })
            } },
            params: { title: str('Packing', ['_title'], 'The heading'),
                items: path('$.data.packingItems', ['children.list.children.list.<-items'], 'The items to pack') },
            slots: {} },
        { name: n('travel', 'bookings'), summary: 'Bookings of a trip with their confirmation and cost',
            purposes: ['booking confirmations', 'trip costs', 'hotel and flight bookings'],
            ...tableScreen({ phone: 2, id: 'bookings', title: 'Bookings', records: '$.data.bookings', add: 'Add booking',
                cols: { provider: 'Provider', cost: ['Cost', 'cost', { align: 'end', format: 'number' }],
                    confirmation: 'Confirmation' } }) }
    ]
});

// ---- habits
const habits_ = bundle('habits', {
    title: 'Habits',
    sources: ['Habit tracking (method, ideas)'],
    models: [
        { name: n('habits', 'habit'), summary: 'A habit to keep: how often, and its current streak',
            purposes: ['build a habit', 'daily habits', 'my streaks'],
            fields: { name: F.str('Habit', { required: true }), schedule: F.code(u('time-period', 'frequency'), 'How often',
                { default: 'daily' }), streak: F.int('Streak', { default: 0 }), best: F.int('Best streak', { default: 0 }),
            lastDone: F.date('Last done'), total: F.int('Times done', { default: 0 }) } },
        { name: n('habits', 'check-in'), summary: 'A habit done on a day',
            purposes: ['tick a habit for today', 'habit history'],
            fields: { habit: F.ref(n('habits', 'habit'), 'Habit', { required: true }),
                date: F.date('Date', { required: true }), title: F.str('Title') } },
        { name: n('habits', 'goal'), summary: 'A target to reach by a date, with progress',
            purposes: ['personal goals', 'read 20 books this year', 'progress toward a goal'],
            fields: { name: F.str('Goal', { required: true }), target: F.num('Target', { required: true }),
                current: F.num('Now', { default: 0 }), unit: F.str('Unit'), by: F.date('By'),
                progress: F.num('Progress') } }
    ],
    data: [
        { binding: 'habits', dataset: n('habits', 'sample-habits'), model: n('habits', 'habit'), records: {
            walk: { name: 'Walk 30 minutes', schedule: 'daily', streak: 6, best: 14, lastDone: '2026-11-29', total: 52 },
            read: { name: 'Read before bed', schedule: 'daily', streak: 12, best: 21, lastDone: '2026-11-29', total: 80 },
            call: { name: 'Call a parent', schedule: 'weekly', streak: 3, best: 9, lastDone: '2026-11-27', total: 30 },
            water: { name: 'Drink water', schedule: 'daily', streak: 0, best: 30, lastDone: '2026-11-25', total: 120 }
        } },
        { binding: 'checkIns', dataset: n('habits', 'sample-check-ins'), model: n('habits', 'check-in'), records: {
            ci1: { habit: 'walk', date: '2026-11-24', title: 'Walk' }, ci2: { habit: 'walk', date: '2026-11-25', title: 'Walk' },
            ci3: { habit: 'read', date: '2026-11-25', title: 'Read' }, ci4: { habit: 'walk', date: '2026-11-27', title: 'Walk' },
            ci5: { habit: 'call', date: '2026-11-27', title: 'Call' }, ci6: { habit: 'read', date: '2026-11-29', title: 'Read' }
        } },
        { binding: 'habitGoals', dataset: n('habits', 'sample-goals'), model: n('habits', 'goal'), records: {
            books: { name: 'Read 20 books', target: 20, current: 17, unit: 'books', by: '2026-12-31', progress: 85 },
            km: { name: 'Walk 1000 km', target: 1000, current: 760, unit: 'km', by: '2026-12-31', progress: 76 },
            save: { name: 'No-spend days', target: 60, current: 41, unit: 'days', by: '2026-12-31', progress: 68 } } }
    ],
    logic: [{ name: n('habits', 'logic'), needs: { habits: { model: n('habits', 'habit') },
        checkIns: { model: n('habits', 'check-in') }, habitGoals: { model: n('habits', 'goal') } }, units: rules({
        total: { when: { path: '$.data.habits.{id}.lastDone' },
            do: [{ command: 'set', target: '$.data.habits.{id}.total', value: "{{ count($.data.checkIns, 'habit', '{id}') }}" }] },
        best: { when: { path: '$.data.habits.{id}.streak', if: '$trigger > $.data.habits.{id}.best' },
            do: [{ command: 'set', target: '$.data.habits.{id}.best', value: '{{ $trigger }}' }] },
        goalProgress: { when: { path: '$.data.habitGoals.{id}.current' },
            do: [{ command: 'set', target: '$.data.habitGoals.{id}.progress',
                value: '{{ round($trigger / $.data.habitGoals.{id}.target * 100) }}' }] }
    }) }],
    patterns: [
        { name: n('habits', 'habit-grid'), summary: 'Habits with their streak, best streak and a button to tick today',
            purposes: ['habit tracker', 'tick off today’s habits', 'my streaks'],
            tree: { component: 'panel', _title: 'Habits', children: { cards: cardGrid('$.data.habits',
                { component: 'card', '<-_title': '$row.name', children: {
                    terms: terms('$row', { schedule: ['How often', { options: FREQ }], streak: 'Streak', best: 'Best',
                        lastDone: 'Last done' }),
                    done: { component: 'toolbar', align: 'end', children: { tick: { component: 'button', size: 'sm',
                        variant: 'soft', tone: 'success', icon: 'check', _title: 'Done today' } } } } }) } },
            params: { title: str('Habits', ['_title'], 'The heading'),
                habits: path('$.data.habits', ['children.cards.<-records'], 'The habits') },
            slots: {} },
        { name: n('habits', 'streak-calendar'), summary: 'The days habits were done, on a month calendar',
            purposes: ['streak calendar', 'which days I kept my habits', 'habit history by month'],
            tree: { component: 'panel', _title: 'November', children: { calendar: { component: 'calendar',
                view: 'month', date: '2026-11-01', startField: 'date', titleField: 'title',
                '<-records': '$.data.checkIns' } } },
            params: { title: str('November', ['_title'], 'The heading'),
                checkIns: path('$.data.checkIns', ['children.calendar.<-records'], 'The check-ins') },
            slots: {} },
        { name: n('habits', 'goal-progress'), summary: 'Goals with a progress bar toward each target',
            purposes: ['goal progress', 'yearly goals', 'how close am I'],
            tree: { component: 'panel', _title: 'Goals', children: { cards: cardGrid('$.data.habitGoals',
                { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.by', children: {
                    progress: { component: 'progress', _label: 'Progress', '<-value': '$row.progress', max: 100,
                        showValue: true },
                    terms: terms('$row', { current: 'Now', target: 'Target', unit: 'Unit' }) } }) } },
            params: { title: str('Goals', ['_title'], 'The heading'),
                goals: path('$.data.habitGoals', ['children.cards.<-records'], 'The goals') },
            slots: {} }
    ]
});

// ---- pets
const pets_ = bundle('pets', {
    title: 'Pets',
    sources: ['schema.org (ideas)'],
    references: [
        { name: n('pets', 'species'), summary: 'Kinds of pet', values: values({ dog: 'Dog', cat: 'Cat',
            rabbit: 'Rabbit', bird: 'Bird', fish: 'Fish', horse: 'Horse', reptile: 'Reptile' }) },
        { name: n('pets', 'care-kind'), summary: 'Kinds of pet care',
            values: values({ vaccination: 'Vaccination', medication: 'Medication', vetVisit: 'Vet visit',
                grooming: 'Grooming', worming: 'Worming' }) }
    ],
    models: [
        { name: n('pets', 'pet'), summary: 'A pet: name, species, breed, birthday and vet',
            purposes: ['my pets', 'pet profile', 'who is our vet'],
            fields: { name: F.str('Name', { required: true }), species: F.code(n('pets', 'species'), 'Species',
                { required: true }), breed: F.str('Breed'), born: F.date('Born'), careProvider: F.ref(PARTY, 'Vet'),
            vet: F.str('Vet'), weightKg: F.num('Weight (kg)'), photo: streamField('Photo') } },
        { name: n('pets', 'pet-care'), summary: 'A care event of a pet: a vaccination, medication or vet visit',
            purposes: ['pet vaccinations', 'vet appointments', 'when is the next booster'],
            fields: { pet: F.ref(n('pets', 'pet'), 'Pet', { required: true }), petName: F.str('Pet name'),
                kind: F.code(n('pets', 'care-kind'), 'Kind', { required: true }), title: F.str('What', { required: true }),
                date: F.date('On', { required: true }), nextDue: F.date('Next due'), note: F.str('Note') } },
        { name: n('pets', 'care-with-pet'),
            summary: 'A care entry joined with its pet: the pet’s name, species and vet beside what was done',
            purposes: ['pet care with the pet', 'care due for each pet', 'vet visits by species'],
            composes: { care: { model: n('pets', 'pet-care'), dataset: n('pets', 'sample-care') },
                pet: { model: n('pets', 'pet'), dataset: n('pets', 'sample-pets'), join: 'care.pet' } },
            fields: { title: F.str('Care', { from: 'care.title' }), kind: F.str('Kind', { from: 'care.kind' }),
                date: F.date('On', { from: 'care.date' }), nextDue: F.date('Next due', { from: 'care.nextDue' }),
                petName: F.str('Pet', { from: 'pet.name' }), species: F.str('Species', { from: 'pet.species' }),
                vet: F.str('Vet', { from: 'pet.vet' }) } }
    ],
    data: [
        { binding: 'pets', dataset: n('pets', 'sample-pets'), model: n('pets', 'pet'), records: {
            biscuit: { name: 'Biscuit', species: 'dog', breed: 'Beagle', born: '2020-04-18', vet: 'Park Vets', weightKg: 11.2 },
            miso: { name: 'Miso', species: 'cat', breed: 'Tabby', born: '2022-09-02', vet: 'Park Vets', weightKg: 4.3 } } },
        { binding: 'petCare', dataset: n('pets', 'sample-care'), model: n('pets', 'pet-care'), records: {
            pc1: { pet: 'biscuit', petName: 'Biscuit', kind: 'vaccination', title: 'Rabies booster', date: '2026-03-10', nextDue: '2027-03-10' },
            pc2: { pet: 'biscuit', petName: 'Biscuit', kind: 'worming', title: 'Worming tablet', date: '2026-11-01', nextDue: '2026-12-01' },
            pc3: { pet: 'miso', petName: 'Miso', kind: 'vetVisit', title: 'Check-up', date: '2026-12-08' },
            pc4: { pet: 'miso', petName: 'Miso', kind: 'grooming', title: 'Claw trim', date: '2026-12-14' } } }
    ],
    logic: [{ name: n('pets', 'logic'), needs: { petCare: { model: n('pets', 'pet-care') } },
        units: rules({ nextAfterOn: { when: { path: '$.data.petCare.{id}.nextDue',
            if: '$trigger && $trigger < $.data.petCare.{id}.date' },
        do: [{ command: 'reject', reason: 'petCare: the next due date comes after the care' }] } }) }],
    patterns: [
        { name: n('pets', 'pet-card'), summary: 'Each pet as a card with species, age and vet',
            purposes: ['my pets', 'pet profiles', 'details of a pet'],
            tree: { component: 'panel', _title: 'Pets', children: { cards: cardGrid('$.data.pets',
                { component: 'card', children: {
                    who: { component: 'toolbar', children: {
                        avatar: { component: 'avatar', '<-_name': '$row.name' },
                        name: { component: 'text', textRole: 'title', '<-_text': '$row.name' } } },
                    terms: terms('$row', { species: codedTerm('Species', { dog: 'Dog', cat: 'Cat', rabbit: 'Rabbit', bird: 'Bird',
                        fish: 'Fish', horse: 'Horse', reptile: 'Reptile' }), breed: 'Breed', born: 'Born', vet: 'Vet' }) } }) } },
            params: { title: str('Pets', ['_title'], 'The heading'),
                pets: path('$.data.pets', ['children.cards.<-records'], 'The pets') },
            slots: {} },
        { name: n('pets', 'care-calendar'), summary: 'Vaccinations, vet visits and care on a month calendar',
            purposes: ['pet care calendar', 'vet visits this month', 'when is the next vaccination'],
            tree: { component: 'panel', _title: 'Pet care', layout: grid(3), children: {
                calendar: { component: 'calendar', placement: { span: 2 }, view: 'month', date: '2026-12-01',
                    startField: 'date', titleField: 'title', '<-records': '$.data.petCare' },
                next: section('Coming up', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.petCare', sortBy: 'date',
                    columns: { title: { _title: 'What', field: 'title', minWidth: '7.5rem' },
                        date: { _title: 'On', field: 'date' } } } })
            } },
            params: { title: str('Pet care', ['_title'], 'The heading'),
                care: path('$.data.petCare', ['children.calendar.<-records'], 'The care events') },
            slots: {} },
        { name: n('pets', 'care-log'), summary: 'Every care event of the pets with its kind and next due date',
            purposes: ['pet care history', 'vaccination record', 'medication log of a pet'],
            ...tableScreen({ phone: 2, id: 'petCare', title: 'Care log', records: '$.data.petCare', add: 'Add care',
                cols: { title: 'What', date: 'On', petName: 'Pet',
                    kind: coded('Kind', 'kind', { vaccination: 'Vaccination', medication: 'Medication', vetVisit: 'Vet visit',
                        grooming: 'Grooming', worming: 'Worming' }), nextDue: 'Next due' } }) }
    ]
});

// ---- records
const records_ = bundle('records', {
    title: 'Personal records',
    sources: ['Dublin Core (ideas)'],
    models: [{ name: n('records', 'record'),
        summary: 'A kept paper: an identity document, warranty, tax paper, certificate or policy, with its expiry',
        purposes: ['where my important papers are', 'when my passport expires', 'documents vault',
            'warranties and tax papers'],
        extends: c('document', 'document'),
        fields: { issuer: F.str('Issued by'), issuedOn: F.date('Issued on'), expires: F.date('Expires'),
            holder: F.str('Holder'), kept: F.str('Kept at'), group: F.str('Group'),
            number: F.str('Number', { sensitive: true, description: 'Identifying numbers stay on the authority' }),
            expiringSoon: F.bool('Expiring soon', { default: false }) },
        subtypes: { identityDocument: { summary: 'A passport, ID card or licence' },
            warranty: { summary: 'A warranty of a thing bought' }, taxPaper: { summary: 'A tax return or statement' },
            certificate: { summary: 'A birth, marriage or course certificate' },
            policy: { summary: 'An insurance policy' } } }],
    data: [{ binding: 'records', dataset: n('records', 'sample-records'), model: n('records', 'record'), records: {
        rc1: { subtype: 'identityDocument', group: 'Identity', title: 'Passport', holder: 'Me', issuer: 'Passport office',
            issuedOn: '2021-06-30', expires: '2031-06-30', kept: 'Safe' },
        rc2: { subtype: 'identityDocument', group: 'Identity', title: 'Driving licence', holder: 'Me', issuer: 'Motor agency',
            issuedOn: '2017-01-12', expires: '2027-01-12', kept: 'Wallet', expiringSoon: true },
        rc3: { subtype: 'warranty', group: 'Warranties', title: 'Fridge warranty', issuer: 'Cool Co', issuedOn: '2023-04-02',
            expires: '2027-04-02', kept: 'Folder' },
        rc4: { subtype: 'taxPaper', group: 'Tax', title: 'Tax return 2025', issuer: 'Tax office', issuedOn: '2026-05-01',
            kept: 'Folder' },
        rc5: { subtype: 'policy', group: 'Insurance', title: 'Home insurance', issuer: 'Safe Home', issuedOn: '2026-02-01',
            expires: '2027-02-01', kept: 'Email', expiringSoon: true }
    } }],
    logic: [{ name: n('records', 'logic'), needs: { records: { model: n('records', 'record') } },
        params: { noticeDays: { type: 'number', default: 90 } },
        units: rules({ expiringSoon: { when: { path: '$.data.records.{id}.expires' },
            do: [{ command: 'set', target: '$.data.records.{id}.expiringSoon',
                value: `{{ $trigger >= today() && ${daysUntil('$trigger')} <= $params.noticeDays }}` }] } }) }],
    patterns: [
        { name: n('records', 'vault'), summary: 'Kept papers grouped by kind, with when each expires',
            purposes: ['document vault', 'my important papers', 'papers by kind'],
            ...tableScreen({ phone: 2, id: 'vault', title: 'Records', records: '$.data.records', add: 'Add record',
                cols: { title: 'Record', expires: 'Expires', holder: 'Holder', kept: 'Kept at' },
                extra: { groupBy: 'group' } }) },
        { name: n('records', 'expiry-calendar'), summary: 'Papers on a month calendar by the day they expire',
            purposes: ['when documents expire', 'renew my passport', 'expiry dates'],
            tree: { component: 'panel', _title: 'Expiry dates', layout: grid(3), children: {
                calendar: { component: 'calendar', placement: { span: 2 }, view: 'month', date: '2027-01-01',
                    startField: 'expires', titleField: 'title', '<-records': '$.data.records' },
                soon: section('Expires', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.records', sortBy: 'expires',
                    columns: { title: { _title: 'Record', field: 'title', minWidth: '7.5rem' },
                        expires: { _title: 'Expires', field: 'expires' } } } })
            } },
            params: { title: str('Expiry dates', ['_title'], 'The heading'),
                records: path('$.data.records', ['children.calendar.<-records'], 'The records') },
            slots: {} },
        { name: n('records', 'record-detail'), summary: 'One record’s details: who issued it, when, and where it is kept',
            purposes: ['details of a document', 'where is my passport', 'record page'],
            tree: { component: 'panel', '<-_title': '$.data.records.rc2.title', layout: grid(2), children: {
                details: section('Details', { terms: terms('$.data.records.rc2',
                    { holder: 'Holder', issuer: 'Issued by', issuedOn: 'Issued on', expires: 'Expires', kept: 'Kept at' }) }),
                note: section('Renewal', { alert: { component: 'alert', tone: 'warning',
                    _text: 'This licence expires within three months.' },
                actions: { component: 'toolbar', align: 'end', children: {
                    remind: { component: 'button', variant: 'soft', icon: 'bell', _title: 'Remind me' } } } })
            } },
            params: { record: path('$.data.records.rc2', ['children.details.children.terms.<-record'],
                'The record described') },
            slots: {} }
    ]
});

export const bundles = [contacts_, calendar_, tasks_, journal_, budget_, health_, fitness_, recipes_, home_,
    learning_, collections_, travel_, habits_, pets_, records_];
