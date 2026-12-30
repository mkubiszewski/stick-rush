'use strict'
// Pictures of chapter 3. Everything that blinks here blinks from the state's own clock, so it is right without sound and without motion.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#1c1220',red='#c8402e',gold='#e9ab3e',cream='#f8ebd0',jade='#4f9488',plum='#8c4a66',wood=['#c98f5c','#9a6440','#6c412f','#3d2523']
const X0=1710,N=17,EDGE=X0+N*100
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#ffe9c033',max(1,w*.25),...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff3d644',x,y,w,2)}
const ell=(v,c,x,y,a,b,r=0)=>{v.g.fillStyle=c;v.g.beginPath();v.g.ellipse(x,y,a,b,r,0,7);v.g.fill()}
const oval=(v,c,x,y,a,b,r=0)=>{ell(v,ink,x,y,a+1.8,b+1.8,r);ell(v,c,x,y,a,b,r)}
const turn=(v,x,y,a,f,k=1)=>{const {g}=v;g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);f();g.restore()}
const pulse=s=>{const g=s.saga,q=g.time*(g.bpm||112)/3600,n=floor(q),k=q-n;return {n,k,on:k<.24||k>.82,near:k<.5?1-k*2:k*2-1}}
const has=k=>typeof Props!=='undefined'&&Props[k]
const steam=(v,x,y,k=1)=>{if(v.calm)return;for(let i=0;i<3;i++){const a=(v.t/80+i/3+x*.01)%1;v.soft('#ffffff',x+sin(a*6+i)*6*k,y-a*40*k,(6+a*11)*k,(7+a*10)*k,.4*(1-a))}}
// A paper lantern: ribs, two caps, a tassel. lit 0..1
function lamp(v,x,y,r,c,lit){
 if(lit>.3)v.glow(c,x,y,r*(2.4+lit*2.4),.28+.34*lit)
 ell(v,ink,x,y,r+1.8,r*1.16+1.8);ell(v,v.mix(v.mix(c,'#2a1624',.42),v.mix(c,'#fff6d8',.62),lit),x,y,r,r*1.16)
 v.g.strokeStyle='#2a162455';v.g.lineWidth=1.2;for(const d of [.34,.74]){v.g.beginPath();v.g.ellipse(x,y,r*d,r*1.14,0,0,7);v.g.stroke()}
 v.rect(ink,x-r*.46,y-r*1.32,r*.92,r*.26);v.rect(ink,x-r*.46,y+r*1.08,r*.92,r*.26);v.line(c,2,x,y+r*1.34,x,y+r*1.9)
}
// The cake. n tiers are left; two small sugar people always hold on.
function cake(v,x,y,n=3,k=1,lean=0){
 turn(v,x,y,0,()=>{
  box(v,wood[0],-44,-6,88,6)
  for(let i=0;i<n;i++){const w=78-i*21,b=-6-i*25,a=lean*(i+1)*3;box(v,i%2?'#f3c6b4':'#fff4e0',-w/2+a,b-24,w,24);v.g.fillStyle=i%2?'#fff4e0':'#e98a7a';v.g.beginPath();v.g.moveTo(-w/2+a,b-24);for(let j=0;j<w/9;j++)v.g.quadraticCurveTo(-w/2+a+j*9+4.5,b-9-(j%2)*5,-w/2+a+min(w,j*9+9),b-19);v.g.lineTo(w/2+a,b-24);v.g.fill();for(let j=0;j<w/13;j++)v.disc(red,-w/2+a+7+j*13,b-26,2.8)}
  const t=-6-n*25,a=lean*(n+1)*3;for(const [d,c] of [[-5,'#2c2436'],[5,'#ffffff']]){v.disc(ink,a+d,t-15,4.4);v.disc('#f0c49a',a+d,t-15,3.2);v.poly(ink,a+d-5.4,t,a+d-2.4,t-12,a+d+2.4,t-12,a+d+5.4,t);v.poly(c,a+d-4,t-1,a+d-1.6,t-11,a+d+1.6,t-11,a+d+4,t-1)}
 },k)
}
const wheel=(v,x,y,r,a)=>{v.disc(ink,x,y,r+2);v.disc(wood[1],x,y,r);v.disc('#54303a',x,y,r*.72);for(let i=0;i<3;i++){const q=a+i*PI/3;v.line(wood[0],r*.18,x-cos(q)*r*.8,y-sin(q)*r*.8,x+cos(q)*r*.8,y+sin(q)*r*.8)}v.disc(gold,x,y,r*.2)}
const slip=(v,x,y,k=1,a=.08)=>turn(v,x,y,a,()=>{v.rect(ink,-14,-20,28,38);v.rect('#fffaf0',-12.5,-18.5,25,35);for(let i=0;i<5;i++)v.line('#6a5a66',1.4,-9,-13+i*5,i%2?4:9,-13+i*5);v.g.strokeStyle=red;v.g.lineWidth=1.8;v.g.beginPath();v.g.arc(5,11,4,0,7);v.g.stroke()},k)

