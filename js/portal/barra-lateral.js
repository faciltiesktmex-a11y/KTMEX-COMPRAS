/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: barra lateral flotante */
(function(){var IC={"adm": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5\"/><circle cx=\"18\" cy=\"9\" r=\"2.2\"/><path d=\"M18 4.8v1.4M18 11.8v1.4M21.6 9h-1.4M15.8 9h-1.4\"/></svg>", "home": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 11l9-7.5 9 7.5\"/><path d=\"M5.5 9.5V20a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9.5\"/></svg>", "cart": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2\"/><circle cx=\"10\" cy=\"20\" r=\"1.4\"/><circle cx=\"17\" cy=\"20\" r=\"1.4\"/></svg>", "inbox": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 13l2.5-7.5A2 2 0 0 1 7.4 4h9.2a2 2 0 0 1 1.9 1.5L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"M3 13h5l1.5 2.5h5L16 13h5\"/></svg>", "doc": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5M9 13h6M9 17h4\"/></svg>", "bell": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9\"/><path d=\"M10 20a2 2 0 0 0 4 0\"/></svg>", "out": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4\"/><path d=\"M16 8l4 4-4 4M20 12H9\"/></svg>", "in": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4\"/><path d=\"M10 8l-4 4 4 4M6 12h11\"/></svg>", "pal": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3a9 9 0 1 0 0 18c1.2 0 1.7-.8 1.4-1.8-.4-1.2.3-2.2 1.5-2.2H17a4 4 0 0 0 4-4c0-5-4-10-9-10z\"/><circle cx=\"8\" cy=\"11\" r=\"1\"/><circle cx=\"12\" cy=\"7.5\" r=\"1\"/><circle cx=\"16\" cy=\"11\" r=\"1\"/></svg>", "phone": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2.5\"/><path d=\"M11 18.5h2\"/></svg>"};
var LNG=function(){try{return LANG||'es'}catch(e){return 'es'}};
var TX={dark:['Oscuro','Dark','ダーク'],light:['Claro','Light','ライト'],home:['Inicio','Home','ホーム'],buy:['Cotización','Quotation','見積'],inbox:['Bandeja','Inbox','受信箱'],flows:['Flujos','Flows','フロー'],admin:['Administración','Admin','管理'],login:['Entrar','Sign in','ログイン'],logout:['Salir','Sign out','ログアウト'],theme:['Tema','Theme','テーマ'],view:['Vista','View','表示'],set:['Ajustes','Settings','設定'],lang:['Idioma','Language','言語'],skin:['Estilo','Style','スタイル'],bsk:['Estilo de bandeja','Inbox style','受信箱スタイル'],dash:['Dashboard','Dashboard','ダッシュボード'],back:['Atrás','Back','戻る'],close:['Cerrar','Close','閉じる'],apply:['Aplicar','Apply','適用'],flow:['Color de diagramas','Diagram color','図の色'],auto:['Automático','Automatic','自動'],pers:['Personalizar','Customize','カスタマイズ']};
var BSKN=[['','Original','Original','オリジナル','#e2e8f0'],['a','Cristal turquesa','Turquoise glass','ターコイズグラス','linear-gradient(135deg,#14d4c0,#0b7fd0)'],['b','Neumórfico azul','Blue neumorphic','ブルーニューモーフィック','#e8eef6'],['d','Oscuro minimal','Minimal dark','ミニマルダーク','#23272c'],['w','Blanco y negro','Black & white','白黒','#fff']];
var T=function(k){var l=({es:0,en:1,ja:2})[LNG()];return TX[k][l];};
function on(){try{return !!SESSION||!!window.__ktSimUser}catch(e){return !!window.__ktSimUser}}
function vis(e){return !!e&&e.checkVisibility&&e.checkVisibility()}
var D=document.createElement('div');D.id='kxd';var H=document.createElement('div');H.id='kxd-hot';
function build(){
 D.innerHTML='<button type="button" class="kd-logo" data-k="logo" aria-label="KTMEX"></button><div id="kd-items" style="display:flex;flex-direction:column;align-items:center;gap:2px"></div><div class="kd-sep"></div>'
 +'<div class="kd-lang" id="kd-lang"><button data-l="es">ES</button><button data-l="en">EN</button><button data-l="ja">JA</button></div>'
 +'<div class="kd-me"><div class="kd-av" id="kd-av"></div><div class="kd-nm" id="kd-nm"></div></div>'

 +'<div class="kd-row"><button type="button" class="kd-sm" data-k="set" id="kd-set-b" aria-label="Ajustes"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button><button type="button" class="kd-sm" data-k="mode" id="kd-mode" aria-label="Claro / Oscuro"></button><button type="button" class="kd-sm" data-k="bell" id="kd-bell">'+IC.bell+'<b id="kd-badge" style="display:none">0</b></button></div>'
 +'<div class="kd-clk" id="kd-clk"></div>'
 +'<button type="button" class="kd-i kd-out" data-k="auth" id="kd-auth"><span class="ci" id="kd-auth-i"></span><span id="kd-auth-t"></span></button>'
 +'<button type="button" class="kd-ver" data-k="ver" id="kd-ver"></button><div id="kd-set"></div>';
}
build();document.body.appendChild(D);document.body.appendChild(H);
var src=document.querySelector('nav');if(src)src.classList.add('kxd-src');
var closeT=null;function open(){clearTimeout(closeT);document.body.classList.add('kxd-open');}
function close(){clearTimeout(closeT);if(D.classList.contains('kd-setmode'))return;closeT=setTimeout(function(){document.body.classList.remove('kxd-open');D.classList.remove('kd-setmode');D.style.minHeight='';stk=[];},380);}
H.addEventListener('mouseenter',open);D.addEventListener('mouseenter',open);D.addEventListener('mouseleave',close);H.addEventListener('mouseleave',close);
D.addEventListener('focusin',open);D.addEventListener('focusout',close);
var gate=function(f){if(window.kxGate)window.kxGate(f);else f();};
function go(id){gate(function(){try{ if(id==='home'){showView('home');} else if(id==='buy'){kxCotSol();} else if(id==='inbox'){ktBuyGo_('inbox');} else if(id==='admin'){ktAdminOpen_();} }catch(e){}});}
function mirror(){var box=document.getElementById('kd-items');var items=[['home','home'],['buy','cart'],['inbox','inbox']];try{if(window.KTP&&KTP.canAdmin())items.push(['admin','adm']);}catch(e){}
 var hv=vis(document.getElementById('view-home'));var extra=[];if(!hv)document.querySelectorAll('nav .v82m').forEach(function(b){if(!vis(b))return;if(b.id==='nav-m-home'||b.id==='nav-m9')return;extra.push(b);});
 var html=items.map(function(a){return '<button type="button" class="kd-i" data-go="'+a[0]+'"><span class="ci">'+IC[a[1]]+'</span><span>'+T(a[0])+'</span></button>';}).join('');
 extra.forEach(function(b,i){var sv=b.querySelector('svg'),sp=b.querySelector('span');html+='<button type="button" class="kd-i" data-ex="'+b.id+'"><span class="ci">'+(sv?sv.outerHTML.replace(/<svg /,'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" '):'')+'</span><span>'+(sp?sp.textContent:b.textContent).trim()+'</span></button>';});
 var sig=html.length+'|'+LNG();if(box.__s!==sig){box.innerHTML=html;box.__s=sig;}
  var act=function(id){var e=document.getElementById(id);return e&&e.classList.contains('v81-active');};
 box.querySelectorAll('.kd-i').forEach(function(b){var g=b.getAttribute('data-go'),x=b.getAttribute('data-ex'),o=false;
  if(g==='home')o=hv;else if(g==='admin')o=vis(document.getElementById('view-admin'));else if(g==='inbox')o=act('nav-m9');else if(g==='buy')o=act('nav-m1')||act('nav-m2');else if(x)o=act(x);
  b.classList.toggle('on',!!o);});}
function th(){try{var r=D.getBoundingClientRect();var x=Math.max(130,r.right+40),y=innerHeight/2;D.style.pointerEvents='none';H.style.pointerEvents='none';var e=document.elementFromPoint(Math.min(innerWidth-5,x),y);D.style.pointerEvents='';H.style.pointerEvents='';
  var lum=1;for(;e;e=e.parentElement){var cs=getComputedStyle(e),bg=cs.backgroundColor,m=bg.match(/rgba?\(([^)]+)\)/),a=1,p;if(m){p=m[1].split(',').map(parseFloat);if(p.length>3)a=p[3];if(a>.5){lum=(.2126*p[0]+.7152*p[1]+.0722*p[2])/255;break;}}
   var bi=cs.backgroundImage;if(bi&&bi!=='none'){var q=bi.match(/rgba?\([^)]+\)/);if(q){p=q[0].match(/[\d.]+/g).map(parseFloat);lum=(.2126*p[0]+.7152*p[1]+.0722*p[2])/255;break;}}}
  D.setAttribute('data-th',lum<.5?'dark':'light');}catch(e){}}
