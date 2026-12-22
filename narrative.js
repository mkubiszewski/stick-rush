const campaign = (() => {
 const scenes=scriptBook.acts.flatMap(([tag,color,entries])=>
  entries.map(([title,text,yes,no])=>({tag,color,title,text,yes,no})))
 const current=()=>scenes[min(road,scenes.length-1)]
 const title=()=>current().title
 let history,round,previous='',insert=null

 function reset(){
  history={rest:0,force:0,refusals:0,variations:0,waits:0}
  previous=''
  try{previous=localStorage.getItem('rush.lastShift')||''}
  catch(error){console.warn('Nie można odczytać historii',error)}
 }
 function extra(){
  if(previous==='watch'&&road===3)return 'Na poręczy wisi jeden rozcięty węzeł.'
  if(previous==='choir'&&road===4)return 'We wdechu rozpoznajesz swój głos.'
  if(previous==='local'&&road===6)return 'W szwie worka tkwi igła.'
  return previous&&scriptBook.reprises[road]||''
 }
 function cutaway(){
  const available={15:history.rest>0,24:history.variations>=5,31:history.rest>=3,
   36:history.force>=12,42:history.waits>=6}
  return available[road]?scriptBook.inserts[road]:null
 }
 function show(){
  round={rest:0,force:0,refusals:0,variations:0,waits:0,last:'',hits:0,turnTime:null,returned:false}
  insert=pathRun.daily?null:cutaway()
  panel.style.setProperty('--signal',current().color)
  if(insert)return page('gate','POZA KADREM',...insert,'Dalej  →','')
  gate()
 }
 function gate(){
  insert=null
  const {tag,text}=current()
  const intro=pathRun.daily?'Jedna grupa. Ten sam układ dla wszystkich. Wynik zależy od czasu, zdrowia, oszczędzonych i punktów walki.':text
  const hint=road===0?'Złoty » oznacza Błysk. Po uniku poczekaj, żeby ocalić, albo uderz, żeby skontrować.':pathRun.summary
  page('gate',pathRun.daily?'PRÓBA DNIA   /   '+pathRun.daily:tag+'  /  '+places[chapter()].toUpperCase(),pathRun.daily?places[chapter()]:title(),[intro,pathRun.daily?pathRun.challenge():extra(),hint].filter(Boolean).join('\n\n'),'','Ruszaj  →','')
  if(road%9===0)toll()
 }
 function answer(){
  if(insert)return gate()
  const refuse=pathRun.peaceful
  const quote=refuse?current().no:current().yes
  page('vow',road>=25?'KANAŁ WEWNĘTRZNY':'RONIN',title(),'',quote,'Dalej  →','')
  vowTime=clamp(quote.length*.052,1.55,3.4)
  $('vowBar').style.setProperty('--span',vowTime+'s')
  if(pathRun.daily)return enterGate()
  audio()
  if(!refuse)boom(125,.27,.12)
 }
 function voice(){
  const lines=scriptBook.voices[road]
  if(lines)return lines[Number(pathRun.peaceful)]
  if(road===21&&history.force>=7)return '„To on. Odsuńcie się od okien”.'
  if(road===37&&history.refusals>=15)return '„Mamy zapis wszystkich twoich odmów”.'
  return ''
 }
 function opening(){
  if(E[0].type===3&&history.rest>=3)E[0].cd+=.55
  pathRun.open()
 }
 function strike(move){
  if(!round)return
  if(!round.hits&&waveAge>3)round.waits++
  if(move!==round.last&&combo>=3)round.variations++
  if(['send','slam','throw','swing','fatal'].includes(move))round.force++
  round.last=move
  round.hits++
  if(round.turnTime!==null)round.turnTime=null
 }
 function release(foe){
  round.rest++
  if(foe.mirror)round.returned=true
  if(round.rest===1){
   speech=foe.beast?'Przekaźnik gaśnie. Stworzenie ucieka.':road<20?'„Mogę po prostu odejść?”':'„To była moja ręka”.'
   speechTime=1.6
  }
 }
 function turn(){
  round.turnTime=0
  speech='„Nie kończ za mnie”.'
  speechTime=2.2
 }
 function update(d){
  if(!round||duel)return
  pathRun.tick(d)
  if(round.turnTime===null)return
  if(p.stun>0||p.anim>0&&p.pose!=='dash')return
  round.turnTime+=d
  if(round.turnTime<1.3)return
  round.returned=true
  round.turnTime=null
  speech='„Jeszcze jeden unik. Bez kontry”.'
  speechTime=1.8
  toll()
 }
 function ending(){
  if(round.returned&&round.rest>0&&history.refusals>=3)return 'local'
  if(pathRun.peaceful&&history.rest>=10)return 'choir'
  return 'watch'
 }
 function finish(){
  const resultRound=pathRun.conclude()
  if(pathRun.daily)return pathRun.dailyEnd(true)
  round.refusals=Number(!resultRound.fallen)
  round.force+=resultRound.fallen*2
  for(const key of Object.keys(history))history[key]+=round[key]
  if(++road<scenes.length){if(!pathRun.reward())askGate();return}
  const result=ending()
  record=max(record,score)
  try{localStorage.rush=record;localStorage.setItem('rush.lastShift',result)}
  catch(error){console.warn('Nie można zapisać historii',error)}
  page('epilogue','PO ŚWICIE   /   '+pathRun.total(),...scriptBook.endings[result],'Od początku','Menu')
  toll()
 }
 function gain(){
  if(road===44)return clamp((waveAge-2)/3,0,.68)
  if(road%9===8)return clamp(waveAge-1,0,.8)
  return 1
 }
 function name(){
  if(lab||road<18)return 'RONIN'
  if(road===44)return round.returned?'RONIN':'RONIN +1s'
  return road>=25?'RONIN / E':'RONIN_'
 }
 function light(){
  g.save()
  g.globalAlpha=.13
  g.fillStyle=current().color
  g.fillRect(0,0,W,H)
  g.restore()
 }
 function projection(){
  if(!insert)return false
  g.save()
  g.fillStyle='#100e17';g.fillRect(-145,-112,290,224)
  const color=current().color
  g.fillStyle=color
  for(let x=-130;x<140;x+=24){
   for(const y of [-96,87])g.fillRect(x,y,12,9)
  }
  const delay=sin(t*2)*14
  for(const f of [-1,1]){
   const x=f*56
   dot(g,x,-47,14,color)
   line(g,color,7,x,-30,x,16,x+f*23,55)
   line(g,color,7,x,16,x-f*13,55)
   line(g,color,6,x,-22,x-f*23,-5,x-f*45,delay*f)
  }
  g.restore()
  return true
 }
 function backdrop(){
  if(lab||duel||road===44)return
  const color=current().color
  const y=F*.39
  g.save()
  g.globalAlpha=.07+night*.08
  g.fillStyle=color;g.fillRect(0,0,W,F)
  g.globalAlpha=.48
  const offset=(waveAge*90)%180
  for(let x=-offset;x<W;x+=180){
   const beat=road<18?0:sin(t*5+x*.01)*10
   line(g,color,1.5,x,y,x+50,y,x+56,y-9,x+62,y+8,x+68,y-14-beat,x+75,y,x+180,y)
  }
  if(road>=18){
   const x=clamp(p.x+p.speed*.18,30,W-30)
   line(g,color,2,x,y,x,F-22)
   dot(g,x,y,5,color)
  }
  g.restore()
 }
 return {reset,title,show,answer,voice,opening,strike,release,turn,update,finish,gain,name,light,projection,backdrop}
})()
