for(let count=1;count<=8;count++)$('labCount').add(new Option(`1 na ${count}`,count))
for(let select of $('labBar').querySelectorAll('select')){
 select.onchange=()=>{
  select.blur()
  openLab(lab.modern)
 }
}
labEntry.onclick=()=>openLab(true)
$('engine').onclick=()=>openLab(!lab.modern)
$('resetLab').onclick=()=>openLab(lab.modern)
$('labSound').onclick=()=>{
 speaker.click()
 motor.classList.remove('live')
 labSoundState()
}
function labSoundState(){
 $('labSound').hidden=!lab.fight
 $('labSound').textContent=mute?'♪ ×':'♪'
 $('labSound').setAttribute('aria-pressed',String(!mute))
}
$('leaveLab').onclick=()=>{
 lab=null
 $('labBar').hidden=true
 ult.hidden=speaker.hidden=hapt.hidden=false
 pause.textContent='Ⅱ'
 screen('menu')
}

function bodyPhysics(mass){
 const spring={}
 for(let part of ['neck','chest','hip','arm','leg'])spring[part]={x:0,v:0}
 return {mass,spring,speed:0,drop:0,support:0,fall:0,brace:0}
}
function sparringBody(x,type,mass){
 const body=actor(x,type)
 body.mass=mass
 body.max=type?Math.round(mass*.62):100
 body.hp=lab.fight?body.max:Infinity
 return body
}
function labOpponent(_,i){
 const side=i%2?-1:1
 const distance=92+Math.floor(i/2)*min(88,(W/2-128)/3)
 const weights={light:55,normal:82,heavy:125}
 const mass=weights[$('labMass').value]||[82,55,125][i%3]
 const a=sparringBody(p.x+side*distance,1,mass)
 a.f=-side;a.id=i;a.pattern=0
 a.cd=.8+i*.21
 return a
}
function openLab(modern){
 const count=Number($('labCount').value)
 lab={modern,attack:null,elapsed:0,count,fight:$('labMode').value==='fight',result:''}
 duel=false;resetArena();endSlow();wipe()
 resetDrive();spinVictims=[];walls=[1,1];chips=[];stones=[]
 slowReady=false;lock=null;ghosts=[];rings=[];fx=[];landDust=[];echoes14=[]
 clock=chain=seq=spinTime=airCount=follow=counter=energy=storm=road=night=0
 score=combo=best=life=alarm=shake=stopT=pulse=0
 attackGap=0;wait=0
 p=sparringBody(count===1?W/2-46:W/2,0,75)
 E=Array.from({length:count},labOpponent)
 $('engine').textContent=modern?'FIZYKA: NOWA ⇄':'FIZYKA: STARA ⇄'
 $('labBar').hidden=false
 speaker.hidden=hapt.hidden=ult.hidden=$('extra').hidden=true
 labSoundState()
 screen('play')
 for(let a of [p,...E])fighter(a,1,0)
}
function labScreen(m){
 mode=m
 menu.hidden=true;pause.hidden=false;pad.hidden=!touch||m!=='play'
 pause.textContent=m==='play'?'Ⅱ':'▶'
 keys={};queue=[];resetStick()
 if(lab.modern)resetDrive()
 else releaseKey('j',true)
 music.pause()
 if(master)master.gain.value=lab.fight&&!mute&&m==='play'?.91:0
 if(lab.fight&&m==='play')audio()
 else for(let i=1;i<=3;i++)$('hit'+i).pause()
 motor.classList.remove('live')
}
function labKey(k){
 if(k==='f')$('engine').click()
 if(k==='t')$('resetLab').click()
 if(lab.result&&k==='enter')openLab(lab.modern)
 return lab.result||['f','t','u','h','e'].includes(k)
}
function labTarget(dir=Number(!!keys.d)-Number(!!keys.a)){
 if(dir){
  const side=E.filter(a=>a.hp>0&&(a.x-p.x)*dir>0)
  if(side.length)return side.reduce((a,b)=>abs(a.x-p.x)<abs(b.x-p.x)?a:b)
 }
 return nearest()
}
function labWind(a,d){
 a.wind=max(0,a.wind-d)
 if(a.wind)return
 strike(a,a.move==='sweep'?'sweep':'jab',.23)
 a.anim*=.63
 a.cd=.85+a.mass/140
 if(!lab.modern&&p.inv<=0&&abs(a.x-p.x)<116&&p.y<(a.move==='sweep'?38:90)){
  p.hp-=8;p.inv=.65;p.stun=.16;p.dx=a.f*335
  recoil(p,14)
 }
}
function labChallenge(a,gap){
 if(a.cd>0||attackGap>0||gap>12||p.y>70)return
 if(E.some(b=>b!==a&&b.hp>0&&b.y<75&&(a.x-b.x)*(p.x-b.x)<0))return
 const low=a.pattern%3===1
 startWind(a,low?'sweep':'jab',105,.32+a.mass*.0018,0)
 attackGap=.85
}
function labPartner(a,d){
 a.run=0
 a.x=clamp(a.x,25,W-25)
 if(a.wind>0)return labWind(a,d)
 if(a.stun>0||a.y>0||a.fall>0||abs(a.dx)>60)return
 a.f=Math.sign(p.x-a.x)||a.f
 const distance=abs(p.x-a.x)
 const rank=E.filter(b=>b!==a&&b.hp>0&&(b.x-p.x)*a.f<0&&abs(b.x-p.x)<distance).length
 let gap=distance-92-64*rank
 if(lab.fight&&!rank)labChallenge(a,gap)
 if(gap>0){
  a.run=a.f*min(1,gap/20)
  a.x+=a.run*160*d*Math.sqrt(82/a.mass)
 }
}
function labStatus(a){
 const y=F-a.y-150
 if(lab.fight){
  line(g,ink,7,a.x-21,y,a.x+21,y)
  if(a.hp>0)line(g,a===p?'#4adba3':red,4,a.x-20,y,a.x-20+40*a.hp/a.max,y)
 }
 if(a.wind>0)label(a.move==='sweep'?'↑':'!',a.x,y-10,23,red)
 else if(a===mark)label('▼',a.x,y-10,16,red)
}
function labFinish(){
 if(!lab.fight||p.hp>0&&E.some(a=>a.hp>0))return
 p.hp=max(0,p.hp)
 lab.result=p.hp<=0?'K.O.':'WYGRANA'
 pad.hidden=pause.hidden=true
 resetDrive();resetStick();queue=[]
}
function drawLab(){
 g.fillStyle='#ffedce';g.fillRect(0,0,W,H)
 g.fillStyle=ink;g.fillRect(0,F,W,H-F)
 for(let a of [...E,p]){
  if(!lab.modern&&mode==='play')fighter(a)
  let bones=a.rig,col=a===p?ink:a.mass>100?'#48335d':a.mass<70?'#176365':'#772f29'
  labStatus(a)
  g.save();g.translate(a.x,F-a.y-52);g.scale(a.f,1)
  if(a.hp<=0)g.globalAlpha=.32
  const width=Math.sqrt(a.mass/82)
  for(let n of [10,14,2,6]){
   let root=n>6?a.hip:bones.slice(0,2)
   line(g,col,(n>6?12:10)*width,...root,...bones.slice(n,n+4))
   dot(g,bones[n+2],bones[n+3],7,col)
  }
  line(g,col,17*width,...a.hip,bones[0],bones[1],...a.head)
  dot(g,...a.head,18,col)
  g.translate(...a.hip);g.rotate(a.twist||0)
  line(g,a===p?red:gold,4,-9,0,9,0)
  g.restore()
 }
 if(lab.result){
  label(lab.result,W/2,F*.52,48,ink)
  label('RESET  ·  REWANŻ',W/2,F*.52+32,19,red)
 }else if(lab.fight){
  label(`POZOSTAŁO: ${E.filter(a=>a.hp>0).length} / ${lab.count}`,W/2,F*.36,20,ink)
  if(alarm>0)label(notice,W/2,F*.36+30,19,red)
 }
 if(!touch)label('J  ATAK     K  WYBICIE     I  KOPNIĘCIE     S  PODCIĘCIE     L  DOSKOK     F  FIZYKA',W/2,F+44,min(16,W/50),gold)
}

