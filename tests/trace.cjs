const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function prepare(side,distance) {
  mute=true; tactile=false
  start(); $('pathA').click(); $('pathA').click()
  E=E.slice(0,2)
  p.f=side
  E.forEach((enemy,index)=>Object.assign(enemy,{x:p.x+(index?-side:side)*distance,f:index?side:-side,stun:2}))
  mark=E[0]
}

function scenario({action,rate,repeat,observe,side,distance}) {
  prepare(side,distance)
  const trace=[],sounds=[],changes=[]
  const original=playImpact
  playImpact=strength=>{ sounds.push(strength); if (repeat) original(strength) }
  const health=()=>[p,...E].map(actor=>actor.hp)
  let before=health()
  try {
    for (let step=1;step<=48;step++) {
      if (step===1) combatInput(action,'start')
      if (step===2) combatInput(action,'end')
      tick(1/120)
      const after=health()
      if (after.some((hp,index)=>hp!==before[index])) changes.push([step,...after])
      before=after
      if (step%(120/rate)===0) for (let pass=0;pass<repeat;pass++) draw()
      if (!observe) continue
      const frame=combatTrace.read()
      if (frame.tick!==step || frame!==combatTrace.read()) throw Error('unstable step')
      const values=[frame,frame.intents,frame.contacts,frame.cues,...frame.intents,...frame.contacts,...frame.cues]
      if (!values.every(Object.isFrozen)) throw Error('mutable trace')
      if (frame.contacts.some(contact=>!Object.isFrozen(contact.point)||!Number.isFinite(contact.impulse))) throw Error('contact')
      if (frame.cues.some(cue=>!Object.isFrozen(cue.worldPoint))) throw Error('cue')
      if (frame.intents.length || frame.contacts.length || frame.cues.length) {
        trace.push({...frame,intents:frame.intents.map(({atMs,...intent})=>intent)})
      }
    }
    return {outcome:{changes,health:health(),score,combo,sounds},trace}
  } finally { playImpact=original }
}

function boundaries() {
  prepare(1,52)
  const enemy=E[0]
  p.pose='jab'
  const attack={...beginContact('light'),pose:'jab'}
  const contact={point:[enemy.x,F-70],part:'body',vx:700,vy:0}
  const initial=enemy.hp
  applyContact(enemy,attack,contact)
  applyContact(enemy,attack,contact)
  if (initial-enemy.hp!==9 || combo!==1) throw Error('duplicate damage')
  prepare(1,52)
  if (spinContacts([E[0],E[0]],13).length!==1 || combo!==1) throw Error('duplicate spin')
  prepare(1,52)
  combatInput('j','start',42); drive(.35); combatInput('j','cancel',42)
  tick(1/120)
  const frame=combatTrace.read()
  if (pendingBlow || queue.length || charging || frame.contacts.length) throw Error('cancelled strike')
  if (frame.intents[1].atMs<frame.intents[0].atMs) throw Error('time reversed')
  return frame.intents.map(intent=>[intent.source,intent.pointerId,intent.phase])
}

function checkTrace({trace,outcome},action,distance) {
  const contacts=trace.flatMap(frame=>frame.contacts)
  const cues=trace.flatMap(frame=>frame.cues)
  assert.deepEqual(trace.flatMap(frame=>frame.intents).map(intent=>[intent.action,intent.phase]),[[action,'start'],[action,'end']])
  assert.deepEqual(cues.map(cue=>cue.strength),outcome.sounds)
  assert.equal(new Set(cues.map(cue=>cue.eventId)).size,cues.length)
  assert.equal(new Set(contacts.map(contact=>`${contact.attackId}:${contact.targetId}`)).size,contacts.length)
  if (distance===300) return assert.equal(contacts.length,0)
  assert.ok(cues.length && contacts.length)
  if (action==='i') {
    assert.equal(new Set(contacts.map(contact=>contact.attackId)).size,2)
    assert.equal(new Set(contacts.map(contact=>contact.targetId)).size,2)
  }
}

async function checkDevices(page) {
  await page.evaluate(()=>prepare(1,52))
  await page.keyboard.press('k')
  await page.tap('#punch')
  const stick=await page.locator('#stick').boundingBox()
  await page.touchscreen.tap(stick.x+stick.width*.75,stick.y+stick.height/2)
  const intents=await page.evaluate(()=>{tick(1/120);return combatTrace.read().intents})
  assert.deepEqual(intents.map(intent=>[intent.source,intent.action,intent.phase,intent.direction]),[
    ['keyboard','k','start',0],['keyboard','k','end',0],
    ['touch','j','start',0],['touch','j','end',0],
    ['touch','d','start',1],['touch','d','end',1]
  ])
  assert.deepEqual(intents.map(intent=>intent.seq),[1,2,3,4,5,6])
  assert.ok(intents[2].pointerId!==null && intents[2].pointerId===intents[3].pointerId)
}

async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try {
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.addInitScript({content:`window.requestAnimationFrame=()=>0;window.prepare=${prepare.toString()}`})
    const base='http://127.0.0.1:8000/'
    const fixtures=[]
    for (const side of [-1,1]) for (const [action,distance] of [['k',52],['k',300],['i',52]]) fixtures.push({side,action,distance})
    await page.goto(base)
    for (const fixture of fixtures) {
      fixture.original=(await page.evaluate(scenario,{...fixture,rate:60,repeat:1})).outcome
    }
    assert.ok(await page.evaluate(()=>combatTrace===null))
    await page.goto(base+'?b01=1')
    await checkDevices(page)
    assert.deepEqual(await page.evaluate(boundaries),[['touch',42,'start'],['touch',42,'cancel']])
    for (const fixture of fixtures) {
      let reference
      for (const [rate,repeat,observe] of [[30,1,true],[60,1,true],[120,1,true],[60,2,true],[60,0,true],[60,1,false]]) {
        const result=await page.evaluate(scenario,{...fixture,rate,repeat,observe})
        assert.deepEqual(result.outcome,fixture.original)
        if (!observe) continue
        checkTrace(result,fixture.action,fixture.distance)
        reference??=result.trace
        assert.deepEqual(result.trace,reference)
      }
    }
    assert.deepEqual(errors,[])
    console.log('Trace OK: 6 campaign references, 36 comparisons, duplicate and cancel checks')
  } finally { await browser.close() }
}
run().catch(error=>{ console.error(error); process.exitCode=1 })
