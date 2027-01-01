'use strict'
// Side chapter 3. One room, five dishes, every dish has a rule of its own. All rounds end by the clock, best scores stay.
{
const base=(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes
const {abs,min,max,sign,sin,cos,PI,floor,round}=Math
const MENU=['zupa','rece','tyci','sufit','para'],DX=k=>720+MENU.indexOf(k)*170
// What a very good round brings; nine marks out of ten, never more.
const TOP={zupa:9,rece:10,tyci:13,sufit:17,para:34},LONG={zupa:2000,rece:2100,tyci:2000,sufit:2100,para:2400}
const open=(w,k)=>k==='sufit'?w.done.includes('ch4'):k==='para'?w.done.includes('ch6'):true
const best=(f,k)=>f['s3.'+k]
const left=t=>MENU.filter(k=>open(t.w,k)&&best(t.f,k)===undefined)
const mark=(k,n)=>max(1,min(9,round(n/TOP[k]*9)))
const heroes=(t,f)=>t.all.forEach(f)
// Nobody is carried out of here on a plank.
const care=t=>heroes(t,p=>{if(p.hp<p.max*.35)p.hp=p.max*.35})
const boss=(t,x,y,o={})=>t.npc('bec',x,y,{f:-1,size:1.42,tag:'mama',...o})
const point=(t,b,n,x,y)=>{b.pts=max(0,b.pts+n);b.pop={n,x:round(x),y:round(y),at:b.t};t.emit(n>0?'coin':'knock',x,y,{n:0})}

// One round: rule, clock, bell, chalk.
function begin(t,b,k){
 b.pts=0;b.of=LONG[k];b.dish=k;b.best=best(t.f,k)??-1;t.g.bare=1;t.g.nosafe=1;t.mood(1);t.tune('inn');t.say('r_'+k,'bec');t.tip(k,560)
}
function ending(t,b,k){
 if(b.end)return true
 if(b.of-b.t===300)t.emit('bellbig',t.p.x,300)
 if(b.t<b.of)return false
 b.end=b.t;t.emit('whistle',t.p.x,300);t.emit('clap',t.p.x,400,{n:2});t.mood(0);t.g.haz=[];t.tip('',0);t.cue();t.free();t.mute()
 for(const p of t.foes)Object.assign(p,{team:0,npc:1,meek:1,stun:0,go:null,pose:'cheer',ai:{mode:'idle',t:0,phase:0,n:0}})
 const old=best(t.f,k);Object.assign(t.f,{['s3.'+k]:max(old||0,b.pts),'s3.last':k,'s3.pts':b.pts,'s3.rec':old!==undefined&&b.pts>old?1:0});t.save()
 return true
}
function leave(t,b){if(b.end&&b.t-b.end===130)t.cut('sala')}

// ---- 1. The floor is soup. Whoever slides out through a door pays.
const guests=['woznica1','furman1','bywalec']
function turnWagon(t,b,list){
 // The inn takes a corner now and then. Everything that floats goes along.
 const n=b.t%760;b.lean=b.lean||0;const d=floor(b.t/760)%2?-1:1
 if(n===470)t.say(d>0?'zakretP':'zakretL','bec'),t.emit('creak',750,300)
 const want=n>540&&n<720?d:0;b.lean+=(want-b.lean)*.06
 if(abs(b.lean)>.05)for(const p of list)if(p.ground===0&&!p.npc)p.vx+=b.lean*.2
}
// ---- 2. Nothing by hand. Plates ride past on a rope, the scarf takes them down, the head carries them.
const SEATS=[240,600,960],ROPE=404
const order=(t,b,i)=>{let n=floor(t.rnd()*5);if(b.want.includes(n))n=(n+2)%5;if(b.want.includes(n))n=(n+1)%5;b.want[i]=n;b.at[i]=b.t}
// ---- 3. A child's portion.
const tiny=p=>{if(p.st.size!==.5){p.st.size=.5;p.w=6.5;p.h=33}}
const SPOTS=[270,600,800,420,700,500]
function pea(t,b){const q=t.put('groch',240+t.rnd()*680,120,{silk:1,keep:1,small:1,high:9,w:18,h:18,vx:0,vy:0,n:floor(t.rnd()*3)});return q}
function roll(t,b,q,s){
 const heroHit=t.all.find(p=>p.act&&p.act.age>4&&p.act.age<17&&!['scarf','leash','whirl','swing','hold'].includes(p.act.k)&&(q.x-p.x)*p.f>-12&&abs(q.x-p.x)<58&&abs(q.y-p.y)<46)
 if(heroHit&&b.t-(q.hit||-99)>16){q.hit=b.t;q.vx=heroHit.f*(8+t.rnd()*2.5);q.vy=-5.5;t.emit('knock',q.x,q.y-9)}
 if(q.tug===t.s.tick){const p=t.p;q.vx=sign(p.x-q.x)*8;q.vy=-4}
 for(const p of t.s.players)if(!p.npc&&!p.dead&&abs(p.x-q.x)<17&&abs(p.y-q.y)<26&&abs(p.vx)>1.4&&(q.x-p.x)*p.vx>0){q.vx=p.vx*1.45;if(q.vy>=0&&q.y>590)q.vy=-1.6}
 const inside=s&&s.st!=='up'&&q.x>s.x+8&&q.x<s.x+s.w-8&&q.y>560
 q.vy+=.42;q.x+=q.vx;q.y+=q.vy;const fl=inside?592:600
 if(q.y>=fl){q.y=fl;q.vy=q.vy>3?-q.vy*.38:0;q.vx*=inside?.8:.985}
 if(q.x<150||q.x>1000){q.vx*=-.7;q.x=t.clamp(q.x,150,1000)}
 return inside
}
// ---- 5. Two on one rope, everybody else against it.
function pairUp(t,b){
 const d=b.pairs%2?-1:1,x=d>0?1230:100;b.pairs++
 const a=t.foe('sznur',x,undefined,{wait:30,sees:2000}),c=t.foe('sznur2',x+d*70,undefined,{wait:90,sees:2000});a.mate=c.id;c.mate=a.id;t.g.ties.push({a:a.id,b:c.id,len:130})
}
// Lying down is the only way to look at it.
function lie(t,b,x){heroes(t,(p,i)=>Object.assign(p,{x:x+i*46,y:599,vx:0,vy:0,act:null,guard:0,pose:'sleep',f:1}))}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'s3',side:1,near:'ch2',open:w=>w.done.includes('ch2'),name:'Pod Łopatkami',first:'sala',tune:'inn',knot:false,
 people:{gosc1:['Gość przy oknie','#8fa07a','straw'],gosc2:['Gość przy piecu','#b98a92','bun',.94],gosc3:['Gość przy drzwiach','#7f9ab8','beard',1.06]},
 foes:{
  woznica1:{...base.zbir,col:'#8fa07a',hat:'straw',hp:700,speed:.7,title:'Woźnica'},
  furman1:{...base.zbir,col:'#b5774a',hat:'cap',hp:700,speed:.7,title:'Furman',plans:[['jab1','jab2'],['launch']]},
  bywalec:{...base.osil,col:'#8c5a48',hat:'beard',hp:1400,poise:42,size:1.3,dmg:.6,title:'Stały bywalec'},
  okruch:{...base.zbir,col:'#c98f45',hat:'cap',hp:150,size:.5,speed:.72,dmg:.4,gap:110,title:'Mały furman'},
  okruch2:{...base.zbir,col:'#7f9ab8',hat:'beard',hp:190,size:.56,speed:.6,dmg:.45,gap:120,title:'Mały kowal'},
  rywal:{...base.elita,col:'#b5774a',hat:'cap',hp:4000,size:1.12,title:'Pan Dyszel'},
  sznur:{...base.zbir,col:'#c98f45',hat:'cap',hp:62,speed:.7,title:'Lewy'},
  sznur2:{...base.zbir,col:'#7f9a6a',hat:'straw',hp:62,speed:.7,title:'Prawy'}
 },
 maps:{
  a:{sky:'wagons',night:true,w:1900,solids:[[-100,600,2200,44,0]],hooks:[[1060,250]]},
  b:{sky:'wagons',night:true,w:1500,solids:[[300,600,900,60,4],[250,-200,50,640,0],[1200,-200,50,640,0],[430,474,150,16,1],[920,474,150,16,1]],hooks:[[750,290]]},
  c:{sky:'wagons',night:true,w:1500,solids:[[-100,600,1700,44,0]],hooks:[]},
  d:{sky:'wagons',night:true,w:1300,solids:[[90,600,1120,70,0]],hooks:[]},
  e:{sky:'wagons',night:true,w:1400,solids:[[-100,600,1600,60,0]],hooks:[]},
  f:{sky:'wagons',night:true,w:1500,solids:[[-100,600,1700,44,0],[640,462,220,16,1]],hooks:[]}
 },
 tips:{
  karta:'Podejdź do dania i uderz w dzwonek.',
  zupa:'Wypychaj gości za drzwi. Sama zostań.',
  rece:'SZARFA zdejmuje danie. Zanieś je temu, kto o nie woła.',
  tyci:'Groszek i gości na łyżkę, zanim pójdzie w górę.',
  sufit:'Łap kluski. Omijaj żelazka.',
  para:'Biegnij. Lina między wami podcina wszystkich.'
 },
 lines:{
  wstep:[['bec','Stolik dla głodnych czy dla walczących?','sly'],['ja','A jest różnica?','ask'],['bec','Walczący nie dostają obrusa.','proud']],
  wstep2:[['bec','Każda zupa ma zasadę. Zasady są głupie. Zupy są dobre.','proud'],['olek','A ja liczę punkty! Mam ołówek!','joy']],
  znowu:[['bec','O, wróciłaś. Obrusa dalej nie ma.','hum']],
  nowe:[['bec','Mam coś nowego na tablicy. Jeszcze nikt nie zemdlał.','sly']],
  zle:[['bec','Zapisuję kredą. Kreda się ściera, nie martw się.','hum']],
  srednio:[['bec','Przyzwoicie. Przy sąsiadach nie wstyd.','hum']],
  dobrze:[['bec','Dziewięć. Ładnie.','proud'],['ja','A czego brakło do dziesięciu?','ask'],['bec','Niczego. Dziesiątkę trzymam na kiedyś.','sly']],
  dobrze2:[['bec','Dziewięć. Dziesiątka już wydana. Sama wiesz komu.','sly']],
  rekord:[['olek','Rekord! Mój jest o jeden mniejszy.','joy'],['ja','Znowu o jeden?','anger'],['olek','Nie wiem, jak ja to robię.','hum']],
  wybiore:[['bec','Ktoś, kto tyle myśli nad kartą, dostaje to, co się kończy.','sly']],
  jutro:[['bec','Tego jeszcze nie umiem podać. Zajrzyj, jak przejedziemy kawałek.','hum']],
  sufitnie:[['ja','Co jest nad tą płachtą?','ask'],['bec','Sufit. Na stojąco nie pokazuję.','focus']],
  dyszel:[['dyszel','Ja tu tylko na kompot.','hum'],['bec','Kompotu nie ma od czwartku.','resign'],['dyszel','Wiem. Czekam.','proud']],
  olek:[['olek','Wczoraj grałem sam ze sobą. Przegrałem o jeden.','resign']],
  koniec:[['bec','Karta się skończyła. Głupszych zasad już nie mam.','relief']],
  r_zupa:[['bec','Pomidorowa. Podłoga też. Kto wyjedzie za drzwi, ten płaci!','joy']],
  r_rece:[['bec','Drugie podaje się bez rąk. Ręce są do bicia.','proud']],
  r_tyci:[['bec','Porcja dziecięca. Wszystko małe oprócz mnie.','sly']],
  r_sufit:[['bec','Ogórkowa do góry nogami! Trzymaj się podłogi — dopóki jest na dole.','proud']],
  r_para:[['bec','Dziś podaję na sznurku. Ty z jednej, ja z drugiej, reszta przez środek.','focus']],
  r_para2:[['bec','Dziś podaję na sznurku. Wy we dwoje, reszta przez środek.','focus']],
  zakretP:[['bec','Skręcamy w prawo! Trzymać talerze!','joy']],zakretL:[['bec','Skręcamy w lewo! Trzymać się czegoś!','joy']],
  placisz:[['bec','Iga też płaci! Powrót kominem!','joy']],placisz2:[['ja','Komin też jest z zupy?!','fear'],['bec','Teraz już tak.','sly']],
  zpowrotem:[['furman1','Dzień dobry ponownie.','hum']],zpowrotem2:[['woznica1','Zapłaciłem, mogę się bić dalej.','proud']],zpowrotem3:[['bywalec','Ja tu mam stały rachunek.','proud']],
  lapy:[['bec','Ręce!','anger']],lapy2:[['bec','Znowu ręce! Ten talerz miał rodzinę!','anger']],
  nieto:[['gosc1','To nie moje, ale już polizałem.','hum']],nieto2:[['gosc2','Prosiłam co innego. Zjem z grzeczności.','resign']],nieto3:[['gosc3','Nie to. Zostaw. Następne też nie to, ale zostaw.','hum']],
  pan:[['gosc2','A ja poproszę to, co tam jedzie. To żółte.','joy']],
  olekjedzie:[['olek','Ja tylko liczę punkty! Proszę mnie nie zamawiać!','fear']],
  olekpodany:[['gosc2','Myślałam, że będzie z musztardą.','resign'],['olek','Trzy punkty. Za mnie. No proszę.','proud']],
  tfu1:[['bec','Tfu. Furman. Znowu niedomyty.','anger']],tfu2:[['bec','Tfu. Kowal. Zgrzyta.','anger']],tfuja:[['bec','Tfu. Iga. Smakuje regulaminem.','sly']],
  groszek:[['bec','Groszek. Nareszcie ktoś słucha.','joy']],pusto:[['bec','Pusta łyżka. Tak się nie karmi dorosłych.','anger']],
  obracam:[['bec','Ja stoję normalnie. To wy wisicie.','proud']],
  lustro:[['bec','A teraz obracam jeszcze wóz. Lewo jest tam, gdzie prawo!','sly']],
  mojakluska:[['bec','Dyszel, zostaw! To kluska Igi!','anger']],
  komplet:[['bec','Komplet! Oboje naraz!','joy']],
  zamykam:[['bec','Zamykam! Kto może chodzić, ten wychodzi!','focus']],
  jedno:[['bec','Zostało jedno danie. Nie ma go na tablicy.','hum'],['ja','Też głupie?','sly'],['bec','To akurat nie. Chodź na środek.','focus']],
  hop:[['bec','Obie łopatki. Ładnie leżysz. A teraz oczy do góry.','proud']],
  gora1:[['ja','…O.','awe'],['bec','No. Prawda?','relief'],['ja','To wszystko goście?','ask'],['bec','Wszyscy, którzy tu leżeli.','proud']],
  gora2:[['ja','To po to kładzie pani ludzi?','hum'],['bec','Prosiłam grzecznie. Dwa lata. Nikt się nie położył.','sad'],['bec','A na stojąco nikt nie patrzy w sufit.','hum']],
  gora3:[['bec','Tu jest miejsce na ciebie. Co ci namalować?','hum']],
  gora4:[['bec','Proszę. Wyżej nie sięgam, więc niczego nie wymazuj.','proud'],['ja','A to puste, w samym środku?','ask'],['bec','Moje.','sad']],
  gora5:[['bec','Malowałam ze stołu. Z podłogi nigdy jeszcze nie patrzyłam.','sad'],['ja','To niech się pani położy.','hum'],['bec','Sama? Sama to się kładzie spać.','sad']],
  gora6:[['olek','A sufit? Ile na dziesięć?','ask'],['bec','Dziewięć. Przecieka.','hum']],
  lez:[['ja','Tam jest Dyszel. Leżał tu cztery razy.','awe'],['bec','Mówi, że po kompot.','sly']],
  lez2:[['ja','Mój rysunek już trochę przysechł.','sly'],['bec','Nie gap się na swoje. Tu leży sto osób.','proud']]
 },
 beats:{
  // The dining room: a counter with bells, a board, a ceiling that is none of your business.
  sala:{map:'a',at:260,check:true,
   set(t){
    t.g.bare=1;const back=t.f['s3.last'];boss(t,back?DX(back)-70:640,undefined,{hold:'ladle2'});t.npc('olek',470,undefined,{f:1,pose:'sit'});t.npc('dyszel',372,undefined,{f:1,pose:'sit'}).hold='kubek'
    if(back)t.p.x=DX(back)-150
   },
   start(t,b){
    const f=t.f,k=f['s3.last'],todo=left(t);t.mood(0);t.tune('inn');t.free();b.still=0;b.jump=0
    if(k){
     heroes(t,(p,i)=>{p.x=DX(k)-150-i*46;p.f=1})
     b.got=mark(k,f['s3.pts']);b.gk=k;b.say=f['s3.rec']?'rekord':b.got>=9?(f.bec===10?'dobrze2':'dobrze'):b.got>=5?'srednio':'zle';delete f['s3.last'];t.save()
    }else b.say=todo.length&&f['s3.leze']?'nowe':f['s3.leze']||f['s3.zupa']!==undefined?'znowu':'wstep'
    b.next=todo[0]||'';b.fin=!f['s3.leze']&&(!todo.length||MENU.filter(k=>best(f,k)!==undefined).length>=3)
    t.goal(b.next&&!b.fin?DX(b.next):1700)
   },
   step(t,b){
    const m=t.who('mama'),p=t.p
    if(b.t===(b.gk?70:40)){t.say(b.say,b.say==='rekord'?'olek':m);if(b.gk){b.chalk=b.t;t.emit('knock',DX(b.gk),380)}}
    if(b.say==='wstep'&&b.t>330&&t.quiet&&!b.w2){b.w2=1;t.say('wstep2',m);t.tip('karta',700)}
    if(b.fin&&b.t>200&&t.quiet)return t.go('lopatki')
    if(b.fin)return
    if(b.lie){
     t.g.still=1;lie(t,b,1060);t.g.up=min(1,(t.g.up||0)+.03);const n=b.t-b.lie
     if(n===70)t.say(t.rnd()<.5?'lez':'lez2',m)
     if(n>470){b.lie=0;t.g.still=0;t.cam();heroes(t,p=>{p.pose=''})}
     return
    }
    if(t.g.up)t.g.up=max(0,t.g.up-.05)
    if(b.t%150===20&&!m.go&&!b.lie)t.walk(m,t.clamp(p.x+(p.x>1000?-110:110),640,1470),1.7,sign(p.x-m.x)||-1)
    for(const k of MENU)if(t.use(DX(k),'Dzwonek',undefined,62)){
     if(!open(t.w,k)){t.say('jutro',m);continue}
     t.emit('bellbig',DX(k),540);b.ring=k;return t.cut(k)
    }
    if(t.use(372,'Dyszel'))t.say('dyszel','dyszel')
    if(t.use(480,'Olek'))t.say('olek','olek')
    if(t.f['s3.leze']&&t.use(1590,'Połóż się',undefined,48)){b.lie=b.t;t.mute();return}
    if(t.now('hook')||p.ground<0&&p.y<430&&!b.peek){if(!b.peek&&t.quiet){b.peek=1;t.say('sufitnie',m)}}
    b.still=abs(p.vx)<.5&&t.quiet?b.still+1:0
    // Whoever cannot decide is served.
    if(b.still>1500){b.still=0;if(b.next){t.say('wybiore',m);b.pick=b.t}else{t.say('koniec',m);b.out=b.t}}
    if(b.pick&&b.t-b.pick===150)t.cut(b.next)
    if(t.use(1740,'Wyjdź',undefined,70)||p.x>1840||b.out&&b.t-b.out>160)t.end()
   }},
  zupa:{map:'b',at:700,check:true,
   set(t){boss(t,1000,473,{hold:'ladle2'})},
   start(t,b){begin(t,b,'zupa');t.lock(-240,1740);t.crew(2);t.cam({x:750,y:372,k:.1,z:.98});b.n=0;b.back=0;b.next=30},
   step(t,b){
    if(ending(t,b,'zupa')){b.lean=(b.lean||0)*.9;return leave(t,b)}
    care(t);turnWagon(t,b,t.s.players)
    const all=t.foes;if(all.length<3&&b.t>=b.next){
     const k=b.n%4===3?'bywalec':guests[b.n%2],f=t.foe(k,[560,900,720,820,620][b.n%5],90,{wait:50,sees:2000});b.n++;b.next=b.t+80;t.emit('smoke',f.x,120)
     if(b.n>3&&b.n%3===1&&t.quiet)t.say(k==='bywalec'?'zpowrotem3':k==='furman1'?'zpowrotem':'zpowrotem2',f)
    }
    for(const p of all){
     // The guests put their feet down when they want to stay.
     if(!p.stun&&p.ground>=0&&(p.x<370||p.x>1130))p.vx+=(p.x<750?1:-1)*.2
     if(p.x<262||p.x>1238||p.y>760){if(t.s.roster[p.by]&&t.s.time-p.byAt<320)point(t,b,p.kind==='bywalec'?3:1,t.clamp(p.x,300,1200),500);t.emit('splash',p.x,560);t.emit('door',p.x,520);if(b.pts>1&&t.p.held===p.id)t.p.held=-1;t.gone(p)}
    }
    heroes(t,p=>{if(p.x<262||p.x>1238||p.y>760){
     Object.assign(p,{x:750,y:110,vx:0,vy:2,stun:0,kd:0,down:0,act:null,inv:70,ground:-1,dash:0,chase:-1});point(t,b,-1,750,240);t.emit('smoke',750,130);t.emit('splash',750,200);b.back++;if(b.back<3)t.say(b.back===1?'placisz':'placisz2','bec')}})
   }},
  rece:{map:'c',at:560,check:true,
   set(t){boss(t,1230,undefined,{hold:'ladle2',pose:''});SEATS.forEach((x,i)=>t.npc('gosc'+(i+1),x+34,undefined,{f:-1,pose:'sit',tag:'g'+i}))},
   start(t,b){begin(t,b,'rece');t.g.l=60;t.g.r=1440;t.cam({x:750,y:372,k:.1,z:.98});b.want=[-1,-1,-1];b.at=[0,0,0];b.has=[-1,-1];b.bad=0;b.rk=0;order(t,b,0);order(t,b,1);order(t,b,2)},
   step(t,b){
    if(b.end)return leave(t,b)
    if(ending(t,b,'rece')){b.want=[-1,-1,-1];for(const p of t.all)p.hold='';return}
    care(t)
    const v=1.7+b.t/2600,gap=round(150/v)
    if(b.t%gap===1&&b.t<b.of-200){
     // Every second plate is one that somebody asked for.
     const wish=b.want.filter(n=>n>=0&&n<5),n=t.rnd()<.55&&wish.length?wish[floor(t.rnd()*wish.length)]:floor(t.rnd()*5)
     t.put('danie',1470,ROPE,{n,silk:1,high:16,w:44,h:40})
    }
    // Somebody sat down in the wrong basket.
    if(b.t===1850){b.want[1]=9;b.at[1]=b.t;t.say('pan','g1');b.o=t.put('danie',1470,ROPE,{n:9,silk:1,high:20,w:50,h:60,who:'olek'}).id}
    if(b.t===1990&&t.prop(b.o))t.say('olekjedzie')
    for(const q of t.props('danie')){
     if(t.got(q.id)){const p=t.all.slice().sort((a,c)=>abs(a.x-q.x)-abs(c.x-q.x))[0];b.has[p.id]=q.n;p.hold='danie'+q.n;t.take(q.id);t.emit('took',p.x,p.y-60);continue}
     q.x-=v;if(q.x<30){t.take(q.id);if(q.n===9&&b.want[1]===9)b.o=t.put('danie',1470,ROPE,{n:9,silk:1,high:20,w:50,h:60,who:'olek'}).id}
    }
    heroes(t,p=>{
     const n=b.has[p.id];if(p.hold==='')b.has[p.id]=-1
     if(t.now('swing',e=>e.a===p.id&&!['scarf','grab','throw'].includes(e.k))){
      if(n>=0){b.has[p.id]=-1;p.hold='';t.emit('rip',p.x,p.y-70);t.emit('crack',p.x+p.f*20,p.y-60);point(t,b,-1,p.x,p.y-110)}
      if(t.quiet&&b.t-(b.rkat||-400)>240){b.rkat=b.t;b.rk++;t.say(b.rk%2?'lapy':'lapy2','mama')}
      return
     }
     if(n<0)return
     const i=SEATS.findIndex(x=>abs(p.x-x)<62);if(i<0||p.ground<0||b.want[i]<0)return
     b.has[p.id]=-1;p.hold='';const g=t.who('g'+i),ok=b.want[i]===n;b.eat=b.eat||[0,0,0];b.eat[i]=b.t;b.ate=b.ate||[0,0,0];b.ate[i]=n
     if(n===9){const o=t.npc('olek',SEATS[i]-34,undefined,{f:1,pose:'sit'});b.ol=o.id;b.want[1]=-1;b.o=0}
     if(ok){point(t,b,n===9?3:1,g.x,g.y-110);t.emit('eat',g.x,g.y-60);t.pose(g,'cheer');if(n===9)t.say('olekpodany',g);order(t,b,i);b.at[i]=b.t+50}
     else{b.bad++;t.emit('knock',g.x,g.y-50);if(t.quiet&&b.t-(b.nt||-999)>500){b.nt=b.t;t.say(['nieto','nieto2','nieto3'][i],g)};if(n===9)b.want[1]=floor(t.rnd()*5);order(t,b,i);b.at[i]=b.t+50}
    })
    for(let i=0;i<3;i++){const g=t.who('g'+i);if(g?.pose==='cheer'&&b.eat&&b.t-b.eat[i]>70)g.pose='sit'}
   }},
  tyci:{map:'d',at:560,check:true,
   set(t){t.put('mama3',650,560,{who:'bec',high:135});heroes(t,tiny)},
   start(t,b){begin(t,b,'tyci');heroes(t,tiny);t.lock(130,1010);t.crew(1);t.cam({x:650,y:456,k:.1,z:1.12});b.n=0;b.i=0;b.next=60;b.sp=t.solid(SPOTS[0],590,190,10,1,{look:'none'}).id;b.sx=SPOTS[0];b.st='down';b.sat=0;b.sy=590;for(let i=0;i<5;i++)pea(t,b)},
   step(t,b){
    heroes(t,tiny)
    const f=t.floor(b.sp),s=f&&{x:f.x,w:f.w,st:b.st}
    if(ending(t,b,'tyci')){for(const q of t.props('groch'))roll(t,b,q,null);return leave(t,b)}
    care(t)
    if(t.foes.length<2&&b.t>=b.next){const o=t.foe(b.n%3===2?'okruch2':'okruch',b.n%2?960:220,300,{wait:60,sees:2000});b.n++;b.next=b.t+110;t.emit('land',o.x,600)}
    const peas=t.props('groch');for(const q of peas)if(!q.on)q.in=roll(t,b,q,s)?1:0
    if(peas.length<6&&b.t%46===0)pea(t,b)
    // The spoon waits, trembles, goes up, comes back somewhere else.
    const n=b.t-b.sat
    if(b.st==='down'&&n===300){t.emit('creak',f.x+95,560);b.shake=1}
    if(b.st==='down'&&n>360){b.st='up';b.shake=0;b.sat=b.t;for(const q of peas)if(q.in){q.on=1;q.ox=q.x-f.x}t.emit('gust',f.x+95,500)}
    if(b.st==='up'){b.v=f.y<400?0:min(5,(b.v||0)+.16);t.move(f,f.x+(646-f.x)*.06,f.y-b.v);for(const q of peas)if(q.on){q.x=f.x+q.ox;q.y=f.y+2}
     if(f.y<396&&n>50)bite(t,b,f,peas)}
    if(b.st==='back'){const to=SPOTS[b.i%SPOTS.length];t.move(f,f.x+(to-f.x)*.06,n>40?min(590,f.y+6):f.y);if(f.y>=590&&abs(f.x-to)<3){b.st='down';b.sat=b.t;t.emit('land',f.x+95,592)}}
    b.sx=f.x;b.sy=f.y
   }},
  sufit:{map:'e',at:640,check:true,
   set(t){t.put('mama4',1080,150,{who:'bec',high:0})},
   start(t,b){begin(t,b,'sufit');t.g.l=110;t.g.r=1290;t.cam({x:700,y:372,k:1,z:.98});b.d=0;b.mir=0;const p=t.foe('rywal',980,undefined,{meek:1,sees:0});b.dy=p.id},
   step(t,b){
    if(ending(t,b,'sufit'))return leave(t,b)
    care(t)
    if(b.t===150){b.flip=b.t;t.emit('creak',700,300);t.emit('bellbig',700,300);t.shake(8)}
    if(b.t===330)t.say('obracam','bec')
    if(b.t===1650)t.say('lustro','bec')
    if(b.t===200){const m=t.props('mama4')[0];m.y=594;m.high=150}
    if(b.t===1810)t.props('mama4')[0].x=320
    if(b.t===1760){b.mir=b.t;t.emit('creak',700,300);t.shake(8)}
    const hard=b.t>1200?1:0
    if(b.t>250&&b.t%(hard?34:42)===0&&b.t<b.of-110){const n=t.rnd()<.2?1:0;t.put('spada',170+t.rnd()*1060,190,{n,v:2.2+t.rnd()*1.2,small:1})}
    if(b.t>420&&b.t%(hard?110:150)===0&&b.t<b.of-120)t.threat({k:'zelazko',x:t.clamp(t.p.x+t.p.vx*22+(t.rnd()-.5)*120,150,1250),y:500,h:100,w:70,warn:58,live:8,dmg:12})
    const r=t.s.players.find(p=>p.id===b.dy),list=t.props('spada')
    for(const q of list){
     q.y+=q.v;q.v+=.02
     const p=[...t.all,...r?[r]:[]].find(p=>!p.stun&&abs(p.x-q.x)<34&&q.y>p.y-p.h-12&&q.y<p.y+6)
     if(p){t.take(q);if(p===r){b.d++;t.emit('eat',q.x,q.y-30,{a:p.id});if(b.d===3&&t.quiet)t.say('mojakluska','bec')}else point(t,b,q.n?2:1,q.x,q.y-20)}
     else if(q.y>600){t.take(q);t.emit('splash',q.x,596)}
    }
    if(r&&!r.stun){const q=list.filter(q=>q.y>230).sort((a,c)=>abs(a.x-r.x)-abs(a.x-t.p.x)-abs(c.x-r.x)+abs(c.x-t.p.x))[0];if(q&&b.t%8===0)t.walk(r,q.x,2.4)}
   }},
  para:{map:'f',at:640,check:true,
   set(t){if(t.all.length<2)boss(t,820,undefined)},
   start(t,b){begin(t,b,'para');t.lock(80,1250);t.crew(2);t.cam({x:690,y:392,k:.1,z:1});b.pairs=0;b.next=50;b.side=1;b.cnt=0
    const m=t.who('mama'),a=t.all;if(m)t.g.ties=[{a:a[0].id,b:m.id,len:250}];else{t.g.ties=[{a:a[0].id,b:a[1].id,len:250}];t.say('r_para2',a[1])}b.m=m?m.id:a[1]?.id},
   step(t,b){
    if(ending(t,b,'para')){t.g.ties=t.g.ties.slice(0,1);return leave(t,b)}
    care(t)
    if(t.foes.length<3&&b.t>=b.next){pairUp(t,b);b.next=b.t+150}
    t.g.ties=t.g.ties.filter((q,i)=>!i||t.s.players.some(p=>p.id===q.a&&!p.dead)&&t.s.players.some(p=>p.id===q.b&&!p.dead))
    const p=t.p,m=t.s.players.find(q=>q.id===b.m);if(!m)return
    // She always wants the crowd between the two of you.
    if(m.npc&&b.t%20===0){const f=t.foes.filter(o=>!o.stun).sort((a,c)=>abs(a.x-p.x)-abs(c.x-p.x))[0];if(f&&abs(f.x-p.x)<420)b.side=sign(f.x-p.x)||b.side;t.walk(m,t.clamp(p.x+b.side*235,110,1220),5.4)}
    const l=min(p.x,m.x),r=max(p.x,m.x),v=abs(p.vx)>abs(m.vx)?p.vx:m.vx
    if(r-l>110&&abs(v)>1.6&&abs(p.y-m.y)<90)for(const o of t.foes)if(o.x>l+16&&o.x<r-16&&o.ground>=0&&o.y>560&&!o.stun&&!o.inv&&!o.down&&t.time-(o.cut||-99)>40){
     o.cut=t.time;t.hurt(o,{dmg:20,kx:sign(v)*5,ky:-8,stun:46,kd:1,by:p.id});const own=[p,m].some(q=>!q.npc&&abs(q.vx)>2.4&&!q.stun&&q.act?.k!=='hurt');if(own)point(t,b,1,o.x,o.y-100);t.emit('whip',o.x,o.y-20,{a:p.id});b.cnt++
     const c=t.s.players.find(q=>q.id===o.mate&&!q.dead);if(c&&t.time-(c.cut||-99)<60&&own){point(t,b,1,c.x,c.y-130);if(t.quiet&&b.t-(b.kat||-500)>400){b.kat=b.t;t.say('komplet','bec')}}
     }
   }},
  // Closing time.
  lopatki:{map:'a',at:760,check:true,
   set(t){t.g.bare=1;boss(t,1000,undefined);t.npc('olek',470,undefined,{f:1,pose:'sit'});t.npc('dyszel',372,undefined,{f:1,pose:'sit'}).hold='kubek'},
   start(t,b){t.mood(0);t.free();const m=t.who('mama');m.hold='';t.walk(m,1000,1.9,-1);t.say('zamykam',m);t.goal(1000);b.x=1060;b.th=0},
   step(t,b){
    const m=t.who('mama'),d=t.who('dyszel'),o=t.who('olek'),p=t.p
    if(b.t===60&&d){d.pose='';t.walk(d,-160,1.8)}
    if(d&&d.x<-120)t.gone(d)
    t.g.dim=min(1,(t.g.dim||0)+.006);if(b.t===170)t.tune('lamp')
    if(b.t===260&&!b.th){t.pose(o,'doze');t.say('jedno',m)}
    if(!b.th){
     const hit=t.now('swing',e=>e.a===p.id&&e.k!=='scarf')&&t.near(p,m,150)
     if(b.t>300&&(t.use(m.x,'Zapasy',undefined,110)||hit||t.near(p,m,58)||b.t>1100)){b.th=b.t;t.g.still=1;t.hold();t.mute();b.fx=p.x;b.fy=p.y;t.face(m,p);t.emit('grip',p.x,p.y-40,{a:m.id});m.pose='carry'}
     return
    }
    const n=b.t-b.th
    // Up over her head, once around, and down as one puts down a full tray.
    if(n<=78){
     const X=m.x,u=min(1,n/26),w=n<26?0:min(1,(n-26)/52),y1=600-150
     Object.assign(p,n<26?{x:b.fx+(X-b.fx)*u,y:b.fy+(y1-b.fy)*u}:{x:X+sin(w*PI*2.5)*62*(w<.9?1:1),y:y1+(599-y1)*w**2.4},{vx:0,vy:0,ground:-1,act:null,pose:n<60?'flail':'sleep',inv:20})
     if(n===78){b.x=round(p.x);t.emit('slam',p.x,600,{a:m.id});t.shake(9);m.pose='';t.say('hop',m)}
     return
    }
    lie(t,b,b.x);if(b.up===undefined){b.up=0;t.walk(m,b.x-86,1.6,1)}
    if(n===150)t.pose(m,'kneel')
    if(n>200)t.g.up=min(1,(t.g.up||0)+.022)
    if(n===250){t.hush(1);b.q=0}
    if(n<300)return
    // One thing after another, with time to look in between.
    const seq=['gora1','','gora2','','gora3','ask','gora4','','gora5','','gora6','end']
    if(!t.quiet)return void(b.pause=0)
    b.pause=(b.pause||0)+1;const k=seq[b.q]
    if(k===''){if(b.pause>(b.q===3?60:45)){b.q++;b.pause=0}return}
    if(k==='ask'){
     if(!b.asked){b.asked=1;t.ask('Kreda czeka',[['Szarfę',1],['Kapustę',2],['Rozbity talerz',3]]);return}
     const a=t.answer();if(a||b.pause>200){b.pick=a||1;t.f['s3.znak']=b.pick;t.save();b.drawn=b.t;t.emit('stamp',p.x,300);b.q++;b.pause=0;t.hush(0)}return
    }
    if(k==='end'){if(b.pause>90&&!b.bye){b.bye=1;t.f['s3.leze']=1;t.save();t.end()}return}
    if(b.pause>(b.q===6?50:14)){if(k==='gora6'&&o)t.pose(o,'sit');t.say(k,k==='gora6'?o:m);b.q++;b.pause=0}
   }}
 }
})
// What the spoon brought. Vegetables go down, people come back.
function bite(t,b,f,peas){
 let n=0,who='';const c=f.x+f.w/2
 for(const q of peas)if(q.on){n++;t.take(q)}
 for(const p of t.s.players)if(!p.npc&&!p.dead&&abs(p.x-c)<115&&p.y<f.y+40&&p.y>f.y-120){
  const d=p.id%2?1:-1;t.push(p,d*(9+t.rnd()*3),-6);p.stun=t.s.roster[p.id]?20:52;p.act=null
  if(t.s.roster[p.id])who='tfuja';else{n+=3;who=who==='tfuja'?who:p.kind==='okruch2'?'tfu2':'tfu1'}
  t.emit('splash',p.x,p.y-20)
 }
 if(n)point(t,b,n,650,230);t.emit(n?'eat':'knock',650,250);b.chew=b.t
 if(t.quiet)t.say(who||(n?'groszek':'pusto'),'bec')
 b.i++;b.v=0;b.st='back';b.sat=b.t
}
}
