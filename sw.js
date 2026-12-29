const scope = self.registration.scope
const version = 'dacung-shell-02-' + new URL(scope).pathname
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(['./offline.html', './icon-192.png']))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate' && e.request.method === 'GET')
    e.respondWith(fetch(e.request).catch(() => caches.match(new URL('offline.html', scope))))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  let url = e.notification.data?.url || scope
  e.waitUntil(
    clients.matchAll({ type: 'window' }).then(async (windows) => {
      const w = windows.find((w) => w.url.startsWith(scope))
      if (w) {
        await w.focus()
        w.postMessage({ url })
      } else await clients.openWindow(url)
    }),
  )
})
