const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function duelTrial({role,change,rate}){
 fightVersus([role]);$('fightNext').click()
 const pressKey=key=>combatInput(key,'start')
 const release=key=>combatInput(key,'end')
 const tap=key=>{pressKey(key);release(key)}
 const match=lab.match
 let learned=false,blocked=false,carried=false
 for(let frame=0;frame<rate*50&&!fightCard.open;frame++){
  const rival=E[0],forward=rival.x>p.x?'d':'a',back=forward==='a'?'d':'a'
  if(match.delay>0&&!lab.result&&match.wins&&fightRead())carried=true
  if(!lab.result&&match.delay<=0){
   if(rival.wind>0&&rival.wind<.115&&!keys.l){
    if(rival.move==='grip'){pressKey(back);tap('l');release(back)}
    else pressKey('l')
   }
   if(!rival.wind&&keys.l)release('l')
   if(clock<lab.exposed&&!queue.length&&p.anim<=0){
    if(fightRead())learned=true
    const hand=change&&(match.hits===1||fightRead()==='KOP')
    pressKey(forward);tap(hand?'j':'k');release(forward)
   }
  }
  t+=1/rate;tick(1/rate)
  if(alarm>0&&notice.startsWith('CZYTAM KONTRĘ'))blocked=true
  if(frame%12===0)draw()
  if(!change&&blocked)break
 }
 const result={learned,blocked,carried,wins:match.wins,hits:match.hits,attempts:match.attempts}
 fightExit()
 return result
}

async function actions(page){
 const advance=frames=>page.evaluate(count=>{
  for(let frame=0;frame<count;frame++){t+=1/120;tick(1/120)}
  draw()
 },frames)
 const reset=async()=>{
  await page.evaluate(()=>{fightVersus(['boxer']);$('fightNext').click()})
  await advance(220)
  assert.equal(await page.evaluate(()=>fightRead()),'')
 }
 await reset()
 await page.keyboard.press('j');await advance(14);await page.keyboard.press('k');await advance(38)
 assert.deepEqual(await page.evaluate(()=>[lab.hits,E[0].hp]),[2,69])
 await reset()
 await page.evaluate(()=>{lab.match.read='KOP';lab.match.streak=2;lab.exposed=clock+.56})
 const session=await page.context().newCDPSession(page)
 const points=[]
 for(const selector of ['#punch','#blink']){
  const box=await page.locator(selector).boundingBox()
  points.push({id:points.length+1,x:box.x+box.width/2,y:box.y+box.height/2})
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
  await advance(18)
 }
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert.deepEqual(await page.evaluate(()=>[lab.exposed>clock,charging,lab.match.attempts,fightRead()]),[true,false,0,''])
 await page.tap('#lift');await advance(32)
 assert.equal(await page.evaluate(()=>lab.match.counters),1)
 await reset()
 await page.evaluate(()=>{E[0].x=p.x+520;E[0].cd=10})
 for(let miss=1;miss<=3;miss++){
  await page.keyboard.press('j');await advance(34)
  assert.equal(await page.evaluate(()=>lab.restUntil>clock),miss===3)
 }
 await page.keyboard.press('k');await advance(4);await page.keyboard.down('l')
 assert.deepEqual(await page.evaluate(()=>[lab.match.attempts,keys.l,canGuard()]),[3,true,true])
 await page.keyboard.up('l');await advance(120);await page.keyboard.press('k');await advance(4)
 assert.equal(await page.evaluate(()=>lab.match.attempts),4)
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:389}})
  await page.addInitScript({content:'window.requestAnimationFrame=()=>0'})
  await page.goto('http://127.0.0.1:8000/')
  await page.evaluate(()=>{mute=true;tactile=false})
  for(const role of ['boxer','kicker','wrestler','berserker','tech']){
   for(const rate of [30,60,120]){
    const repeated=await page.evaluate(duelTrial,{role,change:false,rate})
    assert.deepEqual(repeated,{learned:true,blocked:true,carried:false,wins:0,hits:2,attempts:3})
    const mixed=await page.evaluate(duelTrial,{role,change:true,rate})
    assert.deepEqual(mixed,{learned:true,blocked:false,carried:true,wins:2,hits:8,attempts:8})
   }
  }
  await actions(page)
  console.log('F05 OK: 5 rivals × 3 rates, reads, rounds, feint, combo, fatigue')
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
