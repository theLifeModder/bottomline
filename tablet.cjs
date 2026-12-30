const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const p=await browser.newPage({viewport:{width:800,height:1280},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(10000)
  p.setDefaultNavigationTimeout(30000)
  const assets=path.join(__dirname,'app/src/main/assets')
  await p.route('http://localhost/**',r=>r.fulfill({path:path.join(assets,path.basename(new URL(r.request().url()).pathname)||'index.html')}))
  await p.goto('http://localhost/')
  await p.getByText('Got it!',{exact:true}).tap()
  const shots=process.env.SHOTS
  if(shots)fs.mkdirSync(shots,{recursive:true})
  const snap=async name=>{if(shots)await p.screenshot({path:path.join(shots,name+'.png')})}
  async function fits(label){
   const issues=await p.evaluate(()=>{
    const problems=[]
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('page overflow')
    for(const d of document.querySelectorAll('dialog[open]')){
     if(d.scrollWidth>d.clientWidth+1||d.offsetHeight>innerHeight)problems.push('dialog overflow')
    }
    for(const el of document.querySelectorAll('input,button,select,textarea,summary')){
     const r=el.getBoundingClientRect()
     if(!r.width||!r.height)continue
     if(r.left< -1||r.right>innerWidth+1)problems.push('clipped '+el.outerHTML.slice(0,80))
     if(innerWidth>=600&&el.matches('.entry button,.fuel-row button,.entry input')&&r.height<44)problems.push('small touch area')
    }
    const fields=[...document.querySelectorAll('#new .fuel-row>*')].map(x=>x.getBoundingClientRect())
    if(fields.some((r,i)=>i&&fields[i-1].right>r.left+1))problems.push('mileage overlap')
    return problems
   })
   assert.deepEqual(issues,[],label)
  }
  const draft=p.locator('#new')
  await snap('portrait-empty')
  await draft.locator('.name-toggle').tap()
  await draft.locator('.rename').fill('Downtown lunch')
  await draft.locator('[name=time]').fill('30')
  await draft.locator('[name=pay]').fill('18')
  await draft.locator('[name=miles]').fill('10')
  await draft.locator('.cost').tap()
  await fits('confirm')
  await p.getByText('No thanks',{exact:true}).tap()
  await draft.locator('.calc').tap()
  await snap('fuel')
  for(const [width,height] of [[600,960],[800,1280],[1280,800],[1024,420],[512,768],[320,480]]){
   await p.setViewportSize({width,height})
   await fits('calculator '+width)
  }
  await p.locator('#cancelRoute').tap()
  await p.setViewportSize({width:1280,height:800})
  await draft.locator('button[type=submit]').tap()
  assert.equal(await p.textContent('.rate'),'Downtown lunch: $36.00/hr')
  await snap('landscape')
  await p.locator('.rate').tap()
  const article=p.locator('article')
  await article.getByText('Acceptance, pickup & delivery',{exact:true}).tap()
  await article.locator('[name=accepted]').fill('2026-12-29T09:00')
  await article.locator('[name=customer]').fill('Test')
  await p.evaluate(()=>window.scrollTo(0,0))
  await snap('editor')
  await article.locator('[name=accepted]').scrollIntoViewIfNeeded()
  await snap('timeline')
  for(const [width,height] of [[800,1280],[600,960],[1366,1024],[1024,380],[480,640],[320,520]]){
   await p.setViewportSize({width,height})
   await fits('expanded '+width)
   assert.equal(await article.locator('[name=customer]').inputValue(),'Test')
   assert.equal(await article.locator('[name=miles]').inputValue(),'10')
  }
  await snap('phone-editor')
  await p.setViewportSize({width:1024,height:380})
  await article.getByText('Save',{exact:true}).tap()
  await p.setViewportSize({width:800,height:1200})
  await p.getByRole('button',{name:'More',exact:true}).tap()
  await p.getByText('Set custom theme ▾').tap()
  await p.locator('[data-palette=light]').tap()
  await p.getByText('Close',{exact:true}).tap()
  await fits('light mode')
  await snap('light')
  assert.deepEqual(errors,[])
  console.log('Tablet and compact layout tests passed')
 }finally{await browser.close()}
})()