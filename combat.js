// Only confirmed strikes teach the mirror. A retry restores the previous gate's repertoire.
let repertoire=new Map(),rhythm,shot
let combatTrace=null
const balancePreview=new URLSearchParams(location.search).get('b02')==='1'
function usesInitiative(){
 return balancePreview&&!lab&&!duel&&!pathRun.daily&&road<3
}
function hasLeader(){
 return E.some(enemy=>enemy.hp>0&&(enemy.wind>0||enemy.hold>0))
}
function canLead(actor){
 if(!usesInitiative())return true
 return attackGap<=0&&actor.x>=40&&actor.x<=W-40&&!hasLeader()
}
function advanceInitiative(elapsed){
 attackGap-=elapsed
 if(usesInitiative()&&hasLeader())attackGap=max(attackGap,.12)
}
function createCombatTrace(){
 const ids=new WeakMap(),flights=new WeakMap()
 let targetId=0,attackId=0,eventId=0,sequence=0,step=1
 let intents=[],contacts=[],reactions=[],cues=[],latest=null
 function input(action,phase,pointerId,direction=Number(!!keys.d)-Number(!!keys.a)){
  intents.push(Object.freeze({seq:++sequence,source:pointerId===null?'keyboard':'touch',
   pointerId,action,phase,direction,atMs:performance.now()}))
 }
 function identify(target){
  if(!ids.has(target))ids.set(target,++targetId)
  return ids.get(target)
 }
 function reaction(target,kind,source){
  reactions.push(Object.freeze({tick:step,kind,targetId:identify(target),source}))
 }
 function incoming(height,impulse=Math.hypot(p.dx,p.v)){
  contact(++attackId,p,'body',[p.x,height],impulse)
 }
 function contact(attack,target,zone,point,impulse,material='body'){
  contacts.push(Object.freeze({tick:step,attackId:attack,targetId:identify(target),zone,
   point:Object.freeze([...point]),impulse,material}))
 }
 function launch(target,horizontal,vertical,collided){
  if(collided&&!flights.has(collided))flights.set(collided,++attackId)
  const attack=collided?flights.get(collided):++attackId
  contact(attack,target,'body',[target.x,F-target.y-62],Math.hypot(horizontal,vertical))
 }
 function impactCue(horizontal,vertical,strength,material){
  cues.push(Object.freeze({tick:step,eventId:++eventId,kind:'impact',strength,material,
   worldPoint:Object.freeze([horizontal,vertical])}))
 }
 function finish(){
  latest=Object.freeze({tick:step++,intents:Object.freeze(intents),contacts:Object.freeze(contacts),
   reactions:Object.freeze(reactions),cues:Object.freeze(cues)})
  intents=[];contacts=[];reactions=[];cues=[]
  for(const cue of latest.cues)playImpact(cue.strength)
 }
 return {input,contact,reaction,incoming,launch,impactCue,finish,nextAttack:()=>++attackId,read:()=>latest}
}
function resetCombat(){
 rhythm={last:-Infinity,moves:[],flow:0,cooldown:0}
 shot={anticipation:0,lead:0,duck:0,angle:0}
 soundstage.level(1)
}
function rememberStrike(move){
 if(lab||storm)return
 let gap=clock-rhythm.last
 if(gap<.085)return
 if(gap>.85)rhythm.moves=[]
 rhythm.last=clock
 if(!duel)campaign.strike(move)
 rhythm.moves.push(move)
 if(rhythm.moves.length>3)rhythm.moves.shift()
 if(!duel&&road<44)learnSequence()
 if(rhythm.moves.length<3||rhythm.cooldown>0||new Set(rhythm.moves).size<3)return
 endSlow()
 rhythm.flow=1.05;rhythm.cooldown=4.5
 rhythm.moves=[]
}
function learnSequence(){
 if(rhythm.moves.length<2)return
 for(let size=2;size<=rhythm.moves.length;size++){
  const key=rhythm.moves.slice(-size).join('/')
  repertoire.set(key,(repertoire.get(key)||0)+1)
 }
}
function mirrorMoves(){
 const best=[...repertoire].sort(([a,n],[b,m])=>m*b.split('/').length-n*a.split('/').length)
 const moves=best.slice(0,4).flatMap(([key])=>key.split('/'))
 const copy={upper:'thrust',knee:'dash',kick:'dash',cross:'thrust',swing:'thrust',spin:'sweep',rush:'dash',turn:'sweep',throw:'slam',send:'dash',counter:'dash'}
 return moves.length?moves.map(m=>copy[m]||m):['dash','sweep','slam']
}
function flowTempo(dt){
 rhythm.cooldown=max(0,rhythm.cooldown-dt)
 if(storm||p.stun>0)rhythm.flow=0
 rhythm.flow=max(0,rhythm.flow-dt)
 if(!rhythm.flow)return 1
 return .26+.74*(1-clamp(rhythm.flow/.22,0,1))
}
function flowHud(){
 if(!rhythm.flow)return
 const y=H>W?H*.22:193
 line(g,ink,30,W/2-127,y,W/2+127,y)
 label(duel?'FLOW  ·  WYBIERZ CIOS':'FLOW  ·  WYBIERZ CEL',W/2,y+5,16,gold)
 line(g,gold,3,W/2-122,y+13,W/2-122+244*rhythm.flow/1.05,y+13)
}
function chooseSide(dir){
 if(!rhythm.flow||duel)return
 mark=E.filter(a=>a.hp>0&&(a.x-p.x)*dir>0).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0]||null
 if(mark!==lock)lock=null
 if(mark)p.f=dir
}
// The first tap owns the next strike. A swipe can replace only the follow-up.
// Blink cancels offense and waits at most 100 ms of simulation for a legal step.
function bufferMove(k){
 if(!lab&&k==='l'){
  const lock=p.lockedStrike?p.anim-.07:0
  if(max(p.dash,lock)>.1)return
  queue=[{k,until:clock+.1}]
  return
 }
 const move={k,until:clock+.24}
 if(k==='k'&&!lab)move.aim=Number(!!keys.d)-Number(!!keys.a)
 if(!lab&&'kirs'.includes(k)&&queue[0]?.k==='j'&&!queue[0].pursuit){
  queue[1]=move
  return
 }
 queue=[move]
}
function moveReady(a){
 const k=queue[0]?.k
 if(!k)return false
 if(k==='l'&&!lab)return pathRun.canBlink()
 if(pendingBlow&&k!=='l')return false
 return a.cd<=0||k==='w'||k==='u'||k==='l'&&a.dash<=0||'kirs'.includes(k)&&a.cd<.094
}
function attackInput(){
 if(lab)return {k:'j'}
 if(keys.arrowdown)return {k:'s'}
 if(keys.arrowup)return {k:'r'}
 const dir=Number(!!keys.d)-Number(!!keys.a)
 if(!duel&&!rhythm.flow&&dir*p.speed< -100)return {k:'j',style:'turn',dir}
 if(!duel&&!rhythm.flow&&abs(p.speed)>285)return {k:'j',style:'rush',dir:Math.sign(p.speed)}
 return {k:'j'}
}
function contextualStrike(input){
 const turn=input.style==='turn'
 p.f=input.dir
 p.lockedStrike=false
 p.speed=turn?0:p.speed*.68
 p.dx=p.f*(turn?205:465)
 strike(p,turn?'kick':'cross',turn?.31:.23)
 p.cd=p.duration*.74
 pendingBlow={...beginContact('light'),pose:p.pose,old:seq,style:input.style}
 pendingBlow.weight=turn?.32:.28
 announce(turn?'KOP Z OBROTU':'Z ROZPĘDU',.36)
}
// Kick a juggled opponent into the lane. Read the direction at button-down,
// then recheck the target at execution. The foot must still make contact.
function canDrive(a,dir){
 return !lab&&!duel&&!storm&&a&&a===lock&&a.hp>0&&follow>0&&clock<a.driveUntil&&
  p.y>20&&a.y>18&&a.stun>0&&!a.flight&&abs(a.y-p.y)<56&&
  (a.x-p.x)*dir>0&&abs(a.x-p.x)<166
}
function startDrive(a,dir){
 const gap=abs(a.x-p.x)
 p.f=dir
 p.dx=dir*clamp((gap-76)*12+dir*a.dx*.68,0,940)
 p.v=a.v
 p.lockedStrike=true
 p.cd=.285
 strike(p,'kick',.34)
 pendingBlow={...beginContact('send',.125),pose:'kick',old:seq,air:true,strength:.125,drive:a}
 a.driveUntil=0
 boom(480,.15,.09)
}
function driveContact(a){
 const speed=clamp(1130*82/a.mass,660,1220)
 a.dx=p.f*speed
 a.v=-clamp(a.y*2.35,145,440)
 a.stun=max(a.stun,.59)
 a.launched=false
 a.tumble=.46
 a.spring.chest.v-=p.f*a.f*11
 p.v=215;p.dx=-p.f*260
 // The ordinary flight system handles the floor, wall, props and secondary hits.
}
function chaseLaunch(){
 if(!lock||lock.hp<=0||follow<=0||lock.y<32||!lock.launched||abs(lock.x-p.x)>380)return false
 const face=Math.sign(lock.x-p.x)||p.f
 p.f=face;p.v=lock.v;p.inv=.22;p.dash=.32;p.cd=.12
 beginDash(lock.x+lock.dx*.09-face*54,max(0,lock.y+lock.v*.13-14))
 strike(p,'dash',.13);lock.launched=false
 announce('POŚCIG',.35)
 return true
}
function wallThrow(a,dir){
 if((dir>0?W-a.x:a.x)>115)return false
 a.x=dir>0?W-26:26
 knock(a,37,dir,830,120)
 combatTrace?.launch(a,a.dx,a.v)
 collideWall(a,dir)
 announce('O ŚCIANĘ',.45)
 return true
}

