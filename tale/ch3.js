'use strict'
// Chapter 3. Everything here goes by the lanterns: t.pulse(112), three beats in a bar. How chapters are written: docs/CHAPTERS.md
{
const base=(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes
const BPM=112,X0=1710,N=17,EDGE=X0+N*100,at=k=>X0+k*100+50
const floor=Array.from({length:N},(_,i)=>[X0+i*100,600,101,44,0])
const only=(t,list)=>{for(let i=0;i<N;i++)list.includes(i)?t.hide(1+i):t.show(1+i)}
const HOLE=[6,7,9,10]
const ALL=t=>t.s.players

// ---- The beat. Any move counts, and it counts once per beat.
function beat(t,b){
 const v=t.pulse(BPM),g=t.g
 v.tick=b.vn!==undefined&&v.n!==b.vn;b.vn=v.n;v.bar=v.tick&&v.n%3===0
 for(const e of t.s.fx){
  if(e.at!==t.s.tick||!t.s.roster[e.a]||!['jump','dash','swing'].includes(e.t))continue
  v.did=e.t==='swing'?(e.k==='scarf'?'spin':'hit'):e.t;v.by=e.a
  const n=Math.round(v.n+v.k)
  if(!v.on){g.combo=0;continue}
  if(b.good===n)continue
  b.good=n;v.good=1;g.good=g.time;g.combo=(g.combo||0)+1
 }
 return v
}
// ---- Guests. They do whatever the last person did, a beat later.
const crowd=t=>ALL(t).filter(p=>p.gosc&&!p.dead&&!p.part)
function show(t,p,k){
 if(!p||p.ground<0||p.go)return
 if(k==='jump')t.push(p,0,-9.5)
 else if(k==='spin'){t.push(p,0,-6);p.kr=26}
 else{p.pose=k==='dash'?'bow':'cheer';p.po=k==='dash'?34:22}
}
function guests(t,v){
 for(const p of ALL(t)){
  if(p.kr){p.kr--;if(p.kr%6===0)p.f*=-1}
  if(p.po&&!--p.po)p.pose=p.baza||''
 }
 // On "one" every second pair bobs.
 if(v?.bar)crowd(t).forEach((p,i)=>{if((i+v.n)%2&&p.ground>=0&&!p.go&&p.pose!=='sit')t.push(p,0,-4)})
}
function wave(t,h=-11){for(const p of crowd(t))if(p.ground>=0&&!p.go){t.push(p,0,h-(p.id%3));p.pose='cheer';p.po=40}t.emit('clap',t.p.x,500,{n:14});t.emit('crowd',t.p.x,500);t.shake(4)}

// ---- The room
const KINDS=['kuzyn','kuzynka','ciocia','kuzynek','kuzyn','kuzynka','babcia','kuzyn']
function guest(t,k,x,o={}){const p=t.npc(k,x,undefined,{tag:'gosc',...o});p.gosc=1;p.baza=o.pose||'';return p}
function band(t){
 const L=[['grajek','akordeon',3560],['bebnista','beben',3640],['kontrabas','bas',3730]]
 for(const [k,h,x] of L)t.npc(k,x,480,{tag:'kapela',f:-1}).hold=h
}
function room(t){
 t.put('dom',1560,600,{w:120});t.put('stol',1290,600,{w:330,small:1});t.put('tortstol',3480,600,{small:1});t.put('girlandy',2560,170,{small:1})
 band(t)
}
function table(t){
 const k=t.npc('kluska',1330,undefined,{f:1,pose:'sit',shoes:1,luggage:1});k.hold='tree'
 t.npc('bronia',1225,undefined,{f:1,pose:'sit'});t.put('ges',1130,600,{small:1})
}
function pair(t,l,w,o={}){const a=t.npc('lena',l,undefined,{f:1,...o}),c=t.npc('wit',w,undefined,{f:-1,...o});return [a,c]}
// Boards that are about to go tremble for one bar.
function pry(t,k){const g=t.g;g.rwa??=[];if(t.shown(1+k)&&!g.rwa.some(q=>q.d===k))g.rwa.push({d:k,at:t.time})}
function prying(t){
 const g=t.g;if(!g.rwa)return
 for(const q of [...g.rwa]){
  const age=t.time-q.at
  if(age%32===0&&age<96)t.emit('knock',at(q.d),590)
  if(age>=96){t.hide(1+q.d);t.emit('plank',at(q.d),600,{n:q.d});g.rwa=g.rwa.filter(o=>o!==q)}
 }
}
// Two people in one flight: the second hangs on the first.
function pin(p,x,y){if(!p)return;p.part={st:'down',a:0};Object.assign(p,{x,y,vx:0,vy:0})}
const hop=(k,x0,y0,x1,y1,h)=>[x0+(x1-x0)*k,y0+(y1-y0)*k-Math.sin(k*Math.PI)*h]
const byId=(t,id)=>ALL(t).find(p=>p.id===id)

// ---- The street behind the hall
const AWN=[[980,480,190],[1240,410,170],[1900,480,180],[2150,400,180],[2420,470,170],[3080,480,180],[3330,390,190],[3600,460,170],[4300,480,190],[4560,400,190],[4830,470,180]]
const BOX=[[1130,1],[1390,2],[2070,1],[2330,2],[3240,2],[3520,1],[4470,2],[4740,1]]
const boxes=BOX.map(([x,n])=>[x,600-n*50,60,n*50,2]),B0=1+AWN.length

// Steps of the led dance: left, right, a jump, a turn.
const BARS=[2,3,4]
function nextStep(t,b){
 const c=b.cx,l=b.lim[0],r=b.lim[1],can=[];if(c-150>l)can.push('L');if(c+150<r)can.push('R')
 if(b.r>0)can.push('J');if(b.r>1)can.push('S');if(b.r>0&&b.i===0)return can.includes('J')?'J':can[0]
 const list=can.filter(k=>k!==b.was);return (list.length?list:can)[t.rnd()*(list.length||can.length)|0]
}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch3',name:'Wesele',first:'brama',tune:'party',
 people:{
  kuzyn:['Kuzyn','#c98f6a','cap',1.02],kuzynka:['Kuzynka','#c77f92','bun',.95],kuzynek:['Kuzynek','#8fb36a','kid',.68],ciocia:['Ciocia','#c9a24a','bun',1.08],babcia:['Babcia Aniela','#cdb7d8','bun',.84],
  grajek:['Grajek','#a8643c','straw'],bebnista:['Bębnista','#b8553c','cap',1.1],kontrabas:['Basista','#6f8494','plume',1.05],
  zwrotnik:['Pan od zwrotów','#7f93a2','cap',1.04],kupiec:['Serowar','#d8b04a','straw',1.1]
 },
 foes:{
  zdejmak:{...base.zbir,col:'#7f93a2',hat:'cap',hp:44},
  lomik:{...base.noz,col:'#93a7a0',hat:'cap',hp:38},
  beben:{...base.osil,col:'#6a7a8c',hat:'beard',hp:120,poise:26}
 },
 maps:{
  a:{sky:'party',w:4200,solids:[[-100,600,X0+100,44,0],...floor,[EDGE,600,900,44,0],[3520,480,270,16,1]],hooks:[[2560,290]]},
  b:{sky:'party',name:'Zaplecze',w:6200,solids:[[-100,600,6400,44,0],...AWN.map(([x,y,w])=>[x,y,w,16,1]),...boxes],hooks:[]}
 },
 tips:{
  takt:'Lampiony biją takt. Zrób coś równo z nimi: skok, cios, szarfa.',
  skok:'Skacz, gdy sznur dotyka desek.',
  wrytm:'Uderz w rytm. Polecą dalej.',
  daszki:'Daszki odbijają. Górą jest szybciej.',
  jazda:'Ściągaj ludzi szarfą na wóz.',
  cios:'Cios w takt wyrzuca w górę. Cztery w takt podnoszą całą salę.',
  prowadz:'Prowadź go tam, gdzie pokazuje lampion.',
  reka:'Wujek podaje rękę: SZARFA.'
 },
 lines:{
  brama:[['pipa','Brama weselna! Wstęp: pięć skoków. Dorośli też!','proud'],['ja','A bez skakania?','tired'],['pipa','Bez skakania trzeba iść dookoła. Dwadzieścia km.','sly']],
  babcia:[['babcia','Kolana mam stare, ale skakanka o tym nie wie.','proud']],
  splatana:[['pipa','Zaplątałaś się. Liczę tylko udane skoki.','hum']],
  promocja:[['pipa','Promocja! Dla stojących przejście gratis.','sly']],
  wejdz:[['pipa','Pięć! Proszę: mapa sali. Tort tu, wujek wszędzie.','joy']],
  olekskok:[['olek','Teraz? Już? Teraz!','focus'],['pipa','Olek, „teraz” było sekundę temu.','sly']],
  adres:[['ja','Adres 604. Prawie dwa lata do rozbiórki. Luksus!','joy']],
  witaj:[['wiesiek','Straż na weselu! Dziś nikt nie spadnie z krzesła!','joy'],['wiesiek','Wujek Wiesiek. Czyj wujek? Zależy, przy kim usiądę.','sly']],
  zacznij:[['wit','Pani zacznie. My nie umiemy, a wszyscy patrzą.','fear'],['lena','Oni zrobią to samo co pani. Zawsze tak robią.','resign']],
  kopia:[['kuzynka','O, ten krok! Wszyscy za nią!','joy']],
  okno:[['lena','Wit chce jechać na Czoło. Nie mówię mu, że lubię tu jedno okno.','sad']],
  woz:[['wit','Lena lubi to okno. Nie mówię jej, że kupiłem wóz.','resign']],
  gorzko:[['wiesiek','Gorzko!','joy'],['kuzynka','Gorzko!','joy'],['babcia','Mnie smakuje.','hum']],
  razem:[['lena','To moja noga.','hum'],['wit','Wiem. Chciałem do rytmu.','joy']],
  kluska:[['kluska','Posadzili mnie obok tortu. Nawet mam winietkę.','hum'],['ja','Co na niej napisali?','ask'],['kluska','„Eksponat. Nie karmić”. A te kluski na talerzu są moje.','proud']],
  kluska2:[['kluska','Bożena dostała własny talerz. Zachowuje się lepiej od wujka.','sly']],
  bronia:[['bronia','Śpiewam drugą zwrotkę, a kapela pierwszą. Spotkamy się w refrenie.','joy']],
  rosol:[['ja','Łyżka stoi na sztorc. To chyba dobrze.','hum']],
  rosol2:[['ja','Przewróciła się. Rosół wygrał.','joy']],
  ges:[['ja','Gęś. Ma własne krzesło i winietkę: „Gęś”.','awe']],
  ges2:[['ja','Syknęła równo na „raz”. Ma lepszy rytm niż Olek.','joy']],
  gesznajoma:[['ja','Poznała mnie. Odwróciła się, ale z szacunkiem.','proud']],
  akordeon:[['grajek','Znamy tylko trzy zwrotki. Potem gramy je smutniej.','hum']],
  tort:[['wiesiek','Tort! Tort wyszedł z wesela!','awe'],['olek','Zostawił pokwitowanie!','fear']],
  ruch:[['zwrotnik','Proszę odsunąć dzieci! Deser w ruchu!','focus'],['ja','To tort weselny!','fear'],['zwrotnik','Wypożyczony. Weselny był od szóstej do siódmej.','sly']],
  sery:[['kupiec','Sery! Znowu uciekają w lewo!','fear']],
  szarpie:[['zwrotnik','Proszę nie szarpać deseru!','anger']],
  szarpie2:[['zwrotnik','Zygmunt, ona ma szarfę! Ciągnij kremem do siebie!','fear']],
  oddech:[['zwrotnik','Chwila. Regulamin przewiduje oddech.','tired']],
  hamulec:[['zwrotnik','Puściłeś?','ask'],['zwrotnik','Puściłem, bo myślałem, że ty trzymasz.','fear']],
  samo:[['ja','Nikt nas nie pcha!','anger'],['kupiec','Tu wszystko samo zjeżdża w lewo!','resign']],
  doganiaj:[['ja','Hej! Torcie! Stój!','fear']],
  wsiadl:[['kuzyn','Dziękuję! A dokąd to jedzie?','ask']],
  wsiadla:[['ciocia','Uwaga na kapelusz! To nawet nie mój!','fear']],
  wsiadl3:[['kuzynek','Szybciej!','joy']],
  pelny:[['babcia','Proszę się posunąć. Podjadę tylko do refrenu.','hum']],
  wrocil:[['wiesiek','Tort wrócił! I przywiózł nowych gości!','joy'],['wiesiek','Kto to w ogóle jest? Nieważne — gorzko!','joy']],
  wrocilsam:[['wiesiek','Tort wrócił! W całości, bo nikt go po drodze nie poznał.','joy']],
  wisienka:[['olek','Mam! Złapałem! …Chwila, to tylko wisienka?','awe']],
  podloga:[['dyszel','Dobry wieczór, Wypożyczalnia Dyszel. Podłoga: siedemnaście desek.','sly'],['dyszel','Wynajęta tylko do trzeciej zwrotki.','focus'],['ja','Przecież dopiero grają drugą!','anger'],['dyszel','Trzecią. Po prostu fałszują.','sly']],
  cien1:[['dyszel','A, to pani. Krystyna została na trasie, odbiję to na podłodze.','sly']],
  cien0:[['dyszel','A, to pani. W cieniu było naprawdę bardzo przyjemnie.','sly']],
  srodek:[['dyszel','Rozbieramy od środka, panowie! Od brzegu każdy głupi potrafi!','proud']],
  siatka:[['zdejmak','Tu na dole jest siatka! I ktoś liczy opłatę od osoby!','awe']],
  fajrant:[['zdejmak','Fajrant! Po godzinach nie bijemy się, bo nie płacą nadgodzin.','tired']],
  beben:[['beben','Ja tylko zwracam bęben. Dość głośno.','proud']],
  spadli:[['kuzynka','Młodzi! Zaraz zatańczą prosto w przepaść!','fear']],
  zlapani:[['lena','Mówiłeś coś?','ask'],['wit','Nie. Tańcz dalej.','joy']],
  faktura:[['wit','Na dole w siatce dali nam rachunek. Taniec policzyli osobno.','resign']],
  poboju:[['dyszel','Pięć desek na dziś. Reszta po herbacie, bo bębnista się pogniótł.','resign']],
  niekoniec:[['wiesiek','Nikt nie idzie do domu! Deski wracają, znam każdą z imienia!','proud'],['bronia','Wujka się nie bije, dziecko. Wujka się prowadzi w tańcu.','hum']],
  zwrotki:[['wiesiek','Jeszcze dwanaście zwrotek! Jedną znam nawet osobiście!','joy']],
  zwrotki2:[['wiesiek','Za młodą parę! Za starą parę! Za parę z rosołu!','joy']],
  boks:[['wiesiek','O, boks! Kiedyś też to się tańczyło!','joy']],
  boks2:[['wiesiek','Ładny cios! Po kim taki masz?','proud']],
  zapraszam:[['wiesiek','Pani pozwoli. Ja prowadzę, a pani wybiera kierunek.','proud']],
  zapraszam2:[['wiesiek','Drugi taniec. Sprawdziłem — nogi mam nadal dwie.','joy']],
  zapraszam3:[['wiesiek','Ostatni taniec. Po nim oficjalnie robię się stary.','tired']],
  sam:[['wiesiek','Wstydzi się pani? To ja się będę wstydził za nas dwoje.','sly']],
  noga:[['wiesiek','Moja noga!','anger'],['ja','To była moja.','sly'],['wiesiek','A, dlatego taka miękka.','hum']],
  jadzia:[['wiesiek','Moja Jadzia też tak ciągnęła. Zawsze w lewo, do kuchni.','sad']],
  winda:[['wiesiek','Tam na dole mają siatkę! I nawet kawę podają!','joy']],
  kradna:[['dyszel','Cichutko, panowie. Raz, dwa i deska nasza.','sly']],
  siad:[['wiesiek','Zaraz zaczną składać krzesła.','tired'],['ja','Zaraz.','sad'],['wiesiek','Po weselu w kuchni zostaje tylko cisza i jedna łyżka.','sad'],['ja','Został jeszcze wolny taniec. Zatańczy pan?','hum'],['wiesiek','Wolny to ja prześpię. Ale chętnie przy muzyce.','relief']],
  wolny:[['dyszel','Dobrze, jeden wolny. Czapki z głów i nikt nie patrzy na zegarek.','relief']],
  tbronia:[['bronia','Uczyłyśmy się tańczyć we dwie. Ja prowadziłam, ona liczyła.','sad'],['bronia','Zawsze do trzech i zawsze obrażona.','hum']],
  tkluska:[['kluska','Pani trzyma mnie, ja trzymam Bożenę. Bardzo stabilny układ.','hum'],['ja','W tańcu ani razu się pan nie potknął.','joy'],['kluska','Nie. W tańcu nigdy.','proud']],
  tolek:[['olek','To teraz ja prowadzę?','ask'],['ja','Teraz ty.','relief'],['olek','O nie.','fear']],
  tdyszel:[['dyszel','Jedna minuta. Wliczę ją w koszty.','sly'],['dyszel','Dobra, dwie.','relief']],
  tbabcia:[['babcia','Będę to opowiadać sześćset dni. A jak rozbiorą salę, opowiem dalej.','joy']],
  spi:[['ja','Śpi, a przez sen dalej woła: „Gorzko!”.','joy']],
  deska:[['ja','Pod blatem ktoś odpisał: „NIE PAN. HALINA. LUBI PAN ZUPĘ?”','hum'],['ja','No proszę, już się znają.','joy']],
  stara:[['ja','„SPÓŹNIONA I KRZYWO”.','sad'],['ja','Wydrapane gwoździem. Ktoś się naprawdę pogniewał.','awe']],
  jablko:[['ja','Czwarte dzisiaj. Wszystkie toczą się w jedną stronę.','hum']],
  pora:[['dyszel','No, pora zabrać ostatnie deski. Szeptem, żeby nie budzić wujka.','hum']],
  dwie:[['lena','Wit! Wsiadłam już na wóz, jedziemy jak chciałeś!','anger'],['wit','A ja wypakowałem rzeczy! Zostajemy, jak ty chcia—','anger'],['lena','Nie chciałam, żebyś ustępował na siłę!','anger'],['wit','To kto z nas teraz ustąpił?','ask']],
  konce:[['olek','Iga! Szarfa ma przecież dwa końce!','awe']],
  trzymaw:[['wit','Ciągnie pani? Bo ja już stoję na jednej nodze!','fear']],
  trzymal:[['lena','Ciągnie pani? Suknia już jedzie, a ja jeszcze stoję!','fear']],
  oba:[['wit','Pani Igo, mam jeden koniec.','awe'],['lena','A ja mam drugi.','awe'],['ja','To ja zostaję pośrodku.','sly']],
  jego:[['lena','A moje okno?','ask'],['wit','Wymaluję ci je na burcie wozu. Razem z widokiem.','joy'],['dyszel','Za widok jest dopłata.','sly']],
  ja2:[['wit','A co z wozem?','ask'],['lena','Przykręcisz koła do domu. Na wszelki wypadek.','sly'],['wit','Ile?','ask'],['lena','Cztery. Nie jesteśmy przecież dziwni.','hum']],
  oboje:[['lena','To gdzie my teraz właściwie mieszkamy?','ask'],['wit','Tutaj. Metr na pół.','joy'],['dyszel','Ta deska też jest na liście… Dobra, odbiorę jutro.','relief']],
  dalej:[['bronia','No, ruszamy. Kto śpiewał, ten pcha wóz!','proud']],
  rachunek:[['dyszel','Podłoga — sztuk siedemnaście. Wujek — sztuk jeden, razem z deską.','sly']],
  resztka:[['ja','Zostawili widelczyk. I pokwitowanie na widelczyk.','resign']]
 },
 notes:w=>[w.f.wed===1?['Lena i Wit','Pojechali wozem. Okno zostało na burcie.']:w.f.wed===2?['Lena i Wit','Zostali przy oknie. Koła czekają na wszelki wypadek.']:w.f.wed===3?['Lena i Wit','Oba końce szarfy. Metr na pół i własne miejsce.']:null],
 beats:{
  // A skipping rope across the road. Somebody older shows how.
  brama:{map:'a',at:330,check:true,
   set(t){t.put('adres',560,600,{small:1});room(t);table(t);t.npc('wiesiek',2300,undefined,{tag:'wujek',f:-1});pair(t,2060,3060);for(let i=0;i<8;i++)guest(t,KINDS[i],[1840,1960,2190,2420,2680,2830,2960,3200][i],{f:i%2?1:-1})
    t.npc('pipa',800,undefined,{f:1,tag:'bramka'});t.npc('kuzynek',1080,undefined,{f:-1,tag:'bramka2'});t.npc('babcia',905,undefined,{f:1,tag:'aniela'});t.npc('olek',250,undefined,{f:1});t.put('sznur',940,600,{small:1,w:240,a:0,up:0})},
   start(t,b){t.mood(0);t.g.r=1060;t.goal(930);b.n=0;b.bab=0;b.stop=0},
   step(t,b){
    const v=beat(t,b),g=t.g,r=t.props('sznur')[0],old=t.who('aniela'),pipa=t.who('bramka'),per=b.n>=3?2:3
    guests(t,v)
    // The rope lies on the boards exactly on the beat. Its angle is all the view needs.
    const f=((v.n%per)+v.k)/per;if(b.stop)b.stop--;r.a=b.stop?0:f;r.up=b.end?1:0;r.front=f>.5&&!b.end?1:0
    const hit=v.tick&&v.n%per===0&&!b.stop&&!b.end
    if(b.t===70)t.say('brama',pipa)
    if(t.near(t.p,560,60)&&!b.adr&&t.quiet&&b.t>90){b.adr=1;t.say('adres')}
    if(old&&!b.out){
     if(!b.stop&&v.n%per===per-1&&v.k>.45&&!b.oj){b.oj=1;t.push(old,0,-8.4)}
     if(hit){b.oj=0;b.bab++;if(b.bab===4){b.out=1;t.say('babcia',old);t.walk(old,1950,1.5);old.gosc=1;old.tag='gosc'}}
    }
    if(hit){t.emit('knock',940,600)
     for(const p of t.all)if(p.x>835&&p.x<1050){
      if(p.ground>=0||p.y>594){b.stop=40;b.trip=(b.trip||0)+1;t.push(p,0,-5);t.emit('rip',p.x,590);if(b.trip%3===1)t.say('splatana',pipa)}
      else{b.n++;g.lamp=b.n;t.emit('lampon',940,400)}
     }}
    if(b.out&&!b.n&&t.near(t.p,930,130)&&b.t%600<360)t.tip('skok',60)
    const over=b.n>=3||b.trip>=7||b.t>1700
    if(over&&!b.end){b.end=b.t;g.lamp=0;t.say(b.n>=3?'wejdz':'promocja',pipa);t.free();t.goal(1700);t.emit('clap',940,500);const o=t.who('olek');t.walk(o,935,3)}
    if(b.end&&b.t-b.end===210&&t.who('olek'))t.say('olekskok','olek')
    if(b.end&&t.p.x>1400)t.go('sala')
   }},
  // The whole wedding copies one person.
  sala:{map:'a',at:1500,check:true,
   set(t){room(t);table(t);t.npc('wiesiek',2300,undefined,{tag:'wujek',f:-1});pair(t,2060,3060);for(let i=0;i<8;i++)guest(t,KINDS[i],[1840,1960,2190,2420,2680,2830,2960,3200][i],{f:i%2?1:-1});t.npc('olek',1440,undefined,{f:1})},
   start(t,b){t.mood(0);t.g.lamp=0;t.g.combo=0;b.lit=0;b.lazy=0;b.jobs=[];const o=t.who('olek');if(o){if(o.x<1000)o.x=1330;t.walk(o,1790,3)}t.goal(2400);t.g.scena='sala'},
   step(t,b){
    const v=beat(t,b),g=t.g,u=t.who('wujek'),l=t.who('lena'),w=t.who('wit'),in1=t.all.some(p=>p.x>X0-20&&p.x<EDGE)
    guests(t,v)
    if(!b.hej&&t.p.x>1640){b.hej=b.t;t.say('witaj',u);t.walk(u,Math.min(2250,t.p.x+170),3,-1)}
    if(b.hej&&!b.zac&&b.t-b.hej>270){b.zac=1;t.say('zacznij',w);t.tip('takt',620);t.goal(null)}
    if(t.use(1330,'Eksponat')){t.say(b.kl?'kluska2':'kluska','kluska');b.kl=1}
    if(t.use(1225,'Bronia',undefined,44))t.say('bronia','bronia')
    if(t.use(1410,'Rosół',undefined,34)){t.say(b.ro?'rosol2':'rosol');b.ro=1;t.heal(.4)}
    goose(t,b)
    if(t.use(3600,'Kapela',480))t.say('akordeon','kapela')
    // One lantern for one beat that was hit. Everybody repeats it on the next one, somebody two later.
    if(b.hej&&in1&&!b.fin){
     if(v.good&&v.did){b.lazy=0;b.lit++;t.emit('lampon',t.p.x,300);b.jobs.push([v.n+(v.k>.5?2:1),v.did]);if(b.lit===2)t.say('kopia','gosc')}
     else if(v.tick&&++b.lazy>=9){b.lazy=3;b.lit++;const o=t.who('olek');show(t,o,'jump');b.jobs.push([v.n+1,['jump','hit','spin'][b.lit%3]]);if(b.lit%4===1)t.tip('takt',300)}
    }
    if(v.tick)for(const q of [...b.jobs]){
     if(q[0]===v.n){for(const p of crowd(t))show(t,p,q[1]);show(t,l,q[1]);show(t,w,q[1]);show(t,u,{jump:'dash',dash:'jump',hit:'spin',spin:'hit'}[q[1]]);t.emit('stamp',t.p.x,600)}
     if(q[0]+2===v.n){show(t,t.who('olek'),q[1]);b.jobs=b.jobs.filter(o=>o!==q)}
    }
    g.lamp=Math.min(12,b.lit)
    // Each of them comes a little closer.
    if(l&&w&&!b.fin&&v.bar){const k=Math.min(1,b.lit/12);if(Math.abs(l.x-(2060+k*465))>20)t.walk(l,2060+k*465,1.6,1);if(Math.abs(w.x-(3060-k*465))>20)t.walk(w,3060-k*465,1.6,-1)}
    if(b.lit>=4&&!b.a1&&t.quiet){b.a1=1;t.say('okno',l)}
    if(b.lit>=7&&!b.a2){b.a2=1;wave(t);t.say('gorzko',u);t.mood(1)}
    if(b.lit>=9&&!b.a3&&t.quiet){b.a3=1;t.say('woz',w)}
    if(b.lit>=12&&!b.fin){b.fin=b.t;wave(t,-13);t.mood(2);t.tip('');t.walk(l,2532,2.4,1);t.walk(w,2588,2.4,-1);t.cam({x:2560,y:450,z:1.15,k:.05})}
    if(!b.fin)return
    const n=b.t-b.fin
    if(n===70){l.pose='dance';w.pose='dance';l.baza=w.baza='dance';t.say('razem',l)}
    if(n===160)wave(t,-12)
    // A quiet professional visit.
    if(n===250){g.still=1;t.hold();t.hush(1);t.cam({x:3520,y:470,z:1.35,k:.07});t.npc('zwrotnik',3960,undefined,{tag:'z1',f:-1});t.npc('zwrotnik',4010,undefined,{tag:'z2',f:-1});t.walk(t.who('z1'),3440,3.1,1);t.walk(t.who('z2'),3530,3.1,-1)}
    if(n===430){t.pose(t.who('z1'),'bow');t.pose(t.who('z2'),'bow');t.emit('knock',3480,560)}
    if(n===470){const c=t.props('tortstol')[0];c.kwit=1;for(const k of ['z1','z2'])t.pose(t.who(k),'');const z=t.who('z2');z.hold='tort';t.walk(z,4120,2.5);t.walk(t.who('z1'),4060,2.5);t.emit('coin',3480,540)}
    if(n===590){t.hush(0);g.still=0;t.cam({x:3420,y:460,z:1.1,k:.09});const o=t.who('olek');t.walk(u,3330,5,1);if(o){o.x=3290;t.walk(o,3410,3,1)}t.say('tort',u);t.emit('rip',3480,500)}
    if(n===760)t.cut('gonitwa')
   }},
  // Dessert on the run.
  gonitwa:{map:'b',at:200,check:true,
   set(t){street(t);t.put('tortwoz',620,600,{silk:1,keep:1,high:70,w:100,h:90,n:3});t.npc('zwrotnik',700,undefined,{tag:'z1'});t.npc('zwrotnik',560,undefined,{tag:'z2'})},
   start(t,b){t.mood(2);t.tune('inn');t.goal(5600);b.tug=0;b.slow=0;b.ser=140;t.say('ruch','z2');t.tip('daszki',420);t.g.lamp=0},
   step(t,b){
    const q=t.props('tortwoz')[0],a=t.who('z1'),c=t.who('z2'),d=q.x-t.p.x
    bounce(t,1,AWN.length)
    if(!b.stop){
     if(q.tug===t.s.tick){b.tug++;b.slow=46;t.emit('creak',q.x,560);if(b.tug<3)t.say(b.tug===1?'szarpie':'szarpie2',c)}
     const v=b.slow?1:b.t<40?1.5:d<200?5:d<330?4.4:d<560?3.5:2.6;if(b.slow)b.slow--
     q.x+=v;q.roll=(q.roll||0)+v/22
     // What runs away stays in the picture, also behind the buttons of a small screen.
     if(t.all.length<2)t.cam({x:t.p.x+Math.max(60,Math.min(240,d*.55)),k:.06})
     for(const [p,o] of [[a,72],[c,-72]])Object.assign(p,{x:q.x+o,vx:v,f:1})
     if(b.t%90===30)t.emit('wheel',q.x,600)
     if(q.x>5560||b.tug>=3){b.stop=b.t;t.cam();t.say('oddech',c);for(const p of [a,c]){p.vx=0;p.pose='kneel'}t.goal(q.x);t.g.haz=[]}
     // Cheese goes left. It always does.
     if(!--b.ser){b.ser=150+t.rnd()*70|0;if(t.p.x>500&&t.p.x<5000){t.threat({k:'ser',x:t.p.x+780,y:556,w:40,h:44,warn:44,live:260,vx:-5.6,dmg:7});if(!b.s1){b.s1=1;const k=t.npc('kupiec',t.p.x+560,undefined,{f:-1});t.say('sery',k);t.walk(k,k.x-900,4.2)}}}
     return
    }
    const n=b.t-b.stop
    if(!b.go&&Math.abs(d)<330&&n>30)t.cue('tap')
    if(!b.go&&(q.tug===t.s.tick&&n>20||Math.abs(d)<70||n>900)){b.go=b.t;q.silk=0;t.cue();t.emit('creak',q.x,570);b.from=t.all.map(p=>[p.id,p.x,p.y]);t.g.wozx=q.x;t.say('hamulec',c);for(const p of [a,c])p.pose=''}
    if(b.go){
     const k=Math.min(1,(b.t-b.go)/30);t.g.still=1
     b.from.forEach(([id,x,y],i)=>{const p=byId(t,id);if(!p||p.dead)return;const [X,Y]=hop(k,x,y,q.x+66-i*34,538,90);Object.assign(p,{x:X,y:Y,vx:0,vy:0,act:null,f:-1,ground:-1})})
     if(k>=1){t.g.still=0;t.take(q);t.go('zjazd')}
    }
   }},
  // It rolls home by itself, and it takes passengers.
  zjazd:{map:'b',at:[5626,538],check:true,f:-1,
   set(t){street(t);t.g.wozx=5560;t.npc('zwrotnik',5632,undefined,{tag:'z1',f:-1});t.npc('zwrotnik',5480,undefined,{tag:'z2',f:-1})},
   start(t,b){
    const g=t.g,x=g.wozx||5560;t.mood(2);t.tune('inn');t.goal(null);b.v=.6;b.id=t.solid(x-110,540,220,18,1,{look:'tortjazda',roll:0}).id;b.kto=[];b.off=0;t.tip('jazda',460)
    // Whoever sees it coming hangs himself out of the way.
    const list=['kuzyn','ciocia','kuzynek','kuzynka','babcia','kuzyn','kuzynka'];b.wisi=[]
    list.forEach((k,i)=>{const X=x-760-i*640;if(X<620)return;const p=t.ladder(k,X,455,{tag:'wisi',v:0,to:9999,reach:1,f:1});p.part.stop=1;b.wisi.push(p.id);t.put('petla',X,390,{small:1})})
   },
   step(t,b){
    const f=t.floor(b.id),on=t.all.filter(p=>p.ground===500+f.id||p.ground<0&&p.x>f.x-20&&p.x<f.x+240)
    b.v=Math.min(on.length?7.4:4.3,b.v+(b.v<4?.045:.02));if(!on.length)b.v=Math.max(4.1,b.v-.1)
    t.move(f,f.x-b.v,540);f.roll-=b.v/22;t.g.wozx=f.x+110
    if(b.t===50)t.say('samo')
    if(b.t%64===20)t.emit('wheel',f.x+110,600)
    if(b.t===3)for(const k of ['z1','z2'])t.walk(t.who(k),f.x-600,3.6)
    if(!on.length&&t.quiet&&++b.off%200===60)t.say('doganiaj')
    BOX.forEach(([x],i)=>{if(t.shown(B0+i)&&f.x<x+70&&f.x+220>x){t.hide(B0+i);t.emit('crack',x+30,560);t.emit('plank',x+30,560);t.shake(8)}})
    // Caught people sit down where there is room.
    for(const p of ALL(t)){
     if(p.tag==='wisi'&&p.part.st==='climb'){if(Math.abs(p.x-f.x-110)<520)p.pose='flail';if(on.length&&p.x-t.p.x>-460&&p.x<t.p.x)b.cue=b.t}
     if(p.tag==='wisi'&&p.part.st==='safe'){p.tag='jazda';p.part={st:'down',a:0};b.kto.push(p.id);t.say(['wsiadl','wsiadla','wsiadl3','wsiadl','pelny'][b.kto.length-1]||'wsiadl3',p)}
    }
    t.cue(b.cue===b.t&&b.kto.length<3?'tap':'')
    b.kto.forEach((id,i)=>{const p=byId(t,id);if(!p)return;const row=i>3?1:0;Object.assign(p,{x:f.x+118+(i-row*4)*27+row*14,y:540-row*46,vx:0,vy:0,ground:500+f.id,f:-1,pose:i%2?'cheer':'sit'})})
    if(f.x<420&&!b.koniec){b.koniec=1;t.g.goscie=b.kto.length;t.cue();t.emit('crowd',f.x,500);t.cut('zwrot')}
   }},
  // The floor was rented. It goes back from the middle.
  zwrot:{map:'a',at:2060,check:true,
   set(t){room(t);table(t);only(t,[]);t.g.rwa=[];const n=t.g.goscie??4;t.g.lamp=0;t.g.combo=0
    pair(t,2532,2588,{pose:'dance'});t.npc('wiesiek',2250,undefined,{tag:'wujek',f:1});t.npc('olek',1960,undefined,{f:1})
    for(let i=0;i<8;i++){const p=guest(t,KINDS[i],1390+i*42+(i>3?60:0),{f:1});if(i<n)p.shoes=0}
    t.put('stos',3830,600,{n:0,small:1});t.npc('dyszel',3640,undefined,{f:-1}).hold='kwity'},
   start(t,b){t.mood(0);t.tune('party');t.g.scena='zwrot';b.w=0;b.dead=0;t.props('tortstol').forEach(q=>q.wrocil=1);t.props('tortstol')[0].kwit=0},
   step(t,b){
    const v=beat(t,b),g=t.g,d=t.who('dyszel'),l=t.who('lena'),w=t.who('wit')
    guests(t,v);prying(t);onBeat(t,b,v);for(const p of ALL(t))if(p.tag==='poszli'&&(p.x>3900||p.y>720))t.gone(p)
    const gone=[...Array(N).keys()].filter(k=>!t.shown(1+k)).length;t.props('stos')[0].n=gone
    if(b.w===0){
     if(b.t===20)t.say((g.goscie??4)>0?'wrocil':'wrocilsam','wujek')
     if(b.t===150){const o=t.who('olek');o.hold='wisienka';t.pose(o,'cheer');t.say('wisienka',o)}
     if(b.t===260){t.walk(d,3340,2.2,-1);t.pose(t.who('olek'),'')}
     if(b.t===380){t.g.still=0;t.say('podloga')}
     if(b.t===386){t.say(t.f.dyszel?'cien1':'cien0',d)}
     if(b.t===520){b.w=1;for(const k of ['olek','wujek'])t.walk(t.who(k),k==='olek'?1660:1600,3.4,1);t.walk(d,3560,3,-1);for(const p of [l,w]){t.walk(p,p===l?1900:1950,2.6);p.pose=''}t.lock(1730,3390);t.mood(1);t.crew(1);for(const x of [3330,3250,3160]){const p=t.foe('zdejmak',x,undefined,{wait:50});if(x===3250)p.hold='plank'}t.tip('cios',620);t.say('srodek',d);pry(t,8)}
     return
    }
    home(t,b,b.w===1?1500:1900)
    // The band is still playing: a blow on the beat sends them a good deal further.
    if(b.w===1&&!b.rada){b.rada=1;t.tip('wrytm',420)}
    const e=b.w<3&&t.now('hit',e=>t.s.roster[e.b]),q=e&&byId(t,e.a);if(q&&q.team===1&&(v.k<.24||v.k>.84)){const d=Math.sign(q.x-t.p.x)||1;t.push(q,d*11,-9);q.kd=1;q.stun=Math.max(q.stun,30);t.emit('clap',q.x,480);t.shake(4)}
    if(b.w===1&&!t.foes.length){b.w=2;b.at=b.t;t.crew(2);pry(t,7)}
    if(b.w===2&&b.t-b.at===70){t.foe('zdejmak',1790,300,{wait:60});t.foe('zdejmak',3330,undefined,{wait:90});t.foe('lomik',3240,undefined,{wait:120})}
    if(b.w===2&&b.t-b.at===330)pry(t,9)
    if(b.w===2&&b.t-b.at>90&&!t.foes.length&&!g.rwa.length){if(t.shown(1+9))return pry(t,9);b.w=3;b.at=b.t;t.mood(0);for(const p of [l,w]){p.pose='dance';t.walk(p,p===l?2330:2352,1.7)}g.r=2990}
    if(b.w===3)return falling(t,b,l,w)
    if(b.w===4&&b.t-b.at===60){t.mood(1);t.crew(2);g.r=3390;for(const p of [l,w]){p.part=null;t.walk(p,p===l?1660:1615,2.4)}const p=t.foe('beben',3330,undefined,{wait:90});p.hold='beben';b.bid=p.id;t.say('beben',p);t.foe('zdejmak',1790,300,{wait:140});t.foe('lomik',3250,undefined,{wait:160});pry(t,6)}
    if(b.w===4&&b.t-b.at===400)pry(t,10)
    if(b.w===4&&b.t-b.at>90){
     // The big one marks "one" with his feet. The drum goes up a beat earlier.
     const p=ALL(t).find(q=>q.id===b.bid&&!q.dead);if(p&&v.tick&&v.n%6===5&&!p.stun&&p.ground>=0&&!p.broken){p.pose='cheer';for(const s of [-6.4,6.4])t.threat({k:'dudni',x:p.x,y:566,w:34,h:34,warn:32,live:90,vx:s,dmg:9,by:p.id})}
     if(p&&v.tick&&v.n%6===0){p.pose='';if(!p.stun)t.emit('stamp',p.x,600)}
     if(!t.foes.length&&!g.rwa.length){if(t.shown(1+10))return pry(t,10);b.w=5;b.at=b.t;t.mood(0);t.free();t.g.haz=[];t.say('poboju',d);t.heal(.4)}
    }
    if(b.w===5&&b.t-b.at===210)t.go('wujek')
   }},
  // Nobody goes home. He has the boards under his arm.
  wujek:{map:'a',at:2060,check:true,
   set(t){room(t);table(t);only(t,[6,7,8,9,10]);t.npc('wiesiek',1600,undefined,{tag:'wujek',f:1});t.npc('olek',1660,undefined,{f:1});pair(t,1660,1615);for(let i=0;i<8;i++)guest(t,KINDS[i],1390+i*42+(i>3?60:0),{f:1});t.put('stos',3830,600,{n:5,small:1});t.npc('dyszel',3560,undefined,{f:-1}).hold='kwity'},
   start(t,b){const g=t.g,u=t.who('wujek');g.on=false;g.l=X0+10;g.r=EDGE-10;g.scena='wujek';g.lamp=0;g.combo=0;t.mood(1);t.goal(null);b.m='niesie';b.r=0;b.odm=0;b.at=0;b.bi=0;u.st.speed=1.35;u.hold='deski';t.walk(u,2300,5.4)
    for(const p of t.all)p.x=t.clamp(p.x,g.l+30,g.r-30)},
   step(t,b){
    const v=beat(t,b),g=t.g,u=t.who('wujek'),n=b.t-b.at,set=m=>{b.m=m;b.at=b.t}
    guests(t,v);prying(t);if(!u)return
    if(u.y>760){Object.assign(u,{x:u.x<2560?2250:2870,y:380,vx:0,vy:0});t.say('winda',u)}
    if(b.m==='niesie'){
     if(b.t===20)t.say('niekoniec',u)
     if(b.t%26===0&&b.t>40){const k=[6,7,8,9,10].find(k=>!t.shown(1+k));if(k!==undefined){t.show(1+k);t.emit('plank',at(k),600,{n:k});t.emit('knock',at(k),600);t.walk(u,at(k)+30,5.4)}t.props('stos').forEach(q=>q.n=Math.max(0,q.n-1))}
     g.krzywo=1
     if(b.t>300){u.hold='';t.say('zwrotki',u);set('szal')}
     return
    }
    if(b.m==='szal'){
     const p=t.p
     if(n===1){b.dir=Math.sign(p.x-u.x)||1;u.f=b.dir;u.go=null;u.pose='cheer';t.threat({k:'lane',x:u.x+b.dir*260,y:548,w:520,h:52,warn:46,live:0,dmg:0})}
     if(n===46){u.pose='dance';t.walk(u,t.clamp(u.x+b.dir*760,g.l+40,g.r-40),6);t.emit('stamp',u.x,600)}
     if(n>46)for(const o of t.all)if(!o.inv&&Math.abs(o.x-u.x)<42&&Math.abs(o.y-u.y)<56)t.hurt(o,{dmg:5,kx:b.dir*8,ky:-9,stun:20,x:u.x})
     if(punched(t,b,u,v)||n>50&&!u.go||n>210){u.pose='';if(u.ground>=0){u.go=null;set('reka')}}
     return
    }
    if(b.m==='reka'){
     if(n===24){t.give(u,1);t.say(b.odm?'sam':['zapraszam','zapraszam2','zapraszam3'][b.r],u);t.tip('reka',300)}
     if(n>24){t.face(u,t.p);if(t.near(t.p,u,190))t.cue('tap');else{t.cue();if(n%40===0&&u.ground>=0)t.walk(u,t.clamp(t.p.x+(t.p.x<u.x?110:-110),g.l+40,g.r-40),2.6)}}
     if(punched(t,b,u,v)&&n>24)b.at=b.t-25
     const e=t.took(u)&&t.now('took'),force=b.odm>=2&&n>120&&Math.abs(t.p.x-u.x)<150
     if(e||force){t.cue();t.give(u,0);b.par=e?e.a:t.p.id;b.cx=t.clamp((byId(t,b.par).x+u.x)/2,g.l+90,g.r-90);b.i=0;b.miss=0;b.was='';b.next=0;b.lim=region(t,b.cx);b.lim[0]=Math.max(b.lim[0],Math.min(1890,b.lim[1]-330));b.cel=t.clamp(b.cx,b.lim[0]+60,b.lim[1]-60);b.side=byId(t,b.par).x<u.x?-1:1;u.go=null;set('taniec');t.tip(b.r?'':'prowadz',360);return}
     if(n>420&&!(b.odm>=2)){b.odm++;t.give(u,0);t.cue();t.say('zwrotki2',u);set('szal')}
     return
    }
    if(b.m==='taniec')return lead(t,b,u,v,set)
    if(b.m==='spi'){
     if(n===20)t.walk(u,t.clamp(u.x,1800,3300),2)
     if(n===70){t.pose(u,'sit');t.mood(0);t.face(u,t.p)}
     if(n===110){t.hold();t.talk('siad')}
     if(n===130){t.pose(u,'sleep');t.emit('snore',u.x,560)}
     if(n===200)t.cut('wolny')
    }
   }},
  // One slow one. Whoever holds out a hand may be taken by it.
  wolny:{map:'a',at:1560,check:true,
   set(t){t.g.scena='wolny';t.g.lamp=0;t.g.combo=0;t.g.krzywo=0;only(t,HOLE);t.put('dom',1560,600,{w:120});t.put('stol',1290,600,{w:330,small:1,noc:1});t.put('girlandy',2560,170,{small:1});band(t);t.put('ges',1130,600,{small:1,st:'sit'});t.put('tortstol',3480,600,{small:1,pusty:1});t.put('stos',3830,600,{n:4,small:1,stara:1});t.put('jablko',1420,556,{small:1})
    t.npc('bronia',1880,undefined,{f:-1});const k=t.npc('kluska',2170,undefined,{f:-1,shoes:1});k.hold='tree';t.npc('olek',2920,undefined,{f:-1});const d=t.npc('dyszel',3200,undefined,{f:-1});t.npc('babcia',3040,undefined,{f:-1});t.npc('wiesiek',1700,undefined,{tag:'wujek',pose:'sleep',f:1})
    pair(t,2542,2580,{pose:'arms'});guest(t,'ciocia',3300,{pose:'sit'});guest(t,'kuzynek',1450,{pose:'sleep'});t.npc('zwrotnik',3380,undefined,{f:-1,tag:'z1'});t.npc('zwrotnik',3420,undefined,{f:-1,tag:'z2'})},
   start(t,b){t.mood(0);t.tune('lamp');b.n=0;b.kto={};b.d=null;b.nic=0;t.goal(1880);t.say('wolny','dyszel')},
   step(t,b){
    const g=t.g,a=t.props('jablko')[0],k=(b.t%520)/520;t.pulse(52)
    if(a){const s=Math.max(0,Math.min(1,(k-.3)*2.4));a.x=1420-s*190;a.y=556+(s>.93?Math.min(44,(s-.93)*700):0)}
    if(t.use(1230,'Pod stołem',undefined,46)){t.say('deska');t.f['find.p3']=1;t.save()}
    if(t.use(1390,'Jabłko',undefined,46))t.say('jablko')
    if(t.use(1700,'Wujek',undefined,50))t.say('spi')
    if(t.use(3830,'Stara deska'))t.say('stara')
    if(t.use(3480,'Tort',undefined,56)){t.say('resztka');t.heal(1)}
    goose(t,b)
    if(b.t%230===100)t.emit('snore',1700,560)
    const LINES={bronia:'tbronia',kluska:'tkluska',olek:'tolek',dyszel:'tdyszel',babcia:'tbabcia'}
    if(!b.d){
     for(const p of ALL(t))if(LINES[p.kind]&&!p.dead){const free=!b.kto[p.kind]&&t.near(t.p,p,420);if(free&&!p.give){t.give(p,1);t.face(p,t.p)}else if(!free&&p.give)t.give(p,0)}
     const p=ALL(t).find(q=>LINES[q.kind]&&t.took(q)),close=!b.n&&ALL(t).some(q=>q.give&&t.near(t.p,q,130));t.cue(close?'tap':'')
     b.nic++
     // A shy person gets asked.
     const br=t.who('bronia');if(!b.n&&b.nic>620&&br&&!t.near(t.p,br,90))t.walk(br,t.p.x+60,1.6,-1)
     const e=p&&t.now('took'),who=p||(!b.n&&b.nic>760&&br&&t.near(t.p,br,120)?br:null)
     if(who){const h=e?byId(t,e.a):t.p;b.d={id:who.id,h:h.id,at:b.t,side:who.x<h.x?-1:1};b.kto[who.kind]=1;b.n++;b.nic=0;who.go=null;who.give=0;t.cue();t.say(LINES[who.kind],who);t.put('swiatlo',(who.x+h.x)/2,520,{n:b.n,small:1});t.emit('lampon',h.x,480);t.goal([0,2170,2560,3040,3200,3480][b.n])}
    }else{
     const p=byId(t,b.d.id),h=byId(t,b.d.h),age=b.t-b.d.at,s=Math.sin(age/42)
     if(!p||!h||h.dead||age>330||age>90&&Math.abs(p.x-h.x)>190){if(h)h.pose='';if(p)p.pose='';b.d=null}
     else{
      const still=!(t.s.pads[h.id].b&3);if(still)h.vx=s*.55;h.pose=still&&h.ground>=0?'arms':'';p.pose='arms'
      p.vx+=(h.x+b.d.side*46-p.x)*.03;h.f=b.d.side;p.f=-b.d.side
      if(age%180===179){b.d.side*=-1;t.push(p,-b.d.side*-2,-3)}
     }
    }
    for(const q of t.props('swiatlo')){q.y+=(150+q.n*26-q.y)*.006;q.x-=.12}
    if(!b.koniec&&!b.d&&(b.n>=3||b.n>=3&&t.near(t.p,2560,300)||b.nic>(b.n>=3?500:b.n?900:1800))){b.koniec=b.t;t.say('pora','dyszel');t.goal(2560)}
    if(b.koniec&&b.t-b.koniec===200)t.cut('strony')
   }},
  // Two people, two edges, one scarf with two ends. Nobody says what is right.
  strony:{map:'a',at:2560,check:true,
   set(t){ends(t)},
   start(t,b){t.mood(0);t.tune('lamp');t.g.l=2310;t.g.r=2810;t.cam({x:2560,y:430,z:1.12});b.a='';b.konc=0;t.say('dwie','lena')},
   step(t,b){
    const w=t.who('wit'),l=t.who('lena'),h=t.p,qs=t.props('koniec'),tug=qs.find(q=>q.tug===t.s.tick),W=2285,L=2835
    t.pulse(52)
    for(const p of t.all)if(p.x<2510&&p.ground>=0&&p.x>2320||p.y>700)p.nic=0
    if(!b.a){
     for(const q of qs)q.silk=b.t>90?1:0
     if(b.t>330)t.cue('tap')
     if(tug){b.a=tug.strona;b.at=b.t;b.kto=h.id;t.cue();tug.silk=0;t.say(b.a==='w'?'trzymaw':'trzymal',b.a==='w'?w:l);t.emit('snag',tug.x,540,{a:h.id,n:0})}
     else if(b.t===600)t.say('konce','olek')
     else if(b.t>1500&&(b.pad=t.s.pads[h.id]?.b?b.t:b.pad||0)&&b.t-b.pad<600||b.t>5400){b.a='oba';b.at=b.t;t.cue()}
    }else if(!b.wynik){
     const n=b.t-b.at
     if(b.a!=='oba'){
      if(n===50)t.say('konce','olek')
      if(tug){b.a='oba';b.at=b.t;tug.silk=0;t.emit('snag',tug.x,540,{a:h.id,n:0})}
      else if(n>250){b.wynik=b.a;b.at=b.t}
     }else{if(n===30)t.say('oba',w);if(n>330){b.wynik='oba';b.at=b.t}}
    }
    // The scarf: from her hands to one of them, or to both.
    t.g.konce=b.a&&!(b.wynik&&b.t-b.at>50)?b.a:''
    if(b.a&&!b.wynik){const p=b.a==='w'?w:b.a==='l'?l:null;t.all.forEach(q=>{if(Math.abs(q.vx)<.5&&q.ground>=0){q.pose='arms';if(p)q.f=Math.sign(p.x-q.x)||1}});for(const q of [w,l])if(b.a==='oba'||q===p)q.pose='lean'}
    if(!b.wynik)return
    const n=b.t-b.at,k=Math.min(1,n/46),s=b.wynik
    if(n===1){t.all.forEach(q=>q.pose='');w.pose=l.pose='';t.emit('rip',2560,500);if(s==='oba')t.all.forEach((q,i)=>{q.x=2560-i*20})}
    if(s==='w'||s==='oba'){const [x,y]=hop(k,W,600,s==='w'?L+34:2536,600,s==='w'?190:120);if(n<=46)pin(w,x,y)}
    if(s==='l'||s==='oba'){const [x,y]=hop(k,L,600,s==='l'?W-34:2586,600,s==='l'?190:120);if(n<=46)pin(l,x,y)}
    if(n===46){w.part=l.part=null;w.ground=l.ground=-1;w.y=l.y=598;t.emit('catch',s==='w'?L:s==='l'?W:2560,560,{});t.emit('crowd',2560,500);t.f.wed={w:1,l:2,oba:3}[s];t.save();t.face(w,l);t.face(l,w)
     t.put('swiatlo',2560,480,{n:6,small:1})}
    if(n===90){w.pose=l.pose='arms';t.say({w:'jego',l:'ja2',oba:'oboje'}[s],s==='l'?w:l)}
    if(n===430)t.go('koniec')
   }},
  // Everything is returned, one item complains in its sleep.
  koniec:{
   start(t,b){
    t.free();t.cam();only(t,[]);t.g.scena='koniec';t.tune('party');t.mood(0);t.goal(3900);t.emit('plank',2360,600);t.emit('plank',2760,600);for(const q of t.props('koniec'))t.take(q)
    for(const p of t.all)p.pose=''
    b.m=[t.npc('zwrotnik',1760,undefined,{tag:'z1'}).id,t.npc('zwrotnik',1900,undefined,{tag:'z2'}).id];b.x=1830;t.say('dalej','bronia')
   },
   step(t,b){
    const v=beat(t,b),u=t.who('wujek'),y=538;guests(t,v)
    // A plank, two caps and an uncle. He conducts.
    if(b.t>40)b.x+=b.x<t.p.x-240?3.6:2.3
    b.m.forEach((id,i)=>{const p=byId(t,id);if(p)Object.assign(p,{x:b.x+(i?72:-72),vx:2.3,f:1})})
    const q=t.props('nosze')[0]||t.put('nosze',b.x,y,{small:1});q.x=b.x;q.y=y
    if(u){pin(u,b.x,y);u.pose=b.t%300<200?'sleep':'sit';if(b.t%300===200)t.say('gorzko',u)}
    if(b.t%230===60)t.emit('snore',b.x,500)
    const c=t.props('wozik')[0],l=t.who('lena'),w=t.who('wit')
    if(t.f.wed===1&&c&&b.t>120){c.x+=1.5;c.roll=(c.roll||0)+.06;for(const [p,o] of [[l,-34],[w,20]]){pin(p,c.x+o,546);p.f=1;p.pose=b.t%200<90&&p===l?'wave':'sit'}}
    if(b.t===260)t.say('rachunek','dyszel')
    if(t.use(3480,'Tort',undefined,56)){t.say('resztka');t.heal(1)}
    for(const k of ['olek','kluska','bronia']){const p=t.who(k);if(p&&t.p.x>2900&&!p.go&&p.x<t.p.x-160)t.walk(p,Math.min(3900,t.p.x-120),2.8)}
    if(t.p.x>3880||b.t>2600)t.end()
   }}
 }
})

