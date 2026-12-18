/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: mosaicos de módulos del inicio */
(function(){
var P={cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2.5l2.2 10.5h10.3L20 8H6.5"/>',
inbox:'<path d="M3.5 13l2.3-6.8A1.6 1.6 0 0 1 7.3 5.2h9.4a1.6 1.6 0 0 1 1.5 1L20.5 13v4.8a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7z"/><path d="M3.5 13h4.6l1 2.2h5.8l1-2.2h4.6"/>',
doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
po:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
sav:'<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.6-.9-1.6-1.3-3-1.3-1.7 0-2.8.8-2.8 2 0 3 6 1.4 6 4.3 0 1.2-1.2 2-3 2-1.3 0-2.4-.5-3-1.4M12 6v2M12 16v2"/>',
bud:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
flow:'<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8.2 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.8"/>',
alta:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M18 8v6M15 11h6"/>',
sup:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
team:'<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 19.5c0-3.3 2.6-5.5 6.5-5.5s6.5 2.2 6.5 5.5M16 14.4c3 0 5.5 1.7 5.5 5"/>',
rep:'<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 17l2.5-3 2 2 3-4"/>',
dash:'<rect x="3" y="3" width="8" height="9" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="14" width="8" height="7" rx="1.5"/>'};
/* V4.0: ktBuyGo_ (núcleo) ya registra la ventana pedida en window.__kxWant */
var G=function(c){return 'kxGate(function(){'+c+'})';};
var IT=[['cart',['Solicitud de cotizaciones','Quotation requests','見積依頼'],"kxCotSol()"],
['inbox',['Bandeja de entrada','Inbox','受信トレイ'],"ktBuyGo_('inbox')"],
['tag',['Cotizaciones','Quotations','見積'],"ktBuyGo_('inbox','cot')"],
['doc',['RFQ','RFQ','RFQ'],"kxRfqGo()"],
['po',['Órdenes de compra','Purchase orders','発注書'],"ktBuyGo_('bdash','po')"],
['sav',['Ahorros','Savings','コスト削減'],"ktBuyGo_('bdash','sav')"],
['bud',['Presupuestos','Budgets','予算'],"ktBuyGo_('budget')"],
['flow',['Flujos de aprobación','Approval flows','承認フロー'],"ktFlujosOpen_('cons')"],
['alta',['Registro de proveedores','Supplier registration','サプライヤー登録'],"ktBuyGo_('alta','inbox')"],
['sup',['Evaluación de proveedores','Supplier evaluation','サプライヤー評価'],"ktBuyGo_('bdash','sup')"],
['team',['Gestión de personal','Personnel management','人員管理'],"ktBuyGo_('bdash','roster')"],
['rep',['Reporte de compras y ventas','Purchasing & sales report','購買・販売レポート'],"ktBuyGo_('bdash','rep')"],
['dash',['Dashboard','Dashboard','ダッシュボード'],"ktBuyGo_('dash')"],
['adm',['Administración','Administration','管理'],"ktAdminOpen_()"]];
var RQ=[IT[0],['doc',['RFQ','RFQ','RFQ'],"kxRfqGo()"],['po',['Órdenes de compra','Purchase orders','発注書'],"ktBuyGo_('mine')"],['inbox',['Bandejas de entrada','Inbox','受信トレイ'],"ktBuyGo_('inbox')"],['bud',['Presupuesto','Budget','予算'],"ktBuyGo_('budget')"],['dash',['Dashboard','Dashboard','ダッシュボード'],"ktBuyGo_('mine','rdash')"]];
var AP=IT; /* aprobadores: el menú lo decide la matriz de accesos */
function requester(){ try{ return KTP.homeMode()==='r'; }catch(e){ return false; } }
function lg(){ try{ var l=(typeof LANG!=='undefined'&&LANG)||localStorage.getItem('ktmex_lang')||'es'; return l==='en'?1:l==='ja'?2:0; }catch(e){return 0;} }
function logged(){ return !!SESSION; }
function buyer(){ try{ return logged()&&typeof ktBuyerNow_==='function'&&ktBuyerNow_(); }catch(e){ return false; } }
var last='';
function approver(){ try{ return KTP.homeMode()==='a'; }catch(e){ return false; } }
function paint(){ var rq=requester(), ap=approver(), on=buyer()||rq||ap; document.body.classList.toggle('kx-buyer',on); var mode=rq?'r':ap?'a':'b';
  var l=document.querySelector('#kxh-hero .kxh-list'); if(!l) return;
  var g=document.getElementById('kxh-bgrid'); if(!g){ g=document.createElement('div'); g.id='kxh-bgrid'; l.parentNode.insertBefore(g,l.nextSibling); }
  var k=lg(), nr=false; try{ nr=!!(window.kxNoRoster&&window.kxNoRoster()); }catch(e){} var kv=(window.__ktAccV||0)+'|'+(window.ktAccCodes_?window.ktAccCodes_().join('+'):''); kv+='|'+(window.KTP&&KTP.canAdmin()?1:0); if(last===mode+k+nr+kv) return; last=mode+k+nr+kv; var adm=!!(window.KTP&&KTP.canAdmin()); var IT2=(rq?RQ:ap?AP:IT).filter(function(x){ if(x[0]==='adm') return adm; return !(nr&&x[0]==='team') && (!window.ktAccCan_||window.ktAccCan_(x[0])); });
  g.innerHTML=IT2.map(function(x){ return '<button type="button" data-k="'+x[0]+'" onclick="'+G(x[2])+'"><span class="bi"><svg viewBox="0 0 24 24">'+(P[x[0]]||P.team)+'</svg></span><b>'+(x[0]==='cart'?'-1K ':(x[0]==='doc'&&x[1][0]==='RFQ'?'+1K ':''))+x[1][k]+'</b></button>'; }).join(''); }
setInterval(paint,700); paint();
})();