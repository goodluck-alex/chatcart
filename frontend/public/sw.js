// ChatCart PWA Service Worker – V1.1
const CACHE = 'chatcart-v1_1';
const OFFLINE_URL = '/offline';
const PRECACHE = ['/', '/search', '/manifest.json', OFFLINE_URL, '/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  // HTML navigation – network first, fallback offline
  if(req.mode === 'navigate'){
    e.respondWith(
      fetch(req).catch(async ()=> (await caches.match(OFFLINE_URL)) || new Response('Offline', {status:503}))
    );
    return;
  }
  // assets – stale-while-revalidate
  e.respondWith(
    caches.match(req).then(cached=>{
      const fetchP = fetch(req).then(res=>{
        if(res.ok){
          const clone = res.clone();
          caches.open(CACHE).then(c=>c.put(req, clone));
        }
        return res;
      }).catch(()=> cached);
      return cached || fetchP;
    })
  );
});
self.addEventListener('push', e => {
  const data = e.data ? e.data.json() : { title:'ChatCart', body:'New message' };
  e.waitUntil(self.registration.showNotification(data.title||'ChatCart', {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    data: { url: data.url || '/' }
  }));
});
self.addEventListener('notificationclick', e=>{
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || '/'));
});
