/* KTMEX Compras V3.0 · Proveedores, calendario, listas, anexos revisados y estilos de firma */

/* --- antes runtime-09.js --- */
/* ===== Proveedores: uno por campo · solo los de la base de datos · búsqueda al escribir ===== */
(function(){
  if(window.__kxSup) return; window.__kxSup=1;
  const A=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  const nz=s=>String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  let IDX=null,IDXN=-1;
  const idx=()=>{ if(!IDX||IDXN!==SUPPLIERS.length){ IDX=SUPPLIERS.map(n=>({n:n,k:nz(n)})); IDXN=SUPPLIERS.length; } return IDX; };
  function resolve(v){ const k=nz(v); if(!k) return ''; const L=idx(); const ex=L.find(x=>x.k===k); if(ex) return ex.n;
    const c=L.filter(x=>x.k.indexOf(k)>=0||k.split(' ').every(w=>x.k.indexOf(w)>=0)); if(c.length===1) return c[0].n;
    const st=c.filter(x=>x.k.indexOf(k)===0); return st.length===1?st[0].n:null; }
  function search(v){ const ks=nz(v).split(' ').filter(Boolean), L=idx(); if(!ks.length) return L.slice(0,60);
    const r=L.filter(x=>ks.every(w=>x.k.indexOf(w)>=0)); const q=nz(v);
    r.sort((a,b)=>(a.k.indexOf(q)===0?0:1)-(b.k.indexOf(q)===0?0:1)||a.n.localeCompare(b.n)); return r.slice(0,60); }
  const splitV=s=>String(s||'').split(/\s*(?:[\/;,&]|\sy\s|\sand\s)\s*/i).map(x=>x.trim()).filter(Boolean);
  function fixSugg(q){ if(!q||!Array.isArray(q.sugg)) return; if(!q.sugg.some(s=>/[\/;,&]/.test(String(s||'')))) return;
    const out=[]; q.sugg.forEach(s=>splitV(s).forEach(p=>{ const n=resolve(p)||p; if(out.indexOf(n)<0) out.push(n); }));
    q.sugg=[0,1,2].map(i=>out[i]||''); }
  const nr0=newRfq; newRfq=function(r){ const q=nr0.apply(this,arguments); try{ fixSugg(q); }catch(e){} return q; };
  const rd0=renderRfqDemo; renderRfqDemo=function(){ try{ S.reqs.forEach(r=>r.rfq&&fixSugg(r.rfq)); }catch(e){} return rd0.apply(this,arguments); };
  try{ S.reqs.forEach(r=>r.rfq&&fixSugg(r.rfq)); }catch(e){}

  /* ---- solo valores de la base ---- */
  const isSup=el=>el&&el.tagName==='INPUT'&&el.dataset&&/^(sugg\.\d+|bmx\.s\.\d+\.n|sups\.\d+\.n)$/.test(el.dataset.k||'');
  const push=el=>{ el.dispatchEvent(new Event('input',{bubbles:true})); };
  document.addEventListener('change',e=>{ const el=e.target; if(!isSup(el)) return; const v=el.value.trim(); if(!v){ return; }
    const n=resolve(v);
    if(!n){ el.value=''; push(el); toast(A('“'+v+'” is not in the supplier database. Pick one from the list.','«'+v+'» no está en la base de proveedores. Elige uno de la lista.','「'+v+'」は仕入先データベースにありません。一覧から選択してください。'),true); return; }
    if(/^sugg\./.test(el.dataset.k)){ const dup=[...document.querySelectorAll('[data-k^="sugg."]')].some(o=>o!==el&&o.value.trim()===n); if(dup){ el.value=''; push(el); toast(A('That supplier is already selected.','Ese proveedor ya está seleccionado.','そのサプライヤーは選択済みです。'),true); return; } }
    if(n!==v){ el.value=n; push(el); } },true);

  /* ---- lista con búsqueda al escribir ---- */
  let pop=null,cur=null,act=-1,items=[];
  function close(){ if(pop){ pop.remove(); pop=null; } cur=null; act=-1; }
  function place(){ if(!pop||!cur) return; const b=cur.getBoundingClientRect(), h=Math.min(260,pop.scrollHeight), below=window.innerHeight-b.bottom;
    pop.style.left=b.left+'px'; pop.style.width=Math.max(b.width,240)+'px'; if(below<h+12&&b.top>h){ pop.style.top=(b.top-h-4)+'px'; } else pop.style.top=(b.bottom+4)+'px'; }
  function open(el){ cur=el; items=search(el.value); if(!pop){ pop=document.createElement('div'); pop.id='kx-sp'; pop.setAttribute('role','listbox'); document.body.appendChild(pop);
      pop.addEventListener('mousedown',ev=>{ const o=ev.target.closest('[data-i]'); if(!o) return; ev.preventDefault(); pick(+o.dataset.i); }); }
    act=-1; const q=nz(el.value);
    pop.innerHTML=items.length?items.map((x,i)=>`<div role="option" data-i="${i}">${hl(x.n,el.value)}</div>`).join(''):`<div class="kx-sp-e">${A('No match in the supplier database.','Sin coincidencias en la base de proveedores.','データベースに該当なし。')}</div>`;
    place(); }
  function hl(n,v){ const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); const t=v.trim(); if(!t) return e(n); const i=n.toLowerCase().indexOf(t.toLowerCase()); return i<0?e(n):e(n.slice(0,i))+'<b>'+e(n.slice(i,i+t.length))+'</b>'+e(n.slice(i+t.length)); }
  function pick(i){ const x=items[i]; if(!x||!cur) return; const el=cur; el.value=x.n; close(); push(el); el.dispatchEvent(new Event('change',{bubbles:true})); }
  function mark(){ if(!pop) return; pop.querySelectorAll('[data-i]').forEach((o,i)=>{ o.classList.toggle('on',i===act); if(i===act) o.scrollIntoView({block:'nearest'}); }); }
  document.addEventListener('focusin',e=>{ const el=e.target; if(!(el&&el.tagName==='INPUT'&&el.getAttribute&&(el.getAttribute('list')==='supList'||el.dataset.kxsl))) return; el.dataset.kxsl='1'; el.removeAttribute('list'); el.setAttribute('autocomplete','off'); open(el); });
  document.addEventListener('input',e=>{ const el=e.target; if(el&&el.dataset&&el.dataset.kxsl&&el===document.activeElement) open(el); });
  document.addEventListener('keydown',e=>{ if(!pop||!cur||e.target!==cur) return;
    if(e.key==='ArrowDown'){ e.preventDefault(); act=Math.min(items.length-1,act+1); mark(); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); act=Math.max(0,act-1); mark(); }
    else if(e.key==='Enter'){ if(act>=0){ e.preventDefault(); pick(act); } else if(items.length===1){ e.preventDefault(); pick(0); } }
    else if(e.key==='Escape'||e.key==='Tab'){ close(); } });
  document.addEventListener('focusout',e=>{ if(e.target===cur) setTimeout(()=>{ if(document.activeElement!==cur) close(); },120); });
  window.addEventListener('scroll',place,true); window.addEventListener('resize',place);
  const css=document.createElement('style'); css.textContent='#kx-sp{position:fixed;z-index:10050;max-height:260px;overflow:auto;background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#cbd5e1);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:4px}#kx-sp [data-i]{padding:8px 10px;border-radius:7px;cursor:pointer;font-size:13.5px;line-height:1.3}#kx-sp [data-i].on,#kx-sp [data-i]:hover{background:rgba(37,99,235,.12)}#kx-sp b{color:#1d4ed8}#kx-sp .kx-sp-e{padding:10px;font-size:13px;color:#64748b}';
  document.head.appendChild(css);
})();

