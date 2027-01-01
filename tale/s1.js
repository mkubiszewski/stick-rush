'use strict'
// Side chapter 1. One guard who cannot be beaten. She walks by place(), everybody she throws out flies by toss().
{
const {sin,cos,abs,min,max,sign,floor,PI}=Math
const GATE=760,DOOR=4110,GAPS=[[2860,2950],[3470,3570]],POSTS=[760,1640,2480,3240],TABLE=430,SCARE=1500
const HIDE=[[3090,3180,3270],[2520,2610,2700],[1860,1950,2040],[1220,1310,1400]]
const goose=t=>t.who('ges')
const byId=(t,id)=>t.s.players.find(p=>p.id===id)
// Small birds hop over whatever is missing.
const hop=x=>{for(const [l,r] of GAPS){const c=(l+r)/2,w=(r-l)/2+36,u=(x-c)/w;if(abs(u)<1)return (1-u*u)*62}return 0}
function place(p,x,y){const d=x-p.x;p.x=x;p.y=y??600-hop(x);p.vx=abs(d)>.2?sign(d)*.9:0;p.vy=0;p.act=null;p.go=null;if(abs(d)>.2)p.f=sign(d)}
const roll=(p,X,v)=>{const d=X-p.x;place(p,abs(d)<=v?X:p.x+sign(d)*v);return abs(d)<=v}
const say=(t,k)=>{t.emit('goose',goose(t).x,560);t.say(k||'ge',goose(t))}
// ---- Thrown out, politely and always in the same way.
function toss(t,p,X,Y){
 const g=t.g;g.out??=[];if(!p||p.dead||g.out.some(q=>q.id===p.id))return false
 g.out.push({id:p.id,n:0,x:p.x,y:p.y,X,Y:Y??t.y(X)??600});p.act=null;p.dash=0;p.guard=0;t.pose(p,'flail');t.emit('goose',p.x,p.y-30);t.emit('rip',p.x,p.y);g.thrown=(g.thrown||0)+1;return true
}
function outs(t){
 const g=t.g;if(t.time%60===0)t.heal(.2);if(!g.out?.length)return
 for(const q of g.out){
  const p=byId(t,q.id);if(!p){q.n=99;continue}
  q.n++;const k=min(1,max(0,q.n-18)/42),e=k
  p.x=k?q.x+(q.X-q.x)*e:q.x+sin(q.n*1.9)*5;p.y=q.y+(q.Y-q.y)*e-sin(k*PI)*190-(k?0:12);p.vx=p.vy=0;p.ground=-1;p.stun=0;p.act=null;p.dash=0;p.inv=max(p.inv,8);p.jumps=2
  if(q.n===18)t.emit('gust',p.x,p.y)
  if(k===1){t.pose(p,'');p.y=q.Y-1;p.vy=1;p.f=sign(q.x-q.X)||1;t.emit('stamp',p.x,p.y);q.n=99;p.calmer=t.time+46}
 }
 g.out=g.out.filter(q=>q.n<99)
}
const flying=(t,p)=>!!t.g.out?.some(q=>q.id===p.id)
// Whoever has just landed may shake his head in peace.
const fresh=(t,p)=>flying(t,p)||p.calmer>t.time
// Nobody lays a hand on her. Nor a scarf.
function rude(t,X){
 const q=goose(t);if(!q||q.hide)return false;let hit=false
 for(const p of t.all){
  if(flying(t,p)||abs(p.y-q.y)>150)continue
  const d=abs(q.x-p.x),fist=t.now('swing',e=>e.a===p.id&&e.k!=='scarf'),silk=t.now('lash',e=>e.a===p.id)
  if((fist&&d<130||silk&&d<350)&&(q.x-p.x)*p.f>-20){q.f=sign(p.x-q.x)||1;t.g.bite=t.time;toss(t,p,typeof X==='function'?X(p):X);hit=true}
 }
 return hit
}
// What a hero carries through this story is told by three flags of the visit.
function dress(t){const g=t.g;for(const p of t.all)p.hold=g.sheet||g.hat||g.cup||g.fire?'rzeczy':''}
const moving=p=>abs(p.vx)>.7||p.ground<0||!!p.act||p.dash>0
function camp(t,cups=2){t.put('stolik',TABLE,600,{n:cups,w:70});t.put('woz',200,600,{w:150});t.npc('bronia',362,undefined,{f:1,pose:'sit'});t.put('ogien',502,600,{small:1})}
function yard(t){
 t.put('adres',588,600);t.put('brama',GATE,600,{w:60})
 for(const x of [1010,1230,1700,2140])t.put('grzadka',x,600,{small:1,n:x%7})
 t.put('strach',SCARE,600,{hat:t.g.hat?0:1,small:1});t.put('strach',2010,600,{small:1,n:1})
 for(const x of [2370,2600])t.put('pranie',x,600,{w:190,small:1})
 t.put('chata',DOOR+40,600,{w:260});for(const x of POSTS)if(x!==GATE)t.put('latarnia',x,600,{small:1})
}
const ducks=(t,f)=>{for(let i=1;i<=6;i++)if(i!==4)t.put('kaczka',f(i),600,{i,small:1,f:1})}
const inside=t=>{t.put('garnki',240,470,{silk:1,keep:1,high:0,w:40,h:34,small:1});t.put('kotara',420,600,{small:1,front:1});t.put('drabinka',955,600,{small:1});t.put('lozko',290,398,{small:1});t.put('pudelko',430,398,{small:1});t.put('okno',1230,398,{small:1});t.put('wieszak',90,600,{small:1})}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'s1',name:'Gęś spod 212',first:'kubek',tune:'goose',side:1,near:'ch1',knot:false,open:w=>w.done.includes('ch1'),
 people:{tragarz:['Tragarz','#7e8fa8','cap',1.02],piecowy:['Ten z piecem','#8a7f78','cap',1.08]},
 maps:{
  a:{sky:'tail',night:true,name:'Podwórko',w:4600,solids:[[-200,600,3060,44,0],[2950,600,520,44,0],[3570,600,1280,44,0]],hooks:[]},
  b:{sky:'tail',night:true,name:'W środku',w:1400,solids:[[-200,600,1800,44,0],[-200,398,1100,16,0],[1010,398,600,16,0],[900,500,110,14,1]],hooks:[]}
 },
 tips:{
  stoj:'Idź, kiedy idzie. Stój, kiedy patrzy.',
  rzad:'Trzymaj się swojego miejsca w rzędzie.',
  kwa:'Twoja kolej: ATAK.',
  hop:'Twoja kolej: SKOK.',
  garnki:'Szarpnij garnki SZARFĄ i stój za kotarą.',
  ogon:'Patrz, gdzie wystaje ogon. Tam skacz górą.',
  zawietrzna:'Kiedy wieje, stań tuż za gęsią.',
  strona:'Teraz wieje od morza. Gęś idzie z drugiej strony.',
  okno:'Oknem!'
 },
 lines:{
  siadaj:[['bronia','Adres dwieście dwanaście. Tu zawsze świetnie parzyła się herbata.','relief'],['bronia','Siadaj, już nalałam. Ten drugi kubek zostaw.','hum']],
  wziela:[['bronia','Wzięła ten drugi.','awe'],['ja','Przecież był pusty.','sad'],['bronia','Pusty, ale zajęty. Idź po niego — tylko grzecznie.','sad']],
  siedzi:[['bronia','Mnie gęś nie rusza. Mamy umowę: ja nie ruszam gęsi.','hum']],
  siedzi2:[['bronia','Idź, idź. Najwyżej wrócisz górą.','sly']],
  ge:[['goose','Gę.','proud']],
  gege:[['goose','Gę. Gę.','anger']],
  pyta:[['goose','Gę?','ask']],
  rusza:[['tragarz','Mówili: nie ruszać się.','resign'],['tragarz','Myślałem, że chodzi o jabłka.','hum']],
  piecowy:[['piecowy','Niech już pójdzie. To jest żeliwo!','tired']],
  piecowy2:[['piecowy','Niosę ten piec od wtorku. Ona strasznie często się odwraca.','tired']],
  ladnie:[['ja','…','sad']],
  kwa:[['ja','Kwa?','ask']],
  kwak:[['ja','Kwa!','joy']],
  pudelko:[['ja','Pudełko po butach. Puste, ale bibułka ładnie złożona.','sad']],
  zdjecie:[['ja','Pan z gęsią pod pachą. Gęś ma już dokładnie tę samą minę.','joy']],
  kubek:[['ja','No i po krzyku.','relief']],
  dobrze:[['ja','To przeze mnie zgasła?','sad'],['ja','Dobrze, już dobrze. Pokaż, skąd wziąć ogień.','focus']],
  zgaslo:[['ja','Cicho, wrócimy po drugi płomień.','focus']],
  zgaslo2:[['ja','Widzę, że patrzysz. Idę, idę.','hum']],
  sam:[['ja','Mój… A, bierz. I tak był ze stracha na wróble.','sly']],
  oddane:[['bronia','Jeszcze ciepły.','awe'],['ja','Pracował przy lampie.','hum'],['bronia','Postaw go tam, gdzie stał.','relief']],
  bez:[['bronia','Jest na miejscu. A u nich w oknie zawsze się świeciło.','sad'],['ja','Świeciło.','sad'],['bronia','Ja nic nie mówię. Ja tylko piję.','resign']],
  trzeci:[['bronia','A ta pani do nas?','ask'],['goose','Gę.','proud'],['ja','To potrzebny trzeci kubek.','joy'],['bronia','Miska. Kubek znowu by zabrała.','sly']],
  jazda:[['bronia','Posuń się, dziecko. Ona siedzi przy oknie.','joy']]
 },
 beats:{
  // Two cups, one visitor.
  kubek:{map:'a',at:520,check:true,f:-1,
   set(t){t.g.bare=1;camp(t);yard(t);t.npc('goose',1040,undefined,{tag:'ges',f:-1})},
   start(t,b){t.mood(0);b.m=0;t.g.r=1100},
   step(t,b){
    const q=goose(t),s=t.props('stolik')[0];outs(t);rude(t,640)
    if(b.t===30)t.say('siadaj','bronia')
    if(t.use(362,'Bronia',undefined,40)){t.say(b.m<2?'siedzi':'siedzi2','bronia')}
    if(b.m===0&&b.t>60&&roll(q,TABLE+34,2.7)){b.m=1;b.at=b.t;q.f=-1}
    if(b.m===1){q.pose=b.t-b.at>34?'honk':'';if(b.t-b.at===36)t.emit('knock',TABLE,560);if(b.t-b.at===46){s.n=1;t.g.beak='kubek';q.pose=''}if(b.t-b.at===80){b.m=2;t.say('wziela','bronia');t.goal(1000)}}
    if(b.m===2&&roll(q,1090,2.3)){b.m=3;q.f=1}
    if(b.m===2&&abs(q.x-GATE)<3)t.emit('door',GATE,560)
    if(b.m>1&&t.p.x>GATE+20&&!flying(t,t.p))t.go('patrzy')
   }},
  // She walks. She looks. Whatever moves was not there before.
  patrzy:{map:'a',at:810,check:true,
   set(t){t.g.bare=1;camp(t,1);yard(t);t.g.beak='kubek';t.npc('goose',1090,undefined,{tag:'ges',f:1})},
   start(t,b){
    t.g.r=0;t.free();t.mood(0);t.goal(2300);t.g.l=GATE+16;b.m='idz';b.n=0;b.len=46;b.ile=0;t.tip('stoj',560)
    t.npc('tragarz',960,undefined,{tag:'zuch',f:1});const p=t.npc('piecowy',2090,undefined,{tag:'piec',f:-1});p.hold='stove'
   },
   step(t,b){
    const q=goose(t),lead=max(...t.all.map(p=>p.x)),back=p=>max(GATE+50,min(p.x-60,q.x-420));outs(t);dress(t);t.cam({x:t.clamp(q.x-120,t.p.x,t.p.x+230),k:.07})
    const look=b.m==='patrzy'||b.m==='idzie'||b.m==='bada';t.g.look=look?1:b.m==='szyja'?.5:0;b.n++
    // Everybody else in this yard knows the rule. Almost everybody.
    const z=t.who('zuch'),pi=t.who('piec')
    if(z&&!flying(t,z)&&!b.z){if(b.t<400)t.walk(z,q.x-50,1.25)}
    if(z&&!b.z&&b.m==='patrzy'&&b.n>14){b.z=b.t;z.go=null;q.f=-1;toss(t,z,610)}
    if(b.z&&b.t-b.z===90)t.say('rusza','zuch')
    if(b.z&&b.t-b.z===92&&z){t.pose(z,'sit')}
    if(pi){if(look){pi.go=null;if(b.ile===2&&b.n===20)t.say(lead>1300?'piecowy':'piecowy2',pi)}else t.walk(pi,900,1.1)}
    if(rude(t,back)){b.m='patrzy';b.n=0}
    const seen=t.all.filter(p=>!fresh(t,p)&&p.x>q.x-980&&(moving(p)||p.x>q.x-46))
    if(b.m==='idz'){
     q.pose='';const far=lead<q.x-640,end=q.x>2270
     if(!far&&!end)roll(q,2290,1.95);else{q.vx=0;if(b.n%60===40)q.f*=-1}
     for(const p of t.all)if(p.x>q.x-58&&!fresh(t,p)){q.f=-1;toss(t,p,back(p))}
     if(b.n>b.len&&!far){b.m='szyja';b.n=0;q.f=1;t.emit('creak',q.x,560)}
     if(end&&lead>2030){t.goal(null);t.go('gaski')}
    }else if(b.m==='szyja'){
     // Sometimes it is only a thought.
     if(b.n>(b.ile===0?34:26)){b.n=0;if(b.ile===2&&!b.fake){b.fake=1;b.m='idz';b.len=34}else{b.m='patrzy';q.f=-1;b.ile++;t.emit('beat',q.x,560)}}
    }else if(b.m==='patrzy'){
     q.pose=''
     if(b.n>9)for(const p of seen){toss(t,p,back(p));b.n=10}
     if(b.n>(b.ile%3===2?52:78)){b.n=0;b.len=80+t.rnd()*70|0;b.m='idz';q.f=1;const h=t.props('strach')[0];if(!t.g.hat&&q.x>SCARE-60&&h.hat){b.m='idzie';h.hat=0;t.g.beak='kapelusz';t.emit('rip',SCARE,500);b.who=t.all.reduce((a,p)=>p.x>a.x?p:a).id}}
    }else if(b.m==='idzie'){
     // Stand still. She has an idea.
     const p=byId(t,b.who)||t.p;q.f=sign(p.x-q.x)||-1
     if(b.n>12)for(const o of seen){toss(t,o,back(o));b.n=0}
     if(b.n>24&&!flying(t,p)&&roll(q,p.x+44,2.6)){b.m='bada';b.n=0;q.f=-1}
    }else if(b.m==='bada'){
     const p=byId(t,b.who)||t.p;q.f=-1;q.vx=0;q.pose=b.n>34&&b.n<52?'honk':''
     if(b.n>6&&b.n<74&&moving(p)&&!fresh(t,p)){toss(t,p,back(p));b.m='idzie';b.n=0;return}
     if(b.n===40)t.say('pyta',q)
     if(b.n===74){t.g.hat=1;t.g.beak='kubek';t.emit('stamp',p.x,540)}
     if(b.n===112){t.say('ge',q);t.emit('goose',q.x,560)}
     if(b.n===150){b.m='idz';b.n=0;b.len=90;q.f=1}
    }
   }},
  // Six in a row. It used to be five.
  gaski:{map:'a',at:2300,check:true,
   set(t){t.g.bare=1;t.g.hat=1;yard(t);t.npc('goose',2700,undefined,{tag:'ges',f:1})},
   start(t,b){t.g.look=0;t.g.beak='';t.g.l=2200;t.mood(0);b.x=2660;b.m='staje';b.n=0;b.c=0;b.off=0;ducks(t,i=>2560-i*22);t.goal(2420)},
   step(t,b){
    const q=goose(t),g=t.g,p=t.p,row=t.props('kaczka');outs(t);dress(t);b.n++;t.cam({x:b.m==='drzwi'?p.x+60:t.clamp(b.x-130,p.x-150,p.x+230),k:.07})
    if(!g.sheet&&t.all.some(o=>o.x>2340)){g.sheet=1;t.emit('gust',p.x,500);t.props('pranie')[0].bez=1;t.tip('rzad',420)}
    const slot=i=>b.x-i*70,mine=slot(4),d=p.x-mine,fly=flying(t,p)
    for(const k of row){const X=slot(k.i)+(b.shift&&k.i>4?0:0),u=X-k.x;k.v=abs(u)>.4?1:0;k.x+=abs(u)<3.4?u:sign(u)*3.4;k.y=600-hop(k.x)-(k.j?sin(min(1,(t.time-k.j)/22)*PI)*34:0);if(k.v)k.f=sign(u);else k.f=1}
    if(b.m==='staje'){
     roll(q,b.x,2.4);if(b.n%240===120)say(t,'ge');if(b.n>60&&g.sheet&&abs(d)<70&&p.ground>=0){b.m='marsz';b.n=0;t.goal(null)}else if(g.sheet)t.goal(mine)
     return
    }
    if(b.m==='marsz'){
     b.x+=d<-90?.45:1.95;place(q,b.x)
     // Whoever leaves the row is put back in it.
     b.off=abs(d)>120&&!fly?b.off+1:0
     if(d>150&&!fly||b.off>150){q.f=-1;toss(t,p,mine,600-hop(mine)<560?mine-90:600);b.off=0}
     if(rude(t,()=>mine))return
     if(t.now('swing',e=>e.a===p.id)){p.act=null;t.say('kwak')}
     const stop=[2806,3428,4040][b.c]
     if(stop&&b.x>=stop){b.x=stop;b.m='apel';b.n=0;b.i=0;b.c++;b.turn=0;q.f=-1;q.vx=0}
     if(b.x>DOOR-20){b.m='drzwi';b.n=0;t.emit('door',DOOR,560);t.goal(DOOR+30)}
     return
    }
    if(b.m==='apel'){q.vx=0;q.f=-1;return b.c===3?count(t,b,q,p,mine,row):call(t,b,q,p,d,row)}
    if(b.m==='drzwi'){b.x+=1.95;if(!q.hide){place(q,min(b.x,DOOR+36));if(b.x>DOOR+36)q.hide=1};for(const k of row)if(k.x>DOOR+30)t.take(k);if(q.hide)q.hide=99;if(p.x>DOOR-6){t.emit('door',DOOR,560);g.sheet=0;t.cut('dom')}}
   }},
  // Upstairs is a light. Downstairs is she.
  dom:{map:'b',at:120,check:true,
   set(t){t.g.bare=1;t.g.hat=1;t.g.sheet=0;inside(t);t.put('lampa',1230,398,{on:1,cup:1,small:1});t.put('kaczka',1110,398,{i:1,small:1,f:-1});for(const x of [560,600,640])t.put('kaczka',x,600,{i:x/40-12,small:1,f:1,spi:1});t.npc('goose',955,499,{tag:'ges',f:-1})},
   start(t,b){t.g.look=0;t.g.beak='';t.mood(0);b.m='straz';b.n=0;b.pot=0;t.goal(420)},
   step(t,b){
    const q=goose(t),g=t.g,pots=t.props('garnki')[0],lamp=t.props('lampa')[0],bird=t.props('kaczka').find(k=>k.x>1000);outs(t);dress(t);b.n++
    if(b.cup)return escape(t,b,q,lamp)
    if(b.pot)b.pot--;g.pot=b.pot
    if(rude(t,120)){b.m='wraca';b.n=0}
    const hid=t.all.some(p=>abs(p.x-420)<40&&p.y>500)
    if(b.t===40||hid&&!b.tip){if(hid)b.tip=1;t.tip('garnki',420)}
    if(hid&&b.m==='straz'&&b.n>50)t.cue('tap');else t.cue()
    if(pots.tug===t.s.tick){pots.at=t.time;t.emit('bellbig',pots.x,470);if(b.m==='stawia'&&!b.pot){b.pot=460;b.n=0;b.m='slepa';t.emit('stamp',q.x,560);t.say('pyta',q)}else if(b.m==='straz'||b.m==='wraca'){b.m='slyszy';b.n=0}}
    const feet=x=>x>896&&x<1014?500:600
    if(b.m==='straz'){place(q,955,500);q.f=-1;q.pose=''}
    if(b.m==='slyszy'){q.pose='honk';if(b.n===2)say(t,'pyta');if(b.n>30){q.pose='';b.m='idzie';b.n=0}}
    if(b.m==='idzie'){const X=q.x-2.7;place(q,max(pots.x+14,X),feet(X));if(q.x<=pots.x+15){b.m='stawia';b.n=0}}
    if(b.m==='stawia'){q.f=-1;q.vx=0;q.pose=b.n%40<14?'honk':'';if(b.n%40===6)t.emit('knock',pots.x,470);if(b.n>200){b.m='wraca';q.pose='';b.n=0}}
    if(b.m==='wraca'){const X=min(955,q.x+2.4);place(q,q.x>955?max(955,q.x-2.4):X,feet(X));if(abs(q.x-955)<1){b.m='straz';b.n=0}}
    // A pot on the head changes everybody's plans.
    if(b.m==='slepa'){const X=460+sin(b.n/52)*230;place(q,q.x+t.clamp(X-q.x,-3.4,3.4));if(b.n%90===30)t.say('gege',q);if(!b.pot){b.m='wraca';b.n=0;t.emit('stamp',q.x,560)}}
    const wide=b.m==='straz'?430:270;g.look=b.pot?0:['straz','idzie','wraca'].includes(b.m)?.8:0;g.far=wide
    for(const p of t.all)if(!flying(t,p)&&!b.pot&&b.m!=='stawia'&&b.m!=='slyszy'&&p.y>420&&p.x>172&&(p.x-q.x)*q.f>0&&abs(p.x-q.x)<wide&&!(abs(p.x-420)<44)){toss(t,p,120);if(b.m!=='straz'){b.m='wraca';b.n=0}}
    if(t.p.y<400&&t.p.x<1200){t.goal(b.kwa?1200:1060)}else t.goal(b.m==='straz'?400:955)
    // The night duty upstairs wants the password.
    for(const p of t.all)if(!b.kwa&&!flying(t,p)&&p.y<410&&p.x>1060){p.x=1060;p.vx=0;if(!b.ask){b.ask=b.t;bird.q=t.time;t.emit('beat',1110,380)}}
    if(!b.kwa&&t.use(1060,'Kwaknij',398,70)){b.kwa=b.t;t.say('kwa');t.emit('goose',1060,380)}
    if(b.kwa&&b.t-b.kwa===50){bird.q=t.time;bird.f=1}
    if(t.use(430,'Pudełko',398,40)){t.say('pudelko');t.f['find.s1']=1;t.save()}
    if(t.use(290,'Zdjęcie',398,44))t.say('zdjecie')
    if(b.kwa&&t.use(1230,'Kubek',398,52)){b.cup=b.t;lamp.cup=0;lamp.fl=1;g.cup=1;t.say('kubek');t.emit('tea',1230,370);t.goal(null)}
   }},
  // She is not behind you. She is ahead, and she has a tail.
  ucieczka:{map:'a',at:3920,check:true,f:-1,
   set(t){t.g.bare=1;t.g.hat=1;t.g.cup=1;yard(t);t.npc('goose',4200,undefined,{tag:'ges',f:-1}).hide=99;ducks(t,i=>4080+i*50)},
   start(t,b){
    t.g.look=0;t.g.l=GATE+40;t.mood(2);t.goal(900);t.tip('ogon',560);b.at=[];b.done=[0,0,0,0];b.pop=0;b.miss=[0,0,0,0]
    HIDE.forEach((l,j)=>{b.at.push(1+(t.rnd()*2|0));l.forEach((x,i)=>t.put('kryjowka',x,600,{j,i,n:j,tail:0,small:1}))})
   },
   step(t,b){
    const q=goose(t),p=t.p;outs(t);dress(t);if(b.end)return stand(t,b,q)
    q.hide=b.pop&&b.t-b.pop<56?0:99
    shuffle(t,b,p)
    for(const h of t.props('kryjowka'))h.tail=!b.done[h.j]&&b.at[h.j]===h.i&&!(b.pop&&b.t-b.pop<56&&b.pj===h.j)&&(h.j<3||!b.mix?.[3]||b.miss[3])?1:0
    if(!b.pop||b.t-b.pop>=56)for(const h of t.props('kryjowka'))for(const o of t.all){
     if(flying(t,o)||abs(o.x-h.x)>46||b.done[h.j])continue
     const high=o.y<h.y-62,mine=b.at[h.j]===h.i
     if(!mine){if(!high&&!h.open){h.open=t.time;t.emit('beat',h.x,560)}continue}
     // Out she comes, exactly where she was.
     b.pop=b.t;b.pj=h.j;place(q,h.x,h.y-34);q.vx=0;q.hide=0;h.open=t.time;t.emit('goose',h.x,540);t.emit('door',h.x,560)
     if(high){b.done[h.j]=1;q.f=1;t.say('pyta',q)}
     else{q.f=sign(o.x-h.x)||1;t.push(o,12.5,-8.5);o.stun=max(o.stun,20);b.miss[h.j]++;t.shake(5);b.at[h.j]=(h.i+1+(t.rnd()*2|0))%3;if(b.miss[h.j]>4)b.done[h.j]=1}
     break
    }
    if(b.pop&&b.t-b.pop<56){const h=t.props('kryjowka').find(h=>h.j===b.pj&&abs(h.x-q.x)<4);q.pose=b.t-b.pop<40?'honk':'';if(h)place(q,h.x,h.y-34-min(1,(b.t-b.pop)/8)*8);q.vx=0}
    for(let j=0;j<4;j++)if(p.x<HIDE[j][0]-70)b.done[j]=1
    // Five small ones follow the music.
    for(const k of t.props('kaczka')){
     const X=p.x+40+k.i*34;if(b.t>70)k.x-=min(2.5,max(0,k.x-X));k.f=-1;k.v=k.x>X?1:0;k.y=600-hop(k.x)
     if(k.i===1&&abs(k.x-p.x)<46&&b.t%50===0&&p.ground>=0){k.q=t.time;t.emit('beat',k.x,560);t.push(p,-5.5,-4.5)}
    }
    if(p.x<1010){b.end=b.t;t.goal(null);q.hide=0;place(q,GATE,600-92);t.g.on||t.lock(GATE+40,1800);t.mood(0);say(t,'ge')}
   }},
  // The window goes dark. Nobody honks.
  lampa:{map:'a',at:900,check:true,
   set(t){t.g.bare=1;t.g.hat=1;t.g.cup=1;t.g.sheet=0;camp(t,1);yard(t);t.npc('goose',820,undefined,{tag:'ges',f:1});ducks(t,i=>3900-i*40)},
   start(t,b){if(!t.props('stolik').length)camp(t,1);t.free();t.g.l=0;t.g.look=0;t.g.dark=0;t.g.fire=0;t.g.beak='';b.f=0;b.w=1;b.c=0;t.mood(0);t.hush(1);t.goal(null);const q=goose(t);place(q,min(q.x,860),600);q.f=1;q.pose='';for(const o of t.props('kryjowka'))t.take(o)},
   step(t,b){
    const q=goose(t),g=t.g,p=t.p;outs(t);dress(t)
    if(b.t<150){
     g.still=1;t.cam({x:4070,y:470,z:1.05,k:.12});if(b.t===56){g.dark=1;t.emit('late',DOOR,480)}
     if(b.t===149){g.still=0;t.cam()}
     return
    }
    if(b.t===170)say(t,'pyta')
    if(b.t>190&&b.t<330&&!g.fire){roll(q,b.t<255?1120:840,5.2);if(b.t===290)t.say('dobrze');return}
    if(b.t===331){t.hush(0);t.tune('lamp');t.goal(GATE)}
    if(b.off)return leave(t,b)
    if(!g.fire){
     if(t.use(TABLE,b.put?'Wskocz na wóz':'Postaw kubek',undefined,70)){if(!b.put){b.put=1;g.cup=0;t.props('stolik')[0].n=2;t.say('bez','bronia')}else{t.f.goose=0;t.save();b.off=b.t}}
     const l=b.last||GATE;roll(q,b.put?1000:l+60,4.6);if(abs(q.x-l-60)<2){q.f=sign(p.x-q.x)||1;if(b.t%330===0)say(t,'pyta')}
     for(const x of POSTS)if(t.use(x,'Weź ogień',undefined,60)){g.fire=1;b.f=1;b.c=0;b.last=x;b.put&&(b.put=0,g.cup=1,t.props('stolik')[0].n=1);t.emit('lampon',x,470);t.goal(DOOR);if(!b.tip){b.tip=1;t.tip('zawietrzna',520)}}
     return
    }
    walk(t,b,q,p)
   }},
  // A draught, a cup, a hat.
  okno:{map:'b',at:[1080,398],check:true,
   set(t){t.g.bare=1;t.g.hat=1;t.g.cup=1;t.g.fire=1;t.g.look=0;inside(t);t.put('lampa',1230,398,{on:0,cup:0,small:1});t.put('kaczka',1130,398,{i:1,small:1,f:1});t.npc('goose',1366,397,{tag:'ges',f:-1});for(const x of [700,740,780,820])t.put('kaczka',x,398,{i:x/40-16,small:1,f:1})},
   start(t,b){t.g.dark=1;t.mood(0);t.tune('lamp');t.goal(1220);t.cam({x:1130,y:300,z:1.35,k:.08})},
   step(t,b){
    const q=goose(t),g=t.g,l=t.props('lampa')[0];dress(t);if(!b.h)place(q,1366,398);q.vx=0;q.f=-1
    if(!b.on){if(t.use(1230,'Zapal',398,90)||b.t>1500){b.on=b.t;l.on=1;g.fire=0;t.emit('lampon',1230,370);t.goal(null)}return}
    const n=b.t-b.on
    if(n===80)t.emit('gust',1300,300)
    if(n>80&&!b.h){
     l.fl=1
     if(n>110&&!b.kub&&t.use(1190,'Kubek',398,36)){b.kub=b.t;l.cup=1;g.cup=0;l.fl=0;t.emit('tea',1200,380)}
     // She thinks it over and disagrees.
     if(b.kub){l.fl=0;const m=b.t-b.kub;if(m>50)q.pose='honk';if(m===54)say(t,'ge');if(m===84){l.cup=0;g.cup=1;t.emit('tea',1200,380)}if(m===120)b.h=b.t,b.sam=1}
     else if(n>110&&t.use(1262,'Kapelusz',398,36))b.h=b.t
     else if(n===420)say(t,'pyta')
     else if(n>760){b.h=b.t;b.sam=1}
     if(b.h===b.t){g.hat=0;l.hat=1;l.fl=0;t.emit('stamp',1230,370);q.pose='';t.f.goose=1;t.save();if(b.sam)t.say('sam')}
     return
    }
    if(b.h){
     // On top of it, like on anything that has to stay warm.
     const m=b.t-b.h,k=t.clamp((m-50)/26,0,1);if(m>14)place(q,m<50?max(1300,q.x-2.6):1300-70*k,398-62*k-sin(k*PI)*34);q.f=-1;if(m>76)q.pose='sit'
     if(m===120)say(t,'ge');if(m===170){g.wink=t.time;t.emit('lampon',1310,300,{n:.3})}if(m>330)t.cut('kubki')
    }
   }},
  // Good night to one of them.
  kubki:{map:'a',at:600,check:true,f:-1,
   set(t){t.g.bare=1;t.g.hat=0;t.g.cup=1;t.g.fire=0;t.g.dark=0;camp(t,1);yard(t);t.g.hatw=1;t.npc('goose',DOOR+40,430,{tag:'ges',f:-1}).hide=99;for(let i=1;i<6;i++)t.put('kaczka',GATE+40+i*34,600,{i,small:1,f:-1})},
   start(t,b){t.g.still=1;t.hush(1);t.cam({x:4040,y:430,z:1.1});b.m=0},
   step(t,b){
    const q=goose(t),g=t.g;outs(t);dress(t)
    if(b.t<330){
     if(b.t===70){t.emit('goose',DOOR,430);g.gewin=t.time}
     if(b.t===150){g.wink=t.time;t.emit('lampon',3800,430,{n:.3})}
     if(b.t===240)t.cam({x:600,k:.09})
     if(b.t===329){g.still=0;t.hush(0);t.tune('lamp');t.cam();t.goal(TABLE)}
     return
    }
    const s=t.props('stolik')[0]
    if(!b.p&&t.use(TABLE,'Postaw kubek',undefined,80)){b.p=b.t;s.n=2;g.cup=0;t.emit('tea',TABLE,550);t.say('oddane','bronia');t.goal(null);q.hide=0;place(q,1150,600)}
    if(!b.p)return
    const n=b.t-b.p
    if(n>200&&b.m===0&&roll(q,520,2.4)){b.m=1;b.at=b.t;q.f=-1;t.say('trzeci','bronia');t.goal(200)}
    if(b.m===1&&b.t-b.at===330)s.bowl=1,t.emit('tea',TABLE,550)
    if(b.m===1&&b.t-b.at>30&&t.use(200,'Wskocz na wóz',undefined,90)){b.off=b.t;b.m=2;t.say('jazda','bronia');g.still=1}
    if(b.m===1&&b.t-b.at>360&&b.t-b.at<420)q.pose=b.t%16<8?'honk':'sit'
    if(b.off)leave(t,b,q)
   }}
 }
})

