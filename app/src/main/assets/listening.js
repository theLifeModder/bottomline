// The transport may split one sentence across recognizer sessions. Commit only
// final text. Interim hypotheses help the recognizer stop at a scoped ending.
let fragment='',endTime=0,stopping=false,waiting=null,deadlineId=0,webTimer
let afterSpeech=null,interaction=null,hearing=false
const silenceMs=()=>Math.round((Number(stylePrefs.silence)||1.5)*1000)
function triggers(){
 const keys=stylePrefs.triggers??Spoken.defaults
 return stylePrefs.keyword?[...keys,[stylePrefs.keyword,'record']]:keys
}
function scheduleVoice(ms,run){
 clearTimeout(webTimer)
 const token=++deadlineId
 waiting=run
 if(window.Device?.voiceTimer)Device.voiceTimer(token,ms)
 else if(run)webTimer=setTimeout(()=>voiceTimeout(token),ms)
}
function voiceTimeout(token){
 if(Number(token)!==deadlineId||!waiting)return
 const action=waiting
 waiting=null
 action()
}
function resetListening(){
 scheduleVoice(-1,null)
 fragment=''
 endTime=0
 stopping=hearing=false
 afterSpeech=interaction=null
}
function voiceBegan(){
 if(mode==='off')return
 hearing=true
 endTime=0
 stopping=false
 scheduleVoice(-1,null)
}
function voiceEnded(){endTime=Date.now()}
function voicePartial(raw){
 if(stopping||mode==='off')return
 const intent=Spoken.identify((fragment+' '+raw).trim(),triggers())
 if(Spoken.terminal(intent)){
  stopping=true
  window.Device?.finishInput?.()
 }
}
function flushSpeech(){
 const text=fragment
 fragment=''
 endTime=0
 if(text&&mode!=='off')hear(text)
}
function voiceFinal(raw){
 if(mode==='off')return
 hearing=stopping=false
 fragment=(fragment+' '+raw).trim()
 const intent=Spoken.identify(fragment,triggers())
 const gap=endTime?Date.now()-endTime:0
 endTime=0
 if(Spoken.terminal(intent)||interaction&&Spoken.normalize(fragment)==='end'||gap>=silenceMs())flushSpeech()
 else scheduleVoice(silenceMs()-gap,flushSpeech)
}
function voiceIdle(){
 const interrupted=hearing
 hearing=stopping=false
 endTime=0
 if(!interrupted||mode==='off')return
 if(fragment)scheduleVoice(silenceMs(),flushSpeech)
 else waitForReply()
}
function waitForReply(){
 if(interaction&&!hearing){
  const current=interaction
  scheduleVoice(current.timeout,()=>{
   if(current!==interaction)return
   if(current.onQuiet)current.onQuiet()
   else interaction=null
  })
 }
}
function voiceFinished(){
 const next=afterSpeech
 afterSpeech=null
 if(mode==='off')return
 if(next)next()
 else waitForReply()
}
function converse(text,reply,timeout,onQuiet){
 interaction={reply,timeout,onQuiet}
 speak(text)
}
// Error recovery must demonstrate phrases the driver can actually say.
function activeExamples(text){
 const configured=triggers()
 return text.replace(/\bBottomline (add|navigate|settings|enter|help)\b/gi,(example,action)=>{
  const key=action.toLowerCase()
  const phrase=configured.find(([name,c])=>c===key&&Spoken.normalize(name)===Spoken.normalize(example))||configured.find(([,c])=>c===key)
  return !phrase||Spoken.normalize(phrase[0])===Spoken.normalize(example)?example:phrase[0]
 })
}
function speak(text,next){
 text=activeExamples(text)
 scheduleVoice(-1,null)
 afterSpeech=next
 lastSpoken=text
 notify(text)
 if(window.Device?.say)Device.say(text,Number(stylePrefs.volume)/100)
 // Browsers and test doubles have no native playback callback.
 if(!window.Device?.voiceTimer)voiceFinished()
}
function foregroundBlocked(){
 if(mode!=='off')speak('Your destination is ready. Tap the Bottomline listening notification to bring it forward.')
}
