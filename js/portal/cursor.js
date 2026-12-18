/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: cursor y reloj de carga */
(function(){
if(window.__kxCur)return;window.__kxCur=1;
var ARROW="<svg xmlns='http://www.w3.org/2000/svg' width='20' height='26' viewBox='0 0 20 26'><path d='M3.2 2.2v17.6l4.5-4.1 3 6.6 3.4-1.5-3-6.5 6.2-.3z' fill='#000' stroke='#fff' stroke-width='1.5' stroke-linejoin='round'/></svg>";
var HAND="<svg xmlns='http://www.w3.org/2000/svg' width='24' height='26' viewBox='0 0 24 26'><path d='M9.5 2.6c-1.1 0-2 .9-2 2V13l-1.6-1.9c-.8-.9-2.1-1-3-.2-.9.7-1 2-.3 2.9l4.6 6.8c1.1 1.6 2.9 2.6 4.9 2.6h4.2c2.6 0 4.7-2.1 4.7-4.7v-5c0-1.1-.9-2-2-2-.4 0-.8.1-1.1.3-.3-.8-1-1.3-1.9-1.3-.5 0-1 .2-1.3.5-.4-.7-1.1-1.1-1.9-1.1-.3 0-.6.1-.9.2V4.6c0-1.1-.9-2-2-2z' fill='#fff' stroke='#000' stroke-width='1.3' stroke-linejoin='round'/><path d='M12.5 12.4v4M15.6 13v3.4M18.7 13.7v2.8' stroke='#000' stroke-width='1' stroke-linecap='round' fill='none'/></svg>";
function u(s){return 'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';}
var CA=u(ARROW)+' 3 2, default',CH=u(HAND)+' 9 3, pointer';
var INT=':where(a[href],button,select,summary,label[for],input[type=checkbox],input[type=radio],input[type=submit],input[type=button],input[type=reset],input[type=file],input[type=range],input[type=color],input[type=date],[role=button],[role=tab],[role=link],[role=option],[role=menuitem],[onclick],[data-go],[data-k],[data-kxnew],.kd-i)';
var CSS=':where(html,body,*){cursor:'+CA+'}'+INT+'{cursor:'+CH+'}'+
':where(input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=reset]):not([type=file]):not([type=range]):not([type=color]):not([type=date]),textarea,[contenteditable=true]){cursor:text}'+
':where(button,input,select,textarea,[disabled],[aria-disabled=true]):disabled,:where([aria-disabled=true]){cursor:'+CA+'}'+
'[style*="cursor:pointer"],[style*="cursor: pointer"]{cursor:'+CH+'!important}'+
'#kx-busy{position:fixed;left:0;top:0;width:22px;height:29px;margin:-15px 0 0 -11px;pointer-events:none;z-index:2147483647;display:none!important;will-change:transform}'+
'#kx-busy .r{width:22px;height:29px;display:block;filter:drop-shadow(0 0 1px #fff)}';
var NS='http://www.w3.org/2000/svg';
var GL_BODY='M3.6 4H20.4V9C20.4 12.4 15 14 14.6 16C15 18 20.4 19.6 20.4 23V28H3.6V23C3.6 19.6 9 18 9.4 16C9 14 3.6 12.4 3.6 9Z',GL_TOP='M5.8 4H18.2V8.8C18.2 11.4 13 13.2 12.9 16H11.1C11 13.2 5.8 11.4 5.8 8.8Z',GL_BOT='M11.1 16H12.9C13 18.8 18.2 20.6 18.2 23.2V28H5.8V23.2C5.8 20.6 11 18.8 11.1 16Z';
function spinner(doc){var d=doc.createElement('div');d.id='kx-busy';var s=doc.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 32');s.setAttribute('class','r');
 function el(t,at,par){var e=doc.createElementNS(NS,t);for(var k in at)e.setAttribute(k,at[k]);(par||s).appendChild(e);return e;}
 var df=el('defs',{});var c1=el('clipPath',{id:'kxh-t'},df);el('path',{d:GL_TOP},c1);var c2=el('clipPath',{id:'kxh-b'},df);el('path',{d:GL_BOT},c2);
 el('path',{d:GL_BODY,fill:'#000'});el('path',{d:GL_TOP,fill:'#fff'});el('path',{d:GL_BOT,fill:'#fff'});
 el('path',{class:'ts',d:'M0 5Q12 7.4 24 5V17H0Z',fill:'#000','clip-path':'url(#kxh-t)'});
 el('path',{class:'bs',d:'M0 28V28Q12 28 24 28V28Z',fill:'#000','clip-path':'url(#kxh-b)'});
 el('line',{class:'st',x1:12,y1:16,x2:12,y2:28,stroke:'#000','stroke-width':1.2,'stroke-dasharray':'.1 2','stroke-linecap':'round','stroke-opacity':0});
 el('rect',{x:1,y:.4,width:22,height:3.4,rx:1.7,fill:'#000'});el('rect',{x:1,y:28.2,width:22,height:3.4,rx:1.7,fill:'#000'});
 d.appendChild(s);return d;}
var PROG=0;
var RING=null;
function ring(p){if(window!==window.top)return;
 var a=null,off=null;
 function okEl(e,fo){ if(!e||!e.getBoundingClientRect)return false; var r=e.getBoundingClientRect(); return r.width>10&&r.height>10&&r.left>=0&&r.top>=0&&r.left<innerWidth&&r.bottom<=innerHeight+2&&(!e.checkVisibility||e.checkVisibility()); }
 if(!a){ ['kd-av','v81-avatar','kt-me-av'].some(function(id){var e=document.getElementById(id); if(okEl(e)){a=e;return true;} return false;}); }
 if(!a)try{ var fr=document.getElementById('compras-frame'); if(fr&&fr.contentDocument){ var fe=fr.getBoundingClientRect(); if(fe.width>50&&fe.left>=0&&(!fr.checkVisibility||fr.checkVisibility())){ var ab=fr.contentDocument.getElementById('avBtn'); if(ab){ var ar=ab.getBoundingClientRect(); if(ar.width>10&&ar.left>=0){ a={getBoundingClientRect:function(){var q=ab.getBoundingClientRect();return {left:q.left+fe.left,top:q.top+fe.top,width:q.width,height:q.height};}}; } } } } }catch(e){}
 if(!a){ ['kd-av','v81-avatar','kt-me-av'].some(function(id){var e=document.getElementById(id); if(okEl(e)){a=e;return true;} return false;}); }
 if(p<0||!a){if(RING)RING.style.display='none';return;}
 var r=a.getBoundingClientRect();if(!r.width){if(RING)RING.style.display='none';return;}
 if(!RING){var N='http://www.w3.org/2000/svg';RING=document.createElementNS(N,'svg');RING.setAttribute('viewBox','0 0 48 48');RING.id='kx-ring';
  RING.style.cssText='position:fixed;pointer-events:none;z-index:2147483000;transition:opacity .2s;overflow:visible';
  var c1=document.createElementNS(N,'circle');c1.setAttribute('cx',24);c1.setAttribute('cy',24);c1.setAttribute('r',22);c1.setAttribute('fill','none');c1.setAttribute('stroke','#DCE6FB');c1.setAttribute('stroke-width',3);
  var c2=document.createElementNS(N,'circle');c2.setAttribute('cx',24);c2.setAttribute('cy',24);c2.setAttribute('r',22);c2.setAttribute('fill','none');c2.setAttribute('stroke','#2F6FED');c2.setAttribute('stroke-width',3.4);c2.setAttribute('stroke-linecap','round');c2.setAttribute('transform','rotate(-90 24 24)');c2.setAttribute('stroke-dasharray','138.23');c2.id='kx-ring-p';
  RING.appendChild(c1);RING.appendChild(c2);document.body.appendChild(RING);}
 var sz=Math.max(r.width,r.height)+12;RING.style.display='block';RING.style.width=RING.style.height=sz+'px';
 RING.style.left=(r.left+r.width/2-sz/2)+'px';RING.style.top=(r.top+r.height/2-sz/2)+'px';
 RING.querySelector('#kx-ring-p').setAttribute('stroke-dashoffset',(138.23*(1-Math.max(0,Math.min(1,p)))).toFixed(2));}
window.ktRing_=ring;
function setProg(p){PROG=p;p=Math.max(0,Math.min(1,p));ring(p);docs().forEach(function(d){var t=d.querySelector('#kx-busy .ts');if(!t)return;var b=d.querySelector('#kx-busy .bs'),st=d.querySelector('#kx-busy .st');
 var L=5+p*10.5,B=28-p*8;t.setAttribute('d','M0 '+L.toFixed(2)+'Q12 '+(L+2.4).toFixed(2)+' 24 '+L.toFixed(2)+'V17H0Z');
 b.setAttribute('d','M0 28V'+(B+2.5).toFixed(2)+'Q12 '+(B-2).toFixed(2)+' 24 '+(B+2.5).toFixed(2)+'V28Z');
 st.setAttribute('y2',(B).toFixed(2));st.setAttribute('stroke-opacity',p>0&&p<1?'1':'0');});}
function top_(){try{return window.top.__kxBusyN!=null?window.top:window;}catch(e){return window;}}
window.__kxBusyN=0;window.__kxBusyFlag=0;
function inc(){var T=top_();T.__kxBusyN=(T.__kxBusyN||0)+1;T.__kxTot=(T.__kxTot||0)+1;}
function dec(){var T=top_();T.__kxBusyN=Math.max(0,(T.__kxBusyN||0)-1);T.__kxDone=(T.__kxDone||0)+1;}
window.ktBusy_=function(on,pct){window.__kxBusyFlag=on?1:0;window.__kxBusyPct=(on&&typeof pct==='number')?Math.max(0,Math.min(1,pct)):null;};
function wrap(win){try{
 if(win.fetch&&!win.fetch.__kx){var f=win.fetch.bind(win);var nf=function(){inc();var p;try{p=f.apply(null,arguments);}catch(e){dec();throw e;}return p.then(function(r){dec();return r;},function(e){dec();throw e;});};nf.__kx=1;win.fetch=nf;}
 var X=win.XMLHttpRequest&&win.XMLHttpRequest.prototype;if(X&&!X.send.__kx){var s=X.send;X.send=function(){var x=this,d=0;function done(){if(!d){d=1;dec();}}inc();x.addEventListener('loadend',done);try{return s.apply(x,arguments);}catch(e){done();throw e;}};X.send.__kx=1;}
}catch(e){}}
function sweep(doc,win){
 try{doc.documentElement.__kx=1;
 var rules=function(list){try{for(var i=0;i<list.length;i++){var r=list[i];if(r.cssRules&&!r.style){rules(r.cssRules);continue;}if(r.style&&r.style.cursor){var c=r.style.cursor;if(/pointer/.test(c)&&c.indexOf('data:')<0)r.style.setProperty('cursor',CH,'important');else if(/^(default|auto)$/.test(c.trim())&&!r.selectorText.match(/disabled/))r.style.setProperty('cursor',CA);}}}catch(e){}};
 var sh=doc.styleSheets;for(var i=0;i<sh.length;i++){var S=sh[i];try{var n=S.cssRules.length;}catch(e){continue;}if(S.__kxn!==n){S.__kxn=n;rules(S.cssRules);}}
 }catch(e){}}
function install(win){var doc;try{doc=win.document;}catch(e){return;}if(!doc||!doc.documentElement||!doc.head)return;
 if(!doc.getElementById('kx-cur-css')){var st=doc.createElement('style');st.id='kx-cur-css';st.textContent=CSS;doc.head.appendChild(st);}
 if(!doc.getElementById('kx-busy')&&doc.body){var sp=spinner(doc);doc.body.appendChild(sp);
  var mv=function(e){sp.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';try{window.top.__kxMX=1;}catch(x){}};
  doc.addEventListener('mousemove',mv,true);doc.addEventListener('mouseover',mv,true);}
 wrap(win);sweep(doc,win);}
function isBusy(){var T=top_(),b=T.__kxBusyN>0||window.__kxBusyFlag;
 try{var d=document;if(d.readyState!=='complete')b=true;
  var c=d.getElementById('compras-cargando');if(c&&c.checkVisibility&&c.checkVisibility())b=true;
  var fr=d.getElementById('compras-frame');if(fr&&fr.contentDocument&&fr.contentDocument.readyState==='loading')b=true;}catch(e){}
 return !!b;}
var since=0,shown=false,hideT=0,t0=0,tot0=0,done0=0,dsp=0;
function realP(){var T=top_(),now=Date.now();
 if(typeof window.__kxBusyPct==='number')return window.__kxBusyPct;
 var vals=[];var tot=(T.__kxTot||0)-tot0,dn=(T.__kxDone||0)-done0;if(tot>0)vals.push(dn/tot);
 try{var rs=document.readyState;if(rs!=='complete')vals.push(rs==='interactive'?.6:.25);
  var fr=document.getElementById('compras-frame');if(fr&&fr.contentDocument){var r2=fr.contentDocument.readyState;if(r2==='loading')vals.push(.3);else if(r2==='interactive')vals.push(.65);}}catch(e){}
 var time=.92*(1-Math.exp(-(now-t0)/1600));
 return Math.max(vals.length?Math.min.apply(null,vals):0,time*(vals.length?.5:1));}
function tick(){var b=isBusy(),now=Date.now(),T=top_();
 if(b){if(!since){since=now;t0=now;tot0=T.__kxTot||0;done0=T.__kxDone||0;dsp=0;}
  if(!shown&&now-since>160){shown=true;apply(true);setProg(0);}
  if(shown){var tg=Math.min(.97,realP());dsp=Math.max(dsp,dsp+(tg-dsp)*.3);setProg(dsp);hideT=now+450;}}
 else{since=0;if(shown){if(dsp<1){dsp=1;setProg(1);hideT=now+300;}if(now>hideT){shown=false;apply(false);ring(-1);}}}}
function docs(){var L=[document];try{document.querySelectorAll('iframe').forEach(function(f){try{if(f.contentDocument&&f.contentDocument.documentElement)L.push(f.contentDocument);}catch(e){}});}catch(e){}return L;}
function apply(on){docs().forEach(function(d){d.documentElement.classList.toggle('kxbusy',on);});}
function loop(){try{install(window);document.querySelectorAll('iframe').forEach(function(f){try{if(f.contentWindow&&f.contentDocument&&f.contentDocument.documentElement){install(f.contentWindow);if(shown)f.contentDocument.documentElement.classList.add('kxbusy');}}catch(e){}});}catch(e){}
 if(shown&&!document.documentElement.classList.contains('kxbusy'))apply(true);}
loop();setInterval(loop,900);setInterval(tick,100);
})();
