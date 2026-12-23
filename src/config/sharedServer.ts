import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { IncomingMessage, Server as HttpServer, ServerResponse } from 'node:http';
import { join, resolve } from 'node:path';
import { StreamableHTTPClientTransport, StreamableHTTPError } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';
import type { JSONRPCMessage, JSONRPCRequest } from '@modelcontextprotocol/sdk/types.js';
import type { KitMode, UseCaseReport } from '@punyts/statenet/stateui';
import { createStateUiMcpServer } from '../infrastructure/mcp/StateUiMcpServer.js';
import { startServer } from './startServer.js';
import { MEDIA_ROUTE, mediaRoute } from './mediaRoute.js';
import type { RunningServer, ServerOptions } from './startServer.js';

/** The loopback port the shared server listens on unless told otherwise */
export const DEFAULT_MCP_PORT = 4205;

/** The largest request body the shared server reads: a bundle write can be large */
const MAX_BODY_BYTES = 32 * 1024 * 1024;

/** How long a bridge waits for a shared server it started to answer */
const START_TIMEOUT_MS = 120_000;

/** The addresses the shared server may listen on: loopback, or every address of this computer */
export const MCP_HOSTS: readonly string[] = Object.freeze(['127.0.0.1', '0.0.0.0', '::']);

/** The file in the data folder that holds the token network clients send */
export const TOKEN_FILE = 'shared-token';

export interface SharedServerOptions extends Omit<ServerOptions, 'transport'> {
    /** The port to listen on */
    readonly port: number;
    /** The address to listen on, one of `MCP_HOSTS`; default 127.0.0.1 */
    readonly host?: string;
    /** The token a request from another computer must send as `Authorization: Bearer <token>`; required off loopback */
    readonly token?: string;
}

export interface RunningSharedServer {
    /** The MCP endpoint, `http://127.0.0.1:<port>/mcp` */
    readonly url: string;
    readonly server: RunningServer;
    /** The number of MCP sessions open now */
    sessionCount(): number;
    /** Closes every session, the port and the server. Safe to call twice */
    stop(): Promise<void>;
}

/** What `/health` answers: the data folder the shared server holds and its process */
export interface SharedServerHealth {
    readonly dataDir: string;
    readonly pid: number;
}

function reply(response: ServerResponse, status: number, body: unknown): void {
    response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
}

function rpcError(response: ServerResponse, status: number, message: string): void {
    reply(response, status, { jsonrpc: '2.0', error: { code: -32000, message }, id: null });
}

/** Whether the request came from this computer, addressed to a loopback name */
function fromThisComputer(request: IncomingMessage, hosts: readonly string[]): boolean {
    const address = request.socket.remoteAddress ?? '';
    const loopback = address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';
    return loopback && hosts.includes(request.headers.host ?? '');
}

/** Whether the request carries the token as a bearer credential, compared in constant time */
function carriesToken(request: IncomingMessage, token: string): boolean {
    const header = request.headers.authorization ?? '';
    if (!header.startsWith('Bearer ')) return false;
    const [given, expected] = [Buffer.from(header.slice('Bearer '.length).trim()), Buffer.from(token)];
    return given.length === expected.length && timingSafeEqual(given, expected);
}

