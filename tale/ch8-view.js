'use strict'
// The pier, shared with chapter 7. Layout and arguments: see the functions; every option may be left out.
const Pier=(()=>{
 const {sin,cos,PI,min,max,abs,floor}=Math,ink='#1b1a20'
 const own={stone:['#b4ad90','#807e6a','#454a44'],moss:['#6f8a3a','#9fb04a','#d0cc6a','#455f34'],wood:['#c9a06a','#8a6140','#3a2822'],cloth:['#f8f2de','#7fa0a4','#c8643c','#e0b450'],light:'#fff3c0',lamp:'#ffd98a',tone:['#a4b3c1','#7c90a4','#546a82','#33465c']}
 // Another sky may have a shorter palette; what it lacks comes from here.
 const look=v=>{const k={...own,...(v.look?.()||{})};for(const n of ['stone','moss','wood','cloth','tone'])k[n]=own[n].map((c,i)=>k[n]?.[i]||c);return k}
 const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#ffffff2c',max(1,w*.24),...p)}
 const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.6,y-1.6,w+3.2,h+3.2);v.rect(c,x,y,w,h);v.rect('#ffffff2c',x,y,w,2.4)}
 const dim=(v,c,p)=>p.night?v.mix(c,p.tone[2],.42):c
 function prop(v,k,q){const g=v.g;g.save();Props[k](v,q);g.restore();g.globalAlpha=1}
 // Rough courses of stone, never two alike.
 function wall(v,p,x,y,w,h,seed=1){v.rect(ink,x-2,y-2,w+4,h+3);v.rect(p.stone[2],x,y,w,h);const rows=Math.round(h/19),rh=h/rows
  for(let r=0;r<rows;r++){let a=x+2,i=0;while(a<x+w-2){let l=24+v.hash(r*13+i*3+seed)*30;if(x+w-2-a-l<16)l=x+w-2-a;const c=v.mix(p.stone[0],p.stone[1],.15+.75*v.hash(r*7+i+seed));v.rect(c,a,y+r*rh+1.5,l-2.5,rh-2.5);v.rect(p.light+'30',a,y+r*rh+1.5,l-2.5,2);a+=l;i++}}
 }
 function windowAt(v,p,x,y,w,h,lit){
  box(v,p.wood[1],x-w/2-5,y-5,w+10,h+10);v.rect(lit?v.mix(p.lamp,'#ffffff',.25):v.mix(p.tone[2],p.light,.25),x-w/2,y,w,h);if(lit)v.glow(p.lamp,x,y+h/2,w*2,.45)
  v.rect(p.wood[1],x-2,y,4,h);v.rect(p.wood[1],x-w/2,y+h*.45,w,3.5);const c=dim(v,p.cloth[0],p);v.poly(c,x-w/2,y,x-w*.12,y,x-w/2,y+h*.55);v.poly(c,x+w/2,y,x+w*.12,y,x+w/2,y+h*.55)
  box(v,p.wood[0],x-w/2-8,y+h+6,w+16,6);for(let i=0;i<5;i++){v.line(p.moss[i%3],2,x-w/2+4+i*w/5,y+h+6,x-w/2+6+i*w/5,y+h-4-v.hash(i+x)*7);v.disc(dim(v,p.cloth[2+i%2],p),x-w/2+6+i*w/5,y+h-5-v.hash(i+x)*7,3)}
 }
 // Dorota's house: thick walls, a turf roof to walk on, one door, one bench, one window on each side.
 function house(v,x,y,o={}){
  const p=look(v),l=x-230,r=x+230,top=y-168,lit=o.lit??(p.night?1:0),{g}=v
  // Chimney with the smell of cabbage.
  wall(v,p,x+118,y-262,44,64,5);box(v,p.stone[0],x+112,y-268,56,9);if(!v.calm&&lit)for(let i=0;i<5;i++){const k=(v.t/130+i/5)%1;v.soft(p.night?'#aebcb8':'#ffffff',x+140-k*70,y-274-k*110,10+k*32,9+k*24,.4*(1-k))}
  wall(v,p,l,top,460,168,3)
  v.poly(ink,l-20,top+7,x-192,y-211,x+192,y-211,r+20,top+7);v.poly(v.mix(p.moss[3],ink,.2),l-15,top+4,x-190,y-207,x+190,y-207,r+15,top+4)
  for(let j=0;j<3;j++)for(let i=0;i<30;i++){const a=l-8+j*10+i*(476-j*20)/29,b=top+4-j*13;v.line(p.moss[(i+j)%3],2.6,a,b,a+3*sin(i+v.t/50),b-11-v.hash(i+j*31)*9)}
  for(let i=0;i<24;i++){const a=x-186+i*16;v.line(p.moss[i%3],2.4,a,y-206,a+2+sin(v.t/40+i)*2,y-214-v.hash(i)*7);if(i%5===2)v.disc(dim(v,p.cloth[(i/5|0)%2+2],p),a+2,y-215-v.hash(i)*6,2.6)}
  box(v,p.wood[1],l-12,top+4,484,9)
  windowAt(v,p,x-156,y-122,58,48,lit);windowAt(v,p,x-34,y-122,58,48,lit)
  // The door, worn at the height of one hand.
  const d=x+90;box(v,p.stone[0],d-39,y-128,78,128);if(o.open){v.rect('#3a2418',d-31,y-120,62,120);v.rect('#e8a653',d-27,y-116,54,116);v.glow('#ffcf7a',d,y-60,150,.6);box(v,'#7a5038',d-20,y-60,40,6);v.rect('#7a5038',d-16,y-54,4,54);v.rect('#7a5038',d+12,y-54,4,54);box(v,'#b8402f',d-6,y-72,11,11);box(v,'#7f5a3c',d-24,y-98,48,5);for(let i=0;i<4;i++)v.rect(['#f3e6c8','#4f8f86','#c25a44','#e0b450'][i],d-20+i*11,y-109,8,11);v.poly(ink,d+31,y-122,d+62,y-114,d+62,y+2,d+31,y);v.poly(dim(v,'#4f7d8a',p),d+33,y-118,d+59,y-111,d+59,y-1,d+33,y-2)}
  else{v.rect(dim(v,'#4f7d8a',p),d-31,y-120,62,120);for(let i=1;i<4;i++)v.rect('#00000033',d-31+i*15.5,y-120,2,120);box(v,p.wood[1],d-31,y-94,62,7);box(v,p.wood[1],d-31,y-34,62,7);v.disc('#e8c15a',d+21,y-58,4)}
  if(lit){v.glow(p.lamp,d+54,y-128,90,.5)}prop(v,'lantern',{x:d+54,y:y-112,on:lit})
  // White shoes that have been used for what shoes are for.
  if(!o.noshoes){v.g.globalAlpha=1;for(const k of [0,17])v.poly(dim(v,'#c9c2b0',p),d-66+k,y,d-66+k,y-10,d-60+k,y-7,d-52+k,y-4,d-52+k,y)}
  bench(v,x-140,y)
 }
 function bench(v,x,y){prop(v,'bench',{x,y,w:92})}
 function neighbour(v,x,y,o={}){
  const p=look(v),lit=o.lit??(p.night?1:0),{g}=v,l=x-140
  wall(v,p,l,y-150,280,150,9);v.poly(ink,l-24,y-144,x-10,y-240,x+14,y-240,l+304,y-144);for(let j=0;j<5;j++)for(let i=0;i<14-j*2;i++){const w=(300-j*46)/(14-j*2);v.poly(v.mix(dim(v,'#8a5a48',p),p.stone[1],.2+.4*v.hash(i+j*17)),l-14+j*23+i*w,y-148-j*18,l-14+j*23+i*w+w-2,y-148-j*18,l-12+j*23+i*w+w-2,y-165-j*18,l-12+j*23+i*w,y-165-j*18)}
  windowAt(v,p,x-70,y-108,50,42,lit);const d=x+52;box(v,p.stone[0],d-34,y-112,68,112);v.rect(lit?'#e8a653':'#4a3a30',d-26,y-104,52,104);if(lit)v.glow('#ffcf7a',d,y-54,110,.5)
  if(o.door===1&&SagaView.door)SagaView.door(v,d+1,y+1,1.12,0)
  else for(let i=0;i<5;i++){const s=sin(v.t/24+i)*3;v.poly(dim(v,i%2?'#c8643c':'#b4522e',p),d-28+i*11,y-104,d-16+i*11,y-104,d-15+i*11+s,y-6,d-27+i*11+s,y-8)}
  box(v,p.wood[1],d-34,y-110,68,6)
 }
 function pole(v,x,y,h){const p=look(v);beam(v,p.wood[1],8,x,y,x,y-h);beam(v,p.wood[1],5,x-14,y-h+3,x+14,y-h+3)}
 // Sheets hang almost to the grass. Whoever stands behind them is not there.
 function washing(v,x0,x1,y,o={}){
  const p=look(v),h=o.h||130,n=o.n??3,dip=o.dip||0,sd=o.seed||1,w=(x1-x0)/n,cols=[p.cloth[0],p.cloth[1],p.cloth[0],p.cloth[3],p.cloth[2]].map(c=>dim(v,c,p)),at=u=>y-h+4*(9+dip)*u*(1-u)
  if(!o.nopole){pole(v,x0,y,h+4);pole(v,x1,y,h+4)}
  const pts=[];for(let i=0;i<=16;i++)pts.push(x0+(x1-x0)*i/16,at(i/16));v.line(ink,3.4,...pts);v.line('#d8cba6',1.6,...pts)
  for(let i=0;i<n;i++){if(o.gone?.includes(i))continue
   const a=x0+i*w+8,b=a+w-15,c=cols[(i+sd)%5],up=u=>at((a+(b-a)*u-x0)/(x1-x0)),blow=u=>sin(v.t/26+i*1.3+u*3)*5*(v.calm?0:1),low=y-(o.low??26)-(i*7+sd*5)%16
   const sheet=(col,g0)=>{v.g.fillStyle=col;v.g.beginPath();for(let k=0;k<=6;k++)v.g.lineTo(a+(b-a)*k/6,up(k/6)-g0);for(let k=6;k>=0;k--)v.g.lineTo(a+(b-a)*k/6+blow(k/6)+4,low+sin(k*1.9+v.t/30+i)*4+g0);v.g.closePath();v.g.fill()};sheet(ink,2);sheet(c,0)
   for(let k=1;k<5;k++){const X=a+(b-a)*k/5;v.line('#00000018',3,X,up(k/5)+4,X+blow(k/5)+3,low-6)}if((i+sd)%5===1||(i+sd)%5===4){v.line('#ffffff66',4,a+3,low-14,b+blow(1),low-14)}
   for(const u of [.08,.92])box(v,'#b98a4c',a+(b-a)*u-2,up(u)-8,4,12)}
 }
 function cabbage(v,x,y,s=1){prop(v,'cabbage',{x,y,s})}
 function garden(v,x0,x1,y,o={}){
  const p=look(v),n=o.n??6;v.g.fillStyle=ink;v.g.beginPath();v.g.ellipse((x0+x1)/2,y+1,(x1-x0)/2+14,13,0,PI,0);v.g.fill();v.g.fillStyle=v.mix(p.wood[2],p.stone[2],.3);v.g.beginPath();v.g.ellipse((x0+x1)/2,y+1,(x1-x0)/2+11,10,0,PI,0);v.g.fill()
  for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n;if(o.gone?.includes(i)){v.disc(p.wood[2],x,y-9,7);continue}cabbage(v,x,y-6,1.05);if(o.hat===i)scarfHat(v,x,y-34)}
  for(const x of [x0-12,x1+12])beam(v,p.wood[1],5,x,y,x,y-26);v.line('#d8cba6',1.6,x0-12,y-22,(x0+x1)/2,y-16,x1+12,y-22)
 }
 function scarfHat(v,x,y){v.poly(ink,x-17,y+10,x-10,y-4,x+10,y-4,x+17,y+10);v.poly('#c8643c',x-14,y+8,x-8,y-2,x+8,y-2,x+14,y+8);v.poly('#c8643c',x+12,y+6,x+24,y+2,x+22,y+13);for(let i=0;i<3;i++)v.disc('#fff3d0',x-7+i*7,y+4,1.6)}
 function scarecrow(v,x,y,o={}){const p=look(v);beam(v,p.wood[1],6,x,y,x,y-100);if(o.gone)return;const s=sin(v.t/40)*2;beam(v,p.wood[1],5,x-34,y-76,x+34,y-76);v.poly(ink,x-28,y-84,x+28,y-84,x+22+s,y-26,x-20+s,y-26);v.poly(dim(v,'#5f7f86',p),x-25,y-81,x+25,y-81,x+19+s,y-29,x-17+s,y-29);v.rect(dim(v,'#e0b450',p),x-6,y-62,13,12);v.disc(ink,x,y-101,15);v.disc(dim(v,'#e6d2a0',p),x,y-101,12.6);for(const d of [-4,5])v.disc(ink,x+d,y-103,1.7);v.line(ink,1.6,x-5,y-95,x+6,y-96);v.poly(ink,x-24,y-108,x+24,y-108,x+10,y-126,x-10,y-126);v.poly(dim(v,'#a87f48',p),x-20,y-110,x+20,y-110,x+8,y-123,x-8,y-123)}
 function well(v,x,y,o={}){prop(v,'well',{x,y,s:1.25});const d=o.down||0;if(d>0)v.line('#d8cba6',2,x+5,y-90,x+5,y-48)}
 // The lamp stands on three courses of stone and is turned by hand.
 function lamp(v,x,y,o={}){
  const p=look(v),on=o.on??1,a=o.a||0,{g}=v,h=y-150
  if(o.beam!==0&&on>.04){const q=g.createLinearGradient(x,0,x-1500,0);q.addColorStop(0,'#ffe6a0');q.addColorStop(1,'#ffe6a000');g.globalAlpha=(p.night?.42:.2)*min(1,on);g.fillStyle=q;const s=v.calm?0:sin(v.t/90)*14;g.beginPath();g.moveTo(x-16,h-12);g.lineTo(x-1500,h-150+s);g.lineTo(x-1500,h+60+s);g.lineTo(x-16,h+12);g.fill();g.globalAlpha=1}
  wall(v,p,x-52,y-34,104,34,2);wall(v,p,x-38,y-62,76,29,4);box(v,p.stone[0],x-44,y-68,88,8)
  for(const d of [-1,1])beam(v,p.wood[1],8,x+d*26,y-68,x+d*15,h+34);beam(v,p.wood[1],5,x-24,y-88,x+20,h+42)
  box(v,p.wood[0],x-31,h+26,62,8)
  if(on>.02)v.glow('#ffd27a',x,h,190,.75*min(1,on));v.poly(ink,x-24,h+28,x-20,h-20,x+20,h-20,x+24,h+28);v.poly(on>.02?v.mix('#8a7a5a','#fff2c0',min(1,on)):'#6d7470',x-20,h+25,x-17,h-18,x+17,h-18,x+20,h+25)
  if(on>.02){v.soft('#ffffff',x,h+6,13,17,.9*min(1,on));v.poly('#ff9a34',x-5,h+16,x-6,h+4,x+sin(v.t/5),h-6-8*on,x+6,h+4,x+5,h+16)}
  for(const d of [-20,-7,7,20])v.line(ink,2.6,x+d,h+26,x+d*.85,h-19);v.poly(ink,x-32,h-17,x-10,h-38,x+10,h-38,x+32,h-17);v.poly(dim(v,'#b85a3a',p),x-27,h-20,x-9,h-35,x+9,h-35,x+27,h-20);v.disc('#d2a24c',x,h-42,5)
  // The crank.
  const cx=x-34,cy=y-84,r=17;v.disc(ink,cx,cy,8);v.disc('#d2a24c',cx,cy,5.6);beam(v,'#8a8f9c',5,cx,cy,cx+cos(a)*r,cy+sin(a)*r);v.disc(ink,cx+cos(a)*r,cy+sin(a)*r,6);v.disc('#c8643c',cx+cos(a)*r,cy+sin(a)*r,4)
 }
 const RX0=2866,RX1=3180,RY=452
 const wire=u=>[RX0+(RX1-RX0)*u,RY+70*u*(1-u)*2],basketAt=u=>{const [x,y]=wire(.08+.84*u);return [x,y+96]}
 function ropeway(v,x0,x1,y,o={}){
  const p=look(v),at=o.at??0,pts=[];for(const x of [x0,x1]){for(const d of [-1,1])beam(v,p.wood[1],8,x+d*24,y,x+d*3,RY-6);beam(v,p.wood[1],5,x-14,y-64,x+14,y-64);beam(v,p.wood[1],8,x-24,RY-4,x+24,RY-4);v.disc(ink,x,RY-6,10);v.disc('#8a8f9c',x,RY-6,7);v.disc(ink,x,RY-6,2.6)}
  for(let i=0;i<=18;i++)pts.push(...wire(i/18));v.line(ink,3.6,...pts);v.line('#c8b48a',1.5,...pts)
  const [bx,by]=basketAt(at);prop(v,'basket',{x:bx,y:by,w:66,on:1});o.load?.(bx,by)
 }
 function table(v,x,y,o={}){prop(v,'table',{x,y,w:220,on:1});const n=o.set??0,k=['bowl','plate','teapot','bowl','cup','cup'],a=[-84,-44,2,46,78,-14];for(let i=0;i<n;i++)prop(v,k[i],{x:x+a[i],y:y-40,n:1})}
 function bell(v,x,y,o={}){prop(v,'bell',{x,y,a:(o.ring||0)*sin(v.now/3)*.5,s:.92})}
 function ladder(v,x,y,len=200){prop(v,'ladder',{x,y,h:len,w:28})}
 // Somebody has measured this carefully.
 function plot(v,x,y){const p=look(v),dirt=v.mix(p.wood[2],p.stone[2],.2);v.g.fillStyle=dirt;v.g.beginPath();v.g.ellipse(x,y+2,120,9,0,PI,0);v.g.fill();v.g.fillStyle=ink;v.g.beginPath();v.g.ellipse(x-20,y-2,22,6,0,0,7);v.g.fill();v.poly(dirt,x+10,y-3,x+30,y-19,x+54,y-3);for(let i=0;i<6;i++)v.disc(p.wood[1],x+18+i*6,y-6-(i%3)*3,2);for(const d of [-118,-60,62,118]){beam(v,p.wood[0],4,x+d,y,x+d,y-24)}v.line('#fff3d0',1.6,x-118,y-20,x-60,y-18,x+62,y-19,x+118,y-20);prop(v,'sign',{x:x+92,y,text:Lang.t('T. K.'),size:15,h:34});beam(v,p.wood[1],4,x+44,y-12,x+50,y-44);v.poly('#8a8f9c',x+36,y-2,x+47,y-3,x+45,y-17,x+39,y-17)}
 function gangway(v,x0,x1,y,o={}){
  const p=look(v),b=o.broken||0,m=(x0+x1)/2;if(!b){box(v,p.wood[0],x0-10,y,x1-x0+24,8);box(v,p.wood[1],x0-10,y+8,x1-x0+24,5);for(let i=0;i<5;i++)v.rect('#00000022',x0+i*(x1-x0)/5,y+1,2,7);return}
  const f=b*70;v.poly(ink,x0-10,y-2,m-14,y+f*.5-1,m-22,y+f*.5+12,x0-10,y+13);v.poly(p.wood[0],x0-8,y,m-18,y+f*.5+1,m-25,y+f*.5+9,x0-8,y+10);v.poly(ink,x1+12,y-2,m+18,y+f*.62-1,m+26,y+f*.62+12,x1+12,y+13);v.poly(p.wood[0],x1+10,y,m+22,y+f*.62+1,m+29,y+f*.62+9,x1+10,y+10)
 }
 const Y=600
 function all(v,s,o={}){
  const k=n=>!o.skip?.includes(n),see=(a,b)=>v.r>a&&v.l<b
  if(k('ladder')&&see(1000,1200))ladder(v,1086,Y-4,200)
  if(k('gangway')&&see(850,1150))gangway(v,900,1100,Y,o.gangway)
  if(k('bell')&&see(1120,1260))bell(v,1190,Y,o.bell)
  if(k('neighbour')&&see(3200,3600))neighbour(v,3400,Y,{door:s?.world.f.door,...o.neighbour})
  if(k('plot')&&see(3560,3880))plot(v,3720,Y)
  if(k('house')&&see(1260,1860))house(v,1560,Y,o.house)
  if(k('well')&&see(1820,1980))well(v,1900,Y,o.well)
  if(k('washing')&&see(1980,2500)){const d=o.washing?.dip||[0,0];washing(v,2030,2235,Y,{n:2,seed:1,...o.washing,dip:d[0]});washing(v,2235,2440,Y,{h:160,n:2,seed:4,...o.washing,dip:d[1]})}
  if(k('garden')&&see(2420,2720)){garden(v,2470,2632,Y,o.garden);scarecrow(v,2664,Y,o.scarecrow)}
  if(k('lamp')&&see(1200,2900))lamp(v,2760,Y,o.lamp)
  if(k('ropeway')&&see(2780,3260))ropeway(v,RX0,RX1,Y,o.ropeway)
  if(o.table&&see(1100,1400))table(v,1240,Y,o.table)
 }
 return {house,neighbour,washing,pole,garden,scarecrow,scarfHat,cabbage,well,lamp,ropeway,basketAt,table,bell,ladder,plot,bench,gangway,wall,all,look,beam,box}
})()
// Pictures of chapter 8.
;(()=>{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#1b1a20',beam=Pier.beam,box=Pier.box,T=()=>SagaView.tools()
const day=s=>Arenas.maps[s.map].id==='ch8.r',ease=k=>k<0?0:k>1?1:k*k*(3-2*k)
const head=(v,x,y,k=1,hat)=>{v.g.save();v.g.translate(x,y);v.g.scale(k,k);Pier.cabbage(v,0,0);if(hat)Pier.scarfHat(v,0,-28);v.g.restore()}
const blanket=(v,x,y,w=34)=>{v.poly(ink,x-w,y+1,x-w*.8,y-13,x+w*.7,y-11,x+w,y+1);v.poly('#b5533c',x-w+3,y,x-w*.78,y-11,x+w*.68,y-9,x+w-3,y);v.line('#f0dcae',2,x-w*.7,y-6,x+w*.7,y-5)}
const pot=(v,x,y,hot)=>{v.rect(ink,x-19,y-25,38,25);v.rect('#6c7f8c',x-17,y-23,34,21);v.rect('#93a8b4',x-17,y-23,34,3);v.rect(ink,x-24,y-20,6,5);v.rect(ink,x+18,y-20,6,5);v.poly('#8fb04a',x-15,y-23,x-9,y-29,x+2,y-26,x+9,y-30,x+15,y-23);if(hot&&!v.calm)for(let i=0;i<3;i++){const k=(v.t/80+i/3)%1;v.soft('#ffffff',x-8+i*8+sin(k*5+i)*4,y-30-k*34,5+k*6,6+k*8,.5*(1-k))}}
const jug=(v,x,y,k=1)=>{v.rect(ink,x-9*k,y-19*k,18*k,20*k);v.rect('#4f8f86',x-7*k,y-17*k,14*k,16*k);v.line(ink,4*k,x+5*k,y-18*k,x+13*k,y-25*k);v.rect('#e0b450',x-7*k,y-11*k,14*k,4*k)}
const own=(v,s,b)=>s.players.find(p=>p.kind==='olek'&&p.team===1&&!p.dead)
// Marks in fives.
const marks=(v,c,x,y,n,h=13)=>{for(let i=0;i<n;i++){const a=x+floor(i/5)*30+(i%5)*5.4;if(i%5===4)v.line(c,2.2,a-23,y-2,a-2,y-h+2);else v.line(c,2.2,a,y,a+1,y-h)}}
// What is written down about everybody who was caught tonight.
function tally(v,s){
 const x=664,y=600,q=s.saga;for(const d of [-68,68])beam(v,'#8a6140',7,x+d,y,x+d,y-142);box(v,'#26332f',x-84,y-150,168,100);v.rect('#33463f',x-80,y-146,160,92)
 v.label(Lang.t('ZŁAPANI'),x,y-131,14,'#f6e4b4');const row=(t,n,i)=>{const Y=y-108+i*24;v.g.save();v.g.textAlign='left';v.label(Lang.t(t),x-46,Y,13,'#e8efe4');v.g.restore();marks(v,'#fff3d0',x+2,Y+5,n)}
 if(q.strach)Pier.scarecrow(v,530,600);row('Kluska',12,0);row('Iga',min(10,(q.saved||0)+(q.b?.k==='lampa'||q.b?.k==='drabina'?0:1)),1);row('Kapusta',min(10,q.cab||0),2)
 for(let i=0;i<min(5,q.bed||0);i++){const a=596-i*25;head(v,a,598,.95,i===0);}if(q.bed)blanket(v,596-(min(5,q.bed)-1)*12.5,601,24+min(5,q.bed)*12)
}
// The well, cut open while somebody is inside. One mark for every night.
function shaft(v,s){
 const d=s.saga.down;if(!d)return;const k=min(1,d.t/26),x=1900,{g}=v,L=x-50,p=Pier.look(v);g.globalAlpha=k
 v.rect(ink,L-9,604,118,400);v.rect('#1a2733',L,604,100,400)
 for(let r=0;r<9;r++)for(let i=0;i<4;i++){const a=L+i*26-(r%2)*10,b=max(L,a),e=min(L+100,a+25);if(e>b)v.rect(v.mix('#33475a','#28394a',v.hash(r*5+i)),b,607+r*15,e-b-1.5,13)}
 for(let r=0;r<5;r++)marks(v,'#f2e2b4'+(r<5?'d0':'80'),L+6+(r%2)*3,626+r*16,15+(r*2)%4,11)
 v.rect('#3f7f9a',L,710,100,330);v.rect('#a8d8e4',L,710,100,2.5);for(let i=0;i<3;i++)v.line('#cfeef4',1.6,L+18+i*26,717+i*3,L+34+i*26+sin(v.t/20+i)*3,717+i*3);v.disc('#fff3c0',x+22,724,3)
 v.line('#d8cba6',2.4,x,604,x,664);beam(v,'#8a6140',5,x-22,688,x+22,688);v.poly(ink,x-24,686,x+24,686,x+18,710,x-18,710);v.poly('#8a6140',x-21,688,x+21,688,x+16,708,x-16,708)
 v.soft('#ffd98a',x,612,46,34,.3*k);g.globalAlpha=1
}
// Next blows, as he has written them down. They slide to the left; the left edge is now.
function notebook(v,s){
 const p=own(v,s),o=s.saga.ol;if(!p||!o||o.end)return;const x=p.x,y=p.y-p.h-62,w=132,l=x-w/2
 v.rect(ink,l-3,y-21,w+6,42);v.rect('#f8efd6',l,y-18,w,36);v.rect('#e05a3c',l,y-18,7,36);for(let i=0;i<3;i++)v.line('#9ab0b8',1,l+10,y-8+i*9,l+w-4,y-8+i*9)
 v.poly(ink,x-7,y+20,x+7,y+20,x,y+30)
 for(const q of o.q){const u=(q.at-s.saga.time)/60;if(u<0||u>1.05)continue;icon(v,q.k,l+16+u*(w-30),y,u<.3)}
}
function icon(v,k,x,y,hot){
 const c=hot?'#c8321f':'#3b3a44'
 if(k==='jump')v.poly(c,x,y-13,x+9,y,x+3,y,x+3,y+11,x-3,y+11,x-3,y,x-9,y)
 else if(k==='scarf')v.line(c,4,x-10,y+6,x-4,y-5,x+3,y+4,x+10,y-7)
 else if(['knee','sweep','axe','launch','drop','back','flash'].includes(k)){v.line(c,6,x-7,y-10,x-4,y+3,x+9,y+6);v.line(c,5,x+8,y+7,x+10,y)}
 else{v.rect(c,x-7,y-7,15,14);for(let i=0;i<3;i++)v.line('#f8efd6',1.4,x+8,y-3+i*4,x+2,y-3+i*4);v.rect(c,x-11,y-3,5,9)}
}
// Three questions on one page.
function page(v,b){
 if(b.t<470||b.bell)return;const {g}=v,k=max(.8,min(1.25,v.H/720*1.1)),q=[['Buty?',b.buty||b.n>=3],['Zupa?',b.zupa||b.n>=3],['Sąsiad?',b.sas||b.n>=3]]
 g.save();g.translate(v.W-(v.H<480?240:94)*k,(v.H<480?66:86)*k);g.scale(k,k);g.rotate(.03)
 v.rect(ink,-66,-46,140,96);v.rect('#fbf5e2',-64,-44,136,92);v.rect('#c8321f',-18,-51,36,11)
 q.forEach(([t,on],i)=>{const Y=-22+i*26;v.rect(ink,-49,Y-8,16,16);v.rect('#ffffff',-47,Y-6,12,12);if(on)v.line('#c8321f',4,-48,Y-1,-42,Y+6,-30,Y-11);g.textAlign='left';g.font='700 17px Bahnschrift,DIN Alternate,Trebuchet MS,sans-serif';g.textBaseline='middle';g.fillStyle='#2a2830';g.fillText(Lang.t(t),-24,Y)})
 g.restore()
}
const things={
 glowa(v,q){if(q.fly===1&&!v.calm)v.soft('#fff3c0',q.x,q.y-10,26,22,.35);if(q.st)Pier.scarecrow(v,q.x,q.y);else head(v,q.x,q.y,1.05,q.hat)},
 koc(v,q){blanket(v,q.x,q.y)},
 garnek(v,q){pot(v,q.x,q.y,!q.fall)}
}
const holds={
 koc([x,y],k,f,p){const v=T(),Y=p.y-p.h*.8,b=p.y-10*k;v.poly(ink,p.x-15*k,Y-3,p.x+15*k,Y-3,p.x+22*k,b,p.x-22*k,b);v.poly('#b5533c',p.x-12*k,Y,p.x+12*k,Y,p.x+19*k,b-3,p.x-19*k,b-3);for(const u of [.35,.7])v.line('#f0dcae',2.4,p.x-(12+7*u)*k,Y+(b-Y)*u,p.x+(12+7*u)*k,Y+(b-Y)*u)},
 poduszka([x,y],k,f,p){const v=T(),X=p.x+f*16*k,Y=p.y-p.h*.6;v.poly(ink,X-17*k,Y-13*k,X+17*k,Y-11*k,X+18*k,Y+13*k,X-16*k,Y+14*k);v.poly('#f7f1e2',X-14*k,Y-10*k,X+14*k,Y-8*k,X+15*k,Y+10*k,X-13*k,Y+11*k);v.line('#7fa0a4',2,X-9*k,Y-8*k,X-8*k,Y+9*k)},
 banka([x,y],k){jug(T(),x,y+16*k,k)},
 glowa([x,y],k,f,p){head(T(),p.x+f*3*k,p.y-p.h-6*k,1.1*k)},
 strach([x,y],k,f,p){const v=T();v.g.save();v.g.translate(p.x+f*46,p.y-p.h-4);v.g.rotate(-f*PI/2);Pier.scarecrow(v,0,0);v.g.restore()},
 glowahat([x,y],k,f,p){head(T(),p.x+f*3*k,p.y-p.h-6*k,1.1*k,1)},
 koczapka([x,y],k,f,p){const v=T(),X=p.x+f*17*k,Y=p.y-p.h*.48;head(v,X,Y,.95*k,1);v.poly(ink,X-18*k,Y-9*k,X+18*k,Y-7*k,X+13*k,Y+17*k,X-13*k,Y+17*k);v.poly('#b5533c',X-15*k,Y-6*k,X+15*k,Y-4*k,X+11*k,Y+14*k,X-11*k,Y+14*k);v.line('#f0dcae',2,X-14*k,Y+2*k,X+13*k,Y+3*k)},
 garnek([x,y],k,f,p){pot(T(),p.x+f*17*k,p.y-p.h*.42,1)},
 zeszyt([x,y],k,f){const v=T();v.rect(ink,x-9*k,y-12*k,20*k,22*k);v.rect('#fbf5e2',x-7*k,y-10*k,16*k,18*k);v.line('#c8321f',2,x-5*k,y-5*k,x+6*k,y-5*k);v.line('#7a8a90',1.4,x-5*k,y,x+6*k,y)},
 rulon([x,y],k,f){const v=T();v.line(ink,12*k,x-24*k,y+4*k,x+24*k,y-8*k);v.line('#dfe9ea',8.5*k,x-24*k,y+4*k,x+24*k,y-8*k);v.line('#4a86a8',2,x-22*k,y+3*k,x+22*k,y-9*k)}
}
const shade=(v,s)=>s.players.some(p=>!p.dead&&!p.hide&&p.ground>=590&&p.x>2030&&p.x<2440)
function options(v,s,b){
 const q=s.saga,n=q.time-(q.jam??-99),jam=n<16?sin(n*1.3)*.22*(1-n/16):0,morning=b?.k==='sniadanie',ring=q.rang?max(0,1-(q.time-q.rang)/70):0
 return {skip:['washing',...(morning?['table']:[])],lamp:{on:morning?0:q.oil??.6,a:(q.spin||0)+jam,beam:morning?0:1},house:{lit:day(s)?0:1,noshoes:0},bell:{ring},ropeway:{at:q.bas?.at||0},garden:{n:0},scarecrow:{gone:1},well:{down:q.down?1:0},
  gangway:q.broken!==undefined&&['kladka'].includes(b?.k)?{broken:max(.01,min(1,(q.time-q.broken)/16))}:{},neighbour:{lit:!day(s)||q.answer&&q.time-q.answer<90?1:0},...(morning?{table:{set:5}}:{})}
}
SagaView.add('ch8',DreamView.over({
 props:things,holds,bare:true,
 solid(v,q,s){if(q.y===2100){shaft(v,s);const g=s.saga.boards;if(g)for(const n of g)board(v,n*64,s);return true}return q.t===1||q.y===600&&q.h===14},
 far(v,s,b){if(day(s))return;const w=s.saga.wink??-1,on=b?.k==='lampa'&&w>=60;v.stars(7,{sharp:!!s.world.f.glasses,which:on?min(6,floor((w-60)/40)*2+1):2,wink:on?(w-60)%40*1.5:-1})},
 behind(v,s,b){
  const q=s.saga
  if(v.l<760&&v.r>470)tally(v,s)
  Pier.all(v,s,options(v,s,b))
  if(b?.k==='bronia'||b?.k==='krawedz'){const p=s.players.find(p=>p.kind==='bronia');if(p){v.glow('#fff0b8',p.x,p.y-46,95,.75);v.disc('#fff6d0',p.x,p.y-p.h*.82,p.h*.27)}}
  if(q.crane){const k=ease((q.time-q.crane)/150),y=596-k*300,x=830,{g}=v;v.line(ink,4,x,v.cam.y-900,x,y-56);v.line(ink,3,x-52,y-6,x,y-56,x+52,y-6);v.g.save();g.translate(x,y);g.rotate(v.calm?0:sin(v.now/22)*.05*k);box(v,'#c9a06a',-80,-7,160,13);g.restore()}
 },
 front(v,s,b){
  const q=s.saga,d=q.dip||[0,0],on=shade(v,s)
  if(v.r>1980&&v.l<2500){v.g.save();if(on)v.g.globalAlpha=b?.k==='kapusta'&&!b.war?.28:.45;Pier.washing(v,2030,2235,600,{n:2,seed:1,dip:d[0]});Pier.washing(v,2235,2440,600,{h:160,n:2,seed:4,dip:d[1]});v.g.restore();v.g.globalAlpha=1}
  if(b?.k==='olek')notebook(v,s)
  if(q.clap>0&&!v.calm)for(const p of s.players)if((p.tag==='tlum'||p.pose==='cheer')&&!p.dead){const n=(v.now+p.id*7)%18;if(n<9)for(const a of [-1,0,1])v.line('#fff3c0',2,p.x+a*(7+n*.7),p.y-p.h-14-n*.8,p.x+a*(11+n),p.y-p.h-20-n*1.1)}
 },
 screen(v,s,b){
  if(b?.k==='sniadanie')page(v,b)
  if(day(s)&&b?.k!=='sniadanie'){const g=v.g.createLinearGradient(0,0,0,v.H);g.addColorStop(0,'#5a4a8a38');g.addColorStop(.6,'#ff9a6a26');g.addColorStop(1,'#3a2a5a30');v.g.fillStyle=g;v.g.fillRect(0,0,v.W,v.H)}
 }
}))
// Wood that somebody has put down a moment ago.
function board(v,x,s){box(v,'#e2c186',x+2,593,60,9);v.line('#8a6140',1.4,x+10,597,x+38,597.5);v.disc('#5a4a3a',x+7,597,1.6);v.disc('#5a4a3a',x+57,597,1.6)}
})()
