import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { isReported, report as reportArea } from '@punyts/core';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import type { FunctionEntry } from '@punyts/stateui-app/core';
import type { CategoryIndexEntry } from '../../application/ports/ComponentCatalog.js';
import type { ThemePresetSummary } from '../../application/ports/PatternCatalog.js';
import type { UiBuilderUseCases } from '../../config/createUiBuilder.js';
import type { ToolCallEntry, ToolCallLog } from '../../application/ports/ToolCallLog.js';
import type { UseCaseReport } from '../../application/ports/UseCaseReport.js';
import type { PreviewBrowser } from '../preview/BrowserPreview.js';
import type { LiveViews } from '../preview/LiveViews.js';
import type { PreviewHub } from '../preview/PreviewHub.js';
import type { AppCalls } from '../sync/AppCalls.js';
import type { AppEffects } from '../sync/AppEffects.js';
import type { AppAuthorities } from '../sync/AppAuthorities.js';
import type { InstanceViews } from '../preview/InstanceViews.js';
import type { NodeClient, NodeTools } from '../statenet/NodeClient.js';
import { createAppTools } from './appTools.js';
import { createCatalogTools } from './catalogTools.js';
import { createFileTools } from './fileTools.js';
import { createGuideTools } from './guideTools.js';
import { buildServerInstructions, START_HERE } from './instructions.js';
import { createLiveTools } from './liveTools.js';
import { createNodeTools } from './nodeTools.js';
import { createThemeTools } from './themeTools.js';
import { createLibraryTools } from './libraryTools.js';
import { createModelTools } from './modelTools.js';
import { createDataTools } from './dataTools.js';
import { createLogicTools } from './logicTools.js';
import { createComposedTools } from './composedTools.js';
import { createPatternTools } from './patternTools.js';
import { createPartAppTools } from './partAppTools.js';
import { msSince } from '../msSince.js';
import { createPartTools } from './partTools.js';
import { createStateTools } from './stateTools.js';
import { fail } from './toolKit.js';
import type { ToolOutcome, UiToolDefinition } from './toolKit.js';
import { PartsUnavailableError } from '../../application/ports/UiPartRepository.js';

export const STATEUI_MCP_SERVER_NAME = 'stateui-mcp';
export const STATEUI_MCP_VERSION = '0.1.0';

/** What the tools run on: the use cases, the live views and the headless browser */
export interface StateUiToolDependencies {
    readonly useCases: UiBuilderUseCases;
    /** The catalog's category index, which the server instructions list */
    readonly categoryIndex: readonly CategoryIndexEntry[];
    /** The library's theme presets, which the server instructions and ui_theme_create list; none until the catalog has presets */
    readonly presets?: readonly ThemePresetSummary[];
    /** The functions the operator installed, which the guide topic functions lists; none when absent */
    readonly functions?: readonly FunctionEntry[];
    readonly hub: PreviewHub;
    readonly liveViews: LiveViews;
    readonly browser: PreviewBrowser;
    /** The calls of Full-mode logic that wait for the agent's answer */
    readonly calls: Pick<AppCalls, 'answer'>;
    /** The effects of Full-mode logic that wait for the agent's answer; absent: ui_effect_answer finds none waiting */
    readonly effects?: Pick<AppEffects, 'answer'>;
    /** The apps' server-side logic, for ui_logic_trace */
    readonly authorities?: Pick<AppAuthorities, 'traceOf' | 'clearTraceOf' | 'effectsOf'>;
    /** The views of app parts: the run-time tools run on their instances */
    readonly instanceViews: Pick<InstanceViews, 'view' | 'namespace'>;
    /** The address a person opens for an app */
    readonly viewUrl: (appId: string) => string;
    readonly report: UseCaseReport;
    /** Records every tool call for measurement; absent: nothing is recorded */
    readonly toolCallLog?: ToolCallLog;
}

/** The names of the library's theme presets, which the server instructions and the guide list */
function presetNames(dependencies: StateUiToolDependencies): readonly string[] {
    return (dependencies.presets ?? []).map((preset) => preset.name);
}

const START_HERE_TOOLS = new Set(['ui_list', 'ui_theme_create', 'ui_app_create', 'ui_components_search']);

