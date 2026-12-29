'use strict'
// Pictures of chapter 7.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#141a28',wood=['#d8b684','#b08c60','#75593f','#3c3038']
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#ffe9c033',max(1,w*.25),...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#ffe9c033',x,y,w,2.5)}
// Somebody running, drawn with six strokes. All of them wear the good shoes.
const COATS=['#8a4f45','#5f7a86','#b98a4a','#6d7c56','#7d6488','#a56a4c','#4f6a78','#94795a']
function runner(v,x,y,k,i,o={}){
 const a=(v.T/4.2+i*1.9),c=o.col||COATS[i%8],d=o.dark||'#231d2a',h=66*k,b=abs(sin(a))*5*k,hip=[x,y-h*.46-b],neck=[x+7*k,y-h*.84-b]
 for(const s of [0,PI]){const u=sin(a+s),kx=x+u*13*k+4*k,ky=y-h*.24-b*.5,fx=x+u*20*k-(cos(a+s)>0?8*k:0),fy=y-max(0,cos(a+s))*15*k;v.line(d,6*k,...hip,kx,ky,fx,fy-3*k);v.line('#fffdf2',5*k,fx-3*k,fy-2*k,fx+6*k,fy-2*k)}
 v.line(c,11*k,...hip,...neck)
 if(o.cheer)for(const s of [-1,1])v.line(d,4.5*k,...neck,neck[0]+s*12*k,neck[1]-16*k+sin(a+s)*4*k);else for(const s of [0,PI]){const u=sin(a+s+PI);v.line(d,4.5*k,...neck,neck[0]+u*9*k,neck[1]+13*k,neck[0]+u*9*k+11*k,neck[1]+9*k)}
 v.disc(d,neck[0]+3*k,neck[1]-10*k,8.4*k);v.line(c,4*k,neck[0]-4*k,neck[1]-13*k,neck[0]+11*k,neck[1]-13*k)
 if(i%5===2){v.rect('#6e4a34',x-20*k,y-h*.5-b,15*k,12*k)}if(i%7===3)v.poly('#e8dcc0',neck[0]-8*k,neck[1]-14*k,neck[0]+14*k,neck[1]-14*k,neck[0]+3*k,neck[1]-24*k)
}
const people=(v,x,y,k,i,col,up)=>{const b=v.calm?0:sin(v.T/9+i*2)*2;v.poly(col,x-9*k,y,x-7*k,y-38*k,x+7*k,y-38*k,x+9*k,y);v.disc(col,x,y-49*k-b,8.5*k);if(up)for(const d of [-1,1])v.line(col,4*k,x+d*5*k,y-34*k,x+d*13*k,y-52*k-b*2)}
const lamp=(v,x,y,r=90,a=.6)=>{v.soft('#ffc56a',x,y,r,r,a);v.disc('#fff0c4',x,y,4)}

