(()=>{
  const CUSTOM_KEY='law_custom_docs_v1';
  const WORK_SCANS_KEY='db_work_items_v2';
  let mounted=false, activeId='', subView='docs';
  const getCustom=()=>{try{return JSON.parse(localStorage.getItem(CUSTOM_KEY)||'{}');}catch{return {};}};
  const setCustom=o=>localStorage.setItem(CUSTOM_KEY,JSON.stringify(o));
  const getWorkScans=()=>{try{return JSON.parse(localStorage.getItem(WORK_SCANS_KEY)||'[]');}catch{return[];}};
  const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const getCtx=()=>({
    client:document.getElementById('d-client')?.value.trim()||'',
    email:document.getElementById('d-email')?.value.trim()||'',
    room:document.getElementById('d-room')?.value.trim()||'',
    date:new Date().toISOString().slice(0,10),
    isNew:(document.getElementById('d-tier')?.value||'new')==='new'
  });

  function makeLetterheadPdf(title,body,filename){
    const {jsPDF}=window.jspdf;
    const pdf=new jsPDF({unit:'pt',format:'letter'});
    const W=pdf.internal.pageSize.getWidth(), H=pdf.internal.pageSize.getHeight();
    const lh=window.LAW_LETTERHEAD||{company:'The Bespoke Renewal',leaders:'Jon S. Spann - CEO   Seth McNab - COO',address:'Location: 2115 Washington Ave, Waco, Tx 76701',phone:'Phone - (254) 265-5275',email:'Email: TheBespokeRenewal@gmail.com'};
    const clean=s=>String(s||'').replace(/″/g,'"').replace(/°/g,' deg ').replace(/®/g,'(R)').replace(/—/g,'-').replace(/–/g,'-');
    const hdr=()=>{
      if(lh.logo){try{pdf.addImage(lh.logo,'JPEG',42,24,104,79);}catch{}}
      pdf.setTextColor(21,61,99);pdf.setFont('times','bold');pdf.setFontSize(24);pdf.text(lh.company,W-42,56,{align:'right'});
      pdf.setTextColor(89,89,89);pdf.setFont('helvetica','normal');pdf.setFontSize(9.5);pdf.text(lh.leaders,W-42,74,{align:'right'});
      pdf.setDrawColor(21,61,99);pdf.setLineWidth(1.5);pdf.line(42,108,W-42,108);
      if(title){pdf.setTextColor(21,61,99);pdf.setFont('helvetica','bold');pdf.setFontSize(10.5);pdf.text(pdf.splitTextToSize(clean(title),W-88)[0]||'',42,126);}
    };
    const ftr=(p,tot)=>{
      pdf.setDrawColor(21,61,99);pdf.setLineWidth(1);pdf.line(42,H-84,W-42,H-84);
      pdf.setTextColor(45,55,72);pdf.setFont('helvetica','normal');pdf.setFontSize(9);
      pdf.text(lh.address,42,H-65);pdf.text(lh.phone,42,H-52);pdf.text(lh.email,42,H-39);
      pdf.setTextColor(130,140,155);pdf.setFontSize(8);pdf.text(`Page ${p} of ${tot}`,42,H-22);
      if(lh.seal){try{pdf.addImage(lh.seal,'JPEG',W-102,H-80,60,60);}catch{}}
    };
    hdr(); pdf.setTextColor(25,30,38); pdf.setFontSize(10);
    let y=146;
    pdf.splitTextToSize(clean(body),W-90).forEach(ln=>{
      if(y>H-100){pdf.addPage();hdr();y=146;pdf.setTextColor(25,30,38);pdf.setFontSize(10);}
      const b=/^(PART \d|PHASE \d|SECTION \d|STEP \d|\d\.\s?[A-Z]|TOTAL|WARRANTY|EFFECTIVE|FACILITY)/i.test(ln.trim());
      pdf.setFont('helvetica',b?'bold':'normal');pdf.text(ln,42,y);y+=13.5;
    });
    const n=pdf.internal.getNumberOfPages();for(let i=1;i<=n;i++){pdf.setPage(i);ftr(i,n);}
    return {pdf,filename,base64:pdf.output('datauristring').split(',')[1]};
  }

  function getAllDocs(){
    const base=[...(window.LAW_DOCS?.ITEMS||[])], cust=getCustom();
    Object.keys(cust).forEach(k=>{if(!base.find(x=>x.id===k)) base.push({id:k,icon:'📝',name:cust[k].name||'Custom Doc',sub:'Saved custom doc'});});
    return base;
  }

  function openDoc(id){
    activeId=id;
    const cust=getCustom()[id], def=window.LAW_DOCS.build(id,getCtx());
    document.getElementById('de-title').value=cust?cust.title:def.title;
    document.getElementById('de-body').value=cust?cust.body:def.body;
    document.getElementById('de-tag').textContent=cust?'SAVED EDIT':'VERBATIM MASTER';
    document.getElementById('de-reset').style.display=window.LAW_DOCS.BUILDERS[id]?'inline-block':'none';
    document.getElementById('doc-modal').classList.add('open');
  }

  function openQuoteLetterhead(){
    const b=window.LAW.getLastBid?.();
    const dt=new Date().toLocaleDateString('en-US');
    activeId='__quote__';
    document.getElementById('de-title').value=b?`${b.client} - ${b.room} Proposal (${dt})`:`Lay A Weigh® Commercial Proposal (${dt})`;
    document.getElementById('de-body').value=b?`Date: ${dt}\nFacility: ${b.client} | Area: ${b.room}\n\nPlease find our commercial proposal for the ${b.room} project below.\nWe request that the facility provide a waste receptacle on-site for our use during this project.\n\n1. ${b.room}: ${b.scope.name}\nPricing based on ${b.totSqft.toLocaleString()} sq ft measurement.\nEstimated Schedule: ${b.calDays} Calendar Days On-Site (${b.shift}-hour shift basis).\n\nTOTAL INVESTMENT: $${Number(b.total).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})} ($${b.psf.toFixed(2)} / sq ft)\n(Mobilization, freight, and site logistics are included in the total above.)\n\nWARRANTY: Covered by our ${b.scope.warr}.\n\nBest regards,\nSeth McNab, COO | The Bespoke Renewal, LLC | (254) 265-5275`:'Type your quote here...';
    document.getElementById('de-tag').textContent='QUOTE';
    document.getElementById('de-reset').style.display='none';
    document.getElementById('doc-modal').classList.add('open');
  }

  function renderGrid(){
    const host=document.getElementById('doc-grid'); if(!host) return;
    const cust=getCustom();
    host.innerHTML=getAllDocs().map(it=>`<button type='button' class='doc-tile ${cust[it.id]?'edited':''}' data-oid='${esc(it.id)}'><span class='di'>${it.icon}</span><b>${esc(it.name)}</b><small>${cust[it.id]?'Saved edit':esc(it.sub)}</small></button>`).join('')
      +`<button type='button' class='doc-tile' id='btn-new-doc' style='border-style:dashed'><span class='di'>➕</span><b>New Custom Doc</b><small>Write &amp; store</small></button>`;
    host.querySelectorAll('[data-oid]').forEach(b=>b.onclick=()=>openDoc(b.dataset.oid));
    document.getElementById('btn-new-doc').onclick=()=>{
      const name=prompt('New Document Name:'); if(!name) return;
      const id='cust_'+Date.now(), c=getCustom();
      c[id]={name,title:name.toUpperCase(),body:''}; setCustom(c); renderGrid(); openDoc(id);
    };
  }

  function renderScans(){
    const host=document.getElementById('vault-scan-list'); if(!host) return;
    const q=(document.getElementById('vs-search')?.value||'').trim().toLowerCase();
    const all=getWorkScans();
    const shown=all.filter(x=>!q||[x.title,x.folder,x.tag,x.text,x.date].join(' ').toLowerCase().includes(q));
    document.getElementById('vs-count').textContent=`${shown.length} work scans`;
    if(!shown.length){
      host.innerHTML=`<div class='muted' style='text-align:center;padding:18px'>No Work scans found yet.<br>Scan files under <b>The Bespoke Renewal</b> in your <b>Vault Database</b> app and they appear here automatically.</div>`;
      return;
    }
    host.innerHTML=shown.map(x=>`<div class='saved-item' style='align-items:flex-start'><div style='flex:1;min-width:0'><div><span class='acr'>${esc(x.folder||'Scan')}</span><b style='font-size:13px'>${esc(x.title)}</b></div><div class='muted' style='margin-top:2px'>${esc(x.date||'')}${x.tag?' • '+esc(x.tag):''}</div>${x.text?`<div style='font-size:11px;color:#cbd5e1;margin-top:4px'>${esc(x.text.slice(0,120))}...</div>`:''}</div><div style='display:flex;flex-direction:column;gap:5px'><button data-vread='${x.id}'>Read</button>${x.driveLink?`<button data-vdrv='${esc(x.driveLink)}' style='color:#fbbf24'>Drive</button>`:''}</div></div>`).join('');
    host.querySelectorAll('[data-vdrv]').forEach(b=>b.onclick=()=>window.open(b.dataset.vdrv,'_blank'));
    host.querySelectorAll('[data-vread]').forEach(b=>b.onclick=()=>{
      const it=all.find(s=>s.id===b.dataset.vread); if(!it) return;
      activeId='__quote__';
      document.getElementById('de-title').value=it.title;
      document.getElementById('de-body').value=it.text||'(No OCR text extracted)';
      document.getElementById('de-tag').textContent='VAULT SCAN';
      document.getElementById('de-reset').style.display='none';
      document.getElementById('doc-modal').classList.add('open');
    });
  }

  function setSub(v){
    subView=v;
    document.querySelectorAll('#docs-subtabs button').forEach(b=>b.classList.toggle('active',b.dataset.ds===v));
    document.getElementById('docs-pane-master').style.display=v==='docs'?'block':'none';
    document.getElementById('docs-pane-scans').style.display=v==='scans'?'block':'none';
    if(v==='scans') renderScans();
  }

  function mount(){
    if(mounted){renderGrid();renderScans();return;} mounted=true;
    const sec=document.getElementById('view-docs'); if(!sec) return;
    sec.innerHTML=`
      <div class='tabs-mini' id='docs-subtabs'>
        <button class='active' data-ds='docs'>TBR Master Sheets</button>
        <button data-ds='scans'>Scanned Files (Vault)</button>
      </div>
      <div id='docs-pane-master'>
        <div class='card'>
          <div class='card-h'><div class='card-title'>Client Fill Info</div><select id='d-tier' style='width:auto;padding:6px 8px;font-size:12px'><option value='new'>New Install (2-Yr)</option><option value='retop'>Retop (1-Yr)</option></select></div>
          <div class='grid2'><div><label>Client / Facility</label><input id='d-client' placeholder='Optional'></div><div><label>Client Email</label><input id='d-email' type='email' placeholder='Optional'></div></div>
          <div class='mt8'><label>Barn / Area</label><input id='d-room' placeholder='Optional'></div>
          <button type='button' class='btn primary full mt10' id='btn-lh-open'><b>Custom Quote Letterhead PDF</b><small>Pulls active Bid onto TBR letterhead</small></button>
        </div>
        <div class='card'>
          <div class='card-h'><div class='card-title'>TBR Master Sheets</div><small class='muted'>Tap any icon to read or edit</small></div>
          <div class='doc-grid' id='doc-grid'></div>
        </div>
      </div>
      <div id='docs-pane-scans' style='display:none'>
        <div class='card'>
          <div class='card-h'><div class='card-title'>Work Scans (From Vault)</div><small id='vs-count' class='muted'></small></div>
          <input id='vs-search' placeholder='Search scanned invoices, zoos, notes...' style='margin-bottom:9px'>
          <div class='btn-row' style='margin-top:0;margin-bottom:10px'>
            <button type='button' class='btn-sm gold' id='vs-open-app'>Open Vault Scanner</button>
            <button type='button' class='btn-sm' id='vs-refresh'>Refresh List</button>
          </div>
          <div id='vault-scan-list'></div>
        </div>
      </div>
      <div class='modal-bg' id='doc-modal'>
        <div class='modal-box'>
          <div class='card-h'><div class='card-title' id='de-tag'>DOCUMENT</div><button type='button' class='btn-sm' id='de-close'>✕</button></div>
          <label>Title</label><input id='de-title'>
          <label class='mt8'>Document Text (Editable)</label><textarea id='de-body' rows='13' style='font-size:12px;line-height:1.45'></textarea>
          <div class='btn-row'>
            <button type='button' class='btn primary' id='de-pdf'><b>Download PDF</b><small>TBR Letterhead</small></button>
            <button type='button' class='btn green' id='de-save'><b>Save Changes</b><small>Stored + Drive sync</small></button>
          </div>
          <div class='btn-row3 mt8'>
            <button type='button' class='btn-sm' id='de-gmail'>Gmail Draft</button>
            <button type='button' class='btn-sm' id='de-copy'>Copy Text</button>
            <button type='button' class='btn-sm' id='de-reset'>Reset</button>
          </div>
        </div>
      </div>`;
    document.querySelectorAll('#docs-subtabs button').forEach(b=>b.onclick=()=>setSub(b.dataset.ds));
    document.getElementById('vs-search').addEventListener('input',renderScans);
    document.getElementById('vs-refresh').onclick=()=>{renderScans();window.LAW.toast('Refreshed scans');};
    document.getElementById('vs-open-app').onclick=()=>window.open('https://badpeachring.github.io/Database/','_blank');
    document.getElementById('btn-lh-open').onclick=openQuoteLetterhead;
    document.getElementById('de-close').onclick=()=>document.getElementById('doc-modal').classList.remove('open');
    document.getElementById('de-save').onclick=()=>{
      if(activeId==='__quote__'){window.LAW.toast('Download PDF or Copy Text');return;}
      const c=getCustom(), item=getAllDocs().find(x=>x.id===activeId);
      c[activeId]={name:item?.name||document.getElementById('de-title').value,title:document.getElementById('de-title').value,body:document.getElementById('de-body').value};
      setCustom(c); renderGrid(); document.getElementById('de-tag').textContent='SAVED'; window.LAW.toast('Saved');
    };
    document.getElementById('de-reset').onclick=()=>{
      if(!confirm('Revert edits back to verbatim master?'))return;
      const c=getCustom(); delete c[activeId]; setCustom(c); renderGrid(); openDoc(activeId); window.LAW.toast('Reverted');
    };
    document.getElementById('de-copy').onclick=()=>navigator.clipboard.writeText(document.getElementById('de-title').value+'\n\n'+document.getElementById('de-body').value).then(()=>window.LAW.toast('Copied'));
    document.getElementById('de-pdf').onclick=()=>{
      if(!window.jspdf) return window.LAW.toast('PDF loading...');
      const t=document.getElementById('de-title').value, b=document.getElementById('de-body').value;
      const slug=(document.getElementById('d-client').value||'TBR').replace(/[^a-z0-9]+/gi,'_').slice(0,20);
      const o=makeLetterheadPdf(t,b,`TBR_${slug}_${activeId.replace(/[^a-z0-9]/gi,'')}.pdf`);
      o.pdf.save(o.filename); window.LAW.toast('Letterhead PDF downloaded');
    };
    document.getElementById('de-gmail').onclick=async()=>{
      if(!window.jspdf) return window.LAW.toast('PDF loading...');
      const t=document.getElementById('de-title').value, b=document.getElementById('de-body').value, em=document.getElementById('d-email').value.trim();
      const slug=(document.getElementById('d-client').value||'TBR').replace(/[^a-z0-9]+/gi,'_').slice(0,20);
      const o=makeLetterheadPdf(t,b,`TBR_${slug}.pdf`);
      if(window.LAW_CLOUD?.isConnected()){const ok=await window.LAW_CLOUD.createGmailDraft(em,`The Bespoke Renewal — ${t}`,`Hi,\n\nPlease find attached ${t}.\n\nSeth McNab, COO | (254) 265-5275`,[o]); if(ok) window.LAW.toast('Draft saved in Gmail');}
      else{o.pdf.save(o.filename); window.LAW.toast('PDF saved — sign into Rates > Cloud Sync for Gmail drafts');}
    };
    const bidLh=document.getElementById('btn-to-letterhead');
    if(bidLh) bidLh.onclick=()=>{window.LAW.switchView('docs'); setTimeout(openQuoteLetterhead,40);};
    renderGrid(); renderScans();
  }

  window.LAW_DOCS_HUB={loadFacility:z=>{mount();document.getElementById('d-client').value=z.name||'';document.getElementById('d-room').value=z.species||'';const em=(z.phone||'').match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);document.getElementById('d-email').value=em?em[0]:'';window.LAW.toast('Loaded '+z.name);}};
  window.addEventListener('law:view',e=>{if(e.detail==='docs') mount();});
  mount();
})();
