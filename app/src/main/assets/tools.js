const themes={
 dark:['#111114','#ffffff','#232329','#ff3008','#fff','#b7b7c1'],
 light:['#fffaf8','#231914','#fff0eb','#df2705','#fff','#72574c'],
 'Midnight Run':['#071629','#ecf6ff','#132c49','#6ed5ff','#062235','#acc8e4'],
 'Plum Rush':['#21132e','#fff5ff','#39214b','#ee93fa','#321539','#ddbcdf'],
 'Evergreen':['#061e1c','#edfff9','#133933','#47ebbd','#082721','#acd5c7'],
 'Golden Hour':['#fff7df','#39240b','#ffe9b9','#ffb429','#352107','#79532b'],
 'Cherry Soda':['#fff6fa','#41112b','#ffdeed','#b90955','#fff','#78405b']
}
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const title=(row,i)=>row.name||nameFor(i)
function applyTheme(name){
 const palette=themes[name]||themes.dark
 localStorage.theme=name
 ;['bg','ink','surface','accent','key','muted'].forEach((k,i)=>document.body.style.setProperty('--'+k,palette[i]))
 document.body.style.colorScheme=['light','Golden Hour','Cherry Soda'].includes(name)?'light':'dark'
 window.Device?.bars(palette[0],document.body.style.colorScheme==='light')
}
function themeButtons(open){
 const current=localStorage.theme
 const button=(name,i)=>{
  const [bg,,,accent]=themes[name]
  return `<button data-palette="${name}" aria-pressed="${name===current}" class="${name===current?'chosen':''}"><span class="swatch" style="background:linear-gradient(115deg,${bg} 50%,${accent} 50%)"></span>${i<2?name[0].toUpperCase()+name.slice(1):name} ${current===name?'✓':''}</button>`
 }
 const names=Object.keys(themes)
 $('palette').innerHTML=`<div class="modes ${names.indexOf(current)>1?'dim':''}">${names.slice(0,2).map(button).join('')}</div>
 <button aria-expanded="${open}" onclick="themeButtons(${!open})">Set custom theme ▾</button>
 <div id="themes" ${open?'':'hidden'}>${names.map(button).slice(2).join('')}</div>`
 $('palette').querySelectorAll('[data-palette]').forEach(b=>b.onclick=()=>{
  applyTheme(b.dataset.palette)
  themeButtons(open)
 })
}
function tools(){
 $('extras').innerHTML=`<section id="palette"></section>
 <button onclick="longTotals()">Long-running totals</button>
 <button onclick="importDash()">Add app data to dash</button>
 <section id="account"></section>
 <button onclick="vehicles()">Vehicles</button>`
 themeButtons(false)
 accountTools()
}
function boot(){
 $('mark').innerHTML=document.querySelector('.brand svg').outerHTML
 const resize=()=>$('logo').classList.toggle('compact',($('list').offsetHeight+$('new').offsetHeight)>=innerHeight*2/3)
 new ResizeObserver(resize).observe(document.querySelector('main'))
 window.addEventListener('resize',resize)
 applyTheme(localStorage.theme||'dark')
 refreshStyle()
 render()
 welcome()
 initVoice()
}
function longTotals(){
 const all=[...historyRows,...rows]
 show(`<h2>Long-running totals</h2><p>Includes archived and current dashes. Gas is entered separately for each calculation.</p>
 <button id="week">This week (Monday to today)</button>
 <button id="all">All time · ${all.length} dashes</button>
 <button id="history">View archive</button>`)
 $('week').onclick=()=>{
  const start=new Date()
  start.setHours(0,0,0,0)
  start.setDate(start.getDate()-(start.getDay()+6)%7)
  totals(all.filter(r=>r.when>=+start),'This week','weekly')
 }
 $('all').onclick=()=>totals(all,'All time','all')
 $('history').onclick=()=>show('<h2>Archive</h2>'+historyRows.map((r,i)=>`<details><summary>${esc(title(r,i))} · ${rate(r.c,r.m)}</summary>
 <p>${new Date(r.when).toLocaleString()} · ${duration(r.m)} · ${money(r.c)}</p>
 <button onclick="dropHistory(${i})">Delete permanently</button></details>`).join(''))
}
function dropHistory(i){
 show('<h2>Delete archived dash?</h2><button class="primary" id="drop">Delete permanently</button>')
 $('drop').onclick=()=>{
  historyRows.splice(i,1)
  localStorage.archive=JSON.stringify(historyRows)
  longTotals()
 }
}
let target
function importDash(){
 if(!authorized())return
 const all=[...rows,...historyRows]
 if(!all.length)return show('<p>Enter a dash first.</p>')
 show('<h2>Add app data to dash</h2>'+all.map((r,i)=>`<button data-row="${i}">${esc(title(r,i))} · ${i<rows.length?'Current':'Archived'} · ${new Date(r.when).toLocaleDateString()} · ${money(r.c)}</button>`).join(''))
 panel.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>{
  target=all[b.dataset.row]
  show(`<h2>Replace time and pay?</h2><p>${esc(target.name)} contains ${duration(target.m)} and ${money(target.c)}. Check the new values before saving.</p><button class="primary" onclick="beginRead()">Overwrite</button>`)
 })
}
function beginRead(){
 show(`<h2>Import from Dasher</h2>
 <p>Optional screen access reads visible Dasher text once on request, on this device. Only time and pay are saved after confirmation. No account history API is connected.</p>
 <button id="access">Open accessibility settings</button>
 <button class="primary" id="read">Read visible Dasher screen</button>
 <p id="status">Use split screen or switch to Dasher within 30 seconds. You can also paste offer text below.</p>
 <textarea id="paste" placeholder="$12.50 · 35 min"></textarea><button id="preview">Preview pasted data</button>`)
 $('access').onclick=()=>window.Device?.access()
 $('read').onclick=()=>{
  $('status').textContent=window.Device?.readOffer()?'Waiting up to 30 seconds. Show the Dasher offer, then return here.':'Enable Bottomline in Accessibility first, or paste below.'
 }
 $('preview').onclick=()=>previewOffer($('paste').value)
}
function previewOffer(text){
 if(!$('status')||!panel.open||!user())return
 const values=parseSpeech(text.toLowerCase())
 if(!values.seconds||!Number.isFinite(values.pay)){
  $('status').textContent='No single time and pay pair found. Paste just the duration and pay, or edit the dash manually.'
  return
 }
 const m=values.seconds/60,c=values.pay
 show(`<h2>Confirm import</h2><p>${esc(target.name)} · ${duration(m)} · ${money(c)} · ${rate(c,m)}</p><button class="primary" id="confirm">Save time and pay</button>`)
 $('confirm').onclick=()=>{
  if(!user())return
  Object.assign(target,{m,c})
  localStorage.archive=JSON.stringify(historyRows)
  render()
  dismiss()
 }
}
const stylePrefs=Object.assign({dash:20,daily:20,weekly:20,good:'#32f58b',bad:'#ff4055',size:21,weight:700,family:'sans-serif',volume:85,keyword:''},JSON.parse(localStorage.stylePrefs||'{}'))
function colorFor(c,m,kind='dash'){
 return c*60>=Math.round(stylePrefs[kind] *100 || 0)*m?stylePrefs.good:stylePrefs.bad
}
function refreshStyle(){
 for(const k of ['family','size','weight'])document.body.style.setProperty('--'+k,stylePrefs[k]+(k==='size'?'px':''))
}
function settings(){
 show(`<h2>Settings</h2>
 <button onclick="preferences()">Account preferences</button>
 <button onclick="limits()">Success limits</button>
 <button onclick="appearance()">Result display</button>
 <button onclick="voiceOptions()">Hands-free mode</button>
 <label>Hold to drag<select id="hold">
 <option value="500">0.5 sec</option><option value="750">0.75 sec</option>
 <option value="1500">1.5 sec</option><option value="75000">75 sec</option></select></label>`)
 $('hold').value=localStorage.hold||750
 $('hold').onchange=e=>localStorage.hold=e.target.value
}
function saveStyle(data){
 Object.assign(stylePrefs,data)
 localStorage.stylePrefs=JSON.stringify(stylePrefs)
 refreshStyle()
 render()
 dismiss()
}
function limits(){
 workflow('Success limits','<p>At or above the target counts as successful. Enter dollars per hour.</p>'+
 ['dash','daily','weekly'].map((key,i)=>field(key,['Successful dash limit','Daily success limit','Weekly success limit'][i],'number',stylePrefs[key],'min="0" max="10000" step="0.01"')).join(''),'Save',saveStyle)
}
function appearance(){
 const select=(k,label,options)=>`<label>${label}<select name="${k}">${options.map(o=>`<option ${o==stylePrefs[k]?'selected':''}>${o}</option>`).join('')}</select></label>`
 workflow('Result display',field('good','Successful','color',stylePrefs.good)+field('bad','Below target','color',stylePrefs.bad)+
 select('family','Font',['sans-serif','serif','monospace','cursive'])+
 select('weight','Weight',[300,400,500,600,700,800,900])+
 field('size','Text size (px)','number',stylePrefs.size,'min="14" max="64"')+'<output id="sample"></output>','Save',saveStyle)
 const f=$('workflow')
 f.oninput=()=>{
  const d=Object.fromEntries(new FormData(f))
  Object.assign($('sample').style,{fontFamily:d.family,fontWeight:d.weight,fontSize:d.size+'px',color:d.good})
  $('sample').textContent='$24.50/hr'
 }
 f.oninput()
}
