const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function match({rate,side,strategy}){
 openLab(true)
 const rival=E[0],hits=[]
 if(side<0)for(const actor of [p,rival]){
  actor.x=W-actor.x;actor.lastX=actor.x;actor.f*=-1
 }
 const tap=key=>{combatInput(key,'start');combatInput(key,'end')}
 if(strategy==='guard')combatInput('l','start')
 let reacted=false
 for(let frame=0;frame<2400&&!lab.result;frame+=120/rate){
  if(strategy==='spam'&&frame%24===0)tap('j')
  if(strategy==='evade'&&!reacted&&rival.wind>0&&rival.wind<.15){
   reacted=true
   if(rival.move==='grip'){
    const back=side>0?'a':'d'
    combatInput(back,'start');tap('l');combatInput(back,'end')
   }else combatInput('l','start')
  }
  const health=p.hp
  t+=1/rate;tick(1/rate)
  if(frame%24===0)draw()
  if(![...p.rig,...rival.rig,p.hp,rival.hp,p.x,rival.x].every(Number.isFinite))throw Error('Invalid body')
  if(p.hp!==health)hits.push([rival.move,health-p.hp])
  if(strategy==='evade'&&reacted&&!rival.wind)break
  if(strategy==='guard'&&hits.length===2)break
 }
 return {hits:hits.slice(0,3),hp:p.hp,enemy:rival.hp,exposed:lab.exposed>clock,result:lab.result}
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:389}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript({content:'window.requestAnimationFrame=()=>0'})
  await page.goto('http://127.0.0.1:8000/?f03=1')
  await page.evaluate(()=>{mute=true;tactile=false})
  await page.tap('#labEntry')
  assert.equal(await page.inputValue('#labMode'),'boxer')
  const opening={boxer:[['jab',11],['jab',11]],kicker:[['kick',19],['sweep',19]],wrestler:[['grip',24],['jab',14]],berserker:[['dash',29],['dash',29]]}
  for(const [role,attacks] of Object.entries(opening)){
   await page.selectOption('#labMode',role)
   for(const strategy of ['idle','guard','evade','spam']){
    const reference=await page.evaluate(match,{strategy,rate:120,side:1})
    for(const rate of [30,60,120])for(const side of [1,-1]){
     if(rate===120&&side===1)continue
     assert.deepEqual(await page.evaluate(match,{strategy,rate,side}),reference,`${role} ${strategy} ${rate} ${side}`)
    }
    if(strategy==='idle')assert.deepEqual(reference.hits.slice(0,2),attacks)
    if(strategy==='idle'||strategy==='spam')assert.equal(reference.result,'K.O.')
    if(strategy==='guard')assert.deepEqual(reference.hits.map(hit=>hit[1]),role==='wrestler'?[24,2]:role==='kicker'?[2,19]:[2,2])
    if(strategy==='evade')assert.ok(reference.hp===100&&reference.exposed)
   }
   await page.tap('#resetLab')
   assert.equal(await page.evaluate(()=>lab.profile===rivalProfiles[$('labMode').value]&&p.hp===100&&E[0].pattern===0),true)
   console.log(role,'OK')
  }
  await page.selectOption('#labMode','tech')
  assert.equal(await page.evaluate(()=>lab.tech&&!lab.profile),true)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
