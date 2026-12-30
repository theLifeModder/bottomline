// Ordered locations in, a distance in miles or an error out. All map
// actions require a user gesture in the calling feature.
const Maps=(()=>{
 let seq=0
 const pending=new Map()
 function request(action,stops){
  return new Promise((resolve,reject)=>{
   if(!window.Device?.mapsRequest)return reject(Error('Map tools require the Android app.'))
   const normalized=stops.map(s=>s.trim())
   if(!normalized.length||normalized.some(s=>!s))return reject(Error('Complete the locations first.'))
   const id=++seq
   const timer=setTimeout(()=>{pending.delete(id);reject(Error('Request timed out. Try manual miles.'))},45000)
   pending.set(id,data=>{
    clearTimeout(timer)
    if(data.error)reject(Error(data.error))
    else resolve(data)
   })
   Device.mapsRequest(id,action,JSON.stringify(normalized))
  })
 }
 return {
  search:place=>request('search',[place]),
  directions:stops=>request('directions',stops),
  distance:stops=>request('distance',stops),
  receive(data){
   const callback=pending.get(data.idRequest)
   pending.delete(data.idRequest)
   callback?.(data)
  }
 }
})()
function mapResult(json){Maps.receive(JSON.parse(json))}
