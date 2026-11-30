(()=>{
  const SCAN_KEY='law_scans_v1', DIAG_KEY='law_diags_v1', ZOO_KEY='law_zoos_v1';
  let mounted=false, subTab='ocr', pendingThumb='', batchBusy=false;
  const getArr=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]');}catch{return[];}};
  const setArr=(k,a)=>localStorage.setItem(k,JSON.stringify(a));

  function makeThumbFromDataUrl(dataUrl){
    return new Promise(res=>{
      const img=new Image();
      img.onload=()=>{const sc=Math.min(1,520/img.width), cv=document.createElement('canvas'); cv.width=Math.round(img.width*sc); cv.height=Math.round(img.height*sc); cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height); res(cv.toDataURL('image/jpeg',0.65));};
      img.onerror=()=>res(''); img.src=dataUrl;
    });
  }
  function fileToDataUrl(file){return new Promise(res=>{const rd=new FileReader(); rd.onload=e=>res(e.target.result||''); rd.onerror=()=>res(''); rd.readAsDataURL(file);});}

  async function pdfToImages(file){
    if(!window.pdfjsLib){
      await new Promise((res,rej)=>{const s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.onload=res; s.onerror=rej; document.head.appendChild(s);});
      window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    const pdf=await window.pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
    const out=[], maxP=Math.min(pdf.numPages,20);
    for(let p=1;p<=maxP;p++){
      const page=await pdf.getPage(p), vp=page.getViewport({scale:1.6}), cv=document.createElement('canvas');
      cv.width=vp.width; cv.height=vp.height;
      await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
      out.push({dataUrl:cv.toDataURL('image/jpeg',0.82),label:`${file.name.replace(/\.pdf$/i,'')} (p${p})`});
    }
    return out;
  }

  function smartAnalyze(text,rawName){
    const low=(text||'').toLowerCase(), zoos=getArr(ZOO_KEY);
    let fac='';
    for(const z of zoos){
      const nm=(z.name||'').toLowerCase();
      if(nm.length>=4 && low.includes(nm)){fac=z.name; break;}
      const core=nm.replace(/\b(the|zoo|and|aquarium|botanical|gardens|conservation|society|wildlife|park|county|national|zoological)\b/g,'').trim();
      if(core.length>=5 && low.includes(core)){fac=z.name; break;}
    }
    if(!fac){const m=(text||'').match(/([A-Z][A-Za-z'&\-\s]{2,28}\s(?:Zoo|Aquarium|Wildlife|Sanctuary|Safari|BioPark|Manor|Center))/); if(m) fac=m[1].trim();}
    const yrM=(text||'').match(/\b(199\d|20[0-3]\d)\b/), yr=yrM?yrM[1]:'';
    let docType='Document', folder='01_Historical';
    if(/invoice|bill to|amount due|total due|balance|payment/i.test(low)){docType='Invoice'; folder='01_Historical';}
    else if(/warranty|contract|agreement|addendum|sign-off|signature/i.test(low)){docType='Contract / Warranty'; folder='04_Contracts';}
    else if(/rebound|tramex|mver|moisture|audit|diagnostic|delamination/i.test(low)){docType='Field Audit'; folder='03_Diagnostics';}
    else if(/quote|proposal|bid|estimate|spec|questionnaire|mobilization/i.test(low)){docType='Bid / Quote'; folder='02_Bids_&_Specs';}
    const emM=(text||'').match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i), phM=(text||'').match(/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
    const contact=[emM?emM[0]:'',phM?phM[0]:''].filter(Boolean).join(' • ');
    const cleanRaw=(rawName||'').replace(/\.[^.]+$/,'');
    const isJunk=/^\d{8,}$|^IMG_|^PXL_|^Screenshot|^image/i.test(cleanRaw)||!cleanRaw;
    let title='';
    if(fac) title=`${fac} — ${docType}${yr?' ('+yr+')':''}`;
    else if(!isJunk) title=cleanRaw;
    else {const fl=(text||'').split(/\r?\n/).map(l=>l.trim()).find(l=>l.length>=5&&/[a-zA-Z]{3}/.test(l)); title=fl?fl.slice(0,42):`${docType}${yr?' ('+yr+')':''} — ${new Date().toLocaleDateString('en-US')}`;}
    return {title,facility:fac,folder,contact};
  }

  function saveScanRecord(rec){
    const arr=getArr(SCAN_KEY);
    arr.unshift({id:'s_'+Date.now()+'_'+Math.floor(Math.random()*999),date:new Date().toLocaleDateString('en-US'),...rec});
    try{setArr(SCAN_KEY,arr);}catch{arr[0].thumb=''; setArr(SCAN_KEY,arr); window.LAW.toast('Storage tight — saved text only');}
    window.LAW_DOCS_HUB?.refreshVault?.();
  }

  async function processSingleImage(dataUrl,rawName,autoSave,idxLabel=''){
    const st=document.getElementById('sc-status'), thumb=await makeThumbFromDataUrl(dataUrl);
    if(thumb){pendingThumb=thumb; document.getElementById('sc-thumb-img').src=thumb; document.getElementById('sc-thumb-prev').style.display='block';}
    let text='';
    if(window.Tesseract){
      if(st) st.textContent=`${idxLabel}OCR 0%`;
      try{const res=await window.Tesseract.recognize(dataUrl,'eng',{logger:m=>{if(m.status==='recognizing text'&&st) st.textContent=`${idxLabel}OCR ${Math.round(m.progress*100)}%`;}}); text=(res.data.text||'').trim();}catch{}
    }
    const meta=smartAnalyze(text,rawName);
    if(autoSave){saveScanRecord({title:meta.title,facility:meta.facility,folder:meta.folder,contact:meta.contact,text,thumb}); return meta;}
    document.getElementById('sc-title').value=meta.title; document.getElementById('sc-fac').value=meta.facility;
    document.getElementById('sc-folder').value=meta.folder; document.getElementById('sc-contact').value=meta.contact;
    document.getElementById('sc-text').value=text;
    const tag=document.getElementById('sc-auto-tag');
    if(tag){tag.textContent=meta.facility?`Auto-matched: ${meta.facility} • ${meta.folder}`:`Auto-named: ${meta.title} • ${meta.folder}`; tag.style.display='block';}
    if(st) st.textContent='AUTO-TAGGED';
    return meta;
  }

  async function handleFiles(fileList){
    const files=[...(fileList||[])]; if(!files.length||batchBusy) return;
    batchBusy=true;
    const st=document.getElementById('sc-status'), autoSave=!!document.getElementById('sc-autosave')?.checked||files.length>1;
    try{
      const jobs=[];
      for(const f of files){
        if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){if(st) st.textContent='READING PDF...'; (await pdfToImages(f)).forEach(pg=>jobs.push({dataUrl:pg.dataUrl,name:pg.label}));}
        else{const du=await fileToDataUrl(f); if(du) jobs.push({dataUrl:du,name:f.name});}
      }
      const multi=jobs.length>1||autoSave;
      for(let i=0;i<jobs.length;i++){await processSingleImage(jobs[i].dataUrl,jobs[i].name,multi,jobs.length>1?`[${i+1}/${jobs.length}] `:'');}
      if(multi){
        pendingThumb=''; if(st) st.textContent=`SAVED ${jobs.length}`;
        const tag=document.getElementById('sc-auto-tag');
        if(tag){tag.textContent=`✓ Auto-tagged & filed ${jobs.length} page(s) straight into Master Vault!`; tag.style.display='block';}
        window.LAW.toast(`Auto-filed ${jobs.length} page(s) into Vault!`);
      }else{window.LAW.toast('Auto-tagged! Review below or tap Save');}
    }catch(e){if(st) st.textContent='ERROR'; window.LAW.toast('Scan error: '+(e.message||'try clearer scan'));}
    batchBusy=false;
  }

  function evalDiag(){
    const reb=parseFloat(document.getElementById('dg-reb')?.value)||0, mver=parseFloat(document.getElementById('dg-mver')?.value)||0, trm=parseFloat(document.getElementById('dg-trm')?.value)||0, age=parseFloat(document.getElementById('dg-age')?.value)||0, bond=document.getElementById('dg-bond')?.value||'Solid';
    const pct=reb>0?Math.round((reb/16)*100):0;
    let rebTxt='Enter rebound (16″ = fresh baseline)';
    if(reb>=13.5) rebTxt=`${pct}% cushion (${reb}″) — Strong core! Retop ~8+ yrs.`;
    else if(reb>=11) rebTxt=`${pct}% cushion (${reb}″) — Viable for retop; check Yr 4.`;
    else if(reb>0) rebTxt=`${pct}% cushion (${reb}″) — Hardened; recommend Rip-Out.`;
    let mTxt='Enter ASTM F1869 MVER (lb)';
    if(mver>15) mTxt=`${mver} lb — STOP! Exceeds 15 lb VRP-111 max.`;
    else if(mver>10) mTxt=`${mver} lb — Needs 2-Coat VRP-111 (15 lb block).`;
    else if(mver>3) mTxt=`${mver} lb — Needs 1-Coat VRP-111 (10 lb block).`;
    else if(mver>0) mTxt=`${mver} lb — Standard slab (<=3 lb).`;
    let tTxt=trm>0?(trm<=4.5?`Tramex ${trm}% — PASS (<=4.5%)`:`Tramex ${trm}% — WET (>4.5%) Run fans`):'Tramex optional';
    document.getElementById('dg-live').innerHTML=`<div class='kv'><span>Rebound</span><b style='color:${reb>=11?'#34d399':'#fbbf24'}'>${rebTxt}</b></div><div class='kv'><span>Moisture</span><b style='color:${mver>15?'#f87171':mver>3?'#fbbf24':'#34d399'}'>${mTxt}</b></div><div class='kv'><span>Tramex</span><b style='color:${trm>4.5?'#f87171':'#34d399'}'>${tTxt}</b></div><div class='kv'><span>Bond / Age</span><b>${bond}${age?' • '+age+'y':''}</b></div>`;
    return {reb,pct,mver,trm,age,bond,rebTxt,mTxt,tTxt};
  }

  function switchSub(t){subTab=t; document.querySelectorAll('#sc-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.st===t)); ['ocr','diag','sync'].forEach(k=>{const p=document.getElementById('sc-p-'+k); if(p) p.style.display=(k===t?'block':'none');}); if(t==='sync') window.dispatchEvent(new CustomEvent('law:sync-mount'));}

  function mount(){
    if(mounted) return; mounted=true;
    const sec=document.getElementById('view-scan'); if(!sec) return;
    sec.innerHTML=`
      <div class='tabs-mini' id='sc-tabs'><button class='active' data-st='ocr'>📷 Auto-Scan</button><button data-st='diag'>🔬 Field Audit</button><button data-st='sync'>☁️ Cloud Sync</button></div>
      <div id='sc-p-ocr'>
        <div class='guide-box'><b>Zero-Typing Auto-Scanner:</b> Snap a photo OR select a multi-page PDF / batch of scans from your <b>HP DeskJet 4200e</b> (35-page top feeder). It auto-matches the Zoo name, auto-titles the file, picks the folder, and files every page into your <b>Vault</b>.</div>
        <div class='card'>
          <div class='card-h'><div class='card-title'>Zero-Typing Scanner</div><span class='pill' id='sc-status'>READY</span></div>
          <label class='btn primary' style='width:100%;text-align:center;align-items:center;margin-bottom:8px;text-transform:none'><b>📷 Snap Photo or Drop HP Scanner PDF / Batch</b><small>Camera, Gallery Batch, or Multi-Page PDFs — Zero Typing</small><input type='file' id='sc-file' accept='image/*,.pdf,application/pdf' multiple style='display:none'></label>
          <label class='chk' style='width:100%;margin-bottom:8px'><input type='checkbox' id='sc-autosave' checked> ⚡ Auto-Name, Auto-Tag Zoo &amp; Save Straight to Vault</label>
          <div id='sc-auto-tag' style='display:none;font-size:12px;font-weight:700;color:#34d399;background:rgba(16,185,129,.12);border:1px solid #10b981;border-radius:9px;padding:8px 10px;margin-bottom:8px'></div>
          <div id='sc-thumb-prev' style='display:none;margin-bottom:8px;text-align:center'><img id='sc-thumb-img' src='' style='max-height:140px;border-radius:8px;border:1px solid #f59e0b'></div>
          <details class='adv-box'><summary><span>✏️ Optional Manual Override (Title, Zoo, Folder, Text)</span><span class='pill'>Auto</span></summary><div class='adv-body'><div class='grid2'><div><label>Document Title</label><input id='sc-title' placeholder='Auto-filled'></div><div><label>Facility / Zoo</label><input id='sc-fac' placeholder='Auto-matched from 60 zoos'></div></div><div class='grid2' style='margin-top:8px'><div><label>Folder</label><select id='sc-folder'><option>01_Historical</option><option>02_Bids_&amp;_Specs</option><option>03_Diagnostics</option><option>04_Contracts</option></select></div><div><label>Contact / Phone</label><input id='sc-contact' placeholder='Auto-extracted'></div></div><div style='margin-top:8px'><label>Extracted Searchable Text</label><textarea id='sc-text' rows='4' placeholder='OCR text...'></textarea></div><button type='button' class='btn green' id='sc-save' style='width:100%;margin-top:8px'><b>✓ Save Manual Edits to Vault</b><small>Only needed if Auto-Save is off</small></button></div></details>
          <div class='btn-row'><button type='button' class='btn green' id='sc-view-vault'><b>🗄️ Open Master Vault →</b><small>Browse &amp; search scans</small></button><button type='button' class='btn' id='sc-clear'><b>Clear Preview</b><small>Next batch</small></button></div>
        </div>
        <details class='card adv-card'><summary class='card-h' style='margin:0;cursor:pointer'><div class='card-title'>🖨️ HP DeskJet 4200e Batch Scan Guide</div><span class='pill'>35-Pg ADF</span></summary><div style='font-size:12px;color:#cbd5e1;line-height:1.5;margin-top:8px'><b>1.</b> Stack up to <b>35 pages</b> face-up in your DeskJet 4200e top feeder (or lay stapled pages on the flatbed glass).<br><b>2.</b> Open the free <b>HP Smart</b> app → tap <b>Printer Scan</b> → scan the stack and tap <b>Save as PDF</b> (or JPEG) to your phone.<br><b>3.</b> Tap the orange button above and pick that PDF — Lay A Weigh® splits every page, runs OCR, auto-matches the zoo, and files all of them straight into your Vault.</div></details>
      </div>
      <div id='sc-p-diag' style='display:none'>
        <div class='guide-box'><b>Field Audit Logger:</b> Log 4-lb ball rebound (36″ drop vs 16″ baseline), ASTM MVER, and Tramex %. Saved audits appear automatically in your <b>Vault</b>.</div>
        <div class='card'><div class='card-h'><div class='card-title'>Rebound &amp; Moisture Logger</div></div><div class='grid2'><div><label>Facility / Zoo</label><input id='dg-fac' placeholder='Facility name'></div><div><label>Barn / Stall</label><input id='dg-area' placeholder='e.g. Rhino Stalls 2-4'></div></div><div class='grid3' style='margin-top:8px'><div><label>Rebound (in)</label><input id='dg-reb' type='number' step='0.5' placeholder='0'></div><div><label>MVER (lb)</label><input id='dg-mver' type='number' step='0.1' placeholder='0'></div><div><label>Tramex (%)</label><input id='dg-trm' type='number' step='0.1' placeholder='0'></div></div><div class='grid2' style='margin-top:8px'><div><label>Bond</label><select id='dg-bond'><option>Solid</option><option>Localized Hollows (&lt;15%)</option><option>Widespread Delamination (&gt;15%)</option></select></div><div><label>Floor Age (Yrs)</label><input id='dg-age' type='number' placeholder='0'></div></div><div id='dg-live' style='margin-top:10px'></div><button type='button' class='btn green' id='dg-save' style='width:100%;margin-top:10px'><b>✓ Save Audit to Vault</b><small>Searchable in Master Vault</small></button><div class='btn-row'><button type='button' class='btn primary' id='dg-script'><b>Copy Client Script</b><small>Curator summary</small></button><button type='button' class='btn' id='dg-view-vault'><b>Open Vault →</b><small>View saved audits</small></button></div></div>
      </div>
      <div id='sc-p-sync' style='display:none'><div id='sync-panel'></div></div>`;
    document.querySelectorAll('#sc-tabs button').forEach(b=>b.onclick=()=>switchSub(b.dataset.st));
    document.getElementById('sc-view-vault').onclick=()=>{window.LAW.switchView('docs'); setTimeout(()=>window.LAW_DOCS_HUB?.openVaultCat?.('scan'),30);};
    document.getElementById('dg-view-vault').onclick=()=>{window.LAW.switchView('docs'); setTimeout(()=>window.LAW_DOCS_HUB?.openVaultCat?.('audit'),30);};
    document.getElementById('sc-file').onchange=e=>{handleFiles(e.target.files); e.target.value='';};
    document.getElementById('sc-save').onclick=()=>{const title=document.getElementById('sc-title').value.trim()||'Scanned Page', text=document.getElementById('sc-text').value.trim(); if(!text&&!pendingThumb) return window.LAW.toast('Snap a photo or add notes first'); saveScanRecord({title,facility:document.getElementById('sc-fac').value.trim(),folder:document.getElementById('sc-folder').value,contact:document.getElementById('sc-contact').value.trim(),text,thumb:pendingThumb}); pendingThumb=''; document.getElementById('sc-thumb-prev').style.display='none'; ['sc-title','sc-fac','sc-contact','sc-text'].forEach(id=>document.getElementById(id).value=''); document.getElementById('sc-status').textContent='SAVED'; window.LAW.toast('Saved to Master Vault!');};
    document.getElementById('sc-clear').onclick=()=>{pendingThumb=''; document.getElementById('sc-thumb-prev').style.display='none'; document.getElementById('sc-auto-tag').style.display='none'; ['sc-title','sc-fac','sc-contact','sc-text'].forEach(id=>document.getElementById(id).value=''); document.getElementById('sc-status').textContent='READY';};
    ['dg-reb','dg-mver','dg-trm','dg-age','dg-bond'].forEach(id=>document.getElementById(id).addEventListener('input',evalDiag));
    document.getElementById('dg-save').onclick=()=>{const ev=evalDiag(), arr=getArr(DIAG_KEY); arr.unshift({id:'d_'+Date.now(),fac:document.getElementById('dg-fac').value.trim()||'Facility',area:document.getElementById('dg-area').value.trim()||'Barn',date:new Date().toLocaleDateString('en-US'),...ev}); setArr(DIAG_KEY,arr); window.LAW_DOCS_HUB?.refreshVault?.(); window.LAW.toast('Audit saved to Vault!');};
    document.getElementById('dg-script').onclick=()=>{const ev=evalDiag(), fac=document.getElementById('dg-fac').value.trim()||'your facility', area=document.getElementById('dg-area').value.trim()||'the enclosure'; navigator.clipboard.writeText(`Following up on our diagnostic walkthrough of ${area} at ${fac}, our 4-lb steel ball rebound test (36″ drop vs 16″ fresh baseline) measured ${ev.reb||'—'}″ (${ev.pct}% cushion retained). Acoustic bond: ${ev.bond}. Moisture: ${ev.mTxt}.`).then(()=>window.LAW.toast('Client script copied!'));};
    evalDiag(); window.dispatchEvent(new CustomEvent('law:sync-mount'));
  }
  window.addEventListener('law:view',e=>{if(e.detail==='scan') mount();});
  window.addEventListener('law:open-sync',()=>{mount(); switchSub('sync');});
  window.addEventListener('law:open-scan',()=>{mount(); switchSub('ocr');});
  mount();
})();