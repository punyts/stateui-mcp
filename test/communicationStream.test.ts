import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { cloneJson, createLogicEngine, instantiateModule, readModule } from '@punyts/stateui-app/core';
import type { JsonObject, JsonValue, LogicHost, LogicWrite } from '@punyts/stateui-app/core';
import { describe, expect, it } from 'vitest';

const steps = (path: string): string[] => path.slice(2).split('.');

/** The library's stream module, as the build released it, over state held in memory; write() is a person or the authority writing */
async function stream(): Promise<{ state: JsonObject; write: (path: string, value: JsonValue) => void; at: (path: string) => JsonValue | undefined }> {
    const part = JSON.parse(await readFile(join(seedDirOf(SEED_OWNERS.library), 'logic', 'common.communication.stream.json'), 'utf8')) as JsonObject;
    // The seed stamps the part and its release; the module is the rest
    const { '@part': _part, '@version': _version, ...module } = part;
    const read = readModule(module);
    if (read.module === undefined) throw new Error(JSON.stringify(read.errors));
    const { logic, errors } = instantiateModule(read.module, {}, { name: 'stream' });
    if (errors.length > 0) throw new Error(JSON.stringify(errors));
    const state: JsonObject = { data: { conversations: {}, threads: {}, messages: {}, reads: {}, members: {} }, work: {}, runtime: { me: { owner: '7', party: 'p-ana', name: 'Ana', workspace: '9', role: 'member' } } };
    const failures: string[] = [];
    const at = (path: string): JsonValue | undefined => {
        let value: JsonValue | undefined = state;
        for (const step of steps(path)) value = value !== null && typeof value === 'object' && !Array.isArray(value) ? value[step] : undefined;
        return value;
    };
    const put = (path: string, value: JsonValue | undefined): void => {
        const parts = steps(path);
        let node = state;
        for (const step of parts.slice(0, -1)) {
            if (node[step] === null || typeof node[step] !== 'object') node[step] = {};
            node = node[step] as JsonObject;
        }
        const last = parts[parts.length - 1] as string;
        if (value === undefined) delete node[last];
        else node[last] = cloneJson(value);
    };
    const host: LogicHost = {
        get: at,
        commit: (writes: readonly LogicWrite[]) => {
            for (const write of writes) put(write.path, write.value);
        },
        failed: (failure) => {
            failures.push(JSON.stringify(failure).slice(0, 300));
        }
    };
    const engine = createLogicEngine(logic, host);
    engine.start();
    const write = (path: string, value: JsonValue): void => {
        const fields = value !== null && typeof value === 'object' && !Array.isArray(value)
            ? Object.entries(value).map(([field, item]) => ({ path: `${path}.${field}`, value: item }))
            : [{ path, value }];
        // A change carries the value it replaced, as the host's changes do
        const changes = fields.map((change) => {
            const previous = at(change.path);
            return previous === undefined ? change : { ...change, previous: cloneJson(previous) };
        });
        put(path, value);
        engine.changes(changes);
        if (failures.length > 0) throw new Error(failures.join('\n'));
    };
    return { state, write, at };
}

describe('The library communication stream', () => {
    it('should give a new conversation its main thread', async () => {
        // Arrange
        const run = await stream();

        // Act
        run.write('$.data.conversations.general', { kind: 'room', name: 'general' });

        // Assert
        expect(run.at('$.data.threads.general-main')).toMatchObject({ conversation: 'general', kind: 'main', subject: 'general', count: 0 });
    });

    it('should keep the thread and conversation of a new message up to date', async () => {
        // Arrange
        const run = await stream();
        run.write('$.data.conversations.general', { kind: 'room', name: 'general' });

        // Act
        run.write('$.data.messages.m1', { thread: 'general-main', body: 'Morning all', sentAt: '2026-12-31T09:00:00Z' });
        run.write('$.data.messages.m2', { thread: 'general-main', body: 'Hello', sentAt: '2026-12-31T09:01:00Z' });

        // Assert
        expect(run.at('$.data.messages.m1.conversation')).toBe('general');
        expect(run.at('$.data.threads.general-main')).toMatchObject({ count: 2, lastText: 'Hello', lastAt: '2026-12-31T09:01:00Z' });
        expect(run.at('$.data.conversations.general.lastAt')).toBe('2026-12-31T09:01:00Z');
    });

    it('should mark an edit and empty a deleted message', async () => {
        // Arrange
        const run = await stream();
        run.write('$.data.conversations.general', { kind: 'room', name: 'general' });
        run.write('$.data.messages.m1', { thread: 'general-main', body: 'Helo', sentAt: '2026-12-31T09:00:00Z' });
        run.write('$.data.messages.m2', { thread: 'general-main', body: 'Oops', sentAt: '2026-12-31T09:01:00Z' });

        // Act
        run.write('$.data.messages.m1.body', 'Hello');
        run.write('$.data.messages.m2.deleted', true);

        // Assert
        expect(typeof run.at('$.data.messages.m1.editedAt')).toBe('string');
        expect(run.at('$.data.messages.m2.body')).toBe('');
        expect(run.at('$.data.messages.m2.editedAt')).toBeUndefined();
    });

    it('should open a conversation on its main thread, join it, list its topics and messages, and count what is unread', async () => {
        // Arrange
        const run = await stream();
        run.write('$.data.conversations.general', { kind: 'room', name: 'general' });
        run.write('$.data.conversations.random', { kind: 'room', name: 'random' });
        run.write('$.data.threads.launch', { conversation: 'general', kind: 'topic', subject: 'Launch', count: 0 });
        run.write('$.data.messages.m1', { thread: 'general-main', body: 'Morning all', sentAt: '2026-12-31T09:00:00Z' });
        run.write('$.data.messages.m2', { thread: 'launch', body: 'Ready?', sentAt: '2026-12-31T09:01:00Z' });
        run.write('$.data.messages.m3', { thread: 'random-main', body: 'Lunch?', sentAt: '2026-12-31T09:02:00Z' });

        // Act
        run.write('$.work.inbox.conversation', 'general');

        // Assert
        expect(run.at('$.work.inbox.thread')).toBe('general-main');
        expect(run.at('$.data.members.general-p-ana')).toEqual({ conversation: 'general', party: 'p-ana', name: 'Ana', role: 'member' });
        expect(Object.values(run.at('$.work.inbox.threads.records') as JsonObject).map((thread) => (thread as JsonObject)['subject'])).toEqual(['Launch']);
        expect(Object.values(run.at('$.work.inbox.messages.records') as JsonObject).map((message) => (message as JsonObject)['body'])).toEqual(['Morning all']);
        expect(run.at('$.data.reads.general-main')).toMatchObject({ conversation: 'general', seen: 1 });
        expect(run.at('$.work.inbox.unread.general')).toBe(1);
        expect(run.at('$.work.inbox.unread.random')).toBe(1);
        expect(run.at('$.work.inbox.unreadAll')).toBe(2);
    });

    it('should keep the open thread read as messages arrive', async () => {
        // Arrange
        const run = await stream();
        run.write('$.data.conversations.general', { kind: 'room', name: 'general' });
        run.write('$.work.inbox.conversation', 'general');

        // Act
        run.write('$.data.messages.m1', { thread: 'general-main', body: 'Morning all', sentAt: '2026-12-31T09:00:00Z' });

        // Assert
        expect(Object.values(run.at('$.work.inbox.messages.records') as JsonObject)).toHaveLength(1);
        expect(run.at('$.data.reads.general-main.seen')).toBe(1);
        expect(run.at('$.work.inbox.unread.general')).toBe(0);
    });
});
