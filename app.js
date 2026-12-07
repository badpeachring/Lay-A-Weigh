const $=id=>document.getElementById(id);
const fmt=n=>'$'+Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const toast=m=>{const t=$('toast');if(!t)return;t.textContent=m;t.style.display='block';clearTimeout(window._tt);window._tt=setTimeout(()=>t.style.display='none',2200);};

const RATES_KEY='law_rates_v1';
const DEFAULT_RATES={
  matPrice:104,matCov:24,vrpPrice:286,vrpCov1:500,vrpCov2:250,epxPrice:240,epxCov:800,
  basePrice:240,baseUnderCov:200,baseWearCov:175,baseWallCov:225,
  rbcPrice:233,rbcNewCov:500,rbcRetopCov:600,
  ccPrice:550,ccCov1:45,ccCov2:160,pacPrice:16.35,
  ecoPrice:398.99,ecoCov:250,
  rgfPrice:100,rgrPrice:135,sandPrice:18,sandCov:500,
  hp38GranCov:35,hp38BindCov:160,hp14GranCov:52,hp14BindCov:240,
  crewDefaults:[110,55,50,40,30,30],pwSkilled:65,pwLeadAdd:10,nightAdd:5,
  perDiem:226,markup:30,insPct:5,riskPct:10,wastePct:10,
  grindFee:2600,grindExtra:2000,grindHrs2k:12,demoFee:2500,demoHrs600:12,
  mileRate:0.75,trailerLoad:400,driveRate:20,travelFood:55.5,localFlat:250,liftFee:500,storFee:500
};
function getRates(){try{return {...DEFAULT_RATES,...JSON.parse(localStorage.getItem(RATES_KEY)||'{}')};}catch{return {...DEFAULT_RATES};}}
function saveRates(r){localStorage.setItem(RATES_KEY,JSON.stringify(r));}

const SCOPES={
  new:{name:'3/4″ Full Mat (New)',warr:'Two-Year Limited Commercial Warranty',warrShort:'2-YR NEW',isNew:true,baseDays:5,sqftPerDay:350,hrsPerDay:9,risk:false},
  ripout:{name:'3/4″ Rip-Out & Replace',warr:'Two-Year Limited Commercial Warranty',warrShort:'2-YR NEW',isNew:true,baseDays:7,sqftPerDay:300,hrsPerDay:9,risk:false},
  hp38:{name:'3/8″ Granule Hand-Pack',warr:'Two-Year Limited Commercial Warranty',warrShort:'2-YR NEW',isNew:true,baseDays:4,sqftPerDay:450,hrsPerDay:9,risk:false},
  hp14:{name:'1/4″ Granule Hand-Pack',warr:'One-Year Limited Commercial Warranty',warrShort:'1-YR (1/4″)',isNew:false,baseDays:3.5,sqftPerDay:550,hrsPerDay:8.5,risk:false},
  old_retop:{name:'Old High-Risk Retop (8+y)',warr:'One-Year Limited Commercial Warranty',warrShort:'1-YR RETOP',isNew:false,baseDays:4,sqftPerDay:450,hrsPerDay:9.4,risk:true},
  std_retop:{name:'Standard 4-Yr Retop',warr:'One-Year Limited Commercial Warranty',warrShort:'1-YR RETOP',isNew:false,baseDays:3,sqftPerDay:600,hrsPerDay:8.5,risk:false},
  wear_top:{name:'1/8″ Wear Top Only',warr:'One-Year Limited Commercial Warranty',warrShort:'1-YR RETOP',isNew:false,baseDays:3,sqftPerDay:650,hrsPerDay:8.5,risk:false},
  smooth_wall:{name:'Smooth Walls (2x Paint)',warr:'One-Year Limited Commercial Warranty',warrShort:'1-YR WALLS',isNew:false,baseDays:2,sqftPerDay:750,hrsPerDay:8,risk:false}
};

let bidTab='math', lastBid=null, lastPO=null, deferredPrompt=null;
let workerPays=[...getRates().crewDefaults];

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;const b=$('btn-install-pwa');if(b)b.style.display='inline-block';});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;const b=$('btn-install-pwa');if(b)b.style.display='none';toast('Installed!');});
if($('btn-install-pwa'))$('btn-install-pwa').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('btn-install-pwa').style.display='none';};

