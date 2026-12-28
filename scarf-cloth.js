// The scarf as cloth: chains of points with weight, inertia and air drag. Pictures only, the fight never reads them.
const Cloth=(()=>{
 const {sin,cos,min,max,abs,hypot,PI}=Math
 // n points, l apart. Every point remembers where it was: that difference is its speed.
 function strip(x,y,n,l){return {l,p:Array.from({length:n},(_,i)=>({x,y:y+i*l,u:x,v:y+i*l}))}}
 // A slow breeze with gusts, the same for everybody on the screen.
 const breeze=t=>.55*sin(t/83)+.4*sin(t/31+1.3)*sin(t/190)+.25
 // e: t, f (where the owner looks), k (size), floor, neck, hip, calm, turn (degrees, spins the cloth into a spiral), face (a light wind always comes from where the owner looks)
 function air(c,e,ax,ay){
  const p=c.p,n=p.length-1,wind=breeze(e.t)*(e.calm?.4:1)-(e.face||0),swirl=e.turn?cos(e.turn*PI/180):0
  for(let i=1;i<=n;i++){
   const q=p[i],o=p[i-1],vx=q.x-q.u,vy=q.y-q.v,dx=q.x-o.x,dy=q.y-o.y,d=hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,rx=wind-vx,ry=-vy
   // Broadside the cloth catches the air, along itself it slips through.
   const face=rx*nx+ry*ny,speed=min(14,hypot(rx,ry)),wave=sin(e.t*.36-i*.85+(c.seed||0))*speed*(e.calm?.02:.055)*i/n
   q.u=q.x;q.v=q.y
   q.x+=bound(vx*.955+face*nx*.17+rx*.018+nx*wave+(e.turn?bound(swirl*e.f*-(1.6+i*.12),3):0),34*e.k)
   q.y+=bound(vy*.965+face*ny*.17+ry*.018+ny*wave+.36*e.k,34*e.k)
  }
 }
 const bound=(v,m)=>max(-m,min(m,v))
 // The back and the shoulders are in the way, so the cloth lies on them.
 function drape(q,e,i){
  const [a,b]=e.neck,[c,d]=e.hip,ux=c-a,uy=d-b,L=ux*ux+uy*uy||1,w=max(0,min(1,((q.x-a)*ux+(q.y-b)*uy)/L)),x=q.x-a-ux*w,y=q.y-b-uy*w,m=hypot(x,y)||.01,r=(7.5-min(3,i*.4))*e.k
  if(m>=r)return
  let nx=x/m,ny=y/m;if(nx*e.f>-.2&&i<7){nx=-e.f*max(.5,abs(nx));ny*=.6}
  q.x+=nx*(r-m)*.6;q.y+=ny*(r-m)*.6
 }
 function hold(c,x,y,l){
  const p=c.p;p[0].x=x;p[0].y=y
  for(let n=0;n<3;n++)for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||.01,k=(d-l)/d,m=i===1||n===2?0:.4
   a.x+=dx*k*m;a.y+=dy*k*m;b.x-=dx*k*(1-m);b.y-=dy*k*(1-m)
   if(i>1){const o=p[i-2],ex=b.x-o.x,ey=b.y-o.y,z=hypot(ex,ey)||.01,s=1.72*l;if(z<s){const w=(s-z)/z*.2;b.x+=ex*w;b.y+=ey*w;o.x-=ex*w*.5;o.y-=ey*w*.5}}
  }
 }
 function step(c,x,y,e){
  const p=c.p,jx=x-p[0].x,jy=y-p[0].y
  // Carried to another place at once: the cloth goes along.
  if(hypot(jx,jy)>110)for(const q of p){q.x+=jx;q.u+=jx;q.y+=jy;q.v+=jy}
  p[0].u=p[0].x;p[0].v=p[0].y;air(c,e,x,y);hold(c,x,y,c.l*e.k*(c.grown??1))
  for(let i=1;i<p.length;i++){const q=p[i];if(e.neck)drape(q,e,i);if(q.y>e.floor-1){q.y=e.floor-1;q.u=q.x-(q.x-q.u)*.55}}
 }
 // A strip held in a hand and rolled in. Starts from the curve that was just drawn.
 function loose(mid,prev){
  const n=mid.length;return {l:hypot(mid[0]-mid[n-2],mid[1]-mid[n-1])/(n/2-1),age:0,p:Array.from({length:n/2},(_,i)=>({x:mid[i*2],y:mid[i*2+1],u:prev?prev[i*2]:mid[i*2],v:prev?prev[i*2+1]:mid[i*2+1]}))}
 }
 return {strip,step,loose,breeze}
})()
if(typeof module!=='undefined')module.exports=Cloth
