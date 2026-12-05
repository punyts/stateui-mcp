// The `science.chemistry` vertical (statenet-library.md, "Science verticals"): compounds and their identifiers,
// reactions with their components, spectra and their peaks, and the chemical inventory of containers and storage
// cabinets. Builds on the science scope's samples, instruments and materials; a container reads as a material lot.
import { vertical, s, u, F, values, PARTY, PLACE, rules, grid, section, terms, options, tableScreen, statusFlow,
    transitions, datesOrdered, str, path, streamField, keep, unique, stampOn, notAbove, percent, stat, stats, cardGrid,
    coded, codedTerm, chart, board, miniTable } from './shared.mjs';

const { n, bundle } = vertical('chemistry');
const compound = n('compound', 'compound');
const reaction = n('reaction', 'reaction');
const spectrum = n('spectrum', 'spectrum');
const container = n('chemical-inventory', 'container');
const cabinet = n('chemical-inventory', 'storage-cabinet');
const hazardClass = s('material', 'hazard-class');
const massUnit = u('quantity', 'mass-unit');
const volumeUnit = u('quantity', 'volume-unit');
const HAZARD = { flammable: 'Flammable', oxidizer: 'Oxidizer', explosive: 'Explosive', compressedGas: 'Gas under pressure',
    corrosive: 'Corrosive', toxic: 'Acute toxicity', healthHazard: 'Health hazard', irritant: 'Irritant',
    environmental: 'Hazardous to the environment' };

// ---- compound
const COMPOUND_CLASS = { organic: 'Organic', inorganic: 'Inorganic', organometallic: 'Organometallic', salt: 'Salt',
    polymer: 'Polymer', solventClass: 'Solvent' };
