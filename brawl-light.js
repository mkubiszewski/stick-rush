// Light on a body: an edge lit by the sun, the moon or a blow, and a side that falls into shade.
// The body is painted once on its own sheet, exactly on the pixels of the screen, and comes back finished.
const Light=(()=>{
 const {min,max,abs,hypot,ceil,floor}=Math
 let body=null,edge=null,b=null,e=null,box=null,lamp=null,flashes=[],used=0,on=true,last=0,late=0
 const sheets=()=>{if(body)return;body=document.createElement('canvas');edge=document.createElement('canvas');b=body.getContext('2d');e=edge.getContext('2d')}
 const fit=(c,w,h)=>{if(c.width<w)c.width=w;if(c.height<h)c.height=h}
 // look: the painted place, W and H of the screen in its own pixels.
 function begin(look,W,H,dpr,allowed){
  // Pretty light must never cost the rhythm: after most of a second of late frames it goes out for good.
  const now=performance.now(),d=now-last;last=now;if(d<200)late=max(0,late+(d>21?1:-.6))
  used=0;on=on&&allowed&&late<40;flashes=flashes.filter(q=>--q.life>0)
  lamp=look?{x:W*dpr*look.sun[0],y:H*dpr*look.sun[1],col:look.rim,dark:look.dark,k:look.night?.95:.72}:null
 }
 // A strong blow lights everybody around for a moment, in its own colour.
 function flash(x,y,col,power){flashes.push({x,y,col,life:5+power*4,max:5+power*4,r:190+power*130});if(flashes.length>4)flashes.shift()}
 function source(m,x,y,wx,wy){
  let best=null
  for(const q of flashes){const d=hypot(q.x-wx,q.y-wy);if(d<q.r&&(!best||q.life>best.life))best=q}
  if(best){const u=m.a*best.x+m.c*best.y+m.e,v=m.b*best.x+m.d*best.y+m.f;return {x:u,y:v,col:best.col,k:min(1,.5+best.life/best.max),dark:lamp?.dark,flash:1}}
  return lamp
 }
 // Gives the sheet to paint on, or nothing when the body should be painted straight on the screen.
 // [l,t,r,b] is a box in the world around everything that belongs to the body.
 function open(g,l,t,r,d){
  if(!on||used>=6)return null
  const m=g.getTransform(),z=hypot(m.a,m.b),x=(l+r)/2,y=(t+d)/2,u=m.a*x+m.c*y+m.e,v=m.b*x+m.d*y+m.f
  const w=ceil((abs(m.a)*(r-l)+abs(m.c)*(d-t))/2)*2,h=ceil((abs(m.b)*(r-l)+abs(m.d)*(d-t))/2)*2
  if(w<16||w>1400||h>1400||u<-w/2||v<-h/2||u>g.canvas.width+w/2||v>g.canvas.height+h/2)return null
  const from=source(m,u,v,x,y);if(!from)return null
  used++;sheets();fit(body,w,h);fit(edge,w/2,h/2)
  box={w,h,x:floor(u-w/2),y:floor(v-h/2),u,v,z,from}
  b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='source-over';b.globalAlpha=1;b.clearRect(0,0,w,h)
  b.setTransform(m.a,m.b,m.c,m.d,m.e-box.x,m.f-box.y);return b
 }
 function close(g){
  const {w,h,x,y,u,v,z,from}=box,W=w/2,H=h/2,d=hypot(from.x-u,from.y-v)||1,lx=(from.x-u)/d,ly=(from.y-v)/d,o=1.05*z,n=o+(from.flash?1.5:1)*z
  // Half the size is enough for a soft edge. The line around the body stays dark, the light runs just inside it.
  e.setTransform(1,0,0,1,0,0);e.globalAlpha=1;e.globalCompositeOperation='copy';e.drawImage(body,0,0,w,h,-lx*o,-ly*o,W,H)
  e.globalCompositeOperation='destination-out';e.drawImage(body,0,0,w,h,-lx*n,-ly*n,W,H)
  e.globalCompositeOperation='source-in';e.fillStyle=from.col;e.fillRect(0,0,W,H)
  // The far side of the body turns away from the light.
  b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='source-atop'
  const s=b.createLinearGradient(W+lx*34*z,H+ly*34*z,W-lx*40*z,H-ly*40*z),dark=from.dark||'#140c1c'
  s.addColorStop(0,from.col+'2e');s.addColorStop(.42,from.col+'00');s.addColorStop(.5,dark+'00');s.addColorStop(1,dark+'5c');b.fillStyle=s;b.fillRect(0,0,w,h)
  b.globalAlpha=from.k*.85;b.drawImage(edge,0,0,W,H,0,0,w,h);b.globalAlpha=1;b.globalCompositeOperation='source-over'
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(body,0,0,w,h,x,y,w,h);g.restore()
 }
 return {begin,open,close,flash,clear:()=>{flashes=[]}}
})()
