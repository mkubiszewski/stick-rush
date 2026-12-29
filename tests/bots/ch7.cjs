module.exports=({start,b})=>{const g=start('ch7',{done:['ch1','ch2'],beat:process.env.BEAT||'',trace:1,f:{letter:1,glasses:1,door:1},hab:{kl:[200,-1,120]}}),on=k=>g.beat===k,T=(x)=>{g.go(x);g.wait(3);g.tap(b.HIT,30)}
const steps={czolo:()=>g.go(1600),deski:()=>{g.until(()=>!on('deski'),2500,i=>i%80===0?b.THROW:0)},medal:()=>g.until(()=>!on('medal'),2500,i=>g.way(2400,i)),
bieg:()=>g.until(()=>!on('bieg'),3000,i=>g.ring(g.p)||(i%37===0?b.THROW:g.way(4700,i))),bieg2:()=>g.until(()=>!on('bieg2'),3000,i=>g.ring(g.p)||(i%37===0?b.THROW:g.way(7400,i))),
rzut:()=>g.until(()=>!on('rzut'),1500,i=>g.way(7560,i)),cisza:()=>g.until(()=>!on('cisza'),4000,i=>g.way(2060,i)),
kolacja:()=>{const f=()=>g.s.world.f.sup||0;if(!(f()&1)){T(1190);g.until(()=>!on('kolacja'),200);return}if(!(f()&2)){T(1332);g.until(()=>f()&2,700)}if(!(f()&4)){T(2202);g.until(()=>f()&4,900)}T(2866);g.wait(200);T(1220);g.wait(200);g.until(()=>g.g.b.kol,2000);T(2760)},
gwiazda:()=>g.until(()=>!on('gwiazda'),900),lampa:()=>g.until(()=>!on('lampa')||g.s.phase!=='fight',3000)}
try{let n=0;while(g.s.world.at==='ch7'&&n++<14){const k=g.beat;(steps[k])();if(k==='lampa')break}}catch(e){console.log(e.stack.slice(0,300),g.s.phase,g.g.b&&JSON.stringify(g.g.b).slice(0,300))}
console.log('end',g.s.phase,g.s.world.at,g.ticks/3600,JSON.stringify(g.s.world.f),g.g.chain?.length)}
