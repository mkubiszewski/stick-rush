// The run through the yard with keys only: clock, medals, ghost in a link, tricks. Every trick is really performed.
const assert=require('node:assert/strict'),B=require('../brawl.js'),A=require('../brawl-maps.js'),C=require('../brawl-course.js')
const {LEFT,RIGHT,UP,DOWN,JUMP,HIT,THROW}=B.bits,map=A.maps.findIndex(m=>m.yard)
function go(brain,o={}){
 const s=B.create({roster:[{},{},{},{}],mode:'lab',arena:map,seed:3});s.map=map;s.blocks=A.maps[map].solids.map(q=>q[4]===2?20:1);s.phase='fight';s.drop=1e9;s.twist=''
 s.players.forEach((p,i)=>Object.assign(p,{x:A.maps[map].spawn[i][0],y:600}));o.set?.(s);C.start(o.foe);const p=s.players[0],done=[];let last=0,r=null,gap=null
 for(let n=0;n<(o.n||2400)&&!r;n++){B.step(s,{0:{b:brain(p,n,s)}});for(const e of s.fx)if(e.id>last){last=e.id;const k=C.saw(e,done);if(k)done.push(k)}r=C.tick(p);gap=C.gap()??gap;o.each?.(s,n)}
 return {r,done:r?[...done,...C.ended(r,done)]:done,gap}
}
let far=0,still=0
const swing=(p,n)=>{still=p.x>far+1?0:still+1;far=Math.max(p.x,far);if(n===0)far=0;return p.act?.k==='swing'?(p.act.spin>0&&p.act.ang>.9?RIGHT:THROW|RIGHT):RIGHT|THROW|(still>10&&n%12<6||p.ground>=0&&n%20<5?JUMP:0)}
const jump=(p,n)=>{still=p.x>far+1?0:still+1;far=Math.max(p.x,far);if(n===0)far=0;return RIGHT|(still>3&&n%12<6||p.ground<0&&p.vy>0&&n%12<2?JUMP:0)}
const fast=go(swing),slow=go(jump);console.log('rings',fast.r.t,'lands',fast.r.lands,fast.done.join(),'· on foot',slow.r.t,'lands',slow.r.lands)
assert.equal(C.medal(fast.r.t),'złoto');assert.ok(slow.r.t>C.medals[1][1],'no silver without the scarf');assert.ok(fast.done.includes('rings')&&fast.done.includes('gold')&&!slow.done.includes('rings'))
// A friend's run survives the trip through a link; anything else is refused.
const text=C.pack(slow.r,'Ola & Jaś'),back=C.unpack('#'+text);assert.equal(back.name,'Ola & Jaś');assert.equal(back.t,slow.r.t);assert.ok(Math.max(...back.log.map((v,i)=>Math.abs(v-slow.r.log[i])))<=2);assert.ok(text.length<900,'short link '+text.length)
for(const bad of ['','#bieg=','#ABC123',text.slice(0,-3),text.replace(/^bieg=\d+/,'bieg=500'),text.replace(/^bieg=\d+/,'bieg=0001'),'bieg=1000.%E0%A4%A.'+'A'.repeat(64),'bieg=1000.x.'+'A'.repeat(244)])assert.equal(C.unpack(bad),null,bad.slice(0,30))
assert.equal(C.unpack(C.pack(slow.r,'<b>x</b>')).name,'bx/b')
// Against the slow ghost the fast run is ahead, and the ghost is somewhere behind.
const duel=go(swing,{foe:back});assert.ok(duel.gap<-3,'ahead '+duel.gap)
// Going back over the flag forgets the run; being put on the far side does not start one.
{const r=go((p,n)=>n<60?RIGHT:LEFT,{n:200});assert.equal(r.r,null);assert.ok(!C.on())}
{const r=go(()=>RIGHT,{n:200,set:s=>s.players[0].x=4000,});assert.equal(r.r,null)}
// The rest of the tricks, each from a place where a player would try it.
const place=(x,y,vx,vy)=>s=>Object.assign(s.players[0],{x,y,vx,vy,ground:-1})
const tries={
 glass:[p=>p.act?.k==='swing'?(p.act.spin>0&&p.act.ang>-.25&&p.act.ang<.3&&p.act.spin*p.act.len>12?RIGHT|DOWN:THROW|(p.act.spin>=0?RIGHT:LEFT)):p.x<2300?RIGHT|THROW:RIGHT,{set:place(2060,470,8,-3),n:500}],
 step:[(p,n)=>n?(p.act?.k==='swing'?THROW:RIGHT|THROW):JUMP|RIGHT,{set:s=>{place(610,520,6,3)(s);s.players[0].jumps=2;Object.assign(s.players[1],{x:640,y:600})}}],
 loop:[p=>THROW|(p.act?.spin>=0?RIGHT:LEFT)|(p.act?0:UP),{set:place(1040,500,6,-4),n:900}],
 drop:[(p,n)=>p.act?.k==='swing'?(p.act.spin>0&&p.act.ang>.75?RIGHT:THROW|RIGHT):p.x>1640&&p.ground<0?RIGHT|(p.y>470?HIT:0):RIGHT|THROW|(n?0:JUMP),{set:s=>{s.players[0].x=1240;Object.assign(s.players[1],{x:1870,y:600})},n:300}],
 throw:[(p,n)=>n>8&&n<60?THROW:0,{set:s=>{s.players[0].x=1240;Object.assign(s.players[1],{x:1400,y:600});Object.assign(s.players[2],{x:1560,y:600})},n:200}]
}
// Three landings at most: the same hands with another moment of letting go.
{let ok=0;for(const a of [.5,.6,.7,.8,1,1.1])for(const m of [5,9])for(const w of [14,20,26]){far=0;still=0;const r=go((p,n)=>{still=p.x>far+1?0:still+1;far=Math.max(p.x,far);return p.act?.k==='swing'?(p.act.spin>0&&p.act.ang>a?RIGHT:THROW|RIGHT):RIGHT|THROW|(still>10&&n%12<6||p.ground>=0&&n%w<m?JUMP:0)});if(r.done.includes('clean'))ok++}console.log('clean runs',ok);assert.ok(ok,'clean can be done')}
for(const [k,[brain,o]] of Object.entries(tries)){const r=go(brain,o);console.log(k,r.done.join());if(!process.env.D)assert.ok(r.done.includes(k),k+' can be done')}
console.log('Bieg OK')
