// The `science` scope: doing research (statenet-library.md), built on the universal and common bundles. Observations,
// samples and instruments follow SOSA-SSN and OBI ideas; occurrences and taxa follow Darwin Core terms; names and
// structure are our own.
import { scopeKit, F, values, dated, u, c, PARTY, PLACE, rules, ok, grid, section, terms, options, tableScreen,
    statusFlow, transitions, datesOrdered, path, str, columns, streamField, countInto } from './kit.mjs';

const { n, bundle } = scopeKit('science');

const lengthUnit = u('quantity', 'length-unit');
const massUnit = u('quantity', 'mass-unit');
const timeUnit = u('quantity', 'time-unit');
const volumeUnit = u('quantity', 'volume-unit');
const property = n('observation', 'observable-property');
const measurementUnit = n('observation', 'measurement-unit');
/**
 * The dimensions of observable properties, each with its properties and the units a measurement of them takes. A
 * property's parent in the property set is its dimension; a unit's description names its dimension
 */
const DIMENSIONS = {
    temperature: { label: 'Temperature', properties: { waterTemperature: 'Water temperature',
        airTemperature: 'Air temperature', bodyTemperature: 'Body temperature' },
        units: { celsius: ['degree Celsius', '°C'], kelvin: ['kelvin', 'K'], fahrenheit: ['degree Fahrenheit', '°F'] } },
    concentration: { label: 'Concentration', properties: { dissolvedOxygen: 'Dissolved oxygen', nitrate: 'Nitrate',
        bloodGlucose: 'Blood glucose' },
        units: { milligramPerLitre: ['milligram per litre', 'mg/L'], microgramPerLitre: ['microgram per litre', 'µg/L'],
            millimolePerLitre: ['millimole per litre', 'mmol/L'], nanomolePerLitre: ['nanomole per litre', 'nmol/L'],
            milligramPerDecilitre: ['milligram per decilitre', 'mg/dL'] } },
    dimensionless: { label: 'Dimensionless', properties: { ph: 'pH' },
        units: { ph: ['pH unit', 'pH'], percent: ['percent', '%'], unitless: ['no unit', '1'] } },
    length: { label: 'Length', properties: { depth: 'Depth', bodyHeight: 'Body height' },
        units: { metre: ['metre', 'm'], centimetre: ['centimetre', 'cm'], millimetre: ['millimetre', 'mm'] } },
    mass: { label: 'Mass', properties: { bodyMass: 'Body mass' },
        units: { kilogram: ['kilogram', 'kg'], gram: ['gram', 'g'], milligram: ['milligram', 'mg'],
            pound: ['pound', 'lb'] } },
    pressure: { label: 'Pressure', properties: { bloodPressure: 'Blood pressure' },
        units: { millimetreOfMercury: ['millimetre of mercury', 'mmHg'], kilopascal: ['kilopascal', 'kPa'] } },
    rate: { label: 'Rate', properties: { heartRate: 'Heart rate', respiratoryRate: 'Respiratory rate' },
        units: { beatsPerMinute: ['beats per minute', 'bpm'], perMinute: ['per minute', '/min'] } },
    count: { label: 'Count', properties: { abundance: 'Abundance' }, units: {} },
    category: { label: 'Category', properties: { colour: 'Colour' }, units: {} }
};
const PROPERTY_VALUES = Object.fromEntries(Object.entries(DIMENSIONS).flatMap(([dim, d]) => [
    [dim, { label: d.label, description: `The dimension ${d.label.toLowerCase()}` }],
    ...Object.entries(d.properties).map(([k, label]) => [k, { label, parent: dim }])]));
const UNIT_VALUES = Object.fromEntries(Object.entries(DIMENSIONS).flatMap(([dim, d]) =>
    Object.entries(d.units).map(([k, [label, symbol]]) => [k, { label, symbol, description: dim }])));
/**
 * Guards that refuse a measurement whose unit is not one of its property's dimension, on a change of either field:
 * `binding` holds records with `propertyField` and `unitField`
 */
function unitMatchesProperty(binding, propertyField = 'property', unitField = 'unit') {
    const p = `$.data.${binding}.{id}.${propertyField}`;
    const u = `$.data.${binding}.{id}.${unitField}`;
    const list = (keys) => `[${keys.map((k) => `'${k}'`).join(', ')}]`;
    const wrong = Object.entries(DIMENSIONS).filter(([, d]) => Object.keys(d.units).length > 0)
        .map(([dim, d]) => `(${p} isin ${list([dim, ...Object.keys(d.properties)])} && ${u} !isin ${list(Object.keys(d.units))})`)
        .join(' || ');
    const reason = `${binding}: the unit is not one of the property's dimension`;
    return {
        unitMatchesProperty: { when: { path: u, if: `$trigger && ${p} && (${wrong})` },
            do: [{ command: 'reject', reason }] },
        propertyMatchesUnit: { when: { path: p, if: `$trigger && ${u} && (${wrong})` },
            do: [{ command: 'reject', reason }] }
    };
}
const instrument = n('instrument', 'instrument');
const protocol = n('protocol', 'protocol');
const sample = n('sample', 'sample');
const taxon = n('taxon', 'taxon');
const investigation = n('investigation', 'investigation');
const cards = { recordgrid: { itemmin: 'calc({size.control.md} * 9)' } };
/** A description-list term that shows a code by its label */
const coded = (term, labels) => [term, { options: options(labels) }];
const SAMPLE_STATUS = { collected: 'Collected', received: 'Received', stored: 'Stored', inAnalysis: 'In analysis',
    consumed: 'Consumed', disposed: 'Disposed' };
const SAMPLE_MATERIAL = { water: 'Water', sediment: 'Sediment', soil: 'Soil', tissue: 'Tissue', blood: 'Blood',
    dna: 'DNA extract', air: 'Air filter' };
const STORAGE = { roomTemperature: 'Room temperature', fridge: 'Fridge (4 °C)', minus20: 'Freezer (−20 °C)',
    minus80: 'Freezer (−80 °C)', liquidNitrogen: 'Liquid nitrogen' };
const RANK = { kingdom: 'Kingdom', phylum: 'Phylum', class: 'Class', order: 'Order', family: 'Family', genus: 'Genus',
    species: 'Species', subspecies: 'Subspecies' };
const NAME_STATUS = { accepted: 'Accepted', synonym: 'Synonym', doubtful: 'Doubtful' };
const PROTOCOL_STATUS = { draft: 'Draft', review: 'In review', approved: 'Approved', retired: 'Retired' };
const INVESTIGATION_STATUS = { proposed: 'Proposed', approved: 'Approved', active: 'Active', analysis: 'Analysis',
    completed: 'Completed', published: 'Published', withdrawn: 'Withdrawn' };
const INVESTIGATOR_ROLE = { principal: 'Principal investigator', coInvestigator: 'Co-investigator',
    postdoc: 'Postdoctoral researcher', student: 'Student', technician: 'Technician' };
const ASSAY_STATUS = { planned: 'Planned', running: 'Running', completed: 'Completed', failed: 'Failed' };

// ---- observation
const observationFlow = transitions(['preliminary', 'final', 'amended'],
    { preliminary: ['cancelled'], final: ['cancelled'], amended: ['cancelled'] });
const observation_ = bundle('observation', {
    title: 'Observations',
    sources: ['W3C SOSA-SSN (ideas)', 'ISO 19156 (ideas)', 'Fowler observation (ideas)', 'HL7 FHIR Observation statuses (CC0)'],
    references: [
        { name: property,
            summary: 'Properties an observation measures, under their dimension: a property\'s parent is its dimension',
            values: PROPERTY_VALUES },
        { name: measurementUnit,
            summary: 'Units a measurement is given in, of several dimensions: a unit\'s description names its dimension',
            values: UNIT_VALUES },
        { name: n('observation', 'result-quality'), summary: 'How far an observation’s result can be trusted',
            values: values({ unchecked: 'Unchecked', good: 'Good', suspect: 'Suspect', bad: 'Bad' }) },
        { name: n('observation', 'observation-status'), summary: 'Where an observation is in its life',
            values: values({ preliminary: 'Preliminary', final: 'Final', amended: 'Amended',
                cancelled: 'Cancelled' }) }
    ],
    models: [
        { name: n('observation', 'observation'),
            summary: 'An act of observing a property of a feature: the result, when, by what procedure and how good it is',
            purposes: ['record measurements in the field', 'readings of a property over time',
                'quality-checked observations', 'counts and categories observed'],
            fields: { featureOfInterest: F.str('Feature of interest', { required: true }),
                property: F.code(property, 'Property', { required: true }),
                phenomenonTime: F.dt('Observed at', { required: true }), resultTime: F.dt('Result at'),
                procedure: F.ref(protocol, 'Procedure'), observer: F.str('Observer'),
                quality: F.code(n('observation', 'result-quality'), 'Quality', { default: 'unchecked' }),
                status: F.code(n('observation', 'observation-status'), 'Status', { default: 'preliminary' }),
                collection: F.ref(n('observation', 'observation-collection'), 'Collection') },
            subtypes: {
                measurement: { summary: 'A result that is a number in a unit',
                    fields: { value: F.num('Value', { required: true }),
                        secondValue: F.num('Second value',
                            { description: 'The second number of a pair: the diastolic of a blood pressure' }),
                        unit: F.code(measurementUnit, 'Unit', { required: true }),
                        uncertainty: F.num('Uncertainty', { validators: { range: { min: 0 } } }) } },
                category: { summary: 'A result that is a code of a set',
                    fields: { resultCode: F.str('Result', { required: true }) } },
                count: { summary: 'A result that is a count',
                    fields: { resultCount: F.int('Count', { required: true, validators: { range: { min: 0 } } }) } },
                text: { summary: 'A result in words', fields: { resultText: F.str('Result', { required: true }) } }
            } },
        { name: n('observation', 'observation-collection'),
            summary: 'A set of observations made together: a survey visit, a run, a campaign',
            purposes: ['group observations of one visit', 'observations of a field campaign'],
            fields: { name: F.str('Name', { required: true }), madeOn: F.date('Made on'), note: F.str('Note') } }
    ],
    data: [
        { binding: 'observationCollections', dataset: n('observation', 'sample-collections'),
            model: n('observation', 'observation-collection'),
            records: { visitNov: { name: 'November river visit', madeOn: '2026-11-12' } } },
        { binding: 'temperatureSeries', dataset: n('observation', 'sample-temperature-series'),
            model: n('observation', 'observation'), records: {
            t06: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T06:00:00Z', value: 7.1, unit: 'celsius', quality: 'good', status: 'final' },
            t08: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T08:00:00Z', value: 7.4, unit: 'celsius', quality: 'good', status: 'final' },
            t10: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T10:00:00Z', value: 7.8, unit: 'celsius', quality: 'good', status: 'final' },
            t12: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T12:00:00Z', value: 8.1, unit: 'celsius', quality: 'good', status: 'final' },
            t14: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T14:00:00Z', value: 8.3, unit: 'celsius', quality: 'good', status: 'final' },
            t16: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T16:00:00Z', value: 7.9, unit: 'celsius', quality: 'good', status: 'final' }
        } },
        { binding: 'observations', dataset: n('observation', 'sample-observations'),
            model: n('observation', 'observation'), records: {
            o1: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T08:00:00Z', value: 7.4, unit: 'celsius', quality: 'good', status: 'final',
                observer: 'Chen Li', collection: 'visitNov' },
            o2: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T12:00:00Z', value: 8.1, unit: 'celsius', quality: 'good', status: 'final',
                observer: 'Chen Li', collection: 'visitNov' },
            o3: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'waterTemperature',
                phenomenonTime: '2026-11-12T16:00:00Z', value: 7.9, unit: 'celsius', quality: 'suspect',
                status: 'preliminary', observer: 'Chen Li', collection: 'visitNov' },
            o4: { subtype: 'measurement', featureOfInterest: 'River Lune, station A', property: 'dissolvedOxygen',
                phenomenonTime: '2026-11-12T08:00:00Z', value: 10.2, unit: 'milligramPerLitre', quality: 'good', status: 'final',
                observer: 'Ana Ruiz', collection: 'visitNov' },
            o5: { subtype: 'count', featureOfInterest: 'Pool below the weir', property: 'abundance',
                phenomenonTime: '2026-11-12T09:30:00Z', resultCount: 14, quality: 'unchecked', status: 'preliminary',
                observer: 'Ana Ruiz', collection: 'visitNov' },
            o6: { subtype: 'category', featureOfInterest: 'River Lune, station B', property: 'colour',
                phenomenonTime: '2026-11-12T10:00:00Z', resultCode: 'clear', quality: 'good', status: 'final',
                observer: 'Chen Li', collection: 'visitNov' },
            o7: { subtype: 'measurement', featureOfInterest: 'Participant P-014', property: 'heartRate',
                phenomenonTime: '2026-11-12T07:30:00Z', value: 64, unit: 'beatsPerMinute', quality: 'good',
                status: 'final', observer: 'Ana Ruiz' }
        } }
    ],
    logic: [{ name: n('observation', 'logic'), needs: { observations: { model: n('observation', 'observation') } },
        units: rules({
            observationFlow: statusFlow('observations', observationFlow),
            badNotFinal: { when: { path: '$.data.observations.{id}.status', is: 'final',
                if: "$.data.observations.{id}.quality === 'bad'" },
                do: [{ command: 'reject', reason: 'observations: a result of bad quality is not made final' }] },
            ...unitMatchesProperty('observations'),
            resultAfterObserved: { when: { path: '$.data.observations.{id}.resultTime',
                if: '$trigger && $trigger < $.data.observations.{id}.phenomenonTime' },
                do: [{ command: 'reject', reason: 'observations: the result comes after the observation' }] }
        }) }],
    patterns: [
        { name: n('observation', 'observation-table'),
            summary: 'Observations with their feature, property, time, quality and status',
            purposes: ['list of observations', 'check the quality of readings', 'field data table'],
            ...tableScreen({ id: 'observationTable', title: 'Observations', records: '$.data.observations',
                add: 'Add observation', phone: 2,
                cols: { featureOfInterest: 'Feature', property: 'Property', phenomenonTime: 'Observed at',
                    value: ['Value', 'value', { align: 'end', format: 'number' }], unit: 'Unit', quality: 'Quality',
                    status: 'Status' } }) },
        { name: n('observation', 'entry-form'),
            summary: 'Record one observation: the feature, the property, when, the result and its quality',
            purposes: ['enter a measurement', 'record a field observation', 'add a reading with its unit'],
            tree: { component: 'panel', _title: 'New observation', children: { form: { component: 'form',
                layout: grid(2), children: {
                feature: { component: 'textField', placement: { span: 2 }, _label: 'Feature of interest',
                    required: true, '<-value': '$.data.observations.o3.featureOfInterest' },
                property: { component: 'selectField', _label: 'Property', '<-value': '$.data.observations.o3.property',
                    options: options(Object.assign({}, ...Object.values(DIMENSIONS).map((d) => d.properties))) },
                time: { component: 'textField', _label: 'Observed at',
                    '<-value': '$.data.observations.o3.phenomenonTime' },
                value: { component: 'numberField', _label: 'Value', '<-value': '$.data.observations.o3.value' },
                unit: { component: 'selectField', _label: 'Unit', '<-value': '$.data.observations.o3.unit',
                    options: Object.fromEntries(Object.entries(UNIT_VALUES).map(([k, v]) => [k, { _label: v.symbol }])) },
                quality: { component: 'selectField', _label: 'Quality', '<-value': '$.data.observations.o3.quality',
                    options: options({ unchecked: 'Unchecked', good: 'Good', suspect: 'Suspect', bad: 'Bad' }) },
                observer: { component: 'textField', _label: 'Observer', '<-value': '$.data.observations.o3.observer' }
            }, actions: ok('Save observation') } } },
            params: { title: str('New observation', ['_title'], 'The heading') }, slots: {} },
        { name: n('observation', 'time-series'),
            summary: 'Measurements of a property drawn over time as a line, with the readings below',
            purposes: ['plot readings over time', 'time series of a sensor', 'trend of a measured property'],
            tree: { component: 'panel', _title: 'Water temperature', children: {
                chart: { component: 'chart', type: 'line', x: 'phenomenonTime',
                    legend: 'none', fractionDigits: 1, '<-records': '$.data.temperatureSeries',
                    series: { value: { field: 'value', _label: 'Value (°C)' } } },
                table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.temperatureSeries',
                    columns: columns({ phenomenonTime: ['Observed at', 'phenomenonTime', { minWidth: '8.75rem' }],
                        value: ['Value', 'value', { align: 'end', format: 'number' }],
                        quality: 'Quality' }) }
            } },
            params: { title: str('Water temperature', ['_title'], 'The heading'),
                observations: path('$.data.temperatureSeries', ['children.chart.<-records', 'children.table.<-items'],
                    'The observations of one property') },
            slots: {} }
    ]
});

