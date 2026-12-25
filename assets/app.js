const $=id=>document.getElementById(id)
const panel=$('panel'),toast=$('toast'),bin=$('bin'),ghost=$('ghost')
let rows=JSON.parse(localStorage.rows||'[]'),undoTimer
const pad=n=>String(n).padStart(2,'0')
const duration=m=>pad(Math.floor(m/60))+':'+pad(m%60)
const money=c=>(c<0?'-':'')+'$'+(Math.round(Math.abs(c))/100).toFixed(2)
const rate=(c,m)=>money(c*60/m)+'/hr'
const nameFor=i=>'Dash-'+pad(i+1)
function cents(value){
 const s=value.trim().replace(/^\$/,'').replace(',','.')
 return /^(?:\d{1,7}(?:\.\d{0,2})?|\.\d{1,2})$/.test(s)?Math.round(Number(s)*100):NaN
}
function minutes(value){
 const s=value.trim()
 if(/^\d{1,2}$/.test(s))return +s
 const parts=s.match(/^(\d{1,2}):?([0-5]\d)$/)
 return parts?60*Number(parts[1])+Number(parts[2]):0
}
function valid(input,ok,message){
 input.setCustomValidity(ok?'':message)
 input.oninput=()=>input.setCustomValidity('')
 return input.reportValidity()
}
function form(i,row){
 const f=document.createElement('form')
 f.className='entry'+(row?' edit':'')
 f.innerHTML=(row?'<button type="button">Delete</button>':nameFor(i)+':')+
 '<input aria-label="Expected time" placeholder="HH:MM" inputmode="numeric" maxlength="5" required><input aria-label="Expected pay" placeholder="$0.00" inputmode="decimal" required><button class="primary">'+(row?'Save':'Enter')+'</button>'
 const [time,pay]=f.querySelectorAll('input')
 if(row){
  time.value=duration(row.m)
  pay.value=(row.c/100).toFixed(2)
  f.firstChild.onclick=()=>removeRow(i)
 }
 time.onblur=()=>{if(minutes(time.value))time.value=duration(minutes(time.value))}
 f.onsubmit=e=>{
  e.preventDefault()
  const m=minutes(time.value),c=cents(pay.value)
  if(!valid(time,m>0,'Enter minutes or HH:MM, greater than zero.')||
     !valid(pay,Number.isFinite(c),'Use dollars and up to two cents digits.'))return
  rows[i]={m,c}
  if(!row)f.reset()
  render()
  if(!row)$('new').scrollIntoView({block:'nearest'})
 }
 return f
}
function render(){
 localStorage.rows=JSON.stringify(rows)
 toast.hidden=true
 const list=$('list')
 list.innerHTML=''
 rows.forEach((row,i)=>{
  const a=document.createElement('article')
  a.innerHTML='<button class="rate" aria-expanded="false">'+nameFor(i)+': '+rate(row.c,row.m)+'<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button>'
  const b=a.firstChild
  b.onclick=()=>{
   const open=a.children.length===1
   if(open)a.append(form(i,row))
   else a.lastChild.remove()
   b.setAttribute('aria-expanded',open)
   b.lastChild.style.transform=open?'rotate(180deg)':''
  }
  draggableRow(b,i)
  list.append(a)
 })
 const draft=Array.from($('new').querySelectorAll('input'),x=>x.value)
 $('new').innerHTML=''
 const next=form(rows.length)
 $('new').append(next)
 draft.forEach((v,i)=>next.elements[i].value=v)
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
 if(!panel.open)return false
 panel.close()
 return true
}
function show(html){
 panel.innerHTML=html+'<button onclick="dismiss()">Close</button>'
 if(!panel.open)panel.showModal()
}
panel.onclick=e=>{if(e.target===panel)dismiss()}
function menu(){
 show(`<button onclick="daily()">Figure up for day</button>
 <button onclick="clearDay()">Clear day</button>
 <button onclick="help()">Help &amp; about</button>`)
}
function settings(){
 show(`<h2>Settings</h2><label>Hold to drag<select id="hold">
 <option value="500">0.5 sec</option><option value="750">0.75 sec</option>
 <option value="1500">1.5 sec</option><option value="75000">75 sec</option></select></label>
 <p>Changes save automatically on this device.</p>`)
 $('hold').value=localStorage.hold||750
 $('hold').onchange=e=>localStorage.hold=e.target.value
}
function help(){
 show(`<h2>Bottomline</h2><p>v-0.1.0-devonly</p>
 <p>Type 30 for 30 minutes or 0130 for 1 hour 30 minutes. Pay is in dollars.</p>
 <p>Tap a rate to edit or delete. You can also hold and drag it to the trash.</p>
 <p>All saved rows count toward the day. Remove declined offers and update estimates to actuals. Clear the list to start a new day.</p>
 <p>Offline calculator. Unaffiliated with DoorDash.</p>`)
}
function clearDay(){
 show('<h2>Clear all dashes?</h2><p>This permanently deletes every saved row.</p><button class="primary" id="clear">Clear day</button>')
 $('clear').onclick=()=>{rows=[];render();dismiss()}
}
function daily(){
 const m=rows.reduce((sum,r)=>sum+r.m,0)
 const c=rows.reduce((sum,r)=>sum+r.c,0)
 if(!m)return show('<p>Enter a dash first.</p>')
 show(`<h2>Figure up for day</h2><p>All ${rows.length} saved · ${duration(m)} · ${money(c)} gross</p>
 <form id="gasForm"><label for="gas">Total spent on gas today</label>
 <input id="gas" inputmode="decimal" placeholder="$0.00" required>
 <button class="primary">Calculate</button><output></output></form>`)
 $('gasForm').onsubmit=e=>{
  e.preventDefault()
  const gas=cents($('gas').value)
  if(valid($('gas'),Number.isFinite(gas),'Enter a gas cost such as 12.50.'))
   panel.querySelector('output').textContent=rate(c-gas,m)+' net'
 }
 $('gas').oninput=()=>panel.querySelector('output').textContent=''
}
render()
