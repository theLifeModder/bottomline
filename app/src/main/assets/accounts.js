// Device-local records. Passwords are never written to storage.
const profiles=JSON.parse(localStorage.accounts||'[]')
const previous=JSON.parse(localStorage['previous-passwords']||'{}')
const fleet=JSON.parse(localStorage['app vehicles']||'[]')
const user=()=>profiles.find(p=>p.id===sessionStorage.active)
function saveAccounts(){
 localStorage.accounts=JSON.stringify(profiles)
 localStorage['previous-passwords']=JSON.stringify(previous)
 localStorage['app vehicles']=JSON.stringify(fleet)
}
function authorized(){
 if(user())return true
 notify('this tool requires an account set up or login to function')
 return false
}
function accountTools(){
 $('account').innerHTML=user()?
 `<button onclick="logout()">Log out · ${esc(user().username)}</button>
 <button onclick="resetPassword()">Reset password</button>`:
 '<button onclick="auth(false)">Login</button><button onclick="auth(true)">Sign up</button>'
}
function refreshPickers(){
 document.querySelectorAll('.trip select[name=vehicleId]').forEach(old=>{
  const next=vehiclePicker(old.value)
  old.replaceWith(next)
  connectVehicle(next,next.form.elements.mpg)
 })
}
function logout(){
 sessionStorage.removeItem('active')
 refreshPickers()
 window.Device?.cancelRead()
 target=null
 applyTheme('dark')
 menu()
}
function idString(){
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
}
async function digest(password,salt){
 const bytes=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveBits'])
 const data=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode(salt),iterations:600000,hash:'SHA-256'},key,256)
 return btoa(String.fromCharCode(...new Uint8Array(data)))
}
function field(key,label,type='text',value='',extra=''){
 return `<label for="f-${key}">${label}</label><input id="f-${key}" name="${key}" type="${type}" value="${esc(value)}" maxlength="150" required ${extra}>`
}
function preference(value){
 return '<label>Theme preference<select name="preference">'+Object.keys(themes).map(k=>`<option value="${esc(k)}" ${value===k?'selected':''}>${themeLabel(k)}</option>`).join('')+'</select></label>'
}
function workflow(title,fields,action,run){
 show(`<h2>${title}</h2><form id="workflow">${fields}<p role="alert"></p><button class="primary">${action}</button></form>`)
 const form=$('workflow')
 form.onsubmit=async e=>{
  e.preventDefault()
  const button=form.querySelector('button')
  button.disabled=true
  try{
   const data=Object.fromEntries(new FormData(form))
   for(const k in data)if(form.elements.namedItem(k)?.type!=='password'){
    data[k]=data[k].trim()
    if(k!=='keyword'&&!data[k])throw Error('Complete all fields.')
   }
   await run(data,form)
  }catch(error){form.querySelector('[role=alert]').textContent=error.message}
  finally{button.disabled=false}
 }
}
function auth(create){
 if(user())return
 workflow(create?'Sign up':'Login',
  field('username','Username','text','','pattern="[A-Za-z0-9_.]{3,32}" autocomplete="username"')+
  field('password','Password (8+ characters)','password','','minlength="8"')+
  (create?field('email','Email','email')+field('first','First name')+field('last','Last name')+field('address','Address')+preference(localStorage.theme):''),
  create?'Create local account':'Login',async(d,form)=>{
   const found=profiles.find(a=>a.username.toLowerCase()===d.username.toLowerCase())
   if(create&&(found||profiles.some(a=>a.email.toLowerCase()===d.email.toLowerCase())))throw Error('Username or email already registered.')
   const salt=found?.salt||idString()
   const hash=await digest(d.password,salt)
   if(!panel.open||!form.isConnected||user())return
   let a=found
   if(create){
    const {password,preference,...info}=d
    a={...info,id:idString(),salt,hash,preferences:{'ui-preference':preference},vehicles:[]}
    profiles.push(a)
    saveAccounts()
   }else if(!a||a.hash!==hash)throw Error('Incorrect username or password.')
   sessionStorage.active=a.id
   refreshPickers()
   applyTheme(a.preferences['ui-preference'])
   dismiss()
   notify('Logged in as '+a.username)
  })
}
function preferences(){
 if(!authorized())return
 const a=user()
 workflow('Account preferences',preference(a.preferences['ui-preference']),'Save preference',d=>{
  a.preferences['ui-preference']=d.preference
  saveAccounts()
  applyTheme(d.preference)
  dismiss()
 })
}
function resetPassword(){
 if(!authorized())return
 const a=user()
 workflow('Reset password','<p>Confirm your current password. Send the prepared 24-hour code using your mail app. This device has no email delivery server.</p>'+
  field('email','Registered email','email')+field('password','Current password','password'),
  'Prepare email',async(d,form)=>{
   if(d.email.toLowerCase()!==a.email.toLowerCase()||await digest(d.password,a.salt)!==a.hash)throw Error('Email or password incorrect.')
   if(!panel.open||!form.isConnected)return
   if(!window.Device)throw Error('Open the Android app to compose email.')
   const code=idString().slice(0,12)
   a.reset={hash:await digest(code,a.salt),until:Date.now()+86400000}
   saveAccounts()
   changePassword()
   Device.email(a.email,code)
  })
 if(a.reset&&a.reset.until>Date.now())$('workflow').insertAdjacentHTML('afterend','<button onclick="changePassword()">Use existing code</button>')
}
function changePassword(){
 const a=user()
 if(!a)return
 workflow('Choose a new password',field('code','Code from email')+
  field('password','New password','password','','minlength="8"')+field('repeat','Repeat password','password'),
  'Change password',async(d,form)=>{
   if(!a.reset||Date.now()>a.reset.until||await digest(d.code,a.salt)!==a.reset.hash)throw Error('Incorrect or expired code.')
   if(d.password!==d.repeat)throw Error('Passwords do not match.')
   const hash=await digest(d.password,a.salt)
   if(!panel.open||!form.isConnected)return
   const old=previous[a.id]||[]
   if(hash===a.hash||old.includes(hash))throw Error('Choose a password you have never used.')
   previous[a.id]=[...old,a.hash]
   a.hash=hash
   delete a.reset
   saveAccounts()
   dismiss()
   notify('Password changed')
  })
}
function vehicles(){
 const a=user()
 show('<h2>Vehicles</h2><p>Everyone on this device can see unhidden vehicles. Only owners can edit them.</p>'+
 fleet.filter(v=>!v.hidden||v.owner===a?.id).map(v=>`<details><summary>${esc(v.nickname)} ${v.hidden?'· Hidden':''}</summary>
 <p>${esc(v.year)} ${esc(v.make)} ${esc(v.model)} · ${esc(v.mpg)} MPG<br>ID ${v.id}</p>
 <button onclick="vehicleForm('${v.id}')">${v.owner===a?.id?'Edit':'Copy to my account'}</button></details>`).join('')+
 '<button onclick="vehicleForm()">Add vehicle</button>')
}
function vehicleForm(id){
 if(!authorized())return
 const a=user(),v=fleet.find(item=>item.id===id)
 if(v?.hidden&&v.owner!==a.id)return
 const edit=v?.owner===a.id
 workflow(edit?'Edit vehicle':v?'Copy vehicle':'Add vehicle',
  field('nickname','Nickname','text',edit?v.nickname:'')+
  field('year','Year','number',v?.year,'min="1886" max="2100"')+
  field('make','Make','text',v?.make)+field('model','Model','text',v?.model)+
  field('mpg','Miles per gallon','number',v?.mpg,'min="0.1" step="0.1"')+
  `<label>Hide from others<input type="checkbox" name="hidden" ${v?.hidden?'checked':''}></label>`,
  'Save vehicle',d=>{
   if(fleet.some(item=>item.owner===a.id&&item.nickname.toLowerCase()===d.nickname.toLowerCase()&&item!==v))throw Error('Choose another nickname.')
   d.hidden=!!d.hidden
   if(edit)Object.assign(v,d)
   else{
    const key=idString()
    fleet.push({...d,id:key,owner:a.id})
    a.vehicles.push(key)
   }
   saveAccounts()
   refreshPickers()
   vehicles()
  })
}
