export { parseOptions, HELP_TEXT } from './config/options.js';
export type { CliOptions } from './config/options.js';
export { DEFAULT_STATENET_URL, DEFAULT_VIEW_URL, loadHostScript, startServer, statenetViewPage } from './config/startServer.js';
export { installSeedOwners, installStarters, LIBRARY_OWNER_ID, SEED_OWNER_IDS, SHOWCASE_APP, seedsOf, seedStreamsOf, STARTER_SEEDS } from './config/seeds.js';
export { SeedPartError, starterId } from './domain/starterId.js';
export { DEMO_PROCEDURES, PAYMENT_PROCEDURE } from './config/demoProcedures.js';
export { HttpError, isNetworkRequest, startHttpServer } from './infrastructure/http/HttpServer.js';
export { MAX_BODY_CHECK_BYTES, StreamEdge } from './infrastructure/http/StreamEdge.js';
export type { StreamPlace, StreamReadAnswer, StreamUploadAnswer } from './infrastructure/http/StreamEdge.js';
export { StreamCollection } from './infrastructure/statenet/StreamCollection.js';
export type { StreamStates } from './infrastructure/statenet/StreamCollection.js';
export { addressPattern, MemoryGrantKeys, pathsPath, PATH_TOKEN_LIFE_MS, PATH_TOKEN_RENEW_MS, PathTokens } from './infrastructure/http/PathTokens.js';
export type { GrantKeys, PathReader, SigningKey } from './infrastructure/http/PathTokens.js';
export { FilePermissionStore } from './infrastructure/storage/FilePermissionStore.js';
export { allowsIn, checkNewEntry, MAX_PERMISSION_DEPTH, PERMISSION_RIGHTS, PermissionRefused, permissionPattern } from './application/permissions.js';
export type { NewPermission, PermissionEntry, PermissionRight, PermissionStore } from './application/ports/PermissionStore.js';
export type { HttpServerOptions, HttpTenant, NetworkListener, PublicOrigins, RunningHttpServer, TenantAnswer } from './infrastructure/http/HttpServer.js';
export { escapeHtml, PAGE_CSS } from './infrastructure/http/pages.js';
export { APP_PAGE_CSP, COMMON_HEADERS, hostPageCsp, isSameOrigin, requestHostName } from './infrastructure/http/security.js';
export { loadChunk3d, loadRuntimeBundle } from './infrastructure/http/runtimeBundle.js';
export { loadCatalogFile, loadComponentOverlay } from './infrastructure/stateUiLibrary.js';
export { BrowserPreview } from './infrastructure/preview/BrowserPreview.js';
export type { PreviewBrowser } from './infrastructure/preview/BrowserPreview.js';
export { SharedChromium } from './infrastructure/preview/SharedChromium.js';
export type { PageSource, PrepareContext, SharedChromiumOptions, Viewport } from './infrastructure/preview/SharedChromium.js';
export type { RunningServer, ServerOptions } from './config/startServer.js';
export { createServices, LOCAL_OWNER_ID } from './config/createServices.js';
export { startViewServer } from './config/startViewServer.js';
export { createStatenetParts } from './config/statenetParts.js';
export { partsSeed } from './config/partsSeed.js';
export type { StatenetParts, StatenetPartsOptions } from './config/statenetParts.js';
export type { AppLogicLimits } from './infrastructure/sync/AppLogic.js';
export type { Services, ServicesOptions } from './config/createServices.js';
export { createStateUiMcpServer, createStateUiTools, STATEUI_MCP_SERVER_NAME } from './infrastructure/mcp/StateUiMcpServer.js';
export type { StateUiToolDependencies } from './infrastructure/mcp/StateUiMcpServer.js';
export { buildServerInstructions } from './infrastructure/mcp/instructions.js';
export { NodeClient, NODE_SIGN_IN_MS, NODE_TOKENS_FILE, SignedOut } from './infrastructure/statenet/NodeClient.js';
export type { NodeClientOptions, NodeTool, NodeTools } from './infrastructure/statenet/NodeClient.js';
export { startNodeServer } from './config/startNodeServer.js';
export type { NodeServerOptions, RunningNodeServer } from './config/startNodeServer.js';
export type { ToolOutcome, UiToolDefinition } from './infrastructure/mcp/toolKit.js';
export { copyAppParts } from './application/copyAppParts.js';
export type { CopiedPart, CopyAppOptions, CopyAppResult } from './application/copyAppParts.js';
export { isPersonId, ownerOfTestPerson, testPersonOf } from './domain/InstanceKey.js';
export { appNamespace } from './infrastructure/sync/FileNamespaceStorage.js';
export type { RevokedApp } from './infrastructure/http/HttpServer.js';
export { StatenetViews } from './infrastructure/statenet/StatenetViews.js';
export type { StatenetViewsOptions } from './infrastructure/statenet/StatenetViews.js';
export { StatenetLink, diffState, diffWrites } from './infrastructure/statenet/StatenetLink.js';
export { DIRECTORY_NAMESPACE, OPEN_EMIT, SERVER_EMIT, VIEW_EMIT } from './domain/viewRelay.js';
export type { DirectoryEntry } from './domain/viewRelay.js';
/** The units of an app's logic in run order, each with the paths it reads and writes; for an editor that shows who uses a path */
export { logicRunOrder } from '@punyts/stateui-app/core';
export type { LogicDocument, LogicUnitPlace } from '@punyts/stateui-app/core';
/** Storage other than files (a database): the ports a workspace's storage implements and the rules it shares with the files */

