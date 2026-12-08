// The `business` scope (statenet-library.md): running an organization, built on the universal and common bundles.
// Selling and buying (product, pricing, tax, customerRelationship, support, order, shipment, inventory, procurement,
// payment), then money and people (invoice, subscription, accounting, budget, workEffort, project, humanResources,
// payroll, fundraising, marketing).
import { scopeKit, F, values, dated, fitsOf, ALL_FORMS, u, c, PARTY, PLACE, CURRENCY, rules, ok, grid, section,
    terms, options, tableScreen, screen, statusFlow, transitions, datesOrdered, path, str, streamField,
    sumInto } from './kit.mjs';

const { n, bundle } = scopeKit('business');
const product = n('product', 'product');
const customer = n('customer-relationship', 'customer');
const order = n('order', 'order');
const orderItem = n('order', 'order-item');
const payment = n('payment', 'payment');
const invoice = n('invoice', 'invoice');
const supplier = n('procurement', 'supplier');
const inventoryItem = n('inventory', 'inventory-item');
const SMALL = ['soleProprietor', 'smallBusiness'];
const money = (label, o = {}) => F.num(label, { validators: { range: { min: 0 } }, ...o });
const currency = (o = {}) => F.code(CURRENCY, 'Currency', { default: 'usd', ...o });
const percent = (label, o = {}) => F.num(label, { validators: { range: { min: 0, max: 100 } }, ...o });
const cards = { recordgrid: { itemmin: 'calc({size.control.md} * 9)' } };
/** A rule that keeps `target` as an expression of the record whenever one of `fields` changes */
function keep(binding, target, expr, fields, guard) {
    return Object.fromEntries(fields.map((f) => [`${target}On${f[0].toUpperCase()}${f.slice(1)}`, {
        when: { path: `$.data.${binding}.{id}.${f}`, ...(guard ? { if: guard } : {}) },
        do: [{ command: 'set', target: `$.data.${binding}.{id}.${target}`, value: `{{ ${expr} }}` }]
    }]));
}
/** A headline stat */
const stat = (label, value, extra = {}) => ({ component: 'stat', _label: label, value, ...extra });
/** A row of stats that wraps to two columns on a phone */
const stats = (items) => ({ component: 'panel', padding: 'none',
    layout: { type: 'grid', cols: Object.keys(items).length, collapseBelow: 'md', gap: 'md' },
    children: Object.fromEntries(Object.entries(items).map(([k, v]) => [k,
        { component: 'card', children: { stat: v } }])) });
/**
 * A composed model: a read-only join of `sources` (`{ name: [model, dataset, join?] }`, the first the root) whose
 * `fields` are picked (`from`) or computed (`expression`). `binding` is the name an app binds it under
 * (`uses.data.<binding>: { model, scope: 'composed' }`); it is not part of the model
 */
function composed(name, binding, summary, purposes, sources, fields) {
    return { name, binding, summary, purposes,
        composes: Object.fromEntries(Object.entries(sources).map(([source, [model, dataset, join]]) =>
            [source, { model, dataset, ...(join ? { join } : {}) }])),
        fields };
}
/** The exposes list of a composed component from `{ path: 'What it is' }` */
const exposing = (paths) => Object.entries(paths).map(([p, description]) => ({ path: p, description }));

// ---- product
const productFlow = transitions(['draft', 'active', 'discontinued'], { draft: ['discontinued'] });
const product_ = bundle('product', {
    title: 'Products',
    sources: ['Silverston product (ideas)', 'schema.org Product (ideas)', 'GS1 GTIN as an identifier scheme'],
    references: [
        { name: n('product', 'product-category'), summary: 'Categories products are sold under, as a hierarchy',
            values: values({ home: 'Home', furniture: { label: 'Furniture', parent: 'home' },
                lighting: { label: 'Lighting', parent: 'home' }, textiles: { label: 'Textiles', parent: 'home' },
                services: 'Services', giftCards: 'Gift cards' }) },
        { name: n('product', 'feature-type'), summary: 'Kinds of feature a product varies by',
            values: values({ size: 'Size', color: 'Color', material: 'Material', finish: 'Finish' }) },
        { name: n('product', 'count-unit'), summary: 'Units a product is sold in',
            values: values({ each: 'Each', pair: 'Pair', set: 'Set', box: 'Box', hour: 'Hour', metre: 'Metre' }) },
        { name: n('product', 'product-status'), summary: 'Where a product is in its life',
            values: values({ draft: 'Draft', active: 'Active', discontinued: 'Discontinued' }) }
    ],
    models: [
        { name: product, summary: 'Something an organization sells: a good, a service, a digital product or a kit',
            purposes: ['product catalog', 'goods and services we sell', 'price and unit of a product',
                'products by category'],
            fields: { name: F.str('Name', { required: true }), sku: F.str('SKU', { required: true }),
                description: F.str('Description'),
                category: F.code(n('product', 'product-category'), 'Category'),
                unit: F.code(n('product', 'count-unit'), 'Unit', { default: 'each' }), price: money('Price'),
                currency: currency(), status: F.code(n('product', 'product-status'), 'Status', { default: 'draft' }),
                introducedOn: F.date('Introduced'), discontinuedOn: F.date('Discontinued'), media: streamField('Photo') },
            subtypes: {
                good: { summary: 'A physical thing', fields: { weight: F.qty(u('quantity', 'mass-unit'), 'Weight') } },
                service: { summary: 'Work done for a customer',
                    fields: { duration: F.qty(u('quantity', 'time-unit'), 'Duration') } },
                digitalProduct: { summary: 'A download, a license or a gift card',
                    fields: { deliveredBy: F.str('Delivered by') } },
                kit: { summary: 'Products sold together as one, through its bill of materials', fields: {} }
            } },
        { name: n('product', 'enterprise-product'),
            summary: 'A product of an enterprise: its GTIN, lead time and product manager',
            purposes: ['GTIN of a product', 'lead time of a product', 'who manages a product line'],
            extends: product, fits: fitsOf(['enterprise']),
            fields: { gtin: F.str('GTIN', { validators: { pattern: '^[0-9]{8,14}$' } }),
                leadTimeDays: F.int('Lead time (days)', { validators: { range: { min: 0 } } }),
                productManager: F.str('Product manager') } },
        { name: n('product', 'product-category-assignment'), summary: 'A dated category of a product',
            purposes: ['move a product to another category', 'category history of a product'],
            classifies: { of: product, by: n('product', 'product-category') }, fields: {} },
        { name: n('product', 'feature'), summary: 'A feature of a product: its kind and value',
            purposes: ['size and color of a product', 'what a product is made of'],
            fields: { product: F.ref(product, 'Product', { required: true }),
                featureType: F.code(n('product', 'feature-type'), 'Feature', { required: true }),
                value: F.str('Value', { required: true }) } },
        { name: n('product', 'variant'), summary: 'A product that is a variant of another, by the features that differ',
            purposes: ['sizes and colors of a product', 'variant matrix', 'stock keeping units of a product'],
            relates: { from: product, to: product },
            fields: { sku: F.str('SKU'), size: F.str('Size'), color: F.str('Color'), price: money('Price'),
                onHand: F.int('On hand') } },
        { name: n('product', 'component'), summary: 'A product inside another, and how many: a bill of materials',
            purposes: ['bill of materials', 'parts of a kit', 'what a product is made from'],
            relates: { from: product, to: product },
            fields: { label: F.str('Part', { required: true }),
                quantity: F.num('Quantity', { default: 1, validators: { range: { min: 0 } } }),
                parentLine: F.ref(n('product', 'component'), 'Inside') } }
    ],
    lenses: [
        { name: n('product', 'product-to-inventory-item'),
            summary: 'A product as an inventory item: its name and SKU, nothing on hand yet', from: product,
            to: inventoryItem,
            operations: { dropDescription: { op: 'remove', field: 'description' },
                dropCategory: { op: 'remove', field: 'category' }, dropUnit: { op: 'remove', field: 'unit' },
                dropPrice: { op: 'remove', field: 'price' }, dropCurrency: { op: 'remove', field: 'currency' },
                dropStatus: { op: 'remove', field: 'status' }, dropIntroduced: { op: 'remove', field: 'introducedOn' },
                dropDiscontinued: { op: 'remove', field: 'discontinuedOn' },
                dropMedia: { op: 'remove', field: 'media' }, dropSubtype: { op: 'remove', field: 'subtype' },
                nothingOnHand: { op: 'add', field: 'onHand', default: 0 } } },
        { name: n('product', 'product-to-base-price'), summary: 'A product’s price as a base price component',
            from: product, to: n('pricing', 'price-component'),
            operations: { amount: { op: 'rename', field: 'price', to: 'amount' },
                label: { op: 'rename', field: 'name', to: 'label' },
                dropSku: { op: 'remove', field: 'sku' }, dropDescription: { op: 'remove', field: 'description' },
                dropCategory: { op: 'remove', field: 'category' }, dropUnit: { op: 'remove', field: 'unit' },
                dropStatus: { op: 'remove', field: 'status' }, dropIntroduced: { op: 'remove', field: 'introducedOn' },
                dropDiscontinued: { op: 'remove', field: 'discontinuedOn' },
                dropMedia: { op: 'remove', field: 'media' },
                base: { op: 'compute', field: 'subtype', expression: "'basePrice'" } } }
    ],
    data: [
        { binding: 'products', dataset: n('product', 'sample-products'), model: product, records: {
            oakChair: { subtype: 'good', name: 'Oak chair', sku: 'TT-CH-01', category: 'furniture', unit: 'each',
                price: 240, currency: 'usd', status: 'active', introducedOn: '2025-03-01',
                description: 'A solid oak dining chair with a woven seat.' },
            brassLamp: { subtype: 'good', name: 'Brass lamp', sku: 'TT-LA-04', category: 'lighting', unit: 'each',
                price: 129, currency: 'usd', status: 'active', introducedOn: '2025-09-15',
                description: 'A table lamp in brushed brass with a linen shade.' },
            woolRug: { subtype: 'good', name: 'Wool rug', sku: 'TT-RU-02', category: 'textiles', unit: 'each',
                price: 380, currency: 'usd', status: 'active', introducedOn: '2024-11-01',
                description: 'A hand-loomed wool rug, 160 by 230 cm.' },
            diningSet: { subtype: 'kit', name: 'Dining set', sku: 'TT-KT-01', category: 'furniture', unit: 'set',
                price: 1290, currency: 'usd', status: 'active', introducedOn: '2026-02-01',
                description: 'A table and four oak chairs.' },
            roomPlan: { subtype: 'service', name: 'Room planning', sku: 'TT-SV-01', category: 'services',
                unit: 'hour', price: 90, currency: 'usd', status: 'draft',
                description: 'An hour with a designer to plan a room.' },
            giftCard: { subtype: 'digitalProduct', name: 'Gift card', sku: 'TT-GC-50', category: 'giftCards',
                unit: 'each', price: 50, currency: 'usd', status: 'discontinued', introducedOn: '2023-11-01',
                discontinuedOn: '2026-06-30', description: 'A gift card sent by email.' }
        } },
        { binding: 'productVariants', dataset: n('product', 'sample-variants'), model: n('product', 'variant'),
            records: {
            v1: { from: 'woolRug', to: 'woolRug', fromDate: '2024-11-01', sku: 'TT-RU-02-S-SAND', size: '120 × 170',
                color: 'Sand', price: 260, onHand: 8 },
            v2: { from: 'woolRug', to: 'woolRug', fromDate: '2024-11-01', sku: 'TT-RU-02-M-SAND', size: '160 × 230',
                color: 'Sand', price: 380, onHand: 5 },
            v3: { from: 'woolRug', to: 'woolRug', fromDate: '2024-11-01', sku: 'TT-RU-02-M-MOSS', size: '160 × 230',
                color: 'Moss', price: 380, onHand: 2 },
            v4: { from: 'woolRug', to: 'woolRug', fromDate: '2025-04-01', sku: 'TT-RU-02-L-MOSS', size: '200 × 300',
                color: 'Moss', price: 560, onHand: 0 }
        } },
        { binding: 'bomLines', dataset: n('product', 'sample-bill-of-materials'), model: n('product', 'component'),
            records: {
            table: { from: 'diningSet', to: 'diningSet', fromDate: '2026-02-01', label: 'Oak table', quantity: 1 },
            top: { from: 'diningSet', to: 'diningSet', fromDate: '2026-02-01', label: 'Table top', quantity: 1,
                parentLine: 'table' },
            legs: { from: 'diningSet', to: 'diningSet', fromDate: '2026-02-01', label: 'Table legs', quantity: 4,
                parentLine: 'table' },
            chairs: { from: 'diningSet', to: 'oakChair', fromDate: '2026-02-01', label: 'Oak chair', quantity: 4 },
            seat: { from: 'oakChair', to: 'oakChair', fromDate: '2026-02-01', label: 'Woven seat', quantity: 1,
                parentLine: 'chairs' }
        } }
    ],
    logic: [{ name: n('product', 'logic'), needs: { products: { model: product } }, units: rules({
        productFlow: statusFlow('products', productFlow),
        skuUnique: { when: { path: '$.data.products.{id}.sku',
            if: "$trigger && count($.data.products, 'sku', $trigger) > 1" },
            do: [{ command: 'reject', reason: 'products: the SKU is taken' }] },
        discontinuedOn: { when: { path: '$.data.products.{id}.status', is: 'discontinued',
            if: '!$.data.products.{id}.discontinuedOn' },
            do: [{ command: 'set', target: '$.data.products.{id}.discontinuedOn', value: '{{ today() }}' }] }
    }) }],
    components: [{ name: n('product', 'product-tile'), summary: 'A product on a card: its photo, name, category and price',
        category: 'content',
        purposes: ['product tile in a shop grid', 'show a product with its price', 'product card with a photo'],
        tree: { component: 'card', _title: 'Wool rug', _subtitle: 'Textiles', children: {
            price: { component: 'stat', _label: 'Price', format: 'currency', currency: 'USD', value: 380 },
            buy: { component: 'toolbar', align: 'end', children: {
                add: { component: 'button', size: 'sm', variant: 'soft', icon: 'plus', _title: 'Add to bag' } } } } },
        exposes: exposing({ _title: 'The product name', _subtitle: 'The category', 'children.price.value': 'The price',
            'children.price.currency': 'The currency of the price', 'children.buy.children.add._title': 'The button text' }) }],
    patterns: [
        { name: n('product', 'catalog-grid'), summary: 'Products as a grid of cards with their category and price',
            purposes: ['product catalog grid', 'shop front of products', 'browse products by card'],
            tree: { component: 'panel', _title: 'Products',
                children: { grid: { component: 'recordGrid', '<-records': '$.data.products', theme: cards,
                    row: { component: n('product', 'product-tile'), '<-_title': '$row.name',
                        '<-_subtitle': '$row.category', children: { price: { '<-value': '$row.price' } } } } } },
            params: { title: str('Products', ['_title'], 'The heading'),
                products: path('$.data.products', ['children.grid.<-records'], 'The products') },
            slots: {} },
        { name: n('product', 'product-page'),
            summary: 'One product: what it is beside its price, variant and quantity to buy',
            purposes: ['product detail page', 'buy a product', 'pick a size and add to bag'],
            tree: { component: 'panel', '<-_title': '$.data.products.woolRug.name', layout: grid(3), children: {
                about: section('About', {
                    text: { component: 'text', '<-_text': '$.data.products.woolRug.description' },
                    facts: terms('$.data.products.woolRug', { sku: 'SKU', category: 'Category', unit: 'Unit' })
                }, { placement: { span: 2 } }),
                buy: section('Buy', {
                    price: { component: 'stat', _label: 'Price', format: 'currency', currency: 'USD',
                        '<-value': '$.data.products.woolRug.price' },
                    form: { component: 'form', children: {
                        size: { component: 'selectField', _label: 'Size', value: 'v2',
                            options: options({ v1: '120 × 170', v2: '160 × 230', v4: '200 × 300' }) },
                        quantity: { component: 'numberField', _label: 'Quantity', value: 1, min: 1, max: 20 }
                    }, actions: { component: 'toolbar', align: 'end', children: {
                        add: { component: 'button', icon: 'plus', _title: 'Add to bag' } } } }
                })
            } },
            params: { product: path('$.data.products.woolRug', ['children.about.children.facts.<-record'],
                'The product shown') },
            slots: { about: { path: 'children.about.children', description: 'More about the product' } } },
        { name: n('product', 'variant-matrix'), summary: 'The variants of a product by size and color, edited in place',
            purposes: ['edit sizes and colors', 'variant matrix editor', 'price and stock per variant'],
            ...tableScreen({ phone: 2, id: 'variantMatrix', title: 'Variants', records: '$.data.productVariants',
                add: 'Add variant', filter: false,
                cols: { sku: 'SKU', size: ['Size', 'size', { edit: 'text' }], color: ['Color', 'color', { edit: 'text' }],
                    price: ['Price', 'price', { edit: 'number', align: 'end', format: 'number' }],
                    onHand: ['On hand', 'onHand', { align: 'end' }] } }) },
        { name: n('product', 'bill-of-materials'), summary: 'The parts of a kit as a tree, with how many of each',
            purposes: ['bill of materials tree', 'parts of a kit', 'what a product is assembled from'],
            tree: { component: 'panel', _title: 'Bill of materials', layout: grid(3), children: {
                tree: section('Parts', { tree: { component: 'tree', '<-records': '$.data.bomLines',
                    parentField: 'parentLine', labelField: 'label', selectable: 'single',
                    expanded: ['table', 'chairs'] } }),
                detail: section('Part', { terms: terms('$.data.bomLines.legs', { label: 'Part', quantity: 'Quantity' }) },
                    { placement: { span: 2 } })
            } },
            params: { title: str('Bill of materials', ['_title'], 'The heading'),
                lines: path('$.data.bomLines', ['children.tree.children.tree.<-records'], 'The lines, each naming the one it is inside') },
            slots: {} },
        { name: n('product', 'product-list'), summary: 'Every product with its SKU, category, price and status',
            purposes: ['list of products', 'find a product by SKU', 'products by status'],
            ...tableScreen({ phone: 2, id: 'productList', title: 'Products', records: '$.data.products', add: 'New product',
                cols: { name: 'Product', price: ['Price', 'price', { align: 'end', format: 'number' }], sku: 'SKU',
                    category: 'Category', status: 'Status' } }) }
    ]
});

// ---- pricing
const pricing_ = bundle('pricing', {
    title: 'Pricing',
    sources: ['Silverston price components (ideas)'],
    references: [
        { name: n('pricing', 'customer-class'), summary: 'Classes of customer that get their own prices',
            values: values({ retail: 'Retail', trade: 'Trade', wholesale: 'Wholesale' }) }
    ],
    models: [
        { name: n('pricing', 'price-list'), summary: 'A named list of prices in one currency for a time',
            purposes: ['price lists by season', 'prices in another currency'],
            fields: { name: F.str('Name', { required: true }), currency: currency(), ...dated() } },
        { name: n('pricing', 'price-component'),
            summary: 'A base price, discount or surcharge of a product, for a class of customer and quantity',
            purposes: ['price of a product', 'volume discounts', 'trade prices', 'surcharges by region'],
            fields: { label: F.str('Label'), product: F.ref(product, 'Product'),
                priceList: F.ref(n('pricing', 'price-list'), 'Price list'), amount: money('Amount'),
                percent: percent('Percent'), currency: currency(),
                minQuantity: F.int('From quantity', { default: 1, validators: { range: { min: 1 } } }),
                customerClass: F.code(n('pricing', 'customer-class'), 'Customer class'), region: F.str('Region'),
                fromDate: F.date('From'), thruDate: F.date('Thru') },
            subtypes: { basePrice: { summary: 'The price before discounts', fields: {} },
                discount: { summary: 'An amount or percent off', fields: {} },
                surcharge: { summary: 'An amount or percent added', fields: {} } } },
        { name: n('pricing', 'promotion'), summary: 'A code that gives a discount for a time',
            purposes: ['discount codes', 'seasonal promotions'],
            fields: { code: F.str('Code', { required: true, validators: { pattern: '^[A-Z0-9]{3,16}$' } }),
                description: F.str('Description'), percent: percent('Percent off'), ...dated(),
                active: F.bool('Active', { default: false }) } },
        { name: n('pricing', 'price-quote'),
            summary: 'A price worked out for a product, a class of customer and a quantity',
            purposes: ['simulate a price', 'what a customer pays for a quantity'],
            fields: { product: F.ref(product, 'Product'), customerClass: F.code(n('pricing', 'customer-class'),
                'Customer class', { default: 'retail' }), quantity: F.int('Quantity', { default: 1 }),
                unitPrice: money('Unit price'), discountPercent: percent('Discount'), total: money('Total') } }
    ],
    data: [
        { binding: 'priceLists', dataset: n('pricing', 'sample-price-lists'), model: n('pricing', 'price-list'),
            records: { y2026: { name: 'Prices 2026', currency: 'usd', fromDate: '2026-01-01', thruDate: '2026-12-31' },
                eu2026: { name: 'Euro prices 2026', currency: 'eur', fromDate: '2026-01-01' } } },
        { binding: 'priceComponents', dataset: n('pricing', 'sample-price-components'),
            model: n('pricing', 'price-component'), records: {
            pc1: { subtype: 'basePrice', label: 'Oak chair', product: 'oakChair', priceList: 'y2026', amount: 240,
                currency: 'usd', minQuantity: 1, customerClass: 'retail' },
            pc2: { subtype: 'basePrice', label: 'Oak chair, trade', product: 'oakChair', priceList: 'y2026',
                amount: 198, currency: 'usd', minQuantity: 1, customerClass: 'trade' },
            pc3: { subtype: 'discount', label: 'Six or more chairs', product: 'oakChair', priceList: 'y2026',
                percent: 10, currency: 'usd', minQuantity: 6 },
            pc4: { subtype: 'surcharge', label: 'Island delivery', priceList: 'y2026', amount: 35, currency: 'usd',
                minQuantity: 1, region: 'Islands' }
        } },
        { binding: 'promotions', dataset: n('pricing', 'sample-promotions'), model: n('pricing', 'promotion'),
            records: { winter: { code: 'WINTER15', description: '15% off textiles in winter', percent: 15,
                fromDate: '2026-12-01', thruDate: '2027-01-31', active: true },
                welcome: { code: 'WELCOME10', description: '10% off a first order', percent: 10,
                    fromDate: '2026-01-01', active: true } } },
        { binding: 'priceQuotes', dataset: n('pricing', 'sample-price-quotes'), model: n('pricing', 'price-quote'),
            records: { q1: { product: 'oakChair', customerClass: 'trade', quantity: 8, unitPrice: 198,
                discountPercent: 10, total: 1425.6 } } }
    ],
    logic: [{ name: n('pricing', 'logic'),
        needs: { priceQuotes: { model: n('pricing', 'price-quote') }, promotions: { model: n('pricing', 'promotion') } },
        units: {
            'tables.volumeDiscount': {
                inputs: { quantity: { path: '$.data.priceQuotes.{id}.quantity', breaks: [6, 20] } },
                outputs: { discountPercent: '$.data.priceQuotes.{id}.discountPercent' },
                rows: [{ quantity: '<6', discountPercent: 0 }, { quantity: '<20', discountPercent: 10 },
                    { discountPercent: 15 }] },
            ...rules({
                ...keep('priceQuotes', 'total',
                    'round($.data.priceQuotes.{id}.unitPrice * $.data.priceQuotes.{id}.quantity * (100 - $.data.priceQuotes.{id}.discountPercent) / 100, 2)',
                    ['unitPrice', 'quantity', 'discountPercent']),
                ...datesOrdered('promotions')
            })
        } }],
    patterns: [
        { name: n('pricing', 'price-list-grid'), summary: 'The price components of a list, amounts edited in place',
            purposes: ['edit prices', 'price list grid', 'discounts and surcharges in one table'],
            ...tableScreen({ phone: 2, id: 'priceGrid', title: 'Prices 2026', records: '$.data.priceComponents', add: 'Add price',
                cols: { label: 'Price', amount: ['Amount', 'amount', { edit: 'number', align: 'end', format: 'number' }],
                    percent: ['Percent', 'percent', { align: 'end' }], customerClass: 'Class',
                    minQuantity: ['From qty', 'minQuantity', { align: 'end' }] } }) },
        { name: n('pricing', 'promotion-editor'), summary: 'Edit a promotion: its code, discount and dates',
            purposes: ['create a discount code', 'edit a promotion', 'set a sale period'],
            tree: { component: 'panel', _title: 'Promotion', children: { form: { component: 'form', layout: grid(2),
                children: {
                    code: { component: 'textField', _label: 'Code', required: true,
                        '<-value': '$.data.promotions.winter.code' },
                    percent: { component: 'numberField', _label: 'Percent off', min: 0, max: 100,
                        '<-value': '$.data.promotions.winter.percent' },
                    from: { component: 'dateField', _label: 'From', '<-value': '$.data.promotions.winter.fromDate' },
                    thru: { component: 'dateField', _label: 'Thru', '<-value': '$.data.promotions.winter.thruDate' },
                    description: { component: 'textareaField', placement: { span: 2 }, _label: 'Description', rows: 2,
                        '<-value': '$.data.promotions.winter.description' },
                    active: { component: 'switchField', placement: { span: 2 }, _label: 'Active',
                        '<-checked': '$.data.promotions.winter.active' }
                }, actions: ok('Save') } } },
            params: { title: str('Promotion', ['_title'], 'The heading') }, slots: {} },
        { name: n('pricing', 'price-simulator'),
            summary: 'Try a price: a product, class of customer and quantity, and the total it comes to',
            purposes: ['simulate a price', 'what does a customer pay', 'test volume discounts'],
            tree: { component: 'panel', _title: 'Price simulator', layout: grid(2), children: {
                inputs: section('Inputs', { form: { component: 'form', children: {
                    customerClass: { component: 'selectField', _label: 'Customer class',
                        '<-value': '$.data.priceQuotes.q1.customerClass',
                        options: options({ retail: 'Retail', trade: 'Trade', wholesale: 'Wholesale' }) },
                    unitPrice: { component: 'numberField', _label: 'Unit price', format: 'currency', currency: 'USD',
                        '<-value': '$.data.priceQuotes.q1.unitPrice' },
                    quantity: { component: 'numberField', _label: 'Quantity', min: 1,
                        '<-value': '$.data.priceQuotes.q1.quantity' }
                } } }),
                outcome: section('Price', {
                    discount: { component: 'stat', _label: 'Discount', _unit: '%',
                        '<-value': '$.data.priceQuotes.q1.discountPercent' },
                    total: { component: 'stat', _label: 'Total', format: 'currency', currency: 'USD',
                        '<-value': '$.data.priceQuotes.q1.total' }
                })
            } },
            params: { title: str('Price simulator', ['_title'], 'The heading') }, slots: {} }
    ]
});

// ---- tax
const tax_ = bundle('tax', {
    title: 'Tax',
    fits: fitsOf(ALL_FORMS, ['us', 'de']),
    sources: ['Silverston (ideas)'],
    references: [
        { name: n('tax', 'tax-type'), summary: 'Kinds of tax',
            values: values({ salesTax: 'Sales tax', vat: 'VAT', gst: 'GST', withholding: 'Withholding' }) },
        { name: n('tax', 'tax-category'), summary: 'How a product is taxed',
            values: values({ standard: 'Standard', reduced: 'Reduced', zero: 'Zero rated', exempt: 'Exempt' }) },
        { name: n('tax', 'tax-jurisdiction'), summary: 'Places that set tax rates: countries and their states',
            values: values({ us: 'United States', usNy: { label: 'New York', parent: 'us' },
                usCa: { label: 'California', parent: 'us' }, de: 'Germany' }) }
    ],
    models: [
        { name: n('tax', 'tax-rate'), summary: 'The rate of a tax in a jurisdiction for a tax category, for a time',
            purposes: ['sales tax rates', 'VAT rates by category', 'rate in force on a date'],
            fields: { jurisdiction: F.code(n('tax', 'tax-jurisdiction'), 'Jurisdiction', { required: true }),
                taxType: F.code(n('tax', 'tax-type'), 'Tax', { required: true }),
                taxCategory: F.code(n('tax', 'tax-category'), 'Category', { default: 'standard' }),
                rate: percent('Rate (%)', { required: true }), ...dated() } },
        { name: n('tax', 'product-tax-category'), summary: 'The dated tax category of a product',
            purposes: ['reduced rate products', 'tax category of a product'],
            classifies: { of: product, by: n('tax', 'tax-category') }, fields: {} },
        { name: n('tax', 'tax-exemption'), summary: 'A party exempt from a tax rate, with its certificate',
            purposes: ['tax exempt customers', 'exemption certificates'],
            relates: { from: PARTY, to: n('tax', 'tax-rate') },
            fields: { name: F.str('Name'), certificate: F.ref(c('document', 'document'), 'Certificate'),
                certificateNumber: F.str('Certificate number') } },
        { name: n('tax', 'tax-total'), summary: 'Taxable sales and the tax due for a period and tax',
            purposes: ['tax due by quarter', 'tax summary for a return'],
            fields: { period: F.str('Period', { required: true }), taxType: F.code(n('tax', 'tax-type'), 'Tax'),
                rate: percent('Rate (%)'), taxable: money('Taxable'), tax: money('Tax') } }
    ],
    data: [
        { binding: 'taxRates', dataset: n('tax', 'sample-tax-rates'), model: n('tax', 'tax-rate'), records: {
            ny: { jurisdiction: 'usNy', taxType: 'salesTax', taxCategory: 'standard', rate: 4, fromDate: '2005-06-01' },
            ca: { jurisdiction: 'usCa', taxType: 'salesTax', taxCategory: 'standard', rate: 7.25, fromDate: '2017-01-01' },
            deStd: { jurisdiction: 'de', taxType: 'vat', taxCategory: 'standard', rate: 19, fromDate: '2007-01-01' },
            deRed: { jurisdiction: 'de', taxType: 'vat', taxCategory: 'reduced', rate: 7, fromDate: '2007-01-01' }
        } },
        { binding: 'taxExemptions', dataset: n('tax', 'sample-tax-exemptions'), model: n('tax', 'tax-exemption'),
            records: { ex1: { from: 'acme', to: 'ny', fromDate: '2026-01-01', thruDate: '2026-12-31',
                name: 'Acme Corporation', certificateNumber: 'ST-120-4471' } } },
        { binding: 'taxTotals', dataset: n('tax', 'sample-tax-totals'), model: n('tax', 'tax-total'), records: {
            q1: { period: '2026 Q1', taxType: 'salesTax', rate: 4, taxable: 182000, tax: 7280 },
            q2: { period: '2026 Q2', taxType: 'salesTax', rate: 4, taxable: 204500, tax: 8180 },
            q3: { period: '2026 Q3', taxType: 'salesTax', rate: 4, taxable: 196300, tax: 7852 },
            q4: { period: '2026 Q4', taxType: 'salesTax', rate: 4, taxable: 241800, tax: 9672 }
        } }
    ],
    logic: [{ name: n('tax', 'logic'),
        needs: { taxRates: { model: n('tax', 'tax-rate') }, taxTotals: { model: n('tax', 'tax-total') },
            taxExemptions: { model: n('tax', 'tax-exemption') } },
        units: rules({
            ...datesOrdered('taxRates'),
            ...keep('taxTotals', 'tax', 'round($.data.taxTotals.{id}.taxable * $.data.taxTotals.{id}.rate / 100, 2)',
                ['taxable', 'rate']),
            exemptionValid: { when: { path: '$.data.taxExemptions.{id}.certificateNumber', if: '!$trigger' },
                do: [{ command: 'reject', reason: 'taxExemptions: an exemption names its certificate' }] }
        }) }],
    patterns: [
        { name: n('tax', 'rate-table'), summary: 'Tax rates by jurisdiction, tax and category',
            purposes: ['table of tax rates', 'VAT and sales tax rates', 'edit a tax rate'],
            ...tableScreen({ phone: 2, id: 'taxRateTable', title: 'Tax rates', records: '$.data.taxRates', add: 'Add rate',
                cols: { jurisdiction: 'Jurisdiction', rate: ['Rate (%)', 'rate', { align: 'end' }], taxType: 'Tax',
                    taxCategory: 'Category', fromDate: 'From' } }) },
        { name: n('tax', 'tax-summary'), summary: 'Taxable sales and tax due by period, as a chart and a table',
            purposes: ['tax due by quarter', 'tax summary for a return', 'chart of tax by period'],
            tree: { component: 'panel', _title: 'Tax summary', children: {
                chart: { component: 'chart', type: 'bar', _title: 'Tax due', x: 'period', legend: 'none',
                    format: 'currency', currency: 'USD', '<-records': '$.data.taxTotals',
                    series: { tax: { field: 'tax', _label: 'Tax' } } },
                table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.taxTotals', columns: {
                    period: { _title: 'Period', field: 'period', minWidth: '7rem' },
                    taxable: { _title: 'Taxable', field: 'taxable', align: 'end', format: 'number' },
                    tax: { _title: 'Tax', field: 'tax', align: 'end', format: 'number' } } }
            } },
            params: { title: str('Tax summary', ['_title'], 'The heading'),
                totals: path('$.data.taxTotals', ['children.chart.<-records', 'children.table.<-items'],
                    'The totals by period') },
            slots: {} },
        { name: n('tax', 'exemptions'), summary: 'Parties exempt from a tax, with their certificates',
            purposes: ['tax exempt customers', 'exemption certificates on file', 'who does not pay sales tax'],
            ...tableScreen({ phone: 2, id: 'taxExemptionList', title: 'Exemptions', records: '$.data.taxExemptions',
                add: 'Add exemption',
                cols: { name: 'Party', certificateNumber: 'Certificate', fromDate: 'From', thruDate: 'Thru' } }) }
    ]
});

// ---- customerRelationship
const leadFlow = transitions(['new', 'contacted', 'qualified', 'converted'],
    { new: ['disqualified'], contacted: ['disqualified'], qualified: ['disqualified'] });
