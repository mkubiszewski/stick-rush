// Presentation only. Reads the state and its fx list, never changes them.
const BrawlView=(()=>{
 const {PI,sin,cos,min,max,abs,hypot,atan2,random}=Math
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
  thrown:['oberwał rzutem','złapał. Twarzą.'],grab:['wyrzucony za drzwi'],gust:['odfrunął'],rail:['zdjęty z daleka'],katana:['pokrojony'],hammer:['przybity'],boomer:['wróciło do niego'],
  other:['ma dość','idzie spać','leży i myśli','przegrał z bratem']
 }
 let c,g,W=0,H=0,dpr=1,cam={x:640,y:360,z:.7},shake=0,parts=[],texts=[],rigs=new Map(),drops=[],seen=0,feed=[],flash=0,round=-1,blood=true,calm=false,ticks=0

 function init(canvas){c=canvas;g=c.getContext('2d');calm=matchMedia('(prefers-reduced-motion: reduce)').matches}
 function reset(){parts=[];texts=[];rigs.clear();drops=[];seen=0;feed=[];round=-1}
 const circle=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,max(0,r),0,PI*2);g.fill()}
 const line=(col,w,...p)=>{
  g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath()
  for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.stroke()
 }
 function label(t,x,y,size,col,align='center',edge=ink){
  g.font=`italic 900 ${size}px system-ui`;g.textAlign=align;g.lineJoin='round'
  if(edge){g.strokeStyle=edge;g.lineWidth=max(3,size*.17);g.strokeText(t,x,y)}
  g.fillStyle=col;g.fillText(t,x,y)
 }
 const colorOf=p=>p.id<4?colors[p.id]:p.boss?'#ff3d6e':'#9aa58f'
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
 function say(t,x,y,size,col,life=46){texts.push({t,x,y,size,col,life,max:life})}
 const handlers={
  hit(s,e){
   const red=blood?'#c4102f':'#ffe08a',big=e.big
   spark(e.x,e.y,big?18:7,red,big?9:5)
   spark(e.x,e.y,4,cream,big?11:7,{g:0,life:9})
   if(big)ring(e.x,e.y,46,cream,11)
   if(e.n>=3)say('−'+e.n,e.x+random()*30-15,e.y-46,big?30:20,e.k==='head'?'#ffe14d':cream)
   if(e.k==='head')say('W ŁEB!',e.x,e.y-78,22,'#ffe14d')
   if(e.c>=2){texts=texts.filter(q=>q.by!==e.b);say(e.c+' × KOMBO',e.x,e.y-112,17+min(17,e.c*2.4),e.b<4?colors[e.b]||cream:cream,46);texts.at(-1).by=e.b}
   shake=max(shake,big?9:3)
  },
  ko(s,e){
   const rig=rigs.get(e.a)
   if(rig){rig.dead=1;rig.p.forEach(q=>{q.vx=e.vx*1.15+(random()-.5)*7;q.vy=e.vy-3+(random()-.5)*7});drops.push(rig);rigs.delete(e.a)}
   if(drops.length>9)drops.shift()
   spark(e.x,e.y,38,blood?'#c4102f':'#ffd23f',13)
   ring(e.x,e.y,150,cream,22)
   shake=max(shake,17);flash=5
   const list=deaths[e.k]||deaths.other
   feed.unshift({t:nameOf(s,e.a)+' '+list[e.id%list.length],col:e.a<4?colors[e.a]:'#c3cbb8',life:230})
   feed.length=min(feed.length,3)
  },
  boom(s,e){
   ring(e.x,e.y,e.r,'#ffd27a',18);circleBurst(e.x,e.y,e.r)
   shake=max(shake,e.r>100?17:6)
  },
  finish(s,e){say('FINISZER!',e.x,e.y-110,52,colors[e.a]||cream,64);ring(e.x,e.y,170,colors[e.a]||cream,24);flash=6;shake=20},
  parry(s,e){say('PARADA',e.x,e.y-54,26,'#8ff4ff');ring(e.x,e.y,54,'#8ff4ff',13);spark(e.x,e.y,12,'#d9fcff',9,{g:0})},
  block(s,e){spark(e.x,e.y,5,'#d9fcff',5)},
  crush(s,e){say('PRZEŁAMANY',e.x,e.y-60,25,'#ff8f6b')},
  freeze(s,e){say('ZAMROŻONY',e.x,e.y-60,25,'#aef1ff');spark(e.x,e.y,16,'#aef1ff',6)},
  revive(s,e){ring(e.x,e.y,90,'#fff7a8',24);spark(e.x,e.y,20,'#fff7a8',7,{g:-.05})},
  pick(s,e){say(Gear.weapons[e.k].name,e.x,e.y-16,20,cream,50)},
  empty(s,e){say('PUSTO',e.x,e.y-40,18,'#d5c6cf')},
  jump(s,e){dust(e.x,e.y,5)},land(s,e){dust(e.x,e.y,4)},spring(s,e){dust(e.x,e.y,9);ring(e.x,e.y,40,'#a6ff9c',12)},
  dash(s,e){spark(e.x,e.y,7,colors[e.a]||cream,4,{g:0,life:14})},
  slam(s,e){dust(e.x,e.y,18);ring(e.x,e.y,105,cream,14);shake=max(shake,11)},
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
  go(){say('DO BOJU!',640,330,74,cream,40)},
  taunt(s,e){}
 }
 function dust(x,y,n){spark(x,y,n,'#e8d6c077',3,{g:-.02,life:17})}
 function circleBurst(x,y,r){
  for(let i=0;i<r/7;i++){
   const a=random()*PI*2,d=random()*r*.7
   parts.push({x:x+cos(a)*d*.4,y:y+sin(a)*d*.4,vx:cos(a)*r/34,vy:sin(a)*r/34-1,r:9+random()*r/7,col:['#ff7a2e','#ffc14d','#4a3340','#fff0b0'][i%4],life:14+random()*18,g:-.03,puff:1})
  }
 }
 function consume(s,onEvent){
  for(const e of s.fx)if(e.id>seen){seen=e.id;handlers[e.t]?.(s,e);onEvent?.(e,s)}
 }

 // ---- Elastic body: every joint is a point pulled towards a pose, so hits bend it.
 // 0 head 1 neck 2 hip 3 elbowA 4 handA 5 elbowB 6 handB 7 kneeA 8 footA 9 kneeB 10 footB
 const bones=[[0,1,15],[1,2,27],[1,3,15],[3,4,15],[1,5,15],[5,6,15],[2,7,17],[7,8,18],[2,9,17],[9,10,18]]
 function rigFor(p){
  let r=rigs.get(p.id)
  if(r)return r
  const pose=stance(p,0,{phase:0,recoil:0})
  r={id:p.id,col:colorOf(p),k:p.h/66,phase:0,recoil:0,whoosh:0,scarf:Array.from({length:7},()=>({x:p.x,y:p.y-50})),p:pose.map(([x,y])=>({x,y,vx:0,vy:0}))}
  rigs.set(p.id,r)
  return r
 }
 function stance(p,t,r){
  const k=p.h/66,f=p.f,a=p.act,m=a&&Gear.moves[a.k],q=a?a.age:0
  const run=p.ground>=0&&abs(p.vx)>.7,air=p.ground<0&&!p.wall
  const lean=run?p.vx*1.1:air?p.vx*.7:0,bob=run?abs(sin(r.phase))*3:sin(t/22+p.id)*1.4,duck=p.guard?7:0
  const hip=[0,-34+bob*.6+duck],neck=[lean,-61+bob+duck*1.4],head=[lean*1.25+f*1.5,-76+bob+duck*1.5]
  const s1=sin(r.phase),s2=sin(r.phase+PI)
  let feet=run?[[s1*19,-max(0,cos(r.phase))*13],[s2*19,-max(0,cos(r.phase+PI))*13]]:air?[[-11-p.vx*.8,-9-max(0,-p.vy)*.6],[10-p.vx*.6,-17+min(8,p.vy)*.6]]:[[-10,0],[11,0]]
  if(p.wall)feet=[[p.wall*11,-20],[p.wall*10,-3]]
  const aim=p.aim,ax=cos(aim),ay=sin(aim)
  let front=[neck[0]+f*17,neck[1]+15-bob],back=[neck[0]-f*3,neck[1]+22]
  if(run&&!p.gun){front=[neck[0]+s2*17,neck[1]+18];back=[neck[0]+s1*17,neck[1]+18]}
  if(p.gun){front=[neck[0]+ax*(25-r.recoil),neck[1]+6+ay*(25-r.recoil)];back=[neck[0]+ax*13,neck[1]+11+ay*13]}
  if(p.guard){front=[neck[0]+f*16,neck[1]-9];back=[neck[0]+f*19,neck[1]+5]}
  if(m){
   const go=q<m[0]?-q/m[0]*.7:max(0,1-max(0,q-m[1])/(m[2]-m[1]))
   const reach=(m[3]*.62)*go
   if(a.k==='launch'){front=[neck[0]+f*(12+16*go),neck[1]+26-58*go];neck[0]+=f*6}
   else if(a.k==='sweep'){feet[1]=[f*(12+40*go),-3];hip[1]+=11;neck[0]-=f*13;neck[1]+=12;head[0]-=f*15;head[1]+=13}
   else if(a.k==='slam'){feet=[[-5,-2],[7,1]];hip[1]-=3;front=[f*13,neck[1]-22];back=[-f*13,neck[1]-20]}
   else if(a.k==='jab3'){feet[1]=[f*(10+44*go),-36+ay*20];neck[0]-=f*9*go;head[0]-=f*10*go}
   else if(a.k==='air'){feet[1]=[ax*46*go+f*5,-34+ay*40*go];feet[0]=[-f*8,-18]}
   else if(m[3]){
    const swing=a.k==='katana'||a.k==='hammer'?a.ang+f*(q<m[0]?-1.9*q/m[0]:-1.9+3.2*min(1,(q-m[0])/(m[1]-m[0]+2))):a.ang
    const len=a.k==='katana'||a.k==='hammer'?27:max(8,reach+6)
    const hand=[neck[0]+cos(swing)*len,neck[1]+7+sin(swing)*len]
    if(a.k==='jab2')back=hand
    else front=hand
    neck[0]+=f*6*go
   }
  }
  if(p.dash){feet=[[-f*26,-13],[-f*20,-5]];neck[0]+=f*12;head[0]+=f*17}
  const mid=(u,v,n)=>[(u[0]+v[0])/2+n*f,(u[1]+v[1])/2+4]
  const pts=[head,neck,hip,mid(neck,front,-3),front,mid(neck,back,-5),back,mid(hip,feet[0],5),feet[0],mid(hip,feet[1],6),feet[1]]
  return pts.map(([x,y])=>[p.x+x*k,p.y+y*k])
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
   const u=r.p[a],v=r.p[b],dx=v.x-u.x,dy=v.y-u.y,d=hypot(dx,dy)||1,m=l*r.k*(pose?1.25:1)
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
 function trail(r){
  const n=r.p[1]
  r.scarf[0].x=n.x;r.scarf[0].y=n.y
  for(let i=1;i<r.scarf.length;i++){
   const q=r.scarf[i],o=r.scarf[i-1]
   q.y+=1.4;q.x+=sin(ticks/9+i)*.5
   const dx=q.x-o.x,dy=q.y-o.y,d=hypot(dx,dy)||1,l=8*r.k
   if(d>l){q.x=o.x+dx/d*l;q.y=o.y+dy/d*l}
  }
 }
 function paintRig(r,p,s){
  const q=r.p.map(a=>[a.x,a.y]),k=r.k,hurt=p&&p.stun>8&&ticks%6<3,ice=p?.frozen
  const body=ice?'#9fe9ff':hurt?'#fff5df':ink
  if(p?.inv>6){g.globalAlpha=.55+.35*sin(ticks/2)}
  const limb=(w,...n)=>line(body,w*k,...n.flatMap(i=>q[i]))
  const halo=(w,...n)=>line(r.col,(w+4.5)*k,...n.flatMap(i=>q[i]))
  for(const f of [halo,limb]){f(7,2,7,8);f(7,1,5,6);f(9.5,1,2);f(7,2,9,10);f(7,1,3,4)}
  circle(q[0][0],q[0][1],14.5*k,r.col);circle(q[0][0],q[0][1],12*k,body)
  const f=p?p.f:1
  if(r.dead){line(cream,2*k,q[0][0]-5*k,q[0][1]-4*k,q[0][0]+4*k,q[0][1]+4*k);line(cream,2*k,q[0][0]+4*k,q[0][1]-4*k,q[0][0]-5*k,q[0][1]+4*k)}
  else{line(r.col,5*k,q[0][0]-10*k*f,q[0][1]-3*k,q[0][0]+11*k*f,q[0][1]-3*k);circle(q[0][0]+7*k*f,q[0][1]-3*k,2.4*k,'#fff')}
  g.strokeStyle=r.col;g.lineCap='round'
  r.scarf.forEach((a,i)=>{if(i)line(r.col,(8-i)*k,r.scarf[i-1].x,r.scarf[i-1].y,a.x,a.y)})
  if(p?.gun)paintGun(p.gun.k,r.p[4].x,r.p[4].y,p.act?atan2(r.p[4].y-r.p[1].y,r.p[4].x-r.p[1].x):p.aim,k)
  g.globalAlpha=1
  if(p)overlays(p,r,s)
 }
 function overlays(p,r,s){
  if(p.guard){
   const a=p.f>0?0:PI
   g.strokeStyle=p.guard<=10?'#e2fdff':'#7bdcf7';g.lineWidth=p.guard<=10?7:4
   g.beginPath();g.arc(p.x,p.y-p.h*.55,42*r.k,a-1.15*min(1,p.stam/60),a+1.15*min(1,p.stam/60));g.stroke()
  }
  const m=p.act&&Gear.moves[p.act.k]
  if(m&&m[3]&&p.act.age>=m[0]&&p.act.age<=m[1]+3){
   const up=p.act.k==='launch',ang=up?(p.f>0?-1:PI+1):p.act.k==='sweep'?(p.f>0?.35:PI-.35):p.act.ang
   g.globalAlpha=.75;g.strokeStyle=cream;g.lineWidth=(p.gun?12:7)*r.k
   g.beginPath();g.arc(p.x,p.y-p.h*.6,m[3]*.85*p.st.reach,ang-.75,ang+.75);g.stroke();g.globalAlpha=1
  }
  if(p.act?.k==='slam'&&p.vy>8)for(let i=-1;i<2;i++)line(r.col,5,p.x+i*13,p.y-50,p.x+i*13,p.y-125-i*i*14)
  if((p.dash||p.chase>=0)&&!calm)for(let i=1;i<5;i++)line(r.col+'88',6,p.x-p.vx*i*.7,p.y-18-i*9,p.x-p.vx*(i*.7+1.6),p.y-18-i*9-p.vy*1.6)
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
  else if(k==='katana'){line(ink,9,2,0,64,-6);line('#eef6ff',5,10,0,63,-6);line('#c4102f',7,-8,0,6,0)}
  else if(k==='hammer'){line(ink,10,-10,0,42,0);line('#a5653a',6,-10,0,42,0);bar('#aeb6c4',35,-17,22,34)}
  g.restore()
 }

 // ---- World
 function backdrop(s,map){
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
 function paintSolid(q,s,map){
  const edge=themes[map.theme][3],dark=themes[map.theme][2]
  let {x,y,w,h,t}=q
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
  g.fillStyle='#ff5a1f';g.beginPath();g.moveTo(x,y+h)
  for(let i=0;i<=w;i+=26)g.lineTo(x+i,y+sin(i/43+ticks/17)*5)
  g.lineTo(x+w,y+h);g.fill()
  g.strokeStyle='#ffe07a';g.lineWidth=5;g.beginPath()
  for(let i=0;i<=w;i+=26)g.lineTo(x+i,y+sin(i/43+ticks/17)*5)
  g.stroke()
  if(!calm&&ticks%7===0)parts.push({x:x+random()*w,y,vx:0,vy:-2-random()*3,r:4,col:'#ffd04a',life:32,g:.06})
 }
 function paintSaw(w){
  g.save();g.translate(w.x,w.y);g.rotate(ticks/6)
  g.fillStyle=ink;g.beginPath()
  for(let i=0;i<24;i++){const r=w.r+(i%2?7:-2);g.lineTo(cos(i*PI/12)*r,sin(i*PI/12)*r)}
  g.fill();circle(0,0,w.r-5,'#c8cedb');circle(0,0,w.r*.3,'#c4102f');g.restore()
 }
 function paintShot(q){
  const a=atan2(q.vy,q.vx),col=colors[q.owner]||cream
  if(q.k==='hole'){
   if(!q.open)return circle(q.x,q.y,10,'#b48cff')
   const r=26+sin(ticks/3)*4
   for(let i=0;i<4;i++){g.strokeStyle=['#b48cff','#7d5be0','#e6d8ff','#43dcf0'][i];g.lineWidth=4;g.beginPath();g.ellipse(q.x,q.y,r+20+i*19,(r+20+i*19)*.45,ticks/9+i*.8,0,PI*1.4);g.stroke()}
   return circle(q.x,q.y,r,'#06030d')
  }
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
  if(p.hp>=p.max&&!p.gun&&s.time>150)return
  const w=p.boss?100:50,x=p.x-w/2,y=p.y-p.h-34
  g.fillStyle=ink+'cc';g.fillRect(x-2,y-2,w+4,9)
  g.fillStyle=p.hp/p.max<.3?'#ff3b4e':colorOf(p);g.fillRect(x,y,max(0,p.hp/p.max)*w,5)
  if(p.gun&&p.gun.n<900&&p.id<4){const n=p.gun.n;for(let i=0;i<min(n,12);i++)g.fillRect(x+i*4.2,y+9,3,4)}
  if(p.id<4&&(s.time<150||s.roster.length>2))label(p.id===me?'TY':s.roster[p.id].name,p.x,y-9,15,colorOf(p))
 }

 // ---- Camera and frame
 function follow(s,snap){
  const pts=s.players.filter(p=>!p.dead).map(p=>[p.x,p.y-40])
  if(s.ball)pts.push([s.ball.x,s.ball.y])
  if(s.crown)pts.push([s.crown.x,s.crown.y])
  if(!pts.length)pts.push([640,360])
  const xs=pts.map(p=>max(0,min(1280,p[0]))),ys=pts.map(p=>max(40,min(700,p[1])))
  const l=min(...xs)-210,r=max(...xs)+210,t=min(...ys)-170,b=max(...ys)+150
  const wide=s.phase==='intro',z=wide?min(W/1300,H/740):max(min(W/1300,H/740),min(1.35*H/720,W/(r-l),H/(b-t)))
  let x=wide?640:(l+r)/2,y=wide?355:(t+b)/2
  const hw=W/z/2,hh=H/z/2
  x=hw>=650?640:max(hw-10,min(1290-hw,x));y=hh>=370?355:max(hh-20,min(745-hh,y))
  const k=snap?1:.075
  cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;cam.z+=(z-cam.z)*k
 }
 function resize(){
  const d=min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight
  if(w===W&&h===H&&d===dpr)return
  W=w;H=h;dpr=d;c.width=w*d;c.height=h*d
  cam.z=0
 }
 function update(s){
  resize();ticks++
  if(round!==s.round){round=s.round;rigs.clear();drops=[];parts=[];texts=[];cam.z=0}
  const world=Brawl.solids(s)
  if(!s.freeze||s.phase!=='fight'){
   const slow=s.phase==='outro'&&s.wait>62&&ticks%3
   for(const p of s.players){
    if(p.dead)continue
    const r=rigFor(p)
    if(p.ground>=0)r.phase+=p.vx*.041
    if(r.recoil)r.recoil--
    if(hypot(r.p[2].x-p.x,r.p[2].y-p.y)>210){rigs.delete(p.id);continue}
    bend(r,stance(p,ticks,r),p.stun>4?.2:.62,world);trail(r)
   }
   if(!slow)for(const r of drops){bend(r,null,0,world);trail(r)}
   for(const q of parts){q.life-=slow?.35:1;const k=slow?.35:1;q.x+=q.vx*k;q.y+=q.vy*k;q.vy+=(q.g||0)*k;q.vx*=.97}
   parts=parts.filter(q=>q.life>0)
  }
  for(const q of texts){q.life--;q.y-=.8}
  texts=texts.filter(q=>q.life>0)
  for(const q of feed)q.life--
  feed=feed.filter(q=>q.life>0)
  shake*=.86;if(flash)flash--
  follow(s,!cam.z)
 }
 function paintParts(){
  for(const q of parts){
   if(q.ring){g.globalAlpha=q.life/q.max;g.strokeStyle=q.col;g.lineWidth=2+7*q.life/q.max;g.beginPath();g.arc(q.x,q.y,q.ring*(1-.8*q.life/q.max),0,PI*2);g.stroke();continue}
   g.globalAlpha=min(1,q.life/10)
   if(q.sq){g.fillStyle=q.col;g.fillRect(q.x-5,q.y-5,10,10)}
   else circle(q.x,q.y,q.puff?q.r*min(1,q.life/14):q.r,q.col)
  }
  g.globalAlpha=1
 }
 function draw(s,me,quiet){
  resize()
  if(!cam.z)follow(s,true)
  const map=Arenas.maps[s.map]
  g.setTransform(dpr,0,0,dpr,0,0)
  if(s.twist==='flip'){g.translate(0,H);g.scale(1,-1)}
  backdrop(s,map)
  const k=calm?0:shake,sx=(random()-.5)*k,sy=(random()-.5)*k
  g.translate(W/2+sx,H/2+sy);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y)
  const flipped=s.twist==='flip'
  for(const q of Brawl.solids(s))paintSolid(q,s,map)
  for(const w of Brawl.saws(s))paintSaw(w)
  for(const it of s.items)paintItem(it)
  for(const r of drops)paintRig(r,null,s)
  for(const p of s.players)if(!p.dead)paintRig(rigFor(p),p,s)
  paintSpecial(s)
  for(const q of s.shots)paintShot(q)
  paintParts()
  if(s.flood)lavaPool(-300,Brawl.lava(s),1900,900)
  if(s.twist==='dark')darkness(s)
  for(const p of s.players)if(!p.dead)upright(flipped,p.x,p.y-p.h-34,()=>headBar(p,s,me))
  for(const q of texts)upright(flipped,q.x,q.y,()=>{
   g.globalAlpha=min(1,q.life/12)
   label(q.t,q.x,q.y,q.size*(1+max(0,q.life-q.max+7)*.07),q.col);g.globalAlpha=1
  })
  g.setTransform(dpr,0,0,dpr,0,0)
  if(flash&&!calm){g.globalAlpha=flash*.06;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}
  if(!quiet)hud(s,me)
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
 function hud(s,me){
  const u=max(.62,min(1.15,min(W/1000,H/560))),n=s.roster.length,w=min(210*u,(W-120*u)/n)
  s.roster.forEach((r,i)=>{
   const p=s.players.find(q=>q.id===r.id),left=i<n/2,x=left?14+i*w:W-14-(n-i)*w,y=12
   g.fillStyle=ink+'b8';g.fillRect(x,y,w-8,43*u);g.fillStyle=colors[i];g.fillRect(x,y,5,43*u)
   g.save();g.beginPath();g.rect(x,y,w-10,43*u);g.clip()
   label((i===me?'▸ ':'')+r.name,x+12,y+16*u,13*u,colors[i],'left',null)
   const pips=s.mode==='coop'?'':'●'.repeat(min(r.wins,s.goal))+'○'.repeat(max(0,s.goal-r.wins))
   label(pips,x+w-16,y+16*u,(s.goal>5?7:10)*u,cream,'right',null)
   g.fillStyle='#ffffff22';g.fillRect(x+12,y+22*u,w-28,5*u)
   g.fillStyle=colors[i];g.fillRect(x+12,y+22*u,(w-28)*(p&&!p.dead?max(0,p.hp/p.max):0),5*u)
   g.font=`${11*u}px system-ui`;g.textAlign='left';g.fillStyle='#fff';g.fillText(r.cards.slice(-9).map(q=>Gear.cards[q].icon).join(''),x+11,y+39*u)
   g.restore()
  })
  const info=status(s)
  label(info,W/2,30*u+(n>2&&W<760?48*u:0),19*u,s.flood?'#ffb45e':cream)
  feed.forEach((q,i)=>{g.globalAlpha=min(1,q.life/30);label(q.t,W/2,(62+i*23+(n>2&&W<760?48:0))*u,16*u,q.col);g.globalAlpha=1})
  if(s.phase==='intro')title(s,u)
  if(s.phase==='outro'&&s.wait<96)result(s,u)
 }
 function status(s){
  if(s.ball)return s.ball.score.join(' : ')+'   '+max(0,Math.ceil((4500-s.time)/60))
  if(s.crown)return s.roster.map(r=>((s.crown.time[r.id]||0)/60).toFixed(1)).join('  /  ')+'   do 10'
  if(s.kind==='wave')return 'FALA '+s.wave+'  ·  zostało '+(s.reserve+s.players.filter(p=>p.team&&!p.dead).length)
  if(s.flood)return 'LAWA ROŚNIE!'
  return s.twist?Gear.twists[s.twist][0].toUpperCase():''
 }
 function title(s,u){
  const y=H*.36,k=Gear.kinds[s.kind],t=s.twist&&Gear.twists[s.twist]
  g.fillStyle=ink+'99';g.fillRect(0,y-74*u,W,(t?205:150)*u)
  label((s.kind==='wave'?'FALA '+s.wave:'RUNDA '+s.round)+' · '+Arenas.maps[s.map].name.toUpperCase(),W/2,y-40*u,21*u,'#ffd691')
  label(k[0].toUpperCase(),W/2,y+15*u,52*u,cream);label(k[1],W/2,y+50*u,19*u,'#fff')
  if(t){
   const gift=s.gift?' · '+Gear.weapons[s.gift].name:''
   label('ZWROT AKCJI: '+t[0]+gift,W/2,y+88*u,24*u,'#ffd23f');label(t[1],W/2,y+114*u,16*u,'#fff')
  }
 }
 function result(s,u){
  if(s.mode==='coop')return label(s.won.length?'FALA ODPARTA!':'KONIEC WALKI',W/2,H*.38,60*u,cream)
  const names=s.won.map(id=>s.roster[id].name).join(' + ')
  label(s.won.length?names.toUpperCase():'REMIS!',W/2,H*.36,64*u,s.won.length?colors[s.won[0]]:cream)
  if(s.won.length)label(s.won.length>1?'wygrywają rundę':'wygrywa rundę',W/2,H*.36+38*u,25*u,cream)
 }
 return {init,reset,consume,update,draw,colors,setBlood:v=>{blood=v},cam:()=>cam}
})()
