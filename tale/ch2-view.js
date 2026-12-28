'use strict'
// Pictures of chapter 2.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#1b2226'
const wood=['#d9ab6c','#b98849','#8a6136','#563c28'],SIGNS=['UWAGA NA TEN ZNAK','NISKO','NAPRAWDĘ NISKO','OSTRZEGALIŚMY','TEN TEŻ','KONIEC ZNAKÓW','PRAWIE']
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#fff3c833',max(1,w*.25),...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff3c844',x,y,w,2.5)}
function wheel(v,x,y,r,a){v.disc(ink,x,y,r+3);v.disc(wood[2],x,y,r);v.disc('#6d8d8a',x,y,r*.74);v.disc(v.mix('#6d8d8a','#1b2226',.35),x,y,r*.72);for(let i=0;i<4;i++){const q=a+i*PI/4;v.line(wood[1],r*.15,x-cos(q)*r*.8,y-sin(q)*r*.8,x+cos(q)*r*.8,y+sin(q)*r*.8)}v.disc(wood[3],x,y,r*.24);v.disc('#c8452f',x,y,r*.12)}
// A long timber wagon. Every one is loaded with something else.
function cart(v,x,y,w,n,s,o={}){
 const a=(s.saga.road||0)/34+(o.spin||0),bob=(s.saga.pace||0)>1?sin(v.t/5+x)*.9:0;y+=bob
 for(let i=0;i<=w/210;i++){const c=x+60+i*(w-120)/max(1,floor(w/210));wheel(v,c,y+72,38,a+i)}
 box(v,wood[2],x,y+20,w,20);for(let i=0;i<w/52;i++)box(v,v.mix(wood[0],wood[1],v.hash(i+x)),x+i*52,y,min(50,w-i*52),18);for(let i=0;i<w/104;i++)v.disc(ink,x+18+i*104,y+30,3)
 for(const d of [6,w-10])beam(v,wood[1],7,x+d,y,x+d,y-34)
 v.poly('#c8452f',x+w-10,y-34,x+w-10,y-18,x+w-44-abs(sin(v.t/9+x))*12,y-27+sin(v.t/6)*4)
 beam(v,wood[3],7,x+w,y+30,x+w+130,y+30)
}
const cargo=[
 (v,x,w)=>{for(let i=0;i<9;i++)v.poly(v.mix('#e8c766','#c79a3e',v.hash(i)),x+40+i*70,600,x+20+i*70,556-v.hash(i)*20,x+70+i*70,540-v.hash(i+3)*24,x+130+i*70,560,x+128+i*70,600);for(let i=0;i<60;i++){const a=x+34+v.hash(i)*600;v.line('#f4dd92',1.5,a,596-v.hash(i+7)*40,a+16,588-v.hash(i+7)*44)}}
]
const things={
 crate(v,q){const x=q.x,y=q.y;box(v,wood[1],x-30,y-54,60,54);for(let i=1;i<4;i++)v.line(ink,1.5,x-28,y-54+i*13.5,x+28,y-54+i*13.5);beam(v,wood[2],5,x-26,y-4,x+26,y-50);v.label('?',x,y-18,26,'#fff3c8')},
 // The cab in front: two patient animals and somebody who knows the way.
 driver(v,q,s){const x=q.x+150,y=640,a=(s.saga.road||0)/18;for(const d of [70,0]){const X=x+d,c=d?'#5a4436':'#7a5a42';for(const [m,o] of [[-34,0],[-24,2.2],[30,1.1],[40,3.3]]){const k=sin(a+o)*min(1,(s.saga.pace||0)/2)*16;v.line(c,8,X+m,y+22,X+m+k,y+88)}v.g.fillStyle=c;v.g.beginPath();v.g.ellipse(X,y+8,56,26,0,0,7);v.g.fill();v.poly(c,X+34,y-4,X+68,y-52,X+86,y-46,X+58,y+20);v.g.beginPath();v.g.ellipse(X+88,y-46,22,10,.4,0,7);v.g.fill();v.poly('#3a2a22',X+62,y-56,X+36,y-10,X+44,y-6,X+72,y-46);v.line('#c8452f',3,X+20,y-16,X+90,y-42)}},
 cage(v,q){cabbages(v,q.x,q.y,1)},
 cagego(v,q,s){const y=q.y+52;v.line(ink,3,q.x-60,y-60,q.x-60,y-420);v.line(ink,3,q.x+60,y-60,q.x+60,y-420);cabbages(v,q.x,y,1)},
 upper(v,q,s){cart(v,q.x,q.y,q.w,3,s,{spin:q.n*2});const n=q.n;for(let i=0;i<4;i++)box(v,['#c8452f','#3f7f7a','#e0a83c'][n],q.x+60+i*88,q.y-40-(i%2)*8,76,40+(i%2)*8);v.label(['KRYSTYNA','HALINA','BOGNA'][n],q.x+q.w/2,q.y+15,17,'#fff3c8');for(let i=-1;i<5;i++)beam(v,wood[2],11,q.x+i*150-(v.t*3%150),q.y+116,q.x+i*150+150-(v.t*3%150),q.y+116)},
 pin(v,q){const k=.5+.5*sin(v.t/9);v.glow('#ff8a5a',q.x,q.y-14,60,.3+.3*k);v.line(ink,13,q.x,q.y-34,q.x,q.y+14);v.line('#e0432c',9,q.x,q.y-34,q.x,q.y+14);v.disc(ink,q.x,q.y-38,13);v.disc('#ff6a48',q.x,q.y-38,10);v.disc(ink,q.x,q.y-38,5)},
 ladder(v,q){for(const d of [-13,13])beam(v,'#a88758',6,q.x+d,q.y-10,q.x+d,q.y+q.len);for(let y=q.y;y<q.y+q.len;y+=24)beam(v,'#c4a372',4,q.x-13,y,q.x+13,y)},
 fire(v,q){World.fire?.(v.g,q.x,q.y,.4,1);v.glow('#ffb45e',q.x,q.y-40,330,.4);for(const d of [-1,1])beam(v,wood[3],8,q.x-22*d,q.y-3,q.x+20*d,q.y-14);v.disc('#3a3230',q.x-2,q.y-58,17);v.rect('#3a3230',q.x-19,q.y-62,34,14);beam(v,wood[3],4,q.x-34,q.y,q.x-2,q.y-92);beam(v,wood[3],4,q.x+30,q.y,q.x-2,q.y-92)},
 parked(v,q,s){cart(v,q.x-280,520,560,1,s);for(let i=0;i<5;i++)box(v,['#c8452f','#3f7f7a','#e0a83c','#d9ab6c','#6a8a5a'][i],q.x-160+i*50,470,46,50)},
 apple(v,q){v.disc(ink,q.x,q.y-8,9);v.disc('#d8412c',q.x,q.y-8,7.4);v.line('#5a7a3a',2,q.x,q.y-15,q.x+3,q.y-20);v.disc('#ffd0b0',q.x-3,q.y-10,2)},
 tiltlamp(v,q){const {g}=v;g.save();g.translate(q.x,q.y);g.rotate(q.ok?0:-.13);beam(v,wood[2],8,0,0,0,-150);v.glow('#ffcf7a',0,-164,150,.6);v.rect(ink,-14,-184,28,38);v.rect('#ffe3a0',-11,-180,22,30);v.poly('#c8452f',-19,-183,0,-200,19,-183);g.restore()},
 plankold(v,q){v.rect('#8b7c66',q.x-42,q.y-16,84,12);for(let i=0;i<8;i++)v.line('#fff3c8',1.5,q.x-34+i*9,q.y-13,q.x-32+i*9,q.y-7)},
 bowl(v,q){v.poly(ink,q.x-22,q.y-16,q.x+22,q.y-16,q.x+13,q.y,q.x-13,q.y);v.poly('#f7efe0',q.x-19,q.y-14,q.x+19,q.y-14,q.x+11,q.y-2,q.x-11,q.y-2);v.rect('#d8482c',q.x-18,q.y-16,36,4);steam(v,q.x,q.y-20)},
 // An inn that comes to its guests.
 inn(v,q,s){
  const x=q.x,y=600,b=(sin(v.t/40)+1),{g}=v
  for(const d of [-250,-90,90,250])wheel(v,x+d,y-26,28,0)
  box(v,wood[2],x-320,y-64,640,18);box(v,'#b8553c',x-300,y-270,600,206);for(let i=0;i<14;i++)v.rect(i%2?'#ffffff10':'#00000014',x-300+i*43,y-268,42,202)
  v.poly(ink,x-346,y-264,x-250,y-352,x+250,y-352,x+346,y-264);for(let j=0;j<4;j++)for(let i=0;i<18;i++)v.rect(v.mix('#3f7f7a','#2c5e5c',v.hash(i+j*20)),x-326+j*21+i*(652-j*42)/18,y-288-j*17,(652-j*42)/18-2,15)
  box(v,'#7d4a3a',x+130,y-410,40,64);for(let i=0;i<6&&!v.calm;i++){const k=(v.t/110+i/6)%1;v.soft('#fff7ea',x+150+sin(k*5)*20-k*50,y-416-k*150,16+k*44,13+k*32,.5*(1-k))}
  for(const d of [-210,-90,200]){box(v,'#5a3426',x+d-42,y-216,84,76);v.rect('#ffdf98',x+d-37,y-211,74,66);v.rect('#5a3426',x+d-2,y-211,4,66);v.glow('#ffd27a',x+d,y-178,120,.35)}
  // The door is also the score board.
  box(v,'#e0a83c',x+24,y-226,92,162);v.rect('#c98f2c',x+34,y-216,72,60);v.disc(ink,x+104,y-140,4);if(q.mark)v.label(q.mark+'/10',x+70,y-176,30,'#fff7ea')
  g.save();g.translate(x-20,y-366);g.rotate(sin(v.t/60)*.03);box(v,'#f3e3bc',-190,-52,380,50);v.label('POD ŁOPATKAMI',0,-14,36,'#7a2c1e');g.restore()
  for(const d of [-150,150])beam(v,wood[3],5,x-20+d,y-368,x-20+d,y-350)
  for(let i=0;i<9;i++){const a=x-320+i*80,c=y-262+sin(i*1.4)*3;v.disc('#c8452f',a,c+10,7);v.line(ink,1.5,a,c-2,a,c+4)}
 },
 // Tomato, by the look of it.
 soup(v,q,s){const k=min(1,(q.till-s.saga.time)/60),{g}=v;g.globalAlpha=max(0,k);g.fillStyle='#b8331e';g.beginPath();g.ellipse(q.x+q.w/2,q.y+4,q.w/2+8,9,0,0,7);g.fill();g.fillStyle='#ee6a3c';g.beginPath();g.ellipse(q.x+q.w/2-8,q.y+2,q.w/2-10,5,0,0,7);g.fill();for(let i=0;i<7;i++)v.disc(i%2?'#7faa4c':'#ffd9a0',q.x+24+i*46,q.y+2+(i%2)*2,3.5);steam(v,q.x+q.w*.3,q.y-6);steam(v,q.x+q.w*.7,q.y-6)},
 haz_sign(v,h,s){
  const y=h.y,k=h.age<h.warn,x=k?0:h.x
  if(k){const a=.5+.5*sin(v.t/3),X=v.r-90;v.glow('#ff6a3c',X,y+h.h/2,110,.35+.3*a);for(let i=0;i<3;i++){v.poly('#fff3c8',X+i*22-(v.t%22),y+h.h/2-18,X+i*22-(v.t%22),y+h.h/2+18,X-20+i*22-(v.t%22),y+h.h/2)}return}
  if(h.high){beam(v,wood[2],12,x,740,x,y+h.h);beam(v,wood[2],12,x+290,740,x+290,y+h.h);board(v,x-30,y,350,h.h,SIGNS[h.n])}
  else{beam(v,wood[2],12,x+20,740,x+20,y+h.h);board(v,x-40,y,150,h.h,SIGNS[h.n],1)}
 },
 haz_table(v,h){const {g}=v;g.save();g.translate(h.x,h.y+30);g.rotate(h.x/60);tableTop(v);g.restore();for(let i=1;i<4;i++)v.soft('#fff3d8',h.x-h.vx*i*4,h.y+34,30,20,.3/i)},
 haz_bowl(v,h){v.g.save();v.g.translate(h.x,h.y+30);v.g.rotate(h.x/40);things.bowl(v,{x:0,y:8});v.g.restore();for(let i=1;i<6;i++)v.disc('#e2552f',h.x-h.vx*i*2.5,h.y+30+i*i*.6,6-i*.8)}
}
function steam(v,x,y){if(v.calm)return;for(let i=0;i<3;i++){const k=(v.t/80+i/3+x*.01)%1;v.soft('#ffffff',x+sin(k*6+i)*7,y-k*46,8+k*13,9+k*11,.45*(1-k))}}
function tableTop(v){v.rect(ink,-46,-8,92,14);v.rect(wood[1],-44,-6,88,10);for(const d of [-34,34])beam(v,wood[2],6,d,6,d,36)}
function board(v,x,y,w,h,text,narrow){box(v,'#f6e6b8',x,y,w,h);v.rect('#c8452f',x+4,y+4,w-8,6);v.rect('#c8452f',x+4,y+h-10,w-8,6);const rows=narrow?text.split(' '):[text],size=min(30,narrow?26:32)
 rows.forEach((r,i)=>v.label(Lang.t(r),x+w/2,y+h/2+size*.36+(i-(rows.length-1)/2)*size*.95,rows.length>2?17:size,'#7a2c1e'))}
