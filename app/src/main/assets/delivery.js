// Optional fields are strings, so a blank gas cost stays distinct from an explicit $0.
const deliveryFields={
 gasCost:['Gas for this dash ($)','money'],
 customer:['Customer name'],
 address:['Delivery address'],
 accepted:['Acceptance time','datetime-local'],
 picked:['Pickup time','datetime-local'],
 delivered:['Delivery time','datetime-local'],
 merchant:['Restaurant or store'],
 pickupAddress:['Pickup address'],
 orderId:['Order ID'],
 deliveryId:['External delivery ID'],
 status:['Delivery status'],
 miles:['Miles driven','decimal'],
 vehicleId:['Vehicle ID'],
 acceptLocation:['Acceptance location'],
 mpg:['Fuel economy (MPG)','decimal'],
 gallonPrice:['Gas price ($/gal)','decimal'],
 basePay:['Base pay ($)','money'],
 tip:['Tip ($)','money'],
 bonus:['Bonus or peak pay ($)','money'],
 adjustment:['Other pay ($)','signed'],
 pickupDue:['Scheduled pickup','datetime-local'],
 dropoffDue:['Deliver by','datetime-local'],
 items:['Items / order details','textarea'],
 instructions:['Delivery instructions','textarea'],
 notes:['Other details / notes','textarea']
}
const events=['accepted','picked','delivered']
function localTime(date){
 return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,19)
}
function tripMinutes(d){
 if(!d?.accepted||!d.delivered)return 0
 return (Date.parse(d.delivered)-Date.parse(d.accepted))/60000
}
const elapsed=r=>tripMinutes(r.details)||r.m
const dashDate=r=>r.details?.accepted?Date.parse(r.details.accepted):r.when
function decimalOK(key,v){
 return /^\d{1,6}(?:\.\d{1,3})?$/.test(v)&&(key!=='mpg'||Number(v)>0)
}
function fuelOverride(d){
 if(d?.gasCost)return cents(d.gasCost)
 if(d?.miles&&Number(d.mpg)>0&&d.gallonPrice){
  // Inputs have at most three decimal places. Round only the final fuel cost.
  const units=v=>Math.round(Number(v)*1000)
  return Math.round(units(d.miles)*units(d.gallonPrice)/(10*units(d.mpg)))
 }
 return null
}
function fieldHtml(key){
 const [label,kind]=deliveryFields[key]
 const date=kind==='datetime-local'
 const input=kind==='textarea'?'<textarea name="'+key+'" maxlength="1500" rows="2"></textarea>':
  `<input name="${key}" ${date?'type="datetime-local" step="1"':kind&&kind!=='signed'?'inputmode="decimal" maxlength="12"':'maxlength="180"'} autocomplete="off">`
 return `<div class="trip-field"><label>${label}${input}</label>${events.includes(key)?`<button type="button" data-now="${key}" aria-label="Set ${label.toLowerCase()} to now">Now</button>`:''}</div>`
}
function mountTrip(f,row,draft){
 const group=(title,fields,hint='')=>`<details><summary>${title}</summary>${hint?'<p>'+hint+'</p>':''}${fields.map(fieldHtml).join('')}</details>`
 const section=document.createElement('div')
 section.className='trip'
 section.innerHTML=
  '<p>Optional details are shared on this device. Only save customer data you’re allowed to keep.</p>'+
  fieldHtml('customer')+
  group('Vehicle & locations',['vehicleId','mpg','gallonPrice','acceptLocation','pickupAddress','address'],'Tap the calculator beside Miles driven to estimate the route.')+
  group('Acceptance, pickup & delivery',events,'Use local dates and times. Acceptance to delivery replaces the estimate for hourly pay.')+
  group('Store & order',['merchant','orderId','deliveryId','status','pickupDue','dropoffDue','items','instructions'])+
  group('Pay breakdown',['basePay','tip','bonus','adjustment'],'For your records. Enter total pay including tips in the pay box below.')+
  fieldHtml('notes')
 const quick=document.createElement('div')
 quick.className='fuel'
 quick.innerHTML='<div class="fuel-row"><label>Miles driven<input name="miles" inputmode="decimal" maxlength="10" placeholder="Optional"></label>'+
  '<button type="button" class="calc" aria-label="Calculate miles and gas" title="Calculate miles and gas"><img src="calculate.svg" alt=""></button>'+
  '<div>Gas cost<button type="button" class="cost" aria-label="Gas cost"></button><input type="hidden" name="gasCost"></div></div>'+
  '<p class="trip-preview" aria-live="polite"></p>'
 f.append(quick,section)
 const nameField=f.querySelector('.name-field')
 section.hidden=nameField.hidden
 f.querySelector('.name-toggle')?.addEventListener('click',()=>{section.hidden=false})
 const controls=f.elements
 for(const key in deliveryFields)controls[key].value=draft?.elements[key]?.value??row?.details?.[key]??''
 const savedId=controls.vehicleId.value
 const picker=vehiclePicker(savedId)
 controls.vehicleId.replaceWith(picker)
 if(!row&&!draft)controls.gallonPrice.value=localStorage.pumpPrice||''
 connectVehicle(picker,controls.mpg)
 const groups=section.querySelectorAll('details')
 groups.forEach((g,i)=>{
  g.open=draft?draft.querySelectorAll('.trip details')[i]?.open:false
  g.ontoggle=()=>g.querySelector('summary').classList.toggle('filled',Array.from(g.querySelectorAll('[name]')).some(el=>el.value))
  g.ontoggle()
 })
 section.querySelectorAll('[data-now]').forEach(b=>b.onclick=()=>{
  controls[b.dataset.now].value=localTime(new Date())
  controls[b.dataset.now].dispatchEvent(new Event('input',{bubbles:true}))
 })
 const read=()=>Object.fromEntries(Object.keys(deliveryFields).map(k=>[k,controls[k].value.trim()]).filter(([,v])=>v))
 function refresh(){
  const d=read(),actual=tripMinutes(d),gas=fuelOverride(d)
  controls.time.required=!(actual>0)
  const extra=Number(f.dataset.extra||0)
  const amount=cents(controls.pay.value)+extra
  const m=actual||minutes(controls.time.value)
  let share=row?.share||0
  if(gas===null&&localStorage.sessionGas&&m>0&&(!row||rows.includes(row))){
   const preview={m,details:d}
   const previewRows=row?rows.map(r=>r===row?preview:r):[...rows,preview]
   share=splitGas(previewRows,Number(localStorage.sessionGas))[previewRows.indexOf(preview)]
  }
  const cost=quick.querySelector('.cost')
  cost.textContent=gas===null?(share?money(share):'Auto'):Number.isFinite(gas)?money(gas):'Check'
  const summary=[]
  if(extra)summary.push('Extra bonus +'+money(extra))
  if(f.dataset.pendingBonus)summary.push('Pending bonus '+money(Number(f.dataset.pendingBonus)))
  if(d.gasCost)summary.push('Manual gas')
  else if(gas!==null)summary.push('Estimated gas')
  else if(d.miles&&!share)summary.push('Use calculator for MPG and price')
  if(actual>0)summary.push('Actual '+duration(actual))
  if(actual<0)summary.push('Check the delivery date and time')
  if(gas===null&&share)summary.push('Session share '+money(share))
  if((row||gas!==null||share)&&m>0&&Number.isFinite(amount)&&Number.isFinite(gas??share)){
   summary.push('Gross '+money(amount),'Net '+money(amount-(gas??share)))
  }
  quick.querySelector('.trip-preview').textContent=summary.join(' · ')
 }
 quick.querySelector('.calc').onclick=()=>routeDialog(f)
 quick.querySelector('.cost').onclick=()=>gasDialog(f)
 f.addEventListener('input',e=>{
  e.target.setCustomValidity('')
  if(events.includes(e.target.name)){
   for(const key of events)controls[key].setCustomValidity('')
   controls.time.setCustomValidity('')
  }
  refresh()
 })
 f.addEventListener('invalid',e=>{const g=e.target.closest('details');if(g)g.open=true},true)
 refresh()
 return function collect(){
  const d=read()
  function reject(key,message){
   const el=controls[key],g=el.closest('details')
   if(section.contains(el))section.hidden=false
   if(g)g.open=true
   el.setCustomValidity(message)
   el.reportValidity()
   return null
  }
  for(const [key,value] of Object.entries(d)){
   const kind=deliveryFields[key][1]
   if(kind==='money'&&!Number.isFinite(cents(value)))return reject(key,'Use a non-negative amount with up to two decimal places.')
   if(kind==='signed'&&!Number.isFinite(cents(value.replace(/^-/,' '))))return reject(key,'Enter an amount such as -1.50.')
   if(kind==='decimal'){
    d[key]=value.replace(',','.')
    if(!decimalOK(key,d[key]))return reject(key,'Enter a valid number. MPG must be greater than zero.')
   }
  }
  let prior
  for(const key of events){
   if(!d[key])continue
   const t=Date.parse(d[key])
   if(!Number.isFinite(t)||t<prior||(key==='delivered'&&d.accepted&&tripMinutes(d)===0))
    return reject(key,'Check the order of acceptance, pickup and delivery, including the date.')
   prior=t
  }
  return d
 }
}

// Assign the session cost before applying any overrides. Rounding cumulative
// shares keeps the allocated cents equal to the session total.
function splitBasis(items){
 if(!items.every(r=>r.details?.miles&&Number(r.details.miles)>=0)||!items.some(r=>Number(r.details.miles)>0))return 'time'
 return items.every(r=>Number(r.details.mpg)>0)?'gallons used':'miles'
}
function splitGas(items,total){
 const basis=splitBasis(items)
 const units=r=>basis==='time'?elapsed(r):Number(r.details.miles)/(basis==='miles'?1:Number(r.details.mpg))
 const weight=items.reduce((sum,r)=>sum+units(r),0)
 let progress=0,allocated=0
 return items.map(r=>{
  progress+=units(r)
  const before=allocated
  allocated=Math.round(total*progress/weight)
  return allocated-before
 })
}
function gasFor(r,share=r.share||0){
 return fuelOverride(r.details)??share
}
const netPay=r=>r.c-gasFor(r)
const dashRate=r=>rate(netPay(r),elapsed(r))
function setShares(){
 const shares=splitGas(rows,Number(localStorage.sessionGas||0))
 rows.forEach((r,i)=>{r.share=shares[i]})
}
