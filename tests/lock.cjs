// How long one person can keep another from playing. Attack and dodge are pressed in many rhythms, then searched at random.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),A=require('../brawl-maps.js'),{LEFT,RIGHT,UP,DOWN,JUMP,HIT,HEAVY,GUARD,THROW}=B.bits
const LIMIT=450,dojo=A.maps.findIndex(m=>m.name==='Dojo')
// The victim does nothing. A free moment is ten ticks in a row in which a press would have worked; lying down has one, for the roll.
function locked(play,gap=50,ticks=900){
 const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'duel',goal:9,seed:5,arena:dojo})
 s.phase='fight';s.drop=1e9;s.players.forEach((p,i)=>Object.assign(p,{x:560+i*gap,y:600,gun:null}));for(let i=0;i<6;i++)B.step(s,{})
 const [p,o]=s.players;let from=0,free=0,most=0,cost=0,hp=o.hp
 for(let t=1;t<ticks&&s.phase==='fight';t++){
  B.step(s,{0:{b:play(t,p,o),a:null},1:{b:0}});if(s.scene)break
  const busy=o.stun>0||o.down>33||o.down>0&&o.down<17||o.held>=0||s.freeze>0
  if(busy){if(!from){from=t;hp=o.hp}free=0;if(t-from>most){most=t-from;cost=hp-o.hp}}else if(++free>9){from=0}
 }
 return {most,cost}
}
const near=(p,o,d)=>Math.abs(o.x-p.x)>d?o.x>p.x?RIGHT:LEFT:0
let worst={most:0}
const keep=(r,name)=>{if(r.most>worst.most)worst={...r,name}}
for(const hit of [HIT,HEAVY])for(let j=6;j<14;j++)for(let g=6;g<14;g++)for(const gap of [50,58])keep(locked((t,p,o)=>near(p,o,62)|(t%j<2?hit:0)|(t%g<2?GUARD:0),gap),`${hit===HIT?'atak':'mocny'} co ${j}, unik co ${g}`)
// Short random phrases, repeated.
let seed=7;const rnd=n=>(seed=Math.imul(seed,1664525)+1013904223>>>0)%n,words=[HIT,HEAVY,GUARD,JUMP,THROW,DOWN|HIT,DOWN|HEAVY,HEAVY|LEFT,0]
for(let i=0;i<(+process.argv[2]||1500);i++){const n=2+rnd(5),q=Array.from({length:n},()=>words[rnd(9)]),beat=6+rnd(9);keep(locked((t,p,o)=>near(p,o,60)|(t%beat<2?q[(t/beat|0)%n]:0),50,600),q.join(' ')+' co '+beat)}
console.log(`Najdłużej bez kontroli: ${(worst.most/60).toFixed(1)} s za ${Math.round(worst.cost)} HP (${worst.name})`)
assert.ok(worst.most<=LIMIT,'nobody is kept from playing for more than '+LIMIT/60+' s')
console.log('Kontrola OK')
