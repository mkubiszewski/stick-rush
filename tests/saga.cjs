// Robots walk the whole open world, talk to people and reach an ending. Keys only, no story text.
// node tests/saga.cjs            rules, then two walks side by side
// node tests/saga.cjs 2 3 0 hard one walk: players, seed, answer to every choice, difficulty
const assert=require('node:assert/strict'),{spawn}=require('node:child_process')
if(process.argv[2])walk()
else{rules();both()}
function both(){
 for(const a of [['1','1','1'],['2','8','0','easy'],['1','5','2','easy','','all']])spawn(process.execPath,[__filename,...a],{stdio:'inherit'}).on('exit',c=>{if(c)process.exitCode=1})
}
function rules(){
 const B=require('../brawl.js'),G=require('../saga.js'),D=G.data,L=G.story.lines
 // Every road leads somewhere, every scene and choice exists.
 for(const [id,c] of Object.entries(D.places)){
  assert.ok(D.spots[id]>0)
  for(const e of [...c.exits,...(c.things||[]).filter(q=>q.k==='door')])assert.ok(D.places[e.to]&&e.tx>=0&&e.tx<=D.places[e.to].w,id+' '+e.to)
  for(const z of c.zones)for(const k of [z.boss,z.half,z.last,z.after,z.say,z.prize])assert.ok(!k||L[k],id+' '+k)
 }
 for(const list of Object.values(L))for(const l of list){
  assert.ok(l[0]==='ask'||G.story.people[l[0]]||['set','coins','xp','hp','heal','pay','shop','do','go','end','relic','take','stamp','edge','mask','show'].includes(l[0]),l[0])
  if(l[0]==='ask')for(const o of l.slice(1))assert.ok(L[o[1]],o[1])
 }
 const at=(place,x,f={},more={})=>{
  const s=B.create({roster:[{name:'a'}],mode:'saga',seed:3,world:{...G.fresh(),at:place,x,f:{prolog:1,'seen.pozar':1,['seen.'+place]:1,...f},...more}})
  s.wait=1;for(let i=0;i<70;i++)B.step(s,{0:{b:0}})
  return s
 }
 const tap=(s,b,n=40)=>{B.step(s,{0:{b}});for(let i=0;i<n;i++)B.step(s,{0:{b:0}})}
 // Signpost at the edge, and a gate which stays shut without the clues.
 let s=at('wzgorze',2840);for(let i=0;i<40;i++)B.step(s,{0:{b:B.bits.RIGHT}});assert.equal(s.world.at,'miasto')
 s=at('przelecz',6200,{'przelecz.0':1,'przelecz.1':1,'przelecz.2':1});for(let i=0;i<60;i++)B.step(s,{0:{b:B.bits.RIGHT}});assert.equal(s.world.at,'przelecz');assert.equal(s.talk.key,'zamknieta')
 // The lamp heals, remembers itself and opens the travel list.
 s=at('wzgorze',1250,{},{lit:['miasto']});s.players[0].hp=50;tap(s,B.bits.HIT)
 assert.equal(s.phase,'menu');assert.equal(s.players[0].hp,s.players[0].max);assert.ok(s.world.lit.includes('wzgorze'))
 G.choose(s,1);assert.equal(s.world.at,'miasto')
 // Buying needs money.
 s=at('miasto',2750,{raidAt:99});tap(s,B.bits.HIT);while(s.phase==='talk')tap(s,B.bits.HIT,12)
 assert.equal(s.menu.k,'shop');G.choose(s,2);assert.equal(s.world.hp,0);s.world.coins=60;for(let i=0;i<20;i++)B.step(s,{0:{b:0}});G.choose(s,2);assert.equal(s.world.hp,20);assert.equal(s.world.coins,10)
 // A save survives a round trip through text.
 const w=JSON.parse(JSON.stringify(s.world)),again=B.create({roster:[{name:'a'}],mode:'saga',seed:1,world:w})
 assert.equal(again.world.at,'miasto');assert.equal(again.players[0].max,s.players[0].max)
 // Companions never block the way.
 s=at('twierdza',2500,{'twierdza.0':1,'twierdza.1':1,kat:'dar',sokol:'dar',masz:'dar',kowal:'dar'})
 for(let i=0;i<400&&s.players[0].x<2950;i++)B.step(s,{0:{b:B.bits.RIGHT|(s.players[0].wall===1&&i%12<3?B.bits.JUMP:0)}})
 assert.ok(s.players[0].x>=2950)
 // The board gives a job, the foe waits in its place, the fight is fenced in and pays once.
 const M=G.more;for(const j of M.jobs){assert.ok(L['j_'+j.id]&&L['j_'+j.id+'2']&&D.places[j.at],j.id);assert.ok(!j.relic||M.relics[j.relic]);for(const k of j.kinds)assert.ok(D.foes[k].boss)}
 for(const [k] of M.road)assert.ok(L[k],k)
 for(const [k,b] of Object.entries(M.barks)){assert.ok(D.foes[k].ally&&M.mates[k]&&b['']);for(const p in b)assert.ok(!p||D.places[p],p)}
 for(const l of Object.values(L).flat())if(l[0]==='relic')assert.ok(M.relics[l[1]],l[1])
 s=at('miasto',560,{raidAt:99});tap(s,B.bits.HIT);assert.equal(s.menu.k,'board');G.choose(s,0);assert.equal(s.world.job,'grab')
 s=at('wzgorze',1700,{},{job:'grab',coins:5});assert.ok(s.players.some(p=>p.job));s.players[0].x=2100;for(let i=0;i<5;i++)B.step(s,{});assert.equal(s.saga.hunt,1);assert.equal(s.talk.key,'j_grab')
 s.talk=null;s.phase='fight';for(const p of s.players)if(p.job){p.dead=true;p.hp=0}
 for(let i=0;i<5;i++)B.step(s,{});assert.deepEqual([s.world.job,s.world.f['job.grab'],s.world.coins,s.saga.hunt],['',1,65,0])
 // Defeat brings the wanted foe back whole.
 s=at('wzgorze',1700,{},{job:'grab'});s.players[0].x=2100;for(let i=0;i<5;i++)B.step(s,{});s.talk=null;s.phase='fight';s.players.find(p=>p.job).hp=9
 Object.assign(s.players[0],{hp:0,dead:true});for(let i=0;i<200&&!(s.phase==='fight'&&!s.players[0].dead);i++)B.step(s,{});assert.equal(s.players.filter(p=>p.job).length,1);assert.ok(s.players.find(p=>p.job).hp>200)
 // Two relics at once, the third pushes out the oldest. A companion joins at the lamp and is not found in the ring.
 s=at('wzgorze',1250,{kat:'dar'},{relics:['pazur','kiel','owijki'],worn:['pazur','kiel']});assert.equal(s.players[0].st.jumps,3);tap(s,B.bits.HIT)
 const pick=t=>{for(let i=0;i<14;i++)B.step(s,{});const n=s.menu.items.findIndex(q=>q[0].includes(t));assert.ok(n>=0,t);G.choose(s,n)}
 pick('Relikwie');pick('Owijki');assert.deepEqual(s.world.worn,['kiel','owijki']);assert.equal(s.players[0].st.jumps,2);pick('Gotowe')
 tap(s,B.bits.HIT);pick('Towarzysz');pick('Kat');assert.ok(s.players.some(p=>p.kind==='katA'&&p.team===0));G.travel(s,'krag',300);assert.ok(!s.players.some(p=>p.kind==='katA'))
 // Three bells, one right order.
 for(const [order,ok] of [[[1,2,3],undefined],[[3,1,2],1]]){
  s=at('las',2300);for(const n of order){const q=D.places.las.things.find(t=>t.n===n);Object.assign(s.players[0],{x:q.x,y:q.y,vy:0,inv:0});for(let i=0;i<4;i++)B.step(s,{});tap(s,B.bits.HIT,4)}
  assert.equal(s.world.f.dzwonki,ok,order.join())
 }
 evening();edges();people();laws();lasts()
 // A clean win earns S, a defeat on the way at most B. A second journey keeps the hero. Broken saves are refused.
 for(const [hurt,tries,rank] of [[0,0,'S'],[80,0,'A'],[0,2,'B'],[900,0,'C']]){
  s=at('miasto',100,{prolog:1});s.world.at='pozar';Object.assign(s.saga,{on:true,zone:0,wave:1,pause:2,hurt});s.world.tries=tries;for(const p of s.players)if(p.team)p.dead=true
  for(let i=0;i<4&&!s.world.rank['pozar.0'];i++)B.step(s,{});assert.equal(s.world.rank['pozar.0'],rank)
 }
 const next=G.again({...s.world,lvl:7,hp:40});assert.equal([next.lvl,next.hp,next.plus,Object.keys(next.f).length,next.at].join(),'7,40,1,2,pozar')
 const save={world:next,cards:[[0,2]]};assert.ok(G.sound(save))
 for(const bad of [null,'x',{},{...save,cards:[[999]]},{...save,world:{...next,at:'nigdzie'}},{...save,world:{...next,coins:null}}])assert.ok(!G.sound(bad))
 console.log('Zasady świata OK')
}
// Steps a new story: the opening is played with the same three gestures a person would use.
function evening(){
 const B=require('../brawl.js'),G=require('../saga.js'),{LEFT,RIGHT,THROW,HIT}=B.bits
 const start=(n=1)=>{const s=B.create({roster:Array.from({length:n},(_,i)=>({name:'a'+i})),mode:'saga',seed:4});for(let i=0;i<200&&s.phase!=='talk';i++)B.step(s,{0:{b:0}});while(s.phase==='talk')G.next(Object.assign(s,{talk:{...s.talk,age:20}}));return s}
 const master=s=>s.players.find(p=>p.kind==='mistrz')
 let s=start(),t=0;const seen=[],p=()=>s.players.find(q=>q.id===0);assert.equal(s.world.at,'wieczor');assert.equal(s.phase,'fight')
 const drive=()=>{
  const e=s.saga.eve,m=master(s),d=m?m.x-p().x:0,to=d>0?RIGHT:LEFT,c=t%60
  if(e.k==='catch'||e.k==='run'||e.k==='spin')return Math.abs(d)>270?to:c<3?to:c<(e.k==='spin'?54:8)?THROW:0
  if(e.k==='roof')return p().x<1380?RIGHT:p().x>1560?LEFT:s.saga.cue==='hold'?THROW:0
  if(e.k==='tea')return s.saga.cue==='tap'&&t%30===0?THROW:0
  if(e.k==='mine')return s.saga.cue==='go'?0:THROW
  return e.k==='bye'&&e.go?LEFT:0
 }
 let caught=0,long=0
 for(;s.world.at==='wieczor'&&t<9000;t++){const e=s.saga.eve;if(seen.at(-1)!==e.k){seen.push(e.k);if(e.k==='run')caught=t}B.step(s,{0:{b:drive()}});assert.ok(B.pack(s).length<12000);assert.ok(master(s)?.hp!==0)}
 assert.deepEqual(seen,['catch','run','spin','flew','roof','tea','dim','sky','mine','watch','bye']);assert.equal(s.world.at,'pozar');assert.equal(s.talk.key,'pozar');assert.ok(!s.players.some(q=>q.kind==='mistrz'))
 long=t; assert.ok(caught<20*60,'first catch '+caught);assert.ok(t>50*60&&t<100*60,'length '+t)
 // Whoever only stands there is never stuck, and whoever has seen it may walk away.
 s=start();for(t=0;s.world.at==='wieczor'&&t<20000;t++)B.step(s,{0:{b:0}});assert.equal(s.world.at,'pozar')
 s=start(2);for(t=0;s.world.at==='wieczor'&&t<900;t++)B.step(s,{0:{b:LEFT},1:{b:LEFT}});assert.equal(s.world.at,'pozar')
 // Leaving in the middle: the save knows the moment and comes back to it, without the first scene.
 for(const k of ['run','spin','flew','roof','tea','dim','sky','mine','watch','bye']){
  const w=JSON.parse(JSON.stringify({...G.fresh(),eve:k,x:900}));assert.ok(G.sound({world:w,cards:[[]]}))
  s=B.create({roster:[{name:'a'}],mode:'saga',seed:2,world:w});for(t=0;t<200&&s.phase!=='fight';t++)B.step(s,{});assert.equal(s.phase,'fight');assert.equal(s.saga.eve.k,{flew:'spin',sky:'dim'}[k]||k)
  for(t=0;s.world.at==='wieczor'&&t<20000;t++)B.step(s,{0:{b:0}});assert.equal(s.world.at,'pozar',k);assert.equal(s.world.eve,undefined)
 }
 // Fists do nothing to the one who teaches.
 s=start();for(t=0;t<400;t++){const m=master(s);B.step(s,{0:{b:Math.abs(m.x-p().x)>60?(m.x>p().x?RIGHT:LEFT):t%9<3?HIT:0}});assert.equal(master(s).hp,master(s).max);assert.ok(!s.fx.some(e=>e.t==='hit'&&e.a===m.id))}
 // Saves from before the opening and finished prologues never see it.
 for(const f of [{'seen.pozar':1},{prolog:1}]){const w={...G.fresh(),at:'pozar',x:0,f};s=B.create({roster:[{name:'a'}],mode:'saga',seed:1,world:w});for(t=0;t<200;t++)B.step(s,{});assert.equal(s.world.at,'pozar');assert.ok(!s.saga.eve)}
 console.log(`Otwarcie OK: ${(long/60).toFixed(0)} s, pierwszy chwyt po ${(caught/60).toFixed(0)} s`)
}
// The last gesture: held, let go, never touched, held by either of two, and every ending it leads to.
function edges(){
 const B=require('../brawl.js'),G=require('../saga.js'),{THROW}=B.bits
 const fall=(f,hands,n=1)=>{
  const s=B.create({roster:Array.from({length:n},(_,i)=>({name:'a'+i})),mode:'saga',seed:3,world:{...G.fresh(),at:'szczyt',x:700,f:{prolog:1,'twierdza.3':1,...f}}})
  let t=0,at=0;const run=stop=>{for(let i=0;i<6000&&!stop();i++,t++){const e=s.saga.edge,b=e?.k==='hang'?hands(at++,e):[0,0];B.step(s,Object.fromEntries(s.roster.map((r,k)=>[k,{b:b[k]?THROW:0}])));if(s.phase==='talk'&&s.talk)G.next(s)}}
  run(()=>s.players.some(p=>p.boss)&&s.phase==='fight')
  const boss=()=>s.players.find(p=>p.boss)
  // Skips the fight, not its turning points.
  for(const k of ['cesarz2','cesarz2']){boss().hp=boss().max*(boss().kind==='cesarz'?.6:.3);for(const p of s.players)if(!p.boss)p.inv=99;const n=boss().ai.phase;run(()=>boss()?.ai.phase>n&&s.phase==='fight');assert.equal(boss().kind,k)}
  Object.assign(boss(),{hp:1,poise:0,broken:99,inv:0,burn:12});run(()=>s.saga.edge);assert.ok(s.saga.edge,'edge');assert.equal(s.menu,null)
  const from=t;run(()=>s.saga.edge?.k==='hang'&&s.saga.edge.t===1);const pack=B.pack(s);assert.ok(B.unpack(JSON.parse(pack)).saga.edge)
  run(()=>s.ending);return {end:s.ending,hang:at,t:t-from,s}
 }
 const hold=()=>[1,1],dar={kat:'dar',sokol:'dar',masz:'dar',kowal:'dar'},wild={...dar,kat:'gniew',masz:'gniew'}
 for(const [f,h,end] of [[dar,hold,'dom'],[{...dar,kat:'gniew'},hold,'stol'],[{...wild,prawda:1,medal:3},hold,'lancuch'],[dar,i=>[i<60,0],'przepasc'],[wild,i=>[i<60,0],'cesarz'],[dar,()=>[0,0],'przepasc']])assert.equal(fall(f,h).end,end)
 // A few seconds of effort, a mistake is forgiven, silence gets long to think, a friend may be the one who holds.
 const full=fall(dar,hold);assert.ok(full.hang>300&&full.hang<600,'hold '+full.hang)
 assert.equal(fall(dar,i=>[i%120>35,0]).end,'dom');assert.ok(fall(dar,()=>[0,0]).hang>480)
 const two=fall(dar,()=>[0,1],2);assert.equal(two.end,'dom');assert.ok(fall(dar,()=>[1,1],2).hang<two.hang)
 // Leaving in the middle does not lose the scene, and a finished world can climb again.
 const again=f=>{const s=B.create({roster:[{name:'a'}],mode:'saga',seed:3,world:{...G.fresh(),at:'szczyt',x:700,f:{prolog:1,...f}}});for(let i=0;i<400&&!s.saga.edge&&!s.players.some(p=>p.boss);i++){B.step(s,{});if(s.phase==='talk'&&s.talk)G.next(s)}return s}
 assert.ok(again({'szczyt.0':1}).saga.edge);assert.ok(again({'szczyt.0':1,koniec:'dom'}).players.some(p=>p.boss))
 console.log('Krawędź OK')
}
// How you treat people comes back: some give up, some run, and a companion catches whoever falls.
function people(){
 const B=require('../brawl.js'),G=require('../saga.js')
 const last=f=>{
  const s=B.create({roster:[{name:'a'}],mode:'saga',seed:3,world:{...G.fresh(),at:'dachy',x:700,f:{prolog:1,'seen.dachy':1,...f}}});for(let i=0;i<120;i++)B.step(s,{})
  s.talk=null;s.phase='fight';for(let i=0;i<4000&&s.saga.wave<1;i++){for(const p of s.players)if(p.team===1){p.dead=true;p.hp=0}s.players[0].inv=9;B.step(s,{})}
  const q=s.players.filter(p=>p.team===1&&!p.dead);q.slice(1).forEach(p=>{p.dead=true;p.hp=0});for(let i=0;i<60;i++){s.players[0].inv=9;q[0].hp=Math.min(q[0].hp,q[0].max*.5);B.step(s,{})}
  const left=q[0].team===2,k=s.saga.say?.k;for(let i=0;i<400&&!s.world.f['dachy.0'];i++){s.players[0].inv=9;B.step(s,{})}return [left,k?.slice(0,6),left&&s.world.f['dachy.0']]
 }
 assert.deepEqual(last({kat:'dar',sokol:'dar'}),[true,'daruj'+last({kat:'dar',sokol:'dar'})[1].at(-1),1]);assert.equal(last({kat:'gniew',masz:'gniew'})[1],'strach');assert.equal(last({kat:'dar'})[0],false)
 for(const k in G.more.mates)assert.ok(G.story.lines['mam_'+k],k)
 const s=B.create({roster:[{name:'a'}],mode:'saga',seed:3,world:{...G.fresh(),at:'dachy',x:1450,mate:'katA',f:{prolog:1,'seen.dachy':1,kat:'dar','dachy.0':1,'dachy.1':1}}});for(let i=0;i<120;i++)B.step(s,{})
 s.players=s.players.filter(p=>p.team===0);Object.assign(s.players[0],{x:1630,y:900});for(let i=0;i<30&&!s.saga.say;i++)B.step(s,{});assert.equal(s.saga.say?.k,'mam_katA');assert.equal(s.players.find(p=>p.kind==='katA').tie,0)
 console.log('Skutki OK')
}
 // One rule for each region: thrown bodies set it off, it is announced first and it spares nobody.