const things={
 adres(v,q){World.address(v.g,q.x,q.y,'604',.62)},
 // The couple's house: narrow, one window, a wreath on the door.
 dom(v,q,s){if(has('house'))Props.house(v,{x:q.x,y:q.y,n:3,w:116,h:176},s);v.g.strokeStyle='#5f8a4a';v.g.lineWidth=6;v.g.beginPath();v.g.arc(q.x+27,q.y-44,9,0,7);v.g.stroke();v.disc(red,q.x+27,q.y-34,3)},
 stol(v,q){
  const w=q.w,{x,y}=q,l=x-w/2;for(const d of [-w/2+18,0,w/2-18])beam(v,wood[2],7,x+d,y-36,x+d,y)
  v.rect(ink,l-2,y-46,w+4,28);v.rect(cream,l,y-44,w,24);for(let i=0;i<w/22;i++)v.poly(cream,l+i*22,y-21,l+i*22+22,y-21,l+i*22+11,y-12);v.rect('#ffffff88',l,y-44,w,2.5);v.rect(red,l,y-30,w,3)
  for(const d of [-128,-20,96]){ell(v,'#d8ccb4',x+d,y-45,17,4);ell(v,'#fffdf6',x+d,y-46.5,16,3.6);for(let i=0;i<3;i++)ell(v,'#f0d9ac',x+d-8+i*8,y-49,5.4,3.6)}
  oval(v,'#8c4a3c',x+58,y-55,20,12);ell(v,'#f1b84a',x+58,y-62,17,4);v.line('#d8d8e0',3,x+61,y-62,x+72,y-86);steam(v,x+58,y-68)
  for(const d of [-86,132]){v.rect(ink,x+d-6,y-76,12,31);v.rect(jade,x+d-4.5,y-74,9,28);v.rect(ink,x+d-3,y-84,6,9)}
  // What is written under the table top is seen by whoever bends down.
  v.rect('#b99a72',x-100,y-17,80,8);for(let i=0;i<8;i++)v.line('#4a2f28',1.4,x-94+i*9,y-15,x-92+i*9,y-11)
 },
 tortstol(v,q,s){
  const {x,y}=q;for(const d of [-34,34])beam(v,wood[2],7,x+d,y-44,x+d,y);v.rect(ink,x-50,y-56,100,34);v.rect(cream,x-48,y-54,96,28);for(let i=0;i<6;i++)v.poly(cream,x-48+i*16,y-27,x-32+i*16,y-27,x-40+i*16,y-17);v.rect(gold,x-48,y-40,96,3)
  if(q.pusty){ell(v,'#fffdf6',x,y-57,20,4);v.poly(ink,x-12,y-59,x+13,y-59,x+13,y-76,x-10,y-70);v.poly('#fff4e0',x-10,y-60,x+11,y-60,x+11,y-73,x-8,y-68);v.rect('#e98a7a',x-9,y-66,20,3);v.disc(red,x+4,y-76,3);slip(v,x-32,y-66,.5)}
  else if(q.kwit)slip(v,x,y-74,.95)
  else cake(v,x,y-55,q.wrocil?max(1,min(3,1+floor((s.saga.goscie??4)/2))):3,.9)
 },
 girlandy(){},
 ges(v,q,s){const f={x:q.x,y:q.y-12,f:1,st:s.saga.time-(q.at??-99)<40?'honk':q.st||'sit'};box(v,plum,q.x-26,q.y-12,52,7);beam(v,wood[1],5,q.x-20,q.y-6,q.x-20,q.y);beam(v,wood[1],5,q.x+20,q.y-6,q.x+20,q.y);beam(v,wood[1],5,q.x-24,q.y-8,q.x-28,q.y-56);if(has('goose'))Props.goose(v,f,s)},
 // A rope between two pairs of hands. a: 0 on the boards, half way overhead.
 sznur(v,q){
  const l=q.x-q.w/2-2,r=q.x+q.w/2+2,h=q.y-44,k=cos(q.a*PI*2),dip=q.up?-110:52*(k>0?k:0)+(k<0?k*150:0),{g}=v,c=[l,h,q.x-70,h+dip*1.33,q.x+70,h+dip*1.33,r,h]
  if(!q.up)ell(v,'#00000040',q.x,q.y+3,78*(.4+.6*max(0,k)),4)
  for(const [col,w] of [[ink,9],[k>.8&&!q.up?'#fff3b0':gold,5]]){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(c[0],c[1]);g.bezierCurveTo(...c.slice(2));g.stroke()}
  for(let i=1;i<6;i++){const u=i/6,o=1-u,x=o**3*c[0]+3*o*o*u*c[2]+3*o*u*u*c[4]+u**3*c[6],y=o**3*c[1]+3*o*o*u*c[3]+3*o*u*u*c[5]+u**3*c[7];v.poly(i%2?red:cream,x-5,y,x+5,y,x,y+13)}
 },
 tortwoz(v,q,s){const {x,y}=q;box(v,wood[1],x-56,y-34,112,9);v.rect(red,x-56,y-25,112,5);for(const d of [-38,38])wheel(v,x+d,y-13,13,q.roll||0);cake(v,x,y-34,q.n,1.05,s.saga.b?.slow?sin(s.saga.time/3)*.8:0)},
 // The same cart, seen by those who ride it.
 tortjazda(v,q,s){const x=q.x+110,y=q.y;v.rect(ink,q.x-2,y-2,224,22);for(let i=0;i<8;i++)v.rect(v.mix(wood[0],wood[1],v.hash(i)),q.x+i*27.5,y,26,14);v.rect(red,q.x,y+14,220,5);for(const d of [-78,78])wheel(v,x+d,y+36,23,q.roll||0);beam(v,wood[2],6,q.x+222,y+8,q.x+262,y-22);cake(v,q.x+44,y,3,1,sin(s.saga.time/5)*.5);if(!v.calm)for(let i=0;i<4;i++)v.line('#fff2d277',2,q.x+250+i*18,y+14+i*11,q.x+310+i*22,y+14+i*11)},
 petla(v,q){v.line(ink,5,q.x-1,q.y-46,q.x-1,q.y-430);v.line(wood[0],2.6,q.x-1,q.y-46,q.x-1,q.y-430);v.g.strokeStyle=ink;v.g.lineWidth=6;v.g.beginPath();v.g.arc(q.x,q.y-34,13,0,7);v.g.stroke();v.g.strokeStyle=red;v.g.lineWidth=3;v.g.stroke();v.line(ink,2,q.x,q.y-146,q.x+24,q.y-138);lamp(v,q.x+24,q.y-120,11,gold,.7)},
 // Seventeen boards, neatly. One of them is much older than the rest.
 stos(v,q){
  const {x,y}=q;for(const d of [-62,62])box(v,wood[2],x+d-6,y-8,12,8)
  for(let i=0;i<q.n;i++){const d=(v.hash(i+2)-.5)*12;box(v,v.mix('#d9a067','#a96a44',v.hash(i+5)),x-84+d,y-19-i*11,168,10)}
  if(q.stara){const t=y-20-q.n*11;box(v,'#8d8378',x-78,t,156,11);for(let i=0;i<13;i++)v.line('#efe6d2',1.6,x-62+i*10,t+3,x-60+i*10+(i%3),t+8);v.soft('#ffe2a0',x,t+4,90,20,.25)}
 },
 magazyn(v,q){
  const {x,y}=q;box(v,wood[2],x-150,y-196,300,196);for(let i=0;i<12;i++)v.rect(v.mix(wood[1],wood[2],v.hash(i)),x-148+i*25,y-194,23,194);v.poly(ink,x-176,y-190,x-110,y-252,x+110,y-252,x+176,y-190);v.poly(jade,x-166,y-194,x-106,y-246,x+106,y-246,x+166,y-194)
  v.rect('#2a1822',x-96,y-128,192,128);for(const a of [-66,-40])if(has('chair'))Props.chair(v,{x:x+a,y},{});box(v,plum,x+22,y-52,56,52);box(v,gold,x+30,y-84,40,32);v.disc(cream,x+4,y-84,14);v.disc(ink,x+4,y-84,2);v.line(ink,2,x+4,y-84,x+4,y-94);v.line(ink,2,x+4,y-84,x+11,y-82)
  box(v,cream,x-112,y-176,224,34);v.label(Lang.t('ZWROTY'),x,y-149,28,'#7a2c1e','center',null)
 },
 jablko(v,q){oval(v,'#d8412c',q.x,q.y-7,7,7);v.line('#5a7a3a',2,q.x,q.y-14,q.x+3,q.y-19);v.disc('#ffd0b0',q.x-3,q.y-9,1.8)},
 swiatlo(v,q){lamp(v,q.x+(v.calm?0:sin(v.t/60+q.n)*6),q.y,13,[gold,red,jade,'#f0a0a0',cream,gold][q.n%6],1)},
 koniec(){},
 // A window without a house, unpacked and put up with care.
 okno(v,q){const {x,y}=q;for(const d of [-46,46])beam(v,wood[2],7,x+d,y,x+d,y-150);box(v,wood[1],x-52,y-154,104,92);v.rect('#8fb7c8',x-44,y-147,88,78);v.poly('#ffffff44',x-40,y-72,x-10,y-146,x+8,y-146,x-22,y-72);v.soft('#ffd98a',x-20,y-88,26,12,.8);v.rect(wood[1],x-3,y-147,6,78);v.rect(wood[1],x-44,y-111,88,5)
  for(const d of [-1,1])v.poly('#fff6e6',x+d*46,y-150,x+d*16,y-150,x+d*30,y-100,x+d*46,y-66);box(v,wood[0],x-58,y-64,116,7);v.poly(red,x+22,y-65,x+38,y-65,x+35,y-76,x+25,y-76);for(const d of [-5,0,5])v.line('#6fa05a',3,x+30,y-76,x+30+d*1.6,y-90);box(v,plum,x-100,y-28,42,28);v.poly(plum,x-100,y-28,x-108,y-54,x-68,y-54,x-58,y-28);v.rect(cream,x-94,y-36,28,8)},
 // Ready to go: reins, a kettle, tin cans on a string.
 wozik(v,q){const {x,y}=q;box(v,wood[1],x-78,y-54,156,14);for(let i=0;i<4;i++)beam(v,wood[0],4,x-72+i*48,y-54,x-72+i*48,y-78);beam(v,wood[0],5,x-76,y-78,x+76,y-78);for(const d of [-50,50])wheel(v,x+d,y-24,24,q.roll||0);box(v,jade,x+30,y-84,38,30);box(v,plum,x+36,y-102,26,18);oval(v,'#c9ccd4',x+4,y-66,11,9);v.line(ink,3,x+14,y-68,x+22,y-75);beam(v,wood[1],6,x+80,y-48,x+140,y-40)
  for(let i=0;i<3;i++){v.line(ink,1.6,x-78,y-48,x-96-i*12,y-5);box(v,'#aab0ba',x-102-i*12,y-10,9,10)}box(v,cream,x-74,y-76,70,20);v.label(Lang.t('MŁODZI'),x-39,y-60,18,'#7a2c1e','center',null)},
 nosze(v,q){box(v,wood[0],q.x-86,q.y,172,10);v.poly(jade,q.x-58,q.y-2,q.x-50,q.y-18,q.x+34,q.y-16,q.x+48,q.y-2);slip(v,q.x+70,q.y+22,.6)},
 // A wheel of cheese, announced from the edge of the picture.
 haz_ser(v,h,s){
  const on=h.age>=h.warn,x=on?h.x:v.r-70,y=h.y+h.h-24
  if(!on){const a=.5+.5*sin(s.saga.time/3);v.glow('#ffb03a',x,y,90,.3+.35*a);for(let i=0;i<3;i++)v.poly(cream,x+i*20,y-13,x+i*20,y+13,x-15+i*20,y)}
  if(on)turn(v,x,y,-s.saga.time*.2,()=>{v.disc(ink,0,0,25);v.disc('#e8a93a',0,0,23);v.disc('#f8dc84',0,0,18);for(const [a,b,r] of [[-6,-5,4],[7,3,3],[-3,9,3.4],[6,-9,2.4]])v.disc('#d79a34',a,b,r);v.poly(red,0,0,20,-9,20,9)})
 },
 haz_dudni(v,h){const y=h.y+h.h;if(h.age<h.warn){const k=h.age/h.warn;v.g.strokeStyle='#ffdf8a';v.g.lineWidth=4;v.g.beginPath();v.g.ellipse(h.x,y,20+90*(1-k),5+14*(1-k),0,0,7);v.g.stroke();return}
  const d=Math.sign(h.vx);v.poly('#ffcf6a',h.x-26,y,h.x-6*d,y-42,h.x+26,y);v.poly('#fff3c8',h.x-14,y,h.x-3*d,y-26,h.x+14,y);for(let i=1;i<4;i++)v.soft('#ffd98a',h.x-d*i*20,y-8,16,9,.4/i)}
}
const T=()=>SagaView.tools()
const holds={
 akordeon([x,y],k,f,p){const v=T(),X=p.x+f*16*k,Y=p.y-40*k,w=8+(v.calm?0:3*sin(v.now/9+p.id));for(let i=-2;i<3;i++)v.rect(i%2?'#7a2a34':'#d8c0b0',X+i*w*.8-w*.4,Y-13,w*.8,26);box(v,red,X-w*2-11,Y-15,11,30);box(v,red,X+w*2,Y-15,11,30);for(let i=0;i<4;i++)v.disc(cream,X+w*2+5,Y-10+i*7,1.7)},
 beben([x,y],k,f,p){const v=T(),X=p.x+f*24*k,Y=p.y-34*k;v.disc(ink,X,Y,25*k);v.disc(red,X,Y,23*k);v.disc(cream,X+f*3,Y,18*k);v.disc('#d8c6a4',X+f*3,Y,7*k);v.line(wood[1],4*k,x,y,X+f*10*k,Y-24*k);v.disc(cream,X+f*10*k,Y-25*k,5*k)},
 bas([x,y],k,f,p){const v=T(),X=p.x+f*24*k,b=p.y;v.line(ink,8*k,X,b-60*k,X+4*f,b-116*k);v.line(wood[2],5*k,X,b-60*k,X+4*f,b-116*k);oval(v,wood[1],X,b-22*k,19*k,20*k);oval(v,wood[1],X,b-52*k,14*k,14*k);ell(v,wood[1],X,b-38*k,11*k,12*k);v.line(cream,1.2,X-2,b-12*k,X+2*f,b-104*k);v.line(cream,1.2,X+2,b-12*k,X+5*f,b-104*k)},
 kwity([x,y],k,f){const v=T();turn(v,x+6*f*k,y-4*k,-.1*f,()=>{v.rect(ink,-11,-16,22,30);v.rect(wood[1],-9.5,-14.5,19,27);v.rect('#fffaf0',-7.5,-10,15,20);for(let i=0;i<3;i++)v.line('#6a5a66',1.2,-5,-6+i*5,5,-6+i*5);v.rect(gold,-4,-16,8,4)},k)},
 tort([x,y],k,f){cake(T(),x+4*f,y+2*k,3,.84*k)},
 wisienka([x,y],k){const v=T();v.disc(ink,x,y-8*k,6.4*k);v.disc('#e0342a',x,y-8*k,5*k);v.line('#5a7a3a',1.8*k,x,y-13*k,x+5*k,y-22*k);v.disc('#ffc8b8',x-2*k,y-10*k,1.6*k)},
 deski([x,y],k,f,p){const v=T();for(let i=0;i<4;i++)turn(v,p.x-4*f,p.y-46*k-i*8,(.05-i*.05)*f,()=>box(v,i%2?wood[0]:wood[1],-62,-4,124,7))}
}