// ---- measurement
/** The uncertainty budget: the combined uncertainty and the series' statistics over the components' table */
const uncertaintyBudget = (() => {
    const screen = tableScreen({ id: 'uncertaintyBudget', title: 'Uncertainty budget', records: '$.data.uncertainty',
        add: 'Add component', filter: false, phone: 2, extra: { where: { series: 'loggerA' } },
        cols: { source: 'Source',
            standardUncertainty: ['Uncertainty', 'standardUncertainty', { align: 'end' }], kind: 'Kind',
            squared: ['Squared', 'squared', { align: 'end' }] } });
    const stat = (label, field) => ({ component: 'card', children: { stat: { component: 'stat', _label: label,
        '<-value': `$.data.series.loggerA.${field}`, fractionDigits: 3, _unit: '°C' } } });
    screen.tree.children = { summary: { component: 'panel', padding: 'none',
        layout: { type: 'grid', cols: 3, collapseBelow: 'md', gap: 'md' },
        children: { combined: stat('Combined uncertainty', 'combinedUncertainty'), mean: stat('Mean', 'mean'),
            deviation: stat('Standard deviation', 'standardDeviation') } }, ...screen.tree.children };
    return screen;
})();
const measurement_ = bundle('measurement', {
    title: 'Measurement series',
    sources: ['QUDT (CC BY 4.0, adapted)', 'W3C SOSA-SSN (ideas)', 'JCGM GUM uncertainty terms (ideas)'],
    references: [{ name: n('measurement', 'uncertainty-kind'), summary: 'How an uncertainty component is evaluated',
        values: values({ typeA: 'Type A (statistical)', typeB: 'Type B (other means)' }) }],
    models: [
        { name: n('measurement', 'series'),
            summary: 'A run of readings of one property by one instrument at a fixed interval',
            purposes: ['logger data of a sensor', 'readings at a fixed interval', 'a measurement series'],
            fields: { name: F.str('Name', { required: true }), instrument: F.ref(instrument, 'Instrument'),
                property: F.code(property, 'Property', { required: true }), interval: F.qty(timeUnit, 'Interval'),
                unit: F.code(measurementUnit, 'Unit'), minimum: F.num('Lowest plausible'), maximum: F.num('Highest plausible'),
                calibration: F.ref(n('measurement', 'calibration'), 'Calibration',
                    { description: 'The calibration whose factor and offset its readings get' }),
                values: F.arr('Values', { description: 'Pairs of [time, value], oldest first' }),
                mean: F.num('Mean', { description: 'Kept by the logic: the mean of the calibrated readings' }),
                standardDeviation: F.num('Standard deviation',
                    { description: 'Kept by the logic: the sample standard deviation of the calibrated readings' }),
                combinedUncertainty: F.num('Combined uncertainty', { description:
                    'Kept by the logic: the square root of the sum of the squared components of its uncertainty budget' }) } },
        { name: n('measurement', 'reading'), summary: 'One reading of a series: its raw value and calibrated value',
            purposes: ['raw and calibrated readings', 'readings out of range'],
            fields: { series: F.ref(n('measurement', 'series'), 'Series', { required: true }),
                at: F.dt('At', { required: true }), raw: F.num('Raw', { required: true }),
                value: F.num('Calibrated', { description: 'Kept by the logic from the raw value and calibration' }),
                squaredValue: F.num('Squared', { description: 'Kept by the logic, summed for the standard deviation' }),
                outOfRange: F.bool('Out of range', { default: false }) } },
        { name: n('measurement', 'calibration'), summary: 'A calibration of an instrument: its factor and offset',
            purposes: ['calibration log of an instrument', 'when an instrument was calibrated',
                'factor and offset applied to readings'],
            fields: { instrument: F.ref(instrument, 'Instrument', { required: true }),
                instrumentName: F.str('Instrument name'),
                at: F.date('On', { required: true }), factor: F.num('Factor', { default: 1 }),
                offset: F.num('Offset', { default: 0 }), by: F.str('By'),
                certificate: F.ref(c('document', 'document'), 'Certificate'), note: F.str('Note') } },
        { name: n('measurement', 'uncertainty-component'),
            summary: 'One component of an uncertainty budget: its source, kind and standard uncertainty',
            purposes: ['uncertainty budget of a measurement', 'combine uncertainty components'],
            fields: { series: F.ref(n('measurement', 'series'), 'Series', { required: true }),
                source: F.str('Source', { required: true }),
                kind: F.code(n('measurement', 'uncertainty-kind'), 'Kind', { default: 'typeB' }),
                standardUncertainty: F.num('Standard uncertainty', { validators: { range: { min: 0 } } }),
                squared: F.num('Squared', { description: 'Kept by the logic, summed for the combined uncertainty' }) } },
        { name: n('measurement', 'calibration-with-instrument'),
            summary: 'A calibration joined with its instrument: the instrument’s name, model and room beside the factor and offset',
            purposes: ['calibrations with their instrument', 'calibration history by instrument', 'which instrument a certificate is for'],
            composes: { calibration: { model: n('measurement', 'calibration'), dataset: n('measurement', 'sample-calibrations') },
                instrument: { model: instrument, dataset: n('instrument', 'sample-instruments'), join: 'calibration.instrument' } },
            fields: { at: F.date('On', { from: 'calibration.at' }), instrumentName: F.str('Instrument', { from: 'instrument.name' }),
                modelName: F.str('Model', { from: 'instrument.modelName' }), room: F.str('Room', { from: 'instrument.room' }),
                factor: F.num('Factor', { from: 'calibration.factor' }), offset: F.num('Offset', { from: 'calibration.offset' }),
                by: F.str('By', { from: 'calibration.by' }) } }
    ],
    data: [
        { binding: 'series', dataset: n('measurement', 'sample-series'), model: n('measurement', 'series'), records: {
            loggerA: { name: 'Station A logger', instrument: 'probeA', property: 'waterTemperature',
                interval: { value: 15, unit: 'minute' }, unit: 'celsius', minimum: -2, maximum: 35,
                calibration: 'k2026', mean: 7.775, standardDeviation: 0.309, combinedUncertainty: 0.0651 } } },
        { binding: 'readings', dataset: n('measurement', 'sample-readings'), model: n('measurement', 'reading'),
            records: {
            r0800: { series: 'loggerA', at: '2026-11-12T08:00:00Z', raw: 7.31, value: 7.4, squaredValue: 54.76, outOfRange: false },
            r0815: { series: 'loggerA', at: '2026-11-12T08:15:00Z', raw: 7.42, value: 7.51, squaredValue: 56.4001, outOfRange: false },
            r0830: { series: 'loggerA', at: '2026-11-12T08:30:00Z', raw: 7.6, value: 7.69, squaredValue: 59.1361, outOfRange: false },
            r0845: { series: 'loggerA', at: '2026-11-12T08:45:00Z', raw: 7.71, value: 7.8, squaredValue: 60.84, outOfRange: false },
            r0900: { series: 'loggerA', at: '2026-11-12T09:00:00Z', raw: 7.95, value: 8.04, squaredValue: 64.6416, outOfRange: false },
            r0915: { series: 'loggerA', at: '2026-11-12T09:15:00Z', raw: 8.12, value: 8.21, squaredValue: 67.4041, outOfRange: false }
        } },
        { binding: 'calibrations', dataset: n('measurement', 'sample-calibrations'),
            model: n('measurement', 'calibration'), records: {
            k2025: { instrument: 'probeA', instrumentName: 'Temperature probe A', at: '2025-11-03', factor: 1.002, offset: 0.06, by: 'Field lab' },
            k2026: { instrument: 'probeA', instrumentName: 'Temperature probe A', at: '2026-11-02', factor: 1, offset: 0.09, by: 'Field lab',
                note: 'Two-point check at 0 and 25 °C' },
            kSpec: { instrument: 'spectro', instrumentName: 'UV-Vis spectrometer', at: '2026-09-20', factor: 0.998, offset: 0, by: 'Vendor' }
        } },
        { binding: 'uncertainty', dataset: n('measurement', 'sample-uncertainty'),
            model: n('measurement', 'uncertainty-component'), records: {
            repeat: { series: 'loggerA', source: 'Repeatability', kind: 'typeA', standardUncertainty: 0.03,
                squared: 0.0009 },
            calib: { series: 'loggerA', source: 'Calibration certificate', kind: 'typeB', standardUncertainty: 0.05,
                squared: 0.0025 },
            resolution: { series: 'loggerA', source: 'Resolution', kind: 'typeB', standardUncertainty: 0.029,
                squared: 0.000841 }
        } }
    ],
    // The statistics of a series sum only its own readings and uncertainty components (sumWhere and countWhere on series)
    logic: [{ name: n('measurement', 'logic'), needs: { series: { model: n('measurement', 'series') },
        readings: { model: n('measurement', 'reading') },
        calibrations: { model: n('measurement', 'calibration') },
        uncertainty: { model: n('measurement', 'uncertainty-component') } },
        units: rules({
            applyCalibration: { when: { path: '$.data.readings.{id}.raw' },
                do: [{ command: 'set', target: '$.data.readings.{id}.value',
                    value: `{{ round($trigger * coalesce(at(at($.data.calibrations, at(at($.data.series, $.data.readings.{id}.series), 'calibration')), 'factor'), 1) + coalesce(at(at($.data.calibrations, at(at($.data.series, $.data.readings.{id}.series), 'calibration')), 'offset'), 0), 3) }}` }] },
            outOfRange: { when: { path: '$.data.readings.{id}.value' },
                do: [{ command: 'set', target: '$.data.readings.{id}.outOfRange',
                    value: `{{ $trigger < coalesce(at(at($.data.series, $.data.readings.{id}.series), 'minimum'), $trigger) || $trigger > coalesce(at(at($.data.series, $.data.readings.{id}.series), 'maximum'), $trigger) }}` }] },
            squareReading: { when: { path: '$.data.readings.{id}.value' },
                do: [{ command: 'set', target: '$.data.readings.{id}.squaredValue',
                    value: '{{ round($trigger * $trigger, 6) }}' }] },
            seriesStatistics: { when: { path: '$.data.readings.{id}.squaredValue',
                if: '!!$.data.readings.{id}.series && countWhere($.data.readings, { series: $.data.readings.{id}.series }) > 1' },
                do: [{ command: 'set', target: '$.data.series.{{ $.data.readings.{id}.series }}.mean',
                    value: "{{ round(sumWhere($.data.readings, 'value', { series: $.data.readings.{id}.series }) / countWhere($.data.readings, { series: $.data.readings.{id}.series }), 3) }}" },
                { command: 'set', target: '$.data.series.{{ $.data.readings.{id}.series }}.standardDeviation',
                    value: "{{ round(abs((sumWhere($.data.readings, 'squaredValue', { series: $.data.readings.{id}.series }) - sumWhere($.data.readings, 'value', { series: $.data.readings.{id}.series }) * sumWhere($.data.readings, 'value', { series: $.data.readings.{id}.series }) / countWhere($.data.readings, { series: $.data.readings.{id}.series })) / (countWhere($.data.readings, { series: $.data.readings.{id}.series }) - 1)) ** 0.5, 3) }}" }] },
            squareComponent: { when: { path: '$.data.uncertainty.{id}.standardUncertainty' },
                do: [{ command: 'set', target: '$.data.uncertainty.{id}.squared',
                    value: '{{ round($trigger * $trigger, 9) }}' }] },
            combineUncertainty: { when: { path: '$.data.uncertainty.{id}.squared',
                if: '!!$.data.uncertainty.{id}.series' },
                do: [{ command: 'set', target: '$.data.series.{{ $.data.uncertainty.{id}.series }}.combinedUncertainty',
                    value: "{{ round(sumWhere($.data.uncertainty, 'squared', { series: $.data.uncertainty.{id}.series }) ** 0.5, 4) }}" }] }
        }) }],
    patterns: [
        { name: n('measurement', 'live-chart'),
            summary: 'A series drawn as it arrives: raw and calibrated values over time, with the latest value',
            purposes: ['watch a sensor live', 'chart of a logger series', 'raw against calibrated readings'],
            tree: { component: 'panel', _title: 'Station A logger', children: {
                latest: { component: 'panel', layout: { type: 'grid', cols: 3, gap: 'lg' }, children: {
                    now: { component: 'stat', _label: 'Latest', '<-value': '$.data.readings.r0915.value', _unit: '°C',
                        fractionDigits: 2 },
                    raw: { component: 'stat', _label: 'Raw', '<-value': '$.data.readings.r0915.raw', _unit: '°C',
                        fractionDigits: 2 },
                    interval: { component: 'stat', _label: 'Every', value: 15, _unit: 'min' } } },
                chart: { component: 'chart', type: 'line', _title: 'Readings', x: 'at', fractionDigits: 2,
                    '<-records': '$.data.readings',
                    series: { raw: { field: 'raw', _label: 'Raw' }, value: { field: 'value', _label: 'Calibrated' } } }
            } },
            params: { title: str('Station A logger', ['_title'], 'The heading'),
                readings: path('$.data.readings', ['children.chart.<-records'], 'The readings of the series') },
            slots: {} },
        { name: n('measurement', 'series-table'), summary: 'The readings of a series with raw, calibrated and range flags',
            purposes: ['table of logger readings', 'find readings out of range', 'export a series'],
            ...tableScreen({ id: 'seriesTable', title: 'Readings', records: '$.data.readings', add: false, phone: 2,
                cols: { at: ['At', 'at', { minWidth: '12rem' }], value: ['Calibrated', 'value', { align: 'end', format: 'number' }],
                    raw: ['Raw', 'raw', { align: 'end', format: 'number' }], outOfRange: 'Out of range' } }) },
        { name: n('measurement', 'calibration-log'),
            summary: 'Every calibration of the instruments, with factor, offset and who did it',
            purposes: ['calibration history', 'when is the next calibration', 'calibration certificates'],
            ...tableScreen({ phone: 2, id: 'calibrationLog', title: 'Calibrations', records: '$.data.calibrations',
                add: 'Log calibration',
                cols: { at: 'On', instrumentName: 'Instrument', factor: ['Factor', 'factor', { align: 'end' }],
                    offset: ['Offset', 'offset', { align: 'end' }], by: 'By', note: 'Note' } }) },
        { name: n('measurement', 'uncertainty-budget'),
            summary: 'The components of an uncertainty budget and their squares, summed into the combined uncertainty',
            purposes: ['uncertainty budget', 'combine standard uncertainties', 'type A and type B components'],
            ...uncertaintyBudget }
    ]
});

// ---- sample
const sampleFlow = transitions(['collected', 'received', 'stored', 'inAnalysis', 'consumed'],
    { stored: ['disposed'], inAnalysis: ['stored'], received: ['disposed'] });
