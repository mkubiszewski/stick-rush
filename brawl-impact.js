// What a heavy blow does to the world: impact frames, pressure waves, torn ground, afterimages, energy.
// Pure decoration. Reads the state and the fx queue, never writes to them.
const Impact=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,random,atan2}=Math
 const ink='#170f21',cream='#fff0c4'
 let ticks=0,calm=false,mono=0,rest=0,lens={x:0,y:0,k:0,tilt:0,zoom:0},waves=[],rubble=[],scars=[],ghosts=[],streaks=[],held=null,last=new Map(),slow=0
 // What the floor gives back when it is struck. dust: what rises · bits: what breaks off and its shape · mark: colour and width of what stays.
 const grounds={
  wood:{dust:['#d8b98a88'],bits:['#9a6a3c','#6f4526'],shape:'splinter',mark:['#1d0f08',4],n:1},
  stone:{dust:['#d9d2c888'],bits:['#7c7684','#4b4553'],shape:'chunk',mark:['#0a0610',5],n:1},
  metal:{dust:['#ffd98a','#ff9a4a'],bits:['#ffcf7a'],shape:'glow',mark:['#e9eef6',1.6],n:.8,g:.3,life:15},
  grass:{dust:['#8fa35a99','#c7b98a77'],bits:['#5b7a34','#4c3521','#7b9a44'],shape:'blade',mark:['#2b1a10',7],n:1.4},
  snow:{dust:['#ffffffcc','#dcecf8bb'],bits:['#ffffff','#d5e6f3'],shape:'lump',mark:['#9db8cf',9],n:1.8}
 }
 let base='stone'
 const floorOf=()=>grounds[base]
 const bit=()=>{const l=floorOf().bits;return l[random()*l.length|0]}
 const clear=()=>{mono=rest=0;lens.k=lens.tilt=lens.zoom=0;waves=[];rubble=[];scars=[];ghosts=[];streaks=[];held=null;last.clear()}

 // power: 1 heavy blow, 2 finisher or a fallen fighter, 3 the last blow of a fury
 function blow(s,e,power,col,ground){
  if(!held||power>=held.power)held={x:e.x,y:e.y,d:e.d||1,power,col,ground,age:0}
  if(calm)return
  lens={x:e.x,y:e.y,k:min(.5,.16*power),tilt:(e.d||1)*.016*power,zoom:.07*power}
  // Black and white frames come at most about once a second.
  if(power>=2&&!rest){mono=power>2?13:9;rest=60}
 }
 // The world holds its breath first. Everything breaks loose when hit stop ends.
 function release(){
  const {x,y,d,power,col,ground}=held
  held=null
  waves.push({x,y,r:70+power*95,life:18+power*4,max:18+power*4,col,w:5+power*3})
  for(let i=0;i<power+1;i++)waves.push({x:x+d*i*62,y,cone:d,r:26+power*15+i*13,life:12+i*5,max:12+i*5,col:i%2?col:cream})
  if(ground!==null&&ground-y<130+power*30)tear(x+d*20,ground,power,col)
  for(let i=0;i<8+power*8;i++){const a=(d>0?0:PI)+(random()-.5)*1.5,v=11+random()*11*power;streaks.push({x,y:y+(random()-.5)*30,vx:cos(a)*v,vy:sin(a)*v,life:9+random()*8,col:i%3?cream:col})}
 }
 function tear(x,y,power,col){
  const n=5+power*2
  scars.push({x,y,life:1,col,hot:26*power,mark:floorOf().mark,rays:Array.from({length:n},(_,i)=>{const a=-1+2*i/(n-1);return [a*(50+power*34)*(.6+random()*.5),6+random()*16,a*(18+power*9)]})})
  if(scars.length>26)scars.shift()
  for(let i=0;i<7+power*7;i++)rubble.push({x:x+(random()-.5)*70*power,y:y-3,vx:(random()-.5)*8*power,vy:-3-random()*5*power,r:1.5+random()**3*(5+power*2),a:random()*6,va:(random()-.5)*.3,floor:y,life:50+random()*40,col:bit(),shape:floorOf().shape})
  if(rubble.length>90)rubble.splice(0,rubble.length-90)
 }
 // The ground keeps every mark until the next round or the next place.
 let where=''
 function update(s,rigs,floor){
  const at=[s.round,s.map,s.world?.at,s.saga?.beat].join();if(at!==where){where=at;scars=[]}
  ticks++
  if(mono)mono--;if(rest)rest--
  const still=s.freeze>1&&s.phase==='fight'||s.phase==='outro'&&!!held&&held.age<12
  if(held&&(!still||held.age++>40))release()
  if(!still){lens.k*=.86;lens.tilt*=.84;lens.zoom*=.86}
  for(const q of waves)q.life--
  waves=waves.filter(q=>q.life>0)
  for(const q of ghosts)q.life--
  ghosts=ghosts.filter(q=>q.life>0)
  if(still)return
  for(const q of streaks){q.x+=q.vx;q.y+=q.vy;q.vx*=.9;q.vy*=.9;q.life--}
  streaks=streaks.filter(q=>q.life>0)
  for(const q of scars)if(q.hot)q.hot--;else if(q.life>.55)q.life-=.002
  for(const q of rubble){
   q.life--
   if(q.lift){q.y-=q.lift;q.a+=q.va;continue}
   q.vy+=.42;q.x+=q.vx;q.y+=q.vy;q.a+=q.va
   if(q.y>q.floor&&q.vy>0){q.y=q.floor;q.vy*=-.35;q.vx*=.6;q.va*=.5}
  }
  rubble=rubble.filter(q=>q.life>0)
  for(const p of s.players)if(!p.dead&&!p.hide)motion(s,p,rigs.get(p.id),floor)
 }
 const shapes={chunk:[[-1,-.3],[-.2,-1],[.9,-.6],[1,.5],[0,1],[-.8,.7]],splinter:[[-2,-.2],[1.9,-.42],[2.4,.1],[-1.5,.4]],blade:[[-1.7,.1],[0,-.42],[1.8,-.1],[0,.3]],lump:[[-1,-.4],[-.3,-.95],[.7,-.8],[1.05,.1],[.5,.9],[-.6,.8]],glow:[[-1.2,-.2],[1.2,-.2],[1.2,.2],[-1.2,.2]]}
 const energy=(s,p)=>p.act?.k==='fury'||s.scene?.by===p.id?2:p.rage>=100?1:p.boss&&s.saga&&p.ai?.phase>0&&!p.broken?1:0
 function motion(s,p,r,floor){
  const o=last.get(p.id),v=o?hypot(p.x-o[0],p.y-o[1]):0
  last.set(p.id,[p.x,p.y])
  if(!r||v>150)return
  const thrown=p.stun>5&&v>10,fast=v>10.5||p.act&&s.scene?.by===p.id
  if(fast&&!calm&&ticks%2===0){ghosts.push({q:r.p.map(a=>[a.x,a.y]),k:r.k,col:r.col,life:9});if(ghosts.length>26)ghosts.shift()}
  if(thrown){
   const a=atan2(p.y-o[1],p.x-o[0]),y=p.y-p.h*.55
   streaks.push({x:p.x-cos(a)*20,y:y+(random()-.5)*p.h,vx:cos(a)*2,vy:sin(a)*2,life:10,tail:cos(a)*46,tailY:sin(a)*46,col:cream})
   if(ticks%6===0&&v>13)waves.push({x:p.x,y,cone:a,free:1,r:24*r.k,life:12,max:12,col:cream})
   // Sliding low across the floor ploughs it up.
   if(p.y>floor(s,p.x)-14&&abs(p.x-o[0])>8)for(let i=0;i<2;i++)rubble.push({x:p.x,y:p.y-4,vx:-(p.x-o[0])*.15+(random()-.5)*3,vy:-2-random()*4,r:2+random()*4,a:0,va:.2,floor:p.y,life:34,col:bit(),shape:floorOf().shape})
  }
  const e=energy(s,p)
  if(e&&!calm&&ticks%(e>1?3:9)===0){const x=p.x+(random()-.5)*130;rubble.push({x,y:p.y-2,vx:0,vy:0,lift:1+random()*1.8*e,r:1.5+random()*2.2*e,a:random()*6,va:.08,floor:p.y,life:40})}
 }

 // ---- Drawing, back to front
 function under(g){
  g.lineCap='round'
  for(const q of scars){
   g.globalAlpha=q.life
   for(const [w,c] of q.hot?[[9,q.col+'77'],[4,'#fff8dd']]:[[q.mark[1],q.mark[0]]]){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath()
    for(const [x,y,m] of q.rays){g.moveTo(q.x,q.y+2);g.lineTo(q.x+m,q.y+y*.4+5);g.lineTo(q.x+x*.7,q.y+y*.5+2);g.lineTo(q.x+x,q.y+y+3)}
    g.stroke()
   }
  }
  g.globalAlpha=1
 }
 function flames(g,p,r,e){
  const h=p.h*(e>1?2.1:1.55),w=(e>1?46:32)*r.k,x=p.x,y=p.y+4
  for(const [m,c,a] of [[1,r.col,.3],[.72,r.col,.35],[.45,'#fff6d0',.3]]){
   g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.moveTo(x-w*m,y)
   for(let i=0;i<=8;i++){const u=i/8*2-1,tip=i%2?1:.62,lick=calm?0:sin(ticks*.55+i*2.3)*.12;g.lineTo(x+u*w*m*1.15,y-h*m*(tip+lick)*(1-abs(u)*.55))}
   g.lineTo(x+w*m,y);g.quadraticCurveTo(x,y+12,x-w*m,y);g.fill()
  }
  g.globalAlpha=1
  if(calm||e<2&&ticks%14>4)return
  g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath()
  for(let n=0;n<e;n++){let a=x+(random()-.5)*w*2,b=y-random()*h*.8;g.moveTo(a,b);for(let i=0;i<4;i++){a+=(random()-.5)*34;b-=random()*22-5;g.lineTo(a,b)}}
  g.stroke()
 }
 function behind(g,s,rigs){
  g.lineCap='round'
  for(const p of s.players){const r=rigs.get(p.id),e=!p.dead&&!p.hide&&r?energy(s,p):0;if(e)flames(g,p,r,e)}
  for(const {q,k,col,life} of ghosts){
   g.globalAlpha=life/9*.42;g.strokeStyle=col;g.fillStyle=col;g.lineWidth=11*k;g.beginPath()
   for(const n of [[1,5,6],[2,9,10],[1,2],[2,7,8],[1,3,4]])n.forEach((i,j)=>j?g.lineTo(...q[i]):g.moveTo(...q[i]))
   g.stroke();g.beginPath();g.arc(q[0][0],q[0][1],13*k,0,PI*2);g.fill()
  }
  g.globalAlpha=1
 }
 function over(g){
  g.lineCap='round'
  for(const q of rubble){
   g.save();g.globalAlpha=min(1,q.life/12);g.translate(q.x,q.y-q.r*.6);g.rotate(q.a);g.fillStyle=q.col||'#3b2f42';g.strokeStyle='#0d0714';g.lineWidth=q.shape==='chunk'||!q.shape?2:1.1;g.beginPath()
   for(const [u,v] of shapes[q.shape]||shapes.chunk)g.lineTo(u*q.r,v*q.r)
   g.closePath();g.fill();if(q.shape!=='glow'&&q.shape!=='lump')g.stroke();g.restore()
  }
  for(const q of streaks){g.globalAlpha=min(1,q.life/8);g.strokeStyle=q.col;g.lineWidth=q.tail===undefined?4:3;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-(q.tail??q.vx*3.4),q.y-(q.tailY??q.vy*3.4));g.stroke()}
  for(const q of waves){
   const t=1-q.life/q.max,out=1-(1-t)**3
   g.globalAlpha=1-t;g.strokeStyle=q.col;g.lineWidth=(q.w||6)*(1-t)+1.5;g.beginPath()
   if(q.cone===undefined)g.arc(q.x,q.y,q.r*out,0,PI*2)
   else{const a=q.free?q.cone:q.cone>0?0:PI;g.ellipse(q.x+cos(a)*out*30,q.y+sin(a)*out*30,q.r*.3*(.4+out),q.r*(.5+out),a,0,PI*2)}
   g.stroke()
  }
  g.globalAlpha=1
 }
 // Two inks only: paper first, then night. Returns the pair while an impact frame lasts.
 const frame=()=>!mono?null:mono>(rest>48?6:4)?['#fff8e6',ink]:['#0a0510','#fff8e6']
 function paper(g,W,H,x,y,pair){
  g.fillStyle=pair[0];g.fillRect(0,0,W,H);g.fillStyle=pair[1];g.beginPath()
  const R=hypot(W,H)
  for(let i=0;i<46;i++){const a=i/46*PI*2+random()*.1,w=.008+random()*.032,n=min(W,H)*(.24+random()*.22);g.moveTo(x+cos(a)*n,y+sin(a)*n);g.lineTo(x+cos(a-w)*R,y+sin(a-w)*R);g.lineTo(x+cos(a+w)*R,y+sin(a+w)*R)}
  g.fill()
 }
 // Air bends along the front of the wave: the finished picture is redrawn a little larger inside a ring.
 function bend(g,c,dpr,at,zoom){
  if(calm||mono||slow>2)return
  const q=waves.find(w=>w.w&&w.r>240)
  if(!q)return
  const t=1-q.life/q.max,r=q.r*(1-(1-t)**3)*zoom*1.5,[x,y]=at(q.x,q.y),m=1+.07*(1-t)
  if(r<30)return
  const start=performance.now()
  g.save();g.beginPath();g.arc(x,y,r,0,PI*2);g.arc(x,y,r*.72,0,PI*2,true);g.clip()
  g.translate(x,y);g.scale(m,m);g.translate(-x,-y);g.drawImage(c,0,0,c.width/dpr,c.height/dpr);g.restore()
  // A device that struggles with this keeps every other effect and drops only the bent air.
  if(performance.now()-start>4)slow++
 }
 return {blow,update,under,behind,over,frame,paper,bend,clear,lens:()=>lens,ground:k=>{if(k)base=grounds[k]?k:'stone';return floorOf()},setCalm:v=>{calm=v;if(v)clear()}}
})()
