/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: actualizaciones del sistema y avisos de la administración (compartidos) */

/* ===== Actualizaciones del sistema + avisos de administración ===== */
(function(){
  if(window.KXREL) return;
  /* Para publicar una actualización nueva: agregar un objeto AL INICIO de REL (el primero es la revisión vigente). */
  var REL=[
   {v:'4.0.7',rev:1,date:'2026-12-22',title:['Desempeño de Compras','Purchasing performance','購買の実績'],items:[
     ['Administración de Compras ve cómo va cada comprador: estatus, carga abierta, porcentaje a tiempo, días en Compras y causas del atraso.','Purchasing Administration sees how each buyer is doing: status, open workload, on-time percentage, days in Purchasing and causes of delay.','購買管理は各購買担当者の状況（ステータス・未完了・納期遵守率・購買日数・遅延原因）を確認できます。'],
     ['Cada comprador ve sus solicitudes por área y por usuario, con sus pendientes y atrasos.','Each buyer sees their requests by area and by user, with pending items and delays.','各購買担当者は部署別・依頼者別の依頼と未完了・遅延を確認できます。']]},
   {v:'4.0.6',rev:1,date:'2026-12-22',title:['Estatus de órdenes de compra','Purchase order status','発注書のステータス'],items:[
     ['El Dashboard muestra el estatus de las órdenes de compra contra la fecha requerida: a tiempo, en riesgo, atrasadas y entregadas, con las causas del atraso.','The Dashboard shows purchase order status against the required date: on time, at risk, delayed and delivered, with the causes of delay.','ダッシュボードに希望日に対する発注書のステータス（期限内・リスク・遅延・納品済）と遅延の原因を表示します。'],
     ['Compras registra la PO (número, emisión y fecha promesa) y el solicitante o Compras marcan «Recibido» y el motivo del atraso.','Purchasing records the PO (number, issue and promised date) and the requester or Purchasing marks «Received» and the reason for the delay.','購買がPO（番号・発行日・約束日）を登録し、依頼者または購買が「受領」と遅延理由を登録します。']]},
   {v:'4.0.5',rev:1,date:'2026-12-19',title:['Dashboard de gastos e inversiones','Spending and investment dashboard','費用・投資ダッシュボード'],items:[
     ['Nuevo Dashboard: presupuesto, monto cotizado por día y por mes, y lo pagado; Contabilidad registra el pago al terminar cada proceso.','New Dashboard: budget, quoted amount by day and month, and what was paid; Accounting records the payment when each process is completed.','新ダッシュボード：予算、日別・月別の見積額、支払額。各プロセス完了時に経理が支払を登録します。'],
     ['La bandeja tiene «Crear -1K» y «Crear +1K» para todos los que pueden solicitar; se retiró la ventana vieja de solicitudes de cotización.','The inbox has «Create -1K» and «Create +1K» for everyone who can request; the old quotation-request window was removed.','受信箱に「-1K作成」「+1K作成」を表示。旧見積依頼画面は廃止しました。'],
     ['Avisos de la campana visibles, botón Inicio dentro de la página, zoom correcto de PDF anexos y Matriz de accesos solo para la administración.','Bell notices are shown, Home button inside the page, correct zoom of attached PDFs and the Access matrix only for administration.','ベル通知の表示、ページ内のホームボタン、添付PDFの拡大表示を修正、アクセス権マトリクスは管理者のみ。']]},
   {v:'4.0.4',rev:1,date:'2026-12-19',title:['Idioma en las ventanas de Compras','Language in Purchasing windows','購買画面の言語'],items:[
     ['Al cambiar de idioma con una ventana ya abierta (o después de entrar) las bandejas y tableros de Compras seguían en español; ahora cambian al momento.','Changing the language with a window already open (or after signing in) left the Purchasing inboxes and dashboards in Spanish; they now change immediately.','画面を開いた後（またはログイン後）に言語を変更しても購買の受信箱やダッシュボードがスペイン語のままでした。すぐに切り替わるようになりました。'],
     ['También se traducen Administración (usuarios, solicitudes y bitácora), la Matriz de accesos, el indicador de guardado, la pantalla de carga, los avisos y los puestos de cada persona.','Administration (users, requests and log), the Access matrix, the save indicator, the loading screen, notices and job titles are also translated.','管理（ユーザー・依頼・履歴）、アクセス権マトリクス、保存表示、読み込み画面、通知、各人の役職も翻訳されます。']]},
   {v:'4.0.3',rev:1,date:'2026-12-18',title:['Ventanas más rápidas','Faster windows','画面の高速化'],items:[
     ['Compras se carga una sola vez al entrar; abrir o cambiar de ventana ya no recarga todo ni vuelve a descargar los datos.','Purchasing loads once at sign-in; opening or switching windows no longer reloads everything or downloads the data again.','購買はログイン時に一度だけ読み込み、画面の切り替えで再読み込みしません。'],
     ['Al entrar con otro usuario ya no aparece por unos segundos la información del usuario anterior.','Signing in as another user no longer shows the previous user for a few seconds.','別のユーザーでログインしても前のユーザーの情報が表示されません。'],
     ['El administrador de pruebas actúa como Compras, especialista/ingeniero, gerente y gran gerente.','The test administrator acts as Purchasing, specialist/engineer, manager and general manager.','テスト用管理者は購買・スペシャリスト・マネージャー・GMとして操作できます。']]},
   {v:'4.0.2',rev:1,date:'2026-12-18',title:['Aprobación del gerente en solicitudes menores','Manager approval for small requests','少額申請のマネージャー承認'],items:[
     ['Las solicitudes menores a 20,000 MXN las aprueba primero el gerente del área (CMP_FLUJOS) y después pasan a Compras. Bandeja › Solicitudes de cotización › Por aprobar.','Requests under 20,000 MXN are approved first by the area manager (CMP_FLUJOS) and then go to Purchasing. Inbox › Quotation requests › To approve.','2万MXN未満の申請はまずエリアマネージャーが承認し、その後購買へ。'],
     ['El administrador ve en Recibido todo lo que puede firmar (también borradores de RFQ).','The administrator sees in Received everything they can sign (including RFQ drafts).','管理者は署名できるものをすべて受信に表示。']]},
   {v:'4.0.1',rev:1,date:'2026-12-18',title:['Ajustes de pruebas','Testing adjustments','テスト用の調整'],items:[
     ['El administrador puede firmar cualquier etapa de cualquier departamento (pruebas) y eliminar solicitudes desde Administración.','The administrator can sign any stage of any department (testing) and delete requests from Administration.','管理者はすべての部門・段階で署名でき、管理画面から依頼を削除できます（テスト用）。'],
     ['Administración en la barra lateral; el Inicio ya no corta los mosaicos.','Administration in the side bar; Home no longer cuts the tiles.','サイドバーに管理を追加。ホームのタイルが切れなくなりました。'],
     ['El idioma vuelve correctamente a español.','Language switches back to Spanish correctly.','スペイン語に正しく戻ります。'],
     ['Se quitó la ventana de Flujos de aprobación: los flujos se editan en la hoja CMP_FLUJOS.','Approval flows window removed: flows are edited in the CMP_FLUJOS sheet.','承認フロー画面を削除：CMP_FLUJOSシートで編集します。']]},
   {v:'4.0.0',rev:1,date:'2026-12-18',title:['Portal con el diseño del sistema anterior','Portal with the previous system design','旧システムのデザインのポータル'],items:[
     ['Inicio, barra lateral, temas, idiomas, novedades, comentarios, selector de fechas y vista por dispositivo del sistema anterior.','Home, side bar, themes, languages, news, comments, date picker and device view from the previous system.','旧システムのホーム、サイドバー、テーマ、言語、お知らせ、コメント、日付選択、デバイス表示。'],
     ['Matriz de accesos guardada en el servidor para todos.','Access matrix saved on the server for everyone.','アクセス権マトリクスをサーバーに保存。'],
     ['Solicitudes de cotización menores a 1K y comentarios compartidos entre personas.','Quotation requests under 1K and comments shared between people.','1K未満の見積依頼とコメントを共有。'],
     ['Campana con los pendientes de cada persona y ajuste automático para celular, iPad y computadora.','Bell with each person\'s pending items and automatic fit for phone, iPad and computer.','各自の保留中の通知、スマホ・iPad・PCへの自動調整。']]},
   {v:'3.1.0',rev:1,date:'2026-12-17',title:['Administración de usuarios','User administration','ユーザー管理'],items:[
     ['Alta, baja y privilegios del personal; contraseña temporal con cambio obligatorio al primer ingreso.','Add, deactivate and grant privileges; temporary password changed at first login.','追加・無効化・権限付与、初回ログイン時のパスワード変更。']]},
   {v:'3.0.0',rev:1,date:'2026-12-16',title:['Datos compartidos en Google Sheets','Data shared in Google Sheets','Googleスプレッドシートでデータ共有'],items:[
     ['Solicitudes, RFQ, Bench Mark, Ringi, firmas y anexos se guardan en el servidor.','Requests, RFQ, Bench Mark, Ringi, signatures and attachments are saved on the server.','依頼・RFQ・ベンチマーク・稟議・署名・添付をサーバーに保存。']]}
  ];

  /* V4.0: la administración (ADMIN o padm) decide a quién se difunden los cambios */
  var rd=function(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }, wr=function(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
  var li=function(){ var l=(typeof LANG!=='undefined'&&LANG)||rd('ktmex_lang','es')||'es'; return l==='en'?1:l==='ja'?2:0; };
  var T=function(es,en,ja){ return [es,en,ja||en][li()]; };
  var tx=function(a){ return a[li()]||a[0]; };
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function fdate(d){ try{ return new Date(d.length<=10?d+'T12:00:00':d).toLocaleDateString(li()==1?'en-US':li()==2?'ja-JP':'es-MX',{day:'numeric',month:'short',year:'numeric'}); }catch(e){ return d; } }
  function lg_(){ try{ return !!SESSION||!!window.__ktSimUser; }catch(e){ return !!window.__ktSimUser; } }
  function meId(){ return (SESSION&&SESSION.user&&SESSION.user.username)||''; }
  function meU(){ var id=meId(), b=window.KTP&&KTP.ktBuyerNow_(); return {id:id,name:(SESSION&&SESSION.user&&SESSION.user.nombre)||id,g:b?1:0}; }
  var isAdmin=function(){ return !!(window.KTP&&KTP.canAdmin()); };
  var AUD={buyers:['Solo compradores','Buyers only','バイヤーのみ'],all:['Compradores y solicitantes','Buyers and requesters','バイヤーと依頼者'],none:['No difundir','Do not broadcast','配信しない']};
  var audOK=function(a){ var g=meU().g; return a==='all'||(a==='buyers'&&(g===1||g===2)); };
  var decisions=function(){ return (window.KT_NEWS&&KT_NEWS.aud)||{}; }, notices=function(){ return (window.KT_NEWS&&KT_NEWS.notices)||[]; };
  function pubNews(){ try{ KTP.call('cmpNovedadesSave',{data:window.KT_NEWS}).catch(function(e){ KTP.toast(e.message,'err'); }); }catch(e){} }
  var seenKey=function(){ return 'ktmex_seen_'+meId(); }, seenList=function(){ return rd(seenKey(),[]); };
  function items(){ var d=decisions(), out=[];
    REL.forEach(function(r){ var a=d[r.v]; if(isAdmin()||audOK(a)) out.push({k:'r:'+r.v,kind:'rel',r:r,aud:a,date:r.date}); });
    notices().forEach(function(n){ if(isAdmin()||audOK(n.aud)) out.push({k:'n:'+n.id,kind:'note',n:n,aud:n.aud,date:n.at}); });
    out.sort(function(x,y){ return String(y.date).localeCompare(String(x.date)); }); return out; }
  function unseen(){ var s=seenList(); return items().filter(function(i){ return s.indexOf(i.k)<0; }); }
  function markSeen(list){ var s=seenList(); list.forEach(function(i){ if(s.indexOf(i.k)<0) s.push(i.k); }); wr(seenKey(),s); }
  function audSelect(id,val,withNone){ return '<div class="ra" data-id="'+esc(id)+'">'+['buyers','all'].concat(withNone?['none']:[]).map(function(k){ return '<button type="button" data-aud="'+k+'" class="'+(val===k?'on':'')+'">'+esc(tx(AUD[k]))+'</button>'; }).join('')+'</div>'; }
  function itemHTML(i,mode){
    if(i.kind==='rel'){ var r=i.r, dec=i.aud;
      var pick=(isAdmin()&&mode==='hist')?'<div class="rd"><span>'+esc(T('Difundir esta actualización a:','Broadcast this update to:','この更新の配信先：'))+'</span>'+audSelect('rel:'+r.v,dec||'',true)+'</div>':'';
      return '<section data-k="r:'+r.v+'"><div class="rh"><span class="rv">v'+r.v+'</span><b>'+esc(tx(r.title))+'</b><small>'+T('Revisión ','Revision ','リビジョン ')+r.rev+' · '+esc(fdate(r.date))+'</small></div><ul>'+r.items.map(function(it){ return '<li>'+esc(tx(it))+'</li>'; }).join('')+'</ul>'+pick+'</section>'; }
    var n=i.n; return '<section data-k="n:'+n.id+'" class="note"><div class="rh"><span class="rv nt">📣 '+esc(T('Aviso','Notice','お知らせ'))+'</span><b>'+esc(n.title)+'</b><small>'+esc(n.by||'')+' · '+esc(fdate(n.at))+'</small></div>'+(n.body?'<p>'+esc(n.body).replace(/\n/g,'<br>')+'</p>':'')+'<div class="rd"><span>'+esc(T('Dirigido a: ','Sent to: ','配信先：'))+esc(tx(AUD[n.aud]||AUD.buyers))+'</span></div></section>'; }
  function close(){ var o=document.getElementById('kxrel-ov'); if(o) o.remove(); }
  function modal(list,mode){
    close(); var ov=document.createElement('div'); ov.id='kxrel-ov'; ov.setAttribute('data-nojt','1'); var hist=mode==='hist';
    var pendingDec=isAdmin()&&list.some(function(i){ return i.kind==='rel'&&!i.aud; });
    var head=hist?[T('Historial de revisiones y avisos','Revisions and notices','リビジョンとお知らせ'),T('Cambios publicados en el portal.','Changes published in the portal.','ポータルで公開された変更。')]:[T('Actualización del sistema','System update','システム更新'),T('Esto es lo nuevo desde tu última visita.','Here is what is new since your last visit.','前回の訪問以降の更新内容です。')];
    ov.innerHTML='<div class="rb" role="dialog" aria-modal="true"><div class="rt"><span class="ri">⟳</span><div><h3>'+esc(head[0])+'</h3><p>'+esc(head[1])+'</p></div></div><div class="rl">'+(list.length?list.map(function(i){ return itemHTML(i,mode); }).join(''):'<p class="em">'+esc(T('Aún no hay avisos.','No notices yet.','お知らせはまだありません。'))+'</p>')+'</div>'+(pendingDec?'<div class="rw"><p>'+esc(T('Como administrador, elige a quién se difunde esta actualización. Mientras no elijas, nadie más la verá.','As administrator, choose who this update is broadcast to. Until you do, nobody else will see it.','管理者として配信先を選択してください。選択するまで他のユーザーには表示されません。'))+'</p>'+list.filter(function(i){ return i.kind==='rel'&&!i.aud; }).map(function(i){ return '<div class="rd"><b>v'+i.r.v+'</b>'+audSelect('rel:'+i.r.v,'',true)+'</div>'; }).join('')+'</div>':'')+'<div class="rf">'+(isAdmin()?'<button type="button" class="b2" data-a="note">📣 '+esc(T('Publicar aviso','Publish notice','お知らせを公開'))+'</button>':'')+(hist?'':'<button type="button" class="b2" data-a="hist">'+esc(T('Ver historial','View history','履歴を見る'))+'</button>')+'<button type="button" class="b1" data-a="ok">'+esc(hist?T('Cerrar','Close','閉じる'):T('Entendido','Got it','了解'))+'</button></div></div>';
    document.body.appendChild(ov);
    (function place(){ try{ var rb=ov.querySelector('.rb'), k=document.getElementById('kxrel'), nv=document.querySelector('nav'), kr=k?k.getBoundingClientRect():null, nr=nv?nv.getBoundingClientRect():null;
      rb.style.left=Math.max(8,(nr?nr.left:0)+12)+'px'; rb.style.bottom=Math.max(8,window.innerHeight-(kr?kr.top:window.innerHeight-60)+8)+'px'; }catch(e){} })();
    ov.addEventListener('click',function(e){
      var ab=e.target.closest('[data-aud]'); if(ab){ var box=ab.parentNode, id=box.dataset.id, v=ab.dataset.aud; box.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on',x===ab); });
        if(id.indexOf('rel:')===0){ var d=decisions(); d[id.slice(4)]=v; window.KT_NEWS=window.KT_NEWS||{aud:{},notices:[]}; KT_NEWS.aud=d; pubNews(); } return; }
      var a=e.target.closest('[data-a]');
      if(a&&a.dataset.a==='hist'){ markSeen(list); modal(items(),'hist'); paint(); return; }
      if(a&&a.dataset.a==='note'){ noteDlg(); return; }
      if(a||e.target===ov){ if(!hist) markSeen(list); close(); paint(); } });
  }
  function noteDlg(pre){
    close(); var ov=document.createElement('div'); ov.id='kxrel-ov'; ov.setAttribute('data-nojt','1'); pre=pre||{};
    ov.innerHTML='<div class="rb" role="dialog" aria-modal="true"><div class="rt"><span class="ri">📣</span><div><h3>'+esc(pre.head||T('Publicar aviso','Publish notice','お知らせを公開'))+'</h3><p>'+esc(pre.sub||T('Elige quién lo recibirá: solo los compradores, o también los solicitantes.','Choose who receives it: buyers only, or requesters too.','配信先を選択：バイヤーのみ、または依頼者も。'))+'</p></div></div><div class="rl"><label>'+esc(T('Título','Title','タイトル'))+'</label><input id="kxn-t" type="text" value="'+esc(pre.title||'')+'"><label>'+esc(T('Detalle','Details','詳細'))+'</label><textarea id="kxn-b" rows="4">'+esc(pre.body||'')+'</textarea><label>'+esc(T('Difundir a','Broadcast to','配信先'))+'</label>'+audSelect('note','buyers',!!pre.allowNone)+'</div><div class="rf"><button type="button" class="b2" data-a="cancel">'+esc(T('Cancelar','Cancel','キャンセル'))+'</button><button type="button" class="b1" data-a="pub">'+esc(T('Publicar','Publish','公開'))+'</button></div></div>';
    document.body.appendChild(ov); var aud='buyers';
    ov.addEventListener('click',function(e){ var ab=e.target.closest('[data-aud]'); if(ab){ aud=ab.dataset.aud; ov.querySelectorAll('.ra button').forEach(function(x){ x.classList.toggle('on',x===ab); }); return; }
      var a=e.target.closest('[data-a]'); if(!a&&e.target!==ov) return; if(a&&a.dataset.a==='pub'){ var t=ov.querySelector('#kxn-t').value.trim(); if(!t){ ov.querySelector('#kxn-t').classList.add('bad'); return; }
        if(aud!=='none'){ var n=notices(); n.unshift({id:Date.now().toString(36),at:new Date().toISOString(),by:meU().name,title:t,body:ov.querySelector('#kxn-b').value.trim(),aud:aud}); window.KT_NEWS=window.KT_NEWS||{aud:{},notices:[]}; KT_NEWS.notices=n.slice(0,60); pubNews(); try{ markSeen([{k:'n:'+n[0].id}]); }catch(x){}
          try{ toast(T('Aviso publicado: ','Notice published: ','お知らせを公開：')+tx(AUD[aud])); }catch(x){} } }
      close(); paint(); }); }
  function paint(){ var el=document.getElementById('kxrel'); if(!el) return; var cur=REL[0], news=unseen().length>0;
    el.textContent=''; var b=document.createElement('b'); b.textContent='v'+cur.v.split('.').slice(0,2).join('.'); var s=document.createElement('span'); s.textContent='rev '+cur.rev; el.appendChild(b); el.appendChild(s);
    if(news){ var d=document.createElement('i'); el.appendChild(d); }
    el.title=T('Portal v','Portal v','ポータル v')+cur.v+' · '+T('revisión ','revision ','リビジョン ')+cur.rev+' — '+T('ver actualizaciones y avisos','view updates and notices','更新とお知らせを表示'); }
  function mount(){ var nav=document.querySelector('nav'); if(!nav) return false; var d=nav.children[0], menu=d&&d.children[1]; if(!menu) return false;
    var el=document.getElementById('kxrel'); if(!el){ el=document.createElement('button'); el.id='kxrel'; el.type='button'; el.setAttribute('data-nojt','1'); el.addEventListener('click',function(){ var l=items(); markSeen(l); modal(l,'hist'); paint(); }); }
    if(el.parentNode!==menu) menu.appendChild(el); return true; }
  var shown={};
  function check(){ mount(); paint(); if(!lg_()) return; if(document.getElementById('kxrel-ov')) return; var id=meId(), u=unseen(); if(u.length&&!shown[id+':'+u.map(function(i){return i.k;}).join()]){ shown[id+':'+u.map(function(i){return i.k;}).join()]=1; modal(u,'news'); } }
  var st=document.createElement('style'); st.textContent='#kxrel{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:1px;margin:auto auto 6px;padding:6px 4px;width:48px;border-radius:9px;cursor:pointer;position:relative;color:#9fb0c8;font:600 10px/1.1 system-ui,sans-serif;text-align:center}#kxrel b{font-size:11px;color:#fff;font-weight:700}#kxrel span{opacity:.8}#kxrel:hover{background:rgba(255,255,255,.1)}#kxrel i{position:absolute;top:0;right:1px;width:8px;height:8px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px rgba(11,23,48,.9)}'+
   '#kxrel-ov.kc{background:transparent;display:block;padding:0}#kxrel-ov.kc .rb{position:fixed;width:min(390px,calc(100vw - 24px));max-height:min(80vh,680px);border-radius:18px;box-shadow:0 18px 50px rgba(15,23,42,.35),0 0 0 1px rgba(15,23,42,.1);animation:kxrc .22s ease-out}@keyframes kxrc{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}#kxrel-ov.kc .rt{padding:16px 18px 8px}#kxrel-ov.kc .rl{padding:2px 18px 6px}#kxrel-ov.kc .rf{padding:10px 18px 14px}#kxrel-ov.kc .rw{padding:8px 18px}'+
   '#kxrel-ov{position:fixed;inset:0;z-index:2147483200;background:rgba(15,23,42,.55);display:grid;place-items:center;padding:16px;font:14px/1.4 system-ui,-apple-system,Segoe UI,sans-serif}#kxrel-ov .rb{background:#fff;color:#1f2430;border-radius:22px;width:min(580px,100%);max-height:min(84vh,100%);display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(15,23,42,.45);overflow:hidden}'+
   '#kxrel-ov .rt{display:flex;gap:14px;align-items:center;padding:20px 22px 10px}#kxrel-ov .ri{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:#eaf1ff;color:#2f6fed;font-size:22px;font-weight:700;flex:none}#kxrel-ov h3{margin:0;font-size:18px}#kxrel-ov .rt p{margin:2px 0 0;color:#8a93a8;font-size:13px}'+
   '#kxrel-ov .rl{overflow:auto;padding:4px 22px 8px}#kxrel-ov section{padding:12px 0;border-top:1px solid #eef1f6}#kxrel-ov section:first-child{border-top:0}#kxrel-ov .rh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}#kxrel-ov .rv{background:#2f6fed;color:#fff;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700}#kxrel-ov .rv.nt{background:#eaf1ff;color:#2f6fed}#kxrel-ov .rh small{margin-left:auto;color:#8a93a8}#kxrel-ov .em{color:#8a93a8;margin:14px 0}#kxrel-ov section p{margin:4px 0;font-size:13.5px}'+
   '#kxrel-ov ul{margin:0;padding:0;list-style:none}#kxrel-ov li{position:relative;padding:4px 0 4px 22px;font-size:13.5px}#kxrel-ov li:before{content:"✓";position:absolute;left:0;top:4px;color:#2f6fed;font-weight:700}'+
   '#kxrel-ov .rd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;color:#5b6477}#kxrel-ov .ra{display:flex;gap:6px;flex-wrap:wrap}#kxrel-ov .ra button{all:unset;box-sizing:border-box;padding:6px 11px;border-radius:999px;border:1.5px solid #e3e8f4;font:600 12.5px system-ui,sans-serif;color:#5b6477;cursor:pointer}#kxrel-ov .ra button.on{background:#eaf1ff;border-color:#2f6fed;color:#2f6fed}'+
   '#kxrel-ov .rw{padding:10px 22px;background:#fff7e6;color:#8a5a00;font-size:12.5px}#kxrel-ov .rw p{margin:0 0 6px}#kxrel-ov label{display:block;font-weight:600;font-size:12.5px;color:#5b6477;margin:12px 0 5px}#kxrel-ov input,#kxrel-ov textarea{width:100%;box-sizing:border-box;border:1.5px solid #e3e8f4;border-radius:12px;padding:10px 12px;font:inherit;outline:none;resize:vertical}#kxrel-ov input:focus,#kxrel-ov textarea:focus{border-color:#2f6fed;box-shadow:0 0 0 3px rgba(47,111,237,.18)}#kxrel-ov input.bad{border-color:#dc2626}'+
   '#kxrel-ov .rf{display:flex;justify-content:flex-end;gap:10px;padding:14px 22px 18px;border-top:1px solid #eef1f6;flex-wrap:wrap}#kxrel-ov .rf button{all:unset;box-sizing:border-box;padding:10px 18px;border-radius:12px;font:600 14px system-ui,sans-serif;cursor:pointer}#kxrel-ov .rf .b1{background:#2f6fed;color:#fff}#kxrel-ov .rf .b2{border:1.5px solid #e3e8f4;color:#1f2430}';
  document.head.appendChild(st);
  window.KXREL={REL:REL,isAdmin:isAdmin,show:function(){ modal(items(),'hist'); },
    /* Los administradores llaman a esto al hacer un cambio importante: pregunta si se difunde solo a compradores o también a solicitantes */
    adminChange:function(o){ if(!isAdmin()) return; o=o||{}; noteDlg({head:T('Cambio importante: ¿a quién se avisa?','Important change: who should be notified?','重要な変更：通知先は？'),sub:T('Elige si el aviso llega solo a los compradores o también a los solicitantes, o no se difunde.','Choose whether the notice reaches buyers only, requesters too, or nobody.','バイヤーのみ、依頼者も、または配信しないかを選択。'),title:o.title,body:o.body,allowNone:true}); }};
  setInterval(check,2000); setTimeout(check,1800);
})();
