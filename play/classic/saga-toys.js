// A thing to play with on every quiet road: it comes down from above, flies when it is struck, bounces off heads and shoulders,
// comes along on the scarf, and people by the road send it back. Nobody has to touch it. Pure functions over the shared state.
const SagaToys=tools=>{
 const {alive,rivals,floorAt,gear,chest}=tools,{abs,sign,min,max,hypot,round}=Math
 const kinds=['cabbage','kettle','yarn','bucket'],R=17,LOW=0.62
 const kit={emit:(...a)=>tools.kit.emit(...a),hurt:(...a)=>tools.kit.hurt(...a)}
 const toy=s=>s.saga.props.find(q=>q.toy)
 // Solemn moments, fights, riddles and moving floors stay as they are.
 const busy=s=>{const g=s.saga;return g.on||g.still||g.hush||g.veil||g.cue||g.keys||g.wall||g.ties.length||g.props.some(q=>q.silk&&!q.toy&&abs(q.x-(alive(s)[0]?.x??0))<600)||g.cones.length||s.phase!=='fight'}
 const crowd=s=>rivals(s).some(o=>!o.meek)||s.players.some(o=>o.part&&['fall','climb'].includes(o.part.st)&&!o.hide)
 function arrive(s,p){
  const g=s.saga,x=round(p.x+(p.f||1)*230),y=floorAt(s,x,p.y-80);if(y===null||y>p.y+90||x<60||x>g.r-60||floorAt(s,x,p.y-560)!==y)return
  g.lull=0;g.props.push({id:++g.n,k:'toy',look:kinds[g.n%kinds.length],toy:1,x,y:y-520,vx:0,vy:0,a:0,va:.05,silk:1,keep:1,w:42,h:42,high:R,n:0,cool:0,s:.9})
 }
 const strikes=p=>{const m=p.act&&gear.moves[p.act.k];return m&&p.act.age>=m[0]&&p.act.age<=m[1]+3&&m}
 function strike(s,p,q){
  const m=strikes(p);if(!m||q.cool)return false
  if(hypot(q.x-(p.x+p.f*36),q.y-R-chest(p))>74)return false
  const up=/upper|launch|flash|knee/.test(p.act.k),heavy=m[9]>=8
  touch(s,q,p,p.f*(up?2.2:heavy?11:6.5)+p.vx*.4,up?-15.5:heavy?-9:-10.5);s.freeze=max(s.freeze,heavy?4:2);return true
 }
 function touch(s,q,p,vx,vy){
  Object.assign(q,{vx,vy,va:vx*.022||.03,cool:12,last:p.id});if(p.npc)return kit.emit(s,'toy',q.x,q.y,{n:q.n,b:p.id})
  q.n++;const w=s.world.hab;w.keep=max(w.keep||0,q.n);kit.emit(s,'toy',q.x,q.y,{n:q.n,a:p.id})
  if(q.n%5===0){p.rage=min(100,p.rage+12);p.hp=min(p.max,p.hp+p.max*.05);for(const o of s.players)if(o.npc&&!o.pose&&!o.go&&abs(o.x-q.x)<420){o.pose='cheer';o.joy=90}}
 }
 // A head, a shoulder or a running foot is enough.
 function body(s,p,q){
  if(q.cool||abs(q.x-p.x)>p.w+R||q.y<p.y-p.h-R*2||q.y-R*2>p.y)return
  const over=q.vy>1&&q.y-R<p.y-p.h*.62
  if(p.npc){if(p.pose==='sleep'||p.go||q.last===undefined)return;const h=alive(s)[0];touch(s,q,p,sign((h?.x??q.x)-p.x||1)*5.2,-11.5);return}
  if(over)touch(s,q,p,p.vx*.75+(q.x-p.x)*.07,-11.5)
  else if(abs(p.vx)>2&&(q.x-p.x)*p.vx>0&&abs(q.vx)<abs(p.vx)+1){q.vx=p.vx*1.35;q.vy=min(q.vy,-3.4);q.cool=9;q.last=p.id;kit.emit(s,'toy',q.x,q.y,{n:0,a:p.id})}
 }
 function foes(s,q){
  if(hypot(q.vx,q.vy)<7||q.last===undefined)return
  for(const o of rivals(s))if(!o.inv&&!o.meek&&abs(o.x-q.x)<o.w+R&&q.y>o.y-o.h&&q.y-R*2<o.y){kit.hurt(s,o,{by:q.last,dmg:9,kx:sign(q.vx)*6,ky:-6,stun:26,kind:'bowl',x:q.x,big:1,stop:6,kd:1});q.vx*=-.4;q.vy=-7;return}
 }
 function fly(s,q){
  if(q.tug===s.tick||q.tug===s.tick-1){const p=alive(s)[0];if(p){q.tug=0;touch(s,q,p,max(-10,min(10,(p.x-q.x)*.045)),-10)}}
  const old=q.y;q.vy=min(15,q.vy+.42);q.x+=q.vx;q.y+=q.vy;q.vx*=.995;q.a+=q.va;if(q.cool)q.cool--
  const y=floorAt(s,q.x,old-12)
  if(y!==null&&q.vy>0&&old<=y+1&&q.y>=y){
   q.y=y;const v=q.vy;q.vy=v>2.4?-v*LOW:0;q.vx*=.86;q.va=q.vx*.05;if(v>3)kit.emit(s,'toyland',q.x,y,{n:round(v)})
   if(q.n&&v>2.4){q.n=0}
  }
  if(q.x<20||q.x>s.saga.r-20){q.x=max(20,min(s.saga.r-20,q.x));q.vx*=-.7}
 }
 function step(s){
  const g=s.saga,p=alive(s)[0],q=toy(s);if(!p)return
  for(const o of s.players)if(o.joy&&!--o.joy&&o.pose==='cheer')o.pose=''
  if(!q){g.lull=busy(s)||crowd(s)?0:(g.lull||0)+(g.say?.4:1);if(g.lull>120&&p.ground>=0&&g.time>120)arrive(s,p);return}
  if(q.y>880||abs(q.x-p.x)>1250||g.still||g.veil){g.props=g.props.filter(o=>o!==q);g.lull=-60;return}
  fly(s,q)
  for(const o of alive(s))if(!strike(s,o,q))body(s,o,q)
  for(const o of s.players)if(o.npc&&!o.dead&&!o.hide&&!o.part)body(s,o,q)
  foes(s,q)
 }
 return {step,toy}
}
if(typeof module!=='undefined')module.exports=SagaToys
