'use strict'
// Pictures of chapter 9.
{
const {sin,cos,PI,min,max,abs,floor,hypot}=Math,ink='#1a1520',wood=['#d2a06a','#9a6c46','#5e4032','#2f2430'],ST=4290,END=4160
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#ffe0b033',max(1,w*.25),...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#ffe0b033',x,y,w,2.5)}
const COATS=['#8a4f45','#5f7a86','#b98a4a','#6d7c56','#7d6488','#a56a4c','#4f6a78','#94795a']
const id=s=>Arenas.maps[s.map].id.slice(-1),ease=k=>k*k*(3-2*k),cl=(x,a=0,b=1)=>min(b,max(a,x))
const lamp=(v,x,y,r=80,a=.6,c='#ffc06a')=>{v.soft(c,x,y,r,r,a);v.disc('#fff0c4',x,y,4)}
const smallTree=(v,x,y,k=0,season=1)=>{
 // Grows with the years, and so slowly that it has to be looked for.
 const h=46+k*120,{g}=v,sw=sin(v.t/50)*2*(1+k);v.g.fillStyle='#4a3a30';g.beginPath();g.ellipse(x,y+1,24+k*16,8,0,PI,0);g.fill()
 v.bow?0:0;v.line(ink,5+k*7,x,y,x-3,y-h*.5,x+sw,y-h);v.line('#7a5638',2.6+k*6,x,y,x-3,y-h*.5,x+sw,y-h)
 const n=6+floor(k*34);for(let i=0;i<n;i++){const u=.42+.6*v.hash(i+3),w=(6+k*52)*(1.15-u*.5),a=v.hash(i+17)*2-1,px=x+a*w+sw*u,py=y-h*u-v.hash(i+5)*(6+k*22);v.line('#6b4a30',1.4+k,x+sw*u*.7,y-h*u*.86,px,py);const c=season===3?'#eef4f8':season===2?['#d8923c','#c8643c'][i%2]:season===0?'#fff2f4':['#8fb85c','#73a04e'][i%2];v.disc(ink,px,py,5.4+k*5.6);v.disc(c,px,py,4.2+k*5.4)}
 if(season===1&&k>.4)for(let i=0;i<5;i++){const px=x+(i-2)*(8+k*18),py=y-h*(.55+.1*(i%3));v.disc(ink,px,py+4,5.4);v.disc('#e0c04a',px,py+4,4.2);v.disc('#e0c04a',px,py-1,2.6)}
}
const things={
 // The iron clamp of the last plank, tied with a red string.
 klamra9(v,q){const {x,y}=q,p=v.calm?0:abs(sin(v.t/16))*4;v.glow('#ff8a5a',x,y-22,70,.5);v.line(ink,11,x-26,y+2,x-26,y-22-p,x+26,y-22-p,x+26,y+2);v.line('#8a90a0',6,x-26,y+2,x-26,y-22-p,x+26,y-22-p,x+26,y+2);v.line('#d8452f',4,x-10,y-24-p,x,y-34-p,x+10,y-24-p);v.disc('#d8452f',x,y-34-p,4)},
 haz_garnek9(v,q){v.g.save();v.g.translate(q.x,q.y);v.g.rotate((v.T||0)/6);Props.pot(v,{x:0,y:16,on:0,s:.85});v.g.restore()},
 tree9(v,q){smallTree(v,q.x,q.y,0,1)}
}
const people=(v,x,y,k,i,col,up)=>{const b=v.calm?0:sin(v.T/9+i*2)*2;v.poly(col,x-9*k,y,x-7*k,y-38*k,x+7*k,y-38*k,x+9*k,y);v.disc(col,x,y-49*k-b,8.5*k);if(up)for(const d of [-1,1])v.line(col,4*k,x+d*5*k,y-34*k,x+d*13*k,y-52*k-b*2)}

// A country at work: planks off here, on over there.
function works(v,s,night){
 const e=s.saga.edge??END
 for(const d of [330,1050,1800])if(e-d>v.l-300&&e-d<v.r+300){const a=v.calm?0:sin(v.T/70+d);Props.crane(v,{x:e-d,y:598,h:250+d%70,w:170,a:a*.25,d:90+a*40,f:1});const x=e-d+177+sin(a*.25)*20,y=598-250-d%70+16+90+a*40+36;v.g.save();v.g.translate(x,y);v.g.rotate(a*.08);box(v,wood[0],-62,0,124,11);v.g.restore()}
 for(let i=0;i<18;i++){const x=e-160-i*130-v.hash(i)*60;if(x<v.l-60||x>v.r+60)continue;const go=(v.T*1.1+i*97)%260,c=v.mix(COATS[i%8],night?'#1c1830':'#5a3c4c',.55);people(v,x-go*.5,599,.86,i,c);if(i%2){box(v,'#8a6448',x-go*.5-42,599-44,84,7)}}
 // Lamps on poles; the last one is always being carried back.
 for(let i=0;i<26;i++){const x=i*340+80;if(x>e-60||x<v.l-90||x>v.r+90)continue;beam(v,wood[2],6,x,600,x,474);beam(v,wood[2],4,x,480,x+22,480);lamp(v,x+22,496,night?100:60,night?.6:.35)}
}
// Rough courses with moss on top; what the old bridge stood on, and what stands on it now.
function masonry(v,x,y,w,night){
 const l=max(x,v.l-60),r=min(x+w,v.r+60);if(l>=r)return
 v.rect(ink,x-3,y-2,w+6,330);for(let j=0;j<13;j++)for(let i=floor((l-x)/38);i<=(r-x)/38;i++){const a=x+i*38+(j%2)*17-8,h=v.hash(j*31+i*7+x),L=max(x,a+1),R=min(x+w,a+36);if(R-L<4)continue;v.rect(v.mix(night?'#6d6680':'#a08a86',night?'#2f2a48':'#54405a',.12+.75*h),L,y+3+j*23,R-L,20);v.rect('#ffffff16',L,y+3+j*23,R-L,2.4)}
 v.rect(night?'#4c5c3c':'#7f8a48',x-3,y-4,w+6,7);for(let i=floor((l-x)/11);i<(r-x)/11;i++){const h=v.hash(i+x);v.line(night?'#5c6d44':'#9aa454',2.4,x+i*11,y-1,x+i*11+2+sin(v.t/44+i)*2,y-7-h*8);if(h>.86)v.line(night?'#4c5c3c':'#7f8a48',4,x+i*11,y+2,x+i*11-1,y+14+h*16)}
}
const MASS=q=>q.t===0&&q.h>60
function stone(v,s,dark){
 if(typeof Pier==='undefined'||v.r<ST-200)return
 const night=id(s)==='b';Pier.garden(v,ST+250,ST+400,600,{n:4});Pier.lamp(v,ST+580,600,{on:1,beam:night&&!dark?1:0});Pier.house(v,ST+800,600,{lit:night?1:.6,open:1});Pier.bell(v,ST+140,600,{})
}
// Clear daylight, leaves, snow, and again.
function years(v,s,b){
 const n=b.t,k=cl(n/760),{g}=v,season=floor(n/65)%4;stone(v,s);smallTree(v,ST+430,600,ease(k)*.9,season)
 const f=(n/65)%1,fade=min(1,f*4,(1-f)*4)
 for(let i=0;i<70&&!v.calm;i++){const x=v.l+(v.r-v.l)*((v.hash(i)+n*.0011*(1+v.hash(i+9)))%1),y=60+((v.hash(i+31)+n*(season===3?.004:.006)*(1+v.hash(i)))%1)*560;g.globalAlpha=fade
  if(season===3)v.disc('#ffffff',x,y,2.4);else if(season===2)v.poly(i%2?'#d8803c':'#e0b04a',x,y,x+7,y-3+sin(n/6+i)*3,x+10,y+3);else if(season===0)v.disc('#ffd6de',x+sin(n/12+i)*9,y,2.6);g.globalAlpha=1}
 if(season===3){g.globalAlpha=fade;v.rect('#f4f8fc',ST,595,1100,8);g.globalAlpha=1}
}
// A lantern on the end of a scarf, going round.
function whirl(v,x,y,q,w,far){
 const R=(24+88*cl(q.v/.17))*w,a=q.a,lx=x+cos(a)*R,ly=y+sin(a)*R*.92+(1-cl(q.v/.06))*46*w,{g}=v
 if(q.v>.05&&!v.calm)for(let i=1;i<16;i++){const c=a-i*q.v*.95;v.soft('#ff7a4a',x+cos(c)*R,y+sin(c)*R*.92,(16-i*.6)*w,(16-i*.6)*w,.34*(1-i/16)*cl(q.v/.1))}
 if(!far){v.line(ink,8,x,y,(x+lx)/2-sin(a)*10*w,(y+ly)/2+cos(a)*10*w,lx,ly);v.line('#d8432f',5,x,y,(x+lx)/2-sin(a)*10*w,(y+ly)/2+cos(a)*10*w,lx,ly)}
 v.soft('#ff8a4a',lx,ly,90*w,90*w,.7);v.rect(ink,lx-9*w,ly-6*w,18*w,26*w);v.rect('#ffdc8a',lx-6*w,ly-2*w,12*w,17*w);v.rect('#a8321f',lx-10*w,ly-9*w,20*w,5*w);v.rect('#a8321f',lx-10*w,ly+16*w,20*w,5*w)
}
SagaView.add('ch9',{
 props:things,still:(s,b)=>b?.k==='latarnia'||b?.k==='lata',bare:true,noedge:true,clear:true,
 sky(s,b){World.sea(790);return {k:'spur',night:b?.k==='lata'?floor(b.t/65)%2===1:id(s)==='b'}},
 solid(v,q,s){if(!MASS(q))return false;masonry(v,q.x,q.y,q.w,id(s)==='b');return true},
 holds:{
  notes9([x,y],k,f){const v=SagaView.tools();v.rect(ink,x-15*k,y-13*k,30*k,21*k);v.rect('#f4ecd4',x-13*k,y-11*k,12.4*k,17*k);v.rect('#efe4c6',x+.6*k,y-11*k,12.4*k,17*k);v.line('#c8452f',1.6*k,x-10*k,y+2*k,x-5*k,y-5*k,x+3*k,y-6*k,x+9*k,y+2*k)},
  lom9([x,y],k,f){const v=SagaView.tools();v.line(ink,8*k,x-8*k*f,y+20*k,x+10*k*f,y-34*k,x+20*k*f,y-36*k);v.line('#8f98a8',4.6*k,x-8*k*f,y+20*k,x+10*k*f,y-34*k,x+20*k*f,y-36*k)}
 },
 far(v,s,b){
  if(b?.k==='latarnia')return void answer(v,s,b)
  if(id(s)==='b')v.stars(8,{sharp:true,k:1})
 },
 behind(v,s,b){
  if(b?.k==='latarnia'){v.g.fillStyle='#04060f90';v.g.fillRect(v.l-40,-900,v.r-v.l+80,3200);if(s.world.f.side!=='bridge'){stone(v,s,1);smallTree(v,ST+430,600,1,1)}else for(let i=0;i<4;i++){const x=1180-i*300;beam(v,wood[2],6,x,600,x,474);lamp(v,x,470,70,.45)}return}
  if(b?.k==='lata')return years(v,s,b)
  stone(v,s);works(v,s,id(s)==='b')
 },
 front(v,s,b){
  if(b?.k==='latarnia'){const p=s.players.find(o=>o.id===0),q=s.saga.lant;if(p&&q)whirl(v,p.x+p.f*5,p.y-p.h-34,q,1)}
  const e=s.saga.edge;if(e&&e<END&&!v.calm&&b?.k==='krawedz')for(let i=0;i<3;i++){const k=(v.t/60+i/3)%1;v.soft('#ffe0b0',e+20+i*22,620+k*60,8+k*8,5+k*5,.35*(1-k))}
 },
 screen(v,s,b){
  if(b?.k==='lata'){const f=(b.t/65)%1,a=v.calm?0:max(0,1-min(f,1-f)*9),{g,W,H}=v;if(a){g.globalAlpha=a*.55;v.rect('#1a1430',0,0,W,H);g.globalAlpha=1}}
  if(b?.k==='kladka'&&s.saga.wait9>0&&!s.saga.still){const {g,W,H}=v,k=s.saga.wait9;for(const d of [0,1]){const c=g.createLinearGradient(d?W:0,0,d?W-W*.3:W*.3,0);c.addColorStop(0,`rgba(8,6,16,${.6*k})`);c.addColorStop(1,'rgba(8,6,16,0)');g.fillStyle=c;g.fillRect(0,0,W,H)}}
 }
})
// The horizon at night. For a long while there is nothing on it.
function answer(v,s,b){
 const q=s.saga,a=q.ans,{W,H}=v,u=H/720,left=s.world.f.side!=='bridge',X=W*(left?.2:.8),Y=H*.47,lit=q.lit9||0
 v.g.fillStyle='#050816';v.g.fillRect(0,0,W,H);const m=v.g.createLinearGradient(0,0,0,H);m.addColorStop(0,'#070a1c');m.addColorStop(.5,'#141a38');m.addColorStop(.56,'#0b1024');m.addColorStop(1,'#050713');v.g.fillStyle=m;v.g.fillRect(0,0,W,H);for(let i=0;i<9;i++)v.soft('#8fa0d0',W*v.hash(i),H*(.56+.04*i),W*.12,2*u,.10)
 // Everybody else, one by one, along the whole edge of the world.
 const n=a?.who==='all'?24:a?.who==='olek'?16:11;for(let i=0;i<n;i++){const on=cl(lit*n*1.15-i);if(!on)continue;const d=(i%2?1:-1)*(floor(i/2)+1),x=X+d*W*.034+(v.hash(i)-.5)*10*u,y=Y+H*.012*abs(d)*.6+(v.hash(i+4)-.5)*9*u;if(x<-20||x>W+20)continue
  const r=(13+8*v.hash(i+8))*u*(v.calm?1:.85+.15*sin(v.t/26+i*2));v.soft('#ffc46a',x,y,r*2.4*on,r*2*on,.6*on);v.soft('#fff4d0',x,y,r*.5,r*.5,on)
  if(i%3===0&&lit>=.8){const t=v.t/11+i;v.soft('#ff8a5a',x+cos(t)*9*u,y+sin(t)*9*u,5*u,5*u,.8*(lit-.8)*5)}}
 if(!a||!a.k)return
 v.soft('#ff9a5a',X,Y,60*u*a.k,44*u*a.k,.35*a.k);whirl(v,X,Y,{a:-a.a,v:max(.02,a.v)},.46*u*a.k,1);v.soft('#fff0d0',X,Y,26*u*a.k,20*u*a.k,.35*a.k)
 v.soft('#ff8a4a',X,Y+52*u,16*u,56*u,.22*a.k)
}
}