const opportunityFlow = transitions(['prospecting', 'proposal', 'negotiation', 'won'],
    { prospecting: ['lost'], proposal: ['lost'], negotiation: ['lost', 'proposal'] });
const stageColumns = { prospecting: { _title: 'Prospecting' }, proposal: { _title: 'Proposal' },
    negotiation: { _title: 'Negotiation' }, won: { _title: 'Won' } };
const crm_ = bundle('customerRelationship', {
    title: 'Customers and sales',
    sources: ['Silverston (ideas)'],
    references: [
        { name: n('customer-relationship', 'customer-tier'), summary: 'Tiers of customer',
            values: values({ standard: 'Standard', silver: 'Silver', gold: 'Gold' }) },
        { name: n('customer-relationship', 'lead-source'), summary: 'Where a lead came from',
            values: values({ website: 'Website', referral: 'Referral', event: 'Event', outbound: 'Outbound',
                partner: 'Partner' }) },
        { name: n('customer-relationship', 'lead-status'), summary: 'Where a lead is in its life',
            values: values({ new: 'New', contacted: 'Contacted', qualified: 'Qualified', converted: 'Converted',
                disqualified: 'Disqualified' }) },
        { name: n('customer-relationship', 'opportunity-stage'), summary: 'The stages of a sale',
            values: values({ prospecting: 'Prospecting', proposal: 'Proposal', negotiation: 'Negotiation', won: 'Won',
                lost: 'Lost' }) }
    ],
    models: [
        { name: customer, summary: 'A party in the role of customer: its tier, credit limit and account manager',
            purposes: ['customers and their tiers', 'credit limit of a customer', 'who manages an account'],
            roleOf: PARTY,
            fields: { name: F.str('Name'), tier: F.code(n('customer-relationship', 'customer-tier'), 'Tier',
                { default: 'standard' }), creditLimit: money('Credit limit'), currency: currency(),
                accountManager: F.str('Account manager') } },
        { name: n('customer-relationship', 'prospect'), summary: 'A party in the role of prospect: not buying yet',
            purposes: ['prospects to win', 'organizations we are courting'], roleOf: PARTY,
            fields: { name: F.str('Name'), interest: F.str('Interested in') } },
        { name: n('customer-relationship', 'lead'), summary: 'Someone who may buy: where they came from and how warm',
            purposes: ['leads from the website', 'qualify leads', 'lead score'],
            fields: { name: F.str('Name', { required: true }), company: F.str('Company'), email: F.str('Email'),
                source: F.code(n('customer-relationship', 'lead-source'), 'Source'),
                score: F.int('Score', { validators: { range: { min: 0, max: 100 } } }),
                status: F.code(n('customer-relationship', 'lead-status'), 'Status', { default: 'new' }) } },
        { name: n('customer-relationship', 'opportunity'), summary: 'A sale being worked on: its value, stage and odds',
            purposes: ['sales pipeline', 'deals by stage', 'forecast of sales', 'expected close dates'],
            fields: { name: F.str('Name', { required: true }), customer: F.ref(customer, 'Customer'),
                customerName: F.str('Customer name'), amount: money('Amount'), currency: currency(),
                stage: F.code(n('customer-relationship', 'opportunity-stage'), 'Stage', { default: 'prospecting' }),
                probability: percent('Probability (%)'), expectedClose: F.date('Expected close'),
                weighted: money('Weighted value') } },
        { name: n('customer-relationship', 'pipeline-stage'), summary: 'How many deals are in a stage and what they are worth',
            purposes: ['sales funnel', 'pipeline value by stage'],
            fields: { stage: F.str('Stage', { required: true }), deals: F.int('Deals'), value: money('Value') } },
        composed(n('customer-relationship', 'deal-summary'), 'dealSummaries',
            'A deal with its customer’s name, tier and account manager, read-only for views',
            ['deals with their customer', 'pipeline by customer tier', 'who manages each deal'],
            { deal: [n('customer-relationship', 'opportunity'), n('customer-relationship', 'sample-opportunities')],
                customer: [customer, n('customer-relationship', 'sample-customers'), 'deal.customer'] },
            { name: F.str('Deal', { from: 'deal.name' }), customerName: F.str('Customer', { from: 'customer.name' }),
                tier: F.code(n('customer-relationship', 'customer-tier'), 'Tier', { from: 'customer.tier' }),
                accountManager: F.str('Account manager', { from: 'customer.accountManager' }),
                amount: F.num('Amount', { from: 'deal.amount' }),
                stage: F.code(n('customer-relationship', 'opportunity-stage'), 'Stage', { from: 'deal.stage' }),
                weighted: F.num('Weighted value', { from: 'deal.weighted' }),
                expectedClose: F.date('Expected close', { from: 'deal.expectedClose' }) })
    ],
    lenses: [{ name: n('customer-relationship', 'lead-to-customer'),
        summary: 'A converted lead as a customer: its company named as the player, at the standard tier',
        from: n('customer-relationship', 'lead'), to: customer,
        operations: { player: { op: 'rename', field: 'company', to: 'player' },
            dropEmail: { op: 'remove', field: 'email' }, dropSource: { op: 'remove', field: 'source' },
            dropScore: { op: 'remove', field: 'score' }, dropStatus: { op: 'remove', field: 'status' },
            since: { op: 'add', field: 'fromDate', default: '2026-01-01' },
            standard: { op: 'add', field: 'tier', default: 'standard' } } }],
    data: [
        { binding: 'customerParties', dataset: n('customer-relationship', 'sample-parties'), model: PARTY, records: {
            globex: { subtype: 'organization', legalName: 'Globex', displayName: 'Globex', organizationForm: 'company' },
            initech: { subtype: 'organization', legalName: 'Initech', displayName: 'Initech', organizationForm: 'company' }
        } },
        { binding: 'customers', dataset: n('customer-relationship', 'sample-customers'), model: customer, records: {
            acme: { player: 'acme', fromDate: '2021-04-01', name: 'Acme Corporation', tier: 'gold', creditLimit: 50000,
                currency: 'usd', accountManager: 'Ben Okafor' },
            globex: { player: 'globex', fromDate: '2023-09-15', name: 'Globex', tier: 'silver', creditLimit: 20000,
                currency: 'usd', accountManager: 'Ben Okafor' },
            initech: { player: 'initech', fromDate: '2025-02-01', name: 'Initech', tier: 'standard',
                creditLimit: 5000, currency: 'eur', accountManager: 'Ana Ruiz' }
        } },
        { binding: 'leads', dataset: n('customer-relationship', 'sample-leads'), model: n('customer-relationship', 'lead'),
            records: {
            l1: { name: 'Maya Chen', company: 'Northwind Cafés', email: 'maya@example.com', source: 'website', score: 72,
                status: 'qualified' },
            l2: { name: 'Tom Berger', company: 'Berger Bau', email: 'tom@example.com', source: 'event', score: 40,
                status: 'contacted' },
            l3: { name: 'Lena Fox', company: 'Fox Studio', email: 'lena@example.com', source: 'referral', score: 15,
                status: 'new' }
        } },
        { binding: 'opportunities', dataset: n('customer-relationship', 'sample-opportunities'),
            model: n('customer-relationship', 'opportunity'), records: {
            o1: { name: 'Office refit', customer: 'acme', customerName: 'Acme Corporation', amount: 84000,
                currency: 'usd', stage: 'negotiation', probability: 70, expectedClose: '2026-12-18', weighted: 58800 },
            o2: { name: 'Lobby furniture', customer: 'globex', customerName: 'Globex', amount: 26000, currency: 'usd',
                stage: 'proposal', probability: 40, expectedClose: '2027-01-30', weighted: 10400 },
            o3: { name: 'Café chairs', customerName: 'Northwind Cafés', amount: 9600, currency: 'usd',
                stage: 'prospecting', probability: 20, expectedClose: '2027-02-28', weighted: 1920 },
            o4: { name: 'Meeting rooms', customer: 'initech', customerName: 'Initech', amount: 31000, currency: 'eur',
                stage: 'won', probability: 100, expectedClose: '2026-11-20', weighted: 31000 }
        } },
        { binding: 'pipelineStages', dataset: n('customer-relationship', 'sample-pipeline'),
            model: n('customer-relationship', 'pipeline-stage'), records: {
            prospecting: { stage: 'Prospecting', deals: 14, value: 212000 },
            proposal: { stage: 'Proposal', deals: 8, value: 146000 },
            negotiation: { stage: 'Negotiation', deals: 4, value: 98000 },
            won: { stage: 'Won', deals: 3, value: 61000 }
        } }
    ],
    logic: [{ name: n('customer-relationship', 'logic'),
        needs: { leads: { model: n('customer-relationship', 'lead') },
            opportunities: { model: n('customer-relationship', 'opportunity') } },
        units: rules({
            leadFlow: statusFlow('leads', leadFlow),
            opportunityFlow: statusFlow('opportunities', opportunityFlow, 'stage'),
            ...keep('opportunities', 'weighted',
                'round(coalesce($.data.opportunities.{id}.amount, 0) * coalesce($.data.opportunities.{id}.probability, 0) / 100, 2)',
                ['amount', 'probability']),
            wonIsCertain: { when: { path: '$.data.opportunities.{id}.stage', is: 'won' },
                do: [{ command: 'set', target: '$.data.opportunities.{id}.probability', value: 100 }] },
            lostIsNothing: { when: { path: '$.data.opportunities.{id}.stage', is: 'lost' },
                do: [{ command: 'set', target: '$.data.opportunities.{id}.probability', value: 0 }] }
        }) }],
    components: [
        { name: n('customer-relationship', 'deal-card'), summary: 'A deal on a small card: its name, customer and amount',
            category: 'content',
            purposes: ['deal card on a pipeline board', 'show an opportunity and its value', 'sales deal at a glance'],
            tree: { component: 'card', padding: 'sm', _title: 'Office refit', _subtitle: 'Acme Corporation', children: {
                amount: { component: 'stat', size: 'sm', _label: 'Amount', format: 'currency', currency: 'USD',
                    value: 84000 } } },
            exposes: exposing({ _title: 'The deal name', _subtitle: 'The customer', 'children.amount.value': 'The amount',
                'children.amount.currency': 'The currency of the amount' }) },
        { name: n('customer-relationship', 'customer-card'),
            summary: 'A customer on a card: name, tier, account manager and credit limit', category: 'content',
            purposes: ['customer card', 'account summary of a customer', 'tier and account manager at a glance'],
            tree: { component: 'card', _title: 'Acme Corporation', _subtitle: 'Ben Okafor', children: {
                tier: { component: 'badge', variant: 'soft', tone: 'accent', _text: 'Gold' },
                credit: { component: 'stat', _label: 'Credit limit', format: 'currency', currency: 'USD', value: 50000 } } },
            exposes: exposing({ _title: 'The customer name', _subtitle: 'The account manager',
                'children.tier._text': 'The tier', 'children.credit.value': 'The credit limit' }) }
    ],
    patterns: [
        { name: n('customer-relationship', 'pipeline-board'), summary: 'Deals in a column per stage, moved by drag',
            purposes: ['sales pipeline board', 'move deals between stages', 'kanban of opportunities'],
            tree: { component: 'panel', _title: 'Pipeline', children: {
                board: { component: 'board', '<-records': '$.data.opportunities', columnField: 'stage',
                    labelField: 'name', columns: stageColumns,
                    card: { component: n('customer-relationship', 'deal-card'), '<-_title': '$row.name',
                        '<-_subtitle': '$row.customerName', children: { amount: { '<-value': '$row.amount' } } } } } },
            params: { title: str('Pipeline', ['_title'], 'The heading'),
                deals: path('$.data.opportunities', ['children.board.<-records'], 'The opportunities') },
            slots: {} },
        { name: n('customer-relationship', 'customer-overview'),
            summary: 'One customer: their details beside their deals and leads in tabs',
            purposes: ['customer overview', 'everything about a customer', 'account page'],
            tree: { component: 'panel', '<-_title': '$.data.customers.acme.name', layout: grid(3), children: {
                details: section('Account', { terms: terms('$.data.customers.acme', { tier: 'Tier',
                    creditLimit: ['Credit limit', { format: 'number' }], accountManager: 'Account manager',
                    fromDate: 'Customer since' }) }),
                tabs: { component: 'tabs', placement: { span: 2 }, active: 'deals', children: {
                    deals: { component: 'table', stackBelow: 'sm', placement: { _tab: 'Deals' }, '<-items': '$.data.opportunities',
                        where: { customer: 'acme' }, columns: { name: { _title: 'Deal', field: 'name', minWidth: '7.5rem' },
                            amount: { _title: 'Amount', field: 'amount', align: 'end', format: 'number' },
                            stage: { _title: 'Stage', field: 'stage', hideBelow: 'sm' } } },
                    leads: { component: 'table', stackBelow: 'sm', placement: { _tab: 'Leads' }, '<-items': '$.data.leads',
                        columns: { name: { _title: 'Lead', field: 'name', minWidth: '7.5rem' },
                            status: { _title: 'Status', field: 'status' } } }
                } }
            } },
            params: { customer: path('$.data.customers.acme', ['children.details.children.terms.<-record'],
                'The customer shown') },
            slots: { tabs: { path: 'children.tabs.children', description: 'More tabs: orders, invoices, messages' } } },
        { name: n('customer-relationship', 'funnel-chart'), summary: 'Deals and their value by stage, as a funnel of bars',
            purposes: ['sales funnel chart', 'pipeline value by stage', 'how many deals in each stage'],
            tree: { component: 'panel', _title: 'Sales funnel', children: {
                totals: stats({ deals: stat('Open deals', 26), value: stat('Pipeline', 456000,
                    { format: 'currency', currency: 'USD' }), won: stat('Won this quarter', 61000,
                    { format: 'currency', currency: 'USD', trend: 'up', delta: 12 }) }),
                chart: { component: 'chart', type: 'bar', _title: 'Value by stage', x: 'stage', legend: 'none',
                    format: 'currency', currency: 'USD', '<-records': '$.data.pipelineStages',
                    series: { value: { field: 'value', _label: 'Value' } } }
            } },
            params: { title: str('Sales funnel', ['_title'], 'The heading'),
                stages: path('$.data.pipelineStages', ['children.chart.<-records'], 'The totals by stage') },
            slots: {} },
        { name: n('customer-relationship', 'lead-list'), summary: 'Every lead with its company, source, score and status',
            purposes: ['list of leads', 'qualify leads', 'leads by source'],
            ...tableScreen({ phone: 2, id: 'leadList', title: 'Leads', records: '$.data.leads', add: 'Add lead',
                cols: { name: 'Name', status: 'Status', company: 'Company', source: 'Source',
                    score: ['Score', 'score', { align: 'end' }] } }) }
    ]
});

// ---- support
const caseFlow = transitions(['new', 'open', 'pending', 'resolved', 'closed'],
    { pending: ['open'], resolved: ['open'], closed: ['open'], new: ['closed'] });
const feedbackFlow = transitions(['new', 'triaged', 'planned', 'done'], { new: ['declined'], triaged: ['declined'] });
const support_ = bundle('support', {
    title: 'Support and feedback',
    sources: ['Silverston communication events (ideas)'],
    references: [
        { name: n('support', 'case-priority'), summary: 'How urgent a case is',
            values: values({ low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' }) },
        { name: n('support', 'case-category'), summary: 'What a case is about',
            values: values({ billing: 'Billing', technical: 'Technical', account: 'Account', delivery: 'Delivery',
                other: 'Other' }) },
        { name: n('support', 'case-status'), summary: 'Where a case is in its life',
            values: values({ new: 'New', open: 'Open', pending: 'Waiting on customer', resolved: 'Resolved',
                closed: 'Closed' }) },
        { name: n('support', 'feedback-status'), summary: 'Where a piece of feedback is in its life',
            values: values({ new: 'New', triaged: 'Triaged', planned: 'Planned', done: 'Done', declined: 'Declined' }) }
    ],
    models: [
        { name: n('support', 'support-case'), summary: 'A customer’s question or problem: its priority, owner and status',
            purposes: ['support tickets', 'help desk queue', 'cases by priority', 'service level breaches'],
            fields: { number: F.str('Number', { required: true }), subject: F.str('Subject', { required: true }),
                customer: F.ref(customer, 'Customer'), customerName: F.str('Customer name'),
                priority: F.code(n('support', 'case-priority'), 'Priority', { default: 'normal' }),
                category: F.code(n('support', 'case-category'), 'Category', { default: 'other' }),
                channel: F.code(c('communication', 'channel'), 'Channel', { default: 'email' }),
                assignee: F.str('Assignee'), status: F.code(n('support', 'case-status'), 'Status', { default: 'new' }),
                openedAt: F.dt('Opened'), dueBy: F.dt('Due by'),
                slaBreached: F.bool('Past its service level', { default: false }) } },
        { name: n('support', 'case-update'), summary: 'A reply or note on a case, public or internal',
            purposes: ['conversation on a ticket', 'internal notes on a case'],
            fields: { case: F.ref(n('support', 'support-case'), 'Case', { required: true }),
                author: F.str('Author', { required: true }), text: F.str('Text', { required: true }),
                at: F.dt('At', { required: true }), public: F.bool('Seen by the customer', { default: true }) } },
        { name: n('support', 'feedback'), summary: 'A bug, idea, comment or question about an app, from its user',
            purposes: ['report a bug', 'suggest an idea', 'feedback on a screen', 'triage feedback'],
            fields: { text: F.str('Text', { required: true }), app: F.str('App'), screen: F.str('Screen'),
                screenshot: streamField('Screenshot'), reporter: F.str('Reporter'),
                status: F.code(n('support', 'feedback-status'), 'Status', { default: 'new' }), votes: F.int('Votes') },
            subtypes: { bug: { summary: 'Something that does not work',
                fields: { steps: F.str('Steps to reproduce') } },
                idea: { summary: 'Something to add or change', fields: {} },
                comment: { summary: 'A remark', fields: {} }, question: { summary: 'Something to answer', fields: {} } } },
        { name: n('support', 'support-total'), summary: 'Cases opened and resolved on a day',
            purposes: ['support volume by day', 'service level dashboard'],
            fields: { day: F.str('Day', { required: true }), opened: F.int('Opened'), resolved: F.int('Resolved') } },
        composed(n('support', 'case-summary'), 'caseSummaries',
            'A support case with its customer’s name, tier and account manager, read-only for views',
            ['cases with their customer', 'cases of gold customers', 'who to tell about a case'],
            { case: [n('support', 'support-case'), n('support', 'sample-cases')],
                customer: [customer, n('customer-relationship', 'sample-customers'), 'case.customer'] },
            { number: F.str('Number', { from: 'case.number' }), subject: F.str('Subject', { from: 'case.subject' }),
                customerName: F.str('Customer', { from: 'customer.name' }),
                tier: F.code(n('customer-relationship', 'customer-tier'), 'Tier', { from: 'customer.tier' }),
                accountManager: F.str('Account manager', { from: 'customer.accountManager' }),
                priority: F.code(n('support', 'case-priority'), 'Priority', { from: 'case.priority' }),
                status: F.code(n('support', 'case-status'), 'Status', { from: 'case.status' }),
                assignee: F.str('Assignee', { from: 'case.assignee' }),
                slaBreached: F.bool('Past its service level', { from: 'case.slaBreached' }) })
    ],
    data: [
        { binding: 'supportCases', dataset: n('support', 'sample-cases'), model: n('support', 'support-case'), records: {
            c1: { number: 'CS-1042', subject: 'Chair arrived damaged', customer: 'acme', customerName: 'Acme Corporation',
                priority: 'high', category: 'delivery', channel: 'email', assignee: 'Chen Li', status: 'open',
                openedAt: '2026-11-27T10:12:00Z', dueBy: '2026-11-28T10:12:00Z', slaBreached: true },
            c2: { number: 'CS-1043', subject: 'Invoice shows the wrong address', customer: 'globex',
                customerName: 'Globex', priority: 'normal', category: 'billing', channel: 'phone',
                assignee: 'Ana Ruiz', status: 'pending', openedAt: '2026-11-28T14:40:00Z',
                dueBy: '2026-12-01T14:40:00Z', slaBreached: false },
            c3: { number: 'CS-1044', subject: 'Cannot sign in', customerName: 'Fox Studio', priority: 'urgent',
                category: 'account', channel: 'chat', status: 'new', openedAt: '2026-11-30T08:05:00Z',
                dueBy: '2026-11-30T12:05:00Z', slaBreached: false },
            c4: { number: 'CS-1039', subject: 'Lamp shade colour', customer: 'initech', customerName: 'Initech',
                priority: 'low', category: 'other', channel: 'email', assignee: 'Chen Li', status: 'resolved',
                openedAt: '2026-11-20T09:00:00Z', dueBy: '2026-11-25T09:00:00Z', slaBreached: false }
        } },
        { binding: 'caseUpdates', dataset: n('support', 'sample-case-updates'), model: n('support', 'case-update'),
            records: {
            u1: { case: 'c1', author: 'Acme Corporation', text: 'Two of the six chairs have a cracked leg.',
                at: '2026-11-27T10:12:00Z', public: true },
            u2: { case: 'c1', author: 'Chen Li', text: 'Asked the carrier for the delivery photos.',
                at: '2026-11-27T11:30:00Z', public: false },
            u3: { case: 'c1', author: 'Chen Li', text: 'Two new chairs ship tomorrow. Sorry for the trouble.',
                at: '2026-11-28T09:05:00Z', public: true }
        } },
        { binding: 'feedbackItems', dataset: n('support', 'sample-feedback'), model: n('support', 'feedback'), records: {
            f1: { subtype: 'bug', text: 'The total does not update after removing an item.', app: 'Store',
                screen: 'bag', reporter: 'Maya Chen', status: 'triaged', steps: 'Add two items, remove one.' },
            f2: { subtype: 'idea', text: 'Let me save a bag for later.', app: 'Store', screen: 'bag',
                reporter: 'Tom Berger', status: 'planned', votes: 12 },
            f3: { subtype: 'question', text: 'Can I pay by invoice?', app: 'Store', screen: 'checkout',
                reporter: 'Lena Fox', status: 'new' }
        } },
        { binding: 'supportTotals', dataset: n('support', 'sample-support-totals'), model: n('support', 'support-total'),
            records: { d24: { day: 'Nov 24', opened: 18, resolved: 15 }, d25: { day: 'Nov 25', opened: 22, resolved: 20 },
                d26: { day: 'Nov 26', opened: 15, resolved: 19 }, d27: { day: 'Nov 27', opened: 27, resolved: 21 },
                d28: { day: 'Nov 28', opened: 19, resolved: 24 } } }
    ],
    logic: [{ name: n('support', 'logic'),
        needs: { supportCases: { model: n('support', 'support-case') }, feedbackItems: { model: n('support', 'feedback') } },
        units: rules({
            caseFlow: statusFlow('supportCases', caseFlow),
            feedbackFlow: statusFlow('feedbackItems', feedbackFlow),
            urgentNeedsAssignee: { when: { path: '$.data.supportCases.{id}.status', is: 'open',
                if: "$.data.supportCases.{id}.priority === 'urgent' && !$.data.supportCases.{id}.assignee" },
                do: [{ command: 'reject', reason: 'supportCases: an urgent case is opened with an assignee' }] },
            slaBreach: { when: { path: '$.data.supportCases.{id}.dueBy' },
                do: [{ command: 'set', target: '$.data.supportCases.{id}.slaBreached',
                    value: "{{ $trigger < now() && $.data.supportCases.{id}.status !isin ['resolved', 'closed'] }}" }] }
        }) }],
    components: [{ name: n('support', 'case-card'),
        summary: 'A support case on a card: number and subject, its priority and who has it', category: 'content',
        purposes: ['ticket card', 'support case at a glance', 'case priority and assignee'],
        tree: { component: 'card', padding: 'sm', _title: 'Chair arrived damaged', _subtitle: 'CS-1042 · Acme Corporation',
            children: { badges: { component: 'panel', padding: 'none', layout: { type: 'row', gap: 'sm' }, children: {
                priority: { component: 'badge', tone: 'danger', _text: 'High' },
                status: { component: 'badge', tone: 'info', _text: 'Open' } } },
                assignee: { component: 'text', muted: true, _text: 'Chen Li' } } },
        exposes: exposing({ _title: 'The subject', _subtitle: 'The number and customer',
            'children.badges.children.priority._text': 'The priority', 'children.badges.children.priority.tone': 'The color of the priority',
            'children.badges.children.status._text': 'The status', 'children.assignee._text': 'Who has the case' }) }],
    patterns: [
        { name: n('support', 'case-queue'), summary: 'Open cases with their priority, customer, owner and status',
            purposes: ['support queue', 'tickets to work on', 'cases by priority'],
            ...tableScreen({ phone: 2, id: 'caseQueue', title: 'Cases', records: '$.data.supportCases', add: 'New case',
                cols: { subject: 'Subject', priority: 'Priority', number: 'Number', customerName: 'Customer',
                    assignee: 'Assignee', status: 'Status' } }) },
        { name: n('support', 'case-thread'), summary: 'One case: its conversation as a timeline beside its details',
            purposes: ['work on a ticket', 'conversation of a case', 'reply to a customer'],
            tree: { component: 'panel', '<-_title': '$.data.supportCases.c1.subject', layout: grid(3), children: {
                thread: section('Conversation', {
                    timeline: { component: 'timeline', _label: 'Conversation', entries: {
                        u1: { title: 'Acme Corporation', time: 'Nov 27, 10:12', text: 'Two of the six chairs have a cracked leg.' },
                        u2: { title: 'Chen Li (internal)', time: 'Nov 27, 11:30', tone: 'warning',
                            text: 'Asked the carrier for the delivery photos.' },
                        u3: { title: 'Chen Li', time: 'Nov 28, 09:05', tone: 'accent',
                            text: 'Two new chairs ship tomorrow. Sorry for the trouble.' } } },
                    reply: { component: 'form', children: {
                        text: { component: 'textareaField', _label: 'Reply', rows: 3 } },
                        actions: ok('Send reply') }
                }, { placement: { span: 2 } }),
                details: section('Case', { terms: terms('$.data.supportCases.c1', { number: 'Number',
                    customerName: 'Customer', priority: 'Priority', status: 'Status', assignee: 'Assignee' }) })
            } },
            params: { supportCase: path('$.data.supportCases.c1', ['children.details.children.terms.<-record'],
                'The case shown') },
            slots: {} },
        { name: n('support', 'sla-dashboard'), summary: 'Cases open, past their service level and resolved, by day',
            purposes: ['service level dashboard', 'support volume', 'cases past due'],
            tree: { component: 'panel', _title: 'Service levels', children: {
                totals: stats({ open: stat('Open', 31), breached: stat('Past due', 4, { trend: 'down', delta: -2 }),
                    resolved: stat('Resolved today', 24, { trend: 'up', delta: 5 }) }),
                chart: { component: 'chart', type: 'line', _title: 'Opened and resolved', x: 'day',
                    '<-records': '$.data.supportTotals', series: { opened: { field: 'opened', _label: 'Opened' },
                        resolved: { field: 'resolved', _label: 'Resolved' } } }
            } },
            params: { title: str('Service levels', ['_title'], 'The heading'),
                totals: path('$.data.supportTotals', ['children.chart.<-records'], 'The totals by day') },
            slots: {} },
        { name: n('support', 'feedback-form'), summary: 'Tell us what happened: the kind of feedback, the text and a screenshot',
            purposes: ['report a bug', 'send feedback', 'suggest an idea'],
            tree: { component: 'panel', _title: 'Send feedback', children: { form: { component: 'form', children: {
                kind: { component: 'radioField', _label: 'What is it?', value: 'bug',
                    options: options({ bug: 'Something is broken', idea: 'An idea', question: 'A question' }) },
                text: { component: 'textareaField', _label: 'What happened?', rows: 4, required: true },
                screenshot: { component: 'fileField', _label: 'Screenshot', accept: ['image/*'], maxFiles: 1 }
            }, actions: ok('Send') } } },
            params: { title: str('Send feedback', ['_title'], 'The heading') }, slots: {} },
        { name: n('support', 'feedback-board'), summary: 'Feedback in a column per status, from new to done',
            purposes: ['triage feedback', 'plan ideas', 'bugs reported by users'],
            tree: { component: 'panel', _title: 'Feedback', children: {
                board: { component: 'board', '<-records': '$.data.feedbackItems', columnField: 'status',
                    labelField: 'text', columns: { new: { _title: 'New' }, triaged: { _title: 'Triaged' },
                        planned: { _title: 'Planned' }, done: { _title: 'Done' } },
                    card: { component: 'card', padding: 'sm', '<-_title': '$row.text', '<-_subtitle': '$row.reporter' } } } },
            params: { title: str('Feedback', ['_title'], 'The heading'),
                feedback: path('$.data.feedbackItems', ['children.board.<-records'], 'The feedback') },
            slots: {} }
    ]
});

// ---- order
const salesFlow = transitions(['draft', 'placed', 'paid', 'packed', 'shipped', 'delivered'],
    { draft: ['cancelled'], placed: ['cancelled'], paid: ['cancelled'], delivered: ['returned'] });
const purchaseFlow = transitions(['draft', 'approved', 'sent', 'received'], { draft: ['cancelled'], sent: ['cancelled'] });
const orderStatusColumns = { placed: { _title: 'Placed' }, paid: { _title: 'Paid' },
    shipped: { _title: 'Shipped' }, delivered: { _title: 'Delivered' } };
const order_ = bundle('order', {
    title: 'Orders',
    sources: ['Silverston order (ideas)', 'schema.org Order (ideas)'],
    references: [
        { name: n('order', 'order-status'), summary: 'Where a sales or purchase order is in its life',
            values: values({ draft: 'Draft', placed: 'Placed', paid: 'Paid', packed: 'Packed', shipped: 'Shipped',
                delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned', approved: 'Approved',
                sent: 'Sent', received: 'Received' }) },
        { name: n('order', 'adjustment-type'), summary: 'What changes an order’s total besides its lines',
            values: values({ discount: 'Discount', tax: 'Tax', shipping: 'Shipping', fee: 'Fee' }) },
        { name: n('order', 'order-role-type'), summary: 'The parts parties play in an order',
            values: values({ placedBy: 'Placed by', billTo: 'Bill to', shipTo: 'Ship to', approver: 'Approver' }) },
        { name: n('order', 'return-status'), summary: 'Where a return is in its life',
            values: values({ requested: 'Requested', approved: 'Approved', received: 'Received', refunded: 'Refunded',
                rejected: 'Rejected' }) }
    ],
    models: [
        { name: order, summary: 'An order for goods or services: a sales order from a customer or a purchase order to a supplier',
            purposes: ['customer orders', 'purchase orders', 'orders by status', 'order totals'],
            fields: { number: F.str('Number', { required: true }), placedAt: F.dt('Placed'),
                partyName: F.str('Customer or supplier'), currency: currency(),
                status: F.code(n('order', 'order-status'), 'Status', { default: 'draft' }),
                itemCount: F.int('Items', { default: 0 }), subtotal: money('Subtotal'),
                adjustments: F.num('Adjustments'), total: money('Total') },
            subtypes: { salesOrder: { summary: 'An order a customer places', fields: {
                shipTo: F.str('Ship to') } },
            purchaseOrder: { summary: 'An order placed with a supplier', fields: {
                supplier: F.ref(supplier, 'Supplier') } } } },
        { name: n('order', 'enterprise-order'), summary: 'An order of an enterprise: approval, back orders and a cost center',
            purposes: ['orders needing approval', 'back orders', 'orders by cost center'],
            extends: order, fits: fitsOf(['enterprise', 'government']),
            fields: { approvalRequired: F.bool('Needs approval', { default: false }), approver: F.str('Approver'),
                backOrdered: F.bool('Back ordered', { default: false }), costCenter: F.str('Cost center') } },
        { name: orderItem, summary: 'A line of an order: a product, how many and at what price',
            purposes: ['lines of an order', 'what was ordered', 'bag contents'],
            fields: { order: F.ref(order, 'Order', { required: true }), product: F.ref(product, 'Product'),
                description: F.str('Description', { required: true }),
                quantity: F.num('Quantity', { default: 1, validators: { range: { min: 0 } } }),
                unitPrice: money('Unit price'), lineTotal: money('Line total') } },
        { name: n('order', 'adjustment'), summary: 'A discount, tax, shipping charge or fee on an order',
            purposes: ['discounts on an order', 'shipping and tax of an order'],
            fields: { order: F.ref(order, 'Order', { required: true }),
                kind: F.code(n('order', 'adjustment-type'), 'Kind', { required: true }), amount: F.num('Amount'),
                note: F.str('Note') } },
        { name: n('order', 'order-role'), summary: 'A party in a part of an order: who placed it, pays or receives it',
            purposes: ['bill to and ship to', 'who approved an order'], relates: { from: PARTY, to: order },
            fields: { role: F.code(n('order', 'order-role-type'), 'Role', { required: true }) } },
        { name: n('order', 'return-request'), summary: 'A customer’s request to send items back, and why',
            purposes: ['return an item', 'returns to approve', 'refunds for returns'],
            fields: { order: F.ref(order, 'Order', { required: true }), item: F.ref(orderItem, 'Item'),
                quantity: F.int('Quantity', { default: 1 }), reason: F.str('Reason', { required: true }),
                status: F.code(n('order', 'return-status'), 'Status', { default: 'requested' }) } },
        composed(n('order', 'order-line'), 'orderLines',
            'An order line with its order’s number, party and status and its product’s SKU and category, read-only for views',
            ['order lines with their order', 'what was sold by category', 'lines of open orders'],
            { line: [orderItem, n('order', 'sample-order-items')],
                order: [order, n('order', 'sample-orders'), 'line.order'],
                product: [product, n('product', 'sample-products'), 'line.product'] },
            { orderNumber: F.str('Order', { from: 'order.number' }), partyName: F.str('Customer', { from: 'order.partyName' }),
                status: F.code(n('order', 'order-status'), 'Status', { from: 'order.status' }),
                description: F.str('Item', { from: 'line.description' }), sku: F.str('SKU', { from: 'product.sku' }),
                category: F.code(n('product', 'product-category'), 'Category', { from: 'product.category' }),
                quantity: F.num('Quantity', { from: 'line.quantity' }), lineTotal: F.num('Line total', { from: 'line.lineTotal' }),
                share: F.num('Share of the order (%)',
                    { expression: '$.order.subtotal > 0 ? round($.line.lineTotal / $.order.subtotal * 100, 1) : 0' }) })
    ],
    lenses: [{ name: n('order', 'order-item-to-shipment-item'),
        summary: 'An order line as a shipment line: what ships and how many', from: orderItem,
        to: n('shipment', 'shipment-item'),
        operations: { dropOrder: { op: 'remove', field: 'order' }, dropProduct: { op: 'remove', field: 'product' },
            dropUnitPrice: { op: 'remove', field: 'unitPrice' }, dropLineTotal: { op: 'remove', field: 'lineTotal' } } }],
    data: [
        { binding: 'orders', dataset: n('order', 'sample-orders'), model: order, records: {
            so1041: { subtype: 'salesOrder', number: 'SO-1041', placedAt: '2026-11-24T15:02:00Z',
                partyName: 'Acme Corporation', currency: 'usd', status: 'shipped', itemCount: 6, subtotal: 1440,
                adjustments: 115.2, total: 1555.2, shipTo: '350 Fifth Avenue, New York' },
            so1042: { subtype: 'salesOrder', number: 'SO-1042', placedAt: '2026-11-27T09:40:00Z', partyName: 'Globex',
                currency: 'usd', status: 'paid', itemCount: 2, subtotal: 509, adjustments: 40.72, total: 549.72 },
            so1043: { subtype: 'salesOrder', number: 'SO-1043', placedAt: '2026-11-29T18:15:00Z', partyName: 'Maya Chen',
                currency: 'usd', status: 'placed', itemCount: 1, subtotal: 380, adjustments: 30.4, total: 410.4 },
            so1044: { subtype: 'salesOrder', number: 'SO-1044', partyName: 'Lena Fox', currency: 'usd', status: 'draft',
                itemCount: 3, subtotal: 638, adjustments: 0, total: 638 },
            so1038: { subtype: 'salesOrder', number: 'SO-1038', placedAt: '2026-11-18T11:00:00Z', partyName: 'Initech',
                currency: 'usd', status: 'delivered', itemCount: 4, subtotal: 960, adjustments: 76.8, total: 1036.8 },
            po207: { subtype: 'purchaseOrder', number: 'PO-207', placedAt: '2026-11-20T08:00:00Z',
                partyName: 'Nordic Timber', currency: 'eur', status: 'sent', itemCount: 40, subtotal: 5200,
                adjustments: 0, total: 5200 }
        } },
        { binding: 'orderItems', dataset: n('order', 'sample-order-items'), model: orderItem, records: {
            i1: { order: 'so1044', product: 'woolRug', description: 'Wool rug, 160 × 230, sand', quantity: 1,
                unitPrice: 380, lineTotal: 380 },
            i2: { order: 'so1044', product: 'brassLamp', description: 'Brass lamp', quantity: 2, unitPrice: 129,
                lineTotal: 258 },
            i3: { order: 'so1041', product: 'oakChair', description: 'Oak chair', quantity: 6, unitPrice: 240,
                lineTotal: 1440 },
            i4: { order: 'so1042', product: 'brassLamp', description: 'Brass lamp', quantity: 1, unitPrice: 129,
                lineTotal: 129 },
            i5: { order: 'so1042', product: 'woolRug', description: 'Wool rug, 160 × 230, moss', quantity: 1,
                unitPrice: 380, lineTotal: 380 },
            i6: { order: 'so1043', product: 'woolRug', description: 'Wool rug, 160 × 230, sand', quantity: 1,
                unitPrice: 380, lineTotal: 380 },
            i7: { order: 'so1038', product: 'oakChair', description: 'Oak chair', quantity: 4, unitPrice: 240,
                lineTotal: 960 },
            i8: { order: 'po207', description: 'Oak boards, 2 m', quantity: 40, unitPrice: 130, lineTotal: 5200 }
        } },
        { binding: 'orderAdjustments', dataset: n('order', 'sample-adjustments'), model: n('order', 'adjustment'),
            records: { a1: { order: 'so1041', kind: 'tax', amount: 115.2, note: 'New York sales tax' },
                a2: { order: 'so1043', kind: 'discount', amount: -38, note: 'WELCOME10' },
                a3: { order: 'so1043', kind: 'shipping', amount: 38 },
                a4: { order: 'so1043', kind: 'tax', amount: 30.4, note: 'Massachusetts sales tax' },
                a5: { order: 'so1042', kind: 'tax', amount: 40.72, note: 'California sales tax' },
                a6: { order: 'so1038', kind: 'tax', amount: 76.8, note: 'Texas sales tax' } } },
        { binding: 'returnRequests', dataset: n('order', 'sample-returns'), model: n('order', 'return-request'),
            records: { r1: { order: 'so1041', item: 'i3', quantity: 2, reason: 'Arrived damaged', status: 'approved' } } }
    ],
    logic: [{ name: n('order', 'logic'),
        needs: { orders: { model: order }, orderItems: { model: orderItem },
            orderAdjustments: { model: n('order', 'adjustment') } },
        units: rules({
            salesFlow: { when: { path: '$.data.orders.{id}.status',
                if: `$.data.orders.{id}.subtype === 'salesOrder' && $previous !== undefined && ($previous + '>' + $trigger) !isin [${salesFlow.map((p) => `'${p}'`).join(', ')}]` },
                do: [{ command: 'reject', reason: 'orders.status: not a transition of the sales order machine' }] },
            purchaseFlow: { when: { path: '$.data.orders.{id}.status',
                if: `$.data.orders.{id}.subtype === 'purchaseOrder' && $previous !== undefined && ($previous + '>' + $trigger) !isin [${purchaseFlow.map((p) => `'${p}'`).join(', ')}]` },
                do: [{ command: 'reject', reason: 'orders.status: not a transition of the purchase order machine' }] },
            ...keep('orderItems', 'lineTotal',
                'round(coalesce($.data.orderItems.{id}.quantity, 0) * coalesce($.data.orderItems.{id}.unitPrice, 0), 2)',
                ['quantity', 'unitPrice']),
            ...sumInto('orders', 'subtotal', 'orderItems', 'lineTotal', 'order'),
            ...sumInto('orders', 'itemCount', 'orderItems', 'quantity', 'order'),
            ...sumInto('orders', 'adjustments', 'orderAdjustments', 'amount', 'order'),
            ...keep('orders', 'total',
                'round(coalesce($.data.orders.{id}.subtotal, 0) + coalesce($.data.orders.{id}.adjustments, 0), 2)',
                ['subtotal', 'adjustments']),
            placedAt: { when: { path: '$.data.orders.{id}.status', is: 'placed', if: '!$.data.orders.{id}.placedAt' },
                do: [{ command: 'set', target: '$.data.orders.{id}.placedAt', value: '{{ now() }}' }] }
        }) }],
    components: [{ name: n('order', 'order-summary-card'),
        summary: 'An order on a card: its number and customer, how many items and the total', category: 'content',
        purposes: ['order summary card', 'show an order and its total', 'order at a glance on a board'],
        tree: { component: 'card', padding: 'sm', _title: 'SO-1041', _subtitle: 'Acme Corporation', children: {
            figures: { component: 'panel', padding: 'none', layout: { type: 'grid', cols: 2, gap: 'sm' }, children: {
                items: { component: 'stat', size: 'sm', _label: 'Items', value: 6 },
                total: { component: 'stat', size: 'sm', _label: 'Total', format: 'currency', currency: 'USD',
                    value: 1555.2 } } } } },
        exposes: exposing({ _title: 'The order number', _subtitle: 'The customer or supplier',
            'children.figures.children.items.value': 'How many items', 'children.figures.children.total.value': 'The total',
            'children.figures.children.total.currency': 'The currency of the total' }) }],
    patterns: [
        { name: n('order', 'bag'), summary: 'The bag: its lines with quantities, the totals and a checkout button',
            purposes: ['shopping bag', 'cart with totals', 'review items before checkout'],
            tree: { component: 'panel', _title: 'Your bag', layout: grid(3), children: {
                lines: section('Items', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.orderItems',
                    where: { order: 'so1044' }, columns: {
                        description: { _title: 'Item', field: 'description', minWidth: '8.75rem' },
                        quantity: { _title: 'Qty', field: 'quantity', align: 'end', edit: 'number' },
                        lineTotal: { _title: 'Total', field: 'lineTotal', align: 'end', format: 'number' } } } },
                { placement: { span: 2 } }),
                summary: section('Summary', {
                    terms: terms('$.data.orders.so1044', { itemCount: 'Items',
                        subtotal: ['Subtotal', { format: 'number' }], adjustments: ['Adjustments', { format: 'number' }] }),
                    total: { component: 'stat', _label: 'Total', format: 'currency', currency: 'USD',
                        '<-value': '$.data.orders.so1044.total' },
                    go: { component: 'toolbar', align: 'end', children: {
                        checkout: { component: 'button', _title: 'Check out' } } }
                })
            } },
            params: { title: str('Your bag', ['_title'], 'The heading'),
                bag: path('$.data.orders.so1044', ['children.summary.children.terms.<-record'], 'The draft order') },
            slots: {} },
        { name: n('order', 'checkout-wizard'), summary: 'Check out in steps: address, delivery, payment and review',
            purposes: ['checkout', 'pay for an order', 'enter a delivery address'],
            tree: { component: 'panel', _title: 'Checkout', layout: grid(3), children: {
                steps: { component: 'stepper', orientation: 'vertical', active: 'address', steps: { address: { _label: 'Address' },
                    delivery: { _label: 'Delivery' }, payment: { _label: 'Payment' }, review: { _label: 'Review' } } },
                form: { component: 'form', placement: { span: 2 }, layout: grid(2), children: {
                    name: { component: 'textField', placement: { span: 2 }, _label: 'Full name', required: true },
                    street: { component: 'textField', placement: { span: 2 }, _label: 'Street and number',
                        required: true },
                    postalCode: { component: 'textField', _label: 'Postal code', required: true },
                    city: { component: 'textField', _label: 'City', required: true },
                    email: { component: 'textField', placement: { span: 2 }, _label: 'Email', inputType: 'email' }
                }, actions: ok('Continue') }
            } },
            params: { title: str('Checkout', ['_title'], 'The heading') },
            slots: { fields: { path: 'children.form.children', description: 'The fields of the current step' } } },
        { name: n('order', 'confirmation'), summary: 'The order is placed: its number, total and what happens next',
            purposes: ['order confirmation', 'thank you page', 'order placed'],
            tree: { component: 'panel', _title: 'Thank you', children: {
                done: { component: 'alert', tone: 'success', _text: 'Your order is placed. We will email you when it ships.' },
                order: section('Order', { terms: terms('$.data.orders.so1043', { number: 'Number',
                    itemCount: 'Items', total: ['Total', { format: 'number' }], status: 'Status' }) }),
                next: { component: 'toolbar', align: 'end', children: {
                    shop: { component: 'button', variant: 'ghost', _title: 'Keep shopping' },
                    orders: { component: 'button', _title: 'See my orders' } } }
            } },
            params: { title: str('Thank you', ['_title'], 'The heading'),
                order: path('$.data.orders.so1043', ['children.order.children.terms.<-record'], 'The order placed') },
            slots: {} },
        { name: n('order', 'order-timeline'), summary: 'One order: what happened to it, in order, beside its totals',
            purposes: ['order history', 'track an order', 'what happened to my order'],
            tree: { component: 'panel', '<-_title': '$.data.orders.so1041.number', layout: grid(3), children: {
                history: section('History', { timeline: { component: 'timeline', _label: 'Order history', entries: {
                    placed: { title: 'Placed', time: 'Nov 24, 15:02', text: 'Six oak chairs.', icon: 'check' },
                    paid: { title: 'Paid', time: 'Nov 24, 15:03', text: 'By card.', icon: 'check' },
                    packed: { title: 'Packed', time: 'Nov 25, 11:20', icon: 'check' },
                    shipped: { title: 'Shipped', time: 'Nov 26, 08:45', text: 'Tracking 1Z 999 AA1 0123 4567',
                        tone: 'accent' } } } }, { placement: { span: 2 } }),
                totals: section('Totals', { terms: terms('$.data.orders.so1041', { partyName: 'Customer',
                    subtotal: ['Subtotal', { format: 'number' }], adjustments: ['Tax', { format: 'number' }],
                    total: ['Total', { format: 'number' }] }) }),
                items: section('Items', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.orderItems',
                    where: { order: 'so1041' }, columns: {
                        description: { _title: 'Item', field: 'description', minWidth: '8.75rem' },
                        quantity: { _title: 'Qty', field: 'quantity', align: 'end' },
                        lineTotal: { _title: 'Total', field: 'lineTotal', align: 'end', format: 'number',
                            total: 'sum' } } } }, { placement: { span: 3 } })
            } },
            params: { order: path('$.data.orders.so1041', ['children.totals.children.terms.<-record'], 'The order'),
                items: path('$.data.orderItems', ['children.items.children.table.<-items'], 'The order lines') },
            slots: {} },
        { name: n('order', 'orders-board'), summary: 'Orders in a column per status, from placed to delivered',
            purposes: ['orders by status', 'fulfilment board', 'move orders along'],
            tree: { component: 'panel', _title: 'Orders', children: {
                board: { component: 'board', '<-records': '$.data.orders', columnField: 'status', labelField: 'number',
                    columns: orderStatusColumns,
                    card: { component: n('order', 'order-summary-card'), '<-_title': '$row.number',
                        '<-_subtitle': '$row.partyName', children: { figures: { children: {
                            items: { '<-value': '$row.itemCount' }, total: { '<-value': '$row.total' } } } } } } } },
            params: { title: str('Orders', ['_title'], 'The heading'),
                orders: path('$.data.orders', ['children.board.<-records'], 'The orders') },
            slots: {} },
        { name: n('order', 'returns-form'), summary: 'Return items of an order: which, how many and why',
            purposes: ['return an item', 'request a refund', 'send something back'],
            tree: { component: 'panel', _title: 'Return items', children: { form: { component: 'form', layout: grid(2),
                children: {
                    item: { component: 'selectField', placement: { span: 2 }, _label: 'Item', value: 'i3',
                        options: options({ i3: 'Oak chair (6)' }) },
                    quantity: { component: 'numberField', _label: 'How many', min: 1, max: 6,
                        '<-value': '$.data.returnRequests.r1.quantity' },
                    reason: { component: 'selectField', _label: 'Why', value: 'damaged',
                        options: options({ damaged: 'Arrived damaged', wrong: 'Wrong item', unwanted: 'No longer wanted' }) },
                    note: { component: 'textareaField', placement: { span: 2 }, _label: 'Anything else?', rows: 3 }
                }, actions: ok('Request return') } } },
            params: { title: str('Return items', ['_title'], 'The heading') }, slots: {} }
    ]
});

