/* KTMEX Compras V3.0 · Primer render del motor */

/* --- antes runtime-32.js --- */
(function(){var d=0;function go(){if(d)return;d=1;try{document.body.classList.add('kx-rdy');}catch(e){}}try{if(typeof render==='function'){render();}}catch(e){}requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(go,220);});});setTimeout(go,1600);})();
