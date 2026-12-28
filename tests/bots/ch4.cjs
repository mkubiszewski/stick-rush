module.exports=({start:st,opts={}}={})=>{const start=st||require('../play.cjs').start
const a=(process.env.RUN||'').split(' ').filter(Boolean),o=Object.fromEntries(a.map(x=>x.split('=')))
const mode={peace:!!o.peace,nocatch:!!o.nocatch}
const f=o.f?JSON.parse(o.f):{}
const g=start('ch4',{beat:o.beat||'',f,seed:+(o.seed||3),grade:o.grade,players:+(o.players||1),text:'skip',trace:true})
let last='',at=0
for(let i=0;i<60000&&g.s.world.at==='ch4'&&!g.s.world.done.includes('ch4');i++){
 const k=g.g.b?.k;if(k!==last){last=k;at=i}
 if(process.env.DBG&&i%+process.env.DBG===0)console.log(i,k,Math.round(g.p.x),Math.round(g.p.y),g.p.hp|0,g.g.goal,g.s.phase,JSON.stringify(g.g.b).slice(0,160))
 let key=0
 if(!o.idle||(o.idle!=='1'&&i-at>+o.idle))key=drive(g,i)
 g.step(key);if(i%600===0)g.sane()
 if(i-at>+(o.max||9000)){console.log('STUCK',k,g.p.x|0,g.p.y|0,g.g.goal);break}
}
function drive(g,i){
 const b=g.bits,k=g.g.b?.k,p=g.p,B=g.g.b
 const use=(g.g.uses0||[]).filter(u=>Math.abs(u.x-p.x)<u.r&&Math.abs(u.y-p.y)<70)
 if(k==='targ'&&!B.found){const q=g.g.props.filter(q=>q.k==='budka')[5];if(Math.abs(q.x-p.x)<70&&Math.abs(p.y-q.y)<80)return i%40<2?b.THROW|b.RIGHT:0;if(Math.abs(p.x-(q.x-60))<30&&p.y>500)return i%50<3?b.THROW|b.UP:0;return g.way(q.x-50,i)}
 if(k==='patrol'&&!B.done){if(o.hide==='0')return 0;const m=Math.abs(p.x-3000)<20?0:g.way(3000,i);if(!m&&!B.hid)return i%20<2?b.HIT:0;return m}
 if(k==='kolejka'&&!B.free){const c=g.g.cones.some(c=>[0,40].some(d=>Math.abs(Math.atan2(567-c.y,p.x+d-c.x)-c.a)<c.half+.09));return c&&!o.rush?0:g.way(2900,i)}
 if(k==='hustawka'){if(!B.used)return Math.abs(p.x-700)<50?(i%20<2?b.HIT:0):g.way(700,i);if(B.on===0){if(i-at>1500)return b.JUMP;return B.v>0?b.RIGHT:b.LEFT}return Math.abs(p.x-240)<50?(i%20<2?b.HIT:0):g.way(240,i)}
 if(k==='wyjscie')return p.x>700?g.way(640,i):b.JUMP|(p.x<600?b.RIGHT:0)
 return g.keys(g.g.goal??4300,i,mode)
}
console.log('done at',g.s.world.at,g.ticks,'ticks',(g.ticks/3600).toFixed(1),'min f',JSON.stringify(g.s.world.f),JSON.stringify(g.s.world.hab),'falls',g.s.world.falls,'bill',g.s.saga.bill)
}
if(require.main===module)module.exports()
