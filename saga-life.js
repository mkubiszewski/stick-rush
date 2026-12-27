// What moves in the painted world: animals, passers-by, flags, machines, water and the grass underfoot.
// Presentation only. It watches where the players stand and never answers back.
const Life=(()=>{
 const {sin,cos,PI,min,max,abs,floor,sign}=Math,TAU=PI*2
 const hash=n=>{const v=sin(n*91.7)*43758.5453;return v-floor(v)}
 let g,t,calm,p,s,sky,L,R,ground,seen=new Map(),place=''
 const wide=()=>Arenas.maps[s.map].w||1280
 const time=()=>calm?0:t
 const poly=(c,...a)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.fill()}
 const line=(c,w,...a)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 const oval=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()}
 // Every `step` units there may be one of a kind, always in the same spot.
 function every(step,seed,chance,f){for(let i=floor(L/step)-1;i*step<R+300;i++)if(hash(i*7+seed)<chance){const x=i*step+hash(i*3+seed)*step*.7,y=ground(x);if(x>60&&x<wide()-60)f(x,y,i)}}
 const heroes=()=>s.players.filter(q=>s.roster[q.id]&&!q.dead)
 const nearest=x=>heroes().reduce((m,q)=>abs(q.x-x)<abs(m)?q.x-x:m,1e9)

 function flag(x,y,w,h,c,n=0,emblem=''){
  const v=time()/9+n,N=8,up=[],dn=[];for(let i=0;i<=N;i++){const k=i/N,b=sin(v-k*4.4)*h*.16*k;up.push([x+w*k,y+b]);dn.unshift([x+w*k,y+h+b+sin(v-k*4.4-.5)*h*.04])}
  g.beginPath();for(const a of [...up,...dn])g.lineTo(...a);g.closePath();g.fillStyle=c;g.fill()
  for(let i=0;i<N;i++){const lit=cos(v-i/N*4.4);g.fillStyle=lit>0?'#ffffff':'#000000';g.globalAlpha=abs(lit)*.16;g.beginPath();g.lineTo(...up[i]);g.lineTo(up[i+1][0]+.6,up[i+1][1]);g.lineTo(dn[N-i-1][0]+.6,dn[N-i-1][1]);g.lineTo(...dn[N-i]);g.fill()}g.globalAlpha=1
  if(emblem)dot(x+w*.45,y+h*.5+sin(v-2)*h*.07,h*.22,emblem)
 }
 function pole(x,y,h,w,b,c,n,emblem){line(p.body,6,x,y+4,x,y-h);dot(x,y-h-3,5,p.light);flag(x+2,y-h+6,w,b,c,n,emblem)}
 function bunting(x1,y1,x2,y2,cols,n=9){
  const at=k=>[x1+(x2-x1)*k,y1+(y2-y1)*k+sin(k*PI)*46+sin(time()/30+k*5)*3];g.strokeStyle=p.body;g.lineWidth=2;g.beginPath();for(let i=0;i<=16;i++)g.lineTo(...at(i/16));g.stroke()
  for(let i=1;i<n;i++){const [x,y]=at(i/n),b=sin(time()/11+i*1.3)*7;poly(cols[i%cols.length],x-9,y,x+9,y,x+8+b,y+25,x+b*.8,y+20,x-8+b,y+25)}
 }
 function smoke(x,y,c='#d8d0d0',k=1,n=7){for(let i=0;i<n;i++){const v=((time()*.5+i*140/n)%140)/140;World.soft(g,x+sin(v*5+i)*8*k+v*34*k,y-v*170*k,(12+v*40)*k,(10+v*32)*k,c,.34*(1-v)*min(1,v*8))}}

 // ---- Animals. They graze, wander and bolt when somebody runs at them.
 function beast(key,x,y,speed,near){
  let b=seen.get(key);if(!b){b={x,home:x,d:hash(x)>.5?1:-1,run:0,go:0,step:0,at:t};seen.set(key,b)}
  const n=min(4,max(0,t-b.at));b.at=t;if(calm)return b
  const gap=nearest(b.x);if(abs(gap)<near&&!b.run){b.run=150;b.d=gap>0?-1:1}
  if(b.run>0){b.run=max(0,b.run-n);b.v=speed*3.2}else{const k=sin(t/150+hash(x)*9);b.v=k>.3?speed:0;if(abs(b.x-b.home)>170)b.d=sign(b.home-b.x)}
  const nx=b.x+b.d*b.v*n;if(ground(nx)===ground(b.x))b.x=nx;else b.d*=-1;b.step+=b.v*n;return b
 }
 function deer(b,y,k=1){
  const q=b.step/9,run=b.run>0,hop=run?abs(sin(q))*11:0,c=p.stars?'#6a7a9c':'#a8683a',d=Figure.mix(c,p.body,.5),li=Figure.mix(c,p.light,.45),eat=!b.v&&sin(t/90+b.home)>-.2
  g.save();g.translate(b.x,y-hop);g.scale(b.d*k,k)
  for(const [x,o,f] of [[-16,0,1],[17,PI*.5,1],[-13,PI,0],[20,PI*1.5,0]]){const a=b.v?sin(q+o)*(run?.75:.4):0;line(f?d:c,4.4,x,-34,x+sin(a)*13,-17+(run?2:0),x+sin(a)*17-(cos(q+o)>0&&b.v?5:0),0)}
  oval(2,-41,25,12,c);oval(0,-46,20,6,li);oval(4,-33,18,4,d);for(let i=0;i<5;i++)dot(-12+i*6,-47+i%2*4,1.5,'#fff0d8');poly('#fff0d8',-24,-46,-31,-51,-26,-39)
  const [nx,ny]=eat?[42,-24]:[34,-70];line(c,10,18,-46,(nx+18)/2+4,(ny-46)/2-2,nx-3,ny+4);oval(nx+4,ny,10,6,c,eat?.9:.25);dot(nx+13,ny+(eat?6:3),2.4,d);dot(nx+5,ny-1.5,1.5,'#140d1c');poly(li,nx-4,ny-4,nx-12,ny-12,nx+1,ny-7)
  for(const e of [0,5])line('#e8d6b0',2,nx+e-2,ny-6,nx+e-5,ny-20,nx+e+3,ny-29);for(const e of [0,5])line('#e8d6b0',2,nx+e-5,ny-18,nx+e-12,ny-26);g.restore()
 }
 function fox(b,y,c='#d8743a',k=1){
  const q=b.step/6,run=b.v>0;g.save();g.translate(b.x,y-(b.run?abs(sin(q))*7:0));g.scale(b.d*k,k);const d=Figure.mix(c,'#1c1020',.45)
  g.fillStyle=c;g.beginPath();g.moveTo(-14,-16);g.quadraticCurveTo(-30,-22+sin(t/14)*4,-42,-12+sin(t/14)*5);g.quadraticCurveTo(-32,-4,-14,-10);g.fill();dot(-40,-12+sin(t/14)*5,4,'#fff6ea')
  for(const [x,o] of [[-10,0],[9,2],[-6,PI],[12,PI+2]]){const a=run?sin(q+o)*8:0;line(d,3.4,x,-10,x+a,0)}oval(0,-14,16,7.5,c);oval(3,-10,11,3.6,'#fff0dc');oval(18,-21,8,6,c);poly(c,23,-22,31,-17,22,-16);dot(30,-17.4,1.6,'#140d1c');poly(c,12,-24,13,-34,19,-26);poly(d,18,-26,21,-34,24,-24);dot(20,-22,1.4,'#140d1c');g.restore()
 }
 function hare(b,y,c){const q=b.step/8,h=b.v?abs(sin(q))*(b.run?17:8):0;g.save();g.translate(b.x,y-h);g.scale(b.d,1);oval(0,-9,11,8,c);oval(10,-15,6,5.4,c);for(const e of [0,4])oval(6+e,-25,2.4,8,c,-.3-(b.run?.6:0));dot(-11,-10,3.6,'#ffffff');line(c,4,-6,-2,-12+h*.3,0);line(c,3,8,-3,10+h*.3,0);dot(12,-16,1.3,'#140d1c');g.restore()}
 // Birds peck at the road until a fighter comes close, then the whole flock takes off.
 function flock(key,x,y,c,n=6){
  let b=seen.get(key);if(!b){b={up:0};seen.set(key,b)}
  if(!b.up&&abs(nearest(x))<150&&!calm)b.up=t;if(b.up&&t-b.up>900&&abs(nearest(x))>700)b.up=0
  const v=b.up?t-b.up:0;if(v>260)return
  for(let i=0;i<n;i++){
   const d=hash(i+x)>.5?1:-1,go=max(0,v-i*3),X=x+(i-n/2)*21+hash(i)*12+d*go*(2.4+hash(i+4)*2.4),Y=y-go*(2.1+hash(i+8)*1.6)-go*go*.004
   if(go){const w=sin(go*.75+i)*10;line(c,3.6,X-12,Y-w,X-4,Y-3,X,Y,X+4,Y-3,X+12,Y-w);oval(X,Y,6,3,c)}
   else{const peck=!calm&&sin(t/13+i*2.1)>.55?6:0;oval(X,Y-8,7,4.8,c,d*.2);poly(c,X-d*5,Y-9,X-d*15,Y-7,X-d*5,Y-5);dot(X+d*6,Y-13+peck,3.4,c);line('#e8a040',1.6,X+d*9,Y-13+peck,X+d*12,Y-12+peck);line('#c87a40',1.3,X,Y-4,X,Y)}
  }
 }
 function gulls(n,c){for(let i=0;i<n;i++){const a=time()/110+i*1.9,x=(L+R)/2+cos(a+i)*(210+i*60)+sin(i)*160,y=ground((L+R)/2)??600,Y=y-300-sin(a*1.3)*50-i*16,w=sin(time()/9+i)*9;g.strokeStyle=c;g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(x-19,Y-w);g.quadraticCurveTo(x-8,Y-8,x,Y);g.quadraticCurveTo(x+8,Y-8,x+19,Y-w);g.stroke();oval(x,Y,6,2.8,c)}}
 function butterflies(){for(let i=0;i<7;i++){const x=L+((hash(i)*(R-L)+time()*.4*(i%2?1:-1)-L)%(R-L)+R-L)%(R-L),y=(ground(x)??600)-60-hash(i+3)*110+sin(time()/22+i)*22,w=.25+abs(sin(time()/4+i));for(const d of [-1,1])oval(x+d*4*w,y,5*w,6,['#fff0a8','#ff9ac0','#a8d8ff'][i%3],d*.4);line('#2a1a24',1.4,x,y-4,x,y+4)}}

 // ---- People going about their day. They clear the street when a fight breaks out.
 let crowd=1
 const walks=[['bun','#c98a5a'],['straw','#6f9a6a'],['kid','#c86a5a'],['beard','#b8a890'],['cap','#8a7a9c'],['straw','#a07ab0'],['bun','#5a8aa0']]
 function passers(n,hats=walks){
  crowd=max(0,min(1,crowd+(!s.saga||s.saga.on?-.03:.02)));if(!crowd)return
  const w=wide();g.globalAlpha=crowd
  for(let i=0;i<n;i++){
   const [hat,c]=hats[i%hats.length],d=i%2?1:-1,v=.55+hash(i)*.5,x=((hash(i+20)*w+d*time()*v)%w+w)%w,y=ground(x);if(x<L-60||x>R+60||y===null)continue
   const k=hat==='kid'?.6:.84,a=x/(22*k)*1,q=sin(a),b=cos(a)*d,pose=[0,2,2,-24*q,14-18*q,24*q,14+18*q,25*q,25*q-10-22*max(0,b),-25*q,-25*q-10-22*max(0,-b),0,0]
   const pt=Poses.joints(pose,{x,y:y-1,h:66*k,f:d,vx:0,vy:0},0,0),col=Figure.mix(c,p.tone[2],.35)
   Figure.paint(g,pt,{k,f:d,col,hat,ticks:t+i*50,calm:1,id:i+9,hatter:()=>SagaView.hat(hat,pt[0][0],pt[0][1],d,k*.96,col,g)})
   if(i%3===1){const [hx,hy]=pt[4],oy=hy-54*k;line(p.body,2.4,hx,hy,hx,oy-14*k);const u=['#c4433a','#3f7a86','#d8a03a'][i%3===1?floor(i/3)%3:0];g.fillStyle=u;g.beginPath();g.moveTo(hx-34*k,oy);g.quadraticCurveTo(hx,oy-34*k,hx+34*k,oy);g.quadraticCurveTo(hx,oy-7*k,hx-34*k,oy);g.fill();for(const e of [-17,0,17])line('#00000033',1.2,hx,oy-17*k,hx+e*k,oy-3*k)}
  }g.globalAlpha=1
 }
 function fans(){
  // The crowd is one dark mass with light on its shoulders.
  for(let i=0;i<34;i++){const x=70+i*38,j=calm?0:abs(sin(t/9+i*1.7))*(7+hash(i)*9),y=470-j,c=Figure.mix('#5a2e2a',p.body,.25+hash(i+4)*.5);g.fillStyle=c;g.beginPath();g.moveTo(x-20,620);g.quadraticCurveTo(x-23,y+16,x-7,y+10);g.lineTo(x+7,y+10);g.quadraticCurveTo(x+23,y+16,x+20,620);g.fill();if(i%3===0)for(const d of [-1,1])line(c,5.5,x+d*13,y+22,x+d*19,y+2,x+d*15,y-22+sin(t/6+i)*7);oval(x,y,8.6,10.4,c);g.strokeStyle='#ffce8c66';g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,8.4,10.2,0,-2.3,-.5);g.stroke()}
  bunting(80,250,700,250,['#c4302a','#e8b84a','#3f7a86'],13);bunting(700,250,1330,250,['#c4302a','#e8b84a','#3f7a86'],13)}

 // ---- Machines
 function gear(x,y,r,v,c){const n=max(8,floor(r/7));g.save();g.translate(x,y);g.rotate(time()*v);g.fillStyle=c;g.beginPath();for(let i=0;i<n;i++)for(const [a,m] of [[0,1],[.45,1],[.55,.84],[.95,.84]]){const q=(i+a)/n*TAU;g.lineTo(cos(q)*r*m,sin(q)*r*m)}g.closePath();g.arc(0,0,r*.6,0,TAU,true);g.fill();for(let i=0;i<5;i++){g.rotate(TAU/5);g.fillRect(-r*.07,0,r*.14,r*.66)}dot(0,0,r*.2,c);g.strokeStyle=p.light+'44';g.lineWidth=2;g.beginPath();g.arc(0,0,r*.72,0,TAU);g.stroke();g.restore()}
 function hammer(x,y,i){const v=calm?.3:(t/70+hash(i))%1,h=v<.75?v/.75*120:120*(1-(v-.75)/.06),q=max(0,h);line(p.body,16,x,y-330,x,y-90-q);poly('#5a4048',x-34,y-90-q,x+34,y-90-q,x+34,y-38-q,x-34,y-38-q);line(p.light+'88',2.4,x-32,y-88-q,x+32,y-88-q);poly('#3a2228',x-44,y+3,x-34,y-38,x+34,y-38,x+44,y+3);World.soft(g,x,y-40,50,22,'#ff8a24',.8);if(v>.8&&v<.95&&!calm)for(let j=0;j<9;j++){const a=-PI*(j+.5)/9,l=(v-.8)*520*(.6+hash(j)*.6);line('#ffd98a',2.6,x+cos(a)*l,y-40+sin(a)*l*.6,x+cos(a)*(l+9),y-40+sin(a)*(l+9)*.6)}}
 function ladle(x,y,i){const u=x+(calm?0:sin(t/160+i)*150);line(p.body,9,x-190,y-392,x+190,y-392);line('#5a4048',4,u,y-390,u,y-290);poly('#4a2f36',u-32,y-292,u+32,y-292,u+22,y-244,u-22,y-244);World.soft(g,u,y-292,54,22,'#ff8a24',.95);poly('#ffd06a',u-28,y-293,u+28,y-293,u+25,y-286,u-25,y-286);if(!calm&&sin(t/80+i)>.86)for(let j=0;j<6;j++)dot(u+20+j,y-270+((t*4+j*30)%180),3,'#ffb04a')}
 function wheel(x,y,r){line(p.body,11,x,y+4,x,y-r-14);g.save();g.translate(x,y-r-6);g.rotate(time()/90);g.strokeStyle='#6a4a34';g.lineWidth=7;for(const m of [1,.7]){g.beginPath();g.arc(0,0,r*m,0,TAU);g.stroke()}for(let i=0;i<10;i++){g.rotate(TAU/10);g.fillStyle='#8a6242';g.fillRect(-3,0,6,r);g.fillRect(-12,r-6,24,9)}g.restore();for(let i=0;i<8;i++){const v=((time()*.02+i/8)%1);dot(x+r*cos(v*PI*.5-.2)+4,y-r-6+r*sin(v*PI*.5)+v*20,2.4,'#dff4ffaa')}}
 function boat(x,y,i){const b=calm?0:sin(t/42+i)*5,a=calm?0:sin(t/55+i)*.05;g.save();g.translate(x,y+b);g.rotate(a);poly('#5a3c2c',-52,-14,56,-14,42,8,-38,8);line(p.light+'99',2,-51,-13,55,-13);line('#3a2820',4,-8,-14,-8,-78);poly('#e6d4b0',-5,-76,34,-26,-5,-24);World.lampion(g,46,-26,6,'#ffcf7a');g.restore();for(const d of [-1,1])line('#ffffff55',2,x+d*30,y+11+b*.3,x+d*66,y+11+b*.3)}
 function leap(x,y,i){const v=calm?-1:((t+i*170)%420)/46;if(v<0||v>1.3)return;if(v<1){const X=x+v*90-45,Y=y-sin(v*PI)*74;g.save();g.translate(X,Y);g.rotate(-1+v*2);oval(0,0,12,4.6,'#a8c8d8');poly('#a8c8d8',-10,0,-19,-6,-19,6);dot(8,-1,1.2,'#101820');g.restore()}for(const X of [x-45,...(v>.9?[x+45]:[])])for(let j=0;j<5;j++)dot(X+(j-2)*7,y-8-sin(min(1,(v%1)*3)*PI)*12*hash(j+1),2,'#e8f8ff')}
 function debris(){if(calm)return;for(let i=0;i<5;i++){const v=((t+i*83)%260)/260,x=L+hash(i+floor((t+i*83)/260)*3)*(R-L),y=(ground(x)??600),Y=y-620+v*v*640;if(v>.96)continue;World.soft(g,x,Y,26,36,'#ff7a1e',.6);g.save();g.translate(x,Y);g.rotate(v*7+i);g.fillStyle='#2a1014';g.fillRect(-15,-3,30,6);g.fillStyle='#ffb04a';g.fillRect(-15,-3,30,1.6);g.restore()}}

 const reds=['#c4302a','#e8b84a','#f2ead8','#3f7a86','#5a8a4a']
 const scenes={
  hill(){every(760,3,.7,(x,y)=>y!==null&&pole(x,y,190,70,34,'#c4302a',x,'#fff0d0'));every(620,11,.6,(x,y,i)=>{if(y!==null){const b=beast('d'+i,x,y,.5,190);deer(b,ground(b.x)??y)}});every(540,23,.7,(x,y,i)=>{if(y!==null){const b=beast('h'+i,x,y,.9,130);hare(b,ground(b.x)??y,p.stars?'#8a94b4':'#c8b49a')}});if(!p.stars){butterflies();every(900,31,.8,(x,y,i)=>y!==null&&flock('f'+i,x,y,'#4a3a44'))}},
  town(){every(610,5,1,(x,y)=>{if(y!==null)bunting(x-170,y-290,x+190,y-270,reds)});every(870,41,.8,(x,y)=>y!==null&&smoke(x,y-330));passers(p.stars?5:11);every(820,13,.8,(x,y,i)=>y!==null&&flock('f'+i,x,y,'#6a6078'))},
  roofs(){every(480,7,.8,(x,y)=>y!==null&&smoke(x,y-20,'#a8c8e8',.8));every(700,17,.7,(x,y)=>{if(y!==null)pole(x,y,170,64,30,'#d8447a',x)});every(660,19,.8,(x,y,i)=>y!==null&&flock('f'+i,x,y,'#8aa0c0',5))},
  pit(){fans()},
  dojo(){debris()},
  train(){const w=R-L,v=((-(calm?0:t)*46)%2100+2100)%2100;for(const o of [0,1050]){const x=L-300+(v+o)%2100;if(x<R+80){line('#060a18',15,x,900,x,60);line('#060a18',7,x-66,110,x+66,110);for(const d of [-50,50])dot(x+d,102,5,'#8aa8d0')}}for(const y of [112,126]){g.strokeStyle='#0a1024';g.lineWidth=2;g.beginPath();g.moveTo(L,y);for(let i=0;i<=8;i++)g.lineTo(L+w*i/8,y+sin(i*1.4+time()/12)*8);g.stroke()}every(820,3,.8,(x,y)=>y!==null&&smoke(x,y-14,'#c8d6ec',.8));every(900,9,.7,(x,y)=>y!==null&&pole(x,y,150,86,34,'#c99a4a',x))},
  forge(){every(520,5,.8,(x,y,i)=>{if(y!==null){gear(x,y-60,70,.012*(i%2?1:-1),'#4a2a2e');gear(x+101,y-132,44,-.019*(i%2?1:-1),'#5e3630')}});every(880,15,.8,(x,y,i)=>y!==null&&hammer(x,y,i));every(760,25,.8,(x,y,i)=>y!==null&&ladle(x,y,i));every(640,35,.8,(x,y)=>smoke(x,(y??700)-6,'#5a2a24',1.2))},
  snow(){every(700,5,.8,(x,y)=>y!==null&&(line(p.body,6,x-150,y+4,x-150,y-230),line(p.body,6,x+170,y+4,x+170,y-210),bunting(x-150,y-226,x+170,y-206,['#c4433a','#e8c85a','#f6f2ea','#4a7ab0','#5a9a6a'],11)));every(620,15,.7,(x,y,i)=>{if(y!==null){const b=beast('x'+i,x,y,.8,170);fox(b,ground(b.x)??y)}});every(480,29,.7,(x,y,i)=>{if(y!==null){const b=beast('h'+i,x,y,.9,130);hare(b,ground(b.x)??y,'#eef4ff')}})},
  fort(){every(430,5,.9,(x,y)=>y!==null&&pole(x,y,250,96,58,'#a81e2a',x,'#ffe0b8'));every(560,15,.9,(x,y,i)=>{if(y!==null){poly(p.body,x-15,y+3,x-22,y-64,x+22,y-64,x+15,y+3);World.fire(g,x,y-58,.5,i)}});every(760,25,.8,(x,y,i)=>y!==null&&flock('f'+i,x,y,'#140a14',7))},
  peak(){const c=['#c4433a','#e8c85a','#f6f2ea','#4a7ab0','#5a9a6a'];bunting(330,430,585,250,c,9);bunting(1170,430,915,250,c,9);gulls(4,'#fff6fa')},
  grove(){every(640,5,.8,(x,y,i)=>{if(y!==null){const b=beast('d'+i,x,y,.5,190);deer(b,ground(b.x)??y)}});every(1700,15,1,(x,y)=>y!==null&&wheel(x,y,84));every(560,27,.7,(x,y,i)=>{if(y!==null){const b=beast('h'+i,x,y,.9,130);hare(b,ground(b.x)??y,'#d8c8a8')}});if(!p.stars)butterflies()},
  harbor(){gulls(6,p.stars?'#a8b8cc':'#fbf8f0');for(let i=floor(L/170)-1;i*170<R+170;i++){const x=i*170+60;if(x>0&&ground(x)===null&&ground(x-60)===null&&ground(x+60)===null)boat(x,706,i)}every(330,9,.8,(x,y,i)=>{if(y===null)leap(x,712,i)});passers(5,[['cap','#4a6a8a'],['straw','#8a7a5a'],['beard','#7a8a8a']]);every(780,19,.8,(x,y)=>y!==null&&pole(x,y,210,72,36,'#2f6a86',x,'#f2ead8'))}
 }
 // Only solid earth counts: nobody grazes on a ledge or a moving board.
 const earth=()=>{const a=Arenas.maps[s.map].solids.filter(q=>q[4]===0&&q[3]>60);return x=>{let y=null;for(const q of a)if(x>=q[0]&&x<q[0]+q[2]&&(y===null||q[1]<y))y=q[1];return y}}
 function behind(ctx,state,k,l,r,ticks,quiet){
  g=ctx;s=state;sky=k;L=l;R=r;t=ticks;calm=quiet;p=World.look()
  const now=s.map+'|'+p.name;if(now!==place){place=now;seen=new Map();crowd=s.saga?1:0;ground=earth()}
  g.save();scenes[k]?.();g.restore()
 }
 // Grass in front of the feet. It parts for whoever runs through and swings back.
 function front(ctx,state,ticks,quiet){
  g=ctx;s=state;t=ticks;calm=quiet;p=World.look();if(!p||!['grass','moss'].includes(p.top)||!ground)return
  const bodies=s.players.filter(q=>!q.dead&&q.x>L&&q.x<R),cols=[p.turf[0],p.turf[1],p.turf[2]],w=wide();g.lineCap='round';g.lineWidth=2.3
  cols.forEach((c,n)=>{g.strokeStyle=c;g.beginPath();for(let i=floor(L/9);i*9<R;i++)if((i%3+3)%3===n){const x=i*9+hash(i)*8,y=ground(x);if(y===null||x<-300||x>w+300)continue
   let b=calm?0:sin(t/38+x*.012)*4+sin(t/17+x*.03)*1.5,h=8+hash(i+5)*13;for(const q of bodies){const d=x-q.x;if(abs(d)<44&&abs(q.y-y)<50){const m=1-abs(d)/44;b+=(d>=0?1:-1)*15*m+(q.vx||0)*1.4*m;h*=1-m*.35}}
   g.moveTo(x,y+4);g.quadraticCurveTo(x+b*.2,y-h*.5,x+b,y-h)}g.stroke()})
 }
 return {behind,front}
})()
