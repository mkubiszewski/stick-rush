module.exports=({start,b})=>{const E=process.env,g=start('ch9',{done:['ch1'],beat:E.BEAT||'',trace:1,f:{letter:1,glasses:1,door:1,told:+(E.TOLD??1),under:+(E.UNDER??1),wed:+(E.WED??3),olek:+(E.OLEK??1),zofia:1,...(E.KL9?{kl9:E.KL9}:{}),...(E.SF?{side:E.SF}:{}),...(E.LOS?Object.fromEntries('zofia kluska lena tragarz hipolit sasiadka wit bec'.split(' ').map((k,i)=>['los.'+k,+E.LOS[i]])):{})},hab:{kl:[200,-1,120]}}),on=k=>g.beat===k
const KL=E.KL||'hold',HANDS=E.HANDS||'hold',SIDE=E.SIDE||'stone',IDLE=E.IDLE
const air=t=>g.s.players.find(o=>o.tag===t&&o.part)
const near=(p,how,i)=>{const d=p.x-g.p.x;if(how==='none')return 0;const e=g.s.saga.edge;if(p.part.st==='fall')return Math.hypot(d,p.y-g.p.y)<330?(i%10?0:b.THROW):g.way(Math.min(p.x,e-30),i);const tx=Math.min(p.x-60,e-40);if(Math.abs(g.p.x-tx)>30)return g.way(tx,i);return how==='hold'?b.THROW:(i%60===0?b.THROW:0)}
const steps={
 zmierzch:()=>{g.go(10820);g.until(()=>!on('zmierzch'),3000,i=>i%60===0?b.THROW:i%60===30?b.HIT:0)},
 bec:()=>g.until(()=>!on('bec'),7000,i=>g.keys(g.s.saga.goal??undefined,i)),
 rozbior:()=>g.until(()=>!on('rozbior'),4000,i=>{const p=air('sprawa');if(p&&HANDS!=='none'&&Math.hypot(p.x-g.p.x,p.y-g.p.y)<330)return i%8?0:b.THROW;const q=g.g.props.filter(o=>o.k==='klamra9'&&!o.on).sort((m,n)=>n.x-m.x)[0];if(!q)return g.way(3700,i);const d=q.x-g.p.x;return Math.abs(d)<44&&(d<0)===(g.p.f<0)?(i%9?0:b.HIT):g.way(d<0?q.x+20:q.x-20,i)}),
 krawedz:()=>g.until(()=>!on('krawedz'),14000,i=>{const p=g.s.players.find(o=>o.tag==='sprawa');if(!p)return 0;if(p.part)return near(p,HANDS,i);const d=p.x-60-g.p.x;return HANDS==='none'?0:Math.abs(d)>30?g.way(p.x-60,i):b.THROW}),
 para:()=>g.until(()=>!on('para'),3000,i=>g.way(1880,i)),
 kluska:()=>g.until(()=>!on('kluska'),4000,i=>{const p=air('kluska');if(!p)return 0;if(Math.abs(g.p.x-1850)>20&&!g.g.b.end&&p.part.st==='climb')return g.way(1850,i);if(g.g.b.t<420||KL==='none')return 0;return KL==='hold'?b.THROW:(i%60===0?b.THROW:0)}),
 kladka:()=>{const T=x=>{g.go(x);g.wait(3);g.tap(b.HIT,60)};if(!IDLE){T(10880-300);T(10880-180);g.tap(b.HIT,60);T(11010+420)}g.until(()=>!on('kladka'),5000,i=>g.way(SIDE==='stone'?11010+260:10880-260,i))},
 lata:()=>g.until(()=>!on('lata'),1500),
 latarnia:()=>g.until(()=>g.s.phase==='end'||!on('latarnia'),6000,i=>IDLE?0:i>100&&i<900||i>1700&&i<1950?b.THROW:0)}
if(IDLE)for(const k of ['zmierzch','bec','rozbior','krawedz','para','kluska','kladka'])steps[k]=()=>g.until(()=>!on(k)||g.s.phase!=='fight',12000)
try{let n=0;while(g.s.world.at==='ch9'&&g.s.phase!=='end'&&n++<14)steps[g.beat]()}catch(e){console.log(e.stack.slice(0,400),g.s.phase,JSON.stringify(g.g.b).slice(0,300))}
console.log('end',g.s.phase,g.s.world.at,(g.ticks/3600).toFixed(1),JSON.stringify(g.s.world.f),JSON.stringify(g.s.world.ends),JSON.stringify(g.s.world.hab))}