// Duration in seconds, striking joint in the rig, and fraction of mass behind the blow.
const labMoves={
 jab:   {time:.19,joint:8,weight:.13},
 cross: {time:.23,joint:4,weight:.18},
 upper: {time:.28,joint:8,weight:.29},
 kick:  {time:.31,joint:16,weight:.27},
 sweep: {time:.36,joint:16,weight:.24},
 slam:  {time:.32,joint:16,weight:.34}
}
function labInput(){
 while(queue.length&&queue[0].until<clock)queue.shift()
 if(!queue.length||p.dash>.2||p.stun>0)return
 let k=queue[0].k,dir=Number(!!keys.d)-Number(!!keys.a)
 if(k==='l'){
  if(p.dash>0||lab.attack?.locked&&p.anim>.07)return
  queue.shift();lab.attack=null
  p.f=dir||Math.sign(labTarget().x-p.x)||p.f
  p.dash=.33;p.inv=.2;p.speed=p.dx=0
  strike(p,'dash',.13)
  return
 }
 if(k==='w'){
  queue.shift()
  if(!p.y)p.v=738
  return
 }
 if(p.anim<=.04)labStrike(queue.shift().k)
}
function labStrike(k){
 p.f=Math.sign(labTarget().x-p.x)||p.f
 let name=({s:'sweep',k:p.y?'slam':'upper',r:'upper',q:'cross',i:'kick'})[k]
 if(k==='j'){
  seq=chain>0?(seq+1)%3:0;chain=.68
  name=['jab','cross','kick'][seq]
 }
 if(!name)return
 let move=labMoves[name]
 lab.attack={...move,targets:new Set(),weight:move.weight+(k==='q'?carry*.35:0),locked:k==='q'||name==='slam'}
 carry=0
 strike(p,name,move.time)
 if(name==='slam')p.v=-1050
}
function labMove(d){
 let dir=Number(!!keys.d)-Number(!!keys.a)
 if(p.stun>0){p.run=p.speed=0;return}
 if(p.dash>.2){
  let u=(.33-p.dash)/.13
  let target=labTarget(p.f),gap=(target.x-p.x)*p.f
  let distance=gap>0&&abs(target.y-p.y)<95?max(0,gap-52):Infinity
  p.x+=p.f*min(distance,2200*sin(PI*u)*d)
  p.run=0
  return
 }
 let target=dir*(p.anim>0?125:395)
 p.speed=lerp(p.speed,target,1-Math.exp(-d*(dir?20:14)))
 p.run=p.speed/395
 if(dir&&p.anim<=0)p.f=dir
 p.x+=p.speed*d
}
function labIntegrate(a,d){
 a.cd-=d;a.inv-=d
 if(a.dead)a.dead-=d
 a.anim-=d;a.dash-=d;a.stun-=d
 a.x+=a.dx*d
 a.dx*=Math.exp(-d*(a.y?1:a.fall>0?2.8:6))
 a.brace*=Math.exp(-d*16)
 a.y+=a.v*d
 a.v-=1650*d
 if(a.y<=0){
  if(a.v< -120){
   a.brace=min(26,-a.v/47)
   a.spring.chest.v+=a.brace*.52
  }
  a.y=a.v=0
 }
}
function labWall(a){
 let side=a.x<25?-1:a.x>W-25?1:0
 if(!side)return
 a.x=clamp(a.x,25,W-25)
 if(a.dx*side>0){
  a.spring.chest.v-=a.dx*a.f*.019
  a.dx*=-.48
 }
 if(a.speed*side>0)a.speed=0
}
function labCollision(a,b){
 if(abs(a.y-b.y)>95)return
 let gap=b.x-a.x,overlap=45-abs(gap)
 if(overlap<=0)return
 let sign=Math.sign(gap)||1,share=b.mass/(a.mass+b.mass)
 a.x-=sign*overlap*share;b.x+=sign*overlap*(1-share)
 if(b.x*sign>=(sign>0?W-25:-25)){
  a.x=clamp(b.x,25,W-25)-45*sign
  if(a.speed*sign>0)a.speed=0
 }
 let speed=(a.dx+a.speed-b.dx-b.speed)*sign
 if(speed<=0)return
 const victim=a.dx*sign>-b.dx*sign?b:a
 // A blocked step slows locomotion instead of storing a reverse impulse.
 let reaction=speed*share*1.25
 let braking=clamp(a.speed*sign,0,reaction)
 a.speed-=sign*braking
 a.dx-=sign*(reaction-braking)
 b.dx+=sign*speed*(1-share)*1.25
 b.spring.chest.v+=sign*b.f*speed*.014
 if(lab&&a!==p&&b!==p&&speed>310)labDomino(victim,speed)
}
function labDomino(victim,speed){
 victim.stun=max(victim.stun,.32);victim.wind=0
 victim.fall=max(victim.fall,.5)
 victim.v=max(victim.v,min(290,speed*.32))
 labDamage(victim,min(20,Math.round(speed/44)))
 if(lab.fight){
  announce('DOMINO!',.45)
  boom(92,.13)
 }
}

