// Fixed 60 Hz simulation. The state is plain JSON with its own random seed, so an online
// guest can replay unconfirmed input on top of the latest host state. No DOM in here.
const Brawl=(()=>{
 const gear=typeof Gear!=='undefined'?Gear:require('./brawl-gear.js')
 const arenas=typeof Arenas!=='undefined'?Arenas:require('./brawl-maps.js')
 const {S,O,B,J,I,C,X,L:LAVA}=arenas.types
 const LEFT=1,RIGHT=2,UP=4,DOWN=8,JUMP=16,HIT=32,GUARD=64,THROW=128,TAUNT=256,HEAVY=512,FURY=1024
 const bits={LEFT,RIGHT,UP,DOWN,JUMP,HIT,GUARD,THROW,TAUNT,HEAVY,FURY}
 const {sqrt,hypot,min,max,abs,sin,cos,sign,atan2,ceil,PI}=Math
 const clamp=(v,a,b)=>max(a,min(b,v))
 const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
 let world=[],rules=null
 const wide=s=>arenas.maps[s.map].w||1280
 const saga=s=>s.mode==='saga'

 function rnd(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  return s.seed/4294967296
 }
 const choose=(s,list)=>list[rnd(s)*list.length|0]
 function emit(s,t,x,y,extra){s.fx.push({id:++s.serial,at:s.tick,t,x:Math.round(x),y:Math.round(y),...extra})}
 const chest=p=>p.y-p.h*.62
 const limit=5940
 const get=(s,id)=>s.players.find(p=>p.id===id)
 const foes=(s,p)=>s.players.filter(o=>o.team!==p.team&&!o.dead&&!o.npc)
 const twist=(s,name)=>s.twist===name

 // ---- Match flow
 function create({roster,arena=-1,mode='mix',goal=5,seed=1,world=null,grade='normal'}){
  const s={v:1,seed:seed>>>0,tick:0,phase:'intro',wait:0,mode,goal,round:0,wave:0,map:-1,last:[],kind:'ko',special:'',twist:'',gift:'',
   time:0,blocks:[],players:[],pads:{},shots:[],items:[],fx:[],serial:0,freeze:0,flood:0,drop:0,ball:null,crown:null,bomb:null,
   picks:[],won:[],reserve:0,next:10,ready:[],walls:[2,2],scene:null,shift:null,stay:0,only:arena,ask:-1,clash:-999,grade,world:null,saga:null,talk:null,menu:null,ending:'',
   roster:roster.map((r,id)=>({id,name:r.name,bot:!!r.bot,level:r.level??1,fighter:gear.fighters[r.fighter]?r.fighter:0,wear:r.wear||[0,0,0],wins:0,cards:[...r.cards||[]],rage:0,
    tally:{dmg:0,kills:0,falls:0,parry:0,combo:0,throws:0,shots:0,goals:0}}))}
  for(const r of s.roster)s.pads[r.id]={b:0,tap:0,a:null}
  if(saga(s)){s.world=world?JSON.parse(JSON.stringify(world)):rules.fresh()}
  nextRound(s)
  return s
 }
 function pickKind(s){
  if(s.mode==='coop')return 'wave'
  if(saga(s))return 'saga'
  if(s.mode!=='mix'||s.round%3)return 'ko'
  const list=['bomb','crown',...(s.roster.length%2?[]:['ball'])].filter(k=>k!==s.special)
  return s.special=choose(s,list)
 }
 function pickMap(s){
  if(s.kind==='ball')return arenas.pitch
  if(saga(s))return rules.map(s)
  if(s.only>=0&&['duel','lab'].includes(s.mode))return s.only
  // The loser of the last match may have asked for a place.
  if(s.ask>=0){const map=s.ask;s.ask=-1;s.stay=2;s.last.push(map);return map}
  // Three rounds in one place, so there is time to learn it.
  if(s.stay>0&&s.last.length){s.stay--;return s.last.at(-1)}
  s.stay=s.mode==='coop'?1:2
  return freshMap(s)
 }
 function freshMap(s){
  const levels={duel:[0],lab:[0],mix:[0,1],coop:[0,1],ko:[1,2]}[s.mode]
  const free=arenas.maps.map((_,i)=>i).filter(i=>i!==arenas.pitch&&levels.includes(arenas.maps[i].level)&&!s.last.includes(i))
  const map=choose(s,free)
  s.last.push(map)
  if(s.last.length>(levels.length>1?7:3))s.last.shift()
  return map
 }
 function pickTwist(s){
  if(['duel','lab'].includes(s.mode)||s.kind!=='ko'&&s.kind!=='wave'||s.round<2||rnd(s)>(s.mode==='ko'?.5:.25))return ''
  return choose(s,Object.keys(gear.twists).filter(t=>t!==s.twist&&!(t==='moon'&&arenas.maps[s.map].gravity)))
 }
 function nextRound(s){
  s.round++;s.wave++
  const old=s.map
  for(const p of s.players)if(s.roster[p.id])s.roster[p.id].rage=p.rage*.6
  s.kind=pickKind(s);s.map=pickMap(s);s.twist=pickTwist(s)
  s.gift=twist(s,'same')?choose(s,gear.names):''
  Object.assign(s,{phase:'intro',wait:s.round===1&&s.roster.length===2&&s.mode!=='coop'&&s.mode!=='lab'?170:s.round===1?130:old===s.map?70:100,time:0,flood:0,freeze:0,slow:0,drop:s.mode==='duel'?480:160,walls:[2,2],scene:null,shift:null,shots:[],items:[],picks:[],won:[],ready:[],
   ball:null,crown:null,bomb:null,reserve:0,next:10})
  s.blocks=arenas.maps[s.map].solids.map(q=>q[4]===B?28:q[4]===C?38:1)
  s.players=s.roster.map((r,i)=>body(s,r,i))
  if(s.kind==='ball')s.ball={x:640,y:300,vx:0,vy:0,r:24,score:[0,0],hold:0}
  if(s.kind==='crown')s.crown={x:640,y:120,vx:0,vy:0,owner:-1,time:{}}
  if(s.kind==='bomb')s.bomb={owner:choose(s,s.players).id,fuse:840,lock:0}
  if(s.kind==='wave')muster(s)
  place(s)
  if(saga(s)){
   s.wait=rules.wait(s)
   rules.begin(s)
  }
 }
 function offer(s){
  s.picks=s.roster.map(r=>({id:r.id,offer:deal(s,r),at:1,done:-1,age:0}))
  s.phase='cards';s.wait=1800
  for(const id in s.pads)s.pads[id].tap=0
 }
 function team(s,i){return s.kind==='wave'||saga(s)?0:s.kind==='ball'?i%2:i}
 function statsOf(s,r){
  const st=gear.stats(r.cards,s.kind==='wave'||saga(s)?[]:s.roster.filter(o=>o.id!==r.id).flatMap(o=>o.cards),saga(s)?0:r.fighter)
  if(saga(s)){st.hp+=s.world.hp;rules.wear(s,st)}
  return st
 }
 // Snapshot for the network: short numbers, and nothing the guest can derive itself.
 function pack(s){
  const slim={...s,players:s.players.map(p=>({...thin(p,person(-1,-1,0,0,gear.base())),st:s.roster[p.id]?0:thin(p.st,gear.base())}))}
  return JSON.stringify(slim,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v)
 }
 // A body is mostly defaults, so only what differs from a fresh one travels.
 const thin=(o,base)=>Object.fromEntries(Object.entries(o).filter(([k,v])=>v!==base[k]&&(typeof v!=='object'||JSON.stringify(v)!==JSON.stringify(base[k]))))
 function unpack(s){
  s.players=s.players.map(p=>{
   const st=p.st?{...gear.base(),...p.st}:statsOf(s,s.roster[p.id])
   return {...person(p.id,0,0,0,st),hp:gear.base().hp,max:gear.base().hp,w:13*gear.base().size,h:66*gear.base().size,revive:gear.base().revive,...p,st}
  })
  return s
 }
 function body(s,r,i){
  const spots=arenas.maps[s.map].spawn,[x,y]=spots[(i+(s.kind==='ball'||arenas.maps[s.map].arena||arenas.maps[s.map].yard||saga(s)?0:s.round))%spots.length]
  const p=person(r.id,team(s,i),x,y,statsOf(s,r))
  p.f=x<640?1:-1;p.rage=r.rage
  outfit(s,p)
  return p
 }
 function person(id,side,x,y,st){
  return {id,team:side,x,y,vx:0,vy:0,w:13*st.size,h:66*st.size,f:1,aim:0,st,hp:st.hp,max:st.hp,
   jumps:0,flow:0,air:0,steps:[],left:null,bump:0,bumpT:0,grabBuf:0,furyBuf:0,dodge:0,coy:0,buf:0,wall:0,ground:-1,ride:-1,fall:0,stun:0,inv:0,haz:0,guard:0,stam:100,dash:0,dashDir:0,dashCd:0,chase:-1,
   act:null,link:0,step:0,want:0,wantKey:0,chain:{n:0,fam:[],ttl:0,to:-1},gun:null,cool:0,grab:0,burn:0,burnBy:-1,cold:0,frozen:0,calm:0,
   by:-1,byAt:-999,revive:st.revive,talk:0,line:0,dead:false,back:0,hen:300,boss:false,run:0,
   str:'',kd:0,down:0,bounce:0,splat:0,stick:0,zone:'head',held:-1,lock:0,pace:0,rage:0,silk:0,tie:-1,tied:0,grip:0,flung:0,snap:0,ripe:0,woe:0,shut:0}
 }
 function outfit(s,p){
  if(s.gift)p.gun={k:s.gift,n:999}
  else if(p.st.armed)arm(s,p,choose(s,gear.names))
 }
 function arm(s,p,k){p.gun={k,n:ceil(gear.weapons[k].ammo*(gear.weapons[k].shot?p.st.ammo:1))}}
 function muster(s){
  const boss=s.wave%5===0
  s.reserve=boss?1+(s.wave/5|0):min(9,1+s.roster.length/2+s.wave*.7|0)
  for(let i=0;i<min(s.reserve,3);i++)recruit(s,boss&&!i)
 }
 function recruit(s,boss){
  s.reserve--
  const st=gear.base()
  st.hp=(boss?200:34)*(1+s.wave*.11+s.wave**2*.006);st.size=boss?1.65:.92;st.dmg=st.melee=min(2,.5+s.wave*.05);st.speed=min(1.05,.75+s.wave*.03)
  if(boss)st.kb=1.6
  const id=s.next++,x=180+rnd(s)*920
  const p=person(id,1,x,-60-rnd(s)*80,st)
  p.boss=!!boss
  p.x=landing(s,x)
  s.players.push(p);s.pads[id]={b:0,tap:0,a:null}
  if(boss||rnd(s)<.12+s.wave*.035)arm(s,p,choose(s,gear.names))
  p.inv=50
 }
 // Prefer a column that has something to stand on.
 function landing(s,x){
  const safe=arenas.maps[s.map].solids.filter(q=>q[4]!==X&&q[4]!==LAVA&&!q[5]&&q[2]>=100&&q[1]>150&&q[0]>=0)
  const q=choose(s,safe)
  return q?clamp(q[0]+20+rnd(s)*(q[2]-40),60,1220):x
 }

 function step(s,inputs={}){
  s.tick++
  s.fx=s.fx.filter(e=>s.tick-e.at<14)
  for(const id in s.pads){
   const pad=s.pads[id],now=inputs[id]
   if(!now)continue
   pad.tap|=now.b&~pad.b;pad.b=now.b;pad.a=now.a??null
  }
  if(['talk','lost','menu'].includes(s.phase)){place(s);rules.phase(s)}
  else if(s.phase==='intro'){
   place(s)
   if(saga(s)&&s.roster.some(r=>s.pads[r.id].tap&(HIT|JUMP|HEAVY)))s.wait=1
   if(--s.wait<=0){s.phase='fight';for(const id in s.pads)s.pads[id].tap=0;if(saga(s))rules.open(s);else emit(s,'go',640,300)}
  }else if(s.phase==='fight')fight(s)
  else if(s.phase==='shift')crossing(s)
  else if(s.phase==='outro')outro(s)
  else if(s.phase==='cards')draft(s)
  else if(s.phase==='end')rematch(s)
 }
 function outro(s){
  if(--s.wait<=0)return settle(s)
  // The last blow plays at a third of the speed.
  if(s.wait>62&&s.tick%3)return
  fight(s)
 }
 function settle(s){
  if(s.mode==='coop'){
   if(!s.won.length)return finale(s)
  }else if(s.won.some(id=>s.roster[id].wins>=s.goal))return finale(s)
  const pickers=s.roster.filter(r=>s.mode==='coop'||saga(s)||s.won.length&&!s.won.includes(r.id))
  s.picks=pickers.map(r=>({id:r.id,offer:deal(s,r),at:1,done:-1,age:0}))
  s.phase='cards';s.wait=s.picks.length?900:20
  for(const id in s.pads)s.pads[id].tap=0
 }
 function finale(s){s.phase='end';s.wait=90;s.ready=[]}
 function deal(s,r){
  const single=['Lotnia','Klątwa mydła']
  const free=gear.cards.map((_,i)=>i).filter(i=>!(single.includes(gear.cards[i].name)&&r.cards.includes(i))&&!(s.mode==='coop'&&gear.cards[i].curse)&&!(saga(s)&&rules.bad.includes(gear.cards[i].name)))
  return [0,1,2].map(()=>free.splice(rnd(s)*free.length|0,1)[0])
 }
 function draft(s){
  s.wait--
  for(const q of s.picks){
   if(q.done>=0)continue
   const pad=s.pads[q.id],r=s.roster[q.id];q.age++
   if(pad.tap&LEFT)q.at=(q.at+2)%3
   if(pad.tap&RIGHT)q.at=(q.at+1)%3
   if(q.age<45){pad.tap=0;continue}
   if(pad.tap&(HIT|JUMP)||s.wait<=0||r.bot&&q.age>46+q.id*6)card(s,q.id,r.bot?rnd(s)*3|0:q.at)
   pad.tap=0
  }
  if(s.picks.every(q=>q.done>=0)&&s.wait>32)s.wait=32
  if(s.wait<=0){if(saga(s))rules.resume(s);else nextRound(s)}
 }
 function card(s,id,n){
  const q=s.phase==='cards'&&s.picks.find(k=>k.id===id)
  if(!q||q.done>=0||q.age<45||q.offer[n]===undefined)return
  q.at=n;q.done=n
  s.roster[id].cards.push(q.offer[n])
  emit(s,'card',640,360,{a:id})
 }
 function rematch(s){
  if(s.wait>0){s.wait--;for(const id in s.pads)s.pads[id].tap=0;return}
  for(const r of s.roster)if(r.bot||s.pads[r.id].tap&(HIT|JUMP))again(s,r.id)
 }
 // The one who lost the match names the arena of the next one.
 function place0(s,id,n){
  const map=arenas.maps[n],low=min(...s.roster.map(r=>r.wins))
  if(s.phase==='end'&&s.mode==='duel'&&s.only<0&&map?.arena&&s.roster[id]?.wins===low)s.ask=s.ask===n?-1:n
 }
 function again(s,id){
  if(s.phase!=='end'||s.wait>0||!s.roster[id])return
  if(!s.ready.includes(id))s.ready.push(id)
  if(s.ready.length<s.roster.length)return
  for(const r of s.roster){
   r.wins=0;r.cards=[]
   for(const k in r.tally)r.tally[k]=0
  }
  s.round=s.wave=0
  nextRound(s)
  // They know each other by now.
  s.wait=min(s.wait,55)
 }
 function win(s,ids){
  if(s.phase!=='fight')return
  s.phase='outro';s.wait=110;s.won=ids
  if(s.mode!=='coop')for(const id of ids)s.roster[id].wins++
 }

 // ---- World
 function where(q,t){
  const m=q[5]
  if(!m)return [q[0],q[1]]
  const a=2*PI*t/m[2]+(m[3]||0)
  return [q[0]+m[0]*sin(a),q[1]+m[1]*(m[4]?cos(a):sin(a))]
 }
 function solids(s){
  const map=arenas.maps[s.map],out=[]
  map.solids.forEach((q,i)=>{
   if(s.blocks[i]<=0)return
   const [x,y]=where(q,s.time),[a,b]=q[5]?where(q,s.time-1):[x,y]
   out.push({x,y,w:q[2],h:q[3],t:q[4],i,dx:x-a,dy:y-b})
  })
  // Floors a chapter adds and moves. Their numbers start above any map.
  if(saga(s))for(const q of rules.solids(s)||[])if(!q.off)out.push({x:q.x,y:q.y,w:q.w,h:q.h,t:q.t,i:500+q.id,dx:q.dx||0,dy:q.dy||0,look:q.look,q})
  return out
 }
 function saws(s){
  return (arenas.maps[s.map].saws||[]).map(([x,y,r,...m])=>{
   const [a,b]=where([x,y,0,0,0,m],s.time)
   return {x:a,y:b,r}
  })
 }
 function place(s){world=solids(s)}
 const gravity=s=>.62*(arenas.maps[s.map].gravity||1)*(twist(s,'moon')?.5:1)
 const lava=s=>s.flood?735-s.flood:9999
 function regrow(s){
  arenas.maps[s.map].solids.forEach((q,i)=>{
   if(q[4]===C&&s.blocks[i]<0&&++s.blocks[i]===0)s.blocks[i]=38
  })
 }
 function chip(s,i,n){
  if(arenas.maps[s.map].solids[i]?.[4]!==B||s.blocks[i]<=0)return
  s.blocks[i]=max(0,s.blocks[i]-n)
  const q=world.find(w=>w.i===i)
  if(s.blocks[i]||!q)return
  world=world.filter(w=>w!==q)
  emit(s,'crack',q.x+q.w/2,q.y+q.h/2)
 }
 const touching=(q,x,y,w,h)=>x+w>q.x+.01&&x-w<q.x+q.w-.01&&y>q.y+.01&&y-h<q.y+q.h-.01
 const hard=q=>q.t!==O&&q.t!==X&&q.t!==LAVA
 const inside=(q,x,y)=>x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h

 function fight(s){
  // The world holds still, the victim's patience does not.
  if(s.freeze){s.freeze--;for(const p of s.players)if(p.stun)p.woe++;return}
  // After a perfect dodge the world runs at half speed for a breath.
  if(s.slow&&--s.slow%2)return
  if(s.scene)return cinema(s)
  s.time++
  place(s);regrow(s)
  if(saga(s)){const at=s.map;rules.before(s);if(s.phase!=='fight'||s.map!==at)return}
  // Nobody owns the first word: whoever is counted first changes with every tick.
  const turnOf=s.time%2||saga(s)?[...s.players]:[...s.players].reverse()
  for(const p of turnOf)if(!p.dead)live(s,p)
  crowd(s)
  for(const p of turnOf)if(!p.dead)strike(s,p)
  fly(s);loot(s)
  if(s.ball)football(s)
  if(s.crown)king(s)
  if(s.bomb)ticking(s)
  if(s.mode==='lab')practice(s)
  if(saga(s))return rules.after(s)
  if(s.phase==='fight'){supply(s);judge(s)}
 }
 function live(s,p){
  const pad=s.pads[p.id]
  for(const k of ['buf','coy','stun','inv','haz','dashCd','stick','link','want','cool','grab','fall','talk','silk','flung','snap','flow','bumpT','ripe'])if(p[k]>0)p[k]--
  if(p.tied&&!--p.tied)p.tie=-1
  // The chain is over: until the body answers again, and a breath longer, nothing new can start on it.
  if(p.shut){p.inv=max(p.inv,16);p.woe=0;if(!p.stun&&!p.down&&p.held<0)p.shut=0}
  p.woe=p.stun||p.held>=0||p.down>33?p.woe+1:max(0,p.woe-6)
  if(p.furyBuf&&p.stun&&burst(s,p))return
  p.calm++
  if(p.part&&saga(s)&&rules.part(s,p)){if(s.pads[p.id])s.pads[p.id].tap=0;return}
  if(p.chain.ttl&&!--p.chain.ttl)p.chain={n:0,fam:[],ttl:0,to:-1}
  ailments(s,p)
  if(p.dead)return
  if(p.held>=0)return captive(s,p,pad)
  if(p.snap)comeback(s,p,pad)
  if(p.frozen)p.frozen--
  else control(s,p,pad)
  pad.tap=0
  travel(s,p)
  if(p.flung||p.kd&&p.stun>4)bowl(s,p)
  danger(s,p)
 }
 function ailments(s,p){
  if(p.burn){
   p.burn--
   if(p.burn%12===0){p.hp-=1.6;p.calm=0;if(p.hp<=0)perish(s,p,'flame')}
  }
  if(p.cold>0&&s.time%40===0)p.cold--
  if(p.st.regen&&p.calm>150)p.hp=min(p.max,p.hp+p.st.regen)
  if(p.st.hen&&s.phase==='fight'&&--p.hen<=0){
   p.hen=420/p.st.hen|0
   shoot(s,p,'chicken',p.x,p.y-p.h,-PI/2+p.f*.5)
  }
 }

 // ---- Control
 function control(s,p,pad){
  const {b,tap}=pad,dir=(b&RIGHT?1:0)-(b&LEFT?1:0)
  if(tap&TAUNT&&!p.talk){p.talk=100;p.line=rnd(s)*100|0;emit(s,'taunt',p.x,p.y-p.h,{a:p.id})}
  if(tap&JUMP)p.buf=8
  // Throw and fury wait for the first moment they can start instead of getting lost.
  if(tap&THROW)p.grabBuf=16
  if(p.rage>=100&&(tap&FURY||b&HIT&&b&HEAVY&&tap&(HIT|HEAVY)))p.furyBuf=45
  if(tap&(HIT|HEAVY)){p.want=13;p.wantKey=tap&HEAVY?HEAVY:HIT}
  if(p.down)return getUp(s,p,tap,dir)
  if(p.stun>0){if(tap&JUMP&&airy(p))return catchAir(s,p,dir);p.vx+=dir*.1;p.run=0;return}
  p.kd=p.splat=p.bounce=0
  if(p.chase>=0)return pursue(s,p)
  look(s,p,pad,dir)
  if(p.dash){p.dash--;p.vx=p.dashDir*(p.dashDir===p.f?13.5:11.5)*p.st.speed;p.vy=0;trample(s,p);return}
  if(tap&GUARD&&chaseStart(s,p))return
  if(tap&GUARD)p.dodge=dir?10:0
  if(p.dodge)p.dodge--
  if(p.dodge&&dir&&!p.dashCd&&(!p.act||p.act.hit)){
   p.dodge=0
   Object.assign(p,{dash:9,dashDir:dir,dashCd:48,inv:max(p.inv,9),act:null,guard:0,str:'',f:p.lock?p.f:dir})
   emit(s,'dash',p.x,chest(p),{a:p.id});return
  }
  if(p.furyBuf){p.furyBuf--;if(fury(s,p))return}
  if(['hold','fury','leash','whirl','swing'].includes(p.act?.k))return
  if(shieldUp(s,p,b,tap,dir))return
  // Held down in flight, the scarf takes the next ring by itself.
  // A miss on the ground just before the jump must not cost the ring.
  if(b&THROW&&p.ground<0&&p.act?.k==='scarf'&&wasted(s,p,dir)){p.act=null;p.silk=0}
  if(b&THROW&&!p.act&&!p.gun&&p.ground<0&&nextRing(s,p,dir)){p.silk=min(p.silk,8);if(!p.silk&&!p.grabBuf)p.grabBuf=2}
  if(p.grabBuf){p.grabBuf--;if((!p.act||p.act.hit)&&!p.grab){p.grabBuf=0;p.act=null;toss(s,p)}}
  walk(s,p,dir,b,tap)
  leap(s,p,b,dir)
  attack(s,p,b)
 }
 // Knocked into the air and left alone for a third of a second: a jump finds the feet again. A string without gaps gives no such moment.
 const airy=p=>p.ground<0&&p.calm>20&&!p.stick&&!p.kind&&p.held<0
 function catchAir(s,p,dir){
  Object.assign(p,{stun:0,kd:0,splat:0,bounce:0,flung:0,snap:0,buf:0,jumps:1,inv:max(p.inv,10),vx:p.vx*.4+dir*4,vy:min(p.vy*.3,-7)})
  emit(s,'tech',p.x,p.y-20,{a:p.id})
 }
 function shieldUp(s,p,b,tap,dir){
  if(!p.guard)p.stam=min(100,p.stam+.6)
  // A quick tap keeps the whole parry window, nobody has to hold the button for it.
  const on=b&GUARD||p.guard>0&&p.guard<p.st.parry
  if(!on||p.act||p.stam<8||!p.guard&&!(tap&GUARD)&&dir){p.guard=0;return false}
  p.guard++;p.stam-=.9
  p.run=0
  if(p.ground>=0)p.vx*=.7
  if(p.stam<8){p.guard=0;p.stam=0;p.stun=42;emit(s,'crush',p.x,chest(p))}
  return true
 }
 function look(s,p,pad,dir){
  p.lock=0
  if(p.act&&p.act.age>3)return
  if(pad.a!==null){
   p.aim=pad.a;p.f=cos(pad.a)>=0?1:-1
   return
  }
  const near=foes(s,p).sort((a,b)=>hypot(a.x-p.x,a.y-p.y)-hypot(b.x-p.x,b.y-p.y))
  const face=near[0]&&!(p.gun&&gear.weapons[p.gun.k].shot)&&p.ground>=0&&abs(near[0].x-p.x)<210&&abs(near[0].y-p.y)<70
  if(face){p.lock=1;p.f=near[0].x>=p.x?1:-1}
  else if(dir)p.f=dir
  else if(near[0]&&!(pad.b&(UP|DOWN)))p.f=near[0].x>=p.x?1:-1
  const v=(pad.b&DOWN?1:0)-(pad.b&UP?1:0)
  const want=v&&!dir?v*PI/2:atan2(v,p.f)
  const cone=v?.7:1.35
  const o=near.find(q=>abs(turn(want,atan2(chest(q)-chest(p),q.x-p.x)))<cone)
  p.aim=o?atan2(chest(o)-chest(p),o.x-p.x):want
  const loft=o&&p.gun&&gear.weapons[p.gun.k].loft
  if(loft)p.aim-=sign(cos(p.aim))*loft*min(1,abs(o.x-p.x)/520)
 }
 // On an empty road a run keeps growing. Near anybody who wants a fight it is the usual step again.
 function sprint(s,p){
  if(s.saga?s.saga.on:!arenas.maps[s.map].yard)return 0
  return p.lock||p.act||p.kind?0:clamp((p.pace-32)*.055,0,2.7)
 }
 function walk(s,p,dir,b,tap){
  const icy=p.st.slip||p.ground>=0&&world.find(q=>q.i===p.ride)?.t===I
  const slow=(p.act&&p.ground>=0?.45:1)*(p.cold?.7:1)*(p.boss?.8:1)
  const back=p.lock&&dir===-p.f
  p.pace=dir&&dir===p.f&&p.ground>=0&&!p.act?p.pace+1:0
  // Brake faster on a deliberate reversal, without cutting jumps or attack lunges.
  const planted=p.ground>=0&&!icy&&!p.act
  // The old two-tick cruise alternated between full speed and 88% of it.
  const top=(back?3.7:5.3+sprint(s,p))*p.st.speed*(twist(s,'turbo')?1.4:1)*slow*(planted?.94:1)
  const grip=icy?.16:p.ground<0?.45:planted&&p.vx*dir<0?1.5:.85
  p.run=dir
  if(!dir)p.vx*=p.ground>=0?icy?.985:.76:.975
  else if(p.vx*dir<top)p.vx+=dir*min(grip,top-p.vx*dir)
  // Friction on excess momentum must not knock a steady run below cruising speed.
  // A fast landing runs out slowly while the stick agrees; letting go still stops at once.
  else if(planted)p.vx=dir*max(top,p.vx*dir*(p.flow?.98:.88))
  else p.vx*=p.ground>=0&&!icy?.88:.992
  if(tap&DOWN&&p.ground>=0)p.fall=9
  if(b&DOWN&&p.ground<0&&p.vy>-2&&p.vy<13)p.vy+=.5
 }
 function leap(s,p,b,dir){
  const boost=1/(twist(s,'moon')||arenas.maps[s.map].gravity?1.25:1)
  if(p.buf){
   if(vault(s,p,dir))return
   if(p.wall&&(p.y>60||wide(s)>1280)&&p.ground<0&&!p.coy){
    // Whoever came fast leaves fast.
    p.vx=-p.wall*(p.bumpT?clamp(p.bump,8.5,13):8.5);trick(p);p.vy=-12*boost;p.buf=0;p.jumps=1;p.f=-p.wall
    emit(s,'jump',p.x,p.y,{a:p.id})
   }else if(p.coy||p.jumps<p.st.jumps){
    if(!p.coy&&!p.jumps)p.jumps=1
    if(p.jumps<p.st.jumps||p.coy){
     p.vy=(p.coy?-13.2:-12.2)*boost;p.jumps++;p.buf=p.coy=0;p.ground=-1
     emit(s,'jump',p.x,p.y,{a:p.id})
    }
   }
  }
  if(!(b&JUMP)&&p.vy<-5&&!p.act&&p.calm>12&&p.tied<=12)p.vy*=.82
  if(p.wall&&p.vy>2.6&&dir===p.wall)p.vy=2.6
  if(p.st.glide&&b&JUMP&&p.vy>1.6)p.vy=1.6
 }
 // Two chases a chain. A third would only keep the victim in the air for next to no damage.
 function chaseStart(s,p){
  const o=get(s,p.chain.to)
  if(!p.chain.ttl||(p.chain.runs||0)>=2||!o||o.shut||o.dead||!o.stun||o.ground>=0||hypot(o.x-p.x,o.y-p.y)>430)return false
  p.chain.runs=(p.chain.runs||0)+1
  Object.assign(p,{chase:o.id,dash:14,grip:0,act:null,guard:0,inv:max(p.inv,12)})
  emit(s,'dash',p.x,chest(p),{a:p.id})
  return true
 }
 function pursue(s,p){
  const o=get(s,p.chase),dx=o?o.x-p.x:0,dy=o?o.y-8-p.y:0,d=hypot(dx,dy)
  if(!o||o.dead||--p.dash<=0||p.dash<11&&d<52){
   if(o&&p.grip){p.grip=0;p.dash=0;p.chase=-1;return arrive(s,p,o,d)}
   if(o&&d<95){p.vx=o.vx*.5;o.vx*=.5;p.vy=o.vy=-4;p.f=dx>=0?1:-1;o.stun=max(o.stun,24)}
   else p.vy*=.3
   p.chase=-1;p.dash=0;p.jumps=1
   return
  }
  const v=min(25,d*.6)
  p.vx=dx/(d||1)*v;p.vy=dy/(d||1)*v
 }
 function trample(s,p){
  if(!p.st.ram)return
  for(const o of foes(s,p))if(!o.inv&&abs(o.x-p.x)<38&&abs(o.y-p.y)<50){
   hurt(s,o,{by:p.id,dmg:p.st.ram,kx:p.dashDir*9,ky:-6,stun:22,kind:'ram',x:p.x})
   o.inv=max(o.inv,12)
  }
 }

 // ---- Movement
 function travel(s,p){
  if(p.stick){p.vx=p.vy=0;return}
  const ride=world.find(q=>q.i===p.ride)
  if(p.ground>=0&&ride){p.x+=ride.dx;p.y+=ride.dy}
  if(!p.dash&&p.chase<0)p.vy=min(p.frozen?20:18,p.vy+gravity(s)*(p.stun?.88:1))
  if(p.stun)p.vx*=.985
  else if(p.frozen)p.vx*=.97
  const was=p.ground
  p.ground=-1;p.wall=0
  unstick(p)
  const n=ceil(max(abs(p.vx),abs(p.vy))/11)||1,vx=p.vx/n,vy=p.vy/n
  for(let k=0;k<n;k++){slide(s,p,vx);drop(s,p,vy)}
  if(p.ground>=0){p.coy=7;p.jumps=0;if(was<0&&p.act?.k!=='swing')touchDown(s,p)}
  else if(was>=0&&p.vy<0)p.coy=0
 }
 // ---- Flight. Rings, walls, windows and bodies are all things to push off from; the count ends on the ground.
 function trick(p){p.air++}
 function touchDown(s,p){
  emit(s,'land',p.x,p.y,{a:p.id})
  if(abs(p.vx)>6.5&&!p.stun)p.flow=34
  if(p.air>2&&!p.stun){p.rage=min(100,p.rage+min(18,p.air*3));emit(s,'flow',p.x,chest(p),{a:p.id,n:p.air})}
  p.air=0;p.steps=[];p.left=null
 }
 // Jump off somebody: up, and the way the stick points. The same body serves once per flight.
 function vault(s,p,dir){
  if(p.ground>=0||p.coy||p.act&&!p.act.hit)return false
  const o=foes(s,p).find(o=>!o.inv&&!o.down&&o.held<0&&!o.npc&&!p.steps.includes(o.id)&&abs(o.x-p.x)<54&&p.y<o.y+8&&p.y>o.y-o.h-34)
  if(!o)return false
  const side=dir||sign(p.x-o.x)||p.f
  p.steps=[...p.steps,o.id];trick(p)
  Object.assign(p,{vx:side*max(9,min(13,abs(p.vx)*1.05)),vy:-13,buf:0,jumps:1,silk:0,act:null,f:side})
  hurt(s,o,{by:p.id,dmg:5*p.st.melee,kx:-side*5,ky:o.ground<0?7:-3,stun:20,kind:'vault',x:p.x,stop:5})
  emit(s,'vault',p.x,p.y,{a:p.id,b:o.id,d:side});return true
 }
 function unstick(p){
  for(const q of world)if(hard(q)&&touching(q,p.x,p.y,p.w,p.h)){
   const l=p.x+p.w-q.x,r=q.x+q.w-p.x+p.w,u=p.y-q.y,d=q.y+q.h-p.y+p.h,m=min(l,r,u,d)
   if(m===u)p.y-=u
   else if(m===l)p.x-=l
   else if(m===r)p.x+=r
   else p.y+=d
  }
 }
 function slide(s,p,v){
  if(!v||!p.vx)return
  p.x+=v
  for(const q of world)if(hard(q)&&touching(q,p.x,p.y,p.w,p.h)){
   // A flying body goes through a pane, somebody walking does not.
   if(q.t===B&&p.ground<0&&abs(p.vx)>9.5&&!saga(s)){chip(s,q.i,999);p.vx*=.93;trick(p);emit(s,'pane',q.x+q.w/2,chest(p),{a:p.id,d:sign(v)});continue}
   p.x=v>0?q.x-p.w:q.x+q.w+p.w
   p.wall=sign(v);if(abs(p.vx)>3){p.bump=abs(p.vx);p.bumpT=9}
   if(p.stun&&abs(p.vx)>6.5&&splat(s,p,q))return
   if(p.stun&&abs(p.vx)>9){thud(s,p,abs(p.vx));chip(s,q.i,20);p.vx*=-.55}
   else p.vx=0
   return
  }
 }
 function thud(s,p,v){
  emit(s,'thud',p.x,chest(p),{a:p.id})
  if(s.phase==='fight'){p.hp=max(1,p.hp-min(8,v*.35));p.stun=max(p.stun,16)}
 }
 function drop(s,p,v){
  if(!p.vy)return
  const y=p.y
  p.y+=v
  for(const q of world){
   if(q.t===X||q.t===LAVA||!touching(q,p.x,p.y,p.w,p.h))continue
   if(q.t===O&&(v<0||p.fall||y>q.y+3+max(0,q.dy)))continue
   // Brushing a side is not landing on the top; the next tick pushes the body out.
   const slack=24+abs(q.dy)
   if(q.t!==O&&(v>0?y>q.y+slack:y-p.h<q.y+q.h-slack))continue
   if(v<0){p.y=q.y+q.h+p.h;p.vy=0;return}
   p.y=q.y
   floor(s,p,q)
   return
  }
 }
 function floor(s,p,q){
  if(q.t===J){p.vy=-19.5;p.jumps=1;p.coy=0;emit(s,'spring',p.x,p.y);return}
  if(p.stun&&tumble(s,p))return
  if(q.t===C&&q.i<500&&--s.blocks[q.i]===0){s.blocks[q.i]=-260;emit(s,'crack',q.x+q.w/2,q.y)}
  p.vy=0;p.ground=p.ride=q.i
 }
 function danger(s,p){
  if(p.y>850||p.x<-260||p.x>wide(s)+260)return tripOut(s,p)
  const acid=world.find(q=>(q.t===X||q.t===LAVA)&&touching(q,p.x,p.y,p.w,p.h))
  if(acid)scorch(s,p,acid.t===X?'spike':'lava',0)
  else if(p.y>lava(s))scorch(s,p,'lava',0)
  for(const w of saws(s))if(hypot(w.x-p.x,w.y-clamp(w.y,p.y-p.h,p.y))<w.r+p.w)scorch(s,p,'saw',sign(p.x-w.x)*9)
 }
 function scorch(s,p,kind,kx){
  if(kind!=='saw'){p.vy=-15;p.jumps=1}
  if(p.haz||p.dead||s.phase!=='fight'||p.inv>20)return
  p.haz=32;p.act=null;p.guard=0
  if(kx){p.vx=kx;p.vy=-9;p.stun=14}
  p.hp-=(kind==='saw'?30:26)*(p.boss?.4:1)
  p.calm=0
  if(kind==='lava')p.burn=max(p.burn,24)
  emit(s,'hit',p.x,p.y-20,{a:p.id,n:24,k:kind,big:1})
  if(p.hp<=0)perish(s,p,kind)
 }
 // Bodies keep an arm's length, so a blow is thrown at somebody and not through them. Whoever is reeling stays, the other one makes room.
 const loose=p=>!p.dead&&!p.dash&&p.held<0&&!p.down&&!['leash','whirl','hold','swing'].includes(p.act?.k)
 function crowd(s){
  for(const p of s.players)for(const o of s.players){
   if(p.id>=o.id||p.npc||o.npc||!loose(p)||!loose(o)||p.stun&&o.stun||saga(s)&&p.team===o.team&&!p.team)continue
   const low=p.ground>=0&&o.ground>=0,gap=o.x-p.x,room=(p.w+o.w)*(low&&p.team!==o.team?1.55:.95)
   if(abs(gap)>=room||p.y<=o.y-o.h||o.y<=p.y-p.h||!low&&(p.stun||o.stun))continue
   const push=(room-abs(gap))*.16*(gap<0?-1:1),a=p.stun?0:o.stun?2:1
   p.x-=push*a;o.x+=push*(2-a)
  }
 }

 // ---- Melee
 const fam=k=>gear.family[k]||k
 function begin(s,p,k){
  p.act={k,age:0,hits:[],hit:false,ang:p.aim}
  p.want=0
  const near=foes(s,p).some(o=>abs(o.x-p.x)<50&&abs(o.y-p.y)<60)
  if(k==='slam')windUp(s,p)
  else if(k==='drop'){p.vx=p.f*9.5;p.vy=-4;p.ground=-1}
  else if(k==='scarf')p.act.ang=throwAngle(s,p)
  else if(p.ground>=0&&!near)p.vx+=p.f*(fam(k)==='jab'?2.8:k==='sweep'?2.4:4.2)
  emit(s,'swing',p.x,chest(p),{a:p.id,k})
 }
 // In a chain the Meteor lines up with its victim, so the route rewards the idea, not pixel aim.
 function windUp(s,p){
  const o=p.chain.ttl&&get(s,p.chain.to)
  p.vy=-4;p.vx*=.4
  if(!o||o.dead||o.shut||!o.stun||o.ground>=0||hypot(o.x-p.x,o.y-p.y)>150)return
  p.vx=clamp((o.x-p.x)/8,-13,13);p.vy=min(-4,(o.y-34-p.y)/8-2)
  o.vx*=.2;o.vy=min(0,o.vy*.2)-1.5;o.stun=max(o.stun,20)
 }
 function attack(s,p,b){
  const g=p.gun&&gear.weapons[p.gun.k]
  if(g?.shot&&b&HIT&&!p.act)return fire(s,p,g)
  if(!p.want||g?.shot&&p.wantKey===HIT)return
  if(!p.act&&!p.link)p.str=''
  const key=p.wantKey===HEAVY?'K':'J',next=!g&&p.ground>=0&&p.str&&gear.strings[p.str+key]
  if(next){
   if(p.act&&p.act.age<=gear.moves[p.act.k][1]+1)return
   p.str+=key;return begin(s,p,next)
  }
  const k=chooseMove(p,b,g,key)
  // Outside a written string, only a blow that landed can flow into a different one.
  if(p.act&&!(p.act.hit&&fam(k)!==fam(p.act.k)&&p.act.age>gear.moves[p.act.k][1]))return
  p.str={jab1:'J',sweep:'S',body:'B',air:'A'}[k]||''
  begin(s,p,k)
 }
 function chooseMove(p,b,g,key){
  const dir=(b&RIGHT?1:0)-(b&LEFT?1:0)
  if(p.ground<0)return key==='K'?'slam':g?.move||(p.str==='A'?'air2':'air')
  if(key==='J')return g?.move||(b&DOWN?'body':'jab1')
  if(b&DOWN)return 'sweep'
  if(p.pace>20||p.act?.k!=='drop'&&p.run&&abs(p.vx)>7)return 'drop'
  return dir&&dir===-p.f?'back':'launch'
 }
 function strike(s,p){
  const a=p.act
  if(!a)return
  if(a.k==='hold')return carry(s,p,a)
  if(a.k==='leash')return leash(s,p,a)
  if(a.k==='whirl')return whirl(s,p,a)
  if(a.k==='swing')return swing(s,p,a)
  if(a.k==='grab'&&snatch(s,p,a))return
  if(p.stun||p.frozen||p.down){p.act=null;p.str='';return}
  a.age++
  const m=gear.moves[a.k]
  if(a.k==='slam')return meteor(s,p,a,m)
  if(a.k==='scarf')return lash(s,p,a,m)
  if(a.k==='fury')return charge(s,p,a,m)
  if(m[3]&&a.age>=m[0]&&a.age<=m[1])sweep(s,p,a,m)
  if(a.age===m[1]+1)p.link=m[2]-m[1]+10
  if(a.age>=m[2])p.act=null
 }

 const holds=['hold','leash','whirl']
 // ---- Throws: both bodies move as one, and the victim can slip out early.
 function seize(s,p,o,back){
  p.act={k:'hold',age:0,hits:[],hit:false,ang:0,to:o.id,back,x:o.x}
  Object.assign(o,{held:p.id,act:null,guard:0,dash:0,chase:-1,stun:0,vx:0,vy:0,f:-p.f,str:''})
  p.vx=0
  emit(s,'grip',(p.x+o.x)/2,chest(p),{a:p.id})
 }
 function captive(s,p,pad){
  const by=get(s,p.held)
  if(!by||by.dead||!holds.includes(by.act?.k)||by.act.to!==p.id){p.held=-1;return}
  if(pad.tap&THROW&&by.act.age<13){
   p.held=-1;by.act=null;p.vx=-by.f*-7;by.vx=-by.f*7;by.stun=p.stun=12
   emit(s,'parry',(p.x+by.x)/2,chest(p),{a:p.id})
  }
  pad.tap=0
 }
 function carry(s,p,a){
  const o=get(s,a.to)
  a.age++
  if(!o||o.dead||o.held!==p.id||p.stun){if(o)o.held=-1;p.act=null;return}
  p.vx=0
  const t=clamp((a.age-13)/18,0,1),side=a.back?cos(PI*t):1
  o.x=clamp(p.x+p.f*side*(38+14*sin(PI*t)),edges(s)[0],edges(s)[1])
  o.y=p.y-sin(PI*t)*(a.back?96:82);o.vx=o.vy=0;o.ground=-1
  if(a.age<32)return
  const dir=p.f*(a.back?-1:1)
  o.held=-1;p.act=null;p.cool=10;p.f=dir;p.stun=10
  const c=chainUp(s,p,o,'grab')
  hurt(s,o,{by:p.id,dmg:24*p.st.melee*p.st.toss*min(1,c.power),kx:dir*8*p.st.kb,ky:-5,stun:40,kind:'grab',x:p.x,big:1,pierce:true,stop:13,kd:1})
  Object.assign(o,{flung:36,snap:28})
  emit(s,'slam',o.x,p.y,{a:p.id})
 }
 // ---- The scarf. It catches what the hands cannot reach: a rival, a weapon, a wall.
 // Tap to pull, push the stick at the rival to fly in, hold to whirl them overhead and let go to throw.
 const silkLong=330
 // The silk follows the ring it was thrown at, however fast the thrower flies.
 const toRing=(p,h)=>{if(p.act)p.act.ring=h;return atan2(h[1]-chest(p),h[0]-p.x)}
 function throwAngle(s,p){
  const b=s.pads[p.id].b,dir=(b&RIGHT?1:0)-(b&LEFT?1:0)
  if(s.pads[p.id].a!==null)return p.aim
  const wish=saga(s)&&s.roster[p.id]&&rules.aim(s,p);if(wish||wish===0)return wish
  const pal=mate(s,p);if(pal)return atan2(chest(pal)+pal.vy*4-chest(p),pal.x+pal.vx*4-p.x)
  const lip=ledge(s,p);if(lip){p.act.lip=1;return toRing(p,lip)}
  // Up is always up, so a beam or a ledge can be reached on purpose.
  const h=b&(UP|JUMP)&&hookNear(s,p,dir)
  if(h)return toRing(p,h)
  const far=p.ground<0&&abs(p.vx)>4&&b&THROW&&nextRing(s,p,dir);if(far)return toRing(p,far)
  if(b&UP)return dir?-PI/2+dir*.75:-PI/2+p.f*.12
  const o=foes(s,p).filter(q=>(q.x-p.x)*p.f>0&&hypot(q.x-p.x,q.y-p.y)<silkLong*p.st.reach+60).sort((q,w)=>abs(q.x-p.x)-abs(w.x-p.x))[0]
  // Standing on a floor, only a ring in front counts: nobody is pulled back while running on.
  if(!o){const h=(p.ground<0||saga(s))&&hookNear(s,p,dir||(p.ground<0?0:p.f));return h?toRing(p,h):p.f>0?0:PI}
  // A small lead, so running away in a straight line does not help.
  return atan2(chest(o)+o.vy*3-chest(p),o.x+clamp(o.vx,-6,6)*6-p.x)
 }
 // Falling with nothing below: the silk looks for the nearest edge by itself.
 const adrift=p=>p.ground<0&&p.vy>1&&!world.some(q=>q.t!==X&&q.t!==LAVA&&p.x>q.x-p.w&&p.x<q.x+q.w+p.w&&q.y>p.y-24)
 function ledge(s,p){
  if(!adrift(p))return null
  const y=chest(p),far=silkLong*p.st.reach-10,spots=world.filter(q=>q.t!==X&&q.t!==LAVA&&q.w>40).map(q=>[p.x<q.x+q.w/2?q.x+7:q.x+q.w-7,q.y+min(8,q.h/2)])
  return spots.filter(h=>hypot(h[0]-p.x,h[1]-y)<far).sort((a,b)=>hypot(a[0]-p.x,a[1]-y)-hypot(b[0]-p.x,b[1]-y))[0]||null
 }
 // A friend in someone's grip or falling into nothing goes before any rival.
 const needy=o=>o.held>=0||o.ground<0&&(adrift(o)||o.stun>14)
 function mate(s,p){
  return s.players.find(o=>o!==p&&o.team===p.team&&!o.dead&&!o.npc&&!o.kind&&!o.part&&needy(o)&&hypot(o.x-p.x,o.y-p.y)<silkLong*p.st.reach)
 }
 function rescue(s,p,o,a){
  const by=get(s,o.held);if(by?.act)by.act=null
  const d=sign(p.x-o.x)||1,t=17
  Object.assign(o,{held:-1,stun:0,kd:0,down:0,flung:0,inv:max(o.inv,24),jumps:1,ground:-1,vx:clamp((p.x-d*46-o.x)/t,-22,22),vy:clamp((p.y-30-o.y)/t-gravity(s)*.5*t,-19,4),rage:min(100,o.rage+10)})
  Object.assign(p,{act:null,tie:o.id,tied:14,rage:min(100,p.rage+10)})
  if(s.roster[p.id])s.roster[p.id].tally.saves=(s.roster[p.id].tally.saves||0)+1
  emit(s,'rescue',o.x,chest(o),{a:p.id,b:o.id});return true
 }
 function lash(s,p,a,m){
  const x=p.x+p.f*14,y=chest(p)
  if(p.ground<0)p.vy=min(p.vy,1.2)
  else p.vx*=.8
  if(a.age<m[0])return
  a.tip??=[x,y]
  if(a.age===m[0])emit(s,'lash',x,y,{a:p.id})
  if(a.back){
   const dx=x-a.tip[0],dy=y-a.tip[1],d=hypot(dx,dy)
   if(d<44||a.age>60){p.act=null;p.link=0;return}
   a.tip=[a.tip[0]+dx/d*40,a.tip[1]+dy/d*40];return
  }
  if(a.ring&&!a.back)a.ang=atan2(a.ring[1]-a.tip[1],a.ring[0]-a.tip[0])
  for(let i=0;i<(a.ring?6:4)&&!a.back;i++){
   a.tip=[a.tip[0]+cos(a.ang)*8.5,a.tip[1]+sin(a.ang)*8.5]
   if(snare(s,p,a))return
   if(hypot(a.tip[0]-x,a.tip[1]-y)>silkLong*p.st.reach)a.back=1
  }
 }
 function snare(s,p,a){
  const [x,y]=a.tip
  if(saga(s)&&s.roster[p.id]&&rules.grasp(s,p,a))return true
  const pal=mate(s,p);if(pal&&abs(pal.x-x)<pal.w+18&&abs(chest(pal)-y)<pal.h*.7)return rescue(s,p,pal,a)
  const ring=a.ring&&!a.lip?hypot(a.ring[0]-x,a.ring[1]-y)<20&&a.ring:(arenas.maps[s.map].hooks||[]).find(h=>sin(a.ang)<-.3&&hypot(h[0]-x,h[1]-y)<46)
  if(ring)return hang(s,p,ring)
  // Silk stops what steel cannot: a shot caught by the scarf goes back to its owner.
  const shot=s.shots.find(q=>q.team!==p.team&&hypot(q.x-x,q.y-y)<34)
  if(shot){reflect(s,shot,p);a.back=1;emit(s,'whip',x,y,{a:p.id});return false}
  const o=foes(s,p).find(q=>!q.inv&&q.held<0&&!q.down&&!q.npc&&abs(q.x-x)<q.w+13&&y>q.y-q.h-10&&y<q.y+6)
  if(o)return caught(s,p,o,a)
  // Two scarves in the air tie a knot and drag both fighters together.
  const rival=foes(s,p).find(q=>q.act?.k==='scarf'&&q.act.tip&&!q.act.back&&hypot(q.act.tip[0]-x,q.act.tip[1]-y)<34)
  if(rival){
   for(const [q,w] of [[p,rival],[rival,p]])Object.assign(q,{act:null,vx:sign(w.x-q.x)*9,vy:-6,ground:-1,stun:16,tie:w.id,tied:12,rage:min(100,q.rage+8)})
   s.freeze=max(s.freeze,9);emit(s,'knot',x,y,{a:p.id,b:rival.id});return true
  }
  const it=!p.gun&&!p.kind&&s.items.find(q=>!q.gone&&q.k!==undefined&&hypot(q.x-x,q.y-10-y)<34)
  if(it){it.gone=true;if(it.n)p.gun={k:it.k,n:it.n};else arm(s,p,it.k);a.back=1;emit(s,'pick',x,y,{a:p.id,k:it.k});return false}
  const wall=world.find(q=>q.t!==X&&q.t!==LAVA&&(q.t!==O||sin(a.ang)<-.4)&&inside(q,x,y))
  if(!wall)return false
  // In the air or aiming up the scarf becomes a rope.
  if(a.lip)return clamber(s,p,x,y)
  if(p.ground<0||sin(a.ang)<-.4)return haul(s,p,x,y)
  a.back=1;emit(s,'spark',x,y);return false
 }
 // Up along the edge, over it and onto it. The way up is as high as the fall was deep.
 function clamber(s,p,x,y){
  const g=gravity(s),up=sqrt(2*g*max(30,p.y-y+46)),d=sign(x-p.x)||p.f
  Object.assign(p,{act:null,vx:clamp((x-p.x)/(up/g)*.9,-9,9)+d*1.2,vy:-min(24,up),ground:-1,jumps:1,coy:0,tie:-2,tied:32,at:[Math.round(x),Math.round(y)]})
  emit(s,'save',x,y,{a:p.id});return true
 }
 function haul(s,p,x,y){
  const dx=x-p.x,dy=y-chest(p),d=hypot(dx,dy)||1,v=min(19,9+d*.045)
  Object.assign(p,{act:null,vx:dx/d*v,vy:min(-6,dy/d*v-3.5),ground:-1,jumps:1,coy:0,tie:-2,tied:12,at:[Math.round(x),Math.round(y)]})
  emit(s,'hook',x,y,{a:p.id});return true
 }
 function caught(s,p,o,a){
  const front=o.guard&&(p.x-o.x)*o.f>=-8
  if(front&&o.guard<=o.st.parry){
   // The one who waited takes the scarf in hand and pulls back.
   o.stam=100;o.guard=0;if(s.roster[o.id])s.roster[o.id].tally.parry++
   emit(s,'parry',o.x+o.f*20,chest(o),{a:o.id});s.freeze=max(s.freeze,10)
   p.act=null;reel(s,o,p,3);return true
  }
  if(front){o.stam-=16;a.back=1;emit(s,'block',o.x+o.f*20,chest(o),{a:o.id});return true}
  s.freeze=max(s.freeze,6);p.f=o.x>=p.x?1:-1
  emit(s,'snag',o.x,chest(o),{a:p.id,b:o.id})
  // Too heavy to move: the scarf pulls its owner instead.
  if(o.boss||o.poise>0||o.st.size>1.35){zip(s,p,o);return true}
  p.act={k:'leash',age:0,hits:[],hit:false,ang:a.ang,to:o.id}
  if(o.held<0)Object.assign(o,{held:p.id,act:null,guard:0,dash:0,chase:-1,stun:0,vx:0,vy:0,f:-p.f,str:''})
  return true
 }
 const freed=(s,p,a)=>{const o=get(s,a.to);if(o&&!o.dead&&o.held===p.id&&!p.stun)return o;if(o?.held===p.id)o.held=-1;p.act=null;return null}
 function leash(s,p,a){
  const o=freed(s,p,a),b=s.pads[p.id].b,dir=(b&RIGHT?1:0)-(b&LEFT?1:0)
  if(!o)return
  a.age++;p.vx*=.6;if(p.ground<0)p.vy=0
  o.vx=o.vy=0
  if(a.age<5)return
  if(!(b&THROW)){o.held=-1;p.act=null;return dir===p.f?zip(s,p,o):reel(s,p,o)}
  if(a.age>=9)p.act={k:'whirl',age:0,hits:[],hit:false,ang:o.x>=p.x?0:PI,to:o.id,x:o.x-p.x,y:o.y-p.y,turns:0,spin:p.f}
 }
 // The pull ends right in front of the fists, with just enough stun for one good route.
 function reel(s,p,o,dmg=5){
  const t=15,x=p.x+p.f*50
  chainUp(s,p,o,'scarf')
  if(hurt(s,o,{by:p.id,dmg:dmg*p.st.melee,kx:0,ky:-4,stun:38,kind:'scarf',x:p.x,pierce:true,stop:4})==='miss')return
  if(o.gun&&!p.gun&&!p.kind&&!s.gift){p.gun=o.gun;o.gun=null;emit(s,'pick',p.x,chest(p),{a:p.id,k:p.gun.k})}
  o.vx=clamp((x-o.x)/t*1.1,-27,27);o.vy=clamp((p.y-6-o.y)/t-gravity(s)*.44*t,-14,10);o.ground=-1;o.f=-p.f;o.zone='gut'
  Object.assign(p,{tie:o.id,tied:14,cool:0,want:0})
  emit(s,'reel',o.x,chest(o),{a:p.id})
 }
 function zip(s,p,o){
  Object.assign(p,{act:null,chase:o.id,dash:16,grip:1,guard:0,inv:max(p.inv,10),tie:o.id,tied:16,ground:-1})
  if(!o.boss&&!(o.poise>0))o.stun=max(o.stun,22)
  emit(s,'dash',p.x,chest(p),{a:p.id})
 }
 function arrive(s,p,o,d){
  p.tie=-1;p.tied=0
  if(d>110)return
  const c=chainUp(s,p,o,'scarf'),side=sign(o.x-p.x)||p.f
  p.f=side;p.jumps=1
  hurt(s,o,{by:p.id,dmg:11*p.st.melee*c.power,kx:side*3,ky:-9,stun:36,kind:'scarfkick',melee:true,x:p.x,big:1,chain:p.chain.n,stop:9,zone:'gut'})
  p.vx=o.vx*.7;p.vy=-7.5;p.act={k:'air2',age:gear.moves.air2[0],hits:[o.id],hit:true,ang:side>0?0:PI}
 }
 // Overhead circles seen from the side. Others standing close get hit by the one on the leash.
 function whirl(s,p,a){
  const o=freed(s,p,a),b=s.pads[p.id].b,dir=(b&RIGHT?1:0)-(b&LEFT?1:0)
  if(!o)return
  a.age++;p.vx=p.vx*.7+dir*.5
  if(p.ground<0)p.vy=min(p.vy,1)
  const w=min(.36,.1+a.age*.009),was=a.ang;a.ang+=w*a.spin
  if(floorTurn(a.ang)!==floorTurn(was)){a.turns++;a.hits=[];emit(s,'whirl',p.x,chest(p)-40,{a:p.id,n:a.turns})}
  const k=min(1,a.age/12),rx=132*p.st.reach**.5,tx=cos(a.ang)*rx,ty=-78+sin(a.ang)*30,x=o.x,[l,r]=edges(s)
  o.x=clamp(p.x+a.x+(tx-a.x)*k,l,r);o.y=p.y+a.y+(ty-a.y)*k;o.vx=o.vy=0;o.ground=-1;o.f=sign(o.x-x)||o.f
  for(const q of foes(s,p)){
   if(q===o||q.inv||q.held>=0||a.hits.includes(q.id)||abs(q.x-o.x)>44||abs(chest(q)-chest(o))>74)continue
   a.hits.push(q.id)
   hurt(s,q,{by:p.id,dmg:13*p.st.melee,kx:(sign(o.x-x)||p.f)*9,ky:-8,stun:36,kind:'whirl',x:o.x,big:1,stop:6,kd:1})
  }
  if(b&THROW&&a.age<74||a.age<10)return
  // Let go while they fly the way you want and the throw is a clean one.
  const go=dir||sign(o.x-x)||p.f,fit=clamp((o.x-x)*go/(rx*w),0,1),clean=fit>.72
  o.held=-1;p.act=null;p.f=go;p.stun=6;p.silk=60
  const n=min(3,a.turns)
  hurt(s,o,{by:p.id,dmg:(12+n*4+(clean?8:0))*p.st.melee*p.st.toss,kx:go*(9+n*1.5+(clean?6:0))*p.st.kb,ky:-5,stun:46,kind:'whirl',x:p.x,big:1,pierce:true,stop:clean?15:9,kd:1})
  Object.assign(o,{flung:44,snap:34})
  if(s.roster[p.id])s.roster[p.id].tally.throws++
  emit(s,'fling',o.x,chest(o),{a:p.id,n:clean?1:0,d:go})
 }
 // ---- Lanterns and beams carry a swinging body. Tap to be pulled up, hold to swing, let go to fly.
 function hookNear(s,p,dir){
  const y=chest(p),far=silkLong*p.st.reach,d=dir||p.f
  return (arenas.maps[s.map].hooks||[]).filter(h=>h[1]<y-40&&hypot(h[0]-p.x,h[1]-y)<far&&(!dir||(h[0]-p.x)*d>-70))
   .sort((a,b)=>hypot(a[0]-p.x-d*90,a[1]-y)-hypot(b[0]-p.x-d*90,b[1]-y))[0]
 }
 // A scarf thrown at nobody just before the jump: the held finger means the ring.
 function wasted(s,p,dir){
  return !p.act.hit&&!p.act.ring&&p.act.age>3&&nextRing(s,p,dir)&&!foes(s,p).some(o=>hypot(o.x-p.x,o.y-p.y)<silkLong*p.st.reach+60)
 }
 // The next ring on the way: ahead, not the one just left.
 function nextRing(s,p,dir){
  const y=chest(p),d=dir||sign(p.vx)||p.f,far=silkLong*p.st.reach
  return (arenas.maps[s.map].hooks||[]).filter(h=>h[0]!==p.left&&h[1]<y-10&&(h[0]-p.x)*d>20&&hypot(h[0]-p.x,h[1]-y)<far).sort((a,b)=>hypot(a[0]-p.x,a[1]-y)-hypot(b[0]-p.x,b[1]-y))[0]
 }
 // What a scarf thrown right now would take. For the button and the light around a ring, never for the rules.
 function offers(s,p){
  if(!p||p.dead||p.act?.k==='swing'||p.gun)return null
  const pad=s.pads[p.id]?.b||0,dir=(pad&RIGHT?1:0)-(pad&LEFT?1:0),ring=p.ground<0&&nextRing(s,p,dir);if(ring)return {k:'ring',at:ring}
  const air=s.players.find(o=>o.part&&['fall','climb'].includes(o.part.st)&&!o.hide&&hypot(o.x-p.x,o.y-p.y)<345*p.st.reach+90);if(air)return {k:'catch',at:[air.x,air.y-air.h*.6]}
  const foe=foes(s,p).find(o=>!o.npc&&!o.inv&&abs(o.y-p.y)<90&&(o.x-p.x)*p.f>90&&(o.x-p.x)*p.f<silkLong*p.st.reach);return foe?{k:'foe',at:[foe.x,chest(foe)]}:null
 }
 // The button that ends a beating right now. For the hint on the screen and for the bots, the rules do not read it.
 const escape=p=>!p||p.dead||!p.stun||p.held>=0?0:airy(p)?JUMP:p.rage>=100&&!p.kind?FURY:0
 function hang(s,p,[x,y]){
  if(!(s.pads[p.id].b&THROW))return haul(s,p,x,y)
  const dx=p.x-x,dy=chest(p)-y,len=hypot(dx,dy),ang=atan2(dx,dy)
  p.act={k:'swing',age:0,hits:[],hit:false,ang,at:[x,y],len,rope:rope(s,x,y),spin:into(p,ang)/len}
  trick(p);Object.assign(p,{left:x,ground:-1,jumps:1,guard:0,str:''})
  emit(s,'hook',x,y,{a:p.id,n:1});return true
 }
 // All the speed goes into the circle, whichever way it came: a rope turns it, it does not eat it.
 function into(p,ang){
  const v=p.vx*cos(ang)-p.vy*sin(ang),all=hypot(p.vx,p.vy)*.86,way=sign(abs(v)>1?v:p.vx||p.f)
  return clamp(way*max(abs(v),all)+p.f*1.6,-15,15)
 }
 // High rings give a long rope and a wide arc; near the floor the feet still clear it.
 function rope(s,x,y){
  const under=world.filter(q=>q.t!==O&&x>q.x&&x<q.x+q.w&&q.y>y+60).map(q=>q.y)
  return clamp(min(600,...under)-y-60,108,155)
 }
 function swing(s,p,a){
  const b=s.pads[p.id].b,dir=(b&RIGHT?1:0)-(b&LEFT?1:0),[x,y]=a.at
  a.age++
  // The rope draws in, so the feet clear the floor: rings hang about two hundred above it.
  const was=a.len,cap=19.5/a.len;a.len+=(min(a.len,a.rope||108)-a.len)*.12;a.spin*=was/a.len
  // Pushing the way it already goes makes it grow; pushing against it brakes gently.
  const push=dir*a.spin>=0?.3:.17
  a.spin=clamp((a.spin-.62/a.len*sin(a.ang)+dir*push/a.len)*.998,-cap,cap);a.ang+=a.spin
  if(abs(a.ang)>PI){a.turns=(a.turns||0)+sign(a.ang);a.ang-=sign(a.ang)*PI*2;a.loops=(a.loops||0)+1;trick(p);emit(s,'loop',x,y,{a:p.id,n:a.loops})}
  const nx=x+sin(a.ang)*a.len,ny=y+cos(a.ang)*a.len+p.h*.62
  const blocked=world.some(q=>hard(q)&&touching(q,nx,ny-3,p.w,p.h))
  const v=a.spin*a.len;p.vx=cos(a.ang)*v;p.vy=-sin(a.ang)*v;p.ground=-1;if(abs(v)>1.5)p.f=sign(v)
  // Feet still on the ground at the start: pull up first.
  if(blocked&&a.age<30&&a.len>100){a.len-=6;a.ang-=a.spin;p.vx=p.vy=0;if(b&THROW)return}
  if(!blocked){p.x=nx;p.y=ny}
  if(kickThrough(s,p,a,v))return
  if(!blocked&&b&THROW&&!p.buf&&!p.want&&a.age<240)return
  // Momentum is kept and a little is added for a well timed release.
  p.act=null;p.silk=7;p.buf=0;p.jumps=1
  if(blocked){p.vx*=-.4;return}
  // Down on the stick lets go into a dive, everything else gets a little lift.
  p.vx=clamp(p.vx*1.22,-16.5,16.5);p.vy=b&DOWN?p.vy:clamp(p.vy*1.15-2.5,-17,-6)
  emit(s,'letgo',p.x,chest(p),{a:p.id,d:sign(v)||p.f})
 }
 // Both feet first through whoever stands in the way.
 function kickThrough(s,p,a,v){
  if(abs(v)<5)return false
  v=clamp(v,-13,13)
  for(const o of foes(s,p)){
   if(o.inv||o.held>=0||a.hits.includes(o.id)||abs(o.x-p.x-sign(v)*16)>40||abs(chest(o)-chest(p))>84)continue
   a.hits.push(o.id);const c=chainUp(s,p,o,'swing')
   const res=hurt(s,o,{by:p.id,dmg:(7+abs(v)*.8)*p.st.melee*c.power,kx:sign(v)*(5+abs(v)*.6),ky:-8,stun:40,kind:'swing',melee:true,x:p.x,big:1,chain:p.chain.n,stop:11,zone:'gut',kd:1})
   if(res==='parry')return true
   if(res==='hit')Object.assign(o,{flung:30})
  }
  return false
 }
 // A thrown body knocks over whoever stands behind it.
 function bowl(s,p){
  const by=get(s,p.by);if(!by||!p.stun||abs(p.vx)<6||p.held>=0)return
  for(const o of foes(s,by)){
   if(o===p||o.inv||o.stun||o.held>=0||o.npc||abs(o.x-p.x)>38||p.y<o.y-o.h-14||o.y<p.y-p.h)continue
   const d=sign(p.vx);hurt(s,o,{by:by.id,dmg:(p.flung?12:6)*by.st.melee,kx:d*8,ky:-7,stun:38,kind:'bowl',x:p.x,big:1,pierce:true,stop:8,kd:1})
   if(p.flung)o.flung=24
   p.vx*=.7;emit(s,'bowl',o.x,chest(o),{a:by.id})
  }
 }
 // Thrown, but not beaten: one well timed throw of the own scarf brings the victim back, feet first. It costs Fury.
 function comeback(s,p,pad){
  const by=get(s,p.by)
  if(!(pad.tap&THROW)||!by||by.dead||by===p||!p.stun||p.stick||p.kind)return
  pad.tap&=~THROW
  if(p.snap>24||p.rage<25){p.snap=0;return}
  p.rage-=25
  Object.assign(p,{snap:0,flung:0,stun:0,kd:0,splat:0,f:by.x>=p.x?1:-1})
  emit(s,'comeback',p.x,chest(p),{a:p.id});s.freeze=max(s.freeze,8)
  zip(s,p,by)
 }
 const floorTurn=v=>Math.floor(v/(2*PI))
 const edges=s=>saga(s)?[s.saga.l+20,s.saga.r-20]:arenas.maps[s.map].arena?[136,1144]:[-200,1480]

 // ---- Knock-down, floor bounce, wall splat
 function tumble(s,p){
  if(p.bounce){
   p.bounce=0;p.vy=-10.5;p.vx*=.5;p.stun=max(p.stun,42)
   emit(s,'bound',p.x,p.y,{a:p.id});return true
  }
  if(!p.kd){if(p.vy>9){thud(s,p,p.vy);p.vy*=-.4;return true}return false}
  if(p.vy>10){thud(s,p,p.vy);p.vy*=-.3;return true}
  // Speed along the floor is not lost at the first touch: the body skips once like a stone.
  if(p.kd===1&&abs(p.vx)>5){p.kd=2;p.vy=-5;p.vx*=.8;p.stun=max(p.stun,24);emit(s,'skip',p.x,p.y,{a:p.id});return true}
  p.kd=0;p.stun=0;p.down=44;p.vx*=.5
  emit(s,'fall',p.x,p.y,{a:p.id})
  return false
 }
 function getUp(s,p,tap,dir){
  p.down--;p.run=0;p.inv=max(p.inv,2);p.vx*=.86
  if(p.down<34&&p.down>16&&(dir&&tap&(LEFT|RIGHT|GUARD)||tap&JUMP)){
   p.down=0;p.inv=16
   if(dir)Object.assign(p,{dash:9,dashDir:dir})
   emit(s,'dash',p.x,p.y-20,{a:p.id})
  }
  if(!p.down)p.inv=max(p.inv,16)
 }
 // Out on the road every solid wall stops a flying enemy with a bang.
 function crash(s,p,q){
  const side=p.vx>0?1:-1
  Object.assign(p,{splat:1,stick:10,stun:max(p.stun,40),kd:0,f:-side,hp:max(1,p.hp-min(9,abs(p.vx)*.6)),vx:0,vy:0});s.freeze=max(s.freeze,6)
  emit(s,'splat',side>0?q.x:q.x+q.w,chest(p),{a:p.id,n:1,d:side});return true
 }
 function splat(s,p,q){
  if(saga(s)&&p.kind&&!p.boss&&!p.npc&&q.h>50&&!p.splat)return crash(s,p,q)
  if(!arenas.maps[s.map].arena||p.splat||s.phase!=='fight')return false
  const v=abs(p.vx),side=p.vx>0?1:0
  p.splat=1;p.vx=p.vy=0;p.stick=13;p.stun=p.shut?26:max(p.stun,44);p.kd=0;p.f=side?-1:1
  p.hp=max(1,p.hp-min(9,v*.6))
  s.walls[side]--;s.freeze=max(s.freeze,8)
  emit(s,'splat',side?q.x:q.x+q.w,chest(p),{a:p.id,n:s.walls[side],d:side?1:-1})
  if(s.walls[side]<=0&&s.kind!=='wave'&&s.mode!=='mix'||s.walls[side]<=0&&s.kind==='ko')breakWall(s,p,side)
  return true
 }
 // The second splat opens the wall and the same round goes on next door.
 function breakWall(s,p,side){
  const d=side?1:-1
  s.phase='shift';s.wait=46;s.shift={who:p.id,dir:d}
  p.stick=0;p.stun=90;p.kd=1
  for(const o of s.players)Object.assign(o,{act:null,held:-1,guard:0,dash:0,chase:-1})
  s.scene=null
  emit(s,'shift',p.x,chest(p),{a:p.id,d})
 }
 function crossing(s){
  const p=get(s,s.shift.who),d=s.shift.dir
  p.x+=d*9;p.y-=s.wait>30?3:-4
  if(--s.wait>0)return
  s.map=freshMap(s);s.walls=[2,2];s.shots=[];s.items=[]
  s.blocks=arenas.maps[s.map].solids.map(q=>q[4]===B?28:q[4]===C?38:1)
  s.time=max(0,s.time-900)
  place(s)
  const by=get(s,p.by),x=d>0?300:980
  s.players.forEach((o,i)=>{
   if(o===p||o.dead)return
   Object.assign(o,{x:o===by?x-d*110:640+d*(i*70),y:470,vx:d*3,vy:0,stun:0,inv:30,f:d,ground:-1})
  })
  Object.assign(p,{x:x+d*60,y:380,vx:d*8,vy:3,stun:60,kd:1,inv:0,f:-d,ground:-1})
  p.hp=max(1,p.hp-10)
  s.phase='fight';s.shift=null
  for(const id in s.pads)s.pads[id].tap=0
 }
 // Falling off costs health, not the round.
 function tripOut(s,p){
  if(p.boss&&saga(s)){const l=s.saga;Object.assign(p,{x:(l.l+l.r)/2,y:200,vx:0,vy:0,stun:0});return}
  if(p.npc){if(!(saga(s)&&rules.stray(s,p))){p.gone=1;p.dead=true}return}
  if(p.kind&&!p.team){Object.assign(p,{x:s.players[0].x,y:s.players[0].y-200,vx:0,vy:0});return}
  if(s.phase!=='fight'||p.team===1&&(s.kind==='wave'||saga(s)))return perish(s,p,'void')
  // With nobody to fight a fall costs the way back, nothing more.
  if(!saga(s)||s.players.some(o=>o.team===1&&!o.dead&&!o.npc&&!o.meek))p.hp-=p.max*.16
  p.calm=0
  if(p.hp<=0)return perish(s,p,'void')
  if(s.roster[p.id])s.roster[p.id].tally.falls++
  const spots=arenas.maps[s.map].spawn.filter(q=>q[1]<lava(s))
  const [x,y]=saga(s)&&rules.perch(s,p)||p.safe||(spots.length?spots:arenas.maps[s.map].spawn).slice().sort((a,b)=>abs(a[0]-p.x)-abs(b[0]-p.x))[0]
  Object.assign(p,{x,y:y-150,vx:0,vy:0,stun:0,kd:0,down:0,act:null,inv:80,jumps:1,burn:0,dash:0,chase:-1})
  emit(s,'back',x,y-150,{a:p.id})
 }

 // ---- Fury: a full bar buys one scripted beating.
 function fury(s,p){
  if(p.rage<100||p.ground<0||p.act&&!p.act.hit||p.act?.k==='hold')return false
  p.rage=0;p.furyBuf=p.want=0;p.str='';p.guard=0
  const near=foes(s,p).sort((a,q)=>hypot(a.x-p.x,a.y-p.y)-hypot(q.x-p.x,q.y-p.y))[0]
  if(near&&abs(near.x-p.x)<420)p.f=near.x>=p.x?1:-1
  p.act={k:'fury',age:0,hits:[],hit:false,ang:0}
  p.inv=max(p.inv,16);s.freeze=14
  emit(s,'fury',p.x,chest(p),{a:p.id})
  return true
 }
 function charge(s,p,a,m){
  if(a.age>=8&&a.age<=m[1])p.vx=p.f*13
  if(a.age>=8&&a.age<=m[1])for(const o of foes(s,p)){
   if(o.inv&&o.act?.k!=='fury'||o.held>=0||(o.x-p.x)*p.f<-10||abs(o.x-p.x)>64||abs(o.y-p.y)>110)continue
   if(o.guard&&(p.x-o.x)*o.f>=-8){
    hurt(s,o,{by:p.id,dmg:26,kx:p.f*10,ky:0,stun:0,kind:'fury',x:p.x,melee:true})
    p.act=null;p.vx=0;p.stun=12;return
   }
   // Fury against fury: both push, and the faster thumbs take the scene.
   const duel=o.rage>=100&&!o.stun&&o.furyBuf||o.act?.k==='fury'
   s.scene={by:p.id,to:o.id,age:duel?0:lateBeat(o),...duel?{tug:0}:{}};p.vx=0
   if(duel)o.rage=o.furyBuf=0
   Object.assign(o,{act:null,dash:0,chase:-1,down:0,kd:0,f:-p.f})
   emit(s,'scene',o.x,chest(o),{a:p.id})
   return
  }
  // A miss gives most of the bar back.
  if(a.age>=m[2]){p.act=null;p.rage=60}
 }
 // tick, move shown, damage, victim height, zone
 const beats=[[4,'jab1',6,0,'head'],[11,'jab2',6,0,'head'],[18,'body',7,0,'gut'],[27,'knee',8,0,'gut'],[37,'back',8,18,'head'],[52,'upper',12,95,'head'],[66,'air2',13,120,'gut'],[76,'slam',0,80,'head']]
 // Whoever is already being beaten gets only the end of it, for less.
 const lateBeat=o=>o.woe>30?60:0
 function struggle(s,c,p,o){
  place(s);c.age++
  const push=q=>{const pad=s.pads[q.id],n=pad.tap&(HIT|HEAVY|FURY|JUMP)?1:0;pad.tap=0;return n}
  c.tug+=push(p)-push(o)
  const [l,r]=edges(s),mid=c.mid??=clamp((p.x+o.x)/2,l+60,r-60),lean=clamp(c.tug,-12,12)*2.5
  for(const [q,d] of [[p,-p.f],[o,p.f]])Object.assign(q,{x:q.x+(mid+d*48+p.f*lean-q.x)*.3,vx:0,vy:0,f:-d,stun:0,act:{k:'fury',age:12,hits:[],hit:true,ang:0}})
  if(c.age%9===0)emit(s,'grind',mid+p.f*lean,chest(p),{a:p.id,b:o.id})
  if(c.age<130&&abs(c.tug)<12)return
  const best=c.tug>0||!c.tug&&rnd(s)<.5?p:o,rest=best===p?o:p
  p.act=o.act=null
  s.scene={by:best.id,to:rest.id,age:0};s.freeze=12
  emit(s,'scene',rest.x,chest(rest),{a:best.id})
 }
 function cinema(s){
  const c=s.scene,p=get(s,c.by),o=get(s,c.to)
  if(!p||!o||p.dead||o.dead){s.scene=null;return}
  if(c.tug!==undefined)return struggle(s,c,p,o)
  place(s);c.age++
  const i=beats.findLastIndex(q=>c.age>=q[0]-gear.moves[q[1]][0]),now=beats[max(0,i)],base=c.y??=p.y
  const [at,k,dmg,high,zone]=now
  if(p.act?.k!==k)p.act={k,age:max(0,c.age-at+gear.moves[k][0]),hits:[],hit:true,ang:p.f>0?0:PI}
  else p.act.age=min(p.act.age+1,gear.moves[k][1]+3)
  const [l,r]=edges(s),gap=high>50?40:48
  p.x=clamp(p.x+(c.age<70?p.f*.9:0),p.f>0?l:l+gap,p.f>0?r-gap:r)
  o.x+=(p.x+p.f*gap-o.x)*.4
  o.y+=(base-high-o.y)*(high?.13:.4);p.y+=(base-max(0,high-(k==='slam'?-40:14))-p.y)*(k==='air2'||k==='slam'?.25:.4)
  o.vx=o.vy=p.vx=p.vy=0;o.stun=30;o.zone=zone;o.kd=high?1:0;o.ground=high?-1:o.ground;p.ground=high>50&&k!=='upper'?-1:p.ground
  if(c.age===at&&dmg){
   o.hp=max(1,o.hp-dmg*p.st.melee)
   emit(s,'hit',o.x+p.f*-10,o.y-o.h*.65,{a:o.id,b:p.id,n:dmg,k,big:dmg>5?1:0,c:i+1,d:p.f,w:dmg>5?2:1})
   s.freeze=dmg>5?6:dmg>1?3:1
  }
  if(c.age<beats.at(-1)[0]+4)return
  // The last kick lands in the air and holds there while the world stops.
  s.scene=null;p.act={k:'spin',age:gear.moves.spin[0],hits:[],hit:true,ang:p.f>0?0:PI};p.ground=-1;p.y=min(base,o.y+6);o.inv=0
  emit(s,'slam',o.x,base,{a:p.id})
  hurt(s,o,{by:p.id,dmg:26*p.st.melee,kx:p.f*13,ky:-7,stun:38,kind:'fury',x:p.x,big:1,pierce:true,stop:26,kd:1})
  if(s.roster[o.id])o.shut=1
 }
 function sweep(s,p,a,m){
  const reach=m[3]*p.st.reach*max(1,p.st.size),ang=['katana','hammer','air','air2'].includes(a.k)?a.ang:p.f>0?0:PI
  const g=p.gun&&gear.weapons[p.gun.k]
  const x=p.x,y=chest(p)
  for(const o of foes(s,p)){
   if(a.hits.includes(o.id))continue
   const dx=o.x-x,dy=clamp(y,o.y-o.h,o.y)-y,d=hypot(dx,dy)
   if(d-o.w>reach||d>30&&abs(turn(ang,atan2(dy,dx)))>m[4])continue
   if(collide(s,p,o,m))return
   a.hits.push(o.id)
   if(evaded(s,p,o))return
   land(s,p,o,a,m,ang)
   if(p.act!==a)return
  }
  if(g?.deflect&&a.k==='katana')for(const q of s.shots)if(q.team!==p.team&&hypot(q.x-x,q.y-y)<reach+20)reflect(s,q,p)
  knockAbout(s,p,a,x+cos(ang)*reach*.65,y+sin(ang)*reach*.65,ang,m)
 }
 // A dodge started at the last moment: the blow goes through empty air and takes its owner along.
 const fresh=o=>o.inv>0&&o.dash>3&&o.chase<0
 function ripen(s,o){o.ripe=55;o.stam=100;o.rage=min(100,o.rage+8)}
 function evaded(s,p,o){
  if(!fresh(o)||o.team===p.team)return false
  ripen(s,o);o.dashCd=min(o.dashCd,14);p.act=null;p.str=''
  if(!p.boss&&!(p.poise>0)){p.stun=max(p.stun,40);p.zone='trip';p.vx=o.dashDir*-1.2}
  // Slip past, not away: the rival stays within reach of the answer.
  o.dash=min(o.dash,(p.x-o.x)*o.dashDir>0?6:2)
  if(s.players.length<3||saga(s))s.slow=26
  s.freeze=max(s.freeze,5);if(s.roster[o.id])s.roster[o.id].tally.slip=(s.roster[o.id].tally.slip||0)+1
  emit(s,'slip',o.x,chest(o),{a:o.id,b:p.id,d:sign(p.x-o.x)||1});return true
 }
 // Two blows of the same weight meet in the air: nobody gets hurt, both are thrown apart.
 function collide(s,p,o,m){
  const k=o.act&&gear.moves[o.act.k],big=m[5]>=9
  if(!k?.[3]||o.act.hit||o.stun||o.poise>0||p.poise>0||(p.x-o.x)*o.f<=0||s.tick-s.clash<100)return false
  if(o.act.age<k[0]-3||o.act.age>k[1]||k[5]>=9!==big)return false
  s.clash=s.tick
  for(const [q,d] of [[p,sign(p.x-o.x)||-p.f],[o,sign(o.x-p.x)||p.f]])Object.assign(q,{act:null,str:'',want:0,stun:big?14:7,vx:d*(big?11:6),rage:min(100,q.rage+(big?10:4))})
  s.freeze=max(s.freeze,big?16:8)
  emit(s,'clash',(p.x+o.x)/2,(chest(p)+chest(o))/2,{a:p.id,b:o.id,n:big?1:0})
  return true
 }
 function knockAbout(s,p,a,x,y,ang,m){
  if(a.hits.includes('w'))return
  for(const q of world)if(q.t===B&&(inside(q,x,y)||inside(q,p.x+p.f*26,chest(p)))){a.hits.push('w');chip(s,q.i,m[5]*2)}
  const b=s.ball
  if(b&&!a.hits.includes('b')&&hypot(b.x-p.x,b.y-chest(p))<m[3]+b.r+12){
   a.hits.push('b')
   const lob=['launch','upper','flash'].includes(a.k)?-13:-4-m[7]*.4
   kickBall(s,b,p,cos(ang)*(9+m[6]),sin(ang)*8+lob)
  }
 }
 // Variety makes a chain stronger. Repeating one family makes it fade.
 function chainUp(s,p,o,k){
  const c=p.chain
  if(c.to!==o.id){c.n=0;c.fam=[];c.to=o.id;c.dmg=0;c.bound=0;c.runs=0}
  c.n++;c.ttl=80
  if(k!=='jab2'&&k!=='air2')c.fam.push(fam(k))
  if(c.n>=14)c.out=1
  const kinds=new Set(c.fam).size,rep=max(1,c.fam.filter(f=>f===fam(k)).length)
  const tally=s.roster[p.id]?.tally
  if(tally&&c.n>tally.combo)tally.combo=c.n
  const finish=kinds>=5
  return {power:min(1.7,1+.13*(kinds-1))*.6**(rep-1)*.94**max(0,c.n-3),stun:(rep>1?.6:1)*max(.5,1.05-.04*c.n),finish,kinds}
 }
 function land(s,p,o,a,m,ang){
  if(o.inv)return
  const guarded=o.guard&&(p.x-o.x)*o.f>=-8
  const c=guarded?{power:1,stun:1,finish:false}:chainUp(s,p,o,a.k)
  const kb=m[6]*p.st.kb*(c.finish?1.9:1),x=cos(ang)>=0?1:-1
  const up=o.ground<0&&o.stun>0,bound=m[12]==='bound'&&up&&!p.chain.bound
  if(bound)p.chain.bound=1
  // A body already in the air floats a little less with every hit.
  const lift=bound?-16:up?m[11]*max(.55,1-.05*p.chain.n):m[7]
  // Speed is a weapon: a blow thrown in full flight lands heavier.
  const rush=p.ground<0?1+clamp((hypot(p.vx,p.vy)-8)*.06,0,.45):1
  const dmg=m[5]*p.st.melee*c.power*rush+(c.finish?8:0)
  const ripe=p.ripe>0&&!guarded;p.ripe=0
  const res=hurt(s,o,{by:p.id,dmg:dmg*(ripe?2:1)+(ripe?6:0),kx:x*(up&&!c.finish&&m[12]!=='kd'?min(kb,2.2):kb*rush),ky:-lift*(c.finish?1.1:1),stun:m[8]*c.stun+(c.finish?14:0)+(ripe?20:0),
   kind:c.finish?'finish':a.k,melee:true,x:p.x,big:m[9]>=8||c.finish||ripe,chain:p.chain.n,stop:c.finish?18:ripe?max(14,m[9]):m[9],zone:m[10],kd:up||m[12]||c.finish?1:0,bounce:bound?1:0})
  if(res==='hit')p.chain.dmg=(p.chain.dmg||0)+dmg
  if(res!=='hit')return
  a.hit=true
  if(ripe)emit(s,'counter',o.x,chest(o),{a:p.id,b:o.id,d:x})
  if(rush>1.15){trick(p);emit(s,'rush',o.x,chest(o),{a:p.id,d:x})}
  if(p.ground<0)p.vy=min(p.vy,-3.4)
  if(p.st.chill)chillOut(s,o,p.st.chill)
  if(gear.weapons[a.k]&&p.gun?.k===a.k)spend(s,p)
  closeChain(s,p,o,c)
 }
 // A finisher, or a ninth hit, always lets the victim go. Nobody gets juggled forever.
 function closeChain(s,p,o,c){
  if(c.finish){emit(s,'finish',o.x,chest(o),{a:p.id});s.freeze=max(s.freeze,20)}
  if(!c.finish&&!p.chain.out)return
  o.inv=max(o.inv,c.finish?34:26);o.shut=s.roster[o.id]?1:0
  if(!c.finish)o.stun=min(o.stun,8)
  p.chain={n:0,fam:[],ttl:0,to:-1,dmg:0}
 }
 function meteor(s,p,a,m){
  if(a.age>8&&p.ground<0)p.vy=max(p.vy,17)
  if(a.age>5)for(const o of foes(s,p)){
   if(o.ground>=0||a.hits.includes(o.id)||abs(o.x-p.x)>46||abs(o.y-p.y)>70)continue
   a.hits.push(o.id)
   const c=chainUp(s,p,o,'slam')
   const res=hurt(s,o,{by:p.id,dmg:m[5]*p.st.melee*c.power+(c.finish?6:0),kx:p.f*2,ky:18,stun:m[8]+8,kind:c.finish?'finish':'slam',melee:true,x:p.x,big:1,chain:p.chain.n,stop:c.finish?18:m[9],kd:1,bounce:p.chain.bound||c.finish?0:1})
   if(res==='hit'){p.chain.bound=1;p.chain.dmg=(p.chain.dmg||0)+m[5]*c.power;a.hit=true;closeChain(s,p,o,c)}
   if(p.act!==a)return
  }
  if(p.ground>=0){
   emit(s,'slam',p.x,p.y,{a:p.id})
   // Down on somebody is quick to leave, down on bare ground is an invitation.
   p.act=null;const bare=!a.hit&&!saga(s)
   for(const o of foes(s,p))if(!a.hits.includes(o.id)&&o.ground>=0&&abs(o.x-p.x)<92*p.st.reach&&abs(o.y-p.y)<40)
    hurt(s,o,{by:p.id,dmg:m[5]*p.st.melee*.8,kx:sign(o.x-p.x||p.f)*m[6]*p.st.kb,ky:-7,stun:30,kind:'slam',melee:true,x:p.x,big:1,stop:9,kd:1})==='hit'&&(a.hit=true)
   p.stun=max(p.stun,bare&&!a.hit?20:8)
   if(s.ball&&hypot(s.ball.x-p.x,s.ball.y-p.y)<110)kickBall(s,s.ball,p,sign(s.ball.x-p.x)*8,-14)
   world.filter(q=>q.t===B&&abs(q.x+q.w/2-p.x)<80&&abs(q.y-p.y)<50).forEach(q=>chip(s,q.i,28))
  }else if(a.age>80)p.act=null
 }

 // ---- Damage
 function hurt(s,o,h){
  if(o.dead||o.inv||s.phase!=='fight')return 'miss'
  const by=get(s,h.by)
  if(saga(s)&&rules.wise(s,o,h,by))return shield(s,o,h,by)
  if(o.guard&&!h.pierce&&(h.x-o.x)*o.f>=-8)return shield(s,o,h,by)
  const dmg=h.dmg*(twist(s,'glass')?3:1)*(s.kind==='bomb'?.3:1)
  if(saga(s))rules.wound(s,o,dmg)
  if(o.poise>0&&!o.broken&&!soak(s,o,h,by,dmg))return 'hit'
  const force=(1+(1-max(0,o.hp)/o.max)*.65)*(twist(s,'pinball')?2:1)/(o.st.size*(o.boss?1.35:1))
  if(o.held>=0){const q=get(s,o.held);if(q)q.act=null;o.held=-1}
  if(h.zone)o.zone=h.zone
  o.vx=o.vx*.3+(h.kx||0)*(h.melee?min(1.4,force):force)
  if(h.ky)o.vy=h.ky*(h.ky<0?min(1.35,force):1)
  if(h.ky<-1)o.ground=-1
  if(h.kd)o.kd=1
  if(h.stun>=8){o.stick=0;o.bounce=h.bounce||0;o.str=''}
  const stun=(h.stun||0)*(o.boss&&!o.broken?.45:1)
  o.stun=max(o.stun,Math.round(stun))
  if(stun>=8){o.act=null;o.guard=0;o.dash=0;o.chase=-1;o.chain={n:0,fam:[],ttl:0,to:-1};o.frozen=h.melee?0:o.frozen}
  o.hp-=dmg;o.calm=0
  o.rage=min(100,o.rage+dmg*.42*o.st.heat)
  credit(s,o,by,dmg)
  if(h.melee&&o.st.thorn&&by&&s.phase==='fight'){by.hp=max(1,by.hp-o.st.thorn);emit(s,'thorn',by.x,chest(by),{a:by.id})}
  emit(s,'hit',o.x,chest(o),{a:o.id,b:h.by,n:Math.round(dmg),k:h.kind,big:h.big?1:0,c:h.chain||0,d:sign(h.kx||1),w:h.stop>=12?3:h.stop>=8||h.big?2:1})
  const stop=(h.stop||(h.big?4:0))*(s.kind==='wave'||s.players.length>3&&!saga(s)?.5:1)
  s.freeze=max(s.freeze,stop|0)
  passBomb(s,by,o)
  if(o.woe>=mercy&&s.roster[o.id]&&stun)letGo(s,o,by)
  if(s.crown?.owner===o.id&&stun>=18)loseCrown(s,o)
  if(o.hp<=0)perish(s,o,h.kind)
  return 'hit'
 }
 // The full bar also buys a way out: pressed in the middle of a beating it throws the attacker off and keeps a part.
 function burst(s,p){
  const by=get(s,p.by)
  if(p.rage<100||p.kind||p.held>=0||!by||by.dead||hypot(by.x-p.x,by.y-p.y)>260)return false
  p.rage=40
  Object.assign(p,{furyBuf:0,want:0,stun:0,kd:0,splat:0,stick:0,bounce:0,flung:0,snap:0,woe:0,inv:max(p.inv,24),vx:0,vy:min(p.vy,-4)})
  if(!by.inv&&!by.boss)Object.assign(by,{act:null,guard:0,str:'',chase:-1,dash:0,stun:max(by.stun,22),vx:(sign(by.x-p.x)||-p.f)*10,vy:-3,chain:{n:0,fam:[],ttl:0,to:-1}})
  s.freeze=max(s.freeze,10);emit(s,'burst',p.x,chest(p),{a:p.id,b:by.id});return true
 }
 // However the blows are strung together, after this many ticks without a say the next one sets its victim free.
 const mercy=92
 function letGo(s,o,by){
  Object.assign(o,{woe:0,stun:min(o.stun,8),kd:0,flung:0,bounce:0,snap:0,splat:1,vx:o.vx*.35,vy:max(o.vy,-5),inv:max(o.inv,30),shut:1,jumps:min(o.jumps,1)})
  if(by)by.chain={n:0,fam:[],ttl:0,to:-1}
  emit(s,'free',o.x,chest(o),{a:o.id})
 }
 // Armour: big foes shrug blows off until it cracks, then they fly like everyone else.
 function soak(s,o,h,by,dmg){
  o.poise-=dmg*(h.melee?1:.6)+(h.kind==='finish'?20:0)
  if(o.poise<=0){shatter(s,o);return true}
  o.hp-=dmg;o.calm=0;credit(s,o,by,dmg)
  emit(s,'hit',o.x,chest(o),{a:o.id,b:h.by,n:Math.round(dmg),k:h.kind,big:0,c:h.chain||0,d:sign(h.kx||1),w:h.stop>=8?2:1,arm:1})
  s.freeze=max(s.freeze,min(8,h.stop||3))
  if(o.hp<=0)perish(s,o,h.kind)
  return false
 }
 function shatter(s,o){
  o.poise=0;o.broken=o.boss?210:120;o.act=null;o.warn=0;o.hide=0;o.inv=0;o.stun=max(o.stun,60);o.zone='gut'
  s.freeze=max(s.freeze,16)
  emit(s,'break',o.x,chest(o),{a:o.id})
 }
 function credit(s,o,by,dmg){
  if(!by||by===o)return
  o.by=by.id;o.byAt=s.time
  const r=s.roster[by.id]
  if(r)r.tally.dmg+=dmg
  by.rage=min(100,by.rage+dmg*.3*by.st.heat)
  if(by.st.leech&&!by.dead)by.hp=min(by.max,by.hp+dmg*by.st.leech)
 }
 function shield(s,o,h,by){
  if(o.guard<=o.st.parry){
   o.stam=100;o.inv=10;o.cool=0;o.hp=min(o.max,o.hp+o.st.heal)
   if(s.roster[o.id])s.roster[o.id].tally.parry++
   emit(s,'parry',o.x+o.f*24,chest(o),{a:o.id})
   s.freeze=max(s.freeze,10)
   ripen(s,o);if(!(s.pads[o.id]?.b&GUARD))o.guard=0
   if(h.melee&&by){
    by.act=null;by.stun=46;by.vx=o.f*4.5;by.zone='head'
    disarm(s,by);passBomb(s,o,by)
   }
   return 'parry'
  }
  o.stam-=h.dmg*1.3;o.vx+=(h.kx||0)*.5;s.freeze=max(s.freeze,h.melee?3:0);o.hp=max(1,o.hp-h.dmg*.12)
  emit(s,'block',o.x+o.f*22,chest(o),{a:o.id})
  return 'block'
 }
 function chillOut(s,o,n){
  if(o.frozen||o.boss&&rnd(s)<.6)return
  o.cold+=n
  if(o.cold<4)return
  o.cold=0;o.frozen=62;o.act=null;o.guard=0
  emit(s,'freeze',o.x,chest(o),{a:o.id})
 }
 function perish(s,p,kind){
  if(p.dead||s.phase==='outro'&&kind!=='void')return
  if(p.revive&&s.phase==='fight'){
   p.revive--;p.hp=p.max*.45;p.burn=p.frozen=p.stun=0;p.inv=70
   if(kind==='void')rise(s,p)
   emit(s,'revive',p.x,chest(p),{a:p.id})
   p.vy=-10
   return
  }
  if(p.held>=0){const q=get(s,p.held);if(q)q.act=null}
  p.dead=true;p.hp=0;p.held=-1
  const by=p.by!==p.id&&s.time-p.byAt<260?p.by:-1
  const live=s.phase==='fight'
  if(live&&s.roster[by])s.roster[by].tally.kills++
  if(live&&s.roster[p.id]&&['void','spike','lava','saw'].includes(kind))s.roster[p.id].tally.falls++
  emit(s,'ko',clamp(p.x,20,wide(s)-20),min(700,chest(p)),{a:p.id,b:by,k:kind,vx:Math.round(p.vx),vy:Math.round(p.vy)})
  disarm(s,p)
  if(s.crown?.owner===p.id)loseCrown(s,p)
  if(!live)return
  s.freeze=max(s.freeze,saga(s)&&p.kind&&!p.boss?9:p.boss&&saga(s)?30:16)
  if(s.kind==='ball'||s.kind==='crown'||s.mode==='lab')p.back=60
  if(p.st.bang)boom(s,p.x,chest(p),130,42,16,p.id)
 }
 function rise(s,p){
  const [x,y]=choose(s,arenas.maps[s.map].spawn)
  Object.assign(p,{x,y:y-140,vx:0,vy:0})
 }
 function boom(s,x,y,r,dmg,kb,owner){
  emit(s,'boom',x,y,{r})
  s.freeze=max(s.freeze,r>100?4:1)
  const o0=get(s,owner)
  for(const o of s.players){
   if(o.dead)continue
   const dx=o.x-x,dy=chest(o)-y,d=hypot(dx,dy)
   if(d>r+22)continue
   const k=1-.55*d/(r+22),ally=o0&&o.team===o0.team
   hurt(s,o,{by:owner,dmg:ally?o===o0?dmg*k*.35:0:dmg*k,kx:dx/(d||1)*kb*k,ky:(dy/(d||1)*kb*.5-kb*.55)*k,stun:ally?6:26*k,kind:'boom',x,big:r>100})
  }
  for(const q of [...world])if(q.t===B&&hypot(clamp(x,q.x,q.x+q.w)-x,clamp(y,q.y,q.y+q.h)-y)<r)chip(s,q.i,60)
  const b=s.ball
  if(b&&hypot(b.x-x,b.y-y)<r+40){b.vx+=sign(b.x-x)*kb*.8;b.vy-=kb*.7}
 }

 // ---- Weapons
 function spend(s,p){
  if(!p.gun||p.gun.n>=900)return
  if(--p.gun.n<=0){emit(s,'empty',p.x,chest(p),{k:p.gun.k});p.gun=null}
 }
 function disarm(s,p){
  if(!p.gun||s.gift||p.kind)return
  s.items.push({x:p.x,y:chest(p),vx:-p.f*3,vy:-7,k:p.gun.k,n:p.gun.n,age:0,wait:24})
  p.gun=null
 }
 function fire(s,p,g){
  if(p.cool)return
  p.cool=max(1,g.rate/p.st.rate)|0;p.want=0
  const n=g.n+p.st.multi*(g.n>1?2:1),x=p.x+cos(p.aim)*30,y=chest(p)+4+sin(p.aim)*30
  for(let i=0;i<n;i++){
   const fan=n>g.n||g.n>1?(i-(n-1)/2)*(g.n>1?g.spread/g.n*1.6:.11):0
   shoot(s,p,g.shot,x,y,p.aim+fan+(rnd(s)-.5)*g.spread)
  }
  p.vx-=cos(p.aim)*g.kick;p.vy-=sin(p.aim)*g.kick*(p.ground>=0?.4:1)
  if(p.ground<0&&g.kick>5)p.vy-=1.5
  if(s.roster[p.id])s.roster[p.id].tally.shots++
  emit(s,'shot',x,y,{a:p.id,k:p.gun.k,g:p.aim})
  spend(s,p)
 }
 function shoot(s,p,k,x,y,ang,extra){
  if(s.shots.length>90)s.shots.shift()
  const d=gear.shots[k]
  s.shots.push({k,x,y,vx:cos(ang)*d[0],vy:sin(ang)*d[0],r:d[2]*(k==='hole'?1:p.st.big),owner:p.id,team:p.team,age:0,life:d[3],bounce:p.st.bounce,
   dmg:d[4]*p.st.dmg,seen:[],open:0,...extra})
 }
 function toss(s,p){
  if(p.gun&&!s.gift){
   shoot(s,p,'thrown',p.x+p.f*20,chest(p),p.aim-p.f*.08,{gun:p.gun})
   p.gun=null;p.act=null;p.cool=16
   emit(s,'swing',p.x,chest(p),{a:p.id,k:'throw'})
   if(s.roster[p.id])s.roster[p.id].tally.throws++
   return
  }
  if(p.act)return
  // Close by the hands do the work, from afar the scarf does. Reaching up at a ring is always the scarf.
  if(s.pads[p.id].b&UP&&hookNear(s,p,0)||!foes(s,p).some(o=>o.held<0&&abs(o.x-p.x)<104&&abs(o.y-p.y)<62)){if(!p.silk){p.silk=52;begin(s,p,'scarf')}return}
  if(p.grab)return
  p.grab=26
  begin(s,p,'grab')
 }
 // The hands reach out while the body steps in. A quick blow is faster than they are, and nobody is picked out of a jump.
 function snatch(s,p,a){
  const m=gear.moves.grab
  if(a.age>m[1]||a.hit)return false
  if(p.ground>=0&&a.age<8)p.vx=p.f*7
  if(a.age<m[0])return false
  // A body that has been helpless for a while slips through the hands: no throw after throw after throw.
  const o=foes(s,p).find(q=>!q.inv&&(q.ground>=0||q.stun)&&!(s.roster[q.id]&&q.woe>55)&&q.held<0&&!q.down&&(q.x-p.x)*p.f>-20&&abs(q.x-p.x)<70*p.st.reach*max(1,q.st.size)&&abs(q.y-p.y)<62)
  if(!o)return false
  // Too heavy to lift: a hard shove which eats into the armour instead.
  if(o.boss||o.poise>0){
   a.hit=true
   hurt(s,o,{by:p.id,dmg:16*p.st.melee,kx:p.f*7,ky:0,stun:18,kind:'grab',x:p.x,big:1,pierce:true,melee:true,stop:9})
   return true
  }
  if(s.roster[p.id])s.roster[p.id].tally.throws++
  seize(s,p,o,!!(s.pads[p.id].b&(p.f>0?LEFT:RIGHT)))
  return true
 }
 function reflect(s,q,p){
  const v=hypot(q.vx,q.vy)*1.15
  q.vx=cos(p.aim)*v;q.vy=sin(p.aim)*v
  q.owner=p.id;q.team=p.team;q.age=0;q.seen=[]
  emit(s,'parry',q.x,q.y,{a:p.id})
 }
 function fly(s){
  for(const q of s.shots){
   if(!q.dead)propel(s,q)
  }
  s.shots=s.shots.filter(q=>!q.dead)
 }
 function propel(s,q){
  const d=gear.shots[q.k]
  q.age++
  if(q.k==='hole'&&q.open)return suck(s,q)
  if(q.age>q.life||q.y>900||q.x<-460||q.x>wide(s)+460)return expire(s,q)
  if(q.k==='rocket')speedUp(q,1.035,20)
  if(q.k==='flame'){q.vx*=.95;q.vy*=.95}
  if(q.k==='boomer')comeBack(s,q)
  if(q.k==='chicken')peck(s,q)
  if(get(s,q.owner)?.st.home&&q.k!=='thrown')steer(s,q,get(s,q.owner).st.home)
  q.vy+=d[1]*(gravity(s)/.62)
  const n=ceil(max(abs(q.vx),abs(q.vy))/9)||1,vx=q.vx/n,vy=q.vy/n
  for(let i=0;i<n&&!q.dead;i++){
   q.x+=vx;q.y+=vy
   const wall=world.find(w=>w.t!==X&&w.t!==LAVA&&(w.t!==O||heavy(q)&&q.vy>0&&q.y-vy<=w.y)&&inside(w,q.x,q.y))
   if(wall){strikeWall(s,q,wall,vx,vy);break}
   if(meet(s,q))break
  }
 }
 const heavy=q=>['grenade','chicken','thrown'].includes(q.k)
 function speedUp(q,k,top){if(hypot(q.vx,q.vy)<top){q.vx*=k;q.vy*=k}}
 function rival(s,q){
  return s.players.filter(o=>!o.dead&&o.team!==q.team).sort((a,b)=>hypot(a.x-q.x,a.y-q.y)-hypot(b.x-q.x,b.y-q.y))[0]
 }
 function steer(s,q,k){
  const o=rival(s,q)
  if(!o)return
  const v=hypot(q.vx,q.vy),a=atan2(q.vy,q.vx)
  const b=a+clamp(turn(a,atan2(chest(o)-q.y,o.x-q.x)),-k,k)
  q.vx=cos(b)*v;q.vy=sin(b)*v
 }
 function comeBack(s,q){
  const p=get(s,q.owner)
  if(q.age<20||!p)return
  if(q.age===20)q.seen=[]
  const a=atan2(chest(p)-q.y,p.x-q.x)
  q.vx=q.vx*.9+cos(a)*2.2;q.vy=q.vy*.9+sin(a)*2.2
  if(q.age>26&&!p.dead&&hypot(p.x-q.x,chest(p)-q.y)<34){
   q.dead=true
   if(p.gun?.k==='boomer'&&p.gun.n<900)p.gun.n++
   else if(!p.gun)p.gun={k:'boomer',n:1}
  }
 }
 function peck(s,q){
  const o=rival(s,q)
  if(!q.walk||!o)return
  q.vx=clamp(q.vx+sign(o.x-q.x)*.5,-5,5)
  if(q.age%22===0)q.vy=-6-rnd(s)*4
 }
 function strikeWall(s,q,w,vx,vy){
  chip(s,w.i,q.dmg*1.6+(q.k==='pellet'?3:0))
  q.x-=vx;q.y-=vy
  const side=q.x<=w.x||q.x>=w.x+w.w
  if(q.k==='rocket'||q.k==='flame'&&!q.bounce)return expire(s,q)
  if(q.k==='hole'){q.age=q.life;return expire(s,q)}
  if(heavy(q)||q.k==='boomer'){
   if(side)q.vx*=-.6
   else{q.vy*=-(q.k==='chicken'?.2:.5);q.vx*=.8;q.walk=1}
   if(q.k==='thrown')return settleItem(s,q)
   return
  }
  if(q.bounce>0){
   q.bounce--;q.age=max(0,q.age-25)
   if(side)q.vx*=-1
   else q.vy*=-1
   q.team=-1;q.seen=[]
   emit(s,'ping',q.x,q.y)
   return
  }
  q.dead=true
  emit(s,'spark',q.x,q.y)
  if(blasting(s,q))boom(s,q.x,q.y,62,9*q.dmg/(q.dmg+4),7,q.owner)
 }
 const blasting=(s,q)=>get(s,q.owner)?.st.blast&&q.k!=='flame'&&q.k!=='gust'
 function settleItem(s,q){
  q.dead=true
  s.items.push({x:q.x,y:q.y,vx:q.vx*.4,vy:-3,k:q.gun.k,n:q.gun.n,age:0,wait:14})
 }
 function expire(s,q){
  if(q.dead)return
  if(q.k==='hole'){q.open=150;q.vx=q.vy=0;emit(s,'hole',q.x,q.y);return}
  q.dead=true
  const o=get(s,q.owner)
  if(q.k==='grenade'||q.k==='rocket')boom(s,q.x,q.y,q.k==='rocket'?125:135,(q.k==='rocket'?38:36)*(o?.st.dmg||1),17,q.owner)
  if(q.k==='chicken')boom(s,q.x,q.y,75,16*(o?.st.dmg||1),10,q.owner)
  if(q.k==='thrown')settleItem(s,q)
 }
 function suck(s,q){
  if(--q.open<=0){q.dead=true;boom(s,q.x,q.y,150,34,19,q.owner);return}
  const pull=(o,y,k)=>{
   const dx=q.x-o.x,dy=q.y-y,d=max(40,hypot(dx,dy))
   if(d>330)return
   o.vx+=dx/d*k*(1.3-d/330);o.vy+=dy/d*k*(1.3-d/330)*1.15
  }
  for(const o of s.players)if(!o.dead&&!o.dash)pull(o,chest(o),o.id===q.owner?.45:1.15)
  for(const o of s.items)pull(o,o.y,1)
  if(s.ball)pull(s.ball,s.ball.y,1)
 }
 function meet(s,q){
  const b=s.ball
  if(b&&hypot(b.x-q.x,b.y-q.y)<b.r+q.r){
   kickBall(s,b,get(s,q.owner),q.vx*.45,q.vy*.45-2)
   if(q.k==='rocket'||q.k==='grenade')expire(s,q)
   else if(q.k!=='rail'&&q.k!=='boomer'){q.dead=true;if(q.gun)settleItem(s,q)}
   return true
  }
  for(const o of s.players){
   if(o.dead||o.team===q.team||q.seen.includes(o.id)||q.team<0&&o.id===q.owner&&q.age<3)continue
   if(q.x<o.x-o.w-q.r||q.x>o.x+o.w+q.r||q.y<o.y-o.h-14*o.st.size-q.r||q.y>o.y+q.r)continue
   if(o.inv)continue
   bite(s,q,o)
   return q.dead
  }
  return false
 }
 function bite(s,q,o){
  const d=gear.shots[q.k],v=hypot(q.vx,q.vy)||1,head=q.y<o.y-o.h*.86&&['bullet','uzi','rail'].includes(q.k)
  if(o.guard&&o.guard<=o.st.parry&&(q.x-q.vx-o.x)*o.f>=-8){
   shield(s,o,{dmg:q.dmg,x:q.x},null)
   if(q.k==='flame')q.dead=true
   else reflect(s,q,o)
   return
  }
  q.seen.push(o.id)
  if(q.k==='rocket'||q.k==='grenade'||q.k==='chicken')return expire(s,q)
  if(q.k==='hole')return expire(s,q)
  const fade=q.k==='pellet'?max(.45,1-q.age/34):1
  const stun={thrown:30,rail:20,gust:14,boomer:18,pellet:8,flame:0,uzi:2}[q.k]??5
  hurt(s,o,{by:q.owner,dmg:q.dmg*(head?1.5:1)*fade,kx:q.vx/v*d[5]*fade,ky:q.k==='gust'?-8:q.k==='thrown'?-5:q.vy/v*d[5]*.5-.6,stun,
   kind:head?'head':q.k,x:q.x-q.vx,big:q.dmg>14||q.k==='gust'})
  if(q.k==='frost')chillOut(s,o,1)
  if(q.k==='flame')o.burn=min(110,max(o.burn,36)+7)
  if(blasting(s,q))boom(s,q.x,q.y,62,8,7,q.owner)
  if(q.k==='rail'||q.k==='boomer'||q.k==='gust')return
  q.dead=true
  if(q.gun)settleItem(s,q)
 }
 function loot(s){
  const solid=world.filter(q=>q.t!==X&&q.t!==LAVA)
  for(const it of s.items){
   it.age++
   if(it.wait)it.wait--
   it.vy=min(it.k===undefined?9:7,it.vy+.35);it.vx*=.98
   it.x+=it.vx
   const y=it.y;it.y+=it.vy
   const q=solid.find(w=>it.x>w.x&&it.x<w.x+w.w&&it.y>=w.y&&y<=w.y+max(6,abs(w.dy)+2))
   if(q&&it.vy>=0){it.y=q.y;it.vy=q.t===J?-9:0;it.vx=it.vx*.8;it.x+=q.dx}
   if(!it.wait)grabItem(s,it)
  }
  s.items=s.items.filter(it=>!it.gone&&it.y<900&&it.y<lava(s)+30&&it.age<1500)
 }
 function grabItem(s,it){
  const p=s.players.find(o=>!o.dead&&!o.gun&&!o.kind&&!o.stun&&o.held<0&&!o.frozen&&abs(o.x-it.x)<36&&it.y>o.y-o.h-16&&it.y<o.y+14)
  if(!p)return
  it.gone=true
  if(it.n)p.gun={k:it.k,n:it.n}
  else arm(s,p,it.k)
  p.cool=max(p.cool,6)
  emit(s,'pick',p.x,p.y-p.h-16,{a:p.id,k:it.k})
 }
 function supply(s){
  if(s.kind==='ko'&&!arenas.maps[s.map].arena&&s.time>4500)s.flood+=.42
  if(twist(s,'hens')&&s.time%75===0){
   const p=choose(s,s.players)
   shoot(s,p,'chicken',150+rnd(s)*980,-30,PI/2,{team:-1,owner:-1,walk:1})
  }
  if(s.mode==='lab'&&s.time>1e6||s.gift||--s.drop>0||s.items.length>=(twist(s,'rain')?9:4))return
  s.drop=twist(s,'rain')?60:s.kind==='ball'?600:s.mode==='duel'||s.mode==='lab'?720:s.mode==='ko'?200+rnd(s)*170|0:330+rnd(s)*200|0
  s.items.push({x:landing(s,640),y:-30,vx:0,vy:2,k:choose(s,gear.names),n:0,age:0,wait:0})
 }

 // ---- Special rounds
 function kickBall(s,b,p,vx,vy){
  b.vx=b.vx*.3+vx;b.vy=vy;b.last=p?p.id:-1
  emit(s,'kick',b.x,b.y)
 }
 function football(s){
  const b=s.ball
  comeAlive(s)
  if(b.hold){
   if(!--b.hold)Object.assign(b,{x:640,y:260,vx:0,vy:0})
   return
  }
  b.vy+=.34;b.vx*=.992
  const n=ceil(hypot(b.vx,b.vy)/9)||1
  for(let i=0;i<n;i++){b.x+=b.vx/n;b.y+=b.vy/n;for(const q of world)if(q.t!==O)bounceOff(b,q)}
  if(b.y<b.r&&b.vy<0){b.y=b.r;b.vy*=-.7}
  for(const p of s.players)if(!p.dead)dribble(b,p)
  if(b.y>418&&(b.x<72||b.x>1208))goal(s,b,b.x<72?1:0)
  if(s.phase==='fight'&&s.time>4500){
   const [x,y]=b.score
   win(s,x===y?[]:s.players.filter(p=>p.team===(x>y?0:1)).map(p=>p.id))
  }
 }
 function bounceOff(b,q){
  const x=clamp(b.x,q.x,q.x+q.w),y=clamp(b.y,q.y,q.y+q.h),dx=b.x-x,dy=b.y-y,d=hypot(dx,dy)
  if(d>=b.r)return
  if(!d){b.y=q.y-b.r;b.vy=-abs(b.vy);return}
  const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny
  b.x=x+nx*b.r;b.y=y+ny*b.r
  if(v<0){b.vx-=1.72*v*nx;b.vy-=1.72*v*ny}
 }
 function dribble(b,p){
  const x=p.x,y=clamp(b.y,p.y-p.h-10,p.y-12),dx=b.x-x,dy=b.y-y,d=hypot(dx,dy)||1,room=b.r+p.w+3
  if(d>=room)return
  b.x+=dx/d*(room-d);b.y+=dy/d*(room-d)
  b.vx+=dx/d*1.6+p.vx*.35;b.vy+=dy/d*1.6+min(0,p.vy)*.4-.5
  b.vx=clamp(b.vx,-19,19);b.vy=clamp(b.vy,-19,19)
 }
 function goal(s,b,side){
  b.score[side]++;b.hold=80
  const r=s.roster[b.last]
  if(r&&team(s,r.id)===side)r.tally.goals++
  emit(s,'goal',b.x,b.y,{a:b.last,n:side})
  if(b.score[side]>=2)win(s,s.players.filter(p=>p.team===side).map(p=>p.id))
 }
 function comeAlive(s){
  s.players.forEach((p,i)=>{
   if(!p.dead||--p.back>0||s.phase!=='fight')return
   const r=s.roster[p.id],q=body(s,r,i)
   q.y-=120;q.inv=60
   s.players[i]=q
   emit(s,'revive',q.x,q.y-40,{a:q.id})
  })
 }
 function loseCrown(s,p){
  Object.assign(s.crown,{owner:-1,x:clamp(p.x,80,1200),y:min(chest(p),560)-40,vx:(rnd(s)-.5)*12,vy:-9,wait:26})
 }
 function king(s){
  const c=s.crown,p=get(s,c.owner)
  comeAlive(s)
  if(s.phase!=='fight')return
  if(p){
   c.x=p.x;c.y=p.y-p.h-26
   const n=c.time[p.id]=(c.time[p.id]||0)+1
   if(n>=600)win(s,[p.id])
  }else looseCrown(s,c)
  if(s.phase==='fight'&&s.time>5400)win(s,Object.keys(c.time).sort((a,b)=>c.time[b]-c.time[a]).slice(0,1).map(Number))
 }
 function looseCrown(s,c){
  const y=c.y
  c.vy=min(9,c.vy+.4);c.vx*=.98;c.x+=c.vx;c.y+=c.vy
  if(c.x<60||c.x>1220)c.vx*=-1
  const q=world.find(w=>w.t!==X&&w.t!==LAVA&&c.x>w.x&&c.x<w.x+w.w&&c.y+16>=w.y&&y+16<=w.y+8)
  if(q){c.y=q.y-16;c.vy*=-.4;c.vx*=.8;c.x+=q.dx}
  if(c.y>740)Object.assign(c,{x:640,y:60,vx:0,vy:0})
  if(c.wait){c.wait--;return}
  const p=s.players.find(o=>!o.dead&&!o.stun&&o.held<0&&abs(o.x-c.x)<36&&c.y>o.y-o.h-34&&c.y<o.y+8)
  if(p){c.owner=p.id;emit(s,'crown',c.x,c.y,{a:p.id})}
 }
 function passBomb(s,by,o){
  const b=s.bomb
  if(!b||!by||b.owner!==by.id||b.lock||o.dead)return
  b.owner=o.id;b.lock=28
  emit(s,'pass',o.x,chest(o),{a:o.id})
 }
 function ticking(s){
  const b=s.bomb
  if(!b||s.phase!=='fight')return
  if(b.lock)b.lock--
  let p=get(s,b.owner)
  if(p.dead){
   p=choose(s,s.players.filter(o=>!o.dead))
   if(!p)return
   b.owner=p.id;b.fuse=max(b.fuse,420)
  }
  if(--b.fuse>0)return
  p.revive=0;p.by=-1
  emit(s,'boom',p.x,chest(p),{r:150})
  perish(s,p,'bomb')
  b.fuse=600
 }
 function practice(s){
  comeAlive(s)
  // Broken panes come back once nobody stands there.
  if(arenas.maps[s.map].yard&&s.time%300===0)arenas.maps[s.map].solids.forEach((q,i)=>{if(q[4]===B&&!s.blocks[i]&&!s.players.some(p=>abs(p.x-q[0])<130))s.blocks[i]=20})
  for(const p of s.players){if(p.calm>100&&!p.dead)p.hp=min(p.max,p.hp+4);p.rage=min(100,p.rage+.15)}
 }
 function judge(s){
  const alive=s.players.filter(p=>!p.dead)
  if(s.kind==='wave')return horde(s,alive)
  if(s.kind!=='ko'&&s.kind!=='bomb')return
  if(s.mode==='lab')return
  if(alive.length<=1)return win(s,alive.map(p=>p.id))
  if(!arenas.maps[s.map].arena||s.kind!=='ko'||s.time<limit)return
  // Time is up: the healthiest fighter takes the round.
  const best=max(...alive.map(p=>p.hp/p.max)),top=alive.filter(p=>p.hp/p.max>best-.005)
  emit(s,'time',640,300)
  win(s,top.length===1?[top[0].id]:[])
 }
 function horde(s,alive){
  const bots=alive.filter(p=>p.team)
  if(bots.length<3&&s.reserve>0&&s.time%30===0)recruit(s,false)
  s.players=s.players.filter(p=>p.team===0||!p.dead||p.gone===undefined&&(p.gone=1))
  if(alive.length===bots.length)win(s,[])
  else if(!bots.length&&s.reserve<=0)win(s,alive.map(p=>p.id))
 }
 function plug(make){rules=make({offer,statsOf,finale,blocksOf:s=>arenas.maps[s.map].solids.map(q=>q[4]===B?28:q[4]===C?38:1),rnd,emit,person,body,begin,shoot,hurt,perish,win,shatter,boom,kindAt:i=>world.find(q=>q.i===i)?.t})}
 return {plug,bits,limit,create,step,pack,unpack,card,again,ask:place0,solids,saws,lava,chest,get,deal,offers,escape}
})()
if(typeof module!=='undefined')module.exports=Brawl
