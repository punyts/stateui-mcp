/** A composed part of the scene org: a figure, a prop or a light rig */
export interface ScenePart {
    readonly name: string;
    readonly tree: Record<string, unknown>;
    readonly exposes: readonly { readonly path: string; readonly description: string }[];
    readonly summary: string;
    readonly category: string;
    readonly purposes: readonly string[];
    readonly rig?: string;
    readonly sockets?: Readonly<Record<string, unknown>>;
}

/** A clip record: a rig family's keys, or a part's rotation or position keys */
export interface Clip {
    readonly rig?: string;
    readonly duration: number;
    readonly loop?: boolean;
    readonly blend?: number;
    readonly keys: readonly Record<string, unknown>[];
}

/** A rig family: its figures, its clips and its controller */
export interface Family {
    readonly family: string;
    readonly title: string;
    readonly module: { readonly figures: readonly ScenePart[]; readonly clips: Readonly<Record<string, Clip>> };
    readonly controller?: string;
}

export const FAMILIES: readonly Family[];

export const KITS: readonly { readonly kit: string; readonly title: string; readonly props: readonly ScenePart[] }[];

export const DATASETS: readonly { readonly dataset: string; readonly model: string; readonly records: Readonly<Record<string, unknown>> }[];

export function components(): ScenePart[];

export function sceneParts(): { readonly kind: string; readonly name: string }[];

export function propAsset(part: ScenePart): Record<string, unknown>;

export function clipAsset(data: { readonly model: string; readonly records: Readonly<Record<string, unknown>> }): Record<string, unknown>;
