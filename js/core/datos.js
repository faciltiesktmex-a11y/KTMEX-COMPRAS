/* =====================================================================
   KTMEX Compras V4.0 · Capa de datos compartidos
   - Arranca el motor solo dentro del portal, con el usuario que inició sesión.
   - Solicitudes, RFQ, Bench Mark, Ringi, facturas, presupuesto, proveedores y
     altas se guardan en Google Sheets (Apps Script); los anexos, firmas y fotos
     en Google Drive. El navegador solo guarda preferencias personales.
   - Los firmantes salen de CMP_PERFILES y CMP_FLUJOS (no hay nombres fijos).
   ===================================================================== */
(function () {
  'use strict';

  /* Archivos del motor, en el orden en que deben ejecutarse. */
  var ENGINE = ['01-turnos', '02-nucleo', '03-modulos', '04-rfq-facturas', '05-bandeja', '06-benchmark', '07-controles',
    '08-ringi', '09-estilos-bandeja', '10-personalizacion', '11-visor', '13-gastos', '12-arranque'];   /* V4.0.5: 13-gastos antes del primer render */
  var ENGINE_VER = 'v4.0.7';
  /* V4.0.4 · Idioma de los mensajes propios de esta capa (portada de carga, estado de guardado, avisos) */
  function LG() { try { if (typeof S !== 'undefined' && S && S.lang) return S.lang; } catch (e) { } try { return (initMsg && initMsg.lang) || window.parent.localStorage.getItem('ktmex_lang') || 'es'; } catch (e) { return 'es'; } }
  function Lx(es, en, ja) { var l = LG(); return l === 'en' ? en : l === 'ja' ? ja : es; }

  /* Claves de localStorage que pasan a ser datos compartidos del servidor. */
  var MAIN_KEY = 'ktmex-fac-portal-v1';
  var SHARED_DOCS = ['ktmex.inv.v1', 'ktmex.bud.v1', 'ktmex.mx.sup.v1', 'ktmex.alta.v1', 'ktmex.sc.v1',
    'ktmex.buyerareas.v1', 'ktmex.wl.v1', 'ktmex_rules_v1', 'ktrs.db.v1', 'ktmex.sig.custom.v1'];
  /* Claves de demostración que ya no se usan. */
  var DEAD_KEYS = ['ktmex_sim_user', 'ktmex_flujos_v2', 'matriz-personas', 'matriz-giros', 'matriz-idioma'];
  /* Bases IndexedDB de anexos que pasan a Drive. */
  var SHARED_IDB = ['ktrfq-att', 'ktmex-alta'];
  var BIG = 3000;           /* textos data: mayores a esto se guardan como archivo */
  var PULL_MS = 30000;

  /* Administración de Compras (antes se reconocía por nombre de persona). */
  window.cmpPadm = function (p) { return !!(p && (((p.roles || []).indexOf('padm') >= 0) || p.admin)); };
  var CMP = window.CMP = { ver: ENGINE_VER, ready: false, docs: {}, docStr: {}, meta: {}, known: {}, rev: 0 };
  var HOSTED = window.parent !== window;
  /* V4.0.3: el código del motor se descarga en paralelo mientras el servidor responde (antes, uno por uno al final). */
  if (HOSTED) { try { ENGINE.forEach(function (n) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = 'js/motor/' + n + '.js?' + ENGINE_VER; (document.head || document.documentElement).appendChild(l); }); } catch (e) { } }
  var realLS = window.localStorage, realIDB = window.indexedDB;

  /* ---------------------------------------------------------------- */
  /* Pantalla de carga / error                                         */
  /* ---------------------------------------------------------------- */
  var cover = document.createElement('div');
  cover.id = 'cmp-cover';
  cover.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#f5f7fa;font:15px system-ui,-apple-system,Segoe UI,sans-serif;color:#1e3a5f';
  cover.innerHTML = '<div style="text-align:center;max-width:420px;padding:24px"><div id="cmp-cover-t" style="font-weight:700;margin-bottom:6px">' + Lx('Cargando Compras…', 'Loading Purchasing…', '購買を読み込み中…') + '</div><div id="cmp-cover-s" style="color:#64748b;font-size:13px">' + Lx('Conectando con el servidor', 'Connecting to the server', 'サーバーに接続中') + '</div></div>';
  function coverMsg(t, s, retry) {
    if (!cover.parentNode) document.documentElement.appendChild(cover);
    document.getElementById('cmp-cover-t').textContent = t;
    var sEl = document.getElementById('cmp-cover-s'); sEl.textContent = s || '';
    if (retry) { var b = document.createElement('button'); b.textContent = 'Reintentar'; b.style.cssText = 'margin-top:14px;border:0;border-radius:8px;background:#287bd4;color:#fff;padding:9px 16px;font-weight:700;cursor:pointer'; b.onclick = function () { location.reload(); }; sEl.appendChild(document.createElement('br')); sEl.appendChild(b); }
  }
  document.documentElement.appendChild(cover);

  /* ---------------------------------------------------------------- */
  /* Comunicación con el portal (el portal llama a Apps Script)        */
  /* ---------------------------------------------------------------- */
  var rid = 0, pend = {}, initMsg = null;
  function toPortal(m) { window.parent.postMessage(Object.assign({ app: 'compras' }, m), '*'); }
  function api(action, payload) {
    return new Promise(function (res, rej) {
      var id = ++rid; pend[id] = { res: res, rej: rej };
      toPortal({ tipo: 'cmp-api', rid: id, action: action, payload: payload || {} });
      setTimeout(function () { if (pend[id]) { delete pend[id]; rej(new Error(Lx('El portal no respondió.', 'The portal did not respond.', 'ポータルが応答しませんでした。'))); } }, 120000);
    });
  }
  CMP.api = api;
  window.addEventListener('message', function (e) {
    if (e.source !== window.parent) return;
    var m = e.data || {};
    if (m.app !== 'compras-host') return;
    if (m.tipo === 'cmp-api-res') { var p = pend[m.rid]; if (p) { delete pend[m.rid]; if (m.ok) p.res(m.data); else p.rej(new Error(m.error || 'Error del servidor')); } }
    else if (m.tipo === 'cmp-init' && !initMsg) { if (probeSent) { initMsg = m; healOldPortal(); return; } initMsg = m; boot(); }
    else if (m.tipo === 'cmp-goto' && CMP.ready) { setTimeout(pull, 0); }
    else if (m.tipo === 'cmp-lang') { setTimeout(function () { try { var b = document.getElementById('cmp-sync'); if (b) setStatus(status, b.title, lastPV); var h = document.getElementById('cmp-home-t'); if (h) h.textContent = Lx('Inicio', 'Home', 'ホーム'); } catch (e) { } }, 0); }   /* V4.0.3: al cambiar de ventana se piden los cambios al servidor */
  });

  if (!HOSTED) {
    coverMsg(Lx('Abra Compras desde el portal', 'Open Purchasing from the portal', 'ポータルから購買を開いてください'), Lx('Este módulo necesita la sesión del portal KTMEX para cargar los datos reales.', 'This module needs the KTMEX portal session to load the real data.', 'このモジュールは実データを読み込むためにKTMEXポータルのセッションが必要です。'));
    return;
  }
  toPortal({ tipo: 'cmp-boot' });

  /* Si el portal abierto es de una versión anterior (guardado por el navegador), no contesta a
     'cmp-boot'. Se le pregunta como lo hacía V2.3 y, si responde así, se actualiza solo una vez. */
  var probeSent = false;
  setTimeout(function () {
    if (initMsg) return;
    probeSent = true; toPortal({ tipo: 'cmp-ready' });
    setTimeout(function () { if (!initMsg) coverMsg(Lx('El portal no respondió', 'The portal did not respond', 'ポータルが応答しませんでした'), Lx('Recargue la página con Ctrl+F5. Si continúa, cierre sesión y vuelva a entrar.', 'Reload the page with Ctrl+F5. If it continues, sign out and sign in again.', 'Ctrl+F5でページを再読み込みしてください。続く場合はログアウトして再度ログインしてください。'), true); }, 7000);
  }, 4000);
  function healOldPortal() {
    var KEYH = 'cmp-heal-' + ENGINE_VER, top = window.top, done = false;
    try { done = top.sessionStorage.getItem(KEYH) === '1'; } catch (e) { }
    if (done) { coverMsg(Lx('El portal abierto es de una versión anterior', 'The open portal is from an earlier version', '開いているポータルは旧バージョンです'), Lx('Vuelva a subir index.html de esta versión al repositorio, espere la publicación y presione Ctrl+F5.', 'Upload this version of index.html to the repository again, wait for it to publish and press Ctrl+F5.', 'このバージョンのindex.htmlをリポジトリに再アップロードし、公開後にCtrl+F5を押してください。'), true); return; }
    try { top.sessionStorage.setItem(KEYH, '1'); } catch (e) { }
    coverMsg(Lx('Actualizando el portal…', 'Updating the portal…', 'ポータルを更新中…'), Lx('El navegador tenía guardada una versión anterior. Tendrá que iniciar sesión de nuevo.', 'The browser had an earlier version saved. You will need to sign in again.', 'ブラウザに旧バージョンが保存されていました。再度ログインしてください。'));
    var clean = [];
    try { if (navigator.serviceWorker) clean.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (e) { }
    try { if (window.caches) clean.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })); } catch (e) { }
    Promise.all(clean).catch(function () { }).then(function () { top.location.replace(top.location.pathname + '?v=' + ENGINE_VER + '-' + Date.now()); });
  }

  /* ---------------------------------------------------------------- */
  /* Utilidades                                                        */
  /* ---------------------------------------------------------------- */
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).join(' '); }
  function toast(msg, err) { try { window.toast(msg, err); } catch (e) { console[err ? 'warn' : 'log'](msg); } }
  function ns(k) { return 'cmp:' + CMP.me.username + ':' + k; }
  function b64FromBytes(u8) { var s = '', CH = 0x8000; for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); }
  function bytesFromB64(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function sha256(str) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (h) { return Array.from(new Uint8Array(h)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); }
  function blobToB64(bl) { return bl.arrayBuffer().then(function (ab) { return b64FromBytes(new Uint8Array(ab)); }); }

  /* ---------------------------------------------------------------- */
  /* Archivos grandes (data:) → Drive, con caché local por contenido   */
  /* ---------------------------------------------------------------- */
  var blobCache = {}, hashOf = new Map();
  var cacheDB = null;
  function cdb() {
    if (cacheDB) return cacheDB;
    cacheDB = new Promise(function (res) {
      try { var q = realIDB.open('cmp-cache', 1); q.onupgradeneeded = function () { q.result.createObjectStore('b'); }; q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); }; } catch (e) { res(null); }
    });
    return cacheDB;
  }
  function cacheGet(h) { return cdb().then(function (db) { if (!db) return null; return new Promise(function (r) { try { var q = db.transaction('b').objectStore('b').get(h); q.onsuccess = function () { r(q.result || null); }; q.onerror = function () { r(null); }; } catch (e) { r(null); } }); }); }
  function cachePut(h, v) { return cdb().then(function (db) { if (!db) return; try { db.transaction('b', 'readwrite').objectStore('b').put(v, h); } catch (e) { } }); }

  function splitDataUrl(s) { var m = /^data:([^;,]*)((?:;[^;,]*)*?);base64,/.exec(s); return m ? { mime: m[1] || 'application/octet-stream', b64: s.slice(m[0].length) } : null; }
  function uploadBlob(h, s) {
    var p = splitDataUrl(s);
    var payload = p ? { bucket: 'blob', key: h, mime: p.mime, name: h, data: p.b64 }
      : { bucket: 'blob', key: h, mime: 'text/x-dataurl', name: h + '.txt', data: b64FromBytes(new TextEncoder().encode(s)) };
    return api('cmpFilePut', payload);
  }
  function fetchBlob(h) {
    if (blobCache[h]) return Promise.resolve(blobCache[h]);
    return cacheGet(h).then(function (c) {
      if (c) { blobCache[h] = c; return c; }
      return api('cmpFileGet', { bucket: 'blob', key: h }).then(function (r) {
        if (!r || !r.found) return '';
        var s = r.mime === 'text/x-dataurl' ? new TextDecoder().decode(bytesFromB64(r.data)) : 'data:' + r.mime + ';base64,' + r.data;
        blobCache[h] = s; hashOf.set(s, h); cachePut(h, s); return s;
      });
    });
  }
  function walk(o, fn) {
    if (typeof o === 'string') return fn(o);
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) o[i] = walk(o[i], fn); return o; }
    if (o && typeof o === 'object') { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) o[k] = walk(o[k], fn); return o; }
    return o;
  }
  /* Reemplaza data: grandes por "cmpf:<hash>" y los sube si hace falta. */
  function dehydrate(obj) {
    var found = [];
    walk(obj, function (s) { if (s.length > BIG && s.slice(0, 5) === 'data:') found.push(s); return s; });
    if (!found.length) return Promise.resolve(obj);
    return Promise.all(found.map(function (s) { return hashOf.has(s) ? hashOf.get(s) : sha256(s).then(function (h) { hashOf.set(s, h); blobCache[h] = s; cachePut(h, s); return h; }); }))
      .then(function (hs) {
        var uniq = hs.filter(function (h, i) { return hs.indexOf(h) === i; });
        return api('cmpFilesHave', { bucket: 'blob', keys: uniq }).then(function (r) {
          var have = (r && r.have) || [];
          var todo = uniq.filter(function (h) { return have.indexOf(h) < 0; });
          return todo.reduce(function (p, h) { return p.then(function () { return uploadBlob(h, blobCache[h]); }); }, Promise.resolve());
        });
      })
      .then(function () { return walk(obj, function (s) { return (s.length > BIG && s.slice(0, 5) === 'data:' && hashOf.has(s)) ? 'cmpf:' + hashOf.get(s) : s; }); });
  }
  function refsIn(obj) { var out = []; walk(obj, function (s) { if (s.slice(0, 5) === 'cmpf:' && out.indexOf(s.slice(5)) < 0) out.push(s.slice(5)); return s; }); return out; }
  function prefetch(objs) {
    var hs = []; objs.forEach(function (o) { refsIn(o).forEach(function (h) { if (!blobCache[h] && hs.indexOf(h) < 0) hs.push(h); }); });
    var i = 0, N = 4;
    function next() { if (i >= hs.length) return Promise.resolve(); var h = hs[i++]; return fetchBlob(h).catch(function () { }).then(next); }
    var ws = []; for (var k = 0; k < N; k++) ws.push(next());
    return Promise.all(ws);
  }
  function hydrate(obj) { return walk(obj, function (s) { return s.slice(0, 5) === 'cmpf:' ? (blobCache[s.slice(5)] || '') : s; }); }

  /* ---------------------------------------------------------------- */
  /* Perfiles, compradores y cadenas de aprobación desde Sheets        */
  /* ---------------------------------------------------------------- */
  /* V4.0.3 (pruebas, CMP_ADMIN_FIRMA_TODO_ = true en Code.gs): el ADMIN actúa con todos los roles de Compras
     (solicitante, Compras, comprador, Benchmark, especialista/ingeniero, gerente, gran gerente y Ringi).
     Al apagar el interruptor en Code.gs vuelve a tener solo los roles de su perfil. */
  var ALL_ROLES = ['req', 'pur', 'buy', 'padm', 'relMgr', 'bmStaff', 'bmSp', 'bmMgr', 'bmSr', 'rgAccFa', 'rgAccBudget', 'rgAccAmgr',
    'rgTreasurer', 'rgPresident', 'sp1', 'sp2', 'mgr', 'rgAmgr', 'rgMgr', 'rgPurchase', 'rgSmgr', 'rgGm'];
  /* V4.0.4 · Puesto capturado en la hoja (en español) → [en, es, ja]. Se traducen los puestos y áreas comunes;
     lo que no se reconoce (nombres propios, áreas como «Facilities») se deja igual. */
  var POS_T = { 'especialista': ['Specialist', 'スペシャリスト'], 'comprador': ['Buyer', 'バイヤー'], 'compradora': ['Buyer', 'バイヤー'],
    'ingeniero': ['Engineer', 'エンジニア'], 'ingeniera': ['Engineer', 'エンジニア'], 'gerente general': ['General Manager', 'ゼネラルマネージャー'],
    'gerente senior': ['Senior Manager', 'シニアマネージャー'], 'gerente sr': ['Senior Manager', 'シニアマネージャー'], 'gerente': ['Manager', 'マネージャー'],
    'subgerente': ['Assistant Manager', 'アシスタントマネージャー'], 'jefe': ['Head', '主任'], 'jefa': ['Head', '主任'], 'coordinador': ['Coordinator', 'コーディネーター'],
    'coordinadora': ['Coordinator', 'コーディネーター'], 'analista': ['Analyst', 'アナリスト'], 'supervisor': ['Supervisor', 'スーパーバイザー'], 'supervisora': ['Supervisor', 'スーパーバイザー'],
    'asistente': ['Assistant', 'アシスタント'], 'auxiliar': ['Assistant', 'アシスタント'], 'director': ['Director', 'ディレクター'], 'directora': ['Director', 'ディレクター'],
    'presidente': ['President', '社長'], 'tesorero': ['Treasurer', '財務担当'], 'tesorera': ['Treasurer', '財務担当'], 'contador': ['Accountant', '会計担当'], 'contadora': ['Accountant', '会計担当'],
    'técnico': ['Technician', '技術者'], 'técnica': ['Technician', '技術者'], 'practicante': ['Intern', 'インターン'], 'solicitante': ['Requester', '依頼者'], 'aprobador': ['Approver', '承認者'],
    'administrador del sistema': ['System administrator', 'システム管理者'], 'administrador': ['Administrator', '管理者'] };
  var AREA_T = { 'compras': ['Purchasing', '購買'], 'mantenimiento': ['Maintenance', '保全'], 'calidad': ['Quality', '品質'], 'producción': ['Production', '生産'], 'produccion': ['Production', '生産'],
    'control de producción': ['Production Control', '生産管理'], 'almacén': ['Warehouse', '倉庫'], 'almacen': ['Warehouse', '倉庫'], 'recursos humanos': ['Human Resources', '人事'],
    'finanzas': ['Finance', '財務'], 'contabilidad': ['Accounting', '経理'], 'ventas': ['Sales', '営業'], 'seguridad': ['Safety', '安全'], 'sistemas': ['IT', 'IT'], 'ingeniería': ['Engineering', '技術'],
    'ingenieria': ['Engineering', '技術'], 'logística': ['Logistics', '物流'], 'logistica': ['Logistics', '物流'], 'facilities': ['Facilities', 'ファシリティ'], 'medio ambiente': ['Environment', '環境'] };
  function posTr(pos) {
    var es = String(pos || '').trim(), low = es.toLowerCase();
    if (POS_T[low]) return [POS_T[low][0], es, POS_T[low][1]];
    var title = null, rest = low;
    Object.keys(POS_T).sort(function (a, b) { return b.length - a.length; }).some(function (k) { if (low === k || low.indexOf(k + ' ') === 0) { title = k; rest = low.slice(k.length).trim(); return true; } return false; });
    if (!title) return [es, es, es];
    rest = rest.replace(/^(de|del|de la|en)\s+/, '');
    if (!rest) return [POS_T[title][0], es, POS_T[title][1]];
    var area = AREA_T[rest], orig = es.slice(es.length - rest.length);
    var aEn = area ? area[0] : orig, aJa = area ? area[1] : orig;
    return [aEn + ' ' + POS_T[title][0], es, aJa + (area ? '' : ' ') + POS_T[title][1]];
  }
  function profileOf(u) {
    var roles = (u.roles || []).slice();
    if (u.admin && CMP.signAll && CMP.me && u.username === CMP.me.username) ALL_ROLES.forEach(function (r) { if (roles.indexOf(r) < 0) roles.push(r); });
    if (roles.indexOf('req') >= 0 && roles.indexOf('rgPic') < 0) roles.push('rgPic');
    var grp = roles.indexOf('padm') >= 0 ? 'padm' : roles.indexOf('buy') >= 0 ? 'buy' : roles.indexOf('pur') >= 0 ? 'pur' : roles.indexOf('req') >= 0 ? 'req' : 'flw';
    /* role va en el orden del motor [en, es, ja]; el puesto capturado en la hoja se muestra tal cual */
    var role = u.pos ? posTr(u.pos) : u.admin ? ['System administrator', 'Administrador del sistema', 'システム管理者'] : grp === 'req' ? ['Requester', 'Solicitante', '依頼者'] : grp === 'flw' ? ['Approver', 'Aprobador', '承認者'] : ['Purchasing', 'Compras', '購買'];
    return { id: 'u-' + u.username, user: u.username, name: u.name, role: role, dept: u.dept || '', roles: roles, grp: grp, admin: !!u.admin };
  }
  function buildIdentity(b) {
    CMP.directory = b.directory || [];
    CMP.byUser = {}; CMP.directory.forEach(function (u) { CMP.byUser[u.username] = u; });
    CMP.me = b.me; CMP.signAll = !!b.adminSignsAll;   /* V4.0.1: ADMIN firma todo (pruebas) */
    CMP.meId = 'u-' + b.me.username;
    CMP.profiles = CMP.directory.map(profileOf);
    /* el ADMIN de pruebas va al final: cuando se busca «quién tiene este rol» se prefiere a la persona real */
    CMP.profiles.sort(function (a, b) { return (a.admin && a.roles.length >= ALL_ROLES.length ? 1 : 0) - (b.admin && b.roles.length >= ALL_ROLES.length ? 1 : 0); });
    /* Clave corta del comprador (la que usan reportes, turnos y tableros desde V2.3): maria.rosales → maria, atsushi.inagaki → inagaki */
    var V23 = ['maria', 'osvaldo', 'karina', 'oscar', 'grecia', 'daniel', 'jose', 'inagaki', 'lilian', 'pedro'];
    var buyerKey = function (un) { var parts = String(un || '').split('.'); for (var i = 0; i < parts.length; i++) if (V23.indexOf(parts[i]) >= 0) return parts[i]; return String(un || ''); };
    CMP.buyers = CMP.directory.filter(function (u) { return (u.roles || []).indexOf('buy') >= 0; }).map(function (u) {
      var p = profileOf(u); return { k: buyerKey(u.username), rt: String(u.name).split(' ')[0], sv: u.name, id: p.id, name: u.name, w: 1, role: p.role, roles: p.roles.slice(), adm: !!u.admin };
    });
    var flows = b.flows || [];
    /* V4.0: CMP_FLUJOS puede traer usuarios o nombres de persona (los escribe el editor de flujos). */
    function nameMatch(entry, u) {
      var e = String(entry || '').trim(); if (!e || !u) return false;
      if (e.toLowerCase() === u.username) return true;
      var a = norm(e).split(' ').filter(Boolean), b = norm(u.name).split(' ');
      return a.length >= 2 && a.every(function (w) { return b.indexOf(w) >= 0; });
    }
    function rowFor(user, dept) {
      var u = CMP.byUser[user];
      return flows.filter(function (f) { return f.req && nameMatch(f.req, u); })[0] || flows.filter(function (f) { return !f.req && f.dept === dept; })[0] || null;
    }
    function cell(v) {
      var s = String(v || '').trim(); if (!s) return '';
      if (s.toUpperCase() === 'SKIP' || s === '-') return 'SKIP';
      return s.split('/').map(function (x) {
        x = x.trim(); var u = CMP.byUser[x.toLowerCase()] || CMP.directory.filter(function (d) { return nameMatch(x, d); })[0];
        return u ? u.name : x;
      }).filter(Boolean).join('/');
    }
    CMP.flowRows = [];
    CMP.directory.forEach(function (u) {
      var f = rowFor(u.username, u.dept); if (!f) return;
      CMP.flowRows.push({ n: u.name, user: u.username, pf: '', pos: u.pos || '', div: u.dept === 'SP' ? 'PURCHASING' : (u.dept || ''),
        a: [cell(f.sp1), cell(f.sp2), cell(f.mgr), cell(f.rg_purchase), cell(f.rg_smgr), cell(f.rg_gm), ''] });
    });
    /* Altas de proveedor: solicitantes, áreas y cadena por persona (antes una lista fija de empleados). */
    var depts = []; try { depts = JSON.parse(document.getElementById('data').textContent).depts || []; } catch (e) { }
    var deptName = function (c) { var d = depts.filter(function (x) { return x.code === c; })[0]; return d ? String(d.name).toUpperCase() : String(c || '').toUpperCase(); };
    var ald = { names: [], dept: {}, depts: depts.map(function (d) { return String(d.name).toUpperCase(); }), mx: {} };
    CMP.directory.forEach(function (u) { var N = String(u.name).toUpperCase(); ald.names.push(N); if (u.dept) ald.dept[N] = deptName(u.dept); });
    CMP.flowRows.forEach(function (f) { var up = function (v) { return v === 'SKIP' ? 'SKIP' : String(v || '').toUpperCase(); }; ald.mx[String(f.n).toUpperCase()] = [up(f.a[0]), up(f.a[1]), up(f.a[2]), '', up(f.a[4]), up(f.a[5]), '']; });
    window.CMP_BOOT = { meId: CMP.meId, profiles: CMP.profiles, buyers: CMP.buyers, ald: ald };
    /* V4.0.7 · Áreas = departamentos del directorio. Las usan la asignación de compradores por área
       (perfiles de compradores) y el desempeño de Compras del Dashboard. Antes se pedían al portal V2.3, que ya no existe.
       Nombre propio a propósito: KT_AREA_OF activaría la validación de presupuesto de Facilities, que sigue apagada. */
    var areaLabel = function (c) { var d = depts.filter(function (x) { return x.code === c; })[0]; return d ? String(d.name) : String(c || ''); };
    window.ktAreas = { label: areaLabel };
    window.ktAreas.of = function (name) {
      var k = norm(name), u = CMP.directory.filter(function (x) { return norm(x.name) === k; })[0];
      return u && u.dept ? { label: areaLabel(u.dept), code: u.dept } : null;
    };
    window.ktAreas.list = function () {
      var codes = []; CMP.directory.forEach(function (u) { if (u.dept && codes.indexOf(u.dept) < 0) codes.push(u.dept); });
      return codes.map(areaLabel).sort(function (a, b) { return a.localeCompare(b); });
    };
    window.ktAreas.info = function (label) {
      var code = ''; CMP.directory.forEach(function (u) { if (!code && u.dept && areaLabel(u.dept) === label) code = u.dept; });
      return { code: code, people: CMP.directory.filter(function (u) { return code && u.dept === code; }).length };
    };
    /* V4.0.2 · Aprobación de solicitudes menores a 20,000 MXN: la aprueba el gerente del área del solicitante
       (columna mgr / A3 de CMP_FLUJOS; si está en SKIP o vacía, quien tenga «Libera solicitudes» en su departamento)
       y después pasa a Compras. El motor de aprobación lo usa a través de ktAreaChain_ (03-modulos). */
    CMP.areaChain = function (name) {
      var k = norm(name), u = CMP.directory.filter(function (x) { return norm(x.name) === k; })[0]; if (!u) return null;
      var f = rowFor(u.username, u.dept), mg = f ? cell(f.mgr) : '';
      if (!mg || mg === 'SKIP') {
        var rm = CMP.directory.filter(function (x) { return x.username !== u.username && x.dept === u.dept && (x.roles || []).indexOf('relMgr') >= 0; })[0];
        mg = rm ? rm.name : '';
      }
      if (!mg) return null;
      return { steps: [{ b: 'A3', n: mg, min: 0 }], procs: [], dep: u.dept || '', route: f ? String(f.dept || '') : '' };
    };
  }
  /* Usuario que creó la solicitud (para su cadena de aprobación). */
  CMP.creatorOf = function (r) { if (!r) return ''; return (CMP.meta['req|' + r.id] || {}).by || (r.requester ? userOfName(r.requester) : '') || CMP.me.username; };
  function userOfName(name) { var k = norm(name); var u = CMP.directory.filter(function (x) { return norm(x.name) === k; })[0]; return u ? u.username : ''; }

  /* ---------------------------------------------------------------- */
  /* localStorage: preferencias personales locales, datos al servidor  */
  /* ---------------------------------------------------------------- */
  var mainPrefs = null;   /* parte personal del estado principal */
  function reqList() { return Object.keys(CMP.known).filter(function (k) { return k.indexOf('req|') === 0; }).map(function (k) { return JSON.parse(CMP.known[k]); }); }
  function seqFrom(list) { var n = 0; list.forEach(function (r) { var m = /(\d+)$/.exec(r.id || ''); if (m) n = Math.max(n, +m[1]); }); return n + 1; }
  var shim = {
    getItem: function (k) {
      k = String(k);
      if (k === MAIN_KEY) {
        var o = Object.assign({}, mainPrefs || {});
        o.reqs = reqList(); o.seq = Math.max(+o.seq || 1, seqFrom(o.reqs)); o.profile = CMP.meId; o.follow = false;
        if (CMP.avatars) o.avatars = Object.assign({}, o.avatars || {}, CMP.avatars);
        return JSON.stringify(o);
      }
      if (SHARED_DOCS.indexOf(k) >= 0) { var d = CMP.docStr[k]; return d == null ? null : d; }
      if (DEAD_KEYS.indexOf(k) >= 0) return null;
      return realLS.getItem(ns(k));
    },
    setItem: function (k, v) {
      k = String(k); v = String(v);
      if (k === MAIN_KEY) return onMainSave(v);
      if (SHARED_DOCS.indexOf(k) >= 0) { if (CMP.docStr[k] !== v) { CMP.docStr[k] = v; queue('doc', k, v); } return; }
      if (DEAD_KEYS.indexOf(k) >= 0) return;
      try { realLS.setItem(ns(k), v); } catch (e) { }
    },
    removeItem: function (k) { k = String(k); if (k === MAIN_KEY || SHARED_DOCS.indexOf(k) >= 0 || DEAD_KEYS.indexOf(k) >= 0) return; realLS.removeItem(ns(k)); },
    key: function (i) { return realLS.key(i); },
    clear: function () { },
    get length() { return realLS.length; }
  };
  function onMainSave(v) {
    var o; try { o = JSON.parse(v); } catch (e) { return; }
    var reqs = o.reqs; delete o.reqs;
    var av = o.avatars; delete o.avatars;
    mainPrefs = o;
    try { realLS.setItem(ns(MAIN_KEY), JSON.stringify(o)); } catch (e) { }
    if (Array.isArray(reqs)) reqs.forEach(function (r) {
      if (!r || !r.id) return;
      var s = JSON.stringify(r);
      if (CMP.known['req|' + r.id] !== s) queue('req', r.id, r);
    });
    /* firma guardada y foto de perfil propias: siguen al usuario en cualquier equipo */
    var sigs = JSON.stringify(o.sigs || {}), sk = 'sigs:' + CMP.me.username;
    if (sigs !== '{}' && sigs !== (CMP.docStr[sk] || '{}')) { CMP.docStr[sk] = sigs; queue('doc', sk, sigs); }
    var mine = av && av[CMP.meId];
    if (mine && mine !== (CMP.avatars || {})[CMP.meId]) { CMP.avatars = CMP.avatars || {}; CMP.avatars[CMP.meId] = mine; CMP.docStr['avatar:' + CMP.me.username] = mine; queue('doc', 'avatar:' + CMP.me.username, mine); }
  }

  /* ---------------------------------------------------------------- */
  /* IndexedDB de anexos → Drive                                       */
  /* ---------------------------------------------------------------- */
  function encVal(v) {
    if (v instanceof Blob) return blobToB64(v).then(function (d) { return { __b: 1, t: v.type || '', n: v.name || '', m: v.lastModified || 0, d: d }; });
    if (Array.isArray(v)) return Promise.all(v.map(encVal));
    if (v && typeof v === 'object' && !(v instanceof Date)) { var ks = Object.keys(v); return Promise.all(ks.map(function (k) { return encVal(v[k]); })).then(function (vs) { var o = {}; ks.forEach(function (k, i) { o[k] = vs[i]; }); return o; }); }
    return Promise.resolve(v);
  }
  function decVal(v) {
    if (v && v.__b) { var u = bytesFromB64(v.d); return v.n ? new File([u], v.n, { type: v.t, lastModified: v.m || Date.now() }) : new Blob([u], { type: v.t }); }
    if (Array.isArray(v)) return v.map(decVal);
    if (v && typeof v === 'object') { var o = {}; for (var k in v) o[k] = decVal(v[k]); return o; }
    return v;
  }
  var idbMem = {};
  function fakeReq() { return { result: undefined, error: null, readyState: 'pending', onsuccess: null, onerror: null, onupgradeneeded: null, onblocked: null, addEventListener: function (t, f) { this['on' + t] = f; }, removeEventListener: function () { } }; }
  function fire(rq, ok, val) { rq.readyState = 'done'; if (ok) { rq.result = val; if (rq.onsuccess) rq.onsuccess({ target: rq, type: 'success' }); } else { rq.error = val; if (rq.onerror) rq.onerror({ target: rq, type: 'error' }); } }
  function fakeDB(name) {
    var bucket = 'idb-' + name.replace(/[^a-z0-9]/gi, '');
    var mem = idbMem[name] = idbMem[name] || {};
    return {
      name: name, objectStoreNames: { contains: function () { return true; }, length: 1 },
      createObjectStore: function () { return {}; }, close: function () { },
      transaction: function () {
        var tx = { oncomplete: null, onerror: null, onabort: null, error: null, n: 0, addEventListener: function (t, f) { this['on' + t] = f; } };
        function done(ok) { tx.n--; if (tx.n === 0) setTimeout(function () { var h = ok ? tx.oncomplete : tx.onerror; if (h) h({ target: tx }); }, 0); }
        var st = {
          put: function (v, k) {
            var rq = fakeReq(); tx.n++; var key = String(k); mem[key] = v;
            encVal(v).then(function (e) { return api('cmpFilePut', { bucket: bucket, key: key, mime: 'application/json', name: key + '.json', data: b64FromBytes(new TextEncoder().encode(JSON.stringify(e))) }); })
              .then(function () { fire(rq, true, k); done(true); }, function (err) { toast('No se pudo guardar el anexo: ' + err.message, true); fire(rq, false, err); done(false); });
            return rq;
          },
          get: function (k) {
            var rq = fakeReq(); tx.n++; var key = String(k);
            if (mem[key] !== undefined) { setTimeout(function () { fire(rq, true, mem[key]); done(true); }, 0); return rq; }
            api('cmpFileGet', { bucket: bucket, key: key }).then(function (r) {
              var v = r && r.found ? decVal(JSON.parse(new TextDecoder().decode(bytesFromB64(r.data)))) : undefined;
              if (v !== undefined) mem[key] = v; fire(rq, true, v); done(true);
            }, function (err) { fire(rq, true, undefined); done(true); });
            return rq;
          },
          delete: function (k) {
            var rq = fakeReq(); tx.n++; var key = String(k); delete mem[key];
            api('cmpFileDel', { bucket: bucket, key: key }).then(function () { fire(rq, true); done(true); }, function () { fire(rq, true); done(true); });
            return rq;
          }
        };
        tx.objectStore = function () { return st; };
        return tx;
      }
    };
  }
  var idbShim = {
    open: function (name, ver) {
      if (SHARED_IDB.indexOf(name) < 0) return realIDB.open(name, ver);
      var rq = fakeReq(); setTimeout(function () { fire(rq, true, fakeDB(name)); }, 0); return rq;
    },
    deleteDatabase: function (name) {
      if (SHARED_IDB.indexOf(name) < 0) return realIDB.deleteDatabase(name);
      var rq = fakeReq(); setTimeout(function () { fire(rq, true); }, 0); return rq;
    },
    cmp: function (a, b) { return realIDB.cmp(a, b); }
  };

  /* ---------------------------------------------------------------- */
  /* Cola de envío al servidor                                         */
  /* ---------------------------------------------------------------- */
  var Q = {}, qTimer = null, flushing = false, status = 'ok';
  function queue(col, id, data) {
    Q[col + '|' + id] = { col: col, id: id, data: clone(data) };
    setStatus('saving');
    clearTimeout(qTimer); qTimer = setTimeout(flush, 700);
  }
  function inQueue(col, id) { return !!Q[col + '|' + id] || !!(flushing && flushing[col + '|' + id]); }
  function flush() {
    if (flushing) { clearTimeout(qTimer); qTimer = setTimeout(flush, 500); return; }
    var keys = Object.keys(Q); if (!keys.length) { setStatus('ok'); return; }
    var batch = keys.slice(0, 20).map(function (k) { var x = Q[k]; delete Q[k]; return x; });
    flushing = {}; batch.forEach(function (x) { flushing[x.col + '|' + x.id] = 1; });
    Promise.all(batch.map(function (x) {
      var d = x.col === 'doc' ? wrapDoc(x.data) : clone(x.data);
      if (x.col === 'req') attachPhotos(d);
      return dehydrate(d).then(function (dd) { var mk = x.col + '|' + x.id; return { col: x.col, id: x.id, base: (CMP.meta[mk] || {}).v || 0, data: dd, local: x.data }; });
    }))
      .then(function (items) {
        return api('cmpPush', { items: items.map(function (i) { return { col: i.col, id: i.id, base: i.base, data: i.data }; }) }).then(function (r) { return { items: items, r: r }; });
      })
      .then(function (o) {
        var changed = false;
        (o.r.results || []).forEach(function (res) {
          var it = o.items.filter(function (i) { return i.col === res.col && i.id === res.id; })[0]; if (!it) return;
          var mk = res.col + '|' + res.id;
          if (res.status === 'ok') {
            CMP.meta[mk] = { v: res.v, by: (CMP.meta[mk] || {}).by || CMP.me.username };
            CMP.known[mk] = it.col === 'doc' ? it.local : JSON.stringify(it.local);
          } else if (res.status === 'conflict') {
            if (res.col === 'req' && it.base === 0 && res.item && res.item.by === CMP.me.username) { CMP.meta[mk] = { v: res.item.v, by: res.item.by }; CMP.known[mk] = JSON.stringify(it.local); queue('req', res.id, it.local); }
            else if (res.col === 'req' && it.base === 0 && res.item) { renameReq(res.id, it.local); changed = true; }
            else { applyItem(res.item || { col: res.col, id: res.id, del: true }, true); changed = true; toast(Lx('Otro usuario actualizó ' + res.id + '. Se cargó la versión más reciente; revisa y vuelve a intentarlo.', 'Another user updated ' + res.id + '. The latest version was loaded; review it and try again.', '別のユーザーが ' + res.id + ' を更新しました。最新版を読み込みました。確認して再度お試しください。'), true); }
          } else {
            toast(res.id + ': ' + (res.error || Lx('No se guardó', 'Not saved', '保存されませんでした')), true);
            restore(res.col, res.id); changed = true;
          }
        });
        if (o.r.rev) CMP.rev = Math.max(CMP.rev, 0);
        flushing = false;
        if (changed) softRender();
        setStatus(Object.keys(Q).length ? 'saving' : 'ok');
        if (Object.keys(Q).length) flush(); else pull();
      })
      .catch(function (err) {
        batch.forEach(function (x) { var k = x.col + '|' + x.id; if (!Q[k]) Q[k] = x; });
        flushing = false; setStatus('error', err.message);
        clearTimeout(qTimer); qTimer = setTimeout(flush, 8000);
      });
  }
  /* Las fotos de la solicitud viven en memoria del motor (PHOTOS): viajan con el registro. */
  function attachPhotos(d) {
    try { if (Array.isArray(d.photoKeys) && typeof PHOTOS === 'object') { var m = {}; d.photoKeys.forEach(function (k) { if (PHOTOS[k]) m[k] = PHOTOS[k]; }); if (Object.keys(m).length) d.cmpPhotos = m; } } catch (e) { }
  }
  function wrapDoc(v) { v = String(v); try { return { t: 'json', v: JSON.parse(v) }; } catch (e) { return { t: 'str', v: v }; } }
  function unwrapDoc(d) { if (d && d.t === 'json') return JSON.stringify(d.v); if (d && d.t === 'str') return String(d.v); return typeof d === 'string' ? d : JSON.stringify(d); }
  function renameReq(oldId, local) {
    var used = reqList().concat(engineReqs()).map(function (r) { return r.id; });
    var m = /^(.*?)(\d+)$/.exec(oldId) || [null, 'PR-26-', '0'];
    var n = seqFrom(engineReqs().concat(reqList())), nid;
    do { nid = m[1] + String(n++).padStart(4, '0'); } while (used.indexOf(nid) >= 0);
    var r = engineReqs().filter(function (x) { return x.id === oldId; })[0];
    if (r) { r.id = nid; try { if (S.active === oldId) S.active = nid; S.seq = n; } catch (e) { } }
    var copy = clone(local); copy.id = nid;
    queue('req', nid, copy);
    toast(Lx('El folio ' + oldId + ' ya lo usó otra persona; tu solicitud quedó como ' + nid + '.', 'Folio ' + oldId + ' was already used by someone else; your request is now ' + nid + '.', '番号 ' + oldId + ' は他の人が使用済みのため、依頼は ' + nid + ' になりました。'));
  }
  function restore(col, id) {
    var mk = col + '|' + id;
    if (col === 'req') {
      var list = engineReqs(), i = list.findIndex(function (r) { return r.id === id; });
      if (CMP.known[mk]) { var srv = JSON.parse(CMP.known[mk]); if (i >= 0) list[i] = srv; }
      else if (i >= 0) list.splice(i, 1);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Lectura periódica de cambios de otros usuarios                    */
  /* ---------------------------------------------------------------- */
  var pulling = false;
  function engineReqs() { try { return S.reqs; } catch (e) { return []; } }
  function applyItem(it, force) {
    var mk = it.col + '|' + it.id;
    if (!force && inQueue(it.col, it.id)) return false;
    if (it.col === 'doc' && /^avatar:/.test(it.id) && it.data) { CMP.avatars = CMP.avatars || {}; }
    if (it.del || it.data == null) {
      delete CMP.known[mk]; delete CMP.meta[mk];
      if (it.col === 'req') { var l = engineReqs(), j = l.findIndex(function (r) { return r.id === it.id; }); if (j >= 0) l.splice(j, 1); }
      return true;
    }
    var data = hydrate(clone(it.data));
    CMP.meta[mk] = { v: it.v, by: it.by };
    if (it.col === 'req') {
      if (data.cmpPhotos) { CMP.photos = CMP.photos || {}; Object.keys(data.cmpPhotos).forEach(function (k) { if (data.cmpPhotos[k]) { CMP.photos[k] = data.cmpPhotos[k]; try { PHOTOS[k] = data.cmpPhotos[k]; } catch (e) { } } }); delete data.cmpPhotos; }
      var s = JSON.stringify(data);
      if (CMP.known[mk] === s) return false;
      CMP.known[mk] = s;
      if (CMP.ready) {
        var list = engineReqs(), i = list.findIndex(function (r) { return r.id === it.id; });
        if (i >= 0) list[i] = JSON.parse(s); else list.push(JSON.parse(s));
      }
      return true;
    }
    var str = unwrapDoc(data);
    if (CMP.known[mk] === str) return false;
    CMP.known[mk] = str; CMP.docStr[it.id] = str;
    if (/^avatar:/.test(it.id)) { CMP.avatars = CMP.avatars || {}; CMP.avatars['u-' + it.id.slice(7)] = str; try { S.avatars['u-' + it.id.slice(7)] = str; } catch (e) { } }
    if (it.id === 'sigs:' + CMP.me.username && CMP.ready) { try { S.sigs = Object.assign({}, JSON.parse(str), S.sigs); } catch (e) { } }
    if (CMP.ready) resetCaches(it.id);
    return true;
  }
  function resetCaches(key) {
    try { if (key === 'ktmex.alta.v1' && typeof AL === 'object') AL.db = null; } catch (e) { }
    try { if (key === 'ktmex.sc.v1' && typeof SC === 'object') SC.db = null; } catch (e) { }
  }
  /* V4.0.3: mientras la ventana de Compras está cerrada (el usuario está en el inicio) el motor no consulta al servidor. */
  function hiddenFrame() { try { var fe = window.frameElement; return !!fe && !fe.getClientRects().length; } catch (e) { return false; } }
  function pull() {
    if (pulling || !CMP.ready || hiddenFrame()) return;
    pulling = true;
    api('cmpPull', { since: CMP.rev }).then(function (r) {
      var items = (r && r.items) || [];
      return prefetch(items.map(function (i) { return i.data; })).then(function () {
        var changed = false;
        items.forEach(function (it) { if (applyItem(it)) changed = true; });
        CMP.rev = Math.max(CMP.rev, (r && r.rev) || 0);
        if (changed) softRender();
        if (status === 'error') setStatus('ok');
      });
    }).catch(function (err) { setStatus('error', err.message); }).then(function () { pulling = false; });
  }
  var renderPending = false;
  function editing() {
    var a = document.activeElement;
    if (document.querySelector('#ov:not([hidden])')) return true;
    if (window.__cmpDrawing) return true;
    return !!(a && a.closest && a.closest('#main') && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable));
  }
  function softRender() {
    if (!CMP.ready) return;
    if (editing()) { renderPending = true; setStatus(status, null, true); return; }
    renderPending = false;
    try { renderHeader(); render(); } catch (e) { console.warn('render', e); }
    setStatus(status);
  }
  document.addEventListener('focusout', function () { if (renderPending) setTimeout(function () { if (!editing()) softRender(); }, 300); }, true);
  document.addEventListener('pointerdown', function (e) { if (e.target && e.target.tagName === 'CANVAS') window.__cmpDrawing = true; }, true);
  document.addEventListener('pointerup', function () { window.__cmpDrawing = false; }, true);

  /* ---------------------------------------------------------------- */
  /* Indicador de guardado                                             */
  /* ---------------------------------------------------------------- */
  var badge = null, lastPV = false;
  function setStatus(s, msg, pendingView) {
    status = s; lastPV = pendingView;
    if (!badge) {
      badge = document.createElement('button'); badge.type = 'button'; badge.id = 'cmp-sync';
      badge.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9000;border:1px solid #d6dee8;background:#fff;color:#334155;border-radius:999px;padding:5px 11px;font:600 12px system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,35,70,.12);cursor:pointer';
      badge.onclick = function () { if (renderPending) softRender(); flush(); pull(); };
      (document.body || document.documentElement).appendChild(badge);
    }
    var t = s === 'saving' ? Lx('● Guardando…', '● Saving…', '● 保存中…') : s === 'error' ? Lx('⚠ Sin conexión · reintentando', '⚠ Offline · retrying', '⚠ 接続なし・再試行中') : (renderPending || pendingView) ? Lx('↻ Hay cambios nuevos · actualizar', '↻ New changes · refresh', '↻ 新しい変更があります・更新') : Lx('✓ Guardado en el servidor', '✓ Saved on the server', '✓ サーバーに保存済み');
    badge.textContent = t; badge.title = msg || '';
    badge.style.color = s === 'error' ? '#b91c1c' : s === 'saving' ? '#a16207' : (renderPending || pendingView) ? '#1d4ed8' : '#15803d';
  }
  window.addEventListener('beforeunload', function (e) { if (Object.keys(Q).length || flushing) { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pull(); });

  /* ---------------------------------------------------------------- */
  /* Arranque                                                          */
  /* ---------------------------------------------------------------- */
  function boot() {
    coverMsg(Lx('Cargando Compras…', 'Loading Purchasing…', '購買を読み込み中…'), Lx('Leyendo solicitudes y documentos del servidor', 'Reading requests and documents from the server', 'サーバーから依頼と文書を読み込み中'));
    api('cmpBoot', {}).then(function (b) {
      buildIdentity(b);
      CMP.rev = b.rev || 0;
      var items = b.items || [];
      coverMsg(Lx('Cargando Compras…', 'Loading Purchasing…', '購買を読み込み中…'), Lx('Descargando firmas y anexos (' + items.length + ' registros)', 'Downloading signatures and attachments (' + items.length + ' records)', '署名と添付ファイルをダウンロード中（' + items.length + '件）'));
      return prefetch(items.map(function (i) { return i.data; })).then(function () {
        items.forEach(function (it) { applyItem(it, true); });
        CMP.avatars = CMP.avatars || {};
        try { mainPrefs = JSON.parse(realLS.getItem(ns(MAIN_KEY)) || 'null'); } catch (e) { mainPrefs = null; }
        var mySigs = null; try { mySigs = JSON.parse(CMP.docStr['sigs:' + CMP.me.username] || 'null'); } catch (e) { }
        if (mySigs) { mainPrefs = mainPrefs || {}; mainPrefs.sigs = Object.assign({}, mySigs, mainPrefs.sigs || {}); }
        if (mainPrefs) { delete mainPrefs.reqs; mainPrefs.tab = initMsg.tab || mainPrefs.tab; mainPrefs.active = null; }
        Object.defineProperty(window, 'localStorage', { value: shim, configurable: true });
        Object.defineProperty(window, 'indexedDB', { value: idbShim, configurable: true });
        return loadEngine();
      });
    }).then(function () {
      afterEngine();
      homeBar();
      CMP.ready = true;
      try { hostInit(initMsg); } catch (e) { console.warn('hostInit', e); }
      cover.remove();
      setStatus('ok');
      setInterval(pull, PULL_MS);
    }).catch(function (err) {
      console.error(err);
      coverMsg(Lx('No se pudo cargar Compras', 'Purchasing could not be loaded', '購買を読み込めませんでした'), err.message, true);
    });
  }
  /* Formatos oficiales (RFQ, Bench Mark, Ringi): se descargan una vez, al primer uso. */
  var formsP = null;
  window.cmpForms = function () {
    if (!formsP) formsP = fetch('assets/formatos-oficiales.b64?' + ENGINE_VER).then(function (r) { if (!r.ok) throw new Error('formatos-oficiales'); return r.text(); }).catch(function (e) { formsP = null; throw e; });
    return formsP;
  };
  /* V4.0.5 · Botón «Inicio» dentro de la página (antes era una barra del portal que se quedaba fija arriba) */
  function homeBar() {
    if (!HOSTED || document.getElementById('cmp-homebar')) return;
    var st = document.createElement('style');
    st.textContent = '#cmp-homebar{display:flex;align-items:center;padding:12px 0 0}' +
      '#cmp-home{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line,#E2E8F0);background:var(--card,#fff);color:var(--ink,#0F2A4A);font:600 13px/1 Inter,system-ui,sans-serif;padding:9px 15px;border-radius:999px;cursor:pointer;box-shadow:0 1px 2px rgba(15,35,70,.06)}' +
      '#cmp-home:hover{border-color:#287bd4;color:#287bd4}@media print{#cmp-homebar{display:none}}';
    document.head.appendChild(st);
    var bar = document.createElement('div'); bar.id = 'cmp-homebar';
    bar.innerHTML = '<button type="button" id="cmp-home"><span aria-hidden="true">←</span> <span id="cmp-home-t"></span></button>';
    var wrap = document.querySelector('.wrap') || document.body; wrap.insertBefore(bar, wrap.firstChild);
    document.getElementById('cmp-home-t').textContent = Lx('Inicio', 'Home', 'ホーム');
    document.getElementById('cmp-home').onclick = function () { try { window.parent.KTP.closeModule(); } catch (e) { } };
  }
  function loadEngine() {   /* V4.0.3: se insertan todos a la vez; async=false conserva el orden de ejecución */
    return Promise.all(ENGINE.map(function (name) {
      return new Promise(function (res, rej) {
        var s = document.createElement('script'); s.src = 'js/motor/' + name + '.js?' + ENGINE_VER; s.async = false;
        s.onload = function () { res(); }; s.onerror = function () { rej(new Error('No se pudo cargar ' + name + '.js')); };
        document.body.appendChild(s);
      });
    }));
  }

  /* ---------------------------------------------------------------- */
  /* Ajustes del motor: usuario real, flujos de Sheets, sin simulador  */
  /* ---------------------------------------------------------------- */
  function afterEngine() {
    /* El usuario activo siempre es quien inició sesión. */
    try { Object.defineProperty(S, 'profile', { get: function () { return CMP.meId; }, set: function () { }, enumerable: true, configurable: true }); } catch (e) { }
    try { S.follow = false; } catch (e) { }
    try { if (CMP.avatars) S.avatars = Object.assign({}, S.avatars || {}, CMP.avatars); } catch (e) { }
    try { Object.keys(CMP.photos || {}).forEach(function (k) { PHOTOS[k] = CMP.photos[k]; }); } catch (e) { }

    /* Seguimiento de RFQ calculado con las solicitudes reales (antes venía de un Excel de ejemplo). */
    function rfqTrack() {
      var by = {}, today = nowISO().slice(0, 10);
      (S.reqs || []).forEach(function (r) {
        if (!r.rfq) return; var q = r.rfq, b = null; try { b = reqBuyer(r); } catch (e) { }
        var k = (b && (b.rt || b.name)) || '—', o = by[k] = by[k] || { b: k, c: 0, cd: 0, og: 0, d: 0, t: 0 };
        var due = String(q.dueBM || '').slice(0, 10), last = ''; try { last = String(trkSince(r) || '').slice(0, 10); } catch (e) { }
        o.t++;
        if (q.stage === 'done') { if (due && last && last > due) o.cd++; else o.c++; }
        else if (due && today > due) o.d++; else o.og++;
      });
      return Object.keys(by).map(function (k) { return by[k]; });
    }
    try { Object.defineProperty(window, 'BUYER_DATA', { configurable: true, get: function () { return { rfq: rfqTrack(), sav: [] }; }, set: function () { } }); } catch (e) { }
    try {
      I['bd.rfq.src'] = ['Source: requests registered in the system.', 'Fuente: solicitudes registradas en el sistema.', '出典：システムに登録された申請。'];
      I['bd.sav.src'] = ['No negotiated-savings data has been captured yet.', 'Todavía no hay datos de ahorro negociado capturados.', '交渉による削減額のデータはまだありません。'];
    } catch (e) { }

    /* Sin selector "Ver como" ni botones del simulador. */
    var st = document.createElement('style');
    st.textContent = 'label[for="profileSel"],#profileSel,[data-viewas],[data-act="reset"],[data-act="doReset"],[data-act="autofill"],[data-sig="demo"],[data-sample],.demo-only{display:none!important}';
    document.head.appendChild(st);


  }
})();
