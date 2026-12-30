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
let ended=0 // Whether an ending has been seen: the title music knows.
let screen='front',s=null,me=0,role='',seats=[],mode=store.get('style','duel'),goal=store.get('goal',5),paused=false,why='',minds={}
let room='',lobby=null,signature='',counted=false,blood=true
const heroes=['Ren','Kai']
let quick=false,yard=false,field=store.get('arena',-1),pickFor=-1,climb=-1,came='home'
try{blood=localStorage.rushRed!=='off'}catch{}
// Guest side
// The same tab keeps its seat, also after a reload.
const seatKey=()=>{try{return sessionStorage.seat||=BrawlNet.random(8)}catch{return BrawlNet.random(8)}}
let key=seatKey(),newest=0,seq=0,pending=[],shift=new Map(),rejoin=0,code=''
// Host side
let told=0,news=0,serial=0,sentAt=[],hurry=false,ahead=[],due=0
// The title picture stands in for the fight until one begins.
const poster=$('poster'),brushy=poster.getContext('2d')
// The menus happen in the world of the campaign: where the hero stopped, at that hour, with whoever walks along.
const homes={dojo:['hill',false],ring:['pit',false],neon:['roofs',false],forge:['forge',false],shrine:['grove',true],dock:['harbor',false]}
const setOf=map=>{const q=map?.arena&&homes[map.decor];return q?{sky:q[0],night:q[1]}:{sky:'roofs',night:false}}
let endCast=null,trying=[0,0]
function hero(){
 const w=savedWorld()?.world,own=SagaView.menu?.(w)
 return own||{cast:'hero',who:[{mood:'ease'}],lamps:0,sky:'tail',night:!!w?.ends.length}
}
const mineNow=(mood,f=1)=>({col:colors[0],hat:Gear.fighters[look()].hat,mood,f,suit:roads[0].wear[3]})
function scene(at=screen){
 if(!$('gift').hidden)return {...(s?setOf(Arenas.maps[s.map]):{sky:'roofs'}),cast:'road',who:[mineNow('guard')],try:trying,wear:roads[0].wear}
 if(at==='settings')return scene(settingsFrom)
 if(at==='end'&&s)return {...setOf(Arenas.maps[s.map]),...endCast}
 if(at==='front'||at==='world'||mode==='saga'&&at!=='home')return hero()
 if(at==='road')return {sky:'roofs',night:false,cast:'road',who:[mineNow('guard')],try:trying,wear:roads[0].wear}
 if(at==='home'){const q=rivalry();return {sky:'roofs',night:false,cast:'duel',who:[mineNow('guard'),{col:colors[1],hat:q?Gear.fighters[q.hat]?.hat||'':'',mood:'guard',f:-1,ghost:!q}]}}
 return {...(at==='lobby'?setOf(Arenas.maps[field]):{sky:'roofs',night:false}),cast:'none',who:[]}
}
// The strip of silk is the loose end of a scarf wherever its owner stands in the picture.
const tied=e=>e&&!poster.hidden&&e.matches('.main,.opt')&&['front','world','home','end'].includes(screen)&&$('gift').hidden
let shaded=''
function paint(){
 const w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio||1),W=Math.round(w*k),q=scene(),e=Silk.hold()
 if(poster.width!==W||poster.height!==Math.round(h*k)){poster.width=W;poster.height=Math.round(h*k)}
 if(e!==paint.held){paint.held=e;if(e&&tied(e)){const b=e.getBoundingClientRect();Title.look(b.left+b.width/2,b.top+b.height/2)}}
 brushy.setTransform(k,0,0,k,0,0);const dark=Title.paint(brushy,w,h,count,{...q,calm:BrawlView.isCalm(),dpr:k,tie:tied(e)?q.tie??0:-1})
 if(dark!==shaded){shaded=dark;$('shade').style.setProperty('--d',dark)}
 if(screen==='front')wordmark(k)
}
function wordmark(k){
 const c=$('logo'),tall=innerHeight>innerWidth,w=c.clientWidth,h=Math.ceil(w*(tall?.98:.262));if(!w)return
 if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}
 const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);Logo.mark(g,w*.02,0,w*.96,{tall,t:count,calm:BrawlView.isCalm(),shade:1,dpr:k})
}
// Small bodies that move inside the page: fighters to pick, rivals on the ladder, moves in the pause.
let living=[]
function animateLiving(){
 if(!living.length)return
 const calm=BrawlView.isCalm()
 for(const q of living){
  if(calm){if(!q.stood){q.stood=1;q.still()}continue}
  const b=q.c.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight||!b.width)continue
  q.tick();q.tick();q.draw()
 }
}
function body(o){const c=el('canvas');c.setAttribute('aria-hidden','true');living.push(Stage.portrait(c,o));return c}

