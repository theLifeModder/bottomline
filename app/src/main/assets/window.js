// Measure content at its natural height, independent of which logo is showing.
function measureWindow(){
 const occupied=$('list').scrollHeight+$('new').offsetHeight
 $('logo').classList.toggle('compact',occupied*3>=document.body.clientHeight*2)
}
let followingLatest=true
function newest(){
 followingLatest=true
 measureWindow()
 $('list').scrollTop=$('list').scrollHeight
}
function initWindow(){
 const list=$('list')
 // A keyboard, the microphone banner and split-screen resizing can all
 // reduce the visible list without adding a dash. Preserve the reader's place.
 const fit=()=>{
  measureWindow()
  if(followingLatest&&!list.querySelector('form'))list.scrollTop=list.scrollHeight
 }
 const resize=()=>{
  const viewport=window.visualViewport
  document.body.style.setProperty('--window',Math.round(Math.min(innerHeight,viewport?.height||innerHeight))+'px')
  fit()
 }
 list.addEventListener('scroll',()=>{
  followingLatest=list.scrollHeight-list.clientHeight-list.scrollTop<=1
 })
 const observer=new ResizeObserver(fit)
 for(const el of [list,$('new'),document.body])observer.observe(el)
 window.addEventListener('resize',resize)
 window.visualViewport?.addEventListener('resize',resize)
 resize()
}
