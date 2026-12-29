import { filmPath, filmSize, partPath, partSize } from '../../media/film.js';

// The player sees a single seekable MP4, including across asset boundaries.
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.pathname !== filmPath) return next();
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const range = request.headers.get('Range');
  let first = 0, last = filmSize - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match?.[1]) {
      first = Number(match[1]);
      if (match[2]) last = Math.min(last, Number(match[2]));
    } else if (match?.[2]) {
      first = Math.max(0, filmSize - Number(match[2]));
    } else first = filmSize;
    if (first > last) {
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + filmSize } });
    }
  }
  const headers = {
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Content-Length': String(last - first + 1),
    'Cache-Control': 'public, max-age=86400, no-transform',
  };
  if (range) headers['Content-Range'] = 'bytes ' + first + '-' + last + '/' + filmSize;
  const init = { status: range ? 206 : 200, headers };
  if (request.method === 'HEAD') return new Response(null, init);

  let reader, position, index = Math.floor(first / partSize);
  const stream = new ReadableStream({
    async pull(controller) {
      while (true) {
        if (!reader) {
          position = index * partSize;
          const asset = await env.ASSETS.fetch(new URL(partPath(index++), url).href);
          if (!asset.ok || !asset.body) throw new Error('Missing film segment');
          reader = asset.body.getReader();
        }
        const { value, done } = await reader.read();
        if (done) {
          if (position !== Math.min(index * partSize, filmSize)) throw new Error('Incomplete film segment');
          reader = null;
          continue;
        }
        const offset = position;
        position += value.length;
        if (position <= first) continue;
        controller.enqueue(value.subarray(Math.max(0, first - offset), last + 1 - offset));
        if (position > last) {
          controller.close();
          await reader.cancel();
        }
        return;
      }
    },
    cancel() { return reader?.cancel(); },
  });
  return new Response(stream, init);
}
