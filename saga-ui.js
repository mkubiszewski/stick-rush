// Page elements of the campaign: conversations, answers, the prompt at a hero's head, the journal and the road.
const SagaUi=(()=>{
 const $=id=>document.getElementById(id)
 let answer=()=>{},travel=()=>{},sig='',badge='',single=''
 function init(f,go){
  answer=f;travel=go
  $('talkbox').onclick=()=>answer(-2)
  $('scenebox').onclick=e=>{if(e.target===$('scenebox')&&!$('talkbox').hidden)answer(-2)}
  $('skip').onclick=()=>answer(-3)
 }
 function reset(){sig='';badge='';$('badge').hidden=true}
 function sync(s,screen,me,coarse){
  const line=s.talk&&!s.talk.wait&&Saga.lines(s,s.talk.key)?.[s.talk.i],m=s.menu
  const on=!screen&&(s.phase==='talk'&&!!line||s.phase==='menu'&&!!m)
  const now=[on,s.phase==='intro',s.talk?.key,s.talk?.i,m?.k,m?.at,m?.items.map(q=>q[0]).join('|')].join()
  if(now!==sig){sig=now;paint(s,on,line,m,coarse)}
  if(on&&line&&line[0]!=='opis')speakFace(s,line)
  prompt(s,screen,me,coarse)
  // A quiet moment shows only the buttons that do something there.
  const only=s.saga.keys,mark=only?'only '+only.join():'';if(mark!==single){single=mark;for(const b of document.querySelectorAll('#touch [data-b]'))b.style.visibility=only&&!only.includes(b.dataset.b)?'hidden':''}
  const b=document.querySelector('[data-b=THROW]'),q=s.saga
  b.classList.toggle('hint',!screen&&s.phase==='fight'&&(!!q.cue&&q.cue!=='go'||s.players.some(p=>p.give)))
  b.classList.toggle('palm',!screen&&(q.near>=0||q.cue==='palm'))
 }
 // The face next to the words moves its lips as long as the sentence lasts.
 let lips=''
 function speakFace(s,line){
  const age=s.talk.age,open=age<14+line[1].length*1.5?1+(age/5|0)%2:0,mood=line[2]||SagaView.tone(line[1]),now=[s.talk.key,s.talk.i,open].join();if(now===lips)return
  lips=now;const c=$('face').getContext('2d');c.clearRect(0,0,150,150);c.drawImage(SagaView.head(s,line[0],mood,open),0,0)
 }
 function paint(s,on,line,m,coarse){
  $('scenebox').hidden=!on
  if(coarse)$('touch').hidden=on||['intro','lost'].includes(s.phase)||$('menuBtn').hidden
  if(!on)return
  $('talkbox').hidden=!line||line[1]==='…';$('askbox').hidden=!m;$('skip').hidden=!line
  if(line){
   const q=line[0]==='opis'?{name:''}:Saga.look(s,line[0]),name=line[0]==='ja'?q.name:line[0]==='ty'?s.roster[1]?.name||'':q.name
   $('talkbox').className=name?'':'tell';$('talkbox').style.setProperty('--c',q.col||'#dcb871')
   $('who').textContent=name;$('said').textContent=line[1]
   // Heavy words come after a breath: first the face, then the sentence.
   $('said').className='';void $('said').offsetWidth;$('said').className=['sad','fear','awe'].includes(line[2]||SagaView.tone(line[1]))?'breath':''
  }
  if(m){
   $('askTitle').textContent=m.title||''
   $('asks').replaceChildren(...m.items.map((it,i)=>{const b=document.createElement('button');b.textContent=it[0];b.classList.toggle('on',i===m.at);b.onclick=()=>answer(i);return b}))
   $('asks').children[m.at]?.scrollIntoView({block:'nearest'})
  }
 }
 function prompt(s,screen,me,coarse){
  const p=Brawl.get(s,me),q=!screen&&s.phase==='fight'&&p&&!p.dead&&Saga.useful(s,p),t=q?q.label:''
  // The hint floats above the hero's head, so it never covers who you talk to.
  if(t){const c=BrawlView.cam(),b=$('badge'),x=innerWidth/2+(p.x-c.x)*c.z,y=innerHeight/2+(p.y-p.h*1.35-c.y)*c.z;b.style.left=Math.round(Math.max(90,Math.min(innerWidth-90,x)))+'px';b.style.top=Math.round(Math.max(70,y))+'px'}
  if(t===badge)return
  badge=t;$('badge').hidden=!t;$('badge').textContent=t&&(coarse?t:'ATAK: '+t)
  const hit=document.querySelector('[data-b=HIT]')
  hit.querySelector('span').textContent=t&&coarse?'UŻYJ':'ATAK';hit.style.setProperty('--c',t?'#c98a12':'#cf2b1b')
 }
 // ---- The journal: the road so far, places to come back to and the few things worth keeping.
 const row=(t,x)=>{const p=document.createElement('p'),b=document.createElement('b');b.textContent=t+'. ';p.append(b,x);return p}
 function journal(s,host=true){
  const w=s.world,list=Saga.doors(w).filter(d=>d.open),nav=document.createElement('div');nav.id='doors'
  if(w.back){const b=document.createElement('button');b.className='main';b.textContent='Wróć do opowieści';b.onclick=()=>travel({home:1});nav.append(b)}
  for(const d of list){
   const b=document.createElement('button');b.className=(d.side?'side ':'')+(d.here?'here ':'')+(d.done?'done':'open');b.textContent=d.name;b.disabled=!host
   b.onclick=()=>travel({visit:d.k});nav.append(b)
   if(w.ends.length&&!d.side&&d.done&&!w.back){const r=document.createElement('button');r.className='again';r.textContent='Od nowa stąd';r.setAttribute('aria-label',d.name+': od nowa stąd');r.onclick=()=>travel({rewind:d.k});b.after(r)}
  }
  const notes=Object.values(Saga.tales).filter(c=>c.notes&&(w.done.includes(c.id)||w.at===c.id||w.back?.at===c.id)).flatMap(c=>c.notes(w)).filter(Boolean)
  $('notes').replaceChildren(nav,...notes.map(([t,x])=>row(t,x)));chart($('chart'),w)
 }
 // The road itself: posts, and a lamp on every finished one.
 function chart(c,w){
  const g=c.getContext('2d'),all=Saga.doors(w).filter(d=>!d.side),W=c.width,H=c.height,n=all.length
  g.clearRect(0,0,W,H);Look.land(g,W,H);const X=i=>130+(W-260)*(n>1?i/(n-1):.5),y=H*.56
  g.lineCap='round';for(let i=0;i<n-1;i++){g.strokeStyle=all[i+1].open?Look.gold:'#dcb87159';g.lineWidth=all[i+1].open?7:3;g.setLineDash(all[i+1].open?[16,5]:[3,14]);g.beginPath();g.moveTo(X(i),y);g.lineTo(X(i+1),y);g.stroke()}
  g.setLineDash([])
  all.forEach((d,i)=>{const x=X(i);g.fillStyle='#2a1a22';g.fillRect(x-7,y,14,64)
   if(d.done||d.here){const q=g.createRadialGradient(x,y-34,2,x,y-34,56);q.addColorStop(0,d.here?'#ff8a5acc':'#ffd98a99');q.addColorStop(1,'#ffd98a00');g.fillStyle=q;g.fillRect(x-56,y-90,112,112)}
   g.fillStyle=d.here?'#ff5a3c':d.done?'#ffd98a':'#5a5668';g.beginPath();g.ellipse(x,y-34,10,14,0,0,7);g.fill()
   g.fillStyle=d.here?Look.gold:Look.paper;g.font='400 22px '+Look.big;g.textAlign='center';g.fillText(d.open?Lang.t(d.name):'',x,y+(i%2?96:-74))})
 }
 return {init,reset,sync,journal}
})()
