'use strict'
// Side chapter 2. Eight boards, one wall, two people. Boards are props 'list' with a number; t.g.got says which are on the back.
{
const {sin,cos,abs,min,max,sign,floor,PI}=Math
const ROAD=[700,2900],WALL=750,PIVOT=[700,170],LEN=372
const SPOTS=[1360,210,1120,130,1280,290,1200]
const has=(t,i)=>t.g.got.includes(i)
const bits=(t,p)=>t.s.pads[p.id]?.b||0
const hits=(t,p)=>t.now('swing',e=>e.a===p.id&&e.k!=='scarf')
function dress(t){if(t.time%60===0)t.heal(.2);for(const p of t.all)p.hold=t.g.got?.length||t.g.niesie?'listy':''}
// A board is taken by whoever comes close enough.
function pick(t){
 for(const q of t.props('list'))if(!has(t,q.i))for(const p of t.all)if(abs(p.x-q.x)<58&&abs(p.y-40-q.y)<92){t.g.got.push(q.i);t.g.new=t.time;t.take(q);t.emit('catch',q.x,q.y);t.say('l'+q.i);break}
 dress(t)
}
function room(t,wall=0){
 t.g.rows=wall;t.put('kuchnia',300,600,{small:1});t.put('warsztat',1130,600,{small:1});t.put('sciana',WALL,600,{small:1})
 t.npc('halina',400,undefined,{f:-1,pose:''});t.npc('teodor',1090,undefined,{f:1})
}
// Two people who have not spoken for years make a lot of noise about it.
function war(t,every=150){
 const n=t.time%every,h=t.who('halina'),e=t.who('teodor')
 if(n===20){t.emit('bellbig',300,520);t.g.gar=t.time;if(h)t.pose(h,'arms')}
 if(n===44&&h)t.pose(h,'')
 if(n===70||n===84){t.emit('knock',1130,540);t.g.mlot=t.time;if(e)t.pose(e,'arms')}
 if(n===104&&e)t.pose(e,'')
}
// Close enough to read a wall.
const zoom=t=>t.cam({x:t.clamp(t.p.x,430,1080),y:450,z:1.45,k:.08})
const near=(t,x,r)=>t.all.some(p=>abs(p.x-x)<r)

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'s2',name:'Deska',first:'skargi',tune:'lamp',side:1,near:'ch7',knot:false,open:w=>w.done.includes('ch7'),
 people:{halina:['Pani Halina','#b5524a','bun',.94],teodor:['Pan Teodor','#5f8a7c','beard',1.02],wozak:['Wozak','#8f7a5c','cap',1.06]},
 maps:{
  a:{sky:'wagons',name:'Zajezdnia',w:3500,solids:[[-200,600,900,44,0],[1690,600,170,44,0],[2900,600,900,44,0],[3000,492,110,14,1]],hooks:[]},
  c:{sky:'wagons',name:'Skład desek',w:2700,solids:[[-200,600,560,44,0],[1050,600,2000,44,0],[150,292,150,14,1],[1110,292,150,14,1],[1905,250,190,14,1],[1545,150,120,14,1]],hooks:[]},
  b:{sky:'wagons',night:true,name:'604',w:1500,solids:[[-200,600,1900,44,0]],hooks:[]}
 },
 tips:{
  wozy:'Wozy jadą w prawo, kosze wracają. Zbierz trzy deski.',
  ramie:'Przed szlabanem skacz albo siedź wysoko.',
  bujaj:'LEWO i PRAWO w rytm. Na szczycie SKOK.',
  hust:'Stań na desce i pociągnij linę SZARFĄ.',
  hust2:'Na samym końcu lecisz daleko. Bliżej beczki wysoko.',
  wstaw:'Ułóż rozmowę po kolei, od góry.',
  rysuj:'LEWO, PRAWO: wybierz. ATAK: wytnij.',
  pukaj:'Zapukaj: ATAK, trzy razy.',
  odpukaj:'Odpukaj tyle samo.'
 },
 lines:{
  wejdz:[['halina','Wchodź, kochana. Zupa jest, tylko ściany nie ma.','hum'],['halina','Rano ją zabrali, była na liście. Osiem desek, a na nich moje listy!','anger'],['ja','Listy na desce?','ask'],['halina','Mam przyjaciela. Daleko mieszka, odpowiedź idzie tysiąc dni.','relief']],
  stuka:[['halina','A za ścianą ten sąsiad. Dziewiętnaście lat stuka! Idź, sama posłuchaj.','anger']],
  stuka2:[['halina','Mój przyjaciel nigdy w życiu by tak nie stukał.','proud']],
  teo:[['teodor','Pani w sprawie ściany? Nareszcie.','relief'],['teodor','Za kocem ktoś gotuje od dziewiętnastu lat. Głównie pokrywkami.','anger'],['ja','A te listy na deskach?','ask'],['teodor','Od przyjaciółki z daleka. Bardzo cicha osoba.','relief']],
  teo2:[['teodor','Osiem desek. Znaczy siedem — ósmej jeszcze nie napisałem.','hum']],
  ide:[['ja','Siedem desek, dwie strony. Zaraz wracam — proszę się nie pozabijać.','focus']],
  wozak:[['wozak','Deski? Pojechały. Wszystkie jadą, taki już mają zawód.','hum'],['wozak','Jak pani którą złapie, to jest pani.','sly']],
  wozak2:[['wozak','Ja tylko wożę deski, nie czytam ich.','resign']],
  l1:[['ja','„JEST TAM KTO?”','hum']],
  l2:[['ja','„JESTEM. A PAN KTO?”','hum']],
  l3:[['ja','„NIE PAN. HALINA. LUBI PAN ZUPĘ?”','joy']],
  l4:[['ja','„LUBIĘ. TEODOR. OGÓRKOWĄ.” …Teodor?','ask']],
  l5:[['ja','„OGÓRKOWA TO KWAŚNA WODA.”','joy']],
  l6:[['ja','„PRZEPRASZAM. MOŻE BYĆ POMIDOROWA. JESTEM NA 604.”','joy']],
  l7:[['ja','„JA TEŻ NA 604. OD KTÓREJ STRONY?”','ask'],['ja','Od której… Oj. Oj, proszę państwa.','awe']],
  dzwig:[['wozak','Dźwig stoi, dźwigowy poszedł na obiad.','hum'],['wozak','Niech się pani pobuja. On robi to samo, tylko mu za to płacą.','sly']],
  worek:[['wozak','Tak wrzucamy worki na dach. Raz poleciał kot — wrócił szybciej niż worek.','hum']],
  lot:[['wozak','Kot lądował lepiej.','sly']],
  mam:[['ja','Siedem desek! Wracam, zanim któreś z nich coś ugotuje.','focus']],
  zaczyn:[['ja','Proszę pani, a on nie mieszka czasem pod 604?','sly'],['halina','Pod 604 mieszkam ja. I ten od stukania.','anger'],['ja','No właśnie.','sly'],['halina','No właśnie!','anger']],
  w1:[['teodor','To od niej. Pierwsza — wisiała nad moim łóżkiem.','relief']],
  w2:[['halina','A to od niego. Od razu widać, że kulturalny.','proud']],
  w3:[['teodor','Tu się przedstawiła. Musiałem wtedy usiąść.','awe']],
  w4:[['halina','Ogórkowa. No trudno, nikt nie jest doskonały.','resign']],
  w5:[['teodor','Tu się obraziłem. Na trzy lata — krócej się nie dało.','proud']],
  w6:[['halina','Przeprosił! Ten za ścianą ani razu nie przeprosił.','joy']],
  w7:[['teodor','Ta przyszła wczoraj. Czytam ją i czytam.','hum'],['ja','I co?','ask'],['teodor','I ktoś mi ciągle stuka garnkami!','anger']],
  zle1:[['halina','Nie po kolei, kochana. Najpierw się pyta, potem gotuje.','focus']],
  zle2:[['teodor','Nie w tym miejscu. Teraz to by było niegrzeczne.','focus']],
  osma:[['teodor','Ósma deska. Słowa już mam: „OD TWOJEJ. PUKAM.”','focus'],['teodor','Zostało puste miejsce, a mnie się ręce trzęsą. Pani coś wytnie.','sad']],
  ladne1:[['teodor','Talerz i para. Ona od razu zrozumie.','relief']],
  ladne2:[['teodor','Ręka. Trochę jak grabie, ale moja.','hum']],
  ladne3:[['teodor','Dwa okna. Jedno krzywe — to moje.','relief']],
  zapukaj:[['teodor','Napisałem „pukam”, to chyba wypada zapukać.','fear'],['teodor','Niech pani zacznie. Ja przez dziewiętnaście lat waliłem za mocno.','resign']],
  dosc:[['halina','Znowu! Proszę nie stukać! Napiszę na pana skargę — na desce!','anger']],
  czyta:[['halina','„Od twojej…”','awe']],
  czyta2:[['halina','„…Pukam.”','awe']],
  cisza:[['teodor','Przestała stukać garnkami. Czemu nie stuka?','fear']],
  odp:[['teodor','To do mnie. Odpowiedź. I to od razu!','awe']],
  sam:[['teodor','To teraz ja sam. Lekko.','focus']],
  zupa:[['halina','Gorąca. Niech pan dmucha.','relief']],
  pomid:[['teodor','Pomidorowa.','hum'],['teodor','…','sad'],['teodor','Może być.','relief']],
  jutro:[['halina','Jutro będzie ta kwaśna woda.','sly']],
  dalej:[['ja','To teraz mogą państwo po prostu porozmawiać.','relief'],['teodor','Tak od razu? Nie, nie — człowiek się przyzwyczaił.','hum'],['halina','Napiszę wszystko jeszcze raz, ładniej, i poślę wozem.','joy']],
  dalej2:[['teodor','Tysiąc dni. Akurat zdążę się ogolić.','joy']]
 },
 beats:{
  // A blanket where a wall was.
  skargi:{map:'b',at:230,check:true,
   set(t){t.g.bare=1;t.g.got=[];t.g.niesie=0;room(t);t.g.koc=1},
   start(t,b){t.mood(0);b.h=0;b.te=0;t.goal(WALL)},
   step(t,b){
    zoom(t);if(!t.g.say&&b.t>200)war(t)
    if(b.t===24)t.say('wejdz','halina')
    if(b.t>60&&t.use(400,'Halina',undefined,60)){t.say(b.h?'stuka2':'stuka','halina');b.h=1}
    if(!b.te&&near(t,1000,90)){b.te=b.t;t.say('teo','teodor');t.goal(1430)}
    if(b.te&&b.t-b.te>200&&t.use(1090,'Teodor',undefined,60))t.say('teo2','teodor')
    if(b.te&&b.t-b.te>240&&near(t,1430,60)){t.say('ide');t.emit('door',1450,560);t.cut('wozy')}
   }},
  // One lane goes to the Front, one comes back empty.
  wozy:{map:'a',at:300,check:true,
   set(t){t.g.bare=1;t.g.got=[];t.put('sklad',560,600,{w:200});t.put('sklad',3010,600,{w:200,r:1});t.npc('wozak',430,undefined,{f:1});t.put('szlaban',1450,600);t.put('szlaban',2330,600);t.put('zerdz',1775,600,{small:1})},
   start(t,b){
    t.mood(1);t.goal(660);t.tip('wozy',420);b.w=[];b.kos=[]
    for(let i=0;i<7;i++){const h=[60,130,60,130,60,60,130][i],x=430+i*350;b.w.push(t.solid(x,600-h,200,14,1,{look:'wozek',n:i,h}).id)}
    for(let i=0;i<6;i++)b.kos.push(t.solid(700+i*400,350,130,14,1,{look:'koszyk',n:i}).id)
    t.put('list',0,0,{i:1,na:b.w[3]});t.put('list',1775,268,{i:2});t.put('list',0,0,{i:3,na:b.kos[2]})
   },
   step(t,b){
    const all=t.g.solids,W=q=>all.find(s=>s.id===q)
    if(b.t===60)t.say('wozak','wozak');if(b.t>200&&t.use(430,'Wozak',undefined,60))t.say('wozak2','wozak')
    for(const id of b.w){const q=W(id);if(q.x>2960){q.x-=2450;q.dx=0}else t.move(q,q.x+1.7,q.y)}
    for(const id of b.kos){const q=W(id);if(q.x<560){q.x+=2400;q.dx=0}else t.move(q,q.x-1.9,350+sin((b.t+q.n*50)/40)*5)}
    for(const q of t.props('list'))if(q.na){const s=W(q.na);q.x=s.x+s.w/2;q.y=s.y-26}
    // Whoever has been looking for long gets some help from the wind.
    if(b.t>900&&b.t%300===0)for(const q of t.props('list'))if(q.na){const l=q.i===1?b.w:b.kos,s=l.map(W).sort((a,c)=>abs(a.x-t.p.x)-abs(c.x-t.p.x))[0];q.na=s.id;t.emit('gust',t.p.x,400)}
    // A bar with a red lamp. It does not look who is coming.
    for(const X of [1450,2330])for(const p of t.all)if(abs(p.x-X)<20&&p.y>500&&p.y<560&&!(p.zd>b.t)){p.zd=b.t+30;t.push(p,-8,-7);t.emit('stamp',X,480);t.tip('ramie',240)}
    pick(t);const n=t.g.got.length
    t.goal(n>=3?3060:t.p.x<720?660:t.p.x>2880?3055:has(t,2)?null:1775)
    if(t.p.x>2960&&n<3&&b.t%400===10)t.tip('wozy',240)
    if(n>=3&&t.p.x>3060)t.cut('zuraw')
   }},
  // The crane is off. The bundle is not.
  zuraw:{map:'c',at:120,check:true,
   set(t){t.g.bare=1;t.g.got=[1,2,3];t.put('zuraw',PIVOT[0],600,{h:480});t.npc('wozak',60,undefined,{f:1});t.put('beczka',1650,600);t.put('stosy',1330,600,{small:1});t.put('stosy',2420,600,{small:1,n:1});t.put('hustawka',1650,600,{a:0});t.put('worek',1770,250);t.put('lina',1420,470,{silk:1,keep:1,high:0,w:30,h:60})},
   start(t,b){t.mood(0);t.goal(340);b.a=.42;b.v=0;b.q=t.solid(600,540,200,18,1,{look:'wiazka'}).id;b.on={};t.put('list',205,250,{i:4});t.put('list',1200,250,{i:5})},
   step(t,b){
    const q=t.g.solids.find(s=>s.id===b.q);if(b.t===40)t.say('dzwig','wozak')
    let push=0
    for(const p of t.all){
     const o=b.on[p.id],k=bits(t,p),jump=(k&20)&&!(p.byl&20);p.byl=k
     if(p.wolny>b.t+16&&p.wolny<=b.t+26&&!o)p.vy=-11.5
     if(!o){if(p.ground>=0&&abs(p.x-q.x-100)<112&&abs(p.y-q.y)<16&&b.t>(p.wolny||0)){b.on[p.id]=1;t.emit('creak',q.x,300);t.tip('bujaj',420)}else continue}
     if(jump){delete b.on[p.id];p.wolny=b.t+26;p.pose='';const c=cos(b.a);p.y=q.y-6;p.vx=b.v*LEN*c*1.25+((k&2?1:0)-(k&1?1:0))*3;p.vy=-11.5;p.ground=-1;p.jumps=1;t.emit('plank',p.x,p.y);continue}
     push+=(k&2?1:0)-(k&1?1:0)
    }
    // Pushing with the swing helps, pushing against it does what it does everywhere.
    b.v+=-.00235*sin(b.a)+t.clamp(push,-1,1)*.00042;b.v*=Object.keys(b.on).length?.9985:.992;b.a+=b.v
    if(!Object.keys(b.on).length&&abs(b.a)<.42&&abs(b.v)<.019)b.v+=sign(b.v||1)*.0002
    if(abs(b.a)>1.02){b.a=sign(b.a)*1.02;b.v*=-.3}
    t.move(q,PIVOT[0]+sin(b.a)*LEN-100,PIVOT[1]+cos(b.a)*LEN);t.g.zur=b.a
    t.all.forEach((p,i)=>{if(b.on[p.id]){p.x=q.x+100+(i?i*34:0);p.y=q.y-.5;p.vx=0;p.vy=0;p.ground=-1;p.jumps=0;p.act=null;p.pose='arms';p.f=b.v>0?1:-1}})
    if(Object.keys(b.on).length)t.cam({x:700,y:400,z:.95,k:.06});else t.cam()
    pick(t);t.goal(has(t,4)&&has(t,5)?1400:has(t,5)?205:has(t,4)?1200:b.on[t.p.id]?null:t.p.x<700?340:1070)
    if(has(t,4)&&has(t,5)&&t.p.x>1320){t.cam();t.go('hustawka')}
   }},
  // A sack, a board, a barrel. And you.
  hustawka:{map:'c',at:1330,check:true,
   set(t){t.g.bare=1;t.g.got=[1,2,3,4,5];t.g.zur=0;t.put('zuraw',PIVOT[0],600,{h:480});t.npc('wozak',1960,undefined,{f:-1});t.put('beczka',1650,600);t.put('stosy',1330,600,{small:1});t.put('stosy',2420,600,{small:1,n:1});t.put('hustawka',1650,600,{a:0});t.put('worek',1770,250);t.put('lina',1420,470,{silk:1,keep:1,high:0,w:30,h:60})},
   start(t,b){t.mood(0);t.g.l=1080;t.goal(1540);b.m='wisi';b.n=0;b.lot=[];t.put('list',2000,208,{i:6});t.put('list',1605,108,{i:7});for(const p of t.all)p.pose=''},
   step(t,b){
    const w=t.props('worek')[0],h=t.props('hustawka')[0],l=t.props('lina')[0];b.n++
    if(b.t===30)t.tip('hust',460);if(t.who('wozak')?.x<1700)t.walk('wozak',1960,2)
    if(b.t===80)t.say('worek','wozak')
    const on=t.all.filter(p=>p.x>1512&&p.x<1646&&p.y>560)
    if(b.m==='wisi'){w.y=250;h.a+=(-.2-h.a)*.2;t.g.lina=0;if(l.tug===t.s.tick||l.szarp){b.m='spada';b.n=0;t.emit('wheel',1700,250)}else if(on.length&&b.t%60===0)t.cue('tap')}
    if(b.m==='spada'){t.cue();w.y=min(574,250+b.n*b.n*1.15);t.g.lina=min(1,b.n/16)
     if(w.y>=574){b.m='lezy';b.n=0;t.emit('quake',1770,590);t.shake(7)
      for(const p of on){const far=p.x<1580;b.lot.push({id:p.id,x:p.x,y:p.y,X:far?1985:1605,Y:far?248:148,n:0});t.emit('whistle',p.x,560);p.act=null}
      if(on.length&&!b.raz){b.raz=1;t.say('lot','wozak')}else if(!on.length&&!b.raz2){b.raz2=1;t.tip('hust',300)}}}
    if(b.m==='lezy'){h.a+=(.2-h.a)*.5;if(b.n>80){b.m='wciaga';b.n=0;t.emit('wheel',1700,250)}}
    if(b.m==='wciaga'){w.y=max(250,574-b.n*4);h.a+=(-.2-h.a)*.06;t.g.lina=max(0,1-b.n/80);if(w.y<=250)b.m='wisi'}
    for(const f of b.lot){const p=t.s.players.find(p=>p.id===f.id);if(!p){f.n=99;continue}f.n++;const k=min(1,f.n/54);p.x=f.x+(f.X-f.x)*k;p.y=f.y+(f.Y-f.y)*k-sin(k*PI)*150;p.vx=p.vy=0;p.ground=-1;p.act=null;p.jumps=2;t.pose(p,'flail');if(k===1){t.pose(p,'');p.y=f.Y-2;p.vy=1;f.n=99}}
    b.lot=b.lot.filter(f=>f.n<99)
    const a=has(t,6),c=has(t,7);pick(t);if(has(t,6)!==a||has(t,7)!==c)t.tip('hust2',360)
    t.goal(has(t,6)&&has(t,7)?2560:has(t,6)?1615:1540)
    if(has(t,6)&&has(t,7)){if(!b.mam&&!t.g.say){b.mam=1;t.say('mam')}if(t.p.x>2520)t.cut('sciana')}
   }},
  // It reads from the top, like every conversation.
  sciana:{map:'b',at:660,check:true,
   set(t){t.g.bare=1;t.g.got=[];t.g.niesie=0;t.g.koc=1;room(t,0);SPOTS.forEach((x,i)=>t.put('list',x,600,{i:i+1,stoi:1,small:1}))},
   start(t,b){t.mood(0);t.g.rows=0;b.zle=0;b.w=0;t.tip('wstaw',420);t.goal(null)},
   step(t,b){
    const g=t.g,next=g.rows+1;dress(t);zoom(t)
    if(!g.say&&!b.end)war(t,g.rows>4?420:240)
    if(!g.niesie){
     let q=null;for(const o of t.props('list'))if(abs(o.x-t.p.x)<40&&(!q||abs(o.x-t.p.x)<abs(q.x-t.p.x)))q=o
     g.czyta=q?.i||0
     if(q&&!b.end&&t.use(q.x,'Weź',undefined,40)){g.niesie=q.i;b.z=q.x;t.take(q);t.emit('plank',q.x,560);t.goal(WALL)}
    }else{
     g.czyta=0
     if(t.use(WALL,'Wstaw',undefined,170)){
      const i=g.niesie;g.niesie=0
      if(i===next){g.rows=i;g.stuk=t.time;t.emit('stamp',WALL,340+i*30);t.emit('knock',WALL,340);t.goal(null);b.at=b.t
       if(i===6)b.pyt=b.t+230
       t.say('w'+i,i%2?'teodor':'halina');if(i===7)b.end=b.t}
      else{b.zle++;t.put('list',b.z,600,{i,stoi:1,small:1});t.emit('rip',WALL,500);t.say(b.zle%2?'zle1':'zle2',b.zle%2?'halina':'teodor');t.goal(null)}
     }
    }
    if(b.pyt===b.t)t.say('zaczyn')
    if(b.end&&b.t-b.end>330)t.cut('osma')
   }},
  // Words he has. The corner is empty.
  osma:{map:'b',at:1000,check:true,
   set(t){t.g.bare=1;t.g.got=[];t.g.niesie=0;t.g.koc=1;room(t,7);t.g.l=950;const e=t.who('teodor');e.x=1230;e.f=-1},
   start(t,b){t.g.l=950;t.mood(0);t.hush(.4);b.c=0;b.n=0;t.g.deska={c:0,n:0,on:0};t.goal(1120);t.say('osma','teodor')},
   step(t,b){
    const g=t.g,p=t.p,d=g.deska
    if(!b.on){zoom(t);if(b.t>120&&(t.use(1130,'Dłuto',undefined,60)||b.t>2300)){b.on=b.t;d.on=1;t.mute();t.goal(null);t.tip('rysuj',600);t.emit('plank',1130,540)}return}
    if(b.end){if(b.t-b.end>200){g.l=0;t.hush(0);t.cut('pukanie')}return}
    t.all.forEach((q,i)=>{q.x=1064-i*40;q.vx=0;q.f=1});t.cam({x:1130,y:440,z:1.6,k:.08})
    const k=bits(t,p),dn=x=>(k&x)&&!((b.old||0)&x)
    if(!d.n){if(dn(1)){d.c=(d.c+2)%3;t.emit('beat',1130,500)}if(dn(2)){d.c=(d.c+1)%3;t.emit('beat',1130,500)}}
    // Eight cuts. Each one shows.
    if(b.t-b.on>20&&(dn(32)||dn(512)||b.t-b.on>1500&&b.t%40===0)){d.n++;d.at=t.time;p.act=null;t.emit('knock',1130,540);t.emit('plank',1130,540)
     if(d.n>=8){b.end=b.t;d.on=2;g.rys=d.c+1;t.f['find.p8']=1;t.flag('deska',d.c+1);t.cam();t.say('ladne'+(d.c+1),'teodor')}}
    b.old=k
   }},
  // Three times, lightly.
  pukanie:{map:'b',at:1000,check:true,f:-1,
   set(t){t.g.bare=1;t.g.got=[];t.g.niesie=0;t.g.koc=0;t.g.rys=t.f.deska||1;t.g.deska=null;room(t,8);const e=t.who('teodor');e.x=1110;e.f=-1;t.g.l=950},
   start(t,b){t.g.l=950;t.mood(0);t.hush(1);b.m='trzy';b.n=0;b.c=0;b.old=0;b.r=0;b.bl=0;b.last=0;t.goal(975);t.say('zapukaj','teodor')},
   step(t,b){
    const g=t.g,h=t.who('halina'),e=t.who('teodor');b.n++;if(b.m!=='dosc'&&b.m!=='koniec'||b.my&&b.m==='dosc')t.cam({x:b.m==='okno'&&b.n<860?830:t.clamp(t.p.x-40,850,1130),y:450,z:1.45,k:.06})
    const set=m=>{b.m=m;b.n=0;b.c=0;b.last=0}
    let me=0;for(const p of t.all)if(p.x<1070&&hits(t,p))me=1
    const knock=(x,side)=>{t.emit('knock',x,500);g.puk={x,at:t.time,side}}
    if(me&&['trzy','odp'].includes(b.m)&&b.n>20){b.c++;b.last=b.n;knock(935,1)}
    if(b.m==='trzy'){
     if(b.n===150)t.tip('pukaj',400)
     if(b.n===1500){t.say('sam','teodor');b.c=3;b.last=b.n}
     if(b.c>=3&&b.n-b.last>20){set('dosc');t.goal(null)}
    }else if(b.m==='dosc'){
     if(b.n===10){t.say('dosc','halina');t.cam({x:600,y:450,z:1.45,k:.06});h.f=1;t.emit('bellbig',300,520);g.gar=t.time}
     // She turns to throw something at the wall. The wall has a new line.
     if(b.n===190)t.walk(h,500,1.6)
     if(b.n===280){h.f=1;t.say('czyta','halina')}
     if(b.n===420)t.say('czyta2','halina')
     if(b.n===470){t.emit('late',480,560);g.lyzka=t.time}
     if(b.n===620){b.my=1;t.say('cisza','teodor')}
     if(b.n===800){set('ona');b.ile=2}
    }else if(b.m==='ona'){
     // Now she asks and you answer.
     const at=b.ile===2?[20,44]:b.ile===3?[20,44,84]:[30]
     if(at.includes(b.n)){knock(565,-1);t.pose(h,'arms')}if(at.includes(b.n-10))t.pose(h,'')
     if(b.ile===1){if(b.n===130)set('okno');return}
     if(b.n===at.at(-1)+20){if(!b.r)t.say('odp','teodor');t.tip('odpukaj',260);t.goal(975)}
     if(b.n===at.at(-1)+24)set('odp')
    }else if(b.m==='odp'){
     if(b.n===900){b.c=b.ile;b.last=b.n;t.say('sam','teodor')}
     if(b.c&&b.n-b.last>44){t.goal(null);if(b.c===b.ile||++b.bl>2){b.r++;b.ile=b.r===1?3:1;b.bl=0}set('ona')}
    }else if(b.m==='okno'){
     // One board slides aside. It is exactly as high as a plate.
     if(b.n===1){t.emit('creak',WALL,470);t.hush(0);t.tune('lamp')}
     g.okno=min(1,b.n/50);if(b.n===70){t.say('zupa','halina');t.emit('tea',WALL,470)}g.miska=t.clamp((b.n-80)/110,0,1)
     if(b.n===200)t.walk(e,1010,1.5)
     if(b.n===290){g.je=1;e.f=-1;t.emit('tea',985,540)}
     if(b.n===330)t.say('pomid','teodor')
     if(b.n===640)t.say('jutro','halina')
     if(b.n===800){t.say('dalej');t.goal(1430)}
     if(b.n===1150)g.pisza=1
     if(b.n>860&&near(t,1430,60)){t.goal(null);set('koniec');t.say('dalej2','teodor');g.still=1;g.pisza=1}
    }else if(b.m==='koniec'){
     if(b.n===60)t.cam({x:WALL,y:440,z:1.25,k:.03})
     if([200,214].includes(b.n))knock(565,-1);if([270,284].includes(b.n)){knock(935,1)}
     if(b.n===380)t.end()
    }
   }}
 }
})
}
