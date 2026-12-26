import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { StateUiPatternCatalog } from '@punyts/statenet/stateui';
import type { PatternEntry } from '@punyts/statenet/stateui';

const TOP_NAV: PatternEntry = Object.freeze({
    name: 'top-nav',
    kind: 'screen',
    summary: 'A header with links over the screen',
    purposes: ['site header'],
    tree: { component: 'panel', children: { body: { component: 'panel' } } },
    slots: {},
    params: {}
}) as PatternEntry;

/** The library's screen patterns (scripts/library/screens), as the library owner releases them */
const SCREENS = resolve(import.meta.dirname, '..', '..', 'scripts', 'library', 'screens');

/** Every component name in a tree, sorted */
function componentsOf(value: unknown, names = new Set<string>()): Set<string> {
    if (Array.isArray(value)) for (const item of value) componentsOf(item, names);
    else if (value !== null && typeof value === 'object') {
        const record = value as Record<string, unknown>;
        if (typeof record['component'] === 'string') names.add(record['component']);
        for (const item of Object.values(record)) componentsOf(item, names);
    }
    return names;
}

const LIBRARY: readonly PatternEntry[] = readdirSync(SCREENS).filter((file) => file.endsWith('.pattern.json')).sort().map((file) => {
    const name = `universal.screen.${file.slice(0, -'.pattern.json'.length)}`;
    const body = JSON.parse(readFileSync(join(SCREENS, file), 'utf8')) as Omit<PatternEntry, 'name'>;
    return { ...body, kind: 'screen', name, from: `${name}@1.0.0`, components: [...componentsOf(body.tree)].sort() } as PatternEntry;
});

const real = (): StateUiPatternCatalog => new StateUiPatternCatalog(LIBRARY);

describe('StateUiPatternCatalog', () => {
    describe('get', () => {
        it('should find the library patterns by their part names', () => {
            // Arrange
            const catalog = real();

            // Act
            const pattern = catalog.get('universal.screen.productDetail');
            const missing = catalog.get('product-detail');

            // Assert
            expect(pattern?.kind).toBe('screen');
            expect(pattern?.from).toBe('universal.screen.productDetail@1.0.0');
            expect(missing).toBeUndefined();
        });

        it('should keep the first entry of a name given twice, so an own pattern wins over a library one', () => {
            // Arrange
            const own = { ...TOP_NAV, summary: 'Our own header' };
            const catalog = new StateUiPatternCatalog([own, { ...TOP_NAV, from: 'top-nav@1.0.0' }]);

            // Act
            const found = catalog.get('top-nav');

            // Assert
            expect(found).toBe(own);
            expect(catalog.names()).toEqual(['top-nav']);
        });
    });

    describe('search', () => {
        it('should rank productDetail first for an online store product page', () => {
            // Arrange
            const catalog = real();

            // Act
            const result = catalog.search({ need: 'online store product page' });

            // Assert
            expect(result.weak).toBe(false);
            expect(result.results[0]?.name).toBe('universal.screen.productDetail');
            expect(result.results[0]?.from).toBe('universal.screen.productDetail@1.0.0');
            expect(result.results[0]?.slots).toHaveProperty('detail');
            expect(result.results[0]?.params['product']?.type).toBe('path');
        });

        it('should rank signInForm first for sign in', () => {
            // Arrange
            const catalog = real();

            // Act
            const result = catalog.search({ need: 'sign in' });

            // Assert
            expect(result.weak).toBe(false);
            expect(result.results[0]?.name).toBe('universal.screen.signInForm');
            expect(result.results[0]?.components.length).toBeGreaterThan(0);
        });

        it.each([
            ['book a room for some dates', 'universal.screen.booking'],
            ['a personal finance dashboard with income and spending charts', 'universal.screen.dashboard']
        ])('should rank the pattern of a measured request first: %s', (need, name) => {
            // Arrange
            const catalog = real();

            // Act
            const result = catalog.search({ need });

            // Assert
            expect(result.weak).toBe(false);
            expect(result.results[0]?.name).toBe(name);
        });

        it('should answer a need that matches nothing with patterns up to the limit, marked weak', () => {
            // Arrange
            const catalog = real();

            // Act
            const result = catalog.search({ need: 'xyzzy', limit: 20 });

            // Assert
            expect(result.weak).toBe(true);
            expect(result.results).toHaveLength(Math.min(20, catalog.names().length));
            expect(result.results.every((hit) => catalog.names().includes(hit.name))).toBe(true);
            expect(result.results.every((hit) => hit.matched.length === 0)).toBe(true);
        });

        it('should mark weak a best match that holds no purpose phrase', () => {
            // Arrange
            const catalog = new StateUiPatternCatalog([TOP_NAV]);

            // Act
            const byPurpose = catalog.search({ need: 'header' });
            const bySummary = catalog.search({ need: 'links' });

            // Assert
            expect(byPurpose.weak).toBe(false);
            expect(bySummary.results[0]?.name).toBe('top-nav');
            expect(bySummary.weak).toBe(true);
        });

        it('should find a pattern by the words of its dotted camelCase name', () => {
            // Arrange
            const catalog = real();

            // Act
            const result = catalog.search({ need: 'bottom tabs' });

            // Assert
            expect(result.results[0]?.name).toBe('universal.screen.bottomTabs');
        });

        it('should cap the limit at 20 and raise it to at least 1', () => {
            // Arrange
            const many = Array.from({ length: 25 }, (_, index) => ({ ...TOP_NAV, name: `nav-${String(index).padStart(2, '0')}` }));
            const catalog = new StateUiPatternCatalog(many);

            // Act
            const capped = catalog.search({ need: 'site header', limit: 50 });
            const raised = catalog.search({ need: 'site header', limit: 0 });

            // Assert
            expect(capped.results).toHaveLength(20);
            expect(raised.results).toHaveLength(1);
        });
    });

    describe('search by meaning', () => {
        it('should merge a weak keyword result with the library ranked by meaning, library patterns only', () => {
            // Arrange
            const catalog = new StateUiPatternCatalog([TOP_NAV, ...LIBRARY]);
            const need = { need: 'zebra quartz' };
            const library = (LIBRARY[0] as PatternEntry).name;
            expect(catalog.search(need).weak).toBe(true);

            // Act
            const result = catalog.search(need, { ranked: ['top-nav', library], close: true });

            // Assert
            expect(result.results[0]).toMatchObject({ name: library, byMeaning: true, from: `${library}@1.0.0` });
            expect(result.results.map((found) => found.name)).not.toContain('top-nav');
            expect(result.weak).toBe(false);
        });
    });

    describe('arrangements', () => {
        it('should find a pattern by the purposes of one of its arrangements, naming it and listing them all', () => {
            // Arrange
            const catalog = real();

            // Act
            const { results } = catalog.search({ need: 'dashboard led by one big number' });
            const rail = catalog.search({ need: 'dashboard with the chart beside a column of totals' }).results;

            // Assert
            expect(results[0]?.name).toBe('universal.screen.dashboard');
            expect(results[0]?.arrangement).toBe('hero-figure');
            expect(Object.keys(results[0]?.arrangements ?? {})).toEqual(['cards-over-chart', 'hero-figure', 'figure-strip', 'figures-beside-chart']);
            expect(results[0]?.params['header']?.options).toEqual(['plain', 'band', 'display']);
            expect(rail[0]?.arrangement).toBe('figures-beside-chart');
        });
    });
});
