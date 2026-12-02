import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { createAuthorityUpstream, createMemoryOwnershipStore, createRelay } from '@punyts/state-sync/authority';
import type { Access, Authority, EpochStorage, GrantContext, OwnerNode, RequestOptions, Upstream } from '@punyts/state-sync/authority';
import type { TokenDevice } from '@punyts/state-sync';
import { createFileEpochStorage, createLocalNode, createLocalOwnershipStore, SEED_OWNERS } from '@punyts/statenet';
import type { LocalNode } from '@punyts/statenet';
import type { InstancePlacement } from '../application/ports/InstancePlacement.js';
import type { CatalogMeanings } from '../application/ports/CatalogMeanings.js';
import { COMPONENT_FUNCTIONS, CORE_ICON_NAMES } from '@punyts/stateui-components';
import type { InstanceCatalog } from '../infrastructure/sync/AppAuthorities.js';
import type { FunctionEntry } from '@punyts/stateui-app/core';
import { IndexedUiPartRepository } from '../application/IndexedUiPartRepository.js';
import type { CategoryIndexEntry } from '../application/ports/ComponentCatalog.js';
import type { ThemePresetSummary } from '../application/ports/PatternCatalog.js';
import type { UseCaseReport } from '../application/ports/UseCaseReport.js';
import type { UiPartRepository } from '../application/ports/UiPartRepository.js';
import type { Seed, SeedInstall } from '@punyts/statenet';
import type { PartKind } from '../domain/partName.js';
import { createStateUiAdapters } from './createStateUiAdapters.js';
import { createUiBuilderUseCases } from './createUiBuilder.js';
import { createStatenetParts } from './statenetParts.js';
import type { UiBuilderUseCases } from './createUiBuilder.js';
import { BrowserPreview } from '../infrastructure/preview/BrowserPreview.js';
import type { PreviewBrowser } from '../infrastructure/preview/BrowserPreview.js';
import type { PageSource } from '../infrastructure/preview/SharedChromium.js';
import { InstanceViews } from '../infrastructure/preview/InstanceViews.js';
import { LivePreviewLog } from '../infrastructure/preview/LivePreviewLog.js';
import { LiveViews } from '../infrastructure/preview/LiveViews.js';
import { PreviewHub } from '../infrastructure/preview/PreviewHub.js';
import { FileUiInstanceRepository } from '../infrastructure/storage/FileUiInstanceRepository.js';
import { DatasetNamespaces } from '../infrastructure/sync/DatasetNamespaces.js';
import { StreamAdmissions } from '../infrastructure/sync/streamGuard.js';
import { PartNamespaces } from '../infrastructure/statenet/PartNamespaces.js';
import { FileReleasedBodies } from '../infrastructure/storage/releasedBodyStores.js';
import { LIBRARY_ADDRESS_OWNER, LibraryReleases } from '../application/LibraryReleases.js';
import type { ReleasedBodies } from '../application/ports/ReleasedBodies.js';
import { LIBRARY_OWNER_ID } from './seeds.js';
import { partNodeOf } from '../infrastructure/statenet/partNode.js';
import { StatenetPartRepository } from '../infrastructure/statenet/StatenetPartRepository.js';
import { PartFolders } from '../infrastructure/storage/PartFolders.js';
import { FileUiErrorLog } from '../infrastructure/storage/FileUiErrorLog.js';
import type { AppStored } from '../infrastructure/storage/FileUiErrorLog.js';
import { FsAppFolderStore } from '../infrastructure/storage/FsAppFolderStore.js';
import { StreamEdge } from '../infrastructure/http/StreamEdge.js';
import { StreamCollection } from '../infrastructure/statenet/StreamCollection.js';
import type { StreamStates } from '../infrastructure/statenet/StreamCollection.js';
import { createFileStreamStore } from '@punyts/statenet';
import type { StreamStore } from '@punyts/statenet';
import { jsonStatesUnder } from '../infrastructure/storage/jsonStatesUnder.js';
import { KeyedLock } from '../infrastructure/storage/KeyedLock.js';
import { DEMO_PROCEDURES } from './demoProcedures.js';
import { instanceOfAddress, OWNER_IDS } from '../domain/StateAddress.js';
import { testPersonOf } from '../domain/InstanceKey.js';
import type { OwnerNames } from '../domain/StateAddress.js';
import { ExternalReads } from '../infrastructure/sync/ExternalReads.js';
import type { SharedData } from '../infrastructure/sync/ExternalReads.js';
import { AppAuthorities } from '../infrastructure/sync/AppAuthorities.js';
import { AuthorityInstanceStates } from '../infrastructure/sync/AuthorityInstanceStates.js';
import type { OwnerLocale } from '@punyts/stateui-app/core';
import { DatasetHub } from '../infrastructure/sync/DatasetHub.js';
import { DatasetModels } from '../infrastructure/sync/DatasetModels.js';
import { DatasetSessions } from '../infrastructure/sync/DatasetSessions.js';
import { DatasetSession } from '../infrastructure/sync/DatasetSession.js';
import type { NamespaceConnect } from '../infrastructure/sync/DatasetSession.js';
import type { AppCalls, AppProcedure } from '../infrastructure/sync/AppCalls.js';
import type { AppEffects } from '../infrastructure/sync/AppEffects.js';
import type { AppLogicLimits } from '../infrastructure/sync/AppLogic.js';
import type { ToolCallLog } from '../application/ports/ToolCallLog.js';
import type { AppFolderStore } from '../application/ports/AppFolderStore.js';
import type { UiErrorLog } from '../application/ports/UiErrorLog.js';
import type { UiInstanceRepository } from '../application/ports/UiInstanceRepository.js';

