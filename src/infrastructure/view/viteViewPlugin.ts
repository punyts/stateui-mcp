import { createServer, request as httpRequest } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Plugin, ViteDevServer } from 'vite';
import { COMMON_HEADERS, loadChunk3d, loadRuntimeBundle, PAGE_CSS, requestHostName, RUNTIME_CSS, runtimeCsp, runtimePage } from '@punyts/statenet/stateui';
import type { RuntimeBundle, RuntimeChunk } from '@punyts/statenet/stateui';
import { loadCatalogFile } from '../componentLibrary.js';

/** The runtime frame's page, under the runtime origin and in a build */
export const RUNTIME_PAGE_PATH = '/runtime/runtime.html';
/** Where the dev server forwards stored streams from: `/streams/<app>/<steps>` */
const STREAMS_PATH = '/streams/';

export interface StateUiViewPluginOptions {
    /** The folder of the built runtime bundle; default the one in `@punyts/stateui-app` */
    readonly runtimeDir?: string;
    /** The folder of the built 3D chunk; default the one in `@punyts/stateui-3d` when it is installed */
    readonly chunk3dDir?: string;
    /** The dev server's port for the runtime frame, a second origin; default the page's port plus one */
    readonly runtimePort?: number;
    /**
     * Where the pages load the runtime frame from instead of the dev server's runtime port, such as a CDN origin
     * (`https://runtime.example.com/runtime/runtime.html`); `{host}` stands for the page's host name. A build without
     * it loads `./runtime/runtime.html` beside the page, which shares the page's origin
     */
    readonly runtimeUrl?: string;
    /**
     * The origin of stateui-mcp's shared server (`http://127.0.0.1:4205`), whose `/streams/<app>/<steps>` the dev server
     * forwards from its own `/streams/`, so the view's audio and video players load stored streams from the page's origin;
     * absent: the pages name no streams URL, and only pictures and uploads (over the relay) reach stored streams
     */
    readonly streamsServer?: string;
}

/**
 * The Vite plugin of the statenet view page (`view/`): it serves what the page needs beside its own module, and puts it
 * into a build.
 *
 * - In the dev server, the runtime frame (the page of `@punyts/stateui-app`'s runtime bundle, the bundle and the 3D
 *   chunk) on a second port, so the sandboxed frame keeps an origin of its own and cannot reach the page, under the
 *   runtime policy (no network, framed by the page's origin only); and `/page.css`.
 * - In a build, `runtime/` and `page.css` beside the pages, for a CDN.
 * - In the dev server with `streamsServer`, `/streams/` forwarded to the shared server's stream route (`GET` and `HEAD`,
 *   with the range and `If-None-Match` headers and nothing else of the request).
 * - The page's body gets `data-runtime-url`, `data-chunk-3d` and, in the dev server with `streamsServer`, `data-streams`
 *   (`/streams/{app}`), which statenet's view page (`@punyts/statenet/stateui/view`) reads.
 */
