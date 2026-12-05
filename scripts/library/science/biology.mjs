// The `science.biology` vertical (statenet-library.md, "Science verticals"): microbial strains and their frozen stock
// vials, plasmids with their annotated features, cell lines and their passages, and sequence records with their
// annotations. A stock vial reads as a science sample; the terms follow GenBank/INSDC, SBOL and Cellosaurus.
import { vertical, s, u, F, values, rules, grid, section, terms, tableScreen, statusFlow, transitions, str, path, keep,
    unique, stampOn, notAbove, percent, stat, stats, cardGrid, coded, codedTerm, chart, board, miniTable,
    timeline } from './shared.mjs';

const { n, bundle } = vertical('biology');
const strain = n('strain', 'strain');
const stockVial = n('strain', 'stock-vial');
const plasmid = n('plasmid', 'plasmid');
const feature = n('plasmid', 'plasmid-feature');
const cellLine = n('cell-line', 'cell-line');
const passage = n('cell-line', 'passage');
const sequence = n('sequence', 'sequence-record');
const annotation = n('sequence', 'annotation');
const taxonName = s('taxon', 'taxon-name');

// ---- strain
const BSL = { bsl1: 'BSL-1', bsl2: 'BSL-2', bsl3: 'BSL-3', bsl4: 'BSL-4' };
const STRAIN_SOURCE = { repository: 'Culture collection', collaborator: 'Collaborator', inHouse: 'Made in house',
    isolate: 'Environmental isolate' };
