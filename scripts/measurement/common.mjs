// Shared pieces of the measurement scripts: where the library is, how to start claude, and the requests
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LIB = fileURLToPath(new URL('../..', import.meta.url));

// claude.exe of the global npm install on Windows (a spawn without a shell cannot run claude.cmd); claude elsewhere
export const CLAUDE =
    process.env.CLAUDE_BIN ??
    (process.platform === 'win32' ? join(process.env.APPDATA ?? '', 'npm/node_modules/@anthropic-ai/claude-code/bin/claude.exe') : 'claude');

export const HEADINGS = { store: 'Store', finance: 'Finance dashboard', booking: 'Booking app', drawing: 'Floor plan', habits: 'Habit tracker', clinic: 'Clinic back office', news: 'Neighbourhood news', storeStudent: 'Store: cheap plants for students', storeCollector: 'Store: rare plants for collectors', bookingHostel: 'Booking app: a backpacker hostel', bookingInn: 'Booking app: a country inn', financeStudent: 'Finance dashboard: a student', financeFamily: 'Finance dashboard: a retired couple' };

export function runDir(phase, request, n) {
    return join(LIB, '.measurements', phase, `${request}-${n}`);
}

/** The prompt, checklist and judging rules of one request in test/measurement/requests.md */
export function readRequest(request) {
    if (!HEADINGS[request]) throw new Error(`unknown request "${request}"; use ${Object.keys(HEADINGS).join(', ')}`);
    const md = readFileSync(join(LIB, 'test/measurement/requests.md'), 'utf8').split('\r\n').join('\n');
    const section = md.split(`## ${HEADINGS[request]}\n`)[1].split('\n## ')[0];
    const prompt = section
        .split('\n')
        .find((line) => line.startsWith('> '))
        .slice(2)
        .trim();
    const checklist = section.split('**Checklist:**')[1].trim();
    const rules = md.split('## Store')[0].split('How to run one build:')[0].trim().split('\n').slice(2).join('\n').trim();
    return { prompt, checklist, rules };
}

const SERVER_OWNER = '00000000-0000-4000-8000-000000000001';
const SEED_DATE = '2026-11-06T00:00:00.000Z';

/**
 * The parts of one kind (apps, data, models) a build made in its data folder: { name, body }. A data folder of the file
 * store has them in `<kind>/`; one of the statenet store has each part as a namespace `<owner>.<scope>.<name>` of
 * `state/`, whose state is the body with its `@part`. The starters and the library previews the server installs carry
 * the seed date and are left out
 */
export function partsOf(dataDir, kind) {
    const files = join(dataDir, kind);
    if (existsSync(files)) return readdirSync(files).map((file) => JSON.parse(readFileSync(join(files, file), 'utf8')));
    const state = join(dataDir, 'state');
    if (!existsSync(state)) return [];
    return readdirSync(state)
        .filter((namespace) => namespace.startsWith(`${SERVER_OWNER}.`) && !namespace.includes('.asset.'))
        .flatMap((namespace) => {
            const file = join(state, namespace, 'namespace.json');
            if (!existsSync(file)) return [];
            const body = JSON.parse(readFileSync(file, 'utf8')).state;
            const part = body?.['@part'];
            if (part?.kind !== kind || part.createdAt === SEED_DATE) return [];
            return [{ name: namespace.slice(SERVER_OWNER.length + 1).split('.').slice(1).join('.'), body }];
        });
}

/**
 * Starts what one build's session talks to, on ports of its own: a statenet on `port` (its data in
 * `<run>/statenet-data`), the view page on `port + 1` (its runtime frame on `port + 2`) and this library's server as
 * the shared server on `port + 3`, holding `<run>/data` and logging its tool calls to `toolLog`. It waits until that
 * server answers, since a new data folder takes it most of a minute to seed and a session does not wait for a server.
 * Returns the stdio MCP server the session starts (the bridge to it) and `close`
 */
export async function startBuildServer(port, run, toolLog) {
    const { startStatenet } = await import('@punyts/statenet');
    const { createServer } = await import('vite');
    const viewPort = Number(port) + 1;
    const mcpPort = String(Number(port) + 3);
    const dataDir = join(run, 'data');
    mkdirSync(dataDir, { recursive: true });
    process.env.STATEUI_VIEW_PORT = String(viewPort);
    process.env.STATEUI_VIEW_RUNTIME_PORT = String(viewPort + 1);
    process.env.STATEUI_MCP_PORT = mcpPort;
    const statenet = await startStatenet({ dataDir: join(run, 'statenet-data'), port: Number(port), allowedOrigins: [`http://127.0.0.1:${viewPort}`, `http://localhost:${viewPort}`] });
    const vite = await createServer({ configFile: resolve(LIB, 'view/vite.config.ts'), server: { port: viewPort }, logLevel: 'error' });
    await vite.listen();
    const cli = join(LIB, 'dist/cli.js');
    const daemon = spawn(
        process.execPath,
        [cli, 'daemon', '--mcp-port', mcpPort, '--statenet', statenet.url, '--view-url', `http://127.0.0.1:${viewPort}/`, '--data-dir', dataDir, ...(toolLog ? ['--tool-log', toolLog] : [])],
        { stdio: ['ignore', 'ignore', openSync(join(run, 'server.log'), 'a')], windowsHide: true }
    );
    const deadline = Date.now() + 180_000;
    for (;;) {
        if (daemon.exitCode !== null) throw new Error(`The server stopped with code ${daemon.exitCode}; see ${join(run, 'server.log')}`);
        if (Date.now() > deadline) throw new Error(`The server did not answer on port ${mcpPort}`);
        const ok = await fetch(`http://127.0.0.1:${mcpPort}/health`, { signal: AbortSignal.timeout(1000) }).then((r) => r.ok, () => false);
        if (ok) break;
        await new Promise((done) => setTimeout(done, 500));
    }
    return {
        mcpServer: { type: 'stdio', command: process.execPath, args: [cli, 'shared', '--mcp-port', mcpPort, '--data-dir', dataDir] },
        close: async () => {
            const stopped = new Promise((done) => daemon.once('exit', done));
            daemon.kill();
            await Promise.allSettled([stopped, vite.close(), statenet.close()]);
        }
    };
}
