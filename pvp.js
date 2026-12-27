'use strict'
const $=id=>document.getElementById(id)
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const valid=c=>c.length===8&&[...c].every(x=>alphabet.includes(x))
const room=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>alphabet[n%32]).join('')
const prefix='sr-duel-v4-'
let s=Ring.create(),me=0,peer,conn,epoch=0,deadline,lastSeen,online=false
let held=[0,0],taps=[0,0],paused=[false,false],prev='',sound=true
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
 sampleAt=now+45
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
 if(replayAt===null)return drawRing(s,now,me,blood)
 const t=Math.max(0,now-replayAt)/2
 const frame=clip[Math.floor(t/50)]
 if(!frame){$('skip').click();return drawRing(s,now,me,blood)}
 drawRing(frame.state,frame.now,me,blood)
}
function reset(error=''){
 closeClip();clip=[]
 epoch++;clearTimeout(deadline);online=false;lastHit=0;mask=0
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
function snapshot(){
 if(!me&&online&&!(conn.dataChannel?.bufferedAmount>24000))send({s,paused})
}
function attach(c,id){
 if(conn||epoch!==id){c.close();return}
 conn=c
 deadline=setTimeout(()=>{if(epoch===id)reset(failure)},20000)
 c.on('open',()=>{
  if(epoch!==id)return
  clearTimeout(deadline);online=true;lastSeen=performance.now()
  if(!me){ui();snapshot()}else send({ping:true})
 })
 c.on('data',msg=>{
  if(epoch!==id||!online||!msg)return
  lastSeen=performance.now()
  if(me&&msg.s){
   if(!Array.isArray(msg.paused)||msg.s.players?.length!==2)return reset(failure)
   s=msg.s;paused=msg.paused;ui()
  }else if(!me&&msg.ping)snapshot()
  else if(!me)command(1,msg)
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
   if(guest)return attach(peer.connect(prefix+code,{reliable:true,serialization:'json',metadata:{game:prefix}}),id)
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
 if(kind==='input'){
  if(s.phase==='fight'&&!s.outro&&!paused.some(Boolean)&&Number.isInteger(n)){
   taps[i]|=(n&127)&~held[i];held[i]=n&127
  }
  return
 }
 if(kind==='pause'&&s.phase==='fight'){
  paused[i]=!!n;held=[0,0];taps=[0,0]
 }else if(['ready','style','stage','rule'].includes(kind))Ring.pick(s,i,kind,n)
 else return
 ui();snapshot()
}
function act(kind,n){
 if(!online)return
 if(me)send({kind,n})
 else command(0,{kind,n})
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
 keys.clear();sync()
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
let mask=0
function sync(){
 const n=[...keys.values()].reduce((a,b)=>a|b,0)
 if(mask!==n){mask=n;act('input',n)}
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
 send({ping:true})
 if(!me&&(s.phase!=='fight'||paused.some(Boolean)))snapshot()
},1500)
let last=performance.now(),acc=0,frame=0,lastHit=0
function loop(now){
 acc+=Math.min(85,now-last);last=now
 while(acc>=1000/60){
  acc-=1000/60
  if(me||!online||s.phase!=='fight'||paused.some(Boolean))continue
  const frozen=s.freeze,countdown=s.wait
  Ring.step(s,held,taps)
  if(!frozen&&(!countdown||countdown>8))taps=[0,0]
  if(s.phase!=='fight'){ui();snapshot()}
  else if(++frame%2===0)snapshot()
 }
 if(s.event&&lastHit!==s.event.id){
  lastHit=s.event.id
  if(sound){
   const h=hits[s.event.big?2:lastHit%2];h.playbackRate=s.outro?.68:s.event.big?.84:1;h.currentTime=0;h.play().catch(()=>{})
  }
  navigator.vibrate?.(s.outro?[45,32,55]:s.event.big?36:12)
 }
 record(now);render(now)
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
