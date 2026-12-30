// Measure content at its natural height, independent of which logo is showing.
function measureWindow(){
 const occupied=$('list').scrollHeight+$('new').offsetHeight
 $('logo').classList.toggle('compact',occupied*3>=document.body.clientHeight*2)
}
function newest(){
 const list=$('list')
 measureWindow()
 list.scrollTop=list.scrollHeight
}
function initWindow(){
 const resize=()=>{
  const viewport=window.visualViewport
  document.body.style.setProperty('--window',Math.round(Math.min(innerHeight,viewport?.height||innerHeight))+'px')
  measureWindow()
 }
 const observer=new ResizeObserver(measureWindow)
 for(const el of [$('list'),$('new'),document.body])observer.observe(el)
 window.addEventListener('resize',resize)
 window.visualViewport?.addEventListener('resize',resize)
 resize()
}
