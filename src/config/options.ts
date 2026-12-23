import { resolve } from 'node:path';
import type { KitMode } from '@punyts/statenet/stateui';
import { DEFAULT_MCP_PORT, MCP_HOSTS } from './sharedServer.js';
import { DEFAULT_STATENET_URL, DEFAULT_VIEW_URL } from './startServer.js';

export interface CliOptions {
    readonly dataDir: string;
    /** The statenet's WebSocket URL, or a node's origin (`https://…`) to sign in to */
    readonly statenet: string;
    /** A certificate authority to trust for a node, PEM file */
    readonly statenetCa: string | undefined;
    /** The view page's URL (the Vite dev server, or a CDN) */
    readonly viewUrl: string;
    /** A file holding the key that encrypts `$.server` */
    readonly secretKeyFile: string | undefined;
    /** The key itself, from the environment only (hex or base64) */
    readonly secretKey: string | undefined;
    /** A file that gets one JSON line per tool call (the tool, the outcome and sizes, never arguments or bodies) */
    readonly toolLog: string | undefined;
    /**
     * Install the starter apps (the showcase and the demo apps) in an owner that holds no parts, and the library in its
     * seed owner, brought up to its seed at each start
     */
    readonly showcase: boolean;
    /** The loopback port of the shared server (`shared`, `daemon`) */
    readonly mcpPort: number;
    /** The address the shared server listens on: 127.0.0.1, or 0.0.0.0 or :: for other computers too (`daemon`) */
    readonly mcpHost: string;
    /** How the archetype kits are listed: one at a time (the default), or all from the start for a client that does not list the tools again */
    readonly kits: KitMode;
    readonly help: boolean;
}

export const HELP_TEXT = `stateui-mcp: an MCP server for building StateUI apps, with a live browser view of each app

Usage: stateui-mcp [options]
       stateui-mcp shared [options]
       stateui-mcp daemon [options]
       stateui-mcp sign-in --statenet <node> [--data-dir <dir>] [--statenet-ca <file>]

It speaks MCP on stdin and stdout. A data folder takes one server process, so a second client
started on the same folder fails; for several clients (Claude sessions, Copilot) use shared.
shared speaks MCP on stdin and stdout and passes it to the shared server (daemon) on a loopback
port, which it starts, detached, when none answers there; the shared server holds the data folder,
logs to shared-server.log in it, and runs until it is stopped. The apps' live state goes to a statenet
(npx statenet), and the view pages that show it are static files (the Vite dev server of view/
locally, a CDN in production) that read the state from that statenet.

Options:
  --data-dir <dir>     Where the parts, instances and app files are stored
                       (env STATEUI_MCP_DATA_DIR, default ./data)
  --statenet <url>     The statenet's WebSocket (env STATEUI_MCP_STATENET, default ${DEFAULT_STATENET_URL}),
                       or a node's address (https://..., http:// on loopback only), such as a
                       Magnetic: then the server signs in as you in your browser (the first time,
                       or with sign-in) and runs the tools at the node, on your apps there. The
                       tokens are kept in the data directory (node-sign-in.json)
  --statenet-ca <file> A certificate authority to trust for the node, such as a local Magnetic's
                       data/tls/authority.crt (env STATEUI_MCP_STATENET_CA)
  --view-url <url>     The view page, which ui_preview names and the headless browser opens
                       (env STATEUI_MCP_VIEW_URL, default ${DEFAULT_VIEW_URL})
  --mcp-port <port>    The shared server's loopback port (env STATEUI_MCP_PORT, default ${DEFAULT_MCP_PORT});
                       each data folder shared at once needs its own
  --mcp-host <address> Where the shared server listens (env STATEUI_MCP_HOST, default 127.0.0.1):
                       0.0.0.0 or :: lets other computers on the network use it at
                       http://<this computer>:<port>/mcp with the header
                       "Authorization: Bearer <token>", the token being the file shared-token
                       in the data folder (made at the first start). Clients on this
                       computer need no token
  --kits <one|all>     How the archetype kits' tools are listed (env STATEUI_MCP_KITS): one,
                       the default, lists the core tools and the kit of the app's archetype,
                       and tells the client when that changes; all lists every kit's tools
                       from the start, for a client that does not list the tools again
  --stdio              Accepted for older client configurations: stdio is the only transport
  --secret-key-file <file>
                       The key that encrypts $.server at rest: 32 raw bytes, 64 hex
                       characters or base64 (env STATEUI_MCP_SECRET_KEY_FILE, or the key
                       itself in STATEUI_MCP_SECRET_KEY)
  --tool-log <file>    Append one JSON line per tool call to this file: the tool, whether
                       it failed, the error code, request and response sizes and the app.
                       Never arguments or response bodies (env STATEUI_MCP_TOOL_LOG)
  --no-showcase        Do not install the starter apps (the showcase and the demo apps) nor
                       the library's seed owner (env STATEUI_MCP_SHOWCASE=off). The starters
                       are installed only when the owner holds no parts at all, and never
                       again after that; the library is installed beside the owner and
                       brought up to its seed at each start
  -h, --help           Show this help
`;

export class UsageError extends Error {}


function parseUrl(text: string, protocols: readonly string[], what: string): string {
    let url: URL;
    try {
        url = new URL(text);
    } catch {
        throw new UsageError(`Invalid ${what}: ${text}`);
    }
    if (!protocols.includes(url.protocol)) throw new UsageError(`Invalid ${what}: ${text} (${protocols.map((protocol) => protocol.replace(':', '')).join(' or ')})`);
    return url.href;
}