function clean(n){return String(n??'').replace(/\s+/g,' ').trim().slice(0,12)||'Gracz'}
function note(t,ms=2600){$('note').textContent=t;$('note').hidden=!t;clearTimeout(note.t);if(t&&ms)note.t=setTimeout(()=>{$('note').hidden=true},ms)}
// ---- The road: one profile for the owner of this device, one for whoever sits next to them.
const roads=['road','road2'].map(k=>Road.sound(store.get(k,null)))
const keepRoad=i=>store.set(['road','road2'][i],roads[i])
let feats=[],won0=-1,gains=[],feud=null
let remark='',lesson=null,stake=null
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
 if(e.t==='fury'||e.t==='slip'||e.t==='counter')bump(e.a,e.t)
 if(e.t==='hit'&&e.n>0&&e.a!==e.b){const f=Road.familyOf(e.k);if(f)((feats[e.a]??={}).by??={})[f]=(feats[e.a].by[f]||0)+e.n}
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
function freshMatch(){feats=[];won0=-1;gains=[];feud=null;remark='';lesson=stake=null;Replay.clear();Replay.forget();Moments.clear();showRecord()}
function showRecord(){
 const two=s&&!s.saga&&s.roster.length===2&&s.roster.every((r,i)=>!r.bot),[a,b]=two?s.roster.map(r=>r.name):[]
 BrawlView.setRecord(two&&a!==b?Road.line(Road.duel(store.get('feud',{}),a,b),a,b):'')
}
// Runs once, when the last round is over.
function settle(){
 const top=Math.max(...s.roster.map(r=>r.wins)),best=s.roster.filter(r=>r.wins===top),champ=best.length===1?best[0]:null
 gains=[];remark='';lesson=stake=null
 if(s.mode==='lab'||s.saga)return
 if(s.roster.length===2&&s.mode!=='coop')remark=judgement(champ||s.roster[0])
 learn(champ)
 for(const r of s.roster){
  const i=roadOf(r.id);if(i<0)continue
  gains.push({who:r.name,i,...Road.add(roads[i],Road.report(r,feats[r.id]||{},champ===r&&s.mode!=='coop',r.fighter||0),r.fighter||0)});keepRoad(i)
 }
 if(champ&&s.mode!=='coop'&&s.roster.length===2&&s.roster.every(r=>!r.bot)){
  const loser=s.roster.find(r=>r!==champ)
  if(loser.name!==champ.name){const book=store.get('feud',{});feud={...Road.note(book,champ.name,loser.name,[champ.wins,loser.wins,Date.now()]),a0:champ.name,b0:loser.name};store.set('feud',book);rank(champ,loser);const i=roadOf(0)===0||role!=='guest'?0:me;store.set('foe',{a:s.roster[i].name,b:s.roster[1-i].name,hat:s.roster[1-i].fighter||0})}
 }
}
// A lost match ends with one thing to do better, and with what the return match is worth.
function learn(champ){
 const own=s.roster.filter(r=>roadOf(r.id)>=0);if(champ&&s.roster.length===2&&s.mode!=='coop'&&own.length===1&&own[0]!==champ)lesson=Road.lesson(feats[own[0].id]?.by)
}
function rank(champ,loser){
 const ranks=store.get('ranks',{});stake={...Road.rate(ranks,champ.name,loser.name),up:champ.name,down:loser.name};store.set('ranks',ranks)
}
function renderLesson(champ){
 const own=s.roster.filter(r=>roadOf(r.id)>=0),lost=own.length===1&&champ&&own[0]!==champ,q=lost&&lesson
 $('advice').hidden=!q;if(q){const b=el('b',q.what);b.append(' ',el('i',q.share+'%'));$('advice').replaceChildren(el('small','Najwięcej życia zabrały ci'),b,el('span',q.how))}
 $('stake').hidden=!stake;if(stake)$('stake').textContent=lost?`Rewanż oddaje ci ${stake.back} pkt`:`+${stake.by} pkt w rankingu znajomych`
}
// One true sentence about the match: what was best, or how little was missing.
function judgement(champ){
 const own=s.roster.filter(r=>roadOf(r.id)>=0),r=own.length===1?own[0]:champ,t=r.tally,foe=s.roster.find(q=>q!==r),q=feats[r.id]||{},best=store.get('bests',{})
 let text=''
 if(roadOf(r.id)===0&&t.combo>=4&&t.combo>(best.combo||0)){store.set('bests',{...best,combo:t.combo});text=`Twój rekord: seria ${t.combo} ciosów`}
 if(champ!==r){
  const p=Brawl.get(s,foe.id),left=p&&s.kind==='ko'?Math.ceil(100*p.hp/p.max):100
  if(left>0&&left<=35)return `Rywalowi zostało ${left}% życia.`
  if(r.wins===s.goal-1)return 'Zabrakło jednej rundy.'
  return text||(!t.parry?'Spróbuj jednej parady: Unik tuż przed ciosem.':!t.throws?'Zarzuć szarfę z daleka i uderz, zanim rywal wstanie.':`Twoja najdłuższa seria: ${t.combo}`)
 }
 if(text)return text
 if(own.length!==1)return t.combo>2?`Najdłuższa seria: ${r.name}, ${t.combo}`:''
 return q.clean?'Runda bez zadrapania.':!foe.wins?'Ani jednej straconej rundy.':t.combo>2?`Twoja najdłuższa seria: ${t.combo}`:''
}
// The last person you fought and how it stands between you.
function rivalry(){
 const book=store.get('feud',{}),f=store.get('foe',null),up=n=>n.replace(/^./,c=>c.toLocaleUpperCase('pl'))
 if(f?.a&&f?.b)return {a:f.a,b:f.b,hat:f.hat,...pick2(Road.duel(book,f.a,f.b))}
 const last=Object.values(book).filter(q=>q?.won&&q.row).pop();if(!last)return null
 const me0=store.get('name','').toLocaleLowerCase('pl'),names=[...new Set([...Object.keys(last.won),...Object.keys(book).find(k=>book[k]===last).split('\n')])].slice(0,2);if(names[1]===me0)names.reverse()
 return {a:up(names[0]),b:up(names[1]||'?'),hat:0,...pick2(Road.duel(book,names[0],names[1]||'?'))}
}
const pick2=d=>({x:d.a,y:d.b,row:d.row,who:d.who,last:d.last})
function renderRivals(){
 const q=rivalry(),two=(t,b)=>{const e=el('b',t);return b?[el('i',b),e]:[e]}
 $('score').replaceChildren(...q?[...two(q.a),...two(q.b,q.x+' : '+q.y)]:[])
 $('rivalNote').textContent=!q?'Tu stanie twój pierwszy rywal.':q.row>1?`${q.who.replace(/^./,c=>c.toLocaleUpperCase('pl'))} wygrywa ${q.row} razy z rzędu`:q.x===q.y?'Remis. Ktoś musi go przełamać.':q.x<q.y?'Czas na rewanż.':'Broń prowadzenia.'
}
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
const points=n=>n===1?'punkt':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'punkty':'punktów'
// The next outfit, on your own fighter, with the way that is left.
function dream(p,d){
 const b=el('button',undefined,'dream'),c=el('canvas'),bar=el('i');bar.style.setProperty('--v',Math.round(d.k*100)+'%');c.width=c.height=150;Stage.bust(c,colors[0],Gear.fighters[look()].hat,d.i)
 const t=el('span',d.name);t.append(el('small','Poziom '+d.lvl),bar);b.append(c,t);b.onclick=()=>{kind=3;openRoad();tryOn(d.i)};return b
}
function renderGains(){
 $('gain').replaceChildren(...gains.map(q=>{
  const p=roads[q.i],near=p.tasks.map((n,k)=>[Road.tasks[n],p.got[k]]).filter(t=>t[1]>0).sort((a,b)=>b[1]/b[0][1]-a[1]/a[0][1])[0]
  const next=q.done.length?'Zadanie: '+q.done[0]:near?near[0][0]+': '+near[1]+' z '+near[0][1]:''
  if(gains.length>1)return el('p',q.who+': +'+q.xp+' '+points(q.xp))
  return el('p','+'+q.xp+' '+points(q.xp)+(q.ups?`, poziom ${p.lvl}`:'')+(next?'. '+next:''))
 }))
 const p=gains.length===1&&roads[gains[0].i],d=p&&Road.dream(p)
 if(d)$('gain').append(dream(p,d))
 $('gain').hidden=!gains.length
 $('feud').hidden=!feud
 if(feud)$('feud').textContent=`${feud.a0} ${feud.a} : ${feud.b} ${feud.b0}`+(feud.broke?`, koniec serii ${feud.broke}`:feud.row>1?`, seria ${feud.row}`:'')
}
// ---- Something new from the road: shown once, on the body that will wear it.
let gifts=[]
function unwrap(list){
 gifts=list.map(t=>{const at=t.indexOf(': '),k=Road.kinds.indexOf(t.slice(0,at));return [k,Road.looks[k]?.findIndex(l=>l[0]===t.slice(at+2))]}).filter(q=>q[0]>=0&&q[1]>=0)
 if(gifts.length)setTimeout(()=>{if(screen==='end')openGift()},900)
}
function openGift(){
 const q=gifts.shift();$('gift').hidden=!q;if(!q)return shade()
 trying=q;$('giftName').textContent=Road.looks[q[0]][q[1]][0];$('giftWear').textContent='Załóż';shade();Silk.sweep();BrawlSound.event({t:'grow'})
}
$('giftWear').onclick=()=>{roads[0].wear[trying[0]]=trying[1];keepRoad(0);openGift()}
$('giftSkip').onclick=openGift
$('gift').onclick=e=>{if(e.target===$('gift')||e.target.matches('main'))openGift()}
// The loser may name the first arena of the return match.
function renderAsk(){
 const low=Math.min(...s.roster.map(r=>r.wins)),lost=s.roster.filter(r=>r.wins===low),r=lost[0]
 const mineToo=lost.length===1&&(role==='guest'?r.id===me:seats[r.id]&&human(seats[r.id])),on=s.mode==='duel'&&s.only<0&&climb<0&&s.roster.every(r=>!r.bot)&&lost.length===1
 $('askBox2').hidden=!on;if(!on)return
 $('askWho').textContent=s.ask>=0?`${r.name} wybiera: ${Arenas.maps[s.ask].name}`:mineToo?`${r.name}, przegrany wybiera arenę rewanżu:`:`${r.name} może wybrać arenę rewanżu.`
 $('askMaps').replaceChildren(...!mineToo?[]:Arenas.maps.map((m,i)=>[m,i]).filter(q=>q[0].arena).map(([m,i])=>{
  const b=el('button',m.name);b.classList.toggle('on',s.ask===i);b.onclick=()=>role==='guest'?BrawlNet.links()[0]?.send({k:'ask',n:i}):Brawl.ask(s,r.id,i);return b
 }))
}
// ---- Everybody you ever fought: points on one side, the story of one pair on the other.
const upper=n=>n.replace(/^./,c=>c.toLocaleUpperCase('pl')),day=t=>t?new Date(t).toLocaleDateString(Lang.now,{day:'numeric',month:'short'}):''
let pairOpen=''
function openBook(){
 const ranks=Road.table(store.get('ranks',{})),book=store.get('feud',{}),pairs=Object.keys(book).filter(k=>book[k]?.won&&k.includes('\n'))
 if(!pairs.includes(pairOpen))pairOpen=pairs.at(-1)||''
 show('book');$('bookNone').hidden=ranks.length+pairs.length>0
 $('ranks').replaceChildren(...ranks.map((q,i)=>{const d=el('p');d.append(el('i',i+1+'.'),el('b',q.name),el('span',q.r+' pkt'),el('small',`${q.w} : ${q.l}`));return d}))
 $('pairs').replaceChildren(...pairs.slice(-6).map(k=>{const [a,b]=k.split('\n').map(upper),d=Road.duel(book,a,b),e=el('button',`${a} ${d.a} : ${d.b} ${b}`);e.classList.toggle('on',k===pairOpen);e.setAttribute('aria-pressed',k===pairOpen);e.onclick=()=>{pairOpen=k;openBook()};return e}))
 const [a,b]=pairOpen.split('\n').map(upper),d=pairOpen?Road.duel(book,a,b):null
 $('fights').replaceChildren(...d?[...d.log].reverse().map(([w,x,y,t])=>{const e=el('p');e.append(el('b',upper(w)),el('span',x+' : '+y),el('small',day(t)));return e}):[])
}
$('rivals').onclick=openBook
$('bookBack').onclick=()=>show('home')
let kind=0
const along=k=>Road.looks[k].map((q,i)=>[i,q]).filter(q=>k<2||q[0]).sort((a,b)=>(+a[1][1]||99)-(+b[1][1]||99))
function openRoad(){
 const p=roads[0];trying=[kind,p.wear[kind]]
 renderTasks();show('road');renderKinds()
 const book=Object.values(store.get('feud',{})).filter(q=>q?.won&&Object.keys(q.won).length>1)
 $('feuds').replaceChildren(...book.slice(-2).map(q=>el('p',Object.entries(q.won).sort((a,b)=>b[1]-a[1]).map(([n,v])=>n.replace(/^./,c=>c.toLocaleUpperCase('pl'))+' '+v).join(' : '))))
}
function renderTasks(){
 const p=roads[0];$('roadLvl').replaceChildren('Poziom '+p.lvl,el('small',`${p.xp} z ${Road.need(p.lvl)}`))
 $('tasks').replaceChildren(...p.tasks.map((n,k)=>{
  const [text,goal]=Road.tasks[n],d=el('div',undefined,'task'),b=el('button'),t=el('span',goal>1?`${text}: ${p.got[k]} z ${goal}`:text),u=el('i')
  b.innerHTML=Logo.sign('right');b.setAttribute('aria-label','Zamień zadanie: '+text);b.onclick=()=>{Road.bring(p,k);keepRoad(0);renderTasks()}
  u.style.setProperty('--v',100*p.got[k]/goal+'%');t.append(u);d.append(t,b);return d
 }))
}
function renderKinds(){
 const p=roads[0]
 $('kinds').replaceChildren(...Road.kinds.map((t,k)=>{const b=el('button',t);b.classList.toggle('on',k===kind);b.setAttribute('aria-pressed',k===kind);b.onclick=()=>{kind=k;trying=[k,p.wear[k]];renderKinds()};return b}))
 $('wear').replaceChildren(...along(kind).map(([i,[name]])=>{
  const b=el('button',undefined,'knot');b.append(el('span',name));b.dataset.i=i
  // Looking is free. Only what is already yours stays on.
  b.onclick=()=>tryOn(i,true);b.onfocus=()=>b.matches(':focus-visible')&&tryOn(i);return b
 }))
 tryOn(trying[1],false,true)
}
function tryOn(i,wear,jump){
 const p=roads[0],q=Road.looks[kind][i],free=Road.open(p,kind,i);trying=[kind,i]
 if(wear&&free&&p.wear[kind]!==i){p.wear[kind]=i;keepRoad(0)}
 $('triedKind').textContent=kind===2?'':Road.kinds[kind];$('triedName').textContent=q[0]
 $('triedHow').textContent=p.wear[kind]===i?'Nosisz':free?'Dotknij, żeby założyć':typeof q[1]==='number'?`Otworzy się na poziomie ${q[1]}`:'Żeby zdobyć: '+Road.how(q[1])
 for(const b of $('wear').children){const n=+b.dataset.i,on=n===i;b.classList.toggle('shut',!Road.open(p,kind,n));b.classList.toggle('worn',p.wear[kind]===n);b.toggleAttribute('data-hold',on);b.setAttribute('aria-pressed',p.wear[kind]===n)
  if(on)$('wear').scrollTo({left:b.offsetLeft-$('wear').clientWidth/2+b.offsetWidth/2,behavior:jump||BrawlView.isCalm()?'auto':'smooth'})}
}
// A swipe over the figure walks one reward further.
{let x0=null
 $('road').addEventListener('pointerdown',e=>{x0=e.target.closest('button,#wear')?null:e.clientX})
 $('road').addEventListener('pointerup',e=>{const d=x0===null?0:e.clientX-x0;x0=null;if(Math.abs(d)<36)return;const list=along(kind).map(q=>q[0]),n=list[list.indexOf(trying[1])-Math.sign(d)];if(n!==undefined)tryOn(n)})}
