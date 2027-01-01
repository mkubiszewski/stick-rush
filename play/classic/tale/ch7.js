'use strict'
// Chapter 7. How chapters are written: docs/CHAPTERS.md
{
const cast=typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')
// ---- The long run. Floors that are laid just ahead of whoever comes first.
const LEN=9000,GAPS=[[1500,1760],[2620,3100],[3900,4540],[5560,6360]],W=160
const laid=[],firm=[];{let x=-200;for(const [a,b] of GAPS){firm.push([x,600,a-x,44,0]);for(let q=a;q<b;q+=W)laid.push([q,600,Math.min(W,b-q),44,0]);x=b}firm.push([x,600,7700-x,44,0]);firm.push([8420,600,900,200,0])}
const LEDGES=[[1040,470,170,16,1],[2060,480,150,16,1],[2250,370,180,16,1],[4880,470,190,16,1],[5140,360,150,16,1],[6640,470,170,16,1]]
const FIRST=firm.length
// Who is still busy with something, and where.
const LATE=[['rownia',760],['zofia',1240],['hipolit',1990],['but',2480],['wiesiek',3320],['lena',3700],['goose',4720],['pipa',5080],['dyszel',5420],['olek',6480]]
const gap=(g,i)=>26+i*13
function follow(t){
 const g=t.g,p=t.p;if(!p)return
 g.path??=[];g.path.push([Math.round(p.x),Math.round(p.y)]);if(g.path.length>240)g.path.shift()
 g.chain.forEach((k,i)=>{
  const o=t.who('za'+k);if(!o)return
  const n=g.path.length-1-gap(g,i),[X,Y]=g.path[Math.max(0,n)],was=o.x,k2=Math.min(1,(o.since=(o.since||0)+1)/40)
  o.x+=(X-o.x)*(.1+.9*k2);o.y+=(Y-o.y)*(.1+.9*k2);o.vy=0;o.vx=t.clamp(o.x-was,-9,9);o.ground=t.y(o.x,o.y-12)===null||Math.abs((t.y(o.x,o.y-12)??0)-o.y)>14?-1:o.ground
  if(Math.abs(o.x-was)>1)o.f=Math.sign(o.x-was);o.pose=Math.abs(o.vx)<.7?'cheer':''
 })
 t.wind(Math.min(.32,g.chain.length*.035))
}
function join(t,k){const o=t.who('tu'+k);if(!o)return;o.tag='za'+k;o.pose='';o.since=0;t.g.chain.push(k);t.emit('took',o.x,o.y-40);t.emit('clap',o.x,500)}
function late(t){
 t.g.chain??=[]
 for(const [k,x] of LATE){
  const done=t.g.chain.includes(k),kind=k==='but'?'bosy':k==='zofia'&&t.f.zofia!==1?'tragarz':k
  if(!done&&x<t.p.x-300)continue
  const o=t.npc(kind,done?t.p.x-60:x,undefined,{tag:(done?'za':'tu')+k,shoes:1,f:k==='rownia'?-1:1,pose:{rownia:'kneel',hipolit:'sit',wiesiek:'dance',pipa:'wave',lena:'cheer',dyszel:'kneel',but:'flail'}[k]||''})
  if(kind==='tragarz'||kind==='zofia')o.hold='tea'
  if(k==='lena')o.hold=t.f.wed===1?'window':''
  if(!done)t.put('dlon',x,600,{silk:1,small:1,h:60,w:36,high:36,who:k})
 }
}
// The floor ahead appears plank after plank.
function lay(t){
 GAPS.forEach(([a,b],n)=>{let i=0;for(let m=0;m<n;m++)i+=Math.ceil((GAPS[m][1]-GAPS[m][0])/W);for(let q=a;q<b;q+=W,i++){const id=FIRST+i,far=Math.max(...t.all.map(p=>p.x))
  if(!t.shown(id)&&q<far+430&&(t.g.laid??0)<=t.time){t.show(id);t.g.laid=t.time+5;t.emit('plank',q+W/2,600,{n:id,up:1});if((id&1)===0)t.emit('knock',q+W/2,600)}}})
}
const sup=(t,n)=>{t.f.sup=(t.f.sup||0)|n;t.save()},has=(t,n)=>((t.f.sup||0)&n)===n
// ---- The place where everything stops.
const P={dom:1560,lampa:2760,stol:1240,plotno:2132,brzeg:1130,dzwon:2866}
const stone=[[-200,600,1100,44,0],[900,600,200,14,0],[1100,600,1800,400,0],[3140,600,820,400,0],[1372,392,376,16,1],[2030,470,200,8,1],[2240,440,200,8,1]]
function goscie(t){
 t.put('plotno',P.plotno,600,{k7:0});t.put('talerz',P.stol+92,546,{k7:-1,front:1})
 const n=(k,x,o)=>t.npc(k,x,undefined,{shoes:1,...o})
 n('pipa',P.brzeg,{f:-1,pose:'sit'});n('monter',P.stol-118,{f:1,tag:'ocalony'});n('kluska',P.plotno+70,{f:1,hold:'tree'});n('olek',P.stol-60,{f:1,pose:'sit'})
 n('bronia',P.stol+40,{f:1,pose:'sit'});n('rownia',P.stol+130,{f:-1,pose:'sit'});n('bec',P.stol+250,{f:-1,hold:'pot'});n('dorota',P.dom-110,{f:-1})
 if(t.f.wed!==2)n('lena',P.dom+250,{f:1,pose:'sit'}),n('wit',P.dom+305,{f:-1,pose:'sit'})
}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch7',name:'Ląd',first:'czolo',tune:'front',
 people:{monter:['Monter','#b98a5a','cap'],tragarz:['Tragarz','#7e8fa8','cap',1.08],budowniczy:['Budowniczy','#d8b15a','cap',1.04],budowniczka:['Budowniczka','#9fb7c9','bun'],bosy:['Pan w jednym bucie','#c08a72','straw',1.02],latarnik:['Pan w szlafroku','#b7a6c8','cap',1],ocalony:['Monter','#b98a5a','cap'],sasiad7:['Sąsiad z filaru','#7f8a9a','hood']},
 maps:{
  a:{sky:'front',w:2700,name:'Czoło',solids:[[-200,600,2020,44,0],[1820,600,160,44,0],[1980,600,160,44,0],[2140,600,160,44,0],[2300,600,900,44,0],[1180,452,150,16,1]],hooks:[]},
  b:{sky:'front',w:LEN,name:'Czoło',solids:[...firm,...laid,...LEDGES],hooks:[[1640,300],[2860,290],[4120,280],[4360,300],[5760,290],[6000,270],[6220,290]]},
  c:{sky:'pier',w:3960,name:'Ląd',solids:stone,hooks:[]},
  d:{sky:'pier',night:true,w:3960,name:'Ląd',solids:stone,hooks:[]},
  e:{sky:'tail',night:true,w:1000,name:'Gdzieś w tyle',solids:[[250,600,520,300,0]],hooks:[]}
 },
 tips:{podaj:'Szarfa podaje deski.',ciag:'Szarfa bierze ze sobą każdego, kto się guzdrze.'},
 lines:{
  swieci:[['ja','W nocy coś świeciło tam przed nami.','hum'],['olek','Ledwo widzisz swój talerz! Patrz pod nogi: adres tysiąc!','joy']],
  tysiac:[['olek','Adres tysiąc! Ta podłoga ma przed sobą tysiąc dni spokoju!','joy'],['ja','I jeszcze pachnie lasem. Czymkolwiek jest ten las.','relief']],
  medalik:[['bronia','Plecy prosto, dziecko. Medal z blachy, ale klaskać będą naprawdę.','proud']],
  stragan:[['hipolit','Kamyk z Lądu! Prawdziwy. Gwarancja ważna do dnia, aż dopłyniemy.','proud'],['ja','A potem?','ask'],['hipolit','Potem nikt już nie będzie potrzebował kamyka.','sly']],
  stragan2:[['hipolit','Mam też łyżkę z Lądu. Wygląda jak zwykła — i właśnie to jest dowód.','sly']],
  deska:[['ja','Świeżo wydrapane: „JA TEŻ NA 604. OD KTÓREJ STRONY?”','joy'],['ja','No to pukajcie, do licha! Albo sama zapukam.','focus']],
  deskidaj:[['budowniczy','Ręce zajęte! Pani z szarfą, poproszę deskę!','focus']],
  d1:[['budowniczy','Leży. Następna!','proud']],
  d2:[['budowniczka','Za tysiąc dni ktoś się tu potknie. Pozdrawiamy!','sly']],
  d3:[['budowniczy','Trzy deski położone. Cały Most może iść spać.','relief'],['ja','Ja je położyłam?','ask'],['budowniczka','Pani. Trochę krzywo.','sly']],
  celuje:[['budowniczka','Jak kładziemy prosto? Patrzymy do tyłu, na gwiazdy. Równo z nimi.','hum'],['ja','A jak któraś zgaśnie?','fear'],['budowniczka','To celujemy według tych, co zostały.','hum']],
  ordery:[['rownia','W imieniu Urzędu Prostowania. Tysiąc dni służby, zero strat.','proud'],['ja','Dziękuję! Wisi prosto?','joy'],['rownia','Medal wisi prosto. To pani stoi krzywo.','sly'],['bronia','Brawo! Brawo, moje dziecko!','joy'],['kluska','W pełni zasłużenie. Mówię jako osoba… wielokrotnie uratowana.','hum']],
  swiatlo:[['pipa','Światło!','awe']],
  swiatlo2:[['pipa','TAM Z PRZODU!','awe'],['ja','Mówiłam!','proud']],
  lad:[['budowniczy','…To Ląd?','awe'],['hipolit','Niemożliwe! To znaczy: a nie mówiłem?!','awe']],
  buty:[['bronia','Masz, dziecko. Wzięłam ci pudełko spod łóżka.','relief'],['ja','Są strasznie sztywne.','sad'],['bronia','Bo nikt w nich jeszcze nigdzie nie doszedł.','hum']],
  start:[['pipa','Na co czekacie? Ostatnia mapa do Lądu, za darmo: TAM!','joy']],
  jrownia:[['rownia','Ta deska leży krzywo. Ta też. Tamta… a, niech leży!','joy']],
  jzofia:[['zofia','Biegnę, biegnę! Kto rozleje, ten zmywa!','joy']],
  jtragarz:[['tragarz','Niosę komuś herbatę! Tylko zapomniałem komu!','joy']],
  jhipolit:[['hipolit','Nie idę! A jeśli Ląd jest mały? A jeśli jest wilgotny?!','fear']],
  jbut:[['bosy','Jeden but wystarczy! Ląd zrozumie!','joy']],
  jwiesiek:[['wiesiek','Wesele idzie dalej! Dosłownie!','joy']],
  jlena:[['lena','Wit już pobiegł! Wrócił po mnie! I znowu pobiegł!','joy']],
  jgoose:[['goose','Gę.','proud']],
  jpipa:[['pipa','Nie biegnę, tylko szybko chodzę. To zupełnie co innego.','proud']],
  jdyszel:[['dyszel','Koło mi odpadło! Pierwszy raz w życiu idę pieszo!','awe']],
  jolek:[['olek','Czekałem na ciebie. Sekundę. Specjalnie!','sly']],
  kluskab:[['ja','Panie Kluska! Pan biegnie na samym czele!','joy'],['kluska','Dziś wszyscy biegną w moją stronę!','joy']],
  konieczdesek:[['budowniczy','Deski się skończyły! Dalej już nie przejdziemy!','fear'],['bec','Przejdziemy.','proud']],
  rzut:[['bec','Upuszczam ludzi zawodowo. Ale rzucam jeszcze lepiej.','proud']],
  znowu:[['dorota','Znowu wy.','tired'],['dorota','Spóźnieni. I jak zwykle krzywo.','resign']],
  czyto:[['ja','Dzień dobry. Czy to już Ląd?','ask'],['dorota','To jest filar. Ląd to ja mam co najwyżej w doniczkach.','hum'],['ja','Skąd pani ma takie białe buty?','ask'],['dorota','Z pudełka. Przecież są do chodzenia.','proud']],
  siostry:[['bronia','Łóżko było puste.','sad'],['dorota','Bo z niego wstałam.','focus'],['bronia','Szukałam cię w wodzie. Przez sześćdziesiąt lat.','sad'],['dorota','A ja ci przez ten czas świeciłam.','sad'],['bronia','…','sad'],['bronia','Myślałam, że to gwiazda.','awe']],
  siostry2:[['bronia','Przecież ty nie słodzisz.','hum'],['dorota','Słodzę. Dużo cię ominęło.','relief']],
  ilu:[['dorota','Ilu was tam jest?','ask'],['ja','Cały kraj.','awe'],['dorota','To krzesła przynieście własne.','hum']],
  toast:[['ocalony','Za Igę! Leciałem jak worek — bez butów, bez walizki, bez planu.','joy'],['ocalony','Gdyby nie ona, byłbym teraz mokry i bardzo nieżywy.','relief']],
  zupa:[['bec','Pomidorowa. Pomidory stąd, z grządki. Rosły! Wiedziałaś, że rosną?','awe'],['ja','A z czego były dotąd?','ask'],['bec','Z dobrych chęci.','sly']],
  talerz:[['rownia','Ta kluska to nasz Most.','focus'],['rownia','Proszę dobrze patrzeć.','focus']],
  talerz2:[['rownia','Każda deska idzie ciut w lewo. Celują na światła z tyłu, a te gasną.','sad']],
  talerz3:[['ja','…Wracamy po brzegu tego samego talerza.','fear'],['rownia','Siedem lat liczyłam. Miałam nadzieję, że to jednak komary.','sad']],
  gwiazda:[['ja','Nie zdążyłam go wtedy złapać.','sad'],['pipa','Nie. I całe szczęście.','sad'],['ja','…','resign'],['pipa','Trzecia lampa od lewej. Ma na imię Marek.','sad'],['pipa','Dobranoc mówi się mu i tak.','relief']],
  gwiazda2:[['ja','Wiedziałaś przez cały czas.','anger'],['pipa','Byłaś taka dumna. A czasem ktoś naprawdę spada.','sad'],['pipa','Skąd miałam wiedzieć, ile ci wolno powiedzieć?','sad']],
  numer:[['kluska','Państwo pozwolą — mój popisowy numer. Gram ja, a szarfę gra firanka.','hum']],
  numer2:[['ja','Dziękował pan. Jedenaście razy.','sad'],['kluska','Wypadało. Pani się zawsze tak cieszyła.','sad'],['ja','Przecież mógł pan powiedzieć!','anger'],['kluska','Mogłem. Jedenaście razy. Za pierwszym było głupio, za trzecim klaskali.','sad'],['ja','A ja klaskałam najgłośniej.','sad']],
  zawahala:[['kluska','A raz się pani zawahała. Byłem już jedną nogą w domu.','sad']],
  list:[['opis','„Szanowna Pani Igo! Zapraszam na kluski. Filar, drugi od pralni. Proszę zabrać łyżkę.”'],['opis','„I proszę nie łapać gospodarza. Z poważaniem, T. Kluska.”'],['kluska','Zaproszenie nadal aktualne. Kluski niestety już nie.','hum']],
  dzwon2:[['sasiad7','Ktoś dzwonił? Zimno u nas, wisi koc zamiast drzwi, ale czuć zupę!','hum']],
  dzwon1:[['sasiad7','Dobry wieczór! Pani dzwoni? U nas już się puka — mamy w co!','joy'],['ja','…Ładne drzwi.','awe'],['sasiad7','Prawda? Dziecko przestało kaszleć.','relief']],
  stoje:[['bronia','Nie patrz tak na mnie, dziecko. Jestem zajęta — jem z siostrą.','relief']],
  kolana:[['dorota','Robi się ciemno, a mnie kolana bolą na schodach. Kto tu młody?','tired']],
  lampa:[['rownia','Prosto…','awe'],['rownia','Prosto jest tam. Wcale nie tam, gdzie kładziemy deski.','awe']],
  zostane:[['bronia','No. W nocy się nie wysiada. Rano wracamy na most.','focus'],['ja','Ktoś musi pilnować lampy. Zostanę na tę jedną noc.','focus'],['bronia','…','sad']],
  zostane2:[['dorota','Knot przycina się co godzinę. I nie śpiewaj jej — nie znosi tego.','hum']]
 },
 notes:w=>[w.f.supper&&['Lampa','Knot przycinać co godzinę. Nie śpiewać.']],
 beats:{
  // The newest floor in the country.
  czolo:{map:'a',at:160,check:true,
   set(t){front(t)},
   start(t,b){t.mood(0);t.goal(1500);if(t.f.light)t.say('swieci','olek');else t.say('tysiac','olek')},
   step(t,b){
    if(t.use(520,'Świeża deska',undefined,54)){t.say('deska');t.flag('find.p7')}
    if(t.use(860,'Kamyk z Lądu')){t.say(b.h?'stragan2':'stragan');b.h=1}
    if(t.use(1225,'Celownik',452,60)){t.talk('celuje');t.cam({x:300,y:430,z:.9,k:.04});b.c=b.t}
    if(b.c&&b.t-b.c===150)t.cam()
    if(!b.m&&t.p.x>1050){b.m=1;t.say('medalik','bronia')}
    if(t.p.x>1540)t.go('deski')
   }},
  // For once the scarf builds.
  deski:{map:'a',at:1560,check:true,
   set(t){front(t)},
   start(t,b){b.n=0;b.air=[];t.goal(null);t.g.r=1840;t.say('deskidaj','budowniczy');t.tip('podaj')},
   step(t,b){
    const pile=t.props('sterta')
    if(b.n<3&&!b.air.length){if(b.t%240<150)t.cue('tap')}else t.cue()
    // Nobody waits for ever: after a while the builder reaches for the pile.
    const own=b.t>1300&&b.t%170===0&&pile[0]
    for(const q of pile)if(t.got(q)||q===own){t.take(q);const f=t.put('lot',q.x,q.y-30,{front:1,n:b.n,small:1});b.air.push({id:f.id,x:q.x,y:q.y-30,t:0,n:b.n++})}
    for(const a of b.air){const q=t.prop(a.id),k=Math.min(1,++a.t/46),X=1900+a.n*160;q.x=a.x+(X-a.x)*k;q.y=a.y+(604-a.y)*k-Math.sin(k*Math.PI)*190;q.a=k
     if(k>=1){t.take(q);t.show(1+a.n);t.emit('plank',X,600,{n:a.n,up:1});t.emit('knock',X,600);t.shake(4);t.g.r=1980+a.n*160;t.say('d'+(a.n+1),a.n===1?'budowniczka':'budowniczy');b.last=b.t}}
    b.air=b.air.filter(a=>a.t<46)
    if(b.n===3&&!b.air.length&&b.t-b.last>150)t.go('medal')
   }},
  medal:{map:'a',at:2060,check:true,
   set(t){front(t,1);for(let i=0;i<3;i++)t.show(1+i)},
   start(t,b){t.cue();for(let i=1;i<4;i++)t.show(i);t.g.r=2700;t.goal(2400);t.mood(0)
    const c=['monter','budowniczka','tragarz','budowniczy','monter','budowniczka'];c.forEach((k,i)=>{t.npc(k,i<3?1700-i*60:2640-i*20,undefined,{tag:'tlum',f:i<3?1:-1})});[2130,2180,2235,2560,2600,2650].forEach((x,i)=>t.walk(t.s.players.filter(p=>p.tag==='tlum')[i],x,2,x<2400?1:-1))
    t.walk(t.who('bronia'),2300,1.8,1);t.walk(t.who('olek'),2250,2.4,1);t.walk(t.who('kluska'),2510,2,-1)},
   step(t,b){
    const r=t.who('rownia')
    if(!b.m){if(t.near(t.p,2400,80)&&b.t>60){b.m=b.t;t.hold();t.face(t.p,1);t.cam({x:2400,y:500,z:1.45,k:.06})}return}
    const n=b.t-b.m
    if(n===30)t.talk('ordery')
    if(n===34){t.g.medal=1;t.emit('coin',2400,540);t.emit('clap',2300,500);for(const p of t.s.players)if(p.tag==='tlum'||['bronia','olek'].includes(p.kind))t.pose(p,'cheer')}
    if(n===120)t.cam({x:2480,y:430,z:1.05,k:.05})
    if(n===150){t.hush(1);t.say('swiatlo','pipa')}
    if(n===158)for(const p of t.s.players)if(p.npc){p.pose='';p.f=1}
    if(n===210){t.say('swiatlo2','pipa');t.g.light=t.time;t.emit('lampon',2700,400,{n:.4});t.all.forEach(p=>p.f=1);t.cam({x:2860,y:400,z:1.16,k:.035})}
    if(n===340){t.say('lad');t.cam({x:2480,y:440,z:1.05,k:.05})}
    // Nobody gives a sign. Everybody sits down at once.
    if(n===430)for(const p of t.s.players)if(p.npc&&p.kind!=='pipa')p.pose='sit'
    if(n===430)t.say('buty','bronia')
    if(n===520){for(const p of t.s.players)p.shoes=1;t.emit('knock',2400,600);t.emit('clap',2400,600)}
    if(n===580){for(const p of t.s.players)if(p.npc)p.pose='cheer';t.hush(0);t.mood(2);t.emit('bellbig',2300,300);t.say('start','pipa')}
    if(n===670)t.cut('bieg')
   }},
  // Everybody runs. Nobody chases them.
  bieg:{map:'b',at:260,check:true,
   set(t){t.g.chain=[];late(t)},
   start(t,b){t.g.bare=1;t.mood(2);t.goal(7600);t.g.r=7690;t.all.forEach(p=>p.shoes=1);t.tip('ciag');t.npc('kluska',560,undefined,{tag:'przodem',shoes:1,luggage:1,hold:'tree'})},
   step(t,b){
    run(t,b)
    if(b.t<700&&!t.g.chain.length&&t.s.players.some(o=>o.tag?.startsWith('tu')&&Math.abs(o.x-t.p.x)<280))t.cue('tap');else t.cue()
    if(t.p.x>4600)t.go('bieg2')
   }},
  bieg2:{map:'b',at:4640,check:true,
   set(t){t.g.chain??=[];late(t);t.npc('kluska',4980,undefined,{tag:'przodem',shoes:1,luggage:1,hold:'tree'});for(let i=0;i<laid.length;i++)if(laid[i][0]<4600)t.show(FIRST+i)},
   start(t,b){t.g.bare=1;t.mood(2);t.goal(7600);t.g.r=7690;t.all.forEach(p=>p.shoes=1);t.npc('bec',7560,undefined,{f:-1,shoes:1,hold:'table'});t.npc('budowniczy',7420,undefined,{f:-1,tag:'stoj',pose:'arms'})},
   step(t,b){run(t,b)
    if(t.p.x>7230){t.go('rzut')}
   }},
  // The planks are gone. Somebody is good at throwing.
  rzut:{map:'b',at:7260,check:true,
   set(t){t.g.chain??=[];late(t);t.npc('bec',7560,undefined,{f:-1,shoes:1,hold:'table'});t.npc('budowniczy',7420,undefined,{f:-1,tag:'stoj',pose:'arms'})},
   start(t,b){t.all.forEach(p=>p.shoes=1);t.g.bare=1;t.g.r=7690;t.goal(7540);t.say('konieczdesek','stoj');b.go=0;const k=t.who('przodem');if(k)t.walk(k,7470,3.4,1)},
   step(t,b){
    const z=t.who('bec')
    if(!b.go){follow(t);if(t.use(7560,'Wsiadaj na stół',undefined,90)||t.near(t.p,7560,140)&&(b.n=(b.n||0)+1)>20){b.go=b.t;t.g.still=1;t.hold();t.goal(null);t.say('rzut',z);z.f=1;t.wind(0)}return}
    const n=b.t-b.go
    if(n<70){const h=t.p;t.all.forEach((p,i)=>{p.x+=(z.x-6-i*20-p.x)*.2;p.y=600-Math.min(1,n/40)*z.h*1.12;p.vy=0;p.vx=0;p.ground=-1;p.pose='kneel'});if(n===60)t.cam({x:8060,y:380,z:.74,k:.05});return}
    if(n===70){z.hold='';t.emit('whistle',7560,400);t.emit('heave',7560,500);t.shake(12);t.hush(1);t.all.forEach((p,i)=>{p.pose='';t.push(p,13.2,-25+i)});b.x=7700;t.g.r=9000}
    // A long arc over the last of the water, in one breath, with everybody else behind.
    if(n>70&&n<190){t.all.forEach((p,i)=>{const k=Math.min(1,(n-70)/110);p.x=7560+(8600-i*50-7560)*k;p.y=526+(599-526)*k-Math.sin(k*Math.PI)*420;p.vy=0;p.vx=6;p.ground=k<1?-1:p.ground;p.pose=k<1?'flail':''})
     t.g.chain.forEach((q,i)=>{const o=t.who('za'+q),m=t.clamp((n-84-i*7)/110,0,1);if(o&&m>0){o.x=7560+(8540-i*26-7560)*m;o.y=526+73*m-Math.sin(m*Math.PI)*(380-i*9);o.vy=0;o.ground=-1;o.pose='flail'}})}
    if(n===180){t.emit('land',8600,600);t.shake(6);t.emit('gust',8600,500)}
    if(n===210)t.cut('cisza')
   }},
  // For the first time nothing is further to the right.
  cisza:{map:'c',at:330,check:true,
   set(t){t.g.bare=1;dom7(t);t.npc('dorota',P.plotno+20,undefined,{f:1,shoes:1,tag:'dorota'})},
   start(t,b){t.hush(1);t.tune('pier');t.mood(0);t.all.forEach(p=>p.shoes=1);t.g.still=1;t.cam({x:1500,y:400,z:.62,k:1})},
   step(t,b){
    const d=t.who('dorota')
    if(b.t===130){t.g.still=0;t.cam()}
    if(b.t===200)t.goal(P.plotno-60)
    if(!b.hi){if(t.near(t.p,P.plotno,190)){b.hi=b.t;t.goal(null);t.say('znowu',d);t.hush(0)}return}
    const n=b.t-b.hi
    if(n===200){t.face(d,-1);t.hold();t.talk('czyto')}
    if(n===210){const o=t.npc('bronia',P.plotno-900,undefined,{shoes:1,f:1});t.walk(o,P.plotno-40,1.05,1);t.cam({x:P.plotno-60,y:480,z:1.3,k:.03})}
    const br=t.who('bronia')
    if(br&&!b.stop&&t.at(br,P.plotno-40,20)){b.stop=b.t;t.emit('knock',br.x,600);t.put('laska',br.x-24,600,{small:1});t.pose(d,'');d.f=-1}
    if(!b.stop)return
    const m=b.t-b.stop
    if(m===100)t.talk('siostry')
    if(m===104){t.put('kubki7',P.plotno-46,600,{small:1,n:1});t.emit('tea',P.plotno,560)}
    if(m===180){t.props('kubki7')[0].n=2;t.emit('tea',P.plotno,560);t.pose(br,'sit');t.pose(d,'sit')}
    if(m===250)t.say('siostry2',br)
    if(m===430)t.say('ilu',d)
    if(m===470)t.cam()
    if(m===640)t.cut('kolacja')
   }},
  // Everybody brought a chair.
  kolacja:{map:'d',at:P.stol-240,check:true,
   set(t){t.g.bare=1;dom7(t);goscie(t);t.all.forEach(p=>p.shoes=1)},
   start(t,b){t.tune('pier');t.mood(0);t.keys();b.sit=0;b.pl=0;b.nu=0;if(!has(t,16)){t.say('toast','ocalony');sup(t,16);t.pose(t.who('ocalony'),'cheer');t.emit('clap',P.stol,500)}},
   step(t,b){
    if(t.use(P.stol-20,'Usiądź',undefined,40)){b.sit=b.t;t.all.forEach(p=>p.pose='sit');t.say('zupa','bec')}
    if(b.sit&&(b.t-b.sit>40&&Math.abs(t.p.vx)>.8)){b.sit=0;t.all.forEach(p=>p.pose='')}
    if(t.use(P.brzeg+60,'Pipa',undefined,70)){if(has(t,1))t.say('gwiazda2','pipa');else{sup(t,1);t.talk('gwiazda');b.star=b.t}}
    if(b.star&&b.t-b.star===10)t.cut('gwiazda')
    if(t.use(P.stol+92,'Talerz',undefined,36))talerz(t,b)
    if(t.use(P.plotno+70,has(t,4)&&t.f.letter?'List od pana Kluski':'Pan Kluska',undefined,56)){if(!has(t,4)&&!b.nu){b.nu=b.t;t.talk('numer');t.g.still=1;t.cam({x:P.plotno,y:470,z:2.1,k:.05});t.props('plotno')[0].at=t.time}else if(has(t,4)&&t.f.letter)t.talk('list');else if(has(t,4))t.talk('numer2')}
    if(b.pl)talerz2(t,b)
    if(b.nu)numer(t,b)
    if(t.use(P.dzwon,'Dzwonek kolejki',undefined,50)&&!b.dz){b.dz=b.t;t.emit('bellbig',P.dzwon,430)}
    if(b.dz&&b.t-b.dz===110){const o=t.npc('sasiad7',P.dzwon+70,undefined,{f:-1,pose:'wave',shoes:1});t.say(t.f.door===1?'dzwon1':'dzwon2',o);sup(t,8)}
    if(has(t,2)&&has(t,4)&&t.use(P.stol+40,'Bronia',undefined,26))t.say('stoje','bronia')
    if((has(t,7)||has(t,2)+has(t,4)+has(t,1)>1)&&!b.kol&&!b.pl&&!b.nu&&t.quiet){b.kol=b.t;const d=t.who('dorota');t.say('kolana',d);t.goal(P.lampa)}
    if(b.kol&&t.use(P.lampa,'Zapal lampę',undefined,70))t.go('lampa')
    // Whoever has seen nothing yet is shown the way after a while.
    if(!b.kol&&b.t%900===600)t.goal(!has(t,4)?P.plotno+70:!has(t,2)?P.stol+92:P.brzeg+60);if(!b.kol&&b.t%900===899)t.goal(null)
   }},
  // One of the lights, from close by.
  gwiazda:{map:'e',at:[300,600],
   set(t){t.g.still=1;t.g.bare=1;t.all.forEach(p=>{p.hide=9999});t.put('kwatera',510,600);t.npc('latarnik',560,undefined,{f:-1,shoes:1,tag:'lat'})},
   start(t,b){t.g.nosafe=1;t.tune('pier');t.hush(.7);t.cam({x:500,y:500,z:1.5,k:1})},
   step(t,b){const o=t.who('lat');t.all.forEach(p=>{p.x=300;p.y=598;p.vy=0;p.hide=99;p.inv=9})
    if(b.t===60)t.pose(o,'arms');if(b.t===120)t.pose(o,'');if(b.t===130)t.walk(o,450,1,-1);if(b.t===230){t.g.big=1;t.emit('lampon',430,480)}if(b.t===290)t.pose(o,'wave')
    if(b.t===330)t.cut('kolacja')
   }},
  lampa:{map:'d',at:P.lampa-60,check:true,
   set(t){t.g.bare=1;dom7(t);goscie(t);t.all.forEach(p=>p.shoes=1)},
   start(t,b){t.g.bare=1;t.goal(null);t.hold();t.g.still=1;t.g.lit=t.time+40;t.hush(1);t.cam({x:P.lampa-160,y:430,z:1.1,k:.05})},
   step(t,b){
    const n=b.t
    if(n===40){t.emit('lampon',P.lampa,300);t.shake(3)}
    if(n===120){const r=t.who('rownia');r.x=P.lampa-700;t.pose(r,'');t.walk(r,P.lampa-140,2.4,-1)}
    if(n===130)t.cam({x:P.lampa-900,y:420,z:.7,k:.02})
    // One after another they answer.
    if(n>=200&&n<200+7*22&&(n-200)%22===0){t.g.answer=(n-200)/22;t.emit('lampon',300,420,{n:.25})}
    if(n===370){t.g.answer=-1;t.hush(0);t.tune('lamp');t.cam({x:P.lampa-120,y:470,z:1.2,k:.04});t.say('lampa','rownia')}
    if(n===440){const o=t.who('bronia');o.x=P.lampa-620;t.pose(o,'');t.walk(o,P.lampa-110,2.4,1)}
    if(n>480&&!b.z&&(t.at(t.who('bronia'),P.lampa-110,20)||n>1500)){b.z=n;t.talk('zostane')}
    if(b.z&&n-b.z===20){t.put('kubki7',P.lampa+44,600,{small:1,n:1});t.emit('tea',P.lampa,560);t.walk(t.who('bronia'),1500,1.1,-1);t.g.still=0;t.cam()}
    if(b.z&&n-b.z===160)t.say('zostane2','dorota')
    if(b.z&&n-b.z===420){t.f.supper=1;t.f.sup=31;t.save();t.end()}
   }}
 }
})
function front(t,full){
 t.put('address7',420,600);t.put('stragan',860,600);t.put('celownik',1225,452,{small:1});t.put('wieza',2520,600);t.put('swiezo',520,600,{small:1})
 t.npc('hipolit',930,undefined,{f:-1});t.npc('olek',250,undefined,{f:1});t.npc('bronia',1130,undefined,{f:-1});t.npc('kluska',1330,undefined,{f:1,hold:'tree',luggage:1,shoes:1});t.npc('pipa',2520,186,{f:1,flat:1,tag:'pipa'})
 for(let i=1;i<4;i++)if(!full)t.hide(i)
 if(!full)for(let i=0;i<3;i++)t.put('sterta',1590+i*52,600,{silk:1,small:1,w:60,h:50,high:26,n:i})
 t.npc('budowniczy',1770,undefined,{f:1,tag:'budowniczy',pose:'kneel'});t.npc('budowniczka',1705,undefined,{f:-1,tag:'budowniczka'})
 t.solid(2440,190,170,14,1,{look:'none'});t.npc('rownia',2470,undefined,{f:-1})
}
function run(t,b){
 lay(t);follow(t)
 for(const q of t.props('dlon'))if(t.got(q)){t.take(q);join(t,q.who);t.say(q.who==='zofia'&&t.f.zofia!==1?'jtragarz':'j'+q.who,'za'+q.who)}
 const k=t.who('przodem');if(k){const d=k.x-t.p.x,far=d<260?6.2:d<430?4.6:d>640?0:3;k.x=Math.min(7470,k.x+far);k.vx=k.x<7470?far:0;k.f=far?1:-1;k.pose=far?'':'wave';const y=t.y(k.x,k.y-40);if(y===null){k.y=Math.min(k.y,599)-0;k.vy=0}else if(k.y>y)k.y=y-1
  if(!t.g.kb&&t.p.x>1900&&t.quiet){t.g.kb=1;t.say('kluskab')}}
}
function dom7(t){t.g.r=3000}
// A dumpling goes along the rim of a plate until it meets itself.
function talerz(t,b){if(b.pl||has(t,2)){t.say('talerz3');return}b.pl=b.t;t.talk('talerz');t.g.still=1;t.hold();t.cam({x:P.stol+92,y:520,z:3.1,k:.07})}
function talerz2(t,b){
 const n=b.t-b.pl,q=t.props('talerz')[0];q.k7=t.clamp((n-40)/240,0,1)
 if(n===150)t.say('talerz2','rownia')
 if(n===285){t.emit('knock',q.x,q.y);t.shake(3);t.hush(1)}
 if(n===360){t.talk('talerz3');t.hush(0);sup(t,2);b.pl=0;q.k7=-1;t.g.still=0;t.cam()}
}
// Shadows on a sheet: three steps down, a pull, applause. The delays are the player's own.
function numer(t,b){
 const n=b.t-b.nu,q=t.props('plotno')[0]
 // The three pauses are the player's own: as long as it took back then.
 if(!q.rytm){let a=0;q.rytm=[0,1,2].map(i=>{const v=(t.hab.kl||[])[i]??120,d=v<0?170:Math.round(t.clamp(v*.62,50,170)),r=[a,a+d,v<0?1:0];a+=d+60;return r})}
 for(const [a,z] of q.rytm){if(n===a+30)t.emit('knock',q.x,560);if(n===z){t.emit('snag',q.x,480,{n:1});t.emit('clap',q.x,500)}}
 q.k7=n;const over=q.rytm[2][1]+100
 if(n===over){t.hush(1);t.cam({x:P.plotno+30,y:490,z:2.2,k:.05})}
 if(n===over+80){t.talk('numer2');if((t.hab.kl||[]).includes(-1)||(t.hab.kl||[]).some(v=>v>230))t.say('zawahala','kluska');t.hush(0);sup(t,4);q.k7=0;b.nu=0;t.g.still=0;t.cam()}
}
}