/** The data folder's network token, made (32 random bytes, hex) when the folder has none */
export async function loadToken(dataDir: string): Promise<string> {
    const file = join(dataDir, TOKEN_FILE);
    try {
        const token = (await readFile(file, 'utf8')).trim();
        if (token.length >= 32) return token;
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    const token = randomBytes(32).toString('hex');
    await mkdir(dataDir, { recursive: true });
    await writeFile(file, `${token}\n`, { mode: 0o600 });
    return token;
}

async function readJson(request: IncomingMessage): Promise<unknown> {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of request) {
        size += (chunk as Buffer).length;
        if (size > MAX_BODY_BYTES) throw new RangeError('The request body is too large');
        chunks.push(chunk as Buffer);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
}

/**
 * Starts the shared server: one process that holds the data folder and serves MCP over Streamable HTTP on a port, a
 * session per client. Every MCP client on this computer reaches it through `runBridge`, so Copilot and any number of
 * Claude sessions use the same parts and apps. It answers requests from this computer addressed to its loopback names;
 * listening on every address (`host` 0.0.0.0 or ::), it also answers other computers' requests that carry the token as
 * a bearer credential. It answers none that carry an Origin, so no web page can call it. Beside `/mcp` it answers `/health` and the media reads of `/paths/`
 * (`mediaRoute`), which the view page's Vite server forwards
 */
export async function startSharedServer(options: SharedServerOptions): Promise<RunningSharedServer> {
    const host = options.host ?? '127.0.0.1';
    if (!MCP_HOSTS.includes(host)) throw new Error(`The shared server listens on ${MCP_HOSTS.join(', ')}, not ${host}`);
    const token = options.token;
    if (host !== '127.0.0.1' && (token === undefined || token.length < 32)) throw new Error('A shared server on the network needs a token of at least 32 characters');
    const server = await startServer({ ...options, transport: 'none' });
    const sessions = new Map<string, StreamableHTTPServerTransport>();
    const hosts = [`127.0.0.1:${options.port}`, `localhost:${options.port}`];

    async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
        if (request.headers.origin !== undefined) return reply(response, 403, { error: 'forbidden' });
        if (!fromThisComputer(request, hosts)) {
            if (host === '127.0.0.1') return reply(response, 403, { error: 'forbidden' });
            if (token === undefined || !carriesToken(request, token)) return reply(response, 401, { error: 'unauthorized' });
        }
        const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
        if (path === '/health' && request.method === 'GET') return reply(response, 200, { dataDir: options.dataDir, pid: process.pid } satisfies SharedServerHealth);
        if (path.startsWith(MEDIA_ROUTE) && (request.method === 'GET' || request.method === 'HEAD')) {
            return mediaRoute(server.services.mediaEdge, request, response, path, (name) => options.report.info('A media read failed', { error: name }));
        }
        if (path !== '/mcp') return reply(response, 404, { error: 'not-found' });
        let body: unknown;
        if (request.method === 'POST') {
            try {
                body = await readJson(request);
            } catch (error) {
                return rpcError(response, 400, error instanceof RangeError ? error.message : 'The request body is not JSON');
            }
        }
        const sessionId = request.headers['mcp-session-id'];
        if (typeof sessionId === 'string') {
            const session = sessions.get(sessionId);
            if (session === undefined) return rpcError(response, 404, 'Unknown session');
            return session.handleRequest(request, response, body);
        }
        if (request.method !== 'POST' || !isInitializeRequest(body)) return rpcError(response, 400, 'A request without a session must initialize one');
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: (id) => {
                sessions.set(id, transport);
            }
        });
        transport.onclose = () => {
            if (transport.sessionId !== undefined) sessions.delete(transport.sessionId);
        };
        // Each session lists the kits as its client asked: /mcp?kits=all for one that does not list the tools again
        const kits: KitMode = new URL(request.url ?? '/', 'http://127.0.0.1').searchParams.get('kits') === 'all' ? 'all' : 'one';
        await createStateUiMcpServer({ ...server.services, useCases: server.services.useCases }, kits).connect(transport);
        await transport.handleRequest(request, response, body);
    }

    const http: HttpServer = createServer((request, response) => {
        handle(request, response).catch((error: unknown) => {
            options.report.info('Shared request failed', { error: error instanceof Error ? error.message : String(error) });
            if (!response.headersSent) rpcError(response, 500, 'Internal error');
            else response.end();
        });
    });
    try {
        await new Promise<void>((done, fail) => {
            http.once('error', fail);
            http.listen(options.port, host, () => {
                http.off('error', fail);
                done();
            });
        });
    } catch (error) {
        await server.stop();
        throw error;
    }
    const port = (http.address() as { port: number }).port;
    options.report.info('Shared server listening', { port, host });

    let stopped = false;
    return {
        url: `http://127.0.0.1:${port}/mcp`,
        server,
        sessionCount: () => sessions.size,
        stop: async () => {
            if (stopped) return;
            stopped = true;
            await Promise.all([...sessions.values()].map((session) => session.close().catch(() => undefined)));
            http.closeAllConnections();
            await new Promise<void>((done) => http.close(() => done()));
            await server.stop();
        }
    };
}