;/* --- antes runtime-11.js --- */
/* ===== Listas desplegables: tarjeta blanca con detalles azules ===== */
(function(){
  if(window.__kxDd) return; window.__kxDd=1;
  const A=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nz=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  let pop=null,cur=null,bd=null,opts=[],act=-1;
  const ok=el=>el&&el.tagName==='SELECT'&&!el.multiple&&!el.disabled&&!el.closest('header')&&el.id!=='profileSel'&&!el.hasAttribute('data-nodd');
  function close(){ if(pop){ pop.remove(); pop=null; } if(bd){ bd.remove(); bd=null; } cur=null; act=-1; }
  function place(){ if(!pop||!cur) return; if(window.innerWidth<560){ pop.classList.add('sheet'); pop.style.left=pop.style.top=pop.style.width=''; return; } pop.classList.remove('sheet');
    const b=cur.getBoundingClientRect(), h=pop.offsetHeight; let top=b.bottom+6; if(top+h>window.innerHeight-8) top=Math.max(8,b.top-h-6);
    pop.style.width=Math.max(b.width,200)+'px'; pop.style.left=Math.max(8,Math.min(b.left,window.innerWidth-pop.offsetWidth-8))+'px'; pop.style.top=top+'px'; }
  function list(q){ const ks=nz(q).split(/\s+/).filter(Boolean); let html='',n=0,lastG=null; opts=[];
    [...cur.querySelectorAll('option')].forEach(o=>{ const t=o.textContent.trim(); if(ks.length&&!ks.every(k=>nz(t).indexOf(k)>=0)) return;
      const g=o.parentNode.tagName==='OPTGROUP'?o.parentNode.label:null; if(g&&g!==lastG){ html+=`<div class="kxd-g">${E(g)}</div>`; } lastG=g;
      const i=opts.length; opts.push(o); const sel=o===cur.options[cur.selectedIndex];
      html+=`<div class="kxd-o${sel?' on':''}${o.disabled?' off':''}${o.value===''?' ph':''}" role="option" data-i="${i}"><span>${E(t)||'&nbsp;'}</span>${sel?'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>':''}</div>`; n++; });
    return n?html:`<div class="kxd-e">${A('No results','Sin resultados','該当なし')}</div>`; }
  function open(el){ close(); cur=el; const many=el.options.length>9;
    if(window.innerWidth<560){ bd=document.createElement('div'); bd.className='kxd-bd'; bd.addEventListener('mousedown',e=>{ e.preventDefault(); close(); }); bd.addEventListener('touchstart',()=>close(),{passive:true}); document.body.appendChild(bd); }
    pop=document.createElement('div'); pop.id='kx-dd'; pop.setAttribute('role','listbox');
    pop.innerHTML=(many?`<div class="kxd-s"><input type="text" placeholder="${E(A('Search…','Buscar…','検索…'))}" autocomplete="off"></div>`:'')+`<div class="kxd-l">${list('')}</div>`;
    document.body.appendChild(pop);
    pop.addEventListener('mousedown',e=>{ if(!e.target.closest('input')) e.preventDefault(); });
    pop.addEventListener('click',e=>{ const o=e.target.closest('[data-i]'); if(o) pick(+o.dataset.i); });
    const si=pop.querySelector('input'); if(si){ si.addEventListener('input',()=>{ pop.querySelector('.kxd-l').innerHTML=list(si.value); act=-1; place(); }); setTimeout(()=>si.focus(),30); }
    place(); const on=pop.querySelector('.on'); if(on) on.scrollIntoView({block:'nearest'}); el.classList.add('kxd-open'); }
  function pick(i){ const o=opts[i], el=cur; if(!o||o.disabled||!el) return; close(); el.classList.remove('kxd-open'); if(el.value!==o.value||true){ el.value=o.value; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); } el.focus(); }
  function mark(){ pop.querySelectorAll('[data-i]').forEach((o,i)=>{ o.classList.toggle('hov',i===act); if(i===act) o.scrollIntoView({block:'nearest'}); }); }
  const closeAll=()=>{ if(cur) cur.classList.remove('kxd-open'); close(); };
  document.addEventListener('mousedown',e=>{ const el=e.target; if(ok(el)){ e.preventDefault(); if(cur===el&&pop){ closeAll(); } else { el.focus(); open(el); } return; } if(pop&&!pop.contains(el)) closeAll(); },true);
  document.addEventListener('keydown',e=>{ const el=e.target;
    if(pop&&(el===cur||pop.contains(el))){ const nn=pop.querySelectorAll('[data-i]').length;
      if(e.key==='ArrowDown'){ e.preventDefault(); act=Math.min(nn-1,act+1); mark(); } else if(e.key==='ArrowUp'){ e.preventDefault(); act=Math.max(0,act-1); mark(); }
      else if(e.key==='Enter'){ e.preventDefault(); if(act>=0) pick(act); else if(nn===1) pick(0); } else if(e.key==='Escape'||e.key==='Tab'){ closeAll(); } return; }
    if(ok(el)&&(e.key==='Enter'||e.key===' '||(e.altKey&&e.key==='ArrowDown')||e.key==='F4')){ e.preventDefault(); open(el); } },true);
  window.addEventListener('resize',place); window.addEventListener('scroll',e=>{ if(pop&&!pop.contains(e.target)) place(); },true);
  const css=document.createElement('style'); css.textContent=`
  :root{--kx-ui:#2f6fed}
  #main select,#ov select,.kx-r select{-webkit-appearance:none;appearance:none;background-color:#fff!important;color:#1f2430;border:1.5px solid #e3e8f4!important;border-radius:12px!important;padding-right:36px!important;cursor:pointer;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%232f6fed' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 12px center!important;box-shadow:0 1px 2px rgba(31,36,48,.04)}
  #main select:hover,#ov select:hover{border-color:#bcd0fb!important}
  #main select:focus,#ov select:focus,select.kxd-open{outline:none!important;border-color:var(--kx-ui)!important;box-shadow:0 0 0 3px rgba(47,111,237,.18)!important}
  #kx-dd{position:fixed;z-index:10070;background:#fff;color:#1f2430;border:1px solid #e6ebf7;border-radius:16px;box-shadow:0 18px 50px rgba(31,36,48,.2);padding:6px;font:14px/1.3 system-ui,-apple-system,Segoe UI,sans-serif;max-width:calc(100vw - 16px)}
  #kx-dd *{box-sizing:border-box}
  #kx-dd .kxd-s{padding:4px 4px 6px}
  #kx-dd .kxd-s input{width:100%;border:1.5px solid #e3e8f4;border-radius:10px;padding:9px 12px;font:inherit;background:#f7f9fe;color:#1f2430;outline:none}
  #kx-dd .kxd-s input:focus{border-color:var(--kx-ui);background:#fff}
  #kx-dd .kxd-l{max-height:min(280px,50vh);overflow:auto}
  #kx-dd .kxd-o{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;cursor:pointer;color:#1f2430}
  #kx-dd .kxd-o span{min-width:0;overflow-wrap:anywhere}
  #kx-dd .kxd-o:hover,#kx-dd .kxd-o.hov{background:#eef3ff}
  #kx-dd .kxd-o.on{background:#e4edff;color:var(--kx-ui);font-weight:700}
  #kx-dd .kxd-o.ph{color:#9aa1b2}#kx-dd .kxd-o.off{opacity:.4;cursor:not-allowed}
  #kx-dd .kxd-g{padding:8px 12px 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8a93a8;font-weight:700}
  #kx-dd .kxd-e{padding:14px;color:#8a93a8;font-size:13px;text-align:center}
  .kxd-bd{position:fixed;inset:0;z-index:10069;background:rgba(15,23,42,.45)}
  #kx-dd.sheet{left:50%!important;top:auto!important;bottom:12px;transform:translateX(-50%);width:min(380px,calc(100vw - 20px))!important}
  /* calendario con el mismo azul */
  #kx-cal{--kx-ui:#2f6fed}`;
  document.head.appendChild(css);
})();

