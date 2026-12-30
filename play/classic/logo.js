// The wordmark and the symbol. Letters are cut with one broad brush; the I is a fighter and his scarf is the bar of the T.
const Logo=(()=>{
 const {sin,cos,PI,hypot,min,max}=Math
 const line=(a,b)=>[a,[a[0]+(b[0]-a[0])/3,a[1]+(b[1]-a[1])/3],[a[0]+(b[0]-a[0])*2/3,a[1]+(b[1]-a[1])*2/3],b]
 // Every stroke: a path of cubics and the width at its beginning, middle and end. Capital height is 100.
 const S=[[[51,17],[40,-6],[3,-4],[5,26],[7,52],[52,46],[50,76],[48,106],[8,108],[1,82]],7,19,7]
 const letters={
  S:[58,[S]],
  T:[50,[[line([25,9],[24,101]),11,12,18]]],
  I:[24,[[line([12,30],[11,101]),17,12,18]]],
  C:[62,[[[[58,20],[46,-6],[4,-6],[3,50],[2,108],[48,108],[60,80]],7,20,6]]],
  K:[62,[[line([11,-1],[10,101]),13,12,18],[line([53,-1],[14,56]),15,8,6],[[[22,45],[34,58],[44,84],[68,108]],7,14,19]]],
  R:[60,[[line([11,1],[10,101]),12,12,18],[[[4,4],[36,-6],[56,4],[53,28],[50,50],[30,54],[14,54]],6,15,6],[[[27,52],[38,66],[46,88],[68,107]],7,14,18]]],
  U:[64,[[[[10,-1],[8,40],[4,104],[32,102],[58,100],[54,40],[55,-1]],15,14,11]]],
  H:[64,[[line([11,-1],[10,101]),13,12,18],[line([54,-1],[53,101]),12,12,18],[[[10,52],[24,46],[40,46],[54,49]],7,10,7]]]
 }
 const cubic=(a,b,c,d,u)=>{const v=1-u;return [0,1].map(i=>v*v*v*a[i]+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i])}
 function walk(p,n=16){const o=[];for(let i=0;i+3<p.length;i+=3)for(let j=i?1:0;j<=n;j++)o.push(cubic(p[i],p[i+1],p[i+2],p[i+3],j/n));return o}
 // The brush is held at an angle, so both ends of a stroke are cut on the slant.
 function cut(g,[p,a,b,c],dx){
  const q=walk(p),n=q.length-1,A=[],B=[]
  q.forEach(([x,y],i)=>{const u=i/n,m=q[max(0,i-1)],e=q[min(n,i+1)],l=hypot(e[0]-m[0],e[1]-m[1])||1,tx=(e[0]-m[0])/l,ty=(e[1]-m[1])/l,w=(u<.5?a+(b-a)*sin(u*PI):b+(c-b)*(1-cos((u-.5)*PI)))/2,s=(i===n?.42:i?0:.42)*w;A.push([dx+x-ty*w+tx*s,y+tx*w+ty*s]);B.unshift([dx+x+ty*w-tx*s,y-tx*w-ty*s])});
  [...A,...B].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()
 }
 const gap=9,space=30
 const wide=s=>[...s].reduce((a,c)=>a+(c===' '?space:letters[c][0]+gap),-gap)
 // The word in a box of the given width. Two rows when tall. Returns the height used.
 function mark(g,x,y,w,o={}){
  const rows=o.tall?['STICK','RUSH']:['STICK RUSH'],len=max(...rows.map(wide))+24,k=w/len,t=o.t||0,top=44
  g.save();g.translate(x,y);g.scale(k,k);g.transform(1,0,-.07,1,10,top)
  rows.forEach((row,r)=>{
   g.save();g.translate(0,r*126);if(r)g.scale(1.12,1.12);let at=12,I=0
   if(o.shade){g.shadowColor='#070912c0';g.shadowBlur=16*(o.dpr||1);g.shadowOffsetY=2}
   g.fillStyle=o.ink||'#f6eedc'
   g.beginPath();for(const c of row){if(c===' '){at+=space;continue}for(const s of letters[c][1])cut(g,s,at);if(c==='I')I=at+12;at+=letters[c][0]+gap}
   if(I){g.moveTo(I+15,2);g.ellipse(I+2,2,13.5,15,.12,0,PI*2)}g.fill();g.shadowColor='#0000'
   if(I){
    // The dot of the I is a head. The scarf leaves the neck, crosses the T and ends in the wind over the S.
    const p=[];for(let i=0;i<=22;i++){const u=i/22,b=o.calm?0:sin(t/26-u*5.5)*4*u;p.push({x:I+9-u*(I+2),y:21-17*min(1,u*2.6)**.9-(u>.36?62*(u-.36)**1.35:0)+b,w:4.2+5*sin(min(1,u*1.3)*PI*.6),turn:1})}
    Silk.ribbon(g,p,{t:o.calm?0:t,torn:[0,1.5],lift:0,seed:5,calm:.3});g.fillStyle=Silk.tone(.72);g.beginPath();g.ellipse(I+1,21,12.5,6,-.1,0,PI*2);g.fill()
    g.fillStyle=Silk.tone(.95);g.beginPath();g.ellipse(I+1,19.4,10.5,2.2,-.1,0,PI*2);g.fill()
   }
   g.restore()
  })
  g.restore();return k*(o.tall?302:160)
 }
 // The symbol: a head, one eye and a scarf that crosses the moon. Three shapes, so it survives 48 pixels.
 function symbol(g,z,o={}){
  const k=z/100,m=o.safe?.8:1;g.save();g.scale(k,k)
  const q=g.createLinearGradient(0,0,0,100);q.addColorStop(0,'#0d1733');q.addColorStop(.62,'#3a2f5e');q.addColorStop(1,'#b0503f');g.fillStyle=q;g.fillRect(0,0,100,100)
  g.translate(50,50);g.scale(m,m);g.translate(-50,-50)
  const h=g.createRadialGradient(58,42,30,58,42,52);h.addColorStop(0,'#ffb56a77');h.addColorStop(1,'#ffb56a00');g.fillStyle=h;g.fillRect(-20,-20,140,140)
  g.fillStyle='#ffeccb';g.beginPath();g.arc(58,42,33,0,PI*2);g.fill()
  // Shoulders and head
  g.fillStyle='#120d18';g.beginPath();g.moveTo(8,130);g.bezierCurveTo(14,88,34,78,50,70);g.lineTo(72,70);g.bezierCurveTo(90,78,104,92,106,130);g.closePath();g.fill()
  g.beginPath();g.ellipse(60,43,20.5,23,.1,0,PI*2);g.fill()
  g.fillStyle='#fff3da';g.beginPath();g.moveTo(63,42);g.quadraticCurveTo(72,42,79,47);g.quadraticCurveTo(69,50.500,63,42);g.fill()
  const p=[];for(let i=0;i<=26;i++){const u=i/26;p.push({x:80-u*98,y:70-sin(u*3.5)*5+u*u*13,w:7+10.500*u-sin(u*PI)*1,turn:1})}
  Silk.ribbon(g,p,{torn:[0,1],lift:2,seed:2,calm:.2})
  g.fillStyle=Silk.tone(.98);g.beginPath();g.ellipse(61,68,22,8.500,-.1,0,PI*2);g.fill();g.fillStyle=Silk.tone(.62);g.beginPath();g.ellipse(62,71,20,5.500,-.1,0,PI*2);g.fill()
  g.restore()
 }
 // ---- Small ink signs, cut with the same brush. Dots are very short, very wide strokes.
 const dot=(x,y,r)=>[line([x-r*.3,y],[x+r*.3,y]),r*1.5,r*2.1,r*1.5],l=(a,b,c,d,w=11)=>[line([a,b],[c,d]),w*1.35,w*1.05,w*1.3],q=(p,w=11)=>[p,w*.7,w*1.5,w*.6]
 const signs={
  tale:[l(3,86,40,20,13),l(38,20,61,64),l(52,74,72,44),l(71,44,97,86,13)],
  versus:[q([[14,8],[36,30],[66,58],[92,92]],15),q([[88,8],[62,34],[36,60],[8,92]],15)],
  friend:[dot(30,22,17),dot(74,32,14),q([[2,96],[6,40],[54,40],[58,96]],26),q([[66,96],[70,56],[92,56],[99,96]],20)],
  screen:[l(8,24,92,22),l(92,22,91,76),l(92,77,8,79),l(8,79,9,24),dot(36,52,8),dot(64,52,8)],
  online:[dot(16,76,13),dot(84,24,13),q([[18,72],[20,18],[78,84],[82,30]],12)],
  bot:[l(12,34,88,32),l(87,32,84,88),l(85,88,16,90),l(16,90,13,34),dot(36,60,9),dot(64,60,9),l(50,32,51,4)],
  yard:[l(50,2,50,30,12),[[[34,38],[50,30],[66,38],[66,54],[50,62],[34,54],[34,38]],8,8,8],l(58,66,84,92,14)],
  school:[l(50,4,50,96,17),l(16,36,64,28,10),l(36,62,86,54,10)],
  tour:[l(6,90,38,89),l(37,89,37,62),l(37,62,66,61),l(65,61,65,34),l(65,34,95,33)],
  road:[[[[16,94],[96,78],[2,44],[82,6]],18,13,5]],
  settings:[l(6,32,94,30,8),dot(34,31,12),l(6,72,94,70,8),dot(66,71,12)],
  back:[l(66,8,28,50,13),l(28,48,68,92,13)],
  right:[l(10,50,84,50,13),l(56,18,88,51,12),l(88,49,56,82,12)]
 }
 const made={}
 function sign(k,turn=0){
  made[k]??=signs[k].map(s=>{let d='';cut({lineTo:(x,y)=>{d+='L'+x.toFixed(1)+' '+y.toFixed(1)},moveTo:(x,y)=>{d+='M'+x.toFixed(1)+' '+y.toFixed(1)},closePath:()=>{d+='Z'}},s,0);return d}).join('')
  return `<svg class="ink" viewBox="-4 -4 108 108" aria-hidden="true"><path fill="currentColor" ${turn?`transform="rotate(${turn} 50 50)"`:''} d="${made[k]}"/></svg>`
 }
 return {mark,symbol,sign}
})()
