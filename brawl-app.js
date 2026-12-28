'use strict'
// Menu, rooms and the main loop. The host owns the match; a guest predicts and corrects.
const $=id=>document.getElementById(id)
const store={
 get(k,d){try{return JSON.parse(localStorage['brawl.'+k])??d}catch{return d}},
 set(k,v){try{localStorage['brawl.'+k]=JSON.stringify(v)}catch{}}
}
const colors=BrawlView.colors,TICK=1000/60
const coarse=matchMedia('(pointer:coarse)').matches
const devices={me:coarse?'Ten telefon':'Mysz + klawiatura lub pad',kb1:'Klawiatura: WASD + F G H R',kb2:'Klawiatura: strzałki + K L ; O',pad0:'Pad 1',pad1:'Pad 2',pad2:'Pad 3',pad3:'Pad 4',
 bot0:'Bot: spokojny',bot1:'Bot: normalny',bot2:'Bot: wredny',bot4:'Bot: mistrz',bot3:'Manekin (stoi)'}
const modes={duel:['Bijatyka','Duże areny ze ścianami, kombosy i mało broni. Nie ma gdzie spaść.'],lab:['Trening','Bez końca i bez wyniku. Życie samo wraca, Furia szybko się ładuje.'],mix:['Miks','Broń i łagodne mapy. Co trzecia runda to bomba, korona albo mecz piłki.'],ko:['Szaleństwo','Trudne mapy, pułapki i dużo broni.'],saga:['Świat','Otwarty świat z fabułą.'],coop:['Razem na boty','Gracie w jednej drużynie. Co piąta fala to szef.']}
let screen='front',s=null,me=0,role='',seats=[],mode=store.get('style','duel'),goal=store.get('goal',5),paused=false,why='',minds={}
let room='',lobby=null,signature='',counted=false,blood=true
const heroes=['Ren','Kai']
let quick=false,field=store.get('arena',-1),pickFor=-1,climb=-1,came='home'
try{blood=localStorage.rushRed!=='off'}catch{}
// Guest side
let key=BrawlNet.random(8),newest=0,seq=0,pending=[],shift=new Map(),rejoin=0,code=''
// Host side
let serial=0
// The title picture stands in for the fight until one begins.
const poster=$('poster'),brushy=poster.getContext('2d')
// The campaign opens on the place where the hero stopped, everything else on a duel over the city.
function scene(){
 if(!['world','front'].includes(screen)&&mode!=='saga')return {sky:'roofs',night:false,duel:true}
 const w=savedWorld()?.world,sky=SagaData.places[w?.at]?.sky;return sky&&sky!=='dojo'?{sky,night:Saga.dark(w)&&['hill','town','snow','grove','harbor'].includes(sky)}:{sky:'hill',night:true}
}
function paint(){
 const w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio||1),W=Math.round(w*k)
 if(poster.width!==W||poster.height!==Math.round(h*k)){poster.width=W;poster.height=Math.round(h*k)}
 brushy.setTransform(k,0,0,k,0,0);Title.paint(brushy,w,h,count,{...scene(),calm:BrawlView.isCalm(),dpr:k,aside:1})
}

function clean(n){return String(n??'').replace(/\s+/g,' ').trim().slice(0,12)||'Gracz'}
function note(t,ms=2600){$('note').textContent=t;$('note').hidden=!t;clearTimeout(note.t);if(t&&ms)note.t=setTimeout(()=>{$('note').hidden=true},ms)}
// ---- The road: one profile for the owner of this device, one for whoever sits next to them.
const roads=['road','road2'].map(k=>Road.sound(store.get(k,null)))
const keepRoad=i=>store.set(['road','road2'][i],roads[i])
let feats=[],won0=-1,gains=[],feud=null
const bump=(id,k,n=1)=>{const q=feats[id]??={};q[k]=(q[k]||0)+n}
const other=id=>s?.roster.length===2?1-id:-1
// Which profile a player of this match belongs to, or -1.
function roadOf(id){
 if(role==='guest')return id===me?0:-1
 const q=seats[id]
 return !q||!human(q)||q.gone?-1:id===0?0:seats.slice(0,id).filter(human).length===1?1:-1
}
// Deeds are read from confirmed events only, so both screens count the same.
function witness(e){
 if(!s||s.saga||s.mode==='lab')return
 if(e.t==='finish')bump(e.a,'finish')
 if(e.t==='fury')bump(e.a,'fury')
 if(e.t==='splat'||e.t==='bound'){const id=other(e.a);if(id>=0)bump(id,e.t)}
 if(e.t==='clash')s.roster.forEach(r=>bump(r.id,'clash'))
 if(e.t==='grind')feats.tug=1
 if(e.t==='scene'&&feats.tug){feats.tug=0;bump(e.a,'tug')}
}
function judge(){
 if(s.phase!=='outro'||won0===s.round||!s.won?.length)return
 won0=s.round
 const p=s.won.length===1&&s.kind==='ko'&&Brawl.get(s,s.won[0]);if(!p||p.dead)return
 const k=p.hp/p.max;if(k>=.995)bump(p.id,'clean');if(k<.12)bump(p.id,'close')
}
function freshMatch(){feats=[];won0=-1;gains=[];feud=null;Replay.clear();Replay.forget();showRecord()}
function showRecord(){
 const two=s&&!s.saga&&s.roster.length===2&&s.roster.every((r,i)=>!r.bot),[a,b]=two?s.roster.map(r=>r.name):[]
 BrawlView.setRecord(two&&a!==b?Road.line(Road.duel(store.get('feud',{}),a,b),a,b):'')
}
// Runs once, when the last round is over.
function settle(){
 const top=Math.max(...s.roster.map(r=>r.wins)),best=s.roster.filter(r=>r.wins===top),champ=best.length===1?best[0]:null
 gains=[]
 if(s.mode==='lab'||s.saga)return
 for(const r of s.roster){
  const i=roadOf(r.id);if(i<0)continue
  gains.push({who:r.name,i,...Road.add(roads[i],Road.report(r,feats[r.id]||{},champ===r&&s.mode!=='coop',r.fighter||0),r.fighter||0)});keepRoad(i)
 }
 if(champ&&s.mode!=='coop'&&s.roster.length===2&&s.roster.every(r=>!r.bot)){
  const loser=s.roster.find(r=>r!==champ)
  if(loser.name!==champ.name){const book=store.get('feud',{});feud={...Road.note(book,champ.name,loser.name),a0:champ.name,b0:loser.name};store.set('feud',book)}
 }
}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function meter(p){const b=el('div',undefined,'bar'),i=el('i'),u=el('u');b.append(el('b','Poziom '+p.lvl),i);i.append(u);return [b,u]}
function renderGains(){
 $('gain').hidden=!gains.length
 $('gain').replaceChildren(...gains.flatMap(q=>{
  const p=roads[q.i],[bar,fill]=meter(p),out=[el('p',(gains.length>1?q.who+': ':'')+'+'+q.xp+' punktów'+(q.ups?' · NOWY POZIOM!':''))]
  fill.style.width=(q.ups?0:100*q.from[1]/Road.need(p.lvl))+'%';setTimeout(()=>{fill.style.width=100*p.xp/Road.need(p.lvl)+'%'},60)
  out.push(bar,...q.done.map(t=>el('p','✓ Zadanie: '+t,'new')),...q.news.map(t=>el('p','Odblokowane: '+t,'new')))
  const close=p.tasks.map((n,k)=>[Road.tasks[n],p.got[k]]).filter(t=>t[1]>0).sort((a,b)=>b[1]/b[0][1]-a[1]/a[0][1])[0],next=Road.ahead(p)
  if(close)out.push(el('p',close[0][0]+': '+close[1]+' z '+close[0][1],'small'));if(next)out.push(el('p','Na poziomie '+next.lvl+': '+next.text,'small'))
  return out
 }))
 $('feud').hidden=!feud
 if(feud)$('feud').textContent=`${feud.a0} ${feud.a} : ${feud.b} ${feud.b0}`+(feud.broke?` · koniec serii ${feud.broke}!`:feud.row>1?` · seria ${feud.row}`:'')
}
// The loser may name the first arena of the return match.
function renderAsk(){
 const low=Math.min(...s.roster.map(r=>r.wins)),lost=s.roster.filter(r=>r.wins===low),r=lost[0]
 const mineToo=lost.length===1&&(role==='guest'?r.id===me:seats[r.id]&&human(seats[r.id])),on=s.mode==='duel'&&s.only<0&&climb<0&&lost.length===1&&!r.bot
 $('askBox2').hidden=!on;if(!on)return
 $('askWho').textContent=s.ask>=0?`${r.name} wybiera: ${Arenas.maps[s.ask].name}`:mineToo?`${r.name}, przegrany wybiera arenę rewanżu:`:`${r.name} może wybrać arenę rewanżu.`
 $('askMaps').replaceChildren(...!mineToo?[]:Arenas.maps.map((m,i)=>[m,i]).filter(q=>q[0].arena).map(([m,i])=>{
  const b=el('button',m.name);b.classList.toggle('on',s.ask===i);b.onclick=()=>role==='guest'?BrawlNet.links()[0]?.send({k:'ask',n:i}):Brawl.ask(s,r.id,i);return b
 }))
}
function openRoad(){
 const p=roads[0],next=Road.ahead(p)
 $('roadLvl').textContent='Poziom '+p.lvl;$('roadFill').style.width=100*p.xp/Road.need(p.lvl)+'%'
 $('roadNext').textContent=`${p.xp} z ${Road.need(p.lvl)} punktów. Zebrane wyglądy: ${Road.owned(p)} z ${Road.total()}.`+(next?` Na poziomie ${next.lvl}: ${next.text}.`:'')
 $('tasks').replaceChildren(...p.tasks.map((n,k)=>{
  const [text,goal]=Road.tasks[n],d=el('div',undefined,'task'),b=el('button','Zamień'),i=el('i'),u=el('u')
  b.setAttribute('aria-label','Zamień zadanie: '+text);b.onclick=()=>{Road.bring(p,k);keepRoad(0);openRoad()}
  u.style.width=100*p.got[k]/goal+'%';i.append(u);d.append(el('span',`${text} · ${p.got[k]} z ${goal}`),b,i);return d
 }))
 $('wear').replaceChildren(...Road.looks.flatMap((list,k)=>{
  const row=el('div',undefined,'row')
  row.append(...list.map(([name,how],i)=>{
   const b=el('button',name),free=Road.open(p,k,i)
   b.disabled=!free;b.classList.toggle('on',p.wear[k]===i);b.setAttribute('aria-pressed',p.wear[k]===i);if(!free)b.append(el('small',Road.how(how)))
   b.onclick=()=>{p.wear[k]=i;keepRoad(0);openRoad()};return b
  }))
  return [el('h3',Road.kinds[k]),row]
 }))
 const book=Object.values(store.get('feud',{})).filter(q=>q?.won)
 $('feuds').replaceChildren(...book.length?book.slice(-6).map(q=>{const names=Object.entries(q.won).sort((a,b)=>b[1]-a[1]);return el('p',names.map(([n,v])=>n.toLocaleUpperCase('pl')+' '+v).join(' : ')+(q.best>1?' · najdłuższa seria: '+q.best:''))}):[el('p','Pierwszy mecz ze znajomym zacznie waszą historię.')])
 show('road')
}
const roadLabel=()=>{
 const won=store.get('tour',[]),n=won.filter(Boolean).length
 $('roadNote').textContent='poziom '+roads[0].lvl
 $('tourNote').textContent=n?`${n} z ${Solo.rivals.length} pokonanych`:Solo.rivals.length+' rywali'
 $('schoolNote').textContent=store.get('school',0)?'ukończona':'zacznij tu'
}
$('roadBtn').onclick=openRoad;$('roadBack').onclick=()=>show('home')
function show(id){
 screen=id;if(id==='home')roadLabel();if(id==='front')frontLabel()
 for(const n of ['front','world','home','lobby','cards','end','pause','pick','tour','settings','road'])$(n).hidden=n!==id
 $('menuBtn').hidden=!!id
 $('touch').hidden=!!id||!coarse
 document.body.classList.toggle('teach',!id&&Solo.on());document.body.classList.toggle('saga',!id&&mode==='saga');$('lesson').hidden=true
 $('scenebox').hidden=true;SagaUi.reset()
 if(id)Pads.clear()
}

