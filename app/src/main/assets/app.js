const $=id=>document.getElementById(id)
const panel=$('panel'),toast=$('toast'),bin=$('bin'),ghost=$('ghost')
let rows=JSON.parse(localStorage.rows||'[]'),undoTimer
const pad=n=>String(n).padStart(2,'0')
const duration=m=>{
 const sec=Math.round(m*60)
 return pad(Math.floor(sec/3600))+':'+pad(Math.floor(sec/60)%60)+(sec%60?':'+pad(sec%60):'')
}
const money=c=>(c<0?'-':'')+'$'+(Math.round(Math.abs(c)+1e-8)/100).toFixed(2)
const rate=(c,m)=>money(c*60/m)+'/hr'
const nameFor=i=>'Dash '+(i+1)
function cents(value){
 const s=value.trim().replace(/^\$/,'').replace(',','.')
 return /^(?:\d{1,7}(?:\.\d{0,2})?|\.\d{1,2})$/.test(s)?Math.round(Number(s)*100):NaN
}
function minutes(value){
 const s=value.trim()
 const hms=s.match(/^(\d{1,2}):([0-5]\d):([0-5]\d)$/)
 if(hms)return +hms[1]*60+Number(hms[2])+hms[3]/60
 if(/^\d{1,2}$/.test(s))return +s
 const parts=s.match(/^(\d{1,2}):?([0-5]\d)$/)
 return parts?60*Number(parts[1])+Number(parts[2]):0
}
function valid(input,ok,message){
 input.setCustomValidity(ok?'':message)
 input.oninput=()=>input.setCustomValidity('')
 return input.reportValidity()
}
function form(i,row,draft,archived=false){
 const f=document.createElement('form')
 const defaultName=nameFor(i)
 const action=row?'<button type="button">Delete</button>':
  `<button type="button" class="name-toggle" aria-label="Edit name for ${defaultName}">
    ${defaultName}
   </button>`
 f.innerHTML=`<label class="name-field">Dash name
   <input class="rename" name="dashName" maxlength="48" placeholder="${defaultName}" enterkeyhint="next" autocomplete="off">
  </label>
  <div class="entry${row?' edit':''}">${action}
   <input name="pay" aria-label="Expected pay" placeholder="$" inputmode="decimal" required>
   <input name="time" aria-label="Expected time" placeholder="min" inputmode="numeric" maxlength="8" required>
   <button class="primary" type="submit">${row?'Save':'Enter Data'}</button>
  </div>`
 const {dashName,time,pay}=f.elements
 const first=f.querySelector('button')
 if(row){
  dashName.value=row.name
  time.value=duration(row.m)
  pay.value=((row.c-(row.extra||0))/100).toFixed(2)
  first.onclick=()=>archived?dropHistory(i):removeRow(i)
 }else{
  const field=f.querySelector('.name-field')
  field.hidden=true
  function expandName(value){
   field.hidden=false
   first.hidden=true
   dashName.value=value
  }
  first.onclick=()=>{
   expandName(dashName.value||defaultName)
   dashName.focus()
   dashName.select()
  }
  if(draft){
   time.value=draft.elements.time.value
   pay.value=draft.elements.pay.value
   dashName.value=draft.elements.dashName.value
   first.textContent=dashName.value||defaultName
   if(!draft.querySelector('.name-field').hidden)expandName(draft.elements.dashName.value)
  }
 }
 f.dataset.extra=draft?.dataset.extra||row?.extra||0
 if(draft?.dataset.pendingBonus)f.dataset.pendingBonus=draft.dataset.pendingBonus
 if(!row)first.before(bonusButton(null,f,defaultName))
 const collectTrip=mountTrip(f,row,draft)
 if(!row){
  const extras=document.createElement('div')
  extras.className='draft-details'
  extras.append(f.querySelector('.name-field'),f.querySelector('.trip'))
  f.prepend(extras)
  const collapse=document.createElement('button')
  collapse.type='button'
  collapse.className='collapse'
  collapse.textContent='Done'
  collapse.onclick=()=>{
   f.querySelector('.name-field').hidden=true
   f.querySelector('.trip').hidden=true
   first.hidden=false
   first.textContent=dashName.value.trim()||defaultName
  }
  f.querySelector('.name-field').append(collapse)
 }
 time.onblur=()=>{if(minutes(time.value))time.value=duration(minutes(time.value))}
 f.onsubmit=e=>{
  e.preventDefault()
  const details=collectTrip()
  if(!details)return
  const actual=tripMinutes(details)
  const m=minutes(time.value)||(time.value.trim()?0:actual),c=cents(pay.value)
  if(!valid(time,m>0,'Enter minutes or HH:MM, greater than zero.')||
     !valid(pay,Number.isFinite(c),'Use dollars and up to two cents digits.'))return
  const extra=Number(f.dataset.extra)
  const updated={...row,m,c:c+extra,extra,details,name:dashName.value.trim()||defaultName,when:row?.when||Date.now()}
  if(f.dataset.pendingBonus)updated.pendingBonus=Number(f.dataset.pendingBonus)
  if(archived){
   historyRows[i]=updated
   localStorage.archive=JSON.stringify(historyRows)
   viewHistory()
   return
  }
  if(details.gallonPrice)localStorage.pumpPrice=details.gallonPrice
  rows[i]=updated
  if(!row)f.remove()
  render()

 }
 return f
}
function render(){
 setShares()
 rows.forEach((r,i)=>{
  if(!r.when)r.when=Date.now()
  if(!r.name)r.name=nameFor(i)
 })
 if(!rows.length)localStorage.removeItem('ran')
 localStorage.rows=JSON.stringify(rows)
 toast.hidden=true
 const list=$('list')
 list.innerHTML=''
 rows.forEach((row,i)=>{
  const a=document.createElement('article')
  a.innerHTML='<button class="rate" aria-expanded="false"><span class="dash-label">'+esc(title(row,i))+': </span><span class="amount">'+dashRate(row)+'</span><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button>'
  const b=a.firstChild
  a.prepend(bonusButton(row,null,row.name))
  b.style.color=colorFor(netPay(row),elapsed(row))
  b.onclick=()=>{
   const open=!a.querySelector('form')
   if(open){
    a.append(form(i,row))
    measureWindow()
    a.scrollIntoView({block:'start'})
   }
   else a.lastChild.remove()
   b.setAttribute('aria-expanded',open)
   b.lastChild.style.transform=open?'rotate(180deg)':''
  }
  draggableRow(b,i)
  list.append(a)
 })
 const entry=$('new')
 entry.replaceChildren(form(rows.length,null,entry.querySelector('form')))
 newest()
}
function removeRow(i){
 const [item]=rows.splice(i,1)
 render()
 clearTimeout(undoTimer)
 toast.hidden=false
 toast.querySelector('button').onclick=()=>{rows.splice(i,0,item);render()}
 undoTimer=setTimeout(()=>toast.hidden=true,5000)
}
function draggableRow(b,i){
 let timer,start,active=false
 function move(t){
  ghost.style.left=t.clientX+'px'
  ghost.style.top=t.clientY+'px'
  const r=bin.getBoundingClientRect()
  bin.classList.toggle('hot',t.clientX>=r.left&&t.clientX<=r.right&&t.clientY>=r.top&&t.clientY<=r.bottom)
 }
 b.oncontextmenu=e=>e.preventDefault()
 b.ontouchstart=e=>{
  start=e.touches[0]
  timer=setTimeout(()=>{
   active=true
   toast.hidden=true
   b.classList.add('selected')
   ghost.textContent=b.textContent
   bin.hidden=ghost.hidden=false
   move(start)
  },Number(localStorage.hold||750))
 }
 b.addEventListener('touchmove',e=>{
  const t=e.touches[0]
  if(active){e.preventDefault();move(t)}
  else if(Math.hypot(t.clientX-start.clientX,t.clientY-start.clientY)>9)clearTimeout(timer)
 },{passive:false})
 b.ontouchcancel=b.ontouchend=e=>{
  clearTimeout(timer)
  if(!active)return
  e.preventDefault()
  active=false
  b.classList.remove('selected')
  bin.hidden=ghost.hidden=true
  if(e.type==='touchend'&&bin.classList.contains('hot'))removeRow(i)
 }
}
function dismiss(){
 if($('fuelDialog').open){closeFuel();return true}
 if(!panel.open)return false
 window.Device?.cancelRead()
 panel.close()
 if(mode!=="off")window.Device?.listen(true)
 return true
}
function show(html){
 panel.scrollTop=0
 panel.innerHTML=html+'<button onclick="dismiss()">Close</button>'
 if(!panel.open)panel.showModal()
}
panel.onclick=e=>{if(e.target===panel)dismiss()}
function menu(){
 show(`<button onclick="totals(rows)">${localStorage.ran?'Rerun':'Run'} daily totals</button>
 <button onclick="subset()">Run totals for subset</button>
 <div id="extras"></div>
 <button onclick="clearDay()">Clear day</button>
 <button onclick="help()">Instructions</button>`)
 tools()
}
let historyRows=JSON.parse(localStorage.archive||'[]')
function clearDay(){
 show('<h2>Finish this list?</h2><p>Archive these dashes for long-running totals, or permanently delete this list.</p><button id="archive" class="primary">Archive and start fresh</button><button id="clear">Delete current list</button>')
 function clear(){
  $('new').replaceChildren()
  rows=[]
  localStorage.removeItem('sessionGas')
  localStorage.removeItem('pumpPrice')
  localStorage.removeItem('ran')
  render()
  dismiss()
 }
 $('archive').onclick=()=>{
  historyRows.push(...rows)
  localStorage.archive=JSON.stringify(historyRows)
  clear()
 }
 $('clear').onclick=clear
}
function subset(){
 if(!rows.length)return show('<p>Enter a dash first.</p>')
 show('<h2>Run totals for subset</h2>'+rows.map((r,i)=>
  `<label class="choice"><input type="checkbox" value="${i}">${esc(title(r,i))} · ${duration(elapsed(r))} · ${money(r.c)}</label>`).join('')+
 '<p role="alert"></p><button class="primary" id="run">Run totals</button>')
 $('run').onclick=()=>{
  const picked=Array.from(panel.querySelectorAll(':checked'),el=>rows[+el.value])
  if(!picked.length)panel.querySelector('p').textContent='Select at least one dash.'
  else totals(picked,'Selected dashes')
 }
}
function totals(items,heading='Daily totals',kind='daily'){
 if(!items.length)return show('<p>No dashes in this period.</p>')
 const session=items===rows
 const m=items.reduce((sum,r)=>sum+elapsed(r),0)
 const c=items.reduce((sum,r)=>sum+r.c,0)
 const overrides=items.filter(r=>fuelOverride(r.details)!==null).length
 show(`<h2>${heading}</h2><p>${items.length} selected · ${duration(m)} · ${money(c)} gross</p>
 <form id="gasForm"><label for="gas">${session?'Session':'Period'} gas cost ($)</label>
 <input id="gas" inputmode="decimal" placeholder="${session?'$0.00':'Use saved gas'}">
 <p>Split by ${splitBasis(items)}. ${overrides} individual override${overrides===1?'':'s'} replace only their own shares.
 ${session?'Clear to remove session gas.':'Leave blank to keep saved shares. This calculation does not change them.'}</p>
 <button class="primary">Calculate</button><output></output><p id="net"></p><div id="allocation"></div></form>`)
 const gas=$('gas'),out=panel.querySelector('output')
 if(session&&localStorage.sessionGas)gas.value=(Number(localStorage.sessionGas)/100).toFixed(2)
 gas.oninput=()=>{gas.setCustomValidity('');out.textContent=$('net').textContent=$('allocation').textContent=''}
 $('gasForm').onsubmit=e=>{
  e.preventDefault()
  const cost=cents(gas.value.trim()||'0')
  gas.setCustomValidity(Number.isFinite(cost)?'':'Enter a gas cost such as 12.50.')
  if(!gas.reportValidity())return
  if(kind==='daily')localStorage.ran='yes'
  if(session){
   if(cost)localStorage.sessionGas=String(cost)
   else localStorage.removeItem('sessionGas')
   render()
  }
  const shares=gas.value.trim()?splitGas(items,cost):items.map(r=>r.share||0)
  const charges=items.map((r,i)=>gasFor(r,shares[i]))
  const applied=charges.reduce((a,b)=>a+b,0)
  out.textContent=rate(c-applied,m)+' net'
  out.style.color=colorFor(c-applied,m,kind)
  $('net').textContent=money(c-applied)+' after '+money(applied)+' gas'
  $('allocation').innerHTML='<details><summary>Gas by dash</summary>'+items.map((r,i)=>
   `<p>${esc(title(r,i))} · ${money(charges[i])}${fuelOverride(r.details)!==null?' instead of '+money(shares[i]):''}</p>`).join('')+'</details>'
  gas.blur()
 }
}
