(()=>{
  const KEY='law_zoos_v1';
  const MERGE_KEY='law_zoos_merged_60_v1';
  const THEME_KEY='law_map_dark_v1';
  const STATUS={
    red:{label:'Needs Attention',dot:'d-red',pin:'gp-red',hex:'#ef4444'},
    yellow:{label:'Retop Soon',dot:'d-yellow',pin:'gp-yellow',hex:'#f59e0b'},
    green:{label:'Healthy',dot:'d-green',pin:'gp-green',hex:'#10b981'},
    blue:{label:'Scheduled',dot:'d-blue',pin:'gp-blue',hex:'#38bdf8'},
    purple:{label:'Installed / AZA',dot:'d-purple',pin:'gp-purple',hex:'#a855f7'}
  };
  const RAW_SEED=[
    ['Palm Beach Zoo & Conservation Society','West Palm Beach, FL',26.6661,-80.0706,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Zoo Miami','Miami, FL',25.6104,-80.3983,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Dallas Zoo','Dallas, TX',32.7405,-96.8152,'purple','Historical Habitat',0,0,0,'Installed Lay A Weigh® facility — audit contact & floor age.'],
    ['Longneck Manor','Fredericksburg, TX',30.2896,-98.8172,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Jacksonville Zoo and Botanical Gardens','Jacksonville, FL',30.4027,-81.6427,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['San Antonio Zoo','San Antonio, TX',29.4624,-98.4737,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['San Diego Zoo','San Diego, CA',32.7353,-117.149,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['El Paso Zoo and Botanical Gardens','El Paso, TX',31.7689,-106.4426,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Austin Zoo','Austin, TX',30.2654,-97.9776,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Disney\'s Animal Kingdom Lodge','Bay Lake, FL',28.3539,-81.6025,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Houston Zoo','Houston, TX',29.7158,-95.3905,'yellow','Giraffe Barn Stalls',800,0,0,'Giraffe barn stalls — check 4-year retop cycle.'],
    ['Fort Worth Zoo','Fort Worth, TX',32.7219,-97.3563,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Georgia Safari Conservation Park','Madison, GA',33.5557,-83.4956,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Los Angeles Zoo','Los Angeles, CA',34.1483,-118.2841,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Oklahoma City Zoo','Oklahoma City, OK',35.524,-97.4728,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Phoenix Zoo','Phoenix, AZ',33.45,-111.947,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['ABQ BioPark Zoo','Albuquerque, NM',35.0772,-106.6631,'yellow','Elephant & Tortoise',0,0,0,'Elephant and tortoise enclosures.'],
    ['Zoo Atlanta','Atlanta, GA',33.7341,-84.3723,'purple','Historical Habitat',0,0,0,'Installed Lay A Weigh® facility — AZA soft-substrate check.'],
    ['Riverbanks Zoo & Garden','Columbia, SC',34.0092,-81.0734,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Little Rock Zoo','Little Rock, AR',34.7469,-92.3315,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Birmingham Zoo','Birmingham, AL',33.486,-86.7795,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Memphis Zoo','Memphis, TN',35.1503,-89.9943,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['North Carolina Zoo','Asheboro, NC',35.6317,-79.7664,'green','Rhinoceros Habitat',4000,0,0,'4,000 sq ft rhinoceros holding system.'],
    ['Smithsonian National Zoological Park','Washington, DC',38.9296,-77.0498,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Virginia Zoo','Norfolk, VA',36.8788,-76.2775,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Fossil Rim Wildlife Center','Glen Rose, TX',32.1806,-97.7964,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Tulsa Zoo','Tulsa, OK',36.2127,-95.9038,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Nashville Zoo at Grassmere','Nashville, TN',36.089,-86.7426,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['The Elephant Sanctuary in Tennessee — Elephant Discovery Center','Hohenwald, TN',35.5545,-87.55,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Sacramento Zoo','Sacramento, CA',38.5387,-121.5037,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['San Francisco Zoo','San Francisco, CA',37.7329,-122.5029,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Cheyenne Mountain Zoo','Colorado Springs, CO',38.7717,-104.855,'red','Rhino & Camel Barns',1200,0,0,'Old rhino retop evaluation & moisture check.'],
    ['Kansas City Zoo & Aquarium','Kansas City, MO',39.0067,-94.5285,'yellow','Elephant Barn',0,0,0,'Elephant barn maintenance & structural patch engineering.'],
    ['Denver Zoo','Denver, CO',39.7501,-104.9491,'purple','Historical Habitat',0,0,0,'Installed Lay A Weigh® facility — verify inventory & contact.'],
    ['Utah\'s Hogle Zoo','Salt Lake City, UT',40.7502,-111.8168,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Blank Park Zoo','Des Moines, IA',41.5256,-93.6214,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Peoria Zoo','Peoria, IL',40.7155,-89.5858,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Pittsburgh Zoo & Aquarium','Pittsburgh, PA',40.4831,-79.9193,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Brookfield Zoo Chicago','Brookfield, IL',41.8326,-87.8351,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Lincoln Park Zoo','Chicago, IL',41.9211,-87.634,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Potawatomi Zoo','South Bend, IN',41.6683,-86.2174,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Columbus Zoo and Aquarium','Powell, OH',40.1573,-83.1173,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Audubon Zoo','New Orleans, LA',29.9231,-90.1306,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['The Maryland Zoo in Baltimore','Baltimore, MD',39.3227,-76.6493,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['John Ball Zoo','Grand Rapids, MI',42.9624,-85.7024,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Dickerson Park Zoo','Springfield, MO',37.2541,-93.3065,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Minnesota Zoo','Apple Valley, MN',44.7679,-93.1967,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Lee Richardson Zoo','Garden City, KS',37.9583,-100.872,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Potter Park Zoo','Lansing, MI',42.7173,-84.5237,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Detroit Zoo','Royal Oak, MI',42.4767,-83.1563,'blue','Camel & Rhino Stalls 2-4',1600,2012,2026,'Camel replacement + multi-stall rhino retop/rip-out.'],
    ['Sedgwick County Zoo','Wichita, KS',37.7192,-97.4077,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Tanganyika Wildlife Park','Goddard, KS',37.6606,-97.5734,'green','Penguin Habitat',0,0,0,'Fine-granule penguin surface.'],
    ['Racine Zoo','Racine, WI',42.7478,-87.7834,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Milwaukee County Zoo','Milwaukee, WI',43.0306,-88.0419,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Woodland Park Zoo','Seattle, WA',47.6686,-122.3509,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Point Defiance Zoo & Aquarium','Tacoma, WA',47.3046,-122.521,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Great Plains Zoo','Sioux Falls, SD',43.5392,-96.7627,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Seneca Park Zoo','Rochester, NY',43.1995,-77.6197,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['The Buffalo Zoo','Buffalo, NY',42.9371,-78.8505,'purple','Installed Lay A Weigh®',0,0,0,'Confirmed Lay A Weigh® floor installation.'],
    ['Indianapolis Zoo','Indianapolis, IN',39.7675,-86.1806,'yellow','New Inquiry',0,0,0,'Pending preliminary project questionnaire.']
  ];
  const SEED=RAW_SEED.map((r,i)=>({id:'z_s_'+(i+1),name:r[0],city:r[1],lat:r[2],lng:r[3],status:r[4],species:r[5],sqft:r[6],inst:r[7],retop:r[8],contact:'',phone:'',notes:r[9]}));

  let map=null, layer=null, filter='all', expandedId=null;
  let darkMap=localStorage.getItem(THEME_KEY)!=='0';
  const Q=String.fromCharCode(34);
  const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll(Q,'&quot;');

  const saveZoos=arr=>localStorage.setItem(KEY,JSON.stringify(arr));
  const getZoos=()=>{
    const raw=localStorage.getItem(KEY);
    if(raw===null){
      localStorage.setItem(MERGE_KEY,'1');
      saveZoos(SEED);
      return JSON.parse(JSON.stringify(SEED));
    }
    let arr=[];
    try{arr=JSON.parse(raw);}catch{arr=[];}
    if(!localStorage.getItem(MERGE_KEY)){
      const seen=new Set(arr.map(z=>(z.name||'').toLowerCase()));
      SEED.forEach(s=>{if(!seen.has(s.name.toLowerCase())){arr.push(JSON.parse(JSON.stringify(s))); seen.add(s.name.toLowerCase());}});
      saveZoos(arr);
      localStorage.setItem(MERGE_KEY,'1');
    }
    return arr;
  };

  function applyMapTheme(){
    const el=document.getElementById('zoo-map');
    const btn=document.getElementById('btn-map-theme');
    if(el) el.classList.toggle('map-dark',darkMap);
    if(btn) btn.textContent=darkMap?'☀️ Light':'🌙 Dark';
  }

  function initMap(){
    if(map||typeof L==='undefined') return;
    map=L.map('zoo-map',{zoomControl:true,attributionControl:true}).setView([38.8,-96.5],4);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
    layer=L.layerGroup().addTo(map);
    applyMapTheme();
    renderAll();
  }

  function renderFilters(zoos){
    const counts={all:zoos.length,red:0,yellow:0,green:0,blue:0,purple:0};
    zoos.forEach(z=>{if(counts[z.status]!==undefined) counts[z.status]++;});
    const bar=document.getElementById('map-filters');
    if(!bar) return;
    let html=`<button class='fchip ${filter==='all'?'active':''}' data-f='all'>All (${counts.all})</button>`;
    Object.keys(STATUS).forEach(k=>{
      const s=STATUS[k];
      html+=`<button class='fchip ${filter===k?'active':''}' data-f='${k}'><span class='dot ${s.dot}'></span>${s.label} (${counts[k]})</button>`;
    });
    bar.innerHTML=html;
    bar.querySelectorAll('.fchip').forEach(b=>b.onclick=()=>{filter=b.dataset.f;renderAll();});
  }

  function formatContactLink(raw){
    const s=(raw||'').trim(); if(!s) return 'Not listed';
    if(s.includes('@')) return `<a href='mailto:${esc(s)}' style='color:#38bdf8'>${esc(s)}</a>`;
    if(/\d{3}/.test(s)) return `<a href='tel:${esc(s.replace(/[^\d+]/g,''))}' style='color:#38bdf8'>${esc(s)}</a>`;
    return esc(s);
  }

  function renderAll(){
    const zoos=getZoos();
    renderFilters(zoos);
    const q=(document.getElementById('zoo-search')?.value||'').toLowerCase();
    const shown=zoos.filter(z=>(filter==='all'||z.status===filter)&&(!q||[z.name,z.city,z.species,z.contact,z.notes].join(' ').toLowerCase().includes(q)));
    const curYr=new Date().getFullYear();
    if(layer){
      layer.clearLayers();
      shown.forEach(z=>{
        if(!z.lat||!z.lng) return;
        const st=STATUS[z.status]||STATUS.purple;
        const icon=L.divIcon({className:'',html:`<div class='glow-pin ${st.pin}'></div>`,iconSize:[16,16],iconAnchor:[8,8]});
        const m=L.marker([z.lat,z.lng],{icon}).addTo(layer);
        const pop=document.createElement('div');
        pop.style.minWidth='200px';
        pop.innerHTML=`<b style='font-size:13px'>${esc(z.name)}</b><div style='font-size:11px;color:#94a3b8'>${esc(z.city)} • ${esc(z.species||'Habitat')}</div><div style='margin:5px 0;font-size:11px;color:${st.hex};font-weight:800'>● ${st.label}</div>${z.sqft?`<div style='font-size:11px'>Footprint: ${z.sqft.toLocaleString()} sq ft</div>`:''}${z.notes?`<div style='font-size:11px;color:#cbd5e1;margin-top:4px'>${esc(z.notes)}</div>`:''}<div style='display:flex;gap:5px;margin-top:8px'><button class='btn-sm gold' data-pa='bid'>Bid</button><button class='btn-sm' data-pa='docs'>Docs</button><button class='btn-sm' data-pa='edit'>Edit</button><button class='btn-sm' data-pa='route'>Route</button></div>`;
        pop.querySelector('[data-pa=bid]').onclick=()=>window.__zmBid(z.id);
        pop.querySelector('[data-pa=docs]').onclick=()=>window.__zmDocs(z.id);
        pop.querySelector('[data-pa=edit]').onclick=()=>window.__zmEdit(z.id);
        pop.querySelector('[data-pa=route]').onclick=()=>window.__zmRoute(z.id);
        m.bindPopup(pop);
      });
    }
    document.getElementById('zoo-count').textContent=`${shown.length} of ${zoos.length}`;
    const list=document.getElementById('zoo-list');
    if(!shown.length){list.innerHTML=`<div style='font-size:12px;color:#94a3b8'>No matching facilities. Tap + Zoo or Import.</div>`;return;}
    list.innerHTML=shown.map(z=>{
      const st=STATUS[z.status]||STATUS.purple;
      const open=expandedId===z.id;
      const lastYr=z.retop||z.inst||0;
      const yrsSince=lastYr?curYr-lastYr:0;
      const dueTag=(lastYr&&yrsSince>=4)?`<span class='badge b-warn' style='margin:0;font-size:10px'>⚠ ${yrsSince}y since coat</span>`:'';
      return `<div class='zoo-card ${open?'open':''}'>
        <button type='button' class='zoo-head' data-zexp='${z.id}'>
          <div style='min-width:0;flex:1'>
            <div style='display:flex;align-items:center;gap:6px;flex-wrap:wrap'>
              <span class='dot ${st.dot}'></span>
              <b style='font-size:13px;color:#fff'>${esc(z.name)}</b>
              ${dueTag}
            </div>
            <div style='font-size:11px;color:#94a3b8;margin-top:2px'>${esc(z.city||'Tap Edit to set city')} • ${esc(z.species||'—')}${z.sqft?' • '+z.sqft.toLocaleString()+' sf':''}</div>
          </div>
          <span style='font-size:12px;color:#94a3b8;flex-shrink:0'>${open?'▴':'▾'}</span>
        </button>
        ${open?`<div class='zoo-body'>
          <div class='zoo-meta'>
            <div><small>Status</small><b style='color:${st.hex}'>● ${st.label}</b></div>
            <div><small>Footprint</small><b>${z.sqft?z.sqft.toLocaleString()+' sq ft':'Not measured'}</b></div>
            <div><small>Install / Last Retop</small><b>${z.inst||'—'} / ${z.retop||'—'}</b></div>
            <div><small>Contact</small><b>${esc(z.contact||'Unassigned')}</b></div>
            <div style='grid-column:span 2'><small>Phone / Email</small><b>${formatContactLink(z.phone)}</b></div>
          </div>
          <div class='zoo-notes'>${esc(z.notes||'No field notes or diagnostic scores recorded yet.')}</div>
          <div class='zoo-acts'>
            <button type='button' data-za='focus|${z.id}'>📍 Pin</button>
            <button type='button' class='act-gold' data-za='bid|${z.id}'>🧮 Bid</button>
            <button type='button' class='act-green' data-za='docs|${z.id}'>📄 Docs</button>
            <button type='button' data-za='route|${z.id}'>🧭 Route</button>
            <button type='button' data-za='edit|${z.id}'>✏️ Edit</button>
          </div>
        </div>`:''}
      </div>`;
    }).join('');
    list.querySelectorAll('[data-zexp]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.zexp; expandedId=(expandedId===id?null:id); renderAll();
    });
    list.querySelectorAll('[data-za]').forEach(b=>b.onclick=()=>{
      const [act,id]=b.dataset.za.split('|');
      if(act==='focus') window.__zmFocus(id);
      else if(act==='bid') window.__zmBid(id);
      else if(act==='docs') window.__zmDocs(id);
      else if(act==='route') window.__zmRoute(id);
      else if(act==='edit') window.__zmEdit(id);
    });
  }

  function openModal(z=null){
    document.getElementById('zm-title').textContent=z?'Edit Facility':'Add Facility Pin';
    document.getElementById('zm-id').value=z?z.id:'';
    document.getElementById('zm-name').value=z?z.name:'';
    document.getElementById('zm-city').value=z?z.city:'';
    document.getElementById('zm-lat').value=z?z.lat:'';
    document.getElementById('zm-lng').value=z?z.lng:'';
    document.getElementById('zm-status').value=z?z.status:'yellow';
    document.getElementById('zm-species').value=z?z.species:'';
    document.getElementById('zm-sqft').value=z&&z.sqft?z.sqft:'';
    document.getElementById('zm-inst').value=z&&z.inst?z.inst:'';
    document.getElementById('zm-retop').value=z&&z.retop?z.retop:'';
    document.getElementById('zm-contact').value=z?z.contact:'';
    document.getElementById('zm-phone').value=z?z.phone:'';
    document.getElementById('zm-notes').value=z?z.notes:'';
    document.getElementById('zm-del').style.display=z?'flex':'none';
    document.getElementById('zoo-modal').classList.add('open');
  }

  async function lookupCoords(q){
    try{
      const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q));
      const d=await r.json();
      if(d&&d[0]) return {lat:Number(d[0].lat),lng:Number(d[0].lon)};
    }catch{}
    return null;
  }

  async function geocode(){
    const q=[document.getElementById('zm-name').value,document.getElementById('zm-city').value].filter(Boolean).join(', ');
    if(!q) return window.LAW.toast('Enter Name or City, State first');
    window.LAW.toast('Searching coordinates...');
    const res=await lookupCoords(q);
    if(res){
      document.getElementById('zm-lat').value=res.lat.toFixed(4);
      document.getElementById('zm-lng').value=res.lng.toFixed(4);
      window.LAW.toast('Coordinates found!');
    }else{window.LAW.toast('Try City, State only');}
  }

  function parseCsvRows(text){
    const lines=text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean); if(!lines.length) return [];
    const splitLine=ln=>{const out=[]; let cur='', inQ=false; for(let i=0;i<ln.length;i++){const ch=ln[i]; if(ch===Q){inQ=!inQ;} else if(ch===','&&!inQ){out.push(cur.trim());cur='';} else cur+=ch;} out.push(cur.trim()); return out;};
    const hdrIdx=lines.findIndex(l=>l.toLowerCase().startsWith('title,')||l.toLowerCase().startsWith('name,'));
    const start=hdrIdx>=0?hdrIdx+1:0;
    const hdr=hdrIdx>=0?splitLine(lines[hdrIdx]).map(x=>x.toLowerCase()):[];
    const items=[];
    for(let i=start;i<lines.length;i++){
      const cols=splitLine(lines[i]); if(!cols[0]) continue;
      if(hdr.length){
        const ti=Math.max(0,hdr.findIndex(h=>h==='title'||h==='name'));
        const ni=hdr.findIndex(h=>h==='note'||h==='comment'||h==='notes');
        if(cols[ti]) items.push({name:cols[ti],city:'',notes:ni>=0?(cols[ni]||''):''});
      }else{items.push({name:cols[0],city:cols.slice(1).join(', '),notes:''});}
    }
    return items;
  }

  if(document.getElementById('btn-bulk-zoo')) document.getElementById('btn-bulk-zoo').onclick=()=>{document.getElementById('bm-prog').textContent=''; document.getElementById('bulk-modal').classList.add('open');};
  if(document.getElementById('bm-close')) document.getElementById('bm-close').onclick=()=>document.getElementById('bulk-modal').classList.remove('open');
  if(document.getElementById('bm-file')) document.getElementById('bm-file').onchange=async e=>{const f=e.target.files?.[0]; if(!f) return; document.getElementById('bm-text').value=await f.text(); window.LAW.toast('Loaded '+f.name);};
  if(document.getElementById('bm-run')) document.getElementById('bm-run').onclick=async()=>{
    const raw=document.getElementById('bm-text').value.trim(); if(!raw) return window.LAW.toast('Upload CSV or paste names first');
    const parsed=parseCsvRows(raw); if(!parsed.length) return window.LAW.toast('No valid rows found');
    const status=document.getElementById('bm-status').value||'purple', doGeo=document.getElementById('bm-geo').checked;
    const zoos=getZoos(), ex=new Set(zoos.map(z=>z.name.toLowerCase()));
    const fresh=parsed.filter(p=>p.name && !ex.has(p.name.toLowerCase()));
    if(!fresh.length){document.getElementById('bm-prog').textContent='All facilities already exist on your map.'; return;}
    let added=0;
    for(let i=0;i<fresh.length;i++){
      const it=fresh[i]; document.getElementById('bm-prog').textContent=`Importing ${i+1}/${fresh.length}: ${it.name}...`;
      let lat=0, lng=0;
      if(doGeo){const pt=await lookupCoords([it.name,it.city].filter(Boolean).join(', ')); if(pt){lat=Number(pt.lat.toFixed(4)); lng=Number(pt.lng.toFixed(4));} await new Promise(r=>setTimeout(r,1050));}
      zoos.unshift({id:'z_'+Date.now()+'_'+i,name:it.name,city:it.city||'',lat,lng,status,species:'Habitat',sqft:0,inst:0,retop:0,contact:'',phone:'',notes:it.notes||'Imported facility'});
      ex.add(it.name.toLowerCase()); added++; saveZoos(zoos);
    }
    document.getElementById('bm-prog').textContent=`Done! Added ${added} facilities.`; renderAll(); window.LAW.toast(`Imported ${added} facilities!`);
  };

  document.getElementById('btn-map-theme').onclick=()=>{darkMap=!darkMap; localStorage.setItem(THEME_KEY,darkMap?'1':'0'); applyMapTheme();};
  document.getElementById('btn-add-zoo').onclick=()=>openModal(null);
  document.getElementById('zm-close').onclick=()=>document.getElementById('zoo-modal').classList.remove('open');
  document.getElementById('zm-geo').onclick=geocode;
  document.getElementById('zoo-search').addEventListener('input',renderAll);
  document.getElementById('btn-clear-zoos').onclick=()=>{
    const cur=getZoos();
    if(cur.length){if(confirm('Clear all pins? (Tap Reset again anytime to restore all 60 facilities)')){saveZoos([]);expandedId=null;renderAll();window.LAW.toast('Map cleared');}}
    else{saveZoos(SEED);renderAll();window.LAW.toast('Restored all 60 Lay A Weigh® facilities');}
  };
  document.getElementById('zm-save').onclick=async()=>{
    const name=document.getElementById('zm-name').value.trim();
    if(!name) return window.LAW.toast('Facility name required');
    if(!document.getElementById('zm-lat').value&&document.getElementById('zm-city').value) await geocode();
    const obj={
      id:document.getElementById('zm-id').value||('z_'+Date.now()),
      name,city:document.getElementById('zm-city').value.trim(),
      lat:parseFloat(document.getElementById('zm-lat').value)||0,
      lng:parseFloat(document.getElementById('zm-lng').value)||0,
      status:document.getElementById('zm-status').value,
      species:document.getElementById('zm-species').value.trim(),
      sqft:parseInt(document.getElementById('zm-sqft').value,10)||0,
      inst:parseInt(document.getElementById('zm-inst').value,10)||0,
      retop:parseInt(document.getElementById('zm-retop').value,10)||0,
      contact:document.getElementById('zm-contact').value.trim(),
      phone:document.getElementById('zm-phone').value.trim(),
      notes:document.getElementById('zm-notes').value.trim()
    };
    const zoos=getZoos(), idx=zoos.findIndex(x=>x.id===obj.id);
    if(idx>=0) zoos[idx]=obj; else zoos.unshift(obj);
    saveZoos(zoos); expandedId=obj.id;
    document.getElementById('zoo-modal').classList.remove('open');
    renderAll();
    if(map&&obj.lat&&obj.lng) map.setView([obj.lat,obj.lng],6);
    window.LAW.toast('Facility pin saved!');
  };
  document.getElementById('zm-del').onclick=()=>{
    const id=document.getElementById('zm-id').value;
    saveZoos(getZoos().filter(x=>x.id!==id)); expandedId=null;
    document.getElementById('zoo-modal').classList.remove('open');
    renderAll(); window.LAW.toast('Pin removed');
  };
  window.__zmFocus=id=>{const z=getZoos().find(x=>x.id===id); if(z&&map&&z.lat&&z.lng){map.setView([z.lat,z.lng],7);window.scrollTo({top:0,behavior:'smooth'});}};
  window.__zmEdit=id=>openModal(getZoos().find(x=>x.id===id));
  window.__zmBid=id=>{const z=getZoos().find(x=>x.id===id); if(z) window.LAW.loadFacilityToBid(z);};
  window.__zmDocs=id=>{const z=getZoos().find(x=>x.id===id); if(z) window.LAW.loadFacilityToDocs(z);};
  window.__zmRoute=id=>{const z=getZoos().find(x=>x.id===id); if(z) window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(z.name+' '+z.city),'_blank');};
  window.addEventListener('law:view',e=>{if(e.detail==='map'){initMap();setTimeout(()=>{if(map) map.invalidateSize();renderAll();},120);}});
})();