const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:389}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript({content:'window.requestAnimationFrame=()=>0'})
  await page.goto('http://127.0.0.1:8000/')
  await page.evaluate(()=>{
   mute=true;tactile=false
   window.advance=seconds=>{
    for(let step=0;step<seconds*120;step++){t+=1/120;tick(1/120)}
    draw()
   }
  })
  const next=()=>page.tap('#fightNext')
  const snapshot=name=>process.env.FIGHT_SHOTS&&page.screenshot({path:`/tmp/fight-${name}.png`})
  const finish=async won=>{
   await page.evaluate(win=>{
    advance(1.9)
    if(lab.match.delay||lab.result)throw Error('Round not live')
    labDamage(win?E[0]:p,100);labFinish();advance(.4)
   },won)
   await page.evaluate(()=>advance(1.3))
  }
  await page.evaluate(()=>draw())
  await snapshot('menu')
  await page.tap('#more');await page.tap('#fightEntry');await page.selectOption('#fightPick','wrestler');await next()
  assert.match(await page.textContent('#fightTitle'),/ZAPAŚNIK/)
  await next()
  await page.evaluate(()=>{press('t');press('j');screen('pause');advance(3)})
  assert.equal(await page.evaluate(()=>lab.match.delay),1.8)
  await page.evaluate(()=>{screen('play');advance(1.9);press('k');advance(.32)})
  await snapshot('round')
  assert.deepEqual(await page.evaluate(()=>[lab.match.attempts,lab.match.hits,lab.match.best]),[1,1,1])
  await page.evaluate(()=>advance(35))
  assert.match(await page.textContent('#fightTitle'),/PORAŻKA.*0:2/)
  assert.match(await page.textContent('#fightNote'),/100%/)
  await next();await next()
  assert.equal(await page.evaluate(()=>lab.match.hits),0)
  await page.tap('#leaveLab');await page.evaluate(()=>draw())
  if(!await page.isVisible('#fightEntry'))await page.tap('#more')
  await page.tap('#fightEntry');await page.tap('#fightTour')
  await snapshot('vs')
  for(const role of ['boxer','kicker','wrestler','berserker','tech']){
   await next();assert.equal(await page.inputValue('#labMode'),role)
   if(role==='boxer'){
    await page.evaluate(()=>{advance(1.9);E[0].hp=1;lab.exposed=clock+.5})
    await page.tap('#lift')
    await page.evaluate(()=>{advance(.35);advance(.9);advance(.7)})
    assert.deepEqual(await page.evaluate(()=>[lab.match.wins,lab.match.counters]),[1,1])
   }else await finish(true)
   await finish(false);await finish(true)
   assert.match(await page.textContent('#fightTitle'),/2:1/)
   if(role!=='tech')await next()
  }
  assert.match(await page.textContent('#fightTitle'),/MISTRZ TURNIEJU/)
  await page.tap('#fightExit');await page.tap('#labEntry')
  assert.equal(await page.isVisible('#labMode'),true)
  await page.tap('#leaveLab');await page.tap('#legacy')
  assert.equal(await page.evaluate(()=>duel),true)
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await page.context().setOffline(true)
  await page.goto('http://127.0.0.1:8000/index.html')
  if(!await page.isVisible('#fightEntry'))await page.tap('#more')
  await page.tap('#fightEntry');await page.tap('#fightTour');await next()
  assert.equal(await page.evaluate(()=>lab.match.order.length),5)
  assert.deepEqual(errors,[])
  console.log('Fight Night OK: pause, accuracy, loss, rematch, 5 matches, exit')
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