// ---- Lobby
const look=()=>Gear.fighters[store.get('fighter',0)]?store.get('fighter',0):0
const human=q=>!q.dev.startsWith('bot')&&q.dev!=='net'
function openLobby(online,story){
 mode=story?'saga':store.get('style','duel')
 BrawlSound.unlock()
 const name=clean($('myName').value||store.get('name','')||heroes[0])
 if($('myName').value)store.set('name',name)
 role='host';me=0;s=null;paused=false;climb=-1;quick=false;Solo.stop()
 seats=online||coarse?[{name,dev:'me',fighter:look()}]:[{name,dev:'kb1',fighter:look()},{name:store.get('second',heroes[1]),dev:'kb2',fighter:store.get('fighter2',0)}]
 if(story==='solo')seats=[{name,dev:'me'}]
 if(coarse&&!online&&!story)seats.push({name:'Robot',dev:'bot1',fighter:Math.random()*6|0})
 if(story!=='solo')adoptPads()
 if(story==='solo')return begin()
 show('lobby')
 if(online)openRoom()
 renderLobby()
}
function adoptPads(){
 for(const p of Pads.pads()){
  const dev='pad'+p.index
  if(p.index>3||seats.some(q=>q.dev===dev||q.dev==='me'))continue
  const old=seats.find(q=>q.dev==='kb2')||seats.find(q=>q.dev==='kb1')
  if(old)old.dev=dev
  else if(seats.length<4)seats.push({name:'Gracz '+(seats.length+1),dev})
 }
}
addEventListener('gamepadconnected',()=>{if(screen==='lobby'&&role==='host'){adoptPads();note('Pad podłączony');renderLobby()}})
function openRoom(){
 room=BrawlNet.random(6)
 $('roomBox').hidden=false;$('roomText').textContent='Otwieram pokój…';$('roomCode').textContent=''
 BrawlNet.host(room,{
  ready(){$('roomText').textContent='Kod pokoju:';$('roomCode').textContent=room},
  open(){},lost:guestLost,data:guestSays,
  fail(){room='';$('roomText').textContent='Nie udało się otworzyć pokoju. Sprawdź internet i spróbuj ponownie.'}
 })
}
function renderLobby(){
 const guest=role==='guest',list=guest?lobby?.seats||[]:seats
 $('lobbyTitle').textContent=guest?'Jesteś w pokoju':'Kto gra?'
 $('roomBox').hidden=guest||!room
 $('share').hidden=!navigator.share
 for(const id of ['adders','options','start'])$(id).hidden=guest
 const free=Arenas.maps.map((m,i)=>[i,m.name,m]).filter(q=>q[2].arena)
 if(!free.some(q=>q[0]===field))field=-1
 chips('arenas',[[-1,'Losowa'],...free],field,v=>{field=v;store.set('arena',v)});$('arenaBox').hidden=!['duel','lab'].includes(mode)
 $('seats').replaceChildren(...list.map((q,i)=>seatRow(q,i,guest)))
 $('addMan').disabled=$('addBot').disabled=seats.length>3
 const m=guest?lobby?.mode||'mix':mode
 $('modeText').textContent=modes[m][1]
 chips('modes',Object.entries(modes).filter(m=>m[0]!=='saga').map(([k,v])=>[k,v[0]]),mode,v=>{mode=v;store.set('style',v)})
 chips('goals',[[1,'1'],[3,'3'],[5,'5'],[8,'8'],[12,'12']],goal,v=>{goal=v;store.set('goal',v)})
 $('goalBox').hidden=mode==='coop'||mode==='lab'
 $('options').hidden=guest||mode==='saga';$('help').hidden=mode==='saga'
 if(mode==='saga'&&seats.length>2&&!guest)seats.length=2
 $('addMan').disabled=$('addBot').disabled=seats.length>(mode==='saga'?1:3)
 $('start').disabled=!['coop','lab','saga'].includes(mode)&&seats.length<2
 $('start').textContent=$('start').disabled?'Czekamy na drugiego gracza':'Start'
 if(guest)$('modeText').textContent='Gospodarz ustawia zasady i zaczyna.'
 if(!guest)for(const l of BrawlNet.links())tellLobby(l)
}
function chips(id,items,now,pick){
 $(id).replaceChildren(...items.map(([v,t])=>{
  const b=document.createElement('button')
  b.textContent=t;b.classList.toggle('on',v===now);b.setAttribute('aria-pressed',v===now)
  b.onclick=()=>{pick(v);renderLobby()}
  return b
 }))
}
function face(i,hat){const c=document.createElement('canvas');c.width=c.height=150;c.setAttribute('aria-hidden','true');SagaView.portrait(c,i<0?'#ffd23f':colors[i],hat);return c}
function lookButton(q,i,locked){
 const b=document.createElement('button'),f=Gear.fighters[q.fighter||0]
 b.className='look';b.append(face(i,f.hat),f.name);b.disabled=!!locked;b.setAttribute('aria-label',`Wojownik gracza ${i+1}: ${f.name}`)
 b.onclick=()=>choose(i,'lobby')
 return b
}
// The fighter picker serves a seat in the lobby, a guest in a room and the tournament.
function choose(i,back){
 const guest=role==='guest',now=guest?lobby.seats[i].fighter:back==='tour'?look():seats[i].fighter
 pickFor=i;came=back
 $('fighters').replaceChildren(...Gear.fighters.map((f,n)=>{
  const b=document.createElement('button'),t=document.createElement('b'),d=document.createElement('i')
  b.className='fighter';b.classList.toggle('on',n===(now||0));b.style.setProperty('--c',colors[i]);t.textContent=f.name;d.textContent=f.text;b.append(face(i,f.hat),t,d)
  b.onclick=()=>chosen(n);return b
 }))
 show('pick')
}
function chosen(n){
 if(role==='guest'){store.set('fighter',n);BrawlNet.links()[0]?.send({k:'who',n});return show('lobby')}
 if(came==='tour'){store.set('fighter',n);return openTour()}
 const q=seats[pickFor]
 if(q){q.fighter=n;if(human(q))store.set(pickFor?'fighter2':'fighter',n)}
 show('lobby');renderLobby()
}
$('whoBack').onclick=()=>{if(came==='tour')return openTour();show('lobby');if(role==='host')renderLobby()}
function seatRow(q,i,guest){
 const row=document.createElement('div')
 row.className='seat';row.style.setProperty('--c',colors[i])
 if(guest||q.dev==='net'){
  const a=document.createElement('span'),b=document.createElement('span')
  if((guest?lobby?.mode:mode)!=='saga')row.append(lookButton(q,i,guest&&i!==me||!guest))
  a.className=b.className='tag';a.textContent=q.name+(guest&&i===me?' (ty)':'');b.textContent=q.dev==='net'?'online':q.dev?.startsWith('bot')?'bot':'gospodarz'
  row.append(a,b)
 }else{
  const name=document.createElement('input'),dev=document.createElement('select')
  name.value=q.name;name.maxLength=12;name.setAttribute('aria-label','Imię gracza '+(i+1))
  if(mode!=='saga')row.append(lookButton(q,i))
  name.onchange=()=>{q.name=clean(name.value);if(!i)store.set('name',q.name);else if(i===1&&human(q))store.set('second',q.name);renderLobby()}
  dev.setAttribute('aria-label','Sterowanie gracza '+(i+1))
  for(const [k,t] of Object.entries(devices))dev.add(new Option(t,k,false,k===q.dev))
  dev.onchange=()=>{q.dev=dev.value;renderLobby()}
  row.append(name,dev)
 }
 if(!guest&&i){
  const x=document.createElement('button')
  x.textContent='✕';x.setAttribute('aria-label','Usuń gracza '+(i+1))
  x.onclick=()=>{seats.splice(i,1);q.link?.send({k:'bye'});q.link?.drop();renderLobby()}
  row.append(x)
 }
 return row
}
$('addMan').onclick=()=>{
 const free=['kb1','kb2','pad0','pad1','pad2','pad3'].find(d=>!seats.some(q=>q.dev===d))
 seats.push({name:'Gracz '+(seats.length+1),dev:free});renderLobby()
}
$('addBot').onclick=()=>{seats.push({name:['Robot','Puszka','Blaszak'][seats.length%3],dev:'bot1',fighter:Math.random()*6|0});renderLobby()}
$('local').onclick=()=>openLobby(false)
$('online').onclick=()=>openLobby(true)
$('leave').onclick=()=>goHome()
function link(){return (window.stickHome||location.href.split('#')[0])+'#'+room}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(link());note('Skopiowano link')}catch{note(link(),9000)}
}
$('share').onclick=()=>navigator.share({title:'Stick Rush',url:link()}).catch(()=>{})
function goHome(error=''){
 Replay.clear();BrawlView.setRecord('');roadLabel()
 const tale=mode==='saga'
 climb=-1;quick=false;Solo.stop()
 BrawlNet.close();room='';role='';s=null;lobby=null;paused=false;rejoin=0;seats=[]
 signature='';BrawlView.reset();BrawlSound.tune(false);SagaMusic.stop()
 $('error').textContent=error;note('');if(tale&&!error)openWorld();else show('home')
}