export function stateuiView(options: StateUiViewPluginOptions = {}): Plugin {
    let runtime: RuntimeBundle | undefined;
    let chunk3d: RuntimeChunk | undefined;
    let runtimeServer: Server | undefined;
    let runtimePort = 0;
    let pagePort = 0;
    let building = false;
    const load = (): void => {
        if (runtime !== undefined) return;
        runtime = loadRuntimeBundle(options.runtimeDir, loadCatalogFile().components.map((component) => component.name));
        chunk3d = loadChunk3d(options.chunk3dDir);
    };
    const runtimeUrl = (): string => {
        if (options.runtimeUrl !== undefined) return options.runtimeUrl;
        if (building) return `.${RUNTIME_PAGE_PATH}`;
        return `http://{host}:${runtimePort}${RUNTIME_PAGE_PATH}`;
    };
    const send = (response: ServerResponse, status: number, type: string, body: string | Buffer, headers: Record<string, string> = {}): void => {
        response.writeHead(status, { 'Content-Type': type, ...COMMON_HEADERS, ...headers });
        response.end(body);
    };
    /** The runtime origin: the frame's page, its stylesheet, the runtime packages and the 3D chunk, and nothing else */
    const serveRuntime = (request: IncomingMessage, response: ServerResponse): void => {
        const path = new URL(request.url ?? '/', 'http://localhost').pathname;
        const bundle = runtime as RuntimeBundle;
        const host = requestHostName(request.headers.host);
        if (request.method !== 'GET' || host === undefined) return send(response, 404, 'text/plain', 'Not found');
        if (path === RUNTIME_PAGE_PATH) {
            return send(response, 200, 'text/html; charset=utf-8', runtimePage(bundle.hash), {
                'Content-Security-Policy': runtimeCsp(`http://${host}:${pagePort}`),
                'Cache-Control': 'no-cache'
            });
        }
        if (path === '/runtime/runtime.css') return send(response, 200, 'text/css; charset=utf-8', RUNTIME_CSS, { 'Cache-Control': 'no-cache' });
        for (const script of [bundle, ...bundle.packages, chunk3d]) {
            if (script !== undefined && path === `/runtime/${script.hash}.js`) {
                return send(response, 200, 'text/javascript; charset=utf-8', script.script, { 'Cache-Control': 'public, max-age=31536000, immutable' });
            }
        }
        send(response, 404, 'text/plain', 'Not found');
    };
    /** `/streams/` of the page's origin, forwarded to the shared server's stream route */
    const forwardStream = (request: IncomingMessage, response: ServerResponse, server: string): void => {
        if (request.method !== 'GET' && request.method !== 'HEAD') return send(response, 405, 'text/plain', 'Method not allowed');
        const target = new URL(new URL(request.url ?? '/', 'http://localhost').pathname, server);
        const headers: Record<string, string> = { host: target.host };
        for (const name of ['range', 'if-none-match'] as const) {
            const value = request.headers[name];
            if (typeof value === 'string') headers[name] = value;
        }
        const forwarded = httpRequest(target, { method: request.method, headers }, (answer) => {
            response.writeHead(answer.statusCode ?? 502, answer.headers);
            answer.pipe(response);
        });
        forwarded.on('error', () => {
            if (!response.headersSent) send(response, 502, 'text/plain', 'The stateui-mcp shared server could not be reached');
            else response.end();
        });
        forwarded.end();
    };
    const startRuntime = async (server: ViteDevServer): Promise<void> => {
        const address = server.httpServer?.address();
        if (address === null || address === undefined || typeof address === 'string') return;
        pagePort = address.port;
        const host = server.config.server.host;
        runtimeServer = createServer(serveRuntime);
        const listening = runtimeServer;
        await new Promise<void>((resolve, reject) => {
            listening.once('error', reject);
            listening.listen(options.runtimePort ?? pagePort + 1, typeof host === 'string' ? host : '127.0.0.1', () => resolve());
        });
        runtimePort = (listening.address() as AddressInfo).port;
        server.config.logger.info(`  stateui runtime frame: http://${typeof host === 'string' ? host : '127.0.0.1'}:${runtimePort}${RUNTIME_PAGE_PATH}`);
    };
    return {
        name: 'stateui-view',
        configResolved(config) {
            building = config.command === 'build';
        },
        configureServer(server) {
            load();
            server.middlewares.use((request, response, next) => {
                if (request.url?.split('?')[0] === '/page.css') return send(response, 200, 'text/css; charset=utf-8', PAGE_CSS, { 'Cache-Control': 'no-cache' });
                if (options.streamsServer !== undefined && request.url?.startsWith(STREAMS_PATH)) return forwardStream(request, response, options.streamsServer);
                next();
            });
            server.httpServer?.once('listening', () => {
                startRuntime(server).catch((error: unknown) => server.config.logger.error(`stateui runtime frame: ${error instanceof Error ? error.message : String(error)}`));
            });
            server.httpServer?.once('close', () => runtimeServer?.close());
        },
        buildStart() {
            if (building) load();
        },
        transformIndexHtml(html) {
            load();
            const attributes = [
                `data-runtime-url="${runtimeUrl()}"`,
                ...(chunk3d === undefined ? [] : [`data-chunk-3d="${chunk3d.hash}"`]),
                ...(building || options.streamsServer === undefined ? [] : [`data-streams="${STREAMS_PATH}{app}"`])
            ].join(' ');
            return html.replace(/<body([^>]*)>/, `<body$1 ${attributes}>`);
        },
        generateBundle() {
            const bundle = runtime as RuntimeBundle;
            this.emitFile({ type: 'asset', fileName: 'page.css', source: PAGE_CSS });
            this.emitFile({ type: 'asset', fileName: 'runtime/runtime.html', source: runtimePage(bundle.hash) });
            this.emitFile({ type: 'asset', fileName: 'runtime/runtime.css', source: RUNTIME_CSS });
            this.emitFile({ type: 'asset', fileName: `runtime/${bundle.hash}.js`, source: bundle.script });
            for (const script of bundle.packages) this.emitFile({ type: 'asset', fileName: `runtime/${script.hash}.js`, source: script.script });
            if (chunk3d !== undefined) this.emitFile({ type: 'asset', fileName: `runtime/${chunk3d.hash}.js`, source: chunk3d.script });
        }
    };
}
