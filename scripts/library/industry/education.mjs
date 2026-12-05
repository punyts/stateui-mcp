// The `industry.education` vertical (statenet-library.md, "`industry`"): students and their guardians, courses with
// their class sections and schedules, enrolment and attendance, and assignments, grades and transcripts. Student
// records are personal data: identifiers, contact details and support needs are marked sensitive.
import { vertical, F, values, PARTY, rules, ok, grid, section, terms, options, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, unique, stampOn, notAbove, keep, percent, stat, stats, cardGrid, coded, codedTerm, chart,
    calendar, miniTable, board, sumInto } from './shared.mjs';

const { n, bundle } = vertical('education');
const student = n('student', 'student');
const course = n('course', 'course');
const classSection = n('course', 'class-section');
const enrolment = n('enrolment', 'enrolment');
const assignment = n('grade', 'assignment');

// ---- student
const STUDENT_STATUS = { applicant: 'Applicant', enrolled: 'Enrolled', withdrawn: 'Withdrawn', graduated: 'Graduated',
    transferred: 'Transferred' };
const GRADE_LEVEL = { kindergarten: 'Kindergarten', grade6: 'Grade 6', grade7: 'Grade 7', grade8: 'Grade 8',
    grade9: 'Grade 9', grade10: 'Grade 10', grade11: 'Grade 11', grade12: 'Grade 12' };
const GUARDIAN = { mother: 'Mother', father: 'Father', guardian: 'Legal guardian', grandparent: 'Grandparent',
    other: 'Other' };
