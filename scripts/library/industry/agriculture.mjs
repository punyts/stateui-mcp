// The `industry.agriculture` vertical (statenet-library.md, "`industry`"): fields with their area and soil tests, crops
// planted on them and harvested with a yield that goes into stock, and livestock kept in herds with their health
// events. The terms follow AgGateway's ADAPT model for field operations.
import { vertical, F, values, b, u, PLACE, rules, grid, section, terms, tableScreen, statusFlow, transitions,
    datesOrdered, str, path, keep, unique, stampOn, money, currency, percent, stat, stats, cardGrid, coded, codedTerm,
    chart, board, calendar, map, miniTable, timeline, sumInto } from './shared.mjs';

const { n, bundle } = vertical('agriculture');
const field = n('field', 'field');
const crop = n('crop', 'crop');
const planting = n('crop', 'planting');
const herd = n('livestock', 'herd');
const animal = n('livestock', 'animal');
const healthEvent = n('livestock', 'health-event');

// ---- field
const SOIL = { sand: 'Sand', sandyLoam: 'Sandy loam', loam: 'Loam', siltLoam: 'Silt loam', clayLoam: 'Clay loam',
    clay: 'Clay' };
const AREA_UNIT = { hectare: { label: 'Hectare', symbol: 'ha' }, acre: { label: 'Acre', symbol: 'ac' } };
const IRRIGATION = { none: 'Rain-fed', pivot: 'Center pivot', drip: 'Drip', flood: 'Flood' };
const FIELD_STATUS = { cropped: 'Cropped', fallow: 'Fallow', pasture: 'Pasture', retired: 'Retired' };
const field_ = bundle('field', {
    title: 'Fields',
    sources: ['AgGateway ADAPT field and boundary (ideas)', 'USDA soil texture classes'],
    references: [
        { name: n('field', 'soil-texture'), summary: 'USDA soil texture classes', values: values(SOIL) },
        { name: n('field', 'area-unit'), summary: 'Units land area is measured in', values: values(AREA_UNIT) },
        { name: n('field', 'irrigation'), summary: 'How a field is watered', values: values(IRRIGATION) },
        { name: n('field', 'field-status'), summary: 'What a field is used for now', values: values(FIELD_STATUS) }
    ],
    models: [
        { name: field, summary: 'A field of a farm: its area, soil, irrigation and where it lies',
            purposes: ['fields of a farm', 'field map', 'acres by soil type', 'which fields are fallow'],
            fields: { name: F.str('Name', { required: true }), farm: F.str('Farm'), place: F.ref(PLACE, 'Place'),
                area: F.num('Area', { required: true, validators: { range: { min: 0 } } }),
                areaUnit: F.code(n('field', 'area-unit'), 'Area unit', { default: 'hectare' }),
                soilTexture: F.code(n('field', 'soil-texture'), 'Soil'), organicMatter: percent('Organic matter %'),
                ph: F.num('pH', { validators: { range: { min: 3, max: 10 } } }),
                irrigation: F.code(n('field', 'irrigation'), 'Irrigation', { default: 'none' }),
                status: F.code(n('field', 'field-status'), 'Status', { default: 'cropped' }),
                lat: F.num('Latitude'), lng: F.num('Longitude') } },
        { name: n('field', 'soil-sample'), summary: 'A soil test of a field: pH, organic matter and nutrients',
            purposes: ['soil test results', 'nitrogen phosphorus potassium', 'soil pH of a field'],
            fields: { field: F.ref(field, 'Field', { required: true }), fieldName: F.str('Field'),
                sampledOn: F.date('Sampled', { required: true }), depthCm: F.num('Depth (cm)'),
                ph: F.num('pH', { validators: { range: { min: 3, max: 10 } } }), organicMatter: percent('Organic matter %'),
                nitrogen: F.num('Nitrogen (ppm)'), phosphorus: F.num('Phosphorus (ppm)'), potassium: F.num('Potassium (ppm)'),
                lab: F.str('Lab') } }
    ],
    components: [{ name: n('field', 'field-card'), summary: 'A field on a card: name, farm, area, soil and pH',
        category: 'content', purposes: ['field card', 'field at a glance', 'acreage and soil summary'],
        tree: { component: 'card', _title: 'North Forty', _subtitle: 'Willow Creek Farm, silt loam', children: {
            figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'md' }, children: {
                area: stat('Area (ha)', 16.2), ph: stat('Soil pH', 6.4) } } } },
        exposes: [{ path: '_title', description: 'The field name' }, { path: '_subtitle', description: 'The farm and soil' },
            { path: 'children.figures.children.area.value', description: 'The area' },
            { path: 'children.figures.children.ph.value', description: 'The soil pH' }] }],
    data: [
        { binding: 'farmFields', dataset: n('field', 'sample-fields'), model: field, records: {
            northForty: { name: 'North Forty', farm: 'Willow Creek Farm', area: 16.2, areaUnit: 'hectare',
                soilTexture: 'siltLoam', organicMatter: 3.8, ph: 6.4, irrigation: 'pivot', status: 'cropped',
                lat: 41.882, lng: -93.098 },
            creekBottom: { name: 'Creek Bottom', farm: 'Willow Creek Farm', area: 22.5, areaUnit: 'hectare',
                soilTexture: 'clayLoam', organicMatter: 4.6, ph: 6.9, irrigation: 'none', status: 'cropped',
                lat: 41.874, lng: -93.112 },
            hillside: { name: 'Hillside', farm: 'Willow Creek Farm', area: 9.8, areaUnit: 'hectare',
                soilTexture: 'loam', organicMatter: 2.9, ph: 6.1, irrigation: 'none', status: 'pasture',
                lat: 41.891, lng: -93.086 },
            eastStrip: { name: 'East Strip', farm: 'Willow Creek Farm', area: 5.4, areaUnit: 'hectare',
                soilTexture: 'sandyLoam', organicMatter: 2.1, ph: 5.8, irrigation: 'drip', status: 'fallow',
                lat: 41.879, lng: -93.074 }
        } },
        { binding: 'soilSamples', dataset: n('field', 'sample-soil-samples'), model: n('field', 'soil-sample'), records: {
            ss1: { field: 'northForty', fieldName: 'North Forty', sampledOn: '2026-11-05', depthCm: 15, ph: 6.4,
                organicMatter: 3.8, nitrogen: 18, phosphorus: 32, potassium: 165, lab: 'Prairie Soil Lab' },
            ss2: { field: 'creekBottom', fieldName: 'Creek Bottom', sampledOn: '2026-11-05', depthCm: 15, ph: 6.9,
                organicMatter: 4.6, nitrogen: 24, phosphorus: 41, potassium: 190, lab: 'Prairie Soil Lab' },
            ss3: { field: 'hillside', fieldName: 'Hillside', sampledOn: '2026-11-06', depthCm: 15, ph: 6.1,
                organicMatter: 2.9, nitrogen: 11, phosphorus: 19, potassium: 120, lab: 'Prairie Soil Lab' },
            ss4: { field: 'eastStrip', fieldName: 'East Strip', sampledOn: '2026-11-06', depthCm: 15, ph: 5.8,
                organicMatter: 2.1, nitrogen: 9, phosphorus: 14, potassium: 95, lab: 'Prairie Soil Lab' }
        } }
    ],
    logic: [{ name: n('field', 'logic'), needs: { farmFields: { model: field },
        soilSamples: { model: n('field', 'soil-sample') } }, units: rules({
        fieldFlow: statusFlow('farmFields', transitions(['cropped', 'fallow', 'cropped'],
            { cropped: ['pasture', 'retired'], pasture: ['cropped', 'retired'], fallow: ['pasture', 'retired'] })),
        nameUnique: unique('farmFields', 'name', 'farmFields: a field of that name exists'),
        sampledNotAhead: { when: { path: '$.data.soilSamples.{id}.sampledOn', if: '$trigger && $trigger > today()' },
            do: [{ command: 'reject', reason: 'soilSamples: a sample is not taken in the future' }] }
    }) }],
    patterns: [
        { name: n('field', 'field-list'), summary: 'Every field with its area, soil, pH and use',
            purposes: ['list of fields', 'fields by soil type', 'hectares per field'],
            ...tableScreen({ phone: 2, id: 'farmFields', title: 'Fields', records: '$.data.farmFields', add: 'New field',
                cols: { name: 'Field', status: coded('Status', 'status', FIELD_STATUS),
                    area: ['Area (ha)', 'area', { align: 'end', total: 'sum' }], soilTexture: coded('Soil', 'soilTexture', SOIL),
                    ph: ['pH', 'ph', { align: 'end' }], irrigation: coded('Irrigation', 'irrigation', IRRIGATION) } }) },
        { name: n('field', 'field-map'), summary: 'Fields as pins on a map beside their names and areas',
            purposes: ['farm map', 'where each field is', 'fields on a map'],
            tree: { component: 'panel', _title: 'Farm map', layout: grid(3), children: {
                map: map('$.data.farmFields', 'Fields', 41.882, -93.095, 13, { placement: { span: 2 } }),
                list: { component: 'list', divided: true, '<-items': '$.data.farmFields',
                    row: { component: 'text', '<-_text': '$row.name', truncate: 1 } }
            } },
            params: { title: str('Farm map', ['_title'], 'The heading'),
                fields: path('$.data.farmFields', ['children.map.<-markers', 'children.list.<-items'],
                    'The fields with lat and lng') },
            slots: {} },
        { name: n('field', 'field-detail'), summary: 'One field: its area and soil beside its soil tests',
            purposes: ['field detail', 'soil history of a field', 'field record'],
            tree: { component: 'panel', '<-_title': '$.data.farmFields.northForty.name', layout: grid(3), children: {
                about: section('Field', { terms: terms('$.data.farmFields.northForty', { farm: 'Farm', area: 'Area',
                    areaUnit: codedTerm('Unit', { hectare: 'ha', acre: 'ac' }), soilTexture: codedTerm('Soil', SOIL),
                    ph: 'pH', organicMatter: 'Organic matter %', irrigation: codedTerm('Irrigation', IRRIGATION),
                    status: codedTerm('Status', FIELD_STATUS) }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'soil', children: {
                    soil: miniTable('$.data.soilSamples', { sampledOn: 'Sampled', ph: ['pH', { align: 'end' }],
                        nitrogen: ['N', { align: 'end' }], phosphorus: ['P', { align: 'end' }],
                        potassium: ['K', { align: 'end' }] },
                        { where: { field: 'northForty' }, placement: { _tab: 'Soil tests' } })
                } }
            } },
            params: { field: path('$.data.farmFields.northForty', ['children.about.children.terms.<-record'],
                'The field shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: plantings, applications' } } },
        { name: n('field', 'soil-chart'), summary: 'Nutrients of each field’s last soil test as bars, with the averages',
            purposes: ['soil nutrient chart', 'compare fields by nutrients', 'which field needs fertilizer'],
            tree: { component: 'panel', _title: 'Soil tests', children: {
                totals: stats({ ph: stat('Average pH', 6.3), om: stat('Organic matter', 3.4, { format: 'percent' }),
                    fields: stat('Fields tested', 4) }),
                chart: chart('bar', '$.data.soilSamples', 'fieldName', { nitrogen: 'Nitrogen', phosphorus: 'Phosphorus',
                    potassium: 'Potassium' }, { _title: 'Nutrients (ppm)' })
            } },
            params: { title: str('Soil tests', ['_title'], 'The heading'),
                samples: path('$.data.soilSamples', ['children.chart.<-records'], 'The soil samples') },
            slots: {} }
    ]
});

