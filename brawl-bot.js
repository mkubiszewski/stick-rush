// Turns the public state into the same input a human sends. Runs on the host only.
const Bot=(()=>{
 const brawl=typeof Brawl!=='undefined'?Brawl:require('./brawl.js')
 const gear=typeof Gear!=='undefined'?Gear:require('./brawl-gear.js')
 const arenas=typeof Arenas!=='undefined'?Arenas:require('./brawl-maps.js')
 const {LEFT,RIGHT,UP,DOWN,JUMP,HIT,GUARD,THROW,HEAVY,FURY}=brawl.bits
 // rest: the longest pause between two attacks, flow: how readily a string goes on. That is what makes a first rival a first rival.
 const skill=[{wait:16,miss:.3,guard:.12,hit:.1,dodge:0,rest:140,flow:.04},{wait:10,miss:.15,guard:.3,hit:.24,dodge:.1,rest:75,flow:.14},{wait:5,miss:.06,guard:.6,hit:.42,dodge:.25,rest:14,flow:.9},{wait:9,miss:1,guard:0,hit:0,dodge:0,rest:0,flow:1},{wait:3,miss:.03,guard:.78,hit:.6,dodge:.32,rest:0,flow:1}]
 const near=(list,p)=>list.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]
 function goal(s,p,m){
  if(s.ball&&!s.ball.hold){
   const side=p.team?1:-1,b=s.ball
   return {x:b.x+(p.x-b.x)*side>20?b.x:b.x+side*60,y:b.y+20,ball:true}
  }
  const foe=near(s.players.filter(o=>!o.dead&&o.team!==p.team),p)
  if(s.saga&&(!foe||!s.saga.on&&Math.abs(foe.x-p.x)>420)){const lead=s.players.find(o=>!o.dead);if(s.aim!==undefined&&p===lead)return {x:p.x+(s.aim-p.x),y:p.y};return p===lead?{x:p.x+300,y:p.y}:{x:lead.x-60,y:lead.y}}
  if(s.crown&&s.crown.owner!==p.id)return s.crown.owner<0?s.crown:brawl.get(s,s.crown.owner)
  const run=s.crown||s.bomb&&s.bomb.owner!==p.id
  if(run&&foe)return Math.abs(foe.x-p.x)<260?{x:p.x<200?700:p.x>1080?580:p.x+(p.x-foe.x),y:p.y}:{x:p.x,y:p.y}
  const item=!p.gun&&near(s.items.filter(i=>i.y>40),p)
  if(item&&(!foe||Math.hypot(item.x-p.x,item.y-p.y)<Math.hypot(foe.x-p.x,foe.y-p.y)+120))return {x:item.x,y:item.y,item:true}
  const g=foe&&p.gun&&gear.weapons[p.gun.k]
  if(g?.shot&&!['flame','gust'].includes(g.shot)&&Math.abs(foe.x-p.x)<300)return {x:p.x+(p.x-foe.x)*.4+m.lean*80,y:p.y}
  return foe
 }
 function support(world,x,y){
  return world.find(q=>q.t!==6&&q.t!==7&&x>q.x-4&&x<q.x+q.w+4&&q.y>=y-14&&q.y<y+330)
 }
 function steer(s,p,to,world){
  const deep=brawl.lava(s)<p.y+130
  let dx=to?to.x-p.x:0,b=0
  if(Math.abs(dx)>26)b|=dx>0?RIGHT:LEFT
  let dir=b&RIGHT?1:b&LEFT?-1:0
  const below=support(world,p.x,p.y)
  if(p.ground>=0&&dir&&!support(world,p.x+dir*48,p.y)){
   // A gap: jump when something is on the far side, otherwise stay.
   const far=[130,200,270,340].some(d=>support(world,p.x+dir*d,p.y-120))
   if(far)b|=JUMP
   else{b=0;dir=0}
  }
  if(p.ground<0&&!below){
   const safe=world.filter(q=>q.t!==6&&q.t!==7&&q.y>p.y-190).sort((q,r)=>gapTo(q,p)-gapTo(r,p))[0]
   if(safe){b=safe.x+safe.w/2>p.x?RIGHT:LEFT;if(p.vy>2)b|=JUMP|(p.y>safe.y+30&&p.jumps>1&&s.tick%9<2?THROW:0)}
  }
  if(p.wall&&dir===p.wall)b|=JUMP
  if((to&&to.y<p.y-70||deep)&&p.vy>=-1&&(p.ground>=0||p.vy>1))b|=JUMP
  if(to&&to.y>p.y+60&&Math.abs(dx)<160&&p.ground>=0&&world.find(q=>q.i===p.ride)?.t===1)b|=DOWN
  return b
 }
 const gapTo=(q,p)=>Math.max(q.x-p.x,p.x-q.x-q.w,0)+Math.abs(q.y-p.y)*.4
 function fight(s,p,foe,m,k){
  const dx=foe.x-p.x,dy=foe.y-p.y,d=Math.hypot(dx,dy),g=p.gun&&gear.weapons[p.gun.k]
  const c=p.chain
  if(p.rage>=100&&d<190&&!foe.guard&&!foe.down&&Math.random()<k.hit*.3)return FURY
  if(c.ttl&&foe.stun&&foe.ground<0&&d>70&&Math.random()<k.hit*k.flow)return GUARD
  if(p.ground<0&&foe.ground<0&&d<95&&c.n>=2&&Math.random()<k.hit*k.flow)return Math.random()<.4?HEAVY:HIT
  if(g?.shot)return d<(g.shot==='flame'?230:g.shot==='gust'?330:900)&&Math.random()>k.miss?HIT:0
  if(p.gun&&d>170&&d<420&&Math.random()<.01)return THROW
  // The scarf: pull a careless rival in, or keep holding and whirl.
  if(!p.gun&&!p.silk&&d>130&&d<310&&Math.abs(dy)<120&&!foe.guard&&!foe.down&&!foe.inv&&Math.random()<k.hit*.08){m.whirl=Math.random()<.45?24+Math.random()*34|0:0;return THROW}
  // A lantern between the two: swing across, feet first.
  if(!p.gun&&!p.silk&&d>190&&d<430&&p.ground>=0&&hooked(s,p,dx)&&Math.random()<k.hit*.05){m.hang=1;return UP|THROW}
  if(d>(g?.move?105:82)||Math.abs(dy)>80)return 0
  if(foe.guard)return Math.random()<.3?THROW:0
  if(p.str&&p.act&&Math.random()<k.hit*k.flow)return Math.random()<.5?HEAVY:HIT
  if(p.act?.hit&&Math.random()<k.hit*k.flow)return Math.random()<.65?HEAVY:HEAVY|DOWN
  if(foe.down)return 0
  if(Math.random()>k.hit*.45)return 0
  if(Math.random()<.06)return THROW
  return Math.random()<.7?HIT:Math.random()<.6?HEAVY:HEAVY|DOWN
 }
 const hooked=(s,p,dx)=>(arenas.maps[s.map].hooks||[]).some(h=>(h[0]-p.x)*dx>0&&Math.abs(h[0]-p.x)<200)
 // Pump towards the rival and let go on the way up.
 function swing(s,p,m){
  const foe=near(s.players.filter(o=>!o.dead&&o.team!==p.team),p),d=foe&&foe.x<p.x?-1:1,a=p.act
  return {b:a.age>14&&a.ang*d>.45&&a.spin*d>0||a.age>110?0:THROW|(d>0?RIGHT:LEFT),a:null}
 }
 function threat(s,p){
  return s.shots.some(q=>q.team!==p.team&&Math.hypot(q.x-p.x,q.y-p.y+40)<130&&(p.x-q.x)*q.vx>0)
   ||s.players.some(o=>o.team!==p.team&&o.act&&o.act.age<6&&Math.hypot(o.x-p.x,o.y-p.y)<95)
 }
 // After an attack the weaker ones take a breath, and that is the opening. A horde has no time for it.
 function winded(s,p,m,k){
  if(p.act)m.busy=1
  else if(m.busy){m.busy=0;m.calm=s.kind==='wave'?0:k.rest*(.4+Math.random()*.6)|0}
  return !p.act&&m.calm>0&&m.calm-->0
 }
 function think(s,id,m,level=1){
  const p=brawl.get(s,id)
  if(!p||p.dead||s.phase!=='fight'&&s.phase!=='outro')return {b:0,a:null}
  const k=skill[level],world=brawl.solids(s)
  // On the leash: hold to whirl, let go to throw. Caught by one: sometimes slip out in time.
  if(['leash','whirl'].includes(p.act?.k))return {b:m.whirl-->0?THROW:0,a:null}
  if(p.act?.k==='swing')return swing(s,p,m)
  // Thrown: the better ones sometimes catch the thrower with their own scarf.
  if(p.snap&&p.snap<=24&&p.rage>=25&&Math.random()<k.guard*.035)return {b:THROW,a:null}
  if(p.held>=0){m.slip=!m.slip;return {b:m.slip&&Math.random()<k.guard*.2?THROW:0,a:null}}
  // Pushing in a struggle: a quick human thumb manages six to eight presses a second.
  if(s.scene?.tug!==undefined)return {b:s.scene.age%2&&Math.random()<.08+k.hit*.38?HIT:0,a:null}
  if(m.lean===undefined||Math.random()<.01)m.lean=Math.random()*2-1
  if(m.round!==s.round){m.round=s.round;m.t=0}
  if(--m.t<=0){m.t=k.wait*(.6+Math.random()*.8)|0;m.to=goal(s,p,m);m.block=threat(s,p)&&Math.random()<k.guard?12:0;m.evade=m.block&&Math.random()<k.dodge}
  let b=steer(s,p,m.to,world)
  if(m.jump>0){m.jump--;b|=JUMP}
  else if(b&JUMP&&!m.rest){m.jump=9;m.rest=13}
  else{b&=~JUMP;if(m.rest)m.rest--}
  const foe=near(s.players.filter(o=>!o.dead&&o.team!==p.team),p)
  if(m.block>0&&!(p.gun&&gear.weapons[p.gun.k].shot==='rocket')){m.block--;if(m.evade&&!p.dashCd){m.evade=false;m.block=0;return {b:GUARD|((foe?.x??0)>p.x?RIGHT:LEFT),a:null}}return {b:GUARD,a:null}}
  if(p.act?.k==='scarf')return {b:m.whirl||p.act.ang<-.4?THROW:0,a:null}
  let act=foe&&!winded(s,p,m,k)?fight(s,p,foe,m,k):0
  if(s.ball&&m.to?.ball&&Math.hypot(s.ball.x-p.x,s.ball.y-p.y+40)<80&&Math.random()<k.hit)act|=Math.random()<.4?HEAVY:HIT
  // Release between presses, otherwise a held button counts as a single tap.
  const g=p.gun&&gear.weapons[p.gun.k]
  if(act&m.last&&!(g?.shot&&act===HIT))act=0
  m.last=act
  return {b:b|act,a:null}
 }
 return {think}
})()
if(typeof module!=='undefined')module.exports=Bot
