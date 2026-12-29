// key-only player of the last side story. o: idle (never touches anything), players, seed, f (flags)
module.exports=(start,b,o={})=>{
 const g=start('s7',{done:['ch1'],ends:['stone-offered'],back:{at:'ch9',beat:'',f:{},side:1},text:'skip',seed:o.seed,players:o.players,f:o.f||{side:'stone',kl9:'offered'}}),s=g.s
 let n=0
 while(s.world.at==='s7'&&s.phase!=='end'){
  if(++n>30000)throw Error('stuck in '+g.beat+' '+JSON.stringify(s.saga.b).slice(0,300))
  const q=s.saga.b,p=g.p;if(o.idle||!p||g.beat!=='stol'){g.wait(1);continue}
  const go=x=>g.hold(x>p.x?b.RIGHT:b.LEFT,2)
  if(!q.set){if(p.x<(o.at||1000))go(3000);else g.tap(b.HIT,6);continue}
  if(q.want&&!q.pass){
   const d=s.saga.props.find(r=>r.k===q.want[1]),w=s.players.find(r=>r.kind===q.want[0]),side=Math.sign(w.x-d.x)||1,x=d.x+side*120
   if(d.v||p.act)g.wait(1);else if(Math.abs(p.x-x)>14)go(x);else{g.hold(side>0?b.LEFT:b.RIGHT,2);g.tap(b.THROW,20)}
   continue
  }
  if(q.dusk){const c=s.saga.props.find(r=>r.k==='krzeslo7');if(Math.abs(p.x-c.x)>14)go(c.x);else g.tap(b.HIT,8);continue}
  g.wait(1)
 }
 return {g,at:s.world.at,ticks:g.ticks}
}
