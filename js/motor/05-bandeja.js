/* KTMEX Compras V3.0 · Bandeja de entrada en 4 columnas */

/* --- antes runtime-07.js --- */
/* ===== Bandeja de entrada de solicitantes: tablero de 4 columnas ===== */
(function(){
  const A=(en,es,ja)=>[en,es,ja][LIDX[S.lang]]||es;
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let SEL=null;
  const phaseOf=r=>{ if(!r.rfq) return null; const k=r.rfq.stage; if(k==='done') return r.rfq.bmEnd?'bm':'done'; const s=STAGES[SIDX[k]]; return s?s.ph:null; };
  const stg=r=>r.rfq?r.rfq.stage:'';
  const BM_SENT=['bm_specialist','bm_manager','bm_srmanager'];
  const isRej=r=>!!(r.release&&r.release.status==='rejected')||!!r.rejected;
  const isAppr=me=>{ try{ const r=me.roles||[]; return !r.includes('req')&&['bmSp','bmMgr','bmSr'].some(x=>r.includes(x)); }catch(e){ return false; } };
  const rowsOf=(col,me)=>[['recv','inbox',['Received','Recibido','受信']]].concat(col.rows);
  const isBuyer=me=>{ try{ if(me&&me.admin) return true; const r=me.roles||[]; return !r.includes('req')&&['pur','bmStaff','bmSp','bmMgr','bmSr','rgPurchase'].some(x=>r.includes(x)); }catch(e){ return false; } };
  const sets0=me=>{
    if(isBuyer(me)){ const all=S.reqs.slice(), R=all.filter(r=>r.rfq), ph=r=>phaseOf(r);
      return {
        q:{ draft:[], sent:all, inv:[], status:all },
        rfq:{ draft:R.filter(r=>stg(r)==='purchasing'&&!isRej(r)), sent:R.filter(r=>ph(r)==='rfq'&&stg(r)!=='purchasing'&&!isRej(r)), appr:R.filter(r=>['bm','ringi','done'].indexOf(ph(r))>=0), rej:all.filter(isRej), status:R },
        bm:{ recv:R.filter(r=>{ try{ return BM_SENT.indexOf(stg(r))>=0&&myRoles(r).length>0; }catch(e){ return false; } }), draft:R.filter(r=>stg(r)==='bm_staff'), sent:R.filter(r=>BM_SENT.indexOf(stg(r))>=0||r.rfq.bmEnd), appr:R.filter(r=>['ringi','done'].indexOf(ph(r))>=0||!!r.rfq.bmEnd), status:R.filter(r=>['bm','ringi','done'].indexOf(ph(r))>=0) },
        ringi:{ draft:R.filter(r=>stg(r)==='ringi_purchase'||(signAll(me)&&r.rfq.bmEnd&&!r.rfq.ringiGo)), sent:R.filter(r=>ph(r)==='ringi'&&stg(r)!=='ringi_purchase'), rej:all.filter(r=>r.rejected), appr:R.filter(r=>ph(r)==='done'), status:R.filter(r=>['ringi','done'].indexOf(ph(r))>=0) } }; }
    const mine=S.reqs.filter(r=>r.requester===me.name), R=mine.filter(r=>r.rfq), ph=r=>phaseOf(r);
    return {
      q:{ draft:[], sent:mine, inv:[], status:mine },
      rfq:{ draft:R.filter(r=>stg(r)==='requester'&&!isRej(r)), sent:R.filter(r=>ph(r)==='rfq'&&stg(r)!=='requester'&&!isRej(r)), appr:R.filter(r=>['bm','ringi','done'].indexOf(ph(r))>=0), rej:mine.filter(isRej), status:R },
      bm:{ draft:R.filter(r=>stg(r)==='bm_staff'&&r.rfq.bmDraft), sent:R.filter(r=>BM_SENT.indexOf(stg(r))>=0||r.rfq.bmEnd), appr:R.filter(r=>['ringi','done'].indexOf(ph(r))>=0||!!r.rfq.bmEnd), status:R.filter(r=>['bm','ringi','done'].indexOf(ph(r))>=0) },
      ringi:{ draft:R.filter(r=>stg(r)==='ringi_pic'||(r.rfq.bmEnd&&!r.rfq.ringiGo)), sent:R.filter(r=>ph(r)==='ringi'&&stg(r)!=='ringi_pic'), rej:mine.filter(r=>r.rejected), appr:R.filter(r=>ph(r)==='done'), status:R.filter(r=>['ringi','done'].indexOf(ph(r))>=0) }
    };
  };
  const RECV_AUTH=['requester','purchasing','bm_staff','ringi_pic','ringi_purchase'];
  const signAll=me=>!!(me&&me.admin&&window.CMP&&CMP.signAll&&me.user===CMP.me.username);
  const sets=me=>{ const D=sets0(me), all=isBuyer(me)?S.reqs.slice():S.reqs.slice(), sa=signAll(me), mine=r=>{ try{ return !!r.rfq&&(sa||RECV_AUTH.indexOf(r.rfq.stage)<0)&&r.rfq.stage!=='done'&&myRoles(r).length>0; }catch(e){ return false; } };   /* V4.0.2: el ADMIN (pruebas) ve en Recibido todo lo que puede firmar */
    const ph=r=>{ try{ return phaseOf(r); }catch(e){ return ''; } };
    D.q.recv=all.filter(mine); D.rfq.recv=all.filter(r=>mine(r)&&ph(r)==='rfq'); D.ringi.recv=all.filter(r=>mine(r)&&ph(r)==='ringi');
    if(!D.bm.recv) D.bm.recv=all.filter(r=>mine(r)&&ph(r)==='bm');
    try{ if(buyerNow(me)) D.q.recv=recvQ(); }catch(e){}
    try{ D.q.apr=inboxFor(me).filter(x=>x.type==='release').map(x=>x.r); }catch(e){ D.q.apr=[]; }   /* V4.0.2: aprobaciones del gerente del área */
    return D; };

  /* ===== Comprador · Solicitudes de cotización -1K recibidas: departamento → lista → detalle + anexar cotizaciones ===== */
  const buyerNow=me=>{ try{ if(isBuyer(me)) return true; const P=window.parent; return !!(P&&P!==window&&P.ktBuyerNow_&&P.ktBuyerNow_()); }catch(e){ return false; } };
  const recvQ=()=>S.reqs.filter(r=>!r.rfq&&!isRej(r)&&!(r.release&&r.release.status==='pending'));   /* V4.0.2: a Compras llega después de la aprobación del gerente */
  const BQ={dept:null,id:null};
  const bqIsView=me=>!!(SEL&&SEL.c==='q'&&SEL.k==='recv'&&buyerNow(me));
  const deptNm=c=>{ try{ const d=DEPTS.find(x=>x.code===c); return d?d.name:(c||'—'); }catch(e){ return c||'—'; } };
  const bqPhoto=r=>{ try{ const ks=r.photoKeys||[]; for(let i=0;i<ks.length;i++){ if(PHOTOS[ks[i]]) return PHOTOS[ks[i]]; } const k='bq'+r.id; if(!PHOTOS[k]) PHOTOS[k]=makeSamplePhoto(String(r.itemName||r.id).slice(0,26)); return PHOTOS[k]; }catch(e){ return ''; } };
  const kb=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
  const BQCSS='<style>.bq-wrap{position:fixed;z-index:2147483000;left:138px;right:0;top:0;bottom:0;background:#F4F6FB;opacity:1;padding:8px 14px 12px 0;display:flex;flex-direction:column}.bq-wrap>.btn{align-self:flex-start;margin:0 0 8px}.bq{display:flex;gap:14px;align-items:stretch;flex:1;min-height:0}.bq-side{flex:0 0 268px;background:linear-gradient(160deg,#4C86F5,#2F6FED);border-radius:28px;color:#fff;padding:22px 16px;display:flex;flex-direction:column;box-shadow:0 14px 34px rgba(47,111,237,.28);overflow:hidden}.bq-side h3{margin:0 8px 2px;font-size:17px;font-weight:700;color:#fff}.bq-side .sub{margin:0 8px 14px;font-size:12px;opacity:.85;border-bottom:1px solid rgba(255,255,255,.35);padding-bottom:14px}.bq-dl{flex:1;overflow:auto;display:flex;flex-direction:column;gap:6px}.bq-d{display:flex;align-items:center;gap:10px;border:0;background:transparent;color:#fff;font:600 14px inherit;font-family:inherit;text-align:left;padding:12px 14px;border-radius:999px;cursor:pointer;transition:.15s}.bq-d:hover{background:rgba(255,255,255,.16)}.bq-d.on{background:#fff;color:#2F6FED;box-shadow:0 4px 12px rgba(0,0,0,.12)}.bq-d i{flex:0 0 auto;width:26px;height:26px;border-radius:9px;background:rgba(255,255,255,.22);display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800}.bq-d.on i{background:#E3ECFD}.bq-d span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bq-d b{font-size:12px;background:rgba(255,255,255,.28);border-radius:999px;padding:2px 9px}.bq-d.on b{background:#2F6FED;color:#fff}.bq-lst{flex:0 0 330px;background:var(--card,#fff);border:1px solid var(--border,#E2E8F0);border-radius:28px;padding:18px 14px;box-shadow:0 10px 28px rgba(15,23,42,.07);display:flex;flex-direction:column;overflow:hidden;animation:bqin .22s ease}@keyframes bqin{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}.bq-lst h4{margin:0 8px 12px;font-size:15px}.bq-lst h4 small{display:block;font-weight:500;color:#6b7a90;font-size:12px;margin-top:2px}.bq-ll{flex:1;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:2px}.bq-r{display:flex;gap:12px;align-items:center;border:1.5px solid transparent;background:#F1F5FD;border-radius:18px;padding:10px;cursor:pointer;text-align:left;font-family:inherit;color:inherit;transition:.15s}.bq-r:hover{border-color:#BFD2FA}.bq-r.on{background:#fff;border-color:#2F6FED;box-shadow:0 6px 16px rgba(47,111,237,.25)}.bq-r img{width:58px;height:58px;border-radius:14px;object-fit:cover;flex:0 0 auto}.bq-r div{min-width:0;flex:1}.bq-r b{display:block;font-size:13px;line-height:1.25;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.bq-r small{display:block;color:#6b7a90;font-size:11.5px;margin-top:3px}.bq-tag{display:inline-block;font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 8px;margin-top:4px;background:#FFF1D6;color:#9A6200}.bq-tag.ok{background:#DDF3E6;color:#15803D}.bq-det{flex:1;min-width:0;background:var(--card,#fff);border:1px solid var(--border,#E2E8F0);border-radius:28px;box-shadow:0 10px 28px rgba(15,23,42,.07);overflow:auto;padding:18px}.bq-hero{position:relative;border-radius:24px;overflow:hidden;height:min(30vh,280px);background:#0f3d4f}.bq-hero img{width:100%;height:100%;object-fit:cover;display:block}.bq-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 38%,rgba(0,0,0,.72))}.bq-ht{position:absolute;left:22px;right:22px;bottom:18px;z-index:1;color:#fff}.bq-ht h2{margin:0 0 4px;font-size:24px;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.4)}.bq-ht span{font-size:13px;opacity:.92}.bq-ch{position:absolute;z-index:1;top:14px;left:16px;background:rgba(255,255,255,.92);color:#1F4FB8;font-weight:700;font-size:12px;border-radius:999px;padding:4px 12px}.bq-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin:16px 0}.bq-f{background:#F1F5FD;border-radius:16px;padding:11px 14px}.bq-f.w{grid-column:1/-1}.bq-f small{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#6b7a90;margin-bottom:3px}.bq-f b{font-size:14px;font-weight:600;white-space:pre-wrap;word-break:break-word}.bq-q{border:2px dashed #9DB9F5;border-radius:22px;padding:16px;background:#F6F9FF}.bq-q h4{margin:0 0 10px;font-size:15px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.bq-up{display:inline-flex;align-items:center;gap:8px;background:#2F6FED;color:#fff;border-radius:999px;padding:9px 18px;font-weight:700;font-size:13px;cursor:pointer}.bq-up:hover{background:#2559c9}.bq-fl{display:flex;flex-direction:column;gap:8px;margin-top:10px}.bq-fi{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #D6E2FA;border-radius:14px;padding:9px 12px}.bq-fi a{flex:1;min-width:0;font-weight:600;font-size:13px;color:#1F4FB8;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bq-fi small{color:#6b7a90}.bq-fi button{border:0;background:#FDE8E8;color:#B42318;border-radius:999px;width:26px;height:26px;cursor:pointer;font-weight:800}.bq-ph{height:100%;display:grid;place-items:center;text-align:center;color:#6b7a90;padding:30px}.bq-done{margin-top:12px;display:flex;gap:10px;justify-content:flex-end}@media(max-width:1100px){.bq{flex-wrap:wrap;overflow:auto}.bq-side,.bq-lst{flex:1 1 100%;max-height:300px}.bq-det{flex:1 1 100%}}</style>';
  function bqView(me){
    const L3=(en,es,ja)=>A(en,es,ja), items=recvQ(), depts=[...new Set(items.map(r=>r.dept||'—'))].sort((a,b)=>deptNm(a).localeCompare(deptNm(b)));
    if(BQ.dept&&!depts.includes(BQ.dept)){ BQ.dept=null; BQ.id=null; }
    const side=`<aside class="bq-side"><h3>${E(L3('Quotation requests -1K','Solicitudes de cotización -1K','見積依頼 -1K'))}</h3><p class="sub">${E(L3('Received · by requesting department','Recibidas · por departamento solicitante','受信・依頼部署別'))}</p><div class="bq-dl">${depts.length?depts.map(d=>{ const n=items.filter(r=>(r.dept||'—')===d).length; return `<button type="button" class="bq-d${BQ.dept===d?' on':''}" data-bqd="${E(d)}"><i>${E(String(d).slice(0,2))}</i><span>${E(deptNm(d))}</span><b>${n}</b></button>`; }).join(''):`<p style="padding:10px 12px;opacity:.9">${E(L3('Nothing received yet.','Aún no hay solicitudes recibidas.','まだ受信はありません。'))}</p>`}</div></aside>`;
    let lst='';
    if(BQ.dept){ const arr=items.filter(r=>(r.dept||'—')===BQ.dept);
      lst=`<section class="bq-lst"><h4>${E(deptNm(BQ.dept))}<small>${arr.length} ${E(L3('requests','solicitudes','件'))}</small></h4><div class="bq-ll">${arr.map(r=>{ const nq=((r.bq&&r.bq.files)||[]).length, dn=r.bq&&r.bq.status==='quoted';
        return `<button type="button" class="bq-r${BQ.id===r.id?' on':''}" data-bqr="${E(r.id)}"><img src="${bqPhoto(r)}" alt=""><div><b>${E(reqName(r))}</b><small>${E(r.id)} · ${E(money(r.gross,r.cur))}</small><span class="bq-tag${dn?' ok':''}">${dn?E(L3('Quoted','Cotizada','見積済')):nq?E(nq+' '+L3('quote(s) attached','cotización(es) anexa(s)','見積添付')):E(L3('Pending quote','Por cotizar','見積待ち'))}</span></div></button>`; }).join('')}</div></section>`; }
    let det=`<section class="bq-det"><div class="bq-ph"><div><div style="font-size:42px;margin-bottom:8px">${BQ.dept?'📋':'🏢'}</div><b>${E(BQ.dept?L3('Pick a request to see its details','Elige una solicitud para ver su detalle','依頼を選択してください'):L3('Pick a department','Elige un departamento','部署を選択してください'))}</b></div></div></section>`;
    const r=BQ.id&&items.find(x=>x.id===BQ.id);
    if(r){ r.bq=r.bq||{files:[],status:'recv'}; let bl=r.budgetId||''; try{ bl=comboLabel(BY_ID[r.budgetId])||bl; }catch(e){}
      const F=(l,v,w)=>`<div class="bq-f${w?' w':''}"><small>${E(l)}</small><b>${E(v==null||v===''?'—':v)}</b></div>`;
      const fl=r.bq.files.map((x,i)=>`<div class="bq-fi"><span>📎</span><a href="${E(x.data||'#')}" download="${E(x.name)}">${E(x.name)}</a><small>${E(kb(x.size||0))} · ${E(fdate(x.at))}</small><button type="button" data-bqrm="${i}" title="${E(L3('Remove','Quitar','削除'))}">×</button></div>`).join('');
      det=`<section class="bq-det"><div class="bq-hero"><img src="${bqPhoto(r)}" alt=""><span class="bq-ch">${E(deptNm(r.dept))}</span><div class="bq-ht"><h2>${E(reqName(r))}</h2><span>${E(r.id)} · ${E(r.requester)} · ${E(money(r.gross,r.cur))}</span></div></div>
      <div class="bq-g">${F(t('f.reqDate'),fdate(r.created))}${F(t('f.requester'),r.requester)}${F(t('f.dept'),r.dept+' · '+deptNm(r.dept))}${F(t('f.budget'),bl)}${F(L3('Type','Tipo','種別'),r.kind==='svc'?L3('Service','Servicio','サービス'):L3('Product','Producto','製品'))}${F(t('f.qty'),r.qty+' '+(r.unit||''))}${F(t('f.receipt'),r.receipt)}${F(t('f.unitPrice'),money(r.price,r.cur))}${F(t('f.total'),money(r.gross,r.cur))}${F(t('f.desc'),r.desc,1)}${F(t('f.purpose'),r.purpose,1)}${F(t('f.photos'),(r.photos||[]).join(', '),1)}</div>
      <div class="bq-q"><h4>${E(L3('Supplier quotes','Cotizaciones del comprador','購買の見積書'))}<label class="bq-up">＋ ${E(L3('Attach quote','Anexar cotización','見積を添付'))}<input type="file" id="bq-file" multiple accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.png,.jpg,.jpeg" hidden></label></h4>${fl?`<div class="bq-fl">${fl}</div>`:`<small style="color:#6b7a90">${E(L3('No quotes attached yet.','Aún no hay cotizaciones anexas.','見積はまだありません。'))}</small>`}<div class="bq-done">${r.bq.status==='quoted'?`<button type="button" class="btn btn-ghost" data-bqdone="0">${E(L3('Reopen','Reabrir','再開'))}</button>`:`<button type="button" class="btn" data-bqdone="1"${r.bq.files.length?'':' disabled'}>✓ ${E(L3('Mark as quoted','Marcar como cotizada','見積済みにする'))}</button>`}</div></div></section>`; }
    return BQCSS+`<div class="bq-wrap"><button type="button" class="btn btn-ghost btn-sm" data-kxback>← ${E(A('Back to inbox','Volver a la bandeja','受信トレイに戻る'))}</button><div class="bq">${side}${lst}${det}</div></div>`;
  }
  document.addEventListener('click',e=>{ const g=e.target.closest&&e.target.closest.bind(e.target); if(!g) return; let h;
    if((h=g('[data-bqd]'))){ BQ.dept=h.dataset.bqd; BQ.id=null; renderInbox(); return; }
    if((h=g('[data-bqr]'))){ BQ.id=h.dataset.bqr; renderInbox(); return; }
    if((h=g('[data-bqrm]'))){ const r=S.reqs.find(x=>x.id===BQ.id); if(r&&r.bq){ r.bq.files.splice(+h.dataset.bqrm,1); if(!r.bq.files.length) r.bq.status='recv'; save(); renderInbox(); } return; }
    if((h=g('[data-bqdone]'))){ const r=S.reqs.find(x=>x.id===BQ.id); if(r&&r.bq){ r.bq.status=h.dataset.bqdone==='1'?'quoted':'recv'; r.bq.by=profile().name; r.bq.at=nowISO(); save(); renderInbox(); } return; }
  },true);
  document.addEventListener('change',e=>{ const inp=e.target; if(!inp||inp.id!=='bq-file') return; const r=S.reqs.find(x=>x.id===BQ.id); if(!r) return; r.bq=r.bq||{files:[],status:'recv'}; const me=profile();
    const fs=[...inp.files]; let left=fs.length; if(!left) return;
    fs.forEach(fl=>{ if(fl.size>5*1048576){ try{ toast(A('Max 5 MB per file','Máx. 5 MB por archivo','最大5MB'),true); }catch(_){} if(!--left){ renderInbox(); } return; }
      const rd=new FileReader(); rd.onload=()=>{ r.bq.files.push({name:fl.name,size:fl.size,at:nowISO(),by:me.name,data:String(rd.result)}); if(!--left){ save(); renderInbox(); } }; rd.onerror=()=>{ if(!--left) renderInbox(); }; rd.readAsDataURL(fl); }); });
  const ICON={
    pencil:'<path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="M13 7l4 4"/>',
    send:'<path d="M3 11l18-8-8 18-2-8-8-2z"/>',
    receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',
    ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    no:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    inbox:'<path d="M3 13l3-8h12l3 8v6H3v-6z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>'
  };
  const COLS=[
    {c:'q',n:1,color:'#2F6FED',title:['Quotation requests','Solicitudes de cotización','見積依頼'],rows:[['apr','ok',['To approve','Por aprobar','承認待ち']],['draft','pencil',['Drafts','Borradores','下書き']],['sent','send',['Sent','Enviadas','送信済']],['inv','receipt',['Invoices','Facturas','請求書']],['status','pulse',['Status','Estatus','状況']]]},
    {c:'rfq',n:2,color:'#7C4DDB',title:['Request for Quotation (RFQ)','Request for Quotation (RFQ)','RFQ'],rows:[['draft','pencil',['Draft','Borrador','下書き']],['sent','send',['Sent','Enviado','送信済']],['appr','ok',['Approved','Aprobado','承認済']],['rej','no',['Rejected','Rechazado','却下']],['status','pulse',['Status','Estatus','状況']]]},
    {c:'bm',n:3,color:'#14A38B',title:['Benchmark','Benchmark','ベンチマーク'],rows:[['draft','pencil',['Draft','Borrador','下書き']],['sent','send',['Sent','Enviado','送信済']],['appr','ok',['Approved','Aprobado','承認済']],['status','pulse',['Status','Estatus','状況']]]},
    {c:'ringi',n:4,color:'#E8591A',title:['RINGI','RINGI','稟議'],rows:[['draft','pencil',['Draft','Borrador','下書き']],['sent','send',['Sent','Enviado','送信済']],['rej','no',['Rejected','Rechazado','却下']],['appr','ok',['Approved','Aprobado','承認済']],['status','pulse',['Status','Estatus','状況']]]}
  ];
  const L=a=>a[LIDX[S.lang]]||a[1];
  /* ---- Accesos y niveles (matriz de permisos del portal): qué columnas y filas ve cada persona ---- */
  const MODOF={q:'sol',rfq:'rfq',bm:'rfq',ringi:'rfq'};
  const accHas=(mod,lv)=>{ try{ const P=window.parent&&window.parent!==window?window.parent:window; return P.ktAccHas_?!!P.ktAccHas_(mod,lv):true; }catch(e){ return true; } };
  const colOk=c=>accHas(MODOF[c]||'rfq')||accHas('band');
  const rowOk=(c,k)=>{ if(k!=='draft'&&k!=='inv') return true; const m=MODOF[c]||'rfq', lv=['N1','N2','N3','N0'].filter(l=>accHas(m,l)); return !lv.length||lv.indexOf('N2')>=0||lv.indexOf('N3')>=0; };
  /* ---- Semáforo de antigüedad: azul (reciente), amarillo (retraso), rojo (urgente) ---- */
  const AGE_Y=2, AGE_R=5;
  function ageDays(r){ try{ const q=r.rfq; if(q&&q.stage==='done') return 0; const c=[r.created]; if(q){ (q.log||[]).forEach(l=>c.push(l.date)); Object.keys(q.sigs||{}).forEach(k=>{ const s=q.sigs[k]; if(s&&s.at) c.push(s.at); }); }
    const t=c.map(x=>Date.parse(x)).filter(x=>x>0).sort((a,b)=>b-a)[0]; return t?Math.max(0,(Date.now()-t)/864e5):0; }catch(e){ return 0; } }
  function sev(k,items){ if(['appr','rej','inv'].indexOf(k)>=0) return 0; let w=0; items.forEach(r=>{ const a=ageDays(r); w=Math.max(w,a>=AGE_R?2:a>=AGE_Y?1:0); }); return w; }
  const SEVC=['blue','amber','red'];
  function board(me){
    const D=sets(me);
    const cols=COLS.filter(col=>colOk(col.c)).map(col=>{
      const rows=rowsOf(col,me).filter(rw=>rowOk(col.c,rw[0])).map(([k,ic,lab])=>{
        const its=(D[col.c][k]||[]), n=its.length, sv=SEVC[sev(k,its)], on=SEL&&SEL.c===col.c&&SEL.k===k;
        return `<button type="button" class="kxb-row${on?' on':''}" data-kxb="${col.c}:${k}" style="--kc:${col.color}"><span class="kxb-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[ic]}</svg></span><b>${E(L(lab))}</b>${n?`<span class="kxb-n ${sv}" title="${E(sv==='red'?A('Urgent','Urgente','緊急'):sv==='amber'?A('Delayed','Con retraso','遅延'):A('On time','En tiempo','期限内'))}">${n}</span>`:''}<svg class="kxb-ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`; }).join('');
      return `<section class="kxb-col"><header style="background:${col.color}"><span class="kxb-num">${col.n}</span>${E(L(col.title))}</header><div class="kxb-rows">${rows}</div></section>`;
    }).join('');
    return `<style>.kxb{margin:0 0 18px}.kxb-bar{display:flex;justify-content:space-between;align-items:center;background:#17345F;color:#fff;padding:12px 18px;border-radius:12px 12px 0 0;font-weight:700}.kxb-bar span:last-child{font-weight:600;opacity:.85}.kxb-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;background:var(--card,#fff);border:1px solid var(--border,#E2E8F0);border-top:0;border-radius:0 0 12px 12px;padding:14px}@media(max-width:1000px){.kxb-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.kxb-grid{grid-template-columns:1fr}}.kxb-col header{display:flex;align-items:center;gap:9px;color:#fff;font-weight:700;font-size:13.5px;padding:10px 12px;border-radius:10px 10px 0 0}.kxb-num{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#fff;color:#17345F;font-size:12px;font-weight:800;flex:none}.kxb-rows{display:flex;flex-direction:column;gap:8px;padding:10px 0 0}.kxb-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:var(--card,#fff);border:1px solid var(--border,#E2E8F0);border-radius:10px;padding:10px 12px;cursor:pointer;color:var(--ink,#0f172a);font:inherit;box-shadow:0 1px 2px rgba(0,0,0,.04)}.kxb-row:hover,.kxb-row.on{border-color:var(--kc);box-shadow:0 0 0 2px color-mix(in srgb,var(--kc) 22%,transparent)}.kxb-ic{display:grid;place-items:center;width:32px;height:32px;border-radius:8px;background:color-mix(in srgb,var(--kc) 14%,#fff);color:var(--kc);flex:none}.kxb-ic svg{width:18px;height:18px}.kxb-row b{flex:1;font-size:13.5px}.kxb-n{display:inline-grid;place-items:center;min-width:26px;height:26px;box-sizing:border-box;border-radius:999px;font-size:12.5px;font-weight:800;padding:0 7px;color:#fff;background:#2F6FED;font-variant-numeric:tabular-nums}.kxb-n.amber{background:#F5B800;color:#111}.kxb-n.red{background:#E5352B;color:#fff}.kxb-ch{width:16px;height:16px;opacity:.5;flex:none}</style><div class="kxb"><div class="kxb-bar"><span>${E(A('Inbox','Bandeja de entrada','受信トレイ'))}</span><span>${E(A('Purchasing system','Sistema de compras','購買システム'))}</span></div><div class="kxb-grid">${cols}</div><div id="kxb-list"></div></div>`;
  }
  /* ---- Estatus: número de documento + estado del aprobador + avance ---- */
  const AUTHOR=['requester','purchasing','bm_staff','ringi_pic','ringi_purchase'];
  const PHASE={rfq:'rfq',bm:'bm',ringi:'ringi'};
  const nm=r=>{ try{ return pendingRoles(r).map(ro=>{ const o=ownerOf(r,ro); return o?o.name:''; }).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(', ')||'—'; }catch(e){ return '—'; } };
  function docState(r,c){
    const q=r.rfq, ph=PHASE[c];
    if(!q||!ph){ const rl=r.release||{}, who=(rl.by)||(()=>{ try{ const o=ownerOf(r,'relMgr'); return o?o.name:'—'; }catch(e){ return '—'; } })();
      if(rl.status==='rejected') return {k:'changes',n:who,pct:30,num:r.id};
      if(rl.status==='approved'||r.d365Req) return {k:'approved',n:who,pct:100,num:r.id};
      if(rl.status==='pending') return {k:'received',n:who,pct:45,num:r.id};
      return {k:'received',n:A('Purchasing','Compras','購買'),pct:15,num:r.id}; }
    const st=STAGES.filter(s=>s.ph===ph), roles=st.flatMap(s=>s.roles), signed=roles.filter(x=>q.sigs&&q.sigs[x]), last=st.length?SIDX[st[st.length-1].k]:0, cur=SIDX[q.stage], first=st.length?SIDX[st[0].k]:0;
    const num=(q.rfqNo||r.id)+(ph==='ringi'?' · RINGI':'');
    const sg=signed.map(x=>q.sigs[x]).filter(Boolean).sort((a,b)=>String(a.at).localeCompare(String(b.at))), lastSig=sg.length?sg[sg.length-1]:null;
    if(q.stage==='done'||cur>last) return {k:'approved',n:lastSig?lastSig.name:(()=>{ try{ const o=ownerOf(r,roles[roles.length-1]); return o?o.name:'—'; }catch(e){ return '—'; } })(),pct:100,num};
    if(cur<first) return {k:'received',n:'—',pct:0,num,wait:true};
    const pct=Math.round(100*signed.length/Math.max(1,roles.length)), lg=q.log&&q.log.length?q.log[q.log.length-1]:null;
    if(lg&&lg.to===q.stage&&AUTHOR.indexOf(q.stage)<0===false&&false) return null;
    if(lg&&lg.to===q.stage) return {k:'changes',n:lg.name,pct,num};
    if(AUTHOR.indexOf(q.stage)>=0) return {k:'author',n:nm(r),pct,num};
    const o=q.opened; if(o&&o.stage===q.stage&&Date.now()-o.at<150000) return {k:'reviewing',n:o.by,pct,num};
    return {k:'received',n:nm(r),pct,num}; }
  const SX={received:{c:'blue',t:['Received by approver {n}','Recibido por aprobador {n}','承認者 {n} が受領']},reviewing:{c:'purple',t:['Being reviewed right now by {n}','Revisando en este momento por {n}','{n} が現在レビュー中']},changes:{c:'orange',t:['Approver {n} requested changes','El aprobador {n} solicitó cambios','承認者 {n} が修正を依頼']},approved:{c:'green',t:['Approver {n} approved the document','El aprobador {n} aprobó el documento','承認者 {n} が文書を承認']},author:{c:'blue',t:['Being prepared by {n}','En elaboración por {n}','{n} が作成中']}};
  const KXS=new Set();
  function kxsWho(r,col){ const q=r.rfq, ph=PHASE[col.c]; let rows=[];
    try{
      if(q&&ph){ const roles=STAGES.filter(s=>s.ph===ph&&!(typeof stageSkipped==='function'&&stageSkipped(r,s))).flatMap(s=>s.roles).filter((x,i,a)=>a.indexOf(x)===i);
        rows=roles.map(ro=>{ const sg=q.sigs&&q.sigs[ro]; let n=sg&&sg.name||''; if(!n){ try{ const o=ownerOf(r,ro); n=o?o.name:''; }catch(e){} } return {role:roleL(ro),name:n||'—',ok:!!sg,at:sg?(sg.date||sg.at||''):''}; });
      } else { const rl=r.release||{}, ok=rl.status==='approved'||!!r.d365Req; let n=rl.by||''; if(!n){ try{ const o=ownerOf(r,'relMgr'); n=o?o.name:''; }catch(e){} }
        rows=[{role:A('Release approver','Aprobador de liberación','リリース承認者'),name:n||'—',ok:ok,at:rl.at||rl.date||''}]; }
    }catch(e){}
    const done=rows.filter(x=>x.ok), pend=rows.filter(x=>!x.ok);
    const li=x=>`<li class="${x.ok?'ok':'no'}"><i>${x.ok?'✓':'…'}</i><span><b>${E(x.name)}</b><small>${E(x.role)}${x.ok&&x.at?' · '+E(fdate(x.at)):''}</small></span></li>`;
    const opn=(q&&ph)?`<div style="margin:12px 0 4px"><button type="button" class="btn sm" data-apv="${E(ph)}|${E(r.id)}">${E(A('Open document','Abrir documento','文書を開く'))} ›</button></div>`:'';
    return `<div class="kxs-d" data-kxsd="${E(r.id)}"${KXS.has(r.id)?'':' hidden'}><h5>${E(A('Already approved','Ya aprobaron','承認済み'))} · ${done.length}/${rows.length}</h5>${done.length?`<ul>${done.map(li).join('')}</ul>`:`<p>${E(A('Nobody has approved yet.','Aún nadie ha aprobado.','まだ承認者はいません。'))}</p>`}${pend.length?`<h5 class="p">${E(A('Pending','Pendientes','未承認'))}</h5><ul>${pend.map(li).join('')}</ul>`:''}${opn}</div>`; }
  function statusHTML(me,items,col,title){
    const rows=items.map(r=>{ const s=docState(r,col.c); if(!s) return ''; const x=SX[s.k]||SX.received, txt=s.wait?A('Not started yet','Aún no inicia','未開始'):L(x.t).replace('{n}',s.n);
      const pct=Math.max(0,Math.min(100,s.pct)), nmReq=(()=>{ try{ return reqName(r); }catch(e){ return r.id; } })();
      const knob=x.c==='orange'?`<span class="kxs-in">${pct}%</span>`:`<span class="kxs-k"></span>`, pin=(x.c==='blue'||x.c==='purple')?`<span class="kxs-p">${pct}</span>`:'';
      return `<div class="kxs-w"><button type="button" class="li kxs" data-kxs="${E(r.id)}" aria-expanded="${KXS.has(r.id)}"><div class="kxs-h"><span class="kxs-n">${E(s.num)}</span><span class="kxs-r">${E(nmReq)}</span></div><div class="kxs-s ${x.c}"><i></i>${E(txt)}</div><div class="kxs-t ${x.c}"><span class="kxs-f" style="width:${pct}%">${x.c==='orange'?knob:''}</span>${x.c!=='orange'?`<span class="kxs-m" style="left:${pct}%">${pin}${knob}</span>`:''}</div></button>${kxsWho(r,col)}</div>`; }).join('');
    return `<style>.kxs-w{border:1px solid var(--border,#E2E8F0);border-radius:12px;margin:0 0 10px;background:var(--card,#fff);overflow:hidden}.kxs-w .kxs{border:0!important;background:transparent!important}.kxs-d{padding:4px 18px 14px;border-top:1px dashed var(--border,#E2E8F0)}.kxs-d h5{margin:12px 0 6px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#64748b)}.kxs-d h5.p{margin-top:14px}.kxs-d ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}.kxs-d li{display:flex;gap:10px;align-items:center}.kxs-d li i{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800;color:#fff;background:#1fb46c}.kxs-d li.no i{background:#cbd5e1;color:#475569}.kxs-d li span{display:flex;flex-direction:column;line-height:1.25}.kxs-d li b{font-size:13.5px}.kxs-d li small{color:var(--muted,#64748b);font-size:12px}.kxs-d li.no b{font-weight:600;color:var(--muted,#64748b)}.kxs-d p{margin:4px 0;color:var(--muted,#64748b);font-size:13px}.kxs[aria-expanded=true]{padding-bottom:10px!important}.kxs{display:block!important;text-align:left;width:100%;padding:14px 16px!important}.kxs-h{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.kxs-n{font:700 14px var(--mono,ui-monospace,monospace);color:var(--ink,#0f172a)}.kxs-r{color:var(--muted,#64748b);font-size:12.5px}.kxs-s{display:flex;align-items:center;gap:8px;margin:8px 0 18px;font-weight:600;font-size:13.5px}.kxs-s i{width:9px;height:9px;border-radius:50%;flex:none}.kxs-s.blue i{background:#2f6fed}.kxs-s.purple i{background:#8b2fd0}.kxs-s.orange i{background:#f0702a}.kxs-s.green i{background:#1fb46c}
.kxs-t{position:relative;height:14px;border-radius:999px;background:#e6e7ea;box-shadow:inset 0 1px 3px rgba(0,0,0,.16);margin:22px 8px 6px 0}.kxs-f{position:absolute;left:0;top:0;bottom:0;border-radius:999px;min-width:14px;display:block}.kxs-t.blue .kxs-f{background:linear-gradient(#69adff,#2f6fed)}.kxs-t.purple .kxs-f{background:linear-gradient(#a14cf0,#7a1fc0)}.kxs-t.green .kxs-f{background:linear-gradient(#45d38b,#14a05a)}.kxs-t.orange .kxs-f{background:linear-gradient(#f6a54f,#e4452a);display:flex;align-items:center;justify-content:flex-end;padding-right:10px}.kxs-in{color:#fff;font-weight:700;font-size:11px}
.kxs-m{position:absolute;top:50%;width:0;height:0}.kxs-k{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);border:4px solid #2f6fed;box-sizing:border-box}.kxs-t.purple .kxs-k{border-color:#8b2fd0}.kxs-t.green .kxs-k{border-color:#1fb46c}.kxs-p{position:absolute;left:-16px;top:-46px;width:32px;height:30px;border-radius:15px 15px 15px 15px;background:#2f6fed;color:#fff;display:grid;place-items:center;font:700 12px system-ui,sans-serif}.kxs-p:after{content:"";position:absolute;left:11px;bottom:-6px;border:5px solid transparent;border-top:7px solid #2f6fed;border-bottom:0}.kxs-t.purple .kxs-p{background:#8b2fd0}.kxs-t.purple .kxs-p:after{border-top-color:#8b2fd0}</style>
    <div class="card card-b" style="margin-top:14px"><div class="card-h"><div><h2>${E(title)}</h2><p class="sub">${items.length}</p></div></div>${items.length?`<div class="list">${rows}</div>`:`<div class="empty"><p>${E(A('Nothing here yet.','Aquí aún no hay nada.','まだありません。'))}</p></div>`}</div>`; }
  setInterval(()=>{ try{ const r=activeReq(); if(S.tab!=='rfq'||!r||!r.rfq) return; const q=r.rfq; if(AUTHOR.indexOf(q.stage)>=0||q.stage==='done') return; const mr=myRoles(r); if(!mr.length) return; const p=profile(), o=q.opened;
    if(!o||o.stage!==q.stage||o.by!==p.name||Date.now()-o.at>60000){ q.opened={by:p.name,stage:q.stage,at:Date.now()}; save(); } }catch(e){} },3000);

  /* ---- Aprobados: documentos finales firmados, listos para exportar ---- */
  const DOCS_OF={rfq:['rfq'],bm:['bm','rfq'],ringi:['ringi','bm','rfq']};
  const DOC_T={rfq:['RFQ · Request for Quotation','RFQ · Solicitud de cotización','RFQ・見積依頼'],bm:['Benchmark','Benchmark','ベンチマーク'],ringi:['Ringi','Ringi','稟議']};
  const DOC_IC={rfq:'📋',bm:'⚖️',ringi:'📄'}, DOC_PH={rfq:'rfq',bm:'bm',ringi:'ringi'};
  const sgOf=(r,ph)=>{ const q=r.rfq, ro=STAGES.filter(s=>s.ph===ph&&!(typeof stageSkipped==='function'&&stageSkipped(r,s))).flatMap(s=>s.roles); const g=ro.map(x=>q.sigs&&q.sigs[x]).filter(Boolean).sort((a,b)=>String(a.date||a.at||'').localeCompare(String(b.date||b.at||''))); return {n:g.length,last:g[g.length-1]}; };
  const fdate=s=>{ try{ return new Date(s).toLocaleDateString(S.lang==='ja'?'ja-JP':S.lang==='en'?'en-US':'es-MX',{day:'2-digit',month:'short',year:'numeric'}); }catch(e){ return ''; } };
  const fbase=(r,doc)=>{ const X=window.__kxEx2, sf=X?X.safe:(s=>String(s||'')); return ({rfq:'RFQ',bm:'Benchmark',ringi:'RINGI'})[doc]+'_'+sf(r.rfq.rfqNo||r.id)+'_'+sf(r.requester)+'_APROBADO'; };
  const blobOf=(r,doc,fmt)=>doc==='rfq'?window.__kxRfqBlob(r,fmt):doc==='bm'?window.__kxBmBlob(r,fmt):window.__kxRgBlob(r,fmt);
  function apprHTML(me,items,col,title){ if(window.__apprNew) return window.__apprNew(me,items,col,title,{E:E,A:A,L:L,money:money,reqName:reqName,fdate:fdate,DOC_T:DOC_T});
    const ds=DOCS_OF[col.c]||['rfq'];
    const cards=items.map(r=>{ const q=r.rfq; if(!q) return ''; const main=sgOf(r,DOC_PH[ds[0]]), who=main.last?main.last.name:'', when=main.last?fdate(main.last.date||main.last.at):'';
      const nAtt=(q.atts||[]).length+(ds.indexOf('bm')>=0?(q.bmAtts||[]).length:0);
      return `<div class="kxa-card"><div class="kxa-h"><span class="kxa-ok">✓ ${E(A('Approved','Aprobado','承認済'))}</span><div class="kxa-t"><b>${E(q.rfqNo||r.id)} · ${E(q.title||reqName(r))}</b><small>${E(r.id)} · ${E(r.requester)} · ${E(money(r.gross,r.cur))}${who?' · '+E(A('last signature: ','última firma: ','最終署名：'))+E(who)+(when?' ('+E(when)+')':''):''}</small></div>
        <button type="button" class="btn sm kxa-zip" data-kxap="${E(r.id)}|${col.c}|zip">⬇ ${E(A('Everything (ZIP)','Todo (ZIP)','一括（ZIP）'))}</button></div>
        <div class="kxa-docs">${ds.map(d=>{ const s=sgOf(r,DOC_PH[d]); return `<div class="kxa-doc"><span class="kxa-ic">${DOC_IC[d]}</span><div class="kxa-dn"><b>${E(L(DOC_T[d]))}</b><small>✍ ${s.n} ${E(A('signatures','firmas','署名'))}${s.last?' · '+E(fdate(s.last.date||s.last.at)):''}</small></div>
          <button type="button" class="btn sm" data-kxap="${E(r.id)}|${d}|view">👁 ${E(A('View','Ver','表示'))}</button><button type="button" class="btn sm" data-kxap="${E(r.id)}|${d}|pdf">PDF</button><button type="button" class="btn sm" data-kxap="${E(r.id)}|${d}|xlsx">Excel</button></div>`; }).join('')}
        ${nAtt?`<div class="kxa-att">📎 ${nAtt} ${E(A('attachment(s) included in the ZIP','anexo(s) incluidos en el ZIP','件の添付（ZIPに含む）'))}</div>`:''}</div></div>`; }).join('');
    return `<style>.kxa-list{display:flex;flex-direction:column;gap:12px}.kxa-card{border:1px solid var(--border,#e2e8f0);border-left:4px solid #16a34a;border-radius:12px;background:var(--card,#fff);padding:12px 14px}.kxa-h{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.kxa-ok{background:#dcfce7;color:#166534;border-radius:999px;padding:4px 10px;font:700 12px system-ui,sans-serif;white-space:nowrap}.kxa-t{flex:1;min-width:220px;display:flex;flex-direction:column}.kxa-t small{color:var(--muted,#64748b);font-size:12px;margin-top:2px}.kxa-docs{display:flex;flex-direction:column;gap:6px;margin-top:10px}.kxa-doc{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:10px;background:var(--surface-2,#f8fafc);flex-wrap:wrap}.kxa-ic{font-size:20px;width:28px;text-align:center}.kxa-dn{flex:1;min-width:160px;display:flex;flex-direction:column}.kxa-dn small{color:var(--muted,#64748b);font-size:11.5px}.kxa-att{font-size:12px;color:var(--muted,#64748b);padding:2px 4px}</style>
    <div class="card card-b" style="margin-top:14px"><div class="card-h"><div><h2>${E(title)}</h2><p class="sub">${items.length} · ${E(A('final signed documents, ready to export','documentos finales firmados, listos para exportar','署名済みの最終文書（エクスポート可）'))}</p></div></div>${items.length?`<div class="kxa-list">${cards}</div>`:`<div class="empty"><p>${E(A('Nothing here yet.','Aquí aún no hay nada.','まだありません。'))}</p></div>`}</div>`; }
  document.addEventListener('click',async e=>{ const b=e.target.closest&&e.target.closest('[data-kxap]'); if(!b) return; e.preventDefault(); e.stopPropagation();
    const [id,doc,fmt]=b.dataset.kxap.split('|'), r=S.reqs.find(x=>x.id===id); if(!r||!r.rfq) return;
    if(fmt==='view'){ if(window.__kxOpenDoc) window.__kxOpenDoc(r,doc); return; }
    const old=b.textContent; b.disabled=true; b.textContent='…';
    try{ let blob, name;
      if(fmt==='zip'){ await window.__kxEx2.xlReady(); const z=new JSZip(), q=r.rfq, ds=DOCS_OF[doc]||['rfq'];
        for(const d of ds){ const bn=fbase(r,d); z.file(bn+'.pdf',await blobOf(r,d,'pdf')); z.file(bn+'.xlsx',await blobOf(r,d,'xlsx')); }
        const at=(q.atts||[]).concat(ds.indexOf('bm')>=0?(q.bmAtts||[]):[]); for(const a of at){ try{ const o=await (window.__kxAttSrc?window.__kxAttSrc(a):null); if(o&&o.blob) z.file('Anexos/'+a.name,o.blob); }catch(x){} }
        blob=await z.generateAsync({type:'blob'}); name='Expediente_'+fbase(r,ds[0])+'.zip'; }
      else { blob=await blobOf(r,doc,fmt); name=fbase(r,doc)+'.'+fmt; }
      await scSaveBlob(blob,name);
    }catch(err){ console.warn('appr export',err); toast(A('Could not generate the file: ','No se pudo generar el archivo: ','ファイルを生成できません：')+(err&&err.message||err),true); }
    b.disabled=false; b.textContent=old; },true);
  function listHTML(me){
    if(!SEL) return '';
    const D=sets(me), col=COLS.find(c=>c.c===SEL.c), row=rowsOf(col,me).find(r=>r[0]===SEL.k), items=(D[SEL.c][SEL.k]||[]);
    const title=L(col.title)+' · '+L(row[2]);
    if((SEL.k==='sent'||SEL.k==='rej')&&window.__apprNew&&PHASE[col.c]&&items.length) return window.__apprNew(me,items,col,title,{E:E,A:A,L:L,money:money,reqName:reqName,fdate:fdate,DOC_T:DOC_T},SEL.k);
    if(SEL.k==='status') return statusHTML(me,items,col,title);
    if(SEL.k==='apr'){ const body=items.length?items.map(r=>{ try{ return releaseCard(r); }catch(e){ return ''; } }).join(''):`<div class="empty"><p>${E(A('Nothing to approve.','No hay solicitudes por aprobar.','承認待ちはありません。'))}</p></div>`;
      return `<div class="card card-b" style="margin-top:14px"><div class="card-h"><div><h2>${E(title)}</h2><p class="sub">${items.length}</p></div></div>${body}</div>`; }
    if(SEL.k==='appr') return apprHTML(me,items,col,title);
    let body;
    if(!items.length) body=`<div class="empty"><p>${E(A('Nothing here yet.','Aquí aún no hay nada.','まだありません。'))}</p></div>`;
    else body=`<div class="list">${items.map(r=>{ let st='', cls='info', where='';
      try{ const s=statusOf(r); st=t('st.'+s[0]); cls=s[1]; }catch(e){}
      try{ if(r.rfq&&r.rfq.stage!=='done'){ const s=STAGES[SIDX[r.rfq.stage]]; where=stageT(s); const w=pendingRoles(r).map(x=>pName(ownerOf(r,x))).filter(Boolean).join(', '); if(w) where+=' · '+w; } }catch(e){}
      let mine=false; try{ mine=!!(r.rfq&&r.rfq.stage!=='done'&&pendingRoles(r).some(x=>myRoles(r).includes(x))); }catch(e){}
      return `<button type="button" class="li${mine?' kx-sign':''}" data-open="${E(r.id)}"><span class="pill ${cls}">${E(st)}</span><span class="d"><b>${E(reqName(r))} · ${E(r.id)}</b><small>${E(where)}${where?' · ':''}${E(money(r.gross,r.cur))}</small></span><span class="mono">${E(r.budgetId||'')}</span>${mine?`<span class="kx-sg">✍ ${E(A('Review and sign','Revisar y firmar','確認して署名'))}</span>`:''}</button>`; }).join('')}</div>`;
    return `<div class="card card-b" style="margin-top:14px"><div class="card-h"><div><h2>${E(title)}</h2><p class="sub">${items.length}</p></div></div>${body}</div>`;
  }
  function profCard(me){ try{ const first=''; return `<div style="--d1:#2a78d6;margin-bottom:12px"><div class="card card-b" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><button type="button" class="avpick" data-avpick="1" title="${esc(t('bd.photo'))}" aria-label="${esc(t('bd.photo'))}">${avatarHTML(me,92)}<span class="avcam" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span></button>
   <div style="flex:1;min-width:220px"><div class="muted" style="font-size:12px;text-transform:uppercase;letter-spacing:.03em">${t('rd.sub')}</div><div class="bsigtop" data-sigedit="${esc(me.name)}" title="${esc(sigTxt('tip'))}" style="margin:2px 0 4px;max-width:270px">${userSigHTML(me.name)}</div><h2 style="margin:0 0 2px">${esc(me.name)}</h2><div>${esc(me.role[LIDX[S.lang]])} · KTMEX</div></div></div></div>`; }catch(e){ return ''; } }
  const isReqProfile=()=>true; /* todos ven la bandeja nueva; lo visible lo decide la matriz de accesos */
  const ri0=renderInbox;
  renderInbox=function(){
    if(!isReqProfile()) return ri0.apply(this,arguments);
    const me=profile();
    ri0.apply(this,arguments);
    const main=document.getElementById('main'); if(!main) return;
    const hd=main.querySelector('.page-h'); if(hd) hd.remove();
    main.insertAdjacentHTML('afterbegin',profCard(me)+board(me));
    const lst=document.getElementById('kxb-list'); if(lst) lst.innerHTML=(SEL&&SEL.k!=='status'?`<button type="button" class="btn btn-ghost btn-sm" data-kxback style="margin:14px 0 0">← ${E(A('Back to inbox','Volver a la bandeja','受信トレイに戻る'))}</button>`:'')+listHTML(me); { const gr=main.querySelector('.kxb-grid'); if(gr) gr.style.display=(SEL&&SEL.k!=='status')?'none':''; const bar=main.querySelector('.kxb-bar'); if(bar) bar.style.borderRadius=(SEL&&SEL.k!=='status')?'12px':''; }
    { let rt=document.getElementById('bq-root'); if(bqIsView(me)){ if(!rt){ rt=document.createElement('div'); rt.id='bq-root'; document.body.appendChild(rt); } rt.innerHTML=bqView(me); try{ const w=rt.querySelector('.bq-wrap'), pd=window.parent&&window.parent.document, fe=window.frameElement; let lf=0; if(pd&&fe){ const fl=fe.getBoundingClientRect().left; let nr=0; [...(pd.elementsFromPoint?pd.elementsFromPoint(60,Math.round(window.parent.innerHeight/2)):[]),...pd.querySelectorAll('nav, #kd-dock, .kd')].forEach(n=>{ try{ const r=n.getBoundingClientRect(), cs=window.parent.getComputedStyle(n); if(r.width>20&&r.width<260&&r.height>100&&cs.display!=='none'&&cs.visibility!=='hidden'&&r.left<80&&n!==pd.body&&n!==pd.documentElement&&n!==fe) nr=Math.max(nr,r.right); }catch(e){} }); lf=Math.max(0,nr-fl-12); } if(w){ w.style.left=lf+'px'; w.style.paddingLeft=(nr?24:8)+'px'; } const dk=window.parent&&window.parent.document.body.classList.contains('kx-dk'); if(w&&dk) w.style.background='#0a1330'; }catch(e){} } else if(rt) rt.remove(); }
    /* lo de aprobadores/otros queda debajo, solo si hay algo pendiente de firma */
    const who=main.querySelector('.g2'); if(who) who.remove();
    try{ if(isBuyer(me)||!inboxFor(me).length||!(me.roles||[]).includes('req')){ const kb=main.querySelector('.kxb'); while(kb&&kb.nextElementSibling) kb.nextElementSibling.remove(); } }catch(e){}
  };
  const again=()=>{ try{ if(S.tab==='inbox') render(); }catch(e){} };
  again(); setTimeout(again,150); setTimeout(again,700); window.addEventListener('load',again);
  window.__kxOpenBq=function(c){ SEL={c:c||'q',k:'recv'}; renderInbox(); };
  document.addEventListener('click',e=>{
    const xs=e.target.closest&&e.target.closest('[data-kxs]'); if(xs){ e.stopPropagation(); const id=xs.dataset.kxs, d=[...document.querySelectorAll('[data-kxsd]')].find(z=>z.dataset.kxsd===id); const on=!KXS.has(id); if(on) KXS.add(id); else KXS.delete(id); xs.setAttribute('aria-expanded',String(on)); if(d) d.hidden=!on; return; }
    const bk=e.target.closest&&e.target.closest('[data-kxback]'); if(bk){ SEL=null; renderInbox(); return; }
    const b=e.target.closest&&e.target.closest('[data-kxb]'); if(!b) return;
    const [c,k]=b.dataset.kxb.split(':'), me=profile();
    if(!isBuyer(me)){ if(c==='q'&&k==='inv'){ setTab('fact'); return; }
        if(c==='q'&&k==='draft'){ setTab('new'); return; } }
    SEL=(SEL&&SEL.c===c&&SEL.k===k)?null:{c,k};
    renderInbox();
    if(SEL){ const l=document.getElementById('kxb-list'); if(l&&l.scrollIntoView) l.scrollIntoView({behavior:'smooth',block:'start'}); }
  });
})();


(function(){ try{ const st=document.createElement('style'); st.textContent='.li.kx-sign{border-left:4px solid #16a34a!important;background:color-mix(in srgb,#16a34a 7%,var(--surface))}.li .kx-sg{margin-left:auto;background:#16a34a;color:#fff;border-radius:999px;padding:6px 14px;font-size:12.5px;font-weight:800;white-space:nowrap;flex:none}'; document.head.appendChild(st); }catch(e){} })();
