// The thing to play with on a quiet road: it comes, flies, counts, comes along on the scarf, and never blocks anything.
const assert=require('node:assert/strict'),{start,B,S}=require('./play.cjs'),b=B.bits
const g=start('ch1',{at:'ch1',beat:'kuchnia',text:'skip',seed:4}),q=()=>g.s.saga.props.find(o=>o.toy)
const T=require('../saga-toys.js');assert.equal(typeof T,'function')
let seen=null,n=0;for(const id of ['ch1','ch2','ch3','ch6','ch8']){const h=start(id,{text:'skip',seed:3});for(let i=0;i<2400;i++){h.step(i%600<200?h.way(h.p.x+400):0);const o=h.s.saga.props.find(o=>o.toy);if(o){n++;seen??=[id,h];assert.ok(Number.isFinite(o.x+o.y+o.vx+o.vy));break}}}
assert.ok(n>=2,'a toy arrives on quiet roads: '+n)
const h=seen[1],p=h.p,t=h.s.saga.props.find(o=>o.toy),calm=()=>{for(const o of h.s.players)if(o!==p&&!o.npc)o.x=p.x+3000}
h.s.players=h.s.players.filter(o=>o===p);Object.assign(t,{x:p.x+40*p.f,y:p.y-10,vx:0,vy:0,cool:0});h.step(b.HIT);let up=0;for(let i=0;i<30;i++){h.step(0);up=Math.min(up,t.vy)}
assert.ok(up<-6,'a blow sends it up '+up)
Object.assign(t,{x:p.x+4,y:p.y-p.h-60,vx:0,vy:3,cool:0,n:0});for(let i=0;i<200&&t.n<3;i++)h.step(t.x>p.x+8?b.RIGHT:t.x<p.x-8?b.LEFT:0)
assert.ok(t.n>=3||h.s.world.hab.keep>=2,'heads keep it in the air '+t.n)
h.s.saga.still=1;h.step(0);assert.ok(!h.s.saga.props.some(o=>o.toy),'it leaves when a scene begins')
const w=JSON.parse(JSON.stringify(h.s.world));assert.ok(S.sound({v:3,world:w,cards:[[]]}),'the save stays sound')
console.log('Zabawki OK · rekord '+h.s.world.hab.keep)

// The first beat goes on without any key at all, alone and in two, and shows the scarf at once when the key is held.
{
 const {start}=require('./play.cjs'),assert=require('node:assert/strict'),S=require('../saga.js'),b=require('../brawl.js').bits
 for(const players of [1,2]){const g=start('ch1',{beat:S.tales.ch1.first,players,text:'skip'}),k=g.beat;let n=0;while(g.beat===k&&n<2600){g.step();n++}assert.notEqual(g.beat,k,'goes on by itself '+n)}
 const g=start('ch1',{beat:S.tales.ch1.first});let n=0;while(g.p.act?.k!=='swing'&&n<120){g.step(b.THROW|b.RIGHT);n++}assert.ok(n<90,'first swing within 1.5 s, was '+n)
}
