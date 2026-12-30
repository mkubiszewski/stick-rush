const assert=require('node:assert/strict')
const B=require('../brawl.js'),Bot=require('../brawl-bot.js'),A=require('../brawl-maps.js'),G=require('../brawl-gear.js')
const {LEFT,RIGHT,DOWN,JUMP,HIT,HEAVY,GUARD,THROW,FURY}=B.bits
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
const FULL=G.base().hp
const lost=s=>FULL-s.players[1].hp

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
// Attack, Heavy, Attack, dodge into a chase, Attack in the air, Meteor: what the help screen teaches.
function route(ticks){
 const s=duel(46),p=s.players[0]
 let finish=0,seen=0,moves=new Set()
 for(let t=0;t<ticks;t+=2){
  const k=p.act?.k,landed=p.act?.hit
  let b=0
  if(!p.act&&p.ground>=0&&!p.chain.n)b=HIT
  else if(k==='jab1'&&landed)b=HEAVY
  else if(k==='knee'&&landed)b=HIT
  else if(p.chain.fam.includes('upper')&&p.ground>=0&&p.chase<0&&(!p.act||landed))b=GUARD
  else if(p.ground<0&&p.chase<0&&!p.act)b=HIT
  else if(k==='air'&&landed)b=HEAVY
  press(s,b)
  if(k)moves.add(k)
  for(const e of s.fx)if(e.id>seen){seen=e.id;if(e.t==='finish')finish++}
 }
 return {dmg:lost(s),finish,moves:[...moves]}
}
const spam=mash(150),combo=route(150)
console.log('Droga:',combo.moves.join(' → '));console.log('150 klatek: spam',spam.toFixed(0),'· kombos',combo.dmg.toFixed(0),'· finiszery',combo.finish)
assert.ok(combo.finish>=1,'five different moves end in a finisher')
assert.ok(combo.dmg>spam*1.5,'variety beats mashing')
// ---- Every written string comes out move by move.
for(const [keys,want] of [['JJJ','jab1 jab2 hook'],['JJK','jab1 jab2 spin'],['JKJ','jab1 knee upper'],['JKK','jab1 knee axe'],['K','launch']]){
 const s=duel(300),p=s.players[0],seen=[]
 for(const c of keys){press(s,c==='J'?HIT:HEAVY);for(let i=0;i<60&&(!p.act||seen.at(-1)===p.act.k);i++)wait(s,1);seen.push(p.act?.k);wait(s,G.moves[p.act.k][1]-p.act.age)}
 assert.equal(seen.join(' '),want)
}
// ---- Throw and fury answer from a normal distance and at an awkward moment.
{
 for(const gap of [40,60,80,95]){const g=duel(gap);press(g,THROW);wait(g,60);assert.ok(lost(g)>20,'throw from '+gap)}
 for(const lead of [JUMP,HIT]){const f=duel(150);f.players[0].rage=100;press(f,lead);wait(f,3);press(f,FURY);let seen=0;for(let i=0;i<120;i++){wait(f,1);seen|=!!f.scene}assert.ok(seen,'fury after '+lead)}
 const m=duel(900);m.players[0].rage=100;press(m,FURY);wait(m,90);assert.ok(m.players[0].rage>=60,'a miss is not a total loss')
}
// ---- Equal blows clash, unequal ones do not. Fury against fury becomes a pushing match.
{
 const g=duel(56);B.step(g,{0:{b:HEAVY},1:{b:HEAVY}});let n=0;for(let i=0;i<40;i++){wait(g,1);n+=g.fx.some(e=>e.t==='clash'&&e.at===g.tick)}
 assert.equal(n,1,'one clash');assert.equal(lost(g),0);assert.ok(Math.abs(g.players[0].x-g.players[1].x)>90,'thrown apart')
 const m=duel(56);B.step(m,{0:{b:HEAVY},1:{b:0}});wait(m,3);B.step(m,{0:{b:0},1:{b:HIT}});wait(m,30);assert.ok(!m.fx.some(e=>e.t==='clash'))
 for(const fast of [0,1]){
  const f=duel(200);f.players.forEach(p=>{p.rage=100});B.step(f,{0:{b:FURY},1:{b:FURY}});for(let i=0;i<60&&!f.scene;i++)wait(f,1)
  assert.equal(f.scene?.tug,0,'struggle starts')
  for(let i=0;i<260&&f.scene?.tug!==undefined;i++)B.step(f,{[fast]:{b:i%4<2?HIT:0},[1-fast]:{b:i%12<2?HIT:0}})
  assert.equal(f.scene.by,fast,'faster thumbs win');wait(f,260);assert.ok(f.players[1-fast].hp<240&&f.players[fast].hp===FULL);assert.ok(f.players.every(p=>p.rage<100))
 }
}
// ---- A tap of three frames parries through the whole window.
{
 const got=[]
 for(let at=4;at<14;at++){const g=duel(52);let r='';for(let i=0;i<30;i++){B.step(g,{0:{b:i<1?HEAVY:0},1:{b:i>=at&&i<at+3?GUARD:0}});for(const e of g.fx)if(!r&&['parry','block','hit'].includes(e.t))r=e.t}got.push(r)}
 assert.ok(got.filter(r=>r==='parry').length>=9,got.join())
}
// ---- Blows flow: they start from the current pose, never jump and come back to the stance.
{
 const Poses=require('../brawl-pose.js'),{moves}=require('../brawl-gear.js'),from=Poses.states.duck
 for(const k of ['jab1','jab2','hook','spin','body','knee','upper','axe','launch','sweep','flash','drop','back','air','air2','katana','hammer','grab']){
  const m=moves[k],at=q=>Poses.strike(k,m,q,from),gap=(a,b)=>Math.max(...a.slice(0,12).map((v,i)=>Math.abs(v-b[i])))
  assert.ok(gap(at(0),from)<.01,k+' start');assert.ok(gap(at(m[2]),Poses.idle)<.01,k+' end')
  for(let q=0;q<m[2];q+=.05){const d=gap(at(q),at(q+.05));assert.ok(d<16,k+' jumps '+d+' at '+q)}
 }
}
// ---- Every fighter differs, the campaign ignores the choice, and a snapshot carries it.
{
 const r=G.fighters.map((_,i)=>JSON.stringify(G.stats([],[],i)));assert.equal(new Set(r).size,6);assert.equal(r[0],JSON.stringify(G.base()))
 const s=B.create({roster:[{name:'a',fighter:2},{name:'b',fighter:99}],mode:'duel',arena:A.maps.findIndex(m=>m.name==='Dojo')})
 assert.equal(A.maps[s.map].name,'Dojo');assert.equal(s.players[0].st.jumps,3);assert.equal(s.roster[1].fighter,0)
 assert.equal(B.unpack(JSON.parse(B.pack(s))).players[0].st.jumps,3)
}
// ---- Knock-down, throw, wall, fury, falling
{
 const s=duel(46);s.players[1].hp=FULL
 press(s,HEAVY|DOWN);wait(s,70);assert.ok(s.players[1].down>0,'sweep floors the rival');wait(s,90);assert.equal(s.players[1].down,0)
 const g=duel(46);press(g,THROW);wait(g,8);assert.equal(g.players[1].held,0);wait(g,50);assert.ok(lost(g)>20,'throw lands')
 const e=duel(46);press(e,THROW);wait(e,10);press(e,0,THROW);wait(e,40);assert.equal(lost(e),0,'throw can be escaped')
 const f=duel(120);f.players[0].rage=100;press(f,FURY);for(let i=0;i<260;i++)wait(f,1)
 assert.ok(lost(f)>70&&lost(f)<130,'fury '+lost(f));assert.ok(f.players[0].rage<100);assert.equal(f.scene,null)
 const w=duel(46);w.map=A.maps.findIndex(m=>m.arena);w.blocks=[1,1,1];w.mode='duel'
 for(let i=0;i<2;i++){
  const o=w.players[1];Object.assign(o,{x:1090,y:560,vx:15,vy:-2,stun:40,splat:0,stick:0,ground:-1,inv:0});w.players[0].x=600;o.by=0
  const from=w.map;wait(w,30)
  if(i===0){assert.equal(w.walls[1],1);wait(w,120)}
  else{assert.equal(w.phase,'shift');wait(w,60);assert.equal(w.phase,'fight');assert.notEqual(w.map,from);assert.ok(o.x>120&&o.x<1160)}
 }
 const v=duel(300);v.players[1].y=900;wait(v,1);assert.equal(v.phase,'fight');assert.ok(v.players[1].hp<FULL&&v.players[1].hp>FULL*.8,'a fall is a setback, not a loss')
}

