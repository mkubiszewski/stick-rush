const assert=require('node:assert/strict')
const {create,pick,step}=require('../ring.js')
function start(){
 const s=create()
 pick(s,1,'style',0)
 pick(s,0,'ready');pick(s,1,'ready')
 s.wait=0;s.players[0].x=450;s.players[1].x=510
 return s
}
function exchange(a,b){
 const s=start()
 step(s,[a,b],[a,b])
 for(let i=0;i<32;i++)step(s,[0,b],[0,0])
 return s.players
}
assert.deepEqual(exchange(8,8).map(p=>p.hp),[90,90])
assert.equal(exchange(8,32)[1].hp,100)
assert.equal(exchange(16,32)[1].hp,80)
const s=start()
for(let i=0;i<3;i++){
 s.players[0].hp=0;s.wait=0
 step(s,[0,0],[0,0])
 assert.equal(s.chooser,0)
 pick(s,0,'stage',3);pick(s,1,'stage',2)
 assert.equal(s.stage,3)
 if(i===2)assert.equal(s.phase,'end')
 pick(s,1,'ready');pick(s,0,'ready')
}
assert.deepEqual(s.sets,[0,1]);assert.deepEqual(s.wins,[0,0])
assert.equal(s.round,1)
s.wait=0;s.time=1
step(s,[0,0],[0,0])
assert.equal(s.winner,-1)
assert.deepEqual(s.wins,[0,0])
console.log('PvP OK')
