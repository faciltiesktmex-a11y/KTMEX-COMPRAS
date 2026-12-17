
/* ===== Selector de fechas: calendario en blanco con selector del color del tema ===== */
(function(){
  if(window.__kxCal) return; window.__kxCal=1;
  const A=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  const loc=()=>({en:'en-US',es:'es-MX',ja:'ja-JP'}[S.lang]||'es-MX');
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const parse=v=>{ const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(v||''); return m?new Date(+m[1],+m[2]-1,+m[3],12):null; };
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  let pop=null,cur=null,view=null,mode='days',bd=null;
  function close(){ if(pop){ pop.remove(); pop=null; } if(bd){ bd.remove(); bd=null; } cur=null; }
  function place(){ if(!pop||!cur) return; if(window.innerWidth<560){ pop.classList.add('sheet'); pop.style.cssText=''; return; } pop.classList.remove('sheet');
    const b=cur.getBoundingClientRect(), h=pop.offsetHeight, w=pop.offsetWidth; let top=b.bottom+6; if(top+h>window.innerHeight-8) top=Math.max(8,b.top-h-6);
    let left=Math.min(b.left,window.innerWidth-w-8); pop.style.left=Math.max(8,left)+'px'; pop.style.top=top+'px'; }
  function draw(){
    if(!pop||!cur) return; const sel=parse(cur.value), today=new Date(), mn=cur.min||'', mx=cur.max||'', L=loc();
    const y=view.getFullYear(), mo=view.getMonth(); let body='';
    if(mode==='days'){
      const first=new Date(y,mo,1), start=-first.getDay(), n=new Date(y,mo+1,0).getDate();
      const wd=[...Array(7)].map((_,i)=>new Intl.DateTimeFormat(L,{weekday:'short'}).format(new Date(2023,0,1+i)).replace('.','').slice(0,S.lang==='ja'?1:3).toUpperCase());
      let cells=''; const total=Math.ceil((n-start)/7)*7;
      for(let i=0;i<total;i++){ const d=new Date(y,mo,1+start+i,12), s=iso(d), out=d.getMonth()!==mo, dis=(mn&&s<mn)||(mx&&s>mx);
        cells+=`<button type="button" class="kxc-d${out?' out':''}${sel&&iso(sel)===s?' sel':''}${iso(today)===s?' today':''}" data-d="${s}" ${dis?'disabled':''}>${d.getDate()}</button>`; }
      body=`<div class="kxc-w">${wd.map(x=>`<span>${x}</span>`).join('')}</div><div class="kxc-g">${cells}</div>`;
    } else {
      const ms=[...Array(12)].map((_,i)=>`<button type="button" class="kxc-m${i===mo?' sel':''}" data-m="${i}">${cap(new Intl.DateTimeFormat(L,{month:'short'}).format(new Date(2023,i,1)).replace('.',''))}</button>`).join('');
      body=`<div class="kxc-mg">${ms}</div>`;
    }
    const title=mode==='days'?cap(new Intl.DateTimeFormat(L,{month:'long'}).format(view))+' '+y:String(y);
    const head=sel?cap(new Intl.DateTimeFormat(L,{weekday:'short',month:'short',day:'numeric'}).format(sel)):A('Select a date','Selecciona una fecha','日付を選択');
    pop.innerHTML=`<div class="kxc-top"><div class="kxc-sub">${A('Date','Fecha','日付')}</div><div class="kxc-big">${head}</div></div>
      <div class="kxc-nav"><button type="button" class="kxc-a" data-nav="-1" aria-label="prev">‹</button><button type="button" class="kxc-t" data-mode="1">${title} ▾</button><button type="button" class="kxc-a" data-nav="1" aria-label="next">›</button></div>${body}
      <div class="kxc-f"><button type="button" class="kxc-l" data-act="clear">${A('Clear','Borrar','消去')}</button><button type="button" class="kxc-l" data-act="today">${A('Today','Hoy','今日')}</button></div>`;
    place(); }
  function open(el){ if(cur===el&&pop) return; close(); cur=el; view=parse(el.value)||new Date(); view=new Date(view.getFullYear(),view.getMonth(),1,12); mode='days';
    if(window.innerWidth<560){ bd=document.createElement('div'); bd.className='kxc-bd'; bd.addEventListener('mousedown',e=>{ e.preventDefault(); close(); }); bd.addEventListener('touchstart',()=>close(),{passive:true}); document.body.appendChild(bd); }
    pop=document.createElement('div'); pop.id='kx-cal'; pop.setAttribute('role','dialog'); document.body.appendChild(pop);
    pop.addEventListener('mousedown',e=>e.preventDefault());
    pop.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!cur) return;
      if(b.dataset.d){ set(b.dataset.d); return; }
      if(b.dataset.nav){ if(mode==='days') view=new Date(view.getFullYear(),view.getMonth()+ +b.dataset.nav,1,12); else view=new Date(view.getFullYear()+ +b.dataset.nav,view.getMonth(),1,12); draw(); return; }
      if(b.dataset.mode){ mode=mode==='days'?'months':'days'; draw(); return; }
      if(b.dataset.m){ view=new Date(view.getFullYear(),+b.dataset.m,1,12); mode='days'; draw(); return; }
      if(b.dataset.act==='today'){ const t=iso(new Date()); if((cur.min&&t<cur.min)||(cur.max&&t>cur.max)){ view=new Date(); view.setDate(1); draw(); } else set(t); return; }
      if(b.dataset.act==='clear'){ set(''); } });
    draw(); }
  function set(v){ const el=cur; close(); if(!el) return; el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
  const isD=el=>el&&el.tagName==='INPUT'&&el.type==='date'&&!el.disabled;
  document.addEventListener('focusin',e=>{ const el=e.target; if(!isD(el)) return; el.readOnly=true; });
  document.addEventListener('click',e=>{ const el=e.target; if(isD(el)){ e.preventDefault(); e.stopPropagation(); open(el); } else if(pop&&!pop.contains(el)) close(); },true);
  document.addEventListener('keydown',e=>{ const el=e.target; if(isD(el)&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown')){ e.preventDefault(); open(el); } else if(e.key==='Escape'&&pop){ close(); } },true);
  window.addEventListener('resize',place); window.addEventListener('scroll',e=>{ if(pop&&!pop.contains(e.target)) place(); },true);
  const css=document.createElement('style'); css.textContent=`
  input[type=date]{cursor:pointer}
  #kx-cal{position:fixed;z-index:10060;width:304px;background:#fff;color:#1f2430;border:1px solid #e6e9f2;border-radius:18px;box-shadow:0 18px 50px rgba(31,36,48,.22);padding:0 0 10px;overflow:hidden;font:14px/1.3 system-ui,-apple-system,Segoe UI,sans-serif}
  #kx-cal .kxc-top{background:#fff;color:#1f2430;padding:16px 18px 4px}
  #kx-cal .kxc-sub{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#9aa1b2}
  #kx-cal .kxc-big{font-size:21px;font-weight:700;margin-top:2px}
  #kx-cal button{all:unset;box-sizing:border-box;font:inherit;color:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-align:center}#kx-cal *{box-sizing:border-box}
  #kx-cal .kxc-nav{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 4px}
  #kx-cal .kxc-a{width:32px;height:32px;border-radius:50%;font-size:20px;line-height:1;color:#6b7280}#kx-cal .kxc-t{display:inline-flex}
  #kx-cal .kxc-a:hover,#kx-cal .kxc-t:hover{background:#f1f3fa}
  #kx-cal .kxc-t{font-weight:700;font-size:15px;padding:6px 12px;border-radius:10px}
  #kx-cal .kxc-w,#kx-cal .kxc-g{display:grid;grid-template-columns:repeat(7,1fr);padding:0 12px;text-align:center}
  #kx-cal .kxc-w span{font-size:10.5px;font-weight:700;letter-spacing:.06em;color:var(--kx-ui,#2f6fed);padding:6px 0}
  #kx-cal .kxc-d{height:38px;margin:1px auto;width:38px;min-height:0;padding:0;border-radius:50%;font-size:13.5px;color:#1f2430}
  #kx-cal .kxc-d.out{color:#b7bcc9}
  #kx-cal .kxc-d:hover:not(:disabled){background:#eef1fb}
  #kx-cal .kxc-d.today{box-shadow:inset 0 0 0 1.5px var(--kx-ui,#2f6fed);font-weight:700}
  #kx-cal .kxc-d.sel{background:var(--kx-ui,#2f6fed);color:#fff;font-weight:700;box-shadow:0 4px 12px color-mix(in srgb,var(--kx-ui,#2f6fed) 45%,transparent)}
  #kx-cal .kxc-d:disabled{color:#d3d6df;cursor:not-allowed;text-decoration:line-through}
  #kx-cal .kxc-mg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px 14px}
  #kx-cal .kxc-m{padding:12px 0;border-radius:12px;font-weight:600;width:100%}
  #kx-cal .kxc-m:hover{background:#eef1fb}#kx-cal .kxc-m.sel{background:var(--kx-ui,#2f6fed);color:#fff}
  #kx-cal .kxc-f{display:flex;justify-content:space-between;padding:6px 16px 0}
  #kx-cal .kxc-l{color:var(--kx-ui,#2f6fed)!important;font-weight:700;font-size:13px;padding:6px 8px;border-radius:8px}#kx-cal .kxc-l:hover{background:#eef1fb}
  .kxc-bd{position:fixed;inset:0;z-index:10059;background:rgba(15,23,42,.45)}
  #kx-cal.sheet{left:50%!important;top:auto!important;bottom:16px;transform:translateX(-50%);width:min(340px,calc(100vw - 24px))}`;
  document.head.appendChild(css);
})();