function sync(){mirror();try{modeIcon();}catch(e){}var l0=LNG();D.querySelectorAll('#kd-lang button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-l')===l0);});
 var l=LNG();
 var s=on();var ai=document.getElementById('kd-auth-i'),at=document.getElementById('kd-auth-t');var key=s?'out':'in';if(ai.__k!==key){ai.innerHTML=IC[key];ai.__k=key;}ai.className='ci';at.textContent=T(s?'logout':'login');
 document.getElementById('kd-auth').classList.toggle('on',false);
 var av=document.getElementById('kd-av'),nm=document.getElementById('kd-nm'),me=document.getElementById('kt-me-av'),rn=document.getElementById('v81-role-name');
 var img=me&&me.querySelector('img');var name=(window.__ktSimUser&&window.__ktSimUser.name)||(rn&&rn.textContent)||'';
 if(s&&name){D.querySelector('.kd-me').style.display='';nm.textContent=name;var h=img?img.src:'';if(av.__h!==h+name){av.innerHTML=h?'<img src="'+h+'" alt="">':name.split(' ').map(function(w){return w[0]}).slice(0,2).join('');av.__h=h+name;}}else D.querySelector('.kd-me').style.display='none';
 var d0=new Date(),lc=({es:'es-MX',en:'en-US',ja:'ja-JP'})[LNG()];document.getElementById('kd-clk').innerHTML='<b style="font-size:13px;color:var(--kd-fg2)">'+d0.toLocaleTimeString(lc,{hour:'2-digit',minute:'2-digit'})+'</b><br>'+d0.toLocaleDateString(lc,{day:'numeric',month:'short'});
 var bd=document.getElementById('notif-badge'),kb=document.getElementById('kd-badge');var n=bd?parseInt(bd.textContent)||0:0;kb.textContent=n>99?'99+':n;kb.style.display=n?'':'none';
 var kr=document.getElementById('kxrel');document.getElementById('kd-ver').textContent=kr?kr.textContent.replace(/\s+/g,' ').trim().slice(0,14):'';
 var lg=document.querySelector('#kxh-hero .kxh-brand img')||document.querySelector('#view-login #kxl-logo');var b=D.querySelector('.kd-logo');if(lg&&lg.src&&b.__s!==lg.src){b.innerHTML='<img alt="KTMEX" src="'+lg.src+'">';b.__s=lg.src;}
 document.body.classList.toggle('kx-login',vis(document.getElementById('view-login')));try{var mw=MW();document.body.classList.toggle('kx-form',!!mw&&vis(document.getElementById('view-compra'))&&(modTab(mw)==='new'||modTab(mw)==='rfq'));}catch(e){}document.body.classList.toggle('kx-flv',(function(){var fv=document.getElementById('view-flujos');return !!fv&&fv.style.display!=='none'&&(document.body.classList.contains('kx-flv')||vis(fv));})());document.body.classList.toggle('kx-dk',isDark());th();}