const roadLabel=()=>{
 const won=store.get('tour',[]),n=won.filter(Boolean).length
 $('roadNote').textContent='poziom '+roads[0].lvl
 $('tourNote').textContent=n?`${n} z ${Solo.rivals.length}`:''
 $('schoolNote').textContent=store.get('school',0)?'':'na start'
}
$('roadBtn').onclick=openRoad;$('roadBack').onclick=()=>show('home')
function show(id){
 if(id!==screen&&id)Silk.sweep()
 screen=id;if(id==='home'){roadLabel();renderRivals();friends(false)}if(id==='front')frontLabel()
 if(!['pick','tour','pause'].includes(id))living=[];if(id!=='end'){$('gift').hidden=true;gifts=[]}
 document.body.classList.remove('sweep');if(id&&!BrawlView.isCalm()){void document.body.offsetWidth;document.body.classList.add('sweep')}
 shade()
 for(const n of ['front','world','home','lobby','cards','end','pause','pick','tour','settings','road','book'])$(n).hidden=n!==id
 $('menuBtn').hidden=!!id
 $('touch').hidden=!!id||!coarse
 document.body.classList.toggle('teach',!id&&Solo.on());document.body.classList.toggle('saga',!id&&mode==='saga');$('lesson').hidden=true
 $('scenebox').hidden=true;SagaUi.reset()
 if(id)Pads.clear()
}

function shade(){
 const at=!$('gift').hidden?'gift':screen;$('shade').className={front:'left front',world:'left',home:'left',settings:s?'pause':'deep',end:'left',road:'road',gift:'gift',pause:'pause','':''}[at]??'deep'
}
// PvP starts with a friend: the first tap asks only whether you sit together.
function friends(on){
 $('with').hidden=!on;$('ways').hidden=on;$('rivals').hidden=on&&innerHeight>innerWidth;$('homeTitle').textContent=on?'Pojedynek online':'PvP';$('homeBack').setAttribute('aria-label',on?'Wróć':'Menu')
}
$('friend').onclick=()=>{friends(true);Silk.sweep()}
$('homeBack').onclick=()=>$('with').hidden?show('front'):friends(false)

