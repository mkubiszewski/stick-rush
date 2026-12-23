const rivalProfiles={
 boxer:{name:'BOKSER',color:'#542337',damage:11,spacing:60,speed:250,range:86,
  moves:['jab','jab','jab'],wind:[.39,.29,.33],rest:[.18,.2,.93],tip:'Po trzecim prostym wejdź z kontrą'},
 kicker:{name:'KICKBOKSER',color:'#145759',damage:19,spacing:91,speed:210,range:99,
  moves:['kick','sweep'],wind:[.49,.61],rest:[.64,.82],tip:'Skróć dystans doskokiem po kopnięciu'},
 wrestler:{name:'ZAPAŚNIK',color:'#423064',damage:14,spacing:50,speed:240,range:64,
  moves:['grip','jab'],wind:[.52,.38],rest:[.97,.48],tip:'Chwyt omija gardę • odskocz lub skocz'},
 berserker:{name:'BERSERKER',color:'#832815',damage:29,spacing:122,speed:290,range:184,
  moves:['dash'],wind:[.72],rest:[1.13],tip:'Sprowokuj szarżę • po pudle masz czas na kontrę'}
}
function rivalPlan(rival,step,distance){
 const profile=lab.profile
 if(rival.cd<=0&&distance<=profile.range&&p.y<55){
  const index=rival.pattern%profile.moves.length
  startWind(rival,profile.moves[index],profile.range,profile.wind[index],0)
  return
 }
 const retreat=clock<lab.retreat
 const gap=distance-(retreat?138:profile.spacing)
 if(gap<0&&!retreat&&profile!==rivalProfiles.kicker)return
 rival.run=rival.f*clamp(gap/20,-1,1)
 rival.x+=rival.run*profile.speed*step
}
function rivalRecover(rival){
 const profile=lab.profile
 rival.cd=profile.rest[(rival.pattern-1)%profile.moves.length]
 if(profile===rivalProfiles.kicker)lab.retreat=clock+.31
 if(!rival.contact?.targets.has(p))lab.exposed=clock+min(.78,rival.cd)
}
function rushForward(rival,step){
 if(rival.wind>.34||rival.wind<.1)return
 const space=(p.x-rival.x)*rival.f-60
 const remaining=128-abs(rival.x-rival.originX)
 rival.x+=rival.f*max(0,min(space,remaining,step*560))
}
function finishGrapple(rival){
 rival.cd=lab.profile.rest[0]
 if((p.x-rival.x)*rival.f<=0||abs(p.x-rival.x)>68||p.y>8||p.inv>0){
  lab.exposed=clock+.68
  announce('PUDŁO  ·  KONTRUJ!',.55)
  return
 }
 resetDrive();queue=[];lab.attack=lab.clinch=null
 p.anim=p.speed=0;p.stun=.58;p.fall=.68;p.dx=rival.f*325;p.v=250
 strike(rival,'throw',.31)
 labDamage(p,24);impact(p.x,F-52,3)
 announce('RZUT  −24')
}
function rivalKit(rival,bones){
 const profile=lab.profile
 if(profile===rivalProfiles.boxer){
  for(const joint of [4,8])dot(g,bones[joint],bones[joint+1],10,'#ca3421')
 }else if(profile===rivalProfiles.kicker){
  for(const joint of [10,14])line(g,'#28a497',9,...bones.slice(joint,joint+4))
 }else if(profile===rivalProfiles.wrestler){
  line(g,'#845fc1',17,-7,-5,6,-5)
 }else{
  const [left,top]=bones.head||rival.head
  line(g,'#ff6826',6,left-16,top-5,left+16,top-5)
  line(g,'#ff6826',4,left-15,top-5,left-34,top+5*sin(clock*12))
 }
}
const techniques={
 straight:{pose:'cross',time:.32,damage:13,weight:.19},
 hook:{pose:'jab',time:.34,damage:17,weight:.22},
 high:{pose:'kick',time:.46,damage:21,weight:.3},
 round:{pose:'kick',time:.58,damage:26,weight:.37},
 flying:{pose:'kick',time:.39,damage:20,weight:.28}
}
function setupTechnique(){
 if(lab.match)Object.assign(lab,{errors:0,errorUntil:0,restUntil:0,feintReady:0})
 $('extra').hidden=false;$('loot').hidden=true
 Object.assign(lab,{history:[],stepReady:0,clinch:null,flash:null,retreat:0,counterUntil:0})
}
function techAim(){
 const direction=Number(!!keys.d)-Number(!!keys.a)
 return direction*(Math.sign(E[0].x-p.x)||p.f)
}
function techKey(key){
 const aim=techAim()
 if(key==='l'&&!aim)return false
 if(!['k','h','l','s','r','i','w'].includes(key))return false
 resetDrive()
 queue=[{k:key,aim,until:clock+.18}]
 return true
}
function techInput(){
 if(lab.clinch||p.anim>0&&!(lab.attack?.linked&&p.anim<.1))return
 if(lab.match&&fightTired())return
 const {k:key,aim=0}=queue.shift()
 p.f=Math.sign(E[0].x-p.x)||p.f
 lab.attack=null
 if(key==='w'){
  if(!p.y)p.v=738
  return
 }
 if(key==='l')return techStep(aim)
 if(key==='h')return techGrip(aim)
 const style=techStyle(key,aim)
 if(!style)return labStrike(key)
 const move=techniques[style]
 lab.attack={...labMoves[move.pose],...move,style,targets:new Set()}
 strike(p,move.pose,move.time)
 if(style==='flying'){
  p.dx=p.f*290
  p.v=min(85,p.v)
 }
}
function techStyle(key,aim){
 if(key==='i')return 'round'
 if(!aim)return
 if(key==='j')return aim>0?'straight':'hook'
 if(key==='k')return p.y?'flying':aim>0?'high':'round'
}
function techStep(aim){
 if(p.y||clock<lab.stepReady)return
 lab.stepReady=clock+.53
 lab.stepDir=aim*p.f
 p.speed=p.dx=0
 if(aim<0)p.inv=.13
 strike(p,'dash',.2)
}
function techMotion(step){
 if(lab.clinch){p.speed=p.run=0;return true}
 if(p.pose!=='dash'||p.anim<=0)return false
 const gap=(E[0].x-p.x)*lab.stepDir
 const travel=870*sin(PI*p.anim/p.duration)*step
 p.x+=lab.stepDir*(gap>0?min(travel,max(0,gap-54)):travel)
 p.run=0
 return true
}
function techGrip(aim){
 if(p.y)return
 strike(p,'grip',.38)
 lab.clinch={aim,grabAt:clock+.1,releaseAt:clock+.27,held:false}
}
function techClinch(rival){
 const grip=lab.clinch
 if(p.stun>0||p.y){lab.clinch=null;return}
 if(clock<grip.grabAt)return
 if(!grip.held){
  if(abs(rival.x-p.x)>68||rival.y>5||rival.fall>0||lab.counterUntil>clock){
   lab.clinch=null;rival.cd=0;announce('PUSTY CHWYT',.3)
   if(lab.match)fightError()
   return
  }
  grip.held=true
  rival.wind=rival.dx=p.dx=0;rival.stun=.24
  rival.spring.chest.v=-5
 }
 if(clock<grip.releaseAt)return
 lab.clinch=null
 const throwing=grip.aim!==0
 strike(p,'throw',.31)
 rival.dx=p.f*(throwing?450:90);rival.v=throwing?345:0
 rival.fall=throwing?.62:.84;rival.stun=.48;rival.cd=.55
 rival.spring.hip.v=-180
 if(lab.match)fightLearn('CHWYT',false)
 labDamage(rival,throwing?19:13)
 impact(rival.x,F-54,3)
 lab.guardUntil=0;lab.last='';lab.history=[]
 announce(throwing?'RZUT  −19':'OBALENIE  −13')
}
function techResolve(rival){
 if(lab.clinch)techClinch(rival)
 const attack=lab.attack
 if(lab.match&&attack)fightCheckMiss(attack)
 if(!attack||attack.targets.size||attack.missed||p.anim>attack.time*.45)return
 attack.missed=true
 if(rival.stun>0||rival.wind>0||rival.fall>0)return
 rival.cd=0;lab.punishUntil=clock+.4
}
function technician(rival,step,distance){
 const punish=lab.punishUntil>clock
 if(rival.cd<=0&&distance<=94&&p.y<55){
  const low=!punish&&(keys.l||rival.pattern%3===1)
  startWind(rival,low?'sweep':'jab',105,punish?.3:low?.58:.43,0)
  return
 }
 const spacing=clock<lab.retreat?145:punish?62:76
 const gap=distance-spacing
 if(gap<0&&spacing<100)return
 rival.run=rival.f*clamp(gap/24,-1,1)
 rival.x+=rival.run*step*(punish?335:195)
}
function techRecover(rival){
 lab.counterUntil=0
 const landed=rival.contact?.targets.has(p)
 rival.cd=landed?.66:.8
 if(landed)lab.retreat=clock+.36
 else lab.exposed=clock+.42
}
function techDefence(rival,style,repeat){
 if(clock<lab.exposed){lab.history=[];return false}
 const history=lab.history
 if(clock>=lab.linkUntil+1.2)history.length=0
 const pair=history.length===3&&history[0]===history[2]&&history[1]===style
 history.push(style)
 if(history.length>3)history.shift()
 if(!repeat&&!pair&&clock>=lab.counterUntil)return false
 if(!rival.wind&&rival.fall<=0&&rival.y<5){
  rival.stun=0;rival.f=Math.sign(p.x-rival.x)||rival.f
  startWind(rival,'jab',105,.34,0)
 }
 if(rival.wind>0)lab.counterUntil=clock+rival.wind
 p.dx=-p.f*86
 announce(pair?'CZYTAM SERIĘ!':'BLOK  ·  ZMIEŃ RYTM',.32)
 return true
}
function techImpact(rival,attack,contact){
 const style=attack.style||p.pose
 if(style==='straight'){rival.dx*=.45;lab.openUntil=clock+.37}
 if(style==='upper')rival.v=max(330,rival.v)
 if(style==='round')rival.fall=.58
 lab.flash={point:contact.point,until:clock+.115,size:attack.weight*105}
}
function techHud(rival){
 const flash=lab.flash
 if(flash&&clock<flash.until){
  const camera=sparCamera(),left=camera.project(flash.point[0]),top=F+(flash.point[1]-F)*camera.zoom
  const age=1-(flash.until-clock)/.115
  for(let ray=0;ray<8;ray++){
   const dx=cos(ray*PI/4)*flash.size,dy=sin(ray*PI/4)*flash.size
   line(g,ray%2?gold:'#fff',4,left+dx*age,top+dy*age,left+dx,top+dy)
  }
 }
 const read=lab.match&&fightRead()
 if(lab.match&&(clock<lab.restUntil||read)){
  const hint=clock<lab.restUntil?'ODDECH  ·  RUCH I GARDA':`RYWAL CZYTA: ${read}  ·  ZMIEŃ CIOS LUB ZRÓB ZWÓD`
  label(hint,W/2,touch?H*.29:F+40,19,touch?ink:gold,'center',W*.92)
  return
 }
 const aim=techAim()
 const actions=aim>0?'J  TYLNY PROSTY     K  WYSOKI KOP     L  DOSKOK     H  RZUT':aim<0?'J  SIERPOWY     K  OBRÓT     L  ODSKOK     H  RZUT':'J  PROSTY     K  KOP     L  GARDA     H  OBALENIE'
 if(touch){
  let tip=lab.profile?.tip||'Kierunek zmienia ciosy   •   PIĘŚĆ ↑ wybicie  ↓ podcięcie'
  if(aim)tip=actions.replace(/(?:^| +)[JKLH]  /g,'   ')
  if(rival.wind>0&&rival.move!=='grip')tip='GARDA tuż przed ciosem = parada'
  label(tip,W/2,H*.29,19,ink,'center',W*.88)
 }else{
  label(actions,W/2,F+40,19,gold,'center',W*.94)
  const hint=lab.profile?.tip||'A/D + akcja: zmień technikę    •    W skok    R wybicie    S podcięcie    Przytrzymaj J: mocny'
  label(hint,W/2,F+74,16,'#ffeac7','center',W*.94)
 }
}
