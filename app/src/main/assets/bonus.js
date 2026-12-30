// A late offer increase is separate from an already-included peak-pay breakdown.
// Saved c always includes this increase, so every totals path uses the same amount.
const currentForm=()=>$('new').querySelector('form')
function bonusButton(row,entry,name){
 const b=document.createElement('button')
 b.className='bonus'
 b.title='Extra bonus'
 b.type='button'
 b.innerHTML='<span aria-hidden="true"></span>'
 const amount=row?.extra??Number(entry?.dataset.extra||0)
 b.setAttribute('aria-label','Bonus for '+name+(amount?' · '+money(amount):''))
 b.classList.toggle('applied',!!amount)
 b.classList.toggle('pending',row?.pendingBonus!=null||entry?.dataset.pendingBonus!=null)
 b.onclick=()=>bonusDialog(row,entry,name)
 return b
}
function setExtra(row,entry,value){
 if(row){
  if(!rows.includes(row))return false
  row.c+=value-(row.extra||0)
  row.extra=value
  delete row.pendingBonus
  // Keep any other open editors and unsaved changes intact.
  const article=$('list').children[rows.indexOf(row)]
  const edit=article.querySelector('form')
  if(edit){
   edit.dataset.extra=value
   edit.elements.pay.dispatchEvent(new Event('input',{bubbles:true}))
  }
  const rate=article.querySelector('.rate')
  rate.querySelector('.amount').textContent=dashRate(row)
  rate.style.color=colorFor(netPay(row),elapsed(row))
  article.querySelector('.bonus').replaceWith(bonusButton(row,null,row.name))
  localStorage.rows=JSON.stringify(rows)
  newest()
 }else{
  entry.dataset.extra=value
  delete entry.dataset.pendingBonus
  entry.querySelector('.bonus').replaceWith(bonusButton(null,entry,entry.elements.dashName.value||nameFor(rows.length)))
  entry.elements.pay.dispatchEvent(new Event('input',{bubbles:true}))
 }
 return true
}
function bonusDialog(row,entry,name){
 const amount=row?.pendingBonus??entry?.dataset.pendingBonus??row?.extra??entry?.dataset.extra
 show('<h2>Bonus · '+esc(name)+'</h2><form id="extraForm"><label>Extra bonus ($)<input required inputmode="decimal" placeholder="0.00"></label>'+
  '<p>Enter the increase above the original offer. This replaces the previous extra bonus. Use 0 to remove it.</p><button class="primary">Enter</button></form>')
 const f=$('extraForm'),input=f.querySelector('input')
 if(amount!=null)input.value=(Number(amount)/100).toFixed(2)
 input.focus()
 input.select()
 f.onsubmit=e=>{
  e.preventDefault()
  const value=cents(input.value)
  if(valid(input,Number.isFinite(value),'Enter a bonus such as 2.50.')){
   setExtra(row,entry,value)
   dismiss()
  }
 }
}
