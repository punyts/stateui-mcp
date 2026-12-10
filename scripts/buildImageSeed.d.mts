import type { Seed } from '@punyts/statenet';
import type { BlockCompressor, LossyBlockCodec } from '@punyts/stateui-app/core';

/** A collection's object, which the build checks is public domain or CC0 before it downloads it */
export interface ManifestSource {
    readonly collection: 'met' | 'artic' | 'nasa';
    readonly id: string;
}

/** One image of the manifest: what it is about, where it is from, and the recipe that makes it or the source it is taken from */
export interface ManifestImage {
    readonly name: string;
    readonly pack: string;
    readonly title: string;
    readonly alt: string;
    readonly tags: readonly string[];
    readonly purposes: readonly string[];
    readonly focal?: { readonly x: number; readonly y: number };
    /** A generated image's size */
    readonly width?: number;
    readonly height?: number;
    /** A photo's longest side in pixels: the download is scaled down to it, never up */
    readonly size?: number;
    readonly lossy: boolean;
    readonly make?: { readonly generator: string; readonly seed?: number; readonly colors: readonly string[]; readonly [setting: string]: unknown };
    /** A generated image's source text, or a photo's collection and object */
    readonly source: string | ManifestSource;
    readonly licence: string;
    readonly credit: string;
    readonly sample?: boolean;
}

/** The manifest: the packs by name, and the images */
export interface ImageManifest {
    readonly packs: Readonly<Record<string, { readonly subject: string; readonly title: string; readonly summary: string }>>;
    readonly images: readonly ManifestImage[];
}

export const MANIFEST_FILE: string;
export const IMAGE_MODEL_NAME: string;
export const IMAGE_RECORD: string;
export const IMAGE_MODEL: Record<string, unknown>;
export function readManifest(file?: string): Promise<ImageManifest>;
export function isSourced(image: ManifestImage): boolean;
export function imagePartName(image: ManifestImage, manifest: ImageManifest): string;
export function packPartName(pack: string): string;
export function nodeCompressor(lossy?: LossyBlockCodec): BlockCompressor;
export function imageSeed(options?: { sample?: boolean; manifest?: ImageManifest }): Promise<Seed>;
