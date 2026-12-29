// The chapter engine on a neutral test chapter, then every registered chapter checked for loose ends.
const assert=require('node:assert/strict'),{start,B,S}=require('./play.cjs'),b=B.bits
const log=[]
S.add({id:'ch0',name:'Próba',first:'a',people:{x:['X','#fff','']},foes:{},
 maps:{a:{sky:'hill',w:2400,solids:[[-200,600,1100,200,0],[1100,600,1500,200,0]],hooks:[]},b:{sky:'hill',w:1500,solids:[[-200,600,2000,200,0]]}},
 lines:{hi:[['x','Raz'],['x','Dwa']],long:[['x','Tekst']],cut:[['x','Bo ja —'],['x','Nie.']],dots:[['x','…'],['x','No.']]},tips:{},
 beats:{
  a:{map:'a',at:300,check:true,set(t){t.put('box',700,600,{silk:1})},start(t,b){b.w=t.fall('x',520,260).id},step(t,b){const o=t.who(b.w);if(o?.part.st==='lost')b.lost=1;if(o?.part.st==='safe')b.ok=1;if(t.got(t.props('box')[0]?.id)){b.box=1;t.take(t.props('box')[0].id)}if(t.use(840,'Dalej'))t.go('b')}},
  b:{start(t,b){b.q=t.solid(900,540,120,20,0,{look:'raft'}).id;t.npc('x',860,undefined,{tag:'friend'})},step(t,b){const q=t.floor(b.q);t.move(q,q.x+1.5,q.y);b.palm=Math.max(b.palm||0,t.offer(t.who('friend')));if(q.x>1090)t.cut('c')}},
  c:{map:'b',at:200,check:true,set(t){t.foe('zbir',700)},start(t,b){t.lock(0,1400)},step(t,b){if(!t.foes.length)t.end('koniec')}}
 }})
