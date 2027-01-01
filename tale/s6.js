'use strict'
// Side chapter 6. Somebody else keeps watch. A red scarf (g.red) takes whatever falls, always a second before the player.
{
const {sin,cos,abs,min,max,sign,hypot,PI}=Math
const BED=900,HEAP=1070,PIT=[2300,2490],DOOR=2950,CASE=[3560,3710],YARD=[4330,5330],TIP=6470,L=1,R=2,U=4,D=8,JUMP=16,THROW=128
const THINGS=['chair','teapot','accordion','umbrella','drum','pot','goose']
const SLOT=[[0,0],[58,0],[16,-46],[70,-34],[26,-84],[-34,0],[62,-74]]
const iga=t=>t.who('iga'),byId=(t,id)=>t.s.players.find(p=>p.id===id),ease=k=>k*k*(3-2*k)
const lead=(t,x)=>t.all.slice().sort((a,b)=>abs(a.x-x)-abs(b.x-x))[0]
const still=p=>Object.assign(p,{vx:0,act:null,dash:0,guard:0,run:0,chase:-1})
// ---- Whoever sleeps goes where the story puts her: place, height, and how fast the legs believe they go.
function place(p,x,y=600,v=0){p.x=x;p.y=y;p.vx=v;p.vy=0;p.ground=0;p.go=null;p.act=null;p.part={st:'down',a:0};if(v)p.f=sign(v)}
function lie(t,p){place(p,BED+4,574);p.f=1;t.pose(p,'sleep');p.hold='opaska'}
// New skin: one tick far away makes the view build the hero again, in the right colour.
function keep(t){
 const g=t.g,p=t.s.players.find(p=>p.id===0)
 if(g.time===10&&p){g.home=p.x;p.x+=p.x>1200?-330:330}
 if(g.time===11&&p&&g.home!==undefined)p.x=g.home
 // Habits belong to somebody else tonight.
 g.hab0??=JSON.stringify(t.w.hab);if(g.time%30===0)t.w.hab=JSON.parse(g.hab0)
}
// ---- The red scarf. r.id: a thing or a person, r.to: a slot of the heap, a hero's head or a place.
const body=(t,r)=>r.who!==undefined?byId(t,r.who):t.prop(r.id)
function snatch(t,o,q){
 const p=iga(t),dist=hypot(o.x-p.x,o.y-p.y);t.g.red={id:-1,n:0,reach:q.reach||max(7,min(14,dist/70|0)),len:q.len||38,x:p.x,y:p.y-34,fx:o.x,fy:o.y,...q};t.emit('lash',p.x,p.y-40,{a:p.id})
}
function red(t){
 const g=t.g,r=g.red,p=iga(t);if(!r||!p)return
 const o=body(t,r),hx=p.x+p.f*8,hy=p.y-(p.pose==='sleep'?10:36);r.n++
 if(!o){g.red=null;return}
 const lift=r.who!==undefined?34:18
 if(r.n<=r.reach){const k=r.n/r.reach;r.x=hx+(o.x-hx)*k;r.y=hy+(o.y-lift-hy)*k-sin(k*PI)*30
  if(r.n<r.reach)return
  r.fx=o.x;r.fy=o.y;o.on=0;o.silk=0;if(r.count!==0)g.sc=(g.sc||0)+1;t.emit('snag',o.x,o.y-lift,{a:p.id,b:p.id,n:1})
 }
 const to=r.head!==undefined?byId(t,r.head):null,X=to?to.x:r.tx,Y=to?to.y-70-(g.tow||[]).length*30:r.ty,k=min(1,(r.n-r.reach)/r.len),e=ease(k)
 o.x=r.fx+(X-r.fx)*e;o.y=r.fy+(Y-r.fy)*e-sin(k*PI)*(r.up??110);if(r.who===undefined)o.a=(o.a||0)*(1-e)
 else{o.vx=o.vy=0;o.ground=-1;o.act=null;o.stun=0;o.dash=0;o.inv=max(o.inv||0,8);t.pose(o,'flail')}
 r.x=o.x;r.y=o.y-lift
 // Whoever holds the other end travels along.
 if(r.drag!==undefined){const h=byId(t,r.drag);if(h){h.x=o.x-26;h.y=o.y+30;still(h);h.vy=0;h.ground=-1;h.jumps=2;h.inv=8;t.pose(h,'flail')}}
 if(k<1)return
 g.red=null
 if(r.who!==undefined){t.pose(o,'');o.y=Y-1;t.emit('land',o.x,o.y,{a:o.id})}
 else if(to){(g.tow??=[]).push(o.n);t.take(o.id);t.emit('catch',X,Y,{a:to.id,b:to.id})}
 else{o.done=1;o.a=(r.tilt||0);t.emit('stamp',X,Y)}
 if(r.drag!==undefined){const h=byId(t,r.drag);if(h){t.pose(h,'');h.vx=-3;h.vy=-4;g.held=undefined;t.shake(5)}}
 g.red0=r.n;g.last=r.id
}
// Asleep, and still not to be touched.
function rude(t){
 const p=iga(t),g=t.g;if(!p||g.red)return
 for(const h of t.all)if(abs(h.x-p.x)<92&&abs(h.y-p.y)<90&&t.now('swing',e=>e.a===h.id&&e.k!=='scarf')){t.push(h,h.x<p.x?-10:10,-7);t.emit('snag',h.x,h.y-30,{a:p.id,b:h.id});g.slaps=(g.slaps||0)+1;if(!g.say)t.say(g.slaps%2?'bije':'bije2')}
}
const drop=(t,n,x,v=2.5,o={})=>t.put('spad',x,-190,{n,v,on:1,a:.2,silk:1,keep:1,high:20,w:44,h:46,small:1,...o})
function air(t){
 const g=t.g;for(const q of t.props('spad'))if(q.on){q.y+=q.v;q.a=(q.a||0)+.018}
 return t.props('spad').find(q=>q.on)
}
const heapAt=n=>({tx:HEAP+SLOT[n%7][0],ty:600+SLOT[n%7][1],tilt:[0,.1,-.12,.2,-.1,0,.1][n%7]})
// ---- Scenery that belongs to the camp.
function camp(t,o={}){
 t.put('karczma',330,600,{w:170});t.put('lawka',BED,600,{w:60,small:1});t.put('latarnia',800,600,{small:1});t.put('zeszyt',800,600,{small:1});t.put('lozkor',120,600,{w:70,small:1})
 t.npc('rownia',118,576,{pose:'sleep'});place(t.who('rownia'),122,574);t.who('rownia').pose='sleep'
 if(o.day)return
 t.npc('bronia',690,undefined,{pose:'sit',f:1});t.npc('kluska',1260,undefined,{f:-1,shoes:1,luggage:1,pose:'doze'}).hold='tree'
}
const heap=(t,n)=>{for(let i=0;i<n;i++){const h=heapAt(i);t.put('spad',h.tx,h.ty,{n:i,a:h.tilt,done:1,small:1})}}
function sleepers(t){const n=t.time%230;if(n===40)t.emit('snore',BED,560);if(n===150&&t.p.x<900)t.emit('snore',330,420)
 if(t.use(690,'Bronia',undefined,46))t.say('bron'+(1+(t.g.br=(t.g.br||0)+1)%2),'bronia')
 if(t.use(1260,'Kluska',undefined,40))t.say('klus','kluska')
 if(t.use(800,'Zeszyt',undefined,40)){t.g.zs=(t.g.zs||0)%4+1;t.say('zesz'+t.g.zs)}
 const r=t.who('rownia');if(r&&t.use(122,r.krzywo?'Inspektor Równia':'Przekrzyw linijkę',undefined,64)){if(!r.krzywo){r.krzywo=t.time;t.emit('creak',122,560);t.say('linia')}else t.say('linia3')}
 if(r?.krzywo&&t.time-r.krzywo===190){r.krzywo=0;t.emit('stamp',122,560);t.say('linia2',r)}
}
// ---- The walk of somebody with closed eyes.
function stroll(t,to,v){const w=t.g.w,d=to-w.x;w.x+=abs(d)<=v?d:sign(d)*v;return abs(d)<=v}
function show(t,v){
 const g=t.g,w=g.w,p=iga(t);let y=w.y??600
 if(g.hop){const h=g.hop,k=min(1,++h.n/h.len);w.x=h.x0+(h.x1-h.x0)*k;y=h.y0+(h.y1-h.y0)*k-sin(k*PI)*h.up;if(h.n===1&&h.silk)t.emit('lash',w.x,y-40,{a:p.id});if(k>=1){w.y=h.y1;y=h.y1;g.hop=null;t.emit('land',w.x,y,{a:p.id})}}
 place(p,w.x,y,g.hop?1.4:v);t.pose(p,'');p.hold='poducha'
}
const hop=(t,x1,o={})=>{const w=t.g.w;t.g.hop={x0:w.x,x1,y0:w.y??600,y1:600,up:120,len:62,n:0,silk:1,...o}}
// Whoever only watches gets to see what happens.
function follow(t){const g=t.g,p=t.p,busy=t.all.some(h=>t.s.pads[h.id]?.b);g.lazy=busy?0:(g.lazy||0)+1;if(g.lazy>70&&abs(p.x-g.w.x)>420)t.cam({x:g.w.x,y:470,z:1,k:.05});else t.cam()}
// A bed comes down. There is room for one more in it, and it stands in the way.
function bunk(t,b){
 const g=t.g,w=g.w,p=iga(t);let q=t.props('lozkol')[0]
 if(b.ph===0){b.ph=1;b.bt=b.t;q=t.put('lozkol',w.x+260,-60,{w:80,who:'pan',high:52});snatch(t,q,{id:q.id,tx:5830,ty:600,up:40,len:60,reach:16});t.goal(null)}
 const n=b.t-b.bt
 if(b.ph===1){if(g.red||n<84){show(t,0);return}
  if(!stroll(t,5822,1.3)){show(t,1);return}
  b.ph=2;b.bt=b.t;t.emit('creak',q.x,570);t.say('zajete',p);t.goal(q.x-80);t.tip('pchaj',520);return}
 if(b.ph===2){
  place(p,q.x+10,570);p.f=-1;t.pose(p,'sleep');p.hold='opaska';w.x=q.x+10
  const by=t.all.filter(h=>h.x>q.x-108&&h.x<q.x&&h.y>560),push=by.some(h=>t.s.pads[h.id].b&R)
  for(const h of t.all)if(h.y>560&&abs(h.x-q.x)<72){h.x=h.x<q.x?q.x-72:q.x+72;if((q.x-h.x)*h.vx>0)h.vx=0}
  // Nobody pushes: then the air does.
  const v=push?1:n>560?1.1:0;q.x+=v;if(push&&!b.pushed){b.pushed=1;t.say('pchamy')}
  if(v&&b.t%46===0)t.emit('creak',q.x,590);if(!push&&n>560&&b.t%90===0)t.emit('gust',q.x,560);if(!b.kol&&(n>260||b.pushed&&t.quiet&&q.x>5850)){b.kol=1;t.say('koldra','pan')}
  if(q.x>5966){b.ph=3;b.bt=b.t;t.g.tipAt=0;w.x=q.x;w.y=570;hop(t,6090,{y0:570,up:70,len:46,silk:0});t.emit('tilt',6000,600)}
  return}
 if(b.ph===3){
  const k=min(1,n/70),e=ease(k);q.x=5966+(6235-5966)*e;q.y=600+e*e*98;q.a=sin(k*PI)*.5;q.z=1-.62*e;show(t,0)
  if(n===62)t.emit('splash',q.x,690);if(n===80)t.say('morze','pan');if(n>=80&&!g.hop){b.ph=4;w.y=600;t.goal(6380)}
 }
}
const sayQ=(t,k,w)=>{if(!t.g.say)t.say(k,w)}
// The tower on somebody's head leans the way he runs.
function sway(t){const g=t.g,p=t.p;g.lean=(g.lean||0)+(t.clamp(-p.vx*.05,-.4,.4)-(g.lean||0))*.08}
const zbir=(o={})=>({hp:44,speed:.66,size:1,dmg:.42,col:'#8a94a8',hat:'cap',plans:[['jab1','jab2'],['jab1','hook']],gap:170,...o})

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'s6',name:'Nocna zmiana',first:'zmiana',tune:'lamp',side:1,near:'ch6',knot:false,open:w=>w.done.includes('ch6'),
 people:{ja:['Olek','#f0c23c',''],pan:['Pan od łóżka','#8fb0c4',''],iga:['Iga, dzienna zmiana','#ff5a3c',''],zb:['Zbieracz','#8a94a8','cap'],zc:['Zbieraczka','#a8848c','hood',.94]},
 foes:{zb1:zbir({title:'Zbieracz'}),zb2:zbir({hat:'hood',col:'#a8848c',size:.94,speed:.78,title:'Zbieraczka'}),zb3:zbir({hat:'helm',col:'#7f9a86',size:1.12,hp:60,speed:.5,title:'Zbieracz'})},
 maps:{
  a:{sky:'tail',night:true,name:'Nocna zmiana',w:6900,solids:[[-200,600,2500,44,0],[2300,600,190,12,1],[2490,600,3510,44,0],[3560,470,150,130,0],[6000,600,520,12,1]],hooks:[]},
  r:{sky:'tail',name:'Rano',w:1700,solids:[[-200,600,2200,44,0]],hooks:[]}
 },
 tips:{rzuc:'SZARFA łapie to, co spada.',koniec:'Złap za drugi koniec jej szarfy.',deska:'Ona idzie prosto. Dziury też są prosto.',pchaj:'Naprzyj na łóżko.',cicho:'Po huku stój. Kto się rusza, ten leci.',szkla:'Kierunki przesuwają szkło.'},
 lines:{
  start:[['iga','Trzecia noc bez spania. Widzę dwóch Olków.','tired'],['ja','Idź się położyć. Ja popilnuję.','focus'],['iga','Jak coś spadnie, to mnie budź.','tired'],['ja','Jak coś spadnie, to złapię.','proud'],['iga','…To mnie budź.','sly']],
  sam:[['ja','Moja zmiana. Dwie rubryki: IGA i JA. Uczciwie.','focus']],
  raz1:[['ja','Mam!','joy'],['ja','…Nie mam. Kto ma?','fear']],
  raz2:[['ja','Ona śpi. Śpi i łapie.','awe']],
  zlapany:[['ja','Złapała akordeon i mnie przy okazji. Wpisuję jej dwa punkty.','proud']],
  raz3:[['ja','O sekundę! Znowu o sekundę!','anger'],['ja','Ale to krzesło było moje. Moralnie.','resign']],
  bije:[['ja','Au. Śpi, a oddaje.','resign']],
  bije2:[['iga','…Następny.','tired']],
  bron1:[['bronia','…a ziemniaki to się same obiorą…','tired']],
  bron2:[['bronia','…brawo, brawo… bis…','joy']],
  klus:[['kluska','Przepraszam. Czy ja chrapię?','ask'],['kluska','…Dziękuję.','relief']],
  zesz1:[['ja','Strona pierwsza: „Rzuciła. Nie zdążyłem zapisać”.','hum']],
  zesz2:[['ja','Strona druga: „Skąd ona wie, gdzie stanąć? Zapytać”.','ask']],
  zesz3:[['ja','Strona trzecia: „Zapytałem. Tam, gdzie spadnie. Nie pomogło”.','resign']],
  zesz4:[['ja','Strona czwarta. Rysunek szarfy. Wyszedł makaron.','resign']],
  linia:[['ja','Śpi na baczność. Ciekawe, czy zauważy.','sly']],
  linia2:[['rownia','…Trzy stopnie w lewo. Poprawić.','focus']],
  linia3:[['ja','Zauważyła.','awe']],
  wstala:[['ja','Iga? Obudziłaś się?','fear'],['bronia','Śpi. Lunatyka się nie budzi.','focus'],['ja','Bo co się stanie?','fear'],['bronia','Swojego kiedyś obudziłam. Potem całą noc gadał od rzeczy.','resign']],
  mleko:[['iga','Zaraz wracam. Tylko po mleko.','tired'],['ja','Tam się kończą deski!','fear'],['ja','Dobrze. To niech się nie kończą.','focus']],
  wezdesk:[['ja','Deska. Dzień dobry, desko.','hum']],
  zamiec:[['iga','O. Pozamiatali.','hum']],
  niczym:[['ja','Przeszła. Po niczym.','awe'],['ja','Tego nie wpiszę. Nikt mi nie uwierzy.','resign']],
  trzymaj:[['iga','Pan potrzyma.','tired'],['ja','Śpi i jeszcze rozdaje.','awe']],
  puka:[['iga','Dzień dobry. Ja w sprawie podłogi.','hum']],
  prosze:[['iga','Pan uprzejmy. A gdzie reszta domu?','ask'],['ja','Poleciała.','resign'],['iga','Zdarza się.','hum']],
  bezdrzwi:[['ja','Drzwi też mam potrzymać. Oczywiście.','resign']],
  stoi:[['ja','Szafa. Za wysoko. Trzeba by jej podstawić…','focus'],['ja','…mnie.','resign']],
  schody:[['iga','Miękkie macie schody.','hum'],['ja','Dziękuję.','hum']],
  sama:[['ja','Mogłem kucnąć. Kucnąłbym. Za sekundę.','resign']],
  ges:[['ja','Gęś też?','ask'],['ja','Ona wylądowała sama. Gęsi nie liczę.','sly']],
  szept:[['zb','Ćśś. My tylko po krzesła. Zbieramy, co spadło.','sly'],['ja','Ćśś! To jest złapane, a nie spadło. I ona śpi.','anger'],['zb','Przecież idzie.','ask'],['ja','Śpi i idzie.','awe'],['zb','A. Szwagier tak miał.','hum'],['zc','To jak się bijemy?','ask'],['zb','Po cichu.','focus']],
  ciii:[['zb1','Ćśś!','fear']],
  ciii2:[['ja','Nikt się nie rusza.','focus']],
  kicha:[['zb1','A… a… a…','fear']],
  kicha2:[['zb1','Coś mnie swędzi. Coś mnie bardzo…','fear']],
  kicha3:[['zb1','Apsik!','fear']],
  lezy:[['ja','Położyła go spać. Przykryła.','relief']],
  koniec:[['zc','Dobrze. Idziemy spać. Dobranoc.','tired'],['ja','Dobranoc. Krzesła zostają.','focus']],
  dalej:[['ja','Iga, tam już naprawdę nic nie ma. Jedna deska.','fear'],['iga','Sklep zawsze jest na końcu.','tired']],
  zajete:[['iga','Przepraszam. Tu wolne?','tired'],['pan','…Połowa.','tired']],
  koldra:[['pan','Kołdra jest moja.','tired'],['iga','A ta noga?','ask'],['pan','…Też.','tired']],
  pchamy:[['ja','Nocna zmiana. Pcham łóżko. Tego nie było w ogłoszeniu.','tired']],
  morze:[['pan','…O. Morze.','awe']],
  usiadla:[['iga','Zamknięte. Poczekam.','tired'],['ja','Usiadła. Dobrze. Siedzimy.','relief']],
  chodz:[['iga','Pan w kolejce? Bliżej, bliżej.','hum']],
  sekunda:[['iga','Już. Już. Sekundę…','fear']],
  nie:[['ja','Nie złapała.','awe'],['ja','Ona nie złapała!','fear']],
  gwozdz:[['ja','Zaczepiły się o gwóźdź! No, Olek — teraz ty!','awe']],
  mam:[['ja','…Mam.','relief'],['ja','Mam! Kto widział?','proud'],['ja','Nikt nie widział.','resign']],
  spozn:[['iga','Spóźniłam się, proszę pana. O sekundę.','sad'],['ja','Ty? Ty się nigdy nie spóźniasz.','ask'],['iga','…Raz.','sad']],
  cale:[['ja','Tylko sprawdzę, czy całe.','hum']],
  gwiazdy:[['ja','Osiem lampek. Ktoś tam też ma nocną zmianę.','hum']],
  lozko:[['ja','Pan od łóżka! Dalej śpi. Dalej płynie.','hum']],
  mewa:[['ja','Mewa. Udaje, że pilnuje. Znam to.','sly']],
  twarz:[['ja','Uśmiecha się przez sen. Pewnie coś złapała.','joy']],
  oko:[['ja','Rany. To moja ręka?','ask']],
  ubierz:[['ja','Teraz to na nos. Jej nos. Proszę się nie budzić.','focus']],
  uprzejmy:[['iga','Pan z obsługi?','ask'],['ja','Nocna zmiana.','tired'],['iga','To pan mnie odprowadzi.','relief']],
  dobranoc:[['zb','Ćśś. Proszę przechodzić. Trzymam.','hum']],
  ciagnie:[['iga','Pan tu nowy? Pokażę panu drogę.','hum']],
  krzeslo:[['ja','Krzesło. Nikt nie łapał.','sad'],['ja','Stoi.','relief']],
  poloz:[['iga','Jak coś spadnie, to mnie budź.','tired'],['ja','Obudzę.','focus']],
  siada:[['ja','Tylko na sekundę.','tired']],
  rano:[['bronia','Dzień dobry. A skąd tu tyle krzeseł?','ask'],['iga','Olek łapał. Ja spałam jak kamień.','proud'],['bec','Całą noc? Zuch. Dla niego podwójna.','joy']],
  sen1:[['ja','…mam… nie mam…','tired']],
  sen2:[['ja','…pan w kolejce…','tired']],
  sen3:[['ja','…to było moje krzesło…','tired']],
  czyta:[['iga','„IGA (śpi)”. Dowcipniś.','sly'],['iga','A tu zero? Tyle krzeseł i zero?','ask']],
  spada:[['bec','Mój garnek!','fear']],
  sen4:[['ja','…o sekundę…','tired']],
  szklo:[['iga','Ktoś zostawił odcisk palca na szkle.','hum'],['bronia','To go wytrzyj.','hum'],['iga','Potem.','relief']]
 },
 beats:{
  // Things fall. Somebody is always first, and she is asleep.
  zmiana:{map:'a',at:1030,f:-1,check:true,
   set(t){t.g.sc=0;camp(t);place(t.npc('iga',BED,undefined,{f:-1,hold:''}),BED,600);t.pose(iga(t),'sit')},
   start(t,b){b.st=0;b.i=0;b.wait=60;b.pause=0;t.g.r=2240;t.g.bare=1;t.mood(0)},
   step(t,b){
    keep(t);const g=t.g,p=iga(t)
    if(b.t===24)t.talk('start')
    if(b.t<30)return
    if(b.t===30){lie(t,p);t.emit('snore',BED,560);t.say('sam')}
    rude(t);sleepers(t);red(t);const q=air(t)
    if(g.held!==undefined){const h=byId(t,g.held);if(h&&!g.red){still(h);h.x+=(BED+52-h.x)*.2;h.f=1;t.pose(h,'hold')}}
    if(q&&!g.red){
     t.goal(q.x)
     const near=t.all.find(h=>h.act?.k==='scarf'&&hypot(q.x-h.x,q.y-h.y+20)<380);if(b.i===1&&t.all.some(h=>abs(h.x-q.x)<300)&&q.y>200)t.cue('tap')
     if(near||q.y>(g.held!==undefined?120:470)){t.cue();const d=g.held!==undefined;snatch(t,q,{id:q.id,...heapAt(q.n),...d?{drag:g.held,reach:26,len:64,up:210}:{}});b.said=0}
    }
    if(!q&&!g.red&&b.i>b.said0){b.said0=b.i;const k=[0,'raz1','raz2',b.dragged?'zlapany':'raz3','raz3'][b.i];if(k)t.say(k);b.wait=b.i===2?620:170;if(b.i===2)t.goal(BED)}
    if(b.t===31)b.said0=0
    if(q||g.red)return
    // The other end of the scarf lies there and nobody has forbidden anything.
    if(b.i===2&&g.held===undefined){if(b.wait===500)t.tip('koniec',600);if(t.use(BED+44,'Potrzymaj szarfę',undefined,70)){g.held=g.by;b.dragged=1;b.wait=20;t.emit('took',BED+40,560)}}
    if(--b.wait>0)return
    if(b.i===0)t.tip('rzuc',420)
    if(b.i<(b.dragged?3:4)){drop(t,b.i,[1450,1760,1560,1850][b.i]);b.i++;return}
    if(!b.up){b.up=b.t;t.goal(null);t.pose(p,'sit');place(p,BED,600);t.emit('creak',BED,560);t.cam({x:BED+60,y:480,z:1.25})}
    if(b.t-b.up===50)t.talk('wstala')
    if(b.t-b.up>=56){t.cam();t.pose(p,'');t.go('spacer')}
   }},
  // She walks straight on. Everything in between is somebody else's work.
  spacer:{map:'a',at:2060,check:true,
   set(t){camp(t);heap(t,4);t.g.sc??=4;t.npc('iga',1900);t.g.w={x:1900,y:600}},
   start(t,b){t.hide(1);const g=t.g;g.w??={x:BED+10,y:600};g.tow=[];g.hop=null;g.bare=1;b.pl=0;b.dr=0;b.sz=0;b.n=0;b.i=0;t.put('deskal',2160,600,{small:1});t.put('drzwi',DOOR,600,{w:60});t.goal(2160);t.g.r=4500;t.say('mleko');t.tip('deska',420)},
   step(t,b){
    keep(t);const g=t.g,w=g.w,p=iga(t),h=lead(t,w.x);let v=w.x<1900?2.4:1.45
    red(t);rude(t);sway(t);follow(t);for(const q of t.props('spad'))if(q.on)q.a+=.02
    const own=byId(t,b.by??-1)
    if(!g.hop){
     // A hole, and a plank for it, if anybody thinks of it.
     if(b.pl===0&&t.use(2160,'Podnieś deskę')){b.pl=1;b.by=g.by;t.take(t.props('deskal')[0]);byId(t,b.by).hold='plank';t.say('wezdesk');t.goal(2262)}
     else if(b.pl===1&&t.use(2262,'Połóż deskę')){b.pl=2;if(own)own.hold='';t.show(1);t.emit('plank',2390,600,{n:4});t.goal(DOOR)}
     if(w.x>=PIT[0]-14&&w.x<PIT[0]&&!b.pit){b.pit=1;if(b.pl<2){hop(t,PIT[1]+26,{up:150});t.say('niczym')}else t.say('zamiec',p)}
     // Polite, even now.
     if(w.x>=DOOR-46&&b.dr<2){
      v=0;b.dw=(b.dw||0)+1;w.x=DOOR-46;if(b.dw===1)t.goal(DOOR);if(b.dw%130===10)t.emit('knock',DOOR,540);if(b.dw===30)t.say('puka',p)
      const d=t.props('drzwi')[0]
      if(b.dw>20&&t.use(DOOR,'Otwórz drzwi',undefined,84)){b.dr=2;d.open=1;t.emit('door',DOOR,540);t.say('prosze',p)}
      else if(b.dw>560&&!g.red){b.dr=3;t.emit('rip',DOOR,540);t.take(d);const q=t.put('spad',DOOR,600,{n:7,small:1});snatch(t,q,{id:q.id,head:h.id,up:170});t.say('bezdrzwi')}
     }
     if(b.dr===2&&w.x>DOOR+60){b.dr=4;t.props('drzwi')[0].open=0;t.emit('door',DOOR,540)}
     // Too high for somebody who does not look.
     if(w.x>=CASE[0]-22&&b.sz<2){
      v=0;w.x=CASE[0]-22;b.cw=(b.cw||0)+1;if(b.cw===1){t.goal(3490);t.say('stoi')}
      if(b.sz===0&&b.cw>16&&t.use(3490,'Podstaw plecy',undefined,90)){b.sz=1;b.by=g.by;b.back=b.t}
      else if(b.sz===0&&b.cw>620){b.sz=3;hop(t,CASE[1]+34,{up:240,len:84});t.say('sama')}
     }
     if(b.sz===1){const n=b.t-b.back;v=0;if(own){still(own);own.x+=(CASE[0]-46-own.x)*.25;t.pose(own,'kneel');own.f=1}
      if(n===30)hop(t,CASE[0]-46,{x0:CASE[0]-90,up:34,len:22,y1:556,silk:0});if(n===66)t.say('schody',p);if(n===96){b.sz=2;w.y=556;hop(t,CASE[0]+40,{y0:556,y1:470,up:46,len:34,silk:0});if(own)t.pose(own,'')}}
     if(b.sz===2&&w.x>CASE[1]+4&&w.y<600)hop(t,CASE[1]+70,{y0:470,up:30,len:34,silk:0})
    }
    // Whatever comes down on the way, she takes and hands over.
    const at=[2660,3180,3880][b.i];if(at&&w.x>at&&!g.red&&!g.hop){const n=[4,5,6][b.i++];const q=t.put('spad',w.x+190,150,{n,on:1,a:.3,small:1});snatch(t,q,{id:q.id,head:h.id,up:90,reach:12,count:n===6?0:1});if(n===6)t.emit('goose',q.x,q.y)
     if(b.i===1)t.say('trzymaj',p);if(b.i===3)t.say('ges')}
    if(!g.hop&&v)stroll(t,4420,v)
    show(t,v?1:0)
    if(w.x>3720&&b.cw)t.goal(4380)
    if(w.x>=4410){t.cam();for(const o of t.all){o.hold='';t.pose(o,'')}if(t.all.some(o=>o.x<4150)||g.red)t.cut('szept');else t.go('szept')}
   }},
  // A fight in which nobody may make a noise.
  szept:{map:'a',at:4500,check:true,
   set(t){t.g.sc??=6;t.g.tow=[4,5,6];t.npc('iga',4600);t.g.w={x:4600,y:600}},
   start(t,b){const g=t.g;g.r=6900;t.show(1);t.goal(null);g.bare=1;b.st=0;b.dir=1;b.cii=0;b.calm=0;b.seen=0;b.n=0;const tow=g.tow||[];b.sx=t.clamp(t.p.x-60,4390,4560);t.put('stos',b.sx,600,{list:tow,small:1});g.tow=[];if(tow.length)t.emit('plank',b.sx,600,{n:2})
    t.npc('zb',5180,undefined,{f:-1,tag:'zb'});t.npc('zc',5250,undefined,{f:-1,tag:'zc'});b.row=0},
   step(t,b){
    keep(t);const g=t.g,w=g.w,p=iga(t);red(t);let v=b.cii?0:.9
    if(w.x>4990)b.dir=-1;if(w.x<4640)b.dir=1
    if(b.st<3&&v)w.x+=v*b.dir
    show(t,v*b.dir);if(!v){t.pose(p,b.cii>8&&b.cii<70?'arms':'')}
    if(b.st===0){if(b.t===34)t.talk('szept');if(b.t>38){b.st=1;for(const [k,f] of [['zb','zb1'],['zc','zb2']]){const o=t.who(k),x=o.x;t.gone(o);t.foe(f,x,undefined,{tag:k,wait:50})}t.lock(YARD[0],YARD[1]);t.crew(1);t.mood(1);t.tip('cicho',620)}return}
    if(b.st===1){
     const list=t.foes,noise=['splat','slam','boom','thud','fling','bowl','break','crush','ko'].some(k=>t.now(k))||t.now('hit',e=>e.big)
     b.calm++
     if(!b.cii&&(noise&&b.calm>150||b.calm>560)){b.cii=1;b.n++;b.victim=b.n>1&&list.length?list[(b.n)%list.length].id:-1;if(!noise)t.emit('plank',b.sx,600,{n:3});t.emit('creak',w.x,560);const o=list[0];if(o&&b.n%2)t.say('ciii',o);else t.say('ciii2')}
     if(b.cii){
      b.cii++;for(const o of list)Object.assign(o,{vx:0,act:null,warn:0,meek:1,go:null})
      const o=byId(t,b.victim);for(const q of list)t.pose(q,q===o&&b.cii>44?'flail':'arms')
      // Whoever moves now is taken for something that falls.
      if(b.cii>34&&b.cii<104&&!g.red)for(const h of t.all)if(abs(h.vx)>1.5||h.act||h.dash){snatch(t,h,{who:h.id,tx:w.x>4830?4480:5180,ty:600,up:190,len:34});t.emit('whistle',h.x,h.y);b.cii=min(b.cii,60);break}
      if(o&&!g.red){if(b.cii===36)t.say(['kicha','kicha2','kicha3'][b.n%3],o)
       if(b.cii===88){t.emit('knock',o.x,o.y-50);o.pose='flail';b.bed=b.row++;snatch(t,o,{who:o.id,tx:5060+b.bed*90,ty:600,up:230,len:44,reach:6});b.put=o.id}}
      if(b.cii===120&&b.put===undefined||b.cii>250){b.cii=0;b.calm=0;for(const q of t.foes){q.meek=0;t.pose(q,'')}}
     }
     if(b.put!==undefined&&!g.red){const o=byId(t,b.put);b.put=undefined;if(o){const k=o.kind==='zb2'?'zc':'zb',x=o.x;t.gone(o);t.npc(k,x,undefined,{pose:'sleep',tag:'spi',hold:'kocyk'});t.emit('snore',x,560);sayQ(t,'lezy')}b.cii=max(b.cii,100)}
     if(!b.third&&(b.n>=2||t.foes.length<2)){b.third=1;t.foe('zb3',5290,undefined,{wait:70})}
     if(b.third&&!t.foes.length&&!g.red){b.st=2;b.at=b.t;t.free();t.mood(0);const o=t.npc('zc',5290,undefined,{f:-1,tag:'ostatnia'});t.say('koniec',o)}
     return
    }
    const n=b.t-b.at;if(n===90)t.pose(t.who('ostatnia'),'bow');if(n===150){t.pose(t.who('ostatnia'),'sleep')}
    if(n>190)t.go('brzeg')
   }},
  // One plank, one nap, one thing that nobody has ever seen.
  brzeg:{map:'a',at:5560,check:true,
   set(t){t.g.sc??=7;t.npc('iga',5640);t.g.w={x:5640,y:600}},
   start(t,b){const g=t.g;g.bare=1;g.r=6900;t.mood(0);b.st=0;b.ph=0;t.goal(6380);t.say('dalej')},
   step(t,b){
    keep(t);const g=t.g,w=g.w,p=iga(t);red(t)
    if(b.st<3)for(const h of t.all){const X=b.st?TIP-50:min(TIP-50,w.x+260);if(h.x>X&&h.vx>0&&h.x>6000)h.vx=0;if(h.x>TIP-50)h.x+=max(-4,TIP-50-h.x)}
    if(b.ph<2)for(const h of t.all)if(h.x>5740){h.x=5740;h.vx=min(h.vx,0)}
    if(b.st===0){follow(t);if(w.x>=5700&&b.ph<4)return bunk(t,b);if(w.x<6000?!stroll(t,6000,2.5):!stroll(t,TIP,1.35)){show(t,1);if(w.x>6000&&b.t%80===0)t.emit('creak',w.x,600);return}
     b.st=1;b.at=b.t;t.cam();show(t,0);t.pose(p,'sit');t.say('usiadla',p)}
    place(p,TIP,600);p.f=1;t.pose(p,'sit');p.hold=b.st<2?'szkla':'opaska'
    const n=b.t-b.at,far=t.all.filter(h=>h.x<6180)
    if(b.st===1){
     // Whoever stayed behind is fetched. She does not mind who it is.
     if(n>420&&far.length&&!g.red){t.say('chodz',p);snatch(t,far[0],{who:far[0].id,tx:6350,ty:600,up:200,len:70,reach:20});return}
     if(n>230&&!far.length&&!g.red){b.st=2;b.at=b.t;b.q=t.put('szkla',TIP+18,556,{w:52,h:52,high:0,small:1,front:1}).id;t.hush(1);t.goal(null);t.emit('ping',TIP,540);t.say('sekunda',p);g.r=6530}
     return
    }
    const q=t.prop(b.q)
    if(b.st===2){
     t.cam({x:TIP-40,y:610,z:1.25,k:.06})
     q.y=min(806,q.y+(n<16?.3:1.05));q.x=TIP+18+sin(n/26)*9+min(20,n*.3);q.a=sin(n/19)*.5
     // The famous scarf comes, and closes on nothing.
     if(n===26)t.emit('lash',TIP,560,{a:p.id})
     g.miss=n>26&&n<120?{k:min(1,(n-26)/12),x:q.x+6,y:min(q.y,600)-46-(n-26)*.1,back:max(0,(n-84)/36)}:null
     if(n===40)t.emit('late',q.x,q.y)
     if(n===76)t.say('nie')
     if(n>60){q.silk=1;q.keep=1;t.cue('tap')}
     if(q.y>=806&&!b.hang){b.hang=b.t;t.emit('grip',q.x,q.y);t.say('gwozdz')}
     const took=n>60&&q.tug===t.s.tick,late=b.hang&&b.t-b.hang>780
     if(took||late){b.st=3;b.at=b.t;b.fx=q.x;b.fy=q.y;q.silk=0;t.cue();g.miss=null;t.s.freeze=5;t.emit('snag',q.x,q.y,{a:t.p.id,b:t.p.id,n:1})}
     return
    }
    if(b.st===3){
     const h=lead(t,TIP);t.cam({x:TIP-60,y:520,z:1.3,k:.06})
     if(q){const k=min(1,n/26),e=ease(k);q.x=b.fx+(h.x+h.f*16-b.fx)*e;q.y=b.fy+(h.y-44-b.fy)*e-sin(k*PI)*60;if(k>=1){t.take(q);h.hold='szkla';t.emit('catch',h.x,h.y-40,{a:h.id,b:h.id})}}
     if(n===80)t.say('mam');if(n===330)t.say('spozn',p);if(n>620){t.hush(0);t.cam();t.go('szkla')}
    }
   }},
  // A pair of glasses and a lot of night.
  szkla:{map:'a',at:6390,check:true,
   set(t){t.g.sc??=7;t.npc('iga',TIP);t.put('lozkol',6235,698,{z:.38,small:1})},
   start(t,b){const g=t.g;g.bare=1;g.nosafe=0;b.st=0;b.seen=[0,0,0,0,0];b.dw=0;b.idle=0;g.lx=6170;g.ly=380;g.lens=1;b.x=t.clamp(t.p.x,6340,6400);t.say('cale');t.tip('szkla',380);t.cam({x:6300,y:500,z:1,k:.05});for(const p of t.all)p.hold=''},
   step(t,b){
    keep(t);const g=t.g,p=iga(t);g.w={x:TIP,y:600};place(p,TIP,600);p.f=1;t.pose(p,'sit');p.hold='opaska'
    if(b.st===0){
     t.cam({x:6300,y:500,z:1,k:.05});let bits=0
     t.all.forEach((h,i)=>{bits|=t.s.pads[h.id].b;still(h);h.x=b.x-i*44;if(h.y>600||h.vy<0){h.y=599;h.vy=0}h.f=g.lx<h.x?-1:1;t.pose(h,i?'':'point')})
     const dx=(bits&R?1:0)-(bits&L?1:0),dy=(bits&D?1:0)-(bits&(U|JUMP)?1:0);b.idle=dx||dy?0:b.idle+1
     const spots=[['gwiazdy',5985,g.sy||552],['lozko',6235,690],['mewa',6640,478],['twarz',TIP+8,556],['oko',b.x+4,532]]
     if(dx||dy){g.lx+=dx*5;g.ly+=dy*5}
     else if(b.idle>170){const s=spots.find((s,i)=>i<4&&!b.seen[i]);if(s){const X=s[1]-g.lx,Y=s[2]-g.ly,d=hypot(X,Y)||1,v=min(3,d);g.lx+=X/d*v;g.ly+=Y/d*v}}
     g.lx=t.clamp(g.lx,5780,6800);g.ly=t.clamp(g.ly,250,700)
     const i=spots.findIndex(s=>hypot(s[1]-g.lx,s[2]-g.ly)<52);b.dw=i>=0&&i===b.on?b.dw+1:0;b.on=i
     if(i>=0&&b.dw===26&&!b.seen[i]){b.seen[i]=b.t;t.emit('ping',g.lx,g.ly);t.say(spots[i][0])}
     if(i>=0)g.gaze=spots[i][0];else g.gaze=''
     const n=b.seen.slice(0,4).filter(Boolean).length
     if(n>=4||b.t>2300||n>=3&&b.t>1500){if(!b.end)b.end=b.t;if(b.t-b.end>200){b.st=1;b.at=b.t;g.lens=0;t.cam();t.say('ubierz');for(const h of t.all){t.pose(h,'')}t.p.hold='szkla'}}
     return
    }
    const n=b.t-b.at;t.cam({x:TIP-60,y:510,z:1.3,k:.05});t.all.forEach(h=>{if(h.x>TIP-34)h.x=TIP-34});p.wide=150
    if(b.st===1){t.cue('palm');const k=t.offer(p);if(k>46||n>760){b.st=2;b.at=b.t;t.cue();t.all.forEach(h=>h.hold='');t.emit('took',p.x,p.y-40,{a:t.p.id,b:p.id});g.worn=1}}
    if(b.st===2){p.hold='oba';p.f=-1;if(n===40)t.say('uprzejmy',p);if(n>330){t.cam();t.cut('powrot')}}
   }},
  // Hand in hand, past everything that has been put to bed.
  powrot:{map:'a',at:3080,f:-1,check:true,
   set(t){camp(t);heap(t,4);t.g.sc??=7;t.g.worn=1;t.npc('iga',3160,undefined,{f:-1});t.g.w={x:3160,y:600};t.put('drzwi',DOOR,600,{w:60,open:1});t.npc('zb',DOOR+44,undefined,{f:1,pose:'bow',tag:'odzwierny'});t.npc('zc',2690,undefined,{pose:'sleep',hold:'kocyk',tag:'spi'})},
   start(t,b){const g=t.g;t.show(1);g.bare=1;g.l=640;b.st=0;b.idle=0;t.goal(BED);t.mood(0)},
   step(t,b){
    keep(t);const g=t.g,w=g.w,p=iga(t),h=t.p;g.dawn=t.clamp((3000-w.x)/2300,0,1)
    if(b.st===0){
     t.tie(h,p,230);const d=h.x+74-w.x;b.idle=t.s.pads[h.id]?.b?0:b.idle+1
     if(b.idle>330){if(!b.lead){b.lead=1;t.say('ciagnie',p)}stroll(t,BED+10,1.7);show(t,-1);if(h.x>w.x+90)h.vx=-2.2,h.f=-1}
     else{const s=abs(d)<4?0:t.clamp(d*.12,-6.4,6.4);w.x+=s;show(t,abs(s)>.4?sign(s):0);if(abs(s)<=.4)p.f=-1;b.lead=0}
     p.hold='oba'
     if(!b.hi&&h.x<DOOR+190){b.hi=1;t.say('dobranoc',t.who('odzwierny'))}
     if(w.x<DOOR-60&&!b.zam){b.zam=1;t.props('drzwi')[0].open=0;t.emit('door',DOOR,540);t.pose(t.who('odzwierny'),'sleep');t.who('odzwierny').hold='kocyk'}
     // The last one of the night.
     if(!b.ch&&w.x<1720){b.ch=t.put('spad',1040,-150,{n:0,v:4,on:1,a:.9,small:1,ost:1}).id}
     const q=b.ch&&t.prop(b.ch);if(q?.on){q.y+=q.v;q.a=max(0,q.a-.006);if(q.y>=600){q.y=600;q.on=0;q.a=0;t.emit('stamp',q.x,600);t.shake(3);t.say('krzeslo')}}
     if(w.x<BED+130&&h.x<BED+130&&(t.use(BED,'Połóż ją spać',undefined,90)||(b.near=(b.near||0)+1)>240)){b.st=1;b.at=b.t;t.untie();lie(t,p);p.hold='oba';t.emit('took',BED,560,{a:h.id,b:p.id});t.say('poloz',p);t.goal(1040)}
     return
    }
    lie(t,p);p.hold='oba';const n=b.t-b.at
    if(b.st===1&&n>60&&(t.use(1040,'Usiądź',undefined,56)||n>900)){b.st=2;b.at=b.t;b.by=n>900?h.id:g.by;t.goal(null);t.say('siada')}
    if(b.st===2){const o=byId(t,b.by)||h;still(o);o.x+=(1040-o.x)*.3;o.f=-1;t.pose(o,n>110?'doze':'sit');t.cam({x:1000,y:480,z:1.3,k:.04});if(n===150)t.emit('snore',1040,560);if(n>220)t.cut('rano')}
   }},
  // In the morning somebody reads the notes.
  rano:{map:'r',at:1040,f:-1,check:true,
   set(t){camp(t,{day:1});heap(t,4);t.put('spad',1040,600,{n:0,done:1,small:1,ost:1});t.g.sc??=7;t.g.worn=1;t.npc('iga',880,undefined,{f:1,hold:'okulary'});t.npc('bronia',690,undefined,{f:1,pose:'sit'});t.npc('bec',1320,undefined,{size:1.42,f:-1});t.npc('kluska',560,undefined,{f:1,shoes:1,luggage:1}).hold='tree'},
   start(t,b){t.g.bare=1;t.g.ja=0;b.st=0;b.mum=0;t.cam({x:980,y:470,z:1.15,k:.06})},
   step(t,b){
    keep(t);const g=t.g,p=iga(t),h=t.p,n=b.t-(b.at||0);t.cam({x:980,y:b.st===2?400:470,z:b.st===2?.95:1.15,k:.06});let any=0
    t.all.forEach((o,i)=>{const k=t.s.pads[o.id].b;any|=k&~(b.was||0);still(o);o.x=1040+i*330;o.f=-1;if(o.y>600||o.vy<0){o.y=599;o.vy=0}t.pose(o,'doze')});b.was=t.all.reduce((s,o)=>s|t.s.pads[o.id].b,0)
    // Asleep on duty. He answers every key, but not with much.
    if(any&&t.quiet&&b.st!==2&&b.st<4)t.say('sen'+(1+b.mum++%3),h)
    if(b.t%200===60&&b.st<3)t.emit('snore',1040,560)
    if(b.t===60)t.talk('rano')
    if(b.st===0){if(b.t===70)t.walk(p,820,1.8,-1);if(b.t===170){t.say('czyta',p)}if(b.t===430||b.t>250&&t.quiet&&b.t>400){b.st=1;b.at=b.t}}
    if(b.st===1&&n===20){t.walk(p,900,2,1);t.pose(t.who('bec'),'point')}
    if(b.st===1&&n===70){t.say('spada','bec');b.q=t.put('spad',1210,-260,{n:5,v:2.2,on:1,a:.3,small:1}).id;b.st=2;b.at=b.t;t.pose(p,'')}
    const q=b.q&&t.prop(b.q)
    if(b.st===2){
     p.f=1;if(q.on){q.y+=q.v;q.a+=.02}
     if(n>90&&!g.yel)t.cue('tap')
     // This time the yellow one is first, by about a second.
     if(!g.yel&&(n>90&&any&THROW||q.y>430)){g.yel={n:0,x:h.x,y:h.y-40,fx:q.x,fy:q.y};b.near=n;t.cue();t.emit('lash',h.x,h.y-40,{a:h.id})}
     const y=g.yel;if(!y)return
     y.n++;const k=min(1,y.n/9);if(k<1){y.x=h.x+(q.x-h.x)*k;y.y=h.y-40+(q.y-18-h.y+40)*k;return}
     if(y.n===9){q.on=0;y.fx=q.x;y.fy=q.y;t.emit('snag',q.x,q.y,{a:h.id,b:h.id,n:1})}
     const e=ease(min(1,(y.n-9)/44));q.x=y.fx+(1118-y.fx)*e;q.y=y.fy+(600-y.fy)*e-sin(e*PI)*70;q.a*=.95;y.x=q.x;y.y=q.y-18
     if(y.n===14)t.emit('lash',p.x,p.y-40,{a:p.id});g.miss=y.n>14&&y.n<96?{k:min(1,(y.n-14)/9),x:y.fx,y:y.fy-20,back:max(0,(y.n-64)/30)}:null
     if(y.n===26)t.emit('late',y.fx,y.fy)
     if(y.n===53){t.emit('catch',q.x,570,{a:h.id,b:h.id})}
     if(y.n>=110){g.yel=null;g.miss=null;b.st=3;b.at=b.t;t.say('sen4',h)}
     return
    }
    // One stroke, by the person who knows about it.
    if(b.st===3){t.hush(1);if(n===70)t.walk(p,820,1.7,-1);if(n===130){t.pose(p,'point')}if(n===150){g.ja=.01;t.emit('beat',820,560)}if(n>150&&g.ja<1)g.ja=min(1,g.ja+.035);if(n===250){t.pose(p,'');t.walk(p,1000,1.7,1)}if(n===370){t.pose(p,'hold');t.emit('rip',1040,560);g.koc=1}if(n===440){t.pose(p,'');t.walk(p,900,1.6,-1)}if(n===520){t.say('szklo',p);b.st=4;b.at=b.t}}
    if(b.st===4){if(n>300||n>120&&t.quiet){t.w.hab=JSON.parse(g.hab0);t.end();b.st=5}}
   }}
 }
})
}
