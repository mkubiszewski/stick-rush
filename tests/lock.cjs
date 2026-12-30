// How long one person can keep another from playing. Attack and dodge are pressed in many rhythms, then searched at random.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),A=require('../brawl-maps.js'),{LEFT,RIGHT,UP,DOWN,JUMP,HIT,HEAVY,GUARD,THROW}=B.bits
const LIMIT=192,dojo=A.maps.findIndex(m=>m.name==='Dojo')
const still=()=>0
// `vic` is what the victim presses. A free moment is one in which a press works: lying down has one for the roll, hanging in the air one for the jump.
function locked(play,gap=50,ticks=900,vic=still,x0=560){
 const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'duel',goal:9,seed:5,arena:dojo})
 s.phase='fight';s.drop=1e9;s.players.forEach((p,i)=>Object.assign(p,{x:x0+i*gap,y:600,gun:null}));for(let i=0;i<6;i++)B.step(s,{})
 const [p,o]=s.players;const need=vic===still?9:0;let from=0,free=0,most=0,cost=0,hp=o.hp
 for(let t=1;t<ticks&&s.phase==='fight';t++){
  B.step(s,{0:{b:play(t,p,o),a:null},1:{b:vic(t,o,p),a:null}});if(s.phase!=='fight')break
  const out=o.ground<0&&o.calm>20&&!o.stick&&o.held<0,busy=!out&&o.stun>0||o.down>33||o.down>0&&o.down<17||o.held>=0||s.freeze>0
  if(busy){if(!from){from=t;hp=o.hp}free=0;if(t-from>most){most=t-from;cost=hp-o.hp}}else if(++free>need){from=0}
 }
 return {most,cost}
}
const near=(p,o,d)=>Math.abs(o.x-p.x)>d?o.x>p.x?RIGHT:LEFT:0
const people={still,guard:t=>t%14<9?GUARD:0,dodge:(t,o,p)=>t%6<3?GUARD|(o.x>p.x?RIGHT:LEFT):0,jump:(t,o,p)=>(t%8<4?JUMP:0)|(o.x>p.x?RIGHT:LEFT)}
const plays=[]
for(const hit of [HIT,HEAVY])for(let j=6;j<14;j++)for(let g=6;g<14;g++)plays.push([`${hit===HIT?'atak':'mocny'} co ${j}, unik co ${g}`,(t,p,o)=>near(p,o,62)|(t%j<2?hit:0)|(t%g<2?GUARD:0)])
// Short random phrases, repeated.
let seed=7;const rnd=n=>(seed=Math.imul(seed,1664525)+1013904223>>>0)%n,words=[HIT,HEAVY,GUARD,JUMP,THROW,DOWN|HIT,DOWN|HEAVY,HEAVY|LEFT,0]
for(let i=0;i<(+process.argv[2]||500);i++){const n=2+rnd(5),q=Array.from({length:n},()=>words[rnd(9)]),beat=6+rnd(9);plays.push([q.join(' ')+' co '+beat,(t,p,o)=>near(p,o,60)|(t%beat<2?q[(t/beat|0)%n]:0)])}
for(const [who,vic] of Object.entries(people))for(const x0 of [560,1150]){
 let worst={most:0};for(const [name,play] of plays){const r=locked(play,50,600,vic,x0);if(r.most>worst.most)worst={...r,name}}
 console.log(`${who} ${x0<600?'środek':'ściana'}: najdłużej bez wyjścia ${(worst.most/60).toFixed(1)} s za ${Math.round(worst.cost)} HP (${worst.name})`)
 // Whoever does nothing at all may lie longer; whoever presses gets a moment in time.
 assert.ok(worst.most<=(vic===still?300:LIMIT),who+' is kept from playing for more than '+LIMIT/60+' s')
}
// The full bar buys a way out in the middle of a beating, and only then.
{
 const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'duel',goal:9,seed:5,arena:dojo});s.phase='fight';s.drop=1e9;s.players.forEach((p,i)=>Object.assign(p,{x:560+i*50,y:600}));for(let i=0;i<6;i++)B.step(s,{})
 const [p,o]=s.players,go=(a,b,n=1)=>{for(let i=0;i<n;i++)B.step(s,{0:{b:a,a:null},1:{b,a:null}})}
 o.rage=50;go(HEAVY,0,2);go(0,0,24);assert.ok(o.stun);go(0,B.bits.FURY,2);go(0,0,14);assert.ok(o.stun>0,'no bar, no way out')
 o.rage=100;o.furyBuf=0;go(0,B.bits.FURY,2);go(0,0,14);assert.equal(o.stun,0,'the full bar sets free');assert.ok(o.rage<60&&Math.abs(o.x-p.x)>70)
}
console.log('Kontrola OK')
