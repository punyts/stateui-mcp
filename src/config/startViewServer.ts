import { loadHostScript, loadRuntimeBundle, startHttpServer } from '@punyts/statenet/stateui';
import type { RunningHttpServer, UseCaseReport } from '@punyts/statenet/stateui';
import { TEST_NAME, TEST_PARTY } from './createServices.js';
import type { Services } from './createServices.js';
import { loadCatalogFile } from '../infrastructure/componentLibrary.js';

/**
 * Starts the view pages of a set of services on a free loopback port, as stateui-mcp serves them: the app pages,
 * the runtime bundle with every catalog component, the host script and the media edge. A build script that takes
 * screenshots (`ui_screenshot`) needs them; it passes `origin` to `createServices` as a function that reads the
 * started server's origin, and closes the server when done
 */
export async function startViewServer(services: Services, report: UseCaseReport): Promise<RunningHttpServer> {
    return startHttpServer({
        host: '127.0.0.1',
        port: 0,
        runtimePort: 0,
        tenant: {
            useCases: services.useCases,
            hub: services.hub,
            liveViews: services.liveViews,
            instances: services.instanceViews,
            streams: services.mediaEdge,
            // the one person of a local server, its owner, as the apps read `$.runtime.me`
            me: { owner: services.instanceViews.owner, party: TEST_PARTY, name: TEST_NAME, workspace: services.instanceViews.owner, role: 'owner' }
        },
        runtime: loadRuntimeBundle(undefined, loadCatalogFile().components.map((component) => component.name)),
        hostScript: loadHostScript(),
        report
    });
}
