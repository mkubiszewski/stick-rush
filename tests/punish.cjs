// Perfect defence and what it buys: a dodge at the last moment, a parry, and the one strong answer after them.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),A=require('../brawl-maps.js'),{LEFT,RIGHT,HIT,HEAVY,GUARD}=B.bits
function duel(gap=60){
 const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'ko',goal:3,seed:5})
 s.map=A.maps.findIndex(m=>m.name==='Dojo');s.twist='';s.gift='';s.blocks=A.maps[s.map].solids.map(()=>1);s.phase='fight';s.drop=1e9
 s.players.forEach((p,i)=>Object.assign(p,{x:560+i*gap,y:600,gun:null,f:i?-1:1}));for(let i=0;i<10;i++)B.step(s,{});return s
}
const seen=(s,log)=>{for(const e of s.fx)if(e.at===s.tick)log.push(e.t)}
// The rival strikes heavily; the player dodges `early` ticks before the blow would land.
function dodge(early,dir=RIGHT){
 const s=duel(),[p,o]=s.players,log=[],w=require('../brawl-gear.js').moves.launch[0]
 B.step(s,{1:{b:HEAVY}});let n=0,done=false
 for(;n<90;n++){const go=!done&&o.act?.age===w-early;if(go)done=true;B.step(s,{0:{b:go?GUARD|dir:0},1:{b:0}});seen(s,log)}
 return {s,p,o,log}
}
{const {log,p}=dodge(2);assert.ok(log.includes('slip'),'a dodge at the last moment is perfect');assert.equal(p.hp,p.max)}
{const {log}=dodge(9);assert.ok(!log.includes('slip'),'an early dodge is only a dodge')}
{const s=duel(200),log=[];B.step(s,{0:{b:GUARD|RIGHT}});for(let i=0;i<40;i++){B.step(s,{0:{b:0}});seen(s,log)}assert.ok(!log.includes('slip'),'dodging nothing earns nothing')}
// After it the attacker staggers long enough for one answer, and that answer is stronger. Once.
function answer(ready){
 const s=duel(56),[p,o]=s.players,log=[];if(ready)p.ripe=50
 B.step(s,{0:{b:HIT}});for(let i=0;i<40;i++){B.step(s,{0:{b:0}});seen(s,log)}
 return {lost:o.max-o.hp,log,ripe:p.ripe}
}
{const a=answer(false),b=answer(true);assert.ok(b.lost>a.lost*1.4,'counter '+b.lost+' vs '+a.lost);assert.ok(b.log.includes('counter'));assert.ok(!a.log.includes('counter'));assert.equal(b.ripe,0,'one answer, not a buff')}
// A parry opens the same door.
{const s=duel(),[p,o]=s.players;B.step(s,{1:{b:HEAVY}});for(let i=0;i<60&&!p.ripe;i++)B.step(s,{0:{b:o.act?.age===6?GUARD:0},1:{b:0}});assert.ok(p.ripe>0,'a parry is ripe for an answer');assert.ok(o.stun>20)}
// The slow breath is short and always ends.
{const {s}=dodge(2);assert.equal(s.slow||0,0)}
// Nobody is caught in it forever: after a perfect dodge the victim can guard again within a second.
{const {o}=dodge(2);assert.equal(o.stun,0)}
console.log('Kontra OK')
// Online the host's blows wait; no press may get lost when the wait grows or shrinks, and walking never waits.
{
 const {Even:E}=require('../brawl-net.js'),line=[],got=[];let was=0
 for(let t=0;t<120;t++){const now=(t%10<2?HIT:0)|(t<60?RIGHT:LEFT),held=t<40?0:t<80?5:2,old=E.pass(line,held,{b:now,a:null}),b=E.blend(was,old?old.b:was,now);if(b&HIT&&!(was&HIT))got.push(t);if(!(old&&old.b&HIT))assert.equal(b&3,now&3,'legs answer at once');was=b}
 assert.equal(got.length,12,'every press arrives once: '+got)
 assert.equal(E.wait(3,[]),0);assert.equal(E.wait(0,[40]),5);assert.equal(E.wait(3,[6.8]),3)
}
