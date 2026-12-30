// Presentation only. Reads the state and its fx list, never changes them.
const BrawlView=(()=>{
 const {PI,sin,cos,min,max,abs,hypot,atan2,random,sign}=Math
 const colors=['#ff5a3c','#43dcf0','#ffd23f','#b48cff']
 const ink='#170f21',cream='#fff0c4'
 const themes=[
  ['#5b3a66','#ff9a62','#2a1a35','#ffd7a0'],['#1f2350','#a98be8','#171331','#d8c8ff'],['#3d1230','#ff6a30','#220c1b','#ffb45e'],
  ['#1b4a5e','#a8e6cf','#0f2836','#e4fff2'],['#3a3148','#d9a066','#1f1929','#ffe2ad'],['#0b0b22','#4b2f86','#1b1540','#c7b6ff']
 ]
 const quotes=['Mama patrzy!','I co teraz?','Za wolno!','Hehe','Chodź tu!','To było celowo','Lag!','Ale leszcz','Bez broni też umiem','Ty zmywasz!','Rozgrzewam się','Sędzia kalosz!']
 const deaths={
  void:['poleciał po chleb','zwiedza przepaść','zapomniał o podłodze','wysiadł za wcześnie'],lava:['wziął gorącą kąpiel','sprawdził temperaturę'],spike:['nadział się na problem','usiadł na jeżu'],
  saw:['przeciął rozmowę','dostał rabat 50%'],chicken:['zadziobany!','przegrał z drobiem'],bomb:['nie oddał na czas','trzymał za długo'],boom:['rozleciał się','stracił grunt'],
  head:['dostał w czapkę','stracił głowę'],flame:['dobrze wysmażony','spłonął ze wstydu'],finish:['zebrał całą serię!','FINISZER!'],slam:['wbity w ziemię','spotkał meteor'],
  scarf:['zaplątał się','dał się zawiązać'],scarfkick:['nie zauważył butów'],whirl:['poleciał bez biletu','zwiedził arenę z góry'],
  thrown:['oberwał rzutem','złapał. Twarzą.'],grab:['wyrzucony za drzwi'],gust:['odfrunął'],rail:['zdjęty z daleka'],katana:['pokrojony'],hammer:['przybity'],boomer:['wróciło do niego'],
  other:['ma dość','idzie spać','leży i myśli','liczy gwiazdy']
 }
 let c,g,W=0,H=0,dpr=1,cam={x:640,y:360,z:.7},shake=0,punch=0,kick=[0,0],lag={},thumb=0,wipe=0,wipeDir=1,ghost=null,parts=[],texts=[],rigs=new Map(),record='',wears=[],drops=[],seen=0,feed=[],flash=0,round=-1,blood=true,calm=false,ticks=0

 function init(canvas,thumbs){thumb=thumbs?1:0;c=canvas;g=c.getContext('2d');calm=matchMedia('(prefers-reduced-motion: reduce)').matches;setCalm(calm)}
 function reset(){parts=[];texts=[];rigs.clear();drops=[];seen=0;feed=[];round=-1;for(const k in names)delete names[k];SagaView.clear();Impact.clear()}
 const circle=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,max(0,r),0,PI*2);g.fill()}
 const line=(col,w,...p)=>{
  g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath()
  for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.stroke()
 }
 function label(t,x,y,size,col,align='center',edge=ink){
  t=Lang.t(t)
  g.font=Look.font(size);g.textAlign=align;g.lineJoin='round'
  if(edge){g.strokeStyle=edge.length===7?edge+'b0':edge;g.lineWidth=max(2.5,size*.13);g.strokeText(t,x,y)}
  if(size>=22){g.strokeStyle=col;g.lineWidth=size*.018;g.strokeText(t,x,y)}
  g.fillStyle=col;g.fillText(t,x,y)
 }
 // The last chapter seen names who people are.
 let world0=null
 const looksOf=p=>world0?Saga.look(world0,p.kind):{col:'#9aa58f',hat:''}
 const colorOf=p=>p.id<4?colors[p.id]:p.kind?looksOf(p).col:p.boss?'#ff3d6e':'#9aa58f'
 const nameOf=(s,id)=>s.roster[id]?.name||'Bot'

 // ---- Events
 function spark(x,y,n,col,v,extra){
  for(let i=0;i<(calm?n/3:n);i++){
   const a=random()*PI*2,k=v*(.3+random())
   parts.push({x,y,vx:cos(a)*k,vy:sin(a)*k-v*.25,r:2+random()*3,col,life:22+random()*20,g:.3,...extra})
  }
  if(parts.length>520)parts.splice(0,parts.length-520)
 }
 function ring(x,y,r,col,life=16){parts.push({x,y,vx:0,vy:0,ring:r,col,life,max:life})}
 // The same word twice in one place would only pile up: the newer one takes over.
 function say(t,x,y,size,col,life=46){texts=texts.filter(q=>q.t!==t||hypot(q.x-x,q.y-y)>150);texts.push({t,x,y,size,col,life,max:life})}
 // Two dials besides the calm switch: how hard the picture shakes, and whether the camera leans in on a blow.
 let sway=1,dive=1
 function setMotion(v){sway=v.sway;dive=v.dive}
 function setCalm(v){calm=v;SagaView.setCalm(v);Impact.setCalm(v)}
 // Highest floor under a point, or null over a gap.
 function floorUnder(s,x,y=-1e9){
  let best=null
  for(const q of Brawl.solids(s))if(q.t!==7&&x>q.x&&x<q.x+q.w&&q.y>=y-6&&(best===null||q.y<best))best=q.y
  return best
 }
 let flatLook=false,tremor={x:0,k:0,t:0}
 // What lies on the ground of this place jumps when somebody is thrown at it: leaves, snow, embers, paper, spray.
 const litters={hill:['#e8a23c','#c9622e','#f0c25a'],dusk:['#e8a23c','#b8472e'],grove:['#8fbf5a','#5f8f3c','#d6e08a'],snow:['#ffffff','#dfeaf8'],peak:['#ffd9ec','#ffffff'],forge:['#ff9a3c','#ffd98a'],dojo:['#ff8a34','#ffd9a0'],fort:['#ff7a4a','#3a2430'],town:['#f3e2c0','#d9b48a'],roofs:['#cfe2ff','#8aa8cc'],pit:['#8a6a4a','#c9a27a'],train:['#cfe0ff','#8fa8cc'],harbor:['#dff3f7','#9fc4cc']}
 function shock(s,x,y,power){
  tremor={x,k:min(1.5,power*.6),t:ticks}
  const name=(World.look()?.name||'').replace('Night',''),cols=litters[name],low=floorUnder(s,x,y);if(calm||!cols||low===null||low-y>190||parts.length>170)return
  const spray=['forge','dojo','harbor'].includes(name)
  for(let i=0;i<5+power*6;i++){const u=(random()-.5)*2,far=abs(u)*(60+power*50);parts.push({x:x+sign(u)*far,y:low-2,vx:u*(2+power*1.6),vy:-(2.4+random()*2.6*power)*(1.3-abs(u)*.7),r:1.8+random()*2.6,col:cols[i%cols.length],life:spray?24:54+random()*40,g:spray?.16:.055,leaf:spray?0:random()*6})}
 }
 const heavy=(s,e,power,col)=>(Light.flash(e.x,e.y,col||colors[e.a]||cream,power),shock(s,e.x,e.y,power),Impact.blow(s,e,power,col||colors[e.b]||colors[e.a]||cream,floorUnder(s,e.x,e.y)))
 const handlers={
  break(s,e){say('ODSŁONIĘTY!',e.x,e.y-90,38,'#ffd23f',60);ring(e.x,e.y,150,'#ffd23f',22);burst(e.x,e.y,60,'#ffd23f');spark(e.x,e.y,26,'#ffd23f',11);shake=max(shake,15);heavy(s,e,2,'#ffd23f')},
  quake(s,e){dust(e.x,e.y,26);ring(e.x,e.y,170,cream,20);shake=max(shake,18);kick[1]+=14},
  strike(s,e){shake=max(shake,e.k==='bolt'?9:5);spark(e.x,e.y,8,e.k==='icicle'?'#dff4ff':'#ffb33d',7);if(e.k==='bolt')flash=4},
  smoke(s,e){for(let i=0;i<14;i++)parts.push({x:e.x+random()*40-20,y:e.y+random()*50-25,vx:(random()-.5)*3,vy:-random()*2,r:12+random()*12,col:'#b9b3cc88',life:22+random()*12,g:-.03,puff:1})},
  roar(s,e){ring(e.x,e.y,260,'#ff3b4e',30);shake=max(shake,22);heavy(s,e,2,'#ff3b4e')},
  coin(s,e){if(e.n)say('+'+e.n+' ◉',e.x,e.y-20,20,'#ffd23f',50)},
  eat(s,e){say('ZDROWIE',e.x,e.y,20,'#8dff9a',46);spark(e.x,e.y,12,'#8dff9a',5,{g:-.05})},
  grow(s,e){say('+'+e.n+' ŻYCIA NA STAŁE',e.x,e.y,22,'#8dff9a',80);ring(e.x,e.y+40,90,'#8dff9a',22)},
  place:SagaView.event,name:SagaView.event,shake(s,e){shake=max(shake,e.n)},
  hit(s,e){
   const red=blood?'#c4102f':'#ffe08a',w=e.w||1,d=e.d||1
   for(let i=0;i<w*7;i++)parts.push({x:e.x,y:e.y,vx:d*(2+random()*5*w),vy:-random()*4*w,r:2+random()*2.6,col:i%3?red:cream,life:18+random()*16,g:.34})
   burst(e.x-d*8,e.y,10+w*11,w>2?colors[e.b]||cream:cream)
   if(w>1)ring(e.x,e.y,34+w*22,cream,10+w*2)
   if(e.k==='head')say('W ŁEB!',e.x,e.y-78,22,'#ffe14d')
   if(e.n>=3&&!e.c)say('−'+e.n,e.x+random()*30-15,e.y-46,w>1?28:19,cream)
   shake=max(shake,[0,2,7,13][w]);punch=max(punch,[0,.006,.028,.06][w])
   kick[0]+=d*[0,2,8,16][w];kick[1]+=[0,0,2,5][w]
   jolt(s,e,w,d)
   if(w>2)heavy(s,e,e.k==='fury'?3:1)
  },
  catch(s,e){touchHearts(s,e.x,'joy',46)},
  splash(s,e){if(e.a!==undefined)touchHearts(s,e.x,'sad',100)},
  bound(s,e){dust(e.x,e.y,16);ring(e.x,e.y,80,cream,14);say('ODBITY!',e.x,e.y-70,22,'#ffd23f');shake=max(shake,9)},
  fall(s,e){dust(e.x,e.y,10);shake=max(shake,4)},
  splat(s,e){spark(e.x,e.y,22,'#cbb9a6',8,{sq:1});ring(e.x,e.y,100,cream,16);say(e.n>0?'O ŚCIANĘ!':'PRZEBITA!',e.x-e.d*70,e.y-70,30,'#ffd23f');shake=max(shake,13);kick[0]+=e.d*14;heavy(s,{...e,d:-e.d},1,'#cbb9a6')},
  shift(s,e){wipe=70;wipeDir=e.d;spark(e.x,e.y,60,'#cbb9a6',15,{sq:1});shake=20},
  lash(s,e){const r=rigs.get(e.a);if(r)r.whoosh=9},
  snag(s,e){ring(e.x,e.y,62,colors[e.a]||cream,12);burst(e.x,e.y,20,cream);punch=max(punch,.022);shake=max(shake,4)},
  save(s,e){ring(e.x,e.y,46,colors[e.a]||cream,14);say('ZŁAPANE!',e.x,e.y-46,24,'#ffe6a1',44);spark(e.x,e.y,8,cream,4)},
  rescue(s,e){ring(e.x,e.y,80,'#b6f7c1',18);spark(e.x,e.y,14,'#e7ffe9',7,{g:.05});say('MAM CIĘ!',e.x,e.y-70,28,'#b6f7c1',50);for(const i of [e.a,e.b])hearts.set(i,['joy',ticks+70])},
  reel(s,e){spark(e.x,e.y,8,colors[e.a]||cream,5,{g:0,life:14})},
  whirl(s,e){if(e.n>1){ring(e.x,e.y,60+e.n*22,colors[e.a]||cream,14);shake=max(shake,2+e.n)}},
  fling(s,e){const c=colors[e.a]||cream;ring(e.x,e.y,e.n?150:80,c,18);if(e.n){say('CZYSTY RZUT!',e.x,e.y-90,34,Look.gold,56);heavy(s,e,1,c)}},
  hook(s,e){burst(e.x,e.y,16,cream);spark(e.x,e.y,8,'#ffe6a1',5)},
  letgo(s,e){ring(e.x,e.y,70,colors[e.a]||cream,14);const r=rigs.get(e.a);if(r)r.whoosh=9},
  // Tricks in flight. The words are short: what counts is seen on the body.
  loop(s,e){ring(e.x,e.y,120,colors[e.a]||cream,20);say(e.n>1?'PĘTLA ×'+e.n:'PĘTLA!',e.x,e.y-60,28,Look.gold,44);punch=max(punch,.03)},
  vault(s,e){const r=rigs.get(e.a);if(r){r.trick=18;r.whoosh=9}ring(e.x,e.y,90,colors[e.a]||cream,16);dust(e.x,e.y,10);say('ODBICIE!',e.x,e.y-96,24,Look.gold,40);kick[1]+=6;shake=max(shake,5)},
  pane(s,e){spark(e.x,e.y,34,'#d8f6ff',12,{sq:0});spark(e.x,e.y,14,'#ffffff',7);ring(e.x,e.y,120,'#d8f6ff',18);shake=max(shake,11);kick[0]+=e.d*9;punch=max(punch,.04)},
  rush(s,e){ring(e.x,e.y,110,colors[e.a]||cream,16);spark(e.x,e.y,14,'#ffe9a0',12,{g:.04});say('Z ROZPĘDU!',e.x,e.y-84,26,Look.gold,44)},
  flow(s,e){dust(e.x,e.y+40,14);ring(e.x,e.y+40,60+min(9,e.n)*14,Look.gold,22);say('LOT ×'+e.n,e.x,e.y-70,24+min(9,e.n)*2.4,Look.gold,62)},
  whip(s,e){burst(e.x,e.y,30,'#ffe9a0');spark(e.x,e.y,16,colors[e.a]||cream,10,{g:.04});say('ODESŁANE!',e.x,e.y-50,26,Look.gold);shake=max(shake,5)},
  bowl(s,e){burst(e.x,e.y,46,cream);ring(e.x,e.y,110,colors[e.a]||cream,16);say('KRĘGLE!',e.x,e.y-80,32,Look.gold,54);shake=max(shake,10);heavy(s,{...e,d:1},1,colors[e.a]||cream)},
  comeback(s,e){flash=3;ring(e.x,e.y,150,colors[e.a]||cream,20);say('NIE TAK SZYBKO!',e.x,e.y-70,32,colors[e.a]||cream,56);punch=max(punch,.05)},
  tech(s,e){ring(e.x,e.y,54,colors[e.a]||cream,12);spark(e.x,e.y,8,cream,5,{g:0});say('NA NOGI!',e.x,e.y-70,22,colors[e.a]||cream,34)},
  burst(s,e){const c=colors[e.a]||cream;flash=4;ring(e.x,e.y,170,c,24);ring(e.x,e.y,90,'#ffffff',12);spark(e.x,e.y,22,'#ffe9a0',11,{g:.03});say('DOŚĆ!',e.x,e.y-80,44,c,54);shake=max(shake,10);punch=max(punch,.05)},
  knot(s,e){say('WĘZEŁ!',e.x,e.y-60,38,'#fff',50);ring(e.x,e.y,110,Look.gold,18);spark(e.x,e.y,22,'#ffe9a0',10,{g:.05});shake=max(shake,9)},
  grip(s,e){ring(e.x,e.y,40,cream,9)},
  fury(s,e){say('FURIA!',e.x,e.y-100,50,colors[e.a]||cream,60);ring(e.x,e.y,190,colors[e.a]||cream,26);flash=5;punch=.08},
  scene(s,e){flash=6},
  clash(s,e){
   say(e.n?'STARCIE!':'BRZDĘK',e.x,e.y-70,e.n?48:24,'#fff',e.n?50:30);spark(e.x,e.y,e.n?34:12,'#ffe9a0',e.n?15:9,{g:.05});burst(e.x,e.y,e.n?74:34,'#ffd23f');ring(e.x,e.y,e.n?170:60,cream,e.n?22:12)
   shake=max(shake,e.n?17:5);punch=max(punch,e.n?.06:.01)
   if(e.n)heavy(s,{...e,d:1},2,'#ffd23f')
  },
  grind(s,e){spark(e.x,e.y,9,colors[e.id%2?e.a:e.b]||cream,12,{g:0,life:16});ring(e.x,e.y,120,cream,12);shake=max(shake,7)},
  back(s,e){ring(e.x,e.y+60,80,'#fff7a8',22)},
  time(s,e){say('CZAS!',640,300,80,cream,60)},
  ko(s,e){
   const rig=rigs.get(e.a)
   if(rig){rig.dead=1;rig.p.forEach(q=>{q.vx=e.vx*1.15+(random()-.5)*7;q.vy=e.vy-3+(random()-.5)*7});drops.push(rig);rigs.delete(e.a)}
   if(drops.length>7)drops.shift()
   if(e.b>=0&&e.b<4&&e.b!==e.a)flourish(wears[e.b]?.[1]||0,e.x,e.y)
   spark(e.x,e.y,38,blood?'#c4102f':'#ffd23f',13)
   ring(e.x,e.y,150,cream,22)
   shake=max(shake,14);punch=.05
   heavy(s,{...e,d:e.vx<0?-1:1},s.saga&&e.a>3&&!rig?.boss?1:2)
   if(s.saga&&e.a>3)return
   const list=deaths[e.k]||deaths.other
   feed.unshift({t:nameOf(s,e.a)+' '+list[e.id%list.length],col:e.a<4?colors[e.a]:'#c3cbb8',life:230})
   feed.length=min(feed.length,3)
  },
  boom(s,e){
   ring(e.x,e.y,e.r,'#ffd27a',18);circleBurst(e.x,e.y,e.r)
   shake=max(shake,e.r>100?17:6)
  },
  finish(s,e){say('FINISZER!',e.x,e.y-110,52,colors[e.a]||cream,64);shake=20;kick[1]+=8;heavy(s,{...e,d:Brawl.get(s,e.a)?.f},2)},
  parry(s,e){say('PARADA',e.x,e.y-54,26,'#8ff4ff');ring(e.x,e.y,54,'#8ff4ff',13);spark(e.x,e.y,12,'#d9fcff',9,{g:0})},
  // The perfect answer has its own colour, silence and light: nobody mistakes it for a usual blow.
  slip(s,e){say('IDEALNY UNIK!',e.x,e.y-88,30,'#8ff4ff',54);ring(e.x,e.y,96,'#8ff4ff',22);ring(e.x,e.y,44,'#ffffff',14);punch=max(punch,.045);kick[0]+=e.d*5;hearts.set(e.a,['focus',ticks+50])},
  counter(s,e){say('KONTRA!',e.x,e.y-96,40,'#8ff4ff',56);burst(e.x,e.y,64,'#8ff4ff');ring(e.x,e.y,140,'#8ff4ff',20);spark(e.x,e.y,20,'#d9fcff',12,{g:.03});shake=max(shake,12);kick[0]+=e.d*12;punch=max(punch,.06);heavy(s,e,1,'#8ff4ff')},
  known(s,e){say('ZNAJĄ TO!',e.x,e.y-30,26,'#ffd23f',62);ring(e.x,e.y+20,60,'#ffd23f',16)},
  block(s,e){spark(e.x,e.y,5,'#d9fcff',5)},
  // The one who was kept in the air too long gets out: a clear ring, so the other knows the chain is over.
  free(s,e){ring(e.x,e.y,70,colors[e.a]||cream,18);ring(e.x,e.y,30,'#ffffff',10);spark(e.x,e.y,12,cream,8,{g:0})},
  crush(s,e){say('PRZEŁAMANY',e.x,e.y-60,25,'#ff8f6b')},
  freeze(s,e){say('ZAMROŻONY',e.x,e.y-60,25,'#aef1ff');spark(e.x,e.y,16,'#aef1ff',6)},
  revive(s,e){ring(e.x,e.y,90,'#fff7a8',24);spark(e.x,e.y,20,'#fff7a8',7,{g:-.05})},
  pick(s,e){say(Gear.weapons[e.k].name,e.x,e.y-16,20,cream,50)},
  empty(s,e){say('PUSTO',e.x,e.y-40,18,'#d5c6cf')},
  jump(s,e){dust(e.x,e.y,5)},land(s,e){dust(e.x,e.y,4)},spring(s,e){dust(e.x,e.y,9);ring(e.x,e.y,40,'#a6ff9c',12)},
  dash(s,e){spark(e.x,e.y,7,colors[e.a]||cream,4,{g:0,life:14})},
  slam(s,e){dust(e.x,e.y,18);ring(e.x,e.y,105,cream,14);shake=max(shake,11)},
  toy(s,e){spark(e.x,e.y-17,e.n?9:4,'#ffe9a8',5);if(e.n){ring(e.x,e.y-17,34+min(8,e.n)*6,cream,10);if(e.n>1)say(e.n+'×',e.x,e.y-64,20+min(10,e.n)*2,e.n%5?'#fff3c4':Look.gold,34)}kick[1]+=min(4,e.n);shake=max(shake,min(5,e.n))},
  toyland(s,e){dust(e.x,e.y,min(7,e.n*.6))},
  skip(s,e){dust(e.x,e.y,7);shake=max(shake,3.5)},
  thud(s,e){dust(e.x,e.y,9);shake=max(shake,6)},
  crack(s,e){spark(e.x,e.y,14,'#c99663',7,{sq:1})},
  spark(s,e){spark(e.x,e.y,4,'#ffe6a1',4)},ping(s,e){spark(e.x,e.y,5,'#ffffff',5,{g:0,life:9})},
  shot(s,e){
   const r=rigs.get(e.a);if(r)r.recoil=8
   if(e.k!=='boomer')parts.push({x:e.x,y:e.y,vx:0,vy:0,r:15,col:'#ffeaa0',life:4,g:0})
   if(['shotgun','rail','rocket'].includes(e.k))shake=max(shake,6)
  },
  swing(s,e){const r=rigs.get(e.a);if(r)r.whoosh=9},
  thorn(s,e){spark(e.x,e.y,7,'#c9ff8a',6)},
  goal(s,e){say('GOOOL!',640,300,96,e.n?colors[1]:colors[0],95);spark(e.x,e.y,70,'#ffd23f',16);shake=18},
  kick(s,e){spark(e.x,e.y,5,'#fff',5)},
  crown(s,e){say('KORONA!',e.x,e.y-40,28,'#ffd23f')},
  pass(s,e){say('TRZYMAJ!',e.x,e.y-70,30,'#ff8a4a')},
  go(){say('DO BOJU!',640,440,74,cream,40)},
  taunt(s,e){}
 }
 // The blow runs through the victim: head snaps, back follows, loose arms and legs whip behind.
 function jolt(s,e,w,d){
  const r=rigs.get(e.b),p=Brawl.get(s,e.b)
  if(!r||!p)return
  const n=(4+w*5)*(d*p.f<0?-1:1),low=e.k==='gut'||p.zone==='gut'?-1:1
  ;[0,.7*low,1.7*low,-1.5,-2.2,-1.2,-2,low<0?.5:-.4,-.7,.5,-.6].forEach((v,i)=>r.vel[i]+=v*n)
  r.bounce+=w*.028
 }
 // Knock-out looks from the warrior's road. Pictures only.
 function flourish(k,x,y){
  const many=(n,f)=>{for(let i=0;i<(calm?n/3:n);i++)parts.push({x,y,vx:(random()-.5)*15,vy:-random()*13-2,r:3+random()*3,life:50+random()*30,g:.3,...f(i)})}
  if(k===1)many(26,()=>({col:'#ffd23f',r:5}))
  if(k===2)many(60,i=>({col:['#ff5a3c','#43dcf0','#ffd23f','#b48cff','#8dff9a'][i%5],sq:1,g:.16}))
  if(k===3)many(34,()=>({col:'#f4f6ff',g:.05,vy:-random()*6,flat:1,life:80}))
  if(k===4)for(let i=0;i<7;i++)burst(x+(random()-.5)*190,y+(random()-.5)*150,16+random()*26,'#ffd23f')
  if(k===4)for(let i=0;i<30;i++)parts.push({x,y,vx:cos(i*PI/5)*(i<10?4:i<20?7:10),vy:sin(i*PI/5)*(i<10?4:i<20?7:10),r:i<10?6:4,col:i%2?'#fff8d8':'#ffd23f',life:44,g:0})
  if(k===5)many(20,()=>({col:'#cfe6ffaa',puff:1,r:12+random()*14,g:-.09,vx:(random()-.5)*4,vy:-random()*4}))
  if(k===6)for(let j=0;j<3;j++){const u=x+(j-1)*120,v=y-90-j%2*60,c=['#ff5a3c','#ffd23f','#43dcf0'][j];ring(u,v,90,c,26);for(let i=0;i<18;i++)parts.push({x:u,y:v,vx:cos(i*PI/9)*7,vy:sin(i*PI/9)*7,r:3,col:c,life:34,g:.1})}
 }
 // Two colours of the trail behind a fist: the wide edge and the hot core.
 const trails=[null,['#ff6a24','#ffe07a'],['#7fd8ff','#f2fdff'],['#ff9ccf','#ffe3f2'],['#8f7bff','#f4f0ff'],['#e0a800','#fff3b8'],0,['#2a1840','#b48cff']]
 function dye(r){
  const k=r.id<4?wears[r.id]?.[0]||0:0
  return k===6?[`hsl(${ticks*9%360} 95% 62%)`,'#ffffff']:trails[k]||[r.col,'#fffbe8']
 }
 // Snow puffs, turf flies, iron gives sparks: what rises belongs to the floor.
 function dust(x,y,n){const q=Impact.ground();q.dust.forEach((c,i)=>spark(x,y,Math.max(1,Math.round(n*q.n/q.dust.length)),c,q.g?5:3-i*.6,{g:q.g??-.02,life:q.life||17}))}
 // A jagged star drawn for a few frames sells the contact.
 function burst(x,y,r,col){parts.push({x,y,vx:0,vy:0,star:r,rot:random()*PI,col,life:6,max:6})}
 function circleBurst(x,y,r){
  for(let i=0;i<r/7;i++){
   const a=random()*PI*2,d=random()*r*.7
   parts.push({x:x+cos(a)*d*.4,y:y+sin(a)*d*.4,vx:cos(a)*r/34,vy:sin(a)*r/34-1,r:9+random()*r/7,col:['#ff7a2e','#ffc14d','#4a3340','#fff0b0'][i%4],life:14+random()*18,g:-.03,puff:1})
  }
 }
 function consume(s,onEvent){
  for(const e of s.fx)if(e.id>seen){seen=e.id;handlers[e.t]?.(s,e);onEvent?.(e,s)}
 }

 // ---- Bodies: keyframed while alive, loose points once knocked out.
 // 0 head 1 neck 2 hip 3 elbowA 4 handA 5 elbowB 6 handB 7 kneeA 8 footA 9 kneeB 10 footB
 const bones=[[0,1,15],[1,13,13.5],[13,2,13.5],[1,2,27],[1,11,5],[1,12,5],[11,3,14],[3,4,14],[12,5,14],[5,6,14],[2,7,18],[7,8,18],[2,9,18],[9,10,18]]
 // A fighter's headgear follows the player into every mode except the campaign.
 let looks=[],world=[]
 const hatOf=p=>p.kind?looksOf(p).hat:looks[p.id]||''
 function rigFor(p){
  let r=rigs.get(p.id)
  if(r)return r
  const hat=hatOf(p),worn=p.id<4||Figure.scarfed(hat)
  r=Object.assign(Poses.rig(p,hat,p.kind),{id:p.id,boss:p.boss,col:colorOf(p),hat,arms:p.kind&&looksOf(p).arms,recoil:0,trail:[],ghosts:[],beat:0,out:0,...worn?{tails:tails(p,p.id)}:{scarf:Cloth.strip(p.x,p.y-50,9,6.8)}})
  r.p=Poses.joints(r.cur,p,0,0,0,0,0,r.st.body).map(([x,y])=>({x,y,vx:0,vy:0}))
  rigs.set(p.id,r)
  return r
 }
  // Two ends of different length. The longer one also is the one that gets thrown.
 const tails=(p,seed)=>[14,10].map((n,i)=>Object.assign(Cloth.strip(p.x,p.y-60,n,i?4.6:5.8),{seed:i*2.1+seed*1.7}))
 // ---- What just happened stays with people for a moment: relief after a catch, silence after a loss. No words needed.
 const hearts=new Map(),feels=p=>{const q=hearts.get(p.id);return q&&ticks<q[1]?q[0]:''}
 function touchHearts(s,x,mood,n){for(const p of s.players)if(!p.dead&&!p.team&&!p.part&&abs(p.x-x)<520)hearts.set(p.id,[mood,ticks+n+p.id%5*4])}
 // Whom somebody looks at: the one who speaks, then whoever is falling, then whoever stands near.
 function sight(p,s){
  if(spoken?.p&&spoken.p!==p)return spoken.p
  let best=null,d=1e9
  for(const o of s.players||[])if(o!==p&&!o.dead&&!o.hide){const loose=['fall','climb','away'].includes(o.part?.st),m=abs(o.x-p.x)+abs(o.y-p.y)*.4-(loose?400:0);if(m<d&&(loose?m<350:abs(o.x-p.x)<420&&(o.team!==p.team||s.saga&&o.npc))){d=m;best=o}}
  return best
 }
 function glance(p,s){
  const o=sight(p,s);if(!o||(o.x-p.x)*p.f<-30)return p.act?.k==='swing'?0:0
  return bound(atan2((p.y-p.h)-(o.y-o.h),abs(o.x-p.x)+60)*180/PI*.8,30)
 }
 // Standing with the toes over nothing: which side the drop is on, or 0.
 function brink(p){
  if(p.ground<0||p.run||p.act||p.stun||p.npc&&p.pose)return 0
  const q=world.find(q=>q.i===p.ride);if(!q||q.w<60)return 0
  const near=x=>world.some(o=>o!==q&&o.t!==6&&o.t!==7&&x>o.x&&x<o.x+o.w&&o.y>p.y-30&&o.y<p.y+60)
  for(const d of [1,-1]){const x=p.x+d*11;if((d>0?x>q.x+q.w:x<q.x)&&!near(x+d*8))return d}
  return 0
 }
 function moodOf(s,p){
  if(s.saga||p.id>3)return {}
  if(s.phase==='intro'&&s.wait>22)return {mood:'enter',at:max(0,130-s.wait)}
  if(s.phase!=='outro'&&s.phase!=='end'||!s.won.length)return {}
  return {mood:s.won.includes(p.id)?'win':'lose',at:s.phase==='end'?999:max(0,96-s.wait)}
 }
 function animate(r,p,s,hold){
  const m=p.act&&Gear.moves[p.act.k],ride=p.ground>=0&&p.ride>=0?world.find(q=>q.i===p.ride):null
  const felt=!spoken&&feels(p),say=spoken&&!p.act&&!p.team?spoken.p?.id===p.id?{say:spoken.open&&spoken.mood}:{hear:spoken.mood}:felt?{[felt==='joy'?'say':'hear']:felt}:{}
  const pts=Poses.move(r,p,{...say,look:glance(p,s),t:ticks,hold,m,edge:brink(p),by:p.held>=0?Brawl.get(s,p.held):null,carry:ride?.dx||0,...moodOf(s,p)})
  r.p.forEach((o,i)=>{o.vx=pts[i][0]-o.x;o.vy=pts[i][1]-o.y;o.x=pts[i][0];o.y=pts[i][1]})
  if(r.slide&&!hold&&ticks%2)dust(p.x+sign(p.vx)*14*r.k,p.y-2,1)
  // Two fading copies of the body behind the big blows and the fastest flights.
  const at=r.at,big=r.exact&&m?.[1]>10&&at&&p.act.age>2&&p.act.age<=m[0]+2||p.ground<0&&!p.stun&&hypot(p.vx,p.vy)>12.5&&ticks%2
  if(big&&!hold)r.ghosts.push(pts)
  if(r.ghosts.length>5||!big&&!hold)r.ghosts.shift()
  if(hold&&r.trail.length>2)return
  if(r.exact&&at&&p.act.age>=m[0]-4&&p.act.age<=m[1]+3)smear(r,p,m,at,r.far)
  else r.trail.splice(0,4)
  r.lastX=p.x;r.lastY=p.y
 }
 // Four samples per tick follow the true curve of the fist or foot. The inner edge runs along the limb.
 function smear(r,p,m,at,far){
  const x=r.lastX??p.x,y=r.lastY??p.y,near=at-1
  for(let i=1;i<5;i++){
   const u=i/4,age=max(0,p.act.age-1+u),w=Poses.whirl(p.act.k,m,age)
   const q=Poses.shape(r,{...p,x:x+(p.x-x)*u,y:y+(p.y-y)*u},Poses.strike(p.act.k,m,age,r.from,r.st,r.st.stand),w.turn+r.yaw,p.act.k==='slam'?r.roll:w.roll,far,at)
   r.trail.push([...q[at],q[near][0]+(q[at][0]-q[near][0])*-.1,q[near][1]+(q[at][1]-q[near][1])*-.1])
  }
  while(r.trail.length>22)r.trail.shift()
 }
 function bend(r,pose,pull,s){
  r.p.forEach((q,i)=>{
   if(pose){
    q.vx+=(pose[i][0]-q.x)*pull;q.vy+=(pose[i][1]-q.y)*pull
    q.vx*=.5;q.vy*=.5
   }else{q.vy+=.55;q.vx*=.992}
   q.x+=q.vx;q.y+=q.vy
  })
  for(let n=0;n<4;n++)for(const [a,b,l] of bones){
   const u=r.p[a],v=r.p[b],dx=v.x-u.x,dy=v.y-u.y,d=hypot(dx,dy)||1,m=l*r.k*(b>6&&b<11?r.st.body[0]:1)
   if(pose&&d<m)continue
   const e=(d-m)/d*.5
   u.x+=dx*e;u.y+=dy*e;v.x-=dx*e;v.y-=dy*e
   if(!pose){u.vx+=dx*e*.6;u.vy+=dy*e*.6;v.vx-=dx*e*.6;v.vy-=dy*e*.6}
  }
  if(!pose)for(const q of r.p)for(const w of s)if(w.t!==7&&q.x>w.x&&q.x<w.x+w.w&&q.y>w.y&&q.y<w.y+w.h){
   const up=q.y-w.y,l=q.x-w.x,rr=w.x+w.w-q.x
   if(up<=min(l,rr)+8){q.y=w.y;q.vy*=-.3;q.vx*=.78}
   else if(l<rr){q.x=w.x;q.vx*=-.5}
   else{q.x=w.x+w.w;q.vx*=-.5}
  }
 }
  // What hangs from the neck. While the scarf is thrown its long end is away, afterwards it slides back out of the hand.
 function trail(r,p){
  const q=r.p,n=q[1],h=q[2],f=r.f,back=cos(r.turn*PI/180),e={t:ticks,f,k:r.k,calm,face:f*back*1.15,turn:abs(r.turn)>8?r.turn:0,floor:p&&p.ground>=0?p.y-(p.npc||p.id>3?7*r.k:0):1e9,neck:[n.x,n.y],hip:[h.x,h.y]}
  const x=n.x-f*back*2.6*r.k,y=n.y-1.5*r.k,away=p&&(silkOut(p)||taut.has(p.id))
  if(r.scarf)return Cloth.step(r.scarf,x,y,e)
  r.out=away?1:max(0,r.out-.09);r.tails[0].grown=1-r.out*.96;r.tails[1].grown=away?.8:1
  for(const c of r.tails)Cloth.step(c,x,y,e)
 }
 // ---- What the face shows. The fight writes it first, then the words, then the wounds.
 let spoken=null
 function temper(p,s){
  if(p.stun>5||p.held>=0)return 'pain'
  if(p.down)return p.down>19?'pain':'tired'
  if(p.act)return ['swing','leash'].includes(p.act.k)?'joy':'anger'
  if(p.warn>0)return 'anger'
  if(p.guard)return 'focus'
  if(p.ground<0&&hypot(p.vx,p.vy)>10)return 'joy'
  if(spoken&&!p.team)return p===spoken.p?spoken.mood:({anger:'fear',fear:'awe',sad:'sad',joy:'joy'})[spoken.mood]||'hum'
  if(feels(p))return feels(p)
  if(s.saga&&s.players.some(o=>o.part?.st==='fall'&&!o.hide&&abs(o.x-p.x)<430))return 'fear'
  return p.hp<p.max*.28?'tired':p.team&&!p.npc?'anger':s.saga&&!s.saga.on?'':p.npc?'':'focus'
 }
 // Marks appear with lost health and falls, and stay until the round ends. In the story the road itself leaves some.
 function worn(r,p,s){
  if(!s.players||p.npc)return null
  const w=r.worn??={cut:0,dirt:0,heat:0,miles:0,blood:true},life=p.hp/p.max
  w.cut=max(p.hp<p.max?w.cut:0,life<.25?3:life<.5?2:life<.75?1:0);if(p.down>20&&!r.lay){r.lay=1;w.dirt=min(3,w.dirt+1)}else if(!p.down)r.lay=0
  w.heat+=((p.act||p.run||p.ground<0?1:0)-w.heat)*.004;w.blood=blood;w.miles=s.saga&&s.roster[p.id]&&!p.kind?(s.world?.done?.length||0)/9:0
  return w
 }
 function soul(r,p,s){
  if(!p)return {suit:r.id<4&&(!r.who||r.who[0]==='x'||r.who==='ja'||r.who==='ty')?wears[r.id]?.[3]||0:0,who:r.who,mood:'pain'}
  r.who??=s.saga&&(p.kind||p.id<2)?SagaView.self(s,p):r.id<4&&!p.kind?Figure.hero(r.hat):''
  const c=s.players?moodOf(s,p):{},to=s.players&&sight(p,s)
  const x=to?sign(to.x-p.x)*p.f:.5,y=to?max(-1,min(1,(to.y-to.h-p.y+p.h)/90)):p.act?.k==='swing'?-1:0
  const own=s.roster?.[p.id]&&(!s.saga||r.who==='ja'||r.who==='ty')
  return {worn:worn(r,p,s),suit:own?wears[p.id]?.[3]||0:0,who:r.who,mood:c.mood==='win'?'joy':c.mood==='lose'?'sad':s.players?temper(p,s):p.mood||'focus',talk:spoken?.p===p&&spoken.open?1:0,gaze:[x,y],grit:!!p.act}
 }
 // The box around a body with everything that hangs from it.
 function extent(r,q,k){
  let l=1e9,t=1e9,m=-1e9,d=-1e9;const put=(x,y,a)=>{l=min(l,x-a);m=max(m,x+a);t=min(t,y-a);d=max(d,y+a)}
  for(const [x,y] of q)put(x,y,15*k);put(q[0][0],q[0][1],34*k)
  for(const c of r.tails||(r.scarf?[r.scarf]:[]))for(const a of c.p)put(a.x,a.y,9*k)
  return [l,t,m,d]
 }
 function paintRig(r,p,s){
  const q=r.p.map(a=>[a.x,a.y]),k=r.k,hurt=p&&s.freeze>2&&p.stun>5&&ticks%4<2,ice=p?.frozen
  if(p?.inv>6&&!p.down&&!p.act){g.globalAlpha=.55+.35*sin(ticks/2)}
  ghosts(r,k)
  ribbon(r)
  const f=p?p.f:1,swing=p?.vx||0
  const sheet=!flatLook&&!hurt&&!ice&&Light.open(g,...extent(r,q,k)),to=sheet||g
  Figure.paint(to,q,{...soul(r,p,s),k,f,col:r.col,hat:r.hat,turn:r.turn,boss:r.boss,chain:r.scarf?.p,tails:r.tails,sway:r.sway,sole:r.feet&&p?r.feet.map(a=>a.flat):null,floor:p&&p.ground>=0?p.y:undefined,ticks,vx:swing,id:p?.kind?SagaView.seed(p.kind)+p.id*5:r.id,dead:r.dead,calm:p?.npc,shut:p?.stun>5||p?.down>8,grit:!!p?.act,flat:ice?'#a9ecff':hurt?'#fff5df':null,
   hatter:r.hat&&cos((r.turn||0)*PI/180)>-.4&&(()=>SagaView.hat(r.hat,q[0][0],q[0][1],f,k*.89,r.col,to))})
  if(sheet)Light.close(g)
  if(p&&(p.shoes||p.luggage||p.hold||p.wet))SagaView.dress(p,q,g,k)
  if(ice)for(const i of [0,2,4]){g.globalAlpha=.5;circle(q[i][0],q[i][1],11*k,'#dff8ff');g.globalAlpha=1}
  if(r.arms&&p&&!p.act?.fake)paintGun(r.arms,r.p[4].x,r.p[4].y,atan2(r.p[4].y-r.p[3].y,r.p[4].x-r.p[3].x)-.5*f,k)
  if(p?.gun)paintGun(p.gun.k,r.p[4].x,r.p[4].y,p.act?atan2(r.p[4].y-r.p[1].y,r.p[4].x-r.p[1].x):p.aim,k)
  g.globalAlpha=1
  if(p)overlays(p,r,s)
 }
 // Limbs swell at the muscle and thin out at the joint. [from, to, radius there, radius here]
 const flesh={
  far:[[1,5,5,4],[5,6,4.3,3.1],[2,9,5.8,4.3],[9,10,4.7,3.1]],
  core:[[1,2,7.4,4.9]],
  near:[[2,7,6.1,4.5],[7,8,4.9,3.2],[1,3,5.2,4.1],[3,4,4.5,3.2]]
 }
 function ghosts(r,k){
  if(calm||!r.ghosts?.length)return
  const n=r.ghosts.length
  for(const [i,a] of [[n-5,.1],[n-3,.2]])if(i>=0){
   g.globalAlpha=a
   for(const set of [flesh.far,flesh.core,flesh.near])muscle(r.ghosts[i],set,k,1.5,r.col)
   circle(r.ghosts[i][0][0],r.ghosts[i][0][1],13*k,r.col)
  }
  g.globalAlpha=1
 }
 function muscle(q,set,k,rim,col){
  g.fillStyle=col;g.beginPath()
  for(const [i,j,m,n] of set){
   const [x,y]=q[i],[u,v]=q[j],a=atan2(v-y,u-x)
   g.moveTo(x+cos(a+PI/2)*(m+rim)*k,y+sin(a+PI/2)*(m+rim)*k)
   g.arc(x,y,(m+rim)*k,a+PI/2,a+PI*1.5);g.arc(u,v,(n+rim)*k,a-PI/2,a+PI/2);g.closePath()
  }
  g.fill()
 }
 // The path of a striking hand or foot: a crescent, thin where it began and bright where it is.
 function ribbon(r){
  const q=r.trail
  if(!q||q.length<2||calm)return
  const n=q.length-1,edge=(i,w)=>{const u=i/n,e=w*u;return [q[i][0]+(q[i][2]-q[i][0])*e,q[i][1]+(q[i][3]-q[i][1])*e]}
  const [edge0,core]=dye(r)
  if(!calm&&edge0!==r.col&&ticks%2){const q0=q[n];parts.push({x:q0[0],y:q0[1],vx:(random()-.5)*2,vy:-random()*2,r:2+random()*3,col:edge0,life:16,g:-.02})}
  for(const [w,from,a,col] of [[1,0,.34,edge0],[.62,.25,.55,edge0],[.34,.5,.9,core]]){
   const s=from*n|0
   g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.moveTo(q[s][0],q[s][1])
   for(let i=s+1;i<=n;i++)g.lineTo(q[i][0],q[i][1])
   for(let i=n;i>=s;i--){const [x,y]=edge(i,w*(i-s)/(n-s||1));g.lineTo(x,y)}
   g.fill()
  }
  // A straight punch sweeps no area, so its path gets a core that swells toward the fist.
  for(let i=n>>1;i<n;i++){g.globalAlpha=.7*i/n;line(core,12*r.k*(i/n)**2,q[i][0],q[i][1],q[i+1][0],q[i+1][1])}
  g.globalAlpha=1
 }
  // Townsfolk share the fighters' body and simply breathe. On the poster before a match a fighter shows the entrance pose.
 function person(x,y,col,hat,f,size,key){
  const p={id:0,x,y,h:66*size,f,vx:0,vy:0,ground:0},poster=String(key).startsWith('vs'),old=people.get(key),seed=String(key).length*7
  const r=old||{...Poses.rig(p,hat),k:size,col,hat,trail:[],...poster?{tails:tails(p,seed)}:{}}
  const st=r.st,pose=[...poster?Poses.clip(st.enter,ticks%150):st.stand],b=sin((ticks+seed*9)/st.beat)*st.sway
  pose[1]+=b;pose[3]+=b*2;pose[4]-=b*3;pose[12]-=.5+b*.5
  // Everybody looks out of the poster at the same height, also those who crouch.
  if(poster){const y0=Poses.joints(pose,p,0,0,0,0,0,st.body)[0][1];p.y+=(y-74*size-y0)*.85}
  r.p=Poses.joints(pose,p,0,0,0,0,0,st.body).map(([x,y])=>({x,y}));people.set(key,r)
  if(poster&&r.at!==ticks){r.at=ticks;trail(r,p)}
  paintRig(r,{f,inv:0,x,y,h:p.h,hp:1,max:1,rage:0,held:-1,dead:0,stun:0,npc:1,tie:-1},{freeze:0})
 }
 const people=new Map()
 // The thrown scarf speaks one language. Slack: curved and matte. Tension: straight, thin, bright, trembling. A clean release: one short bright arc.
 const taut=new Map(),dyes=new Map()
 const tone=(col,k)=>{const n=Math.round(k*6),key=col+n;if(!dyes.has(key))dyes.set(key,n<3?Figure.mix(col,'#15101b',.2-n*.06):Figure.mix(col,'#ffe9b8',(n-2)*.045));return dyes.get(key)}
 function silkEnd(s,p){
  const a=p.act,o=a&&['leash','whirl'].includes(a.k)?Brawl.get(s,a.to):p.tie>=0?Brawl.get(s,p.tie):null,rig=o&&rigs.get(o.id)
  if(a?.k==='scarf'&&a.tip)return {mode:a.back?'back':'fly',end:a.tip}
  if(a?.k==='swing')return {mode:'hook',end:a.at}
  if(rig){const q=rig.p;return {mode:a?.k==='whirl'?'whirl':a?.k==='leash'?'load':'pull',end:[(q[1].x+q[2].x)/2,(q[1].y+q[2].y)/2],rig}}
  return p.tie===-2&&p.at?{mode:'hook',end:p.at}:null
 }
 function silk(s){
  for(const p of s.players){
   const r=rigs.get(p.id),t=taut.get(p.id);if(!r||p.dead||p.hide){if(t)taut.delete(p.id);continue}
   const w=silkEnd(s,p);if(!w&&!t)continue
   const q=t||{at:ticks,tense:0,crack:0,mode:'',age:0,mid:[],was:null,path:[],free:null};taut.set(p.id,q)
   if(q.at!==ticks||!t){q.at=ticks;w?pulled(q,w,r,s):released(q,r,p,s)}
   if(!taut.has(p.id))continue
   if(q.arc)gleam(q,r)
   cloth(q.free?q.free.p.flatMap(a=>[a.x,a.y]):q.mid,r,q.tense,q.free?1-q.free.age/16:1)
   if(w?.rig)coil(q,r,w.rig);else if(w)tip(q,r,w)
   if(q.crack>0)snap(q,r)
  }
 }
 // While something holds the far end. tense goes from 0 (slack) to 1 (loaded).
 function pulled(q,w,r,s){
  const [x,y]=w.end,h=r.p[4],d=hypot(x-h.x,y-h.y)||1
  if(w.mode!==q.mode){if(q.mode==='fly'){q.crack=7;q.tense=1}q.mode=w.mode;q.age=0;q.long=d;q.free=null}
  q.age+=s.freeze?.4:1;if(q.crack)q.crack--
  const goal={fly:.3,back:0,load:1,whirl:1,hook:1,pull:min(1,.35+d/max(60,q.long))*(q.age<6?1:.75)}[w.mode]
  q.tense+=(goal-q.tense)*(w.mode==='back'&&q.age<4?.08:.4);q.end=w.end
  if(w.mode==='whirl'){q.path.push([x,y]);if(q.path.length>9)q.path.shift()}else q.path.length=0
  q.was=q.mid;q.mid=curve(q,h.x,h.y,x,y,d,r.f)
 }
 // The ripple runs from the hand to the tip when thrown and comes back from the tip when it returns.
 function curve(q,hx,hy,x,y,d,f){
  const n=22,nx=-(y-hy)/d,ny=(x-hx)/d,out=[],a=q.age,free=1-q.tense,still=calm?.4:1
  for(let i=0;i<=n;i++){
   const u=i/n,arch=sin(PI*u);let w=0,sag=0
   if(q.mode==='fly'){const c=(u-a/8)/.34;w=sin(u*10-a*1.25)*min(24,7+d*.1)*(Math.exp(-c*c)+.3*(1-u))*min(1,u*5)*min(1,(1-u)*6+.15)}
   else if(q.mode==='back'){w=sin(u*8.5+a*.95)*min(30,d*.17)*u*free*min(1,(1-u)*7+.2);sag=arch*min(26,d*.12)*free}
   else{w=(sin(ticks*2.7)*arch+.5*sin(ticks*4.1)*sin(2*PI*u))*(1+4.5*Math.exp(-a/7))*q.tense*still;sag=arch*min(46,d*.3)*free
    if(q.mode==='whirl')w+=arch*-f*min(16,d*.1)}
   out.push(hx+(x-hx)*u+nx*w,hy+(y-hy)*u+ny*w+sag)
  }
  return out
 }
 // Let go: the strip drops, still moving, and is rolled into the hand.
 function released(q,r,p,s){
  if(!q.free){
   if(q.mid.length<8||q.mode==='back'&&hypot(q.end[0]-r.p[4].x,q.end[1]-r.p[4].y)<60)return taut.delete(p.id)
   q.free=Cloth.loose(q.mid,q.was);q.mode='';q.path=q.path.slice();if(s.fx.some(e=>e.t==='fling'&&e.a===p.id&&e.n))q.arc=9
  }
  const c=q.free,h=r.p[4];if(q.arc)q.arc--
  if(s.freeze){const x=h.x-c.p[0].x,y=h.y-c.p[0].y;for(const a of c.p){a.x+=x;a.y+=y;a.u+=x;a.v+=y}return}
  if(++c.age>15)return taut.delete(p.id)
  q.tense*=.5;c.l*=c.age<4?.97:.84;Cloth.step(c,h.x,h.y,{t:ticks,f:r.f,k:1,calm,floor:p.ground>=0?p.y:1e9})
 }
 function cloth(m,r,tense,left){
  const n=m.length/2-1,L=[],R=[],long=hypot(m[0]-m[n*2],m[1]-m[n*2+1]),thin=(1-.6*tense)*(1-.25*min(1,long/330))*(.2+.8*left)*r.k
  for(let i=0;i<=n;i++){
   const a=max(0,i-1)*2,b=min(n,i+1)*2,dx=m[b]-m[a],dy=m[b+1]-m[a+1],d=hypot(dx,dy)||1,u=i/n
   // Slack cloth turns its edge to us here and there, taut cloth is even.
   const w=(2.2+3.6*sin(min(1,.12+u)*PI*.86)+(1-tense)*1.7*sin(u*8-ticks*.35))*thin+.5
   L.push(m[i*2]-dy/d*w,m[i*2+1]+dx/d*w);R.unshift(m[i*2]+dy/d*w,m[i*2+1]-dx/d*w)
  }
  const all=[...L,...R],shape=k=>{g.beginPath();for(let i=0;i<all.length;i+=2)i?g.lineTo(all[i],all[i+1]+k):g.moveTo(all[i],all[i+1]+k);g.closePath();g.fill()}
  g.globalAlpha=min(1,left*2);g.fillStyle=ink+'88';shape(2.6);g.fillStyle=tone(r.col,tense);shape(0)
  // The light runs along the middle only when it is tight, otherwise a fold lies there.
  if(tense>.45){g.globalAlpha=(tense-.35)*.85*left;line('#fff8e8',.6+tense*.5,...m)}
  else{g.globalAlpha=.4*left;line(Figure.mix(r.col,'#15101b',.5),1.2,...m)}
  g.globalAlpha=1
 }
 // Three turns around the body, laid one after another, and a loose end that shows which way it flies.
 function coil(q,r,rig){
  const m=rig.p[1],h=rig.p[2],a=atan2(h.y-m.y,h.x-m.x),k=rig.k,b=(rig.st.bulk||1)*8.4*k,ax=cos(a),ay=sin(a),turns=q.mode==='pull'?3:min(3,q.age/2.2),col=tone(r.col,.75),dark=tone(r.col,0)
  for(let i=0;i<turns;i++){
   const u=.3+i*.17,x=m.x+(h.x-m.x)*u,y=m.y+(h.y-m.y)*u,w=min(1,turns-i),s=i%2?1:-1,x0=x+ay*b*s,y0=y-ax*b*s,x1=x-ay*b*s*(w*2-1),y1=y+ax*b*s*(w*2-1)
   for(const [c,t] of [[dark,6.2],[col,4]]){g.strokeStyle=c;g.lineWidth=t*k;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x+ax*4*k,y+ay*4*k,x1+ax*2.4*k*w,y1+ay*2.4*k*w);g.stroke()}
  }
  if(q.mode!=='pull'){const e=rig.p[3];line(col,3.6*k,e.x-4*k,e.y-2*k,e.x+4*k,e.y+2*k)}
  const vx=bound(rig.p[2].vx,18),vy=bound(rig.p[2].vy,18),x=m.x+(h.x-m.x)*.62,y=m.y+(h.y-m.y)*.62,w=sin(ticks*.7)*4
  line(col,2.8*k,x,y,x-vx*.8+w,y+7*k-vy*.7,x-vx*1.7-w,y+14*k-vy*1.5)
 }
 const bound=(v,m)=>max(-m,min(m,v))
 // The free end while it flies: two points like a swallow's tail. On a wall or a beam: a knot.
 function tip(q,r,w){
  const m=q.mid,n=m.length,x=m[n-2],y=m[n-1],a=atan2(y-m[n-5],x-m[n-6]),k=r.k,col=tone(r.col,q.tense)
  if(w.mode==='hook'){for(const i of [-1,0,1])line(col,4*k,x+i*5,y-6,x+i*5+3,y+6);return}
  for(const v of [-1,1]){const z=a+v*(.34+.16*sin(ticks*.9+v));line(col,3.2*k,x,y,x+cos(z)*13*k,y+sin(z)*13*k)}
 }
 // Full reach: the crack of a whip, three short strokes at the very end.
 function snap(q,r){
  const [x,y]=q.end,m=q.mid,a=atan2(y-m[1],x-m[0]),u=(7-q.crack)/7
  g.globalAlpha=1-u;for(const v of [-.9,0,.9])line('#fff8e8',3.4*(1-u)+.6,x+cos(a+v)*(8+u*16),y+sin(a+v)*(8+u*16),x+cos(a+v)*(15+u*34),y+sin(a+v)*(15+u*34));g.globalAlpha=1
 }
 function gleam(q,r){
  const n=q.path.length;if(n<3)return
  // The body went round the hand, so the arc is drawn round the hand as well: between two places the angle and the length grow evenly.
  const h=r.p[4],m=[],polar=q.path.slice(-4).map(([x,y])=>[atan2(y-h.y,x-h.x),hypot(x-h.x,y-h.y)])
  for(let i=1;i<polar.length;i++){
   const [a,l]=polar[i-1],[b,o]=polar[i],turn=atan2(sin(b-a),cos(b-a))
   for(let u=0;u<1;u+=.125){const w=a+turn*u,d=l+(o-l)*u;m.push([h.x+cos(w)*d,h.y+sin(w)*d])}
  }
  g.globalAlpha=q.arc/9*.9
  // One shape, thin at the old end: overlapping strokes would show as beads.
  for(const [c,w] of [[tone(r.col,1),7.5],['#fff8e8',3]]){
   const edge=s=>([x,y],i)=>{const d=hypot(x-h.x,y-h.y)||1,o=s*w*(i/m.length)**1.5*q.arc/9;return [x+(x-h.x)/d*o,y+(y-h.y)/d*o]}
   g.fillStyle=c;g.beginPath();for(const e of [...m.map(edge(1)),...m.map(edge(-1)).reverse()])g.lineTo(e[0],e[1]);g.fill()
  }
  g.globalAlpha=1
 }
 const silkOut=p=>p&&(p.act?.k==='scarf'&&p.act.tip||['leash','whirl','swing'].includes(p.act?.k)||p.tie!==-1)
 function overlays(p,r,s){
  if(p.npc)return
  if(p.guard){
   const a=p.f>0?0:PI
   g.strokeStyle=p.guard<=p.st.parry?'#e2fdff':'#7bdcf7';g.lineWidth=p.guard<=p.st.parry?7:4
   g.beginPath();g.arc(p.x,p.y-p.h*.55,42*r.k,a-1.15*min(1,p.stam/60),a+1.15*min(1,p.stam/60));g.stroke()
  }
  if(p.rage>=100&&p.held<0&&!p.dead&&!spoken&&(!s.saga||s.saga.on)){
   if(ticks%3===0)parts.push({x:p.x+random()*40-20,y:p.y-random()*60,vx:0,vy:-2.4,r:3+random()*3,col:random()<.5?r.col:'#fff2a8',life:18,g:-.03})
   if(p.act?.k==='fury'){g.globalAlpha=.35;circle(p.x,p.y-38,58+sin(ticks)*5,r.col);g.globalAlpha=1}
  }
  if(p.act?.k==='fury'&&p.act.age<12)for(let i=0;i<8;i++){const a=i*PI/4+ticks/7;line('#fff2a8',4,p.x+cos(a)*50,p.y-36+sin(a)*50,p.x+cos(a)*85,p.y-36+sin(a)*85)}
  if(p.act?.k==='slam'&&p.vy>8)for(let i=-1;i<2;i++)line(r.col,5,p.x+i*13,p.y-50,p.x+i*13,p.y-125-i*i*14)
  if((p.dash||p.chase>=0)&&!calm)for(let i=1;i<5;i++)line(r.col+'88',6,p.x-p.vx*i*.7,p.y-18-i*9,p.x-p.vx*(i*.7+1.2),p.y-18-i*9-p.vy*1.2)
  if(p.burn&&ticks%2)parts.push({x:p.x+random()*24-12,y:p.y-random()*p.h,vx:0,vy:-2,r:5+random()*5,col:random()<.5?'#ff7a2e':'#ffd04a',life:12,g:-.04,puff:1})
  if(p.talk>0){
   const t=quotes[p.line%quotes.length]
   label(t,p.x,p.y-p.h-46,22,'#fff')
  }
 }
 function paintGun(k,x,y,a,size=1){
  g.save();g.translate(x,y);g.rotate(a)
  if(cos(a)<0)g.scale(1,-1)
  g.scale(size,size)
  const bar=(col,x0,y0,w,h)=>{g.fillStyle=ink;g.fillRect(x0-2,y0-2,w+4,h+4);g.fillStyle=col;g.fillRect(x0,y0,w,h)}
  if(k==='pistol'){bar('#d7dce5',-2,-5,19,6);bar('#6c5560',-2,1,6,8)}
  else if(k==='uzi'){bar('#8996a8',-6,-6,23,8);bar('#4d5565',3,2,5,12)}
  else if(k==='shotgun'){bar('#a5653a',-14,-3,15,7);bar('#c9ced8',1,-5,29,5);bar('#a5653a',10,0,11,4)}
  else if(k==='rail'){bar('#5e6b8c',-13,-4,46,6);bar('#7df3ff',2,-10,14,4)}
  else if(k==='rocket'){bar('#5f8a4e',-19,-8,46,13);bar('#ff5a3c',27,-6,6,9)}
  else if(k==='grenade'){bar('#6e7c4c',-8,-6,23,10);circle(17,-1,8,ink);circle(17,-1,6,'#93a860')}
  else if(k==='hole'){bar('#54449a',-9,-7,24,12);circle(18,-1,9,'#b48cff');circle(18,-1,5,ink)}
  else if(k==='boomer'){line(ink,12,-3,-12,12,0,-3,12);line('#ffb84d',7,-3,-12,12,0,-3,12)}
  else if(k==='chicken'){bar('#e9b04a',-10,-6,24,11);circle(18,-2,9,'#fff');circle(21,-5,2,ink);line('#ff9d2e',4,26,-2,30,0)}
  else if(k==='gust'){bar('#d8e8ee',-9,-7,19,13);bar('#8cc7dc',10,-10,11,19)}
  else if(k==='frost'){bar('#9fe9ff',-8,-6,29,9);circle(-2,-9,6,'#e9fcff')}
  else if(k==='flame'){bar('#b5432d',-10,-6,17,11);bar('#7b7f89',7,-3,20,5);circle(29,-1,4,'#ffb33d')}
  else if(k==='katana'){line(ink,4.6,-12,1,5,0);line('#3a3444',5,6,-.4,40,-2.6,67,-9);line('#e6edf6',2,8,-1.6,40,-3.8,66,-10);line('#c9a24a',2.6,6,-4.5,6,4.5)}
  else if(k==='hammer'){line(ink,5.6,-12,0,40,0);g.fillStyle='#262230';g.beginPath();g.moveTo(33,-17);g.lineTo(56,-15);g.lineTo(56,15);g.lineTo(33,17);g.closePath();g.fill();line('#e6edf699',1.6,34,-16,55,-14);line('#c9a24a',2,40,-15.5,40,15.5)}
  g.restore()
 }

 // ---- World
 // Walled arenas borrow a place from the painted world.
 const homes={dojo:['hill',false],ring:['pit',false],neon:['roofs',false],forge:['forge',false],shrine:['grove',true],dock:['harbor',false],yard:['hill',false]}
 // The open maps stand in the same painted world.
 const lands={Port:['dusk',false],Kosmos:['space',false],Dachy:['town',false],Kuźnia:['forge',false],Lodowisko:['snow',false],Tartak:['fort',false],Magazyn:['train',false],Windy:['roofs',false],Trampoliny:['hill',false],Kruszarnia:['dojo',false],Wieża:['peak',false],Jeże:['grove',true],Most:['harbor',false],Karuzela:['town',false],Prasa:['pit',false],Bagno:['grove',false],Boisko:['hill',true]}
 const painted=map=>homes[map.decor]||lands[map.name]
 function backdrop(s,map){
  const arena=painted(map)
  if(arena)return World.backdrop(g,W,H,cam,arena[0],arena[1],ticks,fine(),calm,thumb&&keep.tall)
  if(s.saga)return SagaView.backdrop(g,W,H,cam,s,ticks,{label,line,person,dpr:fine(),tall:thumb&&keep.tall})
  const [a,b,far]=themes[map.theme],sky=g.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,a);sky.addColorStop(1,b);g.fillStyle=sky;g.fillRect(0,0,W,H)
  const u=H/720,px=(640-cam.x)*.12
  circle(W*.68+px*u,H*.34,H*.15,cream+'cc')
  if(map.theme===5)for(let i=0;i<70;i++)circle((i*197.3%1400)/1400*W,(i*91.7%700)*u,1+i%3*.6,'#ffffffaa')
  for(let j=0;j<3;j++){
   g.fillStyle=far;g.globalAlpha=.2+j*.17
   const shift=px*(1+j*.9)*u
   for(let i=-2;i<24;i++){
    const h=(95+120*abs(sin(i*34.7+j*5+map.theme)))*u*(1.15-j*.18),x=i*H*.112+shift
    if(map.theme===3){g.beginPath();g.moveTo(x-H*.1,H);g.lineTo(x,H-h*1.25);g.lineTo(x+H*.1,H);g.fill()}
    else g.fillRect(x,H-h-(2-j)*50*u,H*.088,h+200*u)
   }
  }
  g.globalAlpha=1
 }
 // Walls of the yard: a plain dark face with a lit edge, so a foot always knows where the wall is.
 function yardWall({x,y,w,h}){
  // Stacked beams, the grain running along; only what the camera sees is drawn.
  g.fillStyle='#1c1214';g.fillRect(x,y,w,h);const top=max(y,Math.floor((cam.y-700)/56)*56),end=min(y+h,cam.y+700)
  for(let v=top;v<end;v+=56){
   const k=abs(sin(v*12.9+x)),b=min(54,end-v),q=g.createLinearGradient(0,v,0,v+54);q.addColorStop(0,k>.5?'#6b4632':'#5e3c2c');q.addColorStop(.3,'#452a22');q.addColorStop(1,'#291a19');g.fillStyle=q;g.fillRect(x+2,v,w-4,b)
   if(w>60)for(let i=0;i<4;i++){const a=x+20+(k*977+i*131)%(w-50);line('#1c121466',1.6,a,v+12+i*10,min(x+w-6,a+60+i*30),v+13+i*10)}
   g.fillStyle='#e8b98a30';g.fillRect(x+2,v,w-4,2)
  }
  line(Look.gold,2.5,x,y,x,y+h);line(Look.gold,2.5,x+w,y,x+w,y+h)
 }
 function glass({x,y,w,h}){g.fillStyle='#a9e4ff55';g.fillRect(x,y,w,h);line('#e8fbff',2,x+w*.3,y+6,x+w*.7,y+h-10);line('#e8fbffcc',2.5,x,y,x,y+h);line('#e8fbffcc',2.5,x+w,y,x+w,y+h);line(ink,3,x-2,y,x+w+2,y)}
 function paintSolid(q,s,map){
  if(s.saga&&SagaView.solid(g,q,s))return
  if(map.yard&&q.t===0&&(q.y<590&&q.h>60))return yardWall(q)
  if(map.yard&&q.t===2)return glass(q)
  const edge=themes[map.theme][3],dark=themes[map.theme][2]
  let {x,y,w,h,t}=q
  if((s.saga||painted(map))&&World.solid(g,q,t===5&&s.blocks[q.i]<38?sin(ticks*1.7)*2.5:0,t===2?s.blocks[q.i]<15:s.blocks[q.i]<38))return
  if(t===5&&s.blocks[q.i]<38)x+=sin(ticks*1.7)*2.5
  if(t===6){
   g.fillStyle='#cfd5e3';g.strokeStyle=ink;g.lineWidth=2.5
   for(let i=0;i<w;i+=22){g.beginPath();g.moveTo(x+i,y+30);g.lineTo(x+i+11,y-7);g.lineTo(x+i+22,y+30);g.fill();g.stroke()}
   g.fillStyle=dark;g.fillRect(x,y+28,w,h);return
  }
  if(t===7)return lavaPool(x,y,w,h+200)
  g.fillStyle=t===2?'#a8703f':t===3?'#2f7d58':t===4?'#8bd3ea':t===5?'#8a6a5c':dark
  g.fillRect(x,y,w,h)
  g.fillStyle=t===2?'#d9a066':t===3?'#8dff9a':t===4?'#f2fdff':t===5?'#d2a98c':edge
  g.fillRect(x,y,w,t===1?5:6)
  if(t===2){line('#6d4425',3,x+4,y+h-4,x+w-4,y+8);g.strokeStyle=ink;g.lineWidth=2.5;g.strokeRect(x,y,w,h);if(s.blocks[q.i]<15)line(ink,3,x+w*.3,y,x+w*.55,y+h*.5,x+w*.35,y+h)}
  if(t===3)for(let i=14;i<w-6;i+=26)line('#d2ffd4',4,x+i-7,y+15,x+i,y+9,x+i+7,y+15)
  if(t===5)for(let i=12;i<w;i+=24)line(ink+'88',2,x+i,y+6,x+i-6,y+h)
  if(t===0&&h>60){g.globalAlpha=.16;for(let i=0;i<w;i+=56)line(edge,2,x+i,y+18,x+i+26,y+min(h,90));g.globalAlpha=1}
 }
 function lavaPool(x,y,w,h){
  const q=g.createLinearGradient(0,y,0,y+150);q.addColorStop(0,'#ffb03a');q.addColorStop(.12,'#ff6a1f');q.addColorStop(1,'#a81f0c')
  g.fillStyle=q;g.beginPath();g.moveTo(x,y+h)
  for(let i=0;i<=w;i+=26)g.lineTo(x+i,y+sin(i/43+ticks/17)*5)
  g.lineTo(x+w,y+h);g.fill()
  g.strokeStyle='#ffe07a';g.lineWidth=5;g.beginPath()
  for(let i=0;i<=w;i+=26)g.lineTo(x+i,y+sin(i/43+ticks/17)*5)
  g.stroke()
  if(!calm&&ticks%7===0)parts.push({x:x+random()*w,y,vx:0,vy:-2-random()*3,r:4,col:'#ffd04a',life:32,g:.06})
 }
 function paintSaw(w){
  g.save();g.translate(w.x,w.y);g.rotate(ticks/6)
  const n=18,teeth=(m,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<n;i++){const a=i*PI*2/n;g.lineTo(cos(a)*(w.r-3+m),sin(a)*(w.r-3+m));g.lineTo(cos(a+.1)*(w.r+9+m),sin(a+.1)*(w.r+9+m))}g.fill()}
  teeth(3,ink);const m=g.createLinearGradient(-w.r,-w.r,w.r,w.r);m.addColorStop(0,'#f2f6ff');m.addColorStop(.45,'#8d98b0');m.addColorStop(.55,'#dfe6f4');m.addColorStop(1,'#5f6a84');teeth(0,m)
  g.strokeStyle='#ffffff66';g.lineWidth=1.5;for(const r of [.82,.62]){g.beginPath();g.arc(0,0,w.r*r,0,PI*2);g.stroke()}for(let i=0;i<5;i++)circle(cos(i*1.257)*w.r*.52,sin(i*1.257)*w.r*.52,w.r*.09,ink)
  circle(0,0,w.r*.3,ink);circle(0,0,w.r*.24,'#c4302a');circle(0,0,w.r*.1,ink);g.restore()
 }
 function paintShot(q){
  const a=atan2(q.vy,q.vx),col=colors[q.owner]||cream
  if(q.k==='hole'){
   if(!q.open)return circle(q.x,q.y,10,'#b48cff')
   const r=26+sin(ticks/3)*4
   for(let i=0;i<4;i++){g.strokeStyle=['#b48cff','#7d5be0','#e6d8ff','#43dcf0'][i];g.lineWidth=4;g.beginPath();g.ellipse(q.x,q.y,r+20+i*19,(r+20+i*19)*.45,ticks/9+i*.8,0,PI*1.4);g.stroke()}
   return circle(q.x,q.y,r,'#06030d')
  }
  if(q.k==='knife'){line(ink,8,q.x-q.vx*1.6,q.y-q.vy*1.6,q.x+q.vx*.6,q.y+q.vy*.6);line('#eef6ff',4,q.x-q.vx*1.4,q.y-q.vy*1.4,q.x+q.vx*.6,q.y+q.vy*.6);line('#c4102f',5,q.x-q.vx*2,q.y-q.vy*2,q.x-q.vx*1.3,q.y-q.vy*1.3);return}
  if(q.k==='flame')return circle(q.x,q.y,q.r*(.6+q.age/16),['#fff0a0','#ffb33d','#ff6a24'][min(2,q.age/8|0)]+'cc')
  if(q.k==='thrown')return paintGun(q.gun.k,q.x,q.y,q.age*.45)
  if(q.k==='gust'){g.globalAlpha=.6;for(let i=-1;i<2;i++)line('#eefcff',5,q.x-q.vx*2,q.y+i*17,q.x+q.vx,q.y+i*23);g.globalAlpha=1;return}
  if(q.k==='chicken'){
   const f=q.vx>=0?1:-1,h=sin(q.age/2)*4
   circle(q.x,q.y-6,14,ink);circle(q.x,q.y-6,12,'#fff');circle(q.x+f*9,q.y-18,8,'#fff');line('#c4102f',4,q.x+f*7,q.y-27,q.x+f*11,q.y-25)
   line('#ff9d2e',4,q.x+f*16,q.y-18,q.x+f*22,q.y-16);circle(q.x+f*11,q.y-20,2,ink);line('#ff9d2e',3,q.x-4,q.y+5,q.x-4+h,q.y+13);line('#ff9d2e',3,q.x+4,q.y+5,q.x+4-h,q.y+13);return
  }
  if(q.k==='boomer'){g.save();g.translate(q.x,q.y);g.rotate(q.age*.5);line(ink,13,-7,-15,9,0,-7,15);line('#ffb84d',8,-7,-15,9,0,-7,15);g.restore();return}
  if(q.k==='grenade'){circle(q.x,q.y,q.r+3,ink);circle(q.x,q.y,q.r+1,q.age%14<7||q.age<40?'#93a860':'#ff5a3c');return}
  if(q.k==='rocket'){line(ink,15,q.x-cos(a)*15,q.y-sin(a)*15,q.x+cos(a)*10,q.y+sin(a)*10);line('#ff5a3c',9,q.x-cos(a)*13,q.y-sin(a)*13,q.x+cos(a)*8,q.y+sin(a)*8)
   parts.push({x:q.x-cos(a)*20,y:q.y-sin(a)*20,vx:0,vy:0,r:7,col:'#ffd6a088',life:17,g:-.02,puff:1});return}
  const len=q.k==='rail'?2.6:1.3
  line(q.k==='frost'?'#aef1ff':col,q.r*2+3,q.x-q.vx*len,q.y-q.vy*len,q.x,q.y)
  line('#fff',q.r+1,q.x-q.vx*len*.6,q.y-q.vy*len*.6,q.x,q.y)
 }
 function paintItem(it){
  g.globalAlpha=.25+.12*sin(ticks/11);circle(it.x,it.y-12,27,cream);g.globalAlpha=1
  if(it.y<0)label('▼',it.x,30,26,cream)
  paintGun(it.k,it.x-8,it.y-13,-.15,1.15)
 }
 function paintSpecial(s){
  const b=s.ball
  if(b){
   for(const [x,col] of [[0,colors[0]],[1184,colors[1]]]){
    g.globalAlpha=.22;g.fillStyle=col;g.fillRect(x,418,96,182);g.globalAlpha=.6
    for(let i=0;i<=96;i+=16)line('#fff',1.5,x+i,418,x+i,600)
    for(let i=418;i<600;i+=18)line('#fff',1.5,x,i,x+96,i)
    g.globalAlpha=1
   }
   if(!b.hold){circle(b.x,b.y,b.r+2,ink);circle(b.x,b.y,b.r-1,'#fff');g.save();g.translate(b.x,b.y);g.rotate(b.x/24);for(let i=0;i<5;i++)circle(cos(i*1.257)*14,sin(i*1.257)*14,4.5,ink);circle(0,0,5,ink);g.restore()}
  }
  if(s.crown){
   const {x,y}=s.crown,h=sin(ticks/12)*3
   g.fillStyle='#ffd23f';g.strokeStyle=ink;g.lineWidth=3;g.beginPath()
   for(const [u,v] of [[-19,12],[-21,-12],[-9,-1],[0,-17],[9,-1],[21,-12],[19,12]])g.lineTo(x+u,y+v+h)
   g.closePath();g.fill();g.stroke()
  }
  if(s.bomb&&s.phase==='fight'){
   const p=Brawl.get(s,s.bomb.owner),hot=s.bomb.fuse<180
   if(p){
    const x=p.x,y=p.y-p.h-50,r=22+(hot?sin(ticks/2)*4:sin(ticks/8)*2)
    circle(x,y,r+3,cream);circle(x,y,r,hot&&ticks%10<5?'#ff3b1f':ink);line('#c99663',4,x+9,y-r,x+17,y-r-10);circle(x+18,y-r-11,5+random()*3,'#ffd04a')
    label(Math.ceil(s.bomb.fuse/60),x,y+9,25,'#fff','center',null)
   }
  }
 }
 function headBar(p,s,me){
  if(Arenas.maps[s.map].yard)return
  if(p.boss&&s.saga||p.kind&&!p.team||p.meek)return
  if(s.saga&&p.id<4){if(s.roster.length>1)label(s.roster[p.id].name,p.x,p.y-p.h-26,13,colorOf(p));return}
  if(s.scene||s.roster.length===2&&p.id<4&&!p.gun&&s.time>150)return
  if(p.hp>=p.max&&!p.gun&&s.time>150)return
  const w=p.boss?100:50,x=p.x-w/2,y=p.y-p.h-34
  g.fillStyle='#0b0e16b8';g.fillRect(x-1,y-1,w+2,6)
  g.fillStyle=p.hp/p.max<.3?'#ff3b4e':colorOf(p);g.fillRect(x,y,max(0,p.hp/p.max)*w,4)
  if(p.gun&&p.gun.n<900&&p.id<4){const n=p.gun.n;for(let i=0;i<min(n,12);i++)g.fillRect(x+i*4.2,y+9,3,4)}
  if(p.id<4&&(s.time<150&&!s.players.some(o=>o!==p&&!o.dead&&abs(o.x-p.x)<90)||s.roster.length>2))label(p.id===me?'TY':s.roster[p.id].name,p.x,y-9,15,colorOf(p))
 }

 // ---- Camera and frame
 // Screen space the touch buttons take: a block on the right, or the bottom of an upright phone.
 let keep={w:0,h:0,tall:false}
 const sideways=()=>thumb&&!keep.tall?keep.w:0
 // The hand may be the left one: everything moves to the other side.
 const aside=()=>sideways()*(keep.left?-1:1)
 const lift=(floor,y,z)=>thumb&&keep.tall?floor-(H/2-keep.h-70)/z:y
 function follow(s,snap){
  if(s.saga)return roam(s,snap)
  if(Arenas.maps[s.map].yard&&!s.scene)return glide(s,snap)
  // Whoever is swung overhead must not drag the camera round with them.
  const swung=new Set(s.players.filter(o=>o.held>=0&&Brawl.get(s,o.held)?.act?.k==='whirl').map(o=>o.id))
  const pts=s.players.filter(p=>!p.dead&&!swung.has(p.id)).map(p=>[p.x,p.y-40])
  for(const p of s.players)if(p.act?.k==='swing')pts.push([p.act.at[0],p.act.at[1]+90])
 // The last blow: the frame goes with the body until it lies.
  if(s.phase==='outro'||!s.players.some(p=>!p.dead&&p.team))for(const r of drops)pts.push([max(60,min(1220,r.p[2].x)),max(120,r.p[2].y)])
  if(s.ball)pts.push([s.ball.x,s.ball.y])
  if(s.crown)pts.push([s.crown.x,s.crown.y])
  if(!pts.length)pts.push([640,360])
  const map0=Arenas.maps[s.map],xs=pts.map(p=>max(0,min(1280,p[0]))),ys=pts.map(p=>max(40,min(700,p[1])))
  const edge=map0.arena?thumb&&keep.tall?105:205:280,l=min(...xs)-edge,r=max(...xs)+edge,t=min(...ys)-(map0.arena?thumb?125:170:210),b=max(...ys)+(thumb&&map0.arena?95:150)
  const map=Arenas.maps[s.map],wide=s.phase==='intro'&&!map.arena,near=thumb&&!keep.tall&&map0.arena?80:0,z=wide?min(W/1300,H/740):max(near?max(W/1300,min(.66,H/560,W/(max(...xs)-min(...xs)+130))):min(W/1300,H/740),min((map.arena?thumb?2.8:1.9:thumb&&!keep.tall?2:1.2)*H/720,(W-sideways())/(r-l-near*2),H/(b-t)))
  if(s.scene)return closeUp(s)
  let x=wide?640:(l+r)/2,y=wide?355:(t+b)/2
  const hw=W/z/2,hh=H/z/2
  // On a phone the fight stays clear of the buttons on the right.
  const side=aside()*.5/z
  x=hw>=650?640+side:max(hw-10+min(0,side*2),min(1290+max(0,side*2)-hw,x+side));if(!wide)x=clear(pts.map(p=>p[0]),x,z)
  y=hh>=370?355:max(hh-20,min(745-hh,y))
  if(map.arena)y=max(y,600-H/z*.3-0)
  y=lift(min(610,max(...ys)+40),y,z)
  const k=snap?1:.045
  cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;cam.z+=(z-cam.z)*k
 }
 // The yard: look where the body flies and step back when it flies fast.
 function glide(s,snap){
  const p=s.players[0],a=p.act?.k==='swing'?p.act.at:null,v=hypot(p.vx,p.vy),k=snap?1:.09
  const z=max(W/1700,min(W/430,(thumb?1.4:1.2)*H/720)*(1-min(.24,max(0,v-5)*.02))),hw=W/z/2,hh=H/z/2
  const x=max(hw-60,min(Arenas.maps[s.map].w+60-hw,(a?(a[0]+p.x)/2:p.x)+max(-230,min(230,p.vx*20)))+aside()*.4/z),y=lift(p.y,min(740-hh,(a?(a[1]+p.y)/2:p.y-60)+max(-60,min(110,p.vy*7))),z)
  cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;cam.z+=(z-cam.z)*(snap?1:.04)
 }
 // Nobody who matters stands under the thumbs: the frame gives way before the fighters do.
 const clear=(xs,x,z,rim=46)=>{const w=aside(),hold=thumb&&!keep.tall?max(rim,W*.17):rim,l=((w<0?rim:hold)-W/2-min(0,w))/z,r=(W/2-(w<0?hold:rim)-max(0,w))/z,a=max(...xs)-r,b=min(...xs)-l;return a>b?mid(xs):max(a,min(b,x))}
 const mid=a=>(max(...a)+min(...a))/2
 let snapped=0
 // The open world: look ahead of the walk, stay inside a locked fight.
 // Who is in the shot while people talk: both to begin with, then whoever speaks when the words weigh something.
 function direct(s,snap){
  const n=s.talk?s.talk.i:s.saga.say?.i||0,by=spoken.p,to=s.players.filter(p=>!p.dead&&!p.hide&&p!==by&&abs(p.x-by.x)<420&&(s.roster[p.id]||p.npc)).sort((a,b)=>!!s.roster[b.id]-!!s.roster[a.id]||abs(a.x-by.x)-abs(b.x-by.x))[0]
  const strong=['anger','sad','fear','awe'].includes(spoken.mood),close=!to||n%3===2||strong&&n>0,full=!!s.talk,base=H/720*(H<480?1.4:1.12),age=(s.talk?s.talk.age:s.saga.say?.t)||0
  const top=(full?close?3.1:2.5:close?2.2:1.9)*base*(1+min(.05,age/2600)),z=close?top:max(W/1500,min(top,(W-sideways()*(full?0:.6))/(abs(to.x-by.x)+230)))
  const side=full?0:aside()*.45/z,x=(close?by.x+by.f*34:(by.x+to.x)/2)+side,feet=close?by.y:max(by.y,to.y),tall=close&&!(to&&abs(to.x-by.x)<190)?by.h:max(by.h,to.h)
  // Faces sit in the upper part of the picture, the words lie under them.
  const y=lift(feet-tall*.62,feet-tall*(close?.74:.6)+H/z*(full?.12:.02),z)
  const cut=snap||shot!==(shot=[by.id,close,s.round,s.talk?.key||s.saga.say?.k].join())&&full&&abs(x-cam.x)*z>W*.2,k=cut?1:.085
  cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;cam.z+=(z-cam.z)*(cut?1:.06)
 }
 let shot='',after=null,talked=false
 function linger(){const p=after.p,z=2.7*H/720*(H<480?1.4:1.12),k=.05;cam.x+=(p.x+p.f*16-cam.x)*k;cam.y+=(lift(p.y-p.h*.62,p.y-p.h*.7+H/z*.06,z)-cam.y)*k;cam.z+=(z-cam.z)*.035}
 // Words over free play leave the lens alone; only when everybody stands and listens does it come closer.
 const staged=s=>spoken?.p&&(s.talk&&s.phase==='talk'||!s.saga.cam&&!s.saga.on&&(s.saga.still||Saga.lines(s,s.saga.say?.k)?.length>1)&&s.players.every(p=>!s.roster[p.id]||abs(p.vx)<1.2&&p.ground>=0)&&!s.players.some(p=>p.part&&!p.hide))
 function roam(s,snap){
  if(s.scene)return closeUp(s)
  if(staged(s))return direct(s,snap)
  if(after){const p=after.p=s.players.find(p=>p.id===after.p.id);if(ticks>after.until||!p||p.dead||abs(p.vx)>1||p.act||p.ground<0||s.saga.cam||s.saga.on||s.phase!=='fight')after=null;else return linger()}
  const v=s.saga,all=s.players.filter(p=>s.roster[p.id]&&!p.dead),at=all.length?all:s.players.slice(0,1)
  if(!at.length)return
  const xs=at.map(p=>p.x),talk=['talk','menu'].includes(s.phase)
  // Whoever speaks is in the picture, and so is whoever lies there and cannot get up.
  const said=s.talk&&Saga.lines(s,s.talk.key)?.[s.talk.i]?.[0]
  const other=talk?s.players.find(p=>p.kind===said&&!p.dead)||s.players.find(p=>p.boss&&!p.dead):null
  if(other&&abs(other.x-xs[0])<1100)xs.push(other.x)
  // Whoever is in the air near by is what matters now.
  const air=talk?[]:s.players.filter(p=>p.part&&['fall','climb'].includes(p.part.st)&&!p.hide&&abs(p.x-xs[0])<430)
  for(const p of air)xs.push(p.x)
  const spread=max(...xs)-min(...xs),base=Arenas.maps[s.map].base||600
  const boss=s.players.some(p=>p.boss&&!p.dead),z0=(talk?1.5:boss?1.26:v.on?1.6:thumb?1.16:1.04)*(H<480?1.42:1)*H/720,open=W-sideways(),near=v.on&&!v.wall?s.players.filter(p=>p.team===1&&!p.dead).map(p=>p.x).sort((a,b)=>abs(a-mid(xs))-abs(b-mid(xs)))[0]:undefined
  const reach=near===undefined?0:max(near,...xs)-min(near,...xs),z=max(W/1500,min(z0,(W-sideways()*.55)/(spread+520),open/(min(reach,560)+230)))
  let x=(max(...xs)+min(...xs))/2
  if(near!==undefined&&reach<700)x=mid([near,...xs])
  else if(!talk)x+=max(-150,min(150,(at[0].vx||0)*26))+(v.wall?120:0)
  const hw=W/z/2,side=aside()*(talk?0:v.on?.5:.4)/z,l=v.on?v.l-30:0,r=v.on?v.r+30:Arenas.maps[s.map].w
  x=r-l<hw*2?(l+r)/2+side:max(l+hw+min(0,side*2),min(r-hw+max(0,side*2),x+side))
  if(!talk&&!keep.tall)x=clear(near!==undefined&&reach<700?[near,...xs]:xs,x,z)
  const y0=max(...at.map(p=>min(base+40,p.y))),low=v.on?max(y0,...s.players.filter(p=>p.team===1&&!p.dead&&abs(p.x-x)<hw&&p.y<=640&&p.y-y0<H/z*.55).map(p=>p.y)):y0
  // Fighting from a ledge: whoever stands below stays in the picture.
  const y=lift(low,max(min(y0-(talk?70:130),base-H/z*(v.on||talk?.27:.29)),low+34-H/z/2),z)
  const hard=snap||v.snap!==snapped,own=v.cam,k=hard?1:own?.k||.075;snapped=v.snap
  // A directed shot may set any of the three and leaves the rest alone. y is the middle of the picture, z grows with the screen.
  if(own&&!talk){if(own.x!==undefined)x=own.x+(own.free?0:side);const Z=own.z?own.z*H/720*(H<480&&!own.far?1.2:1):z,Y=own.y!==undefined?own.y:y;cam.x+=(x-cam.x)*k;cam.y+=(Y-cam.y)*k;cam.z+=(Z-cam.z)*k;return}
  cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k*.8;cam.z+=(z-cam.z)*k*.7
 }
 function closeUp(s){
  const a=Brawl.get(s,s.scene.by),b=Brawl.get(s,s.scene.to)
  if(!a||!b)return
  const z=min(2.3*H/720,W/420)
  const dx=aside()*.42/z,dy=thumb&&keep.tall?keep.h*.45/z:0
  cam.x+=((a.x+b.x)/2+dx-cam.x)*.14;cam.y+=((a.y+b.y)/2-62+dy-cam.y)*.14;cam.z+=(z-cam.z)*.1
 }
 // A device that cannot keep up gets a softer picture instead of a slower fight. It never goes back within a visit, so nothing flickers.
 let sharp=1,slowest=0,before=0
 function pace(){
  const now=performance.now(),d=now-before;before=now
  if(d>200)return
  slowest=d>23?slowest+1:max(0,slowest-1)
  if(slowest>90&&sharp>.55){sharp*=.78;slowest=0}
 }
 // The place is painted for the full screen once. A softer picture only shows it smaller, painting it anew would stop the fight.
 const fine=()=>min(devicePixelRatio||1,2)
 function resize(){
  const d=max(1,fine()*sharp),w=innerWidth,h=innerHeight
  if(w===W&&h===H&&d===dpr)return
  if(w!==W||h!==H)cam.z=0
  W=w;H=h;dpr=d;c.width=w*d;c.height=h*d
 }
 function update(s){
  if(s.saga)world0=s
  const was=spoken;spoken=s.saga?SagaView.voice(s):null
  // After heavy words nobody cuts away at once: the lens stays on whoever has just heard them, until somebody moves.
  if(!spoken&&was?.p&&talked&&['sad','fear','awe','anger'].includes(was.mood)){const o=s.roster[was.p.id]?was.p:s.players.find(p=>s.roster[p.id]&&!p.dead&&abs(p.x-was.p.x)<420);if(o){after={p:o,until:ticks+95};hearts.set(o.id,[{anger:'fear',fear:'awe'}[was.mood]||was.mood,ticks+95])}}
  talked=s.phase==='talk';if(spoken)after=null
  resize();ticks++;looks=s.saga?[]:s.roster.map(r=>Gear.fighters[r.fighter||0].hat);wears=s.roster.map(r=>r.wear||[0,0,0,0])
  if(round!==s.round){round=s.round;rigs.clear();drops=[];parts=[];texts=[];cam.z=0}
  world=Brawl.solids(s)
  // Hit stop freezes the simulation, but the blow still reaches full extension.
  const hold=s.freeze>0&&s.phase==='fight',slow=s.phase==='outro'&&s.wait>62&&ticks%3,k=hold?.3:slow?.35:1
  for(const p of s.players){
   if(p.dead)continue
   const r=rigFor(p)
   if(r.recoil&&!hold)r.recoil--
   if(hypot(r.p[2].x-p.x,r.p[2].y-p.y)>260){rigs.delete(p.id);continue}
   animate(r,p,s,hold)
   if(!hold)trail(r,p)
  }
  if(!slow&&!hold)for(const r of drops){bend(r,null,0,world);trail(r)}
  for(const q of parts){q.life-=q.star?1:k;q.x+=q.vx*k;q.y+=q.vy*k;q.vy+=(q.g||0)*k;q.vx*=1-.03*k}
  parts=parts.filter(q=>q.life>0)
  for(const q of texts){q.life--;q.y-=q.max>200?.12:.8}
  texts=texts.filter(q=>q.life>0)
  for(const q of feed)q.life--
  feed=feed.filter(q=>q.life>0)
  shake*=.8;punch*=.86;kick[0]*=.78;kick[1]*=.78;if(flash)flash--
  for(const r of s.roster){const p=s.players.find(q=>q.id===r.id),h=p&&!p.dead?p.hp/p.max:0,l=lag[r.id]??=1;lag[r.id]=h>l?h:s.freeze||p?.stun?l:l+(h-l)*.09}
  if(wipe)wipe--
  Impact.ground(ground(s));Impact.update(s,rigs,(s,x)=>floorUnder(s,x)??1e9)
  follow(s,!cam.z)
 }
 function paintParts(){
  for(const q of parts){
   if(q.star){
    const k=q.life/q.max
    g.save();g.translate(q.x,q.y);g.rotate(q.rot)
    for(const [m,c] of [[1.25,q.col],[.8,'#fff']]){g.fillStyle=c;g.globalAlpha=k;g.beginPath();for(let i=0;i<16;i++){const l=q.star*m*(i%2?.36:i%4?.8:1.25)*(1.25-k*.45);g.lineTo(cos(i*PI/8)*l,sin(i*PI/8)*l)}g.fill()}
    g.restore();continue
   }
   if(q.ring){const u=q.life/q.max;g.globalAlpha=u*.75;g.strokeStyle=q.col;g.lineWidth=1.5+4.5*u;g.beginPath();g.arc(q.x,q.y,q.ring*(1-.6*u**2.6),0,PI*2);g.stroke();continue}
   g.globalAlpha=min(1,q.life/10)
   if(q.leaf){const a=q.leaf+q.life*.13;g.fillStyle=q.col;g.beginPath();g.ellipse(q.x+sin(a)*3,q.y,q.r*1.7,q.r*(.25+.6*abs(cos(a))),a*.7,0,PI*2);g.fill();continue}
   if(q.sq){g.fillStyle=q.col;g.fillRect(q.x-5,q.y-5,10,10)}
   else circle(q.x,q.y,q.puff?q.r*min(1,q.life/14):q.r,q.col)
  }
  g.globalAlpha=1
 }
 function scenery(s,map,zoom){
  if(s.saga)SagaView.behind(s)
  if(homes[map.decor]){const [l,r]=map.yard?[cam.x-W/zoom/2-60,cam.x+W/zoom/2+60]:[60,1220];World.behind(g,l,r,()=>600,()=>false);if(!map.yard)Life.behind(g,s,homes[map.decor][0],l,r,ticks,calm)}
  else if(map.arena)Decor.back(g,map,ticks,{line,circle,ink,cream})
  for(const q of Brawl.solids(s))if(q.x<cam.x+W/zoom&&q.x+q.w>cam.x-W/zoom)paintSolid(q,s,map)
  if(map.arena)cracks(s)
  for(const h of map.hooks||[])lantern(s,h)
  if(map.yard)course()
 }
 // The run: two flags and the ghost, a scarf that flies the way it flew then.
 function course(){
  for(const x of [Course.from,Course.to]){
   g.strokeStyle=ink;g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(x,600);g.lineTo(x,430);g.stroke();g.strokeStyle='#c9a063';g.lineWidth=5;g.stroke()
   g.beginPath();g.moveTo(x,434);for(let i=1;i<=8;i++)g.lineTo(x+i*11,440+sin(ticks*.09-i*.6)*i*(calm?.3:1.1));for(let i=8;i>=0;i--)g.lineTo(x+i*11,462+sin(ticks*.09-i*.6)*i*(calm?.3:1.1)+i*.8);g.closePath();g.fillStyle='#d8412f';g.fill();g.strokeStyle=ink;g.lineWidth=3;g.stroke()
  }
  const q=Course.ghost();if(!q||!Course.on())return
  const [x,y]=q.path[0],dx=x-q.path[2][0],lean=max(-.5,min(.5,dx*.012)),run=sin(ticks*.4)*min(1,abs(dx)/20)*11
  // Dark first, pale on top: readable over a bright sky and over a dark wall.
  g.save();g.lineCap='round';g.lineJoin='round'
  for(const [col,w,al] of [[ink,5,.55],['#ff8f78',0,.8]]){g.globalAlpha=al;g.strokeStyle=col;for(let i=1;i<q.path.length;i++){g.lineWidth=max(3,12-i)+w;g.beginPath();g.moveTo(q.path[i-1][0],q.path[i-1][1]-46);g.lineTo(q.path[i][0],q.path[i][1]-46+sin(ticks*.2+i)*3);g.stroke()}}
  g.translate(x,y);g.rotate(lean)
  for(const [col,w,al] of [[ink,6,.6],['#cfe6ff',0,.85]]){g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=8+w;g.beginPath();g.moveTo(0,-48);g.lineTo(0,-24);g.lineTo(run,-1);g.moveTo(0,-24);g.lineTo(-run,-1);g.moveTo(0,-44);g.lineTo(-run,-26);g.moveTo(0,-44);g.lineTo(run,-26);g.stroke();circle(0,-60,10+w/2,col)}
  g.restore()
  if(q.name){g.save();g.globalAlpha=.85;label(q.name,x,y-84,20,'#f4ead2');g.restore()}
 }
 // How much of the place falls on the people: dark skies more, open day hardly at all.
 const glare=w=>{const c=w.sky?.[1]||'#808080',v=[1,3,5].reduce((a,i)=>a+parseInt(c.slice(i,i+2),16),0)/765;return max(.04,min(.34,.42-v*.75))}
 function draw(s,me,quiet){
  pace();resize()
  if(!cam.z)follow(s,true)
  const map=Arenas.maps[s.map]
  spoken=s.saga?SagaView.voice(s):null;const w=World.look();Figure.light(w&&(s.saga||painted(map))?w.dark:'#1c2a4a',w&&(s.saga||painted(map))?glare(w):0,cam.z*dpr)
  g.setTransform(dpr,0,0,dpr,0,0)
  if(s.twist==='flip'){g.translate(0,H);g.scale(1,-1)}
  const pair=Impact.frame(),lens=Impact.lens()
  if(!pair)backdrop(s,map)
  flatLook=!!pair;Light.begin((s.saga||painted(map))&&!pair?World.look():null,W,thumb&&keep.tall?H*.6:H,dpr,!World.lean())
  const q=calm?0:sway,k=q*shake,sx=(random()-.5)*k+q*kick[0],sy=(random()-.5)*k+q*kick[1],lead=calm?0:dive,zoom=cam.z*(1+lead*(punch+lens.zoom)),cx=cam.x+(lens.x-cam.x)*lens.k*dive,cy=cam.y+(lens.y-cam.y)*lens.k*.6*dive
  const onScreen=(x,y)=>[W/2+sx+(x-cx)*zoom,H/2+sy+(y-cy)*zoom]
  if(pair)Impact.paper(g,W,H,...onScreen(lens.x,lens.y),pair)
  g.translate(W/2+sx,H/2+sy);g.rotate(lead*lens.tilt);g.scale(zoom,zoom);g.translate(-cx,-cy)
  const flipped=s.twist==='flip'
  if(pair){g.fillStyle=pair[1];for(const q of Brawl.solids(s))if(q.t!==7)g.fillRect(q.x,q.y,q.w,q.h>60?6:q.h)}
  else scenery(s,map,zoom)
  if(thumb&&keep.tall&&!pair&&!s.saga&&!painted(map)){g.fillStyle=ink;g.fillRect(cam.x-W/zoom,740,W/zoom*2,H/zoom)}
  Impact.under(g)
  if(s.slow&&!pair&&!calm){g.fillStyle='#0a1a30';g.globalAlpha=.3*min(1,s.slow/10);g.fillRect(cam.x-W/zoom,cam.y-H/zoom,W/zoom*2,H/zoom*2);g.globalAlpha=1}
  if(s.scene&&!pair)spotlight(s)
  if(!pair&&s.phase==='fight'&&!quiet)promise(s,me)
  Impact.behind(g,s,rigs)
  for(const w of Brawl.saws(s))paintSaw(w)
  for(const it of s.items)paintItem(it)
  if((s.saga||painted(map))&&!pair)for(const p of s.players)if(!p.dead&&!p.hide)World.stand(g,p.x,p.y,p.h,p.id<4)
  for(const r of drops)paintRig(r,null,s)
  const layer=p=>p.back?-1:p.act?1:0;let mid=!s.saga
  for(const p of [...s.players].sort((a,b)=>layer(a)-layer(b)))if(!p.dead&&!p.hide){
   if(!mid&&!p.back){mid=true;SagaView.middle(s)}
   // While the world holds its breath, the one who got hit shudders.
   const j=s.freeze>1&&(p.stun>5||p.held>=0)&&!calm?(ticks%2?1:-1)*min(5,s.freeze*.55):0
   if(p.look){SagaView.beast(p);continue}
   g.save();g.translate(j,0);shadow(p,s);paintRig(rigFor(p),p,s);g.restore()
  }
  silk(s)
  paintSpecial(s)
  if(s.saga)SagaView.front(s)
  if((s.saga||painted(map))&&!pair)Life.front(g,s,ticks,calm)
  for(const q of s.shots)paintShot(q)
  if(!pair)paintParts()
  Impact.over(g)
  if(s.flood)lavaPool(-300,Brawl.lava(s),1900,900)
  if(s.twist==='dark')darkness(s)
  for(const p of s.players)if(!p.dead&&!p.hide)upright(flipped,p.x,p.y-p.h-34,()=>{headBar(p,s,me);if(p.kind)SagaView.mind(p);else if(p.warn>0)label('!',p.x,p.y-p.h-30,46,'#ffd23f')})
  // Small words stay with the body, below the bars. A big word has one place on the screen, and only the newest one is shown.
  const top=cam.y+(78-H/2)/zoom;let big=null
  for(const q of texts){if(q.size>=32&&!s.saga){big=q;continue}upright(flipped,q.x,max(top,q.y),()=>{g.globalAlpha=min(1,q.life/12);label(q.t,q.x,max(top,q.y),q.size*(1+max(0,q.life-q.max+7)*.07)*(W<900?1.15/max(1,zoom):1),q.col);g.globalAlpha=1})}
  g.setTransform(dpr,0,0,dpr,0,0)
  if(big&&!pair){const u=min(1,max(.62,W/1100)),z=min(1.25,big.size/46);g.globalAlpha=min(1,big.life/12);label(big.t,W/2,max(134,H*.36),52*u*z*(1+max(0,big.life-big.max+7)*.09),big.col);g.globalAlpha=1}
  if(!flipped)Impact.bend(g,c,dpr,onScreen,zoom)
  if(painted(map)&&!pair)World.front(g,cam,true)
  if(s.saga&&!pair)SagaView.lens(s)
  if(flash&&!calm){g.globalAlpha=flash*.06;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}
  if(wipe)curtain(s)
  if(!quiet)framed(s,me)
 }
 // Where the sun is in the picture, seen from a place in the world.
 const slope=x=>{const look=World.look();if(!look)return 0;return max(-1,min(1,(W/2+(x-cam.x)*cam.z-W*look.sun[0])/(W*.6)))}
 function shadow(p,s){
  const low=p.ground>=0?p.y:floorUnder(s,p.x,p.y-4);if(low===null||low-p.y>420)return
  // Two shadows: a wide soft one that leans away from the sun, and a dark small one where the feet press the ground.
  const h=max(0,low-p.y),k=p.h/66,near=1-min(1,h/300),lie=p.down>19||p.act?.k==='drop',w=(lie?44:27)*k,away=slope(p.x)*k
  g.fillStyle='#000';g.globalAlpha=.1+.12*near;g.beginPath();g.ellipse(p.x+away*(14+h*.18),low+2.5,w*(1.15+abs(away)*.5+h/420),5.2*k,0,0,PI*2);g.fill()
  const feet=rigs.get(p.id)?.feet;g.globalAlpha=.34*near
  if(p.ground>=0&&!lie&&feet&&!p.kind)for(const f of feet){const up=max(0,low-f.y);if(up<16){g.beginPath();g.ellipse(f.x+p.f*3*k,low+1.6,(11-up*.3)*k,2.7*k,0,0,PI*2);g.globalAlpha=.42*(1-up/16);g.fill()}}
  else{g.beginPath();g.ellipse(p.x,low+2,w*.72,3.6*k,0,0,PI*2);g.fill()}
  g.globalAlpha=1
 }
 // An iron ring on a chain. It warms up when the scarf of a fighter can reach it.
 // The ring or the falling person the scarf would take right now wears a light, so nobody has to guess the distance.
 function promise(s,me){
  const p=Brawl.get(s,max(0,me)),q=p&&!s.roster[p.id]?.bot&&Brawl.offers(s,p);if(!q||q.k==='foe')return
  const [x,y]=q.at,r=24+sin(ticks/7)*2.5;g.strokeStyle='#ffe9a8';g.lineWidth=3;g.globalAlpha=.9;for(let i=0;i<3;i++){const a=ticks/28+i*PI*2/3;g.beginPath();g.arc(x,y,r,a,a+1.25);g.stroke()}
  g.globalAlpha=.3;g.setLineDash([3,11]);g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y-p.h*.62);g.lineTo(x,y);g.stroke();g.setLineDash([]);g.globalAlpha=1
 }
 function lantern(s,[x,y]){
  const near=s.players.some(p=>p.id<4&&!p.dead&&!p.act&&hypot(p.x-x,p.y-p.h*.62-y)<330),used=s.players.find(p=>p.act?.k==='swing'&&p.act.at[0]===x)
  const age=ticks-tremor.t,rock=age<110&&!calm?tremor.k*9*max(0,1-abs(x-tremor.x)/760)*sin(age/6.5)*(1-age/110):0
  const lean=used?max(-1,min(1,(used.x-x)/170))*7:sin(ticks/50+x)*2+rock
  line(ink,4,x,y-900,x,y-26);line(ink,4,x,y-26,x+lean,y-12)
  if(!calm&&near||used)World.soft(g,x+lean,y,70,70,Look.gold,used?.5:.22+.08*sin(ticks/12))
  g.lineWidth=7;g.strokeStyle=ink;g.beginPath();g.arc(x+lean,y,12,0,PI*2);g.stroke()
  g.lineWidth=2.5;g.strokeStyle=near||used||Arenas.maps[s.map].yard?Look.gold:'#8d7a63';g.beginPath();g.arc(x+lean,y,12,0,PI*2);g.stroke()
 }
 function cracks(s){
  for(const [i,x,d] of [[0,120,-1],[1,1160,1]]){
   const n=2-(s.walls?.[i]??2)
   if(n<=0)continue
   for(let j=0;j<7;j++){const a=-1.3+j*.43;line(cream,3,x+d*3,540,x+d*(30+j%3*16),540+sin(a)*46,x+d*(62+j%2*26),540+sin(a)*(86+j*5))}
  }
 }
 function spotlight(s){
  g.fillStyle='#0a0412b8';g.fillRect(-900,-900,3200,2600)
  const a=Brawl.get(s,s.scene.by)
  if(!a||calm)return
  g.save();g.translate(a.x,a.y-50)
  for(let i=0;i<26;i++){g.rotate(.2417);const l=210+((ticks*31+i*97)%130);line(colorOf(a)+'66',5,l,0,l+260,0)}
  g.restore()
 }
 function curtain(s){
  // Slanted bars cover the moment when the next arena takes over.
  const t=1-wipe/70,w=W*1.5,x=(t<.5?-1+t*2.4:(t-.5)*2.6+.2-.0)
  const u=t<.42?min(1,t/.42):t<.58?1:max(0,1-(t-.58)/.42)
  g.save();if(wipeDir<0){g.translate(W,0);g.scale(-1,1)}
  for(const [col,e] of [[Look.gold,1.012],['#0b0e16',1]]){
   const end=min(1,u*e)*w
   g.fillStyle=col;g.beginPath()
   if(t<.58){g.moveTo(-W*.3,0);g.lineTo(end-W*.05,0);g.lineTo(end-W*.3,H);g.lineTo(-W*.3,H)}
   else{const st=(1-u)*w-(e-1)*W*(u<1?1:0);g.moveTo(st-W*.05,0);g.lineTo(W*1.4,0);g.lineTo(W*1.4,H);g.lineTo(st-W*.3,H)}
   g.fill()
  }
  g.restore()
 }
 function upright(flip,x,y,f){
  if(!flip)return f()
  g.save();g.translate(0,y*2);g.scale(1,-1);f();g.restore()
 }
 let mask
 function darkness(s){
  mask??=document.createElement('canvas')
  const q=4,m=mask.getContext('2d'),w=Math.ceil(W/q),h=Math.ceil(H/q)
  if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
  m.globalCompositeOperation='source-over';m.clearRect(0,0,w,h);m.fillStyle='#07040ef2';m.fillRect(0,0,w,h);m.globalCompositeOperation='destination-out'
  const hole=(x,y,r)=>{
   const u=((x-cam.x)*cam.z+W/2)/q,v=((y-cam.y)*cam.z+H/2)/q,k=r*cam.z/q,f=m.createRadialGradient(u,v,k*.25,u,v,k)
   f.addColorStop(0,'#000');f.addColorStop(1,'#0000');m.fillStyle=f;m.fillRect(u-k,v-k,k*2,k*2)
  }
  for(const p of s.players)if(!p.dead)hole(p.x,p.y-40,175)
  for(const e of s.shots)hole(e.x,e.y,95)
  for(const e of s.items)hole(e.x,e.y,60)
  g.drawImage(mask,cam.x-W/cam.z/2,cam.y-H/cam.z/2,W/cam.z,H/cam.z)
 }
 // Bars and counters keep clear of the island and the round corners. The picture itself goes to the very edge.
 let safe={l:0,r:0,t:0}
 function framed(s,me){
  if(s.saga)return hud(s,me) // Speech there hangs over people, so only its bars move.
  const w=W;g.save();g.translate(safe.l,safe.t);W-=safe.l+safe.r;try{hud(s,me)}finally{W=w;g.restore()}
 }
 function hud(s,me){
  const u=max(.74,min(1.15,min(W/1000,H/560))),n=s.roster.length
  // A breath of shade under the bars, so they read on a bright sky too.
  if(!s.saga||!['talk','menu'].includes(s.phase)){const q=g.createLinearGradient(0,0,0,96*u);q.addColorStop(0,'#0b0e16a6');q.addColorStop(1,'#0b0e1600');g.fillStyle=q;g.fillRect(-safe.l,-safe.t,W+safe.l+safe.r+99,96*u+safe.t)}
  if(s.saga){SagaView.hud(s,me,max(u,.8),{g,W,H,t:ticks,label,lag,touch:!!thumb,line,person,safe},colors);counters(s,u);return}
  if(Arenas.maps[s.map].yard)return s.scene?.tug!==undefined&&tug(s,me,u)
  if(n===2)s.roster.forEach((r,i)=>bigBar(s,r,i,me,u))
  else s.roster.forEach((r,i)=>smallBar(s,r,i,me,u,n))
  if(s.mode!=='coop')counters(s,u)
  const info=status(s);
  label(info,W/2,34*u+(n>2&&W<760?48*u:0),(info.length<3?38:n===2&&info.length>12?12:19)*u,s.flood?'#ffb45e':cream)
  if(s.phase!=='outro')feed.forEach((q,i)=>{g.globalAlpha=min(1,q.life/30);label(q.t,W/2,((n===2?92:66)+i*23+(n>2&&W<760?48:0))*u,16*u,q.col);g.globalAlpha=1})
  if(s.phase==='intro')(s.round===1&&n===2&&!['lab','coop'].includes(s.mode)?versus:title)(s,u)
  if(s.scene?.tug!==undefined)tug(s,me,u)
  if(s.phase==='outro'&&s.wait<54)result(s,u)
 }
 function bigBar(s,r,i,me,u){
  const p=s.players.find(q=>q.id===r.id),w=W/2-62*u-12,h=20*u,x=i?W/2+62*u:12,y=12,hp=p&&!p.dead?max(0,p.hp/p.max):0,old=lag[r.id]??1
  const f=p?p.rage/100:0,m=54*u,b=14*u
  Look.bar(g,{x:i?x:x+m*.86,y:y+8*u,w:w-m*.86,h:b,k:hp,old,rage:f,col:colors[i],flip:!i,hot:hp<.25&&ticks%20<10,pulse:ticks%14<7})
  // The portrait takes the hit together with its owner.
  const hurt=max(0,old-hp)>.01?(random()-.5)*6*u:0;g.save();g.translate((i?W-10-m/2:10+m/2)+hurt,y+m/2-6*u);if(i)g.scale(-1,1);if(p?.dead)g.globalAlpha=.5;g.drawImage(face(i,Gear.fighters[r.fighter||0].hat),-m/2,-m/2,m,m);g.restore()
  const side=i?'right':'left',e=i?W-20-m:20+m,v=y+48*u
  label(r.name,e,v,15*u,i===me?cream:colors[i],side)
  if(s.mode!=='coop'&&s.mode!=='lab')Look.seals(g,i?W/2+66*u:W/2-66*u,v+(W<560?13:-5)*u,(s.goal>5?9:12)*u,r.wins,s.goal,i?1:-1)
  if(f>=1)label('Furia gotowa',e,v+(W<560?36:20)*u,14*u,Look.gold,side)
  tally(r,e+(i?-4:4)*u,v+(f>=1?34:16)*u+(W<560?16*u:0),side==='left'?1:-1,u)
 }
 // One thin mark for every card carried.
 function tally(r,x,y,d,u){for(let i=0;i<min(12,r.cards.length);i++){g.fillStyle=Look.gold;g.fillRect(x+d*i*6*u-(d<0?3*u:0),y-5*u,3*u,8*u)}}
 function smallBar(s,r,i,me,u,n){
  const w=min(210*u,(W-120*u)/n),p=s.players.find(q=>q.id===r.id),left=i<n/2,x=left?14+i*w:W-14-(n-i)*w,y=12
  g.fillStyle='#0b0e16b8';g.fillRect(x,y,w-8,44*u);g.fillStyle=colors[i];g.fillRect(x,y,3*u,44*u)
  g.save();g.beginPath();g.rect(x,y,w-10,44*u);g.clip()
  label(r.name,x+12*u,y+17*u,13*u,i===me?cream:colors[i],'left',null)
  if(s.mode!=='coop')Look.seals(g,x+w-14,y+12*u,(s.goal>5?6:8)*u,r.wins,s.goal,-1)
  g.fillStyle='#ffffff22';g.fillRect(x+12*u,y+24*u,w-28*u,5*u);g.fillStyle=colors[i];g.fillRect(x+12*u,y+24*u,(w-28*u)*(p&&!p.dead?max(0,p.hp/p.max):0),5*u)
  g.fillStyle=Look.gold;g.fillRect(x+12*u,y+31*u,(w-28*u)*(p?p.rage/100:0),2*u);tally(r,x+12*u,y+41*u,1,u*.7)
  g.restore()
 }
 // Hits, damage and the name of the move stay readable at the side of the screen.
 function counters(s,u){
  const two=s.roster.length===2||s.saga
  for(const p of s.players){
   const c=p.chain,m=p.act&&Gear.titles[p.act.k]
   if(p.id>3||!two)continue
   const left=p.id===0,quiet=thumb&&s.mode!=='lab',x=left?22*u:W-22*u,y=thumb&&!keep.tall&&!left?H*.21+20*u:H*.36,side=left?'left':'right'
   if(m&&!quiet)names[p.id]={t:m,life:50}
   if(names[p.id]?.life>0){names[p.id].life--;g.globalAlpha=min(1,names[p.id].life/14);label(names[p.id].t,x,y+56*u,17*u,Look.gold,side);g.globalAlpha=1}
   if(c.n>(quiet?2:1)&&c.ttl){
    g.globalAlpha=min(1,c.ttl/18)
    const z=(44+min(18,c.n*1.8))*u,word=Lang.t(c.n<5?'ciosy':'ciosów'),big=left?c.n:word;g.font=Look.font(left?z:20*u);const wide=g.measureText(big).width+8*u
    label(c.n,left?x:x-wide,y,z,cream,side);label(word,left?x+wide:x,y,20*u,colors[p.id],side)
    Look.rule(g,x-60*u,y+9*u,120*u,1.5,colors[p.id]);if(!quiet)label(Math.round(c.dmg||0)+' obrażeń',x,y+30*u,16*u,cream,side);g.globalAlpha=1
   }
  }
 }
 const names={}
 function status(s){
  if(s.mode==='lab')return Arenas.maps[s.map].yard?'':'TRENING'
  if(Arenas.maps[s.map].arena&&s.kind==='ko'){const q=max(0,Math.ceil((Brawl.limit-s.time)/60));return String(q)}
  if(s.ball)return s.ball.score.join(' : ')+'   '+max(0,Math.ceil((4500-s.time)/60))
  if(s.crown)return s.roster.map(r=>((s.crown.time[r.id]||0)/60).toFixed(1)).join('  /  ')+'   do 10'
  if(s.kind==='wave')return 'FALA '+s.wave+'  ·  zostało '+(s.reserve+s.players.filter(p=>p.team&&!p.dead).length)
  if(s.flood)return 'LAWA ROŚNIE!'
  return s.twist?Gear.twists[s.twist][0].toUpperCase():''
 }
 // Two slanted cards slide in before the first round, so everyone sees who fights whom.
 const faces={}
 function face(i,hat){
  const k=i+hat
  if(!faces[k]){const e=faces[k]=document.createElement('canvas');e.width=e.height=150;SagaView.portrait(e,colors[i],hat,Figure.hero(hat))}
  return faces[k]
 }
 function versus(s,u){
  const t=min(1,(170-s.wait)/16),out=max(0,1-s.wait/12),slide=(1-t)**3+out*out,h=min(H*.5,250*u),y=(H-h)/2,skew=h*.22
  s.roster.forEach((r,i)=>{
   const d=i?1:-1,off=d*slide*W*.6,b=i?W:0,f=Gear.fighters[r.fighter||0],x=i?W*.74:W*.26,k=h/66*1.22
   g.save();g.translate(off,0);g.beginPath();g.moveTo(W/2+skew/2,y);g.lineTo(b,y);g.lineTo(b,y+h);g.lineTo(W/2-skew/2,y+h);g.clip()
   const q=g.createLinearGradient(W/2,0,b,0);q.addColorStop(0,'#0b0e16f5');q.addColorStop(.5,Figure.mix('#0b0e16',colors[i],.34));q.addColorStop(1,'#0b0e16f5');g.fillStyle=q;g.fillRect(i?W/2-skew:0,y,W/2+skew,h)
   World.soft(g,x,y+h*.45,h*.8,h*.6,colors[i],.5);person(x,y+h*1.7,colors[i],f.hat,-d,k,['vs',i,f.hat,Math.round(k*20)].join(''))
   const v=g.createLinearGradient(0,y+h*.5,0,y+h);v.addColorStop(0,'#0b0e1600');v.addColorStop(.75,'#0b0e16f0');g.fillStyle=v;g.fillRect(0,y,W,h)
   label(r.name,x,y+h*.83,min(38*u,W*.4/max(4,r.name.length)*1.6),cream);const title=Road.looks[2][r.wear?.[2]||0];label(f.name+(r.wear?.[2]?' · '+title[0]:''),x,y+h*.94,min(17,W*.4/u/14)*u,Look.gold)
   g.restore()
  })
  g.globalAlpha=1-out;for(const v of [y,y+h])Look.rule(g,0,v,W);World.soft(g,W/2,H/2,120*u,90*u,'#0b0e16',.95);label('VS',W/2,H/2+22*u,(66+60*(1-t))*u,Look.gold);label(Arenas.maps[s.map].name+(s.mode==='mix'||s.mode==='ko'?'':' · do '+s.goal+' wygranych'),W/2,y+h+34*u,18*u,cream);if(record)label(record,W/2,y-20*u,21*u,'#ffd23f');g.globalAlpha=1
 }
 function tug(s,me,u){
  const c=s.scene,a=c.by===0?1:-1,k=max(-1,min(1,c.tug/12))*a,w=min(W*.62,560*u),x=W/2-w/2,y=H*.2,mid=x+w*(.5+k*.5)
  g.fillStyle=ink;g.fillRect(x-5,y-5,w+10,26*u+10);g.fillStyle=colors[min(c.by,c.to)]||cream;g.fillRect(x,y,mid-x,26*u);g.fillStyle=colors[max(c.by,c.to)]||cream;g.fillRect(mid,y,x+w-mid,26*u)
  g.fillStyle='#fff';g.fillRect(mid-3,y-8,6,26*u+16)
  label('WCISKAJ ATAK!',W/2,y+66*u,(38+(ticks%8<4?5:0))*u,'#ffd23f')
 }
 function title(s,u){
  const y=H*.36,k=Gear.kinds[s.kind],t=s.twist&&Gear.twists[s.twist]
  {const k=min(1,(1-s.wait/(s.round===1?170:110))*7+.1);Look.band(g,W/2-W*.5*k,y-76*u,W*k,(t?212:150)*u)}
  const near=s.mode==='coop'||s.mode==='lab'?[]:s.roster.filter(r=>r.wins===s.goal-1)
  if(near.length)label(near.length>1?'DECYDUJĄCA RUNDA':near[0].name.toUpperCase()+': PIŁKA MECZOWA',W/2,y-90*u,26*u,near.length>1?'#ffd23f':colors[near[0].id])
  label((s.kind==='wave'?'FALA '+s.wave:s.mode==='lab'?'TRENING':'RUNDA '+s.round)+' · '+Arenas.maps[s.map].name.toUpperCase(),W/2,y-42*u,17*u,Look.gold)
  label(k[0],W/2,y+18*u,58*u,cream);label(k[1],W/2,y+50*u,18*u,'#d8cfbb')
  if(t){
   const gift=s.gift?' · '+Gear.weapons[s.gift].name:''
   label('Zwrot akcji: '+t[0]+gift,W/2,y+90*u,24*u,Look.gold);label(t[1],W/2,y+114*u,16*u,'#fff')
  }
 }
 function result(s,u){
  if(s.mode==='coop')return label(s.won.length?'FALA ODPARTA!':'KONIEC WALKI',W/2,H*.38,60*u,cream)
  const names=s.won.map(id=>s.roster[id].name).join(' + '),y=max(150*u,H*.27)
  const p=s.won.length===1&&s.kind==='ko'&&s.players.find(q=>q.id===s.won[0]&&!q.dead),k=p?p.hp/p.max:.5,t=k>=.995?'PERFEKCYJNIE!':k<.12?'O WŁOS!':''
  {const k=min(1,(54-s.wait)/8),wd=min(W*.96,(names.length*44+300)*u);Look.band(g,W/2-wd*k*.75,y-52*u,wd*k*1.5,(t?142:104)*u)}
  label(s.won.length?names:'Remis',W/2,y,58*u,s.won.length?colors[s.won[0]]:cream)
  if(s.won.length)label(s.won.length>1?'wygrywają rundę':'wygrywa rundę',W/2,y+34*u,19*u,'#d8cfbb')
  if(t)label(t,W/2,y+72*u,30*u,'#ffd23f')
 }
  // Is a fighter under the buttons right now?
 const covered=(s,box)=>s.players.some(p=>{if(p.dead||p.hide||p.npc)return false;const x=W/2+(p.x-cam.x)*cam.z,y=H/2+(p.y-p.h/2-cam.y)*cam.z,r=30*cam.z;return x+r>box.left&&x-r<box.right&&y+r*1.4>box.top&&y-r*1.4<box.bottom})
 // What the ground is made of here, for the ear.
 const grounds={hill:'grass',dusk:'grass',grove:'grass',snow:'snow',peak:'snow',forge:'metal',train:'metal',roofs:'stone',town:'stone',fort:'stone',dojo:'wood',pit:'wood',harbor:'wood',space:'stone'}
 const tops={grass:'grass',moss:'grass',sand:'grass',snow:'snow',iron:'metal',wagon:'metal',stone:'stone',quay:'stone',tiles:'stone',ash:'stone'}
 const ground=s=>s.saga?tops[World.look()?.top]||'wood':grounds[painted(Arenas.maps[s.map])?.[0]]||'stone'
 return {ground,covered,setRecord:t=>{record=t},init,reset,consume,update,draw,colors,setBlood:v=>{blood=v},setButtons:v=>{keep=v},setMotion,setSafe:v=>{safe=v},setCalm,isCalm:()=>calm,cam:()=>cam}
})()
