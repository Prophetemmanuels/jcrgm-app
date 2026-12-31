/* ============================================================
   JCRGM SERVICE WORKER — clean-update edition
   ------------------------------------------------------------
   HOW UPDATES WORK
   1. On EVERY deploy, edit ONE line in ./version.json ("version"),
      e.g. "2026-12-31.1" -> "2026-12-31.2". Commit it with your HTML.
   2. This worker compares version.json (no-store) with the build it
      is running. On a change it wipes ALL old caches (including
      legacy jcrgm-v4.0.0 / -runtime), precaches the shell under the
      new name, takes control immediately, and tells open pages to
      refresh. It records the active build in Cache Storage so it
      never loops.
   3. Deleted pages really disappear: a real HTTP 404/410 from the
      server is returned as-is AND the cached copy is removed.
      Cache fallback happens ONLY on a genuine network failure
      (offline) — never to resurrect a deleted file.
   4. Supabase (cross-origin) is never intercepted.
   ============================================================ */
'use strict';

const FALLBACK_BUILD = '2026-12-31.3';
const META_CACHE = 'jcrgm-build-meta';
const VERSION_URL = './version.json';

let activeBuild = FALLBACK_BUILD;
let lastVersionCheck = 0;

const cacheName = () => 'jcrgm-' + activeBuild;
const runtimeName = () => 'jcrgm-' + activeBuild + '-runtime';

/* Precache only the app shell; missing icons/files are skipped safely. */
const SHELL = [
  './',
  './index.html',
  './update-check.js',
  './reset-cache.html',
  './manifest.webmanifest',
  './manifest.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon-180.png',
  './assets/icons/favicon-32.png'
];

async function getStoredBuild() {
  try {
    const meta = await caches.open(META_CACHE);
    const res = await meta.match('./build');
    if (res) {
      const v = (await res.text()).trim();
      if (v) return v;
    }
  } catch (e) {}
  return FALLBACK_BUILD;
}

async function setStoredBuild(v) {
  try {
    const meta = await caches.open(META_CACHE);
    await meta.put('./build', new Response(String(v), { headers: { 'Content-Type': 'text/plain' } }));
  } catch (e) {}
}

async function precacheShell() {
  const cache = await caches.open(cacheName());
  await Promise.all(SHELL.map(async (url) => {
    try {
      const res = await fetch(new Request(url, { cache: 'reload' }));
      if (res && res.ok && res.type === 'basic') await cache.put(url, res);
    } catch (e) { /* skip missing files */ }
  }));
}

async function adoptBuild(newBuild) {
  activeBuild = String(newBuild);
  const keep = [cacheName(), runtimeName(), META_CACHE];
  const keys = await caches.keys();
  await Promise.all(keys.map((k) => (keep.indexOf(k) < 0 ? caches.delete(k) : null)));
  await setStoredBuild(activeBuild);
  await precacheShell();
  await self.skipWaiting();
  await self.clients.claim();
  const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  all.forEach((c) => {
    try { c.postMessage({ type: 'NEW_BUILD', version: activeBuild }); } catch (e) {}
  });
}

async function checkVersion(force) {
  const now = Date.now();
  if (!force && now - lastVersionCheck < 60000) return;
  lastVersionCheck = now;
  try {
    const res = await fetch(VERSION_URL + '?ts=' + now, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const deployed = data && data.version ? String(data.version) : '';
    if (!deployed) return;
    const stored = await getStoredBuild();
    if (deployed !== stored) await adoptBuild(deployed);
    else if (activeBuild !== stored) {
      activeBuild = stored;
      await precacheShell();
    }
  } catch (e) { /* offline — keep current cache */ }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    activeBuild = await getStoredBuild();
    await precacheShell();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    activeBuild = await getStoredBuild();
    const keep = [cacheName(), runtimeName(), META_CACHE];
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (keep.indexOf(k) < 0 ? caches.delete(k) : null)));
    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.disable(); } catch (e) {}
    }
    await self.clients.claim();
    await checkVersion(true);
  })());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'CHECK_VERSION') event.waitUntil(checkVersion(true));
  if (data.type === 'WIPE') event.waitUntil(adoptBuild(activeBuild));
  if (data.type === 'PING' && event.source) {
    event.source.postMessage({ type: 'PONG', version: cacheName(), build: activeBuild });
  }
});

function offlineResponse() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><title>Offline — JCRGM</title>' +
    '<div style="font-family:system-ui;padding:24px;max-width:520px">' +
    '<h1>You are offline</h1><p>Reconnect to the internet and reopen JCRGM.</p>' +
    '<p><button onclick="location.reload()" style="padding:10px 16px">Try again</button></p></div>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  /* Never touch Supabase or any other origin. */
  if (url.origin !== self.location.origin) return;

  /* Ignore version.json itself so it is always fresh. */
  if (url.pathname.endsWith('/version.json')) return;

  /* Page navigations: network-first; HTTP errors are NEVER hidden by cache. */
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith((async () => {
      event.waitUntil(checkVersion(false));
      try {
        const fresh = await fetch(req, { cache: 'no-store' });
        if (fresh.status === 404 || fresh.status === 410) {
          /* Deleted page: remove cached copy so it cannot reopen. */
          const names = await caches.keys();
          await Promise.all(names.map((n) =>
            caches.open(n).then((c) => c.delete(req, { ignoreSearch: true })).catch(() => {})
          ));
          return fresh;
        }
        if (fresh.ok && fresh.type === 'basic') {
          const cache = await caches.open(cacheName());
          cache.put(req, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch (e) {
        /* Genuine network failure only (offline). */
        const c1 = await caches.open(cacheName());
        const c2 = await caches.open(runtimeName());
        return (await c1.match(req, { ignoreSearch: true })) ||
               (await c2.match(req, { ignoreSearch: true })) ||
               (await c1.match('./index.html')) ||
               offlineResponse();
      }
    })());
    return;
  }

  /* Same-origin static assets: cache-first + background refresh. */
  event.respondWith((async () => {
    const c1 = await caches.open(cacheName());
    const c2 = await caches.open(runtimeName());
    const cached = (await c1.match(req, { ignoreSearch: true })) ||
                   (await c2.match(req, { ignoreSearch: true }));
    const network = fetch(req).then(async (res) => {
      if (res.status === 404 || res.status === 410) {
        const names = await caches.keys();
        await Promise.all(names.map((n) =>
          caches.open(n).then((c) => c.delete(req, { ignoreSearch: true })).catch(() => {})
        ));
      } else if (res && res.ok && res.type === 'basic') {
        c2.put(req, res.clone()).catch(() => {});
      }
      return res;
    }).catch(() => null);
    return cached || (await network) || new Response('', { status: 504 });
  })());
});
