const CACHE_NAME='ktmex-compras-v2-0-2';
const STATIC_FILES=['./','./index.html','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-maskable-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await cache.addAll(STATIC_FILES);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
  const req=event.request;const url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  // Nunca guardar config.js: debe obtenerse siempre desde la versión publicada.
  if(url.pathname.endsWith('/config.js')){event.respondWith(fetch(req,{cache:'no-store'}));return;}
  if(req.mode==='navigate'||url.pathname.endsWith('/index.html')){
    event.respondWith((async()=>{try{const fresh=await fetch(req,{cache:'no-store'});const cache=await caches.open(CACHE_NAME);cache.put(req,fresh.clone());return fresh;}catch(e){return (await caches.match(req))|| (await caches.match('./index.html'));}})());return;
  }
  event.respondWith((async()=>{const cached=await caches.match(req);if(cached)return cached;const fresh=await fetch(req);if(fresh.ok){const cache=await caches.open(CACHE_NAME);cache.put(req,fresh.clone());}return fresh;})());
});