// The roll call: she asks, everybody answers in turn. First with a voice, then with the feet.
function call(t,b,q,p,d,row){
 const feet=b.c===2,mark=k=>{if(!k)return;if(feet)k.j=t.time;k.q=t.time;t.emit('beat',k.x,560)}
 if(b.n===14){t.emit('goose',q.x,560);t.say(feet?'gege':'ge',q)}
 if(b.n<62)return
 if(b.i<3){if((b.n-62)%30===0){b.i++;mark(row.find(k=>k.i===b.i))}
  if(!feet&&t.now('swing',e=>e.a===p.id)){p.act=null;t.say('kwak');b.n=0;b.i=0;q.pose='honk';return}
  q.pose='';return}
 if(b.i===3){
  if(!b.turn){b.turn=b.n+24;return}
  if(b.n<b.turn)return
  t.g.turn=1;if(b.n===b.turn)t.tip(feet?'hop':'kwa',240)
  const done=feet?t.now('jump',e=>e.a===p.id):t.now('swing',e=>e.a===p.id),late=b.n-b.turn>210
  if(late){const k=row.find(k=>k.i===5);k.q=t.time;t.push(p,3,feet?-9:-5);t.emit('beat',k.x,560)}
  if(done||late){p.act=null;b.i=4;b.n=62;b.turn=0;t.g.turn=0;t.g.tipAt=0;t.g.said=t.time;if(!feet)t.say('kwa');t.emit('beat',p.x,540)}
  return
 }
 if(b.i<6&&(b.n-62)%30===29){b.i++;mark(row.find(k=>k.i===b.i))}
 if(b.i===6&&b.n>160){b.m='marsz';b.n=0;q.f=1}
}
// One too many. She counts again, on foot.
function count(t,b,q,p,mine,row){
 const n=b.n,go=(x,a)=>{if(n>=a)roll(q,x,2.6)}
 t.g.licz=n
 if(n===10)say(t,'ge')
 if(n<40)return
 const stops=[1,2,3,4,5,6]
 const i=min(6,floor((n-40)/44)+1),X=b.x-i*70+40;if(n<310){roll(q,X,2.9);q.f=-1;if((n-40)%44===34){b.cnt=i;t.emit('beat',q.x,560);const k=row.find(k=>k.i===i);if(k)k.q=t.time}return}
 if(n<420){roll(q,mine+44,2.9);q.f=-1;q.pose=n>350&&n<372?'honk':'';if(n===352)say(t,'pyta');return}
 if(n===430){t.say('ladnie');b.cnt=0}
 if(n===480){t.emit('rip',p.x,540);t.g.pat=t.time;t.say('ge',q);t.emit('goose',q.x,560)}
 if(n>520){if(roll(q,b.x,4)){b.m='marsz';b.n=0;t.g.licz=0;q.f=1}}
}
// The cup is off, the flame notices, and so does somebody else.
function escape(t,b,q,lamp){
 const n=b.t-b.cup,p=t.p;t.cue()
 if(n<46)return
 if(n===46){t.mood(2);place(q,955,398);q.f=1;q.pose='honk';t.emit('goose',955,380);t.shake(6);t.tip('okno',300);t.goal(1390)}
 if(n>70){q.pose='';if(!flying(t,p)&&roll(q,p.x-30,2.6))toss(t,p,1500,520)}
 if(p.x>1330&&!b.out){b.out=1;t.emit('door',1380,330);if(!flying(t,p))t.push(p,9,-9);t.cut('ucieczka')}
}
// Three baskets, one goose. Keep your eyes on the right one.
function shuffle(t,b,p){
 b.mix??=[0,0,0,0]
 for(const j of [2,3]){
  const l=t.props('kryjowka').filter(h=>h.j===j);if(!l.length||b.done[j])continue
  if(!b.mix[j]&&p.x<HIDE[j][2]+430){b.mix[j]=b.t;t.emit('goose',HIDE[j][1],560)}
  const n=b.t-b.mix[j]-6;if(!b.mix[j]||n<0||n>j*30)continue
  if(n%30===0&&n<j*30){b.from=l.map(h=>h.x);const c=t.rnd()*3|0,d=(c+1+(t.rnd()*2|0))%3;b.to=[...b.from];b.to[c]=b.from[d];b.to[d]=b.from[c];t.emit('wheel',l[c].x,580)}
  const k=n===j*30?1:(n%30)/29;l.forEach((h,i)=>{h.x=b.from[i]+(b.to[i]-b.from[i])*k;h.y=600-(b.to[i]>b.from[i]?sin(k*PI)*46:0)})
 }
}
// On the gate post, wings out. Then the light behind you is no longer there.
function stand(t,b,q){
 const n=b.t-b.end;q.hide=0;place(q,GATE,600-92);q.vx=0;q.f=1;q.pose=n%70<34&&n<150?'honk':'';if(n===70)t.emit('goose',GATE,500)
 if(n>120)t.hush(1)
 if(n>190){q.pose='';t.go('lampa')}
}
// A flame in the hand. The wind comes in gusts, and the lee is behind the goose.
function walk(t,b,q,p){
 const g=t.g;b.c=(b.c+1)%240
 const blow=b.c>=190,soon=b.c>=145,w=p.x>2420?-1:1;if(w!==b.w){b.w=w;b.c=0;t.tip('strona',460);say(t,'ge')}
 g.wd=w;g.gust=blow?min(1,(b.c-189)/8,(241-b.c)/8):soon?.12:0;g.wings=soon?1:0
 if(b.c===145)t.emit('creak',p.x+w*300,500)
 if(b.c===190)t.emit('gust',p.x+w*200,400)
 const over=hop(q.x)>0
 if(w>0){if((!soon||over)&&q.x-p.x<150)roll(q,min(q.x+2.35,DOOR),2.35);else if(soon&&!over&&!blow&&q.x<p.x+30)roll(q,p.x+62,3.4);else q.vx=0;if(q.x<p.x-20)roll(q,p.x+66,5);q.f=1}
 else{if(!soon||over||q.x>p.x-24||q.x<p.x-76)roll(q,p.x-62,4.1);else q.vx=0;q.f=soon?-1:1}
 const side=(q.x-p.x)*w,lee=side>12&&side<118
 if(blow&&!lee)b.f-=.032;else b.f=min(1,b.f+.01)
 g.flame=b.f
 if(b.f<=0){g.fire=0;t.emit('late',p.x,540);b.lost=(b.lost||0)+1;t.say(b.lost%2?'zgaslo':'zgaslo2');b.last=POSTS.filter(x=>x<p.x+60).at(-1)||GATE;t.goal(b.last);g.wings=0;g.gust=0;return}
 for(const k of t.props('kaczka')){if(p.x<2700)continue;const X=p.x-110-k.i*30;k.x+=t.clamp(X-k.x,-4.4,4.4);k.y=600-hop(k.x);k.v=abs(X-k.x)>2?1:0;k.f=1}
 if(p.x>DOOR-16){t.goal(null);t.emit('door',DOOR,560);t.cut('okno')}
}
function leave(t,b,q){
 const n=b.t-b.off,w=t.props('woz')[0];t.g.still=1;t.goal(null)
 if(n===1){t.emit('whistle',200,500);t.props('stolik')[0].jade=1}
 t.all.forEach((p,i)=>{p.x=w.x-40-i*40;p.y=549;p.vx=p.vy=0;p.pose='sit';p.f=1;p.ground=-1});if(q){place(q,w.x+52,556);q.f=1;q.pose='sit'}
 const br=t.who('bronia');if(br&&n>6){br.x=w.x+4;br.y=549;br.vy=0;br.pose='sit';br.f=1}
 if(n===8){t.take(t.props('stolik')[0]?.id);w.pack=1}
 if(n>70)w.x+=min(5,(n-70)*.08)
 if(n===130)t.end()
}
}
