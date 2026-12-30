'use strict'
// Pictures of side chapter 3: one inn from the inside, five times different, and its ceiling.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#1a1216',cream='#f7ead0',red='#c8452f',brass='#d8a24a',chalk='#f4f0e2'
const wood=['#c98d55','#a56a3e','#7a4a30','#47291f'],MENU=['zupa','rece','tyci','sufit','para']
const NAMES={zupa:'POMIDOROWA',rece:'BEZ RĄK',tyci:'DZIECIĘCA',sufit:'DO GÓRY DNEM',para:'NA SZNURKU'}
const TOP={zupa:13,rece:14,tyci:18,sufit:24,para:40}
const DX=i=>720+i*170,ROPE=404
const id=s=>Arenas.maps[s.map].id
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff3c833',x,y,w,2.5)}
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#fff3c833',max(1,w*.25),...p)}
const oval=(v,c,x,y,a,b,r=0)=>{v.g.fillStyle=c;v.g.beginPath();v.g.ellipse(x,y,a,b,r,0,7);v.g.fill()}
const shared=(v,k,q)=>{v.g.save();Props[k](v,q);v.g.restore()}
const steam=(v,x,y,k=1)=>{if(v.calm)return;for(let i=0;i<3;i++){const u=(v.t/80+i/3+x*.01)%1;v.soft('#ffffff',x+sin(u*6+i)*8*k,y-u*50*k,(8+u*14)*k,(9+u*11)*k,.4*(1-u))}}
const opened=(s,k)=>k==='sufit'?s.world.done.includes('ch4'):k==='para'?s.world.done.includes('ch6'):true
const wave=(v,n)=>v.calm?0:sin(v.t/n)

// ---- The room: boards, windows cut out of them, rafters, bunting made of napkins.
function room(v,s,l,r,wins,o={}){
 const {g}=v,a=max(l,v.l-20),b=min(r,v.r+20),top=-240
 g.save();g.beginPath();g.rect(a,top,b-a,600-top);for(const x of wins)g.roundRect(x-58,296,116,122,14);g.clip('evenodd')
 v.rect('#7d4630',a,top,b-a,600-top)
 for(let i=floor(a/48);i*48<b;i++){v.rect(v.mix('#935539','#6f3c2c',v.hash(i+3)),i*48+1,top,46,600-top);v.rect('#ffdca822',i*48+1,top,2,600-top);if(v.hash(i)>.6)v.disc('#3a201a',i*48+12+v.hash(i+5)*20,470+v.hash(i+8)*60,3)}
 v.rect('#5a2f26',a,500,b-a,100);for(let i=floor(a/48);i*48<b;i++)v.rect(v.mix('#6d3a2c','#532a24',v.hash(i+13)),i*48+2,508,44,92);box(v,wood[1],a,494,b-a,9)
 const q=g.createLinearGradient(0,40,0,600);q.addColorStop(0,'#1a0c14d0');q.addColorStop(.42,'#1a0c1430');q.addColorStop(1,'#1a0c1400');g.fillStyle=q;g.fillRect(a,top,b-a,600-top);g.restore()
 for(const x of wins){
  g.strokeStyle=ink;g.lineWidth=11;g.beginPath();g.roundRect(x-58,296,116,122,14);g.stroke();g.strokeStyle=wood[0];g.lineWidth=6;g.stroke();beam(v,wood[0],4,x,300,x,414);beam(v,wood[0],4,x-54,356,x+54,356)
  for(const d of [-1,1]){const w=wave(v,40+d)*3;v.poly('#a83a2c',x+d*62,288,x+d*26,288,x+d*(34+w),340,x+d*(50+w),392,x+d*66,392)}box(v,wood[2],x-70,280,140,8);box(v,wood[1],x-66,416,132,9);if(!o.plain)shared(v,'pear',{x:x-34,y:416,s:.5})
 }
 // Rafters. In the dining room a sheet hangs in front of the ceiling.
 if(!o.sky){v.rect('#2a1518',a,top,b-a,top*-1+92);for(let i=floor(a/230);i*230<b;i++){beam(v,wood[2],16,i*230+30,70,i*230+30,-120);beam(v,wood[2],9,i*230+30,150,i*230+92,92);beam(v,wood[2],9,i*230+30,150,i*230-32,92)}box(v,wood[2],a,84,b-a,22)}
}
const lampion=(v,x,y,on=1,lean=0)=>{const w=wave(v,47+x%7)*5+lean*70;v.line(ink,3,x,y-200,x+w,y);if(on)v.glow('#ffbe6a',x+w,y+16,150,.55*on);v.poly(ink,x+w-24,y+12,x+w-13,y-6,x+w+13,y-6,x+w+24,y+12);v.poly(red,x+w-20,y+10,x+w-11,y-4,x+w+11,y-4,x+w+20,y+10);v.rect(on>.3?'#ffe9b0':'#6a5a50',x+w-10,y+12,20,12)}
const floorboards=(v,l,r,y=600)=>{const a=max(l,v.l-60),b=min(r,v.r+60);v.rect(ink,a,y-2,b-a,300);for(let i=floor(a/92);i*92<b;i++){const x=max(a,i*92);v.rect(v.mix(wood[0],wood[1],v.hash(i)),x+1,y,min(90,b-x),20);v.rect('#ffefc055',x+1,y,min(90,b-x),2.4);v.rect(v.mix(wood[2],wood[3],v.hash(i+4)),x+1,y+22,min(90,b-x),40)}v.rect('#2a1518',a,y+63,b-a,300)}
const table=(v,x,y,w,cloth)=>{for(const d of [-1,1])beam(v,wood[2],8,x+d*(w/2-14),600,x+d*(w/2-20),y+8);box(v,wood[0],x-w/2,y,w,12);if(cloth)for(let i=0;i<w/18;i++)v.poly(i%2?cream:red,x-w/2+i*18,y+1,x-w/2+min(w,i*18+18),y+1,x-w/2+min(w,i*18+18),y+18,x-w/2+min(w,i*18+9),y+26,x-w/2+i*18,y+18)}