/** The shared server's answer on the port, or undefined when nothing answers there */
export async function readHealth(port: number): Promise<SharedServerHealth | undefined> {
    try {
        const response = await fetch(`http://127.0.0.1:${port}/health`, { signal: AbortSignal.timeout(1000) });
        if (!response.ok) return undefined;
        const body = (await response.json()) as Partial<SharedServerHealth>;
        return typeof body.dataDir === 'string' && typeof body.pid === 'number' ? { dataDir: body.dataDir, pid: body.pid } : undefined;
    } catch {
        return undefined;
    }
}

/** Whether two paths name the same folder: Windows compares them without case */
function sameFolder(a: string, b: string): boolean {
    const [left, right] = [resolve(a), resolve(b)];
    return process.platform === 'win32' ? left.toLowerCase() === right.toLowerCase() : left === right;
}

export interface BridgeOptions {
    readonly port: number;
    /** The data folder the client asked for; the shared server on the port must hold it */
    readonly dataDir: string;
    /** Starts the shared server in its own process when none answers on the port */
    readonly startServer: () => void;
    readonly report: UseCaseReport;
    /** The client's side: stdio by default */
    readonly client?: Transport;
    /** How long to wait for a started server to answer; default two minutes */
    readonly startTimeoutMs?: number;
    /** How the session lists the archetype kits; default one at a time */
    readonly kits?: KitMode;
}

export interface RunningBridge {
    /** Whether this bridge started the shared server */
    readonly started: boolean;
    /** Ends the session at the shared server and closes both sides. Safe to call twice */
    stop(): Promise<void>;
    /** Resolves when either side has closed */
    readonly closed: Promise<void>;
}

/** How long a bridge waits for the shared server to answer the initialize it replays when it opens a new session */
const REOPEN_TIMEOUT_MS = 30_000;

/** Whether a send failed because the session or the server is gone: the session is unknown (404) or nothing answers */
function sessionLost(error: unknown): boolean {
    return (error instanceof StreamableHTTPError && error.code === 404) || (error instanceof TypeError && error.message === 'fetch failed');
}

/**
 * Connects an MCP client to the shared server: starts the server when none answers on the port, refuses one that holds
 * another data folder, then passes every message between the client (stdio) and the server's session unchanged. When
 * the session is gone (the shared server restarted or stopped), it starts the server if none answers, opens a new
 * session with the client's own initialize and sends the request again, so the client never sees the restart. A
 * request the server still cannot take is answered with an error, so the client is never left waiting
 */