export interface ServicesOptions {
    /** Where the parts, instances and app files live, as files; give this or `storage` */
    readonly dataDir?: string;
    /** The storage of the owner's namespaces, instances and files, such as a database's, in place of the files in `dataDir` */
    readonly storage?: ServicesStorage;
    /**
     * The owner node the parts and datasets are ordered by, with token devices connected to its write tokens (a server
     * on the statenet mesh). Absent, the services run a node of their own in this process over `storage.namespaces`, so
     * a part write goes the same way
     */
    readonly statenet?: ServicesNode;
    /**
     * The agent acting through these services at the moment, read at each part write and token: its id is the actor
     * of the changes (statenet-write-token.md, "As built: the actor"). Absent, or answering undefined, the owner acts
     */
    readonly agent?: () => string | undefined;
    readonly report: UseCaseReport;
    /**
     * The origin of the server that serves the view pages at `/apps/<id>` (`startHttpServer`). A function, because
     * the port may be chosen when the server starts. Unused with `viewPage`
     */
    readonly origin: () => string;
    /** The page of an app's live view, when it is not `<origin>/apps/<id>`: the statenet view page that Vite or a CDN serves */
    readonly viewPage?: (appId: string) => string;
    /** Replaces the Playwright browser, for tests */
    readonly browser?: PreviewBrowser;
    /** Extra arguments for the headless Chromium, for tests (none by default; ignored with `browser` and `pages`) */
    readonly browserArgs?: readonly string[];
    /** Where the headless pages come from, such as a context of a `SharedChromium`; default a Chromium of the workspace's own */
    readonly pages?: PageSource;
    /** The key that encrypts `$.server` at rest */
    readonly serverKey?: Uint8Array;
    /** The server procedures Full-mode logic `call`s by name, beside the demo seed's (`DEMO_PROCEDURES`); other names wait for the agent */
    readonly procedures?: Readonly<Record<string, AppProcedure>>;
    /**
     * The catalogs of the functions logic and expressions run by path. The operator chooses them: the host's own under
     * `$.functions.host`. The components' own catalog (`COMPONENT_FUNCTIONS`) is always installed before them. The
     * validator checks apps against their entries and the guide lists them
     */
    readonly functions?: readonly InstanceCatalog[];
    /** A file that gets one JSON line per tool call; absent: no log */
    readonly toolLog?: string;
    /** The id of the local owner, whose own instances are stored under it; default `LOCAL_OWNER_ID` */
    readonly ownerId?: string;
    /** Whether logic `call`s and effects the server has no function for wait for the agent's answer; default true (`AppLogicOptions.agentAnswers`) */
    readonly agentAnswers?: boolean;
    /** Bounds on each instance's logic, for a server that runs logic other people wrote */
    readonly logicLimits?: AppLogicLimits;
    /** Ranks the library by meaning for the catalog searches the keyword index marks weak; none: keywords only */
    readonly catalogMeanings?: CatalogMeanings;
    /**
     * Where instances are ordered when several servers share the storage (`@punyts/statenet`'s owner mesh): absent, every
     * instance runs in this process
     */
    readonly placement?: InstancePlacement;
    /**
     * The names owners go by in the addresses of their state (docs/design/statenet-network.md, "`$` is the owner"):
     * their numbers, where a statenet issues them. By default an owner goes by its id
     */
    readonly owners?: OwnerNames;
    /** Datasets other owners shared with this owner, read by `uses.external` aliases that name one */
    readonly sharedData?: SharedData;
    /**
     * Who may write the owner's datasets (docs/design/statenet-requests.md, R3b): each dataset's authority checks a
     * session's access with `context`, and an instance's binding connects as `accessFor` its person. Absent, sessions
     * are not checked
     */
    readonly datasetAccess?: DatasetAccess;
    /**
     * The locale of the owner (docs/design/magnetic-boards.md, Locale in layers): its languages and the texts several of
     * its apps show, laid under each app's own translations when an instance starts (`applyOwnerLocale`). Absent, an
     * app runs with its own translations only
     */
    readonly ownerLocale?: () => Promise<OwnerLocale | undefined>;
}

