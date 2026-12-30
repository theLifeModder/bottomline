// Keys survive restarts and profile changes. Display names can evolve separately.
const themes={
 light:             ['#fffdfc','#161414','#f3f1f0','#dc0a03','#fff','#615a59','day','Sunday Drive'],
 dark:              ['#100f10','#ffffff','#252124','#fc1e11','#fff','#ccc4c4','night','Midnight Diner'],
 'Victory Lap':     ['#0e0c0d','#ffffff','#241a1a','#ff1e08','#fff','#d7c4c4','racing'],
 'Sunday Paper':    ['#fafafa','#111112','#ececed','#252525','#fff','#555558','paper'],
 'Arcade Nights':   ['#00151c','#edfdff','#052834','#09e5f6','#001419','#a6d7de','arcade'],
 'Moonlit Pass':    ['#031439','#ffffff','#09234f','#1264f7','#fff','#adcaff','pass'],
 'Peach Skies':     ['#fff0ec','#290813','#ffd8df','#da0741','#fff','#792a41','shore'],
 'Velvet Crown':    ['#1d0127','#fff5ff','#380a43','#af0be1','#fff','#e3bee9','velvet'],
 'Midnight Run':    ['#071629','#ecf6ff','#132c49','#6ed5ff','#062235','#acc8e4'],
 'Plum Rush':       ['#21132e','#fff5ff','#39214b','#ee93fa','#321539','#ddbcdf'],
 Evergreen:         ['#061e1c','#edfff9','#133933','#47ebbd','#082721','#acd5c7'],
 'Golden Hour':     ['#fff7df','#39240b','#ffe9b9','#ffb429','#352107','#79532b'],
 'Cherry Soda':     ['#fff6fa','#41112b','#ffdeed','#b90955','#fff','#78405b']
}
function themeLabel(name){
 const nickname=themes[name]?.[7]
 return nickname?nickname+' · '+(name==='light'?'Light':'Dark'):name
}
function applyTheme(name){
 if(!Object.hasOwn(themes,name))name='light'
 const palette=themes[name]
 localStorage.theme=name
 const body=document.body
 ;['bg','ink','surface','accent','key','muted'].forEach((k,i)=>body.style.setProperty('--'+k,palette[i]))
 body.dataset.skin=palette[6]||'classic'
 body.classList.toggle('scenic',['arcade','pass','shore','velvet'].includes(body.dataset.skin))
 body.style.colorScheme=['light','Sunday Paper','Peach Skies','Golden Hour','Cherry Soda'].includes(name)?'light':'dark'
 const status={day:'#a60904',night:'#130707',racing:'#800700',paper:'#eeeeee',arcade:'#00111a',
  pass:'#020d27',shore:'#b02380',velvet:'#240032'}
 const light=body.style.colorScheme==='light'
 window.Device?.bars(status[body.dataset.skin]||palette[0],body.dataset.skin==='paper'||(body.dataset.skin==='classic'&&light),palette[0],light)
}
function themeOption(name,short=false){
 const [bg,,,accent,,,skin]=themes[name]
 const label=short&&themes[name][7]?name[0].toUpperCase()+name.slice(1):themeLabel(name)
 const color=skin==='pass'?'#0765ff':skin==='night'?'#87130f':accent
 return '<button class="theme-option" data-palette="'+esc(name)+'" aria-pressed="'+(localStorage.theme===name)+'">'+
  '<span aria-hidden="true" class="swatch" style="--swatch:'+color+';--base:'+bg+'"></span>'+esc(label)+'</button>'
}
function themeButtons(open,full=false){
 const names=Object.keys(themes)
 if(full){
  $('palette').innerHTML=names.slice(0,8).map(n=>themeOption(n)).join('')+
   '<h3>Classic palettes</h3>'+names.slice(8).map(n=>themeOption(n)).join('')
 }else{
  $('palette').innerHTML='<div class="modes">'+names.slice(0,2).map(n=>themeOption(n,true)).join('')+'</div>'+
   '<button aria-expanded="'+open+'" onclick="themeButtons('+!open+')">Set custom theme ▾</button>'+
   '<div id="themes" '+(open?'':'hidden')+'>'+names.slice(2).map(n=>themeOption(n)).join('')+'</div>'
 }
 const palette=$('palette')
 function highlight(){
  palette.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===localStorage.theme)))
  palette.querySelector('.modes')?.classList.toggle('dim',names.indexOf(localStorage.theme)>1)
 }
 highlight()
 palette.querySelectorAll('[data-palette]').forEach(b=>b.onclick=()=>{
  applyTheme(b.dataset.palette)
  highlight()
 })
}
function changeTheme(){
 show('<h2 class="chooser"><button aria-label="Back to settings" onclick="settings()">←</button>Change theme</h2><section id="palette"></section>')
 themeButtons(true,true)
}
