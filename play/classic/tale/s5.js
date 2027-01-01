'use strict'
// Side chapter 5. Two storeys on one picture: UP is the street, LOW hangs under it. Whatever is moved on one side moves something on the other.
{
const {sin,cos,abs,min,max,sign,floor,PI}=Math
const UP=330,LOW=620,R=2,HOLE=640,HOOK=.5,HI=146
const board=i=>1500+i*130,PERM=[4,2,6,0,5,1,3],ORDER=[0,4,2],NOISE=['knock','coin','goose','gust','tea','plank','splash'],BOX=2400,PIT=[3060,3260],SEAT=[3112,3208]
const byId=(t,id)=>t.s.players.find(p=>p.id===id),still=p=>Object.assign(p,{vx:0,act:null,dash:0,guard:0,run:0,chase:-1})
const sayQ=(t,k,w)=>{if(!t.g.say)t.say(k,w)},room=(t,l,r)=>{t.g.l=l;t.g.r=r;t.cam({x:(l+r)/2,y:462,z:1,k:t.s.saga.b.t<14?1:.05})}
const up=p=>p.y<UP+60
// ---- Between the storeys: a ladder at x, or a hole and a little courage.
function ladder(t,x){
 const g=t.g;for(const [y,label] of [[UP,'Na dół'],[LOW,'Na górę']])if(t.use(x,label,y,46)){const p=byId(t,g.by);if(p&&!(g.trip??=[]).some(q=>q.id===p.id)){g.trip.push({id:p.id,x,y0:y,y1:y===UP?LOW:UP,n:0});t.emit('creak',x,y)}}
 // UP and DOWN work as well, also in the middle of an argument.
 for(const p of t.all)if(abs(p.x-x)<34&&p.ground>=0&&!p.act&&(t.s.pads[p.id]?.b||0)&(up(p)?8:4)&&!(g.trip??=[]).some(q=>q.id===p.id))g.trip.push({id:p.id,x,y0:up(p)?UP:LOW,y1:up(p)?LOW:UP,n:0})
 for(const q of g.trip||[]){
  const p=byId(t,q.id);if(!p){q.n=99;continue}
  const k=min(1,++q.n/34);still(p);p.x+=(q.x-p.x)*.35;p.y=q.y0+(q.y1-q.y0)*k;p.vy=0;p.ground=-1;p.jumps=2;p.inv=max(p.inv,6);t.pose(p,'climb')
  if(q.n%9===0)t.emit('step',p.x,p.y);if(k>=1){t.pose(p,'');p.y=q.y1-1;p.safe=[q.x,q.y1];q.n=99}
 }
 if(g.trip)g.trip=g.trip.filter(q=>q.n<99)
}
const talkers=(t,rx,lx)=>{t.npc('rownia',rx,UP,{f:-1}).hold='pol1';t.npc('lina',lx,LOW,{f:-1}).hold='pol2'}
// Nobody gets lost between rooms; whoever stays far behind is not waited for.
const beyond=(t,x)=>t.all.some(p=>p.x>x)
// ---- Seven boards above, seven things below, and ropes that nobody has ever sorted out.
function boards(t){for(let i=0;i<7;i++)t.put('klepka',board(i),UP,{n:i,small:1});for(let j=0;j<7;j++)t.put('wisi',board(j),LOW,{n:j,silk:1,keep:1,high:HI,w:46,h:60,small:1})}
function trigger(t,i,from){
 const j=PERM[i],a=t.props('klepka')[i],c=t.props('wisi')[j];if(!a||!c||t.time-(a.hit||-99)<26)return -1
 a.hit=t.time;c.hit=t.time;t.emit(NOISE[j],c.x,LOW-HI);t.emit('plank',a.x,UP,{n:2})
 // Below pulls, above hops.
 if(from==='low')for(const p of t.s.players)if(!p.dead&&up(p)&&p.ground>=0&&abs(p.x-a.x)<58){if(p.npc){p.y-=2;p.vy=-7;p.ground=-1}else t.push(p,p.vx,-10);if(p.kind==='rownia')t.say('podskok',p)}
 return j
}
// Which board has just been asked to say something.
function asked(t){
 for(const p of t.all)if(up(p)&&t.now('land',e=>e.a===p.id)){const i=[0,1,2,3,4,5,6].find(i=>abs(board(i)-p.x)<52);if(i!==undefined)return [i,'up']}
 for(const c of t.props('wisi'))if(c.tug===t.s.tick)return [PERM.indexOf(c.n),'low']
 if(!t.foes.length)for(let i=0;i<7;i++)if(t.use(board(i),'Tupnij',UP,50))return [i,'up']
 return null
}
const zbir=(o={})=>({hp:42,speed:.66,size:1,dmg:.42,col:'#c9ced8',hat:'helm',plans:[['jab1','jab2'],['jab1','hook']],gap:160,...o})
// ---- The seats. c: 1 the first one is up, -1 it is down.
function seats(t,c){const g=t.g,q=t.props('siodla')[0];if(q)q.c=c;g.sc=c;return [475-130*c,475+130*c]}
function seat(t,p,x,y){p.x=x;p.y=y;p.vx=p.vy=0;p.ground=0;p.go=null;p.act=null;p.part={st:'down',a:0};t.pose(p,'sit')}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'s5',name:'Połowa mapy',first:'lampa',tune:'lean',side:1,near:'ch5',knot:false,open:w=>w.done.includes('ch5'),
 people:{urz:['Urzędnik','#c9ced8','helm'],tar:['Kupiec','#8fa07a','hood']},
 foes:{urzednik:zbir({title:'Urzędnik'}),handlarz:zbir({hat:'hood',col:'#8fa07a',speed:.8,size:.95,title:'Kupiec'})},
 maps:{
  m:{sky:'lean',name:'Góra i dół',w:3760,solids:[[-200,330,810,44,0],[670,330,2390,44,0],[3260,330,700,44,0],[-200,620,4200,26,0]],hooks:[]},
  n:{sky:'lean',night:true,name:'Góra i dół',w:3760,solids:[[-200,330,810,44,0],[670,330,2390,44,0],[3260,330,700,44,0],[-200,620,4200,26,0]],hooks:[]}
 },
 tips:{lina:'SZARFA ciągnie za kółko. Na górze i na dole.',tup:'Tupnij na górze. Patrz, co ruszy się na dole.',bijatyka:'Skacz po deskach. Na dole coś spada.',klucze:'ATAK, gdy obie wskazówki są na górze.',rozbujaj:'SZARFA rozbuja linę.'},
 lines:{
  znika:[['rownia','Dobrze, że pani jest. Znika mi latarnia.','focus'],['ja','Która?','ask'],['rownia','Ta. Co wieczór schodzi pod pokład. Sama.','anger'],['ja','Latarnie nie schodzą.','sly'],['rownia','Proszę jej to powiedzieć.','resign']],
  schodzi:[['rownia','Trzy centymetry na sekundę. Równo. Tylko to mi się podoba.','focus']],
  dol:[['lina','Światło? Kupione uczciwie. Spadło z góry.','sly']],
  dol2:[['lina','Tylko co rano ktoś mi je kradnie. Do góry!','anger']],
  ciagR:[['rownia','Wraca. Proszę to zapisać: wraca.','proud']],
  ciagL:[['lina','O, nie. Zapłacone jest!','anger']],
  pol:[['rownia','Pół światła! Kto to tak wymierzył?','anger'],['lina','I pół ciemności dla moich klientów!','anger']],
  zaciela:[['ja','Zacięła się. W samym środku.','awe']],
  znacie:[['ja','Panie się znają?','ask'],['rownia','Nie.','focus'],['lina','Nie.','focus'],['ja','To skąd pani wie, że to „pani”?','sly'],['rownia','…Po węźle.','sad']],
  polowy:[['ja','Pani ma pół mapy. I pani ma pół mapy.','hum'],['rownia','Moja jest cała. Tamto to bazgroły.','proud'],['lina','Moja jest cała. Tamto to linijka.','proud'],['ja','To ja pożyczę obie.','focus']],
  dalejR:[['rownia','Proszę iść prosto. Nie dla żartu. Po prostu prosto.','focus']],
  start2:[['ja','Na górze deski mają numery, a na dole wiszą rzeczy.','awe'],['rownia','Czwarta! Zaczyna się od czwartej deski.','focus'],['lina','Od buta! Zaczyna się od buta!','anger'],['ja','Czyli to chyba to samo.','hum']],
  but:[['lina','But! Mówiłam, że but.','proud']],
  czajnik:[['rownia','Deska pierwsza. Drugi krok. Zgadza się.','proud']],
  klatka:[['ja','But, czajnik, klatka. Kto tak rysuje mapy?','ask'],['rownia','Dzieci.','sad'],['lina','Zdolne dzieci.','proud']],
  z1:[['lina','To dzwonek na obiad. Kto dzwonił na obiad?!','anger']],
  z3:[['lina','Pada?','ask']],
  z5:[['lina','Au. Kapusta.','anger'],['rownia','Która deska? Piąta? Dziękuję. Piąta.','sly']],
  z6:[['lina','Ryba. Świeża. Była.','resign']],
  zdrugi:[['ja','To już było.','resign']],
  podskok:[['rownia','Podłoga mnie podrzuciła. Zapisuję.','anger']],
  kontrola:[['rownia','Pomiar kontrolny. Proszę się nie przejmować.','focus']],
  skrzynka:[['ja','Skrzynka. W środku podłogi.','awe'],['rownia','Dziurka od klucza jest na górze.','focus'],['lina','Dziurka od klucza jest na dole!','anger'],['ja','No to są dwie.','hum']],
  bojka:[['urz','Rzecz znaleziona w pokładzie należy do Urzędu.','proud'],['tar','Rzecz wisząca pod pokładem należy do rynku.','proud'],['ja','Ale ta skrzynka jest zamknięta.','resign'],['urz','To najpierw zabierzemy panią!','anger']],
  oj:[['handlarz','Kto rzuca kapustą?!','anger']],
  zjechal:[['urzednik','Jestem na dole! To niezgodne z przydziałem!','fear']],
  dosc:[['urz','Urząd zamyka o czwartej.','tired'],['tar','Rynek też. O, zgodziliśmy się.','hum']],
  klucz:[['rownia','Mam klucz. Od zawsze. Nie pasował do niczego.','sad'],['lina','A mój czym jest, wieszakiem?','anger'],['ja','Trzeba przekręcić razem. Na trzy.','focus'],['rownia','Raz, dwa, trzy. Na „trzy”.','focus'],['lina','Po „trzy”.','sly'],['ja','…Ja powiem kiedy.','focus']],
  k1:[['rownia','Ja przekręciłam na czas.','proud'],['lina','Ja też. Na swój własny.','sly']],
  k2:[['lina','Powiedz jej, że za wcześnie!','anger'],['rownia','Proszę przekazać, że za późno.','anger']],
  k3:[['ja','Na „teraz”. Nie na „te”.','resign']],
  klik:[['rownia','…Trzy.','awe'],['lina','Trzy!','joy']],
  deska5:[['ja','Deska. Z dwiema dziurami.','awe'],['ja','I druga taka sama. To jest cały skarb?','resign'],['rownia','…Dwa centymetry.','sad'],['lina','Żadne dwa centymetry!','anger']],
  huta:[['ja','Przecież to zwykła huśtawka.','joy'],['lina','Winda!','proud'],['rownia','Huśtawka. Winda ma przepisy.','focus'],['ja','To o co poszło?','ask'],['rownia','Jedna lina była dłuższa o dwa centymetry.','sad'],['lina','Lina wisi, jak chce — od tego jest lina.','proud'],['ja','I od tamtej pory się nie odzywacie…','sad'],['rownia','Od trzydziestu jeden lat.','sad']],
  proba:[['ja','To ja spróbu—','focus']],
  bec5:[['ja','Potrzebny ktoś na drugi koniec.','hum'],['ja','Ktoś, kto tyle samo waży. I tyle samo się gniewa.','sad']],
  wazyR:[['rownia','Pięćdziesiąt osiem. Z linijką.','proud']],
  wazyL:[['lina','Tyle samo. Z guzikami.','proud']],
  nieR:[['rownia','Nie siadam na niczym, co się rusza.','focus'],['ja','Pani mieszka na moście.','sly']],
  nieL:[['lina','Mam klientów.','resign'],['ja','Kolejka i tak stoi.','resign']],
  m1:[['rownia','Dzień dobry.','hum']],m2:[['lina','Dobry.','hum']],m3:[['rownia','Krzywo siedzisz.','sly']],m4:[['lina','Prosto wisisz.','sly']],m5:[['rownia','Postarzałaś się.','sad']],m6:[['lina','Równo z tobą.','relief']],m7:[['rownia','…Ładna dziś pogoda.','relief']],
  pojde:[['ja','To ja już pójdę.','resign'],['ja','Oddam mapę. Komu mam oddać mapę?','resign']],
  mapaR:[['ja','Powiesiła tę krzywą. I wyrównała ramkę.','joy']],
  mapaL:[['ja','Powiesiła tę prostą. Na sznurku. Wisi krzywo.','joy']],
  kluska5:[['kluska','Dwa światła. Raz jedno wyżej, raz drugie.','awe'],['ja','To nie awaria.','relief'],['kluska','Wiem. …Dziękuję.','relief']]
 },
 beats:{
  // One lamp, two owners.
  lampa:{map:'m',at:[260,UP],check:true,
   set(t){talkers(t,430,900)},
   start(t,b){const g=t.g;g.bare=1;g.nosafe=0;t.put('latarnia5',HOLE,UP,{p:0,small:1});for(const [y,n] of [[UP,1],[LOW,-1]])t.put('kolko',HOLE+92,y,{n,silk:1,keep:1,high:92,w:34,h:44,small:1});t.put('szczebel',150,UP,{small:1});t.put('kram5',1010,LOW,{w:120});b.st=0;b.to=0;b.p=0;b.w=0;b.mid=0;b.turn=0;t.mood(0)},
   step(t,b){
    room(t,20,1260);ladder(t,150);const q=t.props('latarnia5')[0],r=t.who('rownia'),l=t.who('lina')
    if(b.t===30)t.talk('znika')
    if(b.t===40){b.to=1;t.emit('creak',HOLE,UP);t.pose(r,'point')}
    if(b.t===110){t.say('schodzi',r)}if(b.t===250){t.pose(r,'');t.tip('lina',400);t.goal(HOLE+92)}
    b.p+=t.clamp(b.to-b.p,-.011,.011);q.p=b.p;const busy=abs(b.to-b.p)>.02
    if(busy&&b.t%34===0)t.emit('wheel',HOLE,UP)
    if(b.st===0){
     for(const h of t.props('kolko'))if(h.tug===t.s.tick&&b.t>60){b.to=t.clamp(b.to-h.n*.25,0,1);b.w=0;t.emit('creak',h.x,h.y-92);h.hit=t.time}
     if(!b.seen&&t.all.some(p=>!up(p))){b.seen=1;t.say('dol',l)}else if(b.seen===1&&t.quiet&&b.t%60===0){b.seen=2;t.say('dol2',l)}
     // Each of them takes back what is hers.
     if(!busy)b.w++
     if(b.to<.3&&b.w>330){b.to=1;b.w=0;b.turn++;sayQ(t,'ciagL',l);t.pose(l,'cheer')}
     if(b.to>.7&&b.w>330&&b.t>400){b.to=0;b.w=0;b.turn++;sayQ(t,'ciagR',r);t.pose(r,'cheer')}
     if(b.w===60){t.pose(l,'');t.pose(r,'')}
     const mid=abs(b.p-HOOK)<.14&&!busy;b.mid=mid?b.mid+1:0;t.cue(!mid&&t.all.some(p=>abs(p.x-HOLE-92)<240)&&b.t>300?'tap':null)
     const hook=mid&&(t.use(HOLE-50,'Zaczep na haku',UP,120)||t.use(HOLE-50,'Zaczep na haku',LOW,120))
     if(b.t>2700&&!busy&&!mid){b.to=HOOK;b.jam=1}
     if(hook||b.mid>460){b.st=1;b.at=b.t;b.to=HOOK;q.on=1;t.cue();t.emit('knock',HOLE,UP);t.emit('lampon',HOLE,460);if(b.jam)t.say('zaciela');else t.say('pol',r)}
     return
    }
    const n=b.t-b.at
    if(n===230)t.talk('znacie');if(n===300)t.talk('polowy')
    if(n===306){for(const p of [r,l]){p.hold='';t.emit('took',p.x,p.y-40,{a:0,b:p.id})}t.g.maps=1;t.say('dalejR',r);t.goal(1240)}
    if(n>306&&(beyond(t,1180)||n>1300))t.cut('deski')
   }},
  // Stamp above, look below.
  deski:{map:'m',at:[1380,UP],check:true,
   set(t){talkers(t,board(5),board(5)+10);t.who('rownia').hold='';t.who('lina').hold='';t.g.maps=1},
   start(t,b){const g=t.g;g.bare=1;boards(t);t.put('szczebel',1350,UP,{small:1});b.i=0;b.cold=0;b.st=0;b.odd=[];g.ord=0;t.mood(0)},
   step(t,b){
    room(t,1300,2500);ladder(t,1350);const r=t.who('rownia'),l=t.who('lina'),g=t.g;g.ord=b.i
    if(b.t===24)t.talk('start2');if(b.t===34){t.tip('tup',420);t.goal(board(3))}
    if(b.st===0){
     let q=b.t>30?asked(t):null;b.cold++
     if(!q&&b.cold>720){q=[PERM.indexOf(ORDER[b.i]),'up'];b.auto=1;t.say('kontrola',r);r.vy=-6;r.y-=2;r.ground=-1}
     if(q){const j=trigger(t,q[0],q[1])
      if(j>=0&&j===ORDER[b.i]){b.i++;b.cold=0;t.emit('ping',board(j),500);if(b.i<3&&t.g.say?.k!=='kontrola')t.say(['but','czajnik'][b.i-1],b.i===1?l:r);if(b.i===3){b.st=1;b.at=b.t;g.tipAt=0;t.say('klatka')}}
      else if(j>=0){b.cold=min(b.cold,260);if(j===5)b.kap=b.t;if(ORDER.slice(0,b.i).includes(j))sayQ(t,'zdrugi');else if(!b.odd.includes(j)&&[1,3,5,6].includes(j)){b.odd.push(j);if(g.say?.k!=='podskok')t.say('z'+j,l)}}
     }
     if(b.kap&&b.t-b.kap===20)t.pose(l,'flail');if(b.kap&&b.t-b.kap===70)t.pose(l,'')
     return
    }
    const n=b.t-b.at;if(n===60){t.put('skrzynka',BOX,UP,{small:1,k0:b.t});t.emit('rip',BOX,UP);t.shake(7);t.goal(BOX)}
    if(n===330)t.talk('skrzynka');if(n===340)t.go('zajscie')
   }},
  // Two offices want one thing. The floor takes no side, but it does take part.
  zajscie:{map:'m',at:[2260,UP],check:true,
   set(t){talkers(t,2440,2450);t.who('rownia').hold='';t.who('lina').hold='';t.g.maps=1;boards(t);t.put('skrzynka',BOX,UP,{small:1});t.put('szczebel',1350,UP,{small:1})},
   start(t,b){t.g.bare=1;t.g.ord=3;b.st=0;b.duck=0;t.goal(null);t.walk(t.who('rownia'),2450,2,-1);t.walk(t.who('lina'),2455,2,-1);t.npc('urz',1480,UP,{f:1,tag:'uz'});t.npc('tar',1480,LOW,{f:1,tag:'tz'})},
   step(t,b){
    room(t,1300,2500);ladder(t,1350)
    if(b.st===0){if(b.t===40)t.talk('bojka');if(b.t>46){b.st=1;for(const k of ['uz','tz'])t.gone(t.who(k));t.lock(1300,2500);t.mood(1);t.crew(1);t.foe('urzednik',1480,UP-2,{wait:30});t.foe('handlarz',board(0)+8,LOW-2,{wait:30}).home=board(0)+8;t.foe('handlarz',board(5)-8,LOW-2,{wait:90}).home=board(5)-8;t.tip('bijatyka',420)}return}
    if(b.st===1){
     const q=asked(t);if(q){const i=q[0],j=trigger(t,i,q[1]);if(j>=0)for(const o of t.foes){
       if(!up(o)&&abs(o.x-board(j))<74){t.hurt(o,{dmg:26,kx:0,ky:-6,stun:44});t.emit('stamp',o.x,o.y-60);if(!b.oj){b.oj=1;t.say('oj',o)}}
       else if(q[1]==='low'&&up(o)&&abs(o.x-board(i))<66){o.y=UP+66;o.vy=2;o.ground=-1;o.act=null;t.emit('rip',o.x,UP);if(!b.zj){b.zj=1;t.say('zjechal',o)}}}}
     // The two below guard their market and look up until somebody comes down to them.
     const down=t.all.some(p=>!up(p));for(const o of t.foes)if(o.home){const w=!up(o)&&!down;if(o.meek&&!w)o.ai.t=30;o.meek=w?1:0;if(w&&abs(o.home-o.x)>14&&o.ground>=0)t.walk(o,o.home,2)}
     // Whoever chases somebody below or above to the ladder also knows what a ladder is for.
     for(const o of t.foes)if(abs(o.x-1350)<64&&o.ground>=0&&!o.act&&!t.all.some(p=>up(p)===up(o))&&t.all.length){o.lad=(o.lad||0)+1;if(o.lad>50&&!o.meek&&!(t.g.trip??=[]).some(q=>q.id===o.id)){o.lad=0;t.g.trip.push({id:o.id,x:1350,y0:up(o)?UP:LOW,y1:up(o)?LOW:UP,n:0})}}
     // Nobody waits for ever.
     if(b.t>2600&&t.foes.length||!t.foes.length){b.st=2;b.at=b.t;for(const o of [...t.foes]){const k=o.kind==='urzednik'?'urz':'tar',x=o.x,y=up(o)?UP:LOW;t.gone(o);t.npc(k,x,y,{tag:'idzie'})}
      if(!t.s.players.some(p=>p.tag==='idzie')){t.npc('urz',1330,UP,{tag:'idzie',f:1});t.npc('tar',1330,LOW,{tag:'idzie',f:1})}t.free();t.mood(0);t.say('dosc')}
     return
    }
    const n=b.t-b.at;if(n===150)for(const p of t.s.players)if(p.tag==='idzie')t.walk(p,1000,2.4,-1)
    if(n>250){for(const p of [...t.s.players])if(p.tag==='idzie')t.gone(p);t.go('klucze')}
   }},
  // Two keys, one moment.
  klucze:{map:'m',at:[2290,UP],check:true,
   set(t){talkers(t,2450,2455);t.g.maps=1;boards(t);t.put('skrzynka',BOX,UP,{small:1});t.put('szczebel',1350,UP,{small:1})},
   start(t,b){const g=t.g;g.bare=1;g.ord=3;b.st=0;b.miss=0;b.a=2;b.c=3.4;b.cool=0;t.goal(2300);const r=t.who('rownia'),l=t.who('lina');r.x=2450;l.x=2455;r.f=l.f=-1;r.hold='klucz';l.hold='klucz';r.go=l.go=null},
   step(t,b){
    room(t,1300,2500);ladder(t,1350);const r=t.who('rownia'),l=t.who('lina'),q=t.props('skrzynka')[0]
    if(b.t===20)t.talk('klucz');if(b.t<28)return
    if(b.t===28)t.tip('klucze',520)
    if(b.st===0){
     // One of them is a clock. The other one has a watch.
     const u=b.t-28;b.a=u*PI*2/104;b.c=u*PI*2/104*1.5+.55*sin(u/37);t.g.dial=1
     const near=x=>abs(Math.atan2(sin(x),cos(x)))<.62,both=near(b.a)&&near(b.c);b.both=both?1:0;if(b.cool>0)b.cool--
     t.cue(both?'TERAZ':null)
     const press=t.now('swing',e=>t.s.roster[e.a])||t.now('lash',e=>t.s.roster[e.a])
     if(press&&b.cool<=0){b.cool=50;if(both&&u>40)b.ok=1;else{b.miss++;t.emit('knock',BOX,UP);q.hit=t.time;t.say('k'+(1+(b.miss-1)%3),b.miss%3===2?l:r)}}
     if(b.ok||u>1500&&both||b.miss>=6&&both){b.st=1;b.at=b.t;t.g.dial=0;t.g.tipAt=0;t.cue();t.emit('coin',BOX,UP);t.emit('stamp',BOX,UP);t.s.freeze=6;t.say('klik',r);q.open=.01;r.hold=l.hold=''}
     return
    }
    const n=b.t-b.at;if(q.open<1)q.open=min(1,q.open+.02);if(n===20)t.shake(5)
    if(n===170){t.p.hold='deska5';t.say('deska5')}
    if(n===560){t.goal(2480);t.walk(r,2700,2.4);t.walk(l,2700,2.4)}
    if(n>580&&(beyond(t,2430)||n>1300)){t.all.forEach(p=>p.hold='');t.cut('siodla')}
   }},
  // Up means down.
  siodla:{map:'m',at:[2860,UP],check:true,
   set(t){talkers(t,3006,3400);t.who('rownia').hold='';t.who('lina').hold='';t.g.maps=1},
   start(t,b){const g=t.g;g.bare=1;t.put('siodla',(PIT[0]+PIT[1])/2,UP,{c:1,small:1});t.put('szczebel',2640,UP,{small:1});t.put('kolko',3330,UP,{n:1,silk:1,keep:1,high:92,w:34,h:44,small:1});t.put('kolko',3330,LOW,{n:-1,silk:1,keep:1,high:92,w:34,h:44,small:1});b.st=0;b.c=1;b.r=0;b.l=0;b.w=0;b.v=0;b.n=0;t.goal(SEAT[0])},
   step(t,b){
    room(t,2560,3700);ladder(t,2640);const r=t.who('rownia'),l=t.who('lina');let [ya,yb]=seats(t,b.c)
    if(b.t===24)t.talk('huta')
    if(b.st===0){
     // First by herself. The other end is empty, and it shows.
     if(b.t>30&&(t.use(SEAT[0]-60,'Usiądź',UP,70)||b.t>620)){b.st=1;b.at=b.t;b.by=t.g.used?t.g.by:t.p.id;t.goal(null);t.say('proba')}
     return
    }
    if(b.st===1){
     const n=b.t-b.at,p=byId(t,b.by)||t.p,k=min(1,max(0,n-34)/24);b.c=1-2*k*k;[ya,yb]=seats(t,b.c);if(n<96){still(p);p.x=SEAT[0];p.y=ya;p.vy=0;p.ground=-1;p.jumps=2;t.pose(p,k&&k<1?'flail':'sit')}
     if(n===34)t.emit('whistle',p.x,ya);if(n===58){t.emit('stamp',p.x,LOW);t.shake(9)}
     if(n===96){t.pose(p,'');p.x=SEAT[0]-70;p.y=LOW-1;t.push(p,-3,-5);t.say('bec5');b.st=2;b.at=b.t}
     return
    }
    if(b.st===2){
     const n=b.t-b.at;if(b.c<1){b.c=min(1,b.c+.02);seats(t,b.c)}
     if(b.r&&b.r<9)b.r=t.at(r,SEAT[0]-58,20)?9:b.r;if(b.l&&b.l<9)b.l=t.at(l,SEAT[1]+58,20)?9:b.l
     if(!b.r){t.goal(b.l?r.x:l.x);if(t.use(r.x,'Zaproś',UP,60)||n>1100){if(!b.r0&&n<=1100){b.r0=1;t.say('nieR',r)}else{b.r=1;t.say('wazyR',r);t.walk(r,SEAT[0]-58,2,1)}}}
     if(!b.l){if(t.use(l.x,'Zaproś',LOW,60)||n>1400){if(!b.l0&&n<=1400){b.l0=1;t.say('nieL',l)}else{b.l=1;t.say('wazyL',l);t.walk(l,SEAT[1]+58,2,-1)}}}
     if(b.r===9)seat(t,r,SEAT[0],ya);if(b.l===9)seat(t,l,SEAT[1],yb)
     if(b.r===9&&b.l===9&&b.c===1&&t.quiet){b.st=3;b.at=b.t;b.w=0;b.v=0;t.goal(3330);t.tip('rozbujaj',300)}
     return
    }
    const n=b.t-b.at
    if(b.st===3){
     // They pass each other twice in every turn. One word fits.
     const tug=t.props('kolko').some(q=>q.tug===t.s.tick&&(q.hit=t.time));if(tug){b.v=min(.034,b.v+.013);t.emit('creak',3160,UP)}if(n>420)b.v=max(b.v,.017)
     t.cue(b.n<2&&t.all.some(p=>abs(p.x-3330)<240)?'tap':null)
     b.v=max(b.v>0?.0145:0,b.v-.00006);b.w+=b.v;b.c=cos(b.w);[ya,yb]=seats(t,b.c)
     const m=floor(b.w/PI+.5);if(m>b.n){b.n=m;if(m<=7){t.say('m'+m,m%2?r:l);t.emit('gust',3160,475)}}
     seat(t,r,SEAT[0],ya);seat(t,l,SEAT[1],yb);if(b.n>=6)for(const p of [r,l])p.pose=sin(b.w)*(p===r?1:-1)>0?'cheer':'sit'
     r.f=1;l.f=-1
     if(b.n>=8){b.st=4;b.at=b.t;t.cue();t.say('pojde')}
     return
    }
    b.w+=b.v;b.c=cos(b.w);[ya,yb]=seats(t,b.c);seat(t,r,SEAT[0],ya);seat(t,l,SEAT[1],yb);r.f=1;l.f=-1;if(n%190<95)t.pose(r,'cheer');else t.pose(l,'cheer')
    if(n>330)t.cut('noc')
   }},
  // Two lights.
  noc:{map:'n',at:[2700,UP],check:true,
   set(t){t.put('siodla',(PIT[0]+PIT[1])/2,UP,{c:1,small:1,lit:1});t.put('ramka',2830,UP,{n:2,small:1});t.put('ramka',2830,LOW,{n:1,small:1});t.put('szczebel',2640,UP,{small:1});t.npc('kluska',2960,UP,{f:1,shoes:1,luggage:1}).hold='tree';const [ya,yb]=seats(t,1);seat(t,t.npc('rownia',SEAT[0],UP),SEAT[0],ya);seat(t,t.npc('lina',SEAT[1],LOW),SEAT[1],yb)},
   start(t,b){t.g.bare=1;t.g.maps=0;t.mood(0);t.tune('lamp');b.w=0;t.goal(3600)},
   step(t,b){
    room(t,2560,3700);ladder(t,2640);const r=t.who('rownia'),l=t.who('lina'),q=t.props('siodla')[0]
    if(b.st===undefined){b.st=0;b.v=.02}
    // Late at night the ladies go home, and somebody has been waiting for exactly that.
    if(b.st===0){b.w+=b.v;const [ya,yb]=seats(t,cos(b.w));seat(t,r,SEAT[0],ya);seat(t,l,SEAT[1],yb);r.f=1;l.f=-1
     if(b.t===110)t.say('kluska5',t.who('kluska'))
     if(b.w>PI*4){b.st=1;b.at=b.t;for(const [p,x,y] of [[r,2990,UP],[l,3330,LOW]]){p.part=null;t.pose(p,'');p.x=x;p.y=y-1;p.vy=0}t.walk(r,2480,1.8,-1);t.walk(l,3820,1.8,1);q.c=1}}
    const n=b.t-(b.at||0)
    if(b.st===1){
     if(n===60){const o=t.npc('goose',3420,UP,{f:-1,size:.5});t.walk(o,SEAT[1]+76,1.6,-1);t.emit('goose',3420,UP)}
     const o=t.who('goose');if(o&&n>200&&t.at(o,SEAT[1]+76,14)){b.st=2;b.at=b.t}
    }
    if(b.st===2){const o=t.who('goose'),k=min(1,n/50),e=k*k*(3-2*k)
     // It sits on the end that is down, because it can.
     const ph=n<50?0:(n-50)*.02,c=-cos(ph),y=475+130*c;q.c=c;q.goose=0;if(n<50){q.c=1-2*k;o.x=SEAT[1]+76+(SEAT[1]-SEAT[1]-76)*e;o.y=UP+(475+130*q.c-UP)*e-sin(e*PI)*40}else{o.x=SEAT[1];o.y=y}
     o.vx=o.vy=0;o.ground=0;o.go=null;o.part={st:'down',a:0};t.pose(o,'sit');if(n===60||n===300)t.emit('goose',o.x,o.y)}
    for(const [k,y,m] of [['mapaR',UP,2],['mapaL',LOW,1]])if(t.use(2830,'Połowa mapy',y,52))t.say(k)
    if((b.st===2&&n>260&&beyond(t,3560))||b.t>2100){if(!b.end){b.end=1;t.end()}}
   }}
 }
})
}
