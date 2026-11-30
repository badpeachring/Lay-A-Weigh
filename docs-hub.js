(()=>{
  const SCAN_KEY='law_scans_v1', BID_KEY='law_bids_v1', DIAG_KEY='law_diags_v1';
  let mounted=false, cat='all', expandedKey='', selected=new Set(['warranty','welcome']);
  const Q=String.fromCharCode(34);
  const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll(Q,'&quot;');
  const getArr=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]');}catch{return[];}};
  const setArr=(k,a)=>localStorage.setItem(k,JSON.stringify(a));
  const fmt=n=>'$'+Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});

  function getCtx(){
    return {
      client:document.getElementById('d-client')?.value.trim()||'',
      email:document.getElementById('d-email')?.value.trim()||'',
      room:document.getElementById('d-room')?.value.trim()||'',
      date:document.getElementById('d-date')?.value||new Date().toISOString().slice(0,10),
      isNew:(document.getElementById('d-tier')?.value||'new')==='new',
      psi:document.getElementById('d-psi')?.value||'2,500',
      atCost:document.getElementById('d-atcost')?.value||'2yr'
    };
  }

  function makePdfObj(docId,ctx){
    const d=window.LAW_DOCS.build(docId,ctx);
    const {jsPDF}=window.jspdf;
    const pdf=new jsPDF({unit:'pt',format:'letter'});
    const W=pdf.internal.pageSize.getWidth(), H=pdf.internal.pageSize.getHeight();
    const clean=s=>String(s||'').replace(/″/g,'in.').replace(/°/g,' deg ');
    const hdr=()=>{
      pdf.setFillColor(15,23,42); pdf.rect(0,0,W,68,'F');
      pdf.setFillColor(245,158,11); pdf.rect(0,68,W,4,'F');
      pdf.setTextColor(255,255,255); pdf.setFont('helvetica','bold'); pdf.setFontSize(16);
      pdf.text('THE BESPOKE RENEWAL, LLC  |  LAY A WEIGH(R)',40,30);
      pdf.setFont('helvetica','normal'); pdf.setFontSize(9); pdf.setTextColor(203,213,225);
      pdf.text('Engineered Zoological Flooring  •  (254) 265-5275  •  thebespokerenewal@gmail.com',40,48);
      pdf.setTextColor(251,191,36); pdf.setFont('helvetica','bold'); pdf.setFontSize(10);
      pdf.text(clean(d.title),40,62);
    };
    hdr();
    pdf.setTextColor(20,25,35); pdf.setFont('helvetica','normal'); pdf.setFontSize(10);
    let y=96;
    pdf.splitTextToSize(clean(d.body),W-80).forEach(ln=>{
      if(y>H-52){pdf.addPage(); hdr(); y=96; pdf.setTextColor(20,25,35); pdf.setFontSize(10);}
      pdf.setFont('helvetica',/^(PART \d|PHASE \d|SECTION \d|STEP \d|\d\. [A-Z])/.test(ln.trim())?'bold':'normal');
      pdf.text(ln,40,y); y+=14;
    });
    const pages=pdf.internal.getNumberOfPages();
    for(let i=1;i<=pages;i++){
      pdf.setPage(i); pdf.setFontSize(8); pdf.setTextColor(120,130,145);
      pdf.text(`The Bespoke Renewal, LLC • Lay A Weigh(R) • Page ${i} of ${pages}`,40,H-24);
    }
    const slug=(ctx.client||'TBR').replace(/[^a-z0-9]+/gi,'_').slice(0,22);
    return {pdf,filename:`TBR_${slug}_${docId}.pdf`,base64:pdf.output('datauristring').split(',')[1],title:d.title,body:d.body};
  }

  function renderBundleChecks(){
    const host=document.getElementById('d-list'); if(!host) return;
    host.innerHTML=(window.LAW_DOCS?.ITEMS||[]).map(it=>`<label class='saved-item' style='cursor:pointer;text-transform:none'><div style='display:flex;align-items:center;gap:8px;flex:1'><input type='checkbox' data-did='${it.id}' ${selected.has(it.id)?'checked':''} style='width:auto;accent-color:#f59e0b'><div><b style='color:#fff;font-size:13px'>${it.name}</b><div style='font-size:11px;color:#94a3b8'>${it.sub}</div></div></div></label>`).join('');
    host.querySelectorAll('input[data-did]').forEach(cb=>cb.onchange=()=>{cb.checked?selected.add(cb.dataset.did):selected.delete(cb.dataset.did);});
  }

  function openBundleModal(onlyId=null){
    mount();
    if(onlyId) selected=new Set([onlyId]);
    renderBundleChecks();
    document.getElementById('bundle-modal').classList.add('open');
  }

  function renderVault(){
    const host=document.getElementById('v-list'); if(!host) return;
    const q=(document.getElementById('v-search')?.value||'').trim().toLowerCase();
    const docs=(window.LAW_DOCS?.ITEMS||[]).map(it=>{
      const b=window.LAW_DOCS.build(it.id,getCtx());
      return {kind:'doc',key:'doc:'+it.id,id:it.id,badge:'TBR DOC',title:it.name,sub:it.sub,body:b.body,search:[it.name,it.sub,b.body].join(' ').toLowerCase()};
    });
    const scans=getArr(SCAN_KEY).map(s=>({
      kind:'scan',key:'scan:'+s.id,id:s.id,badge:s.folder||'SCAN',title:s.title||'Scanned Page',
      sub:`${s.facility||'Unassigned'}${s.contact?' • '+s.contact:''} • ${s.date||''}`,
      body:s.text||'',thumb:s.thumb||'',raw:s,
      search:[s.title,s.facility,s.contact,s.folder,s.text,s.date].join(' ').toLowerCase()
    }));
    const bids=getArr(BID_KEY).map((b,idx)=>({
      kind:'bid',key:'bid:'+idx,idx,badge:'SAVED BID',title:`${b.client||'Facility'} — ${b.room||'Area'}`,
      sub:`${b.sqft||0} sf • ${fmt(b.total)} • ${b.scope?.warrShort||''}`,raw:b,
      search:[b.client,b.room,b.scope?.name,String(b.sqft||''),String(b.total||'')].join(' ').toLowerCase()
    }));
    const audits=getArr(DIAG_KEY).map(a=>({
      kind:'audit',key:'audit:'+a.id,id:a.id,badge:'AUDIT',title:`${a.fac||'Facility'} — ${a.area||'Barn'}`,
      sub:`${a.date||''} • Rebound: ${a.reb||'—'}″ (${a.pct||0}%) • MVER: ${a.mver||'—'} lb`,raw:a,
      search:[a.fac,a.area,a.bond,a.rebTxt,a.mTxt,a.tTxt,a.date].join(' ').toLowerCase()
    }));
    const all=[...scans,...bids,...audits,...docs];
    const bar=document.getElementById('v-filters');
    if(bar){
      bar.innerHTML=[['all',`All (${all.length})`],['doc',`📄 TBR Docs (${docs.length})`],['scan',`📷 Scans (${scans.length})`],['bid',`🧮 Bids (${bids.length})`],['audit',`🔬 Audits (${audits.length})`]]
        .map(([k,l])=>`<button type='button' class='fchip ${cat===k?'active':''}' data-vc='${k}'>${l}</button>`).join('');
      bar.querySelectorAll('[data-vc]').forEach(b=>b.onclick=()=>{cat=b.dataset.vc; renderVault();});
    }
    const shown=all.filter(it=>(cat==='all'||it.kind===cat)&&(!q||it.search.includes(q)));
    if(document.getElementById('v-count')) document.getElementById('v-count').textContent=`${shown.length} items`;
    if(!shown.length){host.innerHTML=`<div style='font-size:12px;color:#94a3b8;text-align:center;padding:18px'>No matching items in Vault.</div>`;return;}
    host.innerHTML=shown.map(it=>{
      const open=expandedKey===it.key;
      const thumb=it.thumb?`<img class='scan-thumb' src='${it.thumb}' data-vimg='${it.id}' alt='Scan' style='width:44px;height:56px'>`:'';
      let body='';
      if(open){
        if(it.kind==='doc'){
          body=`<div class='zoo-body'><textarea readonly rows='8' style='font-size:11px;line-height:1.45;margin-bottom:8px'>${esc(it.body)}</textarea><div class='btn-row3'><button type='button' class='btn-sm gold' data-va='pdf|${it.id}'>⬇ PDF</button><button type='button' class='btn-sm' data-va='email|${it.id}' style='background:#064e3b;border-color:#10b981;color:#a7f3d0'>✉️ Email</button><button type='button' class='btn-sm' data-va='copydoc|${it.id}'>📋 Copy</button></div></div>`;
        }else if(it.kind==='scan'){
          body=`<div class='zoo-body'>${it.thumb?`<div style='text-align:center;margin-bottom:8px'><img src='${it.thumb}' data-vimg='${it.id}' style='max-height:170px;border-radius:8px;border:1px solid #f59e0b;cursor:pointer'><div style='font-size:10px;color:#94a3b8;margin-top:3px'>Tap photo to zoom</div></div>`:''}<div class='zoo-notes' style='white-space:pre-wrap;max-height:190px;overflow-y:auto'>${esc(it.body||'No OCR text.')}</div><div class='btn-row'><button type='button' class='btn-sm gold' data-va='copyscan|${it.id}'>📋 Copy Text</button><button type='button' class='btn-sm' data-va='delscan|${it.id}' style='color:#f87171;border-color:#ef4444'>🗑 Delete</button></div></div>`;
        }else if(it.kind==='bid'){
          const b=it.raw;
          body=`<div class='zoo-body'><div class='zoo-meta'><div><small>System</small><b>${esc(b.scope?.name||'System')}</b></div><div><small>Total</small><b style='color:#fbbf24'>${fmt(b.total)}</b></div><div><small>Area</small><b>${b.sqft||0} sf (${fmt(b.psf)}/sf)</b></div><div><small>Schedule</small><b>${b.calDays||0} Days</b></div></div><div class='btn-row3'><button type='button' class='btn-sm gold' data-va='loadbid|${it.idx}'>🧮 Load</button><button type='button' class='btn-sm' data-va='copybid|${it.idx}'>📋 Quote</button><button type='button' class='btn-sm' data-va='delbid|${it.idx}' style='color:#f87171'>🗑 Del</button></div></div>`;
        }else{
          const a=it.raw;
          body=`<div class='zoo-body'><div class='zoo-notes'><b>Rebound:</b> ${esc(a.rebTxt||'—')}<br><b>Moisture:</b> ${esc(a.mTxt||'—')}<br><b>Tramex:</b> ${esc(a.tTxt||'—')}<br><b>Bond:</b> ${esc(a.bond||'Solid')}${a.age?' • '+a.age+'y':''}</div><div class='btn-row'><button type='button' class='btn-sm gold' data-va='copyaudit|${it.id}'>📋 Copy Script</button><button type='button' class='btn-sm' data-va='delaudit|${it.id}' style='color:#f87171;border-color:#ef4444'>🗑 Delete</button></div></div>`;
        }
      }
      return `<div class='zoo-card ${open?'open':''}'><button type='button' class='zoo-head' data-vexp='${esc(it.key)}'>${thumb}<div style='min-width:0;flex:1'><div><span class='acr'>${esc(it.badge)}</span><b style='font-size:13px;color:#fff'>${esc(it.title)}</b></div><div style='font-size:11px;color:#94a3b8;margin-top:3px'>${esc(it.sub)}</div></div><span style='font-size:12px;color:#94a3b8;flex-shrink:0'>${open?'▴':'▾'}</span></button>${body}</div>`;
    }).join('');
    host.querySelectorAll('[data-vexp]').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-vimg]'))return; expandedKey=(expandedKey===b.dataset.vexp?'':b.dataset.vexp); renderVault();});
    host.querySelectorAll('[data-vimg]').forEach(img=>img.onclick=e=>{e.stopPropagation(); const s=getArr(SCAN_KEY).find(x=>x.id===img.dataset.vimg); if(s?.thumb) window.LAW.openImageModal(s.thumb,s.title);});
    host.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>{
      const [act,val]=b.dataset.va.split('|');
      if(act==='pdf'){if(!window.jspdf)return window.LAW.toast('PDF loading...'); const o=makePdfObj(val,getCtx()); o.pdf.save(o.filename); window.LAW.toast('PDF downloaded!');}
      else if(act==='email') openBundleModal(val);
      else if(act==='copydoc'){const d=window.LAW_DOCS.build(val,getCtx()); navigator.clipboard.writeText(d.title+'\n\n'+d.body).then(()=>window.LAW.toast('Copied!'));}
      else if(act==='copyscan'){const s=getArr(SCAN_KEY).find(x=>x.id===val); if(s) navigator.clipboard.writeText(s.text||'').then(()=>window.LAW.toast('Copied!'));}
      else if(act==='delscan'){if(!confirm('Delete scan?'))return; setArr(SCAN_KEY,getArr(SCAN_KEY).filter(x=>x.id!==val)); expandedKey=''; renderVault();}
      else if(act==='loadbid'){window.loadBid(Number(val)); window.LAW.switchView('bid');}
      else if(act==='copybid'){const x=getArr(BID_KEY)[Number(val)]; if(x) navigator.clipboard.writeText(`THE BESPOKE RENEWAL — LAY A WEIGH®\n${x.client} | ${x.room}\n${x.scope?.name||''} (${x.sqft} sf)\nTOTAL: ${fmt(x.total)} (${fmt(x.psf)}/sf)`).then(()=>window.LAW.toast('Quote copied!'));}
      else if(act==='delbid'){if(!confirm('Delete bid?'))return; window.delBid(Number(val)); expandedKey=''; renderVault();}
      else if(act==='copyaudit'){const a=getArr(DIAG_KEY).find(x=>x.id===val); if(a) navigator.clipboard.writeText(`Audit for ${a.fac} (${a.area}): Rebound ${a.reb||'—'}″ (${a.pct||0}%), Bond: ${a.bond}, Moisture: ${a.mTxt}`).then(()=>window.LAW.toast('Script copied!'));}
      else if(act==='delaudit'){if(!confirm('Delete audit?'))return; setArr(DIAG_KEY,getArr(DIAG_KEY).filter(x=>x.id!==val)); expandedKey=''; renderVault();}
    });
  }

  function pullFromBid(){
    mount();
    const c=document.getElementById('b-client')?.value||'', r=document.getElementById('b-room')?.value||'', sk=document.getElementById('b-scope')?.value||'new';
    document.getElementById('d-client').value=c; document.getElementById('d-room').value=r;
    document.getElementById('d-tier').value=(sk==='new'||sk==='ripout'||sk==='hp38')?'new':'retop';
    if(c) document.getElementById('d-subj').value=`The Bespoke Renewal — ${c} Lay A Weigh® Docs`;
    openBundleModal(); window.LAW.toast('Client pulled from Bid');
  }
  function loadFacility(z){
    mount(); if(!z) return;
    document.getElementById('d-client').value=z.name||''; document.getElementById('d-room').value=z.species||'';
    const em=(z.phone||'').match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
    document.getElementById('d-email').value=em?em[0]:'';
    if(z.name) document.getElementById('d-subj').value=`The Bespoke Renewal — ${z.name} Lay A Weigh® Docs`;
    openBundleModal(); window.LAW.toast('Loaded '+z.name);
  }

  function mount(){
    if(mounted){renderVault(); return;}
    mounted=true;
    const sec=document.getElementById('view-docs'); if(!sec) return;
    sec.innerHTML=`
      <div class='guide-box'><b>Master Vault:</b> One searchable home for everything — Official TBR Docs, Scanned Pages (with photos), Saved Bids, and Field Audits. Type any word to search all records, or tap any card to open it.</div>
      <div class='card'>
        <div class='card-h'><div class='card-title'>Master Vault</div><small id='v-count' style='color:#94a3b8'></small></div>
        <input id='v-search' placeholder='🔍 Search everything (zoos, scans, warranties, bids)...' style='margin-bottom:10px'>
        <div class='filter-bar' id='v-filters'></div>
        <div class='btn-row' style='margin-top:4px'>
          <button type='button' class='btn primary' id='v-open-bundle'><b>✉️ Bundle &amp; Send PDFs</b><small>Auto-fill &amp; email TBR docs</small></button>
          <button type='button' class='btn green' id='v-go-scan'><b>📷 Scan New Page</b><small>Open dedicated scanner</small></button>
        </div>
      </div>
      <div id='v-list'></div>
      <div class='modal-bg' id='bundle-modal'>
        <div class='modal-box'>
          <div class='card-h'><div class='card-title'>Bundle &amp; Email TBR Docs</div><button type='button' class='btn-sm' id='bnd-close'>✕</button></div>
          <div style='display:flex;justify-content:flex-end;margin-bottom:6px'><button type='button' class='btn-sm gold' id='d-pull-bid'>Pull Active Bid</button></div>
          <div class='grid2'>
            <div><label>Client / Facility</label><input id='d-client' placeholder='e.g. Detroit Zoo'></div>
            <div><label>Client Email</label><input id='d-email' type='email' placeholder='curator@zoo.org'></div>
          </div>
          <div class='grid2' style='margin-top:8px'>
            <div><label>Barn / Enclosure</label><input id='d-room' placeholder='e.g. Rhino Barn'></div>
            <div><label>Warranty Tier</label><select id='d-tier'><option value='new'>New Install (2-Yr)</option><option value='retop'>Retop (1-Yr)</option></select></div>
          </div>
          <details class='adv-box'>
            <summary><span>⚙️ Date, PSI Cap &amp; Email Note</span><span class='pill'>Options</span></summary>
            <div class='adv-body'>
              <div class='grid3'>
                <div><label>Date</label><input id='d-date' type='date' value='${new Date().toISOString().slice(0,10)}'></div>
                <div><label>Max PSI</label><select id='d-psi'><option value='2,500'>2,500 PSI</option><option value='2,400'>2,400 PSI</option></select></div>
                <div><label>At-Cost</label><select id='d-atcost'><option value='2yr'>Yrs 3–4</option><option value='3yr'>Yrs 3–5</option></select></div>
              </div>
              <label style='margin-top:8px'>Email Subject</label>
              <input id='d-subj' value='The Bespoke Renewal — Lay A Weigh® Documentation'>
              <label style='margin-top:8px'>Cover Note</label>
              <textarea id='d-note' rows='3'>Hi,&#10;&#10;Please find the attached Lay A Weigh® documentation for your facility.&#10;&#10;Seth McNab, COO | The Bespoke Renewal, LLC | (254) 265-5275</textarea>
            </div>
          </details>
          <div style='margin-top:10px'><label>Select Documents</label><div id='d-list'></div></div>
          <button type='button' class='btn primary' id='d-dl-pdfs' style='width:100%;margin-top:8px'><b>Download Selected PDFs</b><small>Branded TBR letterhead PDFs</small></button>
          <div class='btn-row3'>
            <button type='button' class='btn green' id='d-gmail-draft'><b>Gmail Draft</b><small>Auto-attach</small></button>
            <button type='button' class='btn' id='d-copy-all'><b>Copy Text</b><small>Plain text</small></button>
            <button type='button' class='btn' id='d-open-gmail'><b>Open Gmail</b><small>Drafts box</small></button>
          </div>
        </div>
      </div>`;
    document.getElementById('v-search').addEventListener('input',renderVault);
    document.getElementById('v-open-bundle').onclick=()=>openBundleModal();
    document.getElementById('v-go-scan').onclick=()=>{window.LAW.switchView('scan'); window.dispatchEvent(new CustomEvent('law:open-scan'));};
    document.getElementById('bnd-close').onclick=()=>document.getElementById('bundle-modal').classList.remove('open');
    document.getElementById('d-pull-bid').onclick=()=>{
      const c=document.getElementById('b-client')?.value||'', r=document.getElementById('b-room')?.value||'', sk=document.getElementById('b-scope')?.value||'new';
      document.getElementById('d-client').value=c; document.getElementById('d-room').value=r;
      document.getElementById('d-tier').value=(sk==='new'||sk==='ripout'||sk==='hp38')?'new':'retop';
      if(c) document.getElementById('d-subj').value=`The Bespoke Renewal — ${c} Lay A Weigh® Docs`;
      window.LAW.toast('Pulled from Bid');
    };
    document.getElementById('d-copy-all').onclick=()=>{
      if(!selected.size) return window.LAW.toast('Check at least 1 doc');
      const ctx=getCtx();
      navigator.clipboard.writeText([...selected].map(id=>{const d=window.LAW_DOCS.build(id,ctx);return d.title+'\n'+'='.repeat(40)+'\n'+d.body;}).join('\n\n\n')).then(()=>window.LAW.toast('Copied!'));
    };
    document.getElementById('d-dl-pdfs').onclick=()=>{
      if(!selected.size) return window.LAW.toast('Check at least 1 doc');
      if(!window.jspdf) return window.LAW.toast('PDF loading...');
      const ctx=getCtx(); [...selected].forEach(id=>{const o=makePdfObj(id,ctx); o.pdf.save(o.filename);});
      window.LAW.toast(`Downloaded ${selected.size} PDF(s)!`);
    };
    document.getElementById('d-gmail-draft').onclick=async()=>{
      if(!selected.size) return window.LAW.toast('Check at least 1 doc');
      if(!window.jspdf) return window.LAW.toast('PDF loading...');
      const ctx=getCtx(), subj=document.getElementById('d-subj').value, note=document.getElementById('d-note').value;
      const pdfs=[...selected].map(id=>makePdfObj(id,ctx));
      if(window.LAW_CLOUD?.isConnected()){
        window.LAW.toast('Creating Gmail draft...');
        const ok=await window.LAW_CLOUD.createGmailDraft(ctx.email,subj,note,pdfs);
        if(ok) window.LAW.toast('Draft created with PDFs!');
      }else{
        pdfs.forEach(o=>o.pdf.save(o.filename));
        window.location.href=`mailto:${encodeURIComponent(ctx.email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(note)}`;
        window.LAW.toast('PDFs downloaded — connect Cloud Sync for auto-attach');
      }
    };
    document.getElementById('d-open-gmail').onclick=()=>window.open('https://mail.google.com/mail/u/0/#drafts','_blank');
    renderBundleChecks(); renderVault();
  }
  window.LAW_DOCS_HUB={pullFromBid,loadFacility,refreshVault:renderVault,openVaultCat:c=>{cat=c||'all';mount();renderVault();}};
  window.addEventListener('law:view',e=>{if(e.detail==='docs') mount();});
  mount();
})();