const student_ = bundle('student', {
    title: 'Students',
    sources: ['Ed-Fi Data Standard (ideas)', 'IMS OneRoster 1.2 (ideas)'],
    references: [
        { name: n('student', 'student-status'), summary: 'Where a student is in their time at a school',
            values: values(STUDENT_STATUS) },
        { name: n('student', 'grade-level'), summary: 'The year of school a student is in', values: values(GRADE_LEVEL) },
        { name: n('student', 'guardian-relation'), summary: 'How a guardian is related to a student',
            values: values(GUARDIAN) }
    ],
    models: [
        { name: student, summary: 'A student of a school: their names, grade level, status and support needs',
            purposes: ['student roster', 'students by grade', 'student records', 'withdrawn and graduated students'],
            fields: { givenName: F.str('Given name', { required: true }),
                familyName: F.str('Family name', { required: true }),
                studentNumber: F.str('Student number', { sensitive: true,
                    description: 'A school identifier of a child: kept on the authority' }),
                birthDate: F.date('Birth date', { sensitive: true, description: 'Personal data of a child' }),
                email: F.str('Email', { sensitive: true, description: 'Contact details of a child' }),
                gradeLevel: F.code(n('student', 'grade-level'), 'Grade level', { required: true }),
                homeroom: F.str('Homeroom'), schoolName: F.str('School'),
                status: F.code(n('student', 'student-status'), 'Status', { default: 'applicant' }),
                enrolledOn: F.date('Enrolled on'), leftOn: F.date('Left on'),
                creditsEarned: F.num('Credits earned', { default: 0, description: 'The credits of the transcript, kept by the logic' }),
                accommodations: F.str('Accommodations', { sensitive: true,
                    description: 'Support and health needs: shown only to staff who teach the student' }) } },
        { name: n('student', 'guardian'), summary: 'A parent or guardian of a student and how to reach them',
            purposes: ['parents and guardians', 'who to call about a student', 'emergency contacts'],
            fields: { student: F.ref(student, 'Student', { required: true }), party: F.ref(PARTY, 'Person'),
                name: F.str('Name', { required: true }),
                relation: F.code(n('student', 'guardian-relation'), 'Relation', { default: 'guardian' }),
                phone: F.str('Phone', { sensitive: true, description: 'Contact details: kept on the authority' }),
                email: F.str('Email', { sensitive: true, description: 'Contact details: kept on the authority' }),
                primaryContact: F.bool('Primary contact', { default: false }),
                livesWith: F.bool('Lives with the student', { default: true }),
                pickUp: F.bool('May pick up', { default: true }) } }
    ],
    lenses: [{ name: n('student', 'student-to-person'),
        summary: 'A student as a person of the directory: the names kept, the school record dropped', from: student,
        to: PARTY,
        operations: { person: { op: 'add', field: 'subtype', default: 'person' },
            name: { op: 'compute', field: 'displayName', expression: "$.givenName + ' ' + $.familyName" },
            dropNumber: { op: 'remove', field: 'studentNumber' }, dropEmail: { op: 'remove', field: 'email' },
            dropLevel: { op: 'remove', field: 'gradeLevel' }, dropHomeroom: { op: 'remove', field: 'homeroom' },
            dropSchool: { op: 'remove', field: 'schoolName' }, dropStatus: { op: 'remove', field: 'status' },
            dropEnrolled: { op: 'remove', field: 'enrolledOn' }, dropLeft: { op: 'remove', field: 'leftOn' },
            dropNeeds: { op: 'remove', field: 'accommodations' },
            dropCredits: { op: 'remove', field: 'creditsEarned' } } }],
    data: [
        { binding: 'students', dataset: n('student', 'sample-students'), model: student, records: {
            miaLopez: { givenName: 'Mia', familyName: 'Lopez', gradeLevel: 'grade9',
                homeroom: '9B', schoolName: 'Harbor High', status: 'enrolled', enrolledOn: '2026-08-24' },
            noahKim: { givenName: 'Noah', familyName: 'Kim', gradeLevel: 'grade9',
                homeroom: '9B', schoolName: 'Harbor High', status: 'enrolled', enrolledOn: '2026-08-24' },
            amaraOsei: { givenName: 'Amara', familyName: 'Osei', gradeLevel: 'grade10',
                homeroom: '10A', schoolName: 'Harbor High', status: 'enrolled', enrolledOn: '2025-08-25',
                creditsEarned: 4 },
            lucasBrandt: { givenName: 'Lucas', familyName: 'Brandt', gradeLevel: 'grade10',
                homeroom: '10A', schoolName: 'Harbor High', status: 'withdrawn', enrolledOn: '2025-08-25',
                leftOn: '2026-11-14' },
            zoeAdler: { givenName: 'Zoe', familyName: 'Adler', gradeLevel: 'grade9',
                schoolName: 'Harbor High', status: 'applicant' }
        } },
        { binding: 'guardians', dataset: n('student', 'sample-guardians'), model: n('student', 'guardian'), records: {
            rosaLopez: { student: 'miaLopez', name: 'Rosa Lopez', relation: 'mother', primaryContact: true },
            danielKim: { student: 'noahKim', name: 'Daniel Kim', relation: 'father', primaryContact: true },
            graceKim: { student: 'noahKim', name: 'Grace Kim', relation: 'mother' },
            kwameOsei: { student: 'amaraOsei', name: 'Kwame Osei', relation: 'grandparent', primaryContact: true }
        } }
    ],
    logic: [{ name: n('student', 'logic'), needs: { students: { model: student } }, units: rules({
        studentFlow: statusFlow('students', transitions(['applicant', 'enrolled', 'graduated'],
            { enrolled: ['withdrawn', 'transferred'], withdrawn: ['enrolled'] })),
        numberUnique: unique('students', 'studentNumber', 'students: the student number is taken'),
        enrolledOn: stampOn('students', 'enrolled', 'enrolledOn'),
        leftOnWithdrawn: stampOn('students', 'withdrawn', 'leftOn'),
        ...datesOrdered('students', 'enrolledOn', 'leftOn')
    }) }],
    patterns: [
        { name: n('student', 'student-list'), summary: 'Every student with their grade level, homeroom and status',
            purposes: ['student list', 'find a student', 'students by status'],
            ...tableScreen({ phone: 2, id: 'students', title: 'Students', records: '$.data.students', add: 'New student',
                cols: { familyName: 'Family name', givenName: 'Given name',
                    gradeLevel: coded('Grade', 'gradeLevel', GRADE_LEVEL), homeroom: 'Homeroom',
                    status: coded('Status', 'status', STUDENT_STATUS), enrolledOn: 'Enrolled' },
                extra: { groupBy: 'gradeLevel' } }) },
        { name: n('student', 'student-profile'), summary: 'One student: their record beside their guardians and needs',
            purposes: ['student profile', 'parents of a student', 'student record page'],
            tree: { component: 'panel', '<-_title': '$.data.students.noahKim.givenName', layout: grid(3), children: {
                about: section('Record', {
                    terms: terms('$.data.students.noahKim', { familyName: 'Family name',
                        gradeLevel: codedTerm('Grade level', GRADE_LEVEL), homeroom: 'Homeroom', schoolName: 'School',
                        status: codedTerm('Status', STUDENT_STATUS), enrolledOn: 'Enrolled on' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'guardians', children: {
                    guardians: miniTable('$.data.guardians', { name: 'Name', relation: 'Relation',
                        primaryContact: ['Primary', { align: 'center' }], pickUp: ['May pick up', { hideBelow: 'sm' }] },
                    { where: { student: 'noahKim' }, placement: { _tab: 'Guardians' } }),
                    needs: { component: 'form', placement: { _tab: 'Support' }, children: {
                        accommodations: { component: 'textareaField', _label: 'Accommodations', rows: 4,
                            '<-value': '$.data.students.noahKim.accommodations' }
                    }, actions: ok('Save') }
                } }
            } },
            params: { student: path('$.data.students.noahKim', ['children.about.children.terms.<-record'],
                'The student shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: schedule, grades, attendance' } } },
        { name: n('student', 'homeroom-cards'), summary: 'Students as cards with their grade level and homeroom',
            purposes: ['class photo roster', 'students as cards', 'who is in a homeroom'],
            tree: { component: 'panel', _title: 'Roster', children: {
                totals: stats({ enrolled: stat('Enrolled', 3), applicants: stat('Applicants', 1),
                    withdrawn: stat('Withdrawn', 1) }),
                cards: cardGrid('$.data.students', { component: 'card', '<-_title': '$row.givenName',
                    '<-_subtitle': '$row.familyName', children: {
                        avatar: { component: 'avatar', '<-_name': '$row.givenName' },
                        terms: terms('$row', { gradeLevel: codedTerm('Grade', GRADE_LEVEL), homeroom: 'Homeroom',
                            status: codedTerm('Status', STUDENT_STATUS) }) } })
            } },
            params: { title: str('Roster', ['_title'], 'The heading'),
                students: path('$.data.students', ['children.cards.<-records'], 'The students') },
            slots: {} }
    ]
});

// ---- course
const SUBJECT = { math: 'Mathematics', science: 'Science', english: 'English', history: 'History',
    language: 'World languages', arts: 'Arts', physical: 'Physical education' };
const SECTION_STATUS = { planned: 'Planned', open: 'Open', full: 'Full', closed: 'Closed' };
const WEEKDAY = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday' };
const course_ = bundle('course', {
    title: 'Courses and sections',
    sources: ['IMS OneRoster 1.2 (courses, classes)', 'Ed-Fi Data Standard (ideas)', 'SCED course codes (ideas)'],
    references: [
        { name: n('course', 'subject-area'), summary: 'The subject a course teaches', values: values(SUBJECT) },
        { name: n('course', 'section-status'), summary: 'Whether a class section takes students',
            values: values(SECTION_STATUS) },
        { name: n('course', 'weekday'), summary: 'School days of the week', values: values(WEEKDAY) }
    ],
    models: [
        { name: course, summary: 'A course of the catalog: its code, subject, credits and the grade levels it is for',
            purposes: ['course catalog', 'courses by subject', 'credits of a course'],
            fields: { code: F.str('Code', { required: true }), title: F.str('Title', { required: true }),
                subjectArea: F.code(n('course', 'subject-area'), 'Subject', { required: true }),
                credits: F.num('Credits', { default: 1, validators: { range: { min: 0 } } }),
                levels: F.str('Grade levels'), description: F.str('Description') } },
        { name: classSection, summary: 'A class section of a course in a term: its teacher, room and places',
            purposes: ['class sections of a term', 'who teaches a class', 'sections with places left'],
            fields: { course: F.ref(course, 'Course', { required: true }), courseTitle: F.str('Course name'),
                sectionCode: F.str('Section', { required: true }), term: F.str('Term', { required: true }),
                teacher: F.ref(PARTY, 'Teacher'), teacherName: F.str('Teacher name'), room: F.str('Room'),
                capacity: F.int('Places', { default: 30, validators: { range: { min: 0 } } }),
                enrolled: F.int('Enrolled', { default: 0, validators: { range: { min: 0 } } }),
                startsOn: F.date('Starts'), endsOn: F.date('Ends'),
                status: F.code(n('course', 'section-status'), 'Status', { default: 'planned' }) } },
        { name: n('course', 'class-meeting'), summary: 'When and where a class section meets each week',
            purposes: ['class schedule', 'timetable of a week', 'which room a class is in'],
            fields: { section: F.ref(classSection, 'Section', { required: true }), sectionCode: F.str('Section code'),
                weekday: F.code(n('course', 'weekday'), 'Day', { required: true }),
                startTime: F.str('Starts', { required: true, validators: { pattern: '^[0-2][0-9]:[0-5][0-9]$' } }),
                endTime: F.str('Ends', { required: true, validators: { pattern: '^[0-2][0-9]:[0-5][0-9]$' } }),
                room: F.str('Room') } }
    ],
    data: [
        { binding: 'courses', dataset: n('course', 'sample-courses'), model: course, records: {
            algebra1: { code: 'MA-101', title: 'Algebra I', subjectArea: 'math', credits: 1, levels: '9' },
            biology: { code: 'SC-110', title: 'Biology', subjectArea: 'science', credits: 1, levels: '9-10' },
            english9: { code: 'EN-109', title: 'English 9', subjectArea: 'english', credits: 1, levels: '9' },
            worldHistory: { code: 'HI-120', title: 'World History', subjectArea: 'history', credits: 1, levels: '10' },
            spanish1: { code: 'WL-131', title: 'Spanish I', subjectArea: 'language', credits: 1, levels: '9-12' }
        } },
        { binding: 'classSections', dataset: n('course', 'sample-class-sections'), model: classSection, records: {
            algebraA: { course: 'algebra1', courseTitle: 'Algebra I', sectionCode: 'MA-101-A', term: 'Fall 2026',
                teacherName: 'Ruth Mensah', room: '204', capacity: 28, enrolled: 27, startsOn: '2026-08-24',
                endsOn: '2026-12-18', status: 'open' },
            biologyB: { course: 'biology', courseTitle: 'Biology', sectionCode: 'SC-110-B', term: 'Fall 2026',
                teacherName: 'Tom Hale', room: 'Lab 2', capacity: 24, enrolled: 24, startsOn: '2026-08-24',
                endsOn: '2026-12-18', status: 'full' },
            englishA: { course: 'english9', courseTitle: 'English 9', sectionCode: 'EN-109-A', term: 'Fall 2026',
                teacherName: 'Lena Fox', room: '112', capacity: 30, enrolled: 26, startsOn: '2026-08-24',
                endsOn: '2026-12-18', status: 'open' },
            spanishSpring: { course: 'spanish1', courseTitle: 'Spanish I', sectionCode: 'WL-131-A', term: 'Spring 2027',
                teacherName: 'Pablo Ortega', room: '118', capacity: 26, enrolled: 0, startsOn: '2027-01-11',
                endsOn: '2027-05-28', status: 'planned' }
        } },
        { binding: 'classMeetings', dataset: n('course', 'sample-class-meetings'), model: n('course', 'class-meeting'),
            records: {
            algebraMon: { section: 'algebraA', sectionCode: 'MA-101-A', weekday: 'mon', startTime: '08:00',
                endTime: '08:50', room: '204' },
            algebraWed: { section: 'algebraA', sectionCode: 'MA-101-A', weekday: 'wed', startTime: '08:00',
                endTime: '08:50', room: '204' },
            biologyTue: { section: 'biologyB', sectionCode: 'SC-110-B', weekday: 'tue', startTime: '10:00',
                endTime: '11:30', room: 'Lab 2' },
            englishMon: { section: 'englishA', sectionCode: 'EN-109-A', weekday: 'mon', startTime: '09:00',
                endTime: '09:50', room: '112' },
            englishThu: { section: 'englishA', sectionCode: 'EN-109-A', weekday: 'thu', startTime: '09:00',
                endTime: '09:50', room: '112' }
        } }
    ],
    logic: [{ name: n('course', 'logic'), needs: { courses: { model: course }, classSections: { model: classSection } },
        units: rules({
            sectionFlow: statusFlow('classSections', transitions(['planned', 'open', 'full', 'closed'],
                { full: ['open'], open: ['closed'] })),
            codeUnique: unique('courses', 'code', 'courses: the course code is taken'),
            enrolledWithinPlaces: notAbove('classSections', 'enrolled', 'capacity',
                'classSections: more students enrolled than there are places'),
            fullWhenFilled: { when: { path: '$.data.classSections.{id}.enrolled',
                if: "$trigger >= $.data.classSections.{id}.capacity && $.data.classSections.{id}.status === 'open'" },
                do: [{ command: 'set', target: '$.data.classSections.{id}.status', value: 'full' }] },
            ...datesOrdered('classSections', 'startsOn', 'endsOn')
        }) }],
    patterns: [
        { name: n('course', 'course-catalog'), summary: 'The course catalog with each course’s subject and credits',
            purposes: ['course catalog', 'courses offered', 'courses by subject'],
            ...tableScreen({ phone: 2, id: 'courses', title: 'Courses', records: '$.data.courses', add: 'New course',
                cols: { title: 'Course', code: 'Code', subjectArea: coded('Subject', 'subjectArea', SUBJECT),
                    credits: ['Credits', 'credits', { align: 'end' }], levels: 'Grades' },
                extra: { groupBy: 'subjectArea' } }) },
        { name: n('course', 'section-list'), summary: 'Class sections of a term with teacher, room and places taken',
            purposes: ['class sections', 'sections with places left', 'teachers and rooms of a term'],
            tree: { component: 'panel', _title: 'Sections', children: {
                cards: cardGrid('$.data.classSections', { component: 'card', '<-_title': '$row.courseTitle',
                    '<-_subtitle': '$row.sectionCode', children: {
                        terms: terms('$row', { teacherName: 'Teacher', room: 'Room', term: 'Term',
                            status: codedTerm('Status', SECTION_STATUS) }),
                        taken: { component: 'meter', _label: 'Places taken', '<-value': '$row.enrolled',
                            '<-max': '$row.capacity', format: 'number' } } })
            } },
            params: { title: str('Sections', ['_title'], 'The heading'),
                sections: path('$.data.classSections', ['children.cards.<-records'], 'The class sections') },
            slots: {} },
        { name: n('course', 'weekly-schedule'), summary: 'A week’s class meetings by day with times and rooms',
            purposes: ['weekly timetable', 'class schedule by day', 'when a class meets'],
            ...tableScreen({ phone: 2, id: 'classMeetings', title: 'Schedule', records: '$.data.classMeetings',
                add: 'Add meeting', cols: { sectionCode: 'Section', startTime: 'Starts', endTime: 'Ends',
                    room: 'Room', weekday: coded('Day', 'weekday', WEEKDAY) }, extra: { groupBy: 'weekday' } }) },
        { name: n('course', 'term-calendar'), summary: 'Class sections on a calendar from their first to last day',
            purposes: ['term calendar', 'when sections start and end', 'school year at a glance'],
            tree: { component: 'panel', _title: 'Term calendar', children: {
                calendar: calendar('$.data.classSections', 'startsOn', 'sectionCode', '2026-12-01',
                    { endField: 'endsOn' }) } },
            params: { title: str('Term calendar', ['_title'], 'The heading'),
                sections: path('$.data.classSections', ['children.calendar.<-records'], 'The sections shown') },
            slots: {} }
    ]
});

// ---- enrolment
const ENROLMENT_STATUS = { requested: 'Requested', enrolled: 'Enrolled', dropped: 'Dropped', completed: 'Completed' };
const ATTENDANCE = { present: 'Present', absent: 'Absent', tardy: 'Late', excused: 'Excused' };
const enrolment_ = bundle('enrolment', {
    title: 'Enrolment and attendance',
    sources: ['IMS OneRoster 1.2 (enrollments)', 'Ed-Fi Data Standard (attendance events, ideas)'],
    references: [
        { name: n('enrolment', 'enrolment-status'), summary: 'Where a student’s place in a section stands',
            values: values(ENROLMENT_STATUS) },
        { name: n('enrolment', 'attendance-code'), summary: 'How a student attended a class on a day',
            values: values(ATTENDANCE) }
    ],
    models: [
        { name: enrolment, summary: 'A student’s place in a class section, from when they joined to when they left',
            purposes: ['class roster', 'enrol a student in a class', 'dropped classes', 'who is in a section'],
            fields: { student: F.ref(student, 'Student', { required: true }), studentName: F.str('Student name'),
                section: F.ref(classSection, 'Section', { required: true }), sectionCode: F.str('Section code'),
                status: F.code(n('enrolment', 'enrolment-status'), 'Status', { default: 'requested' }),
                enrolledOn: F.date('Enrolled on'), droppedOn: F.date('Dropped on') } },
        { name: n('enrolment', 'attendance'), summary: 'Whether a student was at a class on a day, and how late',
            purposes: ['take attendance', 'absences of a student', 'late arrivals'],
            fields: { enrolment: F.ref(enrolment, 'Enrolment', { required: true }), studentName: F.str('Student'),
                date: F.date('Date', { required: true }),
                code: F.code(n('enrolment', 'attendance-code'), 'Attendance', { default: 'present' }),
                minutesLate: F.int('Minutes late', { default: 0, validators: { range: { min: 0 } } }),
                note: F.str('Note', { sensitive: true, description: 'May hold the reason for an absence' }) } },
        { name: n('enrolment', 'enrolment-summary'),
            summary: 'An enrolment joined with its student, section and course: who takes which course, with whom, when',
            purposes: ['enrolments with student and course names', 'class list with teachers', 'who takes which course'],
            composes: { enrolment: { model: enrolment, dataset: n('enrolment', 'sample-enrolments') },
                student: { model: student, dataset: n('student', 'sample-students'), join: 'enrolment.student' },
                section: { model: classSection, dataset: n('course', 'sample-class-sections'), join: 'enrolment.section' },
                course: { model: course, dataset: n('course', 'sample-courses'), join: 'section.course' } },
            fields: { studentName: { ...F.str('Student'), expression: "$.student.givenName + ' ' + $.student.familyName" },
                gradeLevel: { ...F.str('Grade level'), from: 'student.gradeLevel' },
                courseTitle: { ...F.str('Course'), from: 'course.title' }, sectionCode: { ...F.str('Section'), from: 'section.sectionCode' },
                term: { ...F.str('Term'), from: 'section.term' }, teacherName: { ...F.str('Teacher'), from: 'section.teacherName' },
                credits: { ...F.num('Credits'), from: 'course.credits' }, status: { ...F.str('Status'), from: 'enrolment.status' } } }
    ],
    data: [
        { binding: 'enrolments', dataset: n('enrolment', 'sample-enrolments'), model: enrolment, records: {
            miaAlgebra: { student: 'miaLopez', studentName: 'Mia Lopez', section: 'algebraA', sectionCode: 'MA-101-A',
                status: 'enrolled', enrolledOn: '2026-08-24' },
            noahAlgebra: { student: 'noahKim', studentName: 'Noah Kim', section: 'algebraA', sectionCode: 'MA-101-A',
                status: 'enrolled', enrolledOn: '2026-08-24' },
            amaraBiology: { student: 'amaraOsei', studentName: 'Amara Osei', section: 'biologyB',
                sectionCode: 'SC-110-B', status: 'enrolled', enrolledOn: '2026-08-24' },
            lucasBiology: { student: 'lucasBrandt', studentName: 'Lucas Brandt', section: 'biologyB',
                sectionCode: 'SC-110-B', status: 'dropped', enrolledOn: '2026-08-24', droppedOn: '2026-11-14' },
            zoeSpanish: { student: 'zoeAdler', studentName: 'Zoe Adler', section: 'spanishSpring',
                sectionCode: 'WL-131-A', status: 'requested' }
        } },
        { binding: 'attendance', dataset: n('enrolment', 'sample-attendance'), model: n('enrolment', 'attendance'),
            records: {
            miaDec2: { enrolment: 'miaAlgebra', studentName: 'Mia Lopez', date: '2026-12-02', code: 'present' },
            noahDec2: { enrolment: 'noahAlgebra', studentName: 'Noah Kim', date: '2026-12-02', code: 'tardy',
                minutesLate: 10 },
            miaDec3: { enrolment: 'miaAlgebra', studentName: 'Mia Lopez', date: '2026-12-03', code: 'absent' },
            noahDec3: { enrolment: 'noahAlgebra', studentName: 'Noah Kim', date: '2026-12-03', code: 'present' },
            amaraDec3: { enrolment: 'amaraBiology', studentName: 'Amara Osei', date: '2026-12-03', code: 'excused' }
        } }
    ],
    logic: [{ name: n('enrolment', 'logic'), needs: { enrolments: { model: enrolment },
        attendance: { model: n('enrolment', 'attendance') } }, units: rules({
        enrolmentFlow: statusFlow('enrolments', transitions(['requested', 'enrolled', 'completed'],
            { requested: ['dropped'], enrolled: ['dropped'] })),
        enrolledOn: stampOn('enrolments', 'enrolled', 'enrolledOn'),
        droppedOn: stampOn('enrolments', 'dropped', 'droppedOn'),
        lateOnlyWhenTardy: { when: { path: '$.data.attendance.{id}.code', if: "$trigger !== 'tardy'" },
            do: [{ command: 'set', target: '$.data.attendance.{id}.minutesLate', value: 0 }] }
    }) }],
    components: [{ name: n('enrolment', 'enrolment-card'), summary: 'An enrolment on a card: the student, course, section and teacher',
        category: 'content', purposes: ['enrolment card', 'class of a student at a glance', 'course a student takes'],
        tree: { component: 'card', _title: 'Mia Lopez', _subtitle: 'Algebra I', children: {
            terms: { component: 'descriptionList', record: { sectionCode: 'MA-101-A', term: 'Fall 2026', teacherName: 'Ruth Mensah' },
                items: { sectionCode: { _term: 'Section', field: 'sectionCode' }, term: { _term: 'Term', field: 'term' },
                    teacherName: { _term: 'Teacher', field: 'teacherName' } } } } },
        exposes: [{ path: '_title', description: 'The student' }, { path: '_subtitle', description: 'The course' },
            { path: 'children.terms.record', description: 'The enrolment summary: sectionCode, term and teacherName' }] }],
    patterns: [
        { name: n('enrolment', 'roster'), summary: 'Students enrolled in sections with their status and dates',
            purposes: ['class roster', 'enrolments by section', 'dropped students'],
            ...tableScreen({ phone: 2, id: 'enrolments', title: 'Enrolments', records: '$.data.enrolments',
                add: 'Enrol a student', cols: { studentName: 'Student', status: coded('Status', 'status', ENROLMENT_STATUS),
                    sectionCode: 'Section', enrolledOn: 'Enrolled', droppedOn: 'Dropped' },
                extra: { groupBy: 'sectionCode' } }) },
        { name: n('enrolment', 'take-attendance'), summary: 'A class’s register for a day: each student marked in place',
            purposes: ['take attendance', 'mark students present or absent', 'attendance register'],
            tree: { component: 'panel', _title: 'Attendance', layout: grid(3), children: {
                day: section('Class', { form: { component: 'form', children: {
                    section: { component: 'selectField', _label: 'Section', value: 'algebraA',
                        options: options({ algebraA: 'MA-101-A Algebra I', biologyB: 'SC-110-B Biology' }) },
                    date: { component: 'dateField', _label: 'Date', value: '2026-12-03' }
                }, actions: ok('Save register') } }),
                register: section('Register', { table: miniTable('$.data.attendance', { studentName: 'Student',
                    code: ['Attendance', { edit: 'select', options: options(ATTENDANCE), width: '140px' }],
                    minutesLate: ['Minutes late', { edit: 'number', align: 'end' }],
                    date: ['Date', { hideBelow: 'sm' }] }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Attendance', ['_title'], 'The heading'),
                attendance: path('$.data.attendance', ['children.register.children.table.<-items'],
                    'The attendance marks') },
            slots: {} },
        { name: n('enrolment', 'enrolment-board'), summary: 'Enrolment requests and places in a column per status',
            purposes: ['enrolment requests', 'approve enrolments', 'enrolment board'],
            tree: { component: 'panel', _title: 'Enrolment', children: {
                board: board('$.data.enrolments', 'status', ENROLMENT_STATUS,
                    { '<-_title': '$row.studentName', '<-_subtitle': '$row.sectionCode' },
                    { labelField: 'studentName' }) } },
            params: { title: str('Enrolment', ['_title'], 'The heading'),
                enrolments: path('$.data.enrolments', ['children.board.<-records'], 'The enrolments') },
            slots: {} }
    ]
});

// ---- grade
const ASSIGNMENT_KIND = { homework: 'Homework', quiz: 'Quiz', test: 'Test', project: 'Project', exam: 'Exam' };
const GRADE_STATUS = { draft: 'Draft', posted: 'Posted', amended: 'Amended' };
const LETTER = { a: 'A', b: 'B', c: 'C', d: 'D', f: 'F', incomplete: 'Incomplete' };
const grade_ = bundle('grade', {
    title: 'Grades and transcripts',
    sources: ['IMS OneRoster 1.2 Gradebook (line items, results)', 'Ed-Fi Data Standard (grades, ideas)',
        'PESC transcript standards (ideas)'],
    references: [
        { name: n('grade', 'assignment-kind'), summary: 'Kinds of graded work', values: values(ASSIGNMENT_KIND) },
        { name: n('grade', 'grade-status'), summary: 'Whether a grade is visible to the student',
            values: values(GRADE_STATUS) },
        { name: n('grade', 'letter-grade'), summary: 'Letter grades of a transcript', values: values(LETTER) }
    ],
    models: [
        { name: assignment, summary: 'Graded work of a class section: its kind, due date, points and weight',
            purposes: ['assignments of a class', 'homework due this week', 'tests and quizzes'],
            fields: { section: F.ref(classSection, 'Section', { required: true }), title: F.str('Title', { required: true }),
                kind: F.code(n('grade', 'assignment-kind'), 'Kind', { default: 'homework' }), dueOn: F.date('Due'),
                maxPoints: F.num('Points', { required: true, validators: { range: { min: 0 } } }),
                weight: percent('Weight (%)', { default: 10 }) } },
        { name: n('grade', 'grade'), summary: 'A student’s result on an assignment: points, percent and when posted',
            purposes: ['gradebook', 'grade an assignment', 'results of a student'],
            fields: { assignment: F.ref(assignment, 'Assignment', { required: true }),
                assignmentTitle: F.str('Assignment name'), student: F.ref(student, 'Student', { required: true }),
                studentName: F.str('Student name'), points: F.num('Points', { validators: { range: { min: 0 } } }),
                outOf: F.num('Out of', { validators: { range: { min: 0 } } }),
                percent: percent('Percent', { description: 'Points over out of, kept by the logic' }),
                status: F.code(n('grade', 'grade-status'), 'Status', { default: 'draft' }),
                postedOn: F.date('Posted on'),
                comment: F.str('Comment', { sensitive: true,
                    description: 'Feedback to a student: part of their record' }) } },
        { name: n('grade', 'transcript-line'), summary: 'A course a student finished, with its final grade and credits',
            purposes: ['transcript of a student', 'final grades by term', 'credits earned'],
            fields: { student: F.ref(student, 'Student', { required: true }), studentName: F.str('Student name'),
                term: F.str('Term', { required: true }), course: F.ref(course, 'Course'),
                courseTitle: F.str('Course', { required: true }),
                letter: F.code(n('grade', 'letter-grade'), 'Grade', { required: true }),
                credits: F.num('Credits', { default: 1, validators: { range: { min: 0 } } }),
                gradePoints: F.num('Grade points', { validators: { range: { min: 0, max: 4 } } }) } }
    ],
    data: [
        { binding: 'assignments', dataset: n('grade', 'sample-assignments'), model: assignment, records: {
            linearQuiz: { section: 'algebraA', title: 'Linear equations quiz', kind: 'quiz', dueOn: '2026-11-20',
                maxPoints: 20, weight: 10 },
            unitTest: { section: 'algebraA', title: 'Unit 3 test', kind: 'test', dueOn: '2026-12-04', maxPoints: 50,
                weight: 25 },
            cellProject: { section: 'biologyB', title: 'Cell model project', kind: 'project', dueOn: '2026-12-11',
                maxPoints: 40, weight: 20 }
        } },
        { binding: 'grades', dataset: n('grade', 'sample-grades'), model: n('grade', 'grade'), records: {
            miaQuiz: { assignment: 'linearQuiz', assignmentTitle: 'Linear equations quiz', student: 'miaLopez',
                studentName: 'Mia Lopez', points: 18, outOf: 20, percent: 90, status: 'posted', postedOn: '2026-11-23' },
            noahQuiz: { assignment: 'linearQuiz', assignmentTitle: 'Linear equations quiz', student: 'noahKim',
                studentName: 'Noah Kim', points: 14, outOf: 20, percent: 70, status: 'posted', postedOn: '2026-11-23' },
            miaTest: { assignment: 'unitTest', assignmentTitle: 'Unit 3 test', student: 'miaLopez',
                studentName: 'Mia Lopez', points: 44, outOf: 50, percent: 88, status: 'draft' },
            noahTest: { assignment: 'unitTest', assignmentTitle: 'Unit 3 test', student: 'noahKim',
                studentName: 'Noah Kim', points: 39, outOf: 50, percent: 78, status: 'draft' }
        } },
        { binding: 'transcriptLines', dataset: n('grade', 'sample-transcript-lines'), model: n('grade', 'transcript-line'),
            records: {
            amaraEnglish: { student: 'amaraOsei', studentName: 'Amara Osei', term: 'Spring 2026', course: 'english9',
                courseTitle: 'English 9', letter: 'a', credits: 1, gradePoints: 4 },
            amaraAlgebra: { student: 'amaraOsei', studentName: 'Amara Osei', term: 'Spring 2026', course: 'algebra1',
                courseTitle: 'Algebra I', letter: 'b', credits: 1, gradePoints: 3 },
            amaraSpanish: { student: 'amaraOsei', studentName: 'Amara Osei', term: 'Fall 2025', course: 'spanish1',
                courseTitle: 'Spanish I', letter: 'a', credits: 1, gradePoints: 4 },
            amaraBiology: { student: 'amaraOsei', studentName: 'Amara Osei', term: 'Fall 2025', course: 'biology',
                courseTitle: 'Biology', letter: 'c', credits: 1, gradePoints: 2 }
        } }
    ],
    logic: [{ name: n('grade', 'logic'), needs: { grades: { model: n('grade', 'grade') }, students: { model: student },
        transcriptLines: { model: n('grade', 'transcript-line') } }, units: rules({
        gradeFlow: statusFlow('grades', transitions(['draft', 'posted', 'amended'], { amended: ['posted'] })),
        pointsWithinOutOf: notAbove('grades', 'points', 'outOf', 'grades: more points than the assignment has'),
        ...keep('grades', 'percent', 'round($.data.grades.{id}.points / $.data.grades.{id}.outOf * 100, 1)',
            ['points', 'outOf'], '$.data.grades.{id}.outOf > 0'),
        postedOn: stampOn('grades', 'posted', 'postedOn'),
        ...sumInto('students', 'creditsEarned', 'transcriptLines', 'credits', 'student')
    }) }],
    patterns: [
        { name: n('grade', 'gradebook'), summary: 'Students’ points on each assignment, entered in place',
            purposes: ['gradebook', 'enter grades', 'grades of a class'],
            ...tableScreen({ phone: 2, id: 'grades', title: 'Gradebook', records: '$.data.grades', add: false,
                cols: { studentName: 'Student', points: ['Points', 'points', { edit: 'number', align: 'end' }],
                    percent: ['Percent', 'percent', { align: 'end' }], assignmentTitle: 'Assignment',
                    status: coded('Status', 'status', GRADE_STATUS) },
                extra: { groupBy: 'assignmentTitle' } }) },
        { name: n('grade', 'assignments'), summary: 'A section’s assignments with their kind, due date and weight',
            purposes: ['assignments of a class', 'what is due', 'weights of tests and homework'],
            ...tableScreen({ phone: 2, id: 'assignments', title: 'Assignments', records: '$.data.assignments',
                add: 'New assignment', cols: { title: 'Assignment', dueOn: 'Due',
                    kind: coded('Kind', 'kind', ASSIGNMENT_KIND), maxPoints: ['Points', 'maxPoints', { align: 'end' }],
                    weight: ['Weight', 'weight', { align: 'end' }] } }) },
        { name: n('grade', 'results-chart'), summary: 'Percent scored per student on an assignment, with headline stats',
            purposes: ['class results chart', 'how a class did on a test', 'grade distribution'],
            tree: { component: 'panel', _title: 'Results', children: {
                totals: stats({ average: stat('Average', 82, { format: 'percent' }), posted: stat('Posted', 2),
                    draft: stat('Draft', 2) }),
                chart: chart('bar', '$.data.grades', 'studentName', { percent: 'Percent' },
                    { _title: 'Percent by student', legend: 'none' })
            } },
            params: { title: str('Results', ['_title'], 'The heading'),
                grades: path('$.data.grades', ['children.chart.<-records'], 'The grades charted') },
            slots: {} },
        { name: n('grade', 'transcript'), summary: 'A student’s transcript: finished courses by term with grades',
            purposes: ['student transcript', 'grade point average', 'credits earned by term'],
            tree: { component: 'panel', '<-_title': '$.data.students.amaraOsei.familyName', layout: grid(3), children: {
                student: section('Student', {
                    terms: terms('$.data.students.amaraOsei', { givenName: 'Given name', familyName: 'Family name',
                        gradeLevel: codedTerm('Grade level', GRADE_LEVEL), schoolName: 'School', creditsEarned: 'Credits earned' }),
                    gpa: { component: 'stat', _label: 'Grade point average', value: 3.25 } }),
                courses: section('Courses', { table: miniTable('$.data.transcriptLines', { courseTitle: 'Course',
                    term: 'Term', letter: ['Grade', { options: options(LETTER), align: 'center' }],
                    credits: ['Credits', { align: 'end' }] }, { where: { student: 'amaraOsei' } }), actions: { component: 'toolbar', align: 'end',
                    children: { print: { component: 'button', variant: 'soft', icon: 'copy', _title: 'Copy transcript' } } }
                }, { placement: { span: 2 } })
            } },
            params: { lines: path('$.data.transcriptLines', ['children.courses.children.table.<-items'],
                'The transcript lines') },
            slots: {} }
    ]
});

export const bundles = [student_, course_, enrolment_, grade_];