function cabbages(v,x,y){v.g.globalAlpha=1;v.rect('#00000022',x-66,y-96,132,96);for(let i=0;i<12;i++){const a=x-50+(i%5)*25+(i>4?10:0),b=y-14-floor(i/5)*20;v.disc('#4f7a3a',a,b,14);v.disc('#8fbf5a',a,b-1,11.5);v.line('#d8efa0',1.6,a-7,b+3,a,b-8,a+7,b+3)}for(let i=0;i<=6;i++)beam(v,wood[2],3,x-66+i*22,y,x-66+i*22,y-100);box(v,wood[1],x-72,y-106,144,9);box(v,wood[1],x-72,y-6,144,8);box(v,'#f6e6b8',x-40,y-128,80,20);v.label('I NAGRODA',x,y-112,15,'#7a2c1e')}

SagaView.add('ch2',{
 props:things,bare:false,
 holds:{
  table([x,y],k,f,p){const {g}=SagaView.tools();g.save();g.translate(p.x,p.y-p.h-26);tableTop(SagaView.tools());g.restore()},
  sack([x,y],k,f){const v=SagaView.tools();v.disc(ink,x-14*f,y-22*k,24*k);v.disc('#d8c190',x-14*f,y-22*k,21*k);v.poly('#c8ae78',x-20*f,y-40*k,x-6*f,y-40*k,x-10*f,y-52*k)},
  pot([x,y],k){const v=SagaView.tools();v.disc('#3a3230',x,y-8*k,22*k);v.rect('#3a3230',x-22*k,y-22*k,44*k,14*k);v.rect('#e2552f',x-19*k,y-23*k,38*k,5*k);steam(v,x,y-28*k)},
  soupbowl([x,y],k){things.bowl(SagaView.tools(),{x,y:y+4})}
 },
 sky:(s,b)=>({k:'wagons',night:b?.k==='postoj',x:(s.saga.road||0)*.5}),
 far(v,s,b){if(b?.k==='postoj')v.stars(9)},
 solid(v,q,s){
  if(Arenas.maps[s.map].id!=='ch2.a'||q.t)return Arenas.maps[s.map].id==='ch2.a'&&q.t===1?(rack(v,q),true):false
  cart(v,q.x,q.y,q.w,q.i,s);return true
 },
 behind(v,s,b){
  const id=Arenas.maps[s.map].id,road=s.saga.road||0
  if(id!=='ch2.a')return
  // The road below: planks that never end, posts that fly by.
  for(let i=floor((v.l+road)/420);i*420-road<v.r+200;i++){const x=i*420-road;beam(v,v.mix(wood[2],'#b9d8d4',.35),13,x,740,x,430);beam(v,v.mix(wood[2],'#b9d8d4',.35),8,x-40,440,x+40,440);if(i%3===0){v.poly('#d8452f',x,448,x,474,x-46-sin(v.t/7+i)*9,462)}v.line('#7a8a80aa',2,x,446,x+210,478+sin(v.t/20)*5,x+420,446)}
  v.rect(wood[3],v.l-20,712,v.r-v.l+40,200);for(let i=floor((v.l+road)/64);i*64-road<v.r+64;i++){const x=i*64-road;v.rect(v.mix(wood[0],wood[1],v.hash(i)),x,712,61,18);v.rect(v.mix(wood[1],wood[2],v.hash(i+9)),x,732,61,60)}
  if((s.saga.pace||0)>3&&!v.calm)for(let i=0;i<9;i++){const x=v.l+((v.hash(i)*2000-road*1.4)%(v.r-v.l)+(v.r-v.l))%(v.r-v.l);v.line('#ffffff66',2,x,650+i*7,x+70,650+i*7)}
  cargo[0](v,150,700);if(b?.k==='swit'||s.world.f.glasses){pierFoam(v,s,6995,818)}
 }
})
function rack(v,q){for(let i=0;i<=q.w/60;i++)beam(v,wood[2],7,q.x+4+i*(q.w-8)/floor(q.w/60),q.y+6,q.x+4+i*(q.w-8)/floor(q.w/60),598);const n=floor(q.x/100);for(let j=0;j<2;j++)for(let i=0;i<q.w/64;i++)box(v,[['#c8452f','#e0a83c','#d9ab6c'],['#3f7f7a','#8fb36a','#d9ab6c'],['#b98849','#d9ab6c','#c98f45']][n%3][(i+j)%3],q.x+6+i*62,q.y+16+j*56,min(58,q.w-12-i*62),52);box(v,wood[0],q.x-6,q.y,q.w+12,14)}
function pierFoam(v,s,x,y){v.rect('#ffffff00',0,0,1,1);if(s.world.f.glasses)for(let r=0;r<6;r++)for(let i=0;i<6;i++){const a=x-110-r*5+i*(220+r*10)/6;v.rect(v.mix('#a8a89c','#747c7c',v.hash(r*7+i)),a,y+r*26,(220+r*10)/6-3,23)}for(let i=0;i<24;i++){const k=v.hash(i+3);v.soft('#ffffff',x-150+(i%8)*42,y+(s.world.f.glasses?110:-6)+floor(i/8)*40+sin(v.t/26+i*1.7)*6,60+k*30,32+k*14,.72)}}
}
