/* KTMEX Compras V3.0 · Estilos de altas, bandeja y seguimiento */

/* --- antes runtime-20.js --- */
(function(){ const st=document.createElement('style'); st.textContent='.al-split{grid-template-columns:minmax(0,1.15fr) minmax(340px,.85fr)}.al-split .kx-alta{position:sticky;top:8px;height:calc(100vh - 150px);min-height:460px;display:flex;flex-direction:column}.al-split .kx-alta>[data-kxdoc]{flex:1;min-height:0;display:flex;flex-direction:column}.al-split .kx-alta .kx-v{height:100%}.al-split .kx-alta .kx-scroll{flex:1;min-height:0;max-height:none}@media(max-width:980px){.al-split{grid-template-columns:1fr}.al-split .kx-alta{position:static;height:72vh}}'; document.head.appendChild(st); })();

;/* --- antes runtime-23.js --- */
/* ===== Selector de estilos de Bandeja y Seguimiento ===== */
(function(){
  var SK=[['','Original','#e2e8f0'],['a','Cristal turquesa','linear-gradient(135deg,#14d4c0,#0b7fd0)'],['b','Neumórfico azul','#e8eef6'],['d','Oscuro minimal','#23272c'],['w','Blanco y negro','#fff']];
  var LS='kx-bsk', cur=''; try{ cur=localStorage.getItem(LS)||''; }catch(e){}
  if(!SK.some(function(s){return s[0]===cur;})) cur='';
  var TABS={inbox:1,mine:1};
  function L(a,b){ try{ return LIDX[S.lang]===0?a:b; }catch(e){ return b; } }
  function pending(){ try{ var me=profile(); var n=inboxFor(me).length; try{ n+=alPending(me).length; }catch(e){} return n; }catch(e){ return 0; } }
  function hero(){
    var n=pending(), nm=''; try{ nm=profile().name.split(' ')[0]; }catch(e){}
    var tot=0; try{ tot=S.reqs.length; }catch(e){}
    var p=tot? Math.min(100,Math.round(n/Math.max(tot,n)*100)):0; if(n&&!p) p=100;
    return '<div class="bsk-hero"><div class="bh-t"><b>'+L('Hello, ','Hola, ')+nm+'</b><small>'+(n? L('You have '+n+' pending item(s) waiting for you.','Tienes '+n+' pendiente(s) esperando por ti.') : L('You are all caught up.','No tienes pendientes.'))+'</small></div><div class="bh-ring" style="--p:'+p+'"><div>'+n+'</div></div><button type="button" class="bh-go" data-bskgo="1">'+L('Review now','Revisar ahora')+'</button></div>';
  }
  function sw(){
    return '<div class="bsk-sw" role="group" aria-label="'+L('Style','Estilo')+'"><span>'+L('Style','Estilo')+':</span>'+SK.map(function(s){ return '<button type="button" data-bsk="'+s[0]+'" aria-pressed="'+(s[0]===cur)+'"><i style="background:'+s[2]+'"></i>'+s[1]+'</button>'; }).join('')+'</div>';
  }
  function apply(){
    var m=document.getElementById('main'); if(!m) return;
    var on=!!TABS[S.tab];
    var old=m.querySelector(':scope>.bsk-sw'); if(old) old.remove(); var oh=m.querySelector(':scope>.bsk-hero'); if(oh) oh.remove();
    if(!on){ m.removeAttribute('data-bsk'); return; }
    if(cur) m.setAttribute('data-bsk',cur); else m.removeAttribute('data-bsk');
    m.insertAdjacentHTML('afterbegin', sw()+(S.tab==='inbox'?hero():''));
  }
  KXH.inboxSkin=apply;   /* paso de render */
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-bsk]'); if(b&&b.closest('.bsk-sw')){ e.stopPropagation(); cur=b.getAttribute('data-bsk')||''; try{ localStorage.setItem(LS,cur); }catch(x){} apply(); return; }
    var g=e.target.closest&&e.target.closest('[data-bskgo]'); if(g){ var t=document.querySelector('#main .inb-strip, #main .kxb, #main .card'); if(t) t.scrollIntoView({behavior:'smooth',block:'start'}); }
  },true);
  window.__bsk={set:function(v){ cur=v; try{ localStorage.setItem(LS,cur); }catch(e){} apply(); },get:function(){ return cur; }};
  try{ if(TABS[S.tab]) apply(); }catch(e){}
})();
;(function(){ /* color de la firma según el fondo donde aparece */
  function lum(c){ var m=c.match(/rgba?\(([^)]+)\)/); if(!m) return null; var p=m[1].split(',').map(parseFloat); if(p.length>3&&p[3]<.5) return null; return (0.2126*p[0]+0.7152*p[1]+0.0722*p[2])/255; }
  function bgLum(el){ for(var e=el.parentElement;e;e=e.parentElement){ var cs=getComputedStyle(e), l=lum(cs.backgroundColor); if(l!=null) return l; var bi=cs.backgroundImage; if(bi&&bi!=='none'){ var m=bi.match(/rgba?\([^)]+\)/); if(m){ l=lum(m[0]); if(l!=null) return l; } } } return 1; }
  function run(){ try{ document.querySelectorAll('.sgimg,.sigbox').forEach(function(el){ var v=bgLum(el)<0.5?'#fff':'#000'; if(el.style.getPropertyValue('--sgc')!==v) el.style.setProperty('--sgc',v); }); }catch(e){} }
  setInterval(run,400); run();
})();
;(function(){ /* traducción de textos fijos del módulo (editor de dibujo, estilos) */
  var D={
'← Cancelar':['← Cancel','← キャンセル'],'Editor de dibujo':['Drawing editor','描画エディタ'],'Guardar en la sección':['Save to section','セクションに保存'],'Seleccionar':['Select','選択'],'Dibujar':['Draw','描画'],'Texto':['Text','テキスト'],'Formas':['Shapes','図形'],'Imágenes':['Images','画像'],'Estilo':['Style','スタイル'],'SELECCIÓN':['SELECTION','選択'],
'Haz clic en un objeto para moverlo, cambiar su tamaño (esquinas) o editarlo. Supr = borrar · Ctrl+D = duplicar.':['Click an object to move it, resize it (corners) or edit it. Del = delete · Ctrl+D = duplicate.','オブジェクトをクリックして移動・サイズ変更（角）・編集できます。Del = 削除 · Ctrl+D = 複製。'],
'DIBUJO A MANO':['FREEHAND','手描き'],'Pluma':['Pen','ペン'],'Trazo fino, como al firmar':['Fine stroke, like signing','署名のような細い線'],'Crayón':['Crayon','クレヨン'],'Trazo grueso con textura':['Thick textured stroke','質感のある太い線'],'Marcatextos':['Highlighter','蛍光ペン'],'Resalta, deja ver lo de abajo':['Highlights and lets what is underneath show through','下の内容が透けて見えるハイライト'],
'TEXTO DEL DOCUMENTO':['DOCUMENT TEXT','文書のテキスト'],'Insertar cuadro de texto':['Insert text box','テキストボックスを挿入'],'Arrastra sobre el lienzo':['Drag on the canvas','キャンバス上でドラッグ'],'Tamaño':['Size','サイズ'],'Negrita':['Bold','太字'],'Izquierda':['Left','左'],'Centro':['Center','中央'],'Derecha':['Right','右'],
'FORMAS':['SHAPES','図形'],'Rectángulo':['Rectangle','四角形'],'Rectángulo redondeado':['Rounded rectangle','角丸四角形'],'Elipse':['Ellipse','楕円'],'Línea':['Line','線'],'Flecha':['Arrow','矢印'],'Relleno':['Fill','塗りつぶし'],'Sin relleno':['No fill','塗りなし'],'Redondeo de esquinas':['Corner rounding','角の丸み'],
'IMÁGENES':['IMAGES','画像'],'Cargar imagen':['Upload image','画像をアップロード'],'Se comprime sola: máx. 8 MB por imagen':['Compressed automatically: max. 8 MB per image','自動で圧縮されます：1枚あたり最大8MB'],'COLOR Y TRAZO':['COLOR AND STROKE','色と線'],'Sin contorno':['No outline','輪郭なし'],'Grosor':['Thickness','太さ'],'Opacidad':['Opacity','不透明度'],
'Duplicar':['Duplicate','複製'],'Al frente':['Bring to front','最前面へ'],'Al fondo':['Send to back','最背面へ'],'Eliminar':['Delete','削除'],'Vaciar lienzo':['Clear canvas','キャンバスを消去'],
'Elige una herramienta y arrastra sobre el lienzo · Shift = proporción · Supr = borrar · Ctrl+D = duplicar':['Choose a tool and drag on the canvas · Shift = keep proportions · Del = delete · Ctrl+D = duplicate','ツールを選んでキャンバス上でドラッグ · Shift = 比率固定 · Del = 削除 · Ctrl+D = 複製'],
'Deshacer (Ctrl+Z)':['Undo (Ctrl+Z)','元に戻す (Ctrl+Z)'],'Rehacer (Ctrl+Y)':['Redo (Ctrl+Y)','やり直し (Ctrl+Y)'],'Escribe el texto del cuadro…':['Type the text box content…','テキストボックスの内容を入力…'],'Color del texto':['Text color','文字色'],'Color de línea / trazo':['Line / stroke color','線の色'],
'Original':['Original','オリジナル'],'Cristal turquesa':['Turquoise glass','ターコイズグラス'],'Neumórfico azul':['Blue neumorphic','ブルーニューモーフィック'],'Oscuro minimal':['Minimal dark','ミニマルダーク'],'Blanco y negro':['Black and white','白黒']};
  var P=[[/^Editor de dibujo — (.+)$/,'Drawing editor — $1','描画エディタ — $1'],[/^Sección (\d+) · (.+)$/,'Section $1 · $2','セクション $1 · $2']];
  function L(){ try{ return S.lang; }catch(e){ return 'es'; } }
  function tr(t,l){ var k=t.trim(); if(!k) return null; var d=D[k]; if(d) return d[l==='ja'?1:0]; for(var i=0;i<P.length;i++){ if(P[i][0].test(k)) return k.replace(P[i][0],P[i][l==='ja'?2:1]); } return null; }
  var busy=false;
  function run(){ if(busy) return; busy=true; try{ var l=L(), w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT), n;
    while(n=w.nextNode()){ var p=n.parentElement; if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue; if(n.__es===undefined){ if(!tr(n.nodeValue,'en')) continue; n.__es=n.nodeValue; }
      var raw=n.__es, want=l==='es'?raw:(tr(raw,l)||raw), lead=raw.match(/^\s*/)[0], tail=raw.match(/\s*$/)[0]; if(l!=='es') want=lead+want+tail; if(n.nodeValue!==want) n.nodeValue=want; }
    document.querySelectorAll('[title],[placeholder],[aria-label]').forEach(function(e){ ['title','placeholder','aria-label'].forEach(function(a){ var v=e.getAttribute(a); if(v==null) return; var key='_es_'+a; if(e[key]===undefined){ if(!tr(v,'en')) return; e[key]=v; } var want=l==='es'?e[key]:(tr(e[key],l)||e[key]); if(v!==want) e.setAttribute(a,want); }); });
  }catch(e){} busy=false; }
  var t=null; new MutationObserver(function(){ clearTimeout(t); t=setTimeout(run,60); }).observe(document.body,{childList:true,subtree:true,characterData:true});
  setInterval(run,800); run();
})();
;(function(){ /* encabezados del editor propuesta 2 (solo vista; no modifica documentos) */
  function L3(en,es,ja){ try{ return [en,es,ja][LIDX[S.lang]]||es; }catch(e){ return es; } }
  var PH={rfq:['RFQ','RFQ','RFQ'],bm:['Benchmark','Benchmark','ベンチマーク'],ringi:['Ringi','Ringi','稟議']};
  function info(){ try{ var r=activeReq(); if(!r||!r.rfq) return null; var st=r.rfq.stage, i=SIDX[st], ph=(STAGES[i]||{}).ph||'rfq'; var idx=STAGES.map(function(s,k){return s.ph===ph?k:-1}).filter(function(k){return k>=0}); var pos=idx.indexOf(i), last=idx.length-1;
      var s=(st==='done')?2:(pos<=0?0:(pos>=last?2:1)); return {r:r,ph:ph,s:s}; }catch(e){ return null; } }
  var ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
  function dress(){ document.querySelectorAll('.kx').forEach(function(k){ var d=info(); if(!d) return; var l=k.querySelector('.kx-l'), r=k.querySelector('.kx-r'); if(!l||!r) return;
    var ttl=PH[d.ph][LIDX[S.lang]]||PH[d.ph][1], rq=d.r.itemName||d.r.id, no=d.r.id+(d.r.rfq.rfqNo?' · '+d.r.rfq.rfqNo:'');
    var lk=ttl+'|'+no+'|'+S.lang;
    var lh=l.querySelector('.e2-lh'); if(!lh){ lh=document.createElement('div'); lh.className='e2-lh'; l.insertBefore(lh,l.firstChild); }
    if(lh.__k!==lk){ lh.innerHTML=ICON+'<b>'+L3('Review of ','Revisión de ','レビュー：')+ttl+'</b><span>'+String(no).replace(/</g,'&lt;')+'</span>'; lh.__k=lk; }
    var rk=ttl+'|'+rq+'|'+d.s+'|'+S.lang;
    var rh=r.querySelector('.e2-rh'); if(!rh){ rh=document.createElement('div'); rh.className='e2-rh'; r.insertBefore(rh,r.firstChild); }
    if(rh.__k!==rk){ var P=[L3('Draft','Borrador','下書き'),L3('Review','Revisión','レビュー'),L3('Approval','Aprobación','承認')];
      rh.innerHTML='<div class="e2-pills"><div>'+P.map(function(x,i){return '<span'+(i===d.s?' class="on"':'')+'>'+x+'</span>';}).join('')+'</div></div><div class="e2-ttl"><span>'+ttl+'</span><i>·</i><u>'+String(rq).replace(/</g,'&lt;')+'</u></div>'; rh.__k=rk; } }); }
  var q=null; new MutationObserver(function(){ clearTimeout(q); q=setTimeout(dress,80); }).observe(document.body,{childList:true,subtree:true});
  setInterval(dress,1500); dress();
})();
;(function(){ /* encabezados del editor propuesta 2 en Alta de proveedor (solo vista) */
  function L3(en,es,ja){ try{ return [en,es,ja][LIDX[S.lang]]||es; }catch(e){ return es; } }
  var ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
  function dress(){ document.querySelectorAll('.al-split').forEach(function(k){ var l=k.querySelector('.kx-alta'), r=k.querySelector('.al-side'); if(!l||!r) return;
    var s=0, no=''; try{ if(AL.view==='detail'){ var it=alCur(); no=it?(it.id||''):''; s=(it&&(it.status==='approved'||it.status==='done'))?2:1; } else { s=0; } }catch(e){}
    var ttl=L3('Supplier registration','Alta de proveedor','サプライヤー登録'), key=ttl+'|'+no+'|'+s;
    var lh=l.querySelector('.e2-lh'); if(!lh){ lh=document.createElement('div'); lh.className='e2-lh'; l.insertBefore(lh,l.firstChild); }
    if(lh.__k!==key){ lh.innerHTML=ICON+'<b>'+L3('Review of ','Revisión de ','レビュー：')+ttl+'</b><span>'+String(no).replace(/</g,'&lt;')+'</span>'; lh.__k=key; }
    var rh=r.querySelector('.e2-rh'); if(!rh){ rh=document.createElement('div'); rh.className='e2-rh'; r.insertBefore(rh,r.firstChild); }
    if(rh.__k!==key){ var P=[L3('Draft','Borrador','下書き'),L3('Review','Revisión','レビュー'),L3('Approval','Aprobación','承認')];
      rh.innerHTML='<div class="e2-pills"><div>'+P.map(function(x,i){return '<span'+(i===s?' class="on"':'')+'>'+x+'</span>';}).join('')+'</div></div>'; rh.__k=key; } }); }
  var q=null; new MutationObserver(function(){ clearTimeout(q); q=setTimeout(dress,80); }).observe(document.body,{childList:true,subtree:true});
  setInterval(dress,1500); dress();
})();
;(function(){ /* accesos directos desde Inicio (solo navegación) */
  /* V3.0: la condición del panel quedó dentro de isAdm() */
  function L3(a){ try{ return a[{es:0,en:1,ja:2}[S.lang]]||a[0]; }catch(e){ return a[0]; } }
  function rdash(m){ try{
    var me=profile(), list=S.reqs.filter(function(r){return r.requester===me.name;});
    var last={}; STAGES.forEach(function(st,i){ last[st.ph]=i; });
    function ph(p){ var reach=0,done=0; list.forEach(function(r){ if(!r.rfq) return; var i=SIDX[r.rfq.stage], fin=r.rfq.stage==='done'; var first=STAGES.findIndex(function(x){return x.ph===p;}); if(fin||i>=first){ reach++; if(fin||i>last[p]) done++; } }); return [reach,reach-done,done]; }
    var cot=[list.length, list.filter(function(r){return !r.rfq;}).length, list.filter(function(r){return !!r.rfq;}).length];
    var K=[[['Cotizaciones','Quotations','見積'],cot,['Solicitadas','Requested','依頼'],['Sin RFQ','No RFQ yet','RFQ未開始'],['Con RFQ','With RFQ','RFQ済'],'#2F6FED'],
      [['RFQ','RFQ','RFQ'],ph('rfq'),null,null,null,'#7C4DDB'],[['Benchmark','Benchmark','ベンチマーク'],ph('bm'),null,null,null,'#14A38B'],[['Ringi','Ringi','稟議'],ph('ringi'),null,null,null,'#E8591A']];
    var lb=[['Total','Total','合計'],['En proceso','In progress','進行中'],['Concluidas','Completed','完了']];
    var h='<div class="wrap kx-rd"><div style="margin:0 0 14px"><h2 style="margin:0;font-size:20px">'+L3(['Dashboard de mis solicitudes','My requests dashboard','申請ダッシュボード'])+'</h2><p class="muted" style="margin:4px 0 0">'+L3(['Indicadores de tus solicitudes de cotización, RFQ, benchmark y ringi.','Indicators for your quotation, RFQ, benchmark and ringi requests.','見積・RFQ・ベンチマーク・稟議の申請指標です。'])+'</p></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">';
    K.forEach(function(k){ var L=k[2]?[k[2],k[3],k[4]]:lb; h+='<div class="card" style="border-top:4px solid '+k[5]+'"><div class="card-b"><h3 style="margin:0 0 12px;font-size:15px">'+L3(k[0])+'</h3><div style="display:flex;gap:10px">'+k[1].map(function(v,i){ return '<div style="flex:1;background:var(--surface,#f5f8fd);border-radius:12px;padding:10px 8px;text-align:center"><div style="font-size:26px;font-weight:800;color:'+k[5]+'">'+v+'</div><div class="muted" style="font-size:11.5px">'+L3(L[i])+'</div></div>'; }).join('')+'</div></div></div>'; });
    h+='</div></div>'; m.innerHTML=h; }catch(e){ console.error(e); } }
  function go(w){ try{
    if(w.tab==='inbox'&&w.sec==='bqr'){ if(S.tab!=='inbox'||typeof window.__kxOpenBq!=='function'||!document.getElementById('main')||!document.getElementById('main').children.length) return false; if(!w.__o){ w.__o=1; window.__kxOpenBq('rfq'); } return true; }
    if(w.tab==='inbox'&&w.sec==='bq'){ if(S.tab!=='inbox'||typeof window.__kxOpenBq!=='function'||!document.getElementById('main')||!document.getElementById('main').children.length) return false; if(!document.getElementById('bq-root')) window.__kxOpenBq(); return !!document.getElementById('bq-root'); }
    if(w.tab==='inbox'&&w.sec==='cot'){ if(S.tab!=='inbox') return false; var c=document.querySelector('.kxb-col'); if(!c){ var hs=[].slice.call(document.querySelectorAll('#main h3,#main h4,#main b,#main strong')).filter(function(h){return /solicitudes de cotizaci|quotation requests|見積依頼/i.test(h.textContent)&&h.closest('.card,section,div')&&h.textContent.length<60;}); var h=hs[hs.length-1]; if(!h) return false; c=h.closest('.card')||h.parentNode; c.scrollIntoView({behavior:'smooth',block:'center'}); c.style.transition='box-shadow .3s'; c.style.boxShadow='0 0 0 3px #2F6FED'; setTimeout(function(){c.style.boxShadow='';},2200); return true; } c.scrollIntoView({behavior:'smooth',block:'center'}); c.style.transition='box-shadow .3s'; c.style.boxShadow='0 0 0 3px #2F6FED'; setTimeout(function(){c.style.boxShadow='';},2200); var r=[].slice.call(c.querySelectorAll('.kxb-row')); var x=r.filter(function(y){return y.querySelector('.kxb-n');})[0]||r[0]; if(x) x.click(); return true; }
    if(w.tab==='dash'){ if(w.sec&&typeof DASH!=='undefined') DASH.view=w.sec; if(typeof isAdm==='function'&&!isAdm()){ window.__kxDash=true; S.tab='dash'; renderHeader(); render(); } else if(S.tab==='dash'&&w.sec&&!w.ok) render(); return S.tab==='dash'; }
    if(w.tab==='mine'&&w.sec==='rdash'){ if(S.tab!=='mine') return false; var m=document.getElementById('main'); if(!m) return false; rdash(m); return true; }
    if(w.tab==='alta'){ if(S.tab!=='alta'||typeof AL==='undefined'||typeof renderAlta!=='function'||!document.querySelector('#main .al-wrap')) return false; if(w.sec==='inbox'){ AL.view='inbox'; renderAlta(); } return true; }
    return true;
  }catch(e){ return false; } }
  setInterval(function(){ var w=null; try{ w=window.parent.__kxWant; }catch(e){} if(!w||w.done||Date.now()-w.id>12000) return; if(go(w)){ if(w.tab==='dash'){ w.ok=(w.ok||0)+1; if(w.ok>=6) w.done=true; } else w.done=true; } },400);

  /* aviso rojo de solicitudes de cotización en la bandeja de entrada */
  setInterval(function(){ try{ if(S.tab!=='inbox') return; var m=document.getElementById('main'); if(!m) return; var n=window.parent.kxCsCount?window.parent.kxCsCount():0; var e=document.getElementById('kx-csn'); if(!n){ if(e) e.remove(); return; }
    if(!e||e.parentNode!==m){ if(e) e.remove(); e=document.createElement('div'); e.id='kx-csn'; e.style.cssText='display:flex;align-items:center;gap:12px;margin:0 0 14px;padding:12px 16px;border-radius:16px;background:#fff;border:1px solid #dbe6f7;box-shadow:0 6px 16px rgba(20,60,140,.08);font:600 14px Inter,system-ui,sans-serif;color:#10264f'; m.insertBefore(e,m.firstChild); }
    var lang=({es:0,en:1,ja:2})[S.lang]||0, T=[['Solicitudes de cotización pendientes','Pending quotation requests','対応待ちの見積依頼'],['Abrir','Open','開く']]; var key=n+'|'+lang; if(e.__k!==key){ e.__k=key; e.innerHTML='<span style="position:relative;display:inline-block;width:22px;height:22px"><span style="position:absolute;top:-6px;left:0;min-width:22px;height:22px;border-radius:11px;background:#e53935;color:#fff;font:800 12px/22px Inter,sans-serif;text-align:center;padding:0 6px;box-sizing:border-box">'+n+'</span></span><span style="margin-left:14px;flex:1">'+T[0][lang]+'</span><button type="button" style="all:unset;cursor:pointer;padding:8px 18px;border-radius:999px;background:linear-gradient(135deg,#2f8cf5,#1457c4);color:#fff;font:700 13px Inter,sans-serif">'+T[1][lang]+'</button>'; e.querySelector('button').onclick=function(){ try{ window.parent.kxCotSol(window.parent.kxCsTarget()); }catch(x){} }; } }catch(x){} },900);
})();

