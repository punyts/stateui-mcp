/** The time every part of the system seed was made: the showcase's */
export declare const BUILT_AT: string;
/** The pages, as the build makes them: each app's name, models, definition, logic and sample data */
export declare function SYSTEM_PAGES(): Array<{ name: string; models: Record<string, unknown[]>; create: Record<string, unknown>; logic: Record<string, unknown>; sample: Record<string, unknown>; languages?: string[] }>;
/** Where the editor's page script writes each field of a node's own state: statenet's `PAGE_OWN` must match it */
export declare const EDITOR_OWN: Readonly<Record<string, readonly string[]>>;
/** The translations of a tree in one language: every content value whose English is one of the texts */
export declare function localeOperations(tree: unknown, language: string, at?: string): Array<{ op: 'set'; path: string; value: string }>;
/** Makes Magnetic's pages with a server's tools; a refused call or an app that is not valid throws */
export declare function buildSystem(tools: ReadonlyArray<{ name: string; run(args: unknown): Promise<{ isError?: boolean; body: unknown }> }>, shots?: string): Promise<void>;
/** Magnetic's pages as seed namespaces, each part with its starter id and `BUILT_AT`; with `shots`, a screenshot of each page there */
export declare function systemSeed(shots?: string): Promise<Array<{ path: string; state: Record<string, unknown> }>>;
