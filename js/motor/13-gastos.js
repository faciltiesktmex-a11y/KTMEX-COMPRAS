/* KTMEX Compras V4.0.5 · Dashboard de gastos e inversiones por departamento
   - Presupuesto: el cargado en el sistema (pestaña Presupuesto, incluido el que se actualiza con «Cargar Excel»).
   - Cotizado: monto de la cotización de cada solicitud (-1K y RFQ), por día y por mes de la fecha de la solicitud.
   - Pagado: lo registra Contabilidad (finanzas) al terminar el proceso; queda ligado al folio del RFQ, Benchmark,
     Ringi, proveedor, departamento, número de budget, número de cotización y número de factura, en el mes del pago.
   Montos en US$ (las cantidades en MXN se convierten con el tipo de cambio del presupuesto).
   V4.0.6 · Estatus de órdenes de compra: Compras registra la PO (número, emisión, fecha promesa del proveedor) al
   terminar el proceso y el solicitante (o Compras) marca «Recibido». Se compara contra la fecha requerida de
   recepción de la solicitud: a tiempo, en riesgo, atrasada, entregada a tiempo o con atraso. La causa del atraso
   sale de la etapa donde se detuvo y quien la tiene puede indicar el motivo.
   V4.0.7 · Desempeño de Compras: Administración de Compras (padm) y ADMIN ven a cada comprador (estatus, carga abierta,
   % a tiempo, días en Compras, causas) y su detalle por área y usuario; cada comprador ve solo lo suyo. */