function goose(t,b){
 if(!t.use(1130,'Gęś',undefined,40))return
 b.g=(b.g||0)+1;const q=t.props('ges')[0];q.at=t.time;t.emit('goose',1130,560);t.say(t.f.goose?'gesznajoma':b.g%2?'ges':'ges2')
 if(!t.f.goose&&b.g%2===0)t.push(t.p,7,-6)
}
function street(t){for(const [k,x,o] of [['house',160,{n:2,w:130,h:190}],['stall',760,{n:0}],['house',1620,{n:1,w:120,h:200}],['stall',1780,{n:1}],['house',2700,{n:4,w:140,h:180}],['washing',2920,{w:220}],['stall',2790,{n:2}],['house',3900,{n:3,w:130,h:210}],['stall',4110,{n:3}],['house',5080,{n:0,w:130,h:190}],['magazyn',5800,{small:1}],['stall',5250,{n:4}]])t.put(k,x,600,o)}
// Awnings throw back whoever lands on them.
function bounce(t,i0,n){for(const p of t.all)if(p.ground>=i0&&p.ground<i0+n&&!p.stun){t.push(p,p.vx,t.s.pads[p.id].b&16?-17.5:-13.5);t.emit('jump',p.x,p.y,{a:p.id})}}
// A blow on the beat sends them up; four in a row lift the whole floor.
function onBeat(t,b,v){
 const g=t.g
 for(const e of [...t.s.fx]){
  if(e.at!==t.s.tick||e.t!=='hit'||!t.s.roster[e.b]||['boom','lava','void'].includes(e.k))continue
  const o=byId(t,e.a);if(!o||o.team!==1||o.dead||!(v.on||g.time-(g.good??-99)<16)||o.up>g.time)continue
  o.up=g.time+20;t.hurt(o,{dmg:9,kx:(e.d||1)*5,ky:-15,stun:44,kind:'boom',x:o.x-(e.d||1)*20});g.up=g.time;g.upx=o.x;t.emit('lampon',o.x,o.y-60)
 }
 if(g.combo>=4){g.combo=0;g.wave=g.time;wave(t);for(const o of t.foes)if(o.ground>=0)t.hurt(o,{dmg:7,kx:0,ky:-13,stun:40,kind:'boom'})}
 for(const e of t.s.fx)if(e.at===t.s.tick&&e.t==='ko'&&!b.siat&&t.s.players.some(o=>o.id===e.a&&o.y>700)){b.siat=1;t.say('siatka')}
}
// They dance over the edge and do not notice.
function falling(t,b,l,w){
 const n=b.t-b.at
 const S=2332,A=66
 if(!b.pad&&(l.x>2314&&w.x>2336||n>420)){b.pad=b.t;l.go=w.go=null;t.emit('creak',2430,600)}
 if(!b.pad)return
 // A few steps on nothing at all, as long as nobody looks down.
 if(b.t-b.pad<A){const x=S+(b.t-b.pad)*1.9;pin(l,x,599);pin(w,x+24,599);w.f=-1;l.f=1;l.pose=w.pose='dance';return}
 if(b.t-b.pad===A){t.drop1(l,{v:1.25,vx:.25,to:900});t.say('spadli','gosc')}
 const q=l.part
 if(!b.zl&&(q?.st==='fall'||q?.st==='reel'||q?.st==='safe')){pin(w,l.x+(l.f>0?24:-24),Math.min(800,l.y));w.f=-l.f;w.pose='dance'}
 if(!b.zl&&q?.st==='fall'){t.cam({x:2480,y:Math.min(620,l.y-60),k:.06});t.cue('tap')}
 if(!b.zl&&q?.st==='safe'){b.zl=b.t;b.ok=1;t.cue();t.cam();l.part=w.part=null;[l,w].forEach((p,i)=>Object.assign(p,{x:t.p.x>2560?Math.max(2740,t.p.x+54)+i*24:Math.min(2330,t.p.x-54)-i*24,y:598,vx:0,vy:0}));l.pose=w.pose='dance';l.baza=w.baza='dance';t.say('zlapani',l);wave(t)}
 if(!b.zl&&q?.st==='lost'){pin(w,l.x,800);t.cue();t.cam();w.hide=1;if(!b.lost)b.lost=b.t;if(b.t-b.lost>70){b.zl=b.t;for(const [p,x] of [[l,2200],[w,2226]]){p.hide=0;p.part=null;Object.assign(p,{x,y:470,vx:0,vy:0});p.pose='dance'}w.hold='kwity';t.say('faktura',w)}}
 if(b.zl&&b.t-b.zl>170){b.w=4;b.at=b.t}
}
// Firm boards around x, from edge to edge.
function region(t,x){let l=x,r=x;while(l>t.g.l+20&&t.y(l-20)!==null)l-=20;while(r<t.g.r-20&&t.y(r+20)!==null)r+=20;return [l,r]}
// Whoever is left alone long enough simply finishes his shift.
function home(t,b,max){
 if(b.zm!==b.w){b.zm=b.w;b.od=b.t}
 if(b.t-b.od<max||!t.foes.length)return
 t.say('fajrant',t.foes[0]);t.g.haz=[];for(const p of [...t.foes]){Object.assign(p,{team:0,npc:1,meek:1,warn:0,tag:'poszli',pose:''});t.walk(p,3980,3)}
}
// He laughs at a fist, and spins.
function punched(t,b,u,v){
 const p=t.all.find(p=>p.act&&!p.act.hit&&(p.x-u.x)*p.f<0&&Math.abs(p.x-u.x)<92&&Math.abs(p.y-u.y)<70&&!['scarf','leash','hold','whirl','swing'].includes(p.act.k)&&p.act.age>4&&p.act.age<12)
 if(u.lot&&u.ground>=0&&u.vy>=0){u.lot=0;t.emit('quake',u.x,600,{a:u.id});t.shake(7);wave(t,-8);for(const o of t.all)if(o.ground>=0&&Math.abs(o.x-u.x)<500)t.push(o,o.vx,-8)}
 if(!p||u.cisza>t.time)return false
 u.cisza=t.time+40;b.bi++;u.go=null;t.push(u,p.f*5,v.on?-15:-8);u.lot=1;u.kr=40;t.emit('hit',u.x,u.y-40,{a:u.id,b:p.id,n:0,k:'jab1',big:v.on?1:0,w:1,d:p.f});if(b.bi%3===1)t.say(b.bi===1?'boks':'boks2',u)
 return false
}
// One bar, one move. Both bodies are led, the pads only answer.
function lead(t,b,u,v,set){
 const g=t.g,p=byId(t,b.par),n=b.t-b.at
 if(!p||p.dead){g.krok=null;u.go=null;return set('reka')}
 const LEN=[96,74,58][b.r]||58,age=b.next?b.t-b.next:0,bits=t.s.pads[p.id]
 const place=(x,y=600,o=b.side)=>{Object.assign(p,{x:x+o*33,y:Math.min(599,y),vx:0,vy:0,act:null,inv:Math.max(p.inv,2),f:-o,pose:'arms',ground:-1});Object.assign(u,{x:x-o*33,y:Math.min(599,y),vx:0,vy:0,f:o,ground:-1,pose:'arms'})}
 if(!b.next){b.cx+=t.clamp(b.cel-b.cx,-4,4);place(b.cx);if(v.bar&&n>(b.r?30:120)&&b.cx===b.cel){b.next=b.t;b.step=nextStep(t,b);b.inp='';g.krok={k:b.step,at:g.time,len:LEN};t.emit('beat',b.cx,500)}return}
 if(age<LEN){
  if(bits.b&1)b.inp='L';if(bits.b&2)b.inp='R';if(bits.b&16||bits.b&4)b.inp='J';if(bits.b&128)b.inp='S'
  g.krok.ok=b.inp===b.step?1:b.inp?-1:0
  // The bodies already lean where the hand asks.
  place(b.cx+(b.inp==='L'?-10:b.inp==='R'?10:0),600-(v.k<.3?4:0));return
 }
 if(age===LEN){b.hit=b.inp===b.step?1:0;b.was=b.step
  if(b.hit){t.emit('lampon',b.cx,400);t.emit('stamp',b.cx,600);b.i++;g.good=g.time;g.lamp=(g.lamp||0)+1;show(t,t.who('olek'),'jump')}
  else{b.miss++;if(b.miss%2===0)b.i++;t.emit('stamp',p.x,600);if(!b.nog){b.nog=1;t.say('noga',u)}}}
 const T=32,k=Math.min(1,(age-LEN)/T),e=k*k*(3-2*k),dx=b.step==='L'?-150:b.step==='R'?150:0
 if(b.hit){
  if(b.step==='J')place(b.cx,600-Math.sin(k*Math.PI)*120)
  else if(b.step==='S')place(b.cx,600-Math.sin(k*Math.PI)*26,b.side*Math.cos(k*Math.PI*2))
  else place(b.cx+dx*e,600-Math.sin(k*Math.PI)*22,b.side*(k<.99?Math.cos(k*Math.PI*2):1))
 }else place(b.cx,600-(k<.5?Math.sin(k*2*Math.PI)*24:0))
 if(k<1)return
 if(b.hit)b.cx+=dx
 if(b.i<BARS[b.r]){b.next=b.t;b.step=nextStep(t,b);b.inp='';g.krok={k:b.step,at:g.time,len:LEN};return}
 // The end of a dance. Behind their backs one board less.
 g.krok=null;b.next=0;b.r++;b.odm=0;p.pose=u.pose='';p.y=u.y=598;t.push(p,b.side*4,-4);wave(t)
 if(b.r>=BARS.length){t.say('jadzia',u);return set('spi')}
 for(const d of b.r===1?[8]:[7,9])if(Math.abs(at(d)-b.cx)>120)pry(t,d)
 t.say(b.r===1?'jadzia':'kradna',b.r===1?u:'dyszel');set('szal')
}
function ends(t){
 t.g.scena='wolny';only(t,HOLE);t.put('dom',1560,600,{w:120});t.put('okno',2150,600,{small:1});t.put('wozik',2990,600,{small:1,roll:0});t.put('stos',3830,600,{n:8,small:1,stara:1});t.put('tortstol',3480,600,{small:1,pusty:1});band(t)
 const l=t.npc('lena',2835,undefined,{f:-1}),w=t.npc('wit',2285,undefined,{f:1});t.put('koniec',2285,600,{silk:0,keep:1,high:40,w:44,h:80,strona:'w',small:1});t.put('koniec',2835,600,{silk:0,keep:1,high:40,w:44,h:80,strona:'l',small:1})
 t.npc('bronia',1990,undefined,{f:1});const k=t.npc('kluska',1920,undefined,{f:1,shoes:1,luggage:1});k.hold='tree';t.npc('olek',2060,undefined,{f:1});t.npc('dyszel',3130,undefined,{f:-1}).hold='kwity';t.npc('wiesiek',1830,undefined,{tag:'wujek',pose:'sleep'})
 guest(t,'babcia',3200,{f:-1});guest(t,'kuzynka',3260,{f:-1});guest(t,'kuzyn',3330,{f:-1})
}
}
