/* =====================================================================
   KTMEX Compras V4.0.1 · Administración de usuarios y solicitudes (portal)
   Agregar personal, privilegios, contraseñas temporales, fotos, bajas y bitácora.
   Disponible para el rol ADMIN y para la administración de Compras (padm).
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var DEPTS = [['SP', 'Sales & Purchasing'], ['FC', 'Facilities'], ['ACC', 'Accounting'], ['BL1', 'Blanking 1'], ['Body', 'Body Parts'], ['ENV', 'Environmental'],
    ['GA', 'General Affairs'], ['GS', 'General Store'], ['Gral.', 'General KTM'], ['HR', 'Human Resources'], ['IAD', 'Internal Audit'], ['IL', 'Internal Logistics'],
    ['IT', 'Information Technology'], ['MT', 'Maintenance'], ['PC', 'Production Control'], ['PE', 'Production Engineering'], ['PPM', 'Project Planning & Mgmt'],
    ['QC', 'Quality Control'], ['ST', 'Stamping'], ['Safety', 'Safety'], ['TPS', 'Toyota Production System'], ['WE', 'Welding']];
  var GROUPS = [
    ['Solicitudes', [['req', 'Solicitante', 'Crea solicitudes de compra'], ['relMgr', 'Libera solicitudes', 'Gerente que libera si no está en CMP_FLUJOS']]],
    ['Compras', [['pur', 'Recibe solicitudes', 'Firma la etapa «Compras» del RFQ'], ['buy', 'Comprador', 'Tableros, carga de trabajo y turnos'], ['padm', 'Administración de Compras', 'Administra usuarios, reglas y tipos de cambio']]],
    ['Bench Mark', [['bmStaff', 'Comprador BM', 'Prepara el Bench Mark'], ['bmSp', 'Especialista BM', 'Revisa el Bench Mark'], ['bmMgr', 'Gerente BM', 'Aprueba el Bench Mark'], ['bmSr', 'Sr. gerente BM', 'Aprobación final del Bench Mark']]],
    ['Ringi y contabilidad', [['rgPurchase', 'Ringi · Compras', ''], ['rgAccFa', 'Contabilidad · activo fijo', ''], ['rgAccBudget', 'Contabilidad · presupuesto', ''],
      ['rgAccAmgr', 'Contabilidad · manager', ''], ['rgTreasurer', 'Tesorería', ''], ['rgPresident', 'Presidencia', '']]],
    ['Respaldo de cadena (si no se define en CMP_FLUJOS)', [['sp1', 'Especialista / ingeniero', ''], ['sp2', 'Asistente de gerente', ''], ['mgr', 'Gerente', ''],
      ['rgAmgr', 'Ringi · asistente de gerente', ''], ['rgMgr', 'Ringi · gerente', ''], ['rgSmgr', 'Ringi · Sr. manager', ''], ['rgGm', 'Ringi · gerente general', '']]]
  ];
  var RLAB = {}; GROUPS.forEach(function (g) { g[1].forEach(function (r) { RLAB[r[0]] = r[1]; }); });
  var ACT = { CMP_USER_CREATE: 'Alta de usuario', CMP_USER_UPDATE: 'Datos o privilegios', CMP_USER_BAJA: 'Baja', CMP_USER_ALTA: 'Reactivación',
    CMP_USER_PASSWORD: 'Contraseña temporal nueva', CMP_USER_PHOTO: 'Foto', CMP_PASSWORD_CHANGE: 'Cambió su contraseña', LOGIN: 'Ingreso',
    CMP_ALTA: 'Nueva solicitud', CMP_ETAPA: 'Cambio de etapa', USER_CREATE: 'Alta de usuario', USER_STATUS: 'Cambio de estado', USER_PASSWORD_RESET: 'Contraseña restablecida', USER_ROLE: 'Cambio de rol' };

  var ST = { data: null, filter: 'activos', q: '', tab: 'users', log: null, hideLogins: true, busy: false };

  var CSS = '#adminView{display:none;flex-direction:column;min-height:100vh}#adminView.show{display:flex}' +
    '.adm{flex:1;overflow:auto;padding:18px 22px 40px}.adm-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}.adm-tabs{display:flex;gap:6px;margin-right:auto}' +
    '.adm-tabs button,.adm-f button{border:1px solid #d6e0ec;background:#fff;color:#33475f;border-radius:999px;padding:7px 14px;font-weight:700;font-size:13px}.adm-tabs button.on,.adm-f button.on{background:#173e67;border-color:#173e67;color:#fff}' +
    '.adm-f{display:flex;gap:6px;flex-wrap:wrap}.adm input[type=search],.adm-in,.adm select{border:1px solid #cbd5e1;border-radius:9px;padding:9px 11px;font:inherit;background:#fff;min-width:0}' +
    '.adm-btn{border:0;border-radius:9px;background:#287bd4;color:#fff;padding:9px 14px;font-weight:700;font-size:13px}.adm-btn.sec{background:#fff;color:#173e67;border:1px solid #c9d6e6}.adm-btn.warn{background:#fff;color:#b42318;border:1px solid #f1c0bb}.adm-btn:disabled{opacity:.55;cursor:wait}' +
    '.adm-card{background:#fff;border:1px solid #e3eaf3;border-radius:14px;box-shadow:0 6px 18px #1c47700d;overflow:hidden}.adm-t{width:100%;border-collapse:collapse;font-size:13px}.adm-t th{text-align:left;background:#f4f7fb;color:#52637a;font-size:11px;text-transform:uppercase;letter-spacing:.04em;padding:9px 12px;border-bottom:1px solid #e3eaf3}' +
    '.adm-t td{padding:9px 12px;border-bottom:1px solid #eef2f7;vertical-align:middle}.adm-t tr:last-child td{border-bottom:0}.adm-u{display:flex;align-items:center;gap:10px}.adm-ph{width:38px;height:38px;border-radius:50%;flex:none;background:#e6effa;color:#173e67;display:grid;place-items:center;font-weight:800;font-size:13px;overflow:hidden;border:2px solid #d5e3f3}.adm-ph img{width:100%;height:100%;object-fit:cover}' +
    '.adm-u b{display:block}.adm-u small{color:#6b7c93}.adm-chip{display:inline-block;background:#eef4fb;color:#1f4f86;border-radius:999px;padding:2px 8px;margin:2px 3px 2px 0;font-size:11px;font-weight:700}.adm-chip.k{background:#fff4e5;color:#9a5b00}' +
    '.adm-st{font-size:11px;font-weight:800;border-radius:999px;padding:3px 9px;white-space:nowrap}.adm-st.ok{background:#e8f7ee;color:#18794e}.adm-st.pend{background:#fff7e0;color:#9a6700}.adm-st.off{background:#f1f3f6;color:#6b7280}' +
    '.adm-acts{display:flex;gap:6px;flex-wrap:wrap}.adm-acts button{border:1px solid #d6e0ec;background:#fff;border-radius:8px;padding:5px 9px;font-size:12px;font-weight:700;color:#173e67}.adm-acts button.warn{color:#b42318;border-color:#f1c0bb}' +
    '.adm-empty{padding:28px;text-align:center;color:#6b7c93}.adm-note{background:#eef6ff;border:1px solid #cfe3fb;color:#174a78;border-radius:12px;padding:11px 14px;margin-bottom:14px;font-size:13px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}' +
    '.adm-ov{position:fixed;inset:0;z-index:50;background:rgba(15,30,55,.45);display:grid;place-items:center;padding:16px}.adm-dlg{background:#fff;border-radius:16px;width:min(760px,100%);max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 24px 60px rgba(10,30,60,.35)}' +
    '.adm-dlg h3{margin:0;padding:16px 20px;border-bottom:1px solid #e8eef5;font-size:17px}.adm-dlg .bd{padding:16px 20px}.adm-dlg .ft{padding:12px 20px;border-top:1px solid #e8eef5;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}' +
    '.adm-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}.adm-g label,.adm-fl{display:grid;gap:5px;font-size:12px;font-weight:700;color:#33475f}.adm-g .full{grid-column:1/-1}' +
    '.adm-rg{border:1px solid #e3eaf3;border-radius:12px;padding:10px 12px;margin-top:12px}.adm-rg legend{font-size:12px;font-weight:800;color:#173e67;padding:0 4px}.adm-rg .ops{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 12px}' +
    '.adm-rg label{display:flex;gap:8px;align-items:flex-start;font-weight:600;font-size:13px;color:#1f2f45}.adm-rg label small{display:block;color:#7a8aa0;font-weight:500;font-size:11px}.adm-rg details summary{cursor:pointer;font-size:12px;font-weight:800;color:#173e67}' +
    '.adm-pw{font:700 22px ui-monospace,Consolas,monospace;letter-spacing:.06em;background:#f4f7fb;border:1px dashed #9fb6d1;border-radius:10px;padding:12px 14px;text-align:center;margin:10px 0}' +
    '.adm-err{color:#b42318;font-size:13px;margin-top:8px;min-height:18px}.adm-phbox{display:flex;align-items:center;gap:12px}.adm-phbox .adm-ph{width:64px;height:64px;font-size:20px}' +
    '@media(max-width:700px){.adm-g{grid-template-columns:1fr}.adm-t thead{display:none}.adm-t td{display:block;border:0;padding:4px 12px}.adm-t tr{display:block;border-bottom:1px solid #eef2f7;padding:8px 0}}';

  function api(a, p) { return window.KTP.api(a, p); }
  function initials(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
  function ph(u) { return '<span class="adm-ph">' + (u.photo ? '<img alt="" src="' + E(u.photo) + '">' : E(initials(u.name))) + '</span>'; }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function suggestUser(name) {
    var w = norm(name).replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    if (!w.length) return '';
    var last = w.length >= 4 ? w[2] : w.length === 3 ? w[1] : (w[1] || '');
    return (w[0] + (last ? '.' + last : '')).slice(0, 40);
  }
  function fmt(iso) { if (!iso) return '—'; var d = new Date(iso); if (isNaN(d)) return E(iso); return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); }
  function stateOf(u) { return !u.active ? ['off', 'Baja'] : u.must_change ? ['pend', 'Pendiente de primer ingreso'] : ['ok', 'Activo']; }

  function mount() {
    if ($('adminView')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var v = document.createElement('section'); v.id = 'adminView';
    v.innerHTML = '<div class="kt-winbar"><button type="button" class="kt-back" id="adminBack"><i class="fas fa-arrow-left"></i> Inicio</button><b>Administración de usuarios</b><span class="kt-sp"></span></div><div class="adm" id="admBody"></div>';
    $('view-admin').appendChild(v);
    $('adminBack').onclick = function () { close(); showView('home'); };
    v.addEventListener('click', onClick);
    v.addEventListener('input', function (e) { if (e.target.id === 'admQ') { ST.q = e.target.value; drawTable(); } if (e.target.id === 'admRQ') { ST.rq = e.target.value; drawReqs(); } });
  }
  function open() {
    mount();
    $('adminView').classList.add('show');
    load();
  }
  function close() { var v = $('adminView'); if (v) v.classList.remove('show'); }

  function load() {
    $('admBody').innerHTML = '<div class="adm-empty">Cargando usuarios…</div>';
    return api('cmpAdmList', { photos: true }).then(function (d) { ST.data = d; draw(); })
      .catch(function (e) { $('admBody').innerHTML = '<div class="adm-empty">No se pudo cargar: ' + E(e.message) + '</div>'; });
  }
  function draw() {
    var d = ST.data;
    if (ST.tab === 'reqs' && !d.isAdmin) ST.tab = 'users';
    var users = d.users;
    var counts = { activos: users.filter(function (u) { return u.active; }).length, pend: users.filter(function (u) { return u.active && u.must_change; }).length, baja: users.filter(function (u) { return !u.active; }).length, todos: users.length };
    var note = d.staffMissing ? '<div class="adm-note"><span>Faltan <b>' + d.staffMissing + '</b> personas del equipo de Compras de la versión anterior (con su foto y puesto).</span><button type="button" class="adm-btn" data-a="seed">Dar de alta al personal de Compras</button></div>' : '';
    var flowNote = (window.KTP && KTP.canAdmin() && !KTP.hasFlows()) ? '<div class="adm-note"><span>La hoja <b>CMP_FLUJOS</b> está vacía: cargue los flujos de aprobación del sistema anterior (rutas por departamento). Después se editan directamente en la hoja.</span><button type="button" class="adm-btn" data-a="flows">Cargar flujos del sistema anterior</button></div>' : '';
    var tab = function (k, t) { return '<button type="button" data-tab="' + k + '" class="' + (ST.tab === k ? 'on' : '') + '">' + t + '</button>'; };
    var tools = ST.tab === 'users' ? '<input type="search" id="admQ" placeholder="Buscar nombre, usuario o puesto" value="' + E(ST.q) + '"><button type="button" class="adm-btn" data-a="new">+ Agregar usuario</button>'
      : ST.tab === 'reqs' ? '<input type="search" id="admRQ" placeholder="Buscar folio, título o solicitante" value="' + E(ST.rq || '') + '"><button type="button" class="adm-btn sec" data-a="reloadReqs">Actualizar</button>'
      : '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="admHideLog" ' + (ST.hideLogins ? 'checked' : '') + '> Ocultar ingresos</label><button type="button" class="adm-btn sec" data-a="reloadLog">Actualizar</button>';
    $('admBody').innerHTML =
      '<div class="adm-top"><div class="adm-tabs">' + tab('users', 'Usuarios') + (d.isAdmin ? tab('reqs', 'Solicitudes') : '') + tab('log', 'Bitácora') + '</div>' + tools + '</div>' +
      (ST.tab === 'users' ? flowNote + note + '<div class="adm-f" style="margin-bottom:10px">' + [['activos', 'Activos'], ['pend', 'Pendientes de primer ingreso'], ['baja', 'Baja'], ['todos', 'Todos']].map(function (f) {
        return '<button type="button" data-f="' + f[0] + '" class="' + (ST.filter === f[0] ? 'on' : '') + '">' + f[1] + ' (' + counts[f[0]] + ')</button>';
      }).join('') + '</div><div class="adm-card" id="admTable"></div>'
      : ST.tab === 'reqs' ? '<div class="adm-note" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412"><span>Eliminar una solicitud la oculta para todos. Queda marcada como borrada en la hoja CMP_REGISTROS y en la Bitácora (se puede recuperar en Sheets).</span></div><div class="adm-card" id="admReqs"><div class="adm-empty">Cargando solicitudes…</div></div>'
      : '<div class="adm-card" id="admLog"><div class="adm-empty">Cargando bitácora…</div></div>');
    if (ST.tab === 'users') drawTable(); else if (ST.tab === 'reqs') loadReqs(); else loadLog();
    var hl = $('admHideLog'); if (hl) hl.onchange = function () { ST.hideLogins = hl.checked; drawLog(); };
  }
  /* ---------- solicitudes (solo el administrador del sistema) ---------- */
  function loadReqs() {
    api('cmpAdmReqList', {}).then(function (r) { ST.reqs = r.items || []; drawReqs(); })
      .catch(function (e) { var el = $('admReqs'); if (el) el.innerHTML = '<div class="adm-empty">' + E(e.message) + '</div>'; });
  }
  function money(n, c) { if (n === '' || n == null || isNaN(n)) return '—'; return Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 }) + (c ? ' ' + c : ''); }
  function drawReqs() {
    var el = $('admReqs'); if (!el || !ST.reqs) return;
    var q = norm(ST.rq || ''), list = ST.reqs.filter(function (r) { return !q || norm(r.folio + ' ' + r.titulo + ' ' + r.solicitante + ' ' + r.departamento + ' ' + r.etapa).indexOf(q) >= 0; });
    if (!list.length) { el.innerHTML = '<div class="adm-empty">' + (ST.reqs.length ? 'Sin resultados.' : 'No hay solicitudes.') + '</div>'; return; }
    el.innerHTML = '<table class="adm-t"><thead><tr><th>Folio</th><th>Título</th><th>Solicitante</th><th>Área</th><th>Etapa</th><th>Monto</th><th>Actualizado</th><th></th></tr></thead><tbody>' + list.map(function (r) {
      return '<tr><td style="white-space:nowrap"><b>' + E(r.folio) + '</b></td><td>' + E(r.titulo || '—') + '</td><td>' + E(r.solicitante || r.creador) + '</td><td>' + E(r.departamento || '—') + '</td>' +
        '<td><span class="adm-chip">' + E(r.etapa || '—') + '</span></td><td style="white-space:nowrap">' + money(r.monto, r.moneda) + '</td><td style="white-space:nowrap">' + fmt(r.actualizado) + '</td>' +
        '<td><div class="adm-acts"><button type="button" class="warn" data-a="reqdel" data-id="' + E(r.id) + '">Eliminar</button></div></td></tr>';
    }).join('') + '</tbody></table>';
  }
  function drawTable() {
    var d = ST.data, q = norm(ST.q);
    var list = d.users.filter(function (u) {
      if (ST.filter === 'activos' && !u.active) return false;
      if (ST.filter === 'pend' && !(u.active && u.must_change)) return false;
      if (ST.filter === 'baja' && u.active) return false;
      return !q || norm(u.name + ' ' + u.username + ' ' + u.pos + ' ' + u.dept).indexOf(q) >= 0;
    }).sort(function (a, b) { return (a.dept === 'SP' ? 0 : 1) - (b.dept === 'SP' ? 0 : 1) || a.name.localeCompare(b.name, 'es'); });
    if (!list.length) { $('admTable').innerHTML = '<div class="adm-empty">No hay usuarios en esta vista.</div>'; return; }
    $('admTable').innerHTML = '<table class="adm-t"><thead><tr><th>Persona</th><th>Área y puesto</th><th>Privilegios</th><th>Estado</th><th>Último ingreso</th><th></th></tr></thead><tbody>' +
      list.map(function (u) {
        var s = stateOf(u), me = u.username === d.me, lockAdm = u.role_id === 'ADMIN' && !d.isAdmin;
        var chips = (u.role_id === 'ADMIN' ? '<span class="adm-chip k">Administrador del sistema</span>' : '') + (u.roles.length ? u.roles.map(function (r) { return '<span class="adm-chip">' + E(RLAB[r] || r) + '</span>'; }).join('') : (u.role_id === 'ADMIN' ? '' : '<span style="color:#8a97a8">Sin privilegios</span>'));
        var acts = lockAdm ? '<span style="color:#8a97a8;font-size:12px">Solo un administrador del sistema</span>' :
          '<button type="button" data-a="edit" data-u="' + E(u.username) + '">Editar</button>' +
          (u.active ? '<button type="button" data-a="reset" data-u="' + E(u.username) + '">Nueva contraseña</button>' : '') +
          (me ? '' : u.active ? '<button type="button" class="warn" data-a="baja" data-u="' + E(u.username) + '">Dar de baja</button>' : '<button type="button" data-a="alta" data-u="' + E(u.username) + '">Reactivar</button>');
        return '<tr><td><div class="adm-u">' + ph(u) + '<div><b>' + E(u.name) + (me ? ' (tú)' : '') + '</b><small>' + E(u.username) + (u.email ? ' · ' + E(u.email) : '') + '</small></div></div></td>' +
          '<td>' + E(u.dept || '—') + '<br><small style="color:#6b7c93">' + E(u.pos || '') + '</small></td><td>' + chips + '</td>' +
          '<td><span class="adm-st ' + s[0] + '">' + s[1] + '</span></td><td style="white-space:nowrap">' + fmt(u.last_login) + '</td><td><div class="adm-acts">' + acts + '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }
  function loadLog() {
    api('cmpAdmLog', {}).then(function (r) { ST.log = r.rows || []; drawLog(); }).catch(function (e) { var el = $('admLog'); if (el) el.innerHTML = '<div class="adm-empty">' + E(e.message) + '</div>'; });
  }
  function drawLog() {
    var el = $('admLog'); if (!el || !ST.log) return;
    var rows = ST.log.filter(function (r) { return !(ST.hideLogins && r.action === 'LOGIN'); });
    if (!rows.length) { el.innerHTML = '<div class="adm-empty">Sin movimientos.</div>'; return; }
    el.innerHTML = '<table class="adm-t"><thead><tr><th>Fecha</th><th>Movimiento</th><th>Quién</th><th>Sobre</th><th>Detalle</th></tr></thead><tbody>' + rows.map(function (r) {
      var det = ''; try { var o = JSON.parse(r.detail || 'null'); if (o) det = Object.keys(o).map(function (k) { var v = o[k]; if (k === 'roles' && Array.isArray(v)) v = v.map(function (x) { return RLAB[x] || x; }).join(', '); return k + ': ' + (typeof v === 'object' ? JSON.stringify(v) : v); }).join(' · '); } catch (e) { det = r.detail; }
      return '<tr><td style="white-space:nowrap">' + fmt(r.at) + '</td><td>' + E(ACT[r.action] || r.action) + '</td><td>' + E(r.actor) + '</td><td>' + E(r.target) + '</td><td style="color:#52637a">' + E(det) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  /* ---------------- diálogos ---------------- */
  function dialog(title, body, foot) {
    var ov = document.createElement('div'); ov.className = 'adm-ov';
    ov.innerHTML = '<div class="adm-dlg" role="dialog" aria-modal="true"><h3>' + E(title) + '</h3><div class="bd">' + body + '</div><div class="ft">' + foot + '</div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov && !ov.dataset.lock) ov.remove(); });
    return ov;
  }
  function showPasswords(title, list, intro) {
    var txt = list.map(function (x) { return x.name + ' · usuario: ' + x.username + ' · contraseña temporal: ' + x.temp; }).join('\n');
    var body = '<p style="margin:0 0 6px">' + (intro || 'Entregue la contraseña en privado. <b>No se volverá a mostrar</b>; la persona la cambiará al entrar por primera vez.') + '</p>' +
      (list.length === 1 ? '<div style="font-size:13px;color:#52637a">' + E(list[0].name) + ' · usuario <b>' + E(list[0].username) + '</b></div><div class="adm-pw">' + E(list[0].temp) + '</div>' :
        '<table class="adm-t" style="margin-top:8px"><thead><tr><th>Persona</th><th>Usuario</th><th>Contraseña temporal</th></tr></thead><tbody>' + list.map(function (x) { return '<tr><td>' + E(x.name) + '</td><td>' + E(x.username) + '</td><td style="font:700 14px ui-monospace,Consolas,monospace">' + E(x.temp) + '</td></tr>'; }).join('') + '</tbody></table>');
    var ov = dialog(title, body, '<button type="button" class="adm-btn sec" data-k="copy">Copiar</button><button type="button" class="adm-btn" data-k="ok">Ya la guardé</button>');
    ov.dataset.lock = '1';
    ov.querySelector('[data-k=copy]').onclick = function (e) { var b = e.target; (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; }, function () { b.textContent = 'Selecciónela y cópiela'; }); };
    ov.querySelector('[data-k=ok]').onclick = function () { ov.remove(); };
  }
  function confirmBox(title, text, okLabel, warn) {
    return new Promise(function (res) {
      var ov = dialog(title, '<p style="margin:0">' + text + '</p>', '<button type="button" class="adm-btn sec" data-k="no">Cancelar</button><button type="button" class="adm-btn' + (warn ? ' warn' : '') + '" data-k="yes">' + E(okLabel) + '</button>');
      ov.querySelector('[data-k=no]').onclick = function () { ov.remove(); res(false); };
      ov.querySelector('[data-k=yes]').onclick = function () { ov.remove(); res(true); };
    });
  }
  function resizePhoto(file) {
    return new Promise(function (res, rej) {
      if (!/^image\//.test(file.type)) { rej(new Error('Elija una imagen (JPG o PNG).')); return; }
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var S = 320, c = document.createElement('canvas'), w = img.width, h = img.height, k = Math.min(w, h);
        c.width = S; c.height = S; c.getContext('2d').drawImage(img, (w - k) / 2, (h - k) / 2, k, k, 0, 0, S, S);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('No se pudo leer la imagen.')); };
      img.src = url;
    });
  }
  function editor(u) {
    var d = ST.data, isNew = !u;
    u = u || { username: '', name: '', email: '', dept: 'SP', pos: '', roles: [], role_id: '', photo: '' };
    var has = function (r) { return u.roles.indexOf(r) >= 0; };
    var groups = GROUPS.map(function (g, gi) {
      var ops = '<div class="ops">' + g[1].map(function (r) { return '<label><input type="checkbox" data-role="' + r[0] + '" ' + (has(r[0]) ? 'checked' : '') + '><span>' + E(r[1]) + (r[2] ? '<small>' + E(r[2]) + '</small>' : '') + '</span></label>'; }).join('') + '</div>';
      if (gi === GROUPS.length - 1) return '<div class="adm-rg"><details ' + (g[1].some(function (r) { return has(r[0]); }) ? 'open' : '') + '><summary>' + E(g[0]) + '</summary><div style="margin-top:8px">' + ops + '</div></details></div>';
      return '<fieldset class="adm-rg"><legend>' + E(g[0]) + '</legend>' + ops + '</fieldset>';
    }).join('');
    var body = '<div class="adm-phbox" style="margin-bottom:12px"><span class="adm-ph" id="admPhPrev">' + (u.photo ? '<img alt="" src="' + E(u.photo) + '">' : E(initials(u.name) || '+')) + '</span><label class="adm-btn sec" style="cursor:pointer">Elegir foto<input type="file" accept="image/*" id="admPhFile" hidden></label><small style="color:#6b7c93">Se recorta en cuadro y se guarda en Drive.</small></div>' +
      '<div class="adm-g"><label class="full">Nombre completo<input class="adm-in" id="admName" value="' + E(u.name) + '" autocomplete="off"></label>' +
      '<label>Usuario<input class="adm-in" id="admUser" value="' + E(u.username) + '" ' + (isNew ? '' : 'readonly style="background:#f4f7fb"') + ' autocomplete="off" placeholder="nombre.apellido"></label>' +
      '<label>Correo (opcional)<input class="adm-in" id="admMail" type="email" value="' + E(u.email) + '"></label>' +
      '<label>Departamento<select id="admDept">' + DEPTS.map(function (x) { return '<option value="' + E(x[0]) + '" ' + (x[0] === u.dept ? 'selected' : '') + '>' + E(x[0] + ' · ' + x[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label>Puesto<input class="adm-in" id="admPos" value="' + E(u.pos) + '" placeholder="Ej. Comprador · Compras"></label></div>' +
      (d.isAdmin ? '<label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-size:13px;font-weight:700"><input type="checkbox" id="admIsAdmin" ' + (u.role_id === 'ADMIN' ? 'checked' : '') + '> Administrador del sistema <small style="font-weight:500;color:#6b7c93">(consulta todas las ventanas y administra usuarios; no firma etapas ajenas)</small></label>' : '') +
      groups + '<div class="adm-err" id="admErr"></div>';
    var ov = dialog(isNew ? 'Agregar usuario' : 'Editar · ' + u.name, body, '<button type="button" class="adm-btn sec" data-k="no">Cancelar</button><button type="button" class="adm-btn" data-k="save">' + (isNew ? 'Crear usuario' : 'Guardar cambios') + '</button>');
    var photo = '', touchedUser = !isNew;
    var nm = ov.querySelector('#admName'), us = ov.querySelector('#admUser');
    if (isNew) {
      nm.addEventListener('input', function () { if (!touchedUser) us.value = suggestUser(nm.value); });
      us.addEventListener('input', function () { touchedUser = true; });
    }
    ov.querySelector('#admPhFile').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      resizePhoto(f).then(function (url) { photo = url; ov.querySelector('#admPhPrev').innerHTML = '<img alt="" src="' + url + '">'; }, function (err) { ov.querySelector('#admErr').textContent = err.message; });
    };
    ov.querySelector('[data-k=no]').onclick = function () { ov.remove(); };
    ov.querySelector('[data-k=save]').onclick = function (e) {
      var btn = e.target, err = ov.querySelector('#admErr');
      var payload = { username: us.value.trim().toLowerCase(), name: nm.value.trim(), email: ov.querySelector('#admMail').value.trim(),
        dept: ov.querySelector('#admDept').value, pos: ov.querySelector('#admPos').value.trim(),
        roles: Array.prototype.map.call(ov.querySelectorAll('[data-role]:checked'), function (x) { return x.dataset.role; }),
        admin: !!(ov.querySelector('#admIsAdmin') && ov.querySelector('#admIsAdmin').checked) };
      if (photo) payload.photo = photo;
      if (payload.name.length < 3) { err.textContent = 'Escriba el nombre completo.'; return; }
      if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(payload.username)) { err.textContent = 'Usuario inválido: minúsculas, números, punto o guion (3 a 40).'; return; }
      if (isNew && ST.data.users.some(function (x) { return x.username === payload.username; })) { err.textContent = 'Ese usuario ya existe.'; return; }
      btn.disabled = true; btn.textContent = 'Guardando…'; err.textContent = '';
      api('cmpAdmSave', { user: payload }).then(function (r) {
        ov.remove();
        if (r.created) showPasswords('Usuario creado', [{ name: payload.name, username: r.username, temp: r.temp }]);
        load();
      }).catch(function (x) { btn.disabled = false; btn.textContent = isNew ? 'Crear usuario' : 'Guardar cambios'; err.textContent = x.message; });
    };
    setTimeout(function () { (isNew ? nm : ov.querySelector('#admPos')).focus(); }, 30);
  }
  function findU(k) { return ST.data.users.filter(function (u) { return u.username === k; })[0]; }
  function onClick(e) {
    var t = e.target.closest('[data-tab],[data-f],[data-a]'); if (!t) return;
    if (t.dataset.tab) { ST.tab = t.dataset.tab; draw(); return; }
    if (t.dataset.f) { ST.filter = t.dataset.f; draw(); return; }
    var a = t.dataset.a, u = t.dataset.u ? findU(t.dataset.u) : null;
    if (a === 'new') editor(null);
    else if (a === 'edit' && u) editor(u);
    else if (a === 'reloadLog') loadLog();
    else if (a === 'reloadReqs') loadReqs();
    else if (a === 'reqdel') {
      var rq = (ST.reqs || []).filter(function (x) { return x.id === t.dataset.id; })[0]; if (!rq) return;
      confirmBox('Eliminar solicitud', '¿Eliminar <b>' + E(rq.folio) + '</b> · ' + E(rq.titulo || '') + '? Dejará de verse para todos. Queda registrada como borrada en la hoja y en la Bitácora.', 'Eliminar', true).then(function (ok) {
        if (!ok) return;
        api('cmpAdmReqDel', { id: rq.id }).then(function () { if (window.KTP) KTP.toast('Solicitud ' + rq.folio + ' eliminada.', 'ok'); loadReqs(); }).catch(function (x) { alertBox(x.message); });
      });
    }
    else if (a === 'flows') {
      t.disabled = true; t.textContent = 'Cargando…';
      api('cmpFlujosSeed', {}).then(function (r) {
        if (window.KTP) { KTP.toast('Flujos cargados en CMP_FLUJOS · ' + r.filas + ' solicitantes', 'ok'); return api('cmpPortalBoot', {}).then(function (b) { var bt = KTP.boot; if (bt) { bt.flows = b.flows; bt.hasFlows = b.hasFlows; } }); }
      }).then(function () { draw(); }).catch(function (x) { t.disabled = false; t.textContent = 'Cargar flujos del sistema anterior'; alertBox(x.message); });
    }
    else if (a === 'reset' && u) confirmBox('Nueva contraseña temporal', 'Se generará una contraseña temporal para <b>' + E(u.name) + '</b>. Su contraseña actual deja de funcionar y tendrá que cambiarla al entrar.', 'Generar').then(function (ok) {
      if (!ok) return; api('cmpAdmReset', { username: u.username }).then(function (r) { showPasswords('Contraseña temporal', [{ name: u.name, username: u.username, temp: r.temp }]); load(); }).catch(function (x) { alertBox(x.message); });
    });
    else if (a === 'baja' && u) confirmBox('Dar de baja', '<b>' + E(u.name) + '</b> ya no podrá entrar. Su nombre, firmas e historial se conservan en las solicitudes. Puede reactivarse después.', 'Dar de baja', true).then(function (ok) {
      if (!ok) return; api('cmpAdmStatus', { username: u.username, active: false }).then(load).catch(function (x) { alertBox(x.message); });
    });
    else if (a === 'alta' && u) api('cmpAdmStatus', { username: u.username, active: true }).then(load).catch(function (x) { alertBox(x.message); });
    else if (a === 'seed') {
      t.disabled = true; t.textContent = 'Dando de alta…';
      api('cmpAdmSeed', {}).then(function (r) {
        if (r.created.length) showPasswords('Personal de Compras dado de alta', r.created, 'Se crearon <b>' + r.created.length + '</b> usuarios con su foto, puesto y privilegios. Entregue a cada persona su contraseña en privado; <b>no se volverán a mostrar</b>.');
        load();
      }).catch(function (x) { t.disabled = false; t.textContent = 'Dar de alta al personal de Compras'; alertBox(x.message); });
    }
  }
  function alertBox(msg) { var ov = dialog('Aviso', '<p style="margin:0">' + E(msg) + '</p>', '<button type="button" class="adm-btn" data-k="ok">Entendido</button>'); ov.querySelector('[data-k=ok]').onclick = function () { ov.remove(); }; }

  window.KTAdmin = { open: open, close: close };
})();