// ---- Match on the host
$('start').onclick=begin
function begin(){
 BrawlSound.unlock()
 if(mode==='lab'&&seats.length<2)seats.push({name:'Manekin',dev:'bot3'})
 const kept=mode==='saga'?savedWorld():null
 s=Brawl.create({world:kept?.world,grade:store.get('grade','normal'),arena:climb>=0?Solo.rivals[climb].arena:quick?-1:field,roster:seats.map((q,i)=>({name:q.name,fighter:q.fighter,wear:q.dev==='net'?q.wear:roadOf(i)>=0?roads[roadOf(i)].wear:[0,0,0],cards:kept?.cards?.[i]||kept?.cards?.[0],bot:q.dev.startsWith('bot'),level:+q.dev[3]||0})),mode,goal:climb>=0?Solo.rivals[climb].goal:quick?2:goal,seed:crypto.getRandomValues(new Uint32Array(1))[0]})
 Pads.claim(seats.map(q=>q.dev))
 minds={};paused=false;counted=false;signature=''
 for(const q of seats){q.queue=[];q.now={b:0,a:null};q.ack=0;q.last=0}
 me=Math.max(0,seats.length===1||room?0:-1)
 if(!room&&seats.filter(human).length>1)me=-1
 BrawlView.reset();freshMatch();tellAll()
 sync()
}
function inputs(){
 const out={},cam=m=>aimAt(m,s,me<0?0:me)
 seats.forEach((q,i)=>{
  if(s.phase==='menu'&&q.dev.startsWith('bot'))out[i]={b:0,a:null}
  else if(q.dev==='bot3')out[i]={b:Solo.dummy(s,i),a:null}
  else if(q.dev.startsWith('bot')||q.gone)out[i]=Bot.think(s,i,minds[i]??={},q.gone?1:+q.dev[3])
  else if(q.dev==='net')out[i]=nextNet(q)
  else out[i]=Pads.read(q.dev,cam)
 })
 if(s.mode!=='saga')for(const p of s.players)if(p.id>9)out[p.id]=Bot.think(s,p.id,minds[p.id]??={},s.wave>11?2:s.wave>4?1:0)
 return out
}
function aimAt(m,state,id){
 const p=Brawl.get(state,id),c=BrawlView.cam()
 if(!p)return 0
 const y=(m.y-innerHeight/2)*(state.twist==='flip'?-1:1)
 return Math.atan2(y/c.z+c.y-Brawl.chest(p),(m.x-innerWidth/2)/c.z+c.x-p.x)
}
// One guest input per tick. When they pile up, take two and keep every press.
function nextNet(q){
 const n=q.queue.length>4?2:1
 let b=0,used=0
 for(let i=0;i<n&&q.queue.length;i++){
  const [id,bits,a]=q.queue.shift()
  b|=bits;q.now={b:bits,a};q.ack=id;used++
 }
 return used>1?{b,a:q.now.a}:q.now
}
function hostTick(){
 if(paused||!s)return
 Brawl.step(s,inputs())
 BrawlView.consume(s,heard)
 if(Solo.on()&&s.phase==='fight'&&Solo.tick(s))finishSchool()
}
function guestSays(l,m){
 const q=seats.find(x=>x.link===l)
 if(m.k==='hi')return welcome(l,m)
 if(!q)return
 const i=seats.indexOf(q)
 if(m.k==='i'&&Array.isArray(m.l)&&s)takeInputs(q,m.l)
 else if(m.k==='who'&&!s&&Gear.fighters[m.n]){q.fighter=m.n;renderLobby()}
 else if(m.k==='card'&&s&&m.r===s.round)Brawl.card(s,i,m.n)
 else if(m.k==='saga'&&s?.saga)answer(m.n)
 else if(m.k==='ask'&&s)Brawl.ask(s,i,m.n)
 else if(m.k==='again'&&s)Brawl.again(s,i)
 else if(m.k==='pause'&&s)setPause(!!m.v,m.v?q.name+' zatrzymuje grę':'')
}
function takeInputs(q,list){
 for(const it of list){
  if(!Array.isArray(it)||!Number.isInteger(it[0])||it[0]<=q.last)continue
  q.last=it[0]
  q.queue.push([it[0],it[1]&2047,Number.isFinite(it[2])?it[2]:null])
 }
 while(q.queue.length>40)q.queue.shift()
}
function welcome(l,m){
 let q=seats.find(x=>x.key===m.key)
 if(!q&&s)q=seats.find(x=>x.gone)
 if(!q){
  if(s||seats.length>(mode==='saga'?1:3)){l.send({k:'full'});return}
  q={dev:'net',fighter:Gear.fighters[m.fighter]?m.fighter:0};seats.push(q)
 }
 if(q.link&&q.link!==l)q.link.drop()
 Object.assign(q,{name:clean(m.name),wear:Road.clean(m.wear),key:m.key,link:l,gone:false,queue:[],now:{b:0,a:null},ack:0,last:0})
 if(s){s.roster[seats.indexOf(q)].name=q.name;note(q.name+' wrócił do gry');if(why==='gone')setPause(false)}
 tellLobby(l);renderLobby()
 if(s)snapshot()
}
function guestLost(l){
 const q=seats.find(x=>x.link===l)
 if(!q)return
 q.link=null
 if(!s){seats=seats.filter(x=>x!==q);renderLobby();return}
 q.gone=true
 setPause(true,q.name+' stracił połączenie. Czekamy, wróci sam. Możesz też grać dalej, wtedy zastąpi go bot.')
 why='gone'
}
function tellLobby(l){
 l.send({k:'lobby',you:seats.findIndex(q=>q.link===l),mode,goal,live:!!s,seats:seats.map(q=>({name:q.name,dev:q.dev,fighter:q.fighter||0}))})
}
const tellAll=()=>BrawlNet.links().forEach(tellLobby)
function snapshot(){
 if(role!=='host'||!s)return
 const links=seats.filter(q=>q.link&&!q.link.busy())
 if(!links.length)return
 const body=Brawl.pack(s);serial++
 for(const q of links)q.link.send(`{"k":"s","n":${serial},"ack":${q.ack},"p":${paused},"w":${JSON.stringify(pauseText)},"s":${body}}`)
}

