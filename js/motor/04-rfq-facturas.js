/* KTMEX Compras V3.0 · Gráfica de criterios, RFQ de solo lectura para no firmantes, facturas */

/* --- antes runtime-04.js --- */
(function(){var C=2*Math.PI*46,last=0,raf=0;function vals(){var g=function(k){var e=document.querySelector('[data-k="score.'+k+'"]');return Math.max(0,+(e&&e.value)||0)};return [g('price'),g('lead'),g('tech')]}
window.__kxViz=function(first){var box=document.getElementById('kxSv');if(!box)return;var v=vals(),sum=v[0]+v[1]+v[2],segs=box.querySelectorAll('.kx-seg'),t=box.querySelector('.kx-svt'),acc=0,over=sum>100,den=Math.max(sum,100);
var go=function(){for(var i=0;i<3;i++){var len=C*v[i]/den;segs[i].style.strokeDasharray=len+' '+(C-len);segs[i].style.strokeDashoffset=-acc;acc+=len}t.className='kx-svt '+(sum===100?'ok':'warn');
var from=first?0:last,to=sum,t0=performance.now();cancelAnimationFrame(raf);(function st(n){var p=Math.min(1,(n-t0)/900),e=1-Math.pow(1-p,3);t.innerHTML='<b>'+Math.round(from+(to-from)*e)+'%</b>';if(p<1)raf=requestAnimationFrame(st);else last=to})(t0)};
if(first){for(var i=0;i<3;i++){segs[i].style.transition='none';segs[i].style.strokeDasharray='0 '+C;segs[i].style.strokeDashoffset=0}void box.offsetWidth;for(i=0;i<3;i++)segs[i].style.transition='';setTimeout(go,60)}else go()};var mo=new MutationObserver(function(){var b=document.getElementById('kxSv');if(b&&!b.__i){b.__i=1;setTimeout(function(){window.__kxViz(true)},30)}});mo.observe(document.body,{childList:true,subtree:true});})();

;/* --- antes runtime-05.js --- */
(function(){var _r=renderRfqDemo;renderRfqDemo=function(){var x=_r.apply(this,arguments);try{var r=activeReq();if(r&&r.rfq&&r.rfq.stage!=='done'&&!myRoles(r).length){var st=STAGES[SIDX[r.rfq.stage]],nm=[];st.roles.forEach(function(ro){ownersOf(r,ro).forEach(function(o){if(o&&nm.indexOf(o.name)<0)nm.push(o.name)})});
document.querySelectorAll('#main .sig,#main [data-act="signSend"],#main [data-act="autofill"],#main [data-act="changes"]').forEach(function(e){e.remove()});
document.querySelectorAll('#main .kx-r .in[data-k],#main .kx-r input[type=file]').forEach(function(e){e.disabled=true});
document.querySelectorAll('#main [data-act="addTech"],#main [data-kxa="del"],#main .kx-up').forEach(function(e){e.remove()});
var sec=document.querySelector('#main .kx-r .kx-s:last-of-type')||document.querySelector('#main .kx-r');var d=document.createElement('div');d.className='note-banner';d.style.margin='10px 0';
d.innerHTML='<p>'+['Waiting for the signature of ','Pendiente de la firma de ','署名待ち：'][LIDX[S.lang]]+'<b>'+nm.join(' / ').replace(/</g,'&lt;')+'</b>. '+['You do not sign at this stage.','En esta etapa tú no firmas.','この段階では署名不要です。'][LIDX[S.lang]]+'</p>';
var host=document.querySelector('#main .kx-r');if(host)host.insertBefore(d,host.firstChild)}}catch(e){}return x}})();

