import type { IncomingMessage, ServerResponse } from 'node:http';
import { pipeline, Readable } from 'node:stream';
import { byteRange, COMMON_HEADERS, FILE_CSP } from '@punyts/statenet/stateui';
import type { MediaEdge } from '@punyts/statenet/stateui';

/** The prefix of the shared server's media route: `/paths/<app>/<steps>` */
export const MEDIA_ROUTE = '/paths/';

/**
 * `GET` or `HEAD /paths/<app>/<steps>` on the shared server: the media record at a state path of the owner's own
 * instance of an app, its `init` and segments joined, as statenet's `/paths` route sends it (the record's type with
 * `nosniff` and the file policy, inline for pictures, audio and video, one byte range, a tag of its pieces as the
 * `ETag`). The statenet view page's Vite server forwards its `/paths/` here, so its audio and video players have a URL
 * of the page's origin to load; the relay carries only whole files. Anything that is not a media record of that app is
 * `404`
 */
export async function mediaRoute(edge: MediaEdge, request: IncomingMessage, response: ServerResponse, path: string, onError: (name: string) => void): Promise<void> {
    const parts = path.slice(MEDIA_ROUTE.length).split('/').filter((part) => part !== '').map((part) => decodeURIComponent(part));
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
    const cache = { ETag: `"${found.tag}"`, 'Cache-Control': 'private, no-cache' };
    if (request.headers['if-none-match'] === `"${found.tag}"`) {
        response.writeHead(304, { ...COMMON_HEADERS, ...cache });
        response.end();
        return;
    }
    const range = byteRange(request.headers.range, found.size);
    if (range === 'unsatisfiable') {
        response.writeHead(416, { ...COMMON_HEADERS, 'Content-Range': `bytes */${found.size}` });
        response.end();
        return;
    }
    const head = request.method === 'HEAD';
    const content = head ? undefined : await edge.open(found, range);
    if (!head && content === undefined) return notFound();
    response.writeHead(range === undefined ? 200 : 206, {
        'Content-Type': found.type,
        'Content-Length': String(range === undefined ? found.size : range.end - range.start + 1),
        'Content-Disposition': found.inline ? 'inline' : 'attachment',
        'Content-Security-Policy': FILE_CSP,
        'Accept-Ranges': 'bytes',
        ...(range !== undefined && { 'Content-Range': `bytes ${range.start}-${range.end}/${found.size}` }),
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
