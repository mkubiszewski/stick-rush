'use strict'
// Chapter 5. Everything here stands at an angle: g.lean is -1 (left side low) to 1 (right side low).
// The picture turns with it (ch5-view.js), bodies and round things feel it as a push.
{
const dream=typeof Dream!=='undefined'?Dream:require('./dream.js')
const base=(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes
const {abs,sign,min,max}=Math
const FLOOR=600
// The town comes to its new angle slowly. Whoever guards or sits stays where he is.
function tilt(t,to,k=.02,pull=.3){
 const g=t.g;g.lean??=to;g.lean+=t.clamp(to-g.lean,-k,k);t.wind(g.lean*pull)
 for(const p of t.foes)if(p.ground>=0&&!p.guard&&!p.boss)p.vx+=g.lean*pull*.6
}
// ---- Round things. v is their speed, r half their height.
const SORT=[{r:22,dmg:5},{r:27,dmg:4},{r:14,dmg:2}]
function roller(t,x,n,v,o={}){return t.put('toczy',x,o.y??FLOOR,{n,v,r:SORT[n].r,a:0,silk:1,keep:1,high:SORT[n].r,w:SORT[n].r*2,h:SORT[n].r*2,small:1,hit:[],...o})}
function roll(t,goose){
 const lean=t.g.lean||0
 for(const q of [...t.props('toczy')]){
  if(q.flee)q.v=min(4,q.v+.12);else if(!q.wait)q.v=t.clamp(q.v+lean*.09,-6.4,abs(q.v)>7?12:6.4)
  // Nothing on wheels or without them goes past her.
  if(goose&&!q.flee&&q.x>goose.x&&q.x-goose.x<105+(q.gap||0)&&q.v<0){q.v=0;q.wait=(q.wait||0)+1;if(q.wait===1&&!q.gap){t.emit('goose',goose.x,560);goose.st='honk';goose.until=t.time+50}if(q.wait>56+(q.gap?90-q.gap*.12:0)){q.wait=0;q.flee=1;q.v=1}}
  q.x+=q.v;q.a+=q.v/q.r
  if(abs(q.v)>3&&t.time%22===q.id%22)t.emit('wheel',q.x,q.y)
  if(q.hop){q.hop--;q.y=FLOOR-Math.sin(q.hop/16*Math.PI)*34}
  if(q.cool)q.cool--
  if(q.x<30||q.x>t.g.r+500||q.gone){t.take(q);continue}
  if(q.tug===t.s.tick){const p=t.all.sort((a,b)=>abs(a.x-q.x)-abs(b.x-q.x))[0];strike(t,q,sign(q.x-p.x)||1,13)}
  for(const p of t.all){
   const d=q.x-p.x,top=q.y-q.r*2
   if(!q.cool&&abs(d)<104+q.r&&d*p.f>-10&&t.now('swing',e=>e.a===p.id&&e.k!=='throw')){strike(t,q,p.f,11);continue}
   if(abs(d)>q.r+11||q.cool)continue
   if(p.vy>1&&p.y<top+20&&p.y>top-16){p.vy=-13.5;p.ground=-1;p.jumps=1;q.cool=12;t.emit('spring',p.x,p.y);continue}
   if(p.y<top+12||p.inv||p.held>=0||abs(q.v)<2)continue
   if(p.guard){q.v*=-.6;q.cool=20;t.emit('block',q.x,q.y-20,{a:p.id});continue}
   t.hurt(p,{dmg:p.hp>60?SORT[q.n].dmg:0,kx:sign(q.v)*4,ky:-7,stun:16});p.inv=max(p.inv,50);q.cool=20;q.v*=.5
  }
  for(const p of t.s.players)if(p.team===1&&!p.dead&&!p.inv&&abs(p.x-q.x)<q.r+18&&p.y>q.y-60&&abs(q.v)>3.5&&!q.hit.includes(p.id)){q.hit.push(p.id);t.hurt(p,{dmg:q.sent?34:14,kx:sign(q.v)*12,ky:-9,stun:36,kd:1});t.shake(4)}
 }
}
function strike(t,q,d,v){q.v=d*v;q.cool=16;q.sent=1;q.flee=q.wait=0;q.hop=16;q.hit=[];t.emit('stamp',q.x,q.y-20);t.emit('spark',q.x,q.y-20)}
// A second player who dozed off is carried up by whoever lives there.
function together(t,b){
 const a=t.all,back=a.reduce((x,p)=>p.x<x.x?p:x,a[0]||{x:0}),lead=max(...a.map(p=>p.x))
 b.far=lead-back.x>760?(b.far||0)+1:0;if(b.far<150)return
 b.far=0;back.x=lead-60;back.y=520;back.vx=back.vy=0;back.ground=-1;back.inv=60;t.emit('spring',back.x,540)
}
const crowd=(t,list,o={})=>list.map(([k,x,f,pose],i)=>{const p=t.npc(k,x,undefined,{tag:'tlum',f:f||1,pose:pose||'',...o});p.ph=i*9;return p})

// ---- The long table on a barrel.
const TX=3560,TL=300,TY=528
const deckY=(b,x)=>TY+(x-TX)*Math.tan(b.a)
function seesaw(t,b){
 let load=0
 for(const p of t.all){
  let q=t.floor(b.feet[p.id]);if(!q){q=t.solid(p.x-40,TY,80,12,1,{look:'none',off:1});b.feet[p.id]=q.id}
  const on=abs(p.x-TX)<TL,y=deckY(b,p.x)
  if(on&&!q.off&&p.ground>=0&&p.y<FLOOR-6)load+=(p.x-TX)/TL
  // Its low end is one step high.
  if(on&&p.ground>=0&&p.y>y&&p.y-y<34&&p.vx*(TX-p.x)>0){p.y=y;p.vy=0}
  if(on){t.move(q,q.x,q.off?q.y:y);q.y=y;q.x=p.x-40+p.vx;q.off=0;if(q.last>40)q.dy=0;q.last=0}else{q.off=1;q.last=99}
  if(on&&t.now('land',e=>e.a===p.id)&&p.y<FLOOR-6)b.va+=(p.x-TX)/TL*.012
 }
 // Left alone it lies the way the town lies.
 b.va+=((load?load*.27:-.2)-b.a)*.006;b.va*=.9;b.a=t.clamp(b.a+b.va,-.2,.2)
}

// ---- The bath on its way down
const riders=(t,q)=>t.s.players.filter(p=>!p.dead&&p.on)
function ride(t,b){
 const q=t.floor(b.tub),was=q.x
 b.v+=t.clamp(b.want-b.v,-.35,.14);t.move(q,q.x+b.v,548+b.fly);q.y=548+b.fly
 for(const p of t.s.players){
  if(p.dead||p.part)continue
  const over=p.x>q.x-10&&p.x<q.x+q.w+10,far=abs(p.x-q.x-q.w/2)
  if(p.ground===500+q.id)p.on=1
  else if(p.ground>=0||far>380)p.on=0
  // Whoever jumps in here keeps going with it, and whoever stands in its way is taken along.
  if(p.on&&p.ground<0&&!p.held)p.x+=q.x-was
  else if(p.on&&p.held<0&&p.ground<0)p.x+=q.x-was
  if(!p.on&&over&&p.ground>=0&&p.y>q.y&&(!p.npc||p.tag==='pasazer')){p.y=q.y-2;p.vy=0;p.ground=-1;p.x=t.clamp(p.x,q.x+30,q.x+q.w-30);p.on=1;t.emit('stamp',p.x,p.y)}
  if(!p.on&&!p.npc&&p.ground>=0)p.vx+=.32
  if(p.team===1&&far>620)t.gone(p)
 }
 return q
}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch5',name:'Przechył',first:'sen2',tune:'lean',
 people:{cien:['Cień','#5f7088','cap'],
  mieszczka:['Mieszczka','#b98a9a','bun'],mieszczanin:['Mieszczanin','#8f9a6e','cap'],gospodyni:['Gospodyni','#c9995f','bun',1.08],
  lewy:['Brat z dołu','#7f94a8','beard',.96],prawy:['Brat z góry','#a88a6a','beard',.96],wannowy:['Pan w wannie','#d9b59a','',1],
  pianista:['Pianista','#5c5a70','cap'],optyk:['Optyk','#9ab0a4','straw',.98],spioch:['Sąsiad w piżamie','#a9b7c9','cap',.98]
 },
 foes:{
  klinarz:{...base.zbir,col:'#b0793c',hat:'cap',hp:42},
  podklad:{...base.noz,col:'#8f7a4a',hat:'hood',hp:36},
  cech:{...base.osil,col:'#9a5f3a',hat:'beard',hp:120},
  beczkarz:{hp:66,speed:.6,size:1.12,dmg:.5,col:'#a8553a',hat:'straw',plans:[['jab1']],gap:300},
  inspektor:{hp:260,speed:.8,size:1.04,dmg:.7,col:'#e8ecf4',hat:'helm',boss:true,title:'Inspektor Równia',sub:'porusza się wyłącznie prosto',plans:[['jab1','jab2'],['jab1','knee']],gap:300,poise:70,phases:[['linia','linia','combo'],['pion','linia','linia'],['linia','pion','linia','combo']]}
 },
 moves:{
  // Along one straight line. Where the ground tips, she cannot stop.
  linia(t,p,q,foe,phase){
   const g=t.g
   if(q.age===1){q.lock=1;q.f=p.f;q.hit=[];p.vx=0;t.threat({k:'linia',x:q.f>0?(p.x+g.r)/2:(p.x+g.l)/2,w:q.f>0?g.r-p.x:p.x-g.l,y:p.y-60,h:60,warn:42-phase*4,live:0,f:q.f});t.emit('knock',p.x,p.y-40)}
   const go=42-phase*4;if(q.age<go){p.vx*=.6;p.warn=go-q.age;return}
   p.warn=0;p.f=q.f;const help=(g.lean||0)*q.f,left=q.f>0?g.r-p.x:p.x-g.l
   if(help<-.45&&q.age>go+12){p.vx=-q.f*4;p.pose='flail';if(q.age>go+46){p.pose='';return true}return}
   p.vx=q.f*(help>.45?18:left<150?max(0,(left-70)*.13):14+phase)
   for(const o of t.all)if(!o.inv&&!q.hit.includes(o.id)&&abs(o.x-p.x)<48&&abs(o.y-p.y)<62){q.hit.push(o.id);t.hurt(o,{by:p.id,dmg:13*p.st.melee,kx:q.f*11,ky:-7,stun:26,kind:'fury',x:p.x,big:1,stop:7,pierce:false})}
   if(help>.45&&left<46){slam(t,p,q.f);return true}
   return left<84&&help<=.45||q.age>go+100
  },
  // Up, across, down. Three straight lines.
  pion(t,p,q,foe){
   const g=t.g
   if(q.age===1){q.lock=1;p.warn=26}
   if(q.age<26){p.vx=0;p.warn=26-q.age;return}
   if(q.age<46){p.warn=0;p.vx=0;p.vy=-21;p.ground=-1;return}
   if(q.age===46){q.x=t.clamp(foe.x+foe.vx*10,g.l+70,g.r-70);p.hide=60;t.threat({k:'mark',x:q.x,w:104,y:FLOOR-44,h:44,warn:50,live:5,dmg:16})}
   if(q.age<88){p.x+=(q.x-p.x)*.2;p.y=60;p.vy=0;p.vx=0;p.ground=-1;return}
   if(q.age===88){p.hide=0;p.x=q.x}
   if(p.ground<0&&q.age<130){p.vx=0;p.vy=18;return}
   t.emit('quake',p.x,p.y,{a:p.id});t.shake(6)
   for(const v of [-7,7])t.threat({k:'wave',x:p.x,w:36,y:p.y-34,h:34,warn:1,live:90,vx:v,dmg:9})
   if(abs(g.lean||0)>.45){p.broken=110;p.vx=sign(g.lean)*9;t.emit('tilt',p.x,p.y)}
   return true
  }
 },
 maps:{dream:dream.map,
  a:{sky:'lean',w:4700,solids:[[0,600,4700,44,0],[700,470,170,16,1],[1010,400,150,16,1],[1290,474,150,16,1],[1890,470,160,16,1],[2240,420,180,16,1],[2620,470,150,16,1]],hooks:[[1180,270],[2070,280]]},
  b:{sky:'lean',name:'Dzień Pionu',w:2300,solids:[[0,600,2300,44,0],[430,470,190,16,1],[1690,470,180,16,1]],hooks:[[1240,250]]},
  c:{sky:'lean',name:'W dół',w:8600,solids:[[0,600,5050,44,0],[5470,600,3130,44,0]],hooks:[]},
  d:{sky:'lean',name:'Optyk',w:2500,solids:[[0,600,2500,44,0]],hooks:[]},
  e:{sky:'lean',night:true,name:'Obchód',w:3000,solids:[[0,600,3000,44,0],[1180,470,170,16,1]],hooks:[]},
  f:{sky:'lean',night:true,name:'Plac z dzwonem',w:1500,solids:[[0,600,1500,44,0],[640,455,220,16,1]],hooks:[[750,250]]},
  g:{sky:'lean',name:'Rogatka',w:1900,solids:[[0,600,1900,44,0]],hooks:[]}
 },
 tips:{
  zsuw:'Stoisz, to się zsuwasz. UNIK trzyma w miejscu.',
  odbij:'Co się toczy, można odbić ciosem albo szarfą.',
  stol:'Chodź po stole. Zupa jedzie tam, gdzie niżej.',
  srodek:'Teraz na środek. I niech tam stanie.',
  kosz:'Wrzuć ich do kosza. Im ciężej, tym prościej.',
  wanna:'Skrzynie: skocz. Szyldy: zostań w wannie.',
  miara:'Weź koniec i idź, aż się naciągnie.',
  plac:'Czerwone uchwyty przechylają plac. Ona umie tylko prosto.',
  wybor:'Dzwon albo notes.'
 },
 lines:{
  snil:[['ja','Złapałam go we śnie, a on znowu szedł. Potem nie zdążyłam i… nic się nie stało.','sad']],snil2:[['ja','Nie złapałam go. I… nic złego się nie stało.','sad']],snil0:[['ja','Łapałam go za każdym razem. Czemu wcale nie był zadowolony?','sad']],
  hej:[['mieszczka','Dzień dobry! Z jakiego adresu jesteście?','joy'],['ja','Z samego końca. A wy?','hum'],['mieszczka','Z siedemsetki. I pod kątem sześciu stopni!','proud']],
  hej2:[['mieszczka','W lewo mówimy „z górki”, a w prawo „zaraz przyjdę”.','sly']],
  walizka:[['olek','Postawiłem ją tylko na chwilę! Walizka, stój!','fear']],
  ser:[['mieszczanin','Ser!','fear']],
  beczka:[['mieszczanin','Beczka!','fear']],
  pianino:[['pianista','Przepraszam, gram! Przepraszam!','focus']],
  mapa:[['pipa','Mapa Przechyłu! Sama schodzi z rąk, wystarczy puścić!','sly'],['ja','A czemu wleczesz się pod górę?','ask'],['pipa','Bo pod górę podnoszę ceny!','proud']],
  ges:[['mieszczanin','To jest ta Gęś. Nawet beczki schodzą jej z drogi.','awe']],
  ges2:[['ja','Pamiętasz mnie. I nadal mnie nie lubisz.','resign']],
  klin:[['klinarz','Cech Klinarzy! Dalej niczego się nie prostuje!','anger'],['ja','Przecież ja tylko przechodzę.','hum'],['klinarz','Tak mówił każdy, kto potem coś wyprostował!','anger']],
  klin2:[['beczkarz','Mam czterdzieści takich beczek. I całe wolne popołudnie.','sly']],
  klin3:[['klinarz','Pod każdym domem jest nasz klin! Z czego mamy żyć, z prostej podłogi?!','anger']],
  zapas:[['klinarz','To był nasz zapas na zimę!','fear']],
  kliny:[['ja','Pod domem siedzi klin. Pod klinem mniejszy klin.','hum'],['ja','A pod nim karteczka: „nie ruszać”.','awe']],
  olek:[['olek','Złapałem walizkę na samym dole! Wracam po resztę rzeczy!','proud']],
  jadlo:[['gospodyni','Pod Kątem, zapraszam! Dziś ogórkowa.','joy'],['gospodyni','Podaje się sama — niestety zawsze temu, kto siedzi niżej.','resign']],
  bracia:[['prawy','Od jedenastu lat jem suchy chleb.','resign'],['lewy','Mówiłem ci: zamień się miejscem.','hum'],['prawy','Z zasady się nie zamienię.','proud']],
  dogory:[['prawy','Ciepła! Ona naprawdę jest ciepła!','awe'],['lewy','A mnie teraz brakuje soli.','resign']],
  sol:[['lewy','Dziękuję. Bracie, podaj proszę pieprz.','relief'],['prawy','…Proszę bardzo.','relief']],
  pomylka:[['lewy','Dziękuję, to już moja siódma dzisiaj.','tired']],
  pomylka2:[['prawy','Sól już mam. Od jedenastu lat mam tylko sól.','resign']],
  chlup:[['gospodyni','Nic nie szkodzi. Podłoga też musi czasem zjeść.','hum']],
  srodek:[['rownia','Proszę postawić miskę na środku. I nie oddychać.','focus']],
  zero:[['rownia','Zero stopni! Pierwszy poziom w tym mieście.','awe'],['ja','Zapisuje pani wynik zupy?','ask'],['rownia','Tylko zupa w tym mieście nie kłamie.','focus']],
  sam:[['prawy','Dobrze, przejdę się. Nogi i tak mi zdrętwiały od tej zasady.','tired']],
  bronia:[['bronia','Siedzę od rana i zjechałam już pod trzeci stolik.','tired']],
  deska:[['ja','Na spodzie stołu: „OGÓRKOWA TO KWAŚNA WODA.”','hum'],['ja','Już się kłócą. Czyli się polubili.','joy']],
  swieto:[['mieszczanin','Dzień Pionu! Raz w roku prostujemy wieżę!','joy'],['mieszczka','Na godzinę. Dłużej kręci nam się w głowie.','hum']],
  waga:[['kluska','Ważę osiemdziesiąt jeden kilo. Z Bożeną osiemdziesiąt osiem.','hum'],['kluska','Chętnie posłużę za odważnik.','proud']],
  cech:[['cech','Precz od kosza! Pod tą wieżą siedzą cztery metry klina!','anger']],
  kosz1:[['klinarz','Ja tu nie pomagam! Ja tu tylko siedzę!','anger']],
  kosz2:[['kluska','Dzień dobry. Proszę uważać na liście.','hum']],
  kosz3:[['klinarz','Kolega też tutaj? No to chociaż się posuń.','resign']],
  och:[['gospodyni','No dobrze, wchodzę. I niech nikt nie pyta, ile ważę!','focus']],
  och2:[['prawy','Wchodzimy razem.','proud'],['lewy','Pierwszy raz od jedenastu lat.','relief']],
  stoi:[['mieszczka','Stoi prosto…','awe'],['mieszczanin','Nie ruszajcie się! Nikt niech się nie rusza!','fear']],
  zero2:[['rownia','Zero stopni.','awe']],
  pomoge:[['olek','Czekajcie! Ja też pomogę!','joy']],
  oj:[['mieszczanin','Ojej…','awe'],['mieszczka','W drugą stronę to my żyć nie umiemy!','fear']],
  zajete:[['wannowy','Zajęte.','resign']],
  prosze:[['wannowy','No trudno. Tylko proszę nie stawać na mydle.','hum']],
  skrzynie:[['wannowy','Uwaga, skrzynie.','focus']],
  szyld:[['wannowy','Szyld. Dokładnie na wysokości pani czoła.','focus']],
  czekam:[['wannowy','Czekam, ale woda już stygnie.','tired']],
  tlok:[['wannowy','Nikogo tu nie zapraszałem.','resign']],
  tlok2:[['gospodyni','Niech się pan posunie.','focus'],['wannowy','Pani stoi w mojej wannie.','resign'],['gospodyni','Pan też.','sly']],
  desant:[['klinarz','Hamować! W imieniu Cechu!','anger'],['wannowy','Wchodząc, wyciera się buty.','resign']],
  kluski:[['kluska','Dzień dobry. My dalej prosto.','hum']],
  dziura:[['wannowy','Tu brakuje kawałka mostu. Tak tylko zaznaczam.','hum']],
  ges3:[['wannowy','Ustępujemy. Ona ma tu pierwszeństwo.','focus']],
  okulary:[['wannowy','A tutaj jest optyk.','hum']],
  wjazd:[['optyk','Nie zauważyła pani mojego szyldu?','ask'],['ja','Tu był jakiś szyld?','ask'],['optyk','Trzymetrowy. Wielkie okulary.','resign'],['ja','Myślałam, że to rower.','resign']],
  tablica:[['optyk','Proszę przeczytać pierwszy rząd.','focus'],['ja','To jest cały rząd?','ask'],['optyk','To jest jedna litera. Ma pół metra.','awe'],['ja','A te kropki pod spodem?','ask'],['optyk','Alfabet.','resign']],
  para1:[['ja','Ładnie! Wszyscy się tu rumienią.','joy'],['optyk','To po ministrze. Nosił je na posiedzenia.','sly']],
  para2:[['ja','Widzę drobinki kurzu. I kurz widzi mnie.','joy'],['optyk','To szkła zegarmistrzowskie. Proszę się nie ruszać, bo pani zemdleje.','focus']],
  para3:[['ja','O…','awe'],['optyk','No właśnie. Na dworze widać jeszcze więcej.','relief']],
  para4:[['optyk','Pani pozwoli, że sam dobiorę szkła. Proszę wyjść i spojrzeć.','hum']],
  smugi:[['ja','To nie ja mam słaby wzrok — po prostu wszystko było rozmazane!','awe'],['optyk','I od urodzenia tak samo?','ask']],
  rachunek:[['optyk','Szyld doliczę do rachunku. Wannę też, jeśli nikt po nią nie wróci.','sly']],
  patrzy:[['kluska','Dobrze pani teraz widzi?','ask'],['ja','Wszystko.','awe'],['kluska','…Gratuluję.','sad']],
  patrzy2:[['kluska','Na tym tarasie nic się nie toczy. Zauważyła pani?','hum'],['ja','Bo stoi na kamieniu.','hum'],['kluska','Tak. Bardzo to przyjemne.','relief']],
  zdjecie:[['bronia','Pokaż, co te okulary potrafią. Co widzisz na tym zdjęciu?','hum'],['ja','Dwie dziewczynki. I jeden kubek.','awe'],['bronia','Dobre szkła.','relief'],['ja','A kto to jest ta druga?','ask'],['bronia','Ta, co nigdy po sobie nie zmywała.','sad']],
  zdjecie2:[['bronia','Schowałam. Zdjęcie nie lubi ostrego światła.','sad']],
  olek3:[['olek','Do twarzy ci! Wyglądasz, jakbyś wiedziała absolutnie wszystko.','joy'],['ja','A ty masz piegi.','joy'],['olek','Od zawsze.','hum']],
  liczy:[['rownia','…sześć, siedem, osiem.','sad'],['ja','Znowu komary?','ask']],
  liczy2:[['rownia','Pani już dobrze widzi, więc szkoda czasu na komary.','resign'],['rownia','Proszę ze mną. Robię obchód i potrzebuję świadka.','focus']],
  obraz:[['rownia','Chwileczkę. Ten obraz wisi krzywo.','focus']],
  rowno:[['spioch','Nareszcie ktoś otworzył okno!','relief']],
  rowno2:[['rownia','Obraz był prosto. To dom stał krzywo.','focus']],
  miska:[['rownia','Miska stoi na parapecie, a zupa trzyma poziom. Różnica to miasto.','focus'],['ja','Można ją zjeść?','hum'],['rownia','Dowód rzeczowy?!','awe']],
  miara:[['rownia','Potrzebuję czegoś długiego, czerwonego i prostego.','focus'],['rownia','Proszę złapać za koniec i iść prosto.','focus']],
  naciag:[['rownia','Jeszcze. Jeszcze. Stop. Idealnie prosto.','focus']],
  kreska:[['rownia','Czerwona szarfa to linia prosta. Kropki to nasz Most.','sad']],
  sekret:[['ja','One skręcają…','awe'],['rownia','Most skręca. Każda deska leży prosto, a całość zakręca.','sad'],['ja','To według czego oni budują?','ask'],['rownia','Celują do tyłu, na Niskie Gwiazdy. Było ich czternaście, jest osiem.','focus'],['ja','A czemu gasną?','fear'],['rownia','…Komary.','resign'],['ja','Kto o tym wie?','fear'],['rownia','Tylko ja, od siedmiu lat. I teraz pani. Już nie mogłam sama.','sad']],
  dzwon:[['ja','Im zupa ucieka ze stołów! Trzeba im powiedzieć. Tam jest dzwon.','focus'],['rownia','Do dzwonu prowadzi jedna linia prosta.','focus'],['rownia','I właśnie na niej stoję.','proud']],
  prosto:[['rownia','Linia!','focus']],
  krzywo:[['rownia','To było krzywo!','anger']],
  wygrana:[['rownia','Dwa błędy w ustawieniu stóp. Oba moje.','resign'],['ja','Boli?','ask'],['rownia','Równomiernie.','hum'],['rownia','Niech pani weźmie notes. Dzwon wolny — sama już nie wiem, co robić.','tired']],
  przegrana:[['rownia','Siedem błędów. Ale pani wstaje — tego nie ma w moich tabelach.','awe'],['ja','Mogę jeszcze raz.','focus'],['rownia','Wiem. Proszę wziąć notes. Dzwon wolny — sama już nie wiem, co robić.','tired']],
  zwazyc:[['rownia','Jak zadzwonimy, oni nie zasną. Jak nie zadzwonimy, nie zasnę ja.','sad']],
  bije:[['mieszczka','Pali się?!','fear'],['ja','Most skręca! Tu jest wszystko, siedem lat pomiarów.','focus'],['mieszczanin','A my myśleliśmy, że krzywo jest tylko u nas!','awe'],['klinarz','Czterdzieści klinów na ulicę… Wbijałem je i nic nie mówiłem.','sad'],['rownia','Ja też nic nie mówiłam.','sad'],['mieszczka','To na co czekamy? Kto ma poziomicę?','focus']],
  cicho:[['ja','Proszę. Do Czoła nikomu ani słowa.','sly'],['rownia','Tam powiem sama. Przy ludziach i przy budowniczych.','focus'],['rownia','Pierwszy raz od siedmiu lat chce mi się spać…','tired']],
  cicho2:[['olek','Biegłem ile sił! Co przegapiłem?','ask'],['ja','Cii. Komary.','sly']],
  rano:[['mieszczka','Sześćset dziewięćdziesiąt dziewięć. No proszę, nowy dzień!','joy']],
  rano1:[['mieszczanin','Poziomic zabrakło o siódmej rano. Kliny oddają na opał!','joy']],
  rano0:[['klinarz','Bez urazy. Masz tu klin na drogę. Dębowy.','proud']],
  konie:[['bronia','A gdzie konie?','ask'],['olek','Furman mówi, że do Czoła jest z górki. Przynajmniej dziś!','joy']],
  jazda:[['bronia','Dalej!','proud'],['kluska','Bożena prosi przodem.','hum']],
  pipa2:[['pipa','Masz już okulary? To przeczytaj teraz drobny druk.','sly'],['ja','„Mapa może się nie zgadzać z Mostem.”','hum'],['pipa','Nikt tego nigdy nie czytał. Nikt!','proud']]
 },
 // The small print of a letter needs good glasses.
 notes:w=>[w.f.letter&&((w.f.sup||0)&4?['List pana Kluski','„Szanowna Pani Igo, zapraszam na kluski. Filar, drugi od pralni. Proszę zabrać łyżkę. I proszę nie łapać gospodarza. Z poważaniem, T. Kluska.”']:['List pana Kluski',w.f.glasses?'Mokry. Schnie. Widać tylko: „kluski”.':'Drobne literki. Same smugi.']),w.f.glasses&&['Okulary','Od optyka z Przechyłu. Szyld doliczył.'],w.f.told===1?['Dzwon w Przechyle','Całe miasto usłyszało o skręcie. Poziomic zabrakło o siódmej.']:w.f.told===0?['Notes Równi','Został między nami. Do Czoła nikt nie wiedział.']:null],
 beats:{
  sen2:dream.again('ulica'),
  // Up the main street, against everything that has ever been put down in it.
  ulica:{map:'a',at:300,check:true,
   set(t){t.g.lean=-1;street(t);t.npc('olek',210,undefined,{luggage:1,f:1});t.put('kufer',250,600,{small:1,v:0})},
   start(t,b){t.mood(1);t.goal(1500);b.n=0;b.next=150;t.g.bare=1},
   step(t,b){
    together(t,b);tilt(t,b.t>2100?-.35:-1);const goose=t.props('gaska')[0],p=t.p
    if(b.t===20&&t.f.sen2!==undefined)t.say(['snil0','snil','snil2'][t.f.sen2])
    if(b.t===(t.f.sen2===undefined?30:250))t.say('hej','mieszczka')
    const k=t.props('kufer')[0];if(k&&b.t>70){k.v-=.05;k.x+=k.v;if(b.t===92){t.say('walizka','olek');t.walk(t.who('olek'),30,3)}if(k.x<20)t.take(k)}
    if(b.t===150)t.tip('zsuw',420)
    if(!--b.next&&p.x<2000){const n=[1,0,1,0,2,0,1][b.n%7],x=min(p.x+860,2560);roller(t,x,n,-3.5-t.rnd()*1.5);if(b.n===0)t.say('ser','mieszczanin');if(b.n===1)t.say('beczka','mieszczanin');if(b.n===2)t.tip('odbij',480);if(n===2){roller(t,x+70,2,-3.4);roller(t,x+140,2,-4)}b.n++;b.next=[150,130,170,120,150,110][b.n%6]+min(320,max(0,b.n-6)*40)}
    // Everything the street has, all at once. One of us is not impressed.
    if(p.x>1130&&!b.all){b.all=1;b.next=260;t.shake(5);t.emit('stamp',2000,560);for(let i=0;i<8;i++)roller(t,2010+i*74,i%3,-4.6,{gap:i*58})}
    roll(t,goose);honk(t,b,goose);piano(t,b,p.x>1650,-2.2,3000)
    if(t.use(470,'Miejscowa'))t.say('hej2','mieszczka')
    if(t.use(860,'Klin pod domem'))t.say('kliny')
    if(t.use(1385,'Pipa'))t.say('mapa','pipa')
    if(p.x>2060)t.go('cech')
   }},
  // The guild lives from things being crooked and says so.
  cech:{map:'a',at:2070,check:true,
   set(t){t.g.lean=-1;street(t)},
   start(t,b){t.mood(2);t.g.bare=0;for(const q of t.props('toczy'))q.wait=0;t.lock(1960,2960);b.w=0;b.next=90
    const q=t.foe('beczkarz',2850,undefined,{meek:1,tag:'beczkarz',f:-1});b.id=q.id;t.put('klin',2790,600,{silk:1,high:24,w:44,h:48,small:1});const a=t.foe('klinarz',2520,undefined,{wait:60});a.hold='mlot';t.foe('klinarz',2640,undefined,{wait:130}).hold='mlot';t.say('klin',a)},
   step(t,b){
    together(t,b);tilt(t,-1);roll(t);piano(t,b,false,-2.2,3000)
    const q=t.s.players.find(p=>p.id===b.id&&!p.dead)
    if(q){if(abs(q.x-2850)>70&&!q.stun)q.go={x:2850,v:2,f:-1};else if(!q.stun)q.f=-1
     if(!--b.next){if(!q.stun&&!q.down){q.pose='bow';roller(t,q.x-50,b.w%2,-4.6);t.emit('knock',q.x-40,560);b.w++}b.next=t.foes.length>1?170:100;if(b.w===2)t.say('klin2',q);if(b.w===3)t.tip('odbij',420)}
     if(b.next<70&&q.pose==='bow')q.pose=''}
    else if(!b.last){b.last=1;t.wave(['klinarz','podklad'],{wait:50}).forEach((p,i)=>{if(!i){p.hold='mlot';t.say('klin3',p)}})}
    else if(b.last===1&&t.foes.length<2){b.last=2;t.wave(['podklad','klinarz','podklad'],{wait:70}).forEach((p,i)=>{if(i===1)p.hold='mlot'});for(let i=0;i<3;i++)roller(t,3050+i*90,2-i,-4)}
    // The whole stock of the guild is held by one wedge.
    const cart=t.props('klinwoz')[0],pin=t.props('klin')[0]
    if(pin&&t.got(pin.id)){t.take(pin.id);cart.v=-1;cart.hit=[];t.emit('rip',pin.x,560);t.emit('tilt',cart.x,540);t.shake(8)}
    if(cart?.v){
     cart.v=max(-10,cart.v-.22);cart.x+=cart.v;cart.roll=(cart.roll||0)+cart.v/18;if(b.t%14===0)t.emit('wheel',cart.x,590)
     for(const p of t.s.players)if(p.team===1&&!p.dead&&abs(p.x-cart.x)<130&&p.y>500&&!cart.hit.includes(p.id)){cart.hit.push(p.id);t.hurt(p,{dmg:60,kx:-13,ky:-12,stun:46,kd:1});t.emit('stamp',p.x,560);t.shake(7);if(!b.cart){b.cart=1;t.say('zapas',p)}}
     if(cart.x<60){t.emit('splash',60,600);t.shake(6);t.take(cart)}
    }
    // Nobody stands on this street for ever, not even the people who built it.
    if(b.t>1500&&b.t%260===0&&t.foes.length){const p=t.foes[t.foes.length-1];t.emit('tilt',p.x,560);t.emit('stamp',p.x,580);t.beat(p)}
    if(!t.foes.length&&b.last&&!b.end){b.end=b.t;t.free();t.mood(0);t.heal(.35);t.goal(3300);const o=t.npc('olek',max(200,t.p.x-560),undefined,{f:1,luggage:1});t.walk(o,3020,3.4);t.say('olek',o)}
    // Somebody who neither fights nor returns barrels: they run out of barrels.
    if(b.w>9&&q){t.beat(q)}
    if(b.end&&(t.p.x>3080||b.t-b.end>1500)&&!(cart?.v)){if(pin)t.take(pin.id);t.go('zupa')}
   }},
  // Two brothers, one table, one barrel under it.
  zupa:{map:'a',at:3110,check:true,
   set(t){t.g.lean=-1;street(t)},
   start(t,b){t.free();t.mood(0);t.tune('inn');t.goal(TX);b.feet={};b.a=-.2;b.va=0;b.n=0;b.x=TX-40;b.v=0;b.on=0;b.still=0;b.fell=0;b.wait=40},
   step(t,b){
    together(t,b);tilt(t,-.7);roll(t);seesaw(t,b)
    const top=t.props('stol')[0];top.a=b.a
    const L=t.who('lewy'),R=t.who('prawy'),want=['prawy','lewy','rownia'][b.n]
    if(b.t===50)t.say('jadlo','gospodyni');if(b.t===330&&!b.n)t.say('bracia',R)
    if(b.t===90)t.tip('stol',600)
    top.want=b.n<3?want:'';top.item=b.wait||b.n>2?'':b.n===1?'sol':'zupa'
    if(b.wait){if(!--b.wait){b.x=TX;b.v=0;t.emit('tea',TX,500)}}
    else if(b.n<3){
     b.v+=(Math.tan(b.a)+(t.g.lean||0)*.085)*.24;b.v*=.985;b.x+=b.v
     const end=b.x-TX>TL-24?1:b.x-TX<24-TL?-1:0
     if(b.n<2&&end){const ok=end===(b.n?-1:1);b.wait=ok?110:80;if(ok){t.say(b.n?'sol':'dogory',b.n?L:R);t.emit('tea',b.x,520);t.pose(end>0?R:L,'cheer');b.n++;b.good=b.t;if(b.n===2){t.tip('srodek',600);const r=t.who('rownia');t.say('srodek',r)}}else{b.fell++;t.say(end<0?'pomylka':'pomylka2',end<0?L:R)}}
     else if(end){b.wait=70;b.fell++;t.emit('splash',b.x,560);t.say('chlup','gospodyni')}
     else if(b.n===2){b.still=abs(b.x-TX)<62?b.still+1:max(0,b.still-1);if(b.still>100){b.n=3;b.good=b.t;t.say('zero','rownia');t.pose(t.who('rownia'),'bow');t.emit('coin',TX,500);t.heal(1);t.goal(4400)}}
     b.y=deckY(b,b.x)
    }
    top.ix=b.x;top.cal=b.n===2?min(1,b.still/100):0
    if(b.good&&b.t-b.good===100){t.pose(L,'sit');t.pose(R,'sit')}
    // Nobody has to be good at this.
    if(b.n<3&&(b.t>1700||b.fell>4&&b.t-(b.good||0)>900)&&!b.sam){b.sam=1;t.say('sam',R);t.pose(R,'');t.walk(R,TX+TL-80,1);b.n=3;t.goal(4400)}
    if(b.t===900)t.goal(b.n<3?TX+60:4400)
    if(t.use(3158,'Stary blat')){t.say('deska');t.f['find.p5']=1;t.save()}
    if(t.use(3090,'Bronia'))t.say('bronia','bronia')
    // The street is full of guests until the first plate has moved.
    b.r0??=t.g.r;t.g.r=b.n||b.t>1500?b.r0:4300
    if(t.p.x>4420)t.cut('wieza')
   }},
  // Once a year they put it straight. It takes everything that has any weight.
  wieza:{map:'b',at:330,check:true,
   set(t){t.g.lean=-1;square(t)},
   start(t,b){t.tune('lean');t.mood(0);b.w=0;b.in=0;b.n=0;b.last=0;b.pins=0;b.kosz=t.solid(1405,470,170,14,1,{look:'none'}).id;t.say('swieto','mieszczanin');t.goal(1100);b.tow=-.3
    t.put('klin',700,600,{silk:1,high:24,w:44,h:48,n:0});t.put('klin',520,600,{silk:1,high:24,w:44,h:48,n:1})},
   step(t,b){
    const q=t.floor(b.kosz),need=4,tower=t.props('wieza')[0],bx=1490,k=t.who('kluska')
    // Whoever stands in the basket counts as well.
    const guests=t.all.filter(p=>p.ground===500+q.id).length,load=b.w+guests*.9,part=min(1,load/need)
    tilt(t,b.up?b.to:-1+part*.8,b.up?.03:.008);b.tow+=((b.up?b.to*.3:-.3+part*.27)-b.tow)*.05;tower.a=b.tow;tower.load=part
    const Y=470+(b.up&&b.to?70:part*88);t.move(q,1405,q.y+(Y-q.y)*.06);tower.basket=q.y
    if(b.up)return finish(t,b,q)
    if(b.t>150&&!b.kl&&k){b.kl=1;t.say('waga',k);t.walk(k,1392,2)}
    if(b.kl===1&&k&&t.at(k,1392,24)){b.kl=2;put(t,b,k,q)}
    if(b.t>120&&!b.fight&&t.p.x>640||b.t===620&&!b.fight){b.fight=b.t;t.mood(1);t.lock(330,1890);t.crew(1);b.n=0;const p=t.foe('cech',1000,undefined,{wait:90});p.hold='mlot';t.say('cech',p);t.foe('klinarz',1830,undefined,{wait:60}).hold='mlot';t.tip('kosz',700)}
    if(!b.fight)return
    // Thrown, kicked or merely falling: the basket takes everybody.
    for(const p of [...t.foes])if((p.stun>4||p.flung||p.ground===500+q.id)&&abs(p.x-bx)<98&&p.y<q.y+60&&p.held<0){
     const g=t.npc(p.kind,p.x,q.y-4,{pose:'sit',tag:'wkoszu',f:p.x<bx?1:-1});g.hold=p.hold;t.gone(p);put(t,b,g,q);t.say(b.in===2?'kosz1':b.in===3?'kosz2':'kosz3',b.in===3?k:g);b.last=b.t}
    for(const r of t.props('klin'))if(t.got(r.id)){t.take(r.id);b.w++;t.emit('rip',r.x,560);t.emit('tilt',r.x,560);t.shake(6);b.last=b.t}
    if(t.foes.length<2&&b.n<6&&b.t-b.fight>200&&b.t%70===0){const s=b.n%2?1:-1,p=t.foe(['klinarz','podklad','klinarz','klinarz','podklad','klinarz'][b.n],s>0?1850:380,undefined,{wait:40});if(p.kind==='klinarz')p.hold='mlot';b.n++}
    // Bystanders get bored of watching and climb in themselves.
    b.last=max(b.last,b.fight);if(b.t-b.last>(b.n>=6&&!t.foes.length?110:420)){b.last=b.t;const g=t.s.players.find(p=>p.tag==='tlum'&&!p.part&&!p.boarded&&p.kind!=='kluska');if(g){g.boarded=1;put(t,b,g,q);t.say(g.kind==='gospodyni'?'och':g.kind==='prawy'?'och2':'kosz2',g.kind==='gospodyni'||g.kind==='prawy'?g:k)}else b.w++}
    if(b.w+guests*.9>=need){b.up=b.t;b.to=0;t.free();t.mood(0);t.tip('');t.hush(1);t.g.haz=[];t.goal(null)
     for(const p of [...t.foes]){const n=t.npc(p.kind,p.x,p.y,{pose:'arms',f:p.x<1100?1:-1,tag:'tlum'});n.hold=p.hold;t.gone(p)}t.emit('tilt',1100,400)}
   }},
  // Down the main street in somebody else's bath.
  zjazd:{map:'c',at:[420,600],check:true,
   set(t){t.g.lean=1;for(const [k,x] of [['zator',1350],['szyldzik',2150],['zator',3280],['zator',3900],['szyldzik',4500],['zator',6640]])t.put(k,x,600,{n:x%3});t.put('okulary',7740,600);t.put('gaska',6120,600,{st:'',f:-1});for(let i=0;i<16;i++)if(i!==14)t.put('dom',260+i*520+(i%3)*60,600,{n:i,w:170+i%3*30,h:200+i%4*46,small:1})},
   start(t,b){t.mood(2);t.goal(null);b.v=0;b.want=7.6;b.fly=0;b.seat=0;b.n=0;b.tub=t.solid(60,548,190,18,1,{look:'none'}).id;t.put('wanna',60,548,{front:0});t.npc('wannowy',106,546,{tag:'wannowy',pose:'sit',hold:'parasol'});t.g.nosafe=1;t.tip('wanna',420)},
   step(t,b){
    t.wind(0);t.g.lean+=t.clamp(1-t.g.lean,-.02,.02)
    const q=ride(t,b),x=q.x+q.w,w=t.who('wannowy'),art=t.props('wanna')[0]
    art.x=q.x;art.y=q.y;art.v=b.v;if(w){w.x=q.x+40;w.y=q.y;w.vx=w.vy=0;w.ground=500+q.id;w.f=1;w.on=1}
    const hero=t.p,ahead=hero.x-x
    t.cam({x:max(560,q.x+300),k:b.t<8?1:.16})
    // It waits for whoever fell out, though it does not like to.
    const lost=t.all.every(p=>!p.on&&p.x<q.x-40);b.off=lost?(b.off||0)+1:0
    const goose=t.props('gaska')[0]
    b.want=b.off>20?1.2:x>goose.x-90&&!b.geese?0:7.6
    if(b.off===40&&t.quiet)t.say('czekam',w)
    if(b.off>420)for(const p of t.all){p.x=q.x+q.w/2;p.y=q.y-60;p.vy=0;p.on=1}
    if(!b.first&&t.all.some(p=>p.on)){b.first=b.t;t.say('zajete',w)}
    if(b.first&&b.t-b.first===130)t.say('prosze',w)
    obstacles(t,b,q,x,w);if(!t.s.players.some(p=>p.part?.st==='fall'))t.cue()
    const at=(n,X)=>b.n===n&&x>X&&(b.n=n+1)
    if(at(0,1500))drop(t,q,'mieszczka',-60);if(at(1,2500)){const p=t.foe('klinarz',x-40,200,{wait:50});p.hold='mlot';p.on=1;t.say('desant',p)}
    if(at(2,3500))drop(t,q,'gospodyni',40);if(at(3,4000)){const k=t.npc('kluska',q.x-420,600,{tag:'zjezdza',shoes:1,pose:'sit',luggage:1});k.hold='tree';b.kid=k.id}
    if(at(4,4850)){t.say('dziura',w)}
    if(at(5,5600))drop(t,q,'pianista',0);if(at(6,6850)){const p=t.foe('podklad',x-50,200,{wait:60});p.on=1}
    if(at(7,7100))t.say('okulary',w)
    const k=t.s.players.find(p=>p.id===b.kid);if(k){k.x+=b.v+3.1;k.vx=0;if(!b.hi&&k.x>q.x+110){b.hi=1;t.say('kluski',k)}if(k.x>5000)t.gone(k)}
    // Over the missing part of the street.
    const mid=q.x+q.w/2;b.fly=mid>4960&&mid<5560?-Math.sin((mid-4960)/600*Math.PI)*120:0
    if(mid>4960&&!b.jump){b.jump=1;t.emit('gust',mid,500);t.emit('stamp',mid,560)}if(mid>5560&&b.jump===1){b.jump=2;t.shake(9);t.emit('stamp',mid,560);t.emit('splash',mid,560)}
    if(x>goose.x-95&&!b.geese){b.stop=(b.stop||0)+1;if(b.stop===1){t.emit('goose',goose.x,560);t.emit('creak',x,560);t.say('ges3',w);t.shake(7);for(const p of t.all)if(p.on&&p.ground>=0)t.push(p,4,-6)}if(b.stop===90)goose.run=1,goose.f=1;if(b.stop>90)goose.x-=0;if(b.stop>150){b.geese=1;goose.y=632;goose.front=1;goose.run=0}}
    if(x>7560)t.g.still=1
    if(x>7650&&!b.crash){b.crash=1;t.shake(16);t.emit('crack',7740,400);t.emit('stamp',7740,400);t.emit('splash',7740,560);t.cut('optyk','#fff6dd')}
   }},
  optyk:{map:'d',at:600,check:true,
   set(t){t.g.lean=.3;t.g.still=0;t.g.nosafe=0;t.g.lens=0;t.put('zaklad',560,600);for(let i=0;i<3;i++)t.put('para',430+i*120,540,{n:i,small:1});t.put('rama',660,600,{small:1,front:0});t.npc('optyk',840,undefined,{f:-1});t.put('wannaport',150,600,{small:1});t.npc('wannowy',140,560,{pose:'sit',f:1,hold:'parasol',flat:1})},
   start(t,b){t.mood(0);t.tune('lamp');t.g.r=1010;t.all.forEach(p=>p.pose='sit');b.seen=0},
   step(t,b){
    tilt(t,.3,.02,.12)
    const o=t.who('optyk')
    if(b.t===50){t.all.forEach(p=>p.pose='');t.talk('wjazd')}
    if(b.t<60)return
    if(b.t===64)t.goal(680)
    if(t.use(840,'Tablica'))t.talk(b.tab?'smugi':(b.tab=1,'tablica'))
    if(t.use(150,'Wanna'))t.say('rachunek',o)
    for(let i=0;i<3;i++)if(t.use(430+i*120,['Przymierz różowe','Przymierz grube','Przymierz zwykłe'][i],undefined,50)){t.g.lens=i+1;b.at=b.t;b.seen=max(b.seen,i+1);t.emit('coin',430+i*120,520);if(i===2){win(t,b)}else t.say('para'+(i+1),0)}
    if(t.g.lens===2)t.cam({x:t.p.x,z:2.1,y:560,k:.08});else t.cam()
    if(t.g.lens&&t.g.lens<3&&b.t-b.at>260)t.g.lens=0
    if(!b.done&&b.t>1500){t.g.lens=3;win(t,b);t.say('para4',o)}
    if(b.done&&b.t-b.done>170)t.cut('ostro','#fff6dd')
   }},
  // Nobody says anything for a while.
  ostro:{map:'d',at:1480,check:true,f:-1,
   set(t){t.g.lean=0;t.g.lens=0;t.f.glasses=1;t.g.l=1120;t.npc('bronia',1700,undefined,{pose:'sit',f:-1});t.put('lawka',1700,600,{small:1});t.npc('kluska',1290,undefined,{f:-1,shoes:1,luggage:1}).hold='tree';t.npc('olek',1960,undefined,{f:-1,pose:'lean'});t.npc('rownia',2270,undefined,{f:-1}).hold='notes'},
   start(t,b){t.wind(0);t.hush(1);t.g.still=1;t.g.blur=1;b.on=1;t.cam({x:1430,y:430,z:.9,k:1})},
   step(t,b){
    if(b.t<360){t.cam({x:1430-b.t*.16,y:430+b.t*.08,z:.9,k:.05});t.g.blur=max(0,1-max(0,b.t-70)/110);if(b.t===70)t.emit('lampon',900,400)
     if(b.t===359){t.g.still=0;t.hush(0);t.tune('lamp');t.cam();t.goal(2270)}return}
    t.g.blur+=t.clamp((b.on?0:1)-t.g.blur,-.05,.05)
    if(t.use(1480,b.on?'Zdejmij okulary':'Załóż okulary',undefined,70)){b.on=b.on?0:1;t.emit('coin',t.p.x,520)}
    if(t.use(1290,'Pan Kluska')){t.say(b.kl?'patrzy2':'patrzy','kluska');b.kl=1}
    if(t.use(1700,'Bronia')){t.talk(b.br?'zdjecie2':'zdjecie');b.br=1}
    if(t.use(1960,'Olek'))t.say('olek3','olek')
    if(!b.li&&t.near(t.p,2270,260)){b.li=1;t.say('liczy','rownia')}
    if(t.use(2270,'Inspektor')||b.t>3600){b.on=1;if(!b.go){b.go=b.t;t.talk('liczy2')}}
    if(b.go&&b.t-b.go>20)t.cut('noc')
   }},
  // The inspector straightens a picture, and then something larger.
  noc:{map:'e',at:260,check:true,
   set(t){t.f.glasses=1;t.g.lean=-.6;t.g.blur=0;t.put('fasada',760,600,{f0:0,small:1,front:1});t.put('lozko',760,600,{small:1});t.npc('spioch',748,560,{pose:'sleep',flat:1,tag:'spioch'});t.put('parapet',1580,600,{small:1});const r=t.npc('rownia',380,undefined,{f:1});r.hold='notes';for(let i=0;i<4;i++)t.put('latarnia',1080+i*420,600,{small:1,n:i})},
   start(t,b){t.mood(0);t.tune('lamp');b.s=0;t.goal(1500);t.walk(t.who('rownia'),690,1.7,1)},
   step(t,b){
    tilt(t,-.6,.02,.14)
    const r=t.who('rownia'),h=t.props('fasada')[0],z=t.who('spioch');if(z){z.x=748;z.y=566;z.vx=z.vy=0;z.ground=0}
    const go=(x)=>{t.walk(r,x,b.wait?0:2.6,1)}
    if(b.s===0&&t.at(r,690,20)){b.s=1;b.at=b.t;r.f=1;t.say('obraz',r);t.pose(r,'point')}
    if(b.s===1){const n=b.t-b.at;if(n===60){h.ok=1;t.emit('knock',760,500)}if(n===92){t.pose(r,'');t.walk(r,960,2.2,-1)}if(n===170)t.emit('creak',760,400);if(n>190&&h.f0<1){h.f0=min(1,h.f0+.0016+h.f0*.07);if(h.f0>=1){t.shake(12);t.emit('stamp',760,590);t.emit('crack',760,500)}}if(n===290){t.pose(z,'sit');t.say('rowno',z)}if(n===430){t.say('rowno2',r);b.s=2;go(1470)}}
    if(b.s===2&&t.at(r,1470,20)){b.s=3;b.at=b.t;t.face(r,1)}
    if(b.s>2&&b.s<5&&t.use(1580,'Miska')){t.say('miska',r);b.at=min(b.at,b.t-60)}
    if(b.s===3&&(t.near(t.p,r,240)&&b.t-b.at>40||b.t-b.at>900)){if(!b.mi){b.mi=b.t;t.say('miska',r)}if(b.t-b.mi>170){b.s=4;b.at=b.t;t.walk(r,1760,2.6,1)}}
    if(b.s===4&&t.at(r,1760,20)&&(t.near(t.p,r,260)||b.t-b.at>700)){b.s=5;b.at=b.t;t.say('miara',r);t.give(r,1);t.goal(1700)}
    if(b.s===5&&(t.took(r)||b.t-b.at>800)){b.s=6;b.at=b.t;t.give(r,0);t.tie(t.p,r,640);t.goal(2500);t.tip('miara',500)}
    if(b.s===6){const d=abs(t.p.x-r.x);b.d=d;if(b.t-b.at>600&&d<620)t.walk(r,r.x-(t.p.x>r.x?60:-60),1.2);if(d>618){b.s=7;b.sheet=b.t;t.say('naciag',r);t.tip('');t.hush(1);t.g.still=1;t.goal(null);t.hold()}}
    if(b.s===7){const n=b.t-b.sheet;if(n===150)t.say('kreska',r);if(n===240){t.untie();t.hush(0);t.g.still=0;t.talk('sekret')}if(n>250){b.s=8;b.at=b.t;t.g.still=1}}
    if(b.s===8){if(b.t-b.at===30)t.talk('dzwon');if(b.t-b.at>40){t.g.still=0;t.cut('pojedynek')}}
   }},
  // One of them only knows straight lines. The square knows others.
  pojedynek:{map:'f',at:420,check:true,
   set(t){t.f.glasses=1;t.g.lean=-.3;t.g.still=0;t.put('dzwon',1290,600,{small:1});for(const [x,n] of [[250,-1],[1130,1]])t.put('uchwyt',x,600,{silk:1,keep:1,high:120,w:36,h:44,n})},
   start(t,b){t.tune('lean');t.mood(2);t.lock(110,1390);b.to=-.3;b.hold=0;const p=t.foe('inspektor',1000);p.f=-1;p.hold='linijka';b.id=p.id;b.x=1000;t.tip('plac',620)},
   step(t,b){
    if(b.hold&&!--b.hold)b.to=0
    tilt(t,b.to,.045,.34)
    if(t.foes.length)t.cam({x:750,y:470,z:.94,k:.05})
    for(const q of t.props('uchwyt')){q.on=b.hold&&b.to===q.n?1:0;if(q.tug===t.s.tick&&!q.on){b.to=q.n;b.hold=300;t.emit('tilt',q.x,500);t.shake(7);b.used=1}}
    const p=t.s.players.find(q=>q.id===b.id)
    if(t.foes.length)roll(t)
    if(t.now('hit',e=>e.a===b.id&&t.s.roster[e.b]))b.raised=(b.raised||0)+1
    if(p&&!p.dead){
     b.x=p.x;if(p.broken&&abs(t.g.lean)>.3&&p.ground>=0)p.vx+=t.g.lean*.5
     if(b.t===620&&!b.used)t.tip('plac',500)
     if(b.t%560===300&&t.props('toczy').length<2)roller(t,t.g.lean<0?1350:150,b.t%1120===300?0:1,t.g.lean<0?-3:3)
     // She counts mistakes, not victories. Nobody is beaten here.
     const low=t.all.every(q=>q.hp<q.max*.2);if(!low&&b.t<9000)return
     // Twice she waits for a better answer. The third time, or for somebody who never raised a hand, she closes the notebook.
     if((t.w.tries||0)<2&&b.raised>5&&b.t<9000){t.fail();return}
     b.lost=1;t.gone(p);t.heal(.5)
    }
    if(!b.end){b.end=b.t;t.g.haz=[];for(const q of t.props('toczy'))q.gone=1;t.free();t.mood(0);b.to=0;b.hold=0;t.f.duel=b.lost?0:1;t.go('wybor');t.g.rx=t.clamp(b.x,360,980)}
   }},
  // A bell and a notebook.
  wybor:{map:'f',at:520,check:true,
   set(t){t.f.glasses=1;t.g.lean=0;t.g.rx=760;t.put('dzwon',1290,600,{small:1})},
   start(t,b){t.tune('lamp');t.mood(0);t.g.haz=[];t.all.forEach(p=>{p.stun=0});const r=t.npc('rownia',t.g.rx||760,undefined,{pose:'sit',f:sign(t.p.x-(t.g.rx||760))||1});b.r=r.id},
   step(t,b){
    tilt(t,0,.03);roll(t)
    const r=t.s.players.find(p=>p.id===b.r)
    if(b.t===70)t.talk(t.f.duel===0?'przegrana':'wygrana')
    if(b.t===76){t.tip('wybor',700);t.all.forEach(p=>p.hold='notes')}
    if(b.t<80)return
    if(!b.ch){
     if(b.t===520)t.say('zwazyc',r)
     if(t.use(1290,'Zadzwoń',undefined,80)){b.ch=1;b.at=b.t;t.f.told=1;t.save();t.emit('bellbig',1290,400);t.shake(8);t.props('dzwon')[0].ring=t.time;t.g.lamps=t.time;t.pose(r,'')
      ;[['mieszczka',60,860],['mieszczanin',20,620],['klinarz',1480,1130],['spioch',1470,1010],['gospodyni',-20,500]].forEach(([k,x,to])=>{const p=t.npc(k,t.clamp(x,30,1470),undefined,{tag:'tlum'});if(k!=='spioch')p.hold='lantern';p.go={x:to,v:2.6,f:to<760?1:-1}})}
     else if(t.use(r.x,'Oddaj notes',undefined,70)){b.ch=2;b.at=b.t;t.f.told=0;t.save();t.all.forEach(p=>p.hold='');r.hold='notes';t.say('cicho',r);t.tip('')}
     return
    }
    const n=b.t-b.at
    if(b.ch===1){if(n===50||n===190)t.emit('bellbig',1290,400);if(n===170)t.talk('bije');if(n===176){t.all.forEach(p=>p.hold='');r.hold='notes';t.emit('crowd',760,500);for(const p of t.s.players)if(p.tag==='tlum')t.pose(p,p.kind==='klinarz'?'bow':'point')}if(n>330)t.cut('rano')}
    if(b.ch===2){if(n===330){t.pose(r,'doze');t.emit('snore',r.x,540)}if(n===420){const o=t.npc('olek',t.p.x>750?60:1440,undefined,{});t.walk(o,r.x+(o.x<r.x?-110:110),3.4);b.o=o.id}if(n===560)t.say('cicho2',t.s.players.find(p=>p.id===b.o));if(n===500)t.emit('snore',r.x,540);if(n>760)t.cut('rano')}
   }},
  // A new number, and a waggon that needs no horses.
  rano:{map:'g',at:330,check:true,
   set(t){t.f.glasses=1;t.g.lean=0;t.put('adres',560,600,{n:699,small:1});t.put('woz',1240,600);t.npc('mieszczka',470,undefined,{f:1,pose:'cheer'});t.npc('pipa',760,undefined,{f:1});t.npc(t.f.told?'mieszczanin':'klinarz',900,undefined,{f:-1,tag:'zegna'}).hold=t.f.told?'':'klinek';const y=544;for(const [k,x,o] of [['bronia',1190,{pose:'sit'}],['kluska',1320,{pose:'sit',shoes:1}],['olek',1130,{}]]){const p=t.npc(k,x,y,{f:1,...o});if(k==='kluska')p.hold='tree'}b0(t)},
   start(t,b){t.mood(0);t.tune('lean');t.goal(1240);b.v=0;t.say('rano','mieszczka')},
   step(t,b){
    tilt(t,b.off?.6:0,.006,0)
    const w=t.props('woz')[0],f=t.floor(t.g.woz)
    if(b.t===230)t.say(t.f.told?'rano1':'rano0','zegna')
    if(t.use(760,'Pipa'))t.say('pipa2','pipa')
    if(t.near(t.p,900,120)&&!b.h){b.h=1;t.say('konie','bronia')}
    const on=t.all.every(p=>p.ground===500+f.id)
    if(!b.off&&(t.use(1240,'Wskocz na wóz',undefined,170)||on||b.t>2400)){b.off=b.t;t.g.still=1;for(const [i,p] of t.all.entries()){p.x=1262-i*36;p.y=f.y-2;p.vx=p.vy=0;p.pose='sit'}t.say('jazda','bronia');t.emit('whistle',1240,400);t.emit('tilt',1240,500)}
    piano(t,b,b.off&&b.t-b.off>40,2.6,900)
    if(b.off){b.v=min(7,b.v+.05);t.move(f,f.x+b.v,f.y);w.x+=b.v;w.roll=(w.roll||0)+b.v/18;if(b.t-b.off%22===0)t.emit('wheel',w.x,590);if(b.t-b.off===120)t.end()}
   }}
 }
})
function b0(t){t.g.woz=t.solid(1080,546,330,14,1,{look:'none'}).id}
function win(t,b){if(b.done)return;b.done=b.t;t.f.glasses=1;t.save();if(!t.g.say)t.say('para3');else t.say('para3')}
function honk(t,b,q){
 if(!q)return
 if(q.until&&t.time>q.until){q.until=0;q.st=''}
 if(t.use(q.x,'Gęś',undefined,44)){t.emit('goose',q.x,560);q.st='honk';q.until=t.time+60;t.say(t.f.goose?'ges2':'ges',t.f.goose?0:'mieszczanin');if(!t.f.goose)t.push(t.p,-8,-8)}
 for(const p of t.all)if(abs(p.x-q.x)<90&&t.now('swing',e=>e.a===p.id&&e.k!=='throw')){t.emit('goose',q.x,560);q.st='honk';q.until=t.time+60;t.push(p,(sign(p.x-q.x)||-1)*11,-9);if(!b.ges){b.ges=1;t.say('ges','mieszczanin')}}
}
// The piano goes by. The music does not stop.
function piano(t,b,on,v,from){
 if(on&&!b.pi){b.pi=1;const q=t.put('pianino',v<0?t.p.x+900:t.p.x-900,600,{v,small:1,a:0});b.piid=q.id;b.pit=1}
 const q=t.prop(b.piid||0);if(!q)return
 q.x+=q.v;if(b.pit&&abs(q.x-t.p.x)<360){b.pit=0;const p=t.npc('pianista',q.x+(q.v<0?70:-70),600,{hide:1,tag:'niewidoczny'});t.say('pianino',p);b.pp=p.id}
 const p=t.s.players.find(o=>o.id===b.pp);if(p){p.x=q.x;p.vx=0}
 if(t.time%26===0)t.emit('beat',q.x,q.y);if(abs(q.x-t.p.x)>1500){t.take(q);t.gone(p)}
}
function street(t){
 t.put('adres',150,600,{n:400,small:1});t.put('gaska',1560,600,{small:1,f:1,st:''})
 for(const [x,n,h,w] of [[790,0,210,190],[1090,1,250,170],[1360,2,200,170],[1960,3,220,180],[2330,4,260,200],[2690,5,210,180],[4180,6,240,190]])t.put('dom',x,600,{n,h,w,small:1})
 t.put('klinek',860,600,{small:1});t.put('klinwoz',2935,600,{small:1});t.put('kuchnia',TX+40,600,{small:1});t.put('stol',TX,600,{a:-.2,small:1});t.put('blat',3158,600,{small:1})
 t.npc('mieszczka',470,undefined,{f:-1});t.npc('mieszczanin',1950,468,{f:-1,pose:'arms'});t.npc('pipa',1385,undefined,{f:-1})
 for(const d of [-352,352])t.solid(TX+d-28,528,56,10,1,{look:'none'})
 t.npc('lewy',TX-TL-52,526,{f:1,pose:'sit'});t.npc('prawy',TX+TL+52,526,{f:-1,pose:'sit'});t.npc('gospodyni',TX+190,undefined,{f:-1});t.npc('rownia',TX+90,undefined,{f:-1}).hold='notes';t.npc('bronia',3090,undefined,{f:1,pose:'sit'})
}
function square(t){
 t.put('wieza',1100,600,{a:-.3});for(const [x,n] of [[240,7],[2090,8]])t.put('dom',x,600,{n,h:240,w:190,small:1})
 crowd(t,[['mieszczanin',250,1],['mieszczka',190,1,'wave'],['gospodyni',1960,-1],['prawy',2040,-1,'arms'],['lewy',2100,-1,'arms'],['mieszczka',2180,-1]])
 t.npc('kluska',820,undefined,{shoes:1,luggage:1,f:1}).hold='tree';t.npc('rownia',930,undefined,{f:1}).hold='notes';t.npc('olek',120,undefined,{f:1})
}
function put(t,b,p,q){const X=[1490,1445,1535,1465,1515,1430,1550,1480][b.in%8];p.go=null;p.part=null;p.luggage=0;t.pose(p,'sit');p.x=X;p.y=q.y-60;p.vy=0;p.vx=0;p.ground=-1;p.f=X<1490?1:-1;p.tag=p.kind==='kluska'?'kluska':'wkoszu';b.in++;b.w++;b.last=b.t;t.emit('stamp',X,q.y);t.emit('creak',X,q.y-200)}
// Upright, for as long as it takes somebody to help.
function finish(t,b,q){
 const n=b.t-b.up,o=t.who('olek')
 if(n===70){t.emit('bellbig',1100,200);t.say('stoi','mieszczka');for(const p of t.s.players)if(p.tag==='tlum')t.pose(p,'arms')}
 if(n===250)t.say('zero2','rownia')
 if(n===310){t.say('pomoge',o);if(o){o.x=max(o.x,t.p.x-520);t.walk(o,1370,4.6)}}
 if(n>310&&!b.over&&o&&(o.x>1340||n>560)){b.over=b.t;o.go=null;o.pose='cheer';o.x=1470;o.y=q.y-120;o.vy=0;o.ground=-1}
 if(!b.over)return
 const m=b.t-b.over
 if(m===26){b.to=1;t.emit('tilt',1100,300);t.emit('stamp',1490,540);t.shake(12);t.hush(0);t.mood(2);for(const p of t.s.players)if(p.tag==='tlum'&&p.ground<500)t.pose(p,'flail')}
 if(m===60)t.say('oj','mieszczanin');if(m===50)t.goal(2200)
 if(m===70||m===96||m===120||m===150)roller(t,60,[0,1,2,0][m%4],5)
 if(m>60)for(const p of t.s.players)if(p.tag==='tlum'&&p.ground>=0&&p.ground<500&&p.x<2240)p.vx+=.9
 roll(t);piano(t,b,m>90,4,900)
 if(m>60&&t.p.x>2080||m>330)t.cut('zjazd')
}
// Crates below, boards above. Both have been there for years, nobody has come this fast.
function obstacles(t,b,q,x,w){
 for(const o of [...t.props('zator'),...t.props('szyldzik')]){
  const low=o.k==='zator'
  if(!o.told&&o.x-x<620){o.told=1;if(t.quiet)t.say(low?'skrzynie':'szyld',w)}
  for(const p of t.s.players){
   if(p.dead||p.npc||!p.on||p.inv||p.held>=0||(o.seen||=[]).includes(p.id))continue
   if(low?x>o.x-34&&x<o.x+40&&p.ground>=0:abs(p.x-o.x)<26&&p.y-p.h<452){o.seen.push(p.id);t.hurt(p,{dmg:p.hp>60?8:0,kx:-1,ky:low?-8:2,stun:18});p.inv=max(p.inv,40)}
  }
  if(low&&!o.gone&&x>o.x-20){o.gone=1;t.emit('crack',o.x,560);t.emit('crack',o.x+30,540);t.shake(8)}
 }
 // Whoever has been caught gets a seat.
 for(const p of t.s.players)if(p.tag==='wleciał'&&p.part?.st==='safe'){p.part=null;p.tag='pasazer';p.x=q.x+[150,96,172][b.seat%3];p.y=q.y-3;p.on=1;t.pose(p,b.seat%2?'arms':'sit');b.seat++;t.say(b.seat===1?'tlok':'tlok2',b.seat===1?w:p.kind==='gospodyni'?p:w)}
 for(const p of t.s.players)if(p.tag==='wleciał'&&p.part?.st==='lost'){t.gone(p);t.hab.lost=(t.hab.lost||0)+1}
}
function drop(t,q,k,dx){const p=t.fall(k,q.x+230+dx,90,{tag:'wleciał',vx:7.5,v:1.9,to:930});if(k==='gospodyni')p.hold='pot';t.emit('creak',p.x,90);t.cue('tap')}
function slam(t,p,f){
 p.vx=0;p.act=null;p.broken=150;p.hp=max(1,p.hp-24);p.warn=0;t.shake(12)
 t.emit('splat',p.x+f*p.w,p.y-40,{a:p.id,n:1,d:f});t.emit('stamp',p.x,p.y);t.say('krzywo',p)
}
}