// ---- The board with everything on it
const chalkBox=(v,x,y,w,h)=>{box(v,wood[1],x-8,y-8,w+16,h+16);v.rect('#22302c',x,y,w,h);for(let i=0;i<8;i++)v.soft('#ffffff',x+v.hash(i)*w,y+v.hash(i+4)*h,60,16,.045)}
function menuBoard(v,s,b){
 const x=632,y=246,w=856,h=196,f=s.world.f;chalkBox(v,x,y,w,h)
 for(const d of [80,w-80])v.line(ink,4,x+d,y-8,x+d,90)
 MENU.forEach((k,i)=>{
  const X=DX(i),on=opened(s,k),n=f['s3.'+k],hot=b.next===k&&!b.fin
  if(i)for(let j=0;j<9;j++)v.line('#f4f0e255',2,X-85,y+12+j*20,X-85+(j%2),y+24+j*20)
  if(!on){v.soft(chalk,X,y+90,56,22,.13);v.soft(chalk,X+14,y+70,40,14,.1);v.label('JUTRO',X,y+100,22,'#f4f0e288','center',null);return}
  const t=Lang.t(NAMES[k]).split(' '),two=t.length>1&&Lang.t(NAMES[k]).length>9,rows=two?[t.slice(0,-1).join(' '),t.at(-1)]:[t.join(' ')]
  rows.forEach((r,j)=>v.label(r,X,y+(two?28:38)+j*22,r.length>9?18:21,hot?'#ffd98a':chalk,'center',null))
  picture(v,k,X,y+92)
  if(n===undefined){v.label('?',X,y+168,30,'#ffd98a','center',null);return}
  const m=max(1,min(9,Math.round(n/TOP[k]*9))),fresh=b.gk===k&&b.chalk&&b.t-b.chalk<40
  v.label(m+'/10',X,y+152,fresh?38:32,'#ffd98a','center',null);v.label('IGA '+n+'  OLEK '+(n?n-1:0),X,y+178,14,'#f4f0e2bb','center',null)
 })
}
// Five rules in chalk, for whoever does not read.
function picture(v,k,x,y){
 const L=(...p)=>v.line(chalk,2.6,...p),man=(x,y,z,f=1)=>{const {g}=v;g.save();g.translate(x,y);g.scale(z*f,z);g.strokeStyle=chalk;g.lineWidth=2.6;g.beginPath();g.arc(0,-24,5,0,7);g.stroke();L(0,-19,0,-8,-6,2);L(0,-8,6,2);g.restore()}
 if(k==='zupa'){man(x-4,y,1.1);L(x-12,y-16,x+8,y-20);for(let j=0;j<2;j++)for(let i=0;i<5;i++)L(x-34+i*14,y+7+j*7,x-27+i*14,y+3+j*7,x-20+i*14,y+7+j*7);L(x+24,y-20,x+40,y-20,x+34,y-26);L(x+40,y-20,x+34,y-14)}
 if(k==='rece'){man(x,y+10,1.1);L(x-16,y-26,x+16,y-26);L(x-10,y-28,x-6,y-36,x+6,y-36,x+10,y-28);v.line(red,3.4,x+22,y-6,x+38,y+8);v.line(red,3.4,x+38,y-6,x+22,y+8)}
 if(k==='tyci'){man(x-26,y+10,.55);man(x-12,y+10,.55);L(x+2,y+8,x+14,y+14,x+30,y+12,x+34,y+4,x+2,y+8);L(x+34,y+4,x+46,y-32)}
 if(k==='sufit'){L(x-34,y-30,x+34,y-30);v.g.save();v.g.translate(x,y-28);v.g.scale(1,-1);man(0,0,1.1);v.g.restore();L(x+24,y+8,x+24,y-12,x+19,y-6);L(x+24,y-12,x+29,y-6)}
 if(k==='para'){man(x-30,y+8,1);man(x+30,y+8,1.3);v.line(red,3,x-26,y-8,x+24,y-10);man(x,y+8,.8)}
}
// Counter with bells and covers.
function counter(v,s,b){
 box(v,wood[2],624,548,872,52);for(let i=0;i<18;i++)v.rect(i%2?'#8a5636':'#7a4a30',628+i*48.3,556,46,42);box(v,wood[0],614,538,892,12)
 MENU.forEach((k,i)=>{const X=DX(i),on=opened(s,k),up=b.ring===k?14:0
  if(on){oval(v,ink,X-22,537,30,6);oval(v,cream,X-22,535,28,4.6);v.g.fillStyle=ink;v.g.beginPath();v.g.arc(X-22,533-up,25,PI,0);v.g.fill();v.g.fillStyle='#c4ccd0';v.g.beginPath();v.g.arc(X-22,533-up,22.5,PI,0);v.g.fill();v.line('#ffffffaa',3,X-36,522-up,X-30,514-up);v.disc(ink,X-22,508-up,5);v.disc(brass,X-22,508-up,3.2);if(up)steam(v,X-22,520)}
  const z=b.next===k&&!b.fin?.35+.25*wave(v,11):0;if(z)v.glow('#ffd98a',X+26,528,46,z+.2)
  v.g.fillStyle=ink;v.g.beginPath();v.g.arc(X+26,538,13,PI,0);v.g.fill();v.g.fillStyle=on?brass:'#6a5a50';v.g.beginPath();v.g.arc(X+26,537,10.5,PI,0);v.g.fill();v.disc(ink,X+26,525,3.4)
 })
}
// The sheet under the ceiling. Only from below, only lying.
function sheet(v,s,a,b){
 const {g}=v,w=wave(v,60)*4;g.fillStyle='#d9c6a0';g.beginPath();g.moveTo(a,96);for(let i=0;i<=8;i++){const x=a+(b-a)*i/8;g.quadraticCurveTo(x-(b-a)/16,178+w+(i%2)*10,x,118)}g.lineTo(b,96);g.fill();g.strokeStyle='#8a744f';g.lineWidth=2;for(let i=0;i<=8;i++){const x=a+(b-a)*i/8;g.beginPath();g.moveTo(x,100);g.quadraticCurveTo(x-16,128,x-40,144);g.stroke()}
 for(const x of [860,1290]){box(v,'#f3e3bc',x-104,168+w,208,42);v.label('SUFIT',x,187+w,18,'#7a2c1e','center',null);v.label('TYLKO DLA LEŻĄCYCH',x,204+w,13,'#7a2c1e','center',null);for(const d of [-90,90])v.line(ink,2,x+d,168+w,x+d,140)}
}
// Everybody who ever lay here, in chalk and soup.
const GUESTS=[['DYSZEL',.13,.2,'kompot'],['KRYSTYNA',.36,.09,'spoon'],['HENRYK II',.7,.12,'bowl'],['HALINA. ODDAŁA OGÓRKOWĄ',.875,.27,'fish'],['BOGNA',.09,.47,'cabbage'],['DWAJ Z WTORKU',.875,.51,'two'],['PAN OD LATARNI',.14,.75,'lamp'],['MAŁA ZOSIA (WYGRAŁA)',.36,.86,'star'],['TEŚCIOWA',.63,.88,'spoon'],['KTOŚ, KTO WSZEDŁ PRZEZ POMYŁKĘ',.86,.79,'door']]
function ceiling(v,s,k,b){
 const {g,W,H}=v,u=min(W/1280,H/720),f=s.world.f,X=q=>W*q,Y=q=>H*q;g.save();g.globalAlpha=k
 g.fillStyle='#4a2a22';g.fillRect(0,0,W,H);for(let i=0;i<14;i++){g.fillStyle=v.mix('#8a5238','#6b3c2c',v.hash(i+2));g.fillRect(0,H*i/14+1,W,H/14-2);g.fillStyle='#ffdca818';g.fillRect(0,H*i/14+1,W,2)}
 for(const x of [.24,.76]){g.fillStyle=ink;g.fillRect(X(x)-19*u,0,38*u,H);g.fillStyle='#5c3426';g.fillRect(X(x)-16*u,0,32*u,H);g.fillStyle='#ffdca822';g.fillRect(X(x)-16*u,0,4*u,H)}
 v.soft('#ffcf86',W*.5,H*.52,W*.5,H*.62,.42)
 const col=['#f4f0e2','#ffc07a','#f0a58a','#cfe0a4','#f7dc8e'],z=1.55*u
 // The nameless ones, from the times when chalk was dear.
 for(let i=0;i<72;i++){const x=v.hash(i+31),y=v.hash(i+77);if(abs(x-.44)<.11&&abs(y-.34)<.15||abs(x-.655)<.1&&abs(y-.35)<.1)continue;g.save();g.globalAlpha=k*.3;g.translate(X(x),Y(y));g.rotate((v.hash(i+5)-.5)*.5);lying(v,0,0,.62*u,col[i%5]);g.restore()}
 GUESTS.forEach(([n,x,y,d],i)=>{
  if(d==='two'&&!opened(s,'para')||d==='lamp'&&!opened(s,'sufit'))return
  const c=col[i%5];g.save();g.translate(X(x),Y(y));g.rotate((v.hash(i+1)-.5)*.16);lying(v,0,0,z*(n.includes('MAŁA')?.7:1),c);if(d==='two')lying(v,10*u,-26*u,z,c)
  const rows=split(Lang.t(n),17),m=max(13,19*u);rows.forEach((r,j)=>v.label(r,0,48*u+j*m*1.05,m,c,'center',null));doodle(v,d,58*z,-8*z,z,c);v.label([4,6,5,3,7,8,5,9,7,2][i]+'/10',-64*z,5*z,max(12,18*u),c,'center',null);g.restore()
 })
 // Yours, and the one that is still empty.
 const mx=X(.655),my=Y(.35);if(f['s3.znak']){const k=b.drawn?min(1,(b.t-b.drawn)/50):1;g.globalAlpha=k*(s.saga.up||1);g.save();g.translate(mx,my);g.rotate(-.05);lying(v,0,0,z*1.1,'#ffffff');v.line(red,5*z,-24*z,-3*z,-40*z,4*z+wave(v,30)*2,-62*z,-4*z);v.label('IGA',0,54*u,max(17,25*u),'#ffffff','center',null);doodle(v,['scarf','cabbage','plate'][f['s3.znak']-1],62*z,-8*z,z*1.2,'#ffffff');g.restore();g.globalAlpha=k}
 else if(b.q>=5){g.globalAlpha=.5+.4*wave(v,14);g.setLineDash([8*u,8*u]);g.strokeStyle='#fff';g.lineWidth=2.5*u;g.beginPath();g.ellipse(mx,my,80*u,36*u,0,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=k}
 g.globalAlpha=k*(b.q===undefined||b.q>=7?.85+.15*wave(v,20):.6);g.strokeStyle='#f7dc8e';g.lineWidth=3*u;g.setLineDash([14*u,12*u]);g.beginPath();g.ellipse(X(.44),Y(.34),104*u,70*u,0,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=k*.5;for(const d of [-1,1]){g.beginPath();g.moveTo(X(.44)+d*20*u,Y(.34)-22*u);g.quadraticCurveTo(X(.44)+d*52*u,Y(.34)-26*u,X(.44)+d*46*u,Y(.34)-56*u);g.stroke()}
 g.globalAlpha=k;const q=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);q.addColorStop(0,'#1a0c1400');q.addColorStop(1,'#1a0c14c0');g.fillStyle=q;g.fillRect(0,0,W,H)
 // One drop, now and then. It is why the mark is a nine.
 const n=(v.T%190)/190;if(!v.calm){const x=X(.27),y=Y(.62);v.soft('#d8482c',x,y,30*u,16*u,.5);if(n>.6){const r=(n-.6)*2.5;g.globalAlpha=k*(1-r);v.disc('#ee6a3c',x,y,(3+r*60)*u)}else v.disc('#ee6a3c',x,y,(2+n*5)*u)}
 g.restore()
}
const split=(t,n)=>{const out=[''];for(const w of t.split(' '))if((out.at(-1)+' '+w).trim().length>n&&out.at(-1))out.push(w);else out[out.length-1]=(out.at(-1)+' '+w).trim();return out}
const lying=(v,x,y,z,c)=>{const {g}=v;g.strokeStyle=c;g.lineWidth=3.2*z;g.beginPath();g.arc(x-34*z,y,8*z,0,7);g.stroke();v.line(c,3.4*z,x-26*z,y,x+4*z,y);v.line(c,3.4*z,x-20*z,y,x-30*z,y-19*z);v.line(c,3.4*z,x-20*z,y,x-30*z,y+19*z);v.line(c,3.4*z,x+4*z,y,x+32*z,y-9*z);v.line(c,3.4*z,x+4*z,y,x+32*z,y+9*z)}
function doodle(v,k,x,y,z,c){
 const {g}=v,L=(...p)=>v.line(c,2.6*z,...p.map((q,i)=>i%2?y+q*z:x+q*z)),O=(a,b,r)=>{g.strokeStyle=c;g.lineWidth=2.6*z;g.beginPath();g.arc(x+a*z,y+b*z,r*z,0,7);g.stroke()}
 if(k==='kompot')L(-8,-12,-6,10,6,10,8,-12,-8,-12),L(3,-12,8,-24);if(k==='spoon')O(0,-10,6),L(0,-4,0,18);if(k==='bowl')L(-13,-4,-8,8,8,8,13,-4,-13,-4),L(-4,-10,-2,-18),L(4,-10,6,-18)
 if(k==='fish')L(-14,0,-4,-7,8,0,-4,7,-14,0),L(8,0,16,-7,16,7,8,0),L(-20,-14,18,14);if(k==='cabbage')O(0,0,12),L(-8,4,0,-10,8,4),L(0,-10,0,11);if(k==='two')L(-10,0,10,0),O(-13,0,3),O(13,0,3)
 if(k==='lamp')L(-7,-8,7,-8,7,10,-7,10,-7,-8),L(0,-8,0,-18),L(-13,1,-19,1),L(13,1,19,1);if(k==='star')L(0,-14,4,-4,14,-4,6,3,9,13,0,7,-9,13,-6,3,-14,-4,-4,-4,0,-14);if(k==='door')L(-8,14,-8,-14,8,-14,8,14),O(4,1,1.4)
 if(k==='scarf')v.line(red,5*z,x-16*z,y-6*z,x-4*z,y+4*z,x+8*z,y-6*z,x+20*z,y+6*z);if(k==='plate'){O(-4,0,10);L(-4,-10,0,-2,-5,3,-1,10);L(10,-8,17,-4,12,2,10,-8)}
}

// ---- Whoever looks down on a child's portion
function giant(v,s,b,x,y){
 const {g}=v,hero=s.players.find(p=>s.roster[p.id]&&!p.dead)||{x,y:600},open=b.st==='up'?max(0,min(1,(540-b.sy)/110)):0,chew=b.chew&&b.t-b.chew<70?abs(sin((b.t-b.chew)/6)):0,m=open||chew*.4,bob=wave(v,60)*3,Y=y+bob
 v.soft('#ffbe6a',x,Y-60,420,300,.35)
 // Shoulders, apron, neck.
 v.poly(ink,x-330,640,x-250,Y+128,x-90,Y+86,x+90,Y+86,x+250,Y+128,x+330,640);v.poly('#c98a5a',x-318,640,x-242,Y+136,x-86,Y+95,x+86,Y+95,x+242,Y+136,x+318,640);v.poly(cream,x-120,640,x-104,Y+112,x+104,Y+112,x+120,640);for(let i=0;i<6;i++)v.poly('#e2d2b0',x-104+i*36,Y+112,x-104+i*36+18,Y+112,x-104+i*38+18,640,x-108+i*38,640)
 // Horns, head, cheeks.
 for(const d of [-1,1]){g.fillStyle=ink;g.beginPath();g.moveTo(x+d*56,Y-86);g.quadraticCurveTo(x+d*170,Y-110,x+d*150,Y-226);g.quadraticCurveTo(x+d*110,Y-150,x+d*16,Y-124);g.fill();g.fillStyle='#d8ccb4';g.beginPath();g.moveTo(x+d*60,Y-92);g.quadraticCurveTo(x+d*156,Y-114,x+d*144,Y-204);g.quadraticCurveTo(x+d*106,Y-140,x+d*22,Y-119);g.fill()}
 oval(v,ink,x,Y,113,121+m*12);oval(v,'#d49a68',x,Y,107,115+m*12);oval(v,'#e2ab78',x-22,Y-20,70,78);g.fillStyle='#7a3a2a';g.beginPath();g.ellipse(x,Y-30,109,92,0,PI*1.04,PI*1.96);g.quadraticCurveTo(x,Y-92,x-106,Y-34);g.fill();v.line(brass,5,x-104,Y-46,x-50,Y-74,x,Y-82,x+50,Y-74,x+104,Y-46)
 for(const d of [-1,1]){const ex=x+d*42,ey=Y-18,dx=max(-7,min(7,(hero.x-ex)/40)),blink=!v.calm&&v.t%210<7;oval(v,ink,ex,ey,20,blink?3:17+m*4);if(!blink){oval(v,'#fffaf0',ex,ey,17,14+m*4);v.disc(ink,ex+dx,ey+6,8);v.disc('#ffffff',ex+dx-2,ey+3,2.6)}v.line('#4a2018',8,ex-22,ey-26-m*10+d*3,ex+22,ey-26-m*10-d*3);v.soft('#e0603c',x+d*68,Y+26,26,18,.5)}
 oval(v,ink,x,Y+16,17,13);oval(v,'#c8804e',x-1,Y+14,14,10)
 if(m>.05){oval(v,ink,x,Y+62,24+m*26,6+m*38);oval(v,'#6a1c1e',x,Y+63,20+m*25,3+m*34);oval(v,'#c8504a',x,Y+72+m*18,13+m*15,2+m*12);v.rect('#fffaf0',x-14-m*8,Y+58-m*32,28+m*16,m*11)}else{g.strokeStyle=ink;g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(x-34,Y+54);g.quadraticCurveTo(x,Y+72,x+34,Y+54);g.stroke()}
}
function spoon(v,s,b){
 const w=190,sh=b.shake&&!v.calm?sin(v.t*1.6)*2.5:0,x=(b.sx||300)+sh,y=b.sy||590,cx=x+w/2,{g}=v,hot=b.shake?.5+.4*sin(v.t/4):0
 if(hot)v.glow('#ff8a4a',cx,y,170,hot*.6)
 // Handle, the hand that holds it, and the arm, which keeps out of her face.
 const hx=x+w+62,hy=y-128,sx=hx>640?930:370,limb=(c,z)=>{g.strokeStyle=c;g.lineWidth=z;g.lineCap='round';g.beginPath();g.moveTo(sx,470);g.quadraticCurveTo((sx+hx)/2+(hx>640?70:-70),max(470,hy+90),hx+8,hy+20);g.stroke()}
 limb(ink,74);limb('#c98a5a',64);limb('#d99c6a',26)
 for(const [c,z] of [[ink,22],['#aab4ba',16],['#eef4f4',4]]){g.strokeStyle=c;g.lineWidth=z;g.beginPath();g.moveTo(x+w-6,y+4);g.quadraticCurveTo(x+w+34,y-24,hx+6,hy-34);g.stroke()}
 oval(v,ink,hx+14,hy+18,46,40);oval(v,'#d49a68',hx+14,hy+18,41,35);for(let i=0;i<3;i++){oval(v,ink,hx-6+i*2,hy-4+i*21,28,13,-.1);oval(v,'#e2ab78',hx-6+i*2,hy-4+i*21,24,9.6,-.1)}
 g.fillStyle=ink;g.beginPath();g.moveTo(x-6,y-2);g.quadraticCurveTo(x+w*.4,y+34,x+w+6,y+2);g.fill();g.fillStyle='#c0cad0';g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x+w*.4,y+28,x+w,y+3);g.fill();v.line('#ffffff',3,x,y-1,x+w,y+1)
}
// ---- Things
const DISH=['bowl','fish','plate','cabbage','cake']
const dish=(v,n,x,y,s=1)=>{
 if(n===9){v.person(x,y,'#f0c23c','',1,.62*s,'olekwkoszu');return}
 oval(v,ink,x,y,24*s,5*s);oval(v,cream,x,y-1.5*s,22*s,3.8*s);if(n===1)shared(v,'fish',{x,y:y-2*s,s:.95*s});else shared(v,DISH[n],{x,y:y-2*s,s:(n===4?.55:n===2?1:.95)*s,n:n===2?1:n===4?2:undefined})
}
const things={
 danie(v,q){const w=wave(v,22+q.id%5)*2;v.line(ink,2.4,q.x,330,q.x-20+w,q.y-1);v.line(ink,2.4,q.x,330,q.x+20+w,q.y-1);if(q.n===9){box(v,wood[1],q.x-28,q.y-22,56,24);dish(v,9,q.x,q.y-4);box(v,wood[0],q.x-30,q.y-20,60,24);v.disc(brass,q.x,q.y-8,4)}else dish(v,q.n,q.x+w,q.y);v.disc(ink,q.x,330,7);v.disc(brass,q.x,330,4.6)},
 groch(v,q){const c=['#7fae3c','#e88a34','#7fae3c'][q.n];v.g.save();v.g.translate(q.x,q.y-9);v.g.rotate(q.x/9);if(q.n===1){v.disc(ink,0,0,10);v.disc(c,0,0,8.2);v.disc('#ffc27a',0,0,3.4)}else{v.disc(ink,0,0,10);v.disc(c,0,0,8.4);v.disc('#d4ee9a',-3,-3,2.4)}v.g.restore()},
 mama3(){},mama4(){},
 spada(v,q){if(q.n){v.g.save();v.g.translate(q.x,q.y-10);v.g.rotate(v.calm?0:q.y/40);oval(v,ink,0,0,17,8.6);oval(v,'#7fa83c',0,0,15,7);for(const d of [-7,0,7])v.disc('#c4dc7a',d,-1,1.4);v.g.restore()}else shared(v,'dumpling',{x:q.x,y:q.y,s:1.5});if(!v.calm)v.line('#ffffff44',3,q.x,q.y-34,q.x,q.y-60)},
 haz_zelazko(v,h){const k=min(1,h.age/h.warn),fy=h.y+h.h,on=h.age>=h.warn,y=on?fy:190+k*k*(fy-190);if(!on){v.g.globalAlpha=.4+.4*k;oval(v,'#ff5a3c',h.x,fy+2,h.w*.62,7);v.g.globalAlpha=1;v.glow('#ff6a3c',h.x,fy,70,.45)}shared(v,'anvil',{x:h.x,y,s:1.15})}
}
const holds={
 ladle2([x,y],k,f){const v=SagaView.tools(),p=[x-2*f,y+12*k,x+14*f*k,y-40*k];v.line(ink,6*k,...p);v.line('#c9d4d0',3.2*k,...p);v.poly(ink,x+4*f*k,y-42*k,x+28*f*k,y-42*k,x+21*f*k,y-28*k,x+10*f*k,y-28*k);v.poly('#c9d4d0',x+7*f*k,y-40*k,x+25*f*k,y-40*k,x+20*f*k,y-30*k,x+11*f*k,y-30*k)},
 kubek([x,y],k){const v=SagaView.tools();v.rect(ink,x-6*k,y-13*k,13*k,14*k);v.rect('#c9d4d0',x-4.4*k,y-11.6*k,10*k,11*k)}
}
for(const n of [0,1,2,3,4,9])holds['danie'+n]=(h,k,f,p)=>{const v=SagaView.tools();dish(v,n,p.x+(v.calm?0:sin(v.t/7)*2),p.y-p.h-9,1.05)}
// What somebody would like to eat, without a word.
function wish(v,s,b){
 const seats=[240,600,960];(b.want||[]).forEach((n,i)=>{
  if(n<0||b.t<b.at[i])return
  const x=seats[i]+34,y=462,w=n===9?1:.95,late=min(1,(b.t-b.at[i])/14),{g}=v;g.save();g.translate(x,y);g.scale(late,late);g.translate(-x,-y)
  g.fillStyle='#00000055';g.beginPath();g.roundRect(x-36,y-58,76,66,14);g.fill();g.fillStyle='#fbf0d8';g.beginPath();g.roundRect(x-38,y-62,76,66,14);g.fill();v.poly('#fbf0d8',x-9,y+3,x+9,y+3,x,y+16);dish(v,n,x,y-12,w);g.restore()
 })
}
// The clock is a candle, the score is chalk.
function slate(v,s,b){
 if(b.pts===undefined||!b.of||s.saga.veil&&s.saga.veil.t>30&&b.t<2)return
 const {g,W,H}=v,u=max(.72,min(1.15,H/640)),w=236*u,h=58*u,x=W/2+30*u,y=10*u,k=b.end?0:max(0,1-b.t/b.of),pop=b.pop&&b.t-b.pop.at<16?1+.25*(1-(b.t-b.pop.at)/16):1
 g.fillStyle=ink;g.beginPath();g.roundRect(x-4*u,y-4*u,w+8*u,h+8*u,7*u);g.fill();g.fillStyle=wood[1];g.beginPath();g.roundRect(x-2*u,y-2*u,w+4*u,h+4*u,6*u);g.fill();g.fillStyle='#22302c';g.fillRect(x+3*u,y+3*u,w-6*u,h-6*u)
 v.label(''+b.pts,x+44*u,y+44*u,40*u*pop,b.pop?.n<0&&b.t-b.pop.at<30?'#ff9a7a':'#ffd98a','center',null)
 v.label(b.best>=0?Lang.t('Rekord')+' '+max(b.best,b.pts):Lang.t(NAMES[b.dish]),x+84*u,y+24*u,15*u,chalk,'left',null)
 const cw=(w-102*u);g.fillStyle='#ffffff22';g.fillRect(x+84*u,y+34*u,cw,9*u);g.fillStyle=k<.12&&v.t%20<10?'#ff7a4a':cream;g.fillRect(x+84*u,y+34*u,cw*k,9*u);if(k)v.soft('#ffb04a',x+84*u+cw*k,y+37*u,11*u,14*u,.95)
}
// Turns the finished picture over like a pancake: first top to bottom, later left to right as well.
function flip(v,s,b){
 const {g,W,H}=v,ease=q=>{q=max(0,min(1,q));return v.calm?(q>.5?1:0):q*q*(3-2*q)},back=b.end?1-ease((b.t-b.end-40)/50):1
 const y=b.flip?1-2*ease((b.t-b.flip)/46)*back:1,x=b.mir?1-2*ease((b.t-b.mir)/46)*back:1;if(x===1&&y===1)return
 g.save();const c=g.canvas,keep=flip.c||=document.createElement('canvas');if(keep.width!==c.width||keep.height!==c.height){keep.width=c.width;keep.height=c.height}
 const k=keep.getContext('2d');k.globalCompositeOperation='copy';k.drawImage(c,0,0);g.fillStyle='#1a0c14';g.fillRect(0,0,W,H);g.translate(W/2,H/2);g.scale(x,y);g.drawImage(keep,-W/2,-H/2,W,H);g.restore()
}
const upside=(v,x,y,col,hat,f,size,key)=>{const {g}=v;g.save();g.translate(x,y);g.scale(1,-1);v.person(0,0,col,hat,f,size,key);g.restore()}

