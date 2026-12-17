
(function(){ if(typeof KC_PAL==='undefined'||typeof RP_COL==='undefined') return; const O={corp:KC_PAL.corp.slice(),rp:RP_COL.slice()}; let last=null;
  function apply(ch){ const k=ch?ch.join():''; if(k===last) return false; last=k; KC_PAL.corp.splice(0,KC_PAL.corp.length,...(ch||O.corp)); RP_COL.splice(0,RP_COL.length,...(ch||O.rp)); return true; }
  window.__kxtCh=function(ch){ if(apply(ch)){ try{ if(['dash','bdash','budget','mine','hub','new'].indexOf(S.tab)>=0) render(); }catch(e){} } };
  try{ const P=window.parent.KXT; if(P){ const t=P.T[P.cur()]; apply((t&&t.ch)||null); } }catch(e){} })();
