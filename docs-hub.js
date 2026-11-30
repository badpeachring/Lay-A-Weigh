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

  function buildOfficialPdf(title,body,filename){
    const {jsPDF}=window.jspdf;
    const pdf=new jsPDF({unit:'pt',format:'letter'});
    const W=pdf.internal.pageSize.getWidth(), H=pdf.internal.pageSize.getHeight();
    const lh=window.LAW_LETTERHEAD||{company:'The Bespoke Renewal',leaders:'Jon S. Spann - CEO   Seth McNab - COO',address:'Location: 2115 Washington Ave, Waco, Tx 76701',phone:'Phone - (254) 265-5275',email:'Email: TheBespokeRenewal@gmail.com'};
    const clean=s=>String(s||'').replace(/″/g,'in.').replace(/°/g,' deg ').replace(/®/g,'(R)').replace(/™/g,'(TM)').replace(/—/g,'-').replace(/–/g,'-').replace(/[‘’]/g,String.fromCharCode(39)).replace(/[“”]/g,'');
    const drawHeader=()=>{
      if(lh.logo){try{pdf.addImage(lh.logo,'JPEG',42,24,104,79);}catch{}}
      pdf.setTextColor(21,61,99); pdf.setFont('times','bold'); pdf.setFontSize(24);
      pdf.text(lh.company,W-42,56,{align:'right'});
      pdf.setTextColor(89,89,89); pdf.setFont('helvetica','normal'); pdf.setFontSize(9.5);
      pdf.text(lh.leaders,W-42,74,{align:'right'});
      pdf.setDrawColor(21,61,99); pdf.setLineWidth(1.6); pdf.line(42,110,W-42,110);
      if(title){
        pdf.setTextColor(21,61,99); pdf.setFont('helvetica','bold'); pdf.setFontSize(10.5);
        const tl=pdf.splitTextToSize(clean(title),W-88);
        pdf.text(tl[0]||'',42,128);
      }
    };
    const drawFooter=(p,tot)=>{
      pdf.setDrawColor(21,61,99); pdf.setLineWidth(1.1); pdf.line(42,H-88,W-42,H-88);
      pdf.setTextColor(45,55,72); pdf.setFont('helvetica','normal'); pdf.setFontSize(9);
      pdf.text(lh.address,42,H-68); pdf.text(lh.phone,42,H-54); pdf.text(lh.email,42,H-40);
      pdf.setTextColor(130,140,155); pdf.setFontSize(8); pdf.text(`Page ${p} of ${tot}`,42,H-22);
      if(lh.seal){try{pdf.addImage(lh.seal,'JPEG',W-104,H-82,62,62);}catch{}}
    };
    drawHeader();
    pdf.setTextColor(25,30,38); pdf.setFont('helvetica','bold'); pdf.setFontSize(10);
    let y=title?148:132;
    const lines=pdf.splitTextToSize(clean(body),W-94);
    lines.forEach(ln=>{
      if(y>H-104){pdf.addPage(); drawHeader(); y=title?148:132; pdf.setTextColor(25,30,38); pdf.setFontSize(10);}
      const tr=ln.trim();
      const isHdr=/^(I\.|II\.|III\.|IV\.|PART \d|PHASE \d|SECTION \d|STEP \d|\d\. [A-Z]|TOTAL|COMMERCIAL TOTAL|EFFECTIVE DATE|FACILITY:|PROJECT:|WARRANTY:|ENCLOSURE)/.test(tr);
      pdf.setFont('helvetica',isHdr?'bold':'normal');
      pdf.text(ln,42,y); y+=14;
    });
    const pages=pdf.internal.getNumberOfPages();
    for(let i=1;i<=pages;i++){pdf.setPage(i); drawFooter(i,pages);}
    return {pdf,filename,base64:pdf.output('datauristring').split(',')[1],title,body};
  }

  function makePdfObj(docId,ctx){
    const d=window.LAW_DOCS.build(docId,ctx);
    const slug=(ctx.client||'TBR').replace(/[^a-z0-9]+/gi,'_').slice(0,22);
    return buildOfficialPdf(d.title,d.body,`TBR_${slug}_${docId}.pdf`);
  }

  function renderBundleChecks(){
    const host=document.getElementById('d-list'); if(!host) return;
    host.innerHTML=(window.LAW_DOCS?.ITEMS||[]).map(it=>`<label class='saved-item' style='cursor:pointer;text-transform:none'><div style='display:flex;align-items:center;gap:8px;flex:1'><input type='checkbox' data-did='${it.id}' ${selected.has(it.id)?'checked':''} style='width:auto;accent-color:#f59e0b'><div><b style='color:#fff;font-size:13px'>${it.name}</b><div style='font-size:11px;color:#94a3b8'>${it.sub}</div></div></div></label>`).join('');
    host.querySelectorAll('input[data-did]').forEach(cb=>cb.onchange=()=>{cb.checked?selected.add(cb.dataset.did):selected.delete(cb.dataset.did);});
  }

  function openBundleModal(onlyId=null){mount(); if(onlyId) selected=new Set([onlyId]); renderBundleChecks(); document.getElementById('bundle-modal').classList.add('open');}

  function fillLetterheadFromBid(){
    const client=document.getElementById('b-client')?.value.trim()||'Facility';
    const room=document.getElementById('b-room')?.value.trim()||'Habitat';
    const scopeSel=document.getElementById('b-scope');
    const scopeTxt=scopeSel?.options?.[scopeSel.selectedIndex]?.text||'Lay A Weigh(R) System';
    const sqft=document.getElementById('b-sqft')?.value||'0';
    const total=document.getElementById('out-total')?.textContent||'$0.00';
    const psfLine=document.getElementById('out-psf')?.textContent||'';
    const warr=document.getElementById('out-warr')?.textContent||'Limited Commercial Warranty';
    const shift=document.getElementById('b-shift')?.value==='8'?'All work is bid for 8-hour shift compliance':'All work is bid for flexible 12-hour shifts';
    const dt=new Date().toLocaleDateString('en-US',{month:'numeric',day:'numeric',year:'numeric'});
    document.getElementById('lh-client').value=client;
    document.getElementById('lh-title').value=`${client} - ${room} Proposal (${dt})`;
    document.getElementById('lh-body').value=`Date: ${dt}
Facility: ${client} | Area: ${room}

Please find our commercial proposal for the ${room} project below.
We request that the facility provide a waste receptacle on-site for our use during this project.

I. ${room}: ${scopeTxt}
Pricing based on provided ${Number(sqft).toLocaleString()} sq ft measurement.
Schedule & Rate: ${psfLine}
TOTAL INVESTMENT: ${total}
(Mobilization, freight, and site logistics are fully included in the total above.)

WARRANTY: Covered by our ${warr} (adhesion & material formulation; excludes standing water, third-party alterations, and abnormal mechanical/animal impact).

${shift} and is based on the measurements provided. Please let us know if you have any questions or would like to lock in installation dates.`;
    window.LAW.toast('Active Bid loaded onto Official TBR Letterhead!');
  }

  function openLetterheadModal(fromBid=false){mount(); document.getElementById('lh-modal').classList.add('open'); if(fromBid) fillLetterheadFromBid();}

  function renderVault(){
    const host=document.getElementById('v-list'); if(!host) return;
    const q=(document.getElementById('v-search')?.value||'').trim().toLowerCase();
    const docs=(window.LAW_DOCS?.ITEMS||[]).map(it=>{const b=window.LAW_DOCS.build(it.id,getCtx()); return {kind:'doc',key:'doc:'+it.id,id:it.id,badge:'TBR DOC',title:it.name,sub:it.sub,body:b.body,search:[it.name,it.sub,b.body].join(' ').toLowerCase()};});
    const scans=getArr(SCAN_KEY).map(s=>({kind:'scan',key:'scan:'+s.id,id:s.id,badge:s.folder||'SCAN',title:s.title||'Scanned Page',sub:`${s.facility||'Unassigned'}${s.contact?' • '+s.contact:''} • ${s.date||''}`,body:s.text||'',thumb:s.thumb||'',raw:s,search:[s.title,s.facility,s.contact,s.folder,s.text,s.date].join(' ').toLowerCase()}));
    const bids=getArr(BID_KEY).map((b,idx)=>({kind:'bid',key:'bid:'+idx,idx,badge:'SAVED BID',title:`${b.client||'Facility'} — ${b.room||'Area'}`,sub:`${b.sqft||0} sf • ${fmt(b.total)} • ${b.scope?.warrShort||''}`,raw:b,search:[b.client,b.room,b.scope?.name,String(b.sqft||''),String(b.total||'')].join(' ').toLowerCase()}));
    const audits=getArr(DIAG_KEY).map(a=>({kind:'audit',key:'audit:'+a.id,id:a.id,badge:'AUDIT',title:`${a.fac||'Facility'} — ${a.area||'Barn'}`,sub:`${a.date||''} • Rebound: ${a.reb||'—'}″ (${a.pct||0}%) • MVER: ${a.mver||'—'} lb`,raw:a,search:[a.fac,a.area,a.bond,a.rebTxt,a.mTxt,a.tTxt,a.date].join(' ').toLowerCase()}));
    const all=[...scans,...bids,...audits,...docs];
    const bar=document.getElementById('v-filters');
    if(bar){
      bar.innerHTML=[['all',`All (${all.length})`],['doc',`📄 TBR Docs (${docs.length})`],['scan',`📷 Scans (${scans.length})`],['bid',`🧮 Bids (${bids.length})`],['audit',`🔬 Audits (${audits.length})`]].map(([k,l])=>`<button type='button' class='fchip ${cat===k?'active':''}' data-vc='${k}'>${l}</button>`).join('');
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
        if(it.kind==='doc') body=`<div class='zoo-body'><textarea readonly rows='10' style='font-size:11px;line-height:1.45;margin-bottom:8px'>${esc(it.body)}</textarea><div class='btn-row3'><button type='button' class='btn-sm gold' data-va='pdf|${it.id}'>⬇ PDF</button><button type='button' class='btn-sm' data-va='email|${it.id}' style='background:#064e3b;border-color:#10b981;color:#a7f3d0'>✉️ Email</button><button type='button' class='btn-sm' data-va='copydoc|${it.id}'>📋 Copy</button></div></div>`;
        else if(it.kind==='scan') body=`<div class='zoo-body'>${it.thumb?`<div style='text-align:center;margin-bottom:8px'><img src='${it.thumb}' data-vimg='${it.id}' style='max-height:170px;border-radius:8px;border:1px solid #f59e0b;cursor:pointer'><div style='font-size:10px;color:#94a3b8;margin-top:3px'>Tap photo to zoom</div></div>`:''}<div class='zoo-notes' style='white-space:pre-wrap;max-height:190px;overflow-y:auto'>${esc(it.body||'No OCR text.')}</div><div class='btn-row'><button type='button' class='btn-sm gold' data-va='copyscan|${it.id}'>📋 Copy Text</button><button type='button' class='btn-sm' data-va='delscan|${it.id}' style='color:#f87171;border-color:#ef4444'>🗑 Delete</button></div></div>`;
        else if(it.kind==='bid'){const b=it.raw; body=`<div class='zoo-body'><div class='zoo-meta'><div><small>System</small><b>${esc(b.scope?.name||'System')}</b></div><div><small>Total</small><b style='color:#fbbf24'>${fmt(b.total)}</b></div><div><small>Area</small><b>${b.sqft||0} sf (${fmt(b.psf)}/sf)</b></div><div><small>Schedule</small><b>${b.calDays||0} Days</b></div></div><div class='btn-row3'><button type='button' class='btn-sm gold' data-va='loadbid|${it.idx}'>🧮 Load</button><button type='button' class='btn-sm' data-va='copybid|${it.idx}'>📋 Quote</button><button type='button' class='btn-sm' data-va='delbid|${it.idx}' style='color:#f87171'>🗑 Del</button></div></div>`;}
        else {const a=it.raw; body=`<div class='zoo-body'><div class='zoo-notes'><b>Rebound:</b> ${esc(a.rebTxt||'—')}<br><b>Moisture:</b> ${esc(a.mTxt||'—')}<br><b>Tramex:</b> ${esc(a.tTxt||'—')}<br><b>Bond:</b> ${esc(a.bond||'Solid')}${a.age?' • '+a.age+'y':''}</div><div class='btn-row'><button type='button' class='btn-sm gold' data-va='copyaudit|${it.id}'>📋 Copy Script</button><button type='button' class='btn-sm' data-va='delaudit|${it.id}' style='color:#f87171;border-color:#ef4444'>🗑 Delete</button></div></div>`;}
      }
      return `<div class='zoo-card ${open?'open':''}'><button type='button' class='zoo-head' data-vexp='${esc(it.key)}'>${thumb}<div style='min-width:0;flex:1'><div><span class='acr'>${esc(it.badge)}</span><b style='font-size:13px;color:#fff'>${esc(it.title)}</b></div><div style='font-size:11px;color:#94a3b8;margin-top:3px'>${esc(it.sub)}</div></div><span style='font-size:12px;color:#94a3b8;flex-shrink:0'>${open?'▴':'▾'}</span></button>${body}</div>`;
    }).join('');
    host.querySelectorAll('[data-vexp]').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-vimg]'))return; expandedKey=(expandedKey===b.dataset.vexp?'':b.dataset.vexp); renderVault();});
    host.querySelectorAll('[data-vimg]').forEach(img=>img.onclick=e=>{e.stopPropagation(); const s=getArr(SCAN_KEY).find(x=>x.id===img.dataset.vimg); if(s?.thumb) window.LAW.openImageModal(s.thumb,s.title);});
    host.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>{
      const [act,val]=b.dataset.va.split('|');
      if(act==='pdf'){if(!window.jspdf)return window.LAW.toast('PDF loading...'); const o=makePdfObj(val,getCtx()); o.pdf.save(o.filename); window.LAW.toast('Official TBR Letterhead PDF downloaded!');}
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

  function pullFromBid(){mount(); const c=document.getElementById('b-client')?.value||'', r=document.getElementById('b-room')?.value||'', sk=document.getElementById('b-scope')?.value||'new'; document.getElementById('d-client').value=c; document.getElementById('d-room').value=r; document.getElementById('d-tier').value=(sk==='new'||sk==='ripout'||sk==='hp38')?'new':'retop'; if(c) document.getElementById('d-subj').value=`The Bespoke Renewal — ${c} Lay A Weigh® Docs`; openBundleModal(); window.LAW.toast('Client pulled from Bid');}
  function loadFacility(z){mount(); if(!z) return; document.getElementById('d-client').value=z.name||''; document.getElementById('d-room').value=z.species||''; const em=(z.phone||'').match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i); document.getElementById('d-email').value=em?em[0]:''; if(z.name) document.getElementById('d-subj').value=`The Bespoke Renewal — ${z.name} Lay A Weigh® Docs`; openBundleModal(); window.LAW.toast('Loaded '+z.name);}

  function mount(){
    if(mounted){renderVault(); return;}
    mounted=true;
    const lhBtn=document.getElementById('btn-to-letterhead');
    if(lhBtn) lhBtn.onclick=()=>{window.LAW.switchView('docs'); setTimeout(()=>openLetterheadModal(true),40);};
    const sec=document.getElementById('view-docs'); if(!sec) return;
    sec.innerHTML=`
      <div class='guide-box'><b>Master Vault:</b> Every PDF uses your official <b>The Bespoke Renewal</b> letterhead (TBR elephant-foot logo, CEO/COO header, Waco address &amp; footer seal). Tap <b>📝 Letterhead</b> for a custom quote PDF, or search all saved records below.</div>
      <div class='card'>
        <div class='card-h'><div class='card-title'>Master Vault</div><small id='v-count' style='color:#94a3b8'></small></div>
        <input id='v-search' placeholder='🔍 Search everything (zoos, scans, warranties, bids)...' style='margin-bottom:10px'>
        <div class='filter-bar' id='v-filters'></div>
        <div class='btn-row3' style='margin-top:4px'>
          <button type='button' class='btn primary' id='v-open-lh'><b>📝 Letterhead</b><small>Custom quote PDF</small></button>
          <button type='button' class='btn green' id='v-open-bundle'><b>✉️ Bundle Docs</b><small>9 master docs</small></button>
          <button type='button' class='btn' id='v-go-scan'><b>📷 Auto-Scan</b><small>Camera / HP PDF</small></button>
        </div>
      </div>
      <div id='v-list'></div>
      <div class='modal-bg' id='lh-modal'>
        <div class='modal-box'>
          <div class='card-h'><div class='card-title'>Official TBR Letterhead PDF</div><button type='button' class='btn-sm' id='lh-close'>✕</button></div>
          <div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px'><span style='font-size:11px;color:#94a3b8'>Real TBR logo, CEO/COO header &amp; seal</span><button type='button' class='btn-sm gold' id='lh-pull-bid'>Pull Active Bid</button></div>
          <div class='grid2'><div><label>Client / Facility</label><input id='lh-client' placeholder='e.g. North Carolina Zoo'></div><div><label>Client Email</label><input id='lh-email' type='email' placeholder='curator@zoo.org'></div></div>
          <div style='margin-top:8px'><label>Document / Quote Heading</label><input id='lh-title' placeholder='e.g. Rhino &amp; Giraffe Habitat Proposal'></div>
          <div style='margin-top:8px'><label>Quote / Letter Body</label><textarea id='lh-body' rows='9' placeholder='Type or paste your quote, scope notes, pricing &amp; terms...'></textarea></div>
          <div class='btn-row'><button type='button' class='btn primary' id='lh-dl'><b>⬇ Download PDF</b><small>Official TBR letterhead</small></button><button type='button' class='btn green' id='lh-gmail'><b>✉️ Gmail Draft</b><small>Attach PDF to email</small></button></div>
        </div>
      </div>
      <div class='modal-bg' id='bundle-modal'>
        <div class='modal-box'>
          <div class='card-h'><div class='card-title'>Bundle &amp; Email TBR Docs</div><button type='button' class='btn-sm' id='bnd-close'>✕</button></div>
          <div style='display:flex;justify-content:flex-end;margin-bottom:6px'><button type='button' class='btn-sm gold' id='d-pull-bid'>Pull Active Bid</button></div>
          <div class='grid2'><div><label>Client / Facility</label><input id='d-client' placeholder='e.g. Detroit Zoo'></div><div><label>Client Email</label><input id='d-email' type='email' placeholder='curator@zoo.org'></div></div>
          <div class='grid2' style='margin-top:8px'><div><label>Barn / Enclosure</label><input id='d-room' placeholder='e.g. Rhino Barn'></div><div><label>Warranty Tier</label><select id='d-tier'><option value='new'>New Install (2-Yr)</option><option value='retop'>Retop (1-Yr)</option></select></div></div>
          <details class='adv-box'><summary><span>⚙️ Date, PSI Cap &amp; Email Note</span><span class='pill'>Options</span></summary><div class='adv-body'><div class='grid3'><div><label>Date</label><input id='d-date' type='date' value='${new Date().toISOString().slice(0,10)}'></div><div><label>Max PSI</label><select id='d-psi'><option value='2,500'>2,500 PSI</option><option value='2,400'>2,400 PSI</option></select></div><div><label>At-Cost</label><select id='d-atcost'><option value='2yr'>Yrs 3–4</option><option value='3yr'>Yrs 3–5</option></select></div></div><label style='margin-top:8px'>Email Subject</label><input id='d-subj' value='The Bespoke Renewal — Lay A Weigh® Documentation'><label style='margin-top:8px'>Cover Note</label><textarea id='d-note' rows='3'>Hi,&#10;&#10;Please find the attached Lay A Weigh® documentation for your facility.&#10;&#10;Seth McNab, COO | The Bespoke Renewal, LLC | (254) 265-5275</textarea></div></details>
          <div style='margin-top:10px'><label>Select Documents (Full Master Versions)</label><div id='d-list'></div></div>
          <button type='button' class='btn primary' id='d-dl-pdfs' style='width:100%;margin-top:8px'><b>Download Selected Letterhead PDFs</b><small>Official TBR logo &amp; footer seal</small></button>
          <div class='btn-row3'><button type='button' class='btn green' id='d-gmail-draft'><b>Gmail Draft</b><small>Auto-attach</small></button><button type='button' class='btn' id='d-copy-all'><b>Copy Text</b><small>Plain text</small></button><button type='button' class='btn' id='d-open-gmail'><b>Open Gmail</b><small>Drafts box</small></button></div>
        </div>
      </div>`;
    document.getElementById('v-search').addEventListener('input',renderVault);
    document.getElementById('v-open-lh').onclick=()=>openLetterheadModal(false);
    document.getElementById('v-open-bundle').onclick=()=>openBundleModal();
    document.getElementById('v-go-scan').onclick=()=>{window.LAW.switchView('scan'); window.dispatchEvent(new CustomEvent('law:open-scan'));};
    document.getElementById('lh-close').onclick=()=>document.getElementById('lh-modal').classList.remove('open');
    document.getElementById('lh-pull-bid').onclick=fillLetterheadFromBid;
    document.getElementById('lh-dl').onclick=()=>{
      if(!window.jspdf) return window.LAW.toast('PDF loading...');
      const body=document.getElementById('lh-body').value.trim(); if(!body) return window.LAW.toast('Enter letter or quote text first');
      const slug=(document.getElementById('lh-client').value.trim()||'TBR').replace(/[^a-z0-9]+/gi,'_').slice(0,24);
      const o=buildOfficialPdf(document.getElementById('lh-title').value.trim(),body,`Letterhead_TBR_${slug}.pdf`);
      o.pdf.save(o.filename); window.LAW.toast('Official TBR Letterhead PDF downloaded!');
    };
    document.getElementById('lh-gmail').onclick=async()=>{
      if(!window.jspdf) return window.LAW.toast('PDF loading...');
      const body=document.getElementById('lh-body').value.trim(); if(!body) return window.LAW.toast('Enter letter or quote text first');
      const client=document.getElementById('lh-client').value.trim()||'Facility', email=document.getElementById('lh-email').value.trim();
      const title=document.getElementById('lh-title').value.trim()||`${client} Proposal`;
      const o=buildOfficialPdf(title,body,`Letterhead_TBR_${client.replace(/[^a-z0-9]+/gi,'_').slice(0,24)}.pdf`);
      const subj=`The Bespoke Renewal — ${title}`, note=`Hi,\n\nPlease find the attached ${title} on The Bespoke Renewal letterhead.\n\nBest regards,\nSeth McNab, COO | (254) 265-5275`;
      if(window.LAW_CLOUD?.isConnected()){const ok=await window.LAW_CLOUD.createGmailDraft(email,subj,note,[o]); if(ok) window.LAW.toast('Gmail draft created!');}
      else{o.pdf.save(o.filename); window.location.href=`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(note)}`; window.LAW.toast('PDF downloaded — sign into Cloud Sync for auto-attach');}
    };
    document.getElementById('bnd-close').onclick=()=>document.getElementById('bundle-modal').classList.remove('open');
    document.getElementById('d-pull-bid').onclick=()=>{const c=document.getElementById('b-client')?.value||'', r=document.getElementById('b-room')?.value||'', sk=document.getElementById('b-scope')?.value||'new'; document.getElementById('d-client').value=c; document.getElementById('d-room').value=r; document.getElementById('d-tier').value=(sk==='new'||sk==='ripout'||sk==='hp38')?'new':'retop'; if(c) document.getElementById('d-subj').value=`The Bespoke Renewal — ${c} Lay A Weigh® Docs`; window.LAW.toast('Pulled from Bid');};
    document.getElementById('d-copy-all').onclick=()=>{if(!selected.size)return window.LAW.toast('Check at least 1 doc'); const ctx=getCtx(); navigator.clipboard.writeText([...selected].map(id=>{const d=window.LAW_DOCS.build(id,ctx);return d.title+'\n'+'='.repeat(40)+'\n'+d.body;}).join('\n\n\n')).then(()=>window.LAW.toast('Copied!'));};
    document.getElementById('d-dl-pdfs').onclick=()=>{if(!selected.size)return window.LAW.toast('Check at least 1 doc'); if(!window.jspdf)return window.LAW.toast('PDF loading...'); const ctx=getCtx(); [...selected].forEach(id=>{const o=makePdfObj(id,ctx); o.pdf.save(o.filename);}); window.LAW.toast(`Downloaded ${selected.size} Letterhead PDF(s)!`);};
    document.getElementById('d-gmail-draft').onclick=async()=>{if(!selected.size)return window.LAW.toast('Check at least 1 doc'); if(!window.jspdf)return window.LAW.toast('PDF loading...'); const ctx=getCtx(), subj=document.getElementById('d-subj').value, note=document.getElementById('d-note').value, pdfs=[...selected].map(id=>makePdfObj(id,ctx)); if(window.LAW_CLOUD?.isConnected()){const ok=await window.LAW_CLOUD.createGmailDraft(ctx.email,subj,note,pdfs); if(ok) window.LAW.toast('Draft created with PDFs!');}else{pdfs.forEach(o=>o.pdf.save(o.filename)); window.location.href=`mailto:${encodeURIComponent(ctx.email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(note)}`; window.LAW.toast('PDFs downloaded — connect Cloud Sync for auto-attach');}};
    document.getElementById('d-open-gmail').onclick=()=>window.open('https://mail.google.com/mail/u/0/#drafts','_blank');
    renderBundleChecks(); renderVault();
  }
  window.LAW_DOCS_HUB={pullFromBid,loadFacility,refreshVault:renderVault,openLetterheadModal,openVaultCat:c=>{cat=c||'all';mount();renderVault();}};
  window.addEventListener('law:view',e=>{if(e.detail==='docs') mount();});
  mount();
})();