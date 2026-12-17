/* Personalización por ventana — lado módulo */
(function(){
var LS='ktmex.wp.v1';
function P(){ try{ return JSON.parse(localStorage.getItem(LS)||'null')||{}; }catch(e){ return {}; } }
window.__wpUid=function(){ try{ return S.profile; }catch(e){ return ''; } };
window.__wpKeyM=function(){ try{ return 'm:'+S.tab+'|'+(S.tab==='bdash'?(BD.only?BD.only.join('+'):'all'):''); }catch(e){ return ''; } };
window.__wpSfx=function(){ try{ return (S.tab==='bdash'&&BD.only)?'@'+BD.only.join('+'):''; }catch(e){ return ''; } };
window.__wpTpl=function(vk,def){ try{ var p=((P()[S.profile]||{})[window.__wpKeyM()])||{}; return ('dk' in p)?p.dk:def; }catch(e){ return def; } };
window.__wpTplSet=function(v){ try{ var a=P(), u=a[S.profile]=a[S.profile]||{}, k=window.__wpKeyM(); u[k]=u[k]||{}; u[k].dk=v||''; localStorage.setItem(LS,JSON.stringify(a)); }catch(e){} };
window.__wpLabelM=function(){ try{ if(S.tab==='bdash'&&BD.only) return BD.only.map(function(k){ try{ return secT(k); }catch(e){ return k; } }).join(' · '); var x=t('nav.'+S.tab); return (x&&x!=='nav.'+S.tab)?x:S.tab; }catch(e){ return ''; } };
})();
