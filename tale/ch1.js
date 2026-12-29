'use strict'
// Chapter 1. How chapters are written: docs/CHAPTERS.md
{
const B=160,N=47,deck=Array.from({length:N},(_,i)=>[i*B,600,B+1,44,0])
const at=x=>Math.floor(x/B)
// The floor goes from the left, plank after plank. g.edge is where it ends now.
const lift=(t,x)=>{for(let i=0;i<N;i++)if((i+1)*B<=x&&t.shown(i)){t.hide(i);if(t.time>5)t.emit('plank',i*B+B/2,600,{n:i})}t.g.edge=x}
const HOLES=[24,25,26,28,29,30,38,39]
const gone=(t,x,six)=>{if(six)t.hide(6);for(const i of HOLES)t.hide(i);lift(t,x)}
function chase(t,v,to=1e9){
 const g=t.g,d=t.p.x-g.edge
 lift(t,Math.min(to,g.edge+(d>900?v*2.4:d>560?v*1.4:d<150?v*.45:v)))
 if(t.time%50===0&&d<700)t.emit('creak',g.edge+B,600)
}
// Whoever is missed comes back wet, never happy about it.
function wet(t,x,line){const p=t.npc('monter',x,undefined,{tag:'mokry'});p.wet=1;t.emit('splash',x,600);t.say(line,p);t.walk(p,x+900,1.6);return p}
const crowd=(t,l,r,n,o={})=>{for(let i=0;i<n;i++){const p=t.npc(['monter','sasiad','sasiadka','tragarz'][i%4],l+(r-l)*(i+.5)/n,undefined,{tag:'tlum',luggage:i%3===1?1:0,shoes:i%5===2?1:0,f:i%2?1:-1,...o});p.ph=i*7}}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch1',name:'Zero',first:'lot',tune:'tail',
 people:{cien:['Cień','#5f7088','cap'],monter:['Monter','#b98a5a','cap'],sasiad:['Sąsiad','#8a9a78','straw'],sasiadka:['Sąsiadka','#b7808a','bun'],tragarz:['Tragarz','#7e8fa8','cap',1.08],drzwiarz:['Ten od drzwi','#7f8a9a','hood']},
 foes:{
  zlodziej:{...(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes.zbir,col:'#7f8a9a',hat:'hood',hp:38},
  piec:{...(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes.osil,col:'#6f7888',hat:'hood',hp:110},
  drzwiarz:{hp:60,speed:.8,size:1,dmg:.4,col:'#7f8a9a',hat:'hood',plans:[['jab1']],gap:200}
 },
 maps:{
  a:{sky:'tail',w:N*B,solids:[...deck,[3700,470,150,16,1],[4040,430,130,16,1],[2050,470,170,16,1],[2420,380,150,16,1],[5120,480,180,16,1],[5480,400,160,16,1]],hooks:[[3920,300],[4210,280],[4560,290],[4780,300]]},
  c:{sky:'tail',night:true,name:'Sen',w:5200,solids:[[4150,600,450,44,0],[4600,600,130,44,0]],hooks:[[400,300],[740,240],[1090,290],[1440,200],[1800,260],[2160,170],[2520,230],[2880,300],[3240,210],[3600,270],[3950,240]]},
  b:{sky:'tail',night:true,name:'Budka',w:2900,solids:[[520,600,2380,44,0],[1010,424,330,16,1]],hooks:[]}
 },
 tips:{
  ruch:'Biegnij i skacz. Szarfa zrobi resztę.',
  krec:'Złap go szarfą i przytrzymaj. Puść, gdy celuje w pozostałych.',
  kolko:'W skoku przytrzymaj SZARFĘ przy pierścieniu.'
 },
 lines:{
  spioch:[['monter','Iga! Zaspałaś na podłogę!']],
  trzymaj:[['monter','Nie chcę poganiać. Ale lina ma inne zdanie.']],
  jeden:[['monter','Dzięki! Ile ci zostało podłogi?'],['ja','Zero dni. Od wczoraj.'],['monter','To biegnij, rozbieramy!']],
  mokry:[['monter','Zimna. Informuję, bo może kogoś to ciekawi.']],
  kanapka:[['tragarz','Kanapka cała! Ja też, ale kanapka cała!']],
  deski:[['zlodziej','Bierzemy tylko trochę mostu!'],['ja','Ja tu mieszkam!'],['zlodziej','Tylko trochę!']],
  piec:[['piec','Uwaga, gorące! Przepraszam. Uwaga.']],
  po:[['ja','Trzydziestu na zmianie, a kradną zawsze przy mnie.']],
  biegnij:[['monter','Zdejmujemy! Kto stoi, ten leci!']],
  prosze:[['zofia','Drzwi otwarte. Ściany zaraz też.']],
  siadaj:[['zofia','Siadaj. Trzy łyki to nie kradzież czasu.']],
  kubek2:[['zofia','Nalałam dwa kubki. Drugi nie jest dla tragarza.']],
  herbata1:[['zofia','Panowie, stół na końcu. Na stole jest czajnik.']],
  herbata2:[['zofia','Pan też wypije. Dziękuję, że pan nie chlapie.'],['tragarz','Pyszna.']],
  herbata3:[['zofia','Mąż mi miga, że pora. On zawsze miga za wcześnie.'],['ja','Pakuje się pani?'],['zofia','A po co? Zabiorą podłogę, nie herbatę.']],
  bezherbaty:[['zofia','Wystygnie! Trudno, wypije tragarz.']],
  drzwi:[['sasiad','Moje drzwi!'],['sasiad','Klucz mi zostawił. Uprzejmy.']],
  dobra:[['drzwiarz','Dobrze, dobrze. Stoję.'],['drzwiarz','U nas wieje. Dziecko kaszle od przeciągu. To tylko drzwi.']],
  oddane:[['drzwiarz','Trudno. Powieszę koc. Tylko jak ludzie mają pukać w koc?']],
  wzial:[['drzwiarz','Pozdrowię je od pani!']],
  uciekl:[['ja','Kto kradnie drzwi, a zostawia klucz?']],
  drabina:[['ja','Hej! Proszę się trzymać!']],
  olek:[['olek','Mam! Mam? Mam!'],['olek','Pierwszy raz byłem przed tobą. To się liczy?']],
  kluska:[['ja','Mam pana! Dziewiąty raz!'],['kluska','…Dziękuję.'],['ja','Zdradliwa ta drabina.'],['kluska','Drabina zachowała się bez zarzutu.'],['ja','W butach? Buty są na Ląd.'],['kluska','Rozchadzam. Na zapas.'],['ja','I z firanką? I z krzakiem?'],['kluska','Bożena to grusza. W trudnej sytuacji.']],
  kluska2:[['olek','Dziewiąty raz, panie Kluska!'],['kluska','…Dziękuję.'],['ja','Patrzyłam tylko. Zdradliwa ta drabina.'],['kluska','Drabina zachowała się bez zarzutu.'],['ja','W butach? Buty są na Ląd.'],['kluska','Rozchadzam. Na zapas.'],['ja','I z firanką? I z krzakiem?'],['kluska','Bożena to grusza. W trudnej sytuacji.']],
  tysiac:[['sasiadka','Tysiąc dni i nikogo nie zgubiła!'],['sasiad','Brawo, Iga!']],
  straz:[['bronia','Siadaj, dziecko. Od rana stoisz na cudzej podłodze.']],
  medal:[['bronia','Przyszedł list z Czoła. Chcą ci przypiąć medal.'],['ja','Na Czole? Tam, gdzie kładą nowe deski?'],['bronia','Dwadzieścia kilometrów. Jadę z tobą, bo ktoś musi klaskać.'],['ja','A kto tu będzie łapał?'],['bronia','Nocna zmiana. Olek jedzie z nami, ćwiczył klaskanie.'],['bronia','Jedno pamiętaj: w nocy nikogo się nie puszcza. Do śniadania trzyma się każdego.']],
  medal2:[['bronia','Wóz stoi na końcu. Konie nie lubią czekać, a ja nie lubię koni.']],
  zimno:[['bronia','Ręce mi zmarzły. Daj no koniec tej szarfy. Nie ciągnij, tylko daj.']],
  rece:[['bronia','O. Od razu lepiej. Palce wróciły.']],
  kubki:[['ja','Bronia zawsze stawia dwa kubki.'],['ja','Drugi zawsze pusty.']],
  sciana:[['ja','Każda kreska to ktoś, kto został na górze.'],['ja','Jednej brakuje. Marek, tata Pipy. Byłam za wolna. Od tamtej pory nie jestem.'],['ja','Pipa znowu coś dorysowała. Buciki?']],
  pipa:[['pipa','Mapa Mostu! Od rana potaniała o połowę.'],['ja','Bo most się skrócił?'],['pipa','Bo rano była aktualna.']],
  pipa2:[['pipa','Nie przeszkadzaj. Mówię dobranoc.'],['ja','Komu?'],['pipa','Tamtej. Trzeciej od lewej.']],
  mruga:[['ja','Mrugnęła?'],['pipa','Tobie się zdaje. Ty mrużysz oczy nawet do zupy.']],
  olek2:[['olek','Dziś prawie kogoś złapałem.'],['ja','Kogo?'],['olek','Krzesło. Było puste, ale szło pięknie.']],
  deska:[['ja','Ktoś wydrapał na desce: „JEST TAM KTO?”'],['ja','Tysiąc dni temu. Oj. Trochę to potrwało.']],
  dalej:[['bronia','No, wskakuj. Dalej!']]
 },
 beats:{
  // Flight first, before a single word. Nobody can fall here: the clouds give every body back.
  lot:{map:'c',at:[150,360],check:true,
   set(t){t.npc('cien',4660,undefined,{hold:'lantern',f:1})},
   start(t,b){t.mood(1);t.tune('tail');t.keys('THROW');t.g.lit=[];t.g.puff=[];t.g.bare=1;t.g.nosafe=1;b.s=0;b.at=0;t.g.r=4570;t.all.forEach((p,i)=>{t.push(p,10,-6);p.y-=i*60})},
   step(t,b){
    const c=t.who('cien'),p=t.p,e=t.now('hook')
    if(e&&!t.g.lit.includes(e.x))t.g.lit.push(e.x)
    for(const q of t.all)if(q.x<4140&&q.y>640&&q.vy>0){t.push(q,Math.max(q.vx,9),-14.5);t.g.puff=[...t.g.puff.slice(-3),[Math.round(q.x),t.time]];t.emit('spring',q.x,640)}
    if(!b.s){
     const a=p.act?.k==='swing'?p.act:null;if(p.x<3900)t.cue(a?a.spin>0&&a.ang>.5?'go':a.age>10?null:'hold':'hold');else t.cue()
     if(p.x>4180&&p.ground>=0||b.t>1900){b.s=1;b.at=b.t;t.cue();t.mood(0);t.hush(1);t.goal(4540)}
     return
    }
    const age=b.t-b.at;t.cam({x:4470,y:500,z:1.5,k:.04})
    if(b.s===1){if(p.x>4400||age>260){b.s=2;b.at=b.t;t.g.still=1;t.face(c,-1)}return}
    if(b.s===2){if(age===34)t.pose(c,'wave');if(age===70)t.emit('creak',4660,600);if(age===96){t.g.still=0;t.hide(1);t.emit('plank',4665,600,{n:1});t.pose(c,'flail');t.drop1(c,{v:1.35,to:3900});b.s=3;b.at=b.t}return}
    // The one catch that cannot be made.
    if(b.s===3){if(age<110)t.cue('tap');t.cam({x:4560,y:600,z:1.7,k:.05});if(p.act?.k==='scarf'&&p.act.age>2||age>130){b.s=4;b.at=b.t;t.cue();c.part.st='away'}return}
    c.y+=1.6+age*.05;t.cam({x:4620,y:640+age,z:1.9,k:.05});if(age===24)t.g.still=1;if(age===78)t.cut('sen','#f3e7cf')
   }},
  // Asleep over the end of the country.
  sen:{map:'a',at:[706,600],check:true,f:-1,
   set(t){gone(t,640);t.g.bare=1;t.npc('monter',930,undefined,{tag:'a',f:-1});t.npc('tragarz',1180,undefined,{tag:'b',luggage:1,f:1});t.put('crane',560,600)},
   start(t){t.keys('THROW');t.g.still=1;t.mood(0);t.hush(1);t.all.forEach(p=>t.pose(p,'sleep'));t.g.nap=t.solid(650,600,140,8,1,{look:'none'}).id;t.cam({x:790,y:520,z:1.75})},
   step(t,b){
    const a=t.who('a');if(b.t===1)t.emit('snore',706,560)
    if(b.t===20)t.walk(a,812,1.7)
    if(b.t===66){t.pose(a,'bow')}
    if(b.t===88){lift(t,800);a.hold='plank';t.pose(a,'');t.walk(a,1500,1.5)}
    if(b.t===112)t.emit('snore',706,560)
    if(b.t===138){t.hush(0);t.emit('bellbig',900,300);t.shake(7);t.g.ring=t.time}
    if(b.t===150)t.all.forEach(p=>{t.pose(p,'');p.f=1})
    if(b.t===158){t.say('spioch',a);t.all.forEach(p=>{p.pose='flail'})}
    if(b.t===182){t.lift(t.g.nap);t.all.forEach((p,i)=>{p.pose='';t.push(p,8.6,-9.5);p.y-=4;p.f=1})}
    if(b.t>186){t.g.still=0;t.cam();t.go('wisi')}
   }},
  // The first catch waits for the player.
  wisi:{map:'a',at:860,check:true,f:-1,
   set(t){gone(t,800);t.put('crane',560,600)},
   start(t,b){t.keys('THROW');t.g.r=1420;t.mood(1);t.tune('tail');b.n=0;b.w=-1;b.wait=26},
   step(t,b){
    if(b.wait&&!--b.wait){const p=t.ladder('monter',590,b.n?420:300,{tag:'wisi',to:900,v:0});p.part.stop=1;p.hold='rope';b.w=p.id;b.at=b.t;t.all.forEach(h=>h.x<1100&&t.face(h,-1));t.emit('rip',590,300)}
    const p=t.s.players.find(q=>q.id===b.w);if(!p)return
    const q=p.part;if(!b.done&&q.st==='climb'){
     const age=b.t-b.at;t.cam({x:745,y:430,k:.06});if(age>30)t.cue('tap');if(age<52)p.y+=2.4
     if(age===90)t.say('trzymaj',p)
     if(age>560&&!b.n)Object.assign(q,{st:'fall',v:1.6,a:0,to:940})
    }
    if(q.st==='lost'){t.gone(p);b.n++;t.hab.lost=(t.hab.lost||0)+1;wet(t,900,'mokry');b.wait=120;t.cam()}
    if(q.st==='safe'&&!b.done){b.done=b.t;p.hold='';t.cue();t.cam();t.say('jeden',p);t.pose(p,'cheer')}
    if(b.done&&b.t-b.done>40){t.pose(p,'');t.walk(p,1500,2);t.go('dwoje')}
   }},
  // One on each side. Two hands would be nicer.
  dwoje:{
   start(t,b){t.keys('THROW','JUMP');t.hide(6);t.emit('plank',1040,600,{n:6});b.m=0;b.w=-1;b.next=20;t.tip('ruch')},
   step(t,b){
    const plan=[['kanapka',1040,470,1],['monter',620,250,-1],['sasiad',1040,480,1]]
    if(b.next&&!--b.next&&b.m<plan.length){const [k,x,y,d]=plan[b.m],p=t.fall(k==='kanapka'?'tragarz':k,x,y,{tag:k==='kanapka'?'kanapka':'lot'+b.m,v:2.1,to:930});if(k==='kanapka')p.hold='sandwich';b.w=p.id;t.emit('creak',x,y);b.m++}
    const p=t.s.players.find(q=>q.id===b.w)
    if(p&&!b.next){
     if(p.part.st==='safe'){if(p.tag==='kanapka')t.say('kanapka',p);t.walk(p,p.x+700,2.2);b.next=b.m===1?46:34}
     if(p.part.st==='lost'){t.gone(p);t.hab.lost=(t.hab.lost||0)+1;wet(t,t.p.x+90,'mokry');b.next=70}
    }
    if(b.m>=plan.length&&b.next===1){t.g.r=t.s.players.length?47*160:0;t.go('deski')}
   }},
  deski:{map:'a',at:1230,check:true,
   set(t){gone(t,960,1);crowd(t,1500,2300,4,{luggage:1})},
   start(t,b){
    for(const p of t.s.players)if(p.npc)t.walk(p,p.x+1500,2.4)
    t.keys();b.w=0;b.slip=0;t.lock(1120,2360);t.mood(1)
    for(const [x,h] of [[2090,'plank'],[2190,''],[2280,'plank']]){const p=t.foe('zlodziej',x,undefined,{wait:70});p.hold=h}
    t.say('deski',t.foes[0])
   },
   step(t,b){
    if(b.t===150)t.tip('krec',700)
    if(b.t>150&&b.w===0&&!b.spun)t.cue('spin')
    if(t.now('fling')||t.now('letgo')||b.t>900){b.spun=1;t.cue()}
    if(!t.foes.length&&b.w===0){b.w=1;b.at=b.t;t.cue()}
    if(b.w===1&&b.t-b.at===60){const p=t.foe('piec',2300,undefined,{wait:60});p.hold='stove';t.say('piec',p);t.foe('zlodziej',1180);t.foe('zlodziej',2200);b.w=2}
    // Somebody always picks this moment to slip.
    if(b.w===2&&t.foes.length<3&&!b.slip){const p=t.fall('monter',1040,250,{tag:'pomoc',v:1.8,to:930});b.slip=p.id;t.emit('creak',1040,300)}
    const p=t.s.players.find(q=>b.slip&&q.id===b.slip);if(p?.part.st==='lost'){t.gone(p);t.hab.lost=(t.hab.lost||0)+1;wet(t,1180,'mokry')}
    if(b.w===2&&!t.foes.length){b.w=3;b.at=b.t;t.free();t.say('po');const q=t.who('pomoc');if(q)t.walk(q,3000,2.4)}
    if(b.w===3&&b.t-b.at>80)t.go('rozbiorka')
   }},
  // The floor catches up with everybody.
  rozbiorka:{map:'a',at:1700,check:true,
   set(t){gone(t,1120);dom(t)},
   start(t,b){if(!t.props('dom').length)dom(t);t.g.edge=Math.max(t.g.edge||0,1120);t.say('biegnij');t.mood(2);t.emit('bellbig',1500,300);t.goal(3000);b.v=1.5
    for(const x of [2140,2560,2860]){const p=t.npc('sasiad',x,undefined,{tag:'tlum',luggage:1,shoes:x===2560?1:0});p.go={x:3000+x,v:2.6,f:1}}},
   step(t,b){
    chase(t,2.3,2880);t.g.edgeHot=1
    if(t.p.x>2960)t.go('kuchnia')
   }},
  // Address zero. Tea is served.
  kuchnia:{map:'a',at:2990,check:true,
   set(t){gone(t,2720);dom(t)},
   start(t,b){t.mood(0);t.tune('lamp');b.sip=0;b.wall=0;t.g.edgeHot=0;t.say('prosze','zofia');t.goal(3300)
    t.npc('tragarz',3560,undefined,{tag:'t1',f:-1});t.npc('monter',3100,undefined,{tag:'t2',f:1})},
   step(t,b){
    const dom=t.props('dom')[0],z=t.who('zofia'),near=t.p&&Math.abs(t.p.x-3330)<90
    if(!b.sat&&t.use(3330,'Usiądź',undefined,80)){b.sat=b.t;t.say('siadaj',z);t.emit('tea',3380,540)}
    if(!b.sat&&b.t===420)t.say('siadaj',z)
    if(!b.sat&&b.t===700){t.say('kubek2',z);t.pose(z,'wave')}
    if(!b.sat&&b.t===840)t.pose(z,'')
    // The room leaves piece by piece, whatever you do.
    const age=b.sat?b.t-b.sat:0,v=b.sat?age:b.t*.45
    dom.gone=Math.min(5,Math.floor(v/75))
    if(dom.gone>b.wall){b.wall=dom.gone;const w=t.who(b.wall%2?'t1':'t2');if(w){w.hold=['','plank','window','roof','shelf','table'][b.wall];t.walk(w,b.wall%2?4600:3650+b.wall*40,1.8);if(b.wall<5)t.npc(b.wall%2?'monter':'tragarz',b.wall%2?3060:3580,undefined,{tag:b.wall%2?'t2':'t1',f:b.wall%2?1:-1})}t.emit('creak',3300,400)}
    if(b.sat&&!b.done){
     t.all.forEach(p=>{if(Math.abs(p.x-3330)<110&&Math.abs(p.vx)<.6&&!p.act)p.pose='sit';else p.pose=''})
     if(!near){b.done=2;t.say('bezherbaty',z)}
     else{
      if(age===110)t.say('herbata1',z);if(age===250){t.say('herbata2',z);t.emit('tea',3420,540)}
      if(age===430)t.say('herbata3',z)
      if(age===300)t.heal(.5)
      if(age>620){b.done=1;t.f.zofia=1;t.save();t.heal(1);t.emit('tea',3380,540)}
     }
     if(b.done)t.all.forEach(p=>p.pose='')
    }
    if(b.done===1&&b.t-b.sat<900)t.cue()
    if(t.p.x>3640||b.t>2400){t.all.forEach(p=>p.pose='');if(!b.sat)t.say('bezherbaty',z);t.go('pierscienie')}
   }},
  // Holes, rings and washing. The country is leaving faster than you are.
  pierscienie:{map:'a',at:3660,check:true,
   set(t){gone(t,3200)},
   start(t){t.mood(2);t.tune('tail');t.tip('kolko',600);t.goal(5000);t.g.edge=Math.max(t.g.edge||0,3200);t.g.edgeHot=1},
   step(t,b){
    chase(t,2,4700)
    if(t.p.y>640&&!b.low){b.low=1;b.falls=(b.falls||0)+1}else if(t.p.y<600)b.low=0
    // Two falls and the country lends one more plank.
    if(b.falls>1&&!b.plank){b.plank=1;t.solid(4690,560,96,16,1);t.emit('plank',4738,560)}
    if(b.t>90&&(b.t<900||b.falls)&&t.p.x>3640&&t.p.x<4300&&!t.now('hook'))t.cue('hold');else t.cue()
    if(t.p.x>5010){t.cue();t.go('drzwi')}
   }},
  // Somebody runs away with a door. Whether that is your business is your business.
  drzwi:{map:'a',at:5020,check:true,
   set(t){gone(t,4640)},
   start(t,b){t.g.edgeHot=0;t.mood(1);t.npc('sasiad',5090,undefined,{tag:'dziadek',size:.92,f:1});const p=t.foe('drzwiarz',5330,undefined,{meek:1,tag:'drzwi',hp:60,f:1});p.hold='door';b.p=p.id;b.st=0;t.say('drzwi','dziadek');t.goal(6000)},
   step(t,b){
    chase(t,1.1,4900)
    const p=t.s.players.find(q=>q.id===b.p),old=t.who('dziadek')
    if(b.st===0&&p){
     const d=p.x-t.p.x;p.go={x:6060,v:b.t<70?0:d<170?4.6:d<330?3.7:2.4,f:1};if(b.t<70)p.go=null
     p.inv=0
     if(p.hp<p.max-1||p.held>=0||p.stun){b.st=1;b.at=b.t;p.inv=0}
     if(p.x>6030){b.st=3;b.at=b.t;t.f.door=1;t.gone(p);t.say('uciekl');t.save()}
    }
    if(b.st===1){
     if(p.dead||!t.s.players.includes(p)){b.st=2;b.at=b.t;t.f.door=2;t.save();return}
     p.go=null
     if(p.held<0&&!p.stun&&!p.down&&p.ground>=0&&b.t-b.at>30){p.team=0;p.npc=1;p.hold='';p.f=Math.sign(t.p.x-p.x)||1;t.pose(p,'kneel');b.box=t.put('doorprop',p.x+46,undefined).id;b.st=1.5;b.at=b.t;t.say('dobra',p)}
    }
    if(b.st===1.5){
     const q=t.prop(b.box)
     if(t.use(q.x,'Weź drzwi')){b.st=2;b.at=b.t;t.take(q);t.f.door=2;t.save();t.say('oddane',p);t.pose(p,'');if(old){old.hold='door';old.x=Math.max(old.x,t.p.x-500)};t.walk(p,p.x+60,1)}
     else if(Math.abs(t.p.x-q.x)>380||b.t-b.at>900){b.st=3;b.at=b.t;t.take(q);p.hold='door';t.pose(p,'');t.f.door=1;t.save();t.say('wzial',p);t.walk(p,p.x+(t.p.x>p.x?-900:1600),4)}
    }
    if(t.p.x>5880)t.go('drabina')
   }},
  // A man, a suitcase, a tree and a ladder.
  drabina:{map:'a',at:5890,check:true,
   set(t){gone(t,5100)},
   start(t,b){
    t.mood(1);t.goal(6000);crowd(t,6480,7000,7,{shoes:0});for(const p of t.s.players)if(p.tag==='tlum'&&p.ph===14)p.shoes=1
    const k=t.ladder('kluska',6150,598,{tag:'kluska',v:0,to:806,reach:-1,shoes:1,luggage:1,f:-1});k.part.stop=1;k.hold='tree';b.m=k.id
    t.put('ladder',6150,600,{len:220});b.go=0
   },
   step(t,b){
    chase(t,.9,5400)
    const k=t.s.players.find(q=>q.id===b.m),q=k.part
    if(!b.go){if(t.p.x>5905){b.go=b.t;q.stop=0;q.v=.5;t.say('drabina')}return}
    const age=b.t-b.go
    if(!b.done&&q.st==='climb'){t.cam({x:6090,y:560,k:.05})
     if(age>40)t.cue('tap')
     if(age>330&&!b.olek){b.olek=1;const o=t.npc('olek',6420,undefined,{f:-1});Object.assign(q,{was:'climb',st:'reel',by:o.id,x:k.x,y:k.y,r:0,late:age});t.emit('snag',k.x,k.y-30,{a:o.id,b:k.id,n:1})}
    }
    if(q.st==='safe'&&!b.done){b.done=b.t;t.cue();(t.hab.kl??=[]).push(b.olek?-1:age);k.hold='tree';if(b.olek)t.say('olek','olek')}
    if(!b.done)return
    const n=b.t-b.done
    for(const p of t.s.players)if(p.tag==='tlum')t.pose(p,'cheer')
    if(n===20){t.emit('clap',6600,500);t.pose(k,'sit');t.cam({x:k.x,y:500,z:1.5,k:.06});t.hold()}
    if(n===(b.olek?190:80)){t.g.still=1;t.talk(b.olek?'kluska2':'kluska')}
    if(n===(b.olek?196:86)){t.put('spill',k.x+50,600);t.pose(k,'bow');t.emit('clap',6600,500);t.say('tysiac','sasiadka')}
    if(n>(b.olek?420:310)){t.g.still=0;t.cut('wieczor')}
   }},
  // Everything stops.
  wieczor:{map:'b',at:660,check:true,f:-1,
   set(t){straz(t)},
   start(t){t.g.still=1;t.hush(1);t.cam({x:380,y:470,z:.92})},
   step(t,b){
    if(b.t===70)t.card('NISKIE GWIAZDY','')
    if(b.t>70&&b.t<230)t.cam({x:380-(b.t-70)*.6,y:470,z:.92})
    if(b.t===300){t.g.still=0;t.hush(0);t.tune('lamp');t.cam();t.go('budka')}
   }},
  budka:{
   start(t){t.goal(1180)},
   step(t,b){
    const f=t.f,br=t.who('bronia'),pi=t.who('pipa')
    if(!b.hi&&t.near(t.p,1180,230)){b.hi=1;t.say('straz',br)}
    if(t.use(1240,b.medal?'Bronia':'Usiądź z Bronią')){if(!b.medal){b.medal=1;t.talk('medal');t.goal(2600);t.tip('')}else t.talk('medal2')}
    // An open hand, long before anybody needs one.
    if(b.medal&&!b.rece&&br){if(t.near(t.p,br.x,90)){b.zimno=(b.zimno||0)+1;if(b.zimno===200)t.say('zimno',br);if(b.zimno>200)t.cue('hold')}else if(b.zimno>200)t.cue();if(t.offer(br)>50){b.rece=1;t.cue();t.say('rece',br);t.emit('took',br.x-20,540);t.heal(1)}}
    if(t.use(1130,'Dwa kubki',undefined,44))t.talk('kubki')
    if(t.use(980,'Ściana złapanych',undefined,50))t.talk('sciana')
    if(t.use(1560,'Olek'))t.talk('olek2')
    if(t.use(1840,'Stara deska',undefined,54)){t.talk('deska');f['find.p1']=1;t.save()}
    if(t.use(620,'Pipa',undefined,70)){t.talk(b.pi?'pipa2':'pipa');b.pi=(b.pi||0)+1;if(b.pi>1){b.star=b.t}}
    // Stay a little and the third light from the left answers.
    if(t.near(t.p,620,90)&&(b.stay=(b.stay||0)+1)===420||b.star&&b.t-b.star===200&&!b.wink){b.wink=b.t;t.g.wink=t.time;t.emit('lampon',300,430,{n:.3})}
    if(b.wink&&b.t-b.wink===70&&t.near(t.p,620,240))t.say('mruga')
    if(b.medal&&t.use(2560,'Wskocz na wóz',undefined,90)){t.say('dalej',br);b.off=b.t;t.g.still=1;t.all.forEach((p,i)=>t.push(p,4,-11));t.emit('whistle',2560,400)}
    if(!b.medal&&t.near(t.p,2560,120)&&!b.wait){b.wait=1;t.say('medal2',br)}
    if(b.off){const w=t.props('wagon')[0];if(b.t-b.off>30){w.x+=Math.min(6,(b.t-b.off-30)*.09);t.all.forEach((p,i)=>{p.x=w.x-20-i*50;p.vx=0;p.pose='sit'})}if(b.t-b.off===80)t.end()}
   }}
 }
})
function dom(t){t.put('dom',3330,600,{gone:0,small:1});t.npc('zofia',3420,undefined,{f:-1})}
function straz(t){
 t.put('hut',1180,600);t.put('wagon',2600,600);t.put('plankold',1840,600,{small:1});t.put('lamppost',2100,600,{small:1})
 t.npc('bronia',1262,undefined,{f:-1,pose:'sit'});t.npc('pipa',590,undefined,{f:-1});t.npc('olek',1560,undefined,{f:-1})
}
}