// ---- crop
const CROP_KIND = { grain: 'Grain', oilseed: 'Oilseed', forage: 'Forage', vegetable: 'Vegetable', fruit: 'Fruit' };
const PLANTING_STATUS = { planned: 'Planned', planted: 'Planted', emerged: 'Emerged', harvested: 'Harvested',
    failed: 'Failed' };
const YIELD_UNIT = { bushel: 'Bushels', tonne: 'Tonnes', bale: 'Bales', hundredweight: 'Hundredweight' };
const crop_ = bundle('crop', {
    title: 'Crops',
    sources: ['AgGateway ADAPT crop, planting and harvest operations (ideas)', 'USDA NASS crop units'],
    references: [
        { name: n('crop', 'crop-kind'), summary: 'Kinds of crop', values: values(CROP_KIND) },
        { name: n('crop', 'planting-status'), summary: 'Where a planting is in the season', values: values(PLANTING_STATUS) },
        { name: n('crop', 'yield-unit'), summary: 'Units a harvest is counted in', values: values(YIELD_UNIT) }
    ],
    models: [
        { name: crop, summary: 'A crop a farm grows: its kind, days to maturity and seeding rate',
            purposes: ['crops we grow', 'days to maturity', 'seeding rates by crop'],
            fields: { name: F.str('Name', { required: true }), species: F.str('Species'),
                kind: F.code(n('crop', 'crop-kind'), 'Kind'), daysToMaturity: F.int('Days to maturity'),
                seedRate: F.num('Seeds per hectare'), yieldUnit: F.code(n('crop', 'yield-unit'), 'Yield unit') } },
        { name: planting, summary: 'A crop sown on a field for a season: variety, area and dates',
            purposes: ['plantings this season', 'what is planted where', 'crop plan', 'planting dates'],
            fields: { field: F.ref(field, 'Field', { required: true }), fieldName: F.str('Field'),
                crop: F.ref(crop, 'Crop', { required: true }), cropName: F.str('Crop'), season: F.str('Season'),
                variety: F.str('Variety'), seedLot: F.str('Seed lot'), area: F.num('Area (ha)', { default: 0 }),
                plantedOn: F.date('Planted'), expectedHarvestOn: F.date('Expected harvest'),
                status: F.code(n('crop', 'planting-status'), 'Status', { default: 'planned' }) } },
        { name: n('crop', 'harvest'), summary: 'What a planting yielded: how much, how wet and per hectare',
            purposes: ['harvest records', 'yield per field', 'bushels per hectare', 'grain into the bin'],
            fields: { planting: F.ref(planting, 'Planting', { required: true }), field: F.ref(field, 'Field'),
                item: F.ref(b('inventory', 'inventory-item'), 'Into stock', { required: true }), itemName: F.str('Stock item'),
                at: F.dt('Harvested', { required: true }), quantity: F.int('Quantity', { required: true }),
                unit: F.code(n('crop', 'yield-unit'), 'Unit', { default: 'bushel' }), area: F.num('Area (ha)'),
                yieldPerArea: F.num('Yield per ha'), moisture: percent('Moisture %') } },
        { name: n('crop', 'harvest-summary'),
            summary: 'A harvest joined with its planting and field: crop, variety, field, season and yield',
            purposes: ['harvests with their field and crop', 'yield by field and variety', 'harvest summary'],
            composes: { harvest: { model: n('crop', 'harvest'), dataset: n('crop', 'sample-harvests') },
                planting: { model: planting, dataset: n('crop', 'sample-plantings'), join: 'harvest.planting' },
                field: { model: field, dataset: n('field', 'sample-fields'), join: 'planting.field' } },
            fields: { cropName: { ...F.str('Crop'), from: 'planting.cropName' },
                variety: { ...F.str('Variety'), from: 'planting.variety' },
                season: { ...F.str('Season'), from: 'planting.season' },
                fieldName: { ...F.str('Field'), from: 'field.name' }, soil: { ...F.str('Soil'), from: 'field.soilTexture' },
                harvestedAt: { ...F.dt('Harvested'), from: 'harvest.at' },
                quantity: { ...F.int('Quantity'), from: 'harvest.quantity' }, unit: { ...F.str('Unit'), from: 'harvest.unit' },
                yieldPerArea: { ...F.num('Yield per ha'), from: 'harvest.yieldPerArea' } } }
    ],
    lenses: [{ name: n('crop', 'harvest-to-movement'),
        summary: 'A harvest as a stock receipt into the bin or barn it went to', from: n('crop', 'harvest'),
        to: b('inventory', 'movement'),
        operations: { receipt: { op: 'add', field: 'reason', default: 'receipt' },
            note: { op: 'compute', field: 'note', expression: "'Harvest of ' + $.planting + ' in ' + $.unit" },
            dropPlanting: { op: 'remove', field: 'planting' }, dropField: { op: 'remove', field: 'field' },
            dropUnit: { op: 'remove', field: 'unit' }, dropArea: { op: 'remove', field: 'area' },
            dropYield: { op: 'remove', field: 'yieldPerArea' }, dropMoisture: { op: 'remove', field: 'moisture' } } }],
    data: [
        { binding: 'crops', dataset: n('crop', 'sample-crops'), model: crop, records: {
            corn: { name: 'Corn', species: 'Zea mays', kind: 'grain', daysToMaturity: 110, seedRate: 84000,
                yieldUnit: 'bushel' },
            soybean: { name: 'Soybean', species: 'Glycine max', kind: 'oilseed', daysToMaturity: 100, seedRate: 350000,
                yieldUnit: 'bushel' },
            alfalfa: { name: 'Alfalfa', species: 'Medicago sativa', kind: 'forage', daysToMaturity: 60, yieldUnit: 'bale' },
            winterWheat: { name: 'Winter wheat', species: 'Triticum aestivum', kind: 'grain', daysToMaturity: 240,
                seedRate: 3000000, yieldUnit: 'bushel' }
        } },
        { binding: 'plantings', dataset: n('crop', 'sample-plantings'), model: planting, records: {
            p26corn: { field: 'northForty', fieldName: 'North Forty', crop: 'corn', cropName: 'Corn', season: '2026',
                variety: 'DKC 62-08', seedLot: 'SL-4471', area: 16.2, plantedOn: '2026-04-28',
                expectedHarvestOn: '2026-10-10', status: 'harvested' },
            p26soy: { field: 'creekBottom', fieldName: 'Creek Bottom', crop: 'soybean', cropName: 'Soybean', season: '2026',
                variety: 'AG 25XF2', area: 22.5, plantedOn: '2026-05-12', expectedHarvestOn: '2026-10-01',
                status: 'harvested' },
            p26hay: { field: 'hillside', fieldName: 'Hillside', crop: 'alfalfa', cropName: 'Alfalfa', season: '2026',
                area: 9.8, plantedOn: '2026-04-02', expectedHarvestOn: '2026-09-15', status: 'harvested' },
            p27wheat: { field: 'northForty', fieldName: 'North Forty', crop: 'winterWheat', cropName: 'Winter wheat',
                season: '2027', variety: 'WB 4269', area: 16.2, plantedOn: '2026-10-18', expectedHarvestOn: '2027-07-05',
                status: 'emerged' },
            p27strip: { field: 'eastStrip', fieldName: 'East Strip', crop: 'soybean', cropName: 'Soybean', season: '2027',
                area: 5.4, expectedHarvestOn: '2027-10-01', status: 'planned' }
        } },
        { binding: 'harvests', dataset: n('crop', 'sample-harvests'), model: n('crop', 'harvest'), records: {
            h1: { planting: 'p26corn', field: 'northForty', item: 'cornBin', itemName: 'Corn, bin 2',
                at: '2026-10-12T16:00:00Z', quantity: 4130, unit: 'bushel', area: 16.2, yieldPerArea: 254.9, moisture: 17.5 },
            h2: { planting: 'p26soy', field: 'creekBottom', item: 'soyBin', itemName: 'Soybeans, bin 4',
                at: '2026-10-03T18:30:00Z', quantity: 1660, unit: 'bushel', area: 22.5, yieldPerArea: 73.8, moisture: 12.8 },
            h3: { planting: 'p26hay', field: 'hillside', item: 'hayBarn', itemName: 'Alfalfa bales',
                at: '2026-09-16T15:00:00Z', quantity: 420, unit: 'bale', area: 9.8, yieldPerArea: 42.9, moisture: 14 }
        } }
    ],
    logic: [{ name: n('crop', 'logic'), needs: { plantings: { model: planting }, harvests: { model: n('crop', 'harvest') } },
        units: rules({
            plantingFlow: statusFlow('plantings', transitions(['planned', 'planted', 'emerged', 'harvested'],
                { planted: ['failed'], emerged: ['failed'] })),
            plantedOn: stampOn('plantings', 'planted', 'plantedOn'),
            ...datesOrdered('plantings', 'plantedOn', 'expectedHarvestOn'),
            ...keep('harvests', 'yieldPerArea', 'round($.data.harvests.{id}.quantity / $.data.harvests.{id}.area, 1)',
                ['quantity', 'area'], '$.data.harvests.{id}.area > 0')
        }) }],
    patterns: [
        { name: n('crop', 'planting-list'), summary: 'Every planting with its field, crop, season and status',
            purposes: ['crop plan', 'what is planted on each field', 'plantings by season'],
            ...tableScreen({ phone: 2, id: 'plantings', title: 'Plantings', records: '$.data.plantings', add: 'New planting',
                cols: { fieldName: 'Field', cropName: 'Crop', status: coded('Status', 'status', PLANTING_STATUS),
                    season: 'Season', variety: 'Variety', plantedOn: 'Planted', expectedHarvestOn: 'Harvest' },
                extra: { groupBy: 'season' } }) },
        { name: n('crop', 'planting-board'), summary: 'Plantings in a column per status through the season',
            purposes: ['season board', 'crops by growth stage', 'what is ready to harvest'],
            tree: { component: 'panel', _title: 'Season', children: {
                board: board('$.data.plantings', 'status', { planned: 'Planned', planted: 'Planted', emerged: 'Emerged',
                    harvested: 'Harvested' }, { '<-_title': '$row.cropName', '<-_subtitle': '$row.fieldName' },
                { labelField: 'cropName' }) } },
            params: { title: str('Season', ['_title'], 'The heading'),
                plantings: path('$.data.plantings', ['children.board.<-records'], 'The plantings') },
            slots: {} },
        { name: n('crop', 'planting-calendar'), summary: 'Plantings on a timeline from sowing to expected harvest',
            purposes: ['planting calendar', 'when to harvest', 'season timeline by field'],
            tree: { component: 'panel', _title: 'Crop calendar', children: {
                calendar: calendar('$.data.plantings', 'plantedOn', 'cropName', '2026-04-01', { view: 'timeline',
                    scale: 'month', endField: 'expectedHarvestOn', resourceField: 'fieldName', _resource: 'Field' }) } },
            params: { title: str('Crop calendar', ['_title'], 'The heading'),
                plantings: path('$.data.plantings', ['children.calendar.<-records'], 'The plantings') },
            slots: {} },
        { name: n('crop', 'yield-report'), summary: 'Yield per hectare of each harvest as bars, with the totals',
            purposes: ['yield report', 'compare yields by field', 'harvest totals'],
            tree: { component: 'panel', _title: 'Yields', children: {
                totals: stats({ corn: stat('Corn (bu)', 4130, { format: 'number' }),
                    soy: stat('Soybeans (bu)', 1660, { format: 'number' }), hay: stat('Bales', 420) }),
                chart: chart('bar', '$.data.harvests', 'itemName', { yieldPerArea: 'Yield per ha' },
                    { _title: 'Yield per hectare', legend: 'none' }),
                table: miniTable('$.data.harvests', { itemName: 'Harvest', quantity: ['Quantity', { align: 'end' }],
                    unit: 'Unit', moisture: ['Moisture %', { align: 'end', hideBelow: 'sm' }] })
            } },
            params: { title: str('Yields', ['_title'], 'The heading'),
                harvests: path('$.data.harvests', ['children.chart.<-records', 'children.table.<-items'], 'The harvests') },
            slots: {} },
        { name: n('crop', 'crop-cards'), summary: 'The crops a farm grows as cards with their kind and maturity',
            purposes: ['crop catalog', 'crops and varieties', 'days to maturity by crop'],
            tree: { component: 'panel', _title: 'Crops', children: {
                cards: cardGrid('$.data.crops', { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.species',
                    children: { terms: terms('$row', { kind: codedTerm('Kind', CROP_KIND), daysToMaturity: 'Days to maturity',
                        seedRate: ['Seeds per ha', { format: 'number' }] }) } })
            } },
            params: { title: str('Crops', ['_title'], 'The heading'),
                crops: path('$.data.crops', ['children.cards.<-records'], 'The crops') },
            slots: {} }
    ]
});