// ---- Guest
$('join').onsubmit=e=>{
 e.preventDefault()
 code=$('code').value.trim().toUpperCase()
 if(!BrawlNet.valid(code)){$('error').textContent='Kod ma 6 znaków. Sprawdź go na ekranie gospodarza.';return}
 BrawlSound.unlock()
 store.set('name',clean($('myName').value||heroes[1]))
 $('error').textContent='Łączę…'
 joinRoom()
}
function joinRoom(){
 BrawlNet.join(code,{
  open(l){role='guest';newest=0;seq=0;pending=[];l.send({k:'hi',name:store.get('name',heroes[1]),fighter:look(),wear:roads[0].wear,key})},
  data:hostSays,
  lost(){if(role==='guest'){rejoin=performance.now()+25000;note('Połączenie zerwane. Wracam do pokoju…',0);joinRoom()}},
  fail(type){
   if(rejoin>performance.now())return void setTimeout(()=>rejoin&&joinRoom(),1500)
   goHome(type==='peer-unavailable'?'Nie ma takiego pokoju. Sprawdź kod i czy gospodarz nie zamknął gry. Obaj odświeżcie grę, wersje muszą być takie same.':'Nie udało się połączyć. Sprawdźcie internet albo spróbujcie w jednej sieci Wi-Fi.')
  }
 })
}
function hostSays(l,m){
 if(m.k==='full')return goHome('Pokój jest pełny albo mecz już trwa.')
 if(m.k==='bye')return goHome('Gospodarz zakończył grę.')
 if(m.k==='lobby'){
  if(rejoin){rejoin=0;note('')}
  lobby=m;me=m.you
  if(!m.live){s=null;signature='';BrawlView.reset();if(screen!=='pick')show('lobby');renderLobby()}
  return
 }
 if(m.k==='s'&&m.n>newest)accept(m)
}
function accept(m){
 newest=m.n
 const before=new Map(s?s.players.map(p=>[p.id,[p.x,p.y]]):[]),same=s?.round===m.s.round
 const next=Brawl.unpack(m.s)
 const first=!s||next.round===1&&s.phase==='end'&&next.phase!=='end'
 if(!s)counted=false
 // Sound and blood come only from what the host confirmed.
 BrawlView.consume(next,heard)
 pending=pending.filter(p=>p[0]>m.ack).slice(-40)
 s=next;paused=m.p;pauseText=m.w;if(first)freshMatch()
 if(!paused)for(const [,b,a] of pending)predict({b,a})
 for(const p of s.players){
  const old=same&&before.get(p.id),had=shift.get(p.id)||[0,0]
  const dx=old?old[0]+had[0]-p.x:0,dy=old?old[1]+had[1]-p.y:0
  shift.set(p.id,Math.hypot(dx,dy)<170?[dx,dy]:[0,0])
 }
}
// Stops short of deciding a round. Only the host does that.
function predict(input){
 s.echo=1
 if(s.phase==='fight')Brawl.step(s,{[me]:input})
}
function guestTick(){
 if(!s)return
 const now=paused||screen?{b:0,a:null}:Pads.read('me',m=>aimAt(m,s,me))
 const inp=s.phase==='cards'||s.phase==='end'?Pads.read('me',()=>0):now
 pending.push([++seq,inp.b,inp.a])
 if(pending.length>60)pending.shift()
 BrawlNet.links()[0]?.send({k:'i',l:pending.slice(-4)})
 if(!paused)predict(inp)
 for(const [id,o] of shift)shift.set(id,[o[0]*.8,o[1]*.8])
}
function smooth(state){
 if(role!=='guest')return state
 return {...state,players:state.players.map(p=>{const o=shift.get(p.id);return o&&(Math.abs(o[0])>.3||Math.abs(o[1])>.3)?{...p,x:p.x+o[0],y:p.y+o[1]}:p})}
}

