#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdirSync, openSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStderrReporter, listenToLibraries } from './config/reporter.js';
import { HELP_TEXT, isNodeUrl, parseOptions, UsageError } from './config/options.js';
import type { CliOptions } from './config/options.js';
import { loadToken, runBridge, startSharedServer, TOKEN_FILE } from './config/sharedServer.js';
import { startNodeServer } from './config/startNodeServer.js';
import { startServer } from './config/startServer.js';
import { NodeClient } from './infrastructure/statenet/NodeClient.js';
import { loadSecretKey } from './infrastructure/sync/secretKey.js';

/** Stops on Ctrl+C, SIGTERM or the MCP client closing stdin */
function stopOn(stop: () => Promise<void>): void {
    let stopping = false;
    const once = (): void => {
        if (stopping) return;
        stopping = true;
        void stop().finally(() => process.exit(0));
    };
    process.on('SIGINT', once);
    process.on('SIGTERM', once);
    // The MCP client closing stdin ends the session
    process.stdin.on('close', once);
}

/** Stops on Ctrl+C or SIGTERM only: the shared server has no client on stdin */
function stopOnSignals(stop: () => Promise<void>): void {
    let stopping = false;
    const once = (): void => {
        if (stopping) return;
        stopping = true;
        void stop().finally(() => process.exit(0));
    };
    process.on('SIGINT', once);
    process.on('SIGTERM', once);
}

type Command = 'serve' | 'shared' | 'daemon' | 'sign-in';
const COMMANDS: readonly Command[] = ['shared', 'daemon', 'sign-in'];

/** Starts `stateui-mcp daemon` with the bridge's arguments, detached, its output in the data folder's shared-server.log */
function spawnDaemon(args: readonly string[], dataDir: string): void {
    mkdirSync(dataDir, { recursive: true });
    const log = openSync(join(dataDir, 'shared-server.log'), 'a');
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'daemon', ...args], { detached: true, stdio: ['ignore', log, log], windowsHide: true });
    child.unref();
}

/** `stateui-mcp sign-in`: signs in to a node in the browser and keeps the tokens, before an MCP client starts the server */
async function signIn(options: CliOptions): Promise<void> {
    if (!isNodeUrl(options.statenet)) throw new UsageError('sign-in needs --statenet naming a node (https://...)');
    const reporter = createStderrReporter();
    const client = new NodeClient({ url: options.statenet, dataDir: options.dataDir, report: reporter.report, ...(options.statenetCa !== undefined && { ca: await readFile(options.statenetCa, 'utf8') }) });
    await client.signIn();
    process.stderr.write(`stateui-mcp: signed in to ${client.origin}; the tokens are in ${options.dataDir}\n`);
}

async function main(): Promise<void> {
    const command: Command = COMMANDS.find((name) => name === process.argv[2]) ?? 'serve';
    const args = process.argv.slice(command === 'serve' ? 2 : 3);
    let options;
    try {
        options = parseOptions(args, process.env);
        if ((command === 'shared' || command === 'daemon') && isNodeUrl(options.statenet)) throw new UsageError(`${command} runs the local server; the tools at a node are shared already`);
        if (command === 'sign-in' && !options.help) await signIn(options);
    } catch (error) {
        if (error instanceof UsageError) {
            process.stderr.write(`${error.message}\n\n${HELP_TEXT}`);
            process.exitCode = 2;
            return;
        }
        throw error;
    }
    if (options.help) {
        process.stdout.write(HELP_TEXT);
        return;
    }
    if (command === 'sign-in') return;
    // The libraries report to the default reporter: their warnings, errors and the PUNYTS_REPORT categories go to stderr
    listenToLibraries();
    if (isNodeUrl(options.statenet)) {
        const reporter = createStderrReporter();
        const node = await startNodeServer({ url: options.statenet, dataDir: options.dataDir, report: reporter.report, kits: options.kits, ...(options.statenetCa !== undefined && { ca: await readFile(options.statenetCa, 'utf8') }) });
        process.stderr.write(`stateui-mcp: MCP on stdio, the tools run at ${node.client.origin}\n`);
        stopOn(() => node.stop());
        return;
    }

    if (command === 'shared') {
        const reporter = createStderrReporter();
        const bridge = await runBridge({ port: options.mcpPort, dataDir: options.dataDir, report: reporter.report, kits: options.kits, startServer: () => spawnDaemon(args, options.dataDir) });
        process.stderr.write(`stateui-mcp: MCP on stdio, passed to the shared server on port ${options.mcpPort}${bridge.started ? ' (started now)' : ''}
`);
        stopOn(() => bridge.stop());
        void bridge.closed.then(() => process.exit(0));
        return;
    }

    const serverKey = await loadSecretKey(options.secretKeyFile, options.secretKey);
    const reporter = createStderrReporter();
    if (command === 'daemon') {
        const network = options.mcpHost !== '127.0.0.1';
        const shared = await startSharedServer({
            port: options.mcpPort,
            host: options.mcpHost,
            ...(network && { token: await loadToken(options.dataDir) }),
            dataDir: options.dataDir,
            statenetUrl: options.statenet,
            viewUrl: options.viewUrl,
            report: reporter.report,
            ...(serverKey !== undefined && { serverKey }),
            ...(options.toolLog !== undefined && { toolLog: options.toolLog }),
            showcase: options.showcase
        });
        process.stderr.write(`stateui-mcp: shared server at ${shared.url}, holding ${options.dataDir}, state to ${shared.server.statenetUrl}
`);
        if (network) process.stderr.write(`stateui-mcp: other computers reach it on port ${options.mcpPort} at every address of this computer, with the token in ${join(options.dataDir, TOKEN_FILE)}\n`);
        stopOnSignals(() => shared.stop());
        return;
    }
    const server = await startServer({
        dataDir: options.dataDir,
        statenetUrl: options.statenet,
        viewUrl: options.viewUrl,
        report: reporter.report,
        ...(serverKey !== undefined && { serverKey }),
        ...(options.toolLog !== undefined && { toolLog: options.toolLog }),
        showcase: options.showcase,
        kits: options.kits
    });
    // Always stderr: in stdio mode stdout is the protocol
    process.stderr.write(`stateui-mcp: MCP on stdio, state to ${server.statenetUrl}, views at ${server.viewUrl}\n`);
    stopOn(() => server.stop());
}

main().catch((error: unknown) => {
    process.stderr.write(`stateui-mcp: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
});
