(()=>{
  const SCAN_KEY='law_scans_v1', DIAG_KEY='law_diags_v1';
  let mounted=false, subTab='ocr', pendingThumb='';
  const getArr=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]');}catch{return[];}};
  const setArr=(k,a)=>localStorage.setItem(k,JSON.stringify(a));

  function makeThumb(file){
    return new Promise(res=>{
      const rd=new FileReader();
      rd.onload=e=>{
        const img=new Image();
        img.onload=()=>{
          const sc=Math.min(1,520/img.width), cv=document.createElement('canvas');
          cv.width=Math.round(img.width*sc); cv.height=Math.round(img.height*sc);
          cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
          res(cv.toDataURL('image/jpeg',0.65));
        };
        img.onerror=()=>res(''); img.src=e.target.result;
      };
      rd.onerror=()=>res(''); rd.readAsDataURL(file);
    });
  }

  function evalDiag(){
    const reb=parseFloat(document.getElementById('dg-reb')?.value)||0;
    const mver=parseFloat(document.getElementById('dg-mver')?.value)||0;
    const trm=parseFloat(document.getElementById('dg-trm')?.value)||0;
    const age=parseFloat(document.getElementById('dg-age')?.value)||0;
    const bond=document.getElementById('dg-bond')?.value||'Solid';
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

  function switchSub(t){
    subTab=t;
    document.querySelectorAll('#sc-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.st===t));
    ['ocr','diag','sync'].forEach(k=>{const p=document.getElementById('sc-p-'+k); if(p) p.style.display=(k===t?'block':'none');});
    if(t==='sync') window.dispatchEvent(new CustomEvent('law:sync-mount'));
  }

  function mount(){
    if(mounted) return; mounted=true;
    const sec=document.getElementById('view-scan'); if(!sec) return;
    sec.innerHTML=`
      <div class='tabs-mini' id='sc-tabs'>
        <button class='active' data-st='ocr'>📷 Scan In</button>
        <button data-st='diag'>🔬 Field Audit</button>
        <button data-st='sync'>☁️ Cloud Sync</button>
      </div>
      <div id='sc-p-ocr'>
        <div class='guide-box'><b>Dedicated Paper Scanner:</b> Snap a photo of any invoice, spec sheet, or contract. It captures the page photo + searchable text and sends it straight into your <b>Vault</b>.</div>
        <div class='card'>
          <div class='card-h'><div class='card-title'>Scan Paper Into Vault</div><span class='pill' id='sc-status'>READY</span></div>
          <label class='btn primary' style='width:100%;text-align:center;align-items:center;margin-bottom:10px;text-transform:none'>
            <b>📷 Take Photo / Choose File to Scan</b>
            <small>Saves page photo + runs automatic OCR text</small>
            <input type='file' id='sc-file' accept='image/*' capture='environment' style='display:none'>
          </label>
          <div id='sc-thumb-prev' style='display:none;margin-bottom:10px;text-align:center'><img id='sc-thumb-img' src='' style='max-height:150px;border-radius:8px;border:1px solid #f59e0b'></div>
          <div class='grid2'>
            <div><label>Document Title</label><input id='sc-title' placeholder='e.g. 2012 Detroit Invoice'></div>
            <div><label>Facility / Zoo</label><input id='sc-fac' placeholder='e.g. Detroit Zoo'></div>
          </div>
          <details class='adv-box'>
            <summary><span>⚙️ Folder, Contact &amp; Extracted Text</span><span class='pill' id='sc-txt-pill'>Edit</span></summary>
            <div class='adv-body'>
              <div class='grid2' style='margin-bottom:8px'>
                <div><label>Folder</label><select id='sc-folder'><option>01_Historical</option><option>02_Bids_&amp;_Specs</option><option>03_Diagnostics</option><option>04_Contracts</option></select></div>
                <div><label>Contact / Phone</label><input id='sc-contact' placeholder='Optional'></div>
              </div>
              <label>Extracted Searchable Text</label>
              <textarea id='sc-text' rows='4' placeholder='OCR text appears here automatically...'></textarea>
            </div>
          </details>
          <button type='button' class='btn green' id='sc-save' style='width:100%;margin-top:10px'><b>✓ Save Page to Vault</b><small>Stores photo + text in your searchable Master Vault</small></button>
          <div class='btn-row'>
            <button type='button' class='btn' id='sc-view-vault'><b>Open Vault →</b><small>Browse &amp; search all scans</small></button>
            <button type='button' class='btn' id='sc-clear'><b>Clear Form</b><small>Next page</small></button>
          </div>
        </div>
      </div>
      <div id='sc-p-diag' style='display:none'>
        <div class='guide-box'><b>Field Audit Logger:</b> Log 4-lb ball rebound (36″ drop vs 16″ baseline), ASTM MVER, and Tramex %. Saved audits appear automatically in your <b>Vault</b>.</div>
        <div class='card'>
          <div class='card-h'><div class='card-title'>Rebound &amp; Moisture Logger</div></div>
          <div class='grid2'>
            <div><label>Facility / Zoo</label><input id='dg-fac' placeholder='Facility name'></div>
            <div><label>Barn / Stall</label><input id='dg-area' placeholder='e.g. Rhino Stalls 2-4'></div>
          </div>
          <div class='grid3' style='margin-top:8px'>
            <div><label>Rebound (in)</label><input id='dg-reb' type='number' step='0.5' placeholder='0'></div>
            <div><label>MVER (lb)</label><input id='dg-mver' type='number' step='0.1' placeholder='0'></div>
            <div><label>Tramex (%)</label><input id='dg-trm' type='number' step='0.1' placeholder='0'></div>
          </div>
          <div class='grid2' style='margin-top:8px'>
            <div><label>Bond</label><select id='dg-bond'><option>Solid</option><option>Localized Hollows (&lt;15%)</option><option>Widespread Delamination (&gt;15%)</option></select></div>
            <div><label>Floor Age (Yrs)</label><input id='dg-age' type='number' placeholder='0'></div>
          </div>
          <div id='dg-live' style='margin-top:10px'></div>
          <button type='button' class='btn green' id='dg-save' style='width:100%;margin-top:10px'><b>✓ Save Audit to Vault</b><small>Searchable in Master Vault</small></button>
          <div class='btn-row'>
            <button type='button' class='btn primary' id='dg-script'><b>Copy Client Script</b><small>Curator summary</small></button>
            <button type='button' class='btn' id='dg-view-vault'><b>Open Vault →</b><small>View saved audits</small></button>
          </div>
        </div>
      </div>
      <div id='sc-p-sync' style='display:none'><div id='sync-panel'></div></div>`;
    document.querySelectorAll('#sc-tabs button').forEach(b=>b.onclick=()=>switchSub(b.dataset.st));
    document.getElementById('sc-view-vault').onclick=()=>{window.LAW.switchView('docs'); setTimeout(()=>window.LAW_DOCS_HUB?.openVaultCat?.('scan'),30);};
    document.getElementById('dg-view-vault').onclick=()=>{window.LAW.switchView('docs'); setTimeout(()=>window.LAW_DOCS_HUB?.openVaultCat?.('audit'),30);};
    document.getElementById('sc-file').onchange=async e=>{
      const file=e.target.files?.[0]; if(!file) return;
      const st=document.getElementById('sc-status'); st.textContent='LOADING...';
      pendingThumb=await makeThumb(file);
      if(pendingThumb){document.getElementById('sc-thumb-img').src=pendingThumb; document.getElementById('sc-thumb-prev').style.display='block';}
      if(!document.getElementById('sc-title').value) document.getElementById('sc-title').value=file.name.replace(/\.[^.]+$/,'');
      if(!window.Tesseract){st.textContent='PHOTO OK'; return window.LAW.toast('Photo ready — OCR still loading');}
      st.textContent='OCR 0%';
      try{
        const res=await window.Tesseract.recognize(file,'eng',{logger:m=>{if(m.status==='recognizing text') st.textContent='OCR '+Math.round(m.progress*100)+'%';}});
        document.getElementById('sc-text').value=(res.data.text||'').trim();
        st.textContent='DONE'; document.getElementById('sc-txt-pill').textContent='Text Ready';
        window.LAW.toast('Photo + OCR ready — tap Save Page to Vault!');
      }catch{st.textContent='PHOTO OK'; window.LAW.toast('Photo kept (OCR skipped)');}
    };
    document.getElementById('sc-save').onclick=()=>{
      const title=document.getElementById('sc-title').value.trim()||'Scanned Page', text=document.getElementById('sc-text').value.trim();
      if(!text && !pendingThumb) return window.LAW.toast('Snap a photo or add notes first');
      const arr=getArr(SCAN_KEY);
      arr.unshift({id:'s_'+Date.now(),title,facility:document.getElementById('sc-fac').value.trim(),folder:document.getElementById('sc-folder').value,contact:document.getElementById('sc-contact').value.trim(),text,thumb:pendingThumb,date:new Date().toLocaleDateString('en-US')});
      try{setArr(SCAN_KEY,arr);}catch{arr[0].thumb=''; setArr(SCAN_KEY,arr); window.LAW.toast('Storage low — saved text only');}
      pendingThumb=''; document.getElementById('sc-thumb-prev').style.display='none';
      ['sc-title','sc-fac','sc-contact','sc-text','sc-file'].forEach(id=>document.getElementById(id).value='');
      document.getElementById('sc-status').textContent='SAVED'; document.getElementById('sc-txt-pill').textContent='Edit';
      window.LAW_DOCS_HUB?.refreshVault?.(); window.LAW.toast('Saved to Master Vault!');
    };
    document.getElementById('sc-clear').onclick=()=>{
      pendingThumb=''; document.getElementById('sc-thumb-prev').style.display='none';
      ['sc-title','sc-fac','sc-contact','sc-text','sc-file'].forEach(id=>document.getElementById(id).value='');
      document.getElementById('sc-status').textContent='READY'; document.getElementById('sc-txt-pill').textContent='Edit';
    };
    ['dg-reb','dg-mver','dg-trm','dg-age','dg-bond'].forEach(id=>document.getElementById(id).addEventListener('input',evalDiag));
    document.getElementById('dg-save').onclick=()=>{
      const ev=evalDiag(), arr=getArr(DIAG_KEY);
      arr.unshift({id:'d_'+Date.now(),fac:document.getElementById('dg-fac').value.trim()||'Facility',area:document.getElementById('dg-area').value.trim()||'Barn',date:new Date().toLocaleDateString('en-US'),...ev});
      setArr(DIAG_KEY,arr); window.LAW_DOCS_HUB?.refreshVault?.(); window.LAW.toast('Audit saved to Vault!');
    };
    document.getElementById('dg-script').onclick=()=>{
      const ev=evalDiag(), fac=document.getElementById('dg-fac').value.trim()||'your facility', area=document.getElementById('dg-area').value.trim()||'the enclosure';
      navigator.clipboard.writeText(`Following up on our diagnostic walkthrough of ${area} at ${fac}, our 4-lb steel ball rebound test (36″ drop vs 16″ fresh baseline) measured ${ev.reb||'—'}″ (${ev.pct}% cushion retained). Acoustic bond: ${ev.bond}. Moisture: ${ev.mTxt}.`).then(()=>window.LAW.toast('Client script copied!'));
    };
    evalDiag(); window.dispatchEvent(new CustomEvent('law:sync-mount'));
  }
  window.addEventListener('law:view',e=>{if(e.detail==='scan') mount();});
  window.addEventListener('law:open-sync',()=>{mount(); switchSub('sync');});
  window.addEventListener('law:open-scan',()=>{mount(); switchSub('ocr');});
  mount();
})();