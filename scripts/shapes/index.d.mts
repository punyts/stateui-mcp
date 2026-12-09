/** One shape of the org, as a composed component part */
export interface ShapePart {
    readonly name: string;
    readonly tree: Record<string, unknown>;
    readonly exposes: readonly { readonly path: string; readonly description: string }[];
    readonly summary: string;
    readonly category: string;
    readonly purposes: readonly string[];
    readonly anchors: Readonly<Record<string, readonly [number, number]>>;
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
