/** The generators' names */
export const GENERATOR_NAMES: readonly string[];
/** The RGBA pixels of a recipe at a size: every pixel opaque */
export function generatePixels(recipe: { readonly generator: string; readonly seed?: number; readonly colors: readonly string[] }, width: number, height: number): Uint8ClampedArray;
/** The most common colours of pixels, up to `count`, as `#rrggbb` */
export function dominantColors(pixels: Uint8ClampedArray, count?: number): string[];
