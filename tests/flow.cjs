// Movement as a toy: what a run through the yard must give, with keys only. Fixed steps, no pictures.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),A=require('../brawl-maps.js')
const {LEFT,RIGHT,UP,JUMP,HIT,DOWN,THROW}=B.bits
let last=0
const seen=new Map(),G={}
function stage(place,x,y=600,foes=[]){
 const map=A.maps.findIndex(m=>m.name===place);assert.ok(map>=0,place)
 const s=B.create({roster:[{},...foes.map(()=>({}))],mode:'lab',arena:map,seed:3})
 s.map=map;s.blocks=A.maps[map].solids.map(q=>q[4]===2?20:1);s.phase='fight';s.drop=1e9;s.twist='';s.gift='';seen.clear();last=0
 s.players.forEach((p,i)=>Object.assign(p,{x:i?foes[i-1][0]:x,y:i?foes[i-1][1]:y,vx:0,vy:0,gun:null}))
 G.s=s;run(8);return s.players[0]
}

function run(n,b=0){while(n-->0){B.step(G.s,{0:{b:typeof b==='function'?b(G.s.players[0]):b}});for(const e of G.s.fx)if(e.id>last){last=e.id;seen.set(e.t,(seen.get(e.t)||0)+1)}}}
const speed=p=>Math.hypot(p.vx,p.vy)

