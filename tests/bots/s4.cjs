module.exports=({start:st}={})=>{const start=st||require('../play.cjs').start
const o=Object.fromEntries((process.env.RUN||'').split(' ').filter(Boolean).map(x=>x.split('=')))
const g=start('s4',{beat:o.beat||'',f:o.f?JSON.parse(o.f):{},done:['ch1','ch2','ch3','ch4'],back:{at:'ch5',beat:'',f:{},side:1},seed:+(o.seed||3),players:+(o.players||1),text:'skip',trace:!o.quiet,grade:o.grade})
let last='',at=0
for(let i=0;i<60000&&g.s.world.at==='s4';i++){
 const k=g.g.b?.k;if(k!==last){last=k;at=i}
 const ask=g.s.phase==='menu'
 g.step(ask?(i%30===0?g.bits.HIT:0):o.idle?0:drive(g,i),0);if(i%300===0)g.sane()
 if(o.dbg&&i%+o.dbg===0)console.log(i,k,g.p.x|0,g.p.y|0,g.p.hp|0,JSON.stringify(g.g.b).slice(0,260))
 if(i-at>9000){console.log('STUCK',k,g.p.x|0,g.g.goal);break}
}
function drive(g,i){
 const b=g.bits,k=g.g.b?.k,p=g.p,B=g.g.b
 if(k==='warta'){const q=g.g.props.find(q=>q.n===9&&q.k==='wosk');if(!q)return 0;if(o.wrong&&i<900)return i%50<30?b.LEFT:i%50===40?b.HIT:0;if(B.t<700)return 0;return Math.abs(q.x-p.x)<44?(i%20<2?b.HIT:0):g.way(q.x,i)}
 if(k==='skok'){
  const see=g.g.cones.some(c=>{const s=Math.abs(c.a)<1.5?1:-1,d=(p.x-c.x)*s;return d>-40&&d<c.len+50});if(see&&!o.rush)return 0
  const c=g.g.props.filter(q=>q.k==='gablota'&&q.on)[0]
  if(B.bag.length>=2||!c)return g.way(130,i)
  return Math.abs(c.x-p.x)<40?(i%20<2?b.HIT:0):g.way(c.x,i)}
 if(k==='raty'&&o.peace)return 0
 if(k==='rano'||k==='bilet'){return i%60<3&&!o.peace?b.HIT:g.way(g.g.goal??1900,i)}
 return g.keys(g.g.goal??5900,i,{peace:!!o.peace})
}
console.log('end at',g.s.world.at,(g.ticks/3600).toFixed(1)+'min','done',g.s.world.done.join(),'falls',g.s.world.falls,JSON.stringify(g.s.world.f))
}
if(require.main===module)module.exports()