// ---- Screens that follow the match state
let pauseText=''
// Keys stay on screen until the first real fight has started; training keeps the moves in view.
const legend={kb1:'WASD ruch · F atak · G mocny · H unik · R szarfa',kb2:'Strzałki ruch · K atak · L mocny · ; unik · O szarfa',me:'A D ruch · Spacja skok · J atak · K mocny · L unik · E szarfa',pad:'A skok · X atak · Y mocny · B unik · RB szarfa'}
const drills=['A A A','A A M obrotówka','A M A podbródkowy','A M M topór','M wybicie → Unik → A → M meteor','Dół+M → M salto']
function hints(){
 teach()
 const lab=s.mode==='lab'&&!Solo.on(),on=!screen&&(lab||!coarse&&s.round===1&&s.phase!=='talk'&&(s.phase==='intro'||s.time<420)&&!Replay.on()&&!s.players.some(p=>p.boss)),box=$('keys'),sig=on&&s.mode+s.round
 box.hidden=!on
 if(!on||hints.sig===sig)return
 hints.sig=sig;box.className=lab?'tips':''
 const rows=lab?drills.map(t=>[t]):role==='guest'?[[legend.me,me]]:seats.map((q,i)=>[legend[q.dev]||q.dev.startsWith('pad')&&legend.pad,i]).filter(r=>r[0])
 box.replaceChildren(...rows.map(([t,i])=>{
  const e=document.createElement('span'),b=document.createElement('b')
  if(i>=0){b.style.setProperty('--c',colors[i]);b.textContent=s.roster[i].name+': ';e.append(b)}
  e.append(t);return e
 }))
}
const sizes=[['normalne',1],['duże',1.18],['małe',.86]]
// full: a button for everything · simple: three buttons, the stick jumps and a swipe up on Attack strikes hard · left: mirrored
const plans=[['pełny',''],['prosty','simple'],['dla leworęcznych','lefty']]
function layButtons(step=0){
 const i=(store.get('plan',0)+step)%plans.length;store.set('plan',i)
 for(const [,c] of plans)if(c)$('touch').classList.toggle(c,plans[i][1]===c)
 $('plan').textContent='Układ: '+plans[i][0];$('plan').hidden=!coarse;Pads.setSimple(plans[i][1]==='simple')
}
const wideSide=k=>innerWidth<=560?0:246*k
function resizeButtons(step=0){
 const i=(store.get('size',0)+step)%sizes.length
 const k=sizes[i][1]*Math.min(1,innerHeight/360,innerWidth/(innerWidth<=560?390:740)),tall=innerWidth<=560,plan=plans[store.get('plan',0)][1]
 store.set('size',i);$('touch').style.setProperty('--k',k);document.body.style.setProperty('--taken',(tall||plan==='lefty'?0:wideSide(k))+'px');layButtons();const inset=parseFloat(getComputedStyle($('acts')).getPropertyValue('width'))||0,wide=plan==='simple'?184:tall?212:246
 BrawlView.setButtons({w:Math.max(wide*k+12,inset),h:(tall?300:206)*k+10,tall,left:plan==='lefty'});$('size').textContent='Przyciski: '+sizes[i][0];$('size').hidden=!coarse
}
$('size').onclick=()=>resizeButtons(1)
$('plan').onclick=()=>{layButtons(1);resizeButtons()}
addEventListener('resize',()=>resizeButtons())
resizeButtons()
// Story answers from a click: -2 turns the page, -3 skips the scene, anything else picks a line of the menu.
function answer(n){
 if(role==='guest')return BrawlNet.links()[0]?.send({k:'saga',n})
 if(n===-2||n===-3)Saga.next(s,n===-3)
 else if(Number.isInteger(n))Saga.choose(s,n)
}
function keep(){
 if(role!=='host'||!s?.saga)return
 const now={v:2,world:s.world,cards:s.roster.map(r=>r.cards)}
 if(!Saga.sound(now))return
 store.set('world',now)
 // A second copy, one place older, in case the first ever gets damaged.
 if(keep.at!==s.world.at){keep.at=s.world.at;store.set('world.spare',now)}
}
function savedWorld(){
 for(const k of ['world','world.spare']){const w=store.get(k,null);if(Saga.sound(w))return w}
 return null
}
function setPause(v,text=''){
 paused=v;pauseText=text;why='';snapshot();sync()
}
function askPause(v){
 if(!s)return
 if(role==='guest')BrawlNet.links()[0]?.send({k:'pause',v})
 else setPause(v,v&&room?seats[0].name+' zatrzymuje grę':'')
}
$('menuBtn').onclick=()=>askPause(true)
$('resume').onclick=()=>{BrawlSound.unlock();askPause(false)}
$('quit').onclick=()=>{if(role==='guest')goHome();else backToLobby()}
$('toLobby').onclick=()=>{if(role==='guest')goHome();else backToLobby()}
$('again').onclick=()=>{
 if(role==='guest')return BrawlNet.links()[0]?.send({k:'again'})
 seats.forEach((q,i)=>{if(human(q)||q.gone)Brawl.again(s,i)})
}
function backToLobby(){
 if(climb>=0){s=null;paused=false;signature='';BrawlView.reset();return openTour()}
 if(Solo.at()>=0||quick)return goHome()
 // Alone in the open world there is no lobby to go back to.
 if(mode==='saga'&&seats.length<2){keep();return goHome()}
 if(mode==='saga')keep()
 s=null;paused=false;signature='';BrawlView.reset()
 seats=seats.filter(q=>!q.gone);tellAll();show('lobby');renderLobby()
}
addEventListener('keydown',e=>{
 if((e.code==='Escape'||e.code==='KeyP')&&s&&['','pause'].includes(screen)&&!e.repeat)askPause(!paused)
})
let startHeld=false,frameNo=0
function padPause(){
 const down=Pads.pads().some(p=>p.buttons[9]?.pressed)
 if(down&&!startHeld&&s&&['','pause'].includes(screen))askPause(!paused)
 startHeld=down
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)BrawlSound.tune(false);else if(s&&!s.saga)BrawlSound.tune(true)
 if(document.hidden&&s&&!paused&&s.phase!=='end')askPause(true)})
