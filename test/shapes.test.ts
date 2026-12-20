import { readSeed, SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { seedReleaseProblem, starterId } from '@punyts/statenet/stateui';
import { partContent } from '@punyts/stateui-app/core';
import type { JsonObject } from '@punyts/stateui-app/core';
import { describe, expect, it } from 'vitest';
import { shapeBundles } from '../scripts/buildShapeSeed.mjs';
import { NOTATIONS, shapeParts } from '../scripts/shapes/index.mjs';
import { ownGaps } from '../scripts/shapes/kit.mjs';
import { OWN_COLOURS } from '../scripts/shapes/own/index.mjs';
import { SHAPE_LAYERS } from '../scripts/shapes/layers.mjs';
import { FIELDS, SHOWCASE_APP } from '../scripts/shapes/showcase.mjs';

/** The kind of a seed namespace's part */
const kindOf = (state: JsonObject): string => (state['@part'] as { kind: string }).kind;

/** A seed namespace's part body, without its header */
function bodyOf(state: JsonObject): JsonObject {
    const body: JsonObject = {};
    for (const [key, value] of Object.entries(state)) if (key !== '@part') body[key] = value;
    return partContent(body);
}

describe('the universal org seed', () => {
    it('should be the build of the notations as they are (npm run shapes:build after changing them)', async () => {
        // Arrange
        const parts = shapeParts();
        const bundles = shapeBundles();

        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.universal));
        const shapes = seed.filter((namespace) => !['apps', 'themes'].includes(kindOf(namespace.state)));
        const stored = new Map(shapes.map((namespace) => [namespace.path.split('/')[1], bodyOf(namespace.state)]));

        // Assert
        expect([...stored.keys()].sort()).toEqual([...parts, ...bundles].map((part) => part.name).sort());
        for (const part of parts) {
            const { name, title: _title, ...body } = part;
            expect(stored.get(name), name).toEqual(body);
        }
        for (const bundle of bundles) expect(stored.get(bundle.name), bundle.name).toEqual(bundle.body);
    });

    it('should give every shape and pack its starter id and a release whose hash is that of its content', async () => {
        // Act
        const seed = await readSeed(seedDirOf(SEED_OWNERS.universal));

        // Assert
        expect(seed.length).toBeGreaterThan(300);
        for (const namespace of seed.filter((each) => !['apps', 'themes'].includes(kindOf(each.state)))) {
            const header = namespace.state['@part'] as { id: string; kind: string };
            const kind = namespace.path.startsWith('bundle/') ? 'bundles' : 'components';
            expect(header, namespace.path).toMatchObject({ kind, id: starterId(`${kind}/${namespace.path.split('/')[1]}`) });
            expect(seedReleaseProblem(namespace), namespace.path).toBeUndefined();
        }
    });

    it('should draw every shape round its origin from a body group and a label, in theme colours only', () => {
        // Arrange
        const literal = /^(#|rgb|hsl)/;
        const colours = (node: unknown, found: string[] = []): string[] => {
            if (typeof node !== 'object' || node === null) return found;
            for (const [key, value] of Object.entries(node)) {
                if ((key === 'fill' || key === 'stroke') && typeof value === 'string') found.push(value);
                else colours(value, found);
            }
            return found;
        };

        // Act
        const parts = shapeParts();

        // Assert
        expect(NOTATIONS).toHaveLength(45);
        for (const part of parts) {
            const children = part.tree['children'] as Record<string, { component: string; anchors?: Record<string, unknown> }>;
            expect([part.tree['component'], children['body']?.component, children['label']?.component], part.name).toEqual(['drawGroup', 'drawGroup', 'drawText']);
            expect(part.name, part.name).toMatch(/^universal\.[a-z0-9]+\.[a-zA-Z0-9]+$/);
            expect(colours(part.tree).filter((colour) => literal.test(colour)), part.name).toEqual([]);
            expect(part.category).toBe('graphics');
            expect(Object.keys(children['body']?.anchors ?? {}).length, part.name).toBeGreaterThan(0);
        }
    });
});

describe('the tone layers of shapes', () => {
    it('should name only shapes there are and paint their parts from the tone leaves of their slot', () => {
        // Arrange
        const parts = new Map(NOTATIONS.flatMap((notation) => notation.parts.map((part) => [part.name, part] as const)));
        const colours = (node: unknown): string[] =>
            typeof node !== 'object' || node === null ? [] : Object.entries(node).flatMap(([key, value]) => (key === 'fill' || key === 'stroke') && typeof value === 'string' ? [value] : colours(value));

        // Act
        const missing = Object.entries(SHAPE_LAYERS).flatMap(([notation, shapes]) => Object.keys(shapes).map((name) => `universal.${notation}.${name}`)).filter((name) => !parts.has(name));
        const cube = (parts.get('universal.geometry.cube')?.tree as { children: { body: { children: Record<string, unknown> } } }).children.body.children;

        // Assert
        expect(missing).toEqual([]);
        expect(colours(cube.outline)).toContain('{diagram.step.fill}');
        expect(colours(cube.top)).toContain('{diagram.step.fill2}');
        expect(colours(cube.side)).toContain('{diagram.step.fill3}');
    });
});

