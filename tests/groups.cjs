// Groups of the campaign against four kinds of people, on every difficulty. The easy way forgives anybody, the usual one asks for the
// basics, the hard one for defence, distance and strings. The people are the same as in players.cjs; here they also see the raised hand.
const assert=require('node:assert/strict'),B=require('../brawl.js'),S=require('../saga.js'),{people}=require('./players.cjs')
const {GUARD}=B.bits,runs=+(process.argv[2]||40)
const places={start:'ch2',later:'ch6'}
for(const [k,near] of Object.entries(places))S.add({id:'proba-'+k,near,name:'proba',first:'a',maps:{m:{sky:'town',w:1280,name:'',solids:[[0,600,1280,120,0]],hooks:[]}},beats:{a:{map:'m',at:640,run(){}}}})
const road=['trzej','mieszani','strzelcy','ciezki','elita']
const groups={trzej:['zbir','zbir','zbir'],mieszani:['zbir','noz','tarcza'],strzelcy:['luk','zbir','luk'],ciezki:['osil','zbir','zbir'],elita:['elita','ninja','luk']}
const sharp={able:.5,expert:.8}
// All five groups one after another with a single bar of health, as between two checkpoints on a bad day.
// Who has fought a group before does not stay in the middle: out through the thinner side, one enemy at a time in front.
function crowd(q,live,k,b){
 if(q.act||q.stun||q.ground<0||q.dashCd)return b
 const near=live.filter(o=>Math.abs(o.x-q.x)<190),l=near.filter(o=>o.x<q.x).length,r=near.length-l;if(!l||!r||Math.random()>k*.25)return b
 return GUARD|(l<r?B.bits.LEFT:B.bits.RIGHT)
}
function walk(who,grade,place,seed){
 const w={...S.fresh(),at:'proba-'+place},s=B.create({roster:[{name:'g'}],mode:'saga',seed,world:w,grade}),t=S.t(s);for(let i=0;i<200&&s.phase!=='fight';i++)B.step(s,{})
 t.lock(120,1160);const m={},p=()=>s.players[0],left=[];let up=0
 for(const k of road){
  const foes=t.wave(groups[k])
  for(let i=0;;i++){
   const q=p();if(!q||q.hp<=0||q.dead||s.saga.veil||i>60*90)return {n:left.length,left}
   const live=foes.filter(o=>!o.dead&&o.hp>0).sort((a,b)=>Math.abs(a.x-q.x)-Math.abs(b.x-q.x));if(!live.length)break
   let b=people[who](s,q,live[0],m)
   // The raised hand is seen a quarter of a second before the blow, by those who look.
   if(!q.act&&!q.stun&&up<=0&&live.some(o=>o.warn===7&&Math.abs(o.x-q.x)<170)&&Math.random()<(sharp[who]||0))up=26
   // A knife in the air is seen by everybody who looks.
   if(sharp[who]&&!q.act&&!q.stun&&up<=0&&s.shots.some(h=>h.team===1&&(q.x-h.x)*h.vx>0&&Math.abs(q.x-h.x)<Math.abs(h.vx)*9&&Math.abs(q.x-h.x)>Math.abs(h.vx)*7)&&Math.random()<(sharp[who]))up=12
   // Nobody who looks begins a string while another hand is already up beside him.
   if(sharp[who]&&!q.act&&up<=0&&b&(B.bits.HIT|B.bits.HEAVY)&&live.some(o=>o.warn>0&&o.warn<18&&Math.abs(o.x-q.x)<150)&&Math.random()<sharp[who]){b=0;m.n=0}
   if(up-->0)b=GUARD
   else if(sharp[who])b=crowd(q,live,sharp[who],b)
   B.step(s,{0:{b}})
  }
  left.push(p().hp/p().max);t.g.haz=[]
 }
 return {n:5,left}
}
function table(grade,place){
 const out={}
 for(const who of ['first','masher','able','expert']){
  const r=Array.from({length:runs},(_,i)=>walk(who,grade,place,i+1)),at=k=>r.filter(q=>q.n>k).length/runs,mean=k=>{const l=r.filter(q=>q.n>k).map(q=>q.left[k]);return l.length?(l.reduce((a,b)=>a+b,0)/l.length*100).toFixed(0):'-'}
  out[who]=at(4);console.log(' '+who.padEnd(7),(at(4)*100).toFixed(0).padStart(3)+'% całość · '+road.map((k,i)=>`${k} ${(at(i)*100).toFixed(0)}% (${mean(i)})`).join(' · '))
 }
 return out
}
if(require.main===module)for(const place of Object.keys(places))for(const grade of (process.env.GRADE||'easy,normal,hard').split(',')){
 console.log(place,grade);const q=table(grade,place),say=`${place} ${grade} ${JSON.stringify(q)}`
 if(grade==='easy')assert.ok(Math.min(...Object.values(q))>=.95,'the easy way forgives anybody: '+say)
 else{assert.ok(q.expert>=(grade==='hard'&&place==='later'?.25:.9),'who knows the game gets through: '+say);if(place==='later')assert.ok(q.first<=(grade==='hard'?.05:.3),'attack alone is not enough: '+say)}
}

module.exports={walk,table}
