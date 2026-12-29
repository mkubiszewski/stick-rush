// Best moments and the light on the scarf button: ordinary play stays quiet, a chain of tricks is kept once, a far ring is never promised.
const assert=require('node:assert/strict'),fs=require('fs'),B=require('../brawl.js'),Bot=require('../brawl-bot.js'),A=require('../brawl-maps.js')
let shown=null
const Moments=new Function('Brawl','Replay',fs.readFileSync(__dirname+'/../brawl-replay.js','utf8').split('// "How did I do that?"')[1].replace(/^.*\n/,'')+';return Moments')(B,{show:(f,h)=>(shown=[f,h],true)})
const s=B.create({roster:[{name:'a'},{name:'b'}],mode:'ko',goal:3,seed:5});s.map=0;s.phase='fight';s.drop=1e9
const run=(n,at={})=>{let got=0;for(let i=0;i<n;i++){B.step(s,{});for(const t of at[i]||[])s.fx.push({t,at:s.tick,a:0,x:0,y:0});if(Moments.watch(s))got++}return got}
assert.equal(run(300,{20:['parry'],200:['splat']}),0,'one good blow is not a film');assert.ok(!Moments.has())
assert.equal(run(200,{10:['loop'],30:['fling'],50:['bowl'],60:['splat']}),1,'a chain is');assert.ok(Moments.offered()&&Moments.play())
assert.ok(shown[0].length>100&&shown[1]>0&&shown[1]<shown[0].length,'the best place is inside the film: '+shown[1]+'/'+shown[0].length)
run(500);assert.ok(Moments.has()&&!Moments.offered(),'the offer leaves by itself, the film stays');Moments.clear();assert.ok(!Moments.has())
s.roster[0].bot=true;assert.equal(run(200,{10:['loop','fling','bowl','splat']}),0,'tricks of a bot are not yours')
// How often it happens in real fights: rarely enough to mean something.
let found=0,time=0;s.roster[0].bot=false;for(let k=0;k<8;k++){const m=B.create({roster:[{name:'a',level:6},{name:'b',level:6}],mode:'ko',goal:3,seed:k+1}),minds=[{},{}];Moments.clear()
 for(let i=0;i<5400&&m.phase!=='end';i++){B.step(m,Object.fromEntries([0,1].map(n=>[n,Bot.think(m,n,minds[n],2)])));time++;if(Moments.watch(m))found++}}
const rate=found/(time/3600);assert.ok(rate<4,'per minute '+rate)
// The promise of the button is kept by the scarf.
const y=B.create({roster:[{name:'a'},{name:'b'}],mode:'ko',goal:3,seed:5,arena:A.maps.findIndex(m=>m.yard)}),p=y.players[0];y.map=A.maps.findIndex(m=>m.yard);y.blocks=A.maps[y.map].solids.map(()=>1);y.phase='fight';y.drop=1e9;y.players[1].x=4700
Object.assign(p,{x:500,y:400,vx:0,vy:0,ground:-1});assert.equal(B.offers(y,p),null,'nothing near')
let kept=0,tried=0;for(let x=1000;x<4700;x+=70){p.act=null;for(let i=0;i<60;i++)B.step(y,{});Object.assign(p,{x,y:480,vx:6,vy:-4,f:1,ground:-1,act:null,cool:0,gun:null,silk:0,left:null});for(const k of Object.keys(y.pads||{}))y.pads[k]={b:B.bits.RIGHT};const o=B.offers(y,p);if(o?.k!=='ring')continue;tried++;for(let i=0;i<16&&p.act?.k!=='swing';i++)B.step(y,{0:{b:B.bits.RIGHT|B.bits.THROW}});if(p.act?.k==='swing')kept++}
if(process.env.V)console.log(y.map,p.gun,p.dead,B.offers(y,p),kept,tried);assert.ok(tried>3&&kept>=tried*.9,'rings taken '+kept+' of '+tried)
console.log(`Momenty OK · ${rate.toFixed(1)} na minutę walki, obręcze ${kept}/${tried}`)