// ---- The hall
// People upstairs who have paid for the view, and later the men who came for the floor.
function gallery(v,s){
 const g=s.saga,q=pulse(s),y=436,p=v.look()||{},c=p.tone?.[2]||'#54324c',d=v.mix(c,p.mist||'#d98a70',.24),l=max(v.l,1690),r=min(v.r,3430);if(r<=l)return
 const night=g.scena==='wolny',men=['zwrot','wujek','koniec'].includes(g.scena)
 for(let i=0;i<14;i++){const x=1700+i*132;if(x<l-20||x>r+20)continue;v.rect(c,x-5,y-150,10,760-y);v.rect(v.mix(c,'#ffe0b0',.2),x-5,y-150,2,760-y)}
 v.rect(c,1690,y,1740,16);v.rect(v.mix(c,'#ffd9a0',.34),1690,y,1740,3);v.rect(c,1690,y-152,1740,12)
 for(let i=0;i<30;i++){
  const x=1712+i*58+v.hash(i)*20;if(x<l-40||x>r+40)continue
  if(men?i%3:night?i%2:0)continue
  const up=q.on&&(i+q.n)%3===0&&!night?4:0,h=40+v.hash(i+4)*16;v.disc(d,x,y-h-up-7,7);v.poly(d,x-9,y,x-6,y-h-up,x+6,y-h-up,x+9,y);if(up){v.line(d,3.4,x-6,y-h+4,x-13,y-h-16);v.line(d,3.4,x+6,y-h+4,x+13,y-h-16)}if(i%4===0)v.poly(d,x-9,y-h-12-up,x+9,y-h-12-up,x+4,y-h-21-up,x-4,y-h-21-up)
 }
 if(men)for(let i=0;i<7;i++){const x=1690+((i*251+g.time*1.15)%1760),b=abs(sin(g.time/9+i))*2;v.disc(d,x,y-54-b,7);v.poly(d,x-7,y,x-5,y-46-b,x+5,y-46-b,x+9,y);v.rect(v.mix(d,'#ffe0b0',.35),x-46,y-66-b,92,6)}
 for(let i=0;i<=52;i++){const x=1694+i*33;if(x>l-20&&x<r+20)v.rect(c,x,y-26,3,28)}v.rect(c,1690,y-29,1740,6)
}
// The beat, for everybody who cannot or will not hear it. One, two, three: every third lantern in turn.
const COL=[red,gold,cream]
function strings(v,s){
 const g=s.saga,q=pulse(s),slow=g.scena==='wolny',hot=g.time-(g.good??-99),sum=min(13,g.lamp||0)
 const row=(l,r,n,y)=>{const w=(r-l)/n;for(let i=0;i<n;i++)v.line(ink,3,l+i*w,y,l+(i+.5)*w,y+16,l+(i+1)*w,y);for(let i=0;i<n;i++){const x=l+(i+.5)*w;if(x<v.l-60||x>v.r+60)continue
   const mine=slow?.45+.1*q.near:((i%3)===(q.n+(q.k>.82?1:0))%3&&q.on?1:.16),done=i<sum,c=COL[i%3],one=i%3===0?1.18:1
   lamp(v,x,y+40,(done?21:17)*one*(mine>.9&&!v.calm?1.12:1),c,min(1,mine+(done?.35:0)+(hot<12?.4:0)))}}
 row(1720,3400,13,176);if(v.l<1160)row(660,1220,5,300)
 if(hot<14&&!slow)for(const h of s.players)if(s.roster[h.id])v.glow('#ffe6a0',h.x,h.y-40,130,.5*(1-hot/14))
 if(g.time-(g.wave??-99)<26){const k=(g.time-g.wave)/26;v.g.globalAlpha=1-k;v.g.strokeStyle='#ffe6a0';v.g.lineWidth=7;v.g.beginPath();v.g.ellipse(s.players[0].x,600,90+k*620,14+k*40,0,0,7);v.g.stroke();v.g.globalAlpha=1}
}
// Under the hall somebody has hung a net, and a price.
function net(v){
 const l=2310,r=2810,y=694,{g}=v;if(v.l>r||v.r<l)return
 for(const [col,w] of [[ink,4],['#c9a878',2]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let j=0;j<3;j++)for(let i=0;i<=20;i++){const u=i/20;g[i?'lineTo':'moveTo'](l+u*(r-l),y+j*16+u*(1-u)*120)}for(let i=0;i<=26;i++){const u=i/26,q=u*(1-u)*120;g.moveTo(l+u*(r-l),y+q);g.lineTo(l+min(1,u+.035)*(r-l),y+32+q)}g.stroke()}
}
// One board of the hall.
function plank(v,q,s){
 const i=q.i-1,g=s.saga,p=pulse(s),old=g.krzywo?(v.hash(i+3)-.5)*.055:0,shake=g.rwa?.find(o=>o.d===i),c=v.mix(i%2?'#c58a58':'#b57848','#8e5438',v.hash(i)*.4),lit=p.on&&i%3===p.n%3&&g.scena!=='wolny'
 turn(v,q.x+50,q.y,old+(shake&&!v.calm?sin(g.time*1.3)*.025:0),()=>{
  beam(v,wood[2],13,-38,26,-38,150);beam(v,wood[2],13,38,26,38,150);beam(v,wood[3],8,-38,70,38,130)
  v.rect(ink,-51,-1.5,102,38);v.rect(c,-50,0,99,14);v.rect(v.mix(c,ink,.35),-50,14,99,20);v.rect('#ffe7b8',-50,0,99,2.6);for(const y of [5,10])v.line(v.mix(c,ink,.28),1.2,-46,y,46,y+.6);for(const d of [-42,42])v.disc(wood[3],d,7,1.8)
  v.poly(gold,-13,24,0,17,13,24,0,31);v.poly(red,-7,24,0,20,7,24,0,28)
  if(lit){v.rect('#ffe39a',-49,-1,97,3.4);v.soft('#ffd678',0,3,56,10,.55)}
  if(shake){v.rect('#ff6a4a',-49,-2,97,5);v.soft('#ff7a4a',0,0,70,26,.6);for(const d of [-1,1]){v.line(ink,5,d*48,-12,d*36,10);v.line('#aab0ba',2.6,d*48,-12,d*36,10)}}
 })
}
function stage(v,q){box(v,wood[1],q.x,q.y,q.w,16);v.rect(ink,q.x+6,q.y+16,q.w-12,104);for(let i=0;i<10;i++)v.rect(i%2?red:'#a8342a',q.x+8+i*(q.w-16)/10,q.y+18,(q.w-16)/10,100);for(let i=0;i<9;i++)v.poly(gold,q.x+8+i*28.3,q.y+17,q.x+36+i*28.3,q.y+17,q.x+22+i*28.3,q.y+34);v.rect('#ffe7b8',q.x,q.y,q.w,2.6)}

