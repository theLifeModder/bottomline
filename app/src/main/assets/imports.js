// Only copy known values. Never infer driver compensation from order values or fees.
let target,importSequence=0
const aliases={
 customer:['customer name','customer','deliver to','recipient'],address:['delivery address','delivery location','dropoff address','drop off address','address'],
 pickupAddress:['pickup address','pickup location','pick up address'],acceptLocation:['accept location','acceptance location'],
 merchant:['restaurant','store','merchant','restaurant or store','pick up from'],
 orderId:['order id','order number','order #'],deliveryId:['delivery id','external delivery id'],
 accepted:['accepted','accepted at','acceptance time'],picked:['picked up','picked up at','pickup time'],
 delivered:['delivered','delivered at','delivery time'],pickupDue:['pick up by','pickup by'],dropoffDue:['deliver by'],
 status:['status','delivery status'],miles:['miles','miles driven','distance'],gasCost:['gas cost','fuel cost'],
 time:['duration','estimated time','dash time'],pay:['pay','total pay','earnings','total earnings','total payout','offer amount'],
 basePay:['base pay'],tip:['tip','customer tip','tips'],bonus:['bonus','peak pay'],instructions:['delivery instructions'],items:['items']
}
function dateValue(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d/.test(value))return ''
 const date=new Date(value)
 return Number.isFinite(+date)?localTime(date):''
}
function cleanImport(input){
 const out={}
 for(const [key,value] of Object.entries(input)){
  if(!['string','number'].includes(typeof value))continue
  const s=String(value).trim()
  if(!s)continue
  if(key==='pay'){
   const amount=cents(s)
   if(Number.isFinite(amount))out.c=amount
  }else if(key==='time'){
   const m=minutes(s)||parseSpeech(s).seconds/60
   if(m>0&&m<6000)out.m=m
  }else if(Object.prototype.hasOwnProperty.call(deliveryFields,key)&&key!=='vehicleId'){
   const kind=deliveryFields[key][1]
   if(kind==='datetime-local'){
    const stamp=dateValue(s)
    if(stamp)out[key]=stamp
   }else if(kind==='money'||kind==='signed'){
    const amount=cents(kind==='signed'?s.replace(/^-/,''):s)
    if(Number.isFinite(amount))out[key]=(s.startsWith('-')?'-':'')+(amount/100).toFixed(2)
   }else if(kind==='decimal'){
    const number=s.replace(/\s*(mi|miles)$/i,'')
    if(decimalOK(key,number))out[key]=number
   }else out[key]=s.slice(0,kind==='textarea'?1500:180)
  }
 }
 return out
}
function screenImport(text){
 const lines=text.split(/\r?\n|[·|]/).map(s=>s.trim()).filter(Boolean)
 const found={},unlabeled=[]
 const fields=new Map(Object.entries(aliases).flatMap(([k,names])=>names.map(n=>[n,k])))
 for(let i=0;i<lines.length;i++){
  const line=lines[i],parts=line.split(/:\s*/,1)
  const key=fields.get(parts[0].toLowerCase().trim())
  if(!key){unlabeled.push(line);continue}
  let value=line.slice(parts[0].length+1).trim()
  if(!value&&lines[i+1]&&!fields.has(lines[i+1].split(':')[0].toLowerCase()))value=lines[++i]
  if(value)found[key]=key in found&&found[key]!==value?null:value
 }
 const plain=unlabeled.join(' ')
 const speech=parseSpeech(plain)
 if(!('time' in found)&&speech.seconds)found.time=duration(speech.seconds/60)
 if(!('pay' in found)&&Number.isFinite(speech.pay)&&!/\b(fee|subtotal|order total|tip|bonus|base pay|gas|tax)\b/i.test(plain))found.pay=money(speech.pay)
 const distances=[...plain.matchAll(/(\d+(?:\.\d+)?)\s*(?:mi|miles)\b/gi)]
 if(!('miles' in found)&&distances.length===1)found.miles=distances[0][1]
 return cleanImport(found)
}
function apiImport(data){
 if(!data||typeof data!=='object'||Array.isArray(data))return {}
 if(data.external_delivery_id){
  const {event_name:event,created_at:at}=data
  return cleanImport({
   deliveryId:data.external_delivery_id,merchant:data.pickup_business_name,
   status:data.delivery_status||event,customer:[data.dropoff_contact_given_name,data.dropoff_contact_family_name].filter(Boolean).join(' '),
   pickupAddress:data.pickup_address,address:data.dropoff_address,
   accepted:event==='DASHER_CONFIRMED'?at:null,
   picked:data.pickup_time_actual||(event==='DASHER_PICKED_UP'?at:null),
   delivered:data.dropoff_time_actual||(event==='DASHER_DROPPED_OFF'?at:null),
   pickupDue:data.pickup_time_estimated,dropoffDue:data.dropoff_time_estimated,
   tip:data.currency==='USD'&&Number.isInteger(data.tip)?data.tip/100:null,
   items:Array.isArray(data.items)?data.items.map(i=>[i?.quantity,i?.name].filter(Boolean).join(' ')).join(', '):null,
   instructions:[data.pickup_instructions,data.dropoff_instructions].filter(Boolean).join('\n')
  })
 }
 if(data.all_datetimes||data.income){
  const dates=data.all_datetimes||{},pay=data.income?.currency==='USD'?data.income:{}
  const stops=Array.isArray(data.task_details?.events)?data.task_details.events:[]
  const pickup=stops.find(s=>s?.type==='pickup'),drop=stops.find(s=>s?.type==='dropoff')
  const single=!(data.task_count>1)
  return cleanImport({status:data.status,accepted:dates.accept_at,picked:dates.pickup_at,delivered:dates.dropoff_at,
   time:data.duration>0?duration(data.duration/60):null,acceptLocation:data.start_location?.formatted_address,
   pickupAddress:single?pickup?.formatted_address:null,address:single?drop?.formatted_address||data.end_location?.formatted_address:null,
   merchant:single?pickup?.name:null,orderId:single?pickup?.order_id:null,
   pay:pay.total,basePay:pay.pay,tip:pay.tips,bonus:pay.bonus,adjustment:pay.other,
   miles:data.distance_unit==='km'&&data.distance!=null?(data.distance/1.609344).toFixed(3):
    data.distance_unit==='miles'?data.distance:null})
 }
 const plain={...data}
 for(const [key,names] of Object.entries(aliases)){
  for(const n of names)plain[key]??=data[n.replaceAll(' ','_')]
 }
 return cleanImport(plain)
}
function importDash(){
 if(!authorized())return
 const all=[...rows,...historyRows]
 if(!all.length)return show('<p>Enter a dash first.</p>')
 show('<h2>Add app data to dash</h2>'+all.map((r,i)=>'<button data-row="'+i+'">'+esc(title(r,i))+' · '+(i<rows.length?'Current':'Archived')+' · '+new Date(dashDate(r)).toLocaleDateString()+' · '+money(r.c)+'</button>').join(''))
 panel.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>{
  target=all[b.dataset.row]
  show('<h2>Update this dash?</h2><p>'+esc(target.name)+' contains '+duration(elapsed(target))+' and '+money(target.c)+'. Review each replacement before saving. Missing fields stay unchanged.</p><button class="primary" onclick="beginRead()">Overwrite</button>')
 })
}
function beginRead(){
 importSequence++
 show('<h2>Import dash details</h2>'+
  '<p>Read one visible Dasher screen on request or paste labeled text or JSON. Only checked details are saved. Dashes are shared on this device.</p>'+
  '<button id="access">Open accessibility settings</button>'+
  '<button class="primary" id="read">Read visible Dasher screen</button>'+
  '<p id="status" role="status">Use split screen or switch to Dasher within 30 seconds.</p>'+
  '<textarea rows="4" id="paste" placeholder="$12.50 · 35 min&#10;Customer: Sam&#10;Miles driven: 6"></textarea><button id="preview">Preview pasted data</button>'+
  '<details><summary>DoorDash Drive · business API</summary><p>Only for deliveries your authorized business created. This cannot read personal Dasher history or pay. You need an external delivery ID and a temporary Drive JWT.</p>'+
  '<input aria-label="External delivery ID" id="external" placeholder="External delivery ID" maxlength="128"><button id="driveLookup">Look up delivery</button></details>')
 $('external').value=target.details?.deliveryId||''
 $('access').onclick=()=>window.Device?.access()
 $('read').onclick=()=>{
  $('status').textContent=window.Device?.readOffer()?'Waiting up to 30 seconds. Show the Dasher offer, then return here.':'Enable Bottomline in Accessibility first, or paste below.'
 }
 $('preview').onclick=()=>previewOffer($('paste').value)
 $('driveLookup').onclick=()=>{
  if(!window.Device?.drive)return notify('Drive lookup requires the Android app.')
  window.Device.cancelRead()
  window.Device.drive(++importSequence,$('external').value.trim())
 }
}
function driveResult(text){
 const result=JSON.parse(text)
 if(result.idRequest!==importSequence||!panel.open||!$('status')||!user())return
 if(result.error)return notify(result.error)
 previewOffer(JSON.stringify(result.record))
}
function previewOffer(text){
 if(!$('status')||!panel.open||!user())return
 window.Device?.cancelRead()
 let candidates
 try{
  if(/^\s*[\[{]/.test(text)){
   const parsed=JSON.parse(text)
   const list=Array.isArray(parsed)?parsed:parsed.results||[parsed]
   candidates=list.map(apiImport).filter(d=>Object.keys(d).length)
  }else{
   const d=screenImport(text)
   candidates=Object.keys(d).length?[d]:[]
  }
 }catch(e){return notify('Invalid delivery JSON. Check the pasted record.')}
 if(!candidates.length)return notify('No supported details found. Paste labeled fields or edit manually.')
 if(candidates.length===1)return review(candidates[0])
 const saved=target.details||{}
 const normalize=s=>String(s||'').trim().toLowerCase()
 const score=d=>{
  if(['orderId','deliveryId'].some(k=>d[k]&&d[k]===saved[k]))return 4
  if(d.accepted&&d.accepted.slice(0,16)===saved.accepted?.slice(0,16))return 3
  if(['customer','address'].some(k=>d[k]&&normalize(d[k])===normalize(saved[k])&&
     candidates.filter(v=>normalize(v[k])===normalize(d[k])).length===1))return 2
  return 0
 }
 const ranked=candidates.map(d=>({d,n:score(d)})).sort((a,b)=>b.n-a.n)
 show('<h2>Choose a record</h2><p>Check the date and ID. Likely matches appear first.</p>'+ranked.map(({d,n},i)=>
  '<button data-candidate="'+i+'">'+(n?'★ ':'')+esc([d.orderId||d.deliveryId,d.merchant,d.customer,d.accepted,d.c!=null?money(d.c):null].filter(Boolean).join(' · ')||'Record '+(i+1))+'</button>').join(''))
 panel.querySelectorAll('[data-candidate]').forEach(b=>b.onclick=()=>review(ranked[b.dataset.candidate].d))
}
function review(data){
 const labels={m:'Time',c:target.extra?'Total pay (replaces pay including extra bonus)':'Total pay'}
 const format=(k,v)=>k==='m'?duration(v):k==='c'?money(v):v
 const before={...target.details,m:target.m,c:target.c}
 const keys=Object.keys(data)
 const conflict=['orderId','deliveryId'].some(k=>data[k]&&before[k]&&data[k]!==before[k])
 show('<h2>Review '+esc(target.name)+'</h2><p>'+(conflict?'Different ID. Verify this delivery before selecting fields. ':'')+
  'Check values before saving. Customer details are optional and visible to others on this device.</p>'+
  keys.map(k=>'<label class="choice"><input type="checkbox" value="'+k+'" '+(conflict?'':'checked')+'><span>'+
   esc(labels[k]||deliveryFields[k][0])+'<br>'+esc((before[k]!=null?format(k,before[k])+' → ':'')+format(k,data[k]))+'</span></label>').join('')+
  '<p id="importRate"></p><button class="primary" id="confirm">'+(keys.length===2&&data.m&&data.c!=null?'Save time and pay':'Save selected fields')+'</button>')
 function update(){
  const next={...target,details:{...target.details}}
  const selected=panel.querySelectorAll(':checked')
  for(const box of selected){
   const k=box.value
   if(k==='c')next.extra=0
   if(k==='m'||k==='c')next[k]=data[k]
   else next.details[k]=data[k]
  }
  const times=events.map(k=>next.details[k]).filter(Boolean).map(v=>Date.parse(v))
  const ok=times.every((t,i)=>!i||t>=times[i-1])&&(!(next.details.accepted&&next.details.delivered)||tripMinutes(next.details)>0)
  $('confirm').disabled=!ok||!selected.length
  $('importRate').textContent=ok?duration(elapsed(next))+' · '+money(next.c)+' gross':'Acceptance must precede delivery with pickup in between.'
  return next
 }
 panel.querySelectorAll('input').forEach(el=>el.onchange=update)
 update()
 $('confirm').onclick=()=>{
  if(!user()||!target||$('confirm').disabled)return
  Object.assign(target,update())
  if(historyRows.includes(target))localStorage.archive=JSON.stringify(historyRows)
  render()
  dismiss()
 }
}
