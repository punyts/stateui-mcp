import { createServer } from 'node:http';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { FoundMedia, MediaEdge } from '@punyts/statenet/stateui';
import { MEDIA_ROUTE, mediaRoute } from './mediaRoute.js';

const APP = 'deb02a13-bc93-4030-a001-2d1f23bc96de';
const INIT = Buffer.from('RIFF....');
const SEGMENT = Buffer.from('WAVEfmt bark');
const BYTES = Buffer.concat([INIT, SEGMENT]);
const TAG = 'a'.repeat(64);

/** An edge that holds one audio record at `data/rex/bark` of the app's instance, in two pieces */
function fakeEdge(): MediaEdge {
    const found: FoundMedia = { type: 'audio/wav', size: BYTES.length, tag: TAG, inline: true, pieces: [{ size: INIT.length, bytes: INIT }, { size: SEGMENT.length, bytes: SEGMENT }] };
    return {
        addressOf: (appId: string) => `1/instance/${appId}`,
        place: async (segments: readonly string[]) => (segments.slice(3).join('/') === 'data/rex/bark' ? { app: { id: segments[2] } } : undefined),
        read: async () => ({ kind: 'found', ...found }),
        open: async (_found: FoundMedia, range?: { start: number; end: number }) => [range === undefined ? BYTES : BYTES.subarray(range.start, range.end + 1)]
    } as unknown as MediaEdge;
}

describe('mediaRoute', () => {
    let server: Server;
    let base: string;

    beforeEach(async () => {
        const edge = fakeEdge();
        server = createServer((request, response) => {
            void mediaRoute(edge, request, response, new URL(request.url ?? '/', 'http://localhost').pathname, () => undefined);
        });
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        base = `http://127.0.0.1:${(server.address() as AddressInfo).port}${MEDIA_ROUTE}`;
    });

    afterEach(async () => {
        await new Promise<void>((resolve) => server.close(() => resolve()));
    });

    it('should send the media record at a path of the app inline, whole or as one range', async () => {
        // Act
        const whole = await fetch(`${base}${APP}/data/rex/bark`);
        const part = await fetch(`${base}${APP}/data/rex/bark`, { headers: { range: 'bytes=0-3' } });

        // Assert
        expect(whole.status).toBe(200);
        expect(whole.headers.get('content-type')).toBe('audio/wav');
        expect(whole.headers.get('content-disposition')).toBe('inline');
        expect(whole.headers.get('accept-ranges')).toBe('bytes');
        expect(whole.headers.get('etag')).toBe(`"${TAG}"`);
        expect(Buffer.from(await whole.arrayBuffer())).toEqual(BYTES);
        expect(part.status).toBe(206);
        expect(part.headers.get('content-range')).toBe(`bytes 0-3/${BYTES.length}`);
        expect(await part.text()).toBe('RIFF');
    });

    it('should answer 404 for a path that holds no media record or an app id alone', async () => {
        // Act
        const elsewhere = await fetch(`${base}${APP}/data/rex/name`);
        const bare = await fetch(`${base}${APP}`);

        // Assert
        expect(elsewhere.status).toBe(404);
        expect(bare.status).toBe(404);
    });
});
