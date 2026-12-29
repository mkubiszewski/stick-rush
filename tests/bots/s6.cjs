const {start,B,S}=require('../play.cjs'),b=B.bits
function run(o={}){
 const g=start('s6',{done:['ch1','ch2','ch3','ch4','ch5','ch6'],f:{glasses:1},hab:{catches:5},back:{at:'ch7',beat:'',f:{},side:1},beat:o.beat,seed:o.seed,players:o.players,text:o.text||'skip',trace:o.trace,grade:o.grade}),s=g.s,times={};let last=g.beat,at=0,n=0
 const prop=(k,f=()=>1)=>s.saga.props.find(q=>q.k===k&&f(q)),tap=(k,i,m=20)=>i%m<1?k:0
 const key=i=>{const G=s.saga,B0=G.b||{},p=g.p;if(s.phase==='talk')return i%16===12?b.HIT:0;if(!p||p.dead||s.phase!=='fight')return 0
  if(o.idle&&B0.t<o.idle)return 0
  if(o.rough&&i%61<3)return [b.HIT,b.THROW,b.HEAVY,b.JUMP,b.GUARD][(i/61|0)%5]
  const to=(x,k)=>Math.abs(p.x-x)<20?tap(k,i):g.way(x,i),w=G.w||{}
  switch(g.beat){
   case 'zmiana':{const q=prop('spad',q=>q.on);if(q)return Math.abs(p.x-q.x)>150?g.way(q.x,i):q.y>300?tap(b.THROW,i):0;if(B0.i===2&&!o.nohold)return to(944,b.HIT);return 0}
   case 'spacer':if(o.miss)return g.way(w.x+90,i);if(B0.pl===0)return to(2160,b.HIT);if(B0.pl===1)return to(2262,b.HIT);if(B0.dr<2)return to(2985,b.HIT);if(B0.sz===0&&w.x<3600)return to(3460,b.HIT);return g.way(4390,i)
   case 'szept':if(o.peace)return 0;if(B0.cii)return 0;return g.keys(undefined,i)
   case 'brzeg':{if(B0.ph===2)return b.RIGHT;if(B0.st===2){const q=G.props.find(q=>q.k==='szkla');return q?.silk?tap(b.THROW,i,40):0}return p.x<6400?g.way(6420,i):0}
   case 'szkla':{if(B0.st===0){const T=[[5985,552],[6235,690],[6640,478],[6478,556]].find((_,j)=>!B0.seen[j]);if(!T)return 0;return (G.lx<T[0]-8?b.RIGHT:G.lx>T[0]+8?b.LEFT:0)|(G.ly<T[1]-8?b.DOWN:G.ly>T[1]+8?b.UP:0)}return B0.st===1?b.THROW:0}
   case 'powrot':if(B0.st===0)return p.x<920?tap(b.HIT,i):g.way(900,i);return to(1040,b.HIT)
   case 'rano':return B0.st===2?tap(b.THROW,i,30):tap(b.HIT,i,90)
  }return 0}
 while(s.world.at==='s6'&&n<(o.limit||80000)){const k=key(n);g.step(k,o.players>1?key(n+7):0);n++
  if(g.beat!==last){times[last]=(times[last]||0)+g.ticks-at;last=g.beat;at=g.ticks}
  if(n%100===0)g.sane();o.on?.(g)
  if(g.ticks-at>(o.max||9000))throw Error('stuck '+g.beat+JSON.stringify(s.saga.b).slice(0,300)+' x '+Math.round(g.p.x))}
 return {times,ticks:g.ticks,falls:s.world.falls,at:s.world.at,done:s.world.done.includes('s6'),hab:JSON.stringify(s.world.hab)}
}
module.exports={run}
if(require.main===module){const list=[{trace:1},{miss:1,peace:1,nohold:1},{idle:2400},{idle:1e9,max:1e4},{rough:1},{players:2},{players:2,idle:1e9,max:1e4},{seed:9,grade:'hard',text:'read'},...['spacer','szept','brzeg','szkla','powrot','rano'].flatMap(beat=>[{beat},{beat,idle:2400}])]
 for(const o of list)try{console.log(JSON.stringify(o),JSON.stringify(run(o)))}catch(e){console.log(JSON.stringify(o),'FAIL',e.stack.split('\n').slice(0,3).join('|'))}}
