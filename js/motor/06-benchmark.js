/* KTMEX Compras V3.0 · Benchmark en una sola pantalla */

/* --- antes runtime-08.js --- */
/* ===== Benchmark en una sola pantalla: Excel original a la izquierda · campos a la derecha · firma · borrador ===== */
(function(){
  if(window.__kxBm) return; window.__kxBm=1;
  const A=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  const E=s=>esc(String(s==null?'':s));
  const BMS=['bm_staff','bm_specialist','bm_manager','bm_srmanager'];
  const SIGB=[{k:'bmStaff',n:'Q41',d:'V41',an:{fromCol:16,fromRow:39,toCol:20,toRow:41}},{k:'bmSp',n:'Q43',d:'V43',an:{fromCol:16,fromRow:41,toCol:20,toRow:43}},{k:'bmMgr',n:'Q45',d:'V45',an:{fromCol:16,fromRow:43,toCol:20,toRow:45}},{k:'bmSr',n:'Q47',d:'V47',an:{fromCol:16,fromRow:45,toCol:20,toRow:47}}];
  const CH={chart1:{cat:'C22:C25',ser:[{ref:'J22:J25',color:'#4472C4'}],nf:{k:'acct',sym:'$',d:2}},chart2:{cat:'C33:C36',ser:[{ref:'J33:J36',color:'#4472C4'},{ref:'K33:K36',color:'#A5A5A5'}],nf:{k:'num',d:0}}};
  const pad2=n=>String(n).padStart(2,'0');
  const fmtDT=d=>pad2(d.getMonth()+1)+'/'+pad2(d.getDate())+'/'+d.getFullYear()+' '+pad2(d.getHours())+':'+pad2(d.getMinutes());
  const num=v=>{ const n=parseFloat(v); return isNaN(n)?0:n; };
  const GIROS=[{"k": "alimentos", "t": "Alimentos y eventos", "e": ["FM gastronomia", "FM MEALS", "SM Gastronomia", "ECODELI", "Socialité"]}, {"k": "tecnologia", "t": "Tecnología y telecom", "e": ["Ultatek", "MBIT", "Dessia", "Stratosphere", "Aztlan Tech", "Jyoho Systems", "Dataware", "Resdavi", "XTEL"]}, {"k": "maquinaria", "t": "Maquinaria y automatización", "e": ["Yaskawa", "SISA", "Komatsu", "Aida", "Hiruta"]}, {"k": "industrial", "t": "Industria y manufactura", "e": ["Hitachi", "GIKSA"]}, {"k": "automotriz", "t": "Automotriz", "e": ["Toyota"]}, {"k": "metales", "t": "Metales", "e": ["Alfa Metal", "TTGREEN"]}, {"k": "comercializacion", "t": "Comercializadoras y suministro", "e": ["Gamaq", "Toyota Tsusho", "NH-IK", "Nh Inhabata", "Bandas especiales", "Maquiventas"]}, {"k": "pesaje", "t": "Pesaje y básculas", "e": ["Balanzas y basculas"]}, {"k": "incendio", "t": "Protección contra incendio", "e": ["IPM"]}, {"k": "agua", "t": "Agua y medio ambiente", "e": ["Aquara"]}, {"k": "limpieza", "t": "Limpieza, plagas y jardinería", "e": ["Baluher", "Pasto Y Jardines"]}, {"k": "ingenieria", "t": "Ingeniería y proyectos", "e": ["GLV", "Effort"]}, {"k": "mantenimiento", "t": "Mantenimiento y servicios industriales", "e": ["MECS", "A11", "Mecanica Industrial ARO", "Aro"]}];
  const gz=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  function giroOf(n){ const k=gz(n); if(!k) return ''; for(const g of GIROS){ for(const e of g.e){ const ek=gz(e); if(ek&&(k===ek||(' '+k+' ').indexOf(' '+ek+' ')>=0||k.indexOf(ek)===0)) return g.t; } } return ''; }
  const SUF=/\b(S\.?\s?A\.?\s?P\.?\s?I\.?\s?de\s?C\.?\s?V\.?|S\.?\s?A\.?\s?B\.?\s?de\s?C\.?\s?V\.?|S\.?\s?A\.?\s?de\s?C\.?\s?V\.?|S\.?\s?de\s?R\.?\s?L\.?(\s?de\s?C\.?\s?V\.?)?|INC\.?|CORP\.?|CORPORATION|LTD\.?|CO\.?)\s*$/i;
  let BMM=null; try{ window.__kxEx.loadKt().then(K=>{ BMM=K.M.bm; }).catch(()=>{}); }catch(e){}
  function fit(coord,text){ let t=String(text||'').replace(/\s+/g,' ').trim(); if(!t||!BMM) return t;
    const m=/^([A-Z]+)(\d+)$/.exec(coord); let n=0; for(const ch of m[1]) n=n*26+ch.charCodeAt(0)-64; const i=n-BMM.c1, mg=BMM.merges[coord]||[1,1], w=BMM.colX[i+mg[0]]-BMM.colX[i], ce=BMM.cells[coord], f=BMM.fonts[BMM.styles[ce[0]].f];
    const cv=fit.cv||(fit.cv=document.createElement('canvas').getContext('2d')); cv.font=(f.b?'bold ':'')+(f.sz*4/3)+'px KTArial, Arial, sans-serif'; const max=w-3, ok=x=>cv.measureText(x).width<=max;
    if(ok(t)) return t; for(let k=0;k<4;k++){ const u=t.replace(/[,\s]+$/,'').replace(SUF,'').replace(/[,\s]+$/,''); if(u===t) break; t=u; } if(ok(t)) return t;
    const ws=t.split(' '); let out=''; for(const x of ws){ const c=out?out+' '+x:x; if(ok(c)) out=c; else break; } if(out) return out;
    let p=ws[0]; while(p.length>1&&!ok(p+'.')) p=p.slice(0,-1); return p+'.'; }
  const isBm=r=>!!(r&&r.rfq&&(BMS.indexOf(r.rfq.stage)>=0||String(r.rfq.stage).indexOf('ringi_')===0||r.rfq.bmEnd));

  /* ---- modelo ampliado del Benchmark (campos del formato original) ---- */
  function bx(q){
    if(!q.bmx){
      q.bmx={cur:q.cur||'MXN',head:['','',''],lunit:'D',lh:['','',''],sel:'',auto:'',
        s:[0,1,2,3].map(i=>{ const o=(q.sups||[])[i]||{}; return {n:o.n||'',c:'',tq:o.tq||'',p:[o.p||'','',''],l:[o.l||'','','']}; }),just:q.reason||''};
    }
    const b=q.bmx; b.head=b.head||['','',''];
    if(!Array.isArray(b.cols)||!b.cols.length) b.cols=[0,1,2].map(k=>({t:'sum',m:'amt',name:b.head[k]||''})); b.lh=b.lh||['','','']; b.s=b.s||[];
    for(let i=0;i<4;i++){ const s=b.s[i]||(b.s[i]={}); if(s.n==null) s.n=''; if(s.c==null) s.c=''; if(s.tq==null) s.tq=''; if(!Array.isArray(s.p)) s.p=['','','']; if(!Array.isArray(s.l)) s.l=['','','']; while(s.p.length<b.cols.length) s.p.push(''); }
    CURB=b; return b;
  }
  function calcT(b,s){ let sub=0,tv=0,dis=0; b.cols.forEach((c,k)=>{ const v=num(s.p[k]); if(c.t==='sum') sub+=v; else if(c.t==='tot') tv+=v; });
    const base=tv>0?tv:sub; b.cols.forEach((c,k)=>{ if(c.t==='dis'){ const v=num(s.p[k]); dis+=c.m==='pct'?base*v/100:v; } }); return Math.max(0,base-Math.min(dis,base)); }
  const perUSD=c=>c==='USD'?1:c==='JPY'?(typeof JPY_PER_USD==='number'?JPY_PER_USD:150):(typeof FX==='number'?FX:18.5);
  const rate=(from,to)=>{ if(!from||!to||from===to) return 1; return perUSD(to)/perUSD(from); };
  const scur=(b,s)=>s.cur||b.cur;
  let CURB=null; const tot=s=>calcT(CURB,s)*rate(scur(CURB,s),CURB.cur);
  const phold=(b,k)=>{ const c=b.cols[k]; if(c.name) return c.name; if(c.t==='dis') return A('Discount','Descuento','割引'); if(c.t==='tot') return 'Total'; return 'Price '+(b.cols.slice(0,k+1).filter(x=>x.t!=='dis').length); };
  function sync(q){
    const b=bx(q); q.sups=q.sups||[];
    for(let i=0;i<4;i++){ const s=b.s[i], o=q.sups[i]||(q.sups[i]={n:'',p:'',l:'',tq:''}); o.n=s.n||''; const T=tot(s); o.p=T>0?String(T):''; const ls=s.l.map(num).filter(x=>x>0); o.l=ls.length?String(Math.max.apply(null,ls)):''; o.tq=String(s.tq==null?'':s.tq); }
    const names=b.s.map(s=>s.n).filter(Boolean), best=bmScores(q).find(s=>s.best), bn=best?best.n:'';
    const manual=b.sel&&b.sel!==b.auto&&names.indexOf(b.sel)>=0;
    if(!manual) b.sel=bn; b.auto=bn;
    const idx=b.sel?q.sups.findIndex(x=>x.n&&x.n===b.sel):-1; q.sel=idx>=0?String(idx):''; q.reason=b.just||'';
  }
  const vcode=n=>{ try{ const nz=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(), st=s=>nz(s).replace(/\b(sa|de|cv|rl|sapi|sc|inc|co|ltd)\b/g,' ').replace(/\s+/g,' ').trim(); const k=nz(n); if(!k) return ''; const V=(typeof ALVN!=='undefined'?ALVN:[]); let v=V.find(x=>nz(x[1])===k); if(!v){ const t=st(n); if(t){ v=V.find(x=>st(x[1])===t); if(!v){ const c=V.filter(x=>{ const u=st(x[1]); return u&&(u.indexOf(t)===0||t.indexOf(u)===0); }); if(c.length===1) v=c[0]; } } } return v?v[0]:''; }catch(e){ return ''; } };

  /* ---- celdas del Excel original (bmWrites del código original) ---- */
  const nf2=x=>Number(x).toLocaleString('en-US',{maximumFractionDigits:2});
  function fxNote(){ return A('System exchange rate: 1 USD = '+nf2(perUSD('MXN'))+' MXN · '+nf2(perUSD('JPY'))+' JPY. Each supplier\'s prices are converted to the evaluation currency.','Tipo de cambio del sistema: 1 USD = '+nf2(perUSD('MXN'))+' MXN · '+nf2(perUSD('JPY'))+' JPY. Los precios de cada proveedor se convierten a la moneda de evaluación.','システム為替：1 USD = '+nf2(perUSD('MXN'))+' MXN・'+nf2(perUSD('JPY'))+' JPY。各サプライヤーの価格は評価通貨に換算されます。'); }
  function convNote(b,s){ const c=scur(b,s); if(c===b.cur) return ''; const T=calcT(b,s); return T>0?('≈ '+money(T*rate(c,b.cur),b.cur)+' ('+A('at','a TC','レート')+' 1 '+c+' = '+Number(rate(c,b.cur)).toLocaleString('en-US',{maximumFractionDigits:4})+' '+b.cur+')'):''; }
  /* ---- columnas de conceptos en el Excel: se reparten D..I en tantas ranuras como conceptos (máx. 6) ---- */
  const GX=[123,196,263,330,397,464,531], GL='DEFGHI';
  function slotsOf(b){ const n=Math.max(3,Math.min(6,b.cols.length)), W={3:[2,2,2],4:[2,2,1,1],5:[2,1,1,1,1],6:[1,1,1,1,1,1]}[n]; let cum=0; return W.map(w=>{ const sl={c:GL[cum],w:w,i:cum,px:GX[cum+w]-GX[cum]}; cum+=w; return sl; }); }
  const trunc=(t,px)=>{ t=String(t||'').replace(/\s+/g,' ').trim(); const mx=Math.max(5,Math.floor(px/6.6)); return t.length>mx?t.slice(0,mx-1)+'…':t; };
  function layoutM(M,b){ const sl=slotsOf(b); if(b.cols.length<=3) return M; const MB=Object.assign({},M,{cells:Object.assign({},M.cells),merges:Object.assign({},M.merges),borders:M.borders.slice(),styles:M.styles.slice(),fonts:M.fonts.slice()});
    MB.fonts.push(Object.assign({},M.fonts[M.styles[16].f],{sz:9})); const FS=MB.fonts.length-1; MB.styles.push(Object.assign({},M.styles[16],{f:FS})); const SS=MB.styles.length-1;
    [20,22,23,24,25].forEach(r=>GL.split('').forEach(c=>{ delete MB.cells[c+r]; delete MB.merges[c+r]; }));
    const y1=M.rowY[21],y2=M.rowY[25]; MB.borders=MB.borders.filter(x=>!(x[0]===x[2]&&Math.abs(x[1]-y1)<1&&Math.abs(x[3]-y2)<1&&(x[0]===263||x[0]===397||x[0]===531)));
    sl.forEach(s=>{ MB.cells[s.c+'20']=[14,null,null]; MB.merges[s.c+'20']=[s.w,2]; [22,23,24,25].forEach(r=>{ MB.cells[s.c+r]=[s.w===1?SS:16,null,null]; if(s.w>1) MB.merges[s.c+r]=[s.w,1]; }); MB.borders.push([GX[s.i+s.w],y1,GX[s.i+s.w],y2,'thin','000000']); });
    return MB; }
  async function layoutXlsx(zip,xml,b){ const sl=slotsOf(b); if(b.cols.length<=3) return xml; let SS=63;
    let st=await zip.file('xl/styles.xml').async('string');
    const fm=/<fonts count="(\d+)"[^>]*>([\s\S]*?)<\/fonts>/.exec(st), fl=fm[2].match(/<font>[\s\S]*?<\/font>|<font\/>/g), xm=/<cellXfs count="(\d+)">([\s\S]*?)<\/cellXfs>/.exec(st), xl=xm[2].match(/<xf [^>]*\/>|<xf [^>]*[^\/]>[\s\S]*?<\/xf>/g);
    const fid=+/fontId="(\d+)"/.exec(xl[63])[1]; let nf=fl[fid].replace(/<sz val="[^"]*"\/>/,'<sz val="9"/>'); const nfid=fl.length;
    st=st.replace(fm[0],fm[0].replace('count="'+fm[1]+'"','count="'+(fl.length+1)+'"').replace('</fonts>',nf+'</fonts>'));
    const nx=xl[63].replace(/fontId="\d+"/,'fontId="'+nfid+'"').replace(/ applyFont="1"/,'').replace('<xf ','<xf applyFont="1" ');
    st=st.replace(xm[0],xm[0].replace('count="'+xm[1]+'"','count="'+(xl.length+1)+'"').replace('</cellXfs>',nx+'</cellXfs>')); SS=xl.length; zip.file('xl/styles.xml',st);
    const setS=(x,ref,sid)=>x.replace(new RegExp('<c r="'+ref+'"( s="\\d+")?'),'<c r="'+ref+'" s="'+sid+'"');
    GL.split('').forEach(c=>{ xml=setS(xml,c+'20',67); xml=setS(xml,c+'21',68); });
    sl.forEach(s=>{ [22,23,24,25].forEach(r=>{ for(let q=0;q<s.w;q++) xml=setS(xml,GL[s.i+q]+r,s.w===1?SS:63); }); });
    xml=xml.replace(/<mergeCell ref="[D-I](?:20|21|22|23|24|25):[D-I](?:20|21|22|23|24|25)"\/>/g,'');
    let add=''; sl.forEach(s=>{ const l=GL[s.i], e=GL[s.i+s.w-1]; add+='<mergeCell ref="'+l+'20:'+e+'21"/>'; if(s.w>1) [22,23,24,25].forEach(r=>{ add+='<mergeCell ref="'+l+r+':'+e+r+'"/>'; }); });
    xml=xml.replace(/<mergeCells count="\d+">([\s\S]*?)<\/mergeCells>/,(a,body)=>{ const cnt=(body+add).match(/<mergeCell /g).length; return '<mergeCells count="'+cnt+'">'+body+add+'</mergeCells>'; });
    return xml; }
  function writes(r){
    const q=r.rfq, b=bx(q), W=[];
    const s=(c,v)=>W.push({c:c,t:'s',v:v==null?'':String(v)}), n=(c,v)=>W.push({c:c,t:'n',v:(v===''||v==null||isNaN(v))?'':Number(v)});
    s('I6',q.buyer||''); s('U6',q.rfqNo||'');
    const SR=[['D11','G11','I11'],['D12','G12','I12'],['D13','G13','I13'],['D14','G14','I14']];
    b.s.forEach((x,i)=>{ s(SR[i][0],fit(SR[i][0],x.n)); s(SR[i][1],vcode(x.n)); s(SR[i][2],fit(SR[i][2],x.c)); });
    b.s.forEach((x,i)=>{ const sn=fit('C'+(22+i),x.n); s('C'+(22+i),sn); s('C'+(33+i),fit('C'+(33+i),x.n)); });
    const ds=(q.tech||[]).map(x=>x.d).filter(Boolean); ['O9','O11','O14'].forEach((c,i)=>s(c,ds[i]||''));
    s('E19',b.cur||'');
    const used=b.s.some(x=>tot(x)>0), SL=slotsOf(b), mins=[];
    SL.forEach((sl,k)=>{ const c=b.cols[k]; s(sl.c+'20',c?trunc((c.name||(used?phold(b,k):'')),sl.px):''); });
    b.s.forEach((x,i)=>{ const rt=rate(scur(b,x),b.cur); let sub=0,tv=0; b.cols.forEach((c,k)=>{ const v=num(x.p[k]); if(c.t==='sum') sub+=v; else if(c.t==='tot') tv+=v; }); const base=tv>0?tv:sub;
      SL.forEach((sl,k)=>{ const c=b.cols[k]; let v=''; if(c){ const raw=num(x.p[k]); if(c.t==='dis') v=raw?-(c.m==='pct'?base*raw/100:raw)*rt:''; else v=raw*rt; v=(v===''||!isFinite(v))?'':(Number(v.toFixed(2))||''); } n(sl.c+(22+i),v); });
      const T=tot(x); if(T>0) n('J'+(22+i),Number(T.toFixed(2))); if(x.n&&T>0) mins.push(T); });
    if(mins.length) n('J26',Number(Math.min.apply(null,mins).toFixed(2)));
    s('E30',b.lunit||'');
    ['D32','F32','H32'].forEach((c,i)=>s(c,b.lh[i]||String(i+1)));
    const LV=[['D33','F33','H33'],['D34','F34','H34'],['D35','F35','H35'],['D36','F36','H36']];
    b.s.forEach((x,i)=>[0,1,2].forEach(k=>n(LV[i][k],num(x.l[k])||'')));
    s('F42',fit('F42',b.sel||'')); s('D43',b.just||'');
    SIGB.forEach(sr=>{ const g=q.sigs&&q.sigs[sr.k]; const nm=g?g.name:((ownerOf(r,sr.k)||{}).name||''); s(sr.n,nm); if(g&&g.date) s(sr.d,fmtDT(new Date(g.date))); });
    return W;
  }
  async function disp(r){
    const EX=window.__kxEx, K=await EX.loadKt(), W=writes(r), sigs=[];
    for(const sr of SIGB){ const p=await EX.prepSig(EX.sigSrc(r,sr.k)); if(p) sigs.push({key:sr.k,anchor:sr.an,src:p.src,w:p.w,h:p.h}); }
    const bb=bx(r.rfq), MB=layoutM(K.M.bm,bb), res=K.D.compute(MB,W);
    return {K,W,sigs,M:MB,bb,dl:K.D.buildSheet(MB,res.values,{signatures:sigs,charts:CH})};
  }
  /* ---- vista previa del Excel (izquierda) ---- */
  const C={key:'',html:'',busy:''};
  const keyOf=r=>{ try{ return (BMM?'m':'n')+JSON.stringify(writes(r))+'|'+SIGB.map(sr=>{ const u=window.__kxEx.sigSrc(r,sr.k); return u?u.length:0; }).join(','); }catch(e){ return String(Math.random()); } };
  function refreshDom(){ document.querySelectorAll('.kx-v[data-key="sheet"]').forEach(h=>{ const c=h.querySelector('.kx-c'); if(c){ c.innerHTML=C.html; h._layout&&h._layout(); } }); }
  function bmSheet(r){
    const k=keyOf(r);
    if(k!==C.key&&C.busy!==k){ C.busy=k; disp(r).then(d=>{ if(C.busy===k){ C.key=k; C.html='<div class="kxo">'+d.K.D.toSVG(d.dl,{idPrefix:'kxb_'})+'</div>'; C.busy=''; refreshDom(); } }).catch(err=>{ console.warn('BM',err); C.busy=''; }); }
    return C.html||`<div style="width:1200px;padding:60px 0;text-align:center;font:14px Arial;color:#666;background:#fff">${A('Loading the Benchmark format…','Cargando el formato Benchmark…','ベンチマーク様式を読み込み中…')}</div>`;
  }
  const sh0=window.__kxSheet; window.__kxRfqSheet=sh0; window.__kxSheet=function(r){ return (isBm(r)||(r&&r.rfq&&r.rfq.stage==='done'))?bmSheet(r):(sh0?sh0.apply(this,arguments):''); };

  /* ---- panel derecho ---- */
  window.__kxBmRight=function(r,sigs,returned){
    const q=r.rfq, b=bx(q), st=q.stage, ci=SIDX[st]; if(st==='bm_staff'&&!q.buyer&&myRoles(r).length){ try{ q.buyer=profile().name; }catch(e){} } sync(q);
    const sec=(n,title,body)=>`<section class="kx-s"><h4><span class="kx-nn">${n}</span>${title}</h4>${body}</section>`;
    const drf=q.bmDraft&&st==='bm_staff'?`<div class="note-banner" style="margin:0"><p>💾 ${A('Draft saved','Borrador guardado','下書き保存済')}: <b>${E(fmtDT(new Date(q.bmDraft.at)))}</b> · ${A('it appears in your inbox under Benchmark → Draft.','aparece en tu bandeja de entrada en Benchmark → Draft.','受信トレイのベンチマーク → 下書きに表示されます。')}</p></div>`:'';
    if(st!=='bm_staff'){
      return returned+`<section class="kx-s"><h4><span class="kx-nn">${ci+1}</span>${E(stageT(STAGES[ci]))}</h4><p class="help" style="margin:0 0 8px">${I['h.'+st]?t('h.'+st):''}</p>${hankoStrip(r,'bm')}</section>`
        +`<section class="kx-s">${bmSummary(q)}</section><section class="kx-s"><h4>${A('Signature','Firma','署名')}</h4>${sigs}</section>`;
    }
    const specs=(q.tech||[]).filter(x=>x.d).slice(0,3).map(x=>`<li>${E(x.d)}${x.q?' — '+E(x.q):''} ${x.u?E(unitL(x.u)):''}</li>`).join('')||'<li>—</li>';
    const cur=['MXN','USD','JPY'].map(c=>`<option value="${c}" ${b.cur===c?'selected':''}>${c}</option>`).join('');
    const lu=[['D',A('D — Days','D — Días','D — 日')],['W',A('W — Weeks','W — Semanas','W — 週')],['M',A('M — Months','M — Meses','M — 月')]].map(x=>`<option value="${x[0]}" ${b.lunit===x[0]?'selected':''}>${x[1]}</option>`).join('');
    const nameOf=(s,i)=>s.n||A('Supplier','Proveedor','サプライヤー')+' '+(i+1);
    const sup=b.s.map((s,i)=>`<div class="bmx-card"><div class="bmx-h"><span class="ix">${i+1}</span><b>${A('Supplier','Proveedor','サプライヤー')} ${i+1}${i===0?' *':''}</b><small class="hint" data-bmv="${i}">${E(vcode(s.n)||(s.n?'—':''))}</small></div>
      <input class="in" data-k="bmx.s.${i}.n" value="${E(s.n)}" list="supList" placeholder="${E(A('Supplier name','Nombre del proveedor','サプライヤー名'))}">
      <div class="row2" style="margin-top:6px;grid-template-columns:1fr"><select class="in" data-k="bmx.s.${i}.c"><option value="">${E(A('Core business','Giro / core business','主要事業'))}</option>${(GIROS.map(g=>g.t).concat(s.c&&!GIROS.some(g=>g.t===s.c)?[s.c]:[])).map(g=>`<option value="${E(g)}" ${s.c===g?'selected':''}>${E(g)}</option>`).join('')}</select></div></div>`).join('');
    const CUR3=[['USD','USD — Dólar'],['MXN','MXN — Peso'],['JPY','JPY — Yen']];
    const TL={sum:A('Add','Sumar','加算'),tot:'Total',dis:A('Discount','Descuento','割引')};
    const prH=b.cols.map((c,k)=>`<div class="bmx-cc"><input class="in" data-k="bmx.cols.${k}.name" value="${E(c.name)}" placeholder="${E(phold(b,k))}"><div class="bmx-ct"><span class="bmx-tag t-${c.t}">${E(TL[c.t])}${c.t==='dis'?(c.m==='pct'?' %':' $'):''}</span>${b.cols.length>1?`<button type="button" class="bmx-x" data-bmcol="del" data-k="${k}" title="${E(A('Remove','Quitar','削除'))}">✕</button>`:''}</div></div>`).join('');
    const pr=b.s.map((s,i)=>`<div class="bmx-pr"><div class="bmx-pn"><span data-bmn="${i}">${E(nameOf(s,i))}</span><b data-bmt="${i}">${tot(s)>0?E(money(tot(s),b.cur)):'—'}</b></div><div class="bmx-cs"><select class="in" data-k="bmx.s.${i}.cur" title="${E(A('Currency of this supplier','Moneda de este proveedor','このサプライヤーの通貨'))}">${CUR3.map(c=>`<option value="${c[0]}" ${scur(b,s)===c[0]?'selected':''}>${c[1]}</option>`).join('')}</select><small class="hint" data-bmc="${i}">${E(convNote(b,s))}</small></div><div class="bmx-pg">${b.cols.map((c,k)=>`<input class="in" data-k="bmx.s.${i}.p.${k}" type="number" min="0" step="any" inputmode="decimal" value="${E(s.p[k])}" placeholder="${E(phold(b,k)+(c.t==='dis'?(c.m==='pct'?' %':''):''))}">`).join('')}</div></div>`).join('');
    const ldH=[0,1,2].map(k=>`<input class="in" data-k="bmx.lh.${k}" value="${E(b.lh[k])}" placeholder="${k+1}">`).join('');
    const ld=b.s.map((s,i)=>`<div class="bmx-pr"><div class="bmx-pn"><span data-bmn="${i}">${E(nameOf(s,i))}</span></div><div class="row3">${[0,1,2].map(k=>`<input class="in" data-k="bmx.s.${i}.l.${k}" type="number" min="0" step="any" inputmode="decimal" value="${E(s.l[k])}" placeholder="${E(b.lh[k]||String(k+1))}">`).join('')}</div></div>`).join('');
    const bmA=q.bmAtts||[], canE=q.stage==='bm_staff', fq=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB', nsup=b.s.filter(s=>String(s.n||'').trim()).length;
    const quo=`<p class="hint" style="margin:0 0 8px">${A('Attach the quotation of each supplier (PDF or image). Required to send for review.','Anexa la cotización de cada proveedor (PDF o imagen). Es obligatorio para enviar a revisión y firma.','各サプライヤーの見積書（PDFまたは画像）を添付してください。送信に必須です。')}${nsup?` <b>${bmA.length}/${nsup}</b>`:''}</p><div class="bmx-qs">${bmA.length?bmA.map(a=>`<div class="bmx-q"><span>${a.kind==='img'?'🖼️':'📄'}</span><div class="bmx-qn"><b title="${E(a.name)}">${E(a.name)}</b><small>${fq(a.o)} → ${fq(a.c)}</small></div><button type="button" class="btn sm" data-bmq="view" data-id="${a.id}">${A('View','Ver','表示')}</button>${canE?`<button type="button" class="btn sm" data-bmq="del" data-id="${a.id}" title="${E(A('Remove','Quitar','削除'))}">✕</button>`:''}</div>`).join(''):`<p class="hint" id="bmx-noq" style="margin:4px 0">${A('No quotations attached yet.','Aún no hay cotizaciones anexadas.','見積書はまだありません。')}</p>`}</div>${canE?`<div class="bmx-qu"><label class="btn sm primary" for="bmx-file">📎 ${A('Add quotations','Agregar cotizaciones','見積書を追加')}</label><input type="file" id="bmx-file" multiple accept="application/pdf,image/*,.pdf" hidden><span class="hint" id="bmx-qmsg"></span></div>`:''}`;
    const names=b.s.map(s=>s.n).filter(Boolean), best=b.auto;
    const opts=`<option value="">${t('f.select')}</option>`+names.map(n=>`<option value="${E(n)}" ${b.sel===n?'selected':''}>${E(n)}${n===best?' · '+t('bm.best'):''}</option>`).join('');
    return returned+drf
     +sec(1,A('Benchmark data','Datos del Benchmark','ベンチマークデータ'),`<div class="row2">${fld(t('bm.buyer'),inp('buyer',q.buyer),1)}${fld('RFQ',ro(q.rfqNo))}</div><div class="lbl">${A('SPEC considerations (from the approved RFQ)','Consideraciones de SPEC (del RFQ aprobado)','仕様（承認済RFQより）')}</div><ul style="margin:4px 0 0;padding-left:18px;font-size:13px">${specs}</ul>`)
     +sec(2,A('Considered suppliers','Proveedores considerados','検討サプライヤー'),`<p class="hint" style="margin:0 0 8px">${A('Up to 4 suppliers. Pick from the KTMEX list or type a new one.','Hasta 4 proveedores. Elige de la lista de KTMEX o escribe uno nuevo.','最大4社。KTMEXの一覧から選択するか新規入力。')}</p>${sup}`)
     +sec(3,A('Quotations','Cotizaciones','見積書'),quo)
     +sec(4,A('Price comparison','Comparativo de precio','価格比較'),`<div class="row2">${fld(A('Evaluation currency','Moneda de evaluación','評価通貨'),`<select class="in" data-k="bmx.cur">${cur}</select>`,1)}<div></div></div><p class="hint" style="margin:0 0 8px">${E(fxNote())}</p><div class="bmx-lh"><div class="lbl" style="margin:0">${A('Concepts to evaluate','Conceptos por evaluar','評価項目')}</div>${b.cols.length<10?`<button type="button" class="bmx-add" data-bmcol="add" title="${E(A('Add a concept','Agregar un concepto','項目を追加'))}">+</button>`:''}</div><div class="bmx-pg">${prH}</div><div style="margin-top:10px">${pr}</div>`)
     +sec(5,A('Lead time','Tiempo de entrega','納期'),`<div class="row2">${fld(A('Unit','Unidad','単位'),`<select class="in" data-k="bmx.lunit">${lu}</select>`,1)}<div></div></div><div class="lbl">${A('Concepts to evaluate','Conceptos a evaluar','評価項目')}</div><div class="row3">${ldH}</div><div style="margin-top:8px">${ld}</div>`)
     +sec(6,A('Selected supplier','Proveedor seleccionado','選定サプライヤー'),`<div class="field"><label class="req">${A('Winner','Ganador','選定先')}</label><select class="in" id="bmx-sel" data-k="bmx.sel">${opts}</select></div><div class="field"><label class="req">${t('bm.reason')}</label>${area('bmx.just',b.just)}</div>`)
     +sec(7,A('Signature','Firma','署名'),sigs);
  };

  /* ---- actualización en vivo (totales, ganador, código) ---- */
  function live(){
    const r=activeReq(); if(!isBm(r)) return; const q=r.rfq, b=bx(q); sync(q);
    b.s.forEach((s,i)=>{ const g=giroOf(s.n); if(g&&(!s.c||s.c===s.cAuto)&&s.c!==g){ s.c=g; s.cAuto=g; const gs=document.querySelector('[data-k="bmx.s.'+i+'.c"]'); if(gs) gs.value=g; } if(!g&&s.cAuto&&s.c===s.cAuto){ s.c=''; s.cAuto=''; const gs=document.querySelector('[data-k="bmx.s.'+i+'.c"]'); if(gs) gs.value=''; } });
    b.s.forEach((s,i)=>{ const T=tot(s);
      document.querySelectorAll('[data-bmt="'+i+'"]').forEach(e=>{ e.textContent=T>0?money(T,b.cur):'—'; });
      document.querySelectorAll('[data-bmc="'+i+'"]').forEach(e=>{ e.textContent=convNote(b,s); });
      document.querySelectorAll('[data-bmn="'+i+'"]').forEach(e=>{ e.textContent=s.n||(A('Supplier','Proveedor','サプライヤー')+' '+(i+1)); });
      document.querySelectorAll('[data-bmv="'+i+'"]').forEach(e=>{ e.textContent=vcode(s.n)||(s.n?'—':''); }); });
    const sel=document.getElementById('bmx-sel');
    if(sel){ const names=b.s.map(s=>s.n).filter(Boolean), sig=names.join('|')+'|'+b.auto;
      if(sel.dataset.sig!==sig){ sel.dataset.sig=sig; sel.innerHTML=`<option value="">${t('f.select')}</option>`+names.map(n=>`<option value="${E(n)}">${E(n)}${n===b.auto?' · '+t('bm.best'):''}</option>`).join(''); }
      if(document.activeElement!==sel) sel.value=b.sel||''; }
    save();
  }
  const rl0=refreshLive; refreshLive=function(path){ try{ if(String(path).indexOf('bmx.')===0||path==='buyer') live(); }catch(e){} return rl0.apply(this,arguments); };
  const vs0=validateStage; validateStage=function(r,st){ try{ if(BMS.indexOf(st.k)>=0) sync(r.rfq); }catch(e){} const bad=vs0.apply(this,arguments);
    try{ if(st.k==='bm_staff'){ const q=r.rfq,b=bx(q); const mark=(sel,c)=>{ const e=document.querySelector(sel); e&&e.classList.toggle('bad',!!c); };
      mark('[data-k="bmx.s.0.n"]',!b.s[0].n); mark('[data-k="bmx.sel"]',q.sel===''); mark('[data-k="bmx.just"]',!String(b.just||'').trim());
      const mk=(sel,label)=>{ bad.push(label); const e=document.querySelector(sel); e&&e.classList.add('bad'); };
      const emp=v=>v===''||v==null||String(v).trim()==='';
      const ns=b.s.map((s,i)=>({s,i})).filter(x=>String(x.s.n||'').trim()), sn=x=>(x.s.n||'').slice(0,24);
      if(emp(b.lunit)) mk('[data-k="bmx.lunit"]',A('Lead time unit','Unidad del tiempo de entrega','納期の単位'));
      b.cols.forEach((c,k)=>{ if(emp(c.name)) mk('[data-k="bmx.cols.'+k+'.name"]',A('Concept name ','Nombre del concepto ','項目名 ')+(k+1)); });
      [0,1,2].forEach(k=>{ if(emp(b.lh[k])) mk('[data-k="bmx.lh.'+k+'"]',A('Lead time column name ','Nombre de columna del tiempo de entrega ','納期の列名 ')+(k+1)); });
      ns.forEach(x=>{ if(emp(x.s.c)) mk('[data-k="bmx.s.'+x.i+'.c"]',A('Core business — ','Giro — ','主要事業 — ')+sn(x));
        b.cols.forEach((c,k)=>{ if(c.t!=='dis'&&!(num(x.s.p[k])>0)) mk('[data-k="bmx.s.'+x.i+'.p.'+k+'"]',A('Price — ','Precio — ','価格 — ')+sn(x)+' / '+(c.name||phold(b,k))); });
        [0,1,2].forEach(k=>{ if(emp(x.s.l[k])) mk('[data-k="bmx.s.'+x.i+'.l.'+k+'"]',A('Lead time — ','Tiempo de entrega — ','納期 — ')+sn(x)+' / '+(b.lh[k]||(k+1))); }); });
      const na=(q.bmAtts||[]).length; if(na<Math.max(1,ns.length)){ bad.push(A('Attach the quotations ('+na+' of '+Math.max(1,ns.length)+')','Anexa las cotizaciones ('+na+' de '+Math.max(1,ns.length)+')','見積書を添付（'+na+'/'+Math.max(1,ns.length)+'）')); const bq=document.querySelector('label[for="bmx-file"]'); bq&&bq.classList.add('bad'); } } }catch(e){} return bad; };
  const ru0=ringiUSD; ringiUSD=function(r){ try{ const q=r.rfq, c=q.bmx&&q.bmx.cur; if(c&&c!==q.cur){ const b=bmScores(q).find(s=>s.i===+q.sel); if(b) return toUSD(b.p,c); } }catch(e){} return ru0.apply(this,arguments); };


  /* ---- cotizaciones del Benchmark ---- */
  document.addEventListener('change',async e=>{ if(!(e.target&&e.target.id==='bmx-file')) return; const r=activeReq(); if(!isBm(r)) return; const files=[...e.target.files]; e.target.value='';
    await window.__kxAttPut(r.rfq,'bmAtts',files,document.getElementById('bmx-qmsg')); try{ renderRfq(); }catch(x){ render(); } });
  document.addEventListener('click',async e=>{ const b=e.target.closest&&e.target.closest('[data-bmq]'); if(!b) return; const r=activeReq(); if(!isBm(r)) return; e.preventDefault();
    const a=(r.rfq.bmAtts||[]).find(x=>x.id===b.dataset.id); if(!a) return;
    if(b.dataset.bmq==='del'){ window.__kxAttRm(r.rfq,'bmAtts',a.id); try{ renderRfq(); }catch(x){ render(); } return; }
    const o=await window.__kxAttSrc(a); if(!o) { toast(A('The file is not available in this browser.','El archivo no está disponible en este navegador.','このブラウザではファイルを利用できません。'),true); return; }
    document.getElementById('bmq-ov')?.remove(); const ov=document.createElement('div'); ov.id='bmq-ov'; const url=a.kind==='img'?o.url:URL.createObjectURL(o.blob);
    ov.innerHTML=`<div class="bmq-b"><div class="bmq-h"><b>${E(a.name)}</b><button type="button" class="btn sm" id="bmq-x">✕</button></div>${a.kind==='img'?`<img src="${url}" alt="">`:`<embed src="${url}" type="${E(a.type||'application/pdf')}">`}</div>`;
    document.body.appendChild(ov); ov.addEventListener('mousedown',ev=>{ if(ev.target===ov||ev.target.id==='bmq-x') ov.remove(); }); });

  /* ---- (+) agregar concepto: ¿sumar, total o descuento? ---- */
  function addDlg(){
    document.getElementById('kx-cdlg')?.remove(); const d=document.createElement('div'); d.id='kx-cdlg'; let ty='sum', md='amt';
    d.innerHTML=`<div class="kxcd-b" role="dialog"><h3>${A('Add a concept to evaluate','Agregar concepto por evaluar','評価項目を追加')}</h3>
      <label>${A('Name','Nombre','名称')}</label><input type="text" id="kxcd-n" placeholder="${E(A('e.g. Freight, Installation, Volume discount','Ej. Flete, Instalación, Descuento por volumen','例：運賃、設置、数量割引'))}">
      <label>${A('What is this column?','¿Qué es esta columna?','この列は？')}</label>
      <div class="kxcd-seg" id="kxcd-t"><button type="button" data-v="sum" class="on">${A('Add','Sumar','加算')}<small>${A('adds to the total','se suma al total','合計に加算')}</small></button><button type="button" data-v="tot">Total<small>${A('is the final total','es el total final','最終合計')}</small></button><button type="button" data-v="dis">${A('Discount','Descuento','割引')}<small>${A('subtracts','se resta','差引')}</small></button></div>
      <div id="kxcd-m" hidden><label>${A('Discount as','Descuento en','割引の種類')}</label><div class="kxcd-seg" id="kxcd-mm"><button type="button" data-v="amt" class="on">${A('Amount','Monto','金額')}<small>$</small></button><button type="button" data-v="pct">${A('Percentage','Porcentaje','割合')}<small>%</small></button></div></div>
      <div class="kxcd-f"><button type="button" id="kxcd-c">${A('Cancel','Cancelar','キャンセル')}</button><button type="button" id="kxcd-ok" class="go">${A('Add','Agregar','追加')}</button></div></div>`;
    document.body.appendChild(d); const g=x=>d.querySelector(x);
    g('#kxcd-n').focus();
    const seg=(id,fn)=>g(id).addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; g(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); fn(b.dataset.v); });
    let auto=''; seg('#kxcd-t',v=>{ ty=v; g('#kxcd-m').hidden=v!=='dis'; const n=g('#kxcd-n'), cur=n.value.trim(); const nx=v==='tot'?'Total':v==='dis'?A('Discount','Descuento','割引'):''; if(cur===''||cur===auto){ n.value=nx; auto=nx; } }); seg('#kxcd-mm',v=>{ md=v; });
    g('#kxcd-c').onclick=()=>d.remove(); d.addEventListener('mousedown',e=>{ if(e.target===d) d.remove(); });
    g('#kxcd-ok').onclick=()=>{ const r=activeReq(); if(!isBm(r)) return d.remove(); const b=bx(r.rfq); if(b.cols.length>=6){ toast(A('Maximum 6 concepts (the Excel format holds 6).','Máximo 6 conceptos (el formato Excel admite 6).','最大6項目（Excel形式の上限）。'),true); return; }
      const nm=g('#kxcd-n').value.trim(); b.cols.push({t:ty,m:ty==='dis'?md:'amt',name:nm}); b.s.forEach(x=>x.p.push('')); sync(r.rfq); save(); d.remove(); try{ renderRfq(); }catch(e){ render(); } };
    d.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='kxcd-n'){ e.preventDefault(); g('#kxcd-ok').click(); } if(e.key==='Escape') d.remove(); });
  }
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-bmcol]'); if(!b) return; e.preventDefault(); const r=activeReq(); if(!isBm(r)) return;
    if(b.dataset.bmcol==='add'){ addDlg(); return; }
    const k=+b.dataset.k, q=r.rfq, bb=bx(q); if(bb.cols.length<=1) return; bb.cols.splice(k,1); bb.s.forEach(x=>x.p.splice(k,1)); sync(q); save(); try{ renderRfq(); }catch(x){ render(); } });
  /* ---- botón «Guardar como borrador (Draft)» ---- */
  function addDraftBtn(){
    const r=activeReq(); if(!r||!r.rfq||r.rfq.stage!=='bm_staff'||!myRoles(r).length) return;
    const row=document.querySelector('#main .kx-acts .btn-row'); if(!row||row.querySelector('[data-bmdraft]')) return;
    const b=document.createElement('button'); b.type='button'; b.className='btn'; b.setAttribute('data-bmdraft','1'); b.textContent='💾 '+A('Save as draft (Draft)','Guardar como borrador (Draft)','下書き保存（Draft）'); row.appendChild(b);
  }
  const rd0=renderRfqDemo; renderRfqDemo=function(){ const x=rd0.apply(this,arguments); try{ addDraftBtn(); }catch(e){} return x; };
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-bmdraft]'); if(!b) return; e.preventDefault();
    const r=activeReq(); if(!isBm(r)) return; sync(r.rfq); r.rfq.bmDraft={at:new Date().toISOString(),by:(function(){ try{ return profile().name; }catch(x){ return ''; } })()}; save();
    toast(A('Draft saved — find it in your inbox under Benchmark → Draft.','Borrador guardado — lo encuentras en tu bandeja de entrada en Benchmark → Draft.','下書きを保存しました。受信トレイのベンチマーク → 下書きにあります。'));
    setTimeout(()=>{ try{ setTab('inbox'); }catch(x){ try{ render(); }catch(_){} } },350); });
  /* al firmar y enviar, el borrador deja de serlo */
  const ss0=signSend; signSend=function(){ const r=activeReq(); const was=r&&r.rfq&&r.rfq.stage; const x=ss0.apply(this,arguments); try{ if(r&&r.rfq&&was==='bm_staff'&&r.rfq.stage!=='bm_staff') delete r.rfq.bmDraft; }catch(e){} return x; };

  /* ---- exportar Excel / PDF / HTML / ZIP con el formato original del Benchmark ---- */
  async function bmTpl(){ const X=window.__kxEx2; await X.xlReady(); const b64=(await window.cmpForms()), bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    const html=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); const k='var BM_TEMPLATE_XLSX_B64 = "', i=html.indexOf(k)+k.length; return html.slice(i,html.indexOf('"',i)); }
  async function bmXlsx(r){ const X=window.__kxEx2, d=await disp(r), tpl=await bmTpl(); const zip=await JSZip.loadAsync(tpl,{base64:true});
    let xml=await zip.file('xl/worksheets/sheet1.xml').async('string'); xml=await layoutXlsx(zip,xml,d.bb); xml=X.applyWrites(xml,d.W); xml=X.writeFormulaCaches(xml,d.M,d.W).xml; zip.file('xl/worksheets/sheet1.xml',xml);
    await X.embedSignatureImages(zip,d.M,d.sigs,500); return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}); }
  window.__kxBmBlob=async function(r,fmt){ if(fmt==='xlsx') return bmXlsx(r); const d=await disp(r), q=r.rfq; return d.K.D.toPDF([d.dl],'RFQ Bench Mark '+(q.rfqNo||'')+(q.bmx&&q.bmx.sel?' — '+q.bmx.sel:'')); };
  document.addEventListener('click',async e=>{ const b=e.target.closest&&e.target.closest('[data-kxe]'); if(!b) return; const r=activeReq(); if(!(isBm(r)||(r&&r.rfq&&r.rfq.stage==='done'))) return; const hv=b.closest('.kx-v'); if(hv&&hv.dataset.key&&hv.dataset.key!=='sheet') return; e.stopImmediatePropagation(); e.preventDefault();
    const old=b.textContent; b.disabled=true; b.textContent='…';
    try{ const q=r.rfq, fmt=b.dataset.kxe, X=window.__kxEx2, nm=X.safe(q.rfqNo||r.id)+'_'+X.safe(r.requester), base='Benchmark_'+nm+'_'+((q.stage==='done'||SIDX[q.stage]>SIDX.bm_srmanager)?'APROBADO':'avance'), title='RFQ Bench Mark '+(q.rfqNo||'')+(q.bmx&&q.bmx.sel?' — '+q.bmx.sel:'');
      let blob; if(fmt==='xlsx') blob=await bmXlsx(r); else { const d=await disp(r);
        if(fmt==='pdf') blob=await d.K.D.toPDF([d.dl],title);
        else { const z=new JSZip(); z.file(base+'.xlsx',await bmXlsx(r)); z.file(base+'.pdf',await d.K.D.toPDF([d.dl],title)); blob=await z.generateAsync({type:'blob'}); } }
      await scSaveBlob(blob,base+'.'+fmt);
    }catch(err){ console.warn('exportBM',err); toast(A('Could not generate the file: ','No se pudo generar el archivo: ','ファイルを生成できません：')+(err&&err.message||err),true); }
    b.disabled=false; b.textContent=old; },true);


  /* bandeja de entrada del comprador: marca los Benchmark guardados como borrador */
  function tagDrafts(){ try{ document.querySelectorAll('#main [data-gorfq]').forEach(b=>{ const r=S.reqs.find(x=>x.id===b.dataset.gorfq); const d=r&&r.rfq&&r.rfq.stage==='bm_staff'&&r.rfq.bmDraft; const old=b.querySelector('.kx-dtag'); if(d&&!old){ const p=document.createElement('span'); p.className='pill warn kx-dtag'; p.textContent='💾 '+A('Draft','Borrador (Draft)','下書き'); b.insertBefore(p,b.querySelector('.d')); } if(!d&&old) old.remove(); }); }catch(e){} }
  const ri0=renderInbox; renderInbox=function(){ const x=ri0.apply(this,arguments); tagDrafts(); setTimeout(tagDrafts,400); return x; };
  const css=document.createElement('style'); css.textContent=`.bmx-card{border:1px solid var(--line,#d0d5dd);border-radius:10px;padding:8px 10px;margin-bottom:8px;background:rgba(100,116,139,.05)}.bmx-h{display:flex;align-items:center;gap:8px;margin-bottom:6px}.bmx-h b{flex:1;font-size:13px}.bmx-h .ix{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#14A38B;color:#fff;font-size:11px;font-weight:700}.bmx-pr{margin-bottom:8px}.bmx-pn{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;margin-bottom:3px}.bmx-pn span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bmx-pn b{white-space:nowrap}.kx-r .row3 .in{min-width:0}.bmx-q{display:flex;align-items:center;gap:8px;border:1px solid var(--line,#d0d5dd);border-radius:10px;padding:7px 9px;margin-bottom:6px;background:var(--card,#fff)}.bmx-qn{flex:1;min-width:0}.bmx-qn b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bmx-qn small{color:var(--muted,#64748b);font-size:11.5px}.bmx-qu{display:flex;align-items:center;gap:10px;margin-top:6px}label.btn.bad{outline:2px solid #dc2626;outline-offset:1px}#bmq-ov{position:fixed;inset:0;z-index:10090;background:rgba(15,23,42,.55);display:grid;place-items:center;padding:16px}.bmq-b{background:#fff;border-radius:16px;width:min(900px,100%);height:min(86vh,100%);display:flex;flex-direction:column;overflow:hidden}.bmq-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#1f2430}.bmq-b embed,.bmq-b img{flex:1;min-height:0;width:100%;object-fit:contain;border:0}`;
  css.textContent+=`.bmx-cs{display:flex;align-items:center;gap:8px;margin-bottom:6px}.bmx-cs select{width:150px;min-height:34px;padding-top:4px;padding-bottom:4px;font-size:13px}.bmx-lh{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.bmx-add{width:30px;height:30px;border-radius:50%;border:0;background:#2f6fed;color:#fff;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 4px 10px rgba(47,111,237,.35)}.bmx-add:hover{background:#2459c9}
.bmx-pg{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:8px}.bmx-cc .in{width:100%}.bmx-ct{display:flex;align-items:center;justify-content:space-between;margin-top:3px;min-height:20px}.bmx-tag{font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;background:#e4edff;color:#2f6fed}.bmx-tag.t-dis{background:#fdeaea;color:#c0392b}.bmx-tag.t-tot{background:#e3f6ee;color:#13805a}.bmx-x{border:0;background:none;color:#94a3b8;cursor:pointer;font-size:13px;padding:2px 4px}.bmx-x:hover{color:#c0392b}
#kx-cdlg{position:fixed;inset:0;z-index:10080;background:rgba(15,23,42,.45);display:grid;place-items:center;padding:16px}.kxcd-b{background:#fff;color:#1f2430;border-radius:20px;padding:20px 22px;width:min(420px,100%);box-shadow:0 24px 60px rgba(0,0,0,.28);font:14px/1.35 system-ui,-apple-system,Segoe UI,sans-serif}.kxcd-b h3{margin:0 0 10px;font-size:17px}.kxcd-b label{display:block;font-weight:600;font-size:12.5px;color:#5b6477;margin:12px 0 5px}.kxcd-b input{width:100%;border:1.5px solid #e3e8f4;border-radius:12px;padding:10px 12px;font:inherit;outline:none}.kxcd-b input:focus{border-color:#2f6fed;box-shadow:0 0 0 3px rgba(47,111,237,.18)}
.kxcd-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.kxcd-seg button{border:1.5px solid #e3e8f4;background:#fff;border-radius:12px;padding:10px 6px;font:inherit;font-weight:700;cursor:pointer;color:#1f2430;display:flex;flex-direction:column;align-items:center;gap:2px}.kxcd-seg button small{font-weight:500;font-size:11px;color:#8a93a8}.kxcd-seg button.on{border-color:#2f6fed;background:#eef3ff;color:#2f6fed}.kxcd-seg button.on small{color:#5b86e8}
.kxcd-f{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}.kxcd-f button{border:1.5px solid #e3e8f4;background:#fff;border-radius:12px;padding:10px 18px;font:inherit;font-weight:700;cursor:pointer;color:#1f2430}.kxcd-f .go{background:#2f6fed;border-color:#2f6fed;color:#fff}`;
document.head.appendChild(css);
})();
