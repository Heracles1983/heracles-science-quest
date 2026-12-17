'use strict';
const ROOT = self.registration.scope;
const PREFIX = 'heracles-vital-squad:' + new URL(ROOT).pathname + ':';
const CACHE = PREFIX + '1.0.0';
const LIST = [
  'index.html', 'app.webmanifest', 'emblem.svg', 'style.css', 'game.js', 'engine.js', 'intel.js', 'offline.js',
  'art/team.webp', 'art/bund.webp', 'art/face0.webp', 'art/face1.webp', 'art/face2.webp',
  'art/beast0.webp', 'art/beast1.webp', 'art/beast2.webp', 'art/beast3.webp',
  'art/icon-180.png', 'art/icon-192.png', 'art/icon-512.png'
];
const urls = LIST.map(name => new URL(name, ROOT).href);
const included = new Set(urls);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(urls.map(url => new Request(url, {cache:'no-cache'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(ROOT)) return;
  const url = new URL(req.url);
  url.search = '';
  url.hash = '';
  const key = url.href === ROOT ? urls[0] : url.href;
  if (!included.has(key)) return;
  event.respondWith((async () => {
    try {
      const res = await caches.match(key, {cacheName:CACHE});
      if (res) return res;
    } catch {}
    return fetch(req);
  })());
});
