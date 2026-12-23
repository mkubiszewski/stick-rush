for(let count=1;count<=8;count++)$('labCount').add(new Option(`1 na ${count}`,count))
for(let select of $('labBar').querySelectorAll('select')){
 select.onchange=()=>{
  select.blur()
  openLab(lab.modern)
 }
}
const sparPreview=new URLSearchParams(location.search).get('f01')==='1'
const techPreview=new URLSearchParams(location.search).get('f02')==='1'
const rosterPreview=new URLSearchParams(location.search).get('f03')==='1'
if(sparPreview)labEntry.textContent='POJEDYNEK 2.0'
if(techPreview)labEntry.textContent='POJEDYNEK 2.1 · TECHNIK'
if(rosterPreview)labEntry.textContent='POJEDYNEK 2.2 · RYWALE'
labEntry.onclick=()=>{
 if(sparPreview)$('labMode').value='spar'
 if(techPreview)$('labMode').value='tech'
 if(rosterPreview)$('labMode').value='boxer'
 openLab(true)
}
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
 $('labMode').hidden=$('resetLab').hidden=false
 if(lab.tech)$('loot').hidden=false
 if(lab.spar){$('labMode').value='practice';sparControls(false)}
 lab=null
 $('labBar').hidden=true
 ult.hidden=speaker.hidden=hapt.hidden=false
 pause.textContent='Ⅱ'
 screen('menu')
}