// ---- The step the hand should lead. A board of light over both heads.
function sign(v,s){
 const k=s.saga.krok,p=k&&s.players.find(q=>q.tag==='wujek');if(!p)return
 const h=s.players.find(q=>s.roster[q.id]&&!q.dead),x=(p.x+(h?.x??p.x))/2,y=v.touch?440:378,left=1-min(1,(s.saga.time-k.at)/k.len),c=k.ok===1?'#8fd06a':k.ok===-1?'#ff8a6a':gold,{g}=v
 v.glow(c,x,y,150,.5);v.disc(ink,x,y,56);v.disc(v.mix(c,'#fff8e0',.55),x,y,51);g.strokeStyle=ink;g.lineWidth=9;g.beginPath();g.arc(x,y,45,-PI/2,-PI/2+PI*2*left);g.stroke();g.strokeStyle=red;g.lineWidth=5;g.stroke()
 const d={L:PI,R:0,J:-PI/2}[k.k]
 if(d!==undefined)turn(v,x,y,d,()=>{v.poly(ink,-27,-11,3,-11,3,-26,31,0,3,26,3,11,-27,11);v.poly(red,-23,-7,7,-7,7,-16,25,0,7,16,7,7,-23,7)})
 else{for(const [col,w] of [[ink,13],[red,7]]){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,19,-2.4,2.6);g.stroke()}v.poly(ink,x-32,y-20,x-6,y-24,x-15,y+2);v.poly(red,x-27,y-17,x-11,y-20,x-17,y-4)}
 // The same thing said once more by the lanterns on that side.
 if(d===PI||d===0)for(let i=0;i<4;i++)lamp(v,x+(d?-1:1)*(100+i*58),y+4,12,c,(s.saga.time-k.at)/14%4>i||v.calm?1:.3)
 else v.label(Lang.t(k.k==='J'?'SKOK':'SZARFA'),x+68,y+8,24,cream,'left')
}
// The scarf with two ends. Slack in the middle, serious at the edges.
function ends(v,s){
 const w=s.saga.konce,h=w&&s.players.find(q=>s.roster[q.id]&&!q.dead);if(!h)return
 for(const [k,t] of [['w','wit'],['l','lena']])if(w===k||w==='oba'){const p=s.players.find(q=>q.kind===t);if(!p)continue;const {g}=v,a=[h.x+Math.sign(p.x-h.x)*18,h.y-42],b=[p.x+Math.sign(h.x-p.x)*20,p.y-42],m=v.calm?10:10+sin(v.t/17)*4;for(const [c,z] of [['#5a1420',10],[red,6.4],['#ff8a6a',1.6]]){g.strokeStyle=c;g.lineWidth=z;g.lineCap='round';g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+m,...b);g.stroke()}v.disc('#5a1420',...b,6);v.disc(red,...b,4)}
}
const late=b=>['wolny','strony','koniec'].includes(b?.k)
SagaView.add('ch3',{
 props:things,holds,bare:false,
 sky:(s,b)=>({k:'party',night:late(b)}),
 far(v,s,b){
  if(!late(b))return
  // Late: the fair behind goes dim, and what is far away comes through.
  v.g.fillStyle='#17102c55';v.g.fillRect(0,0,v.W,v.H);v.soft('#1a1230',v.W*.28,v.H*.625,v.W*.36,v.H*.1,.75)
  for(let i=0;i<2;i++)v.stars(9,{sharp:s.world.f.glasses})
 },
 solid(v,q,s){
  if(Arenas.maps[s.map].id!=='ch3.a')return false
  if(q.i>=1&&q.i<=N){plank(v,q,s);return true}
  if(q.i===N+2){stage(v,q);return true}
  return false
 },
 behind(v,s){
  if(Arenas.maps[s.map].id==='ch3.b')return
  gallery(v,s);net(v);strings(v,s)
  if(v.l<1760){beam(v,wood[1],12,1690,600,1690,170);beam(v,wood[1],9,1690,250,1740,190)}
  if(v.r>3400){beam(v,wood[1],12,EDGE+14,600,EDGE+14,170);beam(v,wood[1],9,EDGE+14,250,EDGE-36,190)}
 },
 front(v,s,b){
  if(Arenas.maps[s.map].id==='ch3.b')return
  if(v.r>2600&&v.l<2820){box(v,cream,2620,656,176,26);v.label(Lang.t('SIATKA: 2 ZŁ OD OSOBY'),2708,675,17,'#7a2c1e','center',null)}
  sign(v,s);ends(v,s)
  // Paper confetti after a good evening's work.
  const k=b?.k==='sala'&&b.fin?b.t-b.fin:-1;if(k>0&&k<240&&!v.calm)for(let i=0;i<70;i++){const x=2560+(v.hash(i)-.5)*1300+sin(k/18+i)*14,y=120+k*(1.6+v.hash(i+9))-v.hash(i+4)*90;if(y<598)v.rect(COL[i%3],x,y,5+abs(sin(k/7+i))*4,4)}
 }
})
}
