// Shared looks for the canvas: letters, bars, seals, bands and signs. Colours match look.css.
// Presentation only. No state of the game is read or changed.
const Look=(()=>{
 const {PI,min,max}=Math,ink='#0b0e16',paper='#f0e7d3',red='#d9432f',gold='#dcb871'
 const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647
 // A horizontal light that appears and fades: the only ornament of the game.
 function fade(g,x,w,col,a=1,edge=.3){
  const q=g.createLinearGradient(x,0,x+w,0),h=v=>Math.round(v*255).toString(16).padStart(2,'0')
  q.addColorStop(0,col+'00');q.addColorStop(edge,col+h(a));q.addColorStop(1-edge,col+h(a));q.addColorStop(1,col+'00');return q
 }
 function rule(g,x,y,w,h=1.5,col=gold){g.fillStyle=fade(g,x,w,col,.9,.5);g.fillRect(x,y-h/2,w,h)}
 // A band of shade behind big words. Thin ones are just the golden line.
 function band(g,x,y,w,h,col=ink){
  if(h<16)return rule(g,x,y+h/2,w,max(1.5,h*.22))
  g.fillStyle=fade(g,x,w,col,.84);g.fillRect(x,y,w,h);if(w>h*2){rule(g,x,y,w);rule(g,x,y+h,w)}
 }

 // ---- Letters
 const big='Marcellus,Georgia,serif',small='"Barlow Condensed","Arial Narrow",sans-serif'
 const font=size=>size>=22?`400 ${size}px ${big}`:`700 ${size*1.12}px ${small}`
 const ready=()=>typeof document==='undefined'||!document.fonts?Promise.resolve():Promise.all([`20px ${big}`,`700 20px ${small}`,`500 20px ${small}`].map(f=>document.fonts.load(f,'Zażółć VS 12'))).catch(()=>{})

 // ---- Health: one long stroke of a wet brush. It frays where the life ends, in the middle of the screen side.
 const frays=[0,.55,.12,.8,.3,1,.2,.62,0]
 function stroke(g,x,y,w,h,flip,v){
  const e=w*v,t=min(h*1.3,e*.5),at=u=>flip?x+w-u:x+u,n=frays.length-1
  g.beginPath();g.moveTo(at(0),y+h*.55);g.quadraticCurveTo(at(min(h*.5,e*.2)),y-h*.04,at(min(h*2,e*.5)),y+h*.05)
  for(let i=0;i<=n;i++)g.lineTo(at(e-t*(1-frays[i])*(i%n?1:.6)),y+h*i/n)
  g.lineTo(at(min(h*1.6,e*.4)),y+h);g.quadraticCurveTo(at(h*.2),y+h*.96,at(0),y+h*.55);g.closePath()
 }
 function bar(g,o){
  const {x,y,w,h,k,old=k,rage=0,col,flip,hot,pulse}=o,fill=(v,c)=>{if(v<=0)return;stroke(g,x,y,w,h,flip,v);g.fillStyle=c;g.fill()}
  g.save();stroke(g,x,y-1.5,w,h+3,flip,1);g.fillStyle='#0b0e16b8';g.fill()
  fill(max(k,old),'#fff3da');fill(k,hot?'#ff4a3d':col);const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#ffffff66');q.addColorStop(.45,'#ffffff08');q.addColorStop(1,'#00000052');fill(k,q);g.restore()
  if(o.rage===undefined)return
  const m=w*.7,z=max(2.5,h*.24),v=y+h+z*1.6,s=flip?x+w-m:x+h*.7
  stroke(g,s,v,m,z,flip,1);g.fillStyle='#0b0e16a8';g.fill();if(rage>0){stroke(g,s,v,m,z,flip,rage);g.fillStyle=rage>=1&&pulse?'#fff8e4':gold;g.fill()}
 }
 // Won rounds: a filled diamond when taken, an outline when not.
 function seals(g,x,y,size,won,goal,dir){
  for(let i=0;i<goal;i++){
   const a=size*.42;g.save();g.translate(x+dir*(i+.5)*size*1.25,y);g.rotate(PI/4);g.fillStyle=i<won?gold:'#0b0e16a8';g.fillRect(-a,-a,a*2,a*2);g.strokeStyle=i<won?'#fff3cf':'#f0e7d38c';g.lineWidth=1.2;g.strokeRect(-a,-a,a*2,a*2);g.restore()
  }
 }

 // ---- Signs drawn by hand, one weight, used instead of system emoji.
 const signs={
  HIT:'M6 21v-4L3 13c-.8-1.300-.2-2.800 1.200-2.900L6 10V6.500C6 4.800 8.700 4.800 8.700 6.500 8.700 4 12 4 12 6.300 12 4.200 15.200 4.300 15.200 6.600 15.300 5 18.400 5.100 18.400 7.100V14c0 2-.9 3.200-2.400 4v3z',
  HEAVY:'M8 2l6 .5-.8 9.500 6.800 3.500c1.300.7 1.700 1.500 1.700 3V21H7.500L6.500 9zM1 5h4v2H1zM0 10h5v2H0zM2 15h4v2H2z',
  JUMP:'M12 1l8 9h-5v6H9v-6H4zM6 18h12v2H6zM8 21.500h8V23H8z',
  GUARD:'M12 1l9 3.500V11c0 5.500-3.500 9.800-9 12-5.500-2.200-9-6.500-9-12V4.500zM12 4.200L6 6.500V11c0 3.900 2.300 7 6 8.800z',
  THROW:'M15 3c5 0 8.500 2.600 8.500 6.200S20 15.400 15 15.400c-1.800 0-3.400-.3-4.700-.9C8.500 17.500 6 20 1.500 22L.5 19.200c3.700-1.700 5.700-3.700 7.200-6.300C6.900 11.800 6.500 10.600 6.500 9.200 6.500 5.600 10 3 15 3zM15 6c-3.300 0-5.500 1.300-5.500 3.200s2.200 3.200 5.500 3.200 5.500-1.300 5.500-3.200S18.300 6 15 6z',
  FURY:'M13 0c1 4 6 6.500 6 13.500C19 19.500 16 23.500 12 23.500S4.500 20.500 4.500 15c0-3 1.500-5 3-7 .3 2 1 3 2 3.700C9.500 7 10.500 3 13 0zM12.200 13c-1.700 2-2.700 3.300-2.700 5 0 1.900 1 3 2.600 3s2.700-1.200 2.700-3c0-2-1.500-3-2.600-5z'
 }
 function sign(name,label){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${signs[name]}"/></svg><span>${label}</span>`}


 // ---- The map of the world: ranges and water drawn in faint gold on night, one small picture for every place.
 function land(g,w,h){
  const r=dice(12);g.save();const q=g.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.6);q.addColorStop(0,'#1a2233');q.addColorStop(1,'#0c101a');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle=gold;g.lineWidth=1.6;g.globalAlpha=.2
  for(let i=0;i<22;i++){const x=r()*w,y=h*(.12+r()*.85),k=20+r()*34;g.beginPath();g.moveTo(x-k*1.2,y);g.lineTo(x-k*.1,y-k);g.lineTo(x+k*1.1,y);g.moveTo(x-k*.1,y-k);g.lineTo(x+k*.12,y-k*.45);g.lineTo(x-k*.06,y-k*.2);g.stroke()}
  for(let i=0;i<30;i++){const x=w*(.83+r()*.16),y=h*r();g.beginPath();g.moveTo(x-20,y);g.quadraticCurveTo(x-10,y-7,x,y);g.quadraticCurveTo(x+10,y-7,x+20,y);g.stroke()}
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
  g.save();g.translate(x,y);g.fillStyle='#121826';g.strokeStyle=here?gold:'#dcb87140';g.lineWidth=here?3:1.5;g.beginPath();g.ellipse(0,-2,46,40,0,0,PI*2);g.fill();g.stroke();g.fillStyle=here?gold:paper;if(!on)g.globalAlpha=.25
  for(const q of places[k]||[]){g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()}g.restore()
 }
 return {land,place,ink,paper,red,gold,band,rule,fade,font,ready,bar,seals,sign,big,small}
})()
