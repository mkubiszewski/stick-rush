const assert=require('node:assert/strict')
const B=require('../brawl.js'),Bot=require('../brawl-bot.js'),A=require('../brawl-maps.js'),G=require('../brawl-gear.js')
const {LEFT,RIGHT,DOWN,JUMP,HIT,HEAVY,GUARD,THROW}=B.bits
// Two players on flat ground, no drops, no cards.
function duel(gap=50){
 const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'ko',goal:3,seed:5})
 s.map=0;s.twist='';s.gift='';s.blocks=A.maps[0].solids.map((_,i)=>i?0:1);s.phase='fight';s.drop=1e9
 s.players.forEach((p,i)=>Object.assign(p,{x:600+i*gap,y:580,gun:null,f:i?-1:1}))
 for(let i=0;i<10;i++)B.step(s,{})
 return s
}
const press=(s,b,b1=0)=>{B.step(s,{0:{b},1:{b:b1}});B.step(s,{0:{b:0},1:{b:b1}})}
const wait=(s,n,b=0,b1=0)=>{while(n--)B.step(s,{0:{b},1:{b:b1}})}
const lost=s=>150-s.players[1].hp

// ---- Movement
{
 const s=duel(300),p=s.players[0],y=p.y
 wait(s,1,JUMP);wait(s,14,JUMP)
 assert.ok(y-p.y>95,'single jump')
 wait(s,1);wait(s,22,JUMP)
 assert.ok(y-p.y>190,'double jump')
 wait(s,90);assert.equal(p.y,580);assert.equal(p.jumps,0)
}
// ---- A varied route beats mashing over the same time.
function mash(ticks){
 const s=duel(46)
 for(let t=0;t<ticks;t+=2){B.step(s,{0:{b:HIT|RIGHT}});B.step(s,{0:{b:RIGHT}})}
 return lost(s)
}
function route(ticks){
 const s=duel(46),p=s.players[0],o=s.players[1]
 let finish=0,seen=0
 for(let t=0;t<ticks;t+=2){
  const c=p.chain,done=c.fam
  let b=0
  if(!p.act||p.act.hit){
   if(p.ground>=0&&!done.includes('jab'))b=HIT
   else if(p.ground>=0&&!done.includes('launch'))b=HEAVY
   else if(done.includes('launch')&&p.ground>=0&&p.chase<0)b=GUARD
   else if(p.ground<0&&!done.includes('air'))b=HIT
   else if(p.ground<0)b=HEAVY
  }
  press(s,b)
  for(const e of s.fx)if(e.id>seen){seen=e.id;if(e.t==='finish')finish++}
 }
 return {dmg:lost(s),finish,o}
}
const spam=mash(150),combo=route(150)
console.log('150 klatek: spam',spam.toFixed(0),'· kombos',combo.dmg.toFixed(0),'· finiszery',combo.finish)
assert.ok(combo.finish>=1,'four different moves end in a finisher')
assert.ok(combo.dmg>spam*1.5,'variety beats mashing')

