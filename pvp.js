'use strict'
const $=id=>document.getElementById(id)
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const valid=c=>c.length===8&&[...c].every(x=>alphabet.includes(x))
const room=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>alphabet[n%32]).join('')
const prefix='sr-duel-v6-'
let s=Ring.create(),me=0,peer,conn,epoch=0,deadline,lastSeen,online=false
let held=[0,0],taps=[0,0],paused=[false,false],prev='',sound=true
// Host: queued guest ticks. Guest: own ticks the host has not confirmed yet, as [number, held, taps].
const AHEAD=30
let mask=0,tap=0,log=[],seq=0,queue=[],seen=0,ack=0,todo=[],order=0,done=0
let shot=0,burst=0,fact={},drift=[[0,0],[0,0]]
const keys=new Map(),buttons=[...document.querySelectorAll('[data-bit]')]
const hits=[1,2,3].map(i=>new Audio('hit'+i+'.wav'))
let audio
let blood=true
try{blood=localStorage.rushRed!=='off'}catch{}
function redLabel(){
 $('red').textContent=blood?'Krew · WŁ.':'Krew · WYŁ.'
 $('red').setAttribute('aria-pressed',String(blood))
}
redLabel()
$('red').onclick=()=>{
 blood=!blood;redLabel()
 try{localStorage.rushRed=blood?'on':'off'}catch{}
}
function unlock(){
 try{
  if(!audio){
   audio=new AudioContext()
   for(const hit of hits)audio.createMediaElementSource(hit).connect(audio.destination)
  }
  audio.resume()
 }catch{sound=false}
}
function panel(id){
 $('screen').hidden=!id
 for(const name of ['home','lobby','pick','rest'])$(name).hidden=name!==id
 $('hud').hidden=$('pad').hidden=!!id
 $('tips').hidden=id==='lobby'
}
// Local, bounded replay. Never sends video or modifies the host simulation.
let clip=[],sampleAt=0,replayAt=null
function record(now){
 if(!online||s.phase!=='fight'||s.wait||paused.some(Boolean)||now<sampleAt)return
 // 20 samples per second on average, also when fed by 30 Hz snapshots.
 sampleAt=Math.max(sampleAt,now-25)+50
 clip.push({now,state:JSON.parse(JSON.stringify(s))})
 if(clip.length>61)clip.shift()
}
function closeClip(){
 replayAt=null;$('skip').hidden=true
}
$('review').onclick=()=>{
 if(!clip.length||s.ready[me])return
 replayAt=performance.now()
 panel('');$('hud').hidden=$('pad').hidden=true;$('skip').hidden=false
}
$('skip').onclick=()=>{closeClip();panel('pick')}
function render(now){
 if(replayAt===null)return drawRing(shown(),now,me,blood)
 const t=Math.max(0,now-replayAt)/2
 const frame=clip[Math.floor(t/50)]
 if(!frame){$('skip').click();return drawRing(s,now,me,blood)}
 drawRing(frame.state,frame.now,me,blood)
}
function reset(error=''){
 closeClip();clip=[]
 epoch++;clearTimeout(deadline);online=false;lastHit=0
 mask=tap=seq=seen=ack=order=done=shot=burst=0
 log=[];queue=[];todo=[];fact={};drift=[[0,0],[0,0]]
 $('copy').textContent='Kopiuj link'
 conn?.close();peer?.destroy();peer=conn=null
 s=Ring.create();keys.clear();held=[0,0];taps=[0,0];paused=[false,false];prev=''
 $('tag').textContent='Stick Rush / Pojedynek online'
 $('error').textContent=error;panel('home')
}
const failure='Brak połączenia. Sprawdź kod, wróćcie do gry na obu urządzeniach lub zmieńcie sieć.'
function library(){
 if(window.Peer)return Promise.resolve()
 return new Promise((ok,fail)=>{
  const el=document.createElement('script')
  el.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'
  el.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu'
  el.crossOrigin='anonymous';el.onload=ok;el.onerror=fail
  document.head.append(el)
 })
}
function send(msg){
 if(conn?.open)conn.send(msg)
}
const jammed=()=>conn?.dataChannel?.bufferedAmount>24000
const live=()=>s.phase==='fight'&&!paused.some(Boolean)
function snapshot(){
 if(!me&&online&&!jammed())send({shot:++shot,s,paused,held,taps,ack,done})
}
// Outside a fight nothing else repeats the state, so send a few spare copies.
function announce(){burst=4;snapshot()}
function halt(){
 held=[0,0];taps=[0,0];queue=[];ack=seen
}
function feed(i,bits,fresh){
 held[i]=bits;taps[i]|=fresh
}
function advance(){
 const frozen=s.freeze,countdown=s.wait
 Ring.step(s,held,taps)
 if(!frozen&&(!countdown||countdown>8))taps=[0,0]
}
// Packets overlap and may arrive in any order. Each tick is accepted once.
function take(list){
 for(const e of list){
  if(!Array.isArray(e)||!Number.isInteger(e[0])||e[0]<=seen)continue
  seen=e[0]
  if(live())queue.push([seen,e[1]&127,e[2]&127])
  else ack=seen
 }
}
function pull(){
 let e
 // Catch up when late ticks pile up, but a tap always keeps its own tick.
 do{
  e=queue.shift()
  if(!e)return
  ack=e[0];feed(1,e[1],e[2])
 }while(!e[2]&&queue.length>3)
}
function obey(list){
 for(const e of list){
  if(!Array.isArray(e)||e[0]!==done+1)continue
  done=e[0];command(1,{kind:e[1],n:e[2]})
 }
}
function receive(msg){
 if(!(msg.shot>shot))return
 if(!Array.isArray(msg.paused)||msg.s.players?.length!==2)return reset(failure)
 const old=s.phase==='fight'?shown().players:null
 shot=msg.shot;s=msg.s;paused=msg.paused;held=msg.held;taps=msg.taps
 todo=todo.filter(e=>e[0]>msg.done)
 fact={event:s.event,outro:s.outro,marks:[...s.marks]}
 record(performance.now())
 log=live()&&!s.outro?log.filter(e=>e[0]>msg.ack):[]
 log.slice(0,AHEAD).forEach(predict)
 drift=s.players.map((p,i)=>offset(old?.[i],p))
 ui()
}
// The end of a round always comes from the host.
function predict([,bits,fresh]){
 if(s.outro)return
 feed(1,bits,fresh);advance()
}
function offset(old,p){
 // A rival who turns around is off by twice the distance run during a round trip.
 if(!old||Math.hypot(old.x-p.x,old.y-p.y)>320)return [0,0]
 return [old.x-p.x,old.y-p.y]
}
function shown(){
 if(!me)return s
 const early=s.outro&&!fact.outro
 const players=s.players.map((p,i)=>({...p,x:p.x+drift[i][0],y:Math.max(0,p.y+drift[i][1]),
  hp:early?Math.max(1,p.hp):p.hp}))
 return early?{...s,players,outro:0,marks:fact.marks}:{...s,players}
}
function attach(c,id){
 if(conn||epoch!==id){c.close();return}
 conn=c
 deadline=setTimeout(()=>{if(epoch===id)reset(failure)},20000)
 c.on('open',()=>{
  if(epoch!==id)return
  clearTimeout(deadline);online=true;lastSeen=performance.now()
  if(!me){ui();announce()}else send({ping:true})
 })
 c.on('data',msg=>{
  if(epoch!==id||!online||!msg)return
  lastSeen=performance.now()
  if(me){
   if(msg.s)receive(msg)
   return
  }
  if(Array.isArray(msg.input))take(msg.input)
  if(Array.isArray(msg.todo))obey(msg.todo)
  if(msg.ping)snapshot()
 })
 const lost=()=>{if(epoch===id)reset('Rozłączono. Utwórz nowy pokój, żeby zagrać ponownie.')}
 c.on('close',lost);c.on('error',lost)
}
async function connect(guest,code){
 unlock();reset();me=guest
 const id=epoch
 panel('lobby');$('status').textContent='Łączenie…';$('invite').hidden=true
 deadline=setTimeout(()=>reset(failure),18000)
 try{
  await library()
  if(id!==epoch)return
  peer=new Peer(prefix+(guest?room():code),{secure:true})
  peer.on('error',err=>{
   if(id!==epoch||online)return
   reset(err.type==='peer-unavailable'?'Nie znaleziono pokoju. Sprawdź kod i czy gospodarz jest w grze.':failure)
  })
  peer.on('connection',c=>{
   if(guest||c.metadata?.game!==prefix||conn){
    c.on('open',()=>c.close());return
   }
   attach(c,id)
  })
  peer.on('open',()=>{
   if(id!==epoch||conn)return
   clearTimeout(deadline)
   if(guest)return attach(peer.connect(prefix+code,{reliable:false,serialization:'json',metadata:{game:prefix}}),id)
   $('status').textContent='Kod · '+code
   $('invite').hidden=false
   $('link').value=location.href.split('#')[0]+'#'+code
   $('share').hidden=!navigator.share
  })
 }catch{if(epoch===id)reset(failure)}
}
$('host').onclick=()=>connect(0,room())
$('join').onsubmit=e=>{
 e.preventDefault()
 const code=$('code').value.trim().toUpperCase()
 if(valid(code))connect(1,code)
 else $('error').textContent='Wpisz 8 znaków z ekranu gospodarza.'
}
$('cancel').onclick=()=>reset()
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('link').value);$('copy').textContent='Skopiowano ✓'}
 catch{$('link').select();$('copy').textContent='Skopiuj zaznaczenie'}
}
$('share').onclick=()=>navigator.share({title:'Stick Rush · PvP',url:$('link').value}).catch(()=>{})
const invite=location.hash.slice(1).toUpperCase()
if(valid(invite)){
 $('code').value=invite;history.replaceState(null,'',location.pathname)
 $('error').textContent='Masz zaproszenie. Kliknij „Dołącz”.'

}
function command(i,msg){
 const {kind,n}=msg
 if(kind==='pause'&&s.phase==='fight'){
  paused[i]=!!n;halt()
 }else if(['ready','style','stage','rule'].includes(kind)){
  if(s.phase!=='fight')halt()
  Ring.pick(s,i,kind,n)
 }else return
 ui();announce()
}
function act(kind,n){
 if(!online)return
 if(!me)return command(0,{kind,n})
 todo.push([++order,kind,n]);send({todo})
}
function choices(id,items,kind){
 items.forEach(([name],n)=>{
  const btn=document.createElement('button')
  btn.textContent=name;btn.onclick=()=>act(kind,n);$(id).append(btn)
 })
}
choices('rules',Ring.rules,'rule')
choices('styles',Ring.styles,'style');choices('stages',Ring.stages,'stage')
$('ready').onclick=()=>{unlock();act('ready')}
$('pause').onclick=()=>act('pause',1)
$('resume').onclick=()=>{unlock();act('pause',0)}
const color=i=>i?'Błękit':'Czerwień'
function ui(){
 const page=paused.some(Boolean)?'rest':s.phase==='fight'?'':'pick'
 const sig=[page,s.phase,s.round,...s.styles,...s.ready,s.stage,s.rule,...paused].join('/')
 if(prev===sig)return
 prev=sig
 if(!page&&s.wait){clip=[];sampleAt=0}
 if(page!=='pick')closeClip()
 if(replayAt===null)panel(page)
 keys.clear();sync();tap=0
 $('tag').textContent='Grasz jako '+color(me)+'  /  Mecze '+s.sets[me]+' – '+s.sets[1-me]
 $('resume').disabled=!paused[me]
 $('resume').textContent=paused[me]?'Wracam do walki':'Czekasz na rywala…'
 if(page!=='pick')return
 const end=s.phase==='end',mine=s.chooser===me,lock=s.ready[me]
 $('review').hidden=lock||clip.length<3
 const won=s.winner===me
 $('result').textContent=s.phase==='pick'?'Wybierz zawodnika':s.winner<0?'Remis':
  (won?'Wygrywasz ':'Przegrywasz ')+(end?'mecz':'rundę')
 $('score').textContent='Rundy '+s.wins[me]+' – '+s.wins[1-me]+'  ·  Rywal '+(s.ready[1-me]?'gotowy':'wybiera styl')
 if(s.round&&s.phase!=='pick'){
  const [a,b]=[s.players[me],s.players[1-me]]
  $('score').textContent+='  ·  Ciosy '+a.hits+' / '+b.hits+'  ·  Parady '+a.parries+' / '+b.parries
 }
 $('dealer').textContent=mine?'Ty ustalasz zasady':'Rywal ustala zasady'
 $('desc').textContent=Ring.rules[s.rule][1]
 $('who').textContent=mine?'Wybierasz arenę':'Arenę wybiera rywal'
 for(const [id,value] of [['styles',s.styles[me]],['stages',s.stage],['rules',s.rule]]){
  Array.from($(id).children).forEach((btn,i)=>{
   btn.classList.toggle('on',i===value);btn.disabled=lock||(id!=='styles'&&!mine)
  })
 }
 $('skill').textContent=Ring.styles[s.styles[me]][1]
 $('rule').textContent=Ring.stages[s.stage][1]
 $('ready').disabled=lock
 $('ready').textContent=lock?'Czekasz na rywala…':end?'Rewanż':'Gotowy · do 3 zwycięstw'
}
function sync(){
 const n=[...keys.values()].reduce((a,b)=>a|b,0)
 tap|=n&~mask;mask=n
 for(const btn of buttons)btn.classList.toggle('on',!!(n&btn.dataset.bit))
}
for(const btn of buttons){
 btn.onpointerdown=e=>{
  e.preventDefault();btn.setPointerCapture(e.pointerId)
  keys.set(e.pointerId,+btn.dataset.bit);sync()
 }
 btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{keys.delete(e.pointerId);sync()}
 btn.oncontextmenu=e=>e.preventDefault()
}
const codes={KeyA:1,ArrowLeft:1,KeyD:2,ArrowRight:2,KeyW:4,ArrowUp:4,KeyJ:8,KeyK:16,KeyL:32,KeyU:64}
window.onkeydown=e=>{
 if(!codes[e.code]||$('pad').hidden||e.repeat)return
 e.preventDefault();keys.set(e.code,codes[e.code]);sync()
}
window.onkeyup=e=>{keys.delete(e.code);sync()}
window.onblur=()=>{keys.clear();sync()}
document.onvisibilitychange=()=>{
 if(document.hidden&&online&&s.phase==='fight')act('pause',1)
}
setInterval(()=>{
 if(!online){
  if(peer?.disconnected&&!conn)reset(failure)
  return
 }
 if(performance.now()-lastSeen>18000)return reset(failure)
 send({ping:true,todo})
 if(!me&&(s.phase!=='fight'||paused.some(Boolean)))snapshot()
},1500)
let last=performance.now(),acc=0,frame=0,lastHit=0
function hostTick(){
 frame++
 if(!live()){
  if(burst&&frame%6===0){burst--;snapshot()}
  return
 }
 feed(0,mask,tap);tap=0
 pull();advance()
 if(s.phase!=='fight'){halt();ui();announce()}
 else if(frame%2===0)snapshot()
}
function guestTick(){
 for(const d of drift)d.forEach((n,i)=>{d[i]=Math.abs(n)<.5?0:n*.82})
 if(++frame%15===0&&todo.length)send({todo})
 if(!live()||fact.outro)return
 const input=[++seq,mask,tap]
 tap=0;log.push(input)
 if(log.length>120)log.shift()
 if(!jammed())send({input:log.slice(-15)})
 if(log.length<=AHEAD)predict(input)
}
function loop(now){
 acc+=Math.min(85,now-last);last=now
 while(acc>=1000/60){
  acc-=1000/60
  if(online)me?guestTick():hostTick()
 }
 cue(me?fact:s)
 if(!me)record(now)
 render(now)
 requestAnimationFrame(loop)
}
// Sound and vibration follow confirmed events, once per id.
function cue({event,outro}){
 if(!event||event.id<=lastHit)return
 lastHit=event.id
 if(sound){
  const h=hits[event.big?2:lastHit%2];h.playbackRate=outro?.68:event.big?.84:1;h.currentTime=0;h.play().catch(()=>{})
 }
 navigator.vibrate?.(outro?[45,32,55]:event.big?36:12)
}
requestAnimationFrame(loop)