const rooms={
 a(v,s,b){
  room(v,s,-100,1900,[220,520,1640]);floorboards(v,-100,1900);sheet(v,s,640,1500)
  table(v,420,540,190,1);shared(v,'bowl',{x:404,y:540});shared(v,'cup',{x:452,y:540});for(const x of [350,500])shared(v,'stool',{x,y:600});shared(v,'crate',{x:90,y:600});shared(v,'barrel',{x:34,y:600})
  lampion(v,420,300,1-(s.saga.dim||0)*.85);menuBoard(v,s,b);counter(v,s,b);for(const x of [660,1480])lampion(v,x,236,1-(s.saga.dim||0)*.7)
  // The way out, and a mat for lying down.
  if(s.world.f['s3.leze']){oval(v,ink,1590,602,76,8);oval(v,red,1590,600,72,6);v.line('#f0a58a',2,1536,600,1644,600)}
  shared(v,'door',{x:1745,y:600,s:1.12,n:1,on:b.out||b.bye?1:0});box(v,'#f3e3bc',1700,452,90,25);v.label('DALEJ',1745,471,18,'#7a2c1e','center',null)
 },
 b(v,s,b){
  const L=b.lean||0;room(v,s,255,1245,[470,750,1030],{plain:1})
  // Outside the two doors: evening, and a step with a cash box.
  for(const [x,d] of [[250,-1],[1250,1]]){box(v,wood[2],d<0?x-1000:x,608,1000,18);box(v,wood[1],x-(d<0?0:50),-240,50,684);for(const y of [444])box(v,wood[0],x-(d<0?6:56),y,62,12);v.poly('#8a3a2c',x+d*4,456,x+d*62,440,x+d*62,600,x+d*4,600);v.disc(brass,x+d*50,528,4);box(v,'#f3e3bc',x-46-d*70,400,92,26);v.label('KASA',x-d*70,419,18,'#7a2c1e','center',null);v.line(ink,3,x-d*70-30,413,x-d*70-30,380)}
  v.rect('#3a1a18',300,610,900,70);const {g}=v,top=x=>603+L*(x-750)*-.022+(v.calm?0:sin(v.t/17+x/46)*2.2);for(const [c,y,h] of [['#8c2416',5,90],['#d2452a',0,80],['#ee6a3c',-1,7]]){g.fillStyle=c;g.beginPath();g.moveTo(300,700);for(let x=300;x<=1200;x+=30)g.lineTo(x,top(x)+y);if(h<10)for(let x=1200;x>=300;x-=30)g.lineTo(x,top(x)+y+h);else g.lineTo(1200,700);g.fill()}
  for(let i=0;i<13;i++){const x=326+i*69,y=top(x)+14+v.hash(i)*26;oval(v,i%3?'#ffb27a':'#7faa4c',x+wave(v,50)*8,y,i%3?7:9,3.4)}for(let i=0;i<4;i++)steam(v,390+i*240,600,1.4)
  for(const x of [505,995])table(v,x,474,150,1);shared(v,'bowl',{x:470,y:474});for(const x of [610,890])lampion(v,x,240,1,L);lampion(v,750,206,1,L)
  // Where the paid ones come back from.
  box(v,'#7d4a3a',706,40,88,86);v.rect('#120a0e',716,94,68,34);steam(v,750,140,1.3)
  if(b.t%760>470&&b.t%760<720){const d=floor(b.t/760)%2?-1:1;for(let i=0;i<4;i++){const x=750+d*(i*46-70+(v.calm?0:v.t*1.6%46));v.g.globalAlpha=.75;v.poly('#fff0c4',x-d*12,330,x+d*14,350,x-d*12,370);v.g.globalAlpha=1}}
 },
 c(v,s,b){
  room(v,s,-100,1900,[170,540,960,1330,1680]);floorboards(v,-100,1900)
  box(v,wood[2],-100,318,1600,8);v.line(ink,6,-100,330,1500,330);v.line('#d9bf8a',3,-100,330,1500,330)
  box(v,'#2a1518',1412,300,100,130);v.rect('#ffb45e',1420,308,90,116);v.glow('#ffb45e',1450,366,160,.4);steam(v,1450,330,1.3)
  for(const [i,x] of [240,600,960].entries()){table(v,x,544,176,i%2);shared(v,'bench',{x:x+50,y:600,w:70});if(b.eat?.[i]&&b.t-b.eat[i]<160&&b.ate[i]!==9)dish(v,b.ate[i],x-20,543);lampion(v,x-90,196)}
 },
 d(v,s,b){
  room(v,s,-300,1700,[],{sky:1});lampion(v,250,150);lampion(v,1050,150)
  giant(v,s,b,650,330)
  // Dinner for one, seen by somebody the size of a thumb.
  const {g}=v;for(let i=floor(v.l/64);i*64<v.r;i++){v.rect((i&1)?cream:'#d4583c',i*64,612,64,28);v.rect((i&1)?'#c84a30':'#efdfc0',i*64,640,64,300)}v.rect(ink,v.l,598,v.r-v.l,5);v.rect('#fff8e4',v.l,601,v.r-v.l,13)
  oval(v,ink,1210,606,140,16);v.poly(ink,1084,480,1336,480,1290,600,1130,600);v.poly('#e8dcc4',1090,484,1330,484,1286,596,1134,596);v.poly('#c8452f',1098,506,1322,506,1317,520,1103,520);oval(v,'#ee6a3c',1210,484,118,10);steam(v,1200,474,2.4)
  g.save();g.translate(70,596);g.rotate(-.08);oval(v,ink,0,-34,116,42);oval(v,'#d8a060',0,-36,111,38);oval(v,'#f4d8a4',28,-34,76,28);for(let i=0;i<9;i++)v.disc('#d0a468',-20+v.hash(i)*96,-52+v.hash(i+4)*36,3+v.hash(i)*4);g.restore()
 },
 e(v,s,b){
  // Tables are nailed to what used to be the floor, the kitchen to what used to be the ceiling.
  room(v,s,-100,1500,[230,560,890,1220]);floorboards(v,-100,1500)
  for(const x of [300,1060]){table(v,x,544,170,1);v.disc(brass,x-60,592,4);v.disc(brass,x+60,592,4)}
  box(v,wood[1],-100,136,1600,14);v.rect(wood[3],-100,150,1600,8)
  const on=b.flip?1:0;upside(v,1080,152,'#c98a5a','horns',-1,1.42,'mamadol');const {g}=v;for(const x of [240,520,800,1240]){g.save();g.translate(x,154);g.scale(1,-1);shared(v,'pot',{x:0,y:0,s:1.6});if(on)steam(v,0,-60,1.4);g.restore()}
  for(const x of [420,980])lampion(v,x,236)
 },
 f(v,s,b){
  room(v,s,-100,1500,[260,560,940,1240]);floorboards(v,-100,1500);table(v,750,462,220,1);shared(v,'cake',{x:750,y:462,n:3})
  for(const x of [60,1440])shared(v,'barrel',{x,y:600,s:1.3});for(const x of [400,1100])lampion(v,x,230);lampion(v,750,176)
  shared(v,'flags',{x:400,y:120,w:560});shared(v,'flags',{x:1100,y:120,w:560})
  // Two people of one rope: everybody can see which two.
  for(const q of (s.saga.ties||[]).slice(1)){const a=s.players.find(p=>p.id===q.a),c=s.players.find(p=>p.id===q.b);if(!a||!c)continue;const X=(a.x+c.x)/2,Y=max(a.y,c.y)-24;v.g.lineCap='round';for(const [k,w] of [[ink,6],['#d9bf8a',3.4]]){v.g.strokeStyle=k;v.g.lineWidth=w;v.g.beginPath();v.g.moveTo(a.x,a.y-34);v.g.quadraticCurveTo(X,Y+10,c.x,c.y-34);v.g.stroke()}}
 }
}
SagaView.add('s3',{
 props:things,holds,bare:true,still:true,noedge:true,
 sky:()=>({k:'wagons',night:true}),far(v){v.stars(9)},
 // The floors are part of the rooms.
 solid:()=>true,
 behind(v,s,b){const k=id(s);if(k.startsWith('s3.'))rooms[k.slice(3)]?.(v,s,b||{});if(k==='s3.d')spoon(v,s,b||{})},
 front(v,s,b){
  if(id(s)==='s3.c')wish(v,s,b)
  if(id(s)==='s3.b'){v.g.globalAlpha=.55;for(const p of s.players)if(p.ground===0&&!p.dead&&!p.hide)oval(v,'#ee6a3c',p.x,602,p.w*2.2,7);v.g.globalAlpha=1}
  const q=b?.pop;if(q&&b.t-q.at<44){const n=b.t-q.at;v.g.globalAlpha=1-max(0,n-24)/20;v.label((q.n>0?'+':'−')+abs(q.n),q.x,q.y-n*.8,q.n>1?44:36,q.n>0?'#ffe08a':'#ff8a6a');v.g.globalAlpha=1}
  const d=s.saga.dim||0;if(d){v.g.globalAlpha=d*.42;v.rect('#120814',v.l,v.top-20,v.r-v.l,v.low-v.top+40);v.g.globalAlpha=1;v.glow('#ffbe6a',1010,520,300,.35*d)}
 },
 screen(v,s,b){if(!b)return;if(b.k==='sufit')flip(v,s,b);if(s.saga.up)ceiling(v,s,s.saga.up,b);slate(v,s,b)}
})
}
