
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
