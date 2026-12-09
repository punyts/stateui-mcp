import { describe, expect, it } from 'vitest';
import { elementToPathData, svgToPaths } from '../scripts/icons/convert.js';

describe('svgToPaths', () => {
    const wrap = (body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`;

    it('should drop the bounding-box path and keep the others as path data', () => {
        // Arrange
        const svg = wrap('<path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M5 12h14" />');

        // Act
        const paths = svgToPaths(svg, 'outline');

        // Assert
        expect(paths).toEqual(['M5 12h14']);
    });

    it('should convert circle, ellipse, rect, line and polyline to path data', () => {
        // Arrange
        const svg = wrap(
            '<circle cx="12" cy="12" r="4" /><ellipse cx="12" cy="12" rx="6" ry="3" />' +
                '<rect x="3" y="4" width="10" height="6" rx="2" /><line x1="1" y1="2" x2="3" y2="4" />' +
                '<polyline points="1,2 3,4 5,6" />'
        );

        // Act
        const paths = svgToPaths(svg, 'outline');

        // Assert
        expect(paths).toEqual([
            'M 8 12 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0 z',
            'M 6 12 a 6 3 0 1 0 12 0 a 6 3 0 1 0 -12 0 z',
            'M 5 4 h 6 a 2 2 0 0 1 2 2 v 2 a 2 2 0 0 1 -2 2 h -6 a 2 2 0 0 1 -2 -2 v -2 a 2 2 0 0 1 2 -2 z',
            'M 1 2 L 3 4',
            'M 1 2 L 3 4 L 5 6'
        ]);
    });

    it('should keep the styles Tabler sets on an outline path', () => {
        // Arrange
        const svg = wrap(
            '<path d="M1 1" fill="currentColor" /><path d="M2 2" fill="currentColor" stroke="none" />' +
                '<path d="M3 3" opacity=".5" />'
        );

        // Act
        const paths = svgToPaths(svg, 'outline');

        // Assert
        expect(paths).toEqual([
            { d: 'M1 1', fill: true },
            { d: 'M2 2', fill: true, stroke: false },
            { d: 'M3 3', opacity: 0.5 }
        ]);
    });

    it('should treat fill="currentColor" as the default on a filled icon', () => {
        // Act
        const paths = svgToPaths('<svg><path d="M1 1" fill="currentColor" /></svg>', 'filled');

        // Assert
        expect(paths).toEqual(['M1 1']);
    });

    it('should reject an element or attribute it cannot convert', () => {
        // Act
        const polygon = () => svgToPaths(wrap('<polygon points="1,2 3,4 5,6" />'), 'outline');
        const gradient = () => svgToPaths(wrap('<path d="M1 1" fill="url(#a)" />'), 'outline');

        // Assert
        expect(polygon).toThrow('<polygon>');
        expect(gradient).toThrow('fill="url(#a)"');
    });

    it('should reject a circle without a radius', () => {
        // Act
        const run = () => elementToPathData('circle', { cx: '1', cy: '1' });

        // Assert
        expect(run).toThrow('"r"');
    });
});