describe('the text slots of shapes', () => {
    it('should give a shape a placed drawText per text slot and expose its text and place', () => {
        // Arrange
        const parts = new Map(NOTATIONS.flatMap((notation) => notation.parts.map((part) => [part.name, part] as const)));

        // Act
        const pyramid = parts.get('universal.infographic.pyramid3')!;
        const texts = (pyramid.tree as { children: { body: { children: { texts: { children: Record<string, JsonObject> } } } } }).children.body.children.texts.children;
        const exposed = pyramid.exposes.map((entry) => entry.path).filter((path) => path.includes('.texts.'));
        const withTexts = [...parts.values()].filter((part) => (part.tree as { children: { body: { children: JsonObject } } }).children.body.children.texts !== undefined);

        // Assert
        expect(Object.keys(texts)).toEqual(['levelA', 'levelB', 'levelC']);
        expect(texts.levelA).toMatchObject({ component: 'drawText', _text: '', place: 'center', box: [[-50, -45], [50, -17]], fill: '{diagram.step.text}' });
        expect(exposed).toEqual(['levelA', 'levelB', 'levelC'].flatMap((key) => [`children.body.children.texts.children.${key}._text`, `children.body.children.texts.children.${key}.place`]));
        expect(withTexts.length).toBe(88);
    });
});

describe('the turned groups of shapes', () => {
    it('should turn every rotated group about its own point, not the centre of its bounds', () => {
        // Arrange
        const groups = (node: JsonObject, at: string): [string, JsonObject][] =>
            Object.entries((node.children ?? {}) as Record<string, JsonObject>).flatMap(([key, child]) => [
                ...(child.component === 'drawGroup' && child.rotate !== undefined ? [[`${at}.${key}`, child] as [string, JsonObject]] : []),
                ...groups(child, `${at}.${key}`)
            ]);

        // Act
        const turned = NOTATIONS.flatMap((notation) => notation.parts.flatMap((part) => groups(part.tree as JsonObject, part.name)));
        const loose = turned.filter(([, group]) => JSON.stringify(group.origin) !== '[0,0]').map(([at]) => at);

        // Assert
        expect(turned.length).toBeGreaterThan(20);
        expect(loose).toEqual([]);
    });
});

describe('the colours, depth and effects of shapes', () => {
    it('should expose every painted part, shade the body with depth and expose the shading and effect', () => {
        // Arrange
        const capsule = shapeParts().find((part) => part.name === 'universal.medical.capsule');
        const body = (capsule?.tree['children'] as Record<string, JsonObject>)['body'] as JsonObject;

        // Act
        const paths = (capsule?.exposes ?? []).map((entry) => entry.path);

        // Assert
        expect(body.shading).toBe('depth');
        expect(Object.keys(body.children as JsonObject)).toEqual(['outline', 'other', 'shine']);
        expect(paths).toContain('children.body.children.other.children.right.fill');
        expect(paths).toContain('children.body.children.shine.children.stroke.stroke');
        expect(paths).toEqual(expect.arrayContaining(['children.body.shading', 'children.body.effect', 'children.body.effectColor']));
        for (const part of shapeParts()) expect(part.exposes.map((entry) => entry.path), part.name).toContain('children.body.effect');
    });
});

describe('the own colours of clip art', () => {
    it('should give every painted node of every clip art shape an own colour, and expose colors and the own colours', () => {
        // Arrange
        const clipArt = NOTATIONS.filter((notation) => Object.hasOwn(OWN_COLOURS, notation.key));

        // Act
        const gaps = clipArt.flatMap((notation) => notation.parts.flatMap((part) => ownGaps(part.tree as JsonObject).map((gap) => `${part.name} ${gap}`)));
        const gift = shapeParts().find((part) => part.name === 'universal.objects.giftBox');
        const outline = ((gift?.tree['children'] as Record<string, JsonObject>)['body']?.['children'] as Record<string, JsonObject>)['outline'] as JsonObject;
        const box = (outline.children as Record<string, JsonObject>)['box'];

        // Assert
        expect(clipArt.length).toBe(19);
        expect(gaps).toEqual([]);
        expect(box).toMatchObject({ ownFill: '#2563eb', pattern: 'dots', ownPatternColor: '#ffffff' });
        expect(gift?.exposes.map((entry) => entry.path)).toEqual(expect.arrayContaining(['colors', 'children.body.children.outline.children.box.ownFill', 'children.body.children.bow.ownFill']));
        for (const notation of NOTATIONS.filter((notation) => !Object.hasOwn(OWN_COLOURS, notation.key))) {
            for (const part of notation.parts) expect(part.exposes.map((entry) => entry.path), part.name).not.toContain('colors');
        }
    });
});

describe('the shapes showcase', () => {
    it('should hold one showcase app whose board draws every shape once, a frame per notation, and a screen of the drawing controls', async () => {
        // Arrange
        const seed = await readSeed(seedDirOf(SEED_OWNERS.universal));
        const apps = new Map(seed.filter((namespace) => kindOf(namespace.state) === 'apps').map((namespace) => [namespace.path.split('/')[1], namespace.state]));
        const app = apps.get(SHOWCASE_APP) as { screens: JsonObject; '@part': JsonObject };

        // Act
        const drawn: string[] = [];
        const frames: string[] = [];
        const visit = (value: unknown, key = ''): void => {
            if (typeof value !== 'object' || value === null) return;
            const node = value as JsonObject;
            if (typeof node.component === 'string' && node.component.startsWith('universal.')) drawn.push(node.component);
            if (node.component === 'drawGroup' && typeof node._label === 'string' && NOTATIONS.some((notation) => notation.key === key)) frames.push(key);
            for (const [childKey, child] of Object.entries(node)) visit(child, childKey);
        };
        visit(app.screens.home);

        // Assert
        expect([...apps.keys()]).toEqual([SHOWCASE_APP]);
        expect(drawn.sort()).toEqual(NOTATIONS.flatMap((notation) => notation.parts.map((part) => part.name)).sort());
        expect(frames.sort()).toEqual(FIELDS.flatMap((field) => field.notations).sort());
        expect(Object.keys(app.screens).sort()).toEqual(['controls', 'home']);
        expect(app['@part']).toMatchObject({ kind: 'apps', id: starterId(`apps/${SHOWCASE_APP}`) });
    });
});
