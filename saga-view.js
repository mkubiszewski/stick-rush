// Pictures of the campaign: the painted world, what a chapter puts in it, words over the play, dangers and a small HUD.
// A chapter registers its own drawing with SagaView.add; nothing in here changes the state.
const SagaView=(()=>{
 const {sin,cos,PI,min,max,abs,floor,hypot,atan2}=Math
 const ink='#170f21',cream='#fff0c4'
 const tales={}
 let g,W,H,t=0,cam={x:0,y:0,z:1},kit,calm=false,card=null,v=null
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()}
 const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,max(0,r),0,PI*2);g.fill()}
 const line=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
 const glow=(x,y,r,c,a=.25)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1}
 const hash=n=>{const v=sin(n*127.1)*43758.5453;return v-floor(v)}
 // Drawing tools of a chapter. rect and disc take the colour first, like everything here.
 function tools(){
  const half=W/cam.z/2
  return {g,W,H,t:calm?0:t,T:calm?0:t,now:t,cam,calm,touch:!!kit.touch,l:cam.x-half-40,r:cam.x+half+40,top:cam.y-H/cam.z/2,low:cam.y+H/cam.z/2,rect,poly,disc:(c,x,y,r)=>disc(x,y,r,c),line,soft:(c,x,y,rx,ry=rx,a=1)=>World.soft(g,x,y,rx,ry,c,a),glow:(c,x,y,r,a)=>glow(x,y,r,c,a),
   stars,holds,label:kit.label,person:kit.person,hash,mix:World.mix,ink,cream,at:spot,look:World.look,wind:typeof Title!=='undefined'?Title.wind(t):.3}
 }
 // The low lights over the water behind everything, always on the left. Whoever sees badly sees them blurred.
 function stars(n,o={}){
  const k=o.k??1,u=H/720;if(!k)return
  for(let i=0;i<n;i++){
   const x=W*(.05+.052*i+.018*hash(i+3))-(cam.x-600)*.03*u,y=H*(.6+.028*hash(i+8))-(cam.y-355)*.03*u,far=.6+.4*hash(i+5),up=max(0,min(1,k*n*.6-i*.5))
   let a=up*(.75+.25*sin(t/50+i*2.1));if(o.which===i&&o.wink>=0)a*=[.05,1.7][(o.wink/13|0)%2]
   const c=o.cols?.[i]||'#ffd98a',z=(o.sharp?16:30)*u*far;g.globalAlpha=1;World.soft(g,x,y,z*1.7,z*1.3,c,.5*a);World.soft(g,x,y,z*.42,z*.42,'#fff3cf',min(1,a))
   World.soft(g,x,y+26*u,z*.5,30*u,c,.16*a);if(o.sharp){g.globalAlpha=min(1,a);g.fillStyle='#fffbe8';g.fillRect(x-1.2*u,y-1.2*u,2.4*u,2.4*u);g.globalAlpha=1}
  }
 }
 // What people carry and wear: shoes nobody uses, luggage, planks, a door. q: joints as in figure.js
 function dress(p,q,ctx,k){
  if(!v)return;g=ctx;const f=p.f,h=q[4],o=q[6]
  if(p.shoes)for(const i of [8,10]){const [x,y]=q[i];poly(ink,x-5*k*f,y-7*k,x+3*k*f,y-6*k,x+12*k*f,y-2.4*k,x+12.6*k*f,y+3*k,x-5.4*k*f,y+3*k);poly('#fffdf4',x-4*k*f,y-6*k,x+2.6*k*f,y-5*k,x+11*k*f,y-1.6*k,x+11.4*k*f,y+1.8*k,x-4.2*k*f,y+1.8*k)}
  if(p.luggage){const [x,y]=o;line('#2a2028',2.5*k,x-6*k,y+6*k,x,y,x+6*k,y+6*k);rect('#2a2028',x-17*k,y+5*k,34*k,24*k);rect('#8a5a3c',x-15*k,y+7*k,30*k,20*k);rect('#c79a62',x-9*k,y+7*k,3*k,20*k);rect('#c79a62',x+6*k,y+7*k,3*k,20*k)}
  if(p.hold)(own(world).holds?.[p.hold]||holds[p.hold])?.(h,k,f,p,q)
  if(p.wet&&!calm)for(let i=0;i<3;i++){const a=(t/26+i/3)%1;disc(p.x-10+i*10,p.y-p.h*.5+a*30,2*(1-a)+.6,'#d6eef2')}
 }
 const holds={
  plank([x,y],k,f){g.save();g.translate(x,y-4*k);g.rotate(-.06*f);rect(ink,-62*k,-7*k,124*k,13*k);rect('#a07d58',-60*k,-5*k,120*k,9*k);g.restore()},
  stove([x,y],k){rect(ink,x-24*k,y-42*k,48*k,50*k);rect('#4a5262',x-22*k,y-40*k,44*k,46*k);rect('#ff8a3c',x-12*k,y-14*k,24*k,13*k);rect(ink,x+6*k,y-66*k,10*k,26*k);if(!calm)World.soft(g,x+11*k,y-76*k,14*k,14*k,'#d8d4cc',.5)},
  door([x,y],k,f,p,q){SagaView.door?.(v,x-4*f,p.y-10*k,.92*k,.1*f)},
  window([x,y],k){rect('#5a4034',x-24*k,y-40*k,48*k,46*k);rect('#cfe0e2',x-19*k,y-35*k,17*k,36*k);rect('#cfe0e2',x+2*k,y-35*k,17*k,36*k)},
  roof([x,y],k){poly(ink,x-64*k,y,x-40*k,y-34*k,x+40*k,y-34*k,x+64*k,y);for(let i=0;i<8;i++)rect(i%2?'#5f7484':'#4c5e6c',x-44*k+i*11*k,y-28*k,10*k,24*k)},
  shelf([x,y],k){rect('#6b533f',x-44*k,y-6*k,88*k,8*k);for(let i=0;i<4;i++)rect(['#e6dcc4','#5d8a8c','#d6a24a','#c25a44'][i],x-36*k+i*19*k,y-24*k,13*k,18*k)},
  sandwich([x,y],k){poly('#e8c98c',x-11*k,y-2*k,x+11*k,y-6*k,x+11*k,y-12*k,x-11*k,y-9*k);line('#7aa65a',2.6*k,x-10*k,y-3*k,x+11*k,y-6*k)},
  tree([x,y],k){poly('#b8623f',x-10*k,y-12*k,x+10*k,y-12*k,x+7*k,y+4*k,x-7*k,y+4*k);line('#6b4a30',2.6*k,x,y-12*k,x+1*k,y-44*k);for(const [a,b] of [[-7,-34],[8,-39],[-5,-47],[7,-52]]){line('#6b4a30',1.4*k,x,y+b*.8*k,x+a*k,y+b*k);g.fillStyle='#8fb85c';g.beginPath();g.ellipse(x+a*1.3*k,y+b*k,5.4*k,3*k,a>0?-.5:.5,0,7);g.fill()}},
  tea([x,y],k){rect('#fff8e6',x-4*k,y-8*k,9*k,8*k)},
  lantern([x,y],k){World.soft(g,x,y+12*k,60*k,60*k,'#ffc46a',.6);rect('#7a2a22',x-7*k,y+2*k,14*k,3*k);rect('#ffe6a8',x-6*k,y+5*k,12*k,14*k);rect('#7a2a22',x-7*k,y+19*k,14*k,3*k)}
 }
 let world=null,roll=0
 const add=(id,q)=>{tales[id]=q},own=s=>tales[s.world.at]||{}
 const prop=(s,k)=>own(s).props?.[k]||(typeof Props!=='undefined'&&typeof Props[k]==='function'?Props[k]:null)
 function backdrop(ctx,w,h,c,s,ticks,q){
  world=s;g=ctx;W=w;H=h;cam=c;t=ticks;kit={...kit,...q};v=tools()
  const m=Arenas.maps[s.map],sky=own(s).sky?.(s,s.saga.b)||{},k=typeof sky==='string'?sky:sky.k||m.sky,night=sky.night??!!m.night
  // A road that moves under everybody: the chapter tells how far the world has slid.
  roll=sky.x||0
  World.backdrop(g,W,H,roll?{...cam,x:cam.x+roll}:cam,k,night,t,kit.dpr,calm,kit.tall,m.w/2)
  own(s).far?.(v,s,s.saga.b)
 }
 const crowded=q=>q.k&&!q.small?[q.x,(q.w||80)]:null
 function behind(s){
  v=tools();const busy=s.saga.props.map(crowded).filter(Boolean)
  if(!(typeof own(s).bare==='function'?own(s).bare(s):own(s).bare))World.behind(g,v.l,v.r,x=>Saga.floorAt(s,x),(x,half)=>busy.some(([a,m])=>abs(a-x)<m+half*.5))
  if(!quietAir(s))Life.behind(g,s,Arenas.maps[s.map].sky,v.l,v.r,t,calm)
  own(s).behind?.(v,s,s.saga.b)
  for(const c of s.saga.cones)beam(c)
  for(const q of s.saga.props)if(!q.front&&!q.mid&&q.x>v.l-300&&q.x<v.r+300)thing(q,s)
 }
 function thing(q,s){const f=prop(s,q.k);if(!f)return;g.save();f(v,q,s);g.restore();g.globalAlpha=1
  // What the scarf may take glints a little when a hero is close.
  if(q.silk&&!q.got&&!calm&&s.players.some(p=>s.roster[p.id]&&hypot(p.x-q.x,p.y-q.y)<330))World.soft(g,q.x,q.y-(q.high??18),(q.w||30)+18,(q.h||30)+14,'#ffd98a',.16+.1*sin(t/11))}
 // Whoever is no person: drawn from the shared shelf of things, by the pose it is in.
 function beast(p){Props[p.look]?.(v,{x:p.x,y:p.y,f:p.f,s:1.15,run:abs(p.vx)>.5||p.ground<0,st:p.pose})}
 // A floor of a chapter may bring its own look. True when it has been drawn.
 function solid(ctx,q,s){if(!q.look){const f=own(s).solid;if(!f)return false;g=ctx;g.save();const done=f(v,q,s);g.restore();g.globalAlpha=1;return !!done}if(q.look==='none')return true;const f=prop(s,q.look);if(!f)return false;g=ctx;g.save();f(v,{...q.q,x:q.x,y:q.y},s);g.restore();g.globalAlpha=1;return true}
 function beam(c){
  const seen=min(1,c.n/30),col=seen>.5?'#ff9a5a':'#ffe6a0',q=g.createRadialGradient(c.x,c.y,8,c.x,c.y,c.len);q.addColorStop(0,col+'aa');q.addColorStop(.7,col+'44');q.addColorStop(1,col+'00')
  g.fillStyle=q;g.beginPath();g.moveTo(c.x,c.y);g.arc(c.x,c.y,c.len,c.a-c.half,c.a+c.half);g.closePath();g.fill()
  if(seen){g.strokeStyle='#ff5a3c';g.lineWidth=4;g.beginPath();g.arc(c.x,c.y,20,-PI/2,-PI/2+PI*2*min(1,c.n/60));g.stroke()}
 }

 // ---- Hazards and telegraphs in front of the scenery
 const skin={snow:'#eaf4ff',whip:'#a8d878',spear:'#a8d878',crate:'#a5774f',fire:'#ff7a2e',ember:'#ff9a3c',coal:'#ff6a2e',bolt:'#dfe9ff',icicle:'#bfe8ff',signal:'#ff3b4e',beam:'#ff8a3c',wave:'#ffd691',mark:'#ff3b4e',lane:'#ff3b4e'}
 function hazard(h){
  const c=skin[h.k]||'#ff3b4e',on=h.age>=h.warn,k=min(1,h.age/max(1,h.warn)),floorY=h.y+h.h,x=h.x-h.w/2
  if(h.k==='wave'){if(on)poly(c,h.x-22,floorY,h.x-6*Math.sign(h.vx),h.y-6+sin(t)*4,h.x+22,floorY);return}
  if(!on){
   g.globalAlpha=.2+.3*k;rect(c,x,h.k==='lane'||h.k==='beam'?h.y:floorY-8,h.w,h.k==='lane'||h.k==='beam'?h.h:12);g.globalAlpha=1
   if(h.k==='lane'||h.k==='beam'){g.globalAlpha=.7;rect('#fff',x,h.y,h.w*k,3);rect('#fff',x,floorY-3,h.w*k,3);g.globalAlpha=1;return}
   g.strokeStyle='#ff3b4e';g.lineWidth=4;g.beginPath();g.ellipse(h.x,floorY,h.w/2+30*(1-k),9+6*(1-k),0,0,PI*2);g.stroke()
   if(h.k==='crate'){const y=floorY-(1-k*k)*620;rect(ink,h.x-22,y-46,44,44);rect(c,h.x-19,y-43,38,38);kit.line('#6d4425',4,h.x-16,y-40,h.x+16,y-8)}
   if(h.k==='snow')for(let i=0;i<9;i++)World.soft(g,x+hash(i)*h.w,floorY-(1-k*k)*(230+hash(i+5)*90)-12,26,20,c,.8)
   if(['ember','coal','icicle'].includes(h.k)){const y=floorY-(1-k*k)*620;if(h.k==='icicle')poly(c,h.x-11,y-46,h.x+11,y-46,h.x,y);else{glow(h.x,y-14,60,c,.7);disc(h.x,y-14,15,h.k==='coal'?ink:c);disc(h.x,y-14,8,'#ffe07a')}}
   return
  }
  if(!h.dmg)return
  if(h.k==='whip')return
  if(h.k==='fire'&&h.w>150){for(let i=0;i<4;i++)World.fire(g,x+22+i*(h.w-44)/3,floorY+4,.8+.35*hash(i+2),i+3);World.soft(g,h.x,floorY,h.w*.7,30,'#ffb14a',.9);return}
  if(h.k==='snow'){const k=(h.age-h.warn)/h.live;g.globalAlpha=1-k*.6;for(let i=0;i<16;i++)World.soft(g,x+hash(i)*h.w,floorY-20-hash(i+30)*110*(1-k),34+hash(i+8)*30,26,'#f4f9ff',.8);g.globalAlpha=1;return}
  if(h.k==='bolt'){kit.line('#ffffff',9,h.x-20,-400,h.x+22,floorY-300,h.x-16,floorY-170,h.x+8,floorY);kit.line(c,4,h.x-20,-400,h.x+22,floorY-300,h.x-16,floorY-170,h.x+8,floorY)}
  else if(h.k==='beam'){rect(c,x,h.y,h.w,h.h);rect('#fff3c0',x,h.y+11,h.w,h.h-22)}
  else if(h.k==='spear'){const up=min(1,(h.age-h.warn+1)/3);for(let i=-1;i<2;i++)poly(i?'#6fae5a':c,h.x+i*17-8,floorY,h.x+i*21,floorY-(i?92:140)*up,h.x+i*17+8,floorY)}
  else if(h.k==='crate'){for(let i=0;i<5;i++)rect(i%2?'#6d4425':c,h.x-40+i*17,floorY-12-(h.age-h.warn)*(2+i%3),15,9)}
  else if(h.k!=='mark'){glow(h.x,floorY-60,150,c,.6);poly(c,x,floorY,h.x-10,h.y+20,h.x,h.y-20*sin(t),h.x+12,h.y+26,x+h.w,floorY);poly('#ffe07a',x+16,floorY,h.x,h.y+h.h*.4,x+h.w-16,floorY)}
 }

 // Furniture with somebody behind it (`back` on the person, `mid` on the thing) and heroes in front.
 function middle(s){for(const q of s.saga.props)if(q.mid&&q.x>v.l-q.w&&q.x<v.r+q.w)thing(q,s)}
 function front(s){
  const q=s.saga;v=tools()
  for(const h of q.haz)if(!prop(s,'haz_'+h.k))hazard(h);else prop(s,'haz_'+h.k)(v,h,s)
  for(const o of q.props)if(o.front&&o.x>v.l-300&&o.x<v.r+300)thing(o,s)
  own(s).front?.(v,s,q.b)
  for(const f of q.food){glow(f.x,f.y-14,46,'#ffd691',.5);disc(f.x,f.y-10,15,ink);g.fillStyle='#fff3d8';g.beginPath();g.arc(f.x,f.y-10,13,PI,0);g.fill();rect('#ffb45e',f.x-13,f.y-10,26,7)}
  if(q.wall&&!own(s).wall)fire(q.wall.x);else if(q.wall)own(s).wall(v,q.wall,s)
  for(const p of s.players){if(p.give&&!p.dead)held(p,s);if(p.palm)palm(p)}
  if(q.on&&!own(s).noedge)for(const [x,d] of [[q.l,1],[q.r,-1]])for(let i=0;i<5;i++){g.globalAlpha=.16+.1*sin(t/9+i);rect('#ffd98a',x-(d<0?4:0),-200+i*170,4,120)}
  g.globalAlpha=1
 }
 function fire(x){glow(x,520,320,'#ff6a24',.6);g.fillStyle='#ff5a1f';g.beginPath();g.moveTo(x-1400,900);g.lineTo(x-1400,-300);for(let y=-300;y<900;y+=40)g.lineTo(x+sin(y/50+t/6)*14+(y+300)*.05,y);g.lineTo(x+60,900);g.fill()}
 // Somebody holds out the end of a scarf and waits.
 function held(p,s){
  const c=p.id<4?kit.colors?.[p.id]||'#ff5a3c':'#ff5a3c',x=p.x+p.f*22,y=p.y-p.h*.66,w=calm?0:sin(t/10)*4,k=.5+.5*sin(t/14)
  World.soft(g,x+p.f*14,y+6,46,38,'#ffd98a',.3+.2*k);line('#5a1420',8,p.x+p.f*8,y+4,x,y+2,x+p.f*20,y+10+w);line(c,5,p.x+p.f*8,y+3,x,y,x+p.f*20,y+8+w)
 }
 // The open hand: the end lies on it.
 function palm(p){const c=kit.colors?.[p.id]||'#ff5a3c',x=p.x+p.f*24,y=p.y-p.h*.62,w=calm?0:sin(t/12)*3;World.soft(g,x,y,30,24,c,.35);line('#5a1420',7,x-p.f*10,y-2,x+p.f*4,y+1,x+p.f*16,y+13+w);line(c,4.4,x-p.f*10,y-3,x+p.f*4,y,x+p.f*16,y+12+w)}
 // Nothing stands before the lens while anybody could be hit behind it.
 const danger=s=>s.saga.on||own(s).clear||!!s.scene||s.roster.length>1||s.players.some(p=>p.team===1&&!p.dead&&abs(p.x-cam.x)<1100)
 const quietAir=s=>{const f=own(s).still;return typeof f==='function'?f(s,s.saga.b):f}
 const lens=s=>quietAir(s)?0:World.front(g,roll?{...cam,x:cam.x+roll}:cam,danger(s))
 // Marks over a foe that is about to strike, a cracked boss, someone hiding.
 function mind(p){
  if(p.npc)return
  const y=p.y-p.h-30
  if(p.warn>0){const k=1+.25*sin(t/2);kit.label('!',p.x,y,44*k,p.poiseMax?'#ff3b4e':'#ffd23f')}
  if(p.stance){kit.label('CZEKA',p.x,y+18,14,'#8ff4ff')}
  if(p.broken)for(let i=0;i<4;i++){const a=t/9+i*PI/2;kit.label('★',p.x+cos(a)*34,y+8+sin(a)*8,19,'#ffd23f')}
 }

 // ---- Headgear and people
 const shapes={},path=d=>d.length>60&&/\.\d{4}/.test(d)?new Path2D(d):shapes[d]||=new Path2D(d) // shapes bent by the wind are new every frame
 function hat(k,x,y,f,s,c,on=g){
  g=on
  // Headgear is a silhouette with a single line of colour. Paths are drawn facing right around the middle of the head.
  const dark=Figure.mix('#1b1522',c,.12),low=Figure.mix(c,'#15101b',.42),w=sin(t/9)*1.5
  g.save();g.translate(x,y+({straw:-2.6,helm:-.4}[k]??1.5)*s);g.scale(f*s*1.13,s*1.13)
  const F=(c,d)=>{g.fillStyle=c;g.fill(path(d))},T=(c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke(path(d))}
  if(k==='hood'){F(low,'M-10 11Q-13 -2 -8 -9Q-1 -15 7 -9Q3 -8 3 -4Q-3 -2 -3 4Q-4 9 -1 12Z');F(low,'M-7 -9Q-15 -12 -18 -6Q-13 -7 -9 -2Z');T(c,1,'M-8 -9Q-1 -14.6 7 -9')}
  else if(k==='helm'){F(dark,'M-9 0Q-10 -11 0 -12Q9 -11 10 -2Q4 -4 -9 0ZM-9 -1Q-15 4 -14 10Q-9 9 -7 5Z');T('#fff4e066',.9,'M-8 -6Q-5 -11.4 1 -11.6');F(c,'M4 -9Q2 -17 9 -23Q6 -16 8.6 -9Z');F(c,'M4 -9Q-1 -16 -1 -23Q3 -17 7 -9Z');T(c,1.4,'M-11 0Q0 -5 13 -1')}
  else if(k==='straw'){F('#8f7648','M-21 0Q-8 3 0 3Q8 3 21 0L0 -4Z');F('#c4a56b','M-21 0Q-6 -7 0 -16Q6 -7 21 0Q0 -4 -21 0Z');T(c,1.3,'M-10.5 -5.4Q0 -8.6 10.5 -5.4')}
  else if(k==='horns'){F('#d8ccb4','M-6 -7Q-15 -10 -15 -23Q-11 -14 -2 -11Z');F('#d8ccb4','M6 -7Q15 -10 15 -23Q11 -14 2 -11Z');F(dark,'M-9 -2Q-8 -12 0 -12Q8 -12 9 -2Q0 -5 -9 -2Z');T(c,1.4,'M-8.6 -2.6Q0 -5.6 8.6 -2.6')}
  else if(k==='ninja'){F(c,`M-7 -5Q-14 ${-7+w} -20 ${-4+w}Q-14 ${-4+w} -7 -2Z`);F(low,`M-7 -4Q-12 ${w-1} -17 ${4-w}Q-11 ${1-w} -6 -1Z`);T(c,2.4,'M-7.6 -3.6Q0 -6.4 7.8 -3.8');F('#e8eef6','M2.4 -6.4L7.6 -5L7.4 -2.4L2.4 -3.6Z')}
  else if(k==='cap'){F(dark,'M-9 -3Q-10 -11 -1 -12Q8 -12 9 -5Q15 -4 16 -1.6Q8 -3.6 -9 -3Z');T(c,1.4,'M-8.8 -4.4Q0 -6.4 9 -5.2')}
  else if(k==='plume'){F(low,`M-5 -7Q-14 ${-10+w} -25 ${-4+w}Q-15 ${-5+w} -7 -3Z`);F(c,`M-4 -8Q-13 ${-19+w} -27 ${-17+w}Q-15 ${-12+w} -6 -5Z`);F(c,`M-2 -9Q-8 ${-23+w} -20 ${-28+w}Q-11 ${-18+w} -5 -7Z`);T(c,1.5,'M-7.6 -3.4Q0 -6.4 7.8 -3.6')}
  else if(k==='crow'){F(dark,'M-9 8Q-13 -4 -18 -8Q-11 -8 -9 -10Q-12 -14 -12 -18Q-6 -13 0 -12Q8 -12 9 -3Q17 -1 20 6Q13 3 7 4Q2 -2 -3 1Q-5 5 -9 8Z');T(c,1,'M9 -3Q16 -1 20 6');F('#f6ead2','M2 -3.6Q6 -4 8 -1.4Q4 -1.6 2 -3.6Z')}
  else if(k==='crown'){F('#c9a24a','M-9 -4L-13 -18L-6 -10L0 -24L6 -10L13 -18L9 -4Q0 -8 -9 -4Z');T('#fff0c0',.8,'M-12 -16L-6 -9L0 -22');T('#7a5a1e',1,'M-9 -4Q0 -8 9 -4')}
  else if(k==='bun'||k==='kid'||k==='beard'){}
  else if(k==='_bun'){F('#cfc6bf','M-8 4Q-11 -10 0 -9.6Q7 -9 8 -3Q0 -6 -3 -1Q-4 3 -8 4Z');F('#cfc6bf','M-11 -8a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0Z');T(c,1.2,'M-13 -12L-1 -5')}
  else if(k==='kid')F(low,'M-9 0Q-11 -8 -8 -11Q-6 -9 -5 -10Q-4 -15 0 -16Q0 -12 2 -11Q6 -14 9 -13Q7 -9 9 -4Q0 -8 -9 0Z')
  else if(k==='beard'){F('#e2dcd0','M-1 5Q5 6 8 3Q9 13 5 22Q-2 15 -1 5Z');F('#e2dcd0','M-8 4Q-11 -9 0 -9.4Q-4 -4 -5 0Q-6 3 -8 4Z')}
  g.restore()
 }
 function portrait(c,col,k,who,mood='',talk=0){
  // A medallion: the fighter as in the game, lit from behind in the colour of the clan.
  const old=[g,t],lit=Figure.light('#1c2a4a',0,3);g=c.getContext('2d');t=0;g.clearRect(0,0,150,150);g.save();g.beginPath();g.arc(75,75,70,0,PI*2);g.clip()
  const q=g.createRadialGradient(75,62,6,75,75,80);q.addColorStop(0,Figure.mix(col,'#fff4e0',.35));q.addColorStop(.5,Figure.mix(col,'#0b0e16',.35));q.addColorStop(1,'#0b0e16');g.fillStyle=q;g.fillRect(0,0,150,150)
  const z=3.9,pose=[...Poses.idle];pose[3]=16;pose[4]=30;pose[5]=-14;pose[6]=6;const at={x:0,y:0,h:66*z,f:1,vx:0,vy:0},h=Poses.joints(pose,at,0,0)[0];at.x=70-h[0];at.y=66-h[1];const pts=Poses.joints(pose,at,0,0),n=pts[1]
  Figure.paint(g,pts,{k:z,f:1,col,hat:k,ticks:talk===2?14:40,id:seed(who||k),who,mood,talk:talk?1:0,calm:1,chain:Array.from({length:7},(_,i)=>({x:n[0]-i*9*z,y:n[1]+(i*1.2+sin(i)*2)*z})),hatter:k&&(()=>hat(k,pts[0][0],pts[0][1],1,z*.89,col,g))})
  g.restore();g.strokeStyle='#dcb871';g.lineWidth=3.5;g.beginPath();g.arc(75,75,71,0,PI*2);g.stroke();[g,t]=old;Figure.light(...lit)
 }


 // ---- HUD in screen space. The view belongs to the world: bars show up when there is something to lose.
 let seen=[],fade=0,quietly=0
 // A tip never hides behind a thumb and never leaves the glass: beside the buttons on a wide phone, high up on an upright one.
 function hint(ui,L,text,said,u){
  if(!text)return
  const m=max(22*u,17),tall=H>W,low=ui.touch&&said&&!tall,left=low&&document.getElementById('touch').classList.contains('lefty')
  const x=low?W*(left?.66:.34):W/2,y=H*(!ui.touch?.8:tall?.2:low?.9:.27),room=W*(low?.6:.9);g.font=Look.font(m)
  const rows=[''];for(const w of text.split(' ')){const n=rows.length-1,t=(rows[n]+' '+w).trim();if(rows[n]&&g.measureText(t).width>room)rows.push(w);else rows[n]=t}
  const wide=max(...rows.map(r=>g.measureText(r).width))+90*u,top=y-(rows.length-1)*m*(low?1.2:0)
  Look.band(g,x-wide/2,top-m*1.15,wide,m*(.55+1.2*rows.length));rows.forEach((r,i)=>L(r,x,top+i*m*1.2,m,'#ffe08a'))
 }
 function hud(s,me,u,ui,colors){
  g=ui.g;W=ui.W;H=ui.H;t=ui.t;kit={...kit,...ui,colors};v=tools()
  const q=s.saga,L=ui.label,bosses=s.players.filter(p=>p.boss&&!p.dead&&p.named),busy=['talk','menu','lost'].includes(s.phase)&&!s.talk?.wait||q.veil&&(q.veil.t>0||!!q.veil.again)
  own(s).screen?.(v,s,q.b)
  const hurt=s.players.some(p=>s.roster[p.id]&&p.hp<p.max-1),fight=q.on||hurt||s.players.some(p=>p.team===1&&!p.meek&&!p.dead&&abs(p.x-cam.x)<700)
  fade=max(0,min(1,fade+(fight&&!busy&&!own(s).nobars?.(s,q.b)?.06:-.02)))
  if(fade){g.globalAlpha=fade;s.roster.forEach((r,i)=>{
   const p=s.players.find(q=>q.id===r.id),bw=min(170*u,W*.28),x=i?W-14-bw-ui.safe.r:14+ui.safe.l,y=12+ui.safe.t,k=p&&!p.dead?max(0,p.hp/p.max):0,old=max(k,ui.lag[r.id]??1)
   Look.bar(g,{x:i?x-6*u:x+6*u,y:y+3,w:bw,h:8*u,k,old,rage:p?p.rage/100:0,col:colors[i],flip:!!i,hot:k<.25&&t%20<10,pulse:t%14<7})
   if(s.roster.length>1||p?.dead)L(r.name+(p?.dead?' wraca za '+Math.ceil((p.back||420)/60):''),i?x+bw:x,y+36*u,13*u,cream,i?'right':'left')
  });g.globalAlpha=1}
  if(!busy)bosses.slice(0,2).forEach((p,i)=>{
   const d=Saga.def(s,p),solo=ui.touch&&s.roster.length<2,bw=solo?min(W*.4,520*u):min(W*.5,620*u)/(bosses.length>1?1.15:1),x=W/2-bw/2,y=(ui.touch?ui.safe.t+26*u+(s.roster.length>1?64*u:8):H-46*u)+(ui.touch?i:-i)*42*u,k=max(0,p.hp/p.max),bx=solo?W-bw-16-ui.safe.r:x
   Look.bar(g,{x:bx,y,w:bw,h:10*u,k,col:d.col});for(let j=1;j<(d.phases?.length||1);j++)rect(ink,bx+bw*j/d.phases.length-1,y,2,10*u)
   if(p.poiseMax)rect(p.broken?(t%10<5?'#fff':'#dcb871'):'#dcb871',bx+7*u,y+14*u,(bw-7*u)*(p.broken?p.broken/210:max(0,p.poise/p.poiseMax)),3*u)
   L(p.broken?'Odsłania się!':d.title,bx+2,y-9*u,(p.broken?19:22)*u,p.broken?'#dcb871':cream,'left')
  })
  if(q.tip&&!card&&q.time<q.tipAt&&s.phase==='fight')hint(ui,L,Lang.t(Saga.tales[s.world.at].tips[q.tip]||''),!!q.say,u)
  if(!busy&&!calm&&q.goal!==undefined&&q.goal!==null)arrow(s,me,u)
  if(q.card&&q.card.at!==shownCard){shownCard=q.card.at;card={t:Lang.t(q.card.a),s:q.card.b?Lang.t(q.card.b):'',life:210,max:210,land:1}}
  if(!q.card)shownCard=-1
  if(card&&!busy){const k=card.life/card.max;card.life--;g.globalAlpha=min(1,k*6,(1-k)*8);landing(L,u,k);g.globalAlpha=1;if(card.life<=0)card=null}
  if(s.phase==='intro'){g.globalAlpha=min(1,s.wait/40);rect('#05060d',0,0,W,H);g.globalAlpha=1}
  if(s.phase==='lost'){rect('#0b0e16cc',0,0,W,H);Look.rule(g,W*.25,H*.47+14*u,W*.5,2,Look.red);L('Wstań',W/2,H*.47-4*u,80*u,cream,'center',null)}
  if(['talk','menu'].includes(s.phase)){rect(ink,0,0,W,H*.055);rect(ink,0,H*.945,W,H*.055)}
  talked=q.say&&!busy?bubble(s,q.say,u)||talked:0
  // While a scene only plays: any button makes it play faster.
  waited=q.still===1&&s.phase==='fight'?waited+1:0
  if(waited>90&&waited<330&&!busy){g.globalAlpha=.55*min(1,(waited-90)/20,(330-waited)/20);for(const d of [0,13])poly(cream,W-46*u+d*u,26*u,W-46*u+d*u,42*u,W-34*u+d*u,34*u);g.globalAlpha=1}
  if(q.cue&&!busy)press(s,me,q.cue,L,u)
  const c=q.veil;if(c){const top=c.again?40:30,k=c.t<top?c.t/(top*.8):(top+28-c.t)/26;g.globalAlpha=max(0,min(1,k));rect(c.col||'#05060d',0,0,W,H);g.globalAlpha=1;if(c.again&&c.line&&c.t>14&&c.t<56)L(Lang.t(c.line),W/2,H*.5,24*u,cream)}
 }
 let shownCard=-1
 function arrow(s,me,u){
  const p=s.players.find(q=>q.id===max(0,me))||s.players[0],still=abs(p.vx)<.5&&!s.saga.say&&!s.saga.on;quietly=still?quietly+1:0
  if(quietly<(s.saga.goal<p.x?120:300)||abs(s.saga.goal-p.x)<200)return
  const d=s.saga.goal>p.x?1:-1,X=d>0?W-(kit.touch?W*.46:30):30,Y=H*.48,k=sin(t/14)*4*u;g.globalAlpha=.85;for(const [c,m] of [[ink,7],['#ffd98a',3]])line(c,m*u,X-d*7*u+d*k,Y-13*u,X+d*4*u+d*k,Y,X-d*7*u+d*k,Y+13*u);g.globalAlpha=1
 }
 // ---- What is said over the play sits above whoever says it.
 const spot=(x,y)=>{const c=typeof BrawlView!=='undefined'?BrawlView.cam():cam;return [W/2+(x-c.x)*c.z,H/2+(y-c.y)*c.z]}
 const near=p=>abs(p.x-cam.x)
 function speaker(s,who,by){
  const all=s.players.filter(p=>!p.dead&&!p.hide)
  return all.find(q=>q.id===by&&(who==='ja'?s.roster[q.id]:q.kind===who||q.tag===who))||(who==='ja'?all.find(q=>q.id===0):who==='ty'?all.find(q=>q.id===1)||all.find(q=>q.id===0):all.filter(q=>q.kind===who||q.tag===who).sort((a,b)=>near(a)-near(b))[0])||(who!=='ja'&&all.find(q=>q.id===by))
 }
 function mouth(s,who,by){
  const p=speaker(s,who,by)
  if(p)return spot(p.x,p.y-p.h-34)
  const o=s.saga.props.find(o=>o.who===who);return o?spot(o.x,o.y-(o.high??60)-30):null
 }
 function wrap(text,w){const out=[''];for(const q of text.split(' ')){const n=(out.at(-1)+' '+q).trim();if(g.measureText(n).width>w&&out.at(-1))out.push(q);else out[out.length-1]=n}return out}
 const tell=(s,x)=>x.replace('{ja}',s.roster[0].name).replace('{ty}',s.roster[1]?.name||s.roster[0].name)
 // ---- What a line sounds like. The hero's lines carry their feeling with them. For the others a word decides first, then the punctuation.
 const tones=[
  ['fear',/ratunk|pomocy|spad(am|nę|niesz|nie)|lecę!|boję|bał[ae]?m|uważaj|uciekaj/i],['anger',/precz|zabier|oddaj|dość|won |przestań|złodziej|kradn|wynoś|nie pozwol|nie wolno|kłam/i],
  ['joy',/ha ha|haha|hura|brawo|świetn|cudown|pięk|dziękuj|dzięki|kocham|gratul|nareszcie|udało|wspaniał|zdrowie|sto lat|cieszę/i],['sad',/przeprasz|żałuj|tęskn|płacz|umar|nie wróci|zostawi|samotn|szkoda|smutn|żegnaj|pożegna|nikt nie/i],
  ['tired',/zmęcz|śpi|spać|ziew|stara jestem|stary jestem|kolan|od rana/i],['sly',/promocj|taniej|zniżk|dyskret|między nami|nie słysza|cena|płaci|założy|za darmo|interes/i]]
 const heard=new Map()
 function tone(text){
  if(heard.has(text))return heard.get(text)
  const hit=tones.find(q=>q[1].test(text)),m=hit?hit[0]:/\?!|!\?/.test(text)?'awe':/\.\.\.|…/.test(text)?'sad':/!/.test(text)?'joy':/\?/.test(text)?'ask':'hum'
  heard.set(text,m);return m
 }
 // Who speaks right now, how it sounds and whether the mouth still moves.
 function voice(s){
  const q=s.saga?.say,talk=s.phase==='talk'&&!s.talk?.wait&&s.talk,line=talk?Saga.lines(s,talk.key)?.[talk.i]:q&&Saga.lines(s,q.k)?.[q.i];if(!line||line[0]==='opis')return null
  const p=speaker(s,line[0],q?.by),n=talk?talk.age:q.t
  return {who:line[0],p,mood:line[2]||tone(line[1]),open:n<16+line[1].length*1.5}
 }
 const seed=who=>[...String(who||'')].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7)
 const souls={Olek:'olek',Iga:'ja'}
 // Whose face a body wears. The hero may be somebody else for one story.
 const self=(s,p)=>p.kind||(p.id===0?souls[Saga.look(s,'ja').name]||'ja':'ty')
 // Somebody out of sight still has a face beside the words.
 const heads=new Map()
 function head(s,who,mood='',talk=0){
  const q=Saga.look(s,who);if(!q)return
  const key=who+mood+talk+q.name;let c=heads.get(key)
  if(!c){if(heads.size>40)heads.delete(heads.keys().next().value);c=document.createElement('canvas');c.width=c.height=150;portrait(c,who==='ja'?BrawlView.colors[0]:who==='ty'?BrawlView.colors[1]:q.col,q.hat,souls[q.name]||who,mood,talk);heads.set(key,c)}
  return c
 }
 function face(s,who,x,y,u,mood,talk){
  const c=head(s,who,mood,talk);if(!c)return
  World.soft(g,x,y,40*u,40*u,'#0a0612',.5);g.drawImage(c,x-32*u,y-32*u,64*u,64*u)
 }
 // Whether the words lie where a hint would, and how long the picture has been playing by itself.
