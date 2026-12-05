// The `industry.healthcare` vertical (statenet-library.md, "`industry`"): patients and the people close to them,
// encounters with their vital signs, care plans with goals and activities, and claims to a payer. Shaped after the
// ideas of FHIR R5 resources; every code set here is our own labelled set, never a licensed code system. Identifiers,
// contact details and health details are sensitive.
import { vertical, F, values, PARTY, PLACE, b, rules, ok, grid, section, terms, options, tableScreen, statusFlow,
    transitions, datesOrdered, str, path, money, currency, percent, keep, unique, stampOn, stat, stats, coded,
    codedTerm, chart, board, calendar, timeline, stepper, miniTable, sumInto } from './shared.mjs';

const { n, bundle } = vertical('healthcare');
const patient = n('patient', 'patient');
const practitionerRole = n('encounter', 'practitioner-role');
const encounter = n('encounter', 'encounter');
const carePlan = n('care-plan', 'care-plan');
const goal = n('care-plan', 'goal');
const claim = n('claim', 'claim');
const sensitive = (description) => ({ sensitive: true, description });
const HEALTH = 'Health detail: kept on the authority, never logged';
const CONTACT = 'Contact detail: personal data kept on the authority';
const usd = (title, field) => [title, field, { align: 'end', format: 'currency', currency: 'USD' }];

// ---- patient
const GENDER = { female: 'Female', male: 'Male', other: 'Other', unknown: 'Unknown' };
const RELATION = { parent: 'Parent', spouse: 'Spouse or partner', child: 'Child', sibling: 'Sibling',
    guardian: 'Legal guardian', friend: 'Friend', other: 'Other' };
