/** The name of the showcase app */
export declare const SHOWCASE_APP: string;
export declare const EXAMPLES_DIR: string;
export declare const FILES_DIR: string;
/** The time every part was made, so a rebuild gives the same seed */
export declare const BUILT_AT: string;
/** Catalog components the showcase leaves out, each with the reason */
export declare const EXCLUDED: Readonly<Record<string, string>>;
/** The categories in the order of the category index */
export declare const CATEGORY_ORDER: readonly string[];
/** The catalog of @punyts/stateui-components */
export declare function loadCatalog(): unknown;
/** The landscape picture of showcase/files/landscape.png, as PNG bytes */
export declare function landscapePng(): Buffer;
/** A stable UUID for a name */
export declare function stableId(name: string): string;
/** Every part of the showcase, by `<kind>/<id>.json`: the part file's JSON text */
export declare function buildShowcase(catalog?: unknown, examplesDir?: string, filesDir?: string): Map<string, string>;
/** The built parts as the inputs that make them, each with its id */
export declare function showcaseInputs(files?: Map<string, string>): Array<{ kind: 'apps' | 'themes' | 'logic' | 'models' | 'data' | 'components' | 'patterns'; name: string; body: never; id: string }>;
/** The media records of the shipped files (`toMediaRecord`), by file name */
export declare function showcaseMedia(filesDir?: string): Map<string, Record<string, unknown>>;
