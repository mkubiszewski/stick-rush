'use strict'
// Side chapter 4. One long room by night, a lantern that belongs to the player, and later to everybody else.
{
const base=(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes
const {abs,min,max,sign,PI,floor,round}=Math
// Cases: five that were made here, a chair, and the one without a label.
const CASES=[560,800,1040,1280,1520],CHAIR=1740,SHOES=1960,DOOR=2260,WIN=130
const heroes=(t,f)=>t.all.forEach(f)
const cases=t=>{CASES.forEach((x,i)=>t.put('gablota',x,600,{n:i,on:t.f['s4.k'+i]?0:1}));t.put('krzeslo',CHAIR,600);t.put('butki',SHOES,600);t.put('globus',DOOR-90,600)}
const gone=t=>CASES.filter((x,i)=>t.f['s4.k'+i]).length
const pickCase=(t,i,on)=>{const q=t.props('gablota').find(q=>q.n===i);if(q)q.on=on;return q}

// ---- The lantern. It shines where its owner looks, and one end of the room stays dark.
const REACH=430
const lit=(t,x)=>!t.g.out&&t.all.some(p=>{const d=(x-p.x)*p.f;return d>-46&&d<REACH})
function thief(t,b,q){
 if(b.caught||q.off)return
 const l=lit(t,q.x),to=b.carry?WIN+30:CASES[b.want];q.lit=l?1:0
 if(l){q.wait=22;return}
 if(q.wait>0){q.wait--;return}
 const d=to-q.x,v=min(1.9,abs(d));q.x+=sign(d)*v;q.f=sign(d)||1;q.go=(q.go||0)+1
 if(q.go%26===0)t.emit('plank',q.x,600)
 if(abs(d)>=4)return
 if(!b.carry){const c=pickCase(t,b.want,0);b.carry=1;q.item=b.want;t.emit('took',c.x,540);if(t.quiet)t.say(b.lost?'brzek2':'brzek','ja')}
 else{b.lost++;b.carry=0;q.item=-1;t.emit('door',WIN,520);b.gone.push(b.want);b.want=(b.want+2)%5;while(b.gone.includes(b.want)&&b.gone.length<5)b.want=(b.want+1)%5;q.wait=90}
}
// ---- Now it is the others who carry the light.
const GUARDS=[{k:'olek',x:700,l:520,r:1000,v:.85},{k:'nocny1',x:1500,l:1120,r:1790,v:1.05}]
const still=p=>abs(p.vx)<.35&&p.ground>=0&&!p.act&&!p.dash
function watch(t,b,g){
 const p=t.who(g.k);if(!p)return
 const q=b.g[g.k]
 if(q.stop>0){q.stop--;p.vx=0}else{
  p.x+=q.f*g.v*(b.t<200?0:1);p.f=q.f;p.vx=q.f*g.v
  if(p.x>g.r&&q.f>0||p.x<g.l&&q.f<0){q.f*=-1;q.stop=75;p.f=q.f}
 }
 t.cone(g.k,p.x+p.f*16,p.y-52,p.f>0?.13:PI-.13,350,.2)
}
function spotted(t,b,p){return t.s.saga.cones.some(c=>{const d=(p.x-c.x)*(abs(c.a)<1.5?1:-1);return d>-8&&d<c.len-14&&p.y>470})}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'s4',side:1,near:'ch4',open:w=>w.done.includes('ch4'),name:'Muzeum Lądu',first:'bilet',tune:'lamp',
 people:{nocny1:['Nocny stróż','#8fa0a8','helm',1.04],widz1:['Pani z kolejki','#b98a92','bun',.96],widz2:['Pan z kolejki','#8fa07a','cap',1],widz3:['Ktoś z kolejki','#7f9ab8','straw',.94]},
 foes:{
  rata1:{...base.zbir,hp:76,col:'#c98f45',hat:'cap',title:'Poborca rat',plans:[['jab1','jab2'],['launch']]},
  rata2:{...base.tarcza,hp:86,col:'#8c5a48',hat:'mask',title:'Starszy poborca rat'}
 },
 maps:{
  a:{sky:'under',night:true,w:2420,solids:[[-200,600,2900,44,0]],hooks:[]},
  b:{sky:'under',night:true,w:6300,hooks:[[1700,262],[3380,262]],solids:[[-300,600,1650,44,0],[1480,600,140,44,0],[1920,600,1000,44,0],[3060,600,130,44,0],[3590,600,900,44,0],[4620,600,1780,44,0],[2300,470,260,16,1],[3930,470,240,16,1]]},
  c:{sky:'under',w:2420,solids:[[-200,600,2900,44,0]],hooks:[]}
 },
 tips:{
  zwiedz:'Eksponaty można oglądać z bliska.',
  latarnia:'Światło idzie tam, gdzie patrzysz. On rusza się tylko po ciemku.',
  figura:'W świetle stój. Kto stoi, ten jest figurą.',
  okno:'Zanieś wszystko do okna.',
  bieg:'W prawo!'
 },
 lines:{
  wstep:[['hipolit','Bilet normalny, ulgowy czy wstęp wolny?','sly'],['ja','Wstęp wolny.','hum'],['hipolit','Wstęp wolny jest w środy.','focus'],['ja','Dziś środa.','sly'],['hipolit','Dlatego zamknięte. Proszę wejść.','resign']],
  k0:[['hipolit','Kamyk z Lądu. Jedyny.','proud'],['ja','A ten koszyk obok?','ask'],['hipolit','Reszta jedynych.','sly']],
  k1:[['hipolit','Łyżka lądowa. Proszę spojrzeć: nie rozlewa.','proud'],['ja','Bo jest pusta.','sly'],['hipolit','Bo jest lądowa.','proud']],
  k2:[['hipolit','Kompas lądowy. Zawsze wskazuje muzeum.','proud'],['ja','Igła jest przybita.','sly'],['hipolit','Dlatego zawsze.','sly']],
  k3:[['hipolit','Cień drzewa. Samo drzewo się nie zmieściło.','hum']],
  k4:[['hipolit','Cisza z Lądu, jeden słoik. Proszę nie otwierać.','focus']],
  cisza:[['hipolit','Proszę zakręcić! No i mamy pół słoika.','fear'],['ja','Ładna była.','resign']],
  krzeslo:[['hipolit','Krzesło, które się nie kołysze. Trzy osoby zemdlały.','proud']],
  krzeslo2:[['ja','Dziwne. Nic nie robi.','awe'],['hipolit','Właśnie. Godzinami.','awe']],
  buty:[['ja','A te buty? Nie mają tabliczki.','ask'],['hipolit','Stały rano pod drzwiami. Nic o nich nie wiem.','hum'],['hipolit','Na tabliczce trzeba coś wiedzieć.','resign']],
  buty2:[['ja','Białe, a zdarte do szarego. Ktoś ich nie szanował.','sad'],['hipolit','Albo miał dokąd chodzić.','sad']],
  prosba:[['hipolit','Co noc ktoś mi kradnie eksponat. Popilnuje pani?','fear'],['ja','Za co?','ask'],['hipolit','Za bilet ulgowy.','sly']],
  prosba2:[['hipolit','Oto latarnia. Nie pukaj w figury — są z wosku i strasznie kruche.','focus']],
  figur:[['ja','Wieczorem figur było pięć.','hum']],
  brzek:[['ja','Coś brzęknęło.','fear']],brzek2:[['ja','Znowu! Kto tu chodzi, jak nikt nie chodzi?','fear']],
  glowa:[['ja','Przepraszam pana.','hum']],glowa2:[['ja','Pana też przepraszam. Odłożę obok.','hum']],glowa3:[['ja','Rano powiem, że to przeciąg.','sly']],
  zgasl:[['ja','Hej! Zdmuchnął mi latarnię!','anger']],zgasl2:[['ja','Znowu! I teraz udaje, że jest z wosku.','anger']],
  kicha:[['hipolit','A… psik!','fear']],
  mam:[['ja','Figura, która ma łaskotki. I kapcie.','joy']],
  mam2:[['hipolit','Dobry wieczór. Robię obchód.','hum'],['ja','W prześcieradle?','ask'],['hipolit','Ciągnie od podłogi.','sly']],
  mam3:[['ja','Pan okrada sam siebie!','anger'],['hipolit','Rano przychodzi Urząd. Z lupą.','fear'],['hipolit','Jak znajdą podróbki, zamkną mnie. Jak znajdą puste gabloty, będą współczuć.','resign']],
  mam4:[['ja','To czemu po jednej sztuce?','ask'],['hipolit','Bo mam krótkie ręce. Pani ma szarfę.','sly']],
  straz:[['olek','Nikt tu nie przejdzie! Obiecałem!','proud'],['hipolit','Wynająłem stróżów. Dla wiarygodności. Niestety są dobrzy.','resign']],
  ktotam:[['olek','Kto tam?! Odłożyć to!','anger']],ktotam2:[['nocny1','Stać! A figury niech stoją dalej!','anger']],
  nowa:[['olek','Tej figury rano nie było.','ask']],nowa2:[['nocny1','Ładna. Tylko nos przesadzony.','hum']],nowa3:[['nocny1','Ta figura mrugnęła.','fear'],['hipolit','To ze wzruszenia.','sly']],
  nowa4:[['olek','Dobry wieczór, figuro. Też nie śpisz?','hum']],
  oddane:[['hipolit','Za okno i w siatkę. To znaczy: do depozytu.','sly']],
  dosc:[['hipolit','Pięknie okradzione. Zna się pani na tym.','joy'],['ja','Wolałabym, żeby pan tego nie powtarzał.','resign']],
  dosc2:[['hipolit','Świta. Co zostało, to zostało.','tired']],
  raty:[['rata1','Kto tu sprzedaje kamyki na raty?','anger'],['hipolit','Muzeum nieczynne!','fear'],['rata2','Kamyk pękł. Klient chce Ląd zwrócić.','anger']],
  model:[['rata2','A co to za wielka kula?','ask'],['hipolit','Model Lądu! Skala jeden do… nie wiadomo ilu. NIE OPIERAĆ SIĘ!','fear']],
  leci:[['hipolit','Ląd się zbliża!','fear'],['ja','Pierwszy raz mówi pan prawdę!','joy']],
  leci2:[['hipolit','Miał stać wiecznie! Ma na to certyfikat!','fear']],
  stoi:[['ja','Z czego to jest? Same papierki.','ask'],['hipolit','Bilety. Tysiąc czterysta dwanaście.','sad']],
  stoi2:[['ja','Aż tylu ludzi przyszło?','ask'],['hipolit','Ja przyszedłem. Żeby nie było pusto.','sad']],
  urzad:[['rownia','Dzień dobry. Kontrola. Proszę niczego nie ukrywać za sobą.','focus']],
  puste:[['rownia','Gablota pusta. Pusta. I ta pusta.','focus'],['hipolit','Okradziono mnie, pani inspektor.','sad'],['rownia','Współczuję. Proszę podpisać, że współczułam.','hum']],
  czesc:[['rownia','Tu pusto. Tu z naszej drogi. Tu ze stołówki.','focus'],['hipolit','To kopie. Oryginały skradziono!','fear'],['rownia','Współczuję kopiom.','sly']],
  pelne:[['rownia','Kamyk z naszej drogi. Łyżka ze stołówki. Cień jest mój.','focus'],['hipolit','To kopie. Oryginały są w podróży.','sly'],['rownia','Jak wszyscy.','resign']],
  te:[['rownia','A to?','ask'],['hipolit','To nic. Stało pod drzwiami.','resign']],
  te2:[['rownia','To jest prawdziwe.','awe'],['hipolit','Co?','awe'],['rownia','Zdarte na kamieniu. Deska tak nie ściera.','awe']],
  te3:[['ja','A skąd pani wie, jak ściera kamień?','ask'],['rownia','…Komary.','resign']],
  najgorszy:[['hipolit','Najgorszy dzień w moim życiu. Mam coś prawdziwego.','awe']],
  tabliczka:[['hipolit','Trzeba im dać tabliczkę. Pani napisze, mnie się ręka trzęsie.','fear']],
  t1:[['hipolit','„Nie wiem”. W muzeum? …Dobrze. Pierwsza tabliczka, która nie kłamie.','relief']],
  t2:[['hipolit','„Czyjeś”. No tak. To cała prawda i wszystko jasne.','relief']],
  t3:[['hipolit','„Proszę nie czyścić”. Słusznie. Cały eksponat jest na podeszwie.','proud']],
  krzeslo3:[['ja','Po co panu tu krzesło?','ask'],['hipolit','Jak ktoś po nie wróci, niech ma gdzie usiąść.','relief']],
  krzeslo4:[['ja','Przecież ono jest podrobione.','hum'],['hipolit','Ale siedzi się na nim naprawdę.','relief']]
 },
 beats:{
  // A tour of everything there is to know about a place where nobody has been.
  bilet:{map:'a',at:200,check:true,
   set(t){for(let i=0;i<5;i++)delete t.f['s4.k'+i];t.g.bare=1;cases(t);t.npc('hipolit',340,undefined,{f:-1});[430,680,1160,1400,1860].forEach((x,i)=>t.put('wosk',x,600,{n:i}))},
   start(t,b){t.mood(0);t.goal(CASES[0]);t.say('wstep','hipolit');b.seen=0;b.n=0;b.idle=0;b.open=0;b.tour=0},
   step(t,b){
    const h=t.who('hipolit'),p=t.p;if(!h)return
    if(b.t===420)t.tip('zwiedz',420)
    // Silence, one jar of it.
    if(b.open){
     const n=b.t-b.open;t.hush(n<330?1:0);if(n===330){t.say('cisza',h);t.emit('stamp',CASES[4],520)}
     if(n<330)return
    }
    if(b.ask){
     if(!b.bye&&b.t-b.ask>30&&t.quiet){b.bye=b.t;t.say('prosba2',h);t.goal(DOOR-200)}
     if(b.bye&&b.t-b.bye>60&&t.quiet)t.cut('warta')
     return
    }
    const all=[...CASES,CHAIR,SHOES],near=all.findIndex(x=>abs(p.x-x)<70)
    if(near>=0&&t.quiet&&!h.go&&abs(h.x-all[near]-74)>40)t.walk(h,all[near]+74,2.5,-1)
    // Nobody has to press anything: standing in front of a case is enough.
    b.look=near>=0&&near===b.at&&abs(p.vx)<.6?b.look+1:0;b.at=near
    for(const [i,x] of all.entries()){
     const hit=t.use(x,i===4&&b.seen&16?'Otwórz':i===5&&b.seen&32?'Usiądź':'Obejrzyj',undefined,60)
     if(!(hit||near===i&&b.look===40&&!(b.seen&1<<i)))continue
     const again=b.seen&1<<i;if(!again)b.n++;b.seen|=1<<i;b.idle=0;b.tour=max(b.tour,i+1);t.goal(all[i+1]||SHOES+140);if(i===6&&!again)b.saw=b.t
     if(i===4&&again&&!b.open){b.open=b.t;t.mute();t.hush(1);t.emit('door',x,540);return}
     if(i===5&&again){t.pose(p,'sit',150);t.say('krzeslo2');continue}
     if(i===6&&again){t.say('buty2');b.shoes=1;continue}
     t.say(i===5?'krzeslo':i===6?'buty':'k'+i,i===6?'ja':h)
    }
    // Whoever stands still is given the guided tour and comes along with the voice.
    b.idle=t.quiet&&abs(p.vx)<.5?b.idle+1:0
    if(b.lead){if(abs(p.vx)>.8){b.lead=0;t.cam()}else t.cam({x:h.x+30,k:.05})}
    if(b.idle>260&&b.tour<7){const i=b.tour;b.tour++;b.idle=0;b.lead=1;b.n++;b.seen|=1<<i;t.walk(h,all[i]+74,3.4,-1);t.say(i===5?'krzeslo':i===6?'buty':'k'+i,i===6?'ja':h)}
    if((p.x>SHOES+90||b.shoes||b.saw&&b.t-b.saw>520||b.tour>=7&&!b.saw)&&t.quiet&&b.t>240&&!b.ask){if(!(b.seen&64)){b.seen|=64;b.tour=7;return void t.say('buty','ja')}b.ask=b.t;b.lead=0;t.cam();t.walk(h,p.x+(p.x>2200?-90:90),2.6,p.x>2200?1:-1);t.say('prosba',h)}
   }},
  // The light is yours. Everything it leaves alone may move.
  warta:{map:'a',at:1000,check:true,
   set(t){for(let i=0;i<5;i++)delete t.f['s4.k'+i];t.g.bare=1;cases(t);[430,680,920,1400,1640].forEach((x,i)=>t.put('wosk',x,600,{n:i,f:i%2?1:-1}));t.put('wosk',2120,600,{n:9,f:-1,item:-1,who:'hipolit',high:120})},
   start(t,b){t.tune('under');t.mood(0);t.free();b.want=3;b.carry=0;b.lost=0;b.gone=[];b.heads=0;b.hits=0;b.off=-999;b.idle=0;t.g.out=0;heroes(t,p=>{p.hold='latarka'});t.g.dark=1;t.say('figur');t.tip('latarnia',620);t.crew(1)},
   step(t,b){
    const list=t.props('wosk'),q=list.find(q=>q.n===9)
    t.g.dark=b.caught?max(0,1-(b.t-b.caught)/50):1
    if(q&&!b.caught){
     if(b.t>240)thief(t,b,q)
     // A cold floor and bare feet. In the end he gives himself away.
     const slow=b.t>1500||b.lost>=3;if(slow&&b.t%300===0){t.say('kicha','hipolit');t.emit('gust',q.x,560);b.loud=b.t}
     q.shake=b.loud&&b.t-b.loud<80?1:0
     let got=0;for(const o of list){
      if(o.off)continue
      const hit=t.use(o.x,'Sprawdź',undefined,50)||t.now('swing',e=>t.s.roster[e.a]&&['jab1','jab2','hook','launch','axe','kick','heavy'].includes(e.k)&&t.all.some(p=>p.id===e.a&&(o.x-p.x)*p.f>-10&&abs(o.x-p.x)<66))||t.got(o.id)
      if(!hit)continue
      if(o.n===9)got=1;else{o.off=1;t.emit('knock',o.x,520);t.shake(3);b.heads++;if(t.quiet)t.say(b.heads===1?'glowa':b.heads===2?'glowa2':'glowa3')}
     }
     b.idle=abs(t.p.vx)<.5?b.idle+1:0;t.g.out=b.t-b.off<100?1:0
     // Twice he blows the lantern out and is somebody else by the time it burns again.
     if(got&&b.hits<2&&!t.g.out){
      b.hits++;b.off=b.t;got=0;t.g.out=1;t.emit('gust',q.x,520);t.emit('smoke',t.p.x+t.p.f*14,t.p.y-46);t.mute();t.say(b.hits===1?'zgasl':'zgasl2','ja')
      q.x=t.p.x>1180?300+t.rnd()*120:1840+t.rnd()*60;q.wax=b.hits>1?1:0;q.wait=30;q.lit=0
      if(b.carry){pickCase(t,q.item,1);b.carry=0;q.item=-1}
     }
     if(t.g.out)got=0
     if(got||b.t>4200||b.idle>1500||b.lost>=5){
      b.caught=b.t;t.g.out=0;q.off=1;t.take(q);t.mute();t.put('przescieradlo',q.x,600,{small:1});t.npc('hipolit',q.x,undefined,{f:sign(t.p.x-q.x)||1}).inv=30;t.emit('cloth',q.x,540);t.emit('gust',q.x,560)
      if(got)t.say('mam')
     }
     return
    }
    const n=b.t-b.caught,h=t.who('hipolit');if(n>40&&t.quiet&&!b.m2){b.m2=1;t.say('mam2',h)}
    else if(b.m2&&!b.m3&&t.quiet&&n>90){b.m3=1;t.say('mam3',h)}
    else if(b.m3&&!b.m4&&t.quiet&&n>150){b.m4=n;t.say('mam4',h)}
    else if(b.m4&&n>b.m4+50&&t.quiet)t.cut('skok')
   }},
  // The light is theirs. A museum has figures, so be one.
  skok:{map:'a',at:300,check:true,
   set(t){for(let i=0;i<5;i++)delete t.f['s4.k'+i];t.g.bare=1;cases(t);[430,920,1640].forEach((x,i)=>t.put('wosk',x,600,{n:i,f:i%2?1:-1}));t.npc('hipolit',240,undefined,{f:1});for(const g of GUARDS)Object.assign(t.npc(g.k,g.x,undefined,{f:1}),{hold:'latarka',fixed:1})},
   start(t,b){t.tune('under');t.mood(0);t.free();t.g.dark=0;t.g.dusk=1;b.g={};for(const g of GUARDS)b.g[g.k]={f:1,stop:0};b.bag=[];b.done=[];b.warn=0;b.fig=0;b.late=0;b.idle=0;b.lone=-1;heroes(t,p=>{p.hold='';p.act=null});t.say('straz','olek');t.tip('figura',620);t.goal(CASES[0])},
   step(t,b){
    const p=t.p,h=t.who('hipolit');for(const g of GUARDS)watch(t,b,g)
    if(b.fin){t.uncone();if(b.t-b.fin>70&&t.quiet)t.cut('raty');return}
    if(b.t%400===0&&b.t<900)t.tip(b.bag.length?'okno':'figura',260)
    // Whoever stands is wax. Whoever walks through the light is a burglar.
    let bad=null;b.stat=[]
    heroes(t,q=>{if(!spotted(t,b,q))return;if(still(q)){b.stat.push(q.id);if(!q.pose||q.pose==='')t.pose(q,['point','arms','bow','flail','wave'][b.fig%5],40)}else bad=q})
    if(b.stat.length&&!b.was){b.fig++;b.since=b.t}
    b.was=b.stat.length
    if(b.was&&b.t-b.since===70&&t.quiet&&b.fig!==b.told){b.told=b.fig;const o=t.who('olek'),n=t.who('nocny1'),near=abs(o.x-p.x)<abs(n.x-p.x);t.say(near?(b.fig>2?'nowa4':'nowa'):b.fig%2?'nowa2':'nowa3',near?o:n)}
    b.warn=bad?b.warn+1:max(0,b.warn-1)
    if(b.warn>20){
     b.warn=0;const o=t.who('olek'),n=t.who('nocny1'),g=abs(o.x-bad.x)<abs(n.x-bad.x)?o:n;t.emit('whistle',g.x,520);t.mute();t.say(g===o?'ktotam':'ktotam2',g)
     // What was carried goes back to its place, and so does everybody's dignity.
     for(const i of b.bag){pickCase(t,i,1);t.emit('stamp',CASES[i],540)}b.bag=[];p.hold='';heroes(t,q=>{q.inv=20});b.g[g.kind].stop=100;b.back=b.t
    }
    for(const q of t.props('gablota'))if(q.on&&(t.use(q.x,'Zabierz',undefined,56)||t.got(q.id))){q.on=0;b.bag.push(q.n);t.emit('took',q.x,540);p.hold='lup'+min(3,b.bag.length);t.goal(WIN);if(b.bag.length===1&&!b.done.length)t.tip('okno',300)}
    if(b.bag.length&&(p.x<WIN+70)){for(const i of b.bag)b.done.push(i);t.emit('door',WIN,520);t.emit('coin',WIN,500);b.bag=[];p.hold='';t.say('oddane',h);t.goal(CASES[[0,1,2,3,4].find(i=>!b.done.includes(i))??0])}
    // The owner follows, one step late, and freezes one moment too late as well.
    b.idle=abs(p.vx)<.5?b.idle+1:0
    if(b.idle>420||b.lone>=0)helper(t,b,h);else{const seen=t.s.saga.cones.some(c=>{const d=(h.x-c.x)*(abs(c.a)<1.5?1:-1);return d>0&&d<c.len});b.late=seen?b.late+1:0;if(b.late>30){h.go=null;h.pose='arms'}else{h.pose='';if(b.t%14===0&&abs(h.x-p.x)>110)t.walk(h,p.x-p.f*84,2.9)}}
    if(b.done.length>=3||b.t>3600&&!b.bag.length){b.fin=b.t;for(const i of b.done)t.f['s4.k'+i]=1;t.save();t.mute();t.uncone();t.say(b.done.length>=3?'dosc':'dosc2',h)}
   }},
  // Two gentlemen about a pebble.
  raty:{map:'a',at:1800,check:true,
   set(t){t.g.bare=1;cases(t);t.npc('hipolit',2000,undefined,{f:1})},
   start(t,b){t.g.dark=0;t.g.dusk=1;t.free();heroes(t,p=>{p.hold=''});t.lock(1300,2400);t.goal(1900);b.n=0;const a=t.foe('rata1',1330,undefined,{wait:170}),c=t.foe('rata2',1390,undefined,{wait:240});a.f=c.f=1;t.say('raty',a);t.crew(2)},
   step(t,b){
    const h=t.who('hipolit'),g=t.props('globus')[0]
    if(b.t===200)t.mood(1),t.tune('party')
    if(b.t===420&&t.quiet&&t.foes.length>1)t.say('model',t.foes[1])
    if(!b.roll&&(b.t>330&&!t.foes.length||b.t>1500||b.t>420&&t.foes.some(p=>p.x>g.x-70&&p.stun))){b.roll=b.t;t.mood(1);t.emit('crack',g.x,480);t.emit('quake',g.x,600);t.shake(10);for(const p of t.foes)Object.assign(p,{npc:1,team:0,meek:1,go:null});for(const p of t.foes.concat(t.s.players.filter(p=>p.kind?.startsWith('rata'))))t.walk(p,900,4.2)}
    if(b.roll){const n=b.t-b.roll;g.shake=1;if(n>20)g.x+=n*.05;g.a=(g.a||0)+n*.0006;if(n===30){t.pose(h,'flail');t.say('leci',h)}if(n>150)t.cut('globus')}
   }},
  globus:{map:'b',at:420,check:true,
   set(t){t.npc('hipolit',560,undefined,{f:1,tag:'hip'});t.put('wyjscie',5900,600)},
   start(t,b){t.g.dusk=1;t.tune('party');t.mood(2);t.goal(5900);t.tip('bieg',160);b.x=-160;b.fall=0;t.lock(0,6240)},
   step(t,b){
    const h=t.who('hip'),p=t.p
    if(!b.stop){
     const lead=min(...t.all.map(q=>q.x))
     // It never gives up and it never quite arrives.
     const v=b.t<50?3:lead-b.x>430?7:lead-b.x>260?5.6:lead-b.x<170?2:3.9;b.x+=v;t.wall({x:b.x-20,v:0,k:'model',dmg:10,soft:1});b.roll=(b.roll||0)+v
     if(b.t%28===0)t.emit('quake',b.x,600)
     if(h){h.fixed=1;h.part={st:'down',a:0};const X=max(b.x+190,min(5860,p.x+150)),d=X-h.x;h.vx=max(-1,min(6,d*.12));h.x+=h.vx;h.f=1;const gap=[[1350,1480],[1620,1920],[2920,3060],[3190,3590],[4490,4620]].find(([l,r])=>h.x>l-30&&h.x<r+30);const y=gap?600-Math.sin((h.x-gap[0]+30)/(gap[1]-gap[0]+60)*PI)*150:600;h.vy=0;h.y=y;h.ground=gap?-1:0;h.pose=gap?'flail':''}
     if(b.t===150)t.say('leci2',h)
     if(lead>5720||b.x>5600){b.stop=b.t;t.wall();b.sx=b.x;t.free();t.g.wall=null;t.mood(0);t.tune('lamp')}
     return
    }
    const n=b.t-b.stop;if(n<60){b.x+=(5640-b.x)*.09;b.roll+=2}
    if(n===58){t.emit('slam',5700,560);t.emit('rip',5700,480);t.shake(12);b.split=b.t;if(h){h.fixed=0;h.y=600;h.vx=0;h.pose='';h.f=-1}}
    if(n>120&&!b.s1&&t.quiet){b.s1=1;t.say('stoi',h)}else if(b.s1&&!b.s2&&t.quiet&&n>200){b.s2=n;t.say('stoi2',h)}else if(b.s2&&n>b.s2+90&&t.quiet)t.cut('rano')
   }},
  // Daylight, a magnifying glass, a queue.
  rano:{map:'c',at:1500,check:true,
   set(t){t.g.bare=1;cases(t);t.take(t.props('globus')[0]);t.put('polowki',2330,600);t.npc('hipolit',1660,undefined,{f:-1});t.npc('rownia',420,undefined,{f:1,hold:'lupa'});['widz1','widz2','widz3'].forEach((k,i)=>t.npc(k,40-i*70,undefined,{f:1}))},
   start(t,b){t.g.dusk=0;t.g.dark=0;t.mood(0);t.tune('lamp');t.free();heroes(t,p=>{p.hold=''});t.goal(CHAIR);t.say('urzad','rownia');b.q=0;b.n=gone(t);b.label=t.f['s4.label']||0},
   step(t,b){
    const r=t.who('rownia'),h=t.who('hipolit'),then=(k,who)=>{t.say(k,who);b.q++;b.w=b.t}
    const calm=t.quiet&&b.t-(b.w||0)>50
    if(b.q===0){if(b.t===100)t.walk(r,CASES[1]+60,2,1);if(b.t>250&&calm)then(b.n>=5?'puste':b.n>0?'czesc':'pelne',r)}
    else if(b.q===1&&calm){t.lock(1420,2400);t.cam({x:SHOES+30,k:.04});t.walk(r,SHOES-80,2.8,1);t.walk(h,SHOES+110,2.6,-1);b.q++;b.w=b.t;t.goal(SHOES)}
    else if(b.q===2&&(calm&&abs(r.x-SHOES+80)<30||b.t-b.w>900))then('te',r)
    else if(b.q===3&&calm){t.pose(r,'kneel');t.hush(1);b.q++;b.w=b.t}
    else if(b.q===4&&b.t-b.w>150){t.pose(r,'');t.hush(0);then('te2',r)}
    else if(b.q===5&&calm)then('te3','ja')
    else if(b.q===6&&calm){['widz1','widz2','widz3'].forEach((k,i)=>t.walk(t.who(k),SHOES-210-i*66,2.9,1));t.walk(r,2560,2.2);then('najgorszy',h)}
    else if(b.q===7&&calm&&b.t-b.w>200)then('tabliczka',h)
    else if(b.q===8&&calm){t.ask('Tabliczka',[['„Nie wiem”',1],['„Czyjeś”',2],['„Proszę nie czyścić”',3]]);b.q++;b.w=b.t}
    else if(b.q===9){const a=t.answer();if(a||b.t-b.w>260){b.label=a||1;t.f['s4.label']=b.label;t.save();t.emit('stamp',SHOES,540);b.q++;b.w=b.t}}
    else if(b.q===10&&b.t-b.w>40)then('t'+b.label,h)
    else if(b.q===11&&calm){t.walk(h,CHAIR,2.4,1);b.q++;b.w=b.t}
    else if(b.q===12&&(abs(h.x-CHAIR)<12||b.t-b.w>400)){t.take('krzeslo');h.hold='krzeslo4';t.emit('took',CHAIR,560);t.walk(h,SHOES+92,1.7,-1);b.q++;b.w=b.t}
    else if(b.q===13&&(abs(h.x-SHOES-92)<12||b.t-b.w>400)){h.hold='';t.put('krzeslo',SHOES+96,600,{f:-1});t.emit('knock',SHOES+96,600);t.walk(h,SHOES+170,1.6,-1);b.q++;b.w=b.t}
    else if(b.q===14&&calm&&b.t-b.w>90)then('krzeslo3','ja')
    else if(b.q===15&&calm)then('krzeslo4','ja')
    else if(b.q===16&&calm){b.last=b.t;b.q++;t.hush(1);t.g.still=1;t.cam({x:SHOES+50,y:470,k:.02,z:1.55})}
    else if(b.q===17&&b.t-b.last>210){t.hush(0);t.end()}
   }}
 }
})
// Somebody has to rob this place. If need be, the owner.
function helper(t,b,h){
 if(b.lone<0){const i=[0,1,2,3,4].find(i=>!b.done.includes(i)&&!b.bag.includes(i));if(i===undefined)return;b.lone=i;b.step=0;t.walk(h,CASES[i],4.2)}
 h.pose=''
 if(b.step===0&&abs(h.x-CASES[b.lone])<24){pickCase(t,b.lone,0);h.hold='lup1';t.emit('took',h.x,540);b.step=1;t.walk(h,WIN+20,4.2)}
 else if(b.step===1&&h.x<WIN+60){b.done.push(b.lone);h.hold='';t.emit('door',WIN,520);b.lone=-1}
 else if(!h.go&&b.t%20===0)t.walk(h,b.step?WIN+20:CASES[b.lone],4.2)
}
}
