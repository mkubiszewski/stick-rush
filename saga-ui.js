// Page elements of the open world: dialogue, choices, the prompt, journal and map.
const SagaUi=(()=>{
 const $=id=>document.getElementById(id)
 let answer=()=>{},sig='',badge='',single=''
 function init(f){
  answer=f
  $('talkbox').onclick=()=>answer(-2)
  $('scenebox').onclick=e=>{if(e.target===$('scenebox')&&!$('talkbox').hidden)answer(-2)}
  $('skip').onclick=()=>answer(-3)
 }
 function reset(){sig='';badge='';$('badge').hidden=true}
 function sync(s,screen,me,coarse){
  const line=s.talk&&SagaStory.lines[s.talk.key][s.talk.i],m=s.menu
  const on=!screen&&(s.phase==='talk'&&!!line||s.phase==='menu'&&!!m)
  const now=[on,s.phase==='intro',s.talk?.key,s.talk?.i,m?.k,m?.at,m?.poor,m?.items.map(q=>q[0]).join('|')].join()
  if(now!==sig){sig=now;paint(s,on,line,m,coarse)}
  prompt(s,screen,me,coarse)
  // At the edge there is only one thing left to do.
  const only=few(s),mark=only?'only '+only.join():'';if(mark!==single){single=mark;for(const b of document.querySelectorAll('#touch [data-b]'))b.style.visibility=only&&!only.includes(b.dataset.b)?'hidden':''}
  document.querySelector('[data-b=THROW]').classList.toggle('hint',!screen&&(!!s.saga.cue&&s.saga.cue!=='go'||s.saga.edge?.k==='hang')||!screen&&s.phase==='fight'&&['silk','whirl','shield','ring'].includes(s.saga.tip)&&(s.saga.tip!=='silk'||s.players.some(p=>p.team===1&&!p.dead&&Math.abs(p.x-s.players[0].x)<330))&&s.saga.time<s.saga.tipAt)
 }
 // Quiet moments show only the buttons that do something there.
 const evening={catch:['THROW','JUMP','HIT'],run:['THROW','JUMP','HIT'],spin:['THROW','JUMP','HIT'],flew:['JUMP'],roof:['THROW','JUMP'],tea:['THROW'],mine:['THROW'],bye:['JUMP']}
 function few(s){
  const g=s.saga;if(g.edge)return g.edge.k==='hang'?['THROW']:[]
  if(g.eve)return evening[g.eve.k]||[]
  const near=q=>q&&s.players.some(p=>s.roster[p.id]&&Math.abs(p.x-q.x)<58)
  if(g.mask)return g.mask.k==='wait'&&near(g.mask)?['HIT']:[]
  return g.last?near(g.last.ask)?['HIT']:g.cue||g.last.glow&&!g.last.from?['THROW']:[]:null
 }
 function paint(s,on,line,m,coarse){
  $('scenebox').hidden=!on
  if(coarse)$('touch').hidden=on||['intro','lost'].includes(s.phase)||$('menuBtn').hidden
  if(!on)return
  $('talkbox').hidden=!line;$('askbox').hidden=!m;$('skip').hidden=!line
  if(line){
   const names=s.roster.map(r=>r.name),[who,col,hat]=SagaStory.people[line[0]]
   $('talkbox').className=who?'':'tell';$('talkbox').style.setProperty('--c',col)
   $('who').textContent=SagaStory.tell(who,names);$('said').textContent=SagaStory.tell(line[1],names)
   if(who)SagaView.portrait($('face'),line[0]==='ja'?BrawlView.colors[0]:col,hat)
  }
  if(m){
   $('askTitle').textContent=m.k==='lamp'?'Latarnia. Dokąd?':m.k==='board'?m.note||'Tablica zleceń':m.k==='relics'?'Relikwie. Nosisz dwie':m.k==='mates'?'Kto idzie z tobą?':m.k==='shop'?(m.poor?'Za mało monet':'Handlarz')+', masz '+s.world.coins:'Co robisz?'
   $('asks').replaceChildren(...m.items.map((it,i)=>{
    const b=document.createElement('button');b.textContent=it[0];b.classList.toggle('on',i===m.at);b.onclick=()=>answer(i);return b
   }))
   $('asks').children[m.at]?.scrollIntoView({block:'nearest'})
  }
 }
 const words={npc:'Rozmawiaj',shrine:'Przeczytaj',chest:'Otwórz',cat:'Zawołaj',site:'Obejrzyj',lamp:'Odpocznij',string:'Obejrzyj',ice:'Popatrz',stone:'Przeczytaj',bell:'Zadzwoń',beacon:'Zapal',board:'Czytaj',mask:'Podnieś'}
 function prompt(s,screen,me,coarse){
  const p=Brawl.get(s,me),q=!screen&&s.phase==='fight'&&p&&!p.dead&&Saga.atHand(s,p)
  const t=q?(q.label||words[q.k]):''
  // The hint floats above the hero's head, so it never covers who you talk to.
  if(t){const c=BrawlView.cam(),b=$('badge'),x=innerWidth/2+(p.x-c.x)*c.z,y=innerHeight/2+(p.y-p.h*1.35-c.y)*c.z;b.style.left=Math.round(Math.max(90,Math.min(innerWidth-90,x)))+'px';b.style.top=Math.round(Math.max(70,y))+'px'}
  if(t===badge)return
  badge=t;$('badge').hidden=!t;$('badge').textContent=t&&(coarse?t:'ATAK: '+t)
  const hit=document.querySelector('[data-b=HIT]')
  hit.querySelector('span').textContent=t&&coarse?'UŻYJ':'ATAK';hit.style.setProperty('--c',t?'#c98a12':'#cf2b1b')
 }
 function journal(s){
  const w=s.world,box=$('notes'),row=(t,x,done)=>{const p=document.createElement('p'),b=document.createElement('b');b.textContent=(done?'✓ ':'')+t+'. ';p.append(b,x);p.className=done?'done':'';return p}
  box.replaceChildren(row('Cel',SagaStory.goals(w)[0]),...SagaStory.side(w).map(q=>row(q.title,q.done?'Zrobione':q.text,q.done)),
   ...SagaStory.traces(w).map((t,i)=>row('Trop '+(i+1),t)),row('Relikwie',w.relics?.length?w.relics.map(r=>(w.worn.includes(r)?'✓ ':'')+SagaMore.relics[r][0]).join(', ')+` (${w.relics.length} z ${Object.keys(SagaMore.relics).length})`:'Jeszcze żadnej. Szukaj u ludzi i na tablicy zleceń'),row('Zakończenia',(w.ends?.length||0)+' z '+Object.keys(SagaStory.endings).length),row('Oceny walk',['S','A','B','C'].map(k=>k+': '+Object.values(w.rank||{}).filter(r=>r===k).length).join(', ')),row('Postać',`Poziom ${w.lvl}, doświadczenie ${w.xp}/${Saga.need(w.lvl)}, monety: ${w.coins}`))
  chart($('chart'),w)
 }
 const spots={wzgorze:[250,205],miasto:[470,205],dachy:[470,85],krag:[470,325],ekspres:[690,85],huta:[690,205],przelecz:[250,85],twierdza:[250,325],szczyt:[60,325],las:[-15,205],port:[690,325]}
 const roads=[['wzgorze','miasto'],['miasto','dachy'],['miasto','krag'],['miasto','ekspres'],['miasto','huta'],['wzgorze','przelecz'],['przelecz','twierdza'],['twierdza','szczyt'],['wzgorze','las'],['miasto','port']]
 function chart(c,w){
  const g=c.getContext('2d'),aim=SagaStory.goals(w)[1],known=k=>k===w.at||w.f['seen.'+k]||w.lit.includes(k)||['wzgorze','miasto'].includes(k)
  g.clearRect(0,0,c.width,c.height);Look.land(g,c.width,c.height);g.save();g.translate(120,0);g.lineCap='round'
  for(const [a,b] of roads){g.strokeStyle=known(a)&&known(b)?Look.gold:'#dcb87159';g.lineWidth=known(b)?3:2.5;g.setLineDash(known(b)?[]:[2,12]);g.beginPath()
   if(a==='przelecz'){g.moveTo(...spots[a]);g.bezierCurveTo(90,85,90,325,...spots[b])}else{g.moveTo(...spots[a]);g.lineTo(...spots[b])}g.stroke()}
  g.setLineDash([])
  for(const [k,[x,y]] of Object.entries(spots)){
   const here=k===w.at,on=known(k)
   Look.place(g,k,x,y,on,here)
   if(k===aim){g.strokeStyle=Look.red;g.lineWidth=4;g.beginPath();g.ellipse(x,y-2,54,48,0,0,7);g.stroke()}
   g.fillStyle=here?Look.gold:Look.paper;g.font='400 24px '+Look.big;g.textAlign='center';g.fillText(on||k===aim?Lang.t(SagaData.places[k].name):'?',x,y+66)
   if(w.lit.includes(k)){g.fillStyle='#ffc46a';g.shadowColor='#ff9a3a';g.shadowBlur=16;g.beginPath();g.ellipse(x+36,y-30,6,8,0,0,7);g.fill();g.shadowBlur=0}
  }
  g.restore()
 }
 return {init,reset,sync,journal}
})()