function switchView(v){
  if(v==='scan') v='rates';
  document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.view===v));
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+v));
  window.scrollTo({top:0,behavior:'instant'});
  if(v==='rates') renderRatesTab();
  window.dispatchEvent(new CustomEvent('law:view',{detail:v}));
}

function renderWorkerInputs(){
  const n=Math.max(0,Math.min(6,+$('b-crew').value||0));
  const box=$('crew-pay-box'); if(!box) return;
  if(!n){box.innerHTML='';return;}
  const R=getRates();
  while(workerPays.length<6) workerPays.push(R.crewDefaults[workerPays.length]||30);
  let h=`<div class='micro' style='margin-bottom:5px'>WORKER PAY ($/HR EACH)</div><div class='crew-grid'>`;
  for(let i=0;i<n;i++){
    const lbl=i===0?'Lead #1':`Worker #${i+1}`;
    h+=`<div><label>${lbl}</label><input type='number' data-wi='${i}' value='${workerPays[i]}' min='0' step='1'></div>`;
  }
  box.innerHTML=h+'</div>';
  box.querySelectorAll('input[data-wi]').forEach(inp=>inp.addEventListener('input',()=>{
    workerPays[+inp.dataset.wi]=Math.max(0,+inp.value||0);
    calcAll();
  }));
}

