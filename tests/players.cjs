// Four kinds of people for the balance tests. Nobody here reads the rival's buttons or the present: the rival is seen `lag` ticks late.
// `sure` is how often the hands do what the head decided. None of them is tuned to a certain bot: they only follow what the school teaches.
const B=require('../brawl.js'),G=require('../brawl-gear.js')
const {LEFT,RIGHT,DOWN,JUMP,HIT,HEAVY,GUARD,THROW,FURY}=B.bits,R=Math.random
const to=(p,x)=>x>p.x?RIGHT:LEFT,back=(p,x)=>x>p.x?LEFT:RIGHT
const idle=()=>0
// Taps attack and only attack, walks up, never defends.
const first=(s,p,o)=>Math.abs(o.x-p.x)>70?to(p,o.x):s.tick%16<3?HIT:0
// Any button, all the time.
const masher=(s,p,o,m)=>{if(s.tick%8===0)m.b=[HIT,HEAVY,HIT,THROW,GUARD,JUMP][R()*6|0];return(Math.abs(o.x-p.x)>60?to(p,o.x):0)|(s.tick%8<3?m.b:0)}
const strings=[[HIT,HEAVY,HIT],[HIT,HIT,HEAVY],[DOWN|HIT,HEAVY],[HIT,HEAVY,HEAVY]]
const seen=o=>({x:o.x,y:o.y,vx:o.vx,k:o.act?.k,age:o.act?.age??0,hit:o.act?.hit,guard:o.guard,stun:o.stun,down:o.down,g:o.ground>=0})
// One tap: pressed for three ticks, then released.
const tap=(m,b,wait=9)=>{m.b=b;m.n=3;m.rest=wait;return b}
// Habits a player settles into: how often to step in, throw, jump in, pull with the scarf, which string to use.
const habits={space:100,step:.59,grab:.095,scarf:.154,jump:.011,mix:[1.9,3.5,.4,1.07],wait:.18,air:.3,dive:3,beat:4,after:8,burst:.5}
function person({lag,sure,parry,...own}){
 const h={...habits,...own},space=h.space,sum=h.mix.reduce((a,b)=>a+b,0)
 const string=()=>{let k=R()*sum;return strings[h.mix.findIndex(w=>(k-=w)<=0)]?.slice()||strings[0].slice()}
 // The answer to a blow which is on its way: a parry, or a step back when there is still time.
 function defend(s,p,e,m,d){
  const w=e.k&&G.moves[e.k],id=e.k&&s.tick-e.age-lag
  if(!w?.[3]||d>w[3]+48||e.age>w[1]||m.id!==undefined&&Math.abs(m.id-id)<3)return 0
  m.id=id;if(R()>parry)return 0
  // What has been seen is `lag` old, so the blow lands in `left` ticks. The window of a tap is the parry window.
  const left=w[0]-e.age-lag;if(left<-2)return 0
  m.guard=Math.max(1,left-5);m.up=8;return 1
 }
 function punish(p,e,d){
  const w=e.k&&G.moves[e.k];if(!w?.[3]||e.hit)return 0
  const open=w[2]-e.age-lag;return e.age+lag>w[1]&&open>7&&d<95
 }
 return (s,p,o,m)=>{
  (m.h??=[]).push(seen(o));const e=m.h.length>lag?m.h.shift():m.h[0],d=Math.abs(e.x-p.x),near=Math.abs(o.x-p.x)
  // Own state is felt at once.
  if(p.held>=0){if(m.held!==p.held){m.held=p.held;m.slip=R()<sure*.5?lag-3:99}return m.slip-->0?0:m.slip===-1?THROW:0}
  m.held=-1
  if(p.stun||p.down){m.q=null;m.n=0;m.guard=m.up=0;const out=p.stun&&B.escape(p);if(out===JUMP)return s.tick%5<2&&R()<sure*.4?JUMP:0;if(out===FURY&&p.woe>50&&p.hp<p.max*h.burst)return s.tick%6<2?FURY:0;return p.down&&p.down<30&&s.tick%6<2&&R()<sure?back(p,o.x):0}
  if(m.n>0){m.n--;return m.b}
  if(m.guard>0){if(--m.guard)return 0;m.up=6}
  if(m.up>0){m.up--;return GUARD}
  if(['leash','whirl'].includes(p.act?.k))return 0
  if(p.ripe&&near<115){return near>80?to(p,o.x):p.act?0:tap(m,HEAVY)}
  if(!p.act&&defend(s,p,e,m,d))return 0
  if(m.rest-->0&&!p.act)return m.hold||0
  if(p.rage>=100&&near<120&&(e.stun>8||punish(p,e,d))&&R()<.5)return tap(m,FURY,20)
  // A string goes on while it lands. A blocked or missed one is stopped.
  if(m.q?.length&&(p.act?.hit||p.link&&!p.act)&&m.rest<=0){const b=m.q.shift();return R()<sure?tap(m,b,6):0}
  // Launched: after them, two blows in the air and one down.
  const fly=o.stun>6&&o.ground<0&&d<330
  if(fly&&!p.act?.age<9&&m.rest<=0&&p.act?.hit!==false&&R()<sure*h.air){if(near>70&&(p.chain.runs||0)<2&&p.chain.ttl)return tap(m,GUARD,h.after);if(p.ground<0&&near<90)return tap(m,p.chain.n>h.dive?HEAVY:HIT,h.beat)}
  if(p.act)return 0
  m.q=null;m.hold=0
  if(e.down)return near<space?back(p,o.x):0
  if(e.guard&&near<85)return R()<.5?tap(m,THROW,14):0
  if(punish(p,e,d)||e.stun>lag+4&&near<90){m.q=string();return tap(m,m.q.shift(),6)}
  if(near>150&&near<300&&!p.silk&&R()<h.scarf*sure)return tap(m,THROW,16)
  // A weapon in the hand: shoot from afar, swing up close.
  const g=p.gun&&G.weapons[p.gun.k];if(g?.shot&&near<520&&Math.abs(e.y-p.y)<70)return (p.f!==(o.x>p.x?1:-1)?to(p,o.x):0)|(R()<sure?HIT:0)
  // A jump in: down on them from above.
  if(near<130&&p.ground>=0&&R()<h.jump){m.dive=22;return to(p,o.x)|JUMP}
  if(m.dive>0){m.dive--;if(p.ground<0)return to(p,o.x)|(m.dive>10?JUMP:near<60&&p.vy>-3?HEAVY:0);if(m.dive<18)m.dive=0}
  // Neutral: stand where the rival's blow falls short, step in now and then.
  if(near>space+12)return to(p,o.x)
  if(near<space-14&&R()<h.wait)return back(p,o.x)
  if(R()<h.step){m.in=14}
  if(m.in>0){m.in--;if(near>74)return to(p,o.x);m.in=0;m.q=string();return tap(m,m.q.shift(),6)}
  // Close and the rival waits: hands on.
  if(near<80&&!e.k&&R()<h.grab)return tap(m,THROW,14)
  return 0
 }
}
// Reaction 250 ms, half of the blows seen in time. Reaction 200 ms, most of them.
const able=person({lag:15,sure:.8,parry:.5}),expert=person({lag:12,sure:.95,parry:.8,space:86,step:1,mix:[4,7.3,.3,4.5],wait:.24,air:1})
module.exports={people:{idle,first,masher,able,expert},person,habits}
