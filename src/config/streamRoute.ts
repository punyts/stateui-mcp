import type { IncomingMessage, ServerResponse } from 'node:http';
import { pipeline, Readable } from 'node:stream';
import { byteRange, COMMON_HEADERS, FILE_CSP } from '@punyts/statenet/stateui';
import type { StreamEdge } from '@punyts/statenet/stateui';

/** The prefix of the shared server's stream route: `/streams/<app>/<steps>` */
export const STREAMS_ROUTE = '/streams/';

/**
 * `GET` or `HEAD /streams/<app>/<steps>` on the shared server: the bytes of the stream record at a state path of the
 * owner's own instance of an app, as statenet's `/paths` route sends them (the record's type with `nosniff` and the
 * file policy, inline for pictures, audio and video, one byte range, the hash as the `ETag`). The statenet view page's
 * Vite server forwards its `/streams/` here, so its audio and video players have a URL of the page's origin to load;
 * the relay carries only whole files. Anything that is not a stream record of that app is `404`
 */
export async function streamRoute(edge: StreamEdge, request: IncomingMessage, response: ServerResponse, path: string, onError: (name: string) => void): Promise<void> {
    const parts = path.slice(STREAMS_ROUTE.length).split('/').filter((part) => part !== '').map((part) => decodeURIComponent(part));
    const appId = parts[0]?.toLowerCase();
    const notFound = (): void => {
        response.writeHead(404, { ...COMMON_HEADERS, 'Content-Type': 'text/plain' });
        response.end('Not found');
    };
    if (appId === undefined || parts.length < 2) return notFound();
    const place = await edge.place([...edge.addressOf(appId).split('/'), ...parts.slice(1)]);
    if (place === undefined || place.app.id !== appId) return notFound();
    const found = await edge.read(place);
    if (found.kind === 'not-found') return notFound();
    const { record, hash } = found;
    const cache = { ETag: `"${hash}"`, 'Cache-Control': 'private, no-cache' };
    if (request.headers['if-none-match'] === `"${hash}"`) {
        response.writeHead(304, { ...COMMON_HEADERS, ...cache });
        response.end();
        return;
    }
    const range = byteRange(request.headers.range, record.size);
    if (range === 'unsatisfiable') {
        response.writeHead(416, { ...COMMON_HEADERS, 'Content-Range': `bytes */${record.size}` });
        response.end();
        return;
    }
    const head = request.method === 'HEAD';
    const content = head ? undefined : await edge.open(hash, range);
    if (!head && content === undefined) return notFound();
    const name = encodeURIComponent(record.name ?? 'file').replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
    response.writeHead(range === undefined ? 200 : 206, {
        'Content-Type': record.type,
        'Content-Length': String(range === undefined ? record.size : range.end - range.start + 1),
        'Content-Disposition': `${found.inline ? 'inline' : 'attachment'}; filename*=UTF-8''${name}`,
        'Content-Security-Policy': FILE_CSP,
        'Accept-Ranges': 'bytes',
        ...(range !== undefined && { 'Content-Range': `bytes ${range.start}-${range.end}/${record.size}` }),
        ...cache,
        ...COMMON_HEADERS
    });
    if (content === undefined) {
        response.end();
        return;
    }
    pipeline(Readable.from(content), response, (error) => {
        if (error !== undefined && error !== null && (error as NodeJS.ErrnoException).code !== 'ERR_STREAM_PREMATURE_CLOSE') onError(error.name);
    });
}