// ---- shipment
const shipmentFlow = transitions(['scheduled', 'picked', 'packed', 'shipped', 'inTransit', 'delivered'],
    { inTransit: ['exception'], exception: ['inTransit', 'returned'], delivered: ['returned'] });
const shipment_ = bundle('shipment', {
    title: 'Shipments',
    sources: ['Silverston shipment (ideas)'],
    references: [
        { name: n('shipment', 'shipment-method'), summary: 'How a shipment travels',
            values: values({ ground: 'Ground', express: 'Express', freight: 'Freight', pickup: 'Pickup' }) },
        { name: n('shipment', 'shipment-status'), summary: 'Where a shipment is in its life',
            values: values({ scheduled: 'Scheduled', picked: 'Picked', packed: 'Packed', shipped: 'Shipped',
                inTransit: 'In transit', delivered: 'Delivered', exception: 'Exception', returned: 'Returned' }) }
    ],
    models: [
        { name: n('shipment', 'shipment'), summary: 'Goods on their way from a place to an address, with a carrier and tracking',
            purposes: ['track deliveries', 'shipments by status', 'where a parcel is', 'dispatch deliveries'],
            fields: { number: F.str('Number', { required: true }), order: F.ref(order, 'Order'),
                from: F.ref(PLACE, 'From'), destination: F.str('Ship to', { required: true }), carrier: F.str('Carrier'),
                tracking: F.str('Tracking number'),
                method: F.code(n('shipment', 'shipment-method'), 'Method', { default: 'ground' }),
                status: F.code(n('shipment', 'shipment-status'), 'Status', { default: 'scheduled' }),
                shippedAt: F.date('Shipped'), eta: F.date('Expected'), deliveredAt: F.date('Delivered'),
                lat: F.num('Latitude'), lng: F.num('Longitude') } },
        { name: n('shipment', 'shipment-item'), summary: 'What a shipment holds of an order line',
            purposes: ['pick list', 'what is in a parcel'],
            fields: { shipment: F.ref(n('shipment', 'shipment'), 'Shipment'), orderItem: F.ref(orderItem, 'Order line'),
                description: F.str('Description', { required: true }), quantity: F.num('Quantity', { default: 1 }),
                bin: F.str('Bin'), picked: F.bool('Picked', { default: false }) } },
        { name: n('shipment', 'package'), summary: 'A parcel of a shipment: its weight and size',
            purposes: ['parcels and weights', 'size of a package'],
            fields: { shipment: F.ref(n('shipment', 'shipment'), 'Shipment', { required: true }),
                weight: F.qty(u('quantity', 'mass-unit'), 'Weight'), length: F.num('Length (cm)'),
                width: F.num('Width (cm)'), height: F.num('Height (cm)') } },
        { name: n('shipment', 'route-segment'), summary: 'One leg of a shipment’s route, its vehicle and arrival',
            purposes: ['route of a delivery', 'legs of a shipment'],
            fields: { shipment: F.ref(n('shipment', 'shipment'), 'Shipment', { required: true }),
                from: F.str('From'), to: F.str('To'), vehicle: F.ref(c('asset', 'asset'), 'Vehicle'), eta: F.dt('Arrives') } },
        composed(n('shipment', 'shipment-summary'), 'shipmentSummaries',
            'A shipment with its order’s number, customer and total, read-only for views',
            ['shipments with their order', 'which customer a parcel is for', 'deliveries and order values'],
            { shipment: [n('shipment', 'shipment'), n('shipment', 'sample-shipments')],
                order: [order, n('order', 'sample-orders'), 'shipment.order'] },
            { number: F.str('Number', { from: 'shipment.number' }), orderNumber: F.str('Order', { from: 'order.number' }),
                customerName: F.str('Customer', { from: 'order.partyName' }),
                orderTotal: F.num('Order total', { from: 'order.total' }), carrier: F.str('Carrier', { from: 'shipment.carrier' }),
                status: F.code(n('shipment', 'shipment-status'), 'Status', { from: 'shipment.status' }),
                eta: F.date('Expected', { from: 'shipment.eta' }), destination: F.str('Ship to', { from: 'shipment.destination' }) })
    ],
    data: [
        { binding: 'shipments', dataset: n('shipment', 'sample-shipments'), model: n('shipment', 'shipment'), records: {
            sh1: { number: 'SH-3301', order: 'so1041', destination: '350 Fifth Avenue, New York', carrier: 'UPS',
                tracking: '1Z999AA10123456784', method: 'ground', status: 'inTransit', shippedAt: '2026-11-26',
                eta: '2026-12-01', lat: 40.7484, lng: -73.9857 },
            sh2: { number: 'SH-3302', order: 'so1042', destination: '1 Market Street, San Francisco', carrier: 'FedEx',
                method: 'express', status: 'packed', eta: '2026-12-02', lat: 37.7936, lng: -122.3958 },
            sh3: { number: 'SH-3298', order: 'so1038', destination: '4120 Freidrich Lane, Austin', carrier: 'UPS',
                method: 'ground', status: 'delivered', shippedAt: '2026-11-19', eta: '2026-11-22',
                deliveredAt: '2026-11-22', lat: 30.2672, lng: -97.7431 },
            sh4: { number: 'SH-3303', order: 'so1043', destination: '12 Harbor Road, Boston', carrier: 'USPS',
                method: 'ground', status: 'scheduled', eta: '2026-12-04', lat: 42.3601, lng: -71.0589 }
        } },
        { binding: 'shipmentItems', dataset: n('shipment', 'sample-shipment-items'), model: n('shipment', 'shipment-item'),
            records: { s1: { shipment: 'sh2', orderItem: 'i1', description: 'Wool rug, 160 × 230, sand', quantity: 1,
                bin: 'A-04', picked: true },
                s2: { shipment: 'sh2', orderItem: 'i2', description: 'Brass lamp', quantity: 2, bin: 'B-11',
                    picked: false },
                s3: { shipment: 'sh2', description: 'Care leaflet', quantity: 1, bin: 'D-01', picked: false } } }
    ],
    logic: [{ name: n('shipment', 'logic'), needs: { shipments: { model: n('shipment', 'shipment') } },
        units: rules({
            shipmentFlow: statusFlow('shipments', shipmentFlow),
            ...datesOrdered('shipments', 'shippedAt', 'deliveredAt'),
            deliveredOn: { when: { path: '$.data.shipments.{id}.status', is: 'delivered',
                if: '!$.data.shipments.{id}.deliveredAt' },
                do: [{ command: 'set', target: '$.data.shipments.{id}.deliveredAt', value: '{{ today() }}' }] }
        }) }],
    components: [{ name: n('shipment', 'tracking-card'),
        summary: 'A shipment on a card: its number, carrier, status and expected date', category: 'content',
        purposes: ['parcel tracking card', 'shipment at a glance', 'delivery status on a card'],
        tree: { component: 'card', padding: 'sm', _title: 'SH-3301', _subtitle: 'UPS', children: {
            status: { component: 'badge', tone: 'accent', _text: 'In transit' },
            eta: { component: 'text', muted: true, _text: 'Expected Dec 1' } } },
        exposes: exposing({ _title: 'The shipment number', _subtitle: 'The carrier', 'children.status._text': 'The status',
            'children.status.tone': 'The color of the status', 'children.eta._text': 'When it is expected' }) }],
    patterns: [
        { name: n('shipment', 'pick-pack-list'), summary: 'The lines of a shipment to pick, by bin, with a check for each',
            purposes: ['pick list', 'pack a shipment', 'what to take from which bin'],
            ...tableScreen({ id: 'pickList', title: 'Pick list', records: '$.data.shipmentItems', add: false,
                filter: false, phone: 3, extra: { where: { shipment: 'sh2' } },
                cols: { description: 'Item', picked: ['Picked', 'picked', { edit: 'check', align: 'center' }],
                    quantity: ['Qty', 'quantity', { align: 'end' }], bin: 'Bin' } }) },
        { name: n('shipment', 'tracking'), summary: 'Where a shipment is: its steps so far beside its details',
            purposes: ['track a parcel', 'delivery status', 'where is my order'],
            tree: { component: 'panel', '<-_title': '$.data.shipments.sh1.number', layout: grid(3), children: {
                steps: section('Tracking', { timeline: { component: 'timeline', _label: 'Tracking', entries: {
                    picked: { title: 'Picked', time: 'Nov 25, 10:10', icon: 'check' },
                    shipped: { title: 'Shipped', time: 'Nov 26, 08:45', text: 'Left the Newark warehouse.', icon: 'check' },
                    hub: { title: 'At the hub', time: 'Nov 27, 22:13', text: 'Secaucus, NJ' },
                    out: { title: 'Out for delivery', time: 'Expected Dec 1', tone: 'accent' } } } },
                { placement: { span: 2 } }),
                details: section('Shipment', { terms: terms('$.data.shipments.sh1', { carrier: 'Carrier',
                    tracking: 'Tracking', method: 'Method', eta: 'Expected', destination: 'Ship to' }) })
            } },
            params: { shipment: path('$.data.shipments.sh1', ['children.details.children.terms.<-record'],
                'The shipment tracked') },
            slots: {} },
        { name: n('shipment', 'delivery-map'), summary: 'Shipments as pins on a map beside a list of them',
            purposes: ['deliveries on a map', 'where our parcels are', 'routes of the day'],
            tree: { component: 'panel', _title: 'Deliveries', layout: grid(3), children: {
                map: { component: 'map', placement: { span: 2 }, _label: 'Deliveries', lat: 38, lng: -95, zoom: 3,
                    '<-markers': '$.data.shipments' },
                list: { component: 'list', divided: true, '<-items': '$.data.shipments',
                    row: { component: 'text', '<-_text': '$row.destination', truncate: 1 } }
            } },
            params: { title: str('Deliveries', ['_title'], 'The heading'),
                shipments: path('$.data.shipments', ['children.map.<-markers', 'children.list.<-items'],
                    'The shipments with lat and lng') },
            slots: {} },
        { name: n('shipment', 'dispatch-board'), summary: 'Shipments in a column per status, from scheduled to delivered',
            purposes: ['dispatch board', 'shipments by status', 'what leaves today'],
            tree: { component: 'panel', _title: 'Dispatch', children: {
                board: { component: 'board', '<-records': '$.data.shipments', columnField: 'status', labelField: 'number',
                    columns: { scheduled: { _title: 'Scheduled' }, packed: { _title: 'Packed' },
                        inTransit: { _title: 'In transit' }, delivered: { _title: 'Delivered' } },
                    card: { component: n('shipment', 'tracking-card'), '<-_title': '$row.number',
                        '<-_subtitle': '$row.carrier', children: { status: { '<-_text': '$row.status' },
                            eta: { '<-_text': '$row.eta' } } } } } },
            params: { title: str('Dispatch', ['_title'], 'The heading'),
                shipments: path('$.data.shipments', ['children.board.<-records'], 'The shipments') },
            slots: {} }
    ]
});

// ---- inventory
const inventory_ = bundle('inventory', {
    title: 'Inventory',
    sources: ['Silverston inventory item (ideas)'],
    references: [
        { name: n('inventory', 'movement-reason'), summary: 'Why stock moved',
            values: values({ receipt: 'Receipt', sale: 'Sale', adjustment: 'Adjustment', transfer: 'Transfer',
                return: 'Return', writeOff: 'Write-off' }) }
    ],
    models: [
        { name: inventoryItem, summary: 'A product kept in stock: how many are on hand and when to order more',
            purposes: ['stock levels', 'what to reorder', 'how many are left'],
            fields: { product: F.ref(product, 'Product'), name: F.str('Name', { required: true }), sku: F.str('SKU'),
                onHand: F.int('On hand', { default: 0 }), reorderPoint: F.int('Reorder at', { default: 0 }),
                reorderQuantity: F.int('Reorder quantity', { default: 0 }),
                belowReorder: F.bool('Below the reorder point', { default: false }) } },
        { name: n('inventory', 'enterprise-inventory-item'),
            summary: 'Stock of an enterprise: held at a facility and bin, by lot and serial number',
            purposes: ['stock by warehouse and bin', 'lots and serial numbers', 'warehouse floor plan'],
            extends: inventoryItem, fits: fitsOf(['enterprise', 'government', 'nonProfit', 'researchGroup']),
            fields: { place: F.ref(PLACE, 'Facility'), bin: F.str('Bin'), lot: F.str('Lot'), serial: F.str('Serial') } },
        { name: n('inventory', 'movement'), summary: 'Stock coming in or going out, and why',
            purposes: ['stock movements', 'receipts and sales of stock', 'write-offs'],
            fields: { item: F.ref(inventoryItem, 'Item', { required: true }), itemName: F.str('Item name'),
                quantity: F.int('Quantity', { required: true }),
                reason: F.code(n('inventory', 'movement-reason'), 'Reason', { required: true }),
                at: F.dt('At', { required: true }), source: F.ref(order, 'Order'), note: F.str('Note') } },
        { name: n('inventory', 'reorder-point'), summary: 'When to reorder a product at a place, and how many',
            purposes: ['reorder rules', 'minimum stock per warehouse'],
            fields: { product: F.ref(product, 'Product', { required: true }), place: F.ref(PLACE, 'Place'),
                minimum: F.int('Minimum', { required: true }), reorderQuantity: F.int('Reorder quantity') } },
        { name: n('inventory', 'stock-count'), summary: 'A counted quantity of an item against what the books expect',
            purposes: ['stock take', 'count sheet', 'differences found in a count'],
            fields: { item: F.ref(inventoryItem, 'Item'), name: F.str('Item'), bin: F.str('Bin'),
                countedOn: F.date('Counted'), expected: F.int('Expected'), counted: F.int('Counted'),
                difference: F.int('Difference') } },
        composed(n('inventory', 'stock-movement-line'), 'stockMovementLines',
            'A stock movement with its item’s SKU and stock level and its product’s category, read-only for views',
            ['movements with their product', 'stock history by category', 'what moved and what is left'],
            { movement: [n('inventory', 'movement'), n('inventory', 'sample-movements')],
                item: [inventoryItem, n('inventory', 'sample-stock'), 'movement.item'],
                product: [product, n('product', 'sample-products'), 'item.product'] },
            { itemName: F.str('Item', { from: 'item.name' }), sku: F.str('SKU', { from: 'item.sku' }),
                category: F.code(n('product', 'product-category'), 'Category', { from: 'product.category' }),
                quantity: F.int('Quantity', { from: 'movement.quantity' }),
                reason: F.code(n('inventory', 'movement-reason'), 'Reason', { from: 'movement.reason' }),
                at: F.dt('At', { from: 'movement.at' }), onHand: F.int('On hand now', { from: 'item.onHand' }),
                inbound: F.bool('Coming in', { expression: '$.movement.quantity > 0' }) })
    ],
    lenses: [{ name: n('inventory', 'item-to-enterprise-item'),
        summary: 'A small business’s stock item as an enterprise item, at the main facility', from: inventoryItem,
        to: n('inventory', 'enterprise-inventory-item'),
        operations: { mainBin: { op: 'add', field: 'bin', default: 'main' } } }],
    data: [
        { binding: 'stock', dataset: n('inventory', 'sample-stock'), model: inventoryItem,
            records: {
            chairs: { product: 'oakChair', name: 'Oak chair', sku: 'TT-CH-01', onHand: 34, reorderPoint: 12,
                reorderQuantity: 24, belowReorder: false },
            lamps: { product: 'brassLamp', name: 'Brass lamp', sku: 'TT-LA-04', onHand: 9, reorderPoint: 10,
                reorderQuantity: 20, belowReorder: true },
            rugs: { product: 'woolRug', name: 'Wool rug', sku: 'TT-RU-02', onHand: 15, reorderPoint: 5,
                reorderQuantity: 10, belowReorder: false },
            sets: { product: 'diningSet', name: 'Dining set', sku: 'TT-KT-01', onHand: 3, reorderPoint: 2,
                reorderQuantity: 4, belowReorder: false },
            shades: { name: 'Linen shade', sku: 'TT-LA-SH', onHand: 0, reorderPoint: 15, reorderQuantity: 40,
                belowReorder: true }
        } },
        { binding: 'binStock', dataset: n('inventory', 'sample-bin-stock'),
            model: n('inventory', 'enterprise-inventory-item'), records: {
            a01: { product: 'oakChair', name: 'Oak chair', sku: 'TT-CH-01', onHand: 34, reorderPoint: 12, bin: 'A-01',
                lot: 'L-2611' },
            a04: { product: 'woolRug', name: 'Wool rug', sku: 'TT-RU-02', onHand: 15, reorderPoint: 5, bin: 'A-04' },
            b11: { product: 'brassLamp', name: 'Brass lamp', sku: 'TT-LA-04', onHand: 9, reorderPoint: 10, bin: 'B-11' },
            b12: { name: 'Linen shade', sku: 'TT-LA-SH', onHand: 0, reorderPoint: 15, bin: 'B-12' },
            c02: { product: 'diningSet', name: 'Dining set', sku: 'TT-KT-01', onHand: 3, reorderPoint: 2, bin: 'C-02',
                serial: 'DS-0003' }
        } },
        { binding: 'stockMovements', dataset: n('inventory', 'sample-movements'), model: n('inventory', 'movement'),
            records: {
            m1: { item: 'chairs', itemName: 'Oak chair', quantity: 40, reason: 'receipt', at: '2026-11-10T08:30:00Z',
                note: 'PO-198' },
            m2: { item: 'chairs', itemName: 'Oak chair', quantity: -6, reason: 'sale', at: '2026-11-24T15:05:00Z',
                source: 'so1041' },
            m3: { item: 'lamps', itemName: 'Brass lamp', quantity: -2, reason: 'sale', at: '2026-11-27T09:41:00Z',
                source: 'so1042' },
            m4: { item: 'rugs', itemName: 'Wool rug', quantity: -1, reason: 'writeOff', at: '2026-11-28T16:00:00Z',
                note: 'Water damage' },
            m5: { item: 'lamps', itemName: 'Brass lamp', quantity: 11, reason: 'receipt', at: '2026-11-03T09:00:00Z',
                note: 'PO-196' },
            m6: { item: 'rugs', itemName: 'Wool rug', quantity: 16, reason: 'receipt', at: '2026-11-05T11:20:00Z',
                note: 'PO-197' },
            m7: { item: 'sets', itemName: 'Dining set', quantity: 3, reason: 'receipt', at: '2026-11-12T14:00:00Z',
                note: 'PO-199' }
        } },
        { binding: 'stockCounts', dataset: n('inventory', 'sample-counts'), model: n('inventory', 'stock-count'),
            records: {
            k1: { item: 'chairs', name: 'Oak chair', bin: 'A-01', countedOn: '2026-11-30', expected: 34, counted: 34,
                difference: 0 },
            k2: { item: 'lamps', name: 'Brass lamp', bin: 'B-11', countedOn: '2026-11-30', expected: 9, counted: 8,
                difference: -1 },
            k3: { item: 'rugs', name: 'Wool rug', bin: 'A-04', countedOn: '2026-11-30', expected: 15 }
        } }
    ],
    logic: [{ name: n('inventory', 'logic'),
        needs: { stock: { model: inventoryItem }, stockMovements: { model: n('inventory', 'movement') },
            stockCounts: { model: n('inventory', 'stock-count') } },
        params: { allowNegative: { type: 'boolean', default: false } },
        units: rules({
            ...sumInto('stock', 'onHand', 'stockMovements', 'quantity', 'item'),
            ...keep('stock', 'belowReorder', '$.data.stock.{id}.onHand <= $.data.stock.{id}.reorderPoint',
                ['onHand', 'reorderPoint']),
            noNegativeStock: { when: { path: '$.data.stock.{id}.onHand', if: '!$params.allowNegative && $trigger < 0' },
                do: [{ command: 'reject', reason: 'stock: on hand cannot go below zero' }] },
            ...keep('stockCounts', 'difference',
                'coalesce($.data.stockCounts.{id}.counted, 0) - coalesce($.data.stockCounts.{id}.expected, 0)',
                ['counted', 'expected'], '$.data.stockCounts.{id}.counted !== undefined')
        }) }],
    components: [{ name: n('inventory', 'stock-tile'),
        summary: 'A stock item on a tile: where it is, what it is and how many are on hand', category: 'data',
        purposes: ['stock tile', 'bin contents at a glance', 'on-hand count card'],
        tree: { component: 'card', padding: 'sm', _title: 'A-01', _subtitle: 'Oak chair', children: {
            onHand: { component: 'stat', size: 'sm', _label: 'On hand', value: 34 } } },
        exposes: exposing({ _title: 'Where the stock is, such as a bin', _subtitle: 'The item',
            'children.onHand.value': 'How many are on hand' }) }],
    patterns: [
        { name: n('inventory', 'stock-list'), summary: 'Every stock item with how many are on hand and when to reorder',
            purposes: ['stock levels', 'what is running low', 'inventory list'],
            ...tableScreen({ id: 'stockList', title: 'Stock', records: '$.data.stock', add: 'Add item', phone: 3,
                cols: { name: 'Item', onHand: ['On hand', 'onHand', { align: 'end' }],
                    reorderPoint: ['Reorder at', 'reorderPoint', { align: 'end' }], sku: 'SKU' } }) },
        { name: n('inventory', 'warehouse-floor'), summary: 'The bins of a warehouse as tiles with what each holds',
            purposes: ['warehouse floor plan', 'what is in each bin', 'stock by location'],
            tree: { component: 'panel', _title: 'Warehouse', children: {
                bins: { component: 'recordGrid', '<-records': '$.data.binStock', row: {
                    component: n('inventory', 'stock-tile'), '<-_title': '$row.bin', '<-_subtitle': '$row.name',
                    children: { onHand: { '<-value': '$row.onHand' } } } } } },
            params: { title: str('Warehouse', ['_title'], 'The heading'),
                stock: path('$.data.binStock', ['children.bins.<-records'], 'The stock items of a facility with their bins') },
            slots: {} },
        { name: n('inventory', 'movement-ledger'), summary: 'Every stock movement in and out, with its reason',
            purposes: ['stock movements', 'history of an item', 'receipts and write-offs'],
            ...tableScreen({ phone: 2, id: 'movementLedger', title: 'Movements', records: '$.data.stockMovements', add: false,
                cols: { itemName: 'Item', quantity: ['Qty', 'quantity', { align: 'end' }], reason: 'Reason',
                    at: 'At', note: 'Note' } }) },
        { name: n('inventory', 'count-sheet'), summary: 'Count each bin: expected against counted, and the difference',
            purposes: ['stock take', 'count sheet', 'record a stock count'],
            ...tableScreen({ id: 'countSheet', title: 'Stock count', records: '$.data.stockCounts', add: false,
                filter: false, phone: 3,
                cols: { name: 'Item', expected: ['Expected', 'expected', { align: 'end' }],
                    counted: ['Counted', 'counted', { align: 'end', edit: 'number' }], bin: 'Bin',
                    difference: ['Difference', 'difference', { align: 'end' }] } }) }
    ]
});

