// drive(g,o): plays the chapter with keys only. o.mode: fight|peace|idle  o.idle: ticks of nothing at each beat start
const {start,b:_b,B,S}=require('../play.cjs'),b=B.bits
function drive(g,o={}){
 const p=()=>g.p,t=()=>g.t,done=new Set();let from=g.ticks,max=o.max||9000,last=g.beat,at=g.ticks,stats={},minhp=1e9
 const k=()=>g.s.players.find(q=>q.kind==='kluska')
 const go=(x)=>g.way(x)
 let i=0
 const key=()=>{
  const P=p(),G=g.g,B0=G.b,w=G.wc%212;i++
  if(!P||P.dead)return 0
  const age=g.ticks-at;if(o.idle&&age<o.idle)return 0
  const tap=n=>i%n<2?b.THROW:0,hit=i%20<2?b.HIT:0
  switch(g.beat){
   case 'zero':{const q=G.solids[0],air=g.s.players.find(o=>o.part?.st==='fall');if(air&&P.x>3100)return Math.hypot(air.x-P.x,air.y-P.y)<330?tap(20):go(3500);if(P.x<1400)return go(1500);if(P.x<1431)return w>=140&&w<170?b.RIGHT|b.JUMP:0;if(P.x<1800)return b.RIGHT|(P.vy<0?b.JUMP:P.vy>5?b.JUMP:0);if(P.x<2290)return q.x>2310?(P.x>2270?0:go(2270)):b.RIGHT;if(P.x<3180&&!B0.shore)return P.x<q.x+30?b.RIGHT:P.x>q.x+80?b.LEFT:w>140?b.GUARD:0;if(!B0.olek&&P.x>3500)return 0;return go(4200)}
   case 'gora':{if(!B0.st)return P.x<690?go(700):w>=144?b.RIGHT|b.JUMP:P.x>710?b.LEFT:0;const nx=[[2050,430,0],[3050,300,1],[4150,400,0],[4750,330,1],[5700,440,0],[6650,350,1],[7350,380,0],[8150,320,1],[9000,450,0],[9500,290,1],[10450,360,0],[11050,400,1],[11650,430,0],[12250,340,1],[12500,560,0]].find(q=>q[0]>B0.x-20),goal=nx?(nx[2]?nx[1]+200:nx[1]-60):400;return b.RIGHT|(B0.y+B0.vy*14>goal?b.JUMP:0)}
   case 'lot':if(!B0.kite)return B0.fly||w>=142?b.GUARD:0;if(B0.far&&!B0.come)return tap(70);if(B0.come)return go(2600);if(P.x>2400&&P.ground>=0)return 0;if(P.ground>=0){if(P.x<1660)return go(1670);return w>=138&&w<160?b.RIGHT|b.JUMP:(P.x>1700?b.LEFT:0)}return b.RIGHT|(P.vy<0?b.JUMP:0)
   case 'balast':if(o.mode==='peace')return P.x<2760&&!B0.w?go(2800):0;if(!B0.w)return go(2800);if(o.mode==='spin')return i%70<2?b.THROW:0;return g.keys(3000)
   case 'dzwig':{if(P.act?.k==='swing'||P.ground<0){const r=g.ring(P);if(r)return r;return b.RIGHT|b.JUMP}if(B0.st<1)return go(3560);if(P.x>4240&&P.ground>=0)return 0;if(P.x<4000)return P.x<3650?b.RIGHT:b.RIGHT|b.JUMP;return go(4400)}
   case 'hustawka':{if(B0.st===0)return go(4900);const q=G.solids[0];if(B0.st===1){const mid=q.x+150,to=mid+Math.sign(B0.v||1)*105,d=to-P.x;return Math.abs(d)<14?0:d>0?b.RIGHT:b.LEFT}return go(5900)}
   case 'deska':if(B0.st===0)return go(6330);return B0.st===2?tap(40):0
   case 'slup':{const kx=k().x;if(P.x<6480)return go(6600);if(kx<6260)return P.x<6560?go(6600):tap(80);if(B0.st<2){if(o.throws&&(B0.n||0)<o.throws&&P.x>6850&&P.x<6900)return tap(80);if(o.throws&&(B0.n||0)<o.throws)return go(6880);if(Math.abs(P.x-6960)>20)return go(6960);return b.THROW}return go(7700)}
   case 'karczma':return B0.end?0:b.LEFT
   case 'zupa':{if(!done.has('d')&&B0.t>100){if(Math.abs(P.x-570)>20)return go(570);if(g.s.world.f['find.p6'])done.add('d');return hit}if(!B0.sat)return Math.abs(P.x-1010)>20?go(1010):hit;if(!B0.q)return 0;if((B0.leaf||0)<2&&!o.fast)return Math.abs(P.x-1130)>16?go(1130):hit;return Math.abs(P.x-1390)>20?go(1390):hit}
   case 'cisza':{if(B0.st===0)return Math.abs(P.x-880)>20?go(880):b.THROW;if(B0.st===2)return tap(30);if(B0.see)return hit;if(B0.st===3)return P.x<1520?go(1600):0;return 0}
  }
 }
 while(g.s.world.at==='ch6'&&g.s.phase!=='end'&&g.s.phase!=='pick'&&!(g.g.veil?.end&&g.g.veil.t>5)){
  if(g.beat!==last){stats[last]=(stats[last]||0)+g.ticks-at;last=g.beat;at=g.ticks}
  if(g.ticks-at>max)throw Error('stuck in '+last+' x '+Math.round(p()?.x)+' b '+JSON.stringify(g.g.b).slice(0,300))
  if(g.s.phase==='talk'){g.talk();at+=0;continue}
  const kk=key(),two=g.s.players.find(q=>q.id===1);g.step(kk,o.two&&two&&!two.dead?(o.two==='copy'?kk:(Math.abs(two.x-(p()?.x??two.x))>90?g.way.call({...g},p().x):0)&&(two.x<p().x?b.RIGHT:b.LEFT)|(two.ground<0||i%50<14?b.JUMP:0)):0);const P=p();if(P)minhp=Math.min(minhp,P.hp)
  if(g.ticks%97===0)g.sane()
  o.on?.(g)
 }
 stats[last]=(stats[last]||0)+g.ticks-at
 return {stats,ticks:g.ticks,falls:g.s.world.falls,minhp:Math.round(minhp),saved:g.g.saved,f:g.s.world.f}
}
module.exports={drive,start,b,B,S}
