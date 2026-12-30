const fuelPanel=$('fuelDialog')
const routeFields=['vehicleId','mpg','gallonPrice','miles','acceptLocation','pickupAddress','address']
let routeSequence=0
let pendingRoute=null

function vehiclePicker(id){
 const picker=document.createElement('select')
 picker.name='vehicleId'
 picker.add(new Option('No vehicle · manual MPG',''))
 const visible=fleet.filter(v=>!v.hidden||v.owner===user()?.id)
 for(const v of visible){
  picker.add(new Option(v.nickname+' · '+v.mpg+' MPG · '+v.id,v.id))
 }
 if(id&&!visible.some(v=>v.id===id))picker.add(new Option('Saved vehicle · snapshot',id))
 picker.value=id
 return picker
}
function connectVehicle(select,mpg){
 mpg.readOnly=!!select.value
 select.oninput=()=>{
  const v=fleet.find(v=>v.id===select.value&&(!v.hidden||v.owner===user()?.id))
  mpg.readOnly=!!select.value
  if(v)mpg.value=v.mpg
  mpg.setCustomValidity('')
 }
}
function closeFuel(){
 pendingRoute=null
 fuelPanel.close()
 fuelPanel.replaceChildren()
 if(!panel.open&&mode!=='off')window.Device?.listen(true)
}
fuelPanel.oncancel=e=>{e.preventDefault();closeFuel()}
function openFuel(content){
 window.Device?.listen(false)
 fuelPanel.innerHTML=content
 if(!fuelPanel.open)fuelPanel.showModal()
 fuelPanel.scrollTop=0
}
function changeField(el,value){
 el.value=value
 el.dispatchEvent(new Event('input',{bubbles:true}))
}
function gasDialog(entry){
 const cost=entry.elements.gasCost
 openFuel('<h2 id="fuelTitle">Gas cost</h2><p>Entering the MPG and miles driven below will automatically calculate the value if this box is left empty. Do you still want to add this data?</p>'+
  '<button class="primary" id="manualGas">Enter data</button><button id="skipGas">No thanks</button>')
 $('skipGas').onclick=closeFuel
 $('manualGas').onclick=()=>{
  openFuel('<h2 id="fuelTitle">Gas for this dash</h2><form><label>Cost ($)<input inputmode="decimal" placeholder="Auto" maxlength="12"></label>'+
   '<p>Leave blank to restore automatic gas. Enter 0 to override only this dash with no cost.</p>'+
   '<button class="primary">Apply cost</button><button type="button" id="cancelGas">Cancel</button></form>')
  const input=fuelPanel.querySelector('input')
  input.value=cost.value
  input.focus()
  input.select()
  $('cancelGas').onclick=closeFuel
  fuelPanel.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const v=input.value.trim()
   if(!valid(input,!v||Number.isFinite(cents(v)),'Enter a non-negative dollar amount, or leave blank.'))return
   changeField(cost,v?(cents(v)/100).toFixed(2):'')
   closeFuel()
  }
 }
}
function routeDialog(entry){
 openFuel('<h2 id="fuelTitle">Mileage &amp; gas</h2><form class="trip">'+
  '<p>Select a vehicle or enter MPG. Use the pump price per US gallon.</p>'+
  routeFields.slice(0,4).map(fieldHtml).join('')+
  '<p id="fuelQuote" role="status"></p><button class="primary">Apply to dash</button>'+
  '<h3>Estimate driving distance</h3><p>Enter three addresses with city and state, or latitude, longitude. Leave any blank to use manual miles.</p>'+
  routeFields.slice(4).map(fieldHtml).join('')+
  '<p>Calculate route sends addresses to the Android geocoder and the three coordinates to the public OSRM routing service. Only use locations you have permission to share. For privacy, enter miles instead.</p>'+
  '<button type="button" class="primary" id="findRoute">Calculate route</button>'+
  '<button type="button" id="openGoogle">Open in Google Maps</button>'+
  '<p>Open sends the entered stops to Google Maps. One stop opens a place search. Two or more open directions.</p>'+
  '<p id="routeMessage" role="status"></p><button id="applyRoute" class="primary" hidden>Apply to dash</button><p>Routing by OSRM · © OpenStreetMap contributors</p>'+
  '<button type="button" id="cancelRoute">Cancel</button></form>')
 const form=fuelPanel.querySelector('form'),el=form.elements
 el.vehicleId.replaceWith(vehiclePicker(entry.elements.vehicleId.value))
 for(const key of routeFields)el[key].value=entry.elements[key].value
 connectVehicle(el.vehicleId,el.mpg)
 function values(){
  return Object.fromEntries(routeFields.map(k=>[k,el[k].value.trim()]))
 }
 function preview(){
  const amount=fuelOverride(values())
  $('fuelQuote').textContent=Number.isFinite(amount)?
   'Estimated cost '+money(amount)+(entry.elements.gasCost.value?' · Manual override active':''):
   'Miles ÷ MPG × price per gallon'
 }
 form.oninput=e=>{
  e.target.setCustomValidity('')
  if(['acceptLocation','pickupAddress','address','miles'].includes(e.target.name)){
   pendingRoute=null
   $('findRoute').disabled=false
   $('routeMessage').textContent=''
   $('applyRoute').hidden=true
  }
  preview()
 }
 preview()
 $('cancelRoute').onclick=closeFuel
 $('openGoogle').onclick=async()=>{
  const stops=routeFields.slice(4).map(key=>el[key].value.trim()).filter(Boolean)
  const message=$('routeMessage')
  if(!stops.length){message.textContent='Enter at least one location.';return}
  try{
   if(stops.length===1)await Maps.search(stops[0])
   else await Maps.directions(stops)
  }catch(e){message.textContent=e.message}
 }
 $('findRoute').onclick=()=>{
  const stops=routeFields.slice(4).map(key=>el[key].value.trim())
  if(stops.includes('')){
   $('routeMessage').textContent='Enter all three locations or use Miles driven above.'
   return
  }
  $('findRoute').disabled=true
  $('routeMessage').textContent='Looking up the driving route…'
  const id=++routeSequence
  pendingRoute={id,done:result=>{
   $('findRoute').disabled=false
   if(result.error){$('routeMessage').textContent=result.error;return}
   el.miles.value=result.miles
   el.miles.setCustomValidity('')
   preview()
   $('routeMessage').textContent=result.miles+' miles · '+result.stops.join(' → ')+'. Check the route, then tap Apply to dash.'
   $('applyRoute').hidden=false
   $('applyRoute').scrollIntoView({block:'nearest'})
  }}
  Maps.distance(stops).then(result=>routeResult(id,result),e=>routeResult(id,{error:e.message}))
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const d=values()
  for(const key of ['miles','mpg','gallonPrice']){
   d[key]=d[key].replace(',','.')
   if(d[key]&&!valid(el[key],decimalOK(key,d[key]),'Enter a valid number. MPG must be greater than zero.'))return
  }
  for(const key of routeFields){
   entry.elements[key].value=d[key]
   entry.elements[key].setCustomValidity('')
  }
  entry.elements.mpg.readOnly=!!d.vehicleId
  changeField(entry.elements.miles,d.miles)
  closeFuel()
 }
}
function routeResult(id,result){
 if(!pendingRoute||pendingRoute.id!==id||!fuelPanel.open)return
 const callback=pendingRoute.done
 pendingRoute=null
 callback(result)
}
