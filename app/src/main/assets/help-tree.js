// Author each topic once. Speech and the searchable on-screen manual use the
// same titles, natural phrases, short answers and explanations.
const HelpBook=(()=>{
 const key=text=>Spoken.normalize(text).replace(/[-/]/g,' ').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim()
 const topics=[],index=new Map()
 function node(parent,title,names,short,body){
  const item={parent,title,aliases:names.split(','),short,body,children:[]}
  if(parent)parent.children.push(item)
  topics.push(item)
  for(const phrase of [title,...item.aliases]){
   const name=key(phrase)
   if(index.has(name)&&index.get(name)!==item)throw Error('Duplicate help phrase '+phrase)
   index.set(name,item)
  }
  return item
 }
 const root=node(null,'Bottomline help','all topics,help menu,main topics,help topics,topics',
  'Bottomline compares delivery offers by hourly pay. Start with a time and an amount. Say CLI for spoken commands.',
  'Browse by naming a subject after each list. Ask for explain to hear what the current subject covers, or name a specific task to jump there. End any request with quick to shorten it. Say repeat for the list again or end to leave help.')
 function load(data){
  const stack=[root]
  for(const line of data.trim().split('\n')){
   if(!line.trim())continue
   const [heading,names,short,body]=line.split('|')
   const depth=heading.match(/^#+/)?.[0].length
   if(!depth||!stack[depth-1]||!body||!short||!names)throw Error('Incomplete help record '+heading)
   stack[depth]=node(stack[depth-1],heading.slice(depth).trim(),names,short,body)
   stack.length=depth+1
  }
 }
 function lookup(query){
  const normalized=key(query)
  return index.get(normalized)||index.get(normalized.replace(/^(?:please |tell me |show me )?(?:how (?:do i|can i|to) |what is |where is |about |help with )?(?:the |a |my )?/,''))
 }
 const tokens=text=>key(text).split(' ').filter(w=>w&&!/^(i|to|the|a|an|in|me|how|can|is|my|for|do|of|and|please|with|what|where|why|does|it|on|from|about|you)$/.test(w))
 function search(query){
  const words=[...new Set(tokens(query))]
  if(!words.length)return []
  const scored=topics.map(item=>{
   const title=tokens(item.title+' '+item.aliases.join(' '))
   const full=new Set([...title,...tokens(item.short+' '+item.body)])
   return {item,score:words.filter(w=>full.has(w)).length,head:words.filter(w=>title.includes(w)).length}
  })
  const highest=Math.max(...scored.map(r=>r.score))
  return highest?scored.filter(r=>r.score===highest).sort((a,b)=>b.head-a.head).map(r=>r.item):[]
 }
 function explain(item,quick){
  if(quick)return item.short
  return item.short+' '+item.body+(item.children.length||item.parent===root?'':' '+item.parent.body)
 }
 return {root,topics,lookup,search,load,explain,key}
})()

function helpVoice(query){
 let current=HelpBook.root,repeat,results=[],cursor=0,brief=false
 const ask=(text,quiet)=>converse(text,reply,10000,quiet)
 function open(item,explanation,quick){
  current=item
  results=[]
  repeat=()=>open(item,explanation,quick)
  if(explanation||!item.children.length)return ask(item.title+'. '+HelpBook.explain(item,quick))
  const names=item.children.map(child=>child.title).join('. ')+'.'
  ask(item.title+'. '+names+' Would you like to hear the help topics for one of these topics? If so just speak the topic name, or say repeat and I will list the topics again.')
 }
 function announce(){
  const introduction=cursor===0?'I found '+results.length+' help topics that contain the words you gave me. I will give them all to you one by one and if at any time you want to hear that topic, say that one. The help topics are. ':''
  // Leave a listening interval after each title, including the last one.
  converse(introduction+results[cursor].title+'.',reply,3000,()=>{
   if(cursor+1<results.length){cursor++;announce()}
   else ask('That’s all I could find on this topic. Would you like to search for another one? If so say search followed by the keyword or key phrase, or else say repeat to hear the results for that topic again.')
  })
 }
 function find(words,quick){
  results=HelpBook.search(words)
  cursor=0
  brief=quick
  if(!results.length)return ask('I could not match those words. Try search followed by a shorter phrase, such as fuel, or say help menu.')
  repeat=()=>{cursor=0;announce()}
  announce()
 }
 function reply(text){
  let s=Spoken.normalize(text)
  const quick=/(^| )quick(?:ly)?$/.test(s)
  s=s.replace(/(^| )quick(?:ly)?$/,'').trim()
  if(s==='repeat'&&repeat)return repeat()
  if(s==='that one'&&results.length)return open(results[cursor],true,quick||brief)
  if(s==='search')return ask('Say search followed by a topic, such as search mileage.')
  if(s.startsWith('search '))return find(s.slice(7),quick)
  const explain=s==='explain'||s.startsWith('explain ')
  const name=s.replace(/^explain(?: |$)/,'')
  if(!name)return open(current,explain||quick,quick)
  const exact=HelpBook.lookup(name)
  if(exact)return open(exact,explain||quick,quick)
  find(name,quick)
 }
 reply(query)
}
