// Every arena gives the scarf something: each ring can be reached with keys alone, carries faster than legs, and lets go into a place where one lives.
const assert=require('node:assert/strict'),B=require('../brawl.js'),A=require('../brawl-maps.js'),{LEFT,RIGHT,JUMP,THROW}=B.bits
const names=A.maps.filter(m=>!m.yard),out=[],bad=[]
function one(map,[hx,hy]){
 let caught=0,safe=0,fast=0,tries=0
 for(const from of [-260,-200,-150,-100,-60,60,100,150,200,260])for(const hold of [14,24,36,50]){
  const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'duel',goal:9,seed:7,arena:map});s.map=map;s.blocks=A.maps[map].solids.map(q=>q[4]===2||q[4]===5?40:1);s.phase='fight';s.time=100;s.twist=s.gift='';s.wait=0
  const [p,o]=s.players,x=hx+from,dir=from<0?RIGHT:LEFT,floor=A.maps[map].solids.filter(q=>q[0]<=x&&q[0]+q[2]>=x&&q[1]>hy+90&&![6,7].includes(q[4])).sort((a,b)=>a[1]-b[1])[0];if(!floor)continue
  Object.assign(p,{x,y:floor[1],vx:0,vy:0,f:from<0?1:-1,inv:0});Object.assign(o,{x:-5000,y:-5000,hide:1,inv:1e6});tries++
  let swing=0,top=0,gone=false;for(let i=0;i<190&&!gone;i++){o.x=640;o.y=-900;o.vy=0;const on=p.act?.k==='swing';if(on)swing++;const held=swing<hold,k=dir|(i<12?JUMP:0)|(i>7&&held?THROW:0);B.step(s,{0:{b:swing>=hold&&!on&&i%60>30?dir^LEFT^RIGHT:k},1:{b:0}});if(swing&&!on)top=Math.max(top,Math.abs(p.vx));gone=p.dead||s.fx.some(e=>e.t==='back'&&e.a===0)}
  if(swing){caught++;fast=Math.max(fast,top);if(!gone)safe++}
 }
 return {caught,safe,fast,tries}
}
for(const m of names){const at=A.maps.indexOf(m);if(!m.hooks?.length){bad.push(m.name+': no ring');continue}
 const r=m.hooks.map(h=>one(at,h));out.push(m.name+' '+r.map(q=>`${q.caught}/${q.tries}, cało ${q.safe}, ${q.fast.toFixed(1)}`).join(' | '));r.forEach((q,i)=>{if(!q.caught||!q.safe||q.fast<6)bad.push(m.name+' ring '+i+' '+JSON.stringify(q))})}
console.log(out.join('\n'));assert.deepEqual(bad,[]);console.log('Obręcze OK')
