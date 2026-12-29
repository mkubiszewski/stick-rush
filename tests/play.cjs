// A player made of keys only: walks, throws, fights and reads nothing. Used by the campaign tests.
const B=require('../brawl.js'),S=require('../saga.js'),b=B.bits
function start(at,o={}){
 const w={...S.fresh(),at,beat:o.beat||'',f:{...o.f},hab:{...o.hab},done:[...o.done||[]],ends:[...o.ends||[]],back:o.back||null}
 const s=B.create({roster:Array.from({length:o.players||1},(_,i)=>({name:'g'+i,cards:o.cards||[]})),mode:'saga',seed:o.seed||3,world:w,grade:o.grade||'normal'})
 const g={s,B,S,bits:b,ticks:0,seen:[],spoken:0,trace:!!o.trace,
  get p(){return s.players.find(p=>p.id===0)},get g(){return s.saga},get beat(){return s.saga.b?.k},get t(){return S.t(s)},
  // One tick with these keys. A repeated key has to be released first, as on a real pad.
  step(k=0,k2=0){const was=g.beat;B.step(s,{0:{b:k},1:{b:k2}});g.ticks++;for(const e of s.fx)if(e.at===s.tick)g.on?.(e);if(s.phase==='talk'&&o.text!=='read')g.talk();if(g.beat!==was){g.seen.push(g.beat);if(g.trace)console.log(g.ticks,was,'->',g.beat,'x',Math.round(g.p?.x))}return g},
  talk(){for(let i=0;i<400&&s.phase==='talk';i++){B.step(s,{0:{b:i%16===12?(o.text==='skip'?b.GUARD:b.HIT):0}});g.ticks++;g.spoken++}},
  wait(n){for(let i=0;i<n;i++)g.step();return g},
  tap(k,n=6){g.step(k);return g.wait(n)},
  hold(k,n){for(let i=0;i<n;i++)g.step(k);return g},
  until(f,max=1800,k=()=>0){for(let i=0;i<max;i++){if(f(g))return g;g.step(typeof k==='function'?k(i,g):k)}throw Error(`${s.world.at}.${g.beat}: waited ${max} ticks at x ${Math.round(g.p?.x)} for ${f}`)},
  // Keys that lead to x: runs, jumps over holes and up steps.
  way(x,i=g.ticks){const p=g.p,d=x-p.x;if(Math.abs(d)<14)return 0;const f=Math.sign(d),near=S.floorAt(s,p.x+f*44,p.y-30),low=near===null||near>p.y+140;return (f>0?b.RIGHT:b.LEFT)|((p.ground>=0&&low||p.wall===f||p.ground<0&&p.vy>1&&S.floorAt(s,p.x,p.y-10)===null)&&i%14<8?b.JUMP:0)},
  go(x,max=1500){return g.until(()=>Math.abs(g.p.x-x)<18||s.phase==='end',max,i=>g.way(x,i))},
  // Over a hole a ring ahead is worth more than legs.
  ring(p){
   if(p.act?.k==='swing'){const f=Math.sign(p.act.spin)||p.f;return p.act.ang*p.f>.75&&p.act.spin*p.f>0?0:b.THROW|(p.f>0?b.RIGHT:b.LEFT)}
   if(p.ground>=0||S.floorAt(s,p.x,p.y-10)!==null)return 0
   const h=(S.tales[s.world.at]&&require('../brawl-maps.js').maps[s.map].hooks||[]).find(([x,y])=>(x-p.x)*p.f>10&&(x-p.x)*p.f<300&&y<p.y-60&&Math.hypot(x-p.x,y-p.y)<340)
   return h&&p.vy>-3?(g.ticks%9<7?b.THROW:0)|(p.f>0?b.RIGHT:b.LEFT):0
  },
  // Catches whoever falls, fights whoever is near, otherwise walks to x.
  keys(x,i=g.ticks,mode={}){
   const p=g.p;if(!p||p.dead)return 0
   const rope=g.ring(p);if(rope)return rope
   const air=s.players.find(o=>o.part&&['fall','climb'].includes(o.part.st)&&Math.hypot(o.x-p.x,o.y-p.y)<1000&&!o.hide)
   if(air&&!mode.nocatch)return Math.hypot(air.x-p.x,air.y-p.y)<330?(p.act||i%10?0:b.THROW):air.y>p.y+60&&Math.abs(air.x-p.x)<200?0:g.way(air.x,i)
   const foe=!mode.peace&&s.players.filter(o=>o.team===1&&!o.dead&&!o.inv).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0]
   if(foe&&Math.abs(foe.x-p.x)<(s.saga.on?2000:330)){
    const d=foe.x-p.x;if(foe.warn&&Math.abs(d)<130&&foe.warn<12)return b.GUARD
    if(Math.abs(d)>78||Math.abs(foe.y-p.y)>80)return Math.abs(d)<300&&i%70<2?b.THROW:g.way(foe.x,i)
    return (i%12<2?(i%48>35?b.HEAVY:b.HIT):0)|(foe.y<p.y-60&&i%30<3?b.JUMP:0)
   }
   return x===undefined?0:g.way(x,i)
  },
  // The keys for the dream: flies from ring to ring, then does what the hands are asked for.
  dreamer(){
   const at=g.beat,p=g.p,a=p.act,q=g.g.b,c=g.t.who('cien');if(g.g.veil||q.k!==at)return 0
   if(!q.s&&at!=='sen2')return q.fin||a?.k==='swing'&&a.spin>0&&a.ang>.6?b.RIGHT:b.THROW|b.RIGHT
   if(at==='lot')return p.x<5440&&q.s===1?b.RIGHT:q.s===3&&g.ticks%40<3?b.THROW:0
   if(at==='sen2')return p.x<5420?b.RIGHT:q.s===1&&q.n<3&&g.ticks%40<3?b.THROW:0
   return q.s!==1?0:p.x<c.x-80?b.RIGHT:b.THROW},
  dream(max=6000){const at=g.beat;return ['lot','sen2','sen3'].includes(at)?g.until(()=>g.beat!==at,max,()=>g.dreamer()):g},
  play(f,x,max=6000,mode){return g.until(f,max,i=>g.keys(typeof x==='function'?x(g):x,i,mode))},
  // A save and a loaded game in the middle of everything.
  reload(){const world=JSON.parse(JSON.stringify(s.world));return start(at,{...o,...world,at:undefined,players:o.players,cards:s.roster[0].cards})},
  sane(){for(const p of s.players)for(const k of ['x','y','vx','vy','hp'])if(!Number.isFinite(p[k]))throw Error('bad '+k+' of '+(p.kind||p.id));const text=JSON.stringify(s);if(JSON.stringify(JSON.parse(text))!==text)throw Error('state is not plain');return g}
 }
 for(let i=0;i<120&&s.phase==='intro';i++)B.step(s,{})
 return g
}
module.exports={start,B,S}
