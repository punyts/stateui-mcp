import { randomUUID } from 'node:crypto';
import { COMPONENT_FUNCTIONS, CORE_ICON_NAMES } from '@punyts/stateui-components';
import type { FunctionEntry } from '@punyts/stateui-app/core';
import { OWNER_IDS, createWorkspaceServices, libraryAddressOwners, testPersonOf } from '@punyts/statenet/stateui';
import type { CatalogMeanings, CategoryIndexEntry, InstanceCatalog, WorkspaceServices, WorkspaceServicesOptions } from '@punyts/statenet/stateui';
import type { ThemePresetSummary } from '../application/ports/PatternCatalog.js';
import type { ToolCallLog } from '../application/ports/ToolCallLog.js';
import { createStateUiAdapters } from './createStateUiAdapters.js';
import { createUiBuilderUseCases } from './createUiBuilder.js';
import type { UiBuilderUseCases } from './createUiBuilder.js';
import { BrowserPreview } from '../infrastructure/preview/BrowserPreview.js';
import type { PreviewBrowser } from '../infrastructure/preview/BrowserPreview.js';
import type { PageSource } from '../infrastructure/preview/SharedChromium.js';
import { LivePreviewLog } from '../infrastructure/preview/LivePreviewLog.js';
import { LiveViews } from '../infrastructure/preview/LiveViews.js';

export interface ServicesOptions extends Omit<WorkspaceServicesOptions, 'library' | 'icons' | 'coreIconNames' | 'functions'> {
    /**
     * The origin of the server that serves the view pages at `/apps/<id>` (`startHttpServer`). A function, because
     * the port may be chosen when the server starts. Unused with `viewPage`
     */
    readonly origin: () => string;
    /** The page of an app's live view, when it is not `<origin>/apps/<id>`: the statenet view page that Vite or a CDN serves */
    readonly viewPage?: (appId: string) => string;
    /** Replaces the Playwright browser, for tests */
    readonly browser?: PreviewBrowser;
    /** Extra arguments for the headless Chromium, for tests (none by default; ignored with `browser` and `pages`) */
    readonly browserArgs?: readonly string[];
    /** Where the headless pages come from, such as a context of a `SharedChromium`; default a Chromium of the workspace's own */
    readonly pages?: PageSource;
    /**
     * The catalogs of the functions logic and expressions run by path. The operator chooses them: the host's own under
     * `$.functions.host`. The components' own catalog (`COMPONENT_FUNCTIONS`) is always installed before them. The
     * validator checks apps against their entries and the guide lists them
     */
    readonly functions?: readonly InstanceCatalog[];
    /** A file that gets one JSON line per tool call; absent: no log */
    readonly toolLog?: string;
    /** Ranks the library by meaning for the catalog searches the keyword index marks weak; none: keywords only */
    readonly catalogMeanings?: CatalogMeanings;
}

/**
 * Everything the agent edge's transports need: an owner's StateUI services on the statenet (`createWorkspaceServices`
 * of `@punyts/statenet/stateui`), and over them the use cases of the tools, the live views and the browser
 */
export interface Services extends WorkspaceServices {
    readonly useCases: UiBuilderUseCases;
    readonly liveViews: LiveViews;
    /** The catalog's category index, for the server instructions */
    readonly categoryIndex: readonly CategoryIndexEntry[];
    /** The library's theme preset names, for the server instructions */
    readonly presets: readonly ThemePresetSummary[];
    /** The operator's functions, which the guide lists */
    readonly functions: readonly FunctionEntry[];
    readonly browser: PreviewBrowser;
    readonly report: ServicesOptions['report'];
    readonly viewUrl: (appId: string) => string;
    /** Records every tool call, when `toolLog` is set */
    readonly toolCallLog?: ToolCallLog;
}

/** The composition root of the agent edge's server: plain factories, no container */
export function createServices(options: ServicesOptions): Services {
    const now = (): Date => new Date();
    // A component's functions go with the component: they are installed whenever the components are
    const catalogs: readonly InstanceCatalog[] = [COMPONENT_FUNCTIONS, ...(options.functions ?? [])];
    const { validator, catalog, patterns, library, functions, toolCallLog } = createStateUiAdapters({
        report: options.report,
        ...(options.toolLog !== undefined && { toolLog: options.toolLog }),
        functions: catalogs
    });
    const workspace = createWorkspaceServices({ ...options, library, icons: catalog, coreIconNames: CORE_ICON_NAMES, functions: catalogs });
    const { parts, hub, instanceStates, instanceViews, storage, ownerId, libraryReleases } = workspace;
    const owners = options.owners ?? OWNER_IDS;
    const previewLog = new LivePreviewLog(hub, storage.errorLog, async (appId) => (await parts.findById('apps', appId)) !== undefined);
    const useCases = createUiBuilderUseCases(
        {
            parts,
            instances: workspace.instancesOf(testPersonOf(ownerId)),
            ownInstances: workspace.ownInstances,
            instanceStates,
            validator,
            previewLog,
            catalog,
            patterns,
            appFolders: storage.appFolders,
            ...(storage.removeApp !== undefined && { removeApp: (appId: string) => (storage.removeApp as (id: string) => Promise<void>).call(storage, appId) }),
            ...(options.catalogMeanings !== undefined && { meanings: options.catalogMeanings }),
            ...(libraryReleases !== undefined && { library: { releases: libraryReleases, addressOwners: libraryAddressOwners(owners), ownerName: owners.of(ownerId) } })
        },
        { now, newId: randomUUID, report: options.report }
    );
    const viewPage = options.viewPage ?? ((appId: string) => `${options.origin()}/apps/${appId}`);
    const browser = options.browser ?? new BrowserPreview(hub, viewPage, { ...(options.browserArgs !== undefined && { launchArgs: options.browserArgs }), ...(options.pages !== undefined && { pages: options.pages }) });
    const liveViews = new LiveViews(hub, browser, instanceViews);
    // Every part change reaches the open views of the apps that show it
    parts.onChange((kind, name) => {
        liveViews.partChanged(kind, name).catch((error: unknown) => {
            options.report.info('Views not refreshed after a part change', { kind, name, reason: error instanceof Error ? error.message : String(error) });
        });
    });
    return {
        ...workspace,
        useCases,
        liveViews,
        categoryIndex: catalog.categoryIndex(),
        presets: patterns.presets().map((name) => ({ name, summary: patterns.preset(name)?.summary ?? '' })),
        functions: functions.entries(),
        browser,
        report: options.report,
        viewUrl: viewPage,
        ...(toolCallLog !== undefined && { toolCallLog })
    };
}
