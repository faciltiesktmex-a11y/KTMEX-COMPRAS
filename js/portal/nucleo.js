/* =====================================================================
   KTMEX Compras V4.0 · Núcleo del portal
   Sesión, servidor (Apps Script), vistas, idioma, avisos, ventanas de
   módulo, flujos de aprobación y administración. Los componentes de la
   interfaz (barra lateral, temas, novedades, mosaicos, matriz de accesos,
   personalización, selector de fechas, cursor, vista por dispositivo,
   comentarios) usan estas funciones globales.
   ===================================================================== */
'use strict';

/* ---------- estado global que usan los componentes ---------- */
let SESSION = null;                 /* { token, user:{ username, nombre, rol, role_id, can_admin, must_change } } */
let LANG = (function () { let l = ''; try { l = localStorage.getItem('ktmex_lang') || ''; } catch (e) {} return ['es', 'en', 'ja'].indexOf(l) >= 0 ? l : 'es'; })();
window.EN_EXTRA = window.EN_EXTRA || {};
window.JA_DICT = window.JA_DICT || {};

const KTP = (function () {
  const SESSION_KEY = 'ktmex.compras.session.v4';
  const API_URL = (window.KTMEX_CONFIG && window.KTMEX_CONFIG.API_URL) || '';
  const st = { boot: null, avisos: [], module: null, frameReady: false, frameUser: '', initSent: false, pendingInit: null, gotoAfter: null, preloadT: 0, timers: [] };
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L3 = (es, en, ja) => LANG === 'en' ? en : LANG === 'ja' ? (ja || en) : es;

  /* ---------- servidor ---------- */
  async function call(action, payload, retried) {
    if (!API_URL) throw new Error('Falta la URL del servidor en config.js');
    const body = Object.assign({ action: action }, payload || {});
    if (SESSION && SESSION.token && action !== 'login') body.token = SESSION.token;
    let r;
    try { r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), cache: 'no-store' }); }
    catch (e) { offline(true); throw new Error(L3('Sin conexión con el servidor.', 'No connection to the server.', 'サーバーに接続できません。')); }
    offline(false);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    let res; try { res = await r.json(); } catch (e) { throw new Error('La respuesta del servidor no es válida.'); }
    if (res && res.ok) return res.data;
    const err = String((res && res.error) || 'Error del servidor');
    if (/sesi[oó]n inv[aá]lida|expirad|vencid/i.test(err) && action !== 'login' && !retried && SESSION) {
      const ok = await relogin();
      if (ok) return call(action, payload, true);
    }
    throw new Error(err);
  }
  function offline(on) { const o = $('offline-status'); if (o) o.style.display = on ? '' : 'none'; }

  /* ---------- sesión ---------- */
  function saveSession() { try { if (SESSION) sessionStorage.setItem(SESSION_KEY, JSON.stringify(SESSION)); else sessionStorage.removeItem(SESSION_KEY); } catch (e) {} }
  function userOut(u) {
    return { username: u.username, nombre: u.display_name || u.username, rol: u.role_id === 'ADMIN' ? 'admin' : 'usuario',
      role_id: u.role_id, can_admin: !!u.can_admin, must_change: !!u.must_change };
  }
  async function login() {
    const user = ($('log-user').value || '').trim().toLowerCase(), pwd = $('log-pwd').value || '';
    const err = $('log-err'); err.style.display = 'none';
    if (!user || !pwd) { err.style.display = ''; return; }
    const b = document.querySelector('#view-login .kxl-go'); if (b) b.disabled = true;
    try {
      const d = await call('login', { username: user, password: pwd });
      SESSION = { token: d.token, user: userOut(d.user) }; saveSession(); $('log-pwd').value = '';
      if (SESSION.user.must_change) { passwordModal(true); return; }
      await enter();
    } catch (e) { err.innerHTML = '<i class="fas fa-times-circle" style="margin-right:4px"></i>' + esc(/contraseña|password|incorrect/i.test(e.message) ? L3('Usuario o contraseña incorrectos', 'Wrong user or password', 'ユーザー名またはパスワードが違います') : e.message); err.style.display = ''; }
    finally { if (b) b.disabled = false; }
  }
  async function logout() {
    const tk = SESSION;
    SESSION = null; saveSession(); resetUser();
    showView('login');
    if (tk) { try { await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'logout', token: tk.token }), cache: 'no-store' }); } catch (e) {} }
  }
  /* V4.0.3 · Al cerrar sesión (o antes de entrar con otro usuario) no queda nada del usuario anterior en pantalla:
     nombre, foto, avisos, mosaicos y la ventana de Compras se borran, y el motor se descarta. */
  function resetUser() {
    clearTimers(); clearTimeout(st.preloadT);
    st.boot = null; st.avisos = [];
    destroyEngine();
    window.KT_ACC_DATA = null; window.KT_NEWS = { aud: {}, notices: [] };
    try { window.dispatchEvent(new Event('ktacc-data')); } catch (e) {}
    const np = $('notif-panel'); if (np) np.style.display = 'none';
    document.body.classList.remove('kx-buyer', 'kx-admin');
    paintMe(); paintAvisos(); paintRole();
    const kn = $('kd-nm'); if (kn) kn.textContent = '';
    const ka = $('kd-av'); if (ka) { ka.innerHTML = ''; ka.__h = ''; }
    fire('logout');
  }
  function cover(on, msg) {
    let c = $('kt-entrando');
    if (!on) { if (c) c.remove(); document.body.classList.remove('kx-entrando'); return; }
    if (!c) { c = document.createElement('div'); c.id = 'kt-entrando'; document.body.appendChild(c); }
    c.innerHTML = '<div class="kt-ent-box"><i class="fas fa-spinner fa-spin"></i><b>' + esc(msg || '') + '</b></div>';
    document.body.classList.add('kx-entrando');
  }
  async function enter() {
    resetUser();
    paintMe();   /* nombre de quien entra mientras llega su perfil */
    cover(true, L3('Cargando su espacio de trabajo…', 'Loading your workspace…', 'ワークスペースを読み込み中…'));
    showView('home');
    try {
      st.boot = await call('cmpPortalBoot', {});
      SESSION.user.can_admin = !!st.boot.canAdmin; saveSession();
      st.avisos = st.boot.avisos || [];
      window.KT_ACC_DATA = st.boot.acc || null;
      window.KT_NEWS = st.boot.novedades || { aud: {}, notices: [] };
      window.dispatchEvent(new Event('ktacc-data'));
    } catch (e) { toast(e.message, 'err'); }
    if (!SESSION) { cover(false); return; }
    paintMe(); paintAvisos(); paintRole();
    clearTimers(); st.timers.push(setInterval(refreshAvisos, 60000));
    fire('session');
    cover(false);
    /* V4.0.3: el motor de Compras se precarga en segundo plano; al abrir una ventana ya está listo */
    st.preloadT = setTimeout(preloadEngine, 1200);
  }
  function clearTimers() { st.timers.forEach(clearInterval); st.timers = []; }
  async function refreshAvisos() { if (!SESSION) return; try { st.avisos = (await call('cmpAvisos', {})).avisos || []; paintAvisos(); } catch (e) {} }

  /* contraseña temporal o cambio voluntario (ventana del ZIP) */
  function passwordModal(forced) {
    $('pwd-forced-note').style.display = forced ? '' : 'none';
    $('pwd-modal-close').style.display = forced ? 'none' : '';
    $('pwd-modal-title').textContent = forced ? L3('Cree su contraseña', 'Create your password', 'パスワードを作成') : L3('Cambiar contraseña', 'Change password', 'パスワード変更');
    ['pwd-actual', 'pwd-nueva', 'pwd-confirma'].forEach(id => $(id).value = '');
    pwdCheck(); openModal('modal-password'); setTimeout(() => $('pwd-actual').focus(), 50);
  }
  function pwdCheck() {
    const v = $('pwd-nueva').value || '';
    const rule = (id, ok) => { const e = $(id); if (e) e.style.color = ok ? '#16A34A' : '#64748B'; };
    rule('pwd-rule-len', v.length >= 10); rule('pwd-rule-letter', /[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(v)); rule('pwd-rule-digit', /\d/.test(v));
  }
  async function submitPassword() {
    const cur = $('pwd-actual').value, nx = $('pwd-nueva').value, cf = $('pwd-confirma').value;
    if (nx !== cf) { toast(L3('La confirmación no coincide.', 'Confirmation does not match.', '確認が一致しません。'), 'err'); return; }
    if (nx.length < 10 || !/[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(nx) || !/\d/.test(nx)) { toast(L3('Use al menos 10 caracteres, con letras y números.', 'Use at least 10 characters with letters and numbers.', '10文字以上で英字と数字を含めてください。'), 'err'); return; }
    const b = $('btn-pwd-save'); b.disabled = true;
    try {
      await call('changeMyPassword', { current: cur, next: nx });
      const forced = SESSION.user.must_change; SESSION.user.must_change = false; saveSession();
      closeModal('modal-password'); toast(L3('Contraseña guardada.', 'Password saved.', 'パスワードを保存しました。'), 'ok');
      if (forced) await enter();
    } catch (e) { toast(e.message, 'err'); } finally { b.disabled = false; }
  }
  /* sesión vencida: se pide solo la contraseña y se repite la acción */
  let reloginWait = null;
  function relogin() {
    if (reloginWait) return reloginWait.p;
    let res; const p = new Promise(r => res = r); reloginWait = { p: p, res: res };
    $('relogin-usuario').textContent = SESSION.user.nombre + ' (' + SESSION.user.username + ')';
    $('relogin-pwd').value = ''; $('relogin-err').style.display = 'none'; openModal('modal-relogin');
    setTimeout(() => $('relogin-pwd').focus(), 50);
    return p;
  }
  async function reloginSend() {
    const b = $('relogin-ok'); b.disabled = true;
    try {
      const d = await call('login', { username: SESSION.user.username, password: $('relogin-pwd').value });
      SESSION.token = d.token; saveSession(); closeModal('modal-relogin');
      const w = reloginWait; reloginWait = null; if (w) w.res(true);
    } catch (e) { $('relogin-err').textContent = e.message; $('relogin-err').style.display = ''; }
    finally { b.disabled = false; }
  }
  function reloginClose() { closeModal('modal-relogin'); const w = reloginWait; reloginWait = null; if (w) w.res(false); logout(); }

  /* ---------- vistas ---------- */
  const VIEWS = ['login', 'home', 'compra', 'admin'];
  function showView(v) {
    if (v !== 'login' && v !== 'home' && !SESSION) v = 'login';
    VIEWS.forEach(k => { const e = $('view-' + k); if (e) e.style.display = k === v ? 'block' : 'none'; });
    document.body.classList.toggle('kx-home', v === 'home');
    document.body.classList.toggle('kx-login', v === 'login');
    const lo = $('kxh-logout'); if (lo) lo.style.display = SESSION ? '' : 'none';
    window.scrollTo(0, 0); applyLanguage(); fire('view', v);
  }
  function kxGate(f) { if (!SESSION) { showView('login'); return; } f(); }

  /* ---------- ventanas de módulo (una por módulo; carga el motor de Compras) ---------- */
  const MODS = {
    'new': { t: ['Requerimiento de compra', 'Purchase requisition', '購買依頼'] },
    'new:cot': { t: ['Solicitud de cotizaciones', 'Quotation requests', '見積依頼'] },
    fdash: { t: ['Dashboard de gastos e inversiones', 'Spending and investment dashboard', '費用・投資ダッシュボード'] },
    rfq: { t: ['RFQ · Benchmark · Ringi', 'RFQ · Benchmark · Ringi', 'RFQ・ベンチマーク・稟議'] },
    inbox: { t: ['Bandeja de entrada', 'Inbox', '受信トレイ'] }, 'inbox:cot': { t: ['Cotizaciones', 'Quotations', '見積'] },
    mine: { t: ['Mis solicitudes y órdenes', 'My requests and orders', '自分の依頼と発注'] }, 'mine:rdash': { t: ['Dashboard', 'Dashboard', 'ダッシュボード'] },
    budget: { t: ['Presupuestos', 'Budgets', '予算'] }, dash: { t: ['Dashboard', 'Dashboard', 'ダッシュボード'] },
    'bdash:po': { t: ['Órdenes de compra', 'Purchase orders', '発注書'] }, 'bdash:sav': { t: ['Ahorros', 'Savings', 'コスト削減'] },
    'bdash:sup': { t: ['Evaluación de proveedores', 'Supplier evaluation', 'サプライヤー評価'] }, 'bdash:rep': { t: ['Reporte de compras y ventas', 'Purchasing & sales report', '購買・販売レポート'] },
    'bdash:roster': { t: ['Gestión de personal', 'Personnel management', '人員管理'] }, 'bdash:rfq': { t: ['Seguimiento de RFQ', 'RFQ tracking', 'RFQ追跡'] },
    'bdash:docs': { t: ['Facturas y recepción', 'Invoices and receipt', '請求書と受領'] }, alta: { t: ['Registro de proveedores', 'Supplier registration', 'サプライヤー登録'] },
    'alta:inbox': { t: ['Registro de proveedores', 'Supplier registration', 'サプライヤー登録'] }
  };
  function modTitle(tab, sec) { const m = MODS[tab + (sec ? ':' + sec : '')] || MODS[tab]; return m ? L3(m.t[0], m.t[1], m.t[2]) : L3('Compras', 'Purchasing', '購買'); }
  /* V4.0.3 · Un solo motor por sesión. Antes cada ventana recargaba el motor completo (≈4 MB de código) y volvía a pedir
     todos los datos al servidor; ahora el motor se carga una vez (en segundo plano después de entrar) y las ventanas
     solo cambian de pestaña dentro de él. Al cambiar de ventana pide al servidor únicamente lo que cambió. */
  const ENGINE_URL = 'compras-app.html?v=4.0.7';
  function loadEngine(want) {
    const f = $('compras-frame'); if (!f || !SESSION) return;
    st.frameUser = SESSION.user.username; st.frameReady = false; st.initSent = false; st.gotoAfter = null;
    st.pendingInit = want || { tab: 'inbox', sec: null };
    f.src = ENGINE_URL;
  }
  function destroyEngine() {
    const f = $('compras-frame'); if (f && f.getAttribute('src') !== 'about:blank') f.src = 'about:blank';
    st.module = null; st.frameReady = false; st.frameUser = ''; st.initSent = false; st.pendingInit = null; st.gotoAfter = null;
    const c = $('compras-cargando'); if (c) c.style.display = '';
  }
  function engineFor() { return !!SESSION && st.frameUser === SESSION.user.username; }
  function preloadEngine() { if (SESSION && !engineFor()) loadEngine(null); }
  function ktBuyGo_(tab, sec) {
    kxGate(function () {
      clearTimeout(st.preloadT);
      window.__kxWant = { tab: tab, sec: sec || null, id: Date.now() };
      if (tab === 'new') window.__ktReqMode = sec === 'cot' ? 'cot' : 'rfq';
      const key = tab + '|' + (sec || ''), want = { tab: tab === 'new' ? 'new' : tab, sec: sec || null };
      $('compra-title').textContent = modTitle(tab, sec);
      st.module = key;
      showView('compra');
      measure();
      if (!engineFor()) { $('compras-cargando').style.display = ''; loadEngine(want); return; }
      if (st.frameReady) { $('compras-cargando').style.display = 'none'; post(Object.assign({ tipo: 'cmp-goto', lang: LANG }, want)); setTimeout(measure, 60); return; }
      /* el motor todavía está cargando: abre esta ventana en cuanto termine */
      $('compras-cargando').style.display = '';
      if (st.initSent) st.gotoAfter = want; else st.pendingInit = want;
    });
  }
  /* Regresar al inicio deja el motor cargado (abrir otra ventana es inmediato); closeModule(true) lo descarta. */
  function closeModule(silent) { if (silent) destroyEngine(); else { st.module = null; showView('home'); } }
  function post(msg) { const f = $('compras-frame'); if (f && f.contentWindow) f.contentWindow.postMessage(Object.assign({ app: 'compras-host' }, msg), '*'); }
  /* alto de la ventana: del encabezado hasta el borde inferior; en celular y iPad la barra lateral va abajo y se descuenta */
  function bottomBar() { const d = $('kxd'); if (!d) return 0; const r = d.getBoundingClientRect(); return (r.width > r.height && r.top > window.innerHeight / 2) ? Math.max(0, window.innerHeight - r.top + 4) : 0; }
  function measure() { const f = $('compras-frame'); if (!f) return; const top = Math.max(0, f.getBoundingClientRect().top);   /* V4.0.5: sin barra fija */ f.style.height = Math.max(320, window.innerHeight - top - bottomBar()) + 'px'; }
  window.addEventListener('resize', measure); window.addEventListener('orientationchange', () => setTimeout(measure, 250));
  window.addEventListener('message', async function (e) {
    const f = $('compras-frame'); if (!f || e.source !== f.contentWindow) return;
    const m = e.data || {}; if (m.app !== 'compras' || !SESSION) return;
    if (!engineFor()) return;
    if (m.tipo === 'cmp-boot') {
      const p = st.pendingInit || { tab: 'inbox', sec: null }; st.initSent = true;
      post({ tipo: 'cmp-init', user: { nombre: SESSION.user.nombre, username: SESSION.user.username, rol: SESSION.user.rol }, sim: false, lang: LANG, tab: p.tab, sec: p.sec });
    } else if (m.tipo === 'cmp-ready') {
      st.frameReady = true; $('compras-cargando').style.display = 'none'; measure(); setTimeout(measure, 400);
      if (st.gotoAfter) { post(Object.assign({ tipo: 'cmp-goto', lang: LANG }, st.gotoAfter)); st.gotoAfter = null; }
    } else if (m.tipo === 'cmp-api') {
      const action = String(m.action || '');
      if (action.indexOf('cmp') !== 0 || action.indexOf('cmpAdm') === 0) { post({ tipo: 'cmp-api-res', rid: m.rid, ok: false, error: 'Acción no permitida' }); return; }
      try { const data = await call(action, m.payload || {}); post({ tipo: 'cmp-api-res', rid: m.rid, ok: true, data: data }); if (action === 'cmpPush') setTimeout(refreshAvisos, 1500); }
      catch (err) { post({ tipo: 'cmp-api-res', rid: m.rid, ok: false, error: err.message }); }
    } else if (m.tipo === 'cmp-setlang' && m.lang && m.lang !== LANG) { setLanguage(m.lang, true); }
  });
  function frameWin() { try { const f = $('compras-frame'); return f && f.contentWindow && f.contentWindow.S ? f.contentWindow : null; } catch (e) { return null; } }

  /* ---------- quién es y qué ve ---------- */
  function me() { return (st.boot && st.boot.me) || null; }
  function roles() { const m = me(); return (m && m.roles) || []; }
  function isAdmin() { const m = me(); return !!(m && m.admin); }
  function canAdmin() { return !!(SESSION && SESSION.user.can_admin); }
  function ktBuyerNow_() { return !!SESSION && (isAdmin() || roles().some(r => ['buy', 'pur', 'padm', 'bmStaff', 'bmSp', 'bmMgr', 'bmSr'].indexOf(r) >= 0)); }
  function homeMode() {   /* r = solicitante · a = aprobador · b = compras */
    if (!SESSION) return '';
    if (ktBuyerNow_()) return 'b';
    const rs = roles();
    if (rs.some(r => /^(sp1|sp2|mgr|relMgr|rg[A-Z])/.test(r))) return 'a';
    return 'r';
  }
  function paintRole() {
    document.body.classList.toggle('kx-buyer', !!SESSION);
    document.body.classList.toggle('kx-admin', canAdmin());
    document.querySelectorAll('.kt-buy-only').forEach(e => { e.style.display = ktBuyerNow_() ? '' : 'none'; });
    document.querySelectorAll('.kt-admin-only').forEach(e => { e.style.display = canAdmin() ? '' : 'none'; });
  }
  function directory() { return (st.boot && st.boot.directory) || []; }
  function fotoDe_(name) {
    const m = me(); if (!m || !st.boot || !st.boot.photo) return '';
    const n = String(name || '').toLowerCase().trim();
    return (n === String(m.name).toLowerCase() || n === m.username) ? st.boot.photo : '';
  }
  function paintMe() {
    const m = me(); const nm = $('v81-role-name'), av = $('kt-me-av');
    if (nm) nm.textContent = m ? m.name : (SESSION ? SESSION.user.nombre : '');
    if (av) av.innerHTML = st.boot && st.boot.photo ? '<img alt="" src="' + st.boot.photo + '">' : '';
  }

  /* ---------- avisos de pendientes (campana) ---------- */
  const STAGE_TXT = {
    requester: ['Firma del solicitante', 'Requester signature'], specialist1: ['Especialista / Ingeniero', 'Specialist / Engineer'], specialist2: ['Asistente de gerente', 'Assistant manager'],
    manager: ['Gerente', 'Manager'], purchasing: ['Compras', 'Purchasing'], bm_staff: ['Benchmark · comprador', 'Benchmark · buyer'], bm_specialist: ['Benchmark · especialista', 'Benchmark · specialist'],
    bm_manager: ['Benchmark · gerente de compras', 'Benchmark · purchasing manager'], bm_srmanager: ['Benchmark · Sr. gerente', 'Benchmark · Sr. manager']
  };
  function stageTxt(s) { const t = STAGE_TXT[s]; if (t) return L3(t[0], t[1]); return String(s || '').replace(/^ringi_/, 'Ringi · ').replace(/_/g, ' '); }
  function seenKey() { return 'ktmex.avisos.vistos.' + (SESSION ? SESSION.user.username : ''); }
  function seen() { try { return JSON.parse(localStorage.getItem(seenKey()) || '[]'); } catch (e) { return []; } }
  function paintAvisos() {
    const s = seen(), n = st.avisos.filter(a => s.indexOf(a.id + '|' + a.etapa) < 0).length;
    const bd = $('notif-badge'); if (bd) { bd.textContent = n; bd.style.display = n ? '' : 'none'; }
    const list = $('notif-list'); if (!list) return;
    $('notif-panel-title').textContent = L3('Pendientes', 'Pending', '保留中');
    $('notif-panel-sub').textContent = L3('Lo que le toca firmar o revisar', 'What you need to sign or review', '署名・確認が必要なもの');
    $('notif-mark-all').textContent = L3('Marcar como vistos', 'Mark as seen', '既読にする');
    list.innerHTML = st.avisos.length ? st.avisos.map(a => {
      const nw = s.indexOf(a.id + '|' + a.etapa) < 0;
      return '<button type="button" class="kt-av" data-av="' + esc(a.id) + '" style="all:unset;display:block;cursor:pointer;padding:11px 14px;border-bottom:1px solid #F1F5F9;' + (nw ? 'background:#EFF6FF' : '') + '">' +
        '<div style="font-size:.78rem;font-weight:700;color:#0F172A">' + esc(a.folio) + ' · ' + esc(stageTxt(a.etapa)) + '</div>' +
        '<div style="font-size:.74rem;color:#475569;margin-top:2px">' + esc(a.titulo || '') + (a.solicitante ? ' — ' + esc(a.solicitante) : '') + '</div></button>';
    }).join('') : '<div style="padding:24px;text-align:center;color:#94A3B8;font-size:.8rem">' + esc(L3('No tiene pendientes', 'Nothing pending', '保留中の項目はありません')) + '</div>';
  }
  function markAllSeen() { try { localStorage.setItem(seenKey(), JSON.stringify(st.avisos.map(a => a.id + '|' + a.etapa))); } catch (e) {} paintAvisos(); }
  function toggleNotif(force) {
    const p = $('notif-panel'); if (!p) return;
    const on = force != null ? force : p.style.display === 'none' || !p.style.display;
    p.style.display = on ? 'block' : 'none'; if (on) { paintAvisos(); refreshAvisos(); }
  }
  document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('[data-av]');
    if (a) { toggleNotif(false); markAllSeen(); ktBuyGo_('inbox'); return; }
    const p = $('notif-panel');
    if (p && p.style.display === 'block' && !e.target.closest('#notif-panel') && !e.target.closest('#notif-bell') && !e.target.closest('#kd-bell')) p.style.display = 'none';
  });

  /* ---------- idioma ---------- */
  /* Traducción del portal: cada texto guarda su original en español y el último valor que se puso;
     si la página cambia el texto, ese nuevo texto pasa a ser el original. Así, volver a español
     siempre restituye el texto original (antes se quedaba el japonés o el inglés). */
  const ORIG = new WeakMap();
  function uiText(s) { const k = String(s == null ? '' : s); if (LANG === 'en') return window.EN_EXTRA[k] || k; if (LANG === 'ja') return window.JA_DICT[k] || window.EN_EXTRA[k] || k; return k; }
  function trLine(o) {
    const k = o.trim(); if (!k) return o;
    let t = uiText(k);
    if (t === k && /\d/.test(k)) {   /* V4.0.4: textos con cifras («5 usuario(s)») contra las claves con {n} */
      const nums = k.match(/\d+(?:[.,]\d+)*/g), pat = k.replace(/\d+(?:[.,]\d+)*/g, '{n}'), tp = uiText(pat);
      if (tp !== pat) { let i = 0; t = tp.replace(/\{n\}/g, () => (nums[i++] != null ? nums[i - 1] : '')); }
    }
    return t === k ? o : o.replace(k, t);
  }
  /* V4.0.4 · Puesto capturado en la hoja → [en, es, ja] (mismo criterio que el motor de Compras) */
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
  /* V4.0.4: textos del Inicio que no venían en los diccionarios del ZIP */
  let extrasN = -1;
  function addExtras() {
    if (!window.EN_EXTRA || !window.JA_DICT) return;
    const n = Object.keys(window.JA_DICT).length + Object.keys(window.EN_EXTRA).length; if (n === extrasN) return;   /* se repite si otro componente agregó textos */
    Object.assign(window.EN_EXTRA, { 'MÉXICO': 'MEXICO', 'JAPÓN': 'JAPAN' });
    Object.assign(window.JA_DICT, { 'MÉXICO': 'メキシコ', 'JAPÓN': '日本' });
    /* la Matriz de accesos ya no tiene cuenta master con nombre: sus textos dicen «Administración de Compras» */
    [[window.EN_EXTRA, 'Purchasing administration'], [window.JA_DICT, '購買管理']].forEach(function (pair) {
      const d = pair[0], nm = pair[1];
      Object.keys(d).forEach(function (k) { if (k.indexOf('Pedro Loya Rocha') >= 0) { const nk = k.split('Pedro Loya Rocha').join('Administración de Compras'); if (!d[nk]) d[nk] = String(d[k]).split('Pedro Loya Rocha').join(nm); } });
    });
    extrasN = Object.keys(window.JA_DICT).length + Object.keys(window.EN_EXTRA).length;
  }
  /* V4.0.4: la Matriz de accesos se dibuja con textos en español; se traduce cada vez que cambia */
  let accT = 0;
  try {
    new MutationObserver(function (ms) {
      if (LANG === 'es') return;
      if (!ms.some(m => { const t = m.target; return t && t.nodeType === 1 && (t.id === 'kt-acc-ov' || (t.closest && t.closest('#kt-acc-ov'))) || [].some.call(m.addedNodes, n => n.id === 'kt-acc-ov'); })) return;
      clearTimeout(accT); accT = setTimeout(function () { const ov = document.getElementById('kt-acc-ov'); if (ov) applyLanguage(ov); }, 30);
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  function applyLanguage(root) {
    root = root || document.body; if (!root) return; addExtras();
    document.documentElement.lang = LANG;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => {
      const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|IFRAME)$/.test(p.tagName) || p.closest('[data-notr],#kxd')) return NodeFilter.FILTER_REJECT;
      return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach(n => {
      let rec = ORIG.get(n);
      if (!rec || n.nodeValue !== rec.set) { rec = { o: n.nodeValue }; ORIG.set(n, rec); }
      const nv = trLine(rec.o); if (n.nodeValue !== nv) n.nodeValue = nv; rec.set = nv;
    });
    root.querySelectorAll('#kt-acc-ov option').forEach(o => { if (o.dataset.ktO == null) o.dataset.ktO = o.text; const v = trLine(o.dataset.ktO); if (o.text !== v) o.text = v; });
    root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
      if (el.closest('#kxd,[data-notr]')) return;
      ['placeholder', 'title', 'aria-label'].forEach(a => {
        if (!el.hasAttribute(a)) return;
        const ko = 'data-kt-o-' + a, ks = 'data-kt-s-' + a, cur = el.getAttribute(a);
        if (!el.hasAttribute(ko) || cur !== el.getAttribute(ks)) el.setAttribute(ko, cur);
        const t = trLine(el.getAttribute(ko)); if (cur !== t) el.setAttribute(a, t); el.setAttribute(ks, t);
      });
    });
  }
  function setLanguage(l, fromFrame) {
    if (['es', 'en', 'ja'].indexOf(l) < 0) return;
    LANG = l; try { localStorage.setItem('ktmex_lang', l); } catch (e) {}
    applyLanguage(); paintAvisos();
    /* V4.0.4: el motor de Compras queda cargado toda la sesión; se le avisa el idioma nuevo (antes solo lo recibía al cargar) */
    if (!fromFrame && engineFor() && st.frameReady) post({ tipo: 'cmp-lang', lang: l });
    if (st.module) { const p = st.module.split('|'); $('compra-title').textContent = modTitle(p[0], p[1] || null); }
    fire('lang', l);
  }

  /* ---------- utilidades de interfaz ---------- */
  function toast(msg, type) {
    const box = $('kt-toasts'); if (!box) { alert(msg); return; }
    const t = typeof type === 'boolean' ? (type ? 'err' : 'ok') : (type || 'ok');
    const el = document.createElement('div'); el.className = 'kt-toast kt-toast-' + t; el.textContent = msg;
    box.appendChild(el); setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 400); }, t === 'err' ? 5200 : 3200);
  }
  function openModal(id) { const m = $(id); if (m) m.style.display = 'flex'; }
  function closeModal(id) { const m = $(id); if (m) m.style.display = 'none'; }

  /* ---------- flujos de aprobación (hoja CMP_FLUJOS) ---------- */
  function ktFlowOK_() { return false; }      /* V4.0.1: sin ventana de flujos; se editan en la hoja CMP_FLUJOS */
  function flowRows() { return (st.boot && st.boot.flows) || []; }
  function hasFlows() { return !!(st.boot && st.boot.hasFlows); }

  /* ---------- administración ---------- */
  function ktAdminOpen_() { kxGate(function () { if (!canAdmin()) { toast(L3('Solo la administración.', 'Administration only.', '管理者のみ'), 'err'); return; } showView('admin'); if (window.KTAdmin) window.KTAdmin.open(); }); }

  /* ---------- eventos para componentes ---------- */
  const H = {};
  function on(ev, fn) { (H[ev] = H[ev] || []).push(fn); }
  function fire(ev, a) { (H[ev] || []).forEach(fn => { try { fn(a); } catch (e) { console.error(e); } }); }

  /* ---------- arranque ---------- */
  function start() {
    ['log-user', 'log-pwd'].forEach(id => { const e = $(id); if (e) e.addEventListener('keydown', ev => { if (ev.key === 'Enter') login(); }); });
    try { const sv = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); if (sv && sv.token && sv.user) SESSION = sv; } catch (e) {}
    if (SESSION && SESSION.user.must_change) { showView('login'); passwordModal(true); }
    else if (SESSION) enter(); else showView('login');
    applyLanguage();
  }

  return { call, api: call, login, logout, enter, saveSession, showView, kxGate, ktBuyGo_, closeModule, preloadEngine, engineReady: () => engineFor() && st.frameReady, post, frameWin, me, roles, isAdmin, canAdmin,
    ktBuyerNow_, homeMode, directory, fotoDe_, paintRole, toggleNotif, markAllSeen, refreshAvisos, uiText, applyLanguage, setLanguage, toast, openModal, closeModal,
    passwordModal, pwdCheck, submitPassword, reloginSend, reloginClose, ktFlowOK_, flowRows, hasFlows,
    ktAdminOpen_, on, fire, start, esc, L3, lang: () => LANG, posTr, get boot() { return st.boot; } };
})();

