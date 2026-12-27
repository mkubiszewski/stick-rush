// UWAGA: fabuła. The wider world: two more regions, wanted foes with names, relics, a companion, people met on the road.
// Loaded after the story and the data, before the rules. It only adds entries to both.
const SagaMore=(()=>{
 const node=typeof module!=='undefined'
 const story=typeof SagaStory!=='undefined'?SagaStory:require('./saga-story.js')
 const data=typeof SagaData!=='undefined'?SagaData:require('./saga-data.js')
 const arenas=typeof Arenas!=='undefined'?Arenas:require('./brawl-maps.js')
 const {S,O,B}=arenas.types,{foes,places}=data
 Object.assign(story.people,{jodla:['Jodła','#6fc2a0','straw'],rdza:['Kapitan Rdza','#c98a5a','horns'],latarnik:['Latarnik Bruno','#ffe08a','cap'],kurier:['Kurier','#8fd6ff','cap'],
  dzieci:['Dzieciaki','#7fd069','kid'],muzyk:['Muzykant','#c9a0dc','straw'],szuler:['Pan Kubek','#e07b39','cap'],lotr:['Ktoś z ogłoszenia','#d8464f','mask'],skruszony:['Zbir Tomek','#9aa58f','mask']})

 // ---- Relics. Two can be worn at once, chosen at any lamp.
 const relics={
  pioro:['Pióro Sokolicy','biegasz szybciej','🪶',t=>{t.speed*=1.13}],
  zegarek:['Zegarek maszynisty','łatwiejsza parada, która leczy','⌚',t=>{t.parry+=5;t.heal+=10}],
  owijki:['Owijki kowala','ciosy mocniejsze o 12%','🥊',t=>{t.melee*=1.12}],
  kastet:['Kotwiczny kastet','rzuty bolą półtora raza mocniej','⚓',t=>{t.toss*=1.5;t.kb*=1.15}],
  dzwonek:['Dzwonek z lasu','Furia ładuje się szybciej','🔔',t=>{t.heat*=1.35}],
  korzen:['Korzeń jodły','zdrowie wraca, gdy nikt cię nie bije','🌲',t=>{t.regen+=.09}],
  pazur:['Koci pazur','dodatkowy skok w powietrzu','🐾',t=>{t.jumps++}],
  sakwa:['Podwójna sakwa','o połowę więcej monet z walk','👛',()=>{}],
  kiel:['Kieł odbicia','leczysz się częścią zadanych obrażeń','🦷',t=>{t.leech+=.14}],
  maska:['Pęknięta maska','ciosy mocniejsze o 40%, ale mniej życia','🎭',t=>{t.melee*=1.4;t.hp-=80}]
 }

 // ---- Foes with a name. A job sends you back to a place you already know.
 const wanted=(of,more)=>({...foes[of],boss:true,gap:210,guard:false,blink:false,shot:null,...more})
 Object.assign(foes,{
  jodla:{boss:true,title:'JODŁA',sub:'Uczennica sprzed dwudziestu lat',hp:760,speed:.95,size:1.08,dmg:.9,col:'#6fc2a0',hat:'straw',arms:'katana',poise:74,gap:230,
   phases:[['combo','roots','stance'],['stance','blink','roots','combo','leap','roots']],plans:[['katana','spin'],['sweep','flash'],['jab1','jab2','katana']]},
  rdza:{boss:true,title:'KAPITAN RDZA',sub:'Port należy do niej',hp:840,speed:.58,size:1.62,dmg:1.02,col:'#c98a5a',hat:'horns',arms:'hammer',poise:104,gap:220,
   phases:[['combo','rush','leap'],['rain','leap','summon','rush','combo','fire']],plans:[['hammer'],['hook','hammer'],['launch']],calls:['zbir','bomba']},
  grab:wanted('osil',{title:'ŁYSY GRAB',sub:'Pobiera myto za oddychanie',hp:330,poise:60,phases:[['combo','leap']]}),
  brzytwaA:wanted('noz',{title:'BRZYTWA',sub:'Siostry nie biorą jeńców',hp:240,poise:40,col:'#ff7ab8',phases:[['fan','combo']],plans:[['drop'],['jab1','back']]}),
  brzytwaB:wanted('noz',{title:'ŻYLETKA',sub:'Siostry nie biorą jeńców',hp:240,poise:40,col:'#c07bff',phases:[['blink','combo']],plans:[['sweep','flash'],['jab1','jab2','spin']]}),
  palacz:wanted('bomba',{title:'PALACZ',sub:'Dorzuca do pieca',hp:430,poise:62,size:1.25,phases:[['rain','rush'],['rain','fire','rush']],plans:[['hammer']],arms:'hammer'}),
  zuzel:wanted('osil',{title:'ŻUŻEL',sub:'Wystygł tylko z wierzchu',hp:520,poise:86,col:'#ff6a24',phases:[['fire','leap','combo'],['beam','fire','leap']]}),
  dzwonnik:wanted('elita',{title:'DZWONNIK',sub:'Budzi lawiny',hp:470,poise:74,size:1.3,arms:'hammer',phases:[['leap','combo'],['leap','rush','leap','combo']],plans:[['hammer'],['axe']]}),
  duch:wanted('ninja',{title:'DUCH Z NEONU',sub:'Widziany tylko nocą',hp:400,poise:56,col:'#43dcf0',phases:[['blink','clones'],['clones','blink','fan']],calls:['cien','cien']}),
  zbieracz:wanted('elita',{title:'KOLEKCJONER',sub:'Kupuje szarfy. Zdjęte.',hp:480,poise:70,col:'#c9a0dc',hat:'straw',arms:'katana',phases:[['fan','blink','combo'],['fan','rush','blink','combo']],plans:[['katana'],['katana','back']]}),
  odbicie:wanted('elita',{title:'ODBICIE',sub:'Zna wszystko, co umiesz',hp:620,poise:80,speed:1.05,size:1,col:'#c4102f',hat:'scarf',phases:[['combo','stance','leap'],['blink','combo','stance','rush','leap']],plans:[['jab1','jab2','spin'],['jab1','knee','upper'],['sweep','flash'],['drop']]}),
  bezimienny:wanted('elita',{title:'BEZIMIENNY',sub:'Zlecenie bez końca',hp:540,poise:80,size:1.15,arms:'katana',phases:[['combo','leap','fan'],['blink','rush','stance','combo','fire']],plans:[['katana','back'],['jab1','knee','upper']]})
 })
 for(const k of ['jodla','rdza'])foes[k+'A']={...foes[k],boss:false,ally:true,hp:9999,poise:0,dmg:.9}
 // id, name, place, x, foes, pay, relic, what the board says, when it is posted
 const done=(w,...k)=>k.every(q=>w.f[q])
 const jobs=[
  ['grab','Łysy Grab','wzgorze',2300,['grab'],60,'','Blokuje drogę na wzgórze i każe płacić za widoki.',()=>true],
  ['siostry','Siostry Brzytwa','dachy',2250,['brzytwaA','brzytwaB'],95,'pazur','Dwie. Jedna rozmawia, druga już stoi za tobą.',w=>done(w,'dachy.3')],
  ['palacz','Palacz','ekspres',4700,['palacz'],95,'','Pociąg jeździ sam. Palacz został i nikt nie wie po co.',w=>done(w,'ekspres.4')],
  ['zuzel','Żużel','huta',7800,['zuzel'],105,'','Wyszedł z pieca. Na własnych nogach.',w=>done(w,'huta.3')],
  ['duch','Duch z neonu','dachy',4500,['duch'],110,'','Pojawia się wyłącznie w nocy. Prześpij się przy latarni.',w=>done(w,'dachy.3','job.siostry'),1],
  ['dzwonnik','Dzwonnik','przelecz',5400,['dzwonnik'],115,'','Dzwoni, żeby zeszła lawina. Potem przeszukuje sanie.',w=>done(w,'przelecz.2')],
  ['zbieracz','Kolekcjoner','miasto',2150,['zbieracz'],130,'sakwa','Skupuje czerwone szarfy. Woli takie, które ktoś jeszcze nosi.',w=>Object.keys(w.f).filter(k=>k.startsWith('job.')).length>2],
  ['odbicie','Odbicie','wzgorze',1900,['odbicie'],160,'kiel','Ktoś w czerwonej szarfie bije ludzi na wzgórzu. Świadkowie mówią, że to ty.',w=>Object.keys(w.f).filter(k=>k.startsWith('job.')).length>4]
 ].map(([id,name,at,x,kinds,pay,relic,text,when,night])=>({id,name,at,x,kinds,pay,relic,text,when,night:!!night}))
 const endless={id:'bez',name:'Bezimienny',x:0,kinds:['bezimienny'],relic:'',text:'Bez nazwiska, bez końca. Każdy następny jest twardszy i lepiej płatny.'}
 const haunts=[['wzgorze',2300,'prolog'],['dachy',2250,'dachy.3'],['ekspres',4700,'ekspres.4'],['huta',7800,'huta.3'],['przelecz',5400,'przelecz.2'],['las',5400,'las.2'],['port',5600,'port.2']]
 function job(w){
  if(!w.job)return null
  if(w.job!=='bez')return jobs.find(j=>j.id===w.job)
  const n=w.f.bez||0,open=haunts.filter(h=>w.f[h[2]]),[at,x]=open[n%open.length]
  return {...endless,at,x,pay:90+n*15,rank:n}
 }
 const board=w=>{const open=jobs.filter(j=>!w.f['job.'+j.id]&&j.when(w)).slice(0,3);return open.length||jobs.some(j=>!w.f['job.'+j.id])?open:[{...endless,pay:90+(w.f.bez||0)*15}]}

 // ---- Companion: someone you spared, or someone who chose to come.
 const mates={druh:['Wrona',w=>w.f['przelecz.2']],katA:['Kat',w=>w.f.kat==='dar'],sokolA:['Sokolica',w=>w.f.sokol==='dar'],maszA:['Maszynista',w=>w.f.masz==='dar'],kowalA:['Kowal',w=>w.f.kowal==='dar'],jodlaA:['Jodła',w=>w.f.jodla==='dar'],rdzaA:['Kapitan Rdza',w=>w.f.rdza==='dar']}
 const barks={
  druh:{'':['Idę dwa kroki za tobą. Trzeci należy do nawyku.','Cisza. Lubię ją dopiero od niedawna.'],wzgorze:['Tu stało też moje dojo.'],las:['Do tego lasu mistrz zabraniał nam wchodzić.'],przelecz:['Dziesięć lat patrzyłem na ten śnieg. Dalej nic nie powiedział.']},
  katA:{'':['Drzwi. Dobre drzwi. Dąb.','Nie musisz mówić ludziom, że jestem z tobą. Widać mnie.'],wzgorze:['Trzecia belka od lewej. Moja.'],miasto:['Dzieci już nie uciekają. Jedno uciekło, ale za piłką.']},
  sokolA:{'':['Wolno. Ale z charakterem.','Kto ostatni przy latarni, ten niesie monety.'],dachy:['Moje dachy. Nie depcz dachówek.'],port:['Nie lubię wody. Nie ma po czym biegać.']},
  maszA:{'':['Jesteśmy przed czasem. Możemy iść wolniej.','Trzy minuty zapasu. Pięknie.'],ekspres:['Słyszysz? Zdrowy stukot.']},
  kowalA:{'':['Stal mruczy. Zadowolona.','Wolniej. Mam krótkie nogi i ciężkie sumienie.'],huta:['Stygnie. Niech stygnie.'],las:['Bambus. Nie wykujesz z niego nic i on o tym wie.']},
  jodlaA:{'':['Oddychaj. Potem uderz. Nigdy odwrotnie.','Dwadzieścia lat nie szłam z nikim w tę samą stronę.'],las:['Dzwonki pamiętają kolejność. Ludzie rzadko.']},
  rdzaA:{'':['Na lądzie wszystko stoi. Podejrzane.','Jak coś jest za ciężkie, to rzuć tym w kogoś.'],port:['Ahoj, moje bagno!']}
 }

 // ---- People on the road. Each story happens once; some remember what you did.
 const road=[
  ['kurier1',w=>w.trips>4],['kurier3',w=>w.f.kurier===2&&w.trips>(w.f.kurierAt||0)+4],['dzieci1',w=>data.clues(w)>0,['wzgorze','miasto']],['tomek1',w=>w.trips>7,['wzgorze','miasto','dachy']],
  ['kubek1',w=>w.coins>=15,['miasto','port']],['list1',w=>!!w.f.sokol&&w.trips>9],['muzyk1',w=>w.trips>6],['kot5',w=>w.f.kot===2,['miasto','dachy']],['grob1',w=>data.clues(w)>1,['wzgorze','las','przelecz']]
 ]
 const verdict=k=>['ask',['Daruj',k+'dar'],['Weź jej siłę',k+'gniew']]
 Object.assign(story.lines,{
  // Las
  c7start:[['opis','Bambusowy las za wzgórzem. Mistrz mówił, że nie ma tu nic. Mówił to za często.']],
  c7mid:[['opis','Między pniami wiszą drewniane tabliczki. Na każdej imię i rok. Najstarsza ma ponad pół wieku.']],
  c7boss:[['jodla','Czerwona szarfa. Znowu przysłał kogoś, kto nie wie, po co przyszedł.'],['ja','Nikt mnie nie przysłał.'],['jodla','To gorzej. Stań prosto. Uderzysz, kiedy ja się ruszę, nie kiedy ty masz ochotę.']],
  c7half:[['jodla','Szybko. Teraz spróbuj wolno. To trudniejsze.']],
  c7end:[['jodla','Dobrze. Usiądź. Należy ci się pierwsze dojo, nie ostatnie.'],['ja','Są ich trzy?'],['jodla','Cztery. Najstarsze spaliło się, gdy wasz mistrz miał dziewięć lat. Podpalił je jego ojciec. Z tego samego powodu.'],
   ['ja','On był… uczniem.'],['jodla','Był synem. Matka kazała wtedy wygrawerować ojcu medal: „Nie hartuj go za mocno”. Mistrz nosił go całe życie, a potem przegrał. Myślę, że celowo.'],
   ['opis','TROP: ktoś w tym łańcuchu był pierwszy. Ktoś może być ostatni.'],['set','prawda',1],['ask',['Chodź z nami','jodladar'],['Zostań i pilnuj imion','jodlazos']]],
  jodladar:[['set','jodla','dar'],['jodla','Dwadzieścia lat czekałam, aż ktoś zapyta, a nie rozkaże.'],['relic','korzen']],
  jodlazos:[['set','jodla','las'],['jodla','Ktoś musi. Weź to. Rośnie na wszystkim, nawet na popiele.'],['relic','korzen']],
  jodlaN:[['jodla','Ładny dach. Poprzednie miały ładniejsze. Ten jest pierwszy, który ktoś postawił po namyśle.'],['heal']],
  jodlaL:[['jodla','Dopisałam dziś imię na tabliczce. Twoje. Bez roku. Niech zostanie bez roku.'],['heal']],
  mem6:[['opis','„Dzień 160. Znalazłem las. Znalazłem też imiona. Moje już tu wisiało, zanim uciekłem.” W.'],['hp',25]],
  kamien:[['opis','Kamień z napisem: „Trzy dzwonki pamiętają dzień. Najpierw zadzwoń temu, który widzi słońce pierwszy. Potem temu, który widzi je ostatni. Środkowy dzwoni, gdy wszyscy śpią”. Słońce wschodzi tu z prawej.']],
  dzwon0:[['opis','Dzwonki milkną. To nie ta kolejność.']],
  dzwon1:[['opis','Ostatni dźwięk nie cichnie. Z pnia obok wypada mały, zimny dzwonek.'],['relic','dzwonek'],['xp',60]],
  // Port
  c8start:[['opis','Port mgieł. Skrzynie bez nadawcy, statki bez nazwy, pytania bez sensu.']],
  c8mid:[['zbir','Kapitan mówiła: żadnych szarf na pokładzie!'],['ja','To zawiążę na czole.']],
  c8boss:[['rdza','Ty jesteś ta przesyłka, która sama chodzi?'],['ja','Szukam ładunku z huty.'],['rdza','Wszyscy szukają. Najpierw zmieść się w drzwiach, kiedy ja w nich stoję.']],
  c8half:[['rdza','Dobra! Dawno nikt mnie nie obudził! CAŁA BURTA, OGNIA!']],
  c8end:[['rdza','Pas. Kotwica w dół. Otwieraj skrzynię, zasłużona.'],['opis','W środku leżą maski. Czternaście takich samych. Każda owinięta w czerwony materiał.'],['ja','Czternaście… Po co mu czternaście?'],
   ['rdza','Nie jemu. Zamówienie stare jak ta łajba. Jedna na każdego ucznia, który się uda. Mówił: „Kiedyś któryś ją założy”.'],['opis','TROP: maska nigdy nie miała należeć do jednego człowieka.'],['set','maski',1],verdict('rdza')],
  rdzadar:[['set','rdza','dar'],['ja','Zatop je. Wszystkie.'],['rdza','Najdroższy ładunek mojego życia. PLUSK. Ha! Lekko się zrobiło.'],['relic','kastet']],
  rdzagniew:[['set','rdza','gniew'],['set','karta',1],['opis','Zostawiasz kapitan na pokładzie i zabierasz jedną maskę. Tylko na dowód. Tak sobie mówisz.'],['relic','maska']],
  rdzaN:[['rdza','Skrzynie z jabłkami. Uczciwe. Straszna nuda. Polecam.'],['heal']],
  bruno1:[['latarnik','Mgła przyszła w noc pożaru i nie chce odejść. Trzy boje zgasły, a moja córka pływa nocą.'],['ask',['Zapalę boje','bruno1y'],['Może później','cisza']]],
  bruno1y:[['set','boje',1],['latarnik','Wiszą wysoko, na dźwigach i masztach. Wystarczy iskra i trochę uporu.']],
  bruno2:[['latarnik','Jeszcze nie wszystkie. Szukaj wysoko. Ja popatrzę w mgłę.'],['heal']],
  bruno3:[['latarnik','Widać! Słyszysz ten gwizdek? To ona. Trzy krótkie. Tak się wita.'],['set','boje',2],['hp',30],['xp',70],['latarnik','Powiem ci coś. Wasz mistrz stał tu w noc pożaru. Bilet miał w obie strony.'],['coins',80]],
  bruno4:[['latarnik','Trzy krótkie co noc. Śpię jak dziecko.'],['heal']],
  boja:[['opis','Płomień łapie. Mgła cofa się o krok.']],
  // Jobs
  j_grab:[['lotr','Myto. Trzydzieści za wejście, trzydzieści za zejście.'],['ja','A za wylot?']],j_grab2:[['opis','Łysy Grab liczy gwiazdy. Wychodzi mu więcej niż zwykle.']],
  j_siostry:[['lotr','Moja siostra cię lubi.'],['lotr','Moja siostra kłamie.']],j_siostry2:[['opis','Jedna pomaga wstać drugiej. Odchodzą, kłócąc się, czyja to była wina.']],
  j_palacz:[['lotr','Bilety, węgiel, wszystko jedno. Wszystko się pali.']],j_palacz2:[['opis','Palacz siada na podkładzie. Pierwszy raz od lat jest mu chłodno.']],
  j_zuzel:[['lotr','Kowal mnie wyrzucił. Za twardy byłem.'],['ja','Zaraz sprawdzimy.']],j_zuzel2:[['opis','Pęka z trzaskiem, a w środku jest zwykły, zmęczony człowiek.']],
  j_duch:[['lotr','R A M E N. Czytaj powoli. To twoje ostatnie słowo.']],j_duch2:[['opis','Neon gaśnie i zapala się jeszcze raz. Tym razem po prostu świeci.']],
  j_dzwonnik:[['lotr','Słyszysz? Góra bierze oddech.']],j_dzwonnik2:[['opis','Dzwon stacza się w dolinę. Góra wydycha. Nic nie spada.']],
  j_zbieracz:[['lotr','Piękny splot. Mam czternaście takich. Każdy właściciel mówił, że nie odda.'],['ja','Ja nie mówię.']],j_zbieracz2:[['opis','W jego walizce leżą szarfy. Każda ma wyszyte imię. Zawieziesz je do lasu, kiedyś.']],
  j_odbicie:[['opis','Stoi tam, gdzie kiedyś były drzwi. Ta sama szarfa. Ta sama postawa. Nawet lewa stopa.'],['ja','Kim jesteś?'],['lotr','Tobą, gdyby nikt nie zadał ci pytania.']],j_odbicie2:[['opis','Rozwiewa się jak dym. Zostaje tylko kieł na rzemieniu. Taki sam gubi się w dzieciństwie.']],
  j_bez:[['lotr','Nie mam imienia. Ty też nie będziesz.']],j_bez2:[['opis','Następne ogłoszenie już wisi na tablicy.']],
  // Road
  kurier1:[['kurier','Stój, ja tylko… usiądę. Napadli mnie. Paczka cała, nogi mniej.'],['ask',['Daj 20 monet na lekarza','kurier2'],['Życz zdrowia','kurier0']]],
  kurier2:[['pay',20,'kurier',2],['stamp','kurierAt'],['kurier','Oddam! Kurier zawsze wraca. To jedyna reguła.']],kurier0:[['kurier','Jasne. Zdrowie. Zapiszę sobie.']],
  kurier3:[['kurier','Mówiłem, że wracam! Proszę: dług, odsetki i coś, co wypadło z bardzo ważnej paczki.'],['set','kurier',3],['coins',75],['set','karta',1]],
  dzieci1:[['dzieci','Bawimy się w ciebie i w Cesarza! Nikt nie chce być Cesarzem.'],['ask',['Ja będę Cesarzem','dzieci2'],['Pokażę wam cios','dzieci3']]],
  dzieci2:[['opis','Przegrywasz z sześciolatką. Uczciwie. Leżysz w trawie i przez chwilę nikt niczego od ciebie nie chce.'],['hp',10]],dzieci3:[['dzieci','Jeszcze raz! Wolniej! A teraz szybciej!'],['xp',45]],
  tomek1:[['skruszony','Nie bij. Rzuciłem to. Prawie. Szef nie wie. Ja też nie jestem pewien.'],['ask',['Daj mu 30 monet na start','tomek2'],['Idź na wzgórze, tam budują','tomek3'],['Zejdź mi z drogi','tomek0']]],
  tomek2:[['pay',30,'tomek',1],['skruszony','Otworzę budkę. Z czymś. Z zupą! Umiem zupę.']],tomek3:[['set','tomek',2],['skruszony','Na wzgórze? Do… tamtych? Przyjmą mnie?'],['ja','Przyjęli gorszych.']],tomek0:[['skruszony','Jasne. Schodzę. Zawsze schodzę.']],
  tomekN:[['skruszony','Noszę deski. Dziś upuściłem tylko jedną. Na stopę. Swoją!'],['heal']],tomekZ:[['skruszony','Zupa! Pierwsza dla ciebie. Druga też, bo nikt nie przyszedł.'],['heal']],
  kubek1:[['szuler','Trzy kubki, jedna kulka, piętnaście monet. Gdzie jest kulka?'],['ask',['Pod lewym','kubek0'],['Pod prawym','kubek0'],['W twoim rękawie','kubek2']]],kubek0:[['take',15],['szuler','Ojej. Pusto. Życie.']],
  kubek2:[['szuler','…Ciszej. Dobrze. Masz. I nigdy się nie widzieliśmy.'],['coins',50]],
  list1:[['opis','Ktoś wsunął ci kartkę pod szarfę. Nie widać nikogo. „Lewa stopa dalej zostaje. Popraw, zanim dojdziesz.”'],['ja','To „r” z ogonkiem.'],['xp',40]],
  muzyk1:[['muzyk','Pieśń za dziesięć monet. Smutna albo prawdziwa?'],['ask',['Zapłać 10','muzyk2'],['Nie dzisiaj','cisza']]],
  muzyk2:[['pay',10,'muzyk',1],['muzyk','„Był las, co znał imiona, i dom, co cztery razy spłonął. Kto pierwszy zamknął drzwi? Zapytaj tej, co liczy pnie.”'],['heal'],['opis','Ścieżka do lasu zaczyna się na wzgórzu.']],
  kot5:[['opis','Pierożek idzie przodem, ogląda się i znowu idzie. Prowadzi cię za beczki. Tam, pod szmatą, brzęczy.'],['coins',60],['hana','Pierożek! Oddaj pa… a, to ty. To w porządku.']],
  grob1:[['opis','Przy drodze stoi kopczyk bez napisu. Ktoś tu kiedyś układał kwiaty. Dawno.'],['ask',['Zostań chwilę i posprzątaj','grob2'],['Idź dalej','cisza']]],grob2:[['opis','Wyrywasz chwasty. Pod mchem jest napis: „Tu pochowano pierwszą maskę”. Ktoś już raz próbował.'],['hp',20]],
  // The chain can end here
  miko4:[['miko','Tata mówi, że wie, czyj to medal. Że ten pan, zanim przegrał, trzy razy poprosił, żeby go NIE oddawać.'],['ja','A ty co myślisz?'],['miko','Że jak ktoś tak prosi, to chce odwrotnie. Zanieś mu go.'],['set','medal',3]],
  lancuch:[['ja','Mam coś twojego.'],['opis','Kładziesz medal na jego dłoni. Czyta napis tak, jakby widział go pierwszy raz.'],['mistrz','…To pisała matka. Ojciec nigdy go nie nosił.'],['ja','Ty też nie. Tylko trzymałeś.'],['mistrz','Miałem dziewięć lat. Stałem przed drzwiami i liczyłem, ile deska pali się do końca.'],['ja','Wiem. Możesz już przestać liczyć.'],['do','lancuch2']],
  lancuch2:[['opis','Wiosną uczniowie wieszają w lesie czternaście szarf. Każda ma imię. Pod spodem nikt nie dopisuje roku.'],['opis','Nowe dojo nie ma zamka. Miko pyta, czy to nie niebezpieczne. „Trochę”, mówi stary człowiek. „I dobrze.”'],['end','lancuch']]
 })
 story.lines.c6end.at(-1).push(['Oddaj mu medal ojca','lancuch',w=>w.f.prawda&&w.f.medal===3])
 for(const [k,id] of [['sokolN','pioro'],['maszN','zegarek'],['kowalN','owijki']])story.lines[k].push(['relic',id])
 story.endings.lancuch=['Zerwany łańcuch','Ktoś musiał być ostatni.']

 // ---- Regions
 const flat=(x,w,y=600,h=230)=>[x,y,w,h,S],ledge=(x,y,w=200)=>[x,y,w,16,O],crates=(...xs)=>xs.map(([x,y=600])=>[x,y-44,44,44,B])
 const z=(at,l,r,waves,more={})=>({at,l,r,waves,...more})
 const regions=[
  {name:'Bambusowy las',id:'las',theme:3,sky:'grove',w:6500,solids:[flat(-400,2500),flat(2240,500,560),flat(2880,420,520),flat(3440,3500),ledge(700,440),ledge(1150,340,180),ledge(2380,410,200),ledge(3560,440),ledge(3900,330,180),ledge(5150,440,170),ledge(5850,440,170),...crates([1700],[1744],[2600,560],[4250])],
   say:'c7start',lamp:240,foes:['ninja','luk','noz'],exits:[{x:0,to:'wzgorze',tx:2430}],
   things:[{id:'m6',k:'shrine',x:3990,y:330,talk:()=>'mem6'},{id:'s6',k:'chest',x:1240,y:340},{id:'kamien',k:'stone',x:2000,talk:()=>'kamien'},{id:'dz1',k:'bell',n:1,x:2300,y:560,when:w=>!w.f.dzwonki},{id:'dz2',k:'bell',n:2,x:2480,y:410,when:w=>!w.f.dzwonki},{id:'dz3',k:'bell',n:3,x:3100,y:520,when:w=>!w.f.dzwonki},
    {id:'jodlaL',k:'npc',look:'jodla',x:5300,when:w=>w.f.jodla==='las',talk:()=>'jodlaL'}],
   zones:[z(420,200,1650,[['noz','luk'],['ninja','ninja'],['ninja','luk','luk']],{hz:{k:'spear',every:210,dmg:16}}),z(3700,3480,4750,[['elita','ninja'],['tarcza','luk','ninja'],['elita','elita']],{say:'c7mid',hz:{k:'spear',every:190,dmg:16}}),
    z(5250,4950,6300,[['jodla']],{boss:'c7boss',half:'c7half',after:'c7end',tip:'wait'})]},
  {name:'Port mgieł',id:'port',theme:4,sky:'harbor',w:6800,solids:[flat(-400,2200),[1860,570,150,22,S,[70,0,260]],flat(2130,900),flat(3160,1300,560),[4540,580,150,22,S,[60,0,240]],flat(4820,2400),ledge(620,440),ledge(980,330,180),ledge(2400,440),ledge(2750,320,190),ledge(3500,400),ledge(3950,290,180),ledge(5250,440,180),ledge(6150,440,180),...crates([1400],[1444],[1422,556],[2250],[3300,560],[3344,560],[4300,560])],
   say:'c8start',lamp:240,foes:['zbir','bomba','noz','osil'],exits:[{x:0,to:'miasto',tx:4330}],
   things:[{id:'bruno',k:'npc',look:'latarnik',x:430,talk:w=>w.f.boje===2?'bruno4':w.f.boje?[1,2,3].every(i=>w.f['b'+i])?'bruno3':'bruno2':'bruno1'},{id:'b1',k:'beacon',x:1070,y:330,when:w=>w.f.boje,talk:()=>'boja'},{id:'b2',k:'beacon',x:2840,y:320,when:w=>w.f.boje,talk:()=>'boja'},{id:'b3',k:'beacon',x:4040,y:290,when:w=>w.f.boje,talk:()=>'boja'},
    {id:'s7',k:'chest',x:3600,y:400},{id:'rdzaN',k:'npc',look:'rdza',x:5100,when:w=>w.f.rdza==='dar',talk:()=>'rdzaN'}],
   zones:[z(620,480,1750,[['zbir','noz','zbir'],['bomba','tarcza'],['osil','noz','noz']],{hz:{k:'crate',every:230,dmg:16}}),z(3400,3180,4430,[['bomba','bomba','zbir'],['elita','noz'],['osil','bomba','zbir']],{say:'c8mid',hz:{k:'crate',every:200,dmg:16}}),
    z(5300,4900,6500,[['rdza']],{boss:'c8boss',half:'c8half',after:'c8end'})]}
 ]
 for(const c of regions){
  arenas.maps.push({name:c.name,theme:c.theme,sky:c.sky,w:c.w,level:9,spawn:[[150,590],[230,590],[90,590],[290,590]],solids:c.solids})
  data.spots[c.id]=arenas.maps.length-1;places[c.id]=c
 }
 places.wzgorze.things.push({id:'sciezka',k:'door',look:'gate',x:2430,label:'Ścieżka: bambusowy las',to:'las',tx:130,when:w=>w.f.prolog},{id:'jodlaN',k:'npc',look:'jodla',x:1380,when:w=>w.f.jodla==='dar'&&!w.f['twierdza.3'],talk:()=>'jodlaN'},{id:'tomekN',k:'npc',look:'skruszony',x:2020,when:w=>w.f.tomek===2,talk:()=>'tomekN'})
 places.miasto.things.push({id:'tablica',k:'board',x:560,talk:()=>'cisza'},{id:'zejscie',k:'door',x:4330,label:'Zejście: port mgieł',to:'port',tx:130},{id:'tomekZ',k:'npc',look:'skruszony',x:1760,when:w=>w.f.tomek===1,talk:()=>'tomekZ'})
 for(const [place,id] of [['miasto','miko'],['wzgorze','miko2']]){
  const q=places[place].things.find(t=>t.id===id),talk=q.talk,when=q.when
  q.when=w=>when(w.f.medal===3?{...w,f:{...w.f,medal:2}}:w);q.talk=w=>w.f.medal===2&&w.f.prawda?'miko4':talk(w.f.medal===3?{...w,f:{...w.f,medal:2}}:w)
 }
 Object.assign(story.tips,{wait:'Gdy czeka z uniesioną dłonią, nie bij. Kto uderzy, ten obrywa.'})
 const side=story.side
 story.side=w=>{
  const n=Object.keys(w.f).filter(k=>k.startsWith('job.')).length,j=job(w)
  return [...side(w.f.medal===3?{...w,f:{...w.f,medal:2}}:w),
   [w.f.prolog,w.f['las.2'],'Dojo sprzed dwudziestu lat','Ścieżka na wzgórzu prowadzi do bambusowego lasu'],[w.f['seen.miasto'],w.f['port.2'],'Ładunek z huty','Zejście do portu jest na końcu Dolnego Miasta'],
   [w.f.boje,w.f.boje===2,'Trzy boje','Zapalone: '+[1,2,3].filter(i=>w.f['b'+i]).length+' z 3. Szukaj wysoko w porcie'],[w.f.prawda&&w.f.medal>1,w.f.medal===3,'Medal ojca','Porozmawiaj z Mikiem'],
   [w.f['seen.miasto'],n>=jobs.length&&!j,'Zlecenia '+n+'/'+jobs.length,j?j.name+': '+places[j.at].name+(j.night?', tylko nocą':''):'Tablica stoi na początku Dolnego Miasta']
  ].map(q=>Array.isArray(q)?q[0]&&{done:!!q[1],title:q[2],text:q[3]}:q).filter(Boolean)
 }
 const traces=story.traces
 story.traces=w=>[...traces(w),...w.f.prawda?['Pierwsze dojo spalił ojciec mistrza. Medal był od matki.']:[],...w.f.maski?['Czternaście masek. Jedna na każdego ucznia, który się „uda”.']:[]]
 return {relics,jobs,job,board,mates,barks,road}
})()
if(typeof module!=='undefined')module.exports=SagaMore