function laws(){
 const B=require('../brawl.js'),G=require('../saga.js'),D=G.data
 const room=(id,x)=>{const s=B.create({roster:[{name:'a'}],mode:'saga',seed:3,world:{...G.fresh(),at:id,x,f:{prolog:1,ring:1,['seen.'+id]:1}}});for(let i=0;i<200&&!(s.phase==='fight'&&s.saga.on&&s.players.some(o=>o.team===1&&o.ground>=0));i++){if(s.talk)G.next(s);B.step(s,{})}return s}
 for(const [id,c] of Object.entries(D.places))for(const q of c.rigs||[]){
  assert.ok(G.story.tips[c.law],id);const z=c.zones.find(z=>q.x>z.l&&q.x<z.r);assert.ok(z,id+q.x);assert.ok(B.solids(room(id,q.x)).some(w=>w.y===q.y&&q.x>w.x+30&&q.x<w.x+w.w-30),id+q.x)
 }
 for(const id of ['ekspres','huta','przelecz','twierdza','las','port']){
  const c=D.places[id],q=c.rigs[0],s=room(id,q.x-200);assert.ok(s.saga.on,id);const p=s.players[0],o=s.players.find(o=>o.team===1);s.players=s.players.filter(k=>k===p||k===o);p.inv=9
  Object.assign(o,{x:q.x-60,y:q.y-50,vx:12,vy:-4,stun:46,flung:44,ground:-1,by:0,byAt:s.time,inv:0});const hp=o.hp;let set=0,mark=0,hurt=0
  for(let i=0;i<120;i++){p.inv=0;p.x=q.x-280;s.saga.time=s.saga.time%200;B.step(s,{});if(s.saga.law[0]&&!set)set=i+1;if(s.saga.haz.some(h=>h.all&&h.age<h.warn))mark++;if(o.hp<hp-9)hurt=1}
  assert.ok(set&&set<20,id+' set '+set);if(id==='twierdza')assert.equal(mark,0);else{assert.ok(mark>=24,id+' mark '+mark);assert.ok(hurt||o.dead,id+' hurt')}
 }
 // Wind carries a thrown body further with it than against it, and leaves whoever stands alone.
 const fly=time=>{const s=room('dachy',800);s.saga.time=time;const o=s.players.find(o=>o.team===1);s.players=s.players.filter(k=>k===o||k.id===0);Object.assign(s.players[0],{x:300,inv:99});Object.assign(o,{x:850,y:560,vx:9,vy:-9,stun:60,flung:44,ground:-1});for(let i=0;i<34;i++)B.step(s,{});return o.x}
 assert.ok(fly(280)>fly(0)+60);assert.ok(fly(700)<fly(0)-60);assert.equal(G.wind(room('dachy',800))?.warn??null,null)
 // The first boss announces his first attacks longer, except for those who asked for more.
 const tell=grade=>{const s=B.create({roster:[{name:'a'}],mode:'saga',seed:3,grade,world:{...G.fresh(),at:'pozar',x:4300,f:{'seen.pozar':1,'pozar.0':1,'pozar.1':1,'pozar.2':1}}});let n=0;for(let i=0;i<3000&&n<400;i++){B.step(s,{});if(s.phase==='talk')G.next(s);const b=s.players.find(p=>p.boss);s.players[0].inv=9;if(b?.ai.n===2&&b.ai.act?.k!=='leap')break;if(b?.ai.n===2&&b.warn>0)n++;else if(n)break}return n}
 assert.ok(tell('normal')>tell('hard')*1.3)
 console.log('Prawa krain OK')
}
// Every ending has its own picture, its own small deed, and finishes with or without a hand.
function lasts(){
 const B=require('../brawl.js'),G=require('../saga.js'),{LEFT,RIGHT,THROW,HIT}=B.bits,dar={kat:'dar',sokol:'dar',masz:'dar',kowal:'dar'}
 for(const k of ['dom','stol','przepasc','cesarz','lancuch'])for(const n of [0,1,2]){
  const s=B.create({roster:Array.from({length:n||1},(_,i)=>({name:'a'+i})),mode:'saga',seed:3,world:{...G.fresh(),at:'epilog',x:1120,f:{prolog:1,...dar,epi:k}}});let t=0,did=0
  for(;!s.ending&&t<6000;t++){const e=s.saga.last,p=s.players[0],d=e?.ask?e.ask.x-p.x:0,b=!n?0:e?.ask?Math.abs(d)>40?d>0?RIGHT:LEFT:t%8<3?HIT:0:k==='przepasc'&&(s.saga.cue==='hold'||e?.glow>0&&e.glow<60&&!e.from)?THROW:0;B.step(s,{0:{b}});if(e?.done)did=1;if(t%50===0)assert.ok(B.pack(s).length<9000)}
  assert.equal(s.ending,k);assert.ok(did,k);assert.equal(s.world.f.epi,undefined);assert.ok(t<(n?1900:2900),k+' '+t);assert.equal(s.world.at,'wzgorze')
 }
 console.log('Ostatnie obrazy OK')
}
function walk(){
 // The robots roll dice too. A fixed row of numbers makes every run the same.
 let roll=+process.argv[3]*7919+1;Math.random=()=>(roll=roll*16807%2147483647)/2147483647
 const R='../',B=require(R+'brawl.js'),Saga=require(R+'saga.js'),Bot=require(R+'brawl-bot.js'),D=Saga.data
 const n=+process.argv[2]||1,seed=+process.argv[3]||1,robot=+process.argv[4]||0,grade=process.argv[5]||'normal',T=Date.now()
 const ways=(at,w)=>{const c=D.places[at];return c.exits.filter(e=>!e.need||e.need(w)).map(e=>({to:e.to,x:e.x?e.x-20:20})).concat((c.things||[]).filter(q=>q.k==='door'&&(!q.when||q.when(w))).map(q=>({to:q.to,x:q.x,door:1,id:q.id})))}
 let D0=seed;const dice=()=>(D0=D0*16807%2147483647)/2147483647
 let X=0
 function hop(at,goal,w){const from={[at]:null},q=[at];while(q.length){const a=q.shift();if(a===goal)break;for(const e of ways(a,w).sort((x,y)=>a===at?Math.abs(x.x-X)-Math.abs(y.x-X):0))if(!(e.to in from)){from[e.to]=[a,e];q.push(e.to)}}
  let c=goal,e=null;while(from[c]){e=from[c][1];c=from[c][0]}return e}
 const s=B.create({roster:Array.from({length:n},(_,i)=>({name:'b'+i,bot:true})),mode:'saga',seed,grade,world:process.argv[6]?Saga.again({...Saga.fresh(),lvl:7,hp:60,coins:200}):null}),mem={}
 s.robot=robot;const fl={};let t=0,at='',mx=0,log=[]
 // errands before the finale
 const errands=[['miasto','miko1',1960,w=>!w.f.mikostart],['krag','krag',760,w=>!w.f.medal],['miasto','hana',980,w=>!w.f.kotstart],['miasto','miko',1960,w=>!(w.f.medal>1)]]
 const all=process.argv[7]==='all'
 if(all)errands.push(['las','',0,w=>!w.f['las.2']],['port','',0,w=>!w.f['port.2']],['miasto','miko',1960,w=>w.f.prawda&&w.f.medal===2],['miasto','board',560,w=>!w.job&&Saga.more.board(w)[0]?.id!=='bez'&&Saga.more.board(w).length>0])
 while(s.phase!=='end'&&Date.now()-T<100000&&t<60*60*70){t++
  const w=s.world;fl[w.at]=w.falls||0;s.robot=s.saga.who==='hana'?0:robot;const lead=s.players.find(o=>!o.dead&&s.roster[o.id])
  if(w.at!==at){at=w.at;log.push(at+'@'+(t/60|0))}
  let tap=0
  if(lead&&s.phase==='fight'){
   if(all&&w.f.prolog&&!w.job&&w.f['las.2']&&w.f['port.2']){const j=Saga.more.board(w)[0];if(j&&j.id!=='bez'&&w.at==='miasto'&&s.phase==='fight'&&!s.saga.on){w.job=j.id;if(j.at==='miasto')Saga.travel(s,'miasto',700)}}
   const j=all&&Saga.more.job(w);if(j?.night&&!Saga.dark(w))w.clock=9000
   const er=w.f.prolog&&(errands.find(e=>e[3](w))||j&&[j.at,'job',j.x]),goal=er?er[0]:Saga.story.goals(w)[1]
   const z=D.places[at].zones.findIndex((z,i)=>!w.f[at+'.'+i])
   if(s.saga.on)s.aim=lead.x+300
   else if(goal===at)s.aim=er?.[2]?er[2]:D.places[at].zones[z]?Math.max(lead.x+(lead.x<D.places[at].zones[z].at?300:-300),0):lead.x
   else{X=lead.x;const e=hop(at,goal,w);s.aim=e?e.x:lead.x;if(e?.door&&Saga.atHand(s,lead)?.id===e.id)tap=32}
   if(er&&goal===at&&Saga.atHand(s,lead)?.k==='npc'&&at!=='krag')tap=32
  }
  const i={};for(let k=0;k<n;k++){i[k]=Bot.think(s,k,mem[k]??={},2);const p=B.get(s,k);if(p&&s.saga.haz.some(h=>h.dmg&&h.age>h.warn-14&&Math.abs(h.x-p.x)<90)&&dice()<.5)i[k].b|=16
   const near=s.players.some(o=>o.team===1&&!o.dead&&Math.abs(o.x-p?.x)<260&&Math.abs(o.y-p.y)<120)
   if(p&&!s.saga.on&&!near&&s.phase==='fight'&&(!lead||k===lead.id||Math.abs(lead.x-p.x)>90)){const to=k===lead?.id?s.aim:lead.x,d=Math.sign(to-p.x),m2=mem['w'+k]??={},ahead=Saga.floorAt(s,p.x+d*34);let b=Math.abs(to-p.x)<14?0:d>0?2:1
    const lava=x=>B.solids(s).some(q=>q.t===7&&x>q.x&&x<q.x+q.w)&&!B.solids(s).some(q=>q.t===0&&x>q.x&&x<q.x+q.w&&q.y>=p.y-30)
    if(!m2.c&&(p.ground>=0&&(d&&p.wall===d||ahead===null||lava(p.x+d*34)||s.blocks.length&&B.solids(s).some(q=>q.t===2&&Math.abs(q.x+22-p.x-d*60)<40&&q.y<p.y-4&&q.y>p.y-130))||p.ground<0&&p.vy>1&&(Saga.floorAt(s,p.x)===null||lava(p.x)))){b|=16;m2.c=p.wall===d&&p.ground>=0?16:6}else if(m2.c>3){m2.c--;b|=16}else if(m2.c)m2.c--
    i[k]={b,a:null}}
   if(tap&&lead&&k===lead.id&&t%6===0)i[k].b=32;else if(tap)i[k].b&=~32}
  B.step(s,i)
  for(const p of s.players)if(!Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp))throw Error('NaN '+JSON.stringify(p))
  if(t%97===0){const a=B.pack(s);mx=Math.max(mx,a.length);const u=B.unpack(JSON.parse(a)),r=(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v
  u.players.forEach((q,i)=>{const p=s.players[i];for(const k of new Set([...Object.keys(p),...Object.keys(q)])){const x=JSON.stringify(p[k],r),y=JSON.stringify(q[k],r);if(x!==y&&s.phase!=='cards'){throw Error('snapshot differs: '+[p.kind,k,x,y])}}})}}
 assert.equal(s.phase,'end');assert.ok(s.ending);assert.ok(mx<12000,'snapshot '+mx)
 if(all)assert.ok(s.world.f['las.2']&&s.world.f['port.2']&&s.world.f['job.grab'])
 console.log(`Przejście OK${all?' (cały świat, zlecenia '+Object.keys(s.world.f).filter(k=>k.startsWith('job.')).length+', koniec '+s.ending+')':''}: gracze ${n}, ziarno ${seed}, ${grade}, ${(t/3600).toFixed(1)} min gry, porażki ${s.world.falls||0}, migawka do ${mx} B`)
}