/* ---------- nombres globales que usan los componentes del ZIP ---------- */
function api(data) { const d = Object.assign({}, data); const a = d.action; delete d.action; return KTP.call(a, d); }
function login() { return KTP.login(); }
function logout() { return KTP.logout(); }
function saveSession() { return KTP.saveSession(); }
function showView(v) { return KTP.showView(v); }
function setLanguage(l) { return KTP.setLanguage(l); }
function applyLanguage(r) { return KTP.applyLanguage(r); }
function uiText(s) { return KTP.uiText(s); }
function toast(m, t) { return KTP.toast(m, t); }
function openModal(id) { return KTP.openModal(id); }
function closeModal(id) { return KTP.closeModal(id); }
function fotoDe_(n) { return KTP.fotoDe_(n); }
function ktBuyGo_(t, s) { return KTP.ktBuyGo_(t, s); }
function ktBuyerNow_() { return KTP.ktBuyerNow_(); }
function ktFlowOK_() { return KTP.ktFlowOK_(); }
function ktAdminOpen_() { return KTP.ktAdminOpen_(); }
function comprasPost_(m) { return KTP.post(m); }
/* V4.0.5 · Las solicitudes -1K y los RFQ se crean solo en la bandeja de Compras (ya no hay ventana aparte).
   Quien no tiene el privilegio «Solicitante» va a su bandeja (sección de solicitudes de cotización). */
