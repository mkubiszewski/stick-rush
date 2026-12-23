const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function play({rate,side}){
 const reset=(distance=92)=>{
  openLab(true)
  p.x=W/2-side*distance/2;p.f=side;p.lastX=p.x
  const position=p.x+side*distance
  Object.assign(E[0],{x:position,lastX:position,f:-side})
 }
 const advance=count=>{
  for(let frame=0;frame<count;frame+=120/rate){t+=1/rate;tick(1/rate);draw()}
  for(const body of [p,E[0]]){
   if(![...body.rig,body.hp,body.x,body.y].every(Number.isFinite))throw Error('Invalid body')
  }
 }
 const tap=(key,aim=0)=>{
  const direction=aim*side>0?'d':'a'
  if(aim)combatInput(direction,'start')
  combatInput(key,'start');combatInput(key,'end')
  if(aim)combatInput(direction,'end')
 }
 const moves=[]
 for(const [key,aim,air] of [['j',1],['j',-1],['k',1],['k',-1],['k',1,true]]){
  reset()
  if(air){tap('w');advance(8)}
  tap(key,aim);advance(4)
  const style=lab.attack.style
  advance(72);moves.push([style,100-E[0].hp])
 }
 const grips=[]
 for(const gap of [67,68,69])for(const aim of [0,1]){
  reset(gap);tap('h',aim);advance(16)
  const held=!!lab.clinch?.held
  advance(48);grips.push([held,100-E[0].hp])
 }
 reset(230);tap('l',1);advance(24)
 const approach=Math.round(abs(E[0].x-p.x))
 reset();tap('l',-1);advance(16)
 const retreat=Math.round(abs(E[0].x-p.x))
 reset(300);tap('k',-1);advance(44)
 const miss=[E[0].hp,lab.punishUntil>clock]
 reset();tap('j');advance(12);tap('k',1);advance(32)
 const link=[lab.hits,E[0].hp]
 const matches=[]
 for(const sequence of ['j','js']){
  reset()
  for(let frame=0;frame<1800&&!lab.result;frame+=24){
   tap(sequence[frame/24%sequence.length]);advance(24)
  }
  matches.push([p.hp,E[0].hp])
 }
 reset();combatInput('l','start');advance(220)
 const low=[p.hp,E[0].move]
 reset()
 for(let frame=0;frame<240&&lab.exposed===0;frame+=4){
  if(E[0].wind>0&&E[0].wind<.15&&!keys.l)combatInput('l','start')
  advance(4)
 }
 combatInput('l','end');tap('j',-1);advance(40)
 const parry=[p.hp,E[0].hp]
 return {moves,grips,approach,retreat,miss,link,matches,low,parry}
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const errors=[]
  const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:389}})
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript({content:'window.requestAnimationFrame=()=>0'})
  await page.goto('http://127.0.0.1:8000/?f02=1')
  await page.evaluate(()=>{mute=true;tactile=false})
  await page.tap('#labEntry')
  const result=await page.evaluate(play,{side:1,rate:120})
  console.log(result)
  for(const rate of [30,60,120])for(const side of [1,-1]){
   assert.deepEqual(await page.evaluate(play,{side,rate}),result)
  }
  assert.deepEqual(result.moves,[['straight',13],['hook',17],['high',21],['round',26],['flying',20]])
  assert.deepEqual(result.grips,[[true,13],[true,19],[true,13],[true,19],[false,0],[false,0]])
  assert.ok(result.approach<140&&result.retreat>140)
  assert.deepEqual(result.miss,[100,true]);assert.deepEqual(result.link,[2,70])
  assert.equal(result.matches[0][0],0);assert.ok(result.matches[1][0]<100)
  assert.deepEqual(result.low,[78,'sweep']);assert.deepEqual(result.parry,[100,74])
  await page.tap('#resetLab')
  await page.evaluate(()=>{E[0].x=p.x+55})
  await page.tap('#hold')
  assert.equal(await page.evaluate(()=>{for(let step=0;step<40;step++)tick(1/120);return E[0].hp}),87)
  await page.selectOption('#labMode','spar')
  assert.equal(await page.isVisible('#hold'),false)
  await page.tap('#leaveLab')
  assert.equal(await page.evaluate(()=>$('loot').hidden),false)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
