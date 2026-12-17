
(function(){ function fix(){ try{ let ch=0; S.reqs.forEach(r=>{ const q=r.rfq; if(q&&q.stage==='ringi_purchase'&&kxNoBuyRg(r)){ q.stage=nextStage(r,'ringi_purchase'); ch=1; } }); if(ch) save(); }catch(e){} }
  fix(); if(typeof renderRfq==='function'){ const rr=renderRfq; renderRfq=function(){ fix(); return rr.apply(this,arguments); }; } })();
