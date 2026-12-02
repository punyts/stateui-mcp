import { createRequire } from 'node:module';
import { COMPONENT_FUNCTIONS, CORE_ICON_NAMES, createIconNames } from '@punyts/stateui-components';
import { hasSearchKeys, isCatalogFile, isIconsFile } from '@punyts/statenet/stateui';
import type { CatalogFile, IconsFile, JsonObject, StateUiLibrary } from '@punyts/statenet/stateui';

/**
 * The files are read through `createRequire`, so Node resolves the package exports
 * `@punyts/stateui-components/catalog.json` and `/icons.json` itself, with or without a bundler alias
 */
const requireJson = createRequire(import.meta.url);

let catalogFile: CatalogFile | undefined;
let iconsFile: IconsFile | undefined;
let library: StateUiLibrary | undefined;

/** `catalog.json` of the component library, read once per process */
export function loadCatalogFile(): CatalogFile {
    if (catalogFile === undefined) {
        const parsed: unknown = requireJson('@punyts/stateui-components/catalog.json');
        if (!isCatalogFile(parsed)) throw new Error('@punyts/stateui-components/catalog.json has no components list, patterns list and theme section; rebuild @punyts/stateui-components');
        if (!hasSearchKeys(parsed.components)) {
            throw new Error('@punyts/stateui-components/catalog.json has components without "category" or "purposes"; rebuild @punyts/stateui-components');
        }
        catalogFile = parsed;
    }
    return catalogFile;
}

/**
 * The shipped overlay of one component for one language (`<name>.locale.<code>.json`), or `undefined` when the
 * component has none. Callers pass only names and codes the catalog lists, never document input
 */
export function loadComponentOverlay(name: string, code: string): JsonObject | undefined {
    try {
        const parsed: unknown = requireJson(`@punyts/stateui-components/components/${name}.locale.${code}.json`);
        return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? (parsed as JsonObject) : undefined;
    } catch {
        return undefined;
    }
}

/** `icons.json` of the component library, read once per process */
export function loadIconsFile(): IconsFile {
    if (iconsFile === undefined) {
        const parsed: unknown = requireJson('@punyts/stateui-components/icons.json');
        if (!isIconsFile(parsed)) throw new Error('@punyts/stateui-components/icons.json has no icons list');
        iconsFile = parsed;
    }
    return iconsFile;
}

/** `@punyts/stateui-components` as statenet's StateUI services take it (`createStateUiServices`), read once per process */
export function loadStateUiLibrary(): StateUiLibrary {
    if (library === undefined) {
        const icons = loadIconsFile();
        library = {
            catalog: loadCatalogFile(),
            icons,
            iconNames: createIconNames(icons),
            coreIconNames: CORE_ICON_NAMES,
            functions: COMPONENT_FUNCTIONS,
            overlay: loadComponentOverlay
        };
    }
    return library;
}