;/* --- antes runtime-12.js --- */
(function(){
  const meas=()=>{ try{ const k=document.querySelector('.kx'); if(k&&window.innerWidth>900){ const t=Math.round(k.getBoundingClientRect().top+window.scrollY+16); if(document.documentElement.style.getPropertyValue('--kxt')!==t+'px') document.documentElement.style.setProperty('--kxt',t+'px'); } }catch(e){} };
  setInterval(meas,400); window.addEventListener('resize',meas);
  try{ if(window.parent&&window.parent.KXT) window.parent.KXT.install(document); }catch(e){}
})();

;/* --- antes runtime-14.js --- */
/* Anexos revisados: el aprobador no firma ni envía hasta abrir todos los anexos; al abrirlos aparece una palomita verde */
(function(){
  const A=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  const AUTH=['requester','purchasing','bm_staff','ringi_pic','ringi_purchase'];
  const me=()=>{ try{ return profile().id||profile().name; }catch(e){ return ''; } };
  const isAppr=r=>{ try{ if(r&&r.__alta) return !!window.__kxAltaMine&&window.__kxAltaMine(r.rfq); const q=r&&r.rfq; return !!q&&q.stage!=='done'&&AUTH.indexOf(q.stage)<0&&myRoles(r).length>0; }catch(e){ return false; } };
  const needed=r=>{ if(r&&r.__alta) return (window.__kxAltaDocs?window.__kxAltaDocs(r):[]).map(d=>({id:d.key,name:d.title})); const q=r.rfq, RG=String(q.stage).indexOf('ringi_')===0, B=RG||String(q.stage).indexOf('bm_')===0, l=(RG?[{id:'ringi',name:'Ringi'}]:[]).concat([{id:'sheet',name:B?'Benchmark':A('RFQ format','Formato RFQ','RFQ様式')}]); if(B) l.push({id:'rfq',name:A('Linked RFQ','RFQ ligado','関連RFQ')}); (q.atts||[]).forEach(a=>l.push({id:a.id,name:a.name})); if(SIDX[q.stage]>=SIDX['bm_specialist']) (q.bmAtts||[]).forEach(a=>l.push({id:a.id,name:a.name})); return l; };
  const seenOf=(q,mk)=>{ const u=me(); q.seen=q.seen||{}; if(mk&&!q.seen[u]) q.seen[u]={}; return q.seen[u]||{}; };
  function mark(r,id){ try{ if(!isAppr(r)) return; if(!needed(r).some(x=>x.id===id)) return; const s=seenOf(r.rfq,true); if(s[id]) return; s[id]=Date.now(); if(r.__alta) alSave(); else save(); paint(); }catch(e){} }
  const HEY=()=>{ const w=({es:'Sin revisar',en:'Not reviewed',ja:'未確認'})[S.lang]||'Sin revisar'; return '<span class="kxv-hey" title="'+w+'"><svg viewBox="0 0 28 26" width="24" height="22" aria-hidden="true"><path d="M14 2.2 26 23.2H2z" fill="#facc15" stroke="#a16207" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 9v7" stroke="#000" stroke-width="2.6" stroke-linecap="round"/><circle cx="14" cy="19.4" r="1.5" fill="#000"/></svg></span>'; };
  const OK='<span class="kxv-ok" title="OK"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#16a34a"/><path d="M6.6 12.4l3.7 3.7 7.1-7.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  function paint(){ try{ const r=activeReq(); if(!r||!r.rfq||!isAppr(r)){ document.querySelectorAll('.kxv-ok,.kxv-hey').forEach(x=>x.remove()); document.querySelectorAll('.kxv-p,.kxv-d').forEach(x=>x.classList.remove('kxv-p','kxv-d')); return; } const s=seenOf(r.rfq,false), ids=needed(r).map(x=>x.id);
    document.querySelectorAll('[data-kxlt]').forEach(b=>{ const k=b.dataset.kxlt; if(ids.indexOf(k)<0) return; const has=b.querySelector('.kxv-ok'); b.classList.toggle('kxv-d',!!s[k]); b.classList.toggle('kxv-p',!s[k]); const hy=b.querySelector('.kxv-hey'); if(s[k]){ if(hy) hy.remove(); } else if(!hy) b.insertAdjacentHTML('afterbegin',HEY()); if(s[k]&&!has) b.insertAdjacentHTML('afterbegin',OK); });
    document.querySelectorAll('.kx-att').forEach(c=>{ const d=c.querySelector('[data-kxdoc]'); if(!d) return; const k=d.dataset.kxdoc, h=c.querySelector('.kx-ah'); if(!h||ids.indexOf(k)<0) return; const has=h.querySelector('.kxv-ok'); if(s[k]&&!has) h.insertAdjacentHTML('afterbegin',OK); });
  }catch(e){} }
  window.__kxAltaMissing=r=>{ try{ const s=seenOf(r.rfq,false); return needed(r).filter(x=>!s[x.id]); }catch(e){ return []; } };
  /* pestañas (visor de revisión): al abrir la pestaña de un anexo se marca */
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-kxlt]'); if(b){ const r=activeReq(); if(r) mark(r,b.dataset.kxlt); setTimeout(paint,60); return; }
    const c=e.target.closest&&e.target.closest('.kx-att'); if(c){ const d=c.querySelector('[data-kxdoc]'), r=activeReq(); if(d&&r) mark(r,d.dataset.kxdoc); } });
  /* tarjetas de anexos dentro de la solicitud: se consideran abiertas al verse ~1.2 s en pantalla */
  const T={}; let io=null;
  function watch(){ try{ const r=activeReq(); if(!r||!isAppr(r)) return; if(!io&&window.IntersectionObserver) io=new IntersectionObserver(es=>es.forEach(en=>{ const c=en.target, d=c.querySelector('[data-kxdoc]'); if(!d) return; const k=d.dataset.kxdoc;
      if(en.isIntersecting&&en.intersectionRatio>=.35){ if(!T[k]) T[k]=setTimeout(()=>{ const rr=activeReq(); rr&&mark(rr,k); },1200); } else if(T[k]){ clearTimeout(T[k]); delete T[k]; } }),{threshold:[.35,.6]});
    if(io) document.querySelectorAll('.kx-att:not([data-kxw])').forEach(c=>{ c.setAttribute('data-kxw','1'); io.observe(c); }); }catch(e){} }
  let lastTab='', lastN=0;
  function autoCur(){ try{ const r=activeReq(); if(!r||!isAppr(r)||!document.querySelector('.kx.rev,.kx-alta.rev')) return; const b=document.querySelector('.kx-lt button.on'), k=b?b.dataset.kxlt:'sheet'; if(k===lastTab&&++lastN>=1) mark(r,k); else if(k!==lastTab){ lastTab=k; lastN=0; } }catch(e){} }
  setInterval(()=>{ watch(); autoCur(); paint(); },900);
  /* el visor activo (pestaña abierta por defecto) cuenta como abierto si es un anexo */
  const vs=validateStage; validateStage=function(r,st){ const bad=vs.apply(this,arguments);
    try{ if(isAppr(r)&&AUTH.indexOf(st.k)<0){ const s=seenOf(r.rfq,false), miss=needed(r).filter(x=>!s[x.id]); if(miss.length){ bad.push(A('Open and review the attachments: ','Abrir y revisar los anexos: ','添付書類を開いて確認：')+miss.map(x=>x.name).join(', ')); } } }catch(e){} return bad; };
  const st=document.createElement('style'); st.textContent='.kxv-ok{display:inline-flex;align-items:center;margin:0 6px 0 2px;vertical-align:middle;flex:none;line-height:0}.kxv-ok svg{display:block}.kx-lt button.kxv-p{background:#FEF3C7;border-color:#F5B800;color:#6b4a00}.kx-lt button.kxv-d{background:#DCFCE7;border-color:#16a34a;color:#14532d}.kx-lt button.kxv-p.on,.kx-lt button.kxv-d.on{box-shadow:0 0 0 2px var(--kx-ui,#2f6fed)}.kx-lt button.on:not(.kxv-p):not(.kxv-d){background:var(--kx-ui,#2f6fed);color:#fff}@media(min-width:901px){.kx.rev{grid-template-columns:minmax(0,1.3fr) minmax(420px,.7fr)}.kx.rev .kx-l{display:grid;grid-template-columns:172px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:10px}.kx.rev .kx-lt{flex-direction:column;flex-wrap:nowrap;overflow-y:auto;overflow-x:hidden;padding:0 2px 0 0;gap:8px;height:100%;min-height:0}.kx.rev .kx-lt button{display:flex;align-items:center;white-space:normal;word-break:break-word;line-height:1.25;border-radius:12px;padding:10px 11px;border-width:1.5px}.kx.rev .kx-l>[data-kxdoc]{height:100%;min-height:0}.kx.rev .kx-r>section:has(.kx-atts){display:none}body:has(.kx.rev){overflow:hidden}body:has(.kx.rev) .wrap>.foot{display:none}body:has(.kx.rev) .wrap{padding-bottom:8px}}'; document.head.appendChild(st);
})();
(function(){ const s=document.createElement('style'); s.textContent='.kxv-hey{display:inline-flex;align-items:center;margin:0 6px 0 2px;vertical-align:middle;flex:none;line-height:0}.kxv-hey svg{display:block}'; document.head.appendChild(s); })();

