import { CARD_CHOICES, CARD_LOOKS, cardLookPresentations, HANDMADE_PRESENTATIONS, PLATFORM_PRESENTATIONS } from '../scripts/themes/presentations.mjs';

describe('card looks', () => {
    it('should offer two card looks for every presentation, each a presentation with that card frame, its cards boxed in panels and the rest kept', () => {
        // Arrange
        const platform = Object.entries(PLATFORM_PRESENTATIONS).map(([short, body]) => ({ ...body, name: `universal.presentation.${short}` }));
        const bases = [...platform, ...HANDMADE_PRESENTATIONS];

        // Act
        const parts = cardLookPresentations(bases);

        // Assert
        expect(parts).toHaveLength(bases.length * 2);
        const capped = parts.find((part) => part.name === 'universal.presentation.classicCapped');
        const classic = HANDMADE_PRESENTATIONS.find((part) => part.name === 'universal.presentation.classic');
        expect(capped?.components?.card).toMatchObject(CARD_LOOKS.capped.card);
        expect(capped?.components?.table).toEqual(classic?.components?.table);
        const roomyCapped = parts.find((part) => part.name === 'universal.presentation.roomyCapped');
        const minimalBare = parts.find((part) => part.name === 'universal.presentation.minimalBare');
        expect(roomyCapped?.components?.panel?.sections).toBe('card');
        expect(minimalBare?.components?.panel?.sections).toBe('plain');
        expect(capped?.summary).toMatch(/^Classic with capped cards/);
        expect(Object.keys(CARD_CHOICES).sort()).toEqual(bases.map((base) => base.name.slice('universal.presentation.'.length)).sort());
    });

    it('should refuse a card look that draws the cards as the presentation already does', () => {
        // Arrange
        const base = { name: 'universal.presentation.minimal', kind: 'presentation', summary: 'Minimal: calm', components: { card: { ...CARD_LOOKS.bare.card } } };

        // Act
        const act = () => cardLookPresentations([base]);

        // Assert
        expect(act).toThrow(/bare draws minimal/);
    });
});
