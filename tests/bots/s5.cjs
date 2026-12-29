const {start,B,S}=require('../play.cjs'),b=B.bits
const UP=330,LOW=620,board=i=>1500+i*130,PERM=[4,2,6,0,5,1,3],ORDER=[0,4,2]
function run(o={}){
 const g=start('s5',{done:['ch1','ch2','ch3','ch4','ch5'],f:{glasses:1,...o.f},hab:{catches:5},back:{at:'ch6',beat:'',f:{},side:1},beat:o.beat,seed:o.seed,players:o.players,text:o.text||'skip',trace:o.trace,grade:o.grade}),s=g.s,times={};let last=g.beat,at=0,n=0
 const tap=(k,i,m=20)=>i%m<1?k:0
 const key=(i,id=0)=>{const G=s.saga,B0=G.b||{},p=s.players.find(p=>p.id===id);if(s.phase==='talk')return i%16===12?b.HIT:0;if(!p||p.dead||s.phase!=='fight'||id&&o.second)return 0
  if(o.idle&&B0.t<o.idle)return 0
  if(o.rough&&i%61<3)return [b.HIT,b.THROW,b.HEAVY,b.JUMP,b.GUARD,b.DOWN][(i/61|0)%6]
  const up=p.y<UP+60,way=x=>{const d=x-p.x;return Math.abs(d)<14?0:d>0?b.RIGHT:b.LEFT},to=(x,k)=>Math.abs(p.x-x)<20?tap(k,i):way(x)
  // Over the hole in the street.
  const over=x=>way(x)|(up&&x>p.x&&(p.x>590&&p.x<670||p.x>3030&&p.x<3260)&&i%14<8?b.JUMP:0)
  switch(g.beat){
   case 'lampa':if(B0.st===1)return over(1250);if(o.miss)return 0;if(o.low&&up)return to(150,b.HIT);return Math.abs(B0.p-.5)<.14&&Math.abs(B0.to-B0.p)<.02?to(590,b.HIT):up&&B0.p<.6?0:B0.to>.6||!up?(p.x>640&&p.x<740||p.x>740?to(732,b.THROW):over(732)):0
   case 'deski':if(o.miss||B0.st)return 0;{const j=ORDER[B0.i];if(o.low){if(up)return to(1350,b.HIT);return to(board(j),b.THROW)}return to(board(PERM.indexOf(j)),b.HIT)}
   case 'zajscie':if(o.peace)return 0;{const fs=s.players.filter(q=>q.team===1&&!q.dead);if(!fs.length||fs.some(q=>(q.y<UP+60)===up))return g.keys(undefined,i);const f=fs[0];if(o.low||o.players>1&&id)return to(1350,b.HIT);if(up){if(g.cj&&g.ticks<g.cu)return to(board(PERM.indexOf(g.cj-1)),b.JUMP);let j=0;for(let k=0;k<7;k++)if(Math.abs(board(k)-f.x)<Math.abs(board(j)-f.x))j=k;g.cj=j+1;g.cu=g.ticks+240;return to(board(PERM.indexOf(j)),b.JUMP)}let k0=0;for(let k=0;k<7;k++)if(Math.abs(board(k)-f.x)<Math.abs(board(k0)-f.x))k0=k;return to(board(PERM[k0]),b.THROW)}
   case 'klucze':return B0.st===0&&B0.both&&!o.miss?tap(b.HIT,i,8):B0.st===1&&B0.t-B0.at>560?way(2460):0
   case 'siodla':{if(B0.st===0)return to(3052,b.HIT);const r=s.players.find(p=>p.kind==='rownia'),l=s.players.find(p=>p.kind==='lina');if(B0.st===2){if(!B0.l)return up?to(2640,b.HIT):to(l.x,b.HIT);if(!B0.r)return up?to(r.x,b.HIT):to(2640,b.HIT);return 0}if(B0.st===3)return up?over(3330)|(Math.abs(p.x-3330)<20?tap(b.THROW,i,40):0):Math.abs(p.x-3330)<20?tap(b.THROW,i,40):way(3330);return 0}
   case 'noc':if(o.see&&n<1e9&&B0.t<700)return to(2830,b.HIT);return over(3620)
  }return 0}
 while(s.world.at==='s5'&&n<(o.limit||90000)){const k=key(n);g.step(k,o.players>1?key(n+7,1):0);n++
  if(g.beat!==last){times[last]=(times[last]||0)+g.ticks-at;last=g.beat;at=g.ticks}
  if(n%100===0)g.sane();o.on?.(g)
  if(g.ticks-at>(o.max||9000))throw Error('stuck '+g.beat+JSON.stringify(s.saga.b).slice(0,300)+' x '+Math.round(g.p?.x)+' '+Math.round(g.p?.y))}
 return {times,ticks:g.ticks,falls:s.world.falls,at:s.world.at,done:s.world.done.includes('s5'),hab:JSON.stringify(s.world.hab)}
}
module.exports={run}
if(require.main===module){const list=[{trace:1},{low:1},{miss:1,peace:1},{idle:2400},{idle:1e9,max:1e4},{rough:1},{players:2},{players:2,second:1},{players:2,idle:1e9,max:1e4},{seed:9,grade:'hard',text:'read'},{f:{told:0,under:0,see:1}},{f:{told:1,under:1}},...['deski','zajscie','klucze','siodla','noc'].flatMap(beat=>[{beat},{beat,idle:2400}])]
 for(const o of list)try{console.log(JSON.stringify(o),JSON.stringify(run(o)))}catch(e){console.log(JSON.stringify(o),'FAIL',e.stack.split('\n').slice(0,3).join('|'))}}
