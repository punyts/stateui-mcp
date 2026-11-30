/** The time every Tide part was made: the showcase's */
export declare const BUILT_AT: string;
/** Whether a namespace of seed 2 is Tide & Timber's, which the script makes */
export declare function isTide(path: string): boolean;
/** Makes Tide & Timber with a server's tools; a refused call or an app that is not valid throws */
export declare function buildTide(tools: ReadonlyArray<{ name: string; run(args: unknown): Promise<{ isError?: boolean; body: unknown }> }>): Promise<void>;
/** Tide & Timber as seed namespaces, each part with its starter id and `BUILT_AT` */
export declare function tideSeed(): Promise<Array<{ path: string; state: Record<string, unknown> }>>;
