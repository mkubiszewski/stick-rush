// Pictures of the open world: skies, near scenery, people, hazards, markers and its own HUD.
const SagaView=(()=>{
 const {sin,cos,PI,min,max,abs,floor}=Math
 const ink='#170f21',cream='#fff0c4'
 let g,W,H,t,cam,kit,calm=false,placed='',card=null
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()}
 const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,max(0,r),0,PI*2);g.fill()}
 const glow=(x,y,r,c,a=.25)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1}
 const hash=n=>{const v=sin(n*127.1)*43758.5453;return v-floor(v)}
 const skies={hill:['#5a7fb0','#ffc98f'],town:['#3b3f7a','#f2a07a'],pit:['#1a1016','#3a1d22'],dojo:['#1c1030','#c8441f'],roofs:['#0c1230','#3e3a78'],train:['#0a1030','#4a5a94'],forge:['#1c0a12','#8f2c12'],snow:['#6f93bd','#e9f1fa'],fort:['#160c22','#7a2338'],peak:['#0a0818','#5a3a7a'],grove:['#1d4a4a','#d6e8a0'],harbor:['#26384f','#c9b8a8']}

 // ---- Far layers in screen space. Each strip repeats and slides slower than the ground.
 function strip(depth,step,draw){
  const u=H/720,shift=-cam.x*depth*u,from=floor(-shift/(step*u))-1
  for(let i=from;i*step*u+shift<W+step*u;i++){g.save();g.translate(i*step*u+shift,H-(cam.y-355)*depth*u);g.scale(u,u);draw(i);g.restore()}
 }
 function backdrop(ctx,w,h,c,s,ticks,tools){
  g=ctx;W=w;H=h;cam=c;t=ticks;kit=tools
  const k=Arenas.maps[s.map].sky,w0=s.world,night=Saga.dark(w0)&&['hill','town','snow','grove','harbor'].includes(k)
  const [a,b]=night?['#0b1030','#40467a']:skies[k],q=g.createLinearGradient(0,0,0,H)
  q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)
  if(night||['roofs','train','peak','fort'].includes(k))for(let i=0;i<60;i++)disc(hash(i)*W,hash(i+90)*H*.6,1+hash(i+40)*1.2,'#ffffff'+(calm||sin(t/30+i)>-.3?'aa':'44'))
  far[k](night)
 }
 const hills=(depth,step,c,h)=>strip(depth,step,i=>{g.fillStyle=c;g.beginPath();g.moveTo(-60,40);g.quadraticCurveTo(step/2,-h*(1.2+hash(i)*.9),step+60,40);g.lineTo(step+60,400);g.lineTo(-60,400);g.fill()})
 const peaks=(depth,step,c,h,cap)=>strip(depth,step,i=>{const y=-h*(.8+hash(i+7)*.7);poly(c,-90,60,step*.5,y,step+90,60);if(cap)poly(cap,step*.5-46,y+58,step*.5,y,step*.5+46,y+58,step*.5+18,y+44,step*.5,y+66,step*.5-20,y+42)})
 const houses=(depth,step,c,h,lit)=>strip(depth,step,i=>{
  const y=-h*(.6+hash(i*3)*.9);rect(c,0,y,step*.86,600);poly(c,-12,y,step*.43,y-46,step*.86+12,y)
  if(lit)for(let j=0;j<8;j++)if(hash(i*9+j)>.45)rect(lit,14+j%2*step*.42,y+24+(j>>1)*52,22,26)
 })
 const moon=(x,y,r,c)=>{glow(W*x,H*y,H*r*3,c,.35);disc(W*x,H*y,H*r,c)}
 const far={
  hill(n){moon(.72,.24,n?.07:.09,n?'#e8ecff':'#fff3c0');peaks(.06,420,n?'#2a3260':'#8aa0c4',360);hills(.14,520,n?'#1e2850':'#7d9a8a',210);hills(.26,420,n?'#18203f':'#557a63',120)},
  town(n){moon(.24,.22,.08,n?'#e8ecff':'#ffd9a0');peaks(.05,420,n?'#232a56':'#6a5a90',330);houses(.14,170,n?'#1b1f45':'#54457a',260,'#ffd27a');houses(.3,230,n?'#141636':'#3d3160',150,'#ffb45e')},
  pit(){for(let i=0;i<5;i++)poly('#ffe9b010',W*(.1+i*.2),0,W*(.16+i*.2),0,W*(.3+i*.2),H,W*(-.04+i*.2),H);strip(.4,46,i=>{const y=-150+sin(t/9+i*2)*6;disc(20,y,20,'#2c1a22');rect('#2c1a22',-6,y+14,52,200)})},
  dojo(){moon(.8,.2,.07,'#ff9a5a');peaks(.07,420,'#3a1a38',330);strip(.2,330,i=>{rect('#26101f',30,-250,270,500);poly('#1b0b18',-10,-240,165,-340,340,-240);for(let j=0;j<3;j++){const f=30+20*sin(t/7+i+j*2);poly('#ff7a2e',70+j*75,-120,95+j*75,-170-f*1.6,120+j*75,-120);poly('#ffd04a',82+j*75,-120,95+j*75,-145-f,108+j*75,-120)}})},
  roofs(){moon(.7,.22,.08,'#cfd8ff');houses(.08,150,'#171c44',420,'#43dcf055');houses(.2,210,'#11143a',270,'#ffd27a99');rain(90,'#a9c8ff55');flashSky()},
  train(){moon(.6,.2,.09,'#e8ecff');const old=cam.x;cam={...cam,x:cam.x+t*14};peaks(.05,420,'#1f2a56',340,'#8fa0d0');cam.x=old+t*30;hills(.2,420,'#141b3e',150);cam.x=old+t*40;strip(.8,520,()=>{rect('#0a0d24',0,-420,14,700);rect('#0a0d24',-46,-400,106,10)});cam={...cam,x:old}},
  forge(){glow(W*.5,H*1.05,H,'#ff6a24',.6);strip(.12,300,i=>{rect('#2a0f18',60,-330-hash(i)*160,70,700);rect('#34131d',150,-200,130,500);glow(95,-350-hash(i)*160,90,'#ff7a2e',.5)});strip(.28,360,i=>{rect('#1e0a12',0,-150,300,500);rect('#ff8a34',40,-90,70,60);rect('#ffc14d',52,-78,46,48);g.save();g.translate(230,-190);g.rotate(t/90*(i%2?1:-1));for(let j=0;j<10;j++){g.rotate(PI/5);rect('#1e0a12',66,-12,24,24)}disc(0,0,70,'#1e0a12');g.restore()})},
  snow(n){moon(.3,.2,.07,'#ffffff');peaks(.05,460,n?'#33406e':'#9db6d4',440,'#ffffff');peaks(.14,380,n?'#27335c':'#7d9cc0',280,'#f4f9ff');strip(.3,130,i=>{const h=110+hash(i)*100;for(let j=0;j<3;j++)poly(n?'#1c2849':'#4f6f8f',20,-h+j*45,65,-h-60+j*45,110,-h+j*45);rect('#3b4a66',60,-60,10,300)});snowfall()},
  fort(){moon(.5,.2,.12,'#ff8a7a');peaks(.06,420,'#2a1230',360);strip(.16,420,i=>{rect('#1f0d24',0,-300,360,700);for(let j=0;j<6;j++)rect('#1f0d24',j*62,-330,36,40);rect('#1f0d24',130,-460,100,300);poly('#160818',110,-450,180,-560,250,-450);rect('#ff9b5a',168,-420,24,40);line2(300,-330)})},
  grove(n){
   moon(.66,.26,.1,n?'#e8ecff':'#fdf3b8');hills(.06,520,n?'#1a3350':'#7fb08a',260)
   for(const [depth,step,c,k] of [[.12,90,n?'#14304a':'#5f9a78',.6],[.24,120,n?'#0f2438':'#3f7a62',1]])strip(depth,step,i=>{const x=hash(i)*step*.6,b=9*k+hash(i+3)*7*k,sway=calm?0:sin(t/70+i)*8;poly(c,x,300,x+sway,-560,x+b+sway,-560,x+b,300);for(let j=0;j<4;j++)poly(c,x+sway*.6,-430+j*110,x+54*k+sway,-470+j*110,x+8,-418+j*110)})
   for(let i=0;i<4;i++){g.globalAlpha=.13;rect('#f4ffe8',0,H*(.52+i*.1)+sin(t/90+i)*8,W,H*.05);g.globalAlpha=1}
   for(let i=0;i<18;i++){const x=((hash(i)*W+sin(t/40+i)*40-cam.x*.3-t*.5)%W+W)%W;g.save();g.translate(x,(hash(i+9)*H+t*(.5+hash(i)*.7))%H);g.rotate(t/30+i);rect('#dff0a0cc',-5,-2,10,4);g.restore()}
  },
  harbor(n){
   moon(.3,.22,.08,n?'#e8ecff':'#ffe6c0');peaks(.04,460,n?'#1b2846':'#8a93a8',220);rect(n?'#142036':'#4d6478',0,H*.6,W,H*.4)
   for(let i=0;i<26;i++){g.globalAlpha=.25;rect('#e6f2ff',(hash(i)*W*1.2+sin(t/60+i)*20-cam.x*.06)%W,H*(.62+hash(i+5)*.3),40+hash(i+2)*60,2);g.globalAlpha=1}
   strip(.12,760,i=>{const y=calm?0:sin(t/70+i*2)*6;poly(n?'#0f1829':'#33424f',40,-40+y,420,-40+y,380,40+y,90,40+y);rect(n?'#0f1829':'#33424f',150,-330+y,8,300);rect(n?'#0f1829':'#33424f',290,-270+y,8,240);poly(n?'#22304c':'#b9a894',160,-320+y,262,-200+y,160,-90+y);rect('#ffd27a',340,-70+y,14,12)})
   {const x=W*.86-cam.x*.02,y=H*.6;poly(n?'#1a2440':'#5d5a66',x-16,y,x-9,y-H*.3,x+9,y-H*.3,x+16,y);rect('#ffe08a',x-10,y-H*.33,20,H*.03);if(!calm)for(const d of [0,PI]){const a=sin(t/80+d)*W*.5;g.globalAlpha=.12;poly('#ffe9a8',x,y-H*.315,x+a,y-H*.42,x+a,y-H*.2);g.globalAlpha=1}}
   for(let i=0;i<4;i++){g.globalAlpha=.16;rect('#dfe6ee',0,H*(.45+i*.13)+sin(t/100+i*2)*12,W,H*.07);g.globalAlpha=1}
  },
  peak(){moon(.5,.28,.2,'#fff0d0');peaks(.04,420,'#1a1236',260,'#5a4a80');strip(.1,360,i=>{g.globalAlpha=.5;for(let j=0;j<4;j++)disc(60+j*70+sin(t/200+i)*20,30+hash(i+j)*40,80,'#3a2a5e');g.globalAlpha=1});flashSky()}
 }
 function line2(x,y){rect('#160818',x,y-90,6,120);poly('#c4102f',x+6,y-88,x+70+sin(t/14)*6,y-76,x+6,y-50)}
 function flashSky(){if(!calm&&t%430<5)rect('#ffffff22',0,0,W,H)}
 function rain(n,c){g.strokeStyle=c;g.lineWidth=2;g.beginPath();for(let i=0;i<n;i++){const x=(hash(i)*W*1.3+t*3-cam.x*.3)%(W*1.2),y=(hash(i+5)*H+t*17)%H;g.moveTo((x+W*1.2)%(W*1.2),y);g.lineTo((x+W*1.2)%(W*1.2)-5,y+22)}g.stroke()}
 function snowfall(){for(let i=0;i<60;i++){const x=((hash(i)*W+sin(t/50+i)*30-cam.x*.35-t*.8)%W+W)%W;disc(x,(hash(i+9)*H+t*(1+hash(i)*1.4))%H,1.5+hash(i+3)*2.5,'#ffffffcc')}}

 // ---- World layer behind the fighters
 const near={
  hill(l,r){each(l,r,210,i=>{const x=i*210+hash(i)*90;if(hash(i+2)>.4){rect('#3a2a35',x,440,12,160);for(let j=0;j<4;j++)disc(x+6+sin(j*2)*32,430-j*14,36,['#e0703c','#d8553a','#f29a4a','#c9482f'][j])}else fence(x)})},
  town(l,r){each(l,r,430,i=>{
   const x=i*430+20,c=['#4a3558','#3f4664','#5a3d48','#3a4a52'][abs(i)%4];rect(c,x,330,370,270);poly('#241a30',x-22,336,x+30,276,x+340,276,x+392,336)
   rect('#1b1326',x+36,430,86,170);rect(i%3?'#ffd691':'#8fd6e8',x+170,410,80,70);rect('#1b1326',x+207,410,5,70);rect(['#ff5a3c','#ffd23f','#43dcf0'][abs(i)%3],x+150,372,120,20)
   for(let j=0;j<3;j++)lantern(x+300+j*32,345+j%2*8,'#ff9b5a')
  })},
  pit(l,r){for(const y of [470,510,550]){rect('#c4102f',60,y,1280,5)}for(const x of [60,1330])rect(ink,x-10,440,20,160);lantern(700,250,'#ffe08a')},
  dojo(l,r){each(l,r,300,i=>{const x=i*300;rect('#2e1322',x,300,18,300);rect('#2e1322',x-10,296,310,16);if(hash(i)>.35){rect('#5a2430',x+60,340,150,180);for(let j=0;j<3;j++)rect('#2e1322',x+60+j*50,340,5,180)}flame(x+240,600,.8+hash(i+3)*.7);flame(x+110,298,.45)})},
  roofs(l,r){each(l,r,520,i=>{const x=i*520+60;rect('#1a1d42',x,480,70,120);rect('#262a58',x-6,474,82,10);rect('#1a1d42',x+260,420,8,180);rect('#1a1d42',x+230,430,70,5);if(hash(i)>.3){const on=calm||(t+i*31)%170>8;rect(ink,x+330,360,130,54);g.strokeStyle=on?['#ff4fa3','#43dcf0','#ffd23f'][abs(i)%3]:'#4a3458';g.lineWidth=4;g.strokeRect(x+336,366,118,42);g.font='italic 900 24px system-ui';g.textAlign='center';g.fillStyle=g.strokeStyle;g.fillText(['RAMEN','HOTEL','KARAOKE'][abs(i)%3],x+395,396)}})},
  train(l,r){each(l,r,1300,i=>{const x=i*1300+190;for(let j=0;j<4;j++){rect('#20243f',x+j*280,560,90,40);rect('#2e3358',x+j*280-8,552,106,10)}})
   if(r>6600){rect('#1b1a2c',6350,430,460,170);rect('#c4102f',6350,470,460,12);rect('#1b1a2c',6660,330,70,110);for(let i=0;i<6;i++){g.globalAlpha=.5-i*.07;disc(6690-i*60-t*3%60,310-i*18,24+i*12,'#c9cfe0')}g.globalAlpha=1}},
  forge(l,r){each(l,r,380,i=>{const x=i*380;rect('#2c1119',x,240,26,360);rect('#3a1721',x-8,300,42,16);g.strokeStyle='#4a2028';g.lineWidth=16;g.beginPath();g.moveTo(x,360);g.lineTo(x+380,330);g.stroke();if(hash(i)>.5){rect('#ff7a2e',x+130,470,100,130);rect('#ffd04a',x+146,490,68,110);glow(x+180,540,150,'#ff8a34',.35)}else{for(let j=0;j<5;j++)g.strokeRect(x+190,260+j*26,10,18)}})},
  snow(l,r){each(l,r,260,i=>{const x=i*260+hash(i)*70;if(hash(i+4)>.45){const h=150+hash(i)*90;rect('#4a4458',x+44,600-h*.4,12,h*.4);for(let j=0;j<4;j++){poly('#3f6072',x,600-h*.3-j*h*.2,x+50,600-h*.62-j*h*.2,x+100,600-h*.3-j*h*.2);poly('#eef6ff',x+24,600-h*.46-j*h*.2,x+50,600-h*.62-j*h*.2,x+76,600-h*.46-j*h*.2)}}else disc(x+50,604,34,'#b9cadd')})},
  fort(l,r){each(l,r,460,i=>{const x=i*460;rect('#2a1530',x,250,60,350);rect('#351b3c',x-10,240,80,16);poly('#c4102f',x+16,270,x+44,270,x+44,400,x+30,380,x+16,400);disc(x+30,310,9,cream);disc(x+34,308,7,'#c4102f');flame(x+230,560,.6);rect(ink,x+212,560,36,60)})},
  grove(l,r){each(l,r,120,i=>{
   const x=i*120+hash(i)*70,w=11+hash(i+2)*8,sway=calm?0:sin(t/60+i)*5
   poly(hash(i)>.5?'#3d7a4e':'#4f9460',x,600,x+sway,-220,x+w+sway,-220,x+w,600);for(let y=-160;y<600;y+=74)rect('#2a5a3c',x-1+sway*(1-(y+220)/820),y,w+2,4)
   if(hash(i+7)>.6){const y=300+hash(i)*160;poly('#79c267',x+w,y,x+70+sway*2,y-26,x+w,y+12);poly('#5fa858',x,y+30,x-60+sway*2,y+12,x,y+42)}
   if(i>28&&i<40&&i%2===0){rect('#6d4a38',x+36,380,3,34);rect('#a5774f',x+22,412,32,52);for(let j=0;j<3;j++)rect(ink,x+30,420+j*13,16,3)}
  })},
  harbor(l,r){each(l,r,560,i=>{
   const x=i*560+30;rect('#3a4654',x,470,220,130);rect(['#8a4a3a','#4a6a7a','#7a7048'][abs(i)%3],x+4,474,212,122);for(let j=1;j<7;j++)rect('#00000033',x+4+j*30,474,4,122)
   rect('#2c3440',x+330,180,16,420);rect('#2c3440',x+300,176,230,14);g.strokeStyle='#2c3440';g.lineWidth=5;g.beginPath();g.moveTo(x+338,250);g.lineTo(x+430,186);g.moveTo(x+500,186);g.lineTo(x+500+sin(t/60+i)*7,300);g.stroke();rect('#8a6a4a',x+478+sin(t/60+i)*7,300,44,36)
   lantern(x+262,470,'#ffd691');rect('#3a2a30',x+440,556,14,44);rect('#3a2a30',x+500,556,14,44);rect('#c9b38a',x+436,552,82,5)
  })},
  peak(){rect('#241a40',560,250,34,350);rect('#241a40',906,250,34,350);rect('#33265a',500,230,500,30);rect('#33265a',540,290,420,16);poly('#1a1230',480,232,520,206,980,206,1020,232);for(const x of [330,1170]){rect('#33265a',x-16,500,32,100);flame(x,500,.7)}}
 }
 const each=(l,r,step,f)=>{for(let i=floor(l/step)-1;i*step<r;i++)f(i)}
 function fence(x){for(let j=0;j<4;j++)rect('#5a4048',x+j*28,556,8,44);rect('#6b4c50',x-6,566,110,7)}
 function lantern(x,y,c){const d=calm?0:sin(t/50+x)*3;glow(x+d,y+14,46,c,.4);g.fillStyle=c;g.beginPath();g.ellipse(x+d,y+14,10,13,0,0,PI*2);g.fill()}
 function flame(x,y,k){const f=calm?.5:.5+.5*sin(t/5+x);glow(x,y-40*k,110*k,'#ff7a2e',.35);for(const [c,m] of [['#ff5a1f',1],['#ff9a2e',.7],['#ffe07a',.4]])poly(c,x-24*k*m,y,x-14*k*m,y-34*k*m,x+sin(t/8+x)*5,y-(80+22*f)*k*m,x+15*k*m,y-36*k*m,x+24*k*m,y)}
 function behind(s){
  const half=W/cam.z/2+60,l=cam.x-half,r=cam.x+half
  near[Arenas.maps[s.map].sky]?.(l,r)
  for(const q of Saga.usable(s))if(q.x>l-200&&q.x<r+200)thing(s,q,q.y??Saga.floorAt(s,q.x)??600)
  for(const e of Saga.chapter(s).exits)signpost(s,e)
 }
 function signpost(s,e){
  const x=e.x?e.x-150:150,y=Saga.floorAt(s,x)??600,d=e.x?1:-1
  rect('#4a3038',x-4,y-86,8,86);poly('#8a5a44',x-52,y-92,x+52,y-92,x+52+(d>0?20:0),y-76,x+52,y-60,x-52,y-60,x-52-(d<0?20:0),y-76)
  kit.label(SagaData.places[e.to].name,x,y-71,12,cream,'center',null)
 }
 const rung={}
 function thing(s,q,y){
  const x=q.x,w=s.world
  if(q.k==='npc'){const [,c,hat]=SagaStory.people[q.look];return kit.person(x,y,c,hat,s.players[0].x>=x?1:-1,q.look==='miko'?.7:q.look==='kowal'?1.3:q.look==='kat'?1.25:1,q.id)}
  if(q.k==='lamp'){const on=w.lit.includes(w.at);rect('#3a2a35',x-5,y-92,10,92);rect('#3a2a35',x-24,y-4,48,6);if(on)glow(x,y-106,130,'#ffcf6a',.6);rect(ink,x-16,y-126,32,38);rect(on?'#ffd23f':'#6a5a6a',x-11,y-121,22,28);poly(ink,x-24,y-126,x,y-144,x+24,y-126);return}
  if(q.k==='shrine'){glow(x,y-34,90,'#8f9bff',.5);rect('#56607a',x-22,y-14,44,14);rect('#7b86a0',x-14,y-46,28,34);poly('#56607a',x-26,y-46,x,y-66,x+26,y-46);disc(x,y-30,6+sin(t/12)*1.5,'#dfe5ff');return}
  if(q.k==='chest'){glow(x,y-14,60,'#ffd23f',.5);rect(ink,x-24,y-30,48,30);rect('#a8622f',x-21,y-27,42,24);rect('#ffd23f',x-21,y-18,42,4);rect('#ffd23f',x-4,y-20,8,10);return}
  if(q.k==='cat'){const c='#f2a65a';g.fillStyle=c;g.beginPath();g.ellipse(x,y-11,16,11,0,0,PI*2);g.fill();disc(x+14,y-22,9,c);poly(c,x+7,y-27,x+9,y-38,x+15,y-30);poly(c,x+15,y-30,x+21,y-37,x+22,y-26);disc(x+17,y-23,1.8,ink);kit.line(c,5,x-14,y-10,x-26,y-18,x-24+sin(t/12)*5,y-32);return}
  if(q.k==='bell'){const d=t-(rung[q.n]??-99),a=d<70?sin(d/3)*.4*(1-d/70):0;rect('#6d4a38',x-26,y-96,6,96);rect('#6d4a38',x+20,y-96,6,96);rect('#c4102f',x-36,y-102,72,9);g.save();g.translate(x,y-94);g.rotate(a);poly(ink,-15,42,-10,6,10,6,15,42);poly('#d9b36a',-12,39,-8,8,8,8,12,39);disc(0,43,5,'#8a5a44');g.restore();if(d<40){g.globalAlpha=1-d/40;g.strokeStyle='#ffe9a0';g.lineWidth=3;g.beginPath();g.arc(x,y-66,20+d*2,0,PI*2);g.stroke();g.globalAlpha=1}return}
  if(q.k==='stone'){glow(x,y-34,80,'#9fd8b0',.35);poly('#4d5a5e',x-30,y,x-24,y-62,x-4,y-76,x+20,y-66,x+30,y);for(let j=0;j<4;j++)rect('#a8c4b4',x-15,y-54+j*11,24-j*3,3);return}
  if(q.k==='beacon'){rect(ink,x-3,y-60,6,60);rect('#5a6470',x-15,y-78,30,22);disc(x,y-67,6+sin(t/10)*2,'#8a97a5');kit.label('?',x,y-90,18,'#ffd23f');return}
  if(q.k==='board'){rect('#5a3f35',x-44,y-96,8,96);rect('#5a3f35',x+36,y-96,8,96);rect(ink,x-52,y-122,104,68);rect('#a5774f',x-48,y-118,96,60);for(let j=0;j<3;j++){g.save();g.translate(x-32+j*32,y-90);g.rotate((j-1)*.08);rect('#fff0c4',-12,-18,24,36);rect('#c4102f',-3,-20,6,5);rect('#8a7a6a',-8,-6,16,2);rect('#8a7a6a',-8,0,16,2);g.restore()}kit.label('ZLECENIA',x,y-128,15,w.job?'#8dff9a':'#ffd23f');return}
  if(q.look==='gate'){for(const d of [-34,28])rect('#c4102f',x+d,y-120,7,120);rect('#8f1026',x-52,y-128,104,9);rect('#c4102f',x-42,y-106,84,6);glow(x,y-50,70,'#9fd8b0',.4);kit.label('Bambusowy las',x,y-138,14,cream);return}
  if(q.k==='door'){rect(ink,x-34,y-104,68,104);rect('#6b4650',x-28,y-98,56,98);rect('#ffd691',x-18,y-84,36,30);disc(x+18,y-44,4,'#ffd23f');kit.label(q.label.split(':').pop().trim(),x,y-114,14,cream);return}
  if(q.k==='site')dojo(x,y,w.f.dojo||0)
 }
 function dojo(x,y,n){
  if(!n){for(let i=0;i<7;i++){rect('#2a1c22',x-160+i*50,y-14-hash(i)*36,14,50);disc(x-150+i*48,y,18+hash(i)*14,'#3a2a30')}for(let i=0;i<4;i++){g.globalAlpha=.25;disc(x-90+i*60+sin(t/40+i)*8,y-60-(t*.5+i*30)%90,16+i*3,'#b8a8a8');g.globalAlpha=1}return}
  rect('#5a3a34',x-190,y-12,380,12)
  for(let i=0;i<4;i++)rect('#8a4a3a',x-170+i*108,y-170,16,160)
  if(n<2)return
  if(n>2){for(let i=0;i<3;i++){rect('#f3dcb5',x-150+i*108,y-150,84,138);for(let j=1;j<3;j++)rect('#8a5a44',x-150+i*108+j*28,y-150,3,138)}disc(x,y-90,22,'#ff5a3c')}
  poly('#33222e',x-240,y-166,x-170,y-226,x+170,y-226,x+240,y-166);rect('#c4102f',x-226,y-172,452,8)
  if(n>2){lantern(x-190,y-150,'#ffcf6a');lantern(x+190,y-150,'#ffcf6a')}
 }

 // ---- Hazards and telegraphs in front of the scenery
 const skin={spear:'#a8d878',crate:'#a5774f',fire:'#ff7a2e',ember:'#ff9a3c',coal:'#ff6a2e',bolt:'#dfe9ff',icicle:'#bfe8ff',signal:'#ff3b4e',beam:'#ff8a3c',wave:'#ffd691',mark:'#ff3b4e',lane:'#ff3b4e'}
 function hazard(h){
  const c=skin[h.k]||'#ff3b4e',on=h.age>=h.warn,k=min(1,h.age/max(1,h.warn)),floorY=h.y+h.h,x=h.x-h.w/2
  if(h.k==='signal'){
   if(!on){const edge=cam.x+W/cam.z/2-46;if(t%14<9)kit.label('!',edge,h.y+36,60,'#ff3b4e');return}
   rect(ink,x-3,h.y-3,h.w+6,h.h+6);for(let i=0;i<4;i++)rect(i%2?'#fff':'#ff3b4e',x,h.y+i*h.h/4,h.w,h.h/4);return
  }
  if(h.k==='wave'){if(on)poly(c,h.x-22,floorY,h.x-6*Math.sign(h.vx),h.y-6+sin(t)*4,h.x+22,floorY);return}
  if(!on){
   g.globalAlpha=.2+.3*k;rect(c,x,h.k==='lane'||h.k==='beam'?h.y:floorY-8,h.w,h.k==='lane'||h.k==='beam'?h.h:12);g.globalAlpha=1
   if(h.k==='lane'||h.k==='beam'){g.globalAlpha=.7;rect('#fff',x,h.y,h.w*k,3);rect('#fff',x,floorY-3,h.w*k,3);g.globalAlpha=1;return}
   g.strokeStyle='#ff3b4e';g.lineWidth=4;g.beginPath();g.ellipse(h.x,floorY,h.w/2+30*(1-k),9+6*(1-k),0,0,PI*2);g.stroke()
   if(h.k==='crate'){const y=floorY-(1-k*k)*620;rect(ink,h.x-22,y-46,44,44);rect(c,h.x-19,y-43,38,38);kit.line('#6d4425',4,h.x-16,y-40,h.x+16,y-8)}
   if(['ember','coal','icicle'].includes(h.k)){const y=floorY-(1-k*k)*620;if(h.k==='icicle')poly(c,h.x-11,y-46,h.x+11,y-46,h.x,y);else{glow(h.x,y-14,60,c,.7);disc(h.x,y-14,15,h.k==='coal'?ink:c);disc(h.x,y-14,8,'#ffe07a')}}
   return
  }
  if(!h.dmg)return
  if(h.k==='bolt'){kit.line('#ffffff',9,h.x-20,-400,h.x+22,floorY-300,h.x-16,floorY-170,h.x+8,floorY);kit.line(c,4,h.x-20,-400,h.x+22,floorY-300,h.x-16,floorY-170,h.x+8,floorY)}
  else if(h.k==='beam'){rect(c,x,h.y,h.w,h.h);rect('#fff3c0',x,h.y+11,h.w,h.h-22)}
  else if(h.k==='spear'){const up=min(1,(h.age-h.warn+1)/3);for(let i=-1;i<2;i++)poly(i?'#6fae5a':c,h.x+i*17-8,floorY,h.x+i*21,floorY-(i?92:140)*up,h.x+i*17+8,floorY)}
  else if(h.k==='crate'){for(let i=0;i<5;i++)rect(i%2?'#6d4425':c,h.x-40+i*17,floorY-12-(h.age-h.warn)*(2+i%3),15,9)}
  else if(h.k!=='mark'){glow(h.x,floorY-60,150,c,.6);poly(c,x,floorY,h.x-10,h.y+20,h.x,h.y-20*sin(t),h.x+12,h.y+26,x+h.w,floorY);poly('#ffe07a',x+16,floorY,h.x,h.y+h.h*.4,x+h.w-16,floorY)}
 }
 function front(s){
  const v=s.saga
  for(const h of v.haz)hazard(h)
  for(const f of v.food){glow(f.x,f.y-14,46,'#ffd691',.5);disc(f.x,f.y-10,15,ink);g.fillStyle='#fff3d8';g.beginPath();g.arc(f.x,f.y-10,13,PI,0);g.fill();rect('#ffb45e',f.x-13,f.y-10,26,7)}
  if(v.wall){const x=v.wall.x;glow(x,520,320,'#ff6a24',.6);g.fillStyle='#ff5a1f';g.beginPath();g.moveTo(x-1400,900);g.lineTo(x-1400,-300);for(let y=-300;y<900;y+=40)g.lineTo(x+sin(y/50+t/6)*14+(y+300)*.05,y);g.lineTo(x+60,900);g.fill();g.strokeStyle='#ffe07a';g.lineWidth=7;g.beginPath();for(let y=-300;y<900;y+=40)g.lineTo(x+sin(y/50+t/6)*14+(y+300)*.05,y);g.stroke()}
  if(v.on||v.hunt===1)for(const [x,d] of [[v.l,1],[v.r,-1]])for(let i=0;i<5;i++){g.globalAlpha=.3+.2*sin(t/9+i);rect('#ff3b4e',x-(d<0?6:0),-200+i*170,6,120)}
  g.globalAlpha=1
 }
 // Marks over a foe that is about to strike, a cracked boss, someone hiding.
 function mind(p){
  const y=p.y-p.h-30
  if(p.warn>0){const k=1+.25*sin(t/2);kit.label('!',p.x,y,44*k,p.poiseMax?'#ff3b4e':'#ffd23f')}
  if(p.stance){kit.label('✋',p.x,y,40+3*sin(t/8),'#8ff4ff');kit.label('CZEKA',p.x,y+18,14,'#8ff4ff')}
  if(p.broken)for(let i=0;i<4;i++){const a=t/9+i*PI/2;kit.label('★',p.x+cos(a)*34,y+8+sin(a)*8,19,'#ffd23f')}
 }

 // ---- Headgear and people
 function hat(k,x,y,f,s,c,on=g){
  g=on
  const p=(...a)=>poly(...a.map((v,i)=>i?(i%2?x+v*f*s:y+v*s):v))
  if(k==='mask')p(ink,-13,0,13,0,9,12,-9,12)
  else if(k==='hood'){p(c,-17,8,-15,-14,0,-23,14,-13,12,-6,-9,-6)}
  else if(k==='helm'){p('#c9d2e0',-15,-3,-12,-17,0,-22,12,-17,15,-3);p(c,-3,-22,3,-22,2,-32,-6,-34)}
  else if(k==='straw')p('#d9b36a',-28,-5,0,-28,28,-5)
  else if(k==='horns'){p('#e9dcc0',-11,-10,-22,-26,-4,-14);p('#e9dcc0',11,-10,22,-26,4,-14)}
  else if(k==='ninja'){p(c,-14,-2,-28,-8,-26,2);p(c,-14,0,-27,8,-20,12)}
  else if(k==='cap'){p('#26304a',-14,-6,-13,-18,12,-18,13,-6);p(ink,6,-8,24,-6,22,-2,6,-3)}
  else if(k==='plume'){p(c,-4,-12,-26,-34,-10,-12);p('#ffd23f',-6,-12,-32,-22,-12,-8)}
  else if(k==='crow'){p('#20243f',-16,6,-15,-14,0,-22,13,-13,8,-6);p('#ffd23f',10,-4,27,2,11,5)}
  else if(k==='crown'){p('#cfa21e',-15,-9,-19,-30,-8,-18,0,-35,8,-18,19,-30,15,-9);p('#5b6072',-12,-3,14,-3,10,13,-8,13)}
  else if(k==='bun'){disc(x-6*f*s,y-17*s,8*s,'#d9d2d2')}
  else if(k==='kid')p(c,-13,-5,-16,-20,-6,-12,0,-24,5,-12,13,-19,13,-5)
  else if(k==='beard')p('#f2f0ea',-8,5,13,5,8,28,0,18)
  else if(k==='scarf')p(c,-12,10,12,10,8,17,-9,17)
 }
 function portrait(c,col,k){
  const old=[g,t];g=c.getContext('2d');t=0
  const n=Look.ink;Look.print(g,col)
  poly(n,2,150,16,122,48,108,102,108,134,122,148,150);poly('#dcc698',54,114,75,136,98,114,90,110,75,126,62,110);poly(n,62,96,90,96,92,118,75,130,58,118)
  disc(75,74,39,'#dcc698');disc(75,74,36,n)
  poly(col,38,64,112,58,111,76,40,80);poly(n,58,67,110,61,110,73,60,76)
  poly('#fff6dc',88,66,108,63,105,72,92,73);disc(100,68,2.6,n);poly('#fff6dc',62,69,78,67,77,74,66,75);disc(73,71,2.4,n)
  poly(n,58,64,80,68,80,63,58,59);poly(n,86,64,112,56,112,61,87,68)
  hat(k,75,74,1,2.8,col);Look.printed(g);[g,t]=old
 }

 // ---- HUD in screen space
 function hud(s,me,u,ui,colors){
  g=ui.g;W=ui.W;H=ui.H;t=ui.t;kit=ui
  const w=s.world,L=ui.label,bosses=s.players.filter(p=>p.boss&&!p.dead&&p.named)
  const quiet=['talk','menu'].includes(s.phase)
  if(!quiet)s.roster.forEach((r,i)=>{
   const p=s.players.find(q=>q.id===r.id),bw=min(250*u,W*.36),x=i?W-14-bw:14,y=12,k=p&&!p.dead?max(0,p.hp/p.max):0,old=max(k,ui.lag[r.id]??1)
   Look.bar(g,{x:i?x-6*u:x+6*u,y:y+3,w:bw,h:17*u,k,old,rage:p?p.rage/100:0,col:colors[i],flip:!!i,hot:k<.25&&t%20<10,pulse:t%14<7})
   L(r.name+(p?.dead?' wraca za '+Math.ceil((p.back||600)/60):''),i?x+bw:x,y+48*u,15*u,colors[i],i?'right':'left')
  })
  if(!quiet)L(`Poziom ${w.lvl}    ${w.coins} monet`,s.roster.length>1?14:14,12+72*u,15*u,'#ffd23f','left')
  if(!bosses.length&&!s.saga.on&&s.phase==='fight')L('▸ '+SagaStory.goals(w)[0],14,12+94*u,14*u,cream,'left')
  const j=!quiet&&s.phase==='fight'&&!s.saga.on&&SagaMore.job(w)
  if(j&&!bosses.length)L('◆ '+j.name+': '+SagaData.places[j.at].name+(j.night?', nocą':''),14,12+114*u,13*u,'#8dff9a','left')
  bosses.slice(0,2).forEach((p,i)=>{
   const d=SagaData.foes[p.kind],bw=min(W*.5,620*u)/(bosses.length>1?1.15:1),x=W/2-bw/2,y=(ui.touch?26*u+(s.roster.length>1?64*u:8):H-46*u)+(ui.touch?i:-i)*42*u,k=max(0,p.hp/p.max)
   const bx=ui.touch&&s.roster.length<2?W*.62-bw/2+20:x
   Look.bar(g,{x:bx,y,w:bw,h:13*u,k,col:d.col});for(let j=1;j<d.phases.length;j++)rect(ink,bx+bw*j/d.phases.length-2,y,4,13*u)
   rect(p.broken?(t%10<5?'#fff':'#ffd23f'):'#ffd23f',bx+4,y+15*u,bw*(p.broken?p.broken/210:max(0,p.poise/p.poiseMax)),5*u)
   L(p.broken?'ODSŁONIĘTY! BIJ!':d.title,bx+6,y-7,15*u,p.broken?'#ffd23f':cream,'left')
  })
  const g0=s.saga
  if(g0.tip&&g0.time<g0.tipAt&&s.phase==='fight')L(SagaStory.tips[g0.tip],W/2,H*(ui.touch?.3:.8),19*u,'#ffd23f')
  if(g0.on&&!bosses.length&&!g0.wall){const n=s.players.filter(p=>p.team===1&&!p.dead).length;if(n)L('Przeciwnicy: '+n,W/2,28*u,17*u,cream)}
  if(!g0.on&&s.phase==='fight'&&!calm&&g0.time%90<60)compass(s,me,L,u)
  if(card&&!['talk','menu'].includes(s.phase)){
   const k=card.life/card.max,a=min(1,k*6,(1-k)*8);card.life--
   g.globalAlpha=a;{const k=min(1,(1-card.life/card.max)*9);Look.band(g,-W*.06-W*(1-k),H*.3-14*u,W*1.12,142*u,ink,8);Look.band(g,-W*.1-W*(1-k)*1.3,H*.3+96*u,W*.9,9*u,Look.red,5)}
   L(card.t.toUpperCase(),W/2,H*.3+66*u,min(56*u,W/card.t.length*1.35),card.col);L(card.s,W/2,H*.3+98*u,18*u,cream);g.globalAlpha=1
   if(card.life<=0)card=null
  }
  if(s.phase==='intro'){rect(ink,0,0,W,H);Look.band(g,W*.08,H*.46-min(72*u,W*.085)*1.15,W*.86,min(72*u,W*.085)*1.75,Look.red,5);L('CZERWONA SZARFA',W/2,H*.46,min(72*u,W*.085),cream,'center',null);L(s.world.f.prolog?SagaData.places[w.at].name:'Noc, która zmieniła wszystko',W/2,H*.46+44*u,21*u,cream)}
  if(s.phase==='lost'){rect('#12060ecc',0,0,W,H);Look.band(g,W*.2,H*.47-88*u,W*.62,122*u,Look.red,5);L('WSTAŃ',W/2,H*.47,80*u,cream,'center',null);L('To jeszcze nie koniec.',W/2,H*.47+42*u,20*u,cream);const z=Saga.zone(s);if(g0.on)L(SagaStory.tips[z.boss?'boss':z.tip]||SagaStory.tips.base,W/2,H*.47+92*u,17*u,'#ffd23f')}
  if(['talk','menu'].includes(s.phase)){rect(ink,0,0,W,H*.055);rect(ink,0,H*.945,W,H*.055)}
 }
 // Next road towards the goal, found over exits and open doors.
 function route(w){
  const to=SagaStory.goals(w)[1],from={[w.at]:null},q=[w.at]
  while(q.length&&!(to in from)){
   const a=q.shift(),c=SagaData.places[a]
   for(const e of [...c.exits.filter(e=>!e.need||e.need(w)),...(c.things||[]).filter(d=>d.k==='door'&&(!d.when||d.when(w))).map(d=>({...d,door:1}))])if(!(e.to in from)){from[e.to]=[a,e];q.push(e.to)}
  }
  let c=to,e=null
  while(from[c]){e=from[c][1];c=from[c][0]}
  return e
 }
 function compass(s,me,L,u){
  const w=s.world,p=s.players.find(q=>q.id===max(0,me))||s.players[0],here=SagaStory.goals(w)[1]===w.at
  let x=null
  if(here){const i=Saga.chapter(s).zones.findIndex((z,n)=>!w.f[w.at+'.'+n]);if(i>=0)x=Saga.chapter(s).zones[i].at+60}
  else x=route(w)?.x
  if(x===null||x===undefined||abs(x-p.x)<240)return
  const right=x>p.x;L(right?'➜':'⬅',right?W-(kit.touch?W*.46:50):50,H*.48,50*u,'#ffd23f')
 }
 function event(s,e){
  if(e.t==='place'){const c=SagaData.places[e.k];card={t:c.name,s:!['hill','town','snow'].includes(c.sky)?'':Saga.dark(s.world)?'Noc':'Dzień',col:'#ffd23f',life:130,max:130}}
  if(e.t==='bell')rung[e.n]=t
  if(e.t==='relic'){const r=SagaMore.relics[e.k];card={t:r[0],s:'Relikwia: '+r[1]+'. Zmienisz ją przy latarni.',col:'#8dff9a',life:190,max:190}}
  if(e.t==='done')card={t:'Zlecenie wykonane',s:'Na tablicy czeka następne',col:'#8dff9a',life:110,max:110}
  if(e.t==='name'){const d=SagaData.foes[e.k];card={t:d.title,s:d.sub,col:d.col,life:150,max:150}}
  if(e.t==='clear')card={t:'Ocena '+e.k,s:({S:'Bez zadrapania',A:'Świetna walka',B:'Droga wolna',C:'Ledwo, ale droga wolna'})[e.k]+(e.n?` · +${e.n} monet`:''),col:({S:'#ffd23f',A:'#8dff9a',B:'#8fd6ff',C:'#e9d9cf'})[e.k],life:100,max:100}
 }
 return {backdrop,behind,front,mind,hat,portrait,hud,event,setCalm:v=>{calm=v},clear:()=>{card=null}}
})()
