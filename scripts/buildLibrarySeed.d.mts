/** A part a library build released: its kind, name and new version */
export interface ReleasedPart {
    kind: string;
    name: string;
    version: string;
}
/**
 * The library as seed namespaces, each part with its starter id and the showcase's `BUILT_AT`, released against the
 * committed seed, and the parts it released
 */
export declare function librarySeed(): Promise<{ seed: Array<{ path: string; state: Record<string, unknown> }>; released: ReleasedPart[] }>;
