const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
require('./artwork/masks.cjs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('requestfailed',r=>errors.push(r.url()))
  p.setDefaultTimeout(10000)
  await p.route('http://localhost/**',r=>r.fulfill({path:path.join(__dirname,'app/src/main/assets',
   path.basename(new URL(r.request().url()).pathname)||'index.html')}))
  await p.addInitScript(()=>{
   localStorage.welcomeSeen=1
   window.Device={listen(enabled){window.listening=enabled},bars(...args){window.systemBars=args},cancelRead(){}}
  })
  await p.goto('http://localhost/')
  assert.equal(await p.evaluate(()=>localStorage.theme),'light')
  const skins=['day','night','racing','paper','arcade','pass','shore','velvet']
  const choices=await p.evaluate(()=>{settings();return Object.keys(themes)})
  await p.getByRole('button',{name:'Change theme'}).tap()
  for(const [i,name] of choices.entries()){
   const button=p.locator('[data-palette="'+name+'"]')
   await button.tap()
   assert.equal(await button.getAttribute('aria-pressed'),'true')
   assert.equal(await p.locator('.theme-option[aria-pressed=true]').count(),1)
   const result=await p.evaluate(async()=>{
    const visible=s=>!!document.querySelector(s).getClientRects().length
    const style=s=>getComputedStyle(document.querySelector(s))
    const skin=document.body.dataset.skin
    const src=style('.full').backgroundImage
    if(document.body.classList.contains('scenic')){
     if(!src.includes(skin+'.png'))throw Error('Missing scene for '+skin)
     const img=new Image()
     img.src=src.slice(5,-2)
     await img.decode()
    }else if(!visible('.letters')||!style('.letters').maskImage.includes('data:image/png'))throw Error('Missing logo for '+skin)
    if(!visible('.full')||visible('.wordmark')||systemBars.length!==4)throw Error('Unexpected logo or Android bar colors')
    return [skin,localStorage.theme]
   })
   assert.deepEqual(result,[skins[i]||'classic',name])
  }
  await p.locator('[data-palette="Peach Skies"]').tap()
  await p.reload()
  await p.evaluate(()=>changeTheme())
  assert.equal(await p.locator('.theme-option[aria-pressed=true]').getAttribute('data-palette'),'Peach Skies')
  await p.evaluate(()=>{dismiss();applyTheme('light')})
  const frames=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const populate=n=>p.evaluate(n=>{
   rows=Array.from({length:n},(_,i)=>({m:30,c:1000+i}))
   render()
  },n)
  for(const [width,height] of [[390,760],[320,480],[800,1280],[1280,800],[1024,380],[360,320]]){
   await p.setViewportSize({width,height})
   await frames()
   const issues=await p.evaluate(()=>{
    const issues=[],list=$('list'),entry=$('new'),logo=$('logo')
    let compact=false
    const rect=el=>el.getBoundingClientRect()
    for(let n=0;n<=26;n++){
     rows=Array.from({length:n},()=>({m:30,c:1200}))
     render()
     const small=(list.scrollHeight+entry.offsetHeight)*3>=innerHeight*2
     if(compact&&!small)issues.push('reversed growth')
     compact=small
     const art=rect(logo.querySelector(small?'.wordmark':'.full'))
     if(!art.width||!art.height||art.bottom>innerHeight+1||art.top<rect(logo).top-1||art.left<0||art.right>innerWidth)issues.push('logo '+n)
     if(rect(entry).bottom>rect(logo).top+1||rect(entry).top<rect(list).bottom-1||entry.scrollWidth>entry.clientWidth+1)issues.push('entry '+n)
     if(Math.abs(list.scrollHeight-list.clientHeight-list.scrollTop)>1)issues.push('latest '+n)
    }
    if(!compact||!list.scrollTop)issues.push('list did not overflow')
    const pinned=[rect(entry).top,rect(logo).top]
    list.scrollTop=-500
    if(Math.abs(rect(list.firstElementChild).top-rect(list).top)>1||list.scrollTop!==0)issues.push('oldest edge')
    list.scrollTop=1e6
    if(Math.abs(list.scrollHeight-list.clientHeight-list.scrollTop)>1)issues.push('newest edge')
    if(rect(entry).top!==pinned[0]||rect(logo).top!==pinned[1])issues.push('controls moved')
    return issues
   })
   assert.deepEqual(issues,[],width+' x '+height+' '+issues.join(', '))
  }
  await p.setViewportSize({width:390,height:760})
  await frames()
  for(const count of [2,30]){
   await populate(count)
   await p.locator('#logo').dblclick({delay:50})
   assert.equal(await p.evaluate(()=>window.listening),true)
   await p.locator('#mic').tap()
   assert.equal(await p.evaluate(()=>window.listening),false)
  }
  await p.evaluate(()=>{$('list').scrollTop=0})
  await p.locator('#new [name=pay]').fill('12')
  await p.locator('#new [name=time]').fill('30')
  await p.getByRole('button',{name:'Enter Data',exact:true}).tap()
  await frames()
  const atEnd=()=>p.evaluate(()=>Math.abs($('list').scrollHeight-$('list').clientHeight-$('list').scrollTop)<=1)
  assert.equal(await atEnd(),true)
  assert.equal(await p.locator('article:last-child .amount').innerText(),'$24.00/hr')
  await p.setViewportSize({width:390,height:520})
  await frames()
  assert.equal(await atEnd(),true,'keep the newest dash in view on resize')
  await p.evaluate(()=>{$('list').scrollTop=0})
  await frames()
  await p.setViewportSize({width:390,height:600})
  await frames()
  assert.equal(await p.evaluate(()=>$('list').scrollTop),0,'preserve scroll position while reading')
  await p.evaluate(()=>setExtra(rows[0],null,100))
  assert.equal(await atEnd(),true)
  assert.deepEqual(errors,[])
  console.log('Themes, stored choices, logo switch, voice button and pinned scrolling passed')
 }finally{await browser.close()}
})()
