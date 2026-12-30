let mode='off',lastTap=0,noticeTimer,lastSpoken=''
function notify(message){
 const box=panel.open?panel:$('notice')
 if(box===panel){
  let warning=$('warning')
  if(!warning){
   warning=document.createElement('p')
   warning.id='warning'
   warning.setAttribute('role','alert')
   panel.prepend(warning)
  }
  warning.textContent=message
  panel.scrollTop=0
  return
 }
 box.textContent=message
 box.hidden=false
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>box.hidden=true,5000)
}
function voiceOptions(){
 workflow('Hands-free mode',`<p>Double tap the bottom logo to listen. Listening continues when you switch apps. Stop from the notification or say “stop listening”. Your Android speech provider may send audio online. Leave blank to disable wake listening.</p>
 <label>Wake keyword<input name="keyword" maxlength="40" value="${esc(stylePrefs.keyword)}"></label>
 ${field('volume','Prompt volume (0–100%)','number',stylePrefs.volume,'min="0" max="100"')}`,'Save',d=>{
  d.keyword=(d.keyword||'').trim().toLowerCase()
  saveStyle(d)
  setMode(d.keyword?'wake':'off')
 })
}
function initVoice(){
 $('logo').onclick=()=>{
  const now=Date.now()
  if(now-lastTap<480){
   lastTap=0
   setMode(['ready','record'].includes(mode)?'off':'ready')
  }else lastTap=now
 }
 $('mic').onclick=()=>setMode('off')
 if(stylePrefs.keyword)setMode('wake')
}
function setMode(next){
 mode=next
 $('mic').hidden=next==='off'
 $('mic').textContent=({wake:'Listening for “'+stylePrefs.keyword+'”',ready:'Say “record”',record:'Listening for time, pay or “enter”'})[next]+' · Background mic on · Tap to stop'
 window.Device?.listen(next!=='off'&&!panel.open)
}
function speechFailure(reason){
 setMode('off')
 notify(reason)
}
function speak(text){
 lastSpoken=text
 notify(text)
 window.Device?.say(text,Number(stylePrefs.volume)/100)
}
function numericWords(s){
 const words='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
 const map=Object.fromEntries(words.map((word,i)=>[word,i]))
 Object.assign(map,{thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90})
 return s.replace(/([a-z])-([a-z])/g,'$1 $2').replace(/\b[a-z]+\b/g,w=>w in map?String(map[w]):w)
  .replace(/\b([2-9])0\s+(\d)\b/g,'$1$2')
  .replace(/\b(\d) hundred(?: and)?(?: (\d{1,2}))?\b/g,(_,a,b)=>+a*100+Number(b||0))
}
function parseSpeech(text){
 const s=numericWords(text.toLowerCase().replace(/(\d),(?=\d{3}\b)/g,'$1'))
 const dollars=[...s.matchAll(/\$\s*(\d+(?:\.\d{1,2})?)|\b(\d+(?:\.\d{1,2})?)\s*(?:dollars?|bucks?|usd)\b/g)]
 const coins=[...s.matchAll(/(\d+)\s*cents?\b/g)]
 let pay,seconds=0
 if(dollars.length>1||coins.length>1)return {}
 if(dollars.length||coins.length){
  pay=cents(dollars.length?(dollars[0][1]||dollars[0][2]):'0')+Number(coins[0]?.[1]||0)
 }
 const used=new Set()
 for(const part of s.matchAll(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/g)){
  const unit=part[2][0]
  if(used.has(unit))return {}
  used.add(unit)
  seconds+=Number(part[1])*({h:3600,m:60,s:1}[unit])
 }
 return {pay,seconds:seconds<360000?Math.round(seconds):0}
}
function hear(raw){
 if(mode==='off'||panel.open||$('fuelDialog').open)return
 let words=raw.toLowerCase().trim()
 if(/\bstop listening\b/.test(words))return setMode("off")
 if(mode==='wake'){
  if(!stylePrefs.keyword||!words.includes(stylePrefs.keyword))return
  words=words.slice(words.indexOf(stylePrefs.keyword)+stylePrefs.keyword.length)
  setMode('ready')
  if(!words.trim())return speak('Ready. Say record.')
 }
 const entry=$('new').querySelector('form')
 const {time,pay}=entry.elements
 if(/\brepeat\b/.test(words))return speak(lastSpoken||'Say record to begin.')
 if(/\bcancel\b/.test(words)){
  time.value=pay.value=''
  setMode('ready')
  return speak('Cancelled.')
 }
 if(/\brecord\b/.test(words)){
  time.value=pay.value=''
  setMode('record')
 }
 if(mode!=='record')return
 if(/\bclear time\b/.test(words)){time.value='';return speak('Time cleared.')}
 if(/\bclear pay\b/.test(words)){pay.value='';return speak('Pay cleared.')}
 const data=parseSpeech(words)
 if(data.seconds)time.value=duration(data.seconds/60)
 if(Number.isFinite(data.pay))pay.value=(data.pay/100).toFixed(2)
 if(/\benter\b/.test(words)){
  if(!minutes(time.value)&&!(tripMinutes({accepted:entry.elements.accepted.value,delivered:entry.elements.delivered.value})>0))return speak('I cannot display a result. No dash-time was entered.')
  if(!Number.isFinite(cents(pay.value)))return speak('I cannot calculate a result. No compensation was entered.')
  time.setCustomValidity('')
  pay.setCustomValidity('')
  const before=rows.length
  entry.requestSubmit()
  if(rows.length===before)return speak('Check the optional dash details before saving.')
  const r=rows[rows.length-1]
  setMode('ready')
  return speak(dashRate(r).replace('/hr',' per hour')+(netPay(r)*60>=Math.round(stylePrefs.dash*100)*elapsed(r)?'. Target met.':'. Below target.'))
 }
 const captured=[data.seconds?duration(data.seconds/60):'',Number.isFinite(data.pay)?money(data.pay):''].filter(Boolean)
 speak(captured.join(', ')||(/\brecord\b/.test(words)?'Recording.':'Say a duration or dollar amount.'))
}