function computeMaterials(R,scopeKey,rawSqft,rawWall,vrpCoats,fineOnly,useWaste){
  const mult=useWaste?(1+(R.wastePct/100)):1;
  const area=rawSqft*mult, wallArea=rawWall*mult;
  const rows=[], add=(acr,name,qty,unit,price,formula)=>{if(qty>0)rows.push({acr,name,qty,unit,price,cost:qty*price,formula});};
  let bpwGal=0, ccGal1=0, ccGal2=0;
  if(rawSqft>0){
    if(scopeKey==='new'||scopeKey==='ripout'){
      add('NVM','3/4″ Non-Vulc Mats (4×6)',Math.ceil(area/R.matCov),'mats',R.matPrice,`${Math.round(area)} sf ÷ ${R.matCov}`);
      if(vrpCoats>0) add('MBE',`VRP-111 (${vrpCoats}-coat)`,Math.ceil(area/(vrpCoats===2?R.vrpCov2:R.vrpCov1)),'kits',R.vrpPrice,`${Math.round(area)} sf ÷ ${vrpCoats===2?R.vrpCov2:R.vrpCov1}`);
      add('STE','Structural Epoxy #3 (2.5g)',Math.ceil(area/R.epxCov),'kits',R.epxPrice,`${Math.round(area)} sf ÷ ${R.epxCov}`);
      add('BPU','Base Polymer Underbed (5g)',Math.ceil(area/R.baseUnderCov),'pails',R.basePrice,`${Math.round(area)} sf ÷ ${R.baseUnderCov}`);
      add('RBC','RBC Yellow Grout (5g)',Math.ceil(area/R.rbcNewCov),'pails',R.rbcPrice,`${Math.round(area)} sf ÷ ${R.rbcNewCov}`);
      bpwGal+=(area/R.baseWearCov)*5; ccGal1+=area/R.ccCov1; ccGal2+=area/R.ccCov2;
      add('RGF','Fine Rubber Granules (50lb)',Math.ceil((area/390)*2),'bags',R.rgfPrice,`(${Math.round(area)} ÷ 390) × 2`);
      if(!fineOnly) add('RGR','Rough Rubber Granules (50lb)',Math.ceil(area/390),'bags',R.rgrPrice,`${Math.round(area)} ÷ 390`);
      add('SSD','Silica Sand (50lb)',Math.ceil(area/R.sandCov),'bags',R.sandPrice,`${Math.round(area)} sf ÷ ${R.sandCov}`);
    }else if(scopeKey==='hp38'||scopeKey==='hp14'){
      const is38=scopeKey==='hp38', gCov=is38?R.hp38GranCov:R.hp14GranCov, bCov=is38?R.hp38BindCov:R.hp14BindCov;
      if(vrpCoats>0) add('MBE',`VRP-111 (${vrpCoats}-coat)`,Math.ceil(area/(vrpCoats===2?R.vrpCov2:R.vrpCov1)),'kits',R.vrpPrice,`${Math.round(area)} sf ÷ ${vrpCoats===2?R.vrpCov2:R.vrpCov1}`);
      add('STE','Structural Epoxy #3 (2.5g)',Math.ceil(area/R.epxCov),'kits',R.epxPrice,`${Math.round(area)} sf ÷ ${R.epxCov}`);
      add('BND',`Liquid Rubber Binder (${is38?'3/8″':'1/4″'}, 5g)`,Math.ceil(area/bCov),'pails',R.basePrice,`${Math.round(area)} sf ÷ ${bCov}`);
      add('RGF',`Rubber Granules (${is38?'3/8″':'1/4″'}, 50lb)`,Math.ceil(area/gCov),'bags',R.rgfPrice,`${Math.round(area)} sf ÷ ${gCov}`);
      const ecoPails=Math.ceil(((area*2)/R.ecoCov)/5);
      add('ECO','Black Polyurethane Topcoat (2c, 5g)',ecoPails,'pails',R.ecoPrice,`(${Math.round(area)} × 2 ÷ ${R.ecoCov}) ÷ 5`);
    }else if(scopeKey==='old_retop'||scopeKey==='std_retop'||scopeKey==='wear_top'){
      if(vrpCoats>0&&scopeKey==='old_retop') add('MBE',`VRP-111 Patches (${vrpCoats}-coat)`,Math.ceil((area*0.25)/(vrpCoats===2?R.vrpCov2:R.vrpCov1)),'kits',R.vrpPrice,`25% area ÷ ${vrpCoats===2?R.vrpCov2:R.vrpCov1}`);
      add('STE','Structural Epoxy #3 (2.5g)',Math.ceil(area/R.epxCov),'kits',R.epxPrice,`${Math.round(area)} sf ÷ ${R.epxCov}`);
      if(scopeKey!=='wear_top') add('RBC','RBC Yellow Grout (5g)',Math.ceil(area/R.rbcRetopCov),'pails',R.rbcPrice,`${Math.round(area)} sf ÷ ${R.rbcRetopCov}`);
      bpwGal+=(area/R.baseWearCov)*5; ccGal1+=area/R.ccCov1; ccGal2+=area/R.ccCov2;
      add('RGF','Fine Rubber Granules (50lb)',Math.ceil((area/390)*2),'bags',R.rgfPrice,`(${Math.round(area)} ÷ 390) × 2`);
      if(!fineOnly) add('RGR','Rough Rubber Granules (50lb)',Math.ceil(area/390),'bags',R.rgrPrice,`${Math.round(area)} ÷ 390`);
      add('SSD','Silica Sand (50lb)',Math.ceil(area/R.sandCov),'bags',R.sandPrice,`${Math.round(area)} sf ÷ ${R.sandCov}`);
    }else if(scopeKey==='smooth_wall'){
      bpwGal+=(area/R.baseWallCov)*5; ccGal1+=area/R.ccCov2; ccGal2+=area/R.ccCov2;
    }
  }
  if(rawWall>0){bpwGal+=(wallArea/R.baseWallCov)*5; ccGal1+=wallArea/R.ccCov2; ccGal2+=wallArea/R.ccCov2;}
  if(bpwGal>0) add('BPW',rawWall>0?'Base Polymer Wear + Walls (5g)':'Base Polymer Wear Layer (5g)',Math.ceil(bpwGal/5),'pails',R.basePrice,`${bpwGal.toFixed(1)} gal ÷ 5`);
  if(ccGal1+ccGal2>0){
    const ccPails=Math.ceil((ccGal1+ccGal2)/5), pacU=Math.ceil(ccGal1/5);
    add('CCP','Colorcoat AL Paint (2 Coats, 5g)',ccPails,'pails',R.ccPrice,`(${ccGal1.toFixed(1)}g + ${ccGal2.toFixed(1)}g) ÷ 5`);
    add('PAC','Paint Accelerator (Coat 1)',pacU,'units',R.pacPrice,`1 per 5g pail Coat 1`);
  }
  const tot=rows.reduce((s,r)=>s+r.cost,0);
  return {rawSqft,rawWall,useWaste,rows,tot};
}

