'use strict'
// Chapter 4. Everything hangs. Nets throw back whatever lands on them; the lowest one catches everybody and keeps count.
{
const base=(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes
const L=1,R=2,D=8,J=16,LOW=712,{abs,min,max,sign,sin,cos,PI,floor}=Math
// Which floors of a map are nets and how hard they throw.
const NETS={'ch4.a':{3:26.6,4:20,6:21.5,8:21.5,11:18.5},'ch4.d':{1:20.5},'ch4.f':{2:18.5,3:18.5,4:19,6:19,7:22.5,8:18.5,9:19.5,10:18.5}}
const mapId=t=>(typeof Arenas!=='undefined'?Arenas:require('../brawl-maps.js')).maps[t.s.map].id
const solidsOf=t=>(typeof Arenas!=='undefined'?Arenas:require('../brawl-maps.js')).maps[t.s.map].solids
function toss(t,p,v,i){
 const g=t.g,pad=t.s.pads[p.id],hero=!!t.s.roster[p.id]
 Object.assign(p,{vy:-v*(hero&&pad&&pad.b&J?1.16:1)*(p.act?.k==='slam'?1.2:1),ground:-1,coy:0,jumps:1,buf:0,net:1,y:p.y-2});if(p.act?.k==='slam')p.act=null
 ;(g.dent??={})[i]=[t.time,Math.round(p.x)];if(hero)g.bill=(g.bill||0)+1
 t.emit('spring',p.x,p.y)
}
// Bouncing. Down held in the air: lie still for once. Whoever lands beaten is thrown up again, and again.
function nets(t){
 const list=NETS[mapId(t)]||{},all=solidsOf(t),g=t.g
 for(const p of t.s.players){
  if(p.dead||p.fixed||p.part&&p.part.st!=='safe')continue
  const hero=!!t.s.roster[p.id],foe=p.team===1
  if(p.net){if(p.ground>=0||p.vy>=0)p.net=0;else p.calm=0}
  if(!hero&&!foe&&!p.hop)continue
  if(foe&&p.stun){
   const i=Object.keys(list).find(i=>p.x>all[i][0]&&p.x<all[i][0]+all[i][2]&&abs(p.y-all[i][1])<9)
   if((i!==undefined||p.y>LOW)&&t.time-(p.tos||0)>16){p.tos=t.time;p.down=0;p.kd=0;p.y=min(p.y,LOW)-3;t.hurt(p,{dmg:p.boss?5:11,kx:sign(p.x-all[i??0][0]-all[i??0][2]/2)*-1.5,ky:-13,stun:p.boss?26:40,stop:2});(g.dent??={})[i??'low']=[t.time,Math.round(p.x)];t.emit('spring',p.x,p.y)}
   continue
  }
  if(p.ground>=0&&list[p.ground]&&!(hero&&t.s.pads[p.id]?.b&D)&&!p.stun&&p.held<0)toss(t,p,list[p.ground]*(foe?.92:1),p.ground)
  // The last net of all is always there. It costs dignity only.
  if(p.y>LOW&&p.ground<0&&p.held<0){
   p.y=LOW;toss(t,p,21,'low')
   for(let d=0;d<900;d+=30){const s=[1,-1].find(s=>t.y(p.x+s*d,280)!==null&&p.x+s*d>t.g.l+30&&p.x+s*d<t.g.r-30);if(s){p.vx=d?s*min(7.5,2.5+d/70):0;break}}
   // Under a thick floor straight up leads nowhere: out to the nearest open place first.
   const lid=x=>all.some(q=>!q[4]&&q[3]>20&&q[1]>300&&q[1]<LOW&&x>q[0]-14&&x<q[0]+q[2]+14)
   if(lid(p.x))for(let d=10;d<900;d+=10){const s=[1,-1].find(s=>p.x+s*d>t.g.l+30&&p.x+s*d<t.g.r-30&&!lid(p.x+s*d));if(s){p.vx=s*t.clamp((d+30)/26,4,9);break}}
   if(hero&&t.time-(g.lowAt||-999)>500){g.lowAt=t.time;t.g.fell=(t.g.fell||0)+1;if(!g.say&&!g.on)t.say('nisko'+(1+(t.g.fell-1)%3),p)}
  }
 }
}
// Shift over: nobody here fights a minute longer than agreed.
function home(t,key,x){t.emit('whistle',t.p.x,300);t.say(key,t.foes[0]);for(const p of t.foes)Object.assign(p,{team:0,npc:1,meek:1,go:{x,v:2.2,f:1},ai:{mode:'idle',t:0,phase:0,n:0},stun:0});t.free()}
const crowd=(t,list)=>list.forEach(([x,y,k,o],i)=>{const p=t.npc(k,x,y,{tag:'tlum',f:i%2?1:-1,pose:i%3===1?'lean':'arms',...o});p.ph=i*9})
const KORD=['kupiec','babka','drwal','panna','kupiec','babka','drwal','kupiec','panna','babka','drwal','kupiec']
const QX=i=>560+i*185
const PLACES=[[90,520,230],[410,400,230],[700,540,230],[985,400,215],[1210,520,210]]
// Where he touches down on his way to breakfast: x, height of the floor.
const HOPS=[[640,640],[1000,640],[1370,600],[1690,500],[2010,640],[2930,640],[3250,640],[3610,640],[3920,600],[4320,600],[4620,600]]

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch4',name:'Spód',first:'dziura',tune:'under',
 people:{
  kwit:['Inkasent','#c9b27a','cap',.96],wedka:['Wędkarz','#7fb39a','straw'],kupiec:['Kupiec','#c58a5a','straw'],babka:['Pani z siatką','#b7a0b8','straw',.92],drwal:['Pan z piłą','#8fa07a','straw',1.06],panna:['Panna z okienka','#7fb0b8','straw',.96],
  handlarz:['Handlarz','#a98a62','cap',1.06],handlarka:['Handlarka','#b98a92','bun',.94],straznik:['Strażnik','#c86a5a','cap'],latarnik:['Latarnik','#d6b25a','cap'],kapelusznik:['Kapelusznik','#c9955a','straw'],kapiel:['Pan w wannie','#d9a88a','beard',1.04],szach:['Szachista','#8f9fc0','beard'],drzwiarz:['Ten od drzwi','#7f8a9a','hood'],butny:['Sprzedawca butów','#a59a7a','cap']
 },
 foes:{
  wedkarz:{...base.zbir,col:'#7fb39a',hat:'straw',hp:44},
  siec:{...base.osil,col:'#5f8f8a',hat:'beard',hp:104},
  lina:{hp:235,speed:.86,size:1.04,dmg:.62,col:'#7f9ad0',hat:'hood',boss:true,title:'Ciotka Lina',sub:'liny, sieci, dyskrecja',plans:[['back'],['jab1','back'],['sweep']],gap:230,poise:46,phases:[['tnij','nozyce'],['tnij','ladunek','combo'],['tnij','nozyce','ladunek','combo']]}
 },
 moves:{
  // She never pushes anybody. She only sees to the ropes.
  tnij(t,p,q,foe){
   const g=t.g,list=(g.pl||[]).filter(k=>k.st===1);p.vx*=.8
   if(q.age===1){
    const under=list.find(k=>foe.x>k.x-20&&foe.x<k.x+k.w+20&&!k.own),k=under||list.filter(k=>!k.own).sort((a,b)=>abs(a.x+a.w/2-foe.x)-abs(b.x+b.w/2-foe.x))[0]
    if(!k)return true
    q.n=k.n;g.snip={n:k.n,at:t.time}
   }
   if(q.age<48){p.warn=48-q.age;if(q.age%15===6)t.emit('knock',p.x,p.y-40);return}
   if(q.age===48){p.warn=0;const k=g.pl[q.n];if(k&&k.st===1){k.st=2;k.v=0;g.cuts=(g.cuts||0)+1;t.emit('rip',k.x+k.w/2,k.y-60)}g.snip=null}
   return q.age>70
  },
  nozyce(t,p,q,foe,phase){
   p.vx*=.8;if(q.age===1)p.pose='carry'
   if(q.age<30){p.warn=30-q.age;return}
   if(q.age===30){p.pose='';p.warn=0;t.threat({k:'nozyce',x:p.x+p.f*50,y:t.clamp(foe.y-70,250,590),w:58,h:58,warn:12,live:150,vx:p.f*(7+phase),dmg:12,push:p.f*7,by:p.id})}
   return q.age>52
  },
  // What hangs above belongs to somebody else. It comes down all the same.
  ladunek(t,p,q,foe,phase){
   p.vx*=.8;if(q.age<20){p.warn=20-q.age;return}
   if((q.age-20)%24===0&&q.age<=44+phase*24){const n=(t.g.load=(t.g.load||0)+1)%4;t.emit('creak',foe.x,120);t.threat({k:'ladunek',x:t.clamp(foe.x+foe.vx*14,t.g.l+50,t.g.r-50),y:300,w:74,h:360,warn:50,live:9,dmg:14,n,by:p.id})}
   return q.age>66+phase*24
  }
 },
 maps:{
  a:{sky:'under',w:4300,solids:[[-200,40,760,44,0],[700,40,3800,44,0],[780,600,420,44,0],[520,620,240,12,1],[1200,650,300,12,1],[1500,420,260,44,0],[1760,620,300,12,1],[2060,300,220,44,0],[2300,650,460,12,1],[2760,560,240,44,0],[3000,600,360,44,0],[3360,660,420,12,1],[3780,600,620,44,0],[3470,410,200,16,1],[1565,190,130,16,1]],hooks:[[2530,330]]},
  b:{sky:'under',name:'Targ',w:3500,solids:[[-100,600,3700,44,0],[-200,84,3900,44,0],[860,430,340,16,1],[1500,430,340,16,1],[2140,430,330,16,1]],hooks:[[1350,300],[1990,300]]},
  c:{sky:'under',name:'Kolejka',w:3100,solids:[[-100,600,3300,44,0],[-200,84,3500,44,0],[640,330,420,16,1],[1290,330,420,16,1],[1940,330,420,16,1]],hooks:[[1180,200],[1830,200]]},
  d:{sky:'under',name:'U Ciotki Liny',w:1500,solids:[[-200,40,1900,44,0],[50,664,1400,12,1]],hooks:[]},
  e:{sky:'under',night:true,name:'Pod Łopatkami',w:1500,solids:[[-100,600,1700,44,0],[-200,84,1900,44,0]],hooks:[]},
  f:{sky:'under',w:5300,solids:[[-200,20,5700,44,0],[-100,600,520,44,0],[520,640,240,12,1],[880,640,240,12,1],[1250,600,240,12,1],[1600,500,180,44,0],[1880,640,260,12,1],[2800,640,260,12,1],[3120,640,260,12,1],[3480,640,250,12,1],[3800,600,250,12,1],[4150,600,640,44,0],[3130,330,250,16,1]],hooks:[[2300,330],[2610,330]]}
 },
 tips:{
  skok:'Trzymaj SKOK: wyżej. Trzymaj W DÓŁ: poleżysz.',
  siec:'Kto spadnie, ten wraca. Obolały.',
  zaslony:'Zasłonę ściągniesz szarfą. Buty widać wcześniej.',
  kolejka:'Kto stoi, ten stoi w kolejce. Kto idzie, ten się wpycha.',
  lina:'Tnie to, na czym stoisz. Zmień miejsce.',
  bujaj:'W lewo, w prawo. Coraz wyżej.',
  gora:'Traf w sieć i trzymaj SKOK.'
 },
 lines:{
  d0:[['ja','Dziuraaa!','fear']],
  d1:[['olek','Iga! Widzisz pana Kluskę?','ask']],d1b:[['ja','Widzę jakąś sieć!','fear']],
  d2:[['olek','Klatka pusta! Zostawił kartkę!','awe']],d2b:[['ja','Co na niej jest?!','awe']],
  d3:[['olek','„Kapusty policzone. Dziękuję.”','hum']],d3b:[['ja','Już go szukam!','focus']],
  d4:[['olek','Fajnie tam? Wyglądasz, jakby było super!','joy']],d4b:[['ja','Pracuję!','focus']],
  d5:[['olek','Iga? Ja już to wszystko znam na pamięć!','resign']],
  nadol:[['olek','Tu już patrzyłem! Zejdź niżej!','focus']],
  blokuje:[['kwit','Pani blokuje sieć. Następna osoba chce spaść.','resign']],
  rachunek:[['kwit','Dzień dobry! Pierwsze odbicie gratis, kolejne po dwa guziki.','sly'],['ja','Przecież ja spadłam!','anger'],['kwit','Właśnie dlatego za spadanie nie liczę.','sly']],
  rachunek2:[['kwit','Proszę się nie krępować. Papieru mam pod dostatkiem.','sly']],
  nisko1:[['ja','Żyję!','relief'],['kwit','Dopisuję do rachunku.','sly']],
  nisko2:[['ja','To było specjalnie!','sly']],
  nisko3:[['ja','Coraz lepiej mi to wychodzi.','proud']],
  przyneta:[['wedka','Mam! Ciągnie! Ale sztuka!','joy'],['ja','To ja ciągnę.','resign'],['wedka','Też się liczy. Tylko na obiad już pani nie zabiorę.','hum']],
  lowia:[['wedkarz','Spadło z góry, więc jest nasze!','proud'],['ja','Hej, ja nie jestem rybą!','anger'],['wedkarz','Każda ryba tak mówi!','sly']],
  siec:[['siec','Z drogi! Idzie podbierak!','proud']],
  fajrant:[['wedkarz','Fajrant! Jutro bijemy się od siódmej.','tired']],
  poryby:[['ja','Straż Ogona, a złapali mnie na wędkę… Olek nie może się dowiedzieć.','resign']],
  hej1:[['kupiec','Nie, nie jestem Kluską.','hum']],hej2:[['babka','Ja też nie. Ale szkoda, skoro tak za nim biegają.','sly']],hej3:[['drwal','Kluska? Nie. Ładna dziś pogoda.','hum'],['ja','Tu pod mostem nie ma pogody.','hum'],['drwal','I właśnie dlatego jest ładna.','sly']],
  hej4:[['kupiec','Trzeci raz mnie pani pyta. Zaczynam się sam zastanawiać.','resign']],
  kapelusze:[['kapelusznik','Kapelusze słomkowe! Dziś drugi gratis!','joy'],['ja','Szukam pana w słomkowym kapeluszu.','focus'],['kapelusznik','To mam dla pani złą wiadomość. Miałem świetny utarg.','proud']],
  ryby:[['babka','Czemu te ryby wiszą ogonem w dół?','ask'],['ja','A gdzie tu w ogóle jest dół?','ask'],['babka','Pani tu nowa. Dół jest tam, gdzie płacą.','sly']],
  hipolit:[['hipolit','Prawdziwy kamyk z Lądu! Z certyfikatem!','proud'],['ja','Wczoraj też był jedyny.','sly'],['hipolit','Ląd jest wielki, proszę pani. Kamyków starczy. Oby.','sly']],
  wanna:[['kapiel','Zajęte! Czy ja pani zaglądam do wanny?','anger']],
  szachy:[['szach','Mat w trzech ruchach.','proud'],['szach','W czterech. Zrobił się przeciąg.','resign']],
  buty:[['butny','Białe buty. Na Ląd. Nieużywane — klient się rozmyślił.','sly'],['ja','Takich butów się nie sprzedaje!','anger'],['butny','Dlatego stoją za zasłoną.','sly']],
  dom1:[['drzwiarz','Puka się! Od czegoś w końcu mam drzwi!','proud']],
  dom2:[['drzwiarz','Proszę zapukać w koc. Nie słychać? No właśnie.','resign']],
  sam:[['kluska','Dzień dobry. Czekałem, aż mnie pani znajdzie, ale drętwieją mi nogi.','tired']],
  kielnia:[['ja','Panie Kluska! Klatka jest pusta!','awe'],['kluska','Kapusty zostały. Policzyłem je.','hum'],['ja','Co pan tu kupuje?','ask'],['kluska','Kielnię.','hum'],['ja','Do klusek?','sly'],['kluska','…Do dużych klusek.','sly'],['ja','Wracamy na górę?','hum'],['kluska','Oczywiście. Tylko zapłacę.','resign']],
  patrol:[['handlarka','Patrol! Zasuwać zasłony!','fear'],['handlarz','A my mamy same deski i za krótkie zasłony!','fear']],
  szeroki:[['handlarz','Pani ma taki… bardzo szeroki szal.','sly']],
  olek1:[['olek','O, Iga! Szukamy kradzionych desek. Nie widziałaś jakichś?','ask'],['ja','Tylko pranie.','hum'],['olek','Ładne. Zupełnie jak twój szal.','joy']],
  apsik:[['handlarz','Apsik!','fear'],['olek','Na zdrowie.','hum'],['handlarz','Dziękuję.','relief'],['olek','Kulturalne pranie. Idziemy dalej, panowie!','joy']],
  uff:[['handlarka','Za pomoc nie mamy jak zapłacić, ale za ciszę bardzo dziękujemy!','relief'],['handlarz','Ten pani znajomy w kapeluszu poszedł do Ciotki Liny. Stoi kolejka.','hum']],
  deski:[['olek','Iga! Deski z pieczątką Mostu!','awe'],['handlarz','To miał być dach nad głową.','sad'],['olek','Będzie podłoga. Przepraszam. Panowie, zabieramy.','sad']],
  deski2:[['ja','Nie patrz tak, Olek. Zrobiłeś, co trzeba.','relief'],['olek','Wiem. To czemu mi tak głupio?','sad']],
  dach:[['handlarka','Ten pani znajomy poszedł do Ciotki Liny. Prosto — kolejka panią znajdzie.','resign']],
  ostatni:[['ja','Kto stoi ostatni?','hum'],['kupiec','Ja. Od wtorku.','tired']],
  niestala1:[['babka','Pani tu nie stała!','anger']],niestala2:[['drwal','Wszyscy się spieszą, proszę pani!','anger']],niestala3:[['kupiec','Znowu ona! Podajcie ją na sam koniec!','anger']],
  stoi:[['latarnik','Ta pani stoi grzecznie. Dobrze, stać wolno.','focus']],
  okienko:[['panna','Otwieram drugie okienko!','joy']],
  personel:[['latarnik','Tu tylko dla personelu! A, pani z personelu? To przepraszam.','hum']],
  guzik:[['drwal','Mój guzik! Łapcie go, turla się w lewo!','fear'],['babka','Tu wszystko samo leci w lewo.','resign']],
  zapytac:[['ja','Ja tylko zapytać!','anger'],['babka','Wszyscy tylko zapytać!','anger']],
  lina1:[['lina','Bez kolejki? Proszę, proszę — Straż Ogona.','sly'],['ja','Szukam pana w słomkowym kapeluszu.','focus'],['lina','Klient zapłacił za dyskrecję.','sly'],['ja','To niech pani dyskretnie pokaże palcem.','sly'],['lina','Kto się wpycha, ten leci w dół. Taki mamy regulamin.','proud']],
  ciach:[['lina','Ta lina też moja. I tamta.','sly']],
  ups:[['lina','…A na czym ja właściwie siedzę?','awe']],
  lina2:[['lina','Dyskrecja kosztowała trzy guziki.','sly'],['ja','A za cztery?','sly'],['lina','Za cztery powiem. Kupił drabinę — odbiór rano, przy filarze.','sly'],['ja','Znowu drabina? Wszystkie są zdradliwe!','anger'],['lina','Moje są świetne. Jeszcze nikt nie wrócił z reklamacją.','proud'],['ja','Bo pospadali!','anger'],['lina','…Ładna dziś pogoda.','sly']],
  mapa:[['ja','Pół mapy. A gdzie druga połowa?','hum'],['lina','U kogoś, kto lubi, jak wszystko stoi równo.','sly']],
  bec:[['bec','Nie dziś. Do góry nogami się nie biję, zupa by się wylała.','hum'],['ja','A czemu w ogóle do góry nogami?','ask'],['bec','Czynsz biorą od podłogi. Nie mam podłogi, nie płacę czynszu.','proud']],
  bec2:[['bec','Siadaj na huśtawkę. Łyżka jest po prawej.','relief']],
  bec3:[['bec','Popchnę cię. Goście teraz nic sami nie potrafią.','hum']],
  zupa:[['bec','Ogórkowa. Wczoraj pisałam, że będzie jutro — no i jest.','proud']],
  belka:[['ja','Na belce ktoś odpisał: „LUBIĘ. TEODOR. OGÓRKOWĄ.”','joy'],['bec','Teodor. Nie znam go, a już go lubię.','joy']],
  spij:[['bec','Śpij. Most ucieka, ale filar nigdzie nie pójdzie.','relief']],
  p1:[['ja','Panie Kluska!','focus'],['kluska','…Dzień dobry.','hum']],
  p2:[['ja','Proszę się zatrzymać!','fear'],['kluska','Bardzo chętnie, ale nie umiem.','resign']],
  p3:[['ja','Pan spada!','fear'],['kluska','Chwilami.','hum']],
  p4:[['ja','Dokąd pan leci?!','fear'],['kluska','Na śniadanie!','joy']],
  nieteraz:[['kluska','Nie teraz, proszę! Mam doniczkę!','fear']],
  licze:[['kwit','I dwa guziki! I dwa! I jeszcze dwa!','joy']],
  siatka:[['ja','Zaplątał się pan! Już pana wyciągam!','focus']],
  mam:[['ja','Mam pana! Już jedenasty raz!','proud'],['kluska','…Dziękuję.','resign'],['ja','Czemu nikt nie klaszcze?','ask'],['kluska','Tu ludzie późno wstają.','hum'],['ja','Z kielnią pan spadał?','ask'],['kluska','Miałem w planach drobny remont.','sly'],['ja','Dobrze, że ta sieć pana złapała.','proud'],['kluska','Tak. Sieć też okazała się bardzo uczynna.','sad']],
  mam2:[['olek','Jedenasty raz! Tym razem ja!','proud'],['kluska','…Dziękuję.','resign'],['ja','Czemu nikt nie klaszcze?','ask'],['kluska','Tu ludzie późno wstają.','hum'],['ja','Z kielnią pan spadał?','ask'],['kluska','Miałem w planach drobny remont.','sly'],['ja','Myślałam, że pan sam się zatrzyma.','sad'],['kluska','Ja też tak myślałem. Potem nadszedł Olek.','resign']],
  pogoda:[['babka','Ładna dziś pogoda.','hum'],['drwal','Bardzo ładna.','hum']],
  reklamacja:[['kwit','Drabina od Ciotki Liny? Pierwsza reklamacja w historii!','awe'],['kluska','Drabina zachowała się bez zarzutu.','proud'],['kwit','Został jeszcze pani rachunek za odbicia.','sly'],['ja','Zapłaci Straż!','proud'],['kluska','…Ja zapłacę. To w końcu przeze mnie.','sad']],
  hop:[['olek','I jak tam na dole?! Iga! Teraz moja kolej!','joy'],['ja','Podaj rękę, nie nogę!','focus']],
  winda:[['kwit','Zapłacone, to podrzucam. Proszę wciągnąć brzuchy!','sly']]
 },
 notes:w=>[w.f.under===1?['Spód','Deski zostały pod szalem. Ciotka Lina pamięta.']:w.f.under===0?['Spód','Deski wróciły na górę. Olek nadal nie wie, czemu mu głupio.']:null],
 beats:{
  // A conversation that only works at the top of a jump.
  dziura:{map:'a',at:[632,-30],check:true,
   set(t){gora(t);t.npc('kwit',980,undefined,{f:-1}).hold='kwit'},
   start(t,b){t.g.bare=1;t.g.bill=0;t.mood(0);t.g.l=420;t.cam({x:690,y:285,z:.93,k:.2});t.say('d0');b.n=0;b.up=0},
   step(t,b){
    nets(t);wroc(t,b);const p=t.p,over=p.x<775&&p.y<590
    if(!b.out){
     if(over&&p.y<95&&!b.top){b.top=1;b.n++;if(b.n<6){t.say('d'+b.n,'olek')}}
     if(b.top&&p.y>330&&p.vy>0){b.top=0;if(b.n<5)t.say('d'+b.n+'b')}
     if(b.n===2&&!b.tip){b.tip=1;t.tip('skok',520);t.goal(1000)}
     // Whoever only bounces is helped along with a pole.
     if(b.t>780&&over&&!b.poke){b.poke=b.t;t.say('blokuje','kwit')}
     if(b.poke&&b.t-b.poke>70&&over)t.all.forEach(h=>{if(h.x<790)h.vx=max(h.vx,4.4)})
     if(p.x>790&&p.ground>=0){b.out=b.t;t.cam();t.say('rachunek','kwit')}
    }
    else if(p.x<765&&p.ground<0&&!b.again){b.again=1;t.say('rachunek2','kwit')}
    if(p.x>1185){t.g.l=0;t.go('siatki')}
   }},
  // Nets, people who fish for whatever falls, and a fight in which nobody stays down.
  siatki:{map:'a',at:1100,check:true,
   set(t){gora(t);t.npc('kwit',980,undefined,{f:1}).hold='kwit'},
   start(t,b){t.g.bare=0;t.mood(1);t.goal(3160);b.w=0;t.tip('skok',420);t.npc('wedka',1630,188,{f:-1,pose:'sit'}).hold='rod';b.bait=t.put('bait',1672,330,{silk:1,high:0,w:40,h:46}).id},
   step(t,b){
    nets(t);wroc(t,b);const r=t.prop(b.bait)
    if(r&&t.got(r.id)){t.take(r.id);const w=t.who('wedka');if(w){w.hold='';w.pose='flail';w.fall=30;t.push(w,1.4,-6);b.fish=b.t}}
    if(b.fish&&b.t-b.fish===54){const w=t.who('wedka');t.pose(w,'sit');t.emit('land',w.x,w.y);t.say('przyneta',w)}
    if(b.w===0&&t.p.x>3040&&t.p.ground>=0){b.w=1;b.at=b.t;t.lock(3000,4170);t.goal(null);const p=t.foe('wedkarz',3960);p.hold='rod';t.foe('wedkarz',4080,undefined,{wait:90}).hold='rod';t.foe('wedkarz',3560,404,{wait:150});t.say('lowia',p);t.tip('siec',420)}
    if(b.w===1&&!t.foes.length){b.w=2;b.at=b.t}
    if(b.w===2&&b.t-b.at===50){const p=t.foe('siec',4100,undefined,{wait:50});p.hold='podbierak';t.foe('wedkarz',3050,undefined,{wait:110});t.say('siec',p);b.w=3}
    if((b.w===1||b.w===3)&&b.t-b.at>(b.w===1?2100:1500)&&t.foes.length){home(t,'fajrant',4600);b.w=4;b.at=b.t}
    if(b.w===3&&!t.foes.length){b.w=4;b.at=b.t;t.free();t.heal(.3)}
    if(b.w===4&&b.t-b.at===70){if(!t.g.say)t.say('poryby');t.goal(4250)}
    if(b.w===4&&t.p.x>4130)t.cut('targ')
   }},
  // Everything is nailed to the ceiling, everybody bought the same hat.
  targ:{map:'b',at:180,check:true,
   set(t){targ(t);budki(t)},
   start(t,b){t.mood(0);t.g.bare=1;t.goal(2290);b.hey=0;b.open=0;t.tip('zaslony',460);t.say('kapelusze','kapelusznik')},
   step(t,b){
    toczy(t,b,2600,260)
    for(const q of t.props('budka')){
     if(q.st===0&&t.got(q.id)){q.st=1;q.at=b.t;q.silk=0;q.got=0;b.open++;t.emit('rip',q.x,q.y-60);odkryj(t,b,q)}
     // Fair people draw their own curtains again.
     if(q.st===1&&q.n<5&&b.t-q.at>330){q.st=0;q.silk=1;t.emit('knock',q.x,q.y-90);for(const p of t.s.players.filter(p=>p.tag==='b'+q.n))t.gone(p)}
    }
    if(t.use(330,'Kapelusze'))t.say('kapelusze','kapelusznik')
    if(t.use(1130,'Ryby'))t.say('ryby','babka')
    if(t.use(1780,'Relikwie z Lądu'))t.say('hipolit','hipolit')
    for(const p of t.s.players)if(p.tag==='slomka'){if(p.sad&&b.t-p.sad>70){p.sad=0;p.pose='arms'}if(t.use(p.x,'Pan Kluska?',p.y,52)){b.hey++;t.face(p,t.p);p.sad=b.t;p.pose='wave';const k=b.hey>4?'hej4':p.kind==='drwal'?'hej3':p.kind==='babka'?'hej2':'hej1';t.say(k,p)}}
    if(!b.found&&b.t>1500){const q=t.props('budka')[5];q.st=1;q.silk=0;b.self=1;t.emit('rip',q.x,q.y-60);odkryj(t,b,q);t.say('sam','kluska');b.found=b.t}
    const k=t.who('kluska');if(b.found&&!b.talk){t.goal(k.x);if(b.self&&b.t-b.found===40)t.walk(k,t.clamp(t.p.x+70,300,2440),2.2);if(b.t-b.found>(b.self?330:26)||b.self&&b.t-b.found>80&&t.near(t.p,k,130)){b.talk=b.t;t.talk('kielnia')}}
    if(b.talk&&b.t-b.talk===4){k.hold='tree';k.pose='';t.walk(k,3700,2.7);t.goal(2900)}
    if(b.talk&&b.t-b.talk>60&&(t.p.x>2560||b.t-b.talk>420))t.go('patrol')
   }},
  // Somebody has timber, somebody has a lamp, and you have a wide scarf.
  patrol:{map:'b',at:2520,check:true,
   set(t){targ(t);budki(t);for(const q of t.props('budka'))q.st=0},
   start(t,b){
    t.g.r=3440;t.tip('',0);t.mood(1);t.tune('under');t.g.dark=t.time;t.emit('bellbig',2900,300);const k=t.who('kluska');if(k)t.gone(k)
    if(!t.props('drewno').length)drewno(t)
    for(const p of t.s.players)if(p.tag==='slomka'||p.tag==='tlum'&&p.y>590)t.walk(p,p.x<1700?-160:p.x+(p.x<2300?-900:0),2.6)
    t.say('patrol','handlarka');t.goal(3000)
    const o=t.npc('olek',1900,undefined,{f:1});o.hold='lantern';for(const x of [1780,1690])t.npc('straznik',x,undefined,{f:1}).hold='lantern'
   },
   step(t,b){
    const o=t.who('olek'),near=t.all.some(p=>abs(p.x-3000)<105),men=t.s.players.filter(p=>p.kind==='straznik')
    if(b.t===200)t.say('szeroki','handlarz')
    // The lamp comes closer whatever you do; it only waits for you to walk the first steps.
    const come=200;if(b.t===come){t.walk(o,2830,1.7,1);men.forEach((m,i)=>t.walk(m,2740-i*80,1.7,1))}
    if(!b.done&&!b.hid&&t.use(3000,'Rozłóż szal',undefined,105)){b.hid=b.t;b.by=t.g.by;t.g.veiled=b.t;t.emit('offer',3000,540);t.put('zaslona',3000,600,{front:1,at:b.t})}
    const h=t.s.players.find(p=>p.id===b.by)
    if(b.hid&&!b.done){
     const q=t.props('zaslona')[0]
     if(!h||abs(h.x-3000)>125){b.hid=0;t.take(q);t.emit('rip',3000,540);if(h)h.pose=''}
     else if(abs(h.vx)<.6)h.pose='cheer'
    }
    if(!b.meet&&t.at(o,2830,24)&&b.t>come+20){b.meet=b.t;t.face(o,1)
     if(!b.hid){b.done=2;b.end=b.t;t.f.under=0;t.save();t.say('deski',o)}else t.say('olek1',o)}
    if(b.meet&&!b.done){
     const n=b.t-b.meet
     if(!b.hid){b.done=2;b.end=b.t;t.f.under=0;t.save();t.mute();t.say('deski',o)}
     else{if(n===190){t.say('apsik',t.who('handlarz'));b.sneeze=b.t;t.props('zaslona')[0].puff=t.time;t.emit('gust',3000,540)}
      if(n===250)t.pose(o,'bow')
      if(n===300)t.pose(o,'')
      if(n===370){t.walk(o,1500,2);men.forEach(m=>t.walk(m,1400,2))}
      if(n===420){b.done=1;b.end=b.t;t.f.under=1;t.save();t.take(t.props('zaslona')[0]);if(h)h.pose='';t.say('uff','handlarka');t.pose(t.who('handlarka'),'cheer')}}
    }
    if(b.done===2){
     const n=b.t-b.end,d=t.props('drewno')[0]
     if(n===90){t.walk(o,2900,1.6,1);men.forEach((m,i)=>t.walk(m,2960+i*60,1.8,1))}
     if(n===190){men.forEach(m=>{m.hold='plank';t.walk(m,1300,1.6)});d.n=2;t.emit('plank',3000,560);t.pose(t.who('handlarz'),'sit')}
     if(n===230){o.hold='plank';d.n=0}
     if(n===300)t.say('deski2',o)
     if(n===560){t.walk(o,1200,1.7);t.say('dach','handlarka')}
    }
    if(b.done&&b.t-b.end===(b.done===1?40:300))t.goal(3420)
    if(b.done&&b.t-b.end>(b.done===1?60:300)&&t.p.x>3360)t.cut('kolejka')
   }},
  // Standing is legal. Walking is pushing in.
  kolejka:{map:'c',at:150,check:true,
   set(t){kolejka(t)},
   start(t,b){t.g.bare=1;t.mood(1);t.goal(2960);t.tip('kolejka',460);t.say('ostatni','kupiec');b.back=0;b.from=[300,1130,1780]},
   step(t,b){
    toczy(t,b,2500,700,'guzik')
    const men=[0,1].map(i=>t.who('lat'+i)),kind=t.f.under===1
    // The whole line runs to another window. It always does.
    if(!b.free&&b.t>1000&&t.p.x<2500){b.free=b.t;t.emit('bellbig',400,300);t.say('okienko',t.who('panienka'));t.uncone();for(const p of t.s.players)if(p.tag==='kol'){p.pose='';p.hold='';t.walk(p,p.x>1500?-200-p.x*.1:-200,3.6+(p.id%4)*.35)}}
    men.forEach((m,i)=>{
     if(b.free||!m)return
     const slow=1+min(3,b.back)*.18,u=((t.time/slow+i*90)%(i?260:340))/(i?260:340),s=u<.36?-1+u/.36*2:u<.5?1:u<.86?1-(u-.5)/.36*2:-1,x=960+i*650-110,off=kind&&i===0
     m.f=s>=0?1:-1;t.cone('l'+i,x,322,PI/2-(off?0:s*.72),off?90:400,off?.5:.19);b['s'+i]=s
     if(off)m.pose='doze'
    })
    for(const p of t.all){
     const still=p.ground>=0&&abs(p.vx)<.5&&p.y>560&&t.s.players.some(q=>q.tag==='kol'&&abs(q.x-p.x)<115);p.shade=still?1:0
     if(still&&!b.said&&[0,1].some(i=>!t.g.surf&&lit(t,'l'+i,p))){b.said=1;t.say('stoi','lat1')}
     if(p.y<300&&p.ground>=0&&!b.staff&&!b.free){b.staff=1;t.say('personel',men.sort((a,c)=>abs(a.x-p.x)-abs(c.x-p.x))[0])}
    }
    // Caught: handed back over the heads, with great care.
    if(!t.g.surf&&!b.free&&[0,1].some(i=>t.seen('l'+i)>13)){
     const p=t.all.slice().sort((a,c)=>c.x-a.x)[0],to=[...b.from].reverse().find(x=>x<p.x-150)??150
     b.back++;t.g.surf={id:p.id,to:b.from.includes(to)?to:150};t.uncone();t.hold();t.emit('crowd',p.x,500);t.say('niestala'+(1+(b.back-1)%3),t.s.players.filter(q=>q.tag==='kol').sort((a,c)=>abs(a.x-p.x)-abs(c.x-p.x))[0])
     for(const q of t.s.players)if(q.tag==='kol'){q.old=q.pose;t.pose(q,'cheer')}
    }
    const f=t.g.surf;if(f){
     const p=t.s.players.find(p=>p.id===f.id);t.g.still=1
     if(!p||p.dead||p.x<=f.to){t.g.surf=null;t.g.still=0;if(p)p.pose='';for(const q of t.s.players)if(q.tag==='kol')q.pose=q.old||''}
     else Object.assign(p,{x:p.x-11,y:516+sin(p.x/50)*9,vx:0,vy:0,ground:-1,pose:'sleep',act:null,f:1})
    }
    if(t.p.x>2830&&!f){t.uncone();t.say('zapytac');t.go('lina')}
   }},
  // The aunt of all ropes.
  lina:{map:'d',at:215,check:true,
   set(t){t.g.bare=1},
   start(t,b){t.g.surf=null;t.mood(0);t.g.cuts=0;t.g.snip=null;t.g.load=0
    t.g.pl=PLACES.map(([x,y,w],n)=>({n,x,y,w,st:1,own:n===4?1:0,id:t.solid(x,y,w,16,1,{look:'none'}).id}));const p=t.npc('lina',1310,518,{f:-1,pose:'sit'});p.hold='nozyce';b.fin=0},
   step(t,b){
    nets(t);deski(t)
    const g=t.g
    if(!b.on){if(b.t>40){if(!b.talk){b.talk=1;t.talk('lina1')}else{t.gone(t.who('lina'));t.lock(70,1405);t.crew(1);const f=t.foe('lina',1310,516);f.hold='nozyce';b.id=f.id;b.on=b.t;t.mood(2);t.tip('lina',420);t.cam({x:750,y:388,z:.9,k:.05})}}return}
    const p=t.s.players.find(q=>q.id===b.id)
    if(!b.fin&&p&&!p.dead){
     b.x=p.x;b.y=p.y;if(g.cuts===2&&!b.c){b.c=1;t.say('ciach',p)}
     // Sooner or later there is only one rope left, and she is a professional.
     if(g.cuts>=(p.hp<p.max*.6?9:12)||b.t-b.on>4200&&(p.hp<p.max*.6||(t.w.tries||0)>1)||b.t-b.on>7200){b.fin=1;b.at=b.t;t.gone(p);t.g.haz=[];const k=g.pl[4];if(k.st!==1)Object.assign(k,{st:1,id:t.solid(k.x,k.y,k.w,16,1,{look:'none'}).id});const q=t.npc('lina',1310,k.y-1,{f:-1,pose:'kneel',tag:'ciotka'});q.hold='nozyce';g.snip={n:4,at:t.time}}
     return
    }
    if(!b.fin){b.fin=3;b.at=b.t;b.x=t.clamp(b.x??700,150,1350);t.g.haz=[]}
    const n=b.t-b.at,q=t.who('ciotka')
    if(b.fin===1){
     if([8,24,40].includes(n))t.emit('knock',1310,470)
     if(n===56){t.emit('rip',1310,300);g.snip=null;t.pose(q,'')}
     if(n===70)t.face(q,1);if(n===90){t.face(q,-1);t.say('ups',q)}
     if(n===170){q.pose='wave'}
     if(n===205){g.pl[4].st=2;g.pl[4].v=0;q.pose='flail';q.hop=1}
     if(n>300||q&&q.y>640){b.x=t.clamp(q?.x||1310,150,1350);t.gone(q);b.fin=3;b.at=b.t}
     return
    }
    if(b.fin===3){b.fin=4;t.mood(0);t.free();t.heal(1);t.emit('creak',b.x,600);t.g.dent={...(t.g.dent||{}),1:[t.time,b.x]};t.put('kokon',b.x,560,{who:'lina',high:60});t.cam({y:430,z:1.15,k:.05});b.at=b.t;for(const k of g.pl)if(k.st===0)k.gone=-999;g.cuts=0;return}
    const c=t.props('kokon')[0]
    if(n===80){t.hold();t.talk('lina2')}
    if(n===90){t.cam({x:750,y:388,z:.9,k:.05});t.goal(1440)}
    if(n>90){if(t.use(c.x,'Ciotka Lina',664,90))t.say('mapa');if(t.p.x>1370||n>1100)t.cut('hustawka')}
   }},
  // Soup on one side, a gap on the other.
  hustawka:{map:'e',at:300,check:true,f:1,
   set(t){t.g.bare=1;t.put('karczma',1010,84);const p=t.npc('bec',1075,undefined,{f:-1,size:1.42});p.hold='ladle';t.put('hamak',240,600,{small:1});t.put('ogorek',1180,556,{small:1})},
   start(t,b){t.mood(0);t.tune('inn');t.g.sw=0;b.v=0;b.sips=0;b.goal=1;t.goal(700);t.say('bec','bec')},
   step(t,b){
    const g=t.g,m=t.who('bec'),bench=()=>[700+sin(g.sw)*300,250+cos(g.sw)*300]
    const rider=t.s.players.find(p=>p.id===b.on)
    if(b.t===420&&!b.used)t.say('bec2',m)
    if(!rider&&!b.sleep&&t.use(700,'Huśtawka',undefined,90)){b.on=t.g.by;b.sat=b.t;b.used=1;b.lazy=b.t;t.tip('bujaj',520);t.mute();t.cam({x:640,y:360,z:.96,k:.05})}
    if(!b.used&&b.t>1500){b.on=0;b.sat=b.t;b.used=1;b.lazy=b.t-400;t.cam({x:640,y:360,z:.96,k:.05})}
    // The swing itself.
    b.v-=sin(g.sw)*.0021;b.v*=.9985;g.sw=t.clamp(g.sw+b.v,-.97,.97);if(abs(g.sw)>=.97)b.v=0
    if(rider){
     const k=t.s.pads[rider.id].b,d=(k&R?1:0)-(k&L?1:0)
     if(d){b.lazy=b.t;b.v+=d*(d*b.v>=0?.0005:.0001)}
     if(b.t-b.lazy>420&&!b.push&&abs(g.sw)<.95){b.push=b.t;t.walk(m,860,2.4,-1);t.say('bec3',m)}
     if(b.push&&b.t-b.lazy>420){if(b.v<0&&g.sw>0)b.v-=.0005;if(b.push&&b.t-b.push>1500)b.lazy=b.t}
     else if(b.push&&d){b.push=0;t.walk(m,1075,2.4,-1)}
     const [x,y]=bench();Object.assign(rider,{x,y:y+4,vx:0,vy:0,ground:-1,act:null,pose:'sit',f:g.sw>.1?1:g.sw<-.1?-1:rider.f,inv:4})
     // A sip at the right end, the horizon at the left one.
     if(g.sw>.62&&!b.r){b.r=1;b.sips++;t.emit('eat',x,y-50,{a:rider.id});t.heal(.2);t.g.sip=t.time;if(b.sips===2)t.say('zupa',m)}if(g.sw<.2)b.r=0
     if(g.sw<-.66&&!b.l){b.l=1;b.seen=(b.seen||0)+1;if(b.seen===2&&!t.g.say){t.say('belka');t.f['find.p4']=1;t.save()}}if(g.sw>-.2)b.l=0
     if(b.seen===3&&!t.f['find.p4']){t.say('belka');t.f['find.p4']=1;t.save()}
     if(b.t-b.sat>30&&k&J||b.t-b.sat>2000){const s=b.v*300;b.on=-1;t.cam();rider.pose='';t.push(rider,t.clamp(s*1.5,-9,9),-9)}
    }
    if(b.used&&(!rider||b.t-b.sat>700)&&!b.rest){b.rest=1;if(!rider)t.goal(240)}
    if(!rider&&b.used){if(b.goal){b.goal=0;t.goal(240)}if(t.use(240,'Prześpij się',undefined,80)||b.t-(b.sat||0)>3400&&!b.sleep){b.sleep=b.t;t.say('spij',m);t.g.still=1;t.all.forEach((p,i)=>{p.pose='sleep'})}}
    if(b.sleep)t.all.forEach((p,i)=>Object.assign(p,{x:240-i*30,y:566,vx:0,vy:0,ground:0,f:1}))
    if(!b.used&&t.use(m.x,'Mama Bęc'))t.say('bec2',m)
    if(b.sleep&&b.t-b.sleep>150){t.all.forEach(p=>p.pose='');t.cut('poscig')}
   }},
  // Morning. A gentleman with a suitcase is always half a jump away.
  poscig:{map:'f',at:230,check:true,
   set(t){ranek(t);skacze(t,0)},
   start(t,b){t.g.bare=1;t.g.bill||=17;t.mood(2);t.tune('under');t.goal(4300);b.i=0;b.u=0;b.said=0;b.T=58;t.cam({y:392,z:.9,k:.08});const c=t.npc('kwit',120,250,{tag:'kosz',f:1,pose:'sit'});c.hold='kwit';c.fixed=1;c.part={st:'down',a:0};b.c=c.id;t.g.kosz=1},
   step(t,b){
    nets(t)
    const k=t.who('kluska'),p=t.p,c=t.s.players.find(q=>q.id===b.c)
    // His flight is a matter of manners, not of muscles: he sits.
    const [x0,y0]=HOPS[b.from??0],[x1,y1]=HOPS[b.i],far=abs(x1-x0),T=far>700?84:58,hgt=far>700?380:250;b.u+=1/T
    const u=min(1,b.u);Object.assign(k,{x:x0+(x1-x0)*u,y:y0+(y1-y0)*u-4*hgt*u*(1-u),vx:0,vy:0,ground:-1,f:p.x<k.x-40?-1:1})
    if(b.u>=1){
     b.from=b.i;b.u=0;const i=[2,3,4,0,6,7,8,9,10,0,0][b.i];if(i)(t.g.dent??={})[i]=[t.time,Math.round(k.x)];t.emit('spring',k.x,k.y)
     if(b.i<HOPS.length-1&&(p.x>k.x-440||b.t>4000))b.i++
     const near=abs(p.x-k.x)<520;if(near&&!t.g.say&&b.said<4&&b.t-(b.last||-300)>230){b.said++;b.last=b.t;t.say('p'+b.said)}
    }
    if(t.now('lash')&&abs(p.x-k.x)<330&&!b.no&&!t.g.say){b.no=1;t.say('nieteraz',k)}
    c.x+=(t.clamp(p.x-210,60,4100)-c.x)*.05;Object.assign(c,{y:250+sin(t.time/40)*6,vx:0,vy:0,ground:0})
    if(p.x>2850&&!b.cnt){b.cnt=1;if(!t.g.say)t.say('licze',c);else b.cnt=0}
    if(b.t>200&&p.x>2020&&p.x<2560&&p.ground<0)t.cue('hold');else t.cue()
    if(p.x>4180&&p.ground>=0){t.cue();t.go('lapie')}
   }},
  // A man, a net, a trowel, and nobody claps.
  lapie:{map:'f',at:4240,check:true,
   set(t){ranek(t)},
   start(t,b){
    t.mood(1);t.cam();t.g.l=4100;t.goal(4700);const o=t.who('kluska');if(o)t.gone(o);const c=t.who('kosz');if(c)t.gone(c);t.g.kosz=0
    const k=t.ladder('kluska',4930,648,{tag:'kluska',v:0,to:722,reach:-1,shoes:1,luggage:1,f:-1});k.part.stop=1;k.hold='kielnia';b.m=k.id;b.go=0
    crowd(t,[[4300,undefined,'babka',{f:1}],[4370,undefined,'drwal',{f:1}],[4210,undefined,'kupiec',{f:1}]])
    t.emit('spring',4930,640)
   },
   step(t,b){
    nets(t)
    const k=t.s.players.find(q=>q.id===b.m),q=k.part;t.g.cutnet=b.go?min(6,floor((b.t-b.go)/16)):0
    if(!b.done)t.cam({x:4780,y:575,z:.8,k:.06})
    if(!b.go){if(t.p.x>4560||b.t>260){b.go=b.t;t.say('siatka')}return}
    const age=b.t-b.go
    if(!b.done&&q.st==='climb'){
     if(age%16===8&&age<100)t.emit('knock',4930,640)
     if(age>30)t.cue('tap')
     if(age>70){q.stop=0;q.v=.24}
     if(age>330&&!b.olek){b.olek=1;const o=t.npc('olek',4640,undefined,{f:1});Object.assign(q,{was:'climb',st:'reel',by:o.id,x:k.x,y:k.y,r:0,late:age});t.emit('snag',k.x,k.y-30,{a:o.id,b:k.id,n:1})}
    }
    if(q.st==='safe'&&!b.done){b.done=b.t;t.cue();(t.hab.kl??=[]).push(b.olek?-1:age);k.hold='kielnia';t.pose(k,'sit');t.hold();t.g.still=1;t.hush(1);t.cam({x:k.x-60,y:500,z:1.4,k:.06})}
    if(!b.done)return
    const n=b.t-b.done
    // The silence is the point.
    if(n===60&&!b.olek)t.npc('olek',4390,30,{f:1,tag:'olek'})
    if(n===70)t.all.forEach(p=>t.pose(p,'wave'))
    if(n===110)t.emit('clap',4500,520,{n:1})
    if(n===150){t.all.forEach(p=>t.pose(p,''));for(const p of t.s.players)if(p.tag==='tlum')t.face(p,-1)}
    if(n===175)t.say('pogoda','babka')
    if(n===330){t.hush(0);t.tune('lamp');t.talk(b.olek?'mam2':'mam')}
    if(n>370){t.g.still=0;t.cut('wyjscie')}
   }},
  // The bill, and the way up.
  wyjscie:{map:'a',at:1090,check:true,f:-1,
   set(t){gora(t);t.npc('kwit',960,undefined,{f:1}).hold='kwit';const k=t.npc('kluska',1150,undefined,{f:-1,shoes:1,luggage:1});k.hold='tree'},
   start(t,b){t.g.bare=1;t.g.bill||=31;t.g.still=0;t.mood(0);t.tune('under');t.goal(640);t.g.l=430;t.g.r=1230;t.say('reklamacja','kwit');b.up=0},
   step(t,b){
    nets(t)
    const k=t.who('kluska'),c=t.who('kwit'),p=t.p,on=p.x<770
    if(b.t===60)t.walk(k,1030,1.5,-1)
    // He bounces when you do not.
    if(on&&!b.up){b.up=b.t;t.cam({x:690,y:285,z:.93,k:.08});t.tip('gora',900);t.mute();t.say('hop','olek');Object.assign(k,{fixed:1,pose:'sit',go:null});k.part={st:'down',a:0};b.kx=k.x;b.ku=0}
    if(b.up){
     b.ku+=1/70;if(b.ku>=1){b.ku=0;b.kx=600;(t.g.dent??={})[3]=[t.time,600];t.emit('spring',600,620)}
     const u=b.ku;Object.assign(k,{x:b.kx+(600-b.kx)*u,y:620-4*430*u*(1-u),vx:0,vy:0,ground:-1,f:1})
    }
    if(!b.up&&b.t>1500||b.up&&b.t-b.up>1300){if(!b.lift){b.lift=b.t;t.say('winda',c)}}
    if(b.lift&&b.t-b.lift>90&&!b.end)t.all.forEach(h=>{if(h.x>690)h.vx=-5;h.vx=h.x<590?2:h.x>660?-5:h.vx;if(h.ground>=0&&h.x>770&&h.vy>=0)t.push(h,-5,-9)})
    if(!b.end&&t.all.some(h=>h.y<34&&h.x>540&&h.x<720)){b.end=b.t;const h=t.all.sort((a,c)=>a.y-c.y)[0];t.g.still=1;t.push(h,3.4,-9);t.emit('whistle',700,0);t.emit('clap',480,20,{n:2});t.g.r=2000}
    if(b.end&&b.t-b.end===24)t.pose(t.who('olek'),'cheer')
    if(b.end&&b.t-b.end>70)t.end()
   }}
 }
})
// Back through the hole: the job is downstairs.
function wroc(t,b){for(const p of t.all)if(p.ground>=0&&p.y<60){t.push(p,p.x<630?5:p.x>1100?-9:-6,-6);if(!t.g.say)t.say('nadol','olek')}}
// ---- Sets
function gora(t){const o=t.npc('olek',500,39,{f:1,pose:'kneel'});o.fixed=1;t.npc('bronia',330,39,{f:1,pose:'sit'}).fixed=1;t.put('klapa',630,40)}
function targ(t){
 t.npc('kapelusznik',400,undefined,{f:1,pose:'lean'});t.npc('hipolit',1850,undefined,{f:-1})
 for(const [k,x,n] of [['kram',400,0],['ryby',1130,1],['relikwie',1850,2],['kram',2560,3]])t.put(k,x,600,{n,w:150})
 crowd(t,[[1210,undefined,'babka',{f:-1}],[2620,undefined,'kupiec',{f:-1,hold:'basket'}]])
 for(const [x,y,k,f] of [[520,undefined,'kupiec',1],[830,undefined,'drwal',-1],[1560,428,'babka',1],[1480,undefined,'kupiec',1],[2180,428,'drwal',1]])t.npc(k,x,y,{tag:'slomka',f,pose:x%3?'arms':'lean'})
}
// Six curtains. What stands behind them can be read from the feet.
function budki(t){[[640,600],[1010,430],[1310,600],[1700,430],[2010,600],[2340,430]].forEach(([x,y],n)=>t.put('budka',x,y,{n,st:0,silk:1,w:70,h:90,high:58}))}
function odkryj(t,b,q){
 const who=(k,x,o={})=>t.npc(k,x,q.y,{tag:'b'+q.n,f:-1,...o})
 if(q.n===0){t.say('wanna',who('kapiel',q.x,{pose:'cheer'}))}
 if(q.n===1){who('szach',q.x-34,{f:1,pose:'sit'});t.say('szachy',who('szach',q.x+34,{pose:'sit'}))}
 if(q.n===2)t.say('buty',who('butny',q.x+20))
 if(q.n===3)t.say(t.f.door===1?'dom1':'dom2',who('drzwiarz',q.x+(t.f.door===1?30:0),{hold:t.f.door===1?'door':'koc'}))
 if(q.n===4){const p=who('kupiec',q.x,{pose:'wave'});t.say('hej4',p);b.hey=max(b.hey,4)}
 if(q.n===5){const k=t.npc('kluska',q.x,q.y,{f:-1,shoes:1,luggage:1});k.hold='kielnia';b.found=b.found||b.t}
}
function drewno(t){t.put('drewno',3000,600,{n:6});t.npc('handlarz',3052,undefined,{f:-1,pose:'kneel'});t.npc('handlarka',2948,undefined,{f:1,pose:'kneel'})}
// Things here roll to the left, all of them, all the time.
function toczy(t,b,from,gap,key){
 if(!b.roll&&b.t%gap===120){b.roll=t.put('kula',from,600,{small:1,n:b.t%3}).id;t.emit('knock',from,590);if(key&&!t.g.say&&!b.once){b.once=1;t.say(key,'drwal')}}
 const q=b.roll&&t.prop(b.roll);if(!q)return void(b.roll=0)
 q.x-=4.2;if(key)for(const p of t.s.players)if(p.tag==='kol'&&!p.go&&abs(p.x-q.x)<40)t.face(p,-1);else if(p.tag==='kol'&&!p.go&&p.x-q.x>260&&!t.g.surf)p.f=1
 if(q.x<-60){t.take(q);b.roll=0}
}
function kolejka(t){
 KORD.forEach((k,i)=>{if(QX(i)>2600)return;const p=t.npc(k,QX(i),undefined,{tag:'kol',f:1,pose:['arms','carry','arms','carry','sit','lean','arms','doze','arms','lean','arms','lean'][i]});p.ph=i;if(i===4)p.hold='basket'})
 for(let i=0;i<3;i++)t.npc('latarnik',850+i*650,328,{tag:'lat'+i}).hold='lantern'
 t.put('okno',2920,600);t.npc('panna',2985,undefined,{tag:'panienka',f:-1});t.put('lozko',QX(7)+6,600,{small:1});t.put('okno',60,600,{n:1})
}
const lit=(t,id,p)=>{const c=t.g.cones.find(q=>q.id===id);if(!c)return false;const a=Math.atan2(p.y-33-c.y,p.x-c.x);return abs(a-c.a)<c.half}
// The boards on ropes: cut, falling, gone, let down again.
function deski(t){
 for(const k of t.g.pl||[]){
  if(k.st===2){const f=t.floor(k.id);k.v=(k.v||0)+.55;if(f){t.move(f,f.x,f.y+k.v);k.y1=f.y;if(f.y>630){t.lift(f.id);k.st=0;k.gone=t.time;t.emit('land',k.x+k.w/2,650);t.g.dent={...(t.g.dent||{}),1:[t.time,k.x+k.w/2]}}}else k.st=0}
  if(k.st===0&&(t.g.cuts||0)<=8&&t.time-k.gone>200){k.st=3;k.id=t.solid(k.x,110,k.w,16,1,{look:'none'}).id}
  if(k.st===3){const f=t.floor(k.id);if(!f){k.st=0;continue}t.move(f,f.x,min(k.y,f.y+4));if(f.y>=k.y)k.st=1}
 }
}
function ranek(t){t.put('filar',4930,722,{front:1,small:1});t.put('laddern',4930,640,{len:84});t.put('pranie',3255,330,{small:1})}
function skacze(t){const k=t.npc('kluska',640,600,{shoes:1,luggage:1,pose:'sit'});k.hold='tree';k.fixed=1;k.part={st:'down',a:0}}
}