// 1. A swing keeps the speed it was entered with and grows it when pumped.
{
 const p=stage('Dojo',250);p.vx=11;p.vy=-7;p.y=480;p.ground=-1
 run(1,RIGHT|THROW);let into=0
 for(let i=0;i<30&&p.act?.k!=='swing';i++){into=speed(p);run(1,RIGHT|THROW)}
 assert.equal(p.act?.k,'swing');run(1,RIGHT|THROW)
 assert.ok(Math.abs(p.act.spin*p.act.len)>into*.55,'speed goes into the rope '+[into,p.act.spin*p.act.len])
 let top=0;run(70,p=>{top=Math.max(top,Math.abs((p.act?.spin||0)*(p.act?.len||0)));return THROW|(p.act?.spin>0?RIGHT:LEFT)})
 assert.ok(top>12,'pumping pays '+top)
}
// 2. Enough speed goes over the top, all the way round, and the rope does not let go by itself.
{
 const p=stage('Dojo',250);let turned=0,was=null
 run(1,UP|RIGHT|THROW);for(let i=0;i<240;i++){run(1,p=>THROW|(p.act?.spin>=0?RIGHT:LEFT)|(p.act?0:UP));if(p.act?.k==='swing'){if(was!==null){const d=p.act.ang-was;turned+=Math.abs(d)>Math.PI?d-Math.sign(d)*Math.PI*2:d}was=p.act.ang}}
 assert.ok(Math.abs(turned)>Math.PI*2,'a full circle '+turned)
}
// 3. From ring to ring: holding the scarf in the air catches the next one, much faster than running.
{
 const p=stage('Plac zabaw',1240);run(1,JUMP|RIGHT);let n=0,down=0
 for(;n<900&&p.x<2900;n++){run(1,p=>p.act?.k==='swing'?p.act.spin>0&&p.act.ang>.75?RIGHT:THROW|RIGHT:RIGHT|(n%2?0:THROW)|THROW);if(p.ground>=0)down++}
 console.log('rings: ticks for 1660 px',n,'on the ground',down,'rings',seen.get('hook'));assert.ok(n<(2900-1240)/4.982*.7,'faster than running '+n);assert.ok(seen.get('hook')>=3,'several rings')
}
// The first ring of the yard is on the screen from the start and can be caught with one jump.
{
 const yard=A.maps.find(m=>m.name==='Plac zabaw'),[x]=yard.spawn[0],near=yard.hooks.filter(h=>h[0]>x&&h[0]-x<330);assert.ok(near.length,'a ring next to the start')
 const p=stage('Plac zabaw',x);run(1,JUMP|RIGHT);let n=0;for(;n<90&&p.act?.k!=='swing';n++)run(1,RIGHT|THROW);assert.equal(p.act?.k,'swing','the first ring is caught '+Math.round(p.x))
 // The scarf held a moment before the jump, while running, must not lose the ring.
 for(const lead of [1,3,6,9]){const q=stage('Plac zabaw',x);run(6,RIGHT);let n=0;for(;n<90&&q.act?.k!=='swing';n++)run(1,RIGHT|THROW|(n>=lead?JUMP:0));assert.equal(q.act?.k,'swing','held '+lead+' ticks before the jump')}
}
// 4. Landing at speed keeps running at speed; stopping stays instant.
{
 const p=stage('Plac zabaw',300);p.y=560;p.vx=13;p.vy=2;p.ground=-1;for(let i=0;i<20&&p.ground<0;i++)run(1,RIGHT);assert.ok(p.ground>=0);run(18,RIGHT);assert.ok(p.vx>8,'momentum on the ground '+p.vx)
 run(14,0);assert.ok(Math.abs(p.vx)<.6,'and it stops when asked '+p.vx)
}
// 5. A body in the air or on the ground is a step: jump off it, any way you like, once per flight.
for(const [way,sign] of [[RIGHT,1],[LEFT,-1]]){
 const p=stage('Plac zabaw',400,600,[[470,600]]),o=G.s.players[1],hp=o.hp
 p.x=440;p.y=520;p.vx=6;p.vy=3;p.ground=-1;p.coy=0;p.jumps=2;run(1,0);run(1,JUMP|way)
 assert.ok(seen.get('vault'),'vault');assert.ok(p.vy<-9);assert.ok(p.vx*sign>6,'the way it was asked '+p.vx);assert.ok(o.hp<hp&&o.stun>0)
 const vy=p.vy;run(2,0);p.x=o.x;p.y=o.y-50;p.vy=1;p.jumps=9;run(1,JUMP);assert.ok(!(p.vy<-9),'one step per flight')
}
// 6. Speed hits harder, but never doubles a blow.
{
 const hit=v=>{const p=stage('Plac zabaw',400,600,[[520,600]]),o=G.s.players[1];p.x=470;p.y=590;p.vx=v;p.vy=-1;p.ground=-1;run(1,HIT|RIGHT);run(12,RIGHT);return o.max-o.hp}
 const slow=hit(3),fast=hit(15);console.log('air kick',slow.toFixed(1),'at speed',fast.toFixed(1));assert.ok(slow>0&&fast>slow*1.2&&fast<slow*1.7)
}
// 7. Through a window: a fast body breaks the pane and flies on, a slow one stops.
{
 const pane=A.maps.find(m=>m.name==='Plac zabaw').solids.find(q=>q[4]===2)
 const p=stage('Plac zabaw',pane[0]-60);p.y=pane[1]+pane[3];p.vx=14;p.vy=-2;p.ground=-1;run(14,RIGHT);assert.ok(p.x>pane[0]+40&&p.vx>7,'through '+[p.x,p.vx])
 const q=stage('Plac zabaw',pane[0]-60);run(60,RIGHT);assert.ok(q.x<pane[0],'walking does not')
}
// 8. A long flight is counted and pays with Fury; a hop is nothing.
{
 const p=stage('Plac zabaw',1240);p.rage=0;run(1,JUMP|RIGHT);for(let n=0;n<500&&p.x<2300;n++)run(1,p=>p.act?.k==='swing'?p.act.spin>0&&p.act.ang>.75?RIGHT:THROW|RIGHT:RIGHT|THROW)
 run(120,0);assert.ok(seen.get('flow'),'counted');assert.ok(p.rage>5)
 const q=stage('Plac zabaw',300);q.rage=0;run(1,JUMP);run(80,0);assert.ok(!seen.get('flow'))
}
// 9. Nobody gets stuck or breaks a number when the keys are random.
{
 let z=7;const r=()=>(z=(z*16807)%2147483647)/2147483647
 for(let t=0;t<12;t++){const p=stage('Plac zabaw',300+t*380,600,[[600,600],[2700,600]]);let b=0;for(let i=0;i<1800;i++){if(i%7===0)b=(r()*512|0)&(LEFT|RIGHT|UP|DOWN|JUMP|HIT|THROW);run(1,b);for(const o of G.s.players)assert.ok([o.x,o.y,o.vx,o.vy].every(Number.isFinite)&&Math.abs(o.vx)<30,'numbers')}}
}
console.log('Ruch w locie OK')
