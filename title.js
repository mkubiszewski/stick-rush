// The picture behind the menus. The same painted world and the same fighters as in the game, seen from a quiet distance.
const Title=(()=>{
 const {sin,min,max,PI}=Math
 const edge=(x,W,H,tall)=>tall?H*(.5-.012*sin(x/W*3)):H*(.9-.1*(1-Math.cos(min(1,max(0,(x/W-.32)/.4))*PI))/2)
 function ground(g,W,H,t,tall,p){
  const top=x=>edge(x,W,H,tall),q=g.createLinearGradient(0,H*(tall?.48:.78),0,H*(tall?.6:1));q.addColorStop(0,World.mix(p.body,p.dark,.4));q.addColorStop(1,p.dark)
  g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+8;x+=8)g.lineTo(x,top(x));g.lineTo(W+8,H);g.closePath();g.fillStyle=q;g.fill()
  g.strokeStyle=World.alpha(p.light,.5);g.lineWidth=1.5;g.beginPath();for(let x=0;x<=W+8;x+=8)g.lineTo(x,top(x));g.stroke()
  if(!['grass','moss','snow'].includes(p.top))return
  g.lineCap='round';for(let i=0;i<W/3.4;i++){const r=sin(i*91.7)*.5+.5,x=i*3.4+r*3,l=(3+r*r*17)*min(1.4,H/520),s=sin(t/38+x*.018)*l*.22;g.strokeStyle=i%6?World.mix(p.body,p.dark,.3):World.mix(p.body,p.light,.4);g.lineWidth=1.1+r;g.beginPath();g.moveTo(x,top(x)+2);g.quadraticCurveTo(x+s*.3,top(x)-l*.6,x+s+l*.15,top(x)-l);g.stroke()}
 }
 function fighter(g,x,y,k,f,col,t,ready,id){
  const b=sin(t/19+id*2),pose=[...Poses.idle];if(!ready){pose[1]=1+b;pose[3]=14+b*2;pose[4]=26+b*3;pose[5]=-12;pose[6]=6}else{pose[1]+=b*1.5;pose[4]+=b*3;pose[6]-=b*3}
  const pts=Poses.joints(pose,{x,y,h:66*k,f,vx:0,vy:0},0,0),[nx,ny]=pts[1]
  // The scarf rides a steady wind.
  const chain=Array.from({length:9},(_,i)=>({x:nx-f*i*8.5*k,y:ny+(i*-1.1+sin(t/15-i*.62+id)*i*1.15)*k}))
  g.fillStyle='#00000066';g.beginPath();g.ellipse(x,y+1,26*k,4*k,0,0,PI*2);g.fill();Figure.paint(g,pts,{k,f,col,ticks:t,chain,id})
 }
 // o: sky, night, duel, calm, dpr
 function paint(g,W,H,t,o){
  const tall=H>W,time=o.calm?0:t,cam={x:640+(o.calm?0:sin(t/1100)*150),y:355,z:1};World.backdrop(g,W,H,cam,o.sky,o.night,time,o.dpr,o.calm,tall,640)
  const p=World.look();ground(g,W,H,time,tall,p)
  const k=tall?min(W/330,H/600):H/330*(W<900?.98:o.aside?.92:1.05),at=tall?.5:o.aside&&W>860?.545:.71,y=x=>edge(x,W,H,tall)+2
  if(o.duel){const d=62*k;for(const f of [1,-1]){const x=W*at-f*d;World.stand(g,x,y(x),66*k,1);fighter(g,x,y(x),k,f,f>0?'#ff5a3c':'#3ad6f0',time,1,f>0?0:1)}}
  else{const x=W*(o.aside&&at<.6&&!tall?.58:at);World.stand(g,x,y(x),66*k,1);fighter(g,x,y(x),k*1.06,tall?1:-1,'#ff5a3c',time,0,0)}
  World.front(g,cam,true)
  // Shade under the words.
  const c=p.dark,q=tall?g.createLinearGradient(0,H*.36,0,H*.62):g.createLinearGradient(0,0,W*.68,0);q.addColorStop(tall?1:0,World.alpha(c,tall?.94:.95));q.addColorStop(tall?.45:.45,World.alpha(c,tall?.5:.74));q.addColorStop(tall?0:1,World.alpha(c,0));g.fillStyle=q;g.fillRect(0,0,W,H)
 }
 return {paint}
})()