// ---- Defence
{
 const s=duel()
 B.step(s,{0:{b:HIT},1:{b:GUARD}});wait(s,12,0,GUARD)
 assert.equal(lost(s),0);assert.ok(s.players[0].stun>20,'parry stuns the attacker')
 const g=duel();wait(g,30,0,GUARD);B.step(g,{0:{b:THROW},1:{b:GUARD}});wait(g,45,0,GUARD)
 assert.ok(lost(g)>4,'grab beats block')
 const d=duel();d.shots.push({k:'bullet',x:560,y:540,vx:23,vy:0,r:4,owner:1,team:1,age:0,life:60,bounce:0,dmg:13,seen:[],open:0})
 wait(d,3);assert.ok(d.players[0].hp<FULL)
}
// ---- Every weapon hurts or moves the rival and runs out.
for(const k of G.names){
 const s=duel(k==='katana'||k==='hammer'?60:170),o=s.players[1]
 s.players[0].gun={k,n:3}
 let moved=0
 for(let t=0;t<500;t++){B.step(s,{0:{b:t%4<2?HIT:0},1:{b:0}});moved=Math.max(moved,Math.abs(o.x-770),FULL-o.hp)}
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
 const s=B.create({roster:Array.from({length:n},(_,i)=>({name:'b'+i,bot:true})),mode:coop?'coop':['duel','mix','ko'][g%3],goal:4,seed:g*977+3}),mem={}
 let t=0
 while(s.phase!=='end'&&s.round<60&&t++<200000){
  const inp={},before=s.phase
  for(const id in s.pads)inp[id]=Bot.think(s,+id,mem[id]??={},+id>9?0:g%3)
  B.step(s,inp)
  if(before==='fight'&&s.phase==='outro'){rounds++;assert.ok(s.time<(s.kind==='wave'?12000:6300),'round ends '+JSON.stringify([s.kind,s.wave,s.map,s.time,s.reserve,s.players.map(p=>[p.id,p.team,p.hp|0,p.max,p.x|0,p.y|0,p.act?.k])]))}
  for(const p of s.players)assert.ok(Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp))
 }
 assert.ok(s.phase==='end'||s.round>=60,'match ends '+JSON.stringify([g,s.mode,s.phase,s.kind,s.round,s.wave,s.time,s.players.map(p=>[p.id,p.hp|0,p.x|0,p.y|0,p.dead])]))
}
{
 // Rubbing against a wall must never carry a body to its top.
 const s=duel(46);s.map=A.maps.findIndex(m=>m.arena);s.blocks=[1,1,1];s.phase='fight'
 for(let i=0;i<900;i++){const p=s.players[0];if(i%60===0)p.x=170;B.step(s,{0:{b:LEFT|(i%14<3?JUMP:0)}});assert.ok(p.y>-300&&p.x>=100,'stays inside')}
}
console.log('Rozróba OK ·',rounds,'rund botów')
