// key-only player. o: beat, idle(ticks per beat), rough(attacks at random), left(ending), miss(never answers), players, seed, grade
module.exports=(start,b,o={})=>{
 const g=start('s1',{done:['ch1'],back:{at:'ch2',beat:'',f:{},side:1},beat:o.beat,text:'skip',seed:o.seed,players:o.players,grade:o.grade,trace:o.trace}),s=g.s,R=b.RIGHT,L=b.LEFT
 const times={},prop=k=>s.saga.props.find(q=>q.k===k),who=k=>s.players.find(p=>!p.dead&&(p.tag===k||p.kind===k));let last=g.beat,at=0,n=0
 const key=i=>{
  const B=s.saga.b||{},p=g.p,G=s.saga;if(!p||p.dead||s.phase!=='fight')return 0
  if(o.idle&&B.t<o.idle)return 0
  if(o.rough&&i%97<3)return [b.HIT,b.THROW,b.HEAVY,b.JUMP][(i/97|0)%4]
  const q=who('ges'),tap=(k,m=20)=>i%m===0?k:0
  switch(g.beat){
   case 'kubek':return B.m>1&&q.x>p.x+150?g.way(900,i):0
   case 'patrzy':{if(['patrzy','idzie','bada','szyja'].includes(B.m))return 0;const X=Math.min(2300,q.x-150);return p.x<X-10?R:0}
   case 'gaski':{if(!G.sheet)return g.way(2360,i);const mine=B.x-280;if(B.m==='apel')return G.turn&&!o.miss?tap(B.c===2?b.JUMP:b.HIT,16):0;if(B.m==='drzwi')return g.way(4130,i);return Math.abs(p.x-mine)>26?g.way(mine,i):0}
   case 'dom':{
    if(B.cup)return R
    if(p.y<410&&p.x>850){if(!B.kwa)return Math.abs(p.x-1060)<8?tap(b.HIT):g.way(1060,i);return Math.abs(p.x-1230)<30?tap(b.HIT):g.way(1230,i)}
    if(B.m==='straz'){if(Math.abs(p.x-420)>16)return g.way(420,i);if(p.f>0&&i%8===0)return L;return tap(b.THROW,40)}
    if(B.m==='stawia'||p.x>600){const x=955;if(Math.abs(p.x-x)>16&&p.y>560)return p.x<x?R:L;return (i%30<12?b.JUMP:0)|(p.y<400?R:0)}
    return Math.abs(p.x-420)>16?g.way(420,i):0}
   case 'ucieczka':{if(B.end)return 0;const h=G.props.find(h=>h.k==='kryjowka'&&!B.done[h.j]&&B.at[h.j]===h.i&&h.x<p.x&&p.x-h.x<130);return L|(h&&!o.blind&&(p.ground>=0||p.vy>-2&&p.x-h.x>-40)&&i%16<11?b.JUMP:0)|(g.way(900,i)&b.JUMP)}
   case 'lampa':{if(B.off||G.still)return 0;if(o.left&&!G.fire)return Math.abs(p.x-430)<20?tap(b.HIT):g.way(430,i);if(!G.fire){const l=B.last||760;return Math.abs(p.x-l)<20?tap(b.HIT):g.way(l,i)}
    if(o.run)return g.way(4110,i);if(B.w>0){const X=q.x-62;return p.x<X-14?g.way(X,i):0}return G.wings&&s.players&&g.p.ground>=0&&s.saga.b.c>150?0:g.way(4110,i)}
   case 'okno':{const x=!B.on?1230:o.cup?1190:1262;if(B.h||B.kub)return 0;return Math.abs(p.x-x)<14?tap(b.HIT):g.way(x,i)}
   case 'kubki':{const x=B.p?200:430;return B.off?0:Math.abs(p.x-x)<20?tap(b.HIT):g.way(x,i)}
  }
  return 0
 }
 while(s.world.at==='s1'&&n<(o.limit||60000)){
  g.step(key(n),o.players>1?key(n+7):0);n++
  if(g.beat!==last){times[last]=(times[last]||0)+(g.ticks-at);last=g.beat;at=g.ticks;if(o.stop===last)break}
  if(n%200===0)g.sane()
  if(g.ticks-at>(o.max||9000))throw Error('stuck in '+g.beat+' b='+JSON.stringify(s.saga.b).slice(0,300)+' x '+Math.round(g.p.x)+','+Math.round(g.p.y))
 }
 return {g,times,falls:s.world.falls,f:s.world.f,ticks:g.ticks,at:s.world.at,thrown:s.saga.thrown}
}