export type { InstallStartersOptions, SeedParts } from './config/seeds.js';
export type { ServicesNode, ServicesStorage } from './config/createServices.js';
/** A server procedure Full-mode logic calls by name, and where the call comes from */
export type { AppProcedure, AppProcedureContext } from './infrastructure/sync/AppCalls.js';
export { catalogFor } from './infrastructure/sync/AppAuthorities.js';
export type { InstanceCatalog, LogicInstance } from './infrastructure/sync/AppAuthorities.js';
export type { SharedData, SharedDataListener } from './infrastructure/sync/ExternalReads.js';
/** Search the component catalog by meaning: the port a server with embeddings implements */
export type { CatalogKind, CatalogMeaning, CatalogMeanings, CatalogText } from './application/ports/CatalogMeanings.js';
export { PART_ID_PROBLEM, PART_ID_TAKEN, PartsUnavailableError } from './application/ports/UiPartRepository.js';
export type {
    CreateUiPartInput,
    CreateUiPartResult,
    CreateUiPartsResult,
    UiPartDeleteResult,
    UiPartInvalid,
    UiPartRenameResult,
    UiPartRepository,
    UiPartRewrite,
    UiPartRewritten,
    UiPartSummary,
    UiPartWriteResult
} from './application/ports/UiPartRepository.js';
export type { InstanceDiff, InstanceRead, InstanceWriteFence, PersonDataset, UiInstanceRepository, WholeInstance } from './application/ports/UiInstanceRepository.js';
export type { InstancePlacement } from './application/ports/InstancePlacement.js';
export type { ReleasedBodies, ReleasedBody, ReleasedEntry, ReleasedFilter, ReleasedRef } from './application/ports/ReleasedBodies.js';
export { MemoryReleasedBodies } from './infrastructure/storage/releasedBodyStores.js';
export type { AppFolderStore } from './application/ports/AppFolderStore.js';
export type { UiErrorLog } from './application/ports/UiErrorLog.js';
export type { UiViewLoad } from './application/ports/UiPreviewLog.js';
export type { UiBuildError } from './domain/UiBuildError.js';
export { MAX_PREVIEW_ERRORS } from './domain/limits.js';
export { createUiPart, isPartBody, isPartKind, PART_BODY_PROBLEM, partInputProblem, partNameProblem, renameUiPart, reviseUiPart } from './domain/UiPart.js';
export type { UiPart, UiPartBodies } from './domain/UiPart.js';
export { PART_KINDS } from './domain/partName.js';
export type { PartKind } from './domain/partName.js';
export { isRevisionCurrent } from './domain/revision.js';
export { isAppId } from './infrastructure/storage/PartFolders.js';
export { NamespaceUiInstanceRepository } from './infrastructure/storage/NamespaceUiInstanceRepository.js';
export type { InstanceNamespaceStore } from './infrastructure/storage/NamespaceUiInstanceRepository.js';
export { diffInstance } from '@punyts/stateui-app/core';
/** Statenet addresses: `<ownerId>/<appId>/<scope>` */
export { datasetOfAddress, datasetStateAddress, formatAddress, instanceOfAddress, isPartAddress, OWNER_IDS, PART_KEYS, parseAddress, partIndexAddress, partStateAddress, STATE_KEYS, userStateAddress } from './domain/StateAddress.js';
export { RECORDS_PATH } from './infrastructure/sync/DatasetNamespaces.js';
export type { DatasetRecordsListener, DatasetRequestList, DatasetSessions } from './infrastructure/sync/DatasetSessions.js';
export type { OwnerNames, StateAddress, StateBranch } from './domain/StateAddress.js';