const patient_ = bundle('patient', {
    title: 'Patients',
    sources: ['HL7 FHIR R5 Patient and RelatedPerson (ideas)'],
    references: [
        { name: n('patient', 'administrative-gender'), summary: 'The gender a patient is recorded with for administration',
            values: values(GENDER) },
        { name: n('patient', 'relationship'), summary: 'How a related person stands to a patient', values: values(RELATION) }
    ],
    models: [
        { name: patient, summary: 'A person who receives care: their record number, names, birth date and contacts',
            purposes: ['patient register', 'find a patient by record number', 'contact details of a patient',
                'who is our patient'],
            fields: { mrn: F.str('Record number', sensitive('Identifier: kept on the authority')),
                party: F.ref(PARTY, 'Person'), givenName: F.str('Given name', { required: true }),
                familyName: F.str('Family name', { required: true }),
                birthDate: F.date('Birth date', sensitive('Personal data: kept on the authority')),
                gender: F.code(n('patient', 'administrative-gender'), 'Gender', { default: 'unknown' }),
                phone: F.str('Phone', sensitive(CONTACT)), email: F.str('Email', sensitive(CONTACT)),
                address: F.str('Address', sensitive(CONTACT)), primaryCare: F.ref(practitionerRole, 'Primary care'),
                allergies: F.str('Allergies', sensitive(HEALTH)), registeredOn: F.date('Registered'),
                active: F.bool('Active', { default: true }) } },
        { name: n('patient', 'related-person'), summary: 'A person close to a patient: family, a guardian or a contact',
            purposes: ['next of kin', 'emergency contact of a patient', 'guardian of a child patient'],
            fields: { patient: F.ref(patient, 'Patient', { required: true }), name: F.str('Name', { required: true }),
                relationship: F.code(n('patient', 'relationship'), 'Relationship', { required: true }),
                phone: F.str('Phone', sensitive(CONTACT)), emergencyContact: F.bool('Emergency contact', { default: false }),
                fromDate: F.date('Since'), thruDate: F.date('Until') } },
        { name: n('patient', 'patient-banner'), summary: 'A patient joined with their primary care practitioner, without sensitive details',
            purposes: ['patient banner', 'who the patient is and who cares for them', 'patient header on a chart'],
            composes: { patient: { model: patient, dataset: n('patient', 'sample-patients') },
                primaryCare: { model: practitionerRole, dataset: n('encounter', 'sample-practitioner-roles'),
                    join: 'patient.primaryCare' } },
            fields: { name: { ...F.str('Name'), expression: "$.patient.givenName + ' ' + $.patient.familyName" },
                gender: { ...F.str('Gender'), from: 'patient.gender' }, active: { ...F.bool('Active'), from: 'patient.active' },
                primaryCareName: { ...F.str('Primary care'), from: 'primaryCare.name' },
                clinic: { ...F.str('Clinic'), from: 'primaryCare.organizationName' } } }
    ],
    data: [
        { binding: 'patients', dataset: n('patient', 'sample-patients'), model: patient, records: {
            maria: { givenName: 'Maria', familyName: 'Lopez', gender: 'female', primaryCare: 'drOkafor',
                registeredOn: '2015-03-02', active: true },
            james: { givenName: 'James', familyName: 'Chen', gender: 'male', primaryCare: 'drOkafor',
                registeredOn: '2009-10-14', active: true },
            amara: { givenName: 'Amara', familyName: 'Nwosu', gender: 'female', primaryCare: 'drIvers',
                registeredOn: '2019-02-20', active: true },
            tom: { givenName: 'Tom', familyName: 'Becker', gender: 'male', registeredOn: '2021-06-07', active: false }
        } },
        { binding: 'relatedPersons', dataset: n('patient', 'sample-related-persons'),
            model: n('patient', 'related-person'), records: {
            carlos: { patient: 'maria', name: 'Carlos Lopez', relationship: 'spouse',
                emergencyContact: true, fromDate: '2004-06-19' },
            ngozi: { patient: 'amara', name: 'Ngozi Nwosu', relationship: 'guardian',
                emergencyContact: true, fromDate: '2019-02-08' },
            lily: { patient: 'james', name: 'Lily Chen', relationship: 'child' }
        } }
    ],
    logic: [{ name: n('patient', 'logic'), needs: { patients: { model: patient },
        relatedPersons: { model: n('patient', 'related-person') } }, units: rules({
        mrnUnique: unique('patients', 'mrn', 'patients: that record number belongs to another patient'),
        ...datesOrdered('relatedPersons'),
        birthNotAhead: { when: { path: '$.data.patients.{id}.birthDate', if: '$trigger && $trigger > today()' },
            do: [{ command: 'reject' }] }
    }) }],
    components: [{ name: n('patient', 'patient-banner-card'),
        summary: 'A patient banner: name, gender and primary care, with no identifiers or health details', category: 'content',
        purposes: ['patient banner on a chart', 'which patient is open', 'patient name and doctor at a glance'],
        tree: { component: 'card', padding: 'sm', children: { head: { component: 'panel', padding: 'none',
            layout: { type: 'grid', cols: 4, gap: 'md' }, children: {
                avatar: { component: 'avatar', _name: 'Maria Lopez', size: 'lg' },
                who: { component: 'panel', padding: 'none', placement: { span: 3 }, children: {
                    name: { component: 'text', textRole: 'title', _text: 'Maria Lopez' },
                    care: { component: 'text', muted: true, _text: 'Female, primary care Dr. Grace Okafor' } } } } } } },
        exposes: [{ path: 'children.head.children.avatar._name', description: 'The name the avatar draws initials from' },
            { path: 'children.head.children.who.children.name._text', description: 'The patient’s name' },
            { path: 'children.head.children.who.children.care._text', description: 'Gender and primary care' }] }],
    patterns: [
        { name: n('patient', 'patient-list'), summary: 'Every patient with their record number, birth date and status',
            purposes: ['list of patients', 'search patients', 'patient register table'],
            ...tableScreen({ phone: 2, id: 'patients', title: 'Patients', records: '$.data.patients',
                add: 'New patient', cols: { familyName: 'Family name', givenName: 'Given name',
                    gender: coded('Gender', 'gender', GENDER), registeredOn: 'Registered', active: 'Active' } }) },
        { name: n('patient', 'patient-chart'), summary: 'One patient: details beside their encounters and related people',
            purposes: ['patient chart', 'patient detail with visits', 'next of kin of a patient'],
            tree: { component: 'panel', '<-_title': '$.data.patients.maria.familyName', layout: grid(3), children: {
                about: section('Patient', {
                    terms: terms('$.data.patients.maria', { givenName: 'Given name', familyName: 'Family name',
                        gender: codedTerm('Gender', GENDER), registeredOn: ['Registered', { format: 'date' }],
                        active: 'Active' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'encounters', children: {
                    encounters: miniTable('$.data.encounters', { start: 'Start',
                        encounterClass: ['Setting', { options: options({ ambulatory: 'Outpatient', virtual: 'Virtual',
                            home: 'Home visit' }) }],
                        status: ['Status', { options: options({ planned: 'Planned', arrived: 'Arrived',
                            inProgress: 'In progress', finished: 'Finished', cancelled: 'Cancelled' }) }] },
                    { where: { patient: 'maria' }, placement: { _tab: 'Encounters' } }),
                    related: miniTable('$.data.relatedPersons', { name: 'Name',
                        relationship: ['Relationship', { options: options(RELATION) }],
                        emergencyContact: ['Emergency contact', { hideBelow: 'sm' }] },
                        { where: { patient: 'maria' }, placement: { _tab: 'Related people' } })
                } }
            } },
            params: { patient: path('$.data.patients.maria', ['children.about.children.terms.<-record'],
                'The patient shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: care plans, claims' } } },
        { name: n('patient', 'patient-history'), summary: 'A patient’s history as a timeline of visits and results',
            purposes: ['patient history timeline', 'what happened at each visit', 'recent care of a patient'],
            tree: { component: 'panel', _title: 'History', children: {
                timeline: timeline('History', {
                    h1: { title: 'Annual check-up', time: 'Nov 4, 2026', text: 'Seen by Dr. Grace Okafor.' },
                    h2: { title: 'Lab results', time: 'Nov 9, 2026', text: 'Results sent to the patient portal.' },
                    h3: { title: 'Follow-up visit', time: 'Dec 2, 2026', tone: 'warning', text: 'Care plan started.' } }) } },
            params: { title: str('History', ['_title'], 'The heading') },
            slots: {} }
    ]
});

// ---- encounter
const ENCOUNTER_STATUS = { planned: 'Planned', arrived: 'Arrived', inProgress: 'In progress', finished: 'Finished',
    cancelled: 'Cancelled' };
const ENCOUNTER_CLASS = { ambulatory: 'Outpatient', emergency: 'Emergency', inpatient: 'Inpatient', virtual: 'Virtual',
    home: 'Home visit' };
const SPECIALTY = { generalPractice: 'General practice', pediatrics: 'Pediatrics', cardiology: 'Cardiology',
    nursing: 'Nursing', physiotherapy: 'Physiotherapy' };
const encounter_ = bundle('encounter', {
    title: 'Encounters',
    sources: ['HL7 FHIR R5 Encounter, PractitionerRole and vital signs Observation (ideas)'],
    references: [
        { name: n('encounter', 'encounter-status'), summary: 'Where an encounter is in its life',
            values: values(ENCOUNTER_STATUS) },
        { name: n('encounter', 'encounter-class'), summary: 'The setting care is given in', values: values(ENCOUNTER_CLASS) },
        { name: n('encounter', 'specialty'), summary: 'What a practitioner practises', values: values(SPECIALTY) }
    ],
    models: [
        { name: practitionerRole, roleOf: PARTY,
            summary: 'A person in the role of practitioner at an organization: their specialty and where they work',
            purposes: ['practitioners of a clinic', 'doctors and nurses by specialty', 'who sees patients where'],
            fields: { name: F.str('Name', { required: true }),
                specialty: F.code(n('encounter', 'specialty'), 'Specialty', { required: true }),
                organizationName: F.str('Organization'), location: F.ref(PLACE, 'Works at'),
                licenseNumber: F.str('License number', sensitive('Identifier: kept on the authority')),
                acceptingPatients: F.bool('Accepting patients', { default: true }) } },
        { name: encounter, summary: 'A visit or stay of a patient with a practitioner: its setting, times and reason',
            purposes: ['patient visits', 'appointments of a clinic', 'who saw which patient', 'hospital stays'],
            fields: { patient: F.ref(patient, 'Patient', { required: true }), patientName: F.str('Patient name'),
                practitioner: F.ref(practitionerRole, 'Practitioner'),
                encounterClass: F.code(n('encounter', 'encounter-class'), 'Setting', { default: 'ambulatory' }),
                status: F.code(n('encounter', 'encounter-status'), 'Status', { default: 'planned' }),
                start: F.dt('Start', { required: true }), end: F.dt('End'), location: F.ref(PLACE, 'Location'),
                reason: F.str('Reason', sensitive(HEALTH)), notes: F.str('Notes', sensitive(HEALTH)) } },
        { name: n('encounter', 'vital-sign-entry'), summary: 'Vital signs taken at an encounter: pulse, blood pressure, temperature',
            purposes: ['vital signs of a patient', 'blood pressure readings', 'record pulse and temperature'],
            fields: { encounter: F.ref(encounter, 'Encounter', { required: true }),
                patient: F.ref(patient, 'Patient', { required: true }), takenAt: F.dt('Taken at', { required: true }),
                takenBy: F.str('Taken by'), selfReported: F.bool('Self-reported', { default: false }),
                heartRate: F.int('Pulse (beats/min)', sensitive(HEALTH)),
                systolic: F.int('Systolic (mmHg)', sensitive(HEALTH)), diastolic: F.int('Diastolic (mmHg)', sensitive(HEALTH)),
                temperature: F.num('Temperature (°C)', sensitive(HEALTH)),
                oxygenSaturation: percent('Oxygen saturation (%)', sensitive(HEALTH)),
                weight: F.num('Weight (kg)', sensitive(HEALTH)) } },
        { name: n('encounter', 'encounter-summary'), summary: 'An encounter joined with its patient and practitioner, for lists',
            purposes: ['visits with patient and doctor', 'who saw whom and when', 'encounter summary'],
            composes: { encounter: { model: encounter, dataset: n('encounter', 'sample-encounters') },
                patient: { model: patient, dataset: n('patient', 'sample-patients'), join: 'encounter.patient' },
                practitioner: { model: practitionerRole, dataset: n('encounter', 'sample-practitioner-roles'),
                    join: 'encounter.practitioner' } },
            fields: { patientName: { ...F.str('Patient'), expression: "$.patient.givenName + ' ' + $.patient.familyName" },
                practitionerName: { ...F.str('Practitioner'), from: 'practitioner.name' },
                specialty: { ...F.str('Specialty'), from: 'practitioner.specialty' },
                encounterClass: { ...F.str('Setting'), from: 'encounter.encounterClass' },
                start: { ...F.dt('Start'), from: 'encounter.start' }, status: { ...F.str('Status'), from: 'encounter.status' } } }
    ],
    data: [
        { binding: 'practitionerRoles', dataset: n('encounter', 'sample-practitioner-roles'), model: practitionerRole,
            records: {
            drOkafor: { player: 'okafor', fromDate: '2018-01-08', name: 'Dr. Grace Okafor', specialty: 'generalPractice',
                organizationName: 'Springfield Family Clinic', acceptingPatients: true },
            drIvers: { player: 'ivers', fromDate: '2021-09-01', name: 'Dr. Paul Ivers', specialty: 'pediatrics',
                organizationName: 'Springfield Family Clinic', acceptingPatients: false },
            nurseSato: { player: 'sato', fromDate: '2022-03-14', name: 'Ken Sato', specialty: 'nursing',
                organizationName: 'Springfield Family Clinic' }
        } },
        { binding: 'encounters', dataset: n('encounter', 'sample-encounters'), model: encounter, records: {
            e1: { patient: 'maria', patientName: 'Maria Lopez', practitioner: 'drOkafor', encounterClass: 'ambulatory',
                status: 'finished', start: '2026-11-04T09:00:00Z', end: '2026-11-04T09:30:00Z' },
            e2: { patient: 'james', patientName: 'James Chen', practitioner: 'drOkafor', encounterClass: 'virtual',
                status: 'finished', start: '2026-11-18T14:00:00Z', end: '2026-11-18T14:15:00Z' },
            e3: { patient: 'maria', patientName: 'Maria Lopez', practitioner: 'drOkafor', encounterClass: 'ambulatory',
                status: 'finished', start: '2026-12-02T10:00:00Z', end: '2026-12-02T10:20:00Z' },
            e4: { patient: 'amara', patientName: 'Amara Nwosu', practitioner: 'drIvers', encounterClass: 'ambulatory',
                status: 'planned', start: '2026-12-09T08:30:00Z' },
            e5: { patient: 'james', patientName: 'James Chen', practitioner: 'nurseSato', encounterClass: 'home',
                status: 'cancelled', start: '2026-12-11T13:00:00Z' }
        } },
        { binding: 'vitalSigns', dataset: n('encounter', 'sample-vital-signs'), model: n('encounter', 'vital-sign-entry'),
            records: {
            v1: { encounter: 'e1', patient: 'maria', takenAt: '2026-11-04T09:05:00Z', takenBy: 'Ken Sato' },
            v2: { encounter: 'e3', patient: 'maria', takenAt: '2026-12-02T10:04:00Z', takenBy: 'Ken Sato' },
            v3: { encounter: 'e2', patient: 'james', takenAt: '2026-11-18T14:02:00Z', takenBy: 'James Chen',
                selfReported: true }
        } }
    ],
    logic: [{ name: n('encounter', 'logic'), needs: { encounters: { model: encounter },
        vitalSigns: { model: n('encounter', 'vital-sign-entry') } }, units: rules({
        encounterFlow: statusFlow('encounters', transitions(['planned', 'arrived', 'inProgress', 'finished'],
            { planned: ['cancelled'], arrived: ['cancelled'] })),
        ...datesOrdered('encounters', 'start', 'end'),
        diastolicBelowSystolic: { when: { path: '$.data.vitalSigns.{id}.diastolic',
            if: '$trigger !== undefined && $.data.vitalSigns.{id}.systolic !== undefined && $trigger >= $.data.vitalSigns.{id}.systolic' },
            do: [{ command: 'reject' }] }
    }) }],
    patterns: [
        { name: n('encounter', 'clinic-calendar'), summary: 'The encounters of a clinic on a month calendar',
            purposes: ['clinic appointment calendar', 'visits this month', 'schedule of a practitioner'],
            tree: { component: 'panel', _title: 'Appointments', children: {
                calendar: calendar('$.data.encounters', 'start', 'patientName', '2026-12-01') } },
            params: { title: str('Appointments', ['_title'], 'The heading'),
                encounters: path('$.data.encounters', ['children.calendar.<-records'], 'The encounters') },
            slots: {} },
        { name: n('encounter', 'encounter-detail'), summary: 'One encounter: its setting and times beside a form to record vital signs',
            purposes: ['visit detail', 'record vital signs', 'take blood pressure and pulse'],
            tree: { component: 'panel', '<-_title': '$.data.encounters.e3.patientName', layout: grid(3), children: {
                about: section('Encounter', { terms: terms('$.data.encounters.e3', { start: 'Start', end: 'End',
                    encounterClass: codedTerm('Setting', ENCOUNTER_CLASS), status: codedTerm('Status', ENCOUNTER_STATUS) }) }),
                vitals: section('Vital signs', {
                    form: { component: 'form', layout: grid(3), children: {
                        heartRate: { component: 'numberField', _label: 'Pulse (beats/min)' },
                        systolic: { component: 'numberField', _label: 'Systolic (mmHg)' },
                        diastolic: { component: 'numberField', _label: 'Diastolic (mmHg)' },
                        temperature: { component: 'numberField', _label: 'Temperature (°C)' },
                        oxygenSaturation: { component: 'numberField', _label: 'Oxygen saturation (%)' },
                        weight: { component: 'numberField', _label: 'Weight (kg)' }
                    }, actions: ok('Record') },
                    taken: miniTable('$.data.vitalSigns', { takenAt: 'Taken', takenBy: 'By',
                        selfReported: ['Self-reported', { hideBelow: 'sm' }] }, { where: { encounter: 'e3' } })
                }, { placement: { span: 2 } })
            } },
            params: { encounter: path('$.data.encounters.e3', ['children.about.children.terms.<-record'],
                'The encounter shown'),
                vitals: path('$.data.vitalSigns', ['children.vitals.children.taken.<-items'], 'The vital sign entries') },
            slots: {} },
        { name: n('encounter', 'encounter-list'), summary: 'Every encounter with its patient, setting, start and status',
            purposes: ['list of visits', 'encounters by status', 'cancelled appointments'],
            ...tableScreen({ phone: 2, id: 'encounters', title: 'Encounters', records: '$.data.encounters',
                add: 'New encounter', cols: { patientName: 'Patient', status: coded('Status', 'status', ENCOUNTER_STATUS),
                    start: 'Start', encounterClass: coded('Setting', 'encounterClass', ENCOUNTER_CLASS), end: 'End' } }) },
        { name: n('encounter', 'practitioner-list'), summary: 'The practitioners of an organization by specialty',
            purposes: ['practitioner directory', 'doctors accepting patients', 'staff by specialty'],
            ...tableScreen({ phone: 2, id: 'practitioners', title: 'Practitioners', records: '$.data.practitionerRoles',
                add: 'New practitioner', cols: { name: 'Name', specialty: coded('Specialty', 'specialty', SPECIALTY),
                    organizationName: 'Organization', acceptingPatients: 'Accepting', fromDate: 'Since' } }) }
    ]
});

// ---- carePlan
const PLAN_STATUS = { draft: 'Draft', active: 'Active', onHold: 'On hold', completed: 'Completed', revoked: 'Revoked' };
const GOAL_STATUS = { proposed: 'Proposed', active: 'Active', achieved: 'Achieved', cancelled: 'Cancelled' };
const ACTIVITY_STATUS = { notStarted: 'Not started', scheduled: 'Scheduled', inProgress: 'In progress',
    completed: 'Completed', cancelled: 'Cancelled' };
const carePlan_ = bundle('carePlan', {
    title: 'Care plans',
    sources: ['HL7 FHIR R5 CarePlan and Goal (ideas)'],
    references: [
        { name: n('care-plan', 'care-plan-status'), summary: 'Where a care plan is in its life', values: values(PLAN_STATUS) },
        { name: n('care-plan', 'goal-status'), summary: 'Where a goal of care stands', values: values(GOAL_STATUS) },
        { name: n('care-plan', 'activity-status'), summary: 'Where a planned activity of care stands',
            values: values(ACTIVITY_STATUS) }
    ],
    models: [
        { name: carePlan, summary: 'A plan of care for a patient: its purpose, period, author and status',
            purposes: ['care plan of a patient', 'plan treatment over weeks', 'chronic care management'],
            fields: { patient: F.ref(patient, 'Patient', { required: true }), patientName: F.str('Patient name'),
                title: F.str('Title', { required: true }), description: F.str('Description', sensitive(HEALTH)),
                author: F.ref(practitionerRole, 'Author'), authorName: F.str('Author name'),
                status: F.code(n('care-plan', 'care-plan-status'), 'Status', { default: 'draft' }),
                start: F.date('Start'), end: F.date('End') } },
        { name: goal, summary: 'An outcome a care plan aims at, its target and when it is due',
            purposes: ['goals of care', 'target blood pressure', 'goals achieved'],
            fields: { carePlan: F.ref(carePlan, 'Care plan', { required: true }),
                title: F.str('Goal', { required: true }), detail: F.str('Detail', sensitive(HEALTH)), target: F.str('Target'),
                status: F.code(n('care-plan', 'goal-status'), 'Status', { default: 'proposed' }),
                dueOn: F.date('Due'), achievedOn: F.date('Achieved on') } },
        { name: n('care-plan', 'activity'), summary: 'A step of a care plan: who does what and when',
            purposes: ['care activities board', 'tasks of a care plan', 'scheduled follow-ups'],
            fields: { carePlan: F.ref(carePlan, 'Care plan', { required: true }), goal: F.ref(goal, 'For goal'),
                title: F.str('Activity', { required: true }), performer: F.str('Who'),
                status: F.code(n('care-plan', 'activity-status'), 'Status', { default: 'notStarted' }),
                scheduledOn: F.date('Scheduled'), progress: percent('Progress', { default: 0 }) } }
    ],
    data: [
        { binding: 'carePlans', dataset: n('care-plan', 'sample-care-plans'), model: carePlan, records: {
            mariaBp: { patient: 'maria', patientName: 'Maria Lopez', title: 'Blood pressure control',
                author: 'drOkafor',
                authorName: 'Dr. Grace Okafor', status: 'active', start: '2026-12-02', end: '2027-03-02' },
            jamesMeds: { patient: 'james', patientName: 'James Chen', title: 'Medication adherence',
                author: 'drOkafor', authorName: 'Dr. Grace Okafor', status: 'onHold', start: '2026-11-18' },
            amaraVax: { patient: 'amara', patientName: 'Amara Nwosu', title: 'Childhood vaccinations',
                author: 'drIvers', authorName: 'Dr. Paul Ivers', status: 'draft' }
        } },
        { binding: 'careGoals', dataset: n('care-plan', 'sample-goals'), model: goal, records: {
            g1: { carePlan: 'mariaBp', title: 'Reach the target reading', target: '130/85', status: 'active',
                dueOn: '2027-03-02' },
            g2: { carePlan: 'mariaBp', title: 'Walk 30 minutes five days a week', status: 'active', dueOn: '2027-01-15' },
            g3: { carePlan: 'jamesMeds', title: 'No missed doses for a month', status: 'proposed' }
        } },
        { binding: 'careActivities', dataset: n('care-plan', 'sample-activities'), model: n('care-plan', 'activity'),
            records: {
            a1: { carePlan: 'mariaBp', goal: 'g1', title: 'Home blood pressure readings', performer: 'Maria Lopez',
                status: 'inProgress', scheduledOn: '2026-12-03', progress: 20 },
            a2: { carePlan: 'mariaBp', goal: 'g2', title: 'Walking plan with physiotherapist', performer: 'Ken Sato',
                status: 'scheduled', scheduledOn: '2026-12-10', progress: 0 },
            a3: { carePlan: 'mariaBp', goal: 'g1', title: 'Follow-up visit', performer: 'Dr. Grace Okafor',
                status: 'notStarted', scheduledOn: '2027-01-06', progress: 0 },
            a4: { carePlan: 'jamesMeds', goal: 'g3', title: 'Pill organiser set up', performer: 'Lily Chen',
                status: 'completed', scheduledOn: '2026-11-20', progress: 100 }
        } }
    ],
    logic: [{ name: n('care-plan', 'logic'), needs: { carePlans: { model: carePlan }, careGoals: { model: goal },
        careActivities: { model: n('care-plan', 'activity') } }, units: rules({
        planFlow: statusFlow('carePlans', transitions(['draft', 'active', 'completed'],
            { active: ['onHold', 'revoked'], onHold: ['active', 'revoked'], draft: ['revoked'] })),
        goalFlow: statusFlow('careGoals', transitions(['proposed', 'active', 'achieved'],
            { proposed: ['cancelled'], active: ['cancelled'] })),
        activityFlow: statusFlow('careActivities', transitions(['notStarted', 'scheduled', 'inProgress', 'completed'],
            { notStarted: ['cancelled', 'inProgress'], scheduled: ['cancelled'], inProgress: ['cancelled'] })),
        ...datesOrdered('carePlans', 'start', 'end'),
        achievedOn: stampOn('careGoals', 'achieved', 'achievedOn'),
        completedIsFull: { when: { path: '$.data.careActivities.{id}.status', is: 'completed' },
            do: [{ command: 'set', target: '$.data.careActivities.{id}.progress', value: 100 }] }
    }) }],
    patterns: [
        { name: n('care-plan', 'care-plan-detail'), summary: 'One care plan: its purpose and period beside its goals and activities',
            purposes: ['care plan detail', 'goals and activities of a plan', 'review a care plan'],
            tree: { component: 'panel', '<-_title': '$.data.carePlans.mariaBp.title', layout: grid(3), children: {
                about: section('Plan', {
                    terms: terms('$.data.carePlans.mariaBp', { patientName: 'Patient', authorName: 'Author',
                        status: codedTerm('Status', PLAN_STATUS), start: 'Start', end: 'End' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'goals', children: {
                    goals: miniTable('$.data.careGoals', { title: 'Goal', target: 'Target',
                        status: ['Status', { options: options(GOAL_STATUS) }], dueOn: ['Due', { hideBelow: 'sm' }] },
                    { where: { carePlan: 'mariaBp' }, placement: { _tab: 'Goals' } }),
                    activities: miniTable('$.data.careActivities', { title: 'Activity', performer: 'Who',
                        scheduledOn: ['Scheduled', { hideBelow: 'sm' }], progress: ['Progress', { align: 'end' }] },
                    { where: { carePlan: 'mariaBp' }, placement: { _tab: 'Activities' } })
                } }
            } },
            params: { plan: path('$.data.carePlans.mariaBp', ['children.about.children.terms.<-record'], 'The care plan shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: team, notes' } } },
        { name: n('care-plan', 'activity-board'), summary: 'The activities of care plans in a column per status',
            purposes: ['care tasks board', 'what is scheduled for a patient', 'track care activities'],
            tree: { component: 'panel', _title: 'Care activities', children: {
                board: board('$.data.careActivities', 'status', ACTIVITY_STATUS,
                    { '<-_title': '$row.title', '<-_subtitle': '$row.performer' }, { labelField: 'title' }) } },
            params: { title: str('Care activities', ['_title'], 'The heading'),
                activities: path('$.data.careActivities', ['children.board.<-records'], 'The activities') },
            slots: {} },
        { name: n('care-plan', 'care-plan-list'), summary: 'Every care plan with its patient, author, period and status',
            purposes: ['list of care plans', 'active care plans', 'plans on hold'],
            ...tableScreen({ phone: 2, id: 'carePlans', title: 'Care plans', records: '$.data.carePlans',
                add: 'New care plan', cols: { title: 'Plan', status: coded('Status', 'status', PLAN_STATUS),
                    patientName: 'Patient', authorName: 'Author', start: 'Start', end: 'End' } }) }
    ]
});

// ---- claim
const CLAIM_STATUS = { draft: 'Draft', submitted: 'Submitted', adjudicated: 'Adjudicated', paid: 'Paid', denied: 'Denied' };
const SERVICE = { officeVisit: 'Office visit', labTest: 'Laboratory test', imaging: 'Imaging', procedure: 'Procedure',
    medication: 'Medication', vaccination: 'Vaccination' };
const claim_ = bundle('claim', {
    title: 'Claims',
    sources: ['HL7 FHIR R5 Claim and ClaimResponse (ideas)'],
    references: [
        { name: n('claim', 'claim-status'), summary: 'Where a claim to a payer is in its life', values: values(CLAIM_STATUS) },
        { name: n('claim', 'service-category'), summary: 'Kinds of service a claim line bills, as our own set',
            values: values(SERVICE) }
    ],
    models: [
        { name: claim, summary: 'A request to a payer to pay for care given to a patient: its lines, total and outcome',
            purposes: ['bill an insurer for care', 'claims to payers', 'denied claims', 'what the payer approved'],
            fields: { number: F.str('Number', { required: true }), patient: F.ref(patient, 'Patient', { required: true }),
                patientName: F.str('Patient name'), payer: F.ref(PARTY, 'Payer'), payerName: F.str('Payer name'),
                memberId: F.str('Member number', sensitive('Identifier: kept on the authority')),
                encounter: F.ref(encounter, 'Encounter'), diagnosis: F.str('Diagnosis', sensitive(HEALTH)),
                status: F.code(n('claim', 'claim-status'), 'Status', { default: 'draft' }),
                serviceDate: F.date('Service date'), submittedOn: F.date('Submitted on'), currency: currency(),
                total: money('Total', { default: 0 }), approved: money('Approved') },
            subtypes: {
                professional: { summary: 'Care by a practitioner', fields: { practitioner: F.ref(practitionerRole, 'Practitioner') } },
                institutional: { summary: 'A stay or service of a hospital or facility',
                    fields: { admittedOn: F.date('Admitted'), dischargedOn: F.date('Discharged') } },
                pharmacy: { summary: 'Medicines dispensed', fields: { prescription: F.str('Prescription') } }
            } },
        { name: n('claim', 'claim-line'), summary: 'A line of a claim: the service, how many and for how much',
            purposes: ['lines of a claim', 'services billed to a payer', 'charges per service'],
            fields: { claim: F.ref(claim, 'Claim', { required: true }),
                service: F.code(n('claim', 'service-category'), 'Service', { required: true }),
                description: F.str('Description'), serviceDate: F.date('Date'),
                quantity: F.num('Quantity', { default: 1, validators: { range: { min: 0 } } }),
                unitPrice: money('Unit price', { default: 0 }), amount: money('Amount', { default: 0 }) } }
    ],
    lenses: [{ name: n('claim', 'claim-to-invoice'),
        summary: 'A claim as a sales invoice to its payer: issued when submitted, paid with what the payer approved',
        from: claim, to: b('invoice', 'invoice'),
        operations: {
            status: { op: 'compute', field: 'status', expression:
                "$.status === 'paid' ? 'paid' : ($.status === 'draft' ? 'draft' : ($.status === 'denied' ? 'void' : 'issued'))" },
            paid: { op: 'compute', field: 'paid', expression: "$.status === 'paid' ? $.approved : 0" },
            balance: { op: 'compute', field: 'balance', expression: '$.total - $.paid' },
            issuedOn: { op: 'rename', field: 'submittedOn', to: 'issuedOn' },
            billTo: { op: 'rename', field: 'payer', to: 'billTo' },
            billToName: { op: 'rename', field: 'payerName', to: 'billToName' },
            dropPatient: { op: 'remove', field: 'patient' }, dropPatientName: { op: 'remove', field: 'patientName' },
            dropMember: { op: 'remove', field: 'memberId' }, dropEncounter: { op: 'remove', field: 'encounter' },
            dropDiagnosis: { op: 'remove', field: 'diagnosis' }, dropServiceDate: { op: 'remove', field: 'serviceDate' },
            dropApproved: { op: 'remove', field: 'approved' }, dropPractitioner: { op: 'remove', field: 'practitioner' },
            dropAdmitted: { op: 'remove', field: 'admittedOn' }, dropDischarged: { op: 'remove', field: 'dischargedOn' },
            dropPrescription: { op: 'remove', field: 'prescription' },
            sales: { op: 'compute', field: 'subtype', expression: "'salesInvoice'" } } }],
    data: [
        { binding: 'healthClaims', dataset: n('claim', 'sample-claims'), model: claim, records: {
            cl3001: { subtype: 'professional', number: 'CLM-3001', patient: 'maria', patientName: 'Maria Lopez',
                payerName: 'Bluewater Health Plan', encounter: 'e1',
                status: 'paid', serviceDate: '2026-11-04', submittedOn: '2026-11-05', currency: 'usd', total: 245,
                approved: 210, practitioner: 'drOkafor' },
            cl3002: { subtype: 'professional', number: 'CLM-3002', patient: 'james', patientName: 'James Chen',
                payerName: 'Meridian Care', encounter: 'e2', status: 'adjudicated',
                serviceDate: '2026-11-18', submittedOn: '2026-11-19', currency: 'usd', total: 95, approved: 80,
                practitioner: 'drOkafor' },
            cl3003: { subtype: 'pharmacy', number: 'CLM-3003', patient: 'maria', patientName: 'Maria Lopez',
                payerName: 'Bluewater Health Plan', status: 'submitted', serviceDate: '2026-12-02',
                submittedOn: '2026-12-03', currency: 'usd', total: 38.5, prescription: 'RX-77310' },
            cl3004: { subtype: 'institutional', number: 'CLM-3004', patient: 'tom', patientName: 'Tom Becker',
                payerName: 'Meridian Care', status: 'denied', serviceDate: '2026-11-21', submittedOn: '2026-11-24',
                currency: 'usd', total: 1840, admittedOn: '2026-11-21', dischargedOn: '2026-11-22' },
            cl3005: { subtype: 'professional', number: 'CLM-3005', patient: 'amara', patientName: 'Amara Nwosu',
                payerName: 'Bluewater Health Plan', status: 'draft', serviceDate: '2026-12-09', currency: 'usd', total: 60 }
        } },
        { binding: 'healthClaimLines', dataset: n('claim', 'sample-claim-lines'), model: n('claim', 'claim-line'), records: {
            cl3001visit: { claim: 'cl3001', service: 'officeVisit', description: 'Check-up, established patient',
                serviceDate: '2026-11-04', quantity: 1, unitPrice: 180, amount: 180 },
            cl3001lab: { claim: 'cl3001', service: 'labTest', description: 'Lipid panel', serviceDate: '2026-11-04',
                quantity: 1, unitPrice: 65, amount: 65 },
            cl3002visit: { claim: 'cl3002', service: 'officeVisit', description: 'Video visit', serviceDate: '2026-11-18',
                quantity: 1, unitPrice: 95, amount: 95 },
            cl3003med: { claim: 'cl3003', service: 'medication', description: 'Blood pressure tablets, 30 days',
                serviceDate: '2026-12-02', quantity: 1, unitPrice: 38.5, amount: 38.5 },
            cl3004stay: { claim: 'cl3004', service: 'procedure', description: 'Overnight observation', serviceDate: '2026-11-21',
                quantity: 1, unitPrice: 1450, amount: 1450 },
            cl3004img: { claim: 'cl3004', service: 'imaging', description: 'Chest X-ray', serviceDate: '2026-11-21',
                quantity: 1, unitPrice: 390, amount: 390 },
            cl3005vax: { claim: 'cl3005', service: 'vaccination', description: 'Childhood vaccine dose',
                serviceDate: '2026-12-09', quantity: 2, unitPrice: 30, amount: 60 }
        } }
    ],
    logic: [{ name: n('claim', 'logic'), needs: { healthClaims: { model: claim },
        healthClaimLines: { model: n('claim', 'claim-line') } }, units: rules({
        claimFlow: statusFlow('healthClaims', transitions(['draft', 'submitted', 'adjudicated', 'paid'],
            { submitted: ['denied'], adjudicated: ['denied'] })),
        numberUnique: unique('healthClaims', 'number', 'healthClaims: the claim number is taken'),
        submittedOn: stampOn('healthClaims', 'submitted', 'submittedOn'),
        ...keep('healthClaimLines', 'amount',
            'round(coalesce($.data.healthClaimLines.{id}.quantity, 0) * coalesce($.data.healthClaimLines.{id}.unitPrice, 0), 2)',
            ['quantity', 'unitPrice']),
        ...sumInto('healthClaims', 'total', 'healthClaimLines', 'amount', 'claim'),
        approvedWithinTotal: { when: { path: '$.data.healthClaims.{id}.approved',
            if: '$trigger !== undefined && $trigger > $.data.healthClaims.{id}.total' },
            do: [{ command: 'reject' }] }
    }) }],
    patterns: [
        { name: n('claim', 'claim-list'), summary: 'Every claim with its patient, payer, total and status',
            purposes: ['list of claims', 'claims by payer', 'claims waiting on the payer'],
            ...tableScreen({ phone: 2, id: 'healthClaims', title: 'Claims', records: '$.data.healthClaims',
                add: 'New claim', cols: { number: 'Claim', status: coded('Status', 'status', CLAIM_STATUS),
                    patientName: 'Patient', payerName: 'Payer', total: usd('Total', 'total'),
                    approved: usd('Approved', 'approved'), submittedOn: 'Submitted' } }) },
        { name: n('claim', 'claim-detail'), summary: 'One claim: where it is in its life beside its lines and amounts',
            purposes: ['claim detail with lines', 'track a claim', 'what a claim billed'],
            tree: { component: 'panel', '<-_title': '$.data.healthClaims.cl3001.number', layout: grid(3), children: {
                progress: section('Progress', { steps: stepper({ draft: 'Draft', submitted: 'Submitted',
                    adjudicated: 'Adjudicated', paid: 'Paid' }, 'paid', ['draft', 'submitted', 'adjudicated']) }),
                body: section('Claim', {
                    terms: terms('$.data.healthClaims.cl3001', { patientName: 'Patient', payerName: 'Payer',
                        serviceDate: 'Service date', total: ['Total', { format: 'currency', currency: 'USD' }],
                        approved: ['Approved', { format: 'currency', currency: 'USD' }] }),
                    lines: miniTable('$.data.healthClaimLines', { description: 'Service',
                        quantity: ['Qty', { align: 'end' }],
                        amount: ['Amount', { align: 'end', format: 'currency', currency: 'USD' }] }, { where: { claim: 'cl3001' } })
                }, { placement: { span: 2 } })
            } },
            params: { claim: path('$.data.healthClaims.cl3001', ['children.body.children.terms.<-record'], 'The claim shown'),
                lines: path('$.data.healthClaimLines', ['children.body.children.lines.<-items'], 'Its lines') },
            slots: {} },
        { name: n('claim', 'claims-overview'), summary: 'Claimed and approved amounts per claim, with headline totals',
            purposes: ['claims dashboard', 'claimed against approved', 'revenue from payers'],
            tree: { component: 'panel', _title: 'Claims overview', children: {
                totals: stats({ open: stat('Open claims', 2), denied: stat('Denied', 1),
                    approved: stat('Approved', 290, { format: 'currency', currency: 'USD' }) }),
                chart: section('Claimed and approved', { chart: chart('bar', '$.data.healthClaims', 'number',
                    { total: 'Claimed', approved: 'Approved' }, { format: 'currency', currency: 'USD' }) })
            } },
            params: { title: str('Claims overview', ['_title'], 'The heading'),
                claims: path('$.data.healthClaims', ['children.chart.children.chart.<-records'], 'The claims') },
            slots: {} }
    ]
});

export const bundles = [patient_, encounter_, carePlan_, claim_];
