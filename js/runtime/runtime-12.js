
(function(){
  const meas=()=>{ try{ const k=document.querySelector('.kx'); if(k&&window.innerWidth>900){ const t=Math.round(k.getBoundingClientRect().top+window.scrollY+16); if(document.documentElement.style.getPropertyValue('--kxt')!==t+'px') document.documentElement.style.setProperty('--kxt',t+'px'); } }catch(e){} };
  setInterval(meas,400); window.addEventListener('resize',meas);
  try{ if(window.parent&&window.parent.KXT) window.parent.KXT.install(document); }catch(e){}
})();
