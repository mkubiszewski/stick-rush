// Plays the chapter. mode: fight, peace, idle. opts from env or args.
const path='../play.cjs'
const {start,B}=require(path)
const useAt=(g,i)=>{const p=g.p,q=(g.g.uses0||[]).filter(u=>Math.abs(u.x-p.x)<u.r).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];return q}
function play(o={}){
 const say=o.quiet?()=>{}:(...a)=>console.log(...a)
 const g=(o.start||start)('ch5',{beat:o.beat||'',text:o.text||'skip',f:o.f||{},players:o.players,seed:o.seed,grade:o.grade}),b=g.bits,times={};let last='',t0=0,falls=0,lost=0
 const mode=o.mode||'fight'
 const K=(i)=>{
  const p=g.p,q=g.g.b;if(!p||p.dead)return 0
  if(mode==='idle'||o.wait&&q.t<o.wait)return 0
  if(mode==='fight'&&q.k==='sen2')return g.dreamer()
  const N=q.k,peace={peace:mode==='peace'},pr=k=>g.g.props.filter(x=>x.k===k)
  // incoming round things
  const near=pr('toczy').find(r=>r.v<0?(r.x>p.x&&r.x-p.x<120):(r.x<p.x&&p.x-r.x<120))
  if(near&&!g.g.on&&p.ground>=0&&Math.abs(near.v)>2&&!g.g.veil){if(mode==='peace')return Math.abs(near.x-p.x)<70?b.JUMP|b.RIGHT:b.RIGHT;return near.x>p.x?(i%6<3?b.HIT:0):b.JUMP}
  if(N==='ulica'||N==='cech'){if(N==='cech'&&mode==='fight'&&near&&i%6<3)return b.HIT;return g.keys(g.foes?undefined:N==='ulica'?2100:3200,i,peace)}
  if(N==='zupa'){
   if(q.n>=3)return g.way(4500,i)
   if(p.x<3275)return g.way(3300,i)
   const wantA=(q.n===0?1:q.n===1?-1:0),v=q.v||0
   let tx=q.n<2?3560+wantA*200:3560+90-(q.x-3560)*1.5-v*70
   tx=Math.max(3300,Math.min(3800,tx));if(p.y>590&&p.x>3300)return g.way(3200,i)
   const d=tx-p.x;if(Math.abs(d)<12)return 0;const over=Math.abs(q.x-p.x)<60&&(q.x-p.x)*d>0&&p.ground>=0;return (d>0?b.RIGHT:b.LEFT)|(over&&!q.wait?b.JUMP:0)
  }
  if(N==='wieza')return mode==='peace'?(p.x<700?g.way(720,i):q.fight&&pr('klin').length?(()=>{const k=pr('klin')[0],d=k.x-p.x;return Math.abs(d)>240?g.way(k.x,i):d*p.f<0?(d>0?b.RIGHT:b.LEFT):i%20<4?b.THROW:0})():0):g.keys(q.up?undefined:p.x<700?720:undefined,i)
  if(N==='zjazd'){const x=(g.s.saga.solids.find(s=>s.id===q.tub)||{x:0}).x+190,l=pr('zator').find(z=>z.x>x-30&&z.x-x<75);if(l)return b.JUMP;if(!p.on)return b.RIGHT;const k=g.keys(undefined,i,peace);return k&(b.LEFT|b.RIGHT)?k&~(b.LEFT|b.RIGHT|b.JUMP):k}
  if(N==='optyk'){if(g.g.still)return 0;return Math.abs(p.x-670)<30?(i%30<3?b.HIT:0):g.way(670,i)}
  if(N==='ostro'){if(g.g.still)return 0;return Math.abs(p.x-2270)<40?(i%30<3?b.HIT:0):g.way(2270,i)}
  if(N==='noc'){if(g.g.still)return 0;const r=g.t.who('rownia');if(q.s===5)return Math.abs(p.x-r.x)<90?(i%30<3?b.THROW:0):g.way(r.x-60,i);if(q.s===6)return g.way(2600,i);return Math.abs(r.x-p.x)>120?g.way(r.x-60,i):0}
  if(N==='pojedynek'){
   if(mode==='peace')return 0
   const e=g.t.foes[0];if(o.lever&&e&&e.warn&&!q.hold){const k=pr('uchwyt').find(z=>z.n===(e.f))||0,d=k.x-p.x;if(Math.abs(d)<250)return d*p.f<0?(d>0?b.RIGHT:b.LEFT):i%16<4?b.THROW:0}
   if(e&&e.warn>0&&e.warn<9)return b.JUMP
   return g.keys(undefined,i)
  }
  if(N==='wybor'){const x=o.told===0?g.g.rx:1290;return q.ch||g.g.still||q.t<80?0:Math.abs(p.x-x)<40?(i%30<3?b.HIT:0):g.way(x,i)}
  if(N==='rano')return Math.abs(p.x-1160)<60?(i%30<3?b.HIT:0):g.way(1130,i)
  return 0
 }
let had=1;
 const max=o.max||60000;let n=0
 for(;n<max;n++){
  if(g.s.world.at!=='ch5'||g.s.phase==='cards'||g.s.world.done.includes('ch5'))break
  if(g.beat!==last){if(last)times[last]=(times[last]||0)+g.ticks-t0;say(g.ticks,'->',g.beat,'x',Math.round(g.p.x),'hp',Math.round(g.p.hp));last=g.beat;t0=g.ticks;if(o.to&&last===o.to)break}
  const was=g.s.phase;g.step(was==='talk'?(n%150===40?b.HIT:0):K(n));if(g.s.phase==='lost'&&was!=='lost'){lost++;say('LOST in',g.beat,'tick',g.g.b.t,'x',Math.round(g.p?.x||0))}
  if(o.watch&&g.ticks%o.watch===0)say('  ',g.ticks,g.beat,'x',Math.round(g.p.x),'y',Math.round(g.p.y),'hp',Math.round(g.p.hp),JSON.stringify(g.g.b).slice(0,220))
  if(lost>4)break
 }
 times[last]=(times[last]||0)+g.ticks-t0
 say('END',n,'phase',g.s.phase,'at',g.s.world.at,'done',g.s.world.done.join(),'lost',lost,'seconds',Math.round(g.ticks/60),JSON.stringify(Object.fromEntries(Object.entries(times).map(([k,v])=>[k,Math.round(v/60)]))),JSON.stringify(g.s.world.f))
 g.sane();return {g,n,lost,times}
}
module.exports=play
if(require.main===module){const a=Object.fromEntries(process.argv.slice(2).map(x=>{const [k,v]=x.split('=');return [k,/^\d+$/.test(v)?+v:v]}));play(a)}
