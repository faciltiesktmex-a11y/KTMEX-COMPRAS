/* KTMEX Compras V4.0.5 · Dashboard de gastos e inversiones por departamento
   - Presupuesto: el cargado en el sistema (pestaña Presupuesto, incluido el que se actualiza con «Cargar Excel»).
   - Cotizado: monto de la cotización de cada solicitud (-1K y RFQ), por día y por mes de la fecha de la solicitud.
   - Pagado: lo registra Contabilidad (finanzas) al terminar el proceso; queda ligado al folio del RFQ, Benchmark,
     Ringi, proveedor, departamento, número de budget, número de cotización y número de factura, en el mes del pago.
   Montos en US$ (las cantidades en MXN se convierten con el tipo de cambio del presupuesto). */
(function () {
  if (typeof TABS === 'undefined' || typeof S === 'undefined') return;
  TABS.push('fdash');

  const L = (es, en, ja) => S.lang === 'en' ? en : S.lang === 'ja' ? ja : es;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ACC_ROLES = ['rgAccFa', 'rgAccBudget', 'rgAccAmgr', 'rgTreasurer'];
  const FD = { dept: null, year: null, type: '', month: null, q: '', st: '' };

  /* ---------- quién ve qué ---------- */
  const me = () => profile();
  const esTodo = () => { const p = me(); return !!(p && (p.admin || (p.roles || []).indexOf('padm') >= 0)); };
  const esConta = () => {
    const p = me(); if (!p) return false;
    try { if (signAll(p)) return true; } catch (e) { }
    return (p.roles || []).some(r => ACC_ROLES.indexOf(r) >= 0) || String(p.dept || '').toUpperCase() === 'ACC';
  };
  const veTodo = () => esTodo() || esConta();

  /* ---------- montos ---------- */
  const fx = () => (typeof FX === 'number' && FX > 1) ? FX : 18.5;
  const toUSD = (v, cur) => { v = +v || 0; return /usd/i.test(String(cur || '')) ? v : v / fx(); };
  const pn = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; };
  const money = v => (typeof usd === 'function') ? usd(v) : 'US$' + Math.round(v).toLocaleString('en-US');
  const corto = v => { const a = Math.abs(v); return 'US$' + (a >= 1e6 ? (v / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e3 ? Math.round(v / 1e3) + 'K' : Math.round(v)); };   /* ejes de las gráficas */
  const moneyCur = (v, cur) => (/usd/i.test(cur || '') ? 'US$' : '$') + (+v || 0).toLocaleString(LOCALE[S.lang], { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + (String(cur || 'MXN').toUpperCase());
  function cotizado(r) {   /* monto de la cotización: Benchmark elegido → proveedor elegido del RFQ → monto de la solicitud */
    const q = r.rfq;
    if (q) {
      const bx = q.bmx;
      if (bx && bx.sel && Array.isArray(bx.s)) { const s = bx.s.find(x => x && x.n === bx.sel); if (s) { const t = (s.p || []).reduce((a, v) => a + pn(v), 0); if (t > 0) return { amt: t, cur: bx.cur || q.cur || r.cur, sup: s.n }; } }
      const si = Array.isArray(q.sups) ? q.sups[+q.sel] : null;
      if (si && pn(si.p) > 0) return { amt: pn(si.p), cur: q.cur || r.cur, sup: si.n || '' };
      if (pn(q.budgetAmt) > 0) return { amt: pn(q.budgetAmt), cur: q.cur || r.cur, sup: '' };
    }
    return { amt: +r.gross || (+r.price || 0) * (+r.qty || 1), cur: r.cur || 'MXN', sup: '' };
  }
  const tipoDe = r => { const l = (typeof BY_ID === 'object' && r.budgetId) ? BY_ID[r.budgetId] : null; return l && l.type === 'I' ? 'I' : 'E'; };
  const rechazada = r => !!(r.release && r.release.status === 'rejected') || !!r.rejected;
  const terminada = r => r.rfq ? r.rfq.stage === 'done' : !!(r.bq && r.bq.status === 'quoted');
  const fechaDe = r => String(r.created || '').slice(0, 10);
  const deptOk = r => !FD.dept || r.dept === FD.dept;
  const tipoOk = t => !FD.type || FD.type === t;

  /* ---------- presupuesto ---------- */
  const fyPres = () => { try { const y = window.__kxBudFY && window.__kxBudFY(); if (y) return +y; } catch (e) { } return +String((D.meta && D.meta.asOf) || '').slice(0, 4) || new Date().getFullYear(); };
  function plan() {
    const out = { E: Array(12).fill(0), I: Array(12).fill(0) };
    if (FD.year !== fyPres() || typeof LINES === 'undefined') return out;
    LINES.forEach(l => { if (FD.dept && l.dept !== FD.dept) return; const t = l.type === 'I' ? 'I' : 'E'; (l.plan || []).forEach((v, i) => { if (i < 12) out[t][i] += +v || 0; }); });
    return out;
  }

  /* ---------- datos del tablero ---------- */
  function datos() {
    const reqs = (S.reqs || []).filter(r => r && r.id && !rechazada(r) && deptOk(r));
    const cot = { E: Array(12).fill(0), I: Array(12).fill(0) }, pag = { E: Array(12).fill(0), I: Array(12).fill(0) }, dia = {};
    const filas = [];
    reqs.forEach(r => {
      const t = tipoDe(r), f = fechaDe(r), c = cotizado(r), cu = toUSD(c.amt, c.cur), p = r.pay || null;
      const yReq = +f.slice(0, 4), mReq = +f.slice(5, 7) - 1;
      if (yReq === FD.year && mReq >= 0 && tipoOk(t)) { cot[t][mReq] += cu; dia[f] = (dia[f] || 0) + cu; }
      if (p && p.month && +String(p.month).slice(0, 4) === FD.year && tipoOk(t)) { const mp = +String(p.month).slice(5, 7) - 1; if (mp >= 0) pag[t][mp] += +p.usd || toUSD(p.amt, p.cur); }
      if ((yReq === FD.year || (p && +String(p.month || '').slice(0, 4) === FD.year)) && tipoOk(t)) filas.push({ r, t, f, c, cu, p, fin: terminada(r) });
    });
    return { cot, pag, dia, filas, pl: plan() };
  }
  const suma = a => a.reduce((x, y) => x + y, 0);
  const sumT = o => FD.type ? o[FD.type] : o.E.map((v, i) => v + o.I[i]);

  function anios() {
    const ys = new Set([new Date().getFullYear(), fyPres()]);
    (S.reqs || []).forEach(r => { const y = +fechaDe(r).slice(0, 4); if (y) ys.add(y); if (r.pay && r.pay.month) ys.add(+String(r.pay.month).slice(0, 4)); });
    return [...ys].filter(Boolean).sort();
  }
  function deptos() {
    const set = new Map();
    (typeof DEPTS !== 'undefined' ? DEPTS : []).forEach(d => set.set(d.code, d.name));
    (S.reqs || []).forEach(r => { if (r.dept && !set.has(r.dept)) set.set(r.dept, r.dept); });
    return [...set.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }
  const mesN = i => new Intl.DateTimeFormat(LOCALE[S.lang], { month: 'short' }).format(new Date(2026, i, 1)).replace('.', '');
  const mesL = i => new Intl.DateTimeFormat(LOCALE[S.lang], { month: 'long' }).format(new Date(2026, i, 1));

  /* ---------- gráficas (SVG) ---------- */
  const C = { pl: '#CBD5E1', cot: '#2F6FED', pag: '#16A34A' };
  function grafMes(pl, cot, pag) {
    const W = 1000, H = 300, pad = { l: 64, r: 12, t: 16, b: 34 }, gw = (W - pad.l - pad.r) / 12, mx = Math.max(1, ...pl, ...cot, ...pag) * 1.12;
    const y = v => pad.t + (H - pad.t - pad.b) * (1 - v / mx), bw = gw / 4.2;
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = mx * k / 4, yy = y(v); g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}" stroke="#EEF2F7"/><text x="${pad.l - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#64748B">${E(corto(v))}</text>`; }
    for (let i = 0; i < 12; i++) {
      const x0 = pad.l + gw * i + gw / 2 - bw * 1.5, sel = FD.month === i;
      if (sel) g += `<rect x="${pad.l + gw * i + 2}" y="${pad.t}" width="${gw - 4}" height="${H - pad.t - pad.b}" fill="#EFF6FF" rx="6"/>`;
      [[pl[i], C.pl, L('Presupuesto', 'Budget', '予算')], [cot[i], C.cot, L('Cotizado', 'Quoted', '見積額')], [pag[i], C.pag, L('Pagado', 'Paid', '支払額')]].forEach((b, j) => {
        const yy = y(b[0]); g += `<rect x="${x0 + bw * j}" y="${yy}" width="${bw - 2}" height="${Math.max(0, H - pad.b - yy)}" fill="${b[1]}" rx="2"><title>${E(mesL(i) + ' · ' + b[2] + ': ' + money(b[0]))}</title></rect>`;
      });
      g += `<text x="${pad.l + gw * i + gw / 2}" y="${H - 12}" text-anchor="middle" font-size="12" fill="${sel ? '#1D4ED8' : '#475569'}" font-weight="${sel ? 700 : 500}">${E(mesN(i))}</text>`;
      g += `<rect x="${pad.l + gw * i}" y="0" width="${gw}" height="${H}" fill="transparent" style="cursor:pointer" data-fdm="${i}"><title>${E(L('Ver los días de ', 'See the days of ', '日別を表示：') + mesL(i))}</title></rect>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="fd-svg" role="img" aria-label="${E(L('Presupuesto, cotizado y pagado por mes', 'Budget, quoted and paid by month', '月別の予算・見積・支払'))}">${g}</svg>`;
  }
  function grafDia(dia, m) {
    const n = new Date(FD.year, m + 1, 0).getDate(), vals = Array.from({ length: n }, (_, d) => dia[`${FD.year}-${String(m + 1).padStart(2, '0')}-${String(d + 1).padStart(2, '0')}`] || 0);
    const W = 1000, H = 200, pad = { l: 64, r: 12, t: 12, b: 28 }, gw = (W - pad.l - pad.r) / n, mx = Math.max(1, ...vals) * 1.15, y = v => pad.t + (H - pad.t - pad.b) * (1 - v / mx);
    let g = '';
    for (let k = 0; k <= 2; k++) { const v = mx * k / 2, yy = y(v); g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}" stroke="#EEF2F7"/><text x="${pad.l - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#64748B">${E(corto(v))}</text>`; }
    vals.forEach((v, d) => { const yy = y(v), x = pad.l + gw * d + 2; g += `<rect x="${x}" y="${yy}" width="${Math.max(2, gw - 4)}" height="${Math.max(0, H - pad.b - yy)}" fill="${C.cot}" rx="2"><title>${E((d + 1) + ' ' + mesN(m) + ': ' + money(v))}</title></rect>`; if (n <= 31 && (d % 2 === 0 || n <= 16)) g += `<text x="${x + (gw - 4) / 2}" y="${H - 9}" text-anchor="middle" font-size="10" fill="#64748B">${d + 1}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" class="fd-svg" role="img">${g}</svg>`;
  }

  /* ---------- vista ---------- */
  function estado(x) {
    if (x.p) return ['ok', L('Pagado', 'Paid', '支払済')];
    if (x.fin) return ['warn', L('Terminado · falta registrar pago', 'Completed · payment pending', '完了・支払未登録')];
    return ['muted', L('En proceso', 'In progress', '進行中')];
  }
  window.renderFDash = function () {
    const todos = veTodo(), p = me();
    if (FD.year == null) FD.year = new Date().getFullYear();
    if (!todos) FD.dept = p.dept || '';
    else if (FD.dept == null) FD.dept = esConta() ? '' : (p.dept || '');
    const d = datos(), pl = sumT(d.pl), cot = sumT(d.cot), pag = sumT(d.pag);
    const P = suma(pl), Cq = suma(cot), Pg = suma(pag), conPlan = FD.year === fyPres();
    if (FD.month == null) { const hoy = new Date(); FD.month = hoy.getFullYear() === FD.year ? hoy.getMonth() : 0; }
    const pend = d.filas.filter(x => x.fin && !x.p).length;
    const kpi = (lab, val, sub, extra) => `<div class="card kpi"><div class="lab">${lab}</div><div class="val">${val}</div><div class="ksub">${sub}</div>${extra || ''}</div>`;
    const tipoBox = (t, nom) => { const a = suma(d.pl[t]), b = suma(d.cot[t]), c = suma(d.pag[t]); return `<div class="fd-tb"><b>${nom}</b><span>${L('Presupuesto', 'Budget', '予算')} <i>${money(a)}</i></span><span>${L('Cotizado', 'Quoted', '見積額')} <i>${money(b)}</i></span><span>${L('Pagado', 'Paid', '支払額')} <i>${money(c)}</i></span></div>`; };
    const q = FD.q.trim().toLowerCase();
    const filas = d.filas.filter(x => (!FD.st || (FD.st === 'pay' ? !!x.p : FD.st === 'pend' ? (x.fin && !x.p) : (!x.fin && !x.p))) &&
      (!q || [x.r.id, x.r.itemName, x.r.desc, x.r.requester, x.r.budgetId, x.c.sup, x.p && x.p.invoice, x.p && x.p.quote, x.p && x.p.sup, x.r.rfq && x.r.rfq.rfqNo].join(' ').toLowerCase().indexOf(q) >= 0))
      .sort((a, b) => (a.fin && !a.p ? 0 : 1) - (b.fin && !b.p ? 0 : 1) || String(b.f).localeCompare(String(a.f)));
    const conta = esConta();
    $('#main').innerHTML = `<div class="page-h"><div><h2>${L('Dashboard de gastos e inversiones', 'Spending and investment dashboard', '費用・投資ダッシュボード')}</h2>
        <p>${L('Presupuesto, cotizaciones y pagos por mes. Montos en US$ (TC ', 'Budget, quotations and payments by month. Amounts in US$ (FX ', '月別の予算・見積・支払。金額はUS$（為替 ')}${(fx()).toFixed(2)} MXN/USD).</p></div>
        <div class="fd-f">
          ${todos ? `<select class="in" id="fd-dept"><option value="">${L('Todos los departamentos', 'All departments', '全部署')}</option>${deptos().map(([c, n]) => `<option value="${E(c)}" ${c === FD.dept ? 'selected' : ''}>${E(c)} · ${E(n)}</option>`).join('')}</select>` : `<span class="fd-chip">${E(FD.dept || '—')}${(typeof DEPT === 'object' && DEPT[FD.dept]) ? ' · ' + E(DEPT[FD.dept].name) : ''}</span>`}
          <select class="in" id="fd-year">${anios().map(y => `<option value="${y}" ${y === FD.year ? 'selected' : ''}>${y}</option>`).join('')}</select>
          <span class="fd-seg">${[['', L('Todo', 'All', 'すべて')], ['E', L('Gasto', 'Expense', '費用')], ['I', L('Inversión', 'Investment', '投資')]].map(([k, t]) => `<button type="button" data-fdt="${k}" class="${FD.type === k ? 'on' : ''}">${t}</button>`).join('')}</span>
        </div></div>
      ${conPlan ? '' : `<div class="fd-note">${L('El presupuesto cargado es del año ' + fyPres() + '; en ' + FD.year + ' solo se muestran cotizaciones y pagos.', 'The loaded budget is for ' + fyPres() + '; for ' + FD.year + ' only quotations and payments are shown.', '登録済みの予算は' + fyPres() + '年分です。' + FD.year + '年は見積と支払のみ表示します。')}</div>`}
      <div class="grid kpis">
        ${kpi(L('Presupuesto anual', 'Annual budget', '年間予算'), conPlan ? money(P) : '—', conPlan ? L('Cargado en el sistema', 'Loaded in the system', 'システム登録分') : L('Sin presupuesto para ' + FD.year, 'No budget for ' + FD.year, FD.year + '年の予算なし'))}
        ${kpi(L('Cotizado', 'Quoted', '見積額'), money(Cq), L('Monto de las cotizaciones de las solicitudes', 'Quotation amounts of the requests', '依頼の見積金額'))}
        ${kpi(L('Pagado', 'Paid', '支払額'), money(Pg), conPlan && P ? L('Ejercido ', 'Spent ', '執行率 ') + (Pg / P * 100).toFixed(1) + '%' : L('Registrado por Contabilidad', 'Recorded by Accounting', '経理が登録'), conPlan && P ? `<div class="pbar"><i class="seg-used" style="width:${Math.min(100, Pg / P * 100)}%"></i></div>` : '')}
        ${kpi(L('Disponible', 'Available', '残額'), conPlan ? money(P - Pg) : '—', conPlan ? L('Presupuesto menos lo pagado', 'Budget minus paid', '予算－支払額') : '')}
        ${kpi(L('Pagos por registrar', 'Payments to record', '未登録の支払'), String(pend), L('Procesos terminados sin pago registrado', 'Completed processes without a recorded payment', '支払未登録の完了案件'))}
      </div>
      <div class="card card-b"><div class="card-h"><div><h2>${L('Por mes', 'By month', '月別')}</h2><p class="sub">${L('Haga clic en un mes para ver sus días.', 'Click a month to see its days.', '月をクリックすると日別を表示します。')}</p></div>
        <span class="fd-lg"><i style="background:${C.pl}"></i>${L('Presupuesto', 'Budget', '予算')}<i style="background:${C.cot}"></i>${L('Cotizado', 'Quoted', '見積額')}<i style="background:${C.pag}"></i>${L('Pagado', 'Paid', '支払額')}</span></div>
        ${grafMes(pl, cot, pag)}
        ${FD.type ? '' : `<div class="fd-tbs">${tipoBox('E', L('Gasto', 'Expense', '費用'))}${tipoBox('I', L('Inversión', 'Investment', '投資'))}</div>`}
      </div>
      <div class="card card-b"><div class="card-h"><div><h2>${L('Cotizado por día · ', 'Quoted by day · ', '日別の見積額・')}${E(mesL(FD.month))} ${FD.year}</h2><p class="sub">${L('Según la fecha de cada solicitud.', 'By the date of each request.', '依頼日ベース。')}</p></div></div>
        ${grafDia(d.dia, FD.month)}</div>
      <div class="card card-b"><div class="toolbar">
        <input class="in grow" id="fd-q" type="search" placeholder="${E(L('Buscar folio, material, proveedor, factura…', 'Search folio, item, supplier, invoice…', '番号・品目・仕入先・請求書で検索…'))}" value="${E(FD.q)}">
        <select class="in" id="fd-st"><option value="">${L('Todos los estados', 'All statuses', 'すべての状態')}</option>${[['proc', L('En proceso', 'In progress', '進行中')], ['pend', L('Falta registrar pago', 'Payment pending', '支払未登録')], ['pay', L('Pagado', 'Paid', '支払済')]].map(([k, t]) => `<option value="${k}" ${FD.st === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <button type="button" class="btn" data-fdx="csv">⬇ ${L('Exportar CSV', 'Export CSV', 'CSV出力')}</button>
        <span class="count">${filas.length} ${L('registros', 'records', '件')}</span></div>
        <div class="fd-tw"><table class="fd-t"><thead><tr>
          <th>${L('Folio', 'Folio', '番号')}</th><th>${L('Fecha', 'Date', '日付')}</th><th>${L('Depto.', 'Dept.', '部署')}</th><th>Budget</th><th>${L('Tipo', 'Type', '種別')}</th><th>${L('Material / servicio', 'Item / service', '品目・サービス')}</th><th>${L('Proveedor', 'Supplier', '仕入先')}</th>
          <th class="n">${L('Cotizado', 'Quoted', '見積額')}</th><th>${L('Estado', 'Status', '状態')}</th><th>${L('Mes de pago', 'Payment month', '支払月')}</th><th class="n">${L('Pagado', 'Paid', '支払額')}</th><th>${L('Factura', 'Invoice', '請求書')}</th><th></th></tr></thead><tbody>
        ${filas.length ? filas.map(x => { const st = estado(x), r = x.r; return `<tr>
          <td><b>${E(r.id)}</b>${r.rfq && r.rfq.rfqNo ? `<br><small>${E(r.rfq.rfqNo)}</small>` : ''}</td><td>${E(x.f)}</td><td>${E(r.dept || '')}</td><td>${E(r.budgetId || '—')}</td>
          <td>${x.t === 'I' ? L('Inversión', 'Investment', '投資') : L('Gasto', 'Expense', '費用')}</td><td>${E(typeof tx === 'function' ? tx(r.itemName || r.desc || '') : (r.itemName || r.desc || ''))}</td><td>${E((x.p && x.p.sup) || x.c.sup || '—')}</td>
          <td class="n">${moneyCur(x.c.amt, x.c.cur)}</td><td><span class="fd-st ${st[0]}">${st[1]}</span></td>
          <td>${x.p ? E(mesL(+String(x.p.month).slice(5, 7) - 1) + ' ' + String(x.p.month).slice(0, 4)) : '—'}</td><td class="n">${x.p ? moneyCur(x.p.amt, x.p.cur) : '—'}</td><td>${x.p ? E(x.p.invoice || '') : '—'}</td>
          <td>${conta && (x.fin || x.p) ? `<button type="button" class="btn sm ${x.p ? '' : 'pri'}" data-fdpay="${E(r.id)}">${x.p ? L('Editar pago', 'Edit payment', '支払を編集') : L('Registrar pago', 'Record payment', '支払を登録')}</button>` : (x.p ? `<button type="button" class="btn sm" data-fdver="${E(r.id)}">${L('Ver', 'View', '表示')}</button>` : '')}</td></tr>`; }).join('')
        : `<tr><td colspan="13" class="fd-empty">${L('No hay solicitudes para este filtro.', 'No requests for this filter.', 'この条件の依頼はありません。')}</td></tr>`}
        </tbody></table></div>
        <p class="sub" style="margin-top:10px">${conta ? L('Como Contabilidad, registre el pago cuando el proceso termina (RFQ terminado o solicitud -1K cotizada).', 'As Accounting, record the payment when the process is completed (RFQ completed or -1K request quoted).', '経理として、プロセス完了時（RFQ完了または-1K見積済）に支払を登録してください。') : L('Los pagos los registra Contabilidad (finanzas) al terminar cada proceso.', 'Payments are recorded by Accounting (finance) when each process is completed.', '支払は各プロセス完了時に経理（財務）が登録します。')}</p>
      </div>`;
  };

  /* ---------- registro de pago (Contabilidad) ---------- */
  function cerrar() { const o = document.getElementById('fd-ov'); if (o) o.remove(); }
  function formPago(r, soloVer) {
    cerrar();
    const c = cotizado(r), p = r.pay || {}, q = r.rfq || {}, hoy = new Date(), mesDef = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0');
    const v = (k, def) => E(p[k] != null && p[k] !== '' ? p[k] : (def == null ? '' : def));
    const ro = soloVer ? 'disabled' : '';
    const ov = document.createElement('div'); ov.id = 'fd-ov';
    ov.innerHTML = `<div class="fd-m" role="dialog" aria-modal="true"><div class="fd-mh"><b>${soloVer ? L('Pago registrado', 'Recorded payment', '登録済みの支払') : L('Registrar pago', 'Record payment', '支払を登録')} · ${E(r.id)}</b><button type="button" data-fdc="1" aria-label="×">×</button></div>
      <div class="fd-mb">
        <p class="sub">${E(r.itemName || r.desc || '')} · ${E(r.requester || '')} · ${L('Cotizado', 'Quoted', '見積額')}: ${moneyCur(c.amt, c.cur)}</p>
        <div class="fd-g">
          <label>${L('Folio (RFQ)', 'Folio (RFQ)', '番号（RFQ）')}<input class="in" value="${E(r.id + (q.rfqNo ? ' · ' + q.rfqNo : ''))}" disabled></label>
          <label>${L('Departamento', 'Department', '部署')}<input class="in" value="${E(r.dept || '')}" disabled></label>
          <label>${L('Núm. Benchmark', 'Benchmark no.', 'ベンチマーク番号')}<input class="in" id="fd-bm" value="${v('bm', (q.bmEnd || (q.bmx && q.bmx.sel) || (q.sigs && (q.sigs.bmStaff || q.sigs.bmSr))) ? (q.rfqNo || r.id) : '')}" ${ro}></label>
          <label>${L('Núm. Ringi', 'Ringi no.', '稟議番号')}<input class="in" id="fd-rg" value="${v('ringi', q.ringiGo ? r.id : '')}" ${ro}></label>
          <label>${L('Proveedor', 'Supplier', '仕入先')}<input class="in" id="fd-sup" value="${v('sup', c.sup)}" ${ro}></label>
          <label>${L('Número de budget', 'Budget number', '予算番号')}<input class="in" id="fd-bud" value="${v('budget', r.budgetId)}" ${ro}></label>
          <label>${L('Núm. de cotización', 'Quotation no.', '見積番号')}<input class="in" id="fd-quo" value="${v('quote', '')}" ${ro}></label>
          <label>${L('Núm. de factura', 'Invoice no.', '請求書番号')} *<input class="in" id="fd-inv" value="${v('invoice', '')}" ${ro}></label>
          <label>${L('Monto total pagado', 'Total amount paid', '支払総額')} *<input class="in" id="fd-amt" type="number" min="0" step="0.01" value="${v('amt', '')}" ${ro}></label>
          <label>${L('Moneda', 'Currency', '通貨')}<select class="in" id="fd-cur" ${ro}>${['MXN', 'USD'].map(k => `<option ${(p.cur || c.cur || 'MXN').toUpperCase() === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
          <label>${L('Mes del pago', 'Payment month', '支払月')} *<input class="in" id="fd-mon" type="month" value="${v('month', mesDef)}" ${ro}></label>
        </div>
        ${p.by ? `<p class="sub">${L('Registró: ', 'Recorded by: ', '登録者：')}${E(p.by)} · ${E(String(p.at || '').slice(0, 16).replace('T', ' '))}</p>` : ''}
        <div class="fd-err" id="fd-err"></div>
      </div>
      <div class="fd-mf"><button type="button" class="btn" data-fdc="1">${soloVer ? L('Cerrar', 'Close', '閉じる') : L('Cancelar', 'Cancel', 'キャンセル')}</button>${soloVer ? '' : `<button type="button" class="btn pri" data-fdsave="${E(r.id)}">${L('Guardar pago', 'Save payment', '支払を保存')}</button>`}</div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-fdc]')) cerrar(); });
  }
  function guardarPago(id) {
    const r = (S.reqs || []).find(x => x.id === id); if (!r) return;
    const val = k => (document.getElementById(k) || {}).value || '', err = document.getElementById('fd-err');
    const amt = parseFloat(val('fd-amt')), mon = val('fd-mon'), inv = val('fd-inv').trim(), cur = val('fd-cur') || 'MXN';
    if (!(amt > 0)) { err.textContent = L('Escriba el monto total pagado.', 'Enter the total amount paid.', '支払総額を入力してください。'); return; }
    if (!/^\d{4}-\d{2}$/.test(mon)) { err.textContent = L('Elija el mes del pago.', 'Choose the payment month.', '支払月を選択してください。'); return; }
    if (!inv) { err.textContent = L('Escriba el número de factura.', 'Enter the invoice number.', '請求書番号を入力してください。'); return; }
    const nuevo = !r.pay;
    r.pay = { amt: Math.round(amt * 100) / 100, cur, usd: Math.round(toUSD(amt, cur) * 100) / 100, fx: fx(), month: mon, invoice: inv,
      quote: val('fd-quo').trim(), sup: val('fd-sup').trim(), budget: val('fd-bud').trim(), bm: val('fd-bm').trim(), ringi: val('fd-rg').trim(),
      rfq: r.id, rfqNo: (r.rfq && r.rfq.rfqNo) || '', dept: r.dept || '', by: me().name, at: new Date().toISOString() };
    try { (r.history = r.history || []).push({ at: new Date().toISOString().slice(0, 16).replace('T', ' '), by: me().name, what: (nuevo ? 'Pago registrado' : 'Pago corregido') + ': ' + r.pay.amt + ' ' + cur + ' · ' + mon + ' · factura ' + inv }); } catch (e) { }
    save(); cerrar();
    try { toast(L('Pago guardado', 'Payment saved', '支払を保存しました')); } catch (e) { }
    render();
  }

  /* ---------- exportar ---------- */
  function csv() {
    const d = datos(), H = ['Folio', 'RFQ', 'Fecha', 'Departamento', 'Budget', 'Tipo', 'Material', 'Proveedor', 'Monto cotizado', 'Moneda', 'Estado', 'Mes de pago', 'Monto pagado', 'Moneda pago', 'Pagado US$', 'Factura', 'Cotización', 'Benchmark', 'Ringi', 'Registró'];
    const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    const rows = d.filas.map(x => { const p = x.p || {}; return [x.r.id, (x.r.rfq && x.r.rfq.rfqNo) || '', x.f, x.r.dept, x.r.budgetId, x.t === 'I' ? 'Inversión' : 'Gasto', x.r.itemName || x.r.desc || '', p.sup || x.c.sup || '', x.c.amt, x.c.cur, estado(x)[1], p.month || '', p.amt || '', p.cur || '', p.usd || '', p.invoice || '', p.quote || '', p.bm || '', p.ringi || '', p.by || ''].map(q).join(','); });
    const blob = new Blob(['\ufeff' + [H.map(q).join(',')].concat(rows).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gastos-inversiones-' + (FD.dept || 'todos') + '-' + FD.year + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    if (S.tab !== 'fdash' && !e.target.closest('#fd-ov')) return;
    const t = e.target.closest('[data-fdt],[data-fdm],[data-fdpay],[data-fdver],[data-fdsave],[data-fdx]'); if (!t) return;
    if (t.dataset.fdt != null) { FD.type = t.dataset.fdt; render(); }
    else if (t.dataset.fdm != null) { FD.month = +t.dataset.fdm; render(); }
    else if (t.dataset.fdpay) { const r = S.reqs.find(x => x.id === t.dataset.fdpay); if (r && esConta()) formPago(r, false); }
    else if (t.dataset.fdver) { const r = S.reqs.find(x => x.id === t.dataset.fdver); if (r) formPago(r, true); }
    else if (t.dataset.fdsave) { if (esConta()) guardarPago(t.dataset.fdsave); }
    else if (t.dataset.fdx === 'csv') csv();
  });
  document.addEventListener('change', e => {
    if (S.tab !== 'fdash') return;
    if (e.target.id === 'fd-dept') { FD.dept = e.target.value; render(); }
    else if (e.target.id === 'fd-year') { FD.year = +e.target.value; FD.month = null; render(); }
    else if (e.target.id === 'fd-st') { FD.st = e.target.value; render(); }
  });
  let qT = 0;
  document.addEventListener('input', e => {
    if (S.tab !== 'fdash' || e.target.id !== 'fd-q') return;
    FD.q = e.target.value; clearTimeout(qT);
    qT = setTimeout(() => { const pos = e.target.selectionStart; render(); const i = document.getElementById('fd-q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { } } }, 250);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });

  /* ---------- estilos ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .fd-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .fd-f .in{max-width:280px}
  .fd-chip{display:inline-flex;align-items:center;padding:8px 12px;border-radius:999px;background:var(--soft,#F1F5F9);font-weight:700;font-size:.85rem}
  .fd-seg{display:inline-flex;border:1px solid var(--line,#E2E8F0);border-radius:10px;overflow:hidden}
  .fd-seg button{border:0;background:var(--card,#fff);padding:8px 14px;font:600 .82rem inherit;cursor:pointer;color:var(--ink,#0F172A)}
  .fd-seg button.on{background:#2F6FED;color:#fff}
  .fd-note{margin:0 0 12px;padding:10px 14px;border-radius:10px;background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;font-size:.85rem}
  .fd-svg{width:100%;height:auto;display:block}
  .fd-lg{display:inline-flex;gap:6px;align-items:center;font-size:.8rem;color:#475569;flex-wrap:wrap}
  .fd-lg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-left:8px}
  .fd-tbs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
  .fd-tb{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;padding:10px 14px;border-radius:12px;background:var(--soft,#F8FAFC);font-size:.84rem}
  .fd-tb b{flex-basis:100%;font-size:.9rem}
  .fd-tb i{font-style:normal;font-weight:700}
  .fd-tw{overflow:auto;margin-top:10px}
  .fd-t{width:100%;border-collapse:collapse;font-size:.82rem}
  .fd-t th{text-align:left;font-size:.72rem;text-transform:uppercase;letter-spacing:.03em;color:#64748B;padding:8px 10px;border-bottom:1px solid var(--line,#E2E8F0);white-space:nowrap}
  .fd-t td{padding:9px 10px;border-bottom:1px solid var(--line,#EEF2F7);vertical-align:top}
  .fd-t .n{text-align:right;white-space:nowrap}
  .fd-t small{color:#64748B}
  .fd-empty{text-align:center;color:#94A3B8;padding:22px}
  .fd-st{display:inline-block;padding:3px 9px;border-radius:999px;font-size:.74rem;font-weight:700;white-space:nowrap}
  .fd-st.ok{background:#DCFCE7;color:#166534}.fd-st.warn{background:#FEF3C7;color:#92400E}.fd-st.muted{background:#F1F5F9;color:#475569}
  .btn.pri{background:#2F6FED;color:#fff;border-color:transparent}
  #fd-ov{position:fixed;inset:0;z-index:9000;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:16px}
  .fd-m{background:var(--card,#fff);border-radius:16px;width:min(760px,100%);max-height:92vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(15,23,42,.3)}
  .fd-mh{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--line,#E2E8F0)}
  .fd-mh button{border:0;background:none;font-size:22px;cursor:pointer;color:#64748B}
  .fd-mb{padding:14px 20px;overflow:auto}
  .fd-g{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}
  .fd-g label{display:flex;flex-direction:column;gap:4px;font-size:.78rem;font-weight:600;color:#475569}
  .fd-err{color:#B91C1C;font-size:.84rem;min-height:1.2em;margin-top:8px}
  .fd-mf{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid var(--line,#E2E8F0)}
  @media (max-width:760px){.fd-tbs,.fd-g{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
})();
