// These entries describe the visible settings order. Functions read the current
// values at response time so speech never replays a stale settings snapshot.
const settingsMenu=[
 ['Account preferences',()=>user()?'Theme preference, '+user().preferences['ui-preference']:'Sign in to read an account theme.',preferences],
 ['Success limits',()=>['Successful dash','Daily','Weekly'].map((label,i)=>label+' limit, '+stylePrefs[['dash','daily','weekly'][i]]+' dollars per hour.').join(' '),limits],
 ['Result display',()=> 'Successful color '+stylePrefs.good+'. Below target color '+stylePrefs.bad+'. Font '+stylePrefs.family+'. Weight '+stylePrefs.weight+'. Text size '+stylePrefs.size+' pixels.',appearance],
 ['Hands-free mode',()=> 'Listen on opening, '+(stylePrefs.automatic??!!stylePrefs.keyword?'on':'off')+
  '. Bring forward on navigate, '+(stylePrefs.foreground===false?'off':'on')+'. Silence '+silenceMs()/1000+
  ' seconds. Prompt volume '+stylePrefs.volume+' percent. Command phrases. '+triggers().map(([k,v])=>k+' for '+v).join('. ')+'.',voiceOptions],
 ['Change theme',()=> 'Current theme, '+themeLabel(localStorage.theme)+'. Available themes. '+Object.keys(themes).map(themeLabel).join('. ')+'.',changeTheme]
]
const spokenLabel=s=>Spoken.normalize(s).replace(/-/g,' ').replace(/\bhandsfree\b/,'hands free').replace(/\bsub menu\b/,'submenu')
function readSettings(query){
 const s=spokenLabel(query)
 if(/^(set|adjust)( |$)/.test(s))return speak('Settings '+s.split(' ')[0]+' is reserved. Use Bottomline navigate settings to make changes by hand.')
 const again=message=>converse(message,readSettings,5000)
 if(s==='read menu all')return again(settingsMenu.map(([title])=>'Sub menu '+title+'.').join(' ')+' Hold to drag, '+Number(localStorage.hold||750)/1000+' seconds.')
 const sub=s.match(/^read submenu (.+)$/)
 if(sub){
  const name=sub[1].replace(/^hands free$/,'hands free mode')
  const index=['one','two','three','four','five'].indexOf(name)
  const entry=settingsMenu.find(([title],i)=>spokenLabel(title)===name||i===index||String(i+1)===name)
  if(entry)return again(entry[0]+'. '+entry[1]())
  return again('Choose account preferences, success limits, result display, hands free mode or change theme. Say read sub menu and its name.')
 }
 again('To hear settings, say read menu all. For a section, say read sub menu success limits.')
}
function navigateVoice(destination){
 const target=spokenLabel(destination)
 const goHome=()=>{while(dismiss()){}}
 const goToDraft=()=>{
  goHome()
  currentForm().scrollIntoView({block:'center'})
 }
 const showGroup=i=>{
  goToDraft()
  const f=currentForm()
  f.querySelector('.name-field').hidden=false
  f.querySelector('.name-toggle').hidden=true
  f.querySelector('.trip').hidden=false
  const section=f.querySelectorAll('details')[i]
  if(section){section.open=true;section.scrollIntoView({block:'start'})}
 }
 const pages=[
  ['home|main|main view|main screen|calculator|dash calculator',()=>{goHome();scrollTo(0,0)}],
  ['new dash|entry|new entry',goToDraft],
  ['dash details|details|customer',()=>showGroup(-1)],
  ['vehicle and locations|locations',()=>showGroup(0)],
  ['acceptance pickup and delivery|times|timeline',()=>showGroup(1)],
  ['store and order|order',()=>showGroup(2)],
  ['pay breakdown',()=>showGroup(3)],
  ['gas|gas cost',()=>{goHome();gasDialog(currentForm())}],
  ['route|routes|maps|mileage|miles driven|mileage and gas',()=>{goHome();routeDialog(currentForm())}],
  ['bonus',()=>{goHome();currentForm().querySelector('.bonus').click()}],
  ['more|menu|three dots|more menu',menu],
  ['settings|preferences',settings],
  ...settingsMenu.map(([title,,open])=>[spokenLabel(title),open]),
  ['hands free|voice settings|microphone',voiceOptions],
  ['instructions|help|full instructions',()=>help()],
  ['quick start',()=>help(true)],
  ['daily totals|run daily totals|rerun daily totals|totals',()=>totals(rows)],
  ['subset|subset totals|run totals for subset',subset],
  ['long running totals|long term totals',longTotals],
  ['weekly totals|this week',()=>{longTotals();$('week').click()}],
  ['all time|all time totals',()=>{longTotals();$('all').click()}],
  ['archive|view archive|history',viewHistory],
  ['clear day',clearDay],
  ['custom theme|themes|set custom theme',()=>{menu();themeButtons(true)}],
  ['vehicles|cars',vehicles],
  ['add vehicle',vehicleForm],
  ['add app data to dash|import|import dash',importDash],
  ['login|log in|sign in',()=>auth(false)],
  ['sign up|signup',()=>auth(true)],
  ['reset password',resetPassword]
 ]
 let open=pages.find(([aliases])=>aliases.split('|').includes(target))?.[1]
 if(!open&&target){
  const numbered=numericWords(target).match(/^dash (?:number )?(\d+)$/)
  const index=numbered?Number(numbered[1])-1:rows.findIndex(r=>spokenLabel(r.name)===target)
  if(rows[index])open=()=>{
   goHome()
   const article=$('list').children[index]
   if(!article.querySelector('form'))article.querySelector('.rate').click()
   article.scrollIntoView({block:'start'})
  }
  const named=target.replace(/^(?:instructions|help) (?:for )?/,'')
  const subject=HelpBook.lookup(named)
  if(!open&&subject)open=()=>{
   help()
   $('guideSearch').value=subject.title
   $('guideSearch').oninput()
   $('topics').scrollIntoView({block:'start'})
  }
  const chapter=chapters.findIndex(([title])=>spokenLabel(title)===target)
  if(!open&&chapter>=0)open=()=>{
   help()
   const el=$('guide').children[chapter]
   el.open=true
   el.scrollIntoView()
  }
 }
 if(!open)return speak('Say Bottomline navigate to a screen, such as settings, vehicles, daily totals or dash one.')
 if(stylePrefs.foreground!==false)window.Device?.foreground?.()
 if([preferences,resetPassword,importDash,vehicleForm].includes(open)&&!user())return speak('This tool requires an account set up or login to function.')
 if(user()&&['login','log in','sign in','sign up','signup'].includes(target))return speak('Log out first to change accounts.')
 if($('fuelDialog').open)closeFuel()
 open()
}
