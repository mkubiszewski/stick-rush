// The red silk. One strip of cloth marks what is chosen, flies between the options and sweeps the screen clean.
// Presentation only: it reads where the buttons are, never what the game does.
const Silk=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,atan2,exp}=Math
 const hash=n=>{const v=sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)}
 const tones=['#5e130d','#8c1f15','#b42c1d','#cf3a27','#e4513a'],glow='#ff9a78'
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),stops=tones.map(hex)
 // 0 is the deepest fold, 1 the brightest ridge.
 const tone=v=>{const u=min(.999,max(0,v))*(stops.length-1),i=u|0,k=u-i;return `rgb(${stops[i].map((c,j)=>c+(stops[i+1][j]-c)*k|0).join()})`}

 // ---- Cloth. p: [{x,y,w}] from the held end to the loose one, w is half the width.
 // o: t time, torn [start,end], calm 0..1 evens the light under letters, seed, lift: shadow below
 function ribbon(g,p,o={}){
  const n=p.length-1;if(n<2)return
  const t=o.t||0,seed=o.seed||0,torn=o.torn||[0,1],nx=[],ny=[],mid=p[n>>1].w,up=p[n].x<p[0].x?1:-1
  for(let i=0;i<=n;i++){const a=p[max(0,i-1)],b=p[min(n,i+1)],l=hypot(b.x-a.x,b.y-a.y)||1;nx[i]=-(b.y-a.y)/l;ny[i]=(b.x-a.x)/l}
  const at=(i,v)=>{const j=min(n-1,max(0,i|0)),u=i-j,a=p[j],b=p[j+1],w=(a.w+(b.w-a.w)*u)*v;return [a.x+(b.x-a.x)*u+(nx[j]+(nx[j+1]-nx[j])*u)*w,a.y+(b.y-a.y)*u+(ny[j]+(ny[j+1]-ny[j])*u)*w]}
  // A torn end is a handful of long uneven locks, never a straight cut.
  const locks=(i,d,k,dx,dy,grow)=>{
   if(!k)return;const m=6,w=p[i].w,tx=ny[i]*d,ty=-nx[i]*d
   for(let j=0;j<m;j++){
    const v0=(-1+2*j/m)*d*grow,v1=(-1+2*(j+1)/m)*d*grow,l=(.5+hash(j*3+seed*7+(d>0?0:40))*1.5)*w*k,sway=sin(t/14+j*1.1)*w*.09,tip=v0+(v1-v0)*(.3+hash(j+seed)*.4),b=.18*w*k*hash(j+seed+17)
    const [x0,y0]=at(i,v0),[x1,y1]=at(i,v1),[x2,y2]=at(i,tip);g.lineTo(x0+dx+tx*b,y0+dy+ty*b);g.quadraticCurveTo((x0+x2)/2+tx*l*.7+dx,(y0+y2)/2+ty*l*.7+dy+sway*.4,x2+tx*l+dx,y2+ty*l+sway+dy);g.quadraticCurveTo((x1+x2)/2+tx*l*.45+dx,(y1+y2)/2+ty*l*.45+dy+sway*.3,x1+tx*b*.6+dx,y1+ty*b*.6+dy)
   }
  }
  const body=(dx,dy,grow=1)=>{
   g.beginPath();for(let i=0;i<=n;i++){const [x,y]=at(i,-grow);i?g.lineTo(x+dx,y+dy):g.moveTo(x+dx,y+dy)}
   locks(n,1,torn[1],dx,dy,grow);for(let i=n;i>=0;i--){const [x,y]=at(i,grow);g.lineTo(x+dx,y+dy)}
   locks(0,-1,torn[0],dx,dy,grow);g.closePath()
  }
  g.save();g.lineCap=g.lineJoin='round'
  if(o.lift!==0){g.fillStyle='#05060c55';body(mid*.08,(o.lift||mid*.22),1);g.fill()}
  g.fillStyle=tones[0];body(0,max(1.2,mid*.1));g.fill()
  body(0,0);g.fillStyle=tone(.6);g.fill();g.save();g.clip()
  // Where the cloth turns over it shows the dark side.
  for(let i=0;i<n;i++){
   const u=p[i].turn??1;if(u>.92)continue
   g.fillStyle=tone(u<0?.14+.12*abs(u):.14+.46*(u/.92)**1.4);const [x0,y0]=at(i,-1.3),[x1,y1]=at(i+1,-1.3),[x2,y2]=at(i+1,1.3),[x3,y3]=at(i,1.3)
   g.beginPath();g.moveTo(x0,y0);g.lineTo(x1+(x1-x0)*.1,y1+(y1-y0)*.1);g.lineTo(x2+(x2-x3)*.1,y2+(y2-y3)*.1);g.lineTo(x3,y3);g.fill()
  }
  // Folds: long soft leaves of light and shade lying across the strip at a slant.
  const soft=1-(o.calm||0)*.55,length=n;let m=max(3,o.folds||5)
  for(let j=0;j<m;j++){
   const s=(j+hash(j+seed)*.6)/m*length-1.5+sin(t/70+j*2)*.35,l=length*(.38+hash(j+seed+5)*.3),dark=j%2,v0=(dark?-.7:.92)*up,v1=(dark?.98:-.78)*up,q=[],r=[]
   for(let e=0;e<=8;e++){const u=e/8,i=min(n,max(0,s+l*u)),v=v0+(v1-v0)*(u*u*(3-2*u)),z=sin(u*PI)*(.13+hash(j+seed+9)*.15);q.push(at(i,v-z));r.unshift(at(i,v+z))}
   g.globalAlpha=(dark?.5:.62)*soft;g.fillStyle=dark?tones[1]:tones[4];g.beginPath();[...q,...r].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()
   if(!dark){g.globalAlpha=.5*soft;g.strokeStyle=glow;g.lineWidth=max(.6,mid*.045);g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  }
  // Fine threads along the whole length.
  g.lineWidth=max(.5,mid*.03);for(let j=0;j<8;j++){const v=-.85+1.7*(j+hash(j+seed+2)*.6)/8,s=hash(j+31)*n*.4,e=min(n+.0,s+n*(.3+hash(j+11)*.6));g.globalAlpha=.16;g.strokeStyle=j%2?tones[0]:glow;g.beginPath();for(let i=0;i<=12;i++){const [x,y]=at(s+(e-s)*i/12,v+sin(i*.7+j)*.04);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  g.restore()
  // The upper hem catches the light.
  g.strokeStyle='#ffb79a';g.lineWidth=max(.7,min(1.5,mid*.05));g.globalAlpha=.6;g.beginPath();for(let i=0;i<=n;i++){const [x,y]=at(i,.96*up);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()
  g.globalAlpha=.85;for(const [i,d,q] of [[n,1,torn[1]],[0,-1,torn[0]]])if(q)for(let j=0;j<3;j++){const v=-.7+j*.66,w=p[i].w,[x,y]=at(i,v),l=w*(1.5+hash(j+seed+3)*1.4)*q*d,b=sin(t/11+j*1.7)*w*.25+(j-1)*w*.2;g.strokeStyle=tones[j%2?3:2];g.lineWidth=max(.6,w*.035);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+ny[i]*l*.6,y-nx[i]*l*.6+b*.2,x+ny[i]*l,y-nx[i]*l+b);g.stroke()}
  g.restore()
 }

 // ---- The strip on the screen
 const N=34,L=15 // points in all, points lying under the words
 let c,g,W=0,H=0,k=1,t=0,strip=null,wild=0,host=null,want=null,broom=0,quiet=()=>false,held=()=>null,wind=()=>0
 function init(canvas,o){c=canvas;g=c.getContext('2d');quiet=o.calm;held=o.held;wind=o.wind
  for(const [e,on] of [['pointerover',1],['pointerdown',1],['focusin',0]])addEventListener(e,q=>{const b=q.target.closest?.('button');if(b&&b.closest('.over,#scenebox')&&(on?b.matches('.opt,.main,#asks button'):b.matches(':focus-visible')||b.matches('.opt,.main,#asks button')))want=b},{passive:true})
 }
 const seen=e=>e&&e.isConnected&&!e.disabled&&e.offsetParent!==null
 // What the silk lies under: the option under the finger, then the main action of the page.
 function pick(){
  const page=document.querySelector('#gift:not([hidden])')||document.querySelector('.over:not([hidden])')||document.querySelector('#scenebox:not([hidden])');if(!page)return null
  if(want&&!(seen(want)&&page.contains(want)))want=null
  const fixed=page.querySelector('[data-hold]');if(seen(fixed)&&!want?.matches(':focus-visible,:active'))return fixed
  if(want)return want
  return [...page.querySelectorAll('.main')].find(seen)||[...page.querySelectorAll('.opt.on,#asks .on,.card.at,.main')].find(e=>e.offsetParent!==null)||null
 }
 function goal(r,a){
  const out=[],h=r.h/2,wave=quiet()?0:1,b=wind(t),x0=r.x+r.w,flow=i=>sin(t/23-i*.55)*(1.1+b*2.2)*wave
  // Upright, the scarf falls along the left edge and comes in from there.
  if(a&&H>W){
   const y1=r.y,c1=[a.x-W*.5,a.y-H*.02],c2=[-W*.42,y1+4],x1=r.x-16
   for(let i=0;i<N-L;i++){const u=i/(N-L),v=1-u,e=sin(u*PI),turn=cos(u*4.6+t/70*wave+b);out.push({x:v*v*v*a.x+3*v*v*u*c1[0]+3*v*u*u*c2[0]+u*u*u*x1+sin(u*8-t/19)*e*(2+b*7)*wave,y:v*v*v*a.y+3*v*v*u*c1[1]+3*v*u*u*c2[1]+u*u*u*y1+sin(u*9-t/17)*e*(3+b*8)*wave,w:(a.w+(h-a.w)*u**.8)*(1-e*.5*(1-abs(turn))),turn:u>.84||u<.1?1:turn,flat:0})}
   for(let i=0;i<L;i++){const u=i/(L-1);out.push({x:x1+(r.w+20)*u,y:y1+flow(i)+sin(u*PI)*-1.5,w:h*(1-.1*u*u),turn:1,flat:1})}
   return out
  }
  if(a){
   const dx=a.x-x0,l=hypot(dx,a.y-r.y),s=a.f>0?-1:1,c1=[a.x+s*max(l*.34,40),a.y-l*(.06+.05*b)],c2=[x0+max(abs(dx)*.38,s>0?r.w*.24:50),r.y+(r.y<a.y?-4:6)]
   for(let i=0;i<N-L;i++){
    const u=i/(N-L),v=1-u,e=sin(u*PI),turn=cos(u*5.2+t/70*wave+b),y=v*v*v*a.y+3*v*v*u*c1[1]+3*v*u*u*c2[1]+u*u*u*r.y
    out.push({x:v*v*v*a.x+3*v*v*u*c1[0]+3*v*u*u*c2[0]+u*u*u*x0,y:y+sin(u*9-t/17)*e*(3+b*9)*wave,w:(a.w+(h-a.w)*u**.8)*(1-e*.62*(1-abs(turn))),turn:u>.86||u<.1?1:turn,flat:0})
   }
  }else for(let i=0;i<N-L;i++){const u=i/(N-L);out.push({x:x0+18*(1-u),y:r.y+flow(-N+L+i),w:h*(.9+.1*u),turn:1,flat:u})}
  for(let i=0;i<L;i++){const u=i/(L-1);out.push({x:x0-(r.w+6)*u,y:r.y+flow(i)+sin(u*PI)*-1.5,w:h*(1-.1*u*u),turn:1,flat:1})}
  return out
 }
 function step(r,a){
  const to=goal(r,a)
  if(!strip||quiet()){strip=to.map(q=>({...q,vx:0,vy:0}));return}
  strip.forEach((q,i)=>{const e=to[i],u=i/(N-1),s=a?.34-.13*u:.3-.1*u,d=.62;q.vx=(q.vx+(e.x-q.x)*s)*d;q.vy=(q.vy+(e.y-q.y)*s)*d;q.x+=q.vx;q.y+=q.vy;q.w+=(e.w-q.w)*.3;q.turn=e.turn;q.flat=e.flat})
 }
 function resize(){const d=min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);strip=null}W=w;H=h;k=d}
 function light(e){if(host===e)return;host?.classList.remove('lit');host=e;e?.classList.add('lit')}
 let blank=true
 function frame(ticks){
  t=ticks;const e=pick();light(e)
  if(!e&&!broom){if(!blank){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);blank=true}strip=null;return}
  resize();blank=false;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H)
  if(e){
   const b=(e.matches('.fighter,.rival,.card')?e.querySelector('b'):e.matches('.knot')?e.querySelector('span'):e).getBoundingClientRect(),h=min(b.height,64)*.92,a=held(e)
   for(let i=min(5,max(1,ticks-(frame.at||0)));i--;)step({x:b.left,y:b.top+b.height/2,w:b.width,h},a);frame.at=ticks
   g.globalAlpha=e.disabled?.45:1;ribbon(g,strip,{t:quiet()?0:t,torn:[a?0:.8,1],calm:.62,seed:1});g.globalAlpha=1
  }
  if(broom)brush()
 }
 // ---- Between two screens the cloth crosses once, in less than a quarter of a second.
 function sweep(){if(quiet()||!c)return;broom=performance.now();c.classList.add('above')}
 function brush(){
  const u=(performance.now()-broom)/230;if(u>=1){broom=0;c.classList.remove('above');return}
  const e=u*u*(3-2*u),r=hypot(W,H),x=W*1.25-(W*1.9)*e,p=[]
  for(let i=0;i<=16;i++){const v=i/16;p.push({x:x+W*.42*(1-v)-H*.2*(v-.5),y:H*(-.2+1.4*v)+sin(v*5+u*4)*18,w:max(40,r*.075)*(.5+.5*sin(v*PI)),turn:1})}
  ribbon(g,p,{t:t*2,torn:[1,1],seed:3})
 }

 // ---- Keyboard and pad: the nearest option in the direction pressed.
 const page=()=>document.querySelector('#gift:not([hidden])')||document.querySelector('.over:not([hidden])')
 function move(dx,dy){
  const box=page();if(!box||box.id==='cards')return false
  const list=[...box.querySelectorAll('button,input,select,a[href]')].filter(e=>seen(e)&&getComputedStyle(e).visibility!=='hidden'),from=list.includes(document.activeElement)?document.activeElement:seen(host)?host:list[0];if(!from)return false
  const a=from.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2
  let best=null,low=1e9
  for(const e of list)if(e!==from){const b=e.getBoundingClientRect(),u=dx?(b.left+b.width/2-ax)*dx:(b.top+b.height/2-ay)*dy,gap=dx?max(0,max(b.top-a.bottom,a.top-b.bottom)):max(0,max(b.left-a.right,a.left-b.right)),side=dx?abs(b.top+b.height/2-ay):abs(b.left-a.left);if(u<6)continue;const v=u+gap*3+side*.35;if(v<low){low=v;best=e}}
  const go=best||(document.activeElement===from?null:from);if(!go)return false
  go.focus({focusVisible:true});go.scrollIntoView({block:'nearest',inline:'nearest'});want=go.matches('button')?go:want;return true
 }
 addEventListener('keydown',e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code],on=e.target;if(!d||!page())return
  if(on.matches?.('input')&&(d[0]||on.type!=='range'&&on.type!=='text')||on.matches?.('select'))return
  if(move(...d))e.preventDefault()
 })
 let was=0
 // The buttons have to be let go once on every new page, so the last punch never presses anything.
 function pads(list){
  let now=0;for(const p of list){const b=p.buttons,x=p.axes[0]||0,y=p.axes[1]||0;now|=(b[14]?.pressed||x<-.6?1:0)|(b[15]?.pressed||x>.6?2:0)|(b[12]?.pressed||y<-.6?4:0)|(b[13]?.pressed||y>.6?8:0)|(b[0]?.pressed?16:0)|(b[1]?.pressed?32:0)}
  const on=page();if(on?.id!==pads.at){pads.at=on?.id;pads.wait=40;was=now}
  if(pads.wait)pads.wait--;const hit=pads.wait?0:now&~was;was=now
  if(!on||on.id==='cards'||!hit)return
  if(hit&1)move(-1,0);if(hit&2)move(1,0);if(hit&4)move(0,-1);if(hit&8)move(0,1)
  if(hit&16)(on.contains(document.activeElement)&&document.activeElement.matches('button')?document.activeElement:host)?.click()
  if(hit&32)[...on.querySelectorAll('.back')].find(seen)?.click()
 }
 return {init,frame,ribbon,sweep,pads,tone,hash,hold:()=>host}
})()
