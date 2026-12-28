// Bodies: quiet ink silhouettes. One colour, one thin edge of light, one narrow eye. Who somebody is shows in the outline alone.
// Presentation only. Points q: 0 head 1 neck 2 hip 3 elbow 4 hand 5 far elbow 6 far hand 7 knee 8 foot 9 far knee 10 far foot 11 shoulder 12 far shoulder (the last two may be missing)
const Figure=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,atan2}=Math,TAU=PI*2,ink='#15101b',cache=new Map()
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 const mix=(a,b,k)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('')}
 // cut: how the clothes hang · back: what follows the body · bulk: width of the shoulders · limb: thickness of arms and legs · folk: people who do not fight
 const styles={
  '':{cut:'gi',back:'scarf'},mask:{cut:'short'},hood:{cut:'gi',back:'cape'},helm:{cut:'plate',bulk:1.2,limb:1.12},straw:{cut:'robe',bulk:.86,limb:.84},horns:{cut:'short',bulk:1.42,limb:1.26},
  ninja:{cut:'gi',back:'scarf',bulk:.88,limb:.9},cap:{cut:'coat'},plume:{cut:'gi',back:'feathers',bulk:.9,limb:.93},crow:{cut:'coat',back:'feathers'},crown:{cut:'plate',back:'cape',bulk:1.2},
  bun:{cut:'robe',folk:1},kid:{cut:'gi',folk:1},beard:{cut:'robe',folk:1},scarf:{cut:'gi',back:'scarf'}
 }
 function outfit(hat,col,boss,calm){
  const key=hat+col+(boss?1:0)+(calm?2:0);let o=cache.get(key);if(o)return o
  const s=styles[hat]||styles[''],soft=s.folk||calm
  o={bulk:1,limb:1,back:'',...s,boss,col,body:mix(ink,col,soft?.3:.09),deep:mix('#2b2434',col,soft?.3:.14),rim:mix(col,'#fff4e0',.45),shade:mix(col,ink,.42)}
  if(boss&&!o.back)o.back='cape'
  cache.set(key,o);return o
 }

 let g,k,q,o,f,e,flat,t,r0
 const on=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
 // A limb that swells at the muscle and thins at the joint.
 function limb([a,b,r,s,m],add,dx,dy){
  const x=a[0]+dx,y=a[1]+dy,u=b[0]+dx,v=b[1]+dy,n=atan2(v-y,u-x),c=cos(n+PI/2),z=sin(n+PI/2),R=(r+add)*k,Q=(s+add)*k,M=((m||(r+s)/2)+add)*k*1.06,mx=x+(u-x)*.38,my=y+(v-y)*.38
  g.beginPath();g.moveTo(x+c*R,y+z*R);g.arc(x,y,R,n+PI/2,n+PI*1.5);g.quadraticCurveTo(mx-c*M,my-z*M,u-c*Q,v-z*Q);g.arc(u,v,Q,n-PI/2,n+PI/2);g.quadraticCurveTo(mx+c*M,my+z*M,x+c*R,y+z*R);g.fill()
 }
 function cloth(p,add,dx,dy){g.beginPath();g.moveTo(p[0][0]+dx,p[0][1]+dy);for(let i=1;i<p.length;i++){const a=p[i];a.length>2?g.quadraticCurveTo(a[0]+dx,a[1]+dy,a[2]+dx,a[3]+dy):g.lineTo(a[0]+dx,a[1]+dy)}g.closePath();g.fill();if(add){g.lineWidth=add*2*k;g.lineJoin='round';g.stroke()}}
 // First the light behind the group, then the group itself. That is all the shading there is.
 function group(tone,parts,light=1){
  const thin=min(1,1.5/k)
  if(!flat&&light)for(const [c,add,d] of [[o.rim,.75*thin,-.75*thin]]){g.fillStyle=g.strokeStyle=c;for(const a of parts)(a.length===5||typeof a[2]==='number'?limb:cloth)(a,add,d*.7*k,d*k)}
  g.fillStyle=g.strokeStyle=flat||tone;for(const a of parts)(a.length===5||typeof a[2]==='number'?limb:cloth)(a,0,0,0)
 }
 function band(c,w,...p){g.strokeStyle=flat||c;g.lineWidth=w*k;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
 // A strip of silk: narrow at the knot, wider in the wind, pointed at the end.
 function silk(c,w,x,y,...p){
  const a=[[x,y]];for(let i=0;i<p.length;i+=2)a.push([p[i],p[i+1]]);const n=a.length-1,L=[],R=[]
  a.forEach((m,i)=>{const b=a[min(n,i+1)],d=a[max(0,i-1)],v=atan2(b[1]-d[1],b[0]-d[0])+PI/2,z=w*k*(i===n?.12:.45+.55*sin(i/n*PI*.8));L.push([m[0]+cos(v)*z,m[1]+sin(v)*z]);R.unshift([m[0]-cos(v)*z,m[1]-sin(v)*z])})
  g.fillStyle=flat||c;g.beginPath();smooth([...L]);smooth([...R],1);g.closePath();g.fill()
 }
 function smooth(p,more){more?g.lineTo(...p[0]):g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p[p.length-1])}

 // The sole lies flat while the foot stands (r.sole: 0 free, 1 standing), otherwise it follows the shin.
 function toes(a,b){const lean=min(1,abs(b[0]-a[0])/(18*k)),ux=(b[0]-a[0])/(18*k),uy=(b[1]-a[1])/(18*k),d=f*(e||.01);const x=b[0]+(uy*d*8+ux*2)*k,y=b[1]-1.2*k-(lean>.2?ux*d*8*k:0),w=r0.sole?.[b===q[8]?0:1]||0;return w?[x+(b[0]+d*8.6*k-x)*w,y+(b[1]-1.1*k-y)*w]:[x,y]}
 function leg(i,j){const h=q[2],a=q[i],b=q[j],ankle=on(a,b,.9),w=o.limb,full=o.cut==='plate'?.9:1.12;return [[h,a,5.6*w,4.9*w*full,6.4*w*full],[a,ankle,4.9*w*full,2.3*w,4.6*w*full],[ankle,toes(a,b),2.7*w,1.5*w,2.6*w]]}
 // The shoulder travels with its arm. Wide people have wide shoulders.
 function shoulder(i,far){const n=q[1],s=q[i===3?11:12];return s?[n[0]+(s[0]-n[0])*o.bulk,s[1]]:[n[0]+(far?2.4:-2.4)*f*e*k*o.bulk,n[1]+3.6*k]}
 function arm(i,j,far){const w=o.limb,s=shoulder(i,far),a=q[i],b=q[j];return [[s,a,4.4*w,3.1*w,4.2*w],[a,b,3.2*w,2.1*w,3.4*w],[b,on(b,on(a,b,1.18),1),3.3*w,2.7*w,3.1*w]]}
 function trunk(){
  const n=q[1],h=q[2],l=hypot(h[0]-n[0],h[1]-n[1])||1,ux=(h[0]-n[0])/l,uy=(h[1]-n[1])/l,z=(.7+.3*abs(e))*o.bulk
  const P=(u,w)=>[n[0]+(h[0]-n[0])*u-uy*w*k*z,n[1]+(h[1]-n[1])*u+ux*w*k*z],parts=[]
  parts.push([P(-.06,-3),[...P(-.02,-7),...P(.12,-7.6)],[...P(.42,-7.6),...P(.82,-4.6)],P(1.06,-5.8),P(1.06,5.8),P(.82,4.6),[...P(.42,7.6),...P(.12,7.6)],[...P(-.02,7),...P(-.06,3)]])
  parts.push([on(n,h,.02),on(n,q[0],.6),3,2.6,2.8])
  if(o.cut!=='short'){
   // Hems follow the knees, so the clothes tell the direction of every move.
   const u=({gi:.34,plate:.4,coat:1.02,robe:1.3})[o.cut],[A,B]=q[7][0]<q[9][0]?[7,9]:[9,7],reach=(i)=>u<=1?on(h,q[i],u):on(q[i],q[i+1],u-1),a=reach(A),b=reach(B),[L,R]=P(.8,-5)[0]<P(.8,5)[0]?[P(.8,-5),P(.8,5)]:[P(.8,5),P(.8,-5)],s=(3.6+u*2.6)*k
   parts.push([L,[L[0]-1.5*k,(L[1]+a[1])/2,a[0]-s,a[1]+1.5*k],[(a[0]+b[0])/2,max(a[1],b[1])+3*k,b[0]+s,b[1]+1.5*k],[R[0]+1.5*k,(R[1]+b[1])/2,...R]])
  }
  return {parts,P}
 }
 function plates(i,far){
  if(o.cut!=='plate')return;const s=shoulder(i,far),a=q[i],v=atan2(a[1]-s[1],a[0]-s[0])-PI/2,M=(x,y)=>[s[0]+(cos(v)*x-sin(v)*y)*k,s[1]+(sin(v)*x+cos(v)*y)*k]
  group(far?o.deep:o.body,[[M(-7.4,7),[...M(-8.4,-6),...M(0,-6.4)],[...M(8.4,-6),...M(7.4,7)],[...M(0,4),...M(-7.4,7)]]]);if(!flat)band(o.col,1.1,...M(-6.6,5.2),...M(0,3),...M(6.6,5.2))
 }
 // One end of the scarf: tied narrow, opened by the wind, cut like a swallow's tail, with a fold that wanders along it.
 function tail(p,w,c,dark){
  const n=p.length-1,L=[],R=[];if(hypot(p[n].x-p[0].x,p[n].y-p[0].y)+abs(p[n>>1].x-p[0].x)<3*k)return
  for(let i=0;i<=n;i++){const a=p[max(0,i-1)],b=p[min(n,i+1)],d=hypot(b.x-a.x,b.y-a.y)||1,u=i/n,z=w*k*(.5+.75*sin(min(1,u*1.12)*PI*.62)+.16*sin(t*.16-i*1.1)*u),x=-(b.y-a.y)/d*z,y=(b.x-a.x)/d*z;L.push([p[i].x+x,p[i].y+y]);R.unshift([p[i].x-x,p[i].y-y])}
  const z=p[n],y=p[n-1],m=[z.x-(z.x-y.x)*.8,z.y-(z.y-y.y)*.8]
  g.fillStyle=flat||c;g.beginPath();smooth(L);g.lineTo(...m);smooth(R,1);g.closePath();g.fill();if(flat)return
  g.strokeStyle=dark;g.lineWidth=1.1*k;g.lineCap='round';g.beginPath();for(let i=1;i<n;i++){const s=.35*sin(t*.12-i*.9),q=[p[i].x+(L[i][0]-p[i].x)*s,p[i].y+(L[i][1]-p[i].y)*s];i>1?g.lineTo(...q):g.moveTo(...q)}g.stroke()
 }
 // Scarf, cape or feathers: one chain of loose points, dressed three ways.
 function back(chain){
  if(r0.tails)return r0.tails.length>1&&tail(r0.tails[1].p,2.7,o.shade,mix(o.shade,ink,.3)),tail(r0.tails[0].p,3.5,o.col,o.shade)
  const n=chain?.length;if(!o.back||!(n>2))return
  const a=chain[0],z=chain[n-1],paint=(c0,c1)=>{if(flat)return flat;const v=g.createLinearGradient(a.x,a.y,z.x+.1,z.y);v.addColorStop(0,c0);v.addColorStop(1,c1);return v}
  if(o.back==='scarf'){const p=chain.slice(1).flatMap((c,i)=>[c.x,c.y+sin(t/9-i*.9)*i*.5*k]);silk(o.shade,3.2,a.x,a.y+1.5*k,...p.map((v,i)=>i%2?v+(2+i*.5)*k:v+f*2*k));silk(o.col,3.4,a.x,a.y,...p);return}
  const w=i=>(4.4+i*15.6/(n-1))*(o.boss?1.1:.9),L=[],R=[];chain.forEach((c,i)=>{const b=chain[min(n-1,i+1)],d=chain[max(0,i-1)],v=atan2(b.y-d.y,b.x-d.x)+PI/2;L.push([c.x+cos(v)*w(i)*k*.62,c.y+sin(v)*w(i)*k*.62]);R.unshift([c.x-cos(v)*w(i)*k*.62,c.y-sin(v)*w(i)*k*.62])})
  g.fillStyle=paint(o.shade,mix(o.shade,ink,.35));g.beginPath();smooth(L);const A=L[n-1],B=R[0],p=chain[n-2],m=o.back==='feathers'?4:2
  for(let i=0;i<m;i++){const u=(i+.5)/m,v=(i+1)/m,d=o.back==='feathers'?1.1:-.5;g.quadraticCurveTo(A[0]+(B[0]-A[0])*u+(z.x-p.x)*d*1.6,A[1]+(B[1]-A[1])*u+(z.y-p.y)*d*1.6,A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v)}
  smooth(R,1);g.closePath();g.fill();if(!flat){g.strokeStyle=o.col;g.lineWidth=1.1*k;g.beginPath();smooth(L);g.stroke()}
 }
 function head(r){
  const [x,y]=q[0],n=q[1],d=f*(abs(e)<.12?.12:e),a=atan2(y-n[1],x-n[0])+PI/2,R=8.4*k,oval=(add,s)=>{g.beginPath();g.ellipse(x-s*.7,y+1.5*k-s,R*.93+add,R*1.08+add,a,0,TAU);g.fill()}
  if(!flat){const v=.75*min(k,1.5);g.fillStyle=o.rim;oval(v,v)}g.fillStyle=flat||o.body;oval(0,0)
  if(o.back==='scarf'||r.tails){const p=on(n,q[0],.16);if(!flat){g.fillStyle=o.shade;g.beginPath();g.ellipse(p[0],p[1]+1.6*k,6.6*k,3.4*k,a,0,TAU);g.fill()}g.fillStyle=flat||o.col;g.beginPath();g.ellipse(p[0],p[1],6.4*k,3.1*k,a-.12*f,0,TAU);g.fill()}
  if(flat)return
  if(!r.hat||r.hat==='scarf'||r.hat==='mask'){
   // The headband is the mark of every fighter.
   const v=sin(t/8)*2,w=y-2.2*k,h=x-f*7.4*k;silk(o.shade,1.7,h,w,h-f*6*k,w+(3+v*.4)*k,h-f*13*k,w+(5+v)*k);silk(o.col,1.8,h,w,h-f*7*k,w+(v*.4)*k,h-f*16*k,w+(1+v)*k)
   band(o.col,2.6,x-7.4*k,w+.4*k,x,w-.5*k,x+7.4*k,w+.4*k)
  }
  if(e<-.1)return
  const u=x+d*4.4*k,v=y+(r.hat?1:1.6)*k
  if(r.dead){for(const m of [-1,1])band('#f6ead2',1.1,u-2*k,v-2*m*k,u+2*k,v+2*m*k);return}
  if(r.shut||(t+(r.id||0)*37)%230<6){band('#f6ead2',.9,u-2.6*k,v,u+2.6*k,v);return}
  g.fillStyle=o.boss?mix(o.col,'#ffffff',.6):'#f6ead2';g.beginPath();const c=r.calm?.1:1;g.moveTo(u-f*3.6*k,v-1.5*c*k);g.quadraticCurveTo(u+f*k,v-1.1*k,u+f*3.4*k,v+.7*c*k);g.quadraticCurveTo(u,v+1.8*k,u-f*3.6*k,v-1.5*c*k);g.fill()
 }
 function sash(P){
  const a=P(.84,-5),b=P(.84,5),s=(q[2][0]-q[1][0])*0+(P(.5,1)[0]>P(.5,-1)[0]?1:-1)*f*(e>=0?1:-1),m=P(.86,-3.6*s);band(o.col,2.9,...a,...b)
  for(const v of [0,1]){const w=sin(t/10+v*1.3)*1.6-(q.vx||0)*.6;silk(v?o.shade:o.col,1.5,m[0],m[1],m[0]-f*(2+v*2)*k+w*.4*k,m[1]+6*k,m[0]-f*(3+v*4)*k+w*k,m[1]+(14-v*3)*k)}
 }
 const wrap=(i,j,c)=>{if(!flat&&!styles[o.hat]?.folk)band(c,2.6,...on(q[i],q[j],.72),...on(q[i],q[j],.9))}
 function paint(ctx,pts,r){
  g=ctx;q=pts;k=r.k;r0=r;f=r.f;e=cos((r.turn||0)*PI/180);flat=r.flat||null;t=r.ticks||0;q.vx=r.vx||0;o=outfit(r.hat||'',r.col,r.boss,r.calm)
  // Seen from behind, the far arm and leg are the near ones.
  const b=e<0,A=b?[3,4,7,8]:[5,6,9,10],B=b?[5,6,9,10]:[3,4,7,8],{parts,P}=trunk()
  if(!b)back(r.chain)
  group(o.deep,arm(A[0],A[1],true),.5);wrap(A[0],A[1],o.shade);plates(A[0],true);group(o.deep,leg(A[2],A[3]))
  group(o.body,[...leg(B[2],B[3]),...parts]);sash(P);head(r);if(r.hatter)r.hatter()
  group(o.body,arm(B[0],B[1],false));wrap(B[0],B[1],o.col);plates(B[0],false)
  if(b)back(r.chain)
 }
 const scarfed=hat=>(styles[hat]||styles['']).back==='scarf'
 return {paint,outfit,mix,ink,scarfed}
})()
