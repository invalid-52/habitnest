const CACHE = 'habitnest-dev'
const PRECACHE = [
  './index.html',
  './manifest.webmanifest',
  './art/mark.svg',
  './art/icon-192.png',
  './art/icon-512.png',
  './fonts/Inter_400Regular.ttf',
  './fonts/Inter_700Bold.ttf',
  './fonts/SpaceGrotesk_700Bold.ttf',
  './fonts/DMMono_400Regular.ttf',
  /* VITE_ASSETS */
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('habitnest-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.mode === 'navigate' && ['/', '/index.html'].includes(url.pathname)) {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html', { cacheName: CACHE })))
    return
  }

  if (PRECACHE.includes('.' + url.pathname)) {
    // Only static same-origin files are listed. A module load can add an Origin
    // header that was absent during installation on hosts serving Vary: Origin.
    event.respondWith(
      caches.match(request, { cacheName: CACHE, ignoreVary: true }).then((hit) => hit || fetch(request)),
    )
  }
})
