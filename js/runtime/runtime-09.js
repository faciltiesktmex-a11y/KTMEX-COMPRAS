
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
