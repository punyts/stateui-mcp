import type { UseCaseReport } from '../application/ports/UseCaseReport.js';
import { startHttpServer } from '../infrastructure/http/HttpServer.js';
import type { RunningHttpServer } from '../infrastructure/http/HttpServer.js';
import { loadRuntimeBundle } from '../infrastructure/http/runtimeBundle.js';
import { loadCatalogFile } from '../infrastructure/stateUiLibrary.js';
import type { Services } from './createServices.js';
import { loadHostScript } from './startServer.js';

/**
 * Starts the view pages of a set of services on a free loopback port, as stateui-mcp serves them: the app pages,
 * the runtime bundle with every catalog component, the host script and the stream edge. A build script that takes
 * screenshots (`ui_screenshot`) needs them; it passes `origin` to `createServices` as a function that reads the
 * started server's origin, and closes the server when done
 */
export async function startViewServer(services: Services, report: UseCaseReport): Promise<RunningHttpServer> {
    return startHttpServer({
        host: '127.0.0.1',
        port: 0,
        runtimePort: 0,
        tenant: { useCases: services.useCases, hub: services.hub, liveViews: services.liveViews, instances: services.instanceViews, streams: services.streamEdge },
        runtime: loadRuntimeBundle(undefined, loadCatalogFile().components.map((component) => component.name)),
        hostScript: loadHostScript(),
        report
    });
}