/** An owner node as the services use it, and the way its write tokens are taken */
export interface ServicesNode {
    readonly node: Pick<OwnerNode, 'claim' | 'authorityOf' | 'write'>;
    /** A token device of `subject` (an owner's name), and of `agent` acting for it, connected to the node's write tokens */
    device(subject: string, agent?: string): Promise<TokenDevice>;
}

/** The access an app server gives its datasets' sessions */
export interface DatasetAccess {
    /** The grants' keys, the clock and revocations, read at each change */
    context(): GrantContext;
    /** The access of the person an instance acts for (the owner's id for the owner) to one dataset of the owner */
    accessFor(person: string, dataset: string): Promise<Access>;
    /** Requests of people who may request and not write */
    readonly requests?: RequestOptions;
}

/** The one owner of a local server: the owner of the parts and, as the person of its own instances, their one user */
export const LOCAL_OWNER_ID = '00000000-0000-4000-8000-000000000001';

/** Everything the transports need: the use cases, the live views and the browser */
export interface Services {
    readonly useCases: UiBuilderUseCases;
    /** The owner's parts, for a server that copies an app between owners (`copyAppParts`) or installs seeds */
    readonly parts: UiPartRepository & Pick<IndexedUiPartRepository, 'installSeed'>;
    readonly hub: PreviewHub;
    /** The sync authority of each running instance: the views connect to it, the tools write through it */
    readonly authorities: AppAuthorities;
    /** The calls of Full-mode logic that wait for the agent's answer */
    readonly calls: AppCalls;
    /** The effects of Full-mode logic that wait for the agent's answer */
    readonly effects: AppEffects;
    readonly liveViews: LiveViews;
    /** The views of the owner's apps (parts): the assembled app and its instance's authority */
    readonly instanceViews: InstanceViews;
    /** The owner's stored media: the stream store, the edge that reads and uploads by record path, and the collection */
    readonly streams: Pick<ServicesStorage['streams'], 'store'>;
    readonly streamEdge: StreamEdge;
    readonly streamCollection: StreamCollection;
    /**
     * The authority of the namespace at an address of this owner (an instance at `<person>/instance/<appId>`, a part at
     * `<owner>/<key>/<name>`, the part index), started here under `epoch`: for the owner node when this server takes the
     * namespace. Undefined when it is none of this owner's
     */
    hostInstance(address: string, epoch: number): Promise<Authority | undefined>;
    /** Stops the namespace at an address here: the owner node let it go */
    releaseInstance(address: string): Promise<void>;
    /**
     * A part another server on the same storage changed: the usage index, the open views, the running instances and the
     * shared datasets catch up as for a change made here. `resync`: changes may have been missed
     */
    partChangedElsewhere(kind: PartKind, name: string): Promise<void>;
    resyncParts(): void;
    /** The catalog's category index, for the server instructions */
    readonly categoryIndex: readonly CategoryIndexEntry[];
    /** The library's theme preset names, for the server instructions */
    readonly presets: readonly ThemePresetSummary[];
    /** The operator's functions, which the guide lists */
    readonly functions: readonly FunctionEntry[];
    readonly browser: PreviewBrowser;
    readonly report: UseCaseReport;
    readonly viewUrl: (appId: string) => string;
    /** Tells of every part change that succeeded (create, write, rename, delete); returns the function that stops it */
    readonly onPartChange: IndexedUiPartRepository['onChange'];
    /** Records every tool call, when `toolLog` is set */
    readonly toolCallLog?: ToolCallLog;
    /** The pending requests of the owner's datasets, listed and decided as a given person (R3c) */
    readonly datasetSessions: DatasetSessions;
    /**
     * Installs a seed into another owner of the same storage, a seed owner (docs/design/statenet-seed.md: the library,
     * owner 4), through a node of that owner's own for the install, as `parts.installSeed` does for this owner, as the
     * seed's own owner (`update`): a first install, or a replace of the namespaces that differ from the seed. Only a
     * server that orders its namespaces itself (no `statenet` passed) has it
     */
    readonly installSeedOwner?: (ownerId: string, load: () => Promise<Seed>) => Promise<SeedInstall>;
}