// ---- procurement
const requisitionFlow = transitions(['draft', 'submitted', 'approved', 'ordered'],
    { submitted: ['rejected'], rejected: ['draft'] });
const procurement_ = bundle('procurement', {
    title: 'Purchasing',
    sources: ['Silverston (ideas)'],
    references: [
        { name: n('procurement', 'requisition-status'), summary: 'Where a requisition is in its life',
            values: values({ draft: 'Draft', submitted: 'Submitted', approved: 'Approved', ordered: 'Ordered',
                rejected: 'Rejected' }) }
    ],
    models: [
        { name: supplier, summary: 'A party in the role of supplier: its rating and usual lead time',
            purposes: ['suppliers and vendors', 'supplier ratings', 'who we buy from'], roleOf: PARTY,
            fields: { name: F.str('Name'), rating: F.num('Rating', { validators: { range: { min: 0, max: 5 } } }),
                onTime: percent('On time (%)'), leadTimeDays: F.int('Lead time (days)'), currency: currency() } },
        { name: n('procurement', 'supplier-product'), summary: 'A product a supplier sells us, at a cost and lead time',
            purposes: ['who sells a product', 'supplier prices'], relates: { from: supplier, to: product },
            fields: { cost: money('Cost'), currency: currency(), leadTime: F.qty(u('quantity', 'time-unit'), 'Lead time') } },
        { name: n('procurement', 'requisition'), summary: 'A request to buy something, before it becomes a purchase order',
            purposes: ['request a purchase', 'purchase requests to approve', 'what the team needs to buy'],
            fields: { number: F.str('Number', { required: true }), title: F.str('Title', { required: true }),
                requestedBy: F.str('Requested by'), neededBy: F.date('Needed by'), amount: money('Estimate'),
                currency: currency(), approver: F.code(u('rule', 'approval-level'), 'Approver'),
                status: F.code(n('procurement', 'requisition-status'), 'Status', { default: 'draft' }) } },
        { name: n('procurement', 'request-for-quote'), summary: 'A request to suppliers to quote for a requisition',
            purposes: ['ask suppliers for prices', 'tender'],
            fields: { title: F.str('Title', { required: true }),
                requisition: F.ref(n('procurement', 'requisition'), 'Requisition'), dueBy: F.date('Quotes due'),
                open: F.bool('Open', { default: true }) } },
        { name: n('procurement', 'quote'), summary: 'A supplier’s price for a request, its lead time and how long it holds',
            purposes: ['compare quotes', 'best price from suppliers'],
            fields: { request: F.ref(n('procurement', 'request-for-quote'), 'Request'), supplier: F.ref(supplier, 'Supplier'),
                supplierName: F.str('Supplier name'), amount: money('Amount'), currency: currency(),
                leadTimeDays: F.int('Lead time (days)'), validUntil: F.date('Valid until'),
                best: F.bool('Best price', { default: false }) } },
        composed(n('procurement', 'quote-summary'), 'quoteSummaries',
            'A quote with its supplier’s rating, on-time rate and usual lead time, read-only for views',
            ['quotes with supplier ratings', 'price against reliability', 'which quote to accept'],
            { quote: [n('procurement', 'quote'), n('procurement', 'sample-quotes')],
                supplier: [supplier, n('procurement', 'sample-suppliers'), 'quote.supplier'] },
            { supplierName: F.str('Supplier', { from: 'quote.supplierName' }),
                amount: F.num('Amount', { from: 'quote.amount' }),
                leadTimeDays: F.int('Lead time (days)', { from: 'quote.leadTimeDays' }),
                validUntil: F.date('Valid until', { from: 'quote.validUntil' }),
                best: F.bool('Best price', { from: 'quote.best' }),
                rating: F.num('Supplier rating', { from: 'supplier.rating' }),
                onTime: F.num('On time (%)', { from: 'supplier.onTime' }) })
    ],
    lenses: [{ name: n('procurement', 'requisition-to-purchase-order'),
        summary: 'An approved requisition as a draft purchase order', from: n('procurement', 'requisition'), to: order,
        operations: { total: { op: 'rename', field: 'amount', to: 'subtotal' },
            dropTitle: { op: 'remove', field: 'title' }, dropRequestedBy: { op: 'remove', field: 'requestedBy' },
            dropNeededBy: { op: 'remove', field: 'neededBy' }, dropApprover: { op: 'remove', field: 'approver' },
            draft: { op: 'compute', field: 'status', expression: "'draft'" },
            purchase: { op: 'add', field: 'subtype', default: 'purchaseOrder' } } }],
    data: [
        { binding: 'supplierParties', dataset: n('procurement', 'sample-parties'), model: PARTY, records: {
            nordic: { subtype: 'organization', legalName: 'Nordic Timber', displayName: 'Nordic Timber', organizationForm: 'company' },
            luxo: { subtype: 'organization', legalName: 'Luxo Brass Works', displayName: 'Luxo Brass Works', organizationForm: 'company' },
            weave: { subtype: 'organization', legalName: 'Weave & Co', displayName: 'Weave & Co', organizationForm: 'company' }
        } },
        { binding: 'suppliers', dataset: n('procurement', 'sample-suppliers'), model: supplier, records: {
            nordic: { player: 'nordic', fromDate: '2022-01-01', name: 'Nordic Timber', rating: 4.6, onTime: 96,
                leadTimeDays: 21, currency: 'eur' },
            luxo: { player: 'luxo', fromDate: '2024-03-01', name: 'Luxo Brass Works', rating: 3.9, onTime: 82,
                leadTimeDays: 35, currency: 'usd' },
            weave: { player: 'weave', fromDate: '2023-06-15', name: 'Weave & Co', rating: 4.2, onTime: 91,
                leadTimeDays: 28, currency: 'usd' }
        } },
        { binding: 'requisitions', dataset: n('procurement', 'sample-requisitions'),
            model: n('procurement', 'requisition'), records: {
            rq1: { number: 'RQ-88', title: 'Oak boards for chairs', requestedBy: 'Chen Li', neededBy: '2026-12-20',
                amount: 5200, currency: 'eur', approver: 'manager', status: 'approved' },
            rq2: { number: 'RQ-89', title: 'Linen shades', requestedBy: 'Ana Ruiz', neededBy: '2026-12-15',
                amount: 1400, currency: 'usd', approver: 'manager', status: 'submitted' },
            rq3: { number: 'RQ-90', title: 'Packing boxes', requestedBy: 'Ben Okafor', neededBy: '2027-01-10', amount: 320, currency: 'usd',
                approver: 'team', status: 'draft' }
        } },
        { binding: 'quotes', dataset: n('procurement', 'sample-quotes'), model: n('procurement', 'quote'), records: {
            qa: { supplier: 'weave', supplierName: 'Weave & Co', amount: 1380, currency: 'usd', leadTimeDays: 28,
                validUntil: '2026-12-31', best: false },
            qb: { supplier: 'luxo', supplierName: 'Luxo Brass Works', amount: 1290, currency: 'usd', leadTimeDays: 35,
                validUntil: '2026-12-20', best: true },
            qc: { supplierName: 'Linen House', amount: 1450, currency: 'usd', leadTimeDays: 14,
                validUntil: '2027-01-15', best: false }
        } }
    ],
    logic: [{ name: n('procurement', 'logic'),
        needs: { requisitions: { model: n('procurement', 'requisition') }, quotes: { model: n('procurement', 'quote') } },
        units: {
            'tables.requisitionApprover': {
                inputs: { amount: { path: '$.data.requisitions.{id}.amount', breaks: [1000, 10000] } },
                outputs: { approver: '$.data.requisitions.{id}.approver' },
                rows: [{ amount: '<1000', approver: 'team' }, { amount: '<10000', approver: 'manager' },
                    { approver: 'director' }] },
            ...rules({
                requisitionFlow: statusFlow('requisitions', requisitionFlow),
                bestQuote: { when: { path: '$.data.quotes.{id}.amount' },
                    do: [{ command: 'set', target: '$.data.quotes.{id}.best',
                        value: "{{ $trigger <= min($.data.quotes, 'amount') }}" }] }
            })
        } }],
    components: [{ name: n('procurement', 'supplier-card'),
        summary: 'A supplier on a card: its rating, on-time rate and lead time', category: 'content',
        purposes: ['supplier card', 'vendor rating at a glance', 'supplier reliability card'],
        tree: { component: 'card', _title: 'Nordic Timber', children: {
            rating: { component: 'progress', size: 'sm', _label: 'Rating', showValue: true, value: 4.6, max: 5 },
            figures: { component: 'panel', padding: 'none', layout: { type: 'row', gap: 'md' }, children: {
                onTime: { component: 'stat', size: 'sm', _label: 'On time (%)', value: 96 },
                leadTime: { component: 'stat', size: 'sm', _label: 'Lead time (days)', value: 21 } } } } },
        exposes: exposing({ _title: 'The supplier', 'children.rating.value': 'Its rating out of five',
            'children.figures.children.onTime.value': 'The percentage delivered on time',
            'children.figures.children.leadTime.value': 'Its usual lead time in days' }) }],
    patterns: [
        { name: n('procurement', 'requisitions'), summary: 'Purchase requests with their estimate, approver and status',
            purposes: ['purchase requests', 'requisitions to approve', 'what we plan to buy'],
            ...tableScreen({ phone: 2, id: 'requisitionList', title: 'Requisitions', records: '$.data.requisitions',
                add: 'New requisition',
                cols: { title: 'Title', status: 'Status', number: 'Number',
                    amount: ['Estimate', 'amount', { align: 'end', format: 'number' }], approver: 'Approver',
                    neededBy: 'Needed by' } }) },
        { name: n('procurement', 'quote-comparison'), summary: 'Quotes for one request side by side, the best price marked',
            purposes: ['compare quotes', 'pick a supplier', 'best price and lead time'],
            tree: { component: 'panel', _title: 'Quotes for linen shades', children: {
                chart: { component: 'chart', type: 'bar', _title: 'Amount by supplier', x: 'supplierName',
                    legend: 'none', format: 'currency', currency: 'USD', '<-records': '$.data.quotes',
                    series: { amount: { field: 'amount', _label: 'Amount' } } },
                table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.quotes', columns: {
                    supplierName: { _title: 'Supplier', field: 'supplierName', minWidth: '8.75rem' },
                    amount: { _title: 'Amount', field: 'amount', align: 'end', format: 'number' },
                    leadTimeDays: { _title: 'Lead time', field: 'leadTimeDays', align: 'end' },
                    best: { _title: 'Best', field: 'best', align: 'center', hideBelow: 'sm' } } }
            } },
            params: { title: str('Quotes for linen shades', ['_title'], 'The heading'),
                quotes: path('$.data.quotes', ['children.chart.<-records', 'children.table.<-items'], 'The quotes') },
            slots: {} },
        { name: n('procurement', 'supplier-scorecard'), summary: 'Each supplier on a card with its rating, on-time rate and lead time',
            purposes: ['supplier scorecard', 'rate suppliers', 'which supplier delivers on time'],
            tree: { component: 'panel', _title: 'Suppliers', children: {
                grid: { component: 'recordGrid', '<-records': '$.data.suppliers', theme: cards,
                    row: { component: n('procurement', 'supplier-card'), '<-_title': '$row.name', children: {
                        rating: { '<-value': '$row.rating' }, figures: { children: {
                            onTime: { '<-value': '$row.onTime' }, leadTime: { '<-value': '$row.leadTimeDays' } } } } } } } },
            params: { title: str('Suppliers', ['_title'], 'The heading'),
                suppliers: path('$.data.suppliers', ['children.grid.<-records'], 'The suppliers') },
            slots: {} },
        { name: n('procurement', 'requisition-form'), summary: 'Ask to buy something: what, how much and by when',
            purposes: ['request a purchase', 'new requisition', 'ask for approval to buy'],
            tree: { component: 'panel', _title: 'New requisition', children: { form: { component: 'form', layout: grid(2),
                children: {
                    title: { component: 'textField', placement: { span: 2 }, _label: 'What do you need?', required: true,
                        '<-value': '$.data.requisitions.rq3.title' },
                    amount: { component: 'numberField', _label: 'Estimate', format: 'currency', currency: 'USD',
                        '<-value': '$.data.requisitions.rq3.amount' },
                    neededBy: { component: 'dateField', _label: 'Needed by', '<-value': '$.data.requisitions.rq3.neededBy' },
                    note: { component: 'textareaField', placement: { span: 2 }, _label: 'Why', rows: 3 }
                }, actions: ok('Submit') } } },
            params: { title: str('New requisition', ['_title'], 'The heading') }, slots: {} }
    ]
});

// ---- payment
const paymentFlow = transitions(['pending', 'authorized', 'captured', 'settled'],
    { pending: ['failed'], authorized: ['failed'], captured: ['refunded'], settled: ['refunded'] });
const payment_ = bundle('payment', {
    title: 'Payments',
    sources: ['Silverston payment (ideas)'],
    references: [
        { name: n('payment', 'payment-method-type'), summary: 'Ways to pay',
            values: values({ card: 'Card', bankTransfer: 'Bank transfer', cash: 'Cash', check: 'Check',
                wallet: 'Wallet' }) },
        { name: n('payment', 'payment-status'), summary: 'Where a payment is in its life',
            values: values({ pending: 'Pending', authorized: 'Authorized', captured: 'Captured', settled: 'Settled',
                failed: 'Failed', refunded: 'Refunded' }) }
    ],
    models: [
        { name: payment, summary: 'Money received, paid out or refunded: its amount, method and status',
            purposes: ['payments received', 'refunds', 'card payments and transfers', 'payment status'],
            fields: { number: F.str('Number', { required: true }), amount: money('Amount', { required: true }),
                currency: currency(), method: F.code(n('payment', 'payment-method-type'), 'Method', { default: 'card' }),
                at: F.dt('At'), from: F.str('From'), to: F.str('To'), processorReference: F.str('Processor reference'),
                status: F.code(n('payment', 'payment-status'), 'Status', { default: 'pending' }),
                order: F.ref(order, 'Order') },
            subtypes: { receipt: { summary: 'Money in', fields: {} }, disbursement: { summary: 'Money out', fields: {} },
                refund: { summary: 'Money given back', fields: { reason: F.str('Reason') } } } },
        { name: n('payment', 'payment-application'), summary: 'How much of a payment settles an invoice',
            purposes: ['apply a payment to invoices', 'what a payment paid'], relates: { from: payment, to: invoice },
            fields: { amount: money('Amount', { required: true }) } },
        { name: n('payment', 'payment-method'),
            summary: 'A saved way a party pays: its kind and label, with the processor’s token kept on the server',
            purposes: ['saved cards', 'how a customer pays'],
            fields: { party: F.ref(PARTY, 'Party'), kind: F.code(n('payment', 'payment-method-type'), 'Kind'),
                label: F.str('Label', { description: 'What the person sees, such as the card brand; never the number' }),
                expires: F.str('Expires'), token: F.str('Processor token', { sensitive: true }) } },
        { name: n('payment', 'payout'), summary: 'Money the processor pays out to the organization on a date',
            purposes: ['payout schedule', 'when money arrives'],
            fields: { date: F.date('Date', { required: true }), amount: money('Amount'), currency: currency(),
                status: F.code(n('payment', 'payment-status'), 'Status', { default: 'pending' }) } },
        composed(n('payment', 'payment-summary'), 'paymentSummaries',
            'A payment with the number, customer and total of the order it pays, read-only for views',
            ['payments with their order', 'what a payment was for', 'paid against ordered'],
            { payment: [payment, n('payment', 'sample-payments')],
                order: [order, n('order', 'sample-orders'), 'payment.order'] },
            { number: F.str('Number', { from: 'payment.number' }), amount: F.num('Amount', { from: 'payment.amount' }),
                method: F.code(n('payment', 'payment-method-type'), 'Method', { from: 'payment.method' }),
                status: F.code(n('payment', 'payment-status'), 'Status', { from: 'payment.status' }),
                at: F.dt('At', { from: 'payment.at' }), orderNumber: F.str('Order', { from: 'order.number' }),
                customerName: F.str('Customer', { from: 'order.partyName' }),
                orderTotal: F.num('Order total', { from: 'order.total' }),
                outstanding: F.num('Left to pay',
                    { expression: 'coalesce($.order.total, 0) - coalesce($.payment.amount, 0)' }) })
    ],
    data: [
        { binding: 'payments', dataset: n('payment', 'sample-payments'), model: payment, records: {
            pm1: { subtype: 'receipt', number: 'PAY-5501', amount: 1555.2, currency: 'usd', method: 'card',
                at: '2026-11-24T15:03:00Z', from: 'Acme Corporation', processorReference: 'ch_mock_5501',
                status: 'settled', order: 'so1041' },
            pm2: { subtype: 'receipt', number: 'PAY-5502', amount: 549.72, currency: 'usd', method: 'card',
                at: '2026-11-27T09:41:00Z', from: 'Globex', processorReference: 'ch_mock_5502', status: 'captured',
                order: 'so1042' },
            pm3: { subtype: 'receipt', number: 'PAY-5503', amount: 410.4, currency: 'usd', method: 'wallet',
                at: '2026-11-29T18:16:00Z', from: 'Maya Chen', status: 'authorized', order: 'so1043' },
            pm4: { subtype: 'refund', number: 'PAY-5504', amount: 480, currency: 'usd', method: 'card',
                at: '2026-11-29T12:00:00Z', to: 'Acme Corporation', status: 'pending', reason: 'Two damaged chairs' },
            pm5: { subtype: 'disbursement', number: 'PAY-5505', amount: 5200, currency: 'eur', method: 'bankTransfer',
                at: '2026-11-28T10:00:00Z', to: 'Nordic Timber', status: 'settled' }
        } },
        { binding: 'payouts', dataset: n('payment', 'sample-payouts'), model: n('payment', 'payout'), records: {
            w1: { date: '2026-11-25', amount: 4210.5, currency: 'usd', status: 'settled' },
            w2: { date: '2026-11-28', amount: 2960, currency: 'usd', status: 'settled' },
            w3: { date: '2026-12-02', amount: 1890.25, currency: 'usd', status: 'pending' },
            w4: { date: '2026-12-05', amount: 3120, currency: 'usd', status: 'pending' }
        } }
    ],
    logic: [{ name: n('payment', 'logic'), needs: { payments: { model: payment } },
        units: rules({
            paymentFlow: statusFlow('payments', paymentFlow),
            refundHasReason: { when: { path: '$.data.payments.{id}.status', is: 'pending',
                if: "$.data.payments.{id}.subtype === 'refund' && !$.data.payments.{id}.reason" },
                do: [{ command: 'reject', reason: 'payments: a refund says why' }] }
        }) }],
    components: [{ name: n('payment', 'payment-card'),
        summary: 'A payment on a card: its amount, who paid, the method and the status', category: 'content',
        purposes: ['payment card', 'payment at a glance', 'receipt summary card'],
        tree: { component: 'card', padding: 'sm', _title: 'PAY-5501', _subtitle: 'Acme Corporation', children: {
            amount: { component: 'stat', size: 'sm', _label: 'Amount', format: 'currency', currency: 'USD', value: 1555.2 },
            tags: { component: 'panel', padding: 'none', layout: { type: 'row', gap: 'sm' }, children: {
                method: { component: 'badge', _text: 'Card' },
                status: { component: 'badge', tone: 'success', _text: 'Settled' } } } } },
        exposes: exposing({ _title: 'The payment number', _subtitle: 'Who paid or was paid',
            'children.amount.value': 'The amount', 'children.amount.currency': 'The currency code',
            'children.tags.children.method._text': 'How it was paid', 'children.tags.children.status._text': 'Its status',
            'children.tags.children.status.tone': 'The color of the status' }) }],
    patterns: [
        { name: n('payment', 'payments-list'), summary: 'Payments in and out with their amount, method and status',
            purposes: ['list of payments', 'refunds and receipts', 'payments by status'],
            ...tableScreen({ phone: 2, id: 'paymentList', title: 'Payments', records: '$.data.payments', add: 'Record payment',
                cols: { number: 'Number', amount: ['Amount', 'amount', { align: 'end', format: 'number' }],
                    from: 'From', to: 'To', method: 'Method', status: 'Status' } }) },
        { name: n('payment', 'apply-payment'), summary: 'Apply a payment to the invoices it settles',
            purposes: ['apply a payment', 'match a payment to invoices', 'settle invoices'],
            tree: { component: 'panel', _title: 'Apply payment', layout: grid(2), children: {
                payment: section('Payment', { terms: terms('$.data.payments.pm2', { number: 'Number', from: 'From',
                    amount: ['Amount', { format: 'number' }], method: 'Method' }) }),
                apply: section('Apply to', { form: { component: 'form', children: {
                    invoice: { component: 'selectField', _label: 'Invoice', value: 'inv2042',
                        options: options({ inv2042: 'INV-2042 · 549.72', inv2038: 'INV-2038 · 120.00' }) },
                    amount: { component: 'numberField', _label: 'Amount', format: 'currency', currency: 'USD',
                        value: 549.72 }
                }, actions: ok('Apply') } })
            } },
            params: { title: str('Apply payment', ['_title'], 'The heading'),
                payment: path('$.data.payments.pm2', ['children.payment.children.terms.<-record'], 'The payment applied') },
            slots: {} },
        { name: n('payment', 'payout-schedule'), summary: 'Payouts from the processor by date, as a chart and a list',
            purposes: ['payout schedule', 'when money arrives', 'upcoming payouts'],
            tree: { component: 'panel', _title: 'Payouts', children: {
                next: stats({ next: stat('Next payout', 1890.25, { format: 'currency', currency: 'USD' }),
                    month: stat('This month', 7170.5, { format: 'currency', currency: 'USD' }) }),
                chart: { component: 'chart', type: 'bar', _title: 'Payouts by date', x: 'date', legend: 'none',
                    format: 'currency', currency: 'USD', '<-records': '$.data.payouts',
                    series: { amount: { field: 'amount', _label: 'Amount' } } },
                table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.payouts', columns: {
                    date: { _title: 'Date', field: 'date', minWidth: '7rem' },
                    amount: { _title: 'Amount', field: 'amount', align: 'end', format: 'number' },
                    status: { _title: 'Status', field: 'status', hideBelow: 'sm' } } }
            } },
            params: { title: str('Payouts', ['_title'], 'The heading'),
                payouts: path('$.data.payouts', ['children.chart.<-records', 'children.table.<-items'], 'The payouts') },
            slots: {} }
    ]
});

// ==== money and people

// Shared by the subjects below
const finCurrency = (o = {}) => F.code(CURRENCY, 'Currency', { default: 'usd', ...o });
const finUsd = (title, field, more = {}) => [title, field, { align: 'end', format: 'currency', currency: 'USD', ...more }];
const finNum = (title, field, more = {}) => [title, field, { align: 'end', format: 'number', ...more }];
const finCode = (title, field, labels, more = {}) => [title, field, { options: options(labels), ...more }];
/** A bordered box around a chart, the chart carrying the heading */
const finChartBox = (title, children, extra = {}) => ({ component: 'panel', bordered: true,
    children: Object.fromEntries(Object.entries(children).map(([k, v]) => [k, { ...v, _title: title }])), ...extra });
const finCards = { recordgrid: { itemmin: 'calc({size.control.md} * 9)' } };
const finPeriod = u('time-period', 'period');
const finPeriodType = u('time-period', 'period-type');
const finCustomer = n('customer-relationship', 'customer');
const finOrderItem = n('order', 'order-item');
const finProduct = n('product', 'product');
const finJournalEntry = n('accounting', 'journal-entry');
const finJournalLine = n('accounting', 'journal-line');
const finInvoiceItem = n('invoice', 'invoice-item');
const finBudget = n('budget', 'budget');
const finEmployee = n('human-resources', 'employee');
const finFund = n('accounting', 'fund');
/** Two rules that keep `target` as `a - b` of a record whenever either changes */
function finDifference(binding, target, a, b) {
    const at = (f) => `coalesce($.data.${binding}.{id}.${f}, 0)`;
    return {
        [`${target}From${a[0].toUpperCase()}${a.slice(1)}`]: { when: { path: `$.data.${binding}.{id}.${a}` },
            do: [{ command: 'set', target: `$.data.${binding}.{id}.${target}`,
                value: `{{ round(coalesce($trigger, 0) - ${at(b)}, 2) }}` }] },
        [`${target}From${b[0].toUpperCase()}${b.slice(1)}`]: { when: { path: `$.data.${binding}.{id}.${b}` },
            do: [{ command: 'set', target: `$.data.${binding}.{id}.${target}`,
                value: `{{ round(${at(a)} - coalesce($trigger, 0), 2) }}` }] }
    };
}

// ---- invoice
const invoiceStatusLabels = { draft: 'Draft', issued: 'Issued', partiallyPaid: 'Partly paid', paid: 'Paid',
    overdue: 'Overdue', void: 'Void' };
const agingLabels = { current: 'Not yet due', upTo30: '1–30 days', upTo60: '31–60 days', upTo90: '61–90 days',
    over90: 'Over 90 days' };
const invoiceFlow = transitions(['draft', 'issued', 'partiallyPaid', 'paid'],
    { issued: ['paid', 'overdue', 'void'], partiallyPaid: ['overdue'], overdue: ['partiallyPaid', 'paid', 'void'],
        draft: ['void'] });
