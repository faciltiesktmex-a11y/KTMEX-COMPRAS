/* KTMEX Compras V4.0.0 · Service worker
   Siempre pide la versión publicada (red primero) y solo usa la copia guardada si no hay conexión.
   La V2.3 servía la página principal "/" desde la copia guardada y dejaba el portal viejo. */
const CACHE='ktmex-compras-v4-0-0';
const SHELL=['./','./index.html','./config.js','./manifest.webmanifest','./css/compras-app.css','./compras-app.html','./js/core/datos.js','./js/core/admin.js','./js/portal/autoria.js','./js/portal/barra-lateral-fijar.js','./js/portal/barra-lateral.js','./js/portal/comentarios.js','./js/portal/cotizaciones-menores.js','./js/portal/cursor.js','./js/portal/idioma-en-ja.js','./js/portal/matriz-accesos-i18n.js','./js/portal/matriz-accesos.js','./js/portal/mosaicos-inicio.js','./js/portal/novedades.js','./js/portal/nucleo.js','./js/portal/personalizar-ventana.js','./js/portal/selector-fechas.js','./js/portal/tema.js','./js/portal/visor-fotos.js','./js/portal/vista-dispositivo.js','./css/portal/01-base.css','./css/portal/02-ventanas-centradas.css','./css/portal/03-inicio-login.css','./css/portal/04-barra-lateral.css','./css/portal/05-responsivo.css','./css/portal/06-panel-lateral.css','./css/portal/07-riel.css','./css/portal/08-home.css','./css/portal/09-ajuste.css','./css/portal/10-mosaicos.css','./css/portal/11-flujos.css','./css/portal/12-estilos-en-linea.css','./css/portal-v4.css','./apps/flujos.html','./apps/aprobacion.html','./assets/ktmex-logo.png','./assets/icon-192.png','./assets/icon-512.png'];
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
