(() => {
  'use strict';
  const STORE_KEY = 'aushadhi.facility.v1';
  const DAY = 86400000;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const dateISO = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
  const offsetDate = (days) => dateISO(today().getTime() + days * DAY);
  const escapeHTML = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => `NPR ${Math.round(n).toLocaleString('en-IN')}`;
  const pad = n => String(n).padStart(2,'0');
  const fmtDate = (iso, opts = {day:'numeric',month:'short',year:'numeric'}) => iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB',opts) : '—';
  const seedMedicines = [
    ['Paracetamol','500 mg tablet','PAR-500','Tablet',12,500,0.9,220,120],
    ['Amoxicillin','500 mg capsule','AMX-500','Capsule',8,180,2.4,56,40],
    ['ORS','Low osmolarity sachet','ORS-ORS','Sachet',10,240,12,72,30],
    ['Zinc sulphate','20 mg dispersible tablet','ZNC-20','Tablet',8,120,7,90,45],
    ['Iron + folic acid','60 mg + 400 mcg tablet','IFA-60','Tablet',10,350,16,75,60],
    ['Oxytocin','10 IU / ml injection','OXY-10','Ampoule',6,65,4.2,24,20],
    ['Magnesium sulphate','50% injection','MGS-50','Ampoule',4,44,2.1,8,12],
    ['Amoxicillin','250 mg / 5 ml suspension','AMX-SUS','Bottle',6,85,1.8,38,20],
    ['Cotrimoxazole','480 mg tablet','CTX-480','Tablet',5,90,4,30,20],
    ['Albendazole','400 mg chewable tablet','ALB-400','Tablet',5,80,5,28,20],
    ['Amlodipine','5 mg tablet','AML-5','Tablet',5,100,8,35,20],
    ['Salbutamol','2 mg tablet','SAL-2','Tablet',4,60,3,24,16],
    ['Metronidazole','400 mg tablet','MTZ-400','Tablet',5,80,6,32,20],
    ['Gentamicin','40 mg / ml injection','GEN-40','Ampoule',4,45,2.4,18,12],
    ['Vitamin A','200,000 IU capsule','VITA-A','Capsule',5,40,4,22,12],
    ['Chlorhexidine','7.1% gel','CHX-GEL','Tube',4,30,4,12,10],
    ['Tetanus vaccine','0.5 ml injection','TTV-05','Vial',3,24,3.5,10,8],
    ['Gentian violet','1% solution','GV-1','Bottle',3,20,3,9,6],
    ['Eye ointment','Tetracycline 1%','EYE-1','Tube',3,24,4,14,8],
    ['Condoms','Male, 52 mm','CON-52','Piece',8,250,20,70,40]
  ];
  const compositionCatalog={
    'PAR-500':'Paracetamol 500 mg per tablet',
    'AMX-500':'Amoxicillin 500 mg per capsule',
    'ORS-ORS':'Glucose anhydrous 13.5 g + sodium chloride 2.6 g + potassium chloride 1.5 g + trisodium citrate dihydrate 2.9 g per sachet',
    'ZNC-20':'Zinc sulphate, equivalent to 20 mg elemental zinc per tablet',
    'IFA-60':'Ferrous sulphate, equivalent to 60 mg elemental iron + folic acid 400 mcg',
    'OXY-10':'Oxytocin 10 IU per mL',
    'MGS-50':'Magnesium sulphate 50% w/v (500 mg per mL)',
    'AMX-SUS':'Amoxicillin 250 mg per 5 mL after reconstitution',
    'CTX-480':'Sulfamethoxazole 400 mg + trimethoprim 80 mg per tablet',
    'ALB-400':'Albendazole 400 mg per chewable tablet',
    'AML-5':'Amlodipine 5 mg per tablet',
    'SAL-2':'Salbutamol 2 mg per tablet',
    'MTZ-400':'Metronidazole 400 mg per tablet',
    'GEN-40':'Gentamicin 40 mg per mL',
    'VITA-A':'Vitamin A 200,000 IU per capsule',
    'CHX-GEL':'Chlorhexidine digluconate 7.1% gel',
    'TTV-05':'Tetanus-containing vaccine, 0.5 mL dose (verify product label)',
    'GV-1':'Gentian violet 1% w/v solution',
    'EYE-1':'Tetracycline hydrochloride 1% w/w eye ointment',
    'CON-52':'Natural rubber latex condom, lubricated, nominal width 52 mm'
  };
  function enrichFacility(data){data.bills=data.bills||[];data.requisitions=data.requisitions||[];data.medicines.forEach(m=>{m.composition=m.composition||compositionCatalog[m.code]||'Composition not recorded';m.batches.forEach(b=>{b.manufacturer=b.manufacturer||'Not recorded';});});data.transactions.forEach(t=>{t.company=t.company||'Not recorded';});return data;}
  const daysToMonthEnd = () => new Date(today().getFullYear(),today().getMonth()+1,0).getDate()-today().getDate();
  function initialState(){
    const medicines=seedMedicines.map((x,i)=>{
      const [name,form,code,unit,minStock,baseQty,cost,monthlyUse,expiryDays]=x;
      const qty=baseQty;
      const batches=[{id:`b-${i}-a`,number:`${code}-${String(i+24).padStart(3,'0')}`,expiry:offsetDate(expiryDays),quantity:Math.round(qty*.62),received:offsetDate(-86),unitCost:cost}];
      batches.push({id:`b-${i}-b`,number:`${code}-${String(i+51).padStart(3,'0')}`,expiry:offsetDate(250+(i%5)*31),quantity:qty-batches[0].quantity,received:offsetDate(-34),unitCost:cost,manufacturer:'Not recorded'});
      batches[0].manufacturer='Not recorded';
      return {id:`med-${i+1}`,name,form,code,composition:compositionCatalog[code]||'Composition not recorded',unit,minStock,monthlyUse,unitCost:cost,batches,lastMovement:offsetDate(-1-(i%5))};
    });
    // Deliberate pilot-style examples for training: three medicines below minimum and two batches near expiry.
    medicines.forEach((m,i)=>{m.batches[0].expiry=offsetDate(180+(i%4)*20);});
    medicines[5].batches[0].quantity=2; medicines[5].batches[1].quantity=1;
    medicines[6].batches[0].quantity=1; medicines[6].batches[1].quantity=1;
    medicines[10].batches[0].quantity=2; medicines[10].batches[1].quantity=1;
    medicines[2].batches[0].expiry=offsetDate(42);
    medicines[13].batches[0].expiry=offsetDate(76);
    const now=new Date();
    const localTime=(day,hour,minute)=>{const d=new Date(today());d.setDate(d.getDate()+day);d.setHours(hour,minute,0,0);return d.toISOString()};
    const transactions=[
      {id:'tx-seed-1',medicineId:'med-1',type:'receipt',quantity:120,batch:'PAR-500-082',reference:'DN-2026-104',recipient:'',notes:'District store delivery',user:'Store Keeper',at:localTime(-1,10,34),synced:true},
      {id:'tx-seed-2',medicineId:'med-3',type:'issue',quantity:24,batch:'ORS-ORS-026',reference:'ISS-2026-068',recipient:'OPD dispensing',notes:'',user:'Store Keeper',at:localTime(-1,9,12),synced:true},
      {id:'tx-seed-3',medicineId:'med-2',type:'issue',quantity:16,batch:'AMX-500-025',reference:'ISS-2026-067',recipient:'OPD dispensing',notes:'',user:'Store Keeper',at:localTime(-2,15,46),synced:true},
      {id:'tx-seed-4',medicineId:'med-5',type:'receipt',quantity:100,batch:'IFA-60-028',reference:'DN-2026-101',recipient:'',notes:'Monthly supply',user:'Store Keeper',at:localTime(-3,11,8),synced:true},
      {id:'tx-seed-5',medicineId:'med-11',type:'issue',quantity:8,batch:'AML-5-034',reference:'ISS-2026-066',recipient:'Dispensary',notes:'',user:'Store Keeper',at:localTime(-4,13,22),synced:true},
      {id:'tx-seed-6',medicineId:'med-7',type:'issue',quantity:4,batch:'MGS-50-030',reference:'ISS-2026-063',recipient:'Maternity',notes:'',user:'Store Keeper',at:localTime(-5,14,15),synced:true}
    ];
    return {version:1,facility:'Thimi Health Post',medicines,transactions,requisitions:[],bills:[],updatedAt:new Date().toISOString()};
  }
  let facilityCache={};
  function load(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORE_KEY));
      if(saved?.version===1&&saved.facilities){facilityCache=saved.facilities;const active=saved.activeFacility||'Thimi Health Post';if(facilityCache[active])return enrichFacility(facilityCache[active]);}
      if(saved?.version===1&&Array.isArray(saved.medicines)&&Array.isArray(saved.transactions)){facilityCache[saved.facility]=enrichFacility(saved);return facilityCache[saved.facility];}
    }catch(e){console.warn('Could not read local Aushadhi data',e);}
    const fresh=initialState();facilityCache[fresh.facility]=fresh;return fresh;
  }
  let state=load(), inventoryFilter='all', transactionFilter='all', sortAscending=false, billingCart=[];
  const selectEnhancers=new Map();
  let companyManuallyEdited=false,lastPreviewMedicineId='';
  function save(){state.updatedAt=new Date().toISOString();facilityCache[state.facility]=state;try{localStorage.setItem(STORE_KEY,JSON.stringify({version:1,activeFacility:state.facility,facilities:facilityCache}));$('#lastSaved').textContent='Saved just now';}catch(e){toast('Could not save on this device. Check available storage.','error');}}
  const getMedicine=id=>state.medicines.find(m=>m.id===id);
  const batchTotal=m=>m.batches.reduce((sum,b)=>sum+Number(b.quantity||0),0);
  const usableQty=m=>m.batches.filter(b=>b.expiry>=dateISO(today())).reduce((sum,b)=>sum+Number(b.quantity||0),0);
  const nearBatches=m=>m.batches.filter(b=>b.quantity>0&&b.expiry>=dateISO(today())&&b.expiry<=offsetDate(90));
  const statusFor=m=>{const qty=usableQty(m);return qty<=0?'out':qty<m.minStock?'low':'adequate';};
  const nextExpiry=m=>m.batches.filter(b=>b.quantity>0).sort((a,b)=>a.expiry.localeCompare(b.expiry))[0]?.expiry||'';
  const movementsFor=m=>state.transactions.filter(t=>t.medicineId===m.id).sort((a,b)=>b.at.localeCompare(a.at));
  const txnLabel=t=>t.type==='receipt'?'Stock received':t.type==='issue'?'Stock issued':'Adjustment';
  const signed=t=>t.type==='receipt'||(t.type==='adjustment'&&t.direction!=='out')?'+':'−';
  function statusHtml(m){const s=statusFor(m);return `<span class="status-badge ${s}"><i class="dot ${s==='adequate'?'green':s==='low'?'amber':''}" style="${s==='out'?'background:#d47a70':''}"></i>${s==='adequate'?'Adequate':s==='low'?'Low stock':'Out of stock'}</span>`;}
  function companySummary(m){const names=[...new Set(m.batches.filter(b=>b.quantity>0).sort((a,b)=>a.expiry.localeCompare(b.expiry)).map(b=>b.manufacturer||'Not recorded'))];return names.length>1?`${names[0]} +${names.length-1} more`:names[0]||'Not recorded';}
  function knownCompanies(m){return [...new Set(m.batches.map(b=>b.manufacturer).filter(x=>x&&x!=='Not recorded'))];}
  function updateMedicinePreview(){const m=getMedicine($('#formMedicine').value);if(!m)return;$('#formQuantity').placeholder=$('#formType').value==='issue'?`Available: ${usableQty(m)} ${m.unit}`:'e.g. 120';if(m.id!==lastPreviewMedicineId){lastPreviewMedicineId=m.id;companyManuallyEdited=false;$('#formCompany').value='';}const companies=knownCompanies(m);if(!companyManuallyEdited&&!$('#formCompany').value&&companies.length===1)$('#formCompany').value=companies[0];const available=usableQty(m),isIssue=$('#formType').value==='issue';$('#medicinePreview').innerHTML=`<strong>${escapeHTML(m.form)}</strong><span class="preview-stock">${available.toLocaleString()} ${escapeHTML(m.unit)} usable</span><span class="preview-composition">${escapeHTML(m.composition||'Composition not recorded')}</span><span class="preview-company">Company: ${escapeHTML(companies.length?companies.join(', '):'Not recorded')}</span>${isIssue?`<button type="button" class="preview-fill" id="fillAvailable" ${available<=0?'disabled':''}>Fill available</button>`:''}`;}
  function medicineHtml(m){return `<div class="medicine-cell"><span class="medicine-avatar">${escapeHTML(m.name.trim()[0])}</span><span><span class="medicine-name">${escapeHTML(m.name)}</span><span class="medicine-form">${escapeHTML(m.form)}</span><span class="medicine-composition">${escapeHTML(m.composition||'Composition not recorded')}</span><span class="medicine-company">Company: ${escapeHTML(companySummary(m))}</span></span></div>`;}
  function compute(){
    const low=state.medicines.filter(m=>statusFor(m)==='low');
    const out=state.medicines.filter(m=>statusFor(m)==='out');
    const expiry=state.medicines.filter(m=>nearBatches(m).length>0);
    const value=state.medicines.reduce((sum,m)=>sum+m.batches.reduce((s,b)=>s+b.quantity*m.unitCost,0),0);
    return {low,out,expiry,value};
  }
  function render(){renderDashboard();renderInventory();renderTransactions();renderRequisitions();renderBilling();$('#facilitySelect').value=state.facility;selectEnhancers.get($('#facilitySelect'))?.refresh();}
  function renderDashboard(){
    const {low,out,expiry,value}=compute(); const attention=[...low.map(m=>({m,type:'low'})),...expiry.flatMap(m=>nearBatches(m).map(b=>({m,b,type:'expiry'})))].slice(0,4);
    $('#totalItems').textContent=state.medicines.length;$('#lowItems').textContent=pad(low.length+out.length);$('#expiryItems').textContent=pad(expiry.length);$('#expiryBatchCount').textContent=expiry.reduce((n,m)=>n+nearBatches(m).length,0);$('#stockValue').textContent=money(value);
    $('#bannerCount').textContent=low.length+out.length+expiry.length;$('#alertBanner').style.display=low.length+out.length+expiry.length?'flex':'none';
    $('#navStockCount').textContent=state.medicines.length;
    $('#attentionList').innerHTML=attention.length?attention.map(x=>`<div class="attention-item"><span class="attention-symbol ${x.type}">${x.type==='low'?'⌁':'◷'}</span><div class="attention-copy"><strong>${escapeHTML(x.m.name)}</strong><span>${x.type==='low'?`${usableQty(x.m)} ${escapeHTML(x.m.unit)} on hand · min ${x.m.minStock}`:`${escapeHTML(x.b.number)} · expires ${fmtDate(x.b.expiry)}`}</span></div><span class="attention-tag ${x.type}">${x.type==='low'?'LOW STOCK':'EXPIRING'}</span></div>`).join(''):'<div class="suggestion-empty">All medicines are in a healthy range.</div>';
    $('#recentActivity').innerHTML=state.transactions.slice().sort((a,b)=>b.at.localeCompare(a.at)).slice(0,5).map(t=>activityRow(t)).join('')||'<tr><td colspan="6" class="empty-cell">No stock movements recorded yet.</td></tr>';
    renderChart();
  }
  function activityRow(t){const m=getMedicine(t.medicineId);if(!m)return '';const type=t.type==='receipt'?'receipt':t.type==='issue'?'issue':'adjustment';return `<tr><td>${medicineHtml(m)}</td><td><span class="type-badge ${type}"><i class="dot ${type==='receipt'?'green':''}" style="${type==='issue'?'background:#8484ac':type==='adjustment'?'background:#d3a345':''}"></i>${txnLabel(t)}</span></td><td><span class="${signed(t)==='+'?'qty-plus':'qty-minus'}">${signed(t)}${Number(t.quantity).toLocaleString()} ${escapeHTML(m.unit)}</span></td><td>${escapeHTML(t.batch||'—')}</td><td>${escapeHTML(t.user||'Store Keeper')}</td><td>${fmtTime(t.at)}</td></tr>`;}
  function renderChart(){
    const {low,out,expiry}=compute();const adequate=state.medicines.length-low.length-out.length;
    const count=Math.max(state.medicines.length,1);const values=[{label:'Adequate stock',n:adequate,color:''},{label:'Low stock',n:low.length,color:'warn'},{label:'Stockout',n:out.length,color:'danger'},{label:'Near expiry',n:expiry.length,color:'warn'}];
    $('#barChart').innerHTML=values.map(x=>{const pct=Math.round(x.n/count*100);return `<div class="bar-group"><span class="bar ${x.color}" style="height:${pct}%" title="${x.label}: ${x.n} of ${state.medicines.length} medicines"></span></div>`;}).join('');
  }
  function fmtTime(iso){const d=new Date(iso);if(Number.isNaN(d.getTime()))return '—';return `${fmtDate(dateISO(d),{day:'numeric',month:'short'})}, ${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`;}
  function renderInventory(){
    const {low,out,expiry}=compute();$('#invTotal').textContent=state.medicines.length;$('#invLow').textContent=pad(low.length);$('#invExpiry').textContent=pad(expiry.length);$('#invOut').textContent=pad(out.length);$('#tabAllCount').textContent=state.medicines.length;$('#tabLowCount').textContent=low.length+out.length;$('#tabExpiryCount').textContent=expiry.length;
    const q=$('#inventorySearch').value.trim().toLowerCase();let list=state.medicines.filter(m=>`${m.name} ${m.form} ${m.code}`.toLowerCase().includes(q));
    if(inventoryFilter==='low')list=list.filter(m=>['low','out'].includes(statusFor(m)));if(inventoryFilter==='expiry')list=list.filter(m=>nearBatches(m).length);
    list.sort((a,b)=>sortAscending?a.name.localeCompare(b.name):b.name.localeCompare(a.name));
    $('#inventoryRows').innerHTML=list.map(m=>{const expiry=nextExpiry(m),soon=nearBatches(m).length>0;return `<tr><td>${medicineHtml(m)}<span class="medicine-code">${escapeHTML(m.code)}</span></td><td><span class="stock-qty">${usableQty(m).toLocaleString()}</span> <span class="stock-unit">${escapeHTML(m.unit)}</span></td><td><span class="stock-qty">${m.minStock}</span> <span class="stock-unit">${escapeHTML(m.unit)}</span></td><td>${statusHtml(m)}</td><td><span class="expiry-date ${soon?'soon':''}">${expiry?fmtDate(expiry):'—'}</span>${soon?' <span class="attention-tag expiry">SOON</span>':''}</td><td><span class="last-movement">${m.lastMovement?fmtDate(m.lastMovement,{day:'numeric',month:'short'}):'—'}</span></td><td><div class="flow-actions"><button class="flow-button flow-in" data-med="${m.id}" data-flow="receipt" title="Record stock received" aria-label="Add stock received for ${escapeHTML(m.name)}">+</button><button class="flow-button flow-out" data-med="${m.id}" data-flow="issue" title="Record stock issued" aria-label="Record stock issued for ${escapeHTML(m.name)}">−</button></div></td></tr>`;}).join('')||'<tr><td colspan="7" class="empty-cell">No medicines match your search.</td></tr>';
    $('#inventoryShowing').textContent=`Showing ${list.length} of ${state.medicines.length} medicines`;
  }
  function renderTransactions(){
    const now=new Date(), month=now.getMonth(),year=now.getFullYear();const thisMonth=state.transactions.filter(t=>{let d=new Date(t.at);return d.getMonth()===month&&d.getFullYear()===year;});
    const sum=(type)=>thisMonth.filter(t=>t.type===type).reduce((n,t)=>n+Number(t.quantity),0);
    $('#receivedMonth').innerHTML=`${sum('receipt').toLocaleString()} <small>units</small>`;$('#issuedMonth').innerHTML=`${sum('issue').toLocaleString()} <small>units</small>`;$('#movementCount').textContent=state.transactions.length;$('#unsyncedCount').textContent=state.transactions.filter(t=>!t.synced).length;
    const q=$('#transactionSearch').value.trim().toLowerCase();let list=state.transactions.filter(t=>{const m=getMedicine(t.medicineId);return m&&`${m.name} ${m.form} ${t.batch||''} ${t.reference||''} ${t.recipient||''}`.toLowerCase().includes(q)});
    if(transactionFilter!=='all')list=list.filter(t=>transactionFilter==='adjustment'?t.type==='adjustment':t.type===transactionFilter);
    list.sort((a,b)=>sortAscending?a.at.localeCompare(b.at):b.at.localeCompare(a.at));
    $('#transactionRows').innerHTML=list.map(t=>{const m=getMedicine(t.medicineId),type=t.type==='receipt'?'receipt':t.type==='issue'?'issue':'adjustment';return `<tr><td>${medicineHtml(m)}</td><td><span class="type-badge ${type}"><i class="dot ${type==='receipt'?'green':''}" style="${type==='issue'?'background:#8484ac':type==='adjustment'?'background:#d3a345':''}"></i>${txnLabel(t)}</span></td><td><span class="${signed(t)==='+'?'qty-plus':'qty-minus'}">${signed(t)}${Number(t.quantity).toLocaleString()} ${escapeHTML(m.unit)}</span></td><td>${escapeHTML(t.batch||'—')}</td><td>${escapeHTML(t.reference||t.recipient||'—')}</td><td>${escapeHTML(t.user||'Store Keeper')}</td><td>${fmtTime(t.at)}</td></tr>`;}).join('')||'<tr><td colspan="7" class="empty-cell">No movements found.</td></tr>';
    $('#transactionShowing').textContent=`Showing ${list.length} ${list.length===1?'movement':'movements'}`;
  }
  function suggestions(){return state.medicines.map(m=>{const suggested=Math.max(0,Math.ceil(Math.max(m.minStock*2,m.monthlyUse*2)-usableQty(m)));return {m,suggested};}).filter(x=>x.suggested>0).sort((a,b)=>b.suggested-a.suggested);}
  function renderRequisitions(){
    const items=suggestions();$('#suggestionCount').textContent=`${items.length} ${items.length===1?'item':'items'}`;
    $('#suggestionList').innerHTML=items.length?items.map(({m,suggested})=>`<div class="suggestion-row"><div class="suggestion-medicine"><strong>${escapeHTML(m.name)}</strong><span>${escapeHTML(m.form)}</span></div><div class="suggestion-stock">On hand <strong>${usableQty(m)}</strong> · min ${m.minStock}</div><label><input type="number" min="0" step="1" value="${suggested}" data-req-qty="${m.id}" aria-label="Request quantity for ${escapeHTML(m.name)}"></label><span class="suggestion-qty">${escapeHTML(m.unit)}</span></div>`).join(''):'<div class="suggestion-empty">No replenishment needed right now. Your tracer stock is above its suggested coverage level.</div>';
    $('#reqHistory').innerHTML=state.requisitions.length?state.requisitions.slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(r=>`<div class="req-record"><span class="req-record-icon">⇧</span><div class="req-record-copy"><strong>${escapeHTML(r.number)}</strong><span>${fmtTime(r.createdAt)} · ${r.items.length} items</span></div><span class="req-status">${escapeHTML(r.status)}</span><span class="req-record-actions"><button class="row-more req-letter" data-letter="${r.id}" aria-label="Print request letter ${r.number}">⎙</button><button class="row-more req-export" data-req="${r.id}" aria-label="Export ${r.number} CSV">↓</button></span></div>`).join(''):'<div class="req-empty">No requests yet.<br>Suggested quantities are based on your stock position.</div>';
    $('#reqNavDot').style.display=state.requisitions.some(r=>r.status==='Draft')?'block':'none';
  }
  const currency=n=>`NPR ${Number(n||0).toLocaleString('en-NP',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  function billingAmounts(){const subtotal=billingCart.reduce((sum,line)=>sum+line.quantity*line.unitPrice,0),value=Math.max(0,Number($('#discountValue').value)||0),discount=$('#discountType').value==='percent'?subtotal*Math.min(value,100)/100:Math.min(value,subtotal);return {subtotal,discount,total:Math.max(0,subtotal-discount)};}
  function renderBilling(){
    const query=$('#billingSearch').value.trim().toLowerCase();const catalog=state.medicines.filter(m=>`${m.name} ${m.form} ${m.code} ${m.composition}`.toLowerCase().includes(query));
    $('#catalogCount').textContent=`${catalog.length} ${catalog.length===1?'item':'items'}`;
    $('#billingCatalog').innerHTML=catalog.map(m=>{const available=usableQty(m);return `<article class="catalog-item"><div class="catalog-item-copy"><strong>${escapeHTML(m.name)}</strong><span>${escapeHTML(m.form)}</span><small>${escapeHTML(m.composition)}</small><em>${available.toLocaleString()} ${escapeHTML(m.unit)} available</em></div><div class="catalog-item-action"><strong>${currency(m.unitCost)}</strong><button class="button button-light add-cart-button" data-add-med="${m.id}" ${available<=0?'disabled':''}>＋ Add</button></div></article>`;}).join('')||'<div class="suggestion-empty">No medicines match your search.</div>';
    const totalUnits=billingCart.reduce((n,x)=>n+x.quantity,0);$('#cartCount').textContent=`${totalUnits}`;
    $('#billingCart').innerHTML=billingCart.length?`<div class="cart-table"><div class="cart-head"><span>MEDICINE</span><span>QTY</span><span>UNIT PRICE</span><span>AMOUNT</span><span></span></div>${billingCart.map((line,i)=>{const m=getMedicine(line.medicineId);return `<div class="cart-line"><div class="cart-product"><strong>${escapeHTML(m.name)}</strong><small>${escapeHTML(m.form)}</small></div><input type="number" min="1" max="${usableQty(m)}" step="1" value="${line.quantity}" data-cart-qty="${m.id}" aria-label="Quantity for ${escapeHTML(m.name)}"><label class="cart-price"><span class="sr-only">Unit price NPR for ${escapeHTML(m.name)}</span><input type="number" min="0" step="0.01" value="${Number(line.unitPrice).toFixed(2)}" data-cart-price="${m.id}" aria-label="Unit price in NPR for ${escapeHTML(m.name)}"></label><strong class="cart-line-total">${currency(line.quantity*line.unitPrice)}</strong><button class="remove-cart-item" data-remove-med="${m.id}" aria-label="Remove ${escapeHTML(m.name)}">×</button></div>`;}).join('')}</div>`:'<div class="cart-empty"><span>▤</span><strong>Your bill is empty</strong><small>Add medicines from the list to begin checkout.</small></div>';
    const {subtotal,discount,total}=billingAmounts();$('#billSubtotal').textContent=currency(subtotal);$('#billDiscount').textContent=`− ${currency(discount)}`;$('#billTotal').textContent=currency(total);$('#discountUnit').textContent=$('#discountType').value==='percent'?'%':'NPR';
    $('#billHistoryRows').innerHTML=state.bills.length?state.bills.slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,30).map(b=>`<tr><td><strong>${escapeHTML(b.number)}</strong></td><td>${fmtTime(b.createdAt)}</td><td>${escapeHTML(b.patientName||b.patientReference||(b.patientType==='anonymous'?'Anonymous':'—'))}</td><td>${b.items.reduce((n,x)=>n+x.quantity,0)}</td><td>${currency(b.discount)}</td><td><strong>${currency(b.total)}</strong></td><td>${escapeHTML(b.paymentMethod)}</td><td><button class="row-more" data-print-bill="${b.id}" aria-label="Print bill ${escapeHTML(b.number)}">⎙</button></td></tr>`).join(''):'<tr><td colspan="8" class="empty-cell">No bills yet. Completed checkouts will appear here.</td></tr>';
  }
  function showView(name){const view=$(`#view-${name}`);if(!view)return;$$('.view').forEach(v=>v.classList.remove('active'));view.classList.add('active');$$('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.view===name));$('#crumbTitle').textContent=({dashboard:'Overview',inventory:'Medicine stock',transactions:'Transactions',billing:'Billing & checkout',requisitions:'Requisitions',reports:'Reports & exports'})[name]||name;$('#sidebar').classList.remove('open');window.location.hash=name;}
  function toast(message,type=''){const t=document.createElement('div');t.className=`toast ${type}`;t.textContent=message;$('#toastRegion').append(t);setTimeout(()=>t.remove(),3300);}
  let dropdownId=0;
  function enhanceSelect(select){
    if(selectEnhancers.has(select))return selectEnhancers.get(select);
    const wrapper=document.createElement('div');wrapper.className='searchable-select';
    select.parentNode.insertBefore(wrapper,select);wrapper.append(select);select.classList.add('enhanced-select-source');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
    select.closest('.select-wrap')?.classList.add('has-searchable');
    const listId=`select-options-${++dropdownId}`;
    const trigger=document.createElement('button');trigger.type='button';trigger.className='searchable-select-trigger';trigger.setAttribute('aria-label',select.getAttribute('aria-label')||select.closest('.form-field')?.querySelector('span')?.textContent.trim()||'Choose an option');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',listId);
    const triggerText=document.createElement('span');triggerText.className='searchable-select-value';const arrow=document.createElement('span');arrow.className='searchable-select-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='⌄';trigger.append(triggerText,arrow);
    const menu=document.createElement('div');menu.className='searchable-select-menu';menu.hidden=true;
    const search=document.createElement('input');search.type='search';search.className='searchable-select-search';search.placeholder='Filter options…';search.autocomplete='off';search.setAttribute('aria-label','Filter options');search.setAttribute('aria-controls',listId);
    const options=document.createElement('div');options.className='searchable-select-options';options.id=listId;options.setAttribute('role','listbox');menu.append(search,options);wrapper.append(trigger,menu);
    const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.classList.remove('is-open');};
    const draw=()=>{
      const query=search.value.trim().toLocaleLowerCase();const current=select.value;let matches=0;options.innerHTML='';
      [...select.options].filter(o=>!o.disabled).forEach(option=>{
        const label=option.textContent.trim();if(query&&!label.toLocaleLowerCase().includes(query))return;matches++;
        const row=document.createElement('button');row.type='button';row.className='searchable-select-option';row.setAttribute('role','option');row.setAttribute('aria-selected',String(option.value===current));row.dataset.value=option.value;row.textContent=label;
        if(option.value===current)row.classList.add('is-selected');
        row.addEventListener('click',()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));refresh();close();trigger.focus();});options.append(row);
      });
      if(!matches){const empty=document.createElement('div');empty.className='searchable-select-empty';empty.textContent='No matching options';options.append(empty);}
    };
    const refresh=()=>{const selected=select.options[select.selectedIndex];triggerText.textContent=selected?selected.textContent.trim():'Select an option';draw();};
    const open=()=>{menu.hidden=false;trigger.setAttribute('aria-expanded','true');trigger.classList.add('is-open');search.value='';draw();search.focus();};
    trigger.addEventListener('click',()=>menu.hidden?open():close());
    trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='Enter'){e.preventDefault();open();}});
    search.addEventListener('input',draw);
    search.addEventListener('keydown',e=>{
      const visible=$$('.searchable-select-option',options);
      if(e.key==='ArrowDown'){e.preventDefault();visible[0]?.focus();}
      if(e.key==='Escape'){e.preventDefault();close();trigger.focus();}
      if(e.key==='Enter'&&visible.length===1){e.preventDefault();visible[0].click();}
    });
    options.addEventListener('keydown',e=>{
      const visible=$$('.searchable-select-option',options),index=visible.indexOf(document.activeElement);
      if(e.key==='ArrowDown'){e.preventDefault();visible[Math.min(index+1,visible.length-1)]?.focus();}
      if(e.key==='ArrowUp'){e.preventDefault();if(index<=0)search.focus();else visible[index-1]?.focus();}
      if(e.key==='Escape'){e.preventDefault();close();trigger.focus();}
    });
    select.addEventListener('change',refresh);
    const enhanced={refresh,open,close,wrapper};selectEnhancers.set(select,enhanced);refresh();return enhanced;
  }
  document.addEventListener('click',e=>selectEnhancers.forEach(widget=>{if(!widget.wrapper.contains(e.target))widget.close();}));
  function openModal(kind='receipt', medicineId=''){
    $('#formError').textContent='';$('#movementForm').reset();companyManuallyEdited=false;lastPreviewMedicineId='';$('#formMedicine').innerHTML=state.medicines.map(m=>`<option value="${m.id}">${escapeHTML(m.name)} — ${escapeHTML(m.form)}</option>`).join('');if(medicineId)$('#formMedicine').value=medicineId;
    selectEnhancers.get($('#formMedicine'))?.refresh();$('#formType').value=kind;selectEnhancers.get($('#formType'))?.refresh();$('#modalTitle').textContent=kind==='issue'?'Record stock issued':kind==='adjustment'?'Record positive adjustment':kind==='reversal'?'Record negative adjustment':'Record stock received';
    updateFormFields();updateMedicinePreview();$('#modalBackdrop').hidden=false;document.body.style.overflow='hidden';selectEnhancers.get($('#formMedicine'))?.wrapper.querySelector('.searchable-select-trigger').focus();
  }
  function updateFormFields(){const type=$('#formType').value,receipt=type==='receipt',positive=type==='receipt'||type==='adjustment';$('#batchField').style.display=positive?'flex':'none';$('#expiryField').style.display=positive?'flex':'none';$('#companyField').style.display=positive?'flex':'none';$('#formBatch').required=positive;$('#formExpiry').required=receipt;$('#formCompany').required=positive;$('#recipientField').style.display=type==='issue'?'flex':'none';const medicine=getMedicine($('#formMedicine').value);$('#formQuantity').placeholder=type==='issue'&&medicine?`Available: ${usableQty(medicine)} ${medicine.unit}`:'e.g. 120';$('#modalTitle').textContent=type==='issue'?'Record stock issued':type==='adjustment'?'Record positive adjustment':type==='reversal'?'Record negative adjustment':'Record stock received';}
  function closeModal(){$('#modalBackdrop').hidden=true;document.body.style.overflow='';}
  function useBatches(m,quantity){let remaining=quantity;const batches=m.batches.filter(b=>b.expiry>=dateISO(today())&&b.quantity>0).sort((a,b)=>a.expiry.localeCompare(b.expiry));const used=[];for(const b of batches){if(!remaining)break;const n=Math.min(remaining,b.quantity);b.quantity-=n;remaining-=n;used.push({number:b.number,quantity:n,manufacturer:b.manufacturer||'Not recorded'});}if(remaining>0)return null;return used;}
  function submitMovement(e){e.preventDefault();const type=$('#formType').value,m=getMedicine($('#formMedicine').value),qty=Math.floor(Number($('#formQuantity').value));const err=$('#formError');err.textContent='';if(!m||!Number.isFinite(qty)||qty<=0){err.textContent='Enter a valid medicine and quantity greater than zero.';return;}
    let batch=$('#formBatch').value.trim(),expiry=$('#formExpiry').value,company=$('#formCompany').value.trim(),usedBatch='';
    if((type==='receipt'||type==='adjustment')&&(!batch||!expiry||!company)){err.textContent='Batch number, expiry date and company / manufacturer are required for a receipt or positive adjustment.';return;}
    if(type==='receipt'&&expiry<dateISO(today())){err.textContent='This batch is already expired. Expired stock cannot be received into available inventory.';return;}
    if(type==='receipt'||type==='adjustment'){
      let b=m.batches.find(x=>x.number.toLowerCase()===batch.toLowerCase());
      if(b){if(b.expiry!==expiry){err.textContent='That batch number already exists with a different expiry date.';return;}if(b.manufacturer&&b.manufacturer!=='Not recorded'&&b.manufacturer.toLowerCase()!==company.toLowerCase()){err.textContent='That batch is already linked to a different company / manufacturer.';return;}b.manufacturer=company;b.quantity+=qty;}else{m.batches.push({id:`b-${crypto.randomUUID?.()||Date.now()}`,number:batch,expiry,quantity:qty,received:dateISO(today()),unitCost:m.unitCost,manufacturer:company});}
      usedBatch=batch;
    }else{
      const available=usableQty(m);if(qty>available){err.textContent=`Only ${available} usable ${m.unit.toLowerCase()}${available===1?'':'s'} available. Expired batches cannot be issued.`;return;}
      const batches=useBatches(m,qty);usedBatch=batches?batches.map(b=>`${b.number} (${b.quantity})`).join(', '):'';company=batches?[...new Set(batches.map(b=>b.manufacturer))].join(', '):'';
    }
    const txnType=type==='reversal'?'adjustment':type, direction=type==='reversal'?'out':undefined;
    state.transactions.push({id:`tx-${crypto.randomUUID?.()||Date.now()}`,medicineId:m.id,type:txnType,direction,quantity:qty,batch:usedBatch,company,reference:$('#formReference').value.trim(),recipient:$('#formRecipient').value.trim(),notes:$('#formNotes').value.trim(),user:'Store Keeper',at:new Date().toISOString(),synced:false});m.lastMovement=dateISO(today());save();closeModal();render();toast(`${txnLabel({type:txnType})} recorded · ${m.name}`);
  }
  function csvCell(v){return `"${String(v??'').replace(/"/g,'""')}"`;}
  function downloadCSV(filename,headers,rows){const csv=[headers,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(`${filename} downloaded`);}
  function exportTransactions(){const rows=state.transactions.slice().sort((a,b)=>a.at.localeCompare(b.at)).map(t=>{const m=getMedicine(t.medicineId);return [dateISO(new Date(t.at)),new Date(t.at).toLocaleTimeString(),m?.code,m?.name,m?.form,m?.composition,t.type,t.direction==='out'?'Out':t.type==='receipt'?'In':'In',t.quantity,m?.unit,t.batch,t.company,t.reference,t.recipient,t.notes,t.user];});downloadCSV(`aushadhi-transactions-${dateISO(today())}.csv`,['Date','Time','Item code','Medicine','Form','Composition','Movement','Direction','Quantity','Unit','Batch','Company / manufacturer','Reference','Issued to / purpose','Notes','Recorded by'],rows);}
  function addBillingItem(id){const m=getMedicine(id);if(!m)return;if(usableQty(m)<=0){toast('This medicine is out of usable stock.','error');return;}const existing=billingCart.find(x=>x.medicineId===id);if(existing){if(existing.quantity>=usableQty(m)){toast('Cart quantity is already at the available stock limit.','error');return;}existing.quantity++;}else billingCart.push({medicineId:id,quantity:1,unitPrice:Number(m.unitCost)||0});renderBilling();}
  function completeCheckout(){
    $('#billingError').textContent='';if(!billingCart.length){$('#billingError').textContent='Add at least one medicine before checkout.';return;}
    for(const line of billingCart){const m=getMedicine(line.medicineId);if(!m||line.quantity<1||line.quantity>usableQty(m)){const label=m?.name||'Medicine';$('#billingError').textContent=`${label}: requested quantity exceeds available usable stock. Update the cart and try again.`;return;}if(!Number.isFinite(line.unitPrice)||line.unitPrice<0){$('#billingError').textContent='Enter a valid unit price for every item.';return;}}
    const patientType=$('#patientType').value,patientReference=$('#patientReference').value.trim(),patientName=$('#patientName').value.trim(),patientPhone=$('#patientPhone').value.trim();
    if(patientType==='reference'&&!patientReference){$('#billingError').textContent='Enter a patient reference or token, or choose anonymous checkout.';return;}
    if(patientType==='identified'&&!patientName){$('#billingError').textContent='Enter a patient name, or choose anonymous/reference-only checkout.';return;}
    const {subtotal,discount,total}=billingAmounts();const number=`BILL-${today().getFullYear()}-${String(state.bills.length+1).padStart(4,'0')}`;const createdAt=new Date().toISOString();
    const items=billingCart.map(line=>{const m=getMedicine(line.medicineId),batches=useBatches(m,line.quantity)||[];const batch=batches.map(b=>`${b.number} (${b.quantity})`).join(', ');const company=[...new Set(batches.map(b=>b.manufacturer))].join(', ');state.transactions.push({id:`tx-${crypto.randomUUID?.()||Date.now()}`,medicineId:m.id,type:'issue',quantity:line.quantity,batch,company,reference:number,recipient:`Patient checkout · ${number}`,notes:'Dispensed through billing checkout',user:'Store Keeper',at:createdAt,synced:false});m.lastMovement=dateISO(today());return {medicineId:m.id,code:m.code,name:m.name,form:m.form,composition:m.composition,quantity:line.quantity,unit:m.unit,unitPrice:line.unitPrice,lineTotal:line.quantity*line.unitPrice,batch};});
    const bill={id:`bill-${crypto.randomUUID?.()||Date.now()}`,number,facility:state.facility,patientType,patientReference:patientType==='reference'?patientReference:'',patientName:patientType==='identified'?patientName:'',patientPhone:patientType==='identified'?patientPhone:'',items,subtotal,discount,total,discountType:$('#discountType').value,discountValue:Number($('#discountValue').value)||0,paymentMethod:$('#paymentMethod').value,createdAt};state.bills.push(bill);save();billingCart=[];$('#patientType').value='anonymous';selectEnhancers.get($('#patientType'))?.refresh();$('#patientReference').value='';$('#patientName').value='';$('#patientPhone').value='';$('#discountValue').value='0';$('#billingError').textContent='';togglePatientFields();render();toast(`${number} checkout complete · ${currency(total)}`);printBill(bill.id);
  }
  function togglePatientFields(){const type=$('#patientType').value;$('#patientRefField').style.display=type==='reference'?'flex':'none';$('#patientIdentFields').style.display=type==='identified'?'grid':'none';}
  function printBill(id){const bill=state.bills.find(x=>x.id===id);if(!bill)return;const w=window.open('','_blank','width=720,height=800');if(!w){toast('Allow pop-ups to print this receipt.','error');return;}const patient=bill.patientName||bill.patientReference||'Anonymous';w.document.write(`<!doctype html><html><head><title>${escapeHTML(bill.number)}</title><style>body{font:14px Arial,sans-serif;color:#222;margin:32px auto;max-width:680px}h1{font-size:22px;margin:0}small,.muted{color:#666}header{border-bottom:2px solid #222;padding-bottom:14px;margin-bottom:16px}.row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #ddd}.items{width:100%;border-collapse:collapse}.items th,.items td{text-align:left;padding:8px 5px;border-bottom:1px solid #ddd}.items th{font-size:11px;text-transform:uppercase}.totals{margin:18px 0 0 auto;width:270px}.totals div{display:flex;justify-content:space-between;padding:5px}.total{font-size:18px;font-weight:bold;border-top:2px solid #222;margin-top:7px;padding-top:10px!important}.foot{text-align:center;margin-top:30px;color:#555}@media print{button{display:none}}</style></head><body><header><h1>Aushadhi · ${escapeHTML(bill.facility)}</h1><p>Medicine bill / dispensing receipt</p><div class="row"><span>Bill</span><strong>${escapeHTML(bill.number)}</strong></div><div class="row"><span>Date</span><span>${escapeHTML(fmtTime(bill.createdAt))}</span></div><div class="row"><span>Patient / reference</span><span>${escapeHTML(patient)}</span></div></header><table class="items"><thead><tr><th>Medicine</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>${bill.items.map(i=>`<tr><td>${escapeHTML(i.name)}<br><small>${escapeHTML(i.form)} · ${escapeHTML(i.composition)}</small></td><td>${i.quantity} ${escapeHTML(i.unit)}</td><td>${currency(i.unitPrice)}</td><td>${currency(i.lineTotal)}</td></tr>`).join('')}</tbody></table><section class="totals"><div><span>Subtotal</span><strong>${currency(bill.subtotal)}</strong></div><div><span>Discount</span><strong>− ${currency(bill.discount)}</strong></div><div class="total"><span>Total</span><span>${currency(bill.total)}</span></div><div><span>Payment</span><span>${escapeHTML(bill.paymentMethod)}</span></div></section><p class="foot">Thank you · Please retain this receipt.</p><script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close();}
  function exportBills(){const rows=state.bills.slice().sort((a,b)=>a.createdAt.localeCompare(b.createdAt)).map(b=>[b.number,b.facility,dateISO(new Date(b.createdAt)),b.patientType,b.patientReference,b.patientName,b.patientPhone,b.items.map(i=>`${i.name} x${i.quantity}`).join('; '),b.subtotal,b.discount,b.total,b.paymentMethod]);downloadCSV(`aushadhi-bills-${dateISO(today())}.csv`,['Bill no.','Facility','Date','Patient type','Patient reference','Patient name','Phone','Items','Subtotal NPR','Discount NPR','Total NPR','Payment method'],rows);}
  function printRequisition(id){const req=state.requisitions.find(r=>r.id===id);if(!req)return;const w=window.open('','_blank','width=850,height=950');if(!w){toast('Allow pop-ups to print or save the requisition letter.','error');return;}const rows=req.items.map((x,i)=>{const m=getMedicine(x.medicineId);return `<tr><td>${i+1}</td><td><strong>${escapeHTML(m?.name||x.name||'Medicine')}</strong><br><small>${escapeHTML(m?.composition||x.composition||'')}</small></td><td>${escapeHTML(m?.form||x.form||'')}</td><td>${x.stockAtRequest??usableQty(m)} ${escapeHTML(m?.unit||x.unit||'')}</td><td><strong>${x.quantity} ${escapeHTML(m?.unit||x.unit||'')}</strong></td></tr>`;}).join('');w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHTML(req.number)} requisition</title><style>body{font:14px Arial,sans-serif;color:#26372f;max-width:850px;margin:34px auto;padding:0 28px}header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #28745d;padding-bottom:15px}h1{margin:0;font-size:23px;color:#28745d}h2{font-size:17px;margin:0 0 10px}p{line-height:1.55}.sub{color:#687970;font-size:12px;margin-top:5px}.meta{font-size:12px;text-align:right;line-height:1.7}.address{margin:25px 0}.subject{font-weight:bold;margin:20px 0}.items{width:100%;border-collapse:collapse;margin:18px 0 22px}.items th,.items td{border:1px solid #cfd9d2;padding:9px 8px;text-align:left;font-size:11px}.items th{background:#eff5f0;color:#355748}.items small{color:#6f7e75;line-height:1.5}.signatures{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin-top:65px}.signatures div{border-top:1px solid #56665d;padding-top:8px;font-size:12px}.note{font-size:10px;color:#738078;margin-top:22px;border-top:1px solid #dce4de;padding-top:10px}@media print{body{margin:0 auto;padding:0 12px}@page{margin:18mm}}</style></head><body><header><div><h1>${escapeHTML(req.facility)}</h1><div class="sub">Essential medicines requisition</div></div><div class="meta"><strong>${escapeHTML(req.number)}</strong><br>Date: ${escapeHTML(fmtDate(dateISO(new Date(req.createdAt))))}<br>Status: ${escapeHTML(req.status)}</div></header><section class="address"><strong>To:</strong><br>The Store In-Charge<br>${escapeHTML(req.district||'District Store')}<br><br><strong>Subject: Requisition for essential medicines</strong></section><p>Dear Sir / Madam,</p><p>Based on the current facility stock position and recent consumption, we respectfully request the following medicines to replenish the facility store. Quantities below are generated from the stock register and should be reviewed before submission.</p><table class="items"><thead><tr><th>S.N.</th><th>Medicine / composition</th><th>Form</th><th>Stock on hand</th><th>Quantity requested</th></tr></thead><tbody>${rows}</tbody></table><p>Kindly arrange supply of the listed items at your earliest convenience. Please note any quantities that cannot be supplied and the expected delivery date.</p><div class="signatures"><div>Store Keeper<br>Name & signature</div><div>Facility In-Charge<br>Name, signature & stamp</div></div><p class="note">Auto-generated from Aushadhi facility stock data. Requisition ${escapeHTML(req.number)} · ${escapeHTML(req.facility)}. Please verify quantities and sign before sending to the district store.</p><script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close();}
  function createRequisition(){const qtyEls=$$('[data-req-qty]');const items=qtyEls.map(el=>({medicineId:el.dataset.reqQty,quantity:Math.floor(Number(el.value)||0)})).filter(x=>x.quantity>0);if(!items.length){toast('Enter a quantity for at least one medicine.','error');return;}const number=`REQ-${today().getFullYear()}-${String(state.requisitions.length+1).padStart(3,'0')}`;const rec={id:`req-${crypto.randomUUID?.()||Date.now()}`,number,facility:state.facility,district:'Bhaktapur District',status:'Draft',items:items.map(x=>{const m=getMedicine(x.medicineId);return {...x,stockAtRequest:usableQty(m),code:m.code,name:m.name,form:m.form,composition:m.composition,unit:m.unit};}),createdAt:new Date().toISOString()};state.requisitions.push(rec);save();renderRequisitions();toast(`${number} created · request letter ready`);printRequisition(rec.id);}
  function exportReq(id){const req=state.requisitions.find(r=>r.id===id);if(!req)return;const rows=req.items.map(x=>{const m=getMedicine(x.medicineId);return [req.number,req.facility,dateISO(new Date(req.createdAt)),m?.code||x.code,m?.name||x.name,m?.form||x.form,m?.composition||x.composition,x.stockAtRequest??usableQty(m),m?.unit||x.unit,x.quantity,m?.unit||x.unit,'District store'];});downloadCSV(`${req.number.toLowerCase()}.csv`,['Requisition no.','Facility','Date','Item code','Medicine','Form','Composition','Current stock','Stock unit','Quantity requested','Request unit','Supply point'],rows);}
  function report(type){if(type==='transactions')return exportTransactions();if(type==='requisition'){const items=suggestions();return downloadCSV(`aushadhi-requisition-suggestions-${dateISO(today())}.csv`,['Facility','Item code','Medicine','Form','Composition','Company / manufacturer','Stock on hand','Minimum','Suggested quantity','Unit'],items.map(({m,suggested})=>[state.facility,m.code,m.name,m.form,m.composition,companySummary(m),usableQty(m),m.minStock,suggested,m.unit]));}if(type==='expiry'){const rows=state.medicines.flatMap(m=>m.batches.filter(b=>b.quantity>0).map(b=>[state.facility,m.code,m.name,m.form,m.composition,b.number,b.manufacturer||'Not recorded',b.quantity,m.unit,b.expiry,b.expiry<dateISO(today())?'Expired':b.expiry<=offsetDate(90)?'Near expiry':'In date',money(b.quantity*m.unitCost)]));return downloadCSV(`aushadhi-batch-expiry-${dateISO(today())}.csv`,['Facility','Item code','Medicine','Form','Composition','Batch','Company / manufacturer','Quantity','Unit','Expiry date','Status','Estimated value'],rows);}const rows=state.medicines.map(m=>{const ts=state.transactions.filter(t=>t.medicineId===m.id&&new Date(t.at).getMonth()===today().getMonth());const received=ts.filter(t=>t.type==='receipt').reduce((n,t)=>n+t.quantity,0),issued=ts.filter(t=>t.type==='issue').reduce((n,t)=>n+t.quantity,0);return [state.facility,m.code,m.name,m.form,m.composition,companySummary(m),usableQty(m),received,issued,m.minStock,m.unit];});downloadCSV(`aushadhi-monthly-stock-${dateISO(today())}.csv`,['Facility','Item code','Medicine','Form','Composition','Company / manufacturer','Closing usable stock','Receipts this month','Issues this month','Minimum level','Unit'],rows);}
  function setup(){
    const d=today();$('#todayDate').textContent=d.toLocaleDateString('en-GB',{weekday:'long',day:'2-digit',month:'long',year:'numeric'}).toUpperCase();
    $('#formMedicine').innerHTML=state.medicines.map(m=>`<option value="${m.id}">${escapeHTML(m.name)} — ${escapeHTML(m.form)}</option>`).join('');
    $$('select').forEach(enhanceSelect);
    if(navigator.onLine){$('#connectionLabel').textContent='Connection available';$('#syncText').textContent='Online · local data';$('#syncDot').className='dot green';$('#connectionPulse').style.background='#48a878';}
    $$('.nav-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showView(a.dataset.view);}));$$('[data-go]').forEach(a=>a.addEventListener('click',()=>showView(a.dataset.go)));
    const initial=location.hash.slice(1);if(['dashboard','inventory','transactions','billing','requisitions','reports'].includes(initial))showView(initial);
    $('#menuButton').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));document.addEventListener('click',e=>{if(window.innerWidth<=850&&$('#sidebar').classList.contains('open')&&!$('#sidebar').contains(e.target)&&!$('#menuButton').contains(e.target))$('#sidebar').classList.remove('open');});
    $('#facilitySelect').addEventListener('change',e=>{facilityCache[state.facility]=state;const facility=e.target.value;state=enrichFacility(facilityCache[facility]||initialState());state.facility=facility;facilityCache[facility]=state;billingCart=[];save();render();toast(`Facility changed to ${state.facility}`);});
    $('#quickReceive').addEventListener('click',()=>openModal('receipt'));$('#inventoryReceive').addEventListener('click',()=>openModal('receipt'));$('#newTransaction').addEventListener('click',()=>openModal('receipt'));$('#createReqButton').addEventListener('click',()=>{showView('requisitions');$('#suggestionList').scrollIntoView({behavior:'smooth',block:'center'});});$('#buildReq').addEventListener('click',createRequisition);
    $('#modalClose').addEventListener('click',closeModal);$('#cancelModal').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',e=>{if(e.target===$('#modalBackdrop'))closeModal();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modalBackdrop').hidden)closeModal();});$('#formType').addEventListener('change',()=>{updateFormFields();updateMedicinePreview();});$('#formMedicine').addEventListener('change',updateMedicinePreview);$('#formCompany').addEventListener('input',()=>{companyManuallyEdited=true;});$('#medicinePreview').addEventListener('click',e=>{if(e.target.closest('#fillAvailable')){const m=getMedicine($('#formMedicine').value);if(m){$('#formQuantity').value=usableQty(m);$('#formQuantity').focus();}}});$('#movementForm').addEventListener('submit',submitMovement);
    $('#inventoryTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;inventoryFilter=b.dataset.filter;$$('button',e.currentTarget).forEach(x=>x.classList.toggle('selected',x===b));renderInventory();});$('#inventorySearch').addEventListener('input',renderInventory);$('#sortButton').addEventListener('click',()=>{sortAscending=!sortAscending;$('#sortButton').innerHTML=`↕ <span>Sort: ${sortAscending?'A–Z':'Z–A'}</span>`;renderInventory();});$('#inventoryRows').addEventListener('click',e=>{const b=e.target.closest('[data-med][data-flow]');if(b)openModal(b.dataset.flow,b.dataset.med);});
    $('#transactionTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;transactionFilter=b.dataset.filter;$$('button',e.currentTarget).forEach(x=>x.classList.toggle('selected',x===b));renderTransactions();});$('#transactionSearch').addEventListener('input',renderTransactions);$('#transactionSort').addEventListener('click',()=>{sortAscending=!sortAscending;$('#transactionSort').innerHTML=`${sortAscending?'↑':'↓'} <span>${sortAscending?'Oldest first':'Newest first'}</span>`;renderTransactions();});$('#exportTransactions').addEventListener('click',exportTransactions);
    $('#billingSearch').addEventListener('input',renderBilling);$('#billingCatalog').addEventListener('click',e=>{const b=e.target.closest('[data-add-med]');if(b)addBillingItem(b.dataset.addMed);});$('#billingCart').addEventListener('click',e=>{const b=e.target.closest('[data-remove-med]');if(b){billingCart=billingCart.filter(x=>x.medicineId!==b.dataset.removeMed);renderBilling();}});$('#billingCart').addEventListener('change',e=>{const q=e.target.closest('[data-cart-qty]'),p=e.target.closest('[data-cart-price]');if(q){const line=billingCart.find(x=>x.medicineId===q.dataset.cartQty),m=getMedicine(q.dataset.cartQty),available=usableQty(m);if(available<=0){billingCart=billingCart.filter(x=>x!==line);toast(`${m.name} is no longer in usable stock.`,'error');}else line.quantity=Math.min(available,Math.max(1,Math.floor(Number(q.value)||1)));}if(p){const line=billingCart.find(x=>x.medicineId===p.dataset.cartPrice);line.unitPrice=Math.max(0,Number(p.value)||0);}renderBilling();});$('#clearCart').addEventListener('click',()=>{billingCart=[];$('#billingError').textContent='';renderBilling();});$('#discountValue').addEventListener('input',renderBilling);$('#discountType').addEventListener('change',renderBilling);$('#patientType').addEventListener('change',togglePatientFields);$('#checkoutButton').addEventListener('click',completeCheckout);$('#billHistoryRows').addEventListener('click',e=>{const b=e.target.closest('[data-print-bill]');if(b)printBill(b.dataset.printBill);});$('#exportBills').addEventListener('click',exportBills);togglePatientFields();
    $('#reqHistory').addEventListener('click',e=>{const letter=e.target.closest('[data-letter]'),csv=e.target.closest('[data-req]');if(letter)printRequisition(letter.dataset.letter);else if(csv)exportReq(csv.dataset.req);});$$('.report-button').forEach(b=>b.addEventListener('click',()=>report(b.dataset.report)));
    $('#dismissBanner').addEventListener('click',()=>$('#alertBanner').style.display='none');$('#alertsButton').addEventListener('click',()=>showView('inventory'));
    $('#syncButton').addEventListener('click',()=>{if(navigator.onLine){$('#connectionLabel').textContent='Connected';$('#syncText').textContent='Connection available';$('#syncDot').className='dot green';$('#connectionPulse').style.background='#48a878';toast('Connection is available. Local sync service is not configured in this demo.');}else toast('Still offline. Your records remain saved on this device.');});
    window.addEventListener('online',()=>{$('#connectionLabel').textContent='Connection available';$('#syncText').textContent='Online · local data';$('#syncDot').className='dot green';$('#connectionPulse').style.background='#48a878';});window.addEventListener('offline',()=>{$('#connectionLabel').textContent='Working offline';$('#syncText').textContent='Offline mode';$('#syncDot').className='dot amber';$('#connectionPulse').style.background='#d4a238';});
    if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(e=>console.info('Offline cache unavailable:',e));
    render();
  }
  setup();
})();