const invoice_ = bundle('invoice', {
    title: 'Invoices',
    sources: ['Silverston invoice (ideas)', 'schema.org Invoice (ideas)'],
    references: [
        { name: n('invoice', 'invoice-status'), summary: 'Where an invoice is in its life',
            values: values(invoiceStatusLabels) },
        { name: n('invoice', 'aging-bucket'), summary: 'How long an unpaid invoice is past its due date',
            values: values(agingLabels) }
    ],
    models: [
        { name: n('invoice', 'invoice'),
            summary: 'A bill sent or received: its number, dates, party, total and what is left to pay',
            purposes: ['bill a customer', 'bills from suppliers', 'what customers still owe', 'credit notes'],
            fields: { number: F.str('Number', { required: true }), issuedOn: F.date('Issued on'),
                dueOn: F.date('Due on'), billTo: F.ref(PARTY, 'Bill to'), billToName: F.str('Bill to name'),
                currency: finCurrency(), total: F.num('Total', { default: 0 }), paid: F.num('Paid', { default: 0 }),
                balance: F.num('Balance', { default: 0, description: 'Total less paid, kept by the logic' }),
                status: F.code(n('invoice', 'invoice-status'), 'Status', { default: 'draft' }),
                agingBucket: F.code(n('invoice', 'aging-bucket'), 'Aging', { default: 'current' }) },
            subtypes: {
                salesInvoice: { summary: 'An invoice to a customer', fields: { order: F.str('Order') } },
                bill: { summary: 'An invoice from a supplier, to pay', fields: { supplierNumber: F.str('Their number') } },
                creditNote: { summary: 'An invoice that gives money back against another',
                    fields: { credits: F.ref(n('invoice', 'invoice'), 'Credits invoice') } }
            } },
        { name: finInvoiceItem, summary: 'A line of an invoice: what was billed, how many and for how much',
            purposes: ['lines of an invoice', 'bill time and products', 'tax per line'],
            fields: { invoice: F.ref(n('invoice', 'invoice'), 'Invoice',
                    { description: 'Empty for a line not yet billed' }),
                description: F.str('Description', { required: true }),
                source: F.str('Source', { description: 'The order item, time entry or product billed' }),
                quantity: F.num('Quantity', { default: 1 }), unitPrice: F.num('Unit price', { default: 0 }),
                amount: F.num('Amount', { default: 0 }), tax: F.num('Tax', { default: 0 }) } },
        { name: n('invoice', 'payment-term'), summary: 'A term of an invoice: payment days, discount for early payment',
            purposes: ['payment terms of an invoice', 'early payment discount'],
            fields: { invoice: F.ref(n('invoice', 'invoice'), 'Invoice', { required: true }),
                termType: F.code(c('agreement', 'term-type'), 'Term', { required: true }),
                value: F.str('Value', { required: true }) } },
        { name: n('invoice', 'aging-summary'), summary: 'What is owed in one aging bucket, for the aging chart',
            purposes: ['aging of receivables', 'overdue amounts by age'],
            fields: { bucket: F.str('Age', { required: true }), amount: F.num('Owed', { default: 0 }),
                count: F.int('Invoices', { default: 0 }) } },
        composed(n('invoice', 'invoice-line'), 'invoiceLines',
            'An invoice line with its invoice’s number, party, due date and status, read-only for views',
            ['invoice lines with their invoice', 'what was billed to whom', 'billed lines across invoices'],
            { item: [finInvoiceItem, n('invoice', 'sample-invoice-items')],
                invoice: [n('invoice', 'invoice'), n('invoice', 'sample-invoices'), 'item.invoice'] },
            { invoiceNumber: F.str('Invoice', { from: 'invoice.number' }),
                billToName: F.str('Bill to', { from: 'invoice.billToName' }),
                dueOn: F.date('Due on', { from: 'invoice.dueOn' }),
                status: F.code(n('invoice', 'invoice-status'), 'Status', { from: 'invoice.status' }),
                description: F.str('Description', { from: 'item.description' }),
                quantity: F.num('Quantity', { from: 'item.quantity' }),
                unitPrice: F.num('Unit price', { from: 'item.unitPrice' }),
                amount: F.num('Amount', { from: 'item.amount' }),
                share: F.num('Share of the invoice (%)', { expression:
                    '$.invoice.total ? round($.item.amount / $.invoice.total * 100, 1) : 0' }) })
    ],
    lenses: [{ name: n('invoice', 'invoice-to-journal-entry'),
        summary: 'An invoice as a draft journal entry of the general ledger, dated when it was issued, its total as the debits and credits',
        from: n('invoice', 'invoice'), to: finJournalEntry,
        operations: { date: { op: 'rename', field: 'issuedOn', to: 'date' },
            memo: { op: 'compute', field: 'memo', expression: "'Invoice ' + $.number" },
            dropNumber: { op: 'remove', field: 'number' }, dropDue: { op: 'remove', field: 'dueOn' },
            dropBillTo: { op: 'remove', field: 'billTo' }, dropName: { op: 'remove', field: 'billToName' },
            dropOrder: { op: 'remove', field: 'order' }, dropTheirNumber: { op: 'remove', field: 'supplierNumber' },
            dropCredits: { op: 'remove', field: 'credits' },
            debits: { op: 'compute', field: 'debits', expression: '$.total < 0 ? 0 - $.total : $.total' },
            credits: { op: 'compute', field: 'credits', expression: '$.debits' },
            dropCurrency: { op: 'remove', field: 'currency' }, dropTotal: { op: 'remove', field: 'total' },
            dropPaid: { op: 'remove', field: 'paid' }, dropBalance: { op: 'remove', field: 'balance' },
            dropAging: { op: 'remove', field: 'agingBucket' }, dropSubtype: { op: 'remove', field: 'subtype' },
            dropStatus: { op: 'remove', field: 'status' }, draft: { op: 'add', field: 'status', default: 'draft' } } }],
    data: [
        { binding: 'invoices', dataset: n('invoice', 'sample-invoices'), model: n('invoice', 'invoice'), records: {
            inv1041: { subtype: 'salesInvoice', number: 'INV-1041', issuedOn: '2026-09-02', dueOn: '2026-10-02',
                billTo: 'acme', billToName: 'Acme Corporation', currency: 'usd', total: 12400, paid: 12400,
                balance: 0, status: 'paid', agingBucket: 'current' },
            inv1042: { subtype: 'salesInvoice', number: 'INV-1042', issuedOn: '2026-10-01', dueOn: '2026-10-31',
                billToName: 'Globex', currency: 'usd', total: 8600, paid: 3000, balance: 5600, status: 'overdue',
                agingBucket: 'upTo30' },
            inv1043: { subtype: 'salesInvoice', number: 'INV-1043', issuedOn: '2026-11-03', dueOn: '2026-12-03',
                billToName: 'Initech', currency: 'usd', total: 2150, paid: 0, balance: 2150, status: 'issued',
                agingBucket: 'current' },
            inv1044: { subtype: 'creditNote', number: 'CN-0007', issuedOn: '2026-11-10', dueOn: '2026-11-10',
                billToName: 'Globex', currency: 'usd', total: -400, paid: 0, balance: -400, status: 'issued',
                agingBucket: 'current', credits: 'inv1042' },
            bill0311: { subtype: 'bill', number: 'B-0311', issuedOn: '2026-08-20', dueOn: '2026-09-19',
                billToName: 'Tower Estates', currency: 'usd', total: 8000, paid: 0, balance: 8000, status: 'overdue',
                agingBucket: 'upTo90', supplierNumber: 'TE-55120' }
        } },
        { binding: 'invoiceItems', dataset: n('invoice', 'sample-invoice-items'), model: finInvoiceItem, records: {
            design: { invoice: 'inv1042', description: 'Design work, October', source: 'timeEntry', quantity: 40,
                unitPrice: 150, amount: 6000, tax: 0 },
            licences: { invoice: 'inv1042', description: 'Licences', source: 'product', quantity: 10, unitPrice: 200,
                amount: 2000, tax: 0 },
            hosting: { invoice: 'inv1042', description: 'Hosting', source: 'product', quantity: 1, unitPrice: 600,
                amount: 600, tax: 0 },
            chairs1041: { invoice: 'inv1041', description: 'Oak chairs', source: 'orderItem', quantity: 10,
                unitPrice: 960, amount: 9600, tax: 0 },
            fitting1041: { invoice: 'inv1041', description: 'Delivery and fitting', source: 'product', quantity: 1,
                unitPrice: 2800, amount: 2800, tax: 0 },
            advice1043: { invoice: 'inv1043', description: 'Room planning, November', source: 'timeEntry', quantity: 10,
                unitPrice: 150, amount: 1500, tax: 0 },
            hosting1043: { invoice: 'inv1043', description: 'Hosting', source: 'product', quantity: 1, unitPrice: 650,
                amount: 650, tax: 0 },
            credit1044: { invoice: 'inv1044', description: 'Licences returned', source: 'product', quantity: -2,
                unitPrice: 200, amount: -400, tax: 0 },
            rent0311: { invoice: 'bill0311', description: 'Showroom rent, August', quantity: 1, unitPrice: 8000,
                amount: 8000, tax: 0 }
        } },
        { binding: 'aging', dataset: n('invoice', 'sample-aging'), model: n('invoice', 'aging-summary'), records: {
            current: { bucket: 'Not yet due', amount: 2150, count: 1 },
            upTo30: { bucket: '1–30 days', amount: 5600, count: 1 },
            upTo60: { bucket: '31–60 days', amount: 0, count: 0 },
            upTo90: { bucket: '61–90 days', amount: 8000, count: 1 },
            over90: { bucket: 'Over 90 days', amount: 0, count: 0 }
        } }
    ],
    logic: [{ name: n('invoice', 'logic'),
        needs: { invoices: { model: n('invoice', 'invoice') }, invoiceItems: { model: finInvoiceItem } }, units: rules({
        ...keep('invoiceItems', 'amount',
            'coalesce($.data.invoiceItems.{id}.quantity, 0) * coalesce($.data.invoiceItems.{id}.unitPrice, 0)',
            ['quantity', 'unitPrice']),
        ...sumInto('invoices', 'total', 'invoiceItems', 'amount', 'invoice'),
        invoiceFlow: statusFlow('invoices', invoiceFlow), ...datesOrdered('invoices', 'issuedOn', 'dueOn'),
        ...finDifference('invoices', 'balance', 'total', 'paid'),
        paidInFull: { when: { path: '$.data.invoices.{id}.balance',
            if: "$trigger <= 0 && $.data.invoices.{id}.total > 0 && $.data.invoices.{id}.status !== 'paid'" },
            do: [{ command: 'set', target: '$.data.invoices.{id}.status', value: 'paid' }] },
        noEditIssued: { when: { path: '$.data.invoices.{id}.number',
            if: "$previous !== undefined && $.data.invoices.{id}.status !== 'draft'" },
            do: [{ command: 'reject', reason: 'invoices: the number of an issued invoice does not change' }] }
    }) }],
    components: [{ name: n('invoice', 'invoice-card'),
        summary: 'An invoice on a card: its number, who it bills, the balance and the status', category: 'content',
        purposes: ['invoice card', 'invoice at a glance', 'what an invoice still owes'],
        tree: { component: 'card', padding: 'sm', _title: 'INV-1042', _subtitle: 'Globex', children: {
            balance: { component: 'stat', size: 'sm', _label: 'Balance', format: 'currency', currency: 'USD', value: 5600 },
            due: { component: 'panel', padding: 'none', layout: { type: 'row', gap: 'sm' }, children: {
                status: { component: 'badge', tone: 'danger', _text: 'Overdue' },
                date: { component: 'text', muted: true, _text: 'Due Oct 31' } } } } },
        exposes: exposing({ _title: 'The invoice number', _subtitle: 'Who it bills',
            'children.balance.value': 'What is left to pay', 'children.balance.currency': 'The currency code',
            'children.due.children.status._text': 'Its status', 'children.due.children.status.tone': 'The color of the status',
            'children.due.children.date._text': 'When it is due' }) }],
    patterns: [
        { name: n('invoice', 'invoices-list'), summary: 'Every invoice with its party, due date, total and balance',
            purposes: ['list of invoices', 'what customers owe', 'invoices by status'],
            ...tableScreen({ phone: 2, id: 'invoicesList', title: 'Invoices', records: '$.data.invoices', add: 'New invoice',
                cols: { number: 'Number', billToName: 'Bill to', dueOn: 'Due',
                    status: finCode('Status', 'status', invoiceStatusLabels),
                    total: finUsd('Total', 'total'), balance: finUsd('Balance', 'balance') } }) },
        { name: n('invoice', 'printable-invoice'),
            summary: 'An invoice as it is printed: who it is for, its lines and what is due',
            purposes: ['print an invoice', 'send an invoice as a PDF', 'invoice with lines and totals'],
            tree: { component: 'panel', '<-_title': '$.data.invoices.inv1042.number', children: {
                head: { component: 'panel', padding: 'none', layout: grid(2), children: {
                    to: section('Bill to', { terms: terms('$.data.invoices.inv1042',
                        { billToName: 'Name', issuedOn: 'Issued on', dueOn: 'Due on' }) }),
                    due: section('Amount due', { total: { component: 'stat', _label: 'Balance', format: 'currency',
                        currency: 'USD', '<-value': '$.data.invoices.inv1042.balance' },
                    paid: terms('$.data.invoices.inv1042', { total: ['Total', { format: 'currency', currency: 'USD' }],
                        paid: ['Paid', { format: 'currency', currency: 'USD' }] }) })
                } },
                lines: section('Lines', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.invoiceItems',
                    where: { invoice: 'inv1042' }, columns: {
                        description: { _title: 'Description', field: 'description', minWidth: '8.75rem' },
                        quantity: { _title: 'Quantity', field: 'quantity', align: 'end', format: 'number',
                            hideBelow: 'sm' },
                        unitPrice: { _title: 'Unit price', field: 'unitPrice', align: 'end', format: 'currency',
                            currency: 'USD', hideBelow: 'sm' },
                        amount: { _title: 'Amount', field: 'amount', align: 'end', format: 'currency',
                            currency: 'USD', total: 'sum' } } } }),
                actions: { component: 'toolbar', align: 'end',
                    children: { print: { component: 'button', variant: 'ghost', icon: 'printer', _title: 'Print' },
                        send: { component: 'button', icon: 'send', _title: 'Send' } } }
            } },
            params: { invoice: path('$.data.invoices.inv1042', ['children.head.children.to.children.terms.<-record',
                'children.head.children.due.children.paid.<-record'], 'The invoice printed'),
            lines: path('$.data.invoiceItems', ['children.lines.children.table.<-items'], 'The lines of the invoice') },
            slots: {} },
        { name: n('invoice', 'aging-chart'), summary: 'What customers owe by how long it is overdue, as bars and a table',
            purposes: ['aging of receivables', 'how overdue our invoices are', 'collections report'],
            tree: { component: 'panel', _title: 'Aging', layout: grid(3), children: {
                chart: finChartBox('Owed by age', { chart: { component: 'chart', type: 'bar', x: 'bucket', legend: 'none',
                    format: 'currency', currency: 'USD', '<-records': '$.data.aging',
                    series: { amount: { field: 'amount', _label: 'Owed' } } } }, { placement: { span: 2 } }),
                table: section('By age', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.aging', columns: {
                    bucket: { _title: 'Age', field: 'bucket' },
                    amount: { _title: 'Owed', field: 'amount', align: 'end', format: 'currency', currency: 'USD',
                        total: 'sum' } } } })
            } },
            params: { title: str('Aging', ['_title'], 'The heading'),
                aging: path('$.data.aging', ['children.chart.children.chart.<-records', 'children.table.children.table.<-items'],
                    'What is owed per aging bucket') },
            slots: {} },
        { name: n('invoice', 'statement'), summary: 'A statement for one customer: what is open and the balance due',
            purposes: ['customer statement', 'open invoices of a customer', 'remind a customer what they owe'],
            tree: { component: 'panel', _title: 'Statement: Globex', children: {
                stats: { component: 'panel', padding: 'none', layout: grid(3), children: {
                    open: { component: 'stat', _label: 'Open invoices', value: 2 },
                    due: { component: 'stat', _label: 'Balance due', format: 'currency', currency: 'USD', value: 5200 },
                    overdue: { component: 'stat', _label: 'Overdue', format: 'currency', currency: 'USD', value: 5600, tone: 'danger' } } },
                table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.invoices', where: { billToName: 'Globex' }, columns: {
                    number: { _title: 'Number', field: 'number', minWidth: '7.5rem' },
                    dueOn: { _title: 'Due', field: 'dueOn', hideBelow: 'sm' },
                    balance: { _title: 'Balance', field: 'balance', align: 'end', format: 'currency', currency: 'USD',
                        total: 'sum' } } }
            } },
            params: { title: str('Statement: Globex', ['_title'], 'The heading'),
                invoices: path('$.data.invoices', ['children.table.<-items'], 'The invoices of the customer') },
            slots: {} }
    ]
});

// ---- subscription
const subscriptionLabels = { trialing: 'Trial', active: 'Active', pastDue: 'Past due', canceled: 'Canceled' };
const subscriptionFlow = transitions(['trialing', 'active', 'pastDue'],
    { trialing: ['canceled'], active: ['canceled'], pastDue: ['active', 'canceled'] });
const subscription_ = bundle('subscription', {
    title: 'Subscriptions',
    sources: ['Silverston agreements and billing (ideas)'],
    references: [{ name: n('subscription', 'subscription-status'), summary: 'Where a subscription is in its life',
        values: values(subscriptionLabels) }],
    models: [
        { name: n('subscription', 'plan'), summary: 'A plan customers subscribe to: its price, billing interval and allowance',
            purposes: ['pricing plans', 'compare plans', 'what a plan includes'],
            fields: { name: F.str('Name', { required: true }), price: F.num('Price', { default: 0 }),
                currency: finCurrency(), interval: F.code(finPeriodType, 'Billed every', { default: 'month' }),
                allowance: F.num('Allowance', { description: 'Units of the meter included each period' }),
                meter: F.str('Meter', { description: 'What the allowance counts, such as API calls or seats' }),
                features: F.arr('Features') } },
        { name: n('subscription', 'subscription'),
            summary: 'A customer on a plan: its status, current period, use so far and any overage',
            purposes: ['customers and their plans', 'billing overview of a customer', 'usage this period',
                'past due subscriptions'],
            fields: { customer: F.ref(finCustomer, 'Customer'), customerName: F.str('Customer name'),
                plan: F.ref(n('subscription', 'plan'), 'Plan', { required: true }), planName: F.str('Plan name'),
                status: F.code(n('subscription', 'subscription-status'), 'Status', { default: 'trialing' }),
                periodStart: F.date('Period starts'), periodEnd: F.date('Period ends'),
                allowance: F.num('Allowance', { default: 0 }), used: F.num('Used this period', { default: 0 }),
                overage: F.num('Overage', { default: 0, description: 'Use beyond the allowance, kept by the logic' }),
                stopped: F.bool('Stopped at the cap', { default: false }) } },
        { name: n('subscription', 'usage-record'), summary: 'Use of a metered subscription: how much, of what, when',
            purposes: ['metered usage', 'usage over time', 'bill by use'],
            fields: { subscription: F.ref(n('subscription', 'subscription'), 'Subscription', { required: true }),
                quantity: F.num('Quantity', { required: true }), at: F.date('On', { required: true }),
                meter: F.str('Meter') } },
        { name: n('subscription', 'spending-cap'), summary: 'The most a subscription may spend in a period',
            purposes: ['budget cap on usage', 'stop spending at a limit'],
            fields: { subscription: F.ref(n('subscription', 'subscription'), 'Subscription', { required: true }),
                amount: F.num('Cap', { required: true }), currency: finCurrency() } },
        composed(n('subscription', 'subscription-summary'), 'subscriptionSummaries',
            'A subscription with its plan’s name, price and meter, read-only for views',
            ['subscriptions with their plan', 'revenue per subscriber', 'use against the plan'],
            { subscription: [n('subscription', 'subscription'), n('subscription', 'sample-subscriptions')],
                plan: [n('subscription', 'plan'), n('subscription', 'sample-plans'), 'subscription.plan'] },
            { customerName: F.str('Customer', { from: 'subscription.customerName' }),
                planName: F.str('Plan', { from: 'plan.name' }), price: F.num('Price', { from: 'plan.price' }),
                meter: F.str('Meter', { from: 'plan.meter' }),
                status: F.code(n('subscription', 'subscription-status'), 'Status', { from: 'subscription.status' }),
                periodEnd: F.date('Period ends', { from: 'subscription.periodEnd' }),
                allowance: F.num('Allowance', { from: 'subscription.allowance' }),
                used: F.num('Used this period', { from: 'subscription.used' }),
                usedShare: F.num('Used (%)', { expression:
                    '$.subscription.allowance ? round($.subscription.used / $.subscription.allowance * 100) : 0' }) })
    ],
    lenses: [{ name: n('subscription', 'usage-to-invoice-item'),
        summary: 'Usage as an invoice line: its quantity billed, described by its meter',
        from: n('subscription', 'usage-record'), to: finInvoiceItem,
        operations: { describe: { op: 'compute', field: 'description', expression: "'Usage: ' + $.meter" },
            source: { op: 'add', field: 'source', default: 'usageRecord' },
            dropSubscription: { op: 'remove', field: 'subscription' }, dropAt: { op: 'remove', field: 'at' },
            dropMeter: { op: 'remove', field: 'meter' }, amount: { op: 'add', field: 'amount', default: 0 } } }],
    data: [
        { binding: 'plans', dataset: n('subscription', 'sample-plans'), model: n('subscription', 'plan'), records: {
            starter: { name: 'Starter', price: 0, currency: 'usd', interval: 'month', allowance: 1000,
                meter: 'API calls', features: ['One project', 'Community help'] },
            team: { name: 'Team', price: 49, currency: 'usd', interval: 'month', allowance: 50000,
                meter: 'API calls', features: ['Ten projects', 'Email help', 'Sharing'] },
            business: { name: 'Business', price: 490, currency: 'usd', interval: 'month', allowance: 1000000,
                meter: 'API calls', features: ['Unlimited projects', 'SSO', 'Priority help'] }
        } },
        { binding: 'subscriptions', dataset: n('subscription', 'sample-subscriptions'),
            model: n('subscription', 'subscription'), records: {
            acmeTeam: { customerName: 'Acme Corporation', plan: 'business', planName: 'Business', status: 'active',
                periodStart: '2026-11-01', periodEnd: '2026-11-30', allowance: 1000000, used: 640000, overage: 0,
                stopped: false },
            globexTeam: { customerName: 'Globex', plan: 'team', planName: 'Team', status: 'pastDue', periodStart: '2026-11-01',
                periodEnd: '2026-11-30', allowance: 50000, used: 58200, overage: 8200, stopped: false },
            initechTrial: { customerName: 'Initech', plan: 'starter', planName: 'Starter', status: 'trialing', periodStart: '2026-11-20',
                periodEnd: '2026-12-04', allowance: 1000, used: 310, overage: 0, stopped: false }
        } },
        { binding: 'usageRecords', dataset: n('subscription', 'sample-usage-records'),
            model: n('subscription', 'usage-record'), records: {
            wk1: { subscription: 'globexTeam', quantity: 12100, at: '2026-11-07', meter: 'API calls' },
            wk2: { subscription: 'globexTeam', quantity: 14800, at: '2026-11-14', meter: 'API calls' },
            wk3: { subscription: 'globexTeam', quantity: 15900, at: '2026-11-21', meter: 'API calls' },
            wk4: { subscription: 'globexTeam', quantity: 15400, at: '2026-11-28', meter: 'API calls' }
        } }
    ],
    logic: [{ name: n('subscription', 'logic'),
        needs: { subscriptions: { model: n('subscription', 'subscription') } }, units: rules({
        subscriptionFlow: statusFlow('subscriptions', subscriptionFlow),
        ...datesOrdered('subscriptions', 'periodStart', 'periodEnd'),
        overageFromUse: { when: { path: '$.data.subscriptions.{id}.used' },
            do: [{ command: 'set', target: '$.data.subscriptions.{id}.overage',
                value: '{{ $trigger > $.data.subscriptions.{id}.allowance ? $trigger - $.data.subscriptions.{id}.allowance : 0 }}' }] },
        overageFromAllowance: { when: { path: '$.data.subscriptions.{id}.allowance' },
            do: [{ command: 'set', target: '$.data.subscriptions.{id}.overage',
                value: '{{ $.data.subscriptions.{id}.used > $trigger ? $.data.subscriptions.{id}.used - $trigger : 0 }}' }] },
        allowanceExhausted: { when: { path: '$.data.subscriptions.{id}.overage',
            if: "$trigger > 0 && $.data.subscriptions.{id}.status === 'trialing'" },
            do: [{ command: 'set', target: '$.data.subscriptions.{id}.stopped', value: true }] }
    }) }],
    components: [{ name: n('subscription', 'plan-card'),
        summary: 'A plan on a card: its name, meter, price per month and a button to choose it', category: 'content',
        purposes: ['pricing plan card', 'plan price and allowance', 'choose a plan card'],
        tree: { component: 'card', _title: 'Team', _subtitle: 'API calls', children: {
            price: { component: 'stat', _label: 'Per month', format: 'currency', currency: 'USD', value: 49 },
            allowance: { component: 'stat', size: 'sm', _label: 'Included', format: 'number', value: 50000 },
            choose: { component: 'toolbar', align: 'end', children: { pick: { component: 'button',
                size: 'sm', variant: 'soft', _title: 'Choose' } } } } },
        exposes: exposing({ _title: 'The plan', _subtitle: 'What its allowance counts',
            'children.price.value': 'The price per month', 'children.allowance.value': 'How much is included',
            'children.choose.children.pick._title': 'The button text' }) }],
    patterns: [
        { name: n('subscription', 'plan-comparison'), summary: 'The plans side by side: price, allowance and features',
            purposes: ['compare pricing plans', 'choose a plan', 'upgrade a subscription'],
            tree: { component: 'panel', _title: 'Plans', children: {
                plans: { component: 'recordGrid', '<-records': '$.data.plans', theme: finCards,
                    row: { component: n('subscription', 'plan-card'), '<-_title': '$row.name',
                        '<-_subtitle': '$row.meter', children: { price: { '<-value': '$row.price' },
                            allowance: { '<-value': '$row.allowance' } } } }
            } },
            params: { title: str('Plans', ['_title'], 'The heading'),
                plans: path('$.data.plans', ['children.plans.<-records'], 'The plans') },
            slots: {} },
        { name: n('subscription', 'billing-overview'),
            summary: 'A customer’s subscription: plan, period, use against the allowance and overage',
            purposes: ['billing overview', 'how much of the allowance is used', 'current billing period'],
            tree: { component: 'panel', _title: 'Billing', layout: grid(2), children: {
                plan: section('Subscription', { terms: terms('$.data.subscriptions.globexTeam',
                    { customerName: 'Customer', planName: 'Plan',
                        status: ['Status', { options: options(subscriptionLabels) }],
                        periodStart: 'Period starts', periodEnd: 'Period ends' }) }),
                use: section('Use this period', {
                    used: { component: 'meter', _label: 'API calls', '<-value': '$.data.subscriptions.globexTeam.used',
                        max: 60000, high: 50000, format: 'number' },
                    numbers: terms('$.data.subscriptions.globexTeam', { allowance: ['Included', { format: 'number' }],
                        used: ['Used', { format: 'number' }], overage: ['Overage', { format: 'number' }] }) })
            } },
            params: { title: str('Billing', ['_title'], 'The heading'),
                subscription: path('$.data.subscriptions.globexTeam', ['children.plan.children.terms.<-record',
                    'children.use.children.numbers.<-record'], 'The subscription shown') },
            slots: {} },
        { name: n('subscription', 'usage-chart'), summary: 'Use of a subscription over the period, as a line',
            purposes: ['usage over time', 'API calls per week', 'trend of metered use'],
            tree: { component: 'panel', _title: 'Usage', children: {
                chart: { component: 'chart', type: 'area', x: 'at', legend: 'none', _title: 'API calls per week',
                    '<-records': '$.data.usageRecords', series: { quantity: { field: 'quantity', _label: 'Calls' } } }
            } },
            params: { title: str('Usage', ['_title'], 'The heading'),
                usage: path('$.data.usageRecords', ['children.chart.<-records'], 'The usage records') },
            slots: {} },
        { name: n('subscription', 'subscriptions-list'), summary: 'Every subscription with its plan, status and use',
            purposes: ['list of subscribers', 'past due subscriptions', 'who is on which plan'],
            ...tableScreen({ phone: 2, id: 'subscriptionsList', title: 'Subscriptions', records: '$.data.subscriptions',
                add: 'New subscription',
                cols: { customerName: 'Customer', status: finCode('Status', 'status', subscriptionLabels),
                    planName: 'Plan', used: finNum('Used', 'used'), overage: finNum('Overage', 'overage') } }) }
    ]
});

// ---- accounting
const accountTypeLabels = { asset: 'Asset', liability: 'Liability', equity: 'Equity', revenue: 'Revenue',
    expense: 'Expense' };