const tactics={boxer:'BOKSER',wrestler:'ZAPAŚNIK',fencer:'SZERMIERZ',berserker:'BERSERKER',giant:'KOLOS',hunter:'ŁOWCA',coward:'TCHÓRZ',veteran:'WETERAN'}
function assignTactic(a){
 if(a.beast||a.type===3||a.shield||a.role==='slinger'||road<1)return
 let choices={
  brawler:['boxer','wrestler','coward'],runner:['hunter','berserker'],
  brute:['giant'],lancer:['fencer'],sweeper:['veteran']
 }
 let pool=choices[a.role]
 if(!pool)return
 a.tactic=pool[a.id%pool.length]
 if(a.tactic==='giant')a.mass=185
 if(a.tactic==='fencer')a.weapon=gear(0)
 a.guardUntil=0
}
function predicts(move){
 const last=rhythm.moves.at(-1)
 if(!last)return false
 let best=0,expected
 for(let [key,count] of repertoire){
  let pair=key.split('/')
  if(pair.length===2&&pair[0]===last&&count>best){best=count;expected=pair[1]}
 }
 return best>=2&&expected===move
}
function holdsGuard(enemy){
 return enemy.hp>0&&!(enemy.stun>0||enemy.fall>0||enemy.y>0||enemy.offer>0||enemy.guardUntil>clock)&&
  (p.x-enemy.x)*enemy.f>=0&&(enemy.tactic==='giant'||enemy.tactic==='fencer'&&!!enemy.weapon)
}
function stanceGuard(enemy,attack,contact){
 if(!holdsGuard(enemy)||attack.kind!=='light'||contact?.part==='leg')return false
 const blade=enemy.tactic==='fencer'
 const [pointX,pointY]=contact?.point||[enemy.x+enemy.f*35,F-76]
 combatTrace?.reaction(enemy,blade?'deflect':'brace',attack.pose)
 burst(pointX,pointY,blade?'#fff6b8':gold,10)
 enemy.spring.chest.v=blade?-12:-5
 p.dx=enemy.f*(blade?245:145)
 p.cd=max(p.cd,blade?.24:.18)
 stopT=max(stopT,.022)
 boom(blade?880:165,.09)
 return true
}
function defend(a,attack,contact){
 if(usesInitiative()&&(a.tactic==='fencer'||a.tactic==='giant'))return stanceGuard(a,attack,contact)
 if(!a.tactic||a.stun>0||a.wind>0||a.guardUntil>clock||attack.kind!=='light')return false
 if((p.x-a.x)*a.f<0||a.y>0)return false
 const move=attack.style||attack.pose
 let read=a.tactic==='veteran'&&predicts(move)
 let slip=a.tactic==='boxer'&&move==='jab'
 let parry=a.tactic==='fencer'&&a.weapon
 if(!read&&!slip&&!parry)return false
 combatTrace?.reaction(a,read?'predict':slip?'slip':'deflect',move)
 a.guardUntil=clock+1.45
 a.dx=-a.f*(slip?360:120);a.spring.chest.v=-17
 if(parry){p.dx=-p.f*255;p.cd=.24;boom(880,.12)}
 if(read||parry||rhythm.moves.includes(move))startWind(a,'dash',175,.27,112)
 announce(read?'CZYTAM CIĘ':parry?'PARADA':'UNIK',.32)
 return true
}
function startWind(a,move,reach,wind,travel){
 if(!canLead(a))return
 a.move=move;a.reach=reach;a.originX=a.x;a.aimX=clamp(a.x+a.f*reach,15,W-15)
 a.travel=min(travel,max(0,abs(p.x-a.x)-54));a.dx=0;a.pattern++
 a.wind=a.windMax=wind
 attackGap=wave<4?.45:wave<10?.35:.28
}
function enemyThrow(a){
 if(p.inv>0||p.y>34||abs(p.x-a.x)>80||grab||storm)return
 recoil(p,18);p.stun=.62;p.inv=.85
 p.dx=p.speed=p.v=0
 a.hold=.19;strike(a,'grip',.2)
 combatTrace?.reaction(p,'hold','grapple')
}
function finishThrow(a,d){
 if(p.stun<=0||storm||abs(p.x-a.x)>100){
  a.hold=0
  return
 }
 a.hold=max(0,a.hold-d)
 let u=1-a.hold/.19
 p.x=clamp(a.x+a.f*55*cos(PI*u),30,W-30)
 p.y=106*sin(PI*u*.8)
 if(a.hold)return
 p.hp-=11;p.fall=.64;p.dx=-a.f*830;p.v=330
 combatTrace?.incoming(F-p.y-50)
 strike(a,'throw',.32);impact(p.x,F-p.y-50,2,-a.f)
}
function aggression(a){
 return a.tactic==='berserker'?1+.75*(1-a.hp/a.max):1
}
function advanceTo(a,x,d,speed){
 const gap=x-a.x
 a.run=Math.sign(gap);a.f=a.run||a.f
 a.x+=a.run*min(abs(gap),d*speed)
}
function flank(a,d){
 if(a.flank){
  advanceTo(a,a.flank,d,410)
  if(!a.y||abs(a.x-a.flank)<8)a.flank=0
  return true
 }
 if(a.y||a.cd>0||a.wind>0||a.tactic!=='hunter')return false
 const ally=E.find(b=>b!==a&&b.hp>0&&abs(b.x-p.x)<150&&(b.tactic!=='hunter'||b.id<a.id))
 if(!ally)return false
 if(pendingBlow&&p.f*(ally.x-p.x)>0){
  a.f=Math.sign(p.x-a.x)||a.f
  if(abs(a.x-p.x)<244)startWind(a,'dash',244,.31,168)
  else advanceTo(a,p.x,d,370)
  return true
 }
 let sign=Math.sign(p.x-ally.x)||1
 if((a.x-p.x)*sign<0&&abs(a.x-p.x)<165&&p.x+sign*110>25&&p.x+sign*110<W-25){
  a.flank=p.x+sign*110;a.v=620;a.y=1;a.cd=.86
 }else advanceTo(a,clamp(p.x+(Math.sign(a.x-p.x)||1)*154,25,W-25),d,185)
 return true
}
function flee(a,d){
 const edge=a.x<W/2?30:W-30
 advanceTo(a,edge,d,330)
 if(clock<a.fleeUntil)return true
 a.fleeUntil=0
 if(a.tactic==='coward'&&!a.weapon&&a.id%2===0)a.weapon=gear(1)
 return false
}
function witnessDefeat(){
 for(let fallen of E){
  if(fallen.hp>0||fallen.witnessed||fallen.spared)continue
  fallen.witnessed=true
  for(let a of E){
   if(a.type===3||a.beast||a.hp<=0||a===grab)continue
   if(a.tactic==='coward'||road>=36&&abs(a.x-fallen.x)<260){
    a.fleeUntil=clock+1.25;a.wind=0
   }
  }
 }
}
function rescue(a,d){
 const ally=E.find(b=>b!==a&&b.hp>0&&b.type!==3&&!b.beast&&!b.saved&&b.hp<b.max*.3&&abs(b.x-a.x)<260&&b!==grab)
 if(!ally)return false
 if([p,...E].some(b=>b.hp>0&&(b.x-a.x)*(b.x-ally.x)<0))return false
 if(abs(ally.x-a.x)>64)advanceTo(a,ally.x,d,240)
 else{
  ally.saved=true;ally.hp=min(ally.max,ally.hp+18);ally.fleeUntil=clock+1
  ally.wind=0;a.cd=.8;strike(a,'take',.46);announce('TRZYMAJ SIĘ!',.6)
 }
 return true
}
function morale(a,d){
 if(road<20||a.type===3||a.beast||a.y||a.wind>0||a.saved)return false
 if(a.hp<a.max*.2&&a.id%2===0){
  pathRun.spare(a)
  announce('PODDAJĘ SIĘ',.65)
  return true
 }
 return road>=26&&a.hp>a.max*.5&&a.id%3===1&&rescue(a,d)
}
function tacticsStep(a,d){
 if(a.hold){finishThrow(a,d);return true}
 if(a.wind>0||a.anim>0)return false
 if(a.fleeUntil)return flee(a,d)
 if(morale(a,d)||flank(a,d))return true
 if(a.tactic==='fencer'&&abs(a.x-p.x)<105&&a.cd>.1){
  advanceTo(a,a.x+Math.sign(a.x-p.x)*60,d,225)
  a.f=Math.sign(p.x-a.x)||a.f
  return true
 }
 return false
}
function alliesBlock(a){
 if(a.move!=='thrust'&&a.move!=='dash')return false
 return E.some(b=>b!==a&&b.hp>0&&b.y<64&&(b.x-a.x)*a.f>0&&(p.x-b.x)*a.f>0)
}

