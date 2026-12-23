const techniques={
 straight:{pose:'cross',time:.32,damage:13,weight:.19},
 hook:{pose:'jab',time:.34,damage:17,weight:.22},
 high:{pose:'kick',time:.46,damage:21,weight:.3},
 round:{pose:'kick',time:.58,damage:26,weight:.37},
 flying:{pose:'kick',time:.39,damage:20,weight:.28}
}
function setupTechnique(){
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
   lab.clinch=null;rival.cd=0;announce('PUSTY CHWYT',.3);return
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
 labDamage(rival,throwing?19:13)
 impact(rival.x,F-54,3)
 lab.guardUntil=0;lab.last='';lab.history=[]
 announce(throwing?'RZUT  −19':'OBALENIE  −13')
}
function techResolve(rival){
 if(lab.clinch)techClinch(rival)
 const attack=lab.attack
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
  const [left,top]=flash.point,age=1-(flash.until-clock)/.115
  for(let ray=0;ray<8;ray++){
   const dx=cos(ray*PI/4)*flash.size,dy=sin(ray*PI/4)*flash.size
   line(g,ray%2?gold:'#fff',4,left+dx*age,top+dy*age,left+dx,top+dy)
  }
 }
 const aim=techAim()
 const actions=aim>0?'J  TYLNY PROSTY     K  WYSOKI KOP     L  DOSKOK     H  RZUT':aim<0?'J  SIERPOWY     K  OBRÓT     L  ODSKOK     H  RZUT':'J  PROSTY     K  KOP     L  GARDA     H  OBALENIE'
 if(touch){
  const tip=rival.wind>0?'GARDA tuż przed ciosem = parada':aim?actions.replace(/[JKLH]  /g,''):'Kierunek zmienia ciosy   •   PIĘŚĆ ↑ wybicie  ↓ podcięcie'
  label(tip,W/2,H*.29,19,ink,'center',W*.88)
 }else{
  label(actions,W/2,F+40,19,gold,'center',W*.94)
  label('A/D + akcja: zmień technikę    •    W skok    R wybicie    S podcięcie    Przytrzymaj J: mocny',W/2,F+74,16,'#ffeac7','center',W*.94)
 }
}