/** The hosts a node may be reached at over plain HTTP: this computer only, since the tokens go in the clear */
const LOOPBACK_HOSTS: readonly string[] = Object.freeze(['127.0.0.1', '[::1]', 'localhost']);

/** A statenet's WebSocket (`ws:`, `wss:`), or a node's origin (`https:`, or `http:` on loopback) */
function statenetUrl(text: string): string {
    const url = parseUrl(text, ['ws:', 'wss:', 'http:', 'https:'], 'statenet URL');
    if (new URL(url).protocol === 'http:' && !LOOPBACK_HOSTS.includes(new URL(url).hostname)) throw new UsageError(`Invalid statenet URL: ${text} (a node off this computer is reached over https)`);
    return url;
}

/** Whether the statenet URL names a node to sign in to, not a plain statenet */
export function isNodeUrl(statenet: string): boolean {
    return statenet.startsWith('http://') || statenet.startsWith('https://');
}

/** The options of the web server this server no longer has, with what replaced them */
const REMOVED_OPTIONS: Readonly<Record<string, string>> = Object.freeze({
    '--port': 'MCP is on stdio, and the shared server listens on --mcp-port',
    '--runtime-port': 'the view server (view/, its Vite plugin) serves the runtime frame now',
    '--host': 'the server listens on no address: MCP is on stdio',
    '--runtime-dir': 'the view server (view/, its Vite plugin) serves the runtime bundle now'
});

/** A TCP port, 1 to 65535 */
function port(text: string): number {
    const value = Number(text);
    if (!Number.isInteger(value) || value < 1 || value > 65535) throw new UsageError(`Invalid port: ${text}`);
    return value;
}

/** An address the shared server may listen on */
function mcpHostOf(text: string): string {
    if (!MCP_HOSTS.includes(text)) throw new UsageError(`Invalid --mcp-host: ${text} (${MCP_HOSTS.join(', ')})`);
    return text;
}

/** How the kits are listed: one or all */
function kitModeOf(text: string): KitMode {
    if (text !== 'one' && text !== 'all') throw new UsageError(`Invalid --kits: ${text} (one or all)`);
    return text;
}

/** The values of STATEUI_MCP_SHOWCASE that turn the showcase off */
const SHOWCASE_OFF: readonly string[] = Object.freeze(['off', 'false', 'no', '0']);

/** Reads the command line and the environment. A flag wins over its environment variable */
export function parseOptions(argv: readonly string[], env: Readonly<Record<string, string | undefined>>): CliOptions {
    let dataDir = env['STATEUI_MCP_DATA_DIR'] ?? './data';
    let statenet = statenetUrl(env['STATEUI_MCP_STATENET'] ?? DEFAULT_STATENET_URL);
    let statenetCa = env['STATEUI_MCP_STATENET_CA'];
    let viewUrl = parseUrl(env['STATEUI_MCP_VIEW_URL'] ?? DEFAULT_VIEW_URL, ['http:', 'https:'], 'view URL');
    let secretKeyFile = env['STATEUI_MCP_SECRET_KEY_FILE'];
    let toolLog = env['STATEUI_MCP_TOOL_LOG'];
    let showcase = !SHOWCASE_OFF.includes((env['STATEUI_MCP_SHOWCASE'] ?? '').trim().toLowerCase());
    let mcpPort = port(env['STATEUI_MCP_PORT'] ?? String(DEFAULT_MCP_PORT));
    let mcpHost = mcpHostOf(env['STATEUI_MCP_HOST'] ?? '127.0.0.1');
    let kits = kitModeOf(env['STATEUI_MCP_KITS'] ?? 'one');
    let help = false;

    for (let index = 0; index < argv.length; index++) {
        const argument = argv[index] as string;
        const [flag, inline] = argument.startsWith('--') && argument.includes('=') ? [argument.slice(0, argument.indexOf('=')), argument.slice(argument.indexOf('=') + 1)] : [argument, undefined];
        const value = (): string => {
            if (inline !== undefined) return inline;
            const next = argv[++index];
            if (next === undefined) throw new UsageError(`${flag} needs a value`);
            return next;
        };
        switch (flag) {
            case '--data-dir':
                dataDir = value();
                break;
            case '--statenet':
                statenet = statenetUrl(value());
                break;
            case '--statenet-ca':
                statenetCa = value();
                break;
            case '--view-url':
                viewUrl = parseUrl(value(), ['http:', 'https:'], 'view URL');
                break;
            case '--secret-key-file':
                secretKeyFile = value();
                break;
            case '--tool-log':
                toolLog = value();
                break;
            case '--mcp-port':
                mcpPort = port(value());
                break;
            case '--mcp-host':
                mcpHost = mcpHostOf(value());
                break;
            case '--kits':
                kits = kitModeOf(value());
                break;
            case '--stdio':
                break;
            case '--no-showcase':
                showcase = false;
                break;
            case '-h':
            case '--help':
                help = true;
                break;
            default:
                if (REMOVED_OPTIONS[flag] !== undefined) throw new UsageError(`${flag} is gone: ${REMOVED_OPTIONS[flag]}`);
                throw new UsageError(`Unknown option: ${argument}`);
        }
    }
    return {
        dataDir: resolve(dataDir),
        statenet,
        statenetCa: statenetCa === undefined || statenetCa === '' ? undefined : resolve(statenetCa),
        viewUrl,
        secretKeyFile: secretKeyFile === undefined || secretKeyFile === '' ? undefined : resolve(secretKeyFile),
        secretKey: env['STATEUI_MCP_SECRET_KEY'],
        toolLog: toolLog === undefined || toolLog === '' ? undefined : resolve(toolLog),
        showcase,
        mcpPort,
        mcpHost,
        kits,
        help
    };
}