function sparControls(enabled){
 for(const id of ['labMass','labCount','engine'])$(id).hidden=enabled
 $('resetLab').textContent='RESET'
 $('blink').innerHTML=enabled?'◇<small>GARDA</small>':'»<small>BŁYSK</small>'
 lift.innerHTML=enabled?'↗<small>KOP</small>':'↑<small>WYBIJ</small>'
 lift.dataset.air=''
 $('punch').innerHTML=enabled?'✦<small>PIĘŚĆ</small>':'✦<small>ATAK</small>'
}
function canGuard(){
 return !p.y&&p.stun<=0&&p.anim<=0&&!charging
}
function sparPartner(rival,step,distance){
 if(rival.cd<=0&&distance<=85&&p.y<55){
  const low=rival.pattern%3===1
  startWind(rival,low?'sweep':'jab',105,low?.64:.46,0)
  return
 }
 if(distance>72){
  rival.run=rival.f*min(1,(distance-72)/16)
  rival.x+=rival.run*185*step
 }
}
function sparReceive(rival,contact){
 const low=rival.move==='sweep'
 if(keys.l&&canGuard()){
  if(clock<=lab.parryUntil){
   rival.wind=0;rival.stun=.56;rival.cd=.72
   lab.guardUntil=0;lab.last='';lab.exposed=clock+.56
   if(lab.tech)lab.counterUntil=0
   announce('PARADA  ·  KONTRUJ!',.55)
   return
  }
  if(!low){
   p.dx=rival.f*135;labDamage(p,2);announce('BLOK')
   return
  }
 }
 resetDrive();queue=[];p.anim=0
 labImpact(p,contact.part,rival.contact,contact.vx,contact.vy,rival)
 const damage=lab.profile?.damage??(low?22:16)
 labDamage(p,damage)
 announce(low?'NISKO  ·  SKOCZ LUB PARUJ':`TRAFIENIE  −${damage}`)
}
function sparHit(rival,attack,contact){
 attack.targets.add(rival)
 const low=p.pose==='sweep',heavy=p.pose==='cross'&&!attack.style||p.pose==='slam'||attack.style==='round'
 const style=attack.style||p.pose
 if(lab.match&&fightCover(rival,fightZone(p.pose)))return
 const repeat=lab.last===style&&clock<lab.readUntil&&(!lab.tech||clock>=lab.exposed)
 if(lab.tech&&!lab.profile&&techDefence(rival,style,repeat))return
 lab.readUntil=clock+1.6
 const guarded=clock<lab.guardUntil&&clock>=lab.openUntil&&(!lab.tech||clock>=lab.exposed)
 const mix=lab.match&&lab.last==='jab'&&p.pose==='kick'&&clock<lab.linkUntil
 if(repeat||guarded&&!low&&!heavy&&!mix){
  if(lab.profile!==rivalProfiles.wrestler||rival.move!=='grip'||!rival.wind)p.dx=-p.f*90
  rival.cd=0
  announce(repeat?'BLOK  ·  ZMIEŃ CIOS':'BLOK  ·  PODCIĘCIE LUB MOCNY')
  return
 }
 sparLand(rival,attack,contact,{style,heavy,low,mix,guarded})
}
function sparLand(rival,attack,contact,{style,heavy,low,mix,guarded}){
 const punish=clock<lab.exposed
 if(lab.match)fightLearn(fightZone(p.pose),punish)
 const damage=(attack.damage||({jab:9,upper:16,kick:18,sweep:12,cross:22,slam:24})[p.pose])+(punish?9:0)+(mix?4:0)
 rival.wind=0;lab.exposed=0;lab.last=style
 lab.hits=clock<lab.linkUntil?lab.hits+1:1
 lab.linkUntil=clock+.53
 lab.guardUntil=heavy||low?0:clock+.72
 lab.openUntil=clock+(p.pose==='jab'?.34:0)
 attack.linked=true
 labImpact(rival,contact.part,attack,contact.vx,contact.vy)
 if(p.pose==='jab'&&style==='jab'){
  rival.dx*=.24;rival.v*=.2;rival.stun=.17
 }
 if(low)rival.fall=.54
 if(lab.tech)techImpact(rival,attack,contact)
 labDamage(rival,damage)
 impact(...contact.point,heavy?3:1)
 const result=sparResult(mix,punish,guarded)
 announce(`${result}  −${damage}`,.46)
}
function sparResult(mix,punish,guarded){
 if(mix)return 'PIĘŚĆ → KOP'
 if(punish)return 'KONTRA'
 if(guarded)return 'PRZEŁAMANIE'
 return lab.hits>1?`${lab.hits} × SERIA`:'TRAFIENIE'
}
function sparBlend(from,to,amount){
 return from.map((value,index)=>lerp(value,to[index],amount))
}
function sparBeat(actor){
 const move=actor.wind?actor.move:actor.anim>0?actor.pose:''
 const phase=actor.wind?1-actor.wind/(actor.windMax||1):1-actor.anim/(actor.duration||1)
 const advance=smooth(clamp(phase/.18,0,1))
 const returnToGuard=smooth(clamp((phase-.5)/.48,0,1))
 const reach=actor.wind?smooth(clamp(1-actor.wind/.105,0,1)):smooth(clamp((phase-.12)/.29,0,1))*(1-returnToGuard)
 const load=actor.wind?smooth(clamp(phase*3,0,1))*(1-reach):advance*(1-reach)*(1-returnToGuard)
 const hurt=max(actor.support,smooth(clamp(actor.stun/.18,0,1)))
 return {move,reach:reach*(1-hurt),load:load*(1-hurt),hurt,air:smooth(clamp(actor.y/32,0,1))}
}
function sparTorso(actor,bones,beat,{hip,head}){
 const {reach,load,hurt,move}=beat
 const breath=sin(clock*4.6+actor.type*2)
 const crouch=move==='sweep'?reach:0
 const space=beat.distance
 const shift=clamp(hip[0],-16,18)*.54
 const height=-9+breath*1.4+load*5+20*crouch+abs(actor.run)*3
 bones.hip=sparBlend([shift,height],hip,max(actor.support,hurt*.5))
 const lean=clamp((actor.rig[0]-hip[0])/40,-1,1)
 const angle=lerp(.16+lean*.24,lean,clamp(reach+hurt,0,1))-.18*load
 bones[0]=min(bones.hip[0]+39*sin(angle),max(8,space*.48-21))
 bones[1]=bones.hip[1]-39*cos(angle)
 bones.head=sparBlend([bones[0]+5+angle*4,bones[1]-19],head,hurt*.45)
 bones.head[0]=min(bones.head[0],space*.5-19)-hurt*8
}
function sparLegs(actor,bones,beat){
 const {move,reach,load,hurt,air}=beat
 const kick=['kick','sweep','slam','knee','spin'].includes(move)
 const lift=kick?min(1,load+reach):0
 for(const joint of [10,14]){
  const front=joint===14
  const foot=actor.feet[front?1:0]
  const stance=front?31:-34
  const step=clamp(foot[0]-stance,-19,19)
  const ground=[stance+step,47-min(15,47-foot[1])*abs(actor.run)]
  const target=sparBlend(ground,actor.rig.slice(joint+2,joint+4),max(air,actor.support,front?lift:0,beat.stride))
  const knee=sparBlend(bones.hip,target,.5)
  knee[0]+=front?11:6
  knee[1]+=front?1:3
  const fold=max(actor.support,air,front&&kick?lift:hurt*.18)
  const bend=sparBlend(knee,actor.rig.slice(joint,joint+2),fold)
  if(front&&move==='kick'&&!air){
   const chamber=load*(1-reach)
   bend[0]=lerp(bend[0],32,chamber);bend[1]=lerp(bend[1],-22,chamber)
   target[0]=lerp(target[0],20,chamber);target[1]=lerp(target[1],10,chamber)
  }
  bones.splice(joint,4,...bend,...target)
 }
}
function sparCover(actor,hurt){
 if(!lab?.spar)return null
 const guard=actor===p?keys.l&&canGuard():clock<lab.guardUntil&&clock>=lab.openUntil&&!actor.wind
 const read=actor!==p&&lab.match&&clock<lab.exposed&&!lab.result&&fightRead()
 if(!read&&(!guard||hurt))return null
 return read==='DÓŁ'?24:read==='PIĘŚĆ'?-30:-56
}
function sparArms(actor,bones,beat){
 const {move,reach,load,hurt}=beat
 const distance=beat.distance
 const cover=sparCover(actor,hurt)
 for(const joint of [2,6]){
  const front=joint===6
  const root=bones[0],top=bones[1]
  const rest=[root+(front?29:10),top+(front?1:-5)]
  const fist=sparBlend(rest,actor.rig.slice(joint+2,joint+4),max(reach,hurt,load*.46,beat.air*.6,beat.stride))
  if(reach>0&&['jab','cross','upper','dash'].includes(move))fist[0]=min(fist[0],max(39,distance-12))
  if(cover!==null){
   fist[0]=root+(front?29:17);fist[1]=cover+(front?5:-4)
  }
  const extension=clamp(Math.hypot(fist[0]-root,fist[1]-top)/60,0,1)
  const bend=Math.sqrt(1-extension*extension)
  const elbow=[(root+fist[0])/2-(front?1:14)*bend,(top+fist[1])/2+25*bend]
  bones.splice(joint,4,...elbow,...fist)
 }
 bones.cover=cover
}
function facingDistance(actor,scale){
 if(lab?.spar)return abs(p.x-E[0].x)
 if(actor!==p)return (p.x-actor.x)*actor.f>=0&&abs(actor.y-p.y)<80?abs(p.x-actor.x)/scale:Infinity
 let distance=Infinity
 for(const enemy of E){
  const gap=(enemy.x-p.x)*p.f
  if(gap>=0&&enemy.hp>0&&abs(enemy.y-p.y)<80)distance=min(distance,gap)
 }
 return distance
}
const reactionCues=new WeakMap()
function contactPose(actor,bones,distance){
 const cue=reactionCues.get(actor)
 if(!cue)return
 const age=clock-cue.start
 if(age<0||age>=.26)return
 const snap=smooth(min(1,age/.045))*(1-smooth(clamp((age-.065)/.195,0,1)))
 const amount=snap*cue.strength*(1-actor.support)
 const away=cue.direction*actor.f*amount
 if(cue.zone==='head'){
  bones[0]+=6*away; bones[1]-=2*amount
  bones.head[0]+=14*away; bones.head[1]-=5*amount
 }else if(cue.zone==='body'){
  bones.hip[0]+=6*away
  bones[0]-=5*away; bones[1]+=8*amount
  bones.head[0]=min(distance*.5-19,bones.head[0]-8*away); bones.head[1]+=13*amount
 }else{
  bones.hip[1]+=6*amount
  bones[14]-=9*away; bones[15]-=10*amount
  bones[16]+=13*away; bones[17]-=12*amount
  bones[0]+=5*away; bones.head[0]+=7*away
 }
}
const comboCues=new WeakMap()
const comboMoves=new Set(['jab','cross','upper','kick','sweep','knee','slam'])
function linkPose(actor,next){
 const active=actor.anim>0&&actor.anim<actor.duration*.65&&actor.rig&&actor.hip
 const allowed=active&&!actor.weapon&&actor.stun<=0&&!storm&&actor.look===actor.f
 if(!allowed||!comboMoves.has(actor.pose)||!comboMoves.has(next)){
  comboCues.delete(actor)
  return
 }
 const previous=sparPose(actor)
 comboCues.set(actor,{previous,next,face:actor.f})
}
function blendCombo(actor,bones){
 const cue=comboCues.get(actor)
 if(!cue||actor.pose!==cue.next||actor.f!==cue.face||actor.stun>0||actor.anim<=0)return
 const phase=1-actor.anim/actor.duration
 if(phase>=.32)return
 const release=smooth(clamp(phase/.32,0,1))
 const weight=smooth(clamp(phase/.22,0,1))
 const from=cue.previous
 bones.hip=sparBlend(from.hip,bones.hip,weight)
 bones.head=sparBlend(from.head,bones.head,weight)
 for(let joint=0;joint<bones.length;joint++){
  const arm=joint>=2&&joint<10
  bones[joint]=lerp(from[joint],bones[joint],arm?release:weight)
 }
}
function sparPose(actor,frame=null){
 const bones=actor.rig.slice(),beat=sparBeat(actor)
 beat.distance=facingDistance(actor,frame?.scale||1)
 if(frame){
  beat.reach=frame.power*(1-beat.hurt)
  beat.load=frame.load*(1-beat.hurt)
 }
 beat.stride=lab?.spar?0:clamp(abs(actor.run),0,1)*(1-beat.reach)
 sparTorso(actor,bones,beat,frame||actor)
 sparLegs(actor,bones,beat)
 contactPose(actor,bones,beat.distance)
 sparArms(actor,bones,beat)
 blendCombo(actor,bones)
 return bones
}
function sparCamera(){
 const rival=E[0],gap=abs(p.x-rival.x)
 const zoom=min(H/412,W/(gap+245),(F-H*.26)/(155+max(p.y,rival.y)))
 const center=(p.x+rival.x)/2
 const offset=(center-W/2)*.32*max(0,1-(gap+190)*zoom/W)
 return {zoom,project:position=>W/2+offset+(position-center)*zoom}
}
function sparRibbon(bones){
 const [left,top]=bones.hip
 const flow=min(1,abs(p.run)+abs(p.dx)/380+abs(p.twist)*1.6)
 const tail=left-33-flow*18,tip=top+18-23*flow+sin(clock*10)*4
 const middle=top+3+sin(clock*10+1)*4
 poly(g,red,[left,top-3,left-21,middle-3,tail,tip,tail+8,tip+1,tail+5,tip+5,left-21,middle+3,left,top+3])
}
function sparStage(){
 const sky=g.createLinearGradient(0,0,0,F)
 sky.addColorStop(0,'#ffbf82');sky.addColorStop(1,'#fff0cd')
 g.fillStyle=sky;g.fillRect(0,0,W,F)
 dot(g,W/2,F*.67,F*.25,'#fff4cf')
 for(const height of [28,66,104])line(g,'#b1503426',5,0,F-height,W,F-height)
 const camera=sparCamera()
 g.save();g.translate(camera.project(0),F);g.scale(camera.zoom,camera.zoom);g.translate(0,-F)
 for(const actor of [p,E[0]]){
  g.save();g.translate(actor.x,F);g.scale(1,.11);dot(g,0,0,57,'#28112855');g.restore()
 }
}
function sparHud(){
 const rival=E[0],center=W/2,top=H*.19
 for(const actor of [p,rival]){
  const dir=actor===p?-1:1,start=center+dir*29
  line(g,ink,16,start,top,start+dir*W*.33,top)
  if(actor.hp)line(g,dir<0?'#55dbc1':red,10,start,top,start+dir*W*.33*actor.hp/actor.max,top)
  const name=lab.profile?.name||(lab.tech?'TECHNIK':'RYWAL')
  label(`${dir<0?'TY':name}  ${actor.hp}`,start,top-17,18,'#291622',dir<0?'right':'left')
 }
 label(lab.match?`${lab.match.wins}:${lab.match.losses}`:'VS',center,top+6,19,'#291622')
 if(lab.match&&fightHud())return
 if(lab.result||mode==='pause')label(lab.result||'PAUZA',center,F*.44,46,'#291622')
 else if(rival.wind>0){
  const warning=({sweep:'↓  NISKO',grip:'CHWYT · ODSKOCZ',kick:'KOP',dash:'SZARŻA'})[rival.move]||'!  PROSTY'
  const camera=sparCamera(),left=camera.project(rival.x),height=F-148*camera.zoom
  label(warning,clamp(left,105,W-105),height-12,20,red)
  line(g,ink,5,left-42,height,left+42,height)
  line(g,rival.wind<.19&&rival.move!=='grip'?'#0b9480':red,5,left-42,height,left+42-84*rival.wind/rival.windMax,height)
 }
 if(alarm>0&&!lab.result&&mode==='play')label(notice,center,F*.46,22,'#79232b','center',W*.9)
 if(lab.tech&&!lab.result)return techHud(rival)
 const hint=touch?'PIĘŚĆ:  ↑ wybicie   ↓ podcięcie   • przytrzymaj: mocny':'A D  RUCH     W  SKOK     J  PIĘŚĆ (TRZYMAJ: MOCNY)     K  KOP     R  WYBICIE     S  PODCIĘCIE     L  GARDA'
 const retry=touch?'DOTKNIJ „REWANŻ”':'REWANŻ  ·  ENTER'
 const guide=touch&&rival.wind>0?'GARDA na zielonym = parada':hint
 label(lab.result?retry:guide,center,touch?H*.29:F+44,18,touch?'#291622':gold,'center',W*.9)
 if(!touch&&!lab.result)label('Garda tuż przed trafieniem = parada   ·   Niski cios omija blok',center,F+76,16,'#ffeac7')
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
function openLab(modern,match=null){
 const profile=rivalProfiles[$('labMode').value]
 const tech=!!profile||$('labMode').value==='tech'
 const spar=tech||$('labMode').value==='spar'
 if(lab?.tech)$('loot').hidden=false
 if(spar||lab?.spar)sparControls(spar)
 const count=spar?1:Number($('labCount').value)
 lab={spar,tech,profile,modern:spar||modern,attack:null,elapsed:0,count,fight:spar||$('labMode').value==='fight',result:''}
 lab.match=match
 $('labMode').hidden=$('resetLab').hidden=!!match
 duel=false;resetArena();endSlow();wipe()
 resetDrive();spinVictims=[];walls=[1,1];chips=[];stones=[]
 slowReady=false;lock=null;ghosts=[];rings=[];fx=[];landDust=[];echoes14=[]
 clock=chain=seq=spinTime=airCount=follow=counter=energy=storm=road=night=0
 score=combo=best=life=alarm=shake=stopT=pulse=0
 attackGap=0;wait=0
 p=sparringBody(count===1?W/2-46:W/2,0,75)
 E=Array.from({length:count},labOpponent)
 if(spar){
  const rival=E[0]
  if(profile===rivalProfiles.berserker){p.x=W/2-90;rival.x=W/2+90}
  rival.hp=rival.max=100;rival.mass=82;rival.cd=1.1
  lab.guardUntil=lab.parryUntil=lab.ready=lab.exposed=0
  lab.last='';lab.hits=lab.linkUntil=lab.openUntil=lab.readUntil=0
 }
 $('engine').textContent=modern?'FIZYKA: NOWA ⇄':'FIZYKA: STARA ⇄'
 $('labBar').hidden=false
 speaker.hidden=hapt.hidden=ult.hidden=$('extra').hidden=true
 if(tech)setupTechnique()
 labSoundState()
 screen('play')
 for(let a of [p,...E])fighter(a,1,0)
}
function labScreen(m){
 mode=m
 menu.hidden=true;pause.hidden=false;pad.hidden=!touch||m!=='play'
 if(lab.match&&lab.match.delay>0)pad.hidden=true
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
 if(lab.match&&(lab.match.delay>0||k==='t'||lab.result))return true
 if(lab.match&&k==='l'&&fightFeint())return true
 if(lab.tech&&!lab.result&&techKey(k))return true
 if(lab.spar&&k==='f')return true
 if(lab.spar&&!lab.result&&k==='l'){
  if(!keys.l&&clock>=lab.ready&&canGuard()){
   lab.parryUntil=clock+.15;lab.ready=clock+.48
  }
  keys.l=true;queue=[];resetDrive()
  return true
 }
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
 if(lab.profile&&a.move==='dash')rushForward(a,d)
 if(a.wind)return
 if(lab.profile&&a.move==='grip')return finishGrapple(a)
 strike(a,a.move==='sweep'||lab.profile&&a.move==='kick'?a.move:'jab',.23)
 a.anim*=.63
 a.cd=.85+a.mass/140
 if(lab.profile)rivalRecover(a)
 else if(lab.tech)techRecover(a)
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
 if(lab.profile)return rivalPlan(a,d,distance)
 if(lab.tech)return technician(a,d,distance)
 if(lab.spar)return sparPartner(a,d,distance)
 const rank=E.filter(b=>b!==a&&b.hp>0&&(b.x-p.x)*a.f<0&&abs(b.x-p.x)<distance).length
 let gap=distance-92-64*rank
 if(lab.fight&&!rank)labChallenge(a,gap)
 if(gap>0){
  a.run=a.f*min(1,gap/20)
  a.x+=a.run*160*d*Math.sqrt(82/a.mass)
 }
}
function labStatus(a){
 if(lab.spar)return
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
 if(lab.spar)$('resetLab').textContent='REWANŻ'
 pad.hidden=pause.hidden=true
 resetDrive();resetStick();queue=[]
 if(lab.match)fightKnockout()
}
function labLimbs(actor,bones,color,width){
 for(const joint of [10,14,2,6]){
  const leg=joint>6
  const root=leg?(bones.hip||actor.hip):bones.slice(0,2)
  const far=joint===10||joint===2
  const shade=far&&actor===p?'#43303b':color
  const [left,top]=bones.slice(joint+2,joint+4)
  line(g,shade,(leg?12:10)*width,...root,...bones.slice(joint,joint+4))
  dot(g,left,top,7,shade)
  if(leg&&top>=45)line(g,shade,8,left,47,left+10,48)
 }
}
function drawLab(){
 g.fillStyle='#ffedce';g.fillRect(0,0,W,H)
 g.fillStyle=ink;g.fillRect(0,F,W,H-F)
 if(lab.spar)sparStage()
 for(let a of [...E,p]){
  if(!lab.modern&&mode==='play')fighter(a)
  let col=a===p?ink:a.mass>100?'#48335d':a.mass<70?'#176365':'#772f29'
  labStatus(a)
  g.save();g.translate(a.x,F-a.y-52);g.scale(a.f,1)
  const bones=sparPose(a)
  const cover=bones.cover
  if(cover!==null)line(g,a===p?'#168c86':'#c13923',5,bones[8]+11,cover-13,bones[8]+15,cover,bones[8]+11,cover+18)
  if(lab.match&&lab.result)fightPose(a,bones)
  if(lab.profile&&a!==p)col=lab.profile.color
  if(a.hp<=0)g.globalAlpha=.32
  const width=Math.sqrt(a.mass/82)
  if(a===p)sparRibbon(bones)
  labLimbs(a,bones,col,width)
  const head=bones.head||a.head
  line(g,col,17*width,...(bones.hip||a.hip),bones[0],bones[1],...head)
  dot(g,...head,18,col)
  if(lab.profile&&a!==p)rivalKit(a,bones)
  g.translate(...(bones.hip||a.hip));g.rotate(a.twist||0)
  line(g,a===p?red:gold,4,-9,0,9,0)
  g.restore()
 }
 if(lab.spar){g.restore();return sparHud()}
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
 if(lab.tech)return techInput()
 if(lab.spar&&k!=='w'){
  if(p.anim<=0||lab.attack?.linked&&p.anim<.1)labStrike(queue.shift().k)
  return
 }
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
 if(lab.spar)name=({j:'jab',k:p.y?'slam':'kick'})[k]||name
 else if(k==='j'){
  seq=chain>0?(seq+1)%3:0;chain=.68
  name=['jab','cross','kick'][seq]
 }
 if(!name)return
 let move=labMoves[name]
 lab.attack={...move,targets:new Set(),weight:move.weight+(k==='q'?carry*.35:0),locked:k==='q'||name==='slam'}
 carry=0
 if(lab.spar)lab.attack.time=({jab:.26,cross:.46,kick:.42,sweep:.49})[name]||move.time
 strike(p,name,lab.attack.time)
 if(name==='slam')p.v=-1050
}
function labMove(d){
 let dir=Number(!!keys.d)-Number(!!keys.a)
 if(p.stun>0){p.run=p.speed=0;return}
 if(lab.tech&&techMotion(d))return
 if(p.dash>.2){
  let u=(.33-p.dash)/.13
  let target=labTarget(p.f),gap=(target.x-p.x)*p.f
  let distance=gap>0&&abs(target.y-p.y)<95?max(0,gap-52):Infinity
  p.x+=p.f*min(distance,2200*sin(PI*u)*d)
  p.run=0
  return
 }
 let target=dir*(p.anim>0?125:lab.spar&&keys.l?155:395)
 p.speed=lerp(p.speed,target,1-Math.exp(-d*(dir?20:14)))
 p.run=p.speed/395
 if(lab.spar&&p.anim<=0)p.f=Math.sign(E[0].x-p.x)||p.f
 else if(dir&&p.anim<=0)p.f=dir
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
 if(lab?.tech&&attacker===p&&lab.attack?.style==='high')return vy< -200&&vx*p.f>0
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
 if(impulse>0)reactionCues.set(a,{zone:part,start:clock,direction:Math.sign(push)||-a.f,strength:clamp(impulse/420,.46,1)})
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
 if(lab.match&&a!==p){
  lab.match.hits++
  lab.match.best=max(lab.match.best,lab.hits,1)
 }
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
  if(lab.spar)return sparHit(a,attack,contact)
  a.wind=0;attack.targets.add(a)
  labImpact(a,contact.part,attack,contact.vx,contact.vy)
  labDamage(a,Math.round(9+attack.weight*48))
  if(lab.fight)impact(a.x,F-a.y-75,attack.locked?3:1)
 }
}
function labStep(d){
 clock+=d;chain-=d;attackGap-=d;alarm-=d
 if(charging){heldTime+=d;force=clamp((heldTime-.205)/.46,0,1)}
 const previous=lab.attack,grip=lab.clinch
 labInput()
 if(lab.match&&(lab.attack&&lab.attack!==previous||lab.clinch&&lab.clinch!==grip))lab.match.attempts++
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
 if(lab.tech)techResolve(E[0])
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
 const kicking=lab?.profile&&a.move==='kick'
 if(a.beast||!kicking&&!['jab','thrust','dash','sweep'].includes(a.move)||a.wind>.14||alliesBlock(a))return
 const pose=a.weapon?'swing':kicking?'kick':a.move==='sweep'?'sweep':'jab'
 const attack=a.contact??=beginContact(a.move,0,a)
 const points=strikePoints(a,pose)
 const contact=sampleContact(attack,p,points,d,a)
 attack.points=points
 if(!contact||a.wind>.093||p.inv>0)return
 attack.targets.add(p)
 if(lab?.spar)return sparReceive(a,contact)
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
