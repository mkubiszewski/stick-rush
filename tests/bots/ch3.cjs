// A key-only player for one chapter. mode: play | peace | idle
module.exports=(start,b,o={})=>{
 const g=start('ch3',{beat:o.beat,text:o.text||'skip',seed:o.seed,players:o.players,grade:o.grade,f:o.f,trace:o.trace}),s=g.s,log=o.log||(()=>{}),R=b.RIGHT,L=b.LEFT
 const times={};let last=g.beat,at=g.ticks,idle=o.idle||0
 const pulse=()=>{const v=s.saga.time*112/3600,n=Math.floor(v);return {n,k:v-n}}
 const on=()=>{const q=pulse();return q.k>.86||q.k<.1}
 const prop=k=>s.saga.props.find(q=>q.k===k),who=k=>s.players.find(p=>!p.dead&&(p.tag===k||p.kind===k))
 let hits=0
 const key=i=>{
  const B=s.saga.b||{},p=g.p;if(!p||p.dead||s.phase!=='fight')return 0
  const age=B.t||0
  if(idle&&age<idle)return 0
  if(o.mode==='idle')return 0
  switch(g.beat){
   case 'brama':{if(B.end)return g.way(1700,i);if(!B.out)return g.way(760,i);const per=B.n>=3?2:3,q=pulse(),f=((q.n%per)+q.k)/per,left=(1-f)*per*32.14;if(Math.abs(p.x-940)>30)return g.way(940,i);return left<22&&left>8&&!B.stop?b.JUMP:0}
   case 'sala':{if(p.x<1950||p.x>2900)return g.way(2300,i);if(B.fin)return 0;const m=[b.HIT,b.JUMP,b.THROW][pulse().n%3];return on()&&i%2?m:0}
   case 'gonitwa':{const q=prop('tortwoz');if(!q)return 0;if(B.stop)return Math.abs(q.x-p.x)<300?(i%20===0?b.THROW|(q.x>p.x?R:L):0):g.way(q.x,i);return g.way(6000,i)|(p.wall?(i%30<20?b.JUMP:0):0)|(i%130===0?b.JUMP:0)}
   case 'zjazd':{const f=s.saga.solids[0];if(!f)return 0;const a=s.players.find(q=>q.tag==='wisi'&&q.part.st==='climb'&&Math.hypot(q.x-p.x,q.y-p.y)<330&&q.x<p.x+20);if(p.x>f.x+230)return g.way(f.x+100,i)|(p.x-f.x<330&&i%50<18?b.JUMP:0);return o.mode!=='peace'&&a&&i%12<2?b.THROW|L:0}
   case 'zwrot':{if(B.w===3){const l=who('lena');if(l.part&&l.part.st==='fall')return Math.abs(l.x-p.x)<330&&l.y>560?(i%14<2&&o.mode!=='miss'?b.THROW:0):g.way(2330,i);return g.way(2330,i)};if(!s.saga.on)return 0;if(o.mode==='peace')return g.keys(2100,i,{peace:1});return g.keys(2060,i)}
   case 'wujek':{const u=who('wujek');if(B.m==='taniec'){const a=B.next?B.t-B.next:0;if(o.mode==='bad'||!B.next||a>=96||a<20)return 0;return {L,R,J:b.JUMP,S:b.THROW}[B.step]};if(B.m==='reka'&&u.give&&o.mode!=='refuse')return Math.abs(u.x-p.x)<110?(i%16===0?b.THROW:0):g.way(u.x,i);if(o.mode==='box'&&Math.abs(u.x-p.x)<80)return i%20<2?b.HIT:0;return 0}
   case 'wolny':{if(B.d)return 0;const c=s.players.filter(q=>['bronia','kluska','olek','dyszel','babcia'].includes(q.kind)&&!(B.kto||{})[q.kind]).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];if(!c||B.koniec)return g.way(2560,i);return Math.abs(c.x-p.x)<90&&c.give?(i%16===0?b.THROW:0):g.way(c.x,i)}
   case 'strony':{const w=o.wed||'w';if(B.t<120)return 0;if(!B.a)return i%20===0?b.THROW|(w==='l'?R:L):0;if(w==='oba'&&B.a!=='oba'&&!B.wynik)return i%20===0?b.THROW|R:i%20<4?R:0;return 0}
   case 'koniec':return g.way(4000,i)
  }
  return 0
 }
 let n=0
 const lim=o.limit||60000
 while(s.world.at==='ch3'&&s.phase!=='pick'&&n<lim&&!(s.saga.veil&&s.saga.veil.end&&s.saga.veil.t>28)){
  g.step(key(n));n++
  if(g.beat!==last){times[last]=(times[last]||0)+(g.ticks-at);log(g.ticks,last,'->',g.beat);last=g.beat;at=g.ticks;if(o.stop===g.beat)break}
  if(n%200===0)g.sane()
  if(g.ticks-at>(o.max||9000))throw Error('stuck in '+g.beat+' b='+JSON.stringify(s.saga.b).slice(0,300)+' x '+Math.round(g.p.x))
 }
 times[last]=(times[last]||0)+(g.ticks-at)
 return {g,times,falls:s.world.falls,f:s.world.f,ticks:g.ticks,goscie:s.saga.goscie}
}