function sync(){
 if(!s)return
 hints();if(s.saga)SagaUi.sync(s,screen,role==='guest'?me:0,coarse)
 if(coarse&&!s.saga&&!screen)$('touch').hidden=Replay.on()||s.phase==='intro'&&s.round===1
 const full=Math.min(100,Brawl.get(s,me<0?0:me)?.rage||0)|0
 $('furyBtn').classList.toggle('low',full<100);$('furyBtn').style.setProperty('--full',full+'%')
 if(coarse&&!screen&&frameNo++%6===0){const box=$('acts').getBoundingClientRect();if(box.width)$('touch').classList.toggle('ghost',BrawlView.covered(s,box))}
 const page=Replay.on()?'':paused?'pause':s.phase==='cards'&&s.picks.length?'cards':s.phase==='end'&&s.wait<=0?'end':''
 const sig=[page,s.round,pauseText,...s.picks.map(q=>[q.at,q.done,q.age>44]),...s.ready,s.ask,Replay.on()].join()
 if(screen==='settings'||sig===signature)return
 signature=sig
 if(screen!==page)show(page)
 if(page==='cards')renderCards()
 if(page==='end')renderEnd()
 if(page==='pause'){
  $('journal').hidden=!s.saga;if(s.saga)SagaUi.journal(s)
  $('pauseText').textContent=pauseText;$('quit').textContent=role==='guest'?'Wyjdź z pokoju':mode==='saga'?'Zapisz i wyjdź':'Zakończ mecz'}
 if(s.phase==='intro'&&s.round===1&&counted){counted=false;freshMatch()}
}
const mine=id=>role==='guest'?id===me:human(seats[id])
function renderCards(){
 $('cardsTitle').textContent=s.mode==='saga'?'Nowa umiejętność':s.mode==='coop'?'Nagroda za falę':'Karta na zemstę'
 $('picks').replaceChildren(...s.picks.map(q=>{
  const box=document.createElement('div'),h=document.createElement('h3'),grid=document.createElement('div')
  box.className='pick';box.style.setProperty('--c',colors[q.id]);grid.className='cards'
  h.textContent=s.roster[q.id].name+(q.done>=0?' bierze: '+Gear.cards[q.offer[q.done]].name:' wybiera')
  q.offer.forEach((n,i)=>grid.append(cardButton(q,n,i)))
  box.append(h,grid)
  return box
 }))
 const own=s.picks.some(q=>mine(q.id)&&q.done<0)
 $('cardsHint').textContent=own?'Lewo / prawo i ATAK. Możesz też kliknąć. '+(s.mode==='saga'?'Karta zostaje na zawsze.':'Karta zostaje do końca meczu.'):s.picks.every(q=>q.done>=0)?'Zaraz gramy…':'Wygrany patrzy i się boi.'
}
function cardButton(q,n,i){
 const b=document.createElement('button'),c=Gear.cards[n]
 b.className='card'+(q.at===i?' at':'')+(q.done===i?' done':'')
 b.disabled=!mine(q.id)||q.done>=0
 for(const [tag,t] of [['span',c.name[0]],['b',c.name],['i',c.text]]){const e=document.createElement(tag);e.textContent=t;b.append(e)}
 b.onclick=()=>{
  if(role==='guest')BrawlNet.links()[0]?.send({k:'card',n:i,r:s.round})
  else Brawl.card(s,q.id,i)
 }
 return b
}
const titles=[
 ['dmg','Rzeźnik',v=>`${Math.round(v)} zadanych obrażeń`],['combo','Pianista',v=>`seria ${v} ciosów`],['parry','Mur nie do przejścia',v=>`parady: ${v}`],
 ['throws','Miotacz mebli',v=>`rzuty: ${v}`],['falls','Badacz przepaści',v=>`samobójcze loty: ${v}`],['goals','Napastnik',v=>`gole: ${v}`],['shots','Spust bez hamulca',v=>`strzały: ${v}`],['kills','Kat',v=>`nokauty: ${v}`]
]
function awards(){
 const out=[],used={}
 for(const [k,name,text] of titles){
  const top=[...s.roster].sort((a,b)=>b.tally[k]-a.tally[k])[0]
  if(!top.tally[k]||(used[top.id]||0)>=2)continue
  used[top.id]=(used[top.id]||0)+1;out.push([top,name,text(top.tally[k])])
 }
 return out
}
function countEvening(champ){
 let ev=store.get('evening',null)
 if(!ev||Date.now()-ev.at>12*36e5)ev={wins:{}}
 if(!counted&&champ){ev.wins[champ.name]=(ev.wins[champ.name]||0)+1;ev.at=Date.now();store.set('evening',ev)}
 counted=true
 return Object.entries(ev.wins).sort((a,b)=>b[1]-a[1]).map(([n,v])=>n+': '+v).join('  ·  ')
}
function renderEnd(){
 if(!counted&&!s.saga){if(quick)adapt(s.roster[0].wins>s.roster[1].wins);settle();showRecord()}
 renderGains();renderAsk();if($('clip'))$('clip').hidden=!!s.saga||!Clip.able()
 const coop=s.mode==='coop',champ=coop?null:[...s.roster].sort((a,b)=>b.wins-a.wins)[0],tale=s.ending&&SagaStory.endings[s.ending]
 $('again').hidden=!!tale;$('nextRival').hidden=true;$('evening').hidden=climb>=0||quick
 if(climb>=0){renderClimb();counted=true}
 else if(tale){
  boast('kampania');$('endTitle').textContent=tale[0];$('endText').textContent=tale[1]
  $('evening').textContent=`Zakończenia odkryte: ${s.world.ends?.length||1} z ${Object.keys(SagaStory.endings).length}. Świat został zapisany, możesz do niego wrócić.`
 }else if(coop){
  counted=true
  const best=store.get('wave',0),now=s.wave
  if(now>best)store.set('wave',now)
  $('endTitle').textContent='Padliście na fali '+now
  $('endText').textContent=now>best?'Nowy rekord!':'Rekord: fala '+Math.max(best,now)
  $('evening').textContent=''
 }else{
  $('endTitle').textContent=champ.name+' wygrywa mecz!'
  $('endText').textContent=[...s.roster].sort((a,b)=>b.wins-a.wins).map(r=>r.name+': '+r.wins).join('  ·  ')
  $('evening').textContent='Wygrane mecze dziś wieczorem: '+countEvening(champ)
 }
 $('awards').replaceChildren(...awards().map(([r,name,text])=>{
  const d=document.createElement('div'),b=document.createElement('b')
  d.style.setProperty('--c',colors[r.id]);b.textContent=name;d.append(b,r.name+' · '+text)
  return d
 }))
 const ready=role==='guest'?s.ready.includes(me):seats.every((q,i)=>!human(q)||s.ready.includes(i))
 $('again').textContent=ready?'Czekamy na drugiego…':climb>=0?'Jeszcze raz':'Rewanż';$('again').disabled=ready
 $('toLobby').textContent=role==='guest'?'Wyjdź z pokoju':tale?'Do menu':climb>=0?'Drabinka':quick?'Do menu':'Zmień ustawienia'
}
function heard(e){
 if(e.t==='save')return keep()
 if(e.t==='card'&&s?.saga)setTimeout(keep,900)
 BrawlSound.event(e);Solo.saw(e);witness(e)
 if(e.t!=='hit'&&e.t!=='ko')return
 if(role==='guest'){if(e.a===me){Pads.rumble('me',e.t==='ko'?1:.5);Pads.buzz(e.t==='ko'?60:e.big?30:10)}}
 else if(seats[e.a]&&human(seats[e.a])){Pads.rumble(seats[e.a].dev,e.t==='ko'?1:.5);if(seats[e.a].dev==='me')Pads.buzz(e.t==='ko'?60:e.big?30:10)}
}
function labels(){
 $('sound').textContent='Dźwięk: '+(BrawlSound.isOn()?'wł.':'wył.');$('blood').textContent='Krew: '+(blood?'wł.':'wył.');$('calm').textContent='Błyski: '+(BrawlView.isCalm()?'wył.':'wł.')
 BrawlView.setBlood(blood);$('buzz').textContent='Wibracje: '+(Pads.buzzing()?'wł.':'wył.')
}
function volume(){
 const v={music:$('volMusic').value/100,fx:$('volFx').value/100}
 store.set('volume',v);BrawlSound.volume(v)
}
{const v={music:1,fx:1,...store.get('volume',{})};$('volMusic').value=v.music*100;$('volFx').value=v.fx*100;BrawlSound.volume(v)}
$('volMusic').oninput=$('volFx').oninput=volume
$('volFx').onchange=()=>{BrawlSound.unlock();BrawlSound.event({t:'hit',w:2,k:'hook'})}
$('buzz').hidden=!navigator.vibrate&&!coarse
$('buzz').onclick=()=>{Pads.setBuzz(!Pads.buzzing());store.set('buzz',Pads.buzzing());labels();Pads.buzz(30)}
Pads.setBuzz(store.get('buzz',true))
let settingsFrom='home'
for(const b of document.querySelectorAll('[data-go=settings]'))b.onclick=()=>{settingsFrom=screen;show('settings')}
$('settingsBack').onclick=()=>{signature='';show(settingsFrom)}
for(const b of document.querySelectorAll('[data-menu]'))b.onclick=()=>show('front')
for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{if(BrawlSound.wake()&&s?.saga)BrawlSound.tune(false)})
$('lang').textContent=Lang.now==='pl'?'English':'Polski';$('lang').onclick=()=>Lang.choose(Lang.now==='pl'?'en':'pl')
$('sound').onclick=()=>{BrawlSound.toggle();labels()}
$('calm').onclick=()=>{BrawlView.setCalm(!BrawlView.isCalm());store.set('calm',BrawlView.isCalm());labels()}
$('blood').onclick=()=>{blood=!blood;try{localStorage.rushRed=blood?'on':'off'}catch{};labels()}
const helpText=[
 ['Serie',['','A A A',' sierpowy. ','A A M',' obrotówka w górę. ','A M A',' kolano i podbródkowy w górę. ','A M M',' topór. (A = Atak, M = Mocny)']],
 ['Pojedyncze',['','M',' wybicie. ','Dół + M',' podcięcie, potem ','M',' salto. ','Bieg + M',' dwie nogi. ','Tył + M',' obrót z pięścią. ','Dół + A',' wątroba.']],
 ['W powietrzu',['Po wybiciu ','Unik',' to pościg, potem ','A A M','. Meteor odbija rywala od ziemi i można bić dalej.']],
 ['Finiszer',['Pięć różnych ciosów w jednej serii. Powtarzanie tego samego słabnie.']],
 ['Ściana',['Mocny cios wbija w ścianę. Drugi raz ją przebija i walczycie dalej na następnej arenie.']],
 ['Furia',['Pełny żółty pasek: ','A + M',' naraz albo ','U / V / M',' na klawiaturze, ','LB',' na padzie.']],
 ['Obrona',['','Unik',' bez kierunku to blok, tuż przed ciosem parada. Po upadku naciśnij kierunek lub skok, żeby szybciej wstać.']],
 ['Szarfa',['','Stuknij',', żeby przyciągnąć rywala. ','Kierunek na rywala',': lecisz do niego z kopniakiem. ','Przytrzymaj',': kręcisz nim nad głową, puść w dobrej chwili. W skoku i w górę łapie ściany i półki.']],
 ['Rzut',['Szarfa z bliska chwyta rękami, nawet blokującego. Z kierunkiem do tyłu przerzuca. Złapany ucieka przyciskiem ','Szarfa',', a parada odbija ją do właściciela.']],
 ['Sam lub online',['','WASD',' ruch, ','J',' lub lewy przycisk atak, ','K',' lub prawy mocny, ','L',' unik, ','E',' szarfa.']],
 ['Jedna klawiatura',['','WASD + F G H R',' oraz ','strzałki + K L ; O',': atak, mocny, unik, szarfa. Drugi gracz może użyć ','1 2 3 5',' na bloku numerycznym.']],
 ['Pad',['','X',' atak, ','Y',' mocny, ','B',' unik, ','A',' skok, ','RB',' szarfa.']]
]
for(const id of ['help','help2'])$(id).replaceChildren(...helpText.map(([t,parts])=>{
 const p=document.createElement('p'),b=document.createElement('b')
 b.textContent=t+'. ';p.append(b)
 parts.forEach((x,i)=>{if(i%2){const k=document.createElement('kbd');k.textContent=x;p.append(k)}else p.append(x)})
 return p
}))

