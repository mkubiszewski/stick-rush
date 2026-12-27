const assert=require('node:assert/strict')
const {create,pick,step}=require('../ring.js')
function start(rule=0){
 const s=create()
 pick(s,0,"rule",rule)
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
 advance(s,61)
 assert.equal(s.chooser,0)
 pick(s,0,'stage',3);pick(s,1,'stage',2)
 assert.equal(s.stage,3)
 if(i===2)assert.equal(s.phase,'end')
 pick(s,1,'ready');pick(s,0,'ready')
}
assert.deepEqual(s.sets,[0,1]);assert.deepEqual(s.wins,[0,0])
assert.equal(s.round,1)
s.wait=0;s.time=1
advance(s,61)
assert.equal(s.winner,-1)
assert.deepEqual(s.wins,[0,0])

function advance(s,n,held=[0,0]){
 while(n--)step(s,held,[0,0])
}
const bomb=start(1)
step(bomb,[0,0],[8,0]);advance(bomb,6)
assert.equal(bomb.bomb,1)
advance(bomb,35)
bomb.players[0].x=450;bomb.players[1].x=510
step(bomb,[0,32],[8,32]);advance(bomb,6,[0,32])
assert.equal(bomb.bomb,0)
assert.equal(bomb.players[1].parries,1)
assert.ok(bomb.fuse<350)
advance(bomb,370)
assert.equal(bomb.players[0].hp,68)
assert.equal(bomb.bomb,-1)
const ball=start(2)
ball.players[0].x=410;ball.players[1].x=730
ball.orb.delay=0
step(ball,[0,0],[8,0]);advance(ball,6)
assert.equal(ball.orb.speed,9)
advance(ball,25)
step(ball,[0,32],[0,32]);advance(ball,5,[0,32])
assert.equal(ball.orb.speed,-11)
advance(ball,40)
assert.equal(ball.players[0].hp,80)
const sea=start(3)
sea.players[0].x=835;sea.players[1].x=908
advance(sea,10,[0,2])
assert.equal(sea.players[1].out,false)
step(sea,[0,0],[16,0]);advance(sea,32)
assert.equal(sea.players[1].out,true)
advance(sea,60)
assert.equal(sea.winner,0)
const dodge=start()
step(dodge,[2,0],[34,8]);advance(dodge,12)
assert.ok(dodge.players[0].x>dodge.players[1].x)
assert.equal(dodge.players[0].hp,100)
assert.ok(dodge.players[0].reload>0)
const choice=create()
pick(choice,1,'rule',2)
assert.equal(choice.rule,1)
console.log('PvP OK')
