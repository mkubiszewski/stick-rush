// Plays chapter 1 with keys from wherever it stands.
module.exports=({start})=>{const g=start('ch1'),b=g.bits,on=k=>g.beat===k
const steps={lot:()=>g.until(()=>on("sen"),2600,()=>{const p=g.p,a=p.act;return p.x>4150?(p.x<4430?b.RIGHT:g.ticks%40<3?b.THROW:0):a?.k==="swing"&&a.spin>0&&a.ang>.6?b.RIGHT:b.THROW|b.RIGHT}),sen:()=>g.play(()=>on('rozbiorka'),1700,12000),pierscienie:()=>g.play(()=>on('drzwi'),5100,4000),wieczor:()=>g.until(()=>on('budka'),900),rozbiorka:()=>g.play(()=>on('kuchnia'),3000,3000),kuchnia:()=>{if(!process.env.RUSH){g.go(3330);g.tap(b.HIT,2);g.wait(700)}g.play(()=>on('drzwi'),5100,4000)},
drzwi:()=>g.play(()=>on('drabina'),6000,4000),drabina:()=>g.play(()=>on('budka'),5960,4000),budka:()=>{g.go(1240);g.tap(b.HIT,4);g.go(620);g.wait(700);g.go(2560);g.until(()=>g.s.phase==='cards'||g.s.world.at!=='ch1',700,i=>i%60===5?b.HIT:0)}}
for(let n=0;g.s.world.at==='ch1'&&g.s.phase!=='cards'&&n<20;n++)(steps[g.beat]||steps.sen)()}