// ---- Loop
let last=performance.now(),acc=0,count=0,filmed=false,painted=-1
for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{if(Replay.skip()){Clip.cut();signature=''}},true)
function tick(){
 count++
 if(!s){
  return
 }
 if(s.saga)SagaMusic.tick(s,BrawlSound.isOn()&&!paused)
 if(role==='guest')guestTick()
 else{
  hostTick()
  if(!s)return // The last lesson ends the match from inside.
  if(count%(s.phase==='fight'&&!paused?2:6)===0)snapshot()
 }
 Pads.flush()
 judge()
 if(Replay.on())return void(Replay.tick(e=>BrawlSound.event(e))||(signature=''))
 if(!paused)BrawlView.update(smooth(s))
 if(!paused&&!s.saga&&s.mode!=='lab')Replay.record(s)
 if(s.phase==='end'&&!s.saga&&!filmed){filmed=true;Replay.start()}
 if(s.phase!=='end')filmed=false
}
function loop(now){
 acc+=Math.min(100,now-last);last=now
 padPause()
 while(acc>=TICK){acc-=TICK;tick()}
 sync()
 const film=s&&Replay.on()&&Replay.state();if(film)$('menuBtn').hidden=true;$('film').hidden=!film;Clip.watch()
 poster.hidden=!!s;if(s)BrawlView.draw(film||smooth(s),me,!!film);else if(count>>1!==painted){painted=count>>1;paint()}
 requestAnimationFrame(loop)
}
for(const b of document.querySelectorAll('[data-b]'))b.innerHTML=Look.sign(b.dataset.b,b.textContent)
Lang.watch();Look.ready();frontLabel()
SagaUi.init(answer);BrawlView.init($('scene'),coarse)
if(store.get('calm',null)!==null)BrawlView.setCalm(store.get('calm',false));Pads.setPlaying(()=>!!s&&screen==='')
$('myName').value=store.get('name','')
labels()
function openWorld(){
 const k=savedWorld()
 $('plus').hidden=!k?.world.f.koniec
 $('resumeText').textContent=k?`${SagaData.places[k.world.at].name} · ukończone ${Saga.progress(k.world)}% · poziom ${k.world.lvl} · monety: ${k.world.coins}${k.world.plus?' · Nowa gra+ '+k.world.plus:''}`:'Nowa historia zaczyna się w płonącym dojo.'
 $('solo').textContent=k?'Graj dalej':'Zacznij historię';$('wipe').hidden=!k
 $('grades').replaceChildren(...Object.entries(SagaData.grades).map(([v,g])=>{const b=document.createElement('button');b.textContent=g[0];b.classList.toggle('on',v===store.get('grade','normal'));b.onclick=()=>{store.set('grade',v);openWorld()};return b}))
 show('world')
}
$('solo').onclick=()=>openLobby(false,'solo')
$('duo').onclick=()=>openLobby(false,'duo')
$('duoNet').onclick=()=>openLobby(true,'net')
// A new story starts at once, a saved one opens on the place where it stopped.
$('tale').onclick=()=>savedWorld()?openWorld():openLobby(false,'solo')
$('pair').onclick=()=>{openWorld();$('world').querySelector('main').classList.add('net')}
$('versus').onclick=()=>{mode='duel';show('home')}
function frontLabel(){const w=savedWorld()?.world;$('taleNote').textContent=w?SagaData.places[w.at].name:''}
// One tap to a fight. The rival is picked to match how the last fights went.
$('quick').onclick=()=>{
 const level=store.get('quick',0),near=Solo.rivals.filter(r=>Math.abs(ladder.indexOf(r.level)-level)<2),r=near[Math.random()*near.length|0]
 climb=-1;role='host';mode='duel';room='';me=0;quick=true;Solo.stop()
 seats=[{name:clean(store.get('name','')||heroes[0]),dev:'me',fighter:look()},{name:r.name,dev:'bot'+ladder[level],fighter:r.fighter}]
 begin()
}
const ladder=[0,1,2,4]
// Two wins in a row bring a harder rival, two losses an easier one.
function adapt(won){
 const run=Math.sign(store.get('quickRun',0))===(won?1:-1)?store.get('quickRun',0)+(won?1:-1):won?1:-1,up=Math.abs(run)>1
 store.set('quickRun',up?0:run);if(up)store.set('quick',Math.max(0,Math.min(ladder.length-1,store.get('quick',0)+Math.sign(run))))
}
$('plus').onclick=()=>{
 const b=$('plus'),k=savedWorld()
 if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Na pewno? Obecny świat zacznie się od nowa';return}
 delete b.dataset.sure;b.replaceChildren('Nowa gra+ ',el('small','ten sam bohater, groźniejszy świat'))
 store.set('world',{v:2,world:Saga.again(k.world),cards:k.cards});store.set('world.spare',null)
 openLobby(false,'solo')
}
$('wipe').onclick=()=>{
 if($('wipe').dataset.sure){store.set('world',null);store.set('world.spare',null);delete $('wipe').dataset.sure;$('wipe').textContent='Zacznij od nowa';return openWorld()}
 $('wipe').dataset.sure=1;$('wipe').textContent='Na pewno? Skasuje zapis'
}
// ---- Tournament
function openTour(){
 const won=store.get('tour',[]),open=won.findIndex(n=>!n)<0?won.length:won.findIndex(n=>!n),sum=won.reduce((a,n)=>a+n,0)
 mode='duel';role='';seats=[];show('tour')
 $('tourText').textContent=open>=Solo.rivals.length?`Turniej wygrany! Gwiazdki: ${sum} z ${Solo.rivals.length*3}.`:`Gwiazdki: ${sum} z ${Solo.rivals.length*3}. Za wygraną, za mecz bez straconej rundy i za paradę.`
 $('tourWho').textContent='Twój wojownik: '+Gear.fighters[look()].name
 $('ladder').replaceChildren(...Solo.rivals.map((r,i)=>{
  const b=document.createElement('button'),n=document.createElement('b'),d=document.createElement('i'),u=document.createElement('u'),shut=i>open
  b.className='rival';b.disabled=shut;b.classList.toggle('next',i===open);n.textContent=(i+1)+'. '+(shut?'???':r.name);d.textContent=shut?'':`„${r.say}”`
  u.textContent='★'.repeat(won[i]||0)+'☆'.repeat(3-(won[i]||0));b.append(face(1,shut?'mask':Gear.fighters[r.fighter].hat),n,d,u);b.onclick=()=>fightRival(i);return b
 }))
 $('ladder').children[Math.min(open,Solo.rivals.length-1)].focus({preventScroll:true})
}
function fightRival(i){
 const r=Solo.rivals[i]
 climb=i;role='host';mode='duel';room='';me=0
 seats=[{name:clean(store.get('name','')||'Ty'),dev:'me',fighter:look()},{name:r.name,dev:Solo.dev(r),fighter:r.fighter}]
 begin()
}
function renderClimb(){
 const r=Solo.rivals[climb],n=Solo.stars(s),won=store.get('tour',[]),last=climb===Solo.rivals.length-1
 $('endTitle').textContent=n?last?'Turniej wygrany!':r.name+' pokonany!':r.name+' wygrywa'
 $('endText').textContent=n?'★'.repeat(n)+'☆'.repeat(3-n)+(n<3?s.roster[1].wins?'  Trzecia gwiazdka czeka za mecz bez straconej rundy.':'  Brakuje jednej parady: Unik tuż przed ciosem.':'  Komplet!'):'Przyjrzyj się, czym cię trafia, i spróbuj jeszcze raz.'
 if(n&&s.roster[1].wins&&!s.roster[0].tally.parry)$('endText').textContent='★☆☆  Kolejne gwiazdki: mecz bez straconej rundy i jedna parada.'
 if(n>(won[climb]||0)){won[climb]=n;store.set('tour',won)}
 if(n&&Solo.rivals.every((_,i)=>won[i]))boast('turniej')
 $('nextRival').hidden=!n||last
}
$('nextRival').onclick=()=>fightRival(climb+1)
$('tourBtn').onclick=openTour
$('tourWho').onclick=()=>choose(0,'tour')
$('tourBack').onclick=()=>show('home')