function calcAll(){
  const R=getRates(), sk=$('b-scope').value, sc=SCOPES[sk]||SCOPES.new;
  const sqft=Math.max(0,+$('b-sqft').value||0), wallSqft=Math.max(0,+$('b-wall-sqft').value||0);
  const totSqft=sqft+wallSqft;
  const crew=Math.max(0,Math.min(6,+$('b-crew').value||0));
  const miles1=Math.max(0,+$('b-miles').value||0);
  const pdInput=$('b-perdiem').value;
  const perDiemRate=pdInput===''?0:Math.max(0,+pdInput||0);
  const vrpCoats=+$('b-vrp').value, fineOnly=$('b-gran').value==='fine', useWaste=$('b-waste').checked;
  const shift=+$('b-shift').value||12, phases=Math.max(1,+$('b-phases').value||1);
  const markup=Math.max(0,+$('b-markup').value||0), stalls=Math.max(0,+$('b-stalls').value||0);
  const extraEquip=Math.max(0,+$('b-equip').value||0);
  const grind=$('b-grind').checked, demo=$('b-demo').checked, moist=$('b-moist').checked, waitPd=$('b-wait-pd').checked;
  const pw=$('b-pw').checked, night=$('b-night').checked, lift=$('b-lift').checked, stor=$('b-stor').checked;
  const useIns=$('b-ins').checked, useRisk=(totSqft>0&&sc.risk)||$('b-risk').checked;

  const po=computeMaterials(R,sk,sqft,wallSqft,vrpCoats,fineOnly,useWaste);
  lastPO=po;

  // Schedule & Hours
  let activeDays=totSqft>0?Math.max(2,Math.ceil(sc.baseDays+(Math.max(0,totSqft-400)/sc.sqftPerDay))):0;
  if(shift===8&&activeDays>0) activeDays=Math.ceil(activeDays*1.25);
  const phaseExtraDays=phases>1&&totSqft>0?(phases-1)*Math.max(3,Math.ceil(activeDays*0.5)):0;
  const phaseWaitDays=phases>1&&totSqft>0?(phases-1)*3:0;
  const pauseDays=(totSqft>0&&moist)?2:0;
  const workDays=activeDays+phaseExtraDays;
  const billedCalDays=workDays+(waitPd?(pauseDays+phaseWaitDays):(pauseDays));
  const totalCalDays=workDays+pauseDays+phaseWaitDays;

  const baseHrs=totSqft>0?Math.round(workDays*sc.hrsPerDay):0;
  const moistHrs=(totSqft>0&&moist)?3:0;
  const grindHrs=(totSqft>0&&grind)?Math.ceil(totSqft/2000)*R.grindHrs2k:0;
  const demoHrs=(totSqft>0&&demo)?Math.ceil(totSqft/600)*R.demoHrs600:0;
  const crewHrs=baseHrs+moistHrs+grindHrs+demoHrs;

  // Per-worker hourly sum
  const effPays=[];
  for(let i=0;i<crew;i++){
    let p=Number(workerPays[i]||0);
    if(pw) p=(i===0)?(p+R.pwLeadAdd):Math.max(p,R.pwSkilled);
    if(night) p+=R.nightAdd;
    effPays.push(p);
  }
  const crewRate=effPays.reduce((a,b)=>a+b,0);
  const labor=crewHrs*crewRate;

  // Equipment & Prep Fees
  const grindEquip=(totSqft>0&&grind)?(R.grindFee+(totSqft>2500?R.grindExtra:0)):0;
  const demoEquip=(totSqft>0&&demo)?R.demoFee:0;
  const equip=grindEquip+demoEquip+extraEquip;

  // Mobilization
  let mob=0, mobFormula='0 miles';
  const rtMiles=miles1*2;
  if(miles1>0){
    if(miles1<=50){
      mob=R.localFlat+(rtMiles*R.mileRate);
      mobFormula=`$${R.localFlat} local + (${rtMiles} rt mi × $${R.mileRate})`;
    }else{
      const dHrs=Math.ceil(rtMiles/58), tDays=Math.max(1,Math.ceil(dHrs/10));
      const fuel=rtMiles*R.mileRate, drv=dHrs*R.driveRate, food=R.travelFood*crew*tDays;
      mob=fuel+R.trailerLoad+drv+food;
      mobFormula=`${rtMiles}mi×$${R.mileRate} (${fmt(fuel)}) + $${R.trailerLoad} load + ${dHrs}h×$${R.driveRate} driver (${fmt(drv)}) + ${crew}×${tDays}d×$${R.travelFood} food (${fmt(food)})`;
    }
  }
  const logistics=(lift?R.liftFee:0)+(stor?R.storFee:0);
  const perDiem=perDiemRate*crew*billedCalDays;

  const directHard=po.tot+labor+equip+perDiem+mob+logistics;
  const ins=useIns?directHard*(R.insPct/100):0;
  const riskRes=useRisk?directHard*(R.riskPct/100):0;
  const hardTotal=directHard+ins+riskRes;
  const profit=hardTotal*(markup/100);
  const total=hardTotal+profit;
  const psf=totSqft>0?total/totSqft:0;

  const fixedDeploy=(mob+logistics+equip+perDiem)*(1+markup/100);
  const varTotal=Math.max(0,total-fixedDeploy);
  const varPsf=totSqft>0?varTotal/totSqft:0;
  const firstStall=stalls<=0?0:(stalls===1?total:fixedDeploy+(varTotal/stalls));
  const addStall=stalls<=1?0:(total-firstStall)/(stalls-1);

  lastBid={client:$('b-client').value||'Facility',room:$('b-room').value||'Enclosure',scopeKey:sk,scope:sc,sqft,wallSqft,totSqft,crew,workerPays:workerPays.slice(0,crew),effPays,crewRate,miles1,perDiemRate,shift,phases,markup,stalls,extraEquip,calDays:totalCalDays,workDays,billedCalDays,crewHrs,baseHrs,moistHrs,grindHrs,demoHrs,labor,mats:po.tot,equip,grindEquip,demoEquip,perDiem,mob,mobFormula,logistics,ins,riskRes,hardTotal,profit,total,psf,fixedDeploy,varTotal,varPsf,firstStall,addStall};

  $('out-total').textContent=fmt(total);
  $('out-psf').textContent=`${fmt(psf)} / sf • ${totalCalDays} Cal Days${workDays?` (${workDays} work)`:''}`;
  const wb=$('out-warr'); wb.textContent=sc.warrShort; wb.className='badge '+(sc.isNew?'b-2yr':'b-1yr');
  $('out-risk-badge').innerHTML=useRisk?`<div class='badge b-warn'>+10% RISK</div>`:'';
  const rm=($('b-room').value||'').toLowerCase();
  $('out-species-warn').innerHTML=/pig|swine|hog|boar|cat|tiger|lion|jaguar|leopard|felid|chimp|orangutan|baboon|macaque|monkey/.test(rm)?`<div class='badge b-warn'>Species Exclusion: Swine, large felids, edge-peeling primates</div>`:'';

  let advCnt=0;
  ['b-grind','b-demo','b-moist','b-wait-pd','b-pw','b-night','b-lift','b-stor','b-risk'].forEach(id=>{if($(id)?.checked)advCnt++;});
  if(wallSqft>0) advCnt++; if(phases>1) advCnt++; if(shift===8) advCnt++;
  $('adv-count-pill').textContent=advCnt?`${advCnt} active`:'Default';

  let out='';
  if(bidTab==='math'){
    const payStr=effPays.length?effPays.map(x=>'$'+x).join(' + ')+` = $${crewRate}/hr`:'Pick crew size';
    const hrParts=[`${baseHrs} base`,moistHrs?`${moistHrs} moist`:'',grindHrs?`${grindHrs} grind`:'',demoHrs?`${demoHrs} demo`:''].filter(Boolean).join(' + ');
    out=`
      <div class='kv'><span>1. Live Materials (${po.rows.length} items${useWaste?' +'+R.wastePct+'%':''})</span><b>${fmt(po.tot)}</b></div>
      <div class='formula-line'>Pulled live from bucket/mat PO (tap Materials PO tab to inspect)</div>
      <div class='kv'><span>2. Crew Labor (${crewHrs} hrs × $${crewRate}/hr)</span><b>${fmt(labor)}</b></div>
      <div class='formula-line'>Rates: ${payStr} | Hrs: ${hrParts||'0'}</div>
      <div class='kv'><span>3. Per Diem (${crew} × ${billedCalDays}d × $${perDiemRate})</span><b>${fmt(perDiem)}</b></div>
      <div class='kv'><span>4. Mobilization &amp; Site Fees</span><b>${fmt(mob+logistics)}</b></div>
      <div class='formula-line'>${mobFormula}${logistics?` + $${logistics} site fees`:''}</div>
      <div class='kv'><span>5. Prep / Demo / Extra Equipment</span><b>${fmt(equip)}</b></div>
      ${equip?`<div class='formula-line'>Grind ${fmt(grindEquip)} + Demo ${fmt(demoEquip)} + Extra ${fmt(extraEquip)}</div>`:''}
      ${useIns?`<div class='kv'><span>6. Insurance (${R.insPct}% of direct)</span><b>${fmt(ins)}</b></div>`:''}
      ${useRisk?`<div class='kv'><span>7. High-Risk Reserve (${R.riskPct}%)</span><b>${fmt(riskRes)}</b></div>`:''}
      <div class='kv'><span>Hard Cost Subtotal</span><b>${fmt(hardTotal)}</b></div>
      <div class='kv'><span>Markup (${markup}%)</span><b>${fmt(profit)}</b></div>
      <div class='kv'><span>COMMERCIAL BID TOTAL</span><b style='color:#fbbf24'>${fmt(total)}</b></div>`;
  }else if(bidTab==='po'){
    out=po.rows.length?`<div style='overflow-x:auto'><table><thead><tr><th>Item</th><th>Qty</th><th>Cost</th></tr></thead><tbody>${po.rows.map(r=>`<tr><td><span class='acr'>${r.acr}</span>${r.name}<div style='font-size:10px;color:#7dd3fc'>${r.formula} @ ${fmt(r.price)}</div></td><td><b>${r.qty}</b> ${r.unit}</td><td><b>${fmt(r.cost)}</b></td></tr>`).join('')}</tbody></table></div><div class='kv mt8'><span>Live PO Material Total</span><b style='color:#fbbf24'>${fmt(po.tot)} (${fmt(totSqft?po.tot/totSqft:0)}/sf)</b></div>`:`<div class='muted' style='text-align:center;padding:12px'>Enter Sq Ft above to calculate live buckets, mats &amp; bags.</div>`;
  }else{
    out=`<div class='kv'><span>Fixed Site Deployment</span><b>${fmt(fixedDeploy)}</b></div>
      <div class='kv'><span>System Install (${totSqft} sf @ ${fmt(varPsf)}/sf)</span><b>${fmt(varTotal)}</b></div>
      ${stalls>0?`<div class='kv'><span>First Stall / Add-On Stall</span><b>${fmt(firstStall)} / ${fmt(addStall)}</b></div>`:''}
      <div class='kv'><span>Schedule</span><b>${totalCalDays} Calendar Days</b></div>
      <div class='kv'><span>Warranty</span><b>${sc.warr}</b></div>
      <div class='kv'><span>TOTAL TURNKEY QUOTE</span><b style='color:#fbbf24'>${fmt(total)}</b></div>`;
  }
  $('out-breakdown').innerHTML=out;
}

