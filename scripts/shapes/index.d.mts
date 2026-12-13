/** One shape of the org, as a composed component part */
export interface ShapePart {
    readonly name: string;
    readonly tree: Record<string, unknown>;
    readonly exposes: readonly { readonly path: string; readonly description: string }[];
    /** The shape's title, as words: "Manual input" */
    readonly title: string;
    readonly summary: string;
    readonly category: string;
    readonly purposes: readonly string[];
}

/** A notation and its shapes */
export interface Notation {
    readonly key: string;
    readonly short: string;
    readonly title: string;
    readonly industries: readonly string[];
    readonly workTypes: readonly string[];
    readonly purposes: readonly string[];
    readonly parts: readonly ShapePart[];
}

export const NOTATIONS: readonly Notation[];

export function shapeParts(): ShapePart[];