/* Gestión de personal: ocultar para compradores sin acceso */
(function(){
 function nr(){ try{ return !!(window.parent&&window.parent.kxNoRoster&&window.parent.kxNoRoster()); }catch(e){ return false; } }
 var removed=false;
 setInterval(function(){ try{
  if(typeof BD_SECS==='undefined') return;
  var blk=nr(), ix=BD_SECS.indexOf('roster');
  var onlyR=blk&&typeof BD!=='undefined'&&BD.only&&BD.only.indexOf('roster')>-1;   /* V4.0.3: también al volver a abrir la ventana con el motor ya cargado */
  if(blk&&(ix>-1||onlyR)){ if(ix>-1){ BD_SECS.splice(ix,1); removed=true; } if(onlyR) BD.only=null; if(S.tab==='bdash'){ try{ render(); }catch(e){} } }
  else if(!blk&&removed&&ix<0){ BD_SECS.splice(Math.max(0,BD_SECS.indexOf('sc')),0,'roster'); removed=false; if(S.tab==='bdash'){ try{ render(); }catch(e){} } }
  if(blk){ document.querySelectorAll('#bd-s-roster,label:has(input[data-bsec="roster"])').forEach(function(e){ e.remove(); }); }
 }catch(e){} },500);
})();

/* Dashboard del comprador: lo que se configura en María José se replica a los demás compradores
   (copia inicial; cada comprador puede editar después y su cambio se respeta) */
