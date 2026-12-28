// Plays chapter 2 with keys from wherever it stands.
module.exports=({start})=>{const g=start('ch2'),b=g.bits,on=k=>g.beat===k
const steps={siano:()=>g.play(()=>on('abordaz'),1130,3000),abordaz:()=>g.play(()=>on('znaki'),3000,9000),znaki:()=>g.play(()=>on('wyscig'),3400,9000),
wyscig:()=>g.play(()=>on('postoj'),5000,6000),postoj:()=>{g.go(1010);g.wait(300);g.go(700);g.tap(b.HIT,4);g.go(400);g.tap(b.HIT,4);g.until(()=>on('swit'),400)},swit:()=>g.play(()=>on('karczma'),6880,1500),karczma:()=>g.play(()=>g.s.phase==='cards'||g.s.world.at!=='ch2',g=>g.g.b.won?1860:900,9000)}
for(let n=0;g.s.world.at==='ch2'&&g.s.phase!=='cards'&&n<20;n++)steps[g.beat]()}