function renderRatesTab(){
  const sec=$('view-rates'); if(!sec) return;
  const R=getRates();
  const field=(k,lbl,step='any')=>`<div><label>${lbl}</label><input type='number' step='${step}' data-rk='${k}' value='${R[k]}'></div>`;
  sec.innerHTML=`
    <div id='sync-panel'></div>
    <div class='card'>
      <div class='card-h'><div class='card-title'>Material Prices &amp; Coverage</div><button class='btn-sm' id='r-reset'>Reset Defaults</button></div>
      <div class='grid3'>${field('matPrice','3/4″ Mat ($)')}${field('matCov','Mat sf/ea')}${field('vrpPrice','VRP-111 Kit ($)')}</div>
      <div class='grid3 mt8'>${field('vrpCov1','VRP 1c sf')}${field('vrpCov2','VRP 2c sf')}${field('epxPrice','Epoxy #3 ($)')}</div>
      <div class='grid3 mt8'>${field('epxCov','Epoxy #3 sf')}${field('basePrice','Base 5g ($)')}${field('baseUnderCov','Underbed sf')}</div>
      <div class='grid3 mt8'>${field('baseWearCov','Wear 5g sf')}${field('baseWallCov','Wall 5g sf')}${field('rbcPrice','RBC 5g ($)')}</div>
      <div class='grid3 mt8'>${field('ccPrice','Colorcoat 5g ($)')}${field('ccCov1','Coat 1 sf/g')}${field('ccCov2','Coat 2 sf/g')}</div>
      <div class='grid3 mt8'>${field('ecoPrice','Eco-Tuff 5g ($)')}${field('ecoCov','Eco sf/g')}${field('pacPrice','Accel ($)')}</div>
      <div class='grid3 mt8'>${field('rgfPrice','Fine Bag ($)')}${field('rgrPrice','Rough Bag ($)')}${field('sandPrice','Sand Bag ($)')}</div>
      <div class='grid3 mt8'>${field('hp38GranCov','3/8″ sf/bag')}${field('hp38BindCov','3/8″ sf/5g')}${field('hp14GranCov','1/4″ sf/bag')}</div>
      <div class='grid3 mt8'>${field('hp14BindCov','1/4″ sf/5g')}${field('wastePct','Waste %')}${field('markup','Default Markup %')}</div>
    </div>
    <div class='card'>
      <div class='card-h'><div class='card-title'>Labor, Prep &amp; Travel Formulas</div></div>
      <div class='grid3'>${field('perDiem','Per Diem $/d')}${field('pwSkilled','PW Skilled $/h')}${field('pwLeadAdd','PW Lead +$/h')}</div>
      <div class='grid3 mt8'>${field('nightAdd','Night +$/h')}${field('insPct','Insurance %')}${field('riskPct','Risk Reserve %')}</div>
      <div class='grid3 mt8'>${field('grindFee','Grind <=2.5k ($)')}${field('grindExtra','Grind >2.5k (+$)')}${field('grindHrs2k','Grind h/2k sf')}</div>
      <div class='grid3 mt8'>${field('demoFee','Demo Equip ($)')}${field('demoHrs600','Demo h/600 sf')}${field('mileRate','$/RT Mile')}</div>
      <div class='grid3 mt8'>${field('trailerLoad','Load Fee ($)')}${field('driveRate','Driver $/h')}${field('travelFood','Travel Food $/d')}</div>
      <div class='grid3 mt8'>${field('localFlat','Local Flat ($)')}${field('liftFee','No Forklift ($)')}${field('storFee','No Storage ($)')}</div>
      <button class='btn green full mt10' id='r-save'><b>Save Rate Sheet</b><small>Updates Bid &amp; PO immediately</small></button>
    </div>`;
  window.dispatchEvent(new CustomEvent('law:sync-mount'));
  $('r-save').onclick=()=>{
    const nr=getRates();
    sec.querySelectorAll('input[data-rk]').forEach(i=>nr[i.dataset.rk]=parseFloat(i.value)||0);
    saveRates(nr);
    $('b-markup').value=nr.markup;
    calcAll(); toast('Rates saved!');
  };
  $('r-reset').onclick=()=>{if(!confirm('Reset all rates to defaults?'))return; localStorage.removeItem(RATES_KEY); workerPays=[...DEFAULT_RATES.crewDefaults]; renderRatesTab(); calcAll(); toast('Rates reset');};
}

