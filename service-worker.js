/* KTMEX Compras V3.1.0 · Service worker
   Siempre pide la versión publicada (red primero) y solo usa la copia guardada si no hay conexión.
   La V2.3 servía la página principal "/" desde la copia guardada y dejaba el portal viejo. */
const CACHE='ktmex-compras-v3-1-0';
const SHELL=['./','./index.html','./config.js','./manifest.webmanifest','./css/compras-app.css','./compras-app.html','./js/core/datos.js','./js/core/admin.js','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{ const c=await caches.open(CACHE); await Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{}))); await self.skipWaiting(); })()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k!==CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch',e=>{
  const req=e.request, u=new URL(req.url);
  if(req.method!=='GET' || u.origin!==location.origin) return;
  e.respondWith((async()=>{
    try{
      const r=await fetch(req,{cache:'no-store'});
      if(r && r.ok && r.type==='basic'){ const c=await caches.open(CACHE); c.put(req,r.clone()).catch(()=>{}); }
      return r;
    }catch(err){
      const hit=await caches.match(req,{ignoreSearch:req.mode==='navigate'}) || (req.mode==='navigate' ? await caches.match('./index.html') : null);
      return hit || Response.error();
    }
  })());
});
