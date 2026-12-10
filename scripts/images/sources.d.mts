import type { ManifestImage, ManifestSource } from '../buildImageSeed.mjs';

/** A collection's answer about an object, after its licence is checked */
export interface FoundSource {
    /** The URL of its picture */
    readonly image: string;
    /** The object's page */
    readonly source: string;
    readonly licence: string;
    readonly credit: string;
    readonly title: string;
}

/** A fetch: the global one, or a stand-in in tests */
export type Fetcher = (url: string, init?: { headers?: Record<string, string> }) => Promise<Response>;

export const CACHE_DIR: string;
export const COLLECTIONS: readonly string[];
export class SourceRefused extends Error {}
export function lookUpSource(source: ManifestSource, options?: { fetcher?: Fetcher }): Promise<FoundSource>;
export function checkAgreement(name: string, image: Pick<ManifestImage, 'licence' | 'credit'>, found: FoundSource): void;
export function fetchSource(image: ManifestImage, options?: { fetcher?: Fetcher; cacheDir?: string }): Promise<{ found: FoundSource; bytes: Uint8Array }>;
