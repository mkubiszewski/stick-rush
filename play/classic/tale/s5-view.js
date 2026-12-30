'use strict'
// Pictures of side chapter 5: a street, and what hangs under it.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#17141c',cream='#f3e8cb',red='#c8452f',brass='#d8a94a',rope='#d0ad72',jade='#4f8f86'
const UP=330,LOW=620,DECK=374,HI=146,PERM=[4,2,6,0,5,1,3],board=i=>1500+i*130,INKS=['#e07a5a','#e6c25a','#8fc48a','#6fb4c4','#b79ad8','#e8a0b0','#e9dfc4']
const id=s=>Arenas.maps[s.map].id
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff6dc3a',x,y,w,2)}
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#fff2d02e',max(1,w*.25),...p)}
const cord=(v,...p)=>{v.line(ink,5,...p);v.line(rope,2.6,...p)}
const at=(v,x,y,a,f,k=1)=>{const {g}=v;g.save();g.translate(x,y);if(a)g.rotate(a);if(k!==1)g.scale(k,k);f();g.restore()}
const ring=(v,c,w,x,y,r)=>{for(const [k,z] of [[ink,w+3],[c,w]]){v.g.strokeStyle=k;v.g.lineWidth=z;v.g.beginPath();v.g.arc(x,y,r,0,PI*2);v.g.stroke()}}
const shared=(v,k,q)=>at(v,q.x,q.y,0,()=>Props[k]({...v,x:0},{...q,x:0,y:0},{}))
const since=(s,q)=>s.saga.time-(q.hit??-999)
const swing=(v,s,q,k=.22)=>{const n=since(s,q);return n<60?sin(n/4)*k*(1-n/60)*(v.calm?.3:1):v.calm?0:sin(v.t/40+q.x)*.02}
// ---- Seven things on seven ropes.
function boot(v){v.poly(ink,-13,-32,7,-32,8,-12,22,-6,22,4,-13,4);v.poly('#8a5434',-11,-30,5,-30,6,-11,20,-5,20,2,-11,2);v.line('#e9c890',2,-10,-24,5,-24);v.line(ink,2.5,-12,2,20,2)}
function bell(v){v.poly(ink,-15,4,-9,-26,9,-26,15,4);v.poly(brass,-12.5,2,-7.5,-24,7.5,-24,12.5,2);v.disc(ink,0,7,5);v.disc('#a87a2c',0,6,3.4);v.line('#fff0b8',2,-5,-20,-8,-3)}
function cage(v){const {g}=v;for(const [c,w] of [[ink,6],[brass,3]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-17,8);g.lineTo(-17,-12);g.quadraticCurveTo(0,-38,17,-12);g.lineTo(17,8);g.closePath();g.stroke()}for(const d of [-9,0,9])v.line(brass,2,d,-22+abs(d)*.6,d,8);v.poly('#f4f0e2',-3,2,6,-4,3,4);v.line(ink,2,-12,3,12,3)}
function brolly(v){at(v,0,-2,0,()=>{const {g}=v;v.line(ink,4,0,-26,0,14);g.beginPath();g.moveTo(-28,-4);g.quadraticCurveTo(0,-54,28,-4);g.quadraticCurveTo(18,-12,9,-4);g.quadraticCurveTo(0,-12,-9,-4);g.quadraticCurveTo(-18,-12,-28,-4);g.fillStyle='#5b88a8';g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke()})}
function kettle(v){const {g}=v;g.fillStyle=ink;g.beginPath();g.ellipse(0,-9,19,15,0,0,7);g.fill();v.poly(ink,14,-14,30,-23,32,-17,17,-2);v.poly('#d25a42',15,-12,28,-20,29,-18,16,-5);g.fillStyle='#d25a42';g.beginPath();g.ellipse(0,-9,16.6,12.6,0,0,7);g.fill();for(const [c,w] of [[ink,6],['#e8c890',3]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,-17,13,PI*1.05,PI*1.95);g.stroke()}v.disc('#ffd9b0aa',-7,-14,3)}
function cabbage(v){v.disc(ink,0,-9,18);v.disc('#86b058',0,-9,16);for(const d of [-1,0,1])v.line('#cfe69a',2,0,6,d*9,-20);v.line('#cfe69a',1.6,-12,-9,12,-13)}
function fish(v){at(v,0,-8,-PI/2,()=>{v.poly(ink,-34,-11,-16,-2,-16,2,-34,11);v.poly('#8fb8bc',-31,-8,-14,0,-31,8);const {g}=v;g.fillStyle=ink;g.beginPath();g.ellipse(2,0,21,11,0,0,7);g.fill();g.fillStyle='#a9cdd0';g.beginPath();g.ellipse(2,0,19,9,0,0,7);g.fill();v.disc(ink,14,-2,2.4);v.line('#5f8f98',1.6,8,-7,8,7)})}
const HANG=[boot,bell,cage,brolly,kettle,cabbage,fish]
// ---- The two halves. Straight one: numbers. Crooked one: things.
function half(v,n,x,y,w,h,done=-1){
 const {g}=v,u=h/100;v.rect('#00000050',x+3,y+4,w,h)
 if(n===1){v.poly('#f6eed6',x,y,x+w,y,x+w,y+h,x,y+h);for(let i=1;i<6;i++)v.line('#7f9db055',1,x,y+h*i/6,x+w,y+h*i/6);v.line('#39424c',1.6*u,x+w*.1,y+h*.7,x+w*.9,y+h*.7);for(let i=0;i<8;i++)v.line('#39424c',1.4*u,x+w*(.1+i*.8/7),y+h*.63,x+w*(.1+i*.8/7),y+h*.77)}
 else{v.poly('#e6d3a4',x,y,x+w-5*u,y+3*u,x+w,y+h*.4,x+w-7*u,y+h*.75,x+w-2*u,y+h,x,y+h);g.strokeStyle='#7a4a2c';g.lineWidth=2*u;g.beginPath();g.moveTo(x+w*.06,y+h*.86);g.bezierCurveTo(x+w*.4,y+h*.3,x+w*.5,y+h*1.2,x+w*.94,y+h*.7);g.stroke()}
}
function maps(v,s,b){
 const g=s.saga,{W,H}=v;if(!g.maps||b?.k!=='deski'||s.phase==='talk'||g.veil)return
 const u=max(.78,H/720),w=150*u,h=112*u,x=W-w*2-20*u,y=v.touch?14*u:20*u,o=g.ord||0,tick=(X,Y)=>{v.line('#c2402e',4*u,X-9*u,Y,X-2*u,Y+7*u);v.line('#c2402e',4*u,X-2*u,Y+7*u,X+12*u,Y-11*u)}
 half(v,1,x,y,w,h);half(v,2,x+w+1,y,w,h);for(let i=0;i<9;i++)v.line('#00000044',1.2,x+w,y+i*h/9,x+w,y+(i+.5)*h/9)
 ;['4','1','2'].forEach((t,i)=>{const X=x+w*(.2+i*.3),Y=y+h*.42;if(i===o){v.disc('#ffcf5a',X,Y-10*u,19*u)}v.label(t,X,Y,30*u,i<o?'#9aa0a4':'#2a323c','center',null);if(i<o)tick(X,Y-6*u)})
 ;[0,4,2].forEach((k,i)=>{const X=x+w+w*(.2+i*.3),Y=y+h*.44;if(i===o)v.disc('#ffcf5a',X,Y-11*u,19*u);at(v,X,Y,0,()=>HANG[k](v),.8*u);if(i<o)tick(X,Y-6*u)})
}
function dial(v,s,x,y,a,q){
 const {g}=v,ok=abs(Math.atan2(sin(a),cos(a)))<.62;v.disc(ink,x,y,39);v.disc(cream,x,y,35);g.fillStyle=ok?'#79c46a':'#cfe0a8';g.beginPath();g.moveTo(x,y);g.arc(x,y,33,-PI/2-.62,-PI/2+.62);g.fill();for(let i=0;i<12;i++)v.line('#39424c',i%3?1.6:3.4,x+sin(i*PI/6)*28,y-cos(i*PI/6)*28,x+sin(i*PI/6)*33,y-cos(i*PI/6)*33)
 const d=since(s,q)<16?sin(since(s,q))*.12:0;v.line(ink,8,x,y,x+sin(a+d)*29,y-cos(a+d)*29);v.line(red,4.4,x,y,x+sin(a+d)*28,y-cos(a+d)*28);v.disc(ink,x,y,6);v.disc(brass,x,y,4)
}
const seatAt=c=>[[3112,475-130*c],[3208,475+130*c]]
// Drawn after the deck, since they sit in it.
const over={
 klepka(v,q,s){const n=since(s,q),d=n<16?4*(1-n/16):0,x=q.x,c=INKS[q.n];v.rect(ink,x-46,UP-3+d,92,14);v.rect('#caa06a',x-44,UP-1+d,88,10);v.rect(c,x-44,UP-1+d,88,3);v.disc(ink,x,UP+25,14);v.disc(cream,x,UP+25,12);v.label(String(q.n+1),x,UP+33,22,ink,'center',null);v.disc(c,x,DECK,5)},
 skrzynka(v,q,s){
  const x=q.x,o=q.open||0,d=since(s,q)<14?sin(since(s,q)*1.6)*3:0;v.rect('#0d1016',x-54,UP-2,108,DECK-UP+6)
  at(v,x+d,0,0,()=>{box(v,'#7d4a34',-46,UP-22,92,DECK-UP+48);for(const e of [-34,26])v.rect(brass,e,UP-22,8,DECK-UP+48);if(o>.1)v.glow('#ffe6a0',0,UP-30,80*o,.6);at(v,-46,UP-22,-o*1.9,()=>{box(v,'#94593c',0,-13,92,13);v.disc(brass,46,-6,4)});at(v,-46,DECK+26,o*1.9,()=>box(v,'#94593c',0,0,92,11));if(!o)for(const y of [UP-2,DECK+10]){v.disc(brass,0,y,9);v.disc(ink,0,y-1.5,3);v.rect(ink,-1.6,y,3.2,6)}if(o>.4)box(v,'#c99a5c',-34,UP-24-24*o,68,7)})
 }
}
const things={
 // It stands on one floor and lights the other.
 latarnia5(v,q){
  const x=q.x,y=UP+290*(q.p||0),h=150;v.glow('#ffdf98',x,y-h,170,.5);v.glow('#ffcf7a',x,y-h,330,.22)
  cord(v,x-16,DECK-4,x-8,y-h+36);cord(v,x+16,DECK-4,x+8,y-h+36)
  beam(v,'#4a5360',8,x,y-4,x,y-h+26);box(v,'#3a424e',x-20,y-10,40,10);box(v,'#3a424e',x-13,y-20,26,10);v.poly(ink,x-19,y-h+28,x+19,y-h+28,x+15,y-h-18,x-15,y-h-18);v.poly('#fff0b4',x-15,y-h+25,x+15,y-h+25,x+12,y-h-15,x-12,y-h-15);v.poly('#3a424e',x-22,y-h-17,x,y-h-34,x+22,y-h-17);v.line('#3a424e',2.4,x,y-h-15,x,y-h+25);v.disc(brass,x,y-h-37,4)
  if(q.on){v.g.strokeStyle=ink;v.g.lineWidth=8;v.g.beginPath();v.g.arc(x,UP+34,13,-.4,PI*1.1);v.g.stroke();v.g.strokeStyle=brass;v.g.lineWidth=4.6;v.g.stroke();beam(v,brass,6,x-34,UP+30,x+34,UP+30)}
 },
 kolko(v,q,s){
  const x=q.x,y=q.y,n=since(s,q),d=n<30?sin(n/30*PI)*16:0,top=q.y===UP?y-186:DECK
  if(q.y===UP){beam(v,'#7a5638',7,x+32,y,x+32,top-6);beam(v,'#7a5638',7,x+36,top-4,x-8,top-4)}
  v.disc(ink,x,top+6,11);v.disc(brass,x,top+6,8.4);v.disc(ink,x,top+6,3);cord(v,x,top+14,x,y-108+d);ring(v,red,6,x,y-94+d,14);v.g.globalAlpha=.8;const up=q.y===UP;for(const e of [-1,1])v.line(cream,3,x+e*24-7,y-94+(up?-5:5),x+e*24,y-94+(up?5:-5),x+e*24+7,y-94+(up?-5:5));v.g.globalAlpha=1
 },
 szczebel(v,q){const x=q.x;v.rect('#0d1016',x-26,UP-1,52,46);box(v,'#8a6238',x-34,UP-5,8,12);box(v,'#8a6238',x+26,UP-5,8,12);for(const d of [-15,15])beam(v,'#b08048',5,x+d,LOW,x+d,UP-58);for(let y=UP-44;y<LOW-8;y+=24)beam(v,'#c99a5c',4,x-15,y,x+15,y)},
 kram5(v,q){
  const x=q.x,y=q.y;for(const d of [-66,66])beam(v,'#7a5638',6,x+d,y,x+d,DECK);box(v,'#8a5a34',x-74,y-46,148,46);for(let i=0;i<6;i++)v.rect(i%2?cream:jade,x-78+i*26,y-150,26,22);for(let i=0;i<6;i++)v.disc(i%2?cream:jade,x-65+i*26,y-128,13)
  box(v,'#e8d3a0',x-50,y-36,100,24);v.label(Lang.t('LINY · ŚWIATŁO'),x,y-18,17,'#4a2418','center',null);for(let i=0;i<3;i++){const X=x-40+i*38;ring(v,rope,5,X,y-60,11)}v.glow('#ff9a5a',x+46,y-92,70,.4);v.disc('#ffcf8a',x+46,y-92,7)
 },
 klepka(){},
 wisi(v,q,s){const x=q.x,y=LOW-HI,a=swing(v,s,q),n=since(s,q);const i=PERM.indexOf(q.n);if(q.n===3&&n<50&&!v.calm)for(let k=0;k<8;k++)v.line('#a8dcec',2,x-26+k*8,y+16+(n*5+k*17)%80,x-28+k*8,y+26+(n*5+k*17)%80)
  if(q.n===4&&n<80)for(let k=0;k<3;k++)v.soft('#ffffff',x+30+k*9,y-26-n*.4-k*9,12,9,.5*(1-n/80))
  at(v,x,DECK+44,a,()=>{const drop=[0,4,5,2,1,6].includes(q.n)&&n<44?sin(min(1,n/12)*PI/2)*(n>28?(44-n)/16:1)*62:0,Y=y-DECK-44;v.line(ink,5,0,0,0,Y-24+drop);v.line(INKS[i],2.8,0,0,0,Y-24+drop);at(v,0,Y+drop,0,()=>HANG[q.n](v),1.12)})
 },
 skrzynka(){},
 // One rope, two boards, no engine.
 siodla(v,q){
  const x=q.x,top=176,c=q.c??1,ss=seatAt(c),{g}=v
  for(const d of [-1,1])beam(v,'#7a5638',10,x+d*132,UP+6,x+d*66,top+4);beam(v,'#8a6238',10,x-92,top,x+92,top)
  for(const [X,Y] of ss){cord(v,X,top+8,X,Y-82);cord(v,X,Y-82,X-26,Y);cord(v,X,Y-82,X+26,Y);box(v,'#c99a5c',X-33,Y,66,8);for(const d of [-26,26])v.disc(ink,X+d,Y+4,3);if(q.lit){v.glow('#ffcf7a',X,Y+30,120,.65);v.line(ink,2.4,X,Y+8,X,Y+18);v.rect(red,X-8,Y+17,16,4);v.rect('#fff0b4',X-7,Y+21,14,17);v.rect(red,X-8,Y+38,16,4)}}
  for(const [X] of ss){v.disc(ink,X,top+6,17);v.disc(brass,X,top+6,14);for(let i=0;i<4;i++){const a=c*3+i*PI/2;v.line(ink,2.6,X,top+6,X+cos(a)*12,top+6+sin(a)*12)}}
  g.lineCap='round';v.line(ink,5,ss[0][0],top-10,ss[1][0],top-10);v.line(rope,2.6,ss[0][0],top-10,ss[1][0],top-10)
 },
 ramka(v,q){
  const x=q.x,y=q.y,w=70,h=52,a=q.n===1?.13:0;beam(v,'#7a5638',6,x,y,x,y-150);beam(v,'#7a5638',5,x-30,y-150,x+30,y-150)
  if(a){cord(v,x-20,y-150,x-32,y-122);cord(v,x+20,y-150,x+34,y-112)}
  at(v,x,y-(a?88:102),a,()=>{box(v,'#8a5a34',-w/2-7,-h/2-7,w+14,h+14);half(v,q.n,-w/2,-h/2,w,h);if(q.n===2)[0,4,2].forEach((k,i)=>at(v,-20+i*20,2,0,()=>HANG[k](v),.42));else ['4','1','2'].forEach((t,i)=>v.label(t,-20+i*20,3,16,'#2a323c','center',null))})
  v.glow('#ffcf7a',x,y-160,90,.4);v.disc('#ffe6a0',x,y-156,5)
 }
}
const paper=n=>([x,y],k,f)=>{const v=SagaView.tools();half(v,n,x-4*k+(f<0?-18*k:0),y-26*k,26*k,28*k)}
SagaView.add('s5',{
 bare:true,props:things,
 holds:{
  pol1:paper(1),pol2:paper(2),
  klucz([x,y],k,f){const v=SagaView.tools();v.line(ink,7*k,x,y,x+24*k*f,y-8*k);v.line(brass,4*k,x,y,x+24*k*f,y-8*k);ring(v,brass,3*k,x-5*k*f,y+2*k,5*k);v.line(ink,5*k,x+20*k*f,y-7*k,x+22*k*f,y);v.line(brass,3*k,x+20*k*f,y-7*k,x+22*k*f,y)},
  deska5([x,y],k){const v=SagaView.tools();for(const d of [0,-9]){box(v,'#c99a5c',x-30*k,y-6*k+d,60*k,7*k);for(const e of [-23,23])v.disc(ink,x+e*k,y-2.5*k+d,2.4*k)}}
 },
 sky:s=>({k:'lean',night:id(s)==='s5.n'}),
 far(v,s){if(id(s)==='s5.n')v.stars(8,{sharp:1})},
 // The upper street without its usual trestles: something hangs there.
 solid(v,q,s){
  if(q.y!==UP)return false
  const w=World.look()?.wood||['#b58a55','#8a6238','#4a3628'],x=q.x,r=x+q.w;v.rect(ink,x-2,UP-2,q.w+4,48);v.rect(w[1],x,UP,q.w,42);v.rect(w[0],x,UP,q.w,9);v.rect('#fff2cc55',x,UP,q.w,2);v.rect(w[2],x,UP+32,q.w,10)
  for(let X=max(x,floor((v.l-60)/62)*62);X<min(r,v.r+60);X+=62){v.line('#00000055',2,X,UP+1,X,UP+9);v.line('#00000040',2,X+v.hash(X)*30,UP+11,X+v.hash(X)*30,UP+31);v.disc('#00000066',X+31,UP+37,2.4)}
  for(const o of s.saga.props)if(o.x>x&&o.x<r)over[o.k]?.(v,o,s)
  return true
 },
 behind(v,s,b){
  const g=v.g,l=v.l-80,r=v.r+80,busy=s.saga.props.filter(q=>!['klepka','wisi','szczebel'].includes(q.k)).map(q=>[q.x,150]),night=id(s)==='s5.n'
  World.behind(g,l,r,()=>UP,(x,w)=>busy.some(([q,a])=>abs(q-x)<a+w*.5))
  // The other side of the street: cellar light, planks, cross-beams, washing nobody admits to.
  const k=g.createLinearGradient(0,DECK-10,0,LOW);k.addColorStop(0,night?'#0a1420':'#142a30');k.addColorStop(1,night?'#16283a':'#34585a');g.fillStyle=k;g.fillRect(l,DECK-12,r-l,LOW-DECK+14)
  for(let x=floor(l/70)*70;x<r;x+=70){const h=v.hash(x*.013);v.rect(h>.5?'#ffffff08':'#00000014',x,DECK,34+h*24,LOW-DECK)}
  for(let x=floor(l/330)*330;x<r;x+=330){beam(v,'#4a4238',11,x,DECK,x,LOW);beam(v,'#4a4238',7,x,DECK+58,x+58,DECK);beam(v,'#4a4238',7,x,DECK+58,x-58,DECK);beam(v,'#4a4238',14,x,LOW+20,x,LOW+400);if(s.saga.props.every(q=>abs(q.x-x-165)>120)){v.glow('#ff9a5a',x+165,DECK+44,90,.42);v.line(ink,2.4,x+165,DECK,x+165,DECK+26);v.rect('#7a2a22',x+156,DECK+26,18,4);v.rect('#ffd79a',x+158,DECK+30,14,16);v.rect('#7a2a22',x+156,DECK+46,18,4)}}
  // Which board pulls what. Nobody has ever sorted these out, but a patient eye can.
  if(s.saga.props.some(q=>q.k==='klepka'))for(let i=0;i<7;i++){const a=board(i),c=board(PERM[i]),q=s.saga.props.find(q=>q.k==='wisi'&&q.n===PERM[i]),n=q?since(s,q):99,lit=n<40,path=()=>{g.beginPath();g.moveTo(a,DECK);g.bezierCurveTo(a,DECK+36,c,DECK+8,c,DECK+46);g.stroke()};g.lineCap='round';g.strokeStyle=ink;g.lineWidth=lit?9:6;path();g.strokeStyle=INKS[i];g.lineWidth=lit?5.4:3;path()}
 },
 front(v,s,b){
  const g=s.saga;if(g.dial&&b?.k==='klucze'){const q=g.props.find(q=>q.k==='skrzynka');const x=q.x-170;cord(v,x,UP-90,x+90,UP-60,q.x-46,UP-14);cord(v,x,DECK+108,x+90,DECK+60,q.x-46,DECK+18);dial(v,s,x,UP-92,b.a,q);dial(v,s,x,DECK+108,b.c,q)}
 },
 screen(v,s,b){maps(v,s,b)}
})
}
