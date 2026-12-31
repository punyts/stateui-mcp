import { createStateUiServices, LOCAL_OWNER_ID } from '@punyts/statenet/stateui';
import type { PreviewBrowser, StateUiServices, StateUiServicesOptions } from '@punyts/statenet/stateui';
import { loadStateUiLibrary } from '../infrastructure/componentLibrary.js';
import { BrowserPreview } from '../infrastructure/preview/BrowserPreview.js';
import type { PageSource } from '../infrastructure/preview/SharedChromium.js';

/** The test person's party: a local server has one person, its owner, who uses every app (`$.runtime.me`) */
export const TEST_PARTY = '00000000-0000-4000-8000-0000000000aa';
/** The test person's name, as `$.runtime.me.name` shows it */
export const TEST_NAME = 'Test person';

export interface ServicesOptions extends Omit<StateUiServicesOptions, 'components' | 'browser'> {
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
}

/** statenet's StateUI services (`createStateUiServices`) with the headless browser and the address of a view */
export interface Services extends StateUiServices {
    readonly browser: PreviewBrowser;
    readonly viewUrl: (appId: string) => string;
}

/**
 * The composition root of the agent edge's server: statenet's StateUI services over `@punyts/stateui-components`, with
 * the Playwright browser of the previews
 */
export function createServices(options: ServicesOptions): Services {
    const { origin, viewPage: page, browser, browserArgs, pages, ...rest } = options;
    const viewPage = page ?? ((appId: string) => `${origin()}/apps/${appId}`);
    const owner = rest.ownerId ?? LOCAL_OWNER_ID;
    const services = createStateUiServices({
        // the one person of a local server, its owner, as server-lane logic reads `$.runtime.me`
        me: async () => ({ owner, party: TEST_PARTY, name: TEST_NAME, workspace: owner, role: 'owner' }),
        ...rest,
        components: loadStateUiLibrary(),
        browser: (hub) => browser ?? new BrowserPreview(hub, viewPage, { ...(browserArgs !== undefined && { launchArgs: browserArgs }), ...(pages !== undefined && { pages }) })
    });
    return { ...services, browser: services.browser as PreviewBrowser, viewUrl: viewPage };
}