const entryLabels = { draft: 'Draft', posted: 'Posted', reversed: 'Reversed' };
const entryFlow = transitions(['draft', 'posted', 'reversed']);
const ledgerForms = ['smallBusiness', 'enterprise', 'government', 'nonProfit'];
const accounting_ = bundle('accounting', {
    title: 'Accounting',
    fits: fitsOf(['soleProprietor', 'household', ...ledgerForms]),
    sources: ['Silverston accounting (ideas)', 'Fowler accounts and posting rules (ideas)'],
    references: [
        { name: n('accounting', 'account-type'), summary: 'The five kinds of ledger account',
            values: values(accountTypeLabels) },
        { name: n('accounting', 'entry-status'), summary: 'Where a journal entry is in its life',
            values: values(entryLabels) },
        { name: n('accounting', 'cash-category'), summary: 'What money in a cash book came in or went out for',
            values: values({ sales: 'Sales', fees: 'Fees', supplies: 'Supplies', rent: 'Rent', travel: 'Travel',
                utilities: 'Utilities', owner: 'Owner draws and deposits', other: 'Other' }) },
        { name: n('accounting', 'cash-account'), summary: 'Where the money of a cash book is kept',
            values: values({ bank: 'Bank account', cash: 'Cash', card: 'Card' }) },
        { name: n('accounting', 'cash-direction'), summary: 'Whether money came in or went out',
            values: values({ in: 'In', out: 'Out' }) },
        { name: n('accounting', 'fund-restriction'), summary: 'Whether a donor restricted the use of money',
            values: values({ unrestricted: 'Without donor restrictions',
                withDonorRestrictions: 'With donor restrictions' }) },
        { name: n('accounting', 'us-small-business-accounts'),
            summary: 'A chart of accounts template for a small US business, as a hierarchy',
            values: { assets: { label: 'Assets' }, cashAtBank: { label: 'Cash at bank', parent: 'assets' },
                receivables: { label: 'Accounts receivable', parent: 'assets' },
                liabilities: { label: 'Liabilities' }, payables: { label: 'Accounts payable', parent: 'liabilities' },
                salesTaxPayable: { label: 'Sales tax payable', parent: 'liabilities' },
                equity: { label: 'Equity' }, ownersEquity: { label: 'Owner’s equity', parent: 'equity' },
                revenue: { label: 'Revenue' }, salesRevenue: { label: 'Sales', parent: 'revenue' },
                expenses: { label: 'Expenses' }, rentExpense: { label: 'Rent', parent: 'expenses' },
                wagesExpense: { label: 'Wages', parent: 'expenses' } } }
    ],
    models: [
        { name: n('accounting', 'cash-entry'), fits: fitsOf(['soleProprietor', 'household']),
            summary: 'A line of a cash book: money in or out, on a date, for a category, with its receipt',
            purposes: ['simple bookkeeping', 'cash book of a sole proprietor', 'income and expenses',
                'household accounts'],
            fields: { date: F.date('Date', { required: true }), amount: F.num('Amount', { required: true }),
                currency: finCurrency(), direction: F.code(n('accounting', 'cash-direction'), 'In or out',
                    { required: true }),
                category: F.code(n('accounting', 'cash-category'), 'Category', { required: true }),
                account: F.code(n('accounting', 'cash-account'), 'Account', { default: 'bank' }),
                memo: F.str('Memo'), receipt: F.obj('Receipt', { description: 'The stream record of the receipt' }) } },
        { name: n('accounting', 'ledger-account'), fits: fitsOf(ledgerForms),
            summary: 'An account of the chart of accounts: its code, name, type, parent and balance',
            purposes: ['chart of accounts', 'ledger accounts', 'account balances'],
            fields: { code: F.str('Code', { required: true }), name: F.str('Name', { required: true }),
                accountType: F.code(n('accounting', 'account-type'), 'Type', { required: true }),
                parent: F.ref(n('accounting', 'ledger-account'), 'Under'),
                balance: F.num('Balance', { default: 0 }) } },
        { name: n('accounting', 'accounting-period'), fits: fitsOf(ledgerForms),
            summary: 'A period of the books, open for posting or closed',
            purposes: ['close the books for a month', 'periods open for posting'],
            fields: { name: F.str('Name', { required: true }), period: F.ref(finPeriod, 'Period'),
                closed: F.bool('Closed', { default: false }) } },
        { name: finJournalEntry, fits: fitsOf(ledgerForms),
            summary: 'A journal entry: its date, period, memo and its lines of debits and credits, which balance',
            purposes: ['post a journal entry', 'double-entry bookkeeping', 'debits and credits that balance'],
            fields: { date: F.date('Date', { required: true }),
                period: F.ref(n('accounting', 'accounting-period'), 'Period'), memo: F.str('Memo'),
                status: F.code(n('accounting', 'entry-status'), 'Status', { default: 'draft' }),
                lines: F.obj('Lines', { description: 'An ordered map of { account, debit, credit, memo }' }),
                debits: F.num('Debits', { default: 0 }), credits: F.num('Credits', { default: 0 }) } },
        { name: finJournalLine, fits: fitsOf(ledgerForms),
            summary: 'A posted line of the ledger: the account it moves, debit or credit, and its entry',
            purposes: ['general ledger lines', 'movements of an account', 'debits and credits by account'],
            fields: { entry: F.ref(finJournalEntry, 'Entry', { required: true }), date: F.date('Date'),
                account: F.ref(n('accounting', 'ledger-account'), 'Account', { required: true }),
                accountName: F.str('Account name'), debit: F.num('Debit', { default: 0 }),
                credit: F.num('Credit', { default: 0 }), memo: F.str('Memo'), costCenter: F.str('Cost center'),
                project: F.ref(n('project', 'project'), 'Project') } },
        { name: n('accounting', 'bank-statement-line'), fits: fitsOf(ledgerForms),
            summary: 'A line of a bank statement, matched to a ledger line when reconciled',
            purposes: ['reconcile the bank', 'match bank lines to the ledger'],
            fields: { date: F.date('Date', { required: true }), description: F.str('Description'),
                amount: F.num('Amount', { required: true }), matched: F.ref(finJournalLine, 'Matched line'),
                reconciled: F.bool('Reconciled', { default: false }) } },
        { name: finFund, fits: fitsOf(['nonProfit', 'government']),
            summary: 'A fund of a non-profit or public body: its purpose and whether donors restricted it',
            purposes: ['funds of a non-profit', 'restricted and unrestricted money'],
            fields: { name: F.str('Name', { required: true }),
                restriction: F.code(n('accounting', 'fund-restriction'), 'Restriction', { default: 'unrestricted' }),
                purpose: F.str('Purpose') } },
        { name: n('accounting', 'fund-line'), fits: fitsOf(['nonProfit', 'government']), extends: finJournalLine,
            summary: 'A ledger line of a fund ledger: the general ledger line with its fund and restriction',
            purposes: ['fund accounting', 'lines by fund', 'net assets with donor restrictions'],
            fields: { fund: F.ref(finFund, 'Fund'),
                restriction: F.code(n('accounting', 'fund-restriction'), 'Restriction', { default: 'unrestricted' }) } },
        { name: n('accounting', 'release'), fits: fitsOf(['nonProfit', 'government']),
            summary: 'A release of net assets from a donor restriction, once its purpose is met',
            purposes: ['release restricted funds', 'purpose met for a grant'],
            fields: { fund: F.ref(finFund, 'Fund', { required: true }), amount: F.num('Amount', { required: true }),
                date: F.date('Date', { required: true }), reason: F.str('Reason') } },
        { name: n('accounting', 'statement-row'),
            summary: 'A row of a financial statement: a heading or account and its amount this and last period',
            purposes: ['balance sheet', 'income statement', 'trial balance', 'statement of activities'],
            fields: { label: F.str('Line', { required: true }), amount: F.num('This period', { default: 0 }),
                prior: F.num('Last period', { default: 0 }), section: F.str('Section') } }
    ],
    lenses: [
        { name: n('accounting', 'cash-entry-to-journal-entry'),
            summary: 'A cash book entry as a draft journal entry of the general ledger, when a business outgrows its cash book',
            from: n('accounting', 'cash-entry'), to: finJournalEntry,
            operations: { memo: { op: 'compute', field: 'memo', expression: '$.memo ? $.memo : $.category' },
                debits: { op: 'compute', field: 'debits', expression: '$.amount' },
                credits: { op: 'compute', field: 'credits', expression: '$.amount' },
                dropAmount: { op: 'remove', field: 'amount' }, dropCurrency: { op: 'remove', field: 'currency' },
                dropDirection: { op: 'remove', field: 'direction' }, dropCategory: { op: 'remove', field: 'category' },
                dropAccount: { op: 'remove', field: 'account' }, dropReceipt: { op: 'remove', field: 'receipt' },
                draft: { op: 'add', field: 'status', default: 'draft' } } },
        { name: n('accounting', 'journal-line-to-fund-line'),
            summary: 'A general ledger line as a fund ledger line, unrestricted until a fund is named',
            from: finJournalLine, to: n('accounting', 'fund-line'),
            operations: { restriction: { op: 'add', field: 'restriction', default: 'unrestricted' } } }
    ],
    data: [
        { binding: 'cashEntries', dataset: n('accounting', 'sample-cash-entries'), model: n('accounting', 'cash-entry'),
            records: {
            sale1: { date: '2026-11-03', amount: 1200, currency: 'usd', direction: 'in', category: 'sales',
                account: 'bank', memo: 'Logo design for Initech' },
            rent1: { date: '2026-11-05', amount: 650, currency: 'usd', direction: 'out', category: 'rent',
                account: 'bank', memo: 'Studio rent' },
            supplies1: { date: '2026-11-12', amount: 84.5, currency: 'usd', direction: 'out', category: 'supplies',
                account: 'card', memo: 'Paper and ink' },
            sale2: { date: '2026-11-20', amount: 900, currency: 'usd', direction: 'in', category: 'sales',
                account: 'bank', memo: 'Website update' }
        } },
        { binding: 'ledgerAccounts', dataset: n('accounting', 'sample-ledger-accounts'),
            model: n('accounting', 'ledger-account'), records: {
            assets: { code: '1000', name: 'Assets', accountType: 'asset', balance: 58400 },
            bank: { code: '1010', name: 'Cash at bank', accountType: 'asset', parent: 'assets', balance: 42000 },
            receivable: { code: '1200', name: 'Accounts receivable', accountType: 'asset', parent: 'assets',
                balance: 16400 },
            liabilities: { code: '2000', name: 'Liabilities', accountType: 'liability', balance: 11800 },
            payable: { code: '2100', name: 'Accounts payable', accountType: 'liability', parent: 'liabilities',
                balance: 9200 },
            payrollTaxes: { code: '2200', name: 'Payroll taxes due', accountType: 'liability', parent: 'liabilities',
                balance: 2600 },
            revenue: { code: '4000', name: 'Revenue', accountType: 'revenue', balance: 86000 },
            sales: { code: '4100', name: 'Sales', accountType: 'revenue', parent: 'revenue', balance: 86000 },
            donations: { code: '4200', name: 'Donations', accountType: 'revenue', parent: 'revenue', balance: 0 },
            expenses: { code: '6000', name: 'Expenses', accountType: 'expense', balance: 39400 },
            rent: { code: '6100', name: 'Rent', accountType: 'expense', parent: 'expenses', balance: 8000 },
            wages: { code: '6200', name: 'Wages', accountType: 'expense', parent: 'expenses', balance: 31400 }
        } },
        { binding: 'accountingPeriods', dataset: n('accounting', 'sample-accounting-periods'),
            model: n('accounting', 'accounting-period'), records: {
            oct2026: { name: 'October 2026', closed: true }, nov2026: { name: 'November 2026', closed: false }
        } },
        { binding: 'journalEntries', dataset: n('accounting', 'sample-journal-entries'), model: finJournalEntry,
            records: {
            je199: { date: '2026-10-28', period: 'oct2026', memo: 'October payroll', status: 'posted',
                lines: { wages: { account: 'wages', debit: 31400, credit: 0 },
                    bank: { account: 'bank', debit: 0, credit: 22900 },
                    taxes: { account: 'payrollTaxes', debit: 0, credit: 8500 } }, debits: 31400, credits: 31400 },
            je201: { date: '2026-11-03', period: 'nov2026', memo: 'Invoice INV-1043', status: 'posted',
                lines: { receivable: { account: 'receivable', debit: 2150, credit: 0 },
                    sales: { account: 'sales', debit: 0, credit: 2150 } }, debits: 2150, credits: 2150 },
            je202: { date: '2026-11-05', period: 'nov2026', memo: 'November rent', status: 'draft',
                lines: { rent: { account: 'rent', debit: 2000, credit: 0 },
                    bank: { account: 'bank', debit: 0, credit: 2000 } }, debits: 2000, credits: 2000 }
        } },
        { binding: 'journalLines', dataset: n('accounting', 'sample-journal-lines'), model: finJournalLine, records: {
            jl201a: { entry: 'je201', date: '2026-11-03', account: 'receivable', accountName: 'Accounts receivable',
                debit: 2150, credit: 0, memo: 'Invoice INV-1043' },
            jl201b: { entry: 'je201', date: '2026-11-03', account: 'sales', accountName: 'Sales', debit: 0,
                credit: 2150, memo: 'Invoice INV-1043' },
            jl199a: { entry: 'je199', date: '2026-10-28', account: 'wages', accountName: 'Wages', debit: 31400,
                credit: 0, memo: 'October payroll' },
            jl199b: { entry: 'je199', date: '2026-10-28', account: 'bank', accountName: 'Cash at bank', debit: 0,
                credit: 22900, memo: 'October payroll' },
            jl199c: { entry: 'je199', date: '2026-10-28', account: 'payrollTaxes', accountName: 'Payroll taxes due',
                debit: 0, credit: 8500, memo: 'October payroll' }
        } },
        { binding: 'bankLines', dataset: n('accounting', 'sample-bank-lines'),
            model: n('accounting', 'bank-statement-line'), records: {
            bl1: { date: '2026-10-28', description: 'PAYROLL OCT', amount: -22900, matched: 'jl199b', reconciled: true },
            bl2: { date: '2026-11-06', description: 'TOWER ESTATES RENT', amount: -2000, reconciled: false },
            bl3: { date: '2026-11-15', description: 'GLOBEX PAYMENT', amount: 3000, reconciled: false }
        } },
        { binding: 'statementRows', dataset: n('accounting', 'sample-statement-rows'),
            model: n('accounting', 'statement-row'), records: {
            sales: { label: 'Sales', amount: 86000, prior: 74000, section: 'Income' },
            wages: { label: 'Wages', amount: 28800, prior: 27000, section: 'Outgoings' },
            rent: { label: 'Rent', amount: 8000, prior: 8000, section: 'Outgoings' },
            net: { label: 'Net income', amount: 49200, prior: 39000, section: 'Result' }
        } }
    ],
    logic: [{ name: n('accounting', 'logic'),
        needs: { journalEntries: { model: finJournalEntry },
            accountingPeriods: { model: n('accounting', 'accounting-period') },
            journalLines: { model: finJournalLine },
            ledgerAccounts: { model: n('accounting', 'ledger-account') } }, units: rules({
        ...sumInto('ledgerAccounts', 'balance', 'ledgerAccounts', 'balance', 'parent'),
        entryFlow: statusFlow('journalEntries', entryFlow),
        debitsFromLines: { when: { path: '$.data.journalEntries.{id}.lines' },
            do: [{ command: 'set', target: '$.data.journalEntries.{id}.debits',
                value: "{{ round(sum($trigger, 'debit'), 2) }}" },
            { command: 'set', target: '$.data.journalEntries.{id}.credits',
                value: "{{ round(sum($trigger, 'credit'), 2) }}" }] },
        balanced: { when: { path: '$.data.journalEntries.{id}.status', is: 'posted',
            if: "round(sum($.data.journalEntries.{id}.lines, 'debit'), 2) !== round(sum($.data.journalEntries.{id}.lines, 'credit'), 2)" },
            do: [{ command: 'reject', reason: 'journalEntries: debits and credits differ' }] },
        periodClosed: { when: { path: '$.data.journalEntries.{id}.status', is: 'posted',
            if: "at(at($.data.accountingPeriods, $.data.journalEntries.{id}.period), 'closed') === true" },
            do: [{ command: 'reject', reason: 'journalEntries: the period is closed' }] },
        oneSided: { when: { path: '$.data.journalLines.{id}.debit',
            if: '$trigger > 0 && $.data.journalLines.{id}.credit > 0' },
            do: [{ command: 'reject', reason: 'journalLines: a line is a debit or a credit' }] }
    }) }],
    patterns: [
        { name: n('accounting', 'cash-book'), summary: 'The cash book: money in and out by date and category',
            purposes: ['cash book', 'income and expenses of a sole proprietor', 'household money in and out'],
            ...tableScreen({ phone: 2, id: 'cashBook', title: 'Cash book', records: '$.data.cashEntries', add: 'Add entry',
                cols: { memo: 'Memo', amount: finUsd('Amount', 'amount'),
                    direction: finCode('In or out', 'direction', { in: 'In', out: 'Out' }), date: 'Date',
                    category: finCode('Category', 'category', { sales: 'Sales', fees: 'Fees', supplies: 'Supplies',
                        rent: 'Rent', travel: 'Travel', utilities: 'Utilities', owner: 'Owner', other: 'Other' }) } }) },
        { name: n('accounting', 'ledger'), summary: 'The general ledger: posted lines by account with debits and credits',
            purposes: ['general ledger', 'movements of an account', 'ledger lines'],
            ...tableScreen({ id: 'ledger', title: 'General ledger', records: '$.data.journalLines', add: false,
                cols: { accountName: 'Account', debit: finNum('Debit', 'debit'), credit: finNum('Credit', 'credit'), date: 'Date', memo: 'Memo' }, phone: 3 }) },
        { name: n('accounting', 'entry-form'),
            summary: 'Write a journal entry: its date and memo, and lines of debits and credits that must balance',
            purposes: ['post a journal entry', 'balanced entry form', 'record debits and credits'],
            tree: { component: 'panel', _title: 'Journal entry', children: {
                form: { component: 'form', layout: grid(2), children: {
                    date: { component: 'dateField', _label: 'Date', '<-value': '$.data.journalEntries.je202.date' },
                    memo: { component: 'textField', _label: 'Memo', '<-value': '$.data.journalEntries.je202.memo' },
                    lines: { component: 'table', stackBelow: 'sm', placement: { span: 2 }, '<-items': '$.data.journalEntries.je202.lines',
                        columns: {
                            account: { _title: 'Account', field: 'account', edit: 'select',
                                options: options({ bank: 'Cash at bank', rent: 'Rent', sales: 'Sales',
                                    receivable: 'Accounts receivable' }) },
                            debit: { _title: 'Debit', field: 'debit', align: 'end', edit: 'number', format: 'number',
                                total: 'sum' },
                            credit: { _title: 'Credit', field: 'credit', align: 'end', edit: 'number',
                                format: 'number', total: 'sum' } } },
                    note: { component: 'alert', placement: { span: 2 }, tone: 'info',
                        _text: 'Debits and credits must be equal before the entry is posted.' }
                }, actions: ok('Post') }
            } },
            params: { title: str('Journal entry', ['_title'], 'The heading'),
                lines: path('$.data.journalEntries.je202.lines', ['children.form.children.lines.<-items'],
                    'The lines of the entry') },
            slots: {} },
        { name: n('accounting', 'chart-of-accounts'), summary: 'The chart of accounts as a tree beside the account picked',
            purposes: ['chart of accounts', 'browse ledger accounts', 'account hierarchy'],
            tree: { component: 'panel', _title: 'Chart of accounts', layout: grid(3), children: {
                tree: { component: 'tree', placement: { span: 1 }, '<-records': '$.data.ledgerAccounts',
                    parentField: 'parent', labelField: 'name', selectable: 'single',
                    expanded: ['assets', 'liabilities', 'revenue', 'expenses'],
                    row: { component: 'text', truncate: 1, '<-_text': '$row.name' } },
                detail: section('Account', { terms: terms('$.data.ledgerAccounts.bank', { code: 'Code', name: 'Name',
                    accountType: ['Type', { options: options(accountTypeLabels) }],
                    balance: ['Balance', { format: 'currency', currency: 'USD' }] }) }, { placement: { span: 2 } })
            } },
            params: { title: str('Chart of accounts', ['_title'], 'The heading'),
                accounts: path('$.data.ledgerAccounts', ['children.tree.<-records'], 'The ledger accounts'),
                account: path('$.data.ledgerAccounts.bank', ['children.detail.children.terms.<-record'],
                    'The account described') },
            slots: {} },
        { name: n('accounting', 'trial-balance'), summary: 'Every account with its balance, debits beside credits',
            purposes: ['trial balance', 'check the books balance', 'account balances at month end'],
            ...tableScreen({ phone: 2, id: 'trialBalance', title: 'Trial balance', records: '$.data.ledgerAccounts', add: false,
                filter: false, cols: { name: 'Account', balance: finUsd('Balance', 'balance'), code: 'Code',
                    accountType: finCode('Type', 'accountType', accountTypeLabels) } }) },
        { name: n('accounting', 'income-statement'),
            summary: 'An income statement: revenue, expenses and the result, this period against the last, with a chart',
            purposes: ['income statement', 'profit and loss', 'compare this year with last'],
            tree: { component: 'panel', _title: 'Income statement', layout: grid(2), children: {
                chart: finChartBox('This period and last', { chart: { component: 'chart', type: 'bar', x: 'label',
                    format: 'currency', currency: 'USD', '<-records': '$.data.statementRows',
                    series: { amount: { field: 'amount', _label: 'This period' },
                        prior: { field: 'prior', _label: 'Last period' } } } }),
                table: section('Statement', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.statementRows',
                    groupBy: 'section', columns: {
                        label: { _title: 'Line', field: 'label' },
                        amount: { _title: 'This period', field: 'amount', align: 'end', format: 'currency',
                            currency: 'USD' },
                        prior: { _title: 'Last period', field: 'prior', align: 'end', format: 'currency',
                            currency: 'USD', hideBelow: 'sm' } } } })
            } },
            params: { title: str('Income statement', ['_title'], 'The heading'),
                rows: path('$.data.statementRows', ['children.chart.children.chart.<-records', 'children.table.children.table.<-items'],
                    'The rows of the statement') },
            slots: {} },
        { name: n('accounting', 'bank-reconciliation'),
            summary: 'Bank statement lines beside the ledger, each matched or waiting to be matched',
            purposes: ['reconcile the bank', 'match bank lines', 'unreconciled transactions'],
            tree: { component: 'panel', _title: 'Bank reconciliation', layout: grid(2), children: {
                bank: section('Bank statement', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.bankLines', columns: {
                    description: { _title: 'Description', field: 'description' },
                    amount: { _title: 'Amount', field: 'amount', align: 'end', format: 'number' },
                    reconciled: { _title: 'Matched', field: 'reconciled', edit: 'check', align: 'center' } } } }),
                ledger: section('Ledger', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.journalLines', columns: {
                    memo: { _title: 'Memo', field: 'memo' },
                    debit: { _title: 'Debit', field: 'debit', align: 'end', format: 'number' },
                    credit: { _title: 'Credit', field: 'credit', align: 'end', format: 'number' } } } })
            } },
            params: { title: str('Bank reconciliation', ['_title'], 'The heading'),
                bank: path('$.data.bankLines', ['children.bank.children.table.<-items'], 'The bank statement lines'),
                ledger: path('$.data.journalLines', ['children.ledger.children.table.<-items'], 'The ledger lines') },
            slots: {} }
    ]
});

// ---- budget
const budgetLabels = { draft: 'Draft', submitted: 'Submitted', approved: 'Approved', active: 'Active', closed: 'Closed' };
const budgetFlow = transitions(['draft', 'submitted', 'approved', 'active', 'closed'], { submitted: ['draft'] });
const budget_ = bundle('budget', {
    title: 'Budgets',
    sources: ['Silverston budgeting (ideas)'],
    references: [{ name: n('budget', 'budget-status'), summary: 'Where a budget is in its life',
        values: values(budgetLabels) }],
    models: [
        { name: finBudget, summary: 'A budget for a period: who owns it, its status and its total',
            purposes: ['plan spending for a year', 'department budgets', 'approve a budget'],
            fields: { name: F.str('Name', { required: true }), period: F.ref(finPeriod, 'Period'),
                periodName: F.str('Period name'), owner: F.ref(PARTY, 'Owner'), ownerName: F.str('Owner name'),
                status: F.code(n('budget', 'budget-status'), 'Status', { default: 'draft' }),
                total: F.num('Total', { default: 0 }), currency: finCurrency() } },
        { name: n('budget', 'budget-line'),
            summary: 'A line of a budget: an account or category with its amount by quarter, the actual and the variance',
            purposes: ['budget by category and quarter', 'budget against actuals', 'variance of spending'],
            fields: { budget: F.ref(finBudget, 'Budget', { required: true }), category: F.str('Category',
                { required: true }), account: F.ref(n('accounting', 'ledger-account'), 'Account'),
                q1: F.num('Q1', { default: 0 }), q2: F.num('Q2', { default: 0 }), q3: F.num('Q3', { default: 0 }),
                q4: F.num('Q4', { default: 0 }), amount: F.num('Budget', { default: 0 }),
                actual: F.num('Actual', { default: 0 }), variance: F.num('Variance', { default: 0 }) } },
        { name: n('budget', 'revision'), summary: 'A change to an approved budget: why, when and by how much',
            purposes: ['budget revisions', 'why a budget changed'],
            fields: { budget: F.ref(finBudget, 'Budget', { required: true }), reason: F.str('Reason',
                { required: true }), at: F.date('On'), change: F.num('Change', { default: 0 }) } },
        { name: n('budget', 'fund-budget-line'), extends: n('budget', 'budget-line'),
            fits: fitsOf(['nonProfit']),
            summary: 'A budget line of a non-profit, by fund and grant',
            purposes: ['budget by fund', 'grant budgets'],
            fields: { fund: F.ref(finFund, 'Fund'), grant: F.ref(c('agreement', 'agreement'), 'Grant') } },
        { name: n('budget', 'appropriation'), fits: fitsOf(['government']),
            summary: 'An amount a public body is authorized to spend on a purpose',
            purposes: ['appropriations of a public budget', 'authorized spending'],
            fields: { budget: F.ref(finBudget, 'Budget', { required: true }), purpose: F.str('Purpose',
                { required: true }), amount: F.num('Amount', { default: 0 }), authority: F.str('Authority') } },
        { name: n('budget', 'encumbrance'), fits: fitsOf(['government']),
            summary: 'Money set aside against an appropriation for an order not yet paid',
            purposes: ['encumbrances', 'committed but unspent money'],
            fields: { appropriation: F.ref(n('budget', 'appropriation'), 'Appropriation', { required: true }),
                vendor: F.str('Vendor'), amount: F.num('Amount', { default: 0 }), date: F.date('Date') } }
    ],
    data: [
        { binding: 'budgets', dataset: n('budget', 'sample-budgets'), model: finBudget, records: {
            ops2027: { name: 'Operations 2027', periodName: '2027', ownerName: 'Chen Li', status: 'submitted',
                total: 340000, currency: 'usd' },
            sales2027: { name: 'Sales 2027', periodName: '2027', ownerName: 'Ana Ruiz', status: 'draft', total: 0,
                currency: 'usd' }
        } },
        { binding: 'budgetLines', dataset: n('budget', 'sample-budget-lines'), model: n('budget', 'budget-line'),
            records: {
            wages: { budget: 'ops2027', category: 'Wages', q1: 60000, q2: 60000, q3: 62000, q4: 62000, amount: 244000,
                actual: 251000, variance: -7000 },
            rent: { budget: 'ops2027', category: 'Rent', q1: 6000, q2: 6000, q3: 6000, q4: 6000, amount: 24000,
                actual: 24000, variance: 0 },
            travel: { budget: 'ops2027', category: 'Travel', q1: 8000, q2: 12000, q3: 6000, q4: 10000, amount: 36000,
                actual: 29500, variance: 6500 },
            software: { budget: 'ops2027', category: 'Software', q1: 9000, q2: 9000, q3: 9000, q4: 9000,
                amount: 36000, actual: 38200, variance: -2200 }
        } }
    ],
    logic: [{ name: n('budget', 'logic'), needs: { budgets: { model: finBudget },
        budgetLines: { model: n('budget', 'budget-line') } }, units: rules({
        ...sumInto('budgets', 'total', 'budgetLines', 'amount', 'budget'),
        budgetFlow: statusFlow('budgets', budgetFlow),
        ...finDifference('budgetLines', 'variance', 'amount', 'actual'),
        ...Object.fromEntries(['q1', 'q2', 'q3', 'q4'].map((q) => [`amountFrom${q.toUpperCase()}`, {
            when: { path: `$.data.budgetLines.{id}.${q}` },
            do: [{ command: 'set', target: '$.data.budgetLines.{id}.amount',
                value: '{{ coalesce($.data.budgetLines.{id}.q1, 0) + coalesce($.data.budgetLines.{id}.q2, 0) + coalesce($.data.budgetLines.{id}.q3, 0) + coalesce($.data.budgetLines.{id}.q4, 0) }}' }] }]))
    }) }],
    patterns: [
        { name: n('budget', 'budget-grid'), summary: 'A budget as a grid: a row per category, a column per quarter',
            purposes: ['edit a budget by quarter', 'plan spending by category', 'budget spreadsheet'],
            ...tableScreen({ id: 'budgetGrid', title: 'Operations 2027', records: '$.data.budgetLines',
                add: 'Add line', filter: false, phone: 2, extra: { where: { budget: 'ops2027' } },
                cols: { category: 'Category', amount: finUsd('Year', 'amount', { total: 'sum' }),
                    q1: finNum('Q1', 'q1', { edit: 'number', total: 'sum' }),
                    q2: finNum('Q2', 'q2', { edit: 'number', total: 'sum' }),
                    q3: finNum('Q3', 'q3', { edit: 'number', total: 'sum' }),
                    q4: finNum('Q4', 'q4', { edit: 'number', total: 'sum' }) } }) },
        { name: n('budget', 'variance-chart'), summary: 'Budget against actual per category, as bars and a table',
            purposes: ['budget variance', 'over and under budget', 'actuals against plan'],
            tree: { component: 'panel', _title: 'Budget and actual', layout: grid(2), children: {
                chart: finChartBox('By category', { chart: { component: 'chart', type: 'bar', x: 'category', format: 'currency',
                    currency: 'USD', '<-records': '$.data.budgetLines',
                    series: { amount: { field: 'amount', _label: 'Budget' },
                        actual: { field: 'actual', _label: 'Actual' } } } }),
                table: section('Variance', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.budgetLines', columns: {
                    category: { _title: 'Category', field: 'category' },
                    variance: { _title: 'Variance', field: 'variance', align: 'end', format: 'currency',
                        currency: 'USD', total: 'sum' } } } })
            } },
            params: { title: str('Budget and actual', ['_title'], 'The heading'),
                lines: path('$.data.budgetLines', ['children.chart.children.chart.<-records', 'children.table.children.table.<-items'],
                    'The budget lines') },
            slots: {} },
        { name: n('budget', 'budgets-list'), summary: 'Every budget with its period, owner, status and total',
            purposes: ['list of budgets', 'budgets waiting for approval', 'budgets by owner'],
            ...tableScreen({ phone: 2, id: 'budgetsList', title: 'Budgets', records: '$.data.budgets', add: 'New budget',
                cols: { name: 'Budget', status: finCode('Status', 'status', budgetLabels), periodName: 'Period',
                    ownerName: 'Owner', total: finUsd('Total', 'total') } }) }
    ]
});

// ---- workEffort
const workLabels = { notStarted: 'Not started', inProgress: 'In progress', blocked: 'Blocked', done: 'Done',
    cancelled: 'Cancelled' };
const workFlow = transitions(['notStarted', 'inProgress', 'done'],
    { inProgress: ['blocked', 'cancelled'], blocked: ['inProgress', 'cancelled'], notStarted: ['cancelled'] });
const workEffort_ = bundle('workEffort', {
    title: 'Work',
    sources: ['Silverston work effort (ideas)'],
    references: [
        { name: n('work-effort', 'work-status'), summary: 'Where a piece of work is', values: values(workLabels) },
        { name: n('work-effort', 'assignment-role'), summary: 'The part someone has in a piece of work',
            values: values({ assignee: 'Assignee', reviewer: 'Reviewer', owner: 'Owner' }) },
        { name: n('work-effort', 'dependency-kind'), summary: 'How one piece of work waits for another',
            values: values({ finishToStart: 'Starts when the other finishes',
                startToStart: 'Starts when the other starts' }) }
    ],
    models: [
        { name: n('work-effort', 'work-effort'),
            summary: 'A piece of work: a task, job or request, its plan, estimate, status and the work it is part of',
            purposes: ['tasks of a project', 'jobs and maintenance work', 'plan work on a timeline', 'kanban of tasks'],
            fields: { name: F.str('Name', { required: true }), plannedStart: F.date('Starts'),
                plannedEnd: F.date('Ends'), estimate: F.num('Estimate (hours)', { default: 0 }),
                hours: F.num('Hours logged', { default: 0, description: 'The hours of its time entries, kept by the logic' }),
                duration: F.num('Duration (days)', { default: 0, validators: { range: { min: 0 } } }),
                critical: F.bool('On the critical path', { default: false, description: 'Kept by the logic' }),
                status: F.code(n('work-effort', 'work-status'), 'Status', { default: 'notStarted' }),
                parent: F.ref(n('work-effort', 'work-effort'), 'Part of'), project: F.ref(n('project', 'project'),
                    'Project'), assigneeName: F.str('Assignee') },
            subtypes: { task: { summary: 'A task of a project or list' },
                activity: { summary: 'Ongoing work with no set end' },
                job: { summary: 'Work for a customer, billed by time', fields: { customerName: F.str('Customer') } },
                maintenance: { summary: 'Work to keep an asset running',
                    fields: { asset: F.ref(c('asset', 'asset'), 'Asset') } },
                request: { summary: 'Work someone asked for', fields: { requestedBy: F.str('Requested by') } } } },
        { name: n('work-effort', 'assignment'), summary: 'A party assigned to a piece of work, in a role',
            purposes: ['who works on what', 'reviewers of a task'],
            relates: { from: PARTY, to: n('work-effort', 'work-effort') },
            fields: { role: F.code(n('work-effort', 'assignment-role'), 'Role', { default: 'assignee' }) } },
        { name: n('work-effort', 'dependency'), summary: 'A piece of work that waits for another',
            purposes: ['task dependencies', 'what blocks a task', 'critical path'],
            relates: { from: n('work-effort', 'work-effort'), to: n('work-effort', 'work-effort') },
            fields: { kind: F.code(n('work-effort', 'dependency-kind'), 'Kind', { default: 'finishToStart' }) } },
        { name: n('work-effort', 'time-entry'), summary: 'Hours a party worked on a piece of work on a day, billable or not',
            purposes: ['timesheets', 'log hours on a task', 'billable time'],
            fields: { party: F.ref(PARTY, 'Who'), partyName: F.str('Name'),
                workEffort: F.ref(n('work-effort', 'work-effort'), 'Work', { required: true }),
                workName: F.str('Work name'), date: F.date('Date', { required: true }), hours: F.num('Hours', { required: true,
                    validators: { range: { min: 0, max: 24 } } }), billable: F.bool('Billable', { default: true }),
                note: F.str('Note') } },
        { name: n('work-effort', 'workload'), summary: 'A person’s planned and logged hours for a week, for the workload chart',
            purposes: ['workload of the team', 'who is overloaded'],
            fields: { person: F.str('Person', { required: true }), planned: F.num('Planned', { default: 0 }),
                logged: F.num('Logged', { default: 0 }) } },
        composed(n('work-effort', 'time-entry-line'), 'timeEntryLines',
            'A time entry with its work’s name, status, estimate and assignee, read-only for views',
            ['time entries with their task', 'hours against the estimate', 'who logged time on what'],
            { entry: [n('work-effort', 'time-entry'), n('work-effort', 'sample-time-entries')],
                work: [n('work-effort', 'work-effort'), n('work-effort', 'sample-work-efforts'), 'entry.workEffort'] },
            { partyName: F.str('Who', { from: 'entry.partyName' }), date: F.date('Date', { from: 'entry.date' }),
                hours: F.num('Hours', { from: 'entry.hours' }), billable: F.bool('Billable', { from: 'entry.billable' }),
                workName: F.str('Work', { from: 'work.name' }),
                status: F.code(n('work-effort', 'work-status'), 'Status', { from: 'work.status' }),
                estimate: F.num('Estimate (hours)', { from: 'work.estimate' }),
                assigneeName: F.str('Assignee', { from: 'work.assigneeName' }) })
    ],
    lenses: [
        { name: n('work-effort', 'time-entry-to-invoice-item'),
            summary: 'Billable time as an invoice line: its hours as the quantity',
            from: n('work-effort', 'time-entry'), to: finInvoiceItem,
            operations: { quantity: { op: 'rename', field: 'hours', to: 'quantity' },
                describe: { op: 'compute', field: 'description', expression: "'Time on ' + $.date" },
                source: { op: 'add', field: 'source', default: 'timeEntry' },
                dropParty: { op: 'remove', field: 'party' }, dropName: { op: 'remove', field: 'partyName' },
                dropWork: { op: 'remove', field: 'workEffort' }, dropWorkName: { op: 'remove', field: 'workName' }, dropDate: { op: 'remove', field: 'date' },
                dropBillable: { op: 'remove', field: 'billable' }, dropNote: { op: 'remove', field: 'note' } } },
        { name: n('work-effort', 'asset-event-to-maintenance'),
            summary: 'A service or repair of an asset as a maintenance job',
            from: c('asset', 'asset-event'), to: n('work-effort', 'work-effort'),
            operations: { name: { op: 'compute', field: 'name', expression: "'Maintenance: ' + $.kind" },
                start: { op: 'rename', field: 'at', to: 'plannedStart' },
                dropKind: { op: 'remove', field: 'kind' }, dropNote: { op: 'remove', field: 'note' },
                dropBy: { op: 'remove', field: 'by' },
                subtype: { op: 'add', field: 'subtype', default: 'maintenance' },
                status: { op: 'add', field: 'status', default: 'notStarted' } } }
    ],
    data: [
        { binding: 'workEfforts', dataset: n('work-effort', 'sample-work-efforts'), model: n('work-effort', 'work-effort'),
            records: {
            launch: { subtype: 'task', name: 'Website launch', plannedStart: '2026-11-02', plannedEnd: '2026-12-18',
                estimate: 160, hours: 2, duration: 0, critical: false, status: 'inProgress', project: 'web',
                assigneeName: 'Ana Ruiz' },
            copy: { subtype: 'task', name: 'Write copy', plannedStart: '2026-11-02', plannedEnd: '2026-11-20',
                estimate: 30, hours: 11, duration: 14, critical: false, status: 'done', parent: 'launch', project: 'web',
                assigneeName: 'Ben Okafor' },
            design: { subtype: 'task', name: 'Page design', plannedStart: '2026-11-09', plannedEnd: '2026-11-27',
                estimate: 40, hours: 13.5, duration: 15, critical: true, status: 'inProgress', parent: 'launch',
                project: 'web', assigneeName: 'Chen Li' },
            build: { subtype: 'task', name: 'Build pages', plannedStart: '2026-11-23', plannedEnd: '2026-12-11',
                estimate: 60, hours: 4, duration: 15, critical: true, status: 'blocked', parent: 'launch', project: 'web',
                assigneeName: 'Dana Park' },
            test: { subtype: 'task', name: 'Test and fix', plannedStart: '2026-12-07', plannedEnd: '2026-12-18',
                estimate: 30, hours: 0, duration: 9, critical: true, status: 'notStarted', parent: 'launch', project: 'web',
                assigneeName: 'Ben Okafor' }
        } },
        { binding: 'workDependencies', dataset: n('work-effort', 'sample-dependencies'),
            model: n('work-effort', 'dependency'), records: {
            d1: { from: 'build', to: 'design', fromDate: '2026-11-02', kind: 'finishToStart' },
            d2: { from: 'build', to: 'copy', fromDate: '2026-11-02', kind: 'finishToStart' },
            d3: { from: 'test', to: 'build', fromDate: '2026-11-02', kind: 'finishToStart' }
        } },
        { binding: 'timeEntries', dataset: n('work-effort', 'sample-time-entries'), model: n('work-effort', 'time-entry'),
            records: {
            te1: { partyName: 'Chen Li', workEffort: 'design', workName: 'Page design', date: '2026-11-23', hours: 6, billable: true },
            te2: { partyName: 'Chen Li', workEffort: 'design', workName: 'Page design', date: '2026-11-24', hours: 7.5, billable: true },
            te3: { partyName: 'Dana Park', workEffort: 'build', workName: 'Build pages', date: '2026-11-24', hours: 4, billable: true,
                note: 'Waiting for the design' },
            te4: { partyName: 'Ben Okafor', workEffort: 'copy', workName: 'Write copy', date: '2026-11-20', hours: 3, billable: false },
            te5: { partyName: 'Ben Okafor', workEffort: 'copy', workName: 'Write copy', date: '2026-11-13', hours: 8, billable: true },
            te6: { partyName: 'Ana Ruiz', workEffort: 'launch', workName: 'Website launch', date: '2026-11-02', hours: 2,
                billable: false, note: 'Kick-off' }
        } },
        { binding: 'workload', dataset: n('work-effort', 'sample-workload'), model: n('work-effort', 'workload'),
            records: { ana: { person: 'Ana Ruiz', planned: 32, logged: 30 },
                ben: { person: 'Ben Okafor', planned: 24, logged: 27 },
                chen: { person: 'Chen Li', planned: 40, logged: 38 },
                dana: { person: 'Dana Park', planned: 36, logged: 16 } } }
    ],
    logic: [{ name: n('work-effort', 'logic'), needs: { workEfforts: { model: n('work-effort', 'work-effort') },
        timeEntries: { model: n('work-effort', 'time-entry') } },
        units: rules({ ...sumInto('workEfforts', 'hours', 'timeEntries', 'hours', 'workEffort'),
            workFlow: statusFlow('workEfforts', workFlow),
            ...datesOrdered('workEfforts', 'plannedStart', 'plannedEnd'),
            notOwnParent: { when: { path: '$.data.workEfforts.{id}.parent', if: "$trigger === '{id}'" },
                do: [{ command: 'reject', reason: 'workEfforts: work is not part of itself' }] },
            noCycle: { when: { path: '$.data.workEfforts.{id}.parent',
                if: "$trigger && includes(ancestors($.data.workEfforts, $trigger), '{id}')" },
                do: [{ command: 'reject', reason: 'workEfforts: work is not part of what it holds' }] } }) }],
    components: [{ name: n('work-effort', 'task-card'),
        summary: 'A task on a card: its name, assignee, hours against the estimate and a mark when it is critical',
        category: 'content', purposes: ['task card', 'kanban card with progress', 'hours logged on a task'],
        tree: { component: 'card', padding: 'sm', _title: 'Page design', _subtitle: 'Chen Li', children: {
            hours: { component: 'progress', size: 'sm', _label: 'Hours', showValue: true, value: 13.5, max: 40 },
            critical: { component: 'badge', size: 'sm', tone: 'danger', _text: 'Critical', hidden: true } } },
        exposes: exposing({ _title: 'The task', _subtitle: 'Who it is assigned to',
            'children.hours.value': 'The hours logged', 'children.hours.max': 'The estimate in hours',
            'children.critical.hidden': 'Hides the critical mark', 'children.critical._text': 'The text of the mark' }) }],
    patterns: [
        { name: n('work-effort', 'task-board'), summary: 'Tasks in a column per status, moved by drag',
            purposes: ['kanban board of tasks', 'move tasks between statuses', 'what is blocked'],
            tree: { component: 'panel', _title: 'Tasks', children: {
                board: { component: 'board', '<-records': '$.data.workEfforts', columnField: 'status',
                    labelField: 'name', movable: true,
                    columns: { notStarted: { _title: 'Not started' }, inProgress: { _title: 'In progress' },
                        blocked: { _title: 'Blocked' }, done: { _title: 'Done' } },
                    card: { component: n('work-effort', 'task-card'), '<-_title': '$row.name',
                        '<-_subtitle': '$row.assigneeName', children: {
                            hours: { '<-value': '$row.hours', '<-max': '$row.estimate' } } } } } },
            params: { title: str('Tasks', ['_title'], 'The heading'),
                tasks: path('$.data.workEfforts', ['children.board.<-records'], 'The work shown') },
            slots: {} },
        { name: n('work-effort', 'gantt'), summary: 'Work on a timeline from its planned start to its planned end',
            purposes: ['Gantt chart of tasks', 'plan work on a timeline', 'when each task runs'],
            tree: { component: 'panel', _title: 'Timeline', children: {
                timeline: { component: 'calendar', view: 'timeline', scale: 'day', date: '2026-11-01',
                    startField: 'plannedStart', endField: 'plannedEnd', titleField: 'name', resourceField: 'name', _resource: 'Task',
                    '<-records': '$.data.workEfforts' } } },
            params: { title: str('Timeline', ['_title'], 'The heading'),
                work: path('$.data.workEfforts', ['children.timeline.<-records'], 'The work on the timeline') },
            slots: {} },
        { name: n('work-effort', 'timesheet'), summary: 'Hours logged by day and task, edited in place, with the total',
            purposes: ['timesheet', 'log hours', 'billable hours this week'],
            ...tableScreen({ phone: 2, id: 'timesheet', title: 'Timesheet', records: '$.data.timeEntries', add: 'Log time',
                filter: false, cols: { partyName: 'Who', hours: finNum('Hours', 'hours', { edit: 'number',
                    total: 'sum' }), date: 'Date', workName: 'Work',
                billable: ['Billable', 'billable', { edit: 'check', align: 'center' }] } }) },
        { name: n('work-effort', 'workload-chart'), summary: 'Planned against logged hours per person this week',
            purposes: ['workload of the team', 'who has too much work', 'capacity planning'],
            tree: { component: 'panel', _title: 'Workload', children: {
                chart: { component: 'chart', type: 'bar', x: 'person', _title: 'Hours this week',
                    '<-records': '$.data.workload', series: { planned: { field: 'planned', _label: 'Planned' },
                        logged: { field: 'logged', _label: 'Logged' } } } } },
            params: { title: str('Workload', ['_title'], 'The heading'),
                workload: path('$.data.workload', ['children.chart.<-records'], 'Hours per person') },
            slots: {} }
    ]
});

