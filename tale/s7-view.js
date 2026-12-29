'use strict'
// Pictures of side chapter 7.
{
const {sin,min,max,floor,PI}=Math,ink='#1a1520',wood=['#d2a06a','#9a6c46','#5e4032']
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#ffe0b033',x,y,w,2.5)}
const leg=(v,x,y,X,Y,w=5)=>{v.line(ink,w+3,x,y,X,Y);v.line(wood[1],w,x,y,X,Y)}
function chair(v,x,y,c=wood[0],k=1){leg(v,x-15*k,y,x-14*k,y-26*k);leg(v,x+15*k,y,x+14*k,y-26*k);leg(v,x-14*k,y-26*k,x-18*k,y-66*k);box(v,c,x-18*k,y-30*k,36*k,7*k);box(v,c,x-22*k,y-68*k,8*k,14*k)}
const steam=(v,x,y,n=3)=>{if(v.calm)return;for(let i=0;i<n;i++){const u=((v.t+i*31)%96)/96;v.g.globalAlpha=.3*(1-u);v.disc('#fff4e4',x+sin(u*6+i)*7,y-u*42,4+u*7);v.g.globalAlpha=1}}
const things={
 // A long white cloth, uneven at the hem, with somebody's knees under it.
 stol7(v,q,s){const l=q.x-q.w/2,r=q.x+q.w/2,k=s.saga.dusk||0,cloth=v.mix('#f6ecd6','#a898a8',k*.55),shade=v.mix('#d9c6a8','#6c6080',k*.6)
  for(let x=l+30;x<r;x+=(q.w-60)/5)leg(v,x,600,x,556,7)
  v.rect(ink,l-3,549,q.w+6,8);v.rect(cloth,l,550,q.w,9)
  for(let i=0,n=floor(q.w/36);i<n;i++){const x=l+i*36,h=15+v.hash(i)*9+(v.calm?0:sin(v.t/40+i*.7)*1.6);v.poly(i%2?cloth:shade,x,558,x+36.5,558,x+34,558+h,x+3,558+h*.9);v.rect('#d8432f',x+4,553+h*.8,28,2.2)}
  for(let i=0;i<9;i++){const x=l+60+i*120;v.disc(ink,x+22,548,9);v.disc('#fff8e8',x+22,547,7.5);if(i%3===0)v.disc('#c8643c',x+22,545,4);v.rect(ink,x-13,537,9,12);v.rect(['#5d8a8c','#e6b35a','#c25a44'][i%3],x-12,538,7,10)}
  for(let i=0;i<4;i++){const x=l+110+i*285;v.rect(ink,x-3,532,6,18);v.rect('#fff4d8',x-2,533,4,16);v.soft('#ffc46a',x,526,34+k*70,30+k*56,.3+k*.4);v.disc('#fff0c0',x,527+(v.calm?0:sin(v.t/7+i)),3)}},
 krzeslo7(v,q){chair(v,q.x,q.y,'#c8503c')},
 // Always laid.
 puste7(v,q){chair(v,q.x,q.y,wood[1]);if(q.on){v.soft('#ffb45e',q.x,q.y-44,120,110,.6);v.rect(ink,q.x-8,q.y-52,16,22);v.rect('#ffe08a',q.x-5,q.y-48,10,15)}else{v.rect(ink,q.x-8,q.y-52,16,22);v.rect('#4a4458',q.x-5,q.y-48,10,15)}},
 sol7(v,q){const {x,y}=q;v.poly(ink,x-11,y+1,x+11,y+1,x+8,y-23,x-8,y-23);v.poly('#f4f0e6',x-8,y-1,x+8,y-1,x+6,y-20,x-6,y-20);box(v,'#8a90a0',x-7,y-27,14,7);v.disc(ink,x-2,y-24,1.2);v.disc(ink,x+3,y-24,1.2)},
 garnek7(v,q){Props.pot(v,{x:q.x,y:q.y,on:0,s:.8});steam(v,q.x,q.y-34)},
 herbata7(v,q){const {x,y}=q;v.line(ink,7,x+15,y-14,x+27,y-25);v.line('#5d8a8c',4,x+15,y-14,x+27,y-25);v.disc(ink,x,y-14,17);v.disc('#5d8a8c',x,y-14,14.5);box(v,'#3f686c',x-8,y-31,16,4);v.disc(ink,x,y-34,3.4);steam(v,x+28,y-28,2)}
}
const wash=(v,k)=>{if(k<=0)return;v.g.globalAlpha=k*.62;v.rect('#1a1840',v.l-60,-900,v.r-v.l+120,2400);v.g.globalAlpha=1}
SagaView.add('s7',{
 props:things,bare:true,noedge:true,nobars:()=>true,still:(s,b)=>b?.k==='wieczor',
 holds:{krzeslo7([x,y],k){chair(SagaView.tools(),x,y+4*k,'#c8503c',.8*k)}},
 sky:s=>({k:'spur',night:(s.saga.dusk||0)>.62}),
 far(v,s){const k=s.saga.dusk||0;if(k>.7)v.stars(9,{sharp:true,k:(k-.7)/.3})},
 behind(v,s){
  const g=s.saga,k=g.dusk||0
  if(g.stone&&typeof Pier!=='undefined'){Pier.house(v,300,600,{lit:.3+k*.7,open:1});Pier.garden(v,1880,2040,600,{n:4});Pier.lamp(v,2160,600,{on:k>.5?1:0,beam:0})}
  else for(let i=0;i<6;i++){const x=120+i*400;leg(v,x,600,x,452,7);v.line(ink,3,x,458,x+400,458);for(let j=1;j<6;j++){const X=x+j*66;v.poly(['#c25a44','#e6b35a','#5d8a8c'][(i+j)%3],X-10,459,X+10,459,X,478)}v.soft('#ffc06a',x,450,60+k*60,60+k*60,.3+k*.4);v.disc('#fff0c4',x,450,4)}
 },
 front(v,s){wash(v,((s.saga.dusk||0)-.3)*.12)}
})
}