(function () {
  if (typeof TABS === 'undefined' || typeof S === 'undefined') return;
  TABS.push('fdash');

  const L = (es, en, ja) => S.lang === 'en' ? en : S.lang === 'ja' ? ja : es;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ACC_ROLES = ['rgAccFa', 'rgAccBudget', 'rgAccAmgr', 'rgTreasurer'];
  const FD = { dept: null, year: null, type: '', month: null, q: '', st: '', pst: '', buyer: null, dpor: 'area' };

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

  /* ---------- órdenes de compra: estatus y causas del atraso ---------- */
  const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dias = (a, b) => Math.round((Date.parse(b + 'T00:00:00') - Date.parse(a + 'T00:00:00')) / 864e5);   /* b - a */
  const esCompras = () => { const p = me(); return !!(p && (p.admin || (p.roles || []).some(x => x === 'buy' || x === 'pur' || x === 'padm'))); };
  const esSolicitante = r => { const p = me(); return !!(p && r && r.requester && r.requester === p.name); };
  const FECHA = /^\d{4}-\d{2}-\d{2}$/;
  const PO_ST = [   /* clave, color, etiqueta */
    ['ontime', '#2F6FED', () => L('A tiempo', 'On time', '期限内')],
    ['risk', '#F59E0B', () => L('En riesgo', 'At risk', 'リスクあり')],
    ['late', '#DC2626', () => L('Atrasada', 'Delayed', '遅延中')],
    ['okd', '#16A34A', () => L('Entregada a tiempo', 'Delivered on time', '期限内に納品')],
    ['lated', '#EA580C', () => L('Entregada con atraso', 'Delivered late', '遅れて納品')],
    ['nodate', '#94A3B8', () => L('Sin fecha requerida', 'No required date', '希望日なし')]];
  const CAUSAS = [
    ['sup', '#7C3AED', () => L('Proveedor / entrega', 'Supplier / delivery', '仕入先・納品')],
    ['appr', '#0EA5E9', () => L('Aprobaciones', 'Approvals', '承認')],
    ['spec', '#F59E0B', () => L('Cotización / especificación', 'Quotation / specification', '見積・仕様')],
    ['bud', '#DB2777', () => L('Presupuesto / pago', 'Budget / payment', '予算・支払')],
    ['int', '#2563EB', () => L('Compras (proceso interno)', 'Purchasing (internal process)', '購買（社内処理）')],
    ['other', '#64748B', () => L('Otro', 'Other', 'その他')]];
  const causaN = k => { const c = CAUSAS.find(x => x[0] === k); return c ? c[2]() : k; };
  const stN = k => { const c = PO_ST.find(x => x[0] === k); return c ? c[2]() : k; };
  function poEstado(r) {   /* estatus contra la fecha requerida de recepción */
    const meta = FECHA.test(String(r.receipt || '')) ? r.receipt : null, rec = r.recv && r.recv.date;
    if (!meta) return { k: 'nodate', d: 0 };
    if (rec) return rec <= meta ? { k: 'okd', d: 0 } : { k: 'lated', d: dias(meta, rec) };
    const hoy = hoyISO();
    if (hoy > meta) return { k: 'late', d: dias(meta, hoy) };
    const faltan = dias(hoy, meta), promTarde = !!(r.po && r.po.promise && r.po.promise > meta);
    if (promTarde || (faltan <= 7 && !r.po)) return { k: 'risk', d: 0, faltan, promTarde };
    return { k: 'ontime', d: 0, faltan };
  }
  function etapaAuto(r) {   /* dónde está (o estuvo) detenida → causa automática */
    if (r.recv && r.recv.date) {
      if (r.po && r.po.issued && r.receipt && r.po.issued > r.receipt) return { cat: 'int', det: L('La PO se emitió después de la fecha requerida', 'The PO was issued after the required date', 'POの発行が希望日より後') };
      return { cat: 'sup', det: L('Entrega del proveedor', 'Supplier delivery', '仕入先の納品') };
    }
    if (!r.rfq) {
      if (r.release && r.release.status === 'pending') return { cat: 'appr', det: L('Aprobación del gerente del área', 'Area manager approval', '部署マネージャーの承認') };
      if (!(r.bq && r.bq.status === 'quoted')) return { cat: 'int', det: L('Cotización en Compras', 'Quotation in Purchasing', '購買で見積中') };
    } else {
      const st = String(r.rfq.stage || '');
      if (/^(requester|specialist1|specialist2|manager)$/.test(st)) return { cat: 'appr', det: L('Firmas del área', 'Area signatures', '部署の署名') };
      if (st === 'purchasing') return { cat: 'int', det: L('Recepción en Compras', 'Reception in Purchasing', '購買の受付') };
      if (/^bm_/.test(st)) return { cat: 'appr', det: 'Benchmark' };
      if (st === 'ringi_japan') return { cat: 'appr', det: 'Ringi · KHJPN' };
      if (/^ringi_/.test(st)) return { cat: 'appr', det: 'Ringi' };
      if (st !== 'done') return { cat: 'appr', det: st };
    }
    if (!r.po) return { cat: 'int', det: L('Emisión de la PO', 'PO issue', 'PO発行') };
    return { cat: 'sup', det: L('Entrega del proveedor', 'Supplier delivery', '仕入先の納品') + (r.po.promise ? ' · ' + L('promesa ', 'promised ', '約束日 ') + r.po.promise : '') };
  }
  const conAtraso = k => k === 'late' || k === 'risk' || k === 'lated';
  function grafEstatus(cnt, tot) {
    return `<div class="fd-hb">${PO_ST.filter(x => x[0] !== 'nodate' || cnt.nodate).map(([k, col, n]) => { const v = cnt[k] || 0, pc = tot ? v / tot * 100 : 0;
      return `<button type="button" class="fd-hr ${FD.pst === k ? 'on' : ''}" data-fdps="${k}"><span class="fd-hl"><i style="background:${col}"></i>${E(n())}</span><span class="fd-hbar"><i style="width:${pc}%;background:${col}"></i></span><b>${v}</b><small>${pc.toFixed(0)}%</small></button>`; }).join('')}</div>`;
  }
  function grafCausas(cc) {
    const tot = Object.values(cc).reduce((a, b) => a + b, 0), lista = CAUSAS.map(c => [c, cc[c[0]] || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    if (!lista.length) return `<div class="fd-empty">${L('Sin atrasos ni riesgos en este filtro.', 'No delays or risks in this filter.', 'この条件で遅延・リスクはありません。')}</div>`;
    const mx = Math.max(...lista.map(x => x[1]));
    return `<div class="fd-hb">${lista.map(([c, v]) => `<div class="fd-hr"><span class="fd-hl"><i style="background:${c[1]}"></i>${E(c[2]())}</span><span class="fd-hbar"><i style="width:${v / mx * 100}%;background:${c[1]}"></i></span><b>${v}</b><small>${(v / tot * 100).toFixed(0)}%</small></div>`).join('')}</div>`;
  }

  /* ---------- V4.0.7 · Desempeño de Compras (manager y compradores) ---------- */
  /* Comprador de cada solicitud: quien la trabajó (Benchmark/RFQ, cotización -1K, PO, recepción en Compras);
     si nadie la ha tomado, el comprador asignado a la solicitud o al área (departamento) del solicitante. */
  const nrm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const LISTA_B = () => (typeof BUYERS !== 'undefined' ? BUYERS : []).filter(b => b.k !== 'karina');
  const bPorNombre = n => { const k = nrm(n); return k ? LISTA_B().find(b => nrm(b.name) === k) || null : null; };
  function compradorDe(r) {   /* misma regla que el alcance de cada comprador (03-modulos), sin repartir al azar */
    if (r.buyerK) { const b = LISTA_B().find(x => x.k === r.buyerK); if (b) return { b, como: 'asig' }; }
    const w = window.ktWorkedBy ? window.ktWorkedBy(r) : null; if (w) return { b: w, como: 'work' };
    const a = window.ktAreaBuyer ? window.ktAreaBuyer(r) : null; if (a && a.k !== 'karina') return { b: a, como: 'asig' };
    return { b: null, como: '' };
  }
  function llegoCompras(r) {   /* fecha en que la solicitud llegó a Compras (null = aún no llega) */
    const d10 = v => { const s = String(v || '').slice(0, 10); return FECHA.test(s) ? s : ''; };
    if (r.rfq) {
      const st = String(r.rfq.stage || ''), sg = r.rfq.sigs || {};
      if (/^(requester|specialist1|specialist2|manager)$/.test(st)) return null;
      return d10(sg.mgr && sg.mgr.date) || d10(r.rfq.reception) || fechaDe(r) || null;
    }
    if (r.release && (r.release.status === 'pending' || r.release.status === 'rejected')) return null;
    return d10(r.release && r.release.date) || fechaDe(r) || null;
  }
  const diasCompras = (r, ini) => (ini && r.po && FECHA.test(String(r.po.issued || ''))) ? Math.max(0, dias(ini, r.po.issued)) : null;
  function miComprador() { const p = me(); if (!p) return null; return LISTA_B().find(b => b.id === p.id) || bPorNombre(p.name); }
  const esComprador = () => { const p = me(); return !!(p && (p.roles || []).indexOf('buy') >= 0); };
  function stats(lista) {
    const s = { n: lista.length, open: 0, risk: 0, late: 0, okd: 0, lated: 0, ontime: 0, nodate: 0, dSum: 0, dN: 0, cc: {}, cnt: {} };
    lista.forEach(x => {
      const k = x.e.k; s.cnt[k] = (s.cnt[k] || 0) + 1;
      if (k === 'okd') s.okd++; else if (k === 'lated') s.lated++;
      if (!(x.r.recv && x.r.recv.date)) { s.open++; if (k === 'risk') s.risk++; if (k === 'late') s.late++; if (k === 'ontime') s.ontime++; }
      if (x.dc != null) { s.dSum += x.dc; s.dN++; }
      if (conAtraso(k)) { const c = (x.r.late && x.r.late.cat) || x.a.cat; s.cc[c] = (s.cc[c] || 0) + 1; }
    });
    s.pct = (s.okd + s.lated) ? s.okd / (s.okd + s.lated) : null;
    s.dAvg = s.dN ? s.dSum / s.dN : null;
    s.top = Object.keys(s.cc).sort((a, b) => s.cc[b] - s.cc[a])[0] || '';
    return s;
  }
  const pctTxt = v => v == null ? '—' : Math.round(v * 100) + '%';
  const diasTxt = v => v == null ? '—' : (Math.round(v * 10) / 10).toLocaleString(LOCALE[S.lang]) + ' ' + L('días', 'days', '日');
  const pctCol = v => v == null ? '#64748B' : v >= .9 ? '#16A34A' : v >= .75 ? '#D97706' : '#DC2626';
  function barraApilada(cnt, n) {
    if (!n) return '<span class="fd-sb"><i style="width:100%;background:#E2E8F0"></i></span>';
    return `<span class="fd-sb">${PO_ST.map(([k, col, nm]) => { const v = cnt[k] || 0; return v ? `<i style="width:${v / n * 100}%;background:${col}" title="${E(nm() + ': ' + v)}"></i>` : ''; }).join('')}</span>`;
  }
  function baseDes(todoDepto) {   /* solicitudes que llegaron a Compras en el año y tipo del filtro */
    return (S.reqs || []).filter(r => r && r.id && !rechazada(r) && (todoDepto || deptOk(r)) && +fechaDe(r).slice(0, 4) === FD.year && tipoOk(tipoDe(r)))
      .map(r => { const ini = llegoCompras(r); if (!ini) return null; const cb = compradorDe(r); return { r, ini, cb, e: poEstado(r), a: etapaAuto(r), dc: diasCompras(r, ini) }; })
      .filter(Boolean);
  }
  function kpisDes(s) {
    const k = (lab, val, sub, col) => `<div class="fd-dk"><span>${lab}</span><b${col ? ` style="color:${col}"` : ''}>${val}</b><small>${sub}</small></div>`;
    return `<div class="fd-dks">
      ${k(L('Solicitudes', 'Requests', '依頼'), s.n, L('Llegaron a Compras', 'Reached Purchasing', '購買に到着'))}
      ${k(L('Carga abierta', 'Open workload', '未完了'), s.open, L('Sin recibir', 'Not yet received', '未受領'))}
      ${k(L('En riesgo', 'At risk', 'リスクあり'), s.risk, L('Abiertas', 'Open', '未完了'), s.risk ? '#D97706' : '')}
      ${k(L('Atrasadas', 'Delayed', '遅延中'), s.late, L('Abiertas', 'Open', '未完了'), s.late ? '#DC2626' : '')}
      ${k(L('Cumplimiento a tiempo', 'On-time delivery', '納期遵守率'), pctTxt(s.pct), (s.okd + s.lated) ? s.okd + ' / ' + (s.okd + s.lated) + ' ' + L('entregadas', 'delivered', '件納品') : L('Sin entregas', 'No deliveries', '納品なし'), pctCol(s.pct))}
      ${k(L('Días en Compras', 'Days in Purchasing', '購買での日数'), diasTxt(s.dAvg), s.dN ? L('Promedio, de la llegada a la PO', 'Average, arrival to PO', '到着からPOまでの平均') + ' · ' + s.dN : L('Sin PO registrada', 'No PO recorded', 'PO未登録'))}
    </div>`;
  }
  function filasDesglose(lista, por) {
    const g = new Map();
    lista.forEach(x => { const key = por === 'user' ? (x.r.requester || '—') : (x.r.dept || '—'); if (!g.has(key)) g.set(key, []); g.get(key).push(x); });
    const nom = key => por === 'user' ? key : (key + (window.ktAreas && window.ktAreas.label(key) !== key ? ' · ' + window.ktAreas.label(key) : ''));
    return [...g.entries()].map(([key, l]) => [key, l, stats(l)]).sort((a, b) => b[2].late - a[2].late || b[2].risk - a[2].risk || b[2].n - a[2].n)
      .map(([key, l, s]) => `<tr><td><b>${E(nom(key))}</b>${por === 'user' && l[0].r.dept ? ' <small>' + E(l[0].r.dept) + '</small>' : ''}</td><td>${barraApilada(s.cnt, s.n)}</td><td class="n">${s.n}</td><td class="n">${s.open}</td>
        <td class="n" style="${s.risk ? 'color:#D97706;font-weight:700' : ''}">${s.risk}</td><td class="n" style="${s.late ? 'color:#DC2626;font-weight:700' : ''}">${s.late}</td>
        <td class="n" style="color:${pctCol(s.pct)};font-weight:700">${pctTxt(s.pct)}</td><td class="n">${diasTxt(s.dAvg)}</td><td>${s.top ? E(causaN(s.top)) : '—'}</td></tr>`).join('');
  }
  function leyendaSt() { return `<span class="fd-lg">${PO_ST.map(([k, col, nm]) => `<i style="background:${col}"></i>${E(nm())}`).join('')}</span>`; }
  function detalleDes(lista, nombre, accionesPO, conVolver) {
    const s = stats(lista), por = FD.dpor === 'user' ? 'user' : 'area';
    const pend = lista.filter(x => !(x.r.recv && x.r.recv.date) || conAtraso(x.e.k))
      .sort((a, b) => ({ late: 0, risk: 1, lated: 2, ontime: 3, nodate: 4, okd: 5 }[a.e.k] - { late: 0, risk: 1, lated: 2, ontime: 3, nodate: 4, okd: 5 }[b.e.k]) || b.e.d - a.e.d || (a.e.faltan || 0) - (b.e.faltan || 0));
    const hd = `<th>${L('Estatus', 'Status', 'ステータス')}</th><th class="n">${L('Solicitudes', 'Requests', '依頼')}</th><th class="n">${L('Abiertas', 'Open', '未完了')}</th><th class="n">${L('En riesgo', 'At risk', 'リスク')}</th><th class="n">${L('Atrasadas', 'Delayed', '遅延')}</th><th class="n">${L('A tiempo', 'On time', '遵守率')}</th><th class="n">${L('Días en Compras', 'Days in Purchasing', '購買日数')}</th><th>${L('Causa principal', 'Main cause', '主な原因')}</th>`;
    return `${conVolver ? `<div class="fd-dh"><button type="button" class="btn sm" data-fdbuy="">← ${L('Todo el equipo', 'Whole team', 'チーム全体')}</button><b>${E(nombre)}</b></div>` : ''}
      ${kpisDes(s)}
      <div class="fd-2">
        <div><h3 class="fd-h3">${L('Estatus', 'Status', 'ステータス')} · ${s.n}</h3><div class="fd-hb">${PO_ST.filter(x => x[0] !== 'nodate' || s.cnt.nodate).map(([k, col, nm]) => { const v = s.cnt[k] || 0; return `<div class="fd-hr"><span class="fd-hl"><i style="background:${col}"></i>${E(nm())}</span><span class="fd-hbar"><i style="width:${s.n ? v / s.n * 100 : 0}%;background:${col}"></i></span><b>${v}</b><small>${s.n ? Math.round(v / s.n * 100) : 0}%</small></div>`; }).join('')}</div></div>
        <div><h3 class="fd-h3">${L('Causas del atraso', 'Causes of delay', '遅延の原因')}</h3>${grafCausas(s.cc)}</div>
      </div>
      <div class="fd-dh2"><h3 class="fd-h3">${L('Cómo va con sus áreas y usuarios', 'How it is going with its areas and users', '担当部署・依頼者別の状況')}</h3>
        <span class="fd-seg">${[['area', L('Por área', 'By area', '部署別')], ['user', L('Por usuario', 'By user', '依頼者別')]].map(([k, t]) => `<button type="button" data-fddpor="${k}" class="${por === k ? 'on' : ''}">${t}</button>`).join('')}</span></div>
      <div class="fd-tw"><table class="fd-t"><thead><tr><th>${por === 'user' ? L('Usuario', 'User', '依頼者') : L('Área', 'Area', '部署')}</th>${hd}</tr></thead><tbody>
        ${lista.length ? filasDesglose(lista, por) : `<tr><td colspan="9" class="fd-empty">${L('Sin solicitudes en este filtro.', 'No requests in this filter.', 'この条件の依頼はありません。')}</td></tr>`}</tbody></table></div>
      <h3 class="fd-h3" style="margin-top:16px">${L('Pendientes y atrasos', 'Pending and delays', '未完了・遅延')} · ${pend.length}</h3>
      <div class="fd-tw"><table class="fd-t"><thead><tr><th>${L('Folio', 'Folio', '番号')}</th><th>${L('Material / servicio', 'Item / service', '品目・サービス')}</th><th>${L('Llegó a Compras', 'Reached Purchasing', '購買到着')}</th><th>${L('Fecha requerida', 'Required date', '希望受領日')}</th><th>PO</th><th>${L('Estatus', 'Status', 'ステータス')}</th><th class="n">${L('Días', 'Days', '日数')}</th><th>${L('Causa', 'Cause', '原因')}</th><th></th></tr></thead><tbody>
        ${pend.length ? pend.slice(0, 40).map(x => { const r = x.r, col = (PO_ST.find(s2 => s2[0] === x.e.k) || [])[1];
          return `<tr><td><b>${E(r.id)}</b></td><td>${E(typeof tx === 'function' ? tx(r.itemName || r.desc || '') : (r.itemName || r.desc || ''))}<br><small>${E(r.requester || '')} · ${E(r.dept || '')}</small></td><td>${E(x.ini)}</td><td>${E(r.receipt || '—')}</td>
            <td>${r.po ? E(r.po.no) + (r.po.promise ? '<br><small>' + L('promesa ', 'promised ', '約束日 ') + E(r.po.promise) + '</small>' : '') : '—'}</td>
            <td><span class="fd-st" style="background:${col}1f;color:${col}">${E(stN(x.e.k))}</span></td>
            <td class="n">${x.e.d ? '+' + x.e.d : (x.e.faltan != null ? L('faltan ', '', 'あと') + x.e.faltan + L('', ' left', '日') : '—')}</td>
            <td>${E(causaN((r.late && r.late.cat) || x.a.cat))}<br><small>${E((r.late && r.late.note) || x.a.det)}</small></td><td class="fd-ac">${accionesPO(x)}</td></tr>`; }).join('')
          : `<tr><td colspan="9" class="fd-empty">${L('Nada pendiente.', 'Nothing pending.', '未完了はありません。')}</td></tr>`}</tbody></table></div>`;
  }
  function tarjetaDes(accionesPO) {
    const man = esTodo(), yo = miComprador();
    if (!man && !(esComprador() && yo)) return '';
    const base = baseDes(!man);
    const tit = `<div class="card-h"><div><h2>${man ? L('Desempeño del equipo de Compras', 'Purchasing team performance', '購買チームの実績') : L('Mi desempeño en Compras', 'My Purchasing performance', '購買での私の実績')}</h2>
      <p class="sub">${L('Solicitudes que llegaron a Compras en ', 'Requests that reached Purchasing in ', '購買に到着した依頼：')}${FD.year}. ${L('Cada una cuenta para el comprador asignado a mano; si no, para quien la trabajó (Benchmark, cotización o PO); si nadie la ha tomado, para el comprador de su área.', 'Each one counts for the buyer assigned by hand; otherwise for whoever worked on it (Benchmark, quotation or PO); if nobody has taken it, for the buyer of its area.', '手動で割り当てた担当者、なければ担当した購買担当者（ベンチマーク・見積・PO）、未着手の場合は部署の担当者に計上します。')}</p></div>${leyendaSt()}</div>`;
    if (!man) return `<div class="card card-b" id="fd-des">${tit}${detalleDes(base.filter(x => x.cb.b && x.cb.b.k === yo.k), yo.name, accionesPO, false)}</div>`;
    if (FD.buyer != null && FD.buyer !== '__team') {
      const b = LISTA_B().find(x => x.k === FD.buyer);
      const l = base.filter(x => FD.buyer === '' ? false : (FD.buyer === '__none' ? !x.cb.b : (x.cb.b && x.cb.b.k === FD.buyer)));
      return `<div class="card card-b" id="fd-des">${tit}${detalleDes(l, FD.buyer === '__none' ? L('Sin comprador asignado', 'No buyer assigned', '担当者未割当') : (b ? b.name : FD.buyer), accionesPO, true)}</div>`;
    }
    const g = new Map(); LISTA_B().filter(b => !b.adm).forEach(b => g.set(b.k, { b, l: [] }));
    base.forEach(x => { const k = x.cb.b ? x.cb.b.k : '__none'; if (!g.has(k)) g.set(k, { b: x.cb.b, l: [] }); g.get(k).l.push(x); });
    const filas = [...g.entries()].map(([k, o]) => [k, o, stats(o.l)]).filter(([k, o, s]) => s.n || (o.b && !o.b.adm))
      .sort((a, b) => (a[0] === '__none') - (b[0] === '__none') || b[2].late - a[2].late || b[2].risk - a[2].risk || b[2].open - a[2].open);
    const tot = stats(base);
    return `<div class="card card-b" id="fd-des">${tit}${kpisDes(tot)}
      <h3 class="fd-h3">${L('Por comprador', 'By buyer', '購買担当者別')}</h3>
      <div class="fd-tw"><table class="fd-t"><thead><tr><th>${L('Comprador', 'Buyer', '購買担当者')}</th><th>${L('Estatus', 'Status', 'ステータス')}</th><th class="n">${L('Solicitudes', 'Requests', '依頼')}</th><th class="n">${L('Abiertas', 'Open', '未完了')}</th><th class="n">${L('En riesgo', 'At risk', 'リスク')}</th><th class="n">${L('Atrasadas', 'Delayed', '遅延')}</th><th class="n">${L('A tiempo', 'On time', '遵守率')}</th><th class="n">${L('Días en Compras', 'Days in Purchasing', '購買日数')}</th><th>${L('Causa principal', 'Main cause', '主な原因')}</th><th></th></tr></thead><tbody>
        ${filas.length ? filas.map(([k, o, s]) => `<tr class="fd-rk" data-fdbuy="${E(k)}"><td><b>${E(k === '__none' ? L('Sin comprador asignado', 'No buyer assigned', '担当者未割当') : o.b.name)}</b></td><td>${barraApilada(s.cnt, s.n)}</td><td class="n">${s.n}</td><td class="n">${s.open}</td>
          <td class="n" style="${s.risk ? 'color:#D97706;font-weight:700' : ''}">${s.risk}</td><td class="n" style="${s.late ? 'color:#DC2626;font-weight:700' : ''}">${s.late}</td>
          <td class="n" style="color:${pctCol(s.pct)};font-weight:700">${pctTxt(s.pct)}</td><td class="n">${diasTxt(s.dAvg)}</td><td>${s.top ? E(causaN(s.top)) + ' · ' + s.cc[s.top] : '—'}</td>
          <td><button type="button" class="btn sm" data-fdbuy="${E(k)}">${L('Ver detalle', 'Details', '詳細')}</button></td></tr>`).join('')
          : `<tr><td colspan="10" class="fd-empty">${L('Sin solicitudes en este filtro.', 'No requests in this filter.', 'この条件の依頼はありません。')}</td></tr>`}
      </tbody></table></div>
      <p class="sub" style="margin-top:10px">${L('Cumplimiento a tiempo = entregadas a tiempo ÷ entregadas. Días en Compras = de la llegada a Compras a la emisión de la PO. Haga clic en un comprador para ver sus áreas, usuarios y pendientes.', 'On-time delivery = delivered on time ÷ delivered. Days in Purchasing = from arrival in Purchasing to PO issue. Click a buyer to see their areas, users and pending items.', '納期遵守率＝期限内納品÷納品。購買日数＝購買到着からPO発行まで。担当者をクリックすると部署・依頼者・未完了を表示します。')}</p></div>`;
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
    /* órdenes de compra */
    const po = d.filas.map(x => Object.assign({}, x, { e: poEstado(x.r), a: etapaAuto(x.r) }));
    const pcnt = {}, pcc = {}; po.forEach(x => { pcnt[x.e.k] = (pcnt[x.e.k] || 0) + 1; if (conAtraso(x.e.k)) { const k = (x.r.late && x.r.late.cat) || x.a.cat; pcc[k] = (pcc[k] || 0) + 1; } });
    const pAt = po.filter(x => FD.pst ? x.e.k === FD.pst : conAtraso(x.e.k)).sort((a, b) => b.e.d - a.e.d || (a.e.faltan || 0) - (b.e.faltan || 0));
    const compras = esCompras();
    const accionesPO = x => { const r = x.r, b = [];
      if (compras && (x.fin || r.po)) b.push(`<button type="button" class="btn sm ${r.po ? '' : 'pri'}" data-fdpo="${E(r.id)}">${r.po ? L('Editar PO', 'Edit PO', 'PO編集') : L('Registrar PO', 'Record PO', 'PO登録')}</button>`);
      if (r.po && !(r.recv && r.recv.date) && (compras || esSolicitante(r))) b.push(`<button type="button" class="btn sm" data-fdrec="${E(r.id)}">${L('Marcar recibido', 'Mark received', '受領登録')}</button>`);
      if (conAtraso(x.e.k) && (compras || esSolicitante(r))) b.push(`<button type="button" class="btn sm" data-fdwhy="${E(r.id)}">${L('Motivo', 'Reason', '理由')}</button>`);
      return b.join(' '); };
    const tarjetaPO = `<div class="card card-b" id="fd-po"><div class="card-h"><div><h2>${L('Estatus de órdenes de compra', 'Purchase order status', '発注書のステータス')}</h2>
        <p class="sub">${L('Contra la fecha requerida de recepción de cada solicitud. Haga clic en un estatus para ver sus solicitudes.', 'Against the required receipt date of each request. Click a status to see its requests.', '各依頼の希望受領日と比較。ステータスをクリックすると一覧を表示します。')}</p></div>
        ${FD.pst ? `<button type="button" class="btn sm" data-fdps="">${L('Ver atrasos y riesgos', 'Show delays and risks', '遅延・リスクを表示')}</button>` : ''}</div>
      <div class="fd-2">
        <div><h3 class="fd-h3">${L('Estatus', 'Status', 'ステータス')} · ${po.length}</h3>${grafEstatus(pcnt, po.length)}</div>
        <div><h3 class="fd-h3">${L('Causas del atraso', 'Causes of delay', '遅延の原因')}</h3>${grafCausas(pcc)}<p class="sub" style="margin-top:6px">${L('Incluye atrasadas, en riesgo y entregadas con atraso. Si se indicó un motivo, cuenta ese; si no, la etapa donde se detuvo.', 'Includes delayed, at-risk and delivered-late orders. If a reason was given it counts that; otherwise the stage where it stopped.', '遅延中・リスクあり・遅れて納品を含みます。理由が登録されていればそれを、なければ停止した段階を集計します。')}</p></div>
      </div>
      <div class="fd-tw"><table class="fd-t"><thead><tr><th>${L('Folio', 'Folio', '番号')}</th><th>${L('Material / servicio', 'Item / service', '品目・サービス')}</th><th>${L('Fecha requerida', 'Required date', '希望受領日')}</th><th>PO</th><th>${L('Promesa', 'Promised', '約束日')}</th><th>${L('Estatus', 'Status', 'ステータス')}</th><th class="n">${L('Días', 'Days', '日数')}</th><th>${L('Causa', 'Cause', '原因')}</th><th></th></tr></thead><tbody>
      ${pAt.length ? pAt.slice(0, 60).map(x => { const r = x.r, col = (PO_ST.find(s => s[0] === x.e.k) || [])[1];
        return `<tr><td><b>${E(r.id)}</b></td><td>${E(typeof tx === 'function' ? tx(r.itemName || r.desc || '') : (r.itemName || r.desc || ''))}<br><small>${E(r.requester || '')} · ${E(r.dept || '')}</small></td><td>${E(r.receipt || '—')}</td>
          <td>${r.po ? E(r.po.no) + '<br><small>' + E(r.po.issued || '') + '</small>' : '—'}</td><td>${r.po && r.po.promise ? E(r.po.promise) : '—'}</td>
          <td><span class="fd-st" style="background:${col}1f;color:${col}">${E(stN(x.e.k))}</span>${r.recv && r.recv.date ? '<br><small>' + L('Recibido ', 'Received ', '受領 ') + E(r.recv.date) + '</small>' : ''}</td>
          <td class="n">${x.e.d ? '+' + x.e.d : (x.e.faltan != null ? L('faltan ', '', 'あと') + x.e.faltan + L('', ' left', '日') : '—')}</td>
          <td>${r.late && r.late.cat ? '<b>' + E(causaN(r.late.cat)) + '</b>' + (r.late.note ? '<br><small>' + E(r.late.note) + '</small>' : '') + '<br><small>' + E(x.a.det) + '</small>' : E(causaN(x.a.cat)) + '<br><small>' + E(x.a.det) + '</small>'}</td>
          <td class="fd-ac">${accionesPO(x)}</td></tr>`; }).join('') : `<tr><td colspan="9" class="fd-empty">${FD.pst ? L('No hay solicitudes con este estatus.', 'No requests with this status.', 'このステータスの依頼はありません。') : L('Sin atrasos ni riesgos.', 'No delays or risks.', '遅延・リスクはありません。')}</td></tr>`}
      </tbody></table></div>
      <p class="sub" style="margin-top:10px">${L('Compras registra la PO al terminar el proceso; el solicitante o Compras marcan «Recibido» cuando llega el material o servicio.', 'Purchasing records the PO when the process is completed; the requester or Purchasing marks «Received» when the item or service arrives.', '購買はプロセス完了時にPOを登録し、依頼者または購買が納品時に「受領」を登録します。')}</p></div>`;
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
      ${tarjetaPO}
      ${tarjetaDes(accionesPO)}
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

  /* ---------- PO, recepción y motivo del atraso ---------- */
  function modal(titulo, cuerpo, idGuardar, tipo) {
    cerrar();
    const ov = document.createElement('div'); ov.id = 'fd-ov';
    ov.innerHTML = `<div class="fd-m" role="dialog" aria-modal="true" style="width:min(620px,100%)"><div class="fd-mh"><b>${titulo}</b><button type="button" data-fdc="1" aria-label="×">×</button></div>
      <div class="fd-mb">${cuerpo}<div class="fd-err" id="fd-err"></div></div>
      <div class="fd-mf"><button type="button" class="btn" data-fdc="1">${L('Cancelar', 'Cancel', 'キャンセル')}</button><button type="button" class="btn pri" data-fdok="${E(tipo)}" data-id="${E(idGuardar)}">${L('Guardar', 'Save', '保存')}</button></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-fdc]')) cerrar(); });
  }
  function formPO(r) {
    const p = r.po || {}, c = cotizado(r);
    modal(L('Orden de compra', 'Purchase order', '発注書') + ' · ' + E(r.id), `<p class="sub">${E(r.itemName || r.desc || '')} · ${L('Fecha requerida de recepción: ', 'Required receipt date: ', '希望受領日：')}<b>${E(r.receipt || '—')}</b></p>
      <div class="fd-g">
        <label>${L('Núm. de PO', 'PO no.', 'PO番号')} *<input class="in" id="fd-pono" value="${E(p.no || '')}"></label>
        <label>${L('Proveedor', 'Supplier', '仕入先')}<input class="in" id="fd-posup" value="${E(p.sup || c.sup || '')}"></label>
        <label>${L('Fecha de emisión', 'Issue date', '発行日')} *<input class="in" type="date" id="fd-poiss" value="${E(p.issued || hoyISO())}"></label>
        <label>${L('Fecha promesa del proveedor', 'Supplier promised date', '仕入先の約束日')} *<input class="in" type="date" id="fd-poprom" value="${E(p.promise || '')}"></label>
      </div>`, r.id, 'po');
  }
  function formRec(r) {
    const v = r.recv || {};
    modal(L('Recepción', 'Receipt', '受領') + ' · ' + E(r.id), `<p class="sub">PO ${E((r.po && r.po.no) || '')} · ${L('Fecha requerida: ', 'Required date: ', '希望日：')}<b>${E(r.receipt || '—')}</b></p>
      <div class="fd-g"><label>${L('Fecha en que se recibió', 'Date received', '受領日')} *<input class="in" type="date" id="fd-recd" value="${E(v.date || hoyISO())}"></label>
        <label>${L('Comentario', 'Comment', 'コメント')}<input class="in" id="fd-recn" value="${E(v.note || '')}"></label></div>`, r.id, 'rec');
  }
  function formWhy(r) {
    const w = r.late || {}, a = etapaAuto(r);
    modal(L('Motivo del atraso', 'Reason for the delay', '遅延の理由') + ' · ' + E(r.id), `<p class="sub">${L('Etapa detectada: ', 'Detected stage: ', '検出された段階：')}<b>${E(causaN(a.cat))}</b> · ${E(a.det)}</p>
      <div class="fd-g"><label>${L('Motivo', 'Reason', '理由')} *<select class="in" id="fd-whyc">${CAUSAS.map(c => `<option value="${c[0]}" ${(w.cat || a.cat) === c[0] ? 'selected' : ''}>${E(c[2]())}</option>`).join('')}</select></label>
        <label>${L('Detalle', 'Detail', '詳細')}<input class="in" id="fd-whyn" value="${E(w.note || '')}" placeholder="${E(L('Ej. el proveedor no tiene existencia', 'E.g. the supplier is out of stock', '例：仕入先の在庫切れ'))}"></label></div>`, r.id, 'why');
  }
  function guardarExtra(tipo, id) {
    const r = (S.reqs || []).find(x => x.id === id); if (!r) return;
    const val = k => ((document.getElementById(k) || {}).value || '').trim(), err = document.getElementById('fd-err'), quien = { by: me().name, at: new Date().toISOString() };
    const hist = txt => { try { (r.history = r.history || []).push({ at: new Date().toISOString().slice(0, 16).replace('T', ' '), by: me().name, what: txt }); } catch (e) { } };
    if (tipo === 'po') {
      if (!esCompras()) return;
      const no = val('fd-pono'), iss = val('fd-poiss'), prom = val('fd-poprom');
      if (!no) { err.textContent = L('Escriba el número de PO.', 'Enter the PO number.', 'PO番号を入力してください。'); return; }
      if (!FECHA.test(iss) || !FECHA.test(prom)) { err.textContent = L('Indique la fecha de emisión y la fecha promesa.', 'Enter the issue and promised dates.', '発行日と約束日を入力してください。'); return; }
      r.po = Object.assign({}, r.po || {}, { no, sup: val('fd-posup'), issued: iss, promise: prom }, quien); hist('PO ' + no + ' · promesa ' + prom);
    } else if (tipo === 'rec') {
      if (!(esCompras() || esSolicitante(r))) return;
      const dt = val('fd-recd'); if (!FECHA.test(dt)) { err.textContent = L('Indique la fecha de recepción.', 'Enter the receipt date.', '受領日を入力してください。'); return; }
      r.recv = Object.assign({ date: dt, note: val('fd-recn') }, quien); hist('Recibido ' + dt);
    } else if (tipo === 'why') {
      if (!(esCompras() || esSolicitante(r))) return;
      r.late = Object.assign({ cat: val('fd-whyc'), note: val('fd-whyn') }, quien); hist('Motivo del atraso: ' + val('fd-whyc') + (val('fd-whyn') ? ' · ' + val('fd-whyn') : ''));
    }
    save(); cerrar();
    try { toast(L('Guardado', 'Saved', '保存しました')); } catch (e) { }
    render();
  }

  /* ---------- exportar ---------- */
  function csv() {
    const d = datos(), H = ['Folio', 'RFQ', 'Fecha', 'Departamento', 'Budget', 'Tipo', 'Material', 'Proveedor', 'Monto cotizado', 'Moneda', 'Estado', 'Mes de pago', 'Monto pagado', 'Moneda pago', 'Pagado US$', 'Factura', 'Cotización', 'Benchmark', 'Ringi', 'Registró',
      'Fecha requerida', 'PO', 'Emisión PO', 'Promesa', 'Recibido', 'Estatus PO', 'Días de atraso', 'Causa', 'Detalle', 'Comprador', 'Llegó a Compras', 'Días en Compras'];
    const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    const rows = d.filas.map(x => { const p = x.p || {}; return [x.r.id, (x.r.rfq && x.r.rfq.rfqNo) || '', x.f, x.r.dept, x.r.budgetId, x.t === 'I' ? 'Inversión' : 'Gasto', x.r.itemName || x.r.desc || '', p.sup || x.c.sup || '', x.c.amt, x.c.cur, estado(x)[1], p.month || '', p.amt || '', p.cur || '', p.usd || '', p.invoice || '', p.quote || '', p.bm || '', p.ringi || '', p.by || '',
      x.r.receipt || '', (x.r.po && x.r.po.no) || '', (x.r.po && x.r.po.issued) || '', (x.r.po && x.r.po.promise) || '', (x.r.recv && x.r.recv.date) || '', stN(poEstado(x.r).k), poEstado(x.r).d || '',
      causaN((x.r.late && x.r.late.cat) || etapaAuto(x.r).cat), (x.r.late && x.r.late.note) || etapaAuto(x.r).det,
      (compradorDe(x.r).b || {}).name || '', llegoCompras(x.r) || '', diasCompras(x.r, llegoCompras(x.r)) == null ? '' : diasCompras(x.r, llegoCompras(x.r))].map(q).join(','); });
    const blob = new Blob(['\ufeff' + [H.map(q).join(',')].concat(rows).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gastos-inversiones-' + (FD.dept || 'todos') + '-' + FD.year + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    if (S.tab !== 'fdash' && !e.target.closest('#fd-ov')) return;
    const t = e.target.closest('[data-fdpo],[data-fdrec],[data-fdwhy],[data-fdt],[data-fdm],[data-fdpay],[data-fdver],[data-fdsave],[data-fdx],[data-fdps],[data-fdok],[data-fddpor],[data-fdbuy]'); if (!t) return;
    if (t.dataset.fdps != null) { FD.pst = t.dataset.fdps; render(); return; }
    if (t.dataset.fddpor) { FD.dpor = t.dataset.fddpor; render(); return; }
    if (t.dataset.fdbuy != null) { if (!esTodo()) return; FD.buyer = t.dataset.fdbuy || null; render(); setTimeout(() => { const c = document.getElementById('fd-des'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 30); return; }
    if (t.dataset.fdpo || t.dataset.fdrec || t.dataset.fdwhy) { const r = S.reqs.find(x => x.id === (t.dataset.fdpo || t.dataset.fdrec || t.dataset.fdwhy)); if (!r) return; if (t.dataset.fdpo) { if (esCompras()) formPO(r); } else if (t.dataset.fdrec) formRec(r); else formWhy(r); return; }
    if (t.dataset.fdok) { guardarExtra(t.dataset.fdok, t.dataset.id); return; }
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
  .fd-2{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:6px}
  .fd-h3{font-size:.85rem;margin:0 0 8px;color:#334155}
  .fd-hb{display:flex;flex-direction:column;gap:6px}
  .fd-hr{display:grid;grid-template-columns:minmax(120px,190px) 1fr 34px 38px;gap:8px;align-items:center;font-size:.82rem;border:0;background:none;padding:4px 6px;border-radius:8px;text-align:left;color:inherit;font-family:inherit}
  button.fd-hr{cursor:pointer}button.fd-hr:hover,.fd-hr.on{background:#EFF6FF}
  .fd-hl{display:flex;align-items:center;gap:6px}.fd-hl i{width:10px;height:10px;border-radius:3px;flex:none}
  .fd-hbar{height:12px;background:#F1F5F9;border-radius:6px;overflow:hidden}.fd-hbar i{display:block;height:100%;border-radius:6px}
  .fd-hr b{text-align:right}.fd-hr small{color:#64748B;text-align:right}
  .fd-ac{white-space:nowrap}.fd-ac .btn{margin:0 0 4px}
  .fd-dks{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:4px 0 16px}
  .fd-dk{border:1px solid var(--border,#E2E8F0);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;background:var(--card,#fff)}
  .fd-dk span{font-size:11.5px;color:var(--muted,#64748B);font-weight:600}.fd-dk b{font-size:22px;line-height:1.2}.fd-dk small{font-size:11px;color:var(--muted,#64748B)}
  .fd-sb{display:flex;height:12px;min-width:140px;border-radius:6px;overflow:hidden;background:#E2E8F0}.fd-sb i{display:block;height:100%}
  #fd-des .fd-t td:nth-child(3),#fd-des .fd-t td:nth-child(4),#fd-des .fd-t td:nth-child(5){white-space:nowrap}
  .fd-rk{cursor:pointer}.fd-rk:hover td{background:var(--wash,#F8FAFC)}
  .fd-dh{display:flex;align-items:center;gap:12px;margin:0 0 12px;font-size:15px}
  .fd-dh2{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 0 8px;flex-wrap:wrap}.fd-dh2 .fd-h3{margin:0}
  .fd-t td:first-child,#fd-po .fd-t td:nth-child(3),#fd-po .fd-t td:nth-child(4),#fd-po .fd-t td:nth-child(5){white-space:nowrap}
  @media (max-width:760px){.fd-tbs,.fd-g,.fd-2{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
})();
