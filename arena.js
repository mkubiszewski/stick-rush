// Both engines use the same sparring partner and the same unadorned skeleton.
labEntry.onclick=()=>openLab(true)
$('engine').onclick=()=>openLab(!lab.modern)
$('resetLab').onclick=()=>openLab(lab.modern)
$('leaveLab').onclick=()=>{
 lab=null
 $('labBar').hidden=true
 ult.hidden=speaker.hidden=hapt.hidden=false
 pause.textContent='Ⅱ'
 screen('menu')
}

function sparringBody(x,type,mass){
 const spring={}
 for(let part of ['neck','chest','hip','arm','leg'])spring[part]={x:0,v:0}
 return {...actor(x,type),hp:Infinity,mass,spring,speed:0,drop:0,support:0,fall:0,brace:0}
}
function openLab(modern){
 lab={modern,attack:null,elapsed:0}
 duel=false;resetArena();endSlow();wipe()
 resetDrive();spinVictims=[];walls=[1,1];chips=[];stones=[]
 slowReady=false;lock=null;ghosts=[];rings=[];fx=[];landDust=[];echoes14=[]
 clock=chain=seq=spinTime=airCount=follow=counter=energy=storm=road=night=0
 score=combo=best=life=alarm=shake=stopT=pulse=0
 p=sparringBody(W/2-46,0,75)
 E=[sparringBody(W/2+46,1,82)]
 $('engine').textContent=modern?'FIZYKA: NOWA ⇄':'FIZYKA: STARA ⇄'
 $('labBar').hidden=false
 speaker.hidden=hapt.hidden=ult.hidden=$('extra').hidden=true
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
 if(master)master.gain.value=0
 motor.classList.remove('live')
}
function labKey(k){
 if(k==='f')$('engine').click()
 if(k==='t')$('resetLab').click()
 return ['f','t','u','h','e'].includes(k)
}
function labPartner(a,d){
 a.run=0
 a.x=clamp(a.x,25,W-25)
 if(a.stun>0||a.y>0||a.fall>0||abs(a.dx)>60)return
 a.f=Math.sign(p.x-a.x)||a.f
 let gap=abs(p.x-a.x)-92
 if(gap>0){
  a.run=a.f*min(1,gap/20)
  a.x+=a.run*160*d
 }
}
function drawLab(){
 g.fillStyle='#ffedce';g.fillRect(0,0,W,H)
 g.fillStyle=ink;g.fillRect(0,F,W,H-F)
 for(let a of [...E,p]){
  if(!lab.modern&&mode==='play')fighter(a)
  let bones=a.rig,col=a===p?ink:'#772f29'
  g.save();g.translate(a.x,F-a.y-52);g.scale(a.f,1)
  for(let n of [10,14,2,6]){
   let root=n>6?a.hip:bones.slice(0,2)
   line(g,col,n>6?12:10,...root,...bones.slice(n,n+4))
   dot(g,bones[n+2],bones[n+3],7,col)
  }
  line(g,col,17,...a.hip,bones[0],bones[1],...a.head)
  dot(g,...a.head,18,col)
  g.translate(...a.hip);g.rotate(a.twist||0)
  line(g,a===p?red:gold,4,-9,0,9,0)
  g.restore()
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
 if(!queue.length||p.dash>.2)return
 let k=queue[0].k,dir=Number(!!keys.d)-Number(!!keys.a)
 if(k==='l'){
  if(p.dash>0||lab.attack?.locked&&p.anim>.07)return
  queue.shift();lab.attack=null
  p.f=dir||Math.sign(E[0].x-p.x)||p.f
  p.dash=.33;p.speed=p.dx=0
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
 p.f=Math.sign(E[0].x-p.x)||p.f
 let name=({s:'sweep',k:p.y?'slam':'upper',r:'upper',q:'cross',i:'kick'})[k]
 if(k==='j'){
  seq=chain>0?(seq+1)%3:0;chain=.68
  name=['jab','cross','kick'][seq]
 }
 if(!name)return
 let move=labMoves[name]
 lab.attack={...move,weight:move.weight+(k==='q'?carry*.35:0),locked:k==='q'||name==='slam'}
 carry=0
 strike(p,name,move.time)
 if(name==='slam')p.v=-1050
}
function labMove(d){
 let dir=Number(!!keys.d)-Number(!!keys.a)
 if(p.dash>.2){
  let u=(.33-p.dash)/.13
  let gap=(E[0].x-p.x)*p.f
  let distance=gap>0&&abs(E[0].y-p.y)<95?max(0,gap-52):Infinity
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
 // A blocked step slows locomotion instead of storing a reverse impulse.
 let reaction=speed*share*1.25
 let braking=clamp(a.speed*sign,0,reaction)
 a.speed-=sign*braking
 a.dx-=sign*(reaction-braking)
 b.dx+=sign*speed*(1-share)*1.25
 b.spring.chest.v+=sign*b.f*speed*.014
}

function springStep(s,rate,d,goal=0){
 s.v+=((goal-s.x)*rate*rate-1.24*rate*s.v)*d
 s.x+=s.v*d
}
function labBalance(a,d){
 const s=a.spring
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
 return [a.x+a.f*x,F-a.y-52+y]
}
function labZones(a){
 const joint=n=>labPoint(a,a.rig.slice(n,n+2))
 let head=labPoint(a,a.head),hip=labPoint(a,a.hip)
 return [
  ['head',head,head,18],['body',joint(0),hip,8.5],
  ['leg',hip,joint(10),6],['leg',joint(10),joint(12),6],
  ['leg',hip,joint(14),6],['leg',joint(14),joint(16),6]
 ]
}
function touches([x,y],[ax,ay],[bx,by],radius){
 let dx=bx-ax,dy=by-ay
 let u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1)
 return Math.hypot(x-ax-u*dx,y-ay-u*dy)<=radius+7
}
function labContact(a,attack,tip,oldTip,oldZones,d){
 let age=1-p.anim/attack.time
 if(age<.2||age>.55)return
 let dx=tip[0]-oldTip[0],dy=tip[1]-oldTip[1]
 let vx=dx/d-a.dx,vy=dy/d+a.v
 if(!striking(vx,vy))return
 let zones=labZones(a)
 // Subdivide fast swings relative to the moving target, not just its final pose.
 let steps=max(1,Math.ceil((Math.hypot(dx,dy)+abs(a.dx*d)+abs(a.v*d))/5))
 for(let i=1;i<=steps;i++){
  let q=i/steps,point=[oldTip[0]+dx*q,oldTip[1]+dy*q]
  for(let j=0;j<zones.length;j++){
   let [part,start,end,radius]=zones[j],old=oldZones[j]
   let blend=(v,w)=>v.map((n,k)=>lerp(n,w[k],q))
   if(!touches(point,blend(old[1],start),blend(old[2],end),radius))continue
   labImpact(a,part,attack,vx,vy)
   attack.hit=true
   return
  }
 }
}
function striking(vx,vy){
 if(p.pose==='slam')return vy>0
 if(p.pose==='upper'&&vy>=0)return false
 if(p.pose==='kick'&&abs(vy)>abs(vx))return false
 return vx*p.f>200
}
function labImpact(a,part,attack,vx,vy){
 let mass=p.mass*attack.weight,s=a.spring
 let speed=Math.hypot(vx,vy)||1
 let impulse=min(speed,2800)*1.65*mass/(mass+a.mass)
 let push=impulse*vx/speed,lift=-impulse*vy/speed
 a.dx+=push;p.dx-=push*a.mass/p.mass*.18
 a.v+=lift
 a.stun=.18+min(.46,impulse/1350)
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
  if(impulse>195)a.fall=.72
 }
 if(impulse>790)a.fall=max(a.fall,.5)
}
function labTick(d){
 // Contact velocity must not depend on the last fractional tick of a display frame.
 lab.elapsed+=d
 const step=1/120
 while(lab.elapsed>=step){
  labStep(step)
  lab.elapsed-=step
 }
}
function labStep(d){
 let a=E[0]
 clock+=d;chain-=d
 if(charging){heldTime+=d;force=clamp((heldTime-.205)/.46,0,1)}
 labInput()
 let attack=lab.attack
 if(attack?.hit)attack=null
 const tip=()=>labPoint(p,p.rig.slice(attack.joint,attack.joint+2))
 let before=attack&&tip(),zones=attack&&labZones(a)
 labMove(d);labPartner(a,d)
 labIntegrate(p,d);labIntegrate(a,d)
 labCollision(p,a)
 for(let body of [p,a]){
  labWall(body);labBalance(body,d)
  fighter(body,1,d)
 }
 if(attack)labContact(a,attack,tip(),before,zones,d)
 if(p.anim<=0)lab.attack=null
}