function renderSaved(){
  const list=JSON.parse(localStorage.getItem('law_bids_v1')||'[]');
  $('saved-count').textContent=`${list.length} saved ▾`;
  $('saved-list').innerHTML=list.length?list.map((b,i)=>`<div class='saved-item'><div><b style='font-size:13px'>${b.client} — ${b.room}</b><div class='muted'>${b.totSqft||b.sqft||0} sf • ${fmt(b.total)}</div></div><div style='display:flex;gap:5px'><button onclick='loadBid(${i})'>Load</button><button onclick='delBid(${i})' style='color:#f87171'>✕</button></div></div>`).join(''):`<div class='muted'>No saved bids.</div>`;
}
window.loadBid=i=>{
  const b=JSON.parse(localStorage.getItem('law_bids_v1')||'[]')[i]; if(!b)return;
  $('b-client').value=b.client||''; $('b-room').value=b.room||''; $('b-scope').value=SCOPES[b.scopeKey]?b.scopeKey:'new';
  $('b-sqft').value=b.sqft||''; $('b-wall-sqft').value=b.wallSqft||''; $('b-crew').value=b.crew||0;
  if(Array.isArray(b.workerPays)&&b.workerPays.length){b.workerPays.forEach((p,idx)=>workerPays[idx]=p);}
  $('b-miles').value=b.miles1||''; $('b-perdiem').value=b.perDiemRate??''; $('b-markup').value=b.markup??30;
  renderWorkerInputs(); calcAll(); toast('Bid loaded');
};
window.delBid=i=>{const l=JSON.parse(localStorage.getItem('law_bids_v1')||'[]'); l.splice(i,1); localStorage.setItem('law_bids_v1',JSON.stringify(l)); renderSaved();};

