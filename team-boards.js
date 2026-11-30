(()=>{
  const KEY='law_boards_v1';
  const AUTHOR_KEY='law_board_author_v1';
  const BOARDS=[
    {id:'tbr',name:'TBR Main',accent:'#f59e0b',tag:'COMPANY'},
    {id:'avery',name:'Avery',accent:'#38bdf8',tag:'AVERY'},
    {id:'seth',name:'Seth',accent:'#10b981',tag:'SETH'},
    {id:'jon',name:'Jon',accent:'#a855f7',tag:'JON'},
    {id:'melissa',name:'Melissa',accent:'#f472b6',tag:'MELISSA'}
  ];
  let mounted=false, activeBoard='tbr', statusFilter='open', expandedId='', addType='obj';
  const Q=String.fromCharCode(34);
  const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll(Q,'&quot;');
  const getItems=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch{return[];}};
  const setItems=a=>localStorage.setItem(KEY,JSON.stringify(a));
  const boardObj=id=>BOARDS.find(b=>b.id===id)||BOARDS[0];
  const fmtDate=ts=>ts?new Date(ts).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';

  function openEditModal(item){
    let m=document.getElementById('tb-edit-modal');
    if(!m){m=document.createElement('div'); m.id='tb-edit-modal'; m.className='modal-bg'; document.body.appendChild(m);}
    m.innerHTML=`<div class='modal-box'>
      <div class='card-h'><div class='card-title'>Edit Board Item</div><button type='button' class='btn-sm' id='tbe-x'>✕</button></div>
      <div class='grid2'>
        <div><label>Board</label><select id='tbe-board'>${BOARDS.map(b=>`<option value='${b.id}' ${item.board===b.id?'selected':''}>${b.name}</option>`).join('')}</select></div>
        <div><label>Type</label><select id='tbe-type'><option value='obj' ${item.type==='obj'?'selected':''}>Objective (Task)</option><option value='note' ${item.type==='note'?'selected':''}>Shared Note</option></select></div>
      </div>
      <div style='margin-top:8px'><label>Headline</label><input id='tbe-title' value='${esc(item.title)}'></div>
      <div style='margin-top:8px'><label>Details / Notes</label><textarea id='tbe-body' rows='4'>${esc(item.body||'')}</textarea></div>
      <div class='grid3' style='margin-top:8px'>
        <div><label>Priority</label><select id='tbe-prio'><option value='normal' ${item.priority!=='urgent'?'selected':''}>Normal</option><option value='urgent' ${item.priority==='urgent'?'selected':''}>🔴 Urgent</option></select></div>
        <div><label>Due Date</label><input id='tbe-due' type='date' value='${esc(item.due||'')}'></div>
        <div><label>Facility Tag</label><input id='tbe-fac' value='${esc(item.facility||'')}' placeholder='Optional'></div>
      </div>
      <button type='button' class='btn green' id='tbe-save' style='width:100%;margin-top:10px'><b>Save Changes</b><small>Updates board immediately</small></button>
    </div>`;
    m.classList.add('open');
    document.getElementById('tbe-x').onclick=()=>m.classList.remove('open');
    document.getElementById('tbe-save').onclick=()=>{
      const t=document.getElementById('tbe-title').value.trim();
      if(!t) return window.LAW.toast('Headline required');
      const all=getItems(), idx=all.findIndex(x=>x.id===item.id);
      if(idx>=0){
        all[idx]={...all[idx],board:document.getElementById('tbe-board').value,type:document.getElementById('tbe-type').value,title:t,body:document.getElementById('tbe-body').value.trim(),priority:document.getElementById('tbe-prio').value,due:document.getElementById('tbe-due').value,facility:document.getElementById('tbe-fac').value.trim(),updatedAt:Date.now()};
        setItems(all);
      }
      m.classList.remove('open'); renderBoard(); window.LAW.toast('Item updated!');
    };
  }

  function renderBoard(){
    const all=getItems();
    const strip=document.getElementById('tb-strip');
    if(strip){
      const openAll=all.filter(x=>!x.done).length;
      const pills=BOARDS.map(b=>{
        const cnt=all.filter(x=>x.board===b.id && !x.done).length;
        const on=activeBoard===b.id;
        return `<button type='button' class='fchip ${on?'active':''}' data-tbb='${b.id}' style='${on?'border-color:'+b.accent:''}'><span class='dot' style='background:${b.accent};box-shadow:0 0 8px ${b.accent}'></span>${b.name}${cnt?` (${cnt})`:''}</button>`;
      }).join('');
      strip.innerHTML=pills+`<button type='button' class='fchip ${activeBoard==='all'?'active':''}' data-tbb='all'>All (${openAll})</button>`;
      strip.querySelectorAll('[data-tbb]').forEach(b=>b.onclick=()=>{
        activeBoard=b.dataset.tbb;
        const targetSel=document.getElementById('tb-new-board');
        if(targetSel && activeBoard!=='all') targetSel.value=activeBoard;
        renderBoard();
      });
    }

    const addBtn=document.getElementById('tb-add-btn');
    if(addBtn){
      const targetId=document.getElementById('tb-new-board')?.value||(activeBoard==='all'?'tbr':activeBoard);
      const bo=boardObj(targetId);
      addBtn.innerHTML=`<b>+ Add ${addType==='obj'?'Objective':'Note'} to ${bo.name}</b><small>Saved locally &amp; included in Drive Sync</small>`;
    }

    const q=(document.getElementById('tb-search')?.value||'').trim().toLowerCase();
    const boardItems=all.filter(x=>activeBoard==='all'||x.board===activeBoard);
    const openCnt=boardItems.filter(x=>!x.done).length;
    const doneCnt=boardItems.filter(x=>x.done).length;
    const fbar=document.getElementById('tb-sfilt');
    if(fbar){
      fbar.innerHTML=[['open',`Active (${openCnt})`],['done',`Done (${doneCnt})`],['all',`All (${boardItems.length})`]]
        .map(([k,lbl])=>`<button type='button' class='fchip ${statusFilter===k?'active':''}' data-tbf='${k}'>${lbl}</button>`).join('');
      fbar.querySelectorAll('[data-tbf]').forEach(b=>b.onclick=()=>{statusFilter=b.dataset.tbf; renderBoard();});
    }

    const shown=boardItems
      .filter(x=>statusFilter==='all'?true:statusFilter==='done'?!!x.done:!x.done)
      .filter(x=>!q||[x.title,x.body,x.facility,x.author,boardObj(x.board).name].join(' ').toLowerCase().includes(q))
      .sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(a.done?1:0)-(b.done?1:0)||((b.priority==='urgent'?1:0)-(a.priority==='urgent'?1:0))||((b.updatedAt||0)-(a.updatedAt||0)));

    const list=document.getElementById('tb-list'); if(!list) return;
    if(!shown.length){
      const bn=activeBoard==='all'?'any board':boardObj(activeBoard).name;
      list.innerHTML=`<div class='card' style='text-align:center;color:#94a3b8;font-size:12px;padding:18px'>No ${statusFilter==='done'?'completed':'active'} items on <b>${bn}</b> yet. Add an objective or shared note above.</div>`;
      return;
    }

    list.innerHTML=shown.map(it=>{
      const bo=boardObj(it.board);
      const open=expandedId===it.id;
      const isObj=it.type!=='note';
      const urg=it.priority==='urgent'&&!it.done?`<span class='badge b-warn' style='margin:0;font-size:9px;padding:2px 6px'>URGENT</span>`:'';
      const pin=it.pinned?`<span style='font-size:11px'>📌</span>`:'';
      const typeTag=isObj?`<span class='acr' style='border-color:${it.done?'#10b981':bo.accent};color:${it.done?'#34d399':bo.accent}'>${it.done?'DONE':'OBJ'}</span>`:`<span class='acr' style='border-color:#64748b;color:#cbd5e1'>NOTE</span>`;
      const boardBadge=activeBoard==='all'?`<span class='acr' style='border-color:${bo.accent};color:${bo.accent}'>${bo.tag}</span>`:'';
      return `<div class='zoo-card ${open?'open':''}' style='${it.done?'opacity:.72':''}'>
        <button type='button' class='zoo-head' data-tbexp='${it.id}'>
          <div style='min-width:0;flex:1'>
            <div style='display:flex;align-items:center;gap:5px;flex-wrap:wrap'>
              ${pin}${boardBadge}${typeTag}${urg}
              <b style='font-size:13px;color:${it.done?'#34d399':'#fff'};${it.done?'text-decoration:line-through':''}'>${esc(it.title)}</b>
            </div>
            <div style='font-size:11px;color:#94a3b8;margin-top:3px'>${it.facility?esc(it.facility)+' • ':''}${it.due?'Due '+esc(it.due)+' • ':''}${it.author?'By '+esc(it.author)+' • ':''}${fmtDate(it.updatedAt)}</div>
          </div>
          <span style='font-size:12px;color:#94a3b8;flex-shrink:0'>${open?'▴':'▾'}</span>
        </button>
        ${open?`<div class='zoo-body'>
          ${it.body?`<div class='zoo-notes' style='white-space:pre-wrap'>${esc(it.body)}</div>`:`<div style='font-size:11px;color:#64748b;margin-bottom:8px'>No extra details. Tap Edit to add notes.</div>`}
          <div style='display:flex;align-items:center;gap:6px;margin-bottom:8px'>
            <span style='font-size:11px;color:#94a3b8;white-space:nowrap'>Move to:</span>
            <select data-tbmove='${it.id}' style='padding:6px 8px;font-size:12px'>${BOARDS.map(b=>`<option value='${b.id}' ${it.board===b.id?'selected':''}>${b.name}</option>`).join('')}</select>
          </div>
          <div class='btn-row'>
            ${isObj?`<button type='button' class='btn-sm ${it.done?'':'gold'}' data-tba='done|${it.id}' style='padding:8px'>${it.done?'↺ Reopen':'✓ Mark Done'}</button>`:`<button type='button' class='btn-sm gold' data-tba='copy|${it.id}' style='padding:8px'>📋 Copy Note</button>`}
            <button type='button' class='btn-sm' data-tba='pin|${it.id}' style='padding:8px'>${it.pinned?'Unpin':'📌 Pin Top'}</button>
          </div>
          <div class='btn-row' style='margin-top:6px'>
            <button type='button' class='btn-sm' data-tba='edit|${it.id}' style='padding:8px'>✏️ Edit</button>
            <button type='button' class='btn-sm' data-tba='del|${it.id}' style='padding:8px;color:#f87171;border-color:#ef4444'>🗑 Delete</button>
          </div>
        </div>`:''}
      </div>`;
    }).join('');

    list.querySelectorAll('[data-tbexp]').forEach(b=>b.onclick=()=>{expandedId=(expandedId===b.dataset.tbexp?'':b.dataset.tbexp); renderBoard();});
    list.querySelectorAll('[data-tbmove]').forEach(sel=>sel.onchange=()=>{
      const id=sel.dataset.tbmove, dest=sel.value;
      const arr=getItems(), it=arr.find(x=>x.id===id);
      if(it){it.board=dest; it.updatedAt=Date.now(); setItems(arr); renderBoard(); window.LAW.toast('Moved to '+boardObj(dest).name);}
    });
    list.querySelectorAll('[data-tba]').forEach(b=>b.onclick=()=>{
      const [act,id]=b.dataset.tba.split('|');
      const arr=getItems(), it=arr.find(x=>x.id===id); if(!it) return;
      if(act==='done'){it.done=!it.done; it.updatedAt=Date.now(); setItems(arr); renderBoard(); window.LAW.toast(it.done?'Objective completed!':'Reopened');}
      else if(act==='pin'){it.pinned=!it.pinned; setItems(arr); renderBoard();}
      else if(act==='edit'){openEditModal(it);}
      else if(act==='copy'){navigator.clipboard.writeText(it.title+(it.body?'\n'+it.body:'')).then(()=>window.LAW.toast('Copied!'));}
      else if(act==='del'){if(!confirm('Delete this board item?'))return; setItems(arr.filter(x=>x.id!==id)); expandedId=''; renderBoard(); window.LAW.toast('Deleted');}
    });
  }

  function mount(){
    if(mounted){renderBoard(); return;}
    mounted=true;
    const sec=document.getElementById('view-boards'); if(!sec) return;
    const savedAuthor=localStorage.getItem(AUTHOR_KEY)||'Seth';
    sec.innerHTML=`
      <div class='guide-box'>
        <b>Shared Team Boards:</b> Switch between <b>TBR Main</b>, <b>Avery</b>, <b>Seth</b>, <b>Jon</b>, and <b>Melissa</b>. Add checkable Objectives or Shared Notes, move items between team members, and tap <b>☁️ Push / Pull</b> to sync boards across devices via Google Drive.
      </div>
      <div class='card'>
        <div class='card-h'>
          <div class='card-title'>Team Objectives &amp; Notes</div>
          <div style='display:flex;gap:5px'>
            <button type='button' class='btn-sm' id='tb-pull'>☁️ Pull</button>
            <button type='button' class='btn-sm gold' id='tb-push'>☁️ Push</button>
          </div>
        </div>
        <div class='filter-bar' id='tb-strip'></div>
        <div class='tabs-mini' id='tb-type-tabs' style='margin-bottom:8px'>
          <button type='button' class='active' data-tbt='obj'>✓ New Objective</button>
          <button type='button' data-tbt='note'>📝 New Shared Note</button>
        </div>
        <input id='tb-title' placeholder='Type objective or note headline...'>
        <details class='adv-box' style='margin-top:8px'>
          <summary><span>⚙️ Details, Board, Priority &amp; Posted By</span><span class='pill'>Optional</span></summary>
          <div class='adv-body'>
            <textarea id='tb-body' rows='3' placeholder='Extra instructions, phone numbers, specs...'></textarea>
            <div class='grid2' style='margin-top:8px'>
              <div><label>Target Board</label><select id='tb-new-board'>${BOARDS.map(b=>`<option value='${b.id}'>${b.name}</option>`).join('')}</select></div>
              <div><label>Priority</label><select id='tb-prio'><option value='normal'>Normal</option><option value='urgent'>🔴 Urgent</option></select></div>
            </div>
            <div class='grid3' style='margin-top:8px'>
              <div><label>Due Date</label><input id='tb-due' type='date'></div>
              <div><label>Facility Tag</label><input id='tb-fac' placeholder='e.g. NC Zoo'></div>
              <div><label>Posted By</label><select id='tb-author'>${['Seth','Jon','Avery','Melissa'].map(n=>`<option ${savedAuthor===n?'selected':''}>${n}</option>`).join('')}</select></div>
            </div>
          </div>
        </details>
        <button type='button' class='btn primary' id='tb-add-btn' style='width:100%;margin-top:9px'><b>+ Add Objective to TBR Main</b><small>Saved locally &amp; included in Drive Sync</small></button>
      </div>
      <div class='card' style='padding:11px 14px'>
        <input id='tb-search' placeholder='🔍 Search boards, notes, people, zoos...' style='margin-bottom:8px'>
        <div class='filter-bar' id='tb-sfilt' style='margin:0'></div>
      </div>
      <div id='tb-list'></div>`;

    document.querySelectorAll('#tb-type-tabs button').forEach(b=>b.onclick=()=>{
      addType=b.dataset.tbt;
      document.querySelectorAll('#tb-type-tabs button').forEach(x=>x.classList.toggle('active',x.dataset.tbt===addType));
      renderBoard();
    });
    document.getElementById('tb-new-board').onchange=renderBoard;
    document.getElementById('tb-author').onchange=e=>localStorage.setItem(AUTHOR_KEY,e.target.value);
    document.getElementById('tb-search').addEventListener('input',renderBoard);
    document.getElementById('tb-push').onclick=()=>{
      if(window.LAW_CLOUD?.isConnected()) window.LAW_CLOUD.pushDrive();
      else {window.LAW.switchView('scan'); window.dispatchEvent(new CustomEvent('law:open-sync')); window.LAW.toast('Sign into Cloud Sync first');}
    };
    document.getElementById('tb-pull').onclick=()=>{
      if(window.LAW_CLOUD?.isConnected()) window.LAW_CLOUD.pullDrive();
      else {window.LAW.switchView('scan'); window.dispatchEvent(new CustomEvent('law:open-sync')); window.LAW.toast('Sign into Cloud Sync first');}
    };
    document.getElementById('tb-add-btn').onclick=()=>{
      const title=document.getElementById('tb-title').value.trim();
      if(!title) return window.LAW.toast('Type a headline first');
      const board=document.getElementById('tb-new-board').value||(activeBoard==='all'?'tbr':activeBoard);
      const author=document.getElementById('tb-author').value||'Seth';
      localStorage.setItem(AUTHOR_KEY,author);
      const arr=getItems();
      arr.unshift({id:'tb_'+Date.now(),board,type:addType,title,body:document.getElementById('tb-body').value.trim(),priority:document.getElementById('tb-prio').value||'normal',due:document.getElementById('tb-due').value||'',facility:document.getElementById('tb-fac').value.trim(),author,done:false,pinned:false,updatedAt:Date.now()});
      setItems(arr);
      ['tb-title','tb-body','tb-due','tb-fac'].forEach(id=>document.getElementById(id).value='');
      document.getElementById('tb-prio').value='normal';
      if(activeBoard!=='all') activeBoard=board;
      statusFilter='open';
      renderBoard();
      window.LAW.toast('Added to '+boardObj(board).name+'!');
    };
    renderBoard();
  }

  window.LAW_BOARDS={refresh:renderBoard};
  window.addEventListener('law:view',e=>{if(e.detail==='boards') mount();});
  mount();
})();