function springStep(s,rate,d,goal=0){
 s.v+=((goal-s.x)*rate*rate-1.24*rate*s.v)*d
 s.x+=s.v*d
}
function labBalance(a,d){
 const s=a.spring
 if(a.fall>0&&a.fall<=d&&usesInitiative())a.steadyUntil=clock+.32
 a.fall=max(0,a.fall-d)
 let down=smooth(clamp(a.fall/.32,0,1))
 a.support=lerp(a.support,down,1-Math.exp(-18*d))
 a.drop=32*a.support
 springStep(s.neck,24,d)
 springStep(s.chest,13,d,.85*s.neck.x-1.26*a.support)
 springStep(s.arm,12,d,-16*s.chest.x)
 springStep(s.hip,15,d,-9*s.chest.x)
 springStep(s.leg,11,d,-24*a.support)
}

// Positions in world space, with screen-positive Y. The canvas draws these exact points.
function labPoint(a,[x,y]){
 const scale=a.type===3&&!a.mirror?1.38:1
 return [a.x+a.f*x*scale,F-a.y+(y-52)*scale]
}
function labZones(a){
 if(a.beast)return monsterZones(a)
 let scale=a.type===3&&!a.mirror?1.38:1
 const joint=n=>labPoint(a,a.rig.slice(n,n+2))
 let head=labPoint(a,a.head),hip=labPoint(a,a.hip)
 return [
  ['head',head,head,18*scale],['body',joint(0),hip,8.5*scale],
  ['leg',hip,joint(10),6*scale],['leg',joint(10),joint(12),6*scale],
  ['leg',hip,joint(14),6*scale],['leg',joint(14),joint(16),6*scale]
 ]
}
function touches([x,y],[ax,ay],[bx,by],radius){
 let dx=bx-ax,dy=by-ay
 let u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1)
 return Math.hypot(x-ax-u*dx,y-ay-u*dy)<=radius
}
function sweptContact(a,tip,oldTip,oldZones,d,attacker=p){
 let dx=tip[0]-oldTip[0],dy=tip[1]-oldTip[1]
 let vx=dx/d-a.dx,vy=dy/d+a.v
 if(!striking(attacker,vx,vy))return
 let zones=labZones(a)
 // Subdivide fast swings relative to the moving target, not just its final pose.
 let steps=max(1,Math.ceil((Math.hypot(dx,dy)+abs(a.dx*d)+abs(a.v*d))/5))
 for(let i=1;i<=steps;i++){
  let q=i/steps,point=[oldTip[0]+dx*q,oldTip[1]+dy*q]
  for(let j=0;j<zones.length;j++){
   let [part,start,end,radius]=zones[j],old=oldZones[j]
   let blend=(v,w)=>v.map((n,k)=>lerp(n,w[k],q))
   if(!touches(point,blend(old[1],start),blend(old[2],end),radius+7))continue
   return {part,vx,vy,point}
  }
 }
}
function striking(attacker,vx,vy){
 if(attacker.pose==='slam')return vy>0
 if(attacker.pose==='upper'&&vy>=0)return false
 if(attacker.pose==='kick'&&abs(vy)>abs(vx))return false
 return vx*attacker.f>200
}
function impactSpeed(attacker,target,weight,vx,vy){
 let mass=attacker.mass*weight
 return min(Math.hypot(vx,vy),2800)*1.65*mass/(mass+target.mass)
}
function labImpact(a,part,attack,vx,vy,attacker=p){
 let speed=Math.hypot(vx,vy)||1
 let impulse=impactSpeed(attacker,a,attack.weight,vx,vy)
 let push=impulse*vx/speed,lift=-impulse*vy/speed
 a.dx+=push;attacker.dx-=push*a.mass/attacker.mass*.18
 a.v+=lift
 a.stun=max(a.stun,.18+min(.46,impulse/1350))
 bodyReaction(a,part,push,impulse)
 return impulse
}
function bodyReaction(a,part,push,impulse){
 let s=a.spring
 const steady=usesInitiative()&&(a.fall>0||a.steadyUntil>clock)
 let local=push*a.f
 s.arm.v+=local*1.3
 if(part==='head'){
  s.neck.v+=local*.083
  s.hip.v+=local*.28
 }else if(part==='body'){
  s.chest.v-=local*.048
  s.hip.v+=local*.9
 }else{
  s.leg.v+=local*1.5
  if(!steady&&(impulse>195||a.tactic==='giant'))a.fall=a.tactic==='giant'?1.12:.72
 }
 if(!steady&&impulse>790)a.fall=max(a.fall,.5)
}
function labTick(d){
 // Contact velocity must not depend on the last fractional tick of a display frame.
 lab.elapsed+=d
 const step=1/120
 while(lab.elapsed>=step&&!lab.result){
  labStep(step)
  lab.elapsed-=step
 }
}
function labDamage(a,amount){
 if(!lab.fight||a.hp<=0)return
 a.hp=max(0,a.hp-amount)
 if(!a.hp){a.dead=.48;a.fall=.78;a.wind=0}
}
function labContacts(attack,before,d){
 if(p.anim>attack.time*.8||p.anim<attack.time*.45)return
 const tip=labPoint(p,p.rig.slice(attack.joint,attack.joint+2))
 for(let [a,zones] of before.zones){
  if(a.hp<=0||attack.targets.has(a))continue
  let contact=sweptContact(a,tip,before.tip,zones,d)
  if(!contact)continue
  a.wind=0;attack.targets.add(a)
  labImpact(a,contact.part,attack,contact.vx,contact.vy)
  labDamage(a,Math.round(9+attack.weight*48))
  if(lab.fight)impact(a.x,F-a.y-75,attack.locked?3:1)
 }
}
function labStep(d){
 clock+=d;chain-=d;attackGap-=d;alarm-=d
 if(charging){heldTime+=d;force=clamp((heldTime-.205)/.46,0,1)}
 labInput()
 const attack=lab.attack,live=E.filter(a=>a.hp>0)
 const before=attack&&{
  tip:labPoint(p,p.rig.slice(attack.joint,attack.joint+2)),
  zones:live.map(a=>[a,labZones(a)])
 }
 labMove(d)
 for(let a of live)labPartner(a,d)
 for(let a of [p,...E])labIntegrate(a,d)
 separateBodies([p,...live])
 for(let body of [p,...E]){
  labBalance(body,d)
  fighter(body,1,d)
 }
 if(attack)labContacts(attack,before,d)
 if(lab.fight)for(let a of live)foeContact(a,d)
 if(p.anim<=0||p.stun>0)lab.attack=null
 E=E.filter(a=>a.hp>0||a.dead>0)
 labFinish()
}