// ---- project
const projectLabels = { proposed: 'Proposed', approved: 'Approved', active: 'Active', onHold: 'On hold', closed: 'Closed' };
const healthLabels = { onTrack: 'On track', atRisk: 'At risk', offTrack: 'Off track' };
const projectFlow = transitions(['proposed', 'approved', 'active', 'closed'],
    { active: ['onHold'], onHold: ['active', 'closed'], proposed: ['closed'] });
/**
 * Rules that keep `projects.<key>.criticalPath` as the longest chain of that project's own work efforts
 * (`criticalPath` with `{ project }`): when a work effort's duration or project changes or it is removed, and when a
 * dependency's ends or kind change or it is removed. A project that does not exist is never written
 */
function criticalPathRules() {
    const work = (key) => `at(at($.data.workEfforts, ${key}), 'project')`;
    const rule = (path, project, guard = 'true') => ({
        when: { path, if: `${guard} && !!${project} && !!at($.data.projects, ${project})` },
        do: [{ command: 'set', target: `$.data.projects.{{ ${project} }}.criticalPath`,
            value: `{{ criticalPath($.data.workEfforts, 'duration', $.data.workDependencies, { project: ${project} }) }}` }] });
    const effort = '$.data.workEfforts.{id}';
    const dependency = '$.data.workDependencies.{id}';
    return {
        criticalPathOnDuration: rule(`${effort}.duration`, `${effort}.project`),
        criticalPathOnProject: rule(`${effort}.project`, '$trigger'),
        criticalPathOnProjectLeft: rule(`${effort}.project`, '$previous', '$previous !== $trigger'),
        criticalPathOnWorkRemoved: rule(effort, '$previous.project', '!$trigger && !!$previous'),
        ...Object.fromEntries(['from', 'to', 'kind'].map((field) => [`criticalPathOnDependency${field[0].toUpperCase()}${field.slice(1)}`,
            rule(`${dependency}.${field}`, work(`${dependency}.from`))])),
        criticalPathOnDependencyRemoved: rule(dependency, work('$previous.from'), '!$trigger && !!$previous')
    };
}
const project_ = bundle('project', {
    title: 'Projects',
    sources: ['Silverston work effort (ideas)'],
    references: [
        { name: n('project', 'project-status'), summary: 'Where a project is in its life', values: values(projectLabels) },
        { name: n('project', 'health'), summary: 'How a project is doing', values: values(healthLabels) },
        { name: n('project', 'issue-status'), summary: 'Whether an issue is still open',
            values: values({ open: 'Open', resolved: 'Resolved' }) }
    ],
    models: [
        { name: n('project', 'project'),
            summary: 'A project: its sponsor, budget, dates, status and health',
            purposes: ['portfolio of projects', 'project status and health', 'projects over budget'],
            fields: { name: F.str('Name', { required: true }), sponsor: F.ref(PARTY, 'Sponsor'),
                sponsorName: F.str('Sponsor name'), budget: F.ref(finBudget, 'Budget'),
                budgetAmount: F.num('Budget', { default: 0 }), spent: F.num('Spent', { default: 0 }),
                currency: finCurrency(), ...dated(),
                status: F.code(n('project', 'project-status'), 'Status', { default: 'proposed' }),
                health: F.code(n('project', 'health'), 'Health', { default: 'onTrack' }),
                progress: F.num('Progress', { default: 0, validators: { range: { min: 0, max: 100 } } }),
                criticalPath: F.arr('Critical path',
                    { description: 'The keys of the work on the longest chain, kept by the logic' }) } },
        { name: n('project', 'milestone'), summary: 'A milestone of a project and when it is due',
            purposes: ['milestones of a project', 'what is due when'],
            fields: { project: F.ref(n('project', 'project'), 'Project', { required: true }),
                title: F.str('Milestone', { required: true }), time: F.date('Due'), text: F.str('Note'),
                done: F.bool('Reached', { default: false }) } },
        { name: n('project', 'project-member'), roleOf: PARTY,
            summary: 'A party working on a project, in a role, for a time',
            purposes: ['project team', 'who works on a project'],
            fields: { project: F.ref(n('project', 'project'), 'Project', { required: true }), role: F.str('Role'),
                name: F.str('Name') } },
        { name: n('project', 'risk'), summary: 'A risk to a project: how likely, how bad and what is done about it',
            purposes: ['risk register', 'risk matrix', 'mitigate project risks'],
            fields: { project: F.ref(n('project', 'project'), 'Project', { required: true }),
                title: F.str('Risk', { required: true }),
                likelihood: F.int('Likelihood', { default: 1, validators: { range: { min: 1, max: 5 } } }),
                impact: F.int('Impact', { default: 1, validators: { range: { min: 1, max: 5 } } }),
                score: F.int('Score', { default: 1, description: 'Likelihood times impact, kept by the logic' }),
                mitigation: F.str('Mitigation'), owner: F.str('Owner') } },
        { name: n('project', 'issue'), summary: 'A problem a project has now, who handles it and whether it is resolved',
            purposes: ['issue log of a project', 'open problems'],
            fields: { project: F.ref(n('project', 'project'), 'Project', { required: true }),
                title: F.str('Issue', { required: true }),
                status: F.code(n('project', 'issue-status'), 'Status', { default: 'open' }), owner: F.str('Owner') } },
        composed(n('project', 'project-task'), 'projectTasks',
            'A piece of work with its project’s name, health and end date, read-only for views',
            ['tasks across projects', 'work with its project', 'critical work of every project'],
            { work: [n('work-effort', 'work-effort'), n('work-effort', 'sample-work-efforts')],
                project: [n('project', 'project'), n('project', 'sample-projects'), 'work.project'] },
            { name: F.str('Work', { from: 'work.name' }), assigneeName: F.str('Assignee', { from: 'work.assigneeName' }),
                status: F.code(n('work-effort', 'work-status'), 'Status', { from: 'work.status' }),
                duration: F.num('Duration (days)', { from: 'work.duration' }),
                critical: F.bool('On the critical path', { from: 'work.critical' }),
                plannedEnd: F.date('Ends', { from: 'work.plannedEnd' }),
                projectName: F.str('Project', { from: 'project.name' }),
                health: F.code(n('project', 'health'), 'Health', { from: 'project.health' }),
                projectEnds: F.date('Project ends', { from: 'project.thruDate' }) })
    ],
    data: [
        { binding: 'projects', dataset: n('project', 'sample-projects'), model: n('project', 'project'), records: {
            web: { name: 'New website', sponsorName: 'Ana Ruiz', budgetAmount: 60000, spent: 41000, currency: 'usd',
                fromDate: '2026-10-01', thruDate: '2026-12-18', status: 'active', health: 'atRisk', progress: 60,
                criticalPath: ['design', 'build', 'test'] },
            crm: { name: 'CRM rollout', sponsorName: 'Ben Okafor', budgetAmount: 120000, spent: 30000,
                currency: 'usd', fromDate: '2026-09-01', thruDate: '2027-03-31', status: 'active', health: 'onTrack',
                progress: 35, criticalPath: [] },
            office: { name: 'Office move', sponsorName: 'Chen Li', budgetAmount: 80000, spent: 92000, currency: 'usd',
                fromDate: '2026-06-01', thruDate: '2026-11-30', status: 'onHold', health: 'offTrack', progress: 80,
                criticalPath: [] },
            ai: { name: 'Support assistant', sponsorName: 'Dana Park', budgetAmount: 45000, spent: 0,
                currency: 'usd', fromDate: '2027-01-15', status: 'proposed', health: 'onTrack', progress: 0,
                criticalPath: [] }
        } },
        { binding: 'milestones', dataset: n('project', 'sample-milestones'), model: n('project', 'milestone'), records: {
            ms1: { project: 'web', title: 'Design approved', time: '2026-11-06', text: 'Signed off by marketing',
                done: true },
            ms2: { project: 'web', title: 'Content complete', time: '2026-11-27', done: false },
            ms3: { project: 'web', title: 'Launch', time: '2026-12-18', done: false }
        } },
        { binding: 'projectMembers', dataset: n('project', 'sample-project-members'),
            model: n('project', 'project-member'), records: {
            pm1: { player: 'ana', fromDate: '2026-10-01', project: 'web', role: 'Sponsor', name: 'Ana Ruiz' },
            pm2: { player: 'chen', fromDate: '2026-10-01', project: 'web', role: 'Designer', name: 'Chen Li' },
            pm3: { player: 'ben', fromDate: '2026-10-01', project: 'web', role: 'Writer', name: 'Ben Okafor' }
        } },
        { binding: 'risks', dataset: n('project', 'sample-risks'), model: n('project', 'risk'), records: {
            rk1: { project: 'web', title: 'Developer leaves', likelihood: 2, impact: 4, score: 8,
                mitigation: 'Pair on every page', owner: 'Ana Ruiz' },
            rk2: { project: 'web', title: 'Content late', likelihood: 4, impact: 3, score: 12,
                mitigation: 'Weekly check-in', owner: 'Ben Okafor' },
            rk3: { project: 'web', title: 'Hosting outage at launch', likelihood: 1, impact: 5, score: 5,
                mitigation: 'Launch on a Tuesday', owner: 'Dana Park' },
            rk4: { project: 'web', title: 'Scope grows', likelihood: 3, impact: 2, score: 6,
                mitigation: 'Change requests go to the sponsor', owner: 'Ana Ruiz' }
        } }
    ],
    logic: [{ name: n('project', 'logic'), needs: { projects: { model: n('project', 'project') },
        risks: { model: n('project', 'risk') }, workEfforts: { model: n('work-effort', 'work-effort') },
        workDependencies: { model: n('work-effort', 'dependency') } }, units: {
        // a work effort is critical when its key is in its project's critical path
        'tables.criticalWork': {
            inputs: { project: { path: '$.data.workEfforts.{id}.project' },
                path: { value: "{{ at(at($.data.projects, $.data.workEfforts.{id}.project), 'criticalPath') }}" } },
            outputs: { critical: '$.data.workEfforts.{id}.critical' },
            rows: [{ critical: "{{ includes($path, '{id}') }}" }] },
        ...rules({
        // each project's longest chain of its own work, kept when a work effort or a dependency changes or goes
        ...criticalPathRules(),
        projectFlow: statusFlow('projects', projectFlow), ...datesOrdered('projects'),
        scoreFromLikelihood: { when: { path: '$.data.risks.{id}.likelihood' },
            do: [{ command: 'set', target: '$.data.risks.{id}.score',
                value: '{{ $trigger * coalesce($.data.risks.{id}.impact, 1) }}' }] },
        scoreFromImpact: { when: { path: '$.data.risks.{id}.impact' },
            do: [{ command: 'set', target: '$.data.risks.{id}.score',
                value: '{{ coalesce($.data.risks.{id}.likelihood, 1) * $trigger }}' }] },
        overBudget: { when: { path: '$.data.projects.{id}.spent',
            if: '$trigger > $.data.projects.{id}.budgetAmount' },
            do: [{ command: 'set', target: '$.data.projects.{id}.health', value: 'offTrack' }] }
    }) } }],
    components: [{ name: n('project', 'project-card'),
        summary: 'A project on a card: its name, sponsor, health and progress', category: 'content',
        purposes: ['project card', 'project health at a glance', 'portfolio tile'],
        tree: { component: 'card', padding: 'sm', _title: 'New website', _subtitle: 'Ana Ruiz', children: {
            health: { component: 'badge', tone: 'warning', _text: 'At risk' },
            progress: { component: 'progress', size: 'sm', _label: 'Progress', showValue: true, value: 60 } } },
        exposes: exposing({ _title: 'The project', _subtitle: 'Its sponsor', 'children.health._text': 'Its health',
            'children.health.tone': 'The color of the health', 'children.progress.value': 'Its progress in percent' }) }],
    patterns: [
        { name: n('project', 'portfolio'), summary: 'Every project with its status, health, budget and progress',
            purposes: ['portfolio dashboard', 'projects at risk', 'status of all projects'],
            tree: { component: 'panel', _title: 'Portfolio', children: {
                stats: { component: 'panel', padding: 'none', layout: grid(3), children: {
                    active: { component: 'stat', _label: 'Active projects', value: 2 },
                    budget: { component: 'stat', _label: 'Budget', format: 'currency', currency: 'USD',
                        value: 305000 },
                    risk: { component: 'stat', _label: 'At risk or off track', value: 2, tone: 'danger' } } },
                table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.projects', columns: {
                    name: { _title: 'Project', field: 'name', minWidth: '8.75rem' },
                    health: { _title: 'Health', field: 'health', options: options(healthLabels) },
                    status: { _title: 'Status', field: 'status', options: options(projectLabels), hideBelow: 'sm' },
                    spent: { _title: 'Spent', field: 'spent', align: 'end', format: 'currency', currency: 'USD',
                        hideBelow: 'sm' },
                    progress: { _title: 'Progress', field: 'progress', align: 'end', format: 'number',
                        hideBelow: 'sm' } } }
            } },
            params: { title: str('Portfolio', ['_title'], 'The heading'),
                projects: path('$.data.projects', ['children.table.<-items'], 'The projects') },
            slots: {} },
        { name: n('project', 'project-overview'),
            summary: 'One project: its facts and progress, the milestones and the team',
            purposes: ['project overview', 'project status page', 'team and milestones of a project'],
            tree: { component: 'panel', '<-_title': '$.data.projects.web.name', layout: grid(2), children: {
                facts: section('Facts', {
                    progress: { component: 'progress', _label: 'Progress', showValue: true,
                        '<-value': '$.data.projects.web.progress' },
                    terms: terms('$.data.projects.web', { sponsorName: 'Sponsor',
                        status: ['Status', { options: options(projectLabels) }],
                        health: ['Health', { options: options(healthLabels) }],
                        budgetAmount: ['Budget', { format: 'currency', currency: 'USD' }],
                        spent: ['Spent', { format: 'currency', currency: 'USD' }], thruDate: 'Ends' }) }),
                milestones: section('Milestones', { timeline: { component: 'timeline', '<-entries': '$.data.milestones' } }),
                team: section('Team', { list: { component: 'table', stackBelow: 'sm', '<-items': '$.data.projectMembers',
                    where: { project: 'web' }, columns: {
                    name: { _title: 'Name', field: 'name' }, role: { _title: 'Role', field: 'role' } } } }),
                critical: section('Critical path', { list: { component: 'table', stackBelow: 'sm', '<-items': '$.data.workEfforts',
                    where: { critical: true }, columns: {
                        name: { _title: 'Work', field: 'name', minWidth: '8.75rem' },
                        duration: { _title: 'Days', field: 'duration', align: 'end', format: 'number', total: 'sum' },
                        assigneeName: { _title: 'Assignee', field: 'assigneeName', hideBelow: 'sm' },
                        plannedEnd: { _title: 'Ends', field: 'plannedEnd', hideBelow: 'sm' } } } })
            } },
            params: { project: path('$.data.projects.web', ['children.facts.children.terms.<-record'],
                'The project shown'),
            milestones: path('$.data.milestones', ['children.milestones.children.timeline.<-entries'],
                'Its milestones'),
            work: path('$.data.workEfforts', ['children.critical.children.list.<-items'],
                'The work of the project; the critical path lists the work marked critical') },
            slots: {} },
        { name: n('project', 'risk-matrix'), summary: 'Risks plotted by likelihood and impact beside the risk register',
            purposes: ['risk matrix', 'risk register', 'which risks matter most'],
            tree: { component: 'panel', _title: 'Risks', layout: grid(2), children: {
                chart: finChartBox('Likelihood and impact', { chart: { component: 'chart', type: 'scatter', x: 'likelihood',
                    legend: 'none', '<-records': '$.data.risks',
                    series: { impact: { field: 'impact', _label: 'Impact' } } } }),
                register: section('Register', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.risks',
                    sortBy: 'score', sortDir: 'desc', columns: {
                        title: { _title: 'Risk', field: 'title' },
                        score: { _title: 'Score', field: 'score', align: 'end', format: 'number' },
                        owner: { _title: 'Owner', field: 'owner', hideBelow: 'sm' } } } })
            } },
            params: { title: str('Risks', ['_title'], 'The heading'),
                risks: path('$.data.risks', ['children.chart.children.chart.<-records', 'children.register.children.table.<-items'],
                    'The risks') },
            slots: {} },
        { name: n('project', 'milestone-timeline'), summary: 'The milestones of a project in order, reached or not',
            purposes: ['milestone timeline', 'what is due next', 'project roadmap'],
            tree: { component: 'panel', _title: 'Milestones', children: {
                timeline: { component: 'timeline', '<-entries': '$.data.milestones' } } },
            params: { title: str('Milestones', ['_title'], 'The heading'),
                milestones: path('$.data.milestones', ['children.timeline.<-entries'], 'The milestones') },
            slots: {} }
    ]
});

// ---- humanResources
const leaveLabels = { submitted: 'Submitted', approved: 'Approved', rejected: 'Rejected', taken: 'Taken' };
const onboardingLabels = { offer: 'Offer signed', paperwork: 'Paperwork', equipment: 'Equipment', training: 'Training',
    done: 'Done' };
const leaveFlow = transitions(['submitted', 'approved', 'taken'], { submitted: ['rejected'] });
const onboardingFlow = transitions(['offer', 'paperwork', 'equipment', 'training', 'done']);
const humanResources_ = bundle('humanResources', {
    title: 'People',
    sources: ['Silverston human resources (ideas)'],
    references: [
        { name: n('human-resources', 'employment-type'), summary: 'How someone works for an organization',
            values: values({ fullTime: 'Full time', partTime: 'Part time', contractor: 'Contractor',
                volunteer: 'Volunteer' }) },
        { name: n('human-resources', 'leave-type'), summary: 'Kinds of leave',
            values: values({ vacation: 'Vacation', sick: 'Sick leave', parental: 'Parental leave', unpaid: 'Unpaid' }) },
        { name: n('human-resources', 'leave-status'), summary: 'Where a leave request is', values: values(leaveLabels) },
        { name: n('human-resources', 'onboarding-step'), summary: 'The steps of bringing someone on board',
            values: values(onboardingLabels) },
        { name: n('human-resources', 'skill'), summary: 'Skills people have, grouped',
            values: { engineering: { label: 'Engineering' }, frontend: { label: 'Front end', parent: 'engineering' },
                backend: { label: 'Back end', parent: 'engineering' }, design: { label: 'Design' },
                illustration: { label: 'Illustration', parent: 'design' }, sales: { label: 'Sales' },
                negotiation: { label: 'Negotiation', parent: 'sales' } } }
    ],
    models: [
        { name: finEmployee, roleOf: PARTY,
            summary: 'A party employed by an organization: number, kind of employment, job and manager',
            purposes: ['staff directory', 'employees of a company', 'who reports to whom', 'contractors and volunteers'],
            fields: { employeeNumber: F.str('Employee number'), name: F.str('Name', { required: true }),
                employmentType: F.code(n('human-resources', 'employment-type'), 'Employment', { default: 'fullTime' }),
                jobTitle: F.str('Job title'), department: F.str('Department'),
                reportsTo: F.ref(finEmployee, 'Reports to'), leaveBalance: F.num('Leave days left', { default: 25 }) } },
        { name: n('human-resources', 'position'), summary: 'A position of an organization, filled or open, and its share of a full week',
            purposes: ['positions and headcount', 'open positions'],
            fields: { title: F.str('Title', { required: true }), organization: F.ref(PARTY, 'Organization'),
                department: F.str('Department'), fte: F.num('FTE', { default: 1, validators: { range: { min: 0, max: 1 } } }) } },
        { name: n('human-resources', 'position-fulfillment'), summary: 'An employee in a position for a time',
            purposes: ['who holds a position', 'history of positions'],
            relates: { from: finEmployee, to: n('human-resources', 'position') }, fields: {} },
        { name: n('human-resources', 'compensation'), summary: 'What an employee is paid, per period',
            purposes: ['salaries and rates', 'pay of an employee'],
            fields: { employee: F.ref(finEmployee, 'Employee', { required: true }), rate: F.num('Rate', { required: true }),
                currency: finCurrency(), per: F.code(finPeriodType, 'Per', { default: 'month' }), ...dated() } },
        { name: n('human-resources', 'leave-request'), summary: 'A request for leave: kind, dates, days and its decision',
            purposes: ['request vacation', 'approve leave', 'who is away when'],
            fields: { employee: F.ref(finEmployee, 'Employee', { required: true }), employeeName: F.str('Name'),
                kind: F.code(n('human-resources', 'leave-type'), 'Kind', { default: 'vacation' }), ...dated(),
                days: F.num('Days', { default: 1 }),
                status: F.code(n('human-resources', 'leave-status'), 'Status', { default: 'submitted' }) } },
        { name: n('human-resources', 'review'), summary: 'A performance review: who reviewed whom, for which period, and the rating',
            purposes: ['performance reviews', 'rate an employee'],
            fields: { employee: F.ref(finEmployee, 'Employee', { required: true }), reviewer: F.ref(finEmployee,
                'Reviewer'), period: F.str('Period'), rating: F.int('Rating', { validators: { range: { min: 1, max: 5 } } }),
            strengths: F.str('Strengths'), goals: F.str('Goals') } },
        { name: n('human-resources', 'onboarding'), summary: 'Bringing a new employee on board, step by step',
            purposes: ['onboarding checklist', 'new hire progress'],
            fields: { employee: F.ref(finEmployee, 'Employee', { required: true }), name: F.str('Name'),
                startDate: F.date('Starts'), step: F.code(n('human-resources', 'onboarding-step'), 'Step',
                    { default: 'offer' }), buddy: F.str('Buddy'), laptop: F.str('Laptop') } },
        { name: n('human-resources', 'party-skill'), classifies: { of: PARTY, by: n('human-resources', 'skill') },
            summary: 'A skill a party has, from when', purposes: ['skills of people', 'who knows what'], fields: {} },
        composed(n('human-resources', 'leave-summary'), 'leaveSummaries',
            'A leave request with the employee’s job, department and days left, read-only for views',
            ['leave with the employee’s department', 'who is away from which team', 'leave against days left'],
            { leave: [n('human-resources', 'leave-request'), n('human-resources', 'sample-leave-requests')],
                employee: [finEmployee, n('human-resources', 'sample-employees'), 'leave.employee'] },
            { employeeName: F.str('Name', { from: 'employee.name' }), jobTitle: F.str('Job title', { from: 'employee.jobTitle' }),
                department: F.str('Department', { from: 'employee.department' }),
                kind: F.code(n('human-resources', 'leave-type'), 'Kind', { from: 'leave.kind' }),
                fromDate: F.date('From', { from: 'leave.fromDate' }), thruDate: F.date('To', { from: 'leave.thruDate' }),
                days: F.num('Days', { from: 'leave.days' }),
                status: F.code(n('human-resources', 'leave-status'), 'Status', { from: 'leave.status' }),
                daysLeft: F.num('Leave days left', { from: 'employee.leaveBalance' }) })
    ],
    data: [
        { binding: 'employeeParties', dataset: n('human-resources', 'sample-parties'), model: PARTY, records: {
            dana: { subtype: 'person', givenName: 'Dana', familyName: 'Park', displayName: 'Dana Park' }
        } },
        { binding: 'employees', dataset: n('human-resources', 'sample-employees'), model: finEmployee, records: {
            ana: { player: 'ana', fromDate: '2019-03-01', employeeNumber: 'E-0012', name: 'Ana Ruiz',
                employmentType: 'fullTime', jobTitle: 'Head of sales', department: 'Sales', leaveBalance: 12 },
            ben: { player: 'ben', fromDate: '2021-06-14', employeeNumber: 'E-0031', name: 'Ben Okafor',
                employmentType: 'fullTime', jobTitle: 'Account manager', department: 'Sales', reportsTo: 'ana',
                leaveBalance: 18 },
            chen: { player: 'chen', fromDate: '2020-01-06', employeeNumber: 'E-0020', name: 'Chen Li',
                employmentType: 'fullTime', jobTitle: 'Designer', department: 'Product', reportsTo: 'ana',
                leaveBalance: 3 },
            dana: { player: 'dana', fromDate: '2026-12-01', employeeNumber: 'E-0057', name: 'Dana Park',
                employmentType: 'contractor', jobTitle: 'Developer', department: 'Product', reportsTo: 'chen',
                leaveBalance: 0 }
        } },
        { binding: 'leaveRequests', dataset: n('human-resources', 'sample-leave-requests'),
            model: n('human-resources', 'leave-request'), records: {
            lv1: { employee: 'ben', employeeName: 'Ben Okafor', kind: 'vacation', fromDate: '2026-12-21',
                thruDate: '2026-12-31', days: 8, status: 'approved' },
            lv2: { employee: 'chen', employeeName: 'Chen Li', kind: 'sick', fromDate: '2026-12-02',
                thruDate: '2026-12-03', days: 2, status: 'taken' },
            lv3: { employee: 'ana', employeeName: 'Ana Ruiz', kind: 'vacation', fromDate: '2026-12-14',
                thruDate: '2026-12-16', days: 3, status: 'submitted' }
        } },
        { binding: 'onboardings', dataset: n('human-resources', 'sample-onboardings'),
            model: n('human-resources', 'onboarding'), records: {
            danaOnboarding: { employee: 'dana', name: 'Dana Park', startDate: '2026-12-01', step: 'equipment',
                buddy: 'Chen Li', laptop: 'AC-00142' }
        } },
        { binding: 'reviews', dataset: n('human-resources', 'sample-reviews'), model: n('human-resources', 'review'),
            records: { rv1: { employee: 'ben', reviewer: 'ana', period: '2026', rating: 4,
                strengths: 'Customers trust him', goals: 'Lead the CRM rollout' } } }
    ],
    logic: [{ name: n('human-resources', 'logic'), needs: { employees: { model: finEmployee },
        leaveRequests: { model: n('human-resources', 'leave-request') },
        onboardings: { model: n('human-resources', 'onboarding') } }, units: rules({
        leaveFlow: statusFlow('leaveRequests', leaveFlow), ...datesOrdered('leaveRequests'),
        onboardingFlow: statusFlow('onboardings', onboardingFlow, 'step'),
        leaveBalance: { when: { path: '$.data.leaveRequests.{id}.status', is: 'approved',
            if: "$.data.leaveRequests.{id}.kind === 'vacation' && $.data.leaveRequests.{id}.days > coalesce(at(at($.data.employees, $.data.leaveRequests.{id}.employee), 'leaveBalance'), 0)" },
            do: [{ command: 'reject', reason: 'leaveRequests: more days than the employee has left' }] },
        notOwnManager: { when: { path: '$.data.employees.{id}.reportsTo', if: "$trigger === '{id}'" },
            do: [{ command: 'reject', reason: 'employees: nobody reports to themselves' }] }
    }) }],
    components: [{ name: n('human-resources', 'employee-card'),
        summary: 'An employee on a card: name, job title and department', category: 'content',
        purposes: ['employee card', 'person in an org chart', 'colleague at a glance'],
        tree: { component: 'card', padding: 'sm', _title: 'Chen Li', _subtitle: 'Designer', children: {
            department: { component: 'badge', size: 'sm', _text: 'Product' } } },
        exposes: exposing({ _title: 'The name', _subtitle: 'The job title',
            'children.department._text': 'The department' }) }],
    patterns: [
        { name: n('human-resources', 'staff-directory'), summary: 'Every employee with job, department and employment',
            purposes: ['staff directory', 'find a colleague', 'employees by department'],
            ...tableScreen({ phone: 2, id: 'staffDirectory', title: 'People', records: '$.data.employees', add: 'Add person',
                cols: { name: 'Name', jobTitle: 'Job title', department: 'Department',
                    employmentType: finCode('Employment', 'employmentType', { fullTime: 'Full time',
                        partTime: 'Part time', contractor: 'Contractor', volunteer: 'Volunteer' }),
                    employeeNumber: 'Number' } }) },
        { name: n('human-resources', 'reporting-chart'), summary: 'Who reports to whom, as a chart from the top down',
            purposes: ['org chart of staff', 'reporting lines', 'team structure'],
            tree: { component: 'panel', _title: 'Reporting lines', children: {
                chart: { component: 'treeDiagram', _label: 'Reporting lines', '<-nodes': '$.data.employees',
                    parentField: 'reportsTo', edgeStyle: 'bus',
                    card: { component: n('human-resources', 'employee-card'), '<-_title': '$row.name',
                        '<-_subtitle': '$row.jobTitle', children: { department: { '<-_text': '$row.department' } } } } } },
            params: { title: str('Reporting lines', ['_title'], 'The heading'),
                employees: path('$.data.employees', ['children.chart.<-nodes'], 'The employees, each naming whom they report to') },
            slots: {} },
        { name: n('human-resources', 'leave-calendar'), summary: 'Leave on a month calendar, who is away when',
            purposes: ['leave calendar', 'who is on vacation', 'plan around absences'],
            tree: { component: 'panel', _title: 'Leave', children: {
                calendar: { component: 'calendar', view: 'month', date: '2026-12-01', startField: 'fromDate',
                    endField: 'thruDate', titleField: 'employeeName', '<-records': '$.data.leaveRequests' } } },
            params: { title: str('Leave', ['_title'], 'The heading'),
                leave: path('$.data.leaveRequests', ['children.calendar.<-records'], 'The leave requests') },
            slots: {} },
        { name: n('human-resources', 'onboarding-wizard'),
            summary: 'Bring a new person on board: the steps, where they are and what is set up',
            purposes: ['onboarding wizard', 'new hire checklist', 'set up a new employee'],
            tree: { component: 'panel', _title: 'Onboarding: Dana Park', layout: grid(3), children: {
                steps: section('Steps', { steps: { component: 'stepper', orientation: 'vertical',
                    '<-active': '$.data.onboardings.danaOnboarding.step',
                    completed: ['offer', 'paperwork'], steps: { offer: { _label: 'Offer signed' },
                        paperwork: { _label: 'Paperwork' }, equipment: { _label: 'Equipment' },
                        training: { _label: 'Training' }, done: { _label: 'Done' } } } }),
                details: section('Equipment', { form: { component: 'form', layout: grid(2), children: {
                    start: { component: 'dateField', _label: 'Starts',
                        '<-value': '$.data.onboardings.danaOnboarding.startDate' },
                    buddy: { component: 'textField', _label: 'Buddy',
                        '<-value': '$.data.onboardings.danaOnboarding.buddy' },
                    laptop: { component: 'textField', _label: 'Laptop asset tag',
                        '<-value': '$.data.onboardings.danaOnboarding.laptop' }
                }, actions: ok('Next step') } }, { placement: { span: 2 } })
            } },
            params: { title: str('Onboarding: Dana Park', ['_title'], 'The heading') },
            slots: {} },
        { name: n('human-resources', 'review-form'), summary: 'Write a performance review: rating, strengths and goals',
            purposes: ['performance review form', 'rate an employee', 'set goals for next year'],
            tree: { component: 'panel', _title: 'Review: Ben Okafor', children: { form: { component: 'form',
                children: {
                    rating: { component: 'rating', _label: 'Rating', '<-value': '$.data.reviews.rv1.rating' },
                    strengths: { component: 'textareaField', _label: 'Strengths', rows: 3,
                        '<-value': '$.data.reviews.rv1.strengths' },
                    goals: { component: 'textareaField', _label: 'Goals', rows: 3, '<-value': '$.data.reviews.rv1.goals' }
                }, actions: ok('Submit review') } } },
            params: { title: str('Review: Ben Okafor', ['_title'], 'The heading') },
            slots: {} }
    ]
});