const sample_ = bundle('sample', {
    title: 'Samples',
    sources: ['W3C SOSA Sample (ideas)', 'OBI (CC BY 4.0, ideas)', 'Darwin Core MaterialSample (CC BY 4.0, ideas)'],
    references: [
        { name: n('sample', 'material'), summary: 'What a sample is made of',
            values: values(SAMPLE_MATERIAL) },
        { name: n('sample', 'storage-condition'), summary: 'How a sample is kept',
            values: values(STORAGE) },
        { name: n('sample', 'sample-status'), summary: 'Where a sample is in its life',
            values: values({ collected: 'Collected', received: 'Received', stored: 'Stored', inAnalysis: 'In analysis',
                consumed: 'Consumed', disposed: 'Disposed' }) }
    ],
    models: [
        { name: sample,
            summary: 'A physical sample of a feature: who took it, where and when, what it is, how much and where it is kept',
            purposes: ['register of lab samples', 'where a sample is stored', 'samples taken in the field',
                'aliquots of a sample', 'chain of custody'],
            fields: { identifier: F.str('Sample ID', { required: true }),
                sampledFeature: F.str('Sampled feature'), collectedAt: F.ref(PLACE, 'Collected at'),
                collectedBy: F.ref(PARTY, 'Collected by'), collector: F.str('Collector'),
                collectedOn: F.date('Collected on'), material: F.code(n('sample', 'material'), 'Material'),
                amount: F.qty(volumeUnit, 'Amount'),
                storage: F.code(n('sample', 'storage-condition'), 'Storage'), box: F.str('Box'),
                position: F.str('Position', { validators: { pattern: '^[a-h][0-9]{2}$' } }),
                parent: F.ref(sample, 'Derived from'),
                keeper: F.str('Kept by',
                    { description: 'Who has the sample now: the last hand-over’s receiver, kept by the logic' }),
                status: F.code(n('sample', 'sample-status'), 'Status', { default: 'collected' }) },
            subtypes: {
                materialSample: { summary: 'A sample taken from a feature' },
                aliquot: { summary: 'A portion of a sample, the same material' },
                subsample: { summary: 'A part of a sample, prepared or fractionated',
                    fields: { preparation: F.str('Preparation') } }
            } },
        { name: n('sample', 'custody-transfer'), summary: 'A hand-over of a sample from one keeper to another',
            purposes: ['chain of custody of a sample', 'who had a sample when'],
            fields: { sample: F.ref(sample, 'Sample', { required: true }), from: F.str('From', { required: true }),
                to: F.str('To', { required: true }), at: F.dt('At', { required: true }), note: F.str('Note') } },
        { name: n('sample', 'box-position'), summary: 'A position in a storage box and the sample that fills it',
            purposes: ['freezer box layout', 'free places in a box'],
            fields: { box: F.str('Box', { required: true }), position: F.str('Position', { required: true }),
                label: F.str('Label', { description: 'The sample ID, or empty for a free place' }),
                sample: F.ref(sample, 'Sample') } },
        { name: n('sample', 'sample-label'),
            summary: 'A sample joined with the sample it came from and the place it was collected: what a label or card shows',
            purposes: ['sample with its parent and site', 'where an aliquot came from', 'sample label details'],
            composes: { sample: { model: n('sample', 'sample'), dataset: n('sample', 'sample-samples') },
                parent: { model: n('sample', 'sample'), dataset: n('sample', 'sample-samples'), join: 'sample.parent' },
                site: { model: PLACE, dataset: c('place', 'sample-places'), join: 'sample.collectedAt' } },
            fields: { identifier: F.str('Identifier', { from: 'sample.identifier' }),
                material: F.str('Material', { from: 'sample.material' }), storage: F.str('Storage', { from: 'sample.storage' }),
                box: F.str('Box', { from: 'sample.box' }), position: F.str('Position', { from: 'sample.position' }),
                status: F.str('Status', { from: 'sample.status' }),
                parentIdentifier: F.str('From sample', { from: 'parent.identifier' }),
                feature: F.str('Sampled feature',
                    { expression: "coalesce($.sample.sampledFeature, $.parent ? $.parent.sampledFeature : null, '')" }),
                site: F.str('Collected at', { from: 'site.name' }) } }
    ],
    data: [
        { binding: 'samples', dataset: n('sample', 'sample-samples'), model: sample, records: {
            rlA1: { subtype: 'materialSample', identifier: 'RL-A-001', sampledFeature: 'River Lune, station A',
                collector: 'Chen Li', collectedOn: '2026-11-12', material: 'water',
                amount: { value: 1, unit: 'litre' }, storage: 'fridge', status: 'inAnalysis', keeper: 'Ben Okafor' },
            rlA1a: { subtype: 'aliquot', identifier: 'RL-A-001-a', parent: 'rlA1', material: 'water',
                amount: { value: 50, unit: 'millilitre' }, storage: 'minus80', box: 'Box 7', position: 'a01',
                status: 'stored' },
            rlA1b: { subtype: 'aliquot', identifier: 'RL-A-001-b', parent: 'rlA1', material: 'water',
                amount: { value: 50, unit: 'millilitre' }, storage: 'minus80', box: 'Box 7', position: 'a02',
                status: 'stored' },
            rlA1d: { subtype: 'subsample', identifier: 'RL-A-001-dna', parent: 'rlA1', material: 'dna',
                preparation: 'eDNA extraction', amount: { value: 0.2, unit: 'millilitre' }, storage: 'minus20',
                box: 'Box 7', position: 'b01', status: 'stored' },
            rlB1: { subtype: 'materialSample', identifier: 'RL-B-001', sampledFeature: 'River Lune, station B',
                collector: 'Ana Ruiz', collectedOn: '2026-11-12', material: 'sediment',
                amount: { value: 0.5, unit: 'litre' }, storage: 'fridge', status: 'received' }
        } },
        { binding: 'custody', dataset: n('sample', 'sample-custody'), model: n('sample', 'custody-transfer'), records: {
            t1: { sample: 'rlA1', from: 'Chen Li', to: 'Courier', at: '2026-11-12T15:00:00Z' },
            t2: { sample: 'rlA1', from: 'Courier', to: 'Field lab reception', at: '2026-11-13T09:10:00Z' },
            t3: { sample: 'rlA1', from: 'Field lab reception', to: 'Ben Okafor', at: '2026-11-13T11:00:00Z',
                note: 'For filtration' }
        } },
        { binding: 'boxPositions', dataset: n('sample', 'sample-box-positions'), model: n('sample', 'box-position'),
            records: Object.fromEntries(['a', 'b', 'c'].flatMap((row) => ['01', '02', '03', '04'].map((col) => {
                const key = `${row}${col}`;
                const filled = { a01: ['RL-A-001-a', 'rlA1a'], a02: ['RL-A-001-b', 'rlA1b'],
                    b01: ['RL-A-001-dna', 'rlA1d'] }[key];
                return [key, { box: 'Box 7', position: key.toUpperCase(), label: filled ? filled[0] : 'Free',
                    ...(filled ? { sample: filled[1] } : {}) }];
            }))) }
    ],
    logic: [{ name: n('sample', 'logic'), needs: { samples: { model: sample },
        custody: { model: n('sample', 'custody-transfer') } }, units: rules({
        sampleFlow: statusFlow('samples', sampleFlow),
        notOwnParent: { when: { path: '$.data.samples.{id}.parent', if: "$trigger === '{id}'" },
            do: [{ command: 'reject', reason: 'samples: a sample is not derived from itself' }] },
        storedHasStorage: { when: { path: '$.data.samples.{id}.status', is: 'stored',
            if: '!$.data.samples.{id}.storage' },
            do: [{ command: 'reject', reason: 'samples: a stored sample names its storage' }] },
        custodyToAnother: { when: { path: '$.data.custody.{id}.to', if: '$trigger === $.data.custody.{id}.from' },
            do: [{ command: 'reject', reason: 'custody: a hand-over goes to another keeper' }] },
        custodyUnbroken: { when: { path: '$.data.custody.{id}.from',
            if: "!!$trigger && !!at(at($.data.samples, $.data.custody.{id}.sample), 'keeper') && $trigger !== at(at($.data.samples, $.data.custody.{id}.sample), 'keeper')" },
            do: [{ command: 'reject', reason: 'custody: a hand-over starts from the sample’s keeper' }] },
        keeperOnHandOver: { when: { path: '$.data.custody.{id}.to', if: '!!$trigger && !!$.data.custody.{id}.sample' },
            do: [{ command: 'set', target: '$.data.samples.{{ $.data.custody.{id}.sample }}.keeper', value: '$trigger' }] }
    }) }],
    components: [
    { name: n('sample', 'sample-card'),
        summary: 'A sample on a card: its identifier, material and amount, where it is stored and what it came from', category: 'content',
        purposes: ['sample card', 'where a sample is stored', 'aliquot and its parent at a glance'],
        tree: { component: 'card', padding: 'sm', _title: 'RL-A-001-a', _subtitle: 'Aliquot of RL-A-001, River Lune, station A',
            children: { badges: { component: 'toolbar', overflow: 'wrap', children: {
                material: { component: 'badge', variant: 'outline', _text: 'Water, 50 mL' },
                storage: { component: 'badge', variant: 'soft', tone: 'info', _text: '−80 °C, Box 7 a01' },
                status: { component: 'badge', variant: 'soft', tone: 'success', _text: 'Stored' } } } } },
        exposes: [{ path: '_title', description: 'The sample’s identifier' },
            { path: '_subtitle', description: 'What it came from and where it was collected' },
            { path: 'children.badges.children.material._text', description: 'Its material and amount' },
            { path: 'children.badges.children.storage._text', description: 'Where it is stored: temperature, box and position' },
            { path: 'children.badges.children.status._text', description: 'Its status' }] }
    ],
    patterns: [
        { name: n('sample', 'sample-register'), summary: 'Every sample with its material, storage, place and status',
            purposes: ['register of samples', 'find a sample', 'samples by status'],
            ...tableScreen({ phone: 2, id: 'sampleRegister', title: 'Samples', records: '$.data.samples', add: 'Register sample',
                cols: { identifier: 'Sample ID', status: 'Status', material: 'Material', storage: 'Storage',
                    box: 'Box', position: 'Position', collectedOn: 'Collected' } }) },
        { name: n('sample', 'freezer-box'),
            summary: 'A storage box as a grid of positions, each with the sample in it or free',
            purposes: ['freezer box layout', 'find a free position', 'where an aliquot is stored'],
            tree: { component: 'panel', _title: 'Box 7', _description: 'Freezer 2, shelf 3, −80 °C', children: {
                grid: { component: 'recordGrid', '<-records': '$.data.boxPositions', where: { box: 'Box 7' },
                    theme: { recordgrid: { itemmin: 'calc({size.control.md} * 3.5)',
                        itemheight: 'calc({size.control.md} * 2.5)' } },
                    row: { component: 'card', padding: 'sm', '<-_title': '$row.position',
                        '<-_subtitle': '$row.label' } }
            } },
            params: { title: str('Box 7', ['_title'], 'The heading'),
                positions: path('$.data.boxPositions', ['children.grid.<-records'], 'The positions of the box') },
            slots: {} },
        { name: n('sample', 'lineage-tree'),
            summary: 'A sample and the aliquots and subsamples made from it as a tree, beside the one picked',
            purposes: ['aliquots of a sample', 'what was derived from a sample', 'sample lineage'],
            tree: { component: 'panel', _title: 'Lineage', layout: grid(3), children: {
                tree: { component: 'tree', placement: { span: 1 }, '<-records': '$.data.samples', parentField: 'parent',
                    labelField: 'identifier', selectable: 'single', expanded: ['rlA1'],
                    row: { component: 'text', truncate: 1, '<-_text': '$row.identifier' } },
                detail: section('Sample', { terms: terms('$.data.samples.rlA1d',
                    { identifier: 'Sample ID', material: coded('Material', SAMPLE_MATERIAL), preparation: 'Preparation',
                        storage: coded('Storage', STORAGE), position: 'Position', status: coded('Status', SAMPLE_STATUS) }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Lineage', ['_title'], 'The heading'),
                samples: path('$.data.samples', ['children.tree.<-records'], 'The samples, each naming its parent'),
                sample: path('$.data.samples.rlA1d', ['children.detail.children.terms.<-record'],
                    'The sample described') },
            slots: {} },
        { name: n('sample', 'label-print'), summary: 'A sample label with its code and the facts printed on the tube',
            purposes: ['print a sample label', 'label a tube with a code', 'barcode of a sample'],
            tree: { component: 'panel', _title: 'Label', layout: grid(2), children: {
                code: section('Code', { qr: { component: 'qrCode', value: 'RL-A-001-a', _label: 'RL-A-001-a' } }),
                facts: section('Printed', { terms: terms('$.data.samples.rlA1a',
                    { identifier: 'Sample ID', material: coded('Material', SAMPLE_MATERIAL),
                        storage: coded('Storage', STORAGE), box: 'Box', position: 'Position' }),
                    print: { component: 'toolbar', align: 'end',
                        children: { print: { component: 'button', icon: 'printer', _title: 'Print' } } } })
            } },
            params: { title: str('Label', ['_title'], 'The heading'),
                sample: path('$.data.samples.rlA1a', ['children.facts.children.terms.<-record'], 'The sample') },
            slots: {} }
    ]
});

// ---- taxon
const taxon_ = bundle('taxon', {
    title: 'Taxa',
    sources: ['Darwin Core (CC BY 4.0, terms)', 'GBIF backbone taxonomy (CC BY 4.0, sample names as facts)'],
    references: [
        { name: n('taxon', 'taxon-rank'), summary: 'The ranks of a taxonomy, from kingdom down',
            values: values({ kingdom: 'Kingdom', phylum: 'Phylum', class: 'Class', order: 'Order', family: 'Family',
                genus: 'Genus', species: 'Species', subspecies: 'Subspecies' }) },
        { name: taxon, summary: 'Taxa as a hierarchy, coded by the camelCased scientific name',
            values: values({ plantae: 'Plantae', animalia: 'Animalia',
                fagaceae: { label: 'Fagaceae', parent: 'plantae' },
                quercus: { label: 'Quercus', parent: 'fagaceae' },
                quercusRobur: { label: 'Quercus robur', parent: 'quercus' },
                quercusPetraea: { label: 'Quercus petraea', parent: 'quercus' },
                salmonidae: { label: 'Salmonidae', parent: 'animalia' },
                salmo: { label: 'Salmo', parent: 'salmonidae' },
                salmoTrutta: { label: 'Salmo trutta', parent: 'salmo' },
                salmoSalar: { label: 'Salmo salar', parent: 'salmo' } }) },
        { name: n('taxon', 'name-status'), summary: 'Whether a name is the accepted one',
            values: values({ accepted: 'Accepted', synonym: 'Synonym', doubtful: 'Doubtful' }) }
    ],
    models: [
        { name: n('taxon', 'taxon-name'),
            summary: 'A scientific name: its authorship, rank, place in the tree and whether it is accepted',
            purposes: ['taxonomy of a project', 'accepted names and synonyms', 'browse species by family'],
            fields: { scientificName: F.str('Scientific name', { required: true }), authorship: F.str('Authorship'),
                rank: F.code(n('taxon', 'taxon-rank'), 'Rank', { required: true }),
                nameStatus: F.code(n('taxon', 'name-status'), 'Status', { default: 'accepted' }),
                accepted: F.ref(n('taxon', 'taxon-name'), 'Accepted name'),
                parent: F.ref(n('taxon', 'taxon-name'), 'Parent'), taxon: F.code(taxon, 'Taxon'),
                vernacular: F.str('Common name'), backboneId: F.str('Backbone ID') } },
        { name: n('taxon', 'vernacular-name'), summary: 'A common name of a taxon in a language',
            purposes: ['common names of a species', 'names in other languages'],
            fields: { taxon: F.code(taxon, 'Taxon', { required: true }), language: F.str('Language'),
                name: F.str('Name', { required: true }) } }
    ],
    data: [
        { binding: 'taxonNames', dataset: n('taxon', 'sample-names'), model: n('taxon', 'taxon-name'), records: {
            plantae: { nameStatus: 'accepted', scientificName: 'Plantae', rank: 'kingdom', taxon: 'plantae' },
            fagaceae: { nameStatus: 'accepted', scientificName: 'Fagaceae', authorship: 'Dumort.', rank: 'family', parent: 'plantae',
                taxon: 'fagaceae' },
            quercus: { nameStatus: 'accepted', scientificName: 'Quercus', authorship: 'L.', rank: 'genus', parent: 'fagaceae',
                taxon: 'quercus' },
            quercusRobur: { nameStatus: 'accepted', scientificName: 'Quercus robur', authorship: 'L.', rank: 'species', parent: 'quercus',
                taxon: 'quercusRobur', vernacular: 'English oak' },
            quercusPedunculata: { scientificName: 'Quercus pedunculata', authorship: 'Ehrh.', rank: 'species',
                nameStatus: 'synonym', accepted: 'quercusRobur', parent: 'quercus', taxon: 'quercusRobur' },
            quercusPetraea: { nameStatus: 'accepted', scientificName: 'Quercus petraea', authorship: '(Matt.) Liebl.', rank: 'species',
                parent: 'quercus', taxon: 'quercusPetraea', vernacular: 'Sessile oak' }
        } },
        { binding: 'vernacularNames', dataset: n('taxon', 'sample-vernacular-names'),
            model: n('taxon', 'vernacular-name'), records: {
            v1: { taxon: 'quercusRobur', language: 'English', name: 'English oak' },
            v2: { taxon: 'quercusRobur', language: 'German', name: 'Stieleiche' },
            v3: { taxon: 'quercusRobur', language: 'French', name: 'Chêne pédonculé' },
            v4: { taxon: 'quercusRobur', language: 'Spanish', name: 'Roble común' }
        } }
    ],
    logic: [{ name: n('taxon', 'logic'), needs: { taxonNames: { model: n('taxon', 'taxon-name') } }, units: rules({
        synonymNamesAccepted: { when: { path: '$.data.taxonNames.{id}.nameStatus', is: 'synonym',
            if: '!$.data.taxonNames.{id}.accepted' },
            do: [{ command: 'reject', reason: 'taxonNames: a synonym names its accepted name' }] },
        notOwnParent: { when: { path: '$.data.taxonNames.{id}.parent', if: "$trigger === '{id}'" },
            do: [{ command: 'reject', reason: 'taxonNames: a taxon is not its own parent' }] },
        acceptedIsOther: { when: { path: '$.data.taxonNames.{id}.accepted', if: "$trigger === '{id}'" },
            do: [{ command: 'reject', reason: 'taxonNames: a synonym points to another name' }] }
    }) }],
    patterns: [
        { name: n('taxon', 'taxonomy-browser'), summary: 'The taxonomy as a tree from kingdom to species, beside the name picked',
            purposes: ['browse a taxonomy', 'species of a genus', 'where a species sits in the tree'],
            tree: { component: 'panel', _title: 'Taxonomy', layout: grid(3), children: {
                tree: { component: 'tree', placement: { span: 1 }, '<-records': '$.data.taxonNames',
                    parentField: 'parent', labelField: 'scientificName', selectable: 'single',
                    expanded: ['plantae', 'fagaceae', 'quercus'],
                    row: { component: 'text', truncate: 1, '<-_text': '$row.scientificName' } },
                detail: section('Name', { terms: terms('$.data.taxonNames.quercusRobur',
                    { scientificName: 'Scientific name', authorship: 'Authorship', rank: coded('Rank', RANK),
                        nameStatus: coded('Status', NAME_STATUS),
                        vernacular: 'Common name' }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Taxonomy', ['_title'], 'The heading'),
                names: path('$.data.taxonNames', ['children.tree.<-records'], 'The names, each naming its parent') },
            slots: {} },
        { name: n('taxon', 'name-search'), summary: 'Search scientific names, with rank, status and common name',
            purposes: ['look up a species name', 'find synonyms', 'name search'],
            ...tableScreen({ phone: 2, id: 'nameSearch', title: 'Names', records: '$.data.taxonNames', add: 'Add name',
                cols: { scientificName: 'Scientific name', rank: 'Rank', nameStatus: 'Status',
                    authorship: 'Authorship', vernacular: 'Common name' } }) },
        { name: n('taxon', 'species-page'), summary: 'A species: its name and place in the tree, and its common names',
            purposes: ['species profile', 'about a species', 'common names of a species'],
            tree: { component: 'panel', _title: 'Quercus robur', _description: 'English oak', layout: grid(2),
                children: {
                    facts: section('Name', { terms: terms('$.data.taxonNames.quercusRobur',
                        { authorship: 'Authorship', rank: coded('Rank', RANK), nameStatus: coded('Status', NAME_STATUS) }) }),
                    names: section('Common names', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.vernacularNames', where: { taxon: 'quercusRobur' },
                        columns: columns({ language: 'Language', name: 'Name' }) } })
                } },
            params: { title: str('Quercus robur', ['_title'], 'The heading'),
                species: path('$.data.taxonNames.quercusRobur', ['children.facts.children.terms.<-record'],
                    'The species') },
            slots: {} }
    ]
});

// ---- occurrence
const occurrence_ = bundle('occurrence', {
    title: 'Occurrences',
    sources: ['Darwin Core (CC BY 4.0, terms)'],
    references: [
        { name: n('occurrence', 'basis-of-record'), summary: 'What an occurrence record is based on',
            values: values({ humanObservation: 'Human observation', machineObservation: 'Machine observation',
                preservedSpecimen: 'Preserved specimen', livingSpecimen: 'Living specimen',
                materialSample: 'Material sample' }) },
        { name: n('occurrence', 'life-stage'), summary: 'Life stages of an organism',
            values: values({ egg: 'Egg', larva: 'Larva', juvenile: 'Juvenile', adult: 'Adult', unknown: 'Unknown' }) },
        { name: n('occurrence', 'sex'), summary: 'The sex of an organism as recorded',
            values: values({ female: 'Female', male: 'Male', mixed: 'Mixed', unknown: 'Unknown' }) }
    ],
    models: [
        { name: n('occurrence', 'occurrence'),
            summary: 'An organism or group seen at a place and time: what it was, how many, and on what basis',
            purposes: ['species records on a map', 'what was seen where and when', 'biodiversity survey records',
                'occurrence data'],
            fields: { scientificName: F.str('Scientific name', { required: true }), taxon: F.code(taxon, 'Taxon'),
                place: F.ref(PLACE, 'Place'), locality: F.str('Locality'),
                lat: F.num('Latitude', { validators: { range: { min: -90, max: 90 } } }),
                lng: F.num('Longitude', { validators: { range: { min: -180, max: 180 } } }),
                eventDate: F.date('Date', { required: true }), recordedBy: F.str('Recorded by'),
                basisOfRecord: F.code(n('occurrence', 'basis-of-record'), 'Basis', { default: 'humanObservation' }),
                count: F.int('Count', { default: 1, validators: { range: { min: 0 } } }),
                lifeStage: F.code(n('occurrence', 'life-stage'), 'Life stage'),
                sex: F.code(n('occurrence', 'sex'), 'Sex') } },
        { name: n('occurrence', 'identification'), summary: 'A dated identification of an occurrence as a taxon',
            purposes: ['who identified a specimen as what', 'identification history'],
            classifies: { of: n('occurrence', 'occurrence'), by: taxon },
            fields: { identifiedBy: F.str('Identified by'), remarks: F.str('Remarks') } },
        { name: n('occurrence', 'specimen'),
            summary: 'A preserved occurrence in a collection: its catalogue number, institution and preparation',
            purposes: ['museum specimens', 'herbarium sheets', 'collection catalogue'],
            extends: n('occurrence', 'occurrence'),
            fields: { catalogNumber: F.str('Catalogue number'), institution: F.ref(PARTY, 'Institution'),
                institutionName: F.str('Institution name'), preparation: F.str('Preparation') } }
    ],
    data: [
        { binding: 'occurrences', dataset: n('occurrence', 'sample-occurrences'),
            model: n('occurrence', 'occurrence'), records: {
            oc1: { scientificName: 'Salmo trutta', taxon: 'salmoTrutta', locality: 'River Lune, station A',
                lat: 54.05, lng: -2.8, eventDate: '2026-11-12', recordedBy: 'Ana Ruiz', count: 14,
                lifeStage: 'juvenile', basisOfRecord: 'humanObservation' },
            oc2: { scientificName: 'Salmo salar', taxon: 'salmoSalar', locality: 'River Lune, weir',
                lat: 54.07, lng: -2.75, eventDate: '2026-11-12', recordedBy: 'Ana Ruiz', count: 2, lifeStage: 'adult',
                basisOfRecord: 'humanObservation' },
            oc3: { scientificName: 'Quercus robur', taxon: 'quercusRobur', locality: 'Bank woodland', lat: 54.1,
                lng: -2.7, eventDate: '2026-06-03', recordedBy: 'Chen Li', count: 31,
                basisOfRecord: 'humanObservation' },
            oc4: { scientificName: 'Quercus petraea', taxon: 'quercusPetraea', locality: 'Upper valley', lat: 54.2,
                lng: -2.6, eventDate: '2026-06-03', recordedBy: 'Chen Li', count: 1,
                basisOfRecord: 'preservedSpecimen' }
        } },
        { binding: 'identifications', dataset: n('occurrence', 'sample-identifications'),
            model: n('occurrence', 'identification'), records: {
            id1: { subject: 'oc4', code: 'quercusRobur', fromDate: '2026-06-03', thruDate: '2026-07-10',
                identifiedBy: 'Chen Li' },
            id2: { subject: 'oc4', code: 'quercusPetraea', fromDate: '2026-07-10', identifiedBy: 'Ben Okafor',
                remarks: 'Sessile acorns, stalked leaves' }
        } },
        { binding: 'specimens', dataset: n('occurrence', 'sample-specimens'), model: n('occurrence', 'specimen'),
            records: {
            sp1: { scientificName: 'Quercus petraea', taxon: 'quercusPetraea', locality: 'Upper valley', lat: 54.2,
                lng: -2.6, eventDate: '2026-06-03', recordedBy: 'Chen Li', count: 1,
                basisOfRecord: 'preservedSpecimen', catalogNumber: 'FL-H-00412', institutionName: 'Field lab herbarium',
                preparation: 'Pressed sheet' }
        } }
    ],
    logic: [{ name: n('occurrence', 'logic'), needs: { occurrences: { model: n('occurrence', 'occurrence') } },
        units: rules({
            latNeedsLng: { when: { path: '$.data.occurrences.{id}.lat',
                if: '$trigger !== undefined && $trigger !== null && $.data.occurrences.{id}.lng === undefined' },
                do: [{ command: 'reject', reason: 'occurrences: coordinates are a latitude and a longitude' }] },
            notInFuture: { when: { path: '$.data.occurrences.{id}.eventDate', if: '$trigger > today()' },
                do: [{ command: 'reject', reason: 'occurrences: an occurrence is not in the future' }] }
        }) }],
    patterns: [
        { name: n('occurrence', 'occurrence-map'), summary: 'Occurrences as pins on a map beside the list of them',
            purposes: ['map of species records', 'where a species was seen', 'survey records on a map'],
            tree: { component: 'panel', _title: 'Occurrences', layout: grid(3), children: {
                map: { component: 'map', placement: { span: 2 }, _label: 'Occurrences', lat: 54.1, lng: -2.7,
                    zoom: 9, '<-markers': '$.data.occurrences' },
                list: section('Records', { list: { component: 'table', stackBelow: 'sm', '<-items': '$.data.occurrences',
                    columns: columns({ scientificName: 'Species', count: ['Count', 'count', { align: 'end' }] }) } })
            } },
            params: { title: str('Occurrences', ['_title'], 'The heading'),
                occurrences: path('$.data.occurrences', ['children.map.<-markers',
                    'children.list.children.list.<-items'], 'The occurrences with lat and lng') },
            slots: {} },
        { name: n('occurrence', 'species-checklist'), summary: 'The species recorded, how many and when',
            purposes: ['species checklist of a site', 'what species were recorded', 'counts by species'],
            ...tableScreen({ phone: 2, id: 'checklist', title: 'Species checklist', records: '$.data.occurrences',
                add: 'Add record',
                cols: { scientificName: 'Species', count: ['Count', 'count', { align: 'end' }], eventDate: 'Date',
                    locality: 'Locality', lifeStage: 'Life stage', recordedBy: 'Recorded by' } }) },
        { name: n('occurrence', 'specimen-label'),
            summary: 'A specimen label: the name, place, date, collector and catalogue number, with a code',
            purposes: ['print a specimen label', 'herbarium label', 'label of a museum specimen'],
            tree: { component: 'panel', _title: 'Specimen label', layout: grid(2), children: {
                label: section('Label', { terms: terms('$.data.specimens.sp1',
                    { scientificName: 'Name', locality: 'Locality', eventDate: 'Date', recordedBy: 'Collector',
                        catalogNumber: 'Catalogue number', institutionName: 'Institution' }) }),
                code: section('Code', { qr: { component: 'qrCode', value: 'FL-H-00412', _label: 'FL-H-00412' },
                    print: { component: 'toolbar', align: 'end',
                        children: { print: { component: 'button', icon: 'printer', _title: 'Print' } } } })
            } },
            params: { title: str('Specimen label', ['_title'], 'The heading'),
                specimen: path('$.data.specimens.sp1', ['children.label.children.terms.<-record'], 'The specimen') },
            slots: {} }
    ]
});

// ---- instrument
const instrumentFlow = transitions(['available', 'inUse', 'available'],
    { available: ['maintenance', 'retired'], maintenance: ['available', 'retired'], inUse: ['maintenance'] });
const instrument_ = bundle('instrument', {
    title: 'Instruments',
    sources: ['W3C SOSA-SSN (ideas)', 'OBI (CC BY 4.0, ideas)'],
    references: [{ name: n('instrument', 'instrument-status'), summary: 'Whether an instrument can be used',
        values: values({ available: 'Available', inUse: 'In use', maintenance: 'In maintenance',
            retired: 'Retired' }) }],
    models: [
        { name: instrument,
            summary: 'A sensor, analyzer, microscope or platform: what it measures, its range and resolution',
            purposes: ['instrument registry of a lab', 'which sensors measure what', 'instruments due for calibration',
                'equipment of a research group'],
            fields: { name: F.str('Name', { required: true }), make: F.str('Make'), modelName: F.str('Model'),
                serial: F.str('Serial number'), measures: F.arr('Measures', { description: 'Observable property codes' }),
                range: F.str('Range'), resolution: F.str('Resolution'), place: F.ref(PLACE, 'Where'),
                room: F.str('Room'),
                status: F.code(n('instrument', 'instrument-status'), 'Status', { default: 'available' }),
                calibrationDue: F.date('Calibration due'), calibrationOverdue: F.bool('Calibration overdue',
                    { default: false }) },
            subtypes: {
                sensor: { summary: 'A device that turns a property into a signal' },
                analyzer: { summary: 'A bench instrument that analyses samples' },
                microscope: { summary: 'An instrument that magnifies', fields: { magnification: F.str('Magnification') } },
                platform: { summary: 'What carries sensors: a buoy, a mast, a drone' }
            } },
        { name: n('instrument', 'hosting'), summary: 'A sensor carried by a platform for a time',
            purposes: ['sensors on a buoy', 'what a platform carries'],
            relates: { from: instrument, to: instrument }, fields: { mount: F.str('Mount') } },
        { name: n('instrument', 'deployment'), summary: 'An instrument placed at a site for a period',
            purposes: ['where sensors are deployed', 'deployment history', 'instruments in the field'],
            fields: { instrument: F.ref(instrument, 'Instrument', { required: true }), site: F.str('Site'),
                place: F.ref(PLACE, 'Place'), lat: F.num('Latitude'), lng: F.num('Longitude'), ...dated() } },
        { name: n('instrument', 'booking'), summary: 'Time booked on shared equipment',
            purposes: ['book a microscope', 'who uses an instrument when', 'shared equipment calendar'],
            fields: { instrument: F.ref(instrument, 'Instrument', { required: true }),
                title: F.str('Title', { required: true }), bookedBy: F.str('Booked by'),
                start: F.dt('Starts', { required: true }), end: F.dt('Ends', { required: true }) } }
    ],
    lenses: [{ name: n('instrument', 'asset-to-instrument'),
        summary: 'An asset of the asset register read as an instrument: its name, serial and place kept',
        from: c('asset', 'asset'), to: instrument,
        operations: { dropTag: { op: 'remove', field: 'tag' }, dropKind: { op: 'remove', field: 'kind' },
            dropCustodian: { op: 'remove', field: 'custodian' }, dropAcquired: { op: 'remove', field: 'acquiredOn' },
            dropAmount: { op: 'remove', field: 'amount' }, dropCurrency: { op: 'remove', field: 'currency' },
            dropLat: { op: 'remove', field: 'lat' }, dropLng: { op: 'remove', field: 'lng' },
            available: { op: 'compute', field: 'status',
                expression: "$.status === 'retired' ? 'retired' : $.status === 'inRepair' ? 'maintenance' : 'available'" },
            asAnalyzer: { op: 'add', field: 'subtype', default: 'analyzer' } } }],
    data: [
        { binding: 'instruments', dataset: n('instrument', 'sample-instruments'), model: instrument, records: {
            probeA: { subtype: 'sensor', name: 'Temperature probe A', make: 'Hydrolab', modelName: 'TP-200',
                serial: 'TP2-88121', measures: ['waterTemperature'], range: '−5 to 40 °C', resolution: '0.01 °C',
                status: 'inUse', calibrationDue: '2027-11-02', room: 'Field' },
            buoy: { subtype: 'platform', name: 'Lune buoy', make: 'Field lab', status: 'inUse', room: 'Field' },
            spectro: { subtype: 'analyzer', name: 'UV-Vis spectrometer', make: 'Optica', modelName: 'UV-1900',
                serial: 'UV19-0042', range: '190–1100 nm', resolution: '1 nm', status: 'available',
                calibrationDue: '2026-12-20', room: 'Lab 2' },
            qpcr: { subtype: 'analyzer', name: 'qPCR cycler', make: 'Thermo', modelName: 'QS-5',
                serial: 'QS5-1187', range: '96 wells', status: 'inUse', calibrationDue: '2027-03-15', room: 'Lab 3' },
            scope: { subtype: 'microscope', name: 'Inverted microscope', make: 'Lumen', modelName: 'IM-5',
                magnification: '4–100×', status: 'maintenance', calibrationDue: '2026-10-01', room: 'Lab 1' }
        } },
        { binding: 'hostings', dataset: n('instrument', 'sample-hostings'), model: n('instrument', 'hosting'),
            records: { h1: { from: 'buoy', to: 'probeA', fromDate: '2026-04-01', mount: 'Keel, 0.5 m' } } },
        { binding: 'deployments', dataset: n('instrument', 'sample-deployments'), model: n('instrument', 'deployment'),
            records: {
            dA: { instrument: 'probeA', site: 'River Lune, station A', lat: 54.05, lng: -2.8, fromDate: '2026-04-01' },
            dB: { instrument: 'buoy', site: 'Lune estuary', lat: 54.0, lng: -2.88, fromDate: '2026-04-01' }
        } },
        { binding: 'bookings', dataset: n('instrument', 'sample-bookings'), model: n('instrument', 'booking'), records: {
            bk1: { instrument: 'spectro', title: 'Nitrate runs', bookedBy: 'Ben Okafor', start: '2026-12-02T09:00:00Z',
                end: '2026-12-02T12:00:00Z' },
            bk2: { instrument: 'spectro', title: 'Method check', bookedBy: 'Chen Li', start: '2026-12-04T13:00:00Z',
                end: '2026-12-04T15:00:00Z' },
            bk3: { instrument: 'spectro', title: 'Student practical', bookedBy: 'Ana Ruiz',
                start: '2026-12-09T09:00:00Z', end: '2026-12-09T16:00:00Z' }
        } }
    ],
    logic: [{ name: n('instrument', 'logic'), needs: { instruments: { model: instrument },
        bookings: { model: n('instrument', 'booking') } }, units: rules({
        instrumentFlow: statusFlow('instruments', instrumentFlow),
        calibrationDue: { when: { path: '$.data.instruments.{id}.calibrationDue' },
            do: [{ command: 'set', target: '$.data.instruments.{id}.calibrationOverdue',
                value: '{{ !!$trigger && $trigger < today() }}' }] },
        ...datesOrdered('bookings', 'start', 'end')
    }) }],
    components: [
    { name: n('instrument', 'instrument-card'),
        summary: 'An instrument on a card: its name, make and model, where it is, its status and when calibration is due', category: 'content',
        purposes: ['instrument card', 'is the instrument available', 'when an instrument is next calibrated'],
        tree: { component: 'card', padding: 'sm', _title: 'UV-Vis spectrometer', _subtitle: 'Optica UV-1900, Lab 2',
            children: { facts: { component: 'toolbar', overflow: 'wrap', children: {
                status: { component: 'badge', variant: 'soft', tone: 'success', _text: 'Available' },
                calibration: { component: 'badge', variant: 'outline', _text: 'Calibration due 20 December 2026' } } } } },
        exposes: [{ path: '_title', description: 'The instrument’s name' },
            { path: '_subtitle', description: 'Its make, model and room' },
            { path: 'children.facts.children.status._text', description: 'Its status' },
            { path: 'children.facts.children.calibration._text', description: 'When its calibration is due' }] }
    ],
    patterns: [
        { name: n('instrument', 'registry'), summary: 'Every instrument with its kind, status, room and calibration date',
            purposes: ['instrument registry', 'which instruments are available', 'calibration due dates'],
            ...tableScreen({ phone: 2, id: 'instrumentRegistry', title: 'Instruments', records: '$.data.instruments',
                add: 'Add instrument',
                cols: { name: 'Name', status: 'Status', subtype: ['Kind', 'subtype', { options: options({
                    sensor: 'Sensor', analyzer: 'Analyzer', microscope: 'Microscope', platform: 'Platform' }) }],
                    room: 'Room', modelName: 'Model',
                    calibrationDue: 'Calibration due' } }) },
        { name: n('instrument', 'booking-calendar'), summary: 'Bookings of shared equipment on a month calendar',
            purposes: ['book shared equipment', 'when is the microscope free', 'instrument bookings'],
            tree: { component: 'panel', _title: 'Bookings',
                children: { calendar: { component: 'calendar', view: 'month', date: '2026-12-01', startField: 'start',
                    endField: 'end', titleField: 'title', '<-records': '$.data.bookings' } } },
            params: { title: str('Bookings', ['_title'], 'The heading'),
                bookings: path('$.data.bookings', ['children.calendar.<-records'], 'The bookings') },
            slots: {} },
        { name: n('instrument', 'deployment-map'), summary: 'Deployed instruments as pins on a map beside the list',
            purposes: ['where sensors are deployed', 'map of field instruments', 'deployments by site'],
            tree: { component: 'panel', _title: 'Deployments', layout: grid(3), children: {
                map: { component: 'map', placement: { span: 2 }, _label: 'Deployments', lat: 54.03, lng: -2.84,
                    zoom: 10, '<-markers': '$.data.deployments' },
                list: section('Deployed', { list: { component: 'table', stackBelow: 'sm', '<-items': '$.data.deployments',
                    columns: columns({ site: 'Site', fromDate: 'Since' }) } })
            } },
            params: { title: str('Deployments', ['_title'], 'The heading'),
                deployments: path('$.data.deployments', ['children.map.<-markers',
                    'children.list.children.list.<-items'], 'The deployments with lat and lng') },
            slots: {} }
    ]
});

// ---- material
/**
 * Pairs of GHS hazard classes that must not be stored together: code, the two classes, why. The reference set
 * incompatible-hazards and the incompatibleStorage rules are both made from it, as logic cannot read a reference set
 */
const INCOMPATIBLE = {
    oxidizerFlammable: ['oxidizer', 'flammable', 'An oxidizer feeds the fire of a flammable material'],
    oxidizerCorrosive: ['oxidizer', 'corrosive', 'An oxidizer and an acid can react and give off toxic gas'],
    explosiveFlammable: ['explosive', 'flammable', 'A fire of a flammable material can set off an explosive'],
    explosiveOxidizer: ['explosive', 'oxidizer', 'An oxidizer makes an explosive more sensitive'],
    flammableCompressedGas: ['flammable', 'compressedGas', 'A fire can burst a cylinder of gas under pressure']
};
/** The hazard classes a lot keeps a flag of, so countWhere can count the lots of a place that have one */
const FLAGGED = [...new Set(Object.values(INCOMPATIBLE).flatMap(([a, b]) => [a, b]))];
/** A camel-cased code as lower-case words */
const words = (code) => code.replace(/([A-Z])/g, ' $1').toLowerCase();
const hazardFlag = (cls) => `hazard${cls[0].toUpperCase()}${cls.slice(1)}`;
/**
 * Whether a lot of material `material` put at place `place` clashes with another lot there: its own hazards read from
 * the material, the other lots' from their flags, the lot itself left out of the count when it is already there
 */
const storageClash = (material, place) => {
    const has = (cls) => `includes(coalesce(at(at($.data.materials, ${material}), 'hazards'), []), '${cls}')`;
    const others = (cls) => `countWhere($.data.lots, { place: ${place}, ${hazardFlag(cls)}: true }) > `
        + `($.data.lots.{id}.${hazardFlag(cls)} === true && $.data.lots.{id}.place === ${place} ? 1 : 0)`;
    return Object.values(INCOMPATIBLE).map(([a, b]) => `(${has(a)} && ${others(b)}) || (${has(b)} && ${others(a)})`)
        .join(' || ');
};
const STORAGE_REASON = 'lots: a lot is not stored beside a lot whose hazards it must be kept apart from';
const material_ = bundle('material', {
    title: 'Materials',
    sources: ['OBI (CC BY 4.0, ideas)', 'GHS hazard classes (names as facts)'],
    references: [{ name: n('material', 'hazard-class'), summary: 'Hazard classes of a chemical, after the GHS pictograms',
        values: values({ flammable: 'Flammable', oxidizer: 'Oxidizer', explosive: 'Explosive',
            compressedGas: 'Gas under pressure', corrosive: 'Corrosive', toxic: 'Acute toxicity',
            healthHazard: 'Health hazard', irritant: 'Irritant', environmental: 'Hazardous to the environment' }) },
    { name: n('material', 'incompatible-hazards'),
        summary: 'Pairs of hazard classes whose lots must not be kept in the same place; the code names the two classes',
        values: Object.fromEntries(Object.entries(INCOMPATIBLE).map(([code, [first, second, description]]) => [code,
            { label: `${words(first).replace(/^./, (x) => x.toUpperCase())} beside ${words(second)}`, description }])) }],
    models: [
        { name: n('material', 'material'),
            summary: 'A chemical or reagent: its hazards, storage group and safety data sheet',
            purposes: ['chemicals of a lab', 'hazards of a reagent', 'safety data sheets'],
            fields: { name: F.str('Name', { required: true }), casNumber: F.str('CAS number',
                { validators: { pattern: '^[0-9]{2,7}-[0-9]{2}-[0-9]$' } }),
                hazards: F.arr('Hazards', { description: 'Hazard class codes' }), storageGroup: F.str('Storage group'),
                safetySheet: F.ref(c('document', 'document'), 'Safety data sheet') } },
        { name: n('material', 'lot'),
            summary: 'A lot of a material received: supplier, volume or mass, where it is kept and when it expires',
            purposes: ['stock of chemicals by location', 'what expires soon', 'lots received from suppliers'],
            fields: { material: F.ref(n('material', 'material'), 'Material', { required: true }),
                name: F.str('Name'), lotNumber: F.str('Lot number'), supplier: F.str('Supplier'),
                received: F.date('Received'), expires: F.date('Expires'),
                amount: F.qty(volumeUnit, 'Volume', { description: 'The amount of a liquid' }),
                mass: F.qty(massUnit, 'Mass', { description: 'The amount of a solid' }),
                place: F.ref(PLACE, 'Place', { description: 'Where it is stored; lots with incompatible hazards are refused a shared place' }),
                location: F.str('Location'),
                expired: F.bool('Expired', { default: false }),
                ...Object.fromEntries(FLAGGED.map((cls) => [hazardFlag(cls), F.bool(`Is ${cls}`,
                    { default: false, description: 'Kept by the logic from its material’s hazards' })])) } },
        { name: n('material', 'lot-with-material'),
            summary: 'A lot joined with its material: the material’s hazards and storage group beside where the lot is kept',
            purposes: ['lots with their hazards', 'what is stored where and how dangerous', 'stock with storage groups'],
            composes: { lot: { model: n('material', 'lot'), dataset: n('material', 'sample-lots') },
                material: { model: n('material', 'material'), dataset: n('material', 'sample-materials'), join: 'lot.material' } },
            fields: { name: F.str('Material', { from: 'material.name' }), casNumber: F.str('CAS number', { from: 'material.casNumber' }),
                hazards: F.arr('Hazards', { from: 'material.hazards' }),
                storageGroup: F.str('Storage group', { from: 'material.storageGroup' }),
                lotNumber: F.str('Lot', { from: 'lot.lotNumber' }), location: F.str('Location', { from: 'lot.location' }),
                expires: F.date('Expires', { from: 'lot.expires' }), expired: F.bool('Expired', { from: 'lot.expired' }) } }
    ],
    lenses: [{ name: n('material', 'lot-to-inventory-item'),
        summary: 'A lot of a material as an enterprise inventory item: its name, lot number and bin, the volume in '
            + 'millilitres or the mass in grams on hand',
        from: n('material', 'lot'), to: 'business.inventory.enterpriseInventoryItem',
        operations: { onHand: { op: 'compute', field: 'onHand', expression: "$.mass ? ($.mass.unit === 'kilogram' "
            + "? $.mass.value * 1000 : $.mass.unit === 'milligram' ? $.mass.value / 1000 : $.mass.value) : $.amount "
            + "? ($.amount.unit === 'litre' ? $.amount.value * 1000 : $.amount.unit === 'cubicMetre' "
            + "? $.amount.value * 1000000 : $.amount.value) : 0" },
            asLot: { op: 'rename', field: 'lotNumber', to: 'lot' },
            asBin: { op: 'rename', field: 'location', to: 'bin' },
            dropMaterial: { op: 'remove', field: 'material' },
            dropSupplier: { op: 'remove', field: 'supplier' }, dropReceived: { op: 'remove', field: 'received' },
            dropExpires: { op: 'remove', field: 'expires' }, dropAmount: { op: 'remove', field: 'amount' },
            dropMass: { op: 'remove', field: 'mass' }, dropExpired: { op: 'remove', field: 'expired' },
            ...Object.fromEntries(FLAGGED.map((cls) => [`drop${hazardFlag(cls)}`, { op: 'remove', field: hazardFlag(cls) }])) } }],
    data: [
        { binding: 'materials', dataset: n('material', 'sample-materials'), model: n('material', 'material'), records: {
            ethanol: { name: 'Ethanol, absolute', casNumber: '64-17-5', hazards: ['flammable', 'irritant'],
                storageGroup: 'Flammables cabinet' },
            hcl: { name: 'Hydrochloric acid 37 %', casNumber: '7647-01-0', hazards: ['corrosive', 'irritant'],
                storageGroup: 'Acids cabinet' },
            nitrate: { name: 'Sodium nitrate', casNumber: '7631-99-4', hazards: ['oxidizer', 'irritant'],
                storageGroup: 'Oxidizers shelf' }
        } },
        { binding: 'lots', dataset: n('material', 'sample-lots'), model: n('material', 'lot'), records: {
            l1: { material: 'ethanol', name: 'Ethanol, absolute', lotNumber: 'E2611-04', supplier: 'ChemSupply',
                received: '2026-10-01', expires: '2028-10-01', amount: { value: 2.5, unit: 'litre' },
                location: 'Lab 2, flammables cabinet', expired: false,
                hazardFlammable: true },
            l2: { material: 'ethanol', name: 'Ethanol, absolute', lotNumber: 'E2502-11', supplier: 'ChemSupply',
                received: '2025-02-14', expires: '2026-12-15', amount: { value: 0.4, unit: 'litre' },
                location: 'Lab 1, flammables cabinet', expired: false,
                hazardFlammable: true },
            l3: { material: 'hcl', name: 'Hydrochloric acid 37 %', lotNumber: 'H2409-02', supplier: 'LabChem',
                received: '2024-09-20', expires: '2026-09-20', amount: { value: 1, unit: 'litre' },
                location: 'Lab 2, acids cabinet', expired: true,
                hazardCorrosive: true },
            l4: { material: 'nitrate', name: 'Sodium nitrate', lotNumber: 'N2607-01', supplier: 'LabChem',
                received: '2026-07-01', expires: '2029-07-01', mass: { value: 0.5, unit: 'kilogram' },
                location: 'Lab 2, oxidizers shelf', expired: false,
                hazardOxidizer: true }
        } }
    ],
    // incompatibleStorage: a lot is refused a place, or a material, whose hazards clash with another lot's at that
    // place. countWhere matches top-level fields only, so each lot keeps a flag per hazard class of a pair
    logic: [{ name: n('material', 'logic'), needs: { lots: { model: n('material', 'lot') },
        materials: { model: n('material', 'material') } }, units: rules({
        hazardFlags: { when: { path: '$.data.lots.{id}.material' },
            do: FLAGGED.map((cls) => ({ command: 'set', target: `$.data.lots.{id}.${hazardFlag(cls)}`,
                value: `{{ includes(coalesce(at(at($.data.materials, $trigger), 'hazards'), []), '${cls}') }}` })) },
        incompatibleStorage: { when: { path: '$.data.lots.{id}.place',
            if: `!!$trigger && (${storageClash('$.data.lots.{id}.material', '$trigger')})` },
            do: [{ command: 'reject', reason: STORAGE_REASON }] },
        incompatibleStorageOnMaterial: { when: { path: '$.data.lots.{id}.material',
            if: `!!$trigger && !!$.data.lots.{id}.place && (${storageClash('$trigger', '$.data.lots.{id}.place')})` },
            do: [{ command: 'reject', reason: STORAGE_REASON }] },
        expired: { when: { path: '$.data.lots.{id}.expires' },
            do: [{ command: 'set', target: '$.data.lots.{id}.expired', value: '{{ !!$trigger && $trigger < today() }}' }] },
        receivedBeforeExpiry: { when: { path: '$.data.lots.{id}.expires',
            if: '$trigger && $.data.lots.{id}.received && $trigger < $.data.lots.{id}.received' },
            do: [{ command: 'reject', reason: 'lots: a lot expires after it was received' }] }
    }) }],
    components: [
    { name: n('material', 'lot-card'),
        summary: 'A lot of a material on a card: its name and lot number, hazards, where it is kept and when it expires', category: 'content',
        purposes: ['chemical lot card', 'hazards and location of a lot', 'reagent bottle at a glance'],
        tree: { component: 'card', padding: 'sm', _title: 'Sodium nitrate', _subtitle: 'Lot N2607-01, Lab 2, oxidizers shelf',
            children: { hazards: { component: 'toolbar', overflow: 'wrap', children: {
                oxidizer: { component: 'badge', variant: 'soft', tone: 'danger', _text: 'Oxidizer' },
                irritant: { component: 'badge', variant: 'soft', tone: 'warning', _text: 'Irritant' } } },
                expires: { component: 'text', muted: true, _text: 'Expires 1 July 2029' } } },
        exposes: [{ path: '_title', description: 'The material’s name' },
            { path: '_subtitle', description: 'The lot number and where it is kept' },
            { path: 'children.hazards.children', description: 'A badge per hazard class' },
            { path: 'children.expires._text', description: 'When it expires' }] }
    ],
    patterns: [
        { name: n('material', 'stock-by-location'), summary: 'Lots of materials grouped by where they are kept',
            purposes: ['chemical stock by room', 'what is in a cabinet', 'inventory of reagents'],
            ...tableScreen({ phone: 2, id: 'stockByLocation', title: 'Stock', records: '$.data.lots', add: 'Receive lot',
                cols: { location: ['Location', 'location', { minWidth: '13.75rem' }], name: 'Material', lotNumber: 'Lot',
                    supplier: 'Supplier', expires: 'Expires' }, extra: { groupBy: 'location' } }) },
        { name: n('material', 'expiry-list'), summary: 'Lots by expiry date, the expired ones marked',
            purposes: ['what expires soon', 'expired chemicals to dispose of', 'expiry dates of reagents'],
            ...tableScreen({ phone: 2, id: 'expiryList', title: 'Expiry', records: '$.data.lots', add: false,
                cols: { name: 'Material', expires: 'Expires', expired: 'Expired', location: 'Location',
                    lotNumber: 'Lot' } }) },
        { name: n('material', 'safety-card'), summary: 'A material’s hazards and storage, with its safety data sheet',
            purposes: ['hazards of a chemical', 'how to store a reagent', 'safety information of a material'],
            tree: { component: 'panel', _title: 'Ethanol, absolute', layout: grid(2), children: {
                hazards: section('Hazards', {
                    alert: { component: 'alert', tone: 'warning', _text: 'Highly flammable liquid and vapour.' },
                    chips: { component: 'toolbar', overflow: 'wrap', children: {
                        flammable: { component: 'badge', variant: 'soft', tone: 'danger', _text: 'Flammable' },
                        irritant: { component: 'badge', variant: 'soft', tone: 'warning', _text: 'Irritant' } } } }),
                facts: section('Storage', { terms: terms('$.data.materials.ethanol',
                    { casNumber: 'CAS number', storageGroup: 'Storage group' }),
                    sheet: { component: 'toolbar', align: 'end', children: { open: { component: 'button',
                        variant: 'soft', icon: 'download', _title: 'Safety data sheet' } } } })
            } },
            params: { title: str('Ethanol, absolute', ['_title'], 'The heading'),
                material: path('$.data.materials.ethanol', ['children.facts.children.terms.<-record'],
                    'The material') },
            slots: { hazards: { path: 'children.hazards.children', description: 'More hazard views' } } }
    ]
});

// ---- protocol
const protocolFlow = transitions(['draft', 'review', 'approved', 'retired'], { review: ['draft'] });
const protocol_ = bundle('protocol', {
    title: 'Protocols',
    sources: ['OBI (CC BY 4.0, ideas)'],
    references: [{ name: n('protocol', 'protocol-status'), summary: 'Where a protocol is in its life',
        values: values({ draft: 'Draft', review: 'In review', approved: 'Approved', retired: 'Retired' }) }],
    models: [
        { name: protocol,
            summary: 'A written procedure: its purpose and ordered steps with durations, inputs and parameters',
            purposes: ['lab protocols', 'standard operating procedures', 'steps of a method', 'approved methods'],
            fields: { title: F.str('Title', { required: true }), purpose: F.str('Purpose'),
                version: F.int('Version', { default: 1 }),
                steps: F.obj('Steps', { description: 'An ordered map of { text, minutes, inputs, parameters }, keyed by step name' }),
                status: F.code(n('protocol', 'protocol-status'), 'Status', { default: 'draft' }),
                author: F.str('Author'), approvedBy: F.str('Approved by') } },
        { name: n('protocol', 'step'), summary: 'A step of a protocol, as a record for checklists and editing',
            purposes: ['edit protocol steps', 'run checklist', 'how long a step takes'],
            fields: { protocol: F.ref(protocol, 'Protocol', { required: true }), text: F.str('Step', { required: true }),
                duration: F.qty(timeUnit, 'Duration'), minutes: F.int('Minutes'), inputs: F.str('Inputs'),
                done: F.bool('Done', { default: false }) } },
        { name: n('protocol', 'parameter'), summary: 'A named parameter of a protocol and its value in a unit',
            purposes: ['parameters of a method', 'temperatures and volumes of a protocol'],
            fields: { protocol: F.ref(protocol, 'Protocol', { required: true }), name: F.str('Name', { required: true }),
                value: F.num('Value'), unit: F.str('Unit') } }
    ],
    data: [
        { binding: 'protocols', dataset: n('protocol', 'sample-protocols'), model: protocol, records: {
            filtration: { title: 'eDNA filtration', purpose: 'Capture environmental DNA from river water.',
                version: 3, status: 'approved', author: 'Ben Okafor', approvedBy: 'Ana Ruiz',
                steps: { mix: { text: 'Invert the bottle ten times', minutes: 1 },
                    filter: { text: 'Filter 500 mL through a 0.45 µm membrane', minutes: 20 },
                    fold: { text: 'Fold the membrane into a tube with buffer', minutes: 2 },
                    store: { text: 'Freeze at −80 °C', minutes: 1 } } },
            filtrationDraft: { title: 'eDNA filtration', purpose: 'Capture environmental DNA from river and lake water.',
                version: 4, status: 'review', author: 'Ben Okafor',
                steps: { mix: { text: 'Invert the bottle ten times', minutes: 1 },
                    filter: { text: 'Filter 1 L through a 0.45 µm membrane', minutes: 35 },
                    fold: { text: 'Fold the membrane into a tube with buffer', minutes: 2 },
                    store: { text: 'Freeze at −80 °C', minutes: 1 } } }
        } },
        { binding: 'protocolSteps', dataset: n('protocol', 'sample-steps'), model: n('protocol', 'step'), records: {
            mix: { protocol: 'filtration', text: 'Invert the bottle ten times', minutes: 1, done: true },
            filter: { protocol: 'filtration', text: 'Filter 500 mL through a 0.45 µm membrane', minutes: 20,
                inputs: 'Water sample, membrane', done: true },
            fold: { protocol: 'filtration', text: 'Fold the membrane into a tube with buffer', minutes: 2,
                inputs: 'Lysis buffer', done: false },
            store: { protocol: 'filtration', text: 'Freeze at −80 °C', minutes: 1, done: false }
        } },
        { binding: 'protocolParameters', dataset: n('protocol', 'sample-parameters'),
            model: n('protocol', 'parameter'), records: {
            volume: { protocol: 'filtration', name: 'Volume filtered', value: 500, unit: 'mL' },
            pore: { protocol: 'filtration', name: 'Pore size', value: 0.45, unit: 'µm' },
            storage: { protocol: 'filtration', name: 'Storage temperature', value: -80, unit: '°C' }
        } }
    ],
    logic: [{ name: n('protocol', 'logic'), needs: { protocols: { model: protocol } }, units: rules({
        protocolFlow: statusFlow('protocols', protocolFlow),
        approvedNamesApprover: { when: { path: '$.data.protocols.{id}.status', is: 'approved',
            if: '!$.data.protocols.{id}.approvedBy' },
            do: [{ command: 'reject', reason: 'protocols: an approved protocol names who approved it' }] }
    }) }],
    patterns: [
        { name: n('protocol', 'protocol-list'), summary: 'Every protocol with its version, status and author',
            purposes: ['list of protocols', 'approved methods', 'find an SOP'],
            ...tableScreen({ phone: 2, id: 'protocolList', title: 'Protocols', records: '$.data.protocols', add: 'New protocol',
                cols: { title: 'Title', status: 'Status', version: ['Version', 'version', { align: 'end' }],
                    author: 'Author', approvedBy: 'Approved by' } }) },
        { name: n('protocol', 'step-editor'), summary: 'Edit the steps of a protocol in place, with their durations',
            purposes: ['edit protocol steps', 'write a method step by step', 'change step durations'],
            ...tableScreen({ phone: 2, id: 'stepEditor', title: 'Steps', records: '$.data.protocolSteps', add: 'Add step',
                filter: false,
                cols: { text: ['Step', 'text', { edit: 'text', minWidth: '13.75rem' }],
                    minutes: ['Minutes', 'minutes', { edit: 'number', align: 'end' }],
                    inputs: ['Inputs', 'inputs', { edit: 'text' }] } }) },
        { name: n('protocol', 'run-checklist'), summary: 'Run a protocol step by step, ticking each off',
            purposes: ['follow a protocol at the bench', 'tick off steps', 'run checklist'],
            tree: { component: 'panel', _title: 'eDNA filtration', _description: 'Version 3, approved', children: {
                steps: { component: 'stepper', orientation: 'vertical', active: 'fold', completed: ['mix', 'filter'],
                    steps: { mix: { _label: 'Mix', _description: 'Invert the bottle ten times' },
                        filter: { _label: 'Filter', _description: 'Filter 500 mL through a 0.45 µm membrane' },
                        fold: { _label: 'Fold', _description: 'Fold the membrane into a tube with buffer' },
                        store: { _label: 'Store', _description: 'Freeze at −80 °C' } } },
                actions: { component: 'toolbar', align: 'end', children: {
                    back: { component: 'button', variant: 'ghost', _title: 'Back' },
                    done: { component: 'button', _title: 'Step done' } } }
            } },
            params: { title: str('eDNA filtration', ['_title'], 'The heading') },
            slots: {} },
        { name: n('protocol', 'protocol-compare'), summary: 'Two versions of a protocol side by side',
            purposes: ['compare protocol versions', 'what changed in a method', 'review a protocol revision'],
            tree: { component: 'panel', _title: 'Compare versions', layout: grid(2), children: {
                left: section('Version 3', { terms: terms('$.data.protocols.filtration',
                    { purpose: 'Purpose', status: coded('Status', PROTOCOL_STATUS), author: 'Author' }) }),
                right: section('Version 4', { terms: terms('$.data.protocols.filtrationDraft',
                    { purpose: 'Purpose', status: coded('Status', PROTOCOL_STATUS), author: 'Author' }) })
            } },
            params: { title: str('Compare versions', ['_title'], 'The heading'),
                older: path('$.data.protocols.filtration', ['children.left.children.terms.<-record'], 'The older'),
                newer: path('$.data.protocols.filtrationDraft', ['children.right.children.terms.<-record'],
                    'The newer') },
            slots: {} }
    ]
});

// ---- assay
const assayFlow = transitions(['planned', 'running', 'completed'], { running: ['failed'], planned: ['failed'] });
const wellKeys = ['a', 'b', 'c', 'd'].flatMap((row) => ['01', '02', '03', '04', '05', '06'].map((col) => `${row}${col}`));
const wellKind = (key) => (key.endsWith('01') ? 'standard' : key.endsWith('06') ? 'blank' : 'sample');
const assay_ = bundle('assay', {
    title: 'Assays',
    sources: ['OBI (CC BY 4.0, ideas)', 'W3C PROV-O (ideas)'],
    references: [
        { name: n('assay', 'assay-status'), summary: 'Where an assay run is',
            values: values({ planned: 'Planned', running: 'Running', completed: 'Completed', failed: 'Failed' }) },
        { name: n('assay', 'well-kind'), summary: 'What a well of a plate holds',
            values: values({ sample: 'Sample', standard: 'Standard', blank: 'Blank', control: 'Control',
                empty: 'Empty' }) }
    ],
    models: [
        { name: n('assay', 'assay'),
            summary: 'A run of a protocol on samples with an instrument: who ran it, when, and what came out',
            purposes: ['lab runs of a method', 'which samples were analysed', 'assay results', 'run sheets'],
            fields: { title: F.str('Title', { required: true }), protocol: F.ref(protocol, 'Protocol'),
                protocolName: F.str('Protocol name'),
                samples: F.arr('Samples', { description: 'Sample keys' }), instrument: F.ref(instrument, 'Instrument'),
                instrumentName: F.str('Instrument name'),
                operator: F.str('Operator'), startedAt: F.dt('Started'), endedAt: F.dt('Ended'),
                plate: F.str('Plate'), status: F.code(n('assay', 'assay-status'), 'Status', { default: 'planned' }),
                outputs: F.arr('Outputs', { description: 'Observation and dataset keys' }) } },
        { name: n('assay', 'well'), summary: 'A well of a plate: its position, what it holds and its result',
            purposes: ['plate layout', 'results by well', 'standards and blanks of a plate'],
            fields: { assay: F.ref(n('assay', 'assay'), 'Assay', { required: true }),
                position: F.str('Position', { required: true }), sample: F.ref(sample, 'Sample'),
                kind: F.code(n('assay', 'well-kind'), 'Kind', { default: 'sample' }), label: F.str('Label'),
                result: F.num('Result'), unit: F.code(measurementUnit, 'Unit') } },
        { name: n('assay', 'deviation'), summary: 'A departure from the protocol during a run, at a step',
            purposes: ['deviations from a protocol', 'notes on a run'],
            fields: { assay: F.ref(n('assay', 'assay'), 'Assay', { required: true }), step: F.str('Step'),
                note: F.str('Note', { required: true }), at: F.dt('At') } },
        { name: n('assay', 'assay-run'),
            summary: 'An assay joined with its protocol and instrument: their names, version and room beside the run',
            purposes: ['assays with protocol and instrument', 'which protocol a run followed', 'runs by instrument'],
            composes: { assay: { model: n('assay', 'assay'), dataset: n('assay', 'sample-assays') },
                protocol: { model: n('protocol', 'protocol'), dataset: n('protocol', 'sample-protocols'), join: 'assay.protocol' },
                instrument: { model: instrument, dataset: n('instrument', 'sample-instruments'), join: 'assay.instrument' } },
            fields: { title: F.str('Assay', { from: 'assay.title' }), status: F.str('Status', { from: 'assay.status' }),
                operator: F.str('Operator', { from: 'assay.operator' }), startedAt: F.dt('Started', { from: 'assay.startedAt' }),
                protocolName: F.str('Protocol', { from: 'protocol.title' }),
                protocolVersion: F.int('Protocol version', { from: 'protocol.version' }),
                instrumentName: F.str('Instrument', { from: 'instrument.name' }), room: F.str('Room', { from: 'instrument.room' }),
                sampleCount: F.int('Samples', { expression: 'size(coalesce($.assay.samples, []))' }) } }
    ],
    lenses: [{ name: n('assay', 'well-to-observation'),
        summary: 'A well’s result as a measurement observation of its sample',
        from: n('assay', 'well'), to: n('observation', 'observation'),
        operations: { feature: { op: 'rename', field: 'label', to: 'featureOfInterest' },
            value: { op: 'rename', field: 'result', to: 'value' },
            dropAssay: { op: 'remove', field: 'assay' }, dropPosition: { op: 'remove', field: 'position' },
            dropSample: { op: 'remove', field: 'sample' }, dropKind: { op: 'remove', field: 'kind' },
            asMeasurement: { op: 'add', field: 'subtype', default: 'measurement' },
            property: { op: 'add', field: 'property', default: 'nitrate' },
            time: { op: 'add', field: 'phenomenonTime', default: '2026-11-14T10:00:00Z' } } }],
    data: [
        { binding: 'assays', dataset: n('assay', 'sample-assays'), model: n('assay', 'assay'), records: {
            nitrate: { title: 'Nitrate, November', protocol: 'filtration', protocolName: 'eDNA filtration',
                samples: ['rlA1a', 'rlA1b'], instrument: 'spectro', instrumentName: 'UV-Vis spectrometer', operator: 'Ben Okafor', startedAt: '2026-11-14T09:00:00Z',
                endedAt: '2026-11-14T11:30:00Z', plate: 'P-1114', status: 'completed' },
            dna: { title: 'eDNA qPCR', protocol: 'filtration', protocolName: 'eDNA filtration', samples: ['rlA1d'],
                instrument: 'qpcr', instrumentName: 'qPCR cycler',
                operator: 'Chen Li', startedAt: '2026-11-20T13:00:00Z', plate: 'P-1120', status: 'running' }
        } },
        { binding: 'wells', dataset: n('assay', 'sample-wells'), model: n('assay', 'well'),
            records: Object.fromEntries(wellKeys.map((key, i) => [key, { assay: 'nitrate',
                position: key.toUpperCase(), kind: wellKind(key),
                label: wellKind(key) === 'sample' ? `RL-${i + 1}` : wellKind(key) === 'standard' ? 'Std' : 'Blank',
                result: wellKind(key) === 'blank' ? 0 : Math.round((1.2 + (i % 5) * 0.35) * 100) / 100,
                unit: 'milligramPerLitre' }])) },
        { binding: 'deviations', dataset: n('assay', 'sample-deviations'), model: n('assay', 'deviation'), records: {
            dv1: { assay: 'nitrate', step: 'filter', note: 'Filtered 450 mL; the membrane clogged',
                at: '2026-11-14T09:40:00Z' }
        } }
    ],
    logic: [{ name: n('assay', 'logic'), needs: { assays: { model: n('assay', 'assay') } }, units: rules({
        assayFlow: statusFlow('assays', assayFlow),
        ...datesOrdered('assays', 'startedAt', 'endedAt'),
        completedHasEnd: { when: { path: '$.data.assays.{id}.status', is: 'completed',
            if: '!$.data.assays.{id}.endedAt' },
            do: [{ command: 'reject', reason: 'assays: a completed run has its end time' }] }
    }) }],
    patterns: [
        { name: n('assay', 'run-sheet'), summary: 'An assay run: its protocol, operator and times, and deviations noted',
            purposes: ['run sheet of an assay', 'record a lab run', 'deviations during a run'],
            tree: { component: 'panel', _title: 'Nitrate, November', layout: grid(2), children: {
                run: section('Run', { terms: terms('$.data.assays.nitrate',
                    { protocolName: 'Protocol', instrumentName: 'Instrument', operator: 'Operator', plate: 'Plate',
                        startedAt: 'Started', endedAt: 'Ended', status: coded('Status', ASSAY_STATUS) }) }),
                deviations: section('Deviations', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.deviations', where: { assay: 'nitrate' },
                    columns: columns({ step: ['Step', 'step', { minWidth: '5rem' }], note: 'Note' }),
                    _empty: 'No deviations' } })
            } },
            params: { title: str('Nitrate, November', ['_title'], 'The heading'),
                assay: path('$.data.assays.nitrate', ['children.run.children.terms.<-record'], 'The assay run') },
            slots: {} },
        { name: n('assay', 'plate-layout'), summary: 'A plate as a grid of wells, each with what it holds and its result',
            purposes: ['plate layout', 'which sample is in which well', 'standards and blanks on a plate'],
            tree: { component: 'panel', _title: 'Plate P-1114', children: {
                grid: { component: 'recordGrid', '<-records': '$.data.wells', where: { assay: 'nitrate' },
                    theme: { recordgrid: { itemmin: 'calc({size.control.md} * 3.5)',
                        itemheight: 'calc({size.control.md} * 2.5)' } },
                    row: { component: 'card', padding: 'sm', '<-_title': '$row.position', '<-_subtitle': '$row.label' } }
            } },
            params: { title: str('Plate P-1114', ['_title'], 'The heading'),
                wells: path('$.data.wells', ['children.grid.<-records'], 'The wells, keyed a01 to d06') },
            slots: {} },
        { name: n('assay', 'results-table'), summary: 'The result of every well, with kind and unit',
            purposes: ['assay results', 'results by well', 'export plate results'],
            ...tableScreen({ id: 'assayResults', title: 'Results', records: '$.data.wells', add: false, phone: 3,
                cols: { position: 'Well', label: 'Label', result: ['Result', 'result', { align: 'end',
                    format: 'number' }], kind: 'Kind', unit: 'Unit' } }) }
    ]
});

// ---- experimentDesign
const experimentDesign_ = bundle('experimentDesign', {
    title: 'Experiment design',
    sources: ['OBI (CC BY 4.0, ideas)'],
    references: [{ name: n('experiment-design', 'design-type'), summary: 'Kinds of study design',
        values: values({ randomized: 'Randomized', factorial: 'Factorial', crossover: 'Crossover', blocked: 'Blocked',
            observational: 'Observational', caseControl: 'Case-control' }) }],
    models: [
        { name: n('experiment-design', 'design'),
            summary: 'The design of an experiment: its kind, factors, replicates and the seed of its allocation',
            purposes: ['plan an experiment', 'factorial design', 'randomize treatments'],
            fields: { title: F.str('Title', { required: true }),
                kind: F.code(n('experiment-design', 'design-type'), 'Kind', { required: true }),
                investigation: F.ref(investigation, 'Investigation'),
                replicates: F.int('Replicates', { default: 3, validators: { range: { min: 1 } } }),
                seed: F.int('Seed', { description: 'Makes the allocation repeatable' }),
                treatments: F.int('Treatments', { description: 'Kept by the logic: the product of the factor levels' }) } },
        { name: n('experiment-design', 'factor'), summary: 'A factor of a design and its levels',
            purposes: ['factors and levels', 'what is varied in an experiment'],
            fields: { design: F.ref(n('experiment-design', 'design'), 'Design', { required: true }),
                name: F.str('Name', { required: true }), levels: F.arr('Levels'),
                levelCount: F.int('Number of levels') } },
        { name: n('experiment-design', 'treatment'), summary: 'A combination of factor levels given to units',
            purposes: ['treatment combinations', 'factor matrix'],
            fields: { design: F.ref(n('experiment-design', 'design'), 'Design', { required: true }),
                label: F.str('Label', { required: true }), temperature: F.str('Temperature'),
                nutrient: F.str('Nutrient') } },
        { name: n('experiment-design', 'experimental-unit'), summary: 'A unit treatments are applied to: a plot, a tank',
            purposes: ['plots and tanks of an experiment', 'blocks of units'],
            fields: { label: F.str('Label', { required: true }), block: F.str('Block') } },
        { name: n('experiment-design', 'allocation'), summary: 'A unit given a treatment, by a seeded draw',
            purposes: ['which tank gets which treatment', 'random allocation'],
            relates: { from: n('experiment-design', 'experimental-unit'), to: n('experiment-design', 'treatment') },
            fields: { seed: F.int('Seed'), unitLabel: F.str('Unit'), treatmentLabel: F.str('Treatment') } }
    ],
    data: [
        { binding: 'designs', dataset: n('experiment-design', 'sample-designs'), model: n('experiment-design', 'design'),
            records: { warming: { title: 'Warming and nutrients', kind: 'factorial', investigation: 'lune',
                replicates: 2, seed: 4211, treatments: 4 } } },
        { binding: 'factors', dataset: n('experiment-design', 'sample-factors'), model: n('experiment-design', 'factor'),
            records: {
            temperature: { design: 'warming', name: 'Temperature', levels: ['ambient', 'plus3'], levelCount: 2 },
            nutrient: { design: 'warming', name: 'Nutrient', levels: ['low', 'high'], levelCount: 2 }
        } },
        { binding: 'treatments', dataset: n('experiment-design', 'sample-treatments'),
            model: n('experiment-design', 'treatment'), records: {
            ambLow: { design: 'warming', label: 'Ambient, low', temperature: 'Ambient', nutrient: 'Low' },
            ambHigh: { design: 'warming', label: 'Ambient, high', temperature: 'Ambient', nutrient: 'High' },
            warmLow: { design: 'warming', label: '+3 °C, low', temperature: '+3 °C', nutrient: 'Low' },
            warmHigh: { design: 'warming', label: '+3 °C, high', temperature: '+3 °C', nutrient: 'High' }
        } },
        { binding: 'units', dataset: n('experiment-design', 'sample-units'),
            model: n('experiment-design', 'experimental-unit'), records: Object.fromEntries(
            ['tankA', 'tankB', 'tankC', 'tankD', 'tankE', 'tankF', 'tankG', 'tankH'].map((k, i) =>
                [k, { label: `Tank ${k.slice(4)}`, block: i < 4 ? 'North' : 'South' }])) },
        { binding: 'allocations', dataset: n('experiment-design', 'sample-allocations'),
            model: n('experiment-design', 'allocation'), records: Object.fromEntries(
            [['tankA', 'warmHigh'], ['tankB', 'ambLow'], ['tankC', 'ambHigh'], ['tankD', 'warmLow'],
                ['tankE', 'ambHigh'], ['tankF', 'warmLow'], ['tankG', 'warmHigh'], ['tankH', 'ambLow']]
                .map(([unit, t]) => [`al${unit.slice(4)}`, { from: unit, to: t, fromDate: '2026-11-01', seed: 4211,
                    unitLabel: `Tank ${unit.slice(4)}`,
                    treatmentLabel: { ambLow: 'Ambient, low', ambHigh: 'Ambient, high', warmLow: '+3 °C, low',
                        warmHigh: '+3 °C, high' }[t] }])) }
    ],
    logic: [{ name: n('experiment-design', 'logic'), needs: { designs: { model: n('experiment-design', 'design') },
        factors: { model: n('experiment-design', 'factor') } }, units: rules({
        seedRequired: { when: { path: '$.data.designs.{id}.kind', is: ['randomized', 'factorial', 'blocked'],
            if: '!$.data.designs.{id}.seed' },
            do: [{ command: 'reject', reason: 'designs: a randomized design keeps the seed of its allocation' }] },
        levelCount: { when: { path: '$.data.factors.{id}.levels' },
            do: [{ command: 'set', target: '$.data.factors.{id}.levelCount', value: '{{ size($trigger) }}' }] }
    }) }],
    patterns: [
        { name: n('experiment-design', 'design-wizard'),
            summary: 'Set up an experiment step by step: its kind, factors, replicates and seed',
            purposes: ['design an experiment', 'set up a factorial study', 'experiment wizard'],
            tree: { component: 'panel', _title: 'Design an experiment', layout: grid(3), children: {
                steps: { component: 'stepper', orientation: 'vertical', active: 'replicates', completed: ['kind', 'factors'],
                    steps: { kind: { _label: 'Kind', _description: 'Factorial, blocked or other' },
                        factors: { _label: 'Factors', _description: 'What is varied and its levels' },
                        replicates: { _label: 'Replicates', _description: 'Units per treatment and the seed' },
                        allocate: { _label: 'Allocate', _description: 'Treatments drawn to units' } } },
                form: { component: 'form', placement: { span: 2 }, layout: grid(2), children: {
                    title: { component: 'textField', placement: { span: 2 }, _label: 'Title',
                        '<-value': '$.data.designs.warming.title' },
                    kind: { component: 'selectField', _label: 'Kind', '<-value': '$.data.designs.warming.kind',
                        options: options({ randomized: 'Randomized', factorial: 'Factorial', crossover: 'Crossover',
                            blocked: 'Blocked' }) },
                    replicates: { component: 'numberField', _label: 'Replicates', min: 1,
                        '<-value': '$.data.designs.warming.replicates' },
                    seed: { component: 'numberField', _label: 'Seed', '<-value': '$.data.designs.warming.seed' }
                }, actions: { component: 'toolbar', align: 'end', children: {
                    back: { component: 'button', variant: 'ghost', _title: 'Back' },
                    next: { component: 'button', _title: 'Next' } } } }
            } },
            params: { title: str('Design an experiment', ['_title'], 'The heading') }, slots: {} },
        { name: n('experiment-design', 'factor-matrix'), summary: 'The treatments as a matrix of factor levels',
            purposes: ['factor matrix', 'treatment combinations', 'levels of each factor'],
            tree: { component: 'panel', _title: 'Treatments', layout: grid(3), children: {
                factors: section('Factors', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.factors',
                    columns: columns({ name: 'Factor', levelCount: ['Levels', 'levelCount', { align: 'end' }] }) } }),
                matrix: section('Combinations', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.treatments',
                    columns: columns({ label: ['Treatment', 'label', { hideBelow: 'sm' }], temperature: 'Temperature',
                        nutrient: 'Nutrient' }) } }, { placement: { span: 2 } })
            } },
            params: { title: str('Treatments', ['_title'], 'The heading'),
                treatments: path('$.data.treatments', ['children.matrix.children.table.<-items'], 'The treatments') },
            slots: {} },
        { name: n('experiment-design', 'allocation-table'), summary: 'Which unit got which treatment, by block',
            purposes: ['random allocation of treatments', 'which tank gets which treatment', 'allocation by block'],
            ...tableScreen({ phone: 2, id: 'allocationTable', title: 'Allocation', records: '$.data.allocations', add: false,
                cols: { unitLabel: 'Unit', treatmentLabel: 'Treatment', seed: ['Seed', 'seed', { align: 'end' }],
                    fromDate: 'From' } }) }
    ]
});