const STRAIN_STATUS = { active: 'Active', archived: 'Archived', retired: 'Retired' };
const VIAL_STATUS = { stocked: 'Stocked', thawed: 'Thawed', discarded: 'Discarded' };
const strain_ = bundle('strain', {
    title: 'Strains',
    sources: ['Darwin Core MaterialSample (ideas)', 'WHO Laboratory biosafety manual (risk groups)',
        'Microbial Information Network Europe strain data (ideas)'],
    references: [
        { name: n('strain', 'biosafety-level'), summary: 'Biosafety levels a strain is handled at', values: values(BSL) },
        { name: n('strain', 'strain-source'), summary: 'Where a strain came from', values: values(STRAIN_SOURCE) },
        { name: n('strain', 'strain-status'), summary: 'Whether a strain is still kept', values: values(STRAIN_STATUS) },
        { name: n('strain', 'vial-status'), summary: 'Whether a stock vial is still in the freezer',
            values: values(VIAL_STATUS) }
    ],
    models: [
        { name: strain, summary: 'A strain of an organism: its genotype, parent, source and biosafety level',
            purposes: ['strain collection of a lab', 'genotypes of our strains', 'which strains need BSL-2',
                'where a strain came from'],
            fields: { designation: F.str('Designation', { required: true }), name: F.str('Name'),
                organism: F.ref(taxonName, 'Organism'), organismName: F.str('Organism'),
                genotype: F.str('Genotype'), parent: F.ref(strain, 'Derived from'),
                source: F.code(n('strain', 'strain-source'), 'Source'), sourceDetail: F.str('Source detail'),
                biosafetyLevel: F.code(n('strain', 'biosafety-level'), 'Biosafety level', { default: 'bsl1' }),
                investigation: F.ref(s('investigation', 'investigation'), 'Investigation'),
                receivedOn: F.date('Received'),
                status: F.code(n('strain', 'strain-status'), 'Status', { default: 'active' }) } },
        { name: stockVial, summary: 'A frozen stock vial of a strain at a box position, with its volume and status',
            purposes: ['glycerol stocks in the freezer', 'freezer box of strain stocks', 'find a vial of a strain'],
            fields: { strain: F.ref(strain, 'Strain', { required: true }), strainName: F.str('Strain'),
                code: F.str('Vial code', { required: true }), box: F.str('Box', { required: true }),
                position: F.str('Position', { required: true, validators: { pattern: '^[a-h][0-9]{2}$' } }),
                storage: F.code(s('sample', 'storage-condition'), 'Storage', { default: 'minus80' }),
                volume: F.qty(u('quantity', 'volume-unit'), 'Volume'),
                medium: F.str('Medium'), frozenOn: F.date('Frozen on'), frozenBy: F.str('Frozen by'),
                thawedOn: F.date('Thawed on'),
                status: F.code(n('strain', 'vial-status'), 'Status', { default: 'stocked' }) } },
        { name: n('strain', 'stock-vial-summary'),
            summary: 'A stock vial joined with its strain: designation, organism, genotype, biosafety level and box position',
            purposes: ['stock vials with their strain', 'genotype of each frozen stock', 'BSL of the vials in a box'],
            composes: { vial: { model: stockVial, dataset: n('strain', 'sample-stock-vials') },
                strain: { model: strain, dataset: n('strain', 'sample-strains'), join: 'vial.strain' } },
            fields: { code: { ...F.str('Vial code'), from: 'vial.code' }, box: { ...F.str('Box'), from: 'vial.box' },
                position: { ...F.str('Position'), from: 'vial.position' },
                designation: { ...F.str('Designation'), from: 'strain.designation' },
                strainName: { ...F.str('Strain'), from: 'strain.name' },
                organismName: { ...F.str('Organism'), from: 'strain.organismName' },
                genotype: { ...F.str('Genotype'), from: 'strain.genotype' },
                biosafetyLevel: { ...F.code(n('strain', 'biosafety-level'), 'Biosafety level'), from: 'strain.biosafetyLevel' },
                frozenOn: { ...F.date('Frozen on'), from: 'vial.frozenOn' },
                status: { ...F.code(n('strain', 'vial-status'), 'Status'), from: 'vial.status' } } }
    ],
    lenses: [{ name: n('strain', 'stock-vial-to-sample'),
        summary: 'A strain stock vial as a stored sample: its code, box position, volume and keeper kept',
        from: stockVial, to: s('sample', 'sample'),
        operations: { identifier: { op: 'rename', field: 'code', to: 'identifier' },
            feature: { op: 'compute', field: 'sampledFeature', expression: "'Strain ' + $.strainName" },
            amount: { op: 'rename', field: 'volume', to: 'amount' },
            collectedOn: { op: 'rename', field: 'frozenOn', to: 'collectedOn' },
            collector: { op: 'rename', field: 'frozenBy', to: 'collector' },
            status: { op: 'compute', field: 'status',
                expression: "$.status === 'discarded' ? 'disposed' : $.status === 'thawed' ? 'consumed' : 'stored'" },
            dropStrain: { op: 'remove', field: 'strain' }, dropStrainName: { op: 'remove', field: 'strainName' },
            dropMedium: { op: 'remove', field: 'medium' }, dropThawed: { op: 'remove', field: 'thawedOn' },
            asMaterialSample: { op: 'add', field: 'subtype', default: 'materialSample' } } }],
    data: [
        { binding: 'strains', dataset: n('strain', 'sample-strains'), model: strain, records: {
            mg1655: { designation: 'RL-001', name: 'E. coli K-12 MG1655', organismName: 'Escherichia coli',
                genotype: "F- lambda- ilvG- rfb-50 rph-1", source: 'repository', sourceDetail: 'CGSC 6300',
                biosafetyLevel: 'bsl1', receivedOn: '2025-02-10', status: 'active' },
            dh5a: { designation: 'RL-002', name: 'E. coli DH5alpha', organismName: 'Escherichia coli',
                genotype: 'fhuA2 lac(del)U169 phoA glnV44 recA1 endA1 hsdR17', source: 'repository',
                biosafetyLevel: 'bsl1', receivedOn: '2025-02-10', status: 'active' },
            mgGfp: { designation: 'RL-014', name: 'MG1655 attB::gfp', organismName: 'Escherichia coli',
                genotype: 'MG1655 attB::PlacUV5-gfp KanR', parent: 'mg1655', source: 'inHouse', biosafetyLevel: 'bsl1',
                receivedOn: '2026-11-04', status: 'active' },
            pao1: { designation: 'RL-020', name: 'P. aeruginosa PAO1', organismName: 'Pseudomonas aeruginosa',
                source: 'collaborator', sourceDetail: 'Okafor lab', biosafetyLevel: 'bsl2', receivedOn: '2026-06-18',
                status: 'active' },
            by4741: { designation: 'RL-031', name: 'S. cerevisiae BY4741', organismName: 'Saccharomyces cerevisiae',
                genotype: 'MATa his3D1 leu2D0 met15D0 ura3D0', source: 'repository', biosafetyLevel: 'bsl1',
                receivedOn: '2024-09-03', status: 'archived' }
        } },
        { binding: 'stockVials', dataset: n('strain', 'sample-stock-vials'), model: stockVial, records: {
            v1: { strain: 'mg1655', strainName: 'MG1655', code: 'RL-001-A', box: 'Strain box 1', position: 'a01',
                storage: 'minus80', volume: { value: 1, unit: 'millilitre' }, medium: 'LB, 15 % glycerol',
                frozenOn: '2026-02-11', frozenBy: 'Chen Li', status: 'stocked' },
            v2: { strain: 'mg1655', strainName: 'MG1655', code: 'RL-001-B', box: 'Strain box 1', position: 'a02',
                storage: 'minus80', volume: { value: 1, unit: 'millilitre' }, medium: 'LB, 15 % glycerol',
                frozenOn: '2026-02-11', frozenBy: 'Chen Li', thawedOn: '2026-11-20', status: 'thawed' },
            v3: { strain: 'dh5a', strainName: 'DH5alpha', code: 'RL-002-A', box: 'Strain box 1', position: 'a03',
                storage: 'minus80', volume: { value: 1, unit: 'millilitre' }, medium: 'LB, 15 % glycerol',
                frozenOn: '2026-02-12', frozenBy: 'Chen Li', status: 'stocked' },
            v4: { strain: 'mgGfp', strainName: 'MG1655 attB::gfp', code: 'RL-014-A', box: 'Strain box 1',
                position: 'b01', storage: 'minus80', volume: { value: 1, unit: 'millilitre' },
                medium: 'LB Kan, 15 % glycerol', frozenOn: '2026-11-05', frozenBy: 'Ana Ruiz', status: 'stocked' },
            v5: { strain: 'mgGfp', strainName: 'MG1655 attB::gfp', code: 'RL-014-B', box: 'Strain box 1',
                position: 'b02', storage: 'minus80', volume: { value: 1, unit: 'millilitre' },
                medium: 'LB Kan, 15 % glycerol', frozenOn: '2026-11-05', frozenBy: 'Ana Ruiz', status: 'stocked' },
            v6: { strain: 'pao1', strainName: 'PAO1', code: 'RL-020-A', box: 'Strain box 1', position: 'c01',
                storage: 'minus80', volume: { value: 1.5, unit: 'millilitre' }, medium: 'LB, 20 % glycerol',
                frozenOn: '2026-06-20', frozenBy: 'Ben Okafor', status: 'stocked' }
        } }
    ],
    logic: [{ name: n('strain', 'logic'), needs: { strains: { model: strain }, stockVials: { model: stockVial } },
        units: rules({
            strainFlow: statusFlow('strains', transitions(['active', 'archived', 'retired'], { archived: ['active'] })),
            vialFlow: statusFlow('stockVials', transitions(['stocked', 'thawed', 'discarded'], { stocked: ['discarded'] })),
            designationUnique: unique('strains', 'designation', 'strains: the designation is taken'),
            vialCodeUnique: unique('stockVials', 'code', 'stockVials: the vial code is taken'),
            thawedOn: stampOn('stockVials', 'thawed', 'thawedOn')
        }) }],
    patterns: [
        { name: n('strain', 'strain-list'), summary: 'Every strain with its organism, genotype, biosafety level and status',
            purposes: ['strain collection list', 'strains by organism', 'BSL-2 strains we keep'],
            ...tableScreen({ phone: 2, id: 'strains', title: 'Strains', records: '$.data.strains', add: 'New strain',
                cols: { designation: 'Designation', name: 'Name', organismName: 'Organism',
                    biosafetyLevel: coded('BSL', 'biosafetyLevel', BSL), genotype: 'Genotype',
                    status: coded('Status', 'status', STRAIN_STATUS) } }) },
        { name: n('strain', 'stock-box'), summary: 'A freezer box of strain stocks as a grid of positions with each vial',
            purposes: ['freezer box of glycerol stocks', 'where a strain vial is', 'free places in a strain box'],
            tree: { component: 'panel', _title: 'Strain box 1', _description: 'Freezer 1, rack B, −80 °C', children: {
                totals: stats({ stocked: stat('Stocked', 5), thawed: stat('Thawed', 1), free: stat('Free places', 75) }),
                grid: { component: 'recordGrid', '<-records': '$.data.stockVials',
                    theme: { recordgrid: { itemmin: 'calc({size.control.md} * 3.5)',
                        itemheight: 'calc({size.control.md} * 2.5)' } },
                    row: { component: 'card', padding: 'sm', '<-_title': '$row.position', '<-_subtitle': '$row.code' } }
            } },
            params: { title: str('Strain box 1', ['_title'], 'The heading'),
                vials: path('$.data.stockVials', ['children.grid.<-records'], 'The vials of the box') },
            slots: {} },
        { name: n('strain', 'strain-detail'), summary: 'One strain: its organism and genotype beside its stock vials',
            purposes: ['strain record', 'stocks of a strain', 'genotype and lineage of a strain'],
            tree: { component: 'panel', '<-_title': '$.data.strains.mgGfp.name', layout: grid(3), children: {
                about: section('Strain', { terms: terms('$.data.strains.mgGfp', { designation: 'Designation',
                    organismName: 'Organism', genotype: 'Genotype', source: codedTerm('Source', STRAIN_SOURCE),
                    biosafetyLevel: codedTerm('Biosafety level', BSL), receivedOn: 'Received',
                    status: codedTerm('Status', STRAIN_STATUS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'vials', children: {
                    vials: miniTable('$.data.stockVials', { code: 'Vial', position: 'Position', frozenOn: 'Frozen',
                        status: ['Status', { options: { stocked: { _label: 'Stocked' }, thawed: { _label: 'Thawed' },
                            discarded: { _label: 'Discarded' } } }] },
                        { where: { strain: 'mgGfp' }, placement: { _tab: 'Stock vials' } })
                } }
            } },
            params: { strain: path('$.data.strains.mgGfp', ['children.about.children.terms.<-record'],
                'The strain shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: plasmids, experiments' } } }
    ]
});

// ---- plasmid
const RESISTANCE = { ampicillin: 'Ampicillin', kanamycin: 'Kanamycin', chloramphenicol: 'Chloramphenicol',
    spectinomycin: 'Spectinomycin', tetracycline: 'Tetracycline' };
const FEATURE_TYPE = { promoter: 'Promoter', rbs: 'Ribosome binding site', cds: 'Coding sequence',
    terminator: 'Terminator', origin: 'Origin of replication', marker: 'Selection marker', tag: 'Tag' };
const STRAND = { forward: 'Forward', reverse: 'Reverse' };
const PLASMID_STATUS = { designed: 'Designed', cloned: 'Cloned', verified: 'Sequence verified', archived: 'Archived' };
const plasmid_ = bundle('plasmid', {
    title: 'Plasmids',
    sources: ['SBOL 3 (ideas, Sequence Ontology roles)', 'GenBank/INSDC feature table (ideas)', 'Addgene plasmid data (ideas)'],
    references: [
        { name: n('plasmid', 'resistance-marker'), summary: 'Antibiotics a plasmid selects for', values: values(RESISTANCE) },
        { name: n('plasmid', 'feature-type'), summary: 'Kinds of feature on a plasmid, after Sequence Ontology roles',
            values: values(FEATURE_TYPE) },
        { name: n('plasmid', 'strand'), summary: 'The strand a feature lies on', values: values(STRAND) },
        { name: n('plasmid', 'plasmid-status'), summary: 'Where a plasmid is from design to verified',
            values: values(PLASMID_STATUS) }
    ],
    models: [
        { name: plasmid, summary: 'A plasmid: its backbone, insert, resistance marker, size and host strain',
            purposes: ['plasmid collection', 'plasmids with kanamycin resistance', 'which backbone a plasmid uses',
                'verified constructs'],
            fields: { name: F.str('Name', { required: true }), backbone: F.str('Backbone'), insert: F.str('Insert'),
                resistance: F.code(n('plasmid', 'resistance-marker'), 'Resistance', { required: true }),
                sizeBp: F.int('Size (bp)', { required: true, validators: { range: { min: 1 } } }),
                origin: F.str('Origin'), host: F.ref(strain, 'Host strain'), hostName: F.str('Host'),
                sequence: F.ref(sequence, 'Sequence'), madeBy: F.str('Made by'), verifiedOn: F.date('Verified on'),
                status: F.code(n('plasmid', 'plasmid-status'), 'Status', { default: 'designed' }) } },
        { name: feature, summary: 'A feature of a plasmid: its kind, start, end and strand',
            purposes: ['plasmid map features', 'where the promoter is', 'feature table of a construct'],
            fields: { plasmid: F.ref(plasmid, 'Plasmid', { required: true }), name: F.str('Name', { required: true }),
                type: F.code(n('plasmid', 'feature-type'), 'Type', { required: true }),
                start: F.int('Start', { required: true, validators: { range: { min: 1 } } }),
                end: F.int('End', { required: true, validators: { range: { min: 1 } } }),
                strand: F.code(n('plasmid', 'strand'), 'Strand', { default: 'forward' }),
                length: F.int('Length (bp)'), note: F.str('Note') } },
        { name: n('plasmid', 'plasmid-summary'),
            summary: 'A plasmid joined with its host strain: backbone, resistance, size and the host’s designation and genotype',
            purposes: ['plasmids with their host strain', 'which strain carries a plasmid', 'host genotype of a construct'],
            composes: { plasmid: { model: plasmid, dataset: n('plasmid', 'sample-plasmids') },
                host: { model: strain, dataset: n('strain', 'sample-strains'), join: 'plasmid.host' } },
            fields: { name: { ...F.str('Plasmid'), from: 'plasmid.name' }, backbone: { ...F.str('Backbone'), from: 'plasmid.backbone' },
                resistance: { ...F.code(n('plasmid', 'resistance-marker'), 'Resistance'), from: 'plasmid.resistance' },
                sizeBp: { ...F.int('Size (bp)'), from: 'plasmid.sizeBp' },
                hostDesignation: { ...F.str('Host designation'), from: 'host.designation' },
                hostName: { ...F.str('Host'), from: 'host.name' }, hostGenotype: { ...F.str('Host genotype'), from: 'host.genotype' },
                status: { ...F.code(n('plasmid', 'plasmid-status'), 'Status'), from: 'plasmid.status' } } }
    ],
    data: [
        { binding: 'plasmids', dataset: n('plasmid', 'sample-plasmids'), model: plasmid, records: {
            pGfp: { name: 'pRL-GFP', backbone: 'pUC19', insert: 'PlacUV5-sfGFP', resistance: 'ampicillin', sizeBp: 3420,
                origin: 'pMB1', host: 'dh5a', hostName: 'DH5alpha', madeBy: 'Ana Ruiz', verifiedOn: '2026-11-02',
                status: 'verified' },
            pMch: { name: 'pRL-mCherry', backbone: 'pSC101', insert: 'J23100-mCherry', resistance: 'kanamycin',
                sizeBp: 4980, origin: 'pSC101', host: 'dh5a', hostName: 'DH5alpha', madeBy: 'Ana Ruiz',
                status: 'cloned' },
            pCas: { name: 'pRL-dCas9', backbone: 'p15A', insert: 'Ptet-dCas9', resistance: 'chloramphenicol',
                sizeBp: 7140, origin: 'p15A', madeBy: 'Ben Okafor', status: 'designed' },
            pAtt: { name: 'pRL-attB', backbone: 'pOSIP', insert: 'attP-gfp', resistance: 'kanamycin', sizeBp: 5210,
                origin: 'R6K', host: 'mg1655', hostName: 'MG1655', madeBy: 'Chen Li', verifiedOn: '2026-10-15',
                status: 'verified' }
        } },
        { binding: 'plasmidFeatures', dataset: n('plasmid', 'sample-plasmid-features'), model: feature, records: {
            f1: { plasmid: 'pGfp', name: 'PlacUV5', type: 'promoter', start: 146, end: 176, strand: 'forward', length: 31 },
            f2: { plasmid: 'pGfp', name: 'RBS', type: 'rbs', start: 190, end: 201, strand: 'forward', length: 12 },
            f3: { plasmid: 'pGfp', name: 'sfGFP', type: 'cds', start: 208, end: 924, strand: 'forward', length: 717 },
            f4: { plasmid: 'pGfp', name: 'rrnB T1', type: 'terminator', start: 940, end: 1026, strand: 'forward',
                length: 87 },
            f5: { plasmid: 'pGfp', name: 'AmpR', type: 'marker', start: 1626, end: 2486, strand: 'reverse', length: 861 },
            f6: { plasmid: 'pGfp', name: 'pMB1 ori', type: 'origin', start: 2657, end: 3245, strand: 'reverse',
                length: 589 }
        } }
    ],
    logic: [{ name: n('plasmid', 'logic'), needs: { plasmids: { model: plasmid }, plasmidFeatures: { model: feature } },
        units: rules({
            plasmidFlow: statusFlow('plasmids', transitions(['designed', 'cloned', 'verified', 'archived'],
                { cloned: ['designed'] })),
            nameUnique: unique('plasmids', 'name', 'plasmids: a plasmid of that name exists'),
            verifiedOn: stampOn('plasmids', 'verified', 'verifiedOn'),
            startNotAfterEnd: notAbove('plasmidFeatures', 'start', 'end', 'plasmidFeatures: the start is after the end'),
            ...keep('plasmidFeatures', 'length', '$.data.plasmidFeatures.{id}.end - $.data.plasmidFeatures.{id}.start + 1',
                ['start', 'end'])
        }) }],
    patterns: [
        { name: n('plasmid', 'plasmid-list'), summary: 'Every plasmid with its backbone, resistance, size and status',
            purposes: ['plasmid collection list', 'plasmids by resistance', 'constructs to verify'],
            ...tableScreen({ phone: 2, id: 'plasmids', title: 'Plasmids', records: '$.data.plasmids', add: 'New plasmid',
                cols: { name: 'Plasmid', status: coded('Status', 'status', PLASMID_STATUS), backbone: 'Backbone',
                    resistance: coded('Resistance', 'resistance', RESISTANCE),
                    sizeBp: ['Size (bp)', 'sizeBp', { align: 'end', format: 'number' }], hostName: 'Host' } }) },
        { name: n('plasmid', 'plasmid-map'), summary: 'A plasmid’s facts beside its feature table and feature lengths',
            purposes: ['plasmid map and features', 'feature table of a plasmid', 'where each part sits on a construct'],
            tree: { component: 'panel', '<-_title': '$.data.plasmids.pGfp.name', layout: grid(3), children: {
                about: section('Plasmid', { terms: terms('$.data.plasmids.pGfp', { backbone: 'Backbone',
                    insert: 'Insert', resistance: codedTerm('Resistance', RESISTANCE),
                    sizeBp: ['Size (bp)', { format: 'number' }], origin: 'Origin', hostName: 'Host',
                    status: codedTerm('Status', PLASMID_STATUS) }) }),
                features: section('Features', {
                    table: miniTable('$.data.plasmidFeatures', { name: 'Feature',
                        type: ['Type', { options: { promoter: { _label: 'Promoter' }, rbs: { _label: 'RBS' },
                            cds: { _label: 'CDS' }, terminator: { _label: 'Terminator' }, origin: { _label: 'Origin' },
                            marker: { _label: 'Marker' }, tag: { _label: 'Tag' } } }],
                        start: ['Start', { align: 'end' }], end: ['End', { align: 'end' }],
                        strand: ['Strand', { hideBelow: 'sm' }] }, { where: { plasmid: 'pGfp' } }),
                    chart: chart('bar', '$.data.plasmidFeatures', 'name', { length: 'Length (bp)' },
                        { _title: 'Feature lengths', legend: 'none' })
                }, { placement: { span: 2 } })
            } },
            params: { plasmid: path('$.data.plasmids.pGfp', ['children.about.children.terms.<-record'], 'The plasmid'),
                features: path('$.data.plasmidFeatures', ['children.features.children.table.<-items',
                    'children.features.children.chart.<-records'], 'The features of the plasmid') },
            slots: {} },
        { name: n('plasmid', 'cloning-board'), summary: 'Plasmids in a column per status from design to verified',
            purposes: ['cloning progress board', 'constructs in progress', 'which plasmids are verified'],
            tree: { component: 'panel', _title: 'Cloning', children: {
                board: board('$.data.plasmids', 'status', PLASMID_STATUS, { '<-_title': '$row.name',
                    '<-_subtitle': '$row.insert' }, { labelField: 'name' }) } },
            params: { title: str('Cloning', ['_title'], 'The heading'),
                plasmids: path('$.data.plasmids', ['children.board.<-records'], 'The plasmids') },
            slots: {} }
    ]
});

// ---- cellLine
const CULTURE = { adherent: 'Adherent', suspension: 'Suspension', mixed: 'Mixed' };
const AUTHENTICATION = { pending: 'Pending', strProfiled: 'STR profiled', verified: 'Verified', failed: 'Failed' };
const LINE_STATUS = { growing: 'Growing', frozen: 'Frozen', quarantined: 'Quarantined', discarded: 'Discarded' };
const cellLine_ = bundle('cellLine', {
    title: 'Cell lines',
    sources: ['Cellosaurus (ideas, accession format)', 'ATCC ASN-0002 STR authentication standard (ideas)'],
    references: [
        { name: n('cell-line', 'culture-type'), summary: 'How a cell line grows', values: values(CULTURE) },
        { name: n('cell-line', 'authentication'), summary: 'Where a cell line’s identity check stands',
            values: values(AUTHENTICATION) },
        { name: n('cell-line', 'line-status'), summary: 'Whether a cell line is in culture', values: values(LINE_STATUS) }
    ],
    models: [
        { name: cellLine, summary: 'A cell line: its species, tissue, culture, authentication and status',
            purposes: ['cell lines of a lab', 'authenticated cell lines', 'which lines are in culture',
                'mycoplasma test dates'],
            fields: { name: F.str('Name', { required: true }),
                cellosaurusId: F.str('Cellosaurus ID', { validators: { pattern: '^CVCL_[0-9A-Z]{4}$' } }),
                species: F.ref(taxonName, 'Species'), speciesName: F.str('Species'), tissue: F.str('Tissue'),
                disease: F.str('Disease'), cultureType: F.code(n('cell-line', 'culture-type'), 'Culture'),
                medium: F.str('Medium'),
                authentication: F.code(n('cell-line', 'authentication'), 'Authentication', { default: 'pending' }),
                authenticatedOn: F.date('Authenticated on'), mycoplasmaTestedOn: F.date('Mycoplasma tested'),
                status: F.code(n('cell-line', 'line-status'), 'Status', { default: 'growing' }) } },
        { name: passage, summary: 'A passage of a cell line: its number, date, split ratio, count and viability',
            purposes: ['passage log', 'passage number of a culture', 'viability over passages'],
            fields: { cellLine: F.ref(cellLine, 'Cell line', { required: true }), cellLineName: F.str('Cell line'),
                number: F.int('Passage', { required: true, validators: { range: { min: 0 } } }),
                date: F.date('Date', { required: true }),
                splitRatio: F.str('Split ratio', { validators: { pattern: '^1:[0-9]+$' } }),
                cellCount: F.num('Cells per mL'), viability: percent('Viability %'), flask: F.str('Flask'),
                by: F.str('By'), lowViability: F.bool('Low viability', { default: false }) } }
    ],
    data: [
        { binding: 'cellLines', dataset: n('cell-line', 'sample-cell-lines'), model: cellLine, records: {
            hek293: { name: 'HEK293', cellosaurusId: 'CVCL_0045', speciesName: 'Homo sapiens', tissue: 'Embryonic kidney',
                cultureType: 'adherent', medium: 'DMEM, 10 % FBS', authentication: 'verified',
                authenticatedOn: '2026-09-14', mycoplasmaTestedOn: '2026-11-25', status: 'growing' },
            hela: { name: 'HeLa', cellosaurusId: 'CVCL_0030', speciesName: 'Homo sapiens', tissue: 'Cervix',
                disease: 'Adenocarcinoma', cultureType: 'adherent', medium: 'DMEM, 10 % FBS',
                authentication: 'strProfiled', mycoplasmaTestedOn: '2026-11-25', status: 'frozen' },
            jurkat: { name: 'Jurkat', cellosaurusId: 'CVCL_0065', speciesName: 'Homo sapiens', tissue: 'Peripheral blood',
                disease: 'T-cell leukemia', cultureType: 'suspension', medium: 'RPMI 1640, 10 % FBS',
                authentication: 'pending', status: 'quarantined' },
            nih3t3: { name: 'NIH/3T3', cellosaurusId: 'CVCL_0594', speciesName: 'Mus musculus', tissue: 'Embryo',
                cultureType: 'adherent', medium: 'DMEM, 10 % calf serum', authentication: 'verified',
                authenticatedOn: '2026-05-02', mycoplasmaTestedOn: '2026-10-30', status: 'growing' }
        } },
        { binding: 'passages', dataset: n('cell-line', 'sample-passages'), model: passage, records: {
            p12: { cellLine: 'hek293', cellLineName: 'HEK293', number: 12, date: '2026-11-09', splitRatio: '1:8',
                cellCount: 1200000, viability: 97, flask: 'T75-A', by: 'Chen Li' },
            p13: { cellLine: 'hek293', cellLineName: 'HEK293', number: 13, date: '2026-11-12', splitRatio: '1:8',
                cellCount: 1150000, viability: 96, flask: 'T75-A', by: 'Chen Li' },
            p14: { cellLine: 'hek293', cellLineName: 'HEK293', number: 14, date: '2026-11-16', splitRatio: '1:10',
                cellCount: 1300000, viability: 95, flask: 'T75-B', by: 'Ana Ruiz' },
            p15: { cellLine: 'hek293', cellLineName: 'HEK293', number: 15, date: '2026-11-19', splitRatio: '1:10',
                cellCount: 980000, viability: 88, flask: 'T75-B', by: 'Ana Ruiz' },
            p16: { cellLine: 'hek293', cellLineName: 'HEK293', number: 16, date: '2026-11-23', splitRatio: '1:6',
                cellCount: 760000, viability: 78, flask: 'T75-C', by: 'Chen Li', lowViability: true },
            p17: { cellLine: 'hek293', cellLineName: 'HEK293', number: 17, date: '2026-11-26', splitRatio: '1:6',
                cellCount: 1100000, viability: 94, flask: 'T75-C', by: 'Chen Li' }
        } }
    ],
    logic: [{ name: n('cell-line', 'logic'), needs: { cellLines: { model: cellLine }, passages: { model: passage } },
        units: rules({
            lineFlow: statusFlow('cellLines', transitions(['quarantined', 'growing', 'frozen', 'growing'],
                { growing: ['discarded', 'quarantined'], frozen: ['discarded'], quarantined: ['discarded'] })),
            authenticatedOn: stampOn('cellLines', 'verified', 'authenticatedOn', 'authentication'),
            lowViability: { when: { path: '$.data.passages.{id}.viability' },
                do: [{ command: 'set', target: '$.data.passages.{id}.lowViability',
                    value: '{{ $trigger !== undefined && $trigger < 80 }}' }] }
        }) }],
    patterns: [
        { name: n('cell-line', 'cell-line-list'), summary: 'Every cell line with its species, tissue, authentication and status',
            purposes: ['cell line inventory', 'lines awaiting authentication', 'cell lines by species'],
            ...tableScreen({ phone: 2, id: 'cellLines', title: 'Cell lines', records: '$.data.cellLines',
                add: 'New cell line', cols: { name: 'Cell line', status: coded('Status', 'status', LINE_STATUS),
                    speciesName: 'Species', tissue: 'Tissue', authentication: coded('Authentication', 'authentication',
                        AUTHENTICATION), mycoplasmaTestedOn: 'Mycoplasma tested' } }) },
        { name: n('cell-line', 'passage-chart'), summary: 'Viability and cell count of a line over its passages',
            purposes: ['viability over passages', 'growth of a culture', 'passage chart of a cell line'],
            tree: { component: 'panel', _title: 'HEK293 passages', children: {
                totals: stats({ passage: stat('Passage', 17), viability: stat('Last viability', 94, { format: 'percent' }),
                    low: stat('Low viability', 1) }),
                chart: chart('line', '$.data.passages', 'date', { viability: 'Viability %' },
                    { _title: 'Viability by passage', legend: 'none' }),
                table: miniTable('$.data.passages', { number: ['Passage', { align: 'end' }], date: 'Date',
                    splitRatio: 'Split', viability: ['Viability %', { align: 'end' }], by: ['By', { hideBelow: 'sm' }] },
                    { where: { cellLine: 'hek293' } })
            } },
            params: { title: str('HEK293 passages', ['_title'], 'The heading'),
                passages: path('$.data.passages', ['children.chart.<-records', 'children.table.<-items'],
                    'The passages') },
            slots: {} },
        { name: n('cell-line', 'cell-line-detail'), summary: 'One cell line: its identity and checks beside its passage history',
            purposes: ['cell line record', 'passage history', 'authentication of a line'],
            tree: { component: 'panel', '<-_title': '$.data.cellLines.hek293.name', layout: grid(3), children: {
                about: section('Cell line', { terms: terms('$.data.cellLines.hek293', { cellosaurusId: 'Cellosaurus',
                    speciesName: 'Species', tissue: 'Tissue', cultureType: codedTerm('Culture', CULTURE),
                    medium: 'Medium', authentication: codedTerm('Authentication', AUTHENTICATION),
                    authenticatedOn: 'Authenticated', mycoplasmaTestedOn: 'Mycoplasma tested' }) }),
                history: section('History', { timeline: timeline('Passages', {
                    p14: { title: 'Passage 14', time: 'Nov 16', text: 'Split 1:10 into a new flask; 95 % viable.' },
                    p16: { title: 'Passage 16', time: 'Nov 23', text: 'Viability 78 %; split 1:6.', tone: 'warning' },
                    p17: { title: 'Passage 17', time: 'Nov 26', text: 'Recovered to 94 % viable.' } }) },
                { placement: { span: 2 } })
            } },
            params: { cellLine: path('$.data.cellLines.hek293', ['children.about.children.terms.<-record'],
                'The cell line shown') },
            slots: {} }
    ]
});

// ---- sequence
const ALPHABET = { dna: 'DNA', rna: 'RNA', protein: 'Protein' };
const ANNOTATION_TYPE = { gene: 'Gene', cds: 'CDS', exon: 'Exon', intron: 'Intron', promoter: 'Promoter',
    utr: 'UTR', domain: 'Domain', variant: 'Variant' };
const SEQUENCE_STATUS = { draft: 'Draft', submitted: 'Submitted', released: 'Released' };
const sequence_ = bundle('sequence', {
    title: 'Sequences',
    sources: ['GenBank/INSDC flat file and feature table (ideas)', 'IUPAC nucleotide and amino acid codes'],
    references: [
        { name: n('sequence', 'alphabet'), summary: 'What a sequence is written in', values: values(ALPHABET) },
        { name: n('sequence', 'annotation-type'), summary: 'Kinds of annotation on a sequence, after INSDC feature keys',
            values: values(ANNOTATION_TYPE) },
        { name: n('sequence', 'sequence-status'), summary: 'Where a sequence is on its way to a public archive',
            values: values(SEQUENCE_STATUS) }
    ],
    models: [
        { name: sequence, summary: 'A sequence record: its alphabet, length, organism, accession and source sample',
            purposes: ['sequence register', 'sequences submitted to GenBank', 'DNA and protein sequences',
                'accession numbers of our sequences'],
            fields: { name: F.str('Name', { required: true }),
                accession: F.str('Accession', { validators: { pattern: '^[A-Z]{1,6}_?[0-9]{5,9}(\\.[0-9]+)?$' } }),
                alphabet: F.code(n('sequence', 'alphabet'), 'Alphabet', { required: true }),
                length: F.int('Length', { required: true, validators: { range: { min: 1 } } }),
                circular: F.bool('Circular', { default: false }), organism: F.ref(taxonName, 'Organism'),
                organismName: F.str('Organism'), definition: F.str('Definition'), gcContent: percent('GC %'),
                residues: F.str('Residues'), sample: F.ref(s('sample', 'sample'), 'Source sample'),
                submittedOn: F.date('Submitted on'),
                status: F.code(n('sequence', 'sequence-status'), 'Status', { default: 'draft' }) } },
        { name: annotation, summary: 'An annotation of a sequence: its type, start, end and strand',
            purposes: ['annotations of a sequence', 'genes and coding sequences', 'feature positions'],
            fields: { sequence: F.ref(sequence, 'Sequence', { required: true }), name: F.str('Name', { required: true }),
                type: F.code(n('sequence', 'annotation-type'), 'Type', { required: true }),
                start: F.int('Start', { required: true, validators: { range: { min: 1 } } }),
                end: F.int('End', { required: true, validators: { range: { min: 1 } } }),
                strand: F.code(n('plasmid', 'strand'), 'Strand', { default: 'forward' }), length: F.int('Length'),
                product: F.str('Product'), note: F.str('Note') } }
    ],
    data: [
        { binding: 'sequences', dataset: n('sequence', 'sample-sequences'), model: sequence, records: {
            pGfpSeq: { name: 'pRL-GFP complete sequence', alphabet: 'dna', length: 3420, circular: true,
                organismName: 'synthetic construct', definition: 'Cloning vector pRL-GFP, complete sequence',
                gcContent: 51.2, status: 'draft' },
            gfpProt: { name: 'sfGFP', alphabet: 'protein', length: 238, organismName: 'synthetic construct',
                definition: 'Superfolder green fluorescent protein', status: 'draft',
                residues: 'MSKGEELFTGVVPILVELDGDVNGHKFSVRGEGEGDATNGKLTLKFICTTGKLPVPWPTLVTTLTYGVQCFSRYPDHMKR' },
            luneRbcl: { name: 'rbcL, River Lune eDNA', accession: 'PQ482117.1', alphabet: 'dna', length: 1428,
                organismName: 'Quercus robur', definition: 'rbcL gene, partial cds', gcContent: 43.6,
                sample: 'rlA1d', submittedOn: '2026-11-20', status: 'released' },
            rrnaMg: { name: '16S rRNA, MG1655', accession: 'PQ490233', alphabet: 'rna', length: 1542,
                organismName: 'Escherichia coli', definition: '16S ribosomal RNA', gcContent: 54.1,
                submittedOn: '2026-12-01', status: 'submitted' }
        } },
        { binding: 'annotations', dataset: n('sequence', 'sample-annotations'), model: annotation, records: {
            an1: { sequence: 'pGfpSeq', name: 'PlacUV5', type: 'promoter', start: 146, end: 176, strand: 'forward',
                length: 31 },
            an2: { sequence: 'pGfpSeq', name: 'sfGFP', type: 'cds', start: 208, end: 924, strand: 'forward', length: 717,
                product: 'Superfolder GFP' },
            an3: { sequence: 'pGfpSeq', name: 'bla', type: 'cds', start: 1626, end: 2486, strand: 'reverse', length: 861,
                product: 'Beta-lactamase' },
            an4: { sequence: 'gfpProt', name: 'GFP barrel', type: 'domain', start: 6, end: 230, length: 225 },
            an5: { sequence: 'luneRbcl', name: 'rbcL', type: 'gene', start: 1, end: 1428, strand: 'forward', length: 1428 }
        } }
    ],
    logic: [{ name: n('sequence', 'logic'), needs: { sequences: { model: sequence }, annotations: { model: annotation } },
        units: rules({
            sequenceFlow: statusFlow('sequences', transitions(['draft', 'submitted', 'released'],
                { submitted: ['draft'] })),
            accessionUnique: unique('sequences', 'accession', 'sequences: the accession is taken'),
            submittedOn: stampOn('sequences', 'submitted', 'submittedOn'),
            startNotAfterEnd: notAbove('annotations', 'start', 'end', 'annotations: the start is after the end'),
            ...keep('annotations', 'length', '$.data.annotations.{id}.end - $.data.annotations.{id}.start + 1',
                ['start', 'end'])
        }) }],
    patterns: [
        { name: n('sequence', 'sequence-register'), summary: 'Every sequence with its alphabet, length, accession and status',
            purposes: ['sequence register', 'sequences by alphabet', 'sequences waiting for submission'],
            ...tableScreen({ phone: 2, id: 'sequences', title: 'Sequences', records: '$.data.sequences',
                add: 'New sequence', cols: { name: 'Sequence', status: coded('Status', 'status', SEQUENCE_STATUS),
                    alphabet: coded('Alphabet', 'alphabet', ALPHABET),
                    length: ['Length', 'length', { align: 'end', format: 'number' }], accession: 'Accession',
                    organismName: 'Organism' }, extra: { groupBy: 'alphabet' } }) },
        { name: n('sequence', 'sequence-detail'), summary: 'One sequence: its record beside its annotations and residues',
            purposes: ['sequence record view', 'annotations of a sequence', 'GenBank style record'],
            tree: { component: 'panel', '<-_title': '$.data.sequences.pGfpSeq.name', layout: grid(3), children: {
                about: section('Record', { terms: terms('$.data.sequences.pGfpSeq', { definition: 'Definition',
                    alphabet: codedTerm('Alphabet', ALPHABET), length: ['Length', { format: 'number' }],
                    organismName: 'Organism', gcContent: 'GC %', accession: 'Accession',
                    status: codedTerm('Status', SEQUENCE_STATUS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'annotations', children: {
                    annotations: miniTable('$.data.annotations', { name: 'Name',
                        type: ['Type', { options: { gene: { _label: 'Gene' }, cds: { _label: 'CDS' },
                            promoter: { _label: 'Promoter' }, domain: { _label: 'Domain' } } }],
                        start: ['Start', { align: 'end' }], end: ['End', { align: 'end' }],
                        product: ['Product', { hideBelow: 'sm' }] },
                    { where: { sequence: 'pGfpSeq' }, placement: { _tab: 'Annotations' } }),
                    residues: { component: 'codeBlock', placement: { _tab: 'Residues' }, language: 'Protein',
                        '<-code': '$.data.sequences.gfpProt.residues' }
                } }
            } },
            params: { sequence: path('$.data.sequences.pGfpSeq', ['children.about.children.terms.<-record'],
                'The sequence shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: references, submissions' } } },
        { name: n('sequence', 'sequence-cards'), summary: 'Sequences as cards with their alphabet, length and GC content',
            purposes: ['browse sequences', 'sequence overview', 'lengths of our sequences'],
            tree: { component: 'panel', _title: 'Sequences', children: {
                totals: stats({ all: stat('Sequences', 4), released: stat('Released', 1), submitted: stat('Submitted', 1) }),
                cards: cardGrid('$.data.sequences', { component: 'card', '<-_title': '$row.name',
                    '<-_subtitle': '$row.organismName', children: { terms: terms('$row', {
                        alphabet: codedTerm('Alphabet', ALPHABET), length: ['Length', { format: 'number' }],
                        gcContent: 'GC %', status: codedTerm('Status', SEQUENCE_STATUS) }) } })
            } },
            params: { title: str('Sequences', ['_title'], 'The heading'),
                sequences: path('$.data.sequences', ['children.cards.<-records'], 'The sequences') },
            slots: {} }
    ]
});

export const bundles = [strain_, plasmid_, cellLine_, sequence_];
