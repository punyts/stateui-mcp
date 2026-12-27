/** A presentation facet as `presentations.mjs` writes it */
export interface Presentation {
    name: string;
    kind: string;
    summary: string;
    shared?: Record<string, unknown>;
    components?: Record<string, Record<string, unknown>>;
    narrow?: { components?: Record<string, Record<string, unknown>> };
}

export const PLATFORM_PRESENTATIONS: Record<string, Omit<Presentation, 'name'>>;
export const HANDMADE_PRESENTATIONS: Presentation[];
export const CARD_LOOKS: Record<'outlined' | 'raised' | 'soft' | 'ruled' | 'capped' | 'sectioned' | 'bare', { words: string; card: { variant: string; elevation: string; accent: string; dividers: boolean } }>;
export const CARD_CHOICES: Record<string, string[]>;
export function cardLookPresentations(bases: Presentation[]): Presentation[];
export function checkLooksDiffer(): void;