let talked=0,waited=0
function bubble(s,q,u){
  const [who,text,felt]=Saga.lines(s,q.k)?.[q.i]||[];if(!text)return
  const at=who==='opis'?null:mouth(s,who,q.by)||[-60,H*.42],size=max(16,19*u)
  g.font=Look.font(size);const rows=wrap(tell(s,Lang.t(text)),min(W*.5,330*u)),w=max(...rows.map(r=>g.measureText(r).width))+30*u,h=rows.length*size*1.22+16*u
  const room=kit.touch&&W>H?W*.62:W-10,side=at&&at[0]>room*.5?1:-1,talking=q.t<16+text.length*1.5,x=at?max(w/2+10+(side<0?54*u:0),min(room-w/2-(side>0?54*u:0),at[0])):W/2,y0=at?max(h+16*u,min(H*.72,at[1]-12*u)):H*.3,k=calm?1:min(1,q.t/7)
  // Never under the pause button.
  const y=at&&abs(x-W/2)<w/2+34*u&&y0-h<64*u?h+64*u:y0
  g.save();g.globalAlpha=k;g.translate(x,y);g.scale(.9+.1*k,.9+.1*k)
  if(!at)World.soft(g,0,-h/2,w*.7,h,'#0a0612',.7)
  else{g.fillStyle='#0a061288';g.beginPath();g.roundRect(-w/2+2,-h+4,w,h,10*u);g.fill();g.fillStyle='#fbf0d8';g.beginPath();g.roundRect(-w/2,-h,w,h,10*u);g.fill();const d=max(-w/2+18*u,min(w/2-18*u,at[0]-x));poly('#fbf0d8',d-8*u,-1,d+8*u,-1,d,10*u)}
  if(at)face(s,who,side*(w/2+20*u),-h/2,u,felt||tone(text),talking?1+(q.t/5|0)%2:0)
  g.font=Look.font(size);g.textAlign='center';g.fillStyle=at?'#2a1a22':'#fff0c4';rows.forEach((r,i)=>g.fillText(r,0,-h+size*1.05+7*u+i*size*1.22));g.restore();g.globalAlpha=1
 }
 // One short word at the hero says which gesture is wanted. The button on a phone breathes along.
 const gestures={tap:'SZARFA',hold:'SZARFA: trzymaj',spin:'SZARFA: przytrzymaj i puść',palm:'Stój i trzymaj SZARFĘ',go:'Puść'}
 function press(s,me,k,L,u){
  const h=s.saga;if(kit.touch&&h.tip&&!card&&h.time<h.tipAt)return // One instruction at a time.
  const p=s.players.find(q=>q.id===max(0,me)&&!q.dead)||s.players[0],[x,y]=spot(p.x,p.y+36),b=calm?0:sin(t/9)*2*u
  L(gestures[k]||k,max(110*u,min(W-110*u,x)),y+b,max(15,17*u),'#ffe08a')
  if(!kit.touch){const X=max(110*u,min(W-110*u,x)),Y=y+b+18*u;g.fillStyle='#fbf0d8';g.beginPath();g.roundRect(X-12*u,Y-12*u,24*u,24*u,5*u);g.fill();L('E',X,Y+6*u,16*u,'#2a1a22','center',null)}
 }
 // The name of a place settles over the view like the title of a chapter.
 function landing(L,u,k){
  const y=H*(!kit.touch?.27:W>H?.4:.2),size=min(50*u,W/card.t.length*1.15),w=min(W*.42,card.t.length*size*.42)*min(1,(1-k)*5),c=World.look()?.light||cream
  const q=g.createLinearGradient(W/2-w,0,W/2+w,0);q.addColorStop(0,c+'00');q.addColorStop(.5,c);q.addColorStop(1,c+'00')
  World.soft(g,W/2,y,W*.42,96*u,'#0a0612',.6);g.fillStyle=q;g.fillRect(W/2-w,y+22*u,w*2,2*u);g.fillRect(W/2-w*.6,y-size-14*u,w*1.2,1.4*u)
  L(card.t,W/2,y,size,'#fff6e0','center',null);if(card.s)L(card.s,W/2,y+50*u,17*u,c,'center',null)
 }

 // A side story that has just opened is mentioned once, under the name of the place.
 const told=new Set()
 function news(w){
  const d=!w.back&&Saga.doors(w).find(d=>d.side&&d.open&&!d.done&&!told.has(d.k));if(!d)return ''
  told.add(d.k);return Lang.t('Nowe w dzienniku')+': '+Lang.t(d.name)
 }
 function event(s,e){
  const c=Saga.tales[s.world.at],b=c?.beats[s.world.beat]
  if(e.t==='place'&&s.world.beat&&s.world.beat!==c.first)card={t:Lang.t(c.name),s:news(s.world),life:150,max:150,land:1}
  if(e.t==='name'){const d=Saga.def(s,{kind:e.k});if(d?.title)card={t:Lang.t(d.title),s:d.sub?Lang.t(d.sub):'',life:150,max:150,land:1}}
 }
 return {voice,head,tone,self,seed,add,beast,tools:()=>v,dress,backdrop,behind,middle,front,solid,lens,mind,hat,portrait,hud,event,spot,setCalm:v=>{calm=v;World.calm(v)},clear:()=>{card=null;fade=0;shownCard=-1}}
 return at&&kit.touch&&abs(y-h/2-H*.27)<h/2+24*u?1:0
})()