// ---- Defence
{
 const s=duel()
 B.step(s,{0:{b:HIT},1:{b:GUARD}});wait(s,12,0,GUARD)
 assert.equal(lost(s),0);assert.ok(s.players[0].stun>20,'parry stuns the attacker')
 const g=duel();wait(g,30,0,GUARD);B.step(g,{0:{b:THROW},1:{b:GUARD}})
 assert.ok(lost(g)>4,'grab beats block')
 const d=duel();d.shots.push({k:'bullet',x:560,y:540,vx:23,vy:0,r:4,owner:1,team:1,age:0,life:60,bounce:0,dmg:13,seen:[],open:0})
 wait(d,3);assert.ok(d.players[0].hp<150)
}
// ---- Every weapon hurts or moves the rival and runs out.
for(const k of G.names){
 const s=duel(k==='katana'||k==='hammer'?60:170),o=s.players[1]
 s.players[0].gun={k,n:3}
 let moved=0
 for(let t=0;t<500;t++){B.step(s,{0:{b:t%4<2?HIT:0},1:{b:0}});moved=Math.max(moved,Math.abs(o.x-770),150-o.hp)}
 assert.ok(moved>4,k+' does something')
 assert.notEqual(s.players[0].gun?.k==='boomer'?'':s.players[0].gun?.n,3,k+' uses ammo')
}
// ---- Every card has an effect.
G.cards.forEach((c,i)=>{
 const t=c.curse?G.stats([],[i]):G.stats([i],[])
 assert.notDeepEqual(t,G.base(),c.name)
})
// ---- Loser picks, card stays, match ends at the goal.
{
 const s=duel()
 for(let r=0;r<3;r++){
  s.phase='fight';s.players[1].hp=1;s.players[1].inv=0;s.players[1].revive=0;s.players[1].dead=false;s.players[0].dead=false
  s.players[1].dead=true
  s.kind='ko';wait(s,1)
  assert.equal(s.phase,'outro')
  while(s.phase==='outro')wait(s,1)
  if(r===2)break
  assert.equal(s.phase,'cards');assert.deepEqual(s.picks.map(q=>q.id),[1])
  wait(s,50);B.card(s,0,0);B.card(s,1,2)
  assert.equal(s.roster[1].cards.length,r+1);assert.equal(s.roster[0].cards.length,0)
  while(s.phase!=='fight')wait(s,1)
 }
 assert.equal(s.phase,'end');assert.equal(s.roster[0].wins,3)
 wait(s,95);press(s,HIT);assert.equal(s.phase,'end')
 press(s,0,HIT);assert.equal(s.phase,'intro');assert.equal(s.roster[0].wins,0)
}
// ---- Special rounds
function special(kind){
 const s=duel();s.kind=kind;return s
}
{
 const s=special('bomb');s.bomb={owner:0,fuse:400,lock:0}
 press(s,HIT);wait(s,12);assert.equal(s.bomb.owner,1)
 wait(s,460);assert.deepEqual(s.won,[0])
 const c=special('crown');c.crown={x:0,y:0,owner:1,time:{1:599}}
 wait(c,2);assert.deepEqual(c.won,[1])
 const b=special('ball');b.map=A.pitch;b.blocks=A.maps[A.pitch].solids.map(()=>1);b.ball={x:1230,y:560,vx:0,vy:0,r:24,score:[1,0],hold:0,last:0}
 wait(b,2);assert.deepEqual(b.won,[0])
}
// ---- Network copy: a guest that replays input lands on the host state.
{
 const s=duel(200),guest=B.unpack(JSON.parse(B.pack(s)))
 for(let t=0;t<90;t++){
  const inp={0:{b:t%40<20?RIGHT|(t%9?0:JUMP):LEFT},1:{b:t%30<4?HIT:LEFT}}
  B.step(s,inp);B.step(guest,inp)
 }
 for(const i of [0,1])assert.ok(Math.hypot(s.players[i].x-guest.players[i].x,s.players[i].y-guest.players[i].y)<2)
 assert.ok(B.pack(s).length<6000,'snapshot stays small')
}
// ---- Every spawn is above solid ground.
A.maps.forEach(m=>m.spawn.forEach(([x,y])=>assert.ok(m.solids.some(q=>{
 const reach=q[5]?Math.abs(q[5][0]):0
 return ![6,7].includes(q[4])&&x>=q[0]-reach&&x<=q[0]+q[2]+reach&&q[1]+(q[5]?Math.abs(q[5][1]):0)>=y
}),m.name+' '+x)))
// ---- Whole matches of bots: always finish, never produce a broken number.
let rounds=0
for(let g=0;g<18;g++){
 const n=2+g%3,coop=g%6===5
 const s=B.create({roster:Array.from({length:n},(_,i)=>({name:'b'+i,bot:true})),mode:coop?'coop':'mix',goal:4,seed:g*977+3}),mem={}
 let t=0
 while(s.phase!=='end'&&s.round<60&&t++<200000){
  const inp={},before=s.phase
  for(const id in s.pads)inp[id]=Bot.think(s,+id,mem[id]??={},+id>9?0:g%3)
  B.step(s,inp)
  if(before==='fight'&&s.phase==='outro'){rounds++;assert.ok(s.time<6000,'round ends '+s.kind)}
  for(const p of s.players)assert.ok(Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp))
 }
 assert.ok(s.phase==='end'||s.round>=60,'match ends')
}
console.log('Rozróba OK ·',rounds,'rund botów')
