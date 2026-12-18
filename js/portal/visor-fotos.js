/* (c) 2026 Pedro Loya Rocha - KTMEX. Obra: Sistema de Compras KTMEX. ID: KTMEX-COMPRAS-PLR-2026.
   Componente del portal (ZIP bm154) integrado a la V4.0: visor de fotos */
(function(){
var st=document.createElement('style');st.textContent='#kx-cs .ph .t{cursor:zoom-in;transition:transform .15s}#kx-cs .ph .t:hover{transform:scale(1.06)}#kx-lb{position:fixed;inset:0;z-index:2147483000;background:rgba(10,18,36,.82);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:24px;box-sizing:border-box}#kx-lb img{max-width:92vw;max-height:80vh;border-radius:12px;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.5)}#kx-lb .bar{display:flex;gap:10px}#kx-lb a,#kx-lb button{all:unset;cursor:pointer;padding:9px 18px;border-radius:999px;background:#fff;color:#10264f;font:700 13px Inter,system-ui,sans-serif}';document.head.appendChild(st);
function closeLb(){var o=document.getElementById('kx-lb');if(o)o.remove();}
function openLb(url){closeLb();var o=document.createElement('div');o.id='kx-lb';
 o.innerHTML='<img alt=\'\'><div class=\'bar\'><a target=\'_blank\' rel=\'noopener\'>Abrir en pestaña nueva</a><a download=\'anexo\'>Descargar</a><button type=\'button\'>Cerrar</button></div>';
 o.querySelector('img').src=url;var as=o.querySelectorAll('a');as[0].href=url;as[1].href=url;
 o.querySelector('button').onclick=closeLb;o.addEventListener('click',function(e){if(e.target===o)closeLb();});document.body.appendChild(o);}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('#kx-cs .ph .t');if(!t||e.target.closest('u'))return;var m=/url\(["']?([^"')]+)["']?\)/.exec(t.style.backgroundImage||'');if(!m)return;e.preventDefault();e.stopPropagation();openLb(m[1]);},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.getElementById('kx-lb')){e.stopImmediatePropagation();e.preventDefault();closeLb();}},true);
})();