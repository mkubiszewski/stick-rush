// Four kinds of people (tests/players.cjs) against the four rivals and against each other. Knowing the game must pay, and the seat must not.
// node tests/ladder.cjs 600 runs more than ten thousand fights.
const assert=require('node:assert/strict')
// The same dice every run. Set before players.cjs loads: it keeps its own reference to Math.random.
let seed=11;Math.random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
const B=require('../brawl.js'),Bot=require('../brawl-bot.js'),{people}=require('./players.cjs')
const n=+process.argv[2]||150,table={};let fights=0
function fight(minds,i,fighter=0){
 const s=B.create({roster:[{name:'a',fighter:0},{name:'b',fighter}],mode:'duel',goal:1,seed:i*77+5}),m=[{},{}];let t=0
 for(;t<12000&&!s.won.length;t++){const q=[0,1].map(k=>B.get(s,k)),on=q[0]&&q[1]&&s.phase==='fight';B.step(s,Object.fromEntries(minds.map((mind,k)=>[k,typeof mind==='number'?Bot.think(s,k,m[k],mind):{b:on?mind(s,q[k],q[1-k],m[k]):0,a:null}])))}
 fights++;return {won:s.won[0],t:t/60-2.8}
}
for(const [k,mind] of Object.entries(people))for(const level of [0,1,2,4]){const r=Array.from({length:n},(_,i)=>fight([mind,level],i,i%6));(table[k]??={})[level]=k==='idle'?Math.round(r.reduce((a,q)=>a+q.t,0)/n)+' s':Math.round(100*r.filter(q=>q.won===0).length/n)}
console.table(table)
const {first:a,masher:b,able:c,expert:d}=table,seats={}
for(const [x,y] of [['expert','able'],['able','masher'],['masher','first'],['able','able'],['expert','expert'],['masher','masher']]){let w=0,left=0;const all=n*2;for(let i=0;i<all;i++){const r=i%2,q=fight(r?[people[y],people[x]]:[people[x],people[y]],i).won;w+=q===r;left+=q===0}seats[x+' – '+y]={wins:Math.round(100*w/all),'left seat':Math.round(100*left/all)}}
console.table(seats)
const off=300/Math.sqrt(n*2)/2,win=k=>seats[k].wins
assert.ok(parseFloat(table.idle[0])>=20,'there is time to look at the buttons')
assert.ok(a[0]>=35&&a[0]<=70,'somebody who only taps attack can win the first fight: '+a[0])
assert.ok(c[0]>=88&&c[1]>=60&&c[2]>=25&&c[4]>=8,'whoever knows the moves climbs')
for(const p of [a,b,c,d])for(const [i,j] of [[0,1],[1,2],[2,4]])assert.ok(p[i]>=p[j]-4,'every rung is harder')
for(const i of [1,2,4])assert.ok(c[i]>=b[i]+(i<4?14:6)&&d[i]>=c[i],`rung ${i}: practice pays`)
assert.ok(b[1]<=52&&b[2]<=14&&b[4]<=6,'pressing anything does not climb')
assert.ok(win('expert – able')>=60&&win('able – masher')>=57&&win('masher – first')>=80,'better players win against people')
for(const [k,q] of Object.entries(seats))assert.ok(Math.abs(q['left seat']-50)<=Math.max(3,off),'the seat decides nothing: '+k+' '+q['left seat'])
console.log(`Drabina OK · ${fights} walk`)
