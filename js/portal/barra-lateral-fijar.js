/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: fijar la barra lateral */
(function(){
var K='kxd-pin',css=document.createElement('style');css.id='kxd-pin-css';
css.textContent='#kxd .kd-pin{position:absolute;top:7px;right:7px;width:24px;height:24px;border:0;border-radius:50%;background:var(--kd-chip);color:var(--kd-fg);cursor:pointer;display:grid;place-items:center;padding:0;z-index:2;transition:background .2s,color .2s,transform .2s}'+
'#kxd .kd-pin:hover{color:var(--kd-fg2)}#kxd .kd-pin svg{transition:transform .2s;transform:rotate(45deg)}'+
'body.kxd-pin #kxd .kd-pin{background:var(--kd-acc);color:#fff}body.kxd-pin #kxd .kd-pin svg{transform:rotate(0)}'+
'#kxd.kd-setmode .kd-pin{display:none}'+
'html body.kxd-pin.kxd-pin #kxd{transform:translate(0,-50%)!important}html body.kxd-pin.kxd-pin #kxd-hot{display:none!important}'+
'@media(min-width:760px){html body.kxd-pin.kxd-pin:not(.kx-login){padding-left:118px!important}}';
document.head.appendChild(css);
function get(){try{return localStorage.getItem(K)==='1';}catch(e){return false;}}
function set(v){try{localStorage.setItem(K,v?'1':'0');}catch(e){}document.body.classList.toggle('kxd-pin',v);var b=document.querySelector('#kxd .kd-pin');if(b){b.setAttribute('aria-pressed',v?'true':'false');b.title=v?'Desfijar menú':'Fijar menú';}}
function lab(){var l='es';try{l=(typeof LANG!=='undefined'&&LANG)||localStorage.getItem('ktmex_lang')||'es';}catch(e){}return l==='en'?['Pin menu','Unpin menu']:l==='ja'?['メニューを固定','固定を解除']:['Fijar menú','Desfijar menú'];}
function ensure(){var d=document.getElementById('kxd');if(!d)return;var b=d.querySelector('.kd-pin');
 if(!b){b=document.createElement('button');b.type='button';b.className='kd-pin';
  var ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('width','13');s.setAttribute('height','13');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
  [['path','M12 17v5'],['path','M9 3h6l-1 6 3 3v2H7v-2l3-3z']].forEach(function(x){var p=document.createElementNS(ns,x[0]);p.setAttribute('d',x[1]);s.appendChild(p);});b.appendChild(s);
  b.addEventListener('click',function(e){e.stopPropagation();set(!document.body.classList.contains('kxd-pin'));});d.insertBefore(b,d.firstChild);}
 var on=document.body.classList.contains('kxd-pin');var L=lab();var t=on?L[1]:L[0];if(b.title!==t)b.title=t;b.setAttribute('aria-pressed',on?'true':'false');}
document.body.classList.toggle('kxd-pin',get());
setInterval(ensure,500);ensure();
})();
