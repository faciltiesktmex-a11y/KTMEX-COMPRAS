/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: personalización por ventana (engrane) */
/* Personalización independiente por ventana (engrane) — página exterior */
(function(){
if(window.__wp) return;
var LS='ktmex.wp.v1', BS='ktmex.wp.base.v1';
function jget(k,d){ try{ return JSON.parse(localStorage.getItem(k)||'null')||d; }catch(e){ return d; } }
function jset(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
var LNG=function(){ try{ return LANG||'es'; }catch(e){ return 'es'; } };
var X={
 title:['Personalizar esta ventana','Customize this window','このウィンドウをカスタマイズ'],
 only:['Los cambios aplican solo a esta ventana y se guardan en tu perfil.','Changes apply to this window only and are saved to your profile.','変更はこのウィンドウのみに適用され、プロフィールに保存されます。'],
 theme:['Tema','Theme','テーマ'],
 def:['Predeterminado','Default','既定'],
 light:['Claro','Light','ライト'],
 dark:['Oscuro','Dark','ダーク'],
 accent:['Color de acento','Accent color','アクセントカラー'],
 fs:['Tamaño de letra','Font size','文字サイズ'],
 s:['Pequeña','Small','小'],m:['Normal','Normal','標準'],l:['Grande','Large','大'],
 dash:['Tipo de dashboard','Dashboard type','ダッシュボードの種類'],
 dashbtn:['Elegir tipo de dashboard…','Choose dashboard type…','ダッシュボードの種類を選ぶ…'],
 dashrst:['Usar el tipo predeterminado','Use the default type','既定の種類を使う'],
 bsk:['Diseño de la bandeja','Inbox design','受信トレイのデザイン'],
 reset:['Restablecer esta ventana','Reset this window','このウィンドウをリセット'],
 all:['Aplicar a todas mis ventanas','Apply to all my windows','すべてのウィンドウに適用'],
 close:['Cerrar','Close','閉じる'],
 auto:['Automático','Automatic','自動'],
 home:['Inicio','Home','ホーム']
};
function T(k){ var a=X[k]; return a?a[({es:0,en:1,ja:2})[LNG()]||0]:k; }
var BSKN=[['','Original','Original','オリジナル','#e2e8f0'],['a','Cristal turquesa','Turquoise glass','ターコイズグラス','linear-gradient(135deg,#14d4c0,#0b7fd0)'],['b','Neumórfico azul','Blue neumorphic','ブルーニューモーフィック','#e8eef6'],['d','Oscuro minimal','Minimal dark','ミニマルダーク','#23272c'],['w','Blanco y negro','Black & white','白黒','#fff']];
var AC=[['','#2563eb'],['t','#0d9488'],['v','#7c3aed'],['g','#16a34a'],['o','#ea580c'],['r','#dc2626'],['p','#db2777'],['s','#475569']];
var ACX={t:'#0d9488',v:'#7c3aed',g:'#16a34a',o:'#ea580c',r:'#dc2626',p:'#db2777',s:'#475569'};
function vis(e){ return !!e&&e.checkVisibility&&e.checkVisibility(); }
function MW(){ try{ var f=document.getElementById('compras-frame'), w=f&&f.contentWindow; return (w&&w.document&&w.__wpKeyM&&w.document.getElementById('main'))?w:null; }catch(e){ return null; } }
function uid(){ var w=MW(); try{ if(w){ var u=w.__wpUid&&w.__wpUid(); if(u) return u; } }catch(e){} return (window.__ktSimUser&&window.__ktSimUser.id)||'anon'; }
function wkey(){
  if(vis(document.getElementById('view-login'))) return null;
  if(vis(document.getElementById('view-home'))) return 'home';
  if(vis(document.getElementById('view-compra'))){ var w=MW(); if(!w) return null; try{ return w.__wpKeyM(); }catch(e){ return null; } }
  if(vis(document.getElementById('view-flujos'))) return 'flows';
  var vs=document.querySelectorAll('[id^=view-]'); for(var i=0;i<vs.length;i++){ if(vis(vs[i])) return vs[i].id; }
  return null;
}
function wlabel(k){
  if(k==='home') return T('home');
  if(k==='flows') return ({es:'Flujos de aprobación',en:'Approval flows',ja:'承認フロー'})[LNG()]||'Flujos';
  if(k.indexOf('m:')===0){ var w=MW(); try{ var x=w&&w.__wpLabelM&&w.__wpLabelM(); if(x) return x; }catch(e){} }
  var a=document.querySelector('nav .v82m.v81-active'); var t=a&&(a.querySelector('span')||a).textContent.trim();
  if(t) return t;
  var r=document.querySelector('#kxd .kd-i.on span:last-child'); return r?r.textContent.trim():k;
}
function allp(){ return jget(LS,{}); }
function getp(k){ var a=allp(), u=a[uid()]||{}; return u[k]||{}; }
function setp(k,o){ var a=allp(), id=uid(), u=a[id]=a[id]||{}; var p=u[k]=u[k]||{}; Object.keys(o).forEach(function(x){ if(o[x]===null) delete p[x]; else p[x]=o[x]; }); jset(LS,a); }
function base(){ var a=jget(BS,{}), id=uid(); var b=a[id]; if(!b){ var cur=localStorage.getItem('ktmex.wp.g0')||'classic'; b=a[id]={t:cur,ac:'',fs:''}; jset(BS,a); } return b; }
try{ if(!localStorage.getItem('ktmex.wp.g0')) localStorage.setItem('ktmex.wp.g0',KXT.cur()); }catch(e){}
function setBase(o){ var a=jget(BS,{}), id=uid(); a[id]=Object.assign(base(),o); jset(BS,a); }
var busy=0, cur=null, zoomed=[];
function setAccent(hex){
  var ds=[document.documentElement], w=MW(); if(w) ds.push(w.document.documentElement);
  ds.forEach(function(r,i){ var props=i===0?{'--blue':hex}:{'--accent':hex,'--plan':hex,'--d1':hex,'--blue':hex};
    Object.keys(props).forEach(function(p){ if(hex) r.style.setProperty(p,props[p]); else r.style.removeProperty(p); });
    if(i===1){ if(hex) r.style.setProperty('--on-accent','#ffffff'); else r.style.removeProperty('--on-accent'); } });
}
function setFs(fs,k){
  zoomed.forEach(function(e){ try{ e.style.zoom=''; }catch(x){} }); zoomed=[];
  if(!fs||k==='home') return; var z=fs==='s'?.9:fs==='l'?1.12:1; var el=null, w=MW();
  if(k&&k.indexOf('m:')===0&&w) el=w.document.getElementById('main'); else if(k==='flows') el=document.getElementById('view-flujos'); else if(k) el=document.getElementById(k);
  if(el&&z!==1){ el.style.zoom=z; zoomed.push(el); }
}
function wrapBsk(){ var w=MW(); if(!w||!w.__bsk||w.__bsk.__wp) return; var o=w.__bsk.set; w.__bsk.set=function(v){ o.call(this,v); if(!busy){ var k=wkey(); if(k) setp(k,{bsk:v}); } }; w.__bsk.__wp=1; }
function apply(k){
  if(!k) return; var p=getp(k), b=base(), w=MW();
  var t=p.t||b.t; try{ if(KXT.cur()!==t){ busy=1; KXT.set(t); busy=0; } }catch(e){ busy=0; }
  var ac=p.ac!==undefined?p.ac:b.ac; setAccent(ac?(ACX[ac]||ac):'');
  if(k==='flows'){ try{ if(ac) localStorage.setItem('kx-flow-acc',ACX[ac]||ac); else localStorage.removeItem('kx-flow-acc'); }catch(e){} }
  setFs(p.fs!==undefined?p.fs:b.fs,k);
  if(w&&w.__bsk){ wrapBsk(); if(b.bsk===undefined) setBase({bsk:w.__bsk.get()}); var tb=p.bsk!==undefined?p.bsk:(base().bsk||''); if(w.__bsk.get()!==tb){ busy=1; try{ w.__bsk.set(tb); }catch(e){} busy=0; } }
}
/* ---- engrane ---- */
var CSS='#wpg{position:fixed;top:12px;right:14px;z-index:2147482400;width:38px;height:38px;border-radius:50%;border:1px solid rgba(120,135,160,.35);background:rgba(255,255,255,.92);color:#33415c;display:none;place-items:center;cursor:pointer;box-shadow:0 4px 14px rgba(20,40,90,.16);padding:0;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:transform .2s}#wpg:hover{transform:rotate(40deg)}#wpg.on{display:grid}#wpg.dk{background:rgba(30,36,50,.92);color:#e6ebf5;border-color:rgba(255,255,255,.2)}'+
'#wpp{position:fixed;top:58px;right:14px;z-index:2147482500;width:min(360px,calc(100vw - 28px));max-height:calc(100vh - 76px);overflow:auto;border-radius:18px;padding:14px 16px 12px;background:#fff;color:#1f2a44;border:1px solid #e3eaf5;box-shadow:0 22px 56px rgba(15,30,70,.28);font:13px/1.35 Inter,system-ui,sans-serif;display:none}#wpp.on{display:block}'+
'#wpp.dk{background:#1b2130;color:#e6ebf5;border-color:#323b52}#wpp h4{margin:0;font-size:15px;font-weight:700}#wpp .wl{display:flex;align-items:center;justify-content:space-between;gap:8px}#wpp .wx{all:unset;cursor:pointer;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-size:16px;opacity:.7}#wpp .wx:hover{background:rgba(120,135,160,.18);opacity:1}'+
'#wpp .wn{margin:3px 0 10px;font-size:12px;opacity:.65}#wpp .wwin{display:inline-block;margin:0 0 6px;padding:2px 10px;border-radius:999px;background:rgba(37,99,235,.12);color:#2563eb;font-weight:700;font-size:12px}#wpp.dk .wwin{background:rgba(120,170,255,.16);color:#9cc0ff}'+
'#wpp h5{margin:14px 0 7px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.6;font-weight:700}#wpp .wc{display:flex;gap:6px;flex-wrap:wrap}#wpp .wc button,#wpp .wb{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 12px;border-radius:999px;border:1px solid rgba(120,135,160,.38);font-weight:600;font-size:12.5px}#wpp .wc button:hover,#wpp .wb:hover{background:rgba(120,135,160,.14)}#wpp .wc button.on{background:#2563eb;border-color:#2563eb;color:#fff}'+
'#wpp .wsw{display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:7px;max-height:150px;overflow:auto;padding:3px}#wpp .wsw button{all:unset;cursor:pointer;height:28px;border-radius:9px;border:2px solid transparent;box-shadow:0 0 0 1px rgba(120,135,160,.4);box-sizing:border-box}#wpp .wsw button.on{border-color:#2563eb;box-shadow:0 0 0 2px #2563eb}#wpp .wsw button:focus-visible{outline:2px solid #2563eb;outline-offset:2px}'+
'#wpp .wac{display:flex;gap:9px;flex-wrap:wrap}#wpp .wac button{all:unset;cursor:pointer;width:26px;height:26px;border-radius:50%;box-shadow:0 0 0 1px rgba(120,135,160,.4);position:relative}#wpp .wac button.on:after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:13px;font-weight:800}'+
'#wpp .wbk{display:flex;flex-direction:column;gap:5px}#wpp .wbk button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:10px;border:1px solid transparent}#wpp .wbk button:hover{background:rgba(120,135,160,.14)}#wpp .wbk button.on{border-color:#2563eb;background:rgba(37,99,235,.08)}#wpp .wbk i{width:20px;height:20px;border-radius:7px;box-shadow:0 0 0 1px rgba(120,135,160,.4);flex:none}'+
'#wpp .wf{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:1px solid rgba(120,135,160,.25)}#wpp .wf .wb{flex:1 1 auto;text-align:center}#wpp .wf .wb.p{background:#2563eb;border-color:#2563eb;color:#fff}';
var st=document.createElement('style'); st.id='wp-css'; st.textContent=CSS; document.head.appendChild(st);
var G=document.createElement('button'); G.id='wpg'; G.type='button'; G.setAttribute('data-nojt','1');
G.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
var P=document.createElement('div'); P.id='wpp'; P.setAttribute('role','dialog');
document.body.appendChild(G); document.body.appendChild(P);
function isDk(){ try{ var t=KXT.T[KXT.cur()]; return !!(t&&t.dark); }catch(e){ return false; } }
function themeName(id){ try{ return id==='classic'?'Clásico':(KXT.T[id]&&KXT.T[id].n)||id; }catch(e){ return id; } }
function panel(){
  var k=wkey(); if(!k){ P.classList.remove('on'); return; }
  var p=getp(k), b=base(), w=MW(), l=({es:1,en:2,ja:3})[LNG()]||1;
  var t=p.t||b.t, ac=p.ac!==undefined?p.ac:b.ac, fs=p.fs!==undefined?p.fs:b.fs, kd=false;
  try{ kd=KXT.T[t]&&KXT.T[t].dark; }catch(e){}
  var h='<div class="wl"><h4>'+T('title')+'</h4><button type="button" class="wx" data-wp="close" aria-label="'+T('close')+'">✕</button></div><span class="wwin">'+esc(wlabel(k))+'</span><div class="wn">'+T('only')+'</div>';
  h+='<h5>'+T('theme')+' · '+esc(themeName(t))+'</h5><div class="wc"><button type="button" data-wp="t:" class="'+(!p.t?'on':'')+'">'+T('def')+'</button><button type="button" data-wp="mode:l" class="'+(p.t&&!kd?'on':'')+'">☀ '+T('light')+'</button><button type="button" data-wp="mode:d" class="'+(p.t&&kd?'on':'')+'">☾ '+T('dark')+'</button></div>';
  h+='<div class="wsw" style="margin-top:8px">';
  try{ KXT.ORDER.forEach(function(id){ var tt=id==='classic'?{n:'Clásico',sw:['#0B1730','#2463EB','#F3F6FA']}:KXT.T[id]; if(!tt||!tt.sw) return; var s=tt.sw; h+='<button type="button" data-wp="t:'+id+'" class="'+(p.t===id?'on':'')+'" title="'+esc(tt.n)+'" style="background:linear-gradient(90deg,'+s[0]+' 0 34%,'+s[1]+' 34% 67%,'+s[2]+' 67%)"></button>'; }); }catch(e){}
  h+='</div>';
  h+='<h5>'+T('accent')+'</h5><div class="wac">'+AC.map(function(a){ var on=(a[0]===''?!ac:ac===a[0]); return '<button type="button" data-wp="ac:'+a[0]+'" class="'+(on?'on':'')+'" title="'+(a[0]===''?T('auto'):a[1])+'" style="background:'+(a[0]===''?'conic-gradient(#2563eb,#0d9488,#7c3aed,#ea580c,#2563eb)':a[1])+'"></button>'; }).join('')+'</div>';
  if(k!=='home') h+='<h5>'+T('fs')+'</h5><div class="wc">'+[['s','s'],['','m'],['l','l']].map(function(f){ return '<button type="button" data-wp="fs:'+f[0]+'" class="'+(fs===f[0]?'on':'')+'" style="font-size:'+(f[0]==='s'?11:f[0]==='l'?15:13)+'px">'+T(f[1])+'</button>'; }).join('')+'</div>';
  if(k.indexOf('m:bdash')===0||k.indexOf('m:dash')===0){ h+='<h5>'+T('dash')+'</h5><div class="wc"><button type="button" class="wb" data-wp="dk">▤ '+T('dashbtn')+'</button>'+(('dk' in p)?'<button type="button" class="wb" data-wp="dkr">'+T('dashrst')+'</button>':'')+'</div>'; }
  if(w&&w.__bsk&&k.indexOf('m:inbox')===0){ var cb=p.bsk!==undefined?p.bsk:(b.bsk||''); h+='<h5>'+T('bsk')+'</h5><div class="wbk">'+BSKN.map(function(x){ return '<button type="button" data-wp="bsk:'+x[0]+'" class="'+(cb===x[0]?'on':'')+'"><i style="background:'+x[4]+'"></i>'+x[l]+'</button>'; }).join('')+'</div>'; }
  try{ if(window.kxCmt) h+=window.kxCmt.gear(); }catch(e){}
  h+='<div class="wf"><button type="button" class="wb" data-wp="reset">'+T('reset')+'</button><button type="button" class="wb p" data-wp="all">'+T('all')+'</button></div>';
  if(P.__h!==h){ var sc=P.scrollTop; P.innerHTML=h; P.__h=h; P.scrollTop=sc; }
  P.classList.toggle('dk',isDk());
}
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function openP(on){ if(on===undefined) on=!P.classList.contains('on'); P.classList.toggle('on',on); if(on){ P.__h=null; panel(); } }
G.addEventListener('click',function(e){ e.stopPropagation(); openP(); });
document.addEventListener('click',function(e){ if(P.classList.contains('on')&&!P.contains(e.target)&&!G.contains(e.target)) openP(false); },true);
document.addEventListener('keydown',function(e){ if(e.key==='Escape') openP(false); });
function darkId(){ try{ var d=null; try{ d=localStorage.getItem('kx-last-dark'); }catch(e){} if(d&&KXT.T[d]&&KXT.T[d].dark) return d; var o=KXT.ORDER.filter(function(k){ return KXT.T[k]&&KXT.T[k].dark; })[0]; return o||'glass'; }catch(e){ return 'glass'; } }
function lightId(){ try{ var d=localStorage.getItem('kx-last-light'); if(d&&(d==='classic'||(KXT.T[d]&&!KXT.T[d].dark))) return d; }catch(e){} return 'classic'; }
P.addEventListener('click',function(e){
  var b=e.target.closest('[data-wp]'); if(!b) return; e.stopPropagation(); var a=b.getAttribute('data-wp'), k=wkey(); if(!k) return; var i=a.indexOf(':'), c=i<0?a:a.slice(0,i), v=i<0?'':a.slice(i+1), w=MW();
  if(c==='close'){ openP(false); return; }
  if(c==='t'){ setp(k,{t:v||null}); }
  else if(c==='mode'){ setp(k,{t:v==='d'?darkId():lightId()}); }
  else if(c==='ac'){ setp(k,{ac:v}); }
  else if(c==='fs'){ setp(k,{fs:v}); }
  else if(c==='bsk'){ setp(k,{bsk:v}); }
  else if(c==='cl'){ try{ window.kxCmt.setLay(v); }catch(x){} }
  else if(c==='dk'){ openP(false); try{ if(w&&w.KTDLH&&w.KTDLH.tplModal) w.KTDLH.tplModal(); }catch(x){} return; }
  else if(c==='dkr'){ setp(k,{dk:null}); try{ w&&w.eval('render()'); }catch(x){} }
  else if(c==='reset'){ var a2=allp(), u=a2[uid()]; var hadDk=u&&u[k]&&('dk' in u[k]); if(u){ delete u[k]; jset(LS,a2); } if(hadDk){ try{ w&&w.eval('render()'); }catch(x){} } }
  else if(c==='all'){ var p=getp(k), bb=base(), o={t:p.t||bb.t,ac:p.ac!==undefined?p.ac:bb.ac,fs:p.fs!==undefined?p.fs:bb.fs}; if(p.bsk!==undefined) o.bsk=p.bsk; setBase(o); var a3=allp(), u3=a3[uid()]; if(u3){ Object.keys(u3).forEach(function(kk){ ['t','ac','fs','bsk'].forEach(function(f){ delete u3[kk][f]; }); }); jset(LS,a3); } }
  apply(k); P.__h=null; panel();
},true);
/* un cambio de tema hecho con los botones existentes se guarda solo para la ventana actual */
try{ var ks=KXT.set; KXT.set=function(id){ var r=ks.apply(this,arguments); if(!busy){ var k=wkey(); if(k){ setp(k,{t:id}); if(P.classList.contains('on')){ P.__h=null; panel(); } } } return r; }; }catch(e){}
function tick(){
  var k=wkey(), on=!!k; G.classList.toggle('on',on); G.classList.toggle('dk',isDk());
  if(!on){ if(P.classList.contains('on')) openP(false); cur=null; return; }
  wrapBsk();
  var sig=k+'|'+uid();
  if(sig!==cur){ cur=sig; apply(k); if(P.classList.contains('on')){ P.__h=null; panel(); } }
  else if(P.classList.contains('on')) panel();
}
setInterval(tick,350); tick();
window.__wp={apply:function(){ cur=null; tick(); },key:wkey,get:getp,base:base};
})();
