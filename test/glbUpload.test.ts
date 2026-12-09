import { GLB_TYPE } from '@punyts/statenet';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FORM_ROOT, call, createApp, httpHarness, noBrowser, pathUrlOf, tempData } from './helpers.js';
import type { HttpHarness, TempData } from './helpers.js';

let data: TempData;
let harness: HttpHarness;
let appId = '';

beforeAll(async () => {
    data = await tempData();
    harness = await httpHarness(data.dir, noBrowser);
    appId = (await createApp(harness.client, 'models', FORM_ROOT)).id;
});

afterAll(async () => {
    await harness.close();
    await data.cleanup();
});

function upload(bytes: Uint8Array, name: string, claimed = '', path = '$.data.model'): Promise<Response> {
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(bytes)], { type: claimed }), name);
    return fetch(pathUrlOf(harness.server, appId, path), { method: 'POST', body: form });
}

/** A GLB 2 with one JSON chunk; the header length is the file size unless given */
function glb(options: { version?: number; length?: number } = {}): Uint8Array {
    const json = new TextEncoder().encode('{"asset":{"version":"2.0"}}  ');
    const bytes = new Uint8Array(12 + 8 + json.length);
    const view = new DataView(bytes.buffer);
    bytes.set([0x67, 0x6c, 0x54, 0x46]);
    view.setUint32(4, options.version ?? 2, true);
    view.setUint32(8, options.length ?? bytes.length, true);
    view.setUint32(12, json.length, true);
    view.setUint32(16, 0x4e4f534a, true);
    bytes.set(json, 20);
    return bytes;
}

/** The value at a state path of the owner's test run */
async function valueAt(path: string): Promise<unknown> {
    return (await call(harness.client, 'ui_state_get', { app: 'models', path })).body['value'];
}

describe('GLB uploads', () => {
    it('should store a valid GLB as a model/gltf-binary media record whose joined bytes are the file', async () => {
        // Arrange
        const bytes = glb();

        // Act
        const response = await upload(bytes, 'chair.glb', 'model/gltf-binary');
        const body = (await response.json()) as { record: { type: string; size: number; segments: Record<string, unknown> } };
        const stored = await valueAt('$.data.model');
        const joined = await harness.server.services.mediaEdge.joined(stored);

        // Assert
        expect(response.status).toBe(201);
        expect(body.record).toMatchObject({ size: bytes.length, type: GLB_TYPE });
        expect(Object.keys(body.record.segments)).toEqual(['s0']);
        expect(stored).toMatchObject({ type: GLB_TYPE, size: bytes.length });
        expect(joined === undefined ? undefined : Buffer.from(joined).equals(Buffer.from(bytes))).toBe(true);
    });

    it('should refuse a .gltf, a truncated GLB, a wrong version, HTML renamed .glb and an SVG with 415, writing nothing', async () => {
        // Arrange
        const encode = (text: string) => new TextEncoder().encode(text);
        const valid = glb();

        // Act
        const refused = [
            await upload(encode('{"asset":{"version":"2.0"},"buffers":[{"uri":"scene.bin","byteLength":4}]}'), 'scene.gltf', 'model/gltf+json', '$.data.gltf'),
            await upload(valid.subarray(0, valid.length - 4), 'cut.glb', 'model/gltf-binary', '$.data.cut'),
            await upload(glb({ version: 1 }), 'old.glb', 'model/gltf-binary', '$.data.old'),
            await upload(encode('<!doctype html><script>alert(1)</script>'), 'page.glb', 'model/gltf-binary', '$.data.page'),
            await upload(encode('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'x.svg', 'image/svg+xml', '$.data.svg')
        ];

        // Assert
        for (const response of refused) {
            expect(response.status).toBe(415);
            expect(((await response.json()) as { error: string }).error).toBe('unsupported_type');
        }
        for (const path of ['$.data.gltf', '$.data.cut', '$.data.old', '$.data.page', '$.data.svg']) expect(await valueAt(path), path).toBeUndefined();
    });
});

describe('pictures in ui_state_get', () => {
    /** A PNG of one pixel */
    const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    it('should return a stored picture at the path as an image next to its record, and no image for another value', async () => {
        // Arrange
        const response = await upload(Uint8Array.from(Buffer.from(PNG, 'base64')), 'dot.png', 'image/png', '$.data.photo');

        // Act
        const picture = await call(harness.client, 'ui_state_get', { app: 'models', path: '$.data.photo' });
        const model = await call(harness.client, 'ui_state_get', { app: 'models', path: '$.data.model' });

        // Assert
        expect(response.status).toBe(201);
        expect(picture.isError).toBe(false);
        expect(picture.body.value).toMatchObject({ type: 'image/png' });
        expect(picture.images).toEqual([{ data: PNG, mimeType: 'image/png' }]);
        expect(model.images).toEqual([]);
    });
});
