import { AppAuthorities, AppWake, AuthorityInstanceStates, createStatenetParts, createStateUiAdapters, FileUiInstanceRepository, IndexedUiPartRepository, JobRunner, KeyedLock, MemoryJobStore, PartFolders, WritePart } from '@punyts/statenet/stateui';
import type { JobInstance, StatenetParts, UiPartBodies, WakeFireResult } from '@punyts/statenet/stateui';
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
        const runner = new JobRunner({ store, wake: second.wake, report: QUIET, now: () => clock.now });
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

describe('JobRunner', () => {
    const INSTANCE: JobInstance = { workspaceId: OWNER, appId: 'app-1', person: OWNER };

    function runnerWith(outcome: WakeFireResult) {
        const clock = { now: Date.parse('2027-01-04T08:00:00Z') };
        const store = new MemoryJobStore(() => clock.now);
        const wake = { fire: vi.fn(async () => outcome), record: vi.fn(async () => undefined) };
        const runner = new JobRunner({ store, wake, report: QUIET, now: () => clock.now, maxAttempts: 3, backoffMs: 1000 });
        return { clock, store, wake, runner };
    }

    it('should try a failing run again with a doubling backoff and the same run key, then fail it and record job.failed', async () => {
        // Arrange
        const { clock, store, wake, runner } = runnerWith('failed');
        await store.set(INSTANCE, { id: 'rule:remind#0', kind: 'at', due: clock.now, spec: `at:${clock.now}` });

        // Act
        const dues: number[] = [];
        for (let i = 0; i < 3; i += 1) {
            await runner.tick();
            const [job] = await store.list(INSTANCE);
            dues.push((job?.due ?? 0) - clock.now);
            clock.now = job?.due ?? clock.now;
        }
        const [job] = await store.list(INSTANCE);

        // Assert
        expect(dues.slice(0, 2)).toEqual([1000, 2000]);
        expect(job).toMatchObject({ status: 'failed', attempts: 3, reason: 'the logic failed' });
        expect(new Set(wake.fire.mock.calls.map((call) => (call as unknown[])[2]))).toEqual(new Set([`rule:remind#0/${Date.parse('2027-01-04T08:00:00Z')}`]));
        expect(wake.record).toHaveBeenCalledWith(INSTANCE, 'job.failed', expect.objectContaining({ job: 'rule:remind#0', kind: 'at', attempts: 3 }));
    });

    it('should move an every job on to its next time, and remove a job the logic no longer has', async () => {
        // Arrange
        const every = runnerWith('fired');
        await every.store.set(INSTANCE, { id: 'rule:digest#0', kind: 'every', every: '0 9 * * *', due: every.clock.now, spec: 'every:0 9 * * *' });
        const gone = runnerWith('unknown');
        await gone.store.set(INSTANCE, { id: 'rule:gone#0', kind: 'at', due: gone.clock.now, spec: 'at:0' });

        // Act
        await every.runner.tick();
        await gone.runner.tick();
        const [digest] = await every.store.list(INSTANCE);

        // Assert
        expect(digest).toMatchObject({ status: 'pending', due: Date.parse('2027-01-04T09:00:00Z'), runDue: Date.parse('2027-01-04T09:00:00Z') });
        expect(await gone.store.list(INSTANCE)).toEqual([]);
    });
});
