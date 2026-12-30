import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SEED_OWNERS, seedDirOf } from '@punyts/statenet';
import { cloneJson, createLogicEngine, readLogic } from '@punyts/stateui-app/core';
import type { JsonObject, JsonValue, LogicEngine, LogicHost, LogicWrite } from '@punyts/stateui-app/core';
import { describe, expect, it } from 'vitest';

const RECORD = '$.data.onlinePayments.p1';

/** The library's online payment logic, as the build released it, over one payment record held in memory */
async function paymentLogic(record: JsonObject): Promise<{ engine: LogicEngine; get: (field: string) => JsonValue | undefined; hear: (fields: JsonObject) => void }> {
    const part = JSON.parse(await readFile(join(seedDirOf(SEED_OWNERS.library), 'logic', 'business.payment.onlinePaymentLogic.json'), 'utf8')) as { rules: JsonObject };
    const { logic, errors } = readLogic({ rules: part.rules });
    if (errors.length > 0) throw new Error(JSON.stringify(errors));
    const state: JsonObject = { data: { onlinePayments: { p1: cloneJson(record) } } };
    const fields = (): JsonObject => ((state['data'] as JsonObject)['onlinePayments'] as JsonObject)['p1'] as JsonObject;
    const host: LogicHost = {
        get: (path) => {
            let at: JsonValue | undefined = state;
            for (const step of path.slice(2).split('.')) at = at !== null && typeof at === 'object' && !Array.isArray(at) ? at[step] : undefined;
            return at;
        },
        commit: (writes: readonly LogicWrite[]) => {
            for (const write of writes) {
                const field = write.path.slice(RECORD.length + 1);
                if (write.value === undefined) delete fields()[field];
                else fields()[field] = cloneJson(write.value);
            }
        }
    };
    const engine = createLogicEngine(logic, host);
    engine.start();
    // A delivery of the provider's hook: the fields it writes, then the changes the logic hears
    const hear = (written: JsonObject): void => {
        const changes = Object.entries(written).map(([field, value]) => ({ path: `${RECORD}.${field}`, value, previous: fields()[field] }));
        Object.assign(fields(), cloneJson(written));
        engine.changes(changes.map((change) => (change.previous === undefined ? { path: change.path, value: change.value } : change)));
    };
    return { engine, get: (field) => fields()[field], hear };
}

describe('The library online payment logic', () => {
    it('should move a payment to paid once, keeping paidAt from the first time, and never back to pending', async () => {
        // Arrange
        const payment = await paymentLogic({ amount: 12.5, currency: 'eur', state: 'pending' });

        // Act
        payment.hear({ reported: 'paid' });
        const paidAt = payment.get('paidAt');
        payment.hear({ reported: 'pending' });
        payment.hear({ reported: 'paid' });
        payment.hear({ reported: 'failed' });

        // Assert
        expect(payment.get('state')).toBe('paid');
        expect(typeof paidAt).toBe('string');
        expect(payment.get('paidAt')).toBe(paidAt);
    });

    it('should move a pending payment to failed, and a failed one nowhere', async () => {
        // Arrange
        const payment = await paymentLogic({ amount: 12.5, currency: 'eur', state: 'pending' });

        // Act
        payment.hear({ reported: 'failed' });
        payment.hear({ reported: 'paid' });

        // Assert
        expect(payment.get('state')).toBe('failed');
        expect(payment.get('paidAt')).toBeUndefined();
    });

    it('should count a refund only when all of the amount is given back, also when it is heard before the payment', async () => {
        // Arrange
        const partly = await paymentLogic({ amount: 12.5, currency: 'eur', state: 'paid', paidAt: '2026-12-29T10:00:00Z' });
        const early = await paymentLogic({ amount: 12.5, currency: 'eur', state: 'pending' });

        // Act
        partly.hear({ reported: 'refunded', refunded: 5 });
        const afterPart = partly.get('state');
        partly.hear({ reported: 'refunded', refunded: 12.5 });
        early.hear({ reported: 'refunded', refunded: 12.5 });
        const beforePaid = early.get('state');
        early.hear({ reported: 'paid' });

        // Assert
        expect(afterPart).toBe('paid');
        expect(partly.get('state')).toBe('refunded');
        expect(partly.get('paidAt')).toBe('2026-12-29T10:00:00Z');
        expect(beforePaid).toBe('pending');
        expect(early.get('state')).toBe('refunded');
    });

    it('should refuse a change of the state that is not a step of the machine', async () => {
        // Arrange
        const payment = await paymentLogic({ amount: 12.5, currency: 'eur', state: 'refunded' });

        // Act
        const refusal = payment.engine.guard({ path: `${RECORD}.state`, value: 'paid', previous: 'refunded' });

        // Assert
        expect(refusal).toBeDefined();
    });
});
