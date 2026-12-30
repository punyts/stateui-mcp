import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { base64urlDecode, cloneJson, createLogicEngine, instantiateModule, readModule } from '@punyts/stateui-app/core';
import type { JsonObject, JsonValue, LogicEffectRequest, LogicHost, LogicWrite } from '@punyts/stateui-app/core';
import { describe, expect, it } from 'vitest';

/** What the http effect was asked: the connection, the endpoint and the params */
interface Asked {
    connection: string;
    endpoint: string;
    params: JsonObject;
}

const steps = (path: string): string[] => path.slice(2).split('.');

/**
 * The library's communication module, as the build released it, over state held in memory: the http effect answers
 * from `answer`, and each call it was asked is kept
 */
async function communication(data: JsonObject, answer: (asked: Asked) => JsonValue): Promise<{ state: JsonObject; asked: Asked[]; settled: () => Promise<void> }> {
    const part = JSON.parse(await readFile(join(seedDirOf(SEED_OWNERS.library), 'logic', 'common.communication.logic.json'), 'utf8')) as JsonObject;
    // The seed stamps the part and its release; the module is the rest
    const { '@part': _part, '@version': _version, ...module } = part;
    const read = readModule(module);
    if (read.module === undefined) throw new Error(JSON.stringify(read.errors));
    const { logic, errors } = instantiateModule(read.module, { textAccount: 'AC1', textService: 'MG1' }, { name: 'communication' });
    if (errors.length > 0) throw new Error(JSON.stringify(errors));
    // The bindings start empty; the records arrive after the engine starts, as a hook, a feed or a person writes them
    const state: JsonObject = { data: Object.fromEntries(Object.keys(data).map((name) => [name, {}])), server: {} };
    const failures: string[] = [];
    const asked: Asked[] = [];
    const pending: Promise<unknown>[] = [];
    const host: LogicHost = {
        get: (path) => {
            let at: JsonValue | undefined = state;
            for (const step of steps(path)) at = at !== null && typeof at === 'object' && !Array.isArray(at) ? at[step] : undefined;
            return at;
        },
        commit: (writes: readonly LogicWrite[]) => {
            for (const write of writes) {
                const path = steps(write.path);
                let at = state;
                for (const step of path.slice(0, -1)) {
                    if (at[step] === null || typeof at[step] !== 'object') at[step] = {};
                    at = at[step] as JsonObject;
                }
                const last = path[path.length - 1] as string;
                if (write.value === undefined) delete at[last];
                else at[last] = cloneJson(write.value);
            }
        },
        failed: (failure) => {
            failures.push(JSON.stringify(failure).slice(0, 300));
        },
        effect: (request: LogicEffectRequest) => {
            const call = request.request as unknown as Asked;
            asked.push(cloneJson(call as unknown as JsonObject) as unknown as Asked);
            const done = Promise.resolve({ value: answer(call) });
            pending.push(done);
            return done;
        }
    };
    const engine = createLogicEngine(logic, host);
    engine.start();
    for (const [name, records] of Object.entries(data)) {
        for (const [key, record] of Object.entries(records as JsonObject)) {
            ((state['data'] as JsonObject)[name] as JsonObject)[key] = cloneJson(record);
            engine.changes(Object.entries(record as JsonObject).map(([field, value]) => ({ path: `$.data.${name}.${key}.${field}`, value })));
        }
    }
    const settled = async (): Promise<void> => {
        for (let round = 0; round < 20; round += 1) {
            const now = pending.splice(0);
            if (now.length === 0) break;
            await Promise.all(now);
            await new Promise((resolve) => setTimeout(resolve, 0));
        }
        if (failures.length > 0) throw new Error(failures.join('\n'));
    };
    return { state, asked, settled };
}

const messages = (state: JsonObject): JsonObject => (state['data'] as JsonObject)['messages'] as JsonObject;

const RAW = 'From: Dana <dana@globex.example>\r\nTo: ana@example.com\r\nSubject: Renewal\r\nDate: Mon, 21 Dec 2026 10:15:00 +0000\r\nMessage-ID: <m1@globex.example>\r\n\r\nCan we talk?\r\n';

describe('The library communication logic', () => {
    it('should send outbox messages one at a time, mail as Gmail raw and a text through Twilio, and mark them sent', async () => {
        // Arrange
        const data = {
            messages: {
                m1: { channel: 'email', direction: 'outbound', from: 'ana@example.com', to: 'dana@globex.example', subject: 'Terms', body: 'The draft.', sentAt: '2026-12-29T10:00:00Z', state: 'outbox' },
                m2: { channel: 'sms', direction: 'outbound', from: '+15550100', to: '+15550199', body: 'On my way', sentAt: '2026-12-29T10:01:00Z', state: 'outbox' }
            },
            mailChanges: {},
            textsIn: {}
        };

        // Act
        const run = await communication(data, (asked): JsonObject => (asked.connection === 'gmail' ? { id: 'g18c', thread: 't1' } : { sid: 'SM9', status: 'queued' }));
        await run.settled();

        // Assert
        expect(run.asked.map((call) => `${call.connection}.${call.endpoint}`).sort()).toEqual(['gmail.send', 'twilio-sms.send']);
        const mail = run.asked.find((call) => call.connection === 'gmail') as Asked;
        expect(base64urlDecode(mail.params['raw'] as string)).toContain('Subject: Terms');
        expect(run.asked.find((call) => call.connection === 'twilio-sms')?.params).toEqual({ account: 'AC1', service: 'MG1', to: '+15550199', body: 'On my way' });
        expect((messages(run.state)['m1'] as JsonObject)['state']).toBe('sent');
        expect((messages(run.state)['m1'] as JsonObject)['providerId']).toBe('g18c');
        expect((messages(run.state)['m2'] as JsonObject)['state']).toBe('sent');
        expect((messages(run.state)['m2'] as JsonObject)['providerId']).toBe('SM9');
    });

    it('should fetch a mailbox change and read it into an inbound message keyed by the provider id', async () => {
        // Arrange
        const raw = Buffer.from(RAW).toString('base64url');
        const data = { messages: {}, mailChanges: { h1: { messages: [{ message: { id: '18c2f', threadId: 't1' } }], state: 'new' } }, textsIn: {} };

        // Act
        const run = await communication(data, () => ({ id: '18c2f', thread: 't1', raw }));
        await run.settled();

        // Assert
        expect(run.asked).toEqual([{ connection: 'gmail', endpoint: 'message', params: { id: '18c2f' } }]);
        const message = messages(run.state)['g18c2f'] as JsonObject;
        expect(message).toMatchObject({ channel: 'email', direction: 'inbound', state: 'received', from: 'dana@globex.example', to: 'ana@example.com', subject: 'Renewal', providerId: '18c2f' });
        expect(message['body']).toContain('Can we talk?');
        expect((((run.state['data'] as JsonObject)['mailChanges'] as JsonObject)['h1'] as JsonObject)['state']).toBe('read');
    });

    it('should turn a text the inbound hook stored into an inbound message', async () => {
        // Arrange
        const data = { messages: {}, mailChanges: {}, textsIn: { SM1: { from: '+15550199', to: '+15550100', body: 'Running late' } } };

        // Act
        const run = await communication(data, () => null);
        await run.settled();

        // Assert
        expect(messages(run.state)['SM1']).toMatchObject({ channel: 'sms', direction: 'inbound', state: 'received', from: '+15550199', body: 'Running late', providerId: 'SM1' });
        expect(run.asked).toEqual([]);
    });
});
