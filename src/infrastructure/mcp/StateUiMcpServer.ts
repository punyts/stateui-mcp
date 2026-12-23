import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { isReported, report as reportArea } from '@punyts/core';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { buildServerInstructions, createAgentTools, createKits, fail, KitSession, kitNotLoaded, msSince, outcomeOf, PartsUnavailableError, TOOL_CATEGORY } from '@punyts/statenet/stateui';
import type { AgentToolDependencies, KitMode, PreviewBrowser, ToolCallEntry, ToolCallLog, ToolOutcome, UiToolDefinition, UseCaseReport } from '@punyts/statenet/stateui';
import type { NodeClient, NodeTools } from '../statenet/NodeClient.js';

/** The name of the local server: a client that runs it beside a node's server tells the two apart by name */
export const STATEUI_MCP_SERVER_NAME = 'stateui-local';

/**
 * The name of the server of a node: `stateui-` and the first label of the node's host (`stateui-magnetic` for
 * magnetic.ai-minion.com), so a client that runs several gives each its own tool prefix instead of a number
 */
export function nodeServerName(url: string): string {
    const host = new URL(url).hostname;
    // an address or localhost names no service: the port does, when there is one
    if (host === 'localhost' || /^[\d.]+$/.test(host) || host.startsWith('[')) {
        const port = new URL(url).port;
        return port === '' ? 'stateui-node' : `stateui-node-${port}`;
    }
    const label = host.split('.')[0]?.replace(/[^a-z0-9-]/gi, '').toLowerCase() ?? '';
    return label === '' ? 'stateui-node' : `stateui-${label}`;
}
export const STATEUI_MCP_VERSION = '0.1.0';

/** What the server's tools run on: an agent's tools' dependencies with a headless browser, and the log of the calls */
export interface StateUiToolDependencies extends AgentToolDependencies {
    readonly browser: PreviewBrowser;
    readonly report: UseCaseReport;
    /** Records every tool call for measurement; absent: nothing is recorded */
    readonly toolCallLog?: ToolCallLog;
}

/** The names of the library's theme presets, which the server instructions and the guide list */
function presetNames(dependencies: StateUiToolDependencies): readonly string[] {
    return (dependencies.presets ?? []).map((preset) => preset.name);
}

const MAX_TARGET = 80;

/** The app a call is about: `app`, with `/` and `screen` when the call names one */
function targetOf(args: Readonly<Record<string, unknown>>): string | undefined {
    const app = args['app'];
    if (typeof app !== 'string') return undefined;
    const screen = args['screen'];
    return (typeof screen === 'string' ? `${app}/${screen}` : app).slice(0, MAX_TARGET);
}

/** What the tool-call log keeps of one call: sizes and counts, never the arguments or the body */
function logEntry(tool: string, args: Readonly<Record<string, unknown>>, outcome: ToolOutcome, content: CallContent): ToolCallEntry {
    const body = outcome.body as Record<string, unknown>;
    const errorCode = outcome.isError && typeof body['error'] === 'string' ? body['error'] : undefined;
    const target = targetOf(args);
    const errors = body['errors'];
    const warnings = body['warnings'];
    return {
        at: new Date().toISOString(),
        tool,
        ok: !outcome.isError,
        ...(errorCode !== undefined && { errorCode }),
        requestChars: JSON.stringify(args).length,
        responseChars: content.content.reduce((total, item) => total + (item.type === 'text' ? item.text.length : 0), 0),
        ...(target !== undefined && { target }),
        ...(Array.isArray(errors) && { errorCount: errors.length }),
        ...(Array.isArray(warnings) && { warningCount: warnings.length })
    };
}

interface CallContent {
    content: ({ type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string })[];
    isError: boolean;
}

export function toContent(outcome: ToolOutcome): { content: ({ type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string })[]; isError: boolean } {
    return {
        content: [
            { type: 'text', text: JSON.stringify(outcome.body) },
            ...(outcome.images ?? []).map((image) => ({ type: 'image' as const, data: image.data, mimeType: image.mimeType }))
        ],
        isError: outcome.isError
    };
}

