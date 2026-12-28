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
 // ---- The painted world does the scenery; this file adds what belongs to the story.
 function backdrop(ctx,w,h,c,s,ticks,tools){
  g=ctx;W=w;H=h;cam=c;t=ticks;kit=tools
  const k=skyOf(s),night=s.saga.last?!!s.saga.last.night:k==='dusk'?!!s.saga.eve?.night:Saga.dark(s.world)&&['hill','town','snow','grove','harbor'].includes(k)
  World.backdrop(g,W,H,cam,k,night,t,kit.dpr,calm,kit.tall,Arenas.maps[s.map].w/2)
  const up=s.saga.eve?.night||s.saga.last?.rise;if(up)release(s.saga.time-up,W,kit.tall?H*.57:H)
 }
 // The last picture brings its own sky along.
 const skyOf=s=>s.saga.last?.sky||Arenas.maps[s.map].sky
 const landmarks={
  pit(){for(const x of [60,1330]){rect('#2a1518',x-13,430,26,170);rect('#c4302a',x-13,430,26,22);rect('#ffce8c',x+8,452,3,146)}for(const [y,c] of [[470,'#c4302a'],[512,'#e8d0a8'],[554,'#c4302a']]){kit.line('#1a0c10',9,60,y,700,y+7,1330,y);kit.line(c,5,60,y,700,y+6,1330,y);kit.line('#ffffff44',1.5,60,y-2,700,y+4,1330,y-2)}},
  train(l,r){
   if(r<6300)return
   rect('#1d1a2c',6350,430,460,170);rect('#5a2630',6350,470,460,12);rect('#1d1a2c',6660,310,70,130);rect('#c99a4a',6650,310,90,8)
   for(let i=0;i<9;i++)World.soft(g,6690-i*46-t*3%46,300-i*20,34+i*17,28+i*13,'#c9d4e6',.5-i*.045)
  },
  peak(l,r,s){World.torii(g,750,604,560,'#a5283a','#ffd9e6');for(const x of s.blocks[1]>0?[330,1170]:[330]){World.stoneLamp(g,x,602,130,'#453868','#ffd9e6','#ffd9a0')}}
 }
 function lantern(x,y,c){const d=calm?0:sin(t/50+x)*3;glow(x+d,y+14,46,c,.4);g.fillStyle=c;g.beginPath();g.ellipse(x+d,y+14,10,13,0,0,PI*2);g.fill()}
 function behind(s){
  const half=W/cam.z/2+60,l=cam.x-half,r=cam.x+half
  const sky=skyOf(s),busy=[...Saga.usable(s).map(q=>[q.x,q.look==='gate'||q.k==='site'?230:110]),...Saga.chapter(s).exits.map(e=>[e.x?e.x-150:150,90])]
  World.behind(g,l,r,x=>Saga.floorAt(s,x),(x,half)=>busy.some(([a,m])=>abs(a-x)<m+half*.5))
  Life.behind(g,s,sky,l,r,t,calm)
  landmarks[sky]?.(l,r,s)
  if(s.saga.eve)yard(s,s.saga.eve)
  if(s.saga.last)stage(s,s.saga.last)
  if(s.saga.edge)slab(s.saga.edge)
  const law=Saga.chapter(s).rigs;if(law)law.forEach((q,i)=>{if(q.x>l-250&&q.x<r+250)post(q,i,s)})
  for(const q of Saga.usable(s))if(q.x>l-200&&q.x<r+200)thing(s,q,q.y??Saga.floorAt(s,q.x)??600)
  for(const e of Saga.chapter(s).exits)signpost(s,e)
 }
 function signpost(s,e){
  const x=e.x?e.x-150:150,y=Saga.floorAt(s,x)??600,d=e.x?1:-1
  const b=(c,m)=>poly(c,x-56-m,y-94-m,x+56+m,y-97-m,x+56+(d>0?24:0)+m,y-77,x+56+m,y-58+m,x-56-m,y-60+m,x-56-(d<0?24:0)-m,y-77)
  poly('#20141a',x-6,y+3,x-4,y-104,x+5,y-104,x+7,y+3);kit.line('#ffe0b055',2,x+3,y-2,x+2,y-100)
  b('#20141a',3);b('#6d4631',0);for(let i=0;i<4;i++)kit.line('#2a181866',1.5,x-52,y-88+i*8,x+52,y-90+i*8);kit.line('#ffd9a0aa',2,x-55,y-93,x+55,y-96)
  kit.label(SagaData.places[e.quiet||e.to].name,x,y-71,12,cream,'center',null)
 }
 const rung={}
 function thing(s,q,y){
  const x=q.x,w=s.world
  if(q.k==='npc'){const [,c,hat]=SagaStory.people[q.look];return kit.person(x,y,c,hat,s.players[0].x>=x?1:-1,q.look==='miko'?.7:q.look==='kowal'?1.3:q.look==='kat'?1.25:1,q.id)}
  if(q.k==='lamp'){const on=w.lit.includes(w.at),p=World.look();if(on)World.soft(g,x,y-90,190,190,'#ffc46a',.5*World.flicker(x));World.stoneLamp(g,x,y+3,150,World.mix(p.soil[0],'#6a6a74',.45),p.light,on?'#ffd98a':'#5a6478');if(on&&!calm)for(let i=0;i<4;i++){const v=(t*.5+i*23)%92;World.soft(g,x+sin(t/20+i*2)*12,y-120-v,5,5,'#ffe9a0',1-v/92)}return}
  if(q.k==='shrine'){World.soft(g,x,y-34,110,110,'#8f9bff',.6);World.stoneLamp(g,x,y+2,84,'#56607a','#dfe5ff','#dfe5ff');for(let i=0;i<5;i++){const a=t/40+i*1.26;World.soft(g,x+cos(a)*34,y-46+sin(a*1.4)*20,8,8,'#dfe5ff',.8)}return}
  if(q.k==='chest'){World.soft(g,x,y-20,80,66,'#ffd23f',.5*World.flicker(x));{const p=World.look(),c=World.mix('#3a241c',p.body,.45),e=World.mix(p.light,'#ffd98a',.5);poly(c,x-23,y+1,x-26,y-19,x+26,y-19,x+23,y+1);g.beginPath();g.moveTo(x-27,y-21);g.quadraticCurveTo(x-24,y-37,x,y-37);g.quadraticCurveTo(x+24,y-37,x+27,y-21);g.closePath();g.fill();g.strokeStyle=e;g.lineWidth=2;g.beginPath();g.moveTo(x-25,y-24);g.quadraticCurveTo(x-22,y-36,x,y-36);g.quadraticCurveTo(x+22,y-36,x+25,y-24);g.stroke();kit.line(e,2.6,x-25,y-20,x+25,y-20);World.soft(g,x,y-20,20,12,'#fff0b8',.9)};return}
  if(q.k==='cat'){const c='#f2a65a';g.fillStyle=c;g.beginPath();g.ellipse(x,y-11,16,11,0,0,PI*2);g.fill();disc(x+14,y-22,9,c);poly(c,x+7,y-27,x+9,y-38,x+15,y-30);poly(c,x+15,y-30,x+21,y-37,x+22,y-26);disc(x+17,y-23,1.8,ink);kit.line(c,5,x-14,y-10,x-26,y-18,x-24+sin(t/12)*5,y-32);return}
  if(q.k==='bell'){const d=t-(rung[q.n]??-99),a=d<70?sin(d/3)*.4*(1-d/70):0;rect('#6d4a38',x-26,y-96,6,96);rect('#6d4a38',x+20,y-96,6,96);rect('#c4102f',x-36,y-102,72,9);g.save();g.translate(x,y-94);g.rotate(a);poly(ink,-15,42,-10,6,10,6,15,42);poly('#d9b36a',-12,39,-8,8,8,8,12,39);disc(0,43,5,'#8a5a44');g.restore();if(d<40){g.globalAlpha=1-d/40;g.strokeStyle='#ffe9a0';g.lineWidth=3;g.beginPath();g.arc(x,y-66,20+d*2,0,PI*2);g.stroke();g.globalAlpha=1}return}
  if(q.k==='stone'){glow(x,y-34,80,'#9fd8b0',.35);poly('#4d5a5e',x-30,y,x-24,y-62,x-4,y-76,x+20,y-66,x+30,y);for(let j=0;j<4;j++)rect('#a8c4b4',x-15,y-54+j*11,24-j*3,3);return}
  if(q.k==='beacon'){rect(ink,x-3,y-60,6,60);rect('#5a6470',x-15,y-78,30,22);disc(x,y-67,6+sin(t/10)*2,'#8a97a5');kit.label('?',x,y-90,18,'#ffd23f');return}
  if(q.k==='string')return garland(x,y,w)
  if(q.k==='ice'||q.k==='mask')return
  if(q.k==='deed'){World.soft(g,x,y-50,70,90,'#ffe9b0',.35+(calm?0:.12*sin(t/14)));return}
  if(q.k==='board'){rect('#5a3f35',x-44,y-96,8,96);rect('#5a3f35',x+36,y-96,8,96);rect(ink,x-52,y-122,104,68);rect('#a5774f',x-48,y-118,96,60);for(let j=0;j<3;j++){g.save();g.translate(x-32+j*32,y-90);g.rotate((j-1)*.08);rect('#fff0c4',-12,-18,24,36);rect('#c4102f',-3,-20,6,5);rect('#8a7a6a',-8,-6,16,2);rect('#8a7a6a',-8,0,16,2);g.restore()}kit.label('ZLECENIA',x,y-128,15,w.job?'#a9dcae':'#ffd23f');return}
  if(q.look==='gate'){World.soft(g,x,y-60,120,120,'#9fd8b0',.5);World.torii(g,x,y+3,140,'#b52c2e','#ffd9a0');kit.label('Bambusowy las',x,y-150,14,cream);return}
  if(q.k==='door'){rect('#170d14',x-40,y-112,80,113);rect('#5a3540',x-33,y-104,66,104);for(let i=1;i<4;i++)rect('#2a161e88',x-33+i*16,y-104,2,104);World.soft(g,x,y-66,70,60,'#ffc46a',.55);rect('#ffd691',x-22,y-90,44,40);for(const d of [-8,7])rect('#3a2028',x+d,y-90,3,40);rect('#3a2028',x-22,y-72,44,3);disc(x+22,y-38,4,'#e8b84a');rect('#8a2a2c',x-46,y-122,92,12);rect('#ffce8c66',x-46,y-122,92,2);kit.label(q.label.split(':').pop().trim(),x,y-130,14,cream);return}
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

 // ---- The evening: the house as it was, the small things on the roof, children and paper lights.
 function candle(x,y,k,a=1){World.soft(g,x,y,34*k,34*k,'#ffb45a',.5*a);g.globalAlpha=a;poly('#ffcf8a',x-6*k,y-8*k,x+6*k,y-8*k,x+7.5*k,y+4*k,x+4*k,y+9*k,x-4*k,y+9*k,x-7.5*k,y+4*k);poly('#fff2c8',x-3*k,y+1*k,x+3*k,y+1*k,x+2.4*k,y+8*k,x-2.4*k,y+8*k);g.globalAlpha=1}
 // Hundreds of lights leave the town below. Far ones are only sparks.
 function release(age,w,h){
  const u=h/720,n=min(140,floor(age*age/520))
  for(let i=0;i<n;i++){
   const born=22.8*Math.sqrt(i),life=age-born,deep=hash(i+3),k=.22+deep*deep*.95,v=(.2+k*.4)*u,y=h*(.7-.05*k)-life*v
   if(y<-30)continue
   const x=w*(.3+hash(i+50)*.78)-(cam.x-900)*.05*k*u+sin(life/110+i)*16*k*u-life*.05*u;candle(x,y,k*u*1.15,min(1,life/60)*(.55+.45*deep))
  }
 }
 function yard(s,e){
  dojo(1500,600,3);const night=!!e.night
  if(night&&!e.shut)World.soft(g,1500,530,260,130,'#ffb45a',.5*World.flicker(1500))
  if(e.shut){rect('#241826',1350,450,300,138);rect('#4a3040',1458,452,84,136);kit.line('#8a6a5a',5,1470,524,1530,524)}
  const y=374;rect('#3a2430',1512,y-15,46,5);rect('#3a2430',1516,y-10,4,10);rect('#3a2430',1550,y-10,4,10);cup(1535,y-15,.5,e.cup)
  for(const q of e.kids)kit.person(q.x,q.y-(q.run&&!calm?abs(sin(t/5+q.x*.01))*7:0),SagaStory.people[q.k][1],SagaStory.people[q.k][2],q.f,q.k==='miko'?.7:.62,'eve'+q.k)
 }
 // One of the lights is yours.
 function gift(s,e){
  if(e.glow!==undefined&&!e.from&&(e.k==='mine'||e.glow)){const p=s.players.find(o=>o.id===e.by)||s.players[0];candle(p.x+p.f*18,p.y-66,1.1+min(1,e.glow/75)*.9,.75+min(.25,e.glow/300))}
  if(e.from){const v=s.saga.time-e.flown;candle(e.from[0]+sin(v/60)*14-v*.12,e.from[1]-v*1.05-v*v*.0012,2)}
 }
 // The scarf borrows something: out like a tongue and back.
 function tug(s,e){
  const d=s.saga.time-e.tugged,p=s.players.find(o=>o.id===e.by);if(!p||d>22||d<0)return
  const k=sin(min(1,d/22)*PI),X=e.paper?1486:1535,Y=e.paper?326:352,x=p.x+p.f*14,y=p.y-44
  g.lineCap='round';for(const [w,c] of [[8,'#6a1420'],[5.5,'#ff4a3a']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+X)/2,y-34,x+(X-x)*k,y+(Y-y)*k);g.stroke()}
 }
 // The handle is the point: 1 to the right, -1 to the left.
 function cup(x,y,k,d){
  poly('#e9ddc6',x-17*k,y-24*k,x+17*k,y-24*k,x+13*k,y,x-13*k,y);rect('#7a2f2a',x-16*k,y-17*k,32*k,3*k)
  g.strokeStyle='#e9ddc6';g.lineWidth=4*k;g.beginPath();g.arc(x+d*17*k,y-13*k,7*k,0,PI*2);g.stroke()
  if(!calm)for(let i=0;i<3;i++){const v=(t*.35+i*17)%50;World.soft(g,x+sin(t/22+i*2)*4*k,y-(28+v)*k,7*k,9*k,'#fff4e0',.35*(1-v/50))}
 }
 // Four lights for four people you have beaten. The dark ones stay up as well.
 function garland(x,y,w){
  for(const d of [-1,1])kit.line('#3a2430',7,x+d*92,y+3,x+d*88,y-150)
  g.strokeStyle='#e0c090';g.lineWidth=2;g.beginPath();g.moveTo(x-88,y-146);g.quadraticCurveTo(x,y-96,x+88,y-146);g.stroke()
  ;['kat','sokol','masz','kowal'].forEach((k,i)=>{const u=(i+.7)/4.4,X=x-88+176*u,Y=y-146+4*u*(1-u)*25+13;if(w.f[k]==='dar'){candle(X,Y,1.35,.85+.15*sin(t/14+i))}else if(w.f[k])poly('#4b4550',X-8,Y-11,X+8,Y-11,X+10,Y+5,X+5,Y+12,X-5,Y+12,X-10,Y+5)})
 }
 // The part of the summit that breaks away.
 function slab(e){
  const d=e.k==='crack'?e.t-44:e.k==='hang'?32+e.t:999
  if(d<0){const k=min(1,(e.t+8)/44);kit.line('#0c081c',5,1060,600,1066,600+22*k,1056,600+60*k,1068,600+110*k);return}
  if(d>110)return
  g.save();g.translate(1280,700+d*d*.13);g.rotate(d*.0032);poly('#2a2046',-220,-100,220,-100,196,40,90,130,-60,96,-190,150);poly('#6a5890',-220,-100,220,-100,220,-90,-220,-90);for(let i=0;i<7;i++)poly('#4a3a6c',-200+i*62,-60+hash(i)*90,-172+i*62,-70+hash(i)*90,-180+i*62,-40+hash(i)*90);g.restore()
  for(let i=0;i<8;i++)poly('#4a3a6c',1050+i*50,590+d*d*(.1+hash(i)*.1),1064+i*50,584+d*d*(.1+hash(i)*.1),1060+i*50,604+d*d*(.1+hash(i)*.1))
 }

 // ---- What a region puts on a post, waiting for a thrown body: a load, a ladle, a tree, a bent bamboo, a drum.
 const swung={}
 function post(q,i,s){
  const {x,y}=q,p=World.look(),left=s.saga.law?.[i]||0,full=left<120?1:0,k=460-left,hit=left&&k<26?sin(k*1.3)*(1-k/26)*6:0,c=p.light,dark=World.mix(p.dark||'#140f1c','#000000',.2),on=!left&&(s.saga.on||s.saga.hunt===1)
  if(on){World.soft(g,x,y-70,60,110,'#ffd98a',.22+(calm?0:.1*sin(t/12+i)));}
  if(q.k==='tree'){
   poly(dark,x-13+hit*.3,y+3,x-7+hit,y-210,x+7+hit,y-210,x+15+hit*.3,y+3);kit.line(c,2,x+8+hit*.6,y-10,x+6+hit,y-190)
   for(let j=0;j<4;j++){const w=104-j*22,v=y-120-j*46;poly(World.mix(dark,p.body,.35),x-w+hit,v+16,x+hit*1.4,v-52,x+w+hit,v+16);if(!left||left<150){g.globalAlpha=left?1-left/150:1;poly('#eef6ff',x-w*.92+hit,v+10,x-w*.4+hit,v-14,x+hit*1.4,v-54,x+w*.5+hit,v-10,x+w*.9+hit,v+10,x+w*.3,v-1,x-w*.25,v+2);g.globalAlpha=1}}
   band(x,y);return
  }
  if(q.k==='bamboo'){
   const free=left?min(1,k/7)*(left<140?left/140:1):0,bend=(1-free)*120+hit*4,d=i%2?-1:1
   g.lineCap='round';for(const [w,col] of [[13,dark],[8,World.mix(p.body,'#8fc06a',.55)],[2.5,c]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y+2);g.quadraticCurveTo(x,y-190,x+d*bend,y-200+bend*.7);g.stroke()}
   if(!left)kit.line('#c4302a',3,x+d*bend,y-200+bend*.7,x+d*70,y);band(x,y);return
  }
  if(q.k==='drum'){
   poly(dark,x-52,y+2,x-36,y-60,x+36,y-60,x+52,y+2,x+40,y+2,x+26,y-46,x-26,y-46,x-40,y+2)
   disc(x+hit,y-104,56,dark);disc(x+hit,y-104,50,'#8a2a2c');disc(x+hit,y-104,42+hit*.4,World.mix('#efdcb8',c,.3));g.fillStyle='#c4302a';g.beginPath();g.arc(x+hit,y-104,17,0,PI*2);g.fill()
   if(left&&k<70)for(let j=0;j<3;j++){const r=60+k*6-j*46;if(r>50){g.globalAlpha=(1-k/70)*.6;g.strokeStyle='#ffe9b0';g.lineWidth=5;g.beginPath();g.arc(x,y-104,r,0,PI*2);g.stroke();g.globalAlpha=1}}
   return
  }
  // Post with an arm, a rope and something heavy on it. While it is on the ground the rope hangs empty.
  const top=y-284;poly(dark,x-9,y+2,x-7,top,x+7,top,x+9,y+2);kit.line(c,2,x+6,y-6,x+5,top+6);poly(dark,x-74,top-8,x+74,top-8,x+66,top+7,x-66,top+7);kit.line(c,2,x-70,top-7,x+70,top-7)
  band(x,y);const sway=(calm?0:sin(t/44+i)*4)+hit*2
  for(const d of [-1,1]){
   const X=x+d*52+sway,Y=top+(full?58:34);kit.line('#1a121c',3,x+d*52,top+4,X,Y);if(!full)continue
   if(q.k==='cargo'){rect(ink,X-23,Y,46,42);rect('#a5774f',X-20,Y+3,40,36);kit.line('#6d4425',4,X-17,Y+6,X+17,Y+36);kit.line('#e8c08a',2,X-20,Y+4,X+20,Y+4)}
   else{World.soft(g,X,Y+4,60,40,'#ff8a2e',.7);poly('#241a20',X-27,Y,X+27,Y,X+19,Y+36,X-19,Y+36);rect('#ffb14a',X-24,Y+1,48,5);rect('#fff0b0',X-14,Y+1,24,3)}
  }
 }
 const band=(x,y)=>{rect('#c4302a',x-12,y-96,24,8);rect('#c4302a',x-12,y-78,24,8);rect('#ffd98a',x-12,y-96,24,2)}
 // Wind drawn as long strokes; before it blows they are thin and slow.
 function streaks(s){
  const w=Saga.wind(s);if(!w)return
  const half=W/cam.z/2+100;g.lineCap='round'
  for(let i=0;i<22;i++){const v=(w.warn?9:24)*(.7+hash(i)*.6),L=(w.warn?70:210)*(.6+hash(i+9)),x=cam.x+w.d*(((s.saga.time*v+hash(i+40)*3000)%(half*2+L))-half),y=cam.y+(hash(i+70)-.5)*H/cam.z*.9;g.globalAlpha=w.warn?.28:.5;kit.line('#e6f0ff',w.warn?1.6:2.6,x,y,x-w.d*L,y+4*sin(i))}
  g.globalAlpha=1
 }

 // ---- The last pictures. The same house, the same cup, other hands.
 function stage(s,e){
  if(e.house)house(e,s)
  if(e.scarves)silks(e,s)
  for(const q of e.cast)actor(q,e)
  if(e.table)table(e)
  if(e.roof){const y=374;rect('#3a2430',1512,y-15,46,5);rect('#3a2430',1516,y-10,4,10);rect('#3a2430',1550,y-10,4,10);if(e.cup)cup(1535,y-15,.5,e.cup)}
  if(e.k==='dom'&&e.n&&!e.shut){rect('#3a2430',1240,585,42,5);rect('#3a2430',1245,590,4,11);rect('#3a2430',1274,590,4,11);cup(1261,585,.5,e.cup)}
 }
 function house(e,s){
  dojo(1500,600,e.house)
  if(e.house<3){for(let i=0;i<4;i++)rect('#a86a4a',1600+i*4,588-i*8,150,7);return}
  if(e.wide){rect('#ffc878',1430,450,140,138);rect('#ffe0a0',1430,450,140,60);rect('#7a4a38',1462,560,76,6);rect('#7a4a38',1468,566,5,22);rect('#7a4a38',1527,566,5,22);cup(1486,560,.45,1);candle(1514,549,.8);World.soft(g,1500,530,360,170,'#ffcf8a',.7);poly('#ffe2a866',1432,588,1568,588,1800,650,1200,650);rect('#f3dcb5',1370,450,58,138);rect('#f3dcb5',1572,450,58,138);return}
  if(e.k==='dom'&&!e.shut||e.k==='cesarz'&&e.night&&!e.shut){rect('#2a1a20',1458,450,84,138);World.soft(g,1500,540,60,80,'#ffb45a',.8)}
  if(!e.night&&e.k!=='dom')return
  const fire=e.fire?min(1,(s.saga.time-e.fire)/130):0,c=fire?World.mix('#ffc46a','#ff4a14',fire):'#ffc46a'
  if(e.shut){rect(World.mix('#e8a452','#ff5a1a',fire),1350,450,300,138);if(e.home)shades(e)
   for(let i=0;i<13;i++)rect('#3a2028',1350+i*25,450,3,138);for(let j=1;j<4;j++)rect('#3a2028',1350,450+j*36,303,3);rect('#3a2028',1498,450,5,138)
   if(fire)for(let i=0;i<5;i++)World.fire(g,1385+i*58,592,fire*(.35+hash(i)*.3),i)}
  World.soft(g,1500,530,300+fire*260,150+fire*170,c,(.5+fire*.3)*World.flicker(1500))
 }
 // Everybody is in. Their shadows move on the paper.
 function shades(e){
  g.save();g.beginPath();g.rect(1350,450,300,138);g.clip();g.globalAlpha=.62;g.fillStyle='#5a2a1c'
  ;[[1376,.95],[1420,.62],[1462,1.2],[1512,1],[1556,.6],[1604,1.05]].forEach(([x,k],i)=>{const b=calm?0:sin(t/30+i*1.9)*3,X=x+b;g.beginPath();g.arc(X,588-62*k,10*k,0,PI*2);g.fill();g.beginPath();g.moveTo(X-15*k,592);g.quadraticCurveTo(X-15*k,588-50*k,X,588-52*k);g.quadraticCurveTo(X+15*k,588-50*k,X+15*k,592);g.fill()})
  g.restore();g.globalAlpha=1
 }
 // Fourteen scarves on one line. Only one of them is new.
 function silks(e,s){
  for(const x of [1090,1640])kit.line('#2a3a2a',11,x,604,x,380)
  g.strokeStyle='#e0c090';g.lineWidth=2.5;g.beginPath();g.moveTo(1090,404);g.quadraticCurveTo(1365,452,1640,404);g.stroke()
  for(let i=0;i<14;i++){
   if(i===7&&e.scarves<14)continue
   const u=(i+.7)/14.4,x=1090+550*u,y=404+96*u*(1-u),fresh=i===7&&e.tied?max(0,1-(s.saga.time-e.tied)/200):0,L=70+hash(i)*34,w=calm?0:sin(t/19+i*.8)*(9+fresh*16)
   if(fresh)World.soft(g,x,y+40,60,70,'#ffd98a',fresh)
   const c=i===7?'#ff4a3a':World.mix('#c4302a','#8a5a50',hash(i+3)*.7),X=x+w,Y=y+L
   for(const [m,col,o] of [[8,'#5a1420',2],[7,c,0]]){g.fillStyle=col;g.beginPath();g.moveTo(x-3+o,y);g.quadraticCurveTo(x+w*.3-m+o,y+L*.5,X-m+o,Y);g.lineTo(X+o,Y-9);g.lineTo(X+m+o,Y+6);g.quadraticCurveTo(x+w*.3+m+o,y+L*.5,x+3+o,y);g.fill()}
   disc(x,y+1,4.5,c)
  }
 }
 function table(e){
  rect('#2a1820',1150,548,520,10);rect('#7a4a38',1150,545,520,7);for(const x of [1160,1400,1652])rect('#2a1820',x,556,8,46)
  ;[1290,1375,1460,1555].forEach((x,i)=>{if(i>=e.cups)return;const here=e.cast.some(q=>q.seat&&q.x===x);cup(x,545,.45,-1);if(e.lit){if(here)candle(x+26,531,1.15);else poly('#4b4550',x+18,524,x+30,524,x+31,536,x+27,543,x+21,543,x+17,536)}})
  cup(1650,545,.45,1);if(e.lit){candle(1622,531,1.15);candle(1172,531,1.15)}
 }
 function actor(q,e){
  const [,c,hat]=SagaStory.people[q.k],bob=q.run&&!calm?abs(sin(t/5+q.x*.01))*5:0,k={miko:.7,tosia:.62,dzieci:.7,nowa:.62,kat:1.25,kowal:1.35,masz:1.2}[q.k]||1
  kit.person(q.x,q.y-bob+(q.do==='sit'?10:0),c,hat,q.f,k,'end'+q.k)
  const v=calm?0:sin(t/14)
  if(q.do==='broom'&&!q.run){const a=q.x+q.f*26+v*13;kit.line('#8a6a4a',4,q.x+q.f*10,q.y-46,a,q.y-10);poly('#d9b36a',a-5,q.y-12,a+5,q.y-12,a+10,q.y+1,a-10,q.y+1)}
  if(q.do==='hammer'){const a=min(0,sin(t/11))*1.1-.2;g.save();g.translate(q.x+q.f*20,q.y-62);g.rotate(q.f*(a+1));rect('#8a6a4a',-2,-34,5,36);rect('#4a4a58',-11,-44,24,13);g.restore();if(!calm&&sin(t/11)>.97)World.soft(g,q.x+44,q.y-70,16,16,'#ffe9a0',.9)}
  if(q.do==='gong'){const d=t-(rung[2]??-99),w=d<90?sin(d/2.4)*4*(1-d/90):0;for(const x of [1836,1908])rect('#5a3a34',x,470,7,132);rect('#5a3a34',1828,466,95,8);disc(1876+w,532,33,'#6a4a1e');disc(1876+w,532,29,'#d9a94a');disc(1876+w,532,9,'#f6dc94');if(d<60){g.globalAlpha=1-d/60;g.strokeStyle='#ffe9a0';g.lineWidth=3;g.beginPath();g.arc(1876,532,34+d*3,0,PI*2);g.stroke();g.globalAlpha=1}}
 }
 // His mask, on the rock, in the hand, over the edge or on a face.
 function iron(x,y,k,a){
  g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);poly('#15101b',-12,-13,12,-13,13,2,6,14,-6,14,-13,2);poly('#c9a24a',-10,-11,-13,-24,-5,-15,0,-28,5,-15,13,-24,10,-11);poly('#8f8a94',-9,-10,9,-10,10,1,5,11,-5,11,-10,1);poly('#15101b',-7,-4,-1,-1,-7,0);poly('#15101b',7,-4,1,-1,7,0);kit.line('#15101b',1.6,1,-10,-2,-3,2,3,-1,11);g.restore()
 }
 function relic(s,m){
  if(m.k==='wait'){World.soft(g,m.x,m.y-10,50,30,'#ffd98a',.45+(calm?0:.15*sin(t/16)));return iron(m.x,m.y-9,.95,1.2)}
  const p=s.players.find(o=>o.id===m.by);if(!p)return
  if(m.k==='wear'){const k=min(1,max(0,(m.t-70)/40));return iron(p.x+p.f*(18-14*k),p.y-34-22*k,.95-.15*k,.25*(1-k))}
  if(!m.from)return iron(p.x+p.f*18,p.y-38,.9,.2)
  const v=m.t-110;iron(m.from[0]+v*4.4,m.from[1]-v*4+v*v*.11,.9,v*.13)
 }
 // The poster behind the result keeps the last picture of that ending.
 const curtains={dom:{sky:'dusk',with:['mistrz','miko']},stol:{sky:'hill',night:true,with:['mistrz']},przepasc:{sky:'dusk',night:true,with:[],lamps:3},cesarz:{sky:'grove',night:true,with:[],mask:1},lancuch:{sky:'grove',with:['mistrz','jodla','miko']}}
 function curtain(k,q,me){
  const c=curtains[k];if(!c)return q
  return {...q,sky:c.sky,night:!!c.night,lamps:c.lamps||0,cast:'hero',who:[{...me,...c.mask?{hat:'crown'}:{}},...c.with.map(n=>({col:SagaStory.people[n][1],hat:SagaStory.people[n][2],mood:'ease',f:-1}))]}
 }

 // ---- Hazards and telegraphs in front of the scenery
 const skin={snow:'#eaf4ff',whip:'#a8d878',spear:'#a8d878',crate:'#a5774f',fire:'#ff7a2e',ember:'#ff9a3c',coal:'#ff6a2e',bolt:'#dfe9ff',icicle:'#bfe8ff',signal:'#ff3b4e',beam:'#ff8a3c',wave:'#ffd691',mark:'#ff3b4e',lane:'#ff3b4e'}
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
   if(h.k==='snow')for(let i=0;i<9;i++)World.soft(g,x+hash(i)*h.w,floorY-(1-k*k)*(230+hash(i+5)*90)-12,26,20,c,.8)
   if(['ember','coal','icicle'].includes(h.k)){const y=floorY-(1-k*k)*620;if(h.k==='icicle')poly(c,h.x-11,y-46,h.x+11,y-46,h.x,y);else{glow(h.x,y-14,60,c,.7);disc(h.x,y-14,15,h.k==='coal'?ink:c);disc(h.x,y-14,8,'#ffe07a')}}
   return
  }
  if(!h.dmg)return
  if(h.k==='whip')return
  if(h.k==='fire'&&h.w>150){for(let i=0;i<4;i++)World.fire(g,x+22+i*(h.w-44)/3,floorY+4,.8+.35*hash(i+2),i+3);World.soft(g,h.x,floorY,h.w*.7,30,'#ffb14a',.9);return}
  if(h.k==='snow'){const k=(h.age-h.warn)/h.live;g.globalAlpha=1-k*.6;for(let i=0;i<16;i++)World.soft(g,x+hash(i)*h.w,floorY-20-hash(i+30)*110*(1-k),34+hash(i+8)*30,26,'#f4f9ff',.8);g.globalAlpha=1;return}
  if(h.k==='bolt'){kit.line('#ffffff',9,h.x-20,-400,h.x+22,floorY-300,h.x-16,floorY-170,h.x+8,floorY);kit.line(c,4,h.x-20,-400,h.x+22,floorY-300,h.x-16,floorY-170,h.x+8,floorY)}
  else if(h.k==='beam'){rect(c,x,h.y,h.w,h.h);rect('#fff3c0',x,h.y+11,h.w,h.h-22)}
  else if(h.k==='spear'){const up=min(1,(h.age-h.warn+1)/3);for(let i=-1;i<2;i++)poly(i?'#6fae5a':c,h.x+i*17-8,floorY,h.x+i*21,floorY-(i?92:140)*up,h.x+i*17+8,floorY)}
  else if(h.k==='crate'){for(let i=0;i<5;i++)rect(i%2?'#6d4425':c,h.x-40+i*17,floorY-12-(h.age-h.warn)*(2+i%3),15,9)}
  else if(h.k!=='mark'){glow(h.x,floorY-60,150,c,.6);poly(c,x,floorY,h.x-10,h.y+20,h.x,h.y-20*sin(t),h.x+12,h.y+26,x+h.w,floorY);poly('#ffe07a',x+16,floorY,h.x,h.y+h.h*.4,x+h.w-16,floorY)}
 }
 function front(s){
  const v=s.saga
  for(const h of v.haz)hazard(h)
  if(v.eve||v.last)gift(s,v.eve||v.last)
  if(v.eve?.tugged)tug(s,v.eve)
  if(v.last?.extra){const d=s.saga.time-v.last.extra;candle(1215+sin(d/50)*10+d*.12,560-d*1.15,1.7,min(1,d/40))}
  if(v.mask)relic(s,v.mask)
  streaks(s)
  if(s.world.at==='przelecz'&&cam.x>3200&&cam.x<5000)drowned()
  for(const f of v.food){glow(f.x,f.y-14,46,'#ffd691',.5);disc(f.x,f.y-10,15,ink);g.fillStyle='#fff3d8';g.beginPath();g.arc(f.x,f.y-10,13,PI,0);g.fill();rect('#ffb45e',f.x-13,f.y-10,26,7)}
  if(v.wall){const x=v.wall.x;glow(x,520,320,'#ff6a24',.6);g.fillStyle='#ff5a1f';g.beginPath();g.moveTo(x-1400,900);g.lineTo(x-1400,-300);for(let y=-300;y<900;y+=40)g.lineTo(x+sin(y/50+t/6)*14+(y+300)*.05,y);g.lineTo(x+60,900);g.fill();g.strokeStyle='#ffe07a';g.lineWidth=7;g.beginPath();for(let y=-300;y<900;y+=40)g.lineTo(x+sin(y/50+t/6)*14+(y+300)*.05,y);g.stroke()}
  if(v.on||v.hunt===1)for(const [x,d] of [[v.l,1],[v.r,-1]])for(let i=0;i<5;i++){g.globalAlpha=.3+.2*sin(t/9+i);rect('#ff3b4e',x-(d<0?6:0),-200+i*170,6,120)}
  g.globalAlpha=1
 }
 // Lanterns from that evening, caught in the lake.
 function drowned(){for(let i=0;i<17;i++){const x=3775+i*42+hash(i+4)*26,y=613+hash(i+20)*9,k=.75+hash(i+9)*.5;World.soft(g,x,y,60*k,26*k,'#ffb45a',.5+(calm?0:.16*sin(t/38+i*1.7)));g.globalAlpha=.85;poly('#ffd89a',x-9*k,y-4*k,x+9*k,y-4*k,x+11*k,y+3*k,x+6*k,y+7*k,x-6*k,y+7*k,x-11*k,y+3*k);g.globalAlpha=1}}
 // Light, weather and the blurred foreground between the camera and the world.
 // Nothing stands before the lens while anybody could be hit behind it.
 const danger=s=>s.saga.on||!!s.saga.last||!!s.scene||s.roster.length>1||s.players.some(p=>p.id>=4&&!p.dead&&abs(p.x-cam.x)<1100)
 const lens=s=>World.front(g,cam,danger(s))
 // Marks over a foe that is about to strike, a cracked boss, someone hiding.
 function mind(p){
  const y=p.y-p.h-30
  if(p.warn>0){const k=1+.25*sin(t/2);kit.label('!',p.x,y,44*k,p.poiseMax?'#ff3b4e':'#ffd23f')}
  if(p.stance){kit.label('✋',p.x,y,40+3*sin(t/8),'#8ff4ff');kit.label('CZEKA',p.x,y+18,14,'#8ff4ff')}
  if(p.broken)for(let i=0;i<4;i++){const a=t/9+i*PI/2;kit.label('★',p.x+cos(a)*34,y+8+sin(a)*8,19,'#ffd23f')}
 }

 // ---- Headgear and people
 const shapes={},path=d=>d.length>60&&/\.\d{4}/.test(d)?new Path2D(d):shapes[d]||=new Path2D(d) // shapes bent by the wind are new every frame
 function hat(k,x,y,f,s,c,on=g){
  g=on
  // Headgear is a silhouette with a single line of colour. Paths are drawn facing right around the middle of the head.
  const dark=Figure.mix('#1b1522',c,.12),low=Figure.mix(c,'#15101b',.42),w=sin(t/9)*1.5
  g.save();g.translate(x,y+1.5*s);g.scale(f*s,s)
  const F=(c,d)=>{g.fillStyle=c;g.fill(path(d))},T=(c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke(path(d))}
  if(k==='hood'){F(low,'M-10 11Q-13 -2 -8 -9Q-1 -15 7 -9Q3 -8 3 -4Q-3 -2 -3 4Q-4 9 -1 12Z');F(low,'M-7 -9Q-15 -12 -18 -6Q-13 -7 -9 -2Z');T(c,1,'M-8 -9Q-1 -14.6 7 -9')}
  else if(k==='helm'){F(dark,'M-9 0Q-10 -11 0 -12Q9 -11 10 -2Q4 -4 -9 0ZM-9 -1Q-15 4 -14 10Q-9 9 -7 5Z');T('#fff4e066',.9,'M-8 -6Q-5 -11.4 1 -11.6');F(c,'M4 -9Q2 -17 9 -23Q6 -16 8.6 -9Z');F(c,'M4 -9Q-1 -16 -1 -23Q3 -17 7 -9Z');T(c,1.4,'M-11 0Q0 -5 13 -1')}
  else if(k==='straw'){F('#8f7648','M-21 0Q-8 3 0 3Q8 3 21 0L0 -4Z');F('#c4a56b','M-21 0Q-6 -7 0 -16Q6 -7 21 0Q0 -4 -21 0Z');T(c,1.3,'M-10.5 -5.4Q0 -8.6 10.5 -5.4')}
  else if(k==='horns'){F('#d8ccb4','M-6 -7Q-15 -10 -15 -23Q-11 -14 -2 -11Z');F('#d8ccb4','M6 -7Q15 -10 15 -23Q11 -14 2 -11Z');F(dark,'M-9 -2Q-8 -12 0 -12Q8 -12 9 -2Q0 -5 -9 -2Z');T(c,1.4,'M-8.6 -2.6Q0 -5.6 8.6 -2.6')}
  else if(k==='ninja'){F(c,`M-7 -5Q-14 ${-7+w} -20 ${-4+w}Q-14 ${-4+w} -7 -2Z`);F(low,`M-7 -4Q-12 ${w-1} -17 ${4-w}Q-11 ${1-w} -6 -1Z`);T(c,2.4,'M-7.6 -3.6Q0 -6.4 7.8 -3.8');F('#e8eef6','M2.4 -6.4L7.6 -5L7.4 -2.4L2.4 -3.6Z')}
  else if(k==='cap'){F(dark,'M-9 -3Q-10 -11 -1 -12Q8 -12 9 -5Q15 -4 16 -1.6Q8 -3.6 -9 -3Z');T(c,1.4,'M-8.8 -4.4Q0 -6.4 9 -5.2')}
  else if(k==='plume'){F(low,`M-5 -7Q-14 ${-10+w} -25 ${-4+w}Q-15 ${-5+w} -7 -3Z`);F(c,`M-4 -8Q-13 ${-19+w} -27 ${-17+w}Q-15 ${-12+w} -6 -5Z`);F(c,`M-2 -9Q-8 ${-23+w} -20 ${-28+w}Q-11 ${-18+w} -5 -7Z`);T(c,1.5,'M-7.6 -3.4Q0 -6.4 7.8 -3.6')}
  else if(k==='crow'){F(dark,'M-9 8Q-13 -4 -18 -8Q-11 -8 -9 -10Q-12 -14 -12 -18Q-6 -13 0 -12Q8 -12 9 -3Q17 -1 20 6Q13 3 7 4Q2 -2 -3 1Q-5 5 -9 8Z');T(c,1,'M9 -3Q16 -1 20 6');F('#f6ead2','M2 -3.6Q6 -4 8 -1.4Q4 -1.6 2 -3.6Z')}
  else if(k==='crown'){F('#c9a24a','M-9 -4L-13 -18L-6 -10L0 -24L6 -10L13 -18L9 -4Q0 -8 -9 -4Z');T('#fff0c0',.8,'M-12 -16L-6 -9L0 -22');T('#7a5a1e',1,'M-9 -4Q0 -8 9 -4')}
  else if(k==='bun'){F('#cfc6bf','M-8 4Q-11 -10 0 -9.6Q7 -9 8 -3Q0 -6 -3 -1Q-4 3 -8 4Z');F('#cfc6bf','M-11 -8a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0Z');T(c,1.2,'M-13 -12L-1 -5')}
  else if(k==='kid')F(low,'M-9 0Q-11 -8 -8 -11Q-6 -9 -5 -10Q-4 -15 0 -16Q0 -12 2 -11Q6 -14 9 -13Q7 -9 9 -4Q0 -8 -9 0Z')
  else if(k==='beard'){F('#e2dcd0','M-1 5Q5 6 8 3Q9 13 5 22Q-2 15 -1 5Z');F('#e2dcd0','M-8 4Q-11 -9 0 -9.4Q-4 -4 -5 0Q-6 3 -8 4Z')}
  g.restore()
 }
 function portrait(c,col,k){
  // A medallion: the fighter as in the game, lit from behind in the colour of the clan.
  const old=[g,t];g=c.getContext('2d');t=0;g.clearRect(0,0,150,150);g.save();g.beginPath();g.arc(75,75,70,0,PI*2);g.clip()
  const q=g.createRadialGradient(75,62,6,75,75,80);q.addColorStop(0,Figure.mix(col,'#fff4e0',.35));q.addColorStop(.5,Figure.mix(col,'#0b0e16',.35));q.addColorStop(1,'#0b0e16');g.fillStyle=q;g.fillRect(0,0,150,150)
  const z=3.5,pose=[...Poses.idle];pose[3]=16;pose[4]=30;pose[5]=-14;pose[6]=6;const at={x:0,y:0,h:66*z,f:1,vx:0,vy:0},h=Poses.joints(pose,at,0,0)[0];at.x=72-h[0];at.y=70-h[1];const pts=Poses.joints(pose,at,0,0),n=pts[1]
  Figure.paint(g,pts,{k:z,f:1,col,hat:k,ticks:0,id:1,chain:Array.from({length:7},(_,i)=>({x:n[0]-i*9*z,y:n[1]+(i*1.2+sin(i)*2)*z})),hatter:k&&(()=>hat(k,pts[0][0],pts[0][1],1,z*.96,col,g))})
  g.restore();g.strokeStyle='#dcb871';g.lineWidth=3.5;g.beginPath();g.arc(75,75,71,0,PI*2);g.stroke();[g,t]=old
 }

 // ---- HUD in screen space
 let told='',toldAt=0
 function hud(s,me,u,ui,colors){
  g=ui.g;W=ui.W;H=ui.H;t=ui.t;kit=ui
  const w=s.world,L=ui.label,bosses=s.players.filter(p=>p.boss&&!p.dead&&p.named)
  const quiet=['talk','menu'].includes(s.phase)
  if(!quiet&&!s.saga.last&&!s.saga.mask)s.roster.forEach((r,i)=>{
   const p=s.players.find(q=>q.id===r.id),bw=min(190*u,W*.3),x=i?W-14-bw:14,y=12,k=p&&!p.dead?max(0,p.hp/p.max):0,old=max(k,ui.lag[r.id]??1)
   Look.bar(g,{x:i?x-6*u:x+6*u,y:y+3,w:bw,h:8*u,k,old,rage:p?p.rage/100:0,col:colors[i],flip:!!i,hot:k<.25&&t%20<10,pulse:t%14<7})
   L(r.name+(p?.dead?' wraca za '+Math.ceil((p.back||600)/60):''),i?x+bw:x,y+36*u,13*u,cream,i?'right':'left')
  })
  // The view belongs to the world: level, coins and the goal appear when they change and then step aside.
  const j=!quiet&&s.phase==='fight'&&!s.saga.on&&SagaMore.job(w),goal=SagaStory.goals(w)[0],now=[w.lvl,w.coins,goal,w.at,j?.name].join()
  if(now!==told){told=now;toldAt=t}
  const a=quiet||s.saga.eve||s.saga.last||s.saga.mask?0:max(0,min(1,(toldAt+520-t)/50))
  if(a){g.globalAlpha=a;L(`Poziom ${w.lvl}    ${w.coins} monet`,14,12+56*u,13*u,'#dcb871','left');if(!bosses.length&&!s.saga.on&&s.phase==='fight')L(goal,14,12+76*u,14*u,cream,'left');if(j&&!bosses.length)L(j.name+': '+SagaData.places[j.at].name+(j.night?', nocą':''),14,12+95*u,13*u,'#a9dcae','left');g.globalAlpha=1}
  bosses.slice(0,2).forEach((p,i)=>{
   const d=SagaData.foes[p.kind],solo=ui.touch&&s.roster.length<2,bw=solo?min(W*.4,520*u):min(W*.5,620*u)/(bosses.length>1?1.15:1),x=W/2-bw/2,y=(ui.touch?26*u+(s.roster.length>1?64*u:8):H-46*u)+(ui.touch?i:-i)*42*u,k=max(0,p.hp/p.max)
   const bx=solo?W-bw-16:x
   Look.bar(g,{x:bx,y,w:bw,h:10*u,k,col:d.col});for(let j=1;j<d.phases.length;j++)rect(ink,bx+bw*j/d.phases.length-1,y,2,10*u)
   rect(p.broken?(t%10<5?'#fff':'#dcb871'):'#dcb871',bx+7*u,y+14*u,(bw-7*u)*(p.broken?p.broken/210:max(0,p.poise/p.poiseMax)),3*u)
   L(p.broken?'Odsłonięty! Bij!':d.title,bx+2,y-9*u,(p.broken?19:22)*u,p.broken?'#dcb871':cream,'left')
  })
  const g0=s.saga
  if(g0.tip&&!card&&g0.time<g0.tipAt&&s.phase==='fight'){const y=H*(ui.touch?.27:.8),m=max(22*u,17);Look.band(g,W*.5-W*.31,y-m*1.15,W*.62,m*1.75);L(SagaStory.tips[g0.tip],W/2,y,m,'#ffe08a')}
  if(g0.on&&!bosses.length&&!g0.wall){const n=s.players.filter(p=>p.team===1&&!p.dead).length;if(n)L('Przeciwnicy: '+n,W/2,kit.touch?max(70*u,66):64*u,16*u,cream)}
  if(!g0.on&&!g0.last&&!g0.mask&&(!g0.eve||g0.eve.go)&&s.phase==='fight'&&!calm&&g0.time%90<60)compass(s,me,L,u)
  if(card&&!['talk','menu'].includes(s.phase)){
   const k=card.life/card.max,a=min(1,k*6,(1-k)*8);card.life--
   g.globalAlpha=a
   if(card.land)landing(L,u,k)
   else{const k=min(1,(1-card.life/card.max)*9),y=H*.2;Look.band(g,W/2-W*.42*k,y-12*u,W*.84*k,92*u);L(card.t,W/2,y+38*u,min(38*u,W*.6/card.t.length*1.7),card.col);L(card.s,W/2,y+66*u,16*u,cream)}
   g.globalAlpha=1
   if(card.life<=0)card=null
  }
  if(s.phase==='intro'){g.globalAlpha=min(1,s.wait/46);rect(ink,0,0,W,H);const z=min(72*u,W*.085);L('Czerwona szarfa',W/2,H*.46,z,cream,'center',null);Look.rule(g,W*.2,H*.46+16*u,W*.6);L(s.world.f.prolog?SagaData.places[w.at].name:g0.eve?'Wieczór przed świętem':'Noc, która zmieniła wszystko',W/2,H*.46+44*u,21*u,cream);g.globalAlpha=1}
  if(s.phase==='lost'){rect('#12060ecc',0,0,W,H);Look.rule(g,W*.25,H*.47+14*u,W*.5,2,Look.red);L('Wstań',W/2,H*.47-4*u,80*u,cream,'center',null);L('To jeszcze nie koniec.',W/2,H*.47+44*u,20*u,cream);const z=Saga.zone(s);if(g0.on)L(SagaStory.tips[z.boss?'boss':z.tip]||SagaStory.tips.base,W/2,H*.47+92*u,17*u,'#ffd23f')}
  if(['talk','menu'].includes(s.phase)){rect(ink,0,0,W,H*.055);rect(ink,0,H*.945,W,H*.055)}
  if(g0.eve)props(g0,u)
  const veil=g0.eve?.veil||g0.last?.veil||(g0.mask?.t>250&&g0.mask.k!=='wait'?min(1,(g0.mask.t-250)/45):0);if(veil){g.globalAlpha=veil;rect('#05060d',0,0,W,H);g.globalAlpha=1}
  if(g0.say)bubble(s,g0.say,u)
  if(g0.cue)press(s,me,g0.cue,L,u)
  // What is left to do carries its own word, so nobody has to look for it.
  const to=g0.last?.ask||g0.mask?.k==='wait'&&{x:g0.mask.x,label:'Podnieś',y:565},own=s.players.find(q=>q.id===max(0,me))||s.players[0]
  if(to&&abs(own.x-to.x)>58){const [x,y]=spot(to.x,to.y||430),b=calm?0:sin(t/12)*4*u;L(to.label,x,y+b,max(16,19*u),'#ffe08a');poly('#ffe08a',x-7*u,y+b+9*u,x+7*u,y+b+9*u,x,y+b+18*u)}
 }
 // ---- What is said over the play sits above whoever says it.
 const spot=(x,y)=>{const c=BrawlView.cam();return [W/2+(x-c.x)*c.z,H/2+(y-c.y)*c.z]}
 function mouth(s,who,by){
  const e=s.saga.eve?.kids.find(k=>k.k===who)||s.saga.last?.cast.find(q=>q.k===who);if(who==='cesarz'&&s.saga.last)who='ja'
  const p=e?{x:e.x,y:e.y,h:['miko','tosia','dzieci','nowa'].includes(who)?46:who==='kowal'?88:66}:s.players.find(q=>by>=0?q.id===by:who==='mistrz'?q.kind==='mistrz':who==='ja'&&s.roster[q.id])
  return p&&spot(p.x,p.y-p.h-34)
 }
 function wrap(text,w){const out=[''];for(const q of text.split(' ')){const n=(out.at(-1)+' '+q).trim();if(g.measureText(n).width>w&&out.at(-1))out.push(q);else out[out.length-1]=n}return out}
 function bubble(s,q,u){
  const [who,text]=SagaStory.lines[q.k][q.i]||[];if(!text)return
  const names=s.roster.map(r=>r.name),at=who==='opis'?null:mouth(s,who,q.by),size=max(16,19*u)
  g.font=Look.font(size);const rows=wrap(Lang.t(SagaStory.tell(text,names)),min(W*.5,330*u)),w=max(...rows.map(r=>g.measureText(r).width))+30*u,h=rows.length*size*1.22+16*u
  // Over the edge the words stand beside him, or under him on an upright phone: never on the scarf.
  const under=at&&s.saga.edge&&W<H;if(under)at[1]+=100*BrawlView.cam().z+h;else if(at&&s.saga.edge){at[0]+=w*.5+26*u;at[1]+=(kit.touch?4:30)*u}
  const room=kit.touch&&W>H&&!s.saga.edge?W*.62:W-10,x=at?max(w/2+10,min(room-w/2,at[0])):W/2,y=at?max(h+52*u,min(H*.72,at[1]-12*u)):H*.3,k=calm?1:min(1,q.t/7)
  g.save();g.globalAlpha=k;g.translate(x,y);g.scale(.9+.1*k,.9+.1*k)
  if(!at){World.soft(g,0,-h/2,w*.7,h,'#0a0612',.7)}
  else{g.fillStyle='#0a061288';g.beginPath();g.roundRect(-w/2+2,-h+4,w,h,10*u);g.fill();g.fillStyle='#fbf0d8';g.beginPath();g.roundRect(-w/2,-h,w,h,10*u);g.fill();const d=max(-w/2+18*u,min(w/2-18*u,at[0]-x));if(under)poly('#fbf0d8',d-8*u,1-h,d+8*u,1-h,d,-h-10*u);else poly('#fbf0d8',d-8*u,-1,d+8*u,-1,d,10*u)}
  g.font=Look.font(size);g.textAlign='center';g.fillStyle=at?'#2a1a22':'#fff0c4';rows.forEach((r,i)=>g.fillText(r,0,-h+size*1.05+7*u+i*size*1.22));g.restore();g.globalAlpha=1
 }
 // One short word at the hero says which gesture is wanted. The button on a phone breathes along.
 const gestures={tap:'SZARFA',hold:'SZARFA: trzymaj',spin:'SZARFA: przytrzymaj i puść',go:'Puść'}
 function press(s,me,k,L,u){
  const p=s.players.find(q=>q.id===max(0,me)&&!q.dead)||s.players[0],[x,y]=spot(p.x-(s.saga.edge?64:0),p.y+36),b=calm?0:sin(t/9)*2*u
  L(gestures[k],max(110*u,min(W-110*u,x)),y+b,max(15,17*u),'#ffe08a')
  if(!kit.touch){const X=max(110*u,min(W-110*u,x)),Y=y+b+18*u;g.fillStyle='#fbf0d8';g.beginPath();g.roundRect(X-12*u,Y-12*u,24*u,24*u,5*u);g.fill();L('E',X,Y+6*u,16*u,'#2a1a22','center',null)}
 }
 // Two things worth seeing up close: which way the cup stands, and how he writes.
 let shown=0
 function props(q,u){
  const e=q.eve,k=e.paper?'list':e.k==='tea'&&e.n<4?'cup':'';shown=k?min(1,shown+.08):0;if(!k)return
  const x=W-92*u-(kit.touch?20*u:0),y=112*u;g.save();g.translate(x,y);g.globalAlpha=shown
  if(k==='cup'){World.soft(g,0,0,120*u,120*u,'#0a0612',.55);g.fillStyle='#6a4a4a';g.beginPath();g.arc(0,0,62*u,0,PI*2);g.fill();g.save();g.clip();rect('#4a2f38',-70*u,24*u,140*u,60*u);World.soft(g,0,0,70*u,60*u,'#ffc588',.6);cup(0,26*u,1.75*u,e.cup);g.restore();g.strokeStyle='#dcb871';g.lineWidth=3*u;g.beginPath();g.arc(0,0,62*u,0,PI*2);g.stroke()}
  else{g.rotate(-.05);g.fillStyle='#0a061266';g.fillRect(-66*u,-62*u,138*u,136*u);g.fillStyle='#f6e8c8';g.fillRect(-70*u,-68*u,138*u,136*u);script(Lang.t('Na jutro'),-56*u,-40*u,17*u,'#8a5a44');['ryż','rzodkiew','rozwaga'].forEach((v,i)=>script(Lang.t(v),-52*u,(-8+i*28)*u,24*u,'#2a1a22'))}
  g.restore();g.globalAlpha=1
 }
 // His hand: every r drags a tail behind it.
 function script(text,x,y,size,col){
  g.font='italic 400 '+size+'px "Segoe Script","Bradley Hand","Snell Roundhand",Georgia,serif';g.textAlign='left';g.fillStyle=col;g.fillText(text,x,y);g.strokeStyle=col;g.lineWidth=size*.07;g.lineCap='round'
  ;[...text].forEach((c,i)=>{if(c!=='r')return;const a=x+g.measureText(text.slice(0,i)).width+size*.12;g.beginPath();g.moveTo(a,y);g.quadraticCurveTo(a-size*.05,y+size*.42,a-size*.42,y+size*.3);g.stroke()})
 }
 // The name of a place settles over the view like the title of a chapter.
 function landing(L,u,k){
  const y=H*(!kit.touch?.27:W>H?.4:.2),size=min(50*u,W/card.t.length*1.15),w=min(W*.42,card.t.length*size*.42)*min(1,(1-k)*5),c=World.look()?.light||cream
  const q=g.createLinearGradient(W/2-w,0,W/2+w,0);q.addColorStop(0,c+'00');q.addColorStop(.5,c);q.addColorStop(1,c+'00')
  World.soft(g,W/2,y,W*.42,96*u,'#0a0612',.6);g.fillStyle=q;g.fillRect(W/2-w,y+22*u,w*2,2*u);g.fillRect(W/2-w*.6,y-size-14*u,w*1.2,1.4*u)
  L(card.t,W/2,y,size,'#fff6e0','center',null);if(card.s)L(card.s,W/2,y+50*u,17*u,c,'center',null)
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
  const d=x>p.x?1:-1,X=d>0?W-(kit.touch?W*.46:30):30,Y=H*.48,k=sin(t/14)*4*u;g.globalAlpha=.85;for(const [c,m] of [[ink,7],['#ffd98a',3]]){g.strokeStyle=c;g.lineWidth=m*u;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(X-d*7*u+d*k,Y-13*u);g.lineTo(X+d*4*u+d*k,Y);g.lineTo(X-d*7*u+d*k,Y+13*u);g.stroke()}g.globalAlpha=1
 }
 function event(s,e){
  if(e.t==='place'){const c=SagaData.places[e.k];card={t:c.name,s:!['hill','town','snow'].includes(c.sky)?'':Saga.dark(s.world)?'Noc':'Dzień',col:'#ffd23f',life:170,max:170,land:1}}
  if(e.t==='bell')rung[e.n]=t
  if(e.t==='relic'){const r=SagaMore.relics[e.k];card={t:r[0],s:'Relikwia: '+r[1]+'. Zmienisz ją przy latarni.',col:'#a9dcae',life:190,max:190}}
  if(e.t==='done')card={t:'Zlecenie wykonane',s:'Na tablicy czeka następne',col:'#a9dcae',life:110,max:110}
  if(e.t==='name'){const d=SagaData.foes[e.k];card={t:d.title,s:d.sub,col:d.col,life:150,max:150}}
  if(e.t==='clear')card={t:'Ocena '+e.k,s:({S:'Bez zadrapania',A:'Świetna walka',B:'Droga wolna',C:'Ledwo, ale droga wolna'})[e.k]+(e.n?` · +${e.n} monet`:''),col:({S:'#ffd23f',A:'#a9dcae',B:'#8fd6ff',C:'#e9d9cf'})[e.k],life:100,max:100}
 }
 return {curtain,backdrop,behind,front,lens,mind,hat,portrait,hud,event,setCalm:v=>{calm=v;World.calm(v)},clear:()=>{card=null}}
})()
