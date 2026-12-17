
/* Cambio importante del administrador (tipo de cambio): pregunta a quién se difunde */
(function(){ try{ const ar0=applyRates; applyRates=function(mx,jp){ const o0=[FX,JPY_PER_USD]; const r=ar0.apply(this,arguments);
  try{ const n=[FX,JPY_PER_USD], K=window.parent&&window.parent.KXREL; if((n[0]!==o0[0]||n[1]!==o0[1])&&K&&K.isAdmin()) K.adminChange({title:'Tipo de cambio actualizado',body:'1 USD = '+n[0]+' MXN · '+n[1]+' JPY (antes '+o0[0]+' MXN · '+o0[1]+' JPY). Aplica a las conversiones del Benchmark.'}); }catch(e){} return r; }; }catch(e){} })();
