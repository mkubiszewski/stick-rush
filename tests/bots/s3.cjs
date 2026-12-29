// RUN="beat=zupa idle=1 done=ch2,ch4,ch6 peace=1 seed=4 players=2"
module.exports=({start:st}={})=>{const start=st||require('../play.cjs').start
const o=Object.fromEntries((process.env.RUN||'').split(' ').filter(Boolean).map(x=>x.split('=')))
const done=(o.done||'ch1,ch2').split(',')
const g=start('s3',{beat:o.beat||'',f:o.f?JSON.parse(o.f):{},done,back:{at:'ch3',beat:'',f:{},side:1},seed:+(o.seed||3),players:+(o.players||1),text:'skip',trace:!o.quiet,grade:o.grade})
let last='',at=0,pts={}
for(let i=0;i<60000&&g.s.world.at==='s3';i++){
 const k=g.g.b?.k;if(k!==last){last=k;at=i}
 if(g.g.b?.pts!==undefined)pts[k]=g.g.b.pts
 const ask=g.s.phase==='menu'
 g.step(ask?(i%30===0?g.bits.HIT:0):o.idle?0:drive(g,i),0);if(i%300===0)g.sane()
 if(o.dbg&&i%+o.dbg===0)console.log(i,k,g.p.x|0,g.p.y|0,g.p.hp|0,JSON.stringify(g.g.b).slice(0,220))
 if(i-at>9000){console.log('STUCK',k,g.p.x|0,g.g.goal);break}
}
function drive(g,i){
 const b=g.bits,k=g.g.b?.k,p=g.p,B=g.g.b,P=!!o.peace
 if(k==='sala'){const G=g.g.goal??1700;return Math.abs(p.x-G)<40?(i%30<2?b.HIT:0):g.way(G,i)}
 if(k==='lopatki')return Math.abs(p.x-1000)<100?(i%30<2?b.HIT:0):g.way(1000,i)
 if(P&&k!=='rece'&&k!=='sufit')return i%200<100?b.RIGHT:b.LEFT
 if(k==='rece'){
  const n=B.has[0];if(n>=0){const j=B.want.indexOf(n);return g.way([240,600,960][j<0?0:j],i)}
  const q=g.g.props.filter(q=>q.k==='danie'&&B.want.includes(q.n)&&q.x>200).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0]
  if(!q)return 0;const X=q.x-90;if(Math.abs(p.x-X)<40&&!p.act)return i%20<2?b.THROW|b.RIGHT:0;return g.way(X,i)
 }
 if(k==='sufit'){const h=g.g.haz.find(h=>Math.abs(h.x-p.x)<70);if(h)return h.x>p.x?b.LEFT:b.RIGHT;const q=g.g.props.filter(q=>q.k==='spada').sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];return q?g.way(q.x,i):0}
 if(k==='para'){return i%160<80?b.RIGHT:b.LEFT}
 return g.keys(undefined,i,{})
}
console.log('end at',g.s.world.at,(g.ticks/3600).toFixed(1)+'min','done',g.s.world.done.join(),'pts',JSON.stringify(pts),'falls',g.s.world.falls,JSON.stringify(g.s.world.f))
}
if(require.main===module)module.exports()
