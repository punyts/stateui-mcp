import { AppAuthorities, AppWake, AuthorityInstanceStates, createStatenetParts, createStateUiAdapters, FileUiInstanceRepository, IndexedUiPartRepository, KeyedLock, PartFolders, WritePart } from '@punyts/statenet/stateui';
import type { StatenetParts, UiPartBodies } from '@punyts/statenet/stateui';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadStateUiLibrary } from '../infrastructure/componentLibrary.js';

const OWNER = '00000000-0000-4000-8000-0000000000ab';
const { validator, library } = createStateUiAdapters(loadStateUiLibrary());
const QUIET = Object.freeze({ info: (): void => undefined });

const APP = {
    start: 'home',
    app: { component: 'app' },
    screens: { home: { root: { component: 'text', _text: 'Pings' } } },
    logic: {
        work: { pings: 0, last: '' },
        rules: {
            ping: {
                when: { path: '$.raised.app.event.ping' },
                do: [
                    { command: 'increment', target: '$.work.pings' },
                    { command: 'set', target: '$.work.last', value: '{{ $trigger.run }}' }
                ]
            },
            refuse: { when: { path: '$.raised.app.event.blocked' }, do: [{ command: 'reject', reason: 'not now' }] }
        }
    }
} as unknown as UiPartBodies['apps'];

let dir: string;
let folders: PartFolders;
let lock: KeyedLock;
let statenetParts: StatenetParts | undefined;
let parts: IndexedUiPartRepository;
let appId: string;

function server(): { states: AuthorityInstanceStates; authorities: AppAuthorities; wake: AppWake; retained: ReturnType<typeof vi.fn> } {
    const authorities = new AppAuthorities(() => undefined, undefined, { library, report: QUIET });
    const states = new AuthorityInstanceStates(parts, new FileUiInstanceRepository(folders, lock, OWNER), authorities, OWNER, () => undefined, undefined, (person) => new FileUiInstanceRepository(folders, lock, OWNER, person));
    const retained = vi.fn(() => () => undefined);
    const wake = new AppWake({ get: async () => ({ parts, instanceStates: states, authorities }), retain: retained });
    return { states, authorities, wake, retained };
}

beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'stateui-app-wake-'));
    folders = new PartFolders(dir);
    lock = new KeyedLock();
    statenetParts = createStatenetParts({ ownerId: OWNER });
    parts = new IndexedUiPartRepository(statenetParts.parts);
    const written = await new WritePart(parts, parts, validator, QUIET).execute({ kind: 'apps', name: 'pings', body: APP } as never);
    if (written.kind !== 'written') throw new Error(JSON.stringify(written));
    appId = (await parts.findByName('apps', 'pings'))?.id ?? '';
});

afterEach(async () => {
    await statenetParts?.close();
    await rm(dir, { recursive: true, force: true });
});

describe('AppWake', () => {
    it("should start the owner's instance, raise the event in its server logic each time, and hold the workspace while it does", async () => {
        // Arrange
        const { states, authorities, wake, retained } = server();

        // Act
        const first = await wake.raise({ workspaceId: OWNER, appId }, 'ping', { run: 'r1' });
        const second = await wake.raise({ workspaceId: OWNER, appId }, 'ping', { run: 'r1' });
        const authority = await states.authority((await parts.findById('apps', appId))!, OWNER);
        await authorities.close();

        // Assert
        expect([first, second]).toEqual([{ status: 'raised' }, { status: 'raised' }]);
        expect(authority.get('$.work.pings')).toBe(2);
        expect(authority.get('$.work.last')).toBe('r1');
        expect(retained).toHaveBeenCalledWith(OWNER);
    });

    it('should answer refused when a guard refuses the event, missing for an app the workspace lacks, and refuse a bad name', async () => {
        // Arrange
        const { authorities, wake } = server();

        // Act
        const blocked = await wake.raise({ workspaceId: OWNER, appId }, 'blocked');
        const missing = await wake.raise({ workspaceId: OWNER, appId: 'no-such-app' }, 'ping');
        const bad = await wake.raise({ workspaceId: OWNER, appId }, 'a.b').catch((error: unknown) => (error as Error).message);
        await authorities.close();

        // Assert
        expect(blocked).toEqual({ status: 'refused', reason: 'not now' });
        expect(missing).toEqual({ status: 'missing' });
        expect(bad).toContain('is not an event name');
    });
});
