/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: vista por dispositivo (PC / iPad / iPhone) */

/* V9.27.0 · Vista por dispositivo: PC / iPad / iPhone 18 Pro Max (botón flotante). */
(function(){
  var D=document, DEV={
    pc:{w:0,h:0},
    ipad:{w:820,h:1180,r:26,bz:16,name:'iPad'},
    phone:{w:440,h:956,r:48,bz:12,name:'iPhone 18 Pro Max'}
  };
  var T={es:{view:'Vista',pc:'PC',ipad:'iPad',phone:'iPhone 18 Pro Max',rot:'Girar',close:'Volver a PC',load:'Cargando…',title:'Vista por dispositivo'},
         en:{view:'View',pc:'PC',ipad:'iPad',phone:'iPhone 18 Pro Max',rot:'Rotate',close:'Back to PC',load:'Loading…',title:'Device view'},
         ja:{view:'表示',pc:'PC',ipad:'iPad',phone:'iPhone 18 Pro Max',rot:'回転',close:'PCに戻る',load:'読み込み中…',title:'デバイス表示'}};
  function L(){ var l='es'; try{ l=(typeof LANG!=='undefined'&&LANG)||'es'; }catch(e){} return T[l]||T.es; }
  function get(k,d){ try{ return localStorage.getItem(k)||d; }catch(e){ return d; } }
  function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  var css=D.createElement('style');
  css.textContent='#devbtn{display:inline-flex;gap:5px;align-items:center;margin-left:4px;padding:5px 9px;border:1px solid #334155;border-radius:8px;background:#1E293B;color:#fff;font:700 .68rem system-ui,sans-serif;cursor:pointer;white-space:nowrap}'+'#ktstrip{display:flex;justify-content:flex-end;align-items:center;gap:6px;padding:5px 14px;background:#0F172A;border-bottom:1px solid #1E293B;position:sticky;top:0;z-index:79}@media(max-width:1000px){#ktstrip{position:static;z-index:41}}#ktstrip #lang-switch{margin-left:0!important;display:flex!important}'+
  '#devbtn:hover{background:#1e3a8a}#devov{position:fixed;inset:0;z-index:2147483600;background:radial-gradient(circle at 50% 0,#1e293b,#020617);display:none;flex-direction:column;color:#fff;font:600 13px system-ui,sans-serif}'+
  '#devbar{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px 12px;background:rgba(2,6,23,.7);border-bottom:1px solid rgba(148,163,184,.25)}'+
  '#devbar button{border:1px solid rgba(148,163,184,.4);background:transparent;color:#e2e8f0;border-radius:10px;padding:7px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}'+
  '#devbar button.on{background:#2563eb;border-color:#2563eb;color:#fff}#devbar .x{background:#334155}'+
  '#devstage{flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;padding:10px}'+
  '#devframe{position:relative;background:#0b0b0d;box-shadow:0 20px 60px rgba(0,0,0,.6),inset 0 0 0 2px #3f3f46;transform-origin:center center}'+
  '#devframe iframe{display:block;border:0;background:#fff}#devpill{position:absolute;top:6px;left:50%;transform:translateX(-50%);width:110px;height:26px;border-radius:20px;background:#000;z-index:2;pointer-events:none}'+
  '#devdim{opacity:.7;font-weight:400}';
  D.head.appendChild(css);
  var btn=D.createElement('button'); btn.id='devbtn'; btn.type='button'; btn.setAttribute('data-nojt','1');
  var ov=D.createElement('div'); ov.id='devov'; ov.innerHTML='<div id="devbar"></div><div id="devstage"><div id="devframe"><div id="devpill"></div><iframe id="devfr" title="app"></iframe></div></div>';
  var strip=D.createElement('div'); strip.id='ktstrip'; D.body.insertBefore(strip,D.body.firstChild);
  function fillStrip(){ var ls=D.getElementById('lang-switch'); if(ls&&ls.parentNode!==strip) strip.appendChild(ls); if(!window.__FRAMED&&btn.parentNode!==strip) strip.appendChild(btn); if(typeof clk!=='undefined'){ if(clk.parentNode!==strip||strip.lastElementChild!==clk) strip.appendChild(clk); tick(); } }
  var clk=D.createElement('div'); clk.id='ktclock'; clk.setAttribute('data-nojt','1'); clk.setAttribute('data-notr','1');
  var cs=D.createElement('style'); cs.textContent='#ktclock{display:flex;flex-direction:column;gap:1px;margin-left:8px;padding-left:10px;border-left:1px solid #334155;color:#E2E8F0;font:600 .66rem/1.25 system-ui,sans-serif;white-space:nowrap;text-align:left;flex:none}#ktclock b{color:#93C5FD;font-weight:700;margin-right:4px}#ktclock span{opacity:.75;font-weight:500}@media (max-width:560px){#ktclock{font-size:.58rem;margin-left:4px;padding-left:6px}}'; D.head.appendChild(cs);
  function tick(){ var l='es'; try{ l=(typeof LANG!=='undefined'&&LANG)||'es'; }catch(e){} var loc={es:'es-MX',en:'en-US',ja:'ja-JP'}[l]||'es-MX', now=new Date();
    var f=function(tz,o){ try{ return new Intl.DateTimeFormat(loc,Object.assign({timeZone:tz},o)).format(now); }catch(e){ return ''; } };
    var mxD=f('America/Mexico_City',{weekday:'short',day:'numeric',month:'short',year:'numeric'}), mxT=f('America/Mexico_City',{hour:'2-digit',minute:'2-digit',hour12:false});
    var jpS=''; try{ jpS=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'long',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).format(now).replace(/(\d{1,2}):(\d{2})$/,' $1時$2分').replace(/\s+/g,' '); }catch(e){}
    var html='<div><b>MX</b>'+mxD+' · '+mxT+' hrs</div><div><b>JP</b>'+jpS+'</div>'; if(clk.__h!==html){ clk.__h=html; clk.innerHTML=html; } }
  fillStrip(); setInterval(fillStrip,700);
  if(window.__FRAMED){ btn.style.display='none'; }
  D.body.appendChild(ov);
  if(window.__FRAMED){ return; }
  var mode=get('ktmex_dev','pc'), land=get('ktmex_dev_land','0')==='1', loaded='';
  var srcPromise=null;
  function getSrc(){
    if(srcPromise) return srcPromise;
    srcPromise=(async function(){
      /* Siempre la versión actual: device.txt es una copia exacta de esta misma página (se publica junto con ella). */
      var r=await fetch('device.txt?v='+Date.now(),{cache:'no-store'}); if(!r.ok) throw new Error('HTTP '+r.status);
      return await r.text();
    })();
    return srcPromise;
  }
  function bar(){
    var t=L(), b=D.getElementById('devbar'); b.innerHTML='';
    var tt=D.createElement('span'); tt.textContent='📱 '+t.title; tt.style.marginRight='6px'; b.appendChild(tt);
    ['pc','ipad','phone'].forEach(function(k){ var x=D.createElement('button'); x.type='button'; x.textContent=t[k]; if(k===mode) x.className='on'; x.onclick=function(){ setMode(k); }; b.appendChild(x); });
    if(mode!=='pc'){
      var r=D.createElement('button'); r.type='button'; r.textContent='↻ '+t.rot; r.onclick=function(){ land=!land; set('ktmex_dev_land',land?'1':'0'); layout(); bar(); }; b.appendChild(r);
      var s=dims(); var d=D.createElement('span'); d.id='devdim'; d.textContent=s.w+' × '+s.h; b.appendChild(d);
      var c=D.createElement('button'); c.type='button'; c.className='x'; c.textContent='✕ '+t.close; c.onclick=function(){ setMode('pc'); }; b.appendChild(c);
    }
  }
  function dims(){ var d=DEV[mode]; return land?{w:d.h,h:d.w}:{w:d.w,h:d.h}; }
  function layout(){
    if(mode==='pc') return;
    var d=DEV[mode], s=dims(), f=D.getElementById('devframe'), fr=D.getElementById('devfr'), st=D.getElementById('devstage');
    var ex=(mode==='phone'&&!land)?26:0; f.style.padding=(d.bz+ex)+'px '+d.bz+'px '+d.bz+'px'; f.style.borderRadius=(d.r+d.bz)+'px'; fr.style.width=s.w+'px'; fr.style.height=s.h+'px'; fr.style.borderRadius=d.r+'px';
    D.getElementById('devpill').style.display=(mode==='phone'&&!land)?'block':'none';
    var W=s.w+2*d.bz, H=s.h+2*d.bz+ex, k=Math.min(1,(st.clientWidth-20)/W,(st.clientHeight-20)/H); if(!(k>0)) k=1;
    f.style.transform='scale('+k+')'; f.style.width=W+'px'; f.style.height=H+'px'; f.style.margin='0';
    st.style.gridTemplateColumns='minmax(0,1fr)'; f.style.justifySelf='center'; f.style.alignSelf='center';
    f.style.marginLeft=(-(W*(1-k))/2)+'px'; f.style.marginRight=(-(W*(1-k))/2)+'px'; f.style.marginTop=(-(H*(1-k))/2)+'px'; f.style.marginBottom=(-(H*(1-k))/2)+'px';
  }
  async function setMode(m){
    mode=m; set('ktmex_dev',m); bar();
    if(m==='pc'){ ov.style.display='none'; btn.style.visibility=''; D.body.style.overflow=''; var fr0=D.getElementById('devfr'); if(fr0){ fr0.srcdoc=''; loaded=''; } return; }
    ov.style.display='flex'; btn.style.visibility='hidden'; D.body.style.overflow='hidden'; layout();
    var fr=D.getElementById('devfr');
    if(!loaded){ try{ var html=await getSrc(); fr.srcdoc=html.replace('<head>','<head><script>window.__FRAMED=true;<\/script>'); loaded='1'; }catch(e){ fr.srcdoc='<p style="font:14px system-ui;padding:20px">'+L().load+' '+e+'</p>'; } }
    layout();
  }
  function paint(){ btn.textContent='📱 '+L().view; }
  btn.onclick=function(){ setMode(mode==='pc'?'phone':mode); };
  window.addEventListener('resize',layout);
  paint(); setInterval(paint,1500); bar();
  window.KTDEV={set:setMode};
  if(mode!=='pc') setMode(mode);
})();

