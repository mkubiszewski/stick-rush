'use strict'
// Pictures of side chapter 1.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#17121c',red='#c23a2b',cream='#f6efe0',straw='#d9b465',yolk='#f2c14a',bill='#e08a2c'
const wood=['#9a7350','#755540','#523c33','#372a2a']
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#ffe6b022',max(1,w*.25),...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff3d633',x,y,w,2)}
const oval=(v,c,x,y,a,b,r=0,o=1.8)=>{const {g}=v;if(o){g.fillStyle=ink;g.beginPath();g.ellipse(x,y,a+o,b+o,r,0,7);g.fill()}g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
const shape=(v,c,f,w=2)=>{const {g}=v;g.beginPath();f(g);g.closePath();g.fillStyle=c;g.fill();if(w){g.strokeStyle=ink;g.lineWidth=w;g.lineJoin='round';g.stroke()}}
const turn=(v,x,y,a,f,kx=1,ky=kx)=>{const {g}=v;g.save();g.translate(x,y);g.rotate(a);g.scale(kx,ky);f(g);g.restore()}
const at=(v,x,m=300)=>x>v.l-m&&x<v.r+m
const room=s=>Arenas.maps[s.map].id==='s1.b'
const cup=(v,x,y,k=1)=>{v.rect(ink,x-7.5*k,y-15*k,15*k,16.5*k);v.rect(cream,x-6*k,y-13.5*k,12*k,13.5*k);v.rect(red,x-6*k,y-9*k,12*k,2.4*k);v.g.strokeStyle=ink;v.g.lineWidth=2.4*k;v.g.beginPath();v.g.arc(x+8*k,y-7*k,4*k,-1.6,1.6);v.g.stroke()}
const hat=(v,x,y,f=1,k=1.25)=>SagaView.hat('straw',x,y+6,f,k,red,v.g)
const flame=(v,x,y,k)=>{if(k<=0)return;const w=v.calm?0:sin(v.t/3)*2*k;v.glow('#ffb84a',x,y-8,70+70*k,.35+.35*k);shape(v,'#ff8a3a',g=>{g.moveTo(x-6*k,y);g.quadraticCurveTo(x-8*k,y-12*k,x+w,y-26*k);g.quadraticCurveTo(x+8*k,y-12*k,x+6*k,y)},0);shape(v,'#fff0a8',g=>{g.moveTo(x-3*k,y);g.quadraticCurveTo(x-4*k,y-7*k,x+w*.5,y-14*k);g.quadraticCurveTo(x+4*k,y-7*k,x+3*k,y)},0)}
const shout=(v,x,y,text,k,size=16)=>{if(k<0||k>1)return;v.g.globalAlpha=min(1,(1-k)*2.4);v.label(Lang.t(text),x,y-k*22,size,'#fff3cf');v.g.globalAlpha=1}
const lantern=(v,x,y,lit=1)=>{if(lit)v.glow('#ff6a4a',x,y,120,.5);box(v,'#a8281e',x-10,y-15,20,28);v.rect(lit?'#ffb07a':'#4a2020',x-6,y-11,12,20);v.rect(ink,x-12,y-19,24,5);v.rect(ink,x-12,y+13,24,4)}

// ---- A duck: a small one with a big sense of duty.
function duck(v,q,s){
 if(!at(v,q.x,60))return
 const n=s.saga.time-(q.q??-99),k=n/26,call=k>=0&&k<1,b=q.v?abs(sin(v.t/3+q.i))*3:0,y=q.y-b,f=q.f||1
 turn(v,q.x,y,q.v?sin(v.t/3+q.i)*.08:0,()=>{
  if(!q.spi)for(const d of [-3,4]){const a=q.v?sin(v.t/3+q.i+d)*4:0;v.line(ink,3.6,d,-6,d+a,-1);v.line(bill,1.8,d,-6,d+a,-1);v.line(bill,2.4,d+a,-1,d+a+4,-1)}
  const h=q.spi?4:0
  shape(v,yolk,g=>{g.moveTo(-15,-17+h);g.quadraticCurveTo(-6,-12+h,0,-16+h);g.quadraticCurveTo(12,-18+h,11,-9+h);g.quadraticCurveTo(8,-2+h,-3,-3+h);g.quadraticCurveTo(-13,-4+h,-15,-17+h)})
  oval(v,yolk,8,-22+h*1.6,7,6.6);if(call){v.poly(ink,13,-26,26,-29,14,-20,25,-15,12,-18);v.poly(bill,14,-25,23,-27,14,-21.5);v.poly(bill,14,-20,22,-17,13,-19)}else{v.poly(ink,13,-25+h*1.6,24,-20+h*1.6,12,-17+h*1.6);v.poly(bill,14,-23+h*1.6,21,-20+h*1.6,14,-18.5+h*1.6)}
  if(q.spi)v.line(ink,1.6,7,-23+h*1.6,11,-23+h*1.6);else v.disc(ink,10,-24,1.5);v.line('#c8902c',1.6,-7,-10+h,2,-7+h,5,-11+h)
  // The one on duty has a sash.
  if(q.i===1){v.line(red,3,-3,-16+h,6,-4+h)}
 },f*(call?1.12:1),call?1.14:1)
 if(call)shout(v,q.x+f*10,q.y-40,'KWA',k,15)
 if(q.spi&&!v.calm){const a=(v.t/80+q.i*.3)%1;v.g.globalAlpha=1-a;v.label('z',q.x+12+a*10,q.y-22-a*26,10+a*5,cream);v.g.globalAlpha=1}
}
const things={
 kaczka:duck,
 adres(v,q){World.address(v.g,q.x,q.y,'212',.42)},
 stolik(v,q){
  const {x,y}=q;box(v,wood[0],x-38,y-40,76,7);for(const d of [-28,28])beam(v,wood[1],5,x+d,y-33,x+d*1.1,y)
  cup(v,x-18,y-41);if(q.n>1)cup(v,x+16,y-41);else v.g.globalAlpha=.5,oval(v,'#5a4034',x+17,y-41,7,1.6,0,0),v.g.globalAlpha=1
  if(typeof Props!=='undefined'){Props.teapot(v,{x:x-1,y:y-41,s:.62},{});if(q.bowl)Props.bowl(v,{x:x+42,y,s:1.1},{})}
  if(!v.calm)for(let i=0;i<3;i++){const k=(v.t/90+i/3)%1;v.soft('#ffffff',x-18+sin(k*6)*4,y-58-k*34,5+k*7,6+k*8,.4*(1-k))}
 },
 woz(v,q,s){Props.wagon(v,{x:q.x,y:q.y,w:190,roll:(q.x-200)/24},s);if(q.pack){const x=q.x-74,y=q.y-64;turn(v,x,y,0,()=>{box(v,wood[0],-20,-7,60,6);for(const d of [-12,30])beam(v,wood[1],4,d,-9,d,-34)})}},
 ogien(v,q){for(const [a,b] of [[-16,14],[-12,-14],[0,16]])beam(v,wood[1],6,q.x+a,q.y-3,q.x+b,q.y-10);if(v.calm){flame(v,q.x,q.y-6,1.3)}else for(let i=0;i<3;i++)flame(v,q.x-8+i*8,q.y-5,.9+.4*sin(v.t/7+i*2))},
 // The gate. The plate shows who bites here.
 brama(v,q,s){
  const {x,y}=q;for(let i=0;i<4;i++){const a=x-106+i*24;v.poly(ink,a-9,y,a-9,y-56,a,y-68,a+9,y-56,a+9,y);v.poly(v.mix(wood[0],wood[1],v.hash(i)),a-7,y,a-7,y-55,a,y-65,a+7,y-55,a+7,y)}
  beam(v,wood[1],5,x-116,y-42,x-20,y-42);beam(v,wood[1],10,x,y,x,y-92);beam(v,wood[2],5,x,y-86,x+34,y-86);lantern(v,x+34,y-60)
  turn(v,x-60,y-36,-.05,()=>{box(v,cream,-24,-17,48,32);Props.goose(v,{x:-6,y:12,s:.5,st:'honk',f:1},s)})
 },
 grzadka(v,q,s){const {x,y}=q;box(v,'#4c382e',x-62,y-8,124,8);for(let i=0;i<4;i++)if((i+q.n)%4||q.n%2)Props.cabbage(v,{x:x-44+i*29,y:y-6,s:.72+.1*v.hash(i+x)},s)},
 strach(v,q){
  const {x,y}=q;beam(v,wood[1],7,x,y,x,y-92);beam(v,wood[1],6,x-38,y-72,x+38,y-70);const w=v.calm?0:sin(v.t/18)*3
  shape(v,q.n?'#5d7f86':'#8a5a6a',g=>{g.moveTo(x-34,y-78);g.lineTo(x+34,y-76);g.lineTo(x+36+w,y-56);g.lineTo(x+16,y-60);g.lineTo(x+20+w,y-24);g.lineTo(x-18+w,y-22);g.lineTo(x-16,y-60);g.lineTo(x-36+w,y-56)})
  oval(v,'#d8c39a',x,y-94,12,13);v.line(ink,1.8,x-6,y-97,x-2,y-95);v.line(ink,1.8,x+2,y-95,x+6,y-97);v.line(ink,1.6,x-5,y-88,x,y-86,x+5,y-89);for(const d of [-1,1])for(let i=0;i<3;i++)v.line(straw,2,x+d*36,y-72,x+d*(44+i*3),y-76+i*6)
  if(q.hat||q.n)hat(v,x,y-104,1,1.3)
 },
 pranie(v,q,s){
  if(!q.bez)return Props.washing(v,{x:q.x,y:q.y,w:q.w,h:118,n:q.x%5},s)
  const {x,y,w}=q;for(const d of [-1,1])beam(v,wood[1],6,x+d*w/2,y,x+d*w/2,y-124);v.line(ink,2.4,x-w/2,y-118,x-30,y-106,x+30,y-106,x+w/2,y-118);for(const d of [-28,26])v.rect(wood[0],x+d,y-112,4,12)
 },
 latarnia(v,q){beam(v,wood[2],8,q.x,q.y,q.x,q.y-150);beam(v,wood[2],5,q.x,q.y-144,q.x+26,q.y-144);lantern(v,q.x+26,q.y-120)},
 // The house from outside. One window upstairs always shines, nearly always.
 chata(v,q,s){
  const {x,y}=q,g=s.saga,lit=!g.dark;Props.house(v,{x:x+40,y,n:1,w:250,h:290,on:0},s)
  const a=x-20,b=y-222;box(v,wood[2],a-32,b-34,64,68);v.rect(lit?'#ffdf98':'#1c2430',a-26,b-28,52,56);if(lit)v.glow('#ffcf7a',a,b,210,.55)
  if(g.hatw&&lit){v.g.globalAlpha=.9;hat(v,a+13,b+8,1,1);v.g.globalAlpha=1}
  if(g.gewin!==undefined||g.hatw){const h=g.gewin!==undefined&&g.time-g.gewin<60;v.g.save();v.g.beginPath();v.g.rect(a-60,b-60,86,88);v.g.clip();Props.goose(v,{x:a-4,y:b+58,s:1,f:-1,st:h?'honk':''},s);v.g.restore()}
  v.line(wood[1],4,a,b-28,a,b+28);v.line(wood[1],4,a-26,b,a+26,b);box(v,wood[0],a-38,b+32,76,6)
  const d=x-26;box(v,wood[2],d-27,y-104,54,104);v.rect('#1b151c',d-21,y-98,42,98);box(v,wood[1],d-58,y-98,30,97);v.rect(cream,d-51,y-80,16,12);beam(v,wood[1],6,d-36,y-3,d+36,y-3)
 },
 // ---- Inside
 garnki(v,q,s){const n=s.saga.time-(q.at??-999),a=n<90?sin(n/3)*.4*(1-n/90):0,pot=s.saga.pot;beam(v,wood[1],7,q.x-62,420,q.x+62,420);for(let i=0;i<4;i++){const x=q.x-45+i*30;if(pot&&i===2)continue;turn(v,x,424,a*(i%2?1:-1),()=>{v.line(ink,2.4,0,0,0,22);Props.pot(v,{x:0,y:62,s:.62+.1*(i%2)},s)})}},
 kotara(v,q){const {x,y}=q,w=v.calm?0:sin(v.t/40)*2;beam(v,'#d2a24c',4,x-58,y-172,x+58,y-172);for(const d of [-1,1])shape(v,'#7a3a4a',g=>{g.moveTo(x+d*54,y-170);g.lineTo(x+d*16,y-170);g.quadraticCurveTo(x+d*(12+w),y-90,x+d*(26+w),y-2);g.lineTo(x+d*52,y-2)});for(const d of [-1,1])for(let i=0;i<2;i++)v.line('#4a2030',2,x+d*(28+i*13),y-166,x+d*(32+i*11),y-6)},
 drabinka(v,q,s){Props.ladder(v,{x:q.x-34,y:404,h:196,w:26},s)},
 lozko(v,q,s){Props.bed(v,{x:q.x-60,y:q.y,n:1},s);turn(v,q.x+22,q.y-86,.03,()=>{box(v,wood[0],-24,-28,48,52);v.rect('#e4d3a8',-19,-23,38,42);v.disc('#4a3830',-4,-10,5);v.poly('#4a3830',-11,17,-8,-4,3,-4,7,17);Props.goose(v,{x:6,y:15,s:.34,f:1},s)})},
 pudelko(v,q,s){Props.box(v,{x:q.x,y:q.y,on:1},s);v.poly('#ffffff',q.x-14,q.y-14,q.x-4,q.y-21,q.x+6,q.y-15,q.x+13,q.y-20,q.x+15,q.y-13)},
 wieszak(v,q){beam(v,wood[2],6,q.x,q.y,q.x,q.y-120);for(const d of [-1,1])beam(v,wood[2],4,q.x,q.y-106,q.x+d*15,q.y-118);v.line('#7d8f9c',5,q.x+15,q.y-116,q.x+17,q.y-86);v.poly('#5a6a78',q.x+6,q.y-112,q.x+26,q.y-112,q.x+31,q.y-44,q.x+2,q.y-44)},
 okno(v,q,s){
  const x=q.x+92,y=q.y-20,open=s.saga.b?.out;box(v,wood[2],x-44,y-152,88,132);const g=v.g.createLinearGradient(0,y-146,0,y-26);g.addColorStop(0,'#16263a');g.addColorStop(.75,'#49636e');g.addColorStop(1,'#a8b4a8');v.g.fillStyle=g;v.g.fillRect(x-38,y-146,76,120)
  // Two of the low lights fit into this window.
  for(const [a,b] of [[-14,-46],[18,-50]]){const n=s.saga.time-(s.saga.wink??-999),z=a>0&&n<130&&n%50<14?0:1,k=a>0&&n<200?1.5:1;if(z){v.soft('#ffd98a',x+a,y+b,17*k,13*k,.7);v.soft('#fff3cf',x+a,y+b,5*k,5*k,1)}}
  for(let i=0;i<5;i++)v.soft('#e8f0f0',x-36+i*18,y-28,20,9,.5)
  if(!open){v.line(wood[1],5,x,y-146,x,y-26);v.line(wood[1],5,x-38,y-88,x+38,y-88)}for(const d of [-1,1])v.poly('#e9dcc2',x+d*46,y-156,x+d*20,y-156,x+d*36,y-96,x+d*46,y-40)
  box(v,wood[0],x-52,y-22,104,8)
 },
 lampa(v,q,s){
  const {x,y}=q;box(v,wood[1],x-34,y-32,68,8);for(const d of [-26,26])beam(v,wood[1],5,x+d,y-24,x+d,y);v.rect(cream,x-22,y-33,44,3)
  const f=q.fl&&!v.calm?.5+.5*abs(sin(v.t/3)*cos(v.t/7)):1;v.g.globalAlpha=1;Props.egglamp(v,{x,y:y-32,on:q.on?true:false,s:1.25},s);if(q.on)v.glow('#ffcf7a',x,y-54,230*f,.6*f)
  if(q.cup)cup(v,x+25,y-33,1.1);if(q.hat)turn(v,x+27,y-52,.9,()=>hat(v,0,0,1,1.4))
 },
 kryjowka(v,q,s){
  const {x,y}=q,n=s.saga.time-(q.open??-999),a=n<40?sin(n/2)*.14*(1-n/40):0,w=v.calm?0:sin(v.t/4)*.3
  if(q.tail)turn(v,x+(q.n===2?22:26),y-(q.n===2?22:30),.5+w,g=>{for(const d of [-.35,0,.35])turn(v,0,0,d,()=>shape(v,'#fffaf0',g=>{g.moveTo(-4,4);g.quadraticCurveTo(-6,-14,1,-24);g.quadraticCurveTo(8,-12,5,4)}))})
  turn(v,x,y,a,()=>{const p={x:0,y:0};if(q.n%4===0)Props.barrel(v,{...p,s:1.08},s);else if(q.n%4===1)Props.crate(v,{...p,s:1.25},s);else if(q.n%4===2)Props.sack(v,{...p,s:1.3},s);else Props.basket(v,{...p,w:60},s)})
 }
}
const T=()=>SagaView.tools()
const holds={
 // Everything a hero carries in this story, in the order it was put on.
 rzeczy([x,y],k,f,p,q){
  const v=T(),s=now,g=s.saga;if(!g)return;const [hx,hy]=q[0]
  if(g.sheet){
   const w=v.calm?0:sin(v.t/9)*2,b=p.ground<0?p.y-6:p.y-2,said=g.time-(g.said??-99)<24
   shape(v,'#fffaf0',c=>{c.moveTo(hx-13,hy-2);c.quadraticCurveTo(hx-12,hy-17,hx,hy-17);c.quadraticCurveTo(hx+12,hy-17,hx+13,hy-2);c.quadraticCurveTo(p.x+21,p.y-34,p.x+24+w,b);for(let i=1;i<=6;i++)c.quadraticCurveTo(p.x+24-(i-.5)*8+w,b-7,p.x+24-i*8+w*(1-i/6),b)},2.2)
   v.line('#d8ccb4',2,hx-4,hy+14,p.x-8,b-12);v.line('#d8ccb4',2,hx+7,hy+16,p.x+9,b-14)
   const e=hx+f*6;v.disc(ink,e,hy-4,2.2);v.disc(ink,e-f*8,hy-4,2.2);v.poly(ink,e+f*2,hy-1,e+f*(said?25:21),hy+(said?-4:3),e+f*2,hy+8);v.poly(bill,e+f*3,hy+1,e+f*(said?21:17),hy+(said?-2:3),e+f*3,hy+6);if(said)v.poly(bill,e+f*3,hy+6,e+f*18,hy+11,e+f*2,hy+9)
  }
  if(g.hat&&!g.sheet)hat(v,hx,hy-7,f,k*1.2);else if(g.hat)hat(v,hx,hy-13,f,k*1.15)
  if(g.fire){const X=x+f*3,Y=y-2;beam(v,straw,3.4,X-f*4,Y+10,X+f*3,Y-14);const b=g.flame??1,l=-(g.wd||1)*(g.gust||0)*.9;turn(v,X+f*3,Y-14,l,()=>flame(v,0,0,.35+b*.85))}
  else if(g.cup)cup(v,x+f*4,y+5,.9)
 }
}
let now={}
// What she sees is drawn as light, so nobody has to guess.
function gaze(v,s,q){
 const g=s.saga,l=g.look;if(!l||q.hide)return;const f=q.f,x=q.x+f*24,y=q.y-62
 if(l===.5){const k=.5+.5*sin(g.time/4);v.label('?',q.x,q.y-96,30+k*4,'#ffe08a');return}
 const far=l===1?900:g.far||400,c=v.g.createLinearGradient(x,0,x+f*far,0);c.addColorStop(0,l===1?'#fff0b088':'#fff0b066');c.addColorStop(1,'#fff0b000');v.poly(c,x,y,x+f*far,y-90,x+f*far,q.y+4,x+f*90,q.y+4)
}
function beak(v,s,q){
 const g=s.saga,h=q.pose==='honk',sit=q.pose==='sit',x=q.x+q.f*(h?52:sit?30:37),y=q.y-(h?48:sit?42:62)
 if(g.beak==='kubek')turn(v,x,y+10,.2*q.f,()=>cup(v,0,4,.95));if(g.beak==='kapelusz')hat(v,x+q.f*4,y+4,q.f,1.2)
 if(g.pot){Props.pot(v,{x:q.x+q.f*19,y:q.y-56,s:.95,f:1},s)}
 // Wings out: this is where the wind ends.
 if(g.wings&&g.fire)for(const d of [-1,1]){const w=v.calm?0:sin(v.t/3+d)*3,X=q.x-q.f*4;shape(v,d*q.f>0?'#d8dcda':'#c4cac8',c=>{c.moveTo(X-d*5,q.y-34);c.quadraticCurveTo(X+d*22,q.y-66+w,X+d*64,q.y-70+w);for(let i=0;i<4;i++)c.quadraticCurveTo(X+d*(58-i*13),q.y-54+i*5+w,X+d*(51-i*13),q.y-50+i*6+w*.6);c.lineTo(X,q.y-22)})}
 if(g.licz&&s.saga.b.cnt)shout(v,q.x,q.y-84,String(s.saga.b.cnt),0,24+(s.saga.b.cnt>5?10:0))
}
// Four walls, two floors, one paper with small birds.
function house(v,s){
 const l=-140,r=2020;v.rect('#2a2028',l,-500,r-l,1106)
 for(const [y,h,c,d] of [[96,302,'#5a6a6c','#4a5a5e'],[414,186,'#7a5248','#684440']]){for(let x=l;x<r;x+=44)if(at(v,x,60))v.rect((x-l)/44%2?c:d,x,y,44,h);for(let x=l+22;x<r;x+=88)if(at(v,x,60))for(let j=0;j<h/64;j++){const a=x+(j%2)*44,b=y+34+j*64;v.poly('#e9d6a433',a-7,b,a+4,b-5,a+9,b,a+3,b+4,a-7,b)}v.rect('#3a2a2a',l,y+h-26,r-l,26);v.rect('#ffe6b022',l,y+h-26,r-l,2)}
 for(let i=0;i<8;i++){const x=l+i*230;if(at(v,x))v.poly('#1d161e',x,96,x+18,96,x+110,-60,x+92,-60)}v.rect('#1d161e',l,86,r-l,12)
 for(const x of [150,760,1180])if(at(v,x)){v.glow('#ffb45e',x,470,200,.45);v.line(ink,2.4,x,414,x,446);box(v,'#7a2a22',x-9,446,18,5);v.rect('#ffdf9a',x-7,451,14,17);box(v,'#7a2a22',x-9,468,18,4)}
 for(const x of [620])if(at(v,x)){v.glow('#ffb45e',x,270,170,.3);v.line(ink,2.4,x,96,x,246);v.rect('#ffdf9a',x-7,248,14,17);box(v,'#7a2a22',x-9,265,18,4)}
 // Shelves, a stove, five straw nests.
 box(v,wood[0],700,520,130,7);for(let i=0;i<5;i++)box(v,['#e6dcc4','#5d8a8c','#d6a24a','#c25a44','#e6dcc4'][i],712+i*23,500-(i%2)*6,14,20+(i%2)*6)
 Props.stove(v,{x:1180,y:600},s);Props.table(v,{x:1320,y:600,w:120,on:1},s);for(let i=0;i<3;i++)Props.plate(v,{x:1284+i*36,y:558,n:i===1?1:0,s:.9},s)
 for(let i=0;i<5;i++){const x=540+i*40;oval(v,straw,x,597,19,6)}
 box(v,wood[2],20,496,54,104);v.rect('#141018',26,502,42,98)
 for(let i=0;i<4;i++){const x=690+i*46;oval(v,straw,x,396,20,5)}
}
SagaView.add('s1',{
 sky:(s,b)=>({k:'tail',night:true}),
 still:s=>room(s),nobars:()=>true,
 props:things,holds,
 far(v,s,b){now=s;if(!room(s))v.stars(9,{wink:s.saga.wink&&s.saga.time-s.saga.wink<130?s.saga.time-s.saga.wink:-1,which:6,sharp:s.world.f.glasses})},
 solid(v,q,s){
  if(!room(s))return false
  if(q.w<200){box(v,wood[0],q.x,q.y,q.w,9);for(const d of [10,q.w-10])beam(v,wood[1],6,q.x+d,q.y+9,q.x+d,600);return true}
  const l=max(q.x,v.l-60),r=min(q.x+q.w,v.r+60);v.rect(ink,l,q.y-1.5,r-l,q.h+3);for(let x=floor(l/70)*70;x<r;x+=70){const a=max(l,x),b=min(r,x+68);if(b>a)v.rect(v.mix(wood[0],wood[1],v.hash(x/70+q.y)),a,q.y,b-a,min(q.h,16))}v.rect('#ffe6b044',l,q.y,r-l,2.4)
  if(q.h>20){v.rect('#1a141c',l,q.y+16,r-l,400)}return true
 },
 behind(v,s){now=s;if(room(s))house(v,s)},
 front(v,s,b){
  now=s;const q=s.players.find(p=>p.tag==='ges');if(!q)return
  if(!q.hide){gaze(v,s,q);beak(v,s,q);if(s.saga.time-(s.saga.bite??-99)<30)v.label('!',q.x,q.y-96,42,'#ff6a4a')}
  const g=s.saga;if(b?.k==='gaski'&&g.turn){const p=s.players[0],k=.5+.5*sin(g.time/7);v.glow('#ffe08a',p.x,p.y-40,80+k*20,.35)}
  if(g.gust>.2&&!v.calm)for(let i=0;i<16;i++){const a=((v.t*13+i*173)%1500)/1500,x=g.wd>0?v.r-a*(v.r-v.l):v.l+a*(v.r-v.l),y=300+v.hash(i)*300;v.g.globalAlpha=.5*g.gust;v.line('#eef4f2',2,x,y,x+g.wd*(60+v.hash(i+3)*70),y-4);v.g.globalAlpha=1}
  if(g.wings&&!g.gust)return
  if(g.wings&&g.gust<.2)for(let i=0;i<5;i++){const x=s.players[0].x+g.wd*(330-((g.time*3+i*60)%300)),y=440+v.hash(i)*140;v.line('#d8c06a',3,x,y,x+7,y-3)}
 }
})
}