;/* --- antes runtime-15.js --- */
(function(){ const st=document.createElement('style'); st.textContent='.kx.rev .hanko-strip{overflow:visible}.kx.rev .hk{flex:1 1 0;min-width:0}.kx.rev .hk .hr{font-size:10px;padding:3px 2px}.kx.rev .hk .hs{padding:2px}.kx.rev .hk .hs img{max-height:44px}.kx.rev .hk .hd{font-size:9.5px;padding:2px 2px 4px}.kx.rev .hk .seal{width:22px;height:22px;font-size:9px;right:2px}.kx.rev .wrapx{overflow-x:visible}.kx.rev .wrapx table{table-layout:fixed;width:100%}.kx.rev .wrapx th,.kx.rev .wrapx td{padding:5px 4px;font-size:11px;white-space:normal;word-break:break-word}'; document.head.appendChild(st); })();

;/* --- antes runtime-16.js --- */
(function(){ const st=document.createElement('style'); st.textContent='.kx-ap{background:#16a34a!important;color:#fff!important;border-color:#15803d!important;font-weight:700}.kx-ap[disabled],[data-kxa=discard][disabled]{opacity:.45;cursor:not-allowed}.kx-bar .kx-sw{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap}.kx-bar .kx-sw button{width:20px;height:20px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #94a3b8;padding:0}.kx-bar .kx-sw button[aria-pressed=true]{box-shadow:0 0 0 2px #0f172a;transform:scale(1.15)}'; document.head.appendChild(st); })();

;/* --- antes runtime-17.js --- */
(function(){ const st=document.createElement('style'); st.textContent='.kx-endd{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}.kx-endb{border:1px solid #cbd5e1;background:#fff;border-radius:10px;padding:9px 14px;font:600 13px system-ui,sans-serif;cursor:pointer;color:#0f172a}.kx-act{display:inline-block;margin:4px 0 2px;padding:4px 12px;border-radius:999px;background:#2F6FED;color:#fff;font:700 13px system-ui,sans-serif}.kx-endb:hover{background:#f1f5f9;border-color:#94a3b8}'; document.head.appendChild(st); })();

;/* --- antes runtime-18.js --- */
(function(){ const st=document.createElement('style'); st.textContent='.kxv-hey{display:inline-flex;align-items:center;margin:0 6px 0 2px;vertical-align:middle;flex:none;line-height:0}.kxv-hey svg{display:block}'; document.head.appendChild(st); })();
