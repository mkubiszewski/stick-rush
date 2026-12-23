// Only commit a street's outcomes once it is clear. A retry discards its temporary state.
const pathRun=(()=>{
 const arts=[
  ['Cisza','Po paradzie świat zwalnia na chwilę.'],
  ['Pęd','Cios w biegu zadaje o połowę więcej obrażeń.'],
  ['Pusta dłoń','Rozbrojenie przywraca 8 punktów zdrowia.'],
  ['Echo','Trzeci cios serii przywołuje cień.'],
  ['Oddech','Zyskujesz dłuższe okno parowania.'],
  ['Pęknięcie','Meteor uderza też w pobliskich wrogów.']
 ]
 let ledger,stage,day,choices=[],summary='',time=0
 const has=i=>!!ledger?.arts.has(i)
 const date=()=>new Date().toISOString().slice(0,10)
 function reset(daily=false){
  day=daily?date():''
  ledger={free:0,fallen:0,arts:new Set(),ally:false}
  summary='';stage=null;choices=[];time=0
 }
 function dailyRoad(){
  const pool=[1,2,5,7,9,10,12,15,16,19,20,22,25,26,27,30,31,34,36,37,40,41,42]
  return day?pool[Math.floor(Date.parse(day)/86400000)%pool.length]:0
 }
 function open(){
  stage={free:0,help:0,pause:0,brush:null,clean:true,total:roster.units.length,streak:0}
  time=0
  if(ledger.ally&&reserve.length>1){
   reserve.pop();stage.help=1
   speech='„Ty puściłeś mnie. Ja zatrzymam patrol”.'
   burst(p.x,F-80,'#8fffe1',14)
  }else if(!road||day)speech='Złoty znak  •  Błysk przed ciosem, potem nie atakuj'
  else if(E[0].type===3)speech='Przełam rytm  •  '+needed(E[0])+' udanych parad lub walka'
  else if(ledger.fallen>=8&&ledger.fallen>ledger.free*2) speech='„Widziałem, co zrobił. Nie czekaj na rozkaz”.'
 }
 function needed(a){
  return a.mirror?4:a.type===3?3:(a.tactic==='giant'||ledger.fallen-ledger.free>=10&&!a.beast)?2:1
 }
 function windowFor(a){
  return (a.move==='ram'?.84:.29)+(has(4)?.085:0)
 }
 function ready(a){
  return a.hp>0&&a.wind>0&&a.wind<=windowFor(a)&&!a.connected&&
   (a.beast||a.move==='stone'||abs(a.x-p.x)<=max(175,a.reach||0))
 }
 function canBlink(){
  return !!stage&&mode==='play'&&!duel&&!lab&&!storm&&!grab&&!p.travelDash&&p.dash<=0&&!(p.anim>.07&&p.lockedStrike)
 }
 function peekThreat(){
  if(!canBlink())return null
  const rock=stones.find(b=>b.owner?.hp>0&&!b.spent&&(p.x-b.x)*b.dx>0&&abs(p.x-b.x)<158)
  if(rock)return {enemy:rock.owner,rock}
  let enemy=null
  for(const foe of E)if(ready(foe)&&(!enemy||foe.wind<enemy.wind))enemy=foe
  return enemy?{enemy}:null
 }
 function parry(a){
  stage.brush={x:(p.x+a.x)/2,y:F-a.y-66,f:p.f,life:.42}
  a.wind=a.hold=a.breakAt=a.dx=a.v=a.anim=0;a.contact=null
  a.cd=1;a.stun=.82;a.guardUntil=clock+1
  if(a.beast){a.y=0;a.connected=false}
  p.v=0
  a.blocks=(a.blocks||0)+1
  p.inv=.69;p.dash=.19;counter=.66
  attackGap=max(attackGap,.38)
  stage.pause=has(0)?.58:.19
  let left=needed(a)-a.blocks
  if(a.mirror&&left===1)campaign.turn()
  if(left>0){
   announce('PARADA   ·   JESZCZE '+left,.7);a.stun=.45
  }else{
   a.offer=.72
   announce(a.beast?'UWOLNIJ':'ODŁÓŻ BROŃ',.38)
  }
  burst(a.x,F-a.y-66,'#fff6b8',16);boom(660,.17,.13);buzz(2)
 }
 function offered(){return E.find(a=>a.offer>0&&a.hp>0)}
 function spare(a,manual=false){
  if(!a||a.hp<=0)return false
  combatTrace?.reaction(a,'release',manual?'manual':'auto')
  disarm(a,-a.f)
  Object.assign(a,{offer:0,spared:true,hp:0,dead:.88,dx:0,wind:0,flight:0,hold:0,stun:0,tumble:0,breakAt:0})
  if(a===lock)lock=null
  if(a===mark)mark=null
  if(a===grab)grab=null
  stage.free++;stage.streak++
  campaign.release(a);counter=0
  score+=300+min(8,stage.streak)*45
  if(manual){strike(p,'take',.2);p.inv=.32;if(has(2))p.hp=min(100,p.hp+8)}
  if(stage.streak%3===0){rhythm.flow=1.05;p.hp=min(100,p.hp+5)}
  burst(a.x,F-66,'#8affdd',18);boom(880,.32,.11)
  announce(a.beast?'WOLNY':manual?'ROZBROJENIE':'OCALONY',.58)
  if(a.mirror)toll()
  return true
 }
 function tick(d){
  if(stage.brush)stage.brush.life-=d
  for(const a of E)if(a.hp>0&&a.offer>0&&(a.offer-=d)<=0)spare(a)
 }
 function react(a){
  if(!a.offer)return
  a.offer=0;a.blocks=0;stage.streak=0
 }
 function tempo(d){
  if(!stage||duel||lab||storm)return 1
  if(road<3&&E.some(ready)&&p.dash<=0)return .67
  stage.pause=max(0,stage.pause-d)
  return stage.pause>0?.38:1
 }
 function countTime(d){if(!duel&&!lab&&stage){time+=d;if(p.hp<100)stage.clean=false}}
 function night(){
  if(!ledger||day)return road/44
  return clamp(road/88+(ledger.fallen-ledger.free)*.018,0,1)
 }
 function conclude(){
  const {free,help,total}=stage,fallen=total-free-help
  ledger.free+=free;ledger.fallen+=fallen
  ledger.ally=free>=3&&!fallen
  summary='Ocaleni '+free+'   ·   Polegli '+fallen+(help?'   ·   Zawróceni '+help:'')
  if(ledger.ally)summary+='   /   Ktoś wróci ci pomóc.'
  return {free,fallen,help}
 }
 function reward(){
  const left=arts.map((_,i)=>i).filter(i=>!has(i))
  if(road%3||!left.length||day)return false
  const n=Math.floor(road/3)-1
  choices=[...left.slice(n%left.length),...left.slice(0,n%left.length)].slice(0,3)
  page('gate','TECHNIKA  /  '+summary,'Pamięć mięśni','Wybierz ruch, który zostanie z tobą do końca drogi.','','','')
  $('paths').hidden=true
  let list=$('skills');list.hidden=false;list.replaceChildren()
  choices.forEach((id,i)=>{
   let button=document.createElement('button')
   let title=document.createElement('b'),desc=document.createElement('span')
   title.textContent=(i+1)+'   '+arts[id][0];desc.textContent=arts[id][1]
   button.append(title,desc);button.onclick=()=>pick(i);list.append(button)
  })
  return true
 }
 function pick(i){
  if(choices[i]===undefined)return
  ledger.arts.add(choices[i]);choices=[];askGate()
 }
 function brush(){
  const ring=stage?.brush
  if(!ring||ring.life<=0)return
  const u=1-ring.life/.42
  g.save();g.translate(ring.x,ring.y);g.scale(ring.f,.78)
  g.globalAlpha=1-u*u
  for(let strand=0;strand<3;strand++){
   let edge=[],inside=[]
   for(let j=0;j<=32;j++){
    const q=j/32,angle=.7+u*1.35+q*5.45
    let r=65+u*48+strand*5+sin(j*3.1)*1.5
    let width=(strand===0?13:3)*sin(PI*q)**.6
    edge.push(r*cos(angle),r*sin(angle));inside.unshift((r-width)*cos(angle),(r-width)*sin(angle))
   }
   poly(g,['#141628','#9effd5','#fff7cd'][strand],edge.concat(inside))
  }
  g.restore()
 }
 function offerHint(enemy){
  const seconds=max(.1,enemy.offer).toFixed(1).replace('.',',')
  const grabHint=touch?'ROZBRÓJ':'H ROZBRÓJ'
  const attackHint=counter>0?(touch?'ATAK: KONTRA':'J KONTRA'):(touch?'ATAK':'J ATAK')
  return `CZEKAJ ${seconds} s  ·  ${grabHint}  ·  ${attackHint}`
 }
 function hud(threat=peekThreat()){
  const cue=!!threat
  $('blink').classList.toggle('parry',cue)
  if(!stage||duel||storm||lab)return
  let a=cue?null:offered()
  if(stage.free||stage.help){
   const msg='OCALENI  '+stage.free+(stage.help?'    +1 SOJUSZNIK':'')
   line(g,'#142527e8',24,W/2-92,75,W/2+92,75);label(msg,W/2,80,14,'#a4ffe1')
  }
  if(a||cue){
   let msg=a?offerHint(a):(touch?'»   BŁYSK TERAZ':'L   ·   BŁYSK TERAZ')
   let y=H>W?H*.28:195,w=a?min(236,W*.42):min(198,W*.29)
   line(g,ink,34,W/2-w,y,W/2+w,y)
   label(msg,W/2,y+5,min(17,2*w/(msg.length*.64)),a?'#a4ffe1':gold)
   if(a)line(g,'#82ffdc',3,W/2-w,y+16,W/2-w+2*w*min(1,a.offer/(a.yielded?1.15:.72)),y+16)
  }
 }
 function glyph(parryReady,x,y){
  dot(g,x,y-23,17,ink);label(parryReady?'»':'◇',x,y-16,23,parryReady?gold:'#84ffdf')
 }
 function total(){return 'Ocaleni '+ledger.free+'   ·   Polegli '+ledger.fallen}
 function challenge(){
  const url=new URLSearchParams(location.search)
  const value=Number(url.get('beat'))
  return day&&url.get('daily')===day&&Number.isSafeInteger(value)&&value>0&&value<10000000?'Cel znajomego · '+value+' pkt':''
 }
 function dailyEnd(win){
  const key='rush.daily.'+day
  let rows=[]
  try{rows=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
  const sec=time.toFixed(1),value=score+stage.free*100+max(0,Math.floor(6000-time*30))+p.hp*10
  if(win){
   rows.push({value,sec,free:stage.free,best,clean:stage.clean})
   rows.sort((a,b)=>b.value-a.value);rows=rows.slice(0,5)
   try{localStorage.setItem(key,JSON.stringify(rows))}catch{}
  }
  const board=rows.slice(0,3).map((a,i)=>(i+1)+'.  '+a.value+' pkt  ·  '+a.sec+' s  ·  ×'+a.best+'  ·  '+a.free+' ocal.'+(a.clean?'  ★':'')).join('\n')
  page('epilogue','PRÓBA DNIA   /   '+day,win?value+' pkt':'Jeszcze raz?',(challenge()?challenge()+'\n':'')+sec+' s   ·   Kombo ×'+best+'   ·   Ocaleni '+stage.free+(board?'\n\nNa tym urządzeniu\n'+board:''),'','Powtórz','Menu')
  $('shareDay').hidden=false
  $('shareDay').onclick=async()=>{
   let url=new URL(location.pathname,location.origin);url.searchParams.set('daily',day)
   if(win)url.searchParams.set('beat',String(value))
   const text='Stick Rush · '+day+(win?' · '+value+' pkt':'')+' · Pobij mój wynik!'
   try{
    if(navigator.share)return await navigator.share({text,url:url.href})
    await navigator.clipboard.writeText(text+' '+url.href);$('shareDay').textContent='Link skopiowany'
   }catch(e){if(e.name!=='AbortError')window.prompt('Skopiuj wyzwanie',url.href)}
  }
 }
 return {reset,open,canBlink,peekThreat,parry,spare,react,tick,tempo,countTime,hud,brush,glyph,has,offered,night,conclude,reward,pick,total,challenge,dailyEnd,dailyRoad,
  get learning(){return choices.length>0},get daily(){return day},get summary(){return summary},get peaceful(){return ledger&&ledger.free>ledger.fallen}}
})()
