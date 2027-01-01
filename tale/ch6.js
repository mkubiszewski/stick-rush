'use strict'
// Chapter 6. One wind for everybody: four beats, the fourth one blows (g.wn beat, g.wk strength). Two bodies, one scarf.
{
const base=(typeof SagaCast!=='undefined'?SagaCast:require('../saga-cast.js')).foes
const {sin,cos,abs,min,max,sign,floor,PI}=Math
const BEAT=48,BLOW=3*BEAT,CYCLE=BLOW+68
const RAFT={x:5220,y:600,l:900,w:300,out:.397,k:.00099}
// ---- The wind. Always from behind, always announced.
function wind(t,k=1,lee){
 const g=t.g,c=g.wc=((g.wc??BEAT)+1)%CYCLE,on=c>=BLOW
 g.wn=min(3,floor(c/BEAT));g.wk=on?k*min(1,(c-BLOW)/9,(CYCLE-c)/9):0
 if(c===2*BEAT)t.emit('creak',t.p.x-200,560)
 if(c===BLOW){t.emit('gust',t.p.x,400);if(k>=.8)t.shake(4)}
 t.wind(g.wk*(lee?.2:.92))
 if(g.wk&&!g.edge)for(const p of t.all)if(p.ground>=0&&!(t.s.pads[p.id].b&2)&&p.vx>0&&t.y(p.x+34)===null)p.vx=0
 if(g.wk)for(const p of t.all)if(p.ground<0&&p.act?.k!=='swing'){p.vx=min(p.vx,11.5);if(p.vy>1.5)p.vy=1.5}
 // What nobody holds goes with it.
 for(const q of g.props)if(q.vx!==undefined){q.x+=q.vx;q.y+=(q.vy||0)+sin(t.time/17+q.id)*1.3;q.a=(q.a||0)+(q.va||0);if(q.x>t.p.x+1500)t.take(q.id)}
 return on
}
const fly=(t,k,o={})=>t.put(k,t.p.x-900,250,{vx:9,vy:.1,va:.03,front:1,...o})
// ---- The other end of the scarf.
const FOLK='kluska',pal=t=>t.who(FOLK)
function pair(t,x){const k=t.npc(FOLK,x,undefined,{shoes:1,luggage:1,speed:1.1,f:1});k.hold='tree';return k}
function bind(t,len=260){const k=pal(t);if(!k)return;t.untie();for(const p of t.all)t.g.ties.push({a:p.id,b:k.id,len})}
const slack=(t,len)=>{for(const q of t.g.ties)q.len+=(len-q.len)*.2}
function pull(t,k,x,y,max=44,by){if(t.g.trip)return;t.g.trip={x:k.x,y:k.y,X:x,Y:y,n:0,max};k.go=null;t.pose(k,'flail');k.hold='firanka';t.emit('snag',k.x,k.y-30,{a:by??t.p.id,b:k.id,n:1})}
function trip(t,k){
 const q=t.g.trip,u=min(1,++q.n/q.max),e=u*u*(3-2*u);k.x=q.x+(q.X-q.x)*e;k.y=q.y+(q.Y-q.y)*e-sin(u*PI)*170;k.vx=k.vy=0;k.ground=-1;k.f=1
 if(u<1)return
 t.g.trip=null;t.g.came=t.time;k.y=q.Y-1;k.hold='tree';t.pose(k,'');t.emit('catch',k.x,k.y-30,{a:t.p.id,b:k.id})
}
const OUCH=['przepraszam1','przepraszam2','przepraszam3','przepraszam4'],SAVED=['mam1','mam2','mam3','mam4','mam5']
// The scarf is tied to somebody, so throwing it throws him.
function whirl(t,k,p){t.g.spin={by:p.id,n:0,f:p.f,hit:[]};k.go=null;t.pose(k,'flail');const n=t.g.spun=(t.g.spun||0)+1;if(t.quiet||n%3===1)t.say(OUCH[(n-1)%4],k);t.emit('whirl',p.x,p.y-60,{a:p.id,n:1})}
function spin(t,k){
 const q=t.g.spin,p=t.s.players.find(o=>o.id===q.by);q.n++
 if(!p||p.dead||q.n>50){t.g.spin=null;t.pose(k,'');if(p){k.x=p.x-p.f*64;const y=t.y(k.x,p.y-60);if(y===null)k.x=p.x;k.y=(y??p.y)-1}return}
 const a=PI-q.n/50*PI*4*q.f+(q.f<0?PI:0),r=min(1,q.n/8,(51-q.n)/6);k.x=p.x+cos(a)*r*128;k.y=p.y-34*r-20*r+sin(a)*r*34;k.vx=k.vy=0;k.ground=-1;k.f=cos(a)>0?1:-1
 for(const o of t.foes)if(!o.inv&&!o.sail&&abs(o.x-k.x)<52&&abs(o.y-k.y)<92){const m=q.n>25?2:1,key=o.id*10+m;if(q.hit.includes(key))continue;q.hit.push(key);t.hurt(o,{by:p.id,dmg:13,kx:(sign(o.x-p.x)||p.f)*9,ky:-9,stun:34,kd:1})}
}
// Whoever goes over the edge comes up again. He is always late with the polite part.
function saves(t,k){
 const g=t.g;g.up??=[]
 for(const p of t.all)if(p.y>672&&!g.up.some(q=>q.id===p.id)&&!g.hang){
  g.up.push({id:p.id,x:p.x,y:p.y,n:0});g.saved=(g.saved||0)+1;t.pose(p,'flail');t.emit('snag',p.x,p.y-30,{a:k.id,b:p.id,n:1});if(!g.mum)t.say(SAVED[min(g.saved,5)-1],k)
 }
 for(const q of g.up){
  const p=t.s.players.find(o=>o.id===q.id);if(!p||p.dead){q.n=99;continue}
  const u=min(1,++q.n/26),e=u*u*(3-2*u),X=[-58,58,0].map(d=>k.x+d).find(x=>t.y(x)!==null)??k.x,Y=t.y(X)??k.y
  p.x=q.x+(X-q.x)*e;p.y=min(844,q.y+(Y-1-q.y)*e-sin(u*PI)*60);p.vx=p.vy=0;p.act=null;p.dash=0;p.ground=-1;p.inv=30;p.stun=0
  if(u===1){q.n=99;p.pose='';p.vy=0;t.emit('catch',p.x,p.y-30,{a:k.id,b:p.id})}
 }
 g.up=g.up.filter(q=>q.n<99)
}
// Follows, sits down on the third beat, gets up when it is over.
function mate(t,o={}){
 const g=t.g,k=pal(t);if(!k)return null
 saves(t,k)
 if(g.trip){trip(t,k);return k}
 if(g.spin){spin(t,k);return k}
 const e=!o.own&&t.now('lash',e=>t.s.roster[e.a]),p=e&&t.s.players.find(q=>q.id===e.a)
 if(p&&!g.up.length){p.act=null;p.link=0
  if(o.call&&abs(p.x-k.x)>330){pull(t,k,p.x-p.f*70,(t.y(p.x-p.f*70)??p.y),48,p.id);return k}
  if(abs(p.x-k.x)<330){whirl(t,k,p);return k}}
 const down=g.wn>=2&&!o.calm;k.anchor=down||o.stay?1:0
 if(o.stay)return k
 if(down){k.go=null;t.pose(k,'sit');return k}
 t.pose(k,'')
 const to=t.clamp(t.p.x-70*(t.p.x>k.x?1:-1),o.l??0,o.r??1e9);if(abs(to-k.x)>(k.go?20:70))t.walk(k,to,5.4);else if(!k.go)t.face(k,t.p)
 return k
}
const POSTS=[[1633,430,0],[2353,300,1],[3145,400,0],[4261,440,0],[4945,350,1],[5449,380,0],[6025,320,1],[6637,450,0],[6997,290,1],[7681,360,0],[8545,430,0],[8977,340,1],[9157,560,0]]
// One curtain, two passengers. Hold to rise, let go to sink, lean to hurry.
function sail(t,b,k){
 const n=b.t-b.at,sum=t.all.reduce((s,p)=>s|t.s.pads[p.id].b,0),up=sum&(4|16),dir=(sum&2?1:0)-(sum&1?1:0),end=b.x>9718
 b.vy=t.clamp(b.vy+(n<40?-.05:up?-.34:.2)-t.g.wk*.05,-5,4.6);b.vx+=((end?7:6.4+dir*2.2)+t.g.wk*2.4-b.vx)*.06
 if(b.y<130)b.vy=max(b.vy,.6)
 if(end)b.vy+=(400-b.y)*.004-b.vy*.05
 // The sea sends them back up, with regards.
 if(b.y>655){b.vy=-5.6;t.emit('foam',b.x,690);if(!b.wet||b.t-b.wet>300)t.say('piana',k);b.wet=b.t}
 for(const [i,[x,y,top]] of POSTS.entries())if(abs(b.x-x)<30&&(top?b.y-120<y:b.y>y)&&b.last!==i){b.last=i;b.vx=-5;b.vy=top?3:-4;b.hit++;t.shake(6);t.emit('stamp',b.x,b.y);t.say(b.hit%2?'auc':'auc2',k)}
 b.x+=b.vx;b.y+=b.vy
 const z=t.props('zagiel')[0];z.x=b.x;z.y=b.y;z.v=b.vy;const tilt=sin(n/17)*6
 t.all.forEach((p,i)=>{Object.assign(p,{x:b.x-26-i*34+tilt,y:b.y+i*10,vx:0,vy:0,act:null,dash:0,ground:-1,jumps:2,inv:9,pose:'climb',f:1,stun:0})})
 k.part={st:'down',a:0};Object.assign(k,{x:b.x+30-tilt,y:b.y+6,vx:0,vy:0,ground:-1,f:1,go:null});t.pose(k,'climb')
 for(const q of t.props('cyfra'))if(q.tag&&abs(q.x-b.x)<70&&abs(q.y-b.y+50)<100){if(q.n===1)t.g.one=1;t.take(q);t.emit('coin',b.x,b.y)}
 t.cam({x:b.x+200,y:380,z:.95,k:n<30?.1:.3})
 if(n===60)t.say('lecimy',k)
 // Old acquaintances, met at eye level.
 const meet=(id,at,f)=>{if(!b[id]&&b.x>at){b[id]=b.t;f()}}
 meet('m1',1237,()=>{t.put('lozkol',b.x+760,430,{vx:3.4,vy:0,front:0,small:1,tag:'bed'})})
 meet('m2',2533,()=>{for(const [d,y,c] of [[820,300,'chudy'],[930,380,'balast']]){const p=t.npc(c,b.x+d,y,{tag:'par',pose:'climb',f:-1});p.hold='parasol';p.part={st:'down',a:0};p.fx=b.x+d;p.fy=y}})
 meet('m3',4405,()=>{const p=t.npc('dekarz',b.x+900,420,{tag:'dach',pose:'sit',f:-1});p.part={st:'down',a:0};p.fx=b.x+900;p.fy=430;t.put('dachl',b.x+900,430,{small:1})})
 meet('m4',5629,()=>{t.put('szyld',b.x-900,170,{vx:15,vy:.1,va:.012,front:0})})
 // Tea is still being served.
 meet('m5',6421,()=>{const x=b.x+950,q=t.npc('bronia',x,330,{tag:'cz',pose:'sit',f:-1}),o=t.npc('olek',x-86,540,{tag:'cz',pose:'climb',f:-1});q.fx=x;q.fy=330;o.fx=x-86;o.fy=544;o.deaf=1;q.part={st:'down',a:0};o.part={st:'down',a:0};t.put('babcia',x,330,{tag:'cz',small:1,ox:x-90,oy:480})})
 meet('m6',8293,()=>{for(let i=0;i<9;i++)t.put('karta',b.x-700-i*46,b.y-160+(i*83)%320,{vx:14-i*.25,vy:.2,va:.15+i*.01,front:1,n:i})})
 for(const p of [...t.s.players])if(p.fx!==undefined){p.fx+=p.tag==='par'?3.1:p.tag==='cz'?4.3:3.6;p.x=p.fx;p.y=p.fy+sin(b.t/23+(p.tag==='cz'?0:p.id))*16;p.vx=p.vy=0;p.ground=-1;if(p.tag==='cz'&&!p.deaf){const q=t.props('babcia')[0];if(q){q.x=p.x;q.y=p.y;q.ox=p.x-90;q.oy=p.y+150}}if(!p.hi&&!p.deaf&&p.fx-b.x<330){p.hi=1;if(t.quiet||p.tag!=='par')t.say({dach:'nadachu',cz:'herbata'}[p.tag]||'hej',p)}if(p.tag==='dach'){const q=t.props('dachl')[0];if(q){q.x=p.x;q.y=p.y+4}}if(p.fx<b.x-1000)t.gone(p)}
 // Beds and roofs are soft enough to land on.
 for(const [q,w,h,line] of [...t.props('lozkol').map(q=>[q,64,-34,'spioch']),...t.props('dachl').map(q=>[q,90,-60,''])])if(b.vy>0&&abs(q.x-b.x)<w&&abs(q.y+h-b.y)<16){b.vy=-6;t.emit('spring',b.x,b.y);if(line)t.say(line)}
 if(b.x>9445&&!b.bec){b.bec=1;t.say('karczma','bec')}
 if(b.x>10021){t.shake(12);t.emit('door',b.x,b.y);t.emit('stamp',b.x,b.y);t.all.forEach(p=>p.pose='');t.cut('karczma')}
}
// Before anybody jumps he tries it himself. Somebody has to hold the string.
function kite(t,b,k){
 const g=t.g,n=g.wc-BLOW
 k.anchor=0;for(const q of g.ties)q.len=420
 if(b.t===150)t.say('najpierw',k)
 if(!b.fly){t.pose(k,'');if(b.t>40)t.walk(k,1660,2,1);if(b.t>200&&g.wn===2)t.tip('kotwica',200);if(b.t>200&&n===0){b.fly=1;b.held=0;b.fx=k.x;t.emit('grip',k.x,560)}return}
 b.fly++;const u=min(1,b.fly/112),h=sin(u*PI);k.go=null;k.part={st:'down',a:0};k.vx=k.vy=0;k.ground=-1;k.f=1;k.hold='firanka';t.pose(k,'flail')
 const firm=t.all.some(p=>p.guard>0);if(b.fly<70&&firm)b.held++
 if(b.fly>12&&b.fly<70&&!firm)for(const p of t.all)if(p.ground>=0){p.vx=5;if(p.x>1680)p.x=1680}
 t.cam(b.fly<110?{x:1780,y:440,z:.84,k:.06}:undefined);k.x=b.fx+h*250;k.y=600-h*250;if(b.fly===20)t.say(b.held>4?'widok':'puszcza',k)
 if(u<1)return
 k.part=null;k.y=599;k.hold='tree';t.pose(k,'');b.fly=0;b.try++;t.emit('land',k.x,k.y,{a:k.id})
 if(b.held>22||b.try>1){b.kite=b.t;t.say(b.held>22?'udane':'udane2',k);g.tipAt=0}
}
const ready=(t,x)=>{if(!pal(t))pair(t,x)}
const over=(t,x)=>gather(t,p=>p.x>x&&p.ground>=0&&p.ground<500)
// Two players: whoever is there first waits a moment, then the other one is reeled in.
function gather(t,ok){
 const g=t.g,all=t.all,in_=all.filter(ok);if(!all.length)return false;if(in_.length===all.length){g.late=0;return true}
 if(!in_.length){g.late=0;return false}
 if((g.late=(g.late||0)+1)<170||g.up?.length)return false
 for(const p of all)if(!ok(p)){const q=in_[0];if(g.late===170)t.emit('snag',p.x,p.y-30,{a:q.id,b:p.id,n:1});p.x+=(q.x-30-p.x)*.09;p.y+=((g.late<200?430:q.y-2)-p.y)*.14;p.vx=p.vy=0;p.ground=-1;p.act=null;p.inv=9;if(abs(q.x-30-p.x)<14&&g.late>214){p.x=q.x-30;p.y=q.y-1;p.vy=1}}
 return false
}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch6',name:'Wichura',first:'zero',tune:'gale',
 people:{sasiad:['Pan spod 850','#8a9a78','straw'],gracz:['Gracz','#7f8f6a','cap'],graczka:['Graczka','#b48a94','bun'],spioch:['Ktoś w łóżku','#8fb0c4','']},
 foes:{
  balast:{...base.zbir,col:'#7d8f9c',hat:'cap',hp:44,dmg:.36},
  chudy:{...base.noz,col:'#b99a5a',hat:'hood',hp:34,dmg:.36},
  dekarz:{...base.osil,col:'#8c6a5a',hat:'beard',hp:105,dmg:.6}
 },
 maps:{
  z:{sky:'gale',w:4800,solids:[[-200,600,1010,44,0],[1010,600,420,44,0],[1790,600,500,44,0],[3190,600,370,44,0],[3760,600,330,44,0],[1120,470,170,16,1],[1900,455,190,16,1]],hooks:[]},
  d:{sky:'gale',name:'Górą',w:10309,solids:[[-200,600,920,44,0],[9841,600,900,44,0]],hooks:[]},
  a:{sky:'gale',w:8300,solids:[[-200,600,1010,44,0],[950,600,790,44,0],[2380,600,1300,44,0],[4220,600,500,44,0],[5720,600,520,44,0],[6240,600,200,44,0],[6440,600,1900,44,0],[1040,470,150,16,1],[2620,460,170,16,1],[3080,460,170,16,1],[7340,470,170,16,1]],hooks:[[3890,305]]},
  b:{sky:'tail',night:true,name:'Pod Łopatkami',w:1500,solids:[[-200,600,1900,44,0]],hooks:[]},
  c:{sky:'tail',night:true,name:'Po wszystkim',w:2300,solids:[[-200,600,1130,44,0],[1160,600,1300,44,0],[926,600,238,12,1]],hooks:[]}
 },
 tips:{
  wiatr:'Trzy razy spokój, za czwartym dmucha. Przytrzymaj UNIK, żeby ustać.',
  kotwica:'Trzymaj UNIK, kiedy dmucha. Pan Kluska wisi na tobie.',
  firanka:'Trzymaj SKOK, żeby się wznieść. Puść, żeby opaść.',
  lot:'Czekaj na poryw. Skocz razem z nim.',
  kreci:'SZARFA kręci panem Kluską. On o tym wie.',
  kolko:'W skoku przytrzymaj SZARFĘ przy pierścieniu.',
  bujaj:'Biegnij na tę stronę, w którą lecicie.',
  drzwi:'Biegnij w drzwi i nie przestawaj.'
 },
 lines:{
  karty:[['gracz','Siada pani? Brakuje nam trzeciego do kart.','hum'],['graczka','Kto ma wiatr za plecami, ten rozdaje.','sly']],
  karty2:[['graczka','Trzy trefl. Proszę trzymać karty nisko.','focus']],
  karty3:[['gracz','Trudno. Znowu wygrała pogoda.','resign']],
  lap:[['olek','Iga! Sznurek się skończył, a ja lecę dalej!','fear']],
  olekmam:[['olek','Mam cię! To znaczy: ty mnie. Prawie.','relief']],
  olekmokry:[['olek','Wszystko dobrze! Woda ciepła! Lecę za babcią!','joy']],
  najpierw:[['kluska','Najpierw spróbuję ja. Jeśli mnie poniesie, panią tym bardziej.','focus'],['kluska','Pani trzyma. Mocno, jeśli można.','hum']],
  widok:[['kluska','Widzę drugi brzeg! Jest dalej, niż mówili!','awe']],
  puszcza:[['kluska','Pani jedzie razem ze mną! Nie o to chodziło!','fear']],
  udane:[['kluska','…Dziękuję. Firanka trzyma. Pani też.','relief']],
  udane2:[['kluska','Zapiszmy, że się udało. Teraz pani kolej.','hum']],
  daleko:[['kluska','Karczma! Zapalili światło, żeby było widać, jak daleko.','hum'],['ja','Pana firanka uniesie dwoje?','ask'],['kluska','Unosiła już karnisz.','proud']],
  lecimy:[['kluska','Nie patrzę w dół. Proszę opowiadać, co widać.','fear'],['ja','Mokro.','fear'],['kluska','Dziękuję.','resign']],
  spioch:[['spioch','Jeszcze pięć minut…','tired']],
  hej:[['chudy','Dzień dobry! Polecam ten lot, tylko nie ma jak wysiąść!','joy']],
  nadachu:[['dekarz','Dach już znalazłem! Teraz szukam domu!','proud']],
  herbata:[['bronia','Siadajcie, siadajcie. A, nie ma na czym.','hum'],['olek','Iga! Ja steruję!','joy']],
  auc:[['kluska','Przepraszam ten słup!','fear']],
  auc2:[['kluska','To było moje drugie kolano.','resign']],
  piana:[['kluska','Buty! Moje dobre buty!','fear']],
  sto:[['sasiad','Miałem adres osiemset pięćdziesiąt! Świadkowie potwierdzą!','fear']],
  piec:[['sasiad','Zostało pięćdziesiąt. Trudno, pięćdziesiąt też ładnie.','resign']],
  zero:[['sasiad','Zero?! Przecież dopiero powiesiłem firanki!','anger']],
  setki:[['sasiad','Moje setki! Pani złapała moje setki!','joy']],
  dziesiatki:[['sasiad','Dziesiątki! Tych szkoda najbardziej!','sad']],
  babcia:[['olek','Babciu Broniu, niżej!','fear'],['bronia','Trzymaj równo, Olek. Szkoda herbaty.','focus']],
  hop:[['kluska','Dzień dobry! Uwaga, tu jest krawędź!','hum']],
  wezel:[['ja','…Dziękuję.','relief'],['kluska','Proszę bardzo.','hum'],['ja','Stanął pan na moim szalu.','anger'],['kluska','Tak. Celowo.','proud'],['ja','A pana czemu wiatr nie zwiewa?','ask'],['kluska','Walizka, grusza i charakter.','proud'],['kluska','Proszę mnie obwiązać. Ja posiedzę, pani polata.','hum']],
  wezel2:[['kluska','Dzień dobry. Trochę wieje.','hum'],['ja','A pana jakoś nie zwiewa.','awe'],['kluska','Walizka, grusza i charakter.','proud'],['kluska','Proszę mnie obwiązać. Ja posiedzę, pani polata.','hum']],
  liczy:[['kluska','Raz, dwa, trzy — i dmucha. Liczę od rana.','focus'],['kluska','Przy „dmucha” proszę skakać.','focus']],
  czeka:[['kluska','Ja popuszczam szarfę, pani leci. Raz, dwa, trzy…','focus']],
  teraz:[['kluska','Teraz ja! Proszę szarpnąć! Nie obrażę się!','joy']],
  sam:[['kluska','To ja może polecę z następnym porywem!','hum']],
  firanka:[['kluska','…Dziękuję. Mówiłem, że firanka się przyda.','relief']],
  lozko:[['ja','Czy tu właśnie przeleciało łóżko?','fear'],['kluska','Zajęte.','hum']],
  mam1:[['kluska','Mam panią.','relief'],['ja','…Dziękuję.','relief']],
  mam2:[['kluska','Drugi raz.','sly'],['ja','Zdradliwa ta dziura.','resign']],
  mam3:[['kluska','Trzeci raz. Do jedenastu jeszcze daleko.','sly']],
  mam4:[['kluska','Czwarty. Może pożyczyć pani walizkę?','sly']],
  mam5:[['kluska','Proszę. I jeszcze raz proszę.','hum']],
  przepraszam1:[['kluska','Przepraszam! Przepraszam! Przepraszam!','fear']],
  przepraszam2:[['kluska','Proszę uważać na Bożenę!','fear']],
  przepraszam3:[['kluska','Dzień dobry! Do widzenia! Dzień dobry!','awe']],
  przepraszam4:[['kluska','Ładny stąd widok. Był.','resign']],
  balast:[['balast','O, ten pan! Ile pan waży?','ask'],['kluska','To dość osobiste pytanie.','resign'],['balast','Dach nam odlatuje. Posadzimy pana na kalenicy i spokój.','sly'],['ja','To mój balast. Proszę szukać swojego.','sly']],
  dekarz:[['dekarz','Pan z drzewkiem na dach, drzewko do środka!','anger']],
  parasol:[['chudy','Tylko otworzę na chwil—','fear']],
  dach:[['dekarz','Dach! Za dachem!','fear'],['kluska','Mam nadzieję, że nikt nie zostawił mleka na gazie.','hum']],
  dzwig:[['kluska','Dźwig potrzebuje przeciwwagi. Mam w tym doświadczenie.','proud'],['kluska','Pani skacze na kółko. Ja usiądę tutaj.','focus']],
  dzwig2:[['kluska','Teraz przejdę górą. Proszę nie patrzeć, wyglądam wtedy niemądrze.','resign']],
  tratwa:[['kluska','Podłoga się buja. Zawsze to lepsze niż jej brak.','hum']],
  trzask:[['ja','Co trzasnęło?','fear'],['kluska','Coś, co było nam niepotrzebne. Mam nadzieję.','fear']],
  bujaj:[['kluska','Pani w prawo, to i ja w prawo. Tylko chwilę później.','focus']],
  dolecial:[['kluska','Przystanek na żądanie. Bardzo dziękuję.','relief']],
  trzeszczy:[['kluska','Pani Igo. Ta deska ostrzega.','fear']],
  wisi:[['ja','Spokojnie, ja tu pracuję.','proud'],['kluska','Widzę. Podać pani drugi koniec szarfy?','hum'],['ja','Niech pan rzuci!','fear'],['kluska','Rzucam krzywo. Wolę podać do ręki.','focus']],
  wisi2:[['kluska','Nie ma pośpiechu.','hum']],
  wisi3:[['kluska','Mogę tak do rana. Ręka mi zdrętwieje, ale wytrzymam.','tired']],
  wziela:[['ja','…Dziękuję.','relief'],['kluska','Proszę. Zdradliwa ta deska.','sly'],['ja','Deska zachowała się bez zarzutu.','sly'],['ja','Czemu pan po prostu nie zarzucił szarfy?','ask'],['kluska','Mogła pani mieć zajęte ręce. Albo własny plan.','sad']],
  slup:[['rownia','Proszę stanąć. I schować ten szal.','focus'],['rownia','To jedyny pionowy słup w promieniu kilometra. Zostaję tu.','fear']],
  rzut1:[['rownia','Nie rzucać! To słup służbowy!','anger']],
  rzut2:[['rownia','Jeszcze raz, a wejdę jeszcze wyżej!','anger']],
  rzut3:[['rownia','Stąd widać już pani maniery!','anger']],
  rada:[['kluska','Może nie rzucać. Może po prostu podać rękę.','hum']],
  patrzy:[['rownia','Sprawdzam tylko, czy trzyma pani prosto.','focus']],
  bierze:[['rownia','Dwa stopnie w lewo. Biorę mimo to.','relief']],
  told0:[['rownia','Nikomu ani słowa. O tym słupie też.','focus']],
  told1:[['rownia','Skoro wszyscy wiedzą, że most krzywy, mogę się czasem potrzymać.','relief']],
  linijka:[['sasiad','Wezmę. Ale zero idzie ze mną.','proud']],
  karczma:[['bec','Nie dziś! Dziś trzymam dach!','anger'],['bec','Do środka! Walczymy z drzwiami!','focus']],
  drzwi:[['bec','Wichura kontra karczma! Plecami w drzwi, już!','focus']],
  olekd:[['olek','Biegnę! Trzymam! Już zamknięte?','ask']],
  bronia:[['bronia','Przeciąg to jeszcze nie powód, żeby wstawać.','tired']],
  szyld:[['bec','Mój szyld! Od trzech kilometrów go wołam!','joy']],
  piec2:[['bec','Dobra, odsuńcie się. Piec idzie pod drzwi.','focus'],['ja','Miała pani piec? Przez cały ten czas?','anger'],['bec','Chciałam zobaczyć, jak sobie poradzisz.','sly'],['bec','Osiem na dziesięć. Dwa punkty mniej, bo nikt się nie śmiał.','proud'],['kluska','Ja się śmiałem. Po cichu.','hum']],
  zupa:[['bec','Dziś zupa z tego, co wpadło drzwiami.','hum'],['ja','To guzik?','ask'],['bec','To przyprawa.','sly']],
  bozena:[['kluska','Nowy listek. W taką pogodę.','awe'],['kluska','Uparta. Ciekawe po kim.','hum']],
  bozena2:[['kluska','Dziękuje. Ona też zawsze trochę po czasie.','relief']],
  prawie:[['kluska','Pani Igo, mam niezręczne pytanie.','sad'],['ja','Że mnie pan dziś łapał? Nikomu nie powiem.','sly'],['kluska','Nie o to chodzi. Kiedy to pani łapie mnie —','sad'],['ja','Jedenaście razy! I dwunasty też złapię, słowo Straży!','proud'],['kluska','…Dziękuję.','sad'],['ja','To o co pan chciał zapytać?','ask'],['kluska','Czy dolać pani zupy.','resign']],
  prawie2:[['kluska','Dolałem. Proszę jeść, póki gorąca.','hum']],
  list:[['ja','Pański list! Mam już okulary — przeczytam, jak wyschnie.','joy'],['kluska','Nie ma pośpiechu. Już się przyzwyczaiłem.','resign']],
  spiewa:[['bronia','Hej, wieje nam, hej, zwiało nam płot…','joy'],['olek','Potem jest o koniach. Zawsze jest o koniach.','resign']],
  olek:[['olek','Dziś ty wisiałaś, a on trzymał.','sly'],['ja','Tylko raz.','resign'],['olek','Pytam, bo prowadzę tabelę.','sly']],
  rownia:[['rownia','Prosto.','focus']],
  rownia2:[['rownia','Szyld wisiał krzywo. Teraz leży idealnie prosto.','proud']],
  adres0:[['sasiad','Zero to też adres. Krótszy i łatwiej zapamiętać.','resign']],
  adres1:[['sasiad','Osiemdziesiąt! Dzięki pani mam osiemdziesiąt — od jutra siedemdziesiąt dziewięć.','joy']],
  deska:[['ja','Pod łatą ktoś napisał: „PRZEPRASZAM. MOŻE BYĆ POMIDOROWA.”','joy'],['ja','„JESTEM NA 604.” No nareszcie jakiś adres!','joy']],
  cicho:[['bec','Ucichło. Nie wychodź, bo zaraz znów… A, idź. I tak pójdziesz.','resign']],
  kladka:[['kluska','Dobry wieczór. Wyszedłem na chwilę, a tu zabrakło podłogi.','hum'],['kluska','Ja nie skaczę. Ja drobię.','hum']],
  kladka2:[['kluska','O, pani trzyma, ja idę. Ładnie to wymyśliliśmy.','joy']],
  oddaje:[['kluska','Oddaję. Cała i sucha.','relief']],
  osiem:[['ja','Osiem gwiazd z tyłu. Zgadza się.','relief']],
  przod:[['ja','Chwila… coś mi błyszczy na okularach.','hum']],
  dalejjest:[['ja','Panie Tobiaszu? A ta jedna gwiazda z przodu?','fear'],['kluska','…Dobre pytanie.','awe']]
 },
 beats:{
  // An address in the wind, and nobody walks where they meant to.
  zero:{map:'z',at:240,check:true,
   set(t){t.g.wc=0;t.put('adres',500,600,{text:'850',w:120});t.npc('sasiad',640,undefined,{tag:'zero',f:-1});pair(t,4030);t.put('maszt',820,600,{small:1});t.put('maszt',1960,600,{small:1});t.put('maszt',3940,600,{small:1});t.put('wegiel',1180,600,{w:110});t.put('pranie',2150,600,{w:130})},
   start(t,b){t.mood(1);t.goal(2250);t.tip('wiatr',420);b.n=0;t.g.bare=1;t.g.mum=1;const k=pal(t);k.anchor=1;t.pose(k,'sit');k.f=-1
    b.q=t.solid(2300,600,210,14,0,{look:'stolik'}).id;t.npc('gracz',2350,598,{tag:'g1',pose:'sit',f:1});t.npc('graczka',2462,598,{tag:'g2',pose:'sit',f:-1})},
   step(t,b){
    const q=t.floor(b.q),ride=t.all.some(p=>p.x>q.x-4&&p.x<q.x+214&&p.ground>=0),last=t.p.x>3890;t.g.edge=last?1:0
    const on=wind(t,last?1.3:.85,ride),a=t.props('adres')[0],z=t.who('zero'),k=pal(t);if(t.p.x>3700)saves(t,k)
    if(t.now('back'))t.heal(.1)
    if(t.g.wc===BLOW+8&&b.n<2){b.n++;a.text=['','50','0'][b.n];const d=t.put('cyfra',440+b.n*40,520,{n:b.n===1?8:5,vx:6.5,vy:-1.6,va:.05,silk:1,w:60,h:90,front:1});b['d'+b.n]=d.id;t.emit('rip',500,500);t.say(b.n===1?'sto':'zero',z)}
    if(b.n===1&&t.g.wc===20)t.say('piec',z)
    for(const n of [1,2])if(b['d'+n]&&t.got(b['d'+n])){t.take(b['d'+n]);b['d'+n]=0;if(n===1)t.g.one=1;t.say(n===1?'setki':'dziesiatki',z);t.emit('coin',t.p.x,500)}
    if(b.n===2&&!b.run&&t.g.wc===60){b.run=1;z.hold='zerko';a.text='';t.walk(z,1400,3.4)}
    if(b.run&&z&&z.x>1380)t.gone(z)
    if(on&&t.time%23===0&&!ride)t.put('smiec',t.p.x-800,300+t.rnd()*200,{vx:9+t.rnd()*4,vy:-.2,va:.08,n:t.rnd()*5|0,front:1})
    if(b.t===330)t.put('szyld',t.p.x-900,190,{vx:10,vy:0,va:.012,front:1})
    // A game that was going on before the weather and will go on after it.
    const g1=t.who('g1'),g2=t.who('g2'),run=ride&&t.p.x>2230;let X=q.x+(run?t.g.wk*9.6:-3);X=t.clamp(X,2300,2972);if(b.shore)X=2972;t.move(q,X,600+sin(t.time/19)*2)
    for(const [p,d] of [[g1,46],[g2,166]])if(p){p.part={st:'down',a:0};p.x=q.x+d;p.y=q.y;p.vx=p.vy=0;p.ground=0}
    if(X>=2972&&!b.shore&&ride){b.shore=1;t.emit('knock',3180,600)}
    if(ride&&!b.ask){b.ask=1;t.say('karty',g1);t.goal(null)}
    if(ride&&!b.play&&t.use(q.x+106,'Zagraj',undefined,40)){b.play=b.t;t.say('karty2',g2)}
    if(b.play){const n=b.t-b.play;if(ride&&n<240)t.all.forEach(p=>{p.pose=abs(p.vx)<.8&&!p.act?'sit':''});if(n===240)t.all.forEach(p=>p.pose='');if(!b.lost&&n>40&&t.g.wc===BLOW+6){b.lost=1;t.say('karty3',g1);for(let i=0;i<7;i++)t.put('karta',q.x+106,556-i*4,{vx:7+i*.8,vy:-1.4-i*.35,va:.2,front:1,n:i})}}
    if(b.shore&&!b.on){b.on=1;t.goal(3300)}
    // Tea time does not depend on the weather. Whoever holds the string does.
    if(!b.br&&b.shore){b.br=1;const q=t.npc('bronia',t.p.x-700,300,{pose:'sit',tag:'leci'});q.part={st:'down',a:0};b.bx=q.x;t.put('babcia',q.x,300,{tag:'b',front:0,small:1});b.bt=b.t}
    if(b.bt)granny(t,b)
    if(!b.hop&&t.p.x>3780){b.hop=1;t.say('hop',k)}
    if(b.hop&&!b.set&&t.p.x>3860){b.set=1;if(t.g.wc<BLOW-20)t.g.wc=BLOW-20}
    // Past the mast there is nothing to hold on to except him.
    const up=t.g.up?.length
    if(up&&t.p.x>3880)b.was=1
    if(!b.end&&(b.was&&!up||!b.was&&t.near(t.p,k,70)&&t.p.ground>=0&&t.g.wc<BLOW-30&&b.set)){b.end=b.t;t.hold()}
    if(b.end){t.wind(0);t.g.wk=0;t.g.wc=5;if(b.t-b.end===24)t.talk(b.was?'wezel':'wezel2');if(b.t-b.end>30){t.g.mum=0;t.g.saved=b.was?1:0;t.g.edge=0;t.cut('lot')}}
   }},
  // One sits, one flies.
  lot:{map:'a',at:1560,check:true,
   set(t){t.g.wc=0;pair(t,1650);t.put('maszt',1600,600,{small:1});t.put('maszt',2460,600,{small:1})},
   start(t,b){t.mood(1);ready(t,1650);bind(t);t.g.bare=1;t.g.wc=0;t.g.mum=0;t.say('liczy',FOLK);t.emit('grip',1650,560);b.try=0;b.held=0},
   step(t,b){
    const k=pal(t),far=over(t,2400);t.g.edge=b.kite?1:0;wind(t,1);t.g.l=1500
    if(!b.kite){kite(t,b,k);return}
    const age=b.t-b.kite
    if(age===30){t.tip('lot',700);t.goal(2500);t.say('czeka',k)}
    if(!b.come){k.anchor=1;if(!t.g.trip&&!t.g.spin&&k.x<1690&&!t.g.wk)t.walk(k,1690,1.6,1)}
    slack(t,b.come?260:t.g.wn===3||t.all.some(p=>p.x>1740)?830:260)
    if(age%700===650&&!far)t.say('czeka',k)
    if(!b.bed&&age>240){b.bed=1;t.put('lozkol',t.p.x-1000,240,{vx:8,vy:0,va:0,front:1});b.bt=b.t}
    if(b.bt&&b.t-b.bt===130)t.say('lozko')
    if(far&&!b.far){b.far=b.t;t.g.tipAt=0;t.say('teraz',k)}
    if(b.far&&!b.come){t.cue('tap');if(b.t-b.far>640&&t.g.wc===BLOW){t.say('sam',k);pull(t,k,t.p.x-70,600,60)}}else t.cue()
    mate(t,{stay:!b.come,call:b.far&&!b.come,own:!b.far&&t.all.some(p=>p.ground<0)})
    if(b.far&&!b.come&&t.g.came>0&&k.x>2380){b.come=b.t;t.g.came=0;t.cue();t.say('firanka',k)}
    if(b.come&&b.t-b.come>120)t.go('balast')
   }},
  // Light people looking for somebody heavy.
  balast:{map:'a',at:2560,check:true,
   set(t){pair(t,2490);t.put('maszt',2460,600,{small:1});roof(t)},
   start(t,b){ready(t,2490);t.g.tipAt=0;bind(t,300);t.mood(1);if(!t.props('dach').length)roof(t);t.g.l=2390;t.goal(3000);b.w=0;t.g.spun=0},
   step(t,b){
    wind(t,b.w?.5:.7);const k=mate(t,{l:2430,r:3600}),r=t.props('dach')[0]
    if(!b.w&&(t.p.x>2720||b.t>500)){b.w=1;b.at=b.t;t.lock(2400,3600);t.crew(1);const a=t.foe('balast',3300,undefined,{wait:170});t.foe('chudy',3420,undefined,{wait:230});t.foe('balast',3520,undefined,{wait:290});t.say('balast',a);t.goal(null)}
    // The gust takes whoever is not standing firmly, on either side.
    if(t.g.wk>.3)for(const p of t.foes)if(p.ground<0||p.stun)p.vx+=t.g.wk*1.2
    if(b.w===1&&b.t-b.at===200)t.tip('kreci',800)
    if(b.w===1&&b.t-b.at>200&&!t.g.spun)t.cue('tap');else if(b.w)t.cue()
    // A bad moment for an umbrella.
    if(t.g.wc===BLOW+4)for(const p of t.foes)if(!p.sail&&!p.poise&&(p.hp<p.max*.55||b.t-b.at>1500)){p.sail=1;p.team=0;p.npc=1;p.hold='parasol';p.act=null;p.stun=p.down=0;p.part={st:'down',a:0};if(p.kind==='chudy'||t.quiet)t.say('parasol',p);t.pose(p,'climb')}
    for(const p of [...t.s.players])if(p.sail){p.x+=5+p.sail*.12;p.y-=min(6,p.sail*.12);p.sail++;p.vx=p.vy=0;p.ground=-1;if(p.y<-160||p.sail>150)t.gone(p)}
    if(r){r.up=b.w?min(1,(b.t-b.at)/1700):0;r.lost=b.off?b.t-b.off:0}
    const left=t.foes.length
    if(b.w===1&&(left<=1||b.t-b.at>1300)&&!b.big){b.big=1;b.w=2;b.at2=b.t;const p=t.foe('dekarz',3500,undefined,{wait:90});t.say('dekarz',p);t.foe('chudy',2460,240,{wait:140})}
    if(b.w===2&&(!left||b.t-b.at2>1500)&&!b.off){b.off=b.t;t.emit('rip',3420,380);t.shake(9);let p=t.foes[0];for(const q of t.foes)if(q!==p)q.sail=1;if(!p)p=t.npc('dekarz',3380,undefined,{tag:'dek'});p.team=0;p.npc=1;p.hp=max(p.hp,1);p.pose='';p.stun=p.down=0;b.run=p.id;t.say('dach',p);t.walk(p,3640,5.4);t.free();t.cue()}
    if(b.off){const p=t.s.players.find(q=>q.id===b.run),n=b.t-b.off;if(p&&(n>70||p.x>3600)&&!p.sail){p.sail=1;p.part={st:'down',a:0};t.pose(p,'climb')}if(n>190){t.heal(.4);t.go('dzwig')}}
   }},
  // The heavier one has a seat, the lighter one has a ring.
  dzwig:{map:'a',at:3440,check:true,
   set(t){pair(t,3380);t.put('dzwig',3560,600,{w:200})},
   start(t,b){t.g.tipAt=0;ready(t,3380);t.untie();t.mood(1);t.g.l=2900;if(!t.props('dzwig').length)t.put('dzwig',3560,600,{w:200});t.goal(4300);t.say('dzwig',FOLK);t.g.spin=null;b.st=0},
   step(t,b){
    const k=pal(t),d=t.props('dzwig')[0],hang=t.all.some(p=>p.act?.k==='swing');wind(t,t.p.x>4150?.15:.55);saves(t,k);for(const p of t.all)if(p.x>4230&&p.ground<0&&p.act?.k!=='swing')p.vx=min(p.vx,3.4)
    d.a=(d.a||0)+((hang?1:0)-(d.a||0))*.12;d.sit=b.st===1?1:0
    if(b.st===0){k.anchor=0;if(k.y<595||abs(k.x-3486)>18)t.walk(k,3486,5.4,1);else{b.st=1;b.at=b.t;t.tip('kolko',200)}}
    if(b.st===1){
     t.cam({x:t.clamp(t.p.x+130,3500,4300),y:430,z:.86,k:.06})
     k.go=null;t.pose(k,'sit');k.x=3486;k.y=568-d.a*46;k.vy=k.vx=0;k.part={st:'down',a:0};k.f=1
     if(t.p.x>3560&&t.p.x<4215&&!hang)b.t-b.at>200&&t.cue('hold');else t.cue()
     if(over(t,4230)){b.st=2;b.at=b.t;t.cue();t.cam();t.g.tipAt=0;t.say('dzwig2',k);b.x=3486}
    }
    if(b.st===2){
     // Up the arm and over, one careful step at a time.
     b.x+=3.4;const x=b.x,y=x<3620?568-(x-3486)/134*300:x<4120?268+(x-3620)*.02:null;t.pose(k,x<3620?'climb':'arms');k.part={st:'down',a:0};k.vy=k.vx=0;k.f=1
     if(y!==null){k.x=x;k.y=y}else if(!b.jump){b.jump=1;pull(t,k,4300,600,40)}
     if(b.jump){if(t.g.trip)trip(t,k);else{b.st=3;b.at=b.t;k.part=null;t.pose(k,'')}}
    }
    if(b.st===3&&b.t-b.at>30)t.go('hustawka')
   }},
  // A piece of floor on two ropes.
  hustawka:{map:'a',at:4440,check:true,
   set(t){pair(t,4380)},
   start(t,b){t.g.tipAt=0;ready(t,4380);bind(t,330);t.mood(1);t.g.l=4270;t.goal(4900);const q=t.solid(RAFT.x-RAFT.l*sin(RAFT.out)-RAFT.w/2,600,RAFT.w,18,0,{look:'tratwa'});b.q=q.id;b.a=-RAFT.out;b.v=0;b.st=0;t.say('tratwa',FOLK)},
   step(t,b){
    const q=t.floor(b.q),mid=q.x+RAFT.w/2,on=p=>p.x>q.x-6&&p.x<q.x+RAFT.w+6
    wind(t,b.st?.32:.5)
    const k=mate(t,b.st===1?{l:q.x+40,r:q.x+RAFT.w-40}:b.st===2?{}:{})
    if(b.st===0){if(gather(t,p=>on(p)&&p.ground>=0)&&!t.g.trip&&!t.g.spin){if(!on(k)||k.ground<0){if(b.t%90===0)pull(t,k,mid-60,600,30)}else{b.st=1;b.at=b.t;t.emit('creak',mid,500);t.tip('bujaj',900);t.goal(null)}}}
    if(b.st===1){
     const n=b.t-b.at,p=t.all.reduce((s,p)=>s+(on(p)?t.clamp((p.x-mid)/60,-1,1):0),0)/max(1,t.all.length)
     // Weight on the leading side adds a little every time. Those who only stand are carried by him, slowly.
     const help=n>700?sign(b.v)*min(1.3,(n-700)/700):0
     b.v+=-RAFT.k*b.a+RAFT.k*.034*(abs(p)>.4?p:0)+RAFT.k*.034*help+t.g.wk*RAFT.k*.03;b.v*=.9992
     if(!b.cut&&b.a>0){b.cut=1;b.v*=.7;t.emit('rip',mid,300);t.shake(6);t.say('trzask')}
     b.a+=b.v;const X=RAFT.x+RAFT.l*sin(b.a)-RAFT.w/2,Y=600+RAFT.l*(cos(b.a)-cos(RAFT.out));t.move(q,X,max(600,Y))
     if(b.cut&&!b.told&&n>330){b.told=1;t.say('bujaj',k)}
     if(b.told&&!t.g.trip&&!t.g.spin&&t.g.wn<2)t.walk(k,t.clamp(mid+sign(b.v)*70,q.x+50,q.x+RAFT.w-50),3)
     if(floor(n/50)!==floor((n-1)/50)&&abs(b.v)>.006)t.emit('creak',mid,400)
     t.cam({x:mid+40,y:500,z:.92,k:.08})
     if(n===260)t.put('szyld',t.p.x-1000,150,{vx:10,vy:.2,va:.012,front:1})
     if(b.cut&&b.a>=RAFT.out-.012&&b.v>0){b.st=2;t.move(q,5720-RAFT.w,600);t.emit('knock',5700,600);t.shake(5);t.say('dolecial',k);t.cam();t.goal(5950);b.at=b.t}
    }
    if(b.st===2){if(over(t,5760)&&b.t-b.at>60)t.go('deska')}
   }},
  // A board gives way. This time somebody else has the scarf.
  deska:{map:'a',at:5820,check:true,
   set(t){pair(t,5760);t.put('maszt',6030,600,{small:1})},
   start(t,b){t.g.tipAt=0;ready(t,5760);bind(t,300);t.mood(1);t.goal(6330);t.g.l=5740;t.g.r=6420;b.st=0;b.hp=0},
   step(t,b){
    const k=mate(t,{r:b.st?6190:6170,calm:b.st>1,own:b.st>0,stay:b.st===1||b.st===2});wind(t,b.st?.3:.6)
    if(b.st===0){
     if(!b.say&&t.p.x>6150){b.say=1;t.say('trzeszczy',k);t.emit('creak',6330,600)}
     if(t.p.x>6262&&t.p.ground>=0){b.crack=(b.crack||0)+1;t.g.crack=b.crack;if(b.crack===1)t.emit('creak',6300,600);if(b.crack===48){b.st=1;t.g.crack=99;t.g.hang=1;b.at=b.t;t.hide(5);t.emit('plank',6340,600,{n:5});t.emit('rip',6300,600);t.shake(10);t.g.spin=null;t.g.trip=null;t.pose(k,'');b.kx=k.x;k.hold='tree';t.g.up=[]}}
     return
    }
    if(b.st===1||b.st===2){
     const n=b.t-b.at;k.go=null;k.x+=(6212-k.x)*.12;k.f=1;t.pose(k,n>60?'kneel':'')
     // Hanging on the end of one plank. Everything one tries makes it creak.
     t.wind(0);t.all.forEach((p,i)=>{const X=6272+i*40,Y=684+(i?12:0),u=min(1,n/22);p.x+=(X+sin(t.time/22)*4-p.x)*.3;p.y+=(Y-p.y)*.25;p.vx=p.vy=0;p.act=null;p.dash=0;p.ground=-1;p.jumps=2;p.inv=9;p.pose='climb';p.f=-1;const pad=t.s.pads[p.id];if(pad.tap&~256&&t.time%8===0)t.emit('creak',p.x,600)})
     t.cam({x:6250,y:560,z:1.35,k:.07})
     if(n===30)t.say('wisi',k)
     if(n>90||b.st===2){b.st=2;if(!k.took)k.give=1;k.hold='';t.cue('tap')}
     if(n>700&&n%620===0)t.say(n%1240?'wisi2':'wisi3',k)
     if(t.took(k)){b.st=3;b.at=b.t;t.cue();k.give=0;k.hold='';t.g.mum=1;t.g.hang=0;t.g.up=t.all.map(p=>({id:p.id,x:p.x,y:p.y,n:0}));t.emit('snag',6280,600,{a:k.id,b:t.p.id,n:1})}
     return
    }
    // The polite part comes late.
    const n=b.t-b.at;k.go=null;if(n<170){t.wind(0);k.x+=(6190-k.x)*.1;t.cam({x:6170,y:510,z:1.35,k:.07})}
    if(n>30&&n<170){t.all.forEach(p=>{p.vx=0;p.pose='sit'});t.pose(k,'sit')}
    if(n===100)t.talk('wziela')
    if(n===170){t.all.forEach(p=>p.pose='');t.pose(k,'');k.hold='tree';t.cam();t.g.mum=0;t.g.r=8300;k.took=0;t.go('slup')}
   }},
  // Somebody else has found something straight to hold on to.
  slup:{map:'a',at:6130,check:true,
   set(t){t.hide(5);pair(t,6070);post(t)},
   start(t,b){t.hide(5);ready(t,6070);if(!t.props('slup').length)post(t);bind(t,300);t.mood(1);t.g.l=5760;t.goal(6980);b.h=0;b.n=0;b.st=0},
   step(t,b){
    const p=t.p,r=t.who('rownia'),z=t.who('zero'),lee=p.x>6800&&p.x<7180,far=p.x>6440
    // He crosses the hole when the other end is fixed.
    const k=mate(t,{l:k0(t)>6440?6470:5790,r:k0(t)>6440?7950:6190,call:1,own:lee})
    wind(t,.62,lee);slack(t,far&&k.x<6260?700:300)
    if(far&&k.x<6260&&p.ground>=0&&p.x>6500&&!t.g.trip&&!t.g.spin){b.cw=(b.cw||0)+1;if(b.cw>100)pull(t,k,p.x-80,600,46);else t.cue('tap')}else if(b.st<1)t.cue()
    b.r0??=t.g.r;t.g.r=b.st<2?7170:b.r0
    if(b.st<2){
     const y=540-min(2,b.h)*62;r.y+=t.clamp(y-r.y,-7,1.4);r.x=7010;r.vx=r.vy=0;r.ground=0;r.f=p.x<r.x?-1:1;r.wide=195;t.pose(r,'climb');r.part={st:'down',a:0}
     if(b.h>0&&(b.cool=(b.cool||0)+1)>230){b.h--;b.cool=0}
     if(!b.st&&abs(p.x-7010)<330&&far){b.st=1;b.at=b.t;t.say('slup',r)}
     if(b.st===1){
      if(lee&&t.now('lash')){b.n++;b.h=min(2,b.h+1);b.cool=0;t.say(['rzut1','rzut2','rzut3'][(b.n-1)%3],r);t.emit('creak',7010,500)}
      if(b.t-b.at===(b.n?200:420)||b.n===2&&!b.rada){b.rada=1;t.say('rada',k)}
      const n=t.offer(r),nervous=b.palm>0&&b.palm<24&&!n;b.palm=n
      // Offered and snatched back: that is a throw, from where he hangs.
      if(nervous&&(b.nerv=(b.nerv||0)+1)%2){b.n++;b.h=min(2,b.h+1);b.cool=0;t.say(['rzut1','rzut2','rzut3'][(b.n-1)%3],r);t.emit('creak',7010,500)}
      if(t.near(p,7010,190)||b.rada)t.cue('palm')
      // Four wrong throws and he is too tired to climb: he hangs low and waits.
      if((b.n>3||b.t-b.at>1500)&&!b.low)b.low=b.t
      if(b.low){b.h=0;if(b.t-b.low>1500&&lee){b.st=2;b.at=b.t;t.save();t.cue();t.say('bierze',r);t.emit('took',7010,540,{a:p.id,b:r.id});r.part=null;t.pose(r,'');return}}
      if(n===16&&!b.look){b.look=1;t.say('patrzy',r)}
      if(n>45){b.st=2;b.at=b.t;t.f.offer=1;t.save();t.cue();t.say('bierze',r);t.emit('took',7010,540,{a:p.id,b:r.id});r.part=null;t.pose(r,'')}
     }
    }
    if(b.st===2){
     const n=b.t-b.at;k.anchor=0
     if(n===26)t.walk(r,7060,1.4,1)
     // Manners are catching.
     if(n===150){t.walk(r,7150,1.6,1)}
     if(n===215){r.hold='miarka';t.pose(r,'point');t.emit('offer',7190,540)}
     if(n===285){t.say('linijka',z);t.pose(z,'')}
     if(n===330){t.pose(r,'');r.hold='';t.walk(z,7900,2.6);t.walk(r,7930,2.4)}
     if(n===400)t.say(t.f.told?'told1':'told0',r)
     if(n>150&&!b.go){b.go=1;t.goal(7700)}
     if(n===240&&t.quiet)0
     if(n>300&&p.x>7560)t.cut('gora')
    }
   }},
  // Two people, one curtain and nothing underneath for a while.
  gora:{map:'d',at:360,check:true,
   set(t){pair(t,440);t.put('maszt',560,600,{small:1});t.put('karczma6',10064,600,{w:320});t.npc('bec',9898,undefined,{size:1.42,f:-1,pose:'carry'});t.g.wc=0},
   start(t,b){bind(t,300);t.mood(1);t.g.r=10309;t.g.l=60;t.goal(900);t.say('daleko',FOLK);b.st=0;b.hit=0
    for(const [n,x,y] of [[1,2029,250],[5,3901,520]])t.put('cyfra',x,y,{n,a:.2,w:60,h:90,small:1,tag:'c'+n})
    for(const [x,y,up] of POSTS)t.put('zawada',x,y,{up,small:1})},
   step(t,b){
    const k=pal(t);t.g.edge=1;wind(t,1)
    if(b.st===0){
     mate(t,{l:200,r:650,own:1,calm:1});k.hold=k.x>560?'firanka':'tree'
     const go=t.all.some(p=>p.x>690&&(p.ground<0||t.g.wk>.3));if(b.t>240&&b.t<1100&&t.quiet)t.tip('lot',30)
     if(go||b.t>1100&&t.g.wc===BLOW+6){b.st=1;b.at=b.t;t.untie();t.g.up=[];const p=t.p;b.x=max(p.x,640);b.y=min(p.y,560);b.vx=7;b.vy=-7;t.put('zagiel',b.x,b.y,{small:1});t.emit('gust',b.x,500);t.emit('catch',b.x,b.y);t.goal(null);t.tip('firanka',560);k.hold='tree'}
     return
    }
    sail(t,b,k)
   }},
  // The inn against the weather. The inn has a door.
  karczma:{map:'b',at:430,check:true,f:-1,
   set(t){inside(t);t.g.one=t.g.one||0},
   start(t,b){t.g.l=196;t.g.r=1440;t.tune('gale');t.mood(1);t.g.bare=1;t.g.wc=BEAT;b.d=.35;b.n=0;b.held=0;b.peak=0;t.goal(250);t.say('drzwi','bec');b.team=0},
   step(t,b){
    const d=t.props('drzwi')[0],on=wind(t,1);t.wind(0);const bz=t.who('bec'),o=t.who('olek')
    if(b.end){finish(t,b,d,bz);return}
    if(b.t===90)t.tip('drzwi',600)
    // Everybody leaning on the door counts, also the one who comes late.
    const near=t.all.filter(p=>p.x<290&&!p.stun),hold=near.reduce((s,p)=>s+(t.s.pads[p.id].b&1||p.guard?1.25:.5),0)/max(1,t.all.length),more=b.team*.3
    b.d=t.clamp(b.d+t.g.wk*(b.last?.05:.021)-(hold+more)*.0165-(on?0:.004),0,1);d.open=b.d;b.peak=max(b.peak,on?b.d:0)
    if(on&&b.d>.12)t.wind(b.d*1.15)
    t.g.blow=on?b.d*t.g.wk:0
    if(on&&b.d>.5&&t.time%14===0)t.put('smiec',180,380+t.rnd()*150,{vx:10+t.rnd()*4,vy:-.1,va:.1,n:t.rnd()*5|0,front:1})
    if(t.g.wc===2&&b.t>60){const ok=b.peak<.75||b.tries>2;b.peak=0;b.tries=(b.tries||0)+1;if(ok){b.n++;b.held++;if(b.n<3)t.g.wc=BLOW-70}else{t.shake(8);t.emit('door',180,500);t.all.forEach(p=>t.push(p,10,-7));t.tip('drzwi',300)}
     if(b.n===1){b.team=1;t.say('olekd','olek');t.walk(o,250,4,-1)}
     if(b.n===2){b.team=2;t.say('bronia','bronia');t.walk(bz,300,3,-1)}}
    if(b.n>=1&&!o.go)t.pose(o,on?'lean':'');if(b.n>=2&&!bz.go)t.pose(bz,on?'lean':'')
    if(b.n>=3){b.last=1
     // The third visit of the sign, this time through the door.
     if(t.g.wc===BLOW+12&&!b.sign){b.sign=t.put('szyld',150,420,{vx:14,vy:-2.6,va:.02,front:1}).id;b.d=1;t.shake(9);t.all.forEach(p=>t.push(p,9,-6));t.emit('door',180,500)}
     const q=b.sign&&t.prop(b.sign);if(q&&q.x>930){t.take(q.id);t.props('gwozdz')[0].on=1;t.emit('knock',930,300);t.shake(5);t.say('szyld',bz);b.end=b.t}}
   }},
  // Soup, a leaf, a question that is not asked.
  zupa:{map:'b',at:600,check:true,
   set(t){inside(t);const s=t.props('stove6')[0];s.x=250;t.props('gwozdz')[0].on=1;t.g.shut=1;supper(t)},
   start(t,b){t.g.l=300;t.g.r=1440;t.mood(0);t.tune('inn');t.g.bare=1;t.wind(0);t.g.wk=0;b.leaf=0;t.goal(1010)},
   step(t,b){
    const on=wind(t,max(0,.7-b.t/2600));t.wind(0)
    const k=pal(t),tree=t.props('bozena')[0],flap=t.props('lata')[0],r=t.who('rownia'),sg=t.props('gwozdz')[0],br=t.who('bronia')
    flap.on=on&&t.g.wk>.05||b.t>1500?1:0
    if(b.t===40)t.say('spiewa',br)
    if(t.use(1010,b.sat?'Kluska':'Usiądź do zupy',undefined,60)){if(!b.sat){b.sat=b.t;t.emit('tea',1040,540);t.heal(1)}else t.talk('prawie2')}
    if(b.sat){t.all.forEach(p=>{if(abs(p.vx)<.6&&abs(p.x-1010)<90&&!p.act)p.pose='sit';else p.pose=''});if(b.t-b.sat===70){t.talk('prawie');b.q=b.t;t.goal(1390)}if(b.t-b.sat===90&&t.f.letter)t.say('list',k)}
    if(t.use(1130,'Podlej Bożenę',undefined,44)){b.leaf++;tree.n=min(5,3+b.leaf);t.emit('tea',1130,560);t.say(b.leaf===1?'bozena':'bozena2',k)}
    if(t.use(700,'Mama Bęc',undefined,50))t.say('zupa')
    if(t.use(800,'Olek',undefined,44))t.say('olek')
    if(t.use(440,'Adres',undefined,56))t.say(t.g.one?'adres1':'adres0','zero')
    if(flap.on&&t.use(570,'Luźna deska',undefined,50)){t.say('deska');t.f['find.p6']=1;t.save()}
    // Straightness, demonstrated.
    if(b.t===420)t.walk(r,905,1.5,1);if(b.t===560){t.pose(r,'point');t.say('rownia',r)}if(b.t===600){sg.straight=1;t.emit('knock',930,300)}if(b.t===680){sg.fell=1;t.emit('stamp',930,600);t.shake(5);t.pose(r,'')}if(b.t===720)t.say('rownia2',r)
    if(b.q&&b.t-b.q===260){t.emit('tea',1040,540);t.say('cicho','bec')}
    if(!b.q&&b.t>900&&b.t%700===0)t.say('prawie2',k)
    if(b.q&&(t.use(1390,'Wyjdź po cichu',undefined,80)||t.p.x>1425)){t.all.forEach(p=>p.pose='');t.cut('cisza')}
   }},
  // Afterwards. Eight behind, as always.
  cisza:{map:'c',at:420,check:true,
   set(t){t.put('adres',250,600,{text:'910',w:120});t.put('ladder6',250,600,{small:1});t.npc('sasiad',292,undefined,{f:-1,tag:'zero'}).hold='mlotek';const k=t.npc(FOLK,1290,undefined,{shoes:1,f:-1,speed:.7,luggage:1});k.hold='tree';t.put('lampa6',760,600,{small:1});t.put('reling',1900,600,{small:1})},
   start(t,b){t.g.wk=0;t.g.wn=0;t.mood(0);t.tune('lamp');t.g.bare=1;t.g.ahead=0;t.goal(860);t.g.r=2100;b.st=0},
   step(t,b){
    const k=pal(t),p=t.p
    if(b.t%300===90)t.emit('knock',250,500)
    if(b.st===0){
     k.wide=430;if(!b.hi&&p.x>640){b.hi=1;t.say('kladka',k);t.walk(k,1200,1.4,-1)}
     if(p.x>800&&p.x<1000){t.cue('palm')}else t.cue()
     const n=t.offer(k);if(b.t>1200&&b.hi||n>50||n>10&&p.x>1100){b.st=1;b.at=b.t;t.cue();t.say('kladka2',k);t.emit('took',k.x,k.y-40,{a:p.id,b:k.id});t.tie(p,k,420);k.go=null}
     if(p.x>1140&&p.ground>=0&&b.hi){b.jumped=1}
     if(b.jumped&&(t.near(p,k,120)))t.cue('palm')
    }
    if(b.st===1){
     // Small steps on one beam.
     const to=p.x<1000?870:1250;if(!b.sx)b.sx=k.x;k.anchor=0;t.g.still=1;b.sx+=sign(to-b.sx)*3.2;k.x=b.sx;k.y=600;k.vy=k.vx=0;k.part={st:'down',a:0};k.ground=0;k.f=sign(to-b.sx)||1;t.pose(k,'arms');k.luggage=1
     if(abs(to-b.sx)<3){b.st=2;b.at=b.t;t.g.still=0;k.part=null;k.y=599;t.pose(k,'');k.f=sign(p.x-k.x)||1;k.give=1;k.took=0;t.say('oddaje',k)}
    }
    if(b.st===2){t.cue('tap');t.g.ties=[];if(t.took(k)||b.t-b.at>420){k.give=0;b.st=3;b.at=b.t;t.cue();t.goal(1800);t.f.offer=1}}
    if(b.st===3){
     const n=b.t-b.at;if(n===40)t.walk(k,p.x<1000?920:1300,1,-1)
     if(n<150){t.cam({x:p.x-330,y:400,z:.95,k:.03});if(n===70)t.say('osiem')}else t.cam()
     if(n===150)t.hush(1)
     if(!b.see&&n>160&&p.x>1500){b.see=b.t;t.emit('lampon',p.x+500,430)}
    }
    if(b.see){
     const n=b.t-b.see;t.g.ahead=min(1,n/90);if(n<700)t.cam({x:p.x+260,y:400,z:b.wipe?1.18:1,k:.03})
     if(n===120)t.say('przod')
     if(!b.wipe&&n>215&&t.quiet&&t.use(p.x,'Przetrzyj okulary',undefined,400)){b.wipe=b.t;t.g.wipe=t.time;t.emit('coin',p.x,540);t.hold();t.g.still=1}
     if(!b.wipe&&n>900){b.wipe=b.t;t.g.wipe=t.time}
     if(b.wipe){const m=b.t-b.wipe;if(m===20)t.walk(k,p.x-90,2.6,1);if(m===110){t.g.blink=t.time;t.emit('lampon',p.x+500,430)}if(m===170){t.say('dalejjest');t.f.light=1;t.save()}if(m>420)t.end()}
    }
   }}
 }
})
function k0(t){return pal(t)?.x??0}
function roof(t){t.put('dach',3420,600,{up:0,lost:0,w:170})}
function post(t){t.put('wegiel',6820,600,{w:110});t.put('slup',7010,600,{small:1});t.npc('rownia',7010,540,{f:-1}).part={st:'down',a:0};const z=t.npc('sasiad',7216,undefined,{tag:'zero',pose:'kneel',f:-1});z.hold='zerko';t.put('maszt',6560,600,{small:1})}
// Seated, with a cup, about two floors up. The one with the string runs out of floor.
function granny(t,b){
 const n=b.t-b.bt,q=t.who('leci'),s=t.props('babcia')[0],o=t.who('sznurek')
 if(q&&s){b.bx+=5.2+(t.g.wk||0)*2;const y=320+sin(n/26)*22-n*.1;Object.assign(q,{x:b.bx,y,vx:0,vy:0,ground:0,f:1});s.x=b.bx;s.y=y;if(!b.drop){b.ox=b.bx-90;s.ox=b.ox;s.oy=y+150}else s.ox=0
  if(b.bx>t.p.x+1300||n>1200){t.gone(q);t.take(s)}}
 if(!b.drop&&!o&&n===1){const p=t.npc('olek',b.bx-90,470,{tag:'sznurek',pose:'climb',f:1});p.part={st:'down',a:0}}
 if(o&&!b.drop){o.x=b.ox+4;o.y=s?s.y+214:520;o.vx=o.vy=0;o.ground=-1;if(n===50)t.say('babcia',o);if(o.x>3640){b.drop=b.t;o.x=3650;t.say('lap',o);t.drop1(o,{v:1.5,to:960});t.emit('rip',o.x,o.y)}}
 if(!o||!b.drop||b.olek)return
 if(o.part?.st==='fall')t.cue('tap')
 if(o.part?.st==='safe'){b.olek=1;t.cue();t.say('olekmam',o);t.walk(o,3780,4)}
 if(o.part?.st==='lost'){b.olek=1;t.cue();t.gone(o);t.hab.lost=(t.hab.lost||0)+1;const w=t.npc('olek',t.p.x-60);w.wet=1;t.say('olekmokry',w)}
}
// Inside: a room with one weak spot.
function inside(t){
 t.put('drzwi',170,600,{open:.35,w:90});t.put('gwozdz',930,300,{on:0,small:1});t.put('lata',570,470,{small:1,on:0});t.put('stove6',1300,600,{w:80});t.put('stol6',1060,600,{w:150});t.put('bozena',1130,558,{n:3,small:1})
 t.npc('bec',700,undefined,{size:1.42,f:-1});const o=t.npc('olek',800,undefined,{f:-1});t.npc('bronia',880,undefined,{f:-1,pose:'sit'});t.npc('rownia',1230,undefined,{f:-1});const z=t.npc('sasiad',440,undefined,{tag:'zero',f:1,pose:'sit'});z.hold='zerko';const k=t.npc(FOLK,1080,undefined,{f:-1,shoes:1,pose:'sit'})
}
function supper(t){const k=pal(t);k.x=1080;t.who('bec').x=700;const o=t.who('olek');o.x=800}
function finish(t,b,d,m){
 const n=b.t-b.end,s=t.props('stove6')[0];d.open=max(0,(b.d=max(0,b.d-(n>60?.03:0))));t.g.blow=0
 if(n===40)t.walk(m,s.x-60,6,1)
 if(n>40&&!b.push&&(abs(m.x-s.x)<80||n>300)){b.push=b.t}
 // Everybody in the way steps aside, or is moved politely.
 if(b.push){t.walk(m,s.x+70,4,-1);t.pose(m,'lean');s.x=max(250,s.x-6);if(b.t%16===0&&s.x>250)t.emit('wheel',s.x,600);for(const p of t.all)if(p.x<s.x&&p.x>s.x-60&&s.x>250)t.push(p,-3,-9);if(t.all.some(p=>p.x<320)&&s.x<330)for(const p of t.all)p.x=max(p.x,330)
  if(s.x<=250&&!b.done){b.done=b.t;b.d=0;t.g.shut=1;t.pose(m,'');t.emit('stamp',250,600);t.shake(6)}}
 if(b.done&&b.t-b.done===40){t.f.bec=max(t.f.bec||0,8);t.save();t.talk('piec2')}
 if(b.done&&b.t-b.done===50)t.cut('zupa')
}
}