// ---- payroll
const payRunLabels = { draft: 'Draft', calculated: 'Calculated', approved: 'Approved', paid: 'Paid' };
const payRunFlow = transitions(['draft', 'calculated', 'approved', 'paid'], { calculated: ['draft'] });
const payroll_ = bundle('payroll', {
    title: 'Payroll',
    fits: fitsOf(ALL_FORMS.filter((f) => f !== 'household'), ['us', 'de']),
    sources: ['Silverston payroll (ideas)'],
    references: [
        { name: n('payroll', 'pay-run-status'), summary: 'Where a pay run is', values: values(payRunLabels) },
        { name: n('payroll', 'deduction-type'), summary: 'Kinds of deduction from gross pay',
            values: values({ incomeTax: 'Income tax', socialSecurity: 'Social security', pension: 'Pension',
                health: 'Health insurance', other: 'Other' }) }
    ],
    models: [
        { name: n('payroll', 'pay-run'), summary: 'A pay run for a period: its pay date, status and totals',
            purposes: ['run payroll', 'pay employees for a month', 'approve a pay run'],
            fields: { name: F.str('Name', { required: true }), period: F.ref(finPeriod, 'Period'),
                payDate: F.date('Pay date'), status: F.code(n('payroll', 'pay-run-status'), 'Status',
                    { default: 'draft' }), gross: F.num('Gross', { default: 0 }), net: F.num('Net', { default: 0 }),
                payslips: F.int('Payslips', { default: 0, description: 'How many payslips the run has, kept by the logic' }),
                currency: finCurrency() } },
        { name: n('payroll', 'payslip'), summary: 'An employee’s pay for a run: gross, deductions and net, with its lines',
            purposes: ['payslip of an employee', 'net pay', 'deductions from pay'],
            fields: { payRun: F.ref(n('payroll', 'pay-run'), 'Pay run', { required: true }),
                employee: F.ref(finEmployee, 'Employee', { required: true }), employeeName: F.str('Name'),
                gross: F.num('Gross', { default: 0 }), deductions: F.num('Deductions', { default: 0 }),
                net: F.num('Net', { default: 0, description: 'Gross less deductions, kept by the logic' }),
                lines: F.obj('Lines', { description: 'An ordered map of { label, kind, amount }' }) } },
        { name: n('payroll', 'deduction'), summary: 'A deduction an employee has from each pay: an amount or a percent',
            purposes: ['tax and pension deductions', 'standing deductions of an employee'],
            fields: { employee: F.ref(finEmployee, 'Employee', { required: true }),
                kind: F.code(n('payroll', 'deduction-type'), 'Kind', { required: true }), amount: F.num('Amount'),
                percent: F.num('Percent', { validators: { range: { min: 0, max: 100 } } }) } },
        composed(n('payroll', 'payslip-summary'), 'payslipSummaries',
            'A payslip with its pay run’s name, pay date and status and the employee’s job and department, read-only for views',
            ['payslips with their pay run', 'pay by department', 'net pay per employee and month'],
            { slip: [n('payroll', 'payslip'), n('payroll', 'sample-payslips')],
                run: [n('payroll', 'pay-run'), n('payroll', 'sample-pay-runs'), 'slip.payRun'],
                employee: [finEmployee, n('human-resources', 'sample-employees'), 'slip.employee'] },
            { runName: F.str('Pay run', { from: 'run.name' }), payDate: F.date('Pay date', { from: 'run.payDate' }),
                runStatus: F.code(n('payroll', 'pay-run-status'), 'Run status', { from: 'run.status' }),
                employeeName: F.str('Employee', { from: 'employee.name' }),
                jobTitle: F.str('Job title', { from: 'employee.jobTitle' }),
                department: F.str('Department', { from: 'employee.department' }),
                gross: F.num('Gross', { from: 'slip.gross' }), deductions: F.num('Deductions', { from: 'slip.deductions' }),
                net: F.num('Net', { from: 'slip.net' }) })
    ],
    lenses: [{ name: n('payroll', 'pay-run-to-journal-entry'),
        summary: 'A pay run as a draft journal entry dated on its pay date',
        from: n('payroll', 'pay-run'), to: finJournalEntry,
        operations: { date: { op: 'rename', field: 'payDate', to: 'date' },
            memo: { op: 'compute', field: 'memo', expression: "'Payroll ' + $.name" },
            debits: { op: 'rename', field: 'gross', to: 'debits' },
            credits: { op: 'compute', field: 'credits', expression: '$.debits' },
            dropName: { op: 'remove', field: 'name' }, dropPeriod: { op: 'remove', field: 'period' },
            dropNet: { op: 'remove', field: 'net' }, dropCurrency: { op: 'remove', field: 'currency' },
            dropPayslips: { op: 'remove', field: 'payslips' },
            dropStatus: { op: 'remove', field: 'status' }, draft: { op: 'add', field: 'status', default: 'draft' } } }],
    data: [
        { binding: 'payRuns', dataset: n('payroll', 'sample-pay-runs'), model: n('payroll', 'pay-run'), records: {
            oct2026: { name: 'October 2026', period: 'oct2026', payDate: '2026-10-28', status: 'paid', gross: 31400,
                net: 22900, payslips: 3, currency: 'usd' },
            nov2026: { name: 'November 2026', period: 'nov2026', payDate: '2026-11-27', status: 'calculated',
                gross: 31800, net: 23150, payslips: 3, currency: 'usd' }
        } },
        { binding: 'payslips', dataset: n('payroll', 'sample-payslips'), model: n('payroll', 'payslip'), records: {
            psAna: { payRun: 'nov2026', employee: 'ana', employeeName: 'Ana Ruiz', gross: 12000, deductions: 3480,
                net: 8520, lines: { salary: { label: 'Salary', kind: 'earning', amount: 12000 },
                    incomeTax: { label: 'Income tax', kind: 'deduction', amount: -2400 },
                    socialSecurity: { label: 'Social security', kind: 'deduction', amount: -744 },
                    pension: { label: 'Pension', kind: 'deduction', amount: -336 } } },
            psBen: { payRun: 'nov2026', employee: 'ben', employeeName: 'Ben Okafor', gross: 9000, deductions: 2410,
                net: 6590 },
            psChen: { payRun: 'nov2026', employee: 'chen', employeeName: 'Chen Li', gross: 10800, deductions: 2760,
                net: 8040 },
            psAnaOct: { payRun: 'oct2026', employee: 'ana', employeeName: 'Ana Ruiz', gross: 11800, deductions: 3400,
                net: 8400 },
            psBenOct: { payRun: 'oct2026', employee: 'ben', employeeName: 'Ben Okafor', gross: 9000, deductions: 2440,
                net: 6560 },
            psChenOct: { payRun: 'oct2026', employee: 'chen', employeeName: 'Chen Li', gross: 10600, deductions: 2660,
                net: 7940 }
        } }
    ],
    logic: [{ name: n('payroll', 'logic'), needs: { payRuns: { model: n('payroll', 'pay-run') },
        payslips: { model: n('payroll', 'payslip') } }, units: rules({
        payRunFlow: statusFlow('payRuns', payRunFlow), ...finDifference('payslips', 'net', 'gross', 'deductions'),
        ...sumInto('payRuns', 'gross', 'payslips', 'gross', 'payRun'),
        ...sumInto('payRuns', 'net', 'payslips', 'net', 'payRun'),
        countPayslips: { when: { path: '$.data.payslips.{id}.payRun', if: '!!$trigger' },
            do: [{ command: 'set', target: '$.data.payRuns.{{ $trigger }}.payslips',
                value: '{{ countWhere($.data.payslips, { payRun: $trigger }) }}' }] },
        noChangeWhenPaid: { when: { path: '$.data.payslips.{id}.gross',
            if: "$previous !== undefined && at(at($.data.payRuns, $.data.payslips.{id}.payRun), 'status') === 'paid'" },
            do: [{ command: 'reject', reason: 'payslips: a paid run does not change' }] }
    }) }],
    patterns: [
        { name: n('payroll', 'pay-run-wizard'),
            summary: 'Run payroll: check each payslip, see the totals, then approve and pay',
            purposes: ['run payroll', 'approve a pay run', 'check payslips before paying'],
            tree: { component: 'panel', _title: 'November 2026 payroll', layout: grid(3), children: {
                steps: section('Steps', { steps: { component: 'stepper', orientation: 'vertical',
                    '<-active': '$.data.payRuns.nov2026.status',
                    steps: { draft: { _label: 'Prepare' }, calculated: { _label: 'Check' },
                        approved: { _label: 'Approve' }, paid: { _label: 'Pay' } } } }),
                run: section('Check the payslips', {
                totals: { component: 'panel', padding: 'none', layout: grid(3), children: {
                    gross: { component: 'stat', _label: 'Gross', format: 'currency', currency: 'USD',
                        '<-value': '$.data.payRuns.nov2026.gross' },
                    net: { component: 'stat', _label: 'Net', format: 'currency', currency: 'USD',
                        '<-value': '$.data.payRuns.nov2026.net' },
                    people: { component: 'stat', _label: 'Payslips', '<-value': '$.data.payRuns.nov2026.payslips' } } },
                slips: { component: 'table', stackBelow: 'sm', '<-items': '$.data.payslips', where: { payRun: 'nov2026' }, columns: {
                    employeeName: { _title: 'Employee', field: 'employeeName', minWidth: '7.5rem' },
                    gross: { _title: 'Gross', field: 'gross', align: 'end', format: 'currency', currency: 'USD',
                        hideBelow: 'sm', total: 'sum' },
                    deductions: { _title: 'Deductions', field: 'deductions', align: 'end', format: 'currency',
                        currency: 'USD', hideBelow: 'sm', total: 'sum' },
                    net: { _title: 'Net', field: 'net', align: 'end', format: 'currency', currency: 'USD',
                        total: 'sum' } } },
                actions: { component: 'toolbar', align: 'end', children: {
                    back: { component: 'button', variant: 'ghost', _title: 'Back' },
                    approve: { component: 'button', icon: 'check', _title: 'Approve' } } }
                }, { placement: { span: 2 } })
            } },
            params: { title: str('November 2026 payroll', ['_title'], 'The heading'),
                payslips: path('$.data.payslips', ['children.run.children.slips.<-items'], 'The payslips of the run') },
            slots: {} },
        { name: n('payroll', 'payslip-view'), summary: 'One payslip: gross, each deduction and the net pay',
            purposes: ['view a payslip', 'what was deducted from my pay', 'net pay of an employee'],
            tree: { component: 'panel', _title: 'Payslip: Ana Ruiz', layout: grid(2), children: {
                summary: section('November 2026', {
                    net: { component: 'stat', _label: 'Net pay', format: 'currency', currency: 'USD',
                        '<-value': '$.data.payslips.psAna.net' },
                    terms: terms('$.data.payslips.psAna', { gross: ['Gross', { format: 'currency', currency: 'USD' }],
                        deductions: ['Deductions', { format: 'currency', currency: 'USD' }] }) }),
                lines: section('Lines', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.payslips.psAna.lines',
                    columns: { label: { _title: 'Line', field: 'label' },
                        amount: { _title: 'Amount', field: 'amount', align: 'end', format: 'currency', currency: 'USD',
                            total: 'sum' } } } })
            } },
            params: { title: str('Payslip: Ana Ruiz', ['_title'], 'The heading'),
                payslip: path('$.data.payslips.psAna', ['children.summary.children.terms.<-record'], 'The payslip') },
            slots: {} },
        { name: n('payroll', 'pay-runs-list'), summary: 'Every pay run with its pay date, status and totals',
            purposes: ['pay runs', 'payroll history', 'net pay by month'],
            ...tableScreen({ phone: 2, id: 'payRunsList', title: 'Pay runs', records: '$.data.payRuns', add: 'New pay run',
                cols: { name: 'Pay run', net: finUsd('Net', 'net'), payDate: 'Pay date',
                    status: finCode('Status', 'status', payRunLabels), gross: finUsd('Gross', 'gross') } }) }
    ]
});

// ---- fundraising
const fundraising_ = bundle('fundraising', {
    title: 'Fundraising',
    fits: fitsOf(['nonProfit']),
    sources: ['Silverston vol. 2 non-profit ideas'],
    references: [
        { name: n('fundraising', 'donor-segment'), summary: 'Groups of donors by how they give',
            values: values({ major: 'Major donor', regular: 'Regular giver', lapsed: 'Lapsed', first: 'First gift' }) },
        { name: n('fundraising', 'campaign-status'), summary: 'Where a campaign is',
            values: values({ planned: 'Planned', running: 'Running', ended: 'Ended' }) }
    ],
    models: [
        { name: n('fundraising', 'donor'), roleOf: PARTY, summary: 'A party who gives: their segment and what they gave',
            purposes: ['donors of a charity', 'major donors', 'lapsed donors'],
            fields: { name: F.str('Name', { required: true }),
                segment: F.code(n('fundraising', 'donor-segment'), 'Segment', { default: 'first' }),
                totalGiven: F.num('Given in total', { default: 0 }), lastGift: F.date('Last gift') } },
        { name: n('fundraising', 'campaign'), summary: 'A fundraising campaign: its goal, what it raised and its dates',
            purposes: ['fundraising campaigns', 'progress to a goal', 'appeals'],
            fields: { name: F.str('Name', { required: true }), goal: F.num('Goal', { default: 0 }),
                raised: F.num('Raised', { default: 0 }), currency: finCurrency(), ...dated(),
                progress: F.num('Progress (%)', { default: 0 }),
                status: F.code(n('fundraising', 'campaign-status'), 'Status', { default: 'planned' }) } },
        { name: n('fundraising', 'donation'), summary: 'A gift: from whom, how much, to which fund and campaign, and its thanks',
            purposes: ['record donations', 'thank donors', 'gifts to a campaign'],
            fields: { donor: F.ref(n('fundraising', 'donor'), 'Donor', { required: true }), donorName: F.str('Donor name'),
                amount: F.num('Amount', { required: true }), currency: finCurrency(), fund: F.ref(finFund, 'Fund'),
                campaign: F.ref(n('fundraising', 'campaign'), 'Campaign'), campaignName: F.str('Campaign name'),
                receivedOn: F.date('Received'),
                acknowledgedAt: F.date('Thanked on'),
                acknowledgementDue: F.bool('Thanks due', { default: true }) } },
        { name: n('fundraising', 'pledge'), summary: 'A promise to give an amount on a schedule',
            purposes: ['pledges', 'monthly giving'],
            fields: { donor: F.ref(n('fundraising', 'donor'), 'Donor', { required: true }), amount: F.num('Amount',
                { required: true }), currency: finCurrency(),
            schedule: F.code(u('time-period', 'frequency'), 'Schedule', { default: 'monthly' }), ...dated() } },
        composed(n('fundraising', 'donation-summary'), 'donationSummaries',
            'A donation with its donor’s segment and total and its campaign’s goal and progress, read-only for views',
            ['gifts with their donor and campaign', 'major donors’ gifts by campaign', 'what each gift adds to a goal'],
            { gift: [n('fundraising', 'donation'), n('fundraising', 'sample-donations')],
                donor: [n('fundraising', 'donor'), n('fundraising', 'sample-donors'), 'gift.donor'],
                campaign: [n('fundraising', 'campaign'), n('fundraising', 'sample-campaigns'), 'gift.campaign'] },
            { donorName: F.str('Donor', { from: 'donor.name' }),
                segment: F.code(n('fundraising', 'donor-segment'), 'Segment', { from: 'donor.segment' }),
                amount: F.num('Amount', { from: 'gift.amount' }), receivedOn: F.date('Received', { from: 'gift.receivedOn' }),
                campaignName: F.str('Campaign', { from: 'campaign.name' }), goal: F.num('Goal', { from: 'campaign.goal' }),
                progress: F.num('Campaign progress (%)', { from: 'campaign.progress' }),
                thanksDue: F.bool('Thanks due', { from: 'gift.acknowledgementDue' }) })
    ],
    lenses: [{ name: n('fundraising', 'donation-to-fund-line'),
        summary: 'A donation as a credit line of the fund ledger to the donations account, in the entry of the day\'s gifts (gifts-<date>), unrestricted unless its fund says otherwise',
        from: n('fundraising', 'donation'), to: n('accounting', 'fund-line'),
        operations: { credit: { op: 'rename', field: 'amount', to: 'credit' },
            date: { op: 'rename', field: 'receivedOn', to: 'date' },
            memo: { op: 'compute', field: 'memo', expression: "'Donation from ' + $.donorName" },
            dropDonor: { op: 'remove', field: 'donor' }, dropName: { op: 'remove', field: 'donorName' },
            dropCurrency: { op: 'remove', field: 'currency' }, dropCampaign: { op: 'remove', field: 'campaign' },
            dropCampaignName: { op: 'remove', field: 'campaignName' },
            dropThanks: { op: 'remove', field: 'acknowledgedAt' },
            dropDue: { op: 'remove', field: 'acknowledgementDue' },
            account: { op: 'add', field: 'account', default: 'donations' },
            entry: { op: 'compute', field: 'entry', expression: "'gifts-' + $.date" },
            restriction: { op: 'add', field: 'restriction', default: 'unrestricted' } } }],
    data: [
        { binding: 'donorParties', dataset: n('fundraising', 'sample-parties'), model: PARTY, records: {
            rivera: { subtype: 'person', givenName: 'Maria', familyName: 'Rivera', displayName: 'Maria Rivera' },
            hughes: { subtype: 'person', givenName: 'Tom', familyName: 'Hughes', displayName: 'Tom Hughes' },
            foundation: { subtype: 'organization', legalName: 'Lakeside Foundation', displayName: 'Lakeside Foundation',
                organizationForm: 'nonProfit' }
        } },
        { binding: 'donors', dataset: n('fundraising', 'sample-donors'), model: n('fundraising', 'donor'), records: {
            rivera: { player: 'rivera', fromDate: '2021-01-10', name: 'Maria Rivera', segment: 'major',
                totalGiven: 25000, lastGift: '2026-11-12' },
            hughes: { player: 'hughes', fromDate: '2024-05-02', name: 'Tom Hughes', segment: 'regular',
                totalGiven: 360, lastGift: '2026-11-01' },
            foundation: { player: 'foundation', fromDate: '2026-11-20', name: 'Lakeside Foundation', segment: 'first',
                totalGiven: 10000, lastGift: '2026-11-20' }
        } },
        { binding: 'campaigns', dataset: n('fundraising', 'sample-campaigns'), model: n('fundraising', 'campaign'),
            records: {
            winter: { name: 'Winter appeal', goal: 50000, raised: 5120, currency: 'usd', fromDate: '2026-11-01',
                thruDate: '2026-12-31', progress: 10, status: 'running' },
            library: { name: 'New library', goal: 120000, raised: 30000, currency: 'usd', fromDate: '2026-09-01',
                thruDate: '2027-06-30', progress: 25, status: 'running' },
            spring: { name: 'Spring run', goal: 15000, raised: 0, currency: 'usd', fromDate: '2027-04-01',
                thruDate: '2027-04-30', progress: 0, status: 'planned' }
        } },
        { binding: 'donations', dataset: n('fundraising', 'sample-donations'), model: n('fundraising', 'donation'),
            records: {
            gift1: { donor: 'rivera', donorName: 'Maria Rivera', amount: 5000, currency: 'usd', campaign: 'winter',
                campaignName: 'Winter appeal', receivedOn: '2026-11-12', acknowledgedAt: '2026-11-14', acknowledgementDue: false },
            gift2: { donor: 'hughes', donorName: 'Tom Hughes', amount: 120, currency: 'usd', campaign: 'winter', campaignName: 'Winter appeal',
                receivedOn: '2026-11-01', acknowledgementDue: true },
            gift3: { donor: 'foundation', donorName: 'Lakeside Foundation', amount: 10000, currency: 'usd',
                campaign: 'library', campaignName: 'New library', receivedOn: '2026-11-20', acknowledgementDue: true },
            gift4: { donor: 'rivera', donorName: 'Maria Rivera', amount: 20000, currency: 'usd', campaign: 'library',
                campaignName: 'New library', receivedOn: '2026-09-15', acknowledgedAt: '2026-09-18',
                acknowledgementDue: false },
            gift5: { donor: 'hughes', donorName: 'Tom Hughes', amount: 120, currency: 'usd', receivedOn: '2026-10-01',
                acknowledgedAt: '2026-10-03', acknowledgementDue: false },
            gift6: { donor: 'hughes', donorName: 'Tom Hughes', amount: 120, currency: 'usd', receivedOn: '2026-09-01',
                acknowledgedAt: '2026-09-03', acknowledgementDue: false }
        } }
    ],
    logic: [{ name: n('fundraising', 'logic'), needs: { campaigns: { model: n('fundraising', 'campaign') },
        donations: { model: n('fundraising', 'donation') }, donors: { model: n('fundraising', 'donor') } },
        units: rules({
        ...sumInto('donors', 'totalGiven', 'donations', 'amount', 'donor'),
        ...sumInto('campaigns', 'raised', 'donations', 'amount', 'campaign'),
        ...datesOrdered('campaigns'),
        progressFromRaised: { when: { path: '$.data.campaigns.{id}.raised' },
            do: [{ command: 'set', target: '$.data.campaigns.{id}.progress',
                value: '{{ $.data.campaigns.{id}.goal > 0 ? round($trigger / $.data.campaigns.{id}.goal * 100, 0) : 0 }}' }] },
        progressFromGoal: { when: { path: '$.data.campaigns.{id}.goal' },
            do: [{ command: 'set', target: '$.data.campaigns.{id}.progress',
                value: '{{ $trigger > 0 ? round(coalesce($.data.campaigns.{id}.raised, 0) / $trigger * 100, 0) : 0 }}' }] },
        acknowledged: { when: { path: '$.data.donations.{id}.acknowledgedAt' },
            do: [{ command: 'set', target: '$.data.donations.{id}.acknowledgementDue', value: '{{ !$trigger }}' }] }
    }) }],
    components: [{ name: n('fundraising', 'campaign-card'),
        summary: 'A campaign on a card: what it raised against its goal, as a bar and two figures', category: 'content',
        purposes: ['fundraising campaign card', 'raised against goal', 'appeal progress tile'],
        tree: { component: 'card', _title: 'New library', _subtitle: '2027-06-30', children: {
            bar: { component: 'progress', _label: 'Raised', showValue: true, value: 25 },
            figures: { component: 'panel', padding: 'none', layout: { type: 'row', gap: 'md' }, children: {
                raised: { component: 'stat', size: 'sm', _label: 'Raised', format: 'currency', currency: 'USD', value: 30000 },
                goal: { component: 'stat', size: 'sm', _label: 'Goal', format: 'currency', currency: 'USD', value: 120000 } } } } },
        exposes: exposing({ _title: 'The campaign', _subtitle: 'When it ends', 'children.bar.value': 'Its progress in percent',
            'children.figures.children.raised.value': 'What it raised', 'children.figures.children.goal.value': 'Its goal' }) }],
    patterns: [
        { name: n('fundraising', 'campaign-thermometer'), summary: 'Each campaign with a bar of what it raised against its goal',
            purposes: ['campaign progress', 'fundraising thermometer', 'how close we are to the goal'],
            tree: { component: 'panel', _title: 'Campaigns', children: {
                cards: { component: 'recordGrid', '<-records': '$.data.campaigns', theme: finCards,
                    row: { component: n('fundraising', 'campaign-card'), '<-_title': '$row.name',
                        '<-_subtitle': '$row.thruDate', children: { bar: { '<-value': '$row.progress' },
                            figures: { children: { raised: { '<-value': '$row.raised' },
                                goal: { '<-value': '$row.goal' } } } } } }
            } },
            params: { title: str('Campaigns', ['_title'], 'The heading'),
                campaigns: path('$.data.campaigns', ['children.cards.<-records'], 'The campaigns') },
            slots: {} },
        { name: n('fundraising', 'donor-overview'), summary: 'One donor: what they gave, their segment and their gifts',
            purposes: ['donor profile', 'giving history of a donor', 'major donor overview'],
            tree: { component: 'panel', _title: 'Maria Rivera', layout: grid(3), children: {
                facts: section('Donor', { terms: terms('$.data.donors.rivera', { segment: ['Segment',
                    { options: options({ major: 'Major donor', regular: 'Regular giver', lapsed: 'Lapsed',
                        first: 'First gift' }) }], totalGiven: ['Given in total', { format: 'currency', currency: 'USD' }],
                    lastGift: 'Last gift', fromDate: 'Donor since' }) }),
                gifts: section('Gifts', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.donations',
                    where: { donor: 'rivera' }, columns: {
                        receivedOn: { _title: 'Received', field: 'receivedOn' },
                        amount: { _title: 'Amount', field: 'amount', align: 'end', format: 'currency', currency: 'USD' },
                        campaignName: { _title: 'Campaign', field: 'campaignName', hideBelow: 'sm' } } } },
                { placement: { span: 2 } })
            } },
            params: { title: str('Maria Rivera', ['_title'], 'The heading'),
                donor: path('$.data.donors.rivera', ['children.facts.children.terms.<-record'], 'The donor') },
            slots: {} },
        { name: n('fundraising', 'acknowledgements'), summary: 'Gifts still to be thanked, with a letter to send for each',
            purposes: ['thank donors', 'acknowledgement letters', 'gifts not yet thanked'],
            ...tableScreen({ phone: 2, id: 'acknowledgements', title: 'Thank-you letters', records: '$.data.donations',
                add: 'Send letters', filter: false, extra: { where: { acknowledgementDue: 'true' } },
                cols: { donorName: 'Donor', amount: finUsd('Amount', 'amount'), receivedOn: 'Received',
                    campaignName: 'Campaign' } }) },
        { name: n('fundraising', 'donations-list'), summary: 'Every donation with its donor, amount and campaign',
            purposes: ['list of donations', 'gifts by campaign', 'gifts not yet thanked by date'],
            ...tableScreen({ phone: 2, id: 'donationsList', title: 'Donations', records: '$.data.donations', add: 'Record gift',
                cols: { donorName: 'Donor', amount: finUsd('Amount', 'amount', { total: 'sum' }),
                    receivedOn: 'Received', campaignName: 'Campaign', acknowledgedAt: 'Thanked' } }) }
    ]
});

// ---- marketing
const marketingLabels = { planned: 'Planned', running: 'Running', ended: 'Ended' };
const marketingFlow = transitions(['planned', 'running', 'ended'], { planned: ['ended'] });
const marketing_ = bundle('marketing', {
    title: 'Marketing',
    sources: ['Silverston marketing (ideas)'],
    references: [
        { name: n('marketing', 'campaign-status'), summary: 'Where a marketing campaign is',
            values: values(marketingLabels) },
        { name: n('marketing', 'response-kind'), summary: 'How someone answered a campaign',
            values: values({ opened: 'Opened', clicked: 'Clicked', replied: 'Replied', converted: 'Converted',
                unsubscribed: 'Unsubscribed' }) }
    ],
    models: [
        { name: n('marketing', 'segment'), summary: 'A group of parties picked by a rule, to reach with a campaign',
            purposes: ['audience segments', 'who to target', 'customer groups'],
            fields: { name: F.str('Name', { required: true }), rule: F.str('Rule',
                { description: 'An expression over a party that picks its members' }), size: F.int('Size',
                { default: 0 }) } },
        { name: n('marketing', 'campaign'),
            summary: 'A marketing campaign: channel, budget, dates, status and how many responded',
            purposes: ['marketing campaigns', 'campaign calendar', 'response rate of a campaign'],
            fields: { name: F.str('Name', { required: true }),
                channel: F.code(c('communication', 'channel'), 'Channel', { default: 'email' }),
                segment: F.ref(n('marketing', 'segment'), 'Segment'), budget: F.ref(finBudget, 'Budget'),
                budgetAmount: F.num('Budget', { default: 0 }), currency: finCurrency(), ...dated(),
                status: F.code(n('marketing', 'campaign-status'), 'Status', { default: 'planned' }),
                reached: F.int('Reached', { default: 0 }), responses: F.int('Responses', { default: 0 }),
                responseRate: F.num('Response rate (%)', { default: 0 }) } },
        { name: n('marketing', 'campaign-response'), summary: 'How a party answered a campaign',
            purposes: ['responses to a campaign', 'who clicked'],
            relates: { from: PARTY, to: n('marketing', 'campaign') },
            fields: { kind: F.code(n('marketing', 'response-kind'), 'Response', { required: true }) } }
    ],
    data: [
        { binding: 'segments', dataset: n('marketing', 'sample-segments'), model: n('marketing', 'segment'), records: {
            gold: { name: 'Gold customers', rule: "$.tier === 'gold'", size: 140 },
            lapsed: { name: 'No order this year', rule: "$.lastOrder < '2026-01-01'", size: 820 }
        } },
        { binding: 'marketingCampaigns', dataset: n('marketing', 'sample-campaigns'), model: n('marketing', 'campaign'),
            records: {
            winterSale: { name: 'Winter sale', channel: 'email', segment: 'gold', budgetAmount: 4000, currency: 'usd',
                fromDate: '2026-12-01', thruDate: '2026-12-14', status: 'running', reached: 5200, responses: 640,
                responseRate: 12.3 },
            webinar: { name: 'Product webinar', channel: 'meeting', budgetAmount: 1500, currency: 'usd',
                fromDate: '2026-12-10', thruDate: '2026-12-10', status: 'planned', reached: 900, responses: 210,
                responseRate: 23.3 },
            winBack: { name: 'Win back', channel: 'letter', segment: 'lapsed', budgetAmount: 6000, currency: 'usd',
                fromDate: '2026-11-02', thruDate: '2026-11-27', status: 'ended', reached: 820, responses: 74,
                responseRate: 9 }
        } }
    ],
    logic: [{ name: n('marketing', 'logic'), needs: { marketingCampaigns: { model: n('marketing', 'campaign') } },
        units: rules({ campaignFlow: statusFlow('marketingCampaigns', marketingFlow),
            ...datesOrdered('marketingCampaigns'),
            rateFromResponses: { when: { path: '$.data.marketingCampaigns.{id}.responses' },
                do: [{ command: 'set', target: '$.data.marketingCampaigns.{id}.responseRate',
                    value: '{{ $.data.marketingCampaigns.{id}.reached > 0 ? round($trigger / $.data.marketingCampaigns.{id}.reached * 100, 1) : 0 }}' }] },
            rateFromReached: { when: { path: '$.data.marketingCampaigns.{id}.reached' },
                do: [{ command: 'set', target: '$.data.marketingCampaigns.{id}.responseRate',
                    value: '{{ $trigger > 0 ? round(coalesce($.data.marketingCampaigns.{id}.responses, 0) / $trigger * 100, 1) : 0 }}' }] } }) }],
    patterns: [
        { name: n('marketing', 'campaign-calendar'), summary: 'Campaigns on a month calendar from start to end',
            purposes: ['marketing calendar', 'when campaigns run', 'plan campaigns by month'],
            tree: { component: 'panel', _title: 'Campaign calendar', children: {
                calendar: { component: 'calendar', view: 'month', date: '2026-12-01', startField: 'fromDate',
                    endField: 'thruDate', titleField: 'name', '<-records': '$.data.marketingCampaigns' } } },
            params: { title: str('Campaign calendar', ['_title'], 'The heading'),
                campaigns: path('$.data.marketingCampaigns', ['children.calendar.<-records'], 'The campaigns') },
            slots: {} },
        { name: n('marketing', 'campaign-results'), summary: 'Each campaign’s reach and responses as bars, with the response rates',
            purposes: ['campaign results', 'response rate by campaign', 'which campaign worked'],
            tree: { component: 'panel', _title: 'Results', layout: grid(2), children: {
                chart: finChartBox('Reach and responses', { chart: { component: 'chart', type: 'bar', x: 'name',
                    '<-records': '$.data.marketingCampaigns', series: {
                        reached: { field: 'reached', _label: 'Reached' },
                        responses: { field: 'responses', _label: 'Responses' } } } }),
                rates: section('Response rate', { table: { component: 'table', stackBelow: 'sm', '<-items': '$.data.marketingCampaigns',
                    columns: { name: { _title: 'Campaign', field: 'name' },
                        responseRate: { _title: 'Rate (%)', field: 'responseRate', align: 'end', format: 'number',
                            fractionDigits: 1 } } } })
            } },
            params: { title: str('Results', ['_title'], 'The heading'),
                campaigns: path('$.data.marketingCampaigns', ['children.chart.children.chart.<-records',
                    'children.rates.children.table.<-items'], 'The campaigns') },
            slots: {} },
        { name: n('marketing', 'campaigns-list'), summary: 'Every campaign with its channel, dates, budget and status',
            purposes: ['list of campaigns', 'running campaigns', 'campaign budgets'],
            ...tableScreen({ phone: 2, id: 'campaignsList', title: 'Campaigns', records: '$.data.marketingCampaigns',
                add: 'New campaign', cols: { name: 'Campaign', status: finCode('Status', 'status', marketingLabels),
                    channel: 'Channel', fromDate: 'Starts', budgetAmount: finUsd('Budget', 'budgetAmount') } }) },
        { name: n('marketing', 'segments'), summary: 'The audience segments, their rule and size',
            purposes: ['audience segments', 'target groups', 'segment sizes'],
            ...tableScreen({ phone: 2, id: 'segmentsList', title: 'Segments', records: '$.data.segments', add: 'New segment',
                cols: { name: 'Segment', size: finNum('Size', 'size'), rule: 'Rule' } }) }
    ]
});

export const bundles = [product_, pricing_, tax_, crm_, support_, order_, shipment_, inventory_, procurement_, payment_,
    invoice_, subscription_, accounting_, budget_, workEffort_, project_, humanResources_, payroll_, fundraising_,
    marketing_];