const SYNONYM_KIND = { iupac: 'IUPAC name', common: 'Common name', trade: 'Trade name', abbreviation: 'Abbreviation' };
const compound_ = bundle('compound', {
    title: 'Compounds',
    sources: ['IUPAC InChI (identifiers)', 'ChEBI (CC BY 4.0, ideas)', 'CAS Registry Number format (identifiers)',
        'GHS hazard classes (names as facts)'],
    references: [
        { name: n('compound', 'compound-class'), summary: 'Broad classes of chemical compound',
            values: values(COMPOUND_CLASS) },
        { name: n('compound', 'synonym-kind'), summary: 'Kinds of name a compound goes by', values: values(SYNONYM_KIND) }
    ],
    models: [
        { name: compound, summary: 'A chemical compound: its formula, molar mass, identifiers and hazards',
            purposes: ['chemical compound registry', 'look up a compound by CAS number', 'molar mass and formula',
                'hazards of a compound'],
            fields: { name: F.str('Name', { required: true }), formula: F.str('Formula', { required: true }),
                molarMass: F.num('Molar mass (g/mol)', { validators: { range: { min: 0 } } }),
                inchiKey: F.str('InChIKey', { validators: { pattern: '^[A-Z]{14}-[A-Z]{10}-[A-Z]$' } }),
                casNumber: F.str('CAS number', { validators: { pattern: '^[0-9]{2,7}-[0-9]{2}-[0-9]$' } }),
                smiles: F.str('SMILES'), compoundClass: F.code(n('compound', 'compound-class'), 'Class'),
                mainHazard: F.code(hazardClass, 'Main hazard'),
                hazards: F.arr('Hazards', { description: 'Hazard class codes of science.material.hazard-class' }),
                material: F.ref(s('material', 'material'), 'Material'), structure: streamField('Structure image') } },
        { name: n('compound', 'synonym'), summary: 'Another name of a compound: IUPAC, common, trade or abbreviation',
            purposes: ['other names of a chemical', 'find a compound by trade name', 'IUPAC name of a compound'],
            fields: { compound: F.ref(compound, 'Compound', { required: true }), name: F.str('Name', { required: true }),
                kind: F.code(n('compound', 'synonym-kind'), 'Kind', { default: 'common' }),
                language: F.str('Language', { default: 'en' }) } }
    ],
    data: [
        { binding: 'compounds', dataset: n('compound', 'sample-compounds'), model: compound, records: {
            ethanol: { name: 'Ethanol', formula: 'C2H6O', molarMass: 46.07, inchiKey: 'LFQSCWFLJHTTHZ-UHFFFAOYSA-N',
                casNumber: '64-17-5', smiles: 'CCO', compoundClass: 'solventClass', mainHazard: 'flammable',
                hazards: ['flammable', 'irritant'], material: 'ethanol' },
            acetone: { name: 'Acetone', formula: 'C3H6O', molarMass: 58.08, inchiKey: 'CSCPPACGZOOCGX-UHFFFAOYSA-N',
                casNumber: '67-64-1', smiles: 'CC(C)=O', compoundClass: 'solventClass', mainHazard: 'flammable',
                hazards: ['flammable', 'irritant'] },
            benzaldehyde: { name: 'Benzaldehyde', formula: 'C7H6O', molarMass: 106.12,
                inchiKey: 'HUMNYLRZRPPJDN-UHFFFAOYSA-N', casNumber: '100-52-7', smiles: 'O=Cc1ccccc1',
                compoundClass: 'organic', mainHazard: 'toxic', hazards: ['toxic'] },
            sodiumBorohydride: { name: 'Sodium borohydride', formula: 'NaBH4', molarMass: 37.83,
                inchiKey: 'YOQDYZUWIQVZSF-UHFFFAOYSA-N', casNumber: '16940-66-2', compoundClass: 'inorganic',
                mainHazard: 'corrosive', hazards: ['flammable', 'corrosive', 'toxic'] },
            benzylAlcohol: { name: 'Benzyl alcohol', formula: 'C7H8O', molarMass: 108.14,
                inchiKey: 'WVDDGKGOMKODPV-UHFFFAOYSA-N', casNumber: '100-51-6', smiles: 'OCc1ccccc1',
                compoundClass: 'organic', mainHazard: 'irritant', hazards: ['toxic', 'irritant'] }
        } },
        { binding: 'compoundSynonyms', dataset: n('compound', 'sample-synonyms'), model: n('compound', 'synonym'),
            records: {
            sy1: { compound: 'ethanol', name: 'Ethyl alcohol', kind: 'common' },
            sy2: { compound: 'ethanol', name: 'EtOH', kind: 'abbreviation' },
            sy3: { compound: 'acetone', name: 'Propan-2-one', kind: 'iupac' },
            sy4: { compound: 'benzylAlcohol', name: 'Phenylmethanol', kind: 'iupac' }
        } }
    ],
    logic: [{ name: n('compound', 'logic'), needs: { compounds: { model: compound } }, units: rules({
        casUnique: unique('compounds', 'casNumber', 'compounds: the CAS number is registered already'),
        inchiKeyUnique: unique('compounds', 'inchiKey', 'compounds: the InChIKey is registered already')
    }) }],
    patterns: [
        { name: n('compound', 'compound-list'), summary: 'Every compound with its formula, molar mass, CAS number and hazard',
            purposes: ['compound list', 'search compounds by name or CAS', 'registered chemicals'],
            ...tableScreen({ phone: 2, id: 'compoundList', title: 'Compounds', records: '$.data.compounds',
                add: 'Register compound', cols: { name: 'Name', formula: 'Formula',
                    molarMass: ['Molar mass', 'molarMass', { align: 'end' }], casNumber: 'CAS number',
                    mainHazard: coded('Main hazard', 'mainHazard', HAZARD) } }) },
        { name: n('compound', 'compound-detail'), summary: 'One compound: its identifiers beside its names and hazards',
            purposes: ['compound detail', 'identifiers of a chemical', 'synonyms of a compound'],
            tree: { component: 'panel', '<-_title': '$.data.compounds.benzaldehyde.name', layout: grid(3), children: {
                about: section('Identifiers', { terms: terms('$.data.compounds.benzaldehyde', { formula: 'Formula',
                    molarMass: ['Molar mass (g/mol)', { format: 'number' }], casNumber: 'CAS number',
                    inchiKey: 'InChIKey', smiles: 'SMILES', compoundClass: codedTerm('Class', COMPOUND_CLASS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'names', children: {
                    names: miniTable('$.data.compoundSynonyms', { name: 'Name', kind: ['Kind', { options: options(SYNONYM_KIND) }],
                        language: ['Language', { hideBelow: 'sm' }] },
                        { where: { compound: 'benzaldehyde' }, placement: { _tab: 'Names' } }),
                    hazards: { component: 'panel', placement: { _tab: 'Hazards' }, children: {
                        alert: { component: 'alert', tone: 'warning', _text: 'Harmful if swallowed.' },
                        main: terms('$.data.compounds.benzaldehyde', { mainHazard: codedTerm('Main hazard', HAZARD) }) } }
                } }
            } },
            params: { compound: path('$.data.compounds.benzaldehyde', ['children.about.children.terms.<-record'],
                'The compound shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: spectra, containers' } } },
        { name: n('compound', 'compound-cards'), summary: 'Compounds as cards with their formula, class and molar mass',
            purposes: ['browse compounds as cards', 'compound library', 'chemicals by class'],
            tree: { component: 'panel', _title: 'Compound library', children: {
                cards: cardGrid('$.data.compounds', { component: 'card', '<-_title': '$row.name',
                    '<-_subtitle': '$row.formula', children: {
                        terms: terms('$row', { compoundClass: codedTerm('Class', COMPOUND_CLASS),
                            molarMass: ['Molar mass', { format: 'number' }], casNumber: 'CAS' }) } })
            } },
            params: { title: str('Compound library', ['_title'], 'The heading'),
                compounds: path('$.data.compounds', ['children.cards.<-records'], 'The compounds') },
            slots: {} }
    ]
});

// ---- reaction
const REACTION_STATUS = { planned: 'Planned', running: 'Running', workup: 'Work-up', completed: 'Completed',
    failed: 'Failed' };
const ROLE = { reactant: 'Reactant', reagent: 'Reagent', catalyst: 'Catalyst', solvent: 'Solvent', product: 'Product' };
const reaction_ = bundle('reaction', {
    title: 'Reactions',
    sources: ['IUPAC Gold Book (terms)', 'Open Reaction Database schema (ideas)'],
    references: [
        { name: n('reaction', 'reaction-status'), summary: 'Where a reaction is', values: values(REACTION_STATUS) },
        { name: n('reaction', 'component-role'), summary: 'The part a substance plays in a reaction', values: values(ROLE) }
    ],
    models: [
        { name: reaction, summary: 'A reaction run in a notebook: its scheme, conditions, chemist and yield',
            purposes: ['electronic lab notebook reactions', 'yield of a synthesis', 'reaction conditions',
                'reactions in progress'],
            fields: { title: F.str('Title', { required: true }), scheme: F.str('Scheme'),
                notebookPage: F.str('Notebook page'), investigation: F.ref(s('investigation', 'investigation'), 'Investigation'),
                chemist: F.ref(PARTY, 'Chemist'), chemistName: F.str('Chemist name'),
                protocol: F.ref(s('protocol', 'protocol'), 'Protocol'),
                status: F.code(n('reaction', 'reaction-status'), 'Status', { default: 'planned' }),
                startedOn: F.date('Started'), completedOn: F.date('Completed'),
                temperature: F.qty(u('quantity', 'temperature-unit'), 'Temperature'),
                durationHours: F.num('Duration (h)', { validators: { range: { min: 0 } } }),
                atmosphere: F.str('Atmosphere'), conditions: F.str('Conditions'),
                theoreticalYield: F.num('Theoretical yield (g)', { validators: { range: { min: 0 } } }),
                actualYield: F.num('Actual yield (g)', { validators: { range: { min: 0 } } }),
                yieldPercent: percent('Yield (%)') } },
        { name: n('reaction', 'component'), summary: 'A reactant, reagent, catalyst, solvent or product of a reaction',
            purposes: ['reactants of a reaction', 'stoichiometry table', 'amounts and equivalents'],
            fields: { reaction: F.ref(reaction, 'Reaction', { required: true }), compound: F.ref(compound, 'Compound'),
                name: F.str('Name', { required: true }),
                role: F.code(n('reaction', 'component-role'), 'Role', { required: true }),
                mass: F.qty(massUnit, 'Mass'), volume: F.qty(volumeUnit, 'Volume'),
                millimoles: F.num('Amount (mmol)', { validators: { range: { min: 0 } } }),
                equivalents: F.num('Equivalents', { validators: { range: { min: 0 } } }) } }
    ],
    data: [
        { binding: 'reactions', dataset: n('reaction', 'sample-reactions'), model: reaction, records: {
            rx101: { title: 'Reduction of benzaldehyde', scheme: 'PhCHO + NaBH4 → PhCH2OH', notebookPage: 'NB-14 p. 22',
                chemistName: 'Chen Li', status: 'completed', startedOn: '2026-11-24', completedOn: '2026-11-24',
                temperature: { value: 0, unit: 'celsius' }, durationHours: 1.5, atmosphere: 'Air',
                conditions: 'Ethanol, ice bath, then room temperature', theoreticalYield: 5.1, actualYield: 4.4,
                yieldPercent: 86.3 },
            rx102: { title: 'Aldol condensation', scheme: 'PhCHO + acetone → dibenzalacetone',
                notebookPage: 'NB-14 p. 24', chemistName: 'Chen Li', status: 'workup', startedOn: '2026-12-01',
                temperature: { value: 22, unit: 'celsius' }, durationHours: 0.5, atmosphere: 'Air',
                conditions: 'Aqueous NaOH in ethanol', theoreticalYield: 2.3 },
            rx103: { title: 'Grignard addition', notebookPage: 'NB-15 p. 3', chemistName: 'Ana Ruiz', status: 'planned',
                atmosphere: 'Nitrogen', conditions: 'Dry ether, 0 °C', theoreticalYield: 3.0 },
            rx104: { title: 'Esterification trial', notebookPage: 'NB-14 p. 19', chemistName: 'Ana Ruiz',
                status: 'failed', startedOn: '2026-11-18', completedOn: '2026-11-19',
                temperature: { value: 78, unit: 'celsius' }, durationHours: 6, conditions: 'Reflux, H2SO4 catalyst',
                theoreticalYield: 4.0, actualYield: 0.3, yieldPercent: 7.5 }
        } },
        { binding: 'reactionComponents', dataset: n('reaction', 'sample-components'), model: n('reaction', 'component'),
            records: {
            rc1: { reaction: 'rx101', compound: 'benzaldehyde', name: 'Benzaldehyde', role: 'reactant',
                volume: { value: 4.8, unit: 'millilitre' }, millimoles: 47.1, equivalents: 1 },
            rc2: { reaction: 'rx101', compound: 'sodiumBorohydride', name: 'Sodium borohydride', role: 'reagent',
                mass: { value: 0.9, unit: 'gram' }, millimoles: 23.8, equivalents: 0.5 },
            rc3: { reaction: 'rx101', compound: 'ethanol', name: 'Ethanol', role: 'solvent',
                volume: { value: 50, unit: 'millilitre' } },
            rc4: { reaction: 'rx101', compound: 'benzylAlcohol', name: 'Benzyl alcohol', role: 'product',
                mass: { value: 4.4, unit: 'gram' }, millimoles: 40.7 }
        } }
    ],
    logic: [{ name: n('reaction', 'logic'), needs: { reactions: { model: reaction } }, units: rules({
        reactionFlow: statusFlow('reactions', transitions(['planned', 'running', 'workup', 'completed'],
            { running: ['failed'], workup: ['failed'] })),
        completedOn: stampOn('reactions', 'completed', 'completedOn'),
        ...datesOrdered('reactions', 'startedOn', 'completedOn'),
        ...keep('reactions', 'yieldPercent',
            'round($.data.reactions.{id}.actualYield / $.data.reactions.{id}.theoreticalYield * 100, 1)',
            ['actualYield', 'theoreticalYield'], '$.data.reactions.{id}.theoreticalYield > 0'),
        actualNotAboveTheoretical: notAbove('reactions', 'actualYield', 'theoreticalYield',
            'reactions: the actual yield is above the theoretical yield')
    }) }],
    patterns: [
        { name: n('reaction', 'reaction-list'), summary: 'Every reaction with its chemist, status, dates and yield',
            purposes: ['reaction list', 'notebook entries', 'yields of reactions'],
            ...tableScreen({ phone: 2, id: 'reactionList', title: 'Reactions', records: '$.data.reactions',
                add: 'New reaction', cols: { title: 'Reaction', status: coded('Status', 'status', REACTION_STATUS),
                    chemistName: 'Chemist', notebookPage: 'Page', startedOn: 'Started',
                    yieldPercent: ['Yield %', 'yieldPercent', { align: 'end' }] } }) },
        { name: n('reaction', 'reaction-detail'), summary: 'A reaction: its conditions and yield beside its components',
            purposes: ['reaction detail with components', 'stoichiometry of a reaction', 'conditions and yield'],
            tree: { component: 'panel', '<-_title': '$.data.reactions.rx101.title', layout: grid(3), children: {
                about: section('Conditions', { terms: terms('$.data.reactions.rx101', { scheme: 'Scheme',
                    status: codedTerm('Status', REACTION_STATUS), chemistName: 'Chemist', notebookPage: 'Page',
                    conditions: 'Conditions', atmosphere: 'Atmosphere', durationHours: ['Duration (h)', { format: 'number' }],
                    yieldPercent: ['Yield', { format: 'percent' }] }) }),
                components: section('Components', { table: miniTable('$.data.reactionComponents', { name: 'Substance',
                    role: ['Role', { options: options(ROLE) }], millimoles: ['mmol', { align: 'end' }],
                    equivalents: ['Equiv.', { align: 'end', hideBelow: 'sm' }] }, { groupBy: 'role', where: { reaction: 'rx101' } }) },
                { placement: { span: 2 } })
            } },
            params: { reaction: path('$.data.reactions.rx101', ['children.about.children.terms.<-record'],
                'The reaction shown'),
                components: path('$.data.reactionComponents', ['children.components.children.table.<-items'],
                    'The components of the reaction') },
            slots: { components: { path: 'children.components.children', description: 'More views of the components' } } },
        { name: n('reaction', 'reaction-board'), summary: 'Reactions in a column per status, from planned to completed',
            purposes: ['reaction board', 'what is running in the lab', 'reactions by stage'],
            tree: { component: 'panel', _title: 'Bench', children: {
                board: board('$.data.reactions', 'status', REACTION_STATUS,
                    { '<-_title': '$row.title', '<-_subtitle': '$row.chemistName' }, { labelField: 'title' }) } },
            params: { title: str('Bench', ['_title'], 'The heading'),
                reactions: path('$.data.reactions', ['children.board.<-records'], 'The reactions') },
            slots: {} }
    ]
});

// ---- spectrum
const TECHNIQUE = { nmrProton: '1H NMR', nmrCarbon: '13C NMR', ir: 'IR', massSpec: 'Mass spectrometry', uvVis: 'UV-Vis',
    raman: 'Raman' };
const SPECTRUM_STATUS = { acquired: 'Acquired', processed: 'Processed', assigned: 'Assigned', archived: 'Archived' };
const spectrum_ = bundle('spectrum', {
    title: 'Spectra',
    sources: ['JCAMP-DX (IUPAC, ideas)', 'nmrML (ideas)'],
    references: [
        { name: n('spectrum', 'technique'), summary: 'Spectroscopic techniques', values: values(TECHNIQUE) },
        { name: n('spectrum', 'spectrum-status'), summary: 'Where a spectrum is in its processing',
            values: values(SPECTRUM_STATUS) }
    ],
    models: [
        { name: spectrum, summary: 'A spectrum of a sample by a technique on an instrument, with its raw data file',
            purposes: ['NMR and IR spectra of a sample', 'spectra by technique', 'spectroscopy data files'],
            fields: { title: F.str('Title', { required: true }),
                technique: F.code(n('spectrum', 'technique'), 'Technique', { required: true }),
                sample: F.ref(s('sample', 'sample'), 'Sample'), compound: F.ref(compound, 'Compound'),
                instrument: F.ref(s('instrument', 'instrument'), 'Instrument'), acquiredAt: F.dt('Acquired'),
                solvent: F.str('Solvent'), frequencyMHz: F.num('Frequency (MHz)'), xUnit: F.str('X unit'),
                operator: F.str('Operator'),
                status: F.code(n('spectrum', 'spectrum-status'), 'Status', { default: 'acquired' }),
                file: streamField('Data file (JCAMP-DX)') } },
        { name: n('spectrum', 'peak'), summary: 'A peak of a spectrum: its position, intensity and assignment',
            purposes: ['peak list of a spectrum', 'assign NMR peaks', 'chemical shifts and intensities'],
            fields: { spectrum: F.ref(spectrum, 'Spectrum', { required: true }),
                position: F.num('Position', { required: true }), intensity: F.num('Intensity'),
                multiplicity: F.str('Multiplicity'), integration: F.num('Integration'), assignment: F.str('Assignment') } }
    ],
    data: [
        { binding: 'spectra', dataset: n('spectrum', 'sample-spectra'), model: spectrum, records: {
            hnmr: { title: 'Benzyl alcohol, 1H NMR', technique: 'nmrProton', compound: 'benzylAlcohol',
                acquiredAt: '2026-11-25T10:20:00Z', solvent: 'CDCl3', frequencyMHz: 400, xUnit: 'ppm',
                operator: 'Chen Li', status: 'assigned' },
            ir: { title: 'Benzyl alcohol, IR', technique: 'ir', compound: 'benzylAlcohol', instrument: 'spectro',
                acquiredAt: '2026-11-25T11:05:00Z', xUnit: 'cm-1', operator: 'Chen Li', status: 'processed' },
            ms: { title: 'Crude aldol product, MS', technique: 'massSpec', acquiredAt: '2026-12-02T15:40:00Z',
                xUnit: 'm/z', operator: 'Ana Ruiz', status: 'acquired' }
        } },
        { binding: 'peaks', dataset: n('spectrum', 'sample-peaks'), model: n('spectrum', 'peak'), records: {
            pk1: { spectrum: 'hnmr', position: 7.36, intensity: 100, multiplicity: 'm', integration: 4, assignment: 'Ar-H' },
            pk2: { spectrum: 'hnmr', position: 7.30, intensity: 38, multiplicity: 'm', integration: 1, assignment: 'Ar-H para' },
            pk3: { spectrum: 'hnmr', position: 4.68, intensity: 52, multiplicity: 's', integration: 2, assignment: 'CH2' },
            pk4: { spectrum: 'hnmr', position: 2.10, intensity: 21, multiplicity: 'br s', integration: 1, assignment: 'OH' }
        } }
    ],
    logic: [{ name: n('spectrum', 'logic'), needs: { spectra: { model: spectrum } }, units: rules({
        spectrumFlow: statusFlow('spectra', transitions(['acquired', 'processed', 'assigned', 'archived'],
            { acquired: ['archived'], processed: ['archived'] })),
        nmrNeedsSolvent: { when: { path: '$.data.spectra.{id}.status', is: 'assigned',
            if: "($.data.spectra.{id}.technique === 'nmrProton' || $.data.spectra.{id}.technique === 'nmrCarbon') "
                + '&& !$.data.spectra.{id}.solvent' },
            do: [{ command: 'reject', reason: 'spectra: an NMR spectrum names its solvent before it is assigned' }] }
    }) }],
    patterns: [
        { name: n('spectrum', 'spectrum-list'), summary: 'Every spectrum with its technique, compound, status and date',
            purposes: ['list of spectra', 'spectra by technique', 'spectra waiting for assignment'],
            ...tableScreen({ phone: 2, id: 'spectrumList', title: 'Spectra', records: '$.data.spectra', add: 'Upload spectrum',
                cols: { title: 'Spectrum', technique: coded('Technique', 'technique', TECHNIQUE),
                    status: coded('Status', 'status', SPECTRUM_STATUS), operator: 'Operator', acquiredAt: 'Acquired' } }) },
        { name: n('spectrum', 'peak-chart'), summary: 'A spectrum’s peaks as a chart of intensity by position, with totals',
            purposes: ['spectrum chart of peaks', 'plot a peak list', 'intensities by chemical shift'],
            tree: { component: 'panel', _title: 'Benzyl alcohol, 1H NMR', children: {
                totals: stats({ peaks: stat('Peaks', 4), protons: stat('Protons', 8), field: stat('Field (MHz)', 400) }),
                chart: chart('bar', '$.data.peaks', 'position', { intensity: 'Intensity' },
                    { _title: 'Peaks (ppm)', xFormat: 'number', sortBy: 'position', sortDir: 'desc', legend: 'none' }),
                table: miniTable('$.data.peaks', { position: ['δ (ppm)', { align: 'end' }], multiplicity: 'Mult.',
                    integration: ['Integration', { align: 'end' }], assignment: ['Assignment', { hideBelow: 'sm' }] },
                    { where: { spectrum: 'hnmr' } })
            } },
            params: { title: str('Benzyl alcohol, 1H NMR', ['_title'], 'The heading'),
                peaks: path('$.data.peaks', ['children.chart.<-records', 'children.table.<-items'], 'The peaks') },
            slots: {} },
        { name: n('spectrum', 'spectrum-detail'), summary: 'A spectrum: how it was acquired beside its peak list',
            purposes: ['spectrum detail', 'acquisition parameters', 'peak assignments of a spectrum'],
            tree: { component: 'panel', '<-_title': '$.data.spectra.hnmr.title', layout: grid(3), children: {
                about: section('Acquisition', { terms: terms('$.data.spectra.hnmr', {
                    technique: codedTerm('Technique', TECHNIQUE), solvent: 'Solvent',
                    frequencyMHz: ['Frequency (MHz)', { format: 'number' }], operator: 'Operator',
                    acquiredAt: 'Acquired', status: codedTerm('Status', SPECTRUM_STATUS) }) }),
                peaks: section('Peaks', { table: miniTable('$.data.peaks', { position: ['Position', { align: 'end' }],
                    intensity: ['Intensity', { align: 'end' }], assignment: 'Assignment' }, { where: { spectrum: 'hnmr' } }) },
                { placement: { span: 2 } })
            } },
            params: { spectrum: path('$.data.spectra.hnmr', ['children.about.children.terms.<-record'], 'The spectrum') },
            slots: {} }
    ]
});

// ---- chemicalInventory
const CONTAINER_STATUS = { sealed: 'Sealed', open: 'Open', empty: 'Empty', disposed: 'Disposed' };
const CONTAINER_KIND = { bottle: 'Bottle', vial: 'Vial', ampoule: 'Ampoule', cylinder: 'Gas cylinder', drum: 'Drum' };
const chemicalInventory_ = bundle('chemicalInventory', {
    title: 'Chemical inventory',
    sources: ['GHS hazard classes (names as facts)', 'NFPA 45 storage practice (ideas)'],
    references: [
        { name: n('chemical-inventory', 'container-status'), summary: 'Whether a container is sealed, open or gone',
            values: values(CONTAINER_STATUS) },
        { name: n('chemical-inventory', 'container-kind'), summary: 'Kinds of chemical container',
            values: values(CONTAINER_KIND) }
    ],
    models: [
        { name: container, summary: 'A container of a chemical: its amount, place, cabinet, and opened and expiry dates',
            purposes: ['chemical inventory by container', 'where is a chemical kept', 'expired chemicals',
                'containers by hazard'],
            fields: { barcode: F.str('Barcode', { required: true }), name: F.str('Name', { required: true }),
                compound: F.ref(compound, 'Compound', { required: true }), lot: F.ref(s('material', 'lot'), 'Lot'),
                lotNumber: F.str('Lot number'), supplier: F.str('Supplier'),
                kind: F.code(n('chemical-inventory', 'container-kind'), 'Kind', { default: 'bottle' }),
                mass: F.qty(massUnit, 'Mass'), volume: F.qty(volumeUnit, 'Volume'),
                hazard: F.code(hazardClass, 'Hazard class'), cabinet: F.ref(cabinet, 'Cabinet'),
                place: F.ref(PLACE, 'Place'), location: F.str('Location'), receivedOn: F.date('Received'),
                openedOn: F.date('Opened'), expiresOn: F.date('Expires'),
                status: F.code(n('chemical-inventory', 'container-status'), 'Status', { default: 'sealed' }),
                keeper: F.str('Keeper') } },
        { name: cabinet, summary: 'A storage cabinet for one hazard class, with its room and how many containers it holds',
            purposes: ['storage cabinets by hazard class', 'flammables cabinet capacity', 'where to store an acid'],
            fields: { name: F.str('Name', { required: true }), hazard: F.code(hazardClass, 'Hazard class', { required: true }),
                room: F.str('Room'), place: F.ref(PLACE, 'Place'),
                capacity: F.int('Capacity', { validators: { range: { min: 0 } } }),
                containers: F.int('Containers', { default: 0, validators: { range: { min: 0 } } }),
                ventilated: F.bool('Ventilated', { default: false }) } },
        { name: n('chemical-inventory', 'container-summary'),
            summary: 'A container joined with its compound and cabinet: formula, CAS number, hazard and where it is kept',
            purposes: ['containers with their compound', 'hazard and cabinet of each container',
                'chemical inventory with formulas'],
            composes: { container: { model: container, dataset: n('chemical-inventory', 'sample-containers') },
                compound: { model: compound, dataset: n('compound', 'sample-compounds'), join: 'container.compound' },
                cabinet: { model: cabinet, dataset: n('chemical-inventory', 'sample-cabinets'), join: 'container.cabinet' } },
            fields: { barcode: { ...F.str('Barcode'), from: 'container.barcode' }, name: { ...F.str('Name'), from: 'container.name' },
                compoundName: { ...F.str('Compound'), from: 'compound.name' },
                formula: { ...F.str('Formula'), from: 'compound.formula' },
                casNumber: { ...F.str('CAS number'), from: 'compound.casNumber' },
                hazard: { ...F.code(hazardClass, 'Hazard class'), from: 'container.hazard' },
                mainHazard: { ...F.code(hazardClass, 'Compound’s main hazard'), from: 'compound.mainHazard' },
                cabinetName: { ...F.str('Cabinet'), from: 'cabinet.name' },
                cabinetHazard: { ...F.code(hazardClass, 'Cabinet hazard class'), from: 'cabinet.hazard' },
                expiresOn: { ...F.date('Expires'), from: 'container.expiresOn' },
                status: { ...F.code(n('chemical-inventory', 'container-status'), 'Status'), from: 'container.status' } } }
    ],
    lenses: [{ name: n('chemical-inventory', 'container-to-lot'),
        summary: 'A chemical container as a material lot: its compound as the material, its amount, place and dates',
        from: container, to: s('material', 'lot'),
        operations: { asMaterial: { op: 'rename', field: 'compound', to: 'material' },
            asAmount: { op: 'rename', field: 'volume', to: 'amount' },
            asReceived: { op: 'rename', field: 'receivedOn', to: 'received' },
            expired: { op: 'compute', field: 'expired', expression: "$.status === 'disposed'" },
            asExpires: { op: 'rename', field: 'expiresOn', to: 'expires' },
            dropBarcode: { op: 'remove', field: 'barcode' }, dropLot: { op: 'remove', field: 'lot' },
            dropKind: { op: 'remove', field: 'kind' }, dropHazard: { op: 'remove', field: 'hazard' },
            dropCabinet: { op: 'remove', field: 'cabinet' }, dropOpened: { op: 'remove', field: 'openedOn' },
            dropStatus: { op: 'remove', field: 'status' }, dropKeeper: { op: 'remove', field: 'keeper' } } }],
    data: [
        { binding: 'chemicalContainers', dataset: n('chemical-inventory', 'sample-containers'), model: container, records: {
            c0412: { barcode: 'CH-000412', name: 'Ethanol, absolute', compound: 'ethanol', lot: 'l1', lotNumber: 'E2611-04',
                supplier: 'ChemSupply', kind: 'bottle', volume: { value: 2.5, unit: 'litre' }, hazard: 'flammable',
                cabinet: 'flam1', location: 'Lab 2, flammables cabinet', receivedOn: '2026-10-01', openedOn: '2026-10-08',
                expiresOn: '2028-10-01', status: 'open', keeper: 'Chen Li' },
            c0413: { barcode: 'CH-000413', name: 'Acetone', compound: 'acetone', lotNumber: 'A2608-17',
                supplier: 'LabChem', kind: 'bottle', volume: { value: 1, unit: 'litre' }, hazard: 'flammable',
                cabinet: 'flam1', location: 'Lab 2, flammables cabinet', receivedOn: '2026-08-12',
                expiresOn: '2026-12-20', status: 'sealed', keeper: 'Chen Li' },
            c0388: { barcode: 'CH-000388', name: 'Sodium borohydride', compound: 'sodiumBorohydride', lotNumber: 'S2503-02',
                supplier: 'ChemSupply', kind: 'bottle', mass: { value: 100, unit: 'gram' }, hazard: 'corrosive',
                cabinet: 'corr1', location: 'Lab 2, corrosives cabinet', receivedOn: '2025-03-04', openedOn: '2025-04-10',
                expiresOn: '2026-11-30', status: 'open', keeper: 'Ana Ruiz' },
            c0402: { barcode: 'CH-000402', name: 'Benzaldehyde', compound: 'benzaldehyde', lotNumber: 'B2607-09',
                supplier: 'LabChem', kind: 'bottle', volume: { value: 0.5, unit: 'litre' }, hazard: 'toxic',
                cabinet: 'tox1', location: 'Lab 1, toxics cabinet', receivedOn: '2026-07-22', openedOn: '2026-11-24',
                expiresOn: '2027-07-22', status: 'open', keeper: 'Chen Li' },
            c0301: { barcode: 'CH-000301', name: 'Acetone', compound: 'acetone', lotNumber: 'A2410-01', supplier: 'LabChem',
                kind: 'bottle', volume: { value: 0, unit: 'litre' }, hazard: 'flammable', location: 'Waste store',
                receivedOn: '2024-10-15', openedOn: '2024-11-01', expiresOn: '2026-10-15', status: 'disposed' }
        } },
        { binding: 'storageCabinets', dataset: n('chemical-inventory', 'sample-cabinets'), model: cabinet, records: {
            flam1: { name: 'Flammables cabinet, Lab 2', hazard: 'flammable', room: 'Lab 2', capacity: 40, containers: 31,
                ventilated: true },
            corr1: { name: 'Corrosives cabinet, Lab 2', hazard: 'corrosive', room: 'Lab 2', capacity: 24, containers: 9,
                ventilated: true },
            tox1: { name: 'Toxics cabinet, Lab 1', hazard: 'toxic', room: 'Lab 1', capacity: 20, containers: 14 },
            oxi1: { name: 'Oxidizers shelf, Lab 2', hazard: 'oxidizer', room: 'Lab 2', capacity: 16, containers: 4 }
        } }
    ],
    logic: [{ name: n('chemical-inventory', 'logic'), needs: { chemicalContainers: { model: container },
        storageCabinets: { model: cabinet } }, units: rules({
        containerFlow: statusFlow('chemicalContainers', transitions(['sealed', 'open', 'empty', 'disposed'],
            { sealed: ['disposed'], open: ['disposed'] })),
        barcodeUnique: unique('chemicalContainers', 'barcode', 'chemicalContainers: the barcode is in use'),
        openedOn: stampOn('chemicalContainers', 'open', 'openedOn'),
        ...datesOrdered('chemicalContainers', 'receivedOn', 'expiresOn'),
        cabinetNotOverfull: notAbove('storageCabinets', 'containers', 'capacity',
            'storageCabinets: more containers than the cabinet holds')
    }) }],
    components: [{ name: n('chemical-inventory', 'container-label'),
        summary: 'A chemical container’s label: name, formula, barcode and its hazard class as a warning badge',
        category: 'content', purposes: ['chemical container label', 'hazard of a bottle at a glance',
            'print a label for a container'],
        tree: { component: 'card', _title: 'Ethanol, absolute', _subtitle: 'C2H6O', children: {
            hazard: { component: 'badge', variant: 'soft', tone: 'warning', _text: 'Flammable' },
            terms: { component: 'descriptionList', items: { barcode: { _term: 'Barcode', field: 'barcode' },
                lotNumber: { _term: 'Lot', field: 'lotNumber' }, location: { _term: 'Location', field: 'location' },
                expiresOn: { _term: 'Expires', field: 'expiresOn', format: 'date' } } } } },
        exposes: [{ path: '_title', description: 'The chemical name' }, { path: '_subtitle', description: 'The formula' },
            { path: 'children.hazard._text', description: 'The hazard class, as text' },
            { path: 'children.terms.record', description: 'The container the terms read' }] }],
    patterns: [
        { name: n('chemical-inventory', 'inventory-by-hazard'), summary: 'Every container grouped by its hazard class',
            purposes: ['chemical inventory by hazard', 'flammables we hold', 'containers per hazard class'],
            ...tableScreen({ phone: 2, id: 'inventoryByHazard', title: 'Inventory', records: '$.data.chemicalContainers',
                add: 'Receive container', cols: { name: 'Chemical', hazard: coded('Hazard', 'hazard', HAZARD),
                    barcode: 'Barcode', status: coded('Status', 'status', CONTAINER_STATUS), location: 'Location',
                    expiresOn: 'Expires' }, extra: { groupBy: 'hazard' } }) },
        { name: n('chemical-inventory', 'expiry-list'), summary: 'Containers by expiry date with when they were opened',
            purposes: ['chemicals expiring soon', 'expired containers to dispose of', 'opened and expiry dates'],
            ...tableScreen({ phone: 2, id: 'containerExpiry', title: 'Expiry', records: '$.data.chemicalContainers',
                add: false, cols: { name: 'Chemical', expiresOn: 'Expires', openedOn: 'Opened', barcode: 'Barcode',
                    location: 'Location', keeper: 'Keeper' }, extra: { sortBy: 'expiresOn' } }) },
        { name: n('chemical-inventory', 'cabinets'), summary: 'Storage cabinets as cards with their hazard and how full they are',
            purposes: ['storage cabinets', 'how full is the flammables cabinet', 'cabinets by hazard class'],
            tree: { component: 'panel', _title: 'Storage cabinets', children: {
                totals: stats({ containers: stat('Containers held', 58), cabinets: stat('Cabinets', 4),
                    expiring: stat('Expiring in 30 days', 2) }),
                cards: cardGrid('$.data.storageCabinets', { component: 'card', '<-_title': '$row.name',
                    '<-_subtitle': '$row.room', children: {
                        full: { component: 'meter', _label: 'Containers', '<-value': '$row.containers',
                            '<-max': '$row.capacity', format: 'number' },
                        terms: terms('$row', { hazard: codedTerm('Hazard class', HAZARD) }) } })
            } },
            params: { title: str('Storage cabinets', ['_title'], 'The heading'),
                cabinets: path('$.data.storageCabinets', ['children.cards.<-records'], 'The cabinets') },
            slots: {} },
        { name: n('chemical-inventory', 'container-detail'), summary: 'One container: its chemical, amount, place and dates',
            purposes: ['container detail', 'scan a chemical barcode', 'where a bottle is and when it expires'],
            tree: { component: 'panel', '<-_title': '$.data.chemicalContainers.c0412.name', layout: grid(2), children: {
                label: { component: n('chemical-inventory', 'container-label'), placement: { span: 2 },
                    '<-_title': '$.data.chemicalContainers.c0412.name', '<-_subtitle': '$.data.compounds.ethanol.formula',
                    children: { hazard: { _text: 'Flammable' },
                        terms: { '<-record': '$.data.chemicalContainers.c0412' } } },
                about: section('Container', { terms: terms('$.data.chemicalContainers.c0412', { barcode: 'Barcode',
                    kind: codedTerm('Kind', CONTAINER_KIND), lotNumber: 'Lot', supplier: 'Supplier',
                    hazard: codedTerm('Hazard class', HAZARD), status: codedTerm('Status', CONTAINER_STATUS) }) }),
                place: section('Place and dates', { terms: terms('$.data.chemicalContainers.c0412', {
                    location: 'Location', keeper: 'Keeper', receivedOn: 'Received', openedOn: 'Opened',
                    expiresOn: 'Expires' }) })
            } },
            params: { container: path('$.data.chemicalContainers.c0412', ['children.about.children.terms.<-record',
                'children.place.children.terms.<-record'], 'The container shown') },
            slots: {} }
    ]
});

export const bundles = [compound_, reaction_, spectrum_, chemicalInventory_];