// ---- Lobby
const look=()=>Gear.fighters[store.get('fighter',0)]?store.get('fighter',0):0
const human=q=>!q.dev.startsWith('bot')&&q.dev!=='net'
function openLobby(online,story){
 mode=story?'saga':store.get('style','duel')
 BrawlSound.unlock()
 const name=clean($('myName').value||store.get('name','')||heroes[0])
 if($('myName').value)store.set('name',name)
 role='host';me=0;s=null;paused=false;climb=-1;quick=yard=false;Solo.stop()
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
 $('rules').hidden=guest
 const free=Arenas.maps.map((m,i)=>[i,m.name,m]).filter(q=>q[2].arena)
 if(!free.some(q=>q[0]===field))field=-1
 chips('arenas',[[-1,'Losowa'],...free],field,v=>{field=v;store.set('arena',v)});$('arenaBox').hidden=!['duel','lab'].includes(mode)
 $('seats').classList.toggle('many',list.length>2)
 $('seats').replaceChildren(...list.map((q,i)=>seatRow(q,i,guest)))
 $('addMan').disabled=$('addBot').disabled=seats.length>3
 const m=guest?lobby?.mode||'mix':mode
 $('modeText').textContent=modes[m][1]
 chips('modes',Object.entries(modes).filter(m=>m[0]!=='saga').map(([k,v])=>[k,v[0]]),mode,v=>{mode=v;store.set('style',v)})
 chips('goals',[[1,'1'],[3,'3'],[5,'5'],[8,'8'],[12,'12']],goal,v=>{goal=v;store.set('goal',v)})
 $('goalBox').hidden=mode==='coop'||mode==='lab'
 $('options').hidden=guest||mode==='saga'
 if(mode==='saga'&&seats.length>2&&!guest)seats.length=2
 $('addMan').disabled=$('addBot').disabled=seats.length>(mode==='saga'?1:3)
 $('start').disabled=!['coop','lab','saga'].includes(mode)&&seats.length<2
 $('start').textContent=$('start').disabled?'Czekamy na drugiego gracza':'Start'
 $('rules').hidden=guest||mode==='saga'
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
function face(i,hat){const c=document.createElement('canvas');c.width=c.height=150;c.setAttribute('aria-hidden','true');Stage.bust(c,colors[i],hat,i===0?roads[0].wear[3]:0);return c}
const tempers=['Równy we wszystkim','Ciężki, rzuca najmocniej','Najszybszy, trzy skoki','Sięga najdalej','Furia szybciej, życia mniej','Parada, która leczy']
function lookButton(q,i,locked){
 const b=document.createElement('button'),f=Gear.fighters[q.fighter||0]
 b.className='look';b.append(face(i,f.hat),f.name);b.disabled=!!locked;b.setAttribute('aria-label',`Wojownik gracza ${i+1}: ${f.name}`)
 b.onclick=()=>choose(i,'lobby')
 return b
}
const temperMoves=[['scarf','hook'],['hammer','grab'],['spin','flash'],['jab2','sweep'],['fury','upper'],['axe','body']]
// The fighter picker serves a seat in the lobby, a guest in a room and the tournament.
function choose(i,back){
 const guest=role==='guest',now=guest?lobby.seats[i].fighter:back==='tour'?look():seats[i].fighter
 pickFor=i;came=back;living=[]
 $('fighters').replaceChildren(...Gear.fighters.map((f,n)=>{
  const b=document.createElement('button'),t=document.createElement('b'),d=document.createElement('i')
  b.className='fighter';b.toggleAttribute('data-hold',n===(now||0));b.setAttribute('aria-pressed',n===(now||0));t.textContent=f.name;d.textContent=tempers[n];b.title=f.text;b.append(body({col:colors[i],hat:f.hat,id:n,mood:n===(now||0)?'win':'guard',acts:temperMoves[n],size:n===1?1.1:n===2?.94:1}),t,d)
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
  x.textContent='×';x.setAttribute('aria-label','Usuń gracza '+(i+1))
  x.onclick=()=>{seats.splice(i,1);q.link?.send({k:'bye'});q.link?.drop();renderLobby()}
  row.append(x)
 }
 return row
}
$('addMan').onclick=()=>{
 const free=['kb1','kb2','pad0','pad1','pad2','pad3'].find(d=>!seats.some(q=>q.dev===d))
 seats.push({name:'Gracz '+(seats.length+1),dev:free});renderLobby()
}
$('addBot').onclick=()=>{seats.push({name:Lang.t(['Śrubka','Puszka','Blaszak'][seats.length%3]),dev:'bot1',fighter:Math.random()*6|0});renderLobby()}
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
 climb=-1;quick=yard=false;Solo.stop()
 if(role==='guest')history.replaceState(null,'',location.pathname+location.search)
 BrawlNet.close();room='';role='';s=null;lobby=null;paused=false;rejoin=0;seats=[];front=null;shift.clear()
 signature='';BrawlView.reset();BrawlSound.tune(false);BrawlSound.quiet();SagaMusic.stop()
 $('error').textContent=error;note('');if(tale&&!error)openWorld();else show('home')
}

// ---- Match on the host
$('start').onclick=begin
function begin(){
 BrawlSound.unlock()
 if(mode==='lab'&&seats.length<2)seats.push({name:'Manekin',dev:'bot3'})
 const kept=mode==='saga'?savedWorld():null
 s=Brawl.create({world:kept?.world,grade:store.get('grade','normal'),arena:climb>=0?Solo.rivals[climb].arena:Solo.on()?Solo.roof:yard?Solo.yard:quick?-1:field,roster:seats.map((q,i)=>({name:q.name,fighter:q.fighter,wear:q.dev==='net'?q.wear:roadOf(i)>=0?roads[roadOf(i)].wear:[0,0,0,0],cards:kept?.cards?.[i]||kept?.cards?.[0],bot:q.dev.startsWith('bot'),level:+q.dev[3]||0})),mode,goal:climb>=0?Solo.rivals[climb].goal:quick?2:goal,seed:crypto.getRandomValues(new Uint32Array(1))[0]})
 Pads.claim(seats.map(q=>q.dev))
 minds={};paused=false;counted=false;signature=''
 for(const q of seats){q.queue=[];q.now={b:0,a:null};q.ack=0;q.last=0}
 me=Math.max(0,seats.length===1||room?0:-1)
 if(!room&&seats.filter(human).length>1)me=-1
 BrawlSound.cast(s.saga?[]:s.roster.map(r=>r.fighter||0))
 // The words under the buttons go away once the hand knows them.
 const begun=store.get('begun',0)+1;if(begun<9)store.set('begun',begun);document.body.classList.toggle('known',begun>6)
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
  else out[i]=evenly(q,Pads.read(q.dev,cam))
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
// Online the host's own buttons wait as long as the guest's buttons travel, so neither side is first. The story has no sides.
// What the host sees is then foreseen exactly like at the guest's: the own body answers at once, the rival is guessed for the same few ticks.
let held=0
function evenly(q,now){
 if(!room||mode==='saga'||s.phase!=='fight'){q.line=[];q.was=now.b;return now}
 const old=Even.pass(q.line??=[],held,now)||{b:q.was||0,a:now.a}
 if(now.b&Even.ACTS&~(q.press||0))hurry=true
 q.press=now.b;q.was=old.b;return old
}
const measure=()=>{held=Even.wait(held,seats.filter(q=>q.link&&!q.gone&&q.loop!==undefined).map(q=>q.loop))}
let front=null
const shown=()=>front||s
function foresee(){
 const own=seats.findIndex(q=>q.line?.length&&!q.link)
 if(role!=='host'||own<0||!room||mode==='saga'||s.phase!=='fight'||paused){if(front){front=null;shift.clear()}return}
 const line=seats[own].line,last=line.at(-1),was=front?.round===s.round&&front.map===s.map?front:null
 // Where the last guess would be by now, to spread the difference instead of showing it as a jump.
 if(was&&was.phase==='fight')Brawl.step(was,{[own]:last})
 const next=Brawl.unpack(JSON.parse(Brawl.pack(s)));next.echo=1
 line.forEach((inp,k)=>{if(next.phase!=='fight')return;const all={[own]:inp};seats.forEach((q,i)=>{const w=q.link&&q.queue[k];if(w)all[i]={b:w[1],a:w[2]}});Brawl.step(next,all)})
 if(was)drift(new Map(was.players.map(p=>[p.id,[p.x,p.y]])),next.players)
 front=next;soften(own)
}
// The difference between the old guess and the new one, kept per body and worn off over a few ticks.
function drift(before,players){
 for(const p of players){
  const old=before?.get(p.id),had=shift.get(p.id)||[0,0],dx=old?old[0]+had[0]-p.x:0,dy=old?old[1]+had[1]-p.y:0
  shift.set(p.id,Math.hypot(dx,dy)<300?[dx,dy]:[0,0])
 }
}
// The own body answers at once; the rival's surprise is spread over a few more ticks, so a turn never looks like a jump.
function soften(own){for(const [id,o] of shift){const far=Math.hypot(...o),k=id===own?.8:Math.max(.87,1-8/(far||1));shift.set(id,[o[0]*k,o[1]*k])}}
// One guest input per tick. When they pile up, take two and keep every press. A reserve nobody needed for a second is only delay.
function nextNet(q){
 q.spare=Math.min(q.spare??9,q.queue.length)
 if(count%60===0){q.trim=q.spare>0;q.spare=9}
 const n=q.queue.length>4||q.trim&&q.queue.length>1?2:1;q.trim=false
 let b=0,used=0
 for(let i=0;i<n&&q.queue.length;i++){
  const [id,bits,a]=q.queue.shift()
  b|=bits;q.now={b:bits,a};q.ack=id;used++
 }
 return used>1?{b,a:q.now.a}:q.now
}
// Where the picture only plays, any button that stays down makes it play faster.
let eager=0
function hurried(keys){
 const g=s.saga;if(!g?.still||s.phase!=='fight'||g.time<90){eager=0;return false}
 eager=seats.some((q,i)=>keys[i]?.b)?Math.min(60,eager+2):Math.max(0,eager-1);return eager>20
}
function hostTick(){
 if(paused||!s||s.phase==='fight'&&Replay.on())return // The game waits while its best moment plays.
 if(count%30===0)measure()
 const keys=inputs()
 Brawl.step(s,keys)
 BrawlView.consume(s,heard)
 if(hurried(keys))for(let i=0;i<2&&s.saga.still;i++){Brawl.step(s,inputs());BrawlView.consume(s,heard)}
 if(Solo.on()&&s.phase==='fight'&&Solo.tick(s))finishSchool()
 if(yard&&s?.phase==='fight')runTick()
}
function guestSays(l,m){
 const q=seats.find(x=>x.link===l)
 if(m.k==='hi')return welcome(l,m)
 if(!q)return
 const i=seats.indexOf(q)
 if(m.k==='i'&&Array.isArray(m.l)&&s){if(Number.isInteger(m.n)&&sentAt[m.n%256]!==undefined)q.loop=Even.learn(q.loop,count-sentAt[m.n%256]+q.queue.length);takeInputs(q,m.l)}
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
 l.send({k:'lobby',n:serial,o:++told,you:seats.findIndex(q=>q.link===l),mode,goal,live:!!s,seats:seats.map(q=>({name:q.name,dev:q.dev,fighter:q.fighter||0}))})
}
const tellAll=()=>BrawlNet.links().forEach(tellLobby)
function snapshot(){
 if(role!=='host'||!s)return
 const links=seats.filter(q=>q.link&&!q.link.busy())
 if(!links.length)return
 const body=Brawl.pack(s),ahead=JSON.stringify(seats.map(q=>q.line?.length&&!q.link?q.line.map(k=>k.b):0));serial++;sentAt[serial%256]=count
 for(const q of links)q.link.send(`{"k":"s","n":${serial},"ack":${q.ack},"p":${paused},"w":${JSON.stringify(pauseText)},"h":${ahead},"s":${body}}`)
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
  open(l){role='guest';newest=news=0;seq=0;pending=[];l.send({k:'hi',name:store.get('name',heroes[1]),fighter:look(),wear:roads[0].wear,key})},
  data:hostSays,
  lost(){if(role==='guest'){rejoin=performance.now()+60000;note('Połączenie zerwane. Wracam do pokoju…',0);joinRoom()}},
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
  // The channel keeps no order: old news about the room must not end a match that has begun, nor an old picture bring one back.
  if(m.o<=news||!m.live&&m.n<newest)return
  news=m.o;newest=Math.max(newest,m.n);if(rejoin){rejoin=0;note('')}
  history.replaceState(null,'','#'+code)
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
 ahead=Array.isArray(m.h)?m.h:[];due=0
 if(!paused)for(const [,b,a] of pending)predict({b,a})
 drift(same?before:null,s.players)
}
// Stops short of deciding a round. Only the host does that.
function predict(input){
 s.echo=1
 if(s.phase!=='fight')return
 const all={[me]:input}
 ahead.forEach((h,i)=>{const pad=s.pads[i];if(h&&h[due]!==undefined&&pad&&i!==me)all[i]={b:h[due],a:pad.a}})
 due++;Brawl.step(s,all)
}
function guestTick(){
 if(!s)return
 const now=paused||screen?{b:0,a:null}:Pads.read('me',m=>aimAt(m,s,me))
 const inp=s.phase==='cards'||s.phase==='end'?Pads.read('me',()=>0):now
 pending.push([++seq,inp.b,inp.a])
 if(pending.length>60)pending.shift()
 BrawlNet.links()[0]?.send({k:'i',l:pending.slice(-4),n:newest})
 if(!paused)predict(inp)
 soften(me)
}
function smooth(state){
 if(role!=='guest'&&!front)return state
 return {...state,players:state.players.map(p=>{const o=shift.get(p.id);return o&&(Math.abs(o[0])>.3||Math.abs(o[1])>.3)?{...p,x:p.x+o[0],y:p.y+o[1]}:p})}
}

// ---- Screens that follow the match state
let pauseText=''
// Keys stay on screen until the first real fight has started; training keeps the moves in view.
const legend={kb1:'WASD ruch · F atak · G mocny · H unik · R szarfa',kb2:'Strzałki ruch · K atak · L mocny · ; unik · O szarfa',me:'A D ruch · Spacja skok · J atak · K mocny · L unik · E szarfa',pad:'A skok · X atak · Y mocny · B unik · RB szarfa'}
// The yard shows one hint at a time and drops it once the body has done it.
const flights=[['hook','Skocz w stronę obręczy i trzymaj szarfę: sama ją złapie'],['letgo','Puść, gdy lecisz w górę'],['vault','Skok w powietrzu przy manekinie: odbicie w dowolną stronę'],['loop','Na linie pchaj w stronę, w którą lecisz, aż zrobisz pętlę'],['pane','Z rozpędu przelecisz przez szybę']]
let flown=0
const
 drills=['A A A','A A M obrotówka','A M A podbródkowy','A M M topór','M wybicie → Unik → A → M meteor','Dół+M → M salto']
function hints(){
 teach()
 const lab=s.mode==='lab'&&!Solo.on(),on=!screen&&(lab||!coarse&&s.round===1&&s.phase!=='talk'&&(!s.saga||s.world.at==='ch1')&&(s.phase==='intro'||s.time<420)&&!Replay.on()&&!s.players.some(p=>p.boss)),box=$('keys'),sig=on&&s.mode+s.round+yard+flown+(yard?tricksDone().length+'.'+Course.on()+!!result:'')
 box.hidden=!on
 if(!on||hints.sig===sig)return
 hints.sig=sig;box.className=yard?'one':lab?'tips':''
 const rows=lab?(yard?Course.on()||result?[]:flown<flights.length?[flights[flown][1]]:nextTrick():drills).map(t=>[t]):role==='guest'?[[legend.me,me]]:seats.map((q,i)=>[legend[q.dev]||q.dev.startsWith('pad')&&legend.pad,i]).filter(r=>r[0])
 box.replaceChildren(...rows.map(([t,i])=>{
  const e=document.createElement('span'),b=document.createElement('b')
  if(i>=0){b.style.setProperty('--c',colors[i]);b.textContent=(s.saga?i?'2':Saga.look(s,'ja').name:s.roster[i].name)+': ';e.append(b)}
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
// ---- Own places for the buttons, per layout and per way of holding the phone. Kept in layout units, so size changes keep them.
const spots=()=>store.get('spots',{}),spotKey=()=>[store.get('plan',0),innerWidth<=560?'tall':'wide'].join(' ')
const buttonsOf=()=>[...document.querySelectorAll('#acts button')]
function putButtons(){
 const own=spots()[spotKey()]||{},t=$('touch').style;t.removeProperty('--w');t.removeProperty('--h')
 for(const b of buttonsOf()){const q=own[b.dataset.b];for(const [k,i] of [['--x',0],['--y',1]])q?b.style.setProperty(k,q[i]):b.style.removeProperty(k)}
 if(!Object.keys(own).length)return null
 // The zone of the right thumb grows with what lies in it; the stick gets the rest, never less than a third.
 const far=(k)=>Math.max(...buttonsOf().filter(b=>getComputedStyle(b).visibility!=='hidden').map(b=>parseFloat(getComputedStyle(b).getPropertyValue(k))+parseFloat(getComputedStyle(b).getPropertyValue('--d'))))
 const w=far('--x'),h=far('--y');t.setProperty('--w',w);t.setProperty('--h',h);return {w,h}
}
// Dragging: a button follows the finger, stays on its half of the screen and never covers another one.
function dragButton(b,e){
 const k=parseFloat($('touch').style.getPropertyValue('--k'))||1,css=getComputedStyle(b),from=['--x','--y'].map(q=>parseFloat(css.getPropertyValue(q))),d=parseFloat(css.getPropertyValue('--d')),left=$('touch').classList.contains('lefty')
 const x0=e.clientX,y0=e.clientY,most=[innerWidth*(innerWidth<=560?.94:.6)/k-d,innerHeight*.72/k-d];b.classList.add('on')
 const fit=(v,i)=>Math.round(Math.max(0,Math.min(most[i],v)))
 const move=q=>{b.style.setProperty('--x',fit(from[0]+(left?1:-1)*(q.clientX-x0)/k,0));b.style.setProperty('--y',fit(from[1]-(q.clientY-y0)/k,1))}
 const drop=()=>{
  removeEventListener('pointermove',move);removeEventListener('pointerup',drop);removeEventListener('pointercancel',drop);b.classList.remove('on')
  const mid=q=>{const r=q.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width/2]},[x,y,r]=mid(b)
  if(buttonsOf().some(q=>q!==b&&q.offsetWidth&&getComputedStyle(q).visibility!=='hidden'&&(([X,Y,R])=>Math.hypot(X-x,Y-y)<R+r)(mid(q)))){b.style.setProperty('--x',from[0]);b.style.setProperty('--y',from[1]);return}
  const all=spots(),own=all[spotKey()]??={};for(const q of buttonsOf()){const c=getComputedStyle(q);own[q.dataset.b]=['--x','--y'].map(k=>parseFloat(c.getPropertyValue(k)))}store.set('spots',all)
 }
 addEventListener('pointermove',move);addEventListener('pointerup',drop);addEventListener('pointercancel',drop)
}
function arrange(on){
 Pads.freeze(on);$('arrange').hidden=!on;$('touch').classList.toggle('edit',on);$('settings').hidden=on;$('touch').hidden=!on
 if(on){$('furyBtn').classList.remove('low');$('touch').classList.remove('ghost','rest')}else{resizeButtons();show('settings')}
}
$('spread').onclick=()=>arrange(true)
$('spreadDone').onclick=()=>arrange(false)
$('spreadReset').onclick=()=>{const all=spots();delete all[spotKey()];store.set('spots',all);resizeButtons()}
$('acts').addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(b&&$('touch').classList.contains('edit')){e.preventDefault();dragButton(b,e)}})
// The island and the round corners, as the browser reports them.
function margins(){
 const p=el('i');p.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)';document.body.append(p)
 const c=getComputedStyle(p),n=k=>parseFloat(c[k])||0;BrawlView.setSafe({l:n('paddingLeft'),r:n('paddingRight'),t:n('paddingTop')});p.remove()
}
const wideSide=k=>innerWidth<=560?0:246*k
function resizeButtons(step=0){
 const i=(store.get('size',0)+step)%sizes.length
 const k=sizes[i][1]*Math.min(1,innerHeight/360,innerWidth/(innerWidth<=560?390:740)),tall=innerWidth<=560,plan=plans[store.get('plan',0)][1]
 store.set('size',i);$('touch').style.setProperty('--k',k);document.body.style.setProperty('--taken',(tall||plan==='lefty'?0:wideSide(k))+'px');layButtons();const own=putButtons();margins();const inset=parseFloat(getComputedStyle($('acts')).getPropertyValue('width'))||0,wide=own?.w??(plan==='simple'?184:tall?212:246)
 if(own&&!tall&&plan!=='lefty')document.body.style.setProperty('--taken',own.w*k+'px')
 BrawlView.setButtons({w:Math.max(wide*k+12,inset),h:(own?.h??(tall?300:206))*k+10,tall,left:plan==='lefty'});$('size').textContent='Przyciski: '+sizes[i][0];$('size').hidden=$('spread').hidden=!coarse
}
$('size').onclick=()=>resizeButtons(1)
$('plan').onclick=()=>{layButtons(1);resizeButtons()}
addEventListener('resize',()=>resizeButtons())
resizeButtons()
// Story answers from a click: -2 turns the page, -3 skips the scene, anything else picks a line of the menu.
function answer(n){
 if(role==='guest')return BrawlNet.links()[0]?.send({k:'saga',n})
 if(n&&typeof n==='object')return roadTo(n)
 if(n===-2||n===-3)Saga.next(s,n===-3)
 else if(Number.isInteger(n))Saga.choose(s,n)
}
// A place chosen in the journal. Only the host leads the way.
function roadTo(q){
 if(!s?.saga||role==='guest')return
 const ok=q.home?Saga.home(s):q.visit?Saga.visit(s,q.visit):Saga.rewind(s,q.rewind)
 if(ok){s.phase='fight';keep();setPause(false)}
}
function keep(){
 if(role!=='host'||!s?.saga)return
 const now={v:3,world:s.world,cards:s.roster.map(r=>r.cards)}
 if(!Saga.sound(now))return
 store.set('world',now)
 // A second copy, one place older, in case the first ever gets damaged.
 if(keep.at!==s.world.at){keep.at=s.world.at;store.set('world.spare',now)}
}
function savedWorld(){
 // A save of the campaign that used to be here stays where it was put, under its own name.
 const old=store.get('world',null);if(Saga.older(old)){store.set('world.old',old);store.set('world',null);store.set('world.spare',null)}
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
 if(Solo.at()>=0||quick||yard)return goHome()
 // Alone in the open world there is no lobby to go back to.
 if(mode==='saga'&&seats.length<2){keep();return goHome()}
 if(mode==='saga')keep()
 s=null;paused=false;signature='';BrawlView.reset()
 seats=seats.filter(q=>!q.gone);tellAll();show('lobby');renderLobby()
}
addEventListener('keydown',e=>{
 if(e.code==='Backspace'&&yard&&!screen&&!e.repeat){e.preventDefault();return runAgain()}
 if((e.code==='Escape'||e.code==='KeyP')&&s&&['','pause'].includes(screen)&&!e.repeat)askPause(!paused)
})
let startHeld=false,frameNo=0
function padPause(){
 const down=Pads.pads().some(p=>p.buttons[9]?.pressed)
 if(down&&!startHeld&&s&&['','pause'].includes(screen))askPause(!paused)
 startHeld=down
}
// Sending the invitation means leaving the game for a moment. Coming back must not cost the room, and a phone must not fall asleep while somebody waits.
let awake=null
async function stayAwake(){
 const want=!document.hidden&&!!(s||room);if(!want){awake?.release?.();awake=null;return}
 if(!awake||awake.released)try{awake=await navigator.wakeLock?.request('screen')}catch{awake=null}
}
setInterval(stayAwake,5000)
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;stayAwake();BrawlNet.wake();if(rejoin)rejoin=performance.now()+60000})
document.addEventListener('visibilitychange',()=>{if(document.hidden)BrawlSound.tune(false);else if(s&&!s.saga)BrawlSound.tune(true)
 if(document.hidden&&s&&!paused&&s.phase!=='end')askPause(true)})
function sync(){
 if(!s)return
 hints();if(s.saga)SagaUi.sync(s,screen,role==='guest'?me:0,coarse)
 if(coarse&&!s.saga&&!screen)$('touch').hidden=Replay.on()||s.phase==='intro'&&s.round===1
 const full=Math.min(100,Brawl.get(s,me<0?0:me)?.rage||0)|0
 const take=coarse&&!screen&&s.phase==='fight'&&count%3===0?Brawl.offers(s,Brawl.get(s,me))?.k||'':null
 if(take!==null&&take!==taking){taking=take;const b=document.querySelector('[data-b=THROW]');b.classList.toggle('ready',!!take);b.querySelector('span').textContent=Lang.t(take==='ring'?'CHWYĆ':take==='catch'?'ŁAP':'SZARFA')}
 // While somebody is being beaten, the button that ends it is the one that lights up.
 if(coarse&&!screen&&!Solo.on()){const out=s.phase==='fight'?Brawl.escape(Brawl.get(s,me)):0;for(const [k,b] of [['JUMP',Brawl.bits.JUMP],['FURY',Brawl.bits.FURY]])document.querySelector(`[data-b=${k}]`).classList.toggle('out',out===b)}
 $('furyBtn').classList.toggle('low',full<100);$('furyBtn').style.setProperty('--full',full+'%')
 if(coarse&&s.saga)$('touch').classList.toggle('rest',!!s.saga.still&&!s.saga.veil&&s.phase==='fight')
 if(coarse&&!screen&&frameNo++%6===0){const box=$('acts').getBoundingClientRect();if(box.width)$('touch').classList.toggle('ghost',s.phase==='outro'||BrawlView.covered(s,box));$('menuBtn').style.opacity=s.phase==='outro'?0:''}
 const page=Replay.on()?'':paused?'pause':s.phase==='cards'&&s.picks.length?'cards':s.phase==='end'&&s.wait<=0?'end':''
 const sig=[page,s.round,pauseText,...s.picks.map(q=>[q.at,q.done,q.age>44]),...s.ready,s.ask,Replay.on()].join()
 if(screen==='settings'||sig===signature)return
 signature=sig
 if(screen!==page)show(page)
 if(page==='cards')renderCards()
 if(page==='end')renderEnd()
 if(page==='pause'){
  openGuide(s.saga?'journal':'scarf')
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
 $('cardsHint').textContent=own?(coarse?'':'Lewo / prawo i ATAK. ')+(s.mode==='saga'?'Karta zostaje na zawsze.':'Karta zostaje do końca meczu.'):s.picks.every(q=>q.done>=0)?'Zaraz gramy…':'Wygrany patrzy i się boi.'
}
// What a card touches: fist, boot, legs, shield, scarf or fire.
const cardSigns=['GUARD','JUMP','FURY','JUMP','JUMP','HEAVY','THROW','HIT','FURY','THROW','HIT','FURY','THROW','GUARD','GUARD','GUARD','HIT','JUMP','JUMP','HEAVY','HIT','HIT','FURY','THROW']
function cardButton(q,n,i){
 const b=document.createElement('button'),c=Gear.cards[n]
 b.className='card'+(q.at===i?' at':'')+(q.done>=0&&q.done!==i?' gone':'')
 b.disabled=!mine(q.id)||q.done>=0
 b.innerHTML=Look.sign(cardSigns[n]||'HIT','').replace('<span></span>','');b.append(el('b',c.name),el('i',c.text))
 b.onclick=()=>{
  if(role==='guest')BrawlNet.links()[0]?.send({k:'card',n:i,r:s.round})
  else Brawl.card(s,q.id,i)
 }
 return b
}
function countEvening(champ){
 let ev=store.get('evening',null)
 if(!ev||Date.now()-ev.at>12*36e5)ev={wins:{}}
 if(!counted&&champ){ev.wins[champ.name]=(ev.wins[champ.name]||0)+1;ev.at=Date.now();store.set('evening',ev)}
 return Object.entries(ev.wins).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([n,v])=>n+': '+v).join(', ')
}
// Who stands in the last picture. The winner fills it; alone against a rival you see yourself getting up.
function castEnd(champ){
 const one=(r,mood,f)=>({col:colors[r.id],hat:Gear.fighters[r.fighter||0].hat,mood,f,suit:r.wear?.[3]||0}),own=s.roster.filter(r=>roadOf(r.id)>=0)
 if(s.ending)return hero()
 if(s.saga)return hero()
 if(!champ)return {cast:'end',who:[one(s.roster[0],'kneel',1)],tie:0}
 const foe=[...s.roster].filter(r=>r!==champ).sort((a,b)=>b.wins-a.wins)[0],lost=own.length===1&&own[0]!==champ?own[0]:null
 const who=lost?[one(lost,'kneel',1),one(champ,'win',-1)]:[one(champ,'win',1),...foe&&s.roster.length===2?[one(foe,'kneel',-1)]:[]]
 return {cast:'end',who,tie:who.findIndex(q=>q.col===colors[0])}
}
function renderEnd(){
 const first=!counted&&!s.saga
 if(first){if(quick)adapt(s.roster[0].wins>s.roster[1].wins);settle();showRecord()}
 if($('clip'))$('clip').hidden=!!s.saga||!Clip.able()
 const coop=s.mode==='coop',champ=coop?null:[...s.roster].sort((a,b)=>b.wins-a.wins)[0],tale=s.ending&&{title:'',text:''}
 renderGains();renderAsk();renderLesson(champ);if(first||!endCast||renderEnd.of!==s.round+'.'+s.ending){renderEnd.of=s.round+'.'+s.ending;endCast=castEnd(champ)}
 if(first)unwrap(gains.filter(q=>q.i===0).flatMap(q=>q.news))
 $('again').hidden=!!tale;$('nextRival').hidden=true;$('remark').textContent=remark
 if(climb>=0){renderClimb();counted=true}
 else if(tale){
  boast('kampania');const words=SagaView.credits?.(s)||['','',''];$('endTitle').textContent=words[0];$('endText').textContent=words[1];$('remark').textContent=words[2]
 }else if(coop){
  counted=true
  const best=store.get('wave',0),now=s.wave
  if(now>best)store.set('wave',now)
  $('endTitle').textContent='Padliście na fali '+now
  $('endText').textContent=now>best?'Nowy rekord!':'Rekord: fala '+Math.max(best,now)
 }else{
  $('endTitle').textContent=champ.name+' wygrywa'
  const evening=countEvening(champ),two=s.roster.length===2;counted=true
  $('endText').textContent=two?`Rundy ${s.roster[0].wins} : ${s.roster[1].wins}`:'Dziś wieczorem: '+evening
 }
 const ready=role==='guest'?s.ready.includes(me):seats.every((q,i)=>!human(q)||s.ready.includes(i))
 $('again').textContent=ready?'Czekamy na drugiego…':climb>=0?'Jeszcze raz':'Rewanż';$('again').disabled=ready;$('end').classList.toggle('hungry',!!lesson&&!ready)
 if(lesson&&!ready&&climb<0)$('again').textContent='Jeszcze raz'
 $('toLobby').textContent=role==='guest'?'Wyjdź z pokoju':tale?'Do menu':climb>=0?'Drabinka':quick?'Do menu':'Zmień ustawienia'
}
// What the own hands do is felt too, by weight: a tap, a thump, and a double knock for the perfect answer.
const knocks={hit:e=>e.w>2?34:e.w>1?20:8,slip:()=>[10,40,10],parry:()=>[14,30,14],counter:()=>[45,30,20],snag:()=>12,finish:()=>[60,30,60]}
function touchBack(e){
 const by=e.t==='hit'?e.b:e.a,i=role==='guest'?me:seats.findIndex(q=>q.dev==='me')
 if(knocks[e.t]&&by===i&&i>=0)Pads.buzz(knocks[e.t](e))
}
function heard(e){
 if(e.t==='save')return keep()
 if(e.t==='card'&&s?.saga)setTimeout(keep,900)
 BrawlSound.event(e);if(s?.saga)SagaSound.play(e,s);Solo.saw(e);if(yard&&e.a===0&&e.t===flights[flown]?.[0])store.set('flown',++flown);if(yard)caper(Course.saw(e,tricksDone()));witness(e)
 touchBack(e)
 if(e.t!=='hit'&&e.t!=='ko')return
 if(role==='guest'){if(e.a===me){Pads.rumble('me',e.t==='ko'?1:.5);Pads.buzz(e.t==='ko'?60:e.big?30:10)}}
 else if(seats[e.a]&&human(seats[e.a])){Pads.rumble(seats[e.a].dev,e.t==='ko'?1:.5);if(seats[e.a].dev==='me')Pads.buzz(e.t==='ko'?60:e.big?30:10)}
}
const motion=()=>{const m=store.get('motion',{});return {sway:[0,.5,1].includes(m.sway)?m.sway:1,dive:m.dive===0?0:1}}
function labels(){
 $('sound').textContent='Dźwięk: '+(BrawlSound.isOn()?'wł.':'wył.');$('blood').textContent='Krew: '+(blood?'wł.':'wył.');$('calm').textContent='Błyski: '+(BrawlView.isCalm()?'wył.':'wł.')
 const m=motion();$('sway').textContent='Wstrząsy: '+['brak','łagodne','pełne'][m.sway*2];$('dive').textContent='Kamera: '+(m.dive?'żywa':'spokojna');$('sway').hidden=$('dive').hidden=BrawlView.isCalm();BrawlView.setMotion(m)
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
$('sway').onclick=()=>{const m=motion();store.set('motion',{...m,sway:(m.sway*2+2)%3/2});labels()}
$('dive').onclick=()=>{const m=motion();store.set('motion',{...m,dive:1-m.dive});labels()}
$('blood').onclick=()=>{blood=!blood;try{localStorage.rushRed=blood?'on':'off'}catch{};labels()}
// The pause shows moves instead of describing them. Scarf first, the rest on request.
const pressed={H:'HIT',V:'HEAVY',J:'JUMP',G:'GUARD',S:'THROW',F:'FURY'},arrows={'>':0,'^':-90,v:90}
const letters={me:{H:'J',V:'K',J:'Spacja',G:'L',S:'E',F:'U'},kb1:{H:'F',V:'G',J:'W',G:'H',S:'R',F:'F+G'},kb2:{H:'K',V:'L',J:'↑',G:';',S:'O',F:'K+L'},pad:{H:'X',V:'Y',J:'A',G:'B',S:'RB',F:'LB'}}
function keyRow(code){
 const row=el('div',undefined,'keys'),dev=role==='guest'?'me':seats[0]?.dev||'me',names=dev.startsWith('pad')||dev==='me'&&Pads.pads().length?letters.pad:letters[dev]
 for(const q of code){
  if(q==='*'){row.lastChild.classList.add('wait');continue}
  const e=el('span');e.innerHTML=q in arrows?Logo.sign('right',arrows[q]):Look.sign(pressed[q],'').replace('<span></span>','');if(names&&!coarse&&pressed[q])e.append(names[q]);row.append(e)
 }
 return row
}
function openGuide(tab){
 const list=[...s?.saga?[['journal','Dziennik']]:[],['scarf','Najważniejsze'],['all','Wszystkie ruchy']],story=tab==='journal'
 $('tabs').replaceChildren(...list.map(([k,t])=>{const b=el('button',t);if(k==='all')b.id='allMoves';b.classList.toggle('on',k===tab);b.setAttribute('aria-pressed',k===tab);b.onclick=()=>openGuide(k);return b}))
 $('journal').hidden=!story;$('moves').hidden=story;living=[];if(story){SagaUi.journal(s,role!=='guest');return void $('moves').replaceChildren()}
 $('moves').replaceChildren(...[...Stage.order,...tab==='all'?Stage.rest:[]].map(k=>{
  const [name,code]=Stage.moves[k],d=el('div',undefined,'move'),c=el('canvas');c.setAttribute('aria-hidden','true');living.push({c,...Stage.demo(c,k)});d.append(c,el('b',name),keyRow(code));return d
 }))
 $('moves').parentNode.scrollTop=0
}

// ---- Loop
let last=performance.now(),acc=0,count=0,filmed=false,painted=-1,posed=-1
for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{if(Replay.skip()){Clip.cut();signature=''}},true)
function tick(){
 count++
 if(!s){
  SagaMusic.menu(ended?'menu2':'menu',BrawlSound.isOn()&&document.hasFocus()&&!!navigator.userActivation?.hasBeenActive)
  return
 }
 if(s.saga)SagaMusic.tick(s,BrawlSound.isOn()&&!paused)
 if(role==='guest')guestTick()
 else{
  hostTick()
  if(!s)return // The last lesson ends the match from inside.
  // A blow just pressed is told at once, not with the next picture.
  if(hurry||count%(s.phase==='fight'&&!paused?2:6)===0)snapshot()
  hurry=false
 }
 Pads.flush()
 judge()
 if(Replay.on())return void(Replay.tick(e=>BrawlSound.event(e))||(signature=''))
 foresee()
 if(!paused)BrawlView.update(smooth(shown()))
 if(paused)BrawlSound.quiet();else BrawlSound.frame(s,role==='guest'?me:0,BrawlView.cam().x,BrawlView.ground(s))
 if(!paused&&!s.saga&&s.mode!=='lab')Replay.record(s)
 if(!paused&&role!=='guest'&&Moments.watch(s)&&s.phase==='fight')BrawlSound.event({t:'grow'})
 if(s.phase==='end'&&!s.saga&&!filmed){filmed=true;Replay.start()}
 if(s.phase!=='end')filmed=false
}
let taking=''
// A broken scene must not freeze the whole game: the story goes back to its last checkpoint.
let mishaps=0
function guard(f){
 try{f()}catch(e){
  console.error(e);if(!s?.saga||role==='guest'||++mishaps>5)return
  try{s.saga.veil=null;s.phase='fight';Saga.t(s).fail()}catch(x){console.error(x)}
 }
}
function loop(now){
 requestAnimationFrame(loop)
 acc+=Math.min(100,now-last);last=now
 padPause()
 while(acc>=TICK){acc-=TICK;guard(tick)}
 sync()
 // A friend on the other side must never wait for a film.
 $('moment').hidden=!(s&&!screen&&!paused&&!BrawlNet.links().length&&Moments.offered()&&!Replay.on()&&s.phase==='fight'&&!s.saga?.still)
 runLabel()
 const film=s&&Replay.on()&&Replay.state();if(film)$('menuBtn').hidden=true;$('film').hidden=!film;Clip.watch()
 const page=screen==='end'||!$('gift').hidden;poster.hidden=!!s&&!page;if(!poster.hidden){if(count>>1!==painted){painted=count>>1;paint()}}else BrawlView.draw(film||smooth(shown()),me,!!film)
 if(count>>1!==posed){posed=count>>1;animateLiving()}
 Silk.pads(s&&!screen?[]:Pads.pads());Silk.frame(count)
}
for(const b of document.querySelectorAll('[data-b]'))b.innerHTML=Look.sign(b.dataset.b,b.textContent)
for(const b of document.querySelectorAll('[data-sign]'))b.insertAdjacentHTML('afterbegin',Logo.sign(b.dataset.sign))
for(const b of document.querySelectorAll('.back'))b.innerHTML=Logo.sign('back')
Silk.init($('silk'),{calm:()=>BrawlView.isCalm(),wind:Title.wind,held:e=>tied(e)?Title.tie():null})
addEventListener('pointerdown',e=>{if(!poster.hidden&&!e.target.closest?.('button,input,select,a,label'))Title.poke(e.clientX,e.clientY)})
Lang.watch();Look.ready();frontLabel();shade()
SagaUi.init(answer,roadTo);BrawlView.init($('scene'),coarse)
if(store.get('calm',null)!==null)BrawlView.setCalm(store.get('calm',false));Pads.setPlaying(()=>!!s&&screen==='')
$('myName').value=store.get('name','')
labels()
function openWorld(){
 const k=savedWorld(),w=k?.world
 $('lede').textContent=''
 $('resumeText').textContent=k?`${Lang.t(Saga.tales[w.at].name)}`:'Pierwszy raz? Nic nie trzeba wiedzieć.'
 $('solo').textContent=k?'Graj dalej':'Zacznij historię';$('wipe').hidden=!k
 $('grades').replaceChildren(...Object.entries(SagaCast.grades).map(([v,g])=>{const b=document.createElement('button');b.textContent=g[0];b.classList.toggle('on',v===store.get('grade','normal'));b.onclick=()=>{store.set('grade',v);openWorld()};return b}))
 show('world')
}
$('solo').onclick=()=>openLobby(false,'solo')
$('duo').onclick=()=>openLobby(false,'duo')
$('duoNet').onclick=()=>openLobby(true,'net')
// A new story starts at once, a saved one opens on the place where it stopped.
// One tap is the story, the first time and every next one. The way to its settings stands below.
$('tale').onclick=()=>openLobby(false,'solo')
$('places').onclick=openWorld
$('pair').onclick=()=>{openWorld();$('duo').focus({focusVisible:true})}
$('versus').onclick=()=>{mode='duel';show('home')}
function frontLabel(){const w=savedWorld()?.world;ended=w?.ends.length||0;$('taleNote').textContent=w?Saga.tales[w.at].name:'';$('places').hidden=!w}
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
$('wipe').onclick=()=>{
 if($('wipe').dataset.sure){store.set('world',null);store.set('world.spare',null);delete $('wipe').dataset.sure;$('wipe').textContent='Zacznij od nowa';return openWorld()}
 $('wipe').dataset.sure=1;$('wipe').textContent='Na pewno? Skasuje zapis'
}
// ---- Tournament
function openTour(){
 const won=store.get('tour',[]),open=won.findIndex(n=>!n)<0?won.length:won.findIndex(n=>!n),sum=won.reduce((a,n)=>a+n,0)
 mode='duel';role='';seats=[];show('tour')
 $('tourText').textContent=open>=Solo.rivals.length?`Turniej wygrany! Gwiazdki: ${sum} z ${Solo.rivals.length*3}.`:`Gwiazdki: ${sum} z ${Solo.rivals.length*3}.`
 living=[]
 $('tourWho').textContent='Twój wojownik: '+Gear.fighters[look()].name
 $('ladder').replaceChildren(...Solo.rivals.map((r,i)=>{
  const b=document.createElement('button'),n=document.createElement('b'),u=document.createElement('u'),shut=i>open
  b.className='rival';b.disabled=shut;b.toggleAttribute('data-hold',i===Math.min(open,Solo.rivals.length-1));n.textContent=shut?'?':r.name
  u.textContent='★'.repeat(won[i]||0);u.append(el('s','★'.repeat(3-(won[i]||0))));b.append(body({col:shut?'#6b7690':colors[1],hat:shut?'':Gear.fighters[r.fighter].hat,id:i,mood:won[i]?'kneel':'guard',f:-1,ghost:shut,acts:i===open?['hook','spin']:null}),n,u);b.title=shut?'':r.say;b.onclick=()=>fightRival(i);return b
 }))
 const next=Solo.rivals[open];if(next)$('tourText').textContent=`${next.name}: „${next.say}”  `+$('tourText').textContent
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
$('moment').addEventListener('click',()=>{const done=()=>{Moments.done();signature=''};if(!Clip.can()||!Clip.start(ok=>{if(ok)note('Akcja zapisana.');done()},true))Moments.play()&&done()})
// After a match the best stretch is worth more than the last blow.
$('clip')?.addEventListener('click',()=>{if(Clip.start(ok=>{if(ok)note('Klip gotowy.')},Moments.has()))signature=''})

// ---- School
function openSchool(){
 climb=-1;role='host';mode='lab';room='';me=0;seats=[{name:clean(store.get('name','')||'Ty'),dev:'me',fighter:0},{name:'Manekin',dev:'bot3',fighter:0}]
 Solo.start();begin();s.drop=1e9
}
const tips={HIT:'J',HEAVY:'K',GUARD:'L',JUMP:'spacja',THROW:'E',FURY:'U'},padKeys={HIT:'X',HEAVY:'Y',GUARD:'B',JUMP:'A',THROW:'RB',FURY:'LB'}
// The button as the player knows it: the drawing under the thumb, a letter or a pad button.
function cap(k){
 const e=document.createElement('kbd')
 if(coarse)e.append(document.querySelector(`[data-b=${k}] svg`).cloneNode(true));else e.textContent=(Pads.pads().length?padKeys:tips)[k]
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
// ---- The run through the yard: the clock, the ghost and the tricks. Everything stays on this device unless a link is sent by hand.
let result=null,rivalRun=null
const tricksDone=()=>store.get('tricks',[]),clock=t=>t.toFixed(2).replace('.',Lang.now==='pl'?',':'.')+' s'
function nextTrick(){const had=tricksDone(),q=Course.tricks.find(q=>!had.includes(q.id));return q?[`Sztuczka ${had.length+1} z ${Course.tricks.length}: ${Lang.t(q.t)}`]:['Wszystkie sztuczki zrobione. Został tylko zegar.']}
function caper(id){
 const had=tricksDone();if(!id||had.includes(id))return
 store.set('tricks',[...had,id]);note('Sztuczka zaliczona: '+Lang.t(Course.tricks.find(q=>q.id===id).t),3600);BrawlSound.event({t:'grow'})
}
function runTick(){
 const r=Course.tick(s.players[0]);if(Course.on())result=null;if(!r)return
 const best=store.get('run',null),foe=Course.foe();result={...r,best:best?.t,foe:foe?.name?foe:null,record:!best||r.t<best.t}
 if(result.record)store.set('run',{t:r.t,log:r.log})
 Course.ended(r,tricksDone()).forEach(caper);BrawlSound.event({t:'grow'});Course.start(rivalRun||store.get('run',null))
}
// The way back takes one press: same yard, first flag, no menu in between.
function runAgain(){const p=s?.players[0];if(!yard||!p)return;Object.assign(p,{x:200,y:599,vx:0,vy:0,act:null,stun:0,f:1,safe:[200,600]});result=null;Course.start(rivalRun||store.get('run',null));BrawlView.reset()}
function runWords(){
 if(result){const m=Course.medal(result.t),d=result.foe?result.t-result.foe.t:0;return [clock(result.t)+(m?' · '+Lang.t(m):''),result.foe?(d<0?`${result.foe.name} zostaje w tyle o ${clock(-d)}`:`${result.foe.name} szybciej o ${clock(d)}`):result.record?'Nowy rekord':`Rekord ${clock(result.best)}`,result.record||d<0?'ahead':'']}
 if(Course.on()){const g=Course.gap();return [clock(Course.time()),g===null?'':(g<0?'−':'+')+clock(Math.abs(g)),g<0?'ahead':'late']}
 const foe=Course.foe(),goal=Course.medals.filter(m=>!(store.get('run',null)?.t<=m[1])).at(-1)
 return [foe?.name?`${foe.name}: ${clock(foe.t)}`:'Od flagi do flagi',foe?.name?'Dogoń ducha':goal?`${Lang.t(goal[0])}: ${clock(goal[1])}`:`Rekord ${clock(foe.t)}`,'']
}
function runLabel(){
 const box=$('run'),on=yard&&!!s&&!screen&&!paused;if(box.hidden===on)box.hidden=!on;if(!on)return
 const [a,b,c]=runWords(),sig=[a,b,c,!!result].join('|');if(runLabel.sig===sig)return;runLabel.sig=sig
 box.children[0].textContent=a;box.children[1].textContent=b;box.children[1].className=c;box.children[2].hidden=!result
}
$('runAgain').onclick=runAgain
$('runSend').onclick=async()=>{
 const best=store.get('run',null);if(!best)return
 const url=location.origin+location.pathname+'#'+Course.pack(best,clean(store.get('name',''))),text=Lang.t(`Mój bieg: ${clock(best.t)}. Dogonisz?`)
 try{if(navigator.share)return await navigator.share({title:'Stick Rush',text,url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);note('Skopiowano link')}catch{note(url,9000)}
}
function boast(name){const news=Road.deed(roads[0],name);if(news.length){keepRoad(0);note('Odblokowane: '+news.join(', '),5000)}}
function finishSchool(){store.set('school',1);BrawlSound.event({t:'grow'});goHome();note('Szkoła ukończona. Czas na Turniej.',4200)}
$('lesson').querySelector('button').onclick=()=>{store.set('school',1);goHome()}
$('schoolBtn').onclick=openSchool
// Nothing to win here: rings, walls, panes and two dummies to push off from.
$('yardBtn').onclick=()=>{
 climb=-1;role='host';mode='lab';room='';me=0;quick=false;yard=true;flown=Math.min(store.get('flown',0),flights.length);Solo.stop()
 seats=[{name:clean(store.get('name','')||'Ty'),dev:'me',fighter:look()},...[1,2,3].map(()=>({name:'Manekin',dev:'bot3',fighter:0}))]
 begin();s.drop=1e9;result=null;Course.start(rivalRun||store.get('run',null))
}
roadLabel()
if(location.search==='?swiat')openWorld()
if(location.search==='?pvp')show('home')
if(location.search==='?turniej')openTour()
if(location.search==='?szkola')openSchool()
// Asks the browser to keep the save when storage runs low.
navigator.storage?.persist?.().catch(()=>{})
const invited=location.hash.slice(1).toUpperCase()
rivalRun=Course.unpack(location.hash);if(rivalRun){rivalRun.name||='Gość';history.replaceState(null,'',location.pathname);$('yardBtn').click()}
if(BrawlNet.valid(invited)){show('home');$('code').value=invited;history.replaceState(null,'',location.pathname);friends(true);$('join').querySelector('button').dataset.hold='';$('error').textContent='Masz zaproszenie. Wpisz imię i kliknij „Dołącz”.'}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})
requestAnimationFrame(loop)
// A finger faster than the network: the press made while the scripts were still coming counts now.
window.booted=true;if(window.early?.isConnected&&!s)setTimeout(()=>window.early.click())