/**
 * Where a workspace keeps what the server stores, for a server that does not keep it in files: every adapter is the
 * owner's only, so none of them takes an owner from its caller
 */
export interface ServicesStorage {
    /**
     * Where the owner's namespaces are saved under their epochs: each part at `<owner>/<key>/<name>` (a dataset with its
     * records) and the part index. A token's batch over several of them is saved with `saveBatch`
     */
    readonly namespaces: EpochStorage & {
        remove?(address: string, epoch?: number): Promise<void>;
        epochOf?(address: string): Promise<number>;
        /** The addresses saved under a prefix: the part index is rebuilt from them */
        addresses?(prefix: string): Promise<readonly string[]>;
        /** Lets the storage go once the services closed, such as the data folder's lock */
        close?(): void;
    };
    /** The instances and person datasets of one person of the owner's apps */
    instances(person: string): UiInstanceRepository;
    /**
     * The owner's stream store (docs/design/statenet-media.md, "Stored media are streams") and every stored state that
     * can hold a stream record, which the collection counts references in
     */
    readonly streams: StreamStates & { readonly store: StreamStore };
    readonly errorLog: UiErrorLog;
    readonly appFolders: AppFolderStore;
    /**
     * The bodies of released versions, of this owner and of the seed owners beside it (docs/design/statenet-library.md,
     * "Released bodies"): the library's are read by every other owner
     */
    readonly releases: ReleasedBodies;
    /**
     * Removes every person's stored instance of an app (the people it was shared with, an org's members), called while
     * the app's instances are stopped as it is deleted. File storage keeps no other person's instance by app, so it has none
     */
    removeApp?(appId: string): Promise<void>;
}

/** The files of `dataDir` as storage */
function fileStorage(dataDir: string, ownerId: string, now: () => Date, appStored: AppStored): ServicesStorage {
    const folders = new PartFolders(dataDir);
    const lock = new KeyedLock();
    return {
        // one process orders a data folder: a second server on it is refused at start
        namespaces: createFileEpochStorage({ dataDir: join(dataDir, 'state'), lock: true }),
        instances: (person) => new FileUiInstanceRepository(folders, lock, ownerId, person),
        // every JSON file of the data folder: parts, datasets, instances and their logs, more than holds a record, never less
        streams: { store: createFileStreamStore(join(dataDir, 'streams')), states: () => jsonStatesUnder(dataDir, ['streams']) },
        errorLog: new FileUiErrorLog(folders, lock, appStored),
        appFolders: new FsAppFolderStore(folders, lock),
        releases: new FileReleasedBodies(join(dataDir, 'releases'))
    };
}