function cameraBeat(x,dir,level,angle){
 shot.angle=angle
 if(level<2)return
 shot.lead=dir*min(120,level*35)
 if(level===3){
  shot.duck=.38
  if(!duel)stoneChips(x,dir)
 }
}
function stoneChips(x,dir){
 chips=chips.filter(v=>clock-v.start<1)
 for(let i=0;i<9;i++)chips.push({x,y:F-4,dx:dir*random()*320,v:80+random()*210,start:clock,col:i%2?'#76665a':'#42383a',s:2+random()*4})
}
function directionFrame(d){
 shot.duck=max(0,shot.duck-d)
 shot.lead*=Math.exp(-d*6)
 let strong=pendingBlow?.kind==='send'||pendingBlow?.kind==='slam'||duel&&phase==='rush'&&choice==='power'
 let near=strong&&E.some(a=>a.hp>0&&abs(a.x-p.x)<190)
 shot.anticipation=lerp(shot.anticipation,near?.055:0,1-Math.exp(-d*25))
 const mix=near?.73:storm?.84:1
 soundstage.level(min(mix,1-shot.duck*.5)*(duel?1:campaign.gain()))
}
function footwork(a){
 if(a.y||abs(a.speed)<260)return
 const step=Math.floor(a.step/PI)
 if(step===a.footstep)return
 a.footstep=step
 groundPuff(a.x-Math.sign(a.speed)*20,3)
}
// A deliberate target choice buys one pursuit. Keep the attack buffered through travel.
function flowPursuit(k,input){
 if(!rhythm.flow||!mark||mark.hp<=0||!['j','k','r','s','q'].includes(k)||input.pursuit)return false
 const gap=mark.x-p.x,range=abs(gap)
 if(mark.x<24||mark.x>W-24||range>440||range<110&&abs(p.y-mark.y)<65)return false
 p.f=Math.sign(gap)||p.f
 lock=mark;follow=.62;rhythm.flow=0
 p.inv=max(p.inv,.17);p.cd=.09;p.v=mark.v
 beginDash(mark.x+clamp(mark.dx*.09,-32,32)-p.f*92,max(0,mark.y+mark.v*.1-9))
 strike(p,'dash',.13)
 queue.unshift({...input,k,pursuit:true,until:clock+.35})
 boom(440,.13,.09)
 return true
}
function drawPursuit(){
 if(!rhythm.flow||duel||storm)return
 for(let a of E){
  if(a.hp<=0||a.x<24||a.x>W-24||abs(a.x-p.x)>440)continue
  let chosen=mark===a,x=a.x,y=F-a.y-(a.beast?62:76)
  let r=(chosen?44:32)+3*sin(t*16)
  g.save();g.translate(x,y);g.rotate(t*1.6)
  g.globalAlpha=chosen?1:.6
  for(let i=0;i<4;i++){
   g.rotate(PI/2)
   line(g,ink,6,r,-9,r,9)
   line(g,chosen?'#faffbb':gold,3,r,-9,r,9)
  }
  g.restore()
 }
}
