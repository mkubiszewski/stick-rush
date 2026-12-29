// The scene behind the menus: the painted world of the campaign, a hero who lives in it and one wind for everything that is loose.
const Title=(()=>{
 const {sin,cos,min,max,PI,abs}=Math
 // Steady air and, every few seconds, a gust. Grass, leaves, scarves and the silk in the menu all ask the same wind.
 const wind=t=>{const v=sin(t/171)*sin(t/63+1.3);return .3+.7*max(0,v)**2*1.3}
 const edge=(x,W,H,tall)=>tall?H*(.5-.012*sin(x/W*3)):H*(.9-.07*(1-cos(min(1,max(0,(x/W-.32)/.4))*PI))/2)
 function ground(g,W,H,t,tall,p){
  const top=x=>edge(x,W,H,tall),q=g.createLinearGradient(0,H*(tall?.48:.78),0,H*(tall?.6:1));q.addColorStop(0,World.mix(p.body,p.dark,.4));q.addColorStop(1,p.dark)
  g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+8;x+=8)g.lineTo(x,top(x));g.lineTo(W+8,H);g.closePath();g.fillStyle=q;g.fill()
  g.strokeStyle=World.alpha(p.light,.5);g.lineWidth=1.5;g.beginPath();for(let x=0;x<=W+8;x+=8)g.lineTo(x,top(x));g.stroke()
  if(!['grass','moss','snow'].includes(p.top))return
  // A gust runs over the meadow from right to left.
  g.lineCap='round';for(let i=0;i<W/3.4;i++){const r=sin(i*91.7)*.5+.5,x=i*3.4+r*3,l=(3+r*r*19)*min(1.5,H/480),b=wind(t+x*.12),s=(-b*.62+sin(t/24+x*.03)*.16)*l;g.strokeStyle=i%6?World.mix(p.body,p.dark,.3):World.mix(p.body,p.light,.4);g.lineWidth=1.1+r;g.beginPath();g.moveTo(x,top(x)+2);g.quadraticCurveTo(x+s*.3,top(x)-l*.6,x+s,top(x)-l*(1-b*.2));g.stroke()}
 }

 // ---- Who stands there. The bodies live on between frames; a new cast walks on when the page changes.
 let cast=[],key='',last=0,tie=null,fx=[],size=[0,0],spots=[]
 const red='#ff5a3c'
 function enter(o,W,H){
  const k=JSON.stringify([o.cast,o.who,o.mates,W>H]);if(k===key&&size[0]===W&&size[1]===H)return
  const same=k===key;key=k;size=[W,H];fx=[];if(!same)cast=(o.who||[]).map((q,i)=>Stage.make({id:i,col:q.col||red,hat:q.hat||'',mood:q.mood,face:q.f||1,look:q.f||1,home:q.f||1,suit:q.suit,ghost:q.ghost,shut:q.shut,blow:-1,long:i?9:11}))
  for(const a of cast)a.chain=null
 }
 // x, y, size and side for everybody in the picture.
 function place(o,W,H,tall){
  const base=tall?min(H*.27,W*.62)/85:H*.5/85,y=x=>edge(x,W,H,tall)+2
  const put=(i,x,k)=>{const a=cast[i];if(a){a.x=W*x;a.y=y(W*x);a.k=base*k}}
  if(o.cast==='duel'){put(0,tall?.32:W<760?.63:.6,.92);put(1,tall?.72:W<760?.89:.86,.92)}
  else if(o.cast==='end'){put(0,tall?.5:.7,tall?1.05:1.22);put(1,tall?.83:.9,tall?.8:.92)}
  else if(o.cast==='road')put(0,tall?.5:.5,tall?.96:1)
  else{put(0,tall?.46:.73,tall?.84:1);cast.slice(1).forEach((a,i)=>put(i+1,tall?[.74,.88,.62][i]:[.86,.94,.8][i],[.86,.8,.72][i]))}
 }
 let paused=0
 function show(a,t,o,W){
  // Road: the look being tried on is performed again and again.
  if(o.cast==='road'&&!o.calm){
   const n=o.try||[0,0];a.paint=Stage.dye(n[0]===0?n[1]:o.wear?.[0]||0,t);a.mood=n[0]===2?'win':'guard';a.suit=n[0]===3?n[1]:o.wear?.[3]||0
   if(n[0]<2&&!a.act&&++paused>(n[0]?46:26)){paused=0;const list=n[0]?['spin']:['hook','spin','upper','launch','flash'];a.turnNo=(a.turnNo||0)+1;Stage.act(a,list[a.turnNo%list.length],2)}
   if(n[0]===1&&a.act&&a.act.age===Gear.moves[a.act.k][0])Stage.flourish(fx,n[1],a.x+a.f*60*a.k,a.y-50*a.k,a.k*.62)
  }
 }
 let gaze=null,hail=null
 function step(o,t,W,H){
  const b=wind(t)
  for(const [i,a] of cast.entries()){
   if(o.cast==='road')show(a,t,o,W)
   // The hero turns to whatever you reach for, then goes back to watching the land.
   if(!i&&!['road','end'].includes(o.cast)){if(gaze&&gaze.t>0&&o.cast!=='duel'){gaze.t--;a.look=gaze.x<a.x?-1:1;a.nod+=(((gaze.y-(a.y-70*a.k))/H)*34-a.nod)*.12}else{a.look=a.home;a.nod*=.9}}
   if(a.hop){a.y-=0}
   Stage.step(a,t+i*40,b*.8)
  }
 }
 function look(x,y,ms=70){gaze={x,y,t:ms}}
 // A tap on somebody: they answer with a move.
 function poke(x,y){
  const i=cast.findIndex(a=>!a.ghost&&abs(a.x-x)<34*a.k&&y>a.y-100*a.k&&y<a.y+12);if(i<0)return false
  const a=cast[i];if(!i)hail?.();if(a.act||a.mood==='kneel')return true
  const list=['spin','flash','hook','back','launch'];a.pokes=(a.pokes??-1)+1;Stage.act(a,list[a.pokes%list.length]);return true
 }
 const nod=()=>{const a=cast[0];if(a&&!a.act&&a.mood!=='kneel')Stage.act(a,'jab2')}

 // o: sky, night, cast, who, calm, dpr, mates, lamps
 function paint(g,W,H,t,o){
  // On the road the ground is raised, so the rewards fit underneath.
  if(o.cast==='road'&&W>=H&&!o.up){g.save();g.translate(0,-H*.17);const c=paint(g,W,H,t,{...o,up:1});g.fillStyle=c;g.fillRect(0,H-2,W,H*.2);g.restore();return c}
  const tall=H>W,time=o.calm?0:t,cam={x:640+(o.calm?0:sin(t/1100)*150),y:355,z:1};World.backdrop(g,W,H,cam,o.sky,o.night,time,o.dpr,o.calm,tall,640)
  o.far?.(g,W,H,time,o.calm);const p=World.look();ground(g,W,H,time,tall,p)
  hail=o.hail;enter(o,W,H);place(o,W,H,tall)
  for(let i=0;i<(o.lamps||0);i++){const x=W*(tall?[.12,.9,.27][i]:[.55,.985,.63][i]),k=H/520;World.stoneLamp(g,x,edge(x,W,H,tall)+4,46*k,World.mix(p.body,p.dark,.3),p.light,'#ffc46a')}
  const n=min(4,max(1,Math.round(t-last)));last=t
  if(!cast[0]?.pts||!o.calm)for(let i=0;i<(cast[0]?.pts?n:24);i++)step(o,time+i,W,H)
  tie=null
  for(let i=cast.length;i--;){
   const a=cast[i];if(!a.pts)continue
   if(a.ghost){g.save();g.globalAlpha=.5+.1*sin(time/40);a.flat=World.mix(p.body,p.dark,.5);World.soft(g,a.x,a.y-46*a.k,60*a.k,70*a.k,p.mist,.35);Stage.paint(g,a,time);g.restore();a.flat=null;continue}
   World.stand(g,a.x,a.y,66*a.k,!i);g.fillStyle='#00000066';g.beginPath();g.ellipse(a.x,a.y+1,26*a.k,4*a.k,0,0,PI*2);g.fill()
   const held=o.tie===i;Stage.paint(g,a,time,{bare:held})
   if(held){const [x,y]=a.pts[1];tie={x:x-a.f*3*a.k,y:y-1*a.k,w:3.4*a.k,f:tall?-1:1}}
  }
  Stage.parts(g,fx);World.front(g,cam,true)
  // Leaves let go only in a gust.
  if(!o.calm){const b=wind(t);if(b>.5){g.fillStyle=World.mix(p.light,red,.5);for(let i=0;i<9;i++){const u=((t*(4+i%3)+i*331)%(W*1.4))/W,x=W*1.15-u*W,y=H*(tall?.3:.55)+sin(t/19+i*2)*H*.05+i*H*(tall?.018:.035);g.globalAlpha=min(1,(b-.5)*3);g.beginPath();g.ellipse(x,y,5,1.8,sin(t/7+i)*1.4,0,7);g.fill()}g.globalAlpha=1}}
  return p.dark
 }
 return {paint,wind,look,poke,nod,tie:()=>tie,cast:()=>cast}
})()