var SUN='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOON='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function isDark(){try{var id=KXT.cur();return !!(KXT.T[id]&&KXT.T[id].dark)}catch(e){return false}}
function toggleMode(){try{var id=KXT.cur(),d=isDark();
 try{localStorage.setItem(d?'kx-last-dark':'kx-last-light',id)}catch(e){}
 var tgt=null;try{tgt=localStorage.getItem(d?'kx-last-light':'kx-last-dark')}catch(e){}
 if(tgt&&(tgt==='classic'||KXT.T[tgt])&&(tgt==='classic'||!!KXT.T[tgt].dark===!d)){}else if(d)tgt='classic';else{tgt=(KXT.ORDER||Object.keys(KXT.T)).filter(function(k){return KXT.T[k]&&KXT.T[k].dark})[0]||'glass';}
 KXT.set(tgt);}catch(e){}}
function modeIcon(){var b=document.getElementById('kd-mode');if(!b)return;var d=isDark();var k=d+':'+LNG();if(b.__d!==k){b.innerHTML=d?SUN:MOON;b.__d=k;b.title=d?T('light'):T('dark');}}
var stk=[];var FC=[['','#2563eb'],['t','#0d9488'],['v','#7c3aed'],['g','#16a34a'],['o','#ea580c'],['r','#dc2626'],['p','#db2777'],['s','#475569']];var FN={'':['Automático','Automatic','自動'],t:['Turquesa','Teal','ターコイズ'],v:['Violeta','Violet','バイオレット'],g:['Verde','Green','グリーン'],o:['Naranja','Orange','オレンジ'],r:['Rojo','Red','レッド'],p:['Rosa','Pink','ピンク'],s:['Pizarra','Slate','スレート']};function fcur(){try{return localStorage.getItem('kx-flow-acc')||''}catch(e){return ''}}
function MW(){try{var f=document.getElementById('compras-frame');var w=f&&f.contentWindow;return w&&w.document.getElementById('skinSel')?w:null}catch(e){return null}}
var CH='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
var BK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
var CK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
function modTab(w){try{var b=w.document.querySelector('.tab[aria-selected="true"]');return b&&b.getAttribute('data-tab')}catch(e){return ''}}
function row(a,ic,lab,chev,on,extra){return '<button type="button" class="ks-r'+(on?' on':'')+'" '+a+'><span class="ks-i">'+ic+'</span><span class="ks-s">'+lab+'</span><span class="ks-c">'+(on?CK:(chev?CH:''))+'</span></button>'}
function panel(){var box=document.getElementById('kd-set');var cur=stk[stk.length-1]||'root';var l=({es:0,en:1,ja:2})[LNG()];var w=MW();var h='';
 var title=cur==='root'?T('set'):T(cur);
 h+='<div class="ks-h"><button type="button" class="ks-b" data-ks="back" aria-label="'+T('back')+'">'+BK+'</button><span class="ks-t">'+title+'</span></div>';
 if(cur==='root'){
  h+=row('data-ks="go:lang"',IC.home&&'A',T('lang'),1);
  h+=row('data-ks="act:theme"',IC.pal,T('theme'),0);
  h+=row('data-ks="act:view"',IC.phone,T('view'),0);
  h+=row('data-ks="go:flow"','◉',T('flow'),1);
  if(w){h+=row('data-ks="go:skin"','◐',T('skin'),1);if(w.__bsk)h+=row('data-ks="go:bsk"','▦',T('bsk'),1);if(modTab(w)==='bdash')h+=row('data-ks="act:dash"','▤',T('dash'),0);}
 }else if(cur==='lang'){var L=LNG();[['es','Español'],['en','English'],['ja','日本語']].forEach(function(x){h+=row('data-ks="lang:'+x[0]+'"','<b style="font-size:10px">'+x[0].toUpperCase()+'</b>',x[1],0,L===x[0]);});}
 else if(cur==='flow'){var fc=fcur();FC.forEach(function(c){var on=(c[0]===''?fc==='':fc===c[1]);h+=row('data-ks="flow:'+c[0]+'"','<i class="ks-d" style="background:'+(c[0]===''?'conic-gradient(#2563eb,#0d9488,#7c3aed,#ea580c,#2563eb)':c[1])+'"></i>',FN[c[0]][l],0,on);});}
 else if(cur==='skin'&&w){var sel=w.document.getElementById('skinSel');Array.prototype.forEach.call(sel.options,function(o){h+=row('data-ks="skin:'+o.value+'"','◐',o.textContent,0,sel.value===o.value);});}
 else if(cur==='bsk'&&w&&w.__bsk){var c=w.__bsk.get();BSKN.forEach(function(b){h+=row('data-ks="bsk:'+b[0]+'"','<i class="ks-d" style="background:'+b[4]+'"></i>',b[1+l],0,c===b[0]);});}
 h+='<button type="button" class="ks-ap" data-ks="exit">'+T('apply')+'</button>';
 if(box.__h!==h){box.innerHTML=h;box.__h=h;}}