function monsterZones(a){
 const point=(x,y)=>[a.x+x*a.f,F-a.y-y]
 if(a.role==='bat')return [['body',point(0,56),point(0,72),19]]
 if(a.role==='worm'){
  const h=a.y>0?1:.42+.17*sin(clock*7)
  return [['body',point(-35,12),point(18,12+85*h),21]]
 }
 return [['head',point(7,128),point(7,128),30],['body',point(0,71),point(12,71),56]]
}
function updateSkeleton(a,d){
 labBalance(a,d)
 if(!a.beast)fighter(a,1,d,true)
}
function strikePoints(a,pose=a.pose){
 if(pose==='knee')return [14,16].map(i=>labPoint(a,a.rig.slice(i,i+2)))
 const joint=labMoves[pose]?.joint??({spin:16,knee:14,swing:8})[pose]
 let [x,y]=a.rig.slice(joint,joint+2)
 if(pose!=='swing'||!a.weapon)return [labPoint(a,[x,y])]
 const length=[102,134,90][a.weapon.id],points=[]
 for(let n=0;n<=length;n+=8){
  points.push(labPoint(a,[x+n*cos(a.weaponAngle),y+n*sin(a.weaponAngle)]))
 }
 return points
}
function beginContact(kind,strength=0,attacker=p){
 let move=labMoves[attacker===p?p.pose:kind]||labMoves.kick
 let weight=move.weight+(kind==='send'?strength*.35:0)
 if(attacker===p&&!duel)weight*=1+night*.35
 if(attacker.weapon?.id===2)weight+=.16
 return {kind,weight,targets:new Set(),previous:new Map(),points:null,attackId:combatTrace?.nextAttack()}
}
function sampleContact(attack,a,points,d,attacker=p){
 let zones=labZones(a),before=attack.previous.get(a)
 attack.previous.set(a,zones)
 if(!before||!attack.points||attack.targets.has(a))return
 for(let i=0;i<min(points.length,attack.points.length);i++){
  let contact=sweptContact(a,points[i],attack.points[i],before,d,attacker)
  if(contact)return contact
 }
}
function resolveContact(target,attackId,damage,kind,first,zone,point,effectPoint=point){
 const before=target.hp
 if(hit(target,damage,kind,first,effectPoint))return true
 if(target.hp<before)combatTrace?.contact(attackId,target,zone,point,0)
 return false
}
function applyContact(a,attack,contact){
 let {kind,strength,targets}=attack
 if(targets.has(a))return
 let first=!attack.connected
 targets.add(a)
 if(defend(a,attack,contact))return
 let damage={round:p.pose==='sweep'?17:13,up:18,slam:41,send:Math.round(28+42*strength),counter:46,light:seq===4?31:seq===3?12:9}
 let dx=a.dx,v=a.v
 let amount=attack.style==='rush'?(pathRun.has(1)?32:21):attack.style==='turn'?25:damage[kind]
 if(!resolveContact(a,attack.attackId,amount,kind,first,contact.part,contact.point))return
 attack.connected=true
 if(first)rememberStrike(attack.style||(kind==='send'||kind==='counter'?kind:attack.pose))
 let launch=a.v,stun=a.stun
 a.dx=dx;a.v=v
 const impulse=labImpact(a,contact.part,attack,contact.vx,contact.vy)
 combatTrace?.contact(attack.attackId,a,contact.part,contact.point,impulse)
 if(first&&kind==='light'&&attack.air&&a.y>18&&a.hp>0)a.driveUntil=clock+.38
 if(attack.drive)driveContact(a)
 else if(kind==='up'&&a.hp>0){
  a.launched=true
  a.v=clamp(a.v,660,900);p.v=a.v-25
  a.dx*=.25
 }else if(kind==='slam'||attack.air)a.v=launch
 if(a.type===3)a.stun=stun
 if(first)announceContact(kind,attack.air)
 if(first&&attack.drive)announce('TARAN',.44)
}
function announceContact(kind,air){
 if(kind==='light'&&air){
  airCount++
  announce(airCount===1?'KOLANO':'KOP Z OBROTU',.3)
 }
 if(kind!=='light'&&kind!=='round'){
  seq=airCount=0
  announce(({up:'W NIEBO',slam:'METEOR',send:'ODRZUT',counter:'KONTRA ×2'})[kind])
 }
 counter=0
}
function recoverMiss(attack,age){
 seq=attack.old
 if(!usesInitiative())return boom(300,.09,.07)
 if(age<=.58||attack.targets.size||p.stun>0||grab||attack.pose!==p.pose)return
 const recovery=p.lockedStrike?.28:.11
 p.cd=max(p.cd,recovery)
 if(p.lockedStrike&&p.anim>0){p.duration*=recovery/p.anim;p.anim=recovery}
}
function campaignContact(d){
 let attack=pendingBlow
 if(!attack)return
 let age=1-p.anim/p.duration
 if(attack.kind==='slam'&&age>=.48&&!attack.targets.size)p.v=-1100
 if(age>.58||p.stun>0||grab||attack.pose!==p.pose){
  if(!attack.connected)recoverMiss(attack,age)
  pendingBlow=null
  return
 }
 let points=strikePoints(p)
 for(let a of E){
  if(attack.drive&&attack.drive!==a)continue
  if(a.hp<=0||a.x<0||a.x>W||a.move==='burrow'&&a.wind>0&&attack.kind!=='slam')continue
  let contact=sampleContact(attack,a,points,d)
  if(contact&&age>=.2)applyContact(a,attack,contact)
 }
 attack.points=points
}
// The fire wheel is an area attack. Test its visible ellipse against each body.
function spinContacts(candidates,damage){
 let victims=[]
 const attackId=combatTrace?.nextAttack()
 for(let a of new Set(candidates)){
  if(a.hp<=0||!E.includes(a)||a.move==='burrow'&&a.wind>0)continue
  if(!a.head&&!a.beast)updateSkeleton(a,0)
  let center=F-p.y-58
  let touched=labZones(a).find(([,start,end,r])=>{
   const scale=([x,y])=>[(x-p.x)/(148+r),(y-center)/(48+r)]
   return touches([0,0],scale(start),scale(end),1)
  })
  if(!touched||!resolveContact(a,attackId,damage,'round',!victims.length,touched[0],touched[1],null))continue
  victims.push(a)
  if(victims.length===1&&damage===13)rememberStrike('spin')
  let dir=Math.sign(a.x-p.x)||p.f
  let push=dir*impactSpeed(p,a,.19,dir*800+p.speed-a.dx,0)
  a.dx=push;bodyReaction(a,'body',push,abs(push))
  combatTrace?.contact(attackId,a,touched[0],touched[1],abs(push))
 }
 return victims
}
function separateBodies(bodies){
 let active=lab?bodies:bodies.filter(a=>a.x>=0&&a.x<=W&&!(a.flight>0)&&!a.hold)
 for(let i=0;i<active.length;i++){
  for(let j=i+1;j<active.length;j++)labCollision(active[i],active[j])
  labWall(active[i])
 }
}
function campaignStep(d){
 const bodies=[p,...E.filter(a=>a.hp>0)]
 if(!grab)separateBodies(bodies)
 for(let body of bodies)updateSkeleton(body,d)
 campaignContact(d)
 for(let a of E)foeContact(a,d)
}
function foeContact(a,d){
 if(a.wind<=0||a.stun>0||a.hp<=0){
  a.contact=null
  return
 }
 if(a.beast||!['jab','thrust','dash','sweep'].includes(a.move)||a.wind>.14||alliesBlock(a))return
 const pose=a.weapon?'swing':a.move==='sweep'?'sweep':'jab'
 const attack=a.contact??=beginContact(a.move,0,a)
 const points=strikePoints(a,pose)
 const contact=sampleContact(attack,p,points,d,a)
 attack.points=points
 if(!contact||a.wind>.093||p.inv>0)return
 attack.targets.add(p)
 damageHero(a,contact)
}
function beginDash(x,y){
 p.travelDash={x:p.x,y:p.y,to:clamp(x,30,W-30),height:y,age:0}
 p.speed=p.dx=0
}
function advanceDash(d){
 let dash=p.travelDash
 if(!dash)return
 if(p.stun>0){p.travelDash=null;return}
 if(!duel&&p.rig&&Math.hypot(dash.to-dash.x,dash.height-dash.y)>88&&Math.floor(dash.age*40)!==Math.floor((dash.age+d)*40)){
  ghosts.push({...p,rig:p.rig.slice(),feet:p.feet?.map(f=>f.slice()),motion:p.motion?.slice(),ttl:.105})
 }
 dash.age+=d
 if(dash.arc)p.v=0
 let u=smooth(min(1,dash.age/(dash.duration||.13)))
 p.x=lerp(dash.x,dash.to,u);p.y=lerp(dash.y,dash.height,u)+(u<1&&dash.arc?dash.arc*sin(PI*u):0)
 if(u===1)p.travelDash=null
}
function duelPhysics(d){
 if(phase==='free'){
  advanceDash(d)
  labCollision(p,rival)
  labWall(p);labWall(rival)
 }else p.travelDash=null
 if(phase!=='rush'){updateSkeleton(p,d);updateSkeleton(rival,d)}
}
function sampleRush(d){
 updateSkeleton(p,d);updateSkeleton(rival,d)
 const attack=p.contact,points=strikePoints(p)
 const contact=sampleContact(attack,rival,points,d)
 attack.points=points
 if(!contact||elapsed/span<.45)return
 attack.targets.add(rival)
 const {part,vx,vy}=contact
 const impulse=impactSpeed(p,rival,attack.weight,vx,vy)
 bodyReaction(rival,part,side*impulse,impulse)
 attack.distance=choice==='power'?clamp(impulse*.39,95,345):clamp(impulse*.09,12,50)
}
