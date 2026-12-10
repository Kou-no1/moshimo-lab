/* S55 local development preview. No external caching or learning-data writes. */
const VERSION = '0.32.0';
const SCOPE = self.registration.scope;
const PREFIX = 'manabitane-s55-shell:' + SCOPE + ':';
const CACHE = PREFIX + VERSION;
const FILES = [
  'index.html','style.css','manifest.webmanifest','pwa.js','app.mjs',
  'article-core.mjs','articles-body-science.mjs','articles-extra.mjs','articles-life.mjs',
  'articles-scale-tech.mjs','articles-space-earth.mjs','backup.mjs','curriculum.mjs','learning-nav.mjs','school-map.mjs',
  'data.mjs','inquiry-core.mjs','inquiry-data.mjs','inquiry-ui.mjs','comparison-core.mjs','brain-compare.mjs','observation-core.mjs','observation-data.mjs','gallery.mjs','atlas-coverage.mjs','publication.mjs','editorial.mjs','media.mjs','models.mjs','quiz-print.mjs','quiz-ui.mjs','quiz.mjs',
  'reading.mjs','research-catalog.mjs','research-data.mjs','research-print.mjs','research-store.mjs',
  'research-ui.mjs','review.mjs','sources.mjs','storage.mjs','teacher-lessons.mjs','teacher-print.mjs',
  'assets/web/s55-01-main.webp','assets/web/s55-02-main.webp','assets/web/s55-03-main.webp',
  'assets/web/s55-04-main.webp','assets/web/s55-05-main.webp','assets/web/s55-06-main.webp','assets/web/s55-07-main.webp','assets/web/s55-08-main.webp','assets/web/s55-09-main.webp','assets/web/s55-10-main.webp','assets/web/s55-11-main.webp','assets/web/s55-12-main.webp','assets/web/s55-14-main.webp','icons/icon-192.png','icons/icon-512.png'
];
const urls = FILES.map(path => new URL(path, SCOPE).href);
const allow = new Set(urls);
const entry = new URL('index.html', SCOPE).href;
self.addEventListener('install', event => {
  // Do not skipWaiting: old tabs retain a consistent version until they close.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try { await cache.addAll(urls.map(url => new Request(url, {cache:'reload'}))); }
    catch (error) { await caches.delete(CACHE); throw error; }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== new URL(SCOPE).origin || !url.href.startsWith(SCOPE)) return;
  let key = url.href;
  if (event.request.mode === 'navigate' && (url.pathname === new URL(SCOPE).pathname || url.pathname === new URL(entry).pathname)) key = entry;
  if (!allow.has(key)) return; // No PDFs, raw images, external links or other apps.
  event.respondWith((async () => {
    const cached = await (await caches.open(CACHE)).match(key);
    return cached || fetch(event.request);
  })());
});
