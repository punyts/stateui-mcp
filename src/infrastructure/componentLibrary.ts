import { createRequire } from 'node:module';
import * as components from '@punyts/stateui-components';
import { readStateUiLibrary } from '@punyts/statenet/stateui';
import type { CatalogFile, IconsFile, JsonObject, StateUiLibrary } from '@punyts/statenet/stateui';

/**
 * The files are read through `createRequire`, so Node resolves the package exports
 * `@punyts/stateui-components/catalog.json` itself, with or without a bundler alias
 */
const requireJson = createRequire(import.meta.url);

let library: StateUiLibrary | undefined;

/** `@punyts/stateui-components` as statenet's StateUI services take it (`createStateUiServices`), read once per process */
export function loadStateUiLibrary(): StateUiLibrary {
    library ??= readStateUiLibrary(components, (file) => requireJson(`@punyts/stateui-components/${file}`));
    return library;
}

/** `catalog.json` of the component library, read once per process */
export function loadCatalogFile(): CatalogFile {
    return loadStateUiLibrary().catalog;
}

/** The icons org's icons and packs, read from its seed (`statenet/seed/7`) once per process */
export function loadIconsFile(): IconsFile {
    return loadStateUiLibrary().icons;
}

/**
 * The shipped overlay of one component for one language (`<name>.locale.<code>.json`), or `undefined` when the
 * component has none. Callers pass only names and codes the catalog lists, never document input
 */
export function loadComponentOverlay(name: string, code: string): JsonObject | undefined {
    return loadStateUiLibrary().overlay(name, code);
}
