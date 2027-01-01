/* Práva řidiče — service worker (offline cache + push) */
const CACHE = 'pravaridice-test-v123';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  /* Logo z úvodní obrazovky. Do keše patří i proto, že se 19. 8. měnilo
     (dostalo průhledné pozadí) — bez nového čísla keše by lidem zůstala
     stará verze s tmavým obdélníkem. */
  './logo-full-dark.png',
  './icon-192.png',
  './icon-512.png',
  /* Maskable ikony patří do keše taky — na Androidu se z nich skládá ikona
     na ploše a chybějící soubor znamená, že si systém dogeneruje vlastní. */
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  /* Jednobarevná ikonka do stavového řádku a na zamčenou obrazovku (Android).
     Musí být bílá na průhledném pozadí — plná barevná ikona se ukáže jako bílý čtverec. */
  './badge-96.png'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => {})));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Network-first for navigation, cache-first for assets */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* Administrace se nikdy nekešuje. Je to nástroj pro redakci, ne aplikace pro
     offline — a stará verze v keši vypadá, jako by se úpravy neprojevily. */
  if (url.pathname.endsWith('/admin.html')) {
    e.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  /* Knihovna pro přihlášení. Jednou stažená zůstává — bez ní aplikace neví,
     kdo je přihlášený, a chová se, jako by nebyl nikdo. */
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      const kopie = r.clone();
      caches.open(CACHE).then(c => c.put(req, kopie)).catch(() => {});
      return r;
    })));
    return;
  }

  if (req.mode === 'navigate') {
    // no-store: obejit HTTP cache -> po commitu se vzdy natahne cerstva verze
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(()=>{});
      return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});

/* Push notifications (napojení na backend později) */
self.addEventListener('push', e => {
  let data = { title: 'Práva řidiče', body: 'Máte nové upozornění.' };
  try { if (e.data) data = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: './icon-192.png',
    badge: './badge-96.png',
    vibrate: [80, 40, 80],
    data: data.url || './index.html'
  }));
});

/* Klepnutí na notifikaci. Běží-li aplikace (i na pozadí), přepne se v ní
   záložka zprávou a okno se vytáhne do popředí — openWindow by ji na iPhonu
   jen ukázal tam, kde byla. Jinak se otevře nová s adresou ?tab=… */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const cil = new URL(e.notification.data || './index.html', self.registration.scope).href;
  e.waitUntil((async () => {
    const okna = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const o of okna) {
      if (!o.url.startsWith(self.registration.scope) || o.url.includes('/volvo-test/')) continue;
      try { o.postMessage({ pr: 'otevri', url: cil }); } catch (err) {}
      try { await o.focus(); return; } catch (err) {}
    }
    await clients.openWindow(cil);
  })());
});
