// GG Khatabook — Service Worker
// Cache name is tied to the app version (PK_APP_VERSION in index.html).
// Bump CACHE_NAME every time you bump PK_APP_VERSION so old caches are cleared automatically.
// ورژن کی شکل: GG + DD + MM + دن کے دو حروف + تین ہندسوں کا سیریل (مثلاً GG1710SA021) — index.html کے PK_APP_VERSION کے ساتھ ہی بدلیں۔

const CACHE_NAME = 'gg-khatabook-cache-GG#070';
// فونٹ کا الگ مستقل ڈبہ — نیا ورژن آنے پر بھی ڈیلیٹ نہیں ہوتا، تاکہ 7 ایم بی فونٹ بار بار ڈاؤن لوڈ نہ ہو
const FONT_CACHE = 'dg-khatabook-fonts-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './quick.html',
  './quick-core.js?v=GG070',
  './poster.js?v=GG070',
  './merge.js?v=GG070',
  './home.js?v=GG070',
  './manifest.json',
  './icon-192x192.png',
  './icon-512x512.png',
  './icon-512x512-maskable.png'
];

// 🩹 GG#065: pages.dev «quick.html» کو «quick» اور «index.html» کو «/» پر موڑتا ہے — موڑا ہوا (redirected) جواب صفحہ کھولنے پر دیں تو
// کروم ERR_FAILED دکھاتا ہے۔ اس لیے رکھنے اور دینے سے پہلے صاف نقل بناتے ہیں
function clean(res) {
  if (!res || !res.redirected) return Promise.resolve(res);
  return res.blob().then(function (b) { return new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }); });
}

// Install: pre-cache the app shell, activate immediately
self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(PRECACHE_URLS.map(function (u) {
        return fetch(u, { cache: 'no-cache' }).then(clean).then(function (res) { if (res && res.ok) return cache.put(u, res); })
          .catch(function (err) { console.log('GG Khatabook SW: precache warning', u, err); });   // ایک فائل نہ ملے تو باقی پھر بھی
      }));
    })
  );
});

// Activate: drop any old versioned caches, take control right away
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          // 🛡️ صرف اسی ایپ کے پرانے کیش — اسی ویب سائٹ کی دوسری ایپس کے کبھی نہیں
          if ((key.indexOf('gg-khatabook-cache-') === 0 || key.indexOf('dg-khatabook-') === 0) && key !== CACHE_NAME && key !== FONT_CACHE) {
            return caches.delete(key);
          }
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// Fetch: network-first for the main HTML (so a fresh refresh gets the latest
// build), cache-first for everything else, with offline fallback to cache.
self.addEventListener('fetch', function (event) {
  /* ہیلپ ڈیسک (#33): pbtcodelabs-pbt.github.io/help/ کی فائلیں (widget.js) کبھی کیش نہیں — ہر ایپ میں نیا بٹن فوراً */
  try { const _hd = new URL(event.request.url); if (_hd.hostname === 'pbtcodelabs-pbt.github.io' && _hd.pathname.startsWith('/help/')) return; } catch (_e) {}
  var req = event.request;

  // Never intercept Firebase/Firestore or any other cross-origin / non-GET request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) { return; }

  // فونٹ: پہلے فون کی کاپی، نہ ہو تو انٹرنیٹ سے لا کر مستقل ڈبے میں رکھو
  if (new URL(req.url).pathname.indexOf('/fonts/') !== -1) {
    event.respondWith(
      caches.open(FONT_CACHE).then(function (cache) {
        return cache.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (res) {
            if (res && res.status === 200) cache.put(req, res.clone());
            return res;
          });
        });
      })
    );
    return;
  }

  // ⚡ GG#064: ویجٹ والا چھوٹا صفحہ فوراً فون کی کاپی سے کھلے (بغیر انٹرنیٹ بھی)، تازہ کاپی پیچھے سے
  if (/\/quick(\.html)?$/.test(new URL(req.url).pathname)) {
    event.respondWith(caches.open(CACHE_NAME).then(function (cache) {
      return cache.match('./quick.html').then(function (hit) {
        var net = fetch('./quick.html', { cache: 'no-cache' }).then(clean).then(function (res) { if (res && res.ok) cache.put('./quick.html', res.clone()); return res; });
        if (hit) { net.catch(function () {}); return hit; }
        return net;
      });
    }));
    return;
  }

  if (req.mode === 'navigate' || (req.method === 'GET' && req.headers.get('accept') && req.headers.get('accept').indexOf('text/html') !== -1)) {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          var resClone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, resClone); });
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (cached) {
            return cached || caches.match('./index.html');
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var resClone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, resClone); });
        }
        return res;
      }).catch(function () {
        // no network, nothing cached — just fail silently for non-critical assets
      });
    })
  );
});

// Let the page (e.g. the 🔄 refresh button) ask this SW to activate immediately
self.addEventListener('message', function (event) {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
