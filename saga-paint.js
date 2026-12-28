// The painted world of the campaign. Every place is an illustration in depth: sky, ranges in mist, near scenery, ground, foreground, light.
// Layers are painted once when a place opens and then only slide, so a frame costs a handful of image copies.
// Presentation only: reads positions, never changes the state.
const World=(()=>{
 const {sin,cos,PI,min,max,abs,floor,ceil,hypot,atan2}=Math,TAU=PI*2
 const dice=n=>{let seed=(n+11)*7919933%2147483647||1;return ()=>(seed=seed*16807%2147483647)/2147483647}
 const hash=n=>{const v=sin(n*127.1)*43758.5453;return v-floor(v)}
 function sheet(w,h){const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c}
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 const mix=(a,b,k)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('')}
 const alpha=(c,a)=>c+Math.round(max(0,min(1,a))*255).toString(16).padStart(2,'0')

 // ---- Brushes
 const puffs={}
 // A soft round dab. Clouds, mist, smoke and glows are all made of it.
 function soft(g,x,y,rx,ry,c,a=1){
  let p=puffs[c]
  if(!p){p=puffs[c]=sheet(64,64);const q=p.getContext('2d'),z=q.createRadialGradient(32,32,0,32,32,32);z.addColorStop(0,c);z.addColorStop(.35,alpha(c,.62));z.addColorStop(.7,alpha(c,.16));z.addColorStop(1,alpha(c,0));q.fillStyle=z;q.fillRect(0,0,64,64)}
  const old=g.globalAlpha;g.globalAlpha=old*a;g.drawImage(p,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=old
 }
 const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()}
 function fall(g,y0,y1,...stops){const q=g.createLinearGradient(0,y0,0,y1);stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c));return q}
 function dab(g,x,y,l,w,a,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-w,l,0);g.quadraticCurveTo(0,w,-l,0);g.fill();g.restore()}
 function stroke(g,c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);if(p.length===6)g.quadraticCurveTo(...p.slice(2));else for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
 // Whatever crosses the edge of a repeating picture comes back on the other side.
 function around(g,w,x,reach,f){for(const d of [0,-w,w])if(x+d>-reach&&x+d<w+reach){g.save();g.translate(x+d,0);f(g);g.restore()}}

 // ---- Mountains
 function skyline(r,w,h,n,sharp){
  const a=(sharp?[[n,.46],[n*2+1,.2],[n*4+1,.11],[n*9+2,.05],[n*21+1,.022]]:[[n,.5],[n*2+1,.26],[n*5+2,.12],[n*11+3,.055],[n*23+1,.03]]).map(([k,m])=>[k,m,r()*TAU])
  return x=>h*a.reduce((s,[k,m,p],i)=>{const v=sin(x/w*PI*2*k+p);return s+m*(sharp&&i<4?1-abs(sin(x/w*PI*k*2+p))*1.55:v)},.34)
 }
 function range(g,w,r,{base,h,n=2,sharp=true,col,mist,light,snow,lit=1,strokes=1}){
  const up=skyline(r,w,h,n,sharp),top=x=>base-max(h*.05,up(x))
  g.save();g.beginPath();g.moveTo(-4,900);for(let x=-4;x<=w+4;x+=4)g.lineTo(x,top(x));g.lineTo(w+4,900);g.closePath()
  g.fillStyle=fall(g,base-h,base,col,mix(col,mist,.35));g.fill();g.clip()
  for(let i=0;i<w*.9*strokes;i++){
   const x=r()*w,y=top(x),s=(top(x+7)-top(x-7))/14,depth=r()*r(),yy=y+depth*h*.6,len=(10+r()*46)*(h/260),d=s>0?1:-1
   const bright=s*lit>.05,a=min(.5,abs(s)*.4+.05)*(1-depth*.75)
   const cap=snow&&depth<.2+hash(floor(x/22))*.35
   g.globalAlpha=cap?a*1.7:a;stroke(g,cap?bright?snow:mix(snow,col,.45):bright?light:mix(col,'#05060f',.35),1+r()*3.2,x,yy,x+d*len*.42,yy+len*.6,x+d*len*.72,yy+len)
  }
  g.globalAlpha=1;g.fillStyle=fall(g,base-h*.55,base+10,alpha(mist,0),alpha(mist,.55),mist);g.fillRect(0,base-h*.55,w,900);g.restore()
  return top
 }
 // Rolling land with a soft lit rim, covered with whatever grows there.
 function land(g,w,r,{base,h,n=2,col,mist,light,fade=.6}){
  const up=skyline(r,w,h,n,false),top=x=>base-up(x)
  g.beginPath();g.moveTo(-4,900);for(let x=-4;x<=w+4;x+=6)g.lineTo(x,top(x));g.lineTo(w+4,900);g.fillStyle=fall(g,base-h*.8,base+140,mix(col,light,.35),col,mix(col,mist,fade));g.fill()
  for(let i=0;i<w*.5;i++){const x=r()*w,y=top(x)+r()*r()*90;g.globalAlpha=.1+r()*.16;dab(g,x,y,8+r()*26,1+r()*3,(top(x+5)-top(x-5))/10,r()>.45?light:mix(col,'#05060f',.4))}
  g.globalAlpha=1;return top
 }
 function mistBand(g,w,r,y,h,c,a=.5,n=26){for(let i=0;i<n;i++){const x=r()*w,rx=90+r()*240,ry=h*(.35+r()*.6),yy=y+(r()-.5)*h;around(g,w,x,rx,q=>soft(q,0,yy,rx,ry,c,a*(.3+r()*.0+hash(i)*.5)))}}
 // Clouds with a lit side and a shaded belly.
 function cloud(g,x,y,w,h,light,shade,r,a=1){
  const bumps=Array.from({length:7},(_,i)=>[(i/6-.5)*w*.8,-h*(.25+r()*.55)*(1-abs(i/3-1)*.75),h*(.35+r()*.35)])
  for(let i=0;i<46;i++){const [bx,by,br]=bumps[i%7],q=r()*TAU,d=r()*br;soft(g,x+bx+cos(q)*d*1.5,y+by+sin(q)*d*.7+h*.12,br*(.7+r()*.7),br*(.45+r()*.4),shade,.32*a)}
  for(let i=0;i<54;i++){const [bx,by,br]=bumps[i%7],q=r()*TAU,d=r()*br*.8;soft(g,x+bx+cos(q)*d*1.4,y+by+sin(q)*d*.55-h*.1,br*(.35+r()*.5),br*(.24+r()*.3),light,.34*a)}
 }

 // ---- Things that grow
 // Foliage: clusters of leaves, dark inside, bright where the light falls.
 function crown(g,x,y,rx,ry,cols,r,n=420,size=5,lx=.35,ly=-.6){
  const lobes=Array.from({length:7},()=>{const a=r()*TAU,d=.25+r()*.5;return [cos(a)*d*rx,sin(a)*d*ry*.8,.42+r()*.28]})
  for(let i=0;i<n;i++){
   const k=i/n,[ox,oy,s]=lobes[i%7],a=r()*TAU,d=Math.sqrt(r()),tier=min(cols.length-1,floor(k*cols.length)),out=1-tier*.13
   const px=x+ox+cos(a)*d*rx*s*out+lx*tier*rx*.09,py=y+oy+sin(a)*d*ry*s*out+ly*tier*ry*.11
   g.globalAlpha=.72+r()*.28;dab(g,px,py,size*(.6+r()*.9),size*(.35+r()*.4),r()*PI,cols[tier])
  }
  g.globalAlpha=1
 }
 function branch(g,x,y,a,l,w,col,r,tips,deep=0){
  const x2=x+cos(a)*l,y2=y+sin(a)*l,bend=(r()-.5)*l*.35;stroke(g,col,w,x,y,(x+x2)/2+cos(a+PI/2)*bend,(y+y2)/2+sin(a+PI/2)*bend,x2,y2)
  if(deep>=4||w<1.4){tips.push([x2,y2]);return}
  const n=deep<1?3:2;for(let i=0;i<n;i++)branch(g,x2,y2,a+(i-(n-1)/2)*(.56+r()*.26)+(r()-.5)*.25,l*(.62+r()*.16),w*.62,col,r,tips,deep+1)
 }
 // An old crooked tree. The crown hangs on its real branches.
 function oldTree(g,x,y,h,bark,rim,cols,r,{n=130,size=6,spread=1}={}){
  const tips=[],w=h*.062;g.fillStyle=bark;g.beginPath();g.moveTo(x-w*.42,y-h*.16);g.quadraticCurveTo(x-w*.5,y-w*.5,x-w*1.7,y+6);g.lineTo(x-w*.7,y+2);g.lineTo(x-w*.3,y+7);g.lineTo(x+w*.5,y+2);g.lineTo(x+w*1.6,y+6);g.quadraticCurveTo(x+w*.5,y-w*.5,x+w*.42,y-h*.16);g.fill()
  branch(g,x,y,-PI/2+(r()-.5)*.24,h*.3,w,bark,r,tips);stroke(g,alpha(rim,.55),w*.12,x+w*.42,y-6,x+w*.36,y-h*.15,x+w*.3,y-h*.3)
  // Dark masses first, then leaves, then the few that catch the sun.
  for(const pass of [0,1,2])tips.forEach(([a,b],i)=>{
   const s=h*.125*spread*(.75+hash(i)*.6);if(n<100&&hash(i+3)>.5)return
   if(!pass){g.globalAlpha=n<100?.35:.8;g.fillStyle=cols[0];g.beginPath();for(let j=0;j<9;j++){const q=j/9*TAU;g.ellipse(a+cos(q)*s*.45,b+sin(q)*s*.26,s*.42,s*.27,0,0,TAU)}g.fill();g.globalAlpha=1}
   crown(g,a+pass*3,b-pass*h*.016,s*(1.25-pass*.2),s*(.82-pass*.14),pass?[cols[min(cols.length-1,pass)],cols[min(cols.length-1,pass+1)]]:[cols[0],cols[1]],r,n*[.34,.3,.17][pass],size)
  })
 }
 function conifer(g,x,y,h,cols,r,snow){
  poly(g,mix(cols[0],'#1a1010',.5),x-h*.018,y,x-h*.006,y-h,x+h*.006,y-h,x+h*.018,y)
  for(let i=0;i<h*.62;i++){const k=i/(h*.62),yy=y-h*.1-k*h*.88,l=h*.24*(1-k)**.85*(.55+r()*.55)+2,d=r()>.5?1:-1,c=cols[min(cols.length-1,floor(r()*r()*cols.length+(d>0?.6:0)))]
   g.globalAlpha=.85;stroke(g,c,1.2+h*.008,x,yy,x+d*l*.55,yy+l*.1,x+d*l,yy+l*.42)
   if(snow&&r()>.42){g.globalAlpha=.9;stroke(g,d>0?snow:mix(snow,cols[1],.4),1+h*.011,x+d*l*.3,yy+l*.02,x+d*l*.6,yy+l*.1,x+d*l*.95,yy+l*.34)}}
  g.globalAlpha=1
 }
 function bamboo(g,x,y,h,w,col,light,leaf,r){
  const lean=(r()-.5)*h*.05;g.fillStyle=(()=>{const q=g.createLinearGradient(x-w,0,x+w,0);q.addColorStop(0,mix(col,'#04120e',.4));q.addColorStop(.6,col);q.addColorStop(1,light);return q})()
  g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w/2,y-h/2,x-w/2+lean,y-h);g.lineTo(x+w/2+lean,y-h);g.quadraticCurveTo(x+w/2,y-h/2,x+w/2,y);g.fill()
  for(let b=y-20,i=0;b>y-h;b-=h*.075*(.8+hash(x+i++)*.4)){const o=lean*((y-b)/h)**2;stroke(g,mix(col,'#04120e',.55),w*.16,x-w*.62+o,b,x+w*.62+o,b);stroke(g,alpha(light,.7),w*.1,x-w*.5+o,b-w*.2,x+w*.55+o,b-w*.2)
   if(leaf&&r()>.6){const d=r()>.5?1:-1;for(let j=0;j<7;j++)dab(g,x+o+d*(8+j*7),b-6+j*3*(r()-.2),8+r()*10,2+r()*2,d*(.25+r()*.6),leaf[floor(r()*leaf.length)])}}
 }
 function grass(g,w,r,y,h,cols,n,x0=0){for(let i=0;i<n;i++){const x=x0+r()*w,l=h*(.35+r()*r()*.9),b=(r()-.35)*l*.7;g.globalAlpha=.8;stroke(g,cols[floor(r()*cols.length)],1+r()*1.7,x,y(x)+4,x+b*.2,y(x)-l*.6,x+b,y(x)-l)}g.globalAlpha=1}

 // ---- Things people built
 // A roof with lifted corners and rows of tiles.
 function eaves(g,x,y,w,h,col,light,over=1){
  const o=w*.16*over
  g.beginPath();g.moveTo(x-w/2-o,y-h*.16);g.quadraticCurveTo(x-w*.42,y,x-w*.3,y);g.lineTo(x+w*.3,y);g.quadraticCurveTo(x+w*.42,y,x+w/2+o,y-h*.16);g.quadraticCurveTo(x+w*.34,y-h*.42,x+w*.27,y-h);g.lineTo(x-w*.27,y-h);g.quadraticCurveTo(x-w*.34,y-h*.42,x-w/2-o,y-h*.16);g.closePath()
  g.fillStyle=fall(g,y-h,y,mix(col,light,.38),col,mix(col,'#05060f',.4));g.fill();g.save();g.clip()
  for(let i=-9;i<=9;i++)stroke(g,alpha(mix(col,'#05060f',.6),.6),max(.7,w*.006),x+i*w*.03,y-h,x+i*w*.045,y-h*.5,x+i*w*.064,y+2)
  for(let i=1;i<5;i++)stroke(g,alpha(light,.16),max(.6,w*.004),x-w,y-h*i/5,x+w,y-h*i/5)
  g.restore();stroke(g,alpha(light,.75),max(.8,w*.008),x-w*.27,y-h,x+w*.27,y-h);stroke(g,mix(col,'#05060f',.5),max(1,w*.016),x-w*.29,y-h-w*.006,x+w*.29,y-h-w*.006)
 }
 function pagoda(g,x,y,w,n,col,light,lamp,r){
  let b=y;for(let i=0;i<n;i++){const v=w*(1-i*.14),h=w*.34;g.fillStyle=fall(g,b-h,b,mix(col,'#05060f',.35),mix(col,light,.12));g.fillRect(x-v*.3,b-h,v*.6,h+1)
   for(let j=-2;j<=2;j++){if(lamp&&r()>.25){soft(g,x+j*v*.11,b-h*.45,v*.1,v*.1,lamp,.6);g.fillStyle=lamp;g.fillRect(x+j*v*.11-v*.032,b-h*.68,v*.064,h*.42)}stroke(g,mix(col,'#05060f',.5),max(.7,v*.012),x+j*v*.11+v*.055,b,x+j*v*.11+v*.055,b-h)}
   eaves(g,x,b-h*.86,v,w*.2,col,light);b-=h+w*.13}
  stroke(g,mix(col,light,.2),max(1,w*.018),x,b+w*.1,x,b-w*.3);for(let i=0;i<5;i++)stroke(g,mix(col,light,.3),max(.8,w*.013),x-w*.04+i*w*.005,b-i*w*.05,x+w*.04-i*w*.005,b-i*w*.05)
 }
 function lampion(g,x,y,k,c){soft(g,x,y,k*4.6,k*4.6,c,.45);g.fillStyle=mix(c,'#ffffff',.25);g.beginPath();g.ellipse(x,y,k*.78,k,0,0,TAU);g.fill();for(let i=-1;i<2;i++)stroke(g,alpha('#6b1a10',.4),k*.08,x-k*.72,y+i*k*.4,x+k*.72,y+i*k*.4);g.fillStyle='#2a1518';g.fillRect(x-k*.35,y-k*1.15,k*.7,k*.22);g.fillRect(x-k*.35,y+k*.95,k*.7,k*.22)}
 // A timber house with paper windows and a deep roof.
 function house(g,x,y,w,h,col,light,lamp,r,sign){
  g.fillStyle=fall(g,y-h,y,mix(col,'#05060f',.45),col);g.fillRect(x-w/2,y-h,w,h);const n=max(2,round(w/62)),dark=mix(col,'#05060f',.55)
  for(let i=0;i<w*h/150;i++){g.globalAlpha=.1;g.fillStyle=r()>.5?light:dark;g.fillRect(x-w/2+r()*w,y-h+r()*h,1+r()*22,1)}g.globalAlpha=1
  for(let f=0;f<max(1,round(h/120));f++)for(let i=0;i<n;i++){
   const v=w/n,wx=x-w/2+v*(i+.5),wy=y-h+34+f*112,wh=min(66,h-50),on=r()>.28
   if(wy+wh>y)continue
   if(on)soft(g,wx,wy+wh/2,v*.9,wh*.9,lamp,.35);g.fillStyle=on?fall(g,wy,wy+wh,mix(lamp,'#ffffff',.3),lamp):mix(col,'#0a1020',.5);g.fillRect(wx-v*.32,wy,v*.64,wh)
   for(let j=0;j<=3;j++)stroke(g,dark,1.5,wx-v*.32+j*v*.213,wy,wx-v*.32+j*v*.213,wy+wh);for(let j=0;j<=3;j++)stroke(g,dark,1.5,wx-v*.32,wy+j*wh/3,wx+v*.32,wy+j*wh/3)
   if(on&&r()>.72){g.fillStyle=alpha('#1a0d12',.5);g.beginPath();g.arc(wx+v*.08,wy+wh*.55,v*.09,0,TAU);g.fill();g.fillRect(wx-v*.04,wy+wh*.66,v*.24,wh*.34)}
  }
  for(let i=0;i<=n;i++)stroke(g,dark,5,x-w/2+i*w/n,y,x-w/2+i*w/n,y-h);eaves(g,x,y-h+12,w*1.02,h*.2+34,mix(col,'#1a1a2c',.5),light,.7)
  if(sign){g.fillStyle=sign;g.fillRect(x-w/2-13,y-h+44,20,74);g.fillStyle=dark;for(let i=0;i<3;i++)g.fillRect(x-w/2-8,y-h+54+i*20,10,9)}
 }
 const {round}=Math
 function torii(g,x,y,w,col,light){
  const h=w*.92;for(const d of [-1,1]){poly(g,col,x+d*w*.34-w*.042,y,x+d*w*.3-w*.036,y-h,x+d*w*.3+w*.036,y-h,x+d*w*.34+w*.042,y);stroke(g,alpha(light,.6),w*.012,x+d*w*.34+w*.03,y-4,x+d*w*.3+w*.026,y-h)}
  g.fillStyle=col;g.fillRect(x-w*.42,y-h*.76,w*.84,w*.06);g.fillRect(x-w*.03,y-h*.95,w*.06,h*.2)
  g.beginPath();g.moveTo(x-w*.62,y-h*1.08);g.quadraticCurveTo(x,y-h*.98,x+w*.62,y-h*1.08);g.lineTo(x+w*.57,y-h*.94);g.quadraticCurveTo(x,y-h*.88,x-w*.57,y-h*.94);g.fill();stroke(g,mix(col,'#120a14',.6),w*.035,x-w*.62,y-h*1.085,x,y-h*.985,x+w*.62,y-h*1.085);stroke(g,alpha(light,.7),w*.01,x-w*.6,y-h*1.105,x,y-h*1.005,x+w*.6,y-h*1.105)
 }
 function stoneLamp(g,x,y,h,col,light,lamp){
  poly(g,col,x-h*.2,y,x-h*.14,y-h*.1,x+h*.14,y-h*.1,x+h*.2,y);g.fillStyle=fall(g,y-h,y,mix(col,light,.3),col);g.fillRect(x-h*.07,y-h*.55,h*.14,h*.46);g.fillRect(x-h*.17,y-h*.63,h*.34,h*.09);soft(g,x,y-h*.72,h*.7,h*.7,lamp,.5);g.fillRect(x-h*.12,y-h*.82,h*.24,h*.2);g.fillStyle=lamp;g.fillRect(x-h*.07,y-h*.79,h*.14,h*.14);poly(g,mix(col,light,.2),x-h*.27,y-h*.8,x-h*.1,y-h*.94,x,y-h,x+h*.1,y-h*.94,x+h*.27,y-h*.8)
 }
 function blaze(g,x,y,h,r,a=1,glow=1){
  if(glow)soft(g,x,y-h*.4,h*1.2,h*1.1,'#ff6a1e',.5*a);for(const [c,k,n] of [['#b8240a',1,13],['#f0520f',.82,12],['#ff8f24',.62,10],['#ffc958',.42,8],['#fff0b0',.22,6]])for(let i=0;i<n;i++){const dx=(i/(n-1)-.5)*h*.75*k,l=h*k*(1-1.15*abs(dx)/h)*(.45+r()*.65),q=(r()-.5)*l*.42;g.globalAlpha=.85*a;g.fillStyle=c;g.beginPath();g.moveTo(x+dx-l*.12,y+2);g.bezierCurveTo(x+dx-l*.32,y-l*.34,x+dx+q*.2,y-l*.5,x+dx+q*1.4,y-l);g.bezierCurveTo(x+dx+q*.4+l*.14,y-l*.6,x+dx+l*.3,y-l*.3,x+dx+l*.12,y+2);g.fill()}g.globalAlpha=1
 }
 function rock(g,x,y,w,h,col,light,r){
  const p=[];for(let i=0;i<=8;i++){const a=PI+i/8*PI;p.push(x+cos(a)*w*(.85+r()*.2),y+sin(a)*h*(.75+r()*.35))}g.fillStyle=fall(g,y-h,y,mix(col,light,.35),col,mix(col,'#05060f',.4));g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.lineTo(x+w,y+8);g.lineTo(x-w,y+8);g.fill()
  for(let i=0;i<10;i++){const a=PI*1.1+r()*PI*.7;g.globalAlpha=.3;stroke(g,r()>.4?light:'#05060f',1+r()*2,x+cos(a)*w*.8,y+sin(a)*h*.8,x+cos(a)*w*.4+r()*14,y+sin(a)*h*.35)}g.globalAlpha=1
 }

 // ---- Palettes. Light comes from one place in every picture and tints everything.
 const looks={
  hill:{sky:['#3f7396','#8fb3b0','#f3cf95','#ffb36b'],sun:[.7,.36,46,'#fff4cf','#ffc46a'],mist:'#f7cf9c',light:'#ffd996',tone:['#a99a9c','#8a7c86','#6b6a6c','#4b5650'],rim:'#ffd9a0',body:'#251a24',soil:['#6d4a35','#3a2527','#1b1218'],top:'grass',turf:['#5f6b34','#8f8a3c','#c79a45','#3f4c2c'],dark:'#20151c',air:'leaves'},
  dusk:{sky:['#26305a','#6d5686','#e07f62','#ffc070'],sun:[.72,.5,52,'#fff0c4','#ff9d56'],mist:'#eaa07c',light:'#ffc588',tone:['#8f7892','#6f5a78','#54455f','#3a3348'],rim:'#ffc792',body:'#20162a',soil:['#5a3a3a','#30202c','#170f1c'],top:'grass',turf:['#6a5a34','#a07436','#c98a45','#443c30'],dark:'#1a111e',air:'leaves'},
  duskNight:{sky:['#040818','#0e1a40','#22386c','#5468a0'],sun:[.7,.2,34,'#f4f6ff','#8fa8f0'],mist:'#55699c',light:'#ffdca8',tone:['#3f5084','#2e3e6c','#1e2c52','#141d38'],rim:'#ffd9a0',body:'#0c1022',soil:['#27304a','#141a30','#080b18'],top:'grass',turf:['#2a4256','#3d5d72','#1d3046','#567a8a'],dark:'#070a18',air:'leaves',stars:1},
  hillNight:{sky:['#060b22','#132350','#2f4780','#6d7fb0'],sun:[.7,.26,40,'#f4f6ff','#9fb8ff'],mist:'#6f86b8',light:'#b9ccff',tone:['#4f639a','#3a4c80','#263762','#182443'],rim:'#b4c8ff',body:'#0c1022',soil:['#27304a','#141a30','#080b18'],top:'grass',turf:['#2a4256','#3d5d72','#1d3046','#567a8a'],dark:'#070a18',air:'fireflies',stars:1},
  town:{sky:['#2b2a5c','#7a4c86','#e07f78','#ffc27a'],sun:[.26,.4,44,'#fff0cc','#ff9d62'],mist:'#e79a86',light:'#ffbf8a',tone:['#9c6c8c','#74527c','#503d66','#35294c'],rim:'#ffc39a',body:'#1d1424',soil:['#59485a','#332a3e','#171222'],top:'stone',turf:['#7a6676','#8f7a84','#5a4a5e'],dark:'#160f1e',air:'embers'},
  townNight:{sky:['#070a20','#141c48','#2f3672','#6b5c94'],sun:[.26,.25,38,'#f4f3ff','#a8b2ff'],mist:'#4d4c86',light:'#ffc98a',tone:['#3d4078','#2d2f60','#202149','#151632'],rim:'#ffcf96',body:'#0d0c1c',soil:['#343350','#1e1d36','#0b0b18'],top:'stone',turf:['#464568','#5a587c','#33324f'],dark:'#080814',air:'fireflies',stars:1},
  dojo:{sky:['#120714','#3b0f1d','#9c2a16','#ff8a34'],sun:[.78,.3,42,'#ffd9a0','#ff5a1e'],mist:'#d9501e',light:'#ffb050',tone:['#8a2c1c','#651f1c','#42141a','#260c14'],rim:'#ffab52',body:'#180a10',soil:['#5a2a20','#2f141a','#12070d'],top:'ash',turf:['#7a3a22','#ff8a34','#42181a'],dark:'#0f060b',air:'sparks'},
  roofs:{sky:['#050a1c','#0d1c40','#234070','#4b7096'],sun:[.68,.24,52,'#e6f2ff','#7fb4ff'],mist:'#3f6690',light:'#9fd4ff',tone:['#2f5280','#213d66','#162a4c','#0e1b36'],rim:'#a8dcff',body:'#080d1c',soil:['#1d2c4a','#111b33','#070b18'],top:'tiles',turf:['#2b426a','#3f5f8c','#1a2b4b'],dark:'#050916',air:'rain',stars:.4},
  pit:{sky:['#0c0709','#24121a','#4a2420','#7a3f28'],sun:[.5,.04,10,'#ffe9b8','#ffb45e'],mist:'#5a2e26',light:'#ffc987',tone:['#4a2622','#361a1c','#251217','#160a10'],rim:'#ffcf94',body:'#140a0f',soil:['#5a3c2c','#33201e','#140b0f'],top:'sand',turf:['#8a6240','#a87c50','#5f4232'],dark:'#0c0609',air:'dust'},
  train:{sky:['#040a22','#0c2048','#27508a','#7ea2c4'],sun:[.62,.27,58,'#f6f8ff','#a9c8ff'],mist:'#6a8cb8',light:'#cfe0ff',tone:['#476a9c','#304f80','#1e365f','#122242'],rim:'#cfe2ff',body:'#090f20',soil:['#2e3346','#1a1e2e','#0b0e19'],top:'wagon',turf:['#4a5168','#697188','#33394d'],dark:'#060a18',air:'streaks',stars:1},
  forge:{sky:['#0c0508','#2a0c10','#7a2210','#ff7a1e'],sun:[.5,.86,90,'#ffe09a','#ff5a14'],mist:'#b8400f',light:'#ffa246',tone:['#6a2214','#4a1712','#300e10','#1c080c'],rim:'#ffa044',body:'#14070a',soil:['#4a2a24','#28151a','#10070b'],top:'iron',turf:['#6b4034','#8f5a40','#3d2220'],dark:'#0c0507',air:'sparks'},
  snow:{sky:['#3f68a4','#86a4d0','#e8bcc8','#ffd9b4'],sun:[.3,.4,42,'#fff6e6','#ffb48c'],mist:'#f3dcdf',light:'#fff1e6',tone:['#a9b6d6','#8499c2','#5f79a6','#40587f'],rim:'#fff2ea',body:'#1a2238',soil:['#8ea6c8','#526a92','#28395a'],top:'snow',turf:['#ffffff','#dfeaf8','#bcd0ea'],dark:'#22304e',air:'snow',snow:'#ffffff'},
  snowNight:{sky:['#050d26','#12305a','#2f6a86','#8fc4bc'],sun:[.3,.22,36,'#f6fbff','#a4dcff'],mist:'#6fa3b8',light:'#d2f0ff',tone:['#4c7a9c','#365d82','#234264','#152b46'],rim:'#cdeeff',body:'#0a1424',soil:['#4a6c8e','#2a4462','#101f34'],top:'snow',turf:['#d6eaf8','#a9c8e0','#7fa4c4'],dark:'#0a1628',air:'snow',snow:'#e6f5ff',stars:1,aurora:1},
  fort:{sky:['#0c0511','#2c0c22','#7a1c2c','#e0563c'],sun:[.52,.33,96,'#ffb79a','#ff3a2a'],mist:'#a8313a',light:'#ff8f72',tone:['#6a1e34','#4a152a','#300e20','#1b0815'],rim:'#ff9a7c',body:'#12060e',soil:['#3f2430','#22121c','#0d060b'],top:'stone',turf:['#5a3440','#74464c','#37202b'],dark:'#0a0409',air:'ash',stars:.4},
  peak:{sky:['#040620','#1a1450','#5a3a94','#f0a0b4'],sun:[.5,.38,120,'#fff6e2','#c9a0ff'],mist:'#d99ac0',light:'#ffd9e6',tone:['#8a64a8','#6a4a92','#4a3474','#2c2050'],rim:'#ffdcec',body:'#120c26',soil:['#4a3a6c','#2a2046','#110c22'],top:'stone',turf:['#6a5890','#8a74ac','#46386a'],dark:'#0c081c',air:'petals',stars:1,aurora:1},
  grove:{sky:['#0f4a48','#3f8a6c','#b6d68a','#f6f3b0'],sun:[.64,.3,48,'#fffde0','#e8f58a'],mist:'#cfe6a0',light:'#f0ffb0',tone:['#86b684','#5a946c','#357258','#1c4c40'],rim:'#efffb4',body:'#0d211d',soil:['#4a5a34','#263a2a','#0e1c18'],top:'moss',turf:['#4f8a3c','#86b84c','#c2d860','#2c5c34'],dark:'#08201b',air:'spores'},
  groveNight:{sky:['#03141c','#0a3440','#1f6464','#66a890'],sun:[.64,.24,40,'#eafff2','#8ff0d0'],mist:'#3f8a80',light:'#b0ffe0',tone:['#2f7470','#1f5656','#133d42','#0a272d'],rim:'#a4f5d8',body:'#04161a',soil:['#20443c','#102a2a','#061416'],top:'moss',turf:['#2a6a54','#469a74','#7fd0a0','#17443c'],dark:'#031114',air:'fireflies',stars:.5},
  harbor:{sky:['#3a5a70','#8aa6a8','#e8cfae','#f8dcb0'],sun:[.32,.4,50,'#fff8e4','#ffd296'],mist:'#dccfb8',light:'#ffe4b8',tone:['#a3b0ac','#7d9296','#56707a','#36505c'],rim:'#ffe6be',body:'#16222a',soil:['#5c4a3e','#33302f','#14191d'],top:'dock',turf:['#7d6450','#9c8066','#54453a'],dark:'#101a20',air:'dust',water:1},
  harborNight:{sky:['#040c1c','#0e2440','#274a68','#6a8a98'],sun:[.32,.24,42,'#f2f8ff','#a6ccf0'],mist:'#4a6c84',light:'#ffd9a0',tone:['#3f5f7a','#2c4860','#1c3248','#101f30'],rim:'#c8e4ff',body:'#070f1a',soil:['#2c3440','#181e2a','#080b12'],top:'dock',turf:['#3e4856','#566274','#28303c'],dark:'#060b14',air:'fireflies',water:1,stars:1}
 }

 // ---- Pictures in depth. Each layer: how fast it slides, how wide it repeats, what is painted.
 const L=(d,w,f,q=1)=>({d,w,f,q})
 // A wood is a handful of painted trees, printed at many sizes.
 const forest=(base,h,n,kind)=>(g,w,r,p)=>{
  const top=h*1.35,s=g.canvas.width/w,prints=[0,1,2,3,4,5].map(i=>{const c=sheet(top*2.2*s,top*1.4*s),q=c.getContext('2d');q.scale(s,s);kind(q,top*1.1,top*1.36,top,p.tone[2],p,dice(i*77+5));return c})
  for(let i=0;i<n;i++){const x=(i+r()*.8)/n*w,k=(h*(.6+r()*.7))/top,y=(base.call?base(x)+8:base)+r()*14,flip=r()>.5?-1:1;around(g,w,x,top*1.1*k,q=>{q.scale(flip,1);q.drawImage(prints[i%6],-top*1.1*k,y-top*1.36*k,top*2.2*k,top*1.4*k)})}
  for(const c of prints)c.width=c.height=0
 }
 const firs=(q,x,y,k,c,p,r)=>conifer(q,x,y,k,[mix(c,'#05060f',.25),c,mix(c,p.light,.28)],r,p.snow)
 const maples=(a,b,cc)=>(q,x,y,k,c,p,r)=>oldTree(q,x,y,k*1.25,mix(p.body,p.mist,.12),p.light,[a,b,cc,mix(cc,p.light,.6)].map((v,i)=>mix(v,p.mist,.1)),r,{n:150,size:4.4})
 const scenes={
  hill:[L(.03,1500,(g,w,r,p)=>range(g,w,r,{base:560,h:330,n:2,col:p.tone[0],mist:p.mist,light:p.light,snow:mix(p.light,'#ffffff',.5)}),.7),
   L(.07,1700,(g,w,r,p)=>{const y=range(g,w,r,{base:590,h:230,n:3,col:p.tone[1],mist:p.mist,light:p.light});around(g,w,w*.3,200,q=>pagoda(q,0,y(w*.3)+8,64,5,mix(p.tone[1],'#3a1a2a',.45),p.light,p.stars?'#ffd27a':'',r));mistBand(g,w,r,560,70,p.mist,.8)},.8),
   L(.15,1900,(g,w,r,p)=>{const y=land(g,w,r,{base:560,h:150,n:2,col:p.tone[2],mist:p.mist,light:p.light});forest(y,110,26,p.stars?firs:maples(mix(p.tone[2],'#5a2424',.6),'#a4482e','#dd8638'))(g,w,r,p);mistBand(g,w,r,590,80,p.mist,.65)}),
   L(.32,2100,(g,w,r,p)=>{const y=land(g,w,r,{base:610,h:110,n:3,col:p.tone[3],mist:p.mist,light:p.light,fade:.25});forest(y,230,9,p.stars?firs:maples('#4a1c20','#9c3320','#e0762c'))(g,w,r,p);mistBand(g,w,r,650,80,p.mist,.45)})],
  town:[L(.03,1500,(g,w,r,p)=>range(g,w,r,{base:540,h:260,n:2,col:p.tone[0],mist:p.mist,light:p.light}),.7),
   L(.09,1700,(g,w,r,p)=>{for(let i=0;i<26;i++){const x=i/26*w+r()*30,k=70+r()*60;around(g,w,x,120,q=>{const z=dice(i+3);house(q,0,590,k,80+z()*130,mix(p.tone[1],p.mist,.2),p.light,mix('#ffcf7a',p.mist,.25),z)})}around(g,w,w*.62,220,q=>pagoda(q,0,560,120,5,mix(p.tone[1],'#5a2436',.35),p.light,'#ffcf7a',r));mistBand(g,w,r,600,90,p.mist,.8)},.9),
   L(.24,2200,(g,w,r,p)=>{for(let i=0;i<15;i++){const x=i/15*w+r()*40,k=130+r()*70;around(g,w,x,220,q=>{const z=dice(i*3+8);house(q,0,640,k,150+z()*170,p.tone[2],p.light,'#ffbf66',z,z()>.5?'#c23a2a':0)})}for(let i=0;i<22;i++){const x=r()*w,y=410+r()*120;around(g,w,x,60,q=>lampion(q,0,y,7,'#ff9a4a'))}mistBand(g,w,r,660,80,p.mist,.4)})],
  dojo:[L(.03,1500,(g,w,r,p)=>range(g,w,r,{base:560,h:280,n:2,col:p.tone[0],mist:p.mist,light:p.light}),.7),
   L(.1,1700,(g,w,r,p)=>{forest(560,150,24,firs)(g,w,r,p);for(const k of [.2,.7]){around(g,w,w*k,320,q=>{const z=dice(k*99|0);blaze(q,-60,420,120,z,.8);blaze(q,70,470,150,z,.9);pagoda(q,0,590,190,4,p.tone[2],'#ff9a4a','#ffb24a',z);blaze(q,-90,580,130,z);blaze(q,40,560,100,z);blaze(q,110,590,120,z)})}for(let i=0;i<20;i++){const x=r()*w,y=120+r()*320;around(g,w,x,200,q=>soft(q,0,y,110+hash(i)*120,70+hash(i+4)*60,i%3?'#2a0c14':'#6b1c14',.4))}mistBand(g,w,r,610,100,p.mist,.7)}),
   L(.28,2000,(g,w,r,p)=>{for(let i=0;i<7;i++){const x=(i+r()*.4)/7*w;around(g,w,x,320,q=>{const z=dice(i+50);if(i%3===2){oldTree(q,0,640,330,'#12060c','#ff8a34',['#12060c','#2a0c10','#8a2410'],z,{n:40});blaze(q,20,430,90,z,.8)}else{house(q,0,650,230,200+z()*70,p.tone[3],'#ff9a4a','#ff8a2e',z);blaze(q,-70,440,130,z);blaze(q,60,420,110,z);blaze(q,-120,650,110,z)}})}})],
  roofs:[L(.03,1500,(g,w,r,p)=>range(g,w,r,{base:560,h:210,n:2,col:p.tone[0],mist:p.mist,light:p.light}),.7),
   L(.08,1700,(g,w,r,p)=>{for(let i=0;i<30;i++){const x=i/30*w+r()*30,k=60+r()*50;around(g,w,x,120,q=>{const z=dice(i+13);house(q,0,640,k,170+z()*150,mix(p.tone[1],p.mist,.15),p.light,i%5?'#8fd0ff':'#ffc47a',z)})}around(g,w,w*.38,260,q=>pagoda(q,0,600,150,6,p.tone[1],p.light,'#ffd08a',r));mistBand(g,w,r,620,110,p.mist,.8)}),
   L(.22,2200,(g,w,r,p)=>{for(let i=0;i<14;i++){const x=i/14*w+r()*50,k=150+r()*90;around(g,w,x,260,q=>{const z=dice(i*5+2);house(q,0,700,k,210+z()*140,p.tone[2],p.light,i%4?'#ffbf6a':'#66d6ff',z,['#ff4f8a','#38d0e0','#ffb02e'][i%3])})}for(let i=0;i<16;i++){const x=r()*w,y=430+r()*140;around(g,w,x,60,q=>lampion(q,0,y,6,'#ff7a4a'))}mistBand(g,w,r,700,90,p.mist,.45)})],
  pit:[L(.12,1500,(g,w,r,p)=>{for(let i=0;i<9;i++){const x=(i+.5)/9*w;around(g,w,x,140,q=>{q.fillStyle=fall(q,60,600,p.tone[1],p.tone[0]);q.fillRect(-24,40,48,560);q.beginPath();q.moveTo(-90,150);q.quadraticCurveTo(0,40,90,150);q.lineTo(90,110);q.quadraticCurveTo(0,0,-90,110);q.fill();lampion(q,60,220,11,'#ffb45e')})}for(let row=0;row<3;row++)for(let i=0;i<70;i++){const x=(i+r()*.6)/70*w,y=392+row*48+r()*16,k=11+row*3,c=mix(p.tone[0],row%2?'#9a4a34':'#6a2e2a',.3+r()*.5);around(g,w,x,40,q=>{q.fillStyle=mix(c,p.dark,.45);q.beginPath();q.ellipse(0,y+k*2.7,k*1.8,k*1.8,0,0,TAU);q.fill();if(i%6===row){stroke(q,c,k*.55,-k,y+k*2,-k*1.5,y-k*1.6);stroke(q,c,k*.55,k,y+k*2,k*1.5,y-k*1.9)}q.fillStyle=c;q.beginPath();q.arc(0,y,k,0,TAU);q.fill();stroke(q,alpha(p.light,.6),1.8,k*.2,y-k*.95,k*.95,y-k*.5,k*.9,y+k*.2)})}g.fillStyle=fall(g,520,640,alpha(p.dark,0),p.dark);g.fillRect(0,520,w,400)})],
  train:[L(.02,1600,(g,w,r,p)=>range(g,w,r,{base:470,h:300,n:2,col:p.tone[0],mist:p.mist,light:p.light,snow:'#f0f6ff'}),.8),
   L(.05,1800,(g,w,r,p)=>{range(g,w,r,{base:490,h:170,n:3,col:p.tone[1],mist:p.mist,light:p.light,snow:'#dfeaff'});mistBand(g,w,r,480,50,p.mist,.7);mirror(g,w,490,p)},.9),
   L(.5,2200,(g,w,r,p)=>{const y=land(g,w,r,{base:690,h:90,n:3,col:p.tone[3],mist:p.tone[2],light:p.light,fade:.2});forest(y,200,16,firs)(g,w,r,p)})],
  forge:[L(.05,1500,(g,w,r,p)=>{for(let i=0;i<8;i++){const x=(i+.3)/8*w;around(g,w,x,220,q=>{q.fillStyle=fall(q,0,620,p.tone[2],p.tone[0]);q.fillRect(-34,0,68,900);q.beginPath();q.moveTo(-120,190);q.quadraticCurveTo(0,40,120,190);q.lineTo(120,120);q.quadraticCurveTo(0,-30,-120,120);q.fill();stroke(q,alpha(p.light,.3),4,34,900,34,120)})}for(const k of [.18,.62]){around(g,w,w*k,120,q=>{soft(q,0,360,130,420,'#ff6a1e',.55);q.fillStyle=fall(q,60,620,'#ffb13a','#fff0b0','#ff7a1e');q.fillRect(-13,70,26,560);q.fillStyle='#fffbe0';q.fillRect(-4,70,7,560)})}mistBand(g,w,r,600,140,p.mist,.8)},.8),
   L(.16,1800,(g,w,r,p)=>{for(let i=0;i<9;i++){const x=(i+r()*.5)/9*w,k=60+r()*60;around(g,w,x,200,q=>{const z=dice(i+90);q.fillStyle=fall(q,200,640,p.tone[2],p.tone[1]);if(i%3===0){q.fillRect(-70,330,140,600);q.beginPath();q.ellipse(0,330,70,30,0,PI,0);q.fill();soft(q,0,440,110,90,'#ff7a1e',.6);q.fillStyle='#ffb13a';q.fillRect(-36,410,72,56);for(let j=0;j<4;j++)stroke(q,p.tone[3],6,-36+j*24,410,-36+j*24,466)}else if(i%3===1){q.fillRect(-22,120,44,800);q.fillRect(-30,200,60,14);q.fillRect(-30,420,60,14);soft(q,0,110,90,70,'#ff6a1e',.45)}else{stroke(q,p.tone[2],9,-180,250,0,330,180,240);for(let j=0;j<10;j++){q.strokeStyle=p.tone[3];q.lineWidth=4;q.strokeRect(-5+(j%2)*2,290+j*17,10,15)}poly(q,p.tone[3],-34,460,34,460,24,510,-24,510)}})}mistBand(g,w,r,640,100,p.mist,.6)})],
  snow:[L(.025,1600,(g,w,r,p)=>range(g,w,r,{base:560,h:400,n:2,col:p.tone[0],mist:p.mist,light:p.light,snow:p.snow,strokes:1.6}),.8),
   L(.06,1800,(g,w,r,p)=>{range(g,w,r,{base:600,h:280,n:3,col:p.tone[1],mist:p.mist,light:p.light,snow:p.snow,strokes:1.5});mistBand(g,w,r,580,80,p.mist,.8)}),
   L(.14,2000,(g,w,r,p)=>{const y=land(g,w,r,{base:560,h:110,n:2,col:mix(p.tone[1],p.snow,.5),mist:p.mist,light:p.snow});forest(y,130,34,firs)(g,w,r,p);around(g,w,w*.55,200,q=>{pagoda(q,0,520,80,3,mix(p.tone[2],'#5a2436',.4),p.snow,'#ffcf8a',r)});mistBand(g,w,r,600,90,p.mist,.7)}),
   L(.34,2200,(g,w,r,p)=>{const y=land(g,w,r,{base:630,h:90,n:3,col:mix(p.tone[2],p.snow,.45),mist:p.mist,light:p.snow,fade:.3});forest(y,300,9,firs)(g,w,r,{...p,tone:[0,0,p.tone[3]]});mistBand(g,w,r,670,80,p.mist,.4)})],
  fort:[L(.03,1500,(g,w,r,p)=>range(g,w,r,{base:560,h:320,n:2,col:p.tone[0],mist:p.mist,light:p.light}),.7),
   L(.08,1800,(g,w,r,p)=>{for(const [k,s] of [[.5,1],[.12,.62],[.86,.7]])around(g,w,w*k,420,q=>{const z=dice(k*70|0);q.fillStyle=fall(q,300,640,p.tone[1],mix(p.tone[1],p.mist,.5));poly(q,mix(p.tone[1],p.mist,.12),-250*s,700,-180*s,430,180*s,430,250*s,700);for(let i=0;i<60;i++){q.globalAlpha=.16;stroke(q,z()>.5?p.light:p.dark,1.5,-200*s+z()*400*s,440+z()*180,-190*s+z()*400*s,440+z()*180)}q.globalAlpha=1;pagoda(q,0,440,250*s,5,p.tone[1],p.light,'#ff9a5a',z)});mistBand(g,w,r,610,110,p.mist,.75)}),
   L(.24,2200,(g,w,r,p)=>{for(let i=0;i<8;i++){const x=(i+.4)/8*w;around(g,w,x,320,q=>{const z=dice(i+31);q.fillStyle=fall(q,330,680,p.tone[3],mix(p.tone[3],p.mist,.3));q.fillRect(-150,430,302,500);for(let j=0;j<7;j++)q.fillRect(-150+j*44,408,28,30);for(let a=0;a<9;a++)for(let b=0;b<10;b++){q.globalAlpha=.18;q.strokeStyle=z()>.6?p.light:p.dark;q.lineWidth=1.4;q.strokeRect(-150+b*32+(a%2)*14,440+a*26,30,24)}q.globalAlpha=1;if(i%2){q.fillStyle=p.tone[3];q.fillRect(-46,300,92,200);eaves(q,0,308,150,60,p.tone[3],p.light);soft(q,0,370,60,60,'#ff8a4a',.6);q.fillStyle='#ffb070';q.fillRect(-13,350,26,40)}else{stroke(q,p.dark,6,60,440,60,250);q.fillStyle='#8f1622';q.beginPath();q.moveTo(62,256);q.quadraticCurveTo(100,270,140,258);q.lineTo(132,350);q.quadraticCurveTo(100,364,62,352);q.fill();q.fillStyle='#ffd9b0';q.beginPath();q.arc(99,306,15,.6,5.2);q.fill()}})}mistBand(g,w,r,680,80,p.mist,.4)})],
  peak:[L(.02,1500,(g,w,r,p)=>range(g,w,r,{base:560,h:240,n:2,col:p.tone[0],mist:p.mist,light:p.light,snow:'#ffeaf4'}),.8),
   L(.05,1700,(g,w,r,p)=>{for(let i=0;i<14;i++){const x=(i+r()*.6)/14*w,y=560+r()*50;around(g,w,x,330,q=>cloud(q,0,y,320,90,mix(p.mist,'#ffffff',.55),p.tone[1],dice(i+4),.9))}},.7),
   L(.11,1900,(g,w,r,p)=>{for(const k of [.24,.8])around(g,w,w*k,260,q=>{const z=dice(k*50|0);poly(q,p.tone[2],-130,900,-70,560,-34,500,40,496,80,560,150,900);conifer(q,-10,502,90,[p.tone[3],p.tone[2],p.light],z);torii(q,34,500,60,'#a8324a',p.light)});for(let i=0;i<13;i++){const x=(i+r()*.6)/13*w,y=640+r()*50;around(g,w,x,380,q=>cloud(q,0,y,380,110,mix(p.mist,'#ffffff',.7),p.tone[1],dice(i+44)))}},.8)],
  grove:[L(.04,1500,(g,w,r,p)=>{range(g,w,r,{base:560,h:240,n:2,sharp:false,col:p.tone[0],mist:p.mist,light:p.light});mistBand(g,w,r,470,200,p.mist,.7)},.7),
   L(.1,1600,(g,w,r,p)=>{for(let i=0;i<40;i++){const x=r()*w,k=7+r()*6,c=mix(p.tone[0],p.tone[1],r());around(g,w,x,70,q=>bamboo(q,0,760,900,k,c,p.light,[p.tone[0],mix(p.tone[1],p.light,.4)],dice(i+3)))}for(let i=0;i<30;i++){const x=r()*w,y=r()*150;around(g,w,x,160,q=>crown(q,0,y,130,60,[mix(p.tone[1],p.mist,.3),p.tone[0],mix(p.tone[0],p.light,.5)],dice(i+9),130,9))}mistBand(g,w,r,560,150,p.mist,.8)},.8),
   L(.22,1800,(g,w,r,p)=>{for(let i=0;i<17;i++){const x=(i+r()*.8)/17*w,k=12+r()*9,c=mix(p.tone[1],p.tone[2],r());around(g,w,x,90,q=>bamboo(q,0,800,960,k,c,mix(c,p.light,.6),[p.tone[2],p.tone[1],mix(p.tone[1],p.light,.5)],dice(i+33)))}around(g,w,w*.4,240,q=>{torii(q,0,640,190,mix('#b8352a',p.mist,.18),p.light);stoneLamp(q,-150,650,86,p.tone[2],p.light,'#ffe08a');stoneLamp(q,150,650,86,p.tone[2],p.light,'#ffe08a')});land(g,w,r,{base:660,h:60,n:3,col:p.tone[2],mist:p.mist,light:p.light,fade:.2});mistBand(g,w,r,650,90,p.mist,.55)}),
   L(.44,2100,(g,w,r,p)=>{for(let i=0;i<8;i++){const x=(i+r()*.9)/8*w,k=19+r()*13;around(g,w,x,120,q=>bamboo(q,0,820,1000,k,p.tone[2],mix(p.tone[2],p.light,.65),[p.tone[3],p.tone[2],mix(p.tone[1],p.light,.4)],dice(i+63)))}for(let i=0;i<14;i++){const x=r()*w,y=660+r()*30;around(g,w,x,120,q=>crown(q,0,y,90,40,[p.tone[3],p.tone[2],p.tone[1]],dice(i+81),130,8))}})],
  harbor:[L(.02,1500,(g,w,r,p)=>{range(g,w,r,{base:470,h:190,n:2,col:p.tone[0],mist:p.mist,light:p.light});mistBand(g,w,r,465,60,p.mist,.8);mirror(g,w,472,p)},.7),
   L(.07,1800,(g,w,r,p)=>{for(let i=0;i<5;i++){const x=(i+r()*.5)/5*w,k=.7+r()*.5,y=520+r()*30;around(g,w,x,280,q=>ship(q,0,y,190*k,mix(p.tone[1],p.mist,.25),p,dice(i+7)))}around(g,w,w*.72,160,q=>{rock(q,0,500,90,34,p.tone[1],p.light,dice(5));poly(q,mix(p.tone[1],'#ffffff',.25),-20,480,-12,290,12,290,20,480);for(let j=0;j<3;j++)poly(q,'#b2443a',-19+j*2.2,460-j*62,-17+j*2.2,432-j*62,17-j*2.2,432-j*62,19-j*2.2,460-j*62);soft(q,0,276,90,90,'#ffe6a0',.9);q.fillStyle='#fff6cc';q.fillRect(-11,266,22,24);poly(q,p.tone[2],-17,266,0,248,17,266)});mistBand(g,w,r,520,60,p.mist,.55)},.9),
   L(.2,2100,(g,w,r,p)=>{for(let i=0;i<4;i++){const x=(i+r()*.4)/4*w,y=640;around(g,w,x,460,q=>ship(q,0,y,330,p.tone[2],p,dice(i+17)))}mistBand(g,w,r,640,70,p.mist,.5)})]
 }
 function ship(g,x,y,w,col,p,r){
  const h=w*1.05;poly(g,col,x-w*.55,y-w*.2,x+w*.62,y-w*.24,x+w*.44,y+w*.06,x-w*.42,y+w*.06);stroke(g,alpha(p.light,.5),w*.012,x-w*.54,y-w*.2,x+w*.61,y-w*.24)
  for(const [d,k] of [[-.2,1],[.2,.82]]){stroke(g,mix(col,p.dark,.4),w*.02,x+d*w,y-w*.2,x+d*w,y-h*k);for(let j=0;j<2;j++){const a=y-h*k*(.92-j*.38),b=a+h*.3*k,s=w*(.17+j*.04);g.beginPath();g.moveTo(x+d*w-s,a);g.lineTo(x+d*w+s,a);g.quadraticCurveTo(x+d*w+s*1.35,(a+b)/2,x+d*w+s*1.05,b);g.quadraticCurveTo(x+d*w,b-h*.03,x+d*w-s*.95,b);g.quadraticCurveTo(x+d*w-s*.7,(a+b)/2,x+d*w-s,a);g.fillStyle=fall(g,a,b,mix(col,p.light,.6),mix(col,p.light,.28));g.fill();for(let i=1;i<4;i++)stroke(g,alpha(col,.5),1,x+d*w-s*.85,a+(b-a)*i/4,x+d*w+s*1.15,a+(b-a)*i/4)}}
  for(const d of [-.55,.6])stroke(g,alpha(mix(col,p.dark,.3),.7),w*.006,x-.2*w,y-h,x+d*w,y-w*.2);stroke(g,alpha(mix(col,p.dark,.3),.7),w*.006,x+.2*w,y-h*.82,x+w*.6,y-w*.22);lampion(g,x+w*.5,y-w*.3,w*.024+2,'#ffcf7a')
 }
 // Still water: what stands above comes back upside down, pulled into streaks.
 function mirror(g,w,y,p){
  const k=g.canvas.width/w,h=140;g.save();g.beginPath();g.rect(0,y,w,900);g.clip();g.fillStyle=fall(g,y,y+260,mix(p.mist,p.sky[2],.4),mix(p.sky[1],p.tone[2],.4));g.fillRect(0,y,w,900)
  g.globalAlpha=.6;for(let i=0;i<h;i+=2){const s=sin(i*.9)*i*.035;g.drawImage(g.canvas,0,(y-i*1.3-2)*k,w*k,2*k,s,y+i,w,2.4)}
  g.globalAlpha=1;for(let i=0;i<260;i++){const yy=y+hash(i)**1.6*230,l=12+hash(i+3)*70;g.globalAlpha=.1+hash(i+8)*.22;g.fillStyle=hash(i+5)>.4?p.light:p.tone[2];g.fillRect(hash(i+1)*w-l/2,yy,l,1+(yy-y)*.008)}g.restore()
 }

 // ---- The sky: painted once per screen size
 function paintSky(g,W,H,p,r){
  g.fillStyle=(()=>{const q=g.createLinearGradient(0,0,0,H*.82);p.sky.forEach((c,i)=>q.addColorStop([0,.34,.72,1][i],c));return q})();g.fillRect(0,0,W,H)
  const u=H/720,[sx,sy,sr,core,halo]=p.sun,x=W*sx,y=H*sy
  if(p.stars){
   for(let i=0;i<260*p.stars;i++){const a=r(),b=r()*r();g.globalAlpha=.25+r()*.7;g.fillStyle=r()>.7?halo:'#ffffff';g.beginPath();g.arc(a*W,b*H*.75,(.5+r()*r()*1.7)*u,0,TAU);g.fill()}
   // A river of stars across the sky.
   for(let i=0;i<150*p.stars;i++){const k=r(),q=(r()+r()+r()-1.5)*.13;soft(g,k*W,H*(.52-k*.5+q),(20+r()*60)*u,(10+r()*30)*u,r()>.5?halo:p.sky[2],.06+r()*.05)}
   for(let i=0;i<420*p.stars;i++){const k=r(),q=(r()+r()+r()-1.5)*.12;g.globalAlpha=.2+r()*.6;g.fillStyle='#ffffff';g.fillRect(k*W,H*(.52-k*.5+q),1.2*u,1.2*u)}g.globalAlpha=1
  }
  g.globalCompositeOperation='lighter';for(const [k,a] of [[9,.3],[5,.35],[2.8,.5]])soft(g,x,y,sr*k*u,sr*k*u,halo,a);g.globalCompositeOperation='source-over'
  g.fillStyle=core;g.beginPath();g.arc(x,y,sr*u,0,TAU);g.fill()
  if(p.stars||p===looks.fort){g.save();g.clip();for(let i=0;i<16;i++)soft(g,x+(r()-.5)*sr*1.8*u,y+(r()-.5)*sr*1.8*u,sr*(.15+r()*.4)*u,sr*(.12+r()*.3)*u,halo,.35);g.restore()}
  const shade=mix(p.sky[1],p.sky[2],.35),light=mix(p.sky[3],p.sun[3],.55)
  if(!['pit','forge'].includes(p.name)){
   for(let i=0;i<9;i++){const cy=(.12+r()*.42)*H,k=.5+cy/H;cloud(g,r()*W*1.1-W*.05,cy,(230+r()*330)*u*k,(22+r()*46)*u*k,light,shade,r,.5+r()*.3)}
   for(let i=0;i<26;i++){const cy=(.4+r()*.3)*H;g.globalAlpha=.12+r()*.2;dab(g,r()*W,cy,(80+r()*240)*u,(2+r()*5)*u,0,r()>.5?light:shade)}g.globalAlpha=1
  }
 }

 // ---- Ground. One long strip per place, cut to the shape of every floor.
 const GW=1200,LIFT=34
 function paintGround(g,p,r){
  const [a,b,c]=p.soil,h=300,line=()=>LIFT
  const fill=()=>{g.fillStyle=fall(g,LIFT,LIFT+230,a,b,c);g.fillRect(0,LIFT,GW,h)}
  const at=(x,m,f)=>around(g,GW,x,m,f)
  const stones=(n,y0,y1,k)=>{for(let i=0;i<n;i++){const x=r()*GW,y=LIFT+y0+r()*(y1-y0),w=k*(.5+r());at(x,60,q=>{q.globalAlpha=.55;const z=dice(i+2);q.fillStyle=mix(a,p.light,.12+z()*.12);q.beginPath();q.ellipse(0,y,w,w*.62,z()*.6-.3,0,TAU);q.fill();q.globalAlpha=.5;stroke(q,alpha(p.light,.5),1.4,-w*.6,y-w*.35,0,y-w*.62,w*.6,y-w*.3)})}g.globalAlpha=1}
  const grain=(n,l)=>{for(let i=0;i<n;i++){const y=r()*r()*220;g.globalAlpha=.07+r()*.12;dab(g,r()*GW,LIFT+6+y,l*(.4+r()),1+r()*3,(r()-.5)*.3,r()>.5?p.light:c)}g.globalAlpha=1}
  const lip=(col,t)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,LIFT+t);for(let x=0;x<=GW;x+=8)g.lineTo(x,LIFT-1+sin(x/GW*TAU*9)*.8);for(let x=GW;x>=0;x-=8)g.lineTo(x,LIFT+t+sin(x/GW*TAU*13)*t*.3+sin(x/GW*TAU*37)*t*.25);g.fill()}
  const T={
   grass(){fill();stones(46,34,170,13);grain(500,14);for(let i=0;i<26;i++){const x=r()*GW;at(x,60,q=>stroke(q,alpha(mix(a,c,.4),.8),1.5+hash(i)*2,0,LIFT+10,8,LIFT+40,(hash(i+4)-.5)*50,LIFT+60+hash(i+9)*50))}lip(p.turf[0],13);lip(p.turf[1],7);grass(g,GW,r,line,26,p.turf,520);grass(g,GW,r,()=>LIFT+9,16,[p.turf[0],p.turf[3]||p.turf[0]],260);for(let i=0;i<40;i++){const x=r()*GW;g.fillStyle=[p.light,'#ffffff','#e8604a'][i%3];g.globalAlpha=.8;g.beginPath();g.arc(x,LIFT-6-r()*16,1.6+r()*1.2,0,TAU);g.fill()}g.globalAlpha=1},
   moss(){T.grass();for(let i=0;i<34;i++){const x=r()*GW;at(x,60,q=>{const z=dice(i+6);for(let j=0;j<7;j++)dab(q,(j-3)*6,LIFT-4-(3-abs(j-3))*4,11,2.4,(j-3)*.36-(j<3?-.3:.3)*0,p.turf[floor(z()*4)])})}},
   ash(){fill();stones(40,30,170,12);grain(500,16);lip(p.turf[0],9);for(let i=0;i<90;i++){const x=r()*GW,y=LIFT+2+r()*8;soft(g,x,y,10+r()*16,4+r()*5,p.turf[1],.5)}for(let i=0;i<60;i++)stroke(g,p.turf[2],1.5+r()*2,r()*GW,LIFT+3,r()*4+(i*20)%GW,LIFT-r()*12)},
   sand(){fill();grain(900,20);lip(p.turf[1],6);for(let i=0;i<120;i++){g.globalAlpha=.4;dab(g,r()*GW,LIFT+5+r()*30,16+r()*30,1.6,0,p.turf[floor(r()*3)])}g.globalAlpha=1},
   stone(){fill();for(let row=0;row<8;row++)for(let i=-1;i<15;i++){const x=i*84+(row%2)*42,y=LIFT+row*28,z=r();g.globalAlpha=max(.08,.75-row*.1);g.fillStyle=mix(mix(a,b,row/8),p.light,.05+z*.13);at(x,90,q=>{q.beginPath();q.roundRect?q.roundRect(2,y+2,79,24,5):q.rect(2,y+2,79,24);q.fill()});g.globalAlpha*=.5;at(x,90,q=>stroke(q,p.light,1.2,5,y+3,78,y+3))}g.globalAlpha=1;grain(400,10);lip(mix(p.turf[1],p.light,.25),5);for(let i=0;i<30;i++){const x=r()*GW;grass(g,14,r,line,11,[p.turf[0],p.turf[2]],4,x)}},
   tiles(){g.fillStyle=fall(g,LIFT+60,LIFT+300,b,c);g.fillRect(0,LIFT,GW,h);for(let i=0;i<GW/60;i++){const x=i*60+30,on=hash(i+3)>.35,l=hash(i)>.25?'#ffc06a':'#6ad4ff',y=LIFT+92;if(on){soft(g,x,y+36,48,52,l,.4);g.fillStyle=fall(g,y,y+64,mix(l,'#ffffff',.3),l)}else g.fillStyle=mix(b,'#04060f',.4);g.fillRect(x-19,y,38,64);for(let j=0;j<4;j++)stroke(g,c,2,x-19+j*12.6,y,x-19+j*12.6,y+64);for(let j=0;j<4;j++)stroke(g,c,2,x-19,y+j*21,x+19,y+j*21);stroke(g,mix(a,'#04060f',.3),6,x+30,LIFT+60,x+30,LIFT+320)}
    g.fillStyle=fall(g,LIFT,LIFT+72,mix(p.turf[1],p.light,.2),p.turf[0],p.turf[2]);g.fillRect(0,LIFT,GW,70);for(let row=0;row<5;row++)for(let i=0;i<GW/24;i++){const x=i*24+(row%2)*12,y=LIFT+8+row*14;at(x,30,q=>{q.fillStyle=mix(p.turf[0],hash(i+row*70)>.5?p.turf[1]:p.turf[2],.55);q.beginPath();q.arc(0,y,12.4,0,PI);q.fill();q.strokeStyle=alpha(p.light,.3);q.lineWidth=1.3;q.beginPath();q.arc(0,y,11.4,.5,PI-.5);q.stroke()})}
    g.fillStyle=fall(g,LIFT+70,LIFT+100,alpha('#02040c',.85),alpha('#02040c',0));g.fillRect(0,LIFT+72,GW,30);g.fillStyle=mix(p.turf[1],p.light,.35);g.fillRect(0,LIFT,GW,5);for(let i=0;i<GW/24;i++){g.fillStyle=mix(p.turf[1],p.light,.2);g.beginPath();g.arc(i*24+12,LIFT+72,8,0,TAU);g.fill();g.fillStyle=p.turf[2];g.beginPath();g.arc(i*24+12,LIFT+72,4.6,0,TAU);g.fill()}for(let i=0;i<70;i++){g.globalAlpha=.4;dab(g,r()*GW,LIFT+3+r()*50,10+r()*24,1.3,0,p.light)}g.globalAlpha=1},
   wagon(){g.fillStyle=fall(g,LIFT,LIFT+70,p.turf[1],a,b);g.fillRect(0,LIFT,GW,300)},
   iron(){fill();for(let i=0;i<GW/100;i++){const x=i*100;g.fillStyle=alpha(mix(a,p.light,.12),.8);g.fillRect(x+3,LIFT+8,94,44);stroke(g,alpha(p.light,.35),1.5,x+4,LIFT+9,x+96,LIFT+9);for(const q of [10,90])for(const y of [16,44]){g.fillStyle=c;g.beginPath();g.arc(x+q,LIFT+y,3.4,0,TAU);g.fill();g.fillStyle=alpha(p.light,.6);g.fillRect(x+q-1.5,LIFT+y-2.6,3,1.4)}stroke(g,mix(a,c,.3),12,x+50,LIFT+54,x+50,LIFT+300);stroke(g,mix(a,c,.5),7,x,LIFT+64,x+100,LIFT+150);stroke(g,mix(a,c,.5),7,x+100,LIFT+64,x,LIFT+150)}grain(500,12);g.fillStyle=fall(g,LIFT+90,LIFT+260,alpha('#ff5a14',0),alpha('#ff5a14',.3));g.fillRect(0,LIFT+90,GW,300);lip(mix(p.turf[1],p.light,.3),4)},
   snow(){fill();stones(40,50,190,15);grain(500,18);g.fillStyle=p.turf[2];g.beginPath();g.moveTo(0,LIFT);for(let x=0;x<=GW;x+=6)g.lineTo(x,LIFT+26+sin(x/GW*TAU*11)*8+sin(x/GW*TAU*29)*5);g.lineTo(GW,LIFT);g.fill();g.fillStyle=p.turf[1];g.beginPath();g.moveTo(0,LIFT);for(let x=0;x<=GW;x+=6)g.lineTo(x,LIFT+16+sin(x/GW*TAU*11+.4)*6+sin(x/GW*TAU*29)*3);g.lineTo(GW,LIFT);g.fill();lip(p.turf[0],9);for(let i=0;i<22;i++){const x=r()*GW,k=14+r()*34;at(x,60,q=>{q.fillStyle=p.turf[0];q.beginPath();q.ellipse(0,LIFT+2,k,k*.2,0,PI,0);q.fill()})}for(let i=0;i<90;i++){g.globalAlpha=.5+r()*.5;g.fillStyle='#ffffff';g.fillRect(r()*GW,LIFT+r()*22,1.8,1.8)}g.globalAlpha=1},
   dock(){g.fillStyle=fall(g,LIFT+36,LIFT+290,mix(p.sky[1],p.tone[2],.6),mix(p.tone[3],c,.5),c);g.fillRect(0,LIFT+24,GW,300);for(let i=0;i<240;i++){const y=LIFT+60+r()*200;g.globalAlpha=.08+r()*.16;dab(g,r()*GW,y,14+r()*40,1+r()*2,0,r()>.4?p.light:c)}g.globalAlpha=1;for(let i=0;i<GW/150;i++){const x=i*150+40;g.fillStyle=fall(g,LIFT,LIFT+260,b,c);g.fillRect(x,LIFT+20,22,280);stroke(g,alpha(p.light,.35),2.5,x+20,LIFT+30,x+20,LIFT+190);for(let j=0;j<3;j++)stroke(g,mix(a,p.light,.2),3,x-2,LIFT+48+j*6,x+24,LIFT+50+j*6)}
    for(let i=0;i<GW/50;i++){const x=i*50;g.fillStyle=fall(g,LIFT,LIFT+30,mix(p.turf[floor(r()*3)],p.light,.12),a);g.fillRect(x+1,LIFT,48,28);for(let j=0;j<5;j++){g.globalAlpha=.3;stroke(g,b,1,x+3,LIFT+5+j*5+r()*2,x+46,LIFT+5+j*5+r()*2)}g.globalAlpha=1;g.fillStyle=c;g.beginPath();g.arc(x+8,LIFT+8,1.7,0,TAU);g.arc(x+42,LIFT+8,1.7,0,TAU);g.fill()}g.fillStyle=alpha(p.light,.65);g.fillRect(0,LIFT,GW,2.5);g.fillStyle=alpha(c,.6);g.fillRect(0,LIFT+28,GW,7)}
  };T[p.top]()
  if(p.top!=='wagon'){g.fillStyle=fall(g,LIFT+4,LIFT+(p.top==='tiles'?300:190),alpha(p.dark,.12),alpha(p.dark,.72),alpha(p.dark,p.top==='tiles'?.6:.97));g.fillRect(0,LIFT+4,GW,h);for(let i=0;i<26;i++)soft(g,r()*GW,LIFT+6,60+r()*90,16+r()*14,p.light,.13)}
 }

 // ---- Things standing right behind the fighters, in world units. Several sprites, scattered by place.
 const S=(w,h,f)=>({w,h,f})
 const tree=(cols,k=1)=>S(720,640,(g,r,p)=>{oldTree(g,360,632,480*k,p.body,p.light,cols,r,{n:260,size:7,spread:1.15})})
 const kits={
  hill:p=>[tree(p.stars?['#101c38','#1f3a56','#3d6a7a','#7fa8b0']:['#5a1a1c','#a8321e','#e2682a','#ffb44a']),tree(p.stars?['#101c38','#24365a','#4a6288','#8aa4c4']:['#6a2a18','#c2561e','#f0953a','#ffd878'],.86),S(260,150,(g,r,p)=>{stoneLamp(g,60,146,120,mix(p.soil[0],'#7a7a80',.4),p.light,'#ffd98a');rock(g,170,148,60,44,mix(p.soil[0],'#6a6a72',.4),p.light,r)}),S(420,110,(g,r,p)=>{for(let i=0;i<6;i++)stroke(g,p.body,9,20+i*75,108,22+i*75,42);for(const y of [54,82])stroke(g,mix(p.body,p.light,.15),7,6,y,210,y+6,414,y-2);grass(g,420,r,()=>108,34,p.turf,90)})],
  town:p=>[...[1,2,3].map(i=>S(460,420,(g,r,p)=>{const z=dice(i*41);house(g,230,416,350,[270,310,240][i-1],[p.tone[3],mix(p.tone[3],'#5a2a30',.35),mix(p.tone[3],'#24404a',.4)][i-1],p.light,'#ffc56e',z,['#c4302a','#d8942a','#2a7a86'][i-1]);for(let j=0;j<6;j++)lampion(g,60+j*68,186+sin(j)*10,11,j%2?'#ff7a3a':'#ffb24a')})),S(200,330,(g,r,p)=>{stroke(g,p.body,9,100,328,100,40);stroke(g,p.body,7,60,60,140,60);lampion(g,66,92,15,'#ffb24a');lampion(g,134,92,15,'#ff7a3a')})],
  dojo:p=>[S(480,440,(g,r,p)=>{house(g,240,436,350,270,p.tone[3],'#ff9a4a','#ff8a2e',r);blaze(g,120,200,150,r,1,0);blaze(g,330,190,130,r,1,0);blaze(g,60,436,150,r,1,0);blaze(g,420,436,120,r,1,0)}),S(300,330,(g,r,p)=>{for(const x of [40,240])stroke(g,p.body,17,x,328,x+6,70);stroke(g,p.body,20,10,80,150,70,290,96);blaze(g,150,328,190,r,1,0);blaze(g,60,90,70,r,1,0)}),S(680,480,(g,r)=>{oldTree(g,340,476,390,'#12060c','#ff9a4a',['#1a080c','#4a140e','#c2410f'],r,{n:60});blaze(g,300,280,100,r,.8,0);blaze(g,400,230,90,r,.8,0)})],
  roofs:p=>[S(200,260,(g,r,p)=>{g.fillStyle=fall(g,60,258,p.turf[1],p.body);g.fillRect(50,80,90,178);eaves(g,95,92,120,40,p.turf[0],p.light);for(let i=0;i<9;i++)stroke(g,alpha(p.body,.6),2,50,100+i*17,140,100+i*17)}),S(260,300,(g,r,p)=>{stroke(g,p.body,7,130,298,130,30);for(let i=0;i<5;i++)stroke(g,p.body,4,60+i*10,40+i*26,200-i*10,40+i*26);soft(g,130,28,46,46,'#ff4a4a',.8)}),S(300,260,(g,r,p)=>{for(const x of [40,250])stroke(g,p.body,8,x,258,x,60);g.fillStyle='#0a0f22';g.fillRect(24,60,250,96);const c=['#ff4f9a','#3fe0f0'][r()>.5?1:0];soft(g,150,108,190,110,c,.4);g.strokeStyle=c;g.lineWidth=5;g.strokeRect(32,68,234,80);g.strokeStyle='#ffffff';g.lineWidth=1.4;g.strokeRect(32,68,234,80);g.fillStyle=mix(c,'#ffffff',.45);g.font='400 40px '+Look.big;g.textAlign='center';g.fillText(c==='#ff4f9a'?'RAMEN':'HOTEL',149,123)})],
  pit:p=>[],
  train:p=>[],
  forge:p=>[S(280,420,(g,r,p)=>{g.fillStyle=fall(g,0,418,p.soil[2],p.soil[1]);g.fillRect(50,60,180,358);g.beginPath();g.ellipse(140,62,90,34,0,PI,0);g.fill();soft(g,140,290,190,170,'#ff6a1e',.7);g.fillStyle=fall(g,230,350,'#fff0b0','#ff8a24');g.beginPath();g.roundRect?g.roundRect(84,226,112,128,[50,50,6,6]):g.rect(84,226,112,128);g.fill();for(let i=0;i<4;i++)stroke(g,p.body,7,100+i*27,226,100+i*27,354);for(let i=0;i<7;i++)stroke(g,alpha(p.light,.3),2,50,90+i*46,230,90+i*46)}),S(260,470,(g,r,p)=>{for(let j=0;j<20;j++){g.strokeStyle=mix(p.soil[1],p.light,.15);g.lineWidth=6;g.strokeRect(124+(j%2)*3,j*18,13,16)}poly(g,p.soil[1],60,360,200,360,176,452,84,452);soft(g,130,362,100,50,'#ff7a1e',.9);poly(g,'#ffc04a',70,362,190,362,184,374,76,374)}),S(220,460,(g,r,p)=>{g.fillStyle=fall(g,0,458,p.soil[2],p.soil[0]);g.fillRect(84,0,52,458);for(const y of [70,250,420])g.fillRect(70,y,80,18);stroke(g,alpha(p.light,.5),3,134,0,134,458)})],
  snow:p=>{const c=[mix(p.tone[3],'#0a1424',.35),p.tone[3],mix(p.tone[3],p.snow,.25)];return [S(420,560,(g,r,p)=>conifer(g,210,556,530,c,r,p.snow)),S(340,430,(g,r,p)=>conifer(g,170,426,400,c,r,p.snow)),S(300,130,(g,r,p)=>{rock(g,110,126,84,70,p.tone[3],p.snow,r);rock(g,220,126,54,40,p.tone[3],p.snow,r);for(const [x,y,k] of [[110,62,66],[220,92,42]]){g.fillStyle=p.snow;g.beginPath();g.ellipse(x,y,k,16,0,PI,0);g.quadraticCurveTo(x+k*.4,y+13,x,y+7);g.quadraticCurveTo(x-k*.5,y+15,x-k,y);g.fill()}}),S(220,190,(g,r,p)=>{stoneLamp(g,110,186,150,p.tone[3],p.snow,'#ffd59a');g.fillStyle=p.snow;g.beginPath();g.ellipse(110,64,38,12,0,PI,0);g.fill()})]},
  fort:p=>[S(260,440,(g,r,p)=>{g.fillStyle=fall(g,0,438,p.soil[0],p.soil[2]);g.fillRect(80,20,100,418);for(let i=0;i<14;i++){g.globalAlpha=.3;g.strokeStyle=i%3?p.dark:p.light;g.lineWidth=1.6;g.strokeRect(80+(i%2)*26,26+i*30,52,29)}g.globalAlpha=1;g.fillStyle=mix(p.soil[0],p.light,.15);g.fillRect(66,8,128,22);const q=g.createLinearGradient(96,0,164,0);q.addColorStop(0,'#6a0f1c');q.addColorStop(.6,'#c4222c');q.addColorStop(1,'#e0503c');g.fillStyle=q;g.beginPath();g.moveTo(96,46);g.lineTo(164,46);g.lineTo(164,300);g.lineTo(130,270);g.lineTo(96,300);g.fill();g.fillStyle='#ffe0b8';g.beginPath();g.arc(130,130,24,.7,5.3);g.quadraticCurveTo(118,130,130+24*cos(.7),130+24*sin(.7));g.fill()}),S(220,260,(g,r,p)=>{poly(g,p.body,70,258,84,150,136,150,150,258);poly(g,mix(p.body,p.light,.2),56,152,164,152,146,122,74,122);blaze(g,110,130,110,r,1,0)})],
  peak:p=>[],
  grove:p=>[S(260,900,(g,r,p)=>{for(const [x,w] of [[60,24],[130,30],[205,20]])bamboo(g,x,896,900,w,mix(p.tone[2],p.turf[0],.5),mix(p.turf[2],p.light,.4),[p.turf[0],p.turf[1],p.turf[2]],r)}),S(200,900,(g,r,p)=>{for(const [x,w] of [[60,20],[140,34]])bamboo(g,x,896,900,w,mix(p.tone[2],p.turf[3],.4),mix(p.turf[1],p.light,.4),[p.turf[0],p.turf[1],p.turf[2]],r)}),S(280,190,(g,r,p)=>{stoneLamp(g,80,186,150,mix(p.soil[0],'#7a8a80',.35),p.light,'#ffe79a');rock(g,190,188,66,46,mix(p.soil[0],'#5a6a60',.5),p.light,r);for(let i=0;i<50;i++)dab(g,130+r()*120,146+r()*30,7,2.6,r()*3,p.turf[floor(r()*4)])}),S(320,140,(g,r,p)=>{for(let k=0;k<5;k++)for(let j=0;j<12;j++){const a=-PI*(.1+j*.073),x=40+k*60;stroke(g,p.turf[(j+k)%4],2.6,x,138,x+cos(a)*30,138+sin(a)*60,x+cos(a)*72,138+sin(a)*44)}})],
  harbor:p=>[S(420,330,(g,r,p)=>{const y=326;for(let i=0;i<5;i++){const c=['#8a4436','#3f6a72','#a07a3c','#5a5468','#6a4a3a'][i],x=30+(i%3)*120+(i>2?50:0),v=y-(i>2?104:0);g.fillStyle=fall(g,v-100,v,mix(c,p.light,.2),mix(c,p.dark,.35));g.fillRect(x,v-100,114,100);for(let j=0;j<4;j++)stroke(g,alpha(p.dark,.5),2.5,x+4+j*35,v-98,x+4+j*35,v-2);stroke(g,alpha(p.light,.6),2.5,x+2,v-99,x+112,v-99);stroke(g,alpha(p.dark,.6),4,x+4,v-4,x+110,v-94)}}),S(460,560,(g,r,p)=>{stroke(g,p.body,16,150,556,150,60);stroke(g,p.body,10,60,150,150,62,440,100);stroke(g,p.body,5,150,62,250,170,150,200);stroke(g,mix(p.body,p.light,.2),3,400,95,400,300);for(let i=0;i<9;i++)stroke(g,p.body,4,150,90+i*52,126+(i%2)*48,116+i*52);g.fillStyle=mix(p.soil[0],p.light,.1);g.fillRect(360,300,80,58);stroke(g,p.body,3,360,300,440,358);lampion(g,96,196,13,'#ffcf7a')}),S(300,150,(g,r,p)=>{for(const [x,k] of [[60,1],[128,.86],[210,1.05]]){g.fillStyle=(()=>{const q=g.createLinearGradient(x-34*k,0,x+34*k,0);q.addColorStop(0,p.body);q.addColorStop(.6,'#8a5f3e');q.addColorStop(1,mix('#b98a5a',p.light,.3));return q})();g.beginPath();g.moveTo(x-23*k,146-80*k);g.quadraticCurveTo(x-39*k,146-40*k,x-23*k,146);g.lineTo(x+23*k,146);g.quadraticCurveTo(x+39*k,146-40*k,x+23*k,146-80*k);g.closePath();g.fill();for(const d of [-12,0,12])stroke(g,alpha(p.body,.4),1.3,x+d*k,146-79*k,x+d*1.35*k,146-40*k,x+d*k,146-1);for(const [d,w] of [[-70,26],[-52,30],[-28,30],[-10,26]])stroke(g,p.body,3.6*k,x-w*k,146+d*k,x+w*k,146+d*k);g.fillStyle=mix('#8a5f3e',p.body,.35);g.beginPath();g.ellipse(x,146-80*k,23*k,5*k,0,0,TAU);g.fill();stroke(g,alpha(p.light,.7),1.6,x-20*k,146-82.5*k,x+20*k,146-82.5*k)}for(let i=0;i<26;i++)stroke(g,alpha('#d8c49a',.6),1.4,236+r()*50,146-r()*10,250+r()*30,120+r()*20)})]
 }
 for(const q of [scenes,kits])q.dusk=q.hill
 const every={dusk:330,hill:330,town:400,dojo:430,roofs:470,forge:390,snow:300,fort:420,grove:230,harbor:470}

 // ---- Foreground: painted tiny and stretched, so it is out of focus like in a film.
 function paintFront(g,w,r,p){
  const c=p.dark
  if(['grove','hill','hillNight','dusk','duskNight','groveNight','snow','snowNight','peak'].includes(p.name))for(let i=0;i<26;i++){const x=r()*w,k=60+r()*90;around(g,w,x,160,q=>{const z=dice(i+3);for(let j=0;j<16;j++){const a=-PI*(.14+z()*.72);stroke(q,c,3+z()*6,(z()-.5)*30,745,cos(a)*k*.4,745+sin(a)*k*.8,cos(a)*k,745+sin(a)*k)}})}
  else for(let i=0;i<14;i++){const x=r()*w,k=60+r()*120;around(g,w,x,200,q=>{q.fillStyle=c;q.beginPath();q.ellipse(0,750,k,34+hash(i)*40,0,PI,0);q.fill()})}
  // Something always hangs into the frame from above, far apart.
  for(const k of [.12,.63]){const x=k*w;around(g,w,x,420,q=>{const z=dice(k*100|0);if(['town','townNight','roofs','harbor','harborNight'].includes(p.name)){stroke(q,c,5,-300,-10,0,70,300,-10);for(let j=-2;j<3;j++){q.fillStyle=mix(c,'#ff8a3a',.45);q.beginPath();q.ellipse(j*100,46-j*j*9,20,27,0,0,TAU);q.fill()}}else if(['forge','fort','pit','dojo'].includes(p.name)){for(let j=0;j<8;j++){q.strokeStyle=c;q.lineWidth=9;q.strokeRect(-10+(j%2)*4,-20+j*28,20,26)}}else for(let b=0;b<4;b++){const l=170+z()*190,d=b%2?1:-1;stroke(q,c,9-b,0,-30,d*l*.5,20+b*8,d*l,34+z()*50);for(let j=0;j<22;j++)dab(q,d*l*(.25+z()*.8),20+z()*70,15+z()*16,6+z()*5,z()*3,['hill','dusk'].includes(p.name)?mix(c,'#c2401e',.4):c)}})}
 }
 // A trunk or a pillar close to the lens. It frames the edges of the view and melts away before it hides a fight.
 function paintPost(g,p){const c=mix(p.dark,'#000000',.2),wood=['grove','hill','hillNight','dusk','duskNight','groveNight','snow','snowNight','peak'].includes(p.name);g.fillStyle=c;g.beginPath();if(wood){g.moveTo(20,900);g.quadraticCurveTo(100,700,96,430);g.quadraticCurveTo(92,160,20,-20);g.lineTo(300,-20);g.quadraticCurveTo(212,170,216,430);g.quadraticCurveTo(220,720,320,900)}else{g.rect(112,-20,92,940);g.rect(80,-20,156,96);g.rect(86,800,144,100)}g.fill();if(wood)for(const [x,y,u,v] of [[180,170,300,-30],[130,130,30,-30]])stroke(g,c,26,170,y+60,(170+u)/2,y,u,v)}
 function paintRays(g,w,h,p,r){
  const x=w*p.sun[0],y=h*p.sun[1];g.globalCompositeOperation='lighter';for(let i=0;i<15;i++){const a=.35+r()*2.4,s=.02+r()*.05,l=h*1.9,q=g.createRadialGradient(x,y,0,x,y,l);q.addColorStop(0,alpha(p.sun[4],.26));q.addColorStop(.55,alpha(p.sun[4],.1));q.addColorStop(1,alpha(p.sun[4],0));g.fillStyle=q;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a-s)*l,y+sin(a-s)*l);g.lineTo(x+cos(a+s)*l,y+sin(a+s)*l);g.fill()}
 }

 // ---- A place is opened: everything is painted for this screen, then only copied.
 // ---- Light and air, laid over a finished picture. This is where a drawing turns into a painting.
 function over(g,mode,f){g.save();g.globalCompositeOperation=mode;f();g.restore();g.globalAlpha=1}
 function veil(g,w,p,a){over(g,'source-atop',()=>{g.fillStyle=fall(g,60,640,alpha(p.mist,a*.55),alpha(p.mist,a),alpha(p.mist,min(1,a*1.6)));g.fillRect(0,0,w,840)})}
 // The further a layer stands, the paler and softer it gets. Uneven light breaks up flat colour.
 function glaze(g,w,p,near,r){
  veil(g,w,p,[.05,.2,.36,.46][near]);over(g,'source-atop',()=>{for(let i=0;i<46;i++){const x=r()*w,y=r()*r()*760,q=70+r()*230,lit=r()>.5;around(g,w,x,q,c=>soft(c,0,y+(lit?0:180),q,q*.7,lit?p.light:p.tone[3],lit?.2:.24))}})
  if(near>1)return
  const s=g.canvas,k=s.width/w,c=sheet(s.width,s.height),q=c.getContext('2d');q.drawImage(s,0,0);q.globalCompositeOperation='source-in';q.fillStyle=p.light;q.fillRect(0,0,c.width,c.height)
  over(g,'destination-over',()=>{g.globalAlpha=near?.4:.55;const d=p.sun[0]>.5?1.6:-1.6;g.drawImage(c,d,-1.8,c.width/k,c.height/k)});c.width=c.height=0
 }
 // Things beside the road stand in shade and catch the sun on top.
 function lamplight(g,w,h,p){over(g,'source-atop',()=>{g.fillStyle=fall(g,0,h,alpha(p.light,.16),alpha(p.body,.12),alpha(p.body,.62));g.fillRect(0,0,w,h)})}

 // ---- One great thing in every place, far away and larger than anything else.
 const curve=(g,c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);g.closePath();g.fill()}
 // A mask with fire behind its eyes.
 function oni(g,x,y,k,c,light,fire){
  for(const d of [-1,1]){curve(g,mix(c,light,.18),x+d*70*k,y-120*k,x+d*150*k,y-170*k,x+d*150*k,y-330*k,x+d*215*k,y-190*k,x+d*118*k,y-60*k);stroke(g,alpha(light,.5),3*k,x+d*150*k,y-326*k,x+d*192*k,y-200*k,x+d*122*k,y-70*k)}
  g.fillStyle=fall(g,y-180*k,y+190*k,mix(c,light,.3),c,mix(c,'#05060f',.5));g.beginPath();g.moveTo(x,y-176*k);g.bezierCurveTo(x+150*k,y-176*k,x+176*k,y-20*k,x+126*k,y+90*k);g.quadraticCurveTo(x+80*k,y+186*k,x,y+196*k);g.quadraticCurveTo(x-80*k,y+186*k,x-126*k,y+90*k);g.bezierCurveTo(x-176*k,y-20*k,x-150*k,y-176*k,x,y-176*k);g.fill()
  soft(g,x,y+90*k,210*k,120*k,fire,.6);for(const d of [-1,1]){soft(g,x+d*62*k,y-38*k,90*k,56*k,fire,.8);curve(g,'#fff0b8',x+d*22*k,y-22*k,x+d*60*k,y-64*k,x+d*112*k,y-62*k,x+d*78*k,y-12*k,x+d*22*k,y-22*k);curve(g,mix(c,'#05060f',.35),x+d*10*k,y-52*k,x+d*60*k,y-112*k,x+d*136*k,y-92*k,x+d*70*k,y-78*k,x+d*10*k,y-52*k)}
  curve(g,mix(c,light,.25),x-22*k,y+22*k,x,y-60*k,x+22*k,y+22*k,x,y+44*k,x-22*k,y+22*k);curve(g,fire,x-92*k,y+72*k,x,y+42*k,x+92*k,y+72*k,x+70*k,y+146*k,x,y+148*k,x-70*k,y+146*k,x-92*k,y+72*k);curve(g,'#fff0b8',x-60*k,y+92*k,x,y+78*k,x+60*k,y+92*k,x,y+134*k,x-60*k,y+92*k)
  for(let i=-3;i<4;i++){const u=x+i*24*k;poly(g,mix(c,light,.4),u-10*k,y+(66-abs(i)*0)*k,u+10*k,y+66*k,u,y+(i%2?92:84)*k)}for(const d of [-1,1])curve(g,'#f0e2c4',x+d*58*k,y+128*k,x+d*70*k,y+90*k,x+d*84*k,y+56*k,x+d*92*k,y+100*k,x+d*78*k,y+132*k)
 }
 function monk(g,x,y,k,c,light){
  // A seated giant of stone, older than the forest around it.
  for(let i=0;i<34;i++){g.save();g.translate(x,y-520*k);g.rotate(i/34*TAU);g.globalAlpha=.3;g.fillStyle=light;g.fillRect(-3*k,150*k,6*k,(i%2?46:80)*k);g.restore()}g.strokeStyle=alpha(light,.45);g.lineWidth=7*k;g.beginPath();g.arc(x,y-520*k,150*k,0,TAU);g.stroke()
  g.fillStyle=fall(g,y-560*k,y,mix(c,light,.35),c,mix(c,'#04100e',.35));g.beginPath();g.moveTo(x-330*k,y);g.bezierCurveTo(x-360*k,y-110*k,x-250*k,y-150*k,x-190*k,y-170*k);g.bezierCurveTo(x-230*k,y-330*k,x-160*k,y-400*k,x-48*k,y-424*k);g.lineTo(x+48*k,y-424*k);g.bezierCurveTo(x+160*k,y-400*k,x+230*k,y-330*k,x+190*k,y-170*k);g.bezierCurveTo(x+250*k,y-150*k,x+360*k,y-110*k,x+330*k,y);g.fill()
  g.beginPath();g.ellipse(x,y-500*k,80*k,96*k,0,0,TAU);g.fill();g.beginPath();g.ellipse(x,y-594*k,38*k,30*k,0,0,TAU);g.fill();for(const d of [-1,1])g.fillRect(x+d*84*k-10*k,y-520*k,20*k,74*k)
  const s=alpha(mix(c,'#04100e',.5),.7);for(const d of [-1,1])stroke(g,s,6*k,x+d*18*k,y-500*k,x+d*40*k,y-490*k,x+d*60*k,y-502*k);stroke(g,s,5*k,x-20*k,y-452*k,x,y-446*k,x+20*k,y-452*k);for(let i=0;i<6;i++)stroke(g,alpha(s.slice(0,7),.4),7*k,x-(60+i*22)*k,y-(400-i*6)*k,x+(10-i*16)*k,y-(250-i*26)*k,x+(170-i*14)*k,y-(190-i*12)*k)
  stroke(g,s,9*k,x-150*k,y-130*k,x,y-60*k,x+150*k,y-130*k);curve(g,mix(c,light,.2),x-70*k,y-120*k,x,y-176*k,x+70*k,y-120*k,x,y-84*k,x-70*k,y-120*k)
 }
 const grand={
  hill(g,p,r){const c=mix(p.tone[1],p.body,.25);g.fillStyle=c;g.beginPath();g.moveTo(120,840);g.bezierCurveTo(420,640,560,520,760,520);g.bezierCurveTo(960,520,1120,660,1380,840);g.fill();oldTree(g,760,540,520,c,p.light,p.stars?['#22345a','#3a527e','#6a86b4','#a8c0e4']:['#7a2a20','#b84a26','#e8842e','#ffc864'],r,{n:420,size:8,spread:1.25});for(let i=0;i<4;i++)torii(g,560-i*62,590+i*44,70+i*16,mix('#b8352a',p.mist,.15),p.light)},
  town(g,p,r){pagoda(g,750,640,470,7,mix(p.tone[2],p.body,.15),p.light,'#ffd08a',r)},
  dojo(g,p,r){const c=mix(p.tone[2],p.body,.4);for(const [y,w,h] of [[640,900,190],[450,640,150]]){g.fillStyle=fall(g,y-h,y,c,mix(c,'#ff7a1e',.35));g.fillRect(750-w*.36,y-h,w*.72,h);for(let i=0;i<9;i++){g.fillStyle=i%3?'#ffb24a':'#ff7a24';g.fillRect(750-w*.33+i*w*.075,y-h+44,w*.05,h-60)}eaves(g,750,y-h+20,w,120,c,'#ff9a4a')}for(let i=0;i<9;i++)blaze(g,360+i*98,[420,330,250,300,230,300,260,340,420][i],190+hash(i)*110,r,.9);for(let i=0;i<20;i++)soft(g,300+r()*900,40+r()*230,160,90,i%3?'#1c080e':'#5a1a14',.35)},
  roofs(g,p,r){pagoda(g,750,700,420,8,mix(p.tone[2],p.body,.2),p.light,'#ffcf8a',r);for(const d of [-1,1]){soft(g,750+d*300,330,90,260,d>0?'#ff4f8a':'#38e0f0',.35);g.fillStyle=mix(p.body,p.tone[3],.4);g.fillRect(750+d*300-30,150,60,360);g.strokeStyle=d>0?'#ff8ab4':'#9cf4ff';g.lineWidth=5;g.strokeRect(750+d*300-24,156,48,348);for(let i=0;i<5;i++)stroke(g,g.strokeStyle,6,750+d*300-10,196+i*62,750+d*300+10,196+i*62,750+d*300,222+i*62)}g.globalAlpha=1},
  pit(g,p){oni(g,750,230,.95,mix(p.tone[1],'#7a1f1a',.5),p.light,'#ff8a2e')},
  train(g,p){const c=mix(p.tone[2],p.body,.2);g.fillStyle=fall(g,300,760,mix(c,p.light,.2),c);g.fillRect(0,330,1500,40);for(let i=0;i<9;i++){const x=i*180;g.beginPath();g.moveTo(x-90,370);g.lineTo(x-90,840);g.lineTo(x-58,840);g.lineTo(x-58,470);g.quadraticCurveTo(x,350,x+58,470);g.lineTo(x+58,840);g.lineTo(x+90,840);g.lineTo(x+90,370);g.fill()}stroke(g,alpha(p.light,.7),3,0,331,1500,331)},
  forge(g,p,r){const c=mix(p.tone[1],'#5a1a12',.3);oni(g,750,300,1.35,c,p.light,'#ff7a1e');for(const d of [-1,1]){g.fillStyle=fall(g,0,840,p.tone[2],c);g.beginPath();g.moveTo(750+d*230,840);g.bezierCurveTo(750+d*250,560,750+d*300,470,750+d*480,440);g.lineTo(750+d*640,840);g.fill()}for(const d of [-14,8]){g.fillStyle=fall(g,470,840,'#fff0b0','#ff8a24');g.fillRect(750+d,480,10,360)}soft(g,750,760,420,150,'#ff7a1e',.7)},
  snow(g,p,r){const c=mix(p.tone[3],p.body,.15);g.fillStyle=fall(g,250,800,mix(c,p.snow,.45),c,mix(c,p.mist,.2));g.beginPath();g.moveTo(340,840);g.lineTo(430,560);g.lineTo(470,500);g.lineTo(540,300);g.lineTo(980,290);g.lineTo(1040,480);g.lineTo(1100,560);g.lineTo(1190,840);g.fill();for(let i=0;i<150;i++){const x=380+r()*760,y=310+r()*430;g.globalAlpha=.25;stroke(g,r()>.45?p.snow:p.tone[3],2+r()*5,x,y,x+(r()-.5)*30,y+30+r()*70)}g.globalAlpha=1;for(const [x,w] of [[750,30],[790,14],[715,12]]){g.fillStyle=fall(g,300,760,'#ffffff',alpha('#ffffff',.25));g.fillRect(x,300,w,480)}pagoda(g,650,310,230,4,mix(p.tone[3],'#5a2030',.35),p.snow,'#ffd08a',r);pagoda(g,890,304,150,3,mix(p.tone[3],'#5a2030',.35),p.snow,'#ffd08a',r);for(let i=0;i<30;i++)conifer(g,400+r()*720,560+r()*130,60+r()*50,[p.tone[3],p.tone[2],p.light],r,p.snow)},
  fort(g,p,r){const c=mix(p.tone[2],p.body,.35);poly(g,c,260,840,420,520,1080,520,1240,840);for(let i=0;i<120;i++){g.globalAlpha=.2;const x=330+r()*840,y=530+r()*260;stroke(g,r()>.5?p.light:p.dark,2,x,y,x+36,y)}g.globalAlpha=1;pagoda(g,750,530,600,6,c,p.light,'#ff9a5a',r);for(const d of [-1,1])pagoda(g,750+d*430,600,260,4,c,p.light,'#ff9a5a',r)},
  peak(g,p,r){const c=mix(p.tone[2],p.body,.15);g.strokeStyle=c;g.lineWidth=46;g.beginPath();g.arc(750,330,270,.5,5.4);g.stroke();g.strokeStyle=alpha(p.light,.7);g.lineWidth=4;g.beginPath();g.arc(750,330,292,2.6,5.4);g.stroke();for(let i=0;i<40;i++){const a=.5+r()*4.9;g.globalAlpha=.5;stroke(g,p.dark,2,750+cos(a)*250,330+sin(a)*250,750+cos(a+.03)*290,330+sin(a+.03)*290)}g.globalAlpha=1;for(let i=0;i<11;i++)rock(g,980+i*34+r()*20,570+sin(i)*50-i*22,26-i,18-i*.6,c,p.light,r);for(let i=0;i<9;i++)cloud(g,250+i*130,640+r()*40,360,110,mix(p.mist,'#ffffff',.6),p.tone[1],r)},
  grove(g,p){monk(g,750,720,1.06,mix(p.tone[3],p.body,.2),p.light)},
  harbor(g,p,r){torii(g,750,500,440,mix('#a8302a',p.body,.18),p.light);for(const d of [-1,1])rock(g,750+d*150,506,70,20,p.tone[2],p.light,r);for(let i=0;i<120;i++){const y=506+i*2,w=sin(i*.8)*10;g.globalAlpha=.4*(1-i/120);g.fillStyle='#8a2c28';for(const d of [-1,1])g.fillRect(750+d*150-20+w,y,44,2)}g.globalAlpha=1}
 }

 grand.dusk=grand.hill
 let now=null,W=0,H=0,t=0,calm=false,full=0,lean=0,fixed=false,last=0,slow=0
 // A device that cannot keep up loses light shafts and half of the weather, never the game.
 function pace(){const v=performance.now(),d=v-last;last=v;if(fixed||lean||d>200)return;slow=max(0,slow+(d>25?1:-1.5));if(slow>90)lean=1}
 const palette=(sky,night)=>{const n=night&&looks[sky+'Night']?sky+'Night':sky;return {...looks[n],name:n}}
 function open(sky,night,w,h,dpr){
  const key=[sky,night,w,h,dpr].join();if(now?.key===key)return now
  if(now)for(const c of [now.air,now.floor,now.front,now.post,now.rays,now.frame,...now.layers.map(l=>l.c),...now.props.map(q=>q.c),...(now.grand?[now.grand]:[]),...(now.fire||[])])c.width=c.height=0 // phones keep canvas memory until told
  const p=palette(sky,night),k=min(1.5,h*dpr/720),z={key,p,sky,k}
  const make=(cw,ch,s,f)=>{const c=sheet(cw*s,ch*s),g=c.getContext('2d');g.scale(s,s);f(g);return c}
  const u=min(1.25,dpr);z.air=make(w,h,u,g=>paintSky(g,w,h,p,dice(77)))
  const all=scenes[sky],n=all.length
  z.layers=all.map((l,i)=>({...l,c:make(l.w,840,max(.34,k*[.82,.66,.46,.34][n-1-i]),g=>{l.f(g,l.w,dice(100+i*31),p);glaze(g,l.w,p,n-1-i,dice(i+61))})}))
  z.grand=grand[sky]&&make(1500,840,max(.4,k*.5),g=>{grand[sky](g,p,dice(12));veil(g,1500,p,({forge:.2,pit:.2,grove:.16})[sky]??.34)})
  z.floor=make(GW,LIFT+300,max(1,min(2,k*1.2)),g=>paintGround(g,p,dice(5)))
  z.props=kits[sky](p).map((q,i)=>({...q,c:make(q.w,q.h,max(.8,min(1.8,k*1.15)),g=>{q.f(g,dice(300+i*17),p);lamplight(g,q.w,q.h,p)})}))
  if(sky==='dojo'||sky==='fort')z.fire=[0,1,2,3,4].map(i=>make(260,260,1,g=>blaze(g,130,250,175,dice(i+400),1,0)))
  z.front=make(2400,760,.16,g=>paintFront(g,2400,dice(9),p))
  z.post=make(330,900,.16,g=>paintPost(g,p))
  z.rays=make(w,h,.25,g=>paintRays(g,w,h,p,dice(21)))
  z.frame=make(w,h,.2,g=>{const q=g.createRadialGradient(w*.5,h*.46,min(w,h)*.42,w*.5,h*.5,hypot(w,h)*.6);q.addColorStop(0,alpha(p.dark,0));q.addColorStop(1,alpha(p.dark,.62));g.fillStyle=q;g.fillRect(0,0,w,h)})
  return now=z
 }
 function slide(g,c,w,h,d,cam,speed=0){
  const u=H/720,tw=w*u,x0=-(((cam.x*d+(calm?0:t*speed))*u)%tw+tw)%tw,y=H-720*u-(cam.y-355)*d*u*.7
  for(let x=x0;x<W;x+=tw)g.drawImage(c,floor(x),y,ceil(tw)+1,h*u)
 }
 function backdrop(g,w,h,cam,sky,night,ticks,dpr,quiet,tall,mid=640){
  // Held upright, a phone shows the picture above the thumbs; earth fills the rest.
  W=w;full=h;H=tall?floor(h*.57):h;t=ticks;calm=quiet;const z=open(sky,night,W,H,dpr),p=z.p;if(tall){g.fillStyle=p.soil[2];g.fillRect(0,0,w,h)}g.drawImage(z.air,0,0,W,H)
  if(p.aurora&&!calm&&!lean)aurora(g,p)
  const u=H/720,last=z.layers.length-1
  z.layers.forEach((l,i)=>{
   slide(g,l.c,l.w,840,l.d,cam,sky==='train'?[.12,.5,9][i]:0)
   if(z.grand&&i===(sky==='grove'?1:last?0:-1))giant(g,z,cam,mid,u)
   if(i<2)drift(g,p,i)
   // Light spills around whatever stands before the sun.
   if(i===last-1){g.save();g.globalCompositeOperation='lighter';soft(g,W*p.sun[0],H*p.sun[1]+90*u,430*u,330*u,p.sun[4],({snow:.1,harbor:.14,hill:.24,peak:.2})[p.name]??.34);g.restore()}
  })
  if(z.grand&&!last)giant(g,z,cam,mid,u)
  if(p.water)glitter(g,p)
  if(['hill','dusk','harbor','snow','town'].includes(p.name))birds(g,p)
 }
 const giant=(g,z,cam,mid,u)=>{const x=W/2+((mid-cam.x)*.04-750)*u+(z.sky==='train'||z.sky==='pit'||z.sky==='forge'?0:W*.1);g.drawImage(z.grand,x,H-720*u-(cam.y-355)*.03*u,1500*u,840*u)}
 function drift(g,p,i){if(calm||lean)return;const u=H/720;for(let j=0;j<4;j++){const x=((hash(j+i*9)*W*1.6+t*(.12+i*.1))%(W*1.8))-W*.4;soft(g,x,H*(.62+i*.07+hash(j+3)*.06),W*.34,42*u,p.mist,.2)}}
 function aurora(g,p){g.save();g.globalCompositeOperation='lighter';for(let j=0;j<3;j++)for(let i=0;i<34;i++){const k=i/33,x=k*W,y=H*(.2+j*.05+sin(k*5+t/190+j)*.05+sin(k*11-t/260)*.02),h=H*(.16+.07*sin(k*9+t/90+j*2));soft(g,x,y,W*.03,h,['#3affb0','#5ad0ff','#c07aff'][j],.075+.04*sin(k*14+t/60+j))}g.restore()}
 function glitter(g,p){g.fillStyle=p.sun[3];for(let i=0;i<40;i++){const y=.655+hash(i+4)*.2,k=sin((calm?0:t)/22+i*2.4);if(k<0)continue;g.globalAlpha=k*.55;const l=(8+hash(i)*26)*H/720;g.fillRect(W*p.sun[0]+(hash(i+9)-.5)*W*.34*(y-.5)*4-l/2,H*y,l,1.6*H/720)}g.globalAlpha=1}
 function birds(g,p){const u=H/720;g.strokeStyle=alpha(p.tone[3],.75);g.lineWidth=2*u;g.lineCap='round';for(let i=0;i<7;i++){const x=((calm?300:t*.55)+i*31+hash(i)*30)%(W+400)-200,y=H*.2+hash(i+2)*50*u+sin(t/80+i)*8*u,f=calm?0:sin(t/7+i*1.7)*5*u,w=8*u;g.beginPath();g.moveTo(x-w,y-f);g.quadraticCurveTo(x-w*.4,y-2*u,x,y);g.quadraticCurveTo(x+w*.4,y-2*u,x+w,y-f);g.stroke()}}

 // World units from here on: scenery beside the road, then the floors.
 function behind(g,l,r,floorAt,clear){
  const z=now;if(!z?.props.length)return
  if(z.sky==='dojo')for(let i=floor(l/230)-1;i*230<r;i++){const x=i*230+hash(i+5)*150,y=floorAt(x);if(y!==null&&x>-200)fire(g,x,y+4,.6+hash(i+9)*.75,i)}
  const step=every[z.sky];for(let i=floor(l/step)-2;i*step<r+200;i++){
   const q=z.props[floor(hash(i*3+1)*z.props.length)],x=i*step+hash(i+7)*step*.45,y=floorAt(x);if(y===null||x<-300)continue
   if(floorAt(x-q.w*.22)!==y||floorAt(x+q.w*.22)!==y||clear(x,q.w*.3))continue
   const flip=hash(i+11)>.5,sway=q.h>400&&!calm&&['hill','grove','snow'].includes(z.sky)?sin(t/70+i)*.006:0
   g.save();g.translate(x,y+4);if(flip)g.scale(-1,1);if(sway)g.transform(1,0,sway,1,0,0);g.drawImage(q.c,-q.w/2,-q.h,q.w,q.h);g.restore()
  }
 }
 // Living fire: a few painted moments melting into one another.
 function fire(g,x,y,k,n=0){
  const f=now.fire;if(!f)return
  const v=(calm?0:t/7)+hash(n)*5,i=floor(v),e=v-i,h=250*k*(1+(calm?0:.07*sin(t/6+n))),w=230*k
  soft(g,x,y-h*.3,w*.95,h*.7,'#ff6a1e',.42);g.globalAlpha=1;g.drawImage(f[i%5],x-w/2,y-h,w,h*1.04);g.globalAlpha=e;g.drawImage(f[(i+1)%5],x-w/2,y-h,w,h*1.04);g.globalAlpha=1
 }
 function strip(g,x,y,w,h){
  const c=now.floor,k=c.width/GW,total=LIFT+h;let a=x
  while(a<x+w-.5){const s=((a%GW)+GW)%GW,n=min(GW-s,x+w-a);g.drawImage(c,s*k,0,n*k,min(c.height,total*k),a,y-LIFT,n+.6,min(c.height/k,total));a+=n}
 }
 function solid(g,q,shake,cracked){
  // The roof of the evening house carries its own drawing.
  if(now.sky==='dusk'&&q.t===1)return true
  const p=now.p,{y,w,h,t:kind}=q,x=q.x+shake
  if(kind===0&&h>60){
   if(p.top==='wagon')return wagon(g,x,y,w,h,p)
   strip(g,x,y,w,300);g.fillStyle=mix(p.soil[2],p.dark,.95);g.fillRect(x,y+296,w,500)
   // Cliff faces fall into shadow, with a worn edge.
   for(const [e,d] of [[x,1],[x+w,-1]]){const v=g.createLinearGradient(e,0,e+d*46,0);v.addColorStop(0,alpha(p.dark,.85));v.addColorStop(1,alpha(p.dark,0));g.fillStyle=v;g.fillRect(d>0?e:e-46,y+5,46,500)
    if(p.top==='grass'||p.top==='moss'||p.top==='snow')for(let i=0;i<7;i++)stroke(g,p.turf[i%3],p.top==='snow'?9-i*.7:2.4,e+d*(6+i*7),y+4,e+d*(2+i*6),y+12+hash(i)*12,e+d*(i*5-2),y+22+hash(i+x)*(p.top==='snow'?8:26))}
   return true
  }
  if(kind===1)return ledge(g,x,y,w,p)
  if(kind===0&&h<=60){slab(g,x,y,w,h,p);return true}
  if(kind===2){crate(g,x,y,w,h,p,cracked);return true}
  if(kind===4){g.fillStyle=fall(g,y,y+h,'#f4fdff','#a9def0','#4f8ab0');g.fillRect(x,y,w,h);for(let i=0;i<w/34;i++){g.globalAlpha=.5;stroke(g,'#ffffff',1.6,x+i*34+6,y+7,x+i*34+20,y+h*.8);g.globalAlpha=1}for(let i=0;i<w/26;i++)poly(g,'#bfe6f4',x+i*26,y+h-2,x+i*26+20,y+h-2,x+i*26+10,y+h+10+hash(i+x)*30);g.fillStyle='#ffffff';g.fillRect(x,y,w,4);return true}
  if(kind===5){g.fillStyle=fall(g,y,y+h,mix('#7a563e',p.light,.25),'#4a3226');g.beginPath();g.roundRect?g.roundRect(x+1,y,w-2,h*.62,4):g.rect(x+1,y,w-2,h*.62);g.fill();for(let i=0;i<4;i++)stroke(g,'#2c1c18',1.4,x+w*i/4+3,y+3,x+w*i/4+2,y+h*.58);stroke(g,'#c9ab7c',3.4,x,y+3,x+w/2,y+5,x+w,y+3);if(p.snow){g.fillStyle=p.snow;for(let i=0;i<4;i++){g.beginPath();g.ellipse(x+14+i*27,y+1,13,4,0,PI,0);g.fill()}}if(cracked)stroke(g,'#1a0f0d',3,x+w*.4,y,x+w*.6,y+h*.6);for(const e of [x+3,x+w-3])stroke(g,'#c9ab7c',2.4,e,y+2,e,y-34);stroke(g,'#c9ab7c',2.4,x,y-32,x+w/2,y-24,x+w,y-32);return true}
  return false
 }
 function slab(g,x,y,w,h,p){g.fillStyle=fall(g,y,y+h,mix(p.soil[0],p.light,.3),p.soil[1],p.soil[2]);g.beginPath();g.roundRect?g.roundRect(x,y,w,h,5):g.rect(x,y,w,h);g.fill();stroke(g,alpha(p.light,.8),2.6,x+4,y+2,x+w-4,y+2);for(let i=1;i<w/44;i++)stroke(g,alpha(p.dark,.5),2,x+i*44,y+4,x+i*44,y+h-2)}
 // Thin floors belong to their place: a clod of earth with roots, a tiled awning, an iron grate, a pier.
 function ledge(g,x,y,w,p){
  const nat=['grass','moss','snow'].includes(p.top),r=n=>hash(n+x*.37),deep=mix(p.soil[1],p.dark,.5)
  if(nat||p.top==='ash'||p.top==='stone'&&now.sky!=='town'){
   // Broken earth, thickest in the middle.
   const n=11,under=[];for(let i=0;i<=n;i++){const k=i/n;under.push([x+w-w*k,y+9+sin(k*PI)**.7*(26+w*.09)*(.65+r(i)*.6)])}
   const shape=()=>{g.beginPath();g.moveTo(x-5,y+4);g.quadraticCurveTo(x-2,y-1,x+9,y);g.lineTo(x+w-9,y);g.quadraticCurveTo(x+w+2,y-1,x+w+5,y+4);for(const q of under)g.lineTo(...q);g.closePath()}
   shape();g.fillStyle=fall(g,y,y+50,mix(p.soil[0],p.light,.2),deep,p.dark);g.fill();g.save();g.clip();for(let i=0;i<9;i++){g.globalAlpha=.3;stroke(g,i%2?p.light:p.dark,1.6,x+w*r(i),y+6+r(i+3)*20,x+w*r(i)+10+r(i+5)*22,y+9+r(i+7)*24)}g.restore();g.globalAlpha=1
   if(nat&&p.top!=='snow')for(let i=0;i<w/19;i++){const a=x+6+i*19+r(i)*9,l=22+r(i+9)*58,s=calm?0:sin(t/46+i)*5;stroke(g,i%3?deep:p.turf[3]||p.turf[0],1.3+r(i+2)*1.6,a,y+16,a+5+s*.4,y+16+l*.5,a+s,y+16+l)}
   if(p.top==='snow')for(let i=0;i<w/24;i++){const a=x+10+i*24;poly(g,alpha('#e8f6ff',.85),a-4,y+16+r(i)*10,a+4,y+16+r(i)*10,a,y+34+r(i+4)*34)}
  }else if(now.sky==='town'||now.sky==='roofs'||now.sky==='pit'){
   // A narrow roof on carved brackets.
   for(const e of [x+26,x+w-26])poly(g,mix(p.body,p.tone[3],.3),e-5,y+16,e+5,y+16,e+5,y+58,e-5,y+66);stroke(g,p.body,4,x+26,y+44,x+52,y+18);stroke(g,p.body,4,x+w-26,y+44,x+w-52,y+18)
   g.beginPath();g.moveTo(x+6,y);g.lineTo(x+w-6,y);g.quadraticCurveTo(x+w+2,y+12,x+w+15,y+14);g.quadraticCurveTo(x+w,y+24,x+w-16,y+22);g.lineTo(x+16,y+22);g.quadraticCurveTo(x,y+24,x-15,y+14);g.quadraticCurveTo(x-2,y+12,x+6,y);g.closePath();g.fillStyle=fall(g,y,y+24,mix(p.tone[3],p.light,.42),mix(p.tone[3],p.body,.3),p.body);g.fill()
   for(let i=1;i<w/13;i++)stroke(g,alpha(p.dark,.5),1.4,x+i*13,y+2,x+i*13+(i*13-w/2)*.06,y+21);stroke(g,p.dark,2,x+16,y+22,x+w-16,y+22)
  }else{
   const iron=now.sky==='forge',c=iron?mix(p.soil[1],p.light,.08):mix(p.soil[0],p.light,.08)
   if(iron)for(const e of [x+14,x+w-14])for(let i=0;i<15;i++){g.globalAlpha=max(0,.75-i*.05);g.strokeStyle=p.body;g.lineWidth=3;g.strokeRect(e-3+(i%2),y-14-i*14,6,10)}
   else for(const e of [x+18,x+w-18]){stroke(g,p.body,9,e,y+8,e,y+(now.sky==='train'?160:200));stroke(g,p.body,4,e,y+60,e+(e<x+w/2?34:-34),y+14)}
   g.globalAlpha=1;g.fillStyle=fall(g,y,y+17,mix(c,p.light,.3),c,p.body);g.fillRect(x,y,w,15);for(let i=0;i<w/24;i++)iron?poly(g,p.body,x+4+i*24,y+15,x+24+i*24,y+15,x+14+i*24,y+27):stroke(g,alpha(p.dark,.7),2,x+i*24,y+1,x+i*24,y+15);if(iron)stroke(g,p.body,3,x,y+28,x+w,y+28)
  }
  // The lit upper edge says: you can stand here.
  if(p.top==='snow'){g.fillStyle=p.snow;g.beginPath();g.moveTo(x-6,y+6);for(let i=0;i<=w;i+=8)g.lineTo(x+i,y-4+sin(i/17+x)*2-sin(i/w*PI)*3);g.lineTo(x+w+6,y+6);for(let i=w;i>=0;i-=8)g.lineTo(x+i,y+7+sin(i/11+x)*4);g.fill()}
  else if(nat){for(let i=0;i<w/4;i++){const a=x+i*4+r(i)*4,s=calm?0:sin(t/38+a*.02)*2.4;stroke(g,p.turf[floor(r(i*3)*3)],1.9,a,y+5,a+s*.3,y-4,a+(r(i+1)-.4)*8+s,y-6-r(i+2)*12)}}
  else stroke(g,alpha(p.light,.9),2.4,x+5,y+1,x+w-5,y+1)
  return true
 }
 function crate(g,x,y,w,h,p,cracked){
  g.fillStyle=fall(g,y,y+h,mix('#a8743f',p.light,.22),mix('#6a4327',p.body,.25));g.fillRect(x,y,w,h);for(let i=1;i<4;i++)stroke(g,alpha('#2c1810',.6),1.6,x+2,y+i*h/4,x+w-2,y+i*h/4);for(let i=0;i<7;i++){g.globalAlpha=.25;stroke(g,'#2c1810',1,x+4+hash(i+x)*w*.5,y+4+hash(i+3)*h*.9,x+w*.5+hash(i+5)*w*.4,y+4+hash(i+3)*h*.9)}g.globalAlpha=1
  const d=mix('#7a4e2b',p.body,.2);for(const [a,b,c,e] of [[4,0,4,h],[w-4,0,w-4,h],[0,4,w,4],[0,h-4,w,h-4]])stroke(g,d,8,x+a,y+b,x+c,y+e);stroke(g,d,7,x+7,y+h-7,x+w-7,y+7);stroke(g,alpha(p.light,.7),1.8,x,y+1,x+w,y+1);for(const a of [5,w-5])for(const b of [5,h-5]){g.fillStyle='#2c1810';g.beginPath();g.arc(x+a,y+b,1.8,0,TAU);g.fill()}
  if(cracked)stroke(g,'#150a08',3,x+w*.3,y,x+w*.55,y+h*.5,x+w*.35,y+h)
 }
 function wagon(g,x,y,w,h,p){
  const b=y+h+26;g.fillStyle=alpha('#03060f',.55);g.fillRect(x-60,b+22,w+160,400)
  g.fillStyle=fall(g,y,y+h+22,'#5a2630','#3a1822','#1a0c14');g.beginPath();g.roundRect?g.roundRect(x+4,y,w-8,h+22,[14,14,4,4]):g.rect(x+4,y,w-8,h+22);g.fill();g.fillStyle=fall(g,y,y+15,mix('#6a7288',p.light,.4),'#2c3244');g.beginPath();g.roundRect?g.roundRect(x,y,w,15,7):g.rect(x,y,w,15);g.fill();stroke(g,alpha(p.light,.9),2.4,x+8,y+1.5,x+w-8,y+1.5);stroke(g,'#c99a4a',2.6,x+10,y+h+8,x+w-10,y+h+8);stroke(g,'#c99a4a',1.6,x+10,y+22,x+w-10,y+22)
  for(let i=0;i<floor((w-60)/84);i++){const a=x+38+i*84;soft(g,a+24,y+46,58,42,'#ffc06a',.55);g.fillStyle=fall(g,y+28,y+62,'#ffe9b0','#ffb450');g.beginPath();g.roundRect?g.roundRect(a,y+28,48,34,6):g.rect(a,y+28,48,34);g.fill();stroke(g,'#2a1018',2.6,a+24,y+28,a+24,y+62);if(hash(i+x)>.62){g.fillStyle='#4a2420';g.beginPath();g.arc(a+13,y+46,6,0,TAU);g.fill();g.fillRect(a+4,y+52,18,10)}}
  for(let i=0;i<w/190;i++)for(const d of [30,78]){const a=x+i*190+d;if(a>x+w-20)continue;g.fillStyle='#0a0d18';g.beginPath();g.arc(a,b+6,17,0,TAU);g.fill();g.strokeStyle='#4a5168';g.lineWidth=3;g.beginPath();g.arc(a,b+6,14,0,TAU);g.stroke();for(let j=0;j<3;j++){const q=(calm?0:t*.35)+j*PI/3;stroke(g,'#4a5168',2,a-cos(q)*13,b+6-sin(q)*13,a+cos(q)*13,b+6+sin(q)*13)}}
  stroke(g,'#6a7288',4,x-60,b+24,x+w+60,b+24);return true
 }

 // ---- After the fighters: air, light, lens
 let clear=1
 function front(g,cam,low){
  const z=now;if(!z)return;const p=z.p,u=H/720
  pace();if(!lean){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=calm?.5:.5+.16*sin(t/110);g.drawImage(z.rays,calm?0:sin(t/240)*W*.012,0,W,H);g.restore()}
  if(!calm)airs[p.air]?.(g,p,cam,u)
  g.save();g.globalAlpha=low?.4:.96;const tw=2400*u,x0=-((cam.x*1.5*u)%tw+tw)%tw,y=H-720*u+(low?70:22)*u+(355-cam.y)*.25*u;for(let x=x0;x<W;x+=tw)g.drawImage(z.front,x,y,tw+1,760*u)
  clear+=((low||W<=H?0:1)-clear)*(calm?1:.08);if(clear>.02){const step=1700*u,s0=-((cam.x*1.7*u)%step+step)%step;for(let x=s0;x<W+step;x+=step){const m=x+hash(4)*step*.3,d=abs(m-W/2)/W,k=min(1,max(0,(d-.24)/.14));if(k){g.globalAlpha=k*clear;g.drawImage(z.post,m-165*u*1.2,-60*u,330*u*1.2,900*u)}}}g.restore()
  if(full>H){g.fillStyle=fall(g,H*.8,H*1.04,alpha(p.dark,0),alpha(p.dark,.94));g.fillRect(0,H*.8,W,full)}
  g.drawImage(z.frame,0,0,W,full)
 }
 const wrap=(v,m)=>(v%m+m)%m
 const many=(n,f)=>{if(lean)n=ceil(n/2);for(let i=0;i<n;i++)f(i,hash(i+1),hash(i+31),hash(i+67))}
 const airs={
  leaves(g,p,cam,u){many(26,(i,a,b,c)=>{const s=.6+c*1.3,x=wrap(a*W*1.3-t*s*1.1-cam.x*s*.6*u,W*1.2)-W*.1,y=wrap(b*H+t*s*.75+sin(t/40+i)*20,H*1.1)-H*.05;g.globalAlpha=.9;g.save();g.translate(x,y);g.rotate(t*.02*s+i);g.scale(1,.3+.7*abs(sin(t*.03*s+i)));dab(g,0,0,(4+c*5)*u,(2.4+c*3)*u,0,['#c2401e','#f0953a','#ffcf5a'][i%3]);g.restore()});g.globalAlpha=1},
  petals(g,p,cam,u){many(34,(i,a,b,c)=>{const s=.6+c,x=wrap(a*W*1.3-t*s*1.3-cam.x*s*.5*u,W*1.2)-W*.1,y=wrap(b*H+t*s*.5+sin(t/50+i)*24,H);g.globalAlpha=.85;dab(g,x,y,(3+c*4)*u,(2+c*2)*u,t*.03+i,i%2?'#ffd0e0':'#ffffff')});g.globalAlpha=1},
  fireflies(g,p,cam,u){many(34,(i,a,b,c)=>{const x=wrap(a*W*1.2+sin(t/70+i*2)*50*u-cam.x*(.4+c*.7)*u,W*1.1)-W*.05,y=H*(.4+b*.45)+sin(t/45+i)*22*u,k=max(0,sin(t/34+i*2.3));soft(g,x,y,16*u,16*u,'#e8ff8a',k*.7);g.globalAlpha=k;g.fillStyle='#ffffe0';g.beginPath();g.arc(x,y,1.7*u,0,TAU);g.fill();g.globalAlpha=1})},
  spores(g,p,cam,u){many(44,(i,a,b,c)=>{const s=.4+c,x=wrap(a*W*1.2+sin(t/90+i)*36*u-cam.x*s*.7*u,W*1.1)-W*.05,y=wrap(b*H-t*s*.32,H),k=.45+.5*sin(t/40+i*1.7);soft(g,x,y,(5+c*12)*u,(5+c*12)*u,p.light,max(0,k)*.55)});many(12,(i,a,b,c)=>{const x=wrap(a*W*1.3-t*.8-cam.x*.8*u,W*1.2)-W*.1,y=wrap(b*H+t*(.5+c*.6),H);g.globalAlpha=.9;dab(g,x,y,7*u,2.2*u,t*.025+i,p.turf[i%3])});g.globalAlpha=1},
  embers(g,p,cam,u){many(18,(i,a,b,c)=>{const x=wrap(a*W*1.2+sin(t/60+i)*30-cam.x*(.4+c*.5)*u,W*1.1)-W*.05,y=wrap(b*H-t*(.3+c*.4),H);soft(g,x,y,(4+c*7)*u,(4+c*7)*u,'#ffc078',.4+.3*sin(t/20+i))})},
  sparks(g,p,cam,u){many(60,(i,a,b,c)=>{const s=1+c*2.4,x=wrap(a*W*1.2+sin(t/26+i)*26*u+t*s*.25-cam.x*(.5+c*.5)*u,W*1.1)-W*.05,y=H-wrap(b*H+t*s,H*1.05);soft(g,x,y,(3+c*7)*u,(3+c*7)*u,'#ff7a1e',.7);g.fillStyle='#ffe9a0';g.fillRect(x-u,y-u,2*u,2*u)});many(5,(i,a,b)=>soft(g,wrap(a*W*1.5+t*.5,W*1.6)-W*.3,H*(.05+b*.3),W*.26,H*.13,'#1a070c',.35))},
  ash(g,p,cam,u){many(46,(i,a,b,c)=>{const s=.5+c,x=wrap(a*W*1.2+t*s*.7-cam.x*s*.6*u,W*1.1)-W*.05,y=wrap(b*H+t*s*.6,H);g.globalAlpha=.5+c*.4;g.fillStyle=i%4?'#e8b8a8':'#ff8a5a';g.fillRect(x,y,(1.4+c*2.4)*u,(1.4+c*2.4)*u)});g.globalAlpha=1},
  dust(g,p,cam,u){many(36,(i,a,b,c)=>{const x=wrap(a*W*1.2+sin(t/120+i)*40*u-cam.x*(.3+c*.5)*u,W*1.1)-W*.05,y=wrap(b*H+sin(t/90+i*2)*24-t*.08,H);soft(g,x,y,(3+c*6)*u,(3+c*6)*u,p.light,.22+.2*sin(t/50+i))})},
  snow(g,p,cam,u){many(100,(i,a,b,c)=>{const s=.5+c*c*2,x=wrap(a*W*1.2-t*s*.9+sin(t/50+i)*20*u-cam.x*s*.5*u,W*1.1)-W*.05,y=wrap(b*H+t*s*1.05,H);if(i%9===0)soft(g,x,y,11*s*u,11*s*u,'#ffffff',.5);else{g.globalAlpha=.55+c*.45;g.fillStyle='#ffffff';g.beginPath();g.arc(x,y,(.8+s*1.1)*u,0,TAU);g.fill()}});g.globalAlpha=1},
  rain(g,p,cam,u){g.lineCap='round';for(const [n,l,w,a,s] of [[70,18,1,.32,15],[34,34,1.8,.42,22]]){g.strokeStyle=alpha(p.light,a);g.lineWidth=w*u;g.beginPath();many(n,(i,x,y)=>{const px=wrap(x*W*1.3-t*4-cam.x*.6*u,W*1.2)-W*.1,py=wrap(y*H+t*s*u,H*1.1)-H*.05;g.moveTo(px,py);g.lineTo(px-l*.24*u,py+l*u)});g.stroke()}if(t%470<7&&t%470%3<2){g.fillStyle='#dff0ff30';g.fillRect(0,0,W,H)}},
  streaks(g,p,cam,u){many(16,(i,a,b,c)=>{const x=W*1.2-wrap(a*W*1.5+t*(16+c*22)*u,W*1.6),y=H*b;g.globalAlpha=.14+c*.2;g.fillStyle='#e6f0ff';g.fillRect(x,y,(60+c*160)*u,1.4*u)});many(6,(i,a,b)=>soft(g,W*1.3-wrap(a*W*1.8+t*7*u,W*1.9),H*(.5+b*.12),W*.2,34*u,'#cfd8ea',.22));g.globalAlpha=1}
 }
 const flicker=x=>calm?.8:.72+.16*sin(t/5+x)+.12*sin(t/3.1+x*2)
 // Mist gathers behind everyone, so a body never melts into a dark wall.
 const stand=(g,x,y,h,own)=>{if(!now)return;soft(g,x,y-h*.52,h*1.05,h,now.p.mist,.46);if(own){g.save();g.globalCompositeOperation='lighter';soft(g,x,y-h*.5,h*2.6,h*2.2,now.p.light,.13);g.restore()}}
 return {backdrop,stand,fire,behind,solid,front,soft,mix,alpha,lampion,stoneLamp,torii,blaze,flicker,open,palette,look:()=>now?.p,rich:()=>{fixed=true;lean=0},calm:v=>{calm=v}}
})()