/** The composition root of the server: plain factories, no container */
export function createServices(options: ServicesOptions): Services {
    const now = (): Date => new Date();
    const ownerId = options.ownerId ?? LOCAL_OWNER_ID;
    if (options.storage === undefined && options.dataDir === undefined) throw new Error('createServices needs a dataDir or a storage');
    let partStore: StatenetPartRepository | undefined;
    const storage = options.storage ?? fileStorage(options.dataDir as string, ownerId, now, async (appId) => (await partStore?.findById('apps', appId)) !== undefined);
    const instancesOf = (person: string): UiInstanceRepository => storage.instances(person);
    const hub = new PreviewHub(now);
    // A component's functions go with the component: they are installed whenever the components are
    const catalogs: readonly InstanceCatalog[] = [COMPONENT_FUNCTIONS, ...(options.functions ?? [])];
    const { validator, catalog, patterns, library, functions, toolCallLog } = createStateUiAdapters({
        report: options.report,
        ...(options.toolLog !== undefined && { toolLog: options.toolLog }),
        functions: catalogs
    });
    const owners = options.owners ?? OWNER_IDS;
    /**
     * The owner's parts are state (docs/design/statenet-patterns.md, "Where parts are kept"): a namespace each, ordered
     * by the owner's node, and the index the node derives from them. A dataset is the part with its records, checked
     * against its model by its authority (docs/design/statenet-requests.md, R3a, R3b)
     */
    const partNamespaces = new PartNamespaces(storage.namespaces, ownerId, owners, now, storage.releases);
    // every owner but the library reads the library's releases: links resolve to them, and ui_version takes them
    const libraryReleases = ownerId === LIBRARY_OWNER_ID ? undefined : new LibraryReleases(storage.releases, LIBRARY_OWNER_ID);
    const models = new DatasetModels({ findByName: (kind, name) => (partStore as StatenetPartRepository).findByName(kind, name) });
    const access = options.datasetAccess;
    // the records the upload edge writes, let through by the stream guards of instances and datasets
    const streamAdmissions = new StreamAdmissions();
    const datasetNamespaces = new DatasetNamespaces(storage.namespaces, ownerId, {
        owners,
        streamAdmissions,
        models,
        parts: partNamespaces,
        ...(access !== undefined && { context: () => access.context() }),
        ...(access?.requests !== undefined && { requests: access.requests })
    });
    let instanceHost: ((address: string) => Promise<Authority | undefined>) | undefined;
    let instanceRelease: ((address: string) => Promise<void>) | undefined;
    const hostNamespace = async (address: string, epoch: number): Promise<Authority | undefined> => {
        if (datasetNamespaces.datasetAt(address) !== undefined) return datasetNamespaces.hosted(address, epoch);
        if (partNamespaces.holds(address)) return partNamespaces.hosted(address, epoch);
        return instanceHost?.(address);
    };
    const releaseNamespace = async (address: string): Promise<void> => {
        if (datasetNamespaces.datasetAt(address) !== undefined) return datasetNamespaces.release(address);
        if (partNamespaces.holds(address)) return partNamespaces.release(address);
        return instanceRelease?.(address);
    };
    // Without a node of the statenet, the services order the owner's namespaces with one of their own
    const namespaceEpochs = storage.namespaces.epochOf?.bind(storage.namespaces);
    const local: LocalNode | undefined = options.statenet === undefined
        ? createLocalNode({
              storage: storage.namespaces,
              host: {
                  authority: async (address, epoch) => {
                      const authority = await hostNamespace(address, epoch);
                      if (authority === undefined) throw new Error('No such namespace here');
                      return authority;
                  },
                  release: releaseNamespace
              },
              ownership: namespaceEpochs === undefined ? createMemoryOwnershipStore() : createLocalOwnershipStore(namespaceEpochs)
          })
        : undefined;
    const statenet: ServicesNode = options.statenet ?? { node: (local as LocalNode).node, device: (subject, agent) => (local as LocalNode).device(subject, agent) };
    const ownerName = owners.of(ownerId);
    const partNode = partNodeOf(statenet.node, (agent) => statenet.device(ownerName, agent), ownerName, options.agent);
    partNamespaces.use(partNode);
    datasetNamespaces.use(partNode);
    partStore = new StatenetPartRepository(partNode, partNamespaces, ownerId, { newId: randomUUID, now, owners, models, releases: storage.releases, ...(libraryReleases !== undefined && { links: libraryReleases }) });
    const parts = new IndexedUiPartRepository(partStore, partStore);
    models.watch((listener) => parts.onChange(listener));
    /** A session with a dataset's namespace, here or tunnelled to the server that holds it */
    const connectDataset: NamespaceConnect = async (address, connection, as) => {
        const here = (): Promise<Authority> => partNode.authority(address);
        return options.placement === undefined ? (await here()).connect(connection, as) : options.placement.connect(address, ownerId, connection, as, here);
    };
    // Instances bound to one shared dataset see each other's changes (Full mode), each as the person it acts for
    const datasets = new DatasetHub(
        models,
        async (name) => (await parts.findByName('data', name)) !== undefined,
        async (person, name, handlers) =>
            new DatasetSession({
                address: datasetNamespaces.address(name),
                access: async () => access?.accessFor(person, name),
                connect: connectDataset,
                ...handlers
            }),
        options.report
    );
    const authorities = new AppAuthorities(
        (appId, name, value, viewId) => {
            hub.recordEvent(appId, viewId, name, value);
            hub.touch(appId, viewId);
        },
        options.serverKey,
        {
            library,
            report: options.report,
            // the demo seed's procedures under the host's own, which win on a name both have
            procedures: { ...DEMO_PROCEDURES, ...options.procedures },
            functions: catalogs,
            ...(options.agentAnswers !== undefined && { agentAnswers: options.agentAnswers }),
            ...(options.logicLimits !== undefined && { limits: options.logicLimits })
        },
        datasets,
        streamAdmissions
    );
    authorities.onClose(() => datasets.close());
    authorities.onClosed(async () => {
        await partNamespaces.settled();
        await local?.stop();
        await datasetNamespaces.close();
        await partNamespaces.close();
        // declared below; the task runs only once the services close
        await streamCollection.close();
        storage.namespaces.close?.();
    });
    const instances = instancesOf(ownerId);
    /**
     * The in-process relay (docs/design/statenet-relays.md, S3): it serves the namespaces of this workspace's running
     * instances by address, a person's state of an app at `<person>/instance/<appId>`, and caches each subscribed path
     * once for every instance that reads it (`uses.external`)
     */
    let states: AuthorityInstanceStates | undefined;
    const relay: Upstream = options.placement?.upstream ?? createRelay(
        createAuthorityUpstream(async (address) => {
            const dataset = datasetNamespaces.datasetAt(address);
            if (dataset !== undefined) return (await parts.findByName('data', dataset)) === undefined ? undefined : datasetNamespaces.authority(dataset);
            const found = instanceOfAddress(address, owners);
            if (found === undefined || states === undefined) return undefined;
            const app = await parts.findById('apps', found.appId);
            if (app === undefined) return undefined;
            return states.authority(app, found.person).catch(() => undefined);
        })
    );
    const external = new ExternalReads(relay, (key, authority, writes) => authorities.receiveInstance(key, authority, writes), { owners, report: (message, fields) => options.report.info(message, fields), ...(options.sharedData !== undefined && { sharedData: options.sharedData }) });
    authorities.onClose(() => external.detachAll());
    const instanceStates = new AuthorityInstanceStates(parts, instances, authorities, ownerId, (message, fields) => options.report.info(message, fields), datasets, instancesOf, external, options.placement, owners, options.ownerLocale);
    states = instanceStates;
    instanceHost = (address) => instanceStates.hosted(address);
    instanceRelease = (address) => instanceStates.release(address);
    const previewLog = new LivePreviewLog(hub, storage.errorLog, async (appId) => (await parts.findById('apps', appId)) !== undefined);
    const useCases = createUiBuilderUseCases(
        { parts, instances: instancesOf(testPersonOf(ownerId)), ownInstances: instances, instanceStates, validator, previewLog, catalog, patterns, appFolders: storage.appFolders, ...(storage.removeApp !== undefined && { removeApp: (appId: string) => (storage.removeApp as (id: string) => Promise<void>).call(storage, appId) }), ...(options.catalogMeanings !== undefined && { meanings: options.catalogMeanings }), ...(libraryReleases !== undefined && { library: { releases: libraryReleases, addressOwners: [LIBRARY_ADDRESS_OWNER, SEED_OWNERS.library, owners.of(LIBRARY_OWNER_ID)], ownerName: owners.of(ownerId) } }) },
        { now, newId: randomUUID, report: options.report }
    );
    const viewPage = options.viewPage ?? ((appId: string) => `${options.origin()}/apps/${appId}`);
    const browser = options.browser ?? new BrowserPreview(hub, viewPage, { ...(options.browserArgs !== undefined && { launchArgs: options.browserArgs }), ...(options.pages !== undefined && { pages: options.pages }) });
    const instanceViews = new InstanceViews(parts, parts, instanceStates, catalog, CORE_ICON_NAMES, ownerId, owners.of(ownerId));
    const liveViews = new LiveViews(hub, browser, instanceViews);
    const streamCollection = new StreamCollection(storage.streams.store, owners.of(ownerId), storage.namespaces, storage.streams, options.report);
    const streamEdge = new StreamEdge(instanceViews, storage.streams.store, ownerId, owners, options.report, () => streamCollection.schedule(), streamAdmissions);
    streamCollection.schedule();
    // Every part change reaches the open views of the apps that show it
    parts.onChange((kind, name) => {
        liveViews.partChanged(kind, name).catch((error: unknown) => {
            options.report.info('Views not refreshed after a part change', { kind, name, reason: error instanceof Error ? error.message : String(error) });
        });
        // With a placement the views of an instance may all be at other servers, so its own server restarts it here
        if (options.placement !== undefined) {
            void instanceViews
                .appsShowing(kind, name)
                .then((apps) => instanceStates.refresh(apps))
                .catch((error: unknown) => options.report.info('Instances not restarted after a part change', { kind, name, reason: error instanceof Error ? error.message : String(error) }));
        }
    });
    return {
        useCases,
        parts,
        hub,
        authorities,
        calls: authorities.calls,
        effects: authorities.effects,
        liveViews,
        instanceViews,
        streams: storage.streams,
        streamEdge,
        streamCollection,
        hostInstance: hostNamespace,
        releaseInstance: releaseNamespace,
        partChangedElsewhere: (kind, name) => parts.changedElsewhere(kind, name),
        resyncParts: () => parts.resync(),
        categoryIndex: catalog.categoryIndex(),
        presets: patterns.presets().map((name) => ({ name, summary: patterns.preset(name)?.summary ?? '' })),
        functions: functions.entries(),
        browser,
        report: options.report,
        viewUrl: viewPage,
        onPartChange: (listener) => parts.onChange(listener),
        datasetSessions: new DatasetSessions(
            (name) => datasetNamespaces.address(name),
            async (name) => (await parts.findByName('data', name)) !== undefined,
            connectDataset
        ),
        ...(toolCallLog !== undefined && { toolCallLog }),
        ...(local !== undefined && {
            installSeedOwner: async (seedOwnerId: string, load: () => Promise<Seed>): Promise<SeedInstall> => {
                if (seedOwnerId === ownerId) return parts.installSeed(load, { update: true });
                const seeded = createStatenetParts({
                    ownerId: seedOwnerId,
                    owners,
                    storage: storage.namespaces,
                    releases: storage.releases,
                    now,
                    ...(namespaceEpochs !== undefined && { ownership: createLocalOwnershipStore(namespaceEpochs) })
                });
                try {
                    return await seeded.parts.installSeed(load, { update: true });
                } finally {
                    await seeded.close();
                }
            }
        })
    };
}