$('btn-reset-bid').onclick=()=>{
  ['b-client','b-room','b-sqft','b-wall-sqft','b-miles','b-perdiem','b-stalls','b-equip'].forEach(id=>$(id).value='');
  ['b-grind','b-demo','b-moist','b-wait-pd','b-pw','b-night','b-lift','b-stor','b-risk'].forEach(id=>$(id).checked=false);
  $('b-crew').value='0'; $('b-phases').value='1'; $('b-shift').value='12'; $('b-markup').value=getRates().markup;
  renderWorkerInputs(); calcAll(); toast('Cleared');
};
$('btn-save-bid').onclick=()=>{const l=JSON.parse(localStorage.getItem('law_bids_v1')||'[]'); l.unshift({...lastBid,savedAt:new Date().toISOString()}); localStorage.setItem('law_bids_v1',JSON.stringify(l.slice(0,50))); renderSaved(); $('saved-bids-box').open=true; toast('Bid saved');};
$('btn-copy-prop').onclick=()=>{
  const b=lastBid;
  navigator.clipboard.writeText(`THE BESPOKE RENEWAL, LLC — LAY A WEIGH® PROPOSAL\nFacility: ${b.client} | Area: ${b.room}\nScope: ${b.scope.name} (${b.totSqft} sq ft)\nSchedule: ${b.calDays} Calendar Days\nTOTAL: ${fmt(b.total)} (${fmt(b.psf)}/sf)\n(Mobilization, freight, and site logistics included.)\nWarranty: ${b.scope.warr}\nSeth McNab, COO | (254) 265-5275 | thebespokerenewal@gmail.com`).then(()=>toast('Quote copied'));
};
$('btn-copy-po').onclick=()=>{
  if(!lastPO||!lastPO.rows.length) return toast('Enter sq ft first');
  const txt=`LAY A WEIGH® MATERIAL ORDER (${lastPO.rawSqft} sf floor${lastPO.rawWall?' + '+lastPO.rawWall+' sf walls':''})\n`+lastPO.rows.map(r=>`${r.qty}= ${r.name} [${r.acr}] (${r.unit})`).join('\n')+`\nEst. Material Total: ${fmt(lastPO.tot)}`;
  navigator.clipboard.writeText(txt).then(()=>toast('PO copied'));
};

