(()=>{
  const ALLOWED='thebespokerenewal@gmail.com';
  const DEFAULT_CID='744394455846-q20ai91erndhf77ukrjr04530ergmh5r.apps.googleusercontent.com';
  const CID_KEY='law_google_cid_v1', MAIL_KEY='law_mail_mode_v1', SESS_KEY='law_google_sess_v2', DB_FILE='lay-a-weigh-db.json';
  const ARR_KEYS=['law_bids_v1','law_zoos_v1','law_boards_v1'];
  const OBJ_KEYS=['law_rates_v1','law_custom_docs_v1','law_lh_assets_v1'];
  const Q=String.fromCharCode(34);
  let token='', userEmail='', expiresAt=0;
  const getMailMode=()=>localStorage.getItem(MAIL_KEY)||'draft_only';
  const setMailMode=m=>localStorage.setItem(MAIL_KEY,m);
  const cleanCid=s=>String(s||'').replace(/\s+/g,'').trim();
  const minsLeft=()=>Math.max(0,Math.round((expiresAt-Date.now())/60000));
  const isValid=()=>!!(token&&userEmail&&expiresAt>Date.now());
  function saveSess(tk,em,exp){token=tk;userEmail=em;expiresAt=Date.now()+Math.max(300,(Number(exp)||3500)-60)*1000;localStorage.setItem(SESS_KEY,JSON.stringify({token,userEmail,expiresAt}));syncUI();}
  function clearSess(){token='';userEmail='';expiresAt=0;localStorage.removeItem(SESS_KEY);syncUI();}
  function restoreSess(){try{const s=JSON.parse(localStorage.getItem(SESS_KEY)||'null');if(s&&s.token&&(s.userEmail||'').toLowerCase()===ALLOWED&&s.expiresAt>Date.now()){token=s.token;userEmail=s.userEmail;expiresAt=s.expiresAt;}}catch{}}
  function setStatus(msg,ok=false){const el=document.getElementById('gs-status');if(el){el.textContent=msg;el.style.color=ok?'#34d399':'#fbbf24';}}
  function syncUI(){const ok=isValid();window.LAW?.updateCloudPill?.(ok,ok?`● Synced (${minsLeft()}m)`:'● Offline');setStatus(ok?`CONNECTED: ${userEmail} (${minsLeft()}m left)`:'Offline (local storage active)',ok);}
  function loadGis(){return new Promise((res,rej)=>{if(window.google?.accounts?.oauth2)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=res;s.onerror=()=>rej(new Error('GIS failed'));document.head.appendChild(s);});}
  async function connect(){
    const cid=cleanCid(document.getElementById('gs-cid')?.value||localStorage.getItem(CID_KEY)||DEFAULT_CID);
    localStorage.setItem(CID_KEY,cid);
    const scope=getMailMode()==='off'?'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/drive.file':'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/gmail.compose';
    setStatus('Opening Google sign-in...');
    try{await loadGis();}catch(e){setStatus(e.message);return;}
    google.accounts.oauth2.initTokenClient({client_id:cid,hint:ALLOWED,scope,callback:async resp=>{
      if(resp.error){setStatus('Auth error: '+resp.error);return;}
      const info=await(await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+resp.access_token}})).json();
      if((info.email||'').toLowerCase()!==ALLOWED){clearSess();alert('Restricted strictly to '+ALLOWED);return;}
      saveSess(resp.access_token,info.email,resp.expires_in);window.LAW.toast('Signed in!');
    }}).requestAccessToken();
  }
  function disconnect(){if(token&&window.google?.accounts?.oauth2){try{google.accounts.oauth2.revoke(token,()=>{});}catch{}}clearSess();window.LAW.toast('Signed out');}
  async function authFetch(url,opts={}){if(!isValid())return null;const r=await fetch(url,{...opts,headers:{...(opts.headers||{}),Authorization:'Bearer '+token}});if(r.status===401){clearSess();window.LAW.toast('Session expired — sign in again');return null;}return r;}
  async function findDbId(){const q=encodeURIComponent(`name='${DB_FILE}' and trashed=false`);const r=await authFetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`);return r?(await r.json()).files?.[0]?.id||'':'';}
  function packDb(){const out={updatedAt:new Date().toISOString(),data:{}};ARR_KEYS.forEach(k=>{try{out.data[k]=JSON.parse(localStorage.getItem(k)||'[]');}catch{out.data[k]=[];}});OBJ_KEYS.forEach(k=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');if(v)out.data[k]=v;}catch{}});return out;}
  function unpackDb(obj){if(!obj?.data)return false;ARR_KEYS.forEach(k=>{if(Array.isArray(obj.data[k]))localStorage.setItem(k,JSON.stringify(obj.data[k]));});OBJ_KEYS.forEach(k=>{if(obj.data[k]&&typeof obj.data[k]==='object')localStorage.setItem(k,JSON.stringify(obj.data[k]));});return true;}
  async function pushDrive(){
    if(!isValid())return window.LAW.toast('Sign in to Google first');
    setStatus('Uploading to Drive...');
    const body=JSON.stringify(packDb(),null,2), id=await findDbId();
    let r;
    if(id){r=await authFetch(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body});}
    else{const b='law_'+Date.now(), mp=`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:DB_FILE,mimeType:'application/json'})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`;r=await authFetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':`multipart/related; boundary=${b}`},body:mp});}
    if(r){setStatus(r.ok?'Synced to Drive ('+new Date().toLocaleTimeString()+')':'Upload failed ('+r.status+')',r.ok);if(r.ok)window.LAW.toast('Pushed to Drive!');}
  }
  async function pullDrive(){
    if(!isValid())return window.LAW.toast('Sign in to Google first');
    setStatus('Pulling from Drive...');
    const id=await findDbId(); if(!id){setStatus('No backup in Drive yet');return;}
    const r=await authFetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
    if(r&&unpackDb(await r.json())){setStatus('Restored! Reloading...',true);setTimeout(()=>location.reload(),600);}
  }
  async function createGmailDraft(to,subj,textBody,pdfs){
    if(!isValid())return false;
    if(getMailMode()==='off'){alert('Email is locked OFF (Drive Only). Switch to Drafts Only under Rates -> Cloud Sync.');return false;}
    const files=(pdfs||[]).map(p=>p.filename).join(', ')||'None';
    if(!confirm(`DRAFT ONLY (WILL NOT SEND)\n\nAccount: ${ALLOWED}\nTo: ${to||'(blank)'}\nSubject: ${subj}\nPDFs: ${files}\n\nSave to Gmail Drafts?`))return false;
    const b='law_m_'+Date.now();
    let raw=`To: ${to}\r\nSubject: ${subj}\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary=${Q}${b}${Q}\r\n\r\n--${b}\r\nContent-Type: text/plain; charset=${Q}UTF-8${Q}\r\n\r\n${textBody}\r\n\r\n`;
    (pdfs||[]).forEach(p=>{raw+=`--${b}\r\nContent-Type: application/pdf; name=${Q}${p.filename}${Q}\r\nContent-Disposition: attachment; filename=${Q}${p.filename}${Q}\r\nContent-Transfer-Encoding: base64\r\n\r\n${p.base64}\r\n\r\n`;});
    raw+=`--${b}--`;
    const b64=btoa(unescape(encodeURIComponent(raw))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const r=await authFetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:{raw:b64}})});
    if(!r||!r.ok){window.LAW.toast('Gmail draft error');return false;}
    window.open('https://mail.google.com/mail/u/0/#drafts','_blank');return true;
  }
  function renderSync(){
    const host=document.getElementById('sync-panel'); if(!host)return;
    const cid=cleanCid(localStorage.getItem(CID_KEY)||DEFAULT_CID), mode=getMailMode(), ok=isValid();
    host.innerHTML=`<div class='card'><div class='card-h'><div class='card-title'>Cloud Sync</div><span class='pill'>${ALLOWED}</span></div><div id='gs-status' style='font-size:12px;font-weight:700;color:${ok?'#34d399':'#fbbf24'};margin-bottom:9px'>${ok?`CONNECTED: ${userEmail} (${minsLeft()}m left)`:'Offline (local storage active)'}</div><div class='btn-row'><button type='button' class='btn primary' id='gs-conn'><b>${ok?'Refresh':'Sign In'}</b><small>Google account</small></button><button type='button' class='btn green' id='gs-push'><b>Push</b><small>Save to Drive</small></button></div><div class='btn-row'><button type='button' class='btn' id='gs-pull'><b>Pull</b><small>Load from Drive</small></button><button type='button' class='btn' id='gs-disc'><b>Sign Out</b><small>Cut session</small></button></div><details class='adv-box'><summary><span>Email Safety Lock &amp; JSON Backup</span><span class='pill'>Settings</span></summary><div class='adv-body'><label>Gmail Access</label><select id='gs-mail-mode'><option value='draft_only' ${mode==='draft_only'?'selected':''}>Drafts Only (Confirm Popup — Never Sends)</option><option value='off' ${mode==='off'?'selected':''}>Email OFF (Drive Sync Only)</option></select><label class='mt8'>OAuth Client ID</label><input id='gs-cid' value='${cid}' style='font-size:12px'><div class='btn-row'><button type='button' class='btn-sm' id='gs-export'>Export JSON</button><input type='file' id='gs-import' accept='.json' style='padding:6px;font-size:11px'></div></div></details></div>`;
    document.getElementById('gs-mail-mode').onchange=e=>{setMailMode(e.target.value);if(isValid())disconnect();};document.getElementById('gs-conn').onclick=connect;document.getElementById('gs-disc').onclick=disconnect;document.getElementById('gs-push').onclick=pushDrive;document.getElementById('gs-pull').onclick=pullDrive;
    document.getElementById('gs-export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(packDb(),null,2)],{type:'application/json'}));a.download=DB_FILE;a.click();};
    document.getElementById('gs-import').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{if(unpackDb(JSON.parse(await f.text())))location.reload();}catch{window.LAW.toast('Bad JSON');}};
  }
  restoreSess();syncUI();setInterval(()=>{if(token&&expiresAt<=Date.now())clearSess();else if(token)syncUI();},30000);
  window.LAW_CLOUD={isConnected:isValid,createGmailDraft,connect,pushDrive,pullDrive};
  window.addEventListener('law:sync-mount',renderSync);
  renderSync();
})();
