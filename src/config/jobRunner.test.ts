import { AppAuthorities, AppWake, AuthorityInstanceStates, createStatenetParts, createStateUiAdapters, FileUiInstanceRepository, IndexedUiPartRepository, KeyedLock, PartFolders, WritePart } from '@punyts/statenet/stateui';
import type { StatenetParts, UiPartBodies } from '@punyts/statenet/stateui';
import { JobRunner, MemoryJobStore } from '@punyts/stateui-app/core';
import type { Clock } from '@punyts/stateui-app/core';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadStateUiLibrary } from '../infrastructure/componentLibrary.js';

const OWNER = '00000000-0000-4000-8000-0000000000ac';
const DAY = 86_400_000;
const { validator, library } = createStateUiAdapters(loadStateUiLibrary());
const QUIET = Object.freeze({ info: (): void => undefined });

const APP = {
    start: 'home',
    app: { component: 'app' },
    screens: { home: { root: { component: 'text', _text: 'Trial' } } },
    logic: {
        work: { endedBy: '' },
        machines: {
            trial: {
                state: '$.work.trial',
                initial: 'running',
                transitions: [{ from: 'running', when: { after: 2 * DAY }, do: [{ command: 'set', target: '$.work.endedBy', value: '{{ $trigger.run }}' }], to: 'ended' }]
            }
        }
    }
} as unknown as UiPartBodies['apps'];

let dir: string;
let folders: PartFolders;
let lock: KeyedLock;
let statenetParts: StatenetParts | undefined;
let parts: IndexedUiPartRepository;
let appId: string;

/** One server over the shared data folder and job store */
function server(store: MemoryJobStore): { states: AuthorityInstanceStates; authorities: AppAuthorities; wake: AppWake } {
    const authorities = new AppAuthorities(() => undefined, undefined, { library, report: QUIET, jobs: store });
    const states = new AuthorityInstanceStates(parts, new FileUiInstanceRepository(folders, lock, OWNER), authorities, OWNER, () => undefined, undefined, (person) => new FileUiInstanceRepository(folders, lock, OWNER, person));
    const wake = new AppWake({ get: async () => ({ parts, instanceStates: states, authorities }) });
    return { states, authorities, wake };
}

beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'stateui-job-runner-'));
    folders = new PartFolders(dir);
    lock = new KeyedLock();
    statenetParts = createStatenetParts({ ownerId: OWNER });
    parts = new IndexedUiPartRepository(statenetParts.parts);
    const written = await new WritePart(parts, parts, validator, QUIET).execute({ kind: 'apps', name: 'trial', body: APP } as never);
    if (written.kind !== 'written') throw new Error(JSON.stringify(written));
    appId = (await parts.findByName('apps', 'trial'))?.id ?? '';
});

afterEach(async () => {
    await statenetParts?.close();
    await rm(dir, { recursive: true, force: true });
});

describe('JobRunner over AppWake', () => {
    it('should fire a pending after job on a server started after the one that stored it stopped', async () => {
        // Arrange: the first server registers the app's jobs, then stops
        const clock = { now: Date.now() };
        const store = new MemoryJobStore(() => clock.now);
        const first = server(store);
        const registered = await first.states.scheduleJobs((await parts.findById('apps', appId))!);
        await vi.waitFor(async () => expect((await store.list({ workspaceId: OWNER, appId, person: OWNER })).length).toBe(1));
        const [pending] = await store.list({ workspaceId: OWNER, appId, person: OWNER });
        await first.authorities.close();
        const second = server(store);
        const runnerClock: Clock = { now: () => clock.now, wake: () => () => undefined };
        const runner = new JobRunner({ store, firer: second.wake, clock: runnerClock, report: QUIET });
        clock.now += 3 * DAY;

        // Act
        await runner.tick();
        const authority = await second.states.authority((await parts.findById('apps', appId))!, OWNER);
        const left = await store.list({ workspaceId: OWNER, appId, person: OWNER });
        await second.authorities.close();

        // Assert
        expect(registered).toBe(true);
        expect(pending).toMatchObject({ id: 'machine:trial#0', kind: 'after', status: 'pending' });
        expect(authority.get('$.work.trial')).toBe('ended');
        expect(authority.get('$.work.endedBy')).toBe(`machine:trial#0/${pending?.runDue}`);
        expect(left.filter((job) => job.status === 'pending')).toEqual([]);
    });
});
