// The `science.social` vertical (statenet-library.md, "Science verticals"): social surveys fielded in waves with their
// response rates, questionnaires of ordered questions and response options, respondents under a pseudonymous id with
// their answers, and the coding of open answers against a codebook. The terms follow DDI Lifecycle and the AAPOR
// standard definitions (ideas). A respondent's identity and contact details and free-text answers are sensitive.
import { vertical, s, F, values, PARTY, rules, ok, grid, section, terms, options, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, keep, unique, stampOn, notAbove, percent, stat, stats, coded, codedTerm, chart, board,
    calendar, miniTable, sumInto } from './shared.mjs';

const { n, bundle } = vertical('social');
const socialSurvey = n('social-survey', 'survey');
const wave = n('social-survey', 'wave');
const questionnaire = n('questionnaire', 'questionnaire');
const question = n('questionnaire', 'question');
const respondent = n('respondent', 'respondent');
const response = n('respondent', 'response');
const scheme = n('coding', 'coding-scheme');
const code = n('coding', 'code');
const sensitive = (description) => ({ sensitive: true, description });
const IDENTITY = 'Identity of a respondent: kept on the authority, never in the survey data';
const FREE_TEXT = 'Free text that may name people: kept on the authority';

// ---- socialSurvey
const MODE = { online: 'Online', telephone: 'Telephone', faceToFace: 'Face to face', postal: 'Postal',
    mixed: 'Mixed mode' };
