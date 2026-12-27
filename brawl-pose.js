// Keyframed bodies. Angles in degrees: limbs 0 = down, 90 = forward, 180 = up; spine 0 = upright, + = lean forward.
// [shift, spine, head, front arm upper/fore, rear arm upper/fore, front leg thigh/shin, rear leg thigh/shin, roll, hip height or 0]
const Poses=(()=>{
 const {PI,sin,cos,min,max,abs}=Math
 const P=(shift,spine,head,a,b,c,d,e,f,g,h,roll=0,hip=0)=>[shift,spine,head,a,b,c,d,e,f,g,h,roll,hip]
 const idle=P(0,9,4,42,128,18,112,27,-6,-24,-40)
 // wind-up, contact, special motion: 'turn' spins around the vertical axis, 'flip' somersaults
 const moves={
  jab1:[P(-3,0,2,58,150,8,118,20,-8,-24,-42),P(8,20,10,90,90,-5,116,38,2,-36,-46)],
  jab2:[P(-1,2,2,46,132,-45,85,22,-6,-22,-40),P(13,30,16,12,122,92,91,42,2,-46,-54)],
  hook:[P(-7,-16,-6,40,132,-85,5,28,0,-18,-36),P(13,34,18,-10,100,98,66,46,2,-48,-58)],
  spin:[P(-2,12,0,20,110,-30,60,32,-14,-8,-42),P(6,-32,-14,64,132,-40,30,100,98,-7,-12),'turn'],
  body:[P(-3,18,12,40,125,-50,60,36,-22,-26,-62),P(12,44,24,20,118,68,76,58,-16,-46,-68)],
  knee:[P(-3,16,8,78,128,66,122,6,-40,-26,-54),P(13,-8,6,58,16,44,10,114,4,-10,-18)],
  upper:[P(-3,38,24,34,98,-24,26,54,-28,-36,-80),P(8,-14,-18,14,108,166,173,16,0,-18,-28)],
  axe:[P(-1,-22,-6,42,122,-24,58,152,156,-6,-10),P(12,24,16,24,98,-46,14,60,64,-18,-34)],
  launch:[P(-5,26,12,44,122,8,92,-12,-66,12,-42),P(8,-38,-22,72,122,-66,-36,144,148,-10,-14)],
  sweep:[P(-3,32,22,50,120,14,86,40,-64,16,-86),P(6,-20,12,-44,-64,-62,-92,82,87,62,-72)],
  flash:[P(-2,36,20,60,110,40,90,46,-50,-10,-84),P(4,-24,-12,122,150,-120,-150,128,132,64,20,0,52),'flip'],
  drop:[P(0,14,6,50,120,-40,20,58,-40,-10,-70,0,44),P(12,-78,-24,34,64,-14,24,93,91,85,87,0,44)],
  back:[P(-4,4,0,20,100,60,140,28,-6,-24,-40),P(10,14,8,97,91,-62,-24,36,0,-38,-48),'turn'],
  air:[P(-2,-6,0,40,130,-60,70,50,-30,-20,-80,0,38),P(8,20,8,30,112,96,92,62,-6,-24,-76,0,38)],
  air2:[P(-2,8,0,40,130,-10,90,60,-60,-10,-70,0,38),P(8,-26,-8,62,114,-44,18,99,96,22,-64,0,38)],
  slam:[P(0,-14,-4,158,170,148,164,62,-34,30,-62,0,40),P(4,34,26,58,112,-74,-42,12,4,66,-52,0,36)],
  katana:[P(-6,-18,-4,152,198,140,180,24,-8,-20,-40),P(12,32,14,66,72,58,80,50,4,-46,-58)],
  hammer:[P(-8,-28,-8,176,222,168,205,22,-8,-16,-36),P(13,42,20,58,50,52,58,54,2,-46,-62)],
  grab:[P(-2,4,4,60,110,50,110,24,-4,-24,-42),P(10,18,8,86,82,80,86,40,2,-38,-48)],
  fury:[P(-8,34,18,-52,-78,-60,-88,50,-24,-34,-78),P(6,38,4,-66,-84,-74,-92,66,-8,-52,-88)]
 }
 const states={
  guard:P(-4,-3,10,64,152,50,146,28,-10,-24,-44),duck:P(-2,16,12,50,140,30,130,54,-30,-34,-84),
  head:P(-9,-30,-44,6,56,-34,16,34,8,-20,-28),gut:P(-8,48,44,40,18,30,6,44,-14,-12,-54),leg:P(-5,24,20,70,100,-50,-20,50,-30,-30,-80),
  crumple:P(-6,-20,-30,30,40,-30,-10,40,-46,-20,-84),splat:P(0,-8,-24,122,146,-112,-134,24,-2,-22,-6),
  tumble:P(0,-24,-32,116,138,-118,-142,54,8,-22,-66,0,36),lie:P(0,0,-6,22,44,-24,-34,12,0,-8,-32,-88,8),
  kneel:P(0,34,24,30,16,-16,-6,72,-14,-30,-92),rise:P(0,-6,0,38,112,-24,64,28,-14,4,-46,0,36),fall:P(0,8,4,112,146,-98,-128,42,-16,-14,-42,0,36),
  held:P(0,-16,-34,122,146,-60,-90,32,12,-16,-34,0,36),lift:P(-2,-20,-10,150,164,140,160,28,-8,-24,-40),wall:P(0,-6,0,130,160,30,80,64,-34,18,-30,0,34),
  roll:P(0,70,54,70,140,60,130,112,-30,90,-48,0,20),step:P(-6,-12,0,54,134,30,118,44,6,-34,-30),frozen:P(-3,-10,-14,80,120,-40,-10,30,-4,-24,-36),
  win:P(0,-6,-8,164,172,20,100,20,0,-20,-28),air:P(0,4,0,60,110,-40,20,46,-20,-20,-60,0,36)
 }
 const D=PI/180
 const reach=(t,s)=>18*cos(t*D)+18*cos(s*D)
 const hipOf=c=>c[12]||max(9,reach(c[7],c[8]),reach(c[9],c[10]))
 const mix=(a,b,k)=>a.map((v,i)=>i===12?hipOf(a)+(hipOf(b)-hipOf(a))*k:v+(b[i]-v)*k)
 const ease=k=>k*k*(3-2*k)
 function gait(phase,back,pace){
  const s=sin(phase),c=cos(phase),k=pace
  return P(0,back?-3:8+11*k,2,42-s*34*k,122-s*10,16+s*34*k,106+s*8,s*(26+16*k),s*(26+16*k)-10-max(0,c)*58*k,-s*(26+16*k),-s*(26+16*k)-10-max(0,-c)*58*k)
 }
 // Follow the hand of a clock, not a spring: wind up, snap, hold, recover.
 function strike(a,m){
  const [w,h]=moves[a.k],q=a.age,snap=max(2,m[0]*.3|0)
  if(a.k==='slam')return mix(w,h,min(1,max(0,(q-6)/4)))
  if(q<m[0]-snap)return mix(idle,w,ease(min(1,q/(m[0]-snap))))
  if(q<=m[0])return mix(w,h,ease((q-m[0]+snap)/snap))
  if(q<=m[1]+3)return h
  return mix(h,idle,ease(min(1,(q-m[1]-3)/(m[2]-m[1]-3))))
 }
 // Target pose and how quickly the body should reach it.
 function target(p,r,t,m,by){
  const a=p.act
  if(p.held>=0){const q=by?.act?.age||0;return {pose:[...states.held],rate:.6,roll:q<13?-8:(by.act.back?-1:1)*-min(168,(q-13)*10)}}
  if(p.down){const u=p.down;return {pose:u>14?states.lie:mix(idle,states.kneel,min(1,u/9)),rate:u>14?.5:.3,roll:null}}
  if(p.frozen)return {pose:states.frozen,rate:.3}
  if(p.stick)return {pose:states.splat,rate:1}
  if(p.stun>5||p.splat&&p.stun){
   if(p.ground<0&&p.kd)return {pose:states.tumble,rate:.5,roll:r.roll-(p.vy<0?5:9)*(p.zone==='gut'?-1:1)}
   const long=p.stun>17&&p.zone==='gut'
   return {pose:long?mix(states.gut,states.kneel,.3+.1*sin(t/5)):states[p.zone]||states.head,rate:.8}
  }
  if(a?.k==='hold')return {pose:a.age<12?moves.grab[1]:a.age<28?states.lift:mix(states.lift,moves.hook[1],.8),rate:.4}
  if(a&&moves[a.k]&&!(p.gun&&!m[3]&&a.k!=='slam'&&a.k!=='fury'&&a.k!=='grab')){
   const k=max(0,min(1,(a.age-1)/m[0])),kind=moves[a.k][2]
   return {pose:strike(a,m),rate:.8,turn:kind==='turn'?ease(k)*360:0,roll:kind==='flip'?-360*ease(max(0,min(1,(a.age-4)/(m[2]-14)))):0}
  }
  if(p.dash||p.chase>=0){
   const ahead=p.dashDir===p.f||p.chase>=0
   if(p.chase>=0)return {pose:states.roll.with(12,34),rate:.6,roll:0}
   return ahead?{pose:states.roll,rate:.7,roll:(9-p.dash)*40}:{pose:states.step,rate:.6}
  }
  if(p.guard)return {pose:states.guard,rate:.6}
  if(p.wall&&p.ground<0)return {pose:states.wall,rate:.4}
  if(p.ground<0)return {pose:mix(states.rise,states.fall,max(0,min(1,(p.vy+5)/11))),rate:.25}
  if(r.land)return {pose:mix(idle,states.duck,r.land/8),rate:.6}
  const v=abs(p.vx)
  if(v>.6&&p.run)return {pose:gait(r.phase,p.vx*p.f<0,min(1,v/5.3)),rate:.45}
  const b=sin(t/13+p.id*2)
  return {pose:P(b,9+b*2,4,42+b*4,128-b*5,18-b*4,112+b*5,27+b*2,-6-b*3,-24-b,-40-b*2),rate:.22}
 }
 // Forward kinematics keeps every bone at its real length.
 function joints(c,p,turn,roll){
  const k=p.h/66,fx=p.f*cos(turn*D),out=[]
  const [shift,sp,hd,ua,fa,ub,fb,ta,sa,tb,sb,ro,hip]=c
  // Standing feet stay planted while two poses blend.
  const flat=max(9,reach(ta,sa),reach(tb,sb)),up=!hip||p.ground>=0&&!p.down&&abs(hip-flat)<15?flat:hip
  const down=(o,a,l)=>[o[0]+sin(a*D)*l,o[1]+cos(a*D)*l]
  const h=[shift,-up],n=[h[0]+sin(sp*D)*27,h[1]-cos(sp*D)*27]
  const head=[n[0]+sin((sp*.5+hd)*D)*15,n[1]-cos((sp*.5+hd)*D)*15]
  const s1=[n[0]+3,n[1]+4],s2=[n[0]-4,n[1]+4]
  const e1=down(s1,ua,14),h1=down(e1,fa,14),e2=down(s2,ub,14),h2=down(e2,fb,14)
  const k1=down(h,ta,18),f1=down(k1,sa,18),k2=down(h,tb,18),f2=down(k2,sb,18)
  const w=(ro+roll)*D,cy=hip&&hip<12?h[1]:h[1]-8,cw=cos(w),sw=sin(w)
  for(const [x,y] of [head,n,h,e1,h1,e2,h2,k1,f1,k2,f2]){
   const dx=x-h[0],dy=y-cy
   out.push([p.x+(h[0]+dx*cw-dy*sw)*fx*k,p.y+(cy+dx*sw+dy*cw)*k])
  }
  return out
 }
 // Which joint draws the sweep of a blow.
 const limb={jab1:4,jab2:6,hook:6,body:6,upper:6,back:4,air:6,katana:4,hammer:4,spin:8,knee:7,axe:8,launch:8,sweep:8,flash:8,drop:8,air2:8,slam:10}
 return {idle,target,joints,mix,limb,states}
})()
if(typeof module!=='undefined')module.exports=Poses
