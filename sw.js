/* global offlineAssets */
importScripts('./offline-assets.js');

const scope = self.registration.scope;
const prefix = 'tic-tac-wars:' + scope + ':';
const cacheName = prefix + offlineAssets.version;
const home = new URL('index.html', scope).href;
const urls = new Set(offlineAssets.files.map((file) => new URL(file, scope).href));
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(cacheName)
            .then((cache) => cache.addAll(Array.from(urls, (url) => new Request(url, { cache: 'reload' }))))
    );
});
self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            for (const key of await caches.keys()) {
                if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
            }
            await self.clients.claim();
        })()
    );
});

// Audioelemente fordern beim Springen oft nur einen Teil einer lokalen MP3 an.
async function audioRange(response, range) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(range);
    if (!match) return response;
    const data = await response.arrayBuffer();
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), data.byteLength - 1) : data.byteLength - 1;
    if (start > end)
        return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + data.byteLength } });
    return new Response(data.slice(start, end + 1), {
        status: 206,
        headers: {
            'Content-Type': 'audio/mpeg',
            'Accept-Ranges': 'bytes',
            'Content-Length': String(end - start + 1),
            'Content-Range': 'bytes ' + start + '-' + end + '/' + data.byteLength
        }
    });
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    url.search = '';
    const key = url.href === scope ? home : url.href;
    if (!urls.has(key)) return;
    event.respondWith(
        (async () => {
            const cache = await caches.open(cacheName);
            const item = await cache.match(key);
            if (!item) return fetch(request);
            const range = request.headers.get('Range');
            return range && key.endsWith('.mp3') ? audioRange(item, range) : item;
        })()
    );
});