/**
 * The MCP server: protocol-pure, built with the vanilla SDK over the use cases. It has no caller context: it is
 * one local user's server, so there are no workspaces, users or approval steps. Tool schemas are JSON Schemas from one
 * field table that also checks the arguments (the low-level server does not enforce schemas). The server is one MCP
 * session: it lists the core tools and the kit of the archetype loaded last (docs/design/mcp-archetype-kits.md), and
 * tells the client when the list changes; `kits` all lists every kit's tools from the start
 */
export function createStateUiMcpServer(dependencies: StateUiToolDependencies, kits: KitMode = 'one'): Server {
    const session = new KitSession<UiToolDefinition>(createAgentTools(dependencies), createKits<UiToolDefinition>(), kits);

    const instructions = buildServerInstructions(dependencies.categoryIndex, presetNames(dependencies));
    const server = new Server({ name: STATEUI_MCP_SERVER_NAME, version: STATEUI_MCP_VERSION }, { capabilities: { tools: { listChanged: true } }, instructions });
    // The log records the size of the served instructions once per session, so the measurement counts them once per build
    server.oninitialized = () => void dependencies.toolCallLog?.record({ at: new Date().toISOString(), instructionsChars: instructions.length });

    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: session.tools().map((tool) => ({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema,
            annotations: tool.annotations
        }))
    }));

    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name } = request.params;
        const args = request.params.arguments ?? {};
        const { outcome, changed } = session.afterCall(name, args, await runTool(name, args));
        // Sent while the call is open, so a client that lists the tools again has the kit's before its next call
        if (changed) await server.sendToolListChanged();
        const content = toContent(outcome);
        // Not awaited: the log never slows or fails a call (a failed append is reported by the adapter)
        void dependencies.toolCallLog?.record(logEntry(name, args, outcome, content));
        return content;
    });

    async function runTool(name: string, args: Readonly<Record<string, unknown>>): Promise<ToolOutcome> {
        const found = session.find(name);
        if (found === undefined) return fail('unknown-tool', `Unknown tool: ${name}`);
        if ('notLoaded' in found) return kitNotLoaded(name, found.notLoaded);
        try {
            return await found.tool.run(args);
        } catch (error) {
            // a part held elsewhere or not saved: the message names no address, and a later call may succeed
            if (error instanceof PartsUnavailableError) return fail('unavailable', error.message);
            const message = error instanceof Error ? error.message : String(error);
            dependencies.report.info('Tool failed', { tool: name, error: message });
            return fail('internal-error', message);
        }
    }

    return server;
}

/**
 * The MCP server of a stateui-mcp signed in to a node (docs/design/statenet-network.md, S10b): the node's tools and
 * instructions, each call run at the node as the person. It holds no apps of its own. It keeps the kit loaded as the
 * local server does, from the node's kits
 */
export function createNodeMcpServer(client: Pick<NodeClient, 'call'>, node: NodeTools, report: UseCaseReport, name = 'stateui-node', kits: KitMode = 'one'): Server {
    const server = new Server({ name, version: STATEUI_MCP_VERSION }, { capabilities: { tools: { listChanged: true } }, instructions: node.instructions });
    const session = new KitSession(node.tools, node.kits, kits);
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: session.tools().map((tool) => ({ name: tool.name, description: tool.description, inputSchema: tool.inputSchema, ...(tool.annotations !== undefined && { annotations: tool.annotations }) }))
    }));
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name } = request.params;
        const found = session.find(name);
        if (found === undefined) return toContent(fail('unknown-tool', `Unknown tool: ${name}`));
        if ('notLoaded' in found) return toContent(kitNotLoaded(name, found.notLoaded));
        const args = request.params.arguments ?? {};
        const start = performance.now();
        try {
            const { outcome, changed } = session.afterCall(name, args, await client.call(name, args));
            if (isReported(TOOL_CATEGORY)) reportArea(TOOL_CATEGORY, 'Tool call at the node', { tool: name, ms: msSince(start), ...outcomeOf(outcome) });
            if (changed) await server.sendToolListChanged();
            return toContent(outcome);
        } catch (error) {
            if (isReported(TOOL_CATEGORY)) reportArea(TOOL_CATEGORY, 'Tool call at the node', { tool: name, ms: msSince(start), outcome: 'failed' });
            const message = error instanceof Error ? error.message : String(error);
            report.info('Tool call to the node failed', { tool: name, error: message });
            return toContent(fail('node-unreachable', `The node did not answer: ${message}`));
        }
    });
    return server;
}
