// The painted world of the campaign. Every place is an illustration in depth: sky, ranges in mist, near scenery, ground, foreground, light.
// Layers are painted once when a place opens and then only slide, so a frame costs a handful of image copies.
// Presentation only: reads positions, never changes the state.
const World=(()=>{
 const {sin,cos,PI,min,max,abs,floor,ceil,round,hypot,atan2}=Math,TAU=PI*2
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
  space:{sky:['#02030f','#0c0b30','#2a1c5c','#6a3f8c'],sun:[.8,.2,22,'#fffaf0','#b9a4ff'],mist:'#5a4a94',light:'#d8ccff',tone:['#4c4684','#383268','#262150','#171336'],rim:'#cfc2ff',body:'#0a0820',soil:['#3a3560','#201c3e','#0b0a1c'],top:'stone',turf:['#58528a','#7a72b0','#37325e'],dark:'#060512',air:'dust',stars:1,aurora:1},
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
  // No ground here: islands torn out of the earth, small and slow far away, a garden with a lantern close by.
  space:[L(.02,1500,(g,w,r,p)=>{for(let i=0;i<46;i++){const k=i/46,x=k*w,y=330-sin(k*TAU)*70+(r()-.5)*70;around(g,w,x,40,q=>rock(q,0,y,4+r()*15,3+r()*8,mix(p.tone[0],p.mist,r()*.5),p.light,dice(i+2)))}},.9),
   L(.06,1700,(g,w,r,p)=>{for(const [k,y,s] of [[.12,300,.8],[.44,500,1],[.76,250,.65]])around(g,w,w*k,200,q=>island(q,0,y,150*s,mix(p.tone[1],p.mist,.2),p,dice(y),z=>pagoda(q,0,y+3,74*s,3,mix(p.tone[2],p.mist,.15),p.light,'#ffcf8a',z)))},.9),
   L(.14,2000,(g,w,r,p)=>{for(const [k,y,s] of [[.2,560,1],[.58,330,.6],[.86,610,1.1]])around(g,w,w*k,280,q=>island(q,0,y,220*s,p.tone[2],p,dice(y+7),z=>{if(s===1)torii(q,-20,y+2,100,'#b8405a',p.light);else oldTree(q,0,y+4,170*s,p.body,p.light,['#3a2a6a','#7a5ab8','#c89ae8','#f0c8ff'],z,{n:110,size:4})}))}),
   L(.3,2200,(g,w,r,p)=>{for(const [k,y,s] of [[.08,690,1],[.4,720,.7],[.7,660,.8]])around(g,w,w*k,300,q=>island(q,0,y,230*s,p.tone[3],p,dice(y+13),()=>{for(const d of [-.4,.3]){stroke(q,p.body,3,d*230*s,y+2,d*230*s,y-46);lampion(q,d*230*s,y-50,7,'#ffcf7a')}}))})],
  harbor:[L(.02,1500,(g,w,r,p)=>{range(g,w,r,{base:470,h:190,n:2,col:p.tone[0],mist:p.mist,light:p.light});mistBand(g,w,r,465,60,p.mist,.8);mirror(g,w,472,p)},.7),
   L(.07,1800,(g,w,r,p)=>{for(let i=0;i<5;i++){const x=(i+r()*.5)/5*w,k=.7+r()*.5,y=520+r()*30;around(g,w,x,280,q=>ship(q,0,y,190*k,mix(p.tone[1],p.mist,.25),p,dice(i+7)))}around(g,w,w*.72,160,q=>{rock(q,0,500,90,34,p.tone[1],p.light,dice(5));poly(q,mix(p.tone[1],'#ffffff',.25),-20,480,-12,290,12,290,20,480);for(let j=0;j<3;j++)poly(q,'#b2443a',-19+j*2.2,460-j*62,-17+j*2.2,432-j*62,17-j*2.2,432-j*62,19-j*2.2,460-j*62);soft(q,0,276,90,90,'#ffe6a0',.9);q.fillStyle='#fff6cc';q.fillRect(-11,266,22,24);poly(q,p.tone[2],-17,266,0,248,17,266)});mistBand(g,w,r,520,60,p.mist,.55)},.9),
   L(.2,2100,(g,w,r,p)=>{for(let i=0;i<4;i++){const x=(i+r()*.4)/4*w,y=640;around(g,w,x,460,q=>ship(q,0,y,330,p.tone[2],p,dice(i+17)))}mistBand(g,w,r,640,70,p.mist,.5)})]
 }
 // A clod of earth in the void: flat above, hanging roots of stone below, light along its edge.
 function island(g,x,y,w,col,p,r,on){
  const n=9,pts=[x-w*.5,y];for(let i=1;i<n;i++){const k=i/n;pts.push(x-w*.5+k*w,y+w*(.1+.42*sin(k*PI)*(.55+r()*.6)))}pts.push(x+w*.5,y)
  g.fillStyle=fall(g,y,y+w*.5,mix(col,p.light,.12),mix(col,p.dark,.55));g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()
  for(let i=0;i<10;i++){const a=x+(r()-.5)*w*.7,h=w*(.08+r()*.2);stroke(g,alpha(i%2?p.light:p.dark,.18),w*.012,a,y+w*.03,a+(r()-.5)*w*.06,y+h)}
  stroke(g,alpha(p.light,.75),max(1.5,w*.014),x-w*.49,y,x+w*.49,y);on(r)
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
  if(!['pit','forge','space'].includes(p.name)){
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
  peak:p=>[],space:p=>[],
  grove:p=>[S(260,900,(g,r,p)=>{for(const [x,w] of [[60,24],[130,30],[205,20]])bamboo(g,x,896,900,w,mix(p.tone[2],p.turf[0],.5),mix(p.turf[2],p.light,.4),[p.turf[0],p.turf[1],p.turf[2]],r)}),S(200,900,(g,r,p)=>{for(const [x,w] of [[60,20],[140,34]])bamboo(g,x,896,900,w,mix(p.tone[2],p.turf[3],.4),mix(p.turf[1],p.light,.4),[p.turf[0],p.turf[1],p.turf[2]],r)}),S(280,190,(g,r,p)=>{stoneLamp(g,80,186,150,mix(p.soil[0],'#7a8a80',.35),p.light,'#ffe79a');rock(g,190,188,66,46,mix(p.soil[0],'#5a6a60',.5),p.light,r);for(let i=0;i<50;i++)dab(g,130+r()*120,146+r()*30,7,2.6,r()*3,p.turf[floor(r()*4)])}),S(320,140,(g,r,p)=>{for(let k=0;k<5;k++)for(let j=0;j<12;j++){const a=-PI*(.1+j*.073),x=40+k*60;stroke(g,p.turf[(j+k)%4],2.6,x,138,x+cos(a)*30,138+sin(a)*60,x+cos(a)*72,138+sin(a)*44)}})],
  harbor:p=>[S(420,330,(g,r,p)=>{const y=326;for(let i=0;i<5;i++){const c=['#8a4436','#3f6a72','#a07a3c','#5a5468','#6a4a3a'][i],x=30+(i%3)*120+(i>2?50:0),v=y-(i>2?104:0);g.fillStyle=fall(g,v-100,v,mix(c,p.light,.2),mix(c,p.dark,.35));g.fillRect(x,v-100,114,100);for(let j=0;j<4;j++)stroke(g,alpha(p.dark,.5),2.5,x+4+j*35,v-98,x+4+j*35,v-2);stroke(g,alpha(p.light,.6),2.5,x+2,v-99,x+112,v-99);stroke(g,alpha(p.dark,.6),4,x+4,v-4,x+110,v-94)}}),S(460,560,(g,r,p)=>{stroke(g,p.body,16,150,556,150,60);stroke(g,p.body,10,60,150,150,62,440,100);stroke(g,p.body,5,150,62,250,170,150,200);stroke(g,mix(p.body,p.light,.2),3,400,95,400,300);for(let i=0;i<9;i++)stroke(g,p.body,4,150,90+i*52,126+(i%2)*48,116+i*52);g.fillStyle=mix(p.soil[0],p.light,.1);g.fillRect(360,300,80,58);stroke(g,p.body,3,360,300,440,358);lampion(g,96,196,13,'#ffcf7a')}),S(300,150,(g,r,p)=>{for(const [x,k] of [[60,1],[128,.86],[210,1.05]]){g.fillStyle=(()=>{const q=g.createLinearGradient(x-34*k,0,x+34*k,0);q.addColorStop(0,p.body);q.addColorStop(.6,'#8a5f3e');q.addColorStop(1,mix('#b98a5a',p.light,.3));return q})();g.beginPath();g.moveTo(x-23*k,146-80*k);g.quadraticCurveTo(x-39*k,146-40*k,x-23*k,146);g.lineTo(x+23*k,146);g.quadraticCurveTo(x+39*k,146-40*k,x+23*k,146-80*k);g.closePath();g.fill();for(const d of [-12,0,12])stroke(g,alpha(p.body,.4),1.3,x+d*k,146-79*k,x+d*1.35*k,146-40*k,x+d*k,146-1);for(const [d,w] of [[-70,26],[-52,30],[-28,30],[-10,26]])stroke(g,p.body,3.6*k,x-w*k,146+d*k,x+w*k,146+d*k);g.fillStyle=mix('#8a5f3e',p.body,.35);g.beginPath();g.ellipse(x,146-80*k,23*k,5*k,0,0,TAU);g.fill();stroke(g,alpha(p.light,.7),1.6,x-20*k,146-82.5*k,x+20*k,146-82.5*k)}for(let i=0;i<26;i++)stroke(g,alpha('#d8c49a',.6),1.4,236+r()*50,146-r()*10,250+r()*30,120+r()*20)})]
 }
 for(const q of [scenes,kits])q.dusk=q.hill
 const every={dusk:330,hill:330,town:400,dojo:430,roofs:470,forge:390,snow:300,fort:420,grove:230,harbor:470,space:9999}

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
  // A world with a ring, so near that its storms can be counted.
  space(g,p,r){
   const x=560,y=330,R=190,ring=(from,to)=>{for(const [k,a,c] of [[1.42,.5,'#b9a4ff'],[1.56,.8,'#ffd9b0'],[1.7,.45,'#e0a8d8'],[1.84,.28,'#b9a4ff']]){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=R*.1;g.beginPath();g.ellipse(x,y,R*k,R*k*.24,-.28,from,to);g.stroke()}g.globalAlpha=1}
   soft(g,x,y,R*2.1,R*2.1,p.sun[4],.35);ring(PI,TAU);const q=g.createRadialGradient(x+R*.5,y-R*.5,R*.1,x,y,R);q.addColorStop(0,'#ffe2c0');q.addColorStop(.45,'#d98aa0');q.addColorStop(1,'#4a2a68');g.save();g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,TAU);g.fill();g.clip()
   for(let i=0;i<70;i++){g.globalAlpha=.08+r()*.16;const d=(r()-.5)*2;dab(g,x+(r()-.5)*R,y+d*R,R*(.4+r()*.9),3+r()*9,-.28,r()>.5?'#fff0d8':'#6a3068')}
   g.globalAlpha=1;const s=g.createLinearGradient(x+R*.5,y-R*.5,x-R*.8,y+R*.8);s.addColorStop(.35,alpha(p.dark,0));s.addColorStop(1,alpha(p.dark,.85));g.fillStyle=s;g.fillRect(x-R,y-R,R*2,R*2);g.restore();ring(0,PI)
  },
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
 // A place nobody has painted looks like the first one.
 const place=sky=>Object.hasOwn(looks,sky)?sky:Object.hasOwn(looks,base(sky+''))?base(sky+''):'tail'
 const palette=(sky,night)=>{sky=place(sky);const n=night&&looks[sky+'Night']?sky+'Night':sky;return {...looks[n],name:n}}
 function open(sky,night,w,h,dpr){
  sky=place(sky);if(!scenes[sky]){sky=base(sky);night=true}
  const key=[sky,night,w,h,dpr].join();if(now?.key===key)return now
  if(now)for(const c of [now.air,now.floor,now.front,now.post,now.rays,now.frame,...(now.foam?[now.foam,now.pile,now.deck,...(now.rail?[now.rail]:[])]:[]),...now.layers.map(l=>l.c),...now.props.map(q=>q.c),...(now.grand?[now.grand]:[]),...(now.fire||[])])c.width=c.height=0 // phones keep canvas memory until told
  const p=palette(sky,night),k=min(1.5,h*dpr/720),z={key,p,sky,k}
  const make=(cw,ch,s,f)=>{const c=sheet(cw*s,ch*s),g=c.getContext('2d');g.scale(s,s);f(g);return c}
  const u=min(1.25,dpr);z.air=make(w,h,u,g=>(p.sea?paintQuilt:paintSky)(g,w,h,p,dice(77)))
  const all=scenes[sky],n=all.length
  z.layers=all.map((l,i)=>({...l,c:make(l.w,840,max(.34,k*(p.sea?[.62,.7,.8]:[.82,.66,.46,.34])[n-1-i]),g=>{l.f(g,l.w,dice(100+i*31),p);(p.sea?finish:glaze)(g,l.w,p,n-1-i,dice(i+61))})}))
  z.grand=grand[sky]&&(p.sea?make(GRAND,840,max(.5,k*.8),g=>{grand[sky](g,p,dice(12));finish(g,GRAND,p,1,dice(62));veil(g,GRAND,p,p.night?.1:.14)}):make(1500,840,max(.4,k*.5),g=>{grand[sky](g,p,dice(12));veil(g,1500,p,({forge:.2,pit:.2,grove:.16,space:.001})[sky]??.34)}))
  z.floor=make(GW,LIFT+300,max(1,min(2,k*1.2)),g=>p.sea?slabs[p.top](g,p,dice(5)):paintGround(g,p,dice(5)))
  z.props=kits[sky](p).map((q,i)=>({...q,c:make(q.w,q.h,max(.8,min(1.8,k*1.15)),g=>{q.f(g,dice(300+i*17),p);(p.sea?recess:lamplight)(g,q.w,q.h,p)})}))
  if(p.sea)build(z,make,p,k)
  if(sky==='dojo'||sky==='fort')z.fire=[0,1,2,3,4].map(i=>make(260,260,1,g=>blaze(g,130,250,175,dice(i+400),1,0)))
  z.front=make(2400,760,.16,g=>{if(!p.sea)paintFront(g,2400,dice(9),p)})
  z.post=make(330,900,.16,g=>{if(!p.sea)paintPost(g,p)})
  z.rays=make(w,h,.25,g=>(p.sea?lowRays:paintRays)(g,w,h,p,dice(21)))
  z.frame=make(w,h,.2,g=>{const q=g.createRadialGradient(w*.5,h*.46,min(w,h)*.42,w*.5,h*.5,hypot(w,h)*.6);q.addColorStop(0,alpha(p.dark,0));q.addColorStop(1,alpha(p.dark,.62));g.fillStyle=q;g.fillRect(0,0,w,h)})
  return now=z
 }
 function slide(g,c,w,h,d,cam,speed=0){
  const u=H/720,tw=w*u,x0=-(((cam.x*d+(calm?0:t*speed))*u)%tw+tw)%tw,y=H-720*u-(cam.y-355)*d*u*.7
  for(let x=x0;x<W;x+=tw)g.drawImage(c,floor(x),y,ceil(tw)+1,h*u)
 }
 function backdrop(g,w,h,cam,sky,night,ticks,dpr,quiet,tall,mid=640){
  sky=place(sky)
  // Held upright, a phone shows the picture above the thumbs; earth fills the rest.
  W=w;full=h;H=tall?floor(h*(looks[sky].sea?.62:.57)):h;t=ticks;calm=quiet;const z=open(sky,night,W,H,dpr),p=z.p;if(p.sea){eye={x:cam.x,y:cam.y,z:cam.z||1};return bridgeDrop(g,z,cam,tall,h,mid)}
  if(tall){g.fillStyle=p.soil[2];g.fillRect(0,0,w,h)}g.drawImage(z.air,0,0,W,H)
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
 const giant=(g,z,cam,mid,u)=>{const x=W/2+((mid-cam.x)*.04-750)*u+(z.sky==='train'||z.sky==='pit'||z.sky==='forge'?0:W*.1);if(z.p.sea)g.drawImage(z.grand,W/2+((mid-cam.x)*.04-GRAND/2)*u,H-720*u-(cam.y-355)*.03*u,GRAND*u,840*u);else g.drawImage(z.grand,x,H-720*u-(cam.y-355)*.03*u,1500*u,840*u)}
 function drift(g,p,i){if(calm||lean)return;const u=H/720;for(let j=0;j<4;j++){const x=((hash(j+i*9)*W*1.6+t*(.12+i*.1))%(W*1.8))-W*.4;soft(g,x,H*(.62+i*.07+hash(j+3)*.06),W*.34,42*u,p.mist,.2)}}
 function aurora(g,p){g.save();g.globalCompositeOperation='lighter';for(let j=0;j<3;j++)for(let i=0;i<34;i++){const k=i/33,x=k*W,y=H*(.2+j*.05+sin(k*5+t/190+j)*.05+sin(k*11-t/260)*.02),h=H*(.16+.07*sin(k*9+t/90+j*2));soft(g,x,y,W*.03,h,['#3affb0','#5ad0ff','#c07aff'][j],.075+.04*sin(k*14+t/60+j))}g.restore()}
 function glitter(g,p){g.fillStyle=p.sun[3];for(let i=0;i<40;i++){const y=.655+hash(i+4)*.2,k=sin((calm?0:t)/22+i*2.4);if(k<0)continue;g.globalAlpha=k*.55;const l=(8+hash(i)*26)*H/720;g.fillRect(W*p.sun[0]+(hash(i+9)-.5)*W*.34*(y-.5)*4-l/2,H*y,l,1.6*H/720)}g.globalAlpha=1}
 function birds(g,p){const u=H/720;g.strokeStyle=alpha(p.tone[3],.75);g.lineWidth=2*u;g.lineCap='round';for(let i=0;i<7;i++){const x=((calm?300:t*.55)+i*31+hash(i)*30)%(W+400)-200,y=H*.2+hash(i+2)*50*u+sin(t/80+i)*8*u,f=calm?0:sin(t/7+i*1.7)*5*u,w=8*u;g.beginPath();g.moveTo(x-w,y-f);g.quadraticCurveTo(x-w*.4,y-2*u,x,y);g.quadraticCurveTo(x+w*.4,y-2*u,x+w,y-f);g.stroke()}}

 // World units from here on: scenery beside the road, then the floors.
 function behind(g,l,r,floorAt,clear){
  const z=now;if(z?.p.sea)alongside(g,z,l,r,floorAt);if(!z?.props.length)return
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
 function strip(g,x,y,w,h,c=now.floor){
  const k=c.width/GW,total=LIFT+h;let a=x
  while(a<x+w-.5){const s=((a%GW)+GW)%GW,n=min(GW-s,x+w-a);g.drawImage(c,s*k,0,n*k,min(c.height,total*k),a,y-LIFT,n+.6,min(c.height/k,total));a+=n}
 }
 function solid(g,q,shake,cracked){
  // The roof of the evening house carries its own drawing.
  if(now.sky==='dusk'&&q.t===1)return true
  if(now.p.sea){const v=planks(g,q,shake,cracked);if(v!==null)return v}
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
  if(p.sea)surf(g,z,cam)
  if(!calm)airs[p.air]?.(g,p,cam,u)
  g.save();g.globalAlpha=low?.4:.96;const tw=2400*u,x0=-((cam.x*1.5*u)%tw+tw)%tw,y=H-720*u+(low?70:22)*u+(355-cam.y)*.25*u;if(!p.sea)for(let x=x0;x<W;x+=tw)g.drawImage(z.front,x,y,tw+1,760*u)
  clear+=((low||W<=H||p.sea?0:1)-clear)*(calm?1:.08);if(clear>.02){const step=1700*u,s0=-((cam.x*1.7*u)%step+step)%step;for(let x=s0;x<W+step;x+=step){const m=x+hash(4)*step*.3,d=abs(m-W/2)/W,k=min(1,max(0,(d-.24)/.14));if(k){g.globalAlpha=k*clear;g.drawImage(z.post,m-165*u*1.2,-60*u,330*u*1.2,900*u)}}}g.restore()
  if(full>H&&p.sea){g.fillStyle=fall(g,H*1.04,full,alpha(p.dark,0),alpha(p.dark,.5),alpha(p.dark,.66));g.fillRect(0,H*1.04,W,full)}
  else if(full>H){g.fillStyle=fall(g,H*.8,H*1.04,alpha(p.dark,0),alpha(p.dark,.94));g.fillRect(0,H*.8,W,full)}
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
 // ==== The bridge: one endless timber road over a loud white sea, under a quilted sky that never opens.
 // Everything below serves only the looks that carry `sea`. The older places above never reach it.
 const HOR=452,GRAND=2200
 const deckLook=(o,extra)=>({top:'deck',turf:[o.wood[1],o.wood[0],o.wood[2]],soil:[o.wood[1],o.wood[2],o.sea[2]],snow:undefined,...o,...extra})
 Object.assign(looks,{
  tail:deckLook({sky:['#5d7392','#8b9fb6','#c6cbd0','#f7dfb2'],sun:[.17,.6,30,'#fff3d2','#ffe2a8'],mist:'#cdd5da',light:'#ffeccb',tone:['#a4b3c1','#7c90a4','#546a82','#33465c'],rim:'#ffeccb',body:'#1c2432',sea:['#d3dce0','#94adbc','#54748a','#f8f8f2'],wood:['#c0ab90','#84715f','#3c3a44'],cloth:['#b8402f','#d8d2c0','#6f8494'],lamp:'#ffb35a',dark:'#1d2836',air:'spray'}),
  tailNight:deckLook({sky:['#0b1424','#192a40','#2f465c','#62797f'],sun:[.17,.6,30,'#a8bcb8','#7fa0a4'],mist:'#46606f',light:'#b6cfd4',tone:['#3f5868','#2e4456','#1f3142','#131f2e'],rim:'#c4dade',body:'#0a111c',sea:['#6d8890','#3a5666','#172a3a','#c6d6d8'],wood:['#70706c','#46474c','#171c28'],cloth:['#8f3028','#7f8a90','#33485a'],lamp:'#ff9a4a',dark:'#080e18',air:'spray',night:1}),
  wagons:deckLook({sky:['#86b8c0','#b9d8d4','#e9efdf','#fffbe6'],sun:[.62,.58,46,'#fffdf0','#fff0c0'],mist:'#e6f0e4',light:'#fff8dc',tone:['#a9cbc6','#7eaeac','#4f8488','#2d5a62'],rim:'#fffbe8',body:'#1c2a30',sea:['#d8ece0','#84c2b8','#3b8c90','#ffffff'],wood:['#e4b46c','#b07c42','#553a2c'],cloth:['#e2a233','#c8572f','#f6eed8','#3f7f88'],lamp:'#ffcf6a',dark:'#1d3238',air:'wind'}),
  wagonsNight:deckLook({sky:['#0a1f2a','#17404a','#3a6c6a','#a08e68'],sun:[.62,.6,34,'#f0cc94','#c89a66'],mist:'#4a7674',light:'#cfe0c8',tone:['#4b7876','#33595e','#204047','#122a31'],rim:'#dcecd4',body:'#08161c',sea:['#8aa898','#3f6a6c','#16363f','#d6e4d6'],wood:['#86704e','#50483a','#17201f'],cloth:['#a87a34','#8c442e','#a8aa98','#2c5c66'],lamp:'#ffc060',dark:'#07151b',air:'wind',night:1}),
  partyNight:deckLook({sky:['#110f24','#2c2140','#583850','#a4604c'],sun:[.58,.62,34,'#ffc88c','#c87a50'],mist:'#6a4658',light:'#f0b98a',tone:['#5c3f58','#443048','#2e213a','#1b1529'],rim:'#f4c89c',body:'#0e0a18',sea:['#a07068','#54384e','#1f1830','#e4c4b0'],wood:['#84604a','#523a3a','#1a1320'],cloth:['#b43c30','#c08a34','#c4ac90','#2f5c66','#944060'],lamp:'#ffbe58',dark:'#0c0816',air:'embers',night:1}),
  underNight:deckLook({sky:['#020a0c','#06181c','#103436','#3c6e64'],sun:[.5,.74,50,'#a8ccb0','#4f8c7c'],mist:'#2f5e5c',light:'#98ccb4',tone:['#306058','#1f4848','#103032','#071c1f'],rim:'#b0e0c4',body:'#040e10',sea:['#6c9c8c','#2f6462','#0c2c30','#c0dcc8'],wood:['#55614e','#323f39','#0b1719'],cloth:['#a85430','#b8944a','#467a70','#6e3a3c'],lamp:'#ffc05a',dark:'#020a0c',air:'drips',night:1}),
  galeNight:deckLook({sky:['#090e15','#151e28','#2c3942','#5c6a68'],sun:[.3,.64,32,'#a4b4ac','#6c807c'],mist:'#46555c',light:'#b8c8c4',tone:['#42525a','#2f3c45','#1d2831','#10181f'],rim:'#c8d8d2',body:'#080d13',sea:['#7c8c8c','#3a4c55','#121e28','#ccd6d2'],wood:['#666258','#3e3f3e','#12181e'],cloth:['#7a7468','#5e362c','#3e4e56'],lamp:'#ffb862',dark:'#070c12',air:'storm',night:1}),
  party:deckLook({sky:['#34264a','#74405f','#cc6c58','#ffc47c'],sun:[.58,.6,40,'#ffe9b8','#ffb060'],mist:'#d98a70',light:'#ffd09a',tone:['#a8606a','#7c465c','#54324c','#33203a'],rim:'#ffd6a0',body:'#20142a',sea:['#eea882','#a65a68','#553654','#ffe4c0'],wood:['#c88a58','#85523f','#38222e'],cloth:['#e0503a','#f0b040','#f6e2c0','#3f7c84','#c8547c'],lamp:'#ffc45e',dark:'#1e1228',air:'embers'}),
  under:deckLook({sky:['#04100f','#0a2627','#1c524e','#74b69a'],sun:[.5,.72,60,'#dff5d0','#8fd8b0'],mist:'#4f9484',light:'#b4ecc8',tone:['#4b8c7e','#2f6a64','#184643','#0b2828'],rim:'#c4f4d4',body:'#061514',sea:['#a8dcbc','#4f9f8e','#164c4c','#e6f8de'],wood:['#6a7a5e','#3f4f44','#0f1f1f'],cloth:['#c8683a','#d8b45a','#5f9c8c','#8a4a4a'],lamp:'#ffc560',dark:'#04100f',air:'drips'}),
  lean:deckLook({sky:['#8c6b3e','#c3934a','#e9c06c','#fbe8b0'],sun:[.76,.5,60,'#fff6d4','#ffe08e'],mist:'#ecd08e',light:'#fff0ba',tone:['#c8a566','#a37e4c','#74573a','#48362c'],rim:'#fff0c0',body:'#2a1e18',sea:['#e8d8a2','#aea06c','#66684e','#fff7da'],wood:['#d29c56','#93643a','#40291f'],cloth:['#a84c2c','#5c7a7c','#e8d8a8','#7c7a3c'],lamp:'#ffcf6a',dark:'#2a1d16',air:'dust'}),
  leanNight:deckLook({sky:['#10141f','#232838','#48464e','#94795a'],sun:[.76,.6,40,'#d8b888','#b08a5c'],mist:'#5a5458',light:'#e6c898',tone:['#554e54','#3f3b45','#2a2833','#191823'],rim:'#ecd0a0',body:'#0e0e17',sea:['#8a7a66','#4c4a50','#1e212c','#dccfb4'],wood:['#7c644c','#4c4038','#191720'],cloth:['#7c3c2c','#40525c','#9c8c6c','#54543a'],lamp:'#ffbe5a',dark:'#0b0b14',air:'embers',night:1}),
  gale:deckLook({sky:['#1c242c','#35414a','#5d6c72','#a3b0a6'],sun:[.3,.62,40,'#dfe6d4','#b4c4b8'],mist:'#7f8f92',light:'#dce6dc',tone:['#6f8086','#53646c','#384850','#212e36'],rim:'#e2ece2',body:'#10181e',sea:['#a4b2ae','#5b7076','#26363f','#eef2ea'],wood:['#8a8474','#57554f','#1f252b'],cloth:['#a49c88','#7c4a3c','#5a6c74'],lamp:'#ffc070',dark:'#0f171d',air:'storm'}),
  front:deckLook({sky:['#16285a','#344f90','#8095c6','#f6cda2'],sun:[.8,.6,36,'#ffe8c4','#ffc896'],mist:'#8c9ccc',light:'#ffe2ba',tone:['#7488bc','#53689e','#374a7c','#202e58'],rim:'#ffe6c4',body:'#111a36',sea:['#b6c0dc','#5c76ac','#263c70','#f4f4f8'],wood:['#f2d29c','#bd9462','#4c4252'],cloth:['#e8c060','#d8e0f0','#c4563a'],lamp:'#ffcf62',dark:'#0f1836',air:'sawdust'}),
  pier:deckLook({sky:['#7fa9ac','#b9d0bc','#f4e6b4','#ffe6a0'],sun:[.24,.6,50,'#fffbe0','#ffdf90'],mist:'#efe4b8',light:'#fff3c0',tone:['#b4c2a4','#86a08c','#577668','#34504a'],rim:'#fff6cc',body:'#25302c',sea:['#f2e2b0','#9cc0b0','#5a8c8a','#fffcf0'],wood:['#d0a464','#8a6442','#3a322c'],stone:['#c4bd9a','#8f8d74','#4c5148'],moss:['#6f8a3a','#9fb04a','#d0cc6a','#455f34'],cloth:['#f8f2de','#7fa0a4','#c8643c','#e0b450'],lamp:'#ffd98a',dark:'#2b3a34',air:'seeds',quiet:1},{top:'quay',soil:['#8f8d74','#5c6054','#343c38']}),
  pierNight:deckLook({sky:['#0a1722','#18303d','#35565e','#83998c'],sun:[.3,.6,30,'#c8d4bc','#9ab8a8'],mist:'#4a6a6e',light:'#c8dccc',tone:['#486870','#33505a','#213842','#13242e'],rim:'#d4e6d4',body:'#0a151b',sea:['#7f9a94','#43626a','#1a333e','#d2e0d6'],wood:['#77705a','#4a473f','#181d20'],stone:['#7c8a80','#4e5b58','#1d2a2c'],moss:['#3c5a3c','#567448','#7f9458','#24402e'],cloth:['#b8c4bc','#4a6874','#7c4a38','#8f7c48'],lamp:'#ffc46a',dark:'#08121a',air:'fireflies',quiet:1,night:1},{top:'quay',soil:['#4e5b58','#2c3a3c','#131f24']}),
  spur:deckLook({sky:['#35224e','#743c62','#c96a46','#fbb670'],sun:[.72,.61,44,'#ffe6b4','#ff9e58'],mist:'#c87a62',light:'#ffc890',tone:['#9a5a66','#6f4258','#4a2e4a','#2c1d38'],rim:'#ffcf9a',body:'#1b1228',sea:['#ea9c70','#8c5268','#402a4a','#ffe0ba'],wood:['#bc7c54','#7a4a42','#2f1d2e'],stone:['#a07870','#694c58','#33243a'],moss:['#6a6a40','#8f8448','#b89c58','#3c3c34'],cloth:['#c43c2c','#e8b070','#6a5a80'],lamp:'#ffbe5e',dark:'#190f24',air:'sawdust'}),
  spurNight:deckLook({sky:['#0b0a1c','#1e1a38','#403358','#94605c'],sun:[.72,.62,30,'#d8a084','#a8685c'],mist:'#4f4264',light:'#e0b8a4',tone:['#4c4062','#382f4e','#251f3a','#151226'],rim:'#e8c4b0',body:'#0c0a18',sea:['#8a6a78','#443a58','#181630','#dcc8c8'],wood:['#6f5454','#443640','#15121f'],stone:['#6c6070','#443c50','#1a172a'],moss:['#3c4434','#545a3c','#707050','#22281f'],cloth:['#8c2c24','#8f7060','#443c5c'],lamp:'#ffb454',dark:'#090716',air:'fireflies',night:1})
 })
 const sepia=(c,p,k)=>mix(c,p.mist,k)
 const base=sky=>sky.replace(/Night$/,'')

 // ---- Paper, brush and wood
 let tooth=null
 // The tooth of the paper. One small tile, laid over every finished sheet.
 function paper(g,w,h,a,scale=1){
  if(!tooth){tooth=sheet(160,160);const q=tooth.getContext('2d'),r=dice(3);for(let i=0;i<9000;i++){q.fillStyle=r()>.5?'#ffffff':'#000000';q.globalAlpha=.1+r()*.5;q.fillRect(r()*160,r()*160,1+r()*2.4,1)}}
  g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.scale(scale,scale);g.fillStyle=g.createPattern(tooth,'repeat');g.fillRect(0,0,w/scale,h/scale);g.restore()
 }
 // A sawn beam: flat side, one lit edge, one dark edge, a few strokes of grain.
 function timber(g,x0,y0,x1,y1,w,c,lit,dark){
  const l=hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l*w/2,ny=(x1-x0)/l*w/2,s=ny>0||ny===0&&nx<0?-1:1
  poly(g,c,x0+nx,y0+ny,x1+nx,y1+ny,x1-nx,y1-ny,x0-nx,y0-ny)
  if(w<2.2)return
  g.lineCap='butt';const e=.36*s;g.lineWidth=max(.6,w*.17);g.strokeStyle=alpha(dark||mix(c,'#0a0c14',.45),.6);g.beginPath();g.moveTo(x0-nx*e*2.2,y0-ny*e*2.2);g.lineTo(x1-nx*e*2.2,y1-ny*e*2.2);g.stroke();g.strokeStyle=alpha(lit,.55);g.beginPath();g.moveTo(x0+nx*e*2.3,y0+ny*e*2.3);g.lineTo(x1+nx*e*2.3,y1+ny*e*2.3);g.stroke()
  if(w>9)for(let i=0;i<l/46;i++){const k=hash(i+x0*.3+y1*.1),o=(hash(i+x1)-.5)*1.3,m=min(1,k+.1+hash(i+9)*.2);g.lineWidth=max(.7,w*.05);g.strokeStyle=alpha(hash(i+4)>.5?lit:mix(c,'#0a0c14',.6),.3);g.beginPath();g.moveTo(x0+(x1-x0)*k+nx*o,y0+(y1-y0)*k+ny*o);g.lineTo(x0+(x1-x0)*m+nx*o,y0+(y1-y0)*m+ny*o);g.stroke()}
 }
 function foam(g,x,y,w,p,a=1){for(let i=0;i<9;i++){const k=(hash(i+x)-.5)*2;soft(g,x+k*w*.8,y-hash(i+x*.7)*w*.14,w*(.3+hash(i+3)*.3),w*(.1+hash(i+7)*.12),p.sea[3],.5*a)}for(let i=0;i<7;i++){g.globalAlpha=.75*a;dab(g,x+(hash(i+x+5)-.5)*w*1.7,y+hash(i+x)*w*.12,w*(.16+hash(i)*.2),w*.035,(hash(i+2)-.5)*.3,p.sea[3])}g.globalAlpha=1}
 // One support of the bridge: battered legs, crosses and ties, standing in its own spray.
 function trestle(g,x,y0,y1,w,p,c,lit,{legs=2,tiers=max(1,round((y1-y0)/(w*.95))),beam=w*.13,lean=0,wet=1}={}){
  const at=(k,v)=>[x+(k-.5)*w*(.74+.34*v)+lean*v,y0+(y1-y0)*v],dark=mix(c,'#0a0c14',.45),pair=(a,b,u,v,m,q=c)=>timber(g,...at(a,u),...at(b,v),m,q,lit,dark)
  for(let i=0;i<tiers;i++){const u=i/tiers,v=(i+1)/tiers;pair(0,1,u,v,beam*.55,mix(c,dark,.35));pair(1,0,u,v,beam*.55,mix(c,dark,.15))}
  for(let i=1;i<tiers;i++)pair(-.06,1.06,i/tiers,i/tiers,beam*.7)
  for(let i=0;i<legs;i++)pair(i/(legs-1),i/(legs-1),-.01,1.04,beam)
  if(wet)foam(g,x+lean,y1,w*.8,p,wet)
 }
 const pane=(g,x,y,w,h,lamp,dark,on)=>{if(on){soft(g,x+w/2,y+h/2,w*1.7,h*1.4,lamp,.4);g.fillStyle=fall(g,y,y+h,mix(lamp,'#ffffff',.35),lamp)}else g.fillStyle=dark;g.fillRect(x,y,w,h);g.fillStyle=mix(dark,'#0a0c14',.2);g.fillRect(x+w*.45,y,max(.7,w*.1),h);g.fillRect(x,y+h*.48,w,max(.7,h*.08))}
 // Bridge houses are narrow and tall, built to be carried: boarded walls, a hull or a tin barrel for a roof, a crooked pipe.
 const roofs=[
  (g,w,o)=>{g.moveTo(-w*.64,0);g.quadraticCurveTo(-w*.5,-w*.62,0,-w*.78);g.quadraticCurveTo(w*.5,-w*.62,w*.64,0)},
  (g,w)=>{g.moveTo(-w*.6,w*.04);g.lineTo(-w*.08,-w*.95);g.lineTo(w*.1,-w*.95);g.lineTo(w*.6,w*.04)},
  (g,w)=>{g.moveTo(-w*.58,w*.02);g.lineTo(-w*.54,-w*.56);g.lineTo(w*.62,-w*.12);g.lineTo(w*.62,w*.04)},
  (g,w)=>{g.moveTo(-w*.56,0);g.lineTo(-w*.56,-w*.16);g.bezierCurveTo(-w*.5,-w*.56,w*.5,-w*.56,w*.56,-w*.16);g.lineTo(w*.56,0)}
 ]
 function hut(g,x,y,w,h,p,c,{a=0,roof=1,r=dice(1),lit=.6,top=mix(c,p.tone[3],.55),deep=mix(c,'#0a0c14',.5),smoke=1,porch=1}={}){
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=fall(g,-h,0,mix(c,deep,.25),c,mix(c,p.light,.12));g.fillRect(-w/2,-h,w,h)
  const n=max(4,round(w/9));for(let i=1;i<n;i++){g.globalAlpha=.4;g.fillStyle=deep;g.fillRect(-w/2+i*w/n,-h,max(.6,w*.012),h);g.globalAlpha=.12+r()*.2;g.fillStyle=r()>.5?p.light:deep;g.fillRect(-w/2+(i-1)*w/n,-h+r()*h*.5,w/n*.8,h*(.2+r()*.3))}g.globalAlpha=1
  const sd=p.sun[0]>.5?1:-1;g.fillStyle=alpha(p.light,.4);g.fillRect(sd>0?w/2-w*.07:-w/2,-h,w*.07,h);g.fillStyle=alpha(deep,.4);g.fillRect(sd>0?-w/2:w/2-w*.12,-h,w*.12,h)
  const floors=max(1,round(h/(w*.85)));for(let f=0;f<floors;f++){const yy=-h+h*(f+.24)/floors,wh=min(w*.36,h/floors*.5),two=r()>.45;for(let i=0;i<(two?2:1);i++){const ww=w*(two?.24:.32),wx=two?-w*.33+i*w*.42:-w*.16+(r()-.5)*w*.3;pane(g,wx,yy,ww,wh,p.lamp,mix(deep,p.sky[1],.25),r()<lit)}
   if(f){timber(g,-w*.54,-h+h*f/floors,w*.54,-h+h*f/floors,w*.05,mix(c,deep,.4),p.light);if(porch&&r()>.6){const d=r()>.5?1:-1,by=-h+h*(f+.86)/floors;timber(g,d*w*.46,by,d*w*.9,by,w*.06,mix(c,deep,.3),p.light);for(let j=0;j<4;j++)stroke(g,deep,w*.02,d*w*(.54+j*.11),by,d*w*(.54+j*.11),by-w*.2);stroke(g,deep,w*.03,d*w*.5,by-w*.2,d*w*.9,by-w*.2);stroke(g,deep,w*.04,d*w*.5,by+w*.3,d*w*.82,by)}}}
  g.translate(0,-h);if(smoke){const s=r()>.5?1:-1;stroke(g,deep,w*.09,s*w*.26,-w*.3,s*w*.27,-w*.95);stroke(g,deep,w*.09,s*w*.27,-w*.95,s*w*.42,-w*1.06);stroke(g,alpha(p.light,.5),w*.02,s*w*.29,-w*.4,s*w*.3,-w*.9)}
  g.beginPath();roofs[roof%4](g,w);g.closePath();g.fillStyle=fall(g,-w*.9,w*.05,mix(top,p.light,.34),top,mix(top,deep,.5));g.fill();g.save();g.clip();for(let i=1;i<7;i++)stroke(g,alpha(deep,.45),max(.6,w*.014),-w,-w*.95+i*w*.15,0,-w*.99+i*w*.15,w,-w*.95+i*w*.15);for(let i=0;i<22;i++){g.globalAlpha=.3;g.fillStyle=r()>.5?p.light:deep;g.fillRect((r()-.5)*w*1.2,-r()*w,w*.1,w*.05)}g.restore();g.globalAlpha=1;stroke(g,alpha(p.light,.6),max(.7,w*.02),-w*.6,w*.02,w*.6,w*.02);g.restore()
 }
 // Cloth on a line, pushed by the wind.
 function linen(g,x0,y0,x1,y1,sag,cols,p,r,{wind=.3,size=1,gap=.18}={}){
  const at=k=>[x0+(x1-x0)*k,y0+(y1-y0)*k+sag*4*k*(1-k)];g.strokeStyle=p.tone[3];g.lineWidth=max(.8,size*1.4);g.beginPath();for(let i=0;i<=20;i++)g.lineTo(...at(i/20));g.stroke();const l=abs(x1-x0)
  for(let x=20*size;x<l-34*size;){const w=(20+r()*26)*size,h=(26+r()*34)*size,[a,b]=at(x/l),[c,d]=at((x+w)/l),s=wind*h*(.7+r()*.6),col=cols[floor(r()*cols.length)],shirt=r()>.7
   g.fillStyle=fall(g,b,b+h,mix(col,p.light,.2),mix(col,p.tone[2],.32));g.beginPath();if(shirt){g.moveTo(a-w*.2,b+h*.34);g.lineTo(a+w*.05,b);g.lineTo(c-w*.05,d);g.lineTo(c+w*.3,d+h*.3);g.lineTo(c+w*.05+s*.2,d+h*.44);g.quadraticCurveTo(c+s*.7,d+h*.7,c+s,d+h);g.lineTo(a+s,b+h*1.02);g.quadraticCurveTo(a+s*.4,b+h*.6,a+w*.06,b+h*.44)}else{g.moveTo(a,b);g.lineTo(c,d);g.quadraticCurveTo(c+s*.3,d+h*.6,c+s,d+h);g.quadraticCurveTo((a+c)/2+s,b+h*1.12,a+s,b+h*.96);g.quadraticCurveTo(a+s*.2,b+h*.5,a,b)}g.fill()
   stroke(g,alpha(mix(col,p.tone[3],.6),.4),size*1.1,a+w*.4,b+3*size,a+w*.4+s*.3,b+h*.5,a+w*.4+s*.9,b+h*.92);x+=w+l*gap*(.2+r()*.5)}
 }
 // Paper lamps of three plain shapes.
 function glim(g,x,y,k,c,n=0){
  soft(g,x,y,k*4.4,k*4.4,c,.42);const hot=mix(c,'#ffffff',.42),edge=mix(c,'#6a2a14',.45);g.fillStyle=fall(g,y-k,y+k,mix(c,edge,.25),hot,c);g.beginPath()
  if(n%3===0)g.ellipse(x,y,k*.82,k,0,0,TAU);else if(n%3===1){g.moveTo(x-k*.5,y-k);g.lineTo(x+k*.5,y-k);g.lineTo(x+k*.8,y+k*.9);g.lineTo(x-k*.8,y+k*.9)}else{g.moveTo(x,y-k*1.15);g.lineTo(x+k*.85,y);g.lineTo(x,y+k*1.15);g.lineTo(x-k*.85,y)}
  g.fill();for(let i=-1;i<2;i++)stroke(g,alpha(edge,.5),max(.5,k*.07),x-k*.55,y+i*k*.4,x+k*.55,y+i*k*.4);stroke(g,edge,max(.6,k*.16),x-k*.36,y-k*1.05,x+k*.36,y-k*1.05)
 }
 function garland(g,x0,y0,x1,y1,sag,p,r,{n=8,k=8,flags=0,col=[p.lamp]}={}){
  const at=k=>[x0+(x1-x0)*k,y0+(y1-y0)*k+sag*4*k*(1-k)];g.strokeStyle=mix(p.tone[3],p.dark,.3);g.lineWidth=max(.7,k*.14);g.beginPath();for(let i=0;i<=24;i++)g.lineTo(...at(i/24));g.stroke()
  for(let i=0;i<n;i++){const [a,b]=at((i+.5)/n),c=col[i%col.length];if(flags){const w=k*.8,s=(r()-.3)*k;poly(g,mix(c,p.tone[2],.18),a-w,b,a+w,b,a+s,b+k*2.1);poly(g,alpha(p.light,.3),a-w,b,a-w*.2,b,a+s,b+k*2.1)}else{stroke(g,p.tone[3],max(.5,k*.1),a,b,a,b+k*.5);glim(g,a,b+k*1.6,k*(.8+r()*.4),c,floor(r()*3))}}
 }
 function wheel(g,x,y,k,c,lit){g.strokeStyle=c;g.lineWidth=k*.2;g.beginPath();g.arc(x,y,k*.88,0,TAU);g.stroke();for(let i=0;i<4;i++){const a=i*PI/4+.2;stroke(g,c,k*.1,x-cos(a)*k*.85,y-sin(a)*k*.85,x+cos(a)*k*.85,y+sin(a)*k*.85)}g.fillStyle=c;g.beginPath();g.arc(x,y,k*.22,0,TAU);g.fill();g.strokeStyle=alpha(lit,.5);g.lineWidth=k*.06;g.beginPath();g.arc(x,y,k*.95,PI*1.1,PI*1.8);g.stroke()}
 // A plank wagon under sail: the freight of the whole country.
 function cart(g,x,y,w,p,c,sail,r,k=1){
  const dark=mix(c,'#0a0c14',.4),b=y-w*.17;timber(g,x-w*.52,b,x+w*.54,b,w*.06,c,p.light);for(let j=0;j<5;j++)timber(g,x-w*(.5-j*.012-r()*.03),b-w*(.05+j*.036),x+w*(.5-r()*.05),b-w*(.05+j*.036),w*.033,mix(c,j%2?p.light:dark,.2),p.light)
  if(sail){const m=x+w*.02,t=b-w*1.08;timber(g,m,b,m+w*.02,t,w*.035,dark,p.light);g.beginPath();g.moveTo(m-w*.42,t+w*.12);g.lineTo(m+w*.44,t-w*.02);g.quadraticCurveTo(m+w*.68,t+w*.44,m+w*.46,b-w*.22);g.quadraticCurveTo(m,b-w*.12,m-w*.36,b-w*.26);g.quadraticCurveTo(m-w*.16,t+w*.5,m-w*.42,t+w*.12);g.fillStyle=(()=>{const q=g.createLinearGradient(m-w*.4,0,m+w*.6,0);q.addColorStop(0,mix(sail,dark,.3));q.addColorStop(.55,sail);q.addColorStop(1,mix(sail,p.light,.45));return q})();g.fill();g.save();g.clip();for(let j=1;j<4;j++)stroke(g,alpha(dark,.35),max(.6,w*.008),m-w*.5,t+j*w*.21,m+w*.1,t+j*w*.26,m+w*.7,t+j*w*.19);poly(g,alpha(mix(sail,dark,.5),.5),m+w*.1,t+w*.4,m+w*.3,t+w*.37,m+w*.32,t+w*.55,m+w*.11,t+w*.58);g.restore();timber(g,m-w*.45,t+w*.13,m+w*.47,t-w*.03,w*.025,dark,p.light);stroke(g,dark,max(.6,w*.008),m-w*.36,b-w*.26,x-w*.5,b-w*.1);stroke(g,dark,max(.6,w*.008),m+w*.46,b-w*.22,x+w*.52,b-w*.06)}
  for(const d of [-.34,.36])wheel(g,x+d*w,y-w*.13,w*.13,dark,p.light)
 }
 // Lifting gear: a mast, a boom, ropes and whatever hangs from them.
 function derrick(g,x,y,h,d,p,c,{load=1,lamp=0}={}){
  const tipx=x+d*h*.62,tipy=y-h*.86,dark=mix(c,'#0a0c14',.4);timber(g,x-d*h*.2,y,x,y-h*.98,h*.034,mix(c,dark,.3),p.light);timber(g,x+d*h*.06,y,x,y-h,h*.042,c,p.light);timber(g,x+d*h*.02,y-h*.3,tipx,tipy,h*.034,c,p.light);for(const k of [.3,.55,.8])timber(g,x-d*h*.2*(1-k),y-h*k,x+d*h*.05*(1-k),y-h*k,h*.018,dark,p.light)
  stroke(g,dark,max(.7,h*.007),x,y-h*.98,tipx,tipy);stroke(g,dark,max(.7,h*.007),x,y-h*.98,x-d*h*.52,y);g.fillStyle=dark;g.beginPath();g.arc(tipx,tipy+h*.02,h*.026,0,TAU);g.arc(x,y-h*.98,h*.026,0,TAU);g.fill()
  if(load){const ly=y-h*(load===1?.36:load);stroke(g,dark,max(.7,h*.007),tipx,tipy,tipx,ly-h*.08);stroke(g,dark,max(.6,h*.006),tipx,ly-h*.08,tipx-h*.13,ly);stroke(g,dark,max(.6,h*.006),tipx,ly-h*.08,tipx+h*.13,ly);for(let i=0;i<3;i++)timber(g,tipx-h*.2,ly+i*h*.02,tipx+h*.2,ly+h*.012+i*h*.02,h*.016,mix(c,p.light,.15*i),p.light)}
  if(lamp)glim(g,x+d*h*.03,y-h*1.03,h*.035,p.lamp,1)
 }
 // A lattice tower with a lamp room.
 function beacon(g,x,y,h,w,p,c,{on=1,ray=0}={}){
  trestle(g,x,y-h*.84,y,w,p,c,p.light,{wet:0,beam:w*.12});timber(g,x-w*.62,y-h*.84,x+w*.62,y-h*.84,w*.13,c,p.light);const t=y-h*.84;if(ray){const q=g.createLinearGradient(x,0,x+ray,0);q.addColorStop(0,alpha(p.lamp,.55));q.addColorStop(1,alpha(p.lamp,0));poly(g,q,x,t-w*.64,x+ray,t-w*1.7,x+ray,t+w*.7,x,t-w*.28)}
  const d=mix(c,p.dark,.55),m=t-w*.46;for(const q of [-1,1])timber(g,x+q*w*.46,t,x+q*w*.3,m,w*.07,c,p.light);timber(g,x,t,x,m,w*.09,c,p.light);if(on)soft(g,x,m,w*2.8,w*2.8,p.lamp,.75);g.fillStyle=d;g.beginPath();g.arc(x,m,w*.4,0,TAU);g.fill();g.fillStyle=on?mix(p.lamp,'#fffbe0',.35):mix(p.tone[1],p.light,.3);g.beginPath();g.arc(x,m,w*.3,0,TAU);g.fill();if(on)soft(g,x,m,w*.34,w*.34,'#fffdf0',.9);stroke(g,d,w*.05,x-w*.3,m,x+w*.3,m);stroke(g,d,w*.05,x,m-w*.3,x,m+w*.3);poly(g,d,x-w*.44,m-w*.32,x,m-w*.74,x+w*.44,m-w*.32);stroke(g,c,w*.05,x,m-w*.7,x,m-w*1.05)
 }
 // An old stone pier: rough courses, green shoulders, a white line where the sea keeps washing.
 function masonry(g,x,y,w,h,p,r,c=p.stone||p.tone){
  const edge=v=>w*(.5+.1*v*v);g.save();g.beginPath();g.moveTo(x-edge(0),y);for(let i=0;i<=8;i++)g.lineTo(x+edge(i/8)+(r()-.5)*w*.015,y+h*i/8);for(let i=8;i>=0;i--)g.lineTo(x-edge(i/8)+(r()-.5)*w*.015,y+h*i/8);g.closePath();g.fillStyle=fall(g,y,y+h,mix(c[0],p.light,.12),c[1],mix(c[1],c[2],.6));g.fill();g.clip()
  const row=max(5,w*.085),rows=ceil(h/row);for(let j=0;j<rows;j++){let a=x-w*.7-r()*row;while(a<x+w*.7){const b=row*(1.2+r()*1.7);g.globalAlpha=.2+r()*.5;g.fillStyle=mix(c[floor(r()*2.4)],r()>.72?p.light:c[2],r()*.34);g.beginPath();g.roundRect?g.roundRect(a+.6,y+j*row+.6,b-row*.1,row*.9,row*.18):g.rect(a,y+j*row,b,row);g.fill();g.globalAlpha=.4;g.fillStyle=p.light;g.fillRect(a+row*.1,y+j*row+row*.07,b*.8,max(.5,row*.06));a+=b}}
  g.globalAlpha=1;const s=p.sun[0]>.5?1:-1,q=g.createLinearGradient(x-w*.55*s,0,x+w*.55*s,0);q.addColorStop(0,alpha(c[2],.6));q.addColorStop(.6,alpha(c[2],.06));q.addColorStop(1,alpha(p.light,.32));g.fillStyle=q;g.fillRect(x-w,y,w*2,h)
  g.fillStyle=fall(g,y+h*.72,y+h,alpha(p.sea[3],0),alpha(p.sea[3],.55));g.fillRect(x-w,y+h*.72,w*2,h*.3);g.restore()
  if(p.moss)for(let i=0;i<w*.5;i++){const k=r()-.5;g.globalAlpha=.85;dab(g,x+k*w,y+r()*r()*h*.2-1,w*(.012+r()*.03),w*(.01+r()*.014),(r()-.5)*1.4+(r()>.7?PI/2:0),p.moss[floor(r()*4)])}g.globalAlpha=1
 }
 function basket(g,x,y,k,p,c){stroke(g,p.tone[3],k*.08,x,y,x-k*.4,y+k*.9);stroke(g,p.tone[3],k*.08,x,y,x+k*.4,y+k*.9);poly(g,c,x-k*.55,y+k*.9,x+k*.55,y+k*.9,x+k*.4,y+k*1.6,x-k*.4,y+k*1.6);stroke(g,alpha(p.light,.7),k*.09,x-k*.55,y+k*.9,x+k*.55,y+k*.9)}
 function cable(g,x0,y0,x1,y1,sag,p,n,k){g.strokeStyle=p.tone[3];g.lineWidth=max(.8,k*.12);const at=v=>[x0+(x1-x0)*v,y0+(y1-y0)*v+sag*4*v*(1-v)];g.beginPath();for(let i=0;i<=24;i++)g.lineTo(...at(i/24));g.stroke();for(let i=0;i<n;i++)basket(g,...at((i+.6)/(n+.2)),k,p,p.wood[1])}
 // Someone small and far away.
 function mite(g,x,y,k,c,up=0){g.fillStyle=c;g.beginPath();g.arc(x,y-k*.86,k*.15,0,TAU);g.fill();stroke(g,c,k*.2,x,y-k*.66,x,y-k*.36);stroke(g,c,k*.11,x,y-k*.4,x-k*.13,y);stroke(g,c,k*.11,x,y-k*.4,x+k*.14,y);if(up){stroke(g,c,k*.09,x,y-k*.64,x-k*.28,y-k*.9);stroke(g,c,k*.09,x,y-k*.64,x+k*.28,y-k*.92)}else stroke(g,c,k*.09,x,y-k*.62,x+k*.2,y-k*.4)}

 // The bridge going away. One rule of perspective for deck, legs and roofs: `s` is 1 near us and 0 at the horizon.
 function recede(g,p,{x0,y0,w0,vx,bend=0,from=1,to=.035,step=.16,col,fog=.8,leg=90,deck=1,top,bare}){
  const all=[];for(let z=1/from-1;1/(1+z)>to;z+=step*(1+z*.16))all.push(1/(1+z))
  const at=s=>({x:vx+(x0-vx)*s+bend*s*(1-s),y:HOR-(HOR-y0)*s,w:HOR+(w0-HOR)*s,c:mix(col,p.mist,fog*(1-s)**1.6)}),n=all.length
  for(let i=n-1;i>=0;i--){const s=all[i],q=at(s),lit=mix(p.light,q.c,.35*(1-s));if(!bare||!bare(s))trestle(g,q.x,q.y,q.w,leg*s,p,q.c,lit,{tiers:max(1,min(4,round(s*4+1))),wet:min(1,.4+s),beam:leg*s*.12});else if(s>.03){const j=(hash(i+3)-.3)*30*s;for(const d of [-.4,.4])timber(g,q.x+d*leg*s,q.y+j+hash(i+d*9)*60*s,q.x+d*leg*s*1.2,q.w,leg*s*.14,q.c,lit);if(hash(i)>.4)timber(g,q.x-.5*leg*s,q.y+j+70*s,q.x+.5*leg*s,q.y+j+66*s,leg*s*.09,q.c,lit);foam(g,q.x,q.w,leg*s*.8,p,.7)}
   if(i&&deck&&!(bare&&bare(s))){const a=all[i-1],b=at(a),m=24*s,v=24*a;g.fillStyle=fall(g,min(q.y,b.y),max(q.y+m,b.y+v),mix(q.c,p.light,.2),q.c,mix(q.c,p.tone[3],.4));g.beginPath();g.moveTo(q.x,q.y);g.lineTo(b.x,b.y);g.lineTo(b.x,b.y+v);g.lineTo(q.x,q.y+m);g.fill();stroke(g,alpha(lit,.8),max(.6,3*s),q.x,q.y,b.x,b.y);stroke(g,alpha(mix(q.c,p.dark,.5),.5),max(.5,2*s),q.x,q.y+m*.5,b.x,b.y+v*.5)}
   if(top&&!(bare&&bare(s)))top(g,q.x,q.y,s,q.c,i)}
 }

 // ---- Sky and sea
 // The Duvet: rows of padded cloud, large overhead, small far away, lit from below by the only bright strip there is.
 function paintQuilt(g,W,H,p,r){
  const u=H/720,hor=HOR*u,inside=p.name==='under';g.fillStyle=(()=>{const q=g.createLinearGradient(0,0,0,hor);p.sky.forEach((c,i)=>q.addColorStop([0,.4,.78,1][i],c));return q})();g.fillRect(0,0,W,H)
  if(inside){soft(g,W*.5,H*.74,W*.6,H*.5,p.sky[3],.8);paper(g,W,H,.05,u);return}
  const ramp=k=>k<.4?mix(p.sky[0],p.sky[1],k/.4):k<.78?mix(p.sky[1],p.sky[2],(k-.4)/.38):mix(p.sky[2],p.sky[3],min(1,(k-.78)/.22)),sx=W*p.sun[0],rows=9
  soft(g,sx,hor,W*.75,hor*.5,p.sky[3],.8)
  for(let j=rows-1;j>=0;j--){
   const f=j/rows,y=hor*(1-(1-f)**1.55),next=hor*(1-(1-(j+1)/rows)**1.55),h=(next-y)*1.5+6*u,wide=(330*(1-f)**1.25+46)*u;let x=-r()*wide
   while(x<W+wide){
    const w=wide*(.75+r()*.6),cx=x+w/2,cy=y+(r()-.5)*h*.3,k=min(1,(cy+h*.5)/hor),near=max(0,1-abs(cx-sx)/(W*.7)),body=ramp(k*.93),deep=mix(ramp(max(0,k-.2)),p.tone[3],.12+.1*(1-f)),glow=mix(ramp(min(1,k+.16+.14*near)),p.light,.1+.42*near*(.35+f*.5))
    // A pad: dark crown, soft body, a bright belly, and the stitch that holds it.
    g.save();g.beginPath();g.moveTo(cx-w*.56,cy-h*.1);g.bezierCurveTo(cx-w*.5,cy-h*.75,cx+w*.5,cy-h*.75,cx+w*.56,cy-h*.1);g.bezierCurveTo(cx+w*.54,cy+h*.42,cx+w*.24,cy+h*.6,cx+w*.05,cy+h*.52);g.bezierCurveTo(cx-w*.2,cy+h*.66,cx-w*.52,cy+h*.44,cx-w*.56,cy-h*.1);g.closePath();g.fillStyle=fall(g,cy-h*.6,cy+h*.6,deep,body,mix(body,glow,.75));g.globalAlpha=.86;g.fill();g.clip()
    for(let i=0;i<16;i++){const q=r(),yy=cy-h*.55+q*h*1.12,bow=(q-.45)*h*.35;g.globalAlpha=.1+r()*.2;g.strokeStyle=q>.62?glow:q<.3?deep:r()>.5?body:glow;g.lineWidth=h*(.03+r()*.1);g.lineCap='round';const a=cx-w*(.5-r()*.5),b=a+w*(.15+r()*.4);g.beginPath();g.moveTo(a,yy);g.quadraticCurveTo((a+b)/2,yy+bow,b,yy);g.stroke()}
    g.restore();g.globalAlpha=1;soft(g,cx-w*.56,cy+h*.1,w*.16,h*.5,deep,.4*(1-f*.5));if(near>.2&&f>.3)stroke(g,alpha(glow,.5*near),max(.7,h*.035),cx-w*.3,cy+h*.5,cx,cy+h*.6,cx+w*.36,cy+h*.42);x+=w*.9}
  }
  // The strip under the hem of the sky.
  const strip=g.createLinearGradient(0,hor-62*u,0,hor+4*u);strip.addColorStop(0,alpha(p.sky[3],0));strip.addColorStop(.6,alpha(p.sky[3],.75));strip.addColorStop(1,p.sky[3]);g.fillStyle=strip;g.fillRect(0,hor-62*u,W,70*u);soft(g,sx,hor-6*u,p.sun[2]*9*u,p.sun[2]*1.5*u,p.sun[3],.95)
  for(let i=0;i<14;i++){g.globalAlpha=.25+r()*.3;dab(g,r()*W,hor-(6+r()*46)*u,(60+r()*220)*u,(1+r()*3)*u,0,r()>.4?mix(p.sky[2],p.tone[0],.4):p.light)}g.globalAlpha=1;paper(g,W,H,.07,u)
 }
 // The Boil: short broken crests, tiny at the horizon, as wide as a cart below us.
 function boil(g,w,r,p,{y=HOR,rows=26,quiet=p.quiet?.45:1,big=1}={}){
  g.fillStyle=fall(g,y,820,p.sea[0],mix(p.sea[0],p.sea[1],.6),p.sea[1],mix(p.sea[1],p.sea[2],.75));g.fillRect(0,y,w,900)
  g.fillStyle=alpha(mix(p.tone[0],p.sea[1],.5),.55);g.fillRect(0,y,w,2.2);const shade=mix(p.sea[1],p.sea[2],.6)
  for(let j=0;j<rows;j++){const f=(j+.4)/rows,yy=y+3+(840-y)*f**1.75,s=(.05+f**1.35)*big,n=round(w/(17+130*s)*(.6+.5*quiet))
   for(let i=0;i<n;i++){const x=(i+r()*.9)/n*w,l=(12+90*s)*(.5+r()*.9),h=(1.2+17*s)*(.5+r()*.9),v=yy+(r()-.5)*13*s;around(g,w,x,l*1.4,q=>{
     g.globalAlpha=(.25+.4*f)*(.5+r()*.5);dab(q,l*.1,v+h*.75,l,h*.7,0,shade);if(r()>quiet+.12)return
     g.globalAlpha=min(1,.45+.5*r());q.fillStyle=r()>.35?p.sea[3]:mix(p.sea[3],p.sea[0],.5);q.beginPath();q.moveTo(-l,v+h*.28);q.quadraticCurveTo(-l*.5,v-h*.5,-l*.1,v-h*.75);q.quadraticCurveTo(l*.12,v-h*1.1,l*.3,v-h*.4);q.quadraticCurveTo(l*.6,v-h*.2,l,v+h*.3);q.quadraticCurveTo(l*.4,v+h*.12,l*.1,v+h*.2);q.quadraticCurveTo(-l*.4,v+h*.02,-l,v+h*.28);q.fill();if(s>.25)for(let m=0;m<3;m++)soft(q,(r()-.5)*l*1.3,v-h*(.3+r()*.9),l*.22,h*.5,p.sea[3],.5)})}}
  g.globalAlpha=1;for(let i=0;i<34;i++){const f=r();around(g,w,r()*w,320,q=>soft(q,0,y+14+f*f*320,110+r()*200,6+30*f,r()>.4?p.sea[3]:p.sea[0],.2+.2*r()))}
  // The path of light.
  const lx=w*p.sun[0];for(let i=0;i<90;i++){const f=r()**1.4;g.globalAlpha=.2+.4*r();dab(g,lx+(r()-.5)*(160+f*420),y+4+f*260,10+r()*50*(.4+f),1+2.6*f,0,p.sun[3])}g.globalAlpha=1
 }
 // A band of leaping foam. It repeats, so three copies at three speeds make a living sea.
 function paintFoam(g,w,p,r){
  for(const [n,y,h,c,a] of [[17,64,40,mix(p.sea[1],p.sea[3],.45),.8],[23,84,34,mix(p.sea[0],p.sea[3],.6),.95],[29,104,28,p.sea[3],1]])for(let i=0;i<n;i++){const x=(i+r()*.7)/n*w,l=w/n*(.7+r()*.5),t=h*(.5+r()*.8);around(g,w,x,l*2,q=>{q.globalAlpha=a;q.fillStyle=fall(q,y-t,y+60,c,alpha(c,.85),alpha(mix(c,p.sea[1],.5),0));q.beginPath();q.moveTo(-l,y+60);q.quadraticCurveTo(-l*.9,y-t*.1,-l*.35,y-t*.62);q.quadraticCurveTo(-l*.05,y-t*1.15,l*.2,y-t*.72);q.quadraticCurveTo(l*.28,y-t*.4,l*.12,y-t*.32);q.quadraticCurveTo(l*.7,y-t*.3,l,y+60);q.fill();for(let j=0;j<3;j++){q.globalAlpha=a*.5;stroke(q,mix(p.sea[1],p.sea[2],.35),1.6,-l*.6+j*l*.3,y+18+j*5,-l*.3+j*l*.3,y-t*.1+j*6,l*(.1+j*.2),y+12+j*4)}})}
  g.globalAlpha=1;for(let i=0;i<60;i++){const x=r()*w,y=26+r()*50,k=1+r()*3.4;g.globalAlpha=.6+r()*.4;g.fillStyle=p.sea[3];g.beginPath();g.arc(x,y,k,0,TAU);g.fill()}g.globalAlpha=1
 }
 const rowsOfPosts=(g,w,r,p,n,f)=>{for(let i=0;i<n;i++){const x=(i+.15+r()*.6)/n*w;around(g,w,x,420,q=>f(q,i,dice(i*13+7)))}}
 const wash=(g,w,r,p,ys)=>ys.forEach(([y,h,a])=>mistBand(g,w,r,y,h,p.mist,a,30))
 // Every open place begins with the same sea and its own weather on it.
 const afar=(more)=>L(.02,2000,(g,w,r,p)=>{boil(g,w,r,p);more?.(g,w,r,p);wash(g,w,r,p,p.quiet?[[HOR+2,22,.4]]:[[HOR+4,30,.5],[HOR+70,60,.32]])})
 Object.assign(scenes,{
  tail:[afar((g,w,r,p)=>rowsOfPosts(g,w,r,p,11,(q,i,z)=>{for(let j=0;j<3;j++){const h=26+z()*40;timber(q,j*15,HOR+16+j*2-h,j*15+2,HOR+18+j*2,4.5,p.tone[0],p.light);foam(q,j*15,HOR+18+j*2,8,p,.6)}})),
   L(.12,2100,(g,w,r,p)=>{rowsOfPosts(g,w,r,p,8,(q,i,z)=>{const c=mix(p.wood[1],p.tone[1],.55),y=600+z()*30;if(i%4===1){const h=250;trestle(q,0,y-h,y,86,p,c,p.light,{tiers:3});timber(q,-60,y-h,150,y-h-4,13,c,p.light);timber(q,120,y-h-4,176,y-h+26,10,c,p.light);stroke(q,p.tone[3],1.6,96,y-h,96,y-h+150);for(let j=0;j<9;j++)stroke(q,p.tone[3],1.6,84,y-h+12+j*16,108,y-h+12+j*16);stroke(q,p.tone[3],1.6,84,y-h,84,y-h+150);stroke(q,p.tone[3],1.6,108,y-h,108,y-h+150);poly(q,p.cloth[0],-52,y-h-34,-52,y-h-8,-24+z()*8,y-h-18)}else for(let j=0;j<2+i%2;j++){const h=70+z()*160,x=j*46;timber(q,x,y-h,x+(z()-.5)*14,y+4,15,c,p.light);if(z()>.5)stroke(q,p.tone[3],1.7,x,y-h*.8,x+22,y-h*.4,x+46,y-h*.6);foam(q,x,y+4,24,p);if(!j&&i%3===0)poly(q,p.cloth[0],x+6,y-h+4,x+6,y-h+24,x+30,y-h+16)}});wash(g,w,r,p,[[640,70,.4]])}),
   L(.34,2500,(g,w,r,p)=>{const c=mix(p.wood[2],p.tone[2],.45);around(g,w,560,420,q=>{for(const d of [-1,1])timber(q,d*120,840,d*8,150,22,c,p.light);for(const y of [330,520])timber(q,-(y-130)*.17,y,(y-130)*.17,y,13,c,p.light);q.fillStyle=mix(c,p.dark,.4);q.beginPath();q.arc(0,186,20,0,TAU);q.fill();q.strokeStyle=alpha(p.light,.6);q.lineWidth=2.4;q.beginPath();q.arc(0,186,14,PI,TAU);q.stroke();for(const x of [-18,18])stroke(q,c,2.6,x,190,x*.8,440);stroke(q,c,2.6,-15,440,0,470,15,440);timber(q,-96,478,92,470,15,mix(c,p.light,.12),p.light);poly(q,p.cloth[0],10,140,10,176,54,150)});around(g,w,1850,200,q=>{timber(q,0,840,8,230,24,c,p.light);timber(q,150,840,146,390,24,c,p.light);timber(q,-6,560,156,548,15,c,p.light);for(let i=0;i<13;i++)timber(q,48,250+i*42,96,250+i*42,6,c,p.light);timber(q,48,230,48,790,8,c,p.light);timber(q,96,230,96,790,8,c,p.light);timber(q,0,254,110,246,12,c,p.light)})})],
  wagons:[afar((g,w,r,p)=>{const c=mix(p.wood[1],p.mist,.55);timber(g,0,HOR-26,w,HOR-26,5,c,p.light);for(let i=0;i<50;i++)trestle(g,(i+.5)*w/50,HOR-24,HOR+10,12,p,c,p.light,{tiers:1,wet:.5});rowsOfPosts(g,w,r,p,17,(q,i,z)=>cart(q,0,HOR-28,30+z()*10,p,c,mix(p.cloth[i%3],p.mist,.35),z))}),
   L(.12,2200,(g,w,r,p)=>{const c=mix(p.wood[1],p.tone[1],.3),y=430;for(let i=0;i<11;i++)trestle(g,(i+.5)*w/11,y+8,640,96,p,c,p.light,{tiers:2});timber(g,0,y+6,w,y+6,20,c,p.light);timber(g,0,y+22,w,y+22,8,mix(c,p.tone[3],.4),p.light);for(let i=0;i<w/22;i++)stroke(g,alpha(p.tone[3],.4),1,i*22,y-3,i*22,y+15);rowsOfPosts(g,w,r,p,6,(q,i,z)=>{if(i%3===1){timber(q,-90,y,-88,y-126,8,c,p.light);timber(q,100,y,98,y-118,8,c,p.light);linen(q,-88,y-122,98,y-114,14,p.cloth.slice(0,4),p,z,{wind:.7,size:1.15})}else cart(q,0,y-3,150+z()*40,p,mix(c,p.wood[0],.4),p.cloth[i%4],z)});wash(g,w,r,p,[[650,70,.45]])}),
   L(.36,2600,(g,w,r,p)=>{const c=mix(p.wood[2],p.tone[2],.35);around(g,w,420,420,q=>{timber(q,-170,840,-160,190,20,c,p.light);timber(q,220,840,214,230,20,c,p.light);linen(q,-160,206,214,244,36,p.cloth,p,dice(8),{wind:.75,size:1.7});for(const d of [-160,214])timber(q,d-34,d<0?206:246,d+34,d<0?202:240,9,c,p.light)});around(g,w,1500,200,q=>{timber(q,0,840,0,120,20,c,p.light);const x=8,y=150;q.fillStyle=mix(p.cloth[1],p.tone[2],.2);q.beginPath();q.moveTo(x,y-26);q.quadraticCurveTo(x+80,y-40,x+190,y+16);q.lineTo(x+186,y+42);q.quadraticCurveTo(x+80,y+24,x,y+28);q.fill();for(const k of [.3,.62])poly(q,mix(p.cloth[2],p.tone[1],.15),x+190*k,y-32+k*36,x+190*k+30,y-28+k*40,x+190*k+30,y+30+k*8,x+190*k,y+26+k*10)});around(g,w,2150,200,q=>{timber(q,0,840,0,330,18,c,p.light);for(const [y,s] of [[352,1],[404,-1],[456,1]])poly(q,mix(p.wood[1],p.tone[2],.35),-60*s,y,60*s,y-6,88*s,y+16,60*s,y+38,-60*s,y+36)})})],
  party:[afar((g,w,r,p)=>rowsOfPosts(g,w,r,p,18,(q,i,z)=>{const h=30+z()*30;hut(q,0,HOR+2,16+z()*8,h,p,mix(p.tone[1],p.mist,.3),{a:(z()-.5)*.1,roof:floor(z()*4),r:z,lit:.9,porch:0});garland(q,0,HOR-h-12,110,HOR-h-8,12,p,z,{n:7,k:2.2})})),
   L(.13,2200,(g,w,r,p)=>{const c=mix(p.wood[1],p.tone[2],.5),y=560;for(let i=0;i<10;i++)trestle(g,(i+.5)*w/10,y+8,700,90,p,c,p.light,{tiers:1});timber(g,0,y+8,w,y+8,18,c,p.light);const n=8;for(let i=0;i<n;i++){const x=(i+.5)*w/n,h=250+hash(i)*60;around(g,w,x,520,q=>{const z=dice(i+3);timber(q,0,y,0,y-h,11,c,p.light);garland(q,0,y-h+8,w/n,y-250-hash((i+1)%n)*60+8,64,p,z,{n:9,k:8.5,col:[p.lamp,p.lamp,p.cloth[0],p.cloth[1]]});if(i%2){timber(q,50,y-38,210,y-38,9,mix(c,p.light,.3),p.light);for(const d of [64,196])timber(q,d,y-36,d,y,7,c,p.light);for(let j=0;j<4;j++)mite(q,60+j*48,y-14,58+z()*8,mix(p.tone[3],p.tone[2],z()*.4),z()>.6)}else for(let j=0;j<3;j++)mite(q,70+j*44,y,62,mix(p.tone[3],p.tone[2],z()*.5),z()>.4)})}wash(g,w,r,p,[[600,80,.4]])}),
   L(.36,2400,(g,w,r,p)=>{const c=mix(p.wood[2],p.tone[3],.4);for(let i=0;i<4;i++){const x=i*w/4+90,h=[120,60,140,80][i];around(g,w,x,900,q=>{const z=dice(i+60);if(i%2===0)timber(q,0,840,0,h-20,20,c,p.light);garland(q,0,h,w/4,[120,60,140,80][(i+1)%4],90,p,z,{n:9,k:i%2?17:20,flags:i%2,col:p.cloth})})}})],
  under:[L(.03,2000,(g,w,r,p)=>{boil(g,w,r,p,{y:560,rows:16});for(let i=0;i<26;i++){const x=(i+.5)/26*w;around(g,w,x,90,q=>{trestle(q,0,150,566+(i%2)*10,54,p,mix(p.tone[0],p.mist,.35),p.light,{tiers:5,wet:.8})})}for(const y of [140,170])timber(g,0,y,w,y,14,mix(p.tone[0],p.mist,.2),p.light);wash(g,w,r,p,[[560,60,.6],[400,130,.4],[230,120,.25]])}),
   L(.13,2200,(g,w,r,p)=>{const c=mix(p.tone[1],p.wood[1],.35);for(let i=0;i<7;i++){const x=(i+.5)/7*w;around(g,w,x,160,q=>{timber(q,-54,60,-66,650,24,c,p.light);timber(q,54,60,66,650,24,c,p.light);timber(q,-58,240,62,420,13,mix(c,p.tone[3],.3),p.light);timber(q,58,240,-62,420,13,mix(c,p.tone[3],.2),p.light);timber(q,-72,236,72,236,15,c,p.light);timber(q,-74,430,74,430,15,c,p.light);foam(q,0,652,110,p)})}timber(g,0,70,w,70,44,c,p.light);timber(g,0,120,w,120,18,mix(c,p.tone[3],.3),p.light)
    rowsOfPosts(g,w,r,p,7,(q,i,z)=>{const y=250+z()*110,k=70+z()*26,c2=mix(p.cloth[i%4],p.tone[1],.45);for(const d of [-1,1])stroke(q,p.tone[3],2,d*k*.7,110,d*k*.62,y);if(i%3===2){q.save();q.translate(0,y-50);q.scale(1,-1);hut(q,0,0,k,k*1.2,p,c2,{roof:i,r:z,lit:1,smoke:0,porch:0});q.restore()}else{timber(q,-k,y+80,k,y+80,11,c,p.light);for(let j=0;j<6;j++)poly(q,mix(p.cloth[j%2?1:i%4],p.tone[1],.4),-k*.9+j*k*.3,y,-k*.6+j*k*.3,y,-k*.62+j*k*.31,y+24,-k*.95+j*k*.31,y+24);for(let j=0;j<3;j++)mite(q,-40+j*40,y+76,48,p.tone[3],0);stroke(q,p.tone[3],2,-k*.9,y,-k*.96,y+80);stroke(q,p.tone[3],2,k*.9,y,k*.96,y+80)}for(let j=0;j<4;j++)glim(q,-60+j*40,y+(i%3===2?80:34)+sin(j*2)*10,7,[p.lamp,p.lamp,p.cloth[0],p.lamp][j],j)})}),
   L(.36,2400,(g,w,r,p)=>{const c=mix(p.tone[3],p.wood[2],.4);timber(g,0,24,w,24,74,c,p.light);for(let i=0;i<9;i++)around(g,w,(i+.4)/9*w,60,q=>{timber(q,0,-10,0,108,42,mix(c,p.tone[2],.25),p.light)});for(let i=0;i<4;i++)around(g,w,(i+.5)/4*w,420,q=>{const z=dice(i+22);if(i%2){q.strokeStyle=alpha(mix(p.wood[0],p.tone[2],.3),.8);q.lineWidth=2;for(let a=0;a<=12;a++){q.beginPath();q.moveTo(-210+a*35,96);q.quadraticCurveTo(-150+a*25,250+sin(a/12*PI)*60,-60+a*10,210+sin(a/12*PI)*130);q.stroke()}for(let b=1;b<8;b++){q.beginPath();q.moveTo(-210+b*17,96+b*18);q.quadraticCurveTo(0,150+b*40,210-b*17,96+b*18);q.stroke()}}else{for(let j=0;j<5;j++){const x=-150+j*70+z()*20,l=160+z()*210;stroke(q,mix(c,p.wood[0],.3),3.4,x,90,x+4,90+l);if(j%2)glim(q,x+4,104+l,17,j===1?p.lamp:p.cloth[0],j);else{q.strokeStyle=mix(c,p.wood[0],.3);q.lineWidth=5;q.beginPath();q.arc(x+4,104+l,13,0,TAU);q.stroke()}}}})})],
  lean:[afar((g,w,r,p)=>{timber(g,0,HOR-14,w,HOR-14,5,mix(p.tone[1],p.mist,.4),p.light);rowsOfPosts(g,w,r,p,30,(q,i,z)=>{trestle(q,0,HOR-14,HOR+12,16,p,mix(p.tone[1],p.mist,.4),p.light,{tiers:1,wet:.5});hut(q,0,HOR-15,18+z()*10,40+z()*60,p,mix(p.tone[0],p.mist,.2),{a:.05+(z()-.5)*.16,roof:floor(z()*4),r:z,porch:0,lit:p.night?.8:.1})})}),
   L(.13,2300,(g,w,r,p)=>{const c=mix(p.wood[1],p.tone[1],.4);for(let i=0;i<9;i++)trestle(g,(i+.5)*w/9,560,690,110,p,c,p.light,{tiers:1});rowsOfPosts(g,w,r,p,13,(q,i,z)=>{const k=80+z()*44,h=170+z()*170;hut(q,0,560,k,h,p,mix([p.cloth[0],p.wood[0],p.cloth[1],p.tone[1],p.cloth[3]][i%5],mix(p.tone[1],p.mist,.35),.5),{a:(i%3?.07:-.05)+(z()-.5)*.08,roof:floor(z()*4),r:z,lit:p.night?.75:.12})});timber(g,0,568,w,568,20,c,p.light);wash(g,w,r,p,[[600,70,.35]])}),
   L(.34,2700,(g,w,r,p)=>{const b=mix(p.wood[2],p.tone[3],.4);around(g,w,420,300,q=>hut(q,0,840,190,470,p,mix(p.tone[3],p.cloth[0],.22),{a:.1,roof:1,r:dice(4),lit:.75}));around(g,w,1280,520,q=>{timber(q,-30,840,34,150,20,b,p.light);timber(q,30,176,128,196,13,b,p.light);glim(q,116,226,22,p.lamp,1);garland(q,34,170,-430,250,60,p,dice(3),{n:9,k:13,flags:1,col:p.cloth})});around(g,w,2160,300,q=>{hut(q,0,840,150,390,p,mix(p.tone[3],p.cloth[1],.25),{a:-.09,roof:0,r:dice(6),lit:.75})})})],
  gale:[afar((g,w,r,p)=>{for(let i=0;i<9;i++){const x=(i+r()*.7)/9*w,k=120+r()*150;around(g,w,x,360,q=>surge(q,0,HOR+34,k*1.5,k*.32,p,dice(i+5)))}}),
   L(.13,2200,(g,w,r,p)=>{const c=mix(p.wood[1],p.tone[2],.5);rowsOfPosts(g,w,r,p,6,(q,i,z)=>{const y=620,a=(z()-.3)*46;if(i%2){trestle(q,0,y-190,y,90,p,c,p.light,{tiers:2,lean:-a});timber(q,-90,y-196+a*.3,120,y-196-a*.3,14,c,p.light);timber(q,30,y-196,36+a*.4,y-390,11,c,p.light);rag(q,36+a*.4,y-384,150,120,mix(p.cloth[i%3],p.tone[1],.25),p,z)}else{for(let j=0;j<3;j++)timber(q,j*40+z()*20,y-60-z()*110,j*40,y,13,c,p.light);foam(q,40,y,100,p)}});for(let i=0;i<6;i++){around(g,w,(i+.5+r()*.3)/6*w,420,q=>surge(q,0,690,360,110,p,dice(i+45)))}wash(g,w,r,p,[[600,90,.45]])}),
   L(.36,2500,(g,w,r,p)=>{const c=mix(p.wood[2],p.tone[3],.4);around(g,w,460,460,q=>{timber(q,30,840,-26,120,22,c,p.light);timber(q,-90,250,90,196,13,c,p.light);rag(q,-60,206,330,230,mix(p.cloth[0],p.tone[2],.34),p,dice(4));stroke(q,c,3,-26,124,120,300,190,520)});around(g,w,1700,460,q=>{timber(q,0,840,40,300,20,c,p.light);timber(q,190,840,240,420,20,c,p.light);timber(q,-20,470,300,410,16,c,p.light);rag(q,46,316,240,130,mix(p.cloth[1],p.tone[2],.34),p,dice(14))});for(let i=0;i<4;i++)around(g,w,(i+.7)/4*w,460,q=>surge(q,0,840,480,150,p,dice(i+85)))})],
  front:[afar((g,w,r,p)=>rowsOfPosts(g,w,r,p,9,(q,i,z)=>{const h=70+z()*50,c=mix(p.tone[1],p.mist,.35);beacon(q,0,HOR+10,h,15,p,c,{on:z()>.3});if(i%2)derrick(q,50,HOR+8,h*.9,-1,p,c,{load:0})})),
   L(.13,2200,(g,w,r,p)=>{const c=mix(p.wood[1],p.tone[1],.42),y=540;for(let i=0;i<13;i++)trestle(g,(i+.5)*w/13,y+8,680,84,p,c,p.light,{tiers:2});timber(g,0,y+8,w,y+8,16,mix(c,p.wood[0],.3),p.light);rowsOfPosts(g,w,r,p,6,(q,i,z)=>{if(i%3===0)beacon(q,0,y,290,62,p,mix(c,p.wood[0],.3),{ray:-280});else if(i%3===2){for(let a=0;a<4;a++)timber(q,-90+a*62,y,-90+a*62,y-190,8,mix(c,p.wood[0],.3),p.light);for(let b=0;b<3;b++)timber(q,-104,y-60-b*60,110,y-60-b*60,8,mix(c,p.wood[0],.3),p.light);timber(q,-90,y,96,y-190,6,c,p.light);timber(q,96,y,-90,y-190,6,c,p.light);for(let j=0;j<4;j++)glim(q,-90+j*62,y-204,5,p.lamp,1);mite(q,-30,y-64,40,p.tone[3],1);mite(q,40,y-124,40,p.tone[3],0)}});wash(g,w,r,p,[[620,80,.4]])}),
   L(.35,2600,(g,w,r,p)=>{const c=mix(p.wood[1],p.tone[3],.62);around(g,w,460,520,q=>beacon(q,0,860,720,120,p,c,{ray:-480}));around(g,w,1500,620,q=>derrick(q,0,860,800,-1,p,mix(p.wood[2],p.tone[3],.4),{lamp:1,load:.66}));around(g,w,2220,200,q=>{for(const x of [-70,70])timber(q,x,840,x,360,18,c,p.light);for(const y of [380,560])timber(q,-90,y,90,y,14,c,p.light);timber(q,-70,560,70,380,10,c,p.light);for(let j=0;j<4;j++)timber(q,-84+j*3,368-j*13,86-j*4,366-j*13,12,mix(c,p.wood[0],.3),p.light)})})],
  pier:[afar((g,w,r,p)=>rowsOfPosts(g,w,r,p,7,(q,i,z)=>{const k=26+z()*20;masonry(q,0,HOR-10-z()*10,k,34,p,z,[mix(p.stone[0],p.mist,.5),mix(p.stone[1],p.mist,.45),mix(p.stone[2],p.mist,.4)]);foam(q,0,HOR+24,k*.8,p,.6);if(i%2)hut(q,0,HOR-14,12,13,p,mix(p.tone[1],p.mist,.3),{r:z,porch:0,smoke:0})})),
   L(.11,2300,(g,w,r,p)=>{const all=[[260,520,170],[900,548,130],[1420,506,210],[2010,540,150]];all.forEach(([x,y,k],i)=>{const n=all[(i+1)%4],x1=n[0]+(i===3?w:0);around(g,w,x,900,q=>cable(q,20,y-96,x1-x-20,n[1]-96,34,p,2+i%2,17))});all.forEach(([x,y,k],i)=>around(g,w,x,260,q=>{const z=dice(i*7+3),f=.3;timber(q,20,y,20,y-104,8,mix(p.wood[1],p.tone[2],f),p.light);if(i!==1)hut(q,-k*.2,y+2,46,58,p,mix([p.cloth[2],0,p.cloth[1],p.cloth[3]][i]||p.wood[1],p.tone[1],.35),{r:z,roof:i,porch:0,lit:p.night?1:.2});else linen(q,-50,y-52,26,y-56,8,p.cloth,p,z,{size:.7,wind:.12});if(i===2)tuft(q,64,y,78,p,z);masonry(q,0,y,k,700-y,p,z,p.stone.map(c=>mix(c,p.tone[1],f)));foam(q,0,690,k*.7,p,.9)}));wash(g,w,r,p,[[720,60,.25]])}),
   L(.32,2700,(g,w,r,p)=>{const c=p.stone.map(v=>mix(v,p.tone[2],.4));around(g,w,500,420,q=>{const z=dice(9);timber(q,-90,600,-96,300,15,mix(p.wood[2],p.tone[2],.3),p.light);timber(q,-130,322,-60,312,9,mix(p.wood[2],p.tone[2],.3),p.light);tuft(q,70,590,250,p,z);masonry(q,0,586,330,260,p,z,c)});around(g,w,1700,420,q=>{const z=dice(19);timber(q,110,600,114,320,15,mix(p.wood[2],p.tone[2],.3),p.light);masonry(q,0,596,300,250,p,z,c);linen(q,-120,440,112,400,16,p.cloth,p,z,{size:1.5,wind:.12});timber(q,-120,600,-120,430,11,mix(p.wood[2],p.tone[2],.3),p.light)});around(g,w,500,1300,q=>cable(q,-96,316,1100+214,338,120,p,3,34))})],
  spur:[afar((g,w,r,p)=>rowsOfPosts(g,w,r,p,8,(q,i,z)=>{if(i%2){masonry(q,0,HOR-14,30,34,p,z,p.stone.map(c=>mix(c,p.mist,.4)));foam(q,0,HOR+20,26,p,.6)}else for(let j=0;j<4;j++)timber(q,j*13,HOR-10-z()*30,j*13,HOR+16,4,p.tone[0],p.light)})),
   L(.12,2200,(g,w,r,p)=>{const c=mix(p.wood[1],p.tone[2],.4),s=p.stone.map(v=>mix(v,p.tone[1],.35));for(const [x,y,k,n] of [[330,500,170,0],[1080,470,200,1],[1760,520,150,2]])around(g,w,x,420,q=>{const z=dice(n+4);masonry(q,0,y,k,690-y,p,z,s);foam(q,0,680,k*.7,p);for(const d of [-1,1]){timber(q,d*(k*.5+16),y-26,d*(k*.5+30),690,12,c,p.light)}timber(q,-k*.7,y-26,k*.62+n*60,y-30+n*6,12,c,p.light);for(let j=0;j<7;j++)stroke(q,p.tone[3],1.7,k*.42-9,y-20+j*17,k*.42+9,y-20+j*17);stroke(q,p.tone[3],1.7,k*.42-9,y-30,k*.42-9,y+96);stroke(q,p.tone[3],1.7,k*.42+9,y-30,k*.42+9,y+96);timber(q,-k*.4,y-26,-k*.4,y-120,8,c,p.light);glim(q,-k*.4+14,y-104,8,p.lamp,1);if(n===1)derrick(q,k*.2,y-30,190,1,p,c)});wash(g,w,r,p,[[660,70,.35]])}),
   L(.35,2600,(g,w,r,p)=>{const c=mix(p.wood[2],p.tone[3],.35);around(g,w,520,700,q=>derrick(q,0,860,860,1,p,c,{lamp:1,load:.66}));around(g,w,1720,300,q=>{for(const [x,y] of [[-130,400],[-20,330],[90,440],[200,380]]){timber(q,x,840,x+(x%3)*4,y,22,c,p.light);poly(q,mix(p.cloth[0],p.tone[2],.25),x+8,y+10,x+8,y+34,x+40,y+18)}timber(q,-150,560,210,540,14,c,p.light)})})]
 })
 // A hill of water with a torn white edge.
 function surge(g,x,y,w,h,p,r){
  g.fillStyle=fall(g,y-h,y+h*.8,mix(p.sea[1],p.sea[3],.22),p.sea[1],mix(p.sea[1],p.sea[2],.8));g.beginPath();g.moveTo(x-w,y+h);g.bezierCurveTo(x-w*.5,y+h*.5,x-w*.35,y-h*.9,x+w*.12,y-h);g.bezierCurveTo(x+w*.3,y-h*.98,x+w*.34,y-h*.62,x+w*.22,y-h*.5);g.bezierCurveTo(x+w*.3,y+h*.1,x+w*.6,y+h*.6,x+w,y+h);g.fill()
  for(let i=0;i<14;i++){const k=i/14;g.globalAlpha=.35;stroke(g,i%3?p.sea[3]:p.sea[2],1+h*.012,x+w*(.14-k*.12),y-h*(.9-k*.1),x-w*(.2+k*.22),y-h*(.4-k*.4),x-w*(.42+k*.42),y+h*(.62+k*.2))}g.globalAlpha=1
  for(let i=0;i<16;i++){const k=i/15,a=x-w*.3+k*w*.56,b=y-h*(.45+.58*sin(min(1,k*1.25)*PI/2));soft(g,a,b,w*.09,h*.16,p.sea[3],.55);g.globalAlpha=.9;dab(g,a,b+h*.03,w*(.03+r()*.05),h*(.03+r()*.05),-.5+k*.7,p.sea[3])}g.globalAlpha=1;for(let i=0;i<12;i++){g.fillStyle=p.sea[3];g.globalAlpha=.7;g.beginPath();g.arc(x+w*(.1+r()*.4),y-h*(.8+r()*.6),1+r()*h*.02,0,TAU);g.fill()}g.globalAlpha=1
 }
 // Canvas torn from its ropes.
 function rag(g,x,y,w,h,c,p,r){
  const n=9,edge=[];for(let i=0;i<=n;i++)edge.push([x+w*(.5+r()*.5)-(i%2)*w*.22,y-h*.12+h*i/n]);g.fillStyle=(()=>{const q=g.createLinearGradient(x,0,x+w,0);q.addColorStop(0,mix(c,p.dark,.25));q.addColorStop(.4,mix(c,p.light,.22));q.addColorStop(1,c);return q})();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.3,y-h*.3,...edge[0]);for(let i=1;i<=n;i++)g.lineTo(...edge[i]);g.quadraticCurveTo(x+w*.3,y+h*1.1,x+w*.02,y+h*.7);g.fill();for(let i=1;i<5;i++)stroke(g,alpha(p.dark,.3),w*.008,x,y+h*.16*i,x+w*.3,y+h*(.2*i-.16),x+w*.6,y+h*.2*i)
 }
 // A small tree that has seen a lot of weather.
 function tuft(g,x,y,h,p,r){const c=mix(p.wood[2],p.tone[2],.3);timber(g,x,y+4,x+h*.06,y-h*.5,h*.06,c,p.light);timber(g,x+h*.03,y-h*.34,x-h*.18,y-h*.6,h*.036,c,p.light);timber(g,x+h*.05,y-h*.42,x+h*.26,y-h*.64,h*.036,c,p.light);const m=p.moss||p.turf;for(const [a,b,k] of [[.02,-.8,.34],[-.24,-.66,.24],[.3,-.7,.25]])crown(g,x+a*h,y+b*h,k*h,k*h*.72,[mix(m[3]||m[0],p.tone[3],.3),m[0],m[1],m[2]],r,190,h*.03+1)}

 // ---- The great thing of every place, painted once in the middle of the way. Centre 1100, water at the horizon 452.
 const bridge=(g,p,o)=>recede(g,p,{col:p.tone[2],...o})
 Object.assign(grand,{
  tail(g,p,r){const c=mix(p.wood[1],p.tone[2],.5);bridge(g,p,{x0:2700,y0:-40,w0:900,vx:560,bend:-120,col:c,leg:150,bare:s=>s<.3,top(g,x,y,s,q,i){if(i%3===0&&s>.32)hut(g,x,y,90*s,(110+hash(i)*60)*s,p,mix(q,p.wood[0],.2),{r:dice(i),roof:i,a:(hash(i)-.5)*.08})}});const x=1176,y=300;derrick(g,x,y+6,190,-1,p,mix(c,p.tone[3],.4));for(let j=0;j<3;j++)timber(g,x-70-j*16,y+8+j*5,x+40,y-6,7,c,p.light);poly(g,p.cloth[0],x+12,y-196,x+12,y-172,x+44,y-188);for(const d of [-26,30])mite(g,x+d,y+2,30,p.tone[3],d>0)},
  wagons(g,p,r){const c=mix(p.wood[1],p.tone[1],.38);bridge(g,p,{x0:-300,y0:60,w0:860,vx:1720,bend:160,col:c,leg:150,step:.13,top(g,x,y,s,q,i){if(i%2===0)cart(g,x+20*s,y+4*s,210*s,p,mix(q,p.wood[0],.3),mix(p.cloth[(i/2)%4],p.mist,.5*(1-s)),dice(i))}})},
  party(g,p,r){const c=mix(p.wood[1],p.tone[2],.35),x=1100;for(let i=-3;i<4;i++)trestle(g,x+i*150,560,700,100,p,c,p.light,{tiers:1});timber(g,x-520,560,x+520,560,22,c,p.light);soft(g,x,330,520,330,p.lamp,.45);timber(g,x,556,x,20,20,c,p.light);
   for(const [y,k] of [[430,250],[318,176]]){timber(g,x-k,y,x+k,y,13,c,p.light);for(let j=-2;j<=2;j++)timber(g,x+j*k*.46,y,x+j*k*.46,y+(k>200?124:106),9,c,p.light);for(let j=0;j<13;j++){const a=x-k*1.06+j*k*2.12/13;poly(g,mix(p.cloth[j%2?2:0],p.tone[1],.2),a,y-46,a+k*2.12/13,y-46,a+k*2.2/13,y+4,a+k*1.08/13,y+16,a,y+4)}poly(g,mix(p.cloth[1],p.tone[1],.22),x-k*1.06,y-44,x-k*.3,y-84,x+k*.3,y-84,x+k*1.06,y-44)}
   for(let j=0;j<9;j++)mite(g,x-200+j*50,430,44,p.tone[3],j%3===1);for(let j=0;j<12;j++)mite(g,x-420+j*76,552,54,mix(p.tone[3],p.tone[2],.3),j%2)
   for(const d of [-1,1])for(let i=0;i<4;i++)garland(g,x,36+i*18,x+d*(560-i*60+i*i*8),[250,400,520,556][i],70+i*12,p,dice(i+d*3+9),{n:12,k:8.5,col:[p.lamp,p.lamp,p.cloth[0],p.cloth[1]]});poly(g,p.cloth[0],x+8,16,x+8,52,x+84,30)},
  under(g,p){const X=1100,Y=520,all=[];for(let i=11;i>=0;i--)all.push(1/(1+i*.42));soft(g,X,Y-20,330,260,p.sun[3],.9);all.forEach((s,i)=>{const c=mix(p.tone[2],mix(p.mist,p.sky[3],.4),(1-s)**1.2*.9),k=640*s,top=Y-470*s,b=90*s,low=Y+190*s;if(i<all.length-1){const n=all[i+1];for(const d of [-1,-.5,0,.5,1])poly(g,mix(c,p.tone[3],.25),X+d*k-14*s,top,X+d*k+14*s,top,X+d*640*n+14*n,Y-470*n,X+d*640*n-14*n,Y-470*n)}for(const d of [-1,1]){timber(g,X+d*k,top,X+d*k*1.08,low,64*s,c,p.light);timber(g,X+d*k,top+250*s,X+d*k*.52,top+18*s,34*s,mix(c,p.tone[3],.2),p.light);foam(g,X+d*k*1.08,low,90*s,p,.8)}timber(g,X-k*1.3,top,X+k*1.3,top,b,c,p.light);if(i%2&&s<.9)for(const d of [-.4,.15,.5]){stroke(g,p.tone[3],max(.7,2.4*s),X+d*k,top,X+d*k,top+110*s);glim(g,X+d*k,top+126*s,17*s,p.lamp,i)}})},
  lean(g,p,r){const c=mix(p.wood[1],p.tone[2],.3);for(let i=-3;i<4;i++)trestle(g,1100+i*160,600,730,120,p,c,p.light,{tiers:1,lean:14});timber(g,520,612,1690,588,26,c,p.light);const set=[[640,150,330,-.07,0],[1590,160,300,.1,2],[790,130,450,.1,1],[1440,150,400,.05,3],[930,120,340,-.09,3],[1300,130,470,.13,0]];set.forEach(([x,w,h,a,f],i)=>hut(g,x,602-(x-1100)*.02,w,h,p,mix([p.cloth[0],p.wood[0],p.cloth[1],p.tone[0],p.cloth[3],p.cloth[0]][i],p.tone[2],.16),{a,roof:f,r:dice(i+3),lit:p.night?.8:.14}))
   g.save();g.translate(1110,600);g.rotate(.085);const t=mix(c,p.tone[3],.25);trestle(g,0,-420,0,130,p,t,p.light,{wet:0,tiers:4,beam:16});timber(g,-86,-420,86,-420,20,t,p.light);for(const d of [-56,56])timber(g,d,-420,d*.9,-520,12,t,p.light);poly(g,mix(p.cloth[0],p.tone[2],.3),-90,-514,0,-600,92,-514);stroke(g,p.tone[3],4,0,-514,0,-490);g.fillStyle=mix(p.cloth[1],p.tone[3],.35);if(p.name)curve(g,mix(p.lamp,p.tone[2],.5),-30,-440,-22,-490,0,-492,22,-490,30,-440);stroke(g,t,5,0,-600,0,-640);g.restore();garland(g,1150,30,700,150,60,p,r,{n:14,k:9,flags:1,col:p.cloth});garland(g,1160,30,1560,220,60,p,r,{n:13,k:9,flags:1,col:p.cloth})},
  gale(g,p,r){const c=mix(p.wood[1],p.tone[2],.55);surge(g,1500,560,620,260,p,dice(4));bridge(g,p,{x0:-420,y0:80,w0:880,vx:1660,bend:-200,col:c,leg:150,bare:s=>s<.42&&s>.3,top(g,x,y,s,q,i){if(i%2){timber(g,x,y,x-26*s,y-210*s,13*s,q,p.light);rag(g,x-24*s,y-200*s,150*s,100*s,mix(p.cloth[i%3],q,.3),p,dice(i))}}});surge(g,760,690,560,220,p,dice(8));surge(g,1330,760,520,230,p,dice(18))},
  front(g,p,r){const c=mix(p.wood[1],p.tone[1],.4),y=330;for(let i=0;i<8;i++)trestle(g,60+i*158,y+8,600,118,p,c,p.light,{tiers:3});timber(g,-40,y+6,1330,y+6,24,mix(c,p.wood[0],.3),p.light);timber(g,-40,y+26,1240,y+26,9,c,p.light);for(let i=0;i<60;i++)stroke(g,alpha(p.tone[3],.4),1.4,-40+i*22,y-5,-40+i*22,y+17);for(const [a,b] of [[1320,250],[1420,190],[1500,140]]){timber(g,a,600,a,600-b,15,c,p.light);foam(g,a,602,30,p)}
   for(let i=0;i<4;i++)timber(g,1230+i*14,y+4-i*9,1470+i*26,y+4-i*9,8,mix(c,p.wood[0],.5),p.light);beacon(g,1010,y,320,86,p,mix(c,p.tone[3],.15),{ray:-520});derrick(g,1210,y,300,1,p,mix(c,p.tone[3],.15),{lamp:1});for(let j=0;j<4;j++){const x=420+j*110;for(const d of [0,70])timber(g,x+d,y,x+d,y-120-hash(j)*60,8,c,p.light);timber(g,x-8,y-60,x+80,y-60,7,c,p.light);timber(g,x-8,y-118,x+80,y-118,7,c,p.light);timber(g,x,y,x+70,y-118,5,c,p.light)}beacon(g,300,y,240,60,p,c,{ray:-300});for(let j=0;j<9;j++)mite(g,480+j*92,y-6,30,p.tone[3],j%3===0);for(let j=0;j<10;j++)glim(g,60+j*128,y-16,5,p.lamp,1)},
  pier(g,p,r){const c=mix(p.wood[1],p.tone[2],.5),arc=x=>({s:1-.42*((x-1100)/1100)**2,y:0}),deck=x=>HOR-300*arc(x).s,sea=x=>HOR+100*arc(x).s,n=25
   for(let i=0;i<=n;i++){const x=i*GRAND/n+(i%2)*6,s=arc(x).s,y=deck(x);trestle(g,x,y+16*s,sea(x),66*s,p,mix(c,p.mist,.55*(1-s)),p.light,{tiers:5,beam:9*s})}
   for(const [o,m] of [[14,17],[34,8],[110,7],[190,6]]){for(let i=0;i<40;i++){const a=i*55,b=a+55.5,s=arc(a).s;timber(g,a,deck(a)+o*s,b,deck(b)+o*arc(b).s,m*s,mix(o>100?c:mix(c,p.wood[1],.3),p.mist,.6*(1-s)),p.light)}}
   for(let i=0;i<74;i++){const x=(i+r()*.8)/74*GRAND,s=arc(x).s,z=dice(i+2),y=deck(x)+4,q=mix([p.cloth[2],p.wood[1],p.cloth[1],p.tone[1],p.cloth[3]][i%5],p.tone[1],.4),f=mix(q,p.mist,.6*(1-s));if(i%9===4)cart(g,x,y,54*s,p,f,mix(p.cloth[0],p.mist,.3),z);else if(i%13===7)beacon(g,x,y,120*s,20*s,p,f,{on:p.night});else hut(g,x,y,(20+z()*12)*s,(30+z()*62)*s,p,f,{a:(z()-.5)*.08,roof:floor(z()*4),r:z,lit:p.night?.85:.1,porch:0})}
   for(let i=0;i<7;i++){const x=300+i*260+r()*60;linen(g,x,deck(x)+44,x+66,deck(x+66)+44,6,p.cloth,p,dice(i),{size:.42,wind:.2});stroke(g,p.tone[2],1.2,x+120,deck(x)+20,x+122,deck(x)+130+r()*70);basket(g,x+122,deck(x)+130,9,p,p.wood[1])}for(let i=0;i<40;i++){const x=r()*GRAND;soft(g,x,sea(x)-4,90+r()*90,20,p.mist,.35)}},
  spur(g,p,r){const c=mix(p.wood[1],p.tone[2],.4),s=p.stone.map(v=>mix(v,p.tone[1],.2));bridge(g,p,{x0:-520,y0:40,w0:900,vx:1430,bend:260,col:c,leg:150,step:.15,from:.95,to:.3,top(g,x,y,k,q,i){if(i%2===0&&k>.4)hut(g,x,y,100*k,(120+hash(i)*80)*k,p,mix(q,p.cloth[i%3],.2),{r:dice(i+4),roof:i,lit:p.night?.9:.5})}})
   masonry(g,1180,392,300,230,p,dice(6),s);foam(g,1180,620,230,p);timber(g,930,340,1180,372,20,c,p.light);for(const [x,y,h] of [[1380,470,150],[1470,460,130],[1552,462,110],[1626,458,94],[1692,460,80],[1750,458,66]]){timber(g,x,y+h*.6,x,y-h*.7,h*.085,c,p.light);foam(g,x,y+h*.6,h*.18,p)}derrick(g,1240,396,320,1,p,mix(c,p.tone[3],.3),{lamp:1});for(let j=0;j<5;j++){const x=1090+j*22;stroke(g,p.tone[3],1.6,x,402,x,402)}timber(g,1062,300,1062,560,6,c,p.light);timber(g,1086,300,1086,560,6,c,p.light);for(let j=0;j<13;j++)timber(g,1062,310+j*19,1086,310+j*19,4,c,p.light);for(let j=0;j<4;j++)mite(g,1120+j*46,392,38,p.tone[3],j===1);glim(g,1150,330,9,p.lamp,1);timber(g,1150,392,1150,320,5,c,p.light)}
 })
 // Washes of uneven colour, a breath of mist and the tooth of the paper.
 function finish(g,w,p,near,r){
  over(g,'source-atop',()=>{const a=[.04,.1,.05,.1][near];g.fillStyle=fall(g,60,700,alpha(p.mist,a*.3),alpha(p.mist,a*1.4));g.fillRect(0,0,w,840);for(let i=0;i<44;i++){const x=r()*w,y=r()*760,q=60+r()*200,lit=r()>.5;around(g,w,x,q,c=>soft(c,0,y,q,q*.6,lit?p.light:p.tone[3],lit?.15:.17))}});paper(g,w,840,near===2?.07:.1,1.2)
 }
 // Things standing on the deck step back into the air, so that people stay in front of them.
 const recess=(g,w,h,p)=>{over(g,'source-atop',()=>{g.fillStyle=fall(g,0,h,alpha(mix(p.mist,p.tone[1],.4),.22),alpha(mix(p.mist,p.tone[2],.6),.34));g.fillRect(0,0,w,h)});paper(g,w,h,.1)}

 // ---- Timber and stone under the feet
 const slabs={
  deck(g,p,r){
   const [lit,mid,deep]=p.wood,y=LIFT,shut=mix(deep,p.dark,.4);g.fillStyle=fall(g,y+10,y+44,shut,deep);g.fillRect(0,y+8,GW,36)
   // The long beams, bolted end to end.
   for(let i=0;i<GW/240;i++){const x=i*240;g.fillStyle=fall(g,y+17,y+37,mix(mid,lit,.12),mix(mid,deep,.55));g.fillRect(x+1,y+17,238,20);g.fillStyle=alpha(lit,.5);g.fillRect(x+1,y+17,238,1.8);for(let j=0;j<16;j++){g.globalAlpha=.3;stroke(g,r()>.5?deep:lit,.8+r()*1.3,x+r()*200,y+21+r()*13,x+20+r()*216,y+21+r()*13)}g.globalAlpha=1;g.fillStyle=shut;g.fillRect(x-13,y+18,26,18);for(const b of [-8,8]){g.fillStyle=mix(lit,shut,.35);g.beginPath();g.arc(x+b,y+27,2.3,0,TAU);g.fill()}}
   for(let i=0;i<GW/80;i++){const x=i*80+30;g.fillStyle=mix(mid,deep,.4);g.fillRect(x,y+31,20,13);g.fillStyle=alpha(lit,.4);g.fillRect(x,y+31,20,1.5);g.strokeStyle=alpha(deep,.7);g.lineWidth=1;g.beginPath();g.arc(x+10,y+38,4,0,TAU);g.stroke()}
   // Planks, end on. Every one has been walked on for a long time.
   for(let x=0;x<GW;){const w=min(GW-x,24+r()*16),d=r()*1.8,c=mix(mix(mid,lit,.25+r()*.5),r()>.8?p.cloth[floor(r()*3)]:mid,.25);g.fillStyle=fall(g,y,y+17,mix(c,lit,.35),c,mix(c,deep,.5));g.beginPath();g.moveTo(x+.8,y+2+d);g.quadraticCurveTo(x+1,y+d,x+3.5,y+d);g.lineTo(x+w-3.5,y+d*.6);g.quadraticCurveTo(x+w-.8,y+d*.6,x+w-.8,y+2.4);g.lineTo(x+w-.8,y+15+r()*3);g.lineTo(x+.8,y+15+r()*2.6);g.fill();g.save();g.clip();for(let j=0;j<4;j++){g.globalAlpha=.32;g.strokeStyle=deep;g.lineWidth=.9;g.beginPath();g.arc(x+w*(.2+r()*.6),y+20+r()*8,8+j*4,PI*1.1,PI*1.9);g.stroke()}g.restore();g.globalAlpha=1;g.fillStyle=alpha(p.light,.5+r()*.4);g.fillRect(x+2,y+d*.8,max(1,w-4),1.8+r());x+=w}
   // Below the deck: a crib of logs, seen only on high steps.
   for(let j=0;j<11;j++){const v=y+44+j*24;g.fillStyle=fall(g,v,v+24,mix(mid,lit,.1),mid,mix(deep,p.dark,.3));g.fillRect(0,v,GW,24);for(let i=0;i<34;i++){g.globalAlpha=.22;const a=i*36;stroke(g,r()>.5?deep:lit,.8+r()*1.8,a,v+4+r()*17,a+20+r()*40,v+4+r()*17)}g.globalAlpha=1;for(let i=0;i<GW/200;i++){const a=i*200+(j%2)*100+10;g.fillStyle=mix(mid,lit,.3);g.beginPath();g.arc(a,v+12,10,0,TAU);g.fill();g.strokeStyle=alpha(deep,.6);g.lineWidth=1.3;for(const k of [8,4.6,1.6]){g.beginPath();g.arc(a,v+12,k,0,TAU);g.stroke()}}}
   g.fillStyle=fall(g,y+44,y+300,alpha(p.dark,.1),alpha(p.dark,.55));g.fillRect(0,y+44,GW,260);paper(g,GW,400,.1)
  },
  quay(g,p,r){
   const [lit,mid,deep]=p.stone,y=LIFT;g.fillStyle=fall(g,y,y+300,mid,mix(mid,deep,.7),deep);g.fillRect(0,y,GW,300)
   for(let j=0,v=y;j<9;j++){const h=j?36:20;for(let a=0;a<GW;){let w=56+r()*76;if(GW-a-w<56)w=GW-a;const b=a+(j%2)*40;a+=w;const c=mix(mix(lit,mid,.25+r()*.75),deep,j*.075+r()*.12),n=dice(floor(r()*9999));around(g,GW,b+w/2,w,q=>{q.fillStyle=fall(q,v,v+h,mix(c,p.light,.14),c,mix(c,deep,.35));q.beginPath();q.roundRect?q.roundRect(-w/2+1.4,v+1.4,w-2.8,h-2.6,5):q.rect(-w/2+1.4,v+1.4,w-2.8,h-2.6);q.fill();for(let i=0;i<7;i++){q.globalAlpha=.24;dab(q,(n()-.5)*w*.8,v+4+n()*(h-9),4+n()*15,1+n()*2.4,(n()-.5)*.6,n()>.5?p.light:deep)}q.globalAlpha=.55;q.fillStyle=p.light;q.fillRect(-w/2+5,v+2,w-11,1.3);q.globalAlpha=1})}v+=h}
   for(let i=0;i<30;i++){const x=r()*GW,l=20+r()*90,b=6+r()*16;around(g,GW,x,40,q=>{q.fillStyle=fall(q,y,y+l,alpha(p.moss[0],.85),alpha(p.moss[3],0));q.beginPath();q.moveTo(-b,y);q.quadraticCurveTo(-b*.4,y+l*.6,0,y+l);q.quadraticCurveTo(b*.5,y+l*.5,b,y);q.fill()})}
   for(const [c,o,m] of [[p.moss[0],7,3],[p.moss[1],3,1.5]]){g.fillStyle=c;g.beginPath();g.moveTo(0,y+o);for(let x=0;x<=GW;x+=6)g.lineTo(x,y-1.4+sin(x/GW*TAU*17)*.6);for(let x=GW;x>=0;x-=6)g.lineTo(x,y+o+sin(x/GW*TAU*15)*m+sin(x/GW*TAU*43)*m*.7);g.fill()}
   for(let i=0;i<26;i++){const x=r()*GW;grass(g,26,r,()=>y+1,9+r()*12,p.moss,7,x)}for(let i=0;i<24;i++){g.fillStyle=i%3?'#fff6d8':p.cloth[2];g.globalAlpha=p.night?.4:.9;const x=r()*GW;g.beginPath();g.arc(x,y-5-r()*9,1.5+r(),0,TAU);g.fill()}g.globalAlpha=1;g.fillStyle=fall(g,y+20,y+300,alpha(p.dark,0),alpha(p.dark,.5));g.fillRect(0,y+20,GW,300);paper(g,GW,400,.1)
  }
 }
 // The leg under the deck: standing in the sea, green at the waterline.
 function paintPile(g,p){const c=mix(p.wood[1],p.wood[2],.45),lit=mix(p.wood[0],p.light,.3);trestle(g,110,0,520,150,p,c,lit,{tiers:4,beam:25,wet:0});for(const d of [-1,1])for(let i=0;i<4;i++)stroke(g,mix(p.wood[0],p.wood[2],.4),3,110+d*58-15,24+i*6,110+d*58+15,27+i*6);g.save();g.globalCompositeOperation='source-atop';g.fillStyle=fall(g,0,300,alpha(p.dark,.5),alpha(p.dark,.05),alpha(p.sea[1],.3));g.fillRect(0,0,220,540);g.restore();paper(g,220,540,.1)}

 // ---- What stands on the deck behind people, in world units
 const wood2=p=>mix(p.wood[1],p.tone[2],.25)
 const stack=(g,x,y,w,n,p,r)=>{for(let i=0;i<n;i++)timber(g,x-w/2+r()*w*.08,y-7-i*13,x+w/2-r()*w*.08,y-7-i*13,12,mix(wood2(p),p.wood[0],r()*.5),p.light);for(const d of [-.3,.3])stroke(g,p.wood[2],3,x+d*w,y,x+d*w,y-n*13)}
 const ladder=(g,x0,y0,x1,y1,w,p)=>{const c=mix(p.wood[1],p.wood[0],.3),n=round(hypot(x1-x0,y1-y0)/22);for(let i=1;i<n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;timber(g,x-w/2,y,x+w/2,y,5,c,p.light)}for(const d of [-.5,.5])timber(g,x0+d*w,y0,x1+d*w,y1,7,c,p.light)}
 const keg=(g,x,y,k,p,c)=>{g.fillStyle=(()=>{const q=g.createLinearGradient(x-k,0,x+k,0);q.addColorStop(0,mix(c,p.wood[2],.6));q.addColorStop(.6,c);q.addColorStop(1,mix(c,p.light,.4));return q})();g.beginPath();g.moveTo(x-k*.72,y);g.quadraticCurveTo(x-k*1.05,y-k*1.15,x-k*.72,y-k*2.3);g.lineTo(x+k*.72,y-k*2.3);g.quadraticCurveTo(x+k*1.05,y-k*1.15,x+k*.72,y);g.fill();for(const h of [.4,1.9])stroke(g,p.wood[2],k*.12,x-k*.9,y-k*h,x+k*.9,y-k*h);stroke(g,alpha(p.light,.7),k*.07,x-k*.68,y-k*2.28,x+k*.68,y-k*2.28)}
 const pole=(g,x,y,h,p,k=10)=>timber(g,x,y,x,y-h,k,wood2(p),p.light)
 Object.assign(kits,{
  tail:p=>[S(340,130,(g,r,p)=>{stack(g,160,126,270,5,p,r);g.strokeStyle=mix(p.wood[0],p.wood[2],.3);g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.ellipse(280,116-i*6,26,8,0,0,TAU);g.stroke()}}),S(260,420,(g,r,p)=>{timber(g,40,416,130,30,13,wood2(p),p.light);timber(g,220,416,130,30,13,wood2(p),p.light);timber(g,72,270,188,270,10,wood2(p),p.light);g.fillStyle=p.wood[2];g.beginPath();g.arc(130,64,15,0,TAU);g.fill();g.strokeStyle=p.light;g.lineWidth=1.6;g.beginPath();g.arc(130,64,10,PI,TAU);g.stroke();for(const d of [-13,13])stroke(g,p.wood[2],2.4,130+d,66,130+d*.6,330);poly(g,p.wood[2],116,330,144,330,138,356,122,356);poly(g,p.cloth[0],134,20,134,44,164,30)}),S(220,330,(g,r,p)=>{ladder(g,70,326,130,30,34,p);pole(g,160,326,200,p,13);stroke(g,p.wood[2],3,152,150,120,210,176,200);poly(g,p.cloth[0],166,130,166,156,198,142)})],
  wagons:p=>[S(380,350,(g,r,p)=>cart(g,170,346,250,p,wood2(p),mix(p.cloth[1],p.mist,.15),r)),S(420,260,(g,r,p)=>{pole(g,30,256,200,p);pole(g,390,256,190,p);linen(g,30,66,390,74,16,p.cloth,p,r,{wind:.7,size:1.6})}),S(260,130,(g,r,p)=>{for(const [x,k] of [[60,34],[126,30],[190,36]]){g.fillStyle=fall(g,126-k*2,126,mix(p.cloth[2],p.wood[0],.35),p.wood[1]);g.beginPath();g.ellipse(x,126-k*.8,k,k*.82,0,0,TAU);g.fill();stroke(g,p.wood[2],3,x-8,126-k*1.6,x+10,126-k*1.7);poly(g,p.wood[1],x-9,126-k*1.6,x,126-k*2.1,x+11,126-k*1.6)}}),S(300,300,(g,r,p)=>{pole(g,60,296,270,p,12);poly(g,mix(p.cloth[0],p.mist,.12),64,40,240,64,232,96,64,92);poly(g,mix(p.cloth[2],p.mist,.12),64,58,238,74,235,84,64,74);stack(g,190,296,170,3,p,r)})],
  party:p=>[S(400,280,(g,r,p)=>{pole(g,40,276,230,p);pole(g,360,276,230,p);garland(g,40,50,360,50,40,p,r,{n:6,k:13,col:[p.lamp,p.cloth[1]]});timber(g,80,214,320,214,10,wood2(p),p.light);poly(g,mix(p.cloth[2],p.tone[1],.18),76,210,324,210,316,246,270,238,222,250,174,238,126,250,84,240);for(let i=0;i<5;i++){g.fillStyle=mix(p.cloth[i%3],p.tone[1],.15);g.beginPath();g.ellipse(110+i*44,204,13,8,0,PI,0);g.fill()}for(const x of [96,304])pole(g,x,276,60,p,8)}),S(240,400,(g,r,p)=>{pole(g,60,396,370,p,12);for(let i=0;i<3;i++)garland(g,60,34+i*8,226,110+i*80,20,p,r,{n:4,k:10,flags:1,col:p.cloth});glim(g,60,20,16,p.lamp,0)}),S(300,140,(g,r,p)=>{keg(g,70,136,34,p,p.wood[1]);keg(g,146,136,32,p,mix(p.wood[1],p.cloth[0],.3));keg(g,108,66,28,p,p.wood[1]);glim(g,220,112,20,p.lamp,1)})],
  under:p=>[S(330,270,(g,r,p)=>{pole(g,40,266,220,p);pole(g,290,266,220,p);for(let i=0;i<7;i++){const a=24+i*40;poly(g,mix(p.cloth[i%2?1:0],p.tone[1],.3),a,42,a+40,42,a+42,84,a+21,94,a,84)}timber(g,24,40,306,40,9,wood2(p),p.light);timber(g,44,190,286,190,12,wood2(p),p.light);g.fillStyle=mix(p.wood[2],p.tone[2],.3);g.fillRect(56,196,220,64);for(let i=0;i<5;i++)keg(g,78+i*42,184,12+hash(i)*6,p,mix(p.cloth[i%4],p.wood[1],.4));for(const x of [90,170,250])glim(g,x,116,13,x===170?p.cloth[0]:p.lamp,x)}),S(200,700,(g,r,p)=>{ladder(g,60,696,66,0,38,p);for(const x of [130,160])stroke(g,wood2(p),5,x,0,x+6,520);glim(g,166,540,16,p.lamp,0)}),S(300,190,(g,r,p)=>{for(const x of [40,250])pole(g,x,186,160,p);g.strokeStyle=mix(p.wood[0],p.tone[1],.3);g.lineWidth=2;for(let a=0;a<=10;a++){g.beginPath();g.moveTo(40+a*21,30);g.quadraticCurveTo(50+a*19,120,60+a*17,150+sin(a/10*PI)*24);g.stroke()}for(let b=0;b<6;b++){g.beginPath();g.moveTo(40+b*4,30+b*23);g.quadraticCurveTo(145,50+b*29,250-b*4,30+b*23);g.stroke()}})],
  lean:p=>[...[0,1,2].map(i=>S(420,560,(g,r,p)=>hut(g,[190,220,200][i],556,[136,124,150][i],[250,310,220][i],p,mix([p.cloth[0],p.wood[0],p.cloth[1]][i],p.tone[1],.25),{a:[.06,-.05,.075][i],roof:i+[0,0,1][i],r,lit:p.night?.85:.2}))),S(170,310,(g,r,p)=>{timber(g,60,306,92,40,11,wood2(p),p.light);timber(g,90,46,136,54,8,wood2(p),p.light);glim(g,132,84,17,p.lamp,1);poly(g,p.wood[0],36,306,78,306,78,290)})],
  gale:p=>[S(400,360,(g,r,p)=>{timber(g,70,356,40,40,13,wood2(p),p.light);timber(g,300,356,320,200,13,wood2(p),p.light);stroke(g,p.wood[2],3,42,50,140,170,318,206);rag(g,46,70,230,150,mix(p.cloth[0],p.tone[1],.2),p,r)}),S(340,130,(g,r,p)=>{stack(g,150,126,230,3,p,r);timber(g,60,116,310,50,13,wood2(p),p.light);timber(g,120,124,330,96,12,wood2(p),p.light)}),S(220,420,(g,r,p)=>{timber(g,80,416,140,24,14,wood2(p),p.light);timber(g,96,120,196,100,8,wood2(p),p.light);stroke(g,p.wood[2],3,140,30,60,200,20,412);stroke(g,p.wood[2],3,190,102,204,180,180,250)})],
  front:p=>[S(340,370,(g,r,p)=>{for(const x of [40,170,300])pole(g,x,366,330,p);for(const y of [70,170,270])timber(g,20,y,322,y,9,wood2(p),p.light);timber(g,40,366,170,170,7,wood2(p),p.light);timber(g,170,170,300,366,7,wood2(p),p.light);for(let i=0;i<4;i++)timber(g,30+r()*20,58-i*11,280+r()*40,58-i*11,10,mix(p.wood[0],p.wood[1],r()),p.light);glim(g,300,190,13,p.lamp,1);glim(g,60,90,13,p.lamp,1)}),S(200,330,(g,r,p)=>{pole(g,100,326,250,p,12);for(const d of [-1,1])timber(g,100+d*40,326,100,230,7,wood2(p),p.light);for(const d of [-1,1]){timber(g,100,84,100+d*46,76,7,wood2(p),p.light);glim(g,100+d*46,104,17,p.lamp,1)}}),S(320,120,(g,r,p)=>{for(const x of [60,240]){timber(g,x-24,116,x,58,9,wood2(p),p.light);timber(g,x+24,116,x,58,9,wood2(p),p.light)}for(let i=0;i<3;i++)timber(g,20,52-i*12,300,50-i*12,11,mix(p.wood[0],p.wood[1],r()),p.light)})],
  pier:p=>[S(380,250,(g,r,p)=>{pole(g,30,246,190,p);pole(g,350,246,184,p);linen(g,30,66,350,70,18,p.cloth,p,r,{wind:.12,size:1.7})}),S(360,90,(g,r,p)=>{timber(g,14,78,346,78,16,wood2(p),p.light);for(let i=0;i<7;i++){const x=36+i*48;for(let j=0;j<9;j++){const a=PI+j/8*PI;dab(g,x+cos(a)*14,64+sin(a)*13,14,8,a,mix(p.moss[j%3],'#8fc0a0',.35))}soft(g,x,56,13,11,mix(p.moss[2],p.light,.5),.9)}}),S(300,130,(g,r,p)=>{masonry(g,150,56,240,74,p,r);keg(g,80,60,11,p,p.cloth[2]);keg(g,120,60,9,p,p.cloth[3]);for(const [x,h] of [[80,30],[120,24]])for(let i=0;i<8;i++)dab(g,x+(r()-.5)*24,40-r()*h,8,3,r()*3,p.moss[floor(r()*3)])}),S(340,380,(g,r,p)=>tuft(g,160,376,340,p,r)),S(300,320,(g,r,p)=>hut(g,150,316,180,170,p,mix(p.stone[0],p.cloth[0],.4),{roof:1,r,lit:p.night?1:.2,porch:0}))],
  spur:p=>[S(340,150,(g,r,p)=>{stack(g,160,146,280,6,p,r);poly(g,p.cloth[0],250,60,250,84,282,70)}),S(360,440,(g,r,p)=>derrick(g,110,436,360,1,p,wood2(p))),S(220,270,(g,r,p)=>{ladder(g,70,266,96,20,34,p);masonry(g,160,196,70,74,p,r);timber(g,160,200,160,110,8,wood2(p),p.light);glim(g,160,96,15,p.lamp,1)}),S(300,300,(g,r,p)=>{pole(g,50,296,250,p,12);pole(g,250,296,170,p,12);stroke(g,p.wood[2],4,50,80,150,190,250,140);poly(g,p.cloth[0],140,166,140,194,170,180)})]
 })
 Object.assign(every,{tail:480,wagons:560,party:520,under:500,lean:470,gale:560,front:520,pier:520,spur:560})
 for(const q of [scenes,grand,kits,every])for(const k of ['tail','wagons','party','under','lean','gale','pier','spur'])q[k+'Night']=q[k]
 // The rail runs on for as long as the deck does. Each quarter keeps its own.
 const RW=240,rails={
  tail(g,p,c){for(const x of [30,150])timber(g,x,78,x,12,9,c,p.light);for(const x of [-90,30,150])for(const y of [26,50])stroke(g,mix(p.wood[0],p.wood[2],.3),3.4,x,y,x+60,y+16,x+120,y);poly(g,p.cloth[0],150,16,150,34,172,24)},
  wagons(g,p,c){for(const x of [20,100,180])timber(g,x,78,x,40,12,c,p.light);timber(g,0,42,240,42,12,mix(c,p.wood[0],.3),p.light)},
  party(g,p,c){timber(g,0,22,240,22,9,mix(c,p.cloth[0],.3),p.light);for(let i=0;i<10;i++)timber(g,12+i*24,78,12+i*24,26,6,i%5?c:mix(c,p.cloth[1],.3),p.light);poly(g,mix(p.cloth[2],p.tone[1],.25),0,28,240,28,240,32,180,54,120,34,60,54,0,32)},
  lean(g,p,c){timber(g,0,24,240,24,9,c,p.light);for(let i=0;i<8;i++)timber(g,14+i*30,78,14+i*30+[4,-3,6,1,-5,3,7,-2][i],27,8,c,p.light);timber(g,0,66,240,66,6,c,p.light)},
  gale(g,p,c){timber(g,40,78,30,14,10,c,p.light);timber(g,170,78,184,36,10,c,p.light);timber(g,-10,26,120,52,8,c,p.light);stroke(g,p.wood[2],3,32,22,110,90,184,42)},
  front(g,p,c){for(const x of [20,140])timber(g,x,78,x,10,9,mix(c,p.wood[0],.35),p.light);for(const y of [18,42])timber(g,0,y,240,y,7,mix(c,p.wood[0],.35),p.light)},
  pier(g,p,c,r){const s=p.stone;g.fillStyle=mix(s[1],s[2],.6);g.fillRect(0,46,240,34);for(let x=0;x<240;){const w=min(240-x,26+r()*30),h=16+r()*7;for(const y of [58,40]){g.fillStyle=mix(mix(s[0],s[1],r()),p.light,.12);g.beginPath();g.roundRect?g.roundRect(x+1,y+(20-h)*.4,w-2,h,6):g.rect(x+1,y,w-2,h);g.fill()}x+=w}for(let i=0;i<70;i++)dab(g,r()*240,39+r()*r()*24,5+r()*7,2+r()*3,r()-.5,p.moss[floor(r()*3)])},
  spur(g,p,c){for(const x of [30,150])timber(g,x,78,x+2,16,10,c,p.light);timber(g,-10,30,160,26,8,c,p.light);stroke(g,mix(p.wood[0],p.wood[2],.3),3.4,150,30,200,58,270,32)}
 }

 // Light comes up from under the hem of the sky, wide and soft.
 function lowRays(g,w,h,p,r){
  const low=p.name==='under',x=w*p.sun[0],y=low?h*1.08:h*HOR/720;g.globalCompositeOperation='lighter';for(let i=0;i<13;i++){const a=PI+.18+(i+r()*.7)/13*(PI-.36),s=.04+r()*.07,l=h*(low?1.5:1.05),q=g.createRadialGradient(x,y,h*.04,x,y,l),v=p.night?.07:p.name==='gale'?.1:low?.2:.1;q.addColorStop(0,alpha(p.sun[4],v));q.addColorStop(1,alpha(p.sun[4],0));g.fillStyle=q;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a-s)*l,y+sin(a-s)*l);g.lineTo(x+cos(a+s)*l,y+sin(a+s)*l);g.fill()}
 }

 // ---- The living sea. Foam is one sheet; it slides at several depths and never stops.
 const FW=1400,FH=170
 let eye={x:0,y:470,z:1},tide=null,ground=null,seen=[],decks=[]
 // World height of the water under the deck. The closer the frame, the closer the water, so it is always in the picture.
 const sea=()=>tide??600+max(74,min(190,((full||720)/(eye.z||1)*.5-130)*.72))
 function spill(g,z,x,y,k,wide,a=1,stretch=1){const tw=FW*k;x=((x%tw)+tw)%tw-tw;g.globalAlpha=a;for(;x<wide;x+=tw)g.drawImage(z.foam,x,y-84*k*stretch,tw+.7,FH*k*stretch);g.globalAlpha=1}
 const swell=(n,a=6)=>calm?0:sin(t/47+n)*a+sin(t/29+n*2)*a*.4
 function bridgeDrop(g,z,cam,tall,h,mid){
  const p=z.p,u=H/720,n=z.layers.length-1,drop=d=>(cam.y-355)*d*u*.7,time=calm?0:t;seen=decks;decks=[];if(tall){g.fillStyle=fall(g,H,h,mix(p.sea[1],p.sea[2],.4),p.sea[2]);g.fillRect(0,H,W,h-H)}
  g.drawImage(z.air,0,0,W,H)
  z.layers.forEach((l,i)=>{
   slide(g,l.c,l.w,840,l.d,cam);if(!i){giant(g,z,cam,mid,u);spill(g,z,-(cam.x*.05+time*.16)*u,(588+swell(1,3))*u-drop(.05),.42*u,W,p.quiet?.28:.5,.7)}
   if(i===1)spill(g,z,-(cam.x*.2-time*.22)*u,(692+swell(3,5))*u-drop(.2),.72*u,W,p.quiet?.45:.75,.8)
   if(i<2)drift(g,p,i)
   if(i===n-1){g.save();g.globalCompositeOperation='lighter';soft(g,W*p.sun[0],H*p.sun[1]+20*u,430*u,300*u,p.sun[4],p.night?.1:p.quiet?.07:.13);g.restore()}
  })
  if(tall)for(let i=0;i<3;i++)spill(g,z,-(cam.x*(.3+i*.12)-time*(.2+i*.1)*(i%2?1:-1))*u,H*(1.06+i*.09)+swell(i,4)*u,(.8+i*.2)*u,W,.7,.8)
  if(['tail','wagons','pier','lean'].includes(p.name))birds(g,p)
 }
 // In front of the piles: the nearest water. It covers whatever has fallen in.
 function surf(g,z,cam){
  const p=z.p,k=eye.z||1,y=full/2+(sea()-cam.y)*k;if(y>full+70*k)return;const x=W/2-cam.x*k,d=calm?0:t
  spill(g,z,x-d*.5*k,y+swell(0,5)*k,.8*k,W,.9,.8);g.fillStyle=fall(g,y+16*k,max(y+150*k,full),alpha(mix(p.sea[1],p.sea[3],.3),0),alpha(p.sea[1],.9),mix(p.sea[1],p.sea[2],.8));g.fillRect(0,y+16*k,W,max(0,full-y));spill(g,z,x*1.12+d*.8*k,y+(30+swell(2,7))*k,1.05*k,W,.95,.85);if(full-y>120*k)for(let i=0;i<4;i++)spill(g,z,x*(1.2+i*.1)-d*(i%2?-.5:.6)*k,y+(84+i*62+swell(i+4,7))*k,(1.2+i*.12)*k,W,.62-i*.09,.8)
 }
 // Small low lights along the horizon, to the left. blur 1: smudges. blur 0: warm points with a thread of light on the water.
 function stars(g,n,{blur=0,x=eye.x,a=1}={}){
  if(!now)return;const p=now.p,u=H/720,b=max(0,min(1,blur)),up=full>W,span=up?.62:.42,gap=W*span/max(n,6),y=H-720*u+HOR*u-(eye.y-355)*.02*u*.7-7*u,c=mix(p.lamp||'#ffd08a','#fff2cc',.45),z=u*max(1,560/H*.8);g.save()
  for(let i=0;i<n;i++){
   const sx=W*.045+gap*(i+.5+(hash(i*7+2)-.5)*.5)-x*.006*u,sy=y-hash(i+40)*7*u,k=(1+hash(i+5)*.55)*z,l=calm?1:.86+.14*sin(t/(23+i*3)+i*2),r=min(17*k,gap*.46)
   if(b>.02){g.globalAlpha=a*b;if(!p.night)soft(g,sx,sy,r*1.5,r*1.1,p.tone[2],.32);soft(g,sx,sy,r,r*.8,c,.8*l);soft(g,sx+r*.2,sy+r*.1,r*.62,r*.5,'#fff6da',.6*l)}
   if(b<.98){const v=1-b;g.globalAlpha=a*v;soft(g,sx,sy,15*k,9*k,p.night?p.dark:p.tone[2],.42);soft(g,sx,sy,12*k,12*k,c,.75*l);g.fillStyle='#fffbe6';g.beginPath();g.arc(sx,sy,2.1*k,0,TAU);g.fill();g.fillStyle=c;for(let j=0;j<5;j++){g.globalAlpha=a*v*(.62-j*.11)*l;g.fillRect(sx-(2.4-j*.3)*k+(calm?0:sin(t/14+j*2+i)*1.2*k),y+(10+j*4.4)*k,(4.8-j*.6)*k,1.5*k)}}
  }
  g.restore();g.globalAlpha=1
 }
 // Digits as tall as a house, sawn out of planks and painted by hand.
 const strokes={0:[[.12,.1,.88,.1,.88,.9,.12,.9,.12,.1]],1:[[.24,.26,.55,.1,.55,.9],[.24,.9,.86,.9]],2:[[.12,.26,.3,.1,.74,.1,.88,.26,.88,.42,.12,.9,.9,.9]],3:[[.12,.1,.86,.1,.48,.44,.78,.48,.88,.62,.88,.78,.72,.9,.12,.9]],4:[[.7,.95,.7,.1,.1,.66,.94,.66]],5:[[.86,.1,.18,.1,.15,.46,.7,.44,.88,.58,.88,.76,.7,.9,.12,.9]],6:[[.8,.1,.4,.18,.13,.52,.13,.9,.87,.9,.87,.5,.13,.5]],7:[[.1,.1,.9,.1,.42,.95]],8:[[.18,.1,.82,.1,.82,.48,.18,.48,.18,.1],[.12,.48,.88,.48,.88,.9,.12,.9,.12,.48]],9:[[.87,.5,.13,.5,.13,.1,.87,.1,.87,.5,.6,.95]],'-':[[.2,.5,.8,.5]]}
 const cut={}
 function digit(d,p){
  const key=d+p.name;if(cut[key])return cut[key];const c=cut[key]=sheet(300,420),g=c.getContext('2d'),wood=p.wood||['#c89a5c','#8a5f3e','#3a2620'],mid=mix(wood[1],wood[2],.35),face=mix(p.night?mix('#f0e4c6',p.tone[2],.45):'#f4ead0',p.mist,.12)
  const run=(col,w,dx,dy)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='butt';g.lineJoin='miter';g.miterLimit=3;for(const s of strokes[d]||[]){g.beginPath();for(let i=0;i<s.length;i+=2)g.lineTo(45+s[i]*210+dx,40+s[i+1]*340+dy);if(s[0]===s[s.length-2]&&s[1]===s[s.length-1])g.closePath();g.stroke()}}
  run(mix(wood[2],p.dark,.4),58,9,8);run(mid,58,4,4);run(mix(wood[0],p.light,.2),56,0,0);run(face,44,0,0);const r=dice((+d||0)+3)
  over(g,'source-atop',()=>{for(let i=0;i<11;i++){const x=i*28+r()*5;g.fillStyle=alpha(wood[2],.5);g.fillRect(x,0,2,420);g.fillStyle=alpha(r()>.5?p.light:wood[1],.16);g.fillRect(x,0,26,420)}for(let i=0;i<46;i++){g.globalAlpha=.5;dab(g,r()*300,r()*420,3+r()*13,1+r()*4,PI/2+(r()-.5)*.4,wood[r()>.4?0:1])}g.globalAlpha=1;g.fillStyle=fall(g,0,420,alpha(p.light,.22),alpha(p.light,0),alpha(p.tone[3],.3));g.fillRect(0,0,300,420)});paper(g,300,420,.12);return c
 }
 function address(g,x,y,number,scale=1){
  if(!now)return;const p=now.p,c=p.wood?wood2(p):'#6a4a34',all=[...String(number)],k=scale*.42,w=236*k,x0=x-all.length*w/2,h=420*k;for(const [e,d] of [[x0+w*.2,-1],[x0+all.length*w-w*.2,1]]){timber(g,e,y+2,e,y-h*1.06,13*scale,c,p.light);timber(g,e+d*34*scale,y+2,e,y-h*.6,7*scale,c,p.light)}
  for(const v of [.2,.86])timber(g,x0-6*scale,y-h*v,x0+all.length*w+6*scale,y-h*v,8*scale,c,p.light)
  all.forEach((d,i)=>{g.save();g.translate(x0+(i+.5)*w,y-h*.52);g.rotate((hash(i*3+(+d||0))-.5)*.07);g.drawImage(digit(d,p),-150*k,-210*k,300*k,420*k);g.restore()})
 }

 // ---- Floors of the bridge
 function planks(g,q,shake,cracked){
  const p=now.p,{y,w,h,t:kind}=q,x=q.x+shake,k=base(now.sky)
  if(kind===1)return shelf(g,x,y,w,p,k)
  if(kind===2){crate(g,x,y,w,h,p,cracked);return true}
  if(kind!==0)return null
  if(p.top==='quay'&&h>60){decks.push([x,y,w]);strip(g,x,y,w,min(300,h));if(h>296){g.fillStyle=mix(p.stone[2],p.dark,.5);g.fillRect(x,y+298,w,h-298)}for(const [e,d] of [[x,1],[x+w,-1]]){const v=g.createLinearGradient(e,0,e+d*40,0);v.addColorStop(0,alpha(p.dark,.55));v.addColorStop(1,alpha(p.dark,0));g.fillStyle=v;g.fillRect(d>0?e:e-40,y+5,40,min(500,h));for(let i=0;i<5;i++)stroke(g,p.moss[i%4],2.6,e+d*(5+i*6),y+2,e+d*(i*5),y+9,e+d*(i*4-4),y+14+hash(i+x)*16)}return true}
  const crib=h>60&&h<250;decks.push([x,y,w]);if(!crib&&(!(q.i>=500)||q.q?.legs))legs(g,x,y,w)
  strip(g,x,y,w,crib?h:44,now.deck)
  if(crib)for(const e of [x+7,x+w-7])timber(g,e,y+15,e,y+h,14,p.wood[1],p.light)
  // Sawn ends: the beam is dark, two planks stick out.
  for(const [e,d] of [[x,1],[x+w,-1]]){g.fillStyle=alpha(p.dark,.5);g.fillRect(d>0?e:e-5,y+15,5,29);g.fillStyle=mix(p.wood[0],p.wood[1],.4);g.fillRect(d>0?e-4:e-6,y+18,10,8);g.strokeStyle=alpha(p.wood[2],.8);g.lineWidth=1;g.strokeRect(d>0?e-4:e-6,y+18,10,8)}
  return true
 }
 function legs(g,x,y,w){
  const one=a=>{let to=y+574;for(const [b,v,m] of seen)if(v>y+12&&v<to&&a>b&&a<b+m)to=v;const l=to-y-34,c=now.pile;if(l>4)g.drawImage(c,0,0,c.width,c.height*l/540,a-110,y+34,220,l)};let n=0;for(let i=ceil((x+70)/420);i*420<x+w-60;i++){one(i*420);n++}if(!n&&w>150)one(x+w/2)
 }
 const beneath=(x,y)=>{const f=ground?.(x);return f!=null&&f>y+20&&f-y<330?f:0}
 function shelf(g,x,y,w,p,k){
  const c=mix(p.wood[1],p.wood[2],.25),lit=p.light,sway=calm?0:sin(t/40+x),rope=mix(p.wood[0],p.wood[2],.35)
  const boards=()=>{g.fillStyle=fall(g,y,y+15,mix(p.wood[0],lit,.2),p.wood[1],p.wood[2]);g.fillRect(x,y,w,14);g.fillStyle=alpha(p.wood[2],.8);for(let i=1;i<w/32;i++)g.fillRect(x+i*32,y+2,1.6,12);g.fillStyle=alpha(p.dark,.5);g.fillRect(x+4,y+14,w-8,3.5)}
  if(k==='under'){
   // A net hung between two ropes. It gives, but it holds.
   for(const e of [x+4,x+w-4])stroke(g,rope,3.4,e,y+2,e+(e<x+w/2?-10:10),y-260);g.strokeStyle=alpha(rope,.9);g.lineWidth=1.7;g.beginPath();const n=ceil(w/22),deep=i=>22+30*sin(i/n*PI)+sway*2;for(let i=0;i<=n;i++){const a=x+i*w/n;g.moveTo(a,y+4);g.lineTo(min(x+w,a+w/n),y+4+deep(i+1)*.5);g.lineTo(a,y+4+deep(i));g.moveTo(a,y+4);g.lineTo(max(x,a-w/n),y+4+deep(i-1)*.5);g.lineTo(a,y+4+deep(i))}g.stroke()
   stroke(g,p.wood[2],7,x,y+4,x+w,y+4);stroke(g,mix(rope,lit,.35),4.6,x,y+3,x+w,y+3);for(let i=0;i<w/16;i++)stroke(g,alpha(p.wood[2],.6),1.4,x+i*16,y+5,x+i*16+6,y+1);for(const e of [x,x+w]){g.strokeStyle=mix(rope,lit,.3);g.lineWidth=3;g.beginPath();g.arc(e,y+3,6,0,TAU);g.stroke()}stroke(g,alpha(lit,.9),1.8,x+3,y+.8,x+w-3,y+.8);return true
  }
  if(k==='party'||k==='wagons'){
   // An awning on poles.
   const n=max(3,round(w/30)),v=w/n;for(const e of [x+12,x+w-12]){const f=beneath(e,y)||y+150;timber(g,e,y+12,e,f,8,c,lit)}for(let i=0;i<n;i++){const a=x+i*v,b=calm?0:sin(t/22+i*.8)*2.4,q=p.cloth[i%2?2:k==='party'?0:1];g.fillStyle=fall(g,y+4,y+40,mix(q,lit,.12),mix(q,p.tone[2],.45));g.beginPath();g.moveTo(a,y+4);g.lineTo(a+v,y+4);g.lineTo(a+v+b,y+27);g.quadraticCurveTo(a+v/2+b,y+42,a+b,y+27);g.fill()}
   timber(g,x-3,y+4,x+w+3,y+4,9,p.wood[1],lit);stroke(g,alpha(lit,.95),2.4,x,y+1,x+w,y+1);return true
  }
  if(k==='lean'||k==='pier'){
   // A balcony on brackets, with something growing on it.
   for(const e of [x+20,x+w-20]){const d=e<x+w/2?1:-1;timber(g,e,y+12,e,y+64,9,c,lit);timber(g,e,y+58,e+d*36,y+15,7,c,lit)}boards();for(let i=0;i<w/19-1;i++)timber(g,x+12+i*19,y+16,x+12+i*19+(k==='lean'?[2,-2,3][i%3]:0),y+32,4,c,lit);timber(g,x+4,y+33,x+w-4,y+33,5,c,lit);const m=p.moss||[p.cloth[3],p.wood[0],p.cloth[3]];for(let i=0;i<w/26-1;i++){const a=x+14+i*26+hash(i+x)*9;stroke(g,mix(m[i%3],p.tone[2],.15),2.3,a,y+17,a+4,y+26+hash(i)*9,a+sway*1.4,y+32+hash(i+x)*20)}
  }else{
   for(const e of [x+13,x+w-13]){const f=beneath(e,y);if(f){timber(g,e,y-18,e,f+2,9,c,lit);for(let j=0;j<3;j++)stroke(g,rope,2.2,e-7,y+15+j*4,e+7,y+17+j*4)}else{stroke(g,rope,3,e,y+4,e+(e<x+w/2?16:-16),y-240);timber(g,e,y+10,e,y+44,8,c,lit)}}
   const f=beneath(x+w/2,y);if(f&&w<420)timber(g,x+16,f-8,x+w-16,y+24,6,c,lit);else timber(g,x+13,y+40,x+w-13,y+40,6,c,lit);boards()
   if(k==='gale')for(let i=0;i<w/40-1;i++){const a=x+10+i*40,s=calm?14:16+sin(t/7+i)*7;poly(g,mix(p.cloth[0],p.tone[2],.25),a,y+13,a+30,y+13,a+30+s,y+34+hash(i+x)*22,a+14+s,y+26,a+4+s,y+44+hash(i)*16)}
   else if(k!=='front')poly(g,p.cloth[0],x+w-8,y-14,x+w-8,y+2,x+w+14+sway*2,y-7)
  }
  stroke(g,alpha(lit,.95),2.4,x+3,y+1,x+w-3,y+1);return true
 }
 // The rail behind people and the water behind the piles.
 function alongside(g,z,l,r,floorAt){
  ground=floorAt;const y=sea(),x0=l-40;g.save();g.translate(x0,0);spill(g,z,-(x0+eye.x*-.08+(calm?0:t*.35)),y-26+swell(5,4),.7,r-l+90,z.p.quiet?.6:.9,.7);g.restore()
  if(z.rail)for(let i=floor(l/RW)-1;i*RW<r;i++){const x=i*RW,a=floorAt(x+4);if(a==null||hash(i+3)<z.miss)continue;if(floorAt(x+RW-4)===a&&floorAt(x+RW/2)===a)g.drawImage(z.rail,x,a-78,RW,80)}
 }
 // A place on the bridge is opened.
 function build(z,make,p,k){
  const n=base(z.sky);z.foam=make(FW,FH,max(.6,min(1.3,k)),g=>paintFoam(g,FW,p,dice(31)));z.pile=make(220,540,max(.7,min(1.4,k)),g=>paintPile(g,p));z.deck=p.top==='deck'?z.floor:make(GW,LIFT+300,max(1,min(2,k*1.2)),g=>slabs.deck(g,p,dice(5)))
  z.miss={tail:.3,gale:.45,spur:.35,party:.15,lean:.1,pier:.35}[n]||.08;z.rail=rails[n]&&make(RW,80,max(1,min(2,k*1.2)),g=>{rails[n](g,p,mix(p.wood[1],p.tone[2],.25),dice(8));recess(g,RW,80,p)});tide=null
 }
 Object.assign(airs,{
  spray(g,p,cam,u){many(20,(i,a,b,c)=>{const v=((t*(.5+c*.5)+i*37)%150)/150,x=wrap(a*W*1.2+v*60*u-cam.x*(.6+c*.5)*u,W*1.1)-W*.05,y=H*(1.02-.34*sin(v*PI)*(.4+b*.6));soft(g,x,y,(7+c*16)*u,(6+c*12)*u,p.sea[3],.4*sin(v*PI))});many(12,(i,a,b,c)=>{const x=wrap(a*W*1.4+t*(.35+c*.4)-cam.x*.3*u,W*1.5)-W*.25;soft(g,x,H*(.4+b*.4),W*.12,16*u,p.mist,.1)})},
  wind(g,p,cam,u){g.lineCap='round';many(11,(i,a,b,c)=>{const x=wrap(a*W*1.5+t*(4+c*5)*u-cam.x*.5*u,W*1.5)-W*.25,y=H*(.12+b*.7)+sin(t/50+i)*12*u,l=(50+c*110)*u;g.globalAlpha=.3+c*.25;stroke(g,'#ffffff',1.3*u,x-l,y,x-l*.4,y-9*u,x,y+2*u)});many(12,(i,a,b,c)=>{const x=wrap(a*W*1.4+t*(2.4+c*2.6)*u-cam.x*.7*u,W*1.2)-W*.1,y=wrap(b*H+sin(t/33+i)*46*u,H);g.globalAlpha=.9;dab(g,x,y,(4+c*4)*u,(1.5+c*2)*u,t*.05+i,[p.cloth[0],p.cloth[2],p.wood[0]][i%3])});g.globalAlpha=1},
  drips(g,p,cam,u){many(16,(i,a,b,c)=>{const x=wrap(a*W*1.2-cam.x*(.6+c*.5)*u,W*1.1)-W*.05,v=((t*(1+c*.5)+i*41)%120)/120,y=H*v*v;g.globalAlpha=.65;stroke(g,p.sea[3],1.5*u,x,y-(4+v*16)*u,x,y)});g.globalAlpha=1;many(20,(i,a,b,c)=>{const x=wrap(a*W*1.2+sin(t/90+i)*34*u-cam.x*(.3+c*.5)*u,W*1.1)-W*.05,y=wrap(b*H-t*(.12+c*.2),H);soft(g,x,y,(4+c*8)*u,(4+c*8)*u,p.light,.3+.25*sin(t/44+i))})},
  storm(g,p,cam,u){g.lineCap='round';for(const [n,l,w,a,s] of [[60,30,1,.3,24],[30,60,1.9,.4,34]]){g.strokeStyle=alpha(p.light,a);g.lineWidth=w*u;g.beginPath();many(n,(i,x,y)=>{const px=wrap(x*W*1.4+t*s*u-cam.x*.6*u,W*1.3)-W*.15,py=wrap(y*H+t*s*.36*u,H*1.1)-H*.05;g.moveTo(px-l*u,py-l*.36*u);g.lineTo(px,py)});g.stroke()}many(12,(i,a,b,c)=>{const x=wrap(a*W*1.6+t*(7+c*7)*u-cam.x*.5*u,W*1.6)-W*.3;soft(g,x,H*(.5+b*.5),(60+c*130)*u,(14+c*22)*u,p.sea[3],.17)});many(6,(i,a,b,c)=>{const x=wrap(a*W*1.4+t*(6+c*5)*u-cam.x*.8*u,W*1.2)-W*.1,y=wrap(b*H+t*(.8+c)*u+sin(t/20+i)*40*u,H);g.globalAlpha=.9;dab(g,x,y,(8+c*9)*u,(3+c*5)*u,t*.09+i,p.cloth[i%3])});g.globalAlpha=1},
  sawdust(g,p,cam,u){many(34,(i,a,b,c)=>{const x=wrap(a*W*1.2+sin(t/70+i)*30*u-cam.x*(.3+c*.6)*u,W*1.1)-W*.05,y=wrap(b*H+t*(.15+c*.4),H);if(i%4===0)soft(g,x,y,(6+c*8)*u,(6+c*8)*u,p.lamp,.3+.2*sin(t/40+i));else{g.globalAlpha=.5+.4*c;dab(g,x,y,(2+c*3)*u,(1+c)*u,t*.03+i,p.wood[0]);g.globalAlpha=1}})},
  seeds(g,p,cam,u){many(18,(i,a,b,c)=>{const x=wrap(a*W*1.3+t*(.16+c*.25)*u+sin(t/80+i)*26*u-cam.x*(.4+c*.5)*u,W*1.2)-W*.1,y=wrap(b*H*.9+sin(t/100+i*2)*30*u-t*.05,H);soft(g,x,y,(5+c*4)*u,(5+c*4)*u,'#ffffff',.6);stroke(g,mix(p.moss[1],p.light,.4),.9*u,x,y,x+2*u,y+(7+c*5)*u)})}
 })
 const flicker=x=>calm?.8:.72+.16*sin(t/5+x)+.12*sin(t/3.1+x*2)
 // Mist gathers behind everyone, so a body never melts into a dark wall.
 const stand=(g,x,y,h,own)=>{if(!now)return;soft(g,x,y-h*.52,h*1.05,h,now.halo??=mix(now.p.mist,now.p.light,.55),.5);if(own){g.save();g.globalCompositeOperation='lighter';soft(g,x,y-h*.5,h*2.6,h*2.2,now.p.light,.13);g.restore()}}
 return {stars,address,sea:y=>{if(y!==undefined)tide=y;return sea()},horizon:()=>HOR*H/720,paint:{timber,trestle,hut,linen,glim,garland,wheel,cart,derrick,beacon,masonry,basket,mite,tuft,crown,dab,stroke,poly,fall},backdrop,stand,fire,behind,solid,front,soft,mix,alpha,lampion,stoneLamp,torii,blaze,flicker,open,palette,look:()=>now?.p,lean:()=>lean,rich:()=>{fixed=true;lean=0},calm:v=>{calm=v}}
})()