// ---- livestock
const SPECIES = { cattle: 'Cattle', sheep: 'Sheep', goat: 'Goat', pig: 'Pig', poultry: 'Poultry' };
const SEX = { female: 'Female', male: 'Male', castrated: 'Castrated male' };
const ANIMAL_STATUS = { active: 'Active', sold: 'Sold', deceased: 'Deceased' };
const livestock_ = bundle('livestock', {
    title: 'Livestock',
    sources: ['ICAR animal identification guidelines (ideas)', 'USDA animal disease traceability (ideas)'],
    references: [
        { name: n('livestock', 'species'), summary: 'Livestock species', values: values(SPECIES) },
        { name: n('livestock', 'sex'), summary: 'Sex of an animal', values: values(SEX) },
        { name: n('livestock', 'animal-status'), summary: 'Whether an animal is still on the farm', values: values(ANIMAL_STATUS) }
    ],
    models: [
        { name: herd, summary: 'A herd or flock: its species, where it grazes and how many head',
            purposes: ['herds and flocks', 'head count by herd', 'where the cattle graze'],
            fields: { name: F.str('Name', { required: true }), species: F.code(n('livestock', 'species'), 'Species',
                { required: true }), purpose: F.str('Purpose'), pasture: F.ref(field, 'Pasture'),
                pastureName: F.str('Pasture'), headCount: F.int('Head', { default: 0 }) } },
        { name: animal, summary: 'An animal by its ear tag: breed, sex, birth, weight, parents and status',
            purposes: ['animal records', 'ear tags', 'weights of the herd', 'calves born this year'],
            fields: { tag: F.str('Ear tag', { required: true }), name: F.str('Name'), herd: F.ref(herd, 'Herd'),
                species: F.code(n('livestock', 'species'), 'Species', { required: true }), breed: F.str('Breed'),
                sex: F.code(n('livestock', 'sex'), 'Sex'), birthDate: F.date('Born'),
                weight: F.qty(u('quantity', 'mass-unit'), 'Weight'), dam: F.ref(animal, 'Dam'), sire: F.ref(animal, 'Sire'),
                status: F.code(n('livestock', 'animal-status'), 'Status', { default: 'active' }), soldOn: F.date('Sold'),
                healthCost: money('Health cost', { default: 0,
                    description: 'The sum of the costs of the animal’s health events, kept by the logic' }) } },
        { name: healthEvent, summary: 'Something done for an animal’s health: a vaccination, a treatment or a check',
            purposes: ['animal health records', 'vaccinations given', 'treatments and withdrawal', 'vet visits'],
            fields: { animal: F.ref(animal, 'Animal', { required: true }), animalTag: F.str('Ear tag'),
                date: F.date('Date', { required: true }), by: F.str('By'), cost: money('Cost'), currency: currency(),
                note: F.str('Note') },
            subtypes: {
                vaccination: { summary: 'A vaccine given', fields: { vaccine: F.str('Vaccine'), dose: F.str('Dose') } },
                treatment: { summary: 'A drug given for an illness, with the date its meat and milk are clear',
                    fields: { diagnosis: F.str('Diagnosis'), drug: F.str('Drug'), withdrawalUntil: F.date('Withdrawal until') } },
                checkup: { summary: 'A check of condition or pregnancy',
                    fields: { bodyCondition: F.num('Body condition', { validators: { range: { min: 1, max: 9 } } }),
                        pregnant: F.bool('Pregnant') } } } }
    ],
    data: [
        { binding: 'herds', dataset: n('livestock', 'sample-herds'), model: herd, records: {
            cows: { name: 'Cow-calf herd', species: 'cattle', purpose: 'Beef', pasture: 'hillside', pastureName: 'Hillside',
                headCount: 38 },
            ewes: { name: 'Ewe flock', species: 'sheep', purpose: 'Lamb and wool', pastureName: 'Creek pasture',
                headCount: 64 },
            layers: { name: 'Laying hens', species: 'poultry', purpose: 'Eggs', pastureName: 'Orchard run', headCount: 220 }
        } },
        { binding: 'animals', dataset: n('livestock', 'sample-animals'), model: animal, records: {
            a412: { tag: 'US-412', name: 'Clover', herd: 'cows', species: 'cattle', breed: 'Angus', sex: 'female',
                birthDate: '2021-03-14', weight: { value: 590, unit: 'kilogram' }, status: 'active', healthCost: 38 },
            a518: { tag: 'US-518', herd: 'cows', species: 'cattle', breed: 'Angus', sex: 'female', birthDate: '2026-03-02',
                weight: { value: 255, unit: 'kilogram' }, dam: 'a412', sire: 'a301', status: 'active', healthCost: 4.5 },
            a301: { tag: 'US-301', name: 'Duke', herd: 'cows', species: 'cattle', breed: 'Angus', sex: 'male',
                birthDate: '2019-04-20', weight: { value: 960, unit: 'kilogram' }, status: 'active' },
            a477: { tag: 'US-477', herd: 'cows', species: 'cattle', breed: 'Hereford cross', sex: 'castrated',
                birthDate: '2025-04-11', weight: { value: 540, unit: 'kilogram' }, status: 'sold', soldOn: '2026-11-18' },
            e88: { tag: 'UK-088', name: 'Bramble', herd: 'ewes', species: 'sheep', breed: 'Romney', sex: 'female',
                birthDate: '2023-04-02', weight: { value: 68, unit: 'kilogram' }, status: 'active', healthCost: 1.2 }
        } },
        { binding: 'healthEvents', dataset: n('livestock', 'sample-health-events'), model: healthEvent, records: {
            he1: { subtype: 'vaccination', animal: 'a518', animalTag: 'US-518', date: '2026-11-03', by: 'Dr. Lena Fox',
                vaccine: 'Clostridial 7-way', dose: '2 mL', cost: 4.5, currency: 'usd' },
            he2: { subtype: 'treatment', animal: 'a412', animalTag: 'US-412', date: '2026-11-21', by: 'Dr. Lena Fox',
                diagnosis: 'Foot rot', drug: 'Oxytetracycline', withdrawalUntil: '2026-12-19', cost: 38, currency: 'usd' },
            he3: { subtype: 'checkup', animal: 'a412', animalTag: 'US-412', date: '2026-12-01', by: 'Sam Ortiz',
                bodyCondition: 5, pregnant: true },
            he4: { subtype: 'vaccination', animal: 'e88', animalTag: 'UK-088', date: '2026-11-12', by: 'Sam Ortiz',
                vaccine: 'CDT', dose: '2 mL', cost: 1.2, currency: 'usd' }
        } }
    ],
    logic: [{ name: n('livestock', 'logic'), needs: { animals: { model: animal }, healthEvents: { model: healthEvent } },
        units: rules({
            animalFlow: statusFlow('animals', transitions(['active', 'sold'], { active: ['deceased'] })),
            tagUnique: unique('animals', 'tag', 'animals: the ear tag is taken'),
            soldOn: stampOn('animals', 'sold', 'soldOn'),
            ...datesOrdered('healthEvents', 'date', 'withdrawalUntil'),
            ...sumInto('animals', 'healthCost', 'healthEvents', 'cost', 'animal')
        }) }],
    patterns: [
        { name: n('livestock', 'animal-list'), summary: 'Every animal with its tag, herd, breed, sex and status',
            purposes: ['animal register', 'list of cattle by tag', 'animals sold this year'],
            ...tableScreen({ phone: 2, id: 'animals', title: 'Animals', records: '$.data.animals', add: 'Add animal',
                cols: { tag: 'Ear tag', status: coded('Status', 'status', ANIMAL_STATUS), name: 'Name', breed: 'Breed',
                    sex: coded('Sex', 'sex', SEX), birthDate: 'Born' } }) },
        { name: n('livestock', 'herd-cards'), summary: 'Herds and flocks as cards with their species, pasture and head count',
            purposes: ['herds overview', 'head count per herd', 'which pasture each herd is on'],
            tree: { component: 'panel', _title: 'Herds', children: {
                totals: stats({ head: stat('Head', 322, { format: 'number' }), herds: stat('Herds', 3),
                    treated: stat('In withdrawal', 1) }),
                cards: cardGrid('$.data.herds', { component: 'card', '<-_title': '$row.name', '<-_subtitle': '$row.purpose',
                    children: { terms: terms('$row', { species: codedTerm('Species', SPECIES), pastureName: 'Pasture',
                        headCount: ['Head', { format: 'number' }] }) } })
            } },
            params: { title: str('Herds', ['_title'], 'The heading'),
                herds: path('$.data.herds', ['children.cards.<-records'], 'The herds') },
            slots: {} },
        { name: n('livestock', 'animal-detail'), summary: 'One animal: its record beside its health history',
            purposes: ['animal record card', 'health history of an animal', 'dam and sire'],
            tree: { component: 'panel', '<-_title': '$.data.animals.a412.tag', layout: grid(3), children: {
                about: section('Animal', { terms: terms('$.data.animals.a412', { name: 'Name',
                    species: codedTerm('Species', SPECIES), breed: 'Breed', sex: codedTerm('Sex', SEX), birthDate: 'Born',
                    status: codedTerm('Status', ANIMAL_STATUS), healthCost: ['Health cost', { format: 'currency' }] }) }),
                health: section('Health', {
                    timeline: timeline('Health history', {
                        he2: { title: 'Treated for foot rot', time: 'Nov 21', text: 'Oxytetracycline; withdrawal until Dec 19.',
                            tone: 'warning' },
                        he3: { title: 'Checkup', time: 'Dec 1', text: 'Body condition 5; pregnant.' } }),
                    table: miniTable('$.data.healthEvents', { date: 'Date', subtype: 'Kind', by: ['By', { hideBelow: 'sm' }],
                        note: ['Note', { hideBelow: 'sm' }] }, { where: { animal: 'a412' } }) }, { placement: { span: 2 } })
            } },
            params: { animal: path('$.data.animals.a412', ['children.about.children.terms.<-record'], 'The animal shown') },
            slots: {} },
        { name: n('livestock', 'health-calendar'), summary: 'Vaccinations, treatments and checks on a month calendar',
            purposes: ['herd health calendar', 'vaccinations this month', 'vet visits'],
            tree: { component: 'panel', _title: 'Health calendar', children: {
                calendar: calendar('$.data.healthEvents', 'date', 'animalTag', '2026-11-01') } },
            params: { title: str('Health calendar', ['_title'], 'The heading'),
                events: path('$.data.healthEvents', ['children.calendar.<-records'], 'The health events') },
            slots: {} }
    ]
});

export const bundles = [field_, crop_, livestock_];
