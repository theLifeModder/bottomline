const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const dir='app/src/main/assets/'
const sources=['command.js','help-tree.js',...fs.readdirSync(dir).filter(f=>f.startsWith('book-'))]
const book=vm.runInNewContext(sources.map(n=>fs.readFileSync(dir+n,'utf8')).join('\n')+'\nHelpBook')
const leaves=book.topics.filter(t=>!t.children.length)
assert.ok(leaves.length>=200)
for(const t of book.topics){
 const keys=[t.title,...t.aliases]
 assert.ok(keys.length>=6&&keys.length<=11,t.title)
 assert.equal(new Set(keys.map(book.key)).size,keys.length,t.title)
 for(const k of keys)assert.equal(book.lookup(k),t,k)
 assert.ok(t.short.split(/[.!?](?: |$)/).filter(Boolean).length<=3,t.title)
 assert.ok(book.explain(t).length>t.short.length+50,t.title)
}
console.log(leaves.length+' leaves, '+book.topics.length+' topics, '+book.topics.reduce((t,n)=>t+n.aliases.length,0)+' aliases')