function kxPuedeSolicitar_() { try { return KTP.isAdmin() || KTP.roles().indexOf('req') >= 0; } catch (e) { return false; } }
function kxCotSol() { KTP.kxGate(function () { if (kxPuedeSolicitar_()) KTP.ktBuyGo_('new', 'cot'); else KTP.ktBuyGo_('inbox', 'cot'); }); }
function kxRfqGo() { KTP.kxGate(function () { if (kxPuedeSolicitar_()) KTP.ktBuyGo_('new', 'rfq'); else KTP.ktBuyGo_('inbox'); }); }
function submitPasswordChange() { return KTP.submitPassword(); }
function pwdCheckStrength_() { return KTP.pwdCheck(); }
function reloginEnviar_() { return KTP.reloginSend(); }
function reloginCerrar_() { return KTP.reloginClose(); }
function markAllNotificationsReadUI() { return KTP.markAllSeen(); }
window.kxGate = function (f) { return KTP.kxGate(f); };
window.KTP = KTP;

/* =====================================================================
   Documentos compartidos del portal (en Google Sheets): globos de
   comentarios. Se guardan como listas
   de registros con id; si dos personas guardan a la vez, se combinan
   registro por registro (nadie pierde lo suyo).
   ===================================================================== */
const KTS = (function () {
  const KEYS = ['ktmex.cmt.v1'];   /* V4.0.5: sin 'ktmex-cotsol-v1' (ventana vieja de -1K retirada) */
  const st = {}; KEYS.forEach(k => st[k] = { v: 0, str: null, busy: false, again: null });
  const idOf = x => x && (x.id || x.k || x.uid);
  const listOf = o => Array.isArray(o) ? o : (o && Array.isArray(o.items) ? o.items : null);
  function parse(s) { try { return JSON.parse(s); } catch (e) { return null; } }
  function fromItem(it) { const d = it && it.data; return d && d.t === 'str' ? String(d.v) : (d == null ? null : JSON.stringify(d)); }
  async function refresh() {
    if (!SESSION) return;
    try {
      const r = await KTP.call('cmpDocsGet', { ids: KEYS });
      (r.items || []).forEach(it => { const s = st[it.id]; if (s && !s.busy && it.v >= s.v) { s.v = it.v; s.str = fromItem(it); } });
      window.dispatchEvent(new Event('kts-change'));
    } catch (e) {}
  }
  function get(k) { return st[k] ? st[k].str : null; }
  /* combina mis cambios (base → mío) sobre lo que hay en el servidor */
  function merge(baseStr, mineStr, srvStr) {
    const b = parse(baseStr), m = parse(mineStr), s = parse(srvStr);
    const lb = listOf(b) || [], lm = listOf(m), ls = listOf(s);
    if (!lm || !ls) return mineStr;
    const bi = {}; lb.forEach(x => bi[idOf(x)] = JSON.stringify(x));
    const mi = {}; lm.forEach(x => mi[idOf(x)] = x);
    const changed = lm.filter(x => bi[idOf(x)] !== JSON.stringify(x)), gone = Object.keys(bi).filter(id => !mi[id]);
    let out = ls.filter(x => gone.indexOf(String(idOf(x))) < 0);
    changed.forEach(x => { const i = out.findIndex(y => idOf(y) === idOf(x)); if (i >= 0) out[i] = x; else out.unshift(x); });
    if (Array.isArray(s)) return JSON.stringify(out);
    const o = Object.assign({}, s); o.items = out; return JSON.stringify(o);
  }
  async function push(k, base, mine) {
    const s = st[k]; s.busy = true;
    try {
      for (let i = 0; i < 4; i++) {
        const r = await KTP.call('cmpPush', { items: [{ col: 'doc', id: k, base: s.v, data: { t: 'str', v: mine } }] });
        const res = (r.results || [])[0] || {};
        if (res.status === 'ok') { s.v = res.v; s.str = mine; break; }
        if (res.status === 'conflict') { const srv = res.item ? fromItem(res.item) : null; s.v = res.item ? res.item.v : 0; mine = merge(base, mine, srv); base = srv; s.str = mine; continue; }
        throw new Error(res.error || 'No se guardó');
      }
    } catch (e) { KTP.toast(e.message, 'err'); }
    finally { s.busy = false; window.dispatchEvent(new Event('kts-change')); if (s.again) { const a = s.again; s.again = null; set(k, a); } }
  }
  function set(k, v) {
    const s = st[k]; if (!s) return;
    const base = s.str; s.str = String(v);
    if (s.busy) { s.again = s.str; return; }
    push(k, base, s.str);
  }
  /* fotos y archivos de las solicitudes de cotización (Drive, carpeta del sistema) */
  async function filePut(key, blob) {
    const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); });
    await KTP.call('cmpFilePut', { bucket: 'cotsol', key: String(key), name: blob.name || String(key), mime: blob.type || 'application/octet-stream', data: b64 });
  }
  async function fileGet(key) {
    const r = await KTP.call('cmpFileGet', { bucket: 'cotsol', key: String(key) });
    if (!r || !r.found) return null;
    const bin = atob(r.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: r.mime || 'application/octet-stream' });
  }
  KTP.on('session', () => { refresh(); });
  KTP.on('logout', () => { KEYS.forEach(k => st[k] = { v: 0, str: null, busy: false, again: null }); window.dispatchEvent(new Event('kts-change')); });   /* V4.0.3 */
  setInterval(refresh, 30000);
  return { get, set, refresh, filePut, fileGet, KEYS };
})();
window.KTS = KTS;
/* algunos componentes consultan window.SESSION */
try { Object.defineProperty(window, 'SESSION', { get: function () { return SESSION; }, configurable: true }); } catch (e) {}
document.addEventListener('DOMContentLoaded', function () { KTP.start(); });
