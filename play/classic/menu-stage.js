// Figures outside the fight: they breathe on the menus, try on the looks from the road and act out the moves.
// Presentation only, on top of Poses and Figure.
const Stage=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,atan2,random}=Math
 // Same pairs of colours as the trails in brawl-view.js.
 const trails=[['#ff5a3c','#fffbe8'],['#ff6a24','#ffe07a'],['#7fd8ff','#f2fdff'],['#ff9ccf','#ffe3f2'],['#8f7bff','#f4f0ff'],['#e0a800','#fff3b8'],0,['#2a1840','#b48cff']]
 const dye=(n,t)=>n===6?[`hsl(${t*9%360} 95% 62%)`,'#ffffff']:trails[n]||trails[0]
 // A man standing at ease, before anyone attacks.
 const ease=()=>{const p=[...Poses.idle];[1,2,3,4,5,6,7,8,9,10].forEach((i,k)=>p[i]=[-4,6,-38,74,-24,20,24,-2,-22,-30][k]);return p}
 const make=o=>({x:0,y:0,f:1,k:1,col:'#ff5a3c',hat:'',id:0,cur:ease(),vel:Array(13).fill(0),act:null,mood:'ease',turn:0,face:null,roll:0,spin:0,nod:0,trail:[],pts:null,chain:null,...o})
 const moods={
  ease:(t,a)=>{const p=ease(),b=sin(t/24+a.id*2);p[1]+=b;p[2]+=a.nod-b*.8;p[3]+=b*2.4;p[4]+=b*3;p[5]-=b*1.5;return p},
  guard:(t,a)=>{const p=[...a.st.stand],b=sin(t/15+a.id*2);p[1]+=b*1.8;p[2]+=a.nod;p[4]+=b*4;p[6]-=b*4;p[7]+=b*1.6;p[9]-=b*1.2;return p},
  // Everybody wins and loses in their own way, the same as in a fight.
  win:(t,a)=>{const p=[...Poses.clip(a.st.win,a.since)],b=sin(t/17+a.id);p[1]-=b;p[3]+=b*3;p[4]+=b*4;return p},
  proud:(t,a)=>{const p=ease(),b=sin(t/22);p[1]=-5+b;p[2]=-8;p[3]=46;p[4]=-34+b*2;p[5]=-46;p[6]=46;p[7]=17;p[9]=-15;return p},
kneel:(t,a)=>{const p=[...Poses.clip(a.st.lose,a.since)],b=sin(t/20);p[1]+=b*2.4;p[2]+=b*2;return p}
 }
 function act(a,k,n=0){a.from=[...a.cur];a.act={k,age:-n}}
 // One tick of a body. wind pulls the loose cloth, floor lets a jump end.
 function step(a,t,wind=.3){
  a.st=Poses.styleOf(a.hat);if(a.was!==a.mood){a.was=a.mood;a.since=0}a.since++
  let exact=false,roll=a.spin?a.roll:a.roll*.7;a.turn0=0
  if(a.act){
   const m=Gear.moves[a.act.k],q=++a.act.age
   if(q>=m[2]+4)a.act=null
   else if(q>=0){const w=Poses.whirl(a.act.k,m,q);a.cur=Poses.strike(a.act.k,m,q,a.from,a.st,a.st.stand);a.turn0=w.turn;roll=w.roll;exact=true;smear(a,m,q)}
  }
  if(!exact){
   const to=typeof a.mood==='string'?(moods[a.mood]?.(t,a)||Poses.states[a.mood]||Poses.idle):a.mood
   const hip=Poses.hipOf(to);a.cur=a.cur.map((v,i)=>{const e=i===12?hip:to[i];a.vel[i]=(a.vel[i]+(e-v)*(a.rate||.2))*.62;return v+a.vel[i]})
   a.trail.splice(0,5)
  }
  a.roll=roll
  // Turning round goes through the front view, so nobody is ever mirrored in one frame.
  if(a.face!==null){const n=a.look??a.f;a.face+=(n-a.face)*.16;if(abs(a.face)>.02)a.f=a.face>0?1:-1;a.turn=Math.acos(min(1,abs(a.face)))*180/PI}
  a.pts=Poses.joints(a.cur,{x:a.x,y:a.y,h:66*a.k,f:a.f,vx:0,vy:0},a.turn0||(a.f<0?-1:1)*(a.turn||0),a.roll,0,0,0,a.st.body)
  cloth(a,t,wind)
 }
 function smear(a,m,q){
  const at=Poses.limb[a.act.k];if(!at||q<m[0]-4||q>m[1]+3)return void a.trail.splice(0,5)
  for(let i=1;i<5;i++){const u=max(0,q-1+i/4),w=Poses.whirl(a.act.k,m,u),j=Poses.joints(Poses.strike(a.act.k,m,u,a.from,a.st,a.st.stand),{x:a.x,y:a.y,h:66*a.k,f:a.f,vx:0,vy:0},w.turn,w.roll,0,0,0,a.st.body);a.trail.push([...j[at],...j[at-1]])}
  while(a.trail.length>24)a.trail.shift()
 }
 // The loose scarf: a chain of points hanging from the neck.
 function cloth(a,t,wind){
  const [x,y]=a.pts[1],k=a.k,n=a.long||9
  a.chain??=Array.from({length:n},(_,i)=>({x:x-a.f*i*6*k,y:y+i*k,ox:x-a.f*i*6*k,oy:y+i*k}))
  const dir=a.blow||-a.f
  a.chain.forEach((q,i)=>{if(!i){q.x=x;q.y=y;return}const vx=(q.x-q.ox)*.8,vy=(q.y-q.oy)*.8;q.ox=q.x;q.oy=q.y;q.x+=vx+dir*(.3+wind*1.5)*k*.5;q.y+=vy+(.5-wind*.24+sin(t/9-i*.8)*(.1+wind*.34))*k*.5})
  for(let e=0;e<3;e++)for(let i=1;i<n;i++){const o=a.chain[i-1],q=a.chain[i],dx=q.x-o.x,dy=q.y-o.y,d=hypot(dx,dy)||1,l=7.4*k;if(d>l){q.x=o.x+dx/d*l;q.y=o.y+dy/d*l}}
 }
 function ribbon(g,a,t){
  const q=a.trail,n=q.length-1;if(n<2)return
  const [edge,core]=a.paint||[a.flat?'#f0e7d3':a.col,'#fffbe8'];g.save()
  for(const [w,from,al,c] of [[1,0,.34,edge],[.6,.25,.55,edge],[.32,.5,.9,core]]){const s=from*n|0;g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.moveTo(q[s][0],q[s][1]);for(let i=s+1;i<=n;i++)g.lineTo(q[i][0],q[i][1]);for(let i=n;i>=s;i--){const u=w*(i-s)/(n-s||1);g.lineTo(q[i][0]+(q[i][2]-q[i][0])*u,q[i][1]+(q[i][3]-q[i][1])*u)}g.fill()}
  g.lineCap='round';g.strokeStyle=core;for(let i=n>>1;i<n;i++){g.globalAlpha=.7*i/n;g.lineWidth=11*a.k*(i/n)**2;g.beginPath();g.moveTo(q[i][0],q[i][1]);g.lineTo(q[i+1][0],q[i+1][1]);g.stroke()}
  g.restore()
 }
 // bare: the scarf is drawn by somebody else. flat: one colour, for the small signs.
 function paint(g,a,t,o={}){
  if(!a.pts)return;ribbon(g,a,t)
  Figure.paint(g,a.pts,{k:a.k,f:a.f,col:a.col,hat:a.hat,turn:a.turn0||(a.f<0?-1:1)*(a.turn||0),ticks:t,id:a.id,chain:o.bare||a.flat?null:a.chain,calm:a.calm,dead:a.dead,shut:a.shut,flat:a.flat||null,suit:a.suit||0,who:a.who||Figure.hero(a.hat),sway:sin(t/23)*3,mood:a.face0||({win:'joy',proud:'sly',kneel:'sad',guard:'focus',strut:'sly'})[a.mood]||'',
   hatter:a.hat&&!a.flat&&(()=>SagaView.hat(a.hat,a.pts[0][0],a.pts[0][1],a.f,a.k*.89,a.col,g))})
 }

 // ---- Knock-out effects from the road, the same seven as in a fight.
 function flourish(list,n,x,y,k){
  const many=(m,f)=>{for(let i=0;i<m;i++)list.push({x,y,vx:(random()-.5)*15*k,vy:(-random()*13-2)*k,r:(3+random()*3)*k,life:50+random()*30,g:.3*k,...f(i)})}
  const burst=(u,v,c,m,p)=>{for(let i=0;i<m;i++)list.push({x:u,y:v,vx:cos(i*PI*2/m)*p*k,vy:sin(i*PI*2/m)*p*k,r:3.4*k,col:c,life:36,g:.08*k})}
  if(!n)many(12,()=>({col:'#fff5df',r:3*k,life:26}))
  if(n===1)many(24,()=>({col:'#ffd23f',r:5*k}))
  if(n===2)many(56,i=>({col:['#ff5a3c','#43dcf0','#ffd23f','#b48cff','#8dff9a'][i%5],sq:1,g:.16*k}))
  if(n===3)many(32,()=>({col:'#f4f6ff',g:.05*k,vy:-random()*6*k,flat:1,life:80}))
  if(n===4){burst(x,y,'#fff8d8',10,4);burst(x,y,'#ffd23f',14,8)}
  if(n===5)many(18,()=>({col:'#cfe6ff',puff:1,r:(10+random()*12)*k,g:-.09*k,vx:(random()-.5)*4*k,vy:-random()*4*k}))
  if(n===6)[-1,0,1].forEach(j=>burst(x+j*70*k,y-(50+abs(j)*30)*k,['#ff5a3c','#ffd23f','#43dcf0'][j+1],18,6))
 }
 function parts(g,list){
  for(let i=list.length;i--;){const q=list[i];q.x+=q.vx;q.y+=q.vy;q.vy+=q.g;q.vx*=.96;q.vy*=.98;if(--q.life<0){list.splice(i,1);continue}
   g.globalAlpha=min(1,q.life/20)*(q.puff?.4:1);g.fillStyle=q.col;if(q.sq)g.fillRect(q.x,q.y,q.r*1.7,q.r*1.2*abs(sin(q.life/4)));else if(q.flat){g.beginPath();g.ellipse(q.x,q.y,q.r*2,q.r*.6,sin(q.life/9),0,7);g.fill()}else{g.beginPath();g.arc(q.x,q.y,q.r,0,7);g.fill()}}
  g.globalAlpha=1
 }

 // ---- The moves, played in a loop by two paper figures. One line a move: name, buttons, script.
 // Buttons: H attack, V heavy, J jump, G dodge, S scarf, F fury, arrows, * hold the previous one.
 // Script: [tick, what]. a and b are the two bodies, rope draws the scarf between them.
 const ink='#f3ead6',gray='#8793ab'
 const hit=(b,k,p,up=0)=>{b.mood=k;b.rate=.5;b.vx=p;b.vy=-up}
 const chain=(...ks)=>{let t=14;const out=[];ks.forEach((k,i)=>{const m=Gear.moves[k],last=i===ks.length-1;out.push([t,(a)=>act(a,k)],[t+m[0],(a,b)=>hit(b,m[10]==='gut'?'gut':'head',last?4.4:.9,last&&m[7]>3?m[7]*.62:0)]);if(last)out.push([t+m[0]+3,(a,b)=>{if(m[7]>3||m[6]>7){b.mood='tumble';b.spin=-7}}]);t+=m[1]+5});return out}
 const moves={
  pull:['Przyciągnij','S',46,[[14,a=>act(a,'scarf')],[23,(a,b,e)=>{e.rope=1;hit(b,'gut',0)}],[32,(a,b)=>{a.mood='haul';b.mood='tumble';b.vx=-7.4;b.vy=-2.4}],[45,(a,b,e)=>{e.rope=0;act(a,'hook');b.vx=-1.5}],[54,(a,b)=>{a.mood='guard';hit(b,'head',5,3)}]]],
  fly:['Leć do rywala','>S',50,[[14,a=>act(a,'scarf')],[23,(a,b,e)=>{e.rope=1}],[30,a=>{a.mood='roll';a.vx=7.4;a.vy=-3.4}],[41,(a,b,e)=>{act(a,'air2');e.rope=0;a.vx=3}],[46,(a,b)=>{hit(b,'head',6,5);b.spin=-9;b.mood='tumble';a.vx=-1}],[60,a=>{a.mood='guard'}]]],
  whirl:['Karuzela','S*',40,[[14,a=>act(a,'scarf')],[23,(a,b,e)=>{e.rope=1;a.mood='orbit';b.mood='bound';e.orbit=0}],[92,(a,b,e)=>{e.rope=0;e.orbit=null;b.mood='tumble';b.vx=9;b.vy=-5;b.spin=-14;a.mood='guard'}]]],
  toss:['Rzut z bliska','S',18,[[14,a=>act(a,'grab')],[20,(a,b,e)=>{e.hold=1;b.mood='held'}],[27,a=>{a.mood='lift'}],[54,(a,b,e)=>{e.hold=0;act(a,'hook');b.mood='tumble';b.vx=8;b.vy=-3;b.spin=-12}],[84,a=>{a.mood='guard'}]]],
  parry:['Parada','G',22,[[14,(a,b)=>act(b,'hook')],[20,a=>{a.mood='guard';a.rate=.6}],[23,(a,b,e)=>{e.flash=12;b.act=null;hit(b,'head',2.6)}],[34,a=>act(a,'upper')],[42,(a,b)=>{hit(b,'head',3,8);b.spin=-6;b.mood='tumble'}]]],
  chase:['Pościg','VGH',24,[[14,a=>act(a,'launch')],[24,(a,b)=>{hit(b,'head',1.6,9.6);b.mood='tumble';b.spin=-5}],[36,a=>{a.act=null;a.mood='roll';a.vx=2.6;a.vy=-8.6}],[47,(a,b)=>{act(a,'air');b.vy=-1.4;a.vy=-1.6}],[53,(a,b)=>{act(a,'air2');hit(b,'gut',1,1)}],[62,(a,b)=>{b.mood='tumble';b.vx=6;b.vy=-1;b.spin=-9}],[76,a=>{a.mood='guard'}]]],
  meteor:['Meteor','JV',26,[[14,a=>{a.mood='rise';a.vy=-8;a.vx=1.4}],[24,a=>{act(a,'slam')}],[32,(a,b)=>{a.vy=8;a.vx=2}],[37,(a,b,e)=>{e.flash=8;hit(b,'splat',3,6);b.mood='bound';b.spin=8;a.vx=0}],[52,a=>{a.act=null;a.mood='guard'}]]],
  fury:['Furia','F',30,[[10,a=>{act(a,'fury')}],[14,(a,b,e)=>{e.glow=60}],[40,a=>act(a,'jab1')],[47,(a,b)=>{hit(b,'head',.5);act(a,'body')}],[55,(a,b)=>{hit(b,'gut',.5);act(a,'upper')}],[64,(a,b,e)=>{e.flash=10;hit(b,'head',3.6,9);b.mood='tumble';b.spin=-10}]]],
  anchor:['Chwyć ścianę','J^S',64,[[14,a=>{a.mood='rise';a.vy=-6}],[22,(a,b,e)=>{act(a,'scarf');e.post=1}],[30,a=>{a.act=null;a.mood='air';a.vx=5.4;a.vy=-6.4}],[50,(a,b,e)=>{e.post=0;a.vx=1.6;a.mood='fall'}],[64,a=>{a.mood='guard'}]],1],
  slip:['Wyplącz się','S',60,[[14,(a,b)=>act(b,'scarf')],[23,(a,b,e)=>{e.rope=1;a.mood='bound'}],[36,(a,b,e)=>{e.rope=0;act(a,'spin');e.flash=8}],[48,(a,b)=>{hit(b,'gut',1.2);a.mood='guard'}]]],
  hook:['Sierpowy','HHH',26,chain('jab1','jab2','hook')],
  spin:['Obrotówka','HHV',26,chain('jab1','jab2','spin')],
  upper:['Podbródkowy','HVH',26,chain('jab1','knee','upper')],
  axe:['Topór','HVV',26,chain('jab1','knee','axe')],
  flash:['Podcięcie i salto','vVV',28,chain('sweep','flash')],
  drop:['Dwie nogi','>>V',44,[[12,a=>{a.vx=2.4;a.mood='step'}],[20,a=>act(a,'drop')],[28,(a,b)=>{hit(b,'gut',8,3);b.mood='tumble';b.spin=-8}],[34,a=>{a.vx=0}]]]
 }
 const order=['pull','whirl','fly','toss','chase','meteor','parry','fury'],rest=['anchor','slip','hook','spin','upper','axe','flash','drop']
 function demo(canvas,key){
  const [,,gap,script,alone]=moves[key],g=canvas.getContext('2d'),len=max(...script.map(q=>q[0]))+50
  let a,b,e,q=0
  const reset=()=>{a=make({x:-gap/2-14,f:1,flat:ink,mood:'guard',id:0});b=make({x:gap/2+14,f:-1,flat:gray,mood:'guard',id:1});for(const o of [a,b])Object.assign(o,{vx:0,vy:0,rate:.24,cur:[...Poses.idle]});e={rope:0,orbit:null,hold:0,flash:0,glow:0,post:0};q=0}
  reset()
  const land=(o,grav)=>{o.x+=o.vx;o.y+=o.vy;if(o.y<0)o.vy+=grav;if(o.y>=0&&o.vy>0){o.y=0;o.vy=0;if(o.spin){o.spin=0;o.roll=0;o.mood='lie';o.rate=.5}}if(!o.y)o.vx*=.84;if(o.spin&&!o.act)o.roll+=o.spin}
  function tick(){
   if(++q>len)return reset();for(const [t,f] of script)if(t===q)f(a,b,e)
   land(a,.52);land(b,.52);if(e.orbit!==null){const u=e.orbit+=.2;b.x=a.x+cos(u)*58;b.y=-34+sin(u)*20-26;b.roll=-u*57;b.spin=.001}
   if(e.hold){b.x=a.x+(a.mood==='lift'?4:24);b.y=a.mood==='lift'?-58:0;b.spin=.001;b.roll=a.mood==='lift'?-84:0}
   if(!a.act&&a.mood!=='guard'&&a.y===0&&['roll','air','fall'].includes(a.mood)&&q>60)a.mood='guard'
   step(a,q,.25);if(!alone)step(b,q,.1);if(e.flash)e.flash--;if(e.glow)e.glow--
  }
  // A strip of red between two points: the only colour in the picture.
  function silk(x0,y0,x1,y1,w0,w1,sag){const p=[];for(let i=0;i<=12;i++){const u=i/12;p.push([x0+(x1-x0)*u,y0+(y1-y0)*u+sin(u*PI)*sag+sin(q/4-i)*1.1*sin(u*PI)])}g.fillStyle='#d9432f';g.beginPath();p.forEach(([x,y],i)=>{const w=w0+(w1-w0)*i/12;i?g.lineTo(x,y-w):g.moveTo(x,y-w)});for(let i=12;i>=0;i--){const w=w0+(w1-w0)*i/12;g.lineTo(p[i][0],p[i][1]+w)}g.closePath();g.fill()}
  // The frame follows both bodies, so nobody flies out of the picture.
  let view=null
  function frame(w,h){
   const all=[...(a.pts||[]),...!alone&&b.pts||[],...alone?[[96,-120],[-30,0]]:[]],xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),l=min(...xs)-13,r=max(...xs)+13,top=min(-94,min(...ys)-16),z=min(w/max(128,r-l),h/(9-top)),aim=[(l+r)/2,z]
   view=view&&q>1?view.map((v,i)=>v+(aim[i]-v)*.22):aim;return view
  }
  function draw(){
   const d=min(2,devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return
   if(canvas.width!==Math.round(w*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
   const [cx,z]=frame(w,h);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);g.setTransform(d*z,0,0,d*z,w*d/2-cx*d*z,h*d-9*d*z)
   // Moonlight on the ground, uneven like a wash of ink.
   g.save();g.translate(cx,0);const m=g.createRadialGradient(0,0,4,0,0,min(98,w/2/z));m.addColorStop(0,'#9db4dc55');m.addColorStop(1,'#9db4dc00');g.scale(1,.16);g.fillStyle=m;g.beginPath();g.arc(0,0,98,0,7);g.fill();g.restore()
   if(alone){g.fillStyle='#8793ab';g.beginPath();g.moveTo(62,-122);g.lineTo(100,-122);g.lineTo(98,-108);g.lineTo(66,-106);g.closePath();g.fill()}
   if(e.glow){const c=g.createRadialGradient(a.x,-40,4,a.x,-40,46);c.addColorStop(0,'#ffd98299');c.addColorStop(1,'#ffd98200');g.fillStyle=c;g.fillRect(a.x-70,-110,140,120)}
   if(!alone&&a.pts)paint(g,b,q);if(!a.pts)return
   const n=a.pts[1],c=a.chain
   if(!e.rope&&!e.post){g.fillStyle='#d9432f';g.beginPath();c.forEach((o,i)=>{const v=2.6+i*.35;i?g.lineTo(o.x,o.y-v):g.moveTo(o.x,o.y-v)});for(let i=c.length-1;i>=0;i--)g.lineTo(c[i].x,c[i].y+2.6+i*.35);g.fill()}
   paint(g,a,q);g.fillStyle='#d9432f';g.beginPath();g.ellipse(n[0],n[1]-2,6.4,3.2,0,0,7);g.fill()
   if(e.rope&&b.pts){const o=key==='slip'?b:a,r=key==='slip'?a:b,j=o.pts[4],v=r.pts[2];silk(j[0],j[1],v[0],v[1]-12,1.6,4,e.orbit===null?4:0);g.beginPath();g.ellipse(v[0],v[1]-12,9,4.6,.2,0,7);g.fill()}
   if(e.post)silk(a.pts[4][0],a.pts[4][1],72,-110,1.6,4,3)
   if(e.flash){const u=e.flash/12,x=key==='parry'||key==='slip'?a.x+24:b.x;g.strokeStyle='#fff6e0';g.globalAlpha=u;g.lineWidth=3;for(let i=0;i<8;i++){const v=i*PI/4+.3,r=12+(1-u)*26;g.beginPath();g.moveTo(x+cos(v)*r*.6,-46+sin(v)*r*.6);g.lineTo(x+cos(v)*r,-46+sin(v)*r);g.stroke()}g.globalAlpha=1}
  }
  // The most telling moment stands still when motion is not wanted.
  const still=()=>{reset();view=null;const n=(script[Math.floor(script.length*.6)]?.[0]||40)+3;while(q<n)tick();draw()}
  return {tick,draw,still}
 }
 // One living body in a small window of the page.
 function portrait(c,o){
  const g=c.getContext('2d'),a=make({mood:'guard',long:8,...o});let t=(o.id||0)*37,wait=60+(o.id||0)*50,k0=0
  a.face=null
  const tick=()=>{if(!a.k||k0!==c.clientHeight){k0=c.clientHeight;a.k=min(k0/112,c.clientWidth/78)*(o.size||1);a.x=0;a.y=0;a.chain=null}
   t++;if(o.acts&&!a.act&&--wait<0){act(a,o.acts[(t/7|0)%o.acts.length]);wait=170+(t%5)*30}step(a,t,.3)}
  function draw(){
   const d=min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!a.pts)return
   if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
   g.setTransform(d,0,0,d,w*d/2,(h-6)*d);g.clearRect(-w,-h*2,w*2,h*3)
   const m=g.createRadialGradient(0,-46*a.k,4,0,-46*a.k,min(62*a.k,c.clientWidth/2-1)),l=o.ghost?'#5a6a90':Figure.mix(a.col,'#dfe8ff',.45);m.addColorStop(0,l+(o.ghost?'44':'70'));m.addColorStop(1,l+'00');g.fillStyle=m;g.save();g.translate(0,-46*a.k);g.scale(1,1.4);g.translate(0,46*a.k);g.fillRect(-w,-h*2,w*2,h*4);g.restore()
   g.fillStyle='#00000066';g.beginPath();g.ellipse(0,0,24*a.k,3.6*a.k,0,0,PI*2);g.fill();if(o.ghost)a.flat='#2a3350';paint(g,a,t)
  }
  return {c,tick,draw,still(){for(let i=0;i<40;i++)tick();draw()}}
 }
 // Head and shoulders for a row in the lobby.
 function bust(c,col,hat,suit=0){
  const g=c.getContext('2d'),k=2.5,a=make({col,hat,k,suit,mood:'guard',long:7});for(let i=0;i<30;i++)step(a,i,.5)
  const [x,y]=a.pts[0],m=g.createRadialGradient(75,70,6,75,70,74);m.addColorStop(0,col+'88');m.addColorStop(1,col+'00');g.fillStyle=m;g.fillRect(0,0,150,150);g.save();g.translate(80-x,62-y);paint(g,a,30);g.restore()
  g.globalCompositeOperation='destination-in';const q=g.createRadialGradient(75,68,46,75,68,75);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,150,150);g.globalCompositeOperation='source-over'
 }
 return {portrait,bust,make,step,paint,act,dye,flourish,parts,demo,moves,order,rest}
})()