// ---- investigation
const investigationFlow = transitions(['proposed', 'approved', 'active', 'analysis', 'completed'],
    { completed: ['published'], proposed: ['withdrawn'] });
const investigation_ = bundle('investigation', {
    title: 'Investigations',
    sources: ['OBI (CC BY 4.0, ideas)', 'BFO (ideas)', 'ISA-Tab investigation and study (ideas)'],
    references: [
        { name: n('investigation', 'investigation-status'), summary: 'Where an investigation is',
            values: values({ proposed: 'Proposed', approved: 'Approved', active: 'Active', analysis: 'Analysis',
                completed: 'Completed', published: 'Published', withdrawn: 'Withdrawn' }) },
        { name: n('investigation', 'investigator-role'), summary: 'The part a person plays in an investigation',
            values: values(INVESTIGATOR_ROLE) }
    ],
    models: [
        { name: investigation,
            summary: 'A research project: its aims, period, status and the studies it holds',
            purposes: ['research projects of a group', 'aims and timeline of a study', 'grant-funded research'],
            fields: { title: F.str('Title', { required: true }), aims: F.str('Aims'), lead: F.str('Lead'),
                ...dated(),
                status: F.code(n('investigation', 'investigation-status'), 'Status', { default: 'proposed' }),
                studies: F.int('Studies', { description: 'Kept by the logic: how many studies it holds' }),
                budget: F.num('Budget'),
                currency: F.code(u('quantity', 'currency'), 'Currency', { default: 'gbp' }) } },
        { name: n('investigation', 'study'), summary: 'A study of an investigation, inside another study or not',
            purposes: ['studies of a project', 'work packages'],
            fields: { investigation: F.ref(investigation, 'Investigation', { required: true }),
                title: F.str('Title', { required: true }), parent: F.ref(n('investigation', 'study'), 'Part of'),
                lead: F.str('Lead'), status: F.str('Status') } },
        { name: n('investigation', 'investigator'), summary: 'A person in an investigation, in a role, for a time',
            purposes: ['team of a project', 'principal investigator', 'who works on a study'],
            roleOf: PARTY, fields: { role: F.code(n('investigation', 'investigator-role'), 'Role', { required: true }),
                investigation: F.ref(investigation, 'Investigation'), name: F.str('Name'),
                affiliation: F.str('Affiliation') } },
        { name: n('investigation', 'funding'), summary: 'A grant that funds an investigation, and how much',
            purposes: ['grants of a project', 'who funds a study'],
            relates: { from: investigation, to: c('agreement', 'agreement') },
            fields: { amount: F.num('Amount'), funder: F.str('Funder'), reference: F.str('Grant reference') } },
        { name: n('investigation', 'ethics-approval'), summary: 'An ethics approval of an investigation and when it lapses',
            purposes: ['ethics approvals', 'when approval expires'],
            fields: { investigation: F.ref(investigation, 'Investigation', { required: true }),
                board: F.str('Board'), reference: F.str('Reference'), document: F.ref(c('document', 'document'),
                    'Letter'), approvedOn: F.date('Approved on'), expires: F.date('Expires') } },
        { name: n('investigation', 'study-with-investigation'),
            summary: 'A study joined with its investigation and the study it is part of: titles, lead and status',
            purposes: ['studies with their project', 'work packages across projects', 'which investigation a study is in'],
            composes: { study: { model: n('investigation', 'study'), dataset: n('investigation', 'sample-studies') },
                investigation: { model: investigation, dataset: n('investigation', 'sample-investigations'),
                    join: 'study.investigation' },
                partOf: { model: n('investigation', 'study'), dataset: n('investigation', 'sample-studies'), join: 'study.parent' } },
            fields: { title: F.str('Study', { from: 'study.title' }), lead: F.str('Lead', { from: 'study.lead' }),
                status: F.str('Status', { from: 'study.status' }),
                investigationTitle: F.str('Investigation', { from: 'investigation.title' }),
                investigationStatus: F.str('Investigation status', { from: 'investigation.status' }),
                partOf: F.str('Part of', { from: 'partOf.title' }) } }
    ],
    data: [
        { binding: 'investigations', dataset: n('investigation', 'sample-investigations'), model: investigation,
            records: {
            lune: { title: 'Warming rivers and their fish', lead: 'Ana Ruiz',
                aims: 'How warming changes the fish of a temperate river, from eDNA and field counts.',
                fromDate: '2025-04-01', thruDate: '2028-03-31', status: 'active', studies: 4, budget: 480000,
                currency: 'gbp' },
            soils: { title: 'Soil carbon of floodplains', lead: 'Chen Li', fromDate: '2026-10-01',
                status: 'approved', studies: 0, budget: 95000, currency: 'gbp' }
        } },
        { binding: 'studies', dataset: n('investigation', 'sample-studies'), model: n('investigation', 'study'),
            records: {
            field: { investigation: 'lune', title: 'Field monitoring', lead: 'Chen Li', status: 'Running' },
            temperature: { investigation: 'lune', title: 'Temperature loggers', parent: 'field', lead: 'Chen Li',
                status: 'Running' },
            counts: { investigation: 'lune', title: 'Fish counts', parent: 'field', lead: 'Ana Ruiz',
                status: 'Running' },
            mesocosm: { investigation: 'lune', title: 'Mesocosm warming', lead: 'Ben Okafor', status: 'Planned' }
        } },
        { binding: 'investigators', dataset: n('investigation', 'sample-investigators'),
            model: n('investigation', 'investigator'), records: {
            ana: { player: 'ana', fromDate: '2025-04-01', role: 'principal', investigation: 'lune', name: 'Ana Ruiz',
                affiliation: 'Field lab' },
            chen: { player: 'chen', fromDate: '2025-04-01', role: 'coInvestigator', investigation: 'lune',
                name: 'Chen Li', affiliation: 'Field lab' },
            ben: { player: 'ben', fromDate: '2025-09-01', role: 'postdoc', investigation: 'lune', name: 'Ben Okafor',
                affiliation: 'Field lab' }
        } },
        { binding: 'ethicsApprovals', dataset: n('investigation', 'sample-ethics'),
            model: n('investigation', 'ethics-approval'), records: {
            e1: { investigation: 'lune', board: 'Animal welfare board', reference: 'AWB-2025-031',
                approvedOn: '2025-03-10', expires: '2027-03-10' }
        } }
    ],
    logic: [{ name: n('investigation', 'logic'), needs: { investigations: { model: investigation },
        studies: { model: n('investigation', 'study') },
        ethicsApprovals: { model: n('investigation', 'ethics-approval') } }, units: rules({
        ...countInto('investigations', 'studies', 'studies', 'investigation'),
        investigationFlow: statusFlow('investigations', investigationFlow),
        ...datesOrdered('investigations'),
        approvalBeforeExpiry: { when: { path: '$.data.ethicsApprovals.{id}.expires',
            if: '$trigger && $.data.ethicsApprovals.{id}.approvedOn && $trigger < $.data.ethicsApprovals.{id}.approvedOn' },
            do: [{ command: 'reject', reason: 'ethicsApprovals: an approval expires after it was given' }] }
    }) }],
    components: [
    { name: n('investigation', 'investigation-summary-card'),
        summary: 'An investigation on a card: its title and lead, status, period, studies and budget', category: 'content',
        purposes: ['investigation summary card', 'research project at a glance', 'studies and budget of a project'],
        tree: { component: 'card', padding: 'sm', _title: 'Warming rivers and their fish', _subtitle: 'Ana Ruiz, April 2025 to March 2028',
            children: { status: { component: 'badge', variant: 'soft', tone: 'success', _text: 'Active' },
                figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'sm' }, children: {
                    studies: { component: 'stat', size: 'sm', _label: 'Studies', value: 4 },
                    budget: { component: 'stat', size: 'sm', _label: 'Budget', format: 'currency', currency: 'GBP', value: 480000 } } } } },
        exposes: [{ path: '_title', description: 'The investigation’s title' },
            { path: '_subtitle', description: 'Its lead and period' },
            { path: 'children.status._text', description: 'Its status' },
            { path: 'children.figures.children.studies.value', description: 'How many studies it holds' },
            { path: 'children.figures.children.budget.value', description: 'Its budget' },
            { path: 'children.figures.children.budget.currency', description: 'The currency of the budget' }] }
    ],
    patterns: [
        { name: n('investigation', 'dashboard'),
            summary: 'An investigation at a glance: its aims and dates, its studies and its team',
            purposes: ['project dashboard', 'overview of a research project', 'studies and team of a project'],
            tree: { component: 'panel', '<-_title': '$.data.investigations.lune.title', layout: grid(2), children: {
                about: section('About', { aims: { component: 'text', '<-_text': '$.data.investigations.lune.aims' },
                    terms: terms('$.data.investigations.lune', { lead: 'Lead', status: coded('Status', INVESTIGATION_STATUS), fromDate: 'From',
                        thruDate: 'Thru', budget: ['Budget', { format: 'number' }] }) }),
                studies: section('Studies', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.studies', where: { investigation: 'lune' },
                    columns: columns({ title: ['Study', 'title', { minWidth: '8.75rem' }], lead: 'Lead' }) } }),
                team: section('Team', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.investigators', where: { investigation: 'lune' },
                    columns: columns({ name: ['Name', 'name', { minWidth: '7.5rem' }], role: 'Role' }) } }),
                ethics: section('Ethics', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.ethicsApprovals', where: { investigation: 'lune' },
                    columns: columns({ reference: ['Reference', 'reference', { minWidth: '7.5rem' }],
                        expires: 'Expires' }) } })
            } },
            params: { investigation: path('$.data.investigations.lune', ['children.about.children.terms.<-record'],
                'The investigation') },
            slots: {} },
        { name: n('investigation', 'study-tree'), summary: 'The studies of an investigation as a tree, beside the one picked',
            purposes: ['work packages as a tree', 'studies inside studies', 'structure of a project'],
            tree: { component: 'panel', _title: 'Studies', layout: grid(3), children: {
                tree: { component: 'tree', placement: { span: 1 }, '<-records': '$.data.studies', parentField: 'parent',
                    labelField: 'title', selectable: 'single', expanded: ['field'],
                    row: { component: 'text', truncate: 1, '<-_text': '$row.title' } },
                detail: section('Study', { terms: terms('$.data.studies.counts',
                    { title: 'Title', lead: 'Lead', status: 'Status' }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Studies', ['_title'], 'The heading'),
                studies: path('$.data.studies', ['children.tree.<-records'], 'The studies') },
            slots: {} },
        { name: n('investigation', 'team'), summary: 'The people of an investigation as cards with their role',
            purposes: ['team of a project', 'who works on an investigation', 'investigators and roles'],
            tree: { component: 'panel', _title: 'Team', children: {
                cards: { component: 'recordGrid', '<-records': '$.data.investigators', theme: cards,
                    row: { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.affiliation',
                        children: { terms: terms('$row', { role: coded('Role', INVESTIGATOR_ROLE), fromDate: 'Since' }) } } } } },
            params: { title: str('Team', ['_title'], 'The heading'),
                investigators: path('$.data.investigators', ['children.cards.<-records'], 'The investigators') },
            slots: {} }
    ]
});

// ---- analysis
const analysisFlow = transitions(['planned', 'running', 'done', 'reviewed'], { done: ['running'] });
const analysis_ = bundle('analysis', {
    title: 'Analysis',
    sources: ['OBI (CC BY 4.0, ideas)', 'W3C PROV-O (ideas)', 'STATO statistic names (ideas)'],
    references: [
        { name: n('analysis', 'analysis-method'), summary: 'Methods of analysis',
            values: values({ descriptive: 'Descriptive statistics', tTest: 't-test', anova: 'ANOVA',
                linearRegression: 'Linear regression', mixedModel: 'Mixed model', correlation: 'Correlation' }) },
        { name: n('analysis', 'statistic'), summary: 'Statistics a result reports',
            values: values({ mean: 'Mean', median: 'Median', standardDeviation: 'Standard deviation',
                correlation: 'Correlation', slope: 'Slope', difference: 'Difference' }) },
        { name: n('analysis', 'analysis-status'), summary: 'Where an analysis is',
            values: values({ planned: 'Planned', running: 'Running', done: 'Done', reviewed: 'Reviewed' }) }
    ],
    models: [
        { name: n('analysis', 'analysis'),
            summary: 'An analysis: the question, its inputs, the method and software, and where it stands',
            purposes: ['statistical analyses of a study', 'which data an analysis used', 'reproduce an analysis'],
            fields: { question: F.str('Question', { required: true }),
                inputs: F.arr('Inputs', { description: 'Dataset and observation keys' }),
                method: F.code(n('analysis', 'analysis-method'), 'Method'), parameters: F.obj('Parameters'),
                software: F.str('Software'),
                status: F.code(n('analysis', 'analysis-status'), 'Status', { default: 'planned' }) } },
        { name: n('analysis', 'result'), summary: 'A statistic an analysis gave, with its interval and p-value',
            purposes: ['results of an analysis', 'estimates with confidence intervals', 'p-values'],
            fields: { analysis: F.ref(n('analysis', 'analysis'), 'Analysis', { required: true }),
                group: F.str('Group'), statistic: F.code(n('analysis', 'statistic'), 'Statistic', { required: true }),
                value: F.num('Value', { required: true }), lower: F.num('Lower'), upper: F.num('Upper'),
                pValue: F.num('p', { validators: { range: { min: 0, max: 1 } } }) } },
        { name: n('analysis', 'figure'), summary: 'A figure of an analysis: its image, caption and source data',
            purposes: ['figures of a paper', 'where a figure’s data came from'],
            fields: { analysis: F.ref(n('analysis', 'analysis'), 'Analysis'), caption: F.str('Caption'),
                media: streamField('Image'), sourceData: F.ref(c('dataset', 'dataset'), 'Source data') } },
        { name: n('analysis', 'notebook'), summary: 'A notebook: cells of text, queries and charts in order',
            purposes: ['analysis notebook', 'notes with charts', 'document an analysis'],
            fields: { title: F.str('Title', { required: true }),
                cells: F.obj('Cells', { description: 'An ordered map of { kind: text | query | chart, text }' }) } }
    ],
    data: [
        { binding: 'analyses', dataset: n('analysis', 'sample-analyses'), model: n('analysis', 'analysis'), records: {
            warmTrend: { question: 'Is the river warming at station A?', inputs: ['river'], method: 'linearRegression',
                software: 'R 4.4', status: 'done' },
            treatment: { question: 'Does warming change growth?', method: 'anova', software: 'R 4.4',
                status: 'running' }
        } },
        { binding: 'results', dataset: n('analysis', 'sample-results'), model: n('analysis', 'result'), records: {
            ambient: { analysis: 'treatment', group: 'Ambient', statistic: 'mean', value: 12.4, lower: 11.1,
                upper: 13.7 },
            warm: { analysis: 'treatment', group: '+3 °C', statistic: 'mean', value: 15.2, lower: 13.8, upper: 16.6 },
            diff: { analysis: 'treatment', group: 'Difference', statistic: 'difference', value: 2.8, lower: 0.9,
                upper: 4.7, pValue: 0.004 }
        } },
        { binding: 'notebooks', dataset: n('analysis', 'sample-notebooks'), model: n('analysis', 'notebook'), records: {
            growth: { title: 'Growth under warming', cells: {
                intro: { kind: 'text', text: 'Growth of fish in eight tanks, two temperatures and two nutrient levels.' },
                query: { kind: 'query', text: 'results where analysis = treatment' },
                chart: { kind: 'chart', text: 'Mean growth by group' } } }
        } }
    ],
    logic: [{ name: n('analysis', 'logic'), needs: { analyses: { model: n('analysis', 'analysis') },
        results: { model: n('analysis', 'result') } }, units: rules({
        analysisFlow: statusFlow('analyses', analysisFlow),
        lowerBelowUpper: { when: { path: '$.data.results.{id}.upper',
            if: '$trigger !== undefined && $.data.results.{id}.lower !== undefined && $trigger < $.data.results.{id}.lower' },
            do: [{ command: 'reject', reason: 'results: the upper bound is not below the lower' }] }
    }) }],
    patterns: [
        { name: n('analysis', 'result-table'), summary: 'The results of analyses with intervals and p-values',
            purposes: ['table of results', 'estimates and confidence intervals', 'report statistics'],
            ...tableScreen({ id: 'resultTable', title: 'Results', records: '$.data.results', add: false, phone: 3,
                cols: { group: 'Group', value: ['Value', 'value', { align: 'end', format: 'number' }],
                    pValue: ['p', 'pValue', { align: 'end', format: 'number' }], statistic: 'Statistic',
                    lower: ['Lower', 'lower', { align: 'end' }], upper: ['Upper', 'upper', { align: 'end' }] } }) },
        { name: n('analysis', 'chart-builder'), summary: 'Pick a chart type and fields and see the chart',
            purposes: ['build a chart from results', 'plot a statistic by group', 'chart builder'],
            tree: { component: 'panel', _title: 'Chart', layout: grid(3), children: {
                settings: section('Settings', { form: { component: 'form', children: {
                    type: { component: 'selectField', _label: 'Type', value: 'bar',
                        options: options({ bar: 'Bar', line: 'Line', scatter: 'Scatter' }) },
                    x: { component: 'selectField', _label: 'Across', value: 'group',
                        options: options({ group: 'Group', statistic: 'Statistic' }) },
                    y: { component: 'selectField', _label: 'Value', value: 'value',
                        options: options({ value: 'Value', lower: 'Lower', upper: 'Upper' }) } } } }),
                chart: section('Growth by group', { chart: { component: 'chart', type: 'bar',
                    x: 'group', legend: 'bottom', fractionDigits: 1, '<-records': '$.data.results',
                    series: { lower: { field: 'lower', _label: 'Lower' }, value: { field: 'value', _label: 'Value' },
                        upper: { field: 'upper', _label: 'Upper' } } } }, { placement: { span: 2 } })
            } },
            params: { title: str('Chart', ['_title'], 'The heading'),
                records: path('$.data.results', ['children.chart.children.chart.<-records'], 'The records drawn') },
            slots: {} },
        { name: n('analysis', 'notebook-view'), summary: 'A notebook: text, a query and a chart in order',
            purposes: ['analysis notebook', 'document an analysis with charts', 'notes, queries and charts'],
            tree: { component: 'panel', _title: 'Growth under warming', children: {
                intro: section('Notes', { text: { component: 'text',
                    '<-_text': '$.data.notebooks.growth.cells.intro.text' } }),
                query: section('Query', { code: { component: 'codeBlock', language: 'text', wrap: true,
                    code: 'results where analysis = treatment' } }),
                chart: section('Mean growth by group', { chart: { component: 'chart', type: 'bar',
                    x: 'group', legend: 'none', fractionDigits: 1, '<-records': '$.data.results',
                    series: { value: { field: 'value', _label: 'Growth (g)' } } } })
            } },
            params: { title: str('Growth under warming', ['_title'], 'The heading') },
            slots: { cells: { path: 'children', description: 'More cells, in order' } } }
    ]
});

// ---- publication
const publicationFlow = transitions(['drafting', 'internalReview', 'submitted', 'underReview', 'revising', 'submitted'],
    { internalReview: ['drafting'], underReview: ['accepted', 'rejected'], accepted: ['published'],
        rejected: ['drafting'] });
const publication_ = bundle('publication', {
    title: 'Publications',
    sources: ['Dublin Core (ideas)', 'schema.org ScholarlyArticle (ideas)', 'CRediT taxonomy (CC BY 4.0, role names)'],
    references: [
        { name: n('publication', 'manuscript-status'), summary: 'Where a manuscript is',
            values: values({ drafting: 'Drafting', internalReview: 'Internal review', submitted: 'Submitted',
                underReview: 'Under review', revising: 'Revising', accepted: 'Accepted', published: 'Published',
                rejected: 'Rejected' }) },
        { name: n('publication', 'decision'), summary: 'A decision or recommendation on a submission',
            values: values({ accept: 'Accept', minorRevision: 'Minor revision', majorRevision: 'Major revision',
                reject: 'Reject' }) },
        { name: n('publication', 'contributor-role'), summary: 'What an author contributed, after CRediT',
            values: values({ conceptualization: 'Conceptualization', methodology: 'Methodology',
                investigation: 'Investigation', software: 'Software', formalAnalysis: 'Formal analysis',
                writingOriginalDraft: 'Writing, original draft', writingReview: 'Writing, review and editing',
                supervision: 'Supervision', fundingAcquisition: 'Funding acquisition' }) }
    ],
    models: [
        { name: n('publication', 'manuscript'),
            summary: 'A paper being written and submitted: its title, authors, venue and where it stands',
            purposes: ['papers in progress', 'track submissions of a group', 'manuscripts by status'],
            fields: { title: F.str('Title', { required: true }), abstract: F.str('Abstract'),
                authors: F.str('Authors'), targetVenue: F.str('Target venue'),
                correspondingAuthor: F.str('Corresponding author'), investigation: F.ref(investigation, 'Investigation'),
                status: F.code(n('publication', 'manuscript-status'), 'Status', { default: 'drafting' }),
                year: F.int('Year') } },
        { name: n('publication', 'authorship'), summary: 'An author of a manuscript, in order, with what they did',
            purposes: ['author list with roles', 'contributor roles', 'author order'],
            relates: { from: PARTY, to: n('publication', 'manuscript') },
            fields: { name: F.str('Name'), sequence: F.int('Order', { validators: { range: { min: 1 } } }),
                role: F.code(n('publication', 'contributor-role'), 'Main contribution'),
                corresponding: F.bool('Corresponding', { default: false }) } },
        { name: n('publication', 'submission'), summary: 'A manuscript sent to a venue, and the decision',
            purposes: ['submissions of a paper', 'decisions of journals'],
            fields: { manuscript: F.ref(n('publication', 'manuscript'), 'Manuscript', { required: true }),
                venue: F.str('Venue', { required: true }), submittedAt: F.date('Submitted'),
                decidedAt: F.date('Decided'), decision: F.code(n('publication', 'decision'), 'Decision') } },
        { name: n('publication', 'peer-review'), summary: 'A reviewer’s report on a submission',
            purposes: ['peer review reports', 'what reviewers recommended'],
            fields: { submission: F.ref(n('publication', 'submission'), 'Submission', { required: true }),
                reviewer: F.str('Reviewer'), recommendation: F.code(n('publication', 'decision'), 'Recommendation'),
                text: F.str('Report') } }
    ],
    lenses: [{ name: n('publication', 'manuscript-to-citation'),
        summary: 'A published manuscript as a citation: the venue kept, the drafting fields dropped',
        from: n('publication', 'manuscript'), to: c('citation', 'citation'),
        operations: { venue: { op: 'rename', field: 'targetVenue', to: 'venue' },
            dropAbstract: { op: 'remove', field: 'abstract' }, dropStatus: { op: 'remove', field: 'status' },
            dropCorresponding: { op: 'remove', field: 'correspondingAuthor' },
            dropInvestigation: { op: 'remove', field: 'investigation' },
            article: { op: 'add', field: 'kind', default: 'article' } } }],
    data: [
        { binding: 'manuscripts', dataset: n('publication', 'sample-manuscripts'),
            model: n('publication', 'manuscript'), records: {
            warming: { title: 'Warming rivers and their fish', authors: 'Ruiz, Li', status: 'published',
                targetVenue: 'Journal of Freshwater Studies', correspondingAuthor: 'Ana Ruiz', year: 2025 },
            edna: { title: 'eDNA tracks trout through a warm summer', authors: 'Okafor, Li, Ruiz', status: 'underReview',
                targetVenue: 'Environmental DNA', correspondingAuthor: 'Ben Okafor', year: 2026 },
            mesocosm: { title: 'Growth under warming and nutrients', authors: 'Okafor, Ruiz', status: 'drafting',
                targetVenue: 'Oecologia', correspondingAuthor: 'Ben Okafor' },
            methods: { title: 'A cheap river temperature logger', authors: 'Li', status: 'revising',
                targetVenue: 'Methods in Ecology', correspondingAuthor: 'Chen Li', year: 2026 }
        } },
        { binding: 'authorships', dataset: n('publication', 'sample-authorships'),
            model: n('publication', 'authorship'), records: {
            au1: { from: 'ben', to: 'edna', fromDate: '2026-01-10', name: 'Ben Okafor', sequence: 1,
                role: 'investigation', corresponding: true },
            au2: { from: 'chen', to: 'edna', fromDate: '2026-01-10', name: 'Chen Li', sequence: 2, role: 'software' },
            au3: { from: 'ana', to: 'edna', fromDate: '2026-01-10', name: 'Ana Ruiz', sequence: 3,
                role: 'supervision' }
        } },
        { binding: 'submissions', dataset: n('publication', 'sample-submissions'),
            model: n('publication', 'submission'), records: {
            sb1: { manuscript: 'edna', venue: 'Molecular Ecology', submittedAt: '2026-03-02', decidedAt: '2026-04-20',
                decision: 'reject' },
            sb2: { manuscript: 'edna', venue: 'Environmental DNA', submittedAt: '2026-05-15', decidedAt: '2026-08-01',
                decision: 'majorRevision' },
            sb3: { manuscript: 'edna', venue: 'Environmental DNA', submittedAt: '2026-10-05' }
        } },
        { binding: 'peerReviews', dataset: n('publication', 'sample-peer-reviews'),
            model: n('publication', 'peer-review'), records: {
            pr1: { submission: 'sb2', reviewer: 'Reviewer 1', recommendation: 'majorRevision',
                text: 'Add the controls for inhibition.' },
            pr2: { submission: 'sb2', reviewer: 'Reviewer 2', recommendation: 'minorRevision',
                text: 'Clear and useful; shorten the discussion.' }
        } }
    ],
    logic: [{ name: n('publication', 'logic'), needs: { manuscripts: { model: n('publication', 'manuscript') },
        submissions: { model: n('publication', 'submission') } }, units: rules({
        publicationFlow: statusFlow('manuscripts', publicationFlow),
        decidedAfterSubmitted: { when: { path: '$.data.submissions.{id}.decidedAt',
            if: '$trigger && $.data.submissions.{id}.submittedAt && $trigger < $.data.submissions.{id}.submittedAt' },
            do: [{ command: 'reject', reason: 'submissions: a decision comes after the submission' }] }
    }) }],
    patterns: [
        { name: n('publication', 'manuscript-board'), summary: 'Manuscripts in a column per stage, moved along by drag',
            purposes: ['track papers by stage', 'publication pipeline', 'manuscripts board'],
            tree: { component: 'panel', _title: 'Manuscripts', children: {
                board: { component: 'board', '<-records': '$.data.manuscripts', columnField: 'status',
                    labelField: 'title', movable: true, theme: { board: { card: 'calc({size.control.md} * 3)' } },
                    columns: { drafting: { _title: 'Drafting' }, underReview: { _title: 'Under review' },
                        revising: { _title: 'Revising' }, published: { _title: 'Published' } },
                    card: { component: 'card', padding: 'sm', '<-_title': '$row.title',
                        '<-_subtitle': '$row.targetVenue' } } } },
            params: { title: str('Manuscripts', ['_title'], 'The heading'),
                manuscripts: path('$.data.manuscripts', ['children.board.<-records'], 'The manuscripts') },
            slots: {} },
        { name: n('publication', 'submission-timeline'), summary: 'The submissions of a manuscript and their decisions',
            purposes: ['submission history', 'where a paper was sent', 'decisions of journals'],
            tree: { component: 'panel', _title: 'eDNA tracks trout through a warm summer', layout: grid(3), children: {
                submissions: section('Submissions', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.submissions', where: { manuscript: 'edna' },
                    columns: columns({ venue: ['Venue', 'venue', { minWidth: '8.75rem' }], submittedAt: 'Submitted',
                        decision: ['Decision', 'decision', { hideBelow: 'sm' }] }) } }, { placement: { span: 2 } }),
                reviews: section('Reviews', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.peerReviews', where: { submission: 'sb2' },
                    columns: columns({ reviewer: ['Reviewer', 'reviewer', { minWidth: '6.25rem' }],
                        recommendation: 'Recommends' }) } })
            } },
            params: { title: str('eDNA tracks trout through a warm summer', ['_title'], 'The heading'),
                submissions: path('$.data.submissions', ['children.submissions.children.table.<-items'],
                    'The submissions') },
            slots: {} },
        { name: n('publication', 'author-list'), summary: 'The authors of a manuscript in order, with their contribution',
            purposes: ['author list with contributor roles', 'author order', 'who is corresponding author'],
            ...tableScreen({ id: 'authorList', title: 'Authors', records: '$.data.authorships', add: 'Add author',
                filter: false, phone: 3,
                cols: { name: 'Author', sequence: ['Order', 'sequence', { align: 'end' }], role: 'Contribution',
                    corresponding: 'Corresponding' } }) }
    ]
});

// Order: protocol and instrument before what names them; taxon before occurrence
export const bundles = [protocol_, instrument_, observation_, measurement_, sample_, taxon_, occurrence_, material_,
    assay_, investigation_, experimentDesign_, analysis_, publication_];