const things={
 address7(v,q,s){World.address?.(v.g,q.x,q.y-60,'1000',.9)},
 swiezo(v,q){box(v,'#f0d9a8',q.x-42,q.y-10,84,9);for(let i=0;i<9;i++)v.line('#8a6a44',1.6,q.x-34+i*8,q.y-8,q.x-32+i*8,q.y-3);for(let i=0;i<4;i++)v.line('#f4e4bc',2,q.x-20+i*17,q.y-14-(i%2)*4,q.x-13+i*17,q.y-20-(i%2)*4)},
 stragan(v,q){const {x,y}=q;for(const d of [-74,74])beam(v,wood[1],6,x+d,y,x+d,y-150);for(let i=0;i<8;i++){const a=x-90+i*22.5;v.poly(i%2?'#f0e2c2':'#3f7f8a',a,y-150,a+22.5,y-150,a+20,y-116,a+11,y-108,a+2,y-116)}box(v,wood[1],x-80,y-50,160,50);box(v,wood[0],x-86,y-58,172,9)
  v.disc('#a9a596',x-50,y-66,9);v.disc('#c7c2b2',x-52,y-69,4);v.line('#d9d4c4',4,x-20,y-62,x+8,y-72);v.disc('#d9d4c4',x+11,y-74,6);box(v,'#cfe3e0',x+30,y-88,26,28);v.disc('#8a7a5a',x+43,y-68,6);v.label('Z LĄDU',x,y-160,21,'#f6e4b4');lamp(v,x+74,y-128,70,.5)},
 // Looks back, not ahead.
 celownik(v,q){const {x,y}=q;beam(v,wood[2],7,x-16,y,x,y-46);beam(v,wood[2],7,x+18,y,x,y-46);beam(v,'#c79a4e',10,x+26,y-44,x-40,y-54);v.disc(ink,x-44,y-55,9);v.disc('#cfe6ea',x-44,y-55,6)},
 // Tower with lamps on one side only.
 wieza(v,q,s){const {x,y}=q;for(const d of [-1,1]){beam(v,wood[1],13,x+d*96,y,x+d*44,y-410);for(let i=0;i<4;i++){const a=96-i*13;beam(v,wood[2],6,x-d*a,y-i*100,x+d*(a-13),y-i*100-100)}}for(let i=0;i<5;i++)beam(v,wood[1],8,x-96+i*13,y-i*100,x+96-i*13,y-i*100)
  box(v,wood[0],x-84,y-414,172,12);v.poly(ink,x-70,y-500,x+4,y-552,x+78,y-500);v.poly('#8c4238',x-62,y-503,x+4,y-546,x+70,y-503);for(const d of [-54,60])beam(v,wood[2],6,x+d,y-414,x+d,y-502)
  for(let i=0;i<3;i++){const a=x-92+i*7,b=y-150-i*104;beam(v,wood[2],5,a+14,b,a-26,b);lamp(v,a-30,b+10,95,.75);v.poly('#ffdf9a22',a-34,b+4,a-240,b-26,a-240,b+44,a-34,b+18)}},
 sterta(v,q){const {x,y}=q;for(let i=0;i<3;i++)box(v,v.mix(wood[0],wood[1],v.hash(i+q.n*3)),x-40+(i%2)*5,y-13-i*13,78,11)},
 lot(v,q){const {g}=v;g.translate(q.x,q.y);g.rotate(sin((q.a||0)*PI)*-.5);box(v,'#f0d9a8',-78,-7,156,14);for(let i=0;i<3&&!v.calm;i++)v.soft('#fff3d0',-90-i*26,4,18,6,.3)},
 dlon(){},
 // ---- the supper
 plotno(v,q,s){
  const x=q.x,y=600,n=q.k7||0,w=172,l=x-w/2,t0=y-196,{g}=v;v.glow('#ffd27a',x,y-90,190,.55)
  v.poly('#fff1cf',l,t0,l+w,t0,l+w-4+sin(v.t/40)*3,y-22,l+3+sin(v.t/36)*3,y-20);v.rect('#fff8e4',l+6,t0+4,w-12,8);for(const d of [-6,w+6])beam(v,wood[1],7,l+d,y,l+d,t0-12);beam(v,wood[1],5,l-6,t0-6,l+w+6,t0-6);for(const d of [.1,.5,.9])box(v,wood[1],l+w*d-3,t0-7,6,14)
  if(!n)return
  // three rounds, each a little shorter
  const at=q.rytm||[[0,150],[200,330],[350,460]],r=n>=at[2][0]?2:n>=at[1][0]?1:0,[a,b,other]=at[r],u=(n-a)/(b-a),c='#3a2a33',deck=y-120,out=u<1?min(1,max(0,u*1.15)):max(0,1-(n-b)/12),py=deck+out*62,px=x+18
  g.save();g.beginPath();g.rect(l,t0,w,176);g.clip()
  v.rect(c,l,deck,92,8);for(const d of [0,14])v.line(c,3,px-7+d,deck-12,px-7+d,y-26);for(let i=0;i<7;i++)v.line(c,2,px-7,deck+i*13,px+7,deck+i*13);v.rect(c,x+18,y-46,70,30)
  man(v,px,py,c,1);v.rect(c,px+12,py-22,15,11);v.line(c,2.4,px-14,py-26,px-14,py-46);v.disc(c,px-14,py-48,5)
  const pull=u>=1&&n-b<40;man(v,l+40,deck,c,.95,pull);if(pull||n>b+60){const k=pull?1:0;if(k)v.line(other?'#d9a83a':'#c8321f',4,l+48,deck-34,px-4,py-34)}
  const clap=u>=1;for(let i=0;i<4;i++)people(v,l+8+i*13,deck,.42,i,c,clap)
  g.restore()
 },
 talerz(v,q,s){
  const {g}=v,x=q.x,y=q.y,k=q.k7;if(k<0){v.soft('#ffffff',x,y,24,7,.2);g.fillStyle='#f6f0e2';g.beginPath();g.ellipse(x,y,19,5,0,0,7);g.fill();v.disc('#fff6dc',x+8,y-4,4.5);return}
  // From above, so that everybody at the table can see.
  const X=x,Y=y-104,R=46;v.soft('#0b1018',X,Y,86,74,.5);v.disc('#cfd8d8',X,Y,R+3);v.disc('#fbf6ea',X,Y,R);v.disc('#e6e0d0',X,Y,R-12);v.disc('#f7f2e6',X,Y,R-14)
  const p=a=>[X+cos(a)*(R-6),Y+sin(a)*(R-6)],a0=PI*.5,a1=a0-k*PI*2*.97;if(k>0){g.strokeStyle='#c8452f';g.lineWidth=2.2;g.setLineDash([3,3]);g.beginPath();g.arc(X,Y,R-6,a0,a1,true);g.stroke();g.setLineDash([])}
  const dump=(a,c)=>{const [m,n]=p(a);v.disc('#a88a5a',m,n,7);v.disc(c,m,n-.6,6);for(let i=-1;i<2;i++)v.line('#c9ab78',1,m+i*2,n-5,m+i*3,n-1)};dump(a0,'#e9d6a6');if(k>0)dump(a1,'#fff3cf')
 },
 kubki7(v,q){for(let i=0;i<(q.n||1);i++){const x=q.x+i*17,y=q.y;v.rect(ink,x-7,y-15,14,15);v.rect('#fff8e6',x-6,y-14,12,13);v.rect('#c4583c',x-6,y-10,12,3);if(!v.calm)for(let j=0;j<2;j++){const k=(v.t/70+j/2+i*.3)%1;v.soft('#ffffff',x+sin(k*6)*3,y-18-k*22,4+k*5,5+k*5,.5*(1-k))}}},
 laska(v,q){beam(v,wood[1],4,q.x-26,q.y-3,q.x+20,q.y-4);v.line(wood[1],4,q.x+20,q.y-4,q.x+27,q.y-8)},
 // One small home on one small stone.
 kwatera(v,q,s){
  const {x,y}=q,on=s.saga.big;v.rect('#4c5560',x+30,y-120,150,120);for(let i=0;i<28;i++)v.rect(v.mix('#6a727a','#4c5560',v.hash(i)),x+31+(i%7)*21+(floor(i/7)%2)*5,y-119+floor(i/7)*30,19,28);v.poly(ink,x+14,y-118,x+104,y-176,x+196,y-118);v.poly('#7b4a40',x+22,y-121,x+104,y-171,x+188,y-121)
  box(v,'#5a3426',x+62,y-84,42,84);v.rect('#ffdf98',x+124,y-86,34,30);v.rect('#5a3426',x+139,y-86,3,30);v.glow('#ffd27a',x+140,y-70,120,.4)
  beam(v,wood[1],6,x-190,y-6,x-190,y-116);beam(v,wood[1],6,x-30,y-6,x-30,y-116);v.line('#e8dcc0',1.6,x-190,y-112,x-110,y-100,x-30,y-112);[['#b9cdd8',-170],['#f0e2c6',-128],['#d59a7c',-84]].forEach(([c,d],i)=>v.poly(c,x+d,y-105,x+d+30,y-103,x+d+29+sin(v.t/20+i)*3,y-58,x+d+2+sin(v.t/20+i)*3,y-60))
  const X=x-80;beam(v,wood[2],7,X,y,X,y-84);box(v,'#3c4450',X-15,y-118,30,34);v.rect(on?'#fff6d8':'#ffcf7a',X-11,y-114,22,26);v.poly('#3c4450',X-20,y-118,X,y-134,X+20,y-118);v.soft('#ffd98a',X,y-100,on?330:90,on?260:70,on?.75:.4)
  if(on)v.poly('#ffe6a02a',X+12,y-112,X+900,y-240,X+900,y+30,X+12,y-90)
  for(let i=0;i<4;i++)v.disc('#6f8f4a',x-150+i*22,y-6,9)
 }
}
function man(v,x,y,c,k,pull){v.line(c,6*k,x-4*k,y,x-3*k,y-22*k);v.line(c,6*k,x+4*k,y,x+3*k,y-22*k);v.line(c,10*k,x,y-22*k,x,y-40*k);v.disc(c,x,y-50*k,7*k);if(pull)v.line(c,4*k,x,y-37*k,x+13*k,y-35*k)}
const pier=s=>'cd'.includes(Arenas.maps[s.map].id.slice(-1))
SagaView.add('ch7',{
 props:things,bare:true,
 holds:{table([x,y],k,f,p){const v=SagaView.tools(),X=p.x,Y=p.y-p.h-14;box(v,wood[1],X-56,Y,112,10);for(const d of [-46,46])beam(v,wood[2],6,X+d,Y+8,X+d,Y+42)},pot([x,y],k){const v=SagaView.tools();v.disc('#3a3230',x,y-8*k,18*k);v.rect('#3a3230',x-18*k,y-20*k,36*k,12*k);v.rect('#e2552f',x-16*k,y-21*k,32*k,5*k)}},
 far(v,s,b){
  const id=Arenas.maps[s.map].id,q=s.saga,sharp=!!s.world.f.glasses,ans=q.answer??-2
  if(id==='ch7.e')return
  if(id==='ch7.a'||id==='ch7.b'){v.stars(7,{sharp});ahead(v,s,id)}
  else if(b?.k==='lampa'&&b.t>120)choir(v,s,b)
  else v.stars(7,{sharp,k:id==='ch7.c'?.45:1,which:ans>=0?6-ans:2,wink:ans>=0?(v.now%34)*1.2:q.wink&&q.time-q.wink<130?q.time-q.wink:-1})
 },
 solid(v,q,s){return pier(s)&&q.t===1},
 behind(v,s,b){
  const id=Arenas.maps[s.map].id
  if(id==='ch7.b')crowd(v,s,0)
  if(id==='ch7.a')gang(v,s)
  if(pier(s)&&typeof Pier!=='undefined'){
   const lit=s.saga.lit,k=lit?min(1,max(0,(s.saga.time-lit)/60)):0,night=id==='ch7.d'
   Pier.all(v,s,{lamp:{on:k,beam:k>0?1:0},house:{lit:night?1:.2,open:1},...(night?{table:{set:6}}:{})})
   if(night)for(let i=0;i<9;i++){const x=1010+i*112,y=430+sin(i*1.7)*16+18;v.line('#2a2430',2,x,428+sin(i*1.7)*16,x,y);lamp(v,x,y+8,80,.42)}
   deckfolk(v,s,night)
  }
 },
 front(v,s,b){if(Arenas.maps[s.map].id==='ch7.b')crowd(v,s,1)},
 screen(v,s,b){if(b?.k==='medal'&&s.saga.light)first(v,s);if(b?.k==='medal'&&s.saga.medal&&!v.calm){const k=(v.now%200)/200;for(let i=0;i<26;i++){const x=v.W*v.hash(i),y=((v.hash(i+9)+k)%1)*v.H*.8;v.g.globalAlpha=.6*(1-y/v.H);v.rect(['#c8452f','#f0d08a','#6fa7a0'][i%3],x+sin(v.now/20+i)*9,y,5,8)}v.g.globalAlpha=1}}
})
// Seven small lights, and one after another they say something.
function choir(v,s,b){
 const n=b.t-200,dim=min(1,(b.t-120)/60)*(b.t<470?1:max(0,1-(b.t-470)/80)),{g,W,H}=v,u=H/720
 g.globalAlpha=.62*dim;g.fillStyle='#060c18';g.fillRect(0,0,W,H);g.globalAlpha=1
 for(let i=0;i<7;i++){const k=n-(6-i)*34,on=k<0?0:v.calm?1:k<60?(k%20<11?1:.15):.85+.15*sin(v.now/30+i),x=W*(.09+.075*i),y=H*(.4+.05*v.hash(i+2)),r=(20+on*40)*u;v.soft('#ffcf7a',x,y,r*1.8,r*1.3,(.25+.5*on)*dim);v.soft('#fff4d0',x,y,r*.36,r*.36,dim);if(on>.5)v.soft('#ffd98a',x,y+50*u,r*.5,60*u,.3*dim)}
}
// The very first moment: every other light steps back and one stays.
function first(v,s){
 const n=s.saga.time-s.saga.light,k=min(1,n/50)*max(0,1-max(0,n-190)/90);if(k<=0)return
 const {g,W,H}=v,u=H/720,x=W*.7,y=H*.36,a=v.calm?1:.92+.08*sin(v.now/9)
 g.globalAlpha=.66*k;g.fillStyle='#081024';g.fillRect(0,0,W,H);g.globalAlpha=1
 v.soft('#ffb45a',x,y,250*u*a,190*u*a,.55*k);v.soft('#ffe6a8',x,y,330*u*a,9*u,.7*k);v.soft('#ffe6a8',x,y,7*u,200*u*a,.6*k);v.soft('#fffbe8',x,y,30*u,30*u,k)
}
// The light nobody has ever seen: on the right.
function ahead(v,s,id){const q=s.saga,on=id==='ch7.b'?1:q.light?min(1,(q.time-q.light)/80):0;if(!on)return;const k=id==='ch7.b'?min(1,max(0,v.cam.x/8200)):0,first=id!=='ch7.b',x=v.W*(first?.74:.93-.1*k),y=v.H*(first?.44:.55-.05*k),r=((first?58:26)+k*70)*v.H/720;v.soft('#ffd27a',x,y,r*3.4,r*2.6,.42);v.soft('#fff1c4',x,y,r*.7,r*.7,.95);for(const d of [-1,1])v.soft('#ffe6a8',x+d*r*1.7,y,r*2,r*.13,.5)}
// Builders work on whatever else is going on.
function gang(v,s){for(let i=0;i<5;i++){const x=300+i*430,k=(v.T/34+i*.37)%1,up=k<.6?k/.6:1-(k-.6)/.4;people(v,x,598,.78,i,'#4d5668',0);v.line('#4d5668',4,x+5,570,x+16,560-up*16);v.line('#8a7a60',4,x+16,560-up*16,x+26,562-up*22);if(k>.96&&!v.calm)v.soft('#ffe0a0',x+27,592,9,6,.7)}
 // the frame of the next days, reaching out over the water
 for(let i=0;i<5;i++)beam(v,wood[2],9,1860+i*120,612,1860+i*120,900);beam(v,wood[2],10,1800,624,2460,624)}
