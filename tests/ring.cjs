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

// Both seats have a usable Rush on spawn. No movement or prior hit is required.
for(let id=0;id<2;id++){
 const duel=create()
 pick(duel,0,'rule',0)
 pick(duel,0,'ready');pick(duel,1,'ready')
 advance(duel,120)
 const p=duel.players[id],other=duel.players[1-id]
 const key=id?[0,64]:[64,0]
 step(duel,key,key)
 assert.equal(p.move,64)
 assert.equal(p.bar,0)
 advance(duel,60)
 assert.equal(other.hp,74)
 step(duel,key,key)
 assert.equal(p.move,0)
 advance(duel,540)
 assert.equal(p.bar,100)
}
for(const stage of [0,2]){
 const duel=start()
 duel.stage=stage
 const p=duel.players[0]
 step(duel,[4,0],[4,0])
 advance(duel,16,[4,0])
 assert.equal(p.jumps,1)
 step(duel,[6,0],[4,0])
 assert.equal(p.jumps,2)
 const v=p.v
 step(duel,[4,0],[4,0])
 assert.ok(p.v<v)
 advance(duel,5)
 assert.ok(p.y>135)
 step(duel,[64,0],[64,0])
 advance(duel,20)
 assert.equal(duel.players[1].hp,74)
 assert.equal(p.jumps,0)
}
const chain=start()
step(chain,[8,0],[8,0]);advance(chain,9)
step(chain,[64,0],[64,0])
assert.equal(chain.players[0].move,64)
advance(chain,15)
assert.equal(chain.players[1].hp,64)

// Clean contacts leave a mark. Deflections and absorbed hits do not.
const lift=start()
step(lift,[0,0],[16,0]);advance(lift,30)
assert.equal(lift.marks[0][5],'lift')
assert.ok(lift.players[1].y>0)
const slam=start()
slam.players[1].x=640
slam.players[1].hp=22
step(slam,[0,0],[4,0]);advance(slam,12)
step(slam,[0,0],[16,0]);advance(slam,12)
assert.equal(slam.players[0].y,0)
assert.equal(slam.players[1].hp,0)
assert.deepEqual(slam.marks[0].slice(4),[3,'slam'])
advance(slam,60)
assert.equal(slam.winner,0)
pick(slam,0,'ready');pick(slam,1,'ready')
assert.equal(slam.marks.length,0)
for(const delay of [0,14]){
 const guard=start()
 advance(guard,delay,[0,32])
 step(guard,[0,32],[8,32]);advance(guard,12,[0,32])
 assert.equal(guard.marks.length,0)
 assert.equal(guard.players[1].hp,delay?98:100)
}
const trade=start()
step(trade,[0,0],[8,8]);advance(trade,6)
assert.equal(trade.marks.length,2)
assert.deepEqual(trade.marks.map(x=>x[3]),[1,-1])

function parry(id,rule=0){
 const duel=start(rule)
 const bits=id?[8,32]:[32,8]
 step(duel,bits,bits)
 advance(duel,6,id?[0,32]:[32,0])
 assert.equal(duel.counter.owner,id)
 return duel
}
for(const id of [0,1]){
 const toss=parry(id,1),clock=toss.time,fuse=toss.fuse
 step(toss,[0,0],id?[16,0]:[0,16])
 assert.equal(toss.counter.action,0)
 step(toss,[0,0],id?[0,16]:[16,0])
 advance(toss,12)
 assert.ok(toss.players[1-id].y>120)
 advance(toss,12)
 assert.equal(toss.time,clock)
 assert.equal(toss.fuse,fuse)
 assert.equal(toss.counter,null)
 assert.equal(toss.players[1-id].hp,88)
 assert.ok(toss.players[0].x>toss.players[1].x)
 assert.equal(toss.bomb,1-id)
 const punch=parry(id)
 step(punch,[0,0],id?[0,8]:[8,0]);advance(punch,9)
 assert.equal(punch.players[1-id].hp,84)
 assert.ok(punch.players[0].x<punch.players[1].x)
}
const expire=parry(1)
advance(expire,40)
assert.equal(expire.counter,null)
assert.equal(expire.players[0].hp,100)
const rescue=parry(0,3)
rescue.players[0].x=52;rescue.players[1].x=112
step(rescue,[0,0],[16,0]);advance(rescue,95)
assert.equal(rescue.players[1].out,true)
assert.equal(rescue.winner,0)
const knockout=parry(1)
knockout.players[0].hp=16
step(knockout,[0,0],[0,8]);advance(knockout,69)
assert.equal(knockout.winner,1)
console.log('PvP OK')
