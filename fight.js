const fightOrder=['boxer','kicker','wrestler','berserker','tech']
const fightCard=$('fightCard'),fightPick=$('fightPick')
function fightProfile(role){
 return rivalProfiles[role]||{name:'TECHNIK',tip:'Czyta powtórzenia. Zmieniaj techniki i tempo.'}
}
for(const role of fightOrder)fightPick.add(new Option(fightProfile(role).name,role))

function fightPanel(stage,title,note,action,next,choose=false){
 $('fightStage').textContent=stage
 $('fightTitle').textContent=title
 $('fightNote').textContent=note
 fightPick.hidden=$('fightTour').hidden=!choose
 $('fightNext').textContent=action
 $('fightNext').onclick=next
 if(!fightCard.open)fightCard.showModal()
 $('fightNext').focus()
}
function fightExit(){
 fightCard.close()
 if(lab?.match)$('leaveLab').click()
}
$('fightExit').onclick=fightExit
fightCard.oncancel=fightExit
$('fightEntry').onclick=fightPick.onchange=()=>{
 fightPanel('FIGHT NIGHT   /   DO DWÓCH ZWYCIĘSTW','WYBIERZ RYWALA',
  fightProfile(fightPick.value).tip,'SZYBKA WALKA',()=>fightVersus([fightPick.value]),true)
}
$('fightTour').onclick=()=>fightVersus(fightOrder)

function fightVersus(order,index=0){
 const profile=fightProfile(order[index])
 const stage=order.length===1?'SZYBKA WALKA':`TURNIEJ   /   ${index+1} Z ${order.length}`
 const match={order,index,stage,wins:0,losses:0,attempts:0,hits:0,counters:0,best:0,seconds:0,read:'',streak:0}
 const feint=touch?'Przytrzymaj PIĘŚĆ i stuknij GARDĘ':'Przytrzymaj J i naciśnij L'
 fightPanel(stage,`TY  VS  ${profile.name}`,`${profile.tip}\nSeria: pięść → kop   •   Zwód: ${feint}`, 'DO WALKI ▶',()=>fightRound(match))
}
function fightRound(match){
 fightCard.close()
 $('labMode').value=match.order[match.index]
 match.delay=1.8
 openLab(true,match)
}
function fightKnockout(){
 const match=lab.match
 match.seconds+=clock
 if(p.hp>0)match.wins++
 else match.losses++
 match.delay=1.65
 keys={}
}
function fightZone(pose){
 if(pose==='sweep')return 'DÓŁ'
 return pose==='kick'||pose==='slam'?'KOP':'PIĘŚĆ'
}
function fightRead(){
 return lab.match.streak>=2?lab.match.read:''
}
function fightLearn(zone,counter){
 const match=lab.match
 lab.errors=0
 if(match.read!==zone)match.streak=0
 if(!counter)return
 match.counters++
 match.read=zone
 match.streak++
}
function fightCheckMiss(attack){
 if(attack.linked||attack.failed)return
 if(!attack.targets.size&&p.anim>attack.time*.45)return
 attack.failed=true
 fightError()
}
function fightError(){
 lab.errors=clock<lab.errorUntil?lab.errors+1:1
 lab.errorUntil=clock+1.15
 if(lab.errors<3)return
 lab.errors=0
 lab.restUntil=clock+.92
 announce('ZŁAP ODDECH  ·  BROŃ SIĘ',.8)
}
function fightCover(rival,zone){
 if(clock>=lab.exposed||fightRead()!==zone)return false
 lab.exposed=0
 rival.stun=0;rival.cd=.08
 p.dx=-p.f*115
 announce('CZYTAM KONTRĘ  ·  ZMIEŃ CIOS',.68)
 return true
}
function fightFeint(){
 if(!charging||heldTime<.12||p.anim>0||p.stun>0||p.y||techAim()||clock<lab.feintReady)return false
 const rival=E[0]
 if(rival.wind||rival.fall>0||abs(rival.x-p.x)>115||clock<lab.restUntil)return false
 resetDrive();queue=[]
 lab.feintReady=clock+2.4
 lab.match.streak=0
 lab.guardUntil=0;lab.exposed=clock+.52
 rival.cd=max(.52,rival.cd)
 rival.spring.chest.v=-4
 announce('ZWÓD  ·  ATAKUJ!',.48)
 return true
}
function fightTired(){
 if(clock>=lab.restUntil)return false
 const action=queue[0].k
 if(action==='w'||action==='l')return false
 queue.shift()
 return true
}
function fightBreak(delta){
 const match=lab.match
 if(match.delay<=0)return !!lab.result
 match.delay=max(0,match.delay-delta)
 if(match.delay>0)return true
 if(!lab.result)pad.hidden=!touch
 else if(max(match.wins,match.losses)<2)fightRound(match)
 else fightSummary(match)
 return true
}
function fightSummary(match){
 const {order,index,stage,wins,losses,hits,attempts,counters,best,seconds}=match
 const won=wins===2,more=won&&index+1<order.length
 const champion=won&&!more&&order.length>1
 const title=champion?'MISTRZ TURNIEJU':won?'WYGRANA':'PORAŻKA'
 const accuracy=attempts?Math.round(100*hits/attempts):0
 const note=`Celność ${accuracy}% (${hits}/${attempts})   •   Kontry ${counters}\nNajdłuższa seria ×${best}   •   Czas ${seconds.toFixed(1)} s`
 const action=more?'NASTĘPNY RYWAL ▶':champion?'NOWY TURNIEJ':'REWANŻ'
 fightPanel(stage,`${title}   ${wins}:${losses}`,note,action,()=>fightVersus(order,more?index+1:champion?0:index))
}
function fightPose(actor,bones){
 const progress=1-lab.match.delay/1.65
 if(actor.hp<=0){
  if(progress<.22)fightBurst(progress/.22)
  const fall=min(1,progress*1.85)**2
  g.translate(0,(43+actor.y)*fall)
  g.rotate(-PI*.5*fall)
 }else{
  g.translate(0,actor.y*min(1,progress*2))
  const lift=smooth(clamp((progress-.32)/.28,0,1))
  const stance=[-25,-34,-32,-68,25,-34,32,-68,-10,20,-23,46,14,20,24,46]
  stance.forEach((value,index)=>{bones[index+2]=lerp(bones[index+2],value,lift)})
 }
}
function fightBurst(age){
 for(let ray=0;ray<12;ray++){
  const angle=ray*PI/6,dx=cos(angle),dy=sin(angle)
  const reach=ray%2?83:116,inner=reach*age,outer=inner+40*(1-age)
  line(g,ray%2?'#fff7cf':red,5,dx*inner,dy*inner-23,dx*outer,dy*outer-23)
 }
}
function fightHud(){
 const {stage,delay,wins,losses}=lab.match
 const round=wins+losses+(lab.result?0:1)
 label(`${stage}   •   RUNDA ${round}`,W/2,H*.115,17,ink,'center',W*.6)
 if(mode==='pause')return false
 if(lab.result){
  const won=p.hp>0
  label(delay>1?'K.O.!':won?'RUNDA DLA CIEBIE':'RUNDA RYWALA',W/2,F*.46,48,won?'#126459':red,'center',W*.85)
  return true
 }
 if(delay<=0)return false
 if(fightRead())label(`RYWAL CZYTA: ${fightRead()}  ·  ZMIEŃ KONTRĘ`,W/2,F*.61,21,ink,'center',W*.86)
 label(Math.ceil(delay/.6),W/2,F*.49,84,red)
 return true
}