// A whole country in white shoes.
function crowd(v,s,front){
 const n=front?5:26,run=front?5.2:3.4,span=v.r-v.l+300
 for(let i=0;i<n;i++){
  const u=v.hash(i*5+front*77)*span+v.T*(run+v.hash(i)*1.6),x=v.l-150+((u-v.l)%span+span)%span,y=Saga.floorAt(s,x);if(!front&&(y===null||y>640)||x>7480)continue
  if(front){v.g.globalAlpha=.9;runner(v,x,v.low+34+v.hash(i)*26,2.1,i,{col:'#131828',dark:'#131828',cheer:i%4===1});v.g.globalAlpha=1}
  else{v.g.globalAlpha=.8;runner(v,x,y-3,.82+v.hash(i+4)*.2,i,{cheer:i%4===0});v.g.globalAlpha=1}
 }
}
// They stopped where the wood ends, and do not know what to do with their hands.
function deckfolk(v,s,night){for(let i=0;i<34;i++){const x=-150+i*30+v.hash(i)*18;if(x<v.l-40||x>v.r+40)continue;const c=v.mix(COATS[i%8],night?'#1a2030':'#59636c',.55);people(v,x,599-(i%3)*2,.86+v.hash(i+2)*.18,i,c,0);v.line('#f4efe0',4,x-8,597,x-3,597);v.line('#f4efe0',4,x+4,597,x+9,597)}}
}
