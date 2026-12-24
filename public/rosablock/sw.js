/**
 * Keeps the game playable offline. scripts/buildWeb.mjs fills in the two placeholders:
 * a version made from the files' contents, and the list of files the game needs.
 *
 * - Pages: from the network when there is one, so a new version shows up at once, else the cache.
 * - Everything else: from the cache. Built files are named after their contents, and a new version
 *   gets a new cache, so a cached copy is always right.
 */
const PREFIX = 'rosablock-';
const CACHE = PREFIX + '307b04c13fe1';
const FILES = [
  "_expo/static/js/web/index-c14fee06c67f29873fa17018212c09a9.js",
  "assets/assets/sounds/bomb.3a5d2f96cdb4c99627422b0d0b91c1fb.wav",
  "assets/assets/sounds/boom.7de9b8cc3a60827c9af87983937e7ef0.wav",
  "assets/assets/sounds/clear1.8c51e3135140a0ca975f6219cf205110.wav",
  "assets/assets/sounds/clear2.2ae6d0fe3c7ca4c205de95d970f27699.wav",
  "assets/assets/sounds/clear3.1309ca81d0ca4cfd71c123173e33de01.wav",
  "assets/assets/sounds/clear4.88830c88ce2315492a6e8410f6e73d62.wav",
  "assets/assets/sounds/drop.415600f29cb0d48abf3dfa33eec57934.wav",
  "assets/assets/sounds/finished.3f902f08909ca94f2c8fb2c996466a79.wav",
  "assets/assets/sounds/gameOver.ec879375f3777567d4b326abe2e95a5d.wav",
  "assets/assets/sounds/go.addf6bf5865fde3916cfa6e44ff36fd2.wav",
  "assets/assets/sounds/hold.fe3812824a54c4ec78e3e70a783e247c.wav",
  "assets/assets/sounds/land.0f014bd2b622a848e4b9e36a7df109ae.wav",
  "assets/assets/sounds/levelUp.b288c3893c8d4ceab915567acf57b629.wav",
  "assets/assets/sounds/move.c78baa41a1e6c229d68587b31746166d.wav",
  "assets/assets/sounds/music.f5d57b4fc8ac0bbf6e61dcf96fac1832.m4a",
  "assets/assets/sounds/rotate.2732c4cc0080d6f059b1c880bdd5a88f.wav",
  "assets/assets/sounds/slow.00615030e051fc914e0edc58ba476978.wav",
  "assets/assets/sounds/tick.3535acd9f686fef3e6e991e3bcc8132b.wav",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "./",
  "manifest.webmanifest",
  "privacy.html",
  "support.html"
];

self.addEventListener('install', (event) => {
  event.waitUntil(fillCache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  // Other games live on the same domain: only this game's own old caches are cleared.
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(page(request));
    // The browser (or another app on the domain) may have thrown files away: fetch them again.
    event.waitUntil(fillCache().catch(() => {}));
  } else {
    event.respondWith(file(request));
  }
});

/** Downloads the files that are not in the cache yet. */
async function fillCache() {
  const cache = await caches.open(CACHE);
  const missing = [];
  for (const path of FILES) if (!(await cache.match(path))) missing.push(path);
  await cache.addAll(missing.map((path) => new Request(path, { cache: 'reload' })));
}

async function page(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(CACHE);
    return (
      (await cache.match(request, { ignoreSearch: true })) ??
      (await cache.match('./')) ??
      Response.error()
    );
  }
}

async function file(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request.url, { ignoreSearch: true });
  if (!cached) return fetch(request);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  return range ? partOf(cached, Number(range[1]), range[2]) : cached;
}

/** Safari asks for sounds in parts, and plays nothing when it gets the whole file instead. */
async function partOf(response, start, lastText) {
  const data = await response.arrayBuffer();
  const last = lastText === '' ? data.byteLength - 1 : Math.min(Number(lastText), data.byteLength - 1);
  if (start > last) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${data.byteLength}` },
    });
  }
  return new Response(data.slice(start, last + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream',
      'Content-Range': `bytes ${start}-${last}/${data.byteLength}`,
      'Content-Length': String(last + 1 - start),
      'Accept-Ranges': 'bytes',
    },
  });
}