;/* --- antes runtime-06.js --- */
(function(){
  if(window.__ktFact) return; window.__ktFact=1;
  const L3=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  const X=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const K='ktmex.inv.v1', F={q:'',open:null};
  const all=()=>{ try{ const a=JSON.parse(localStorage.getItem(K)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } };
  const put=a=>{ try{ localStorage.setItem(K,JSON.stringify(a)); }catch(e){} };
  const money2=(n,c)=>(c||'MXN')+' '+Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  function mineReqs(){ const me=profile(), own=(me.roles||[]).includes('req'); return S.reqs.filter(r=>!own||r.requester===me.name); }
  function renderFact(){
    const main=document.getElementById('main'); if(!main) return;
    const reqs=mineReqs(), inv=all(), ids=new Set(reqs.map(r=>r.id)), mineInv=inv.filter(i=>ids.has(i.reqId));
    const q=F.q.trim().toLowerCase();
    const has=id=>mineInv.some(i=>i.reqId===id);
    const nOk=reqs.filter(r=>has(r.id)).length;
    const tot={}; mineInv.forEach(i=>{ tot[i.cur]=(tot[i.cur]||0)+(+i.amount||0); });
    const kp=(l,v,c)=>`<div class="card kpi" style="flex:1;min-width:150px"><div class="lab">${l}</div><div class="val" ${c?`style="color:${c}"`:''}>${v}</div></div>`;
    const rows=reqs.filter(r=>!q||(r.id+' '+(typeof reqName==='function'?reqName(r):'')+' '+r.requester).toLowerCase().includes(q)).map(r=>{
      const L=mineInv.filter(i=>i.reqId===r.id);
      return `<tr><td class="code">${X(r.id)}</td><td><b>${X(typeof reqName==='function'?reqName(r):r.itemName)}</b><div class="hint">${X(r.requester)}</div></td><td class="r">${money(r.gross,r.cur)}</td>
        <td>${L.length?L.map(i=>`<div style="margin-bottom:4px"><span class="pill ok">${L3('Invoice','Factura','請求書')} ${X(i.folio)}</span> <span class="hint">${X(i.supplier)} · ${money2(i.amount,i.cur)} · ${X(i.date)}${i.file?' · 📎 '+X(i.file):''}</span> <button class="btn sm ghost" data-fx="del" data-id="${X(i.id)}" title="${X(L3('Remove','Quitar','削除'))}">✕</button></div>`).join(''):`<span class="pill warn">${L3('No invoice yet','Sin factura','未受領')}</span>`}</td>
        <td><button class="btn sm primary" data-fx="new" data-id="${X(r.id)}">+ ${L3('Register invoice','Registrar factura','請求書登録')}</button></td></tr>`; }).join('');
    main.innerHTML=`<div class="page-h"><div><h2>${L3('Invoices','Facturas','請求書')}</h2><p>${L3('Register and follow the supplier invoices of your requests.','Registra y da seguimiento a las facturas de proveedor de tus solicitudes.','依頼に対する仕入先請求書を登録・管理します。')}</p></div></div>
     <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px">${kp(L3('Requests','Solicitudes','依頼'),reqs.length)}${kp(L3('With invoice','Con factura','請求書あり'),nOk,'#0F9D63')}${kp(L3('Pending invoice','Pendientes de factura','未受領'),reqs.length-nOk,reqs.length-nOk?'#B45309':'')}${kp(L3('Invoiced total','Total facturado','請求合計'),Object.keys(tot).length?Object.keys(tot).map(c=>money2(tot[c],c)).join('<br>'):'—')}</div>
     <div class="card"><div class="card-b"><input class="in" id="fx-q" type="search" placeholder="${X(L3('Search request…','Buscar solicitud…','依頼を検索…'))}" value="${X(F.q)}" style="max-width:380px;margin-bottom:12px">
     ${reqs.length?`<div class="wrapx"><table class="t"><thead><tr><th>REQ</th><th>${L3('Item','Partida','品目')}</th><th class="r">${L3('Amount','Monto','金額')}</th><th>${L3('Invoices','Facturas','請求書')}</th><th></th></tr></thead><tbody id="fx-body">${rows}</tbody></table></div>`:`<div class="empty"><p>${L3('You have no requests yet.','Aún no tienes solicitudes.','依頼がまだありません。')}</p></div>`}</div></div>`;
  }
  function modal(id){
    const r=S.reqs.find(x=>x.id===id); if(!r) return;
    let ov=document.getElementById('fx-ov'); if(ov) ov.remove();
    ov=document.createElement('div'); ov.id='fx-ov'; ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:16px';
    const sup=(typeof SUPPLIERS!=='undefined'?SUPPLIERS:[]).map(s=>`<option value="${X(typeof s==='string'?s:(s.n||s.name||''))}">`).join('');
    const today=new Date().toISOString().slice(0,10);
    ov.innerHTML=`<div style="background:var(--card,#fff);color:var(--ink,#0f172a);border-radius:14px;width:min(520px,100%);padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.3)"><h3 style="margin:0 0 4px">${L3('Register invoice','Registrar factura','請求書登録')}</h3><p class="hint" style="margin:0 0 12px">${X(r.id+' · '+(typeof reqName==='function'?reqName(r):''))}</p>
     <div class="field"><label class="req">${L3('Supplier','Proveedor','仕入先')}</label><input class="in" id="fx-s" list="fx-sl" autocomplete="off"><datalist id="fx-sl">${sup}</datalist></div>
     <div class="row2"><div class="field"><label class="req">${L3('Invoice no. / UUID','No. de factura / UUID','請求書番号')}</label><input class="in" id="fx-f"></div><div class="field"><label class="req">${L3('Date','Fecha','日付')}</label><input class="in" id="fx-d" type="date" value="${today}"></div></div>
     <div class="row2"><div class="field"><label class="req">${L3('Amount','Monto','金額')}</label><input class="in" id="fx-a" type="number" min="0" step="any"></div><div class="field"><label>${L3('Currency','Moneda','通貨')}</label><select class="in" id="fx-c">${['MXN','USD','JPY'].map(c=>`<option ${c===(r.cur||'MXN')?'selected':''}>${c}</option>`).join('')}</select></div></div>
     <div class="field"><label>${L3('PDF / XML (name only)','PDF / XML (solo nombre)','PDF / XML（名称のみ）')}</label><input class="in" id="fx-file" type="file" accept=".pdf,.xml"></div>
     <div class="btn-row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-fx="x">${L3('Cancel','Cancelar','キャンセル')}</button><button class="btn primary" data-fx="save" data-id="${X(id)}">${L3('Save','Guardar','保存')}</button></div></div>`;
    document.body.appendChild(ov);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('[data-fx]'); if(!b){ const ov=document.getElementById('fx-ov'); if(ov&&e.target===ov) ov.remove(); return; }
    const a=b.dataset.fx;
    if(a==='new') modal(b.dataset.id);
    else if(a==='x'){ const ov=document.getElementById('fx-ov'); if(ov) ov.remove(); }
    else if(a==='del'){ put(all().filter(i=>i.id!==b.dataset.id)); renderFact(); }
    else if(a==='save'){
      const g=id=>document.getElementById(id), s=g('fx-s').value.trim(), f=g('fx-f').value.trim(), d=g('fx-d').value, am=+g('fx-a').value;
      ['fx-s','fx-f','fx-d','fx-a'].forEach(i=>g(i).classList.remove('bad'));
      let bad=0; if(!s){ g('fx-s').classList.add('bad'); bad=1; } if(!f){ g('fx-f').classList.add('bad'); bad=1; } if(!d){ g('fx-d').classList.add('bad'); bad=1; } if(!(am>0)){ g('fx-a').classList.add('bad'); bad=1; }
      if(bad){ try{ toast(L3('Complete the required fields.','Completa los campos obligatorios.','必須項目を入力してください。'),true); }catch(x){} return; }
      const fl=g('fx-file').files&&g('fx-file').files[0];
      const a2=all(); a2.push({id:'INV-'+Date.now().toString(36).toUpperCase(),reqId:b.dataset.id,supplier:s,folio:f,date:d,amount:am,cur:g('fx-c').value,file:fl?fl.name:'',by:profile().name,at:new Date().toISOString()}); put(a2);
      g('fx-ov').remove(); try{ toast(L3('Invoice registered','Factura registrada','請求書を登録しました')); }catch(x){} renderFact(); }
  });
  document.addEventListener('input',e=>{ if(e.target&&e.target.id==='fx-q'){ F.q=e.target.value; renderFact(); const q=document.getElementById('fx-q'); if(q){ q.focus(); q.setSelectionRange(F.q.length,F.q.length); } } });
  if(TABS.indexOf('fact')<0) TABS.push('fact');
  KXH.renderFact=renderFact;   /* paso de render */
  const gest=document.querySelector('.tab[data-tab="gest"]')||document.querySelector('.tab[data-tab="mine"]');
  if(gest&&!document.querySelector('.tab[data-tab="fact"]')) gest.insertAdjacentHTML('afterend','<button class="tab" role="tab" data-tab="fact"><span data-i="nav.fact"></span></button>');
  try{ Object.assign(I,{'nav.fact':['Invoices','Facturas','請求書']}); }catch(e){}
  try{ document.querySelectorAll('[data-i="nav.fact"]').forEach(n=>n.textContent=I['nav.fact'][LIDX[S.lang]]); renderHeader(); }catch(e){}
})();
