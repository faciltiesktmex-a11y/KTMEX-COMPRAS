/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: matriz de accesos (en el servidor; la edita la administración) */
(function(){
'use strict';
if(window.ktAccOpen_)return;
var MASTER_ID='\u0000',MASTER_NAME='Administración de Compras';   /* V4.0: sin cuenta master; la administración (ADMIN o padm) edita */
/* ---------- catálogo (transcrito de los PDF) ---------- */
var CODES=[
 {c:'B1',n:'Acceso Ingeniero (Specialist)',g:'base',col:'#F59E0B'},
 {c:'C1',n:'Acceso Técnico (Staff)',g:'base',col:'#7C9A1E'},
 {c:'D1',n:'Acceso Manager',g:'base',col:'#C0559C'},
 {c:'D2',n:'Acceso General Manager',g:'base',col:'#C0559C'},
 {c:'D3',n:'Acceso Senior Manager',g:'base',col:'#C0559C'},
 {c:'D4',n:'Tesorero',g:'base',col:'#C0559C'},
 {c:'D5',n:'President',g:'base',col:'#C0559C'},
 {c:'AA1',n:'Acceso Compras Staff',g:'aa',col:'#A8875A'},
 {c:'AA2',n:'Acceso Compras Specialist',g:'aa',col:'#F2B33D'},
 {c:'AA0',n:'Acceso Compras Manager',g:'aa',col:'#8FA82B'},
 {c:'AA00',n:'Acceso Compras General Manager',g:'aa',col:'#D86AB6'}
];
var LEVELS=[
 {l:'N1',n:'Consulta',col:'#2F80ED'},
 {l:'N2',n:'Edición / Crear',col:'#F59E0B'},
 {l:'N3',n:'Exclusivo',col:'#7C3AED'},
 {l:'N0',n:'Aprobar / Firmar',col:'#16A34A'}
];
var MODS=[
 {id:'sol',n:'Solicitud de cotizaciones',tile:'cart'},
 {id:'rfq',n:'RFQ',tile:'doc'},
 {id:'oc',n:'Órdenes de compra',tile:'po'},
 {id:'band',n:'Bandejas de entrada',tile:'inbox'},
 {id:'presup',n:'Presupuesto',tile:'bud'},
 {id:'dash',n:'Dashboard',tile:'dash'},
 {id:'rep',n:'Reporte de compras y ventas',tile:'rep'},
 {id:'ahorros',n:'Ahorros',tile:'sav'},
 {id:'prov',n:'Registro de proveedores',tile:'alta'},
 {id:'eval',n:'Evaluación de proveedores',tile:'sup'},
 {id:'personal',n:'Gestión de personal',tile:'team'},
 {id:'cot',n:'Cotizaciones',tile:'tag',note:'No viene codificado en los PDF: se dejó con acceso para Compras (AA*) como estaba en el sistema.'}
];
var SCREENS=[
 {id:'A1',n:'Pantalla inicio de sesión',src:'pdf'},
 {id:'A2',n:'Pantalla Home',src:'pdf'},
 {id:'A2a',n:'Home solicitante',src:'pdf'},
 {id:'A2b',n:'Home compras',src:'pdf'},
 {id:'A2bb',n:'Home gerente de compras',src:'pdf'},
 {id:'A3',n:'Pantalla solicitud de cotización',src:'pdf'},
 {id:'A4',n:'Bandeja de entrada solicitante',src:'pdf'},
 {id:'A4a',n:'Bandeja de entrada aprobador',src:'inf'},
 {id:'A4b',n:'Bandeja de entrada compras',src:'inf'},
 {id:'A5',n:'Validador de compra',src:'pdf'},
 {id:'A6',n:'Formato creación RFQ',src:'pdf'},
 {id:'A6a',n:'Formato RFQ aprobador',src:'inf'},
 {id:'A7',n:'Formato creación Benchmark',src:'inf'},
 {id:'A7a',n:'Formato aprobación Benchmark',src:'inf'}
];
var ALL='*';
var SEED={};   /* V4.0: los códigos se asignan por persona en el servidor */
var EXTRA=[];
function DEF(){
 var g1=['AA1','AA2'],g0=['AA0','AA00'],m={};
 function set(mod,codes,lv){m[mod]=m[mod]||{};codes.forEach(function(c){m[mod][c]=lv.slice();});}
 set('sol',['B1'],['N2']);set('sol',['C1'],['N2']);set('sol',['D1'],['N1','N0']);
 set('rfq',['B1'],['N2']);set('rfq',['C1'],['N2']);set('rfq',['D1'],['N1']);
 set('oc',['B1','C1','D1'],['N1']);set('oc',g1,['N1','N2']);set('oc',g0,['N0','N1']);
 set('band',['B1','C1','D1','D2','D3','D4','D5','AA1','AA2','AA0','AA00'],[]);
 set('presup',['B1','D1'],['N2']);set('presup',['D2'],['N1']);
 set('dash',['B1'],['N2']);set('dash',['D1','D2'],['N1']);
 set('rep',g1,['N2']);set('rep',g0,['N1']);
 set('ahorros',g1,['N2']);set('ahorros',g0,['N1']);
 set('flujos',g0,['N0','N1','N2']);
 set('prov',g1,['N1','N2']);set('prov',g0,['N0','N1']);
 set('eval',g1,['N1','N2']);set('eval',g0,['N1']);
 set('personal',g0,['N1','N2']);
 set('cot',g1.concat(g0),[]);
 var s={A1:[ALL],A2:[ALL],A2a:['B1','C1'],A2b:['AA1','AA2'],A2bb:['AA0','AA00'],A3:['B1','C1'],A4:['B1','C1'],
  A4a:['D1','D2','D3','D4','D5'],A4b:['AA1','AA2','AA0','AA00'],A5:['B1','C1'],A6:['B1','C1'],A6a:['D1'],A7:['AA1','AA2'],A7a:['AA0','AA00']};
 return {matrix:m,screens:s,users:clone(SEED),rev:0,upd:null,by:null};
}
function clone(o){return JSON.parse(JSON.stringify(o));}
function norm(d){var b=DEF();if(!d||typeof d!=='object')return b;
 ['matrix','screens','users'].forEach(function(k){if(d[k]&&typeof d[k]==='object')b[k]=d[k];});
 b.rev=+d.rev||0;b.upd=typeof d.upd==='string'?d.upd:null;b.by=typeof d.by==='string'?d.by:null;return b;}
var A=DEF(),W=null,db=null,isOwnerSrv=null,dirty=false;
window.__ktAccV=0;
/* ---------- usuarios ---------- */
function users(){var L=[];try{L=KTP.directory().map(function(u){var p=u.pos||'';return {g:(u.roles||[]).some(function(r){return /^(buy|pur|padm|bm)/.test(r);})?1:0,id:u.username,name:u.name,role:(p&&KTP.posTr?KTP.posTr(p):[p,p,p]),roles:u.roles||[],admin:!!u.admin};});}catch(e){}return L;}
function T(x){try{return (typeof uiText==='function')?uiText(x):x;}catch(e){return x;}}
function curLang(){try{return (typeof LANG!=='undefined'&&LANG)||'es';}catch(e){return 'es';}}
function roleL(u){var r=u.role||[],i=curLang()==='en'?0:(curLang()==='ja'?2:1);return T(r[i]||r[1]||r[0]||'');}
function enRole(u){var r=u.role;return (r&&r[0])||'';}
function esRole(u){var r=u.role;return (r&&(r[1]||r[0]))||'';}
function derive(u){   /* V4.0: código sugerido según los privilegios de la persona */
 if(!u)return['C1'];
 var r=u.roles||[],h=function(x){return r.indexOf(x)>=0;};
 if(h('rgPresident'))return['D5'];
 if(h('rgTreasurer'))return['D4'];
 if(h('bmSr'))return['D3','AA00'];
 if(h('padm')||h('bmMgr'))return['D1','AA0'];
 if(h('rgGm'))return['D2'];
 if(h('bmSp'))return['B1','AA2'];
 if(h('buy')||h('pur')||h('bmStaff'))return['C1','AA1'];
 if(h('mgr')||h('relMgr')||h('rgMgr')||h('rgSmgr'))return['D1'];
 if(h('sp1')||h('sp2')||h('rgAmgr'))return['B1'];
 return['C1'];
}

function userObj(id){var L=users();for(var i=0;i!==L.length;i++)if(L[i].id===id)return L[i];return null;}
function codesOf(id,src){var S=src||A;var o=S.users&&S.users[id];if(o&&o.length)return o.slice();return derive(userObj(id));}
function curId(){ return (SESSION&&SESSION.user&&SESSION.user.username)||''; }

function isMasterUser(){try{return KTP.isAdmin();}catch(e){return false;}}
function canEditNow(){try{return KTP.canAdmin();}catch(e){return false;}}
/* ---------- reglas (API para el resto del sistema) ---------- */
function hasMod(mod,id,src){
 if(!id&&isMasterUser())return true;
 var S=src||A,m=S.matrix[mod];if(!m)return false;
 return codesOf(id||curId(),S).some(function(c){return Object.prototype.hasOwnProperty.call(m,c);});}
function hasLevel(mod,lv,id,src){
 if(!id&&isMasterUser())return true;
 var S=src||A,m=S.matrix[mod];if(!m)return false;
 return codesOf(id||curId(),S).some(function(c){return m[c]&&m[c].indexOf(lv)>=0;});}
function hasScreen(sid,id,src){
 if(!id&&isMasterUser())return true;
 var S=src||A,a=S.screens[sid];if(!a)return false;if(a.indexOf(ALL)>=0)return true;
 return codesOf(id||curId(),S).some(function(c){return a.indexOf(c)>=0;});}
window.ktAccHas_=function(mod,lv){try{return lv?hasLevel(mod,lv):hasMod(mod);}catch(e){return true;}};
window.ktAccScreen_=function(sid){try{return hasScreen(sid);}catch(e){return true;}};
window.ktAccCan_=function(tile){try{for(var i=0;i!==MODS.length;i++)if(MODS[i].tile===tile)return hasMod(MODS[i].id);return true;}catch(e){return true;}};
window.ktAccCodes_=function(id){return codesOf(id||curId());};
/* ---------- DOM helpers ---------- */
function h(tag,attrs,kids){var e=document.createElement(tag);
 if(attrs)for(var k in attrs){var v=attrs[k];if(k==='style')e.style.cssText=v;else if(k==='class')e.className=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v);}
 (kids||[]).forEach(function(c){if(c==null)return;e.appendChild(typeof c==='string'?document.createTextNode(c):c);});return e;}
var NS='http://www.w3.org/2000/svg';
function sv(tag,attrs,txt){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;return e;}
function codeInfo(c){for(var i=0;i!==CODES.length;i++)if(CODES[i].c===c)return CODES[i];return {c:c,col:'#64748B',n:c};}
function lvInfo(l){for(var i=0;i!==LEVELS.length;i++)if(LEVELS[i].l===l)return LEVELS[i];return {l:l,col:'#64748B',n:l};}
function tipCode(c){var i=codeInfo(c);return c+' · '+T(i.n);}
function tipLv(l){var i=lvInfo(l);return l+' · '+T(i.n);}
function tipCombo(c,ls){var t=tipCode(c);(ls||[]).forEach(function(l){t+='\n'+tipLv(l);});return t;}
function setTip(e,t){e.setAttribute('data-kt',t);return e;}
(function(){if(window.__kxTipOn)return;window.__kxTipOn=1;var tip=null;
 function mk(){if(tip)return tip;tip=document.createElement('div');tip.id='kacc-tip';tip.setAttribute('style','position:fixed;z-index:2147483000;pointer-events:none;display:none;max-width:280px;background:rgba(0,0,0,.9);color:#fff;font:600 12px/1.4 Inter,system-ui,sans-serif;padding:7px 11px;border-radius:9px;white-space:pre-line;box-shadow:0 6px 18px rgba(0,0,0,.3)');document.body.appendChild(tip);return tip;}
 function pos(ev){var t=mk(),w=t.offsetWidth,hh=t.offsetHeight,x=ev.clientX+14,y=ev.clientY+16;if(x+w>window.innerWidth-6)x=Math.max(6,ev.clientX-w-12);if(y+hh>window.innerHeight-6)y=Math.max(6,ev.clientY-hh-12);t.style.left=x+'px';t.style.top=y+'px';}
 function find(n){while(n&&n.nodeType===1){if(n.getAttribute&&n.getAttribute('data-kt'))return n;n=n.parentNode;}return null;}
 document.addEventListener('mouseover',function(ev){var n=find(ev.target);if(!n){if(tip)tip.style.display='none';return;}var t=mk();t.textContent=n.getAttribute('data-kt');t.style.display='block';pos(ev);},true);
 document.addEventListener('mousemove',function(ev){if(tip&&tip.style.display==='block')pos(ev);},true);
 document.addEventListener('mouseout',function(ev){if(tip&&!ev.relatedTarget)tip.style.display='none';},true);
 document.addEventListener('scroll',function(){if(tip)tip.style.display='none';},true);
})();
function chip(c,small){var i=codeInfo(c);return h('span',{class:'kacc-chip','data-kt':tipCode(c),style:'background:'+i.col+'22;border-color:'+i.col+';'+(small?'font-size:10px;padding:0 6px':'')},[c]);}
function lchip(l){var i=lvInfo(l);return h('span',{class:'kacc-lv','data-kt':tipLv(l),style:'background:'+i.col+';'},[l]);}
/* ---------- estilos ---------- */
function css(){if(document.getElementById('kacc-css'))return;var s=document.createElement('style');s.id='kacc-css';
 s.textContent='#kt-acc-ov{position:fixed;inset:0;z-index:99990;background:rgba(10,18,40,.55);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Inter,system-ui,sans-serif}'+
 '#kt-acc-ov .kacc{background:#eef1f6;border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.35);width:min(1560px,100%);height:100%;display:flex;flex-direction:column;overflow:hidden;color:#0f1d3a}'+
 '.kacc-hd{padding:16px 22px 10px;background:#fff;border-bottom:1px solid #dde3ee;display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}'+
 '.kacc-hd h2{margin:0;font-size:18px;line-height:1.25}.kacc-hd p{margin:3px 0 0;font-size:12.5px;color:#5b6b88}'+
 '.kacc-tabs{display:flex;gap:6px;padding:10px 22px;background:#fff;border-bottom:1px solid #dde3ee;flex-wrap:wrap}'+
 '.kacc-tabs button{border:1px solid #d3dbea;background:#f4f6fb;border-radius:999px;padding:7px 15px;font:600 12.5px Inter,system-ui,sans-serif;color:#33466b;cursor:pointer}'+
 '.kacc-tabs button.on{background:#1f5fd8;border-color:#1f5fd8;color:#fff}'+
 '.kacc-bd{flex:1;min-height:0;overflow:auto;padding:16px 22px}'+
 '.kacc-ft{padding:10px 22px;background:#fff;border-top:1px solid #dde3ee;display:flex;gap:8px;align-items:center;flex-wrap:wrap}'+
 '.kacc-btn{border:1px solid #cfd8e8;background:#fff;border-radius:11px;padding:8px 14px;font:600 12.5px Inter,system-ui,sans-serif;color:#1d3567;cursor:pointer}.kacc-btn:hover{background:#f2f6ff}'+
 '.kacc-btn.pri{background:#16a34a;border-color:#16a34a;color:#fff}.kacc-btn.dan{color:#b42318;border-color:#f3c3be}.kacc-btn[disabled]{opacity:.45;cursor:not-allowed}'+
 '.kacc-ban{margin:0 0 12px;padding:9px 13px;border-radius:12px;font-size:12.5px;font-weight:600}.kacc-ban.ro{background:#fff6e0;color:#8a5a00;border:1px solid #f1d58f}.kacc-ban.rw{background:#e6f7ec;color:#116b36;border:1px solid #a6dfbb}'+
 '.kacc table{border-collapse:separate;border-spacing:0;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(20,40,90,.08);font-size:12.5px}'+
 '.kacc th,.kacc td{padding:7px 9px;border-bottom:1px solid #e8edf6;text-align:center;vertical-align:middle}'+
 '.kacc th{background:#f5f7fb;font-weight:700;color:#33466b;position:sticky;top:0;z-index:2}.kacc td.l,.kacc th.l{text-align:left}'+
 '.kacc td.mn{text-align:left;font-weight:600;min-width:210px;position:sticky;left:0;background:#fff;z-index:1}'+
 '.kacc-chip{display:inline-block;border:1.5px solid;border-radius:999px;padding:1px 8px;font-weight:700;font-size:11.5px}'+
 '.kacc-lv{display:inline-block;color:#fff;border-radius:999px;padding:1px 7px;font-weight:700;font-size:10.5px;margin:1px}'+
 '.kacc td.cell{cursor:default;min-width:64px}.kacc.ed td.cell{cursor:pointer}.kacc.ed td.cell:hover{background:#eef4ff}'+
 '.kacc td.no{background:repeating-linear-gradient(45deg,#f1f3f7,#f1f3f7 5px,#e6e9f0 5px,#e6e9f0 10px);color:#9aa6bd}'+
 '.kacc-pop{position:fixed;z-index:99995;background:#fff;border:1px solid #cfd8e8;border-radius:14px;box-shadow:0 14px 40px rgba(10,30,80,.28);padding:12px 14px;min-width:210px;font-size:12.5px}'+
 '.kacc-pop label{display:flex;gap:8px;align-items:center;padding:3px 0;cursor:pointer}'+
 '.kacc input[type=text],.kacc select{border:1px solid #cfd8e8;border-radius:9px;padding:6px 9px;font:500 12.5px Inter,system-ui,sans-serif;background:#fff}'+
 '.kacc-leg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}'+
 '.kacc-card{background:#fff;border-radius:14px;padding:11px 13px;box-shadow:0 2px 10px rgba(20,40,90,.08);font-size:12.5px;display:flex;gap:10px;align-items:center}'+
 '.kacc svg text{font-family:Inter,system-ui,sans-serif}'+
 '.kacc-pill{position:absolute;right:26px;bottom:20px;z-index:5;border:0;background:#fff;color:#1d3f7d;font:700 12px Inter,system-ui,sans-serif;padding:8px 14px;border-radius:999px;box-shadow:0 4px 14px rgba(10,30,90,.25);cursor:pointer}'+
 '@media print{body>*:not(#kt-acc-ov){display:none!important}#kt-acc-ov{position:static!important;background:#fff!important;padding:0!important}#kt-acc-ov .kacc{height:auto!important;box-shadow:none!important}.kacc-bd{overflow:visible!important}.kacc-ft,.kacc-tabs button:not(.on){display:none!important}}';
 document.head.appendChild(s);}
/* ---------- vistas ---------- */
var tab='matriz',pop=null;
function srcData(){return W||A;}
function closePop(){if(pop){pop.remove();pop=null;}}
function ensureW(){if(!W)W=clone(A);dirty=true;refreshFooter();}
function cellEl(mod,c){
 var S=srcData(),m=S.matrix[mod.id]||{},has=Object.prototype.hasOwnProperty.call(m,c.c),lv=m[c.c]||[];
 var td=h('td',{class:'cell'+(has?'':' no')});
 if(!has){td.textContent='—';}
 else if(!lv.length){td.appendChild(h('span',{style:'color:#16a34a;font-weight:800;font-size:15px'},['✓']));}
 else lv.slice().sort(function(a,b){return LEVELS.findIndex(function(x){return x.l===a;})-LEVELS.findIndex(function(x){return x.l===b;});}).forEach(function(l){td.appendChild(lchip(l));});
 if(canEditNow())td.addEventListener('click',function(ev){editCell(ev,mod,c);});
 return td;}
function editCell(ev,mod,c){
 closePop();var S=srcData(),m=S.matrix[mod.id]||{},has=Object.prototype.hasOwnProperty.call(m,c.c),lv=(m[c.c]||[]).slice();
 var box=h('div',{class:'kacc-pop'}),cbA=h('input',{type:'checkbox'});cbA.checked=has;
 box.appendChild(h('div',{style:'font-weight:800;margin-bottom:6px'},[T(mod.n)+' · '+c.c]));
 box.appendChild(h('label',{},[cbA,'Tiene acceso al módulo']));
 var cbs={};LEVELS.forEach(function(L){var cb=h('input',{type:'checkbox'});cb.checked=lv.indexOf(L.l)>=0;cb.disabled=!has;cbs[L.l]=cb;box.appendChild(h('label',{},[cb,lchip(L.l),' '+L.n]));});
 cbA.addEventListener('change',function(){LEVELS.forEach(function(L){cbs[L.l].disabled=!cbA.checked;});});
 box.appendChild(h('div',{style:'display:flex;gap:6px;margin-top:8px;justify-content:flex-end'},[
  h('button',{class:'kacc-btn',onclick:closePop},['Cancelar']),
  h('button',{class:'kacc-btn pri',onclick:function(){ensureW();W.matrix[mod.id]=W.matrix[mod.id]||{};
    if(!cbA.checked)delete W.matrix[mod.id][c.c];else W.matrix[mod.id][c.c]=LEVELS.map(function(L){return L.l;}).filter(function(l){return cbs[l].checked;});
    closePop();render();}},['Aplicar'])]));
 document.body.appendChild(box);var r=ev.currentTarget.getBoundingClientRect();
 box.style.left=Math.min(window.innerWidth-240,Math.max(8,r.left))+'px';box.style.top=Math.min(window.innerHeight-300,r.bottom+4)+'px';pop=box;}
function headRow(extra){var tr=h('tr');(extra||[]).forEach(function(x){tr.appendChild(x);});CODES.forEach(function(c){tr.appendChild(h('th',{},[chip(c.c)]));});return tr;}
function viewMatriz(bd){
 var tb=h('table'),th=h('thead');th.appendChild(headRow([h('th',{class:'l'},['Módulo (pantalla Home)'])]));tb.appendChild(th);
 var tbody=h('tbody');MODS.forEach(function(m){var tr=h('tr');tr.appendChild(h('td',{class:'mn',title:m.note||''},[m.n+(m.note?' *':'')]));CODES.forEach(function(c){tr.appendChild(cellEl(m,c));});tbody.appendChild(tr);});
 tb.appendChild(tbody);var w=h('div',{class:'kacc'+(canEditNow()?' ed':''),style:'overflow:auto'},[tb]);bd.appendChild(w);
 bd.appendChild(h('p',{style:'font-size:12px;color:#5b6b88;margin:10px 0 0'},['✓ = acceso sin nivel definido en el diagrama · — = sin acceso (en el diagrama aparece tachado o ausente). Cada persona combina su código base (B/C/D) con su código de Compras (AA) si lo tiene; el acceso es la suma de ambos. * Ver nota en el módulo Cotizaciones.']));
 var notes=MODS.filter(function(m){return m.note;});notes.forEach(function(m){bd.appendChild(h('p',{style:'font-size:12px;color:#8a5a00;margin:4px 0 0'},['* '+m.n+': '+m.note]));});}
function viewPantallas(bd){
 var tb=h('table'),th=h('thead');th.appendChild(headRow([h('th',{class:'l'},['Código']),h('th',{class:'l'},['Pantalla']),h('th',{},['Origen']),h('th',{},['Todos'])]));tb.appendChild(th);
 var tbody=h('tbody'),S=srcData();
 SCREENS.forEach(function(sc){var a=S.screens[sc.id]||[],tr=h('tr');
  tr.appendChild(h('td',{class:'l',style:'font-weight:800'},[sc.id]));tr.appendChild(h('td',{class:'l'},[sc.n]));
  tr.appendChild(h('td',{style:'font-size:11px;color:'+(sc.src==='pdf'?'#116b36':'#8a5a00')},[sc.src==='pdf'?'PDF':'Inferido']));
  var all=a.indexOf(ALL)>=0;
  function mk(code){var on=code===ALL?all:(all||a.indexOf(code)>=0),td=h('td',{class:'cell'+(on?'':' no')});td.textContent=on?'✓':'—';if(on)td.style.color='#16a34a';td.style.fontWeight='800';
   if(canEditNow()&&!(all&&code!==ALL))td.addEventListener('click',function(){ensureW();var x=W.screens[sc.id]||(W.screens[sc.id]=[]);
     if(code===ALL){W.screens[sc.id]=all?[]:[ALL];}else{var i=x.indexOf(code);if(i>=0)x.splice(i,1);else x.push(code);}render();});return td;}
  tr.appendChild(mk(ALL));CODES.forEach(function(c){tr.appendChild(mk(c.c));});tbody.appendChild(tr);});
 tb.appendChild(tbody);bd.appendChild(h('div',{class:'kacc'+(canEditNow()?' ed':''),style:'overflow:auto'},[tb]));
 bd.appendChild(h('p',{style:'font-size:12px;color:#5b6b88;margin:10px 0 0'},['«Inferido» = el PDF no trae perfiles en esa pantalla; se dedujo del flujo y debe confirmarlo el master. Home: A2a solicitante, A2b compras, A2bb gerente de compras (según la leyenda).']));}
function viewUsuarios(bd){
 var S=srcData(),q=h('input',{type:'text',placeholder:'Buscar nombre o puesto…',style:'width:280px'}),sel=h('select',{},[h('option',{value:''},['Todos los grupos']),h('option',{value:'0'},['Solicitantes (Facilities)']),h('option',{value:'1'},['Compras']),h('option',{value:'2'},['Gerencia']),h('option',{value:'3'},['Contabilidad (ACC)']),h('option',{value:'4'},['Solicitantes (otras áreas)'])]);
 var cnt=h('span',{style:'font-size:12px;color:#5b6b88;margin-left:8px'});
 bd.appendChild(h('div',{style:'display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap'},[q,sel,cnt]));
 var wrap=h('div',{class:'kacc'+(canEditNow()?' ed':''),style:'overflow:auto;max-height:calc(100% - 50px)'}),tb=h('table'),tbody=h('tbody');
 tb.appendChild(h('thead',{},[h('tr',{},[h('th',{class:'l'},['Usuario']),h('th',{class:'l'},['Puesto']),h('th',{},['Credencial']),h('th',{},['Credencial adicional']),h('th',{},['Origen'])])]));
 tb.appendChild(tbody);wrap.appendChild(tb);bd.appendChild(wrap);
 function opts(list,cur,blank){return list.map(function(x){var o=h('option',{value:x},[x||blank]);if(x===cur)o.selected=true;return o;});}
 function paint(){tbody.textContent='';var t=q.value.toLowerCase(),g=sel.value,n=0;
  users().forEach(function(u){if(g!==''&&String(u.g)!==g)return;if(t&&(u.name+' '+(u.role||[]).join(' ')+' '+roleL(u)).toLowerCase().indexOf(t)<0)return;n++;if(n>400)return;
   var o=S.users[u.id],asg=!!(o&&o.length),cs=codesOf(u.id,S),ed=canEditNow()&&u.id!==MASTER_ID;
   var ALLC=CODES.map(function(c){return c.c;});
   function save(){var a=s1.value,b=s2.value;ensureW();if(a==='auto'){delete W.users[u.id];}else{W.users[u.id]=[a].concat(b?[b]:[]);}render();}
   function sel2(cur,blank,auto){var L=(auto?[['auto','(automático)']]:[]).concat(blank?[['',' — ']]:[]).concat(ALLC.map(function(c){return [c,c];}));
     return h('select',{disabled:ed?false:'disabled',onchange:save},L.map(function(x){var op=h('option',{value:x[0]},[x[1]]);if(x[0]===cur)op.selected=true;return op;}));}
   var s1=sel2(asg?(o[0]||''):'auto',false,true),s2=sel2(asg?(o[1]||''):'',true,false);
   var org=u.id===MASTER_ID?'Master (todo)':(asg?(S.users[u.id]&&SEED[u.id]&&JSON.stringify(SEED[u.id])===JSON.stringify(o)?'Excel de credenciales':'Asignado por el master'):'Derivado del puesto');
   tbody.appendChild(h('tr',{},[h('td',{class:'l',style:'font-weight:600'},[u.name]),h('td',{class:'l',style:'font-size:11.5px;color:#5b6b88'},[roleL(u)]),
     h('td',{},[ed?s1:h('span',{},cs.map(function(c){return chip(c);}).reduce(function(r,x){r.push(x,' ');return r;},[]))]),h('td',{},[ed?s2:'']),
     h('td',{style:'font-size:11px;color:'+(u.id===MASTER_ID?'#7C3AED':asg?'#1f5fd8':'#8a98b3')},[org])]));});
  cnt.textContent=n+' usuario(s)'+(n>400?' · mostrando 400':'');}
 q.addEventListener('input',paint);sel.addEventListener('change',paint);paint();}
function viewLeyenda(bd){
 var g=h('div',{class:'kacc-leg'});
 CODES.forEach(function(c){g.appendChild(h('div',{class:'kacc-card'},[chip(c.c),h('span',{},[c.n])]));});
 LEVELS.forEach(function(l){g.appendChild(h('div',{class:'kacc-card'},[lchip(l.l),h('span',{},['Nivel '+l.l+' · '+l.n])]));});
 var pr=[['A1','Pantalla inicio de sesión'],['A2','Pantalla Home'],['A2a','Home solicitante'],['A2b','Home compras'],['A2bb','Home gerente compras'],['A3','Pantalla solicitud de cotización'],['A4','Bandeja de entrada solicitante'],['A4a','Bandeja de entrada aprobador'],['A4b','Bandeja de entrada compras'],['A5','Validador de compra'],['A6','Formato creación RFQ'],['A6a','Formato RFQ aprobador'],['A7','Formato creación Benchmark'],['A7a','Formato aprobación Benchmark']];
 pr.forEach(function(p){g.appendChild(h('div',{class:'kacc-card'},[h('b',{style:'min-width:38px;color:#1f5fd8'},[p[0]]),h('span',{},[p[1]])]));});
 bd.appendChild(g);
 bd.appendChild(h('p',{style:'font-size:12px;color:#5b6b88;margin:12px 0 0'},['Reglas: (1) el acceso a un módulo es la suma del código base (B/C/D) y del código de Compras (AA) de la persona; (2) N1 solo consulta, N2 edita o crea, N0 aprueba o firma, N3 es exclusivo; (3) la cuenta master (Pedro Loya Rocha) conserva acceso total y es la única que puede editar esta matriz.']));}
/* diagrama de flujo */
function lvTxt(m,c){var l=m[c];return c+(l&&l.length?' '+l.join('/'):'');}
function viewDiagrama(bd){
 var S=srcData(),W0=1480,svg=sv('svg',{viewBox:'0 0 '+W0+' 1330',width:'100%',style:'background:#fff;border-radius:14px;box-shadow:0 2px 10px rgba(20,40,90,.08)'});
 svg.appendChild(sv('defs',{}));var d=svg.firstChild;var mk=sv('marker',{id:'kar',viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto-start-reverse'});mk.appendChild(sv('path',{d:'M0 0L10 5L0 10z',fill:'#33466b'}));d.appendChild(mk);
 function box(x,y,w,hh,title,sub,col,tag){var g=sv('g',{});g.appendChild(sv('rect',{x:x,y:y,width:w,height:hh,rx:10,fill:'#fff',stroke:col||'#33466b','stroke-width':2}));
  if(tag){g.appendChild(sv('rect',{x:x-6,y:y-10,width:tag.length*8+14,height:20,rx:10,fill:'#dbeafe',stroke:'#2F80ED'}));g.appendChild(sv('text',{x:x+1,y:y+4,'font-size':11,'font-weight':800,fill:'#1d3f7d'},tag));}
  g.appendChild(sv('text',{x:x+w/2,y:y+(sub?22:hh/2+4),'text-anchor':'middle','font-size':13,'font-weight':800,fill:'#0f1d3a'},title));
  if(sub)(Array.isArray(sub)?sub:[sub]).forEach(function(t,i){g.appendChild(sv('text',{x:x+w/2,y:y+39+i*14,'text-anchor':'middle','font-size':10.5,fill:'#5b6b88'},t));});svg.appendChild(g);return g;}
 function arrow(x1,y1,x2,y2){svg.appendChild(sv('path',{d:'M'+x1+' '+y1+'L'+x2+' '+y2,stroke:'#33466b','stroke-width':1.8,fill:'none','marker-end':'url(#kar)'}));}
 function line(x1,y1,x2,y2){svg.appendChild(sv('path',{d:'M'+x1+' '+y1+'L'+x2+' '+y2,stroke:'#9aa9c4','stroke-width':1.6,fill:'none'}));}
 function chips(x,y,codes,maxw){var cx=x;codes.forEach(function(c){var i=codeInfo(c),w=c.length*8+16;svg.appendChild(sv('rect',{x:cx,y:y,width:w,height:18,rx:9,fill:i.col+'33',stroke:i.col,'stroke-width':1.5,'data-kt':tipCode(c)}));svg.appendChild(sv('text',{x:cx+w/2,y:y+13,'text-anchor':'middle','font-size':10.5,'font-weight':800,fill:'#0f1d3a','data-kt':tipCode(c)},c));cx+=w+4;});}
 function scrCodes(id){var a=S.screens[id]||[];return a.indexOf(ALL)>=0?['TODOS']:a;}
 function scrBox(x,y,w,id,title){var n=SCREENS.filter(function(s){return s.id===id;})[0],codes=S.screens[id]||[],all=codes.indexOf(ALL)>=0;box(x,y,w,64,title,'',n&&n.src==='inf'?'#F59E0B':'#33466b',id);
  if(all)svg.appendChild(sv('text',{x:x+w/2,y:y+52,'text-anchor':'middle','font-size':11,'font-weight':800,fill:'#116b36'},'TODOS'));else chips(x+6,y+40,codes);}
 svg.appendChild(sv('text',{x:20,y:28,'font-size':16,'font-weight':800,fill:'#0f1d3a'},'Diagrama de flujo · Sistema de compras KTMEX'));
 svg.appendChild(sv('text',{x:20,y:46,'font-size':11,fill:'#5b6b88'},'Desarrollado por Pedro Loya Rocha · borde naranja = pantalla inferida (confirmar)'));
 /* fila 1 */
 scrBox(40,70,210,'A1','Inicio de sesión');arrow(250,102,330,102);scrBox(330,70,210,'A2','Home');
 line(435,134,435,160);line(150,160,1130,160);
 var homes=[['A2a','Home solicitante',150],['A2b','Home compras',610],['A2bb','Home gerente de compras',1050]];
 homes.forEach(function(x){arrow(x[2]+(x[0]==='A2b'?20:0),160,x[2]+(x[0]==='A2b'?20:0),184);});
 scrBox(40,184,230,'A2a','Home solicitante');scrBox(500,184,230,'A2b','Home compras');scrBox(940,184,230,'A2bb','Home gerente de compras');
 /* módulos */
 svg.appendChild(sv('text',{x:20,y:292,'font-size':13,'font-weight':800,fill:'#1d3f7d'},'Módulos de la pantalla Home y niveles de acceso por código'));
 var cols=4,mw=340,mh=108,gx=30,gy=22,x0=20,y0=304;
 line(155,248,155,276);line(615,248,615,276);line(1055,248,1055,276);line(155,276,1055,276);
 MODS.forEach(function(m,i){var cx=x0+(i%cols)*(mw+gx),cy=y0+Math.floor(i/cols)*(mh+gy),mat=S.matrix[m.id]||{};
  svg.appendChild(sv('rect',{x:cx,y:cy,width:mw,height:mh,rx:12,fill:'#f8fafd',stroke:'#33466b','stroke-width':1.6}));
  svg.appendChild(sv('text',{x:cx+12,y:cy+22,'font-size':13,'font-weight':800,fill:'#0f1d3a'},m.n));
  var ks=CODES.map(function(c){return c.c;}).filter(function(c){return Object.prototype.hasOwnProperty.call(mat,c);});
  if(!ks.length)svg.appendChild(sv('text',{x:cx+12,y:cy+48,'font-size':11,fill:'#9aa6bd'},'Sin accesos definidos'));
  var rowx=cx+12,rowy=cy+34;ks.forEach(function(c){var t=lvTxt(mat,c),i=codeInfo(c),w=t.length*6.4+16;if(rowx+w>cx+mw-8){rowx=cx+12;rowy+=24;}
   var tt=tipCombo(c,mat[c]);svg.appendChild(sv('rect',{x:rowx,y:rowy,width:w,height:20,rx:10,fill:i.col+'30',stroke:i.col,'stroke-width':1.4,'data-kt':tt}));svg.appendChild(sv('text',{x:rowx+w/2,y:rowy+14,'text-anchor':'middle','font-size':10.5,'font-weight':700,fill:'#0f1d3a','data-kt':tt},t));rowx+=w+5;});
  svg.appendChild(sv('circle',{cx:cx+mw-14,cy:cy+14,r:5,fill:'#9aa9c4'}));});
 /* proceso */
 var py=300+Math.ceil(MODS.length/cols)*(mh+gy)+24;
 svg.appendChild(sv('text',{x:20,y:py,'font-size':13,'font-weight':800,fill:'#1d3f7d'},'Flujo de un requerimiento: solicitud → validación → RFQ → Benchmark'));
 var fy=py+16,fw=170,fg=44,fx=20;
 var flow=[['A4','Bandeja solicitante'],['A3','Solicitud de cotización'],['A5','Validador de compra'],['A6','Creación de RFQ'],['A4a','Bandeja aprobador'],['A6a','RFQ aprobador'],['A4b','Bandeja compras'],['A7','Creación Benchmark']];
 flow.forEach(function(f,i){var x=fx+(i%4)*(fw+fg+22),y=fy+Math.floor(i/4)*130;scrBox(x,y,fw+22,f[0],f[1]);
  if(i%4<3)arrow(x+fw+22,y+32,x+fw+22+fg,y+32);});
 arrow(fx+3*(fw+fg+22)+(fw+22)/2,fy+64,fx+(fw+22)/2,fy+130-0.01);
 /* última fila: aprobación benchmark */
 var lx=fx+3*(fw+fg+22);scrBox(lx,fy+260,fw+22,'A7a','Aprobación Benchmark');
 arrow(fx+(fw+22)/2,fy+130+64,fx+(fw+22)/2,fy+130+64);
 line(fx+(fw+22)/2,fy+130+64,fx+(fw+22)/2,fy+130+86);line(fx+(fw+22)/2,fy+130+86,lx+(fw+22)/2,fy+130+86);arrow(lx+(fw+22)/2,fy+130+86,lx+(fw+22)/2,fy+260);
 svg.setAttribute('viewBox','0 0 '+W0+' '+(fy+350));
 bd.appendChild(svg);
 bd.appendChild(h('p',{style:'font-size:12px;color:#5b6b88;margin:10px 0 0'},['El diagrama se redibuja con la matriz vigente: si el master cambia un acceso, aquí se ve reflejado.']));}
/* ---------- panel ---------- */
var elOv=null,elBd=null,elFt=null,elBan=null;
function stamp(){var lc=curLang()==='en'?'en-US':(curLang()==='ja'?'ja-JP':'es-MX');var s=A.upd?(T('Última actualización')+': '+new Date(A.upd).toLocaleString(lc)+(A.by?' · '+A.by:'')):T('Versión base transcrita de los PDF (sin cambios guardados)');return s+' · rev. '+(A.rev||0);}
function render(){if(!elBd)return;closePop();elBd.textContent='';
 var ed=canEditNow();
 elBan.className='kacc-ban '+(ed?'rw':'ro');elBan.textContent=ed?'Modo edición · cuenta master ('+MASTER_NAME+'). Haz clic en una celda para cambiar accesos y presiona «Guardar cambios».':'Solo lectura · únicamente '+MASTER_NAME+' (cuenta master) puede editar esta matriz.';
 elBd.appendChild(elBan);
 if(tab==='matriz')viewMatriz(elBd);else if(tab==='pantallas')viewPantallas(elBd);else if(tab==='diagrama')viewDiagrama(elBd);else if(tab==='usuarios')viewUsuarios(elBd);else viewLeyenda(elBd);
 Array.prototype.forEach.call(elOv.querySelectorAll('.kacc-tabs button'),function(b){b.className=b.getAttribute('data-t')===tab?'on':'';});
 refreshFooter();}
function refreshFooter(){if(!elFt)return;var ed=canEditNow();var sv0=elFt.querySelector('[data-a=save]'),rs=elFt.querySelector('[data-a=reset]'),st=elFt.querySelector('[data-a=st]');
 if(sv0){sv0.style.display=ed?'':'none';sv0.disabled=!dirty;}if(rs)rs.style.display=ed?'':'none';if(st)st.textContent=(dirty?T('Cambios sin guardar')+' · ':'')+stamp();}
function csv(){var rows=[['Modulo'].concat(CODES.map(function(c){return c.c;}))],S=srcData();
 MODS.forEach(function(m){rows.push([m.n].concat(CODES.map(function(c){var mm=S.matrix[m.id]||{};if(!Object.prototype.hasOwnProperty.call(mm,c.c))return '';return mm[c.c].length?mm[c.c].join(' '):'ACCESO';})));});
 rows.push([]);rows.push(['Pantalla','Nombre'].concat(CODES.map(function(c){return c.c;})));
 SCREENS.forEach(function(s){var a=S.screens[s.id]||[],all=a.indexOf(ALL)>=0;rows.push([s.id,s.n].concat(CODES.map(function(c){return all||a.indexOf(c.c)>=0?'X':'';})));});
 return '﻿'+rows.map(function(r){return r.map(function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(',');}).join('\n');}
function saveAll(){
 if(!canEditNow()||!W){return;}
 var d=clone(W);d.rev=(A.rev||0)+1;
 KTP.call('cmpAccSave',{data:d}).then(function(r){A=norm(r.data);W=null;dirty=false;window.__ktAccV++;render();window.dispatchEvent(new Event('ktacc'));KTP.toast(T('Matriz guardada'),'ok');})
  .catch(function(e){alert(T('No se guardó')+': '+((e&&e.message)||''));});}
function open(){if(!(window.KTP&&KTP.canAdmin()))return;css();close();
 elOv=h('div',{id:'kt-acc-ov',onclick:function(e){if(e.target===elOv)close();}});
 var box=h('div',{class:'kacc'});
 elBan=h('div',{class:'kacc-ban'});elBd=h('div',{class:'kacc-bd'});
 var hd=h('div',{class:'kacc-hd'},[h('div',{style:'flex:1;min-width:280px'},[h('h2',{},['Matriz de perfiles de usuario y niveles de acceso del sistema de compras']),h('p',{},['Sistema de compras desarrollado por '+MASTER_NAME+' · KTMEX'])])]);
 var tabs=h('div',{class:'kacc-tabs'});[['matriz','Matriz de accesos'],['pantallas','Pantallas'],['diagrama','Diagrama de flujo'],['usuarios','Usuarios'],['ley','Leyenda']].forEach(function(t){tabs.appendChild(h('button',{'data-t':t[0],onclick:function(){tab=t[0];render();}},[t[1]]));});
 elFt=h('div',{class:'kacc-ft'},[
  h('button',{class:'kacc-btn pri','data-a':'save',onclick:saveAll},['Guardar cambios']),
  h('button',{class:'kacc-btn dan','data-a':'reset',onclick:function(){if(confirm(T('¿Restablecer la matriz a lo transcrito de los PDF? (se guarda hasta que presiones Guardar)'))){W=DEF();W.rev=A.rev;dirty=true;render();}}},['Restablecer a PDF']),
  h('span',{'data-a':'st',style:'font-size:12px;color:#5b6b88;flex:1;min-width:200px'}),
  h('button',{class:'kacc-btn',onclick:function(){try{var b=new Blob([csv()],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='matriz_accesos_sistema_compras.csv';document.body.appendChild(a);a.click();a.remove();}catch(e){alert(T('Descarga no disponible'));}}},['Exportar CSV']),
  h('button',{class:'kacc-btn',onclick:function(){window.print();}},['Imprimir']),
  h('button',{class:'kacc-btn',onclick:close},['Cerrar'])]);
 box.appendChild(hd);box.appendChild(tabs);box.appendChild(elBd);box.appendChild(elFt);elOv.appendChild(box);document.body.appendChild(elOv);
 document.addEventListener('keydown',esc,true);render();}
function esc(e){if(e.key==='Escape'&&elOv){if(pop){closePop();}else close();e.stopPropagation();}}
function close(){closePop();if(elOv){if(dirty&&!confirm(T('Hay cambios sin guardar. ¿Cerrar y descartarlos?'))){return;}elOv.remove();elOv=null;W=null;dirty=false;document.removeEventListener('keydown',esc,true);}}
window.ktAccOpen_=open;
(function(){var sl=window.setLanguage;if(typeof sl!=='function'||sl.__kacc)return;var w=function(){var r=sl.apply(this,arguments);try{if(elOv)render();}catch(e){}return r;};w.__kacc=1;window.setLanguage=w;})();
/* ---------- entrada en Home ---------- */
function pill(){try{var hero=document.getElementById('kxh-hero');if(!hero)return;var p=document.getElementById('kacc-pill');
  var logged=!!SESSION&&!!(window.KTP&&KTP.canAdmin());   /* V4.0.5: solo la administración (ADMIN o Administración de Compras) ve y descarga la matriz */
  if(!logged){if(p)p.remove();return;}
  if(!p){css();p=h('button',{id:'kacc-pill',class:'kacc-pill',type:'button',onclick:open},['🔐 Matriz de accesos']);if(getComputedStyle(hero).position==='static')hero.style.position='relative';hero.appendChild(p);}}catch(e){}}
setInterval(pill,900);
/* ---------- conexión a la base de datos ---------- */
function connect(){   /* V4.0: la matriz viene del servidor al iniciar sesión */
 function load(){ try{ if(dirty)return; A=window.KT_ACC_DATA?norm(window.KT_ACC_DATA):DEF(); window.__ktAccV++; if(elOv)render(); window.dispatchEvent(new Event('ktacc')); }catch(e){} }
 window.addEventListener('ktacc-data',load); load();
}
window.__kxAcc={get codes(){return CODES;},mods:MODS,levels:LEVELS,codesOf:function(id){return codesOf(id,srcData());},canEdit:canEditNow,setUser:function(id,a,b){ensureW();if(a==='auto'){delete W.users[id];}else{W.users[id]=[a].concat(b?[b]:[]);}},save:saveAll,dirty:function(){return dirty;},discard:function(){W=null;dirty=false;},matrix:function(){return srcData().matrix;},chip:chip,lchip:lchip,tipCode:tipCode,tipLv:tipLv,h:h,csv:null,master:MASTER_NAME,seed:function(id){return SEED[id]||null;},assigned:function(id){var o=srcData().users[id];return !!(o&&o.length);}};
connect();
})();

;(function(){function f(){try{var fr=document.getElementById('compras-frame'),d=fr&&fr.contentDocument;if(!d||!window.ktAccHas_)return;
 [['cot','sol'],['rfq','rfq']].forEach(function(p){var ok=!!(window.kxPuedeSolicitar_&&window.kxPuedeSolicitar_());Array.prototype.forEach.call(d.querySelectorAll('[data-kxnew='+p[0]+']'),function(e){var v=ok?'':'none';if(e.style.display!==v)e.style.setProperty('display',v,ok?'':'important');if(ok)e.style.removeProperty('display');});});}catch(e){}}
 setInterval(f,700);})();
