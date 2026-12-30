function voiceOptions(){
 show('<h2>Hands-free mode</h2><form id="speechForm">'+
  '<p>Double tap the bottom logo to listen, including over other apps. Stop from the notification or microphone banner. Android speech services may send audio online.</p>'+
  '<label class="choice"><input type="checkbox" name="automatic">Listen when Bottomline opens</label>'+
  '<label class="choice"><input type="checkbox" name="foreground">Bring Bottomline forward on navigate</label>'+
  field('silence','Silence after a command (seconds)','number',stylePrefs.silence||1.5,'min="0.1" max="60" step="0.1"')+
  field('volume','Prompt volume (0–100%)','number',stylePrefs.volume,'min="0" max="100"')+
  '<h3>Command phrases</h3><p>Choose a distinctive phrase for each action. Use and select are reserved. Bottomline end always ends a command.</p>'+
  '<div id="phrases"></div><button type="button" id="another">+ Add phrase</button>'+
  '<button type="button" id="defaults">Restore default phrases</button>'+
  '<label>Legacy keyword for “record”<input name="keyword" maxlength="40" placeholder="Optional"></label>'+
  '<p role="alert"></p><button class="primary">Save</button></form>')
 const form=$('speechForm'),controls=form.elements
 controls.automatic.checked=stylePrefs.automatic??!!stylePrefs.keyword
 controls.foreground.checked=stylePrefs.foreground!==false
 controls.keyword.value=stylePrefs.keyword||''
 function add(key='',action='add'){
  const row=document.createElement('div')
  row.className='phrase'
  row.innerHTML='<input required aria-label="Command phrase" placeholder="New phrase" maxlength="60"><select aria-label="Action"></select><button type="button" aria-label="Remove phrase">×</button>'
  row.firstChild.value=key
  for(const [,name] of Spoken.defaults)row.children[1].add(new Option(name,name))
  row.children[1].value=action
  row.lastChild.onclick=()=>row.remove()
  $('phrases').append(row)
  return row.firstChild
 }
 const populate=list=>{
  $('phrases').replaceChildren()
  for(const pair of list)add(...pair)
 }
 populate(stylePrefs.triggers??Spoken.defaults)
 $('another').onclick=()=>add().focus()
 $('defaults').onclick=()=>populate(Spoken.defaults)
 controls.keyword.oninput=()=>{if(controls.keyword.value.trim())controls.automatic.checked=true}
 form.onsubmit=e=>{
  e.preventDefault()
  const keys=new Set(['bottomline end'])
  const keyword=Spoken.normalize(controls.keyword.value)
  if(keyword)keys.add(keyword)
  const pairs=[]
  const problem=message=>form.querySelector('[role=alert]').textContent=message
  for(const row of $('phrases').children){
   const phrase=row.firstChild.value.trim(),key=Spoken.normalize(phrase)
   if(!key||keys.has(key)||key.includes('bottomline end'))return problem('Use a different phrase for each action. Bottomline end is reserved.')
   keys.add(key)
   pairs.push([phrase,row.children[1].value])
  }
  if(keyword==='bottomline end')return problem('Bottomline end is reserved.')
  const automatic=controls.automatic.checked
  const active=automatic||mode!=='off'&&!stylePrefs.automatic
  saveStyle({triggers:pairs,keyword,automatic,foreground:controls.foreground.checked,
   silence:Number(controls.silence.value),volume:Number(controls.volume.value)})
  setMode(active?'wake':'off')
 }
}
