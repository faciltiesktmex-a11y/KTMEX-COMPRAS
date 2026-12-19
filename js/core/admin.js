/* =====================================================================
   KTMEX Compras V4.0.4 · Administración de usuarios y solicitudes (portal) · ES / EN / JA
   Agregar personal, privilegios, contraseñas temporales, fotos, bajas y bitácora.
   Disponible para el rol ADMIN y para la administración de Compras (padm).
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  /* V4.0.4: todos los textos del panel siguen el idioma del portal */
  var L = function (es, en, ja) { try { return KTP.L3(es, en, ja); } catch (e) { return es; } };
  var LOC = function () { try { var l = KTP.lang(); return l === 'en' ? 'en-US' : l === 'ja' ? 'ja-JP' : 'es-MX'; } catch (e) { return 'es-MX'; } };
  var posL = function (p) { if (!p) return ''; try { var r = KTP.posTr(p), l = KTP.lang(); return l === 'en' ? r[0] : l === 'ja' ? r[2] : r[1]; } catch (e) { return p; } };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var DEPTS = [['SP', 'Sales & Purchasing'], ['FC', 'Facilities'], ['ACC', 'Accounting'], ['BL1', 'Blanking 1'], ['Body', 'Body Parts'], ['ENV', 'Environmental'],
    ['GA', 'General Affairs'], ['GS', 'General Store'], ['Gral.', 'General KTM'], ['HR', 'Human Resources'], ['IAD', 'Internal Audit'], ['IL', 'Internal Logistics'],
    ['IT', 'Information Technology'], ['MT', 'Maintenance'], ['PC', 'Production Control'], ['PE', 'Production Engineering'], ['PPM', 'Project Planning & Mgmt'],
    ['QC', 'Quality Control'], ['ST', 'Stamping'], ['Safety', 'Safety'], ['TPS', 'Toyota Production System'], ['WE', 'Welding']];
  var GROUPS = [
    [['Solicitudes', 'Requests', '依頼'], [['req', ['Solicitante', 'Requester', '依頼者'], ['Crea solicitudes de compra', 'Creates purchase requests', '購買依頼を作成']], ['relMgr', ['Libera solicitudes', 'Releases requests', '依頼を承認'], ['Gerente que libera si no está en CMP_FLUJOS', 'Manager who releases when not set in CMP_FLUJOS', 'CMP_FLUJOSに未設定の場合に承認するマネージャー']]]],
    [['Compras', 'Purchasing', '購買'], [['pur', ['Recibe solicitudes', 'Receives requests', '依頼を受付'], ['Firma la etapa «Compras» del RFQ', 'Signs the RFQ «Purchasing» stage', 'RFQの「購買」段階に署名']], ['buy', ['Comprador', 'Buyer', 'バイヤー'], ['Tableros, carga de trabajo y turnos', 'Dashboards, workload and shifts', 'ダッシュボード・業務量・シフト']], ['padm', ['Administración de Compras', 'Purchasing administration', '購買管理'], ['Administra usuarios, reglas y tipos de cambio', 'Manages users, rules and exchange rates', 'ユーザー・ルール・為替レートを管理']]]],
    [['Bench Mark', 'Bench Mark', 'ベンチマーク'], [['bmStaff', ['Comprador BM', 'BM buyer', 'BMバイヤー'], ['Prepara el Bench Mark', 'Prepares the Bench Mark', 'ベンチマークを作成']], ['bmSp', ['Especialista BM', 'BM specialist', 'BMスペシャリスト'], ['Revisa el Bench Mark', 'Reviews the Bench Mark', 'ベンチマークを確認']], ['bmMgr', ['Gerente BM', 'BM manager', 'BMマネージャー'], ['Aprueba el Bench Mark', 'Approves the Bench Mark', 'ベンチマークを承認']], ['bmSr', ['Sr. gerente BM', 'BM senior manager', 'BMシニアマネージャー'], ['Aprobación final del Bench Mark', 'Final Bench Mark approval', 'ベンチマークの最終承認']]]],
    [['Ringi y contabilidad', 'Ringi and accounting', '稟議・経理'], [['rgPurchase', ['Ringi · Compras', 'Ringi · Purchasing', '稟議・購買'], null], ['rgAccFa', ['Contabilidad · activo fijo', 'Accounting · fixed assets', '経理・固定資産'], null], ['rgAccBudget', ['Contabilidad · presupuesto', 'Accounting · budget', '経理・予算'], null],
      ['rgAccAmgr', ['Contabilidad · manager', 'Accounting · manager', '経理・マネージャー'], null], ['rgTreasurer', ['Tesorería', 'Treasury', '財務'], null], ['rgPresident', ['Presidencia', 'President', '社長'], null]]],
    [['Respaldo de cadena (si no se define en CMP_FLUJOS)', 'Chain backup (if not set in CMP_FLUJOS)', 'フローの予備（CMP_FLUJOSに未設定の場合）'], [['sp1', ['Especialista / ingeniero', 'Specialist / engineer', 'スペシャリスト／エンジニア'], null], ['sp2', ['Asistente de gerente', 'Assistant manager', 'アシスタントマネージャー'], null], ['mgr', ['Gerente', 'Manager', 'マネージャー'], null],
      ['rgAmgr', ['Ringi · asistente de gerente', 'Ringi · assistant manager', '稟議・アシスタントマネージャー'], null], ['rgMgr', ['Ringi · gerente', 'Ringi · manager', '稟議・マネージャー'], null], ['rgSmgr', ['Ringi · Sr. manager', 'Ringi · senior manager', '稟議・シニアマネージャー'], null], ['rgGm', ['Ringi · gerente general', 'Ringi · general manager', '稟議・ゼネラルマネージャー'], null]]]
  ];
  var TL = function (a) { return a ? L(a[0], a[1], a[2]) : ''; };
  var RL3 = {}; GROUPS.forEach(function (g) { g[1].forEach(function (r) { RL3[r[0]] = r[1]; }); });
  var rlab = function (r) { return RL3[r] ? TL(RL3[r]) : r; };
  var ACT3 = { CMP_USER_CREATE: ['Alta de usuario', 'User created', 'ユーザー登録'], CMP_USER_UPDATE: ['Datos o privilegios', 'Data or privileges', '情報・権限の変更'], CMP_USER_BAJA: ['Baja', 'Deactivated', '無効化'], CMP_USER_ALTA: ['Reactivación', 'Reactivated', '再有効化'],
    CMP_USER_PASSWORD: ['Contraseña temporal nueva', 'New temporary password', '新しい仮パスワード'], CMP_USER_PHOTO: ['Foto', 'Photo', '写真'], CMP_PASSWORD_CHANGE: ['Cambió su contraseña', 'Changed password', 'パスワード変更'], LOGIN: ['Ingreso', 'Sign-in', 'ログイン'],
    CMP_ALTA: ['Nueva solicitud', 'New request', '新規依頼'], CMP_ETAPA: ['Cambio de etapa', 'Stage change', '段階の変更'], CMP_REQ_BAJA: ['Solicitud eliminada', 'Request deleted', '依頼の削除'], USER_CREATE: ['Alta de usuario', 'User created', 'ユーザー登録'], USER_STATUS: ['Cambio de estado', 'Status change', '状態の変更'],
    USER_PASSWORD_RESET: ['Contraseña restablecida', 'Password reset', 'パスワード再設定'], USER_ROLE: ['Cambio de rol', 'Role change', 'ロール変更'] };
  var act = function (a) { return ACT3[a] ? TL(ACT3[a]) : a; };
  /* etapas del flujo (como se guardan en la hoja) */
  var STG3 = { pending: ['Por aprobar', 'Pending approval', '承認待ち'], approved: ['Aprobada', 'Approved', '承認済'], rejected: ['Rechazada', 'Rejected', '却下'], solicitud: ['Solicitud', 'Request', '依頼'],
    requester: ['Solicitante', 'Requester', '依頼者'], specialist1: ['Especialista / ingeniero', 'Specialist / engineer', 'スペシャリスト／エンジニア'], specialist2: ['Asistente de gerente', 'Assistant manager', 'アシスタントマネージャー'],
    manager: ['Gerente', 'Manager', 'マネージャー'], purchasing: ['Compras', 'Purchasing', '購買'], bm_staff: ['BM · comprador', 'BM · buyer', 'BM・バイヤー'], bm_specialist: ['BM · especialista', 'BM · specialist', 'BM・スペシャリスト'],
    bm_manager: ['BM · gerente', 'BM · manager', 'BM・マネージャー'], bm_srmanager: ['BM · Sr. gerente', 'BM · senior manager', 'BM・シニアマネージャー'], ringi_pic: ['Ringi · responsable', 'Ringi · PIC', '稟議・担当者'],
    ringi_amgr: ['Ringi · asistente de gerente', 'Ringi · assistant manager', '稟議・アシスタントマネージャー'], ringi_mgr: ['Ringi · gerente', 'Ringi · manager', '稟議・マネージャー'], ringi_purchase: ['Ringi · Compras', 'Ringi · Purchasing', '稟議・購買'],
    ringi_smgr: ['Ringi · Sr. manager', 'Ringi · senior manager', '稟議・シニアマネージャー'], ringi_gm: ['Ringi · gerente general', 'Ringi · general manager', '稟議・ゼネラルマネージャー'], ringi_acc: ['Ringi · contabilidad', 'Ringi · accounting', '稟議・経理'],
    ringi_treasurer: ['Ringi · tesorería', 'Ringi · treasury', '稟議・財務'], ringi_president: ['Ringi · presidencia', 'Ringi · president', '稟議・社長'], ringi_japan: ['Ringi · KHJPN', 'Ringi · KHJPN', '稟議・KHJPN'], done: ['Terminada', 'Completed', '完了'] };
  var stg = function (k) { return STG3[k] ? TL(STG3[k]) : k; };
  var KEY3 = { etapa: ['etapa', 'stage', '段階'], username: ['usuario', 'user', 'ユーザー'], role_id: ['rol', 'role', 'ロール'], roles: ['privilegios', 'privileges', '権限'], active: ['activo', 'active', '有効'], folio: ['folio', 'folio', '番号'] };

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
  function fmt(iso) { if (!iso) return '—'; var d = new Date(iso); if (isNaN(d)) return E(iso); return d.toLocaleDateString(LOC(), { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }); }
  function stateOf(u) { return !u.active ? ['off', L('Baja', 'Inactive', '無効')] : u.must_change ? ['pend', L('Pendiente de primer ingreso', 'Pending first sign-in', '初回ログイン待ち')] : ['ok', L('Activo', 'Active', '有効')]; }

  function mount() {
    if ($('adminView')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var v = document.createElement('section'); v.id = 'adminView';
    v.innerHTML = '<div class="kt-winbar"><button type="button" class="kt-back" id="adminBack"><i class="fas fa-arrow-left"></i> <span id="admBackT"></span></button><b id="admTitle"></b><span class="kt-sp"></span></div><div class="adm" id="admBody"></div>';
    $('view-admin').appendChild(v);
    $('adminBack').onclick = function () { close(); showView('home'); };
    paintTitle();
    try { KTP.on('lang', function () { paintTitle(); var v = $('adminView'); if (v && v.classList.contains('show') && ST.data) draw(); }); } catch (e) { }
    v.addEventListener('click', onClick);
    v.addEventListener('input', function (e) { if (e.target.id === 'admQ') { ST.q = e.target.value; drawTable(); } if (e.target.id === 'admRQ') { ST.rq = e.target.value; drawReqs(); } });
  }
  function paintTitle() { var b = $('admBackT'), t = $('admTitle'); if (b) b.textContent = L('Inicio', 'Home', 'ホーム'); if (t) t.textContent = L('Administración de usuarios', 'User administration', 'ユーザー管理'); }
  function open() {
    mount(); paintTitle();
    $('adminView').classList.add('show');
    load();
  }
  function close() { var v = $('adminView'); if (v) v.classList.remove('show'); }

  function load() {
    $('admBody').innerHTML = '<div class="adm-empty">' + L('Cargando usuarios…', 'Loading users…', 'ユーザーを読み込み中…') + '</div>';
    return api('cmpAdmList', { photos: true }).then(function (d) { ST.data = d; draw(); })
      .catch(function (e) { $('admBody').innerHTML = '<div class="adm-empty">' + L('No se pudo cargar: ', 'Could not load: ', '読み込めませんでした：') + E(e.message) + '</div>'; });
  }
  function draw() {
    var d = ST.data;
    if (ST.tab === 'reqs' && !d.isAdmin) ST.tab = 'users';
    var users = d.users;
    var counts = { activos: users.filter(function (u) { return u.active; }).length, pend: users.filter(function (u) { return u.active && u.must_change; }).length, baja: users.filter(function (u) { return !u.active; }).length, todos: users.length };
    var note = d.staffMissing ? '<div class="adm-note"><span>' + L('Faltan <b>' + d.staffMissing + '</b> personas del equipo de Compras de la versión anterior (con su foto y puesto).', '<b>' + d.staffMissing + '</b> people from the previous version\'s Purchasing team are missing (with photo and position).', '旧バージョンの購買チームのうち<b>' + d.staffMissing + '</b>人が未登録です（写真・役職付き）。') + '</span><button type="button" class="adm-btn" data-a="seed">' + L('Dar de alta al personal de Compras', 'Register the Purchasing staff', '購買スタッフを登録') + '</button></div>' : '';
    var flowNote = (window.KTP && KTP.canAdmin() && !KTP.hasFlows()) ? '<div class="adm-note"><span>' + L('La hoja <b>CMP_FLUJOS</b> está vacía: cargue los flujos de aprobación del sistema anterior (rutas por departamento). Después se editan directamente en la hoja.', 'The <b>CMP_FLUJOS</b> sheet is empty: load the approval flows from the previous system (routes by department). After that they are edited directly in the sheet.', '<b>CMP_FLUJOS</b>シートが空です。旧システムの承認フロー（部署別ルート）を読み込んでください。その後はシートで直接編集します。') + '</span><button type="button" class="adm-btn" data-a="flows">' + L('Cargar flujos del sistema anterior', 'Load flows from the previous system', '旧システムのフローを読み込む') + '</button></div>' : '';
    var tab = function (k, t) { return '<button type="button" data-tab="' + k + '" class="' + (ST.tab === k ? 'on' : '') + '">' + t + '</button>'; };
    var tools = ST.tab === 'users' ? '<input type="search" id="admQ" placeholder="' + E(L('Buscar nombre, usuario o puesto', 'Search name, user or position', '氏名・ユーザー・役職で検索')) + '" value="' + E(ST.q) + '"><button type="button" class="adm-btn" data-a="new">' + L('+ Agregar usuario', '+ Add user', '+ ユーザー追加') + '</button>'
      : ST.tab === 'reqs' ? '<input type="search" id="admRQ" placeholder="' + E(L('Buscar folio, título o solicitante', 'Search folio, title or requester', '番号・件名・依頼者で検索')) + '" value="' + E(ST.rq || '') + '"><button type="button" class="adm-btn sec" data-a="reloadReqs">' + L('Actualizar', 'Refresh', '更新') + '</button>'
      : '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="admHideLog" ' + (ST.hideLogins ? 'checked' : '') + '> ' + L('Ocultar ingresos', 'Hide sign-ins', 'ログインを非表示') + '</label><button type="button" class="adm-btn sec" data-a="reloadLog">' + L('Actualizar', 'Refresh', '更新') + '</button>';
    $('admBody').innerHTML =
      '<div class="adm-top"><div class="adm-tabs">' + tab('users', L('Usuarios', 'Users', 'ユーザー')) + (d.isAdmin ? tab('reqs', L('Solicitudes', 'Requests', '依頼')) : '') + tab('log', L('Bitácora', 'Log', '履歴')) + '</div>' + tools + '</div>' +
      (ST.tab === 'users' ? flowNote + note + '<div class="adm-f" style="margin-bottom:10px">' + [['activos', L('Activos', 'Active', '有効')], ['pend', L('Pendientes de primer ingreso', 'Pending first sign-in', '初回ログイン待ち')], ['baja', L('Baja', 'Inactive', '無効')], ['todos', L('Todos', 'All', 'すべて')]].map(function (f) {
        return '<button type="button" data-f="' + f[0] + '" class="' + (ST.filter === f[0] ? 'on' : '') + '">' + f[1] + ' (' + counts[f[0]] + ')</button>';
      }).join('') + '</div><div class="adm-card" id="admTable"></div>'
      : ST.tab === 'reqs' ? '<div class="adm-note" style="background:#fff7ed;border-color:#fed7aa;color:#9a3412"><span>' + L('Eliminar una solicitud la oculta para todos. Queda marcada como borrada en la hoja CMP_REGISTROS y en la Bitácora (se puede recuperar en Sheets).', 'Deleting a request hides it for everyone. It stays marked as deleted in the CMP_REGISTROS sheet and in the Log (it can be recovered in Sheets).', '依頼を削除すると全員に非表示になります。CMP_REGISTROSシートと履歴に削除済みとして残ります（Sheetsで復元可能）。') + '</span></div><div class="adm-card" id="admReqs"><div class="adm-empty">' + L('Cargando solicitudes…', 'Loading requests…', '依頼を読み込み中…') + '</div></div>'
      : '<div class="adm-card" id="admLog"><div class="adm-empty">' + L('Cargando bitácora…', 'Loading log…', '履歴を読み込み中…') + '</div></div>');
    if (ST.tab === 'users') drawTable(); else if (ST.tab === 'reqs') loadReqs(); else loadLog();
    var hl = $('admHideLog'); if (hl) hl.onchange = function () { ST.hideLogins = hl.checked; drawLog(); };
  }
  /* ---------- solicitudes (solo el administrador del sistema) ---------- */
  function loadReqs() {
    api('cmpAdmReqList', {}).then(function (r) { ST.reqs = r.items || []; drawReqs(); })
      .catch(function (e) { var el = $('admReqs'); if (el) el.innerHTML = '<div class="adm-empty">' + E(e.message) + '</div>'; });
  }
  function money(n, c) { if (n === '' || n == null || isNaN(n)) return '—'; return Number(n).toLocaleString(LOC(), { maximumFractionDigits: 2 }) + (c ? ' ' + c : ''); }
  function drawReqs() {
    var el = $('admReqs'); if (!el || !ST.reqs) return;
    var q = norm(ST.rq || ''), list = ST.reqs.filter(function (r) { return !q || norm(r.folio + ' ' + r.titulo + ' ' + r.solicitante + ' ' + r.departamento + ' ' + r.etapa).indexOf(q) >= 0; });
    if (!list.length) { el.innerHTML = '<div class="adm-empty">' + (ST.reqs.length ? L('Sin resultados.', 'No results.', '該当なし。') : L('No hay solicitudes.', 'There are no requests.', '依頼はありません。')) + '</div>'; return; }
    el.innerHTML = '<table class="adm-t"><thead><tr><th>' + [L('Folio', 'Folio', '番号'), L('Título', 'Title', '件名'), L('Solicitante', 'Requester', '依頼者'), L('Área', 'Area', '部署'), L('Etapa', 'Stage', '段階'), L('Monto', 'Amount', '金額'), L('Actualizado', 'Updated', '更新日時')].join('</th><th>') + '</th><th></th></tr></thead><tbody>' + list.map(function (r) {
      return '<tr><td style="white-space:nowrap"><b>' + E(r.folio) + '</b></td><td>' + E(r.titulo || '—') + '</td><td>' + E(r.solicitante || r.creador) + '</td><td>' + E(r.departamento || '—') + '</td>' +
        '<td><span class="adm-chip">' + E(r.etapa ? stg(r.etapa) : '—') + '</span></td><td style="white-space:nowrap">' + money(r.monto, r.moneda) + '</td><td style="white-space:nowrap">' + fmt(r.actualizado) + '</td>' +
        '<td><div class="adm-acts"><button type="button" class="warn" data-a="reqdel" data-id="' + E(r.id) + '">' + L('Eliminar', 'Delete', '削除') + '</button></div></td></tr>';
    }).join('') + '</tbody></table>';
  }
  function drawTable() {
    var d = ST.data, q = norm(ST.q);
    var list = d.users.filter(function (u) {
      if (ST.filter === 'activos' && !u.active) return false;
      if (ST.filter === 'pend' && !(u.active && u.must_change)) return false;
      if (ST.filter === 'baja' && u.active) return false;
      return !q || norm(u.name + ' ' + u.username + ' ' + u.pos + ' ' + u.dept).indexOf(q) >= 0;
    }).sort(function (a, b) { return (a.dept === 'SP' ? 0 : 1) - (b.dept === 'SP' ? 0 : 1) || a.name.localeCompare(b.name, LOC()); });
    if (!list.length) { $('admTable').innerHTML = '<div class="adm-empty">' + L('No hay usuarios en esta vista.', 'No users in this view.', 'この表示にユーザーはいません。') + '</div>'; return; }
    $('admTable').innerHTML = '<table class="adm-t"><thead><tr><th>' + [L('Persona', 'Person', '氏名'), L('Área y puesto', 'Area and position', '部署・役職'), L('Privilegios', 'Privileges', '権限'), L('Estado', 'Status', '状態'), L('Último ingreso', 'Last sign-in', '最終ログイン')].join('</th><th>') + '</th><th></th></tr></thead><tbody>' +
      list.map(function (u) {
        var s = stateOf(u), me = u.username === d.me, lockAdm = u.role_id === 'ADMIN' && !d.isAdmin;
        var chips = (u.role_id === 'ADMIN' ? '<span class="adm-chip k">' + L('Administrador del sistema', 'System administrator', 'システム管理者') + '</span>' : '') + (u.roles.length ? u.roles.map(function (r) { return '<span class="adm-chip">' + E(rlab(r)) + '</span>'; }).join('') : (u.role_id === 'ADMIN' ? '' : '<span style="color:#8a97a8">' + L('Sin privilegios', 'No privileges', '権限なし') + '</span>'));
        var acts = lockAdm ? '<span style="color:#8a97a8;font-size:12px">' + L('Solo un administrador del sistema', 'System administrator only', 'システム管理者のみ') + '</span>' :
          '<button type="button" data-a="edit" data-u="' + E(u.username) + '">' + L('Editar', 'Edit', '編集') + '</button>' +
          (u.active ? '<button type="button" data-a="reset" data-u="' + E(u.username) + '">' + L('Nueva contraseña', 'New password', '新しいパスワード') + '</button>' : '') +
          (me ? '' : u.active ? '<button type="button" class="warn" data-a="baja" data-u="' + E(u.username) + '">' + L('Dar de baja', 'Deactivate', '無効化') + '</button>' : '<button type="button" data-a="alta" data-u="' + E(u.username) + '">' + L('Reactivar', 'Reactivate', '再有効化') + '</button>');
        return '<tr><td><div class="adm-u">' + ph(u) + '<div><b>' + E(u.name) + (me ? L(' (tú)', ' (you)', '（あなた）') : '') + '</b><small>' + E(u.username) + (u.email ? ' · ' + E(u.email) : '') + '</small></div></div></td>' +
          '<td>' + E(u.dept || '—') + '<br><small style="color:#6b7c93">' + E(posL(u.pos)) + '</small></td><td>' + chips + '</td>' +
          '<td><span class="adm-st ' + s[0] + '">' + s[1] + '</span></td><td style="white-space:nowrap">' + fmt(u.last_login) + '</td><td><div class="adm-acts">' + acts + '</div></td></tr>';
      }).join('') + '</tbody></table>';
  }
  function loadLog() {
    api('cmpAdmLog', {}).then(function (r) { ST.log = r.rows || []; drawLog(); }).catch(function (e) { var el = $('admLog'); if (el) el.innerHTML = '<div class="adm-empty">' + E(e.message) + '</div>'; });
  }
  function drawLog() {
    var el = $('admLog'); if (!el || !ST.log) return;
    var rows = ST.log.filter(function (r) { return !(ST.hideLogins && r.action === 'LOGIN'); });
    if (!rows.length) { el.innerHTML = '<div class="adm-empty">' + L('Sin movimientos.', 'No activity.', '記録はありません。') + '</div>'; return; }
    el.innerHTML = '<table class="adm-t"><thead><tr><th>' + [L('Fecha', 'Date', '日時'), L('Movimiento', 'Action', '操作'), L('Quién', 'Who', '実行者'), L('Sobre', 'Target', '対象'), L('Detalle', 'Detail', '詳細')].join('</th><th>') + '</th></tr></thead><tbody>' + rows.map(function (r) {
      var det = ''; try { var o = JSON.parse(r.detail || 'null'); if (o) det = Object.keys(o).map(function (k) { var v = o[k]; if (k === 'roles' && Array.isArray(v)) v = v.map(rlab).join(', '); if (k === 'etapa') v = stg(v); return (KEY3[k] ? TL(KEY3[k]) : k) + ': ' + (typeof v === 'object' ? JSON.stringify(v) : v); }).join(' · '); } catch (e) { det = r.detail; }
      return '<tr><td style="white-space:nowrap">' + fmt(r.at) + '</td><td>' + E(act(r.action)) + '</td><td>' + E(r.actor) + '</td><td>' + E(r.target) + '</td><td style="color:#52637a">' + E(det) + '</td></tr>';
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
    var txt = list.map(function (x) { return x.name + ' · ' + L('usuario', 'user', 'ユーザー') + ': ' + x.username + ' · ' + L('contraseña temporal', 'temporary password', '仮パスワード') + ': ' + x.temp; }).join('\n');
    var body = '<p style="margin:0 0 6px">' + (intro || L('Entregue la contraseña en privado. <b>No se volverá a mostrar</b>; la persona la cambiará al entrar por primera vez.', 'Hand over the password privately. <b>It will not be shown again</b>; the person will change it at first sign-in.', 'パスワードは個別にお渡しください。<b>再表示されません</b>。初回ログイン時に本人が変更します。')) + '</p>' +
      (list.length === 1 ? '<div style="font-size:13px;color:#52637a">' + E(list[0].name) + ' · ' + L('usuario', 'user', 'ユーザー') + ' <b>' + E(list[0].username) + '</b></div><div class="adm-pw">' + E(list[0].temp) + '</div>' :
        '<table class="adm-t" style="margin-top:8px"><thead><tr><th>' + L('Persona', 'Person', '氏名') + '</th><th>' + L('Usuario', 'User', 'ユーザー') + '</th><th>' + L('Contraseña temporal', 'Temporary password', '仮パスワード') + '</th></tr></thead><tbody>' + list.map(function (x) { return '<tr><td>' + E(x.name) + '</td><td>' + E(x.username) + '</td><td style="font:700 14px ui-monospace,Consolas,monospace">' + E(x.temp) + '</td></tr>'; }).join('') + '</tbody></table>');
    var ov = dialog(title, body, '<button type="button" class="adm-btn sec" data-k="copy">' + L('Copiar', 'Copy', 'コピー') + '</button><button type="button" class="adm-btn" data-k="ok">' + L('Ya la guardé', 'I saved it', '保存しました') + '</button>');
    ov.dataset.lock = '1';
    ov.querySelector('[data-k=copy]').onclick = function (e) { var b = e.target; (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { b.textContent = L('Copiado ✓', 'Copied ✓', 'コピーしました ✓'); }, function () { b.textContent = L('Selecciónela y cópiela', 'Select and copy it', '選択してコピーしてください'); }); };
    ov.querySelector('[data-k=ok]').onclick = function () { ov.remove(); };
  }
  function confirmBox(title, text, okLabel, warn) {
    return new Promise(function (res) {
      var ov = dialog(title, '<p style="margin:0">' + text + '</p>', '<button type="button" class="adm-btn sec" data-k="no">' + L('Cancelar', 'Cancel', 'キャンセル') + '</button><button type="button" class="adm-btn' + (warn ? ' warn' : '') + '" data-k="yes">' + E(okLabel) + '</button>');
      ov.querySelector('[data-k=no]').onclick = function () { ov.remove(); res(false); };
      ov.querySelector('[data-k=yes]').onclick = function () { ov.remove(); res(true); };
    });
  }
  function resizePhoto(file) {
    return new Promise(function (res, rej) {
      if (!/^image\//.test(file.type)) { rej(new Error(L('Elija una imagen (JPG o PNG).', 'Choose an image (JPG or PNG).', '画像（JPGまたはPNG）を選択してください。'))); return; }
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var S = 320, c = document.createElement('canvas'), w = img.width, h = img.height, k = Math.min(w, h);
        c.width = S; c.height = S; c.getContext('2d').drawImage(img, (w - k) / 2, (h - k) / 2, k, k, 0, 0, S, S);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error(L('No se pudo leer la imagen.', 'The image could not be read.', '画像を読み込めませんでした。'))); };
      img.src = url;
    });
  }
  function editor(u) {
    var d = ST.data, isNew = !u;
    u = u || { username: '', name: '', email: '', dept: 'SP', pos: '', roles: [], role_id: '', photo: '' };
    var has = function (r) { return u.roles.indexOf(r) >= 0; };
    var groups = GROUPS.map(function (g, gi) {
      var ops = '<div class="ops">' + g[1].map(function (r) { return '<label><input type="checkbox" data-role="' + r[0] + '" ' + (has(r[0]) ? 'checked' : '') + '><span>' + E(TL(r[1])) + (r[2] ? '<small>' + E(TL(r[2])) + '</small>' : '') + '</span></label>'; }).join('') + '</div>';
      if (gi === GROUPS.length - 1) return '<div class="adm-rg"><details ' + (g[1].some(function (r) { return has(r[0]); }) ? 'open' : '') + '><summary>' + E(TL(g[0])) + '</summary><div style="margin-top:8px">' + ops + '</div></details></div>';
      return '<fieldset class="adm-rg"><legend>' + E(TL(g[0])) + '</legend>' + ops + '</fieldset>';
    }).join('');
    var body = '<div class="adm-phbox" style="margin-bottom:12px"><span class="adm-ph" id="admPhPrev">' + (u.photo ? '<img alt="" src="' + E(u.photo) + '">' : E(initials(u.name) || '+')) + '</span><label class="adm-btn sec" style="cursor:pointer">' + L('Elegir foto', 'Choose photo', '写真を選択') + '<input type="file" accept="image/*" id="admPhFile" hidden></label><small style="color:#6b7c93">' + L('Se recorta en cuadro y se guarda en Drive.', 'It is cropped square and saved in Drive.', '正方形に切り抜いてDriveに保存します。') + '</small></div>' +
      '<div class="adm-g"><label class="full">' + L('Nombre completo', 'Full name', '氏名') + '<input class="adm-in" id="admName" value="' + E(u.name) + '" autocomplete="off"></label>' +
      '<label>' + L('Usuario', 'User', 'ユーザー') + '<input class="adm-in" id="admUser" value="' + E(u.username) + '" ' + (isNew ? '' : 'readonly style="background:#f4f7fb"') + ' autocomplete="off" placeholder="' + L('nombre.apellido', 'name.surname', 'name.surname') + '"></label>' +
      '<label>' + L('Correo (opcional)', 'Email (optional)', 'メール（任意）') + '<input class="adm-in" id="admMail" type="email" value="' + E(u.email) + '"></label>' +
      '<label>' + L('Departamento', 'Department', '部署') + '<select id="admDept">' + DEPTS.map(function (x) { return '<option value="' + E(x[0]) + '" ' + (x[0] === u.dept ? 'selected' : '') + '>' + E(x[0] + ' · ' + x[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label>' + L('Puesto', 'Position', '役職') + '<input class="adm-in" id="admPos" value="' + E(u.pos) + '" placeholder="' + E(L('Ej. Comprador · Compras', 'E.g. Comprador · Compras', '例：Comprador · Compras')) + '"></label></div>' +
      (d.isAdmin ? '<label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-size:13px;font-weight:700"><input type="checkbox" id="admIsAdmin" ' + (u.role_id === 'ADMIN' ? 'checked' : '') + '> ' + L('Administrador del sistema', 'System administrator', 'システム管理者') + ' <small style="font-weight:500;color:#6b7c93">' + L('(consulta todas las ventanas y administra usuarios; no firma etapas ajenas)', '(views every window and manages users; does not sign other people\'s stages)', '（全画面の閲覧とユーザー管理。他者の段階には署名しません）') + '</small></label>' : '') +
      groups + '<div class="adm-err" id="admErr"></div>';
    var ov = dialog(isNew ? L('Agregar usuario', 'Add user', 'ユーザー追加') : L('Editar', 'Edit', '編集') + ' · ' + u.name, body, '<button type="button" class="adm-btn sec" data-k="no">' + L('Cancelar', 'Cancel', 'キャンセル') + '</button><button type="button" class="adm-btn" data-k="save">' + (isNew ? L('Crear usuario', 'Create user', 'ユーザー作成') : L('Guardar cambios', 'Save changes', '変更を保存')) + '</button>');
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
      if (payload.name.length < 3) { err.textContent = L('Escriba el nombre completo.', 'Enter the full name.', '氏名を入力してください。'); return; }
      if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(payload.username)) { err.textContent = L('Usuario inválido: minúsculas, números, punto o guion (3 a 40).', 'Invalid user: lowercase letters, numbers, dot or hyphen (3 to 40).', '無効なユーザー名：小文字・数字・ドット・ハイフン（3〜40文字）。'); return; }
      if (isNew && ST.data.users.some(function (x) { return x.username === payload.username; })) { err.textContent = L('Ese usuario ya existe.', 'That user already exists.', 'そのユーザーは既に存在します。'); return; }
      btn.disabled = true; btn.textContent = L('Guardando…', 'Saving…', '保存中…'); err.textContent = '';
      api('cmpAdmSave', { user: payload }).then(function (r) {
        ov.remove();
        if (r.created) showPasswords(L('Usuario creado', 'User created', 'ユーザーを作成しました'), [{ name: payload.name, username: r.username, temp: r.temp }]);
        load();
      }).catch(function (x) { btn.disabled = false; btn.textContent = isNew ? L('Crear usuario', 'Create user', 'ユーザー作成') : L('Guardar cambios', 'Save changes', '変更を保存'); err.textContent = x.message; });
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
      confirmBox(L('Eliminar solicitud', 'Delete request', '依頼の削除'), L('¿Eliminar <b>' + E(rq.folio) + '</b> · ' + E(rq.titulo || '') + '? Dejará de verse para todos. Queda registrada como borrada en la hoja y en la Bitácora.', 'Delete <b>' + E(rq.folio) + '</b> · ' + E(rq.titulo || '') + '? It will no longer be visible to anyone. It stays recorded as deleted in the sheet and in the Log.', '<b>' + E(rq.folio) + '</b>・' + E(rq.titulo || '') + ' を削除しますか？全員に表示されなくなります。シートと履歴に削除済みとして記録されます。'), L('Eliminar', 'Delete', '削除'), true).then(function (ok) {
        if (!ok) return;
        api('cmpAdmReqDel', { id: rq.id }).then(function () { if (window.KTP) KTP.toast(L('Solicitud ' + rq.folio + ' eliminada.', 'Request ' + rq.folio + ' deleted.', '依頼 ' + rq.folio + ' を削除しました。'), 'ok'); loadReqs(); }).catch(function (x) { alertBox(x.message); });
      });
    }
    else if (a === 'flows') {
      t.disabled = true; t.textContent = L('Cargando…', 'Loading…', '読み込み中…');
      api('cmpFlujosSeed', {}).then(function (r) {
        if (window.KTP) { KTP.toast(L('Flujos cargados en CMP_FLUJOS · ' + r.filas + ' solicitantes', 'Flows loaded into CMP_FLUJOS · ' + r.filas + ' requesters', 'CMP_FLUJOSにフローを読み込みました・依頼者' + r.filas + '人'), 'ok'); return api('cmpPortalBoot', {}).then(function (b) { var bt = KTP.boot; if (bt) { bt.flows = b.flows; bt.hasFlows = b.hasFlows; } }); }
      }).then(function () { draw(); }).catch(function (x) { t.disabled = false; t.textContent = L('Cargar flujos del sistema anterior', 'Load flows from the previous system', '旧システムのフローを読み込む'); alertBox(x.message); });
    }
    else if (a === 'reset' && u) confirmBox(L('Nueva contraseña temporal', 'New temporary password', '新しい仮パスワード'), L('Se generará una contraseña temporal para <b>' + E(u.name) + '</b>. Su contraseña actual deja de funcionar y tendrá que cambiarla al entrar.', 'A temporary password will be generated for <b>' + E(u.name) + '</b>. Their current password stops working and they will have to change it at sign-in.', '<b>' + E(u.name) + '</b> の仮パスワードを発行します。現在のパスワードは使えなくなり、ログイン時に変更が必要です。'), L('Generar', 'Generate', '発行')).then(function (ok) {
      if (!ok) return; api('cmpAdmReset', { username: u.username }).then(function (r) { showPasswords(L('Contraseña temporal', 'Temporary password', '仮パスワード'), [{ name: u.name, username: u.username, temp: r.temp }]); load(); }).catch(function (x) { alertBox(x.message); });
    });
    else if (a === 'baja' && u) confirmBox(L('Dar de baja', 'Deactivate', '無効化'), L('<b>' + E(u.name) + '</b> ya no podrá entrar. Su nombre, firmas e historial se conservan en las solicitudes. Puede reactivarse después.', '<b>' + E(u.name) + '</b> will no longer be able to sign in. Their name, signatures and history are kept in the requests. They can be reactivated later.', '<b>' + E(u.name) + '</b> はログインできなくなります。氏名・署名・履歴は依頼に残ります。後で再有効化できます。'), L('Dar de baja', 'Deactivate', '無効化'), true).then(function (ok) {
      if (!ok) return; api('cmpAdmStatus', { username: u.username, active: false }).then(load).catch(function (x) { alertBox(x.message); });
    });
    else if (a === 'alta' && u) api('cmpAdmStatus', { username: u.username, active: true }).then(load).catch(function (x) { alertBox(x.message); });
    else if (a === 'seed') {
      t.disabled = true; t.textContent = L('Dando de alta…', 'Registering…', '登録中…');
      api('cmpAdmSeed', {}).then(function (r) {
        if (r.created.length) showPasswords(L('Personal de Compras dado de alta', 'Purchasing staff registered', '購買スタッフを登録しました'), r.created, L('Se crearon <b>' + r.created.length + '</b> usuarios con su foto, puesto y privilegios. Entregue a cada persona su contraseña en privado; <b>no se volverán a mostrar</b>.', '<b>' + r.created.length + '</b> users were created with photo, position and privileges. Hand each person their password privately; <b>they will not be shown again</b>.', '写真・役職・権限付きで<b>' + r.created.length + '</b>人のユーザーを作成しました。各自にパスワードを個別にお渡しください。<b>再表示されません</b>。'));
        load();
      }).catch(function (x) { t.disabled = false; t.textContent = L('Dar de alta al personal de Compras', 'Register the Purchasing staff', '購買スタッフを登録'); alertBox(x.message); });
    }
  }
  function alertBox(msg) { var ov = dialog(L('Aviso', 'Notice', 'お知らせ'), '<p style="margin:0">' + E(msg) + '</p>', '<button type="button" class="adm-btn" data-k="ok">' + L('Entendido', 'OK', 'OK') + '</button>'); ov.querySelector('[data-k=ok]').onclick = function () { ov.remove(); }; }

  window.KTAdmin = { open: open, close: close };
})();
