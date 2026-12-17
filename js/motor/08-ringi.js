/* KTMEX Compras V3.0 · Ringi con formato oficial */

/* --- antes runtime-19.js --- */
(function(){
  const EX=window.__kxEx; if(!EX) return;
  const A=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  let CUR={}, DEPTN='', STATE={ringiImages:{}};
  function fieldValue(id){ return CUR[id]==null?'':String(CUR[id]).trim(); }
  function isoParts(iso){ if(!iso) return null; var p=iso.split('-'); return p.length===3?{y:+p[0],m:+p[1],d:+p[2]}:null; }
  function isoDate(iso){ var p=isoParts(iso); return p?new Date(p.y,p.m-1,p.d):null; }
  function numOf(id){ var n=parseFloat(fieldValue(id)); return isNaN(n)?null:n; }
  function ringiDept(){ return {name:DEPTN}; }
  function splitToLines(text,maxPx,maxLines){ var c=splitToLines.ctx||(splitToLines.ctx=document.createElement('canvas').getContext('2d')); c.font='14.67px KTArial, Arial, sans-serif'; var out=[];
    String(text||'').replace(/\r/g,'').split('\n').forEach(function(par){ var words=par.split(/\s+/).filter(Boolean), line=''; if(!words.length) return; words.forEach(function(w){ var t2=line?line+' '+w:w; if(c.measureText(t2).width>maxPx&&line){ out.push(line); line=w; } else line=t2; }); out.push(line); });
    if(out.length>maxLines){ var head=out.slice(0,maxLines-1); head.push(out.slice(maxLines-1).join(' ')); out=head; } return out; }
  const pad2=n=>String(n).padStart(2,'0'), fmtDT=d=>pad2(d.getMonth()+1)+'/'+pad2(d.getDate())+'/'+d.getFullYear()+' '+pad2(d.getHours())+':'+pad2(d.getMinutes());
  /* ===== portado del formulario oficial (misma geometría y formato) ===== */
/* ---------------- Gantt (section 6) drawn from the activities ---------------- */
  var GANTT_COLORS = ["#12A52B","#F4B223","#DC3A3A","#7C8AA5","#2F6FED"];
  function ringiScheduleRows(){
    var rows = [];
    for(var i=1;i<=5;i++){
      var nm = fieldValue("rgSch"+i+"Name"), s = isoDate(fieldValue("rgSch"+i+"Start")), e = isoDate(fieldValue("rgSch"+i+"End"));
      if(nm && s){ if(!e || e < s) e = s; rows.push({ name: nm, s: s, e: e, i: i }); }
    }
    /* orden ascendente por fecha de inicio (escalera de arriba-izquierda a abajo-derecha) */
    rows.sort(function(a, b){ return (+a.s - +b.s) || (+a.e - +b.e) || (a.i - b.i); });
    return rows;
  }
  function ringiGantt(W, H){
    var rows = ringiScheduleRows(); if(!rows.length) return null;
    var k = 3, c = document.createElement("canvas"); c.width = Math.round(W*k); c.height = Math.round(H*k);
    var g = c.getContext("2d"); g.scale(k, k);
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
    var DAY = 86400000, MES = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
    var tmin = Math.min.apply(null, rows.map(function(r){ return +r.s; })), tmax = Math.max.apply(null, rows.map(function(r){ return +r.e; })) + DAY;
    var pad = Math.max(DAY, (tmax - tmin) * 0.03), t0 = tmin - pad, t1 = tmax + pad, span = (t1 - t0) / DAY;
    var font = function(px, b){ return (b ? "700 " : "400 ") + px + "px KTArial, Arial, sans-serif"; };
    var fmt = function(d){ return String(d.getDate()).padStart(2,"0") + " " + MES[d.getMonth()].charAt(0) + MES[d.getMonth()].slice(1).toLowerCase(); };
    /* encabezado */
    g.textBaseline = "middle"; g.fillStyle = "#1B2A4A"; g.font = font(9.5, true);
    g.fillText((fieldValue("rgSubject") || "Cronograma").slice(0, 70).toUpperCase(), 8, 11);
    var r0 = new Date(tmin), r1 = new Date(tmax - DAY), rangeTxt = fmt(r0) + " – " + fmt(r1) + " " + r1.getFullYear();
    g.font = font(7.5, false); g.fillStyle = "#6B7280"; g.fillText(rangeTxt, W - 8 - g.measureText(rangeTxt).width, 11);
    var labelW = Math.min(140, W * 0.26), x0 = 8 + labelW, x1 = W - 10, top = 40, bottom = H - 8, rowH = (bottom - top) / rows.length;
    var X = function(t){ return x0 + (t - t0) / (t1 - t0) * (x1 - x0); };
    /* franja de meses + rejilla */
    var hy = 20, hh = 14; g.fillStyle = "#F3F5F9"; g.fillRect(x0, hy, x1 - x0, hh);
    var m = new Date(t0); m.setDate(1); m.setHours(0,0,0,0); if(+m < t0) m.setMonth(m.getMonth() + 1);
    var months = []; for(var mm = new Date(m); +mm < t1; mm.setMonth(mm.getMonth() + 1)) months.push(new Date(mm));
    g.strokeStyle = "#E3E7EE"; g.lineWidth = 0.6;
    months.forEach(function(d, n){
      var xa = X(+d), nx = months[n+1] ? X(+months[n+1]) : x1; g.beginPath(); g.moveTo(xa, hy); g.lineTo(xa, bottom); g.stroke();
      g.fillStyle = "#475569"; g.font = font(7, true); var lb = MES[d.getMonth()] + (d.getMonth() === 0 || n === 0 ? " " + d.getFullYear() : ""); if(g.measureText(lb).width < nx - xa) g.fillText(lb, xa + 4, hy + hh/2 + 0.5);
    });
    if(!months.length){ g.fillStyle = "#475569"; g.font = font(7, true); g.fillText(MES[new Date(tmin).getMonth()] + " " + new Date(tmin).getFullYear(), x0 + 4, hy + hh/2 + 0.5); }
    if(span <= 70){ var step = span <= 21 ? 1 : 7; g.strokeStyle = "#EEF0F4"; for(var t = tmin - (tmin % DAY); t <= t1; t += step * DAY){ if(t < t0) continue; var xx = X(t); g.beginPath(); g.moveTo(xx, hy + hh); g.lineTo(xx, bottom); g.stroke(); } }
    /* filas */
    var centers = [];
    rows.forEach(function(r, i){
      var y = top + rowH * i, cy = y + rowH/2; centers.push(cy);
      if(i % 2 === 0){ g.fillStyle = "#FAFBFD"; g.fillRect(8, y, x1 - 8, rowH); }
    });
    g.strokeStyle = "#E3E7EE"; g.lineWidth = 0.6; g.beginPath(); g.moveTo(8, top); g.lineTo(x1, top); g.stroke();
    rows.forEach(function(r, i){
      var cy = centers[i], col = GANTT_COLORS[i % GANTT_COLORS.length];
      g.fillStyle = "#1B2A4A"; g.font = font(8, true);
      var nm = (i+1) + ". " + r.name; while(g.measureText(nm).width > labelW - 8 && nm.length > 4) nm = nm.slice(0, -2) + "…";
      g.fillText(nm, 10, cy);
      var bx = X(+r.s), bw = Math.max(6, X(+r.e + DAY) - bx), bh = Math.min(15, rowH*0.58);
      g.save(); g.shadowColor = "rgba(15,23,42,.18)"; g.shadowBlur = 2; g.shadowOffsetY = 1; g.fillStyle = col;
      g.beginPath(); if(g.roundRect) g.roundRect(bx, cy - bh/2, bw, bh, 3); else g.rect(bx, cy - bh/2, bw, bh); g.fill(); g.restore();
      var dl = fmt(r.s) + " → " + fmt(r.e); g.font = font(6.5, true);
      var inTxt = col === "#F4B223" ? "#1B2A4A" : "#FFFFFF", both = r.name + "  ·  " + dl;
      if(g.measureText(both).width + 8 < bw){ g.fillStyle = inTxt; g.fillText(both, bx + 4, cy + 0.3); }
      else if(g.measureText(dl).width + 6 < bw){ g.fillStyle = inTxt; g.fillText(dl, bx + 4, cy + 0.3); }
      else { g.fillStyle = "#475569"; var lx = bx + bw + 4; if(lx + g.measureText(dl).width > x1) lx = bx - 4 - g.measureText(dl).width; g.fillText(dl, lx, cy + 0.3); }
    });
    /* conectores en escalera: del fin de una actividad al inicio de la siguiente */
    g.strokeStyle = "#94A3B8"; g.lineWidth = 0.8; g.setLineDash([2, 2]);
    for(var q = 0; q < rows.length - 1; q++){
      var ex = X(+rows[q].e + DAY), sx = X(+rows[q+1].s), y1 = centers[q] + Math.min(15, rowH*0.58)/2, y2 = centers[q+1];
      g.beginPath(); g.moveTo(ex, y1); g.lineTo(ex, y2 - 0.1); g.lineTo(Math.max(ex, sx - 1), y2); g.stroke();
    }
    g.setLineDash([]);
    g.strokeStyle = "#D5D9E0"; g.lineWidth = 0.8; g.strokeRect(0.5, 0.5, W-1, H-1);
    return { src: c.toDataURL("image/png"), w: W, h: H };
  }

  /* ---------------- layout of sections 1–6 inside the two pages ---------------- */
  var RG_BLUE = "#DAE3F3";
  function paraRuns(title, body, sz){
    var paras = [{ align:"l", runs:[{ s:title, b:1, sz:sz }], after: 3 }];
    String(body || "").replace(/\r/g, "").split("\n").forEach(function(line){ paras.push({ align:"l", runs:[{ s: line || " ", sz: sz }] }); });
    return paras;
  }
  // biggest size (11 → 7 pt) whose wrapped text fits in maxH
  function fitText(make, w, maxH){
    for(var sz = 11; sz >= 7; sz -= 0.5){
      var sh = { w: w, pad: [8,5,8,5], paras: make(sz) };
      var L = KTDOC.layoutShape(sh);
      if(L.height + 10 <= maxH) return { sz: sz, h: L.height + 10, ok: true };
    }
    var L7 = KTDOC.layoutShape({ w: w, pad: [8,5,8,5], paras: make(7) });
    return { sz: 7, h: L7.height + 10, ok: false };
  }
  function imgOf(k){ var a = (STATE.ringiImages || {})[k]; return (a && a.dataUrl) ? a : null; }
  function containIn(img, x, y, w, h){ var f = KTDOC.fitRect(img.w || 4, img.h || 3, x, y, w, h, 0); return { x:f.x, y:f.y, w:f.w, h:f.h, src: img.dataUrl || img.src }; }
  function ringiLayout(){
    var m1 = KT_MODELS.ringi1, m2 = KT_MODELS.ringi2;
    var X1 = m1.colX, Y1 = m1.rowY, X2 = m2.colX, Y2 = m2.rowY;
    var s1 = { shapes:[], pictures:[] }, s2 = { shapes:[], pictures:[] }, fit = {};
    // ---- HOJA 1 · section 1 (PURPOSE) ----
    var L = X1[1] + 6, R = X1[38] - 6, W = R - L;
    var z1t = Y1[17] + 4, z1b = Y1[35] - 4, z2t = Y1[35] + 4, z2b = Y1[51] - 4;
    var pImg = imgOf("Purpose");
    var mk1 = function(sz){ return paraRuns("１．目的 (PURPOSE)", fieldValue("rgPurpose"), sz); };
    var f1 = fitText(mk1, W, pImg ? (z1b - z1t) * 0.5 : (z1b - z1t));
    var h1 = pImg ? Math.min(f1.h, (z1b - z1t) * 0.5) : (z1b - z1t);
    if(pImg) h1 = Math.max(h1, 46);
    s1.shapes.push({ x:L, y:z1t, w:W, h:h1, fill:null, geom:"rect", pad:[8,5,8,5], paras: mk1(f1.sz) });
    fit.purpose = f1;
    if(pImg){
      var it = z1t + h1 + 6, ih = z1b - it;
      s1.pictures.push(containIn(pImg, L, it, W, ih));
    }
    // ---- HOJA 1 · section 2 (CONTENT) ----
    var cImg = imgOf("Content");
    var cw2 = cImg ? W * 0.58 : W;
    var mk2 = function(sz){ return paraRuns("2. 内容 (CONTENT)", fieldValue("rgContent"), sz); };
    var f2 = fitText(mk2, cw2, z2b - z2t);
    s1.shapes.push({ x:L, y:z2t, w:cw2, h:z2b - z2t, fill:null, geom:"rect", pad:[8,5,8,5], paras: mk2(f2.sz) });
    fit.content = f2;
    if(cImg) s1.pictures.push(containIn(cImg, L + cw2 + 8, z2t, W - cw2 - 8, z2b - z2t));
    // ---- HOJA 2 · section 3 (INVESTMENT PLAN) ----
    var L2 = X2[1] + 6, R2 = X2[38] - 6, W2 = R2 - L2;
    var z3t = Y2[6] + 4, z3b = Y2[28] - 4;
    var vImg = imgOf("Invest"), invTxt = fieldValue("rgInvest");
    var mk3 = function(sz){ return paraRuns("3．投資 (INVESTMENT PLAN)", invTxt, sz); };
    var f3 = fitText(mk3, W2, vImg ? (z3b - z3t) * 0.4 : (z3b - z3t));
    var h3 = vImg ? (invTxt ? Math.min(f3.h, (z3b - z3t) * 0.4) : 24) : (z3b - z3t);
    s2.shapes.push({ x:L2, y:z3t, w:W2, h:h3, fill:null, geom:"rect", pad:[8,5,8,5], paras: mk3(f3.sz) });
    fit.invest = f3;
    if(vImg) s2.pictures.push(containIn(vImg, L2, z3t + h3 + 4, W2, z3b - z3t - h3 - 4));
    // ---- HOJA 2 · sections 4 + 5 ----
    var z4t = Y2[28] + 4, z4b = Y2[35] - 2;
    var mk4 = function(sz){
      return [{ align:"l", runs:[{ s:"4．納期 (LEAD TIME)", b:1, sz:sz }] }].concat(
        String(fieldValue("rgLead")).split("\n").map(function(l){ return { align:"l", runs:[{ s:"      " + (l || " "), sz:sz }] }; }),
        [{ align:"l", runs:[{ s:"5．選定基準 (SELECTED COMPANY CRITERIA)", b:1, sz:sz }] }],
        String(fieldValue("rgCriteria")).split("\n").map(function(l){ return { align:"l", runs:[{ s:"      " + (l || " "), sz:sz }] }; }));
    };
    var f4 = fitText(mk4, W2, z4b - z4t);
    s2.shapes.push({ x:L2, y:z4t, w:W2, h:z4b - z4t, fill:null, geom:"rect", pad:[8,4,8,4], paras: mk4(f4.sz) });
    fit.lead = f4;
    // ---- HOJA 2 · section 6 (SCHEDULE) ----
    var z6t = Y2[36] + 6, z6b = Y2[43] - 8;
    var sImg = imgOf("Schedule");
    if(sImg) s2.pictures.push(containIn(sImg, L2 + 4, z6t, W2 - 8, z6b - z6t));
    else {
      var gt = ringiGantt(W2 - 8, z6b - z6t);
      if(gt) s2.pictures.push({ x:L2 + 4, y:z6t, w:W2 - 8, h:z6b - z6t, src:gt.src });
    }
    return { s1: s1, s2: s2, fit: fit };
  }
  
var RG_BOX = {
    rgPresident:[22,2,26,6], rgTreasurer:[26,2,30,6], rgPurchase:[30,2,34,6], rgGm:[34,2,38,6],
    rgSmgr:[22,7,26,11], rgMgr:[26,7,30,11], rgAmgr:[30,7,34,11], rgPic:[34,7,38,11],
    rgKyPres:[22,13,26,16], rgKySeo:[26,13,30,16], rgKyHead:[30,13,34,16], rgKyGm:[34,13,38,16],
    rgAccFa:[18,54,22,57], rgAccBudget:[22,54,26,57], rgAccAmgr:[26,54,30,57]
  };
  function boxRect(key){ var b = RG_BOX[key], m = KT_MODELS.ringi1; return { x:m.colX[b[0]], y:m.rowY[b[1]], w:m.colX[b[2]] - m.colX[b[0]], h:m.rowY[b[3]] - m.rowY[b[1]] }; }
  
function ringiWrites(){
    var W1 = [], W2 = [];
    function s(W, c, v){ W.push({c:c, t:"s", v:(v==null ? "" : String(v))}); }
    function n(W, c, v){ W.push({c:c, t:"n", v:((v===""||v==null||isNaN(v)) ? "" : Number(v))}); }
    s(W1, "H3", fieldValue("rgSubject"));
    var rd = isoParts(fieldValue("rgReqDate")), ad = isoParts(fieldValue("rgAccDate"));
    n(W1, "I8", rd ? rd.d : ""); n(W1, "L8", rd ? rd.m : ""); n(W1, "P8", rd ? rd.y : "");
    n(W1, "I10", ad ? ad.d : ""); n(W1, "L10", ad ? ad.m : ""); n(W1, "P10", ad ? ad.y : "");
    s(W1, "G11", fieldValue("rgCurrency"));
    n(W1, "J11", numOf("rgAmount"));
    s(W1, "G13", fieldValue("rgBudget"));
    n(W1, "G14", numOf("rgBudgetInitial"));
    n(W1, "G15", numOf("rgBudgetBefore"));
    s(W1, "E17", fieldValue("rgDept"));
    var cls = fieldValue("rgAccClass");
    s(W1, "Q55", cls === "fa" ? "X" : ""); s(W1, "Q56", cls === "exp" ? "X" : ""); s(W1, "Q57", cls === "both" ? "X" : "");
    var cm = splitToLines(fieldValue("rgAccComment"), 150, 3);
    s(W1, "B55", cm[0] || ""); s(W1, "B56", cm[1] || ""); s(W1, "B57", cm[2] || "");
    s(W2, "M3", fieldValue("rgSubject"));
    var d = ringiDept();
    return { w1: W1, w2: W2, deptName: d ? d.name : "" };
  }

  

  /* ===== editor de dibujo (portado del formulario oficial) ===== */
  var RG_IMG_KEYS=['Purpose','Content','Invest','Schedule'];
  const $id=id=>document.getElementById(id);
  const attId=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const ATTDB={put:function(){}};
  const escapeHtml=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function showToast(msg,type){ try{ toast(msg,type==='error'); }catch(e){} }
  function readFiles(files){ return Promise.all([].slice.call(files).map(f=>new Promise(res=>{ const fr=new FileReader(); fr.onload=()=>res({file:f,dataUrl:fr.result}); fr.onerror=()=>res(null); fr.readAsDataURL(f); }))).then(l=>l.filter(Boolean)); }
function normalizeImage(dataUrl){
    return new Promise(function(resolve){
      var im = new Image();
      im.onload = function(){
        var MAX = 8*1024*1024, dim = 2000, q = 0.9, out = null, w = 1, h = 1;
        for(var it = 0; it < 14; it++){
          var k = Math.min(1, dim / Math.max(im.naturalWidth, im.naturalHeight));
          w = Math.max(1, Math.round(im.naturalWidth*k)); h = Math.max(1, Math.round(im.naturalHeight*k));
          var c = document.createElement("canvas"); c.width = w; c.height = h;
          var x = c.getContext("2d"); x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
          out = c.toDataURL("image/jpeg", q);
          if(out.length*0.75 <= MAX) break;
          if(q > 0.55) q -= 0.1; else dim = Math.round(dim*0.8);
        }
        var ob = dataUrl.length*0.75, nb = out.length*0.75;
        if(ob > 1024*1024 && nb < ob*0.8){ try{ showToast("Imagen comprimida automáticamente: " + (ob/1048576).toFixed(1) + " MB → " + (nb/1048576).toFixed(1) + " MB"); }catch(e){} }
        resolve({ dataUrl: out, w: w, h: h });
      };
      im.onerror = function(){ resolve(null); };
      im.src = dataUrl;
    });
  }
  
  const RGC={}; let DZR=null; let C=null;
  function rgState(r){ let c=RGC[r.id]; if(!c){ c=RGC[r.id]={imgs:{},draws:{}}; const D=window.__kxDb; if(D) D.get('rgi:'+r.id).then(v=>{ if(v){ c.imgs=v.imgs||c.imgs; c.draws=v.draws||c.draws; renderRingiImages(); } }).catch(()=>{}); } return c; }
  function persist(){ if(!DZR) return; const c=rgState(DZR), D=window.__kxDb; if(D) D.put('rgi:'+DZR.id,{imgs:c.imgs,draws:c.draws}); }
  function ringiFitIndicators(){}
  function renderRingiImages(){ const r=activeReq(); document.querySelectorAll('.kx-rgt').forEach(el=>{ if(r) el.innerHTML=toolsInner(r); }); if(r&&C){ C.key=''; window.__kxRingiSheet(r); } }
  document.body.insertAdjacentHTML('beforeend',"<div class=\"dz\" id=\"drawEditor\" role=\"dialog\" aria-label=\"Editor de dibujo\"><div class=\"dz-bar\"><button type=\"button\" class=\"wzv-back\" id=\"dzCancel\">← Cancelar</button><div class=\"dz-title\" id=\"dzTitle\">Editor de dibujo</div><div class=\"dz-bar-r\"><button type=\"button\" class=\"wz-icon\" id=\"dzUndo\" title=\"Deshacer (Ctrl+Z)\">↶</button><button type=\"button\" class=\"wz-icon\" id=\"dzRedo\" title=\"Rehacer (Ctrl+Y)\">↷</button><button type=\"button\" class=\"dz-save\" id=\"dzSave\">Guardar en la sección</button></div></div><div class=\"dz-body\"><nav class=\"dz-rail\"><button type=\"button\" class=\"dz-rb\" data-dz-cat=\"select\" title=\"Seleccionar\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 3l7 17 2.5-7.5L21 10z\"/></svg><span>Seleccionar</span></button><button type=\"button\" class=\"dz-rb\" data-dz-cat=\"draw\" title=\"Dibujar\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z\"/></svg><span>Dibujar</span></button><button type=\"button\" class=\"dz-rb\" data-dz-cat=\"text\" title=\"Texto\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 6V4h14v2M12 4v16M9 20h6\"/></svg><span>Texto</span></button><button type=\"button\" class=\"dz-rb\" data-dz-cat=\"shape\" title=\"Formas\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"11\" height=\"11\" rx=\"1.5\"/><circle cx=\"16\" cy=\"16\" r=\"5\"/></svg><span>Formas</span></button><button type=\"button\" class=\"dz-rb\" data-dz-cat=\"image\" title=\"Imágenes\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21\"/></svg><span>Imágenes</span></button></nav><aside class=\"dz-panel\" id=\"dzPanel\" data-cat=\"draw\"><div class=\"dz-props-title\" id=\"dzPropsTitle\">Estilo</div><section class=\"dz-sec\" data-cats=\"select\"><div class=\"dz-h\">SELECCIÓN</div><p class=\"dz-p\">Haz clic en un objeto para moverlo, cambiar su tamaño (esquinas) o editarlo. Supr = borrar · Ctrl+D = duplicar.</p></section><section class=\"dz-sec\" data-cats=\"draw\"><div class=\"dz-h\">DIBUJO A MANO</div><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"pen\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 19l7-7-3-3-7 7-1 4z\"/><path d=\"M16 9l2-2a2 2 0 0 0-3-3l-2 2\"/></svg></span><span class=\"dz-rl\"><b>Pluma</b><i>Trazo fino, como al firmar</i></span></button><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"crayon\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20l3-1 11-11-2-2L5 17z\"/><path d=\"M15 6l3 3\"/><path d=\"M4 20h6\" stroke-dasharray=\"1 2\"/></svg></span><span class=\"dz-rl\"><b>Crayón</b><i>Trazo grueso con textura</i></span></button><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"hl\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 11l4 4-5 5H4v-4z\"/><path d=\"M13 7l4 4 3-3-4-4z\"/><path d=\"M4 21h16\" stroke=\"#facc15\" stroke-width=\"3\"/></svg></span><span class=\"dz-rl\"><b>Marcatextos</b><i>Resalta, deja ver lo de abajo</i></span></button></section><section class=\"dz-sec\" data-cats=\"text\"><div class=\"dz-h\">TEXTO DEL DOCUMENTO</div><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"text\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\" stroke-dasharray=\"3 2\"/><path d=\"M8 9h8M12 9v7\"/></svg></span><span class=\"dz-rl\"><b>Insertar cuadro de texto</b><i>Arrastra sobre el lienzo</i></span></button><div class=\"dz-g\" id=\"dzTextGroup\"><label>Texto</label><textarea id=\"dzText\" rows=\"4\" placeholder=\"Escribe el texto del cuadro…\"></textarea><div class=\"dz-row\"><span class=\"dz-sub\">Tamaño</span><input type=\"number\" id=\"dzFs\" min=\"8\" max=\"160\" value=\"30\"><input type=\"color\" id=\"dzFc\" value=\"#16181D\" title=\"Color del texto\"></div><div class=\"dz-row\"><label class=\"dz-chk\"><input type=\"checkbox\" id=\"dzBold\"> <b>Negrita</b></label><select id=\"dzAlign\"><option value=\"l\">Izquierda</option><option value=\"c\">Centro</option><option value=\"r\">Derecha</option></select></div></div></section><section class=\"dz-sec\" data-cats=\"shape\"><div class=\"dz-h\">FORMAS</div><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"rect\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"6\" width=\"17\" height=\"12\"/></svg></span><span class=\"dz-rl\"><b>Rectángulo</b></span></button><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"round\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"6\" width=\"17\" height=\"12\" rx=\"4\"/></svg></span><span class=\"dz-rl\"><b>Rectángulo redondeado</b></span></button><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"ellipse\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"12\" cy=\"12\" rx=\"9\" ry=\"6.5\"/></svg></span><span class=\"dz-rl\"><b>Elipse</b></span></button><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"line\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20 20 4\"/></svg></span><span class=\"dz-rl\"><b>Línea</b></span></button><button type=\"button\" class=\"dz-rt\" data-dz-tool=\"arrow\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20 19 5M10 5h9v9\"/></svg></span><span class=\"dz-rl\"><b>Flecha</b></span></button><div class=\"dz-g\" id=\"dzFillGroup\"><label>Relleno</label><div class=\"dz-row\"><input type=\"color\" id=\"dzFill\" value=\"#DAE3F3\"><label class=\"dz-chk\"><input type=\"checkbox\" id=\"dzNoFill\"> Sin relleno</label></div></div><div class=\"dz-g\" id=\"dzRadiusGroup\"><label>Redondeo de esquinas</label><input type=\"range\" id=\"dzRadius\" min=\"0\" max=\"80\" step=\"2\" value=\"18\"></div></section><section class=\"dz-sec\" data-cats=\"image\"><div class=\"dz-h\">IMÁGENES</div><label class=\"dz-rt dz-up\"><span class=\"dz-ci\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 16V4M7 9l5-5 5 5\"/><path d=\"M4 20h16\"/></svg></span><span class=\"dz-rl\"><b>Cargar imagen</b><i>Se comprime sola: máx. 8 MB por imagen</i></span><input type=\"file\" id=\"dzImgInput\" accept=\"image/*\" hidden></label></section><section class=\"dz-sec\" data-cats=\"select draw text shape image\"><div class=\"dz-h\">COLOR Y TRAZO</div><div class=\"dz-g\"><div class=\"dz-sws\"><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#111827\" style=\"background:#111827\" aria-label=\"#111827\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#d92d20\" style=\"background:#d92d20\" aria-label=\"#d92d20\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#f97316\" style=\"background:#f97316\" aria-label=\"#f97316\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#facc15\" style=\"background:#facc15\" aria-label=\"#facc15\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#16a34a\" style=\"background:#16a34a\" aria-label=\"#16a34a\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#0ea5e9\" style=\"background:#0ea5e9\" aria-label=\"#0ea5e9\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#1d4ed8\" style=\"background:#1d4ed8\" aria-label=\"#1d4ed8\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#7c3aed\" style=\"background:#7c3aed\" aria-label=\"#7c3aed\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#ec4899\" style=\"background:#ec4899\" aria-label=\"#ec4899\"></button><button type=\"button\" class=\"dz-sw\" data-dz-sw=\"#ffffff\" style=\"background:#ffffff\" aria-label=\"#ffffff\"></button></div><div class=\"dz-row\"><input type=\"color\" id=\"dzStroke\" value=\"#1F5C99\" title=\"Color de línea / trazo\"><label class=\"dz-chk\"><input type=\"checkbox\" id=\"dzNoStroke\"> Sin contorno</label></div><div class=\"dz-row\"><span class=\"dz-sub\">Grosor</span><input type=\"range\" id=\"dzSw\" min=\"0\" max=\"48\" step=\"1\" value=\"3\"></div></div><div class=\"dz-g\"><label>Opacidad</label><input type=\"range\" id=\"dzOp\" min=\"10\" max=\"100\" step=\"5\" value=\"100\"></div></section><section class=\"dz-sec\" data-cats=\"select draw text shape image\"><div class=\"dz-g dz-acts\" id=\"dzSelActions\"><button type=\"button\" id=\"dzDup\">Duplicar</button><button type=\"button\" id=\"dzFront\">Al frente</button><button type=\"button\" id=\"dzBack\">Al fondo</button><button type=\"button\" id=\"dzDel\" class=\"dz-danger\">Eliminar</button></div><div class=\"dz-g\"><button type=\"button\" id=\"dzClear\" class=\"dz-clear\">Vaciar lienzo</button></div></section></aside><div class=\"dz-canvas-wrap\"><svg id=\"dzSvg\" class=\"dz-svg\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 600\"></svg><div class=\"dz-hint\">Elige una herramienta y arrastra sobre el lienzo · Shift = proporción · Supr = borrar · Ctrl+D = duplicar</div></div></div></div>");
  { const stl=document.createElement('style'); stl.textContent="\n.dz{position:fixed;inset:0;z-index:2147483500;background:#E9ECF0;display:none;flex-direction:column;font-family:system-ui,sans-serif}\n.dz.open{display:flex}\n.dz-bar{display:flex;align-items:center;gap:10px;padding:8px 14px;background:#fff;border-bottom:1px solid #DDE1E6}\n.dz-title{flex:1;font-weight:700;font-size:15px;color:#16181D;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.dz-bar-r{display:flex;gap:6px;align-items:center}.dz-bar .wz-icon{font-size:18px}.dz-bar .wz-icon:disabled{opacity:.35}\n.dz-save{background:#2563eb;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer}\n.dz-body{flex:1;display:flex;min-height:0}\n.dz-rail{width:78px;flex:none;background:#1f2a37;display:flex;flex-direction:column;padding:6px 0;overflow:auto}\n.dz-rb{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;border-left:3px solid transparent;background:transparent;color:#cbd5e1;padding:12px 4px;cursor:pointer;font-size:11px;font-weight:600}\n.dz-rb svg{width:24px;height:24px}.dz-rb:hover{background:#2b3746;color:#fff}.dz-rb.on{background:#2563eb;color:#fff;border-left-color:#93c5fd}\n.dz-panel{width:290px;flex:none;background:#fff;border-right:1px solid #DDE1E6;padding:14px 14px 20px;overflow:auto;display:flex;flex-direction:column;gap:6px}\n.dz-props-title{font-weight:800;font-size:13px;letter-spacing:.5px;color:#111827;margin-bottom:2px}\n.dz-sec{display:flex;flex-direction:column;gap:8px;padding:8px 0;border-top:1px solid #EEF0F3}\n.dz-h{font-size:11px;font-weight:800;letter-spacing:.6px;color:#6b7280}\n.dz-p{margin:0;font-size:12.5px;color:#6b7280;line-height:1.4}\n.dz-panel[data-cat=select] .dz-sec:not([data-cats~=select]),.dz-panel[data-cat=draw] .dz-sec:not([data-cats~=draw]),.dz-panel[data-cat=text] .dz-sec:not([data-cats~=text]),.dz-panel[data-cat=shape] .dz-sec:not([data-cats~=shape]),.dz-panel[data-cat=image] .dz-sec:not([data-cats~=image]){display:none}\n.dz-rt{display:flex;align-items:center;gap:12px;border:1px solid transparent;background:transparent;border-radius:12px;padding:6px 8px;cursor:pointer;text-align:left;color:#111827;font:inherit}\n.dz-rt:hover{background:#F3F6FA}.dz-rt.on{background:#E8F0FE;border-color:#93b4f5}\n.dz-ci{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#eef2f7,#dbe3ee);display:grid;place-items:center;flex:none;color:#1f2a37}\n.dz-ci svg{width:22px;height:22px}.dz-rt.on .dz-ci{background:#2563eb;color:#fff}\n.dz-rl{display:flex;flex-direction:column;font-size:13.5px}.dz-rl i{font-style:normal;font-size:11.5px;color:#6b7280;font-weight:400}\n.dz-up{border:1px dashed #93b4f5;background:#F7FAFF}\n.dz-sws{display:flex;gap:6px;flex-wrap:wrap}.dz-sw{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #cbd5e1;cursor:pointer;padding:0}.dz-sw:hover{transform:scale(1.12)}\n.dz-canvas-wrap{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:8px;overflow:auto}\n.dz-svg{width:100%;max-height:calc(100% - 30px);background:#fff;box-shadow:0 4px 24px rgba(17,24,39,.18);border-radius:3px;touch-action:none;user-select:none}\n.dz-hint{font-size:11.5px;color:#8a94a3;text-align:center}\n.dz-g{display:flex;flex-direction:column;gap:6px}.dz-g>label{font-size:11px;font-weight:700;color:#9CA3AF;text-transform:uppercase;letter-spacing:.4px}\n.dz-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.dz-sub{font-size:12px;color:#6B7280}.dz-chk{display:flex;gap:6px;align-items:center;font-size:12.5px;cursor:pointer}\n.dz-g input[type=color]{width:40px;height:30px;border:1px solid #E3E4E2;border-radius:8px;padding:2px;background:#fff;cursor:pointer}\n.dz-g input[type=range]{flex:1;width:100%;accent-color:#2563eb}\n.dz-g textarea,.dz-g select,.dz-g input[type=number]{border:1px solid #E3E4E2;border-radius:8px;padding:7px 9px;font:inherit;font-size:13px}.dz-g input[type=number]{width:70px}\n.dz-acts{display:grid;grid-template-columns:1fr 1fr;gap:6px}\n.dz-acts button,.dz-clear{border:1px solid #E3E4E2;background:#fff;border-radius:8px;padding:8px;font-weight:600;font-size:12.5px;cursor:pointer}.dz-danger{color:#B23A24}.dz-clear{color:#6B7280}\n@media (max-width:820px){.dz-body{flex-direction:column}.dz-rail{width:auto;flex-direction:row;overflow-x:auto}.dz-rb{flex:1;border-left:0;border-bottom:3px solid transparent}.dz-rb.on{border-bottom-color:#93c5fd}.dz-panel{width:auto;max-height:38%;border-right:0;border-bottom:1px solid #DDE1E6}}\n"+'.dz-bar .wz-icon{background:#fff;border:1px solid #E3E4E2;border-radius:8px;width:36px;height:36px;cursor:pointer;font-size:18px}.wzv-back{background:none;border:0;cursor:pointer;font-weight:700;color:#0F3357}.rg-img-row{display:flex;gap:10px;align-items:center;margin:6px 0 10px}.rg-img-prev{width:92px;height:62px;border:1px solid #d0d5dd;border-radius:8px;background:#f8fafc;display:grid;place-items:center;overflow:hidden;font-size:11px;color:#64748b;flex:none}.rg-img-prev img{max-width:100%;max-height:100%}.rg-img-btns{display:flex;gap:6px;flex-wrap:wrap}'; document.head.appendChild(stl); }
/* ---------------- 3. drawing editor for the RINGI sections (shapes, text, arrows, images, pen) ---------------- */
  var DZ = { key:null, W:1200, H:600, objs:[], sel:null, tool:"select", hist:[], fut:[], drag:null, dirty:false,
             def:{ fill:"#DAE3F3", nofill:false, stroke:"#1F5C99", nostroke:false, sw:3, op:100, radius:18, fs:30, fc:"#16181D", bold:false, align:"l" } };
  var dzSvg = $id("dzSvg");
  function dzAspect(key){
    var m1 = KT_MODELS.ringi1, m2 = KT_MODELS.ringi2;
    var W1 = m1.colX[38] - m1.colX[1] - 12, W2 = m2.colX[38] - m2.colX[1] - 12;
    if(key === "Purpose") return W1 / ((m1.rowY[35] - m1.rowY[17] - 8) * 0.5);
    if(key === "Content") return (W1*0.42 - 8) / (m1.rowY[51] - m1.rowY[35] - 8);
    if(key === "Invest") return W2 / ((m2.rowY[28] - m2.rowY[6] - 8) * (fieldValue("rgInvest") ? 0.6 : 0.92));
    return (W2 - 8) / (m2.rowY[43] - m2.rowY[36] - 14);
  }
  var DZ_TITLES = { Purpose:"Sección 1 · Purpose", Content:"Sección 2 · Content", Invest:"Sección 3 · Investment plan", Schedule:"Sección 6 · Schedule" };
  function dzId(){ return "o" + Math.random().toString(36).slice(2, 9); }
  function dzSnap(){ return JSON.stringify(DZ.objs); }
  function dzPush(){ DZ.hist.push(dzSnap()); if(DZ.hist.length > 80) DZ.hist.shift(); DZ.fut = []; DZ.dirty = true; }
  /* --- diseño real de la sección: zona de texto (fantasma) + zona de dibujo, a escala --- */
  function dzLayout(key){
    var m1 = KT_MODELS.ringi1, m2 = KT_MODELS.ringi2;
    var W1 = m1.colX[38] - m1.colX[1] - 12, W2 = m2.colX[38] - m2.colX[1] - 12;
    if(key === "Content"){ var uH = m1.rowY[51] - m1.rowY[35] - 8; return { mode:"side", uW:W1*0.42 - 8, uH:uH, tW:W1*0.58, tH:uH, gap:8, id:"rgContent", head:"2. 内容 (CONTENT)" }; }
    if(key === "Purpose"){ var h = (m1.rowY[35] - m1.rowY[17] - 8) * 0.5; return { mode:"top", uW:W1, uH:h, tW:W1, tH:h, gap:6, id:"rgPurpose", head:"１．目的 (PURPOSE)" }; }
    if(key === "Invest"){ var tot = m2.rowY[28] - m2.rowY[6] - 8, hasT = !!fieldValue("rgInvest"), dh = tot * (hasT ? 0.6 : 0.92); return { mode:"top", uW:W2, uH:dh, tW:W2, tH:Math.max(24, tot - dh), gap:4, id:"rgInvest", head:"3．投資 (INVESTMENT PLAN)" }; }
    var a = dzAspect(key); return { mode:"none", uW:a*100, uH:100, tW:0, tH:0, gap:0 };
  }
  function dzFrame(){
    var fr = $id("dzFrame"); if(fr) return fr;
    var wrap = dzSvg.parentNode; fr = document.createElement("div"); fr.id = "dzFrame"; fr.style.cssText = "display:flex;align-items:stretch;justify-content:center;flex:none;max-width:100%";
    var gh = document.createElement("div"); gh.id = "dzGhost"; gh.style.cssText = "box-sizing:border-box;overflow:hidden;background:repeating-linear-gradient(135deg,#f1f5f9,#f1f5f9 10px,#e8edf3 10px,#e8edf3 20px);border:1.5px dashed #94a3b8;color:#64748b;border-radius:3px;flex:none;position:relative";
    wrap.insertBefore(fr, dzSvg); fr.appendChild(gh); fr.appendChild(dzSvg);
    dzSvg.style.flex = "none"; dzSvg.style.maxHeight = "none"; dzSvg.style.boxShadow = "0 0 0 3px #2563eb, 0 6px 24px rgba(17,24,39,.25)"; dzSvg.style.borderRadius = "0"; dzSvg.style.overflow = "hidden";
    return fr;
  }
  function dzFit(){
    var L = dzLayout(DZ.key), fr = dzFrame(), gh = $id("dzGhost"), wrap = dzSvg.parentNode.closest(".dz-canvas-wrap") || dzSvg.parentNode;
    if(!wrap.__dzRO && window.ResizeObserver){ wrap.__dzRO = new ResizeObserver(function(){ if($id("drawEditor").classList.contains("open")){ dzFit(); dzRender(); } }); wrap.__dzRO.observe(wrap); }
    var aw = Math.max(200, wrap.clientWidth - 56), ah = Math.max(120, wrap.clientHeight - 74);
    var totW = L.mode === "side" ? L.tW + L.gap + L.uW : L.uW, totH = L.mode === "top" ? L.tH + L.gap + L.uH : L.uH;
    var sc = Math.max(0.02, Math.min(aw / totW, ah / totH));
    dzSvg.style.width = Math.round(L.uW * sc) + "px"; dzSvg.style.height = Math.round(L.uH * sc) + "px";
    fr.style.flexDirection = L.mode === "top" ? "column" : "row"; fr.style.gap = Math.round(L.gap * sc * 1.5) + "px";
    if(L.mode === "none"){ gh.style.display = "none"; return; }
    gh.style.display = "block"; gh.style.width = Math.round(L.tW * sc) + "px"; gh.style.height = Math.round(L.tH * sc) + "px";
    var fs = Math.max(7, Math.min(15, 14.67 * sc * 1.0));
    gh.style.fontSize = fs + "px"; gh.style.padding = Math.max(3, 8 * sc) + "px";
    var txt = fieldValue(L.id);
    gh.innerHTML = '<div style="font-weight:700;color:#475569;white-space:pre-wrap">' + escapeHtml(L.head) + '</div><div style="white-space:pre-wrap;margin-top:2px;color:#334155">' + escapeHtml(txt) + '</div><div style="position:absolute;right:6px;bottom:4px;font-size:10px;color:#94a3b8">Texto de la sección · se queda aquí</div>';
  }
  function dzClampObj(o){
    var W = DZ.W, H = DZ.H;
    if(o.type === "line" || o.type === "arrow"){ var bx = dzBox(o), sx = bx.x < 0 ? -bx.x : (bx.x + bx.w > W ? W - bx.x - bx.w : 0), sy = bx.y < 0 ? -bx.y : (bx.y + bx.h > H ? H - bx.y - bx.h : 0); o.x1 += sx; o.x2 += sx; o.y1 += sy; o.y2 += sy; return; }
    if(o.type === "pen"){ var b = dzBox(o), dx = b.x < 0 ? -b.x : (b.x + b.w > W ? W - b.x - b.w : 0), dy = b.y < 0 ? -b.y : (b.y + b.h > H ? H - b.y - b.h : 0); if(dx || dy) o.pts = o.pts.map(function(q){ return [q[0]+dx, q[1]+dy]; }); return; }
    o.w = Math.min(o.w, W); o.h = Math.min(o.h, H); o.x = Math.max(0, Math.min(o.x, W - o.w)); o.y = Math.max(0, Math.min(o.y, H - o.h));
  }
  function openDrawEditor(key){
    
    var a = Math.max(0.5, Math.min(5, dzAspect(key)));
    DZ.key = key; DZ.W = 1200; DZ.H = Math.round(1200 / a); DZ.sel = null; DZ.hist = []; DZ.fut = []; DZ.dirty = false; DZ.tool = "select";
    var saved = (STATE.ringiDrawings || {})[key], img = (STATE.ringiImages || {})[key];
    DZ.objs = [];
    if(saved && saved.dataUrl){
      try{ var j = JSON.parse(saved.dataUrl); DZ.objs = j.objs || []; if(j.W){ DZ.W = j.W; DZ.H = j.H; } }catch(e){}
    } else if(img && img.dataUrl){
      var f = KTDOC.fitRect(img.w || 4, img.h || 3, 0, 0, DZ.W, DZ.H, 0);
      DZ.objs.push({ id:dzId(), type:"image", x:f.x, y:f.y, w:f.w, h:f.h, src:img.dataUrl, op:100 });
    }
    $id("dzTitle").textContent = "Editor de dibujo — " + (DZ_TITLES[key] || key);
    dzSvg.setAttribute("viewBox", "0 0 " + DZ.W + " " + DZ.H);
    $id("drawEditor").classList.add("open"); if(window.__kxFrameFull) window.__kxFrameFull(true);
    DZ.objs.forEach(dzClampObj);
    dzSetTool("select"); dzSyncProps(); dzFit(); dzRender();
    setTimeout(function(){ dzFit(); dzRender(); }, 60);
  }
  function closeDrawEditor(){ if(window.__kxFrameFull) window.__kxFrameFull(false); $id("drawEditor").classList.remove("open"); DZ.drag = null; }
  function dzSel(){ return DZ.objs.filter(function(o){ return o.id === DZ.sel; })[0] || null; }
  function dzBox(o){
    if(o.type === "line" || o.type === "arrow") return { x:Math.min(o.x1,o.x2), y:Math.min(o.y1,o.y2), w:Math.abs(o.x2-o.x1), h:Math.abs(o.y2-o.y1) };
    if(o.type === "pen"){ var xs = o.pts.map(function(p){return p[0];}), ys = o.pts.map(function(p){return p[1];}); var x = Math.min.apply(null, xs), y = Math.min.apply(null, ys); return { x:x, y:y, w:Math.max.apply(null, xs)-x, h:Math.max.apply(null, ys)-y }; }
    return { x:o.x, y:o.y, w:o.w, h:o.h };
  }
  function dzFont(o){ return { n:"A", px:o.fs || 30, b:o.bold ? 1 : 0, i:0, u:0, col:o.fc || "#000" }; }
  function dzTextLines(o){
    var f = dzFont(o), maxW = Math.max(10, o.w - 24), out = [];
    String(o.text || "").split("\n").forEach(function(par){
      var words = par.split(/(\s+)/), line = "";
      words.forEach(function(w){
        var t = line + w;
        if(line && KTDOC.measure(t.replace(/\s+$/,""), f) > maxW){ out.push(line.replace(/\s+$/,"")); line = w.replace(/^\s+/,""); }
        else line = t;
      });
      out.push(line.replace(/\s+$/,""));
    });
    return out;
  }
  function dzColor(o, k, none){ return o[none] ? "none" : (o[k] || "none"); }
  function dzArrowHead(o){
    var ang = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), L = Math.max(14, (o.sw || 3) * 4.5), W = L * 0.6;
    var bx = o.x2 - Math.cos(ang)*L, by = o.y2 - Math.sin(ang)*L;
    return [[o.x2, o.y2], [bx + Math.sin(ang)*W, by - Math.cos(ang)*W], [bx - Math.sin(ang)*W, by + Math.cos(ang)*W]];
  }
  function dzObjSVG(o){
    var op = ' opacity="' + ((o.op == null ? 100 : o.op)/100) + '"';
    var st = ' stroke="' + dzColor(o, "stroke", "nostroke") + '" stroke-width="' + (o.nostroke ? 0 : (o.sw || 0)) + '"';
    var fl = ' fill="' + dzColor(o, "fill", "nofill") + '"';
    var s = "";
    if(o.type === "rect" || o.type === "round") s = '<rect x="'+o.x+'" y="'+o.y+'" width="'+Math.max(1,o.w)+'" height="'+Math.max(1,o.h)+'" rx="'+(o.type === "round" ? (o.radius||18) : 0)+'"'+fl+st+'/>';
    else if(o.type === "ellipse") s = '<ellipse cx="'+(o.x+o.w/2)+'" cy="'+(o.y+o.h/2)+'" rx="'+Math.max(1,o.w/2)+'" ry="'+Math.max(1,o.h/2)+'"'+fl+st+'/>';
    else if(o.type === "line" || o.type === "arrow"){
      var ex = o.x2, ey = o.y2;
      if(o.type === "arrow"){ var hd = dzArrowHead(o); ex = (hd[1][0] + hd[2][0])/2; ey = (hd[1][1] + hd[2][1])/2; }
      s = '<line x1="'+o.x1+'" y1="'+o.y1+'" x2="'+ex+'" y2="'+ey+'" stroke="'+(o.stroke||"#000")+'" stroke-width="'+(o.sw||3)+'" stroke-linecap="round"/>';
      if(o.type === "arrow") s += '<polygon points="'+dzArrowHead(o).map(function(p){return p[0]+","+p[1];}).join(" ")+'" fill="'+(o.stroke||"#000")+'"/>';
      s += '<line x1="'+o.x1+'" y1="'+o.y1+'" x2="'+o.x2+'" y2="'+o.y2+'" stroke="transparent" stroke-width="'+Math.max(18,(o.sw||3)+12)+'"/>';
    }
    else if(o.type === "pen") s = '<path d="'+o.pts.map(function(p,i){ return (i?"L":"M")+p[0]+" "+p[1]; }).join(" ")+'" fill="none" stroke="'+(o.stroke||"#000")+'" stroke-width="'+(o.sw||3)+'" stroke-linecap="'+(o.brush==="hl"?"butt":"round")+'" stroke-linejoin="round"'+(o.brush==="hl"?' stroke-opacity=".42" style="mix-blend-mode:multiply"':o.brush==="crayon"?' stroke-opacity=".82" filter="url(#dzCrayon)"':"")+'/>'
             + '<path d="'+o.pts.map(function(p,i){ return (i?"L":"M")+p[0]+" "+p[1]; }).join(" ")+'" fill="none" stroke="transparent" stroke-width="18"/>';
    else if(o.type === "image") s = '<image x="'+o.x+'" y="'+o.y+'" width="'+Math.max(1,o.w)+'" height="'+Math.max(1,o.h)+'" preserveAspectRatio="none" href="'+o.src+'"/>';
    else if(o.type === "text"){
      s = '<rect x="'+o.x+'" y="'+o.y+'" width="'+Math.max(1,o.w)+'" height="'+Math.max(1,o.h)+'" rx="'+(o.radius||0)+'"'+fl+st+'/>';
      var f = dzFont(o), lh = f.px * 1.22, lines = dzTextLines(o);
      var ty = o.y + 12 + f.px * 0.92;
      var anchor = o.align === "c" ? "middle" : o.align === "r" ? "end" : "start";
      var tx = o.align === "c" ? o.x + o.w/2 : o.align === "r" ? o.x + o.w - 12 : o.x + 12;
      s += '<text x="'+tx+'" y="'+ty+'" font-family="KTArial, Arial, sans-serif" font-size="'+f.px+'" font-weight="'+(o.bold?700:400)+'" fill="'+(o.fc||"#000")+'" text-anchor="'+anchor+'" style="white-space:pre">'
         + lines.map(function(l, i){ return '<tspan x="'+tx+'" dy="'+(i ? lh : 0)+'">'+escapeHtml(l || " ")+'</tspan>'; }).join("") + '</text>';
      if(!o.text) s += '<text x="'+(o.x+12)+'" y="'+(o.y+12+f.px)+'" font-family="KTArial, Arial" font-size="'+f.px+'" fill="#9CA3AF">Escribe el texto en el panel →</text>';
    }
    return '<g data-id="'+o.id+'"'+op+' style="cursor:move">' + s + '</g>';
  }
  function dzRender(){
    var k = DZ.W / Math.max(1, dzSvg.clientWidth || DZ.W), hs = 9 * k;
    var h = '<defs><filter id="dzCrayon" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter></defs>' + '<rect x="0" y="0" width="'+DZ.W+'" height="'+DZ.H+'" fill="#FFFFFF" data-bg="1"/>' + DZ.objs.map(dzObjSVG).join("");
    var o = dzSel();
    if(o){
      if(o.type === "line" || o.type === "arrow"){
        h += [["p1",o.x1,o.y1],["p2",o.x2,o.y2]].map(function(p){ return '<circle data-handle="'+p[0]+'" cx="'+p[1]+'" cy="'+p[2]+'" r="'+hs+'" fill="#fff" stroke="#0F3357" stroke-width="'+(2*k)+'" style="cursor:crosshair"/>'; }).join("");
      } else {
        var b = dzBox(o);
        h += '<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" fill="none" stroke="#0F3357" stroke-width="'+(1.5*k)+'" stroke-dasharray="'+(6*k)+' '+(4*k)+'" pointer-events="none"/>';
        h += [["nw",b.x,b.y],["ne",b.x+b.w,b.y],["sw",b.x,b.y+b.h],["se",b.x+b.w,b.y+b.h]].map(function(p){
          return '<rect data-handle="'+p[0]+'" x="'+(p[1]-hs)+'" y="'+(p[2]-hs)+'" width="'+(2*hs)+'" height="'+(2*hs)+'" rx="'+(3*k)+'" fill="#fff" stroke="#0F3357" stroke-width="'+(2*k)+'" style="cursor:'+p[0]+'-resize"/>'; }).join("");
      }
    }
    dzSvg.innerHTML = h;
    $id("dzUndo").disabled = !DZ.hist.length; $id("dzRedo").disabled = !DZ.fut.length;
  }
  var dzRaf = null;
  function dzRenderSoon(){ if(dzRaf) return; dzRaf = requestAnimationFrame(function(){ dzRaf = null; dzRender(); }); }
  function dzPt(e){ var pt = dzSvg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(dzSvg.getScreenCTM().inverse()); return { x:Math.max(0, Math.min(DZ.W, Math.round(p.x))), y:Math.max(0, Math.min(DZ.H, Math.round(p.y))) }; }
  function dzCat(c){ DZ.cat = c; var pn = $id("dzPanel"); if(pn) pn.setAttribute("data-cat", c); Array.prototype.forEach.call(document.querySelectorAll("[data-dz-cat]"), function(b){ b.classList.toggle("on", b.getAttribute("data-dz-cat") === c); }); }
  function dzSetTool(t){
    DZ.tool = t;
    Array.prototype.forEach.call(document.querySelectorAll("[data-dz-tool]"), function(b){ b.classList.toggle("on", b.getAttribute("data-dz-tool") === t); });
    dzSvg.style.cursor = t === "select" ? "default" : "crosshair";
    var c = {pen:"draw", crayon:"draw", hl:"draw", text:"text", rect:"shape", round:"shape", ellipse:"shape", line:"shape", arrow:"shape"}[t]; if(c) dzCat(c);
    if(!dzSel()){ if(!DZ.userCol){ if(t === "hl") DZ.def.stroke = "#facc15"; else if(DZ.def.stroke === "#facc15") DZ.def.stroke = "#1F5C99"; } dzSyncProps(); }
  }
  function dzNew(type, p){
    var d = DZ.def, o = { id:dzId(), type:type, op:d.op };
    if(type === "line" || type === "arrow"){ o.x1 = o.x2 = p.x; o.y1 = o.y2 = p.y; o.stroke = d.nostroke ? "#16181D" : d.stroke; o.sw = Math.max(2, d.sw); return o; }
    if(type === "pen" || type === "crayon" || type === "hl"){ o.type = "pen"; o.brush = type; o.pts = [[p.x, p.y]]; o.stroke = d.nostroke ? "#16181D" : d.stroke; o.sw = type === "crayon" ? Math.max(6, d.sw*3) : type === "hl" ? Math.max(18, d.sw*6) : Math.max(2, d.sw); return o; }
    o.x = p.x; o.y = p.y; o.w = 0; o.h = 0;
    o.fill = d.fill; o.nofill = type === "text" ? true : d.nofill; o.stroke = d.stroke; o.nostroke = type === "text" ? true : d.nostroke; o.sw = d.sw; o.radius = type === "round" ? d.radius : (type === "text" ? 8 : 0);
    if(type === "text"){ o.text = ""; o.fs = d.fs; o.fc = d.fc; o.bold = d.bold; o.align = d.align; }
    return o;
  }
  dzSvg.addEventListener("pointerdown", function(e){
    e.preventDefault();
    var p = dzPt(e), hEl = e.target.closest("[data-handle]"), oEl = e.target.closest("[data-id]");
    try{ dzSvg.setPointerCapture(e.pointerId); }catch(err){}
    if(hEl && dzSel()){ dzPush(); DZ.drag = { mode:"resize", h:hEl.getAttribute("data-handle"), p0:p, orig:JSON.parse(JSON.stringify(dzSel())) }; return; }
    if(DZ.tool === "select"){
      if(oEl){ DZ.sel = oEl.getAttribute("data-id"); dzPush(); DZ.drag = { mode:"move", p0:p, orig:JSON.parse(JSON.stringify(dzSel())), moved:false }; }
      else DZ.sel = null;
      dzSyncProps(); dzRender(); return;
    }
    dzPush();
    var o = dzNew(DZ.tool, p); DZ.objs.push(o); DZ.sel = o.id;
    DZ.drag = { mode: (DZ.tool === "pen" || DZ.tool === "crayon" || DZ.tool === "hl") ? "pen" : "create", p0:p, obj:o };
    dzRender();
  });
  dzSvg.addEventListener("pointermove", function(e){
    var d = DZ.drag; if(!d) return;
    var p = dzPt(e), dx = p.x - d.p0.x, dy = p.y - d.p0.y, o = dzSel(); if(!o) return;
    if(d.mode === "create"){
      if(o.type === "line" || o.type === "arrow"){ o.x2 = p.x; o.y2 = p.y; if(e.shiftKey){ if(Math.abs(dx) > Math.abs(dy)) o.y2 = o.y1; else o.x2 = o.x1; } }
      else { o.x = Math.min(p.x, d.p0.x); o.y = Math.min(p.y, d.p0.y); o.w = Math.abs(dx); o.h = Math.abs(dy); if(e.shiftKey){ var m = Math.max(o.w, o.h); o.w = o.h = m; } }
    } else if(d.mode === "pen"){
      var last = o.pts[o.pts.length-1]; if(Math.abs(p.x-last[0]) + Math.abs(p.y-last[1]) > 2) o.pts.push([p.x, p.y]);
    } else if(d.mode === "move"){
      d.moved = true; var g = d.orig; { var gb = dzBox(g); dx = Math.max(-gb.x, Math.min(DZ.W - gb.x - gb.w, dx)); dy = Math.max(-gb.y, Math.min(DZ.H - gb.y - gb.h, dy)); }
      if(o.type === "line" || o.type === "arrow"){ o.x1 = g.x1+dx; o.y1 = g.y1+dy; o.x2 = g.x2+dx; o.y2 = g.y2+dy; }
      else if(o.type === "pen") o.pts = g.pts.map(function(q){ return [q[0]+dx, q[1]+dy]; });
      else { o.x = g.x + dx; o.y = g.y + dy; }
    } else if(d.mode === "resize"){
      var g2 = d.orig;
      if(d.h === "p1"){ o.x1 = p.x; o.y1 = p.y; }
      else if(d.h === "p2"){ o.x2 = p.x; o.y2 = p.y; }
      else {
        var b = dzBox(g2), fx = d.h.indexOf("w") > -1 ? b.x + b.w : b.x, fy = d.h.indexOf("n") > -1 ? b.y + b.h : b.y;
        var nx = Math.min(p.x, fx), ny = Math.min(p.y, fy), nw = Math.max(4, Math.abs(p.x - fx)), nh = Math.max(4, Math.abs(p.y - fy));
        if(e.shiftKey || g2.type === "image"){ var r = b.w / Math.max(1, b.h); if(nw / nh > r) nw = nh * r; else nh = nw / r; if(d.h.indexOf("w") > -1) nx = fx - nw; if(d.h.indexOf("n") > -1) ny = fy - nh; }
        if(g2.type === "pen"){ var sx = nw / Math.max(1, b.w), sy = nh / Math.max(1, b.h); o.pts = g2.pts.map(function(q){ return [nx + (q[0]-b.x)*sx, ny + (q[1]-b.y)*sy]; }); }
        else { o.x = nx; o.y = ny; o.w = nw; o.h = nh; }
      }
    }
    dzRenderSoon();
  });
  function dzUp(){
    var d = DZ.drag; if(!d) return; DZ.drag = null;
    var o = dzSel();
    if(d.mode === "create" && o){
      if(o.type === "line" || o.type === "arrow"){ if(Math.abs(o.x2-o.x1) + Math.abs(o.y2-o.y1) < 8){ o.x2 = o.x1 + 220; o.y2 = o.y1; } }
      else if(o.w < 8 || o.h < 8){ o.w = o.type === "text" ? 360 : 240; o.h = o.type === "text" ? 110 : 140; }
      dzSetTool("select");
      if(o.type === "text") setTimeout(function(){ $id("dzText").focus(); }, 30);
    }
    if(o) dzClampObj(o);
    if(d.mode === "move" && !d.moved){ DZ.hist.pop(); }
    if(d.mode === "pen" && o && o.pts.length < 2){ o.pts.push([o.pts[0][0]+1, o.pts[0][1]+1]); }
    if(d.mode === "pen") DZ.sel = null;
    dzSyncProps(); dzRender();
  }
  dzSvg.addEventListener("pointerup", dzUp);
  dzSvg.addEventListener("pointercancel", dzUp);
  dzSvg.addEventListener("dblclick", function(e){ var oEl = e.target.closest("[data-id]"); if(!oEl) return; DZ.sel = oEl.getAttribute("data-id"); dzSyncProps(); dzRender(); if((dzSel()||{}).type === "text") $id("dzText").focus(); });
  // properties panel
  var DZ_PROPS = ["dzFill","dzNoFill","dzStroke","dzNoStroke","dzSw","dzOp","dzRadius","dzText","dzFs","dzFc","dzBold","dzAlign"];
  function dzSyncProps(){
    var o = dzSel() || DZ.def, isSel = !!dzSel(), t = isSel ? o.type : null;
    $id("dzFill").value = o.fill || "#DAE3F3"; $id("dzNoFill").checked = !!o.nofill;
    $id("dzStroke").value = o.stroke || "#1F5C99"; $id("dzNoStroke").checked = !!o.nostroke;
    $id("dzSw").value = o.sw == null ? 3 : o.sw; $id("dzOp").value = o.op == null ? 100 : o.op; $id("dzRadius").value = o.radius || 0;
    $id("dzText").value = o.text || ""; $id("dzFs").value = o.fs || 30; $id("dzFc").value = o.fc || "#16181D"; $id("dzBold").checked = !!o.bold; $id("dzAlign").value = o.align || "l";
    $id("dzPropsTitle").textContent = isSel ? ({rect:"Rectángulo", round:"Rectángulo redondeado", ellipse:"Elipse", line:"Línea", arrow:"Flecha", text:"Cuadro de texto", pen:"Trazo", image:"Imagen"}[t] || "Forma") : "Estilo para nuevas formas";
    $id("dzTextGroup").style.display = (!isSel || t === "text") ? "" : "none";
    $id("dzFillGroup").style.display = (t === "line" || t === "arrow" || t === "pen" || t === "image") ? "none" : "";
    $id("dzRadiusGroup").style.display = (!isSel || t === "round" || t === "text") ? "" : "none";
    $id("dzSelActions").style.display = isSel ? "" : "none";
    if(isSel) dzCat(({text:"text", pen:"draw", image:"image"})[t] || "shape");
  }
  DZ_PROPS.forEach(function(id){
    var e = $id(id);
    var apply = function(){
      var o = dzSel() || DZ.def;
      o.fill = $id("dzFill").value; o.nofill = $id("dzNoFill").checked; o.stroke = $id("dzStroke").value; o.nostroke = $id("dzNoStroke").checked;
      o.sw = +$id("dzSw").value; o.op = +$id("dzOp").value; o.radius = +$id("dzRadius").value;
      if(!dzSel() || dzSel().type === "text"){ o.text = $id("dzText").value; o.fs = Math.max(8, +$id("dzFs").value || 30); o.fc = $id("dzFc").value; o.bold = $id("dzBold").checked; o.align = $id("dzAlign").value; }
      if(!dzSel()) delete DZ.def.text;
      else if(o.type === "text"){ var need = Math.ceil(dzTextLines(o).length * o.fs * 1.22 + 24); if(o.h < need) o.h = need; }
      DZ.dirty = true; dzRenderSoon();
    };
    e.addEventListener("input", apply); e.addEventListener("change", function(){ apply(); if(dzSel()) dzPush(); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-dz-tool]"), function(b){ b.addEventListener("click", function(){ dzSetTool(b.getAttribute("data-dz-tool")); }); });
  function dzDo(fn){ if(!dzSel()) return; dzPush(); fn(dzSel()); dzSyncProps(); dzRender(); }
  $id("dzDel").addEventListener("click", function(){ dzDo(function(o){ DZ.objs = DZ.objs.filter(function(x){ return x !== o; }); DZ.sel = null; }); });
  $id("dzDup").addEventListener("click", function(){ dzDo(function(o){ var c = JSON.parse(JSON.stringify(o)); c.id = dzId();
    if(c.type === "line" || c.type === "arrow"){ c.x1 += 24; c.x2 += 24; c.y1 += 24; c.y2 += 24; } else if(c.type === "pen") c.pts = c.pts.map(function(q){ return [q[0]+24, q[1]+24]; }); else { c.x += 24; c.y += 24; }
    DZ.objs.push(c); DZ.sel = c.id; }); });
  $id("dzFront").addEventListener("click", function(){ dzDo(function(o){ DZ.objs = DZ.objs.filter(function(x){ return x !== o; }).concat([o]); }); });
  $id("dzBack").addEventListener("click", function(){ dzDo(function(o){ DZ.objs = [o].concat(DZ.objs.filter(function(x){ return x !== o; })); }); });
  $id("dzClear").addEventListener("click", function(){ if(!DZ.objs.length) return; dzPush(); DZ.objs = []; DZ.sel = null; dzSyncProps(); dzRender(); });
  $id("dzUndo").addEventListener("click", function(){ if(!DZ.hist.length) return; DZ.fut.push(dzSnap()); DZ.objs = JSON.parse(DZ.hist.pop()); if(!dzSel()) DZ.sel = null; dzSyncProps(); dzRender(); });
  $id("dzRedo").addEventListener("click", function(){ if(!DZ.fut.length) return; DZ.hist.push(dzSnap()); DZ.objs = JSON.parse(DZ.fut.pop()); dzSyncProps(); dzRender(); });
  $id("dzImgInput").addEventListener("change", function(e){
    readFiles(e.target.files, true).then(function(rs){
      if(!rs.length) return null;
      return normalizeImage(rs[0].dataUrl).then(function(n){
        if(!n) return;
        dzPush();
        var f = KTDOC.fitRect(n.w, n.h, DZ.W*0.1, DZ.H*0.1, DZ.W*0.8, DZ.H*0.8, 0);
        var o = { id:dzId(), type:"image", x:f.x, y:f.y, w:f.w, h:f.h, src:n.dataUrl, op:100 };
        DZ.objs.push(o); DZ.sel = o.id; dzSetTool("select"); dzSyncProps(); dzRender();
      });
    }).then(function(){ e.target.value = ""; });
  });
  document.addEventListener("keydown", function(e){
    if(!$id("drawEditor").classList.contains("open")) return;
    var tag = (e.target && e.target.tagName) || "";
    if(/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var o = dzSel();
    if((e.key === "Delete" || e.key === "Backspace") && o){ e.preventDefault(); $id("dzDel").click(); }
    else if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z"){ e.preventDefault(); $id(e.shiftKey ? "dzRedo" : "dzUndo").click(); }
    else if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y"){ e.preventDefault(); $id("dzRedo").click(); }
    else if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d"){ e.preventDefault(); $id("dzDup").click(); }
    else if(e.key === "Escape"){ if(o){ DZ.sel = null; dzSyncProps(); dzRender(); } }
    else if(o && /^Arrow/.test(e.key)){
      e.preventDefault(); var st = e.shiftKey ? 10 : 2, mx = e.key === "ArrowLeft" ? -st : e.key === "ArrowRight" ? st : 0, my = e.key === "ArrowUp" ? -st : e.key === "ArrowDown" ? st : 0;
      if(o.type === "line" || o.type === "arrow"){ o.x1 += mx; o.x2 += mx; o.y1 += my; o.y2 += my; } else if(o.type === "pen") o.pts = o.pts.map(function(q){ return [q[0]+mx, q[1]+my]; }); else { o.x += mx; o.y += my; }
      dzRender();
    }
  });
  window.addEventListener("resize", function(){ if($id("drawEditor").classList.contains("open")){ dzFit(); dzRender(); } });
  // export: same drawing painted on a canvas
  Array.prototype.forEach.call(document.querySelectorAll("[data-dz-cat]"), function(b){ b.addEventListener("click", function(){ var c = b.getAttribute("data-dz-cat"); dzCat(c); var T = {select:"select", draw:"pen", text:"text", shape:"rect", image:"select"}[c]; if(T) dzSetTool(T); }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-dz-sw]"), function(b){ b.addEventListener("click", function(){ DZ.userCol = true; var so = dzSel(), ft = (so && so.type === "text") || (!so && DZ.tool === "text"), el = $id(ft ? "dzFc" : "dzStroke"); el.value = b.getAttribute("data-dz-sw"); if(!ft) $id("dzNoStroke").checked = false; el.dispatchEvent(new Event("input")); el.dispatchEvent(new Event("change")); }); });
  $id("dzStroke").addEventListener("input", function(){ DZ.userCol = true; });
  dzCat("draw");
  function dzExport(){
    var srcs = {}; DZ.objs.forEach(function(o){ if(o.type === "image") srcs[o.src] = 1; });
    var keys = Object.keys(srcs);
    return Promise.all(keys.map(function(s){ return new Promise(function(res){ var im = new Image(); im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = s; }); })).then(function(ims){
      var map = {}; keys.forEach(function(k, i){ map[k] = ims[i]; });
      var c = document.createElement("canvas"); c.width = DZ.W; c.height = DZ.H; var g = c.getContext("2d");
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, DZ.W, DZ.H);
      DZ.objs.forEach(function(o){
        g.save(); g.globalAlpha = (o.op == null ? 100 : o.op) / 100; g.lineCap = "round"; g.lineJoin = "round";
        var fill = o.nofill ? null : o.fill, stroke = o.nostroke ? null : o.stroke;
        function fs(){ if(fill){ g.fillStyle = fill; g.fill(); } if(stroke && o.sw > 0){ g.strokeStyle = stroke; g.lineWidth = o.sw; g.stroke(); } }
        if(o.type === "rect" || o.type === "round" || o.type === "text"){
          var r = Math.min(o.radius || 0, o.w/2, o.h/2);
          g.beginPath(); g.moveTo(o.x+r, o.y); g.arcTo(o.x+o.w, o.y, o.x+o.w, o.y+o.h, r); g.arcTo(o.x+o.w, o.y+o.h, o.x, o.y+o.h, r); g.arcTo(o.x, o.y+o.h, o.x, o.y, r); g.arcTo(o.x, o.y, o.x+o.w, o.y, r); g.closePath(); fs();
          if(o.type === "text"){
            var f = dzFont(o), lh = f.px*1.22, lines = dzTextLines(o);
            g.font = (o.bold ? "700 " : "400 ") + f.px + "px KTArial, Arial, sans-serif"; g.fillStyle = o.fc || "#000"; g.textBaseline = "alphabetic";
            g.textAlign = o.align === "c" ? "center" : o.align === "r" ? "right" : "left";
            var tx = o.align === "c" ? o.x + o.w/2 : o.align === "r" ? o.x + o.w - 12 : o.x + 12;
            g.save(); g.beginPath(); g.rect(o.x, o.y, o.w, o.h); g.clip();
            lines.forEach(function(l, i){ g.fillText(l, tx, o.y + 12 + f.px*0.92 + i*lh); });
            g.restore();
          }
        } else if(o.type === "ellipse"){ g.beginPath(); g.ellipse(o.x+o.w/2, o.y+o.h/2, Math.max(1,o.w/2), Math.max(1,o.h/2), 0, 0, Math.PI*2); fs(); }
        else if(o.type === "line" || o.type === "arrow"){
          var ex = o.x2, ey = o.y2, hd = o.type === "arrow" ? dzArrowHead(o) : null;
          if(hd){ ex = (hd[1][0]+hd[2][0])/2; ey = (hd[1][1]+hd[2][1])/2; }
          g.strokeStyle = o.stroke || "#000"; g.lineWidth = o.sw || 3; g.beginPath(); g.moveTo(o.x1, o.y1); g.lineTo(ex, ey); g.stroke();
          if(hd){ g.fillStyle = o.stroke || "#000"; g.beginPath(); g.moveTo(hd[0][0], hd[0][1]); g.lineTo(hd[1][0], hd[1][1]); g.lineTo(hd[2][0], hd[2][1]); g.closePath(); g.fill(); }
        } else if(o.type === "pen"){ g.strokeStyle = o.stroke || "#000"; g.lineWidth = o.sw || 3; g.lineJoin = "round"; g.lineCap = o.brush === "hl" ? "butt" : "round"; var pa = g.globalAlpha; if(o.brush === "hl"){ g.globalAlpha = pa*.42; g.globalCompositeOperation = "multiply"; } else if(o.brush === "crayon"){ g.globalAlpha = pa*.8; }
          var pp = function(dx, dy){ g.beginPath(); o.pts.forEach(function(q, i){ if(i) g.lineTo(q[0]+dx, q[1]+dy); else g.moveTo(q[0]+dx, q[1]+dy); }); g.stroke(); }; pp(0, 0);
          if(o.brush === "crayon"){ g.globalAlpha = pa*.35; g.lineWidth = Math.max(1, (o.sw||6)*.55); pp(1.4, -1.2); pp(-1.3, 1.5); } g.globalAlpha = pa; g.globalCompositeOperation = "source-over"; }
        else if(o.type === "image" && map[o.src]) g.drawImage(map[o.src], o.x, o.y, o.w, o.h);
        g.restore();
      });
      return c.toDataURL("image/jpeg", 0.92);
    });
  }
  $id("dzSave").addEventListener("click", function(){
    var key = DZ.key, btn = $id("dzSave");
    btn.disabled = true;
    KTDOC.ready().then(dzExport).then(function(url){
      STATE.ringiImages = STATE.ringiImages || {}; STATE.ringiDrawings = STATE.ringiDrawings || {};
      var img = { id: attId(), att: 1, name: "Dibujo " + (DZ_TITLES[key] || key), type: "image/jpeg", size: url.length, dataUrl: url, w: DZ.W, h: DZ.H, drawing: true };
      ATTDB.put(img.id, url);
      var json = JSON.stringify({ W: DZ.W, H: DZ.H, objs: DZ.objs });
      var dr = { id: attId(), att: 1, name: "drawing-" + key, type: "application/json", dataUrl: json };
      ATTDB.put(dr.id, json);
      STATE.ringiImages[key] = img; STATE.ringiDrawings[key] = DZ.objs.length ? dr : null;
      if(!DZ.objs.length) STATE.ringiImages[key] = null;
      renderRingiImages(); persist(); ringiFitIndicators();
      closeDrawEditor(); showToast("Dibujo guardado en la sección.", "success");
    }).catch(function(err){ console.error(err); showToast("No se pudo guardar el dibujo.", "error"); }).finally(function(){ btn.disabled = false; });
  });
  $id("dzCancel").addEventListener("click", function(){ if(DZ.dirty) showToast("Se descartaron los cambios del dibujo."); closeDrawEditor(); });

  function toolsInner(r){ const g=r.rfq.rg; g.sch=g.sch||[{},{},{},{},{}]; for(let i=0;i<5;i++) g.sch[i]=g.sch[i]||{}; const c=rgState(r);
    const T={Purpose:A('Section 1 · Purpose','Sección 1 · Propósito','セクション1 · 目的'),Content:A('Section 2 · Content','Sección 2 · Contenido','セクション2 · 内容'),Invest:A('Section 3 · Investment plan','Sección 3 · Plan de inversión','セクション3 · 投資'),Schedule:A('Section 6 · Schedule','Sección 6 · Cronograma','セクション6 · スケジュール')};
    return `<h4>${A('Images, drawings and schedule','Imágenes, dibujos y cronograma','画像・図・スケジュール')}</h4><p class="help" style="margin:0 0 8px">${A('Attach external images or draw freely (shapes, text, arrows, pen) inside each section of the Ringi.','Anexa imágenes externas o dibuja libremente (formas, texto, flechas, lápiz) dentro de cada sección del Ringi.','各セクションに外部画像を添付したり、自由に描画できます。')}</p>`
      +RG_IMG_KEYS.map(k=>{ const a=c.imgs[k]; return `<div class="field"><label>${T[k]}</label><div class="rg-img-row"><div class="rg-img-prev">${a&&a.dataUrl?`<img alt="" src="${a.dataUrl}">`:A('No image','Sin imagen','画像なし')}</div><div class="rg-img-btns"><label class="btn sm">${A('Choose image','Elegir imagen','画像を選択')}<input type="file" accept="image/*" hidden data-rgimg="${k}"></label><button type="button" class="btn sm" data-rgdraw="${k}">✏️ ${A('Draw / edit','Dibujar / editar','描画・編集')}</button>${a?`<button type="button" class="btn sm" data-rgdel="${k}">${A('Remove','Quitar','削除')}</button>`:''}</div></div></div>`; }).join('')
      +`<div class="lbl" style="margin-top:6px">${A('Schedule activities (Gantt of section 6)','Actividades del cronograma (gantt de la sección 6)','スケジュール活動（セクション6）')}</div>`
      +[0,1,2,3,4].map(i=>`<div class="row3" style="margin-bottom:6px"><input class="in" data-k="rg.sch.${i}.n" value="${esc(g.sch[i].n||'')}" placeholder="${esc(A('Activity','Actividad','活動'))} ${i+1}"><input class="in" type="date" data-k="rg.sch.${i}.s" value="${esc(g.sch[i].s||'')}"><input class="in" type="date" data-k="rg.sch.${i}.e" value="${esc(g.sch[i].e||'')}"></div>`).join(''); }
  window.__kxRgTools=r=>toolsInner(r);
  /* cronograma: la fecha de inicio de la siguiente actividad se ajusta sola al terminar la anterior (se puede modificar) */
  document.addEventListener('change',e=>{ const el=e.target, m=el&&el.dataset&&/^rg\.sch\.(\d)\.([nse])$/.exec(el.dataset.k||''); if(!m) return; const r=activeReq(); if(!r||!r.rfq) return; const g=r.rfq.rg; g.sch=g.sch||[{},{},{},{},{}]; for(let q=0;q<5;q++) g.sch[q]=g.sch[q]||{};
    const i=+m[1], f=m[2], me=g.sch[i]; let touched=false;
    if(f==='s'){ me.man=1; if(me.s&&me.e&&me.e<me.s){ me.e=me.s; const ei=document.querySelector('[data-k="rg.sch.'+i+'.e"]'); if(ei) ei.value=me.e; } }
    if(f==='e'&&me.s&&me.e&&me.e<me.s){ me.e=me.s; const ei=document.querySelector('[data-k="rg.sch.'+i+'.e"]'); if(ei) ei.value=me.e; }
    if(f==='s'||f==='e'){
      for(let j=i+1;j<5;j++){ const prev=g.sch[j-1], nx=g.sch[j]; if(!prev.e||nx.man) break;
        if(nx.s!==prev.e){ nx.s=prev.e; touched=true; const si=document.querySelector('[data-k="rg.sch.'+j+'.s"]'); if(si) si.value=nx.s; }
        if(nx.e&&nx.e<nx.s){ nx.e=nx.s; const ee=document.querySelector('[data-k="rg.sch.'+j+'.e"]'); if(ee) ee.value=nx.e; }
        if(!nx.e) break; }
    }
    try{ save(); }catch(x){} try{ if(C) C.key=''; window.__kxRingiSheet(r); }catch(x){} });
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-rgdraw],[data-rgdel]'); if(!b) return; const r=activeReq(); if(!r) return; DZR=r;
    if(b.dataset.rgdel){ const c=rgState(r); c.imgs[b.dataset.rgdel]=null; c.draws[b.dataset.rgdel]=null; persist(); renderRingiImages(); return; }
    loadRg().then(()=>{ const c=rgState(r); STATE={ringiImages:c.imgs,ringiDrawings:c.draws}; CUR=fvmap(r); return window.KTDOC.ready(); }).then(()=>openDrawEditor(b.dataset.rgdraw)).catch(err=>console.warn('DZ',err)); });
  document.addEventListener('change',e=>{ const inp=e.target; if(!(inp&&inp.dataset&&inp.dataset.rgimg)) return; const r=activeReq(); if(!r) return; DZR=r; const k=inp.dataset.rgimg;
    readFiles(inp.files).then(rs=>{ if(!rs.length) return null; return normalizeImage(rs[0].dataUrl).then(n=>{ if(!n){ showToast('No se pudo leer la imagen.','error'); return; } const c=rgState(r); c.imgs[k]={id:attId(),name:rs[0].file.name,type:'image/jpeg',dataUrl:n.dataUrl,w:n.w,h:n.h}; c.draws[k]=null; persist(); renderRingiImages(); }); }).then(()=>{ inp.value=''; }); });
  /* ===== datos del módulo -> campos del formato ===== */
  function fvmap(r){ const q=r.rfq, g=q.rg||{}; let sel=null; try{ sel=bmScores(q).find(s=>s.i===+q.sel); }catch(e){}
    const pic=q.sigs&&q.sigs.rgPic; const d0=((pic&&pic.date)||new Date().toISOString()).slice(0,10);
    const sch={}; (g.sch||[]).forEach((x,i)=>{ sch['rgSch'+(i+1)+'Name']=(x&&x.n)||''; sch['rgSch'+(i+1)+'Start']=(x&&x.s)||''; sch['rgSch'+(i+1)+'End']=(x&&x.e)||''; });
    return Object.assign({rgSubject:q.title||'', rgReqDate:d0, rgAccDate:'', rgCurrency:q.cur||r.cur||'', rgAmount:sel?sel.p:'', rgBudget:r.budgetId||'', rgBudgetInitial:'', rgBudgetBefore:'', rgDept:'', rgAccClass:g.acc||'', rgAccComment:'', rgPurpose:g.purpose||'', rgContent:g.content||'', rgInvest:g.invest||'', rgLead:g.lead||'', rgCriteria:q.reason||''},sch); }
  function sigName(r,key){ const g=r.rfq.sigs&&r.rfq.sigs[key]; return g?g.name:(key==='rgPic'?r.requester:((ownerOf(r,key)||{}).name||'')); }
  async function composites(r){ const out=[]; for(const key of Object.keys(RG_BOX)){ const url=EX.sigSrc(r,key); if(!url) continue; const p=await EX.prepSig(url); if(!p) continue;
      const bx=boxRect(key), g0=r.rfq.sigs&&r.rfq.sigs[key], nm0=sigName(r,key), dt=g0&&g0.date?fmtDT(new Date(g0.date)):'';
      out.push(await new Promise(res=>{ const k=4, c=document.createElement('canvas'); c.width=Math.round(bx.w*k); c.height=Math.round(bx.h*k); const g=c.getContext('2d'); g.scale(k,k); const im=new Image();
        im.onload=()=>{ const ar=window.KTDOC.fitRect(p.w,p.h,2,1,bx.w-4,bx.h*0.66,0); g.drawImage(im,ar.x,ar.y,ar.w,ar.h); g.fillStyle='#16181D'; g.textBaseline='alphabetic'; let nm=nm0; g.font="700 6.4px KTArialNarrow, 'Arial Narrow', Arial, sans-serif";
          while(g.measureText(nm).width>bx.w-4&&nm.length>3) nm=nm.slice(0,-2)+'…'; g.fillText(nm,(bx.w-g.measureText(nm).width)/2,bx.h*0.82);
          g.font="400 5.8px KTArialNarrow, 'Arial Narrow', Arial, sans-serif"; g.fillStyle='#4B5563'; g.fillText(dt,(bx.w-g.measureText(dt).width)/2,bx.h*0.96);
          res({key:key,src:c.toDataURL('image/png'),x:bx.x,y:bx.y,w:bx.w,h:bx.h}); }; im.onerror=()=>res(null); im.src=p.src; })); }
    return out.filter(Boolean); }
  let RGP=null, HTMLF=null;
  function loadRg(){ if(RGP) return RGP; RGP=(async()=>{ await EX.loadKt();
      if(!window.KT_MODELS.ringi1){ const b64=(await window.cmpForms()); const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
        const html=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); const i=html.indexOf('RINGI: template, layout models'); const a=html.lastIndexOf('<'+'script',i), s0=html.indexOf('>',a)+1, e=html.indexOf('<'+'/script>',s0);
        const el=document.createElement('script'); el.textContent=html.slice(s0,e); document.head.appendChild(el); }
      if(!window.KT_MODELS.ringi1) throw new Error('RINGI'); await window.KTDOC.ready(); return true; })().catch(err=>{ RGP=null; throw err; }); return RGP; }
  async function disp(r){ await loadRg(); const D=window.KTDOC, M=window.KT_MODELS; CUR=fvmap(r); DEPTN=(DEPT[r.dept]&&DEPT[r.dept].name)||r.dept||''; { const cs=rgState(r); STATE={ringiImages:cs.imgs,ringiDrawings:cs.draws}; }
    const lay=ringiLayout(), w=ringiWrites(), sg=await composites(r);
    const v1=D.compute(M.ringi1,w.w1.concat([{c:'H17',t:'s',v:DEPTN}])).values, v2=D.compute(M.ringi2,w.w2).values;
    return [D.buildSheet(M.ringi1,v1,{shapes:lay.s1.shapes,pictures:lay.s1.pictures.concat(sg)}),D.buildSheet(M.ringi2,v2,{shapes:lay.s2.shapes,pictures:lay.s2.pictures})]; }

  /* ===== exportar Ringi: PDF y Excel (libro oficial) ===== */
  const pxToAnchor=(m_,x,y)=>window.__kxEx2.pxToAnchor(m_,x,y), escapeXml=s=>window.__kxEx2.escapeXml(s);
  function anchorXml(model, x, y, w, h){
    var f = pxToAnchor(model, x, y), t = pxToAnchor(model, x + w, y + h);
    return '<xdr:from><xdr:col>'+f.col+'</xdr:col><xdr:colOff>'+f.colOff+'</xdr:colOff><xdr:row>'+f.row+'</xdr:row><xdr:rowOff>'+f.rowOff+'</xdr:rowOff></xdr:from>'
         + '<xdr:to><xdr:col>'+t.col+'</xdr:col><xdr:colOff>'+t.colOff+'</xdr:colOff><xdr:row>'+t.row+'</xdr:row><xdr:rowOff>'+t.rowOff+'</xdr:rowOff></xdr:to>';
  }
  function emu(px){ return Math.round(px * 9525); }
  function shapeXml(model, id, sh){
    var geom = sh.geom || "rect";
    var av = geom === "roundRect" ? '<a:avLst><a:gd name="adj" fmla="val 3402"/></a:avLst>'
           : geom === "leftArrowCallout" ? '<a:avLst><a:gd name="adj1" fmla="val 25000"/><a:gd name="adj2" fmla="val 17916"/><a:gd name="adj3" fmla="val 15959"/><a:gd name="adj4" fmla="val 76000"/></a:avLst>'
           : '<a:avLst/>';
    var fill = sh.fill ? '<a:solidFill><a:srgbClr val="' + sh.fill.replace("#","") + '"/></a:solidFill>' : '<a:noFill/>';
    var pad = sh.pad || [8,5,8,5];
    var body = (sh.paras || []).map(function(p){
      var algn = p.align === "c" ? "ctr" : p.align === "r" ? "r" : "l";
      var sz0 = Math.round(((p.runs[0] && p.runs[0].sz) || 11) * 100);
      var runs = p.runs.map(function(r){
        var t = r.s == null ? "" : String(r.s);
        if(!t.trim()) return "";
        return '<a:r><a:rPr lang="es-MX" sz="' + Math.round((r.sz || 11) * 100) + '" b="' + (r.b ? 1 : 0) + '"><a:solidFill><a:srgbClr val="' + (r.col || "000000") + '"/></a:solidFill>'
             + '<a:latin typeface="Arial"/><a:ea typeface="Yu Gothic"/><a:cs typeface="Arial"/></a:rPr><a:t xml:space="preserve">' + escapeXml(t) + '</a:t></a:r>';
      }).join("");
      return '<a:p><a:pPr algn="' + algn + '"><a:lnSpc><a:spcPct val="100000"/></a:lnSpc>' + (p.after ? '<a:spcAft><a:spcPts val="' + Math.round(p.after * 75) + '"/></a:spcAft>' : '') + '</a:pPr>' + runs + '<a:endParaRPr lang="es-MX" sz="' + sz0 + '"/></a:p>';
    }).join("");
    return '<xdr:twoCellAnchor editAs="oneCell">' + anchorXml(model, sh.x, sh.y, sh.w, sh.h)
      + '<xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="' + id + '" name="RINGI texto ' + id + '"/><xdr:cNvSpPr txBox="1"/></xdr:nvSpPr>'
      + '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + emu(sh.w) + '" cy="' + emu(sh.h) + '"/></a:xfrm><a:prstGeom prst="' + geom + '">' + av + '</a:prstGeom>' + fill + '<a:ln><a:noFill/></a:ln></xdr:spPr>'
      + '<xdr:txBody><a:bodyPr vertOverflow="clip" horzOverflow="clip" wrap="square" lIns="' + emu(pad[0]) + '" tIns="' + emu(pad[1]) + '" rIns="' + emu(pad[2]) + '" bIns="' + emu(pad[3]) + '" rtlCol="0" anchor="' + (sh.valign === "c" ? "ctr" : "t") + '"><a:noAutofit/></a:bodyPr><a:lstStyle/>'
      + (body || '<a:p><a:endParaRPr lang="es-MX"/></a:p>') + '</xdr:txBody></xdr:sp><xdr:clientData/></xdr:twoCellAnchor>';
  }
  function picXml(model, id, rId, pc){
    return '<xdr:twoCellAnchor editAs="oneCell">' + anchorXml(model, pc.x, pc.y, pc.w, pc.h)
      + '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + id + '" name="RINGI imagen ' + id + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>'
      + '<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="' + rId + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>'
      + '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + emu(pc.w) + '" cy="' + emu(pc.h) + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:twoCellAnchor>';
  }
  function addDrawingContent(zip, drawingPath, model, shapes, pictures, idBase, mediaPrefix){
    var relsPath = drawingPath.replace("drawings/", "drawings/_rels/") + ".rels";
    return Promise.all([zip.file(drawingPath).async("string"), zip.file(relsPath).async("string")]).then(function(r){
      var xml = r[0], rels = r[1], maxRid = 0, id = idBase, add = "";
      (rels.match(/Id="rId(\d+)"/g) || []).forEach(function(m){ var k = parseInt(m.replace(/\D/g, ""), 10); if(k > maxRid) maxRid = k; });
      shapes.forEach(function(sh){ add += shapeXml(model, ++id, sh); });
      pictures.forEach(function(pc, i){
        if(!pc || !pc.src) return;
        var isJpg = /^data:image\/jpe?g/.test(pc.src), ext = isJpg ? "jpeg" : "png";
        var media = mediaPrefix + "_" + i + "." + ext, rId = "rId" + (++maxRid);
        zip.file("xl/media/" + media, pc.src.split(",")[1], {base64:true});
        rels = rels.replace("</Relationships>", function(){ return '<Relationship Id="' + rId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/' + media + '"/></Relationships>'; });
        add += picXml(model, ++id, rId, pc);
      });
      xml = xml.replace("</xdr:wsDr>", function(){ return add + "</xdr:wsDr>"; });
      zip.file(drawingPath, xml); zip.file(relsPath, rels);
    });
  }

  let RGT=null;
  async function rgTpl(){ if(RGT) return RGT; const b64=(await window.cmpForms()), bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    const html=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); const k='var RINGI_TEMPLATE_XLSX_B64 = "', i=html.indexOf(k)+k.length; RGT=html.slice(i,html.indexOf('"',i)); return RGT; }
  async function ringiXlsx(r){ const X=window.__kxEx2; await X.xlReady(); await loadRg(); const M=window.KT_MODELS;
    CUR=fvmap(r); DEPTN=(DEPT[r.dept]&&DEPT[r.dept].name)||r.dept||''; { const cs=rgState(r); STATE={ringiImages:cs.imgs,ringiDrawings:cs.draws}; }
    const lay=ringiLayout(), w=ringiWrites(), sg=await composites(r); const zip=await JSZip.loadAsync(await rgTpl(),{base64:true});
    let x1=await zip.file('xl/worksheets/sheet4.xml').async('string'), x2=await zip.file('xl/worksheets/sheet5.xml').async('string'), ct=await zip.file('[Content_Types].xml').async('string');
    x1=X.applyWrites(x1,w.w1); x1=X.writeFormulaCaches(x1,M.ringi1,w.w1).xml; x1=X.setFormulaCachedTyped(x1,'H17',w.deptName||DEPTN);
    zip.file('xl/worksheets/sheet4.xml',x1); zip.file('xl/worksheets/sheet5.xml',X.applyWrites(x2,w.w2));
    if(!/Extension="png"/i.test(ct)) ct=ct.replace('<Default ','<Default Extension="png" ContentType="image/png"/><Default ');
    if(!/Extension="jpeg"/i.test(ct)) ct=ct.replace('<Default ','<Default Extension="jpeg" ContentType="image/jpeg"/><Default ');
    zip.file('[Content_Types].xml',ct);
    await addDrawingContent(zip,'xl/drawings/drawing4.xml',M.ringi1,lay.s1.shapes,lay.s1.pictures.concat(sg),800,'ringi_h1');
    await addDrawingContent(zip,'xl/drawings/drawing5.xml',M.ringi2,lay.s2.shapes,lay.s2.pictures,900,'ringi_h2');
    return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}); }
  window.__kxRgBlob=async function(r,fmt){ if(fmt==='xlsx') return ringiXlsx(r); const dls=await disp(r); return window.KTDOC.toPDF(dls,'KTMEX RINGI '+(r.budgetId||'')+' — '+((r.rfq&&r.rfq.title)||'')); };
  C=C||{}; Object.assign(C,{key:'',html:'',busy:'',fail:false});
  const keyOf=r=>{ try{ const cs=rgState(r); return JSON.stringify(fvmap(r))+'|'+Object.keys(cs.imgs).map(k=>cs.imgs[k]?cs.imgs[k].id:0).join(',')+'|'+Object.keys(RG_BOX).map(k=>{ const u=EX.sigSrc(r,k); return u?u.length:0; }).join(','); }catch(e){ return String(Math.random()); } };
  function refresh(){ document.querySelectorAll('.kx-v[data-key="ringi"]').forEach(h=>{ const c=h.querySelector('.kx-c'); if(c){ c.innerHTML=C.html||WAIT(); h._layout&&h._layout(); } }); }
  const WAIT=()=>`<div style="width:1200px;padding:60px 0;text-align:center;font:14px Arial;color:${C.fail?'#b3261e':'#666'};background:#fff">${C.fail?A('The original Ringi format could not be loaded. Reload the page.','No se pudo cargar el formato original del Ringi. Recarga la página.','稟議様式を読み込めませんでした。'):A('Loading the Ringi format…','Cargando el formato Ringi…','稟議様式を読み込み中…')}</div>`;
  window.__kxRingiSheet=function(r){ const k=keyOf(r);
    if(k!==C.key&&C.busy!==k&&!C.fail){ C.busy=k; disp(r).then(dls=>{ if(C.busy===k){ C.key=k; C.html='<div class="kxo kxrg">'+dls.map((dl,i)=>window.KTDOC.toSVG(dl,{idPrefix:'kxrg'+i+'_'})).join('<div style="height:14px;background:#e5e7eb"></div>')+'</div>'; C.busy=''; refresh(); } }).catch(err=>{ console.warn('RINGI',err); C.busy=''; C.fail=true; refresh(); }); }
    return C.html||WAIT(); };
  const st=document.createElement('style'); st.textContent='.kx .hanko-strip{flex-wrap:wrap;overflow:visible;gap:4px}.kx .hanko-strip .hk{flex:1 1 14%;min-width:60px}.kx .hanko-strip .hk .hr{font-size:10px;padding:3px 2px}.kxrg svg{width:100%;height:auto;display:block}#kx-fs{background:#0f172a!important;z-index:2147483000!important}'; document.head.appendChild(st);
  try{ const r=activeReq&&activeReq(); if(r&&r.rfq&&String(r.rfq.stage).indexOf('ringi_')===0) loadRg().catch(()=>{}); }catch(e){}
})();
