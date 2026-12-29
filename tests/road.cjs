// The warrior's road as plain rules: levels, tasks, looks, damaged profiles and the record between two names.
const assert=require('node:assert/strict'),R=require('../brawl-road.js')
const tally=(o={})=>({dmg:0,kills:0,falls:0,parry:0,combo:0,throws:0,shots:0,goals:0,...o})
// Every task can be finished by something a match reports, and every match moves the bar, a lost one too.
const known=['win','match','rounds','dmg','parry','throws','six','finish','fury','splat','bound','clash','tug','clean','close','row','slip','counter','f1','f2','f3','f4','f5']
for(const [t,n,k] of R.tasks)assert.ok(t&&n>0&&known.includes(k),k)
const p=R.fresh(),lost=R.add(p,R.report({tally:tally(),wins:0},{},false,0),0);assert.ok(lost.xp>=20);assert.equal(p.matches,1)
const good=R.add(p,R.report({tally:tally({dmg:900,parry:6,combo:7}),wins:5},{finish:1},true,2),2)
assert.ok(good.xp>lost.xp+100);assert.ok(good.done.includes('Zrób 5 parad'));assert.equal(new Set(p.tasks).size,3);assert.equal(p.wins[2],1)
// A long evening: levels rise at a steady pace and never two of the same task.
let ups=[],q=R.fresh();for(let i=0;i<200;i++){const a=R.add(q,R.report({tally:tally({dmg:1200,parry:2,throws:2,combo:6}),wins:i%2?5:3},{splat:1,fury:1,clash:1,bound:1,finish:i%4===0?1:0,clean:i%5===0?1:0},!!(i%2),i%6),i%6);if(a.ups)ups.push(i);assert.equal(new Set(q.tasks).size,3)}
assert.ok(ups[0]<3&&q.lvl>18&&q.lvl<60,'level '+q.lvl)
assert.ok(R.owned(q)>25&&R.owned(q)<=R.total());assert.ok(R.open(q,2,12));assert.ok(!R.open(q,2,17));assert.ok(R.deed(q,'turniej').length===3&&!R.deed(q,'turniej').length)
// Damage is repaired field by field, locked looks come off, strangers cannot send nonsense.
assert.deepEqual(R.sound(JSON.parse(JSON.stringify(q))),q)
for(const bad of [null,'x',[],{lvl:-4,xp:NaN},{tasks:[1,1,1]},{tasks:[99,1,2]},{wins:[1]},{wear:[6,'a',null]},{extra:['cokolwiek']}])assert.deepEqual(R.sound(bad),R.fresh())
assert.deepEqual(R.clean(['x',99,2]),[0,0,2,0]);assert.deepEqual(R.clean(),[0,0,0,0]);assert.deepEqual(R.clean([1,1,1]),[1,1,1,0]);assert.equal(R.dream(R.fresh()).i,1)
// The record does not care who hosts or how the name is spelled.
const b={};R.note(b,'Kuba','Michał');R.note(b,'Kuba','Michał');R.note(b,'kuba','MICHAŁ');const d=R.note(b,'Michał','Kuba')
assert.deepEqual([d.a,d.b,d.row,d.broke],[1,3,1,3]);assert.deepEqual([R.duel(b,'Kuba','Michał').a,R.duel(b,'Michał','Kuba').a,R.duel(b,'A','B').a],[3,1,0]);assert.equal(R.line(R.duel({},'A','B'),'A','B'),'')
// ---- Points between friends: an upset is worth more, nothing is lost by not playing.
{const k={};const x=R.rate(k,'Ala','Olek');assert.equal(x.by,16);for(let i=0;i<5;i++)R.rate(k,'Ala','Olek');const small=R.rate(k,'Ala','Olek').by,big=R.rate(k,'olek','ALA').by
assert.ok(small<16&&big>16);assert.equal(R.table(k).length,2);assert.equal(R.table(k).reduce((a,q)=>a+q.r,0),2000);assert.equal(R.table({x:null,y:{name:'Z'}}).length,0)
const l=R.lesson({air:30,jab:10});assert.equal(l.share,75);assert.equal(R.lesson({}),null);assert.equal(R.lesson(),null)
const b={};R.note(b,'A','B',[5,3,1]);R.note(b,'B','A');assert.deepEqual(R.duel(b,'A','B').log,[['a',5,3,1]])}
console.log('Droga OK · poziom po 200 meczach: '+q.lvl+', pierwszy awans po meczu '+(ups[0]+1))