function setMode(on){if(on)D.style.minHeight=D.offsetHeight+'px';else D.style.minHeight='';D.classList.toggle('kd-setmode',on);if(on){stk=[];panel();open();}else{stk=[];}}
D.addEventListener('click',function(e){var t=e.target.closest('[data-ks]');if(!t)return;e.stopPropagation();var a=t.getAttribute('data-ks');var w=MW();
 if(a==='exit'){setMode(false);document.body.classList.remove('kxd-open');return;}
 if(a==='back'){if(stk.length)stk.pop();else setMode(false);panel();return;}
 var p=a.split(':'),k=p[0],v=p.slice(1).join(':');
 if(k==='go'){stk.push(v);panel();}
 else if(k==='act'){if(v==='theme'){var a1=document.getElementById('kxt-btn');a1&&a1.click();}else if(v==='view'){var a2=document.getElementById('devbtn');a2&&a2.click();}else if(v==='dash'&&w){var g=w.document.getElementById('setGear');g&&g.click();}}
 else if(k==='lang'){try{setLanguage(v);}catch(x){}setTimeout(function(){panel();sync();},250);}
 else if(k==='skin'&&w){var sel=w.document.getElementById('skinSel');sel.value=v;sel.dispatchEvent(new w.Event('change',{bubbles:true}));setTimeout(panel,150);}
 else if(k==='flow'){try{var cc=FC.filter(function(c){return c[0]===v})[0];if(v==='')localStorage.removeItem('kx-flow-acc');else localStorage.setItem('kx-flow-acc',cc[1]);}catch(x){}panel();}
 else if(k==='bsk'&&w&&w.__bsk){w.__bsk.set(v);setTimeout(panel,100);}
},true);
D.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
 if(t.hasAttribute('data-go')){go(t.getAttribute('data-go'));return;}
 if(t.hasAttribute('data-ex')){var o=document.getElementById(t.getAttribute('data-ex'));gate(function(){o&&o.click();});return;}
 if(t.hasAttribute('data-l')){try{setLanguage(t.getAttribute('data-l'));}catch(x){}setTimeout(sync,200);return;}
 var k=t.getAttribute('data-k');
 if(k==='logo'){go('home');}
 else if(k==='set'){setMode(true);}
 else if(k==='mode'){toggleMode();setTimeout(modeIcon,100);}
 else if(k==='bell'){var a3=document.getElementById('notif-bell');a3&&a3.click();}
 else if(k==='ver'){var a4=document.getElementById('kxrel');a4&&a4.click();}
 else if(k==='auth'){ if(on()){ try{logout();}catch(x){} } else { try{showView('login');}catch(x){} } setTimeout(sync,300);}
});
sync();setInterval(function(){sync();if(D.classList.contains('kd-setmode'))panel();},600);
})();