// Catch by keys, pull a thing, use a place, ride a moving floor, defeat and come back.
let g=start('ch0');g.wait(40);assert.equal(g.beat,'a');g.tap(b.THROW,60);assert.equal(g.g.b.ok,1,'caught');assert.equal(g.s.world.hab.catches,1)
g.go(560);g.tap(b.THROW,40);assert.equal(g.g.b.box,1,'pulled');g.go(840);g.tap(b.HIT,2);assert.equal(g.beat,'b')
g.hold(0,20);g.hold(b.THROW,40);if(process.env.D){const o=g.s.players.find(p=>p.npc&&p.tag);console.log(g.beat,g.g.time,g.g.palm,g.p.x,g.p.y,g.p.act,g.p.ground,o)}assert.ok(g.g.b.palm>20,'open palm '+g.g.b.palm);assert.ok(!g.p.act)
g=g.sane();{const r=g.reload();assert.equal(r.beat,'a','resumes at the checkpoint')}
g=start('ch0');g.wait(300);assert.equal(g.g.b.lost,1,'missed')
g=start('ch0');g.go(840);g.tap(b.HIT,2);Object.assign(g.p,{x:g.g.solids[0].x+60,y:539});g.wait(5);const d=g.p.x-g.g.solids[0].x;g.wait(30);assert.ok(Math.abs(g.p.x-g.g.solids[0].x-d)<9,'carried');g.until(()=>g.beat==='c');assert.equal(g.s.map,S.spots['ch0.b'])
Object.assign(g.p,{hp:0,dead:true});g.until(()=>g.p&&!g.p.dead&&g.s.phase==='fight',400);assert.equal(g.beat,'c');assert.equal(g.s.world.tries,1);assert.equal(g.s.players.filter(p=>p.team===1).length,1)
g.play(()=>g.s.phase==='end',600);assert.equal(g.s.ending,'koniec');assert.deepEqual(g.s.world.ends,['koniec'])
// Falling returns to firm ground. It costs health only while there is somebody to fight.
g=start('ch0');g.p.x=880;g.wait(4);g.p.x=1000;g.wait(60);assert.ok(g.p.hp===g.p.max&&g.p.y<601,'free without a fight')
g=start('ch0');g.p.x=880;g.wait(4);g.t.foe('zbir',300);g.p.x=1000;g.wait(60);assert.ok(g.p.hp<g.p.max&&g.p.y<601,'paid in a fight')
// Somebody of the story who tumbles off is put back; a walker leaving on purpose goes.
g=start('ch0');{const n=g.t.npc('x',300);g.wait(5);const id=n.id;n.y=900;g.wait(3);const q=g.s.players.find(p=>p.id===id);assert.ok(q&&!q.dead&&q.y<700,'put back');q.go={x:-900,v:3,f:-1};q.x=-300;g.wait(30);assert.ok(!g.s.players.some(p=>p.id===id),'left')}
g=start('ch0');g.wait(3);g.s.blocks[0]=0;g.wait(120);assert.ok(g.p.x>1090&&!g.p.dead)
// Conversation stops the world, Dodge skips it.
g=start('ch0',{text:'read'});g.t.talk('hi');assert.equal(g.s.phase,'talk');for(let i=0;i<12;i++)B.step(g.s,{});B.step(g.s,{0:{b:b.HIT}});assert.equal(g.s.talk.i,1);for(let i=0;i<4;i++)B.step(g.s,{});B.step(g.s,{0:{b:b.GUARD}});assert.equal(g.s.phase,'fight')
// A line that breaks off and a line of silence move on by themselves; a full sentence waits for the reader.
for(const [k,min,max] of [['cut',8,40],['dots',60,110]]){g=start('ch0',{text:'read'});g.t.talk(k);let n=0;while(g.s.talk.i===0&&n<400){B.step(g.s,{});n++}assert.ok(n>min&&n<max,k+' '+n);for(let i=0;i<300;i++)B.step(g.s,{});assert.equal(g.s.phase,'talk')}
// Words in passing do not stop anybody, and asking again turns the page.
g=start('ch0');g.t.say('hi');g.wait(20);assert.equal(g.s.phase,'fight');g.t.say('hi');assert.equal(g.g.say.i,1);g.wait(20);g.t.say('hi');assert.equal(g.g.say,null)
// Saves: own ones pass, broken and older ones are refused.
const w=JSON.parse(JSON.stringify(g.s.world));assert.ok(S.sound({world:w,cards:[[]]}));for(const bad of [null,{},{world:{...w,at:'zz'},cards:[]},{world:{...w,beat:'b'},cards:[]},{world:{...w,falls:NaN},cards:[]},{world:w,cards:[[999]]},{v:2,world:{at:'miasto',f:{}},cards:[]}])assert.ok(!S.sound(bad))
assert.ok(S.older({v:2,world:{at:'miasto',f:{}},cards:[]}))
// Visits return to the story with the story's own memory.
if(S.tales.ch1&&S.tales.ch2){g=start('ch2',{done:['ch1'],f:{door:1}});assert.ok(S.visit(g.s,'ch1'));g.s.world.f.door=0;g.s.world.f['find.a']=1;assert.equal(g.s.world.at,'ch1');S.home(g.s);assert.deepEqual([g.s.world.at,g.s.world.f.door,g.s.world.f['find.a']],['ch2',1,1])}
// The guest guesses movement and never the story.
{const s=B.unpack(JSON.parse(B.pack(start('ch0').wait(10).s)));s.echo=1;const n=s.saga.b.t;for(let i=0;i<30;i++)B.step(s,{0:{b:b.RIGHT}});assert.equal(s.saga.b.t,n)}
delete S.tales.ch0
// Loose ends in real chapters.
const Arenas=require('../brawl-maps.js')
for(const c of Object.values(S.tales)){
 assert.ok(c.beats[c.first]?.map,c.id+' first beat needs a map')
 for(const [k,q] of Object.entries(c.beats)){if(q.map)assert.ok(S.spots[c.id+'.'+q.map]!==undefined,c.id+'.'+k);if(q.check)assert.ok(q.map&&q.at!==undefined,c.id+'.'+k+' checkpoint needs map and at')}
 for(const [k,l] of Object.entries(c.lines)){assert.ok(l.length<=8,c.id+' '+k+' too long');for(const [who,text] of l)assert.ok((c.people[who]||S.cast.people[who]||c.foes[who]||S.cast.foes[who])&&text&&text.length<=96,c.id+' '+k+': '+text)}
 const src=require('node:fs').readFileSync(__dirname+'/../tale/'+c.id+'.js','utf8')
 for(const [,f,k] of src.matchAll(/\bt\.(say|talk)\('([^'+]+)'[,)]/g))assert.ok(c.lines[k],c.id+' line '+k)
 for(const [,k] of src.matchAll(/\bt\.(?:go|cut)\('([^'+]+)'[,)]/g))assert.ok(c.beats[k],c.id+' beat '+k)
 for(const [,k] of src.matchAll(/\bt\.tip\('([^'+]+)'[,)]/g))assert.ok(c.tips[k],c.id+' tip '+k)
 for(const f of [c.id,c.id+'-view'])try{assert.ok(/^'use strict'/m.test(require('node:fs').readFileSync(__dirname+'/../tale/'+f+'.js','utf8').slice(0,400)),f+' needs use strict, or its helpers leak into the page')}catch(e){if(e.code!=='ENOENT')throw e}
 assert.ok(!/Math\.random|Date\.now|document\./.test(src),c.id+' must stay deterministic')
 assert.ok(!/\bb\.[kt](\+\+|=[^=])/.test(src),c.id+' b.k and b.t belong to the engine')
 const g=start(c.id);g.wait(30).sane()
}
console.log('saga engine ok,',Object.keys(S.tales).length,'chapters')
