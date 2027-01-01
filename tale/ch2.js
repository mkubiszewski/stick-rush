'use strict'
// Chapter 2. The road runs under the wagons: wagons stand still, the world slides (g.road, g.pace).
{
const base=(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes
const wagons=[[150,800],[1080,700,1240,320],[2080,800,2200,220,2560,200],[3010,800,3180,260],[4110,800],[5040,800,5200,240],[5970,960]]
const beds=wagons.map(([x,w])=>[x,600,w,44,0]),loads=wagons.flatMap(q=>q.slice(2).reduce((a,v,i)=>i%2?a:[...a,[v,470,q[3+i],16,1]],[]))
const SIGNS=['UWAGA NA TEN ZNAK','NISKO','NAPRAWDĘ NISKO','OSTRZEGALIŚMY','TEN TEŻ','KONIEC ZNAKÓW','PRAWIE']
function ride(t,v){const g=t.g;g.pace=(g.pace||0)+(v-(g.pace||0))*.02;g.road=(g.road||0)+g.pace
 // The road is hard and faster than anybody's legs.
 for(const p of t.all)if(p.y>716&&p.ground<0){t.emit('foam',p.x,720);p.y=900}}
function sign(t,high,i){t.threat({k:'sign',x:t.p.x+1050,y:high?372:512,w:44,h:high?100:88,warn:64,live:260,vx:-9.5,dmg:9,push:-9,all:1,n:i,high:high?1:0});t.emit('knock',t.p.x+400,400)}
const riders=t=>{t.npc('bronia',6190,undefined,{f:-1,pose:'sit'});t.npc('olek',6330,undefined,{f:-1});t.npc('kluska',6450,undefined,{f:-1,shoes:1,pose:'sit',luggage:1}).hold='tree'}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch2',name:'Furmani',first:'siano',tune:'wagons',
 people:{furman:['Furman','#b5774a','cap'],woznica:['Woźnica','#8fa07a','straw']},
 foes:{
  woz:{...base.zbir,col:'#a8643c',hat:'cap',hp:42},
  chudy:{...base.noz,col:'#c98f45',hat:'cap',hp:36},
  worek:{...base.osil,col:'#8c5a48',hat:'beard',hp:115},
  dyszelek:{...base.elita,col:'#b5774a',hat:'cap',hp:120,size:1.12,poise:30,gap:150},
  bec:{hp:270,speed:.72,size:1.42,dmg:.8,col:'#c98a5a',hat:'horns',boss:true,title:'Mama Bęc',sub:'karczma „Pod Łopatkami”, dziś pomidorowa',plans:[['hook','axe'],['jab1','jab2','launch']],gap:160,poise:64,phases:[['stol','combo'],['zupa','stol','rush'],['rush','zupa','leap','stol']]}
 },
 // The cook's own holds.
 moves:{
  stol(t,p,q,foe,phase){
   p.vx*=.8;if(q.age===1)p.pose='carry'
   if(q.age<34){p.warn=34-q.age;p.hold='table';return}
   if(q.age===34){p.hold='';p.warn=0;q.lock=1;t.emit('swing',p.x,p.y-60,{a:p.id,k:'throw'});t.threat({k:'table',x:p.x+p.f*70,y:532,w:70,h:68,warn:1,live:150,vx:p.f*(8+phase),dmg:15,push:p.f*9,by:p.id})}
   if(phase&&q.age===62)t.threat({k:'bowl',x:p.x+p.f*50,y:436,w:44,h:60,warn:1,live:150,vx:p.f*10,dmg:10,by:p.id})
   return q.age>84
  },
  zupa(t,p,q,foe){
   p.vx*=.8;if(q.age===1){p.hold='pot';p.warn=30}
   if(q.age<30){p.warn=30-q.age;return}
   if(q.age===30){p.hold='';p.warn=0;const x=t.clamp(foe.x-170,t.g.l+10,t.g.r-350);t.g.soup=t.solid(x,598,340,6,4,{look:'soup',till:t.time+420}).id;t.emit('splash',x+170,590)}
   return q.age>56
  }
 },
 maps:{
  a:{sky:'wagons',w:6930,solids:[...beds,...loads],hooks:[[1930,320],[2945,330],[3960,310],[4975,330],[5905,330]]},
  b:{sky:'wagons',name:'Postój',w:2200,solids:[[-100,600,2400,44,0],[1120,470,240,16,1]],hooks:[]},
  c:{sky:'wagons',name:'Pod Łopatkami',w:1900,solids:[[-100,600,2100,44,0],[250,455,170,16,1],[1480,455,170,16,1]],hooks:[[950,300]]}
 },
 tips:{znaki:'Wysoki znak: zejdź niżej. Niski: przeskocz.',sworzen:'Szarfą wyrwij czerwony sworzeń.',zupa:'Zupa jest śliska. Dla wszystkich.'},
 lines:{
  hej:[['woznica','Witamy na wozie z sianem!','joy'],['woznica','Trzeci dzień nikt nie pyta, co wiozę w tej skrzyni.','sly']],
  skrzynia:[['ja','A co jest w skrzyni?','ask'],['woznica','…No i liczę od nowa.','resign']],
  abordaz:[['woz','Dyszel pozdrawia! Odczepiamy wasze wozy!','sly'],['ja','Niby po co?!','anger'],['woz','Kto pierwszy na postoju, ten staje w cieniu!','proud']],
  worek:[['worek','Ja tylko niosę worek. Ale jak trzeba, mogę nim machnąć.','focus']],
  kapusta:[['kluska','Dzień dobry! Jadę jako żywy eksponat!','hum'],['kluska','Podobno jestem dowodem na pani talent. Głupio było odmówić.','resign']],
  znaki:[['woznica','Głowy w dół!','fear']],
  znaki2:[['chudy','Jaki zna—','ask']],
  dyszel:[['dyszel','Z drogi, wozy z sianem! Dyszel jedzie!','proud'],['ja','Przecież droga jest jedna!','focus'],['dyszel','Dlatego jadę górą!','sly']],
  dyszel2:[['dyszel','To był mój ulubiony wóz! Nawet miał imię!','anger']],
  dyszel3:[['dyszel','Krystynę też odczepiłaś?!','awe']],
  wygrana:[['dyszel','Dobra, cień jest twój. Ja i tak się nie opalam.','resign']],
  przegrana:[['dyszel','Pomacham wam z cienia!','sly'],['ja','…','resign']],
  rownia:[['rownia','Dobry wieczór, Urząd Prostowania. Proszę stać prosto.','focus'],['ja','Przecież stoję.','focus'],['rownia','Pani tak. Mówiłam do latarni.','hum']],
  rownia2:[['rownia','Deski: trzysta dwanaście. Kapusty: czterdzieści. Eksponat: jeden.','focus'],['kluska','Dzień dobry.','hum'],['rownia','Eksponaty proszone są o ciszę.','focus']],
  liczy:[['rownia','…siedem, osiem, dziewięć. Dziewięć.','sad'],['ja','Co pani tak liczy?','ask'],['rownia','Nic. Komary.','focus']],
  liczy2:[['rownia','Mówiłam: komary. Dobranoc.','resign']],
  jablko:[['olek','Znowu się toczy. Kładę je prosto, a ono ucieka w lewo.','ask'],['ja','Może ma tam coś do załatwienia.','sly']],
  piosenka:[['bronia','Hej, toczy się wóz, hej, trzeszczy mu oś…','joy'],['olek','Dalej jest gorzej. Dalej śpiewa o koniach.','resign']],
  bronia:[['bronia','Spójrz na pana Kluskę. Dziewięć razy na krawędzi i nigdy nie narzekał.','hum'],['ja','Bo zawsze zdążyłam.','proud'],['bronia','Właśnie. Bo zawsze zdążyłaś.','sad']],
  spij:[['bronia','Kładź się spać. Rano znów ruszamy w stronę Czoła.','tired']],
  gdzie:[['olek','Iga? Nasz eksponat zszedł z wozu!','fear']],
  mam:[['ja','Mam pana! Już dziesiąty raz!','proud'],['kluska','…Dziękuję.','resign'],['ja','Okrągła liczba!','joy'],['kluska','Tak. Też to zauważyłem.','sad'],['ja','Co panu wypadło z kieszeni?','ask'],['kluska','List. Do pani. Miałem go wysłać z domu, jak już bym —','sad'],['ja','Strasznie drobne literki. Przeczytam później!','sly'],['kluska','Nie ma pośpiechu. Teraz już naprawdę nie ma.','resign']],
  mam2:[['olek','Dziesiąty raz! Tym razem ja!','proud'],['kluska','…Dziękuję.','resign'],['ja','Znowu się zagapiłam.','resign'],['kluska','Pani patrzyła. A mało kto patrzy.','sad'],['ja','Co panu wypadło z kieszeni?','ask'],['kluska','List. Do pani. Miałem go wysłać z domu, jak już bym —','sad'],['ja','Strasznie drobne literki. Przeczytam później!','sly'],['kluska','Nie ma pośpiechu. Teraz już naprawdę nie ma.','resign']],
  bec:[['bec','To ty nigdy nikogo nie upuszczasz?','ask'],['ja','Od tysiąca dni.','proud'],['bec','Ładnie. A ja upuszczam zawodowo.','sly']],
  bec2:[['bec','Obie łopatki na deskach?','proud'],['ja','Obie. Wygrałam!','joy'],['bec','Wygrała zupa, ty jej tylko pomogłaś.','sly'],['bec','Sześć na dziesięć. Jutro ogórkowa — przyjdź głodna.','hum']],
  bec3:[['ja','Sześć?! Za co odjęłaś cztery punkty?','anger'],['bec','Za minę. Walczysz, jakbyś kogoś ratowała. Przede mną nie trzeba.','focus']],
  deska:[['ja','Na skrzyni ktoś odpisał: „JESTEM. A PAN KTO?”','hum'],['ja','„Pan”. No proszę, już sobie kogoś wyobraża.','joy']],
  znak:[['ja','„Do Czoła: 13 kilometrów. Jutro też.”','hum']]
 },
 notes:w=>[w.f.bec>=10?['Pod Łopatkami','Dziesięć na dziesięć. I z uśmiechem.']:w.f.bec>=8?['Pod Łopatkami','Osiem na dziesięć. Za poważnie.']:w.f.bec?['Pod Łopatkami','Sześć na dziesięć. Za minę.']:null],
 beats:{
  siano:{map:'a',at:330,check:true,
   set(t){t.g.road=0;t.g.pace=5;t.npc('woznica',820,undefined,{f:-1});t.put('crate',640,600,{small:1});crew(t);riders(t)},
   start(t,b){t.mood(0);t.goal(2000);t.all.forEach(p=>p.pose='sleep')},
   step(t,b){
    ride(t,5);if(b.t===46)t.all.forEach(p=>p.pose='');if(b.t===70)t.say('hej','woznica')
    if(t.use(640,'Skrzynia'))t.say('skrzynia','woznica')
    if(t.p.x>1000)t.go('abordaz')
   }},
  // Boarding. Nobody means it badly, everybody hits hard.
  abordaz:{map:'a',at:1130,check:true,
   set(t){t.g.road=0;t.g.pace=5;crew(t);riders(t)},
   start(t,b){t.mood(1);b.w=0},
   step(t,b){
    ride(t,6)
    if(b.w===0&&t.p.x>1130){b.w=1;t.lock(1080,1780);const a=t.foe('woz',1720);t.foe('woz',1640,300);t.foe('chudy',1100,240,{wait:80});t.say('abordaz',a)}
    if(b.w===1&&!t.foes.length){b.w=2;t.free();t.tip('');t.cue('hold');b.at=b.t}
    if(b.w===2&&(t.p.x>1830||b.t-b.at>500))t.cue()
    if(b.w===2&&t.p.x>2940)t.go('znaki')
    kapusta(t,b)
   }},
  // Signs at two heights. They hit everybody who does not read.
  znaki:{map:'a',at:3060,check:true,
   set(t){t.g.road=0;t.g.pace=6;crew(t);riders(t)},
   start(t,b){t.mood(1);t.lock(3010,3810);b.n=0;b.next=60;t.say('znaki','woznica');t.tip('znaki',600);t.g.bare=1},
   step(t,b){
    ride(t,7)
    if(!--b.next&&b.n<5){sign(t,[1,0,1,1,0][b.n],b.n%7);b.n++;b.next=[120,130,96,100,86,110,80,90,150][b.n-1]
     if(b.n===2)t.foe('chudy',3760,300,{wait:100});if(b.n===3)t.say('znaki2',t.foes[0]);if(b.n===4)t.foe('woz',3780,300)}
    if(b.n>=5&&!t.foes.length&&!t.g.haz.length){t.free();t.g.bare=0;t.heal(.3);t.go('wyscig')}
   }},
  // One road, two floors. Pull a pin and a wagon stays behind.
  wyscig:{map:'a',at:3560,check:true,
   set(t){t.g.road=0;t.g.pace=7;crew(t);riders(t);if(t.time>5)t.p.x=3560},
   start(t,b){
    t.mood(2);t.goal(4300);b.pulled=0;b.cars=[];b.on=0
   },
   step(t,b){
    ride(t,9)
    if(!b.on){if(t.p.x>4130){b.on=b.t;t.goal(null);t.g.l=4110;t.g.r=4910;t.say('dyszel');t.tip('sworzen',520)
      for(let i=0;i<3;i++){const x=3000-i*640,f=t.solid(x,430,520,30,1,{look:'upper',n:i}),r=t.put('pin',x+548,430,{silk:1,high:14,w:34,h:40,car:f.id});b.cars.push({f:f.id,pin:r.id,off:0,x})
       const p=t.foe(i===2?'dyszelek':i?'worek':'chudy',x+260,428,{wait:200+i*120,sees:1200,quiet:1});p.car=f.id}}
     return}
    const age=b.t-b.on,late=b.t-(b.mark||b.on)>680
    if(age===330)t.say('worek',t.foes.find(p=>p.kind==='worek'))
    if(!b.pulled&&age>400)t.cue(age%90<60?'tap':'')
    if(b.pulled&&!b.quiet){b.quiet=1;t.cue()}
    // His train overtakes above; what is cut loose falls back.
    for(const c of b.cars){
     const f=t.floor(c.f);if(!f)continue
     const v=c.off?-Math.min(9,(b.t-c.off)*.09):!late?Math.max(-1.2,Math.min(3,(4230-640*0-(f.x))*.008))*(1)+0:7
     const lead=b.cars.find(q=>!q.off),x=c.off?f.x+v:f.x+(late?7:(c===lead?t.clamp((4240-f.x)*.02,-2,6):t.clamp((t.floor(lead.f).x-650*b.cars.filter(q=>!q.off).indexOf(c)-f.x)*.04,-4,7)))
     t.move(f,x,430+Math.sin(b.t/22+c.x)*2)
     const r=t.prop(c.pin);if(r){r.x=f.x+548;r.y=f.y
      if(t.got(r.id)&&!c.off){c.off=b.mark=b.t;t.take(r.id);b.pulled++;t.emit('knock',f.x+520,430);t.emit('rip',f.x,430);t.shake(8);t.say(b.pulled===1?'dyszel2':b.pulled===2?'dyszel3':'wygrana')}}
     if(c.off&&f.x<2900||f.x>6900){for(const p of t.foes)if(p.car===c.f&&(p.x<3100||p.x>5200))t.gone(p);t.lift(f);if(r)t.take(r.id)}
    }
    const left=b.cars.filter(c=>t.floor(c.f)).length
    if(!left&&!b.end){b.end=b.t;t.f.dyszel=b.pulled>=2?1:0;if(b.pulled<2)t.say('przegrana');for(const p of t.foes)t.beat(p);t.free();t.goal(5200)}
    if(b.end&&b.t-b.end>50&&t.p.x>4960||b.end&&b.t-b.end>520)t.cut('postoj')
   }},
  // Evening. Somebody straightens the lamp, somebody sings.
  postoj:{map:'b',at:380,check:true,
   set(t){t.g.road=0;t.g.pace=0;t.put('fire',760,600);t.put('parked',1240,600);t.put('cage',560,600);t.put('apple',900,600,{small:1});t.npc('bronia',690,undefined,{pose:'sit'});t.npc('olek',860,undefined,{f:1,pose:'kneel'});t.npc('kluska',560,undefined,{pose:'sit',shoes:1}).hold='tree';t.npc('rownia',1500,undefined,{f:-1});t.npc('furman',1010,undefined,{f:-1,pose:'sit'});t.put('tiltlamp',1420,600,{small:1});t.put('plankold',1180,470,{small:1})},
   start(t,b){t.mood(0);t.tune('lamp')},
   step(t,b){
    const r=t.who('rownia'),l=t.props('tiltlamp')[0],a=t.props('apple')[0]
    if(b.t===60)t.walk(r,1450,1.3,-1);if(b.t===150){l.ok=1;t.emit('knock',1420,460)}
    if(b.t===170)t.walk(r,1010,1.4,-1)
    if(!b.a&&t.near(t.p,r,150)&&b.t>150){b.a=1;t.say('rownia',r)}
    // The apple rolls to the left, however often it is put back.
    const k=(b.t%420)/420;a.x=900-(k>.35?Math.min(1,(k-.35)*2.2)*150:0);if(b.t%420===2&&b.t>9)t.emit('knock',900,590)
    if(b.t===260)t.say('piosenka','bronia')
    if(t.use(560,'Eksponat'))t.say('kapusta','kluska')
    if(t.use(860,'Jabłko'))t.say('jablko','olek')
    if(t.use(1180,'Skrzynia',470)){t.say('deska');t.f['find.p2']=1;t.save()}
    if(b.a&&t.use(r.x,'Inspektor')){b.r=(b.r||0)+1;t.say(b.r===1?'rownia2':'liczy2',r);if(b.r===1){b.away=b.t}}
    if(b.away&&b.t-b.away===330)t.walk(r,1880,1.4,-1)
    if(b.away&&!b.count&&r.x>1850&&t.near(t.p,r,190)){b.count=1;t.say('liczy',r)}
    if(t.use(690,'Bronia')||!b.br&&b.t>2400&&t.quiet){t.talk('bronia');b.br=1}
    if(b.br&&!b.sleep&&(t.use(400,'Prześpij się')||b.t>5400)){t.say('spij','bronia');b.sleep=b.t;t.g.still=1;t.all.forEach(p=>p.pose='sleep')}
    if(!b.br&&b.t===60)t.goal(690)
    if(b.br&&!b.hint){b.hint=1;t.goal(400)}
    if(b.sleep&&b.t-b.sleep>100)t.cut('swit')
   }},
  // Morning. The wagon creeps past stone, and somebody counts on that.
  swit:{map:'a',at:6420,check:true,
   set(t){t.g.road=0;t.g.pace=0;t.npc('bronia',6190,undefined,{pose:'doze'});const o=t.npc('olek',6300,undefined,{f:1});t.put('ladder',6995,560,{len:260});const k=t.ladder('kluska',6995,552,{tag:'kluska',v:0,to:812,reach:-1,shoes:1,luggage:1,f:-1});k.part.stop=1;k.hold='tree'},
   start(t,b){t.mood(1);t.tune('wagons');t.goal(6900);t.say('gdzie','olek');t.g.still=0},
   step(t,b){
    const k=t.s.players.find(p=>p.kind==='kluska'),q=k.part,l=t.props('ladder')[0]
    if(!b.done)t.cam({x:6800,y:540,k:.05})
    if(!b.go&&(t.p.x>6620||b.t>300))b.go=b.t
    if(b.go&&!b.done&&q.st==='climb'){
     q.stop=0;q.v=.52;const age=b.t-b.go;if(age>30)t.cue('tap')
     if(age>330){b.olek=1;const o=t.who('olek');Object.assign(q,{was:'climb',st:'reel',by:o.id,x:k.x,y:k.y,r:0,late:age});o.x=6800;t.emit('snag',k.x,k.y-30,{a:o.id,b:k.id,n:1})}
     b.age=age
    }
    if(q.st==='safe'&&!b.done){b.done=b.t;t.cue();(t.hab.kl??=[]).push(b.olek?-1:b.age);t.pose(k,'sit');t.hold();t.cam({x:k.x,y:500,z:1.45,k:.06})}
    if(!b.done)return
    const n=b.t-b.done
    if(n===50){t.f.letter=1;t.save();t.talk(b.olek?'mam2':'mam')}
    if(n===56){t.pose(t.who('bronia'),'cheer');t.emit('clap',6300,500)}
    if(n>130)t.cut('karczma')
   }},
  // An inn on wheels blocks the road, a door is kicked, a table arrives.
  karczma:{map:'c',at:420,check:true,
   set(t){t.g.road=0;t.g.pace=0;t.put('inn',1180,600);const p=t.npc('bec',1180,undefined,{f:-1,size:1.42,tag:'mama'});p.hold='soupbowl';t.npc('olek',160);t.npc('bronia',90)},
   start(t,b){t.mood(0);t.tune('inn');t.g.crew=1;b.f=0},
   step(t,b){
    const m=t.who('mama')
    if(!b.f){
     if(b.t===20)t.walk(m,900,1.5,-1)
     if(b.t>70&&(t.near(t.p,m,240)||b.t>300)&&!b.talk){b.talk=1;t.talk('bec')}
     else if(b.talk){t.gone(m);t.put('bowl',1010,600,{small:1});b.f=1;t.lock(140,1760);const f=t.foe('bec',m.x);f.f=-1;t.mood(2);b.id=f.id}
     return
    }
    // Soup dries, or is eaten.
    const s=t.floor(t.g.soup);if(s&&s.till<t.time)t.lift(s);if(s&&!b.tip){b.tip=1;t.tip('zupa',300)}
    const p=t.s.players.find(q=>q.id===b.id);if(p&&!p.dead){b.x=p.x;return}
    if(!b.won){b.won=b.t;t.mood(0);t.g.haz=[];if(s)t.lift(s);const q=t.npc('bec',t.clamp(b.x,300,1500),undefined,{size:1.42,tag:'mama',pose:'sleep',f:-1});t.f.bec=6;t.save();t.heal(1);t.free();return}
    const n=b.t-b.won
    if(n===90)t.talk('bec2')
    if(n===96){t.pose(m,'');t.props('inn')[0].mark=6;t.emit('knock',1180,500);t.goal(1760)}
    if(n>100){if(t.use(m.x,'Mama Bęc'))t.say('bec3');if(t.use(1700,'Dalej',undefined,120)||t.p.x>1840)t.end()}
   }}
 }
})
function crew(t){t.put('cage',4600,600);t.put('driver',6860,600)}
// The exhibit goes by, waving.
function kapusta(t,b){
 if(b.w>=2&&!b.cage){b.cage=1;const q=t.put('cagego',1200,360);b.cg=q.id;const p=t.npc('kluska',1200,352,{tag:'eksponat',pose:'wave',shoes:1});p.part={st:'down',a:0};b.kid=p.id;t.say('kapusta',p)}
 const q=t.prop(b.cg||0);if(!q)return
 q.x+=2.6;const p=t.s.players.find(o=>o.id===b.kid);if(p){Object.assign(p,{x:q.x,y:352,vx:0,vy:0,ground:0})}
 if(q.x>3300){t.take(q.id);t.gone(p)}
}
}
