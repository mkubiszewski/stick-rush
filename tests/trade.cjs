// One exchange within reach: both sides choose at the same moment. Nothing may be the right answer to everything.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),A=require('../brawl-maps.js')
const {LEFT,RIGHT,DOWN,JUMP,HIT,HEAVY,GUARD,THROW}=B.bits
const press=(q,gap=9)=>t=>t%gap<3&&q[t/gap|0]||0
const toward=f=>f>0?RIGHT:LEFT,away=f=>f>0?LEFT:RIGHT
const options={
 jabs:press([HIT,HIT,HIT]),spin:press([HIT,HIT,HEAVY]),upper:press([HIT,HEAVY,HIT],10),axe:press([HIT,HEAVY,HEAVY],10),body:press([DOWN|HIT,HEAVY],10),
 launch:press([HEAVY]),sweep:press([DOWN|HEAVY,HEAVY],12),back:(t,f)=>t<3?HEAVY|away(f):0,
 slam:(t,f)=>t<3?JUMP|toward(f):t>8&&t<11?HEAVY:0,airjab:t=>t<3?JUMP:t>5&&t<8||t>14&&t<17?HIT:0,
 grab:press([THROW]),block:t=>t<40?GUARD:0,dodge:(t,f)=>t<2?GUARD|toward(f):t>10&&t<13?HIT:0,leave:(t,f)=>t<2?GUARD|away(f):0,wait:()=>0
}
function meet(a,b,gap){
 const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'duel',goal:9,seed:5+gap,arena:A.maps.findIndex(m=>m.name==='Dojo')})
 s.phase='fight';s.drop=1e9;s.players.forEach((p,i)=>Object.assign(p,{x:611+i*gap,y:600,gun:null,f:i?-1:1}));for(let i=0;i<6;i++)B.step(s,{})
 const [p,o]=s.players,was=[p.hp,o.hp]
 for(let t=0;t<110;t++){const f=o.x>p.x?1:-1;B.step(s,{0:{b:a(t,f),a:null},1:{b:b(t,-f),a:null}})}
 return was[1]-o.hp-was[0]+p.hp
}
const gain=(a,b)=>[50,54,58,62].reduce((n,g)=>n+meet(options[a],options[b],g)-meet(options[b],options[a],g),0)/8
const names=Object.keys(options),table=Object.fromEntries(names.map(a=>[a,Object.fromEntries(names.map(b=>[b,Math.round(gain(a,b))]))]))
if(process.argv[2])console.table(table)
for(const a of names)assert.ok(names.some(b=>table[a][b]<-5),a+' has an answer')
// The triangle everybody knows: a quick blow stops hands reaching out, hands go through a block, a block holds a blow.
assert.ok(table.grab.jabs<-5,'a jab stops a grab: '+table.grab.jabs)
assert.ok(table.grab.block>5,'a grab opens a block')
assert.ok(table.grab.airjab<=0,'a jump leaves the hands empty: '+table.grab.airjab)
assert.ok(table.jabs.block<=2,'a block holds blows')
console.log('Wymiana OK')
