// The scarf: pull, fly in, whirl and throw, and every way out of it.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),Bot=require('../brawl-bot.js'),A=require('../brawl-maps.js')
const {LEFT,RIGHT,UP,JUMP,HIT,HEAVY,GUARD,THROW}=B.bits
function duel(gap=220,n=2){
 const s=B.create({roster:Array.from({length:n},(_,i)=>({name:'p'+i})),mode:'ko',goal:3,seed:5})
 s.map=A.maps.findIndex(m=>m.name==='Dojo');s.twist='';s.gift='';s.blocks=A.maps[s.map].solids.map(()=>1);s.phase='fight';s.drop=1e9
 s.players.forEach((p,i)=>Object.assign(p,{x:520+i*gap,y:600,gun:null,f:i?-1:1}))
 for(let i=0;i<10;i++)B.step(s,{})
 return s
}
const seen=new Set()
const run=(s,n,b=0,b1=0,b2=0)=>{while(n--){B.step(s,{0:{b},1:{b:b1},2:{b:b2}});for(const e of s.fx)seen.add(e.t)}}
const until=(s,f,b=0,b1=0,max=90)=>{for(let i=0;i<max&&!f();i++)run(s,1,b,b1);assert.ok(f(),'expected state')}
const hp=(s,i=1)=>s.players[i].max-s.players[i].hp