export async function runBridge(options: BridgeOptions): Promise<RunningBridge> {
    /** Waits for the shared server on the port, starting it when none answers; returns whether this call started it */
    const reachServer = async (): Promise<boolean> => {
        let health = await readHealth(options.port);
        const starting = health === undefined;
        if (starting) {
            options.startServer();
            const deadline = Date.now() + (options.startTimeoutMs ?? START_TIMEOUT_MS);
            while (health === undefined) {
                if (Date.now() > deadline) throw new Error(`The shared server did not answer on port ${options.port}`);
                await new Promise((done) => setTimeout(done, 250));
                health = await readHealth(options.port);
            }
        }
        if (health === undefined) throw new Error(`The shared server did not answer on port ${options.port}`);
        if (!sameFolder(health.dataDir, options.dataDir)) {
            throw new Error(`The shared server on port ${options.port} holds ${health.dataDir}, not ${options.dataDir}: give this data folder another --mcp-port`);
        }
        return starting;
    };
    const started = await reachServer();

    const client = options.client ?? new StdioServerTransport();
    const url = new URL(`http://127.0.0.1:${options.port}/mcp${options.kits === 'all' ? '?kits=all' : ''}`);
    let stopped = false;
    let markClosed: () => void = () => undefined;
    const closed = new Promise<void>((done) => {
        markClosed = done;
    });
    /** The client's initialize and initialized, replayed to open a new session */
    let initialize: JSONRPCRequest | undefined;
    let initialized: JSONRPCMessage | undefined;
    /** Answers to the bridge's own requests (a replayed initialize), by id: never passed to the client */
    const own = new Map<string, (message: JSONRPCMessage) => void>();
    let reopened = 0;

    const open = (): StreamableHTTPClientTransport => {
        const transport = new StreamableHTTPClientTransport(url);
        transport.onmessage = (message: JSONRPCMessage) => {
            const id = 'id' in message && !('method' in message) ? message.id : undefined;
            const answer = typeof id === 'string' ? own.get(id) : undefined;
            if (answer !== undefined) return answer(message);
            const result = 'result' in message ? (message.result as { protocolVersion?: unknown }) : undefined;
            if (typeof result?.protocolVersion === 'string') transport.setProtocolVersion(result.protocolVersion);
            void client.send(message);
        };
        transport.onerror = (error) => options.report.info('Shared server connection error', { error: error.message });
        return transport;
    };
    let remote = open();
    let reopening: Promise<void> | undefined;

    /** Opens a new session in place of `lost`, once however many requests found it gone */
    const reopen = (lost: StreamableHTTPClientTransport): Promise<void> => {
        if (remote !== lost) return reopening ?? Promise.resolve();
        reopening ??= (async () => {
            await lost.close().catch(() => undefined);
            await reachServer();
            const next = open();
            await next.start();
            if (initialize !== undefined) {
                const id = `bridge-reopen-${++reopened}`;
                const answer = new Promise<JSONRPCMessage>((done, fail) => {
                    const timer = setTimeout(() => fail(new Error('The shared server did not answer a new session')), REOPEN_TIMEOUT_MS);
                    own.set(id, (message) => {
                        clearTimeout(timer);
                        done(message);
                    });
                });
                try {
                    await next.send({ ...initialize, id });
                    const reply = await answer;
                    if ('error' in reply) throw new Error(reply.error.message);
                    const version = 'result' in reply ? (reply.result as { protocolVersion?: unknown }).protocolVersion : undefined;
                    if (typeof version === 'string') next.setProtocolVersion(version);
                } finally {
                    own.delete(id);
                }
                if (initialized !== undefined) await next.send(initialized);
            }
            remote = next;
            options.report.info('Shared session reopened', { reopened });
        })().finally(() => {
            reopening = undefined;
        });
        return reopening;
    };

    const forward = async (message: JSONRPCMessage): Promise<void> => {
        if (reopening !== undefined) await reopening;
        const first = isInitializeRequest(message);
        if (first) initialize = message as JSONRPCRequest;
        else if ('method' in message && message.method === 'notifications/initialized') initialized = message;
        const via = remote;
        try {
            await via.send(message);
        } catch (error) {
            if (first || initialize === undefined || stopped || !sessionLost(error)) throw error;
            await reopen(via);
            await remote.send(message);
        }
    };

    const failRequest = (message: JSONRPCMessage, error: unknown): void => {
        if (!('method' in message) || !('id' in message)) return;
        const reason = error instanceof Error ? error.message : String(error);
        void client.send({ jsonrpc: '2.0', id: message.id, error: { code: -32603, message: `The shared stateui server did not take the request: ${reason}` } });
    };
    client.onmessage = (message: JSONRPCMessage) => {
        forward(message).catch((error: unknown) => failRequest(message, error));
    };

    const stop = async (): Promise<void> => {
        if (stopped) return;
        stopped = true;
        await remote.terminateSession().catch(() => undefined);
        await remote.close().catch(() => undefined);
        await client.close().catch(() => undefined);
        markClosed();
    };
    client.onclose = () => void stop();

    await remote.start();
    await client.start();
    return { started, stop, closed };
}
