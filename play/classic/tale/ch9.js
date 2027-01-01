'use strict'
// Chapter 9. How chapters are written: docs/CHAPTERS.md
{
const cast=typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')
// The country lies on the left, stone on the right. Planks of the last stretch leave from the right.
const B=160,N=68,END=N*B,ST=END+130,deck=Array.from({length:N},(_,i)=>[i*B,600,B+1,44,0]),FEET=Array.from({length:19},(_,i)=>END-150-i*480)
const maps=night=>({sky:'spur',night,w:ST+1010,name:'Trzydzieści kroków',solids:[...deck,[END,600,ST-END,14,1],[ST,600,1100,400,0],...FEET.map(x=>[x-95,726,190,300,0])],hooks:night?[]:[[6640,310]]})
const G=N,S=N+1
const edge=t=>t.g.edge??END
// Lifts everything right of x, one plank after another.
function lift(t,x,quiet){for(let i=N-1;i>=0;i--)if(i*B>=x-1&&t.shown(i)){t.hide(i);if(!quiet){t.emit('plank',i*B+80,600,{n:i});t.emit('creak',i*B,600);return}}t.g.edge=Math.min(edge(t),x)}
const gone=(t,x)=>{for(let i=N-1;i>=0;i--)if(i*B>=x-1)t.hide(i);t.hide(G);t.g.edge=x}
const near=(p,q,r=95)=>p&&q&&Math.abs(p.x-q.x)<r&&Math.abs(p.y-q.y)<100
const crew=['monter','monterka','monter','tragarz']
function ludzie(t,x){for(let i=0;i<4;i++){const p=t.npc(crew[i],x-140-i*150,undefined,{tag:'ekipa',f:i%2?1:-1});p.ph=i}}
// The crew works along the edge: up with a plank, away to the left.
function praca(t){
 const e=edge(t);for(const p of t.s.players)if(p.tag==='ekipa'&&!p.go){const u=(t.time+p.ph*70)%280;if(u===10){p.hold='';t.walk(p,e-60-p.ph*26,2.2,1)}if(u===130){p.hold='plank';t.walk(p,e-760-p.ph*60,1.9,-1)}}
}
// Nobody stays below: whoever stands on an old footing is heaved back up.
function podsadz(t){for(const p of t.all){const low=p.ground>=0&&p.y>690;p.low9=low?(p.low9||0)+1:0;if(p.low9>34){p.low9=0;const e=edge(t);if(p.x<e){p.y=599;p.ground=-1;continue}const to=p.x>END+20?ST+60:e-70,d=to-p.x;t.push(p,t.clamp(d/46,-11,11),-14.5);p.inv=Math.max(p.inv||0,20);t.emit('heave',p.x,p.y)}}}
// What became of whom: 1 on stone, 2 back on the Bridge. The years, the last night and the menu all read it.
const fate=(t,k,v)=>{t.f['los.'+k]=v;t.save()},PLACES=['zofia','kluska','lena','tragarz','hipolit','sasiadka','wit']

// ---- People on the edge. kind, how they go, what they say; who really wants to go wears shoes and has both feet on a rung.
const CASES=[
 {k:'sasiadka',how:'ladder',x:3530,line:'idzie1',after:'poszla1',back:'wrocila1'},
 {k:'tragarz',how:'both',x:3050,line:'idzie2',after:'poszedl2',back:'wrocil2'},
 {k:'dziadek',how:'stand',x:2900,line:'stoi',after:'zostal'},
 {k:'zofia',how:'ladder',x:2570,line:'zofia1',after:'zofia2',back:'zofia3'},
 {k:'hipolit',how:'ladder',x:2090,line:'hipolit1',after:'hipolit2',back:'hipolit3'}
]
// Somebody whose tea nobody sat down to is a stranger here, and says so.
const OBCY={line:'obcy1',after:'obcy2',back:'obcy3'},caseOf=(t,i)=>CASES[i].k==='zofia'&&t.f.zofia!==1?{...CASES[i],...OBCY,obcy:1}:CASES[i]
const EDGE=[3520,3040,2880,2560,2080]

function begin(t,b,c){
 const x=EDGE[b.i],foot=c.x
 if(c.how==='stand'){const p=t.npc(c.k,x-70,undefined,{tag:'sprawa',f:1,pose:'arms'});b.w=p.id}
 else{const p=t.ladder(c.obcy?'sasiad':c.k,foot,560,{tag:'sprawa',to:726,reach:-1,v:0,shoes:1,luggage:1,f:-1});p.part.stop=1;p.wide=190;if(c.k==='zofia'){p.hold='tea'}b.w=p.id;b.lad=t.put('ladder',foot,726,{h:152,small:1}).id;t.emit('knock',foot,600)}
 if(c.how==='ladder'||c.how==='both')t.cam({x:x-60,y:520,k:.05});else t.cam()
 t.say(c.line,b.w);b.at=b.t;b.st=0;b.pn=0
}
// Whoever stays on stone walks to the pier over the old footings and waves.
function odchodzi(t,p,k){p.part=null;p.wet=0;p.pose='wave';p.tag='kamien';p.f=-1;p.ground=726;fate(t,k,1)}
function sprawa(t,b){
 const c=caseOf(t,b.i),p=t.s.players.find(q=>q.id===b.w),age=b.t-b.at
 if(!p)return true
 const q=p.part
 if(c.how==='stand'){
  const n=t.offer(p);if(age>50)t.cue(n?'':'hold')
  if(n>45||age>900){t.cue();t.pose(p,'');t.say(c.after,p);fate(t,c.k,2);t.walk(p,edge(t)-1000,1.4);p.tag='';return true}
  return false
 }
 // On a ladder: a quick scarf brings back, an open hand helps down, and doing nothing is an answer too.
 if(b.st===0){
  if(q.st==='reel')return false
  if(q.st==='safe'){t.cue();b.st=9;b.back=b.t;fate(t,c.k,2);t.say(c.back,p);t.take(b.lad);return false}
  if(q.st==='down'){t.take(b.lad);odchodzi(t,p,c.k);t.say(c.after,p);return true}
  const n=t.offer(p);if(n)b.pn=n
  // The first one shows it: feet on the rungs, shoes, a case. Only then the hands are explained.
  if(age===70&&b.i<2)t.tip('dlon',300);if(age>70&&!n)t.cue(near(t.p,p,190)?'hold':'tap')
  if(!n&&b.pn&&b.pn<13){Object.assign(q,{was:'climb',st:'reel',by:t.p.id,x:p.x,y:p.y,r:0,late:age});t.hab.catches=(t.hab.catches||0)+1;t.emit('snag',p.x,p.y-30,{a:t.p.id,b:p.id,n:1});b.pn=0;return false}
  if(!n)b.pn=0
  if(n>34){q.stop=0;q.v=1.5;b.held=1}
  if(age>280&&!b.pn){q.stop=0;q.v=Math.max(q.v||0,1)}
  // One of them has the shoes, the case and the wrong foot.
  if(c.how==='both'&&p.y>650&&!b.slip){b.slip=1;t.say('noga',p);Object.assign(q,{st:'fall',v:.55,vx:.5,to:960,reach:1,a:0});t.emit('creak',p.x,p.y);b.st=2;b.at=b.t}
  return false
 }
 if(b.st===2){
  if(q.st==='fall')t.cue('tap')
  if(q.st==='safe'){t.cue();b.st=3;b.back=b.t;t.say('jeszczeraz',p)}
  if(q.st==='lost'){t.cue();p.hide=0;p.wet=1;p.x=c.x;p.y=726;p.ground=726;odchodzi(t,p,c.k);p.wet=1;t.emit('splash',p.x,740);t.say('mokro',p);t.take(b.lad);return true}
  return false
 }
 if(b.st===3){if(b.t-b.back>150){t.take(b.lad);p.x=c.x;p.y=726;p.vy=0;p.ground=726;odchodzi(t,p,c.k);t.say(c.after,p);return true}return false}
 // Brought back. They say thank you, a little late, and the ladder goes away.
 if(b.t-b.back>210){p.tag='';t.pose(p,'');t.walk(p,edge(t)-1100,1.2);return true}
 return false
}

// ---- The run. Clamps come loose in any order; the planks leave strictly from the end, and they leave fast.
const STOP=3840,DROP=[[8900,'monter','spada1','zlapany'],[5400,'monterka','spada2','zlapana']]
const clamp9=(t,i)=>t.props('klamra9').find(q=>q.i===i)
function clamps(t){for(let i=STOP/B;i<N-1;i++)if(t.shown(i))t.put('klamra9',i*B+80,600,{i,rust:i%9===4?1:0,silk:1,w:80,h:40,high:8,small:1})}
function loosen(t,b,q){q.on=1;q.silk=0;b.kick=(b.kick||0)+1;t.emit('snag',q.x,570,{n:1});t.emit('knock',q.x,590,{n:b.kick%8})}
// A rusty one takes three blows, or one good pull.
function strike(t,b){
 for(const q of t.props('klamra9')){
  if(q.on)continue
  if(t.got(q)){loosen(t,b,q);continue}
  if(b.t-(q.last||-99)<16||!t.all.some(p=>p.act&&p.act.k!=='scarf'&&Math.abs(p.x+p.f*34-q.x)<64&&p.y>500&&p.y<640))continue
  q.last=b.t;q.blows=(q.blows||0)+1;if(!q.rust||q.blows>2)loosen(t,b,q);else{t.emit('knock',q.x,585,{n:q.blows});t.shake(3)}
 }
}
function runaway(t,b){
 if(edge(t)<=STOP)return
 const i=Math.round(edge(t)/B)-1,q=clamp9(t,i)
 if(!t.shown(i)){t.g.edge=i*B;return}
 if(q&&!q.on){b.stuck=(b.stuck||0)+1;if(b.stuck>(b.kick?150:420))loosen(t,b,q),b.stuck=0;b.dom=0;return}
 if(b.t%13)return
 b.stuck=0;b.dom=(b.dom||0)+1;if(q)t.take(q);t.hide(i);t.g.edge=i*B;t.shake(Math.min(9,2+b.dom));t.emit('plank',i*B+80,600,{n:b.dom%8});t.emit('rip',i*B,590);t.put('leci9',i*B+80,596,{vx:3+b.dom*.4,vy:-7-(b.dom%3)*2,va:.12,front:1,born:b.t})
 if(b.dom%4===0)t.emit('clap',i*B-200,480)
 for(const p of t.all)if(p.x>i*B-30&&p.ground>=0){t.push(p,-9,-7);p.inv=Math.max(p.inv||0,14)}
}
// They really are falling. Nobody has to think, and that is what is dangerous about it.
function drops(t,b){
 const d=DROP[b.d||0];if(d&&!b.w&&edge(t)<=d[0]){b.w=t.fall(d[1],Math.min(edge(t)-60,t.p.x-150),250,{tag:'sprawa',v:1.9,to:960}).id;t.say(d[2],b.w,1);b.at=b.t}
 const p=b.w&&t.s.players.find(q=>q.id===b.w),q=p?.part;if(!b.w)return
 if(q?.st==='fall'&&b.t-b.at>12)t.cue('tap')
 if(p&&q?.st!=='safe'&&q?.st!=='lost')return
 t.cue();if(q?.st==='safe'){t.pose(p,'cheer');t.say(d[3],p,1);p.tag='';t.walk(p,edge(t)-900,3)}else if(p)wet(t,p)
 b.w=0;b.d=(b.d||0)+1
}
function wet(t,p){t.gone(p);t.hab.lost=(t.hab.lost||0)+1;const o=t.npc(p.kind,edge(t)-150,undefined,{tag:'mokry'});if(t.f.under===1){t.say('siatka',o);t.emit('takeoff',o.x,600)}else{o.wet=1;t.emit('splash',o.x,600);t.say('mokry',o)}t.walk(o,o.x-800,1.8)}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch9',name:'Trzydzieści kroków',first:'zmierzch',tune:'spur',knot:false,
 people:{monter:['Monter','#b98a5a','cap'],monterka:['Monterka','#9fb7c9','cap'],tragarz:['Tragarz','#7e8fa8','cap',1.08],sasiad:['Sąsiad','#8a9a78','straw'],sasiadka:['Sąsiadka','#b7808a','bun'],dziadek:['Pan z pustymi rękami','#a59a86','bun',.94],mieszczka:['Mieszczka','#c0a070','bun'],sprawa:['Sąsiad','#8a9a78'],gonia:['Monter','#b98a5a'],kamien:['Sąsiad','#8a9a78'],mokry:['Monter','#b98a5a'],ekipa:['Monter','#b98a5a'],opis:['','#fff']},
 foes:{bec9:{...cast.foes.osil,title:'Mama Bęc',hp:230,speed:.75,size:1.42,dmg:.8,col:'#c98a5a',hat:'horns',boss:true,sub:'runda ostatnia',poise:46,phases:[['bufet','chwyt9','combo'],['chwyt9','bufet','leap','chwyt9']],gap:150,plans:[['axe'],['hook','axe'],['launch']]}},
 maps:{a:maps(false),b:maps(true)},
 tips:{klamry:'Uderzaj w klamry albo łap je szarfą. Deski polecą za tobą.',dlon:'Dotknij SZARFY: złapiesz. Stań obok i przytrzymaj: podasz rękę.',stan:'Stań tam, gdzie chcesz zostać.',krec9:'Przytrzymaj SZARFĘ. Puść, kiedy chcesz.'},
 moves:{
  // Pots and a tray, all of them announced.
  bufet(t,p,q,foe){if(q.age===1){p.warn=30;t.say('bufet',p)}if(q.age===34)for(let i=0;i<3;i++)t.threat({k:'garnek9',x:p.x+p.f*30,y:470-i*50,w:44,h:40,vx:p.f*(7+i*2.2),vy:-3-i*2,g:.32,warn:4,live:90,dmg:7});return q.age>84},
  chwyt9(t,p,q,foe){if(q.age===1)p.warn=26;if(q.age<28)return false;if(q.age===28){p.vx=p.f*15;t.emit('gust',p.x,p.y-40)}if(q.age<44&&Math.abs(foe.x-p.x)<70&&Math.abs(foe.y-p.y)<80&&!foe.inv&&!foe.dash){t.hurt(foe,{dmg:9,kx:p.f*-9,ky:-15,stun:34});t.emit('heave',foe.x,foe.y);return true}return q.age>66}
 },
 lines:{
  plan:[['rownia','Trzydzieści kroków w złą stronę. Zdejmujemy ten kawałek, od prawej.','focus'],['monter','Od prawej? Nigdy nie rozbieraliśmy mostu od przodu!','awe'],['rownia','Pierwszy raz mylimy się zgodnie z planem.','proud']],
  narzedzia:[['mieszczka','Całe miasto przyszło, pani inspektor. Każdy z własnym łomem!','proud'],['rownia','…Przecież nie wydawałam łomów.','awe'],['mieszczka','No właśnie. Przynieśli własne.','joy']],
  notes1:[['rownia','Oni jeszcze nie wiedzą. Mam tu wszystko w zeszycie, ale nie mogę otworzyć.','sad']],
  notes2:[['mieszczka','To… kółko?','awe'],['rownia','Kółko.','resign'],['mieszczka','Mój dziadek mówił, że już tu był. Dostał za to po łapach.','hum'],['mieszczka','No to gdzie ten łom?','focus']],
  deska1:[['monter','Pani pierwsza. Pani kładła te deski, pani zdejmie pierwszą.','proud']],
  lad9:[['dorota','Lampy palimy na każdym filarze, gdzie ktoś mieszka. Wtedy trafią prosto.','focus'],['pipa','A ilu ludzi potrzeba?','ask'],['dorota','Czternastu. Krzeseł mam osiem, resztę niech przyniosą.','hum']],
  lista1:[['olek','Buty? Zupa? Sąsiad? Kto ma wszystkie trzy, ten wysiada.','proud'],['ja','Kto to wymyślił?','ask'],['olek','Florek, dziś rano. A Bronia dopisała: „i nie w nocy”.','joy']],
  lista0:[['olek','Skąd będziemy wiedzieć, kto spada, a kto wysiada?','ask'],['ja','Buty, zupa, sąsiad. I patrz ludziom na ręce.','focus']],
  bec91:[['bec','Zanim zdejmą mi podłogę — ostatnia runda! Menu: wszystko, co zostało!','proud']],
  bufet:[['bec','Podano!','joy']],
  bec92:[['bec','Obie łopatki na kamieniu.','proud'],['ja','Obie.','relief'],['bec','Dziesięć na dziesięć! O, patrzcie — ona się śmieje!','joy']],
  bec93:[['bec','Chwilę poleżę. Pierwszy raz leżę na czymś, co nigdzie nie jedzie.','relief'],['bec','Piec też zostaje. Pytałam go, nie protestował.','hum']],
  spada1:[['sprawa','Aaa! To wcale nie jest wysiadanie!','fear']],
  zlapany:[['sprawa','To było spadanie! Bez dwóch zdań!','relief']],
  spada2:[['sprawa','Łooom! To znaczy: szłam tylko po łom!','fear']],
  zlapana:[['sprawa','Dzięki! Wracam po ten łom.','relief']],
  mokry:[['mokry','Zimna woda. Melduję służbowo.','resign']],
  siatka:[['mokry','Siatki od Ciotki Liny. Wystawiła mi rachunek jeszcze w locie.','resign']],
  idzie1:[['sprawa','Buty mam. Zupę mam. Sąsiad macha. Mogę zejść?','ask']],
  poszla1:[['kamien','Stoi w miejscu! Nie rusza się! Posadzę ziemniaki!','joy']],
  wrocila1:[['sprawa','…Dziękuję.','sad'],['sprawa','Miałam posadzić ziemniaki. No trudno, przywykły do worka.','resign']],
  idzie2:[['sprawa','Ja też wysiadam. Tylko nie patrzcie, bo się potknę!','hum']],
  noga:[['sprawa','Patrzyliście!','fear']],
  jeszczeraz:[['sprawa','Dziękuję! Naprawdę. A teraz spróbuję jeszcze raz, powolutku.','relief']],
  mokro:[['kamien','Mokry do pasa, ale na swoim!','proud']],
  poszedl2:[['kamien','Obie nogi na kamieniu! Policzyłem!','joy']],
  wrocil2:[['sprawa','Aha. No to… ładny dziś most.','resign']],
  stoi:[['sprawa','Wszyscy schodzą, to chyba i ja powinienem. Tylko butów nie mam.','sad']],
  zostal:[['sprawa','Nikt mnie nie pytał, czy chcę. A ja nie chcę. Idę na kolację.','relief']],
  zofia1:[['sprawa','Potrzyma mi ktoś rękę? W drugiej niosę herbatę.','ask']],
  zofia2:[['kamien','Ani kropli nie wylałam! Mąż na trzecim filarze — wieczorem mu mrugnę.','relief']],
  obcy1:[['sprawa','Biegła pani kiedyś obok mojej herbaty. Nic nie szkodzi — poda pani rękę?','hum']],
  obcy2:[['kamien','Czajnik mam przy sobie. Teraz pani może zapukać do mnie.','joy']],
  obcy3:[['sprawa','…Dziękuję. To teraz herbata — drugi raz mi pani nie ucieknie.','hum']],
  jazda9:[['gonia','Klamra puszcza, deska leci! Kto pierwszy na dole ulicy?','joy']],
  zofia3:[['sprawa','…Dziękuję, dziecko. Wystygła. Zaparzę świeżą.','sad']],
  hipolit1:[['sprawa','Skoro Ląd to filar, otworzę Muzeum Mostu! Eksponaty dowiozę później.','proud']],
  hipolit2:[['kamien','Pierwszy eksponat: ja! Proszę nie dotykać!','joy']],
  hipolit3:[['sprawa','…Dziękuję. Wracam do kamyków. Gwarancja przepadła.','resign']],
  zapytaj1:[['wit','Ona zostaje z oknem, a ja jadę po resztę domu. Wrócę z dachem!','proud'],['lena','Most przecież już nie zawraca.','sad'],['wit','Za to ja zawracam. Zrobiłem koła do kanapy!','joy']],
  zapytaj2:[['lena','Zostajemy. Wit właśnie dorabia koła do domu.','joy'],['wit','Na wszelki wypadek.','sly'],['lena','Na wszelki wypadek.','hum']],
  zapytaj3:[['lena','Na trzy. Raz, dwa…','focus'],['wit','Lewa noga czy prawa?','ask'],['lena','Wszystko jedno. Byle ta sama!','joy']],
  gesod:[['ja','Złaź z tej deski.','focus'],['goose','Gę.','proud'],['monter','To ją zostawimy na sam koniec.','resign']],
  kl1:[['kluska','Dobry wieczór. Pani Bronia orzekła, że to jeszcze nie noc. Bożena pyta, czy już.','hum']],
  kl2:[['ja','Panie Kluska. Spada pan czy wysiada?','hum'],['kluska','Wysiadam. Buty mam, zupa w planie, sąsiadka krzyczy od rana. Idealnie.','relief']],
  klzlap:[['kluska','…Dziękuję.','sad']],
  klzlap2:[['kluska','Dwunasty raz. Zaczynam podejrzewać, że ja też to trochę lubię.','sad']],
  klpusc:[['kluska','…Stoi w miejscu. Bożeno, nic nie jedzie!','awe'],['kluska','Dziękuję!','joy']],
  klreka:[['kluska','…Dziękuję.','relief'],['kluska','Tym razem od razu. To znaczy prawie.','hum']],
  klreka2:[['kluska','Proszę, oddaję pani koniec szarfy. Nie zapomniałem.','relief']],
  gdzie:[['rownia','Została jedna kładka. Zdejmiemy ją, jak wybierze pani stronę.','focus'],['ja','Którą?','ask'],['rownia','To jedyna rzecz, której nie mierzyłam.','hum']],
  pipal:[['pipa','Pożyczysz latarnię? Na chwilkę. Muszę coś komuś powiedzieć.','ask']],
  pipal3:[['ja','Śnił mi się twój tata.','sad'],['pipa','Spadał?','fear'],['ja','Schodził. Po drabinie.','relief'],['pipa','No. On zawsze schodził.','relief']],
  pipal2:[['pipa','Odpowiedział! Dwa razy. To znaczy: „dobranoc, mądralo”.','joy']],
  bronia9:[['bronia','Ja? Jestem na kolacji. Od wczoraj. Wrócę, jak zjem.','hum'],['bronia','Czapkę masz krzywo. Nie, zostaw — tak jest ładnie.','relief']],
  olek91:[['olek','Straż biorę ja. Bronia dała mi gwizdek. Nie działa — sprawdzałem całą noc.','proud']],
  olek90:[['olek','Straż poprowadzimy na zmianę. Ty sekundę przed, ja sekundę po.','joy']],
  dorota9:[['dorota','Stoisz w przejściu — tu albo tam, bo ciągnie po nogach!','hum']],
  moze:[['rownia','Ja nie poganiam, ale podłoga długo nie poczeka.','hum']],
  naMoscie:[['olek','Dalej!','proud']],
  naKamieniu:[['olek','…Dalej!','sad']]
 },
 beats:{
  // The wrong way round, for the first time.
  zmierzch:{map:'a',at:ST+330,check:true,f:-1,
   set(t){start9(t)},
   start(t,b){for(const k in t.f)if(k.startsWith('los.')||k==='sprawa9')delete t.f[k];t.mood(0);t.g.bare=1;t.g.r=ST+810;t.goal(END-330);b.n=0;t.all.forEach(p=>p.shoes=1)},
   step(t,b){podsadz(t);
    const r=t.who('rownia')
    if(t.use(ST+470,'Dorota',undefined,60))t.say('lad9')
    if(!b.p&&t.near(t.p,END-260,220)){b.p=b.t;t.goal(null);t.hold();t.talk('plan')}
    if(!b.p)return
    const n=b.t-b.p
    if(t.f.told===1){if(n===20){t.say('narzedzia','mieszczka');for(const p of t.s.players)if(p.tag==='miasto')t.walk(p,END-90-(p.ph||0)*46,2.4,1)}if(n===240)b.ok=1}
    else{if(n===20)t.say('notes1',r);if(n>60&&!b.ok){t.cue();if(t.use(END-330,'Przewróć kartkę',undefined,80)||n>900){t.talk('notes2');b.ok=1;b.p=b.t-230;for(const p of t.s.players)if(p.tag==='miasto')t.walk(p,END-90-(p.ph||0)*46,2.4,1)}}}
    if(b.ok&&!b.one){b.one=b.t;t.say('deska1','ekipa');t.put('klamra9',END-80,600,{silk:1,w:90,h:40,high:8,small:1})}
    if(b.one&&!b.two){const q=t.props('klamra9')[0];if((b.t-b.one)%200<130)t.cue('tap');else t.cue()
     if(q&&(t.got(q)||b.t-b.one>900)){t.take(q);t.cue();b.two=b.t;t.shake(9);lift(t,END-B);t.g.edge=END-B;t.emit('rip',END,600);for(const p of t.s.players)if(p.tag==='miasto')t.pose(p,'cheer');t.emit('clap',END-300,500)}}
    if(b.two&&b.t-b.two>110)t.go('bec')
   }},
  // Ten out of ten, or not at all.
  bec:{map:'a',at:ST+300,check:true,
   set(t){start9(t);t.hide(N-1);t.g.edge=END-B;for(const p of t.s.players)if(p.tag==='miasto')t.pose(p,'cheer')},
   start(t,b){t.g.bare=1;t.g.r=ST+810;t.goal(ST+520);b.w=-1;const z=t.who('bec')||t.npc('bec',ST+640,undefined,{f:-1,hold:'pot'});z.x=ST+640;z.hold='pot'},
   step(t,b){podsadz(t);
    const z=t.who('bec')
    if(b.w<0&&!b.won){if(t.near(t.p,z,240)||b.t>600){t.goal(null);t.hold();t.talk('bec91');t.gone(z);const p=t.foe('bec9',ST+640,undefined,{wait:30});b.w=p.id;t.lock(ST+10,ST+1060);t.mood(2);t.tune('inn')}else if(t.p.x<ST-20&&b.t>500)t.goal(ST+520);return}
    if(b.w>=0&&!b.won&&!t.foes.length){b.won=b.t;t.free();t.g.r=ST+810;t.mood(0);t.tune('spur');t.f.bec=10;t.save();t.npc('bec',Math.min(ST+900,Math.max(ST+160,t.p.x+90)),undefined,{f:-1,pose:'sleep'});t.heal(1)}
    if(!b.won)return
    const n=b.t-b.won
    if(n===70){t.hold();t.talk('bec92')}
    if(n===90){t.say('bec93','bec');fate(t,'bec',1)}
    if(n===330)t.cut('rozbior')
   }},
  // Once upon a time the floor chased her. Now it is the other way round.
  rozbior:{map:'a',at:END-420,check:true,f:-1,
   set(t){gone(t,END-B);for(const i of [40,41,42,55])t.hide(i);for(let i=0;i<5;i++){const p=t.npc(crew[i%4],END-900-i*90,undefined,{tag:'gonia',f:-1,speed:1});p.ph=i;p.hold='lom9'}clamps(t)},
   start(t,b){t.g.bare=1;t.mood(2);t.tune('spur');t.all.forEach(p=>p.shoes=1);t.g.r=edge(t);t.goal(STOP-300);t.tip('klamry',420);t.say('jazda9','gonia');b.t0=0},
   step(t,b){podsadz(t);
    if(b.done){if(b.t-b.done===110)t.go('krawedz');return}
    strike(t,b);runaway(t,b);drops(t,b);t.g.r=Math.max(700,edge(t)+4)
    for(const q of t.props('leci9')){q.x+=q.vx;q.y+=q.vy;q.vy+=.34;q.a=(q.a||0)+q.va;if(q.y>900)t.take(q)}
    for(const p of [...t.s.players])if(p.tag==='gonia'&&p.y>680)t.gone(p);else if(p.tag==='gonia'&&p.x>edge(t)-900)t.walk(p,edge(t)-1500-p.ph*80,6.6,-1)
    if(!b.w&&!b.kick)t.cue(b.t%100<70?'tap':'');else if(!b.w)t.cue()
    if(edge(t)<=STOP&&!b.w){b.done=b.t;t.g.edge=STOP;t.goal(null);t.cue();t.mood(0);t.hush(.7);t.shake(8)}
   }},
  // Tap or hold. Look at the shoes, look at the hands.
  krawedz:{map:'a',at:3420,check:true,
   set(t){const e=(EDGE[t.f.sprawa9||0]??EDGE[4])+(t.f.sprawa9?B:2*B);gone(t,e);ludzie(t,e);for(const [k,x] of [['dorota',ST+470],['bronia',ST+420]])t.npc(k,x,undefined,{f:-1,shoes:1});t.npc('bec',ST+200,undefined,{f:-1,pose:'sleep'});t.npc('olek',e-560,undefined,{f:1})},
   start(t,b){t.g.bare=1;t.tune('spur');t.mood(1);t.all.forEach((p,i)=>{p.shoes=1;p.x=Math.min(p.x,edge(t)-160-i*50)});b.i=t.f.sprawa9||0;b.w=-1;b.gap=60;t.g.r=edge(t);if(!b.i)t.say(t.f.olek===1?'lista1':'lista0','olek')},
   step(t,b){podsadz(t);
    praca(t);sciana9(t)
    if(b.gap){
     // The ladder waits until the list has been read out.
     if(!b.i&&!t.quiet&&b.t<900)b.gap=Math.max(b.gap,20)
     // Between two people the edge walks on to the next one.
     const to=EDGE[b.i];if(to!==undefined&&edge(t)>to+B*.5&&b.t%9===0)lift(t,edge(t)-B),t.g.edge=edge(t)-0
     while(t.g.edge>0&&!t.shown(Math.floor((t.g.edge-1)/B)))t.g.edge-=B
     if(--b.gap<=0){b.gap=0;if(b.i<CASES.length)begin(t,b,caseOf(t,b.i))}
     else if(b.gap<12&&to!==undefined&&edge(t)>to+B)b.gap=12
     if(b.i>=CASES.length&&b.gap===0)t.go('para')
     return
    }
    if(b.i>=CASES.length)return void t.go('para')
    if(sprawa(t,b)){t.cue();b.i++;t.f.sprawa9=b.i;t.save();b.gap=b.i===3?45:60;b.st=0;b.slip=0;b.held=0
     const o=t.who('olek');if(o)t.walk(o,(EDGE[b.i]??2000)-330,2.4,1)
     // A second thing happens while hands are full.
     if(b.i===2)t.say('gesod',t.npc('goose',edge(t)-300,undefined,{pose:'sit',f:1,tag:'ges'}))}
   }},
  // Two people who once could not find the same floor.
  para:{map:'a',at:1700,check:true,
   set(t){gone(t,2080);ludzie(t,2080);t.npc('olek',1500,undefined,{f:1});t.npc('goose',1880,undefined,{pose:'sit',f:1,tag:'ges'})},
   start(t,b){t.g.bare=1;t.mood(0);t.g.r=edge(t);t.all.forEach(p=>p.shoes=1);const w=t.f.wed||3;t.npc('lena',1960,undefined,{f:1,shoes:1,hold:w===1?'window':''});t.npc('wit',2010,undefined,{f:-1,shoes:1,luggage:1});t.goal(1900)},
   step(t,b){podsadz(t);
    praca(t);const w=t.f.wed||3,l=t.who('lena'),m=t.who('wit')
    if(!b.a&&t.near(t.p,l,190)){b.a=b.t;t.goal(null);t.say('zapytaj'+w,l)}
    if(!b.a&&b.t>900)b.a=b.t
    if(b.a&&b.t-b.a===(w===3?170:260)){
     t.put('ladder',2090,726,{h:152,small:1});const go=w===1?[l]:[l,m];go.forEach((p,i)=>{p.tag='kamien';p.x=2066+i*48;p.y=726;p.ground=726;p.vy=0;p.pose='wave';p.f=-1});fate(t,'lena',1);fate(t,'wit',w===1?2:1);t.emit('knock',2090,726);t.emit('clap',1900,500)}
    if(b.a&&b.t-b.a===420)t.go('kluska')
   }},
  // A man, a suitcase, a tree and a ladder.
  kluska:{map:'b',at:1560,check:true,
   set(t){gone(t,1920);t.npc('olek',1300,undefined,{f:1});t.npc('pipa',1240,undefined,{f:1});t.npc('goose',1420,undefined,{pose:'sit',f:1,tag:'ges'});for(let i=0;i<4;i++)t.npc(crew[i],1000-i*60,undefined,{tag:'tlum',f:1})},
   start(t,b){
    t.g.bare=1;t.g.r=1920;t.mood(0);t.hush(.5);t.goal(1800);t.all.forEach(p=>p.shoes=1);b.pn=0
    b.f=t.solid(1980,726,220,300,0).id;const k=t.ladder('kluska',2000,560,{tag:'kluska',to:726,v:0,reach:-1,shoes:1,luggage:1,f:-1});k.part.stop=1;k.hold='tree';k.wide=210;b.id=k.id;t.put('ladder',2000,726,{h:152,small:1})
   },
   step(t,b){podsadz(t);
    const k=t.s.players.find(p=>p.id===b.id),q=k?.part
    if(!b.hi){if(t.near(t.p,1830,230)){b.hi=b.t;t.goal(null);t.say('kl1',k)}return}
    const n=b.t-b.hi
    if(n===170){t.say('kl2',k);t.cam({x:1935,y:600,z:1.42,k:.035})}
    if(b.end)return koniecKl(t,b,k)
    if(!q)return
    if(q.st==='climb'){
     if(n<170)t.cam({x:1930,y:575,z:1.12,k:.03})
     const m=t.offer(k)
     // The button lights up, exactly as it always has.
     if((n>490||n>200&&t.quiet)&&!m)t.cue('tap');else t.cue()
     if(m)b.pn=m
     if(!m&&b.pn&&b.pn<13){Object.assign(q,{was:'climb',st:'reel',by:t.p.id,x:k.x,y:k.y,r:0,late:n});t.hab.catches=(t.hab.catches||0)+1;t.emit('snag',k.x,k.y-30,{a:t.p.id,b:k.id,n:1});b.pn=0;return}
     if(!m)b.pn=0
     if(m>40&&!b.hand){b.hand=1;t.hush(1)}
     if(b.hand&&m)q.stop=0,q.v=.75
     else if(b.hand)q.stop=1,b.hand=q.y>670?1:b.hand
     if(n>980&&!m){q.stop=0;q.v=.42}
    }
    if(q.st==='safe'){b.end='caught'}
    if(q.st==='down'){b.end=b.hand?'offered':'let'}
    if(b.end){b.e=b.t;t.cue();t.f.kl9=b.end;(t.hab.kl??=[]).push(b.end==='caught'?n:-9);fate(t,'kluska',b.end==='caught'?2:1);t.hush(1)}
   }},
  // One plank between here and there.
  kladka:{map:'b',at:ST-60,check:true,
   set(t){gone(t,END-960);for(let i=0;i<6;i++)t.show(N-6+i);t.show(G);t.g.edge=END;strona9(t)},
   start(t,b){t.g.bare=1;t.g.l=END-900;t.g.r=ST+1050;t.mood(0);t.tune('spur');t.hush(0);t.all.forEach(p=>p.shoes=1);b.still=0;b.side=0;t.tip('stan',600);t.say('gdzie','rownia');t.cam()},
   step(t,b){podsadz(t);
    if(t.use(END-300,'Olek'))t.say(t.f.olek===1?'olek91':'olek90','olek')
    if(t.use(ST+420,'Bronia'))t.say('bronia9','bronia')
    if(t.use(ST+510,'Dorota',undefined,40))t.say('dorota9','dorota')
    const pi=t.who('pipa')
    if(!b.pi&&t.near(t.p,pi,160)){b.pi=1;t.say('pipal',pi)}
    if(b.pi===1&&t.use(pi.x,'Daj latarnię')){b.pi=b.t+2;t.f.pipa=1;t.save();pi.hold='lantern';t.pose(pi,'wave');t.g.wink=t.time+120;t.emit('lampon',pi.x,500)}
    if(b.pi>2&&b.t-b.pi===240)t.say('pipal2',pi)
    if(b.pi>2&&b.t-b.pi===520)t.talk('pipal3')
    // Whoever has stood on one side for a while has answered.
    const x=t.p.x,side=x>ST+60?1:x<END-110?-1:0
    if(side&&side===b.side&&t.quiet&&!(b.pi>2&&b.t-b.pi<420))b.still++;else if(side!==b.side)b.still=0
    b.side=side
    t.g.wait9=t.clamp((b.still-70)/290,0,1)
    if(!side&&b.t%1500===1499)t.say('moze','rownia')
    if(b.still>360){t.f.side=side>0?'stone':'bridge';t.save();b.go=b.t;b.still=-1e9;t.g.still=1;t.goal(null);t.emit('creak',END,600);t.shake(6);t.hide(G);t.emit('plank',END+60,600);t.say(side>0?'naKamieniu':'naMoscie','olek');t.hush(1)}
    if(b.go&&b.t-b.go===130)t.cut('lata')
   }},
  // Evening after evening.
  lata:{map:'b',at:ST+300,check:true,
   set(t){t.g.still=2;t.g.bare=1;t.hide(G);lata9(t)},
   start(t,b){t.g.edge=END;t.tune('lamp');t.hush(0);t.mood(0);t.cam({x:ST-420,y:480,z:.74,k:1});t.g.years=t.time},
   step(t,b){t.all.forEach(p=>{p.inv=9;if(t.f.side==='bridge')p.hide=99;else{p.x=ST+70;p.y=599;p.f=-1;p.pose='sit'}});wieczory(t,b)
    // The country walks away, one plank at a time; whoever left with it looks back at the stone.
    if(t.f.side==='bridge')t.cam({x:ST-420-b.t*2.1,y:480,z:.74,k:1})
    if(b.t>40&&b.t%(t.f.side==='bridge'?34:26)===0)lift(t,edge(t)-B),t.g.edge=(t.g.edge||END)-B
    if([140,300,460,620].includes(b.t))t.emit('bellbig',ST,300,{n:.2});if(b.t>600)t.cut('latarnia')}},
  // The last thing the scarf is for.
  latarnia:{map:'b',at:ST+220,check:true,
   set(t){t.g.bare=1;t.g.still=0;if(t.f.side==='bridge')for(let i=0;i<N;i++)i<8?t.show(i):t.hide(i);else for(let i=0;i<N;i++)t.hide(i);t.hide(G)},
   start(t,b){
    const left=t.f.side==='bridge',x=left?1030:ST+260;t.all.forEach((p,i)=>{p.x=x-i*60;p.y=599;p.f=left?1:-1;p.shoes=1});t.g.l=x-200;t.g.r=x+200
    t.hush(1);t.keys('THROW');const o=t.npc('opis',x,undefined,{tag:'wiatr',hide:99999,size:.3});o.wide=400;b.turn=0;b.sum=0;b.rep=0;b.idle=0;b.round=0;towarzysz(t,x);t.cam({x:x+(left?190:-190),y:430,z:1.02,k:1});t.tip('krec9',360)},
   step(t,b){podsadz(t);
    const o=t.who('wiatr'),h=t.offer(o),q=t.g.lant??={a:-1.2,v:0,on:0};o.hide=99;o.x=t.p.x
    // Hold: the lantern gathers speed. Release: it swings out and comes back.
    q.on=h>0?1:0;q.v+=((h?.19:0)-q.v)*(h?.05:.035);const was=Math.floor(q.a/6.2832);q.a+=q.v;if(h&&Math.floor(q.a/6.2832)>was){b.turn++;b.sum++;t.emit('beat',t.p.x,500)}
    if(!b.sum&&b.t>50)t.cue('spin');else t.cue()
    if(!h&&b.turn){b.last=b.turn;b.turn=0;b.off=b.t}
    // Nothing. Nothing. Then something.
    const who=kto(t),need=b.sum>=7
    if(need&&!b.seen){b.seen=b.t;b.rep=t.clamp(b.last||b.sum,3,9);b.wait=who.late;b.r0=0}
    if(b.seen){
     const age=b.t-b.seen,a=t.g.ans??={k:0,a:-1.2,v:0,who:who.k,n:0};a.far=t.f.side==='stone'&&t.f.kl9==='caught'?age:0;if(age===who.late+300)t.cam({x:t.p.x+(t.f.side==='bridge'?70:-70),y:505,z:1.34,k:.012});a.k=t.clamp((age-who.late)/50,0,1)
     const going=age>who.late&&a.n<b.rep+who.d;a.v+=((going?.19:0)-a.v)*.05;const w=Math.floor(a.a/6.2832);a.a+=a.v;if(Math.floor(a.a/6.2832)>w){a.n++;t.emit('beat',t.p.x,500,{n:.4,far:1})}
     if(age===who.late){t.hush(0);t.tune('menu2');t.emit('lampon',t.p.x,400,{n:.3})}
     // All the others, one by one.
     t.g.lit9=t.clamp((age-who.late-240)/420,0,1)
     if(!going&&age>who.late+120&&h>90&&a.n){a.n=0;b.rep=3+(b.round++)%5}
     if(age>who.late+1500||age>who.late+760&&!h&&b.t-(b.off||0)>420){t.g.still=1;b.fin=(b.fin||0)+1;if(b.fin===90)t.end(t.f.side+'-'+t.f.kl9)}
    }
    // Somebody who never touches the button still gets a night like this.
    if(!b.sum&&b.t>1100&&!b.seen){b.seen=b.t;b.rep=4}
   }}
 }
})
// Who answers, how late and how many turns off.
function kto(t){const s=t.f.side,k=t.f.kl9;if(s==='bridge')return k==='caught'?{k:'dorota',late:70,d:-1}:{k:'kluska',late:k==='offered'?20:150,d:0};return k==='caught'?{k:'kluska',late:150,d:0}:k==='let'?{k:'olek',late:60,d:0}:{k:'all',late:90,d:0}}
// Who is where while the years go by, and who is near on the last night.
const spot9=i=>i<4?[FEET[i],726]:[ST+[330,560,720][i-4],600]
function lata9(t){
 let n=0,m=0;t.g.stay=[]
 for(const k of PLACES){const v=t.f['los.'+k];if(v===1){const [x,y]=spot9(n++);const p=t.npc(k,x-26,y,{f:-1,shoes:1,tag:'zostal'});p.ground=y;t.g.stay.push(t.put('dom9',x+24,y,{who:k,small:1}).id)}
  else if(v===2)t.npc(k,END-170-m++*62,undefined,{f:1,shoes:1,tag:'jedzie',luggage:k==='kluska',hold:k==='kluska'?'tree':k==='zofia'?'tea':''}).ph=m}
}
function wieczory(t,b){
 const i=Math.floor((b.t-95)/70),q=t.g.stay[i]&&t.prop(t.g.stay[i]);if(q&&!q.on&&b.t>95){q.on=1;t.emit('lampon',q.x,q.y-60,{n:.4})}
 for(const p of t.s.players)if(p.tag==='jedzie'&&p.x>edge(t)-120-p.ph*50&&!p.go)t.walk(p,edge(t)-150-p.ph*62,2.6,1)
}
function towarzysz(t,x){
 const k=t.f.side+'-'+t.f.kl9
 if(k==='bridge-caught')t.npc('kluska',x-120,undefined,{f:1,shoes:1,hold:'tree',tag:'obok'})
 if(k==='bridge-offered')t.put('miska9',x-58,600,{small:1})
 if(k==='stone-offered'){t.npc('kluska',x+104,undefined,{f:-1,shoes:1,tag:'obok'});t.g.drugi=1}
 if(k==='stone-let'){t.npc('kluska',FEET[0]-30,726,{f:1,shoes:1,tag:'obok',pose:'wave'}).ground=726;t.put('dom9',FEET[0]+24,726,{who:'kluska',on:1,small:1})}
}
function koniecKl(t,b,k){
 const n=b.t-b.e
 if(b.end==='caught'){
  if(n===10){t.pose(k,'sit');t.cam({x:k.x,y:500,z:1.5,k:.05});t.hold()}
  if(n===170){t.say('klzlap',k)}if(n===340){t.say('klzlap2',k);t.pose(k,'bow')}
  if(n===560)t.cut('kladka')
  return}
 if(n===1){k.part=null;k.ground=726;k.y=726;k.vy=0;k.f=1;t.cam({x:1975,y:665,z:1.62,k:.05})}
 if(n===130){k.f=-1;t.pose(k,'kneel');t.put('tree9',k.x+44,726,{small:1});k.hold='';t.emit('knock',k.x,726)}
 if(n===190){t.pose(k,'wave');t.cam({x:1950,y:620,z:1.3,k:.03});t.say(b.end==='offered'?'klreka':'klpusc',k)}
 if(n===360&&b.end==='offered'){t.say('klreka2',k);t.emit('took',k.x-40,700)}
 if(n===600)t.cut('kladka')
}
function sciana9(t){t.g.r=Math.max(700,edge(t)+4)}
function start9(t){
 t.npc('rownia',END-280,undefined,{f:1,hold:'notes9'});t.npc('dorota',ST+470,undefined,{f:-1,shoes:1});t.npc('bronia',ST+420,undefined,{f:1,shoes:1,pose:'sit'});t.npc('pipa',ST+540,undefined,{f:-1});t.npc('bec',ST+640,undefined,{f:-1,hold:'pot'})
 const m=['mieszczka','sasiad','monterka','tragarz','sasiadka','monter'];m.forEach((k,i)=>{const p=t.npc(k,END-520-i*70,undefined,{tag:i?'miasto':'mieszczka',f:1});p.ph=i;if(t.f.told===1)p.hold='lom9';if(!i)p.tag='mieszczka'})
 ludzie(t,END-60);t.g.edge??=END
}
function strona9(t){
 t.npc('rownia',END-60,undefined,{f:1});t.npc('olek',END-300,undefined,{f:1});t.npc('pipa',END-180,undefined,{f:-1});t.npc('goose',t.f.goose===1?ST+140:END-420,undefined,{pose:'sit',f:t.f.goose===1?-1:1})
 t.npc('bronia',ST+420,undefined,{f:1,shoes:1,pose:'sit'});t.npc('dorota',ST+510,undefined,{f:-1,shoes:1});t.npc('bec',ST+680,undefined,{f:-1,hold:'pot'})
 if(t.f.kl9==='caught')t.npc('kluska',END-480,undefined,{f:1,hold:'tree',luggage:1,shoes:1});else{t.npc('kluska',ST+800,undefined,{f:-1,shoes:1,pose:'wave'});t.put('tree9',ST+850,600,{small:1})}
 const w=t.f.wed||3;t.npc('lena',ST+930,undefined,{f:-1,shoes:1});t.npc('wit',w===1?END-560:ST+980,undefined,{f:w===1?1:-1,shoes:1})
 for(let i=0;i<4;i++)t.npc(crew[i],END-640-i*56,undefined,{tag:'tlum',f:1})
}
}
