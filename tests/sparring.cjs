const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function exercise({side,rate}){
 const tap=key=>{combatInput(key,'start');combatInput(key,'end')}
 const reset=(gap=92)=>{
  openLab(true)
  p.x=W/2;p.f=side
  Object.assign(E[0],{x:p.x+gap*side,f:-side})
 }
 const advance=steps=>{
  for(let frame=0;frame<steps;frame+=120/rate)tick(1/rate)
  if(![p,E[0]].every(actor=>[actor.x,actor.y,...actor.rig].every(Number.isFinite)))throw Error('Invalid rig')
 }
 const matches=[]
 for(const plan of ['j','s','js']){
  reset()
  for(let frame=0;frame<1800&&!lab.result;frame+=24){
   tap(plan[frame/24%plan.length]);advance(24)
  }
  matches.push([p.hp,E[0].hp,lab.result])
  tap('enter')
  if(lab.result||p.hp!==100||E[0].hp!==100)throw Error('Rematch failed')
 }
 const attacks=[]
 for(const key of ['j','r','s','k']){
  reset();tap(key);advance(32)
  attacks.push([p.pose,E[0].hp])
 }
 reset();combatInput('j','start');advance(52);combatInput('j','end');advance(36)
 attacks.push([p.pose,E[0].hp])
 reset(410);tap('k');advance(32);const miss=E[0].hp
 reset();tap('w');advance(28);tap('k');advance(4);const aerial=p.pose
 reset();tap('j');advance(20);tap('k');advance(20)
 const link=[lab.hits,E[0].hp]
 return {matches,attacks,miss,aerial,link}
}

function defence(){
 const results=[]
 for(const offset of [-1,0,1]){
  openLab(true);combatInput('l','start')
  clock=lab.parryUntil+offset/120
  sparReceive(E[0],null)
  results.push([p.hp,lab.exposed>clock])
 }
 openLab(true)
 for(let frame=0;frame<240&&lab.exposed===0;frame++){
  if(E[0].wind>0&&E[0].wind<.15&&!keys.l)combatInput('l','start')
  tick(1/120)
 }
 combatInput('l','end');combatInput('j','start');combatInput('j','end')
 for(let frame=0;frame<30;frame++)tick(1/120)
 results.push([p.hp,E[0].hp])
 return results
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript({content:'window.requestAnimationFrame=()=>0'})
  await page.goto('http://127.0.0.1:8000/?f01=1')
  await page.evaluate(()=>{mute=true;tactile=false;labEntry.click()})
  const result=await page.evaluate(exercise,{side:1,rate:120})
  console.log(result)
  for(const side of [-1,1])for(const rate of [30,60,120]){
   assert.deepEqual(await page.evaluate(exercise,{side,rate}),result)
  }
  assert.deepEqual(result.attacks,[['jab',91],['upper',84],['sweep',88],['kick',82],['cross',78]])
  assert.equal(result.miss,100);assert.equal(result.aerial,'slam')
  assert.deepEqual(result.link,[2,73])
  assert.deepEqual(result.matches.map(match=>match[2]),['K.O.','K.O.','WYGRANA'])
  assert.deepEqual(await page.evaluate(defence),[[100,true],[100,true],[98,false],[100,82]])
  await page.click('#leaveLab')
  assert.match(await page.textContent('#blink'),/BŁYSK/)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