// ---- A film of the last blow, for the friend who did not see it
$('clip')?.addEventListener('click',()=>{if(Clip.start(ok=>{if(ok)note('Klip gotowy.')}))signature=''})

// ---- School
function openSchool(){
 climb=-1;role='host';mode='lab';room='';me=0;seats=[{name:clean(store.get('name','')||'Ty'),dev:'me',fighter:0},{name:'Manekin',dev:'bot3',fighter:0}]
 Solo.start();begin()
}
const letters={HIT:'J',HEAVY:'K',GUARD:'L',JUMP:'spacja',THROW:'E',FURY:'U'},padKeys={HIT:'X',HEAVY:'Y',GUARD:'B',JUMP:'A',THROW:'RB',FURY:'LB'}
// The button as the player knows it: the drawing under the thumb, a letter or a pad button.
function cap(k){
 const e=document.createElement('kbd')
 if(coarse)e.append(document.querySelector(`[data-b=${k}] svg`).cloneNode(true));else e.textContent=(Pads.pads().length?padKeys:letters)[k]
 return e
}
function teach(){
 const box=$('lesson'),q=Solo.lesson(),on=!screen&&!!q&&s.phase==='fight'&&!s.scene,sig=on&&[Solo.at(),Solo.passed(),Solo.stuck()].join()
 box.hidden=!on
 const next=on?Solo.next(s):''
 if(q||teach.next)for(const b of document.querySelectorAll('#acts [data-b]')){if(q)b.hidden=!Solo.met().has(b.dataset.b);b.classList.toggle('hint',b.dataset.b===next)}
 if(!q&&teach.met)for(const b of document.querySelectorAll('#acts [data-b]')){b.hidden=false;b.classList.remove('hint')}
 teach.next=next;teach.met=!!q
 if(!on||teach.sig===sig)return
 teach.sig=sig;box.classList.toggle('ok',Solo.passed())
 box.querySelector('small').replaceChildren(...Solo.lessons.map((_,i)=>{const e=document.createElement('i');e.className=i<Solo.at()+Solo.passed()?'did':i===Solo.at()?'now':'';return e}))
 box.querySelector('b').textContent=Solo.passed()?'Dobrze!':q.t
 const keys=box.querySelector('kbd');keys.replaceChildren(...Solo.passed()?[]:[...q.up?[coarse||Pads.pads().length?'↑':'W']:[],...q.keys.map(cap)]);if(q.hold&&!Solo.passed())keys.append(' przytrzymaj')
 box.querySelector('p').textContent=Solo.stuck()&&!Solo.passed()?q.tip:''
}
function boast(name){const news=Road.deed(roads[0],name);if(news.length){keepRoad(0);note('Odblokowane: '+news.join(', '),5000)}}
function finishSchool(){store.set('school',1);BrawlSound.event({t:'grow'});goHome();note('Szkoła ukończona. Czas na Turniej.',4200)}
$('lesson').querySelector('button').onclick=()=>{store.set('school',1);goHome()}
$('schoolBtn').onclick=openSchool
roadLabel()
// On the smallest screens the paper slip opens on demand, so the picture and the menu can breathe.
for(const b of document.querySelectorAll('[data-more]'))b.onclick=()=>b.closest('main').classList.toggle('net')
if(location.search==='?swiat')openWorld()
if(location.search==='?pvp')show('home')
if(location.search==='?turniej')openTour()
if(location.search==='?szkola')openSchool()
// Asks the browser to keep the save when storage runs low.
navigator.storage?.persist?.().catch(()=>{})
const invited=location.hash.slice(1).toUpperCase()
if(BrawlNet.valid(invited)){show('home');$('code').value=invited;history.replaceState(null,'',location.pathname);for(const m of document.querySelectorAll('.title main'))m.classList.add('net');$('error').textContent='Masz zaproszenie. Wpisz imię i kliknij „Dołącz”.'}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})
requestAnimationFrame(loop)
