'use strict'
// Pictures of chapter 5. The horizon stays level, the town does not: the world is turned round the middle of the picture.
{
const {sin,cos,PI,min,max,abs,floor,round,hypot,tan}=Math,TAU=PI*2
const ink='#17121c',red='#c23a2b',cream='#f4e9cf',brass='#d2a24c',iron='#5a5f6e',jade='#4f8f86',ANGLE=.085,FIX=.085
const lean=s=>(s.saga.lean||0)*ANGLE
const look=()=>World.look()||{wood:['#d8b06a','#9a7043','#4a3428'],light:'#fff0ba',tone:['#c8a566','#a37e4c','#74573a','#48362c'],mist:'#ecd08e'}
// ---- A small brush: body with a dark and a bright side, soft ink line.
const air=(v,c)=>{const p=look();return v.mix(c,p.tone[2],/Night/.test(p.name||'')?.32:.08)}
const shade=(v,c,x0,x1)=>{const q=v.g.createLinearGradient(x0,0,x1,0);c=air(v,c);q.addColorStop(0,v.mix(c,ink,.3));q.addColorStop(.5,c);q.addColorStop(1,v.mix(c,look().light,.3));return q}
const outline=(v,c,w=1.8)=>{if(!w)return;v.g.strokeStyle=v.mix(air(v,c),ink,.72);v.g.lineWidth=w;v.g.lineJoin=v.g.lineCap='round';v.g.stroke()}
function box(v,c,x,y,w,h,r=1.5,o){const g=v.g;g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=shade(v,c,x,x+w);g.fill();outline(v,c,o)}
function shape(v,c,a,o){const g=v.g;let l=1e9,r=-1e9;g.beginPath();for(let i=0;i<a.length;i+=2){g.lineTo(a[i],a[i+1]);l=min(l,a[i]);r=max(r,a[i])}g.closePath();g.fillStyle=shade(v,c,l,r);g.fill();outline(v,c,o)}
function oval(v,c,x,y,a,b=a,o,turn=0){const g=v.g;g.beginPath();g.ellipse(x,y,a,b,turn,0,TAU);g.fillStyle=shade(v,c,x-a,x+a);g.fill();outline(v,c,o)}
const ring=(v,c,w,x,y,r,a=0,b=TAU)=>{v.g.strokeStyle=c;v.g.lineWidth=w;v.g.beginPath();v.g.arc(x,y,r,a,b);v.g.stroke()}
function beam(v,x0,y0,x1,y1,w,c=look().wood[1]){const l=hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l*w/2,ny=(x1-x0)/l*w/2;shape(v,c,[x0+nx,y0+ny,x1+nx,y1+ny,x1-nx,y1-ny,x0-nx,y0-ny],1.5);const k=ny>0?-.5:.5;v.line(v.mix(air(v,c),look().light,.55),max(1,w*.12),x0+nx*k,y0+ny*k,x1+nx*k,y1+ny*k)}
const rope=(v,x0,y0,x1,y1,w=3,c='#c8a870')=>{v.line(ink,w+2.4,x0,y0,x1,y1);v.line(air(v,c),w,x0,y0,x1,y1)}
const FACE='"Barlow Condensed","Arial Narrow",sans-serif'
const text=(v,t,x,y,size,c=ink)=>{const g=v.g;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font=`700 ${size}px ${FACE}`;g.fillText(Lang.t(t),x,y);g.textBaseline='alphabetic'}
const at=(v,x,y,a,f,k=1)=>{const g=v.g;g.save();g.translate(x,y);if(a)g.rotate(a);if(k!==1)g.scale(k,k);f();g.restore()}
// Whatever hangs here still knows where down is.
const plumb=(v,s,x,y,f,k)=>at(v,x,y,-lean(s)+(v.calm?0:sin(v.t/37+x)*.02),f,k)
function steam(v,x,y,k=1){if(v.calm)return;for(let i=0;i<3;i++){const u=(v.t/80+i/3+x*.01)%1;v.soft('#ffffff',x+sin(u*6+i)*6*k,y-u*40*k,(6+u*11)*k,(8+u*10)*k,.45*(1-u))}}
function fitted(v,t,w,size){const g=v.g;g.font=`700 ${size}px ${FACE}`;return min(size,size*w/max(w,g.measureText(Lang.t(t)).width))}
// A board on two chains, always straight.
function shingle(v,s,x,y,rows,w=130,c='#e8d3a0'){
 plumb(v,s,x,y,()=>{rope(v,-w*.36,0,-w*.36,20,2);rope(v,w*.36,0,w*.36,20,2);const h=rows.length*19+11;box(v,c,-w/2,18,w,h,3,2);rows.forEach((r,i)=>text(v,r,0,18+h/2+(i-(rows.length-1)/2)*19+1,fitted(v,r,w-16,18),'#5a2418'))})
}
const SIGNS=[['KLINY','DUŻE, MAŁE, PILNE'],['SZEWC','LEWY BUT WYŻSZY'],['FRYZJER','CIĘCIE POD KĄTEM'],['STOLARZ','NOGI NA SZTUKI'],['POGOTOWIE KULKOWE'],['CECH KLINARZY'],['LODY','DLA SZYBKICH'],['RATUSZ','SCHODY PROSTE'],['ZEGARMISTRZ','TIK. ZARAZ TAK.'],['PIEKARZ','BUŁKI KANCIASTE'],['APTEKA','NA ZAWROTY'],['KAPELUSZE','Z GUMKĄ'],['ŁAZIENKI MIEJSKIE'],['ŚLUSARZ','ZASUWY, ZSUWY'],['KRAWIEC','LEWA NOGAWKA'],['SKŁAD PIŁEK','PUSTO']]
const LOW=['WOLNIEJ','PROSTO TO NIE TU','NIE SKAKAĆ']
const goose=(v,q)=>Props.goose(v,{...q,s:1.35})
function barrel(v,q){
 const g=v.g;v.soft('#000000',q.x,q.y+2,q.r*1.1,5,.3)
 at(v,q.x,q.y-q.r,q.a,()=>{const r=q.r
  if(q.n===0){oval(v,'#e8c04a',0,0,r,r,2.4);for(const [x,y,k] of [[-8,-6,4],[7,4,5],[-3,10,3],[9,-10,3]])v.disc(v.mix(air(v,'#e8c04a'),ink,.3),x,y,k);v.poly(air(v,red),0,-r+3,6,-r+15,-6,-r+15)}
  else if(q.n===1){oval(v,look().wood[1],0,0,r,r,2.6);ring(v,air(v,iron),4,0,0,r-5);for(let i=-1;i<2;i++)v.line(v.mix(air(v,look().wood[2]),ink,.2),1.8,i*9,-.89*(r-9),i*9,.89*(r-9));v.line(air(v,look().wood[0]),5,-r+9,0,r-9,0);oval(v,look().wood[2],0,0,4,4,1)}
  else{oval(v,'#7fa84f',0,0,r,r,2);for(const a of [0,2.1,4.2]){g.strokeStyle=v.mix(air(v,'#7fa84f'),'#f4ffc8',.5);g.lineWidth=1.8;g.beginPath();g.arc(cos(a)*r*.4,sin(a)*r*.4,r*.52,a-1,a+1);g.stroke()}}
 });if(abs(q.v)>6&&!v.calm)for(let i=1;i<4;i++)v.soft('#fff3d0',q.x-q.v*i*3.4,q.y-8,12,8,.35/i)
}
const spec=(v,x,y,r,c,w,lens='#dff4f4')=>{for(const d of [-1,1]){v.g.globalAlpha=.55;v.disc(lens,x+d*r*1.18,y,r);v.g.globalAlpha=1;ring(v,ink,w+2.4,x+d*r*1.18,y,r);ring(v,c,w,x+d*r*1.18,y,r)}ring(v,ink,w+2,x,y,r*.24,PI,TAU);ring(v,c,w,x,y,r*.24,PI,TAU)}
// The dish follows the shelf, what is in it does not.
function bowl(v,x,y,a=0,k=1,c='#d9d08a'){
 at(v,x,y,0,()=>{const g=v.g;at(v,0,0,a,()=>{g.beginPath();g.moveTo(-21,-17);g.quadraticCurveTo(-17,0,-8,0);g.lineTo(8,0);g.quadraticCurveTo(17,0,21,-17);g.closePath();g.fillStyle=shade(v,cream,-21,21);g.fill();outline(v,cream,2);v.line(air(v,jade),2.4,-17,-9,17,-9)});oval(v,c,0,-15,17,4,1.4);v.disc('#6f9a44',-5,-15,2.4);v.disc('#6f9a44',5,-14,2)},k);steam(v,x,y-24*k,k)}
const salt=(v,x,y,k=1)=>at(v,x,y,0,()=>{shape(v,'#eef2f4',[-9,0,-6,-20,6,-20,9,0],1.8);box(v,iron,-7,-27,14,8,3,1.6);for(const d of [-3,0,3])v.disc(ink,d,-24,1);text(v,'S',0,-9,12,'#7a8894')},k)
function wedge(v,x,y,w,h,c=look().wood[0],f=1){shape(v,c,[x-w/2*f,y,x-w/2*f,y-h,x+w/2*f,y],2);v.line(v.mix(air(v,c),ink,.35),1.3,x-w*.3*f,y-h*.24,x+w*.1*f,y-h*.12)}

const things={
 toczy:barrel,gaska:goose,
 kufer(v,q){Props.suitcase(v,{x:q.x,y:q.y,s:1.2})},
 adres(v,q){World.address(v.g,q.x,q.y,q.n,1.15)},
 // Houses are wedged level for a town that tips to the left. They keep that angle whatever the town does.
 dom(v,q,s){
  const w=q.w,h=w*sin(FIX);v.soft('#000000',q.x,602,w*.6,8,.25)
  at(v,q.x+w/2,q.y+2,FIX,()=>Props.house(v,{x:-w/2,y:0,n:q.n,w,h:q.h,on:1}))
  for(let i=0;i<3;i++)wedge(v,q.x-w/2+28+i*w*.3,q.y+2,44,max(6,h*(1-i*.3)+3),[look().wood[0],'#c9853c',look().wood[1]][i])
  const x=q.x+w*.5+54,y=q.y-q.h+4;beam(v,q.x+w*.4,y-3,x+50,y-3,6);shingle(v,s,x,y,SIGNS[q.n%SIGNS.length],min(134,w*.74))
 },
 klinek(v,q){wedge(v,q.x,q.y,58,26,'#d8933c');wedge(v,q.x+8,q.y,30,12,'#e8bc6a');at(v,q.x-18,q.y-26,-.1,()=>{v.line(ink,1,0,0,2,8);box(v,cream,-18,8,40,15,1,1.2);text(v,'NIE RUSZAĆ',2,16,8)})},
 // The stock of the guild: wedges on a cart.
 klinwoz(v,q,s){Props.wagon(v,{x:q.x,y:q.y,w:230,n:3,roll:q.roll||0});for(let i=0;i<7;i++)wedge(v,q.x-84+(i%4)*52+(i>3?24:0),q.y-(i>3?86:62),52,24,['#d8933c','#c07a34','#e0ac5a'][i%3]);beam(v,q.x+50,q.y-60,q.x+50,q.y-190,6);beam(v,q.x-20,q.y-190,q.x+122,q.y-190,6);shingle(v,s,q.x+50,q.y-190,['CZTERDZIEŚCI KLINÓW','NA ULICĘ'],170)},
 brama(v,q,s){const x=q.x,n=q.n;if(n<1){for(let i=0;i<9;i++)at(v,x-70+i*18,596-v.hash(i)*7,v.hash(i)*3,()=>box(v,look().wood[i%2],-17,-4,38,8,1,1.4));return}
  for(let i=0;i<5;i++)if(n>1||i!==2)box(v,[look().wood[0],look().wood[1],'#c08a4a'][i%3],x-24+(i%2?-3:3),600-(i+1)*34,48,32,2,2);beam(v,x-34,598,x+34,434,10,look().wood[2]);if(n>1)beam(v,x+34,598,x-34,434,10,look().wood[2]);at(v,x,500,n>1?-.06:.3,()=>{box(v,cream,-56,-19,112,36,2,2);text(v,'NIE PROSTOWAĆ',0,0,17,red)})},
 stol(v,q,s){
  const x=q.x,A=q.a
  for(const d of [-1,1]){const X=x+d*352;beam(v,X-24,600,X-16,536,7);beam(v,X+24,600,X+16,536,7);beam(v,X-20,572,X+20,572,5);box(v,look().wood[0],X-27,528,54,9,2,2)}
  oval(v,look().wood[1],x,566,36,34,2.6);for(const r of [24,33])ring(v,air(v,iron),3.4,x,566,r);v.disc(air(v,look().wood[2]),x,566,6)
  at(v,x,528,A,()=>{
   box(v,look().wood[0],-306,0,612,13,3,2.2);for(let i=0;i<8;i++)v.line(v.mix(air(v,look().wood[1]),ink,.2),1.4,-300+i*78,5+i%3*2,-246+i*78,6+i%2*3)
   shape(v,cream,[-250,1,250,1,240,22,210,9,170,24,120,10,60,24,0,10,-60,24,-120,10,-170,24,-210,9,-240,22],1.4)
   // A mark in the middle with a spirit level.
   v.line(air(v,red),3,-62,-1,-62,11);v.line(air(v,red),3,62,-1,62,11)
   if(q.want==='rownia'){const k=q.cal||0,u=max(-28,min(28,(A+lean(s))*-340));v.glow('#ffe08a',0,-6,110,.3+.5*k);v.rect(ink,-40,16,80,14);v.rect('#9fd86a',-38,18,76,10);v.disc('#f4ffd8',u,23,5);v.line(ink,1.4,-8,17,-8,29);v.line(ink,1.4,8,17,8,29)}
  })
  if(q.item){const y=528+(q.ix-x)*tan(A);q.item==='sol'?salt(v,q.ix,y,1.25):bowl(v,q.ix,y,A,1.15);if(q.cal)ring(v,'#ffe08a',5,q.ix,y-22,34,-PI/2,-PI/2+TAU*q.cal)}
  // Whoever waits for it thinks of it.
  const X=q.want==='lewy'?x-352:q.want==='prawy'?x+352:0;if(X&&q.item){const y=400+(v.calm?0:sin(v.t/20)*3);v.disc('#fff8e6',X,y+40,3);v.disc('#fff8e6',X+4,y+31,5);oval(v,'#fff8e6',X,y,31,25,1.6);q.item==='sol'?salt(v,X,y+14):bowl(v,X,y+12,0,.8)}
 },
 kuchnia(v,q,s){
  const x=q.x-40;box(v,'#a85c42',x-250,334,500,266,2,2);for(let i=0;i<12;i++)v.rect(i%2?'#ffffff0c':'#00000012',x-250+i*41.7,336,41,262)
  shape(v,'#5a4a56',[x-286,340,x-220,268,x+220,268,x+286,340],2.4);for(let j=0;j<3;j++)v.line('#ffffff1c',2,x-268+j*20,322-j*20,x+268-j*20,322-j*20)
  // A counter window with steam in it.
  v.rect(ink,x-170,372,340,96);v.rect(v.mix('#ffcf7a',look().tone[2],.12),x-165,377,330,86);v.glow('#ffd27a',x,420,220,.35)
  for(let i=0;i<5;i++)plumb(v,s,x-60+i*32,377,()=>{rope(v,0,0,0,16+i%2*9,1.5);i%2?oval(v,'#b87a3c',0,34,9,11,1.5):oval(v,'#c9b26a',0,27,8,11,1.5)})
  Props.pot(v,{x:x+110,y:463,s:1.1});steam(v,x+110,418,1.4);for(let i=0;i<5;i++)box(v,[cream,jade,'#e0a83a'][i%3],x-155+i*17,448-i%2*5,12,15+i%2*5,2,1.3)
  box(v,look().wood[0],x-186,464,372,12,2,2);beam(v,x-80,268,x-80,226,5);beam(v,x+80,268,x+80,226,5);beam(v,x-104,228,x+104,228,6);shingle(v,s,x,212,['POD KĄTEM · OBIADY'],210,'#f3e3bc')
  box(v,'#2f3a38',x-240,384,62,92,2,2);text(v,'DZIŚ',x-209,400,14,cream);text(v,'ogórkowa',x-209,420,13,'#dfe8a0');text(v,'wczoraj',x-209,442,12,cream);text(v,'też',x-209,458,12,cream)
 },
 blat(v,q){at(v,q.x,q.y,-.18,()=>{box(v,'#8b7c66',-7,-122,17,122,2,2);for(let i=0;i<9;i++)v.line('#fff3c8',1.7,-3,-112+i*11,6,-110+i*11);v.soft('#ffe2a0',2,-60,28,66,.25)})},
 // Upright piano on small wheels, and a man who will finish the piece.
 pianino(v,q){
  const f=q.v<0?1:-1,T=v.calm?0:v.t,b=v.calm?0:abs(sin(T/7))*2
  at(v,q.x,q.y-b,0,()=>{v.g.scale(f,1);for(const d of [-46,46]){v.disc(ink,d,-6,7);v.disc(air(v,brass),d,-6,3.5)}box(v,'#54303c',-56,-104,112,94,3,2.4);box(v,'#6c3f4c',-50,-98,100,38,2,1.4);box(v,'#3a2430',50,-56,26,9,2,1.8);box(v,'#54303c',58,-47,14,37,2,1.8);for(let i=0;i<6;i++)v.rect(i%2?ink:cream,53+i*3.8,-58,3.4,4);for(const d of [-30,30]){v.line(air(v,brass),2.4,d,-80,d-7,-84);v.rect('#fff3d0',d-9,-94,5,10);v.glow('#ffd27a',d-7,-96,38,.5)}box(v,cream,-22,-94,40,26,1,1.3);for(let i=0;i<4;i++)v.line('#17121c88',1,-19,-90+i*5,15,-90+i*5)
   // He runs along behind it and does not look up.
   const c=air(v,'#5c5a70'),hx=100,k=sin(T/5)*15;for(const [w,o] of [[11,ink],[7.5,c]])for(const d of [k,-k])v.line(o,w,hx,-34,hx+d,-15,hx+d*1.2+3,0);v.line(ink,14,hx,-36,hx-3,-66);v.line(c,10.5,hx,-36,hx-3,-66)
   for(const o of [0,2]){const z=sin(T/3+o)*4;v.line(ink,8,hx-3,-64,hx-16,-52,hx-30,-58+z);v.line(c,5,hx-3,-64,hx-16,-52,hx-30,-58+z)}v.disc(ink,hx-6,-80,11.5);v.disc(v.mix(c,cream,.15),hx-6,-80,9.4);v.poly(ink,hx+6,-84,hx-5,-96,hx-17,-86)
  })
  if(!v.calm)for(let i=0;i<3;i++){const u=(T/70+i/3)%1;v.g.globalAlpha=1-u;v.label(i%2?'♪':'♫',q.x+i*18,q.y-112-u*60,20,'#fff3c8');v.g.globalAlpha=1}
 },
 // The tower, its counterweight basket and everything between.
 wieza(v,q,s){
  const a=q.a||0,x=q.x,y=600,H=430,tx=x+sin(a)*H,ty=y-cos(a)*H,bx=1490,by=q.basket||470,gy=196
  for(const d of [-1,1])beam(v,bx+d*118,600,bx+d*24,gy-6,12);beam(v,bx-76,400,bx+76,400,8);beam(v,bx-44,gy-4,bx+44,gy-4,12)
  // Left side holds, right side pulls.
  for(const X of [520,700]){const h=ty+60+(700-X)*.3;s.saga.props.some(p=>p.k==='klin'&&p.x===X)?rope(v,X,584,tx-8,h,3.4):rope(v,tx-8,h,tx-30-(v.calm?0:sin(v.t/20)*10),h+130,3.4)}
  rope(v,tx+4,ty+26,bx-13,gy,3.6);oval(v,look().wood[0],bx,gy+4,14,14,2);v.disc(ink,bx,gy+4,3)
  for(const d of [-78,78])rope(v,bx+(d>0?6:-6),gy+12,bx+d,by-34,3)
  at(v,x,y,a,()=>{Props.tower(v,{x:0,y:0,h:H})})
  // A plumb line shows how much is still missing.
  plumb(v,s,x+sin(a)*330,y-cos(a)*330,()=>{v.line(ink,3.4,0,0,0,250);v.line('#ffe08a',1.8,0,0,0,250);shape(v,brass,[-11,250,11,250,0,284],2)})
  shape(v,'#8a5a30',[bx-86,by-30,bx+86,by-30,bx+76,by+14,bx-76,by+14],2.2)
 },
 klin(v,q){const k=v.calm?.6:.5+.5*sin(v.t/9);v.glow('#ff8a5a',q.x,q.y-26,66,.25+.3*k);beam(v,q.x-26,q.y,q.x-10,q.y-40,9);beam(v,q.x+26,q.y,q.x+10,q.y-40,9);beam(v,q.x-22,q.y-36,q.x+22,q.y-36,10);v.line(ink,12,q.x,q.y-50,q.x,q.y-8);v.line('#e0432c',8,q.x,q.y-50,q.x,q.y-8);v.disc(ink,q.x,q.y-54,12);v.disc('#ff6a48',q.x,q.y-54,9);v.disc(ink,q.x,q.y-54,4)},
 zator(v,q){if(q.gone){for(let i=0;i<9;i++)at(v,q.x-70+i*24,596-v.hash(i+q.x)*8,v.hash(i)*3,()=>box(v,look().wood[i%2],-17,-4,34,8,1,1.4));for(let i=0;i<4;i++)barrel(v,{x:q.x+30+i*44,y:600,r:12,n:2,a:i,v:0});return}
  for(const [x,y] of [[-27,0],[27,0],[0,-46]])Props.crate(v,{x:q.x+x,y:q.y+y});wedge(v,q.x-62,q.y,34,18,'#d8933c',-1);for(let i=0;i<3;i++)barrel(v,{x:q.x-18+i*19,y:q.y-90,r:11,n:2,a:i*2,v:0})},
 szyldzik(v,q,s){const x=q.x,t=LOW[q.n%3];beam(v,x-112,600,x-112,300,11);beam(v,x+112,600,x+112,300,11);beam(v,x-136,320,x+136,320,11);plumb(v,s,x,324,()=>{rope(v,-66,0,-66,50,3);rope(v,66,0,66,50,3);box(v,'#f6e6b8',-84,48,168,66,3,2.4);v.rect(air(v,red),-78,54,156,6);v.rect(air(v,red),-78,102,156,6);text(v,t,0,82,fitted(v,t,150,32),'#7a2c1e')})},
 okulary(v,q,s){if(s.saga.b?.crash)return;const x=q.x;for(const d of [-190,190])beam(v,x+d,600,x+d*.95,200,13);beam(v,x-206,214,x+206,214,12);plumb(v,s,x,220,()=>{rope(v,-104,0,-104,60,4);rope(v,104,0,104,60,4);spec(v,0,150,88,air(v,'#c8452f'),15);v.line('#ffffffaa',8,-140,120,-112,96);v.line('#ffffffaa',8,68,120,96,96)})},
 // Only what lies behind the bathers; the enamel comes in front.
 wanna(v,q){const x=q.x,y=q.y;shape(v,'#b9c6cc',[x-6,y-34,x+196,y-34,x+184,y-2,x+8,y-2],2);oval(v,'#8fc6cf',x+95,y-27,94,8,0)},
 zaklad(v,q,s){
  const l=150,r=1010,top=300;box(v,'#5d7f78',l,top,r-l,300,2,2.4);for(let i=0;i<20;i++)v.rect(i%2?'#ffffff0d':'#0000000f',l+i*43,top+2,42,296);v.rect(air(v,look().wood[1]),l,560,r-l,8);v.line(air(v,look().wood[0]),2,l,560,r,560)
  shape(v,'#4c4254',[l-40,top+4,l+40,top-74,r-40,top-74,r+40,top+4],2.4);for(let j=0;j<3;j++)v.line('#ffffff1a',2,l-18+j*20,top-18-j*20,r+18-j*20,top-18-j*20)
  // The hole they came in by.
  const hole=[150,600,150,420,178,440,196,392,226,428,254,410,262,470,290,486,272,530,296,600];v.poly(v.mix(look().mist,look().light,.3),...hole);v.line(ink,3,...hole.slice(2))
  // Frames for every nose.
  for(let j=0;j<2;j++){box(v,look().wood[1],340,376+j*56,300,7,1,1.6);for(let i=0;i<6;i++)spec(v,366+i*49,364+j*56,8,['#c8452f','#3a4a5a',brass,'#7a4a82',jade,'#e8e0d0'][(i+j*2)%6],2.6)}
  // The chart: one letter, and rumours of others.
  box(v,look().wood[2],770,350,150,196,3,2.2);box(v,'#fbf6e4',778,358,134,180,1,1);text(v,'E',845,410,96,ink);for(let j=0;j<4;j++)for(let i=0;i<5+j*2;i++)text(v,'DAGPZNLRKOTEM'[(i*3+j*5)%13],845+(i-(4+j*2)/2)*(17-j*3),470+j*17,15-j*3.4,ink)
  plumb(v,s,700,top+2,()=>{rope(v,0,0,0,26,2);v.glow('#ffe0a0',0,54,150,.4);v.disc('#fff3c8',0,46,6);shape(v,jade,[-22,44,22,44,10,24,-10,24],2)})
  box(v,look().wood[0],374,556,352,10,2,2);for(const x of [390,550,710])beam(v,x,600,x,566,8)
  box(v,'#7a4a3c',938,424,64,176,2,2.2);v.disc(air(v,brass),950,516,4);v.rect(v.mix('#ffe8a8',look().light,.2),947,436,46,50)
 },
 para(v,q,s){const c=['#e88aa0','#6a5a48',iron][q.n];box(v,cream,q.x-32,q.y+4,64,12,3,1.6);v.glow('#ffe6a0',q.x,q.y-10,54,.35);if(s.saga.lens!==q.n+1)spec(v,q.x,q.y-10,q.n===1?16:12,c,q.n===1?6:3.4,['#ffb8c8','#eef8ff','#e4f6f8'][q.n])},
 rama(v,q){for(const [x,a] of [[104,.4],[-326,3.3]]){ring(v,ink,18,q.x+x,q.y-52,54,a,a+4.6);ring(v,air(v,'#c8452f'),13,q.x+x,q.y-52,54,a,a+4.6)}for(let i=0;i<11;i++){const x=q.x-370+i*24,k=v.hash(i);v.poly('#e4f6f8',x,q.y,x+6+k*8,q.y-4-k*9,x+14,q.y)}},
 wannaport(v,q){things.wanna(v,{x:q.x-95,y:q.y-52})},
 lawka(v,q){Props.bench(v,{x:q.x,y:q.y,w:130})},
 // One wall that was only ever held by the angle.
 fasada(v,q,s){
  const f=q.f0||0,g=v.g,x=q.x,w=280,h=320
  if(f>=1){for(let i=0;i<9;i++)box(v,v.mix('#8f6a86','#6f5470',v.hash(i)),x-w/2+i*31,593+(i%2)*2,30,8,1,1.3);return}
  g.save();g.translate(x,600);g.scale(1+f*.16,max(.03,cos(f*PI/2)));box(v,'#8f6a86',-w/2,-h,w,h,2,2.4);for(let i=0;i<11;i++)v.rect(i%2?'#ffffff0f':'#00000012',-w/2+i*25.4,-h+2,25,h-3)
  shape(v,'#4c4254',[-w/2-18,-h+4,-w/2+34,-h-62,w/2-34,-h-62,w/2+18,-h+4],2.2)
  // A window; behind it somebody sleeps.
  box(v,'#2c2434',-66,-112,132,84,1,2);v.rect('#ffd98a22',-62,-108,124,76);for(const d of [-1,1])shape(v,'#f0e2c6',[d*64,-110,d*30,-110,d*52,-60,d*64,-46],1.4)
  box(v,look().wood[2],w/2-68,-150,56,150,2,2);v.disc(air(v,brass),w/2-58,-72,3)
  for(const d of [-90,10])box(v,'#ffdf98',d,-256,58,52,1,2.2)
  g.restore()
  // The picture that hangs crooked.
  if(f<.05)at(v,x-98,q.y-150,q.ok?-lean(s):-lean(s)+.26,()=>{v.line(ink,1.6,-14,-16,0,-30,14,-16);box(v,brass,-24,-17,48,36,1,2);v.rect('#9ec4cc',-19,-12,38,26);v.poly('#5a8a7a',-19,14,-4,-2,8,8,19,-4,19,14);v.disc('#fff0b0',10,-6,3.4)})
 },
 lozko(v,q,s){const x=q.x;if((s.saga.props.find(p=>p.k==='fasada')?.f0||0)<.12)return;box(v,'#b8848a',x-150,340,300,260,1,2);for(let i=0;i<9;i++)for(let j=0;j<4;j++)v.disc('#ffe0c044',x-132+i*33+(j%2)*14,366+j*42,4);plumb(v,s,x+90,340,()=>{rope(v,0,0,0,50,2);v.glow('#ffd27a',0,66,130,.5);v.disc('#ffe8b0',0,60,9)});box(v,look().wood[1],x+92,540,36,60,2,1.8);box(v,cream,x+102,524,14,16,2,1.4)
  Props.bed(v,{x,y:600,n:1,s:1.35})},
 parapet(v,q,s){const x=q.x;box(v,'#8a6a5a',x-86,430,172,170,2,2.2);for(let j=0;j<6;j++)for(let i=0;i<5;i++)v.rect((i+j)%2?'#ffffff0e':'#0000000e',x-84+i*34,432+j*28,32,26);v.rect(ink,x-54,446,108,86);v.rect('#ffd98a',x-49,451,98,81);v.rect(ink,x-2,451,4,81);v.glow('#ffd27a',x,494,170,.5);box(v,look().wood[0],x-70,532,140,10,2,2);at(v,x,532,0,()=>{const g=v.g;g.beginPath();g.moveTo(-42,-36);g.quadraticCurveTo(-34,0,-15,0);g.lineTo(15,0);g.quadraticCurveTo(34,0,42,-36);g.closePath();g.fillStyle=shade(v,cream,-42,42);g.fill();outline(v,cream,2.4);v.line(air(v,jade),4,-37,-20,37,-20)})
  // The soup and the shelf disagree.
  at(v,x,506,-lean(s),()=>{oval(v,'#d9d08a',0,0,35,7,1.6);v.line('#ffe08a',2,-74,0,74,0);v.poly('#ffe08a',74,-4,84,0,74,4)})},
 latarnia(v,q,s){const x=q.x,y=q.y;beam(v,x,y,x,y-190,8);beam(v,x-3,y-186,x+42,y-186,6);plumb(v,s,x+38,y-184,()=>{rope(v,0,0,0,18,2);v.glow('#ffc46a',0,34,170,.55);box(v,'#7a2a22',-12,16,24,5,1,1.6);box(v,'#ffe6a8',-10,21,20,25,3,1.8);box(v,'#7a2a22',-12,46,24,5,1,1.6)})},
 dzwon(v,q,s){const n=q.ring?s.saga.time-q.ring:999,on=n<240?sin(n/9)*.3*(1-n/240):0,x=q.x,y=q.y;for(const d of [-1,1])beam(v,x+d*62,y,x+d*50,y-214,13);beam(v,x-76,y-210,x+76,y-210,15);beam(v,x-54,y-120,x-18,y-204,7);beam(v,x+54,y-120,x+18,y-204,7)
  at(v,x,y-200,-lean(s)+(v.calm?0:on),()=>{const g=v.g;rope(v,0,80,0,150,3,'#c8452f');g.beginPath();g.moveTo(-10,6);g.quadraticCurveTo(-30,14,-30,54);g.quadraticCurveTo(-32,72,-44,82);g.lineTo(44,82);g.quadraticCurveTo(32,72,30,54);g.quadraticCurveTo(30,14,10,6);g.closePath();g.fillStyle=shade(v,'#c8943a',-44,44);g.fill();outline(v,'#c8943a',2.6);v.line('#fff0b088',3,-20,26,-24,60);v.line(ink,1.8,-34,68,34,68)});if(n<240)for(let i=0;i<3;i++){const u=(n/80+i/3)%1;ring(v,'#ffe6a088',3,x,y-150,60+u*160)}},
 // Pull the red one and the square tips that way.
 uchwyt(v,q,s){const x=q.x,y=q.y,on=q.on,k=v.calm?.6:.5+.5*sin(v.t/9),d=q.n;beam(v,x+d*40,y,x+d*40,y-250,11);beam(v,x+d*48,y-244,x-20*d,y-244,9);oval(v,look().wood[0],x-d*4,y-240,12,12,2)
  plumb(v,s,x-d*4,y-232,()=>{const l=on?148:104;rope(v,0,0,0,l-26,3);if(!on)v.glow('#ff8a5a',0,l,70,.25+.35*k);ring(v,ink,12,0,l,17);ring(v,on?'#8a4a3a':'#e8452c',7.5,0,l,17)})
  Props.counterweight(v,{x:x+d*40,y:y-(on?20:110)});if(on)for(let i=0;i<3;i++)v.poly('#ffe08a',x+d*(-20+i*22),y+20,x+d*(-6+i*22),y+28,x+d*(-20+i*22),y+36)},
 woz(v,q){Props.wagon(v,{x:q.x,y:q.y,w:330,n:1,roll:q.roll||0});box(v,look().wood[0],q.x-162,546,324,12,2,2);Props.suitcase(v,{x:q.x-128,y:546});if(!q.roll)wedge(v,q.x+172,600,46,24,'#d8933c',-1)},
 haz_linia(v,h){const l=h.x-h.w/2,y=h.y+h.h,k=h.age/h.warn,f=h.f,x0=f>0?l:l+h.w,x1=x0+f*h.w*min(1,k*2.2);v.line(ink,7,x0,y-3,x1,y-3);v.line('#ffe08a',3.6,x0,y-3,x1,y-3);for(let i=1;i*24<abs(x1-x0);i++)v.line('#ffe08a',2,x0+f*i*24,y-4,x0+f*i*24,y-(i%5?12:22));v.g.globalAlpha=v.calm?.24:.2+.12*sin(k*20);v.rect('#ffe08a',min(x0,x1),h.y,abs(x1-x0),h.h);v.g.globalAlpha=1}
}
function tub(v,x,y){
 const g=v.g;for(const d of [30,160]){v.disc(ink,x+d,y+46,9);v.disc(air(v,brass),x+d,y+46,6)}
 g.beginPath();g.moveTo(x-14,y-36);g.quadraticCurveTo(x-6,y-30,x-2,y-10);g.quadraticCurveTo(x+4,y+40,x+34,y+40);g.lineTo(x+158,y+40);g.quadraticCurveTo(x+186,y+40,x+192,y-10);g.quadraticCurveTo(x+196,y-30,x+204,y-36);g.quadraticCurveTo(x+95,y-20,x-14,y-36);g.fillStyle=shade(v,'#eef4f4',x-14,x+204);g.fill();outline(v,'#dfe8ea',2.6)
 v.line(air(v,'#8fb4bc'),3,x+14,y+22,x+176,y+22);for(let i=0;i<9;i++)v.disc(i%2?'#ffffff':'#eafafa',x+16+i*20+(v.calm?0:sin(v.t/9+i)*2),y-30+(i%3)*3,6+(i%3)*3)
}
// Stone below the terrace. Whoever sees badly takes it for spray.
function pier(v,s,l,r,y){
 const dim=s.saga.b?.k==='optyk'?1:s.saga.blur??(s.world.f.glasses?0:1),g=v.g
 g.globalAlpha=1-dim
 for(let j=0;j<10;j++)for(let i=0;i<(r-l)/62;i++){const a=l-j*5+i*62+(j%2)*24,k=v.hash(j*17+i);v.rect(v.mix(air(v,'#a6a69c'),ink,.1+.32*k+j*.02),a,y+j*27,59,25);v.rect('#ffffff24',a,y+j*27,59,2.5)}
 // Steps cut in the side, a ring, a pot with something green.
 for(let i=0;i<7;i++)box(v,'#b4b4a8',l+470-i*30,y+14+i*27,46,12,1,1.6)
 ring(v,ink,5,l+150,y+80,13);box(v,'#b8623c',l+392,y+78,22,18,2,1.6);for(const d of [-7,0,7])v.line(air(v,'#7fa84f'),3,l+403,y+78,l+403+d,y+60)
 g.globalAlpha=1
 for(let i=0;i<45;i++){const k=v.hash(i+3);v.soft('#fbfdfa',l-60+(i%15)*(r-l+90)/14,y+floor(i/15)*62+(v.calm?0:sin(v.t/28+i*1.7)*6)+6,86+k*36,42+k*16,.75*dim)}
 for(let i=0;i<18;i++){const k=v.hash(i+9);v.soft('#fbfdfa',l-90+i*(r-l+160)/17,y+262+(v.calm?0:sin(v.t/28+i)*8),80+k*40,34,.7)}
}
const tiny=[]
// The far world through eyes that need help: smaller, and back again.
function haze(v,k){
 if(k<=.02)return
 const g=v.g;[5,14].forEach((n,i)=>{const w=max(8,round(v.W/n)),h=max(8,round(v.H/n)),d=tiny[i]||=document.createElement('canvas');if(d.width!==w||d.height!==h){d.width=w;d.height=h}const q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(i?tiny[0]:g.canvas,0,0,w,h)})
 g.save();g.globalAlpha=min(1,k);g.imageSmoothingQuality='high';g.drawImage(tiny[1],0,0,v.W,v.H);g.restore()
}
// Years of dots on one sheet, and something red and straight across it.
function sheet(v,b){
 const n=b.t-b.sheet,k=min(1,n/40)*(n>400?max(0,1-(n-400)/30):1);if(k<=0)return
 const {g,W,H}=v,u=min(W/1280,H/620)
 g.save();g.globalAlpha=k*.55;v.rect('#0a0b14',0,0,W,H);g.globalAlpha=k;g.translate(W/2-450*u,H*.43-165*u+(1-k)*60*u);g.rotate(-.012);g.scale(u,u)
 v.rect('#00000055',8,12,900,330);v.rect('#efe0b8',0,0,900,330);v.rect('#f8eed0',6,6,888,318);for(let i=0;i<24;i++)v.line('#b8a47844',1,20+i*37,10,20+i*37,320);for(let i=0;i<8;i++)v.line('#b8a47844',1,10,24+i*40,890,24+i*40)
 const m=min(64,max(0,(n-60)/2.6));for(let i=0;i<m;i++){const t=i/63,X=830-t*770,Y=96+t*t*176;v.disc('#2a2028',X,Y,i%8?3.4:5.4);if(i%8===0)v.line('#2a2028',1.6,X,Y-10,X,Y+10)}
 const q=min(1,max(0,(n-150)/70));if(q){v.line('#7a1a14',8,830,96,830-770*q,96);v.line('#ff5a3c',5,830,95,830-770*q,95)}
 // Where they look from, and what they look at.
 v.poly('#2a2028',846,84,872,96,846,108);const f=min(1,max(0,(n-240)/50));g.globalAlpha=k*f;for(let i=0;i<8;i++)v.disc('#e0a83a',26+v.hash(i)*16,40+i*33,5);g.restore()
}
const NIGHT=['ostro','noc','pojedynek','wybor'],ROOM={'ch5.a':[[3560,640],[2900,220],[860,120],[1950,150]],'ch5.b':[[1100,260],[1490,260],[600,260]],'ch5.d':[[1250,2600]],'ch5.e':[[760,360],[1580,240]],'ch5.f':[[250,140],[1130,140],[1290,200]],'ch5.g':[[560,300]]}
const id=s=>Arenas.maps[s.map].id
SagaView.add('ch5',DreamView.over({
 props:things,bare:true,still:true,
 holds:{
  mlot([x,y],k,f){const v=SagaView.tools();v.line(ink,7*k,x-3*f,y+8*k,x+6*f,y-30*k);v.line('#c99a5c',4*k,x-3*f,y+8*k,x+6*f,y-30*k);box(v,'#8a6238',x+6*f-15*k,y-42*k,30*k,16*k,3,2)},
  parasol([x,y]){const v=SagaView.tools(),g=v.g;v.line(ink,4,x,y+8,x,y-74);g.beginPath();g.moveTo(x-48,y-62);g.quadraticCurveTo(x,y-122,x+48,y-62);g.quadraticCurveTo(x+32,y-72,x+16,y-62);g.quadraticCurveTo(x,y-72,x-16,y-62);g.quadraticCurveTo(x-32,y-72,x-48,y-62);g.fillStyle=shade(v,'#d8a03a',x-48,x+48);g.fill();outline(v,'#d8a03a',2.2)},
  notes([x,y],k){const v=SagaView.tools();box(v,'#2f4a5a',x-9*k,y-15*k,19*k,24*k,2,1.8);v.rect('#f4e9cf',x-5*k,y-10*k,11*k,5*k)},
  linijka([x,y],k,f){const v=SagaView.tools(),l=f>0?-18:-122;at(v,x,y,-.15*f,()=>{box(v,'#e8c878',l,-5,140,10,1,2);for(let i=1;i<13;i++)v.line(ink,1.2,l+i*10.5,-5,l+i*10.5,i%5?0:3)})},
  klinek([x,y],k,f){wedge(SagaView.tools(),x+10*f,y+4,40,20,'#d8933c',f)},
  pot([x,y],k){Props.pot(SagaView.tools(),{x,y:y+6,s:.9*k})}
 },
 sky:(s,b)=>({k:'lean',night:NIGHT.includes(b?.k)}),
 far(v,s,b){
  const g=s.saga,dim=b?.k==='ostro'?g.blur??1:s.world.f.glasses||g.lens===3?0:.9
  if(!NIGHT.includes(b?.k))return haze(v,dim)
  v.soft('#0c1120',v.W*.25,v.H*.61,v.W*.34,v.H*.13,.9)
  v.stars(8,{sharp:false,k:dim});v.g.globalAlpha=1;haze(v,dim);if(dim<.98)for(let i=b.k==='ostro'?2:1;i--;)v.stars(8,{sharp:true,k:1-dim});v.g.globalAlpha=1
 },
 behind(v,s){
  const g=v.g,m=Arenas.maps[s.map],l=v.l-80,r=v.r+80
  // From here on everything of the world stands on the slope. The engine resets the canvas after the frame.
  g.translate(v.cam.x,v.cam.y);g.rotate(lean(s));g.translate(-v.cam.x,-v.cam.y)
  const busy=[...s.saga.props.filter(q=>q.k==='dom'||!q.small).map(q=>[q.x,(q.w||120)*1.3]),...ROOM[m.id]||[]]
  World.behind(g,l,r,x=>Saga.floorAt(s,x),(x,half)=>busy.some(([q,w])=>abs(q-x)<w*.5+half))
  if(m.id!=='ch5.d')Life.behind(g,s,m.sky,l,r,v.now,v.calm);else terrace(v,s)
 },
 front(v,s,b){
  if(b?.k==='wieza'){const y=s.saga.props.find(p=>p.k==='wieza')?.basket,x=1490;if(y){shape(v,'#b07a42',[x-90,y-22,x+90,y-22,x+78,y+18,x-78,y+18],2.4);for(let j=0;j<3;j++)for(let i=0;i<12;i++)v.line((i+j)%2?'#5a3a1e88':'#ffe2a066',3,x-78+i*13.4,y-13+j*11,x-70+i*13.4,y-13+j*11);box(v,'#8a5a30',x-94,y-29,188,9,4,2)}}
  if(id(s)==='ch5.d'&&v.l<300)tub(v,55,548)
  const q=b?.k==='zjazd'&&s.saga.props.find(p=>p.k==='wanna');if(!q)return
  tub(v,q.x,q.y);if(v.calm||!(q.v>4))return
  for(let i=0;i<7;i++){const u=(v.t/16+i/7)%1;v.soft('#f4fbfa',q.x-20-u*120,q.y+40-v.hash(i)*20,14+u*22,8+u*10,.5*(1-u))}
  const w=v.r-v.l;for(let i=0;i<8;i++){const y=250+i*38+v.hash(i)*30,x=v.l+((v.hash(i+4)*2000-v.t*22)%w+w)%w;v.line('#ffffff33',2,x,y,x+90,y)}
 },
 screen(v,s,b){
  const {g,W,H}=v,lens=b?.k==='optyk'?s.saga.lens:0
  if(lens===1){g.save();g.globalCompositeOperation='multiply';v.rect('#ff9ab4',0,0,W,H);g.restore();v.soft('#ffd0dc',W/2,H*.3,W*.6,H*.3,.35)}
  if(lens===2)for(let i=0;i<26;i++){const x=(v.hash(i)*W+v.T*(.2+v.hash(i+2)*.5))%W,y=v.hash(i+7)*H+sin(v.T/50+i)*20;v.disc('#fff6dd',x,y,4+v.hash(i+3)*9);v.disc(ink,x+2,y,1.6);v.disc(ink,x-2,y,1.6)}
  if(b?.k==='noc'&&b.sheet)sheet(v,b)
 }
}))
function terrace(v,s){
 pier(v,s,1120,2420,648)
 for(let i=0;i<=11;i++){const x=1110+i*118;beam(v,x,602,x,536,7);if(i<11)v.line(air(v,'#7a2a22'),4,x,546,x+59,556,x+118,546)}
 beam(v,1104,538,2412,538,7)
 // A lit wall at the far end, somebody else's evening.
 Props.house(v,{x:2420,y:600,n:7,w:150,h:230,on:1})
}
}
