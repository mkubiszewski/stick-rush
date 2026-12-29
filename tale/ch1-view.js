'use strict'
// Pictures of chapter 1.
{
const {sin,cos,PI,min,max,abs,floor}=Math
const wood=['#8a6f55','#6b533f','#4a392e','#33272a'],warm='#ffd592'
const beam=(v,c,w,...p)=>{v.line('#1d1820',w+3,...p);v.line(c,w,...p);v.line('#ffe6b022',max(1,w*.25),...p)}
const plank=(v,x,y,w,h,c=wood[0])=>{v.rect('#1d1820',x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#ffe9c033',x,y,w,2)}
// White foam in the shape of whatever is really there. Whoever sees badly draws this.
function pier(v,s,x,y,w=230){
 const sharp=s.world.f.glasses,{g}=v
 if(sharp){
  for(let r=0;r<9;r++)for(let i=0;i<6;i++){const k=v.hash(r*7+i+x),a=x-w/2-r*5+i*(w+r*10)/6+(r%2)*9;v.rect(v.mix('#8d8f92','#5c6470',k),a,y+r*26,(w+r*10)/6-3,23);v.rect('#ffffff22',a,y+r*26,(w+r*10)/6-3,3)}
  v.poly('#a9aba6',x-w/2-6,y+5,x+w/2+6,y+5,x+w/2-4,y-7,x-w/2+4,y-7)
 }
 for(let i=0;i<30;i++){const k=v.hash(i+3),a=x-w*.62+(i%10)*w*.137,b=y+(sharp?120:-6)+floor(i/10)*46+sin(v.t/26+i*1.7)*7;v.soft('#f7fbfb',a,b,60+k*30,34+k*14,sharp?.4:.72)}
}
// ---- Things
const things={
 crane(v,q,s){
  const x=q.x-330,y=600,hang=s.players.find(p=>p.hold==='rope'),hx=q.x+30,top=60
  beam(v,wood[2],20,x-90,900,x,top+40);beam(v,wood[2],20,x+90,900,x,top+40);beam(v,wood[1],13,x-60,640,x+60,640);beam(v,wood[1],13,x-34,360,x+34,360)
  beam(v,wood[1],18,x-60,top+60,hx+30,top);beam(v,wood[2],9,x,top-60,hx,top+4);beam(v,wood[2],9,x,top-60,x-60,top+60)
  v.disc('#2a2028',hx,top+12,14);v.disc(wood[0],hx,top+12,9)
  const sway=sin(v.t/40)*8,to=hang?[hang.x+6,hang.y-hang.h*1.18]:[hx+sway,330];v.line('#2a2028',4,hx,top+20,...to);v.line('#c9ae83',2,hx,top+20,...to)
  if(!hang)v.line('#2a2028',5,to[0],to[1],to[0]-6,to[1]+10,to[0]+4,to[1]+18,to[0]+9,to[1]+9)
  v.poly('#b8402f',hx+30,top-2,hx+30,top+34,hx+88+sin(v.t/16)*8,top+14)
 },
 ladder(v,q){for(const d of [-13,13])beam(v,'#a88758',6,q.x+d,q.y-36,q.x+d,q.y+q.len);for(let y=q.y-24;y<q.y+q.len;y+=24)beam(v,'#c4a372',4,q.x-13,y,q.x+13,y)},
 doorprop(v,q){door(v,q.x,q.y,1,-.16)},
 // What a careful man falls with.
 spill(v,q){const {g}=v,x=q.x,y=q.y;v.poly('#1d1820',x-34,y,x-40,y-26,x+26,y-26,x+30,y);v.poly('#7a4f35',x-31,y-2,x-36,y-23,x+23,y-23,x+27,y-2);v.poly('#8f6040',x-38,y-25,x-54,y-52,x+8,y-54,x+24,y-26);v.poly('#c9a27c',x-34,y-27,x-47,y-48,x+5,y-50,x+20,y-28)
  v.line('#1d1820',11,x+44,y-6,x+84,y-7);v.line('#d8b27c',8,x+46,y-6,x+82,y-7);v.disc('#23262e',x+112,y-13,15);v.rect('#23262e',x+97,y-15,30,14);v.rect('#6c7686',x+99,y-26,26,4)
  g.fillStyle='#e9d3a2';g.beginPath();g.moveTo(x-20,y-24);g.quadraticCurveTo(x-74,y-30,x-104,y-2);g.lineTo(x-60,y-1);g.quadraticCurveTo(x-34,y-14,x-8,y-22);g.fill();for(let i=0;i<5;i++)v.disc('#c4583c',x-88+i*17,y-8-i*3,2.6)},
 // One room of a house at the address zero, open to the audience. It leaves in five pieces.
 dom(v,q,s){
  const n=q.gone,x=q.x,y=600,{g}=v,l=x-210,r=x+250,top=y-250
  if(n<1){v.rect('#2b2226',l,top,460,250);for(let i=0;i<12;i++){v.rect(v.mix('#a2584a','#7f4540',v.hash(i)),l+5+i*37.6,top+4,35.5,246)}
   for(let i=0;i<9;i++)for(let j=0;j<4;j++)v.disc('#e9c58a44',l+34+i*48+(j%2)*22,top+40+j*46,4)}
  else for(let i=0;i<7;i++)beam(v,wood[1],9,l+i*76,y,l+i*76,top+6)
  if(n<2){const a=x+30,b=top+52;plank(v,a-46,b-6,104,92,'#5a4034');v.rect('#cfe0e2',a-38,b+2,88,76);v.rect('#fff3cf',a-38,b+46,88,32);v.rect('#5a4034',a+3,b,6,80);v.rect('#5a4034',a-40,b+36,92,5);v.poly('#f0e2c6',a-44,b-4,a-10,b-4,a-34,b+60,a-44,b+66);v.poly('#f0e2c6',a+56,b-4,a+20,b-4,a+44,b+60,a+56,b+66)}
  if(n<3){v.poly('#2b2226',l-46,top+10,l+30,top-84,r-30,top-84,r+46,top+10);for(let j=0;j<4;j++)for(let i=0;i<16;i++){const a=l-30+j*17+i*(520-j*34)/16;v.rect(v.mix('#5f7484','#465666',v.hash(i+j*19)),a,top-14-j*23,(520-j*34)/16-2,21)}plank(v,r-90,top-128,34,56,'#8a5a48')
   if(!v.calm)for(let i=0;i<5;i++){const k=((v.t/90+i/5)%1);v.soft('#e8e4dc',r-73+k*40,top-132-k*120,14+k*34,12+k*26,.45*(1-k))}}
  else beam(v,wood[1],11,l-6,top+6,r+6,top+6)
  if(n<4){plank(v,l+34,y-150,120,9);for(let i=0;i<5;i++){v.rect(['#e6dcc4','#5d8a8c','#d6a24a','#c25a44','#e6dcc4'][i],l+42+i*22,y-150-22+(i%2)*6,15,22-(i%2)*6)}v.rect('#4a392e',l+48,y-214,74,46);v.rect('#e8d9b4',l+53,y-209,64,36);v.poly('#7f98a0',l+53,y-173,l+117,y-173,l+117,y-186,l+53,y-182)
   // Somebody in the picture, holding a lamp.
   v.disc('#4a392e',l+86,y-197,5);v.rect('#4a392e',l+82,y-192,8,18);v.disc('#ffcf6a',l+97,y-190,4)}
  v.glow(warm,x+60,y-150,230,.3)
  const w=s.players.find(p=>p.hold==='table'),tx=w?w.x:x+50,ty=w?w.y-w.h-8:y
  const c='#7a5038';v.rect('#1d1820',tx-64,ty-50,128,10);v.rect(c,tx-62,ty-49,124,7);if(!w)for(const d of [-50,50])beam(v,c,7,tx+d,ty-42,tx+d,ty)
  v.poly('#f3ead6',tx-40,ty-50,tx+52,ty-50,tx+44,ty-32,tx+18,ty-41,tx-8,ty-31,tx-30,ty-41)
  v.disc('#38404e',tx+20,ty-63,14);v.poly('#38404e',tx+30,ty-68,tx+48,ty-78,tx+46,ty-70,tx+33,ty-58);g.strokeStyle='#38404e';g.lineWidth=3;g.beginPath();g.arc(tx+20,ty-76,9,PI,0);g.stroke()
  for(const d of [-34,-14]){v.rect('#fff8e6',tx+d,ty-62,13,12);v.rect('#c4583c',tx+d,ty-57,13,2)}
  if(!v.calm)for(let i=0;i<4;i++){const k=(v.t/80+i/4)%1;v.soft('#ffffff',tx+49+sin(k*6)*6,ty-80-k*50,7+k*10,8+k*12,.5*(1-k))}
  for(const d of [-70,120])if(n<5||d<0){const a=x+d-60;plank(v,a,y-30,40,6,c);beam(v,c,4,a+5,y-24,a+3,y);beam(v,c,4,a+35,y-24,a+37,y)}
  v.label('0',l-4,top+72,46,'#ffd592')
 },
 // The hut of the Watch: one wall of marks, one table, two cups.
 hut(v,q,s){
  const x=q.x,y=600,l=x-250,{g}=v
  v.rect('#201b24',l,y-190,290,190);for(let i=0;i<11;i++)v.rect(v.mix('#6d5646','#574438',v.hash(i+4)),l+4+i*26,y-188,24,188)
  // Tallies. Next to some of them somebody has drawn two little shoes.
  for(let r=0;r<6;r++)for(let i=0;i<9;i++){const a=l+22+i*17,b=y-166+r*17;if(i%5===4)v.line('#f0e0bcaa',1.6,a-58,b+11,a-8,b+1);else v.line('#f0e0bcbb',1.6,a,b,a+1,b+11);if((r*9+i)%11===7)for(const d of [0,7])v.poly('#ffffff',a+4+d,b+12,a+4+d,b+7,a+7+d,b+9,a+10+d,b+12)}
  v.poly('#201b24',l-26,y-184,l+20,y-236,x+150,y-236,x+196,y-184);for(let j=0;j<3;j++)for(let i=0;i<13;i++)v.rect(v.mix('#4a5a6a','#37444f',v.hash(i+j*13)),l-14+j*15+i*(424-j*30)/13,y-200-j*17,(424-j*30)/13-2,15)
  beam(v,wood[1],10,x+170,y,x+170,y-190);v.glow('#ffb45e',x+70,y-120,240,.5)
  const lx=x+70,ly=y-158+sin(v.t/50)*2;v.line('#201b24',2,lx,y-190,lx,ly-14);v.rect('#7a2a22',lx-10,ly-14,20,5);v.rect('#ffdf9a',lx-8,ly-9,16,19);v.rect('#7a2a22',lx-10,ly+10,20,4)
  const c='#7a5038',t=x-30;v.rect(c,t-46,y-44,100,7);for(const d of [-38,46])beam(v,c,6,t+d,y-38,t+d,y)
  v.rect('#f6efe0',t-26,y-57,12,13);v.rect('#b8402f',t-26,y-52,12,2);v.rect('#f6efe0',t+10,y-57,12,13);v.rect('#b8402f',t+10,y-52,12,2)
  if(!v.calm)for(let i=0;i<3;i++){const k=(v.t/90+i/3)%1;v.soft('#ffffff',t+16+sin(k*6)*4,y-60-k*36,5+k*8,6+k*8,.4*(1-k))}
  plank(v,x+56,y-30,54,6,c);beam(v,c,5,x+62,y-24,x+60,y);beam(v,c,5,x+104,y-24,x+106,y)
 },
 wagon(v,q){
  const {x}=q,y=600,r=-(q.x-2600)/24
  plank(v,x-150,y-50,300,14,'#7a5a40');for(let i=0;i<4;i++)plank(v,x-140+i*6,y-62-i*11,270-i*12,10,wood[i%2])
  for(const d of [-100,100]){v.disc('#1d1820',x+d,y-24,27);v.disc(wood[1],x+d,y-24,22);v.disc('#1d1820',x+d,y-24,16);for(let i=0;i<4;i++){const a=i*PI/4-r;v.line(wood[0],3.5,x+d-cos(a)*20,y-24-sin(a)*20,x+d+cos(a)*20,y-24+sin(a)*20)}}
  beam(v,wood[1],6,x+140,y-46,x+230,y-40);v.glow('#ff7a4a',x-150,y-90,80,.5);v.disc('#ff8a5a',x-150,y-84,8)
 },
 plankold(v,q){const x=q.x,y=q.y;plank(v,x-60,y-7,120,8,'#75695e');for(let i=0;i<9;i++)v.line('#efe2c4',1.5,x-40+i*9,y-5,x-38+i*9,y-1);v.soft('#ffe2a0',x,y-6,80,20,.25)},
 lamppost(v,q){const x=q.x,y=q.y;beam(v,wood[2],8,x,y,x,y-170);beam(v,wood[2],5,x,y-164,x+30,y-164);v.glow('#ff6a4a',x+30,y-140,120,.5);v.rect('#a8281e',x+20,y-156,20,28);v.rect('#ff9a6a',x+24,y-152,12,20)}
}
function door(v,x,y,k=1,tilt=0){const {g}=v;g.save();g.translate(x,y);g.rotate(tilt);g.scale(k,k);v.rect('#1d1820',-23,-96,46,97);v.rect('#3f7a72',-20,-93,40,91);v.rect('#335f5a',-14,-86,28,32);v.rect('#335f5a',-14,-46,28,36);v.disc('#e8c15a',13,-44,3.4);v.rect('#f3ead6',-9,-78,18,12);v.poly('#c4583c',-5,-68,0,-76,5,-68);g.restore()}

// The dream: a round moon, a floor of clouds, and a lamp that lights up at every ring somebody has touched.
const dreaming=s=>Arenas.maps[s.map].id==='ch1.c'
function dream(v,s){
 const {g}=v;if(!v.calm)for(let i=0;i<46;i++){const x=v.l+((v.hash(i)*2000-v.cam.x*.12)%2000+2000)%2000*(v.r-v.l)/2000;v.disc('#fff3cf',x,v.top+v.hash(i+50)*(v.low-v.top)*.6,.8+1.4*v.hash(i+9)*(.6+.4*sin(v.t/20+i)))}
 const mx=v.l+(v.r-v.l)*.68,my=v.top+(v.low-v.top)*.27;v.soft('#ffe9b8',mx,my,260,260,.35);v.disc('#fff3d4',mx,my,58);v.disc('#f4dfae',mx-16,my-12,12);v.disc('#f4dfae',mx+18,my+14,8)
 for(const [x,y] of Arenas.maps[s.map].hooks){const on=s.saga.lit?.includes(x);if(x<v.l-200||x>v.r+200)continue
  if(on)v.soft('#ffc96a',x,y+24,170,170,.6);v.rect('#7a2a22',x-13,y+20,26,5);v.rect(on?'#fff0b4':'#5f5a72',x-11,y+25,22,26);v.rect('#7a2a22',x-13,y+51,26,5)}
 for(let j=0;j<2;j++)for(let i=floor(v.l/150)-1;i<v.r/150+1;i++){const k=v.hash(i*3+j);v.soft(j?'#cfd6ec':'#8d98c0',i*150+k*80+sin(v.t/70+i)*14,640+j*50-k*36,160,70,.9)}
}
function clouds(v,s){
 for(const [x,at] of s.saga.puff||[]){const k=(s.saga.time-at)/40;if(k<1)for(let i=-2;i<3;i++)v.soft('#ffffff',x+i*46*(1+k),650-k*50+abs(i)*12,60+k*50,34+k*20,.8*(1-k))}
 for(let i=floor(v.l/190)-1;i<v.r/190+1;i++){const k=v.hash(i*7);v.soft('#e9edf8',i*190+k*90-sin(v.t/60+i)*18,735-k*34,200,80,.92)}
}
SagaView.add('ch1',{
 bare:dreaming,still:dreaming,
 sky:(s,b)=>dreaming(s)||s.saga.b?.k==='wieczor'||b?.k==='budka'?{k:'tail',night:true}:'tail',
 props:things,
 far(v,s,b){if(Arenas.maps[s.map].id==='ch1.b')v.stars(9,{wink:s.saga.wink&&s.saga.time-s.saga.wink<130?s.saga.time-s.saga.wink:-1,which:2,k:b?.k==='wieczor'?min(1,max(0,(b.t-30)/60)):1})},
 behind(v,s,b){
  if(dreaming(s))return dream(v,s)
  const id=Arenas.maps[s.map].id
  if(id==='ch1.a'&&v.r>5700&&v.l<6700)pier(v,s,6165,820,250)
  // Red rags mark the end of the country.
  const e=Arenas.maps[s.map].id==='ch1.b'?520:floor((s.saga.edge||640)/160)*160
  for(const d of [10,58]){beam(v,'#5a4234',5,e+d,600,e+d-3,556);}
  const w=sin(v.t/14)*4;v.line('#b8402f',3,e+8,566,e+34,574+w*.4,e+56,566);for(let i=0;i<4;i++)v.poly('#d8452f',e+12+i*11,568+(i%3)*2,e+20+i*11,569+(i%2)*2,e+15+i*11+w*.5,584+(i%2)*4)
  // Boards about to be lifted tremble and show their nails.
  if(s.saga.edgeHot)for(let i=0;i<2;i++){const e=(floor(s.saga.edge/160)+i)*160;v.soft('#ffcf8a',e+80,604,100,16,.35+.3*sin(v.t/4))}
 },
 front(v,s,b){
  if(dreaming(s))return clouds(v,s)
  if(b?.k==='sen'&&b.t<150&&!v.calm)for(let i=0;i<3;i++){const k=(b.t/70+i/3)%1;v.label('z',s.players[0].x+14+k*30,520-k*60,12+k*14,'#fff6dd')}
 }
})
SagaView.door=door
}
