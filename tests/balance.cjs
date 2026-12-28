// Simple minds with one idea each fight each other. Variety has to win over any single trick.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),Bot=require('../brawl-bot.js'),A=require('../brawl-maps.js'),G=require('../brawl-gear.js')
const {LEFT,RIGHT,UP,DOWN,JUMP,HIT,HEAVY,GUARD,THROW,FURY}=B.bits
const near=(p,o)=>Math.abs(o.x-p.x),to=(p,o)=>o.x>p.x?RIGHT:LEFT
// Presses of a button need a release in between.
const tap=(s,every,b)=>s.tick%every<2?b:0
const walk=(p,o,d)=>near(p,o)>d?to(p,o):0
const minds={
 jab:(s,p,o)=>walk(p,o,62)|(near(p,o)<90?tap(s,8,HIT):0),
 heavy:(s,p,o)=>walk(p,o,70)|(near(p,o)<100?tap(s,10,HEAVY):0),
 scarf:(s,p,o,m)=>{if(near(p,o)<130)return to(p,o)^3;if(['leash','whirl'].includes(p.act?.k)){m.h=(m.h||0)+1;return m.h<46?THROW:(m.h=0)}return p.act?.k==='scarf'?THROW:!p.silk?tap(s,6,THROW):0},
 wall:(s,p,o)=>near(p,o)<110?o.act&&o.act.age>1&&o.act.age<9?GUARD:o.stun>18?tap(s,8,HIT):p.guard&&p.guard<12?GUARD:0:0,
 mix:(s,p,o,m)=>{
  if(['leash','whirl'].includes(p.act?.k))return p.act.age<26&&m.w?THROW:0
  if(p.rage>=100&&near(p,o)<130)return tap(s,4,FURY)
  const d=near(p,o);if(d>150&&d<300&&!p.silk&&(m.w=s.tick&64,s.tick%50<2))return THROW
  if(d<100&&o.act&&o.act.age<4&&s.tick*7%10<4)return GUARD
  if(o.guard&&d<80)return tap(s,8,THROW)
  const seq=[HIT,HEAVY,HIT,0,HEAVY,HIT][(s.tick/9|0)%6];return walk(p,o,64)|(d<96?tap(s,9,seq):0)
 }
}
function duel(a,b,seed,fa=0,fb=0){
 const s=B.create({roster:[{name:'a',fighter:fa},{name:'b',fighter:fb}],mode:'duel',goal:1,seed}),ma={},mb={}
 // A small own stumble for each, so two equal minds do not mirror each other.
 for(let i=0;i<9000&&!s.won.length&&s.phase!=='end';i++){
  const [p,o]=[0,1].map(id=>B.get(s,id));const f=(k,me,foe,m,z)=>!me||!foe||s.phase!=='fight'||(i*31+seed*z)%97<9?0:minds[k](s,me,foe,m)
  B.step(s,{0:{b:f(a,p,o,ma,7),a:null},1:{b:f(b,o,p,mb,13),a:null}})
 }
 return s.won[0]
}
const n=+(process.argv[2]||24),names=Object.keys(minds),table={}
for(const a of names)for(const b of names)if(a!==b){let w=0,all=0;for(let i=0;i<n;i++){const flip=i%2,won=flip?duel(b,a,i*77+5):duel(a,b,i*77+5);if(won===undefined)continue;all++;if(won===(flip?1:0))w++}(table[a]??={})[b]=Math.round(w/Math.max(1,all)*100)}
console.table(table)
const bots=[];for(let f=0;f<G.fighters.length;f++){let w=0,all=0;for(let g=0;g<G.fighters.length;g++)if(f!==g)for(let i=0;i<4;i++){const s=B.create({roster:[{name:'a',fighter:f,bot:1,level:1},{name:'b',fighter:g,bot:1,level:1}],mode:'duel',goal:1,seed:i*91+f*7+g});const ms=[{},{}];for(let k=0;k<9000&&!s.won.length;k++)B.step(s,{0:Bot.think(s,0,ms[0],1),1:Bot.think(s,1,ms[1],1)});if(s.won.length){all++;if(s.won[0]===0)w++}}bots.push(G.fighters[f].name+' '+Math.round(w/all*100)+'%')}
console.log('Wojownicy w rękach botów:',bots.join(', '))
for(const k of ['jab','heavy','scarf','wall'])assert.ok(table.mix[k]>=55,'mixed play beats '+k+': '+table.mix[k])
console.log('Równowaga OK')
