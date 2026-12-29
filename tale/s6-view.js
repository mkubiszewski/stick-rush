'use strict'
// Pictures of side chapter 6.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#0f151b',cream='#e9e2cc',red='#ff5a3c',yel='#f0c23c',rope='#caa870'
const THINGS=['chair','teapot','accordion','umbrella','drum','pot','goose']
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff6dc3a',x,y,w,2)}
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#f2f0dc2e',max(1,w*.25),...p)}
const at=(v,x,y,a,f,k=1)=>{const {g}=v;g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);f();g.restore()}
// ---- Whose colour: until the engine can ask the chapter, player one is yellow while this picture is being drawn.
let seen=-1e9
if(typeof BrawlView!=='undefined'){
 const list=BrawlView.colors,own=list[0]
 Object.defineProperty(list,0,{configurable:true,enumerable:true,get:()=>performance.now()-seen<140?yel:own})
}
// ---- A long scarf from a hand to wherever it has arrived. calm: no waves.
function silk(v,x0,y0,x1,y1,col,w=9){
 const {g}=v,d=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/d,ny=(x1-x0)/d,n=max(8,min(30,floor(d/36))),up=[],dn=[]
 for(let i=0;i<=n;i++){const k=i/n,a=sin(k*PI)*(sin(v.T/4-k*9)*min(22,d*.03)-min(70,d*.09)*(nx*0+1)*.4),x=x0+(x1-x0)*k+nx*a*(ny>0?1:-1)*0+nx*sin(v.T/4-k*9)*sin(k*PI)*min(18,d*.03),y=y0+(y1-y0)*k-sin(k*PI)*min(60,d*.08)+ny*sin(v.T/4-k*9)*sin(k*PI)*min(18,d*.03),h=w*(.55+.45*k);up.push([x+nx*h*.5,y+ny*h*.5]);dn.unshift([x-nx*h*.5,y-ny*h*.5])}
 g.beginPath();for(const p of [...up,...dn])g.lineTo(p[0],p[1]);g.closePath();g.lineJoin='round';g.strokeStyle='#4a0f1c';g.lineWidth=3.4;g.stroke();g.fillStyle=col;g.fill()
 v.line('#ffffff55',1.4,...up.flat())
}
function knot(v,x,y,col,r=24){const {g}=v;for(const [c,w] of [['#4a0f1c',10],[col,6.4]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,r,r*.5,.2,0,PI*2);g.stroke()}}
const hand=p=>[p.x+p.f*8,p.y-(p.pose==='sleep'?10:p.pose==='sit'?26:38)]
// ---- Things that fall, drawn by the common shelf, turned about their middle.
function thing(v,n,x,y,a=0,k=1){
 if(n===7)return at(v,x,y,a,()=>door(v,0,0,0),k)
 const mid=n===0?-30:n===3?-34:-16;at(v,x,y+mid*k,a,()=>{v.g.translate(0,-mid);Props[THINGS[n]]({...v,x:0},{x:0,y:0,n:1,on:n===5?0:1,st:'sit',f:1},{})},k)
}
function door(v,x,y,open){
 const {g}=v;box(v,'#6d4a34',x-34,y-128,8,128);box(v,'#6d4a34',x+26,y-128,8,128);box(v,'#6d4a34',x-40,y-136,80,10)
 const w=52*(open?.24:1);g.fillStyle=ink;g.fillRect(x-27,y-126,w+3,126);g.fillStyle='#4f7f86';g.fillRect(x-26,y-125,w,124);g.fillStyle='#3c666d';for(const Y of [-114,-58])g.fillRect(x-26+w*.16,y+Y,w*.68,44);v.disc('#e0b860',x-26+w*.84,y-62,3.6);if(!open){v.rect('#e0b860',x-12,y-76,22,5);v.label('12',x,y-94,15,cream)}
}
function tower(v,x,y,list,lean){list.forEach((n,i)=>{const h=i*30,dx=sin(lean*(i+1)*.8)*h*.8;thing(v,n,x+dx,y-h,lean*(i+1)*.5,.82)})}
// A pair of round lenses. k: size.
function specs(v,x,y,k=1,a=0){at(v,x,y,a,()=>{for(const d of [-8,8]){v.disc('#dff2f466',d,0,6.6);v.g.strokeStyle=ink;v.g.lineWidth=3.6;v.g.beginPath();v.g.arc(d,0,6.8,0,PI*2);v.g.stroke();v.g.strokeStyle='#d8b060';v.g.lineWidth=1.6;v.g.beginPath();v.g.arc(d,0,6.8,0,PI*2);v.g.stroke()}v.line(ink,3,-2,-1,2,-1);v.line('#ffffffcc',1.4,-11,-3,-7,-5.5)},k)}
function book(v,x,y,s){const {g}=v;box(v,'#7a5236',x-24,y-44,48,7);beam(v,'#7a5236',5,x-17,y-38,x-20,y);beam(v,'#7a5236',5,x+17,y-38,x+20,y);at(v,x,y-45,0,()=>{v.poly(ink,-19,-2,-17,-12,0,-8,17,-12,19,-2,0,2);v.poly('#fff8e6',-16,-3,-15,-10,0,-6,0,0);v.poly('#f4ead0',16,-3,15,-10,0,-6,0,0)});g.globalAlpha=1}
// The two columns, on paper, in pencil.
function table(v,s,b){
 const g=s.saga,{W,H}=v,u=max(.74,H/720),w=178*u,h=112*u,x=W-w-(v.touch?14:22)*u,y=v.touch?14*u:H-h-24*u,c=v.g
 if(g.sc===undefined||s.phase!=='fight'||g.veil||['brzeg','szkla','powrot'].includes(b?.k))return
 at(v,x+w/2,y+h/2,-.03,()=>{
  c.translate(-w/2,-h/2);v.rect('#00000055',4*u,5*u,w,h);v.rect('#f3e8cb',0,0,w,h);for(let i=1;i<5;i++)v.line('#7f9db033',1,8*u,(18+i*20)*u,w-8*u,(18+i*20)*u);v.line('#c2402e88',1.4*u,w*.62,6*u,w*.62,h-8*u);for(let i=0;i<5;i++)v.disc('#2a3038',(18+i*35)*u,2*u,2.6*u)
  const T=(t,X,Y,z,col='#39424c',al='left')=>v.label(t,X,Y,z*u,col,al,null)
  T('IGA',12*u,24*u,17);T(Lang.t(s.saga.b?.k==='rano'?'(spała)':'(śpi)'),47*u,24*u,13,'#6d7680');T('JA',w*.62+14*u,24*u,17)
  const n=g.sc;for(let i=0;i<min(n,20);i++){const f=floor(i/5),j=i%5,X=(14+(f%3)*32)*u,Y=(36+floor(f/3)*34)*u;if(j<4)v.line('#39424c',2.2*u,X+j*6*u,Y,X+j*6*u-1.5*u,Y+24*u);else v.line('#39424c',2.2*u,X-4*u,Y+19*u,X+23*u,Y+4*u)}
  if(g.ja){const X=w*.62+26*u;v.line(red,3.4*u,X,38*u,X-2*u*g.ja,(38+30*g.ja)*u)}else if(b?.k!=='rano'||(b.st??0)<3)T('0',w*.62+20*u,60*u,20,'#8a929a')
 })
}
const quilt=(v,x,y)=>{v.poly(ink,x-34,y-14,x+30,y-19,x+36,y,x-36,y);v.poly('#a8554a',x-32,y-13,x+28,y-17,x+33,y-1,x-34,y-1);for(const [d,c] of [[-22,'#d8a04a'],[-2,'#5d8a8c'],[16,'#e6dcc4']])v.poly(c,x+d,y-13,x+d+12,y-14,x+d+11,y-4,x+d-1,y-3)}
const things={
 spad(v,q,s){if(q.on)v.soft('#ffe2a8',q.x,q.y-20,74,64,.42);thing(v,q.n,q.x,q.y,q.a||0)},
 karczma(v,q,s){Props.inn(v,{x:q.x,y:q.y,on:s.world.beat==='rano'?1:0,w:q.w});if(s.world.beat==='rano')return;for(let i=0;i<3;i++){const k=v.calm?.35+i*.2:(v.t/110+i/3)%1;v.label('Z',q.x+60+k*50,q.y-250-k*70,22+k*22,'#e8f0ea'+['ee','bb','88'][i])}},
 lawka(v,q){Props.bench(v,{x:q.x,y:q.y,w:120})},
 latarnia(v,q){Props.lampstand(v,{x:q.x-32,y:q.y,on:1})},
 zeszyt(v,q,s){book(v,q.x,q.y,s)},
 // Somebody measures even the blanket.
 lozkor(v,q,s){const r=s.players.find(p=>p.kind==='rownia'),k=r?.krzywo?1:0;Props.bench(v,{x:q.x,y:q.y,w:140});at(v,q.x+14,q.y-46,k*.42,()=>{v.rect(ink,-43,-4,86,8);v.rect('#e8c878',-41.5,-2.5,83,5);for(let i=0;i<9;i++)v.line(ink,1,-37+i*9,-2.5,-37+i*9,.5)})},
 deskal(v,q){Props.plankpile(v,{x:q.x,y:q.y,w:120,n:2})},
 drzwi(v,q){door(v,q.x,q.y,q.open)},
 lozkol(v,q){const z=q.z||1,sea=z<.5;at(v,q.x,q.y+(sea?sin(v.T/30)*3:0),(q.a||0)+(sea?sin(v.T/37)*.06:0),()=>{Props.bed({...v,x:0},{x:0,y:0,n:0});v.disc(ink,-37,-38,11);v.disc('#2a2530',-37,-38,9.4);v.poly('#8fb0c4',-46,-43,-29,-45,-58,-58);v.disc(cream,-58,-58,4)},z)},
 stos(v,q){(q.list||[]).forEach((n,i)=>thing(v,n,q.x+[-32,14,44][i%3],q.y,[0,.1,0][i%3]))},
 szkla(v,q){v.glow('#fff0c8',q.x,q.y,64,.34);specs(v,q.x,q.y,1.5,q.a||0)}
}
// ---- Carried and worn. h: hand, q: joints.
const mask=(v,x,y,k,f)=>{v.line(ink,8.6*k,x-7*k*f,y-2.6*k,x+8*k*f,y-2*k);v.line('#5d7fa8',6.4*k,x-7*k*f,y-2.6*k,x+8*k*f,y-2*k);v.line(cream,1.3*k,x+1*k*f,y-2.4*k,x+3*k*f,y-.8*k,x+5.4*k*f,y-2.2*k)}
const face=(v,x,y,k,f,a=0)=>specs(v,x+4*k*f,y-1.6*k,.62*k,a)
const holds={
 opaska(h,k,f,p,q){const v=SagaView.tools();mask(v,q[0][0],q[0][1],k,f)},
 szkla(h,k,f,p,q){const v=SagaView.tools();if(p.kind==='iga'){mask(v,q[0][0],q[0][1],k,f);face(v,q[0][0]+3*f,q[0][1]+4,k,f,.25)}else specs(v,h[0]+6*f,h[1]-4,k)},
 oba(h,k,f,p,q){const v=SagaView.tools();mask(v,q[0][0],q[0][1],k,f);face(v,q[0][0],q[0][1],k,f,-.1)},
 okulary(h,k,f,p,q){face(SagaView.tools(),q[0][0],q[0][1],k,f)},
 poducha(h,k,f,p,q){const v=SagaView.tools();mask(v,q[0][0],q[0][1],k,f);at(v,q[2][0]+13*k*f,q[2][1]-13*k,.2*f,()=>{v.g.fillStyle=ink;v.g.beginPath();v.g.roundRect(-15*k,-12*k,30*k,24*k,7*k);v.g.fill();v.g.fillStyle='#f4ecd8';v.g.beginPath();v.g.roundRect(-13.4*k,-10.4*k,26.8*k,20.8*k,6*k);v.g.fill();v.line('#c2402e99',2*k,-8*k,-9*k,-8*k,9*k);v.line('#c2402e99',2*k,8*k,-9*k,8*k,9*k)})},
 kocyk(h,k,f,p){const v=SagaView.tools();quilt(v,p.x+6*f,p.y)}
}
// ---- What the glass shows. Everything is drawn around 0,0 and three times larger.
const sights={
 gwiazdy(v){for(let i=0;i<8;i++){const x=-150+i*43,y=v.hash(i+8)*34-8;v.soft('#ffd98a',x,y,30,26,.55);v.rect(ink,x-9,y-13,18,4);v.rect('#fff3cf',x-7,y-9,14,18);v.line('#7a5a2a',1.6,x,y-9,x,y+9);v.rect(ink,x-9,y+9,18,4);v.line('#c8a45a55',2,x,y+20,x,y+46)}},
 lozko(v){const s=sin(v.T/30)*3;v.rect('#2c4a58',-160,14,320,130);for(let i=0;i<4;i++)v.line('#9cc4c855',2.5,-90+i*44,26+i*9,-60+i*44,26+i*9);at(v,0,14+s,sin(v.T/37)*.05,()=>{Props.bed({...v,x:0},{x:0,y:8,n:0});v.disc(ink,-37,-30,11);v.disc('#2a2530',-37,-30,9.4);v.poly('#8fb0c4',-46,-35,-29,-37,-58,-50);v.disc(cream,-58,-50,4);v.label('Z',-18,-62,20,'#e8f0ea')})},
 mewa(v,open){beam(v,'#6b533f',13,0,22,0,160);const {g}=v;g.fillStyle=ink;g.beginPath();g.ellipse(0,0,36,23,-.06,0,PI*2);g.fill();g.fillStyle='#f2efe6';g.beginPath();g.ellipse(0,0,33.5,20.5,-.06,0,PI*2);g.fill();v.poly('#8c98a4',-46,-4,-4,-12,12,2,-14,9);v.disc(ink,24,-20,15);v.disc('#f2efe6',24,-20,12.6);v.poly(ink,34,-24,56,-17,34,-12);v.poly('#e8a23c',35,-21.5,52,-17,35,-14.5);if(open)v.disc(ink,28,-22,3);else v.line(ink,2,24,-21,28,-19.5,32,-21);for(const d of [-6,8])v.line('#e8a23c',3,d,20,d,27)},
 twarz(v){const {g}=v;v.disc(ink,0,0,47);v.disc('#2a1d28',0,0,44);g.fillStyle=ink;g.beginPath();g.roundRect(-48,-26,96,27,10);g.fill();g.fillStyle='#5d7fa8';g.beginPath();g.roundRect(-45,-23,90,21,8);g.fill();for(const d of [-20,18]){g.strokeStyle=cream;g.lineWidth=3;g.beginPath();g.arc(d,-17,8,.25,PI-.25);g.stroke()}g.strokeStyle='#f6ead2';g.lineWidth=4;g.beginPath();g.arc(2,8,17,.3,PI-.3);g.stroke();silk(v,-40,48,-128,66,red,24)},
 oko(v){v.poly(ink,-44,150,-34,20,34,14,46,150);v.poly('#3a3038',-40,150,-30,24,30,18,42,150);[[-30,18,-42,-44],[-11,8,-14,-66],[9,8,12,-68],[27,16,36,-52]].forEach(p=>{v.line(ink,18,...p);v.line('#3a3038',14,...p)});v.line(ink,18,-34,62,-72,28);v.line('#3a3038',14,-34,62,-72,28);v.line(yel,9,-44,112,46,106)}
}
function lens(v,s,b){
 const q=s.saga,{g}=v,x=q.lx,y=q.ly,r=92
 g.save();g.beginPath();g.arc(x,y,r,0,PI*2);g.clip()
 const c=g.createLinearGradient(0,y-r,0,y+r);c.addColorStop(0,'#1c2c44');c.addColorStop(.55,'#3f5a70');c.addColorStop(1,'#223a48');g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2)
 if(!v.calm)for(let i=0;i<9;i++)v.disc('#dfe8ee66',x-r+((v.hash(i)*400-x*.8)%184+184)%184,y-r+((v.hash(i+20)*300-y*.8)%184+184)%184,1.4)
 const list=[['gwiazdy',5985,552,.62],['lozko',6235,690,1],['mewa',6640,478,1.05],['twarz',6478,556,.95],['oko',(b.x||6390)+4,532,.9]]
 for(const [k,X,Y,z] of list){const dx=(X-x)*2.1,dy=(Y-y)*2.1;if(abs(dx)>270||abs(dy)>230)continue;g.save();g.translate(x+dx,y+dy);g.scale(z,z);sights[k](v,b.seen?.[2]&&b.t-b.seen[2]<100);g.restore()}
 g.restore()
 g.strokeStyle=ink;g.lineWidth=13;g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke();g.strokeStyle='#d8b060';g.lineWidth=6;g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke();v.line('#ffffff88',5,x-62,y-38,x-44,y-58)
 // The other glass only hints at itself.
 g.globalAlpha=.8;g.strokeStyle=ink;g.lineWidth=11;g.beginPath();g.arc(x+r*2+26,y+6,r,PI*.78,PI*1.24);g.stroke();g.strokeStyle='#d8b060';g.lineWidth=5;g.beginPath();g.arc(x+r*2+26,y+6,r,PI*.78,PI*1.24);g.stroke();v.line(ink,11,x+r+3,y-8,x+r+26,y-8);v.line('#d8b060',5,x+r+3,y-8,x+r+26,y-8);g.globalAlpha=1
}
const id=s=>Arenas.maps[s.map].id.slice(3)
SagaView.add('s6',{
 props:things,holds,
 sky:s=>({k:'tail',night:id(s)!=='r'}),
 far(v,s,b){
  seen=performance.now()
  if(id(s)==='r')return
  const u=v.H/720;v.g.save();v.g.translate((v.cam.x-600)*.03*u,0);v.stars(8,{sharp:1});v.g.restore()
  const d=s.saga.dawn||0;if(d){const {g}=v,q=g.createLinearGradient(0,v.H*.2,0,v.H*.7);q.addColorStop(0,'#e8a06a00');q.addColorStop(1,'#f0b07a');g.globalAlpha=.5*d;g.fillStyle=q;g.fillRect(0,0,v.W,v.H*.72);g.globalAlpha=1}
 },
 solid(v,q,s){
  if(id(s)!=='a')return false
  // A wardrobe on its back, still locked.
  if(q.i===3||q.h===130){const {x,y}=q;box(v,'#7d5238',x,y,150,130);v.rect('#5f3c2a',x+4,y+118,142,12);for(const d of [8,79]){box(v,'#94664a',x+d,y+12,63,98);v.rect('#7d5238',x+d+8,y+22,47,34);v.rect('#7d5238',x+d+8,y+64,47,34)}v.disc('#e0b860',x+68,y+62,3.4);v.disc('#e0b860',x+82,y+62,3.4);v.rect('#a8764f',x-5,y-4,160,9);v.poly('#c2402e',x+96,y+110,x+118,y+110,x+112,y+134,x+100,y+130);return true}
  return false
 },
 behind(v,s,b){
  if(id(s)!=='a')return
  // Posts under the last plank, and one gull who has the same shift.
  for(const x of [6150,6340]){beam(v,'#57554f',13,x,900,x,612);beam(v,'#57554f',7,x-44,700,x,622)}
  beam(v,'#4a4640',11,6640,900,6640,486);const g=v.g;g.fillStyle=ink;g.beginPath();g.ellipse(6640,478,14,9,0,0,7);g.fill();g.fillStyle='#e6e4dc';g.beginPath();g.ellipse(6640,478,12.6,7.6,0,0,7);g.fill();v.disc('#e6e4dc',6649,470,5.4);v.line('#e8a23c',2.4,6653,470,6660,471)
  // A nail with nothing to do.
  v.line(ink,5,6506,800,6530,794);v.line('#aab0b8',2.6,6506,800,6530,794);beam(v,'#57554f',12,6500,900,6500,640)
 },
 front(v,s,b){
  const g=s.saga,p=s.players.find(p=>p.kind==='iga'&&!p.dead);if(!p)return
  const [hx,hy]=hand(p),r=g.red
  if(r){silk(v,hx,hy,r.x,r.y,red);if(r.n>=r.reach)knot(v,r.x,r.y,red,r.who!==undefined?26:22)}
  if(g.miss){const m=g.miss,k=m.k*(1-m.back);if(k>.02){const x=hx+(m.x-hx)*k,y=hy+(m.y-hy)*k;silk(v,hx,hy,x,y,red);v.disc('#4a0f1c',x,y,8);v.disc(red,x,y,6)}}
  if(g.yel){const h=s.players.find(p=>p.id===0);if(h){silk(v,h.x-6,h.y-34,g.yel.x,g.yel.y,yel);if(g.yel.n>=9)knot(v,g.yel.x,g.yel.y,yel,22)}}
  if(g.held!==undefined&&!r){const h=s.players.find(p=>p.id===g.held);if(h)silk(v,hx,hy,h.x+h.f*16,h.y-40,red)}
  // Two people, one way home. The hand of the one who sleeps.
  if(b?.k==='powrot'&&b.st===0){const h=s.players.find(p=>s.roster[p.id]&&!p.dead);if(h){v.line('#2a1d28',6,p.x-10,p.y-42,(p.x+h.x)/2,(p.y+h.y)/2-34,h.x+10,h.y-42)}}
  if(g.tow?.length){const h=s.players.filter(p=>s.roster[p.id]&&!p.dead).sort((a,c)=>abs(a.x-(g.w?.x||0))-abs(c.x-(g.w?.x||0)))[0];if(h)tower(v,h.x,h.y-76,g.tow,g.lean||0)}
  if(g.koc){const h=s.players.find(p=>p.id===0);if(h){const {x,y}=h,c=v.g;for(const [col,m] of [['#4a0f1c',3],[red,0]]){c.fillStyle=col;c.beginPath();c.moveTo(x-16-m,y-45-m);c.quadraticCurveTo(x+2,y-52-m,x+15+m,y-42-m);c.quadraticCurveTo(x+25+m,y-22,x+31+m,y+m*.5);c.lineTo(x-34-m,y+m*.5);c.quadraticCurveTo(x-27-m,y-24,x-16-m,y-45-m);c.fill()}v.line('#4a0f1c66',2,x-9,y-42,x-16,y-5);v.line('#4a0f1c66',2,x+6,y-44,x+10,y-5);for(let i=0;i<8;i++)v.line(red,2.6,x-31+i*8.6,y-2,x-32+i*8.6,y+5)}}
  if(b?.k==='szept'&&b.cii>0&&b.cii<104){const k=min(1,b.cii/10);v.label(Lang.t('ĆŚŚ'),p.x,p.y-112,34*k,'#ffe08a')}
  for(const q of s.players)if(q.npc&&!q.dead&&['sleep','doze'].includes(q.pose)&&!v.calm)for(let i=0;i<2;i++){const k=(v.t/90+i/2+q.id*.3)%1;v.g.globalAlpha=1-k;v.label('z',q.x+(q.pose==='sleep'?-30:4)*q.f+k*16,q.y-(q.pose==='sleep'?26:74)-k*34,12+k*8,'#e8f0ea');v.g.globalAlpha=1}
  if(g.lens)lens(v,s,b)
 },
 screen(v,s,b){table(v,s,b)}
})
}
