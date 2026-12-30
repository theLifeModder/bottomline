function hear(raw){
 if(mode==='off')return
 scheduleVoice(-1,null)
 const intent=Spoken.identify(raw,triggers())
 const words=Spoken.normalize(raw)
 if(intent?.command==='end'||interaction&&words==='end'){
  if(mode==='record')return setMode('wake')
  resetListening()
  return
 }
 if(words==='stop listening')return setMode('off')
 if(!intent){
  if(interaction)return interaction.reply(words)
  if(mode==='wake')return
  return legacyHear(raw)
 }
 interaction=null
 if(mode==='record')setMode('wake')
 const {command,args}=intent
 if(command==='record'){
  setMode('ready')
  return args?legacyHear(args):speak('Ready. Say record.')
 }
 if(command==='enter')return args?speak(Spoken.usage.enter):enterWaiting()
 if(command==='add')return applySpoken(Spoken.parseAdd(args,intent.original))
 if(command==='navigate')return navigateVoice(args.replace(/^to /,''))
 if(command==='settings')return readSettings(args)
 if(command==='help')return helpVoice(args)
 speak('The '+command+' command has no defined actions yet.')
}
function applySpoken(parsed){
 if(parsed.error)return speak(parsed.error)
 const entry=currentForm()
 if(parsed.type==='bonus'){
  entry.dataset.pendingBonus=parsed.bonus
  entry.querySelector('.bonus').classList.add('pending')
  entry.elements.pay.dispatchEvent(new Event('input',{bubbles:true}))
  if(parsed.submit)return enterBonus()
  return speak(money(parsed.bonus)+' bonus ready. Say Bottomline enter when ready.')
 }
 const values=parsed.values,el=entry.elements
 if(values.vehicleId){
  const match=Array.from(el.vehicleId.options).filter(o=>o.value&&o.value.toLowerCase()===values.vehicleId)
  if(match.length!==1)return speak('That vehicle ID is unavailable. Choose a visible vehicle with the mileage calculator.')
 }
 if(values.mpg&&(values.vehicleId||el.vehicleId.value))return speak('A selected vehicle supplies MPG. Choose manual MPG in the calculator first.')
 if(parsed.type==='details'){
  const dates=events.map(k=>values[k]||el[k].value).filter(Boolean).map(Date.parse)
  if(dates.some((t,i)=>i&&t<dates[i-1])||dates.length>1&&(values.accepted||el.accepted.value)&&(values.delivered||el.delivered.value)&&dates[0]===dates.at(-1))
   return speak('Check acceptance, pickup and delivery order. Include the date if a dash crosses midnight.')
  entry.querySelector('.name-field').hidden=false
  entry.querySelector('.name-toggle').hidden=true
  entry.querySelector('.trip').hidden=false
 }
 for(const [k,v] of Object.entries(values)){
  changeField(el[k],v)
  const group=el[k].closest('details')
  if(group)group.open=true
 }
 if(parsed.submit)return enterData()
 const durationWords=values.time?values.time.split(':').map((v,i)=>Number(v)?Number(v)+' '+['hour','minute','second'][i]+(Number(v)===1?'':'s'):'').filter(Boolean).join(' '):''
 const count=Object.keys(values).length
 const what=parsed.type==='details'?count+(count===1?' detail':' details'):[durationWords,values.pay?'$'+values.pay:''].filter(Boolean).join(', ')
 speak(what+' ready. Say Bottomline enter to submit.')
}
function enterData(){
 const entry=currentForm(),el=entry.elements
 if(!minutes(el.time.value)&&!(tripMinutes({accepted:el.accepted.value,delivered:el.delivered.value})>0))
  return speak('I cannot display a result. No dash-time was entered.')
 if(!Number.isFinite(cents(el.pay.value)))return speak('I cannot calculate a result. No compensation was entered.')
 const before=rows.length
 entry.requestSubmit()
 if(rows.length===before)return speak(entry.querySelector(':invalid')?.validationMessage||'Check the optional details before saving.')
 const r=rows.at(-1)
 speak(dashRate(r).replace('/hr',' per hour')+(netPay(r)*60>=Math.round(stylePrefs.dash*100)*elapsed(r)?'. Target met.':'. Below target.'))
}
function enterBonus(){
 const entry=currentForm()
 const pending=rows.filter(r=>r.pendingBonus!=null)
 if(entry.dataset.pendingBonus!=null){
  const value=Number(entry.dataset.pendingBonus)
  setExtra(null,entry,value)
  return speak(money(value)+' bonus applied to the draft.')
 }
 if(pending.length!==1)return speak('Tap the bonus button for the dash you want to update.')
 const row=pending[0]
 setExtra(row,null,row.pendingBonus)
 speak('Bonus applied. '+dashRate(row).replace('/hr',' per hour'))
}
function enterWaiting(){
 const entry=currentForm(),el=entry.elements
 const data=el.time.value||el.pay.value||el.dashName.value||Object.keys(deliveryFields).some(k=>k!=='gallonPrice'&&el[k].value)
 const bonus=entry.dataset.pendingBonus!=null||rows.some(r=>r.pendingBonus!=null)
 if(!bonus)return enterData()
 if(!data)return enterBonus()
 const choose=word=>{
  interaction=null
  if(word==='data')return enterData()
  if(word==='bonus')return enterBonus()
  converse('Say data for dash data, or bonus for the extra bonus.',choose,10000)
 }
 converse('You have 2 items that need to be entered. Which would you like to enter? Play data to enter dash data, or else bonus to enter the bonus.',choose,10000)
}
