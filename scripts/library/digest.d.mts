/** The library seed's folder in @punyts/statenet */
export declare const LIBRARY_SEED_DIR: string;
/** The digest file beside the seed */
export declare const LIBRARY_DIGEST_FILE: string;
/** The digest of the sources the seed is built from */
export declare function sourcesDigest(): Promise<string>;
/** The digest of a seed folder's files, byte for byte, by path */
export declare function seedFolderDigest(dir?: string): Promise<string>;
/** The digest of seed files as `writeSeed` writes them, by namespace path */
export declare function seedTextsDigest(texts: Iterable<readonly [string, string]>): string;
/** The digest kept beside the seed, or undefined when there is none */
export declare function recordedDigest(): Promise<{ sources: string; seed: string } | undefined>;
/** The text of the digest file for a sources digest and a seed digest */
export declare function digestFileText(sources: string, seed: string): string;
