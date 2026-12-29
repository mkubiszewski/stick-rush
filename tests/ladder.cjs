// The four rivals of a quick fight against four kinds of people. Knowing the game must pay, and the first rival has to be a first rival.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),Bot=require('../brawl-bot.js'),G=require('../brawl-gear.js')
const {LEFT,RIGHT,DOWN,HIT,HEAVY,GUARD,THROW,FURY}=B.bits
// The same dice every run.
let seed=11;Math.random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
const to=(p,x)=>x>p.x?RIGHT:LEFT
const idle=()=>0
// Taps attack and only attack, walks up, never defends.
const first=(s,p,o)=>Math.abs(o.x-p.x)>70?to(p,o.x):s.tick%16<3?HIT:0
// Any button, all the time.
const masher=(s,p,o,m)=>{if(s.tick%8===0)m.b=[HIT,HEAVY,HIT,THROW,GUARD,16][Math.random()*6|0];return(Math.abs(o.x-p.x)>60?to(p,o.x):0)|(s.tick%8<3?m.b:0)}
// Sees everything 13 ticks late and still answers: parries some blows, counters, opens a block, uses the strings and the scarf.
const strings=[[HIT,HEAVY,HIT],[HIT,HIT,HEAVY],[DOWN|HIT,HEAVY],[HIT,HEAVY,HEAVY]]
const threat=e=>e.k&&G.moves[e.k][3]&&e.age<=6
function answer(s,p,e,m,d){
 if(p.ripe&&d<110)return (d>70?to(p,e.x):0)|(s.tick%4<2?HEAVY:0)
 const id=e.k+(s.tick>>5);if(threat(e)&&d<120&&m.seen!==id){m.seen=id;if(Math.random()<.6)m.g=6}
 if(m.g>0)return --m.g?GUARD:0
 if(e.guard&&d<85)return s.tick%9<2?THROW:0
 return -1
}
function able(s,p,o,m){
 (m.h??=[]).push({x:o.x,k:o.act?.k,age:o.act?.age,guard:o.guard,stun:o.stun,down:o.down});const e=m.h.length>13?m.h.shift():m.h[0],d=Math.abs(e.x-p.x)
 if(p.held>=0)return s.tick%5<2&&Math.random()<.5?THROW:0
 if(p.stun||p.down||p.act?.k==='leash')return 0
 const a=answer(s,p,e,m,d);if(a>=0)return a
 if(p.rage>=100&&d<120&&e.stun)return s.tick%4<2?FURY:0
 if(d>150&&d<300&&!p.silk&&Math.random()<.06)return THROW
 if(e.down)return 0
 if(d>=95)return to(p,e.x)
 if(!p.act&&!p.link){m.s=strings[Math.random()*4|0];m.i=0}
 if(s.tick%9===0)m.b=m.s?.[m.i++]||0
 return s.tick%9<3?m.b:0
}
function fight(mind,level,i){
 const s=B.create({roster:[{name:'a',fighter:0},{name:'b',fighter:i%6}],mode:'duel',goal:1,seed:i*77+5}),m={},n={}
 let t=0;for(;t<12000&&!s.won.length;t++){const [p,o]=[0,1].map(k=>B.get(s,k));B.step(s,{0:{b:p&&o&&s.phase==='fight'?mind(s,p,o,m):0,a:null},1:Bot.think(s,1,n,level)})}
 return {won:s.won[0]===0,t:t/60-2.8}
}
const people={idle,first,masher,able},n=+process.argv[2]||150,table={}
for(const [k,mind] of Object.entries(people))for(const level of [0,1,2,4]){const r=Array.from({length:n},(_,i)=>fight(mind,level,i));(table[k]??={})[level]=Math.round(100*r.filter(q=>q.won).length/n);if(k==='idle')table[k][level]=Math.round(r.reduce((a,q)=>a+q.t,0)/n)+' s'}
console.table(table)
const {first:a,masher:b,able:c}=table
assert.ok(parseFloat(table.idle[0])>=22,'there is time to look at the buttons')
assert.ok(a[0]>=30,'somebody who only taps attack can win the first fight: '+a[0])
assert.ok(c[0]>=80,'whoever knows the moves beats the first rival: '+c[0])
for(const [i,j] of [[0,1],[1,2],[2,4]])assert.ok(c[i]>=c[j]-4,'every rung is harder')
// On the second rung lucky buttons still keep up; two wins there bring the third, where they do not.
assert.ok(c[1]>=b[1]-12&&c[2]>b[2]&&c[4]>b[4],'knowing beats mashing')
assert.ok(b[2]<=30,'pressing anything does not beat the third rival: '+b[2])
assert.ok(c[4]>=8&&c[4]<=45,'the master is hard and can be beaten: '+c[4])
console.log('Drabina OK')
