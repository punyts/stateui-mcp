import { createServer } from 'node:net';
import { networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { startStatenet } from '@punyts/statenet';
import type { RunningStatenet } from '@punyts/statenet';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readHealth, runBridge, startSharedServer } from '../src/config/sharedServer.js';
import type { RunningBridge, RunningSharedServer } from '../src/config/sharedServer.js';
import { call, createApp, noBrowser, silentReport, tempData } from './helpers.js';
import type { TempData } from './helpers.js';

const VIEW_URL = 'http://127.0.0.1:5998/';

/** A loopback port nothing listens on now */
async function freePort(): Promise<number> {
    const probe = createServer();
    await new Promise<void>((done) => probe.listen(0, '127.0.0.1', done));
    const { port } = probe.address() as { port: number };
    await new Promise<void>((done) => probe.close(() => done()));
    return port;
}

/** An IPv4 address of this computer other than loopback, as another computer on the network reaches it */
function networkAddress(): string {
    const address = Object.values(networkInterfaces()).flat().find((entry) => entry !== undefined && entry.family === 'IPv4' && !entry.internal);
    if (address === undefined) throw new Error('This computer has no network address to test with');
    return address.address;
}

/** An MCP client connected to the shared server through its own bridge */
async function connectThroughBridge(port: number, dataDir: string): Promise<{ client: Client; bridge: RunningBridge }> {
    const [clientSide, bridgeSide] = InMemoryTransport.createLinkedPair();
    const bridge = await runBridge({ port, dataDir, report: silentReport, client: bridgeSide, startServer: () => undefined, startTimeoutMs: 1000 });
    const client = new Client({ name: 'test', version: '1.0.0' });
    await client.connect(clientSide);
    return { client, bridge };
}

describe('the shared server', () => {
    let data: TempData;
    let statenet: RunningStatenet;
    let shared: RunningSharedServer;
    let port: number;
    let dataDir: string;

    beforeAll(async () => {
        data = await tempData();
        dataDir = join(data.dir, 'mcp');
        statenet = await startStatenet({ dataDir: join(data.dir, 'statenet'), port: 0, allowedOrigins: [new URL(VIEW_URL).origin] });
        port = await freePort();
        shared = await startSharedServer({ port, dataDir, report: silentReport, statenetUrl: statenet.url, viewUrl: VIEW_URL, browser: noBrowser });
    });

    afterAll(async () => {
        await shared.stop();
        await statenet.close();
        await data.cleanup();
    });

    it('should give two clients the same parts through their own bridges', async () => {
        // Arrange
        const first = await connectThroughBridge(port, dataDir);
        const second = await connectThroughBridge(port, dataDir);

        // Act
        const created = await createApp(first.client, 'shared-contact');
        const listed = await call(second.client, 'ui_list', { kind: 'apps' });

        // Assert
        expect(JSON.stringify(listed.body)).toContain(`"name":"${created.name}"`);
        expect(shared.sessionCount()).toBe(2);
        await first.bridge.stop();
        await second.bridge.stop();
    });

    it('should end the session at the server when a bridge stops', async () => {
        // Arrange
        const { bridge } = await connectThroughBridge(port, dataDir);
        const before = shared.sessionCount();

        // Act
        await bridge.stop();

        // Assert
        expect(shared.sessionCount()).toBe(before - 1);
    });

    it('should refuse a bridge that asks for another data folder', async () => {
        // Arrange
        const other = join(data.dir, 'other');

        // Act
        const attempt = connectThroughBridge(port, other);

        // Assert
        await expect(attempt).rejects.toThrow('give this data folder another --mcp-port');
    });

    it('should answer its data folder on /health and refuse a request with an Origin', async () => {
        // Arrange
        const mcp = `http://127.0.0.1:${port}/mcp`;

        // Act
        const health = await readHealth(port);
        const fromPage = await fetch(mcp, { method: 'POST', headers: { origin: 'http://evil.example', 'content-type': 'application/json' }, body: '{}' });

        // Assert
        expect(health?.dataDir).toBe(dataDir);
        expect(fromPage.status).toBe(403);
    });

    it('should open a new session and send the request again when the shared server restarted', async () => {
        // Arrange
        const { client, bridge } = await connectThroughBridge(port, dataDir);
        await call(client, 'ui_list', { kind: 'apps' });
        await shared.stop();
        shared = await startSharedServer({ port, dataDir, report: silentReport, statenetUrl: statenet.url, viewUrl: VIEW_URL, browser: noBrowser });

        // Act
        const listed = await call(client, 'ui_list', { kind: 'apps' });
        const again = await call(client, 'ui_list', { kind: 'apps' });

        // Assert
        expect(JSON.stringify(listed.body)).toContain('shared-contact');
        expect(JSON.stringify(again.body)).toContain('shared-contact');
        expect(shared.sessionCount()).toBe(1);
        await bridge.stop();
    });

    it('should start the server when none answers, and fail when it never does', async () => {
        // Arrange
        const idle = await freePort();
        let starts = 0;

        // Act
        const attempt = runBridge({ port: idle, dataDir, report: silentReport, startServer: () => void starts++, startTimeoutMs: 500 });

        // Assert
        await expect(attempt).rejects.toThrow(`did not answer on port ${idle}`);
        expect(starts).toBe(1);
    });

    it('should answer another computer only with the token when it listens on every address', async () => {
        // Arrange
        const token = 'a'.repeat(64);
        await shared.stop();
        shared = await startSharedServer({ port, host: '0.0.0.0', token, dataDir, report: silentReport, statenetUrl: statenet.url, viewUrl: VIEW_URL, browser: noBrowser });
        const remote = `http://${networkAddress()}:${port}`;
        const client = new Client({ name: 'remote', version: '1.0.0' });

        // Act
        const without = await fetch(`${remote}/health`);
        const wrong = await fetch(`${remote}/health`, { headers: { authorization: `Bearer ${'b'.repeat(64)}` } });
        const local = await readHealth(port);
        await client.connect(new StreamableHTTPClientTransport(new URL(`${remote}/mcp`), { requestInit: { headers: { authorization: `Bearer ${token}` } } }));
        const listed = await call(client, 'ui_list', { kind: 'apps' });

        // Assert
        expect(without.status).toBe(401);
        expect(wrong.status).toBe(401);
        expect(local?.dataDir).toBe(dataDir);
        expect(JSON.stringify(listed.body)).toContain('shared-contact');
        await client.close();
    });
});