(function(){
 var MJ='fl-maria-jose-rosales-rodriguez';
 function cl(o){ return JSON.parse(JSON.stringify(o)); }
 function hsh(s){ var h=5381; for(var i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return String(h); }
 function cfg(d,pid){ var o={lay:{},tpl:d.tpl&&d.tpl[pid+'|bd']||'',th:d.th[pid]||'',fs:d.fs[pid]||'',pr:(S.bdPrefs&&S.bdPrefs[pid])||null};
  Object.keys(d.lay).forEach(function(k){ if(k===pid+'|bd'||k.indexOf(pid+'|bd#')===0) o.lay['@'+k.slice(pid.length)]=d.lay[k]; });
  return JSON.stringify(o); }
 function copy(d,pid){ Object.keys(d.lay).forEach(function(k){ if(k===pid+'|bd'||k.indexOf(pid+'|bd#')===0) delete d.lay[k]; });
  Object.keys(d.lay).slice().forEach(function(k){ if(k===MJ+'|bd'||k.indexOf(MJ+'|bd#')===0) d.lay[pid+k.slice(MJ.length)]=cl(d.lay[k]); });
  d.tpl=d.tpl||{}; if(d.tpl[MJ+'|bd']) d.tpl[pid+'|bd']=d.tpl[MJ+'|bd']; else delete d.tpl[pid+'|bd'];
  if(d.th[MJ]) d.th[pid]=d.th[MJ]; else delete d.th[pid]; if(d.fs[MJ]) d.fs[pid]=d.fs[MJ]; else delete d.fs[pid];
  S.bdPrefs=S.bdPrefs||{}; if(S.bdPrefs[MJ]) S.bdPrefs[pid]=cl(S.bdPrefs[MJ]); }
 function seed(){ try{
  if(typeof S==='undefined'||typeof BUYERS==='undefined'||!window.__dl) return;
  var pid=S.profile; if(!pid||pid===MJ||!BUYERS.some(function(b){return b.id===pid;})) return;
  var d=window.__dl.load(); if(!d.lay[MJ+'|bd']&&!(S.bdPrefs&&S.bdPrefs[MJ])&&!d.th[MJ]) return;
  d.seed=d.seed||{}; var st=d.seed[pid], mj=hsh(cfg(d,MJ)), mine=hsh(cfg(d,pid));
  if(st&&st.mj===mj) return;
  if(st&&st.mine!==mine) { st.mj=mj; window.__dl.save(); return; }
  copy(d,pid); d.seed[pid]={mj:mj,mine:hsh(cfg(d,pid))}; window.__dl.save(); try{ save(); }catch(e){}
  if(S.tab==='bdash'){ try{ renderBd(); }catch(e){} }
 }catch(e){} }
 setInterval(seed,900);
})();
/* Tarjetas de perfil de comprador: 6 diseños para elegir (+ el clásico).
   Reusan la tarjeta original: se extraen sus piezas y se recomponen, así conservan toda la información. */
(function(){
 if(window.__pcv) return; window.__pcv=1;
 var L3=function(a,b,c){ var l=(typeof S!=='undefined'&&S.lang)||'es'; return l==='en'?a:(l==='ja'?c:b); };
 var NAMES=[['Classic','Clásico','クラシック'],['Light split','Split claro','ライト分割'],['ID card','Credencial','IDカード'],['Corporate blue','Azul corporativo','コーポレートブルー'],['Navy modules','Módulos marino','ネイビーモジュール'],['Dark panel','Panel oscuro','ダークパネル'],['Mosaic','Mosaico','モザイク']];
 var GRID=[0,540,560,500,480,520,480];
 function pid(){ try{ return profile().id; }catch(e){ return 'x'; } }
 function key(){ return 'ktmex.pcv.'+pid(); }
 function cur(){ try{ var v=parseInt(localStorage.getItem(key())||'0',10); return v>=0&&v<=6?v:0; }catch(e){ return 0; } }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
 var IC={
  areas:'<path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-6h6v6"/>',
  po:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  sav:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1.1-1.7 2.5-1.7s2.5.7 2.5 1.7-1.1 1.5-2.5 1.9-2.5.9-2.5 1.9 1.1 1.7 2.5 1.7 2.5-.7 2.5-1.7"/>',
  spend:'<path d="M3 7h18v12H3z"/><path d="M3 11h18M7 15h3"/>',
  load:'<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-5"/>',
  ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal:'<path d="M4 6h16v14H4z"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
  inbox:'<path d="M4 13l2-8h12l2 8v6H4z"/><path d="M4 13h4l1 2h6l1-2h4"/>',
  open:'<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><circle cx="12" cy="16" r=".6"/>',
  late:'<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><circle cx="12" cy="18" r=".6"/>',
  half:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/>'
 };
 function ic(n,sz){ return '<svg viewBox="0 0 24 24" width="'+(sz||20)+'" height="'+(sz||20)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(IC[n]||'')+'</svg>'; }
 function css(){ if(document.getElementById('pcv-css')) return; var s=document.createElement('style'); s.id='pcv-css'; s.textContent=
 '#pcv-pick{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px;padding:8px 10px;border:1px solid var(--border,#dbe3ee);border-radius:14px;background:var(--wash,#f8fafc)}'
 +'#pcv-pick>span{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#64748b);margin-right:4px}'
 +'#pcv-pick button{all:unset;cursor:pointer;display:flex;align-items:center;gap:7px;padding:5px 11px 5px 6px;border-radius:999px;border:1.5px solid var(--border,#dbe3ee);background:var(--card,#fff);font:700 12px Inter,system-ui,sans-serif;color:inherit}'
 +'#pcv-pick button i{width:22px;height:22px;border-radius:7px;display:block;flex:none}'
 +'#pcv-pick button.on{border-color:#1f63d6;box-shadow:0 0 0 3px rgba(31,99,214,.18)}'
 +'#pcv-pick button[data-v="0"] i{background:linear-gradient(120deg,#2a78d6,#0f2547)}#pcv-pick button[data-v="1"] i{background:linear-gradient(90deg,#fff 48%,#cfd6e0 50%);border:1px solid #cfd6e0}#pcv-pick button[data-v="2"] i{background:linear-gradient(#f4f6fa,#d5dbe6);border:1px solid #c7cfdc}#pcv-pick button[data-v="3"] i{background:linear-gradient(135deg,#dbe8f7 35%,#1e4a86 36%)}#pcv-pick button[data-v="4"] i{background:linear-gradient(135deg,#1c3a68,#2b5a8e)}#pcv-pick button[data-v="5"] i{background:linear-gradient(135deg,#2e3a52,#1a2236)}#pcv-pick button[data-v="6"] i{background:linear-gradient(90deg,#16365f 45%,#bfe3ef 46%)}'
 +'.pcv-grid{display:grid!important;gap:16px!important}'
 /* base */
 +'.pcx.pcv{display:block;border-radius:22px!important;padding:0!important;overflow:hidden;position:relative;--ink:#14223b;--mut:#6b7a90;font-family:Inter,system-ui,sans-serif;color:var(--ink)}'
 +'.pcv .v-av{border-radius:50%;overflow:hidden;display:grid;place-items:center;flex:none;background:#e6ebf3}.pcv .v-av>*{width:100%!important;height:100%!important;margin:0!important;border-radius:50%!important;object-fit:cover;display:block}'
 +'.pcv .v-nm{font-weight:800;font-size:17px;line-height:1.2;letter-spacing:.01em}.pcv .v-rl{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin-top:3px}'
 +'.pcv .pc-st{position:static!important;display:inline-block;font-size:11px;font-weight:800;padding:4px 11px;border-radius:999px}'
 +'.pcv .pc-sec{font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}'
 +'.pcv .pc-ed{white-space:nowrap;border:1px solid rgba(120,135,160,.4);background:transparent;border-radius:8px;font-size:11px;padding:2px 8px;cursor:pointer;color:inherit}'
 +'.pcv .pc-bar{height:7px;background:rgba(120,135,160,.22);border-radius:4px;overflow:hidden}.pcv .pc-bar i{display:block;height:100%}'
 +'.pcv .pc-ar{display:grid;grid-template-columns:1fr 112px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px dashed rgba(120,135,160,.3)}.pcv .pc-ar:last-of-type{border-bottom:0}'
 +'.pcv .pc-an b{display:block;font-size:12.5px;color:inherit}.pcv .pc-an span,.pcv .pc-ab small{font-size:10.5px;color:var(--mut)}.pcv .pc-ab small{display:block;margin-top:2px;text-align:right}'
 +'.pcv .pc-sum{margin-top:6px;font-size:11.5px;background:rgba(120,135,160,.14);border-radius:8px;padding:5px 8px}'
 +'.pcv .pc-chips{display:flex;flex-wrap:wrap;gap:5px}.pcv .pc-chip{font-size:11.5px;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(120,135,160,.16);color:inherit;border:1px solid rgba(120,135,160,.35)}.pcv .pc-chip.all{background:#14223b;color:#fff;border-color:#14223b}'
 +'.pcv .v-kv{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:12.5px}.pcv .v-kv span{color:var(--mut)}.pcv .v-kv b{font:800 14px ui-monospace,Menlo,monospace}'
 +'.pcv .v-ico{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;flex:none;background:#3b4658;color:#fff}'
 +'.pcv .v-row{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(120,135,160,.28)}.pcv .v-row:first-child{border-top:0}.pcv .v-row>div{flex:1;min-width:0}.pcv .v-row small{display:block;font-size:10.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);font-weight:700}.pcv .v-row b{font:800 15px ui-monospace,Menlo,monospace}'
 +'.pcv .v-areas b,.pcv .pc-an b{font:700 12.5px Inter,system-ui,sans-serif!important}'
 +'.pcv .v-ft{display:flex;gap:8px;flex-wrap:wrap}.pcv .v-ft .btn{flex:1;min-width:110px;white-space:nowrap}'
 +'.pcv .v-sh{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--mut)}'
 +'.pcv .v-cnt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.pcv .v-cnt div{text-align:center;border-radius:12px;padding:8px 2px;background:rgba(120,135,160,.14)}.pcv .v-cnt b{display:block;font:800 17px/1.1 ui-monospace,Menlo,monospace}.pcv .v-cnt span{font-size:10px;color:var(--mut)}'
 /* 1 split claro */
 +'.pcx.pcv1{background:#eef0f4!important;border:0!important;box-shadow:0 14px 34px -14px rgba(20,34,59,.4)!important;display:grid!important;grid-template-columns:.9fr 1.1fr;gap:12px;padding:12px!important}'
 +'.pcv1 .p-l,.pcv1 .p-r{background:#fff;border-radius:20px;padding:20px;box-shadow:0 8px 20px -10px rgba(20,34,59,.25)}'
 +'.pcv1 .p-l{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}.pcv1 .p-l .v-av{width:150px;height:150px;border:5px solid #f1f3f7;box-shadow:inset 0 0 0 1px #d8dde6}'
 +'.pcv1 .p-l hr{width:100%;border:0;border-top:1.5px solid #d4d9e2;margin:2px 0}.pcv1 .p-r{display:flex;flex-direction:column;gap:2px}.pcv1 .v-ft .btn{background:#3b4658;color:#fff;border:0;border-radius:12px;padding:9px 12px;font-weight:700;box-shadow:0 6px 14px -6px rgba(20,34,59,.6)}.pcv1 .v-ft{margin-top:10px}'
 /* 2 credencial */
 +'.pcx.pcv2{background:linear-gradient(#fbfcfe,#e9edf4)!important;border:0!important;box-shadow:0 18px 40px -16px rgba(20,34,59,.45)!important;padding:22px!important;display:grid!important;grid-template-columns:1fr 150px 1fr;grid-template-areas:"id av st" "lf lf gl" "bt bt bt";gap:14px 18px;align-items:start}'
 +'.pcv2 .p-id{grid-area:id;align-self:center}.pcv2 .p-av{grid-area:av}.pcv2 .p-av .v-av{width:150px;height:150px;box-shadow:0 10px 24px -8px rgba(20,34,59,.5);border:4px solid #fff}.pcv2 .p-st{grid-area:st;align-self:center;text-align:right;display:flex;flex-direction:column;gap:8px;align-items:flex-end}'
 +'.pcv2 .p-lf{grid-area:lf}.pcv2 .p-gl{grid-area:gl;border:1.5px solid #3b4658;border-radius:14px;background:linear-gradient(135deg,rgba(255,255,255,.75),rgba(190,198,212,.55));padding:12px;display:flex;flex-direction:column;gap:9px}.pcv2 .p-bt{grid-area:bt}'
 +'.pcv2 .v-ico{background:transparent;color:#14223b;border:2px solid #14223b}.pcv2 .v-ft .btn{background:#14223b;color:#fff;border:0;border-radius:999px;padding:9px 16px;font-weight:700}'
 /* 3 azul corporativo */
 +'.pcx.pcv3{background:linear-gradient(160deg,#1f5da8,#0f2f5e 70%)!important;border:0!important;color:#fff;--ink:#fff;--mut:#b6cbe6;box-shadow:0 18px 40px -14px rgba(10,30,70,.7)!important;padding:14px!important;display:grid!important;grid-template-columns:1.25fr 1fr;grid-template-areas:"hd rt" "bm bm";gap:12px}'
 +'.pcv3 .p-hd{grid-area:hd;background:linear-gradient(135deg,#f4f8fe,#cfe0f4);color:#14223b;--ink:#14223b;--mut:#51657f;border-radius:18px 46px 18px 18px;padding:16px;display:flex;gap:14px;align-items:flex-start}.pcv3 .p-hd .v-av{width:104px;height:104px;border-radius:18px!important;box-shadow:0 8px 18px -8px rgba(10,30,70,.6)}.pcv3 .p-hd .v-av>*{border-radius:18px!important}'
 +'.pcv3 .p-rt{grid-area:rt;border:1.5px solid rgba(190,215,245,.5);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;background:rgba(10,40,90,.35)}.pcv3 .p-bm{grid-area:bm;border:1.5px solid rgba(190,215,245,.4);border-radius:18px;padding:14px;background:rgba(10,40,90,.35);display:grid;grid-template-columns:repeat(3,1fr) 1.4fr;gap:14px;align-items:center}'
 +'.pcv3 .p-bm .k{border-right:1px solid rgba(190,215,245,.3);padding-right:10px}.pcv3 .p-bm .k b{display:block;font:800 20px ui-monospace,Menlo,monospace}.pcv3 .p-bm .k span{font-size:10.5px;color:#b6cbe6;text-transform:uppercase;letter-spacing:.06em}'
 +'.pcv3 .pc-bar{background:rgba(255,255,255,.2)}.pcv3 .v-ft .btn{background:#4cc3dd;color:#06284a;border:0;border-radius:999px;padding:9px 14px;font-weight:800}.pcv3 .v-cnt div{background:rgba(255,255,255,.12)}.pcv3 .p-hd .pc-ed{color:#14223b}'
 /* 4 módulos marino */
 +'.pcx.pcv4{background:#14315c!important;border:0!important;color:#e9f1fb;--ink:#e9f1fb;--mut:#9db6d6;box-shadow:0 18px 40px -14px rgba(8,22,50,.8)!important;padding:14px!important;display:grid!important;grid-template-columns:repeat(6,1fr);gap:10px}'
 +'.pcv4 .t{background:#1b4272;border-radius:12px;padding:12px;border:1px solid rgba(140,180,225,.2);box-shadow:0 8px 16px -10px rgba(0,0,0,.6)}.pcv4 .t.w{background:#fff;color:#14223b;--ink:#14223b;--mut:#5f7390;border:0}.pcv4 .t.ph{padding:0;background:linear-gradient(160deg,#7fb6e3,#d9ecf9);display:grid;place-items:center;min-height:150px}.pcv4 .t.ph .v-av{width:110px;height:110px;border:4px solid #fff}'
 +'.pcv4 .c2{grid-column:span 2}.pcv4 .c3{grid-column:span 3}.pcv4 .c4{grid-column:span 4}.pcv4 .c6{grid-column:span 6}.pcv4 .pc-bar{background:rgba(255,255,255,.2)}.pcv4 .t.w .pc-bar{background:#e3e9f2}.pcv4 .v-ft .btn{background:#e9f1fb;color:#14315c;border:0;border-radius:8px;padding:9px 12px;font-weight:800}.pcv4 .v-cnt div{background:rgba(255,255,255,.1)}.pcv4 .t b.big{font:800 20px ui-monospace,Menlo,monospace;display:block}.pcv4 .t small.l{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}'
 /* 5 panel oscuro */
 +'.pcx.pcv5{background:linear-gradient(160deg,#33415c,#1b2539)!important;border:0!important;color:#e7edf7;--ink:#e7edf7;--mut:#9fb0c8;box-shadow:0 18px 40px -14px rgba(8,14,30,.8)!important;padding:14px!important;display:grid!important;grid-template-columns:.8fr 1.2fr;grid-template-areas:"ph kp" "dn dn" "ft ft";gap:12px}'
 +'.pcv5 .p-ph{grid-area:ph;border-radius:14px;background:linear-gradient(180deg,#dfe6f0,#9aa9bf);padding:16px;display:flex;flex-direction:column;align-items:center;gap:10px;color:#14223b;--ink:#14223b;--mut:#44566f;text-align:center}.pcv5 .p-ph .v-av{width:130px;height:130px;border:4px solid #fff}'
 +'.pcv5 .p-kp{grid-area:kp;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;align-content:start}.pcv5 .tl{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px}.pcv5 .tl b.big{display:block;font:800 19px ui-monospace,Menlo,monospace}.pcv5 .tl small{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}.pcv5 .tl.w2{grid-column:span 3}.pcv5 .tl.w3{grid-column:span 3}'
 +'.pcv5 .p-dn{grid-area:dn;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.pcv5 .dn{background:rgba(255,255,255,.08);border-radius:14px;padding:12px 6px;text-align:center}.pcv5 .dn .rg{width:64px;height:64px;border-radius:50%;margin:0 auto 6px;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),rgba(255,255,255,.14) 0)}.pcv5 .dn .rg b{width:48px;height:48px;border-radius:50%;background:#222d44;display:grid;place-items:center;font:800 15px ui-monospace,Menlo,monospace;color:#fff}.pcv5 .dn span{font-size:10.5px;color:var(--mut)}'
 +'.pcv5 .p-ft{grid-area:ft;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}.pcv5 .pc-bar{background:rgba(255,255,255,.18)}.pcv5 .v-ft .btn{background:#dfe9f6;color:#1b2539;border:0;border-radius:10px;padding:9px 14px;font-weight:800}.pcv5 .v-sh{flex-direction:row;flex-wrap:wrap;gap:14px}'
 /* 6 mosaico */
 +'.pcx.pcv6{background:linear-gradient(135deg,#cfe9f2 50%,#1e6f8c 50%)!important;border:0!important;box-shadow:0 18px 40px -14px rgba(10,40,70,.5)!important;padding:14px!important;display:grid!important;grid-template-columns:repeat(3,1fr);gap:10px}'
 +'.pcv6 .m{border-radius:8px;padding:12px;background:#17365f;color:#eaf3fb;--ink:#eaf3fb;--mut:#a9c3df;box-shadow:0 10px 20px -12px rgba(0,0,0,.6);min-width:0}.pcv6 .m.lt{background:linear-gradient(160deg,#fff,#dbeef6);color:#14223b;--ink:#14223b;--mut:#51657f}.pcv6 .m.ph{padding:0;background:linear-gradient(160deg,#9fd6e6,#e6f5fa);display:grid;place-items:center;min-height:130px}.pcv6 .m.ph .v-av{width:100px;height:100px;border:4px solid #fff}'
 +'.pcv6 .m h5{margin:0 0 6px;font:800 11px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}.pcv6 .m .big{font:800 19px ui-monospace,Menlo,monospace}.pcv6 .pc-bar{background:rgba(255,255,255,.2)}.pcv6 .m.lt .pc-bar{background:#c9dce6}.pcv6 .v-ft .btn{background:#4cc3dd;color:#06284a;border:0;border-radius:6px;padding:9px 12px;font-weight:800}.pcv6 .v-cnt div{background:rgba(255,255,255,.1)}.pcv6 .c2{grid-column:span 2}.pcv6 .c3{grid-column:span 3}'
 +'.pcv3 .v-cnt b,.pcv4 .v-cnt b,.pcv5 .v-cnt b,.pcv6 .v-cnt b{color:#fff!important}'
 +'@media(max-width:700px){.pcv1,.pcv3,.pcv5{grid-template-columns:1fr!important;grid-template-areas:none!important}.pcv2{grid-template-columns:1fr!important;grid-template-areas:none!important}.pcv3>*,.pcv2>*,.pcv5>*{grid-area:auto!important}.pcv4,.pcv6{grid-template-columns:1fr 1fr!important}.pcv4 .c2,.pcv4 .c3,.pcv4 .c4,.pcv4 .c6,.pcv6 .c2,.pcv6 .c3{grid-column:span 2!important}}';
 document.head.appendChild(s); }

 function T(root,sel){ return root.querySelector(sel); }
 function parts(html){ var d=document.createElement('div'); d.innerHTML=html; var r=d.firstElementChild; if(!r) return null;
  var P={root:r,app:r.classList.contains('bd-pc2')}; var pb=T(r,'.pc-b'); var ch=pb?[].slice.call(pb.children):[];
  P.nm=(T(r,'.pc-nm')||{}).innerHTML||''; P.rl=(T(r,'.pc-rl')||{}).textContent||''; P.st=(T(r,'.pc-st')||{}).outerHTML||'';
  P.areas=''; P.bars=[]; P.k=[]; P.cnt=[]; P.sh=[]; P.ft='';
  ch.forEach(function(c){
   if(c.querySelector&&c.querySelector('.pc-sec')) P.areas=c.innerHTML;
   else if(c.classList.contains('pc-3')) P.k=[].slice.call(c.children).map(function(x){ return {v:x.querySelector('b').textContent,l:x.querySelector('span').textContent}; });
   else if(c.classList.contains('pc-4')) P.cnt=[].slice.call(c.children).map(function(x){ var b=x.querySelector('b'); return {v:b.textContent,c:b.style.color||'',l:x.querySelector('span').textContent}; });
   else if(c.classList.contains('pc-sh')) P.sh=[].slice.call(c.children).map(function(x){ return x.innerHTML; });
   else if(c.classList.contains('pc-ft')) P.ft=c.innerHTML;
   else if(c.querySelector&&c.querySelector('.pc-row')&&c.querySelector('.pc-bar')) P.bars.push({l:c.querySelector('.pc-row span').textContent,v:c.querySelector('.pc-row b').textContent,bar:c.querySelector('.pc-bar').outerHTML});
  });
  return P; }
 function root(P,v){ var a=P.root, cls='card pcx bd-pc pcv pcv'+v+(P.app?' bd-pc2':''); var attrs=''; [].slice.call(a.attributes).forEach(function(x){ if(x.name!=='class') attrs+=' '+x.name+'="'+esc(x.value)+'"'; }); return '<div class="'+cls+'"'+attrs+'>'; }
 function av(P,sz){ var p=P.p; try{ return '<div class="v-av" style="width:'+sz+'px;height:'+sz+'px">'+avatarHTML(p,sz)+'</div>'; }catch(e){ return '<div class="v-av" style="width:'+sz+'px;height:'+sz+'px"></div>'; } }
 function nmb(P){ return '<div><div class="v-nm">'+P.nm+'</div><div class="v-rl">'+esc(P.rl)+'</div></div>'; }
 function kv(l,v){ return '<div class="v-kv"><span>'+esc(l)+'</span><b>'+v+'</b></div>'; }
 function row(i,l,v,extra){ return '<div class="v-row"><span class="v-ico">'+ic(i,18)+'</span><div><small>'+esc(l)+'</small><b>'+v+'</b>'+(extra||'')+'</div></div>'; }
 function cnts(P){ return P.cnt.length?'<div class="v-cnt">'+P.cnt.map(function(c){ return '<div><b'+(c.c?' style="color:'+c.c+'"':'')+'>'+esc(c.v)+'</b><span>'+esc(c.l)+'</span></div>'; }).join('')+'</div>':''; }
 function shs(P){ return P.sh.length?'<div class="v-sh">'+P.sh.map(function(x){ return '<span>'+x+'</span>'; }).join('')+'</div>':''; }
 function ft(P){ return P.ft?'<div class="v-ft">'+P.ft+'</div>':''; }
 function areasBlk(P){ return P.areas?'<div class="v-areas">'+P.areas+'</div>':''; }
 function barsBlk(P){ return P.bars.map(function(b){ return '<div style="margin:6px 0"><div class="v-kv"><span>'+esc(b.l)+'</span><b>'+esc(b.v)+'</b></div>'+b.bar+'</div>'; }).join(''); }
 var KI=['po','sav','spend'], BI=['load','ok'];

 var D={
  1:function(P){ var kk=P.k.map(function(x,i){ return row(KI[i],x.l,esc(x.v)); }).join('');
   var bb=P.bars.map(function(b,i){ var bi=P.bars.length===1?1:i; return row(BI[bi],b.l,esc(b.v),'<div style="margin-top:5px">'+b.bar+'</div>'); }).join('');
   return root(P,1)+'<div class="p-l">'+av(P,150)+nmb(P)+P.st+'<hr>'+cnts(P)+shs(P)+'</div><div class="p-r">'+(P.areas?'<div class="v-row"><span class="v-ico">'+ic('areas',18)+'</span><div>'+P.areas+'</div></div>':'')+kk+bb+ft(P)+'</div></div>'; },
  2:function(P){ var kk=P.k.map(function(x,i){ return row(KI[i],x.l,esc(x.v)); }).join('');
   return root(P,2)+'<div class="p-id">'+nmb(P)+'</div><div class="p-av">'+av(P,150)+'</div><div class="p-st">'+P.st+shs(P)+'</div>'
    +'<div class="p-lf">'+(P.areas?'<div class="v-row"><span class="v-ico">'+ic('areas',18)+'</span><div>'+P.areas+'</div></div>':'')+kk+'</div>'
    +'<div class="p-gl">'+cnts(P)+barsBlk(P)+'</div><div class="p-bt">'+ft(P)+'</div></div>'; },
  3:function(P){ var kk=P.k.map(function(x){ return '<div class="k"><b>'+esc(x.v)+'</b><span>'+esc(x.l)+'</span></div>'; }).join('');
   return root(P,3)+'<div class="p-hd">'+av(P,104)+'<div style="min-width:0;flex:1">'+nmb(P)+'<div style="margin-top:10px">'+areasBlk(P)+'</div></div></div>'
    +'<div class="p-rt"><div>'+P.st+'</div>'+barsBlk(P)+shs(P)+'</div>'
    +'<div class="p-bm">'+kk+'<div>'+cnts(P)+'<div style="margin-top:10px">'+ft(P)+'</div></div></div></div>'; },
  4:function(P){ var kk=P.k.map(function(x){ return '<div class="t c2"><b class="big">'+esc(x.v)+'</b><small class="l">'+esc(x.l)+'</small></div>'; }).join('');
   return root(P,4)+'<div class="t ph c2">'+av(P,110)+'</div><div class="t w c4">'+nmb(P)+'<div style="margin-top:8px">'+P.st+'</div></div>'
    +(P.areas?'<div class="t w c6">'+P.areas+'</div>':'')+kk+(P.bars.length?'<div class="t c3">'+barsBlk(P)+'</div>':'')+(P.cnt.length?'<div class="t c3">'+cnts(P)+'</div>':'')
    +(P.sh.length?'<div class="t c3">'+shs(P)+'</div>':'')+(P.ft?'<div class="t c3">'+ft(P)+'</div>':'')+'</div>'; },
  5:function(P){ var kk=P.k.map(function(x){ return '<div class="tl"><b class="big">'+esc(x.v)+'</b><small>'+esc(x.l)+'</small></div>'; }).join('');
   var colr=['#f59e0b','#ef4444','#eab308','#22c55e']; var tot=P.cnt.reduce(function(a,c){return a+(parseFloat(c.v)||0);},0)||1;
   var dn=P.cnt.map(function(c,i){ var p=Math.round((parseFloat(c.v)||0)/tot*100); return '<div class="dn"><div class="rg" style="--p:'+p+';--c:'+colr[i%4]+'"><b>'+esc(c.v)+'</b></div><span>'+esc(c.l)+'</span></div>'; }).join('');
   return root(P,5)+'<div class="p-ph">'+av(P,130)+nmb(P)+P.st+'</div><div class="p-kp">'+kk+(P.bars.length?'<div class="tl w3">'+barsBlk(P)+'</div>':'')+(P.areas?'<div class="tl w3">'+P.areas+'</div>':'')+'</div>'
    +(dn?'<div class="p-dn">'+dn+'</div>':'')+'<div class="p-ft">'+shs(P)+ft(P)+'</div></div>'; },
  6:function(P){ var kk=P.k.length?'<div class="m lt"><h5>'+L3('Results','Resultados','実績')+'</h5>'+P.k.map(function(x){ return kv(x.l,esc(x.v)); }).join('')+'</div>':'';
   return root(P,6)+'<div class="m ph">'+av(P,100)+'</div><div class="m c2"><div class="v-nm">'+P.nm+'</div><div class="v-rl">'+esc(P.rl)+'</div><div style="margin-top:8px">'+P.st+'</div></div>'
    +(P.areas?'<div class="m lt c3">'+P.areas+'</div>':'')+kk+(P.bars.length?'<div class="m"><h5>'+L3('Performance','Desempeño','パフォーマンス')+'</h5>'+barsBlk(P)+'</div>':'')+(P.cnt.length?'<div class="m c3">'+cnts(P)+'</div>':'')
    +(P.sh.length?'<div class="m lt">'+shs(P)+'</div>':'')+(P.ft?'<div class="m c3">'+ft(P)+'</div>':'')+'</div>'; }
 };
 function compose(html,p){ var v=cur(); if(!v||!D[v]||/\bpcv\b/.test(html.slice(0,160))) return html; try{ var P=parts(html); if(!P) return html; P.p=p; return D[v](P); }catch(e){ return html; } }
 function wrap(){ if(typeof window.ktPcCard!=='function'||window.ktPcCard.__pcv) return false;
  var c=window.ktPcCard, a=window.ktPcApprover;
  window.ktPcCard=function(b,p){ var h=c.apply(this,arguments); return compose(h,p); }; window.ktPcCard.__pcv=1;
  if(typeof a==='function'){ window.ktPcApprover=function(name,role,p){ var h=a.apply(this,arguments); return compose(h,p); }; window.ktPcApprover.__pcv=1; }
  return true; }
 function picker(){ try{
  var first=document.querySelector('.bd-pc'); if(!first) return; var grid=first.parentElement; if(!grid) return; css();
  var v=cur(); grid.classList.add('pcv-grid'); grid.style.gridTemplateColumns='repeat(auto-fill,minmax('+(GRID[v]||270)+'px,1fr))';
  var pk=document.getElementById('pcv-pick'); var sig=v+'|'+((typeof S!=='undefined'&&S.lang)||'');
  if(pk&&pk.nextElementSibling===grid&&pk.dataset.s===sig) return; if(pk) pk.remove();
  pk=document.createElement('div'); pk.id='pcv-pick'; pk.dataset.s=sig; var li=((typeof S!=='undefined'&&S.lang)==='en')?0:((typeof S!=='undefined'&&S.lang)==='ja')?2:1;
  pk.innerHTML='<span>'+L3('Card design','Diseño de tarjeta','カードデザイン')+'</span>'+NAMES.map(function(n,i){ return '<button type="button" data-v="'+i+'" class="'+(i===v?'on':'')+'"><i></i>'+esc(n[li])+'</button>'; }).join('');
  grid.parentNode.insertBefore(pk,grid); }catch(e){} }
 document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('#pcv-pick button'); if(!b) return; e.stopPropagation(); e.preventDefault(); try{ localStorage.setItem(key(),b.dataset.v); }catch(x){} try{ renderBd(); }catch(x){} },true);
 setInterval(function(){ wrap(); picker(); },500);
})();
/* Documentos aprobados: tarjeta (ID + historial + información) y visor interno con solo «Exportar PDF» */
(function(){
  var X=function(es,en,ja){ try{ return AT(es,en,ja||en); }catch(e){ return es; } };
  var ES=function(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var CSS='.apc-list{display:flex;flex-direction:column;gap:12px}'+
  '.apc{display:block;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;border:1px solid var(--border,#e2e8f0);border-left:5px solid #16a34a;border-radius:14px;background:var(--card,#fff);padding:14px 16px;transition:box-shadow .15s,transform .15s,border-color .15s}'+
  '.apc:hover,.apc:focus-visible{box-shadow:0 8px 22px rgba(23,52,95,.14);transform:translateY(-1px);border-color:#16a34a;outline:none}'+
  '.apc-h{display:flex;gap:12px;align-items:center;flex-wrap:wrap}'+
  '.apc.pd{border-left-color:#d97706}.apc.rj{border-left-color:#dc2626}.apc-ok.pd{background:#fef3c7;color:#92400e}.apc-ok.rj{background:#fee2e2;color:#991b1b}'+
  '.apc-ok{background:#dcfce7;color:#166534;border-radius:999px;padding:4px 10px;font:700 12px system-ui,sans-serif;white-space:nowrap}'+
  '.apc-id{font:800 19px/1.1 Poppins,Inter,system-ui,sans-serif;color:#17345F;letter-spacing:.2px}'+
  '.apc-ty{background:#EEF2F7;color:#17345F;border-radius:8px;padding:3px 9px;font:700 11.5px system-ui,sans-serif}'+
  '.apc-open{margin-left:auto;display:inline-flex;align-items:center;gap:6px;color:#2563eb;font:700 12.5px system-ui,sans-serif;white-space:nowrap}'+
  '.apc-inf{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 0;font-size:12.5px;color:var(--muted,#64748b)}.apc-inf b{color:var(--ink,#17345F);font-weight:700}'+
  '.apc-hist{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:var(--surface-2,#f8fafc)}'+
  '.apc-hist>small{display:block;font:700 10.5px system-ui,sans-serif;letter-spacing:.7px;text-transform:uppercase;color:var(--muted,#64748b);margin-bottom:6px}'+
  '.apc-ev{display:grid;grid-template-columns:18px minmax(0,1.2fr) minmax(0,1.4fr) auto;gap:8px;align-items:baseline;padding:3px 0;font-size:12.5px;border-top:1px dashed rgba(100,116,139,.25)}'+
  '.apc-ev:first-of-type{border-top:0}.apc-ev i{font-style:normal;color:#16a34a;font-weight:800}.apc-ev.rt i{color:#d97706}.apc-ev span{color:var(--muted,#64748b)}.apc-ev em{font-style:normal;color:var(--muted,#64748b);white-space:nowrap}'+
  '@media(max-width:640px){.apc-ev{grid-template-columns:18px 1fr auto}.apc-ev span{display:none}}';
  function css(){ if(document.getElementById('apc-css')) return ''; return '<style id="apc-css">'+CSS+'</style>'; }
  function fd(iso){ try{ var d=new Date(iso); if(isNaN(d)) return ''; return d.toLocaleDateString(({en:'en-US',es:'es-MX',ja:'ja-JP'})[S.lang]||'es-MX',{day:'2-digit',month:'short',year:'numeric'}); }catch(e){ return ''; } }
  function ft(iso){ try{ var d=new Date(iso); if(isNaN(d)) return ''; return fd(iso)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }catch(e){ return ''; } }
  var TYPE={rfq:['RFQ','RFQ','RFQ'],bm:['Benchmark','Benchmark','ベンチマーク'],ringi:['Ringi','Ringi','稟議'],alta:['Alta de proveedor','Supplier registration','仕入先登録']};

  function card(kind,id,head,info,events,pill){ pill=pill||{c:'',t:X('Aprobado','Approved','承認済')};
    var ev=events.map(function(e){ return '<div class="apc-ev'+(e.rt?' rt':'')+'"><i>'+(e.rt?'↩':'✓')+'</i><b>'+ES(e.role)+'</b><span>'+ES(e.who)+'</span><em>'+ES(e.when)+'</em></div>'; }).join('');
    return '<div class="apc '+(pill.c||'')+'" role="button" tabindex="0" data-apv="'+ES(kind+'|'+id)+'"><div class="apc-h"><span class="apc-ok '+(pill.c||'')+'">'+(pill.c?'':'✓ ')+ES(pill.t)+'</span><span class="apc-id">'+ES(head)+'</span><span class="apc-ty">'+ES(X.apply(null,TYPE[kind]))+'</span><span class="apc-open">'+ES(X('Abrir documento','Open document','文書を開く'))+' ›</span></div>'+
      (info.length?'<div class="apc-inf">'+info.map(function(p){ return '<span>'+ES(p[0])+': <b>'+ES(p[1])+'</b></span>'; }).join('')+'</div>':'')+
      '<div class="apc-hist"><small>'+ES(X('Historial','History','履歴'))+'</small>'+(ev||'<span style="font-size:12.5px;color:var(--muted,#64748b)">—</span>')+'</div></div>';
  }
  function wrap(title,n,cards){ return css()+'<div class="card card-b" style="margin-top:14px"><div class="card-h"><div><h2>'+ES(title)+'</h2><p class="sub">'+n+' · '+ES(X('abre cada documento en el visor interno (solo exportación a PDF)','open each document in the internal viewer (PDF export only)','内部ビューアで開く（PDF出力のみ）'))+'</p></div></div>'+(n?'<div class="apc-list">'+cards+'</div>':'<div class="empty"><p>'+ES(X('Aquí aún no hay nada.','Nothing here yet.','まだありません。'))+'</p></div>')+'</div>'; }

  /* ---- RFQ / Benchmark / Ringi ---- */
  function rfqEvents(r,ph){
    var q=r.rfq, out=[];
    STAGES.forEach(function(s){ if(s.ph!==ph) return; (s.roles||[]).forEach(function(ro){ var g=q.sigs&&q.sigs[ro]; if(g) out.push({t:String(g.date||g.at||''),role:roleL(ro),who:g.name||'',when:ft(g.date||g.at)}); }); });
    (q.log||[]).forEach(function(l){ var fs=STAGES[SIDX[l.from]]; if(fs&&fs.ph===ph) out.push({t:String(l.date||''),rt:1,role:X('Devuelto','Returned','差戻し'),who:(l.name||'')+(l.comment?' — '+l.comment:''),when:ft(l.date)}); });
    out.sort(function(a,b){ return a.t.localeCompare(b.t); }); return out;
  }
  window.__apprNew=function(me,items,col,title,H,mode){
    var kind=col.c, cards=items.filter(function(r){ return r.rfq; }).map(function(r){ var q=r.rfq, sel=(q.sups&&q.sel!==''&&q.sups[+q.sel])?q.sups[+q.sel].n:'';
      var info=[[X('Solicitud','Request','依頼'),H.reqName(r)||q.title||r.id],[X('Solicitante','Requester','依頼者'),r.requester||'—'],[X('Monto','Amount','金額'),H.money(r.gross,r.cur)]];
      if(kind!=='rfq'&&sel) info.push([X('Proveedor','Supplier','サプライヤー'),sel]);
      if(kind==='ringi'&&r.budgetId) info.push([X('Presupuesto','Budget','予算'),r.budgetId]);
      var pill=null; if(mode){ var okd=q.stage==='done'||(function(){ try{ var st=STAGES.filter(function(s){ return s.ph===kind; }); return st.length&&SIDX[q.stage]>SIDX[st[st.length-1].k]; }catch(e){ return false; } })(); pill=okd?{c:'',t:X('Aprobado','Approved','承認済')}:(mode==='rej'?{c:'rj',t:X('Rechazado','Rejected','却下')}:{c:'pd',t:X('En aprobación','In approval','承認中')}); }
      return card(kind,r.id,(q.rfqNo||r.id)+(q.rfqNo&&q.rfqNo!==r.id?'':''),info,rfqEvents(r,kind),pill); }).join('');
    return wrap(title,items.filter(function(r){ return r.rfq; }).length,cards);
  };

  /* ---- Alta de proveedor ---- */
  function altaEvents(it){ return (it.log||[]).map(function(l){ var rt=/devuel|return|modific/i.test(l.label||''); return {t:String(l.at||''),rt:rt,role:l.label||'',who:(l.name?alTitle(l.name):'')+(l.text?' — '+l.text:''),when:ft(l.at)}; }); }
  function altaCard(it){ return card('alta',it.id,it.id,[[X('Proveedor','Supplier','仕入先'),(it.v&&it.v.company)||'—'],[X('Comprador','Buyer','バイヤー'),alTitle(it.buyerName)],[X('Aprobada','Approved','承認日'),fd(it.doneAt)||'—']],altaEvents(it)); }
  var _trk=alTrackHTML;
  alTrackHTML=function(p){
    var L=alTouched(p).slice().sort(function(a,b){ return String(b.submittedAt||b.date).localeCompare(String(a.submittedAt||a.date)); });
    var dn=L.filter(function(i){ return i.status==='done'; }), op=L.filter(function(i){ return i.status!=='done'; });
    var hd=dn.length?wrap(X('Altas aprobadas','Approved registrations','承認済みの仕入先登録'),dn.length,dn.map(altaCard).join('')):'';
    var rows='<div class="card card-b al-sec"><h3>'+X('Seguimiento de altas','Registration tracking')+'</h3>'+(op.length?op.map(function(i){ return alRow(i,X('Ver','View')); }).join(''):'<p class="muted" style="margin:6px 0">'+X('Aún no hay altas en proceso.','No registrations in progress.')+'</p>')+'</div>';
    return rows+hd;
  };

  /* ---- Visor interno: solo «Exportar PDF» ---- */
  var lib=null;
  async function unz(b64){ var bin=Uint8Array.from(atob(b64),function(c){ return c.charCodeAt(0); }); var st=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip')); return await new Response(st).text(); }
  function run(txt){ var s=document.createElement('script'); s.textContent='(function(){'+txt+'\n})();'; document.head.appendChild(s); s.remove(); }
  async function pdfjs(){ if(lib) return lib; if(globalThis.__pdfjsLib){ lib=globalThis.__pdfjsLib; return lib; } if(!window.KT_PDFJS) throw new Error('pdf.js'); run(await unz(window.KT_PDFJS.wk)); run(await unz(window.KT_PDFJS.lib)); lib=globalThis.__pdfjsLib; if(!lib) throw new Error('pdf.js'); return lib; }
  var safe=function(s){ try{ var f=window.__kxEx2&&window.__kxEx2.safe; return f?f(s):String(s||'').replace(/[^\w.\-]+/g,'_'); }catch(e){ return String(s||'').replace(/[^\w.\-]+/g,'_'); } };
  async function makeBlob(kind,id){
    if(kind==='alta'){ var it=alDB().items.find(function(x){ return x.id===id; }); if(!it) throw new Error('alta'); return {blob:await alExportPdf(it),name:'Alta_'+safe(it.id)+'_'+safe(it.v&&it.v.company)+'_APROBADA.pdf',title:it.id,sub:(it.v&&it.v.company)||''}; }
    var r=S.reqs.find(function(x){ return x.id===id; }); if(!r||!r.rfq) throw new Error('req'); var q=r.rfq, no=q.rfqNo||r.id;
    var f=kind==='rfq'?window.__kxRfqBlob:kind==='bm'?window.__kxBmBlob:window.__kxRgBlob, pre={rfq:'RFQ',bm:'Benchmark',ringi:'RINGI'}[kind];
    return {blob:await f(r,'pdf'),name:pre+'_'+safe(no)+'_'+safe(r.requester)+'_APROBADO.pdf',title:no,sub:q.title||''};
  }
  async function openDoc(kind,id){
    var D=document; try{ if(window.parent&&window.parent.document&&window.parent.document.body) D=window.parent.document; }catch(e){}
    var old=D.getElementById('apv-ov'); if(old) old.remove();
    var ov=D.createElement('div'); ov.id='apv-ov'; ov.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#1e2127;display:flex;flex-direction:column;font:13px system-ui,-apple-system,Segoe UI,sans-serif;color:#e8ebf0';
    var BS='border:1px solid #4a5160;background:#2b303a;color:#e8ebf0;border-radius:8px;padding:6px 12px;cursor:pointer;font:600 13px system-ui';
    ov.innerHTML='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 14px;background:#12151b;border-bottom:1px solid #333a46">'+
      '<div style="min-width:0;flex:1 1 220px"><b data-v="ti" style="font-size:15px">'+ES(X.apply(null,TYPE[kind]))+' · '+ES(id)+'</b><div data-v="su" style="color:#9aa3b2;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+ES(X((function(){ try{ var rr=S.reqs.find(function(x){ return x.id===id; }); return !rr||!rr.rfq||rr.rfq.stage==='done'||kind==='alta'; }catch(e){ return true; } })()?'Documento aprobado · solo lectura':'Documento en proceso · solo lectura',(function(){ try{ var rr=S.reqs.find(function(x){ return x.id===id; }); return !rr||!rr.rfq||rr.rfq.stage==='done'||kind==='alta'; }catch(e){ return true; } })()?'Approved document · read only':'Document in process · read only','承認済み文書・閲覧のみ'))+'</div></div>'+
      '<span data-v="pg" style="color:#9aa3b2;min-width:70px;text-align:center">…</span>'+
      '<button type="button" data-v="zo" style="'+BS+'" title="'+ES(X('Alejar','Zoom out','縮小'))+'">−</button><button type="button" data-v="fit" style="'+BS+'">'+ES(X('Ajustar','Fit','全体'))+'</button><button type="button" data-v="zi" style="'+BS+'" title="'+ES(X('Acercar','Zoom in','拡大'))+'">+</button>'+
      '<button type="button" data-v="dl" style="'+BS+';background:#2563eb;border-color:#2563eb" disabled>⬇ '+ES(X('Exportar PDF','Export PDF','PDF出力'))+'</button>'+
      '<button type="button" data-v="x" style="'+BS+'">✕ '+ES(X('Cerrar','Close','閉じる'))+'</button></div>'+
      '<div data-v="sc" style="flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;align-items:center;gap:14px"><div data-v="msg" style="margin-top:40px;color:#9aa3b2">'+ES(X('Abriendo el documento…','Opening the document…','文書を開いています…'))+'</div></div>';
    D.body.appendChild(ov);
    var q=function(s){ return ov.querySelector('[data-v="'+s+'"]'); }, sc=q('sc'), z=1, pdf=null, tok=0, closed=false, blob=null, fname='documento.pdf';
    var onKey=function(e){ if(e.key==='Escape'){ e.stopPropagation(); close(); } };
    function close(){ closed=true; try{ pdf&&pdf.destroy(); }catch(e){} ov.remove(); D.removeEventListener('keydown',onKey,true); }
    D.addEventListener('keydown',onKey,true);
    ov.addEventListener('contextmenu',function(e){ e.preventDefault(); });
    async function draw(){
      if(!pdf) return; var my=++tok; sc.innerHTML='';
      var avail=Math.max(280,Math.min(sc.clientWidth-32,980)), dpr=Math.min(window.devicePixelRatio||1,2.5);
      for(var n=1;n<=pdf.numPages;n++){ if(closed||my!==tok) return;
        var page=await pdf.getPage(n), v0=page.getViewport({scale:1}), css_=avail*z/v0.width, vp=page.getViewport({scale:css_*dpr});
        var cv=D.createElement('canvas'); cv.width=Math.floor(vp.width); cv.height=Math.floor(vp.height); cv.style.cssText='width:'+Math.floor(vp.width/dpr)+'px;height:'+Math.floor(vp.height/dpr)+'px;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.5);flex:none';
        sc.appendChild(cv);
        try{ await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise; }catch(e){ console.warn('apv page',n,e); }
        q('pg').textContent=X('Página ','Page ','')+n+' / '+pdf.numPages; }
      q('pg').textContent=pdf.numPages+(pdf.numPages===1?X(' página',' page',' ページ'):X(' páginas',' pages',' ページ')); }
    ov.addEventListener('click',async function(e){ var b=e.target.closest&&e.target.closest('[data-v]'); if(!b) return; var a=b.getAttribute('data-v');
      if(a==='x') close(); else if(a==='dl'&&blob) await scSaveBlob(blob,fname);
      else if(a==='zi'){ z=Math.min(4,z*1.25); draw(); } else if(a==='zo'){ z=Math.max(.4,z/1.25); draw(); } else if(a==='fit'){ z=1; draw(); } });
    var rt=null; try{ new ResizeObserver(function(){ clearTimeout(rt); rt=setTimeout(function(){ if(pdf&&!closed) draw(); },250); }).observe(sc); }catch(e){}
    try{
      var o=await makeBlob(kind,id); if(closed) return; blob=o.blob; fname=o.name; q('ti').textContent=X.apply(null,TYPE[kind])+' · '+o.title; if(o.sub) q('su').textContent=o.sub; q('dl').disabled=false;
      var L=await pdfjs(); pdf=await L.getDocument({data:new Uint8Array(await blob.arrayBuffer()),disableFontFace:true,isEvalSupported:false,useSystemFonts:true}).promise;
      if(closed){ try{ pdf.destroy(); }catch(e){} return; } await draw();
    }catch(err){ console.error('apv',err); if(!closed) sc.innerHTML='<div style="margin-top:40px;text-align:center;max-width:420px"><p style="margin:0 0 12px">'+ES(X('No se pudo mostrar el documento.','The document could not be shown.','文書を表示できません。'))+'</p>'+(blob?'<button type="button" data-v="dl" style="'+BS+';background:#2563eb;border-color:#2563eb">⬇ '+ES(X('Exportar PDF','Export PDF','PDF出力'))+'</button>':'')+'</div>'; }
  }
  window.__apdOpen=openDoc;
  document.addEventListener('click',function(e){ var c=e.target.closest&&e.target.closest('[data-apv]'); if(!c) return; e.preventDefault(); e.stopPropagation(); var p=c.getAttribute('data-apv').split('|'); openDoc(p[0],p.slice(1).join('|')); },true);
  document.addEventListener('keydown',function(e){ if(e.key!=='Enter'&&e.key!==' ') return; var c=e.target.closest&&e.target.closest('[data-apv]'); if(!c) return; e.preventDefault(); var p=c.getAttribute('data-apv').split('|'); openDoc(p[0],p.slice(1).join('|')); },true);
})();
/* Presupuesto: cada persona ve solo el de su departamento, y solo quien tiene acceso a RFQ / Benchmark / Ringi */
(function(){
  var X=function(es,en,ja){ try{ return AT(es,en,ja||en); }catch(e){ return es; } };
  var MAP={'facilities':'FC','finanzas / contabilidad':'ACC','blanking':'BL1','medio ambiente':'ENV','servicios generales':'GA','recursos humanos':'HR','auditoría interna':'IAD','logística interna':'IL','tecnologías de la información':'IT','mantenimiento':'MT','control de producción':'PC','ingeniería de producción':'PE','calidad':'QC','compras y ventas':'SP','estampado':'ST','seguridad industrial':'Safety','tps / po':'TPS','soldadura':'WE'};
  function myDept(p){
    var lab=''; try{ var a=window.parent.KT_AREA_OF&&window.parent.KT_AREA_OF(p.name); lab=(a&&a.label)||''; }catch(e){}
    var c=MAP[String(lab).toLowerCase()]; if(c&&BY_DEPT[c]) return c;
    if(BY_DEPT[p.dept]) return p.dept; return null;
  }
  function hasAcc(p){ try{ if(isBuyer()) return true; }catch(e){} return !!(p&&((p.roles&&p.roles.length)||p.grp==='padm')); }
  window.__budDept=function(){ return myDept(profile()); };
  window.__budAccess=function(){ return hasAcc(profile()); };
  var _rb=renderBudget;
  renderBudget=function(){
    var p=profile(), main=$('#main');
    var box=function(t,s){ main.innerHTML='<div class="page-h"><div><h2>'+t+'</h2></div></div><div class="card card-b"><div class="empty"><p>'+s+'</p></div></div>'; };
    if(!hasAcc(p)){ box(t('b.h'),X('No tienes acceso al presupuesto. Solo lo ven quienes participan en RFQ, Benchmark o Ringi.','You do not have access to the budget. Only people who take part in RFQ, Benchmark or Ringi can see it.','予算を閲覧できません。RFQ・ベンチマーク・稟議の関係者のみ閲覧できます。')); return; }
    var all=false; try{ all=!!(p.admin||window.cmpPadm(p)); }catch(e){}
    if(all){   /* administración: consulta el presupuesto de cualquier área con el selector */
      if(!BY_DEPT[S.bDept]){ var d0=myDept(p); S.bDept=d0||Object.keys(BY_DEPT)[0]; }
      return _rb.apply(this,arguments);
    }
    var d=myDept(p);
    if(!d){ box(t('b.h'),X('Tu departamento no tiene presupuesto cargado.','Your department has no budget loaded.','所属部門の予算が登録されていません。')); return; }
    S.bDept=d;
    _rb.apply(this,arguments);
    var sel=document.getElementById('b-dept');
    if(sel){ var dep=DEPT[d]; var tag=document.createElement('span'); tag.className='tag'; tag.style.cssText='font-size:.85rem;padding:8px 14px'; tag.textContent=d+' · '+((dep&&dep.name)||d); sel.replaceWith(tag); }
  };
  setInterval(function(){ try{ var b=document.querySelector('.tab[data-tab="budget"]'); if(b) b.hidden=!hasAcc(profile()); }catch(e){} },1000);
})();

/* "Mis registros" (hub del módulo) ya no se muestra: lleva a la pantalla de Inicio */
(function(){
  var X=function(es,en,ja){ try{ return AT(es,en,ja||en); }catch(e){ return es; } };
  function visible(){ try{ var f=window.frameElement; return !!(f&&f.offsetWidth>0&&f.offsetHeight>0); }catch(e){ return false; } }
  function goHome(){ try{ var P=window.parent, b=P.document.querySelector('#kxd .kd-i[data-go="home"]'); if(b){ b.click(); return true; } }catch(e){} return false; }
  var _rh=renderHub;
  renderHub=function(){ if(visible()&&goHome()) return; _rh.apply(this,arguments); };
  KXH.hubLabel=function(){ try{ document.querySelectorAll('.hub-back span').forEach(function(s){ s.textContent=X('Inicio','Home','ホーム'); }); }catch(e){} };   /* paso de render */
})();
