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

// The first beat waits for the player: without a key nothing is won, and one finger on the scarf is enough to win it all.
{
 const {start}=require('./play.cjs'),assert=require('node:assert/strict'),S=require('../saga.js'),b=require('../brawl.js').bits,first=S.tales.ch1.first
 const idle=start('ch1',{beat:first,text:'skip'});idle.wait(1500);assert.equal(idle.beat,first,'nobody plays it for you');assert.equal(idle.g.lit.length,0)
 for(const players of [1,2]){const g=start('ch1',{beat:first,players,text:'skip'});let n=0,best=0,swing=0;while(g.beat===first&&n<4200){const a=g.p.act;if(a?.k==='swing'&&!swing)swing=n+1;best=Math.max(best,g.g.lit?.length||0);g.step(a?.k==='swing'&&a.spin>0&&a.ang>.6||g.g.b.s&&n%40>3?0:b.THROW);n++}assert.notEqual(g.beat,first,'one finger is enough, stands at '+Math.round(g.p.x)+' '+JSON.stringify(g.g.b));assert.ok(swing<90,'first swing '+swing);assert.ok(best>=6,'lamps '+best)}
 // Whoever misses again and again is set down before the next ring, never behind it.
 const g=start('ch1',{beat:first});g.hold(b.THROW,40);const lit=g.g.lit.length;g.wait(1500);assert.equal(g.beat,first);assert.equal(g.g.lit.length,lit,'clouds do not play for you')
}
