// ══════════════════════════════════════════════════════════
// StreamWorld TV — Service Worker (mode hors-ligne / PWA)
// À placer dans le MÊME dossier que le fichier HTML, sur un
// serveur HTTPS (ou localhost). Ne fonctionne pas en file://.
// ══════════════════════════════════════════════════════════

const CACHE_NAME = 'streamworld-tv-shell-v19';

// App shell : la page elle-même + les ressources externes stables
// (police + lecteur HLS). Les flux TV (m3u8/ts) ne sont jamais mis en cache.
const APP_SHELL = [
  './',
  './index.html',
  'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.4.12/hls.min.js',
  'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        APP_SHELL.map((url) => cache.add(url).catch(() => {
          // Une ressource optionnelle indisponible (ex: index.html absent
          // sous ce nom exact) ne doit pas bloquer l'installation.
        }))
      ))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Ne jamais intercepter les flux live : segments/manifestes HLS,
  // ni les appels d'API tierces de bilan de santé des chaînes.
  if (/\.(m3u8|ts)(\?|$)/i.test(url.pathname)) return;

  // Navigation (chargement de la page) : réseau d'abord pour avoir
  // toujours la dernière version, secours cache si hors-ligne.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => cached || caches.match('./'))
        )
    );
    return;
  }

  // Ressources statiques (police, hls.js) : cache d'abord, réseau en secours,
  // avec mise à jour silencieuse du cache en arrière-plan.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
