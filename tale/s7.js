'use strict'
// Side chapter 7, open once the story has been finished. A table, no goal, and a chair of one's own.
{
const {sin,abs,min,max,sign}=Math
const L=640,R=1720,TOP=552,STEP=120
const stone=t=>(t.f.side||'stone')==='stone'
// Who lives on this side now, and one who does not and still has a place laid.
const HOME={stone:['bronia','dorota','bec'],bridge:['olek','rownia','pipa']}
const MAYBE=['kluska','zofia','lena','wit','hipolit','tragarz','sasiadka']
const lives=(t,k)=>k==='kluska'?(t.f.kl9==='caught')!==stone(t):(t.f['los.'+k]===1)===stone(t)
const spot=i=>L+60+i*STEP
function guests(t){const l=HOME[stone(t)?'stone':'bridge'],m=MAYBE.filter(k=>lives(t,k)).slice(0,5);return [l[0],m[0],l[1],m[1],m[2],l[2],m[3],m[4]].map(k=>k||'')}
function table(t){
 const all=guests(t);t.g.bare=1;t.g.stone=stone(t)?1:0;t.g.empty=[]
 t.put('stol7',(L+R)/2,600,{w:R-L,h:48,small:1,mid:1})
 all.forEach((k,i)=>{if(k)t.npc(k,spot(i),undefined,{f:i<4?1:-1,tag:'gosc7'}).back=1;else t.g.empty.push(spot(i))})
 // The chair that is always put out, whoever it is for.
 t.put('puste7',spot(8)+36,600,{w:60,mid:1,on:0,who:stone(t)?'olek':'dorota'})
 if((t.f.goose===1)===stone(t))t.npc('goose',L-90,undefined,{f:1,tag:'ges7'})
 ;[['sol7',1],['garnek7',4],['herbata7',7]].forEach(([k,i])=>t.put(k,spot(i)+50,TOP,{silk:1,keep:1,w:46,h:60,high:16,small:1,mid:1,v:0}))
}
const who=(t,x)=>t.s.players.filter(p=>p.tag==='gosc7').sort((a,b)=>abs(a.x-x)-abs(b.x-x))[0]
const ORDER={stone:[['bec','sol7'],['bronia','herbata7'],['dorota','garnek7']],bridge:[['rownia','sol7'],['pipa','garnek7'],['olek','herbata7']]}
// A pulled dish runs along the cloth and stops in front of somebody.
function dishes(t,b){
 for(const q of ['sol7','garnek7','herbata7'].map(k=>t.props(k)[0])){
  if(q.tug===t.s.tick){q.v=(sign(t.p.x-q.x)||1)*(5.5+min(5.5,abs(t.p.x-q.x)/42));q.run=1;t.emit('gust',q.x,q.y);b.n++}
  if(!q.v)continue
  q.x+=q.v;q.v*=.972;if(q.x<L+24||q.x>R-24){q.x=t.clamp(q.x,L+24,R-24);q.v*=-.6;t.emit('knock',q.x,q.y)}
  if(abs(q.v)>.35)continue
  q.v=0;const p=who(t,q.x),w=b.want;if(!q.run||!p)continue
  q.run=0;t.emit('tea',q.x,q.y)
  if(w&&w[1]===q.k){if(p.kind===w[0])done(t,b,p);else if(++b.miss<3)t.say('nie'+b.miss,p);else{t.say('dojdzie',p);b.pass={id:q.id,x:t.who(w[0])?.x??q.x};}}
  else t.say('wez'+(b.other++%3+1),p)
 }
 // After three tries the neighbours simply hand it on.
 const h=b.pass;if(h){const q=t.prop(h.id),d=h.x-q.x;if(b.t%4===0)q.x+=sign(d)*min(9,abs(d));if(abs(d)<12){b.pass=null;done(t,b,t.who(b.want[0]))}}
}
function done(t,b,p){if(!p)return;t.say('ma_'+p.kind,p);t.pose(p,'cheer');b.glad=p.id;b.gladAt=b.t;b.want=null;b.i++;b.miss=0;b.next=b.t+170;t.emit('coin',p.x,500)}
const chair=t=>t.props('krzeslo7')[0]

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'s7',name:'Niedziela',first:'stol',tune:'menu2',side:1,near:'ch9',knot:false,open:w=>w.ends.length>0,
 people:{tragarz:['Tragarz','#7e8fa8','cap',1.08],sasiadka:['Sąsiadka','#b7808a','bun']},
 maps:{a:{sky:'spur',name:'Niedziela',w:2300,solids:[[-200,600,2700,44,0]],hooks:[]}},
 tips:{postaw:'Postaw krzesło, gdzie chcesz: ATAK.',podaj:'Naczynia łapie się SZARFĄ. Jadą po obrusie.',siadz:'Usiądź, kiedy chcesz.'},
 lines:{
  jest:[['bronia','Z własnym krzesłem. Porządny człowiek.','proud']],
  jest2:[['olek','Jesteś! Znaczy: byłaś już przed chwilą.','joy']],
  przy_bronia:[['bronia','Dobre miejsce. Stąd nie widać, kto zmywa.','sly']],
  przy_dorota:[['dorota','Tu trochę wieje od wody, ale dla tego widoku warto.','relief']],
  przy_bec:[['bec','Przy kuchni! Kto siada przy kuchni, ten miesza.','joy']],
  przy_olek:[['olek','Trzymałem ci to miejsce! Nie wiedziałem które.','joy']],
  przy_rownia:[['rownia','Stoi krzywo. Proszę nie poprawiać.','relief']],
  przy_pipa:[['pipa','Obok mnie jest drożej. Dziś nie.','sly']],
  przy_kluska:[['kluska','A, prosiłem o kogoś, kto lubi gruszki.','hum']],
  przy_zofia:[['zofia','Siadaj, siadaj. Nikt tu nie biegnie.','relief']],
  przy_lena:[['lena','To miejsce Wita. On i tak chodzi dookoła.','hum']],
  przy_wit:[['wit','Czwarta noga się kiwa. Moja robota, nie ruszaj.','proud']],
  przy_hipolit:[['hipolit','Proszę nie siadać na łyżce! To zwykła łyżka. Ale moja.','proud']],
  przy_tragarz:[['tragarz','Usiądź. Ja postoję. A nie, też siedzę. Dziwne.','hum']],
  przy_sasiadka:[['sasiadka','Marchewka z ogródka. Krzywa, ale przynajmniej nigdzie nie ucieka.','joy']],
  chce_bec:[['bec','Kto ma sól?','ask']],
  chce_bronia:[['bronia','Herbata stanęła na drugim końcu. Jak zwykle.','hum']],
  chce_dorota:[['dorota','A mnie kto poda garnek? Ręce mam krótkie.','ask']],
  chce_rownia:[['rownia','Poproszę sól. Szczyptę. Równą.','focus']],
  chce_pipa:[['pipa','Garnek do mnie! Płacę jutro.','sly']],
  chce_olek:[['olek','Czy ktoś prosił o herbatę? To ja też poproszę.','joy']],
  ma_bec:[['bec','Prosto do ręki! Zatrudniam.','joy']],
  ma_bronia:[['bronia','Ciepła. Da się pić, da się żyć.','relief']],
  ma_dorota:[['dorota','Dziękuję. Postawię bliżej. Na tydzień.','relief']],
  ma_rownia:[['rownia','Rozsypało się. Ładnie wyszło.','joy']],
  ma_pipa:[['pipa','Zostało na dnie. Dno jest najlepsze.','joy']],
  ma_olek:[['olek','Złapane! Chwilę temu. Wszyscy widzieli?','proud']],
  nie1:[['sasiadka','To nie do mnie. Ale ładnie pachnie.','hum']],
  nie2:[['sasiadka','Dalej, dalej. Prawie.','joy']],
  dojdzie:[['sasiadka','Podajcie dalej. Tak będzie szybciej.','hum']],
  wez1:[['sasiadka','O. Nikt nie prosił, a miło.','joy']],
  wez2:[['sasiadka','Dokładka? Niech będzie.','joy']],
  wez3:[['sasiadka','Znowu do mnie. Nie narzekam.','joy']],
  czyje:[['ja','A to krzesło?','ask']],
  czyje1:[['bronia','Olka. Mówi, że będzie za chwilę.','sad'],['bronia','No to stoi.','relief']],
  czyje2:[['olek','Doroty. Pożyczyła i nie odebrała.','sad'],['olek','Więc musi przyjść.','relief']],
  ges:[['goose','Gę.','proud']],
  cisza:[['ja','Dobrze się tu siedzi.','relief']]
 },
 beats:{
  stol:{map:'a',at:240,check:true,
   set(t){table(t)},
   start(t,b){t.mood(0);t.tip('postaw',520);t.goal(1000);Object.assign(b,{i:0,n:0,miss:0,other:0,want:null,next:0,pass:null,glad:-1,set:0,dusk:0});t.g.dusk=0},
   step(t,b){
    const p=t.p;t.g.l=60;t.g.r=2100
    for(const q of t.all)q.hold=!b.set&&q===p?'krzeslo7':''
    if(b.t===50)t.say(t.g.stone?'jest':'jest2',t.g.stone?'bronia':'olek')
    if(!b.set)return void place(t,b)
    dishes(t,b)
    if(b.glad>=0&&b.t-b.gladAt===120){const q=t.s.players.find(q=>q.id===b.glad);if(q)t.pose(q,'');b.glad=-1}
    const list=ORDER[t.g.stone?'stone':'bridge']
    if(!b.want&&!b.pass&&b.i<3&&b.t>b.next){b.want=list[b.i];t.say('chce_'+b.want[0],b.want[0]);if(!b.i)t.tip('podaj',420);b.wantAt=b.t}
    if(b.want&&!b.pass&&b.t-b.wantAt>1500){const q=t.props(b.want[1])[0];b.pass={id:q.id,x:t.who(b.want[0]).x};t.say('dojdzie',who(t,q.x))}
    if(b.i>2&&!b.dusk){b.dusk=b.t;t.tip('siadz',420);t.goal(chair(t).x)}
    t.g.dusk=t.clamp(t.g.dusk+(b.dusk?1/500:1/9000),0,1)
    const e=t.props('puste7')[0]
    if(!b.ask&&t.use(e.x,'Krzesło')){b.ask=b.t;t.say('czyje',p)}
    if(b.ask&&b.t-b.ask===110)t.say(t.g.stone?'czyje1':'czyje2',t.g.stone?'bronia':'olek')
    if(t.who('ges7')&&t.use(t.who('ges7').x,'Gęś'))t.say('ges','ges7')
    if(b.dusk&&t.use(chair(t).x,'Usiądź',undefined,46)||b.dusk&&b.t-b.dusk>2700)t.go('wieczor')
   }},
  // Nothing happens here, and it may take as long as it likes.
  wieczor:{map:'a',at:1000,check:true,
   set(t){table(t);t.put('krzeslo7',1000,600,{w:60,mid:1});t.g.dusk=1},
   start(t,b){t.g.still=2;t.tip('');t.goal(null);t.hush(.4);const x=chair(t).x;t.all.forEach((p,i)=>{p.x=x+(i?-34*i:0);p.vx=0;p.hold='';p.act=null;p.pose='sit';p.f=1});b.x=x;t.cam({x:x+90,y:505,z:1.5,k:.02})},
   step(t,b){
    t.g.dusk=min(1,t.g.dusk+1/240);for(const p of t.all)p.pose='sit'
    // Close first. The chair with the lamp comes into the picture last.
    if(b.t===420)t.cam({x:b.x+(1180-b.x)*.4,y:480,z:1.1,k:.008})
    if(b.t===540){t.props('puste7')[0].on=1;t.emit('lampon',spot(8),500,{n:.5})}
    if(b.t===640)t.say('cisza',t.p)
    if(b.t===800&&t.who('ges7'))t.say('ges','ges7')
    if(b.t>1040)t.end()
   }}
 }
})
function place(t,b){
 const p=t.p,on=p.x>L+20&&p.x<R-20,x=Math.round(p.x)
 if(!(on&&(t.now('swing',e=>e.a===p.id&&e.k!=='scarf')||b.t>2400)||b.t>2700))return
 b.set=b.t;b.next=b.t+190;t.put('krzeslo7',t.clamp(x,L+40,R-40),600,{w:60,mid:1});t.tip('');t.goal(null);t.emit('knock',x,590);t.shake(2)
 const q=who(t,x);t.face(q,sign(x-q.x)||1);t.say('przy_'+q.kind,q)
}
}