// A tap pulls the rival right in front of the fists, still stunned: a blow has to connect.
for(const gap of [130,200,300]){
 const s=duel(gap),[p,o]=s.players
 run(s,1,THROW);until(s,()=>o.stun>20)
 until(s,()=>Math.abs(o.x-p.x)<80);assert.ok(o.stun>8,'time to follow up from '+gap)
 const h=hp(s);for(let i=0;i<14;i++)run(s,1,i%4<2?HIT:0);assert.ok(hp(s)>h,'a combo starts from '+gap)
}
// Out of reach nothing happens, and it cannot be repeated at once.
{const s=duel(420),p=s.players[0];run(s,1,THROW);run(s,45);assert.equal(hp(s),0);assert.equal(p.act,null);assert.ok(p.silk>0)}
// Pushing toward the rival flies in with a kick.
{const s=duel(260),[p,o]=s.players,x=o.x;run(s,1,THROW|RIGHT);run(s,50,RIGHT);assert.ok(hp(s)>8);assert.ok(Math.abs(p.x-x)<150,'the owner travels')}
// Holding whirls, letting go throws far. A clean release hits harder than a sloppy one.
{
 const out=[]
 for(let hold=30;hold<72;hold+=3){const s=duel(200),o=s.players[1];until(s,()=>s.players[0].act?.k==='whirl',THROW);run(s,hold-12,THROW);run(s,3);out.push(hp(s));run(s,70);assert.equal(o.held,-1)}
 assert.ok(Math.max(...out)>Math.min(...out)+6,'timing matters '+out.map(Math.round));assert.ok(Math.max(...out)<48,'never half a life')
 const s=duel(200);until(s,()=>s.players[0].act?.k==='whirl',THROW);run(s,150,THROW);assert.equal(s.players[1].held,-1,'nobody spins forever')
}
// A lantern: a tap pulls up, holding swings, and the feet go through whoever stands there.
{
 const s=duel(700),p=s.players[0];p.x=300;run(s,1,UP|RIGHT|THROW);run(s,30,0);assert.ok(seen.has('hook'));assert.ok(p.act?.k!=='swing','a tap does not hang')
 const s2=duel(700),[q,o]=s2.players;q.x=300;o.x=430;until(s2,()=>q.act?.k==='swing',UP|RIGHT|THROW)
 let low=0;for(let i=0;i<60&&q.act?.k==='swing';i++){run(s2,1,RIGHT|THROW);low=Math.max(low,q.y)}
 assert.ok(low<600,'feet clear the floor '+low);assert.ok(hp(s2)>8,'kicked through '+hp(s2))
 const s3=duel(900);const w=s3.players[0];w.x=260;s3.players[1].x=1100;until(s3,()=>w.act?.k==='swing',UP|RIGHT|THROW);until(s3,()=>w.act?.ang>.5&&w.act.spin>0,RIGHT|THROW);run(s3,3,RIGHT);assert.equal(w.act,null);assert.ok(w.vx>6,'momentum stays '+w.vx)
 const s4=duel(900);until(s4,()=>s4.players[0].act?.k==='swing',UP|THROW);run(s4,260,THROW);assert.notEqual(s4.players[0].act?.k,'swing','nobody hangs forever')
}
// Caught weapons, returned shots, living skittles, the last second way back.
{
 const s=duel(220),[p,o]=s.players;o.gun={k:'pistol',n:5};run(s,1,THROW);run(s,22);assert.equal(p.gun?.k,'pistol','the weapon changes hands');assert.equal(o.gun,null)
 const s2=duel(500);s2.shots.push({k:'knife',x:700,y:560,vx:-8,vy:0,r:6,life:90,age:5,owner:1,team:1,dmg:11,kb:4,seen:[],open:0,g:0,bounce:0});run(s2,1,THROW);run(s2,26);assert.ok(seen.has('whip'),'a shot goes back');assert.equal(s2.shots.find(q=>q.k==='knife')?.team??0,0)
 const s3=duel(200,3);s3.players[2].x=1000;until(s3,()=>s3.players[0].act?.k==='whirl',THROW);for(let i=0;i<90&&!seen.has('bowl');i++){const a=s3.players[0].act;const go=a?.k==='whirl'&&a.age>20&&s3.players[1].x-s3.players[0].x>110;if(go)s3.players[2].x=s3.players[1].x+130;run(s3,1,go||s3.players[0].act?.k!=='whirl'?0:THROW)}assert.ok(seen.has('bowl'),'one body knocks over the next')
 const back=(rage,at)=>{const s=duel(200),[p,o]=s.players;until(s,()=>p.act?.k==='whirl',THROW);run(s,20,THROW);until(s,()=>o.snap>0);o.rage=rage;until(s,()=>o.snap===at||!o.snap);run(s,1,0,THROW);run(s,30);return hp(s,0)}
 assert.ok(back(60,20)>8,'back in the last second');assert.equal(back(10,20),0,'not for free');assert.equal(back(60,30),0,'too early is a miss')
}
// The one on the leash knocks others over.
{const s=duel(200,3);s.players[2].x=1000;until(s,()=>s.players[0].act?.k==='whirl',THROW);s.players[2].x=s.players[0].x-95;for(let i=0;i<60&&!hp(s,2);i++){run(s,1,THROW)};assert.ok(hp(s,2)>5,'a living flail')}
// Counterplay: slip out, parry pulls the owner instead, a block holds, a dash passes through.
{
 const s=duel(200),o=s.players[1];until(s,()=>o.held===0,THROW);run(s,1,THROW,THROW);run(s,10);assert.equal(hp(s),0,'slipped out')
 let parried=0;for(let at=4;at<16;at++){const s=duel(200);run(s,1,THROW);run(s,at);run(s,2,0,GUARD);run(s,30);if(hp(s,0)>0&&hp(s)===0)parried++}
 assert.ok(parried>=5,'a parry turns it around '+parried)
 const b=duel(200);run(b,20,0,GUARD);run(b,1,THROW,GUARD);run(b,30,0,GUARD);assert.ok(hp(b)<1&&b.players[1].held<0,'a held block stops it')
}
// Two scarves tie a knot. A scarf thrown up while jumping is a rope, and a beam holds it.
{
 const s=duel(300);run(s,1,THROW,THROW);run(s,30);assert.ok(seen.has('knot'));assert.ok(Math.abs(s.players[0].x-s.players[1].x)<230)
 const w=duel(200);w.players[1].x=900;w.players[0].x=260;run(w,8,JUMP|LEFT);run(w,1,THROW|LEFT|UP);seen.delete('hook');run(w,40);assert.ok(seen.has('hook'),'hooks the wall')
}
// Picks up a weapon from afar.
{const s=duel(330);s.items.push({x:640,y:598,vx:0,vy:0,k:'katana',n:9,age:0,wait:999});s.players[0].y=600;s.players[1].dead=false;s.players[1].x=1100;s.players[0].x=480;const t=s;t.pads[0].a=null;run(s,1,THROW);s.players[0].act.ang=.17;run(s,26);assert.equal(s.players[0].gun?.k,'katana')}
// Armour: the owner flies to a giant, the giant stays.
{const s=duel(220),o=s.players[1];o.poise=80;const x=o.x;run(s,1,THROW);run(s,40);assert.ok(Math.abs(o.x-x)<60&&o.poise<80)}
// Over a void the silk finds the edge, and a friend in trouble comes before any rival.
{
 const s=duel(700),[p]=s.players;s.map=A.maps.findIndex(m=>m.name==='Port');s.blocks=A.maps[s.map].solids.map(()=>1);s.players[1].x=900;s.players[1].y=580
 Object.assign(p,{x:80,y:640,vy:5,vx:0,ground:-1,jumps:2,f:-1});run(s,1,THROW);run(s,70,RIGHT);assert.ok(seen.has('save'),'a ledge is caught');assert.ok(p.ground>=0&&p.y<=580,'stands on the edge '+p.x+' '+p.y);assert.ok(p.hp===p.max)
 const c=duel(200,3),[a,o,b]=c.players;b.team=a.team;b.x=a.x-160;b.stun=60;o.x=b.x-60;b.held=o.id;o.act={k:'leash',age:0,hits:[],hit:false,ang:0,to:b.id};a.f=-1
 B.step(c,{0:{b:THROW},1:{b:THROW}});for(let i=0;i<14;i++)B.step(c,{1:{b:THROW}});assert.ok(c.roster[0].tally.saves===1&&b.held<0,'a friend is pulled out');assert.ok(b.hp===b.max)
}
// A guest replays it exactly.
{const s=duel(210),g=B.unpack(JSON.parse(B.pack(s)));for(let t=0;t<110;t++){const i={0:{b:t<60?THROW:0},1:{b:LEFT}};B.step(s,i);B.step(g,i)}for(const i of [0,1])assert.ok(Math.hypot(s.players[i].x-g.players[i].x,s.players[i].y-g.players[i].y)<2)}
// Bots use it, but it is a spice and not the whole meal.
{
 let all=0,silk=0,fling=0,lash=0,time=0
 for(let m=0;m<10;m++){
  const s=B.create({roster:[{name:'a',bot:true},{name:'b',bot:true}],mode:'duel',goal:3,seed:m*31+7}),mem=[{},{}];let last=0
  for(let t=0;t<40000&&s.phase!=='end';t++){time++;B.step(s,{0:Bot.think(s,0,mem[0],2),1:Bot.think(s,1,mem[1],2)});for(const e of s.fx)if(e.id>last){last=e.id;if(e.t==='hit'){all+=e.n;if(['scarf','scarfkick','whirl'].includes(e.k))silk+=e.n}if(e.t==='fling')fling++;if(e.t==='lash')lash++}}
 }
 lash*=3600/time;console.log('Boty: szarfa daje',(100*silk/all).toFixed(0)+'% obrażeń, rzutów szarfą na minutę',lash.toFixed(0)+', z obrotu',fling)
 assert.ok(lash>6&&lash<40&&silk/all<.35);assert.ok(fling>3)
}
// A flight cut short leaves nothing behind: the next chase is an ordinary chase.
{
 const s=duel(120),[a,b]=s.players;a.grip=1;Object.assign(b,{y:480,vy:0,stun:60,ground:-1});a.chain={ttl:30,to:b.id,n:1,fam:[],dmg:0}
 run(s,1,GUARD);assert.equal(a.chase,b.id);const was=b.hp;run(s,20);assert.equal(b.hp,was,'no free kick')
}
console.log('Szarfa OK')
