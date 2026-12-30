'use strict'
// Pictures of chapter 4. World hands over its palette; ropes, nets and everything that hangs are drawn here.
{
const {sin,cos,PI,min,max,abs,floor,exp}=Math,ink='#07191a',rope='#d9bf8a',red='#c8452f',cream='#f1e6c4',brass='#d8a94a',gold='#ffd98a'
const wood=['#a5825a','#7a5f45','#52433a','#2c2c2c'],LOW=712
const NET={'ch4.a':[3,4,6,8,11],'ch4.d':[1],'ch4.f':[2,3,4,6,7,8,9,10]},STRONG={'ch4.a':[3],'ch4.d':[1],'ch4.f':[7]}
const PLACE=s=>Arenas.maps[s.map].id
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#dff5c833',max(1,w*.25),...p)}
const cord=(v,...p)=>{v.line(ink,5,...p);v.line(rope,2.6,...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#eaffd933',x,y,w,2.2)}
const oval=(v,c,x,y,a,b,r=0)=>{v.g.fillStyle=c;v.g.beginPath();v.g.ellipse(x,y,a,b,r,0,7);v.g.fill()}
const shared=(v,k,q,s)=>{v.g.save();Props[k](v,q,s);v.g.restore()}
// The same shelf of things, nailed to the ceiling.
const hung=(v,k,x,y,q={},s)=>{const {g}=v;g.save();g.translate(x,y);g.scale(1,-1);Props[k](v,{...q,x:0,y:0},s);g.restore()}
const upside=(v,x,y,col,hat,f,size,key)=>{const {g}=v;g.save();g.translate(x,y);g.scale(1,-1);v.person(0,0,col,hat,f,size,key);g.restore()}
const lamp=(v,x,y,k=1,c='#ffc46a',on=1)=>{const w=v.calm?0:sin(v.t/43+x)*3;v.line(ink,2.4,x,y,x+w,y+26*k);if(on)v.glow(c,x+w,y+40*k,86*k,.55);v.rect('#7a2a22',x+w-8*k,y+25*k,16*k,4*k);v.rect(on?'#ffe9b0':'#6a7a70',x+w-7*k,y+29*k,14*k,18*k);v.rect('#7a2a22',x+w-8*k,y+47*k,16*k,3.5*k)}
// ---- Nets. The dent follows whoever came down last.
function mesh(v,x,w,n,top,deep,c,z){
 const {g}=v;g.strokeStyle=c;g.lineWidth=z;g.beginPath()
 for(let i=0;i<=n;i++){const X=x+w*i/n,u=sin(i/n*PI);for(const j of [i-1,i+1]){if(j<0||j>n)continue;const X2=x+w*j/n;g.moveTo(X,top(X));g.lineTo((X+X2)/2,top((X+X2)/2)+deep*u*.5+4);g.lineTo(X,top(X)+deep*u+6)}}
 g.stroke()
}
function net(v,s,x,y,w,key,strong,low){
 const d=s.saga.dent?.[key],a=d?s.saga.time-d[0]:999,amp=a<70?54*exp(-a/17)*cos(a/4.2)*(v.calm?.4:1):0,px=d?d[1]:0,{g}=v,rest=low?10:14
 const top=X=>{const u=max(0,min(1,(X-x)/w)),edge=min(1,min(u,1-u)*6);return y+rest*sin(u*PI)+amp*edge*max(0,1-abs(X-px)/150)**1.4},n=max(6,Math.round(w/(low?34:20))),deep=low?22:30
 g.lineCap='round';mesh(v,x,w,n,top,deep,low?'#0c2a2a':ink,low?3:3.6);mesh(v,x,w,n,top,deep,low?'#7f9a86':rope,low?1.3:1.6)
 const edge=(c,z,dash)=>{g.strokeStyle=c;g.lineWidth=z;g.setLineDash(dash||[]);g.beginPath();for(let i=0;i<=n;i++)g.lineTo(x+w*i/n,top(x+w*i/n));g.stroke();g.setLineDash([])}
 edge(ink,low?5:9);edge(strong?cream:low?'#9ab09a':rope,low?2.4:5.6);if(strong)edge(red,5.6,[16,16])
 if(!low)for(const e of [x,x+w]){v.disc(ink,e,y+1,9);v.disc(brass,e,y+1,6.5);v.disc(ink,e,y+1,3)}
}
// ---- What carries the road, seen from below
function ceiling(v,q,s){
 const l=max(q.x,v.l-60),r=min(q.x+q.w,v.r+60),y=q.y,{g}=v;if(r<l)return
 for(let i=floor(l/46);i*46<r;i++){const a=max(q.x,i*46),b=min(q.x+q.w,i*46+44);if(b>a){v.rect(ink,a-1,y-1,b-a+2,26);v.rect(v.mix(wood[1],wood[2],v.hash(i)),a,y,b-a,24);v.rect('#e6ffd444',a,y,b-a,2.4)}}
 v.rect(ink,l,y+24,r-l,22);v.rect(wood[2],l,y+26,r-l,16);v.rect('#b8e8c022',l,y+38,r-l,4)
 for(let i=floor(l/150);i*150<r;i++){const X=i*150+20;if(X<q.x+8||X>q.x+q.w-30)continue;box(v,wood[1],X,y+22,24,34);v.disc(ink,X+12,y+39,6);v.disc('#6d8a78',X+12,y+39,4);if(v.hash(i+2)>.45){const h=30+v.hash(i)*60;cord(v,X+12,y+50,X+12+(v.calm?0:sin(v.t/50+i)*4),y+56+h)}}
 // Slits between the boards let the day in.
 if(!Arenas.maps[s.map].night)for(let i=floor(l/310);i*310<r;i++){const X=i*310+190;if(X<q.x||X>q.x+q.w-60)continue;const k=g.createLinearGradient(0,y+44,0,y+420);k.addColorStop(0,'#e8ffd84a');k.addColorStop(1,'#e8ffd800');g.fillStyle=k;g.beginPath();g.moveTo(X,y+44);g.lineTo(X+12,y+44);g.lineTo(X+76,y+420);g.lineTo(X+16,y+420);g.fill()}
}
function board(v,x,y,w,o={}){
 for(const e of [x+12,x+w-12]){if(!o.bare)cord(v,e,y+4,e,o.top??y-300);v.disc(ink,e,y+2,6);v.disc(rope,e,y+2,4)}
 for(let i=0;i<w/38;i++)box(v,v.mix(wood[0],wood[1],v.hash(i+x)),x+i*38,y,min(37,w-i*38),11);v.rect(ink,x+6,y+12,w-12,5);v.rect(wood[2],x+6,y+12,w-12,3)
}
function sign(v,text,x,y,size=17,c='#2a1a18',bg='#e9dbab',a=0){const {g}=v;g.save();g.translate(x,y);g.rotate(a);const w=max(50,Lang.t(text).length*size*.52+22);box(v,bg,-w/2,-size-5,w,size+12);v.label(text,0,0,size,c,'center',null);g.restore()}
// Shoes tell more than faces.
const boot=(v,x,y,c,f=1)=>{v.poly(ink,x-7*f,y,x-7*f,y-16,x+5*f,y-16,x+6*f,y-8,x+16*f,y-5,x+16*f,y);v.poly(c,x-5*f,y-1.5,x-5*f,y-14,x+3.5*f,y-14,x+4.5*f,y-7,x+14*f,y-4,x+14*f,y-1.5)}
const shoe=(v,x,y)=>{v.poly('#0a2020',x-9,y+1,x-9,y-11,x+3,y-10,x+15,y-4,x+15,y+1);v.poly('#ffffff',x-7,y-1,x-7,y-9,x+2,y-8,x+13,y-3,x+13,y-1);v.glow('#ffffff',x+2,y-5,20,.35)}
function stall(v,x,y,w,name,[a,b]){
 const l=x-w/2;v.rect('#0a2222aa',l+4,y-112,w-8,70);box(v,wood[1],l,y-46,w,46);for(let i=0;i<7;i++)v.line('#0a202066',1.6,l+i*w/7,y-44,l+i*w/7,y-1);box(v,wood[0],l-5,y-50,w+10,8)
 for(const d of [-1,1]){beam(v,wood[1],5,x+d*w/2,y-48,x+d*w/2,y-118);cord(v,x+d*w/2,y-118,x+d*(w/2+14),y-330)}
 for(let i=0;i<8;i++){const p=l-10+i*(w+20)/8,q=(w+20)/8;v.poly(ink,p-1,y-132,p+q+1,y-132,p+q+1,y-112,p+q/2,y-104,p-1,y-112);v.poly(i%2?a:b,p,y-131,p+q,y-131,p+q,y-113,p+q/2,y-106,p,y-113)}
 v.glow('#ffc46a',x,y-92,110,.35);sign(v,name,x,y-136,16)
}
function shears(v,k=1,a=.4){const {g}=v;for(const d of [-1,1]){g.save();g.rotate(d*a);v.poly(ink,-3*k,2*k,-2*k,-28*k,4*k,2*k);v.poly('#d6e2e4',-1.6*k,0,-k,-25*k,2.4*k,0);g.strokeStyle=ink;g.lineWidth=5.4*k;g.beginPath();g.ellipse(d*4*k,12*k,5*k,8*k,0,0,7);g.stroke();g.strokeStyle=red;g.lineWidth=2.8*k;g.stroke();g.restore()}v.disc(brass,0,2*k,2.4*k)}
// White foam in the shape of whatever is really there. Whoever sees badly draws this.
function stone(v,s,x,y,w){
 const sharp=s.world.f.glasses
 if(sharp){for(let r=0;r<9;r++)for(let i=0;i<6;i++){const k=v.hash(r*7+i+x),a=x-w/2-r*5+i*(w+r*10)/6+(r%2)*9;v.rect(v.mix('#8d9f92','#4a625c',k),a,y+r*26,(w+r*10)/6-3,23);v.rect('#ffffff22',a,y+r*26,(w+r*10)/6-3,3)}v.poly('#a9bba6',x-w/2-6,y+5,x+w/2+6,y+5,x+w/2-4,y-7,x-w/2+4,y-7)}
 for(let i=0;i<30;i++){const k=v.hash(i+3),a=x-w*.62+(i%10)*w*.137,b=y+(sharp?120:-6)+floor(i/10)*46+(v.calm?0:sin(v.t/26+i*1.7)*7);v.soft('#f2fbf4',a,b,60+k*30,34+k*14,sharp?.4:.72)}
}
// ---- Six curtains: what sticks out below, what sticks out above
const below=[
 (v,x,y)=>{v.poly(ink,x-38,y-34,x+38,y-34,x+30,y-4,x-30,y-4);v.poly('#e6e2d0',x-35,y-32,x+35,y-32,x+28,y-6,x-28,y-6);v.rect('#a8e0e0',x-33,y-34,66,4);for(const d of [-24,24])v.disc(brass,x+d,y-3,4)},
 (v,x,y,open)=>{shared(v,'stool',{x,y,s:.9});if(!open)for(const [d,f] of [[-30,1],[-20,1],[18,-1],[29,-1]])boot(v,x+d,y-1,'#5a4a3a',f)},
 (v,x,y,open)=>{for(const d of [-20,-2])shoe(v,x+d,y-1);if(!open)boot(v,x+27,y-1,'#6a5a44',-1)},
 (v,x,y,open,s)=>{if(open)return;for(const d of [-14,2])boot(v,x+d,y-1,'#4a4a58',1);if(s.world.f.door===1)v.rect('#3f7a72',x+18,y-24,18,24)},
 (v,x,y,open)=>{if(!open)for(const d of [-12,6])boot(v,x+d,y-1,'#8a5a3a',-1)},
 (v,x,y,open)=>{if(open)return;for(const d of [-8,10])shoe(v,x+d,y-1);box(v,'#8a5a3c',x-36,y-22,20,20)}
]
const above={
 4:(v,x,y)=>v.poly('#d8b970',x-20,y+8,x-7,y+4,x-4,y-8,x+6,y-8,x+9,y+4,x+22,y+8),
 5:(v,x,y)=>shared(v,'pear',{x:x-12,y:y+30,s:1.1})
}
function drape(v,q,col,open,tug){
 const {g}=v,x=q.x,y=q.y,h=112
 if(open){for(const d of [-1,1]){v.poly(ink,x+d*42,y-h+4,x+d*24,y-h+4,x+d*30,y-22,x+d*43,y-20);v.poly(col,x+d*41,y-h+4,x+d*27,y-h+4,x+d*32,y-24,x+d*41,y-22)}return}
 g.fillStyle=ink;g.beginPath();g.moveTo(x-41,y-h+2);g.lineTo(x+41,y-h+2);g.lineTo(x+41+tug,y-24);g.lineTo(x-41+tug,y-24);g.fill()
 for(let i=0;i<6;i++){const a=x-39+i*13,o=(v.calm?0:sin(v.t/24+i+q.n)*2)+tug;v.poly(v.mix(col,i%2?'#ffffff':ink,i%2?.1:.18),a,y-h+4,a+13,y-h+4,a+13+o,y-27-(i%2)*3,a+o,y-27-((i+1)%2)*3)}
}
const things={
 klapa(v,q){
  const x=q.x,y=q.y,{g}=v,k=g.createLinearGradient(0,y-60,0,y+520);k.addColorStop(0,'#fff8d800');k.addColorStop(.14,'#fff8d88c');k.addColorStop(1,'#fff8d800');g.fillStyle=k;g.beginPath();g.moveTo(x-60,y-60);g.lineTo(x+60,y-60);g.lineTo(x+160,y+560);g.lineTo(x-140,y+560);g.fill()
  for(const d of [-1,1]){g.save();g.translate(x+d*72,y);g.rotate(d*.35);box(v,wood[1],d>0?0:-66,-8,66,8);g.restore()}
  beam(v,wood[1],7,x+132,y,x+132,y-70);sign(v,'UWAGA, DZIURA',x+132,y-62,19,red)
 },
 bait(v,q){const w=v.calm?0:sin(v.t/31)*5;v.line('#eaffe0aa',1.4,1652,150,q.x+w,q.y-20);v.g.save();v.g.translate(w,0);shared(v,'medal',{x:q.x,y:q.y+22,s:1.2});v.g.restore();v.line('#dfe6e0',2.4,q.x+w,q.y+20,q.x+w+7,q.y+27,q.x+w+12,q.y+18)},
 // ---- The market
 kram(v,q){const x=q.x,y=q.y;stall(v,x,y,q.w,'KAPELUSZE',['#c8752f',cream]);for(let i=0;i<5;i++){const a=x-56+i*28,b=y-92+(i%2)*13;v.line(ink,1.5,a,y-112,a,b);oval(v,'#7d6438',a,b+7,14,4);v.poly('#d8b970',a-13,b+6,a-6,b+4,a-4,b-6,a+4,b-6,a+6,b+4,a+13,b+6);v.line(red,1.6,a-5,b+2,a+5,b+2)}for(let i=0;i<3;i++){oval(v,'#7d6438',x-42+i*42,y-46,17,5);v.poly('#d8b970',x-52+i*42,y-47,x-46+i*42,y-60,x-38+i*42,y-60,x-32+i*42,y-47)}},
 // The fish have decided where up is.
 ryby(v,q){const x=q.x,y=q.y;stall(v,x,y,q.w,'RYBY ŚWIEŻE',['#4f8f9a',cream]);for(let i=0;i<5;i++){const a=x-56+i*28,h=52+v.hash(i)*20,w=v.calm?0:sin(v.t/26+i)*3;v.line(rope,1.4,a,y-46,a+w,y-46-h+20);v.g.save();v.g.translate(a+w,y-46-h);v.g.rotate(-PI/2+w*.02);shared(v,'fish',{x:0,y:7,s:.9});v.g.restore()}box(v,brass,x-14,y-62,28,4);v.line(ink,2,x,y-62,x,y-48)},
 relikwie(v,q){const x=q.x,y=q.y;stall(v,x,y,q.w,'LĄD. ORYGINAŁ',['#7a5a8a',cream]);for(let i=0;i<4;i++){const a=x-48+i*32;v.poly('#8a3a44',a-12,y-47,a+12,y-47,a+9,y-55,a-9,y-55);oval(v,ink,a,y-60,8.4,6.4);oval(v,v.mix('#b8b4a0','#7d8a84',v.hash(i)),a,y-60,7,5);v.disc('#ffffff88',a-2,y-62,1.4)}v.disc('#ffe9a033',x,y-84,16);sign(v,'NIE DOTYKAĆ',x,y-18,12)},
 // Curtains on ropes. One short hand's width is missing at the bottom.
 budka(v,q,s){
  const x=q.x,y=q.y,w=84,h=112,open=q.st===1,col=[red,'#3f8a80','#8a5a94','#c78a34','#4f7a9a',red][q.n]
  v.rect('#081e1e',x-w/2,y-h,w,h-1);for(let i=0;i<6;i++)v.rect(v.mix('#24403c','#17302f',v.hash(i+q.n)),x-w/2+i*14+1,y-h+2,12,h-3)
  if(!open)above[q.n]?.(v,x,y-h);below[q.n]?.(v,x,y,open,s);drape(v,q,col,open,q.tug&&s.tick-q.tug<8?6:0)
  v.line(ink,7,x-w/2-8,y-h+2,x+w/2+8,y-h+2);v.line(brass,3.6,x-w/2-8,y-h+2,x+w/2+8,y-h+2);for(const d of [-1,1]){cord(v,x+d*(w/2+6),y-h,x+d*(w/2+6),y-h-150);beam(v,wood[1],5,x+d*w/2,y,x+d*w/2,y-h+4)}
 },
 kula(v,q){const {g}=v;g.save();g.translate(q.x,q.y-9);g.rotate(-q.x/9);if(q.n===0){v.disc(ink,0,0,9);v.disc(brass,0,0,7.4);for(const [i,j] of [[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]])v.disc(ink,i,j,1.2)}else if(q.n===1){v.disc(ink,0,0,10.5);v.disc('#8fbf5a',0,0,9);v.line('#dcf0a0',1.6,-6,2,0,-6,6,2)}else{oval(v,ink,0,0,11,8);oval(v,'#c9a060',0,0,9.4,6.6);v.disc('#8a6a3a',3,-1,1.2)}g.restore()},
 drewno(v,q){if(q.n)shared(v,'plankpile',{x:q.x,y:q.y,w:150,n:q.n});box(v,'#e9dbab',q.x+58,q.y-70,40,18);v.line(ink,1.6,q.x+78,q.y-52,q.x+78,q.y-30);v.label('DACH',q.x+78,q.y-56,14,'#2a1a18','center',null)},
 // A curtain with two hands in it.
 zaslona(v,q,s){
  const a=min(1,(s.saga.b.t-q.at)/16),p=s.players.find(p=>p.id===s.saga.b.by),px=p?p.x:q.x,py=p?p.y-p.h*1.12:520,w=124*a,b=q.y-1,puff=q.puff?max(0,1-(s.saga.time-q.puff)/26):0,sw=i=>(v.calm?0:sin(v.t/22+i)*3)+(puff?sin(i)*26*puff:0),{g}=v
  const shape=()=>{g.beginPath();g.moveTo(px-24,py);g.quadraticCurveTo(px,py+16,px+24,py);g.quadraticCurveTo(q.x+w*.8,py+10,q.x+w,py+30);g.quadraticCurveTo(q.x+w+sw(1),b-40,q.x+w+sw(2),b);for(let i=7;i>=0;i--)g.quadraticCurveTo(q.x-w+(i+.5)*w/4+sw(i),b-(i%2?7:0),q.x-w+i*w/4,b);g.quadraticCurveTo(q.x-w+sw(4),b-40,q.x-w,py+30);g.quadraticCurveTo(q.x-w*.8,py+10,px-24,py)}
  shape();g.fillStyle='#5a1420';g.fill();g.save();g.translate(0,-2);shape();g.fillStyle='#ee4f38';g.fill();g.restore();g.save();shape();g.clip();g.globalAlpha=.4;for(let i=1;i<9;i++){g.strokeStyle=i%2?'#8a1c24':'#ff9a7a';g.lineWidth=i%2?7:2.5;g.beginPath();g.moveTo(px+(i-4.5)*7,py);g.quadraticCurveTo(q.x-w+i*w/4.5+sw(i),py+40,q.x-w+i*w/4.5+sw(i),b);g.stroke()}g.restore()
  if(puff>.3)for(let i=0;i<3;i++)v.soft('#ffffff',q.x+70+i*22,b-52-i*7,18,12,puff*.5)
 },
 // ---- The line and its end
 okno(v,q){
  const x=q.x,y=q.y
  if(q.n===1){beam(v,wood[1],7,x,y,x,y-128);sign(v,'KONIEC KOLEJKI',x+44,y-104,18,red);return}
  box(v,'#1c3a3a',x-60,y-214,220,214);for(let i=0;i<10;i++)v.rect(v.mix('#3c5c50','#2b4844',v.hash(i)),x-58+i*21.6,y-212,20,211)
  box(v,wood[2],x+18,y-118,92,66);v.rect('#ffdf98',x+22,y-114,84,58);v.glow('#ffcf7a',x+64,y-86,120,.5);for(let i=1;i<4;i++)v.line(wood[2],3,x+22+i*21,y-114,x+22+i*21,y-56);box(v,wood[0],x+10,y-52,108,9)
  sign(v,'CIOTKA LINA',x+50,y-172,25);sign(v,'LINY · SIECI · DRABINY',x+50,y-136,15);for(const d of [-1,1])lamp(v,x+50+d*92,y-210,.8,'#ff9a5a')
  for(let i=0;i<3;i++){v.g.strokeStyle=ink;v.g.lineWidth=8;v.g.beginPath();v.g.arc(x-34,y-24-i*11,17,0,7);v.g.stroke();v.g.strokeStyle=rope;v.g.lineWidth=5;v.g.stroke()}
 },
 lozko(v,q){shared(v,'bed',{x:q.x,y:q.y,n:1});lamp(v,q.x+50,q.y-150,.6)},
 // ---- Somebody caught in the own goods
 kokon(v,q){
  const x=q.x+(v.calm?0:sin(v.t/38)*5),y=q.y,{g}=v;cord(v,q.x,86,x,y-58);upside(v,x,y-68,'#7f9ad0','hood',-1,.9,'kokon')
  const web=(c,z)=>{g.strokeStyle=c;g.lineWidth=z;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(x,y-62);g.quadraticCurveTo(x+i*17,y-8,x+i*4,y+42);g.stroke()}for(let j=0;j<5;j++){const k=sin((j+1)/6*PI)*42;g.beginPath();g.moveTo(x-k,y-42+j*18);g.quadraticCurveTo(x,y-34+j*18,x+k,y-42+j*18);g.stroke()}};web(ink,4);web(rope,2);v.disc(red,x,y+42,6);v.disc(ink,x,y-62,7);v.disc(brass,x,y-62,5)
 },
 // ---- An inn that saves on floors
 karczma(v,q){
  const x=q.x,y=128;hung(v,'inn',x-60,y-6,{on:1})
  const {g}=v;cord(v,x+140,128,x+140,300);cord(v,x+240,128,x+240,300);g.save();g.translate(x+190,350);g.rotate(PI+(v.calm?0:sin(v.t/50)*.03));box(v,'#24302c',-62,-54,124,104);v.label('DZIŚ',0,-26,22,cream,'center',null);v.label('OGÓRKOWA',0,6,24,'#bfe08a','center',null);v.label('9/10',0,36,20,gold,'center',null);g.restore()
  // The counter is on our side of the world.
  box(v,wood[1],x+20,540,250,10);for(const d of [34,250])beam(v,wood[2],8,x+d,550,x+d,600);shared(v,'pot',{x:x+96,y:540,s:1.25});for(let i=0;i<3;i++)shared(v,'bowl',{x:x+38+i*7,y:540-i*8,s:1,on:i===2})
 },
 hamak(v,q){const y=q.y-52;for(const d of [-1,1])cord(v,q.x+d*96,y,q.x+d*120,128);shared(v,'net',{x:q.x,y,w:192,d:20});oval(v,cream,q.x-56,y+13,24,8,.2)},
 ogorek(v,q){const k=v.calm?0:(v.T%300)/300,x=q.x-(k>.3&&k<.8?(k-.3)*180:k>=.8?90*(1-k)*5:0),{g}=v;g.save();g.translate(x,q.y-23);g.rotate((q.x-x)/-12);oval(v,ink,0,0,13,6.5);oval(v,'#7fa83c',0,0,11.4,5);for(const d of [-5,0,5])v.disc('#c4dc7a',d,-1,1.1);g.restore()},
 // ---- Morning
 filar(v,q,s){stone(v,s,q.x,q.y,210)},
 laddern(v,q,s){
  const y=q.y;for(const d of [-13,13])beam(v,'#c9a86a',6,q.x+d,y+4,q.x+d,y+q.len);for(let i=0;i*24<q.len-10;i++)beam(v,'#e0c284',4,q.x-13,y+16+i*24,q.x+13,y+16+i*24)
  // The net he fell in, thread by thread.
  const n=s.saga.cutnet||0,g=v.g,l=q.x-150,r=q.x+130;for(const [c,w] of [[ink,4],[rope,1.8]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<=14;i++){const x=l+(r-l)*i/14,u=(i-7.5)/7,d=26*sin(i/14*PI);if(abs(u)<n*.055){g.moveTo(x,y);g.lineTo(x+(u<0?-5:5),y+34+(i%3)*8);continue}for(const j of [i-1,i+1]){if(j<0||j>14||abs((j-7.5)/7)<n*.055)continue;const X=l+(r-l)*j/14;g.moveTo(x,y+d*.4);g.lineTo((x+X)/2,y+d*.7+10);g.lineTo(x,y+d+16)}}g.stroke()}
  for(const [a,b] of [[l,q.x-13-n*3],[q.x+13+n*3,r]]){v.line(ink,8,a,y,b,y+9);v.line(rope,5,a,y,b,y+9)}for(const e of [l,r]){v.disc(ink,e,y,8);v.disc(brass,e,y,5.6);cord(v,e,y,e,64)}
 },
 pranie(v,q){shared(v,'washing',{x:q.x,y:q.y,w:210,h:92})},
 haz_nozyce(v,h){const {g}=v,on=h.age>=h.warn,y=h.y+h.h/2;g.save();g.translate(h.x,y);g.rotate(on?h.age*.35*Math.sign(h.vx):0);if(!on)v.glow('#ff6a3c',0,0,70,.6);shears(v,1.35,on?.35:.6);g.restore();if(on)for(let i=1;i<4;i++)v.soft('#eaffe8',h.x-h.vx*i*4,y,26,12,.28/i)},
 // Somebody's furniture, on its way down.
 haz_ladunek(v,h){
  const k=min(1,h.age/h.warn),fy=h.y+h.h,a=.5+.5*sin(v.t/3);if(h.age<h.warn){v.g.globalAlpha=.35+.4*k;v.line(red,4,h.x-h.w/2,fy+4,h.x+h.w/2,fy+4);v.g.globalAlpha=1;v.glow('#ff6a3c',h.x,fy,50+20*a,.4)}
  const y=h.age<h.warn?110+k*k*k*520:fy-(h.age-h.warn)*9,kind=['stove','anvil','barrel','chair'][h.n];v.line('#d9bf8a88',2,h.x,60,h.x+(1-k)*6,h.age<h.warn*.3?y-50:90);v.g.save();v.g.translate(h.x,y);v.g.rotate(k*.5*(h.n%2?1:-1));Props[kind](v,{x:0,y:20,s:kind==='anvil'?1.3:1});v.g.restore()
 }
}
// ---- What people carry here
let owed=0
const tool=()=>SagaView.tools()
const holds={
 kwit([x,y],k,f){const v=tool(),n=min(26,2+owed),{g}=v,w=v.calm?0:2,len=16+n*5,X=x+6*f;const strip=(c,z)=>{g.beginPath();for(let i=0;i<=8;i++)g.lineTo(X+(i/8)**2*len*.35*f+sin(v.t/15+i)*w*i/8,y-22*k+len*i/8);g.lineCap='butt';g.strokeStyle=c;g.lineWidth=z;g.stroke()};strip(ink,17*k);strip(cream,14*k);for(let i=0;i<n;i++){const u=(i+.6)/n,a=u*u*len*.35*f,b=y-22*k+len*u;v.line('#5a6a60',1.1,X-4*k+a,b,X+4*k+a,b)}},
 rod([x,y],k,f){const v=tool(),p=[x-8*f,y+8,x+30*f,y-42*k,x+52*f*k,y-54*k];v.line(ink,5*k,...p);v.line('#c79a52',2.8*k,...p);v.line('#eaffe0aa',1.2,x+52*f*k,y-54*k,x+56*f*k,y-10*k);v.disc(red,x+56*f*k,y-10*k,3.4)},
 podbierak([x,y],k,f){const v=tool(),{g}=v,X=x+40*f*k,Y=y-52*k,p=[x-14*f,y+16*k,X-10*f,Y+10*k];v.line(ink,7*k,...p);v.line(wood[0],4*k,...p);g.strokeStyle=rope;g.lineWidth=1.4;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(X+i*7*k,Y);g.quadraticCurveTo(X+i*5*k,Y+26*k,X+4*f,Y+36*k);g.stroke()}g.strokeStyle=ink;g.lineWidth=6*k;g.beginPath();g.ellipse(X,Y,23*k,9*k,0,0,7);g.stroke();g.strokeStyle=brass;g.lineWidth=3*k;g.stroke()},
 nozyce([x,y],k,f){const v=tool();v.g.save();v.g.translate(x+4*f,y-10*k);v.g.rotate(.5*f);shears(v,k*.95,.22);v.g.restore()},
 ladle([x,y],k,f){const v=tool(),p=[x,y+6*k,x+12*f*k,y-34*k];v.line(ink,5*k,...p);v.line('#c9d4d0',2.8*k,...p);v.poly(ink,x+3*f*k,y-36*k,x+25*f*k,y-36*k,x+19*f*k,y-24*k,x+9*f*k,y-24*k);v.poly('#c9d4d0',x+5*f*k,y-34.5*k,x+23*f*k,y-34.5*k,x+18*f*k,y-26*k,x+10*f*k,y-26*k)},
 koc([x,y],k,f,p){const v=tool(),X=p.x+18*f;for(let i=0;i<5;i++)v.rect(i%2?'#b8863c':'#5a6a8a',X-26+i*10.4,p.y-92,10.6,84+(i%2)*4);v.line(ink,4,X-30,p.y-92,X+30,p.y-92)},
 basket([x,y],k){shared(tool(),'basket',{x,y:y+34*k,w:32*k,s:.8})},
 // A trowel in one hand, the tree in the other.
 kielnia([x,y],k,f,p,q){const v=tool();shared(v,'pear',{x:x+3*f,y:y+6*k,s:1.15*k});const [a,b]=q?.[6]||[x-20*f,y];v.g.save();v.g.translate(a,b);v.g.rotate(f*.9);v.line(ink,6*k,0,4,0,-8*k);v.line(red,3.6*k,0,4,0,-8*k);v.poly(ink,-9*k,-10*k,9*k,-10*k,0,-34*k);v.poly('#dfe8e6',-6.6*k,-11.6*k,6.6*k,-11.6*k,0,-30*k);v.g.restore()}
}
// ---- Rooms
function town(v,s){
 for(let i=floor(v.l/250)-1;i*250<v.r+200;i++){const x=i*250+70+v.hash(i)*60;if(x<-100||x>3500)continue;const n=abs(i*7)%5,h=112+v.hash(i+3)*52;hung(v,'house',x,126,{n,w:92+v.hash(i+9)*30,h,on:v.hash(i+4)>.3?1:0},s)
  if(i%2)upside(v,x+118,128,['#7f9a6a','#a97a8a','#c9a25a'][abs(i)%3],['cap','bun','straw'][abs(i+1)%3],i%4===1?1:-1,.82,'sufit'+i);else lamp(v,x+122,126,1.1,i%4?'#ffc46a':'#ff8a5a')}
 // Washing, strung between two roofs that point at the water.
 for(const x of [720,1920,2760]){cord(v,x-90,300,x,318,x+90,300);for(let i=0;i<4;i++){const a=x-66+i*38,w=v.calm?0:sin(v.t/24+i)*4;v.poly([red,cream,'#4f8f86','#d8a94a'][i],a,309,a+24,310,a+24+w,346,a+w,344)}}
}
function low(v,s){const l=v.l-60,r=v.r+60;net(v,s,l,LOW+4,r-l,'low',0,1)}
function shelf(v,s,q){
 const {g}=v,f=s.saga.solids.find(f=>f.id===q.id),cut=s.saga.snip?.n===q.n,mid=q.x+q.w/2,ends=[q.x+12,q.x+q.w-12]
 if(!f||q.st===0){for(const e of ends)cord(v,e,86,e+(v.calm?0:sin(v.t/20+e)*7),190);return}
 const shake=cut&&!v.calm?sin(v.t*1.7)*2.4:0,y=f.y
 if(cut)v.glow('#ff6a3c',mid,y+4,150,.5)
 for(const e of ends)if(q.st!==2){if(cut)v.line('#ff8a5a',11,e,86,e,y);cord(v,e+shake,y+2,e,86)}else{cord(v,e,y+2,e+8,y-60);cord(v,e,86,e+sin(v.t/9)*12,190)}
 board(v,q.x+shake,y,q.w,{bare:1});if(q.own){v.poly(red,mid-46,y,mid+46,y,mid+38,y-9,mid-38,y-9);for(const d of [-46,46])v.disc(gold,mid+d,y+1,4)}
 if(cut)for(const e of ends){g.save();g.translate(e,y-110);g.rotate(PI/2*(e<mid?1:-1));shears(v,1.5,.18+.3*abs(sin((s.saga.time-s.saga.snip.at)/7.5)));g.restore()}
}
function office(v,s){
 // Goods of the house: coils, ladders, half a map.
 for(let i=0;i<5;i++){const x=150+i*300;if(i===2)continue;cord(v,x,70,x,150);for(let j=0;j<3;j++){v.g.strokeStyle=ink;v.g.lineWidth=11;v.g.beginPath();v.g.ellipse(x,178,26-j*2,34-j*2,0,0,7);v.g.stroke();v.g.strokeStyle=v.mix(rope,'#4a5a44',j*.25);v.g.lineWidth=7;v.g.stroke()}}
 for(const [x,h] of [[300,190],[352,230],[1130,210]]){for(const d of [-13,13])beam(v,'#c9a86a',5,x+d,84,x+d,84+h);for(let y=104;y<80+h;y+=24)beam(v,'#e0c284',3.6,x-13,y,x+13,y)}
 const x=700,y=150,{g}=v;box(v,'#6a4a34',x-70,y-10,150,128);v.poly('#ecd9a8',x-62,y-2,x+44,y-2,x+36,y+18,x+50,y+34,x+34,y+56,x+48,y+76,x+38,y+94,x+46,y+110,x-62,y+110);g.strokeStyle='#8a5a3a';g.lineWidth=2.4;g.beginPath();g.moveTo(x-54,y+88);g.bezierCurveTo(x-20,y+82,x+4,y+60,x+36,y+38);g.stroke();for(let i=0;i<5;i++)v.disc(red,x-46+i*19,y+85-i*i*2.6,2.6);g.strokeStyle='#5a7a8a';g.lineWidth=1.4;for(let i=0;i<3;i++){g.beginPath();g.arc(x-34+i*22,y+24+i*6,8,PI,0);g.stroke()}
 for(const q of s.saga.pl||[])shelf(v,s,q)
 sign(v,'DRABINY. REKLAMACJI BRAK',300,336,16)
}
// A wall of piles with one missing. Eight small lights live in the gap, for whoever swings high enough.
function gap(v,s){
 const {g}=v,sw=s.saga.sw||0,L=min(v.l,-40),R=max(v.r,1540),x=150,y=352,w=330,h=146,sharp=s.world.f.glasses,up=max(.12,min(1,(-sw-.25)/.35))
 g.save();g.beginPath();g.rect(L,100,R-L,520);g.roundRect(x,y,w,h,18);g.clip('evenodd');v.rect('#0d2a2c',L,100,R-L,520);for(let i=floor(L/62);i*62<R;i++){v.rect(v.mix('#264a48','#183634',v.hash(i)),i*62+3,100,56,520);v.rect('#7fc0a41c',i*62+v.hash(i+3)*36,100,6,520)}for(const b of [190,506])v.rect('#1b3b39',L,b,R-L,22);g.restore()
 g.strokeStyle=ink;g.lineWidth=7;g.beginPath();g.roundRect(x,y,w,h,18);g.stroke();g.strokeStyle='#5f8a76';g.lineWidth=2.4;g.stroke()
 g.save();g.beginPath();g.roundRect(x+3,y+3,w-6,h-6,16);g.clip();const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#10343c');q.addColorStop(.52,'#4f8a80');q.addColorStop(.56,'#2c5c60');q.addColorStop(1,'#123236');g.fillStyle=q;g.fillRect(x,y,w,h)
 for(let i=0;i<8;i++){const a=x+34+i*37+v.hash(i+3)*12,b=y+h*.5-v.hash(i+8)*6,k=.7+.4*v.hash(i+5),l=up*(v.calm?1:.85+.15*sin(v.t/23+i*2));if(sharp){v.soft(gold,a,b,9*k,9*k,.7*l);v.disc('#fffbe6',a,b,2*k);v.soft(gold,a,b+18,3,16,.4*l)}else{v.soft(gold,a,b,18*k,13*k,.75*l);v.soft('#fff6da',a+1,b,9*k,7*k,.7*l);v.soft(gold,a,b+22,7,18,.25*l)}}
 for(let i=0;i<9;i++)v.soft('#eaf8ee',x+(i*43+(v.calm?0:v.t*.12))%(w+60)-30,y+h-14+sin(i*2)*5,40,11,.32);g.restore()
}
function swing(v,s){
 const a=s.saga.sw||0,x=700+sin(a)*300,y=250+cos(a)*300;for(const d of [570,830])beam(v,wood[1],9,d,250,d,128);beam(v,wood[1],13,560,250,840,250)
 for(const d of [-34,34])cord(v,700+d,252,x+d*cos(a),y-d*sin(a));v.g.save();v.g.translate(x,y);v.g.rotate(-a);box(v,wood[0],-48,0,96,10);v.rect(red,-46,-5,92,6);v.g.restore()
 // Old wood with fresh letters, readable only from above.
 beam(v,'#8a7a66',17,300,316,560,316);for(let i=0;i<24;i++)v.line('#f0e4c0',1.5,330+i*9,311+(i%3),332+i*9+(i%2)*3,321-(i%2)*2);v.soft('#ffe2a0',440,316,130,18,max(0,-a-.3)*.6)
 // The spoon side.
 const sip=s.saga.sip&&s.saga.time-s.saga.sip<26;if(!sip)shared(v,'bowl',{x:1000,y:398});beam(v,wood[1],6,966,400,1034,400);cord(v,970,398,978,322);cord(v,1030,398,1022,322)
}
// One scarf in the making, four people long.
function knit(v,s){
 const a=s.players.find(p=>p.tag==='kol'&&p.ph===1),b=s.players.find(p=>p.tag==='kol'&&p.ph===3);if(!a||!b||a.go||a.x>b.x)return
 const n=22,x=u=>a.x+12+(b.x-a.x-10)*u,y=u=>560+sin(u*PI*2)**2*12
 for(let i=0;i<n;i++){const p=x(i/n),q=x((i+1)/n)+1,c=y(i/n),d=y((i+1)/n);v.poly(ink,p,c-9,q,d-9,q,d+9,p,c+9);v.poly([red,cream,'#4f8f86','#d8a94a'][i%4],p,c-7,q,d-7,q,d+7,p,c+7)}
 for(const d of [0,8])v.line('#eaf4ea',2.4,a.x+10,556+d,a.x+30,544+d*2)
}
// Where the fishers keep what has fallen from above.
function camp(v){
 for(const [k,x,y,q] of [['umbrella',2830,556,{col:'#c8752f'}],['chair',2880,560,{}],['basket',3055,600,{w:60}],['wheel',3110,600,{r:24}],['door',3900,600,{n:1}],['suitcase',3990,600,{}],['barrel',4240,600,{}]])if(x>v.l-100&&x<v.r+100)shared(v,k,{x,y,...q})
 if(v.r>3700){cord(v,3870,420,3870,84);cord(v,4000,420,4000,84);sign(v,'SPADŁO, WIĘC NASZE',3935,440,20,red)}
}
// The clerk travels in a basket on a line.
const clerk=s=>s.saga.kosz&&s.players.find(p=>p.tag==='kosz')
function cableway(v,s){const k=clerk(s);if(!k)return;cord(v,v.l-20,150,v.r+20,150);for(const d of [-26,26])cord(v,k.x,152,k.x+d,k.y-30);v.disc(ink,k.x,150,10);v.disc(brass,k.x,150,7)}
function cradle(v,s){const k=clerk(s);if(!k)return;const {x,y}=k;v.poly(ink,x-34,y-26,x+34,y-26,x+27,y+12,x-27,y+12);v.poly('#b88f52',x-31,y-23,x+31,y-23,x+25,y+9,x-25,y+9);for(let i=0;i<4;i++)v.line('#6a4f2c',1.6,x-29+i*2,y-16+i*7,x+29-i*2,y-16+i*7)}
const rooms={
 'ch4.a':(v,s)=>{low(v,s);if(v.r>1500&&v.l<4300)camp(v)},
 'ch4.b':town,
 'ch4.c':(v,s)=>{for(let i=0;i<9;i++)hung(v,'house',260+i*350,126,{n:i%5,w:96,h:104+v.hash(i)*50,on:i%3?1:0},s);knit(v,s)},
 'ch4.d':office,
 'ch4.e':(v,s)=>{gap(v,s);swing(v,s)},
 'ch4.f':(v,s)=>{low(v,s);for(let i=1;i<8;i+=2)hung(v,'house',700+i*620,62,{n:i%5,w:100,h:120+v.hash(i)*40,on:0},s);cableway(v,s)}
}
SagaView.add('ch4',{
 props:things,holds,bare:true,
 sky:(s,b)=>({k:'under',night:!!Arenas.maps[s.map].night||b?.k==='patrol'}),
 far(){World.sea(785)},
 nobars:(s,b)=>['dziura','targ','patrol','kolejka','hustawka','poscig','lapie','wyjscie'].includes(b?.k),
 solid(v,q,s){
  if(q.i>=500)return false;const m=PLACE(s)
  if(NET[m]?.includes(q.i)){net(v,s,q.x,q.y,q.w,q.i,STRONG[m].includes(q.i));return true}
  if(q.t===0&&q.y<150){ceiling(v,q,s);return true}
  if(q.t===1){board(v,q.x,q.y,q.w,{top:128});return true}
  return false
 },
 behind(v,s){owed=s.saga.bill||0;rooms[PLACE(s)]?.(v,s)},
 front(v,s,b){
  // Whoever sits in a bath sits behind its rim.
  for(const q of s.saga.props)if(q.k==='budka'&&q.n===0&&q.st===1)below[0](v,q.x,q.y)
  if(PLACE(s)==='ch4.f')cradle(v,s)
  // Eyes of the patrol.
  if(b?.k==='patrol'){v.g.globalAlpha=max(0,min(.34,(s.saga.time-(s.saga.dark||0))/90*.34));v.rect('#041214',v.l-60,-200,v.r-v.l+120,1200);v.g.globalAlpha=1;for(const p of s.players)if(p.hold==='lantern')v.glow('#ffc46a',p.x+16*p.f,p.y-40,210,.5)}
  if(b?.k==='lapie'&&!s.world.f.glasses)for(let i=0;i<7;i++)v.soft('#f2fbf4',4800+i*44,846+(v.calm?0:sin(v.t/24+i)*6),64,26,.6)
 },
 screen(v,s,b){
  // The account, for everybody who likes numbers.
  if(b?.k!=='wyjscie'&&!(b?.k==='poscig'&&s.saga.bill))return
  const u=v.H/720,k=v.touch?1.15:1,x=v.W-92*u*k,y=v.touch?v.H*.2:74*u,{g}=v;g.save();g.translate(x,y);g.rotate(.03);g.scale(u*k,u*k);v.poly(ink,-58,-46,58,-46,58,48,46,42,34,48,22,42,10,48,-2,42,-14,48,-26,42,-38,48,-50,42,-58,48);v.poly(cream,-55,-43,55,-43,55,42,46,38,34,44,22,38,10,44,-2,38,-14,44,-26,38,-38,44,-50,38,-55,42);v.label('ODBICIA',0,-22,17,'#5a4a3a','center',null);v.label(String(s.saga.bill||0),0,24,42,red,'center',null);g.restore()
 }
})
}
