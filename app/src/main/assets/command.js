// Pure grammar shared by interim transcripts and final command execution.
// No mutation, network access, speech or UI in this layer.
const Spoken=(()=>{
 const defaults=[
  ['bottomline add','add'],['bottomLine enter','enter'],['bottomline navigate','navigate'],
  ['bottom line use','use'],['bottomline select','select'],
  ['bottomline settings','settings'],['bottomline help','help']
 ]
 const clean=text=>text.trim().replace(/\bbottom[\s-]+line\b/gi,'bottomline')
  .replace(/[?!,;]+/g,' ').replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim()
 const normalize=text=>clean(text).toLowerCase()
 const matches=(s,key)=>s===key||s.startsWith(key+' ')
 function identify(raw,triggers=defaults){
  const s=normalize(raw)
  if(/(?:^| )bottomline end(?: |$)/.test(s))return {command:'end',args:''}
  const keys=triggers.map(([k,c])=>[normalize(k),c]).sort((a,b)=>b[0].length-a[0].length)
  for(const [prefix,command] of keys){
   if(matches(s,prefix)){
    const args=s.slice(prefix.length).trim()
    // Preserve dictated case in names, notes and delivery identifiers.
    const original=command==='add'&&args.startsWith('dash details ')?clean(raw).slice(prefix.length).trim():undefined
    return {command,args,original}
   }
  }
  return null
 }
 // Each entry owns the early terminators for precisely that grammar path.
 const stops={'add dash details':['end','enter'],'add dash bonus':['end','enter']}
 function terminal(intent){
  if(!intent)return false
  if(intent.command==='end')return true
  const path=intent.command+' '+intent.args
  return Object.entries(stops).some(([prefix,ends])=>matches(path,prefix)&&ends.includes(path.split(' ').at(-1)))
 }
 const names={
  time:'expected time|duration',pay:'expected pay|total pay',dashName:'dash name|name',customer:'customer name|customer|recipient',address:'customer address|delivery address|delivery location|drop off address|dropoff address|address',
  merchant:'restaurant or store|restaurant|merchant|store',pickupAddress:'pick up location|pickup location|pickup address|pick up address',
  accepted:'acceptance time|accepted at|accepted',picked:'pickup time|pick up time|picked up',delivered:'delivery time|delivered at|delivered',
  orderId:'order id|order number',deliveryId:'external delivery id|delivery id',status:'delivery status|status',
  miles:'miles driven|mileage|miles',vehicleId:'vehicle id|vehicle',acceptLocation:'acceptance location|accept location',
  mpg:'miles per gallon|fuel economy|m p g|mpg',gallonPrice:'price per gallon|gas price per gallon|gas price|gallon price',
  gasCost:'gas cost|gas for this dash',basePay:'base pay',tip:'customer tip|tip',bonus:'peak pay|bonus',adjustment:'other pay|adjustment',
  pickupDue:'scheduled pickup|scheduled pick up|pickup due',dropoffDue:'deliver by|drop off due',
  items:'order details|items',instructions:'delivery instructions|instructions',notes:'other details|notes'
 }
 const fields=Object.entries(names).flatMap(([key,s])=>s.split('|').map(name=>[name,key])).sort((a,b)=>b[0].length-a[0].length)
 const usage={
  add:'Say Bottomline add dash, followed by pay, time, data, details or bonus.',
  pay:'For pay, say Bottomline add dash pay twelve dollars and fifty cents.',
  time:'For time, say Bottomline add dash time thirty minutes.',
  data:'Give one amount and one duration, in either order. Say Bottomline add dash data twelve dollars thirty minutes enter.',
  bonus:'For an extra bonus, say Bottomline add dash bonus two dollars enter.',
  details:'Say Bottomline add dash details MPG 34 point 2 next miles driven 10 end. Use enter instead of end to submit.',
  enter:'Say Bottomline enter by itself to submit waiting values.'
 }
 function numberText(raw){
  return numericWords(raw.replace(/\b(a|an) (?=hour|dollar|minute|second)/g,'one '))
   .replace(/(\d+) point ((?:\d )*\d)\b/g,(_,n,f)=>n+'.'+f.replaceAll(' ',''))
   .replace(/(\d+) point (\d+)/g,'$1.$2')
 }
 // Consume the entire argument. Reject duplicate units, currency and stray words
 // instead of saving the valid-looking portion of a mistaken transcription.
 function quantities(type,raw){
  let s=numberText(raw).replace(/\$\s+/g,'$').replace(/(\d) (?:and )?a half hours?\b/g,'$1.5 hours')
  const fail={error:usage[type]}
  if(!s)return fail
  if(/^\d+(?:\.\d+)?$/.test(s)){
   if(type==='pay'||type==='bonus')s='$'+s
   if(type==='time')s+=' minutes'
  }
  const units=new Set()
  let dollars,coins,sec=0
  while(s){
   const m=s.match(/^(?:(\$)?(\d+(?:\.\d+)?)(?:\s*(dollars?|bucks?|usd|cents?|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b)?)(?= |$)/)
   if(!m)return fail
   const [,sign,n,word]=m
   const kind=word?.[0]
   if(!word&&!sign)return fail
   if(!word||['d','b','u'].includes(kind)){
    if(dollars!==undefined||!Number.isFinite(cents(n)))return fail
    dollars=cents(n)
   }else if(sign)return fail
   else if(kind==='c'){
    if(coins!==undefined||!/^\d+$/.test(n)||+n>99)return fail
    coins=+n
   }else{
    if(units.has(kind))return fail
    units.add(kind)
    sec+=Number(n)*({h:3600,m:60,s:1}[kind])
   }
   s=s.slice(m[0].length).trim()
   if(s==='and')return fail
   s=s.replace(/^and /,'')
  }
  if(coins!==undefined&&dollars%100)return fail
  const values={}
  if(dollars!==undefined||coins!==undefined)values.pay=(((dollars||0)+(coins||0))/100).toFixed(2)
  if(units.size){
   if(Math.round(sec)<1||Math.round(sec)>=360000)return fail
   values.time=duration(Math.round(sec)/60)
  }
  if(type==='data'&&(!values.time||!values.pay))return fail
  if((type==='pay'||type==='bonus')&&(!values.pay||values.time))return fail
  if(type==='time'&&(!values.time||values.pay))return fail
  return type==='bonus'?{bonus:cents(values.pay)}:{values}
 }
 function details(raw){
  const values={}
  for(const part of raw.split(/\bnext\b/i).map(s=>s.trim())){
   const field=fields.find(([name])=>matches(part.toLowerCase(),name))
   if(!field)return {error:'I need a field name'+(part?' near “'+part.split(' ')[0]+'”':' after next')+'. '+usage.details}
   const [name,k]=field
   let value=part.slice(name.length).trim().replace(/^:\s*/,'')
   if(!value)return {error:'Give a value for '+name+' before next, end or enter.'}
   if(k in values)return {error:'Give '+name+' just once per command.'}
   const kind=deliveryFields[k]?.[1]
   if((kind&&kind!=='textarea')||k==='vehicleId')value=value.toLowerCase()
   if(k==='pay'||k==='time'){
    const parsed=quantities(k,value)
    if(parsed.error)return parsed
    value=parsed.values[k]
   }else if(kind==='decimal'){
    if(k==='gallonPrice'&&/dollars?|cents?/.test(value)){
     const price=quantities('pay',value)
     if(price.error)return {error:'For gas price say the price per gallon, such as three point five zero.'}
     value=price.values.pay
    }
    value=numberText(value).replace(/^\$/,'').replace(/ (miles?|dollars?|mpg)$/,'')
    if(!decimalOK(k,value))return {error:'Check '+name+'. Say a number such as '+(k==='mpg'?'34 point 2.':'5 point 5.')}
   }else if(kind==='money'||kind==='signed'){
    const negative=kind==='signed'&&/^(minus |\-)/.test(value)
    const amount=quantities('pay',negative?value.replace(/^(minus |\-)/,''):value)
    if(amount.error)return {error:'For '+name+', give an amount such as two dollars and fifty cents.'}
    value=(negative?'-':'')+amount.values.pay
   }else if(kind==='datetime-local'){
    if(value==='now')value=localTime(new Date())
    else {
     const stamp=value.match(/^(\d{4}-\d\d-\d\d)[ t](\d\d:\d\d)(:\d\d)?$/)
     if(!stamp)return {error:'For '+name+', say now, or give the full date and local time, like 2026-12-29 14:30.'}
     value=stamp[1]+'T'+stamp[2]+(stamp[3]||':00')
     if(localTime(new Date(value))!==value)return {error:'Check the date and time for '+name+'.'}
    }
   }else if(value.length>(k==='dashName'?48:kind==='textarea'?1500:180))return {error:'Shorten the value for '+name+'.'}
   values[k]=value
  }
  return {values}
 }
 function parseAdd(args,original){
  const m=args.match(/^dash (pay|time|data|details|bonus)(?: (.*))?$/)
  if(!m){
   const intended=args.match(/\b(pay|time|data|details|bonus)\b/)
   if(intended)return {error:'Say dash immediately after add. '+usage[intended[1]]}
   return {error:usage.add}
  }
  const type=m[1],tail=m[2]||''
  const submit=/(^| )enter$/.test(tail)
  if(type==='details'&&!submit&&!/(^| )end$/.test(tail))return {error:'Finish the details with end to keep a draft or enter to save it. '+usage.details}
  const argument=tail.replace(type==='bonus'||type==='details'?/(^| )(end|enter)$/:/(^| )enter$/,'').trim()
  const text=original?original.replace(/^dash details /i,'').replace(/(?:^| )(end|enter)$/i,'').trim():argument
  return {submit,type,...(type==='details'?details(text):quantities(type,argument))}
 }
 return {defaults,normalize,identify,terminal,parseAdd,usage,names}
})()
