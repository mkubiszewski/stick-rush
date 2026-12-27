// The painted look: paper, brush strokes and seals are made here once, at load, and handed to CSS and to the canvas.
// Presentation only. No state of the game is read or changed.
const Look=(()=>{
 const {PI,sin,cos,min,max,abs,hypot,atan2}=Math
 const ink='#17110f',paper='#ecdcb9',red='#cf2b1b',gold='#e3a92e'
 const root=typeof document==='undefined'?null:document.documentElement
 const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647
 // Smooth noise along a line, so edges look torn and not shaken.
 const wave=(r,n)=>{const v=Array.from({length:n+2},r);return x=>{const i=Math.floor(x*n),k=x*n-i;return v[i]+(v[i+1]-v[i])*k*k*(3-2*k)}}
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}

 // ---- Surfaces for CSS
 // An uneven rectangle: every side is drawn with its own slow and fast tremble.
 function rough(g,x,y,w,h,r,size,fine){
  const sides=Array.from({length:4},()=>[wave(r,5),wave(r,46)]),at=(i,k)=>(sides[i][0](k)-.5)*size+(sides[i][1](k)-.5)*fine
  g.beginPath()
  for(let k=0;k<1;k+=.02)g.lineTo(x+w*k,y+at(0,k))
  for(let k=0;k<1;k+=.02)g.lineTo(x+w+at(1,k),y+h*k)
  for(let k=0;k<1;k+=.02)g.lineTo(x+w*(1-k),y+h+at(2,k))
  for(let k=0;k<1;k+=.02)g.lineTo(x+at(3,k),y+h*(1-k))
  g.closePath()
 }
 function sheet(){
  const n=360,[c,g]=canvas(n,n),r=dice(41)
  g.shadowColor='#0009';g.shadowBlur=9;g.shadowOffsetY=4;rough(g,12,11,n-24,n-26,r,6,7);g.fillStyle='#fbf1d8';g.fill();g.shadowColor='transparent'
  rough(g,14,13,n-28,n-30,r,5,6);g.fillStyle=paper;g.fill();g.globalCompositeOperation='source-atop'
  for(let i=0;i<900;i++){g.strokeStyle=r()>.5?'#ffffff30':'#7a562a1c';g.lineWidth=.5+r();const x=r()*n,y=r()*n,a=r()*PI,l=4+r()*18;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*l*.5+r()*4,y+sin(a)*l*.5,x+cos(a)*l,y+sin(a)*l);g.stroke()}
  const q=g.createRadialGradient(n/2,n/2,n*.3,n/2,n/2,n*.72);q.addColorStop(0,'#a8763000');q.addColorStop(1,'#a876304d');g.fillStyle=q;g.fillRect(0,0,n,n)
  return c
 }
 function frame(fill,seed,edge=ink){
  const [c,g]=canvas(150,90),r=dice(seed)
  rough(g,5,5,140,80,r,3,3);g.fillStyle=edge;g.fill()
  if(fill){g.globalCompositeOperation=fill==='none'?'destination-out':'source-over';rough(g,8,7.6,134,74,r,3,2);g.fillStyle=fill==='none'?'#000':fill;g.fill()}
  return c
 }
 // One pull of a wide brush: bristles start and stop on their own, and run dry towards the end.
 function stroke(col,seed,w=520,h=104){
  const [c,g]=canvas(w,h),r=dice(seed),top=wave(r,7),bot=wave(r,7),lead=wave(r,16),tail=wave(r,20)
  g.strokeStyle=col;g.lineCap='round'
  for(let y=4;y<h-4;y+=1.6){
   const v=y/h,edge=min(1,min(v-.05-top(.2)*.06,.95-bot(.6)*.06-v)*9)
   if(edge<=0)continue
   const x0=9+lead(v)*22+(1-edge)*26,x1=w-10-tail(v)*78-(1-edge)*36
   g.lineWidth=2.6;g.beginPath()
   for(let k=0;k<=1;k+=.05){const x=x0+(x1-x0)*k;g.lineTo(x,y+sin(k*3+1)*2.4+(top(k)-.5)*5)}
   g.stroke()
  }
  g.globalCompositeOperation='destination-out'
  for(let i=0;i<54;i++){const y=h*(.08+r()*.84),x=w*(.6+r()*.3);g.lineWidth=.6+r()*2.2;g.globalAlpha=.5+r()*.5;g.beginPath();g.moveTo(x,y);g.lineTo(w,y+r()*4-2);g.stroke()}
  for(let i=0;i<14;i++){const y=h*r(),x=w*r()*.8;g.lineWidth=.5+r();g.globalAlpha=.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+30+r()*90,y+r()*3-1);g.stroke()}
  return c
 }
 // A round seal with a dry ring, used under the thumbs.
 function disc(){
  const n=220,[c,g]=canvas(n,n),r=dice(77),a=wave(r,9)
  g.fillStyle='#000b';g.beginPath();for(let i=0;i<60;i++){const q=i/60;g.lineTo(n/2+cos(q*PI*2)*(88+a(q)*5),n/2+sin(q*PI*2)*(88+a(q)*5))}g.fill()
  for(let i=0;i<13;i++){const from=.3+r()*.5,len=5+r()*1.2-(i>8?1.4:0);g.strokeStyle='#000';g.globalAlpha=.5+r()*.5;g.lineWidth=1.4;g.beginPath();g.arc(n/2+r()*2,n/2+r()*2,91+i*1.15,from,from+len);g.stroke()}
  return c
 }
 const brushes={}
 const brush=(col,seed=5)=>brushes[col+seed]??=stroke(col,seed)
 // A brush stroke of any length on the canvas. Only the middle stretches, the ends keep their bristles.
 function band(g,x,y,w,h,col=ink,seed=5,flip){
  const c=brush(col,seed),a=min(w*.4,h*1.1),b=min(w*.5,h*1.7)
  if(flip){g.save();g.translate(x*2+w,0);g.scale(-1,1)}
  g.drawImage(c,0,0,90,104,x,y,a,h);g.drawImage(c,90,0,270,104,x+a-1,y,w-a-b+2,h);g.drawImage(c,360,0,160,104,x+w-b,y,b,h)
  if(flip)g.restore()
 }
 function dress(){
  if(!root)return
  const set=(k,c)=>root.style.setProperty(k,`url(${c.toDataURL()})`)
  set('--sheet',sheet());set('--frame',frame('none',9));set('--slab',frame('',12));set('--frame-red',frame('none',9,red));set('--frame-pale',frame('none',15,paper));set('--night',frame('#201916',15,paper))
  set('--red-stroke',brush(red));set('--ink-stroke',brush(ink,8));set('--gold-stroke',brush(gold,11));set('--pale-stroke',brush(paper,14));set('--disc',disc())
 }

 // ---- Letters
 const big='"Dela Gothic One",Impact,sans-serif',small='"Barlow Condensed","Arial Narrow",sans-serif'
 const font=size=>size>=17?`italic 400 ${size*.86}px ${big}`:`700 ${size*1.12}px ${small}`
 const ready=()=>typeof document==='undefined'||!document.fonts?Promise.resolve():Promise.all([`20px ${big}`,`700 20px ${small}`,`500 20px ${small}`].map(f=>document.fonts.load(f,'Zażółć VS 12'))).catch(()=>{})

 // ---- Health on the canvas: a slanted inked slot, one shape for every mode.
 function slot(g,x,y,w,h,flip){const k=h*.55*(flip?-1:1);g.beginPath();g.moveTo(x+max(0,k),y);g.lineTo(x+w+min(0,k)+(k>0?k:0)*0,y);g.lineTo(x+w-max(0,k),y+h);g.lineTo(x-min(0,k),y+h);g.closePath()}
 function bar(g,o){
  const {x,y,w,h,k,old=k,rage=0,col,flip,hot,pulse}=o,f=(v,c,yy,hh)=>{g.fillStyle=c;g.fillRect(flip?x+w*(1-v):x,yy,w*v,hh)}
  band(g,x-h*.7,y-h*.42,w+h*1.4,h*2.15,ink,8,flip)
  g.save();slot(g,x,y,w,h,flip);g.fillStyle='#4a3a33';g.fill();g.clip();f(max(k,old),'#fff6dc',y,h);f(k,hot?'#ff2745':col,y,h);g.fillStyle='#ffffff38';g.fillRect(x,y,w,h*.24);g.fillStyle='#0000002e';g.fillRect(x,y+h*.74,w,h*.3);g.restore()
  if(o.rage!==undefined){const q=h*.3,yy=y+h*1.16;g.save();slot(g,x,yy,w*.82,q,flip);if(flip){g.restore();g.save();slot(g,x+w*.18,yy,w*.82,q,flip)}g.fillStyle='#4a3a33';g.fill();g.clip();const u=w*.82;g.fillStyle=rage>=1?(pulse?'#fff':gold):'#e8792a';g.fillRect(flip?x+w-u*rage:x,yy,u*rage,q);g.restore()}
 }
 // Won rounds as seals: red when taken, an empty square when not.
 function seals(g,x,y,size,won,goal,dir){
  for(let i=0;i<goal;i++){
   g.save();g.translate(x+dir*(i+.5)*size*1.35,y);g.rotate(PI/4);const a=size*.72
   g.fillStyle=ink;g.fillRect(-a/2-2,-a/2-2,a+4,a+4);if(i<won){g.fillStyle=red;g.fillRect(-a/2,-a/2,a,a);g.fillStyle=paper;g.fillRect(-a/6,-a/6,a/3,a/3)}else{g.fillStyle='#8d7a63';g.fillRect(-a/2,-a/2,a,a);g.fillStyle=ink;g.fillRect(-a/2+1.6,-a/2+1.6,a-3.2,a-3.2)}
   g.restore()
  }
 }

 // ---- Signs drawn by hand, one weight, used instead of system emoji.
 const signs={
  HIT:'M6 21v-4L3 13c-.8-1.300-.2-2.800 1.200-2.900L6 10V6.500C6 4.800 8.700 4.800 8.700 6.500 8.700 4 12 4 12 6.300 12 4.200 15.200 4.300 15.200 6.600 15.300 5 18.400 5.100 18.400 7.100V14c0 2-.9 3.200-2.400 4v3z',
  HEAVY:'M8 2l6 .5-.8 9.500 6.800 3.500c1.300.7 1.700 1.500 1.700 3V21H7.500L6.500 9zM1 5h4v2H1zM0 10h5v2H0zM2 15h4v2H2z',
  JUMP:'M12 1l8 9h-5v6H9v-6H4zM6 18h12v2H6zM8 21.500h8V23H8z',
  GUARD:'M12 1l9 3.500V11c0 5.500-3.500 9.800-9 12-5.500-2.200-9-6.500-9-12V4.500zM12 4.200L6 6.500V11c0 3.900 2.300 7 6 8.800z',
  THROW:'M3 20c0-9 5-14 12-14V1.500L23 9l-8 7.500V11c-5 0-8 3-8 9z',
  FURY:'M13 0c1 4 6 6.500 6 13.500C19 19.500 16 23.500 12 23.500S4.500 20.500 4.500 15c0-3 1.500-5 3-7 .3 2 1 3 2 3.700C9.500 7 10.500 3 13 0zM12.200 13c-1.700 2-2.700 3.300-2.700 5 0 1.900 1 3 2.600 3s2.700-1.200 2.700-3c0-2-1.500-3-2.600-5z'
 }
 function sign(name,label){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${signs[name]}"/></svg><span>${label}</span>`}

 // ---- The title picture. Two moods: a duel against a red sun, and a lone walker under the moon.
 let art={}
 const lerp=(a,b,k)=>a+(b-a)*k
 function blob(g,x,y,r,col,seed,dry){
  const q=dice(seed),a=wave(q,11);g.fillStyle=col;g.beginPath();for(let i=0;i<=90;i++){const k=i/90,v=r*(1+(a(k<.5?k*2:2-k*2)-.5)*.02+(q()-.5)*.004);g.lineTo(x+cos(k*PI*2)*v,y+sin(k*PI*2)*v)}g.fill()
  if(!dry)return
  g.save();g.clip();g.globalAlpha=.16;for(let i=0;i<70;i++){const y0=y-r+q()*r*2;g.strokeStyle=q()>.45?dry:'#7d1008';g.lineWidth=.5+q()*r*.018;g.beginPath();g.moveTo(x-r+q()*r*.8,y0);g.quadraticCurveTo(x,y0+r*.05,x+r*(.2+q()*.9),y0+q()*r*.05);g.stroke()}g.restore()
 }
 function ridge(g,W,H,base,high,col,fade,seed,step=7){
  const r=dice(seed),z=max(.45,min(1,W/H/1.6)),a=wave(r,max(2,5*z|0)),b=wave(r,max(5,17*z|0)),c=wave(r,90),top=x=>base-high*(.25+a(x)*.75)-high*.24*b(x)-high*.045*c(x)
  const q=g.createLinearGradient(0,base-high*1.1,0,base+high*.35);q.addColorStop(0,col);q.addColorStop(1,fade);g.fillStyle=q
  g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=step)g.lineTo(x,top(x/W));g.lineTo(W+step,top(1));g.lineTo(W,H);g.fill()
  return top
 }
 function pagoda(g,x,y,k,col,lit){
  g.fillStyle=col;for(let i=0;i<4;i++){const w=k*(1-i*.17),v=y-i*k*.62;g.fillRect(x-w*.42,v-k*.6,w*.84,k*.62);g.beginPath();g.moveTo(x-w*.86,v-k*.42);g.quadraticCurveTo(x-w*.4,v-k*.52,x-w*.24,v-k*.8);g.lineTo(x+w*.24,v-k*.8);g.quadraticCurveTo(x+w*.4,v-k*.52,x+w*.86,v-k*.42);g.lineTo(x+w*.7,v-k*.36);g.lineTo(x-w*.7,v-k*.36);g.fill();if(lit){g.fillStyle=lit;for(const d of [-.2,.02])g.fillRect(x+w*d,v-k*.28,w*.16,k*.2);g.fillStyle=col}}
  g.fillRect(x-k*.02,y-k*3.6,k*.04,k)
 }
 function pine(g,x,y,k,col,seed){
  const r=dice(seed);g.strokeStyle=g.fillStyle=col;g.lineCap='round';let px=x,py=y
  for(let i=0;i<7;i++){const nx=px+(r()-.35)*k*.16,ny=py-k*.15;g.lineWidth=k*(.075-i*.008);g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.stroke();px=nx;py=ny
   if(i>1)for(const d of [-1,1]){const l=k*(.42-i*.03)*(.6+r()*.6),bx=px+d*l,by=py+r()*k*.05;g.lineWidth=k*.018;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+d*l*.5,py+k*.04,bx,by);g.stroke();for(let j=0;j<5;j++){const w=l*(.3+r()*.25),cx=lerp(px,bx,.35+j*.17),cy=lerp(py,by,.35+j*.17)-k*.02;g.beginPath();g.ellipse(cx,cy,w,k*.028*(1+r()*.6),0,0,PI*2);g.fill()}}
  }
 }
 function backdrop(W,H,night,dpr){
  const [c,g]=canvas(W*dpr,H*dpr),r=dice(night?19:23),tall=H>W,sx=W*(tall?.56:.655),sy=H*(tall?.19:.42),sr=tall?min(W*.36,H*.165):min(H*.4,W*.25);g.scale(dpr,dpr)
  const q=g.createLinearGradient(0,0,0,H);for(const [k,v] of night?[[0,'#0d1226'],[.45,'#1d2946'],[.75,'#41405c'],[1,'#58435a']]:[[0,'#ead6a6'],[.42,'#f0d6a0'],[.7,'#eab276'],[1,'#dd8a58']])q.addColorStop(k,v);g.fillStyle=q;g.fillRect(0,0,W,H)
  if(night){for(let i=0;i<120;i++){g.globalAlpha=.2+r()*.6;g.fillStyle='#fbf1d8';g.fillRect(r()*W,r()*H*.6,1.6,1.6)}g.globalAlpha=1}
  if(night){const z=g.createRadialGradient(sx,sy,sr*.7,sx,sy,sr*2);z.addColorStop(0,'#f6e6b844');z.addColorStop(1,'#f6e6b800');g.fillStyle=z;g.fillRect(0,0,W,H)}
  blob(g,sx,sy,sr,night?'#f1e2b6':red,3,night?'#b7a57a':'#ff7a4a')
  // Long flat clouds, the way prints leave the paper bare.
  for(let i=0;i<9;i++){const y=H*(.12+r()*.5),x=W*(r()*1.1-.1),w=W*(.16+r()*.3),h=H*(.006+r()*.012);g.globalAlpha=night?.12:.5;g.fillStyle=night?'#aab4d6':'#f7e8c4';g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.ellipse(x+w*.3,y+h*1.3,w*.6,h*.8,0,0,PI*2);g.fill()}g.globalAlpha=1
  const tone=night?[['#3a4668','#4e567600'],['#28314f','#3e436000'],['#171d36','#272b4600']]:[['#c98f72','#efc79100'],['#8d5a54','#e09a6a00'],['#533339','#b3604a00']]
  const f=tall?.44:1;ridge(g,W,H,H*.7*f,H*.34*f,...tone[0],7);ridge(g,W,H,H*.78*f,H*.27*f,...tone[1],31);const top=ridge(g,W,H,H*.88*f,H*.2*f,...tone[2],58)
  const px=W*(tall?.16:.93);pagoda(g,px,top(px/W)+4,H*(tall?.035:.055),night?'#10152a':'#4a2b30',night?'#ff8a3a':'')
  if(!tall)pine(g,W*.99,H*.93,H*.7,night?'#0b1020':'#4a2a2b',5)
  // The ground is one loaded brush pull with grass flicked out of it.
  const gy=H*(tall?.37:.86),a=wave(r,6),b=wave(r,60),land=x=>gy-H*.02*a(x/W)-H*.008*b(x/W);g.fillStyle=night?'#070a15':ink;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+6;x+=6)g.lineTo(x,land(min(x,W)));g.lineTo(W+6,H);g.fill()
  g.strokeStyle=night?'#070a15':ink;g.lineCap='round';for(let i=0;i<W/7;i++){const x=r()*W,l=H*(.008+r()*r()*.045);g.lineWidth=1+r()*1.6;g.beginPath();g.moveTo(x,land(x)+3);g.quadraticCurveTo(x+l*.1,land(x)-l*.6,x+l*(.3+r()*.4),land(x)-l);g.stroke()}
  for(let i=0;i<2600;i++){g.fillStyle=r()>.5?'#ffffff0c':'#0000000f';g.fillRect(r()*W,r()*H,1+r()*2,1)}
  return {c,sx,sy,sr,gy,tall}
 }
 // One limb: a filled shape that swells in the middle, so an arm looks painted and not drawn with a ruler.
 function limb(g,a,b,wa,wb,bulge=.15){
  const d=hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/d,(b[0]-a[0])/d],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],wm=(wa+wb)/2*(1+bulge)
  g.beginPath();g.moveTo(a[0]+n[0]*wa,a[1]+n[1]*wa);g.quadraticCurveTo(m[0]+n[0]*wm*1.15,m[1]+n[1]*wm*1.15,b[0]+n[0]*wb,b[1]+n[1]*wb);g.lineTo(b[0]-n[0]*wb,b[1]-n[1]*wb);g.quadraticCurveTo(m[0]-n[0]*wm,m[1]-n[1]*wm,a[0]-n[0]*wa,a[1]-n[1]*wa);g.fill()
  for(const [p,w] of [[a,wa],[b,wb]]){g.beginPath();g.arc(p[0],p[1],w,0,PI*2);g.fill()}
 }
 function scarf(g,x,y,dx,dy,len,w,col,t,seed){
  const pts=[];for(let i=0;i<=22;i++){const k=i/22,a=sin(k*7-t*.07+seed)*len*.075*k+sin(k*15-t*.11+seed*2)*len*.02*k;pts.push([x+dx*len*k-dy*a*1.6,y+dy*len*k+dx*a*1.6+k*k*len*.05,w*(1-k*.55)*(.75+.35*abs(sin(k*5-t*.05+seed)))])}
  g.fillStyle=col;g.beginPath();pts.forEach(([a,b,c])=>g.lineTo(a,b-c));const [ex,ey,ew]=pts[22];g.lineTo(ex+dx*w*2,ey-ew*.4);g.lineTo(ex+dx*w*.4,ey+ew*.2);g.lineTo(ex+dx*w*1.6,ey+ew*1.1);[...pts].reverse().forEach(([a,b,c])=>g.lineTo(a,b+c));g.fill()
  g.strokeStyle='#0000002e';g.lineWidth=w*.16;for(const d of [-.35,.3]){g.beginPath();pts.forEach(([a,b,c])=>g.lineTo(a,b+c*d));g.stroke()}
 }
 // Poses in units of body height. Order: head, neck, hips, elbows, hands, knees, feet.
 const poses={
  kick:{head:[-.1,-.98],neck:[-.12,-.8],hip:[.02,-.46],arm:[[-.34,-.72],[-.44,-.92],[.08,-.68],[.2,-.86]],leg:[[.32,-.5],[.66,-.6],[.02,-.2],[-.2,-.13]]},
  guard:{head:[.13,-.86],neck:[.08,-.7],hip:[-.02,-.38],arm:[[-.08,-.6],[-.12,-.86],[-.02,-.52],[-.18,-.72]],leg:[[-.2,-.24],[-.26,0],[.22,-.22],[.42,0]]},
  stand:{head:[.03,-.98],neck:[0,-.81],hip:[0,-.44],arm:[[-.17,-.67],[-.21,-.47],[.18,-.66],[.13,-.46]],leg:[[-.13,-.24],[-.2,0],[.12,-.22],[.23,0]]}
 }
 function figure(g,x,y,k,pose,col,flip,t,band,wind=1){
  const p=poses[pose],at=v=>[x+v[0]*k*(flip?-1:1),y+v[1]*k],w=k*.034,[head,neck,hip]=[p.head,p.neck,p.hip].map(at),arm=p.arm.map(at),leg=p.leg.map(at),d=flip?1:-1
  scarf(g,neck[0],neck[1]+w*.6,d*wind*.96,-.18*wind,k*.95,w*1.5,band,t,1);scarf(g,neck[0],neck[1]+w*.6,d*wind*.98,.06,k*.72,w*1.2,band,t,3.2)
  g.fillStyle=col
  limb(g,hip,leg[2],w*1.55,w*1.15);limb(g,leg[2],leg[3],w*1.15,w*.75);limb(g,neck,arm[0],w*1.05,w*.85);limb(g,arm[0],arm[1],w*.9,w*.7)
  limb(g,neck,hip,w*1.95,w*1.5,-.05);limb(g,hip,leg[0],w*1.6,w*1.2);limb(g,leg[0],leg[1],w*1.2,w*.75);limb(g,neck,arm[2],w*1.1,w*.9);limb(g,arm[2],arm[3],w*.95,w*.75)
  for(const f of [arm[1],arm[3]]){g.beginPath();g.arc(f[0],f[1],w*1.25,0,PI*2);g.fill()}
  for(const [a,b] of [[leg[0],leg[1]],[leg[2],leg[3]]]){const q=pose==='kick'?atan2(b[1]-a[1],b[0]-a[0])+(b===leg[1]?-PI/2.3*(flip?-1:1):.5):0;g.save();g.translate(b[0],b[1]-(pose==='kick'?0:w*.4));g.rotate(q);g.beginPath();g.ellipse((flip?-1:1)*w*.8,0,w*2,w*.8,0,0,PI*2);g.fill();g.restore()}
  g.save();g.translate(hip[0],hip[1]-w);g.fillStyle=band;g.rotate((neck[0]-hip[0])/k*1.2);g.fillRect(-w*1.75,-w*.4,w*3.5,w*1);g.restore()
  const h=k*.098;g.fillStyle=col;g.beginPath();g.ellipse(head[0],head[1],h,h*1.08,0,0,PI*2);g.fill()
  if(pose==='stand'){
   // Seen from behind: a sword across the back, broad shoulders and the tails of the head band.
   g.save();g.translate(neck[0],neck[1]+k*.12);g.rotate(-.72);g.fillRect(-k*.3,-w*.3,k*.66,w*.62);g.fillStyle=band;g.fillRect(k*.2,-w*.45,k*.03,w*.9);g.fillStyle=col;g.fillRect(k*.15,-w*.95,k*.022,w*1.9);g.restore()
   g.beginPath();g.moveTo(neck[0]-w*4,neck[1]+w*2.2);g.quadraticCurveTo(neck[0],neck[1]-w*2.2,neck[0]+w*4,neck[1]+w*2.2);g.lineTo(hip[0]+w*1.7,hip[1]);g.lineTo(hip[0]-w*1.7,hip[1]);g.fill()
   g.fillStyle=band;g.fillRect(hip[0]-w*1.9,hip[1]-w*.9,w*3.8,w*1.1);g.beginPath();g.ellipse(head[0],head[1]-h*.12,h*1.02,h*.26,0,0,PI*2);g.fill()
   scarf(g,head[0]+h*.9,head[1]-h*.1,.95,-.2,k*.3,w*.45,band,t,5);return
  }
  const e=flip?-1:1;g.fillStyle=band;g.beginPath();g.ellipse(head[0],head[1]-h*.12,h*1.02,h*.34,0,0,PI*2);g.fill();g.fillStyle='#fff8e4';g.beginPath();g.moveTo(head[0]+e*h*.2,head[1]-h*.3);g.lineTo(head[0]+e*h*.92,head[1]-h*.12);g.lineTo(head[0]+e*h*.25,head[1]+h*.06);g.fill()
 }
 function splash(g,x,y,k,col,seed,t){
  const r=dice(seed);g.fillStyle=col;for(let i=0;i<34;i++){const a=r()*PI*2,l=k*(.25+r()*r()*1.1),w=k*(.012+r()*.03);g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(k*.12,-w);g.quadraticCurveTo(l*.7,-w*.6,l,0);g.quadraticCurveTo(l*.7,w*.6,k*.12,w);g.fill();if(r()>.5){g.beginPath();g.arc(l*(1.08+r()*.2),0,w*(.5+r()*.9),0,PI*2);g.fill()}g.restore()}
 }
 function poster(g,W,H,t,night,calm,dpr=1){
  const key=[W,H,night,dpr].join();if(art.key!==key)art={key,...backdrop(W,H,night,dpr)}
  const {sx,sy,sr,gy,tall}=art,time=calm?0:t;g.drawImage(art.c,0,0,W,H)
  if(night){
   const k=tall?H*.21:H*.44,x=sx-(tall?0:W*.02);figure(g,x,gy-H*.006,k,'stand','#070a15',false,time,red,-1)
  }else{
   const k=tall?min(W*.5,H*.26):H*.6,hop=sin(time*.03)*k*.012,hx=sx-k*.42,rx=sx+k*.42,cx=sx+k*.2,cy=gy-k*.66+hop
   // The path of the kick, pulled with a dry brush.
   g.save();g.translate(cx-k*.12,cy+k*.03);g.rotate(-.2);g.globalAlpha=.9;band(g,-k*1.02,-k*.12,k*1.1,k*.24,'#fbeecb',21);g.globalAlpha=1;g.restore()
   figure(g,rx,gy-H*.004,k*.98,'guard',ink,true,time,'#1e7f8e');figure(g,hx,gy-k*.09+hop,k,'kick',ink,false,time,'#a51408')
   splash(g,cx+k*.02,cy,k*.42,'#fff4d6',8);splash(g,cx+k*.02,cy,k*.26,ink,15)
  }
  const r=dice(90);for(let i=0;i<(calm?10:26);i++){const s=.5+r(),x=((r()*W*1.3-time*s*.9)%(W*1.3)+W*1.3)%(W*1.3)-W*.1,y=(r()*H+time*s*.55)%H,z=(2.5+r()*4)*(H/600+.35);g.save();g.translate(x,y);g.rotate(time*.02*s+i);g.scale(1,.35+.65*abs(sin(time*.03*s+i)));g.fillStyle=night?(i%3?'#ff8a3acc':'#ffd68acc'):i%4?'#a51408':'#6b1a12';g.beginPath();g.moveTo(-z,0);g.quadraticCurveTo(0,-z*.9,z,0);g.quadraticCurveTo(0,z*.9,-z,0);g.fill();g.restore()}
 }

 // ---- The map of the world: mountains and water washed on paper, one small picture for every place.
 function land(g,w,h){
  const r=dice(12);g.save();g.globalAlpha=.13;g.fillStyle=ink
  for(let i=0;i<16;i++){const x=r()*w,y=h*(.12+r()*.85),k=26+r()*46;g.beginPath();g.moveTo(x-k*1.3,y);g.quadraticCurveTo(x-k*.4,y-k*.3,x-k*.1,y-k);g.quadraticCurveTo(x+k*.4,y-k*.4,x+k*1.2,y);g.quadraticCurveTo(x,y-k*.25,x-k*1.3,y);g.fill()}
  g.strokeStyle=ink;g.lineWidth=3;g.globalAlpha=.12;for(let i=0;i<26;i++){const x=w*(.83+r()*.16),y=h*r();g.beginPath();g.moveTo(x-20,y);g.quadraticCurveTo(x-10,y-7,x,y);g.quadraticCurveTo(x+10,y-7,x+20,y);g.stroke()}
  g.restore()
 }
 const roof=(x,y,w)=>[x-w,y,x-w*.6,y-w*.35,x-w*.35,y-w*.75,x+w*.35,y-w*.75,x+w*.6,y-w*.35,x+w,y]
 const places={
  wzgorze:[roof(0,0,24),[-15,0,15,0,15,20,-15,20]],miasto:[[-30,20,-30,-6,-16,-14,-4,-6,-4,20],[-2,20,-2,-22,14,-22,14,20],[16,20,16,-4,30,-12,30,20]],dachy:[roof(-13,6,18),roof(14,-6,18),[-24,6,-2,6,-2,20,-24,20],[2,-6,26,-6,26,20,2,20]],
  krag:[[-24,20,-24,-12,-17,-12,-17,20],[24,20,24,-12,17,-12,17,20],[-34,-12,-30,-21,30,-21,34,-12]],ekspres:[[-34,12,-34,-8,20,-8,34,6,34,12],[-26,15,-14,15,-14,20,-26,20],[8,15,20,15,20,20,8,20]],huta:[[-28,20,-28,0,-14,-9,-14,0,0,-9,0,0,30,0,30,20],[8,0,10,-26,18,-26,20,0]],
  przelecz:[[-34,20,-14,-20,0,6,14,-14,34,20]],twierdza:[[-30,20,-30,-10,-22,-10,-22,-3,-14,-3,-14,-10,14,-10,14,-3,22,-3,22,-10,30,-10,30,20],[-9,-10,-9,-26,9,-26,9,-10]],szczyt:[[-34,20,-4,-28,4,-28,34,20]],
  las:[[-18,20,-16,-26,-11,-26,-11,20],[-3,20,-2,-30,4,-30,4,20],[11,20,12,-22,18,-22,18,20],[4,-12,24,-22,10,-6],[-11,-8,-28,-18,-14,-2]],port:[[-32,4,32,4,22,18,-22,18],[-2,4,-2,-28,3,-28,3,4],[6,-24,26,0,6,0]]
 }
 function place(g,k,x,y,on,here){
  g.save();g.translate(x,y);g.fillStyle=paper;g.beginPath();g.ellipse(0,0,44,32,0,0,PI*2);g.fill();g.fillStyle=here?red:ink;if(!on)g.globalAlpha=.32
  for(const q of places[k]||[]){g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()}g.restore()
 }
 // A portrait printed in two colours: the fighter in ink, the sign of the clan behind.
 function print(g,col){
  const r=dice(33);g.clearRect(0,0,150,150);g.save();rough(g,5,5,140,140,r,4,4);g.fillStyle='#dcc698';g.fill();g.clip()
  g.fillStyle=col;g.beginPath();g.arc(75,70,58,0,PI*2);g.fill();g.globalAlpha=.18;for(let i=0;i<26;i++){g.strokeStyle=i%2?'#fff':ink;g.lineWidth=1+r()*2;const y=12+r()*116;g.beginPath();g.moveTo(10+r()*30,y);g.lineTo(90+r()*50,y+r()*4);g.stroke()}g.globalAlpha=1
 }
 function printed(g){g.restore();const r=dice(9);g.save();rough(g,4,4,142,142,r,4,4);g.strokeStyle=ink;g.lineWidth=5;g.stroke();g.restore()}
 dress()
 return {land,place,print,printed,ink,paper,red,gold,band,font,ready,bar,seals,sign,poster,big,small}
})()
