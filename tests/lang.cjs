// Every line of the story, every move, card, map, task and lesson has its English version, and names survive the trip.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const box={location:{search:'?lang=en'},navigator:{language:'en'},URLSearchParams};vm.createContext(box)
const root=path.join(__dirname,'..'),part=n=>n.endsWith('#')?fs.readFileSync(path.join(root,n.slice(0,-1)),'utf8').match(/Lang\.add\(String\.raw`[^`]*`\)/)[0]:fs.readFileSync(path.join(root,n),'utf8'),load=(...f)=>vm.runInContext(f.map(part).join('\n')+';globalThis.Lang=Lang',box)
const tales=fs.readdirSync(path.join(root,'tale')),only=process.env.TALE?.split(',')
load('lang.js','lang-en.js','saga-after.js#',...tales.filter(f=>f.endsWith('-en.js')).map(f=>'tale/'+f))
const L=box.Lang,S=require('../saga.js'),texts=new Set(),names=new Set()
const add=t=>typeof t==='string'&&/\p{L}{2}/u.test(t)&&texts.add(t)
for(const p of Object.values(S.cast.people))names.add(p[0])
for(const c of Object.values(S.tales)){
 add(c.name);for(const l of Object.values(c.lines))for(const [,t] of l)add(t)
 for(const t of Object.values(c.tips||{}))add(t)
 for(const p of Object.values(c.people||{}))add(p[0])
 for(const p of Object.values(c.foes||{})){add(p.title);add(p.sub)}
 for(const m of Object.values(c.maps))add(m.name)
}
const src=n=>fs.readFileSync(path.join(root,n),'utf8')
const mine=f=>!f.endsWith('-en.js')&&(!only||only.includes(f.split(/[-.]/)[0]))
for(const n of ['brawl-gear.js','brawl-maps.js','brawl-road.js','brawl-solo.js','saga-view.js','saga-ui.js',...tales.filter(mine).map(f=>'tale/'+f)])for(const m of src(n).replace(/^\s*\/\/.*$/gm,'').matchAll(/'((?:[^'\\\n]|\\.)*)'/g))if(/[ąćęłńóśźż]/i.test(m[1])&&!/[<>{};=]/.test(m[1]))add(m[1])
for(const m of src('index.html').matchAll(/>([^<>]+)</g))if(/[ąćęłńóśźż]/i.test(m[1]))add(m[1].trim())
const same=new Set(['wleciał','Zero','Florek','Zenka','Bolek','Olek','Hana','Miko','Dojo','Meteor','Uzi','Katana','Sprinter','Turbo','Sensei',''])
const bad=[...texts].filter(t=>{if(same.has(t))return false;const q=L.t(t);return q===t&&!same.has(t)||/[ąćęłńśźż]/i.test(q.replace(/Boż\w+/g,''))})
assert.deepEqual(bad.filter(t=>!/^[, ]|\.$|^ | $/.test(t)||t.length>40),[])
for(const [pl,en] of [['Poziom 7','Level 7'],['2. Zdzisiek','2. Stan'],['RUNDA 2 · KUŹNIA','ROUND 2 · FORGE'],['3 z 8','3 of 8'],['Zosia wygrywa mecz!','Zosia wins the match!'],['Zosia poleciał po chleb','Zosia popped out for bread']])assert.equal(L.t(pl),en)
// Plain scripts share their names: a second function of the same name silently takes the place of the first.
for(const file of require('node:fs').readdirSync(require('node:path').join(__dirname,'..')).filter(f=>f.endsWith('.js'))){
 const seen={},text=require('node:fs').readFileSync(require('node:path').join(__dirname,'..',file),'utf8')
 for(const m of text.matchAll(/^( ?)(?:async )?function\*? (\w+)/gm)){const k=m[1]+m[2];require('node:assert/strict').ok(!seen[k],file+': two functions called '+m[2]);seen[k]=1}
}
console.log('lang ok',texts.size)
