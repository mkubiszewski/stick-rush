'use strict'
// Pictures of chapter 6.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#0f151b',cream='#e9e2cc',red='#c2402e'
const col=(v,i=1)=>(v.look()?.wood||['#8a8474','#57554f','#262b30'])[i]
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#f2f0dc2e',max(1,w*.25),...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff6dc3a',x,y,w,2)}
const at=(v,x,y,a,f,k=1)=>{const {g}=v;g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);f();g.restore()}
// A strip of cloth on the wind. h: 0 hangs, 1 stands straight out.
function rag(v,x,y,l,w,c,h,n=0){
 const {g}=v,T=v.T/(h>.8?3.4:16)+n,up=[],dn=[];for(let i=0;i<=6;i++){const k=i/6,a=(1-h)*1.35+sin(T-k*4)*.16*(.3+h),X=x+cos(a)*l*k,Y=y+sin(a)*l*k+sin(T-k*5)*3.4*k*(.4+h);up.push([X,Y]);dn.unshift([X+sin(a)*-w*.35,Y+w*(1-k*.25)])}
 g.beginPath();for(const p of [...up,...dn])g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=ink;g.lineWidth=1.4;g.stroke()
}
// Four rags for four beats. The storm keeps better time than most orchestras.
const beatOf=(s,i)=>{const g=s.saga,n=g.wn??0;return g.wk>.02?1:i<=n?(i===3?.95:.8):.08}
const signText=()=>Lang.t('POD ŁOPATKAMI')
function shield(v){const w=230;box(v,'#d9b878',-w/2,-24,w,48);v.rect(red,-w/2+4,-20,w-8,4);v.rect(red,-w/2+4,16,w-8,4);v.label(signText(),0,9,24,'#5c2018')}
const stuff=[
 v=>{box(v,'#8a6a4a',-16,-4,32,6);beam(v,'#7a5a3e',4,-14,2,-14,20);beam(v,'#7a5a3e',4,14,2,14,20);beam(v,'#7a5a3e',4,-14,-4,-16,-30);v.rect('#8a6a4a',-20,-30,10,6)},
 v=>{v.poly(ink,-26,-18,24,-24,30,20,-22,26);v.poly(cream,-24,-16,22,-22,28,18,-20,23);v.line('#5a7a8c',3,-22,-6,24,-12);v.line('#5a7a8c',3,-21,6,26,1)},
 v=>{v.disc(ink,0,0,14);v.disc('#6f9a4c',0,0,12);v.line('#c8e0a0',2,-8,4,0,-9,8,3)},
 v=>{for(let i=0;i<4;i++)v.line(cream,2,-20+i*9,-5+i%2*6,-10+i*9,2+i%2*5)},
 v=>{v.poly(ink,-18,-9,18,-9,12,10,-12,10);v.poly('#7a8f98',-15,-7,15,-7,10,8,-10,8);v.line('#7a8f98',4,15,-4,34,-8)}
]
function digit(v,n,k){World.address(v.g,0,90*k,String(n),k)}
const things={
 adres(v,q){if(q.text)World.address(v.g,q.x,q.y,q.text,1);else{for(const d of [-46,46]){beam(v,col(v),12,q.x+d,q.y,q.x+d,q.y-150)}beam(v,col(v),7,q.x-60,q.y-120,q.x+60,q.y-108)}},
 cyfra(v,q){at(v,q.x,q.y-20,sin((q.a||0)*2.4)*.55,()=>digit(v,q.n,.62))},
 maszt(v,q,s){
  const {x,y}=q;beam(v,col(v),11,x,y,x,y-262);beam(v,col(v),6,x-30,y-4,x,y-54);beam(v,col(v),6,x+30,y-4,x,y-54);v.disc(ink,x,y-268,7);v.disc('#c8a45a',x,y-268,5)
  for(let i=0;i<4;i++){const h=beatOf(s,i),hot=s.saga.wk>.02;rag(v,x+4,y-250+i*36,hot?86:70,19,i===3?(hot?'#ff5a3a':red):hot?'#e8d9b0':['#b9b49c','#a9a68e','#98967f'][i],h,i*1.7+x)}
 },
 // She has brought her own chair.
 babcia(v,q){
  const {x,y}=q;if(q.ox)v.line('#caa870',2.4,q.ox,q.oy,x-10,y+8)
  box(v,'#7a5236',x-30,y-24,60,8);beam(v,'#7a5236',5,x-26,y-16,x-29,y+4);beam(v,'#7a5236',5,x+26,y-16,x+29,y+4);box(v,'#8f6242',x-34,y-66,8,44)
  beam(v,'#c8a45a',3,x+22,y-34,x+16,y-124);const {g}=v;g.fillStyle=red;g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(x-44,y-112);g.quadraticCurveTo(x-34,y-166,x+16,y-168);g.quadraticCurveTo(x+66,y-166,x+78,y-112);for(let i=0;i<4;i++)g.quadraticCurveTo(x+62-i*30.5,y-126,x+47-i*30.5,y-112);g.fill();g.stroke();for(const d of [-20,16,50])v.line('#00000033',2,x+16,y-168,x+d,y-116)
 },
 szyld(v,q){at(v,q.x,q.y,sin((q.a||0)*9)*.6+sin(v.T/9)*.12,()=>shield(v))},
 smiec(v,q){at(v,q.x,q.y,q.a||0,()=>stuff[(q.n||0)%5](v))},
 // Somebody decided to sleep through it.
 lozkol(v,q){at(v,q.x,q.y+sin(v.T/21)*10,sin(v.T/26)*.09,()=>{Props.bed({...v,x:0},{x:0,y:20,n:0});v.disc(ink,-37,-24,11);v.disc('#2a2530',-37,-24,9.4);v.poly('#8fb0c4',-46,-29,-29,-31,-58,-44);v.disc(cream,-58,-44,4);for(let i=0;i<3&&!v.calm;i++){const k=(v.t/70+i/3)%1;v.label('z',-34+k*-40,-44-k*44,12+k*12,'#e8f0ea')}})},
 // A shed with an opinion about its own roof.
 dach(v,q,s){
  const {x,y}=q,up=q.up||0,l=q.lost||0
  v.rect('#20272d',x-76,y-112,152,112);for(let i=0;i<8;i++)v.rect(v.mix('#6a6456','#4a4c48',v.hash(i+3)),x-74+i*19,y-110,17,110);box(v,'#2a2c30',x-22,y-74,44,74);v.rect('#c89a4a55',x+38,y-82,24,24)
  for(const d of [-70,70])beam(v,col(v),9,x+d,y,x+d,y-118)
  if(l<150){const lift=(up*24+(s.saga.wk||0)*22*up)*(1+sin(v.T/4)*.25),X=x+l*l*.05,Y=y-112-lift-l*2.6;at(v,X,Y,-.05*up-.0035*l+sin(v.T/7)*.03*up,()=>{v.poly(ink,-104,4,-68,-62,70,-62,106,4);for(let j=0;j<3;j++)for(let i=0;i<9;i++)v.rect(v.mix('#5c6e78','#3f4e58',v.hash(i+j*9)),-94+j*13+i*(188-j*26)/9,-16-j*20,(188-j*26)/9-2,17);box(v,'#7a5236',-20,-68,40,8)});if(!l)for(const d of [-66,66])v.line('#caa870',2.5,x+d,y-108,X+d*1.1,Y)}
 },
 // One seat, one ring and a lot of trust in between.
 dzwig(v,q,s){
  const X=3620,Y=268,a=q.a||0,w=col(v),c=col(v,0),sy=572-a*46
  beam(v,w,18,X-34,600,X,Y);beam(v,w,18,X+30,600,X,Y);for(let i=1;i<5;i++){const k=i/5;beam(v,c,7,X-34*(1-k),600-(600-Y)*k,X+30*(1-k),600-(600-Y)*k-26)}
  beam(v,c,14,X-150,Y-12+a*-10,X+510,Y+a*8);beam(v,w,7,X,Y-66,X-146,Y-14);beam(v,w,7,X,Y-66,X+300,Y);beam(v,w,9,X,Y,X,Y-70)
  for(let i=0;i<9;i++)beam(v,w,5,X+20+i*54,Y+2,X+46+i*54,Y+26);beam(v,c,6,X+10,Y+26,X+490,Y+24)
  // The brace that somebody will climb later.
  beam(v,c,8,3486,592,X-8,Y+18)
  v.line('#caa870',3,3486-18,Y-12,3486-18,sy);v.line('#caa870',3,3486+18,Y-12,3486+18,sy);box(v,'#8f6242',3486-28,sy,56,8)
  rag(v,X+510,Y-6,60,18,red,beatOf(s,3),4)
 },
 // A piece of street that has become a swing.
 tratwa(v,q,s){
  const b=s.saga.b||{},x=q.x,y=q.y,w=300,px=5220,py=-230,rope='#caa870'
  for(const d of b.cut?[8,292]:[8,150,292])v.line(ink,5,x+d,y+4,px+(d-150)*.5,py),v.line(rope,3,x+d,y+4,px+(d-150)*.5,py)
  if(b.cut){const a=sin(v.T/12)*20;v.line(rope,3,px,py,px+a,y-330,px+a*2.2,y-250);v.line(rope,3,x+150,y,x+150+a*.4,y-34,x+168+a,y-22)}
  for(let i=0;i<9;i++)box(v,v.mix(col(v,0),col(v),v.hash(i+2)),x+i*33.3,y,31.5,14);beam(v,col(v),9,x+10,y+22,x+w-10,y+22);for(const d of [30,270])beam(v,col(v,2),8,x+d,y+24,x+d+(d<99?-9:9),y+62)
  v.poly(ink,x+8,y-3,x+18,y-3,x+18,y-40,x+8,y-40);beam(v,col(v),6,x+12,y,x+12,y-44);beam(v,col(v),6,x+288,y,x+288,y-44);rag(v,x+288,y-42,40,13,red,.9)
 },
 // A corner of floor on two ropes, with a sheet for a sail and a game in progress.
 stolik(v,q,s){
  const {x,y}=q;for(const d of [-1,1])v.line(ink,5,2286,612+d*8,3194,612+d*8),v.line('#caa870',2.6,2286,612+d*8,3194,612+d*8)
  for(let i=0;i<7;i++)box(v,v.mix(col(v,0),col(v),v.hash(i+5)),x+i*30,y,28.5,12);for(const d of [22,188]){v.disc(ink,x+d,y+20,9);v.disc('#c8a45a',x+d,y+20,6)}
  beam(v,col(v),7,x+8,y,x+8,y-150);const {g}=v,w=18+26*min(1,s.saga.wk||0)+sin(v.T/8)*4;g.fillStyle=cream;g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(x+10,y-148);g.quadraticCurveTo(x+30+w*1.6,y-108,x+12,y-62);g.lineTo(x+10,y-148);g.fill();g.stroke();v.line('#c2402e66',5,x+16,y-132,x+18+w*.5,y-104)
  for(const d of [-20,20])beam(v,'#8f6242',4,x+106+d,y-30,x+106+d*1.2,y);box(v,'#8f6242',x+78,y-34,56,6);for(const [a,b] of [[-14,0],[0,-2],[12,1]]){v.rect(ink,x+101+a,y-40+b,11,6);v.rect('#fff8e6',x+102+a,y-39+b,9,4)}
 },
 karta(v,q){at(v,q.x,q.y,(q.a||0)*3,()=>{v.rect(ink,-8,-11,16,22);v.rect('#fff8e6',-6.5,-9.5,13,19);v.poly(q.n%2?red:ink,0,-5,4,0,0,5,-4,0)})},
 pranie(v,q){Props.washing(v,{x:q.x,y:q.y,w:190,h:104,wind:1.5})},
 // The curtain, promoted.
 zagiel(v,q){
  const {g}=v,{x,y}=q,b=sin(v.T/6)*5-(q.v||0)*2;for(const d of [-26,30])for(const e of [-74,74])v.line('#caa870',2,x+d,y-66,x+e,y-146)
  g.fillStyle='#ead9b4';g.strokeStyle=ink;g.lineWidth=2.4;g.beginPath();g.moveTo(x-82,y-140);g.quadraticCurveTo(x-62,y-206+b,x,y-210+b);g.quadraticCurveTo(x+62,y-206+b,x+82,y-140);for(let i=0;i<5;i++)g.quadraticCurveTo(x+66-i*32.8,y-158+b*.5,x+49-i*32.8,y-142);g.fill();g.stroke()
  for(let i=-2;i<3;i++){v.line('#00000022',2.5,x+i*8,y-208+b,x+i*33,y-144);v.disc(red,x+i*25+8,y-172+b+abs(i)*7,3.4);v.disc(red,x+i*21-4,y-190+b+abs(i)*7,2.8)}
 },
 // What is left of somebody's street: posts from below, beams from above.
 zawada(v,q){const {x,y}=q,w=col(v);if(q.up){beam(v,w,20,x,-300,x,y);beam(v,w,9,x-60,y-150,x,y-70);beam(v,w,9,x+60,y-150,x,y-70);box(v,col(v,0),x-26,y-10,52,12);rag(v,x+8,y-60,70,20,red,.9)}else{beam(v,w,22,x,900,x,y);beam(v,w,9,x-54,y+150,x,y+60);box(v,col(v,0),x-44,y+10,88,12);v.disc(ink,x,y-6,11);v.disc('#c8a45a',x,y-6,8);rag(v,x+8,y+20,80,24,red,.95)}},
 dachl(v,q){at(v,q.x,q.y,sin(v.T/24)*.05,()=>{v.poly(ink,-104,4,-68,-62,70,-62,106,4);for(let j=0;j<3;j++)for(let i=0;i<9;i++)v.rect(v.mix('#5c6e78','#3f4e58',v.hash(i+j*9)),-94+j*13+i*(188-j*26)/9,-16-j*20,(188-j*26)/9-2,17)})},
 slup(v,q){const {x,y}=q;for(let i=0;i<9;i++)box(v,i%2?red:cream,x-7,y-36*(i+1),14,36);box(v,'#8c8f90',x-20,y-8,40,8);v.disc(ink,x,y-330,8);v.disc('#dfe4e4',x,y-330,6);v.line('#e9e2cc',1.4,x+12,y-318,x+12,y-190);v.poly('#c8a45a',x+7,y-190,x+17,y-190,x+12,y-172);v.rect('#dfe4e4',x-26,y-292,52,18);v.label('90°',x,y-277,15,'#23303a')},
 wegiel(v,q){Props.house(v,{x:q.x,y:q.y,n:1,w:150,h:190,on:1})},
 karczma6(v,q,s){
  Props.inn({...v},{x:q.x,y:q.y,on:1});for(const d of [-150,150]){v.line(ink,6,q.x+d*.6,q.y-236,q.x+d*1.5,q.y);v.line('#caa870',3.4,q.x+d*.6,q.y-236,q.x+d*1.5,q.y);beam(v,col(v),9,q.x+d*1.5-6,q.y-22,q.x+d*1.5+4,q.y+2)}
  v.glow('#ffc46a',q.x,q.y-110,260,.35)
 },
 // ---- Inside
 drzwi(v,q,s){
  const {x,y}=q,k=q.open||0,{g}=v
  box(v,'#2b2019',x-62,y-168,96,168);v.rect('#46565f',x-54,y-160,80,160);if(!s.saga.shut){for(let i=0;i<7;i++){const a=(v.T*9+i*37)%90;v.line('#cfdcda88',2,x-54+a*.6,y-150+i*21,x-34+a*.6,y-146+i*21)}}
  // The leaf turns on the far post; what is open lets the weather in.
  const w=80*cos(k*1.15),h=sin(k*1.15)*16;v.poly(ink,x-57,y-163,x-57+w+4,y-163-h,x-57+w+4,y+1+h*.3,x-57,y+1);v.poly('#a4593c',x-54,y-160,x-54+w,y-160-h,x-54+w,y-1,x-54,y-1);for(let i=1;i<4;i++)v.line('#00000044',2,x-54+w*i/4,y-160-h*i/4,x-54+w*i/4,y-1);v.line('#3a2a22',6,x-54,y-128,x-54+w*.9,y-130-h*.8);v.line('#3a2a22',6,x-54,y-34,x-54+w*.9,y-34);v.disc('#d8b060',x-54+w*.86,y-78,4)
  if(s.saga.blow>.04&&!v.calm){g.lineCap='round';for(let i=0;i<14;i++){const a=(v.t*(9+i%4*3)+i*97)%900;v.line('rgba(226,238,232,'+(.6*s.saga.blow*(1-a/900)).toFixed(2)+')',2.4,x+a,y-20-i*13+sin(a/90+i)*16,x+a+60,y-22-i*13+sin((a+60)/90+i)*16)}}
 },
 gwozdz(v,q){const {x,y}=q;v.disc(ink,x,y-30,4);if(!q.on)return;if(q.fell)return at(v,x,600-26,0,()=>shield(v));at(v,x,y-30,(q.straight?0:.13)+sin(v.T/50)*.012,()=>{v.line('#caa870',2.5,-80,22,0,0,80,22);v.g.translate(0,46);shield(v)})},
 // A patch over a hole. The wind reads what is written under it.
 lata(v,q,s){
  const {x,y}=q,k=q.on?(.55+.3*sin(v.T/7)):0;v.rect('#1a1512',x-46,y-44,92,74);v.rect('#8b7c66',x-42,y-40,84,66);if(q.on){for(let r=0;r<4;r++)for(let i=0;i<8;i++)v.line('#3a2c20',1.7,x-34+i*9,y-28+r*14,x-32+i*9+(i%3)*2,y-20+r*14)}
  at(v,x-44,y-46,0,()=>{const w=92*cos(k*1.3);v.poly(ink,-2,-2,w+2,-2-k*14,w+2,78+k*8,-2,78);v.poly('#6c4a34',0,0,w,-k*14,w,76+k*8,0,76);v.line('#00000044',2,w*.5,-k*6,w*.5,76);for(const d of [8,68])v.disc('#c8c4b4',6,d,2.4)})
 },
 stove6(v,q,s){const {x,y}=q;box(v,'#454b55',x-40,y-88,80,82);v.rect('#5a616d',x-34,y-82,68,20);v.rect(ink,x-26,y-52,52,30);const f=.7+.3*sin(v.T/5);v.rect('#ff9a45',x-23,y-49,46,24);v.poly('#ffe08a',x-18,y-26,x-8,y-26-16*f,x,y-30,x+9,y-26-19*f,x+18,y-26);v.glow('#ff9a45',x,y-40,210,.4);for(const d of [-32,32])box(v,ink,x+d-4,y-6,8,6);if(!s.saga.shut){box(v,'#454b55',x+14,y-300,14,212)}Props.pot(v,{x:x-8,y:y-88,on:1})},
 stol6(v,q){Props.table(v,{x:q.x,y:q.y,w:170,on:1});for(const d of [-58,-18])Props.bowl(v,{x:q.x+d,y:q.y-42});Props.plate(v,{x:q.x+24,y:q.y-42,n:1});Props.bench(v,{x:q.x-52,y:q.y,w:70})},
 bozena(v,q){v.glow('#f4e6a0',q.x,q.y-30,70,.22);Props.pear(v,{x:q.x,y:q.y,n:q.n})},
 // ---- Afterwards
 ladder6(v,q){Props.ladder(v,{x:q.x+34,y:q.y-150,h:150})},
 lampa6(v,q){Props.lampstand(v,{x:q.x,y:q.y,on:1})},
 reling(v,q){const {x,y}=q;for(let i=0;i<5;i++)beam(v,col(v),7,x-120+i*60,y,x-120+i*60,y-46);beam(v,col(v,0),7,x-126,y-46,x+126,y-46);rag(v,x+120,y-44,34,12,red,.05)}
}
const holds={
 // The curtain he once fell with, doing its second job.
 firanka([x,y],k,f,p){const v=SagaView.tools(),a=sin(v.T/4)*6;v.line('#caa870',2,p.x,p.y-40,p.x+20,p.y-140);v.line('#caa870',2,p.x,p.y-40,p.x+104,p.y-100);const {g}=v;g.fillStyle='#ead9b4';g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(p.x+20,p.y-140);g.quadraticCurveTo(p.x+104+a,p.y-160,p.x+104,p.y-100);g.quadraticCurveTo(p.x+70+a,p.y-104,p.x+20,p.y-140);g.fill();g.stroke();for(let i=0;i<3;i++)v.disc(red,p.x+44+i*20+a*.5,p.y-134+i*8,3)},
 parasol([x,y],k){const v=SagaView.tools();Props.umbrella(v,{x,y:y+4,on:1,col:'#4f7f86'})},
 zerko([x,y],k,f,p){const v=SagaView.tools();at(v,x+8*f,y+8,.12*f,()=>digit(v,0,.34))},
 miarka([x,y],k,f){const v=SagaView.tools();v.line(ink,9,x,y,x+74*f,y-2);v.line('#e8c878',6,x,y,x+74*f,y-2);for(let i=1;i<9;i++)v.line(ink,1,x+i*8*f,y-3,x+i*8*f,y)},
 mlotek([x,y],k,f){const v=SagaView.tools(),a=v.T%60<8?.9:0;at(v,x,y,a*f,()=>{v.line('#8a6242',4,0,4,0,-20);v.rect('#3c434c',-9,-26,18,9)})}
}
// The inside of the inn: boards, beams, one window that has seen everything.
function hall(v,s){
 const l=70,r=1470,top=170,{g}=v,sway=(s.saga.blow||0)*14
 v.rect('#120e10',v.l-20,-400,v.r-v.l+40,1000);v.rect('#120e10',v.l-20,640,v.r-v.l+40,500)
 for(let i=0;i<35;i++)v.rect(v.mix('#6e4a34','#503627',v.hash(i+2)),l+i*40,top,38.6,430);v.rect('#00000030',l,top,r-l,46);v.rect('#3c281f',l,560,r-l,12)
 for(let i=0;i<8;i++)beam(v,'#4a3226',13,l+i*200,600,l+i*200,top);beam(v,'#4a3226',18,l-10,top+4,r+10,top+4);for(let i=0;i<7;i++){beam(v,'#4a3226',8,l+i*200+4,top+52,l+i*200+50,top+10);beam(v,'#4a3226',8,l+i*200+196,top+52,l+i*200+150,top+10)}
 for(const x of [370,1230]){box(v,'#3a271e',x-52,330,104,104);v.rect(s.saga.shut?'#2a3a48':'#3c4c56',x-45,337,90,90);if(!s.saga.shut&&!v.calm)for(let i=0;i<6;i++){const a=(v.t*5+i*31)%90;v.line('#cfdcda77',1.8,x-45+a,340+i*14,min(x+45,x-31+a),344+i*14)}v.rect('#3a271e',x-3,337,6,90);v.rect('#3a271e',x-45,379,90,6);v.poly(red,x-60,322,x-24,322,x-48,430,x-60,436);v.poly(red,x+60,322,x+24,322,x+48,430,x+60,436)}
 // Shelves with everything that survived so far.
 box(v,'#7a5236',630,350,170,9);for(let i=0;i<7;i++){const a=640+i*23;[()=>box(v,'#8c9aa0',a,328,16,22),()=>box(v,'#a8583c',a,322,14,28),()=>v.disc('#c8a45a',a+8,340,9)][i%3]()}box(v,'#7a5236',630,420,130,9);for(let i=0;i<5;i++)box(v,cream,640+i*22,408,15,12)
 for(const [x,h] of [[300,86],[640,64],[1000,78],[1340,70]]){const a=sin(v.T/34+x)*3+sway*(1+.2*sin(v.T/3)),X=x+a,Y=top+h;v.line(ink,2.5,x,top+10,X,Y);v.rect('#7a2a22',X-9,Y,18,4);v.rect('#ffdf9a',X-7,Y+4,14,17);v.rect('#7a2a22',X-9,Y+21,18,4);v.glow('#ffbe6a',X,Y+12,210,.34)}
}
const wreck=(v,x,y,n)=>at(v,x,y-10,n*1.3,()=>stuff[n%5](v))
SagaView.add('ch6',{
 props:things,holds,
 bare:false,
 sky:(s,b)=>'zad'.includes(Arenas.maps[s.map].id.slice(4))?{k:'gale'}:{k:'tail',night:true},
 far(v,s,b){
  if(Arenas.maps[s.map].id!=='ch6.c')return
  v.stars(8,{sharp:s.world.f.glasses})
  const a=s.saga.ahead||0;if(!a)return
  // One more, where there has never been one.
  const u=v.H/720,x=v.W*(v.touch?.65:.8)-(v.cam.x-1800)*.03*u,y=v.H*.612,g=v.g,sharp=!!s.saga.wipe,bl=s.saga.blink?s.saga.time-s.saga.blink:99,k=a*(bl<44&&(bl/11|0)%2===0?.12:1)*(.86+.14*sin(v.T/40)),z=(sharp?30:60)*u
  g.globalAlpha=1;v.soft('#ffd08a',x,y,z*2,z*1.6,.55*k);v.soft('#fff3cf',x,y,z*.5,z*.5,k);v.soft('#ffd08a',x,y+44*u,z*.5,52*u,.4*k);if(sharp){g.globalAlpha=k;v.rect('#fffbe8',x-2.4*u,y-2.4*u,4.8*u,4.8*u);v.line('#fff3cf',1.2*u,x-22*u,y,x+22*u,y);v.line('#fff3cf',1.2*u,x,y-15*u,x,y+15*u);g.globalAlpha=1}
 },
 behind(v,s,b){
  const id=Arenas.maps[s.map].id;if(id==='ch6.b')return hall(v,s)
  if(id==='ch6.c')for(let i=0;i<9;i++)wreck(v,120+i*241,600,i+2)
 },
 front(v,s,b){
  const q=s.saga,id=Arenas.maps[s.map].id
  // The board that talks.
  if(id==='ch6.a'&&q.crack>0&&q.crack<60){v.soft('#ffcf8a',6340,604,110,18,.4+.3*sin(v.T/3));for(let i=0;i<5;i++)v.line(ink,2.4,6262+i*38,602,6270+i*38,614,6260+i*38,630)}
  if(b?.k==='deska'&&(b.st===1||b.st===2)){box(v,col(v,0),6246,596,62,10);v.line(ink,2,6300,600,6312,612)}
 },
 screen(v,s,b){
  const q=s.saga,{W,H,g}=v,u=max(.72,H/720),id=Arenas.maps[s.map].id;if(id==='ch6.c')return
  if(q.wk>.03&&id!=='ch6.b'){g.lineCap='round';for(let i=0;i<(v.calm?6:26);i++){const a=v.hash(i),l=(90+v.hash(i+9)*190)*u,x=((a*W*1.6+(v.calm?0:v.t*(26+a*22))*u)%(W*1.5))-W*.25,y=H*v.hash(i+40);v.line(`rgba(236,244,238,${(.5*q.wk*(.5+a*.5)).toFixed(2)})`,(1+a*2)*u,x,y,x+l*.5,y+3*u,x+l,y+l*.12)}}
  if(q.shut||q.veil||s.phase!=='fight'||b?.k==='cisza')return
  // The same four rags, small, for whoever has no mast in sight.
  const X=W/2-54*u,Y=(v.touch?62:58)*u;v.line('#0a0f14aa',5*u,X-8*u,Y,X+122*u,Y);for(let i=0;i<4;i++){const h=beatOf(s,i);g.save();g.translate(X+i*31*u,Y);g.scale(u,u);rag(v,0,0,24,9,i===3?(h>.5?'#ff5a3a':red):h>.5?'#f0e4bc':'#8d927f',h,i);g.restore()}
 }
})
}
