module.exports=(start,b,o={})=>{
 const g=start('s2',{done:['ch1','ch2','ch3'],back:{at:'ch4',beat:'',f:{},side:1},beat:o.beat,text:'skip',seed:o.seed,players:o.players,grade:o.grade}),s=g.s,R=b.RIGHT,L=b.LEFT
 const times={};let last=g.beat,at=0,n=0,hold=0
 const key=i=>{
  const B=s.saga.b||{},p=g.p,G=s.saga;if(!p||p.dead||s.phase!=='fight')return 0
  if(o.idle&&B.t<o.idle)return 0
  if(o.rough&&i%97<3)return [b.HIT,b.THROW,b.HEAVY,b.JUMP][(i/97|0)%4]
  const tap=(k,m=20)=>i%m===0?k:0,to=(x,r=14)=>Math.abs(p.x-x)<r?0:g.way(x,i),props=G.props,sol=G.solids,has=i=>G.got.includes(i)
  switch(g.beat){
   case 'skargi':return !B.te?to(1000):to(1430)
   case 'wozy':{
    if(G.got.length>=3&&p.x>2850)return to(3090)
    const gr=p.ground>=0
    if(p.x>2860&&p.y>570)return Math.abs(p.x-3055)<40?b.JUMP*(i%34<20):to(3055)
    if(p.x>2860&&gr&&Math.abs(p.y-492)<8){const c=sol.find(c=>c.look==='koszyk'&&c.x>2780&&c.x<2960);return c?L|b.JUMP:0}
    if(p.x>2800&&!gr)return p.y>492?(p.x>3055?L:p.x<3040?R:0)|(p.vy>0?b.JUMP:0):L|(p.vy>0?b.JUMP:0)
    let want=has(1)?has(2)?3:2:1;const q=props.find(q=>q.k==='list'&&q.i===want)
    if(p.x<700&&p.y>590){const c=sol.find(c=>c.look==='wozek'&&c.x<640&&c.x>470&&c.h);return c||p.vy<0?R|(i%22<12?b.JUMP:0):to(650)}
    if(q&&q.i!==1&&q.x>300){const d=q.x-p.x;if(Math.abs(d)<330&&(q.i===2||Math.abs(d)<240))return (d>14?R:d<-14?L:0)|(gr||p.vy>1?(i%26<14?b.JUMP:0):b.JUMP)}
    // stay in the middle of whatever carries
    const c=sol.find(c=>p.x>c.x-8&&p.x<c.x+c.w+8&&Math.abs(p.y-c.y)<14&&c.look);
    if(c){const m=c.x+c.w/2;
     if(q&&q.i===1&&gr){const d=q.x-p.x;if(Math.abs(d)<60)return i%24<12?b.JUMP:0;return (d>0?R:L)|(i%30<16&&(p.x>c.x+c.w-40||p.x<c.x+40)?b.JUMP:0)}
     for(const X of [1450,2330])if(X-p.x>0&&X-p.x<70)return R|b.JUMP
     return Math.abs(p.x-m)>30?(p.x<m?R:L):0}
    if(!gr){const near=sol.filter(c=>c.look&&c.y>p.y-10).sort((a,z)=>Math.abs(a.x+a.w/2-p.x)-Math.abs(z.x+z.w/2-p.x))[0];if(near){const m=near.x+near.w/2+(near.look==='wozek'?20:-20);return (p.x<m-20?R:p.x>m+20?L:0)|(p.vy>5&&i%16<8?b.JUMP:0)}}
    if(p.x>1690&&p.x<1870){const c=sol.find(c=>c.look==='wozek'&&c.x>1690&&c.x<1800);return c?R|(i%24<13?b.JUMP:0):to(1780)}
    return to(3090)}
   case 'zuraw':{
    const q=sol.find(q=>q.look==='wiazka'),on=B.on[p.id]
    if(on){const w=has(4)?1:-1;if(w*B.a>.86&&w*B.v<.012){B.wolny2=i+70;return b.JUMP|(w>0?R:L)};return B.v>0?R:L}
    if(!(p.ground>=0)){if(B.wolny2>i)return has(4)?R:L;if(has(4)&&has(5))return R;const c=q.x+100;return (c>p.x+12?R:c<p.x-12?L:0)|(p.vy>2&&i%14<7?b.JUMP:0)}
    if(p.y<330&&p.y>280){return has(4)&&!has(5)&&p.x>1000?R:p.x<700&&!has(4)?L:R}
    if(has(4)&&has(5)&&p.x>1000)return R
    const l=p.x<700,e=l?340:1070,c=q.x+100;if(Math.abs(p.x-e)>16)return p.x<e?R:L
    const d=c-p.x;if(Math.abs(d)<290&&B.v*(l?1:-1)<0.004)return (l?R:L)|b.JUMP;return 0}
   case 'hustawka':{if(has(6)&&has(7))return to(2560);if(p.y<560){const X=!has(6)&&p.x>1800?2000:!has(7)&&p.x<1700?1605:1540;return to(X,8)}const x=has(6)?1615:1545;if(Math.abs(p.x-x)>10)return g.way(x,i);if(p.f>0&&i%10===0)return L;return tap(b.THROW,60)}
   case 'sciana':{if(B.end)return 0;if(G.niesie)return Math.abs(p.x-750)<120?tap(b.HIT):to(750);let w=G.rows+1;if(o.wrong&&!B.zle)w=5;const q=props.find(q=>q.k==='list'&&q.i===w);return q?Math.abs(p.x-q.x)<16?tap(b.HIT):to(q.x):0}
   case 'osma':{if(!B.on)return Math.abs(p.x-1130)<30?tap(b.HIT):to(1130);const d=G.deska;return d.c!==(o.draw||0)&&!d.n?tap(R):tap(b.HIT,16)}
   case 'pukanie':{if(B.m==='trzy')return B.n<160?to(980):B.c<3?tap(b.HIT,24):0;if(B.m==='odp')return B.c<(o.bad?1:B.ile)&&B.n>24?tap(b.HIT,24):0;if(B.m==='okno'&&B.n>860)return to(1430);return 0}
  }
  return 0
 }
 while(s.world.at==='s2'&&n<(o.limit||80000)){
  g.step(key(n),o.players>1?key(n+7):0);n++
  if(g.beat!==last){times[last]=(times[last]||0)+(g.ticks-at);last=g.beat;at=g.ticks;if(o.stop===last)break}
  if(n%200===0)g.sane()
  if(g.ticks-at>(o.max||9000))throw Error('stuck in '+g.beat+' got '+s.saga.got+' b='+JSON.stringify(s.saga.b).slice(0,300)+' x '+Math.round(g.p.x)+','+Math.round(g.p.y))
 }
 return {g,times,falls:s.world.falls,f:s.world.f,ticks:g.ticks,at:s.world.at}
}
