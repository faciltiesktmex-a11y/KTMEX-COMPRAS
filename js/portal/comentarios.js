/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: globos de comentarios entre personas (compartidos) */
/* Globos de comentarios: solo comentarios entre personas (no avisos del sistema) */
(function(){
if(window.kxCmt) return;
var K='ktmex.cmt.v1', CF='ktmex.cmt.cfg.v1', FK='ktmex.fotos.v1';
var X={
 title:['Comentarios','Comments','コメント'],
 nw:['Nuevo','New','新着'],
 open:['Ver documento','Open document','書類を開く'],
 mark:['Marcar leídos','Mark all read','すべて既読'],
 cfg:['Configurar globos','Bubble settings','バルーン設定'],
 lay:['Notificaciones · globos de comentarios','Notifications · comment bubbles','通知・コメントバルーン'],
 v:['Vertical (tarjetas pastel)','Vertical (pastel cards)','縦型（パステルカード）'],
 h:['Horizontal (filas)','Horizontal (rows)','横型（行）'],
 note:['Solo cambia los globos con foto. El círculo azul con el número siempre se muestra.','Only changes the photo bubbles. The blue circle with the number is always shown.','写真バルーンのみ変更されます。数字付きの青い丸は常に表示されます。'],
 now:['ahora','now','今'],
 alta:['Alta de proveedor','Supplier registration','サプライヤー登録'],
 rfq:['RFQ','RFQ','RFQ'],
 ringi:['Ringi','Ringi','稟議'],
 bench:['Benchmark','Benchmark','ベンチマーク'],
 who:['Comentario nuevo','New comment','新しいコメント']
};
function li(){ try{ return ({es:0,en:1,ja:2})[window.LANG||'es']||0; }catch(e){ return 0; } }
function tx(k){ var a=X[k]; return a?a[li()]:k; }
function jr(k,d){ try{ var v=JSON.parse(k===K?KTS.get(K):localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }
function jw(k,v){ try{ if(k===K) KTS.set(K,JSON.stringify(v)); else localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function norm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim(); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function me(){ return SESSION&&SESSION.user ? {id:SESSION.user.username,name:SESSION.user.nombre||SESSION.user.username} : {id:'',name:''}; }

function all(){ var a=jr(K,[]); return Array.isArray(a)?a:[]; }
function toMe(c,m){
  if(c.fromId&&c.fromId===m.id) return false;
  if(norm(c.fromName)&&norm(c.fromName)===norm(m.name)) return false;
  if((c.toIds||[]).indexOf(m.id)>-1) return true;
  var n=norm(m.name); return !!n&&(c.toNames||[]).some(function(x){ return norm(x)===n; });
}
function mineAll(){ var m=me(); return all().filter(function(c){ return toMe(c,m); }).sort(function(a,b){ return b.at-a.at; }); }
function unread(){ var m=me(); return mineAll().filter(function(c){ return !(c.read&&c.read[m.id]); }); }
function lay(){ var c=jr(CF,{}); return (c[me().id]==='h')?'h':'v'; }
function setLay(v){ var c=jr(CF,{}); c[me().id]=(v==='h'?'h':'v'); jw(CF,c); sig=''; tick(); }
function add(o){
  try{
    if(!o||!String(o.text||'').trim()) return;
    var ids=(o.toIds||[]).filter(function(x){ return x&&x!==o.fromId; }), seen={}; ids=ids.filter(function(x){ return seen[x]?false:(seen[x]=1); });
    var nms=(o.toNames||[]).filter(function(x){ return x&&norm(x)!==norm(o.fromName); });
    if(!ids.length&&!nms.length) return;
    var a=all(); a.push({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),doc:o.doc||'rfq',folio:o.folio||'',fromId:o.fromId||'',fromName:o.fromName||'',text:String(o.text).trim().slice(0,400),at:Date.now(),toIds:ids,toNames:nms,read:{}});
    if(a.length>200) a=a.slice(-200); jw(K,a); sig=''; tick();
  }catch(e){}
}
function markRead(id){ var m=me(), a=all(); a.forEach(function(c){ if(!id||c.id===id){ c.read=c.read||{}; if(toMe(c,m)) c.read[m.id]=1; } }); jw(K,a); }
function photo(id,name){
  
  try{ if(typeof fotoDe_==='function') return fotoDe_(name,id)||''; }catch(e){}
  return '';
}
function roleOf(c){
  var us=(window.KTP&&KTP.directory())||[], u=us.filter(function(x){ return x.username===c.fromId; })[0]||us.filter(function(x){ return norm(x.name)===norm(c.fromName); })[0];
  return u&&u.pos?u.pos:tx(c.doc);
}
function ini(n){ var t=String(n||'').trim().split(/\s+/).filter(Boolean); return ((t[0]||'?')[0]+((t[1]||'')[0]||'')).toUpperCase(); }
var COL=['#7c5cff','#0ea5a4','#ea580c','#db2777','#2563eb','#16a34a'];
function av(c,px){
  var f=photo(c.fromId,c.fromName), h=0, s=norm(c.fromName); for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0;
  var inner=f?'<img alt="" src="'+esc(f)+'">':'<span style="background:'+COL[h%COL.length]+'">'+esc(ini(c.fromName))+'</span>';
  return '<span class="cmav" style="width:'+px+'px;height:'+px+'px">'+inner+'</span>';
}
function ago(t){ var s=Math.max(0,(Date.now()-t)/1000); if(s<60) return tx('now'); if(s<3600) return Math.floor(s/60)+' min'; if(s<86400) return Math.floor(s/3600)+' h'; return Math.floor(s/86400)+' d'; }
var PAS=['#ede9fe','#fde6df','#dbeeff','#fff6c7','#dcf5e6'];
var css='#kx-cb{position:absolute!important;right:-5px!important;bottom:-5px!important;top:auto!important;left:auto!important;min-width:18px!important;width:auto!important;height:18px!important;padding:0 4px!important;margin:0!important;box-sizing:border-box!important;border-radius:999px!important;background:#2563eb!important;color:#fff!important;font:700 11px/18px Inter,system-ui,sans-serif!important;text-align:center!important;border:0!important;box-shadow:0 0 0 2px rgba(255,255,255,.95),0 2px 6px rgba(37,99,235,.5)!important;pointer-events:none;z-index:3;display:block!important}'
+'#kx-cg{position:fixed;z-index:2147483050;display:none;align-items:center;gap:7px;padding:7px 13px 7px 11px;border-radius:999px;background:rgba(255,255,255,.26);border:1px solid rgba(255,255,255,.6);-webkit-backdrop-filter:blur(12px) saturate(1.3);backdrop-filter:blur(12px) saturate(1.3);color:#fff;font:700 14px Inter,system-ui,sans-serif;text-shadow:0 1px 3px rgba(8,18,36,.8);box-shadow:0 8px 24px rgba(8,18,36,.28),inset 0 1px 0 rgba(255,255,255,.55);cursor:pointer;animation:kxcgin .35s cubic-bezier(.2,1.4,.4,1)}#kx-cg.on{display:flex}#kx-cg svg{filter:drop-shadow(0 1px 2px rgba(8,18,36,.5))}#kx-cg:hover{background:rgba(255,255,255,.4)}'
+'@keyframes kxcgin{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}'
+'#kx-cm{position:fixed;z-index:2147483100;display:none;font-family:Inter,system-ui,sans-serif;color:#13294b;animation:kxcgin .28s ease}#kx-cm.on{display:block}'
+'#kx-cm .cmh{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:7px 8px 7px 14px;border-radius:999px;background:rgba(15,27,54,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;font:800 13px Inter,sans-serif;box-shadow:0 8px 22px rgba(8,18,36,.28)}#kx-cm .cmh .sp{flex:1}'
+'#kx-cm .cmh button{background:rgba(255,255,255,.16);color:#fff;border-radius:999px;padding:5px 11px;font:700 11.5px Inter,sans-serif;cursor:pointer;border:1px solid rgba(255,255,255,.4)}#kx-cm .cmh button:hover{background:rgba(255,255,255,.3)}'
+'.cmav{display:inline-block;flex:none;border-radius:50%;overflow:hidden;vertical-align:middle}.cmav img{width:100%;height:100%;object-fit:cover;display:block}.cmav span{display:flex;width:100%;height:100%;align-items:center;justify-content:center;color:#fff;font:700 15px Inter,sans-serif}'
+'#kx-cm .cmc{cursor:pointer;transition:transform .15s,box-shadow .15s}#kx-cm .cmc:hover{transform:translateY(-2px)}'
+'#kx-cm .c1{display:flex;gap:14px;align-items:center;width:min(380px,calc(100vw - 150px));background:#fff;border-radius:22px;padding:14px 16px;box-shadow:0 18px 44px rgba(8,18,36,.3),0 0 0 1px rgba(219,230,247,.9)}'
+'#kx-cm .c1 .rg{flex:none;padding:3px;border-radius:50%;background:conic-gradient(#7c5cff,#22d3ee,#7c5cff)}#kx-cm .c1 .rg .cmav{border:2px solid #fff;box-sizing:border-box}'
+'#kx-cm .c1 .bd{min-width:0;flex:1}#kx-cm .c1 b{display:block;font:800 15px Inter,sans-serif;color:#0f1b36}#kx-cm .c1 .ro{font:500 12px Inter,sans-serif;color:#6b7a99;margin-top:1px}'
+'#kx-cm .tg{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}#kx-cm .tg i{font:700 10.5px Inter,sans-serif;font-style:normal;padding:3px 8px;border-radius:999px}.t1{background:#fff2dc;color:#b45309}.t2{background:#e6efff;color:#1d4ed8}'
+'#kx-cm .c1 p,#kx-cm .cv p,#kx-cm .ch p{margin:7px 0 0;font:500 12.5px/1.4 Inter,sans-serif;color:#33415c;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
+'#kx-cm .on1{flex:none;align-self:flex-start;background:#22c55e;color:#fff;font:800 11px Inter,sans-serif;padding:5px 11px;border-radius:999px;box-shadow:0 4px 10px rgba(34,197,94,.4)}'
+'#kx-cm .lst{display:flex;flex-direction:column;gap:10px;max-height:min(62vh,560px);overflow:auto;padding:2px 4px 8px 2px}'
+'#kx-cm .cv{display:flex;flex-direction:column;gap:2px;width:236px;border-radius:24px;padding:14px 16px 15px;box-shadow:0 14px 30px rgba(8,18,36,.22)}#kx-cm .cv .tp{display:flex;align-items:center;gap:10px}#kx-cm .cv b{font:800 14px Inter,sans-serif;color:#1d1b3a}#kx-cm .cv .tm{margin-left:auto;font:700 12px Inter,sans-serif;color:#4c4a78}#kx-cm .cv .fo{font:600 11.5px Inter,sans-serif;color:#5b5a85;margin-top:8px}'
+'#kx-cm .ch{display:flex;align-items:center;gap:12px;width:min(340px,calc(100vw - 150px));background:#fff;border-radius:20px;padding:11px 14px;box-shadow:0 12px 28px rgba(8,18,36,.22),0 0 0 1px rgba(219,230,247,.9)}#kx-cm .ch .rg{flex:none;padding:2.5px;border-radius:50%;background:conic-gradient(#2563eb,#22d3ee,#2563eb)}#kx-cm .ch .rg .cmav{border:2px solid #fff;box-sizing:border-box}'
+'#kx-cm .ch .bd{min-width:0;flex:1}#kx-cm .ch b{display:block;font:800 14px Inter,sans-serif;color:#0f1b36}#kx-cm .ch .ro{font:500 11.5px Inter,sans-serif;color:#6b7a99}#kx-cm .ch p{-webkit-line-clamp:1;margin-top:3px}'
+'#kx-cm .ch .go{flex:none;width:34px;height:34px;border-radius:50%;border:1.5px solid #2563eb;color:#2563eb;display:flex;align-items:center;justify-content:center;background:#fff}'
+'#kx-cm .c1 .ac{display:none}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
var IC='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
var GO='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
var CG=document.createElement('div'), CM=document.createElement('div'); CG.id='kx-cg'; CG.setAttribute('role','button'); CM.id='kx-cm';
document.body.appendChild(CG); document.body.appendChild(CM);
var opened=false, sig='';
function bellEl(){
  var a=document.getElementById('kd-bell'), b=document.getElementById('notif-bell'), r;
  [a,b].forEach(function(e){ if(!r&&e){ var q=e.getBoundingClientRect(); if(q.width>2&&q.height>2&&e.checkVisibility&&e.checkVisibility()) r=e; } });
  return r||null;
}
function place(bell){
  var q=bell.getBoundingClientRect(), dk=document.getElementById('kxd'), dr=dk?dk.getBoundingClientRect():null, left=Math.max(q.right+10,dr&&dr.width>2?dr.right+10:0);
  CG.style.left=left+'px'; CG.style.top=Math.max(8,q.top+q.height/2-17)+'px';
  if(opened){ var g=CG.getBoundingClientRect(); CM.style.left=(g.right+12)+'px'; var h=CM.offsetHeight; CM.style.top=Math.max(12,Math.min(innerHeight-h-12,q.bottom-h))+'px'; }
}
function body(U){
  if(U.length===1){ var c=U[0];
    return '<div class="cmc c1" data-cm="'+c.id+'"><span class="rg">'+av(c,54)+'</span><div class="bd"><b>'+esc(c.fromName)+'</b><div class="ro">'+esc(roleOf(c))+'</div><div class="tg"><i class="t1">'+esc(tx(c.doc))+'</i>'+(c.folio?'<i class="t2">'+esc(c.folio)+'</i>':'')+'</div><p>'+esc(c.text)+'</p></div><span class="on1">'+tx('nw')+'</span></div>';
  }
  var head='<div class="cmh">'+IC+'<span>'+tx('title')+' · '+U.length+'</span><span class="sp"></span><button type="button" data-cmact="gear">⚙ '+esc(tx('cfg'))+'</button><button type="button" data-cmact="all">'+esc(tx('mark'))+'</button></div>';
  var L=lay();
  var rows=U.slice(0,8).map(function(c,i){
    if(L==='v') return '<div class="cmc cv" data-cm="'+c.id+'" style="background:'+PAS[i%PAS.length]+'"><div class="tp"><span class="rg">'+av(c,42)+'</span><b>'+esc(c.fromName)+'</b><span class="tm">'+ago(c.at)+'</span></div><p>'+esc(c.text)+'</p><div class="fo">'+esc(tx(c.doc))+(c.folio?' · '+esc(c.folio):'')+'</div></div>';
    return '<div class="cmc ch" data-cm="'+c.id+'"><span class="rg">'+av(c,42)+'</span><div class="bd"><b>'+esc(c.fromName)+'</b><div class="ro">'+esc(tx(c.doc))+(c.folio?' · '+esc(c.folio):'')+' · '+ago(c.at)+'</div><p>'+esc(c.text)+'</p></div><span class="go">'+GO+'</span></div>';
  }).join('');
  return head+'<div class="lst">'+rows+'</div>';
}
function render(){
  var bell=bellEl(), U=bell?unread():[], n=U.length;
  var cb=document.getElementById('kx-cb');
  if(!bell||!n){ if(cb) cb.remove(); CG.classList.remove('on'); CM.classList.remove('on'); opened=false; return; }
  if(!cb||cb.parentNode!==bell){ if(cb) cb.remove(); cb=document.createElement('span'); cb.id='kx-cb'; bell.appendChild(cb); if(getComputedStyle(bell).position==='static') bell.style.position='relative'; }
  cb.textContent=n>99?'99+':String(n);
  CG.innerHTML=IC+'<span>'+(n>99?'99+':n)+'</span>'; CG.setAttribute('aria-label',tx('title')+' '+n); CG.classList.add('on');
  if(opened){ CM.innerHTML=body(U); CM.classList.add('on'); } else CM.classList.remove('on');
  place(bell);
}
function tick(){
  var bell=bellEl(), U=bell?unread():[], s=[me().id,lay(),opened?1:0,U.map(function(c){ return c.id; }).join(','),bell?Math.round(bell.getBoundingClientRect().left)+'/'+Math.round(bell.getBoundingClientRect().top):'-'].join('|');
  if(s!==sig){ sig=s; render(); } else if(bell&&U.length&&!document.getElementById('kx-cb')) render();
}
function close(){ if(opened){ opened=false; sig=''; tick(); } }
function go(c){
  markRead(c.id); opened=false; sig=''; tick();
  try{ var g=window.kxGate||function(f){ f(); }; g(function(){ ktBuyGo_(c.doc==='alta'?'alta':'inbox'); }); }catch(e){}
}
document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest) return;
  if(t.closest('#kx-cg')){ opened=!opened; sig=''; tick(); e.stopPropagation(); return; }
  var a=t.closest('#kx-cm [data-cmact]');
  if(a){ var v=a.getAttribute('data-cmact'); if(v==='all'){ markRead(''); opened=false; sig=''; tick(); } else if(v==='gear'){ opened=false; sig=''; tick(); var g=document.getElementById('wpg'); if(g) g.click(); } e.stopPropagation(); return; }
  var r=t.closest('#kx-cm [data-cm]');
  if(r){ var id=r.getAttribute('data-cm'), c=all().filter(function(x){ return x.id===id; })[0]; if(c) go(c); e.stopPropagation(); return; }
  if(opened&&!t.closest('#kx-cm')) close();
},true);
document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
window.addEventListener('storage',function(e){ if(e.key===K||e.key===CF){ sig=''; tick(); } });
window.addEventListener('resize',function(){ sig=''; tick(); });
setInterval(tick,500); tick();
function gear(){
  var L=lay();
  return '<h5>'+esc(tx('lay'))+'</h5><div class="wc"><button type="button" data-wp="cl:v" class="'+(L==='v'?'on':'')+'">▮ '+esc(tx('v'))+'</button><button type="button" data-wp="cl:h" class="'+(L==='h'?'on':'')+'">▬ '+esc(tx('h'))+'</button></div><div class="wn" style="margin-top:6px">'+esc(tx('note'))+'</div>';
}
window.kxCmt={add:add,list:mineAll,unread:unread,lay:lay,setLay:setLay,gear:gear,markAll:function(){ markRead(''); sig=''; tick(); },open:function(){ opened=true; sig=''; tick(); },close:close,_tick:function(){ sig=''; tick(); }};
})();