/** Every tool of the server: the guide, the build-time tools (catalog, the generic part tools, one create and write tool per kind), the owner's data tools and the run-time tools */
export function createStateUiTools(dependencies: StateUiToolDependencies): readonly UiToolDefinition[] {
    const { useCases, hub, liveViews, browser, viewUrl, calls, effects, authorities, instanceViews } = dependencies;
    const tools = [
        ...createGuideTools({ index: dependencies.categoryIndex, presets: presetNames(dependencies), ...(dependencies.functions !== undefined && { functions: dependencies.functions }) }),
        ...createCatalogTools(useCases),
        ...createAppTools(useCases, browser, instanceViews),
        ...createPartTools(useCases, liveViews),
        ...createPartAppTools(useCases),
        ...createNodeTools(useCases),
        ...createThemeTools(useCases, dependencies.presets ?? []),
        ...createModelTools(useCases),
        ...createLibraryTools(useCases),
        ...createDataTools(useCases),
        ...createLogicTools(useCases),
        ...createComposedTools(useCases),
        ...createPatternTools(useCases),
        ...createStateTools({ useCases, instanceViews }),
        ...createLiveTools({ useCases, hub, liveViews, browser, viewUrl, calls, ...(effects !== undefined && { effects }), instanceViews, ...(authorities !== undefined && { logic: authorities }) }),
        ...createFileTools({ useCases, instanceViews })
    ];
    return tools.map((tool) => reportedTool(START_HERE_TOOLS.has(tool.name) ? { ...tool, description: `${tool.description} ${START_HERE}` } : tool));
}

const TOOL_CATEGORY = 'stateui-mcp.tool';

/** The outcome of a tool call as a report names it: ok, or refused with the error code of the body; never the body */
function outcomeOf(outcome: ToolOutcome): { readonly outcome: 'ok' | 'refused'; readonly code?: string } {
    if (!outcome.isError) return { outcome: 'ok' };
    const code = (outcome.body as Record<string, unknown>)['error'];
    return { outcome: 'refused', ...(typeof code === 'string' && { code }) };
}

/**
 * The tool, its run reported under `stateui-mcp.tool`: the tool's name, the duration and the outcome (ok, refused with
 * the error code, or failed when it threw). Never its arguments or its answer. Off, it adds one check per call
 */
function reportedTool(tool: UiToolDefinition): UiToolDefinition {
    const run = async (args: Readonly<Record<string, unknown>>): Promise<ToolOutcome> => {
        if (!isReported(TOOL_CATEGORY)) return tool.run(args);
        const start = performance.now();
        try {
            const outcome = await tool.run(args);
            reportArea(TOOL_CATEGORY, 'Tool call', { tool: tool.name, ms: msSince(start), ...outcomeOf(outcome) });
            return outcome;
        } catch (error) {
            reportArea(TOOL_CATEGORY, 'Tool call', { tool: tool.name, ms: msSince(start), outcome: 'failed' });
            throw error;
        }
    };
    return { ...tool, run };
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
 * field table that also checks the arguments (the low-level server does not enforce schemas)
 */
export function createStateUiMcpServer(dependencies: StateUiToolDependencies): Server {
    const tools = createStateUiTools(dependencies);
    const byName = new Map(tools.map((tool) => [tool.name, tool]));

    const instructions = buildServerInstructions(dependencies.categoryIndex, presetNames(dependencies));
    const server = new Server({ name: STATEUI_MCP_SERVER_NAME, version: STATEUI_MCP_VERSION }, { capabilities: { tools: {} }, instructions });
    // The log records the size of the served instructions once per session, so the measurement counts them once per build
    server.oninitialized = () => void dependencies.toolCallLog?.record({ at: new Date().toISOString(), instructionsChars: instructions.length });

    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: tools.map((tool) => ({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema,
            annotations: tool.annotations
        }))
    }));

    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name } = request.params;
        const args = request.params.arguments ?? {};
        const outcome = await runTool(name, args);
        const content = toContent(outcome);
        // Not awaited: the log never slows or fails a call (a failed append is reported by the adapter)
        void dependencies.toolCallLog?.record(logEntry(name, args, outcome, content));
        return content;
    });

    async function runTool(name: string, args: Readonly<Record<string, unknown>>): Promise<ToolOutcome> {
        const tool = byName.get(name);
        if (tool === undefined) return fail('unknown-tool', `Unknown tool: ${name}`);
        try {
            return await tool.run(args);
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
 * instructions, each call run at the node as the person. It holds no apps of its own
 */
export function createNodeMcpServer(client: Pick<NodeClient, 'call'>, node: NodeTools, report: UseCaseReport): Server {
    const server = new Server({ name: STATEUI_MCP_SERVER_NAME, version: STATEUI_MCP_VERSION }, { capabilities: { tools: {} }, instructions: node.instructions });
    const names = new Set(node.tools.map((tool) => tool.name));
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: node.tools.map((tool) => ({ name: tool.name, description: tool.description, inputSchema: tool.inputSchema, ...(tool.annotations !== undefined && { annotations: tool.annotations }) }))
    }));
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name } = request.params;
        if (!names.has(name)) return toContent(fail('unknown-tool', `Unknown tool: ${name}`));
        const start = performance.now();
        try {
            const outcome = await client.call(name, request.params.arguments ?? {});
            if (isReported(TOOL_CATEGORY)) reportArea(TOOL_CATEGORY, 'Tool call at the node', { tool: name, ms: msSince(start), ...outcomeOf(outcome) });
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