const SURVEY_STATUS = { design: 'Design', fielding: 'In the field', closed: 'Closed', archived: 'Archived' };
const WAVE_STATUS = { planned: 'Planned', inField: 'In the field', closed: 'Closed' };
const socialSurvey_ = bundle('socialSurvey', {
    title: 'Social surveys',
    sources: ['DDI Lifecycle study unit, universe and data collection (ideas)',
        'AAPOR standard definitions of response rates (ideas)'],
    references: [
        { name: n('social-survey', 'survey-mode'), summary: 'How a survey reaches its respondents', values: values(MODE) },
        { name: n('social-survey', 'survey-status'), summary: 'Where a survey is in its life', values: values(SURVEY_STATUS) },
        { name: n('social-survey', 'wave-status'), summary: 'Whether a wave is in the field', values: values(WAVE_STATUS) }
    ],
    models: [
        { name: socialSurvey, summary: 'A social survey: the population it studies, its mode and its waves',
            purposes: ['surveys we run', 'panel survey with waves', 'survey population and mode', 'longitudinal study'],
            fields: { title: F.str('Title', { required: true }), population: F.str('Population', { required: true }),
                sampleFrame: F.str('Sample frame'), mode: F.code(n('social-survey', 'survey-mode'), 'Mode'),
                plannedWaves: F.int('Planned waves', { validators: { range: { min: 1 } } }),
                investigation: F.ref(s('investigation', 'investigation'), 'Investigation'), lead: F.str('Lead'),
                status: F.code(n('social-survey', 'survey-status'), 'Status', { default: 'design' }),
                startDate: F.date('Start'), completes: F.int('Completes, all waves', { default: 0,
                    description: 'The sum of its waves’ completes, kept by the logic' }) } },
        { name: wave, summary: 'A wave of a survey: its field dates, cases issued, completes and response rate',
            purposes: ['survey waves', 'fieldwork dates', 'response rate by wave', 'completes per wave'],
            fields: { survey: F.ref(socialSurvey, 'Survey', { required: true }), label: F.str('Wave', { required: true }),
                fieldStart: F.date('Field opens'), fieldEnd: F.date('Field closes'),
                issued: F.int('Cases issued', { default: 0, validators: { range: { min: 0 } } }),
                completes: F.int('Completes', { default: 0, validators: { range: { min: 0 } } }),
                responseRate: percent('Response rate %', { description: 'Completes over cases issued, kept by the logic' }),
                status: F.code(n('social-survey', 'wave-status'), 'Status', { default: 'planned' }) } }
    ],
    data: [
        { binding: 'socialSurveys', dataset: n('social-survey', 'sample-surveys'), model: socialSurvey, records: {
            commLife: { title: 'Community Life Panel', population: 'Adults 16 and over living in the city region',
                sampleFrame: 'Postcode address file', mode: 'mixed', plannedWaves: 4, lead: 'Dr. Priya Natarajan',
                status: 'fielding', startDate: '2025-05-01', completes: 6230 },
            youthVoice: { title: 'Youth Voice Survey', population: 'Pupils aged 11 to 18 in partner schools',
                sampleFrame: 'School rolls', mode: 'online', plannedWaves: 2, lead: 'Dr. Owen Hale', status: 'closed',
                startDate: '2025-02-03' },
            workTime: { title: 'Working Time and Wellbeing', population: 'Employed adults in the national panel',
                sampleFrame: 'Probability web panel', mode: 'online', plannedWaves: 3, lead: 'Dr. Priya Natarajan',
                status: 'design', startDate: '2027-01-11' }
        } },
        { binding: 'surveyWaves', dataset: n('social-survey', 'sample-waves'), model: wave, records: {
            cl1: { survey: 'commLife', label: 'Wave 1', fieldStart: '2025-05-01', fieldEnd: '2025-07-31', issued: 4200,
                completes: 2310, responseRate: 55, status: 'closed' },
            cl2: { survey: 'commLife', label: 'Wave 2', fieldStart: '2025-11-03', fieldEnd: '2026-01-30', issued: 2310,
                completes: 1802, responseRate: 78, status: 'closed' },
            cl3: { survey: 'commLife', label: 'Wave 3', fieldStart: '2026-05-04', fieldEnd: '2026-07-31', issued: 1802,
                completes: 1478, responseRate: 82, status: 'closed' },
            cl4: { survey: 'commLife', label: 'Wave 4', fieldStart: '2026-11-02', fieldEnd: '2027-01-29', issued: 1478,
                completes: 640, responseRate: 43.3, status: 'inField' }
        } }
    ],
    logic: [{ name: n('social-survey', 'logic'), needs: { socialSurveys: { model: socialSurvey },
        surveyWaves: { model: wave } }, units: rules({
        surveyFlow: statusFlow('socialSurveys', transitions(['design', 'fielding', 'closed', 'archived'])),
        waveFlow: statusFlow('surveyWaves', transitions(['planned', 'inField', 'closed'])),
        ...datesOrdered('surveyWaves', 'fieldStart', 'fieldEnd'),
        ...keep('surveyWaves', 'responseRate',
            'round($.data.surveyWaves.{id}.completes / $.data.surveyWaves.{id}.issued * 100, 1)', ['completes', 'issued'],
            '$.data.surveyWaves.{id}.issued > 0'),
        ...sumInto('socialSurveys', 'completes', 'surveyWaves', 'completes', 'survey'),
        completesNotAboveIssued: notAbove('surveyWaves', 'completes', 'issued',
            'surveyWaves: completes are not more than the cases issued')
    }) }],
    patterns: [
        { name: n('social-survey', 'survey-list'), summary: 'Every survey with its population, mode, waves and status',
            purposes: ['list of surveys', 'surveys in the field', 'surveys by mode'],
            ...tableScreen({ phone: 2, id: 'socialSurveys', title: 'Surveys', records: '$.data.socialSurveys',
                add: 'New survey', cols: { title: 'Survey', status: coded('Status', 'status', SURVEY_STATUS),
                    population: 'Population', mode: coded('Mode', 'mode', MODE),
                    plannedWaves: ['Waves', 'plannedWaves', { align: 'end' }], lead: 'Lead' } }) },
        { name: n('social-survey', 'survey-detail'), summary: 'One survey: its design beside its waves',
            purposes: ['survey detail', 'waves of a survey', 'survey design record'],
            tree: { component: 'panel', '<-_title': '$.data.socialSurveys.commLife.title', layout: grid(3), children: {
                about: section('Survey', { terms: terms('$.data.socialSurveys.commLife', { population: 'Population',
                    sampleFrame: 'Sample frame', mode: codedTerm('Mode', MODE), plannedWaves: 'Planned waves',
                    lead: 'Lead', status: codedTerm('Status', SURVEY_STATUS), startDate: 'Start',
                    completes: ['Completes, all waves', { format: 'number' }] }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'waves', children: {
                    waves: miniTable('$.data.surveyWaves', { label: 'Wave', fieldStart: 'Opens', fieldEnd: 'Closes',
                        completes: ['Completes', { align: 'end' }], responseRate: ['Rate %', { align: 'end' }] },
                    { where: { survey: 'commLife' }, placement: { _tab: 'Waves' } })
                } }
            } },
            params: { survey: path('$.data.socialSurveys.commLife', ['children.about.children.terms.<-record'],
                'The survey shown'),
                waves: path('$.data.surveyWaves', ['children.tabs.children.waves.<-items'], 'Its waves') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: questionnaires, codebooks' } } },
        { name: n('social-survey', 'response-rates'), summary: 'Response rate of each wave as bars, with the totals',
            purposes: ['response rate chart', 'attrition across waves', 'fieldwork progress'],
            tree: { component: 'panel', _title: 'Response rates', children: {
                totals: stats({ issued: stat('Issued, wave 1', 4200, { format: 'number' }),
                    completes: stat('Completes, all waves', 6230, { format: 'number' }),
                    rate: stat('Latest closed wave', 82, { format: 'percent' }), waves: stat('Waves', 4) }),
                chart: chart('bar', '$.data.surveyWaves', 'label', { responseRate: 'Response rate %' },
                    { _title: 'Response rate by wave', legend: 'none' }),
                table: miniTable('$.data.surveyWaves', { label: 'Wave', issued: ['Issued', { align: 'end' }],
                    completes: ['Completes', { align: 'end' }], status: ['Status', { options: options(WAVE_STATUS),
                        hideBelow: 'sm' }] })
            } },
            params: { title: str('Response rates', ['_title'], 'The heading'),
                waves: path('$.data.surveyWaves', ['children.chart.<-records', 'children.table.<-items'], 'The waves') },
            slots: {} },
        { name: n('social-survey', 'fieldwork-calendar'), summary: 'Waves on a timeline from field opening to closing',
            purposes: ['fieldwork calendar', 'when each wave is in the field', 'survey timeline'],
            tree: { component: 'panel', _title: 'Fieldwork', children: {
                calendar: calendar('$.data.surveyWaves', 'fieldStart', 'label', '2025-05-01', { view: 'timeline',
                    scale: 'month', endField: 'fieldEnd' }) } },
            params: { title: str('Fieldwork', ['_title'], 'The heading'),
                waves: path('$.data.surveyWaves', ['children.calendar.<-records'], 'The waves') },
            slots: {} }
    ]
});

// ---- questionnaire
const QUESTION_TYPE = { singleChoice: 'Single choice', multipleChoice: 'Multiple choice', scale: 'Rating scale',
    numeric: 'Number', openText: 'Open text' };
const QUESTIONNAIRE_STATUS = { draft: 'Draft', piloting: 'Piloting', approved: 'Approved', retired: 'Retired' };
const questionnaire_ = bundle('questionnaire', {
    title: 'Questionnaires',
    sources: ['DDI Lifecycle questionnaire, question item and code list (ideas)', 'SKOS for response categories (ideas)'],
    references: [
        { name: n('questionnaire', 'question-type'), summary: 'Kinds of survey question', values: values(QUESTION_TYPE) },
        { name: n('questionnaire', 'questionnaire-status'), summary: 'Where a questionnaire is in its life',
            values: values(QUESTIONNAIRE_STATUS) }
    ],
    models: [
        { name: questionnaire, summary: 'A questionnaire of a survey: its version, language and status',
            purposes: ['questionnaires of a survey', 'questionnaire versions', 'approved instrument'],
            fields: { survey: F.ref(socialSurvey, 'Survey'), title: F.str('Title', { required: true }),
                version: F.str('Version'), language: F.str('Language', { default: 'en' }),
                status: F.code(n('questionnaire', 'questionnaire-status'), 'Status', { default: 'draft' }),
                approvedOn: F.date('Approved') } },
        { name: question, summary: 'A question of a questionnaire: its variable name, wording, type and order',
            purposes: ['survey questions', 'question wording', 'variable names', 'question order and routing'],
            fields: { questionnaire: F.ref(questionnaire, 'Questionnaire', { required: true }),
                order: F.int('Order', { required: true, validators: { range: { min: 1 } } }),
                variable: F.str('Variable', { required: true, validators: { pattern: '^[a-z][a-zA-Z0-9]*$' } }),
                text: F.str('Wording', { required: true }),
                type: F.code(n('questionnaire', 'question-type'), 'Type', { required: true }),
                required: F.bool('Required', { default: false }), routing: F.str('Routing') } },
        { name: n('questionnaire', 'response-option'), summary: 'An answer a closed question offers, with its value',
            purposes: ['response options', 'answer categories and values', 'code list of a question'],
            fields: { question: F.ref(question, 'Question', { required: true }), variable: F.str('Variable'),
                order: F.int('Order', { required: true }), label: F.str('Label', { required: true }),
                value: F.int('Value'), missing: F.bool('Missing value', { default: false }) } }
    ],
    data: [
        { binding: 'questionnaires', dataset: n('questionnaire', 'sample-questionnaires'), model: questionnaire, records: {
            clW4: { survey: 'commLife', title: 'Community Life, wave 4', version: '4.0', language: 'en',
                status: 'approved', approvedOn: '2026-10-12' },
            clW4cy: { survey: 'commLife', title: 'Community Life, wave 4 (Welsh)', version: '4.0', language: 'cy',
                status: 'piloting' }
        } },
        { binding: 'questions', dataset: n('questionnaire', 'sample-questions'), model: question, records: {
            trustNeighbours: { questionnaire: 'clW4', order: 1, variable: 'trustNeighbours',
                text: 'How much do you trust the people in your neighbourhood?', type: 'scale', required: true },
            volunteered: { questionnaire: 'clW4', order: 2, variable: 'volunteered',
                text: 'In the last 12 months, have you given unpaid help to a group or club?', type: 'singleChoice',
                required: true },
            hoursHelped: { questionnaire: 'clW4', order: 3, variable: 'hoursHelped',
                text: 'About how many hours did you give in the last four weeks?', type: 'numeric',
                routing: 'Asked if volunteered is yes' },
            areaChange: { questionnaire: 'clW4', order: 4, variable: 'areaChange',
                text: 'What one thing would most improve your area?', type: 'openText' }
        } },
        { binding: 'responseOptions', dataset: n('questionnaire', 'sample-response-options'),
            model: n('questionnaire', 'response-option'), records: {
                tnLot: { question: 'trustNeighbours', variable: 'trustNeighbours', order: 1, label: 'A lot', value: 4 },
                tnSome: { question: 'trustNeighbours', variable: 'trustNeighbours', order: 2, label: 'Some', value: 3 },
                tnLittle: { question: 'trustNeighbours', variable: 'trustNeighbours', order: 3, label: 'A little',
                    value: 2 },
                tnNone: { question: 'trustNeighbours', variable: 'trustNeighbours', order: 4, label: 'Not at all',
                    value: 1 },
                tnDk: { question: 'trustNeighbours', variable: 'trustNeighbours', order: 5, label: 'Don’t know',
                    value: -8, missing: true },
                volYes: { question: 'volunteered', variable: 'volunteered', order: 1, label: 'Yes', value: 1 },
                volNo: { question: 'volunteered', variable: 'volunteered', order: 2, label: 'No', value: 2 }
            } }
    ],
    logic: [{ name: n('questionnaire', 'logic'), needs: { questionnaires: { model: questionnaire },
        questions: { model: question } }, units: rules({
        questionnaireFlow: statusFlow('questionnaires', transitions(['draft', 'piloting', 'approved', 'retired'],
            { piloting: ['draft'] })),
        approvedOn: stampOn('questionnaires', 'approved', 'approvedOn'),
        variableUnique: unique('questions', 'variable', 'questions: a question with that variable name exists')
    }) }],
    components: [{ name: n('questionnaire', 'question-card'),
        summary: 'A survey question on a card: its wording and variable name, with its type and whether it is required',
        category: 'content', purposes: ['survey question card', 'question wording at a glance', 'questionnaire item preview'],
        tree: { component: 'card', padding: 'sm', _title: 'How much do you trust the people in your neighbourhood?',
            _subtitle: 'trustNeighbours', children: {
                terms: { component: 'descriptionList', columns: 2, items: {
                    type: { _term: 'Type', field: 'type', options: options(QUESTION_TYPE) },
                    required: { _term: 'Required', field: 'required' } } } } },
        exposes: [{ path: '_title', description: 'The wording' }, { path: '_subtitle', description: 'The variable name' },
            { path: 'children.terms.record', description: 'The question the terms read' }] }],
    patterns: [
        { name: n('questionnaire', 'question-list'), summary: 'The questions of a questionnaire in order with their type',
            purposes: ['question list', 'questionnaire contents', 'variables and wording'],
            ...tableScreen({ phone: 2, id: 'questions', title: 'Questions', records: '$.data.questions',
                add: 'New question', cols: { variable: 'Variable', text: 'Wording',
                    order: ['Order', 'order', { align: 'end' }], type: coded('Type', 'type', QUESTION_TYPE),
                    routing: 'Routing' } }) },
        { name: n('questionnaire', 'questionnaire-builder'), summary: 'A questionnaire’s questions beside a form to add one',
            purposes: ['questionnaire builder', 'write survey questions', 'add a question to a questionnaire'],
            tree: { component: 'panel', _title: 'Builder', layout: grid(3), children: {
                questions: section('Questions', { list: { component: 'list', divided: true, '<-items': '$.data.questions',
                    row: { component: n('questionnaire', 'question-card'), '<-_title': '$row.text',
                        '<-_subtitle': '$row.variable', children: { terms: { '<-record': '$row' } } } } },
                { placement: { span: 2 } }),
                add: section('New question', { form: { component: 'form', children: {
                    variable: { component: 'textField', _label: 'Variable', required: true },
                    text: { component: 'textField', _label: 'Wording', required: true },
                    type: { component: 'selectField', _label: 'Type', value: 'singleChoice', options: options(QUESTION_TYPE) },
                    required: { component: 'switchField', _label: 'Required' }
                }, actions: ok('Add question') } })
            } },
            params: { title: str('Builder', ['_title'], 'The heading'),
                questions: path('$.data.questions', ['children.questions.children.list.<-items'], 'The questions') },
            slots: {} },
        { name: n('questionnaire', 'questionnaire-detail'), summary: 'One questionnaire: its version beside questions and options',
            purposes: ['questionnaire detail', 'answer options of each question', 'instrument record'],
            tree: { component: 'panel', '<-_title': '$.data.questionnaires.clW4.title', layout: grid(3), children: {
                about: section('Questionnaire', { terms: terms('$.data.questionnaires.clW4', { version: 'Version',
                    language: 'Language', status: codedTerm('Status', QUESTIONNAIRE_STATUS), approvedOn: 'Approved' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'questions', children: {
                    questions: miniTable('$.data.questions', { variable: 'Variable', text: 'Wording',
                        type: ['Type', { options: options(QUESTION_TYPE), hideBelow: 'sm' }] },
                    { where: { questionnaire: 'clW4' }, placement: { _tab: 'Questions' } }),
                    options: miniTable('$.data.responseOptions', { variable: 'Variable', label: 'Label',
                        value: ['Value', { align: 'end' }] }, { placement: { _tab: 'Options' } })
                } }
            } },
            params: { questionnaire: path('$.data.questionnaires.clW4', ['children.about.children.terms.<-record'],
                'The questionnaire shown') },
            slots: {} }
    ]
});

// ---- respondent
const AGE_BAND = { age16to24: '16 to 24', age25to44: '25 to 44', age45to64: '45 to 64', age65plus: '65 and over' };
const GENDER = { woman: 'Woman', man: 'Man', nonBinary: 'Non-binary', selfDescribed: 'Self-described',
    preferNot: 'Prefer not to say' };
const RESPONDENT_STATUS = { invited: 'Invited', started: 'Started', completed: 'Completed', refused: 'Refused',
    ineligible: 'Ineligible' };
const respondent_ = bundle('respondent', {
    title: 'Respondents and responses',
    sources: ['DDI Lifecycle respondent and data record (ideas)', 'AAPOR final disposition codes (ideas)',
        'UK ONS harmonised standards for age and sex (ideas)'],
    references: [
        { name: n('respondent', 'age-band'), summary: 'Age bands a respondent is grouped in', values: values(AGE_BAND) },
        { name: n('respondent', 'gender'), summary: 'Gender as a respondent gives it', values: values(GENDER) },
        { name: n('respondent', 'respondent-status'), summary: 'Where a respondent is in a wave',
            values: values(RESPONDENT_STATUS) }
    ],
    models: [
        { name: respondent, summary: 'A respondent by pseudonymous id: demographics as codes, identity kept apart',
            purposes: ['survey respondents', 'sample by age and gender', 'who completed the survey', 'panel members'],
            fields: { respondentCode: F.str('Respondent id', { required: true }),
                survey: F.ref(socialSurvey, 'Survey', { required: true }), wave: F.ref(wave, 'Wave'),
                ageBand: F.code(n('respondent', 'age-band'), 'Age band'), gender: F.code(n('respondent', 'gender'), 'Gender'),
                region: F.str('Region'), weight: F.num('Weight', { validators: { range: { min: 0 } } }),
                status: F.code(n('respondent', 'respondent-status'), 'Status', { default: 'invited' }),
                completedOn: F.date('Completed'), fullName: F.str('Full name', sensitive(IDENTITY)),
                email: F.str('Email', sensitive(IDENTITY)), address: F.str('Address', sensitive(IDENTITY)) } },
        { name: response, summary: 'A respondent’s answer to a question: the option, number or words given',
            purposes: ['survey answers', 'responses to a question', 'open answers to code'],
            fields: { respondent: F.ref(respondent, 'Respondent', { required: true }), respondentCode: F.str('Respondent id'),
                question: F.ref(question, 'Question', { required: true }), variable: F.str('Variable'),
                option: F.ref(n('questionnaire', 'response-option'), 'Option'), value: F.num('Value'),
                text: F.str('Answer in words', sensitive(FREE_TEXT)), answeredAt: F.dt('Answered') } },
        { name: n('respondent', 'response-summary'),
            summary: 'A response joined with its question, option and respondent: the wording and the answer chosen, no free text',
            purposes: ['answers with their question', 'responses by question wording', 'what each respondent chose'],
            composes: { response: { model: response, dataset: n('respondent', 'sample-responses') },
                question: { model: question, dataset: n('questionnaire', 'sample-questions'), join: 'response.question' },
                option: { model: n('questionnaire', 'response-option'), dataset: n('questionnaire', 'sample-response-options'),
                    join: 'response.option' },
                respondent: { model: respondent, dataset: n('respondent', 'sample-respondents'), join: 'response.respondent' } },
            fields: { respondentCode: { ...F.str('Respondent id'), from: 'respondent.respondentCode' },
                variable: { ...F.str('Variable'), from: 'question.variable' },
                wording: { ...F.str('Question'), from: 'question.text' },
                questionType: { ...F.code(n('questionnaire', 'question-type'), 'Type'), from: 'question.type' },
                optionLabel: { ...F.str('Answer'), from: 'option.label' }, value: { ...F.num('Value'), from: 'response.value' },
                answeredAt: { ...F.dt('Answered'), from: 'response.answeredAt' } } }
    ],
    lenses: [{ name: n('respondent', 'respondent-to-party'),
        summary: 'A respondent as a party known only by its pseudonymous id, with no personal values',
        from: respondent, to: PARTY,
        operations: { name: { op: 'rename', field: 'respondentCode', to: 'displayName' },
            note: { op: 'add', field: 'note', default: 'Survey respondent' },
            dropSurvey: { op: 'remove', field: 'survey' }, dropWave: { op: 'remove', field: 'wave' },
            dropAge: { op: 'remove', field: 'ageBand' }, dropGender: { op: 'remove', field: 'gender' },
            dropRegion: { op: 'remove', field: 'region' }, dropWeight: { op: 'remove', field: 'weight' },
            dropStatus: { op: 'remove', field: 'status' }, dropCompleted: { op: 'remove', field: 'completedOn' },
            dropName: { op: 'remove', field: 'fullName' }, dropEmail: { op: 'remove', field: 'email' },
            dropAddress: { op: 'remove', field: 'address' } } }],
    data: [
        { binding: 'respondents', dataset: n('respondent', 'sample-respondents'), model: respondent, records: {
            r10442: { respondentCode: 'CL-10442', survey: 'commLife', wave: 'cl4', ageBand: 'age25to44', gender: 'woman',
                region: 'North', weight: 1.12, status: 'completed', completedOn: '2026-11-09' },
            r10587: { respondentCode: 'CL-10587', survey: 'commLife', wave: 'cl4', ageBand: 'age65plus', gender: 'man',
                region: 'East', weight: 0.87, status: 'completed', completedOn: '2026-11-15' },
            r11023: { respondentCode: 'CL-11023', survey: 'commLife', wave: 'cl4', ageBand: 'age16to24',
                gender: 'nonBinary', region: 'Central', weight: 1.41, status: 'started' },
            r11290: { respondentCode: 'CL-11290', survey: 'commLife', wave: 'cl4', ageBand: 'age45to64',
                gender: 'woman', region: 'North', weight: 0.95, status: 'invited' }
        } },
        { binding: 'surveyResponses', dataset: n('respondent', 'sample-responses'), model: response, records: {
            a1: { respondent: 'r10442', respondentCode: 'CL-10442', question: 'trustNeighbours',
                variable: 'trustNeighbours', option: 'tnSome', value: 3, answeredAt: '2026-11-09T19:02:00Z' },
            a2: { respondent: 'r10442', respondentCode: 'CL-10442', question: 'areaChange', variable: 'areaChange',
                answeredAt: '2026-11-09T19:06:00Z' },
            a3: { respondent: 'r10587', respondentCode: 'CL-10587', question: 'volunteered', variable: 'volunteered',
                option: 'volYes', value: 1, answeredAt: '2026-11-15T10:20:00Z' },
            a4: { respondent: 'r10587', respondentCode: 'CL-10587', question: 'hoursHelped', variable: 'hoursHelped',
                value: 12, answeredAt: '2026-11-15T10:21:00Z' },
            a5: { respondent: 'r10587', respondentCode: 'CL-10587', question: 'areaChange', variable: 'areaChange',
                answeredAt: '2026-11-15T10:24:00Z' }
        } }
    ],
    logic: [{ name: n('respondent', 'logic'), needs: { respondents: { model: respondent } }, units: rules({
        respondentFlow: statusFlow('respondents', transitions(['invited', 'started', 'completed'],
            { invited: ['refused', 'ineligible'], started: ['refused'] })),
        codeUnique: unique('respondents', 'respondentCode', 'respondents: the respondent id is taken'),
        completedOn: stampOn('respondents', 'completed', 'completedOn')
    }) }],
    patterns: [
        { name: n('respondent', 'respondent-list'), summary: 'Every respondent by id with demographics and status',
            purposes: ['respondent list', 'sample by demographics', 'who has completed'],
            ...tableScreen({ phone: 2, id: 'respondents', title: 'Respondents', records: '$.data.respondents',
                add: 'Add respondent', cols: { respondentCode: 'Respondent id',
                    status: coded('Status', 'status', RESPONDENT_STATUS), ageBand: coded('Age', 'ageBand', AGE_BAND),
                    gender: coded('Gender', 'gender', GENDER), region: 'Region',
                    weight: ['Weight', 'weight', { align: 'end' }] } }) },
        { name: n('respondent', 'respondent-detail'), summary: 'One respondent by id: demographics beside their answers',
            purposes: ['respondent record', 'answers of a respondent', 'case view'],
            tree: { component: 'panel', '<-_title': '$.data.respondents.r10442.respondentCode', layout: grid(3), children: {
                about: section('Respondent', { terms: terms('$.data.respondents.r10442', {
                    ageBand: codedTerm('Age band', AGE_BAND), gender: codedTerm('Gender', GENDER), region: 'Region',
                    weight: 'Weight', status: codedTerm('Status', RESPONDENT_STATUS), completedOn: 'Completed' }) }),
                answers: section('Answers', { table: miniTable('$.data.surveyResponses', { variable: 'Question',
                    value: ['Value', { align: 'end' }], answeredAt: ['Answered', { hideBelow: 'sm' }] },
                    { where: { respondent: 'r10442' } }) },
                { placement: { span: 2 } })
            } },
            params: { respondent: path('$.data.respondents.r10442', ['children.about.children.terms.<-record'],
                'The respondent shown'),
                answers: path('$.data.surveyResponses', ['children.answers.children.table.<-items'], 'Their answers') },
            slots: {} },
        { name: n('respondent', 'fieldwork-board'), summary: 'Respondents of a wave in a column per status',
            purposes: ['fieldwork progress board', 'respondents to chase', 'cases by disposition'],
            tree: { component: 'panel', _title: 'Fieldwork', children: {
                totals: stats({ completed: stat('Completed', 2), started: stat('Started', 1), invited: stat('Invited', 1) }),
                board: board('$.data.respondents', 'status', RESPONDENT_STATUS, { '<-_title': '$row.respondentCode',
                    '<-_subtitle': '$row.region' }, { labelField: 'respondentCode' }) } },
            params: { title: str('Fieldwork', ['_title'], 'The heading'),
                respondents: path('$.data.respondents', ['children.board.<-records'], 'The respondents') },
            slots: {} }
    ]
});

// ---- coding
const SCHEME_STATUS = { draft: 'Draft', inUse: 'In use', frozen: 'Frozen' };
const SEGMENT_STATUS = { proposed: 'Proposed', agreed: 'Agreed', disputed: 'Disputed' };
const coding_ = bundle('coding', {
    title: 'Coding of open answers',
    sources: ['DDI Lifecycle category scheme and code list (ideas)', 'SKOS concept scheme and broader (ideas)',
        'Qualitative coding practice: codebook, segment, intercoder agreement (ideas)'],
    references: [
        { name: n('coding', 'scheme-status'), summary: 'Whether a coding scheme may still change',
            values: values(SCHEME_STATUS) },
        { name: n('coding', 'segment-status'), summary: 'Whether coders agree on a coded segment',
            values: values(SEGMENT_STATUS) }
    ],
    models: [
        { name: scheme, summary: 'A coding scheme for open answers: its name, version and status',
            purposes: ['codebook', 'coding frame for open questions', 'coding scheme versions'],
            fields: { name: F.str('Name', { required: true }), survey: F.ref(socialSurvey, 'Survey'),
                question: F.ref(question, 'Question'), version: F.str('Version'), description: F.str('Description'),
                status: F.code(n('coding', 'scheme-status'), 'Status', { default: 'draft' }) } },
        { name: code, summary: 'A code of a scheme, under a parent code or not, with its definition',
            purposes: ['codes of a codebook', 'code hierarchy', 'code definitions', 'themes and sub-themes'],
            fields: { scheme: F.ref(scheme, 'Scheme', { required: true }), label: F.str('Label', { required: true }),
                parent: F.ref(code, 'Under'), definition: F.str('Definition'), example: F.str('Example'),
                segments: F.int('Segments', { default: 0 }) } },
        { name: n('coding', 'coded-segment'), summary: 'A stretch of an open answer linked to a code by a coder',
            purposes: ['coded segments', 'answers coded to a theme', 'intercoder disagreements'],
            fields: { response: F.ref(response, 'Response', { required: true }), respondentCode: F.str('Respondent id'),
                code: F.ref(code, 'Code', { required: true }), codeLabel: F.str('Code'),
                excerpt: F.str('Excerpt', sensitive(FREE_TEXT)), startChar: F.int('From character', { default: 0 }),
                endChar: F.int('To character'), coder: F.str('Coder'),
                status: F.code(n('coding', 'segment-status'), 'Status', { default: 'proposed' }) } }
    ],
    data: [
        { binding: 'codingSchemes', dataset: n('coding', 'sample-schemes'), model: scheme, records: {
            areaFrame: { name: 'Area improvements', survey: 'commLife', question: 'areaChange', version: '1.2',
                description: 'Codes for what would most improve the respondent’s area', status: 'inUse' }
        } },
        { binding: 'codebookCodes', dataset: n('coding', 'sample-codes'), model: code, records: {
            transport: { scheme: 'areaFrame', label: 'Transport', definition: 'Any mention of getting around',
                segments: 1 },
            buses: { scheme: 'areaFrame', label: 'Public transport', parent: 'transport',
                definition: 'Buses, trains, trams: frequency, routes, cost', segments: 1 },
            roadSafety: { scheme: 'areaFrame', label: 'Road safety', parent: 'transport',
                definition: 'Crossings, speed, traffic near homes and schools', segments: 1 },
            youth: { scheme: 'areaFrame', label: 'Youth provision', definition: 'Places and activities for young people',
                segments: 1 },
            greenSpace: { scheme: 'areaFrame', label: 'Green space', definition: 'Parks, trees, play areas', segments: 0 }
        } },
        { binding: 'codedSegments', dataset: n('coding', 'sample-coded-segments'), model: n('coding', 'coded-segment'),
            records: {
                s1: { response: 'a2', respondentCode: 'CL-10442', code: 'buses', codeLabel: 'Public transport',
                    startChar: 0, endChar: 26, coder: 'Lena Brooks',
                    status: 'agreed' },
                s2: { response: 'a2', respondentCode: 'CL-10442', code: 'roadSafety', codeLabel: 'Road safety',
                    startChar: 31, endChar: 61, coder: 'Lena Brooks',
                    status: 'proposed' },
                s3: { response: 'a5', respondentCode: 'CL-10587', code: 'youth', codeLabel: 'Youth provision',
                    startChar: 0, endChar: 45,
                    coder: 'Marco Silva', status: 'disputed' }
            } }
    ],
    logic: [{ name: n('coding', 'logic'), needs: { codingSchemes: { model: scheme }, codebookCodes: { model: code },
        codedSegments: { model: n('coding', 'coded-segment') } }, units: rules({
        schemeFlow: statusFlow('codingSchemes', transitions(['draft', 'inUse', 'frozen'], { inUse: ['draft'] })),
        segmentFlow: statusFlow('codedSegments', transitions(['proposed', 'agreed'],
            { proposed: ['disputed'], disputed: ['agreed', 'proposed'] })),
        labelUnique: unique('codebookCodes', 'label', 'codebookCodes: a code with that label exists'),
        startNotAboveEnd: notAbove('codedSegments', 'startChar', 'endChar',
            'codedSegments: a segment starts before it ends')
    }) }],
    patterns: [
        { name: n('coding', 'codebook-table'), summary: 'Every code of a scheme with its parent, definition and use',
            purposes: ['codebook table', 'code definitions', 'how often each code is used'],
            ...tableScreen({ phone: 2, id: 'codebookCodes', title: 'Codebook', records: '$.data.codebookCodes',
                add: 'New code', cols: { label: 'Code', segments: ['Segments', 'segments', { align: 'end' }],
                    definition: 'Definition', example: 'Example' } }) },
        { name: n('coding', 'codebook-tree'), summary: 'A scheme’s codes as a tree beside the selected code’s definition',
            purposes: ['codebook tree', 'themes and sub-themes', 'browse a coding frame'],
            tree: { component: 'panel', _title: 'Codebook', layout: grid(3), children: {
                tree: section('Codes', { tree: { component: 'tree', '<-records': '$.data.codebookCodes',
                    parentField: 'parent', labelField: 'label', selectable: 'single', expanded: ['transport'] } }),
                code: section('Code', { terms: terms('$.data.codebookCodes.buses', { label: 'Label',
                    definition: 'Definition', example: 'Example', segments: 'Segments' }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Codebook', ['_title'], 'The heading'),
                codes: path('$.data.codebookCodes', ['children.tree.children.tree.<-records'],
                    'The codes, each naming the one it is under') },
            slots: {} },
        { name: n('coding', 'coding-board'), summary: 'Coded segments in a column per agreement status',
            purposes: ['coding board', 'segments to agree', 'intercoder review'],
            tree: { component: 'panel', _title: 'Coding review', children: {
                totals: stats({ agreed: stat('Agreed', 1), proposed: stat('Proposed', 1), disputed: stat('Disputed', 1) }),
                board: board('$.data.codedSegments', 'status', SEGMENT_STATUS, { '<-_title': '$row.codeLabel',
                    '<-_subtitle': '$row.respondentCode' }, { labelField: 'codeLabel' }) } },
            params: { title: str('Coding review', ['_title'], 'The heading'),
                segments: path('$.data.codedSegments', ['children.board.<-records'], 'The coded segments') },
            slots: {} }
    ]
});

export const bundles = [socialSurvey_, questionnaire_, respondent_, coding_];