$('cloud-pill').onclick=()=>switchView('rates');
$('b-crew').addEventListener('change',()=>{renderWorkerInputs();calcAll();});
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
document.querySelectorAll('#bid-subtabs button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#bid-subtabs button').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); bidTab=b.dataset.mode; calcAll();
});
['b-client','b-room','b-scope','b-sqft','b-wall-sqft','b-miles','b-perdiem','b-vrp','b-gran','b-shift','b-phases','b-markup','b-stalls','b-equip','b-grind','b-demo','b-moist','b-wait-pd','b-pw','b-night','b-lift','b-stor','b-ins','b-risk','b-waste'].forEach(id=>$(id)?.addEventListener('input',calcAll));

window.LAW={
  switchView,toast,getLastBid:()=>lastBid,
  loadFacilityToBid:z=>{$('b-client').value=z.name||'';$('b-room').value=z.species||'';$('b-sqft').value=z.sqft||'';calcAll();switchView('bid');toast('Loaded '+z.name);},
  loadFacilityToDocs:z=>{switchView('docs');setTimeout(()=>window.LAW_DOCS_HUB?.loadFacility?.(z),40);},
  updateCloudPill:(ok,lbl)=>{const p=$('cloud-pill');if(!p)return;p.textContent=ok?(lbl||'● Synced'):'● Offline';p.classList.toggle('online',!!ok);}
};
$('b-markup').value=getRates().markup;
renderWorkerInputs(); calcAll(); renderSaved();
